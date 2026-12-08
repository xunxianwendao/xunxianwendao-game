/* =========================================================
   万灵当铺 · 原著向基础配置
   卷一「青石镇的雨」可玩框架
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.version = 2;
  DATA.saveKey = "wanling_dangpu_canon_v2";
  DATA.title = "万灵当铺";
  DATA.subtitle = "青石镇 · 子时";

  /* 品阶 */
  DATA.rarities = [
    { id: 0, name: "凡品", color: "#958a79", sellFactor: 1.00 },
    { id: 1, name: "灵品", color: "#5f8b79", sellFactor: 1.04 },
    { id: 2, name: "玄品", color: "#5d7fa8", sellFactor: 1.08 },
    { id: 3, name: "地品", color: "#8d6eae", sellFactor: 1.13 },
    { id: 4, name: "天品", color: "#b58a42", sellFactor: 1.18 },
    { id: 5, name: "仙品", color: "#ad4a43", sellFactor: 1.25 }
  ];
  DATA.rarityById = Object.fromEntries(DATA.rarities.map((r) => [r.id, r]));

  /* 物类：新增「命当」 */
  DATA.categories = [
    { id: "spirit", name: "灵物", glyph: "灵" },
    { id: "fate", name: "命当", glyph: "命" },
    { id: "artifact", name: "法器", glyph: "器" },
    { id: "contract", name: "契书", glyph: "契" },
    { id: "material", name: "材料", glyph: "材" },
    { id: "pill", name: "丹药", glyph: "丹" },
    { id: "misc", name: "杂物", glyph: "杂" }
  ];
  DATA.categoryById = Object.fromEntries(DATA.categories.map((c) => [c.id, c]));

  /* 夜象：青石镇多雨，云州多雾 */
  DATA.weathers = [
    { id: "yu", name: "雨", line: "青石镇的雨还没停，檐下积了一线水。", customer: 0, income: 2, rare: 0.03, note: "鉴价 +4%" },
    { id: "yin", name: "阴", line: "云压得很低，门外的灯照不出三步。", customer: 0, income: 1, rare: 0, note: "如常" },
    { id: "wu", name: "雾", line: "雾从镇口漫进来，来客不辨面目。", customer: -1, income: 0, rare: 0.10, note: "稀有客 +10%" },
    { id: "qing", name: "晴", line: "雨停了，月亮从云缝里露出来。", customer: 1, income: 3, rare: 0.02, note: "客似云来" },
    { id: "xue", name: "雪", line: "雪落在青石板上，很轻，很冷。", customer: 0, income: 1, rare: 0.05, note: "打坐 +10%" },
    { id: "lei", name: "雷雨", line: "雷声从断魂坡滚过来，灯焰晃了晃。", customer: -1, income: 0, rare: 0.15, note: "稀有客 +15%" }
  ];

  /* 境界：原著前十卷主要落在炼气、筑基与剑心 */
  DATA.realms = [
    { name: "炼气三层", sub: "雨夜开铺", glyph: "炼", need: 120, hp: 60, mp: 30, atk: 8, def: 3, insight: 0, luck: 0, trade: 0, lifespan: 0, desc: "铺子撑了三年，你也只坐稳炼气三层。可青石镇的人都知道，万灵当铺的规矩比修为硬。" },
    { name: "炼气六层", sub: "气行小周天", glyph: "气", need: 240, hp: 78, mp: 40, atk: 11, def: 4, insight: 1, luck: 0, trade: 0, lifespan: 1, desc: "气息绵长了些，至少能多熬几个收阴当的夜。" },
    { name: "炼气九层", sub: "灵台初明", glyph: "九", need: 400, hp: 100, mp: 52, atk: 14, def: 6, insight: 1, luck: 1, trade: 1, lifespan: 2, desc: "一个炼气九层的修士本该活过百岁。你开始看得懂更多价签。" },
    { name: "炼气大圆满", sub: "只差一步", glyph: "圆", need: 620, hp: 125, mp: 66, atk: 18, def: 8, insight: 2, luck: 1, trade: 1, lifespan: 3, desc: "气道圆满，差一座道基。青石镇已经装不下你的账。" },
    { name: "筑基初期", sub: "道基始成", glyph: "基", need: 900, hp: 180, mp: 95, atk: 26, def: 12, insight: 3, luck: 2, trade: 2, lifespan: 5, desc: "道基落成，寿元与灵识一同增长。云霆这样的少主，也只是筑基初期。" },
    { name: "筑基中期", sub: "可破铺界", glyph: "中", need: 1250, hp: 230, mp: 125, atk: 34, def: 16, insight: 4, luck: 2, trade: 3, lifespan: 6, desc: "云朔的修为，就是筑基中期。铺界在他面前只拦得住人，拦不住令。" },
    { name: "筑基后期", sub: "一剑之隔", glyph: "后", need: 1700, hp: 290, mp: 160, atk: 44, def: 21, insight: 5, luck: 3, trade: 4, lifespan: 8, desc: "筑基后期，已经能请动宗门客卿。云州当铺行会开始正眼看你。" },
    { name: "筑基大圆满", sub: "此卷尽头", glyph: "满", need: null, hp: 380, mp: 210, atk: 56, def: 27, insight: 6, luck: 4, trade: 5, lifespan: 12, desc: "再往上，已不是卷一该写的境界。先把手里的账清完。" }
  ];

  /* 铺面：内部 id 沿用第一版，显示改为原著向 */
  DATA.upgrades = [
    {
      id: "facade", name: "檐下灯", glyph: "灯", max: 3,
      desc: "门口那盏长明灯，亮一分，就多一个客人愿意推门。",
      effect: "每日多接待一位客人，行动上限 +1。",
      base: { stones: 80, spirit: 2 }, growth: 1.8
    },
    {
      id: "appraisal", name: "鉴价瞳", glyph: "鉴", max: 3,
      desc: "眼力也是铺子的一部分。看得越清，收得越准。",
      effect: "鉴价成功率 +12%，更容易看穿假契。",
      base: { stones: 70, spirit: 2 }, growth: 1.8
    },
    {
      id: "ledger", name: "旧算盘", glyph: "算", max: 3,
      desc: "老白的算盘，拨得越快，账上的水分越少。",
      effect: "售价 +5%，每日流水 +5，压价更易得手。",
      base: { stones: 60, spirit: 2 }, growth: 1.8
    },
    {
      id: "incense", name: "铜印铺界", glyph: "印", max: 3,
      desc: "铜印擦亮一分，铺界就厚一分。规矩立得住，客人才肯信。",
      effect: "每日功德 +1，解契所得功德 +8%。",
      base: { stones: 90, spirit: 3 }, growth: 1.8
    },
    {
      id: "library", name: "则例库", glyph: "例", max: 3,
      desc: "万灵当铺分号则例，八百年来的规矩都在这几架旧册里。",
      effect: "打坐修为 +4，突破成功率 +2%。",
      base: { stones: 100, spirit: 4 }, growth: 1.8
    }
  ];

  /* 本事 / 法门 */
  DATA.techniques = [
    {
      id: "jian_jia_tong", name: "鉴价瞳", glyph: "鉴", realmReq: 0,
      starting: true, cost: null,
      desc: "沈砚天生的眼力。凝神看物，能看见当物的来处、契约与价签。每开一次，折一日寿元。",
      passive: { insight: 1, appraise: 0.05 },
      passiveText: "悟性 +1，鉴价成功率 +5%；始终可开鉴价瞳。"
    },
    {
      id: "suan_pan", name: "算盘心法", glyph: "算", realmReq: 0,
      cost: { stones: 50, spirit: 5 },
      desc: "老白教你的东西。算账先算人，算人先算心。",
      passive: { trade: 2, meditation: 2, sell: 0.04 },
      passiveText: "商道 +2，打坐修为 +2，售价 +4%。"
    },
    {
      id: "pu_jie", name: "铺界", glyph: "界", realmReq: 1,
      cost: { stones: 90, spirit: 8 },
      desc: "铜印所在，规矩所在。铺界之内，不可动武。",
      passive: { def: 4, maxHp: 20, luck: 1 },
      passiveText: "防御 +4，气血上限 +20，气运 +1。"
    },
    {
      id: "cui_shu_tie", name: "催赎帖", glyph: "帖", realmReq: 2,
      cost: { stones: 120, spirit: 10 },
      desc: "活当到期，收当铺须提前三日发帖。没回执，不得转死当。",
      passive: { sell: 0.08, trade: 1, luck: 1 },
      passiveText: "售价 +8%，商道 +1，气运 +1。"
    },
    {
      id: "wen_jian", name: "问剑", glyph: "剑", realmReq: 1,
      requiresFlag: "suJianweiAwake",
      cost: { stones: 100, spirit: 12 },
      desc: "苏见微的剑，十丈之内。她只出一剑，不保证不疼。",
      active: { type: "damage", power: 2.4, mp: 10 },
      passiveText: "斗法：问剑一击，造成 2.4 倍攻击伤害，耗灵力 10。需苏见微同行。"
    },
    {
      id: "zhuan_dang", name: "转当术", glyph: "转", realmReq: 3,
      cost: { stones: 150, spirit: 15 },
      desc: "当品可以抵当，也可以转当。把一笔账转到另一本账上，契约不散。",
      active: { type: "damage", power: 1.5, mp: 9, steal: 25 },
      passive: { trade: 2, sell: 0.06 },
      passiveText: "商道 +2，售价 +6%；斗法：掠取灵石。"
    },
    {
      id: "tian_dao", name: "天道借账", glyph: "道", realmReq: 5,
      cost: { stones: 300, spirit: 30 },
      desc: "向天道借一笔账，晚一点还。沈望山当年没敢教完的最后一页。",
      passive: { purify: 0.25, spiritGain: 1, insight: 2 },
      passiveText: "悟性 +2，解契收益 +25%，功德 +1。"
    }
  ];
  DATA.techniqueById = Object.fromEntries(DATA.techniques.map((t) => [t.id, t]));

  /* 对手 */
  DATA.enemies = [
    {
      id: "hei_hu_shou", name: "黑虎帮打手", glyph: "虎", sub: "青石镇 · 收保护费的",
      hp: 52, atk: 8, def: 1,
      reward: { stones: 16, cultivation: 12, spirit: 1 },
      drops: [{ id: "huang_fu", chance: 0.3 }],
      intro: "两条汉子从雨里逼过来，袖口里露出黑虎帮的铜钱串。"
    },
    {
      id: "bai_shou_hu_yuan", name: "百寿堂护院", glyph: "药", sub: "百寿堂药库 · 看门的",
      hp: 82, atk: 11, def: 2,
      reward: { stones: 28, cultivation: 18, spirit: 1 },
      drops: [{ id: "hui_chun_dan", chance: 0.25 }],
      intro: "药库门口的人把药杵一横，挡在灯下。"
    },
    {
      id: "yun_shi_jian_xiu", name: "云氏背剑修士", glyph: "云", sub: "云州云氏 · 背剑客",
      hp: 165, atk: 20, def: 6,
      reward: { stones: 65, cultivation: 36, spirit: 2 },
      drops: [{ id: "yun_wen_yu", chance: 0.16 }],
      intro: "八个背剑修士同时拔剑，剑光照亮了半条街。"
    },
    {
      id: "zhang_kui", name: "账傀", glyph: "傀", sub: "万宝会死当库 · 怨气凝成",
      hp: 245, atk: 24, def: 8,
      reward: { stones: 100, cultivation: 52, spirit: 4 },
      drops: [{ id: "yi_duan_ji_yi", chance: 0.2 }],
      intro: "一页页旧当票从黑暗里立起来，拼成一个人形。它没有脸，只有账。"
    },
    {
      id: "qing_shi", name: "总号清层使", glyph: "使", sub: "中州总号 · 清层",
      hp: 360, atk: 32, def: 14,
      reward: { stones: 180, cultivation: 84, spirit: 6 },
      drops: [{ id: "qing_zhang_ling", chance: 0.12 }],
      intro: "黑袍人把清账令按在柜台上：「总号清层，闲人退避。」"
    },
    {
      id: "tian_wai_bing", name: "天外账兵", glyph: "兵", sub: "天外总号 · 账山",
      hp: 600, atk: 48, def: 22,
      reward: { stones: 300, cultivation: 130, spirit: 10 },
      drops: [{ id: "tian_wai_dang_piao", chance: 0.1 }],
      intro: "账山上的纸页翻动，一队没有脸的账兵从字缝里走出来。"
    }
  ];
  DATA.enemyById = Object.fromEntries(DATA.enemies.map((e) => [e.id, e]));

  /* 手记目标 */
  DATA.objectives = [
    {
      id: "first_guest", title: "第一夜", desc: "请第一位客人入内。",
      check: (s) => s.stats.customersServed >= 1,
      reward: { stones: 12, spirit: 1 }
    },
    {
      id: "rule_lesson", title: "规矩第一课", desc: "识破或冻结一笔不合规矩的当。",
      check: (s) => (s.stats.casesFrozen || 0) >= 1 || Boolean((s.flags || {}).sawIllegalCase),
      reward: { stones: 20, spirit: 2 }
    },
    {
      id: "coffin", title: "开棺", desc: "苏见微醒来。",
      check: (s) => Boolean((s.flags || {}).suJianweiAwake),
      reward: { stones: 25, spirit: 3, cultivation: 20 }
    },
    {
      id: "chen_saved", title: "十年寿元", desc: "救回陈阿婆的寿元。",
      check: (s) => Boolean((s.flags || {}).chenSaved),
      reward: { stones: 40, spirit: 4 }
    },
    {
      id: "baishou", title: "退账", desc: "让百寿堂当众退账。",
      check: (s) => Boolean((s.flags || {}).baishouSettled),
      reward: { stones: 60, spirit: 5, cultivation: 30 }
    },
    {
      id: "heihu", title: "黑虎帮的规矩", desc: "收下黑虎帮欠当铺的那笔账。",
      check: (s) => Boolean((s.flags || {}).heihuSettled),
      reward: { stones: 50, spirit: 4 }
    },
    {
      id: "appraise3", title: "鉴价如神", desc: "成功开鉴价瞳 3 次。",
      check: (s) => s.stats.appraiseSuccess >= 3,
      reward: { stones: 30, spirit: 3 }
    },
    {
      id: "first_death", title: "第一笔死当", desc: "遇到一笔到期未赎的死当。",
      check: (s) => s.stats.forfeited >= 1,
      reward: { stones: 30, spirit: 3 }
    },
    {
      id: "to_yunzhou", title: "去云州", desc: "踏上去云州的路。",
      check: (s) => Boolean((s.flags || {}).yunzhou),
      reward: { stones: 80, spirit: 6, cultivation: 60 }
    },
    {
      id: "five_unbind", title: "解契五件", desc: "解开五件旧物或当票上的契。",
      check: (s) => s.stats.itemsPurified >= 5,
      reward: { stones: 100, spirit: 8, cultivation: 80 }
    }
  ];

  /* 日期只做氛围：青石镇，雨夜，子时 */
  DATA.date = {
    monthNames: ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月"],
    dayNames: ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"],
    seasons: ["孟春", "仲春", "季春", "孟夏", "仲夏", "季夏", "孟秋", "仲秋", "季秋", "孟冬", "仲冬", "季冬"],
    festivals: { "3-3": "上巳", "7-15": "中元", "8-15": "中秋", "12-23": "小年" },
    startMonth: 3,
    startDayOfMonth: 7,
    daysPerMonth: 30
  };

  /* 帮助：原著向 */
  DATA.help = [
    {
      title: "一、当铺规矩",
      text: "万灵当铺只认三条：<strong>店内不可动武；有主之物方可当；契约必偿。</strong>客人的当物可以是寿元、气运、记忆、灵根，也可以是一件旧物。有主、自愿、明码，缺一条，这笔当就不干净。"
    },
    {
      title: "二、鉴价瞳",
      text: "每开一次鉴价瞳，<strong>折一日寿元</strong>。它能看见当物的来处、契约与价签；成功后有概率看穿假契与赃物。看不准的当，可以先开眼，再决定收不收。"
    },
    {
      title: "三、当票与疑当",
      text: "活当可赎；到期前要发催赎帖，发了帖仍不赎，才转死当。没发帖只能顺延，不能自己撕票。若发现当票有诈、账目不清，可以<strong>冻结为疑当</strong>，一次三日。冻结不收当金，但会积功德、结善缘。"
    },
    {
      title: "四、铺界",
      text: "铜印所在，规矩所在。铺界之内，客人不可动武；境界高过铺界的人，可以强行破界。<strong>店内冲突、夜巡斗法</strong>都会受铺界影响。"
    },
    {
      title: "五、苏见微与老白",
      text: "苏见微是三百年前封进棺材的天剑之体，剑心每开一层，就能斩更高境界，也会忘掉更多东西。老白是旧算盘里的账灵，会在你算错账时多嘴。"
    },
    {
      title: "六、因果债与存档",
      text: "师父留下三千因果点的债。收当、解契、夜巡、还账，都会慢慢改变这间铺子的命数。每次行动自动存档，可在「手记」中导出备份。"
    },
    {
      title: "七、仙市与卡权益",
      text: "仙市用<strong>仙玉</strong>购买周卡、月卡、终身卡和升级礼包；仙玉是充值货币，灵石仍是铺子流水。周卡/月卡/终身卡每日可领一次奖励，礼包按境界、铺界或剧情节点解锁。当前为本地模拟支付；正式上线时须接平台支付并由服务端校验订单。"
    }
  ];

  DATA.startingItems = ["tong_pai", "jiu_suanpan", "chai_dao", "ze_li"];
  DATA.startingStones = 30;
  DATA.startingDebt = 3000;
  DATA.startingLifespanDays = 80 * 365;
  DATA.appraiseCostDays = 1;
  DATA.baseActions = 4;
  DATA.baseGuests = 3;

  /* 第一卷开场固定客序 */
  DATA.openingQueue = ["sun_hu", "mai_cai_da_niang", "tie_jiang_han"];
})(typeof window !== "undefined" ? window : globalThis);
