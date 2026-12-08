/* =========================================================
   万灵当铺 · 设备识别与帧率/画质调度
   30 / 60 / 120 三档，自动识别 + 手动覆盖。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const storageKey = "wanling_perf_v1";
  const defaults = { mode: "auto", targetFps: 0, quality: "auto" };
  let settings = Object.assign({}, defaults);
  let detected = null;
  let monitor = { frames: 0, startedAt: 0, fps: 0, lowSamples: 0, timer: 0, raf: 0 };
  let current = { fps: 60, quality: "medium", tier: "mid" };

  function readSettings() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      settings.mode = parsed.mode === "manual" ? "manual" : "auto";
      settings.targetFps = [0, 30, 60, 120].includes(Number(parsed.targetFps)) ? Number(parsed.targetFps) : 0;
      settings.quality = ["auto", "low", "medium", "high"].includes(parsed.quality) ? parsed.quality : "auto";
    } catch (err) { /* 忽略损坏设置 */ }
  }

  function saveSettings() {
    try {
      if (root.localStorage) root.localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch (err) { /* 隐私模式忽略 */ }
  }

  function getPlatform() {
    const ua = (root.navigator && root.navigator.userAgent) || "";
    if (root.wx && typeof root.wx.getSystemInfoSync === "function") return "wechat";
    if (/TapTap/i.test(ua)) return "taptap";
    if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
    if (/Android/i.test(ua)) return "android";
    return "web";
  }

  function getModel() {
    try {
      if (root.wx && typeof root.wx.getSystemInfoSync === "function") {
        const info = root.wx.getSystemInfoSync();
        if (info && info.model) return String(info.model);
      }
      const bridge = root.TapTapBridge || root.NativeBridge || root.AndroidBridge;
      if (bridge && typeof bridge.getDeviceModel === "function") return String(bridge.getDeviceModel());
      const ua = (root.navigator && root.navigator.userAgent) || "";
      const android = ua.match(/Android[^;]*;\s*([^;)]+?)\s+Build\//i);
      if (android) return android[1].trim();
      if (/iPhone/i.test(ua)) return "iPhone";
      if (/iPad/i.test(ua)) return "iPad";
    } catch (err) { /* bridge 不可用 */ }
    return "";
  }

  function normalizeModel(value) {
    return String(value || "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
  }

  function matchTier(model) {
    const text = normalizeModel(model).toLowerCase();
    if (!text) return null;
    for (const tier of DATA.deviceProfiles.tiers) {
      for (const source of tier.patterns) {
        try {
          if (new RegExp(source, "i").test(text)) return tier;
        } catch (err) { /* 忽略坏正则 */ }
      }
    }
    return null;
  }

  function brandFallbackTier(model, platform) {
    const text = normalizeModel(model).toLowerCase();
    const ua = ((root.navigator && root.navigator.userAgent) || "").toLowerCase();
    const hay = text + " " + ua;
    if (!hay.trim()) return null;
    const t = (id) => DATA.deviceProfiles.tiers.find((tier) => tier.id === id);
    if (/realme|真我/.test(hay)) {
      if (/gt\s*[5-9]/.test(text) || /gt\s*7/.test(text)) return t("high");
      if (/^(1[0-6]|[6-9])\b/.test(text) || /gt|neo/.test(text)) return t("mid");
      return t("low");
    }
    if (/vivo|iqoo/.test(hay)) {
      if (/nex|x(9|10|20)\d/.test(text)) return t("high");
      if (/x[5-8]0|s1[5-9]|y7\d/.test(text)) return t("mid");
      return t("low");
    }
    if (/oppo|oneplus/.test(hay)) {
      if (/find\s*x[6-9]|oneplus\s*(1[1-9]|ace\s*[3-9])/.test(text)) return t("high");
      if (/reno|find\s*x[3-5]|oneplus\s*([8-9]|10|nord)/.test(text)) return t("mid");
      return t("low");
    }
    if (/samsung|galaxy|sm-/.test(hay)) {
      if (/s2[3-9]|z\s*(fold|flip)\s*[5-9]/.test(text)) return t("high");
      if (/s2[0-2]|a[5-7]\d|note\s*20/.test(text)) return t("mid");
      return t("low");
    }
    if (/xiaomi|redmi|poco|mi\s/.test(hay)) {
      if (/1[4-9]|mix\s*(fold|5)/.test(text)) return t("high");
      if (/1[0-3]|redmi\s*(k|note)|civi/.test(text)) return t("mid");
      return t("low");
    }
    if (/huawei|honor/.test(hay)) {
      if (/mate\s*(6|7)\d|pura|magic\s*[5-9]/.test(text)) return t("high");
      if (/mate\s*[4-5]0|p[4-6]0|nova\s*(9|1[0-3])|honor\s*[7-9]0/.test(text)) return t("mid");
      return t("low");
    }
    if (/iphone|ipad|ipod/.test(hay)) {
      if (/1[3-9].*pro|2[0-9].*pro/.test(text)) return t("high");
      if (/1[1-9]|x[rs]/.test(text)) return t("mid");
      return t("low");
    }
    if (platform === "ios") return t("mid");
    return null;
  }

  function hardwareTier() {
    const cores = Number(root.navigator && root.navigator.hardwareConcurrency) || 4;
    const memory = Number(root.navigator && root.navigator.deviceMemory) || 0;
    if (cores >= 8 && (memory === 0 || memory >= 6)) return DATA.deviceProfiles.tiers.find((t) => t.id === "mid");
    return DATA.deviceProfiles.tiers.find((t) => t.id === "low");
  }

  function detect() {
    const platform = getPlatform();
    const model = getModel();
    const tier = matchTier(model) || brandFallbackTier(model, platform) || hardwareTier();
    detected = {
      platform: platform,
      model: model || (platform === "ios" ? "iPhone / iPad" : "未识别机型"),
      tier: tier.id,
      tierLabel: tier.label,
      detectedFps: tier.fps,
      detectedQuality: tier.quality,
      cores: Number(root.navigator && root.navigator.hardwareConcurrency) || 0,
      memory: Number(root.navigator && root.navigator.deviceMemory) || 0,
      dpr: Number(root.devicePixelRatio) || 1
    };
    return detected;
  }

  function resolve() {
    const info = detected || detect();
    let fps = info.detectedFps;
    let quality = info.detectedQuality;
    if (settings.mode === "manual") {
      if (settings.targetFps) fps = settings.targetFps;
      if (settings.quality !== "auto") quality = settings.quality;
      else if (settings.targetFps) quality = fps <= 30 ? "low" : fps >= 120 ? "high" : "medium";
      if (settings.targetFps === 30) quality = "low";
    }
    if (fps >= 120) quality = settings.quality === "low" ? "low" : "high";
    if (fps <= 30) quality = "low";
    return { fps: fps, quality: quality, info: info };
  }

  function apply() {
    const resolved = resolve();
    current = resolved;
    const el = root.document && root.document.documentElement;
    if (el) {
      el.dataset.perf = String(resolved.fps);
      el.dataset.quality = resolved.quality;
      el.dataset.deviceTier = resolved.info.tier;
      el.dataset.platform = resolved.info.platform;
      el.style.setProperty("--target-fps", String(resolved.fps));
    }
    try {
      root.dispatchEvent(new CustomEvent("wl:performance", { detail: getStatus() }));
    } catch (err) { /* 旧浏览器 */ }
    return getStatus();
  }

  function getStatus() {
    return {
      settings: Object.assign({}, settings),
      detected: Object.assign({}, detected),
      current: Object.assign({}, current),
      measuredFps: monitor.fps,
      degraded: monitor.lowSamples >= 2
    };
  }

  function setMode(mode) {
    settings.mode = mode === "manual" ? "manual" : "auto";
    if (settings.mode === "auto") {
      settings.targetFps = 0;
      settings.quality = "auto";
    }
    saveSettings();
    monitor.lowSamples = 0;
    return apply();
  }

  function setTarget(fps) {
    settings.mode = "manual";
    settings.targetFps = [0, 30, 60, 120].includes(Number(fps)) ? Number(fps) : 0;
    settings.quality = "auto";
    if (settings.targetFps === 30) settings.quality = "low";
    if (settings.targetFps === 120) settings.quality = "high";
    saveSettings();
    monitor.lowSamples = 0;
    return apply();
  }

  function setQuality(quality) {
    settings.mode = "manual";
    settings.quality = ["low", "medium", "high"].includes(quality) ? quality : "auto";
    saveSettings();
    monitor.lowSamples = 0;
    return apply();
  }

  function monitorFrame(ts) {
    if (!monitor.startedAt) monitor.startedAt = ts;
    monitor.frames += 1;
    const elapsed = ts - monitor.startedAt;
    if (elapsed >= 1500) {
      monitor.fps = Math.round((monitor.frames * 1000) / elapsed);
      monitor.frames = 0;
      monitor.startedAt = ts;
      if (settings.mode === "auto" && monitor.fps > 0) {
        if (monitor.fps < current.fps * 0.76 && current.quality !== "low") {
          monitor.lowSamples += 1;
          if (monitor.lowSamples >= 2) {
            settings.quality = current.quality === "high" ? "medium" : "low";
            settings.mode = "auto";
            apply();
          }
        } else {
          monitor.lowSamples = Math.max(0, monitor.lowSamples - 1);
        }
      }
    }
    monitor.raf = root.requestAnimationFrame(monitorFrame);
  }

  function startMonitor() {
    if (!root.requestAnimationFrame || monitor.raf) return;
    monitor.raf = root.requestAnimationFrame(monitorFrame);
  }

  function init() {
    readSettings();
    detect();
    apply();
    startMonitor();
    if (root.document) {
      root.document.addEventListener("visibilitychange", () => {
        const hidden = root.document.visibilityState === "hidden";
        if (root.document.documentElement) root.document.documentElement.classList.toggle("is-page-hidden", hidden);
        if (!hidden) monitor.startedAt = 0;
      });
    }
  }

  function classifyModel(model) {
    const tier = matchTier(model) || brandFallbackTier(model, "web") || hardwareTier();
    return {
      id: tier.id,
      fps: tier.fps,
      quality: tier.quality,
      label: tier.label
    };
  }

  WLDP.performance = {
    init: init,
    getStatus: getStatus,
    detect: detect,
    classifyModel: classifyModel,
    apply: apply,
    setMode: setMode,
    setTarget: setTarget,
    setQuality: setQuality,
    shouldPlayVfx: function () { return current.fps >= 60 && current.quality !== "low"; }
  };
})(typeof window !== "undefined" ? window : globalThis);
