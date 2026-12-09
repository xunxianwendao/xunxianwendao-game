# 寻仙问道 · 文字修仙当铺

> 游戏名：**寻仙问道**；故事里的铺子仍叫「万灵当铺」。

> 青石镇的雨下了七天。第八天夜里，万灵当铺的门被推开了。  
> 当铺的三条规矩：**店内不可动武；有主之物方可当；契约必偿。**

这是一个可直接游玩的**单机文字修仙 / 当铺经营框架**。以百章本《万灵当铺》为设定底本，当前完成 **卷一「青石镇的雨」可玩样章**，并把百章主线拆成五卷数据接口，方便继续往里填人物、案件和剧情。

同时已接入**仙市 / 卡权益 / 充值礼包层**：周卡、月卡、终身卡、仙玉充值档位，以及境界、铺界、剧情、修为等升级礼包。当前为本地模拟支付，未接真实扣款。

![寻仙问道 · 青石镇第一夜](preview/shop.png)

<img src="preview/icon.png" alt="寻仙问道应用图标" width="112" />

> 应用名已改为 **寻仙问道**；故事中的当铺仍叫「万灵当铺」。

## 网页版

直接打开（GitHub Pages 静态站）：

**https://xunxianwendao.github.io/xunxianwendao-game/**

![寻仙问道网页版](preview/web-version.png)

电脑/手机浏览器均可；第一次点击后 BGM 才会启动。网页版与 APK 使用同一套源码和资源。

## 立即开玩

**方式一：双击 `index.html`**  
推荐 Edge / Chrome。存档写浏览器 `localStorage`。

**方式二：本地服务器**

```bash
cd 寻仙问道
npm start
# 若 PowerShell 拦截 npm.ps1：
npm.cmd start
# 或直接：
node tools/serve.js
```

打开 `http://127.0.0.1:5173`。

> 账号数据：`wanling_accounts_v1`；每个账号固定两个存档位，键名 `wanling_save_<accountId>_<slotId>`。  
> 换浏览器、清理站点数据都会丢档；可在「手记 · 存档」导出文本备份。旧版单档 `wanling_dangpu_canon_v2` 会自动迁移到第一个账号的存档 1。

## 已实现的卷一内容

**核心循环**

1. 夜里开门迎客，接待一位客人耗 **1 时辰**。
2. 先看当物，再决定是否开 **鉴价瞳**——每次折 **1 日寿元**，成功才能看清来处、契约、用印与真伪。
3. 按三条规矩判断：**有主、自愿、明码**。不合规矩的当不能收；可以冻结为 **疑当**，积功德、结善缘。
4. 活当到期可赎；逾期且无催赎回执才转死当。死当与旧物可出售，也可**解契**化为修为与功德。
5. 剩余时辰用来**打坐**、**夜巡**或去黑虎帮、百寿堂、断魂坡查账。
6. 落锁后结算当票、零卖、香火与寿元，进入下一夜。
7. 第 2 夜开棺，苏见微同行；第 3 夜陈阿婆案；第 5 夜云氏上门；第 6 夜去云州。卷一目前推进到第 14 夜。

**已做系统**

