/* =========================================================
   万灵当铺 · 原著向灵物谱
   当物分两类：旧物，以及寿元、气运、记忆等「命当」。
   quest / noSell / noPurify 的物件用于推进卷一主线。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.items = [
    /* ---------------- 当铺器物 ---------------- */
    {
      id: "tong_pai", name: "万灵铜牌", glyph: "牌", category: "artifact", rarity: 4,
      price: 0, qi: 8, tags: ["当铺", "铺界", "规矩"],
      desc: "正面四个字：万灵当铺。背面三行小字，是沈望山亲手刻的。",
      lore: "铜牌是铺界的根。牌翻过来，规矩就立起来；牌在谁身上，铺界就跟谁走。铜牌不认修为，只认掌柜。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "jiu_suanpan", name: "旧算盘", glyph: "算", category: "artifact", rarity: 4,
      price: 0, qi: 5, tags: ["老白", "账房", "师父"],
      desc: "一把旧算盘，算珠磨得发亮。没人的时候，它会自己响。",
      lore: "老白在这把算盘里待了三百年。他是万灵当铺第一任账房，算账算到把自己算忘，只剩一把算盘和一张嘴。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "ze_li", name: "万灵当铺分号则例", glyph: "例", category: "contract", rarity: 3,
      price: 0, qi: 0, tags: ["当铺", "则例", "师父"],
      desc: "一本翻烂了的旧册子，封皮上写着「分号则例」。",
      lore: "第一条：当票为凭。第二条：明码标价。第三条：契约必偿。后面还有许多小字，沈望山在页边写满了批注。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "jiu_deng", name: "长明灯", glyph: "灯", category: "spirit", rarity: 0,
      price: 10, qi: 2, tags: ["当铺", "灯"],
      desc: "一盏旧油灯，灯芯很短，火却一直没灭。",
      lore: "沈望山说，当铺的灯不能灭。灯灭了，门外的东西就会以为铺子关了。"
    },
    {
      id: "huang_fu", name: "黄符", glyph: "符", category: "contract", rarity: 0,
      price: 12, qi: 2, tags: ["符", "黑虎帮"],
      desc: "一张画得歪歪扭扭的黄符，背面有黑虎帮的铜钱印。",
      lore: "黑虎帮的打手一人一张，用来吓唬镇民。真正会画符的人不会把符画成这样，但普通人看不出来。"
    },
    {
      id: "huang_zhi", name: "黄纸", glyph: "纸", category: "material", rarity: 0,
      price: 3, qi: 0, tags: ["纸", "契书"],
      desc: "一叠裁好的黄纸，边角发毛。",
      lore: "当铺写当票用的纸。沈砚习惯在纸角敲三下，再落笔。"
    },
    {
      id: "deng_you", name: "灯油", glyph: "油", category: "material", rarity: 0,
      price: 6, qi: 1, tags: ["灯", "铺子"],
      desc: "一小壶灯油，闻着有股松脂味。",
      lore: "长明灯的灯油不是普通油。老白说，里面掺了一点当铺收来的旧念想。"
    },
    {
      id: "kong_bai_dang_piao", name: "空白当票", glyph: "票", category: "contract", rarity: 2,
      price: 100, qi: 5, tags: ["当票", "天道"],
      desc: "一张没有落笔的当票。纸面有很淡的金线，像人的掌纹。",
      lore: "当票是天道的契。没写字的当票最贵，因为它还能写下一个人的名字。"
    },

    /* ---------------- 主角 / 师父 / 母亲 ---------------- */
    {
      id: "su_jianwei_piao", name: "苏见微的当票", glyph: "票", category: "contract", rarity: 4,
      price: 0, qi: 0, tags: ["苏见微", "剑冢", "活当"],
      desc: "一张泛黄当票：活当三百年，当品苏见微，当金一千上品灵石，经手人沈望山。",
      lore: "背面有一行朱砂小字：未收息，当票未生效。就是这行字，让沈砚多了三天。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "chen_po_zhuo", name: "陈阿婆的旧镯子", glyph: "镯", category: "misc", rarity: 0,
      price: 8, qi: 1, tags: ["青石镇", "旧物"],
      desc: "一只发黑的银镯子，内侧刻着一个「陈」字。",
      lore: "陈阿婆戴了四十年。小石头抱着它来当铺，想换一碗米。沈砚收下镯子，给了他三碗。"
    },
    {
      id: "bai_shou_zhang_ben", name: "百寿堂账本", glyph: "账", category: "contract", rarity: 3,
      price: 0, qi: 0, tags: ["百寿堂", "寿元", "证据"],
      desc: "四本账。前三本是假账，第四本夹层里写着青石镇四十七个人的寿元去向。",
      lore: "账上写：寿元来源，青石镇凡人四十七名；去向，云氏长生丹房。账是真的，人才是假的。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "dai_guan_qi", name: "百寿堂代管契", glyph: "契", category: "contract", rarity: 2,
      price: 0, qi: 0, tags: ["百寿堂", "代管", "铺界"],
      desc: "赵德贵自愿将百寿堂铺面代管于万灵当铺，为期三日。",
      lore: "代管契一签，百寿堂就是万灵当铺的临时收当点。云朔的清账令在铺界里，也得先问规矩。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "yun_shi_qing_tie", name: "云氏请帖", glyph: "帖", category: "contract", rarity: 2,
      price: 0, qi: 0, tags: ["云氏", "请帖", "云州"],
      desc: "烫金帖子，落款一个云纹印。上面写着请沈掌柜过府一叙。",
      lore: "云霆送来的帖子。沈砚看完，只让人带了一句话回去：想见我的人，自己来挂号。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "qing_zhang_ling", name: "总号清账令", glyph: "令", category: "contract", rarity: 3,
      price: 0, qi: 0, tags: ["总号", "清账", "假令"],
      desc: "一张盖着总号金印的清账令。编号甲字第七号，边角有被水浸过的痕迹。",
      lore: "真的清账令能清一间分号，假的清账令能清一个执事。云朔带来的这张，是三年前的旧令。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "yun_shi_tong_qian", name: "云氏铜钱", glyph: "钱", category: "spirit", rarity: 3,
      price: 3000, qi: 20, tags: ["云氏", "长房", "旧物"],
      desc: "一枚锈迹斑斑的铜钱，背面铸着「云氏」和一个小小的「长」字。",
      lore: "云氏开号的第一批铜钱。沈望山替沈砚攒了二十年，一共十七枚。这一枚，是长房的。",
      noSell: true, noPurify: true, quest: true
    },
    {
      id: "yun_wen_yu", name: "云纹玉佩", glyph: "玉", category: "artifact", rarity: 2,
      price: 150, qi: 12, tags: ["云氏", "玉佩", "大房"],
      desc: "一枚白玉佩，云纹里藏着一点极淡的灵光。",
      lore: "云霆腰上那枚玉佩的仿品，也可能不是仿品。云氏大房给出去的东西，从来不白给。",
      equip: { slot: "charm", bonus: { trade: 2, insight: 1 }, text: "商道 +2，悟性 +1" }
    },
    {
      id: "bi_chen_zhu", name: "避尘珠", glyph: "尘", category: "material", rarity: 2,
      price: 160, qi: 12, tags: ["云州", "珠子", "探库"],
      desc: "一颗灰白色珠子，握在手里，周围三尺的灰尘都会避开。",
      lore: "进死当库之前，云霆买了一颗。死当库很脏，脏的不是灰，是别人没算完的账。"
    },
    {
      id: "bi_han_zhu", name: "避寒珠", glyph: "寒", category: "artifact", rarity: 2,
      price: 120, qi: 10, tags: ["老白", "保命", "冰棺"],
      desc: "一颗温热的珠子，含在嘴里，寒气从骨头缝里退出去。",
      lore: "老白从算盘里摸出来的。没有它，开苏见微的冰棺三息就会冻成冰棍。",
      equip: { slot: "charm", bonus: { def: 2, maxHp: 10 }, text: "防御 +2，气血上限 +10" }
    },
    {
      id: "bao_ming_zhu", name: "保命珠", glyph: "命", category: "material", rarity: 3,
      price: 300, qi: 20, tags: ["师父", "保命", "算盘"],
      desc: "沈望山留给老白的一颗算珠，遇到筑基中期以上的人，捏碎能挡一击。",
      lore: "珠子只有一颗。老白说，你师父当年用它挡过一刀，后来把命留给了你。",
      use: { hp: 100, text: "捏碎保命珠，气血 +100。" }
    },

    /* ---------------- 命当 ---------------- */
    {
      id: "shi_nian_shou_yuan", name: "十年寿元", glyph: "寿", category: "fate", rarity: 2,
      price: 45, qi: 10, tags: ["寿元", "命当", "陈阿婆"],
      desc: "一小团温热的青色气息，装在一只没有口的瓷瓶里。",
      lore: "孙虎要当的十年寿元，是从陈阿婆身上骗走的。寿元本没有形状，可这团气一靠近灯，就显出陈阿婆的手印。",
      noSell: true,
      purify: { cultivation: 8, spirit: 4 }
    },
    {
      id: "san_nian_shou_yuan", name: "三年寿元", glyph: "寿", category: "fate", rarity: 1,
      price: 15, qi: 4, tags: ["寿元", "命当"],
      desc: "一小缕青气，装在黄纸折成的角里。",
      lore: "青石镇有人拿三年寿元换过一袋米。账上写得明明白白，可三年前的米价，比现在便宜一半。",
      noSell: true,
      purify: { cultivation: 3, spirit: 2 }
    },
    {
      id: "ban_shen_xiu_wei", name: "半身修为", glyph: "修", category: "fate", rarity: 3,
      price: 300, qi: 25, tags: ["修为", "命当", "黑虎帮"],
      desc: "一块冰冷的黑色玉牌，里面封着半身修为。",
      lore: "刘三喝多了酒，拿半身修为当三百灵石。当票上盖的是黑虎帮的印，帮里的账，帮里还。",
      noSell: true,
      purify: { cultivation: 90, spirit: 6 }
    },
    {
      id: "yi_lv_qi_yun", name: "一缕气运", glyph: "运", category: "fate", rarity: 2,
      price: 50, qi: 8, tags: ["气运", "命当"],
      desc: "一缕淡金色的气，在瓶里慢慢打转。",
      lore: "气运看不见，可赌徒总觉得能摸到。当铺收气运，从不问客人拿去做什么。",
      noSell: true,
      purify: { cultivation: 6, spirit: 3 }
    },
    {
      id: "yi_duan_ji_yi", name: "一段记忆", glyph: "忆", category: "fate", rarity: 2,
      price: 70, qi: 10, tags: ["记忆", "命当"],
      desc: "一段灰白色的光，光里有一张模糊的脸。",
      lore: "记忆当掉之后，人不会马上忘记。要等到某天闻到熟悉的味道，才发现自己已经想不起那个人了。",
      noSell: true,
      purify: { cultivation: 10, spirit: 4 }
    },
    {
      id: "yi_ge_ming_zi", name: "一个名字", glyph: "名", category: "fate", rarity: 3,
      price: 500, qi: 30, tags: ["名字", "命当", "沈望山"],
      desc: "一枚小小的木牌，上面刻着一个名字，木纹里渗着旧墨。",
      lore: "名字当出去的人，还活着，可天道账上已经没有他了。沈望山当掉名字三年，赎回时只写回了半张脸。",
      noSell: true,
      purify: { cultivation: 20, spirit: 5 }
    },
    {
      id: "yi_zhang_lian", name: "一张脸", glyph: "脸", category: "fate", rarity: 3,
      price: 450, qi: 28, tags: ["脸", "命当", "师父"],
      desc: "一张薄如纸的面孔，五官很淡，像是被雨洗过。",
      lore: "沈望山把自己的脸当在总号第七层。没有脸的人还能说话，可照镜子的时候，镜子会先转开。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "jian_xin", name: "剑心", glyph: "心", category: "fate", rarity: 4,
      price: 0, qi: 50, tags: ["剑冢", "苏见微", "剑心"],
      desc: "一柄很小的剑，剑身上有七道裂纹，每一道都刻着一个名字。",
      lore: "苏家剑心，一柄一层。解到第七层，能斩穿五域；可每开一层，持剑的人就会忘掉一个最想记住的人。",
      quest: true, noSell: true, noPurify: true
    },

    /* ---------------- 契书与证据 ---------------- */
    {
      id: "xu_ming_qi", name: "续命契", glyph: "续", category: "contract", rarity: 2,
      price: 40, qi: 8, tags: ["续命", "百寿堂", "假契"],
      desc: "一张黄纸契书，上面只有陈阿婆的画押，没有立契人的名字。",
      lore: "续命契要有立契人。没有立契人，契就不成。印是真的，契是假的，可它背后那本账是真的。",
      purify: { cultivation: 5, spirit: 3 }
    },
    {
      id: "jie_zhang", name: "三千因果债条", glyph: "债", category: "contract", rarity: 4,
      price: 0, qi: 0, tags: ["师父", "因果", "债"],
      desc: "一张压在木匣底下的债条，白纸黑字写着三千因果点。",
      lore: "师父死时，铺子账上只剩七块下品灵石和这张债条。沈砚撑了三年，还了一半。剩下的一半，在总号。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "ming_deng", name: "命灯", glyph: "命", category: "spirit", rarity: 4,
      price: 0, qi: 30, tags: ["命灯", "当铺", "总号"],
      desc: "一盏很小的灯，灯芯是人的命数。灯亮着，人就还活着。",
      lore: "总号的死当库里，每个罐子上都点着一盏命灯。灯灭一盏，世上就少一个还在等赎的人。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "wanling_zong_zhang", name: "万灵总账", glyph: "账", category: "contract", rarity: 5,
      price: 0, qi: 100, tags: ["总账", "天道", "总号"],
      desc: "一本厚得不像话的旧账，封面没有字，翻开第一页写着「万灵」。",
      lore: "八百年的总账。每一页是一间当铺，每一间当铺下面是人的名字。沈望山说，总账能开万宝会所有分号的门。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "zhang_gui_yin", name: "掌柜印", glyph: "印", category: "artifact", rarity: 4,
      price: 0, qi: 20, tags: ["苏问", "分号", "印"],
      desc: "一枚旧铜印，印面刻着「万灵当铺青石镇分号」。",
      lore: "苏问的掌柜印。三百年前，她写完最后一笔当票，把印按在桌上，去了总号第七层。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "su_wen_shou_ji", name: "苏问手记", glyph: "记", category: "contract", rarity: 4,
      price: 0, qi: 0, tags: ["苏问", "手记", "母亲"],
      desc: "一本边角磨圆的手记，前几页是当票记录，后面写满了一个母亲的字。",
      lore: "她记了沈砚出生那天、三岁那场病、七岁第一次摸算盘的样子。每记一页，她就会少一页自己的记忆。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "ban_zhang_di_tu", name: "半张剑冢地图", glyph: "图", category: "contract", rarity: 2,
      price: 0, qi: 5, tags: ["剑冢", "地图", "苏家"],
      desc: "半张羊皮地图，边缘被火烧过，画着剑冢和剑池的路。",
      lore: "守碑人箱子里的东西。三百年了，地图上的墨还很新，像是有人每年都重新描一遍。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "shou_bei_ling", name: "守碑令", glyph: "碑", category: "artifact", rarity: 3,
      price: 0, qi: 15, tags: ["剑冢", "守碑人", "令牌"],
      desc: "一块青石令牌，正面刻「守碑」，背面刻着三万剑痕。",
      lore: "剑冢守碑人的令牌。持令者入剑池，剑心为引，万剑认人。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "tian_dao_dang_piao", name: "天道当票", glyph: "道", category: "contract", rarity: 5,
      price: 0, qi: 80, tags: ["天道", "当票", "总号"],
      desc: "一张白纸金字的当票，正面写着「万灵当铺欠天道九百年」。",
      lore: "天道当铺的验账使带来的票。认了它，万灵当铺就是天道的分号；不认，铺子就没了。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "tian_wai_dang_piao", name: "天外当票", glyph: "外", category: "contract", rarity: 5,
      price: 0, qi: 90, tags: ["天外", "当票", "人当"],
      desc: "一张用城墙皮做的当票，当品一栏写着一个「人」字。",
      lore: "天外只认当票。城门是当票糊的，城里住的是人当，账山上压着八千年九亿人的名字。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "bai_nian_yue", name: "百年约", glyph: "约", category: "contract", rarity: 5,
      price: 0, qi: 100, tags: ["百年", "规矩", "五域"],
      desc: "一张很长的契，签着万灵当铺、五域、天外、剑冢四个名字。",
      lore: "一百年之内，不换规矩。账房白守掌，剑冢苏念守。百年之后，后人再议。",
      quest: true, noSell: true, noPurify: true
    },

    /* ---------------- 法器、材料、丹药 ---------------- */
    {
      id: "chai_dao", name: "柴刀", glyph: "刀", category: "artifact", rarity: 0,
      price: 12, qi: 1, tags: ["青石镇", "兵器"],
      desc: "打铁老汉新打的柴刀，刀背厚，刀刃薄，砍柴也砍得动别的。",
      lore: "沈砚柜台底下一直放着一把。不是为了打架，是为了在客人动手之前，给自己壮胆。",
      equip: { slot: "weapon", bonus: { atk: 3 }, text: "攻击 +3" }
    },
    {
      id: "jiu_tong_jing", name: "旧铜镜", glyph: "镜", category: "spirit", rarity: 0,
      price: 16, qi: 2, tags: ["旧物", "照影"],
      desc: "镜面花了，照人总比本人老几岁。",
      lore: "卖菜大娘说，这镜子照过她婆婆，也照过她婆婆的婆婆。镜子比人记得久。"
    },
    {
      id: "que_kou_wan", name: "豁口陶碗", glyph: "碗", category: "misc", rarity: 0,
      price: 5, qi: 1, tags: ["青石镇", "旧物"],
      desc: "碗沿豁了一角，碗底粘着一粒干米。",
      lore: "小石头抱来的瓦罐里，装着陈阿婆最后一碗豆腐脑。碗豁了口，可豆腐脑还是热的。"
    },
    {
      id: "hui_chun_dan", name: "回春丹", glyph: "丹", category: "pill", rarity: 1,
      price: 40, qi: 3, tags: ["丹药", "疗伤"],
      desc: "一颗带着药香的褐色丹丸，服下后伤口会慢慢收口。",
      lore: "百寿堂的寻常丹药。赵德贵说，这丹用的是真药，收寿元用的是假账。",
      use: { hp: 45, text: "服下回春丹，气血 +45。" }
    },
    {
      id: "ning_shen_dan", name: "凝神丹", glyph: "丹", category: "pill", rarity: 1,
      price: 35, qi: 3, tags: ["丹药", "灵力"],
      desc: "丹丸清凉，含在舌下，灵力会慢慢回拢。",
      lore: "开鉴价瞳之前含一颗，能少伤一点神。不过沈砚通常舍不得。",
      use: { mp: 30, text: "服下凝神丹，灵力 +30。" }
    },
    {
      id: "chang_sheng_dan", name: "长生丹", glyph: "丹", category: "pill", rarity: 3,
      price: 280, qi: 20, tags: ["长生", "禁药", "云氏"],
      desc: "一颗泛着青光的丹丸，丹心里封着一小段寿元。",
      lore: "云氏长生丹房的货：用凡人的寿元炼成，一颗续十年。赵德贵说，好的丹方，十个凡人一颗。",
      use: { lifespan: 5, hp: 20, text: "服下长生丹，寿元 +5 年，气血 +20。" }
    },
    {
      id: "jian_hai", name: "剑骸", glyph: "骸", category: "artifact", rarity: 4,
      price: 900, qi: 50, tags: ["剑冢", "剑骸", "万宝会"],
      desc: "一截黑铁般的断剑残骸，靠近时能听见极轻的剑鸣。",
      lore: "苏家剑心被炼成剑骸，剑骸里还留着一线剑意。苏见微的剑，就是用它引出来的。",
      noSell: false
    },
    {
      id: "su_jia_duan_jian", name: "苏家断剑", glyph: "剑", category: "artifact", rarity: 3,
      price: 600, qi: 35, tags: ["苏家", "守印剑", "断剑"],
      desc: "一柄断剑，剑柄缠着褪色的青布，剑身上有一个被磨平的字。",
      lore: "苏家的守印剑，断在总号第七层门口。沈望山说，剑断了，剑意没断。",
      quest: true, noSell: true, noPurify: true,
      equip: { slot: "weapon", bonus: { atk: 12, insight: 2 }, text: "攻击 +12，悟性 +2" }
    },
    {
      id: "zu_jian", name: "苏家祖剑", glyph: "祖", category: "artifact", rarity: 5,
      price: 0, qi: 80, tags: ["苏家", "祖剑", "斩账"],
      desc: "一柄很旧的长剑，剑身刻着一行字：苏家祖剑，斩账不斩人。",
      lore: "三百年没开锋。开锋那天，青石镇来了很多人，苏见微站在院子正中，手里提的就是它。",
      quest: true, noSell: true, noPurify: true
    },
    {
      id: "jin_yin_hun_deng", name: "引魂灯", glyph: "魂", category: "spirit", rarity: 2,
      price: 90, qi: 8, tags: ["灯", "引魂", "鬼市"],
      desc: "一盏青纸灯笼，点亮时照不见路，只照得见人的影子。",
      lore: "灯婆说，这灯是给回不了家的人点的。沈砚买过一盏，挂在当铺门口，后来被苏见微拿去照剑了。",
      equip: { slot: "charm", bonus: { luck: 2, maxMp: 8 }, text: "气运 +2，灵力上限 +8" }
    }
  ];

  DATA.itemById = Object.fromEntries(DATA.items.map((i) => [i.id, i]));
  DATA.getItem = function (id) {
    return DATA.itemById[id] || null;
  };
})(typeof window !== "undefined" ? window : globalThis);
