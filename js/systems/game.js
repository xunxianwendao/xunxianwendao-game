/* =========================================================
   万灵当铺 · 核心系统
   经济、物品、客人、修行、铺面
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;
  const G = WLDP.game = WLDP.game || {};

  function S() { return WLDP.state; }
  G.state = S;

  /* ---------------- 日志与存档 ---------------- */
  G.log = function (text, type, extra) {
    const s = S();
    if (!s) return;
    WLDP.pushLog(s, text, type || "normal", extra);
  };

  G.save = function () {
    const s = S();
    if (!s) return { ok: false };
    const result = WLDP.saveGame(s);
    if (WLDP.ui && typeof WLDP.ui.onSaved === "function") WLDP.ui.onSaved(result);
    return result;
  };

  /* ---------------- 派生属性 ---------------- */
  G.derived = function () {
    const s = S();
    if (!s) return null;
    const p = s.player;
    const realm = DATA.realms[p.realm] || DATA.realms[0];
    const out = {
      maxHp: realm.hp + (p.bonusMaxHp || 0),
      maxMp: realm.mp + (p.bonusMaxMp || 0),
      atk: realm.atk,
      def: realm.def,
      insight: (p.base.insight || 0) + realm.insight,
      luck: (p.base.luck || 0) + realm.luck,
      trade: (p.base.trade || 0) + realm.trade,
      meditation: 0,
      appraise: 0,
      sell: 0,
      purify: 0,
      spiritGain: 0
    };

    s.inventory.forEach((inst) => {
      if (inst.status !== "equipped") return;
      const def = DATA.itemById[inst.itemId];
      if (!def || !def.equip || !def.equip.bonus) return;
      Object.keys(def.equip.bonus).forEach((key) => {
        const val = def.equip.bonus[key];
        if (typeof val !== "number") return;
        if (out[key] == null) out[key] = 0;
        out[key] += val;
      });
    });

    (s.player.techniques || []).forEach((id) => {
      const tech = DATA.techniqueById[id];
      if (!tech || !tech.passive) return;
      Object.keys(tech.passive).forEach((key) => {
        if (key === "lifespan") return;
        if (out[key] == null) out[key] = 0;
        out[key] += tech.passive[key];
      });
    });

    const companion = s.companions && s.companions.su_jianwei;
    if (companion && companion.unlocked) {
      out.atk += 3 + companion.swordHeart * 3;
      out.def += 1 + companion.swordHeart;
      out.maxHp += companion.swordHeart * 6;
      out.luck += 1;
      out.companionName = "苏见微";
      out.swordHeart = companion.swordHeart;
    }

    const weather = U.weather(s.weatherId);
    if (weather.id === "yu") out.appraise += 0.05;
    return out;
  };

  G.lifespanYears = function () {
    const s = S();
    return s ? Math.max(0, s.player.lifespan) / 365 : 0;
  };

  G.lifespanText = function () {
    const s = S();
    if (!s) return "";
    const days = Math.max(0, Math.round(s.player.lifespan));
    const years = Math.floor(days / 365);
    const rest = days % 365;
    return years + "年" + rest + "日";
  };

  G.getCompanion = function (id) {
    const s = S();
    if (!s || !s.companions) return null;
    return s.companions[id || "su_jianwei"] || null;
  };

  G.unlockCompanion = function (id) {
    const s = S();
    if (!s || !s.companions) return null;
    const companion = s.companions[id || "su_jianwei"];
    if (!companion) return null;
    companion.unlocked = true;
    s.flags.suJianweiAwake = true;
    G.clampVitals();
    G.log("苏见微醒了过来。她站在柜台边，手腕上的金线只够走出十丈。", "story");
    G.save();
    return companion;
  };

  G.spendLifespan = function (days, reason) {
    const s = S();
    if (!s) return false;
    const cost = Math.max(0, Math.round(days || 0));
    if (s.player.lifespan <= cost) return false;
    s.player.lifespan = Math.max(1, s.player.lifespan - cost);
    s.stats.lifespanSpent = (s.stats.lifespanSpent || 0) + cost;
    if (reason) G.log(reason, "normal");
    return true;
  };

  G.clampVitals = function () {
    const s = S();
    if (!s) return;
    const d = G.derived();
    s.player.hp = U.clamp(Number(s.player.hp) || 0, 1, d.maxHp);
    s.player.mp = U.clamp(Number(s.player.mp) || 0, 0, d.maxMp);
    s.player.stones = Math.max(0, Math.round(s.player.stones));
    s.player.xianYu = Math.max(0, Math.round(s.player.xianYu || 0));
    s.player.spirit = Math.max(0, Math.round(s.player.spirit));
    s.player.reputation = Math.max(0, s.player.reputation);
    s.player.debt = Math.max(0, Math.round(s.player.debt || 0));
    s.player.lifespan = Math.max(1, Math.round(s.player.lifespan || 0));
  };

  G.canAct = function (cost) {
    const s = S();
    return Boolean(s && s.actions >= (cost || 1));
  };

  G.spendAction = function (count) {
    const s = S();
    const cost = count || 1;
    s.actions = Math.max(0, s.actions - cost);
    return s.actions;
  };

  G.timeLabel = function () {
    const s = S();
    return s ? U.timeName(s.actions, s.maxActions) : "";
  };

  G.getUpgradeLevel = function (id) {
    const s = S();
    return (s && s.shop.upgrades[id]) || 0;
  };

  G.getUpgradeCost = function (track) {
    if (!track) return null;
    const level = G.getUpgradeLevel(track.id);
    if (level >= track.max) return null;
    return {
      stones: Math.round((track.base.stones * Math.pow(track.growth, level)) / 10) * 10,
      spirit: Math.round(track.base.spirit * Math.pow(track.growth, level))
    };
  };

  G.canUpgrade = function (track) {
    const s = S();
    const cost = G.getUpgradeCost(track);
    if (!s || !cost) return { ok: false, reason: "已修缮至极致。" };
    if (s.player.stones < cost.stones) return { ok: false, reason: "灵石不足。" };
    if (s.player.spirit < cost.spirit) return { ok: false, reason: "功德不足。" };
    return { ok: true, cost };
  };

  G.maxRarity = function () {
    const s = S();
    if (!s) return 1;
    const total = Object.values(s.shop.upgrades).reduce((a, b) => a + b, 0);
    return U.clamp(1 + Math.floor(total / 4) + Math.floor(s.player.reputation / 25), 1, 5);
  };

  G.shopTier = function () {
    const s = S();
    const total = Object.values(s.shop.upgrades).reduce((a, b) => a + b, 0);
    return 1 + Math.floor(total / 3) + Math.floor(s.player.reputation / 20);
  };

  /* ---------------- 物品 ---------------- */
  G.getItemInstance = function (uid) {
    const s = S();
    return s ? s.inventory.find((i) => i.uid === uid) || null : null;
  };

  G.getItemDef = function (uid) {
    const inst = G.getItemInstance(uid);
    return inst ? DATA.itemById[inst.itemId] : null;
  };

  G.isFake = function (inst) {
    return Boolean(inst && inst.fake);
  };

  G.addItem = function (itemId, options) {
    const s = S();
    const def = DATA.itemById[itemId];
    if (!s || !def) return null;
    const opts = options || {};
    if (def.quest && s.inventory.some((i) => i.itemId === itemId)) return null;
    const inst = WLDP.itemInstance(itemId, opts);
    if (!inst) return null;
    s.inventory.push(inst);
    s.codex.items[itemId] = true;
    s.stats.itemsFound = (s.stats.itemsFound || 0) + 1;
    if (!opts.silent) G.log("得到「" + def.name + "」" + (opts.source ? "（" + opts.source + "）" : "") + "。", "gain");
    return inst;
  };

  G.removeItem = function (uid) {
    const s = S();
    const index = s.inventory.findIndex((i) => i.uid === uid);
    if (index < 0) return null;
    const inst = s.inventory[index];
    if (s.player.equip.weapon === uid) s.player.equip.weapon = null;
    if (s.player.equip.charm === uid) s.player.equip.charm = null;
    s.inventory.splice(index, 1);
    return inst;
  };

  G.getSellPrice = function (inst) {
    const s = S();
    if (!s || !inst) return 0;
    const def = DATA.itemById[inst.itemId];
    if (!def) return 0;
    if (inst.fake) return Math.max(2, Math.round(def.price * 0.12));
    const d = G.derived();
    let rate = 0.68 + d.trade * 0.015 + s.player.reputation * 0.002 + (s.shop.upgrades.ledger || 0) * 0.04 + (d.sell || 0);
    rate = U.clamp(rate, 0.55, 0.98);
    return Math.max(1, Math.round(def.price * rate));
  };

  G.getPawnReturn = function (inst) {
    if (!inst || !inst.pawn) return 0;
    return Math.round(inst.pawn.principal * (1 + (inst.pawn.interest || 0.16)));
  };

  G.applyEffects = function (effects, options) {
    const s = S();
    const opts = options || {};
    const notes = [];
    const items = [];
    const result = { notes, items, battle: null };
    if (!s || !effects) return result;

    const before = G.derived();

    if (effects.stones) {
      const value = Math.round(effects.stones);
      s.player.stones = Math.max(0, s.player.stones + value);
      if (value > 0) s.stats.stonesEarned = (s.stats.stonesEarned || 0) + value;
      if (value < 0) s.stats.stonesSpent = (s.stats.stonesSpent || 0) + Math.abs(value);
      notes.push((value > 0 ? "灵石 +" : "灵石 ") + value);
    }
    if (effects.xianYu) {
      const value = Math.round(effects.xianYu);
      s.player.xianYu = Math.max(0, (s.player.xianYu || 0) + value);
      if (value > 0) s.stats.xianYuGained = (s.stats.xianYuGained || 0) + value;
      notes.push((value > 0 ? "仙玉 +" : "仙玉 ") + value);
    }
    if (effects.spirit) {
      const value = Math.round(effects.spirit);
      s.player.spirit = Math.max(0, s.player.spirit + value);
      if (value > 0) s.stats.spiritGained = (s.stats.spiritGained || 0) + value;
      notes.push((value > 0 ? "功德 +" : "功德 ") + value);
    }
    if (effects.cultivation) {
      const value = Math.round(effects.cultivation);
      s.player.cultivation = Math.max(0, s.player.cultivation + value);
      if (value > 0) s.stats.cultivationGained = (s.stats.cultivationGained || 0) + value;
      notes.push((value > 0 ? "修为 +" : "修为 ") + value);
    }
    if (effects.reputation) {
      s.player.reputation = Math.max(0, s.player.reputation + Math.round(effects.reputation));
      notes.push((effects.reputation > 0 ? "声望 +" : "声望 ") + Math.round(effects.reputation));
    }
    if (effects.lifespan) {
      const years = Number(effects.lifespan);
      const days = Math.round(years * 365);
      s.player.lifespan = Math.max(1, s.player.lifespan + days);
      const value = Math.round(years * 10) / 10;
      notes.push((value > 0 ? "寿元 +" : "寿元 ") + value + " 年");
    }
    if (effects.lifespanDays) {
      const days = Math.round(effects.lifespanDays);
      s.player.lifespan = Math.max(1, s.player.lifespan + days);
      notes.push((days > 0 ? "寿元 +" : "寿元 ") + days + " 日");
    }
    if (effects.debt) {
      const value = Math.round(effects.debt);
      s.player.debt = Math.max(0, (s.player.debt || 0) + value);
      notes.push((value < 0 ? "因果债 -" : "因果债 +") + Math.abs(value));
    }
    if (effects.insight) {
      s.player.base.insight = Math.max(0, s.player.base.insight + Math.round(effects.insight));
      notes.push((effects.insight > 0 ? "悟性 +" : "悟性 ") + Math.round(effects.insight));
    }
    if (effects.luck) {
      s.player.base.luck = Math.max(0, s.player.base.luck + Math.round(effects.luck));
      notes.push((effects.luck > 0 ? "气运 +" : "气运 ") + Math.round(effects.luck));
    }
    if (effects.trade) {
      s.player.base.trade = Math.max(0, s.player.base.trade + Math.round(effects.trade));
      notes.push((effects.trade > 0 ? "商道 +" : "商道 ") + Math.round(effects.trade));
    }
    if (effects.maxHp) {
      s.player.bonusMaxHp = Math.max(0, (s.player.bonusMaxHp || 0) + Math.round(effects.maxHp));
      notes.push((effects.maxHp > 0 ? "气血上限 +" : "气血上限 ") + Math.round(effects.maxHp));
    }
    if (effects.maxMp) {
      s.player.bonusMaxMp = Math.max(0, (s.player.bonusMaxMp || 0) + Math.round(effects.maxMp));
      notes.push((effects.maxMp > 0 ? "灵力上限 +" : "灵力上限 ") + Math.round(effects.maxMp));
    }
    if (effects.hp) {
      const after = G.derived();
      s.player.hp = U.clamp(s.player.hp + Math.round(effects.hp), 1, after.maxHp);
      notes.push((effects.hp > 0 ? "气血 +" : "气血 ") + Math.round(effects.hp));
    }
    if (effects.mp) {
      const after = G.derived();
      s.player.mp = U.clamp(s.player.mp + Math.round(effects.mp), 0, after.maxMp);
      notes.push((effects.mp > 0 ? "灵力 +" : "灵力 ") + Math.round(effects.mp));
    }

    const itemList = [];
    if (effects.item) {
      if (Array.isArray(effects.item)) itemList.push.apply(itemList, effects.item);
      else itemList.push(effects.item);
    }
    if (Array.isArray(effects.items)) itemList.push.apply(itemList, effects.items);
    itemList.forEach((id) => {
      const inst = G.addItem(id, { source: opts.source || "机缘所得", silent: Boolean(opts.silentItems) });
      if (inst) items.push(inst);
    });

    if (effects.flag) {
      if (typeof effects.flag === "string") s.flags[effects.flag] = true;
      else if (typeof effects.flag === "object") Object.keys(effects.flag).forEach((key) => { s.flags[key] = effects.flag[key]; });
    }
    if (effects.setFlags) Object.keys(effects.setFlags).forEach((key) => { s.flags[key] = effects.setFlags[key]; });
    if (effects.battle) result.battle = effects.battle;

    s.player.base.insight = Math.max(0, s.player.base.insight);
    s.player.base.luck = Math.max(0, s.player.base.luck);
    s.player.base.trade = Math.max(0, s.player.base.trade);
    s.player.bonusMaxHp = Math.max(0, s.player.bonusMaxHp || 0);
    s.player.bonusMaxMp = Math.max(0, s.player.bonusMaxMp || 0);
    G.clampVitals();
    if (before.maxHp !== G.derived().maxHp && !opts.silent) {
      G.clampVitals();
    }
    return result;
  };

  /* ---------------- 目标手记 ---------------- */
  G.checkObjectives = function () {
    const s = S();
    if (!s) return [];
    const newly = [];
    DATA.objectives.forEach((obj) => {
      if (s.objectivesClaimed.includes(obj.id)) return;
      let done = false;
      try { done = Boolean(obj.check(s)); } catch (err) { done = false; }
      if (!done) return;
      s.objectivesClaimed.push(obj.id);
      if (obj.reward) G.applyEffects(obj.reward, { silent: true, silentItems: true });
      G.log("手记达成 · " + obj.title + "。", "story");
      newly.push(obj);
    });
    if (newly.length) G.save();
    return newly;
  };

  /* ---------------- 客人生成 ---------------- */
  G.validCustomerItems = function (template, maxRarity) {
    if (!template || !Array.isArray(template.items)) return [];
    return template.items.map((id) => DATA.itemById[id]).filter((def) => {
      if (!def || def.quest) return false;
      if (def.price <= 0) return false;
      // 命当可以收，但不能直接转卖；仍然允许出现在客人的货池里。
      if (def.noSell && def.category !== "fate") return false;
      return def.rarity <= maxRarity;
    });
  };

  G.instantiateCustomer = function (template, options) {
    const s = S();
    const opts = options || {};
    if (!template) return null;
    const maxRarity = U.clamp(G.maxRarity() + (opts.rarityBonus || 0), 0, 5);
    let pool = G.validCustomerItems(template, maxRarity);
    if (template.case) {
      // 有案情的客人是剧情客，当物按案子走，不受当前铺面品阶限制。
      const casePool = template.items.map((id) => DATA.itemById[id]).filter((def) => def && !def.quest && def.price > 0);
      if (casePool.length) pool = casePool;
    }
    if (opts.itemId) {
      const forced = DATA.itemById[opts.itemId];
      if (forced) pool = [forced];
    }
    if (!pool.length) return null;
    const def = U.weightedPick(pool, (item) => 8 / Math.pow(item.rarity + 1, 1.35));

    let type = template.type === "either" ? (U.chance(0.55) ? "pawn" : "buyout") : template.type;
    if (opts.type) type = opts.type;
    const range = template.ask;
    let rate;
    if (type === "pawn") {
      rate = U.randFloat(range[0], range[0] + (range[1] - range[0]) * 0.68);
    } else {
      rate = U.randFloat(range[0] + (range[1] - range[0]) * 0.55, Math.min(0.82, range[1] + 0.1));
    }
    let ask = Math.max(4, Math.round(def.price * rate));
    if (opts.ask != null) ask = Math.max(1, Math.round(opts.ask));
    const term = type === "pawn" ? U.randInt(template.term[0], template.term[1]) : 0;
    const fakeChance = s.day < 3 ? 0 : (template.fakeChance || 0) * (type === "buyout" ? 1.15 : 1);
    const fake = opts.fake != null ? Boolean(opts.fake) : U.chance(fakeChance);

    return {
      uid: U.uid("cus"),
      templateId: template.id,
      name: template.name,
      glyph: template.glyph,
      title: template.title,
      mood: template.mood,
      type,
      itemId: def.id,
      ask,
      originalAsk: ask,
      fake,
      fakeRevealed: false,
      appraised: false,
      appraiseFailed: false,
      haggleUsed: false,
      haggled: false,
      haggleFailed: false,
      term,
      interest: template.interest || 0.16,
      dueDay: type === "pawn" ? s.day + term : null,
      intro: U.pick(template.intros),
      caseInfo: opts.caseInfo || (template.case ? U.clone(template.case) : null),
      opened: false,
      resolved: null,
      seenDay: s.day
    };
  };

  G.generateDayCustomers = function () {
    const s = S();
    if (!s) return [];
    const weather = U.weather(s.weatherId);
    const guestCount = U.clamp(DATA.baseGuests + (s.shop.upgrades.facade || 0) + (weather.customer || 0), 2, 8);
    s.customers = [];
    s.maxActions = DATA.baseActions + (s.shop.upgrades.facade || 0);

    // 第一夜是固定开场：孙虎先来，卖菜大娘和铁匠补足客位。
    if (s.day === 1 && Array.isArray(DATA.openingQueue) && DATA.openingQueue.length) {
      const opening = [];
      DATA.openingQueue.forEach((id) => {
        const template = DATA.customerById[id];
        if (!template) return;
        const customer = G.instantiateCustomer(template, { rarityBonus: 0 });
        if (customer) opening.push(customer);
      });
      if (opening.length) {
        s.customers = opening;
        return opening;
      }
    }

    const candidates = DATA.customers.filter((template) => {
      if (template.storyOnly) return false;
      if (template.minDay && s.day < template.minDay) return false;
      if (template.minRep && s.player.reputation < template.minRep) return false;
      if (template.unique && s.codex.customers[template.id]) return false;
      return G.validCustomerItems(template, G.maxRarity()).length > 0;
    });

    const queue = [];
    for (let i = 0; i < guestCount; i += 1) {
      if (!candidates.length) break;
      const template = U.weightedPick(candidates, (t) => t.weight || 5);
      if (!template) break;
      const rarityBonus = U.chance(weather.rare || 0) ? 1 : 0;
      const customer = G.instantiateCustomer(template, { rarityBonus });
      if (customer) {
        queue.push(customer);
        const index = candidates.indexOf(template);
        if (index >= 0) candidates.splice(index, 1);
      } else {
        const index = candidates.indexOf(template);
        if (index >= 0) candidates.splice(index, 1);
      }
    }

    // 兜底：至少保证有客可接
    if (!queue.length) {
      const fallback = DATA.customerById.mai_cai_da_niang;
      const customer = G.instantiateCustomer(fallback, { itemId: "jiu_tong_jing", type: "pawn" });
      if (customer) queue.push(customer);
    }
    s.customers = queue;
    return queue;
  };

  G.spawnCustomer = function (templateId, options) {
    const s = S();
    const template = DATA.customerById[templateId];
    if (!s || !template) return null;
    if (s.customers.some((c) => c.templateId === templateId && !c.resolved)) return null;
    if (s.customers.length >= 8) return null;
    const customer = G.instantiateCustomer(template, options || {});
    if (customer) {
      s.customers.push(customer);
      G.log("门外来了一位不寻常的客人：" + customer.name + "。", "story");
    }
    return customer;
  };

  G.getCustomer = function (uid) {
    const s = S();
    return s ? s.customers.find((c) => c.uid === uid) || null : null;
  };

  G.appraiseChance = function (customer) {
    if (!customer) return 0;
    const s = S();
    const d = G.derived();
    const weather = U.weather(s.weatherId);
    return U.clamp(
      0.35 + d.trade * 0.025 + d.insight * 0.01 +
      (s.shop.upgrades.appraisal || 0) * 0.1 + (d.appraise || 0) +
      (weather.id === "yu" ? 0.04 : 0),
      0.15, 0.94
    );
  };

  G.haggleChance = function (customer) {
    if (!customer) return 0;
    const s = S();
    const d = G.derived();
    return U.clamp(
      0.4 + d.trade * 0.035 + d.luck * 0.012 +
      (s.shop.upgrades.ledger || 0) * 0.05 +
      (customer.fakeRevealed ? 0.32 : 0),
      0.12, 0.95
    );
  };

  G.openCustomer = function (uid) {
    const s = S();
    const c = G.getCustomer(uid);
    if (!s || !c) return { ok: false, error: "这位客人已经走了。" };
    if (c.resolved) return { ok: false, error: "这桩生意已经了结。" };
    if (!c.opened) {
      if (s.actions <= 0) return { ok: false, error: "今日时辰已尽，该收铺了。" };
      G.spendAction(1);
      c.opened = true;
      s.stats.customersServed = (s.stats.customersServed || 0) + 1;
      s.codex.customers[c.templateId] = true;
      s.codex.items[c.itemId] = true;
      const def = DATA.itemById[c.itemId];
      G.log("你请" + c.name + "入内。柜上多了一件「" + def.name + "」。", "normal");
      G.checkObjectives();
      G.save();
    }
    return { ok: true, customer: c };
  };

  G.appraiseCustomer = function (uid) {
    const s = S();
    const c = G.getCustomer(uid);
    if (!s || !c) return { ok: false, error: "客人已经走了。" };
    if (c.resolved) return { ok: false, error: "这桩生意已经了结。" };
    if (!c.opened) return { ok: false, error: "先请客人入内。" };
    if (c.appraised || c.appraiseFailed) return { ok: false, error: "你已经为此物看过气了。" };
    if (s.player.lifespan <= 1) return { ok: false, error: "寿元将尽，开不得鉴价瞳。" };
    if (!G.spendLifespan(DATA.appraiseCostDays, null)) return { ok: false, error: "寿元不够开鉴价瞳。" };
    const chance = G.appraiseChance(c);
    const success = U.chance(chance);
    const def = DATA.itemById[c.itemId];
    s.stats.casesAppraised = (s.stats.casesAppraised || 0) + 1;
    if (success) {
      c.appraised = true;
      c.fakeRevealed = Boolean(c.fake);
      s.stats.appraiseSuccess = (s.stats.appraiseSuccess || 0) + 1;
      if (c.caseInfo) {
        const issue = c.caseInfo.verdict === "clean" ? "此当有主、自愿、明码，是一笔干净当。" : c.caseInfo.issue;
        G.log("鉴价瞳开了。你看见「" + def.name + "」的来处：" + (c.caseInfo.origin || "不明") + "。" + issue, c.caseInfo.verdict === "clean" ? "gain" : "warn");
        if (c.caseInfo.verdict !== "clean") s.flags.sawIllegalCase = true;
      } else if (c.fake) {
        G.log("你看出「" + def.name + "」灵气虚浮，是个赝品。", "warn");
      } else {
        G.log("你仔细看过「" + def.name + "」，是真东西。", "gain");
      }
    } else {
      c.appraiseFailed = true;
      s.stats.appraiseFail = (s.stats.appraiseFail || 0) + 1;
      G.log("你以一日寿元开了鉴价瞳，却没能看透「" + def.name + "」。", "normal");
    }
    G.log("寿元 -" + DATA.appraiseCostDays + " 日。", "normal");
    G.checkObjectives();
    G.save();
    return { ok: true, success, chance, fakeRevealed: c.fakeRevealed, customer: c, caseInfo: c.appraised ? c.caseInfo : null };
  };

  G.caseVerdictText = function (caseInfo) {
    if (!caseInfo) return "无案";
    if (caseInfo.verdict === "illegal") return "不合规矩";
    if (caseInfo.verdict === "suspect") return "有疑点";
    return "干净";
  };

  G.freezeCustomer = function (uid) {
    const s = S();
    const c = G.getCustomer(uid);
    if (!s || !c) return { ok: false, error: "客人已经走了。" };
    if (c.resolved) return { ok: false, error: "这桩生意已经了结。" };
    if (!c.opened) return { ok: false, error: "先请客人入内。" };
    if (!c.appraised || !c.caseInfo) return { ok: false, error: "得先开鉴价瞳，看清这笔当的来处。" };
    if (c.caseInfo.verdict === "clean") return { ok: false, error: "这笔当干干净净，没有理由冻结。" };
    c.resolved = "frozen";
    s.stats.casesFrozen = (s.stats.casesFrozen || 0) + 1;
    s.player.spirit += Math.max(2, c.caseInfo.merit || 3);
    s.player.reputation += 1;
    s.flags.sawIllegalCase = true;
    if (c.caseInfo.kind === "life" || c.caseInfo.verdict === "illegal") s.flags.chenCase = true;
    G.log("你按规矩把这笔当冻结为疑当。当物仍归原主，铺子不收当金；功德 +" + Math.max(2, c.caseInfo.merit || 3) + "，声望 +1。", "gain");
    G.log("「" + (c.caseInfo.issue || "当票有诈") + "」", "story");
    G.checkObjectives();
    G.save();
    return { ok: true, customer: c, merit: Math.max(2, c.caseInfo.merit || 3) };
  };

  G.haggleCustomer = function (uid) {
    const s = S();
    const c = G.getCustomer(uid);
    if (!s || !c) return { ok: false, error: "客人已经走了。" };
    if (c.resolved) return { ok: false, error: "这桩生意已经了结。" };
    if (c.haggleUsed) return { ok: false, error: "已经压过一次价了。" };
    const chance = G.haggleChance(c);
    const success = U.chance(chance);
    c.haggleUsed = true;
    c.originalAsk = c.originalAsk || c.ask;
    if (success) {
      c.ask = Math.max(1, Math.round(c.ask * (c.fakeRevealed ? 0.42 : 0.75)));
      c.haggled = true;
      c.haggleFailed = false;
      G.log("你不动声色地压了压价，" + c.name + "沉吟片刻，让了步。", "normal");
    } else {
      c.ask = Math.round(c.ask * 1.06);
      c.haggleFailed = true;
      G.log("你试着压价，" + c.name + "却把东西往回一收，价反倒涨了些。", "warn");
    }
    G.save();
    return { ok: true, success, chance, customer: c };
  };

  G.acceptCustomer = function (uid) {
    const s = S();
    const c = G.getCustomer(uid);
    if (!s || !c) return { ok: false, error: "客人已经走了。" };
    if (c.resolved) return { ok: false, error: "这桩生意已经了结。" };
    if (!c.opened) return { ok: false, error: "还未请客人入内。" };
    if (s.player.stones < c.ask) return { ok: false, error: "灵石不足，收不下这件当物。" };
    if (c.caseInfo && c.appraised && c.caseInfo.verdict === "illegal") {
      return { ok: false, error: "这笔当不合规矩，不能收。可以冻结为疑当，或让客人带走。" };
    }
    const def = DATA.itemById[c.itemId];
    s.player.stones -= c.ask;
    s.stats.stonesSpent = (s.stats.stonesSpent || 0) + c.ask;

    if (c.caseInfo && !c.appraised && c.caseInfo.verdict === "illegal") {
      s.stats.dirtyAccepted = (s.stats.dirtyAccepted || 0) + 1;
      s.player.spirit = Math.max(0, s.player.spirit - 3);
      s.player.reputation = Math.max(0, s.player.reputation - 1);
      s.flags.sawIllegalCase = true;
      G.log("你没有开鉴价瞳，就把这笔当收了。账上多了一笔说不清的来处，功德 -3，声望 -1。", "warn");
    } else if (c.caseInfo && c.caseInfo.verdict === "clean") {
      s.player.spirit += 1;
    }

    let inst;
    if (c.type === "pawn") {
      inst = G.addItem(c.itemId, {
        status: "pawned",
        fake: c.fake,
        fakeKnown: c.fakeRevealed,
        acquiredDay: s.day,
        source: c.name + "的活当",
        pawn: {
          owner: c.name,
          dueDay: c.dueDay,
          term: c.term,
          principal: c.ask,
          interest: c.interest,
          templateId: c.templateId,
          reminderSent: false,
          reminderDay: null
        },
        silent: true
      });
      s.stats.pawnsAccepted = (s.stats.pawnsAccepted || 0) + 1;
      G.log("收下" + c.name + "的活当「" + def.name + "」，当金 " + c.ask + " 灵石，当期 " + c.term + " 日。", "gain");
    } else {
      inst = G.addItem(c.itemId, {
        status: "owned",
        fake: c.fake,
        fakeKnown: c.fakeRevealed,
        acquiredDay: s.day,
        source: c.name + "的绝当",
        silent: true
      });
      s.stats.buyoutsAccepted = (s.stats.buyoutsAccepted || 0) + 1;
      G.log("买断" + c.name + "的「" + def.name + "」，付 " + c.ask + " 灵石，钱货两清。", "gain");
    }
    if (inst) {
      inst.caseInfo = c.caseInfo || null;
      inst.source = (c.name || "客人") + (c.type === "pawn" ? "的活当" : "的绝当");
    }
    c.resolved = "accepted";
    c.acceptedDay = s.day;
    const totalDeals = (s.stats.pawnsAccepted || 0) + (s.stats.buyoutsAccepted || 0);
    if (totalDeals > 0 && totalDeals % 2 === 0) {
      s.player.reputation += 1;
      G.log("一桩桩生意做下来，万灵当铺的名声在山里传开了些。声望 +1。", "gain");
    }
    G.checkObjectives();
    G.save();
    return { ok: true, type: c.type, customer: c, item: inst, itemDef: def, price: c.ask };
  };

  G.sendReminder = function (uid) {
    const s = S();
    const inst = G.getItemInstance(uid);
    if (!s || !inst) return { ok: false, error: "找不到这张当票。" };
    if (inst.status !== "pawned" || !inst.pawn) return { ok: false, error: "这不是活当。" };
    if (inst.pawn.reminderSent) return { ok: false, error: "催赎帖已经发过了。" };
    inst.pawn.reminderSent = true;
    inst.pawn.reminderDay = s.day;
    s.stats.remindersSent = (s.stats.remindersSent || 0) + 1;
    G.log("你按则例第十二条给「" + inst.pawn.owner + "」发了催赎帖。到期若仍无回执，这笔当才能转死当。", "normal");
    G.save();
    return { ok: true, dueDay: inst.pawn.dueDay, owner: inst.pawn.owner };
  };

  G.declineCustomer = function (uid) {
    const s = S();
    const c = G.getCustomer(uid);
    if (!s || !c) return { ok: false, error: "客人已经走了。" };
    if (c.resolved) return { ok: false, error: "这桩生意已经了结。" };
    c.resolved = "declined";
    const template = DATA.customerById[c.templateId];
    G.log("你婉拒了" + c.name + "。" + (template ? template.declineLine : ""), "normal");
    G.save();
    return { ok: true, customer: c };
  };

  /* ---------------- 物品操作 ---------------- */
  G.sellItem = function (uid) {
    const s = S();
    const inst = G.getItemInstance(uid);
    if (!s || !inst) return { ok: false, error: "找不到这件东西。" };
    const def = DATA.itemById[inst.itemId];
    if (!def) return { ok: false, error: "找不到这件东西。" };
    if (inst.status === "pawned") return { ok: false, error: "这是活当，赎期未到，不能卖。" };
    if (inst.status === "equipped") return { ok: false, error: "先卸下这件法器，再谈卖。" };
    if (def.noSell || def.quest) return { ok: false, error: "此物牵涉旧账，不能卖。" };
    const price = G.getSellPrice(inst);
    const wasFake = Boolean(inst.fake);
    G.removeItem(uid);
    s.player.stones += price;
    s.stats.stonesEarned = (s.stats.stonesEarned || 0) + price;
    s.stats.itemsSold = (s.stats.itemsSold || 0) + 1;
    s.flags.firstSaleDone = true;
    if (wasFake) {
      G.log("你把「" + def.name + "」卖给行商。对方一眼看穿是赝品，只肯出 " + price + " 灵石。", "warn");
    } else {
      G.log("卖出「" + def.name + "」，得 " + price + " 灵石。", "gain");
    }
    G.checkObjectives();
    G.save();
    return { ok: true, price, fake: wasFake, def };
  };

  G.useItem = function (uid) {
    const s = S();
    const inst = G.getItemInstance(uid);
    if (!s || !inst) return { ok: false, error: "找不到这件东西。" };
    const def = DATA.itemById[inst.itemId];
    if (!def || !def.use) return { ok: false, error: "此物不能服用。" };
    if (inst.status === "pawned") return { ok: false, error: "活当之物，不能动。" };
    if (inst.status === "equipped") return { ok: false, error: "先卸下此物。" };
    if (inst.fake) {
      inst.fakeKnown = true;
      G.log("你打开「" + def.name + "」才发现，里面的灵气早已散尽。是个赝品。", "warn");
      G.save();
      return { ok: false, error: "这是一件赝品，药性全无。", fake: true };
    }
    const result = G.applyEffects(def.use, { source: "服用" + def.name });
    G.removeItem(uid);
    G.log("你用下「" + def.name + "」。" + (def.use.text || ""), "gain");
    G.checkObjectives();
    G.save();
    return { ok: true, notes: result.notes, def };
  };

  G.equipItem = function (uid) {
    const s = S();
    const inst = G.getItemInstance(uid);
    if (!s || !inst) return { ok: false, error: "找不到这件东西。" };
    const def = DATA.itemById[inst.itemId];
    if (!def || !def.equip) return { ok: false, error: "此物不能祭炼。" };
    if (inst.status === "pawned") return { ok: false, error: "活当之物，不能动。" };
    if (inst.fake) {
      inst.fakeKnown = true;
      G.save();
      return { ok: false, error: "入手灵气虚浮，是件赝品，无法祭炼。", fake: true };
    }
    const slot = def.equip.slot;
    if (!["weapon", "charm"].includes(slot)) return { ok: false, error: "此物无法装备。" };
    const oldUid = s.player.equip[slot];
    if (oldUid && oldUid !== uid) {
      const oldInst = G.getItemInstance(oldUid);
      if (oldInst) oldInst.status = "owned";
    }
    inst.status = "equipped";
    s.player.equip[slot] = uid;
    G.clampVitals();
    G.log("你将「" + def.name + "」" + (slot === "weapon" ? "佩在身侧" : "收入袖中") + "。", "normal");
    G.save();
    return { ok: true, def };
  };

  G.unequipItem = function (slot) {
    const s = S();
    if (!s || !s.player.equip[slot]) return { ok: false, error: "此处没有法器。" };
    const inst = G.getItemInstance(s.player.equip[slot]);
    if (inst) inst.status = "owned";
    s.player.equip[slot] = null;
    G.clampVitals();
    G.save();
    return { ok: true };
  };

  G.getPurifyGain = function (inst) {
    if (!inst) return { cultivation: 0, spirit: 0 };
    const def = DATA.itemById[inst.itemId];
    if (!def || def.noPurify) return { cultivation: 0, spirit: 0 };
    const s = S();
    let cultivation = def.purify && def.purify.cultivation ? def.purify.cultivation : Math.round(def.price * 0.4 + def.qi * 2.2);
    let spirit = def.purify && def.purify.spirit ? def.purify.spirit : Math.max(1, 1 + def.rarity + Math.floor(def.qi / 12));
    const d = G.derived();
    const incense = (s.shop.upgrades.incense || 0) * 0.08;
    if (inst.fake) {
      cultivation = Math.round(cultivation * 0.18);
      spirit = 1;
    } else {
      cultivation = Math.round(cultivation * (1 + incense + (d.purify || 0)));
      spirit = Math.round(spirit * (1 + incense + (d.purify || 0))) + (d.spiritGain || 0);
    }
    return { cultivation: Math.max(1, cultivation), spirit: Math.max(1, spirit) };
  };

  G.purifyItem = function (uid) {
    const s = S();
    const inst = G.getItemInstance(uid);
    if (!s || !inst) return { ok: false, error: "找不到这件东西。" };
    const def = DATA.itemById[inst.itemId];
    if (!def) return { ok: false, error: "找不到这件东西。" };
    if (s.actions <= 0) return { ok: false, error: "今日时辰已尽，该收铺了。" };
    if (inst.status === "pawned") return { ok: false, error: "活当之物，不能解契。" };
    if (inst.status === "equipped") return { ok: false, error: "先卸下此物，再解契。" };
    if (def.noPurify || def.quest) return { ok: false, error: "此物牵涉旧账，不能解契。" };
    const gain = G.getPurifyGain(inst);
    const wasFake = Boolean(inst.fake);
    G.spendAction(1);
    G.removeItem(uid);
    s.player.cultivation += gain.cultivation;
    s.player.spirit += gain.spirit;
    s.stats.cultivationGained = (s.stats.cultivationGained || 0) + gain.cultivation;
    s.stats.spiritGained = (s.stats.spiritGained || 0) + gain.spirit;
    s.stats.itemsPurified = (s.stats.itemsPurified || 0) + 1;
    G.log("你把「" + def.name + "」上的契解开" + (wasFake ? "，可惜是件赝品，所得寥寥" : "") + "。修为 +" + gain.cultivation + "，功德 +" + gain.spirit + "。", "gain");
    G.checkObjectives();
    G.save();
    return { ok: true, gain, def, fake: wasFake };
  };

  /* ---------------- 修行 ---------------- */
  G.meditateGain = function () {
    const s = S();
    const d = G.derived();
    let gain = 10 + d.insight * 2 + (s.shop.upgrades.library || 0) * 4 + (d.meditation || 0);
    const weather = U.weather(s.weatherId);
    if (weather.id === "xue") gain = Math.round(gain * 1.1);
    return Math.max(1, gain);
  };

  G.meditate = function () {
    const s = S();
    if (s.actions <= 0) return { ok: false, error: "今日时辰已尽，该收铺了。" };
    const gain = G.meditateGain();
    G.spendAction(1);
    s.player.cultivation += gain;
    s.stats.cultivationGained = (s.stats.cultivationGained || 0) + gain;
    const d = G.derived();
    const mpGain = Math.min(6, d.maxMp - s.player.mp);
    s.player.mp += mpGain;
    G.log("你在灯下打坐，气自山中来。修为 +" + gain + (mpGain > 0 ? "，灵力 +" + mpGain : "") + "。", "gain");
    G.checkObjectives();
    G.save();
    return { ok: true, gain, mpGain };
  };

  G.breakthroughChance = function () {
    const p = S().player;
    const d = G.derived();
    if (p.realm >= DATA.realms.length - 1) return null;
    return U.clamp(
      0.55 + d.insight * 0.018 + d.luck * 0.012 + (S().shop.upgrades.library || 0) * 0.02 + Math.min(0.08, p.reputation * 0.001),
      0.2, 0.95
    );
  };

  G.attemptBreakthrough = function () {
    const s = S();
    const p = s.player;
    if (p.realm >= DATA.realms.length - 1) return { ok: false, error: "你已至陆地神仙，此界再无可破之境。" };
    const current = DATA.realms[p.realm];
    const need = current.need;
    if (need == null) return { ok: false, error: "你已至此界尽头。" };
    if (p.cultivation < need) return { ok: false, error: "修为不足，尚差 " + Math.ceil(need - p.cultivation) + " 点。" };
    const chance = G.breakthroughChance();
    const success = U.chance(chance);
    const oldRealm = p.realm;
    if (success) {
      p.cultivation = Math.max(0, p.cultivation - need);
      p.realm += 1;
      const next = DATA.realms[p.realm];
      p.lifespan += Math.round((next.lifespan || 0) * 365);
      s.stats.breakthroughs = (s.stats.breakthroughs || 0) + 1;
      const d = G.derived();
      p.hp = d.maxHp;
      p.mp = d.maxMp;
      G.log("丹田轰鸣，经脉尽通。你踏入「" + next.name + "」，寿元 +" + (next.lifespan || 0) + " 年。", "story");
      G.checkObjectives();
      G.save();
      return { ok: true, success, chance, oldRealm, newRealm: p.realm, realm: next, lost: 0 };
    }
    const lost = Math.round(need * (0.3 + Math.random() * 0.15));
    p.cultivation = Math.max(0, p.cultivation - lost);
    const d = G.derived();
    p.hp = Math.max(1, p.hp - Math.round(d.maxHp * 0.18));
    G.log("灵气反冲，经脉如裂。突破失败，修为 -" + lost + "，气血大损。", "warn");
    G.save();
    return { ok: true, success, chance, oldRealm, newRealm: p.realm, lost, realm: current };
  };

  G.learnTechnique = function (id) {
    const s = S();
    const tech = DATA.techniqueById[id];
    if (!s || !tech) return { ok: false, error: "没有这门法门。" };
    if (s.player.techniques.includes(id)) return { ok: false, error: "你已经学会了这门法门。" };
    if (s.player.realm < tech.realmReq) return { ok: false, error: "境界不足，需 " + DATA.realms[tech.realmReq].name + "。" };
    if (tech.requiresFlag && !s.flags[tech.requiresFlag]) return { ok: false, error: "缺一个能替你出剑的人。" };
    const cost = tech.cost || { stones: 0, spirit: 0 };
    if (s.player.stones < (cost.stones || 0)) return { ok: false, error: "灵石不足。" };
    if (s.player.spirit < (cost.spirit || 0)) return { ok: false, error: "功德不足。" };
    s.player.stones -= cost.stones || 0;
    s.player.spirit -= cost.spirit || 0;
    s.player.techniques.push(id);
    if (tech.passive && tech.passive.lifespan) s.player.lifespan += Math.round(tech.passive.lifespan * 365);
    G.clampVitals();
    G.log("你参悟了「" + tech.name + "」。", "story");
    G.save();
    return { ok: true, tech };
  };

  /* ---------------- 铺面 ---------------- */
  G.upgradeShop = function (id) {
    const s = S();
    const track = DATA.upgrades.find((u) => u.id === id);
    if (!s || !track) return { ok: false, error: "没有这项修缮。" };
    const check = G.canUpgrade(track);
    if (!check.ok) return { ok: false, error: check.reason };
    const level = G.getUpgradeLevel(id);
    if (level >= track.max) return { ok: false, error: "已修缮至极致。" };
    s.player.stones -= check.cost.stones;
    s.player.spirit -= check.cost.spirit;
    s.stats.stonesSpent = (s.stats.stonesSpent || 0) + check.cost.stones;
    s.shop.upgrades[id] = level + 1;
    if (id === "facade") s.maxActions = DATA.baseActions + s.shop.upgrades.facade;
    G.log("铺中" + track.name + "修缮至第 " + (level + 1) + " 重。", "story");
    G.checkObjectives();
    G.save();
    return { ok: true, track, level: level + 1, cost: check.cost };
  };

  /* ---------------- 区域与事件 ---------------- */
  G.areaUnlocked = function (area) {
    const s = S();
    if (!s || !area) return false;
    const req = area.unlock || {};
    if (req.realm != null && s.player.realm < req.realm) return false;
    if (req.reputation != null && s.player.reputation < req.reputation) return false;
    if (req.day != null && s.day < req.day) return false;
    if (req.item && !s.inventory.some((i) => i.itemId === req.item)) return false;
    if (req.flag && !s.flags[req.flag]) return false;
    return true;
  };

  G.areaLockText = function (area) {
    if (!area) return "";
    const req = area.unlock || {};
    if (req.realm != null && S().player.realm < req.realm) return "需 " + DATA.realms[req.realm].name;
    if (req.reputation != null && S().player.reputation < req.reputation) return "需声望 " + req.reputation;
    if (req.day != null && S().day < req.day) return "需第 " + req.day + " 夜";
    if (req.item && !S().inventory.some((i) => i.itemId === req.item)) return "需「" + DATA.itemById[req.item].name + "」";
    if (req.flag && !S().flags[req.flag]) return "尚未开启";
    return "";
  };

  G.eventOdds = function (choice) {
    if (!choice || !choice.check) return null;
    const d = G.derived();
    const check = choice.check;
    const statValue = d[check.stat] != null ? d[check.stat] : 0;
    return U.clamp((check.base || 0.4) + statValue * (check.per || 0.03), 0.08, 0.96);
  };

  G.checkRequirement = function (require) {
    const s = S();
    if (!require) return { ok: true };
    if (require.stones != null && s.player.stones < require.stones) return { ok: false, reason: "需 " + require.stones + " 灵石" };
    if (require.item && !s.inventory.some((i) => i.itemId === require.item)) return { ok: false, reason: "缺少「" + DATA.itemById[require.item].name + "」" };
    if (require.realm != null && s.player.realm < require.realm) return { ok: false, reason: "境界不足" };
    if (require.flag && !s.flags[require.flag]) return { ok: false, reason: "尚缺同行之人或机缘" };
    return { ok: true };
  };

  G.getAreaEvents = function (areaId) {
    const s = S();
    return DATA.events.filter((event) => {
      if (event.area !== areaId) return false;
      if (event.minRealm != null && s.player.realm < event.minRealm) return false;
      if (event.once && s.flags.eventsSeen.includes(event.id)) return false;
      return true;
    });
  };

  G.getPendingEvent = function () {
    const s = S();
    if (!s || !s.pending || !s.pending.eventId) return null;
    return DATA.eventById[s.pending.eventId] || null;
  };

  G.pendingChoice = function (index) {
    const event = G.getPendingEvent();
    if (!event || !event.choices[index]) return null;
    return event.choices[index];
  };
})(typeof window !== "undefined" ? window : globalThis);
