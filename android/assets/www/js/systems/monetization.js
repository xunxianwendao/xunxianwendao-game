/* =========================================================
   万灵当铺 · 仙市与充值权益
   当前使用本地模拟支付；接入平台时替换 WLDP.Payment。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const G = WLDP.game;

  function S() { return WLDP.state; }
  function M() { return S().monetization; }
  function dateKey() {
    const d = new Date();
    const pad = (v) => String(v).padStart(2, "0");
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function product(id) { return DATA.monetization.productById[id] || null; }

  const FLAG_LABELS = {
    suJianweiAwake: "需苏见微同行",
    heihuSettled: "需黑虎帮清账",
    baishouOpen: "需百寿堂开账",
    baishouSettled: "需百寿堂退账",
    yunzhou: "需出发云州",
    wanbaoOpen: "需万宝会开塔",
    jianzhongOpen: "需剑冢开启",
    volumeOneEnd: "需卷一通关",
    masterTruth: "需师父旧账真相"
  };

  /* 真实接入时替换此对象：createOrder 应请求服务端下单，
     verifyOrder 应校验平台回调/收据，不能只信客户端。 */
  WLDP.Payment = WLDP.Payment || {
    mode: "simulation",
    createOrder: function (item, state, options) {
      const opts = options || {};
      const orderId = "sim-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
      return {
        ok: true, orderId: orderId, simulated: true, productId: item.id,
        method: opts.method || "simulation",
        platform: opts.platform || "web"
      };
    },
    verifyOrder: function (order) {
      return { ok: Boolean(order && order.ok), simulated: true };
    }
  };

  G.getCardState = function (id) {
    const card = M().cards[id];
    if (!card) return { active: false, lifetime: false, expiresAt: 0, remainingDays: 0 };
    const now = Date.now();
    const active = Boolean(card.lifetime || Number(card.expiresAt) > now);
    return {
      active: active,
      lifetime: Boolean(card.lifetime),
      activatedAt: card.activatedAt,
      expiresAt: card.expiresAt,
      remainingDays: active && !card.lifetime ? Math.max(1, Math.ceil((Number(card.expiresAt) - now) / 86400000)) : 0
    };
  };

  G.getActiveCards = function () {
    return DATA.monetization.cards.filter((card) => G.getCardState(card.id).active);
  };

  G.getCardClaimState = function () {
    const m = M();
    const cards = G.getActiveCards();
    const total = { xianYu: 0, stones: 0, spirit: 0, cultivation: 0 };
    cards.forEach((card) => {
      Object.keys(card.daily || {}).forEach((key) => {
        if (key === "items" || key === "item") return;
        total[key] = (total[key] || 0) + Number(card.daily[key] || 0);
      });
    });
    return {
      cards: cards,
      total: total,
      claimed: m.lastCardClaimDate === dateKey(),
      canClaim: cards.length > 0 && m.lastCardClaimDate !== dateKey()
    };
  };

  G.getProductState = function (item) {
    const s = S();
    const m = M();
    if (!item) return { locked: true, canBuy: false, lockReason: "商品不存在", owned: false };
    const owned = Boolean(item.once && m.purchased[item.id]);
    const card = item.kind === "card" ? G.getCardState(item.id) : null;
    const priceXianYu = Number(item.priceXianYu) || 0;
    const priceCny = Number(item.priceCny) || 0;
    let locked = false;
    let lockReason = "";
    if (item.comingSoon) {
      locked = true;
      lockReason = "后续卷目 · 待开放";
    } else if (owned) {
      locked = true;
      lockReason = "已购买";
    } else if (item.requires) {
      const req = item.requires;
      if (req.day != null && s.day < req.day) {
        locked = true;
        lockReason = "需第 " + req.day + " 夜";
      } else if (req.realm != null && s.player.realm < req.realm) {
        locked = true;
        lockReason = "需达到" + DATA.realms[req.realm].name;
      } else if (req.shopTier != null && G.shopTier() < req.shopTier) {
        locked = true;
        lockReason = "需铺界第" + req.shopTier + "重";
      } else if (req.flag && !(s.flags || {})[req.flag]) {
        locked = true;
        lockReason = FLAG_LABELS[req.flag] || "条件未满足";
      }
    }
    if (!locked && priceXianYu && (s.player.xianYu || 0) < priceXianYu) {
      locked = true;
      lockReason = "仙玉不足";
    }
    return {
      item: item,
      owned: owned,
      locked: locked,
      lockReason: lockReason,
      canBuy: !locked,
      card: card,
      priceText: priceXianYu ? priceXianYu + " 仙玉" : "¥" + priceCny,
      isRecharge: item.kind === "recharge",
      isExchange: item.kind === "exchange",
      firstDouble: Boolean(item.kind === "recharge" && item.firstDouble && !m.firstRechargeUsed),
      priceCny: priceCny,
      priceXianYu: priceXianYu
    };
  };

  G.getProductContentsText = function (item) {
    if (!item) return "";
    const parts = [];
    const add = (label, value) => {
      if (value) parts.push(label + " +" + value);
    };
    add("仙玉", item.contents && item.contents.xianYu);
    if (item.bonus && item.bonus.xianYu) parts.push("赠仙玉 +" + item.bonus.xianYu);
    add("灵石", item.contents && item.contents.stones);
    add("功德", item.contents && item.contents.spirit);
    add("修为", item.contents && item.contents.cultivation);
    if (item.contents && item.contents.lifespanDays) parts.push("寿元 +" + item.contents.lifespanDays + " 日");
    (item.contents && item.contents.items || []).forEach((id) => {
      const def = DATA.itemById[id];
      if (def) parts.push("「" + def.name + "」");
    });
    return parts.join(" · ");
  };

  G.purchaseProduct = function (id, options) {
    const s = S();
    const item = product(id);
    if (!s || !item) return { ok: false, error: "仙市里没有这件商品。" };
    const state = G.getProductState(item);
    if (!state.canBuy) return { ok: false, error: state.lockReason || "当前不能购买。" };

    const m = M();
    const opts = options || {};
    const priceXianYu = Number(item.priceXianYu) || 0;
    const method = opts.method || (WLDP.payments && WLDP.payments.method()) || "simulation";
    const platform = opts.platform || (WLDP.payments && WLDP.payments.platform().id) || "web";
    if (!priceXianYu && WLDP.payments && !WLDP.payments.isAllowed(method)) {
      return { ok: false, error: "当前平台不支持这种支付方式。" };
    }
    let order;
    let simulated = false;
    if (priceXianYu) {
      if ((s.player.xianYu || 0) < priceXianYu) return { ok: false, error: "仙玉不足。" };
      s.player.xianYu -= priceXianYu;
      order = { ok: true, orderId: "xianyu-" + Date.now().toString(36), simulated: false, currency: "xian_yu", method: "xian_yu", platform: platform };
    } else {
      order = WLDP.Payment.createOrder(item, s, { method: method, platform: platform });
      if (!order || !order.ok) return { ok: false, error: "下单失败，请稍后再试。" };
      const verification = WLDP.Payment.verifyOrder(order);
      if (!verification || !verification.ok) return { ok: false, error: "支付校验未通过。" };
      simulated = Boolean(order.simulated || verification.simulated);
    }

    const grants = Object.assign({}, item.contents || {});
    if (item.bonus) {
      grants.xianYu = (grants.xianYu || 0) + Number(item.bonus.xianYu || 0);
    }
    let firstDouble = false;
    if (!priceXianYu && item.kind === "recharge" && item.firstDouble && !m.firstRechargeUsed) {
      firstDouble = true;
      grants.xianYu = (grants.xianYu || 0) + Number((item.contents && item.contents.xianYu) || 0);
      m.firstRechargeUsed = true;
    }

    if (item.kind === "card") {
      const old = m.cards[item.id] || { activatedAt: Date.now(), expiresAt: 0, lifetime: false };
      const lifetime = item.cardType === "lifetime";
      const now = Date.now();
      m.cards[item.id] = {
        activatedAt: old.activatedAt || now,
        expiresAt: lifetime ? 0 : Math.max(now, Number(old.expiresAt) || 0) + item.durationDays * 86400000,
        lifetime: lifetime
      };
      if (item.once) m.purchased[item.id] = true;
    } else if (item.once) {
      m.purchased[item.id] = true;
    }

    if (!priceXianYu) m.totalRechargeCny = Math.round((m.totalRechargeCny || 0) + Number(item.priceCny || 0));
    m.orders.unshift({
      orderId: order.orderId,
      productId: item.id,
      name: item.name,
      priceCny: Number(item.priceCny) || 0,
      priceXianYu: priceXianYu,
      currency: priceXianYu ? "xian_yu" : "cny",
      method: order.method || method,
      platform: order.platform || platform,
      day: s.day,
      at: Date.now(),
      simulated: simulated
    });
    m.orders = m.orders.slice(0, 50);

    G.applyEffects(grants, { source: (priceXianYu ? "仙玉铺·" : "仙市·") + item.name });
    G.log((priceXianYu ? "仙玉铺兑换：" : "仙市入账：") + "「" + item.name + "」" + (firstDouble ? "（首充基础仙玉翻倍）" : "") + "。", "gain");
    G.save();
    return {
      ok: true,
      product: item,
      orderId: order.orderId,
      firstDouble: firstDouble,
      simulated: simulated,
      currency: priceXianYu ? "xian_yu" : "cny",
      priceXianYu: priceXianYu,
      method: order.method || method,
      platform: order.platform || platform,
      grants: grants
    };
  };

  G.claimCardRewards = function () {
    const s = S();
    const claim = G.getCardClaimState();
    if (!claim.cards.length) return { ok: false, error: "当前没有生效中的卡权益。" };
    if (claim.claimed) return { ok: false, error: "今日的卡权益已经领过了，明天再来。" };
    G.applyEffects(claim.total, { source: "卡权益每日领取" });
    M().lastCardClaimDate = dateKey();
    G.log("你收下今日的卡权益：" + G.getProductContentsText({
      contents: {
        xianYu: claim.total.xianYu,
        stones: claim.total.stones,
        spirit: claim.total.spirit
      }
    }) + "。", "gain");
    G.save();
    return { ok: true, total: claim.total };
  };

  G.getMonetizationSummary = function () {
    const s = S();
    const m = M();
    const claim = G.getCardClaimState();
    return {
      xianYu: s.player.xianYu || 0,
      activeCards: claim.cards.length,
      canClaim: claim.canClaim,
      claimed: claim.claimed,
      totalRechargeCny: m.totalRechargeCny || 0,
      orders: m.orders || [],
      firstRechargeUsed: Boolean(m.firstRechargeUsed)
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
