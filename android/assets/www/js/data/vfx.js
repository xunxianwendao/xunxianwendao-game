/* =========================================================
   万灵当铺 · 战斗特效
   - arrow / lightning：VfxSmith 开放 MIT 预设
   - ink_slash：VfxSmith Studio AI 生成（2026-12-03，账号内扣 3.6 credits）
   源：https://vfxsmith.com/effects/moves/arrow-shot/
       https://vfxsmith.com/effects/moves/lightning-call/
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.vfx = {
    arrow: {
      name: "Arrow shot",
      sheet: "assets/vfx/arrow-shot.png",
      frameW: 300,
      frameH: 74,
      cols: 4,
      rows: 15,
      frames: 58,
      fps: 30,
      scale: 0.85,
      anchor: "enemy",
      license: "MIT · VfxSmith / Patch / Hugo Duprez"
    },
    lightning: {
      name: "Lightning call",
      sheet: "assets/vfx/lightning-call.png",
      frameW: 290,
      frameH: 266,
      cols: 10,
      rows: 10,
      frames: 91,
      fps: 30,
      scale: 0.8,
      anchor: "enemy",
      license: "MIT · VfxSmith / Patch / Hugo Duprez"
    },
    ink_slash: {
      name: "Ink Cinnabar Crescent Slash",
      sheet: "assets/vfx/ink-slash.png",
      frameW: 64,
      frameH: 64,
      cols: 3,
      rows: 3,
      frames: 9,
      fps: 12,
      scale: 2.8,
      anchor: "enemy",
      license: "VfxSmith AI · Studio AI account generation · commercial/royalty-free"
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
