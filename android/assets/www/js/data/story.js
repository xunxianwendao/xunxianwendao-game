/* =========================================================
   万灵当铺 · 原著向序章与卷一剧情
   百章本的卷一「青石镇的雨」压缩为可玩的十四夜主线。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.intro = {
    title: "死人的当票",
    glyph: "當",
    paragraphs: [
      "青石镇的雨下了七天。",
      "第八天夜里，万灵当铺的门被推开了。你抬起头，看见一个炼气九层的男人，把一只湿淋淋的手拍在柜台上。",
      "「当十年寿元。换三十块灵石，急用。」",
      "你是沈砚，万灵当铺青石镇分号的掌柜。师父沈望山三年前死在乱葬岗，只留给你一间铺子、一把旧算盘、一枚铜牌，和三千因果点的债。",
      "柜台上的灯还亮着。你伸出右手食指，在桌面上敲了三下。"
    ],
    signature: "—— 青石镇 · 子时三刻"
  };

  DATA.tutorial = [
    {
      glyph: "规",
      title: "当铺三规矩",
      text: "店内不可动武；有主之物方可当；契约必偿。有主、自愿、明码，缺一条，这笔当就不干净。"
    },
    {
      glyph: "鉴",
      title: "鉴价瞳",
      text: "每开一次，折一日寿元。能看见当物的来处、契约与价签；看不准的当，先开眼，再决定收不收。"
    },
    {
      glyph: "票",
      title: "当票与疑当",
      text: "活当到期前要发催赎帖；发了帖、到期仍不赎，才转死当。没发帖只能顺延，不能自己撕票。发现假契或赃物，可以冻结为疑当。"
    },
    {
      glyph: "微",
      title: "苏见微",
      text: "三百年前封进棺材的天剑之体。剑心每开一层，能斩更高境界，也会忘掉更多东西。她出不了铺子十丈。"
    }
  ];

  DATA.storyBeats = [
    {
      id: "beat_coffin", day: 2, once: true, title: "开棺",
      glyph: "棺", portrait: "su_jianwei",
      paragraphs: [
        "第二夜，雨没有停。一顶黑轿停在铺子门口，四个轿夫脚上裤腿上没有一丝水痕。",
        "总号收当人丁九推开门，把一张泛黄当票放在柜台上：「总号收当。苏见微，活当三百年，今日到期。」",
        "他说，你师父三年前来赎过这笔当。拿自己的脸做抵押，换了三天。三天之后他没来，所以那张脸，现在归总号。",
        "黑木棺被抬进铺子。七道铁链，七重封印。你伸手在桌面上敲了三下，代价是一日寿元。棺中少女睁开眼，第一句话是：「我的剑呢？」",
        "她叫苏见微。她记得剑、火，和一个叫沈望山的人。丁九给了你三天。三天之后，总号会来清账。"
      ],
      effects: {
        spirit: 6,
        cultivation: 40,
        item: ["su_jianwei_piao", "bi_han_zhu"],
        companion: "su_jianwei",
        flag: {
          suJianweiAwake: true,
          coffinOpened: true,
          zonghaoDebt: true
        }
      }
    },
    {
      id: "beat_chen", day: 3, once: true, title: "陈阿婆的十年",
      glyph: "豆", portrait: "chen_apo",
      paragraphs: [
        "第三夜，小石头抱着豁口瓦罐站在门外，浑身湿透。他说奶奶已经睡了三天，怎么叫都叫不醒。",
        "陈阿婆在镇东卖了半辈子豆腐。七天前还能挑担，现在脸灰得像灶膛里的冷灰。",
        "你想起孙虎说的「三天后一批大货」，也想起百寿堂。青石镇的人管这叫勾魂，可你知道，寿元被抽走的人，看起来就是这样。",
        "老白在算盘里拨了三下：「百寿堂一个月收寿元三百日，上缴云氏两百一十。你要救她，就去查那本账。」"
      ],
      effects: {
        spirit: 3,
        reputation: 2,
        spawnCustomer: { id: "xiao_shitou" },
        flag: { chenCase: true, baishouOpen: true }
      }
    },
    {
      id: "beat_laozhou", day: 4, once: true, title: "账是假的",
      glyph: "账", portrait: "lao_bai",
      paragraphs: [
        "第四夜，一个瘸腿老人在雨里敲了三下门，把油布包放在门口就走。",
        "老周是百寿堂的账房。他的妹妹十年前也「睡死」在寿元账里。",
        "油布包里是四本账。前三本是假账，第四本夹层里，写着青石镇四十七个活人的名字，以及一句「寿元去向：云氏长生丹房」。",
        "老白说，百寿堂是云氏的白手套。赵德贵收了十二年寿元，自己的那份也被吞了六成。这笔账，能翻。"
      ],
      effects: {
        item: "bai_shou_zhang_ben",
        spirit: 4,
        reputation: 2,
        spawnCustomer: { id: "lao_zhou" },
        flag: { baishouOpen: true, baishouAccount: true }
      }
    },
    {
      id: "beat_yunshuo", day: 5, once: true, title: "云氏三叔",
      glyph: "云", portrait: "ding_jiu",
      paragraphs: [
        "第五夜，百寿堂的账在镇口当众退了。四十七个名字，一笔一笔销，陈阿婆的十年寿元化作一道青光，落回镇东。",
        "云氏的人就是这时候到的。八个背剑修士，两个账房，一个穿青袍的老者。",
        "老者叫云朔，云氏二房执事，筑基中期。他拿出一张总号清账令，说沈掌柜私收阴当，坏了五域行会的规矩。",
        "丁九没走。他站在人群后面，翻开账册：「持假令者，削三年寿元，罚没随身财物。云执事，你自己签，还是我替你签？」",
        "云朔撕了清账令，认了三年寿元。临走时留下一张帖子：「三日后，云州万宝会预选。我押一个名额，赌你不敢来。赌注，就是这间铺子。」",
        "他把苏见微也算进了赌注。你说明白。当铺的门开着，云州的账，也该收了。"
      ],
      effects: {
        spirit: 5,
        reputation: 3,
        item: ["yun_shi_qing_tie", "qing_zhang_ling"],
        flag: { yunshuoMet: true, duanhunOpen: true, yunshiDebt: true, baishouSettled: true }
      }
    },
    {
      id: "beat_depart", day: 6, once: true, title: "去云州",
      glyph: "路", portrait: "shen_yan",
      paragraphs: [
        "第六夜，青石镇下了今年的第一场雪。你把门槛扫干净，在门上贴了一张红纸：「东主远行，本铺照常收当。」",
        "老白把算盘塞进你怀里。苏见微站在门口，手腕上的金线只够她走出十丈，可她还是想跟着。",
        "「我的剑，在云州。」她说，「我感觉得到。」",
        "你回头看了一眼那间破铺子。师父留下的账，云氏的债，苏见微的剑，还有陈阿婆没退完的寿元，都在这条路上了。",
        "「那就去云州收账。」"
      ],
      effects: {
        stones: 80,
        spirit: 6,
        reputation: 3,
        item: ["yun_shi_tong_qian"],
        flag: { yunzhou: true, duanhunOpen: true, volumeOneReady: true },
        spawnCustomer: { id: "yun_ting", itemId: "yun_wen_yu" }
      }
    },
    {
      id: "beat_wanbao", day: 8, once: true, title: "万宝会",
      glyph: "宝", portrait: "shen_yan",
      paragraphs: [
        "第八夜，云州的灯比青石镇多。万宝楼前立着一块石碑：当票为凭，明码标价。",
        "云霆在万宝会边门等你。他说，万宝会预选比三样：眼界、胆量、手段。前两关你或许能过，第三关是当铺对赌，赌命。",
        "苏见微在人群里抬头，望向黑塔方向。她说，塔底有很碎的剑鸣，像很多人在喊她。",
        "万宝会的九层库房，冬至才开一层。你还有时间。"
      ],
      effects: {
        spirit: 5,
        reputation: 3,
        cultivation: 40,
        flag: { wanbaoOpen: true, wanbaoPass: true }
      }
    },
    {
      id: "beat_master", day: 10, once: true, title: "师父的当票",
      glyph: "山", portrait: "shen_yan",
      paragraphs: [
        "第十夜，你在云州小院的灯下，看见一张旧当票。",
        "当品：沈望山。典当人：沈望山。债主：沈砚。赎期：三年前。",
        "柜台后面站着一个没有脸的人。他穿着旧长衫，背有点驼，左手搭在膝盖上。你认得他站着的姿势。",
        "「别来救我，去把账平了。」他说，「你娘在总号第七层。她的名字，叫苏问。」",
        "灯灭了一半。你把当票收进怀里，第一次觉得三千因果点不算多。"
      ],
      effects: {
        spirit: 8,
        cultivation: 80,
        reputation: 5,
        flag: { masterTruth: true, suWenKnown: true, jianzhongOpen: true }
      }
    },
    {
      id: "beat_volume_end", day: 14, once: true, title: "卷一 · 青石镇的雨",
      glyph: "雨", portrait: "shen_yan",
      paragraphs: [
        "第十四夜，云州的雪停了。",
        "你回头算这十四夜的账：孙虎的十年寿元没当成，陈阿婆醒了，百寿堂的账摊在阳光下，云朔输了一局，苏见微的剑心开了一层。",
        "老白在算盘上拨出最后一颗珠子：「还差得远。一千上品灵石的赎金，三千因果点的债，还有总号第七层。」",
        "苏见微站在门口，手里握着半截竹条。她看着云州的方向，说：「我的剑，还在更远的地方。」",
        "你吹灭灯，把门关上。明天还要开门。"
      ],
      effects: {
        stones: 120,
        spirit: 10,
        cultivation: 100,
        reputation: 5,
        item: ["wanling_zong_zhang", "yi_zhang_lian"],
        flag: { volumeOneEnd: true, wanbaoOpen: true }
      }
    }
  ];

  DATA.firstDayHints = [
    "先看孙虎那张续命契，再决定收不收。",
    "鉴价瞳折一日寿元，但看不清的当，比这一日贵。",
    "不急着赚，先让铺子活过今晚。"
  ];
})(typeof window !== "undefined" ? window : globalThis);
