/* =========================================================
   寻仙问道 · 局部水面涟漪
   每次点击只创建一张 120×120 小画布，不铺满屏幕。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const items = [];
  const MAX = 4;
  const DPR = Math.min(2, root.devicePixelRatio || 1);

  function add(x, y, strong) {
    if (!root.document || !root.document.body) return;
    while (items.length >= MAX) {
      const old = items.shift();
      if (old) old.destroy();
    }
    const size = strong ? 154 : 124;
    const canvas = root.document.createElement("canvas");
    canvas.className = "water-ripple-canvas";
    canvas.width = Math.round(size * DPR);
    canvas.height = Math.round(size * DPR);
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    canvas.style.left = (x - size / 2) + "px";
    canvas.style.top = (y - size / 2) + "px";
    root.document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) { canvas.remove(); return; }
    ctx.scale(DPR, DPR);
    const item = { canvas, ctx, size, x: size / 2, y: size / 2, age: 0, strong, start: performance.now(), raf: 0, destroy };
    items.push(item);
    item.raf = root.requestAnimationFrame((t) => frame(item, t));
  }

  function frame(item, now) {
    const life = item.strong ? 760 : 640;
    const p = Math.min(1, (now - item.start) / life);
    const { ctx, size, x, y } = item;
    ctx.clearRect(0, 0, size, size);
    if (p >= 1) { item.destroy(); return; }
    const ease = 1 - Math.pow(1 - p, 2.6);
    const maxR = item.strong ? 57 : 44;
    const r = 4 + ease * maxR;
    const fade = Math.pow(1 - p, 1.75);
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // 水面中心的一点柔光
    const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.max(8, r * .75));
    glow.addColorStop(0, `rgba(216,242,235,${.20 * fade})`);
    glow.addColorStop(.42, `rgba(159,207,206,${.10 * fade})`);
    glow.addColorStop(1, "rgba(159,207,206,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * .9, 0, Math.PI * 2);
    ctx.fill();

    // 三圈轻微不规则的水波
    for (let k = 0; k < 3; k++) {
      const rr = r * (1 - k * .18);
      const alpha = fade * (.64 - k * .16);
      ctx.beginPath();
      for (let i = 0; i <= 52; i++) {
        const a = i / 52 * Math.PI * 2;
        const wob = 1 + .035 * Math.sin(a * 5 + k * 1.7 + p * 8) + .018 * Math.sin(a * 9 - p * 5);
        const px = x + Math.cos(a) * rr * wob;
        const py = y + Math.sin(a) * rr * .72 * wob;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(207,232,226,${alpha})`;
      ctx.lineWidth = k === 0 ? 1.15 : .8;
      ctx.stroke();
    }

    // 左上高光小弧，像水面反光
    ctx.beginPath();
    ctx.arc(x - r * .08, y - r * .10, r * .62, Math.PI * 1.03, Math.PI * 1.46);
    ctx.strokeStyle = `rgba(239,211,157,${.28 * fade})`;
    ctx.lineWidth = .9;
    ctx.stroke();

    // 细小飞溅
    for (let i = 0; i < 4; i++) {
      const a = -0.65 + i * 1.28;
      const d = r * (1.02 + i * .035);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .58, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(225,242,235,${.36 * fade})`;
      ctx.fill();
    }
    ctx.restore();
    item.raf = root.requestAnimationFrame((t) => frame(item, t));
  }

  function destroy() {
    const i = items.indexOf(this);
    if (i >= 0) items.splice(i, 1);
    if (this.raf) root.cancelAnimationFrame(this.raf);
    if (this.canvas) this.canvas.remove();
  }

  WLDP.ripple = { add };
})(typeof window !== "undefined" ? window : globalThis);
