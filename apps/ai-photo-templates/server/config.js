const fs = require("fs");
const path = require("path");

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, "utf8");
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] == null || process.env[key] === "") {
      process.env[key] = value;
    }
  }
}

function readConfig(env = process.env) {
  const falKey = (env.FAL_KEY || "").trim();
  const creemApiKey = (env.CREEM_API_KEY || "").trim();
  const creemProductId = (env.CREEM_PRODUCT_ID || "").trim();
  const creemWebhookSecret = (env.CREEM_WEBHOOK_SECRET || "").trim();
  const creemTestMode = String(env.CREEM_TEST_MODE || "true").toLowerCase() !== "false";
  const falImageModel = (env.FAL_IMAGE_MODEL || "fal-ai/nano-banana-pro").trim();
  const port = Number(env.PORT || 8787);
  const appBaseUrl = (env.APP_BASE_URL || `http://127.0.0.1:${port}`).replace(/\/$/, "");

  return {
    port,
    appBaseUrl,
    falKey,
    falImageModel,
    creemApiKey,
    creemProductId,
    creemWebhookSecret,
    creemTestMode,
    generationDemo: !falKey,
    paymentDemo: !creemApiKey || !creemProductId,
    creemConfigured: Boolean(creemApiKey && creemProductId),
    priceUsd: 4.99
  };
}

function loadConfig() {
  loadDotEnv(path.join(__dirname, "..", ".env"));
  return readConfig(process.env);
}

module.exports = { loadDotEnv, readConfig, loadConfig };
