/* =========================================================
   万灵当铺 · 无浏览器引擎冒烟测试
   node tests/smoke-engine.js
   ========================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const storage = {};
const seededMath = Object.create(Math);
let seed = 20260917;
seededMath.random = function () {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const ctx = {
  console,
  structuredClone,
  Math: seededMath,
  Date,
  JSON,
  setTimeout,
  clearTimeout,
  window: {
    localStorage: {
      getItem: (key) => (Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null),
      setItem: (key, value) => { storage[key] = String(value); },
      removeItem: (key) => { delete storage[key]; }
    }
  }
};
ctx.window.window = ctx.window;
ctx.window.console = console;
ctx.window.Math = seededMath;
vm.createContext(ctx);

[
  "js/data/config.js",
  "js/data/device-profiles.js",
  "js/data/canon.js",
  "js/data/chapters.js",
  "js/data/items.js",
  "js/data/monetization.js",
  "js/data/customers.js",
  "js/data/events.js",
  "js/data/story.js",
  "js/core/util.js",
  "js/core/state.js",
  "js/core/accounts.js",
  "js/core/payments.js",
  "js/core/performance.js",
  "js/systems/game.js",
  "js/systems/monetization.js",
  "js/systems/shop.js",
  "js/systems/cultivation.js",
  "js/systems/explore.js",
  "js/systems/day.js",
  "js/systems/tutorial.js"
].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), ctx, { filename: file });
});

const WLDP = ctx.window.WLDP;
const DATA = WLDP.DATA;
const G = WLDP.game;
const errors = [];
const assert = (condition, message) => { if (!condition) errors.push(message); };

function reset() {
  WLDP.state = WLDP.createNewState();
  G.generateDayCustomers();
  return WLDP.state;
}

function finite(label) {
  const p = WLDP.state.player;
  ["stones", "xianYu", "spirit", "cultivation", "hp", "mp", "lifespan"].forEach((key) => {
    assert(Number.isFinite(p[key]), label + "：" + key + " 不是有限数字（" + p[key] + "）");
  });
  assert(WLDP.state.actions >= 0 && WLDP.state.actions <= WLDP.state.maxActions, label + "：时辰越界");
}

/* 1. 开局 */
let state = reset();
assert(state.day === 1, "开局天数不是 1");
assert(state.customers.length >= 2, "开局客人不足");
assert(state.inventory.length === DATA.startingItems.length, "初始物品数量不一致");
finite("开局");

/* 2. 接待 / 鉴物 / 疑当 / 成交 */
function withLuckyRandom(fn) {
  const previous = seededMath.random;
  seededMath.random = () => 0;
  try { return fn(); } finally { seededMath.random = previous; }
}

const first = state.customers[0];
const openResult = G.openCustomer(first.uid);
assert(openResult.ok, "接待失败：" + openResult.error);
assert(state.actions === state.maxActions - 1, "接待未消耗时辰");
const lifespanBefore = state.player.lifespan;
const appraised = withLuckyRandom(() => G.appraiseCustomer(first.uid));
assert(appraised.ok, "鉴物失败：" + appraised.error);
assert(state.player.lifespan < lifespanBefore, "鉴价瞳未折寿元");
assert(first.caseInfo && first.caseInfo.verdict === "illegal", "孙虎的假续命契未被标成不合规矩");
const rejected = G.acceptCustomer(first.uid);
assert(!rejected.ok, "已识破的不合规当仍被收下");
const frozen = G.freezeCustomer(first.uid);
assert(frozen.ok, "疑当冻结失败：" + frozen.error);
assert(first.resolved === "frozen", "疑当未标记为冻结");

const cleanCustomer = state.customers.find((c) => !c.resolved && c.templateId !== "sun_hu");
if (cleanCustomer) {
  assert(G.openCustomer(cleanCustomer.uid).ok, "接待普通客人失败");
  withLuckyRandom(() => G.appraiseCustomer(cleanCustomer.uid));
  const accepted = G.acceptCustomer(cleanCustomer.uid);
  assert(accepted.ok, "成交失败：" + accepted.error);
  if (accepted.ok) {
    const gained = accepted.item;
    assert(gained && state.inventory.some((i) => i.uid === gained.uid), "成交后未入行囊");
    assert(gained.status === (cleanCustomer.type === "pawn" ? "pawned" : "owned"), "当物状态错误");
    if (gained.status === "pawned") {
      const reminder = G.sendReminder(gained.uid);
      assert(reminder.ok, "发催赎帖失败：" + reminder.error);
      assert(gained.pawn.reminderSent === true, "催赎帖状态没有写入当票");
      assert(!G.sendReminder(gained.uid).ok, "同一张当票重复发了催赎帖");
    }
  }
}
finite("接待后");

