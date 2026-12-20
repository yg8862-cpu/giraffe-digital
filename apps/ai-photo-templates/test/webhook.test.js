const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createApp } = require("../server/app");
const { signPayload, verifyCreemSignature } = require("../server/creem");
const { readConfig } = require("../server/config");

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

describe("Creem webhook HMAC-SHA256 verification", () => {
  const secret = "whsec_test_secret";
  let server;
  let baseUrl;
  let store;
  let dataDir;

  before(async () => {
    dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "photo-webhook-"));
    const created = createApp({
      config: readConfig({
        CREEM_API_KEY: "creem_test_key",
        CREEM_PRODUCT_ID: "prod_hd_unlock",
        CREEM_WEBHOOK_SECRET: secret,
        CREEM_TEST_MODE: "true",
        APP_BASE_URL: "http://127.0.0.1:8787"
      }),
      dataDir
    });
    store = created.store;
    store.saveJob({
      jobId: "job-webhook",
      templateId: "cny",
      paid: false,
      generationDemo: true,
      paymentDemo: false
    });
    ({ server, baseUrl } = await listen(created.app));
  });

  after(() => {
    server.close();
  });

  it("accepts a valid signature and marks the job paid", async () => {
    const payload = JSON.stringify({
      eventType: "checkout.completed",
      object: {
        id: "chk_abc",
        metadata: { jobId: "job-webhook", templateId: "cny" }
      }
    });
    const signature = signPayload(payload, secret);
    assert.equal(verifyCreemSignature(payload, signature, secret), true);

    const res = await fetch(`${baseUrl}/api/webhooks/creem`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "creem-signature": signature
      },
      body: payload
    });
    assert.equal(res.status, 200);
    assert.equal(store.getJob("job-webhook").paid, true);
  });

  it("rejects an invalid signature", async () => {
    const payload = JSON.stringify({
      eventType: "checkout.completed",
      object: { metadata: { jobId: "job-webhook" } }
    });
    const res = await fetch(`${baseUrl}/api/webhooks/creem`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "creem-signature": "00".repeat(32)
      },
      body: payload
    });
    assert.equal(res.status, 401);
    assert.equal(verifyCreemSignature(payload, "deadbeef", secret), false);
  });
});
