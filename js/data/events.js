/* =========================================================
   万灵当铺 · 原著向夜巡舆图与事件
   卷一区域：青石镇、黑虎帮赌坊、百寿堂药库、断魂坡
   后续卷二至卷五区域保留占位，按剧情 flag 解锁。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.areas = [
    {
      id: "qingshi", name: "青石镇", glyph: "镇", danger: 1,
      sub: "雨巷与长明灯",
      desc: "青石镇的雨下了七天。镇东当铺的灯还亮着，镇西的黑虎帮在收寿元，镇中的百寿堂在卖药，也卖命。",
      unlock: { realm: 0 }, unlockText: "",
      weather: "雨声很大，能盖住很多不该听见的动静。"
    },
    {
      id: "heihu", name: "黑虎帮赌坊", glyph: "赌", danger: 2,
      sub: "镇西破庙 · 刘三的地盘",
      desc: "破庙改的赌坊，赌钱，也赌寿元。半年前刘三把自己的半身修为当在万灵当铺，今天到期。",
      unlock: { reputation: 2, day: 3 }, unlockText: "声望 2 · 第 3 夜",
      weather: "赌坊里没有雨，只有骰子和铜钱的声音。"
    },
    {
      id: "baishou", name: "百寿堂药库", glyph: "药", danger: 2,
      sub: "药柜第三间 · 地窖",
      desc: "百寿堂后院的三间药库，第三间地窖里锁着四十七个青石镇人的寿元账。",
      unlock: { flag: "baishouOpen" }, unlockText: "陈阿婆案之后",
      weather: "药味压不住血腥味。"
    },
    {
      id: "duanhun", name: "断魂坡", glyph: "坡", danger: 3,
      sub: "青石镇去云州的路",
      desc: "三十年前这里是一间驿站，如今是一片坡。坡上埋着三百一十七户断魂坡的人，也埋着云氏当年那批大货。",
      unlock: { flag: "duanhunOpen" }, unlockText: "云氏上门之后",
      weather: "雪落在断魂坡，没有声音。"
    },
    {
      id: "yunzhou", name: "云州城", glyph: "州", danger: 3,
      sub: "云氏与万宝会",
      desc: "城门比青石镇还宽。云氏、万宝会、万宝楼和五域当铺行会都在这儿，云氏的账也在这儿。",
      unlock: { flag: "yunzhou" }, unlockText: "离开青石镇",
      weather: "云州的灯比青石镇多，影子也比青石镇多。"
    },
    {
      id: "wanbao_tower", name: "万宝会黑塔", glyph: "塔", danger: 4,
      sub: "九层死当库",
      desc: "八百年死当，九层库房。第九层只在冬至开，进门的人得跪着进。",
      unlock: { flag: "wanbaoOpen" }, unlockText: "万宝会开塔",
      weather: "塔里没有风，只有旧当票在响。"
    },
    {
      id: "jianzhong", name: "剑冢旧地", glyph: "冢", danger: 4,
      sub: "苏家祖地 · 三万盏灯",
      desc: "云州以北三百里，一座山烧成了坡。坡上三万块碑，守碑人守了三百年。",
      unlock: { flag: "jianzhongOpen" }, unlockText: "剑冢来信",
      weather: "剑冢的雪，比青石镇大。"
    },
    {
      id: "tianwai", name: "天外账山", glyph: "外", danger: 5,
      sub: "八千年九亿人当",
      desc: "城墙用当票糊成，城里住着人当。账山在城中央，一本账压一本账，看不见顶。",
      unlock: { flag: "tianwaiOpen" }, unlockText: "天外当票",
      weather: "天外的雪，落在账页上，不化。"
    }
  ];
  DATA.areaById = Object.fromEntries(DATA.areas.map((a) => [a.id, a]));

  DATA.events = [
    /* ---------------- 青石镇 ---------------- */
    {
      id: "qingshi_chen", area: "qingshi", title: "陈阿婆家的灯", sigil: "陈",
      weight: 9, once: false, minRealm: 0,
      text: [
        "镇东头，陈阿婆家的灯还亮着。小石头蹲在门槛上，怀里抱着一只豁口瓦罐。",
        "屋里的人已经睡了三天，怎么叫都叫不醒。镇上的人说，她是被勾了魂。"
      ],
      choices: [
        {
          label: "用鉴价瞳看她的命灯", hint: "折一日寿元，看寿元去了哪儿",
          check: { stat: "insight", base: 0.45, per: 0.03 },
          success: {
            text: "你看见陈阿婆的命灯只剩豆大一点，灯芯上缠着一根百寿堂的红线。你顺着红线摸到水缸底下，找到一张没有立契人的续命契。",
            effects: { item: "xu_ming_qi", flag: { chenClue: true, chenSaved: true }, spirit: 2, reputation: 1 }
          },
          fail: {
            text: "你只看见一团灰气，命灯的位置被什么东西挡住了。小石头问你奶奶还有没有救，你说有，可你自己也不确定。",
            effects: { hp: -8, spirit: 1 }
          }
        },
        {
          label: "先去找百寿堂的账", hint: "没有凭据，救不了人",
          result: {
            text: "你把小石头送回屋里，转身往百寿堂去。雨很大，药铺的灯在雨里像一只闭不上的眼。",
            effects: { flag: { chenClue: true }, cultivation: 12 }
          }
        }
      ]
    },
    {
      id: "qingshi_hei_hu", area: "qingshi", title: "黑虎帮收保护费", sigil: "虎",
      weight: 10, once: false, minRealm: 0,
      text: [
        "五个汉子堵在当铺门口，领头的是个光头，脖子上挂着一串铜钱。",
        "「沈掌柜，收保护费。这个月三十块下品灵石。」"
      ],
      choices: [
        {
          label: "翻铜牌，按规矩办", hint: "铺界之内，先削他们三成修为",
          check: { stat: "trade", base: 0.48, per: 0.03 },
          success: {
            text: "你把铜牌翻了个面。金光铺开，五个汉子像被人抽了骨头，一个接一个弯下腰。你没有取他们的命，只留下他们吞掉的那部分寿元，折算成灵石。",
            effects: { stones: 24, spirit: 2, reputation: 1, flag: { heihuClash: true } }
          },
          fail: {
            text: "铜牌亮了，可光头身后那个人也亮了刀。铺界压得住人，压不住刀。你被逼退三步，袖口裂了一道口子。",
            effects: { hp: -14, stones: -8 }
          }
        },
        {
          label: "先交十块灵石", hint: "破财免灾，等他们下次再来",
          result: {
            text: "你数了十块灵石放进光头手里。他掂了掂，嫌少，却看见柜台上的铜牌，没敢再说话。",
            effects: { stones: -10, flag: { heihuClash: true }, cultivation: 6 }
          }
        },
        {
          label: "让苏见微出手", hint: "十丈之内，她的剑比账快",
          require: { flag: "suJianweiAwake" },
          battle: "hei_hu_shou",
          result: { text: "苏见微从后屋走出来，手里拿着一根扫帚条。", effects: {} }
        }
      ]
    },
    {
      id: "qingshi_zhou", area: "qingshi", title: "老周的油布包", sigil: "周",
      weight: 7, once: true, minRealm: 0,
      text: [
        "一个瘸腿老人在雨里敲了三下门，把一只油布包放在门口，转身就走。",
        "油布包里面是四本账。前三本是假账，第四本夹层里，藏着四十七个名字。"
      ],
      choices: [
        {
          label: "翻开第四本", hint: "看名字，也看谁签的字",
          check: { stat: "insight", base: 0.5, per: 0.025 },
          success: {
            text: "四十七个名字，十一个已经销户。最后一页写着：寿元去向，云氏长生丹房。签字的人是赵德贵，用印的是百寿堂。",
            effects: { item: "bai_shou_zhang_ben", flag: { baishouOpen: true }, spirit: 4, reputation: 2 }
          },
          fail: {
            text: "账页上的字被水浸花了，你只认出「百寿堂」和「云氏」两个印。老周已经走远，雨里只剩一串深浅不一的脚印。",
            effects: { flag: { baishouOpen: true }, cultivation: 15 }
          }
        },
        {
          label: "先追老周", hint: "送账的人比账本身更急",
          result: {
            text: "你在雨里追了两条街才追上老周。他妹妹十年前也「睡死」在百寿堂的账里。他把真账的地窖位置告诉了你，然后一瘸一拐地走进雨里。",
            effects: { flag: { baishouOpen: true }, spirit: 3, reputation: 1, cultivation: 10 }
          }
        }
      ]
    },
    {
      id: "qingshi_du", area: "qingshi", title: "赌坊门口的三枚铜钱", sigil: "赌",
      weight: 6, once: false, minRealm: 0,
      text: [
        "你路过镇西破庙，门口蹲着三个赌徒。他们赌的不是钱，是明天还能不能醒过来。",
        "其中一个人抬头看见你，咧嘴笑了：「沈掌柜，收寿元吗？」"
      ],
      choices: [
        {
          label: "收他的三年寿元", hint: "看他的契，也看他的命",
          check: { stat: "insight", base: 0.4, per: 0.03 },
          success: {
            text: "你开了鉴价瞳。他的寿元来处清白，契也齐全，只是命灯已经薄得像纸。你按规矩收下三年寿元，给了他十五块灵石。",
            effects: { item: "san_nian_shou_yuan", stones: -15, spirit: 1 }
          },
          fail: {
            text: "你还没看清，赌徒已经抢过灵石跑了。你手里只剩一张画了押的空白契。",
            effects: { stones: -5, cultivation: 6 }
          }
        },
        {
          label: "劝他回去", hint: "当铺不是救人的地方",
          result: {
            text: "你把他扶起来，指了指当铺的方向：「要当，明天来挂号。今天先把命留住。」他愣了很久，最后蹲在雨里哭了。",
            effects: { spirit: 2, reputation: 1, cultivation: 8 }
          }
        }
      ]
    },

    /* ---------------- 黑虎帮 ---------------- */
    {
      id: "heihu_du", area: "heihu", title: "赌坊里的半身修为", sigil: "骰",
      weight: 9, once: false, minRealm: 0,
      text: [
        "赌坊中央摆着一张骰桌，桌上压着一张当票。刘三坐在最里面，脚边是七八个打手。",
        "「沈掌柜，来收账？」他笑，「你拿什么收？」"
      ],
      choices: [
        {
          label: "把铜牌按在桌上", hint: "铺界之内，他欠的账得认",
          check: { stat: "trade", base: 0.42, per: 0.035 },
          success: {
            text: "铜牌落下，骰子全停了。刘三看着当票上的黑虎帮印，脸上的横肉抖了一下。他没有还灵石，却把收上来的寿元账交了一半出来。",
            effects: { stones: 30, spirit: 3, reputation: 2, flag: { heihuSettled: true } }
          },
          fail: {
            text: "刘三把骰桌一掀。七八个打手围上来，你被推倒在门槛上，铜牌脱手滚进雨里。",
            effects: { hp: -20, stones: -10 }
          }
        },
        {
          label: "问他云氏的货", hint: "刘三知道三天后那批大货",
          check: { stat: "insight", base: 0.4, per: 0.03 },
          success: {
            text: "刘三被问住了。他压低声音说，三天后有一批寿元要运出镇，送到云州，共三千日。云氏的人明天到。",
            effects: { flag: { heihuSettled: true, bigCargo: true }, spirit: 3, reputation: 2, cultivation: 20 }
          },
          fail: {
            text: "刘三闭了嘴，只让人把你「送」出去。你在雨里站了一会儿，觉得这件事比一笔保护费大得多。",
            effects: { hp: -10, cultivation: 10 }
          }
        },
        {
          label: "让苏见微问剑", hint: "她不讲账，只讲十丈",
          require: { flag: "suJianweiAwake" },
          battle: "hei_hu_shou",
          result: { text: "苏见微把扫帚条横在门前，说了两个字：「问剑。」", effects: {} }
        }
      ]
    },
    {
      id: "heihu_zhang", area: "heihu", title: "半身修为当票", sigil: "票",
      weight: 6, once: true, minRealm: 0,
      text: [
        "赌坊后堂的墙上挂着一张当票，盖着黑虎帮的印，当品写着「半身修为」。",
        "当票背面有一行小字：逾期不赎，当品归当铺。"
      ],
      choices: [
        {
          label: "揭下当票", hint: "按规矩收账，削三成修为",
          result: {
            text: "你把当票揭下来，铜牌一翻。刘三身上的气息肉眼可见地矮了一截。你没有杀他，也没有废他，只取走了他吞掉的那三成。",
            effects: { item: "ban_shen_xiu_wei", spirit: 4, reputation: 2, flag: { heihuSettled: true } }
          }
        },
        {
          label: "把当票留给刘三", hint: "有些账，慢慢收更值钱",
          result: {
            text: "你把当票按回墙上：「七天之内，拿三百灵石来赎。过了七天，我再来取。」刘三看着你，第一次没有笑。",
            effects: { spirit: 2, cultivation: 15, flag: { heihuSettled: true } }
          }
        }
      ]
    },

    /* ---------------- 百寿堂 ---------------- */
    {
      id: "baishou_jia", area: "baishou", title: "药库假账", sigil: "账",
      weight: 9, once: false, minRealm: 0,
      text: [
        "百寿堂药库的第三间锁着，门缝里透出一股陈年药味。",
        "赵德贵站在门口，身后四个打手，脸上堆着笑：「沈掌柜，半夜闯药库，不合适吧？」"
      ],
      choices: [
        {
          label: "立临时收当点", hint: "铺界认牌不认人",
          check: { stat: "trade", base: 0.46, per: 0.03 },
          success: {
            text: "你把铜牌按在门槛上：「万灵当铺，临时收当点，立。」金光铺开，四个打手脚下一软。赵德贵退了一步，药库的门自己开了。",
            effects: { item: "dai_guan_qi", spirit: 3, reputation: 2, flag: { baishouOpen: true } }
          },
          fail: {
            text: "铜牌亮了一下，却被药库门上的禁制压住。赵德贵笑着让人把你「请」出去，门在你面前关上。",
            effects: { hp: -12, reputation: -1 }
          }
        },
        {
          label: "从后窗进", hint: "不立铺界，也不走正门",
          check: { stat: "luck", base: 0.4, per: 0.03 },
          success: {
            text: "你从后窗翻进药库，在第三间地窖夹层里找到四本账。赵德贵的人发现时，你已经抱着账本站在雨里。",
            effects: { item: "bai_shou_zhang_ben", flag: { baishouOpen: true }, spirit: 2 }
          },
          fail: {
            text: "后窗上挂着铃铛。你刚翻进去，四个打手就堵住了门。你从狗洞钻出来，账本没拿到，衣服却挂破了一半。",
            effects: { hp: -16, luck: -1 }
          }
        },
        {
          label: "动手", hint: "打进去，省得讲规矩",
          battle: "bai_shou_hu_yuan",
          result: { text: "你把手按在柴刀上。赵德贵退后一步，四个护院围了上来。", effects: {} }
        }
      ]
    },
    {
      id: "baishou_di", area: "baishou", title: "地窖里的四十七个名字", sigil: "窖",
      weight: 6, once: true, minRealm: 0,
      text: [
        "地窖很小，只有一张桌子，桌上摆着三本账。第四本藏在夹层里，封皮上没有字。",
        "翻开第一页，只有一行：「青石镇，四十七人，活。」"
      ],
      choices: [
        {
          label: "把账带回当铺", hint: "有了账，才能销账",
          result: {
            text: "你把四本账收进怀里。走出药库时，赵德贵没有拦。他站在雨里看着你，脸上的笑第一次有点撑不住。",
            effects: { item: "bai_shou_zhang_ben", spirit: 5, reputation: 2, flag: { baishouAccount: true } }
          }
        },
        {
          label: "先问赵德贵一句", hint: "账是死的，人是活的",
          check: { stat: "insight", base: 0.42, per: 0.03 },
          success: {
            text: "赵德贵沉默了很久，才说他替云氏收了十二年寿元，自己的那份也被吞了六成。你把账本合上：「退账，我保你一条命。」",
            effects: { item: "dai_guan_qi", spirit: 6, reputation: 3, flag: { baishouAccount: true, zhaoDeal: true } }
          },
          fail: {
            text: "赵德贵只是笑：「沈掌柜，你知道百寿堂背后是谁，还敢问？」他转身走进雨里。",
            effects: { spirit: 2, cultivation: 20 }
          }
        }
      ]
    },

    /* ---------------- 断魂坡 ---------------- */
    {
      id: "duanhun_qian", area: "duanhun", title: "断魂坡的三张当票", sigil: "坡",
      weight: 9, once: false, minRealm: 0,
      text: [
        "断魂坡的雪里站着三个人，斗笠压得很低。为首的人摘了斗笠，左眼上一道旧疤。",
        "「万灵当铺青石镇分号，沈掌柜？」他递来三张当票，「三十年前，这间驿站是我们东家的。」"
      ],
      choices: [
        {
          label: "看三张当票", hint: "先认票，再认人",
          check: { stat: "insight", base: 0.45, per: 0.03 },
          success: {
            text: "三张当票都是真的，可三张票上的驿站地契，有一部分已经销号。你把票还回去，指出那处销号。钱七看了很久，最后让开了路。",
            effects: { stones: 25, spirit: 3, reputation: 2, flag: { duanhunCleared: true } }
          },
          fail: {
            text: "雪太大，当票上的字看不清。钱七冷笑一声，三把刀同时出了鞘。",
            effects: { hp: -14, cultivation: 10 }
          }
        },
        {
          label: "亮铜牌，立临时分号", hint: "把驿站圈进铺界",
          check: { stat: "trade", base: 0.5, per: 0.025 },
          success: {
            text: "铜牌按在雪地里，驿站的门楣亮了一下。钱七的刀停在半空，忽然笑了：「沈掌柜，你这铺子，比三十年前那间硬。」",
            effects: { stones: 30, spirit: 4, reputation: 3, flag: { duanhunCleared: true } }
          },
          fail: {
            text: "铺界在雪里只亮了半尺。钱七的刀背拍在你肩上，你倒在雪里，听见他说：「炼气三层，也敢立分号。」",
            effects: { hp: -22, reputation: -1 }
          }
        },
        {
          label: "动手", hint: "有些劫道的，不听规矩",
          battle: "yun_shi_jian_xiu",
          result: { text: "三把刀同时出鞘。", effects: {} }
        }
      ]
    },
    {
      id: "duanhun_yi", area: "duanhun", title: "驿站旧账", sigil: "驿",
      weight: 6, once: true, minRealm: 0,
      text: [
        "断魂坡的旧驿站塌了一半，柜台底下压着一本账。账上记着三百一十七户人家的名字。",
        "其中一页写着：白记，三百口，活当，三百年。"
      ],
      choices: [
        {
          label: "把账收进匣子", hint: "这账以后要还",
          result: {
            text: "你吹掉账上的雪，把名字一页页折好。白七站在门口，看了很久，说：「这账，我替你记着。」",
            effects: { spirit: 4, reputation: 2, flag: { duanhunLedger: true } }
          }
        },
        {
          label: "问白七是谁", hint: "知道来处，才知道怎么还",
          check: { stat: "insight", base: 0.4, per: 0.03 },
          success: {
            text: "白七说了白记的事：三百年前，白记替断魂坡卖了三百一十七户人。他自己是白记最后一个还在还账的人。",
            effects: { spirit: 5, cultivation: 20, flag: { duanhunLedger: true } }
          },
          fail: {
            text: "白七只是摇头：「沈掌柜，有些账，知道得越少，睡得越稳。」",
            effects: { cultivation: 10 }
          }
        }
      ]
    },

    /* ---------------- 云州 ---------------- */
    {
      id: "yunzhou_men", area: "yunzhou", title: "云州城门", sigil: "州",
      weight: 8, once: false, minRealm: 1,
      text: [
        "云州城的城门比青石镇还宽。城门上挂着一块匾，两个金字。",
        "守门人拦住你：「新开铺子的，入会了吗？」"
      ],
      choices: [
        {
          label: "递上铜牌", hint: "万灵当铺的分号，不需要入会",
          check: { stat: "trade", base: 0.45, per: 0.03 },
          success: {
            text: "守门人看见铜牌，脸色变了。他把路让开，低声说：「沈掌柜，云氏的人在城里等您。」",
            effects: { reputation: 2, spirit: 2, flag: { yunzhouEntered: true } }
          },
          fail: {
            text: "守门人把铜牌推回来：「万灵当铺？没听说过。」你被拦在城门外，雨从云州下到青石镇。",
            effects: { hp: -5, stones: -10 }
          }
        },
        {
          label: "花十块灵石买路", hint: "云州的规矩，钱也是规矩",
          require: { stones: 10 },
          result: {
            text: "十块灵石递过去，守门人的脸色比翻书还快。他亲自把你送进城，还指了云氏万宝楼的方向。",
            effects: { stones: -10, flag: { yunzhouEntered: true }, cultivation: 10 }
          }
        }
      ]
    },
    {
      id: "yunzhou_wanbao", area: "yunzhou", title: "万宝会预选", sigil: "宝",
      weight: 7, once: true, minRealm: 2,
      text: [
        "万宝会边门，后街一座老当铺。门口石狮子一只少了耳朵，一只断了尾巴。",
        "主考老头把一只木匣推过来：「一炷香，开一只。开错了，命是自己的。」"
      ],
      choices: [
        {
          label: "开第一只匣子", hint: "用鉴价瞳看内里的气",
          check: { stat: "insight", base: 0.38, per: 0.035 },
          success: {
            text: "匣子里是一片黑色铁片，边缘有极细的剑鸣。你认出那是剑骸的一角。老头看了你很久，把通关木牌推过来。",
            effects: { item: "jian_hai", spirit: 4, reputation: 3, flag: { wanbaoPass: true } }
          },
          fail: {
            text: "木匣一开，黑气扑面。你被逼退三步，匣中的东西已经碎了。老头摇头：「可惜。」",
            effects: { hp: -18, cultivation: 15 }
          }
        },
        {
          label: "不开匣，先看人", hint: "开匣是手段，看人才是当铺的本事",
          check: { stat: "trade", base: 0.42, per: 0.03 },
          success: {
            text: "你注意到主考老头的袖口沾着药渍，木匣的锁上有百寿堂的印。你没有开匣，直接说：「这匣子里的东西，不干净。」老头沉默了一会儿，让你过了。",
            effects: { spirit: 4, reputation: 3, cultivation: 20, flag: { wanbaoPass: true } }
          },
          fail: {
            text: "老头笑了：「沈掌柜，万宝会不是青石镇。」他让人把你请了出去。",
            effects: { reputation: -1, cultivation: 10 }
          }
        }
      ]
    },

    /* ---------------- 后卷占位 ---------------- */
    {
      id: "wanbao_zhang_kui", area: "wanbao_tower", title: "死当库第一层的账傀", sigil: "傀",
      weight: 8, once: true, minRealm: 3,
      text: [
        "塔底第一层没有灯，只有一排排黑罐子。每个罐子上都贴着一张当票。",
        "黑暗里传来翻账的声音。一页页旧当票立起来，拼成一个人形。"
      ],
      choices: [
        {
          label: "开鉴价瞳", hint: "账傀不吃人，可会让人忘事",
          check: { stat: "insight", base: 0.4, per: 0.03 },
          success: {
            text: "你看清账傀的核是一张八百年旧当票。你把铜牌按上去，账傀停了一息，自己散成一地纸灰。灰里有一小段记忆，像是谁的。",
            effects: { item: "yi_duan_ji_yi", spirit: 5, reputation: 2, flag: { wanbaoLayer1: true } }
          },
          fail: {
            text: "你盯着账傀看太久，忽然忘了自己为什么进来。等回过神来，手里只剩半张当票。",
            effects: { hp: -20, cultivation: 15 }
          }
        },
        {
          label: "拔刀", hint: "账傀不是人，砍了再说",
          battle: "zhang_kui",
          result: { text: "你拔出柴刀。账傀没有躲，只是把胸口的当票翻了过来。", effects: {} }
        }
      ]
    },
    {
      id: "jianzhong_bei", area: "jianzhong", title: "守碑人的灯", sigil: "碑",
      weight: 7, once: true, minRealm: 4,
      text: [
        "剑冢的雪很大。三万块碑立在坡上，碑上刻着名字，风一吹，满坡都是名字的声音。",
        "一个老人坐在碑前，手里拿着火石，一盏一盏点灯。"
      ],
      choices: [
        {
          label: "替他点灯", hint: "守碑人守了三百年",
          result: {
            text: "你蹲下来，替老人点了一夜的灯。天亮时，他把守碑令放在你手里：「苏家的旧仆，没有名字。你替我写一个吧。」你写：苏守碑。",
            effects: { item: "shou_bei_ling", spirit: 8, reputation: 4, flag: { jianzhongBell: true } }
          }
        },
        {
          label: "先看碑上的名字", hint: "有些名字不该被忘记",
          check: { stat: "insight", base: 0.38, per: 0.03 },
          success: {
            text: "你在碑上找到苏问、苏见微，还有一个被磨掉的名字。守碑人看着你，把一样东西塞进你手里。",
            effects: { item: "ban_zhang_di_tu", spirit: 6, cultivation: 40, flag: { jianzhongBell: true } }
          },
          fail: {
            text: "碑太多，名字太重。你看了一夜，只记住了一片雪。",
            effects: { hp: -10, cultivation: 25 }
          }
        }
      ]
    },
    {
      id: "tianwai_ren", area: "tianwai", title: "人当", sigil: "当",
      weight: 7, once: true, minRealm: 5,
      text: [
        "天外的城，城墙是当票糊的。一个人站在城门口，脖子上挂着一张当票。",
        "「当给天外总号，三百年。」他说，「我还能走，可我不知道自己是谁。」"
      ],
      choices: [
        {
          label: "替他验当", hint: "看票，也看人",
          check: { stat: "insight", base: 0.35, per: 0.03 },
          success: {
            text: "你在他脖子上的当票里找到一行小字：当品，名字；债主，天外总号；赎期，无。你把铜牌按上去，替他销了这一笔。他忽然哭了，说想起自己叫什么。",
            effects: { spirit: 10, reputation: 5, cultivation: 60, flag: { tianwaiSaved: true } }
          },
          fail: {
            text: "当票上的字太多，你看得越久，越记不清自己是谁。等回过神来，那个人已经走进城里了。",
            effects: { hp: -25, cultivation: 30 }
          }
        },
        {
          label: "把当票收下", hint: "当铺收当，也收人",
          result: {
            text: "你把当票收进匣子。人当没有反抗，只是问：「那我以后，还能赎回自己吗？」你说能。他点了点头，走进城门。",
            effects: { item: "tian_wai_dang_piao", spirit: 6, reputation: 2, flag: { tianwaiSaved: true } }
          }
        }
      ]
    }
  ];
  DATA.eventById = Object.fromEntries(DATA.events.map((e) => [e.id, e]));
})(typeof window !== "undefined" ? window : globalThis);
