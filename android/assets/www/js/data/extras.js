/* =========================================================
   寻仙问道 · 邮件 / 灵宠 / 灵器
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.extras = {
    mails: [
      {
        id: "opening_gift",
        sender: "万灵当铺 · 账房",
        subject: "新掌柜开张礼",
        body: "师父留下的旧账已经入库。柜上备了三十灵石、五点功德，权当开张的灯油钱。",
        time: "第一夜",
        reward: { stones: 30, spirit: 5 }
      },
      {
        id: "repair_subsidy",
        sender: "青石镇 · 木匠铺",
        subject: "檐角修缮补贴",
        body: "你铺子的西檐漏雨，镇上凑了一点修缮钱。收下吧，别让账本受潮。",
        time: "第一夜",
        reward: { stones: 20, spirit: 2 }
      },
      {
        id: "volume_one",
        sender: "沈望山",
        subject: "卷一 · 旧灯",
        body: "灯要有人添油，账要有人来算。等你把青石镇的雨看完，再往云州去。",
        time: "待卷一结束",
        reward: { stones: 50, spirit: 10 }
      }
    ],
    pets: [
      { id: "deng_mao", name: "灯猫", glyph: "猫", desc: "总在灯下打盹。它眯眼时，你能看见客人身上多出来的一点光。", bonus: "鉴价成功 +1% / 级" },
      { id: "zhi_he", name: "纸鹤", glyph: "鹤", desc: "老白用旧当票折的。夜里会替你飞过青石镇的屋脊。", bonus: "夜巡收益 +1% / 级" },
      { id: "mo_hu", name: "墨狐", glyph: "狐", desc: "从一幅没有落款的旧画里钻出来，喜欢趴在算盘旁边。", bonus: "客人出价 +1% / 级" }
    ],
    artifacts: [
      { id: "tong_yin", name: "万灵铜印", glyph: "印", desc: "铺界的凭证。印落，账成。", stat: "trade", statName: "经商", max: 6, baseCost: 28 },
      { id: "suan_pan", name: "旧算盘", glyph: "算", desc: "老白留下的旧算盘，珠子被摸得发亮。", stat: "insight", statName: "眼力", max: 6, baseCost: 24 },
      { id: "zhen_zhi", name: "镇纸", glyph: "镇", desc: "压住当票，也压住不该翻的旧账。", stat: "luck", statName: "气运", max: 6, baseCost: 20 }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