- 原著向**当票案**：当物来处、契约、用印、自愿/明码、疑当冻结、不合规当物禁收
- **鉴价瞳**：折寿元换情报，成功/失败概率，看穿假契
- **铺界与三规矩**：铜牌、铺界等级、店内不可动武的叙事与战斗基础
- **苏见微同行**：剑心一层加攻防，后续可接七层剑心与遗忘线
- **老白提示**：根据活当、因果债、功德、铺界状态给出不同提醒
- **原著角色**：沈砚、苏见微、老白、沈望山、苏问、丁九、云霆、云朔、赵德贵、刘三、陈阿婆、小石头、老周、柳三娘、顾青萝、白七等
- **命当**：寿元、气运、记忆、名字、脸、半身修为、剑心等非实体当物
- **修行**：炼气三层至筑基大圆满八境、突破、打坐、解契、功德
- **战斗**：黑虎帮打手、百寿堂护院、云氏背剑修士、账傀、总号清层使、天外账兵
- **夜巡**：青石镇、黑虎帮赌坊、百寿堂药库、断魂坡、云州、万宝会黑塔、剑冢、天外账山
- **人物志 / 人物关系**：21 位原著人物、23 条关系，万象页可查看
- **百章细目**：五卷主线、100 章标题与一行摘要，手记页可展开
- **催赎帖闭环**：活当到期未发催赎帖，无回执不得转死当，当期自动顺延三日
- **仙市与卡权益**：周卡 / 月卡 / 终身卡、每日领取、仙玉充值、首充双倍
- **升级礼包**：8 档破境礼、5 档铺界礼、4 类修为补给；另有剧情/卷目礼包
- **仙玉铺**：仙玉兑换灵石、功德、修为、寿元与丹药
- **本地模拟支付**：可完整测试购买与权益，正式接入平台时替换 `WLDP.Payment`
- **平台支付识别**：安卓/TapTap 支付宝/微信、iOS Apple 内购、微信小游戏微信支付
- **本机账号与双存档**：一个账号两个存档位，可新建/切换/覆盖/删除
- **交互式新手教程**：接客 → 鉴价 → 冻结 → 收当 → 催赎帖 → 落锁
- **30/60/120 帧与画质自适应**：机型识别、手动覆盖、运行时自动降级
- **VfxSmith 像素特效**：arrow / lightning + Studio AI 生成 ink-slash 战斗特效与青铜印应用图标
- **高分辨率插画立绘**：Pollinations/Flux 生成 5 张主人物 + 雨客，替换上一版被否决的像素小人
- **应用式界面**：整页锁定不滚动，当铺内分「铺面 / 账目 / 夜巡」三屏，手机底部导航
- **左上角系统菜单**：三道杠打开独立抽屉；邮件、灵宠、灵器升级进阶、设置分别独立
- **统一设置入口**：声音 / 帧率画质 / 账号存档 / 掌柜须知都收进「设置」，顶栏不再散放三个按钮
- **邮件**：新掌柜开张礼、檐角修缮补贴、卷一旧信，可领取灵石与功德
- **灵宠**：灯猫 / 纸鹤 / 墨狐，可召唤、升灵，升级提升气运
- **灵器**：万灵铜印 / 旧算盘 / 镇纸，可升级提升经商、眼力、气运
- **原创古风 BGM**：68 BPM、C# 宫五声音阶（C# D# F# G# A#）、约 84.7 秒无缝循环；**只有纯钢琴和纯古筝**，没有笙箫、雨声、鼓、低音轰鸣或噪声铺底；**默认关闭**，在左上角三道杠 →「设置」里可开
- **独立音效**：普通、水波、纸页、确认、错误、铜钱六种
- **水波点击特效**：所有按钮/卡片点击在指针位置扩散双层水纹
- **存档**：自动存档、导出/导入、终局、重开
- **适配**：桌面三栏、手机底部导航；页面不滚动

## 内容规模

| 内容 | 当前数量 |
| --- | ---: |
| 灵物 / 当物 | 48 |
| 客人模板 | 16 |
| 人物志 | 21 |
| 人物关系 | 23 条 |
| 百章细目 | 100 章 |
| 仙市商品 | 43 件 |
| 存档位 / 账号 | 2 / 本机账号 |
| 机型分档 | 30 / 60 / 120 三档 |
| 战斗 VFX | 2 组 MIT sprite sheet |
| 夜巡事件 | 15 |
| 舆图区域 | 8 |
| 法门 / 本事 | 7 |
| 妖祟 / 对手 | 6 |
| 境界 | 8 |
| 剧情节点 | 8 |
| 手记目标 | 10 |
| 百章卷目 | 5 卷 |

> 卷一为可玩样章；卷二至卷五在 `js/data/canon.js` / `js/data/chapters.js` 中已有卷目、百章细目与章节节点，可继续扩展。

## 操作提示

