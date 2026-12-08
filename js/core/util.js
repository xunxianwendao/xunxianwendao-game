/* =========================================================
   万灵当铺 · 通用工具
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const U = WLDP.util = {};

  let uidCounter = 0;
  U.uid = function (prefix) {
    uidCounter += 1;
    return (prefix || "u") + "_" + Date.now().toString(36) + "_" + uidCounter.toString(36);
  };

  U.clamp = function (value, min, max) {
    return Math.max(min, Math.min(max, value));
  };

  U.randInt = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  U.randFloat = function (min, max) {
    return Math.random() * (max - min) + min;
  };

  U.chance = function (probability) {
    return Math.random() < U.clamp(probability, 0, 1);
  };

  U.pick = function (list) {
    if (!list || !list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  };

  U.pickMany = function (list, count) {
    const pool = (list || []).slice();
    const result = [];
    while (pool.length && result.length < count) {
      result.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    return result;
  };

  U.weightedPick = function (list, weightFn) {
    if (!list || !list.length) return null;
    const weights = list.map((entry) => Math.max(0, typeof weightFn === "function" ? weightFn(entry) : entry.weight || 1));
    const total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return U.pick(list);
    let roll = Math.random() * total;
    for (let i = 0; i < list.length; i += 1) {
      roll -= weights[i];
      if (roll <= 0) return list[i];
    }
    return list[list.length - 1];
  };

  U.escapeHtml = function (value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  U.clone = function (value) {
    if (value == null) return value;
    if (typeof structuredClone === "function") {
      try { return structuredClone(value); } catch (err) { /* fall through */ }
    }
    return JSON.parse(JSON.stringify(value));
  };

  U.round = function (value) {
    return Math.round(Number(value) || 0);
  };

  U.fmt = function (value) {
    const n = Number(value) || 0;
    if (Math.abs(n) >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, "") + "万";
    return String(Math.round(n));
  };

  U.pct = function (value, digits) {
    return (Number(value) * 100).toFixed(digits == null ? 0 : digits) + "%";
  };

  U.roman = function (index) {
    return ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][index] || String(index + 1);
  };

  U.formatTime = function (timestamp) {
    if (!timestamp) return "尚未存档";
    const date = new Date(timestamp);
    const pad = (n) => String(n).padStart(2, "0");
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) + " " + pad(date.getHours()) + ":" + pad(date.getMinutes());
  };

  U.dateInfo = function (day) {
    const cfg = WLDP.DATA.date;
    const offset = (cfg.startMonth - 1) * cfg.daysPerMonth + (cfg.startDayOfMonth - 1) + Math.max(0, day - 1);
    const monthIndex = Math.floor(offset / cfg.daysPerMonth) % 12;
    const dayOfMonth = (offset % cfg.daysPerMonth) + 1;
    const monthName = cfg.monthNames[monthIndex];
    const dayName = cfg.dayNames[dayOfMonth - 1];
    const season = cfg.seasons[monthIndex];
    const festival = cfg.festivals[(monthIndex + 1) + "-" + dayOfMonth] || "";
    return {
      monthIndex, dayOfMonth, monthName, dayName, season, festival,
      label: monthName + dayName + (festival ? " · " + festival : " · " + season)
    };
  };

  U.timeName = function (actionsLeft, maxActions) {
    if (actionsLeft <= 0) return "天将明";
    const total = maxActions || 4;
    if (actionsLeft >= total) return "子时";
    if (actionsLeft >= total - 1) return "丑时";
    if (actionsLeft >= total - 2) return "寅时";
    return "卯时";
  };

  U.weather = function (id) {
    return (WLDP.DATA.weathers || []).find((w) => w.id === id) || WLDP.DATA.weathers[0];
  };

  U.sortBy = function (list, fn) {
    return list.slice().sort(fn);
  };

  U.statLabel = function (key) {
    const labels = {
      atk: "攻击", def: "防御", maxHp: "气血上限", maxMp: "灵力上限",
      insight: "悟性", luck: "气运", trade: "商道", lifespan: "寿元",
      hp: "气血", mp: "灵力", cultivation: "修为", spirit: "功德", debt: "因果债"
    };
    return labels[key] || key;
  };

  U.statUnit = function (key) {
    if (key === "lifespan") return "年";
    if (key === "cultivation" || key === "spirit") return "";
    return "";
  };

  U.effectLabels = function (effects) {
    if (!effects) return [];
    const labels = [];
    const map = {
      stones: "灵石", xianYu: "仙玉", spirit: "功德", cultivation: "修为", reputation: "声望",
      hp: "气血", mp: "灵力", lifespan: "寿元", lifespanDays: "寿元", insight: "悟性",
      luck: "气运", trade: "商道", maxHp: "气血上限", maxMp: "灵力上限", debt: "因果债"
    };
    Object.keys(map).forEach((key) => {
      const value = effects[key];
      if (value == null || value === 0) return;
      let shown = U.round(value * 100) / 100;
      if (key === "lifespan") shown = Math.round(value * 10) / 10;
      labels.push({ key, label: map[key], value: shown, text: (value > 0 ? "+" : "") + shown + (key === "lifespan" ? " 年" : key === "lifespanDays" ? " 日" : "") });
    });
    return labels;
  };

  U.sleep = function (ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  };

  U.saveIcon = function (type) {
    return type === "error" ? "×" : type === "gain" ? "＋" : "·";
  };
})(typeof window !== "undefined" ? window : globalThis);
