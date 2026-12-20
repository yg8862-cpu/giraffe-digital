const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { buildFalRequest, resolveFalModel } = require("../server/fal");
const { buildCreemCheckoutRequest, buildCreemCheckoutLookup } = require("../server/creem");

describe("FAL and Creem payload construction", () => {
  it("builds a FAL edit request with a data URI image and template prompt", () => {
    const imageBuffer = Buffer.from("fake-image");
    const request = buildFalRequest({
      falKey: "fal_test_key",
      falImageModel: "fal-ai/nano-banana-pro",
      prompt: "Edit the uploaded pet photo into a festive Lunar New Year portrait.",
      imageBuffer,
      mimeType: "image/png"
    });

    assert.equal(resolveFalModel("fal-ai/nano-banana-pro", true), "fal-ai/nano-banana-pro/edit");
    assert.equal(request.url, "https://fal.run/fal-ai/nano-banana-pro/edit");
    assert.equal(request.method, "POST");
    assert.equal(request.headers.Authorization, "Key fal_test_key");
    assert.equal(request.body.prompt.includes("Lunar New Year"), true);
    assert.equal(request.body.output_format, "png");
    assert.equal(request.body.image_urls.length, 1);
    assert.match(request.body.image_urls[0], /^data:image\/png;base64,/);
  });

  it("builds a Creem test-mode checkout with product, success URL, and metadata", () => {
    const request = buildCreemCheckoutRequest({
      creemApiKey: "creem_test_key",
      creemProductId: "prod_hd_unlock",
      creemTestMode: true,
      appBaseUrl: "http://127.0.0.1:8787",
      jobId: "job-123",
      templateId: "cny"
    });

    assert.equal(request.url, "https://test-api.creem.io/v1/checkouts");
    assert.equal(request.headers["x-api-key"], "creem_test_key");
    assert.equal(request.body.product_id, "prod_hd_unlock");
    assert.equal(
      request.body.success_url,
      "http://127.0.0.1:8787/apps/ai-photo-templates/?jobId=job-123&paid=1"
    );
    assert.deepEqual(request.body.metadata, { jobId: "job-123", templateId: "cny" });
  });

  it("builds a live Creem checkout lookup URL", () => {
    const request = buildCreemCheckoutLookup({
      creemApiKey: "creem_live_key",
      creemTestMode: false,
      checkoutId: "chk_123"
    });
    assert.equal(request.url, "https://api.creem.io/v1/checkouts?checkout_id=chk_123");
    assert.equal(request.method, "GET");
  });
});
