/* =========================================================
   寻仙问道 · 音频与水波点击
   - 原创 BGM：assets/audio/bgm_xunxian.mp3（默认关闭）
   - 6 个独立点击/确认/错误/铜钱/纸页/水滴音效
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const AUDIO_KEY = "xunxian_audio_muted_v2";
  const BGM_KEY = "xunxian_bgm_enabled_v1";
  const SFX = {
    tap: "assets/audio/sfx_tap.mp3",
    water: "assets/audio/sfx_water.mp3",
    paper: "assets/audio/sfx_paper.mp3",
    confirm: "assets/audio/sfx_confirm.mp3",
    error: "assets/audio/sfx_error.mp3",
    coin: "assets/audio/sfx_coin.mp3"
  };
  let bgm = null;
  let unlocked = false;
  let muted = false;
  // 用户要求先关掉背景音乐：默认不启动，点击音效仍然保留。
  let bgmEnabled = false;
  let current = null;
  const activeSfx = new Set();
  try {
    muted = root.localStorage && root.localStorage.getItem(AUDIO_KEY) === "1";
    bgmEnabled = root.localStorage && root.localStorage.getItem(BGM_KEY) === "1";
  } catch (err) { /* ignore */ }

  function ensureBgm() {
    if (bgm || !root.Audio) return null;
    // 全部音频统一为 MP3，FL Studio 也能直接打开。
    bgm = new root.Audio("assets/audio/bgm_xunxian.mp3");
    bgm.id = "bgm-xunxian";
    bgm.loop = true;
    bgm.preload = "auto";
    bgm.volume = 0.50;
    bgm.hidden = true;
    if (root.document && root.document.body) root.document.body.appendChild(bgm);
    return bgm;
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (muted || !bgmEnabled) return;
    const player = ensureBgm();
    if (!player) return;
    const promise = player.play();
    if (promise && promise.catch) promise.catch(() => { /* 等待下一次手势 */ });
  }

  function play(name, volume) {
    const src = SFX[name] || SFX.tap;
    if (!root.Audio) return;
    try {
      const a = new root.Audio(src);
      a.volume = Math.max(0, Math.min(1, volume == null ? 0.78 : volume));
      activeSfx.add(a);
      a.onended = () => activeSfx.delete(a);
      a.play().catch(() => {});
      root.setTimeout(() => {
        activeSfx.delete(a);
        try { a.pause(); a.src = ""; } catch (err) { /* ignore */ }
      }, 1600);
    } catch (err) { /* ignore */ }
  }

  function chooseSound(target) {
    const el = target && target.closest ? target.closest("button,a,[data-action],.customer-card,.item-card,.codex-card,.area-card") : null;
    if (!el) return "tap";
    const action = el.getAttribute("data-action") || "";
    const cls = String(el.className || "");
    if (/error|toast-error/i.test(cls)) return "error";
    if (/buy|purchase|confirm-buy|recharge|pay/.test(action)) return "coin";
    if (/close-modal|cancel|back|flee|slot-delete|confirm-slot-delete/.test(action)) return "paper";
    if (/close-intro|end-day|accept|freeze|appraise|confirm-slot|start|enter|new-game/.test(action)) return "confirm";
    if (/nav-item|codex-tab|inv-tab|recharge-tab/.test(cls)) return "paper";
    if (/btn-primary|btn-danger/.test(cls)) return "confirm";
    if (/customer-card|item-card|codex-card|area-card/.test(cls)) return "water";
    return "tap";
  }

  function ripple(x, y, strong) {
    if (WLDP.ripple) {
      WLDP.ripple.add(x, y, strong);
      return;
    }
    if (!root.document || !root.document.body) return;
    const node = root.document.createElement("span");
    node.className = "click-ripple" + (strong ? " is-strong" : "");
    node.style.left = x + "px";
    node.style.top = y + "px";
    root.document.body.appendChild(node);
    root.setTimeout(() => {
      try { node.remove(); } catch (err) {}
    }, 820);
  }

  function onClick(event) {
    if (event.button != null && event.button !== 0) return;
    unlock();
    const target = event.target;
    const sound = chooseSound(target);
    const strong = Boolean(target && target.closest && target.closest(".btn-primary,.btn-danger,[data-action=end-day],[data-action=accept]"));
    ripple(event.clientX || 0, event.clientY || 0, strong);
    if (!muted) play(sound, sound === "error" ? 0.7 : sound === "confirm" ? 0.72 : sound === "coin" ? 0.66 : 0.62);
  }

  function setMuted(value) {
    muted = Boolean(value);
    try { if (root.localStorage) root.localStorage.setItem(AUDIO_KEY, muted ? "1" : "0"); } catch (err) {}
    if (muted && bgm) bgm.pause();
    if (!muted) unlock();
    updateButtons();
    return muted;
  }

  function toggle() {
    return setMuted(!muted);
  }

  function setBgmEnabled(value) {
    bgmEnabled = Boolean(value);
    try { if (root.localStorage) root.localStorage.setItem(BGM_KEY, bgmEnabled ? "1" : "0"); } catch (err) {}
    if (!bgmEnabled) {
      if (bgm) bgm.pause();
    } else if (!muted) {
      const player = ensureBgm();
      if (player) player.play().catch(() => {});
    }
    updateButtons();
    return bgmEnabled;
  }

  function toggleBgm() {
    return setBgmEnabled(!bgmEnabled);
  }

  function updateButtons() {
    if (!root.document) return;
    root.document.querySelectorAll("[data-audio-label]").forEach((el) => {
      el.textContent = muted ? "音" : "声";
      el.setAttribute("aria-label", muted ? "打开声音" : "关闭声音");
      el.title = muted ? "打开声音" : "关闭声音";
    });
    root.document.querySelectorAll("[data-bgm-label]").forEach((el) => {
      el.textContent = bgmEnabled ? "关闭背景音乐" : "开启背景音乐";
    });
    const toggle = root.document.querySelector("#btn-audio-title");
    if (toggle) toggle.textContent = muted ? "声音：关" : "声音：开";
  }

  function init() {
    if (!root.document) return;
    root.document.addEventListener("pointerdown", onClick, { passive: true });
    root.document.addEventListener("visibilitychange", () => {
      if (!bgm) return;
      if (root.document.hidden) bgm.pause();
      else if (!muted && bgmEnabled) bgm.play().catch(() => {});
    });
    updateButtons();
  }

  WLDP.audio = {
    init: init, play: play, unlock: unlock, toggle: toggle, setMuted: setMuted,
    toggleBgm: toggleBgm, setBgmEnabled: setBgmEnabled, bgmEnabled: () => bgmEnabled,
    muted: () => muted, updateButtons: updateButtons
  };
})(typeof window !== "undefined" ? window : globalThis);
