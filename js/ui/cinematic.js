/* =========================================================
   万灵当铺 · 入场 CG
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const KEY = "wanling_cg_seen_v1";
  let overlay = null;
  let timers = [];
  let finishHandler = null;

  function seen() {
    try { return root.localStorage && root.localStorage.getItem(KEY) === "1"; } catch (err) { return false; }
  }

  function markSeen() {
    try { if (root.localStorage) root.localStorage.setItem(KEY, "1"); } catch (err) { /* 忽略 */ }
  }

  function create() {
    if (overlay) return overlay;
    overlay = root.document.createElement("div");
    overlay.className = "cg-overlay";
    overlay.innerHTML = `
      <div class="cg-rain"></div>
      <div class="cg-scene cg-scene-1">
        <div class="cg-scene-inner">
          <p class="cg-kicker">青石镇 · 雨夜 · 子时</p>
          <h2 class="cg-title">第八夜，门被推开了</h2>
          <p class="cg-line">雨下了七天。第八天夜里，万灵当铺的檐下，多了一盏灯。</p>
        </div>
      </div>
      <div class="cg-scene cg-scene-2">
        <div class="cg-shop-stage"></div>
        <p class="cg-caption">收旧物，也收寿元、气运、记忆。<br /><span>有主之物方可当，契约必偿。</span></p>
      </div>
      <div class="cg-scene cg-scene-3">
        <div class="cg-pixel-portrait-wrap" aria-hidden="true">
          <div class="cg-pixel-portrait" data-portrait="shen_yan"></div>
          <span class="cg-pixel-label">沈砚 · 掌柜</span>
        </div>
        <div class="cg-door-light"></div>
        <div class="cg-scene-copy">
          <p class="cg-kicker">万灵当铺 · 掌柜</p>
          <h2 class="cg-title">你叫沈砚</h2>
          <p class="cg-line">柜上还有一盏灯、一把旧算盘、一枚铜印，和三千因果点的债。</p>
        </div>
      </div>
      <div class="cg-scene cg-scene-4">
        <div class="cg-final">
          <div class="cg-seal">當</div>
          <h2 class="cg-title">今夜，开门</h2>
          <p class="cg-final-line">账要自己算，路要自己走。</p>
          <p class="cg-signature">—— 沈望山</p>
        </div>
      </div>
      <button class="cg-skip" type="button">跳过</button>
      <div class="cg-dots"><i></i><i></i><i></i><i></i></div>`;
    root.document.body.appendChild(overlay);
    overlay.querySelector(".cg-skip").addEventListener("click", skip);
    root.document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && overlay && !overlay.hidden) skip();
    });
    return overlay;
  }

  function clearTimers() {
    timers.forEach((id) => root.clearTimeout(id));
    timers = [];
  }

  function setScene(index) {
    if (!overlay) return;
    overlay.querySelectorAll(".cg-scene").forEach((el, i) => el.classList.toggle("is-active", i === index));
    overlay.querySelectorAll(".cg-dots i").forEach((el, i) => el.classList.toggle("is-active", i === index));
  }

  function finish(playNext) {
    clearTimers();
    const callback = finishHandler;
    finishHandler = null;
    markSeen();
    if (overlay) {
      overlay.classList.add("is-leaving");
      const el = overlay;
      const shopStage = el.querySelector(".cg-shop-stage");
      root.setTimeout(() => {
        el.hidden = true;
        el.classList.remove("is-open", "is-leaving");
        if (shopStage && WLDP.shopScene) WLDP.shopScene.dispose(shopStage);
        if (playNext && callback) callback();
      }, 520);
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
    el.hidden = false;
    el.classList.remove("is-leaving");
    el.classList.add("is-open");
    const shop = el.querySelector(".cg-shop-stage");
    if (WLDP.shopScene) WLDP.shopScene.render(shop);
    if (WLDP.portraits) WLDP.portraits.mountAll(el);
    const durations = (WLDP.performance && WLDP.performance.getStatus().current.fps <= 30) ? [900, 1700, 1600, 1400] : [1500, 2900, 2600, 2300];
    clearTimers();
    setScene(0);
    let elapsed = durations[0];
    timers.push(root.setTimeout(() => setScene(1), elapsed));
    elapsed += durations[1];
    timers.push(root.setTimeout(() => setScene(2), elapsed));
    elapsed += durations[2];
    timers.push(root.setTimeout(() => setScene(3), elapsed));
    elapsed += durations[3];
    timers.push(root.setTimeout(() => finish(true), elapsed));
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
    skip: skip,
    seen: seen
  };
})(typeof window !== "undefined" ? window : globalThis);
