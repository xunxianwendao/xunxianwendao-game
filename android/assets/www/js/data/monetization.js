/* =========================================================
   万灵当铺 · 仙市商品表
   周卡 / 月卡 / 终身卡、充值档位、升级礼包。
   本文件只描述商品与权益；真实扣款由平台支付适配层接入。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  const cards = [
    {
      id: "card_week", kind: "card", cardType: "week", group: "card",
      name: "七日卡", short: "周卡", glyph: "周", priceCny: 6,
      badge: "小额常驻", theme: "jade",
      tagline: "每天领 60 仙玉，七日一续。",
      desc: "适合先试试水：买下即得 60 仙玉与 30 灵石，之后七天每天可领 60 仙玉、10 灵石。",
      fine: "购买后立即生效；每日领取一次；到期后可续买。",
      durationDays: 7,
      contents: { xianYu: 60, stones: 30 },
      daily: { xianYu: 60, stones: 10 },
      sort: 1
    },
    {
      id: "card_month", kind: "card", cardType: "month", group: "card",
      name: "三十日卡", short: "月卡", glyph: "月", priceCny: 30,
      badge: "最受欢迎", theme: "gold",
      tagline: "每天领 100 仙玉 + 1 功德，三十日。",
      desc: "买下即得 300 仙玉与 100 灵石，之后三十天每天可领 100 仙玉、20 灵石、1 功德。",
      fine: "购买后立即生效；每日领取一次；到期后可续买。",
      durationDays: 30,
      contents: { xianYu: 300, stones: 100 },
      daily: { xianYu: 100, stones: 20, spirit: 1 },
      sort: 2
    },
    {
      id: "card_lifetime", kind: "card", cardType: "lifetime", group: "card",
      name: "终身卡", short: "终身", glyph: "终", priceCny: 128,
      badge: "一次购买 · 终身领取", theme: "red",
      tagline: "每天领 150 仙玉 + 2 功德，永久有效。",
      desc: "买下即得 980 仙玉与 300 灵石，之后每天可领 150 仙玉、30 灵石、2 功德，永久有效。",
      fine: "每个账号限购一次；终身有效；每日领取一次。",
      durationDays: 36500,
      once: true,
      contents: { xianYu: 980, stones: 300 },
      daily: { xianYu: 150, stones: 30, spirit: 2 },
      sort: 3
    }
  ];

  const recharge = [
    {
      id: "recharge_6", kind: "recharge", group: "recharge",
      name: "六十仙玉", short: "¥6", glyph: "玉", priceCny: 6,
      badge: "首充双倍", theme: "jade",
      tagline: "60 仙玉，首充再送 60。",
      desc: "充值 60 仙玉。首次充值任意档位，基础仙玉翻倍。",
      contents: { xianYu: 60 },
      bonus: { xianYu: 0 },
      firstDouble: true,
      sort: 10
    },
    {
      id: "recharge_30", kind: "recharge", group: "recharge",
      name: "三百仙玉", short: "¥30", glyph: "玉", priceCny: 30,
      badge: "赠 30", theme: "jade",
      tagline: "300 仙玉，赠 30。",
      desc: "充值 300 仙玉，额外赠 30 仙玉。首次充值基础仙玉翻倍。",
      contents: { xianYu: 300 },
      bonus: { xianYu: 30 },
      firstDouble: true,
      sort: 11
    },
    {
      id: "recharge_98", kind: "recharge", group: "recharge",
      name: "九百八十仙玉", short: "¥98", glyph: "玉", priceCny: 98,
      badge: "赠 120", theme: "gold",
      tagline: "980 仙玉，赠 120。",
      desc: "充值 980 仙玉，额外赠 120 仙玉。首次充值基础仙玉翻倍。",
      contents: { xianYu: 980 },
      bonus: { xianYu: 120 },
      firstDouble: true,
      sort: 12
    },
    {
      id: "recharge_198", kind: "recharge", group: "recharge",
      name: "一千九百八十仙玉", short: "¥198", glyph: "玉", priceCny: 198,
      badge: "赠 300", theme: "gold",
      tagline: "1980 仙玉，赠 300。",
      desc: "充值 1980 仙玉，额外赠 300 仙玉。首次充值基础仙玉翻倍。",
      contents: { xianYu: 1980 },
      bonus: { xianYu: 300 },
      firstDouble: true,
      sort: 13
    },
    {
      id: "recharge_328", kind: "recharge", group: "recharge",
      name: "三千二百八十仙玉", short: "¥328", glyph: "玉", priceCny: 328,
      badge: "赠 600", theme: "red",
      tagline: "3280 仙玉，赠 600。",
      desc: "充值 3280 仙玉，额外赠 600 仙玉。首次充值基础仙玉翻倍。",
      contents: { xianYu: 3280 },
      bonus: { xianYu: 600 },
      firstDouble: true,
      sort: 14
    },
    {
      id: "recharge_648", kind: "recharge", group: "recharge",
      name: "六千四百八十仙玉", short: "¥648", glyph: "玉", priceCny: 648,
      badge: "赠 1280", theme: "red",
      tagline: "6480 仙玉，赠 1280。",
      desc: "充值 6480 仙玉，额外赠 1280 仙玉。首次充值基础仙玉翻倍。",
      contents: { xianYu: 6480 },
      bonus: { xianYu: 1280 },
      firstDouble: true,
      sort: 15
    }
  ];

  const gifts = [
    {
      id: "gift_starter", kind: "gift", group: "starter",
      name: "开铺礼", short: "新手", glyph: "开", priceCny: 6,
      badge: "新手限购 1 次", theme: "jade",
      tagline: "第一夜的灯油钱。",
      desc: "开铺起步：仙玉、灵石、功德和一颗凝神丹。",
      contents: { xianYu: 60, stones: 300, spirit: 5, items: ["ning_shen_dan"] },
      once: true, sort: 20
    },
    {
      id: "gift_appraise", kind: "gift", group: "starter",
      name: "鉴价瞳礼", short: "鉴物", glyph: "鉴", priceCny: 12,
      badge: "第二夜解锁", theme: "jade",
      tagline: "多看几眼，少折几日寿元。",
      desc: "鉴价瞳耗的是寿元；这份礼包补的是功德与丹药。",
      contents: { xianYu: 120, spirit: 10, items: ["hui_chun_dan", "ning_shen_dan"] },
      requires: { day: 2 }, once: true, sort: 21
    },
    {
      id: "gift_su", kind: "gift", group: "starter",
      name: "苏见微同行礼", short: "同行", glyph: "微", priceCny: 30,
      badge: "开棺后解锁", theme: "gold",
      tagline: "她出不了十丈，但十丈内能出剑。",
      desc: "苏见微同行后解锁：仙玉、修为、避寒珠。",
      contents: { xianYu: 300, cultivation: 80, spirit: 5, items: ["bi_han_zhu"] },
      requires: { flag: "suJianweiAwake" }, once: true, sort: 22
    },
    {
      id: "gift_heihu", kind: "gift", group: "story",
      name: "黑虎帮清账礼", short: "黑虎", glyph: "虎", priceCny: 18,
      badge: "清账后解锁", theme: "red",
      tagline: "刘三的赌坊，也有笔账要算。",
      desc: "黑虎帮旧账清完后解锁，补一笔灵石与功德。",
      contents: { xianYu: 180, stones: 400, spirit: 8 },
      requires: { flag: "heihuSettled" }, once: true, sort: 30
    },
    {
      id: "gift_baishou", kind: "gift", group: "story",
      name: "百寿堂退账礼", short: "退账", glyph: "寿", priceCny: 24,
      badge: "退账后解锁", theme: "gold",
      tagline: "四十七个名字，一笔一笔销。",
      desc: "百寿堂当众退账后解锁，赠仙玉、灵石与功德。",
      contents: { xianYu: 240, stones: 500, spirit: 10 },
      requires: { flag: "baishouSettled" }, once: true, sort: 31
    },
    {
      id: "gift_yunzhou", kind: "gift", group: "story",
      name: "云州行路礼", short: "云州", glyph: "云", priceCny: 30,
      badge: "出发云州后解锁", theme: "jade",
      tagline: "断魂坡的雪，比青石镇的雨冷。",
      desc: "离开青石镇后解锁，赠仙玉、灵石、功德。",
      contents: { xianYu: 300, stones: 700, spirit: 5 },
      requires: { flag: "yunzhou" }, once: true, sort: 32
    },
    {
      id: "gift_wanbao", kind: "gift", group: "story",
      name: "万宝会开塔礼", short: "万宝", glyph: "塔", priceCny: 48,
      badge: "开塔后解锁", theme: "gold",
      tagline: "九层库房，八百年死当。",
      desc: "万宝会开塔后解锁，赠仙玉、灵石与云纹玉佩。",
      contents: { xianYu: 480, stones: 1000, items: ["yun_wen_yu"] },
      requires: { flag: "wanbaoOpen" }, once: true, sort: 33
    },
    {
      id: "gift_jianzhong", kind: "gift", group: "story",
      name: "剑冢守碑礼", short: "剑冢", glyph: "剑", priceCny: 68,
      badge: "剑冢开启后解锁", theme: "red",
      tagline: "三万块无字碑，一盏灯。",
      desc: "剑冢开启后解锁，赠仙玉、功德与避寒珠。",
      contents: { xianYu: 680, spirit: 20, items: ["bi_han_zhu"] },
      requires: { flag: "jianzhongOpen" }, once: true, sort: 34
    },
    {
      id: "gift_duanhun", kind: "gift", group: "story",
      name: "断魂坡旧账礼", short: "断魂", glyph: "魂", priceCny: 24,
      badge: "断魂坡开启后解锁", theme: "jade",
      tagline: "三百一十七户，一笔一笔还。",
      desc: "断魂坡开启后解锁，赠仙玉、灵石、功德与一颗驱瘴丸。",
      contents: { xianYu: 240, stones: 500, spirit: 10, items: ["que_kou_wan"] },
      requires: { flag: "duanhunOpen" }, once: true, sort: 35
    },
    {
      id: "gift_volume_1", kind: "gift", group: "volume",
      name: "卷一通关礼", short: "卷一", glyph: "一", priceCny: 30,
      badge: "卷一读完解锁", theme: "gold",
      tagline: "青石镇的雨停了。",
      desc: "卷一剧情结束后解锁，赠仙玉、灵石、修为与回春丹。",
      contents: { xianYu: 300, stones: 1200, cultivation: 120, items: ["hui_chun_dan"] },
      requires: { flag: "volumeOneEnd" }, once: true, sort: 40
    },
    {
      id: "gift_volume_2", kind: "gift", group: "volume",
      name: "卷二·云州开市礼", short: "卷二", glyph: "二", priceCny: 48,
      badge: "云州开市解锁", theme: "gold",
      tagline: "云州城门比青石镇还宽。",
      desc: "云州万宝会开启后解锁，赠仙玉、灵石与修为。",
      contents: { xianYu: 480, stones: 2000, cultivation: 200, items: ["yun_wen_yu"] },
      requires: { flag: "wanbaoOpen" }, once: true, sort: 41
    },
    {
      id: "gift_volume_3", kind: "gift", group: "volume",
      name: "卷三·中州死当库", short: "卷三", glyph: "三", priceCny: 68,
      badge: "后续卷目 · 待开放", theme: "red",
      tagline: "母亲在第七层。",
      desc: "卷三剧情开放后上架；当前只展示卷目，不可购买。",
      contents: { xianYu: 680, stones: 3000, cultivation: 300 },
      requires: { flag: "masterTruth" }, once: true, comingSoon: true, sort: 42
    }
  ];

  const realmNames = ["炼气三层", "炼气六层", "炼气九层", "炼气大圆满", "筑基初期", "筑基中期", "筑基后期", "筑基大圆满"];
  const realmPrices = [6, 12, 18, 30, 48, 68, 98, 128];
  const realmCultivation = [80, 160, 260, 400, 600, 800, 1200, 1600];
  const realmPacks = realmNames.map((name, index) => ({
    id: "realm_" + (index + 1), kind: "gift", group: "realm",
    name: name + "·破境礼", short: name.replace("炼气", "").replace("筑基", "筑"), glyph: String(index + 1), priceCny: realmPrices[index],
    badge: index === 0 ? "三层可购" : "达到" + name + "解锁", theme: index < 4 ? "jade" : "gold",
    tagline: "把这一层的修为、灵石和丹药一次补齐。",
    desc: "达到" + name + "后解锁的破境礼包，含仙玉、灵石、修为与丹药。",
    contents: {
      xianYu: realmPrices[index] * 10,
      stones: realmPrices[index] * 50,
      cultivation: realmCultivation[index],
      items: [index < 4 ? "ning_shen_dan" : "hui_chun_dan"]
    },
    requires: { realm: index }, once: true, sort: 50 + index
  }));

  const shopPacks = [1, 2, 3, 4, 5].map((tier) => ({
    id: "shop_" + tier, kind: "gift", group: "shop",
    name: "铺界第" + tier + "重修缮礼", short: "铺" + tier, glyph: "铺", priceCny: [18, 30, 48, 68, 98][tier - 1],
    badge: "铺界第" + tier + "重解锁", theme: tier < 3 ? "jade" : "gold",
    tagline: "铺界厚一分，说话硬一分。",
    desc: "铺界达到第" + tier + "重后解锁，赠仙玉、灵石与功德。",
    contents: {
      xianYu: [180, 300, 480, 680, 980][tier - 1],
      stones: [400, 700, 1200, 1800, 2600][tier - 1],
      spirit: tier * 6
    },
    requires: { shopTier: tier }, once: true, sort: 60 + tier
  }));

  const exchange = [
    {
      id: "jade_stones", kind: "exchange", group: "jade",
      name: "灵石袋", short: "灵石", glyph: "石", priceXianYu: 60,
      badge: "仙玉兑换", theme: "jade",
      tagline: "把仙玉换成铺子里的流水。",
      desc: "用 60 仙玉兑换 600 灵石，不触发平台支付。",
      contents: { stones: 600 }, once: false, sort: 16
    },
    {
      id: "jade_spirit", kind: "exchange", group: "jade",
      name: "功德袋", short: "功德", glyph: "德", priceXianYu: 120,
      badge: "仙玉兑换", theme: "gold",
      tagline: "功德也是账。",
      desc: "用 120 仙玉兑换 30 功德，可用于修缮与参悟。",
      contents: { spirit: 30 }, once: false, sort: 17
    },
    {
      id: "jade_cultivation", kind: "exchange", group: "jade",
      name: "修为袋", short: "修为", glyph: "气", priceXianYu: 200,
      badge: "仙玉兑换", theme: "gold",
      tagline: "灯下坐一夜，不如换一袋。",
      desc: "用 200 仙玉兑换 200 修为。",
      contents: { cultivation: 200 }, once: false, sort: 18
    },
    {
      id: "jade_lifespan", kind: "exchange", group: "jade",
      name: "寿元袋", short: "寿元", glyph: "寿", priceXianYu: 300,
      badge: "仙玉兑换", theme: "red",
      tagline: "寿元也是本钱。",
      desc: "用 300 仙玉兑换 30 日寿元。",
      contents: { lifespanDays: 30 }, once: false, sort: 19
    },
    {
      id: "jade_pill", kind: "exchange", group: "jade",
      name: "凝神丹匣", short: "丹药", glyph: "丹", priceXianYu: 80,
      badge: "仙玉兑换", theme: "jade",
      tagline: "开匣见丹。",
      desc: "用 80 仙玉兑换一颗凝神丹。",
      contents: { items: ["ning_shen_dan"] }, once: false, sort: 20
    }
  ];

  const cultivationPacks = [
    {
      id: "cultivate_qi", kind: "gift", group: "cultivation",
      name: "炼气修为包", short: "炼气", glyph: "气", priceCny: 18,
      badge: "炼气三层可购", theme: "jade",
      tagline: "先把这一层的修为坐满。",
      desc: "炼气期修为补给，含仙玉、修为与凝神丹。",
      contents: { xianYu: 180, cultivation: 120, items: ["ning_shen_dan"] },
      requires: { realm: 0 }, once: true, sort: 70
    },
    {
      id: "cultivate_foundation", kind: "gift", group: "cultivation",
      name: "筑基修为包", short: "筑基", glyph: "基", priceCny: 68,
      badge: "筑基初期可购", theme: "gold",
      tagline: "筑基之后，寿元与道体都要重算。",
      desc: "筑基期修为补给，含仙玉、修为与回春丹。",
      contents: { xianYu: 680, cultivation: 300, items: ["hui_chun_dan"] },
      requires: { realm: 4 }, once: true, sort: 71
    },
    {
      id: "gift_lifespan", kind: "gift", group: "cultivation",
      name: "寿元补给礼", short: "寿元", glyph: "寿", priceCny: 68,
      badge: "第三夜解锁", theme: "red",
      tagline: "鉴价瞳折掉的寿元，补一点回来。",
      desc: "第三夜后解锁，赠仙玉、功德与 30 日寿元。",
      contents: { xianYu: 300, spirit: 10, lifespanDays: 30 },
      requires: { day: 3 }, once: true, sort: 72
    },
    {
      id: "gift_ledger", kind: "gift", group: "cultivation",
      name: "旧算盘·账房礼", short: "账房", glyph: "账", priceCny: 30,
      badge: "百寿堂开账后解锁", theme: "gold",
      tagline: "账要自己算，路要自己走。",
      desc: "百寿堂开账后解锁，赠仙玉、灵石与功德。",
      contents: { xianYu: 300, stones: 500, spirit: 20 },
      requires: { flag: "baishouOpen" }, once: true, sort: 73
    }
  ];

  const products = [].concat(cards, recharge, exchange, gifts, realmPacks, shopPacks, cultivationPacks);
  products.forEach((product) => {
    product.category = product.kind === "card" ? "cards" : product.kind === "recharge" ? "recharge" : product.kind === "exchange" ? "jade" : (product.group === "realm" || product.group === "shop" || product.group === "cultivation" ? "upgrade" : "story");
  });

  DATA.monetization = {
    currency: {
      id: "xian_yu", name: "仙玉", glyph: "玉",
      desc: "仙市通行的充值货币。可在仙市购买卡权益、充值档位与礼包；不直接替代灵石。"
    },
    paymentMode: "simulation",
    tabs: [
      { id: "cards", name: "卡权益" },
      { id: "recharge", name: "充值" },
      { id: "jade", name: "仙玉铺" },
      { id: "upgrade", name: "升级礼包" },
      { id: "story", name: "剧情礼包" }
    ],
    cards,
    recharge,
    gifts,
    products,
    productById: products.reduce((map, product) => { map[product.id] = product; return map; }, {})
  };
})(typeof window !== "undefined" ? window : globalThis);
