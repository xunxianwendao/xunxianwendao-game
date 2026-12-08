/* =========================================================
   万灵当铺 · 3D 铺子
   真 WebGL（Three.js）立体铺面：屋檐/门/灯笼/雨/镜头。
   无 WebGL 时退回 CSS 3D。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const T = root.THREE || null;
  let showcase = null;

  /* ---------------- CSS fallback ---------------- */
  function markup() {
    return `
      <div class="shop-3d">
        <div class="shop-vignette"></div>
        <div class="shop-stage">
          <div class="shop-camera">
            <div class="shop-shadow"></div>
            <div class="shop-ground"></div>
            <div class="shop-body">
              <div class="shop-roof"><i></i><b></b></div>
              <div class="shop-eave"></div>
              <div class="shop-upper">
                <div class="shop-lattice"></div>
                <div class="shop-lattice right"></div>
                <div class="shop-plaque">青石镇分号</div>
              </div>
              <div class="shop-sign"><span>萬</span><span>靈</span><span>當</span><span>鋪</span></div>
              <div class="shop-window left"></div>
              <div class="shop-window right"></div>
              <div class="shop-column left"></div>
              <div class="shop-column right"></div>
              <div class="shop-door">
                <div class="shop-door-leaf left"></div>
                <div class="shop-door-leaf right"></div>
                <div class="shop-door-glow"></div>
              </div>
              <div class="shop-counter"></div>
              <div class="shop-steps"></div>
              <div class="shop-lantern left"><i></i><b></b></div>
              <div class="shop-lantern right"><i></i><b></b></div>
              <div class="shop-banner left"><span>當</span></div>
              <div class="shop-banner right"><span>贖</span></div>
              <div class="shop-lion left"></div>
              <div class="shop-lion right"></div>
            </div>
            <div class="shop-side-plane left"></div>
            <div class="shop-side-plane right"></div>
            <div class="shop-rain"></div>
            <div class="shop-mist"></div>
            <div class="shop-light-spill"></div>
          </div>
        </div>
      </div>`;
  }

  function bindCss(host) {
    const el = host && host.querySelector(".shop-3d");
    if (!el) return;
    const camera = el.querySelector(".shop-camera");
    if (!camera) return;
    if (!root.matchMedia || !root.matchMedia("(pointer: fine)").matches) return;
    if (WLDP.performance && !WLDP.performance.shouldPlayVfx()) return;
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      camera.style.animationPlayState = "paused";
      camera.style.transform = "rotateX(" + (4 - y * 7).toFixed(2) + "deg) rotateY(" + (-18 + x * 11).toFixed(2) + "deg)";
    });
    el.addEventListener("pointerleave", () => {
      camera.style.animationPlayState = "";
      camera.style.transform = "";
    });
  }

  /* ---------------- Three.js ---------------- */
  function canUseWebGL() {
    if (!T) return false;
    try {
      const c = root.document.createElement("canvas");
      return Boolean(root.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (err) { return false; }
  }

  function textureFromCanvas(w, h, draw) {
    const canvas = root.document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    draw(ctx, w, h);
    const tex = new T.CanvasTexture(canvas);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeSignTexture() {
    return textureFromCanvas(1024, 192, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#2a1a0d"); g.addColorStop(0.55, "#120c07"); g.addColorStop(1, "#1e130a");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#b28d4b"; ctx.lineWidth = 5; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = "rgba(178,141,75,.38)"; ctx.lineWidth = 2; ctx.strokeRect(24, 24, w - 48, h - 48);
      ctx.fillStyle = "#e5c27d";
      ctx.font = "112px KaiTi, STKaiti, serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(226,171,92,.85)"; ctx.shadowBlur = 26;
      ctx.fillText("萬 靈 當 鋪", w / 2, h / 2 + 8);
    });
  }

  function makeWindowTexture() {
    return textureFromCanvas(256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h * .6, 8, w / 2, h * .55, w * .7);
      g.addColorStop(0, "#e2a85d"); g.addColorStop(.55, "#9a5b28"); g.addColorStop(1, "#2a170b");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(35,20,9,.85)"; ctx.lineWidth = 10;
      for (let i = 0; i <= w; i += 42) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); }
      for (let i = 0; i <= h; i += 42) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
      ctx.strokeStyle = "rgba(224,173,99,.5)"; ctx.lineWidth = 3; ctx.strokeRect(4, 4, w - 8, h - 8);
    });
  }

  function makeWoodTexture() {
    return textureFromCanvas(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "#1b1008"); g.addColorStop(.45, "#321e10"); g.addColorStop(1, "#140c06");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(120,80,43,.22)"; ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.strokeStyle = "rgba(0,0,0,.28)"; ctx.lineWidth = 5;
      for (let y = 42; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    });
  }

  function makeRoofTexture() {
    return textureFromCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#1c1712"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(159,132,94,.3)"; ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 4;
      for (let y = 0; y <= h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    });
  }

  function makeBannerTexture(text) {
    return textureFromCanvas(128, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#cbb88f"); g.addColorStop(1, "#8d7655");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(93,35,28,.5)"; ctx.lineWidth = 4; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = "#6c2b24";
      ctx.font = "84px KaiTi, STKaiti, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2);
    });
  }

  function makeGroundTexture() {
    return textureFromCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#0a0806"; ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * .5, h * .5, 20, w * .5, h * .5, w * .55);
      g.addColorStop(0, "rgba(193,132,62,.38)"); g.addColorStop(.5, "rgba(74,46,23,.18)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(180,145,102,.18)"; ctx.lineWidth = 2;
      for (let y = 0; y <= h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      for (let x = 0; x <= w; x += 86) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    });
  }

  function disposeHost(host) {
    if (!host) return;
    if (host._shopCleanup) {
      try { host._shopCleanup(); } catch (err) { /* ignore */ }
      host._shopCleanup = null;
    }
  }

  function render3D(host) {
    const rect = host.getBoundingClientRect();
    const width = Math.max(320, Math.round(rect.width || 640));
    const height = Math.max(180, Math.round(rect.height || 400));
    const low = WLDP.performance && WLDP.performance.getStatus().current.fps <= 30;
    host.innerHTML = `<canvas class="shop-canvas" aria-label="立体万灵当铺"></canvas><div class="shop-canvas-vignette"></div>`;
    const canvas = host.querySelector("canvas");
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (err) {
      host.innerHTML = markup();
      bindCss(host);
      return;
    }
    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 1.65));
    renderer.setSize(width, height, false);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new T.Scene();
    scene.fog = new T.Fog(0x080604, 13, 30);
    const camera = new T.PerspectiveCamera(34, width / height, 0.1, 80);
    camera.position.set(7.2, 4.5, 9.4);
    camera.lookAt(0, 2.6, 0);

    scene.add(new T.AmbientLight(0x5e4b36, 0.9));
    const key = new T.DirectionalLight(0xffc585, 1.15);
    key.position.set(-7, 9, 6);
    scene.add(key);
    const rim = new T.DirectionalLight(0x7d98a0, 0.5);
    rim.position.set(6, 4, -6);
    scene.add(rim);
    const doorLight = new T.PointLight(0xff9b45, 2.2, 10, 2);
    doorLight.position.set(0, 1.6, 2.4);
    scene.add(doorLight);

    const shop = new T.Group();
    scene.add(shop);

    const matWood = new T.MeshStandardMaterial({ map: makeWoodTexture(), color: 0x8b6a49, roughness: 0.86, metalness: 0.05 });
    const matDark = new T.MeshStandardMaterial({ color: 0x130d08, roughness: 0.92 });
    const matGold = new T.MeshStandardMaterial({ color: 0xb28d4b, roughness: 0.42, metalness: 0.45, emissive: 0x3a240b, emissiveIntensity: 0.55 });
    const matWarm = new T.MeshBasicMaterial({ color: 0xffb96a });
    const matRoof = new T.MeshStandardMaterial({ map: makeRoofTexture(), color: 0x6b5a46, roughness: 0.9 });
    const matGround = new T.MeshStandardMaterial({ map: makeGroundTexture(), color: 0x3a2a1c, roughness: 1 });
    const signTex = makeSignTexture();
    const windowTex = makeWindowTexture();

    function addBox(w, h, d, x, y, z, mat) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      shop.add(m);
      return m;
    }

    // 主楼
    addBox(7.2, 3.1, 3.2, 0, 1.55, 0, matWood);
    addBox(6.8, 2.15, 2.9, 0, 4.1, 0, matWood);
    addBox(6.95, 0.16, 3.02, 0, 3.12, 0, matGold);

    // 屋檐：两片斜屋面
    const roofL = addBox(4.35, 0.2, 4.15, -2.0, 5.28, 0, matRoof);
    roofL.rotation.z = -0.31;
    const roofR = addBox(4.35, 0.2, 4.15, 2.0, 5.28, 0, matRoof);
    roofR.rotation.z = 0.31;
    addBox(0.28, 0.28, 4.28, 0, 5.72, 0, matGold);
    // 翘角
    addBox(1.0, 0.16, 0.32, -3.65, 5.02, 1.85, matDark).rotation.z = 0.35;
    addBox(1.0, 0.16, 0.32, 3.65, 5.02, 1.85, matDark).rotation.z = -0.35;
    addBox(1.0, 0.16, 0.32, -3.65, 5.02, -1.85, matDark).rotation.z = 0.35;
    addBox(1.0, 0.16, 0.32, 3.65, 5.02, -1.85, matDark).rotation.z = -0.35;

    // 二层格窗
    const winL = new T.Mesh(new T.PlaneGeometry(1.65, 1.05), new T.MeshBasicMaterial({ map: windowTex }));
    winL.position.set(-1.9, 4.25, 1.47);
    shop.add(winL);
    const winR = winL.clone();
    winR.position.x = 1.9;
    shop.add(winR);

    // 匾额
    const sign = new T.Mesh(new T.PlaneGeometry(4.55, 0.86), new T.MeshBasicMaterial({ map: signTex, transparent: true }));
    sign.position.set(0, 3.64, 1.61);
    shop.add(sign);
    addBox(4.72, 1.0, 0.14, 0, 3.64, 1.52, matGold);

    // 一层门面
    const boardL = new T.Mesh(new T.PlaneGeometry(1.7, 1.25), new T.MeshBasicMaterial({ map: windowTex }));
    boardL.position.set(-2.2, 2.02, 1.61);
    shop.add(boardL);
    const boardR = boardL.clone();
    boardR.position.x = 2.2;
    shop.add(boardR);

    // 门
    const doorGroup = new T.Group();
    doorGroup.position.set(0, 1.18, 1.62);
    shop.add(doorGroup);
    const doorLeafL = new T.Group();
    doorLeafL.position.x = -0.68;
    const dl = new T.Mesh(new T.BoxGeometry(1.34, 2.36, 0.10), matDark);
    dl.position.x = 0.67;
    doorLeafL.add(dl);
    doorGroup.add(doorLeafL);
    const doorLeafR = new T.Group();
    doorLeafR.position.x = 0.68;
    const dr = new T.Mesh(new T.BoxGeometry(1.34, 2.36, 0.10), matDark);
    dr.position.x = -0.67;
    doorLeafR.add(dr);
    doorGroup.add(doorLeafR);
    const doorGlow = new T.Mesh(new T.PlaneGeometry(1.28, 2.2), new T.MeshBasicMaterial({ color: 0xffb45e, transparent: true, opacity: 0.92 }));
    doorGlow.position.set(0, 1.18, 1.59);
    shop.add(doorGlow);

    // 柱
    for (const x of [-3.35, 3.35]) {
      addBox(0.30, 3.0, 0.30, x, 1.55, 1.62, matDark);
      addBox(0.34, 0.12, 0.34, x, 2.95, 1.62, matGold);
    }

    // 台阶
    addBox(5.8, 0.16, 0.9, 0, 0.08, 2.05, matDark);
    addBox(5.1, 0.16, 0.8, 0, 0.24, 2.45, matDark);
    addBox(4.4, 0.16, 0.7, 0, 0.40, 2.82, matDark);

    // 地面
    const ground = new T.Mesh(new T.PlaneGeometry(34, 34), matGround);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    scene.add(ground);

    // 门前暖光
    const glow = new T.Mesh(new T.CircleGeometry(2.4, 32), new T.MeshBasicMaterial({ color: 0xc77936, transparent: true, opacity: 0.18, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(0, 0.01, 3.2);
    scene.add(glow);

    // 灯笼
    const lanterns = [];
    for (const x of [-2.72, 2.72]) {
      const g = new T.Group();
      g.position.set(x, 3.1, 1.8);
      const cord = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.68, 6), matGold);
      cord.position.y = 0.34;
      g.add(cord);
      const body = new T.Mesh(new T.CylinderGeometry(0.3, 0.36, 0.66, 16), new T.MeshStandardMaterial({ color: 0x8c3f17, emissive: 0xd85a20, emissiveIntensity: 0.7, roughness: 0.55 }));
      g.add(body);
      const cap = new T.Mesh(new T.CylinderGeometry(0.22, 0.28, 0.10, 12), matGold);
      cap.position.y = 0.40;
      g.add(cap);
      const cap2 = cap.clone();
      cap2.position.y = -0.40;
      g.add(cap2);
      const light = new T.PointLight(0xff8a35, 1.15, 7, 2);
      light.position.y = 0.1;
      g.add(light);
      shop.add(g);
      lanterns.push(g);
    }

    // 左右布幡：當 / 贖
    for (const side of [-1, 1]) {
      const tex = makeBannerTexture(side < 0 ? "當" : "贖");
      const banner = new T.Mesh(new T.PlaneGeometry(0.48, 1.55), new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide }));
      banner.position.set(side * 3.0, 2.35, 1.72);
      shop.add(banner);
    }

    // 二层栏杆
    for (let i = -2; i <= 2; i++) {
      addBox(0.06, 0.62, 0.06, i * 1.1, 3.55, 1.45, matDark);
    }
    addBox(5.6, 0.07, 0.08, 0, 3.88, 1.45, matGold);

    // 雨
    let rain = null;
    let rainPositions = null;
    if (!low) {
      const count = 620;
      rainPositions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        rainPositions[i * 3] = (Math.random() - 0.5) * 22;
        rainPositions[i * 3 + 1] = Math.random() * 13;
        rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 15 + 2;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(rainPositions, 3));
      rain = new T.Points(geo, new T.PointsMaterial({ color: 0xb8cbd0, size: 0.035, transparent: true, opacity: 0.45, depthWrite: false }));
      scene.add(rain);
    }

    // 镜头与交互
    let pointerX = 0, pointerY = 0;
    let disposed = false;
    let raf = 0;
    const clock = new T.Clock();
    const targetFps = WLDP.performance ? WLDP.performance.getStatus().current.fps : 60;
    let lastFrame = 0;
    const frameInterval = 1000 / Math.min(60, targetFps || 60);
    function onPointer(event) {
      if (low) return;
      const r = host.getBoundingClientRect();
      pointerX = ((event.clientX - r.left) / r.width - 0.5) * 0.65;
      pointerY = ((event.clientY - r.top) / r.height - 0.5) * 0.3;
    }
    host.addEventListener("pointermove", onPointer);

    function resize() {
      if (disposed) return;
      const r = host.getBoundingClientRect();
      const w = Math.max(280, Math.round(r.width || width));
      const h = Math.max(160, Math.round(r.height || height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const resizeObserver = root.ResizeObserver ? new root.ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(host);

    function animate(now) {
      if (disposed) return;
      raf = root.requestAnimationFrame(animate);
      if (now - lastFrame < frameInterval - 2) return;
      lastFrame = now;
      if (root.document.hidden) return;
      const t = clock.getElapsedTime();
      const angle = Math.sin(t * 0.13) * 0.22;
      camera.position.x = 7.2 + Math.sin(angle) * 2.2 + pointerX * 2.2;
      camera.position.z = 9.4 + Math.cos(angle) * 1.0 + pointerY * 1.4;
      camera.position.y = 4.5 + Math.sin(t * 0.23) * 0.12 - pointerY * 0.8;
      camera.lookAt(0, 2.45, 0);
      // 门缓慢开合
      const open = 0.5 + 0.5 * Math.sin(t * 0.55 - 1.2);
      const doorAngle = low ? 0.28 : 0.10 + open * 0.72;
      doorLeafL.rotation.y = -doorAngle;
      doorLeafR.rotation.y = doorAngle;
      doorLight.intensity = 1.5 + open * 0.9;
      doorGlow.material.opacity = 0.55 + open * 0.25;
      for (let i = 0; i < lanterns.length; i++) {
        lanterns[i].rotation.z = Math.sin(t * 1.25 + i * 1.7) * 0.11;
      }
      if (rain && rainPositions) {
        const pos = rain.geometry.attributes.position.array;
        for (let i = 0; i < pos.length; i += 3) {
          pos[i + 1] -= 0.055;
          if (pos[i + 1] < 0) {
            pos[i + 1] = 12 + Math.random() * 2;
            pos[i] = (Math.random() - 0.5) * 22;
            pos[i + 2] = (Math.random() - 0.5) * 15 + 2;
          }
        }
        rain.geometry.attributes.position.needsUpdate = true;
      }
      renderer.render(scene, camera);
    }
    raf = root.requestAnimationFrame(animate);
    renderer.render(scene, camera);

    host._shopCleanup = function () {
      disposed = true;
      root.cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onPointer);
      if (resizeObserver) resizeObserver.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material && obj.material.map) obj.material.map.dispose();
        if (obj.material) obj.material.dispose();
      });
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
    };
  }

  function render(host, options) {
    if (!host) return;
    disposeHost(host);
    if (options && options.className) host.className = options.className;
    if (canUseWebGL()) {
      try {
        render3D(host);
        return;
      } catch (err) {
        /* fall through to CSS */
      }
    }
    host.innerHTML = markup();
    bindCss(host);
  }

  /* ---------------- showcase ---------------- */
  function ensureShowcase() {
    if (showcase) return showcase;
    showcase = root.document.createElement("div");
    showcase.className = "shop-showcase";
    showcase.hidden = true;
    showcase.innerHTML = `
      <div class="shop-showcase-backdrop"></div>
      <div class="shop-showcase-body">
        <div class="shop-showcase-head">
          <div><p class="eyebrow">青石镇 · 铺界</p><h3>万灵当铺</h3></div>
          <button class="icon-btn" type="button" aria-label="关闭立体铺子">×</button>
        </div>
        <div class="shop-showcase-stage"></div>
        <p class="shop-showcase-caption">一灯、一柜、一枚铜印。檐下是雨，门后是账。</p>
      </div>`;
    root.document.body.appendChild(showcase);
    showcase.querySelector(".shop-showcase-backdrop").addEventListener("click", close);
    showcase.querySelector(".icon-btn").addEventListener("click", close);
    root.document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !showcase.hidden) close();
    });
    return showcase;
  }

  function open() {
    const el = ensureShowcase();
    render(el.querySelector(".shop-showcase-stage"));
    el.hidden = false;
    el.classList.add("is-open");
    root.setTimeout(() => {
      const closeBtn = el.querySelector(".icon-btn");
      if (closeBtn) closeBtn.focus();
    }, 30);
  }

  function close() {
    if (!showcase) return;
    showcase.classList.remove("is-open");
    showcase.hidden = true;
    const stage = showcase.querySelector(".shop-showcase-stage");
    disposeHost(stage);
    stage.innerHTML = "";
  }

  WLDP.shopScene = {
    markup: markup,
    render: render,
    open: open,
    close: close,
    dispose: disposeHost
  };
})(typeof window !== "undefined" ? window : globalThis);
