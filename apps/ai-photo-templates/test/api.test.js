const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const sharp = require("sharp");
const { createApp } = require("../server/app");
const { readConfig } = require("../server/config");

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function samplePng() {
  return sharp({
    create: { width: 64, height: 64, channels: 3, background: "#f4b15c" }
  }).png().toBuffer();
}

describe("demo-mode API click path and payment gate", () => {
  let server;
  let baseUrl;
  let dataDir;

  before(async () => {
    dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "photo-demo-"));
    const created = createApp({
      config: readConfig({
        APP_BASE_URL: "http://127.0.0.1:8787"
      }),
      dataDir
    });
    ({ server, baseUrl } = await listen(created.app));
  });

  after(() => {
    server.close();
  });

  it("runs generate -> watermarked preview -> blocked download -> demo unlock -> HD download", async () => {
    const status = await fetch(`${baseUrl}/api/status`).then((r) => r.json());
    assert.equal(status.demoMode, true);
    assert.equal(status.priceUsd, 4.99);

    const form = new FormData();
    form.append("templateId", "cny");
    form.append("image", new Blob([await samplePng()], { type: "image/png" }), "sample.png");

    const generated = await fetch(`${baseUrl}/api/generate`, { method: "POST", body: form });
    assert.equal(generated.status, 200);
    const job = await generated.json();
    assert.equal(job.demoMode, true);
    assert.ok(job.jobId);
    assert.equal(job.previewUrl, `/api/preview/${job.jobId}`);
    assert.equal("hdUrl" in job, false);

    const preview = await fetch(`${baseUrl}${job.previewUrl}`);
    assert.equal(preview.status, 200);
    assert.equal(preview.headers.get("content-type"), "image/png");
    const previewBytes = Buffer.from(await preview.arrayBuffer());
    assert.ok(previewBytes.length > 100);

    const blocked = await fetch(`${baseUrl}/api/download/${job.jobId}`);
    assert.equal(blocked.status, 402);

    const checkout = await fetch(`${baseUrl}/api/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: job.jobId })
    }).then((r) => r.json());
    assert.equal(checkout.demoMode, true);

    const unlocked = await fetch(`${baseUrl}/api/demo-unlock/${job.jobId}`, { method: "POST" });
    assert.equal(unlocked.status, 200);

    const order = await fetch(`${baseUrl}/api/order/${job.jobId}`).then((r) => r.json());
    assert.equal(order.paid, true);

    const download = await fetch(`${baseUrl}/api/download/${job.jobId}`);
    assert.equal(download.status, 200);
    assert.equal(download.headers.get("content-type"), "image/png");
    const hdBytes = Buffer.from(await download.arrayBuffer());
    const hdMeta = await sharp(hdBytes).metadata();
    const previewMeta = await sharp(previewBytes).metadata();
    assert.ok(hdMeta.width >= previewMeta.width);
    assert.ok(hdBytes.length > 100);
    assert.equal(hdBytes.equals(previewBytes), false);
  });

  it("keeps /api/download blocked before payment", async () => {
    const form = new FormData();
    form.append("templateId", "xmas");
    form.append("image", new Blob([await samplePng()], { type: "image/png" }), "sample.png");
    const job = await fetch(`${baseUrl}/api/generate`, { method: "POST", body: form }).then((r) => r.json());
    const blocked = await fetch(`${baseUrl}/api/download/${job.jobId}`);
    assert.equal(blocked.status, 402);
    const body = await blocked.json();
    assert.equal(body.error, "Payment required");
  });
});

describe("mocked FAL generation stores HD privately", () => {
  it("calls the mocked FAL endpoint and still gates the HD file", async () => {
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "photo-fal-"));
    const png = await samplePng();
    const fetchImpl = async (url, options) => {
      if (String(url).startsWith("https://fal.run/")) {
        const body = JSON.parse(options.body);
        assert.equal(options.headers.Authorization, "Key fal_live_test");
        assert.ok(body.image_urls[0].startsWith("data:image/png;base64,"));
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            images: [{ url: `data:image/png;base64,${png.toString("base64")}` }]
          })
        };
      }
      throw new Error(`Unexpected fetch ${url}`);
    };

    const created = createApp({
      config: readConfig({
        FAL_KEY: "fal_live_test",
        FAL_IMAGE_MODEL: "fal-ai/nano-banana-pro",
        APP_BASE_URL: "http://127.0.0.1:8787"
      }),
      dataDir,
      fetchImpl
    });
    const { server, baseUrl } = await listen(created.app);
    try {
      const form = new FormData();
      form.append("templateId", "moon");
      form.append("image", new Blob([png], { type: "image/png" }), "sample.png");
      const generated = await fetch(`${baseUrl}/api/generate`, { method: "POST", body: form });
      assert.equal(generated.status, 200);
      const job = await generated.json();
      assert.equal(job.demoMode, false);
      const blocked = await fetch(`${baseUrl}/api/download/${job.jobId}`);
      assert.equal(blocked.status, 402);
    } finally {
      server.close();
    }
  });
});