- **鉴价瞳不是免费技能**：每次折 1 日寿元。看不准的当，先想清楚这一日值不值。
- 当物有 **有主 / 自愿 / 明码** 三项。三项不齐，收下会记脏账；识破后系统会禁止收当，建议冻结为疑当。
- **疑当冻结**不付当金，但会加功德与声望，是卷一重要的正向收益。
- 活当未到期前不能卖、不能服、不能解契。到期前在行囊里发**催赎帖**；没有回执，按则例不能转死当，当期会顺延三日。
- 死当和旧物可以**解契**：命当解契会归还原主/化为功德，普通旧物化为修为与功德。
- 苏见微在十丈内能出剑；剑心越高，加成越高，也会忘掉越多人。
- 因果债 3000 点是主线目标，不会强行扣款；它通过剧情和长线选择推进。
- 夜巡可能遇斗法；气血归零不会身死，只会失去部分灵石。

## 目录结构

```text
寻仙问道/
├─ index.html
├─ css/style.css
├─ js/
│  ├─ data/
│  │  ├─ config.js        # 八境、夜象、铺面、本事、敌人、手记目标
│  │  ├─ device-profiles.js # 30/60/120 机型分档规则
│  │  ├─ canon.js         # 原著人物、关系、势力、地点、三规矩、五卷卷目
│  │  ├─ chapters.js      # 100 章标题与主线摘要
│  │  ├─ items.js         # 48 件旧物/命当/契书
│  │  ├─ monetization.js  # 仙市：卡、充值、仙玉铺、43 件礼包
│  │  ├─ vfx.js           # VfxSmith sprite sheet 元数据
│  │  ├─ customers.js     # 16 位客人与案件信息
│  │  ├─ events.js        # 8 区域、15 个夜巡事件
│  │  ├─ story.js         # 序章、教程、8 个剧情节点
│  │  └─ portraits.js     # Pollinations 插画立绘元数据
│  ├─ core/
│  │  ├─ util.js
│  │  ├─ state.js
│  │  ├─ accounts.js      # 本机账号 + 两个存档位
│  │  ├─ payments.js      # 平台与支付方式
│  │  └─ performance.js   # 机型识别、帧率/画质、运行时降级
│  ├─ systems/
│  │  ├─ game.js          # 案件、鉴价、当票、铺界、修行
│  │  ├─ monetization.js  # 仙市购买、卡权益、每日领取、支付适配
│  │  ├─ tutorial.js      # 交互式新手教程
│  │  ├─ shop.js
│  │  ├─ cultivation.js
│  │  ├─ explore.js       # 夜巡、事件、斗法
│  │  └─ day.js           # 夜结、赎当、剧情
│  ├─ ui/
│  │  ├─ ui.js
│  │  ├─ vfx.js           # sprite sheet 播放器
│  │  ├─ portraits.js     # 插画立绘挂载
│  │  ├─ shop-scene.js    # WebGL/Three.js 3D 铺子
│  │  └─ cinematic.js     # 四幕入场 CG
│  └─ app.js
├─ js/vendor/three.min.js # 本地 Three.js
├─ assets/vfx/            # MIT/Studio AI 战斗特效
├─ assets/portraits/      # Pollinations 插画立绘 + 雨客
├─ android/               # WebView 壳、Manifest、图标、APK 说明
├─ docs/                  # 机型/支付/美术说明
├─ preview/
├─ tests/
│  ├─ validate-data.js
│  ├─ smoke-engine.js
│  └─ payment-platforms.js
├─ tools/serve.js
├─ 寻仙问道_安卓_v1.5.0.apk
├─ DESIGN.md
├─ README.md
└─ package.json
```

## 扩展方式

所有剧情、案件、道具都可以在 `js/data` 中改，不需要动引擎。新增后跑 `npm test` 做引用检查。

### 新增当物 / 灵物

`js/data/items.js`：

```js
{
  id: "my_item",
  name: "照夜灯",
  glyph: "灯",
  category: "spirit",   // spirit / fate / artifact / contract / material / pill / misc
  rarity: 1,
  price: 120,
  qi: 10,
  tags: ["灯", "旧物"],
  desc: "一句短描述。",
  lore: "一段来历。",
  use: { cultivation: 60, text: "服下后修为 +60。" },
  // 或
  equip: { slot: "charm", bonus: { insight: 2 }, text: "悟性 +2" }
}
```

