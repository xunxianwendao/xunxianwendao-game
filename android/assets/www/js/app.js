/* =========================================================
   万灵当铺 · 启动
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP;
  function boot() {
    if (!WLDP || !WLDP.ui) return;
    try {
      if (WLDP.performance) WLDP.performance.init();
      WLDP.ui.init();
    } catch (err) {
      console.error("[万灵当铺] 初始化失败：", err);
      const rootEl = document.getElementById("title-screen");
      if (rootEl) {
        const hint = document.getElementById("save-hint");
        if (hint) hint.textContent = "灯没点着。请刷新页面，或检查浏览器控制台。";
      }
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : globalThis);
