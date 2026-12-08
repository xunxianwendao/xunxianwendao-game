/* =========================================================
   万灵当铺 · 夜巡、事件与斗法
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;
  const G = WLDP.game;

  function S() { return WLDP.state; }

  /* ---------------- 夜巡 ---------------- */
  G.getPendingArea = function () {
    const s = S();
    if (!s || !s.pending || !s.pending.areaId) return null;
    return DATA.areaById[s.pending.areaId] || null;
  };

  G.startExplore = function (areaId) {
    const s = S();
    if (!s) return { ok: false, error: "游戏尚未开始。" };
    if (s.battle) return { ok: false, error: "你正在斗法，脱不了身。" };
    if (s.pending) return { ok: false, error: "尚有一桩夜巡未了。" };
    const area = DATA.areaById[areaId];
    if (!area) return { ok: false, error: "此地不在此界舆图上。" };
    if (!G.areaUnlocked(area)) return { ok: false, error: "此地尚未开启：" + G.areaLockText(area) + "。" };
    if (s.actions <= 0) return { ok: false, error: "今日时辰已尽，该收铺了。" };
    const events = G.getAreaEvents(areaId);
    if (!events.length) return { ok: false, error: "此处今夜风平浪静，什么也没遇上。" };
    const event = U.weightedPick(events, (e) => e.weight || 1);
    G.spendAction(1);
    s.stats.explored = (s.stats.explored || 0) + 1;
    s.codex.areas[areaId] = true;
    s.pending = {
      areaId,
      eventId: event.id,
      result: null,
      startedDay: s.day
    };
    G.log("你提灯出了后门，往「" + area.name + "」去。", "normal");
    G.save();
    return { ok: true, area, event };
  };

  G.eventRequirement = function (choice) {
    return G.checkRequirement(choice && choice.require);
  };

  G.chooseEvent = function (index) {
    const s = S();
    if (!s || !s.pending) return { ok: false, error: "没有正在进行的夜巡。" };
    if (s.pending.result) return { ok: false, error: "此事已有结果。" };
    const event = DATA.eventById[s.pending.eventId];
    if (!event) return { ok: false, error: "这段故事散在雾里了。" };
    const choice = event.choices[index];
    if (!choice) return { ok: false, error: "这条路走不通。" };
    const req = G.eventRequirement(choice);
    if (!req.ok) return { ok: false, error: req.reason };

    if (event.once && !s.flags.eventsSeen.includes(event.id)) {
      s.flags.eventsSeen.push(event.id);
    }

    let outcome = null;
    let success = null;
    if (choice.check) {
      const odds = G.eventOdds(choice);
      success = U.chance(odds);
      outcome = success ? choice.success : choice.fail;
    } else {
      outcome = choice.result || { text: "", effects: {} };
    }

    const applied = G.applyEffects(outcome.effects || {}, { source: event.title });
    const itemDefs = applied.items.map((inst) => DATA.itemById[inst.itemId]).filter(Boolean);
    const notes = applied.notes.slice();
    itemDefs.forEach((def) => notes.push("得到「" + def.name + "」"));

    const battleId = (outcome && outcome.battle) || choice.battle || null;
    if (battleId) {
      s.pending = null;
      const battle = G.startBattle(battleId, { source: event.title, intro: outcome.text || choice.result && choice.result.text || "" });
      if (!battle.ok) return battle;
      return { ok: true, battle: true, event, choice, success, notes };
    }

    s.pending.result = {
      title: event.title,
      text: outcome.text || "此事就这样了结了。",
      success,
      notes,
      items: itemDefs.map((def) => ({ id: def.id, name: def.name, rarity: def.rarity, glyph: def.glyph })),
      choiceLabel: choice.label
    };
    G.checkObjectives();
    G.save();
    return { ok: true, event, choice, success, result: s.pending.result };
  };

  G.closeEventResult = function () {
    const s = S();
    if (!s || !s.pending) return { ok: false };
    if (!s.pending.result) return { ok: false, error: "尚未做出选择。" };
    s.pending = null;
    G.save();
    return { ok: true };
  };

  G.abandonEvent = function () {
    const s = S();
    if (!s || !s.pending) return { ok: false, error: "没有正在进行的夜巡。" };
    if (s.pending.result) return { ok: false, error: "此事已有结果。" };
    s.pending = null;
    G.log("你收了灯，转身回铺。山里的东西没有追来。", "normal");
    G.save();
    return { ok: true };
  };

  /* ---------------- 斗法 ---------------- */
  G.startBattle = function (enemyId, options) {
    const s = S();
    const enemy = DATA.enemyById[enemyId];
    if (!s || !enemy) return { ok: false, error: "妖祟已散。" };
    if (s.battle) return { ok: false, error: "你已经在斗法中了。" };
    const d = G.derived();
    s.player.hp = U.clamp(s.player.hp, 1, d.maxHp);
    s.player.mp = U.clamp(s.player.mp, 0, d.maxMp);
    s.battle = {
      enemyId: enemy.id,
      name: enemy.name,
      glyph: enemy.glyph,
      sub: enemy.sub,
      maxHp: enemy.hp,
      hp: enemy.hp,
      atk: enemy.atk,
      def: enemy.def,
      turn: 1,
      phase: "active",
      source: options && options.source ? options.source : "夜巡",
      intro: options && options.intro ? options.intro : enemy.intro,
      logs: [
        { text: (options && options.intro) || enemy.intro, cls: "is-sys" },
        { text: "斗法开始。", cls: "is-sys" }
      ],
      rewardLines: [],
      rewardItems: [],
      startedDay: s.day
    };
    s.pending = null;
    G.log("你在「" + s.battle.source + "」遇上了" + enemy.name + "，斗法一触即发。", "battle");
    G.save();
    return { ok: true, battle: s.battle, enemy };
  };

  function battleLog(battle, text, cls) {
    battle.logs.push({ text, cls: cls || "" });
    if (battle.logs.length > 18) battle.logs = battle.logs.slice(-18);
  }

  function enemyTurn(battle, guarded) {
    const s = S();
    const d = G.derived();
    if (battle.hp <= 0 || battle.phase !== "active") return 0;
    let dmg = Math.round(battle.atk * U.randFloat(0.85, 1.15) + U.randInt(-2, 2) - d.def * 0.45);
    let crit = U.chance(0.08);
    if (crit) dmg = Math.round(dmg * 1.55);
    if (guarded) dmg = Math.round(dmg * 0.45);
    dmg = Math.max(1, dmg);
    s.player.hp = Math.max(0, s.player.hp - dmg);
    battleLog(battle, battle.name + (crit ? "凶性大发，重创你" : "攻来") + "，你受了 " + dmg + " 点伤。", "is-enemy");
    return dmg;
  }

  function finishBattle(battle, won) {
    const s = S();
    const d = G.derived();
    if (won) {
      battle.phase = "won";
      const enemy = DATA.enemyById[battle.enemyId];
      const reward = enemy.reward || {};
      const applied = G.applyEffects(reward, { silent: true, silentItems: true });
      battle.rewardLines = applied.notes.slice();
      const drops = [];
      (enemy.drops || []).forEach((drop) => {
        if (!U.chance(drop.chance || 0.2)) return;
        const inst = G.addItem(drop.id, { source: battle.name + "遗落" });
        if (inst) {
          const def = DATA.itemById[inst.itemId];
          drops.push({ id: def.id, name: def.name, rarity: def.rarity, glyph: def.glyph });
          battle.rewardLines.push("得到「" + def.name + "」");
        }
      });
      battle.rewardItems = drops;
      s.stats.battlesWon = (s.stats.battlesWon || 0) + 1;
      battle.hp = 0;
      G.log("你胜了" + battle.name + "。" + (battle.rewardLines.length ? " " + battle.rewardLines.join("，") + "。" : ""), "battle");
    } else {
      battle.phase = "lost";
      const lost = Math.min(s.player.stones, Math.max(5, Math.round(s.player.stones * 0.15)));
      s.player.stones = Math.max(0, s.player.stones - lost);
      s.player.hp = 1;
      s.stats.battlesLost = (s.stats.battlesLost || 0) + 1;
      battle.rewardLines = ["失落灵石 " + lost];
      G.log("你败在" + battle.name + "手下，恍惚间回到铺中。醒来时身上少了 " + lost + " 灵石。", "warn");
    }
    G.clampVitals();
    G.checkObjectives();
    G.save();
  }

  function afterPlayerAction(battle) {
    if (battle.phase !== "active") return;
    if (battle.hp <= 0) {
      finishBattle(battle, true);
      return;
    }
    enemyTurn(battle, Boolean(battle.guard));
    battle.guard = false;
    battle.turn += 1;
    if (S().player.hp <= 0) {
      finishBattle(battle, false);
    }
  }

  G.battleAction = function (kind, techniqueId) {
    const s = S();
    const battle = s && s.battle;
    if (!s || !battle) return { ok: false, error: "此刻并无斗法。" };
    if (battle.phase !== "active") return { ok: false, error: "胜负已分。" };
    const d = G.derived();
    battle.guard = false;

    if (kind === "basic") {
      const crit = U.chance(0.06 + d.luck * 0.008);
      let dmg = Math.round(d.atk * U.randFloat(0.92, 1.1) + U.randInt(-1, 3) - battle.def * 0.55);
      if (crit) dmg = Math.round(dmg * 1.55);
      dmg = Math.max(1, dmg);
      battle.hp = Math.max(0, battle.hp - dmg);
      battleLog(battle, "你欺身出招" + (crit ? "，正中要害" : "") + "，" + battle.name + "受了 " + dmg + " 点伤。", "is-player");
      afterPlayerAction(battle);
      G.save();
      return { ok: true, battle };
    }

    if (kind === "guard") {
      battle.guard = true;
      const mpGain = Math.min(6, d.maxMp - s.player.mp);
      s.player.mp += mpGain;
      battleLog(battle, "你凝神守势，稳住了下盘。" + (mpGain ? "灵力 +" + mpGain + "。" : ""), "is-player");
      afterPlayerAction(battle);
      G.save();
      return { ok: true, battle };
    }

    if (kind === "flee") {
      const chance = U.clamp(0.45 + d.luck * 0.018, 0.2, 0.85);
      if (U.chance(chance)) {
        G.log("你借着夜色遁走，离开了" + battle.name + "。", "normal");
        s.battle = null;
        G.save();
        return { ok: true, fled: true };
      }
      battleLog(battle, "你试图遁走，却被" + battle.name + "截了回来。", "is-enemy");
      enemyTurn(battle, false);
      battle.turn += 1;
      if (s.player.hp <= 0) finishBattle(battle, false);
      G.save();
      return { ok: true, battle, fled: false };
    }

    if (kind === "tech") {
      const tech = DATA.techniqueById[techniqueId];
      if (!tech || !tech.active) return { ok: false, error: "此术不能用于斗法。" };
      if (!s.player.techniques.includes(tech.id)) return { ok: false, error: "你尚未学会这门法门。" };
      if (s.player.mp < tech.active.mp) return { ok: false, error: "灵力不足，施不出这一术。" };
      s.player.mp -= tech.active.mp;

      if (tech.active.type === "damage") {
        let dmg = Math.round(d.atk * tech.active.power + U.randInt(0, 5) - battle.def * 0.4);
        dmg = Math.max(1, dmg);
        battle.hp = Math.max(0, battle.hp - dmg);
        battleLog(battle, "你施出「" + tech.name + "」，" + battle.name + "受了 " + dmg + " 点伤。", "is-player");
        if (tech.active.steal) {
          const steal = Math.max(1, Math.round(tech.active.steal * U.randFloat(0.65, 1)));
          s.player.stones += steal;
          s.stats.stonesEarned = (s.stats.stonesEarned || 0) + steal;
          battleLog(battle, "青蚨绕身，你顺走了 " + steal + " 灵石。", "is-player");
        }
      } else if (tech.active.type === "heal") {
        const heal = Math.round(d.maxHp * tech.active.power);
        const before = s.player.hp;
        s.player.hp = Math.min(d.maxHp, s.player.hp + heal);
        battleLog(battle, "你施出「" + tech.name + "」，气血回复 " + (s.player.hp - before) + " 点。", "is-player");
      } else {
        battleLog(battle, "你施出「" + tech.name + "」，却什么也没发生。", "is-player");
      }
      afterPlayerAction(battle);
      G.save();
      return { ok: true, battle };
    }

    return { ok: false, error: "这一招尚未想好。" };
  };

  G.closeBattle = function () {
    const s = S();
    if (!s || !s.battle) return { ok: false };
    if (s.battle.phase === "active") return { ok: false, error: "胜负未分，不能收手。" };
    s.battle = null;
    G.save();
    return { ok: true };
  };

  /* ---------------- 区域展示 ---------------- */
  G.getAreaViews = function () {
    const s = S();
    return DATA.areas.map((area) => {
      const unlocked = G.areaUnlocked(area);
      const seen = Boolean(s.codex.areas[area.id]);
      const events = G.getAreaEvents(area.id);
      return {
        area,
        unlocked,
        lockText: unlocked ? "" : G.areaLockText(area),
        seen,
        available: events.length
      };
    });
  };
})(typeof window !== "undefined" ? window : globalThis);
