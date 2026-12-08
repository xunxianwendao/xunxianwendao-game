/* =========================================================
   万灵当铺 · 新手教程
   不强制锁操作，只按步骤提示并高亮目标。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const G = WLDP.game;

  function S() { return WLDP.state; }
  function T() { return S() && S().tutorial; }

  const STEPS = [
    {
      id: "open",
      title: "先接第一位客人",
      text: "门外站着孙虎。点「请入内」，先看看他拿什么来当。",
      hint: "接待一位客人耗 1 时辰",
      target: "[data-action=open-customer]"
    },
    {
      id: "appraise",
      title: "开一次鉴价瞳",
      text: "孙虎拿的是十年寿元。开鉴价瞳，看来处、契约和用印。每开一次折 1 日寿元。",
      hint: "看不透也没关系，先走完这一步",
      target: "[data-action=appraise]"
    },
    {
      id: "judge",
      title: "按三条规矩判断",
      text: "有主、自愿、明码。三项不齐，这笔当不能收；点「疑当 · 冻结」，把当物留在铺里。",
      hint: "冻结不收当金，但积功德",
      target: "[data-action=freeze]"
    },
    {
      id: "accept",
      title: "再接一桩干净当",
      text: "接一位普通客人，看货、压价，收下一笔活当。活当是铺子的流水，也是客人的退路。",
      hint: "点「请入内」继续",
      target: ".customer-card:not(.is-opened) [data-action=open-customer]"
    },
    {
      id: "reminder",
      title: "去行囊发催赎帖",
      text: "活当到期前要发催赎帖。去「行囊」打开活当，发帖；没有回执，不能转死当。",
      hint: "没收到活当也没关系，这一步可跳过",
      target: "[data-view=inventory]"
    },
    {
      id: "close",
      title: "落锁收铺",
      text: "今夜的事差不多了。点「落锁收铺」，看夜结、当票与寿元，再进下一夜。",
      hint: "教程到此结束",
      target: "[data-action=end-day]"
    }
  ];

  function currentStep() {
    const t = T();
    if (!t || !t.active || t.completed || t.skipped) return null;
    return STEPS[t.step] || null;
  }

  function sync() {
    const t = T();
    if (!t || !t.active || t.completed || t.skipped) return null;
    // 若鉴价失败/不是案件，跳过冻结步
    if (t.step === 2) {
      const hasCase = S().customers.some((c) => c.appraised && c.caseInfo && c.caseInfo.verdict !== "clean");
      if (!hasCase) t.step = 3;
    }
    // 没有活当则跳过催赎帖步
    if (t.step === 4 && !S().inventory.some((i) => i.status === "pawned")) t.step = 5;
    if (t.step < 0) t.step = 0;
    if (t.step >= STEPS.length) complete();
    return currentStep();
  }

  function save() {
    try { if (G && G.save) G.save(); } catch (err) { /* 忽略 */ }
  }

  function start() {
    const t = T();
    if (!t) return;
    t.active = true;
    t.completed = false;
    t.skipped = false;
    t.step = 0;
    save();
  }

  function skip() {
    const t = T();
    if (!t) return;
    t.active = false;
    t.skipped = true;
    t.completed = true;
    S().flags.tutorialSeen = true;
    save();
  }

  function complete() {
    const t = T();
    if (!t || t.completed) return;
    t.active = false;
    t.completed = true;
    t.skipped = false;
    S().flags.tutorialSeen = true;
    if (G && G.applyEffects) G.applyEffects({ stones: 50, spirit: 5 }, { source: "新手教程" });
    if (G && G.log) G.log("新手教程完成：接客、鉴价、守规矩、发催赎帖、落锁。", "gain");
    save();
  }

  function onAction(action) {
    const t = T();
    if (!t || !t.active || t.completed || t.skipped) return;
    sync();
    if (t.step === 0 && action === "open-customer") t.step = 1;
    else if (t.step === 1 && action === "appraise") {
      const hasCase = S().customers.some((c) => c.appraised && c.caseInfo && c.caseInfo.verdict !== "clean");
      t.step = hasCase ? 2 : 3;
    } else if (t.step === 2 && (action === "freeze" || action === "decline")) t.step = 3;
    else if (t.step === 3 && action === "accept") {
      t.step = S().inventory.some((i) => i.status === "pawned") ? 4 : 5;
    } else if (t.step === 4 && action === "send-reminder") t.step = 5;
    else if (t.step === 5 && action === "end-day") {
      complete();
      return;
    }
    save();
  }

  WLDP.tutorial = {
    steps: STEPS,
    start: start,
    skip: skip,
    complete: complete,
    sync: sync,
    currentStep: sync,
    onAction: onAction
  };
})(typeof window !== "undefined" ? window : globalThis);
