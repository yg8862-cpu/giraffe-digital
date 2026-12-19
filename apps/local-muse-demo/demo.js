(function () {
  "use strict";

  var TASKS = {
    quote: {
      id: "quote",
      title: "整理示例报价单",
      sampleLabel: "示例报价单",
      sampleHtml:
        "<p>示例报价单 Q-DEMO-041<br>客户：示例商贸（演示）<br>日期：2026-12-18</p>" +
        "<table class=\"result-table\"><thead><tr><th>品名</th><th>数量</th><th>单价</th></tr></thead><tbody>" +
        "<tr><td>A4 复印纸</td><td>20 箱</td><td>¥86.00</td></tr>" +
        "<tr><td>中性笔</td><td>50 盒</td><td>¥12.00</td></tr>" +
        "<tr><td>文件夹</td><td>30 个</td><td>¥8.50</td></tr>" +
        "</tbody></table>" +
        "<p>备注：下周送到示例仓库。本页数据均为示例。</p>",
      steps: [
        { label: "读取本机示例报价单", hint: "只打开当前页里的示例文本，不访问网络。" },
        { label: "识别品名、数量和单价", hint: "在本机拆出三行物料。" },
        { label: "核对行金额与合计", hint: "20×86 + 50×12 + 30×8.50。" },
        { label: "写出本机整理结果", hint: "结果留在这个浏览器页面。" }
      ],
      resultHtml:
        "<p><strong>示例报价单整理结果（演示）</strong></p>" +
        "<table class=\"result-table\"><thead><tr><th>品名</th><th>数量</th><th>单价</th><th>金额</th></tr></thead><tbody>" +
        "<tr><td>A4 复印纸</td><td>20 箱</td><td>¥86.00</td><td>¥1,720.00</td></tr>" +
        "<tr><td>中性笔</td><td>50 盒</td><td>¥12.00</td><td>¥600.00</td></tr>" +
        "<tr><td>文件夹</td><td>30 个</td><td>¥8.50</td><td>¥255.00</td></tr>" +
        "</tbody></table>" +
        "<p>合计：<strong>¥2,575.00</strong>。交货：下周送到示例仓库。</p>"
    },
    mail: {
      id: "mail",
      title: "把示例邮件整理成待办",
      sampleLabel: "示例邮件",
      sampleHtml:
        "<p>发件人：示例客户 李经理（演示）<br>主题：下周物料与对账</p>" +
        "<p>正文：请把上周对账单发我一份，另外周五前确认复印纸到货时间。发票抬头用示例商贸。本页数据均为示例。</p>",
      steps: [
        { label: "读取本机示例邮件", hint: "只打开当前页里的示例文本，不访问网络。" },
        { label: "提取请求事项", hint: "找出对账、到货确认和发票抬头。" },
        { label: "整理成待办条目", hint: "每条待办带截止提示。" },
        { label: "写出本机整理结果", hint: "结果留在这个浏览器页面。" }
      ],
      resultHtml:
        "<p><strong>示例邮件待办（演示）</strong></p>" +
        "<ol class=\"todo\">" +
        "<li>向上周示例客户发送对账单。</li>" +
        "<li>周五前确认复印纸到货时间。</li>" +
        "<li>开票抬头使用「示例商贸」。</li>" +
        "</ol>" +
        "<p>来源主题：下周物料与对账。发件人：示例客户 李经理（演示）。</p>"
    }
  };

  var selectedId = null;
  var running = false;
  var timerIds = [];

  var taskButtons = document.querySelectorAll("[data-task]");
  var startBtn = document.getElementById("start-btn");
  var resetBtn = document.getElementById("reset-btn");
  var sampleBox = document.getElementById("sample-box");
  var sampleLabel = document.getElementById("sample-label");
  var sampleText = document.getElementById("sample-text");
  var progressSection = document.getElementById("progress-section");
  var stepList = document.getElementById("step-list");
  var logLine = document.getElementById("log-line");
  var resultSection = document.getElementById("result-section");
  var resultBody = document.getElementById("result-body");
  var privacyBody = document.getElementById("privacy-body");

  function clearTimers() {
    timerIds.forEach(function (id) { clearTimeout(id); });
    timerIds = [];
  }

  function setHidden(el, hidden) {
    if (hidden) el.classList.add("hidden");
    else el.classList.remove("hidden");
  }

  function renderSteps(task, activeIndex, doneThrough) {
    stepList.innerHTML = "";
    task.steps.forEach(function (step, i) {
      var li = document.createElement("li");
      if (i < doneThrough) li.className = "done";
      else if (i === activeIndex) li.className = "active";
      li.innerHTML =
        "<span class=\"n\">" + (i + 1) + "</span>" +
        "<span><span class=\"label\">" + step.label + "</span>" +
        "<span class=\"hint\">" + step.hint + "</span></span>";
      stepList.appendChild(li);
    });
  }

  function selectTask(id) {
    if (running) return;
    selectedId = id;
    var task = TASKS[id];
    taskButtons.forEach(function (btn) {
      btn.classList.toggle("selected", btn.getAttribute("data-task") === id);
      btn.setAttribute("aria-pressed", btn.getAttribute("data-task") === id ? "true" : "false");
    });
    sampleLabel.textContent = task.sampleLabel + " · 示例";
    sampleText.innerHTML = task.sampleHtml;
    setHidden(sampleBox, false);
    startBtn.disabled = false;
    startBtn.textContent = "开始";
    setHidden(progressSection, true);
    setHidden(resultSection, true);
    logLine.textContent = "";
  }

  function finish(task) {
    running = false;
    startBtn.disabled = false;
    startBtn.textContent = "再跑一遍";
    renderSteps(task, -1, task.steps.length);
    logLine.textContent = "本机演示处理完成。没有向外部模型接口发送内容。";
    resultBody.innerHTML = task.resultHtml;
    privacyBody.textContent =
      "本次处理只用了当前页面里的「" + task.sampleLabel + "」示例文本。" +
      "没有下载模型，没有调用外部模型接口，也没有把示例内容发到本机以外。" +
      "页面上的「模型在本地」「数据不出门」均为演示状态，用来判断这套流程能不能拿去给客户看。";
    setHidden(resultSection, false);
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function runTask() {
    if (!selectedId || running) return;
    var task = TASKS[selectedId];
    running = true;
    startBtn.disabled = true;
    startBtn.textContent = "处理中…";
    setHidden(resultSection, true);
    setHidden(progressSection, false);
    progressSection.scrollIntoView({ behavior: "smooth", block: "start" });

    var i = 0;
    function tick() {
      if (i < task.steps.length) {
        renderSteps(task, i, i);
        logLine.textContent = "本机步骤 " + (i + 1) + " / " + task.steps.length + "：" + task.steps[i].label;
        i += 1;
        timerIds.push(setTimeout(tick, 850));
      } else {
        finish(task);
      }
    }
    tick();
  }

  function resetAll() {
    clearTimers();
    running = false;
    selectedId = null;
    taskButtons.forEach(function (btn) {
      btn.classList.remove("selected");
      btn.setAttribute("aria-pressed", "false");
    });
    startBtn.disabled = true;
    startBtn.textContent = "开始";
    setHidden(sampleBox, true);
    setHidden(progressSection, true);
    setHidden(resultSection, true);
    logLine.textContent = "";
  }

  taskButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectTask(btn.getAttribute("data-task"));
    });
  });
  startBtn.addEventListener("click", runTask);
  resetBtn.addEventListener("click", resetAll);
})();
