/* =========================================================
   万灵当铺 · 修行视图辅助
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;
  const G = WLDP.game;

  G.getRealmProgress = function () {
    const s = WLDP.state;
    const realm = DATA.realms[s.player.realm];
    const next = DATA.realms[s.player.realm + 1] || null;
    const need = realm.need;
    const maxed = !next || need == null;
    return {
      realm,
      next,
      maxed,
      cultivation: s.player.cultivation,
      need: need || 0,
      remaining: maxed ? 0 : Math.max(0, Math.ceil((need || 0) - s.player.cultivation)),
      percent: maxed ? 100 : U.clamp(((s.player.cultivation || 0) / (need || 1)) * 100, 0, 100),
      ready: !maxed && s.player.cultivation >= (need || 0),
      chance: G.breakthroughChance()
    };
  };

  G.getRealmPath = function (span) {
    const s = WLDP.state;
    const count = span || 6;
    const start = U.clamp(s.player.realm - 1, 0, Math.max(0, DATA.realms.length - count));
    return DATA.realms.slice(start, Math.min(DATA.realms.length, start + count)).map((realm, idx) => {
      const index = start + idx;
      return {
        realm,
        index,
        state: index < s.player.realm ? "past" : index === s.player.realm ? "now" : "future",
        needText: realm.need == null ? "此界尽头" : "修为 " + realm.need
      };
    });
  };

  G.getCultivationSnapshot = function () {
    const s = WLDP.state;
    const d = G.derived();
    return {
      derived: d,
      meditateGain: G.meditateGain(),
      breakthroughChance: G.breakthroughChance(),
      knownTechniques: s.player.techniques.map((id) => DATA.techniqueById[id]).filter(Boolean),
      nextTechniques: DATA.techniques.filter((t) => !s.player.techniques.includes(t.id)),
      purifyCount: s.inventory.filter((i) => i.status === "owned" && !DATA.itemById[i.itemId].noPurify && !DATA.itemById[i.itemId].quest).length
    };
  };

  G.getPurifyCandidates = function () {
    const s = WLDP.state;
    return s.inventory.filter((inst) => {
      const def = DATA.itemById[inst.itemId];
      return def && inst.status === "owned" && !def.noPurify && !def.quest;
    }).map((inst) => {
      const def = DATA.itemById[inst.itemId];
      return { inst, def, gain: G.getPurifyGain(inst) };
    });
  };

  G.getTechniqueViews = function () {
    return DATA.techniques.map((tech) => {
      const state = G.getTechniqueState(tech);
      return { tech, state, cost: tech.cost || { stones: 0, spirit: 0 } };
    });
  };

  G.getPowerEstimate = function () {
    const d = G.derived();
    return Math.round(d.atk * 2 + d.def * 1.5 + d.maxHp * 0.35 + d.insight * 3);
  };
})(typeof window !== "undefined" ? window : globalThis);
