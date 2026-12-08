/* =========================================================
   寻仙问道 · 入场剧情动画
   不是两张插画切换，而是 27 秒的镜头动画：
   雨镇 → 推近铺门 → 门开人影 → 柜台翻账 → 铜印落账 → 题名。
   Canvas 2D 程序化绘制，无外部视频，低画质自动减雨。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const KEY = "wanling_cg_seen_v2";
  const DURATION = 27.0;
  const SHOTS = [
    { at: 0.0, cam: { x: 800, y: 450, z: 1.00 }, text: ["青石镇的雨，下了七天。", "第八夜，万灵当铺的灯还亮着。"] },
    { at: 4.6, cam: { x: 800, y: 410, z: 1.55 }, text: ["檐下的灯笼，一盏一盏亮起来。", "有人踩着雨水，走到了门前。"] },
    { at: 9.2, cam: { x: 800, y: 520, z: 2.50 }, text: ["门后没有神佛，只有一张旧柜台。", "和一笔，等了三百年的账。"] },
    { at: 13.8, cam: { x: 800, y: 530, z: 2.10 }, text: ["当的是旧物，押的是因果。", "有主之物方可当，契约必偿。"] },
    { at: 18.4, cam: { x: 800, y: 470, z: 1.72 }, text: ["印落，账成。", "店内不可动武。"] },
    { at: 22.6, cam: { x: 800, y: 450, z: 1.00 }, text: ["寻仙问道", "卷一 · 青石镇的雨"] }
  ];
  let overlay = null;
  let canvas = null;
  let ctx = null;
  let raf = 0;
  let startTime = 0;
  let finishHandler = null;
  let running = false;
  let vw = 1600;
  let vh = 900;
  let dpr = 1;
  let low = false;
  let currentShot = -1;
  let textA = null;
  let textB = null;
  let progress = null;

  function seen() {
    try { return root.localStorage && root.localStorage.getItem(KEY) === "1"; } catch (err) { return false; }
  }
  function markSeen() {
    try { if (root.localStorage) root.localStorage.setItem(KEY, "1"); } catch (err) {}
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smooth(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function hexA(hex, a) {
    const n = hex.replace("#", "");
    const r = parseInt(n.substring(0, 2), 16), g = parseInt(n.substring(2, 4), 16), b = parseInt(n.substring(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  function create() {
    if (overlay) return overlay;
    overlay = root.document.createElement("div");
    overlay.className = "cg-overlay";
    overlay.innerHTML = `
      <div class="cg-stage">
        <canvas class="cg-canvas" aria-label="寻仙问道剧情动画"></canvas>
        <div class="cg-vignette"></div>
        <div class="cg-grain"></div>
        <div class="cg-text">
          <p class="cg-kicker">万灵当铺 · 青石镇</p>
          <h2 class="cg-title"><span data-cg-a></span></h2>
          <p class="cg-line" data-cg-b></p>
        </div>
        <div class="cg-progress"><i data-cg-progress></i></div>
        <button class="cg-skip" type="button">跳过剧情</button>
      </div>`;
    root.document.body.appendChild(overlay);
    canvas = overlay.querySelector(".cg-canvas");
    ctx = canvas.getContext("2d");
    textA = overlay.querySelector("[data-cg-a]");
    textB = overlay.querySelector("[data-cg-b]");
    progress = overlay.querySelector("[data-cg-progress]");
    overlay.querySelector(".cg-skip").addEventListener("click", skip);
    root.document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && overlay && overlay.classList.contains("is-open")) skip();
    });
    root.addEventListener("resize", resize);
    return overlay;
  }

  function resize() {
    if (!canvas) return;
    const rect = overlay.getBoundingClientRect();
    vw = Math.max(320, rect.width);
    vh = Math.max(320, rect.height);
    dpr = Math.min(2, root.devicePixelRatio || 1);
    if (low) dpr = 1;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + "px";
    canvas.style.height = vh + "px";
  }

  function setShot(index) {
    if (index === currentShot) return;
    currentShot = index;
    const shot = SHOTS[index];
    if (!shot) return;
    if (textA) {
      textA.textContent = shot.text[0];
      textA.classList.remove("is-show");
      void textA.offsetWidth;
      textA.classList.add("is-show");
    }
    if (textB) {
      textB.textContent = shot.text[1];
      textB.classList.remove("is-show");
      void textB.offsetWidth;
      textB.classList.add("is-show");
    }
    if (overlay) overlay.dataset.shot = String(index + 1);
  }

  function cameraAt(t) {
    let i = SHOTS.length - 1;
    for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].at) i = k;
    const from = SHOTS[i].cam;
    const to = SHOTS[Math.min(i + 1, SHOTS.length - 1)].cam;
    const span = i < SHOTS.length - 1 ? SHOTS[i + 1].at - SHOTS[i].at : 4.0;
    const p = smooth((t - SHOTS[i].at) / span);
    return {
      x: lerp(from.x, to.x, p),
      y: lerp(from.y, to.y, p),
      z: lerp(from.z, to.z, p)
    };
  }

  function drawSky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, "#071011");
    g.addColorStop(.48, "#0c1718");
    g.addColorStop(1, "#141914");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);

    // 月轮
    const mx = vw * .76, my = vh * .20, mr = Math.min(vw, vh) * .11;
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 2.6);
    mg.addColorStop(0, "rgba(231,213,166,.18)");
    mg.addColorStop(.36, "rgba(201,181,133,.08)");
    mg.addColorStop(1, "rgba(201,181,133,0)");
    ctx.fillStyle = mg;
    ctx.fillRect(mx - mr * 2.6, my - mr * 2.6, mr * 5.2, mr * 5.2);
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(223,206,163,.75)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx + mr * .18, my - mr * .10, mr * .86, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(12,22,22,.92)";
    ctx.fill();

    // 墨云
    ctx.save();
    ctx.globalAlpha = .32;
    for (let i = 0; i < 6; i++) {
      const x = vw * (.05 + i * .17) + Math.sin(t * .04 + i) * 18;
      const y = vh * (.10 + (i % 3) * .045);
      ctx.beginPath();
      ctx.ellipse(x, y, vw * .15, vh * .035, -.08, 0, Math.PI * 2);
      ctx.fillStyle = "#0a1414";
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMountain(cam) {
    ctx.save();
    const layers = [
      { y: 585, col: "#0a1211", amp: 70, alpha: .88 },
      { y: 650, col: "#09100e", amp: 44, alpha: .92 },
      { y: 712, col: "#070c0a", amp: 28, alpha: 1 }
    ];
    layers.forEach((L, index) => {
      ctx.beginPath();
      ctx.moveTo(-400, 900);
      ctx.lineTo(-400, L.y);
      for (let x = -400; x <= 2000; x += 80) {
        const y = L.y - Math.sin(x * .006 + index * 1.7) * L.amp
          - Math.sin(x * .017 + index) * L.amp * .42;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(2000, 900);
      ctx.closePath();
      ctx.globalAlpha = L.alpha;
      ctx.fillStyle = L.col;
      ctx.fill();
    });
    // 镇上的屋顶
    for (let i = 0; i < 7; i++) {
      const x = 70 + i * 185;
      const y = 565 + (i % 3) * 16;
      ctx.fillStyle = "rgba(9,13,11,.92)";
      ctx.fillRect(x, y, 150, 100);
      ctx.beginPath();
      ctx.moveTo(x - 18, y);
      ctx.quadraticCurveTo(x + 70, y - 46, x + 168, y);
      ctx.lineTo(x + 150, y + 9);
      ctx.lineTo(x + 5, y + 9);
      ctx.closePath();
      ctx.fill();
      if (i % 2 === 0) {
        ctx.fillStyle = "rgba(214,158,78,.50)";
        ctx.fillRect(x + 38, y + 36, 12, 18);
      }
    }
    ctx.restore();
  }

  function drawShop(cam, t, doorOpen) {
    const x = 570, y = 238, w = 460, h = 390;
    ctx.save();
    // 光晕
    const lg = ctx.createRadialGradient(x + w / 2, y + h * .72, 8, x + w / 2, y + h * .72, 420);
    lg.addColorStop(0, "rgba(245,179,88,.16)");
    lg.addColorStop(.5, "rgba(199,117,43,.05)");
    lg.addColorStop(1, "rgba(199,117,43,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(x - 200, y - 160, w + 400, h + 260);

    // 主楼
    ctx.fillStyle = "#201811";
    ctx.fillRect(x, y + 70, w, h - 70);
    ctx.fillStyle = "#17120e";
    ctx.fillRect(x + 18, y + 100, w - 36, h - 100);

    // 屋檐
    ctx.beginPath();
    ctx.moveTo(x - 48, y + 82);
    ctx.quadraticCurveTo(x + w / 2, y - 22, x + w + 48, y + 82);
    ctx.lineTo(x + w + 28, y + 102);
    ctx.quadraticCurveTo(x + w / 2, y + 4, x - 28, y + 102);
    ctx.closePath();
    ctx.fillStyle = "#0c0b08";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 84);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w + 30, y + 84);
    ctx.strokeStyle = "rgba(196,157,96,.30)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 格窗
    for (let wx = 0; wx < 2; wx++) {
      for (let wy = 0; wy < 2; wy++) {
        const gx = x + 58 + wx * 252, gy = y + 145 + wy * 112;
        ctx.fillStyle = "#0b0a07";
        ctx.fillRect(gx, gy, 90, 70);
        ctx.strokeStyle = "rgba(194,146,78,.35)";
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(gx + i * 22.5, gy); ctx.lineTo(gx + i * 22.5, gy + 70); ctx.stroke();
        }
        for (let i = 1; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo(gx, gy + i * 23.3); ctx.lineTo(gx + 90, gy + i * 23.3); ctx.stroke();
        }
      }
    }

    // 匾额
    ctx.fillStyle = "#0f0c08";
    ctx.fillRect(x + 112, y + 66, 236, 55);
    ctx.strokeStyle = "rgba(194,157,96,.7)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 112, y + 66, 236, 55);
    ctx.fillStyle = "#d8bd82";
    ctx.font = "30px KaiTi, STKaiti, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("万 灵 当 铺", x + 230, y + 94);

    // 门
    const doorX = x + 174, doorY = y + 272, doorW = 112, doorH = 142;
    ctx.fillStyle = "#080705";
    ctx.fillRect(doorX, doorY, doorW, doorH);
    const open = smooth(doorOpen);
    // 门内暖光
    ctx.save();
    ctx.globalAlpha = .25 + open * .75;
    const dg = ctx.createLinearGradient(0, doorY, 0, doorY + doorH);
    dg.addColorStop(0, "rgba(251,196,105,.85)");
    dg.addColorStop(1, "rgba(126,64,24,.12)");
    ctx.fillStyle = dg;
    ctx.fillRect(doorX, doorY, doorW, doorH);
    // 人影
    ctx.globalAlpha = open;
    ctx.fillStyle = "rgba(12,9,7,.88)";
    ctx.beginPath();
    ctx.ellipse(doorX + doorW / 2, doorY + 38, 18, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(doorX + 24, doorY + doorH);
    ctx.quadraticCurveTo(doorX + 29, doorY + 72, doorX + 56, doorY + 65);
    ctx.quadraticCurveTo(doorX + 84, doorY + 72, doorX + 89, doorY + doorH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // 门扇
    ctx.save();
    ctx.translate(doorX + doorW, doorY);
    ctx.scale(Math.max(.08, 1 - open * .92), 1);
    ctx.fillStyle = "#24170d";
    ctx.fillRect(-doorW, 0, doorW, doorH);
    ctx.strokeStyle = "rgba(206,166,103,.22)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-doorW, i * 47); ctx.lineTo(0, i * 47); ctx.stroke();
    }
    ctx.restore();

    // 灯笼
    const l1 = Math.sin(t * 1.15) * 7;
    const l2 = Math.sin(t * 1.15 + 1.7) * 7;
    lantern(x + 104, y + 150, l1, .9);
    lantern(x + w - 104, y + 150, l2, .9);
    ctx.restore();
  }

  function lantern(x, y, sway, scale) {
    ctx.save();
    ctx.translate(x + sway, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "rgba(178,141,75,.35)";
    ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(0, -28); ctx.stroke();
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 52);
    g.addColorStop(0, "rgba(255,210,133,.38)");
    g.addColorStop(.5, "rgba(219,128,47,.12)");
    g.addColorStop(1, "rgba(219,128,47,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b7582d";
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2c27b";
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2e1a0e";
    ctx.beginPath(); ctx.moveTo(-13, -20); ctx.lineTo(13, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-13, 20); ctx.lineTo(13, 20); ctx.stroke();
    ctx.restore();
  }

  function drawInterior(t) {
    ctx.save();
    ctx.fillStyle = "#120e09";
    ctx.fillRect(0, 0, 1600, 900);
    // 后墙
    const g = ctx.createLinearGradient(0, 0, 0, 900);
    g.addColorStop(0, "#17120c");
    g.addColorStop(.7, "#0d0a07");
    g.addColorStop(1, "#080604");
    ctx.fillStyle = g;
    ctx.fillRect(300, 80, 1000, 760);
    // 柜台
    ctx.fillStyle = "#2b1d11";
    ctx.fillRect(390, 610, 820, 180);
    ctx.fillStyle = "#1c140c";
    ctx.fillRect(390, 610, 820, 22);
    // 账本
    ctx.save();
    ctx.translate(800, 560);
    ctx.rotate(-.04);
    ctx.fillStyle = "#c5b184";
    ctx.fillRect(-170, -78, 340, 150);
    ctx.strokeStyle = "rgba(62,45,25,.55)";
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.moveTo(-142, -50 + i * 18); ctx.lineTo(140, -50 + i * 18); ctx.stroke();
    }
    // 翻页
    const flip = (Math.sin(t * 1.8) * .5 + .5);
    ctx.save();
    ctx.translate(170, -78);
    ctx.rotate(-0.25 - flip * .55);
    ctx.fillStyle = "rgba(225,210,174,.9)";
    ctx.fillRect(-140, 0, 140, 150);
    ctx.restore();
    ctx.restore();
    // 烛台
    candle(500, 535, t);
    candle(1100, 520, t + 1.4);
    // 铜印
    ctx.save();
    ctx.translate(810, 642);
    ctx.fillStyle = "#5d4527";
    ctx.fillRect(-44, 0, 88, 44);
    ctx.fillStyle = "#8d6a38";
    ctx.fillRect(-34, -14, 68, 22);
    ctx.restore();
    ctx.restore();
  }

  function candle(x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    const fl = 1 + Math.sin(t * 8 + x) * .08;
    const g = ctx.createRadialGradient(0, -26, 3, 0, -26, 120);
    g.addColorStop(0, "rgba(255,205,119,.25)");
    g.addColorStop(1, "rgba(255,205,119,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -26, 120, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#cbb78f";
    ctx.fillRect(-9, 0, 18, 78);
    ctx.fillStyle = "#f0b85f";
    ctx.beginPath();
    ctx.ellipse(0, -26, 8 * fl, 20 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSeal(t) {
    const p = smooth((t - 18.6) / 2.2);
    ctx.save();
    ctx.translate(vw / 2, vh * .46);
    ctx.translate(0, (1 - p) * -500);
    ctx.rotate(-.06);
    ctx.globalAlpha = .85 * p;
    // 铜印
    ctx.fillStyle = "#6b4a26";
    ctx.fillRect(-150, -150, 300, 300);
    ctx.fillStyle = "#a87b3e";
    ctx.fillRect(-138, -138, 276, 276);
    ctx.fillStyle = "#2b1b0f";
    ctx.fillRect(-105, -105, 210, 210);
    ctx.fillStyle = "#d2ae69";
    ctx.font = "144px KaiTi, STKaiti, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("當", 0, 12);
    ctx.restore();

    // 落印墨爆
    if (t > 20.3) {
      const q = smooth((t - 20.3) / 1.8);
      ctx.save();
      ctx.translate(vw / 2, vh * .52);
      ctx.globalAlpha = (1 - q) * .75;
      ctx.fillStyle = "#b64732";
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * Math.PI * 2;
        const d = (18 + (i * 37) % 150) * q * 3.0;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * d, Math.sin(a) * d * .8, Math.max(.6, 5 * (1 - q)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawWorld(t) {
    const shot = currentShot;
    const cam = cameraAt(t);
    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(cam.z, cam.z);
    ctx.translate(-cam.x, -cam.y);

    if (shot <= 2) {
      drawMountain(cam);
      drawShop(cam, t, shot === 2 ? (t - 9.2) / 4.6 : 0);
    } else if (shot === 3) {
      drawInterior(t);
    } else if (shot === 4) {
      // 印落之后回到铺面，门已开
      drawMountain(cam);
      drawShop(cam, t, 1);
    } else {
      drawMountain(cam);
      drawShop(cam, t, 1);
    }
    ctx.restore();

    if (shot === 3) drawLedgerClose(t);
    if (shot === 4) drawSeal(t);
    if (shot === 5) drawTitle(t);
  }

  function drawLedgerClose(t) {
    // 特写翻账的墨迹
    ctx.save();
    ctx.globalAlpha = .45 + .25 * Math.sin(t * 3);
    ctx.strokeStyle = "rgba(214,196,156,.42)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(vw * .24, vh * .24 + i * 18);
      ctx.lineTo(vw * .24 + 180 + (i % 3) * 36, vh * .24 + i * 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTitle(t) {
    const p = smooth((t - 22.6) / 1.4);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = "rgba(7,9,8,.55)";
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = "#e6d3ab";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = Math.round(Math.min(vw, vh) * .120) + "px KaiTi, STKaiti, serif";
    ctx.fillText("寻仙问道", vw / 2, vh * .48);
    ctx.font = Math.round(Math.min(vw, vh) * .026) + "px Consolas, monospace";
    ctx.fillStyle = "rgba(196,160,95,.9)";
    ctx.fillText("卷 一 · 青 石 镇 的 雨", vw / 2, vh * .62);
    ctx.restore();
  }

  function drawRain(t) {
    const count = low ? 60 : 150;
    ctx.save();
    ctx.strokeStyle = "rgba(174,200,194,.22)";
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const x = ((i * 97 + t * 34) % (vw + 120)) - 60;
      const y = ((i * 53 + t * 470) % (vh + 120)) - 60;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 26);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInkWipe(t) {
    // 镜头切换时的一层淡墨
    for (let i = 1; i < SHOTS.length; i++) {
      const d = t - SHOTS[i].at;
      if (d >= 0 && d < .75) {
        const p = d / .75;
        ctx.save();
        const g = ctx.createRadialGradient(vw * .5, vh * .5, 0, vw * .5, vh * .5, Math.max(vw, vh) * .75);
        g.addColorStop(0, "rgba(5,8,7,0)");
        g.addColorStop(.75, "rgba(5,8,7," + (.7 * (1 - p)) + ")");
        g.addColorStop(1, "rgba(5,8,7," + (.95 * (1 - p)) + ")");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, vw, vh);
        ctx.restore();
      }
    }
  }

  function render(now) {
    if (!running || !ctx) return;
    const t = Math.min(DURATION, (now - startTime) / 1000);
    let idx = 0;
    for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].at) idx = i;
    setShot(idx);
    if (progress) progress.style.width = (t / DURATION * 100).toFixed(2) + "%";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    drawSky(t);
    drawWorld(t);
    drawRain(t);
    drawInkWipe(t);
    if (t >= DURATION) {
      finish(true);
      return;
    }
    raf = root.requestAnimationFrame(render);
  }

  function clearTimers() {
    if (raf) root.cancelAnimationFrame(raf);
    raf = 0;
  }

  function finish(playNext) {
    clearTimers();
    running = false;
    const callback = finishHandler;
    finishHandler = null;
    markSeen();
    if (overlay) {
      overlay.classList.add("is-leaving");
      overlay.classList.remove("is-open");
      root.setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove("is-leaving");
        if (playNext && callback) callback();
      }, 560);
    } else if (playNext && callback) {
      callback();
    }
  }

  function skip() {
    finish(true);
  }

  function play(options) {
    const opts = options || {};
    const el = create();
    finishHandler = typeof opts.onDone === "function" ? opts.onDone : null;
    low = !!(WLDP.performance && WLDP.performance.getStatus().current.fps <= 30);
    el.hidden = false;
    el.classList.remove("is-leaving");
    el.classList.add("is-open");
    resize();
    currentShot = -1;
    setShot(0);
    startTime = root.performance && root.performance.now ? root.performance.now() : Date.now();
    running = true;
    clearTimers();
    raf = root.requestAnimationFrame(render);
  }

  function maybePlay() {
    if (seen()) return false;
    play();
    return true;
  }

  function replay() {
    play();
  }

  WLDP.cinematic = {
    play: play,
    maybePlay: maybePlay,
    replay: replay,
    seen: seen,
    isOpen: () => !!(overlay && overlay.classList.contains("is-open"))
  };
})(typeof window !== "undefined" ? window : globalThis);
