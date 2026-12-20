(function () {
  const TEMPLATES = [
    { id: "cny", kind: "Holiday", name: "Lunar New Year", desc: "Lanterns and a warm reunion backdrop.", bg: ["#c62828", "#8e1b1b"], accent: "#ffd54f" },
    { id: "xmas", kind: "Holiday", name: "Christmas sweater", desc: "Snowy window light and a festive tree.", bg: ["#1b5e20", "#0d3b12"], accent: "#ef5350" },
    { id: "moon", kind: "Holiday", name: "Mid-Autumn moon", desc: "A large moon and soft evening glow.", bg: ["#1a237e", "#0d1642"], accent: "#ffe082" },
    { id: "bday", kind: "Pet", name: "Birthday party", desc: "Cake, lights, and a celebration set.", bg: ["#6a1b9a", "#4a148c"], accent: "#ffcc80" },
    { id: "hween", kind: "Holiday", name: "Halloween night", desc: "Pumpkin lights and a playful night scene.", bg: ["#4e342e", "#3e2723"], accent: "#ff9800" },
    { id: "ny", kind: "Holiday", name: "New Year fireworks", desc: "A festive night sky for countdown photos.", bg: ["#0d47a1", "#082a61"], accent: "#80d8ff" },
    { id: "sakura", kind: "Pet", name: "Sakura spring", desc: "Soft blossoms and natural daylight.", bg: ["#f8bbd0", "#f48fb1"], accent: "#fff" },
    { id: "snow", kind: "Pet", name: "Winter window", desc: "Warm indoor light and falling snow.", bg: ["#37474f", "#263238"], accent: "#ffe0b2" }
  ];

  const SAMPLES = [
    { id: "cat", name: "Sample cat" },
    { id: "dog", name: "Sample dog" },
    { id: "rabbit", name: "Sample rabbit" }
  ];

  const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
  const MAX_BYTES = 10 * 1024 * 1024;

  const state = {
    view: "wall",
    templateId: null,
    sampleId: null,
    file: null,
    generating: false,
    jobId: null,
    demoMode: true,
    paymentDemo: true,
    generationDemo: true
  };

  const $ = (id) => document.getElementById(id);

  function templateById(id) {
    return TEMPLATES.find((t) => t.id === id);
  }

  function petSvg(kind, size) {
    const s = size || 120;
    if (kind === "dog") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${s}" height="${s}" aria-hidden="true">
        <ellipse cx="60" cy="78" rx="34" ry="26" fill="#e0a15a"/>
        <circle cx="60" cy="52" r="26" fill="#e8b56a"/>
        <ellipse cx="38" cy="38" rx="10" ry="16" fill="#c9843d" transform="rotate(-20 38 38)"/>
        <ellipse cx="82" cy="38" rx="10" ry="16" fill="#c9843d" transform="rotate(20 82 38)"/>
        <circle cx="51" cy="50" r="3.2" fill="#1a1d24"/>
        <circle cx="69" cy="50" r="3.2" fill="#1a1d24"/>
        <ellipse cx="60" cy="60" rx="6" ry="4" fill="#1a1d24"/>
        <path d="M52 68 Q60 74 68 68" fill="none" stroke="#1a1d24" stroke-width="2"/>
        <ellipse cx="60" cy="96" rx="10" ry="6" fill="#f3d2a4"/>
      </svg>`;
    }
    if (kind === "rabbit") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${s}" height="${s}" aria-hidden="true">
        <ellipse cx="42" cy="28" rx="8" ry="22" fill="#f3e6d8"/>
        <ellipse cx="78" cy="28" rx="8" ry="22" fill="#f3e6d8"/>
        <ellipse cx="42" cy="30" rx="4" ry="14" fill="#f7b6c8"/>
        <ellipse cx="78" cy="30" rx="4" ry="14" fill="#f7b6c8"/>
        <circle cx="60" cy="62" r="28" fill="#f7efe6"/>
        <circle cx="50" cy="60" r="3.2" fill="#1a1d24"/>
        <circle cx="70" cy="60" r="3.2" fill="#1a1d24"/>
        <ellipse cx="60" cy="70" rx="5" ry="3.5" fill="#e89aaa"/>
        <ellipse cx="60" cy="96" rx="22" ry="14" fill="#f7efe6"/>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${s}" height="${s}" aria-hidden="true">
      <ellipse cx="60" cy="78" rx="32" ry="24" fill="#f0a14a"/>
      <circle cx="60" cy="52" r="26" fill="#f4b15c"/>
      <polygon points="38,40 46,18 56,40" fill="#f4b15c"/>
      <polygon points="82,40 74,18 64,40" fill="#f4b15c"/>
      <polygon points="42,38 47,24 53,38" fill="#f7c9a0"/>
      <polygon points="78,38 73,24 67,38" fill="#f7c9a0"/>
      <circle cx="51" cy="50" r="3.2" fill="#1a1d24"/>
      <circle cx="69" cy="50" r="3.2" fill="#1a1d24"/>
      <ellipse cx="60" cy="59" rx="5" ry="3.5" fill="#e07a5f"/>
      <path d="M50 66 Q60 73 70 66" fill="none" stroke="#1a1d24" stroke-width="2"/>
      <path d="M30 56 H44 M30 62 H44 M76 56 H90 M76 62 H90" stroke="#1a1d24" stroke-width="1.4"/>
    </svg>`;
  }

  function templateArt(tpl) {
    const [c1, c2] = tpl.bg;
    let extra = "";
    if (tpl.id === "cny") {
      extra = `<circle cx="36" cy="28" r="12" fill="${tpl.accent}"/><rect x="31" y="38" width="10" height="14" rx="2" fill="#ffecb3"/>
        <circle cx="164" cy="28" r="12" fill="${tpl.accent}"/><rect x="159" y="38" width="10" height="14" rx="2" fill="#ffecb3"/>
        <rect x="78" y="12" width="44" height="10" rx="2" fill="${tpl.accent}"/>`;
    } else if (tpl.id === "xmas") {
      extra = `<polygon points="42,18 28,52 56,52" fill="#81c784"/><polygon points="42,30 30,60 54,60" fill="#66bb6a"/>
        <rect x="38" y="60" width="8" height="10" fill="#6d4c41"/><circle cx="42" cy="20" r="3" fill="${tpl.accent}"/>`;
    } else if (tpl.id === "moon") {
      extra = `<circle cx="156" cy="30" r="18" fill="${tpl.accent}"/><circle cx="163" cy="26" r="14" fill="${c1}"/>`;
    } else if (tpl.id === "bday") {
      extra = `<rect x="28" y="28" width="36" height="22" rx="3" fill="#fff"/><rect x="34" y="18" width="5" height="12" fill="${tpl.accent}"/>
        <rect x="52" y="18" width="5" height="12" fill="${tpl.accent}"/>`;
    } else if (tpl.id === "hween") {
      extra = `<ellipse cx="40" cy="36" rx="18" ry="14" fill="${tpl.accent}"/>`;
    } else if (tpl.id === "ny") {
      extra = `<circle cx="40" cy="28" r="3" fill="${tpl.accent}"/><circle cx="150" cy="26" r="3" fill="#ff8a80"/>
        <path d="M100 10 L104 26 L96 26 Z" fill="${tpl.accent}"/>`;
    } else if (tpl.id === "sakura") {
      extra = `<circle cx="36" cy="28" r="8" fill="#fff"/><circle cx="160" cy="30" r="7" fill="#fff"/>`;
    } else {
      extra = `<rect x="0" y="86" width="200" height="34" fill="#90a4ae" opacity=".35"/>
        <rect x="28" y="32" width="36" height="26" rx="3" fill="${tpl.accent}" opacity=".9"/>`;
    }
    return `<svg class="art" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="g-${tpl.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
      </linearGradient></defs>
      <rect width="200" height="120" fill="url(#g-${tpl.id})"/>
      ${extra}
      <ellipse cx="100" cy="96" rx="20" ry="14" fill="#f4b15c"/>
      <circle cx="100" cy="80" r="15" fill="#f4b15c"/>
      <polygon points="88,73 93,60 98,73" fill="#f4b15c"/>
      <polygon points="112,73 107,60 102,73" fill="#f4b15c"/>
      <circle cx="94" cy="79" r="1.8" fill="#1a1d24"/>
      <circle cx="106" cy="79" r="1.8" fill="#1a1d24"/>
    </svg>`;
  }

  function svgToPngFile(svg, filename) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff7ee";
        ctx.fillRect(0, 0, 512, 512);
        ctx.drawImage(img, 64, 64, 384, 384);
        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error("Could not prepare sample photo"));
          resolve(new File([blob], filename, { type: "image/png" }));
        }, "image/png");
      };
      img.onerror = function () { reject(new Error("Could not read sample photo")); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function setView(view) {
    state.view = view;
    ["wall", "upload", "preview", "pay", "result"].forEach((v) => {
      $("view-" + v).classList.toggle("hidden", v !== view);
    });
    document.querySelectorAll(".steps li").forEach((el) => {
      const order = ["wall", "upload", "preview", "pay", "result"];
      const i = order.indexOf(el.dataset.step);
      const cur = order.indexOf(view);
      el.classList.toggle("current", i === cur);
      el.classList.toggle("done", i < cur);
    });
    window.scrollTo(0, 0);
  }

  function renderWall() {
    $("wall-grid").innerHTML = TEMPLATES.map((tpl) => `
      <button class="tpl" type="button" data-id="${tpl.id}">
        ${templateArt(tpl)}
        <div class="meta">
          <div class="kind">${tpl.kind}</div>
          <h3>${tpl.name}</h3>
          <p>${tpl.desc}</p>
        </div>
      </button>
    `).join("");
    $("wall-grid").querySelectorAll(".tpl").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.templateId = btn.dataset.id;
        state.sampleId = null;
        state.file = null;
        state.jobId = null;
        renderUpload();
        setView("upload");
      });
    });
  }

  function updateGenerateState() {
    $("btn-generate").disabled = !state.file || state.generating;
    $("file-label").textContent = state.file ? state.file.name : "No file selected";
    $("upload-status").textContent = state.file
      ? "Photo ready. Generate a watermarked preview."
      : "Upload a photo or pick a sample.";
  }

  function renderUpload() {
    const tpl = templateById(state.templateId);
    $("upload-title").textContent = tpl.name;
    $("upload-desc").textContent = tpl.desc + " Upload a pet photo or use a sample.";
    $("upload-art").innerHTML = templateArt(tpl);
    $("sample-row").innerHTML = SAMPLES.map((s) => `
      <button class="sample${state.sampleId === s.id ? " selected" : ""}" type="button" data-id="${s.id}">
        ${petSvg(s.id, 120)}
        <span>${s.name}</span>
      </button>
    `).join("");
    $("sample-row").querySelectorAll(".sample").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          state.sampleId = btn.dataset.id;
          state.file = await svgToPngFile(petSvg(state.sampleId, 240), state.sampleId + "-sample.png");
          renderUpload();
        } catch (err) {
          $("upload-status").textContent = err.message;
        }
      });
    });
    updateGenerateState();
  }

  function validateFile(file) {
    if (!file) return "Choose a photo first.";
    if (!ALLOWED.includes(file.type)) return "Use a JPEG, PNG, or WebP photo.";
    if (file.size > MAX_BYTES) return "Photo must be 10MB or smaller.";
    return "";
  }

  async function acceptFile(file) {
    const error = validateFile(file);
    $("dropzone").classList.toggle("error", Boolean(error));
    if (error) {
      $("upload-status").textContent = error;
      return;
    }
    state.file = file;
    state.sampleId = null;
    renderUpload();
  }

  async function generate() {
    if (!state.file || state.generating) return;
    state.generating = true;
    updateGenerateState();
    $("upload-status").textContent = state.generationDemo
      ? "Demo Mode: creating a local watermarked preview…"
      : "Generating with FAL…";
    try {
      const form = new FormData();
      form.append("templateId", state.templateId);
      form.append("image", state.file, state.file.name);
      const res = await fetch("/api/generate", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generate failed");
      state.jobId = data.jobId;
      $("preview-image").src = data.previewUrl + "?t=" + Date.now();
      $("preview-caption").textContent = templateById(state.templateId).name + " preview";
      $("preview-note").textContent = data.demoMode
        ? "Demo Mode preview. No FAL credits were used."
        : "FAL generated this watermarked preview.";
      setView("preview");
    } catch (err) {
      $("upload-status").textContent = err.message;
    } finally {
      state.generating = false;
      updateGenerateState();
    }
  }

  function showPay() {
    const tpl = templateById(state.templateId);
    $("pay-template").textContent = tpl ? tpl.name : "";
    if (state.paymentDemo) {
      $("pay-title").textContent = "Demo unlock";
      $("pay-lead").textContent = "Demo Mode: Creem keys are not set, so this step unlocks locally and does not charge $4.99.";
      $("pay-copy").textContent = "Local demo unlock only. No checkout session is created.";
      $("btn-confirm-pay").textContent = "Confirm demo unlock";
    } else {
      $("pay-title").textContent = "Unlock HD";
      $("pay-lead").textContent = "You will be redirected to Creem checkout for a one-time $4.99 payment.";
      $("pay-copy").textContent = "HD download after payment. No subscription.";
      $("btn-confirm-pay").textContent = "Continue to checkout";
    }
    setView("pay");
  }

  async function confirmPay() {
    $("pay-status").textContent = "Starting checkout…";
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: state.jobId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (data.demoMode) {
        const unlocked = await fetch("/api/demo-unlock/" + state.jobId, { method: "POST" });
        const unlockData = await unlocked.json();
        if (!unlocked.ok) throw new Error(unlockData.error || "Demo unlock failed");
        await showResult();
        return;
      }
      if (data.alreadyPaid) {
        await showResult();
      }
    } catch (err) {
      $("pay-status").textContent = err.message;
    }
  }

  async function showResult() {
    $("result-image").src = "/api/download/" + state.jobId + "?inline=1&t=" + Date.now();
    $("btn-download").href = "/api/download/" + state.jobId;
    $("result-caption").textContent = ((templateById(state.templateId) || {}).name || "Unlocked") + " HD";
    if (state.paymentDemo) {
      $("result-lead").textContent = "Demo Mode unlock complete. Download the unwatermarked HD PNG. No payment was taken.";
      $("result-note").textContent = "The watermark is removed after the local demo unlock.";
      $("download-status").textContent = "Demo Mode unlock complete. No payment was taken.";
    } else {
      $("result-lead").textContent = "Payment confirmed. Download the unwatermarked HD PNG.";
      $("result-note").textContent = "The watermark is removed after payment verification.";
      $("download-status").textContent = "HD download is ready.";
    }
    setView("result");
  }

  async function pollOrder(jobId, checkoutId) {
    setView("pay");
    $("pay-status").textContent = "Confirming payment…";
    for (let i = 0; i < 20; i += 1) {
      const query = checkoutId ? ("?checkout_id=" + encodeURIComponent(checkoutId)) : "";
      const res = await fetch("/api/order/" + jobId + query);
      const order = await res.json();
      if (res.ok && order.paid) {
        state.jobId = jobId;
        state.templateId = order.templateId;
        await showResult();
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    $("pay-status").textContent = "Payment is not confirmed yet. Refresh in a moment.";
  }

  function resetToWall() {
    state.templateId = null;
    state.sampleId = null;
    state.file = null;
    state.jobId = null;
    state.generating = false;
    setView("wall");
  }

  async function loadStatus() {
    try {
      const status = await fetch("/api/status").then((r) => r.json());
      state.demoMode = Boolean(status.demoMode);
      state.paymentDemo = Boolean(status.paymentDemo);
      state.generationDemo = Boolean(status.generationDemo);
      if (status.demoMode) {
        $("mode-tag").textContent = "Demo Mode";
        $("mode-copy").textContent = "Server keys are missing. Generation and checkout use local fallbacks. No FAL credits, no Creem charge.";
      } else {
        $("mode-tag").textContent = "Live";
        $("mode-copy").textContent = "FAL generation and Creem $4.99 one-time checkout are enabled.";
      }
    } catch (err) {
      $("mode-tag").textContent = "Demo Mode";
      $("mode-copy").textContent = "API server is not reachable. Start it with npm start.";
    }
  }

  function bind() {
    $("btn-back-wall").addEventListener("click", () => setView("wall"));
    $("btn-generate").addEventListener("click", generate);
    $("btn-unlock").addEventListener("click", showPay);
    $("btn-back-preview").addEventListener("click", () => setView("preview"));
    $("btn-confirm-pay").addEventListener("click", confirmPay);
    $("btn-again").addEventListener("click", resetToWall);
    $("btn-restart-preview").addEventListener("click", () => {
      renderUpload();
      setView("upload");
    });
    $("file-input").addEventListener("change", (event) => {
      acceptFile(event.target.files && event.target.files[0]);
    });
    const dropzone = $("dropzone");
    ["dragenter", "dragover"].forEach((name) => {
      dropzone.addEventListener(name, (event) => {
        event.preventDefault();
        dropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((name) => {
      dropzone.addEventListener(name, (event) => {
        event.preventDefault();
        dropzone.classList.remove("dragover");
      });
    });
    dropzone.addEventListener("drop", (event) => {
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      acceptFile(file);
    });
  }

  async function boot() {
    renderWall();
    bind();
    await loadStatus();
    const params = new URLSearchParams(window.location.search);
    const jobId = params.get("jobId");
    if (jobId && (params.get("paid") === "1" || params.get("checkout_id"))) {
      await pollOrder(jobId, params.get("checkout_id"));
      return;
    }
    setView("wall");
  }

  boot();
})();