- **命当**：`category: "fate"`，设 `noSell: true`，常用于寿元、气运、记忆、名字、脸、修为。
- **契书**：`category: "contract"`，可写案件证据或当票。
- **剧情物**：`quest: true, noSell: true, noPurify: true`。

### 新增客人 / 案件

`js/data/customers.js`。没有 `case` 的客人是普通旧物客；有 `case` 的客人带隐藏案情：

```js
{
  id: "my_customer",
  name: "雨中来客", glyph: "雨", title: "不知姓名的人", mood: "静",
  weight: 6, minDay: 3, minRep: 2, fakeChance: 0.05,
  type: "either", ask: [0.32, 0.55], term: [3, 6], interest: 0.16,
  items: ["qing_fu_mu_qian"],
  case: {
    kind: "life",
    title: "十年寿元",
    origin: "青石镇东头 · 陈阿婆",
    owner: "陈阿婆",
    voluntary: false,
    priceClear: true,
    seal: "百寿堂",
    contract: "续命契",
    verdict: "illegal",   // clean / suspect / illegal
    issue: "续命契没有立契人，寿元是被骗走的。",
    merit: 6
  },
  bio: "图鉴简介。",
  intros: ["进门描写。"],
  pawnLine: "活当台词。",
  buyoutLine: "绝当台词。",
  acceptLine: "成交台词。",
  declineLine: "婉拒台词。",
  haggledLine: "压价台词。"
}
```

- `verdict: "illegal"`：鉴价后不可收，只能冻结或婉拒。
- `verdict: "suspect"`：可收，但会在物品里留下旧当验词。
- 没有 `case` 的普通客照旧走旧物买卖，不影响现有循环。

### 新增夜巡事件

`js/data/events.js`，选项支持：

- `result` 固定结果
- `check` + `success` / `fail` 属性判定
- `battle` 进入斗法
- `require`：`{ stones, item, realm, flag }`
- `effects`：`stones / spirit / cultivation / reputation / hp / mp / lifespan / insight / luck / trade / maxHp / maxMp / debt / item(s) / flag`

```js
{
  id: "my_event", area: "qingshi", title: "雨巷里的灯",
  sigil: "灯", weight: 8, once: true, minRealm: 0,
  text: ["第一段。", "第二段。"],
  choices: [
    {
      label: "提灯进去", hint: "以悟性判断吉凶",
      check: { stat: "insight", base: 0.4, per: 0.03 },
      success: { text: "你看见……", effects: { cultivation: 30, item: "jiu_deng" } },
      fail: { text: "你被……", effects: { hp: -12 } }
    },
    {
      label: "留在原地", hint: "不取，也是一种选择",
      result: { text: "你听了一夜雨。", effects: { spirit: 2 } }
    }
  ]
}
```

### 新增剧情节点

`js/data/story.js` 的 `storyBeats` 按 `day` 在夜结后触发，仍复用上面的效果字段，另支持：

```js
effects: {
  item: ["su_jianwei_piao", "bi_han_zhu"],
  companion: "su_jianwei",
  spawnCustomer: { id: "yun_ting", itemId: "yun_wen_yu" },
  flag: { suJianweiAwake: true }
}
```

- `companion` 解锁苏见微同行。
- `spawnCustomer` 让指定角色在次夜登场；`storyOnly` 客人不会被随机抽取。

## 仙市 · 卡权益 · 礼包

![寻仙问道 · 仙市](preview/market.png)

**三种卡**

| 卡 | 价格 | 立即获得 | 每日领取 | 规则 |
| --- | ---: | --- | --- | --- |
| 七日卡 | ¥6 | 60 仙玉 + 30 灵石 | 60 仙玉 + 10 灵石 | 7 日，可续 |
| 三十日卡 | ¥30 | 300 仙玉 + 100 灵石 | 100 仙玉 + 20 灵石 + 1 功德 | 30 日，可续 |
| 终身卡 | ¥128 | 980 仙玉 + 300 灵石 | 150 仙玉 + 30 灵石 + 2 功德 | 限购 1 次，永久 |

