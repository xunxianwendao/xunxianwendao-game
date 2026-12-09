/* =========================================================
   万灵当铺 · 存档与初始状态
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;

  const defaultStats = {
    customersServed: 0,
    pawnsAccepted: 0,
    buyoutsAccepted: 0,
    itemsSold: 0,
    itemsPurified: 0,
    cultivationGained: 0,
    spiritGained: 0,
    breakthroughs: 0,
    appraiseSuccess: 0,
    appraiseFail: 0,
    battlesWon: 0,
    battlesLost: 0,
    stonesEarned: 0,
    stonesSpent: 0,
    days: 1,
    explored: 0,
    redeemed: 0,
    forfeited: 0,
    itemsFound: 0,
    casesAppraised: 0,
    casesFrozen: 0,
    dirtyAccepted: 0,
    lifespanSpent: 0,
    remindersSent: 0,
    xianYuGained: 0
  };

  const defaultFlags = {
    introSeen: false,
    tutorialSeen: false,
    storySeen: [],
    eventsSeen: [],
    firstSaleDone: false,
    suJianweiAwake: false,
    coffinOpened: false,
    chenCase: false,
    chenSaved: false,
    baishouOpen: false,
    baishouAccount: false,
    baishouSettled: false,
    heihuSettled: false,
    yunshuoMet: false,
    yunzhou: false,
    volumeOneReady: false,
    volumeOneEnd: false,
    masterTruth: false,
    debtCleared: false,
    mailRead: [],
    mailClaimed: [],
    pet: { id: "deng_mao", level: 1 },
    artifacts: { tong_yin: 1, suan_pan: 1, zhen_zhi: 1 }
  };

  const defaultCompanions = {
    su_jianwei: { unlocked: false, swordHeart: 1, trust: 0 }
  };

  WLDP.itemInstance = function (itemId, options) {
    const def = DATA.getItem(itemId);
    if (!def) return null;
    const opts = options || {};
    return {
      uid: U.uid("it"),
      itemId,
      status: opts.status || "owned",
      fake: Boolean(opts.fake),
      fakeKnown: Boolean(opts.fakeKnown),
      acquiredDay: opts.acquiredDay || 1,
      source: opts.source || "铺中旧物",
      pawn: opts.pawn || null
    };
  };

  WLDP.createNewState = function () {
    const player = {
      name: "沈砚",
      realm: 0,
      cultivation: 0,
      hp: DATA.realms[0].hp,
      mp: DATA.realms[0].mp,
      stones: DATA.startingStones,
      xianYu: 0,
      spirit: 0,
      reputation: 0,
      debt: DATA.startingDebt,
      lifespan: DATA.startingLifespanDays,
      base: { insight: 6, luck: 4, trade: 7 },
      bonusMaxHp: 0,
      bonusMaxMp: 0,
      techniques: ["jian_jia_tong"],
      equip: { weapon: null, charm: null }
    };

    const shop = {
      name: "万灵当铺",
      branch: "青石镇分号",
      upgrades: { facade: 0, appraisal: 0, ledger: 0, incense: 0, library: 0 }
    };

    const state = {
      version: DATA.version,
      createdAt: Date.now(),
      updatedAt: 0,
      day: 1,
      actions: DATA.baseActions,
      maxActions: DATA.baseActions,
      weatherId: "yu",
      player,
      shop,
      inventory: [],
      customers: [],
      companions: JSON.parse(JSON.stringify(defaultCompanions)),
      codex: { items: {}, customers: {}, areas: {} },
      stats: Object.assign({}, defaultStats),
      flags: JSON.parse(JSON.stringify(defaultFlags)),
      tutorial: { active: false, completed: false, skipped: false, step: 0 },
      monetization: {
        purchased: {},
        cards: {},
        lastCardClaimDate: "",
        totalRechargeCny: 0,
        firstRechargeUsed: false,
        orders: []
      },
      objectivesClaimed: [],
      log: [],
      pending: null,
      battle: null
    };

    DATA.startingItems.forEach((id) => {
      const inst = WLDP.itemInstance(id, { source: "师父留下的旧物" });
      if (inst) {
        state.inventory.push(inst);
        state.codex.items[id] = true;
      }
    });

    WLDP.pushLog(state, "青石镇的雨下了七天。第八天夜里，万灵当铺的门被推开了。", "story");
    WLDP.pushLog(state, "你叫沈砚，是这间当铺的掌柜。师父留下一盏灯、一枚铜牌，和三千因果点的债。", "normal");
    state.codex.areas.qingshi = true;
    return state;
  };

  WLDP.pushLog = function (state, text, type, extra) {
    if (!state || !text) return;
    state.log = Array.isArray(state.log) ? state.log : [];
    state.log.push(Object.assign({
      id: U.uid("log"),
      day: state.day,
      text,
      type: type || "normal"
    }, extra || {}));
    if (state.log.length > 120) state.log = state.log.slice(-120);
  };

  WLDP.normalizeState = function (raw) {
    if (!raw || typeof raw !== "object") throw new Error("存档格式不正确。");
    if (!raw.player || typeof raw.player !== "object") throw new Error("存档中缺少掌柜信息。");
    const rawVersion = Number(raw.version) || 1;
    const fresh = WLDP.createNewState();
    const state = Object.assign({}, fresh, raw);

    state.player = Object.assign({}, fresh.player, raw.player || {});
    state.player.base = Object.assign({}, fresh.player.base, (raw.player && raw.player.base) || {});
    state.player.equip = Object.assign({}, fresh.player.equip, (raw.player && raw.player.equip) || {});
    state.player.techniques = Array.isArray(state.player.techniques) ? state.player.techniques.filter((id) => DATA.techniqueById[id]) : ["jian_jia_tong"];
    if (!state.player.techniques.includes("jian_jia_tong")) state.player.techniques.unshift("jian_jia_tong");
    state.player.realm = U.clamp(Number(state.player.realm) || 0, 0, DATA.realms.length - 1);
    state.player.cultivation = Math.max(0, Number(state.player.cultivation) || 0);
    state.player.stones = Math.max(0, Number(state.player.stones) || 0);
    state.player.xianYu = Math.max(0, Number(state.player.xianYu) || 0);
    state.player.spirit = Math.max(0, Number(state.player.spirit) || 0);
    state.player.reputation = Math.max(0, Number(state.player.reputation) || 0);
    state.player.debt = Math.max(0, Number(state.player.debt) || (rawVersion < 2 ? DATA.startingDebt : 0));
    const rawLifespan = Math.max(1, Number(state.player.lifespan) || DATA.startingLifespanDays);
    state.player.lifespan = rawVersion < 2 && rawLifespan < 1000 ? rawLifespan * 365 : rawLifespan;
    state.player.hp = Math.max(1, Number(state.player.hp) || DATA.realms[state.player.realm].hp);
    state.player.mp = Math.max(0, Number(state.player.mp) || DATA.realms[state.player.realm].mp);
    state.player.bonusMaxHp = Math.max(0, Number(state.player.bonusMaxHp) || 0);
    state.player.bonusMaxMp = Math.max(0, Number(state.player.bonusMaxMp) || 0);

    state.companions = Object.assign({}, fresh.companions, raw.companions || {});
    state.companions.su_jianwei = Object.assign({}, fresh.companions.su_jianwei, (raw.companions && raw.companions.su_jianwei) || {});
    state.companions.su_jianwei.unlocked = Boolean(state.companions.su_jianwei.unlocked || (state.flags && state.flags.suJianweiAwake));
    state.companions.su_jianwei.swordHeart = U.clamp(Number(state.companions.su_jianwei.swordHeart) || 1, 1, 7);
    state.companions.su_jianwei.trust = Math.max(0, Number(state.companions.su_jianwei.trust) || 0);

    state.shop = Object.assign({}, fresh.shop, raw.shop || {});
    state.shop.upgrades = Object.assign({}, fresh.shop.upgrades, (raw.shop && raw.shop.upgrades) || {});
    Object.keys(state.shop.upgrades).forEach((id) => {
      const def = DATA.upgrades.find((u) => u.id === id);
      state.shop.upgrades[id] = def ? U.clamp(Number(state.shop.upgrades[id]) || 0, 0, def.max) : 0;
    });

    state.day = Math.max(1, Number(state.day) || 1);
    state.maxActions = DATA.baseActions + (state.shop.upgrades.facade || 0);
    state.actions = U.clamp(Number(raw.actions), 0, state.maxActions);
    if (!Number.isFinite(state.actions)) state.actions = state.maxActions;
    state.weatherId = DATA.weathers.some((w) => w.id === raw.weatherId) ? raw.weatherId : "yu";

    state.stats = Object.assign({}, defaultStats, raw.stats || {});
    Object.keys(defaultStats).forEach((key) => {
      state.stats[key] = Number(state.stats[key]) || 0;
    });
    state.stats.days = Math.max(state.stats.days || 1, state.day);

    const monetization = Object.assign({}, fresh.monetization, raw.monetization || {});
    monetization.purchased = Object.assign({}, (raw.monetization && raw.monetization.purchased) || {});
    monetization.cards = Object.assign({}, (raw.monetization && raw.monetization.cards) || {});
    Object.keys(monetization.cards).forEach((id) => {
      const card = monetization.cards[id];
      if (!card || !DATA.monetization.productById[id]) {
        delete monetization.cards[id];
        return;
      }
      const now = Date.now();
      card.activatedAt = Number(card.activatedAt) || now;
      if (card.expiresAt == null && card.expiresDay) {
        const daysLeft = Math.max(0, Number(card.expiresDay) - state.day);
        card.expiresAt = now + daysLeft * 86400000;
      }
      card.expiresAt = Math.max(0, Number(card.expiresAt) || 0);
      card.lifetime = Boolean(card.lifetime);
    });
    monetization.orders = Array.isArray(monetization.orders) ? monetization.orders.slice(0, 50) : [];
    monetization.lastCardClaimDate = typeof monetization.lastCardClaimDate === "string" ? monetization.lastCardClaimDate : "";
    monetization.totalRechargeCny = Math.max(0, Number(monetization.totalRechargeCny) || 0);
    monetization.firstRechargeUsed = Boolean(monetization.firstRechargeUsed);
    state.monetization = monetization;

    state.flags = JSON.parse(JSON.stringify(Object.assign({}, defaultFlags, raw.flags || {})));
    ["storySeen", "eventsSeen", "mailRead", "mailClaimed"].forEach((key) => {
      if (!Array.isArray(state.flags[key])) state.flags[key] = [];
    });
    state.flags.pet = Object.assign({ id: "deng_mao", level: 1 }, state.flags.pet || {});
    state.flags.pet.level = U.clamp(Number(state.flags.pet.level) || 1, 1, 20);
    state.flags.artifacts = Object.assign({ tong_yin: 1, suan_pan: 1, zhen_zhi: 1 }, state.flags.artifacts || {});
    state.tutorial = Object.assign({ active: false, completed: false, skipped: false, step: 0 }, raw.tutorial || {});
    state.tutorial.active = Boolean(state.tutorial.active);
    state.tutorial.completed = Boolean(state.tutorial.completed || state.flags.tutorialSeen);
    state.tutorial.skipped = Boolean(state.tutorial.skipped);
    state.tutorial.step = U.clamp(Number(state.tutorial.step) || 0, 0, 5);
    state.companions.su_jianwei.unlocked = Boolean(state.companions.su_jianwei.unlocked || state.flags.suJianweiAwake);

    state.objectivesClaimed = Array.isArray(raw.objectivesClaimed) ? raw.objectivesClaimed.filter((id) => DATA.objectives.some((o) => o.id === id)) : [];
    state.codex = Object.assign({}, fresh.codex, raw.codex || {});
    state.codex.items = Object.assign({}, (raw.codex && raw.codex.items) || {});
    state.codex.customers = Object.assign({}, (raw.codex && raw.codex.customers) || {});
    state.codex.areas = Object.assign({}, (raw.codex && raw.codex.areas) || {});
    state.codex.areas.qingshi = true;

    state.inventory = Array.isArray(raw.inventory) ? raw.inventory.filter((inst) => {
      return inst && DATA.itemById[inst.itemId] && ["owned", "pawned", "equipped"].includes(inst.status);
    }).map((inst) => {
      const copy = Object.assign({}, inst);
      copy.uid = copy.uid || U.uid("it");
      copy.fake = Boolean(copy.fake);
      copy.fakeKnown = Boolean(copy.fakeKnown);
      if (copy.status === "pawned" && !copy.pawn) copy.status = "owned";
      if (copy.status === "equipped") copy.status = "owned";
      return copy;
    }) : [];

    state.customers = Array.isArray(raw.customers) ? raw.customers.filter((c) => {
      return c && c.uid && DATA.customerById[c.templateId] && DATA.itemById[c.itemId];
    }) : [];

    // 修复装备槽：只保留仍在行囊中的物品
    ["weapon", "charm"].forEach((slot) => {
      const uid = state.player.equip[slot];
      const inst = state.inventory.find((i) => i.uid === uid);
      if (!inst || inst.status === "pawned") {
        state.player.equip[slot] = null;
      } else {
        inst.status = "equipped";
      }
    });
    state.inventory.forEach((inst) => {
      if (inst.status === "equipped") {
        const equippedUid = state.player.equip.weapon === inst.uid || state.player.equip.charm === inst.uid;
        if (!equippedUid) inst.status = "owned";
      }
    });

    state.log = Array.isArray(raw.log) ? raw.log.filter((l) => l && l.text).slice(-120) : [];
    state.pending = raw.pending && typeof raw.pending === "object" ? raw.pending : null;
    if (state.pending) {
      if (!DATA.areaById[state.pending.areaId] || !DATA.eventById[state.pending.eventId]) {
        state.pending = null;
      } else if (state.pending.result && typeof state.pending.result !== "object") {
        state.pending.result = null;
      }
    }
    state.battle = raw.battle && typeof raw.battle === "object" ? raw.battle : null;
    if (state.battle) {
      if (!DATA.enemyById[state.battle.enemyId]) {
        state.battle = null;
      } else {
        state.battle.phase = ["active", "won", "lost"].includes(state.battle.phase) ? state.battle.phase : "active";
        state.battle.logs = Array.isArray(state.battle.logs) ? state.battle.logs.slice(-18) : [];
        state.battle.hp = Math.max(0, Number(state.battle.hp) || 0);
        state.battle.maxHp = Math.max(1, Number(state.battle.maxHp) || DATA.enemyById[state.battle.enemyId].hp);
        state.battle.turn = Math.max(1, Number(state.battle.turn) || 1);
        state.battle.rewardLines = Array.isArray(state.battle.rewardLines) ? state.battle.rewardLines : [];
        state.battle.rewardItems = Array.isArray(state.battle.rewardItems) ? state.battle.rewardItems : [];
      }
    }
    state.version = DATA.version;
    state.updatedAt = Number(raw.updatedAt) || 0;
    return state;
  };

  WLDP.getSaveRaw = function () {
    try {
      return root.localStorage ? root.localStorage.getItem(DATA.saveKey) : null;
    } catch (err) {
      return null;
    }
  };

  WLDP.hasSave = function () {
    const raw = WLDP.getSaveRaw();
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.player && parsed.day);
    } catch (err) {
      return false;
    }
  };

  WLDP.loadGame = function () {
    const raw = WLDP.getSaveRaw();
    if (!raw) return null;
    try {
      return WLDP.normalizeState(JSON.parse(raw));
    } catch (err) {
      console.warn("[万灵当铺] 存档读取失败：", err);
      return null;
    }
  };

  WLDP.saveGame = function (state) {
    if (!state) return { ok: false, error: "没有可保存的游戏状态。" };
    try {
      state.updatedAt = Date.now();
      root.localStorage.setItem(DATA.saveKey, JSON.stringify(state));
      return { ok: true, at: state.updatedAt };
    } catch (err) {
      console.warn("[万灵当铺] 存档失败：", err);
      return { ok: false, error: "浏览器拒绝了本地存档，游戏仍可继续，但刷新后会丢失进度。" };
    }
  };

  WLDP.deleteSave = function () {
    try {
      root.localStorage.removeItem(DATA.saveKey);
      return true;
    } catch (err) {
      return false;
    }
  };

  WLDP.exportSaveText = function (state) {
    return JSON.stringify(state, null, 2);
  };

  WLDP.importSaveText = function (text) {
    try {
      const parsed = JSON.parse(String(text || "").trim());
      const state = WLDP.normalizeState(parsed);
      return { ok: true, state };
    } catch (err) {
      return { ok: false, error: err.message || "无法识别这段存档。" };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
