/* =========================================================
   万灵当铺 · 数据完整性校验
   node tests/validate-data.js
   ========================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const ctx = { console, structuredClone };
ctx.window = {};
ctx.window.window = ctx.window;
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
  "js/data/story.js"
].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), ctx, { filename: file });
});

const DATA = ctx.window.WLDP.DATA;
const errors = [];
const warnings = [];
const assert = (condition, message) => { if (!condition) errors.push(message); };
const warn = (condition, message) => { if (!condition) warnings.push(message); };

const itemIds = new Set(DATA.items.map((i) => i.id));
const customerIds = new Set(DATA.customers.map((c) => c.id));
const eventIds = new Set(DATA.events.map((e) => e.id));
const enemyIds = new Set(DATA.enemies.map((e) => e.id));
const areaIds = new Set(DATA.areas.map((a) => a.id));
const rarityIds = new Set(DATA.rarities.map((r) => r.id));
const categoryIds = new Set(DATA.categories.map((c) => c.id));
const techniqueIds = new Set(DATA.techniques.map((t) => t.id));
const objectiveIds = new Set(DATA.objectives.map((o) => o.id));

function unique(label, list) {
  const seen = new Set();
  list.forEach((entry) => {
    if (seen.has(entry.id)) errors.push(label + " 重复 id：" + entry.id);
    seen.add(entry.id);
  });
}
unique("物品", DATA.items);
unique("客人", DATA.customers);
unique("事件", DATA.events);
unique("敌人", DATA.enemies);
unique("区域", DATA.areas);
unique("法门", DATA.techniques);
unique("目标", DATA.objectives);

function checkItem(id, where) {
  assert(itemIds.has(id), where + " 引用了不存在的物品：" + id);
}

function collectItemIds(effects) {
  const ids = [];
  if (!effects) return ids;
  if (typeof effects.item === "string") ids.push(effects.item);
  if (Array.isArray(effects.item)) ids.push.apply(ids, effects.item);
  if (Array.isArray(effects.items)) ids.push.apply(ids, effects.items);
  return ids;
}

const allowedUse = new Set(["cultivation", "spirit", "stones", "hp", "mp", "lifespan", "insight", "luck", "trade", "maxHp", "maxMp"]);
const allowedEquip = new Set(["atk", "def", "maxHp", "maxMp", "insight", "luck", "trade", "hp", "mp"]);

DATA.items.forEach((item) => {
  assert(item.id && item.name && item.glyph, "物品缺少基础字段：" + (item.id || "?"));
  assert(categoryIds.has(item.category), item.id + " 物类无效：" + item.category);
  assert(rarityIds.has(item.rarity), item.id + " 品阶无效：" + item.rarity);
  assert(Number.isFinite(item.price) && item.price >= 0, item.id + " 价格无效");
  assert(Number.isFinite(item.qi) && item.qi >= 0, item.id + " 灵气无效");
  assert(item.desc && item.lore, item.id + " 缺少描述或典故");
  if (item.use) {
    Object.keys(item.use).forEach((key) => {
      if (key === "text") return;
      assert(allowedUse.has(key), item.id + " use 含未知效果：" + key);
      assert(typeof item.use[key] === "number", item.id + " use." + key + " 不是数字");
    });
  }
  if (item.equip) {
    assert(["weapon", "charm"].includes(item.equip.slot), item.id + " 装备槽无效");
    Object.keys(item.equip.bonus || {}).forEach((key) => {
      assert(allowedEquip.has(key), item.id + " equip 含未知属性：" + key);
      assert(typeof item.equip.bonus[key] === "number", item.id + " equip." + key + " 不是数字");
    });
  }
  if (item.quest) {
    assert(item.noSell === true, item.id + " 为任务物，应设置 noSell");
    assert(item.noPurify === true, item.id + " 为任务物，应设置 noPurify");
  }
});

DATA.startingItems.forEach((id) => checkItem(id, "startingItems"));
assert(DATA.startingItems.length >= 2, "初始物品过少");

DATA.customers.forEach((customer) => {
  assert(customer.name && customer.glyph && customer.title, customer.id + " 缺少客人基础字段");
  assert(Array.isArray(customer.items) && customer.items.length > 0, customer.id + " 没有货品");
  assert(Array.isArray(customer.ask) && customer.ask.length === 2 && customer.ask[0] <= customer.ask[1], customer.id + " 开价区间无效");
  assert(["pawn", "buyout", "either"].includes(customer.type), customer.id + " 当型无效");
  assert(Array.isArray(customer.term) && customer.term[0] <= customer.term[1], customer.id + " 当期无效");
  assert(Array.isArray(customer.intros) && customer.intros.length > 0, customer.id + " 缺少台词");
  customer.items.forEach((id) => {
    checkItem(id, "客人 " + customer.id);
    const item = DATA.itemById[id];
    const isCaseItem = Boolean(customer.case && (item.category === "fate" || item.id === "xu_ming_qi"));
    const allowedFate = Boolean(item && item.category === "fate" && !item.quest);
    const storyOnly = Boolean(customer.storyOnly);
    warn(!item || (!item.quest && !item.noSell) || isCaseItem || allowedFate || storyOnly, customer.id + " 的货池含任务/不可售物品 " + id);
  });
  if (customer.unique) assert(Number.isFinite(customer.minDay), customer.id + " 唯一客人应设置 minDay");
});

DATA.areas.forEach((area) => {
  assert(area.name && area.glyph && area.desc, area.id + " 缺少区域字段");
  const req = area.unlock || {};
  if (req.realm != null) assert(DATA.realms[req.realm], area.id + " 解锁境界无效");
  if (req.item) checkItem(req.item, "区域 " + area.id);
  if (req.flag) assert(typeof req.flag === "string", area.id + " 解锁 flag 无效");
});

DATA.events.forEach((event) => {
  assert(areaIds.has(event.area), event.id + " 所属区域无效");
  assert(event.title && event.sigil, event.id + " 缺少标题/符号");
  assert(Array.isArray(event.text) && event.text.length > 0, event.id + " 缺少事件文本");
  assert(Array.isArray(event.choices) && event.choices.length > 0, event.id + " 缺少选项");
  assert(Number.isFinite(event.weight) && event.weight > 0, event.id + " 权重无效");
  event.choices.forEach((choice, index) => {
    const where = event.id + " 选项 " + index;
    assert(choice.label, where + " 缺少标题");
    if (choice.check) {
      assert(["insight", "luck", "trade", "atk"].includes(choice.check.stat), where + " 判定属性无效");
      assert(Number.isFinite(choice.check.base), where + " 判定基础概率无效");
      assert(choice.success && choice.fail, where + " 判定缺少成败结果");
    }
    if (choice.battle) assert(enemyIds.has(choice.battle), where + " 战斗引用无效");
    if (choice.require) {
      if (choice.require.item) checkItem(choice.require.item, where + " require");
      if (choice.require.realm != null) assert(DATA.realms[choice.require.realm], where + " require 境界无效");
    }
    ["result", "success", "fail"].forEach((key) => {
      const outcome = choice[key];
      if (!outcome) return;
      collectItemIds(outcome.effects).forEach((id) => checkItem(id, where + " " + key));
      if (outcome.battle) assert(enemyIds.has(outcome.battle), where + " " + key + " 战斗引用无效");
    });
  });
});

DATA.storyBeats.forEach((beat) => {
  assert(Number.isFinite(beat.day) && beat.day >= 1, beat.id + " 天数无效");
  assert(beat.title && beat.glyph, beat.id + " 缺少标题/符号");
  assert(Array.isArray(beat.paragraphs) && beat.paragraphs.length > 0, beat.id + " 缺少段落");
  const effects = beat.effects || {};
  collectItemIds(effects).forEach((id) => checkItem(id, "剧情 " + beat.id));
  if (effects.spawnCustomer) {
    const spawnId = typeof effects.spawnCustomer === "string" ? effects.spawnCustomer : effects.spawnCustomer.id;
    assert(customerIds.has(spawnId), beat.id + " 引用了不存在的客人：" + spawnId);
    if (typeof effects.spawnCustomer === "object" && effects.spawnCustomer.itemId) {
      checkItem(effects.spawnCustomer.itemId, beat.id + " 指定货品");
    }
  }
});
unique("剧情", DATA.storyBeats);

DATA.enemies.forEach((enemy) => {
  assert(enemy.name && enemy.glyph && enemy.sub, enemy.id + " 缺少敌人字段");
  assert(enemy.hp > 0 && enemy.atk > 0, enemy.id + " 属性无效");
  (enemy.drops || []).forEach((drop) => {
    checkItem(drop.id, "敌人 " + enemy.id);
    assert(drop.chance > 0 && drop.chance <= 1, enemy.id + " 掉落概率无效");
  });
});

DATA.techniques.forEach((tech) => {
  assert(tech.name && tech.glyph, tech.id + " 缺少法门字段");
  assert(DATA.realms[tech.realmReq], tech.id + " 境界要求无效");
  if (!tech.starting) assert(tech.cost && Number.isFinite(tech.cost.stones) && Number.isFinite(tech.cost.spirit), tech.id + " 缺少参悟消耗");
});
assert(DATA.techniques.filter((t) => t.starting).length >= 1, "至少需要一个初始法门");
assert(DATA.techniques.some((t) => t.starting), "缺少初始法门");
assert(techniqueIds.has("jian_jia_tong"), "缺少初始法门 jian_jia_tong");

DATA.upgrades.forEach((upgrade) => {
  assert(upgrade.max > 0 && upgrade.base && Number.isFinite(upgrade.base.stones), upgrade.id + " 修缮配置无效");
  assert(upgrade.growth > 1, upgrade.id + " 成长系数应大于 1");
});

DATA.objectives.forEach((objective) => {
  assert(typeof objective.check === "function", objective.id + " 缺少检查函数");
  assert(objective.reward && typeof objective.reward === "object", objective.id + " 缺少奖励");
  try {
    objective.check({ day: 1, player: { realm: 0 }, stats: {}, shop: { upgrades: {} } });
  } catch (err) {
    errors.push(objective.id + " 检查函数在空状态下抛错：" + err.message);
  }
});
assert(DATA.objectives.length >= 5, "目标数量过少");
assert(DATA.areas.length >= 4, "区域数量过少");
assert(DATA.storyBeats.length >= 3, "章节节点数量过少");
assert(DATA.items.length >= 30, "物品数量过少，框架示例不完整");
assert(DATA.deviceProfiles && DATA.deviceProfiles.tiers.length === 3, "机型分档必须为 30/60/120 三档");
DATA.deviceProfiles.tiers.forEach((tier) => {
  assert([30, 60, 120].includes(tier.fps), "机型分档帧率无效：" + tier.id);
  assert(tier.patterns.length > 0, "机型分档缺少规则：" + tier.id);
  tier.patterns.forEach((pattern) => {
    try { new RegExp(pattern, "i"); } catch (err) { errors.push("机型规则正则无效：" + tier.id + " / " + pattern); }
  });
});
assert(DATA.canon && DATA.canon.rules.length === 3, "原著三规矩缺失");
assert(DATA.canon.volumes && DATA.canon.volumes.length >= 5, "百章卷目不足五卷");
assert(DATA.canon.characters.length >= 10, "原著人物设定过少");
assert(Array.isArray(DATA.canon.chapters) && DATA.canon.chapters.length === 100, "百章细目不足 100 章");
assert(DATA.canon.relationships.length >= 20, "人物关系数量过少");
const canonEndpoints = new Set([].concat(DATA.canon.characters.map((p) => p.id), DATA.canon.factions.map((f) => f.id)));
DATA.canon.relationships.forEach((rel) => {
  assert(canonEndpoints.has(rel.from) && canonEndpoints.has(rel.to), "人物关系指向不存在：" + rel.from + " → " + rel.to);
  assert(rel.label && rel.note, "人物关系缺少标签或说明：" + rel.from + " → " + rel.to);
});
DATA.canon.chapters.forEach((chapter, index) => {
  assert(chapter.n === index + 1, "百章细目编号不连续：" + chapter.n);
  assert(chapter.title && chapter.summary, "百章细目缺少标题或摘要：" + chapter.n);
});

assert(DATA.monetization, "缺少仙市商品表");
assert(DATA.monetization.products.length >= 20, "仙市商品过少");
assert(DATA.monetization.cards.some((p) => p.cardType === "week"), "缺少周卡");
assert(DATA.monetization.cards.some((p) => p.cardType === "month"), "缺少月卡");
assert(DATA.monetization.cards.some((p) => p.cardType === "lifetime"), "缺少终身卡");
const productIds = new Set();
DATA.monetization.products.forEach((product) => {
  assert(product.id && !productIds.has(product.id), "仙市商品 id 重复或缺失：" + product.id);
  productIds.add(product.id);
  assert(product.name && product.glyph && product.tagline, "仙市商品缺少名称/图记/短句：" + product.id);
  const hasCny = Number.isFinite(product.priceCny) && product.priceCny > 0;
  const hasXianYu = Number.isFinite(product.priceXianYu) && product.priceXianYu > 0;
  assert(hasCny || hasXianYu, "仙市商品价格无效：" + product.id);
  assert(["card", "recharge", "gift", "exchange"].includes(product.kind), "仙市商品类型无效：" + product.id);
  assert(DATA.monetization.productById[product.id] === product, "仙市商品索引缺失：" + product.id);
  if (product.kind === "card") {
    assert(product.durationDays > 0, "卡权益缺少持续天数：" + product.id);
    assert(product.daily && Object.keys(product.daily).length, "卡权益缺少每日奖励：" + product.id);
  }
  (product.contents && product.contents.items || []).forEach((id) => checkItem(id, "仙市商品 " + product.id));
  if (product.requires) {
    if (product.requires.realm != null) assert(DATA.realms[product.requires.realm], "仙市境界要求无效：" + product.id);
    if (product.requires.shopTier != null) assert(product.requires.shopTier >= 1 && product.requires.shopTier <= 5, "仙市铺界要求无效：" + product.id);
  }
});
assert(DATA.monetization.products.some((p) => p.kind === "recharge"), "缺少充值档位");
assert(DATA.monetization.products.some((p) => p.kind === "exchange"), "缺少仙玉兑换商品");
assert(DATA.monetization.products.filter((p) => p.group === "realm").length >= 8, "破境礼包不足八档");

console.log("万灵当铺 · 数据校验");
console.log("  物品 " + DATA.items.length + " / 客人 " + DATA.customers.length + " / 事件 " + DATA.events.length + " / 区域 " + DATA.areas.length);
console.log("  法门 " + DATA.techniques.length + " / 敌人 " + DATA.enemies.length + " / 剧情节点 " + DATA.storyBeats.length);
console.log("  仙市商品 " + DATA.monetization.products.length + " / 人物关系 " + DATA.canon.relationships.length + " / 百章细目 " + DATA.canon.chapters.length);
if (warnings.length) {
  console.log("警告 " + warnings.length + "：");
  warnings.forEach((message) => console.log("  ! " + message));
}
if (errors.length) {
  console.error("错误 " + errors.length + "：");
  errors.forEach((message) => console.error("  x " + message));
  process.exit(1);
}
console.log("数据完整，所有引用均可解析。");
