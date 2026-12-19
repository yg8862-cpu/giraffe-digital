(function () {
  const TEMPLATES = [
    { id: "cny", kind: "节日", name: "春节团圆合影", desc: "红灯笼与春联底板，适合宠物节日合照。", bg: ["#c62828", "#8e1b1b"], accent: "#ffd54f" },
    { id: "xmas", kind: "节日", name: "圣诞毛衣合照", desc: "雪夜橱窗与圣诞树，节日氛围模板。", bg: ["#1b5e20", "#0d3b12"], accent: "#ef5350" },
    { id: "moon", kind: "节日", name: "中秋月圆", desc: "圆月与桂花，中秋家庭合照底板。", bg: ["#1a237e", "#0d1642"], accent: "#ffe082" },
    { id: "bday", kind: "宠物", name: "生日派对", desc: "彩旗与蛋糕，宠物生日纪念照。", bg: ["#6a1b9a", "#4a148c"], accent: "#ffcc80" },
    { id: "hween", kind: "节日", name: "万圣南瓜夜", desc: "南瓜灯与夜空，万圣节趣味合照。", bg: ["#4e342e", "#3e2723"], accent: "#ff9800" },
    { id: "ny", kind: "节日", name: "新年烟花", desc: "烟花夜空，跨年合影模板。", bg: ["#0d47a1", "#082a61"], accent: "#80d8ff" },
    { id: "sakura", kind: "宠物", name: "樱花春日", desc: "浅粉花枝，春日宠物写真底板。", bg: ["#f8bbd0", "#f48fb1"], accent: "#fff" },
    { id: "snow", kind: "宠物", name: "雪夜暖冬", desc: "窗边暖光与落雪，冬日合照模板。", bg: ["#37474f", "#263238"], accent: "#ffe0b2" }
  ];

  const SAMPLES = [
    { id: "cat", name: "示例橘猫" },
    { id: "dog", name: "示例柴犬" },
    { id: "rabbit", name: "示例兔子" }
  ];

  const state = {
    view: "wall",
    templateId: null,
    sampleId: null,
    generating: false,
    unlocked: false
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
        <rect x="38" y="60" width="8" height="10" fill="#6d4c41"/><circle cx="42" cy="20" r="3" fill="${tpl.accent}"/>
        <circle cx="158" cy="24" r="3" fill="#fff"/><circle cx="170" cy="40" r="2" fill="#fff"/>`;
    } else if (tpl.id === "moon") {
      extra = `<circle cx="156" cy="30" r="18" fill="${tpl.accent}"/><circle cx="163" cy="26" r="14" fill="${c1}"/>
        <circle cx="40" cy="28" r="2.5" fill="#fff8e1"/><circle cx="58" cy="18" r="2" fill="#fff8e1"/>`;
    } else if (tpl.id === "bday") {
      extra = `<rect x="28" y="28" width="36" height="22" rx="3" fill="#fff"/><rect x="34" y="18" width="5" height="12" fill="${tpl.accent}"/>
        <rect x="52" y="18" width="5" height="12" fill="${tpl.accent}"/><circle cx="36.5" cy="16" r="2.5" fill="#ff7043"/><circle cx="54.5" cy="16" r="2.5" fill="#ff7043"/>
        <path d="M120 16 L128 28 L112 28 Z" fill="#ffcc80"/><path d="M150 20 L158 32 L142 32 Z" fill="#80d8ff"/>`;
    } else if (tpl.id === "hween") {
      extra = `<ellipse cx="40" cy="36" rx="18" ry="14" fill="${tpl.accent}"/><polygon points="32,32 36,38 28,38" fill="#3e2723"/>
        <polygon points="48,32 52,38 44,38" fill="#3e2723"/><path d="M32 44 Q40 50 48 44" fill="#3e2723"/>
        <circle cx="160" cy="24" r="2" fill="#ffe082"/>`;
    } else if (tpl.id === "ny") {
      extra = `<circle cx="40" cy="28" r="3" fill="${tpl.accent}"/><circle cx="58" cy="18" r="2" fill="#fff"/>
        <circle cx="150" cy="26" r="3" fill="#ff8a80"/><circle cx="168" cy="18" r="2" fill="#ffe082"/>
        <path d="M100 10 L104 26 L96 26 Z" fill="${tpl.accent}"/>`;
    } else if (tpl.id === "sakura") {
      extra = `<circle cx="36" cy="28" r="8" fill="#fff"/><circle cx="58" cy="18" r="6" fill="#fff"/>
        <circle cx="160" cy="30" r="7" fill="#fff"/><circle cx="140" cy="18" r="5" fill="#fff"/>`;
    } else {
      extra = `<rect x="0" y="86" width="200" height="34" fill="#90a4ae" opacity=".35"/>
        <circle cx="36" cy="22" r="2" fill="#fff"/><circle cx="70" cy="16" r="2" fill="#fff"/><circle cx="160" cy="24" r="2" fill="#fff"/>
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

  function drawScene(canvas, opts) {
    const tpl = templateById(state.templateId);
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const [c1, c2] = tpl.bg;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = 0.9;
    if (tpl.id === "cny") {
      ctx.beginPath(); ctx.arc(90, 88, 32, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(78, 118, 24, 28);
      ctx.beginPath(); ctx.arc(w - 90, 88, 32, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(w - 102, 118, 24, 28);
      ctx.fillRect(w / 2 - 70, 36, 140, 18);
    } else if (tpl.id === "moon") {
      ctx.beginPath(); ctx.arc(w - 120, 110, 64, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(w - 100, 100, 52, 0, Math.PI * 2); ctx.fill();
    } else if (tpl.id === "xmas") {
      ctx.fillStyle = "#2e7d32";
      ctx.beginPath(); ctx.moveTo(w / 2, 40); ctx.lineTo(w / 2 - 70, 180); ctx.lineTo(w / 2 + 70, 180); ctx.fill();
    } else if (tpl.id === "hween") {
      ctx.beginPath(); ctx.ellipse(w / 2, 120, 70, 54, 0, 0, Math.PI * 2); ctx.fill();
    } else if (tpl.id === "ny") {
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = i % 2 ? "#80d8ff" : "#ffe082";
        ctx.beginPath(); ctx.arc(40 + (i * 37) % (w - 80), 40 + (i * 19) % 140, 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tpl.id === "sakura") {
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 12; i++) {
        ctx.beginPath(); ctx.arc(30 + i * 50, 40 + (i % 3) * 24, 8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tpl.id === "bday") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(w / 2 - 50, 70, 100, 60);
    } else {
      ctx.fillStyle = "rgba(255,255,255,.25)";
      ctx.fillRect(0, h - 120, w, 120);
    }
    ctx.globalAlpha = 1;

    const img = new Image();
    const svg = petSvg(state.sampleId, 280);
    img.onload = function () {
      ctx.drawImage(img, (w - 240) / 2, h - 300, 240, 240);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.fillRect(24, h - 64, w - 48, 42);
      ctx.fillStyle = "#1a1d24";
      ctx.font = "600 20px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
      ctx.fillText(tpl.name + " · 示例合成", 40, h - 36);

      if (opts.watermark) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-Math.PI / 7);
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.font = "700 36px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        for (let y = -h; y < h; y += 90) {
          for (let x = -w; x < w; x += 260) {
            ctx.fillText("示例预览", x, y);
          }
        }
        ctx.restore();
        ctx.fillStyle = "rgba(47,91,234,.85)";
        ctx.fillRect(0, 0, w, 44);
        ctx.fillStyle = "#fff";
        ctx.font = "600 18px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.fillText("示例 · 带水印预览 · 未解锁", 20, 28);
      } else {
        ctx.fillStyle = "rgba(47,91,234,.9)";
        ctx.fillRect(0, 0, w, 44);
        ctx.fillStyle = "#fff";
        ctx.font = "600 18px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.fillText("示例 · 已解锁高清 · 无水印", 20, 28);
      }
      if (opts.done) opts.done();
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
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
          <div class="kind">${tpl.kind} · 示例模板</div>
          <h3>${tpl.name}</h3>
          <p>${tpl.desc}</p>
        </div>
      </button>
    `).join("");
    $("wall-grid").querySelectorAll(".tpl").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.templateId = btn.dataset.id;
        state.sampleId = null;
        state.unlocked = false;
        renderUpload();
        setView("upload");
      });
    });
  }

  function renderUpload() {
    const tpl = templateById(state.templateId);
    $("upload-title").textContent = tpl.name;
    $("upload-desc").textContent = tpl.desc + " 请选择一张页面自带的示例照片，无需上传真实照片。";
    $("upload-art").innerHTML = templateArt(tpl);
    $("sample-row").innerHTML = SAMPLES.map((s) => `
      <button class="sample${state.sampleId === s.id ? " selected" : ""}" type="button" data-id="${s.id}">
        ${petSvg(s.id, 120)}
        <span>${s.name}</span>
      </button>
    `).join("");
    $("sample-row").querySelectorAll(".sample").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sampleId = btn.dataset.id;
        renderUpload();
      });
    });
    $("btn-generate").disabled = !state.sampleId;
    $("upload-status").textContent = state.sampleId ? "已选示例照片，可以生成带水印预览。" : "请先点选一张示例照片。";
  }

  function generate() {
    if (!state.sampleId || state.generating) return;
    state.generating = true;
    $("btn-generate").disabled = true;
    $("upload-status").textContent = "正在本地生成示例预览…";
    setTimeout(() => {
      const canvas = $("preview-canvas");
      drawScene(canvas, {
        watermark: true,
        done: function () {
          state.generating = false;
          $("preview-caption").textContent = templateById(state.templateId).name + " · 示例带水印预览";
          setView("preview");
        }
      });
    }, 700);
  }

  function showPay() {
    const tpl = templateById(state.templateId);
    $("pay-template").textContent = tpl.name;
    setView("pay");
  }

  function confirmPay() {
    state.unlocked = true;
    const canvas = $("result-canvas");
    drawScene(canvas, {
      watermark: false,
      done: function () {
        $("result-caption").textContent = templateById(state.templateId).name + " · 示例高清结果";
        setView("result");
      }
    });
  }

  function downloadDemo() {
    const canvas = $("result-canvas");
    const a = document.createElement("a");
    a.download = "sample-unlocked-hd.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
    $("download-status").textContent = "已触发演示下载（示例文件，未收款）。";
  }

  function resetToWall() {
    state.templateId = null;
    state.sampleId = null;
    state.unlocked = false;
    state.generating = false;
    setView("wall");
  }

  function bind() {
    $("btn-back-wall").addEventListener("click", () => setView("wall"));
    $("btn-generate").addEventListener("click", generate);
    $("btn-unlock").addEventListener("click", showPay);
    $("btn-back-preview").addEventListener("click", () => setView("preview"));
    $("btn-confirm-pay").addEventListener("click", confirmPay);
    $("btn-download").addEventListener("click", downloadDemo);
    $("btn-again").addEventListener("click", resetToWall);
    $("btn-restart-preview").addEventListener("click", () => {
      renderUpload();
      setView("upload");
    });
  }

  renderWall();
  bind();
  setView("wall");
})();
