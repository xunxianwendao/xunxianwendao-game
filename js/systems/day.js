/* =========================================================
   万灵当铺 · 夜结、当票赎回、剧情推进
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;
  const G = WLDP.game;

  function S() { return WLDP.state; }

  function nextWeather(day) {
    const info = U.dateInfo(day);
    const month = info.monthIndex + 1;
    const pool = [];
    DATA.weathers.forEach((w) => {
      let weight = 1;
      if (w.id === "xue" && (month >= 10 || month <= 2)) weight = 3;
      if (w.id === "yu" && month >= 5 && month <= 8) weight = 2;
      if (w.id === "lei" && month >= 5 && month <= 8) weight = 1.5;
      if (w.id === "wu" && (month === 3 || month === 7)) weight = 1.8;
      if (w.id === "qing" && (month === 2 || month === 9)) weight = 2;
      for (let i = 0; i < Math.round(weight * 2); i += 1) pool.push(w);
    });
    return U.pick(pool) || DATA.weathers[0];
  }

  G.applyStoryBeat = function () {
    const s = S();
    if (!s) return null;
    const beat = DATA.storyBeats.find((b) => b.day === s.day && !s.flags.storySeen.includes(b.id));
    if (!beat) return null;
    s.flags.storySeen.push(beat.id);
    const spawned = [];
    const effects = Object.assign({}, beat.effects || {});
    const spawnConfig = effects.spawnCustomer;
    const companionId = effects.companion;
    delete effects.spawnCustomer;
    delete effects.companion;
    const applied = G.applyEffects(effects, { silent: true, silentItems: true });
    const itemDefs = applied.items.map((inst) => DATA.itemById[inst.itemId]).filter(Boolean);
    if (companionId) {
      const companion = G.unlockCompanion(companionId);
      if (companion) applied.notes.push("苏见微同行");
    }
    if (spawnConfig) {
      const spawnId = typeof spawnConfig === "string" ? spawnConfig : spawnConfig.id;
      const spawnOptions = typeof spawnConfig === "object" ? { itemId: spawnConfig.itemId } : {};
      const customer = G.spawnCustomer(spawnId, spawnOptions);
      if (customer) spawned.push(customer);
    }
    G.log("【" + beat.title + "】" + (beat.paragraphs[0] || ""), "story");
    G.save();
    return {
      beat,
      notes: applied.notes,
      items: itemDefs.map((def) => ({ id: def.id, name: def.name, rarity: def.rarity, glyph: def.glyph })),
      spawned
    };
  };

  G.nextStoryDay = function () {
    const s = S();
    if (!s) return null;
    const next = DATA.storyBeats.find((b) => b.day > s.day && !s.flags.storySeen.includes(b.id));
    return next ? { day: next.day, title: next.title } : null;
  };

  G.endDay = function () {
    const s = S();
    if (!s) return { ok: false, error: "游戏尚未开始。" };
    if (s.battle) return { ok: false, error: "斗法未了，不能收铺。" };
    if (s.pending) return { ok: false, error: "夜巡未决，不能收铺。" };

    const closingDay = s.day;
    const weather = U.weather(s.weatherId);
    const summary = {
      day: closingDay,
      weather: weather.name,
      pawns: [],
      income: 0,
      interest: 0,
      incense: 0,
      served: s.customers.filter((c) => c.opened).length,
      accepted: s.customers.filter((c) => c.resolved === "accepted").length,
      leftGuests: s.customers.filter((c) => !c.resolved).length,
      restHp: 0,
      lifespanLoss: 1,
      story: null
    };

    // 当票到期结算
    const due = s.inventory.filter((inst) => inst.status === "pawned" && inst.pawn && inst.pawn.dueDay <= closingDay);
    due.slice().forEach((inst) => {
      const def = DATA.itemById[inst.itemId];
      if (!inst.pawn.reminderSent) {
        inst.pawn.dueDay += 3;
        summary.pawns.push({
          name: inst.pawn.owner,
          item: def.name,
          outcome: "extended",
          amount: 0,
          interest: 0
        });
        G.log("「" + def.name + "」到期，但还没发催赎帖。无回执，不得转死当；当期顺延三日。", "warn");
        return;
      }
      const payout = G.getPawnReturn(inst);
      let redeemChance = 0.64 + s.player.reputation * 0.002 - (inst.fake ? 0.18 : 0) + 0.05;
      redeemChance = U.clamp(redeemChance, 0.3, 0.9);
      if (U.chance(redeemChance)) {
        s.player.stones += payout;
        s.stats.stonesEarned = (s.stats.stonesEarned || 0) + (payout - inst.pawn.principal);
        s.stats.redeemed = (s.stats.redeemed || 0) + 1;
        const interest = payout - inst.pawn.principal;
        summary.pawns.push({
          name: inst.pawn.owner,
          item: def.name,
          outcome: "redeemed",
          amount: payout,
          interest
        });
        summary.interest += interest;
        G.log(inst.pawn.owner + "来赎走了「" + def.name + "」，当金与当息共 " + payout + " 灵石（当息 " + interest + "）。", "gain");
        G.removeItem(inst.uid);
      } else {
        inst.status = "owned";
        inst.deadPawn = {
          owner: inst.pawn.owner,
          dueDay: inst.pawn.dueDay,
          principal: inst.pawn.principal
        };
        inst.pawn = null;
        s.stats.forfeited = (s.stats.forfeited || 0) + 1;
        summary.pawns.push({
          name: inst.deadPawn.owner,
          item: def.name,
          outcome: "forfeited",
          amount: 0,
          interest: 0
        });
        G.log("「" + def.name + "」逾期未赎，依约转为死当，归铺所有。", "normal");
      }
    });

    // 柜上零卖、香火与歇息
    const income = 8 + (s.shop.upgrades.ledger || 0) * 5 + Math.floor(s.player.reputation / 2) + (weather.income || 0);
    s.player.stones += income;
    s.stats.stonesEarned = (s.stats.stonesEarned || 0) + income;
    summary.income = income;
    G.log("柜上零卖与茶水钱，共得 " + income + " 灵石。", "gain");

    const incense = s.shop.upgrades.incense || 0;
    if (incense > 0) {
      s.player.spirit += incense;
      s.stats.spiritGained = (s.stats.spiritGained || 0) + incense;
      summary.incense = incense;
      G.log("铜印上香火未散，功德 +" + incense + "。", "gain");
    }

    if (summary.leftGuests > 0) {
      G.log("更深了，还有 " + summary.leftGuests + " 位客人在门外等着，见铺子落锁，便各自散了。", "normal");
    }

    const d = G.derived();
    const rest = Math.min(d.maxHp - s.player.hp, Math.round(d.maxHp * 0.25));
    s.player.hp = Math.min(d.maxHp, s.player.hp + Math.max(0, rest));
    s.player.mp = d.maxMp;
    summary.restHp = Math.max(0, rest);

    s.player.lifespan = Math.max(0, s.player.lifespan - 1);
    if (s.player.lifespan <= 0) {
      s.flags.dead = true;
      s.flags.deathDay = closingDay;
      G.log("灯油耗尽，寿元已绝。你在柜台后坐了很久，直到灯焰变成一点青色的灰。", "warn");
      G.save();
      return { ok: true, death: true, summary };
    }

    // 新的一日
    s.day += 1;
    s.stats.days = s.day;
    s.maxActions = DATA.baseActions + (s.shop.upgrades.facade || 0);
    s.actions = s.maxActions;
    s.weatherId = nextWeather(s.day).id;
    s.customers = [];
    G.generateDayCustomers();
    if (!s.codex.areas.qingshi) s.codex.areas.qingshi = true;

    G.log("第 " + s.day + " 夜，铺门重开。", "story");
    const story = G.applyStoryBeat();
    summary.story = story;
    const newWeather = U.weather(s.weatherId);
    G.log("今夜" + newWeather.name + "。" + newWeather.line, "normal");

    G.checkObjectives();
    G.save();
    return {
      ok: true,
      summary,
      story,
      day: s.day,
      weather: newWeather,
      guests: s.customers.length
    };
  };

  G.killGame = function () {
    const s = S();
    if (!s) return;
    s.flags.dead = true;
    G.save();
  };
})(typeof window !== "undefined" ? window : globalThis);