- 三张卡的每日奖励可叠加，按**现实日期**每天只能领一次。
- 购买后立即生效，领奖入口在「仙市」顶部；导航「仙市」会显示待领标记。
- 周卡/月卡按现实时间顺延，终身卡永久有效；本地时钟可被篡改，正式上线应由服务端时间结算。

**充值档位**

60 / 300 / 980 / 1980 / 3280 / 6480 仙玉，对应 ¥6 / ¥30 / ¥98 / ¥198 / ¥328 / ¥648。  
首次充值任意档位，**基础仙玉翻倍**；额外赠送仙玉不翻倍。

**仙玉铺**

充值得到的仙玉可以在「仙玉铺」兑换灵石袋、功德袋、修为袋、寿元袋、凝神丹匣。  
仙玉铺是游戏内兑换，不触发平台支付；礼包与卡权益仍是独立商品。

**升级礼包**

- **8 档破境礼**：炼气三层 → 筑基大圆满，达到对应境界解锁
- **5 档铺界礼**：铺界第 1～5 重解锁
- **4 类修为补给**：炼气修为包、筑基修为包、寿元补给礼、旧算盘账房礼
- **6 个剧情节点礼**：黑虎帮、百寿堂、云州、断魂坡、万宝会、剑冢；另有卷一、卷二通关礼
- **新手/同行礼**：开铺礼、鉴价瞳礼、苏见微同行礼
- **卷目礼**：卷一、卷二已接，卷三起标记为“后续卷目 · 待开放”

**仙玉与灵石分开记账**

- 仙玉：充值货币，只用于仙市商品。
- 灵石：铺子经营货币，来自买卖、夜巡、当票利息。
- 功德：解契、冻结疑当、守规矩获得，用于修缮与参悟。

> 价格、每日奖励与礼包内容都集中在 `js/data/monetization.js`；`priceCny` 改成你们的正式定价即可。

**支付说明**

当前 `WLDP.Payment` 是本地模拟适配器：点购买会直接写入存档，**不会真实扣款**。正式上线时必须替换为平台支付 SDK / 服务端下单，并由服务端校验收据后再发货；客户端不能自行判定支付成功。具体接入点见 [DESIGN.md](DESIGN.md) 的“仙市与权益层”。

## 账号与两个存档

![账号与两个存档](preview/accounts.png)

- 标题页点「账号 · 双存档」打开账号面板。
- 每个账号固定 **存档 1 / 存档 2** 两个位置，可读取、覆盖新开、删除。
- **两个存档钱包完全独立**：仙玉、周卡/月卡/终身卡、已购礼包、订单记录、灵石与剧情进度都各自保存，互不影响。
- 本机最多 **2 个账号**；切换账号会先保存当前进度。
- 旧版单档会自动迁移到第一个账号的存档 1。
- 账号目前是本机 `localStorage`，不含密码、云同步和平台登录。

> 正式接 TapTap / iOS / 微信小游戏时，把 `WLDP.accounts` 的存储层换成平台账号/服务端云存档；两个存档位的接口保持不变。

## 新手教程

![新手教程](preview/tutorial.png)

第一次开门后，教程按实际操作推进：

1. 接孙虎进门
2. 开鉴价瞳
3. 按三规矩判断，冻结疑当
4. 再接一桩干净当
5. 去行囊发催赎帖
6. 落锁收铺

教程只高亮目标，不锁操作；可随时「跳过」。完成后给 50 灵石、5 功德，并写入 `flags.tutorialSeen`。

## 30 / 60 / 120 帧

![帧率与画质](preview/performance.png)

- 左上角三道杠 →「设置」：
  - 自动：按机型识别
  - 手动：30 / 60 / 120
  - 画质：省电 / 均衡 / 精细
