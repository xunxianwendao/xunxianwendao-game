/* =========================================================
   寻仙问道 · 插画立绘挂载
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const active = new WeakSet();

  function metaFor(id) {
    return DATA && DATA.portraitSprites ? DATA.portraitSprites[id] : null;
  }

  function mount(el) {
    if (!el || active.has(el)) return;
    const id = el.getAttribute("data-portrait");
    const meta = metaFor(id);
    if (!meta) return;
    active.add(el);
    if (meta.image) {
      el.classList.add("portrait-illustration");
      const img = root.document.createElement("img");
      img.src = meta.sheet;
      img.alt = meta.name || "";
      img.loading = "eager";
      img.decoding = "async";
      el.appendChild(img);
      return;
    }
    const scale = meta.scale || 2;
    el.classList.add("portrait-sprite");
    el.style.width = (meta.frameW * scale) + "px";
    el.style.height = (meta.frameH * scale) + "px";
    el.style.backgroundImage = 'url("' + meta.sheet + '")';
    el.style.backgroundSize = (meta.cols * meta.frameW * scale) + "px " + (meta.rows * meta.frameH * scale) + "px";
    el.style.backgroundPosition = "0 0";
    if (meta.frames <= 1) return;
    if (WLDP.performance && WLDP.performance.getStatus().current.fps <= 30) return;
    const frameMs = 1000 / (meta.fps || 24);
    const start = root.performance && root.performance.now ? root.performance.now() : Date.now();
    let raf = 0;
    let last = 0;
    function tick(now) {
      raf = root.requestAnimationFrame(tick);
      if (now - last < frameMs - 2) return;
      last = now;
      if (root.document.hidden) return;
      const index = Math.floor((now - start) / frameMs) % meta.frames;
      const col = index % meta.cols;
      const row = Math.floor(index / meta.cols);
      el.style.backgroundPosition = (-(col * meta.frameW * scale)) + "px " + (-(row * meta.frameH * scale)) + "px";
    }
    raf = root.requestAnimationFrame(tick);
    el._portraitRaf = raf;
  }

  function mountAll(scope) {
    const box = scope || root.document;
    if (!box || !box.querySelectorAll) return;
    box.querySelectorAll("[data-portrait]").forEach(mount);
  }

  function markup(id, className) {
    if (!metaFor(id)) return "";
    const meta = metaFor(id);
    return `<div class="${className || (meta.image ? "portrait-illustration" : "portrait-sprite")}" data-portrait="${id}" aria-label="${meta.name || ""}"></div>`;
  }

  WLDP.portraits = { mount: mount, mountAll: mountAll, markup: markup, meta: DATA.portraitSprites };
})(typeof window !== "undefined" ? window : globalThis);