/* 3. 服丹 / 突破 / 战斗 */
const pill = G.addItem("ning_shen_dan", { silent: true });
if (pill) {
  const used = G.useItem(pill.uid);
  assert(used.ok, "服丹失败：" + used.error);
  assert(!state.inventory.some((i) => i.uid === pill.uid), "服丹后物品未消失");
}
state.player.cultivation = 500;
const breakResult = withLuckyRandom(() => G.attemptBreakthrough());
assert(breakResult.ok, "突破调用失败：" + breakResult.error);
assert(breakResult.success || state.player.realm === breakResult.oldRealm, "突破结果状态不一致");
state.actions = state.maxActions;
state.player.hp = G.derived().maxHp;
let battle = G.startBattle("hei_hu_shou", { source: "测试" });
assert(battle.ok, "斗法开始失败");
let battleTurns = 0;
while (state.battle && state.battle.phase === "active" && battleTurns++ < 40) {
  G.battleAction(battleTurns % 3 === 0 ? "guard" : "basic");
}
assert(state.battle && state.battle.phase !== "active", "斗法未能结束");
if (state.battle) G.closeBattle();
finite("斗法后");

/* 4. 夜巡事件 */
state.actions = state.maxActions;
const explore = G.startExplore("qingshi");
assert(explore.ok, "夜巡开始失败：" + explore.error);
if (explore.ok && state.pending) {
  const event = DATA.eventById[state.pending.eventId];
  let chosen = false;
  for (let i = 0; i < event.choices.length; i += 1) {
    if (G.eventRequirement(event.choices[i]).ok) {
      const result = G.chooseEvent(i);
      assert(result.ok, "事件选择失败：" + result.error);
      chosen = true;
      break;
    }
  }
  assert(chosen, "夜巡没有可选项");
  let rounds = 0;
  while (state.battle && state.battle.phase === "active" && rounds++ < 60) G.battleAction("basic");
  if (state.battle) G.closeBattle();
  if (state.pending) G.closeEventResult();
}
finite("夜巡后");

/* 5. 铺面与法门 */
state.player.stones += 5000;
state.player.spirit += 100;
const upgrade = G.upgradeShop("facade");
assert(upgrade.ok, "修缮失败：" + upgrade.error);
assert(state.shop.upgrades.facade === 1, "修缮等级没有增加");
assert(state.maxActions === DATA.baseActions + 1, "门面修缮没有增加时辰上限");
state.player.realm = 3;
state.player.stones += 1000;
state.player.spirit += 100;
const learn = G.learnTechnique("suan_pan");
assert(learn.ok, "参悟本事失败：" + learn.error);
assert(state.player.techniques.includes("suan_pan"), "本事未记录");

/* 5.5 仙市：礼包、周卡、终身卡、首充、每日领取 */
assert(WLDP.payments && WLDP.payments.platform().id === "web", "浏览器支付平台识别错误");
assert(WLDP.payments.methods().some((m) => m.id === "simulation"), "浏览器缺少模拟支付通道");
assert(state.player.xianYu === 0, "开局仙玉应为 0");
const beforeBuy = state.player.xianYu;
const starterBuy = G.purchaseProduct("gift_starter");
assert(starterBuy.ok && starterBuy.simulated, "开铺礼购买失败：" + starterBuy.error);
assert(state.player.xianYu === beforeBuy + 60, "开铺礼仙玉未到账");
assert(!G.purchaseProduct("gift_starter").ok, "一次性礼包被重复购买");
const week = G.purchaseProduct("card_week");
assert(week.ok, "周卡购买失败：" + week.error);
assert(G.getCardState("card_week").active, "周卡未生效");
const beforeClaim = state.player.xianYu;
const claim = G.claimCardRewards();
assert(claim.ok, "周卡每日领取失败：" + claim.error);
assert(state.player.xianYu > beforeClaim, "卡权益每日仙玉未到账");
assert(!G.claimCardRewards().ok, "同一天重复领取了卡权益");
const recharge = G.purchaseProduct("recharge_6");
assert(recharge.ok && recharge.firstDouble, "首充双倍没有生效");
assert(state.player.xianYu >= beforeClaim + 60 + 120, "首充仙玉数量不对");
const lifetime = G.purchaseProduct("card_lifetime");
assert(lifetime.ok, "终身卡购买失败：" + lifetime.error);
assert(G.getCardState("card_lifetime").lifetime, "终身卡未记录为永久");
assert(!G.purchaseProduct("card_lifetime").ok, "终身卡被重复购买");
assert(!G.getProductState(DATA.monetization.productById.gift_su).canBuy, "未开棺时苏见微礼包应锁定");
assert(G.getProductState(DATA.monetization.productById.realm_4).canBuy, "炼气大圆满礼包应解锁");
assert(!G.getProductState(DATA.monetization.productById.realm_5).canBuy, "筑基初期礼包不应提前解锁");
const stonesBeforeExchange = state.player.stones;
const exchange = G.purchaseProduct("jade_stones");
assert(exchange.ok && exchange.currency === "xian_yu", "仙玉兑换失败：" + exchange.error);
assert(state.player.stones === stonesBeforeExchange + 600, "仙玉兑换灵石未到账");
assert(state.monetization.orders[0].currency === "xian_yu", "仙玉兑换订单币种错误");

