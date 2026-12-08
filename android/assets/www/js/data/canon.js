/* =========================================================
   万灵当铺 · 原著设定卷宗
   依据《万灵当铺_重制版_全本_001-100章》提炼。
   这里放人物、势力、地点、三规矩、百章卷目与关系；
   具体玩法数据在 items/customers/events/story，百章细目在 chapters.js。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.canon = {
    title: "万灵当铺",
    subtitle: "青石镇 · 子时",
    tagline: "有主之物方可当，契约必偿。",
    source: "《万灵当铺》百章本",
    player: {
      name: "沈砚",
      age: 21,
      title: "万灵当铺青石镇分号掌柜",
      realm: "炼气三层",
      gift: "鉴价瞳",
      master: "沈望山",
      mother: "苏问",
      father: "沈望川",
      debt: "三千因果点"
    },
    rules: [
      {
        id: "no_fight",
        no: "一",
        name: "店内不可动武",
        text: "踏进铺界动手，等于当众撕自己的票。撕票的人，要遭天道反噬。"
      },
      {
        id: "owned",
        no: "二",
        name: "有主之物方可当",
        text: "寿元、气运、记忆，都得问清来处。有主、自愿、明码，缺一条，这笔当就不干净。"
      },
      {
        id: "pay",
        no: "三",
        name: "契约必偿",
        text: "当票是天道的契。活当可赎，死当入库；没催赎的回执，就不能转死当。"
      }
    ],
    terms: [
      { id: "jian_jia_tong", name: "鉴价瞳", text: "看当物的来处、契约、价签。每开一次，折一日寿元。" },
      { id: "pu_jie", name: "铺界", text: "铜印所在，规矩所在。境界压制之内，铺界内不可动武。" },
      { id: "yi_dang", name: "疑当", text: "当票有诈、账目不清，当铺有权冻结。一次三日，掌柜活着就能续冻。" },
      { id: "cui_shu", name: "催赎帖", text: "活当到期，收当铺须提前三日发帖；无回执，不得转死当。" },
      { id: "si_dang", name: "死当", text: "过了赎期又无回执的当物，入死当库。可转当、抵当，也可继续等赎。" },
      { id: "zhuan_dang", name: "转当", text: "把一笔当转到另一本账上。账走人走，契约不散。" },
      { id: "xiao_zhang", name: "销账", text: "把坏账、假账、死账一笔一笔销掉。销一笔，就还一个人。" }
    ],
    characters: [
      {
        id: "shen_yan", name: "沈砚", glyph: "砚", role: "主角 · 万灵当铺青石镇分号掌柜",
        realm: "炼气三层", faction: "万灵当铺",
        bio: "二十一岁，师父沈望山死后独撑当铺三年。天生鉴价瞳，能看见当物的来处、契约与价签，代价是寿元。嘴上算账，心里记人。"
      },
      {
        id: "su_jianwei", name: "苏见微", glyph: "微", role: "女主 · 剑冢苏氏嫡女 · 天剑之体",
        realm: "剑心一层（封印七重）", faction: "剑冢苏家",
        bio: "七岁封入棺中，三百年后开棺。失忆，只记得剑、火，和一个叫沈望山的人。剑心每开一层，能斩更高境界，也会忘掉更多的人。"
      },
      {
        id: "lao_bai", name: "老白", glyph: "白", role: "旧算盘里的账灵 · 万灵当铺第一任账房",
        realm: "账灵", faction: "万灵当铺",
        bio: "三百年前死在账房，魂魄附在算盘上，算成了一把会说话的算盘。嘴上刻薄，账上从不含糊。后来化形，取名白守。"
      },
      {
        id: "shen_wangshan", name: "沈望山", glyph: "山", role: "沈砚的师父 · 守印人弟子",
        realm: "已死一半", faction: "万灵当铺 / 剑冢",
        bio: "三年前死在乱葬岗，脸与名字都当给了总号。留下铺子、算盘、一张三千因果点的债条和一句「账要自己算，路要自己走」。"
      },
      {
        id: "su_wen", name: "苏问", glyph: "问", role: "沈砚的母亲 · 苏家守印侍女 · 第一间分号掌柜",
        realm: "寿元将尽", faction: "剑冢苏家 / 万灵当铺",
        bio: "三百年前苏家灭门时带着剑意逃到青石镇，开了第一间分号。后来把自己当进总号第七层，成为那扇门。"
      },
      {
        id: "shen_wangchuan", name: "沈望川", glyph: "川", role: "沈砚的父亲 · 苏问之夫 · 无脸人",
        realm: "无脸 / 守印旧人", faction: "万灵当铺 / 剑冢苏家",
        bio: "守印时把脸和名字当给了总号第八层。三百年后再见儿子，第一句话是「你比你师父黑」。"
      },
      {
        id: "ding_jiu", name: "丁九", glyph: "九", role: "总号收当人",
        realm: "深不可测", faction: "万灵当铺总号",
        bio: "灰袍、灰眼、脸上没有血色。认章不认人，做事只按则例。第一次上门，是来收苏见微这笔三百年的死当。"
      },
      {
        id: "yun_ting", name: "云霆", glyph: "霆", role: "云氏大房嫡子 · 云氏少主",
        realm: "筑基初期", faction: "云州云氏",
        bio: "白衣玉佩，先谈买卖再谈交情。想借沈砚的刀压二房一头，也想拿沈砚当朋友。"
      },
      {
        id: "yun_shuo", name: "云朔", glyph: "朔", role: "云氏二房 · 执事",
        realm: "筑基中期", faction: "云州云氏",
        bio: "青袍老者，笑里藏刀。拿着总号的清账令来拆铺子，输了三年寿元，也还要再赌一局。"
      },
      {
        id: "zhao_de_gui", name: "赵德贵", glyph: "赵", role: "百寿堂东家 · 云氏白手套",
        realm: "凡人", faction: "百寿堂 / 云氏",
        bio: "替云氏收了十二年寿元，也替自己攒了一份家当。账本被翻出来以后，他才知道自己也是一笔待销的坏账。"
      },
      {
        id: "liu_san", name: "刘三", glyph: "刘", role: "黑虎帮帮主",
        realm: "炼气九层", faction: "黑虎帮",
        bio: "青石镇收寿元的跑腿头子，背后是云氏。半年前拿半身修为当了三百灵石，当票到期那天，被沈砚堵在赌坊里。"
      },
      {
        id: "chen_apo", name: "陈阿婆", glyph: "陈", role: "青石镇卖豆腐的老人",
        realm: "凡人", faction: "青石镇",
        bio: "七十三岁，不识字，被一坛米换走了十年阳寿。孙子小石头抱着豁口瓦罐，在雨里敲开了当铺的门。"
      },
      {
        id: "xiao_shitou", name: "小石头", glyph: "石", role: "陈阿婆的孙子",
        realm: "凡人", faction: "青石镇",
        bio: "十岁。奶奶说他命硬，像块石头。沈砚吃了他家三年的豆腐脑。"
      },
      {
        id: "lao_zhou", name: "老周", glyph: "周", role: "百寿堂瘸腿账房",
        realm: "凡人", faction: "百寿堂",
        bio: "妹妹十年前也「睡死」在百寿堂的寿元账里。他送来假账，也送来了真账的下落。"
      },
      {
        id: "liu_sanniang", name: "柳三娘", glyph: "柳", role: "云州万宝会 · 旧事知情人",
        realm: "筑基", faction: "云州 / 万宝会",
        bio: "在云州小院里等沈砚的人。知道万宝会九层库房的门什么时候开，也知道沈望山当年欠了谁。"
      },
      {
        id: "gu_qingluo", name: "顾青萝", glyph: "青", role: "天机阁 · 情报与医术",
        realm: "筑基初期", faction: "天机阁",
        bio: "从天机阁跑出来，一身男装，脸上抹灰。她说苏见微的剑心撑不过两个月，也知道怎么替她续命。"
      },
      {
        id: "liu_wusuan", name: "柳无算", glyph: "算", role: "天机阁阁主",
        realm: "深不可测", faction: "天机阁",
        bio: "算了三百年别人的账，最后算到自己头上。他给沈砚让过路，也拿苏问的消息做过筹码。"
      },
      {
        id: "bai_qi", name: "白七", glyph: "七", role: "白记后人 · 断魂坡向导",
        realm: "炼气九层", faction: "白记 / 断魂坡",
        bio: "白记三百年卖过很多人，也救过很多人。他赶一辆破车，车辙里全是断魂坡的雪。"
      },
      {
        id: "zhao_jiu", name: "赵九", glyph: "九", role: "总号死当库第一层掌库",
        realm: "筑基", faction: "万灵当铺总号",
        bio: "三百年来第一个没被总号换掉的掌库。守着一排排黑罐子，也守着自己没还完的账。"
      },
      {
        id: "su_shoubei", name: "苏守碑", glyph: "碑", role: "剑冢守碑人",
        realm: "凡人", faction: "剑冢苏家",
        bio: "苏家的旧仆，三百年守着剑冢的碑。他没有名字，直到沈砚替他写了一个。"
      },
      {
        id: "su_nian", name: "苏念", glyph: "念", role: "沈砚与苏见微之子 · 下一代小掌柜",
        realm: "少年", faction: "万灵当铺 / 苏家",
        bio: "十一岁学算盘，十二岁收当。苏家的当票三百年没写过苏字，直到他重新拿起笔。"
      }
    ],
    factions: [
      { id: "wanling", name: "万灵当铺", desc: "八百年前从第一间分号开出去，五域皆有分号。铺子收当，也收人心。" },
      { id: "zonghao", name: "万灵当铺总号", desc: "中州黑塔，死当库九层。八百年的总账压在这里，也压着苏问、沈望山和沈砚的旧账。" },
      { id: "yunshi", name: "云州云氏", desc: "云州三大当铺世家之一，大房云霆，二房云朔。明面收当，暗地做寿元生意。" },
      { id: "wanbao", name: "万宝会", desc: "云州的鉴宝行会，黑塔九层库房，八百年死当。会长张怀把自己也当了进去。" },
      { id: "tianji", name: "天机阁", desc: "卖消息，也卖命。柳无算与顾青萝一老一少，替五域算尽旧账。" },
      { id: "jianzhong", name: "剑冢苏家", desc: "三千剑心，一个守印人。三百年前灭门，只剩苏见微、苏问、苏守碑和一坡无字碑。" },
      { id: "tiandao", name: "天道当铺", desc: "不归五域管，只认当票与账。白衣验账使每次出现，都意味着一笔大账到期。" },
      { id: "tianwai", name: "天外总号", desc: "以人养账，八千年九亿人当。大掌柜是一本没有名字的账。" },
      { id: "zhangzu", name: "账祖 / 无", desc: "天外第一笔账，没有当品，也没有债主。它靠一笔「无」活到今天。" }
    ],
    locations: [
      { id: "qingshi", name: "青石镇", desc: "雨下七天的小镇。万灵当铺开在镇东，门口有一盏长明灯。" },
      { id: "baishou", name: "百寿堂", desc: "镇上唯一的药铺，卖灵草，也卖寿元。账本地窖里藏着四十七笔活人的账。" },
      { id: "heihu", name: "黑虎帮赌坊", desc: "镇西破庙里的赌坊，收寿元、收保护费，也收别人的命。" },
      { id: "duanhun", name: "断魂坡", desc: "青石镇去云州的必经之路。三十年前是一间驿站，如今埋着三百一十七户断魂坡的人。" },
      { id: "yunzhou", name: "云州城", desc: "城门比青石镇还宽。云氏、万宝会、万宝楼和五域当铺行会都在这儿。" },
      { id: "wanbao_tower", name: "万宝会黑塔", desc: "九层库房，八百年死当。第九层只在冬至开，进去的人得跪着进。" },
      { id: "zhongzhou", name: "中州城", desc: "五域正中，总号的死当库在中州黑塔底下。苏问在第七层。" },
      { id: "jianzhong_old", name: "剑冢旧地", desc: "云州以北三百里，一座山烧成了坡。坡上三万块碑，一盏灯也没有。" },
      { id: "jiuchongtian", name: "九重天", desc: "问账门、问命门，天道的库房。沈砚在这里替九亿人当收账。" },
      { id: "tianwai", name: "天外", desc: "城墙用当票糊成，城里住着四亿人当。天外总号的账山，八千年没人清过。" }
    ],
    volumes: [
      {
        id: "vol1", title: "卷一 · 青石镇的雨", chapters: "第1—10章",
        summary: "孙虎的死当、苏见微开棺、陈阿婆的十年、百寿堂退账、云氏赌局、出发云州。",
        beats: ["死人的当票", "开棺", "黑虎帮的规矩", "借命", "疑当", "云氏少主", "退账", "云氏三叔", "鉴宝预选", "出发云州"]
      },
      {
        id: "vol2", title: "卷二 · 云州万宝会", chapters: "第11—25章",
        summary: "断魂坡旧账、云州城、万宝会九层库房、剑骸、冬至、师父的当票、总号开张。",
        beats: ["断魂坡", "云州城", "万宝会报名", "鉴宝大会", "九层库房", "塔底剑骸", "冬至前夜", "洗寿暗账", "师父的当票", "苏见微的剑"]
      },
      {
        id: "vol3", title: "卷三 · 中州死当库", chapters: "第26—46章",
        summary: "中州路上、天机阁、总号死当库、断魂坡三百一十七户、苏问线索、总号之争。",
        beats: ["中州路上", "天机阁", "死当库外", "第一层", "第五层", "总账", "天道当铺", "五域分号"]
      },
      {
        id: "vol4", title: "卷四 · 剑心与天道", chapters: "第47—75章",
        summary: "剑冢旧地、剑池、剑心七层、苏家团圆、第八层、天道验账、九重天问账、问命、雪停成亲。",
        beats: ["剑冢旧地", "剑池", "剑心第五层", "救母", "第八层", "天道验账", "九重天", "雪停了"]
      },
      {
        id: "vol5", title: "卷五 · 天外账清", chapters: "第76—100章",
        summary: "天外当票、以人养账、账山、苏不还、百年之约、账祖与无、万灵当铺重新开门。",
        beats: ["天外当票", "天外第一铺", "以人养账", "清账", "新当铺", "小掌柜", "苏不还", "账祖", "最后一战", "账清"]
      }
    ],
    relationships: [
      { from: "shen_yan", to: "su_jianwei", label: "道侣 · 债主与当品", note: "三百年前苏家把她当进万宝会，三百年后沈砚拿着一张未收息的当票把她赎出来。后来成亲，生子苏念。" },
      { from: "shen_yan", to: "shen_wangshan", label: "师徒", note: "沈望山在乱葬岗捡回沈砚，教他算账、认当票、守规矩，然后把自己的名字和脸当给了总号。" },
      { from: "shen_yan", to: "su_wen", label: "母子", note: "苏问把刚出生的沈砚当给沈砚自己，用一张空当票救了他的命，自己进了总号第七层。" },
      { from: "shen_yan", to: "shen_wangchuan", label: "父子", note: "沈望川守印时失了脸，三百年后再见儿子，第一句话是「你比你师父黑」。" },
      { from: "shen_yan", to: "lao_bai", label: "掌柜与账房", note: "老白是万灵当铺第一任账房，死在账房，魂附算盘，守了三百年，等一个能把账算清的人。" },
      { from: "shen_yan", to: "ding_jiu", label: "掌柜与总号收当人", note: "丁九来收苏见微的死当，沈砚用则例第十二条拦了他三天；后来两人互相留过账，也留过命。" },
      { from: "shen_yan", to: "yun_ting", label: "生意对手 → 盟友", note: "云霆先想拿沈砚当刀压二房，后来把自己也押进了这间铺子。两人互相利用，也互相成全。" },
      { from: "shen_yan", to: "su_nian", label: "父子", note: "苏念十一岁学算盘，十二岁收当；万灵当铺的下一个掌柜。" },
      { from: "su_jianwei", to: "su_wen", label: "苏家嫡女与守印侍女", note: "苏问是苏家守印侍女，不是苏家血脉；她替苏家守印，也替苏家背了三百年的账。" },
      { from: "su_jianwei", to: "su_shoubei", label: "苏家嫡女与守碑人", note: "苏守碑守了三百年无字碑，直到苏见微回来，碑上才重新有了苏家的名字。" },
      { from: "su_jianwei", to: "su_nian", label: "母子", note: "苏念出生后，苏见微的剑心第一次没有继续往上开。她说，总算有一层，是为人留的。" },
      { from: "su_wen", to: "shen_wangshan", label: "师姐弟", note: "苏问是沈望山的师姐。三百年前苏家灭门，师父带着苏问逃到青石镇，后来才有这间分号。" },
      { from: "su_wen", to: "shen_wangchuan", label: "夫妻", note: "一个守印，一个守铺；一个进了总号第七层，一个成了无脸人。三百年后，才在同一张桌子上吃饭。" },
      { from: "yun_ting", to: "yun_shuo", label: "叔侄 · 大房与二房", note: "云霆要云氏的未来，云朔要云氏的现在；一个拿铺子下注，一个拿总号清账令拆铺。" },
      { from: "yun_ting", to: "yunshi", label: "云氏大房少主", note: "云氏开号靠收当起家，暗地做寿元买卖；云霆想把这笔脏账从自己这一代切掉。" },
      { from: "yun_shuo", to: "yunshi", label: "云氏二房执事", note: "云朔替总号做事，也替自己攒寿元。他输给沈砚后，仍不肯认这笔账。" },
      { from: "zhao_de_gui", to: "yunshi", label: "白手套", note: "赵德贵替云氏收了十二年寿元，自己的那份也被吞了六成；账翻出来时，他才知道自己也是坏账。" },
      { from: "liu_san", to: "yunshi", label: "黑虎帮下线", note: "刘三在青石镇收寿元，按三成交总号、七成自吞；云氏一倒，他第一个被拿来抵账。" },
      { from: "liu_sanniang", to: "wanbao", label: "万宝会旧事知情人", note: "柳三娘知道九层库房什么时候开，也知道沈望山当年在云州欠了谁。" },
      { from: "gu_qingluo", to: "liu_wusuan", label: "天机阁", note: "顾青萝从天机阁跑出来，柳无算没有追；他算了三百年别人的账，只在这个晚辈身上算错了一次。" },
      { from: "bai_qi", to: "jianzhong", label: "白记后人", note: "白记三百年前替断魂坡卖过三百一十七户人，白七是最后一个还在还账的白家人。" },
      { from: "ding_jiu", to: "zonghao", label: "总号收当人", note: "丁九没有寿元，也不认人；他只认当票、则例和总号的金印。" },
      { from: "lao_bai", to: "wanling", label: "第一任账房", note: "老白守了三百年的账房。他化形后取名白守——白守账房，守了三百年。" }
    ],
    chapterCount: 100,
    oldBaiHints: [
      "看不准的当，别急着收。先开鉴价瞳，看清来处、契、价签。",
      "有主、自愿、明码。三条缺一条，这笔当就不干净。",
      "铺界立起来，规矩才立起来。境界不够，就先别跟人动手。",
      "活当到期要发催赎帖。没回执就转死当，那是自己撕自己的票。",
      "三千因果点的债，急不来。先让铺子活下去，再谈还债。",
      "苏姑娘出不了十丈。她要出手，得先让她站在铺界里。",
      "死当不是废纸。解契销账，也是一笔进项。",
      "账要自己算，路要自己走。这是你师父说的，不是我说的。"
    ],
    volumeOneGoal: "在云州万宝会前凑出一千上品灵石，替苏见微赎身，同时查清师父留下的三千因果点旧账。"
  };

  DATA.getCharacter = function (id) {
    return DATA.canon.characters.find((person) => person.id === id) || null;
  };

  DATA.getCharacterLabel = function (id) {
    const person = DATA.getCharacter(id);
    if (person) return person.name;
    const faction = DATA.canon.factions.find((item) => item.id === id);
    return faction ? faction.name : id;
  };

  DATA.getCharacterRelations = function (id) {
    return DATA.canon.relationships.filter((rel) => rel.from === id || rel.to === id).map((rel) => {
      const otherId = rel.from === id ? rel.to : rel.from;
      return {
        otherId,
        otherName: DATA.getCharacterLabel(otherId),
        other: DATA.getCharacter(otherId),
        label: rel.label,
        note: rel.note
      };
    });
  };

  /* 老白会根据局面挑一句话 */
  DATA.getOldBaiLine = function (state) {
    if (!state) return DATA.canon.oldBaiHints[0];
    const p = state.player;
    const s = state;
    if (s.actions <= 0) return "时辰到了，落锁。账明天再算，人先睡。";
    if (s.flags && s.flags.debtCleared) return "账清了。可铺子还得开，人也还得吃饭。";
    if (s.inventory.some((i) => i.status === "pawned" && i.pawn && i.pawn.dueDay - s.day <= 1)) return "柜上有当票要到期了。催赎帖发了没有？没有回执，别转死当。";
    if (s.inventory.some((i) => i.status === "pawned")) return "活当在柜，钱在别人手里。你急，客人未必急。";
    if (!s.flags || !s.flags.suJianweiAwake) return "黑虎帮的刘三，后面是云氏；云氏后面，是总号。你一个炼气三层，先把规矩握稳。";
    if (p.lifespan < 30 * 365) return "你最近开鉴价瞳开得太勤了。寿元也是本钱。";
    if (p.stones < 30) return "没灵石的时候，先卖死当，别动活当。";
    if (p.spirit >= 10 && (s.shop.upgrades.incense || 0) === 0) return "功德够修缮铜印了。铺界厚一分，说话硬一分。";
    return "当铺的人，不该有心。可你师父说，没心的人算不清账。";
  };
})(typeof window !== "undefined" ? window : globalThis);
