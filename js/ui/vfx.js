/* =========================================================
   万灵当铺 · 战斗特效播放
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const cache = {};

  function rootEl() { return root.document && root.document.getElementById("vfx-root"); }

  function ensure(name, callback) {
    const meta = DATA.vfx[name];
    if (!meta) return;
    if (cache[name] && cache[name].complete) { callback(); return; }
    if (cache[name]) {
      cache[name].addEventListener("load", callback, { once: true });
      return;
    }
    const img = new root.Image();
    img.onload = callback;
    img.src = meta.sheet;
    cache[name] = img;
  }

  function play(name, target, options) {
    if (!DATA.vfx[name]) return false;
    if (!WLDP.performance || !WLDP.performance.shouldPlayVfx()) return false;
    const meta = DATA.vfx[name];
    const opts = options || {};
    const layer = rootEl();
    if (!layer) return false;
    ensure(name, () => {
      const rect = target && target.getBoundingClientRect ? target.getBoundingClientRect() : null;
      if (!rect || !rect.width) return;
      const scale = Number(opts.scale) || meta.scale || 1;
      const width = meta.frameW * scale;
      const height = meta.frameH * scale;
      const node = root.document.createElement("div");
      node.className = "vfx-sprite vfx-" + name;
      node.style.width = width + "px";
      node.style.height = height + "px";
      node.style.left = (rect.left + rect.width / 2 - width / 2) + "px";
      node.style.top = (rect.top + rect.height / 2 - height * 0.62) + "px";
      node.style.backgroundImage = 'url("' + meta.sheet + '")';
      node.style.backgroundSize = (meta.cols * meta.frameW * scale) + "px " + (meta.rows * meta.frameH * scale) + "px";
      node.style.backgroundPosition = "0 0";
      layer.appendChild(node);
      const start = root.performance && root.performance.now ? root.performance.now() : Date.now();
      const frameMs = 1000 / (meta.fps || 30);
      let raf = 0;
      function tick(ts) {
        const elapsed = (root.performance && root.performance.now ? root.performance.now() : Date.now()) - start;
        const index = Math.min(meta.frames - 1, Math.floor(elapsed / frameMs));
        const col = index % meta.cols;
        const row = Math.floor(index / meta.cols);
        node.style.backgroundPosition = (-(col * meta.frameW * scale)) + "px " + (-(row * meta.frameH * scale)) + "px";
        if (index >= meta.frames - 1) {
          root.setTimeout(() => node.remove(), 60);
          return;
        }
        raf = root.requestAnimationFrame(tick);
      }
      raf = root.requestAnimationFrame(tick);
      node.addEventListener("remove", () => { if (raf) root.cancelAnimationFrame(raf); });
    });
    return true;
  }

  WLDP.vfx = { play: play, meta: DATA.vfx };
})(typeof window !== "undefined" ? window : globalThis);