- 30 帧会关闭背景雾、月亮、卡面入场、模态模糊、战斗 VFX。
- 运行时每 1.5 秒采样一次；自动模式连续掉帧会降一档画质。
- 识别顺序：微信机型 → TapTap/原生桥 → Android UA → iOS → 硬件回退。
- 机型规则来自你给的 7,784 条机型表，但**只提炼规则，不打包原始数据**（原表为 CC BY-NC-SA，商用需自行核对）。
- 详细见 [docs/DEVICE_PROFILES.md](docs/DEVICE_PROFILES.md)。

## 平台与支付

| 平台 | 支付方式 |
| --- | --- |
| Android / TapTap | 支付宝、微信支付 |
| iOS | **Apple 内购（IAP）** |
| 微信小游戏 | 微信支付 |
| 浏览器 | 模拟支付 |

- `js/core/payments.js` 做平台识别与支付方式过滤。
- iOS 商品弹窗只显示 Apple 内购；不会显示支付宝/微信（App Store 规则）。
- 商品弹窗记录 `platform / method / simulated` 到订单。
- 当前仍是**本地模拟支付**，不能真实扣款；服务端订单契约见 [docs/PAYMENTS.md](docs/PAYMENTS.md)。
- 当前工程是 DOM/Web 构建：Android/TapTap/iOS 可用 WebView 壳接入；**微信小游戏不支持 DOM，需要另做 Canvas/引擎移植**，不是只接微信支付就行。

## 立体铺子 · 入场 CG · 对话立绘

![立体铺子](preview/shop-3d.png)

![入场 CG](preview/cinematic.png)

![当铺页的 WebGL 铺面](preview/shop-live.png)

![半写实人物立绘](preview/portraits.png)

- **当铺页铺面**：现在是真的 WebGL/Three.js 3D 场景，不是 CSS 2.5D。主楼、斜屋檐、匾额、格窗、双门、灯笼、台阶、地面、雨点都有 Z 轴；镜头会环绕，鼠标可改变视角，门会开合。
- **立体铺子**：`js/vendor/three.min.js` + `js/ui/shop-scene.js`。无模型文件，几何体/纹理在运行时生成；无 WebGL 时退回 CSS 3D。
- **入场 CG**：27 秒、6 个镜头的 Canvas 剧情动画——雨镇 → 推向铺门 → 门开人影 → 柜台翻账 → 铜印落账 → 题名；不是两张插画切换。可跳过/重看。
- **对话立绘**：Pollinations/Flux 生成的半写实插画，沈砚、苏见微、老白、丁九、陈阿婆 + 普通来客；接入人物志、序章、夜结剧情和来客对话。
- **VfxSmith 已接入**：Studio AI 账号，生成战斗 slash + 应用图标；剩余 credits **485.45**。生成过程见 [docs/ART_VFX.md](docs/ART_VFX.md)。
- **已删除**：旧 SVG 剪影、上一版 VfxSmith 64×96 像素小人（用户否决）均已从数据、UI、APK 中移除。
- **战斗**：`ink-slash` 已接入 `battle-basic`，VfxSmith 导出的 64×64 / 9 帧 / 12 FPS 特效已打进 APK。
- 30 帧/低画质会停用雨点和镜头交互；60/120 帧完整播放。
- 详细见 [docs/ART_VFX.md](docs/ART_VFX.md)。

## 应用式界面 · 图标 · 原创音乐

<img src="preview/icon.png" alt="寻仙问道应用图标" width="96" />

![寻仙问道 · 应用式当铺界面](preview/app-mobile.png)

- **应用式固定界面**：`html/body` 锁定视口，不再整页上下滚动；桌面三栏固定，手机改为底部六格导航。
- **当铺三屏**：铺面 = 3D 铺子 + 老白 + 横向客人卡；账目 = 今夜账目 + 掌柜手记；夜巡 = 舆图。三屏切换，不靠长页面。
- **新图标**：VfxSmith Studio AI 生成的青铜印 + 云山 + 朱砂日，无文字；已生成 32/64/128/180/192/512 与 Android mipmap。
- **原创 BGM**：68 BPM、C# 宫五声音阶、约 84.7 秒无缝循环；纯钢琴 + 纯古筝，无其它乐器、无噪声铺底；`audio-source/bgm_xunxian.wav` 可直接拖进 FL Studio 试听。
- **音效**：普通、水波、纸页、确认、错误、铜钱六种，统一由 `js/core/audio.js` 播放。
- **水波点击**：所有按钮/卡片在指针位置扩散金色与朱砂双层水纹。
- 详细见 [docs/AUDIO.md](docs/AUDIO.md) 与 [assets/icon/README.md](assets/icon/README.md)。