/* 6. 存档往返 */
const raw = JSON.stringify(state);
const normalized = WLDP.normalizeState(JSON.parse(raw));
assert(normalized.day === state.day, "存档往返后日期改变");
assert(normalized.inventory.length === state.inventory.length, "存档往返后行囊数量改变");
assert(normalized.customers.length === state.customers.length, "存档往返后客人数量改变");
WLDP.saveGame(state);
const loaded = WLDP.loadGame();
assert(loaded && loaded.day === state.day, "localStorage 存档读回失败");
assert(loaded.player.techniques.includes("suan_pan"), "存档读回后本事丢失");
assert(Number.isFinite(loaded.player.debt), "存档读回后因果债丢失");
assert(loaded.player.xianYu === state.player.xianYu, "存档读回后仙玉丢失");
assert(loaded.monetization.cards.card_lifetime.lifetime === true, "存档读回后终身卡丢失");
assert(loaded.monetization.orders.length >= 4, "存档读回后订单记录丢失");
const account = WLDP.accounts.getActive().account;
assert(account && account.slots.length === 2, "账号没有固定两个存档位");
assert(WLDP.accounts.listSlots(account.id).length === 2, "账号存档位列表不是两个");
const independent = JSON.parse(JSON.stringify(state));
independent.player.xianYu = 7;
independent.monetization.cards = {};
independent.monetization.purchased = {};
const slotTwo = WLDP.accounts.saveSlot(independent, account.id, 2);
assert(slotTwo.ok, "第二存档位保存失败：" + slotTwo.error);
assert(WLDP.accounts.listSlots(account.id).filter((s) => !s.empty).length >= 2, "第二存档位未写入");
const slotTwoState = WLDP.accounts.loadSlot(account.id, 2);
assert(slotTwoState && slotTwoState.day === state.day, "第二存档位读取失败");
assert(slotTwoState.player.xianYu === 7, "第二存档没有保持自己的仙玉");
assert(!slotTwoState.monetization.cards.card_lifetime, "第二存档错误继承了第一档的终身卡");
const slotOneState = WLDP.accounts.loadSlot(account.id, 1);
assert(slotOneState.player.xianYu === state.player.xianYu, "第一存档仙玉被第二档污染");
assert(slotOneState.monetization.cards.card_lifetime.lifetime === true, "第一存档终身卡丢失");
const secondAccount = WLDP.accounts.createAccount("测试二号");
assert(secondAccount.ok, "新建本机账号失败");
assert(WLDP.accounts.getActive().account.id === secondAccount.account.id, "新账号没有切为当前账号");
assert(!WLDP.accounts.createAccount("测试三号").ok, "本机允许了超过两个账号");
assert(WLDP.accounts.switchAccount(account.id).ok, "切回原账号失败");
assert(WLDP.accounts.getActive().account.id === account.id, "切回原账号后当前账号不对");

