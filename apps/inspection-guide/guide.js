(function () {
  const COPY = {
    zh: {
      htmlLang: "zh-CN",
      title: "跨境验货指导 — 示例原型",
      sample: "示例",
      logo: "验货指导",
      pickTitle: "跨境验货第一视角指导",
      pickLead: "选一个品类，手机对准样品。画面上给出实时提示，结束时出清单。用来判断能不能做成按次服务。",
      pickNote: "示例样品和示例提示。没有真实模型，也不调用付费接口。",
      start: "开始验货",
      end: "结束验货",
      exportPreview: "导出预览",
      backReport: "返回清单",
      again: "再验一次",
      specHead: "订单规格（示例）",
      live: "实时提示",
      sampleFrame: "示例画面",
      cameraLive: "摄像头画面",
      scanning: "正在对照规格，请把样品放在画面中央。",
      sampleFallback: "没有摄像头权限，已改用示例画面。",
      cameraOk: "已打开摄像头。提示仍为示例，用来走通流程。",
      reportTitle: "验货清单",
      reportLead: "根据本次画面整理。以下为示例结论。",
      passHead: "通过项",
      issueHead: "问题项",
      adviceHead: "建议",
      previewTitle: "清单预览",
      previewLead: "页面内预览，不发送邮件。",
      previewDoc: "验货清单（示例）",
      category: "品类",
      time: "时间",
      result: "结论",
      hold: "建议暂缓出货，先处理问题项。",
      hintKinds: { scratch: "划痕", color: "色差", spec: "规格不符" }
    },
    en: {
      htmlLang: "en",
      title: "Inspection guide — sample prototype",
      sample: "Sample",
      logo: "Inspection",
      pickTitle: "First-person inspection guide",
      pickLead: "Pick a category and point the phone at the sample. Live hints appear on the frame. A checklist is ready when you finish.",
      pickNote: "Sample goods and sample hints. No live model and no paid API.",
      start: "Start inspection",
      end: "Finish inspection",
      exportPreview: "Export preview",
      backReport: "Back to checklist",
      again: "Inspect again",
      specHead: "Order specs (sample)",
      live: "Live hints",
      sampleFrame: "Sample frame",
      cameraLive: "Camera",
      scanning: "Checking specs. Keep the sample in the center of the frame.",
      sampleFallback: "No camera permission. Using a sample frame.",
      cameraOk: "Camera is on. Hints are still samples for this walkthrough.",
      reportTitle: "Inspection checklist",
      reportLead: "Built from this session. Conclusions below are samples.",
      passHead: "Passed",
      issueHead: "Issues",
      adviceHead: "Advice",
      previewTitle: "Checklist preview",
      previewLead: "In-page preview. Nothing is emailed.",
      previewDoc: "Inspection checklist (sample)",
      category: "Category",
      time: "Time",
      result: "Result",
      hold: "Hold shipment until the issues are handled.",
      hintKinds: { scratch: "Scratch", color: "Color mismatch", spec: "Spec mismatch" }
    }
  };

  const CATS = [
    {
      id: "lamp",
      sample: "samples/lamp.svg",
      zh: { name: "灯具", desc: "台灯、落地灯。默认品类。", spec: [["品名", "示例台灯 A12"], ["功率", "12W"], ["色温", "4000K"], ["灯罩直径", "28 cm"]] },
      en: { name: "Lighting", desc: "Table and floor lamps. Default.", spec: [["Item", "Sample lamp A12"], ["Power", "12W"], ["CCT", "4000K"], ["Shade dia.", "28 cm"]] },
      hints: [
        { kind: "scratch", box: { t: 24, l: 56, w: 16, h: 16 }, zh: "灯罩右侧有一道细划痕，近看能摸到。", en: "A thin scratch on the right of the shade." },
        { kind: "color", box: { t: 64, l: 36, w: 28, h: 14 }, zh: "灯座偏黄，和确认样的拉丝金不一致。", en: "The base looks yellower than the approved brushed-gold sample." },
        { kind: "spec", box: { t: 44, l: 24, w: 52, h: 10 }, zh: "灯罩直径约 26 cm，订单写 28 cm。", en: "Shade diameter looks about 26 cm; the order says 28 cm." }
      ],
      pass: {
        zh: ["电源线外观完整", "开关位置与图纸一致", "包装配件齐全"],
        en: ["Power cord looks intact", "Switch position matches the drawing", "Packing accessories are complete"]
      },
      advice: {
        zh: ["要求工厂补拍灯罩划痕近景，确认深度。", "对照色卡后再决定灯座能否让步接收。", "复测灯罩直径，超差则拒收。"],
        en: ["Ask the factory for a close-up of the shade scratch.", "Check the base against the color card before any concession.", "Re-measure the shade. Reject if it is out of tolerance."]
      }
    },
    {
      id: "bag",
      sample: "samples/bag.svg",
      zh: { name: "箱包", desc: "手提包、双肩包。", spec: [["品名", "示例托特包 B07"], ["材质", "头层牛皮"], ["尺寸", "32 × 28 × 12 cm"], ["五金", "拉丝金"]] },
      en: { name: "Bags", desc: "Totes and backpacks.", spec: [["Item", "Sample tote B07"], ["Material", "Full-grain leather"], ["Size", "32 × 28 × 12 cm"], ["Hardware", "Brushed gold"]] },
      hints: [
        { kind: "scratch", box: { t: 38, l: 24, w: 18, h: 14 }, zh: "正面左下有一道浅划痕。", en: "A light scratch on the lower left of the front panel." },
        { kind: "color", box: { t: 36, l: 70, w: 12, h: 12 }, zh: "右侧铆钉颜色发灰，和拉丝金不一致。", en: "The right rivet looks gray, not brushed gold." },
        { kind: "spec", box: { t: 48, l: 40, w: 20, h: 12 }, zh: "锁扣宽度偏窄，和确认样不一致。", en: "The clasp is narrower than the approved sample." }
      ],
      pass: {
        zh: ["提手缝线整齐", "内衬无破损", "拉链开合顺畅"],
        en: ["Handle stitching is even", "Lining is intact", "Zipper runs smoothly"]
      },
      advice: {
        zh: ["补拍划痕和铆钉近景。", "核对五金色卡。", "用卡尺复测锁扣宽度。"],
        en: ["Photograph the scratch and rivet close up.", "Check hardware against the color card.", "Re-measure the clasp with calipers."]
      }
    },
    {
      id: "electronics",
      sample: "samples/electronics.svg",
      zh: { name: "数码配件", desc: "充电器、扩展坞。", spec: [["品名", "示例氮化镓充电器 C3"], ["接口", "USB-C"], ["功率", "65W"], ["插头", "欧规"]] },
      en: { name: "Electronics", desc: "Chargers and docks.", spec: [["Item", "Sample GaN charger C3"], ["Port", "USB-C"], ["Power", "65W"], ["Plug", "EU"]] },
      hints: [
        { kind: "scratch", box: { t: 36, l: 26, w: 20, h: 14 }, zh: "外壳左上有细划痕。", en: "A fine scratch on the upper left of the shell." },
        { kind: "color", box: { t: 32, l: 70, w: 12, h: 10 }, zh: "指示灯窗颜色偏灰，和确认样不一致。", en: "The indicator window looks grayer than the approved sample." },
        { kind: "spec", box: { t: 54, l: 60, w: 24, h: 12 }, zh: "铭牌写 65W，订单要求欧规插头，当前画面看不到插头型号。", en: "The label says 65W. The EU plug type is not visible in this frame." }
      ],
      pass: {
        zh: ["接口为 USB-C", "外壳无开裂", "配件袋完整"],
        en: ["Port is USB-C", "Shell is not cracked", "Accessory bag is complete"]
      },
      advice: {
        zh: ["补拍划痕近景。", "换角度拍插头，核对是否欧规。", "通电确认指示灯颜色。"],
        en: ["Take a close-up of the scratch.", "Change angle and confirm the EU plug.", "Power on and check the indicator color."]
      }
    }
  ];

  const state = {
    lang: "zh",
    catId: "lamp",
    screen: "pick",
    usingSample: true,
    stream: null,
    hintCount: 0,
    timers: []
  };

  const $ = (id) => document.getElementById(id);
  const t = () => COPY[state.lang];
  const cat = () => CATS.find((c) => c.id === state.catId);
  const loc = () => cat()[state.lang];

  function clearTimers() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
  }

  function stopCamera() {
    if (state.stream) {
      state.stream.getTracks().forEach((tr) => tr.stop());
      state.stream = null;
    }
    $("camera").srcObject = null;
  }

  function setLang(lang) {
    state.lang = lang;
    document.documentElement.lang = t().htmlLang;
    document.title = t().title;
    $("langZh").setAttribute("aria-pressed", lang === "zh" ? "true" : "false");
    $("langEn").setAttribute("aria-pressed", lang === "en" ? "true" : "false");
    render();
  }

  function renderCats() {
    $("catList").innerHTML = CATS.map((c) => {
      const L = c[state.lang];
      const pressed = c.id === state.catId ? "true" : "false";
      return `<button type="button" class="cat-card" data-cat="${c.id}" aria-pressed="${pressed}"><h3>${L.name}</h3><p>${L.desc}</p></button>`;
    }).join("");
    $("catList").querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.catId = btn.getAttribute("data-cat");
        render();
      });
    });
  }

  function renderSpec() {
    const L = loc();
    const rows = L.spec.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
    $("specCard").innerHTML = `<h3>${t().specHead}</h3><dl>${rows}</dl>`;
  }

  function renderHints() {
    const shown = cat().hints.slice(0, state.hintCount);
    $("hintList").innerHTML = shown.map((h) => {
      const kind = t().hintKinds[h.kind];
      const text = h[state.lang];
      return `<article class="hint"><span class="kind">${kind} · ${t().sample}</span><p>${text}</p></article>`;
    }).join("");
    $("markers").innerHTML = shown.map((h) => {
      const kind = t().hintKinds[h.kind];
      const warn = h.kind !== "scratch" ? " warn" : "";
      return `<div class="marker${warn}" style="top:${h.box.t}%;left:${h.box.l}%;width:${h.box.w}%;height:${h.box.h}%"><span>${kind}</span></div>`;
    }).join("");
  }

  function fillList(el, items, ok) {
    el.innerHTML = items.map((text) => `<div class="item"><span class="dot ${ok ? "ok" : "bad"}"></span><span>${text}</span></div>`).join("");
  }

  function renderReport() {
    const L = loc();
    $("reportLead").textContent = t().reportLead + " · " + L.name;
    fillList($("passList"), cat().pass[state.lang], true);
    fillList($("issueList"), cat().hints.map((h) => t().hintKinds[h.kind] + "： " + h[state.lang]), false);
    fillList($("adviceList"), cat().advice[state.lang], true);
  }

  function renderPreview() {
    const L = loc();
    const now = new Date();
    const stamp = now.toLocaleString(state.lang === "zh" ? "zh-CN" : "en-US");
    const pass = cat().pass[state.lang].map((x) => `<li>${x}</li>`).join("");
    const issues = cat().hints.map((h) => `<li>${t().hintKinds[h.kind]}： ${h[state.lang]}</li>`).join("");
    const advice = cat().advice[state.lang].map((x) => `<li>${x}</li>`).join("");
    $("previewSheet").innerHTML = `
      <div class="wm">${t().sample}</div>
      <p class="sample-tag">${t().sample}</p>
      <h2>${t().previewDoc}</h2>
      <p>${t().category}：${L.name}</p>
      <p>${t().time}：${stamp}</p>
      <p>${t().result}：${t().hold}</p>
      <h3>${t().passHead}</h3><ul>${pass}</ul>
      <h3>${t().issueHead}</h3><ul>${issues}</ul>
      <h3>${t().adviceHead}</h3><ul>${advice}</ul>
    `;
  }

  function renderDock() {
    const copy = t();
    let html = "";
    if (state.screen === "pick") html = `<button type="button" class="btn" id="btnStart">${copy.start}</button>`;
    if (state.screen === "inspect") html = `<button type="button" class="btn" id="btnEnd">${copy.end}</button>`;
    if (state.screen === "report") {
      html = `<button type="button" class="btn" id="btnExport">${copy.exportPreview}</button><button type="button" class="btn ghost" id="btnAgain">${copy.again}</button>`;
    }
    if (state.screen === "preview") {
      html = `<button type="button" class="btn" id="btnBack">${copy.backReport}</button>`;
    }
    $("dockInner").innerHTML = html;
    const start = $("btnStart");
    const end = $("btnEnd");
    const exp = $("btnExport");
    const again = $("btnAgain");
    const back = $("btnBack");
    if (start) start.addEventListener("click", startInspect);
    if (end) end.addEventListener("click", finishInspect);
    if (exp) exp.addEventListener("click", () => { state.screen = "preview"; render(); });
    if (again) again.addEventListener("click", resetToPick);
    if (back) back.addEventListener("click", () => { state.screen = "report"; render(); });
  }

  function showScreen(id) {
    ["screenPick", "screenInspect", "screenReport", "screenPreview"].forEach((sid) => {
      $(sid).classList.toggle("hidden", sid !== id);
    });
  }

  function render() {
    const copy = t();
    document.querySelector(".logo").textContent = copy.logo;
    $("sampleBanner").textContent = copy.sample;
    $("pickTitle").textContent = copy.pickTitle;
    $("pickLead").textContent = copy.pickLead;
    $("pickNote").textContent = copy.pickNote;
    $("liveBadge").textContent = copy.live;
    $("sampleBadge").textContent = copy.sampleFrame;
    $("reportSample").textContent = copy.sample;
    $("reportTitle").textContent = copy.reportTitle;
    $("passHead").textContent = copy.passHead;
    $("issueHead").textContent = copy.issueHead;
    $("adviceHead").textContent = copy.adviceHead;
    $("previewTitle").textContent = copy.previewTitle;
    $("previewLead").textContent = copy.previewLead;

    if (state.screen === "pick") {
      showScreen("screenPick");
      renderCats();
      renderSpec();
    } else if (state.screen === "inspect") {
      showScreen("screenInspect");
      $("inspectStatus").textContent = state.usingSample ? copy.sampleFallback : copy.cameraOk;
      $("sampleFrame").src = cat().sample;
      $("sampleFrame").alt = loc().name;
      $("sampleBadge").classList.toggle("hidden", !state.usingSample);
      $("liveBadge").textContent = copy.live;
      renderHints();
    } else if (state.screen === "report") {
      showScreen("screenReport");
      renderReport();
    } else if (state.screen === "preview") {
      showScreen("screenPreview");
      renderPreview();
    }
    renderDock();
  }

  async function startInspect() {
    clearTimers();
    state.hintCount = 0;
    state.screen = "inspect";
    state.usingSample = true;
    $("camera").classList.add("hidden");
    $("sampleFrame").classList.remove("hidden");
    $("scanLine").classList.remove("hidden");
    render();

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no camera");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });
      state.stream = stream;
      state.usingSample = false;
      $("camera").srcObject = stream;
      $("camera").classList.remove("hidden");
      $("sampleFrame").classList.add("hidden");
    } catch (err) {
      state.usingSample = true;
      stopCamera();
      $("camera").classList.add("hidden");
      $("sampleFrame").classList.remove("hidden");
    }
    render();

    state.timers.push(setTimeout(() => { state.hintCount = 1; renderHints(); }, 700));
    state.timers.push(setTimeout(() => { state.hintCount = 2; renderHints(); }, 1500));
    state.timers.push(setTimeout(() => {
      state.hintCount = 3;
      $("scanLine").classList.add("hidden");
      renderHints();
    }, 2300));
  }

  function finishInspect() {
    clearTimers();
    stopCamera();
    state.hintCount = 3;
    state.screen = "report";
    render();
  }

  function resetToPick() {
    clearTimers();
    stopCamera();
    state.screen = "pick";
    state.hintCount = 0;
    render();
  }

  $("langZh").addEventListener("click", () => setLang("zh"));
  $("langEn").addEventListener("click", () => setLang("en"));
  render();
})();