## 美术与 VFX

- 使用 VfxSmith 开放 MIT 预设（arrow-shot、lightning-call），以及 Studio AI 生成的 `ink-slash`。
- 战斗普通出招播 `ink_slash`（9 帧/12 FPS/64×64），技法播 lightning；30 帧/低画质自动关闭。
- 许可与上游 notices：`assets/vfx/LICENSE.txt`。
- Vault 付费包需要你从账号导出后放入 `assets/vfx/`，再在 `js/data/vfx.js` 注册；我没有你的账号，不能代登录下载。
- 详细见 [docs/ART_VFX.md](docs/ART_VFX.md)。

## Android APK · 安装即玩

- GitHub Release（推荐）：[v1.5.0 · Xunxian-Wendao-v1.5.0.apk](https://github.com/xunxianwendao/xunxianwendao-game/releases/download/v1.5.0/Xunxian-Wendao-v1.5.0.apk)
- 仓库内文件：[寻仙问道_安卓_v1.5.0.apk](寻仙问道_安卓_v1.5.0.apk)
- 项目仓库：[xunxianwendao/xunxianwendao-game](https://github.com/xunxianwendao/xunxianwendao-game)

- 包名 `com.wanling.dangpu`，Android 6.0+，竖屏 WebView 壳
- 已用 debug keystore 做 v1/v2/v3 签名，`apksigner verify` 通过
- SHA-256：`F1988AD68F39D4907BEFE2CC21701430C3FCCD8785F47C5E2820C0E51C38AA42`
- 安装时允许“安装未知应用”；如果白屏，先更新 Android System WebView
- APK 内的网页资源已从 `android/assets/www/index.html` 做启动验证
- 详细说明与重新打包步骤见 [android/README.md](android/README.md)

> 当前 APK 仍使用本地模拟支付，不会真实扣款；微信小游戏需要另做 Canvas/引擎移植。

## 测试

```bash
npm test
# PowerShell 拦截 npm.ps1 时：
npm.cmd test
# 或：
node tests/validate-data.js
node tests/smoke-engine.js
node tests/payment-platforms.js
```

- `validate-data.js`：物品/客人/事件/剧情/敌人/卷目引用完整性、人物关系、百章细目、仙市商品与礼包道具引用、30/60/120 机型规则正则。
- `smoke-engine.js`：开局、三规矩、鉴价折寿、疑当冻结、收当、催赎帖顺延、打坐、突破、斗法、夜巡、修缮、仙市购买、首充双倍、卡权益领取、终身卡、双存档、机型分档、存档往返、连营十二夜、终局。
- `payment-platforms.js`：安卓 / TapTap / iOS / 微信小游戏 / 浏览器的支付方式白盒校验。

## 原著与后续

- 当前是 **卷一可玩样章 + 百章卷目框架**，不是百章全量剧情。
- 角色设定、地点、事件名与主要情节节点根据百章本提炼；游戏数值与案件判定做了玩法化处理。
- 卷二至卷五已在 `DATA.canon.volumes` 中列出章节节点，下一步可以按卷继续扩写：云州万宝会、中州死当库、剑冢与剑心七层、九重天、天外账山。
- 仙市、周卡/月卡/终身卡、充值档位与升级礼包已接入；真实支付尚未接入，当前使用本地模拟支付适配器。
- 正式上线前需要补：平台账号登录、平台支付 SDK、服务端订单/收据校验、退款/客服流程、未成年人保护与价格公示。
- 本机账号仍是本地存档；跨设备同步需要服务端云存档。
- 机型表原始数据未随包分发；商业版请使用有授权的设备库。

详细玩法公式、案件设计与数值基线见 [DESIGN.md](DESIGN.md)。


