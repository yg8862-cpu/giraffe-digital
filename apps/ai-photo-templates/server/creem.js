const crypto = require("crypto");

function creemBaseUrl(testMode) {
  return testMode ? "https://test-api.creem.io/v1" : "https://api.creem.io/v1";
}

function buildCreemCheckoutRequest({
  creemApiKey,
  creemProductId,
  creemTestMode,
  appBaseUrl,
  jobId,
  templateId
}) {
  const successUrl = `${appBaseUrl}/apps/ai-photo-templates/?jobId=${encodeURIComponent(jobId)}&paid=1`;
  return {
    url: `${creemBaseUrl(creemTestMode)}/checkouts`,
    method: "POST",
    headers: {
      "x-api-key": creemApiKey,
      "Content-Type": "application/json"
    },
    body: {
      product_id: creemProductId,
      success_url: successUrl,
      request_id: jobId,
      metadata: { jobId, templateId }
    }
  };
}

function buildCreemCheckoutLookup({ creemApiKey, creemTestMode, checkoutId }) {
  const params = new URLSearchParams({ checkout_id: checkoutId });
  return {
    url: `${creemBaseUrl(creemTestMode)}/checkouts?${params.toString()}`,
    method: "GET",
    headers: {
      "x-api-key": creemApiKey
    }
  };
}

function signPayload(rawBody, secret) {
  return crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
}

function verifyCreemSignature(rawBody, signatureHeader, secret) {
  if (!secret || !signatureHeader || rawBody == null) return false;
  const received = String(signatureHeader).trim();
  const computed = signPayload(rawBody, secret);
  const receivedBuf = Buffer.from(received, "utf8");
  const computedBuf = Buffer.from(computed, "utf8");
  if (receivedBuf.length !== computedBuf.length) return false;
  return crypto.timingSafeEqual(receivedBuf, computedBuf);
}

function extractCheckoutCompleted(event) {
  if (!event || typeof event !== "object") return null;
  const type = event.eventType || event.event_type || event.type;
  if (type !== "checkout.completed") return null;
  const object = event.object || event.data || {};
  const metadata = object.metadata || {};
  const jobId = metadata.jobId || metadata.job_id;
  if (!jobId) return null;
  return {
    jobId,
    checkoutId: object.id || null,
    templateId: metadata.templateId || metadata.template_id || null
  };
}

async function createCheckout(opts, fetchImpl = fetch) {
  const request = buildCreemCheckoutRequest(opts);
  const res = await fetchImpl(request.url, {
    method: request.method,
    headers: request.headers,
    body: JSON.stringify(request.body)
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || json.error || `Creem checkout failed (${res.status})`);
  }
  const checkoutUrl = json.checkout_url || json.checkoutUrl;
  const checkoutId = json.id || json.checkout_id;
  if (!checkoutUrl) {
    throw new Error("Creem checkout response missing checkout_url");
  }
  return { checkoutUrl, checkoutId, raw: json };
}

async function fetchCheckout(opts, fetchImpl = fetch) {
  const request = buildCreemCheckoutLookup(opts);
  const res = await fetchImpl(request.url, {
    method: request.method,
    headers: request.headers
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || json.error || `Creem checkout lookup failed (${res.status})`);
  }
  return json;
}

module.exports = {
  creemBaseUrl,
  buildCreemCheckoutRequest,
  buildCreemCheckoutLookup,
  signPayload,
  verifyCreemSignature,
  extractCheckoutCompleted,
  createCheckout,
  fetchCheckout
};
