const sharp = require("sharp");
const { TEMPLATE_COLORS } = require("./templates");

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 10 * 1024 * 1024;

function assertUpload(file) {
  if (!file || !file.buffer) {
    const err = new Error("Photo is required");
    err.status = 400;
    throw err;
  }
  if (file.size > MAX_BYTES || file.buffer.length > MAX_BYTES) {
    const err = new Error("Photo must be 10MB or smaller");
    err.status = 400;
    throw err;
  }
  const mime = (file.mimetype || "").toLowerCase();
  if (!ALLOWED_MIME.has(mime)) {
    const err = new Error("Photo must be JPEG, PNG, or WebP");
    err.status = 400;
    throw err;
  }
}

async function makeDemoHd(imageBuffer, templateId) {
  const background = TEMPLATE_COLORS[templateId] || "#1a1d24";
  const photo = await sharp(imageBuffer)
    .rotate()
    .resize(720, 720, { fit: "cover" })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 3,
      background
    }
  })
    .composite([{ input: photo, gravity: "center" }])
    .png()
    .toBuffer();
}

async function makeHdPng(imageBuffer) {
  return sharp(imageBuffer).rotate().png().toBuffer();
}

async function makeWatermarkedPreview(hdBuffer) {
  const preview = await sharp(hdBuffer)
    .resize(720, 720, { fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();
  const meta = await sharp(preview).metadata();
  const width = meta.width || 720;
  const height = meta.height || 720;
  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="rgba(26,29,36,0.08)"/>
      <g fill="rgba(26,29,36,0.38)" font-family="Arial, sans-serif" font-size="28" font-weight="700">
        ${watermarkLabels(width, height)}
      </g>
      <rect x="0" y="0" width="${width}" height="40" fill="rgba(47,91,234,0.88)"/>
      <text x="16" y="26" fill="#ffffff" font-family="Arial, sans-serif" font-size="16" font-weight="700">PREVIEW · WATERMARKED · UNLOCK HD</text>
    </svg>
  `);
  return sharp(preview)
    .composite([{ input: svg, gravity: "center" }])
    .png()
    .toBuffer();
}

function watermarkLabels(width, height) {
  const labels = [];
  for (let y = 80; y < height; y += 90) {
    for (let x = -20; x < width; x += 220) {
      labels.push(`<text x="${x}" y="${y}" transform="rotate(-24 ${x} ${y})">PREVIEW</text>`);
    }
  }
  return labels.join("");
}

module.exports = {
  ALLOWED_MIME,
  MAX_BYTES,
  assertUpload,
  makeDemoHd,
  makeHdPng,
  makeWatermarkedPreview
};
