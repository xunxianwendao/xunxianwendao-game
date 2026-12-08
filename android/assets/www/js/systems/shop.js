/* =========================================================
   万灵当铺 · 当铺视图辅助
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;
  const G = WLDP.game;

  G.getCustomerDef = function (customer) {
    return customer ? DATA.customerById[customer.templateId] || null : null;
  };

  G.getCustomerItemDef = function (customer) {
    return customer ? DATA.itemById[customer.itemId] || null : null;
  };

  G.customerValueText = function (customer) {
    if (!customer) return "";
    const def = G.getCustomerItemDef(customer);
    if (!def) return "";
    if (customer.fakeRevealed) return "灵气虚浮，市值不过 " + Math.round(def.price * 0.12) + " 灵石";
    if (customer.appraised) return "真品，市价约 " + def.price + " 灵石";
    if (customer.appraiseFailed) return "看不透，只能凭眼力估个大概";
    return "尚未鉴物";
  };

  G.customerExchangeText = function (customer) {
    if (!customer) return "";
    return customer.type === "pawn" ? "活当 · 当期 " + customer.term + " 日" : "绝当 · 钱货两清";
  };

  G.customerTypeLabel = function (type) {
    return type === "pawn" ? "活当" : "绝当";
  };

  G.getShopSnapshot = function () {
    const s = WLDP.state;
    const opened = s.customers.filter((c) => c.opened).length;
    const accepted = s.customers.filter((c) => c.resolved === "accepted");
    const spent = accepted.reduce((sum, c) => sum + c.ask, 0);
    const duePawns = s.inventory.filter((i) => i.status === "pawned");
    const dueSoon = duePawns.slice().sort((a, b) => (a.pawn.dueDay || 0) - (b.pawn.dueDay || 0));
    return {
      guestCount: s.customers.length,
      opened,
      acceptedCount: accepted.length,
      spent,
      duePawns: dueSoon,
      dueCount: duePawns.length,
      unresolved: s.customers.filter((c) => !c.resolved).length,
      shopTier: G.shopTier(),
      maxRarity: G.maxRarity()
    };
  };

  G.getUpgradeViews = function () {
    return DATA.upgrades.map((track) => {
      const level = G.getUpgradeLevel(track.id);
      const cost = G.getUpgradeCost(track);
      const can = level >= track.max ? { ok: false, reason: "已至极致" } : G.canUpgrade(track);
      return { track, level, cost, can };
    });
  };

  G.getInventoryValue = function () {
    const s = WLDP.state;
    return s.inventory.reduce((sum, inst) => {
      if (inst.status === "pawned") return sum;
      const def = DATA.itemById[inst.itemId];
      if (!def || def.noSell || def.quest) return sum;
      return sum + G.getSellPrice(inst);
    }, 0);
  };

  G.getPawnLabel = function (inst) {
    if (!inst || !inst.pawn) return "";
    return "第 " + inst.pawn.dueDay + " 日到期 · 赎金 " + G.getPawnReturn(inst) + " 灵石" + (inst.pawn.reminderSent ? " · 已发催赎帖" : " · 未发催赎帖");
  };

  G.getCategoryName = function (categoryId) {
    const cat = DATA.categoryById[categoryId];
    return cat ? cat.name : categoryId;
  };

  G.getCategoryGlyph = function (categoryId) {
    const cat = DATA.categoryById[categoryId];
    return cat ? cat.glyph : "物";
  };

  G.getRarity = function (id) {
    return DATA.rarityById[id] || DATA.rarityById[0];
  };

  G.getRealm = function (index) {
    return DATA.realms[index] || DATA.realms[0];
  };

  G.formatEffect = function (key, value) {
    const labels = {
      stones: "灵石", spirit: "功德", cultivation: "修为", reputation: "声望",
      hp: "气血", mp: "灵力", lifespan: "寿元", insight: "悟性",
      luck: "气运", trade: "商道", maxHp: "气血上限", maxMp: "灵力上限", debt: "因果债"
    };
    const label = labels[key] || key;
    if (value > 0) return label + " +" + (key === "lifespan" ? U.round(value * 10) / 10 + " 年" : value);
    return label + " " + (key === "lifespan" ? U.round(value * 10) / 10 + " 年" : value);
  };

  G.getUseLines = function (def) {
    if (!def || !def.use) return [];
    return Object.keys(def.use).filter((key) => typeof def.use[key] === "number" && def.use[key] !== 0)
      .map((key) => G.formatEffect(key, def.use[key]));
  };

  G.getEquipLines = function (def) {
    if (!def || !def.equip || !def.equip.bonus) return [];
    return Object.keys(def.equip.bonus).filter((key) => def.equip.bonus[key] !== 0)
      .map((key) => G.formatEffect(key, def.equip.bonus[key]));
  };

  G.getTechniqueState = function (tech) {
    const s = WLDP.state;
    const known = s.player.techniques.includes(tech.id);
    const realmLocked = s.player.realm < tech.realmReq;
    const flagLocked = Boolean(tech.requiresFlag && !s.flags[tech.requiresFlag]);
    const cost = tech.cost || { stones: 0, spirit: 0 };
    const stoneEnough = s.player.stones >= (cost.stones || 0);
    const spiritEnough = s.player.spirit >= (cost.spirit || 0);
    return {
      known, realmLocked, flagLocked, stoneEnough, spiritEnough,
      canLearn: !known && !realmLocked && !flagLocked && stoneEnough && spiritEnough,
      realmName: DATA.realms[tech.realmReq] ? DATA.realms[tech.realmReq].name : "炼气三层"
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
