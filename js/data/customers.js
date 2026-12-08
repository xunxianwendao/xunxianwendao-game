/* =========================================================
   万灵当铺 · 原著向过客录
   case 字段是案件信息：来处、契、印、是否自愿、是否明码。
   只有 appraise 成功后才能看见 case 的细节。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.customers = [
    {
      id: "geng_fu", name: "更夫老韩", glyph: "更", title: "青石镇 · 打更人", mood: "疲",
      weight: 10, minDay: 1, minRep: 0, fakeChance: 0, unique: false,
      type: "pawn", ask: [0.25, 0.38], term: [3, 5], interest: 0.1,
      items: ["jiu_deng", "deng_you", "huang_fu"],
      bio: "在青石镇打了三十年更。雨夜里谁家灯亮着、谁家灯灭了，他都知道。",
      intros: [
        "更夫提着一盏破灯进门，梆子还挂在腰上。他先向柜台上的长明灯看了一眼。",
        "老韩的鞋底全是泥。他把一盏旧灯放在柜台上：「沈掌柜，这灯还能当几块灵石？」"
      ],
      pawnLine: "押三块灵石就行。明晚打更，我还得买灯油。",
      buyoutLine: "不押，卖断。你给个价，我凑合着用。",
      acceptLine: "行。等雨停了，我来赎。",
      declineLine: "不碍事，我再走两家。",
      haggledLine: "你连更夫的灯都压价，心真黑。"
    },
    {
      id: "yao_tong", name: "药童阿禾", glyph: "禾", title: "百寿堂 · 抓药的小童", mood: "怯",
      weight: 9, minDay: 2, minRep: 0, fakeChance: 0, unique: false,
      type: "pawn", ask: [0.34, 0.48], term: [3, 5], interest: 0.12,
      items: ["hui_chun_dan", "ning_shen_dan"],
      bio: "百寿堂抓药的小童，十三岁。他知道药柜第三间夜里不让人进。",
      intros: [
        "药童抱着一个纸包站在门口，鞋上沾着药渣。他不敢看你的眼睛。",
        "阿禾进门时先往后看了一眼，才把纸包放在柜台上：「沈掌柜，我、我当药。」"
      ],
      pawnLine: "这两颗丹是师父赏的。我想换点灵石，给我娘买米。",
      buyoutLine: "卖断。你别告诉我师父，行吗？",
      acceptLine: "谢谢沈掌柜。我娘的米有着落了。",
      declineLine: "没、没事。我再去别家问问。",
      haggledLine: "我、我不会算……你说多少就多少。"
    },
    {
      id: "shou_huo_ren", name: "猎户陈九", glyph: "猎", title: "落魂山 · 猎户", mood: "沉",
      weight: 8, minDay: 2, minRep: 0, fakeChance: 0, unique: false,
      type: "pawn", ask: [0.3, 0.44], term: [4, 6], interest: 0.14,
      items: ["chai_dao", "huang_zhi", "jiu_tong_jing"],
      bio: "在落魂山打猎为生。黑虎帮封山以后，他连兔子都打不着。",
      intros: [
        "猎户把一张沾着泥的狼皮搭在门边，自己只进来半步：「沈掌柜，收东西吗？」",
        "陈九肩上背着一张空弓。他把一把旧柴刀放在柜台上，刀柄缠着布条。"
      ],
      pawnLine: "这把刀押几块灵石。山里的路我熟，以后有用得着的地方，喊我。",
      buyoutLine: "不押。卖断，我换点干粮。",
      acceptLine: "行。到期我来赎。",
      declineLine: "那我再去镇上问问。",
      haggledLine: "你这价，连一张狼皮都买不起。"
    },
    {
      id: "sun_hu", name: "孙虎", glyph: "虎", title: "黑虎帮跑腿 · 炼气九层", mood: "横",
      weight: 0, minDay: 1, minRep: 0, fakeChance: 0, unique: true,
      type: "pawn", ask: [0.48, 0.62], term: [3, 3], interest: 0.1,
      items: ["shi_nian_shou_yuan"],
      case: {
        kind: "life", title: "十年寿元",
        origin: "青石镇东头 · 陈阿婆",
        owner: "陈阿婆",
        voluntary: false,
        priceClear: true,
        seal: "百寿堂",
        contract: "续命契",
        verdict: "illegal",
        issue: "续命契上没有立契人。陈阿婆不识字，寿元是被骗走的。有主、自愿、明码，三条全不占。",
        merit: 6
      },
      bio: "黑虎帮刘三手下的跑腿，炼气九层。雨夜里拿着一张假续命契，要把陈阿婆的十年寿元当三十块灵石。",
      intros: [
        "雨声里夹着脚步声。一个瘦得像竹竿的男人推门进来，浑身滴水，眼白里全是血丝。",
        "来人把一只湿淋淋的手拍在柜台上，油灯跳了一下。他身后没有伞，也没有影子。"
      ],
      pawnLine: "当十年寿元。换三十块灵石，急用。",
      buyoutLine: "不押，死当。你开个价，我拿了就走。",
      acceptLine: "还是沈掌柜爽快。三日后我来赎。",
      declineLine: "行，沈砚。你等着。",
      haggledLine: "你一个炼气三层，也敢跟我讲价？……行，算你狠。"
    },
    {
      id: "mai_cai_da_niang", name: "卖菜大娘", glyph: "菜", title: "青石镇 · 菜市", mood: "愁",
      weight: 12, minDay: 1, minRep: 0, fakeChance: 0, unique: false,
      type: "pawn", ask: [0.26, 0.4], term: [3, 5], interest: 0.12,
      items: ["jiu_tong_jing", "que_kou_wan", "jiu_deng"],
      bio: "在青石镇菜市卖了半辈子菜。雨下七天，菜烂了七成，她把婆婆留下的旧铜镜抱来当。",
      intros: [
        "卖菜大娘把一只旧铜镜放在柜台上，镜面朝下，像怕照见自己。",
        "她进门先抖了抖蓑衣上的水，才从怀里摸出一面用旧布包着的铜镜。"
      ],
      pawnLine: "沈掌柜，这镜子是我婆婆留下的。押几日，等菜价涨了我来赎。",
      buyoutLine: "不押了。你给个价，我等着买米。",
      acceptLine: "那我过几日来赎。镜子你替我收好。",
      declineLine: "不碍事，我再去别家问问。",
      haggledLine: "你这孩子，算盘打得比老沈掌柜还精。"
    },
    {
      id: "tie_jiang_han", name: "打铁老汉", glyph: "铁", title: "青石镇 · 铁匠铺", mood: "直",
      weight: 11, minDay: 1, minRep: 0, fakeChance: 0, unique: false,
      type: "pawn", ask: [0.32, 0.46], term: [3, 6], interest: 0.14,
      items: ["chai_dao", "huang_zhi", "deng_you"],
      bio: "青石镇铁匠，打了一辈子柴刀。沈砚柜台底下那把，就是他打的。",
      intros: [
        "铁匠把一把新打的柴刀拍在柜台上，刀身上的热气还没散。",
        "打铁老汉进门时带着一股炭火味，雨水落在他肩上，滋滋作响。"
      ],
      pawnLine: "新打的柴刀，押几块灵石。铺子里的灯该添油了。",
      buyoutLine: "不押，卖断。这刀我用不上，你留着防身。",
      acceptLine: "行。到期我来赎，赎不回来你就留着砍柴。",
      declineLine: "那我把刀带回去。镇上总有人要。",
      haggledLine: "哼，你这价，铁都比它贵。"
    },
    {
      id: "xiao_shitou", name: "小石头", glyph: "石", title: "陈阿婆的孙子", mood: "哭",
      weight: 0, minDay: 2, minRep: 0, fakeChance: 0, unique: true,
      type: "pawn", ask: [0.18, 0.25], term: [3, 5], interest: 0.05,
      items: ["chen_po_zhuo"],
      bio: "十岁，陈阿婆的孙子。奶奶被抽了寿元，他抱着旧镯子来当铺，想换一碗米。",
      intros: [
        "门被推开一条缝，一个浑身湿透的孩子探进头来。他怀里抱着一只豁口瓦罐，脸冻得发白。",
        "门外是雨。小石头站在门槛外，不敢进来，只把一只旧镯子举过头顶。"
      ],
      pawnLine: "沈掌柜，我奶奶叫不醒了。这镯子能押多少？我换一碗米。",
      buyoutLine: "不押。镯子给你，你救救我奶奶。",
      acceptLine: "谢谢沈掌柜。我奶奶说，当铺的人心黑，可你的灯亮。",
      declineLine: "……那我再去求求百寿堂。",
      haggledLine: "我、我不会算。你说多少就多少。"
    },
    {
      id: "lao_zhou", name: "老周", glyph: "周", title: "百寿堂瘸腿账房", mood: "惧",
      weight: 0, minDay: 3, minRep: 0, fakeChance: 0, unique: true,
      type: "pawn", ask: [0.12, 0.2], term: [2, 3], interest: 0.05,
      items: ["xu_ming_qi"],
      case: {
        kind: "contract", title: "一张续命契",
        origin: "百寿堂",
        owner: "陈阿婆",
        voluntary: false,
        priceClear: false,
        seal: "百寿堂",
        contract: "续命契",
        verdict: "illegal",
        issue: "契上没有立契人的名字，只有陈阿婆的画押。这不是当物，是罪证。",
        merit: 5
      },
      bio: "百寿堂的瘸腿账房。妹妹十年前也「睡死」在寿元账里。他送来假账，也送来了真账的下落。",
      intros: [
        "一个瘸腿老人抱着油布包站在雨里，脸上有一道从耳根划到下巴的旧疤。",
        "老周进门时先往身后看了一眼，才把油布包放到柜台上，像放下一块烫手的炭。"
      ],
      pawnLine: "掌柜的，送账。东家让我送来的，都是假账。",
      buyoutLine: "这契押给你，不要钱。你查完，就知道该不该惹他。",
      acceptLine: "真账在药库第三间的地窖里。你小心。",
      declineLine: "也罢。我这条腿，走不了多远。",
      haggledLine: "我这条命不值钱，这张纸值。"
    },
    {
      id: "zhao_de_gui", name: "赵德贵", glyph: "贵", title: "百寿堂东家", mood: "虚",
      weight: 4, minDay: 4, minRep: 5, fakeChance: 0.1, unique: true,
      type: "either", ask: [0.62, 0.74], term: [4, 6], interest: 0.2,
      items: ["chang_sheng_dan", "hui_chun_dan"],
      case: {
        kind: "pill", title: "长生丹",
        origin: "百寿堂 · 长生丹房",
        owner: "百寿堂",
        voluntary: true,
        priceClear: true,
        seal: "百寿堂",
        contract: "丹药契",
        verdict: "suspect",
        issue: "丹是真的，寿元来路不干净。账上写的是四十七个青石镇凡人，其中十一人已经销户。",
        merit: 4
      },
      bio: "百寿堂东家，替云氏收了十二年寿元。笑起来一团和气，账上全是死人的名字。",
      intros: [
        "赵德贵进门时先看了一圈铺子，目光在铜牌上停了一息，才笑着拱手。",
        "他身后跟着四个打手，却没让他们进门，只自己跨过门槛，满脸堆笑。"
      ],
      pawnLine: "沈掌柜，做笔买卖。这颗丹押在你这儿，换五百灵石。",
      buyoutLine: "卖断。价钱好说，只要沈掌柜肯收。",
      acceptLine: "沈掌柜是明白人。百寿堂的账，以后好商量。",
      declineLine: "不收？那沈掌柜可要想清楚，百寿堂背后是谁。",
      haggledLine: "你这一刀砍得比云氏还狠。……行，我认。"
    },
    {
      id: "liu_san", name: "刘三", glyph: "三", title: "黑虎帮帮主 · 炼气九层", mood: "狠",
      weight: 0, minDay: 4, minRep: 3, fakeChance: 0, unique: true,
      type: "pawn", ask: [0.28, 0.38], term: [3, 5], interest: 0.12,
      items: ["ban_shen_xiu_wei"],
      case: {
        kind: "cultivation", title: "半身修为",
        origin: "黑虎帮",
        owner: "刘三",
        voluntary: true,
        priceClear: false,
        seal: "黑虎帮",
        contract: "修为当票",
        verdict: "suspect",
        issue: "当票上盖的是黑虎帮的印，赎当人却写刘三。帮里的账，帮里还，这笔当到底算谁的？",
        merit: 3
      },
      bio: "黑虎帮帮主，青石镇收寿元的头目。半年前拿半身修为当三百灵石，今天到期，却不想认账。",
      intros: [
        "刘三带着七八个打手堵在门口，自己却不进来，只把一张当票扔在门槛上。",
        "赌坊里的灯灭了。刘三走进来时，身后跟着一串铜钱响。"
      ],
      pawnLine: "沈掌柜，半身修为，再当三百灵石。宽限几日。",
      buyoutLine: "不押，死当。你开个价，别给脸不要脸。",
      acceptLine: "好。三天后我来赎。",
      declineLine: "你等着。云氏的人明天就到。",
      haggledLine: "你一个炼气三层，敢跟我谈价？"
    },
    {
      id: "yun_san_guanjia", name: "云三管家", glyph: "云", title: "云氏外院管家", mood: "冷",
      weight: 0, minDay: 4, minRep: 2, fakeChance: 0, unique: true,
      type: "buyout", ask: [0.7, 0.8], term: [3, 5], interest: 0.18,
      items: ["yun_wen_yu"],
      bio: "云氏外院管家，替云霆送帖子的人。说话客气，眼睛里没有客气。",
      intros: [
        "一辆云纹马车停在门口。管家捧着烫金帖子进来，鞋底没有沾一滴雨。",
        "云三管家站在门槛外，先把帖子递进来，自己才跨过门槛。"
      ],
      pawnLine: "我家少主请沈掌柜过府一叙。这枚玉佩，是定金。",
      buyoutLine: "玉佩留下，帖子留下。沈掌柜自己看着办。",
      acceptLine: "沈掌柜收了玉佩，就是应了云氏的约。",
      declineLine: "沈掌柜。云氏的门，不是谁都进得去的。",
      haggledLine: "沈掌柜，云氏的东西，不兴讲价。"
    },
    {
      id: "yun_ting", name: "云霆", glyph: "霆", title: "云氏大房嫡子 · 筑基初期", mood: "笑",
      weight: 3, minDay: 6, minRep: 8, fakeChance: 0, unique: false,
      type: "buyout", ask: [0.55, 0.68], term: [3, 5], interest: 0.18,
      items: ["yun_wen_yu", "bi_chen_zhu"],
      bio: "云氏少主，白衣玉佩，先谈买卖再谈交情。二房要沈砚的铺子，大房要沈砚这把刀。",
      intros: [
        "云霆进门时，身后只跟了两个账房。他先向柜台上的铜牌看了一眼，才笑着坐下。",
        "白衣年轻人把一枚云纹玉佩放在柜台上，像放下一枚棋子。"
      ],
      pawnLine: "沈掌柜，开个价。我买一句话，不买人。",
      buyoutLine: "这枚玉佩，换你三天后到云州。",
      acceptLine: "沈掌柜是生意人。三天后，云州见。",
      declineLine: "不卖？那我只好等沈掌柜改主意。",
      haggledLine: "你比我像个生意人。"
    },
    {
      id: "liu_sanniang", name: "柳三娘", glyph: "柳", title: "云州旧事 · 万宝会知情人", mood: "静",
      weight: 3, minDay: 8, minRep: 12, fakeChance: 0, unique: false,
      type: "either", ask: [0.48, 0.6], term: [4, 6], interest: 0.16,
      items: ["bi_chen_zhu", "jin_yin_hun_deng", "jian_hai"],
      bio: "在云州小院里等沈砚的人。知道万宝会九层库房的门什么时候开，也知道沈望山当年欠了谁。",
      intros: [
        "女人坐在枣树下，手里拨着一串旧铜钱。她没抬头，只说了一句：「沈掌柜，来晚了。」",
        "柳三娘进门时，院子里没有风。她把一盏青纸灯笼放在柜台上。"
      ],
      pawnLine: "这灯押在你这儿。等云州的雪化了，我来取。",
      buyoutLine: "不押。你收着，算我买你一句话。",
      acceptLine: "沈掌柜，万宝会的门，冬至开。你只有一次机会。",
      declineLine: "不急。你迟早会来问我。",
      haggledLine: "你这算盘，打得比云氏还精。"
    },
    {
      id: "gu_qingluo", name: "顾青萝", glyph: "青", title: "天机阁 · 情报与医术", mood: "急",
      weight: 2, minDay: 10, minRep: 15, fakeChance: 0.02, unique: false,
      type: "either", ask: [0.45, 0.58], term: [3, 5], interest: 0.18,
      items: ["yi_duan_ji_yi", "hui_chun_dan"],
      bio: "天机阁的人，一身男装，脸上抹灰。她说苏见微的剑心撑不过两个月，也知道怎么替她续命。",
      intros: [
        "一个「少年」从墙头翻下来，落地时没站稳，先骂了一句，才拍拍衣摆进门。",
        "顾青萝把一枚天机阁的木牌放在柜台上，又很快收回去：「这个不能当，我只是给你看看。」"
      ],
      pawnLine: "这张图押给你。换三十灵石，我要去中州。",
      buyoutLine: "不押。图给你，命也给你一半。",
      acceptLine: "沈掌柜，你这间铺子，比天机阁有意思。",
      declineLine: "小气。那我找别家。",
      haggledLine: "你这个人，连救命钱也要赚。"
    },
    {
      id: "bai_qi", name: "白七", glyph: "七", title: "白记后人 · 断魂坡向导", mood: "倦",
      weight: 2, minDay: 12, minRep: 18, fakeChance: 0, unique: false,
      type: "pawn", ask: [0.35, 0.48], term: [4, 6], interest: 0.14,
      items: ["jin_yin_hun_deng", "jiu_tong_jing", "huang_fu"],
      bio: "白记三百年卖过很多人，也救过很多人。他赶一辆破车，车辙里全是断魂坡的雪。",
      intros: [
        "白七把斗笠挂在门外，进门时带进一身雪。他先看了看铺子里的灯，才开口。",
        "破车停在门口，白七蹲在门槛上，手里转着一枚缺角铜钱。"
      ],
      pawnLine: "这灯押在你这儿，换几块灵石。我要去中州。",
      buyoutLine: "不押。你收着，给苏姑娘照路。",
      acceptLine: "沈掌柜，中州的路不好走。你要是去，记得找我。",
      declineLine: "那我先走。断魂坡的雪，不等人。",
      haggledLine: "行，你这价，够我买半车炭。"
    },
    {
      id: "ding_jiu", name: "丁九", glyph: "九", title: "总号收当人", mood: "灰",
      weight: 0, minDay: 2, minRep: 0, fakeChance: 0, unique: true, storyOnly: true,
      type: "pawn", ask: [0.1, 0.12], term: [3, 3], interest: 0.01,
      items: ["su_jianwei_piao"],
      bio: "总号收当人，灰袍灰眼，脸上没有血色。认章不认人，来收苏见微那笔三百年的死当。",
      intros: [
        "黑轿停在门口。四个轿夫没有影子，丁九从轿里下来，灰袍上没有一滴雨。",
        "他没有敲门，门自己开了。丁九把一张泛黄当票推过柜台。"
      ],
      pawnLine: "总号收当。苏见微，活当三百年，今日到期。",
      buyoutLine: "不收当金。我来清账。",
      acceptLine: "沈掌柜，三天后我再来。",
      declineLine: "你师父当年，也说三天。",
      haggledLine: "总号的账，不讲价。"
    }
  ];

  DATA.customerById = Object.fromEntries(DATA.customers.map((c) => [c.id, c]));
})(typeof window !== "undefined" ? window : globalThis);
