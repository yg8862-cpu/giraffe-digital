const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const { readConfig } = require("./config");
const { createStore } = require("./store");
const { getTemplate } = require("./templates");
const { assertUpload, makeDemoHd, makeHdPng, makeWatermarkedPreview, MAX_BYTES } = require("./images");
const { generateWithFal } = require("./fal");
const {
  createCheckout,
  fetchCheckout,
  verifyCreemSignature,
  extractCheckoutCompleted
} = require("./creem");

function createApp(options = {}) {
  const env = options.env || process.env;
  const config = options.config || readConfig(env);
  const fetchImpl = options.fetchImpl || fetch;
  const dataDir = options.dataDir || path.join(__dirname, "data");
  const store = options.store || createStore(dataDir);
  const repoRoot = path.join(__dirname, "..", "..", "..");
  const appRoot = path.join(__dirname, "..");

  const app = express();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BYTES }
  });

  app.post("/api/webhooks/creem", express.raw({ type: "*/*" }), (req, res) => {
    if (!config.creemWebhookSecret) {
      return res.status(503).json({ error: "CREEM_WEBHOOK_SECRET is not configured" });
    }
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || "");
    const signature = req.get("creem-signature");
    if (!verifyCreemSignature(rawBody, signature, config.creemWebhookSecret)) {
      return res.status(401).json({ error: "Invalid Creem signature" });
    }
    let event;
    try {
      event = JSON.parse(rawBody.toString("utf8"));
    } catch (err) {
      return res.status(400).json({ error: "Invalid JSON" });
    }
    const completed = extractCheckoutCompleted(event);
    if (completed) {
      const job = store.getJob(completed.jobId);
      if (job) {
        store.updateJob(completed.jobId, {
          paid: true,
          paidAt: new Date().toISOString(),
          checkoutId: completed.checkoutId || job.checkoutId
        });
      }
    }
    return res.json({ received: true });
  });

  app.use(express.json({ limit: "12mb" }));

  app.get("/api/status", (_req, res) => {
    res.json({
      demoMode: config.generationDemo || config.paymentDemo,
      generationDemo: config.generationDemo,
      paymentDemo: config.paymentDemo,
      priceUsd: config.priceUsd,
      falImageModel: config.falImageModel
    });
  });

  app.post("/api/generate", upload.single("image"), async (req, res) => {
    try {
      const templateId = String((req.body && req.body.templateId) || "").trim();
      const template = getTemplate(templateId);
      if (!template) {
        return res.status(400).json({ error: "Unknown templateId" });
      }
      assertUpload(req.file);

      const jobId = crypto.randomUUID();
      let hdBuffer;
      let generationDemo = config.generationDemo;

      if (generationDemo) {
        hdBuffer = await makeDemoHd(req.file.buffer, templateId);
      } else {
        const generated = await generateWithFal({
          falKey: config.falKey,
          falImageModel: config.falImageModel,
          prompt: template.prompt,
          imageBuffer: req.file.buffer,
          mimeType: req.file.mimetype,
          fetchImpl
        });
        hdBuffer = await makeHdPng(generated.buffer);
      }

      const previewBuffer = await makeWatermarkedPreview(hdBuffer);
      const job = {
        jobId,
        templateId,
        paid: false,
        generationDemo,
        paymentDemo: config.paymentDemo,
        checkoutId: null,
        createdAt: new Date().toISOString()
      };
      store.saveJob(job);
      fs.writeFileSync(store.hdPath(jobId), hdBuffer);
      fs.writeFileSync(store.previewPath(jobId), previewBuffer);

      return res.json({
        jobId,
        templateId,
        demoMode: generationDemo,
        previewUrl: `/api/preview/${jobId}`
      });
    } catch (err) {
      const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 400 : 500);
      return res.status(status).json({ error: err.message || "Generate failed" });
    }
  });

  app.get("/api/preview/:jobId", (req, res) => {
    const job = store.getJob(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    return res.sendFile(store.previewPath(job.jobId));
  });

  app.post("/api/checkout", async (req, res) => {
    try {
      const jobId = String((req.body && req.body.jobId) || "").trim();
      const job = store.getJob(jobId);
      if (!job) return res.status(404).json({ error: "Job not found" });
      if (job.paid) {
        return res.json({ alreadyPaid: true, jobId });
      }
      if (config.paymentDemo) {
        return res.json({ demoMode: true, jobId });
      }
      const checkout = await createCheckout({
        creemApiKey: config.creemApiKey,
        creemProductId: config.creemProductId,
        creemTestMode: config.creemTestMode,
        appBaseUrl: config.appBaseUrl,
        jobId: job.jobId,
        templateId: job.templateId
      }, fetchImpl);
      store.updateJob(job.jobId, { checkoutId: checkout.checkoutId });
      return res.json({
        checkoutUrl: checkout.checkoutUrl,
        checkoutId: checkout.checkoutId
      });
    } catch (err) {
      return res.status(502).json({ error: err.message || "Checkout failed" });
    }
  });

  app.post("/api/demo-unlock/:jobId", (req, res) => {
    if (config.creemApiKey) {
      return res.status(403).json({ error: "Demo unlock is disabled when CREEM_API_KEY is set" });
    }
    const job = store.getJob(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    store.updateJob(job.jobId, { paid: true, paidAt: new Date().toISOString(), demoUnlock: true });
    return res.json({ jobId: job.jobId, paid: true, demoMode: true });
  });

  async function maybeVerifyCheckout(job, checkoutId) {
    if (!job || job.paid || !checkoutId || !config.creemApiKey) return job;
    try {
      const checkout = await fetchCheckout({
        creemApiKey: config.creemApiKey,
        creemTestMode: config.creemTestMode,
        checkoutId
      }, fetchImpl);
      const status = checkout.status;
      const metaJobId = checkout.metadata && (checkout.metadata.jobId || checkout.metadata.job_id);
      if (status === "completed" && (!metaJobId || metaJobId === job.jobId)) {
        return store.updateJob(job.jobId, {
          paid: true,
          paidAt: new Date().toISOString(),
          checkoutId
        });
      }
    } catch (err) {
      return job;
    }
    return job;
  }

  app.get("/api/order/:jobId", async (req, res) => {
    let job = store.getJob(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    const checkoutId = String(req.query.checkout_id || job.checkoutId || "").trim();
    job = await maybeVerifyCheckout(job, checkoutId);
    return res.json({
      jobId: job.jobId,
      templateId: job.templateId,
      paid: Boolean(job.paid),
      demoMode: Boolean(job.generationDemo || job.paymentDemo),
      previewUrl: `/api/preview/${job.jobId}`,
      downloadUrl: job.paid ? `/api/download/${job.jobId}` : null
    });
  });

  app.get("/api/download/:jobId", async (req, res) => {
    let job = store.getJob(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    const checkoutId = String(req.query.checkout_id || job.checkoutId || "").trim();
    job = await maybeVerifyCheckout(job, checkoutId);
    if (!job.paid) {
      return res.status(402).json({ error: "Payment required" });
    }
    res.setHeader("Content-Type", "image/png");
    if (req.query.inline === "1") {
      res.setHeader("Content-Disposition", `inline; filename="hd-${job.jobId}.png"`);
    } else {
      res.setHeader("Content-Disposition", `attachment; filename="hd-${job.jobId}.png"`);
    }
    return res.sendFile(store.hdPath(job.jobId));
  });

  app.use("/apps/ai-photo-templates", (req, res, next) => {
    if (req.path.startsWith("/server") || req.path.startsWith("/node_modules") || req.path.startsWith("/test") || req.path === "/.env") {
      return res.status(404).end();
    }
    return next();
  });
  app.use("/apps/ai-photo-templates", express.static(appRoot, { index: "index.html", dotfiles: "deny" }));
  app.get("/styles.css", (_req, res) => {
    res.sendFile(path.join(repoRoot, "styles.css"));
  });

  app.get("/", (_req, res) => {
    res.redirect("/apps/ai-photo-templates/");
  });

  app.use((err, _req, res, _next) => {
    const status = err.code === "LIMIT_FILE_SIZE" ? 400 : 500;
    res.status(status).json({ error: err.message || "Server error" });
  });

  return { app, store, config };
}

module.exports = { createApp };
