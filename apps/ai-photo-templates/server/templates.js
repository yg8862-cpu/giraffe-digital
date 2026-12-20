const TEMPLATES = {
  cny: {
    id: "cny",
    name: "Lunar New Year",
    prompt:
      "Edit the uploaded pet photo into a festive Lunar New Year portrait. Keep the pet recognizable. Add red lanterns, warm indoor lighting, and a tasteful holiday backdrop. Photorealistic, no text, no watermark."
  },
  xmas: {
    id: "xmas",
    name: "Christmas sweater",
    prompt:
      "Edit the uploaded pet photo into a cozy Christmas portrait. Keep the pet recognizable. Add a festive sweater look, snowy window light, and a decorated tree in the background. Photorealistic, no text, no watermark."
  },
  moon: {
    id: "moon",
    name: "Mid-Autumn moon",
    prompt:
      "Edit the uploaded pet photo into a Mid-Autumn night portrait. Keep the pet recognizable. Add a large warm moon, soft lantern glow, and a calm evening backdrop. Photorealistic, no text, no watermark."
  },
  bday: {
    id: "bday",
    name: "Birthday party",
    prompt:
      "Edit the uploaded pet photo into a cheerful birthday portrait. Keep the pet recognizable. Add a small cake, party lights, and a bright celebration backdrop. Photorealistic, no text, no watermark."
  },
  hween: {
    id: "hween",
    name: "Halloween night",
    prompt:
      "Edit the uploaded pet photo into a playful Halloween portrait. Keep the pet recognizable. Add pumpkin lights and a gentle night backdrop. Photorealistic, no gore, no text, no watermark."
  },
  ny: {
    id: "ny",
    name: "New Year fireworks",
    prompt:
      "Edit the uploaded pet photo into a New Year celebration portrait. Keep the pet recognizable. Add distant fireworks and a festive night sky. Photorealistic, no text, no watermark."
  },
  sakura: {
    id: "sakura",
    name: "Sakura spring",
    prompt:
      "Edit the uploaded pet photo into a spring sakura portrait. Keep the pet recognizable. Add soft pink blossoms and natural daylight. Photorealistic, no text, no watermark."
  },
  snow: {
    id: "snow",
    name: "Winter window",
    prompt:
      "Edit the uploaded pet photo into a winter portrait by a warm window. Keep the pet recognizable. Add falling snow outside and cozy indoor light. Photorealistic, no text, no watermark."
  }
};

const TEMPLATE_COLORS = {
  cny: "#8e1b1b",
  xmas: "#0d3b12",
  moon: "#0d1642",
  bday: "#4a148c",
  hween: "#3e2723",
  ny: "#082a61",
  sakura: "#f48fb1",
  snow: "#263238"
};

function getTemplate(id) {
  return TEMPLATES[id] || null;
}

module.exports = { TEMPLATES, TEMPLATE_COLORS, getTemplate };
