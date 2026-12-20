const DEFAULT_MODEL = "fal-ai/nano-banana-pro";

function resolveFalModel(configuredModel, hasImage) {
  const model = (configuredModel || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  if (hasImage && model === "fal-ai/nano-banana-pro") {
    return "fal-ai/nano-banana-pro/edit";
  }
  return model;
}

function toDataUri(buffer, mimeType) {
  const mime = mimeType || "image/png";
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

function buildFalRequest({ falKey, falImageModel, prompt, imageBuffer, mimeType }) {
  const hasImage = Boolean(imageBuffer && imageBuffer.length);
  const model = resolveFalModel(falImageModel, hasImage);
  const body = {
    prompt,
    num_images: 1,
    output_format: "png",
    sync_mode: true,
    resolution: "1K"
  };
  if (hasImage) {
    body.image_urls = [toDataUri(imageBuffer, mimeType)];
  }
  return {
    url: `https://fal.run/${model}`,
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json"
    },
    body
  };
}

async function downloadImage(url, fetchImpl) {
  if (url.startsWith("data:")) {
    const comma = url.indexOf(",");
    const meta = url.slice(0, comma);
    const data = url.slice(comma + 1);
    const mimeMatch = meta.match(/data:([^;]+)/);
    return {
      buffer: Buffer.from(data, "base64"),
      mimeType: mimeMatch ? mimeMatch[1] : "image/png"
    };
  }
  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new Error(`Failed to download FAL image (${res.status})`);
  }
  const arrayBuf = await res.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuf),
    mimeType: res.headers.get("content-type") || "image/png"
  };
}

async function generateWithFal({ falKey, falImageModel, prompt, imageBuffer, mimeType, fetchImpl = fetch }) {
  const request = buildFalRequest({ falKey, falImageModel, prompt, imageBuffer, mimeType });
  const res = await fetchImpl(request.url, {
    method: request.method,
    headers: request.headers,
    body: JSON.stringify(request.body)
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (err) {
    throw new Error(`FAL returned non-JSON (${res.status})`);
  }
  if (!res.ok) {
    const detail = json.detail || json.error || json.message || text.slice(0, 200);
    throw new Error(`FAL request failed (${res.status}): ${detail}`);
  }
  const image = json.images && json.images[0];
  if (!image || !image.url) {
    throw new Error("FAL response did not include an image URL");
  }
  return downloadImage(image.url, fetchImpl);
}

module.exports = {
  DEFAULT_MODEL,
  resolveFalModel,
  toDataUri,
  buildFalRequest,
  generateWithFal
};