/* 7. 连续经营十二日 */
state = reset();
state.player.base.insight = 12;
state.player.base.luck = 10;
for (let day = 0; day < 12; day += 1) {
  let guard = 0;
  while (state.actions > 0 && guard++ < 14) {
    const customer = state.customers.find((c) => !c.resolved);
    if (!customer) break;
    const opened = G.openCustomer(customer.uid);
    if (!opened.ok) break;
    if (!customer.appraised && !customer.appraiseFailed) G.appraiseCustomer(customer.uid);
    if (customer.caseInfo && customer.appraised && customer.caseInfo.verdict === "illegal") {
      G.freezeCustomer(customer.uid);
    } else if (customer.caseInfo && customer.appraised && customer.caseInfo.verdict === "suspect") {
      if (state.player.stones >= customer.ask) G.acceptCustomer(customer.uid);
      else G.declineCustomer(customer.uid);
    } else if (customer.fakeRevealed) {
      G.declineCustomer(customer.uid);
    } else if (state.player.stones >= customer.ask) {
      G.acceptCustomer(customer.uid);
    } else {
      G.declineCustomer(customer.uid);
    }
  }
  if (state.actions > 0) G.meditate();
  let breakGuard = 0;
  while (G.getRealmProgress().ready && breakGuard++ < 8) {
    G.attemptBreakthrough();
  }
  const candidate = G.getPurifyCandidates()[0];
  if (candidate && state.actions > 0) G.purifyItem(candidate.inst.uid);
  const result = G.endDay();
  assert(result.ok, "第 " + (day + 1) + " 夜收铺失败：" + result.error);
  if (!result.ok || result.death) break;
  finite("经营第" + (day + 1) + "夜");
}
assert(state.day >= 13, "十二夜模拟未推进日期，当前第 " + state.day + " 夜");
assert(state.customers.length >= 2, "新一天客人不足");
assert(state.flags.storySeen.includes("beat_coffin"), "开棺剧情未触发");
assert(state.flags.storySeen.includes("beat_chen"), "陈阿婆剧情未触发");
assert(state.flags.suJianweiAwake === true, "苏见微没有同行");
assert(state.companions.su_jianwei.unlocked === true, "同行状态未记录");

/* 7.5 机型分档：120 / 60 / 30 */
if (WLDP.performance) {
  assert(WLDP.performance.classifyModel("iPhone 15 Pro").fps === 120, "iPhone 15 Pro 未分到 120 帧");
  assert(WLDP.performance.classifyModel("Galaxy S24 Ultra").fps === 120, "Galaxy S24 Ultra 未分到 120 帧");
  assert(WLDP.performance.classifyModel("iPhone 12").fps === 60, "iPhone 12 未分到 60 帧");
  assert(WLDP.performance.classifyModel("REDMI A5").fps === 30, "REDMI A5 未分到 30 帧");
}

/* 7.6 新手教程状态机 */
state = reset();
WLDP.tutorial.start();
assert(state.tutorial.active && state.tutorial.step === 0, "教程没有从第一步开始");
WLDP.tutorial.onAction("open-customer");
assert(state.tutorial.step === 1, "教程没有推进到鉴价");
WLDP.tutorial.onAction("appraise");
assert(state.tutorial.step >= 3, "鉴价失败时没有跳过冻结步");
WLDP.tutorial.skip();
assert(state.tutorial.completed && state.flags.tutorialSeen, "教程跳过状态没有写入");

/* 8. 催赎帖：没发帖不得转死当，当期顺延 */
state = reset();
const reminderPawn = WLDP.itemInstance("jiu_deng", { source: "催赎帖测试" });
reminderPawn.status = "pawned";
reminderPawn.pawn = {
  owner: "测试当主",
  dueDay: state.day,
  term: 3,
  principal: 10,
  interest: 0.1,
  templateId: "geng_fu",
  reminderSent: false,
  reminderDay: null
};
state.inventory.push(reminderPawn);
state.actions = 0;
const extended = G.endDay();
assert(extended.ok, "催赎帖顺延测试收铺失败");
assert(reminderPawn.status === "pawned", "未发催赎帖的活当被错误转成死当");
assert(reminderPawn.pawn.dueDay === 4, "未发催赎帖未顺延三日，当前到期日 " + reminderPawn.pawn.dueDay);
assert(G.sendReminder(reminderPawn.uid).ok, "顺延后发催赎帖失败");

/* 9. 寿元耗尽 */
state = reset();
state.player.lifespan = 0.01;
state.actions = 0;
const death = G.endDay();
assert(death.ok && death.death, "寿元耗尽未触发终局");
assert(state.flags.dead === true, "终局标记缺失");

console.log("万灵当铺 · 引擎冒烟测试");
console.log("  日程、当票、鉴物、修行、斗法、夜巡、修缮、存档、终局均已跑通");
if (errors.length) {
  console.error("失败 " + errors.length + " 项：");
  errors.forEach((message) => console.error("  x " + message));
  process.exit(1);
}
console.log("全部通过。");
