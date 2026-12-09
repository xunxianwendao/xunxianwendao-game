/* =========================================================
   万灵当铺 · 界面与交互
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;
  const G = WLDP.game;
  const UI = WLDP.ui = WLDP.ui || {};

  const h = U.escapeHtml;

  UI.started = false;
  UI.view = "shop";
  UI.modal = null;
  UI.invCat = "all";
  UI.invStatus = "all";
  UI.codexTab = "items";
  UI.shopTab = "desk";
  UI.drawerOpen = false;
  UI.rechargeTab = "cards";
  UI.payMethod = "simulation";
  UI.loadedState = null;
  UI.lastSaved = 0;
  UI.saveError = "";
  UI.busy = false;
  UI.nightTimer = null;

  function S() { return WLDP.state; }
  function $(id) { return document.getElementById(id); }
  function hasState() { return Boolean(WLDP.state); }
  function pct(value, max) { return max > 0 ? U.clamp((value / max) * 100, 0, 100) : 0; }

  function rarityClass(rarity) {
    return "r-" + U.clamp(Number(rarity) || 0, 0, 5);
  }

  function rarityName(rarity) {
    const item = DATA.rarityById[rarity];
    return item ? item.name : "凡品";
  }

  function categoryName(id) {
    return G.getCategoryName(id);
  }

  function resourceChip(label, value, suffix, accent) {
    return `<div class="res-chip${accent ? " accent" : ""}"><span>${h(label)}</span><b>${h(value)}${suffix ? `<small>${h(suffix)}</small>` : ""}</b></div>`;
  }

  function bar(label, value, max, cls) {
    const width = pct(value, max);
    return `<div class="bar-row"><span>${h(label)}</span><div class="bar-track"><div class="bar-fill ${cls}" style="width:${width}%"></div></div><span class="bar-num">${U.round(value)}/${U.round(max)}</span></div>`;
  }

  function itemStatusText(inst) {
    if (!inst) return "";
    if (inst.status === "pawned") return inst.pawn ? "活当 · 第 " + inst.pawn.dueDay + " 日到期" : "活当";
    if (inst.status === "equipped") return "已祭炼";
    if (inst.deadPawn) return "死当归铺";
    return "在库";
  }

  function itemStatusClass(inst) {
    if (!inst) return "";
    if (inst.status === "pawned") return "pawn";
    if (inst.status === "equipped") return "equip";
    return "";
  }

  function techniqueEffectText(tech) {
    if (!tech) return "";
    if (tech.passiveText) return tech.passiveText;
    if (tech.active) {
      if (tech.active.type === "damage") return "斗法中造成 " + tech.active.power + " 倍攻击伤害，耗灵力 " + tech.active.mp + "。";
      if (tech.active.type === "heal") return "斗法中回复 " + U.pct(tech.active.power) + " 气血，耗灵力 " + tech.active.mp + "。";
    }
    return tech.desc || "";
  }

  /* =========================================================
     标题页
     ========================================================= */
  function refreshTitle() {
    const tutorialRoot = $("tutorial-root");
    if (tutorialRoot) tutorialRoot.innerHTML = "";
    const vfxRoot = $("vfx-root");
    if (vfxRoot) vfxRoot.innerHTML = "";
    WLDP.accounts.init();
    const active = WLDP.accounts.getActive();
    const slots = active.account ? WLDP.accounts.listSlots(active.account.id) : [];
    const save = active.account ? WLDP.accounts.loadSlot(active.account.id, active.slotId) : null;
    UI.loadedState = save;
    const enter = $("btn-enter");
    const fresh = $("btn-new");
    const hint = $("save-hint");
    const slotButton = $("btn-slots");
    if (!enter || !fresh || !hint) return;
    if (save) {
      enter.textContent = "继续旧账";
      fresh.hidden = false;
      fresh.textContent = "另开新档";
      const realm = DATA.realms[save.player.realm] || DATA.realms[0];
      const slotText = slots.map((slot) => "存档" + slot.id + "：" + (slot.empty ? "空" : "第" + slot.day + "夜")).join(" · ");
      hint.textContent = "账号 " + active.account.name + " · " + slotText + " · 当前存档位 " + active.slotId;
    } else {
      enter.textContent = "推门入铺";
      fresh.hidden = false;
      fresh.textContent = "选择存档位";
      const hasOther = slots.some((slot) => !slot.empty);
      hint.textContent = hasOther
        ? "当前存档位为空 · 账号 " + active.account.name + " · 点「选择存档位」读取另一档"
        : "尚无旧账 · 此间事，从今夜起";
    }
    if (slotButton) slotButton.textContent = "账号 · " + active.account.name + " · 双存档";
    $("title-screen").hidden = false;
    $("game-shell").hidden = true;
  }

  /* =========================================================
     整体渲染
     ========================================================= */
  function renderAll() {
    if (!UI.started || !hasState()) {
      renderModal();
      return;
    }
    const s = S();
    $("title-screen").hidden = true;
    $("game-shell").hidden = false;
    document.title = "第 " + s.day + " 夜 · 寻仙问道";
    renderPlayerCard();
    renderSideShop();
    renderTopbar();
    renderNav();
    renderDrawer();
    renderView();
    renderJournal();
    renderSaveState();
    renderModal();
    renderTutorial();
  }

  function renderNav() {
    const s = S();
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === UI.view);
    });
    const count = $("nav-inventory-count");
    if (count) count.textContent = String(s.inventory.length);
    const rechargeCount = $("nav-recharge-count");
    if (rechargeCount) {
      const claim = G.getCardClaimState ? G.getCardClaimState() : { canClaim: false };
      rechargeCount.hidden = !claim.canClaim;
      rechargeCount.textContent = claim.canClaim ? "礼" : "";
    }
  }

  /* ---------------- 系统抽屉 / 邮件 / 灵宠 / 灵器 ---------------- */
  function extraData() {
    return DATA.extras || { mails: [], pets: [], artifacts: [] };
  }

  function unreadMailCount() {
    if (!hasState()) return 0;
    const s = S();
    const flags = s.flags || {};
    const read = Array.isArray(flags.mailRead) ? flags.mailRead : [];
    return extraData().mails.filter((m) => !read.includes(m.id)).length;
  }

  function petView() {
    const s = S();
    const flags = s.flags || {};
    const pet = flags.pet || { id: "deng_mao", level: 1 };
    const def = extraData().pets.find((p) => p.id === pet.id) || extraData().pets[0];
    return { def, level: Math.max(1, Number(pet.level) || 1), cost: 18 + (Number(pet.level) || 1) * 12 };
  }

  function artifactView() {
    const s = S();
    const levels = (s.flags && s.flags.artifacts) || {};
    return extraData().artifacts.map((def) => {
      const level = Math.max(1, Math.min(def.max, Number(levels[def.id]) || 1));
      return Object.assign({}, def, { level, cost: def.baseCost + level * 18 });
    });
  }

  function renderDrawer() {
    const root = $("drawer-root");
    if (!root) return;
    if (!UI.started || !hasState()) {
      root.innerHTML = "";
      return;
    }
    const s = S();
    const unread = unreadMailCount();
    const pet = petView();
    const open = Boolean(UI.drawerOpen);
    root.innerHTML = `
      <div class="drawer-backdrop${open ? " is-open" : ""}" data-action="close-drawer"></div>
      <aside class="system-drawer${open ? " is-open" : ""}" aria-label="系统菜单" aria-hidden="${open ? "false" : "true"}">
        <div class="drawer-head">
          <div>
            <p class="eyebrow">寻仙问道 · 青石镇</p>
            <h3>铺中诸事</h3>
          </div>
          <button class="drawer-close" type="button" data-action="close-drawer" aria-label="收起菜单">×</button>
        </div>
        <div class="drawer-profile">
          <span class="dp-seal">${h((s.player.name || "沈").slice(0, 1))}</span>
          <div><b>${h(s.player.name)} · 万灵当铺</b><small>第 ${s.day} 夜 · 铺界第 ${G.shopTier()} 重 · ${h(DATA.realms[s.player.realm].name)}</small></div>
        </div>
        <div class="drawer-section">
          <div class="drawer-section-title"><span>系统</span><span>各归其位</span></div>
          <button class="drawer-item" type="button" data-action="open-mail">
            <span class="drawer-icon">信</span>
            <span class="drawer-item-copy"><b>邮件</b><small>账房、木匠铺与旧人来信</small></span>
            ${unread ? `<span class="drawer-badge">${unread}</span>` : ""}
          </button>
          <button class="drawer-item" type="button" data-action="open-pets">
            <span class="drawer-icon">宠</span>
            <span class="drawer-item-copy"><b>灵宠</b><small>${h(pet.def.name)} · ${pet.level} 级 · ${h(pet.def.bonus)}</small></span>
          </button>
          <button class="drawer-item" type="button" data-action="open-artifacts">
            <span class="drawer-icon">器</span>
            <span class="drawer-item-copy"><b>灵器升级 · 进阶</b><small>铜印、算盘与镇纸</small></span>
          </button>
        </div>
        <div class="drawer-section">
          <div class="drawer-section-title"><span>设置</span><span>统一入口</span></div>
          <button class="drawer-item" type="button" data-action="open-settings">
            <span class="drawer-icon">设</span>
            <span class="drawer-item-copy"><b>设置</b><small>声音 / 画质 / 账号 / 须知</small></span>
          </button>
          <button class="drawer-item" type="button" data-action="open-account">
            <span class="drawer-icon">档</span>
            <span class="drawer-item-copy"><b>账号与存档</b><small>双存档、导出与导入</small></span>
          </button>
        </div>
        <div class="drawer-section">
          <div class="drawer-section-title"><span>铺务</span><span>切换板块</span></div>
          <button class="drawer-item" type="button" data-view="shop"><span class="drawer-icon">当</span><span class="drawer-item-copy"><b>当铺</b><small>铺面 / 账目 / 夜巡</small></span></button>
          <button class="drawer-item" type="button" data-view="cultivation"><span class="drawer-icon">修</span><span class="drawer-item-copy"><b>修行</b><small>境界、法门、突破</small></span></button>
          <button class="drawer-item" type="button" data-view="inventory"><span class="drawer-icon">囊</span><span class="drawer-item-copy"><b>行囊</b><small>旧物与当票</small></span></button>
          <button class="drawer-item" type="button" data-view="records"><span class="drawer-icon">录</span><span class="drawer-item-copy"><b>手记</b><small>纪事与百章</small></span></button>
        </div>
        <div class="drawer-foot">灯要有人添油，账要有人来算。<br />—— 沈望山</div>
      </aside>`;
  }

  function closeDrawer() {
    UI.drawerOpen = false;
    renderDrawer();
  }

  function mailModal() {
    const s = S();
    const flags = s.flags || {};
    const read = Array.isArray(flags.mailRead) ? flags.mailRead : [];
    const claimed = Array.isArray(flags.mailClaimed) ? flags.mailClaimed : [];
    return modalFrame({
      title: "邮件",
      kicker: "铺中诸事 · 来信",
      sub: "账房、木匠铺与旧人留下的信",
      body: `<div class="mail-list">${extraData().mails.map((m) => `
        <article class="mail-item${read.includes(m.id) ? "" : " is-unread"}">
          <div class="mail-item-head"><b>${h(m.subject)}</b><span>${h(m.sender)} · ${h(m.time)}</span></div>
          <p>${h(m.body)}</p>
          <div class="system-meta"><span class="mail-reward">${h(m.reward.stones || 0)} 灵石 · ${h(m.reward.spirit || 0)} 功德</span>
          ${claimed.includes(m.id) ? '<span class="tag">已领取</span>' : `<button class="btn btn-ghost btn-small" data-action="mail-claim" data-id="${h(m.id)}">领取</button>`}</div>
        </article>`).join("")}</div>`
    });
  }

  function petsModal() {
    const pet = petView();
    return modalFrame({
      title: "灵宠",
      kicker: "铺中诸事 · 灵宠护主",
      sub: "灵宠会趴在柜台边，替你看着铺子",
      body: `<div class="system-grid">${extraData().pets.map((p) => {
        const active = p.id === pet.def.id;
        return `<article class="system-card${active ? " is-active" : ""}">
          <div class="system-card-head"><span class="system-glyph">${h(p.glyph)}</span><div><h4>${h(p.name)}</h4><small>${active ? "当前护主" : "可召唤"}</small></div></div>
          <p>${h(p.desc)}</p>
          <div class="system-meta"><span>${h(p.bonus)}</span><span>${active ? "Lv." + pet.level : ""}</span></div>
          <div class="system-actions">${active
            ? `<button class="btn btn-primary btn-small" data-action="pet-upgrade">升灵 · ${pet.cost} 灵石</button>`
            : `<button class="btn btn-ghost btn-small" data-action="pet-select" data-id="${h(p.id)}">召唤</button>`}</div>
        </article>`;
      }).join("")}</div>
      <p class="ledger-note">升级会永久增加灵宠等级；当前版本先接入护主与升级，战斗技能后续再展开。</p>`
    });
  }

  function artifactsModal() {
    const list = artifactView();
    return modalFrame({
      title: "灵器升级 · 进阶",
      kicker: "铺中诸事 · 器",
      sub: "铜印、算盘与镇纸，各管一门",
      body: `<div class="system-grid">${list.map((a) => `
        <article class="system-card">
          <div class="system-card-head"><span class="system-glyph">${h(a.glyph)}</span><div><h4>${h(a.name)}</h4><small>Lv.${a.level} / ${a.max}</small></div></div>
          <p>${h(a.desc)}</p>
          <div class="system-meta"><span>${h(a.statName)} +${a.level}</span><span>${a.level >= a.max ? "已到顶" : a.cost + " 灵石"}</span></div>
          <div class="system-actions">${a.level >= a.max ? '<span class="tag tag-gold">已进阶</span>' : `<button class="btn btn-ghost btn-small" data-action="artifact-upgrade" data-id="${h(a.id)}">升级 · ${a.cost} 灵石</button>`}</div>
        </article>`).join("")}</div>
      <p class="ledger-note">升级会提升对应基础属性：经商 / 眼力 / 气运。</p>`
    });
  }

  function settingsModal() {
    const muted = WLDP.audio ? WLDP.audio.muted() : false;
    return modalFrame({
      title: "设置",
      kicker: "系统 · 统一入口",
      sub: "声音、画质、账号与说明都在这里",
      body: `<div class="settings-list">
        <div class="settings-row"><div><b>背景音乐</b><small>默认关闭；需要时再开</small></div><button class="btn btn-ghost btn-small" data-action="toggle-bgm">${WLDP.audio && WLDP.audio.bgmEnabled() ? "已开启 · 关闭" : "已关闭 · 打开"}</button></div>
        <div class="settings-row"><div><b>点击音效</b><small>按钮、卡片与水波音</small></div><button class="btn btn-ghost btn-small" data-action="toggle-audio">${muted ? "已关闭 · 打开" : "已开启 · 关闭"}</button></div>
        <div class="settings-row"><div><b>帧率与画质</b><small>自动 / 30 / 60 / 120 帧</small></div><button class="btn btn-ghost btn-small" data-action="open-performance">进入</button></div>
        <div class="settings-row"><div><b>账号与存档</b><small>双存档、导出与导入</small></div><button class="btn btn-ghost btn-small" data-action="open-account">进入</button></div>
        <div class="settings-row"><div><b>掌柜须知</b><small>三条规矩与操作说明</small></div><button class="btn btn-ghost btn-small" data-action="open-help">翻看</button></div>
      </div>
      <p class="ledger-note">设置不再分散在顶栏；顶栏只保留左上角系统菜单。</p>`
    });
  }

  function renderPlayerCard() {
    const s = S();
    const d = G.derived();
    const realm = DATA.realms[s.player.realm];
    const hp = U.clamp(s.player.hp, 0, d.maxHp);
    const mp = U.clamp(s.player.mp, 0, d.maxMp);
    const el = $("player-card");
    if (!el) return;
    el.innerHTML = `
      <div class="player-top">
        <span class="player-name">${h(s.player.name)}</span>
        <span class="player-realm">${h(realm.name)}</span>
      </div>
      <div class="bars">
        ${bar("气血", hp, d.maxHp, "hp")}
        ${bar("灵力", mp, d.maxMp, "mp")}
      </div>
      <div class="player-under">
        <span>寿元 <b>${G.lifespanText()}</b></span>
        <span>声望 <b>${s.player.reputation}</b></span>
      </div>
      <div class="player-under player-debt">
        <span>因果债 <b>${s.player.debt || 0}</b></span>
        <span>${s.companions && s.companions.su_jianwei.unlocked ? "同铺 · 苏见微 · 剑心" + s.companions.su_jianwei.swordHeart + "层" : "铺中只你一人"}</span>
      </div>`;
  }

  function renderSideShop() {
    const el = $("side-shop");
    if (!el) return;
    const s = S();
    const tier = G.shopTier();
    const maxR = DATA.rarityById[G.maxRarity()];
    el.innerHTML = `
      <div class="shop-level">
        <span class="eyebrow">青石镇 · 分号</span>
        <strong>铺界第 ${tier} 重</strong>
      </div>
      <p>客位 ${DATA.baseGuests + (s.shop.upgrades.facade || 0)} 位 · 可辨${h(maxR.name)}</p>
      <button class="link-btn" data-action="open-upgrades">修缮铺子</button>`;
  }

  function renderTopbar() {
    const s = S();
    const info = U.dateInfo(s.day);
    const weather = U.weather(s.weatherId);
    const timeName = U.timeName(s.actions, s.maxActions);
    const eyebrow = $("date-eyebrow");
    const dayNumber = $("day-number");
    const shichen = $("shichen-label");
    const weatherLine = $("weather-line");
    const pips = $("hour-pips");
    const hourText = $("hour-text");
    const resources = $("resource-row");
    if (!eyebrow) return;
    eyebrow.textContent = "青石镇 · 第 " + s.day + " 夜";
    dayNumber.textContent = String(s.day);
    shichen.textContent = timeName;
    weatherLine.textContent = weather.name + " · " + weather.line;
    pips.innerHTML = Array.from({ length: s.maxActions }, (_, i) => {
      const full = i < s.actions;
      return `<span class="hour-pip${full ? " is-full" : ""}" title="余 ${s.actions} 时辰"></span>`;
    }).join("");
    hourText.textContent = s.actions > 0 ? "余 " + s.actions + " 个时辰 · 接客、修行、夜巡皆耗时" : "时辰已尽 · 请落锁收铺";
    const p = G.getRealmProgress();
    const needSuffix = p.maxed ? "圆满" : "/ " + p.need;
    resources.innerHTML =
      resourceChip("灵石", s.player.stones) +
      resourceChip("功德", s.player.spirit, "", true) +
      resourceChip("修为", s.player.cultivation, needSuffix) +
      resourceChip("寿元", G.lifespanYears().toFixed(1), "年") +
      resourceChip("仙玉", s.player.xianYu || 0, "", true);
  }

  function renderSaveState() {
    const s = S();
    const el = $("save-state");
    if (!el) return;
    const time = UI.lastSaved || s.updatedAt;
    el.textContent = UI.saveError ? "存档失败" : time ? "已存 · " + U.formatTime(time).slice(11) : "自动存档";
    el.title = UI.saveError || (time ? "上次存档：" + U.formatTime(time) : "");
    const dot = document.querySelector(".save-dot");
    if (dot) dot.style.background = UI.saveError ? "#8d3b30" : "#5d8067";
  }

  function renderJournal() {
    const el = $("journal-list");
    if (!el) return;
    const s = S();
    const logs = (s.log || []).slice(-10).reverse();
    if (!logs.length) {
      el.innerHTML = '<div class="journal-empty">铺中尚无事。<br />门外的风，倒像是等不及了。</div>';
      return;
    }
    el.innerHTML = logs.map((log) => `
      <div class="journal-entry type-${h(log.type || "normal")}">
        <span class="j-day">第${log.day}日</span>
        <span class="j-text">${h(log.text)}</span>
      </div>`).join("");
  }

  /* =========================================================
     视图：当铺
     ========================================================= */
  function renderView() {
    const el = $("view");
    if (!el) return;
    const oldShop = $("shop-live-stage");
    if (oldShop && WLDP.shopScene) WLDP.shopScene.dispose(oldShop);
    let html = "";
    switch (UI.view) {
      case "shop": html = renderShopView(); break;
      case "cultivation": html = renderCultivationView(); break;
      case "inventory": html = renderInventoryView(); break;
      case "recharge": html = renderRechargeView(); break;
      case "codex": html = renderCodexView(); break;
      case "records": html = renderRecordsView(); break;
      default: html = renderShopView();
    }
    el.innerHTML = html;
    el.scrollTop = 0;
    el.dataset.activeView = UI.view;
    if (WLDP.portraits) WLDP.portraits.mountAll(el);
    if (UI.view === "shop" && WLDP.shopScene) {
      WLDP.shopScene.render($("shop-live-stage"));
    }
  }

  function customerCard(customer) {
    const s = S();
    const tpl = G.getCustomerDef(customer);
    const def = G.getCustomerItemDef(customer);
    if (!tpl || !def) return "";
    const opened = customer.opened && !customer.resolved;
    const resolved = Boolean(customer.resolved);
    const canOpen = !resolved && (customer.opened || s.actions > 0);
    const buttonText = resolved ? "已了结" : opened ? "继续看货" : "请入内 · 一 时辰";
    const priceLabel = customer.type === "pawn" ? "当金" : "买价";
    const meta = customer.type === "pawn"
      ? `当期 <b>${customer.term}</b> 日 · 第 <b>${customer.dueDay}</b> 日到期`
      : "绝当 · 钱货两清";
    const stateClass = resolved ? " is-resolved" : opened ? " is-opened" : "";
    const stamp = resolved ? (customer.resolved === "accepted" ? "已成交" : customer.resolved === "frozen" ? "已冻结" : "已婉拒") : opened ? "已入内" : "";
    const fakeHint = customer.fakeRevealed ? '<span class="tag tag-red">赝品</span>' : customer.appraised ? '<span class="tag tag-jade">已鉴</span>' : "";
    const caseTag = customer.appraised && customer.caseInfo && customer.caseInfo.verdict !== "clean"
      ? `<span class="tag ${customer.caseInfo.verdict === "illegal" ? "tag-red" : "tag-gold"}">${customer.caseInfo.verdict === "illegal" ? "不合规矩" : "有疑点"}</span>`
      : "";
    const fateTag = def.category === "fate" ? '<span class="tag tag-gold">命当</span>' : "";
    return `
      <article class="customer-card ${rarityClass(def.rarity)}${stateClass}">
        ${stamp ? `<span class="customer-stamp">${stamp}</span>` : ""}
        <div class="customer-top">
          <div class="customer-seal">${h(tpl.glyph)}</div>
          <div class="customer-who">
            <div class="customer-name">${h(tpl.name)}</div>
            <div class="customer-title">${h(tpl.title)}</div>
          </div>
          ${stamp ? "" : `<span class="tag customer-mood">${h(tpl.mood)}</span>`}
        </div>
        <p class="customer-quote">${h(customer.intro)}</p>
        <div class="customer-offer">
          <span class="offer-glyph">${h(def.glyph)}</span>
          <div class="offer-info">
            <b>${h(def.name)}</b>
            <small>${h(categoryName(def.category))} · <span class="rarity ${rarityClass(def.rarity)}">${h(rarityName(def.rarity))}</span> ${fakeHint}${caseTag}${fateTag}</small>
          </div>
          <div class="offer-price">
            <b>${customer.ask}</b>
            <small>${priceLabel} · 灵石</small>
          </div>
        </div>
        <div class="customer-foot">
          <div class="meta">${meta}<br />${customer.type === "pawn" ? "活当" : "绝当"} · ${h(tpl.name)}</div>
          <button class="btn btn-ghost btn-small" data-action="open-customer" data-uid="${h(customer.uid)}" ${canOpen ? "" : "disabled"}>
            ${buttonText}
          </button>
        </div>
      </article>`;
  }

  function renderShopView() {
    const s = S();
    const shop = G.getShopSnapshot();
    const weather = U.weather(s.weatherId);
    const pendingGuests = s.customers.filter((c) => !c.resolved).length;
    const unclaimed = DATA.objectives.filter((o) => !s.objectivesClaimed.includes(o.id));
    const areas = G.getAreaViews();
    const title = s.actions > 0
      ? `铺门已开，候客 <em>${pendingGuests}</em> 位`
      : "时辰已尽，该落锁了";
    const hint = s.actions > 0
      ? `今夜${weather.name}。${weather.line} 你还有 ${s.actions} 个时辰。`
      : "门外还有客人，可柜上的时辰已经用完。收铺后，未了的生意只能等明夜。";

    return `
      <div class="shop-tabs" role="tablist" aria-label="当铺界面">
        <button class="shop-tab${UI.shopTab === "desk" ? " is-active" : ""}" data-action="shop-tab" data-tab="desk">铺面</button>
        <button class="shop-tab${UI.shopTab === "ledger" ? " is-active" : ""}" data-action="shop-tab" data-tab="ledger">账目</button>
        <button class="shop-tab${UI.shopTab === "night" ? " is-active" : ""}" data-action="shop-tab" data-tab="night">夜巡</button>
      </div>
      <div class="shop-pages" data-shop-page="${UI.shopTab}">
      <section class="shop-page shop-page-desk${UI.shopTab === "desk" ? " is-active" : ""}">
      <section class="shop-hero">
        <div class="hero-copy">
          <p class="eyebrow">今夜柜台 · ${h(U.timeName(s.actions, s.maxActions))} · 青石镇</p>
          <h1>${title}</h1>
          <p>${h(hint)}</p>
          <div class="hero-meta">
            <span class="tag tag-gold">铺界第 ${G.shopTier()} 重</span>
            <span class="tag">因果债 ${s.player.debt || 0}</span>
            <span class="tag">今夜成交 ${shop.acceptedCount}</span>
            ${shop.dueCount ? `<span class="tag tag-jade">${shop.dueCount} 件活当在柜</span>` : ""}
          </div>
        </div>
        <div class="hero-actions">
          <button class="btn btn-primary" data-action="end-day">落锁收铺</button>
          <button class="btn btn-ghost" data-action="open-upgrades">修缮铺子</button>
        </div>
      </section>

      <section class="shop-live-panel" aria-label="万灵当铺铺面">
        <div class="shop-live-stage" id="shop-live-stage"></div>
        <div class="shop-live-shade"></div>
        <div class="shop-live-copy">
          <span class="eyebrow">青石镇 · 铺面</span>
          <b>万灵当铺</b>
          <p>檐下是雨，门后是账。</p>
        </div>
      </section>

      <div class="old-bai">
        <span class="old-bai-pixel">${WLDP.portraits ? WLDP.portraits.markup("lao_bai") : '<span class="old-bai-glyph">白</span>'}</span>
        <div class="old-bai-copy"><b>老白说</b><p>${h(DATA.getOldBaiLine(s))}</p></div>
        <span class="old-bai-hint">旧算盘 · 账灵</span>
      </div>
      ${s.day === 1 && !s.flags.sawIllegalCase ? `<div class="first-night-guide">
        <b>第一夜 · 先做三件事</b>
        <span>① 接孙虎进门</span>
        <span>② 用鉴价瞳看那十年寿元</span>
        <span>③ 不合规矩就冻结疑当，别收</span>
      </div>` : ""}

      <div class="section-head">
        <h2>待客</h2>
        <span class="sub">接待一位客人消耗 1 时辰 · 今夜余 ${s.actions}</span>
      </div>
      <div class="customer-grid">
        ${s.customers.length ? s.customers.map(customerCard).join("") : `<div class="empty-state"><span class="glyph">客</span><p>门外无人。也许该去青石镇看看。</p></div>`}
      </div>

      </section>
      <section class="shop-page shop-page-ledger${UI.shopTab === "ledger" ? " is-active" : ""}">
      <div class="counter-grid">
        <div class="panel">
          <div class="panel-title"><h3>今夜账目</h3><span>第 ${s.day} 夜</span></div>
          <div class="ledger-list">
            <div class="ledger-row"><span>已接待</span><b>${shop.opened} / ${shop.guestCount} 位</b></div>
            <div class="ledger-row"><span>已成交</span><b>${shop.acceptedCount} 笔</b></div>
            <div class="ledger-row"><span>今夜支出</span><b class="negative">${shop.spent} 灵石</b></div>
            <div class="ledger-row"><span>活当在柜</span><b>${shop.dueCount} 件</b></div>
            <div class="ledger-row"><span>铺中现银</span><b class="positive">${s.player.stones} 灵石</b></div>
          </div>
          ${shop.duePawns.length ? `
            <div class="pawn-mini">
              ${shop.duePawns.slice(0, 2).map((inst) => {
                const def = DATA.itemById[inst.itemId];
                return `<div><span>${h(def.name)}</span><small>第 ${inst.pawn.dueDay} 日 · 赎金 ${G.getPawnReturn(inst)}</small></div>`;
              }).join("")}
            </div>` : ""}
          <p class="ledger-note">落锁后结清零卖流水，并自动处理到期的活当。到期未赎、无催赎回执，才转死当。</p>
        </div>
        <div class="panel">
          <div class="panel-title"><h3>掌柜手记</h3><span>${s.objectivesClaimed.length} / ${DATA.objectives.length}</span></div>
          <div class="objectives">
            ${unclaimed.length ? unclaimed.slice(0, 3).map((obj) => `
              <div class="objective-row">
                <span class="objective-mark">○</span>
                <span><b>${h(obj.title)}</b><small>${h(obj.desc)}</small></span>
              </div>`).join("") : `<div class="objective-row is-done"><span class="objective-mark">✓</span><span>手记上的事，都已有了着落。</span></div>`}
          </div>
          <div class="divider"></div>
          <button class="btn btn-quiet" data-view="records">翻看全部手记 →</button>
        </div>
      </div>

      </section>
      <section class="shop-page shop-page-night${UI.shopTab === "night" ? " is-active" : ""}">
      <div id="area-section">
        <div class="section-head">
          <h2>夜巡舆图</h2>
          <span class="sub">消耗 1 时辰 · 提灯出门，遇账也遇人</span>
        </div>
        <div class="area-grid">
          ${areas.map((view) => {
            const a = view.area;
            const disabled = !view.unlocked || s.actions <= 0;
            return `
              <button class="area-card${view.unlocked ? "" : " is-locked"}${s.codex.areas[a.id] ? " is-seen" : ""}" data-action="explore-area" data-id="${h(a.id)}" ${disabled ? "disabled" : ""}>
                <div class="area-head">
                  <span class="area-glyph">${h(a.glyph)}</span>
                  <span class="danger-dots" title="凶险">${"◆".repeat(a.danger)}</span>
                </div>
                <h4>${h(a.name)}</h4>
                <p>${h(a.desc)}</p>
                <div class="area-foot">
                  <span>${view.unlocked ? (s.actions > 0 ? "提灯夜巡 · 一 时辰" : "时辰已尽") : "未启 · " + h(view.lockText)}</span>
                  <em>${view.seen ? "已踏足" : a.sub}</em>
                </div>
              </button>`;
          }).join("")}
        </div>
      </div>
      </section>
      </div>`;
  }

  /* =========================================================
     视图：修行
     ========================================================= */
  function renderCultivationView() {
    const s = S();
    const d = G.derived();
    const progress = G.getRealmProgress();
    const realm = progress.realm;
    const path = G.getRealmPath();
    const techs = G.getTechniqueViews();
    const candidates = G.getPurifyCandidates().sort((a, b) => b.gain.cultivation - a.gain.cultivation).slice(0, 4);
    const chance = G.breakthroughChance();
    const needed = progress.maxed ? "此界尽头" : progress.need;
    const ready = progress.ready && !progress.maxed;
    const purifyCount = G.getPurifyCandidates().length;

    return `
      <section class="realm-hero">
        <div class="realm-main">
          <div class="realm-mark">${h(realm.glyph)}</div>
          <div class="realm-info">
            <p class="eyebrow">当前境界 · ${h(realm.sub)}</p>
            <h1>${h(realm.name)}</h1>
            <p class="realm-desc">${h(realm.desc)}</p>
            <div class="realm-progress">
              <div class="progress-label"><span>修为</span><b>${s.player.cultivation} / ${needed}</b></div>
              <div class="progress"><i style="width:${progress.percent}%"></i></div>
            </div>
          </div>
        </div>
        <div class="realm-actions">
          <button class="btn btn-primary" data-action="meditate" ${s.actions > 0 ? "" : "disabled"}>打坐 · +${G.meditateGain()} 修为</button>
          <button class="btn btn-ghost" data-action="breakthrough" ${ready ? "" : "disabled"}>${progress.maxed ? "此界圆满" : ready ? "叩问关隘" : "修为不足"}</button>
        </div>
      </section>

      <div class="realm-path">
        ${path.map((step) => `
          <div class="realm-step is-${step.state}">
            <b>${h(step.realm.name)}</b>
            <span>${h(step.needText)}</span>
          </div>`).join("")}
      </div>

      <div class="section-head"><h2>道体</h2><span class="sub">灵力与气血随境界增长</span></div>
      <div class="stat-grid">
        ${statCell("气血", s.player.hp + " / " + d.maxHp)}
        ${statCell("灵力", s.player.mp + " / " + d.maxMp)}
        ${statCell("攻击", d.atk, "御敌")}
        ${statCell("防御", d.def, "护身")}
        ${statCell("悟性", d.insight, "鉴物 · 修行")}
        ${statCell("气运", d.luck, "机缘 · 压价")}
        ${statCell("商道", d.trade, "售价 · 鉴物")}
        ${statCell("余寿", G.lifespanText())}
      </div>
      ${s.companions && s.companions.su_jianwei.unlocked ? `<div class="companion-strip"><span class="companion-glyph">微</span><div><b>苏见微 · 剑心第 ${s.companions.su_jianwei.swordHeart} 层</b><p>天剑之体。十丈之内，她可以出剑；剑心越高，忘掉的东西越多。</p></div><span class="tag tag-jade">同行</span></div>` : ""}

      <div class="cultivation-grid mt-16">
        <div class="panel">
          <div class="panel-title"><h3>破境</h3><span>${progress.maxed ? "此界尽头" : "需修为 " + progress.need}</span></div>
          ${progress.maxed ? `
            <p class="modal-copy">你已站在此界尽头。再往上，便是天门。</p>
          ` : `
            <div class="ledger-list">
              <div class="ledger-row"><span>下一境</span><b>${h(progress.next.name)}</b></div>
              <div class="ledger-row"><span>突破把握</span><b class="${ready ? "positive" : ""}">${Math.round(chance * 100)}%</b></div>
              <div class="ledger-row"><span>尚缺修为</span><b>${progress.remaining}</b></div>
            </div>
            <div class="breakthrough-note mt-16">
              破境失败会损耗修为与气血，但不会身死。境界越高，寿元与道体增长越多。
            </div>
            <button class="btn btn-primary btn-block mt-16" data-action="breakthrough" ${ready ? "" : "disabled"}>${ready ? "凝神破境" : "修为尚不足"}</button>
          `}
        </div>
        <div class="panel">
          <div class="panel-title"><h3>解契</h3><span>${purifyCount} 件可解 · 耗 1 时辰</span></div>
          ${candidates.length ? `
            <div class="purify-list">
              ${candidates.map(({ inst, def, gain }) => `
                <div class="purify-row">
                  <span class="item-glyph ${rarityClass(def.rarity)}">${h(def.glyph)}</span>
                  <div class="purify-main"><b>${h(def.name)}</b><small>修为 +${gain.cultivation} · 功德 +${gain.spirit}</small></div>
                  <button class="btn btn-quiet" data-action="purify-item" data-uid="${h(inst.uid)}" ${s.actions > 0 ? "" : "disabled"}>解契</button>
                </div>`).join("")}
            </div>
          ` : `<div class="empty-state" style="padding:22px 12px"><span class="glyph">契</span><p>行囊里没有可解契的旧物或当票。</p></div>`}
          <p class="ledger-note">活当之物不可解契。命当与契书销账后，会归还原主或化为功德。</p>
        </div>
      </div>

      <div class="section-head"><h2>本事</h2><span class="sub">功德可换本事，本事可改命数</span></div>
      <div class="technique-grid">
        ${techs.map(({ tech, state, cost }) => {
          const known = state.known;
          const can = state.canLearn;
          let action = "";
          if (known) action = '<span class="tag tag-jade">已悟</span>';
          else if (state.realmLocked) action = `<span class="tag">需 ${h(state.realmName)}</span>`;
          else if (state.flagLocked) action = `<span class="tag">需同行之人</span>`;
          else action = `<button class="btn btn-small ${can ? "btn-ghost" : ""}" data-action="learn-tech" data-id="${h(tech.id)}" ${can ? "" : "disabled"}>参悟</button>`;
          return `
            <div class="technique-card${known ? " is-known" : " is-locked"}">
              <div class="tech-glyph">${h(tech.glyph)}</div>
              <div class="tech-main">
                <h4>${h(tech.name)}</h4>
                <p class="tech-desc">${h(tech.desc)}</p>
                <p class="tech-passive">${h(techniqueEffectText(tech))}</p>
                <div class="tech-foot">
                  <span class="tech-cost">${known ? "已录入本事" : (cost.stones ? "灵石 <b>" + cost.stones + "</b>" : "") + (cost.stones && cost.spirit ? " · " : "") + (cost.spirit ? "功德 <b>" + cost.spirit + "</b>" : "")}</span>
                  ${action}
                </div>
              </div>
            </div>`;
        }).join("")}
      </div>`;
  }

  function statCell(label, value, note) {
    return `<div class="stat-cell"><span>${h(label)}</span><b>${h(value)}${note ? `<small>${h(note)}</small>` : ""}</b></div>`;
  }

  /* =========================================================
     视图：行囊
     ========================================================= */
  function renderInventoryView() {
    const s = S();
    const items = s.inventory.slice();
    const categories = [{ id: "all", name: "全部" }].concat(DATA.categories);
    const statuses = [
      { id: "all", name: "全部" },
      { id: "owned", name: "在库" },
      { id: "equipped", name: "已祭炼" },
      { id: "pawned", name: "活当" }
    ];
    const filtered = items.filter((inst) => {
      if (UI.invCat !== "all" && DATA.itemById[inst.itemId].category !== UI.invCat) return false;
      if (UI.invStatus !== "all" && inst.status !== UI.invStatus) return false;
      return true;
    }).sort((a, b) => {
      const order = { owned: 0, equipped: 1, pawned: 2 };
      const ao = order[a.status] == null ? 3 : order[a.status];
      const bo = order[b.status] == null ? 3 : order[b.status];
      if (ao !== bo) return ao - bo;
      return DATA.itemById[b.itemId].rarity - DATA.itemById[a.itemId].rarity;
    });
    const totalValue = G.getInventoryValue();
    const pawnCount = items.filter((i) => i.status === "pawned").length;

    return `
      <div class="section-head" style="margin-top:0">
        <h2>行囊</h2>
        <span class="sub">${items.length} 件旧物 · ${pawnCount} 件活当</span>
      </div>
      <div class="inventory-summary">
        <span>铺中存物 <b>${items.length}</b></span>
        <span>可变卖估值 <b>${totalValue}</b> 灵石</span>
        <span>已祭炼 <b>${items.filter((i) => i.status === "equipped").length}</b></span>
      </div>
      <div class="filter-bar">
        ${categories.map((cat) => `<button class="filter-chip${UI.invCat === cat.id ? " is-active" : ""}" data-action="filter-inv" data-cat="${h(cat.id)}">${h(cat.name)}</button>`).join("")}
        <span class="filter-sep"></span>
        ${statuses.map((st) => `<button class="filter-chip${UI.invStatus === st.id ? " is-active" : ""}" data-action="filter-inv" data-status="${h(st.id)}">${h(st.name)}</button>`).join("")}
      </div>
      ${filtered.length ? `
        <div class="inventory-grid">
          ${filtered.map(itemCard).join("")}
        </div>` : `
        <div class="empty-state"><span class="glyph">囊</span><p>行囊空空。去柜台前等等看，旧物总会上门。</p></div>
      `}`;
  }

  function itemCard(inst) {
    const def = DATA.itemById[inst.itemId];
    if (!def) return "";
    const pawnText = inst.status === "pawned" && inst.pawn ? `第 ${inst.pawn.dueDay} 日到期` : "";
    const price = inst.status === "pawned" ? G.getPawnReturn(inst) : G.getSellPrice(inst);
    const priceLabel = inst.status === "pawned" ? "赎金" : (def.noSell || def.quest ? "不可售" : "估价");
    return `
      <button type="button" class="item-card ${rarityClass(def.rarity)}${inst.status === "pawned" ? " is-pawned" : ""}${inst.status === "equipped" ? " is-equipped" : ""}" data-action="open-item" data-uid="${h(inst.uid)}">
        <div class="item-top">
          <span class="item-glyph">${h(def.glyph)}</span>
          <div>
            <div class="item-name">${h(def.name)}${inst.fakeKnown ? ' <span class="tag tag-red">赝</span>' : ""}</div>
            <div class="item-cat">${h(categoryName(def.category))} · <span class="rarity ${rarityClass(def.rarity)}">${h(rarityName(def.rarity))}</span></div>
          </div>
        </div>
        <span class="item-status"><span class="status-badge ${itemStatusClass(inst)}">${h(itemStatusText(inst))}</span></span>
        <p class="item-desc">${h(def.desc)}</p>
        <div class="item-bottom">
          <span class="item-price">${priceLabel === "不可售" ? "" : price + " "}<small>${priceLabel}${pawnText ? " · " + pawnText : ""}</small></span>
          <span class="item-actions-hint">细看 ›</span>
        </div>
      </button>`;
  }

  /* =========================================================
     视图：万象
     ========================================================= */
  /* =========================================================
     视图：仙市 / 充值
     ========================================================= */
  function productCard(product) {
    const view = G.getProductState(product);
    const card = view.card;
    const isCard = product.kind === "card";
    const isRecharge = product.kind === "recharge";
    const isExchange = product.kind === "exchange";
    const activeText = isCard && card && card.active
      ? `<span class="tag tag-jade">已生效 · ${card.lifetime ? "终身" : "余 " + card.remainingDays + " 日"}</span>`
      : "";
    const dailyText = isCard && product.daily
      ? `<div class="product-daily">每日：${Object.keys(product.daily).map((key) => {
        const map = { xianYu: "仙玉", stones: "灵石", spirit: "功德", cultivation: "修为" };
        return (map[key] || key) + " " + product.daily[key];
      }).join(" · ")}</div>`
      : "";
    let value = G.getProductContentsText(product);
    if (isRecharge && product.contents && product.contents.xianYu) {
      value = "仙玉 +" + product.contents.xianYu;
      if (product.bonus && product.bonus.xianYu) value += " · 赠 " + product.bonus.xianYu;
      if (view.firstDouble) value += " · 首充双倍";
    }
    let button = "";
    if (view.canBuy) {
      const verb = isExchange ? "兑换" : isRecharge ? "充值" : isCard && card && card.active ? "续费" : "购买";
      button = `<button class="btn btn-small ${isRecharge || isExchange ? "btn-primary" : "btn-ghost"}" data-action="buy-product" data-id="${h(product.id)}">${verb} ${h(view.priceText)}</button>`;
    } else {
      button = `<button class="btn btn-small" disabled>${h(view.lockReason || "不可购买")}</button>`;
    }
    return `
      <article class="product-card theme-${h(product.theme || "jade")}${view.locked ? " is-locked" : ""}${view.owned ? " is-owned" : ""}">
        <div class="product-head">
          <div class="product-glyph">${h(product.glyph)}</div>
          <div class="product-title">
            <div class="product-name-row"><h4>${h(product.name)}</h4>${product.badge ? `<span class="product-badge">${h(product.badge)}</span>` : ""}</div>
            <p class="product-tagline">${h(product.tagline)}</p>
          </div>
          ${activeText}
        </div>
        <p class="product-desc">${h(product.desc)}</p>
        <div class="product-value">${h(value)}</div>
        ${dailyText}
        <div class="product-foot">
          <b class="product-price">${h(view.priceText)}</b>
          ${button}
        </div>
        ${isRecharge && view.firstDouble ? '<div class="product-flag">首次充值基础仙玉翻倍</div>' : ""}
        ${isCard ? `<div class="product-fine">${h(product.fine || "")}</div>` : ""}
      </article>`;
  }

  function productGroup(title, subtitle, products) {
    if (!products.length) return "";
    return `<div class="product-section">
      <div class="product-section-head"><h3>${h(title)}</h3><span>${h(subtitle || "")}</span></div>
      <div class="product-grid">${products.map(productCard).join("")}</div>
    </div>`;
  }

  function renderRechargeView() {
    const s = S();
    const summary = G.getMonetizationSummary();
    const claim = G.getCardClaimState();
    const cards = DATA.monetization.cards;
    const products = DATA.monetization.products;
    const recharge = products.filter((p) => p.kind === "recharge");
    const jade = products.filter((p) => p.category === "jade");
    const upgrades = products.filter((p) => p.category === "upgrade");
    const story = products.filter((p) => p.category === "story");
    const activeNames = claim.cards.map((c) => c.short).join(" / ") || "暂无";
    const claimText = claim.canClaim
      ? `仙玉 +${claim.total.xianYu || 0} · 灵石 +${claim.total.stones || 0}${claim.total.spirit ? " · 功德 +" + claim.total.spirit : ""}`
      : claim.cards.length ? "今日已领取" : "购买周卡 / 月卡 / 终身卡后可领";
    const tabs = DATA.monetization.tabs.map((tab) => `<button class="recharge-tab${UI.rechargeTab === tab.id ? " is-active" : ""}" data-action="recharge-tab" data-tab="${h(tab.id)}">${h(tab.name)}</button>`).join("");
    const simulated = !WLDP.Payment || WLDP.Payment.mode === "simulation";
    let body = "";
    if (UI.rechargeTab === "cards") {
      body = `<div class="recharge-disclaimer">卡权益每日可领；购买后立即生效；周卡 / 月卡可续期，终身卡每个账号限购一次。</div>
        ${productGroup("周卡 · 月卡 · 终身卡", "先买卡，再慢慢算账", cards)}`;
    } else if (UI.rechargeTab === "recharge") {
      body = `<div class="first-recharge-banner">
        <div><b>${summary.firstRechargeUsed ? "首充已用" : "首充双倍"}</b><p>首次充值任意档位，基础仙玉翻倍；赠送仙玉不翻倍。</p></div>
        <span class="tag tag-gold">${summary.firstRechargeUsed ? "已领取" : "未使用"}</span>
      </div>
      ${productGroup("仙玉充值", "充值获得仙玉，用于仙市礼包与后续权益", recharge)}`;
    } else if (UI.rechargeTab === "jade") {
      body = `<div class="recharge-disclaimer">仙玉是充值货币。这里用仙玉兑换灵石、功德、修为、寿元与丹药；不触发平台支付。</div>
        ${productGroup("仙玉铺", "充值后的仙玉，在这里花", jade)}`;
    } else if (UI.rechargeTab === "upgrade") {
      body = [
        productGroup("破境礼包", "每重境界一份，只可购买一次", upgrades.filter((p) => p.group === "realm")),
        productGroup("铺界礼包", "铺界越高，可买的修缮礼越多", upgrades.filter((p) => p.group === "shop")),
        productGroup("修为与补给", "修为、寿元与账房补给", upgrades.filter((p) => p.group === "cultivation"))
      ].join("");
    } else {
      body = [
        productGroup("新手与同行", "开铺、鉴物、苏见微", story.filter((p) => p.group === "starter")),
        productGroup("主线节点", "清账、退账、出发、开塔、剑冢", story.filter((p) => p.group === "story")),
        productGroup("卷目礼包", "读完一卷，再开一卷", story.filter((p) => p.group === "volume"))
      ].join("");
    }
    return `
      <section class="recharge-hero">
        <div class="recharge-hero-copy">
          <p class="eyebrow">仙市 · 玉京商栈</p>
          <h1>仙玉入账，卡权益每日领</h1>
          <p>周卡、月卡、终身卡与升级礼包。仙玉是充值货币，灵石仍是铺子里的流水；两者不混账。</p>
        </div>
        <div class="recharge-balance">
          <span>仙玉</span>
          <b>${s.player.xianYu || 0}</b>
          <small>累计充值 ¥${summary.totalRechargeCny || 0}</small>
        </div>
      </section>
      <div class="card-claim-bar">
        <div class="card-claim-main">
          <span class="card-claim-glyph">卡</span>
          <div><b>生效卡：${h(activeNames)}</b><p>${h(claimText)}</p></div>
        </div>
        <button class="btn btn-primary" data-action="claim-cards" ${claim.canClaim ? "" : "disabled"}>${claim.canClaim ? "领取今日卡权益" : claim.cards.length ? "今日已领" : "暂无卡权益"}</button>
      </div>
      <div class="recharge-tabs">${tabs}</div>
      ${body}
      ${summary.orders.length ? `<details class="order-history">
        <summary>最近订单 · ${summary.orders.length} 笔</summary>
        <div class="order-list">
          ${summary.orders.slice(0, 8).map((order) => `<div class="order-row">
            <span>${h(order.name)}</span>
            <b>${order.currency === "xian_yu" ? (order.priceXianYu || 0) + " 仙玉" : "¥" + (order.priceCny || 0)}</b>
            <em>第 ${order.day} 夜 · ${order.currency === "xian_yu" ? "仙玉兑换" : (order.method ? (WLDP.payments ? WLDP.payments.methodLabel(order.method) : order.method) : order.simulated ? "模拟" : "平台")} · ${h(order.orderId)}</em>
          </div>`).join("")}
        </div>
      </details>` : ""}
      <div class="recharge-note">
        <b>${simulated ? "模拟支付说明" : "支付说明"}</b>
        <p>当前平台：${h(WLDP.payments ? WLDP.payments.platform().label : "浏览器")} · 可选支付：${h(WLDP.payments ? WLDP.payments.methods().map((m) => m.label).join(" / ") : "模拟支付")}。</p>
        <p>${simulated
          ? "当前为本地模拟支付，购买会直接写入存档，不会产生真实扣款。正式上线时把 WLDP.Payment 换成平台支付 SDK，并由服务端校验订单/收据；客户端不能自行判定支付成功。"
          : "支付由平台处理，客户端只展示服务端确认后的权益；如遇扣款未到账，请通过订单查询/客服入口补单。"}</p>
      </div>`;
  }

  function renderCodexView() {
    const s = S();
    const knownCount = DATA.items.filter((def) => s.codex.items[def.id]).length;
    const knownItems = DATA.items.filter((def) => s.codex.items[def.id]).sort((a, b) => {
      if (a.rarity !== b.rarity) return a.rarity - b.rarity;
      return a.name.localeCompare(b.name, "zh");
    });
    const unknownCount = DATA.items.length - knownItems.length;
    const knownCustomers = DATA.customers.filter((c) => s.codex.customers[c.id]);

    return `
      <div class="section-head" style="margin-top:0">
        <h2>万象</h2>
        <span class="sub">过眼之物，皆入此录</span>
      </div>
      <div class="codex-head">
        <div>
          <div class="codex-count">${knownCount}<small>/ ${DATA.items.length} 件灵物</small></div>
          <p class="tiny muted" style="margin-top:6px">已识过客 ${knownCustomers.length} 位。未鉴之物只留一个空名，等以后再遇见。</p>
        </div>
        <div class="hero-meta">
          <span class="tag tag-gold">铺界第 ${G.shopTier()} 重</span>
          <span class="tag">可辨 ${h(DATA.rarityById[G.maxRarity()].name)}</span>
        </div>
      </div>
      <div class="codex-tabs">
        <button class="codex-tab${UI.codexTab === "items" ? " is-active" : ""}" data-action="codex-tab" data-tab="items">灵物谱</button>
        <button class="codex-tab${UI.codexTab === "customers" ? " is-active" : ""}" data-action="codex-tab" data-tab="customers">过客录</button>
        <button class="codex-tab${UI.codexTab === "people" ? " is-active" : ""}" data-action="codex-tab" data-tab="people">人物志</button>
      </div>
      ${UI.codexTab === "items" ? `
        <div class="codex-grid">
          ${knownItems.map((def) => `
            <button type="button" class="codex-card ${rarityClass(def.rarity)}" data-action="open-codex-item" data-id="${h(def.id)}">
              <div class="codex-glyph">${h(def.glyph)}</div>
              <h4>${h(def.name)}</h4>
              <p>${h(categoryName(def.category))} · ${h(rarityName(def.rarity))}</p>
            </button>`).join("")}
          ${unknownCount ? `
            <div class="codex-card is-unknown codex-more">
              <div class="codex-glyph">？</div>
              <h4>尚有 ${unknownCount} 件未识</h4>
              <p>遇见了，自会入谱。</p>
            </div>` : ""}
        </div>` : UI.codexTab === "customers" ? `
        ${knownCustomers.length ? `
          <div class="codex-grid">
            ${knownCustomers.map((tpl) => `<button type="button" class="codex-card codex-customer-card" data-action="open-codex-customer" data-id="${h(tpl.id)}">
              <div class="codex-glyph">${h(tpl.glyph)}</div>
              <h4>${h(tpl.name)}</h4>
              <p>${h(tpl.title)}</p>
            </button>`).join("")}
          </div>` : `
          <div class="empty-state"><span class="glyph">客</span><p>过客录还是空的。请第一位客人进门吧。</p></div>`
        }` : `
        <div class="codex-grid">
          ${DATA.canon.characters.map((person) => `<button type="button" class="codex-card codex-character-card" data-action="open-character" data-id="${h(person.id)}">
            <div class="codex-glyph">${h(person.glyph)}</div>
            <h4>${h(person.name)}</h4>
            <p>${h(person.role)}</p>
          </button>`).join("")}
        </div>`}
      <p class="codex-note">“当铺收的是旧物，换出去的是新的可能。” —— 万灵簿 · 序</p>`;
  }

  /* =========================================================
     视图：手记
     ========================================================= */
  function renderRecordsView() {
    const s = S();
    const stats = [
      ["经营夜数", s.day],
      ["因果债", (s.player.debt || 0) + " 点"],
      ["累计赚取", s.stats.stonesEarned + " 灵石"],
      ["累计支出", s.stats.stonesSpent + " 灵石"],
      ["接待客人", s.stats.customersServed + " 位"],
      ["收下活当", s.stats.pawnsAccepted + " 笔"],
      ["买断绝当", s.stats.buyoutsAccepted + " 笔"],
      ["解契旧物", s.stats.itemsPurified + " 件"],
      ["突破境界", s.stats.breakthroughs + " 次"],
      ["斗法胜场", s.stats.battlesWon + " 胜 / " + s.stats.battlesLost + " 负"],
      ["夜巡次数", s.stats.explored + " 次"]
    ];
    const seenBeats = DATA.storyBeats.filter((b) => s.flags.storySeen.includes(b.id));
    const nextBeat = DATA.storyBeats.find((b) => !s.flags.storySeen.includes(b.id) && b.day > s.day);
    const logs = (s.log || []).slice(-60).reverse();
    const saveTime = U.formatTime(s.updatedAt);

    return `
      <div class="section-head" style="margin-top:0">
        <h2>掌柜手记</h2>
        <span class="sub">一页账，一段路</span>
      </div>
      <div class="records-top">
        <div class="panel">
          <div class="panel-title"><h3>掌柜履历</h3><span>第 ${s.day} 夜</span></div>
          <div class="record-stats">
            ${stats.map(([label, value]) => `<div class="record-stat"><span>${h(label)}</span><b>${h(value)}</b></div>`).join("")}
          </div>
          <div class="divider"></div>
          <div class="chapter-list">
            <p class="eyebrow" style="margin-bottom:7px">章回</p>
            ${seenBeats.length ? seenBeats.map((b) => `<div class="chapter-row"><span>第 ${b.day} 夜</span><b>${h(b.title)}</b><em>已历</em></div>`).join("") : '<p class="tiny muted">尚无章回。开门迎客，故事自会来。</p>'}
            ${nextBeat ? `<div class="chapter-row is-next"><span>第 ${nextBeat.day} 夜</span><b>下一章</b><em>未至</em></div>` : ""}
          </div>
        </div>
        <div class="panel">
          <div class="panel-title"><h3>手记目标</h3><span>${s.objectivesClaimed.length} / ${DATA.objectives.length}</span></div>
          <div class="objective-list">
            ${DATA.objectives.map((obj) => {
              const done = s.objectivesClaimed.includes(obj.id);
              return `<div class="objective-item${done ? " is-claimed" : ""}">
                <span class="obj-seal">${done ? "✓" : "○"}</span>
                <div class="obj-main">
                  <div class="obj-title">${h(obj.title)}</div>
                  <div class="obj-desc">${h(obj.desc)}</div>
                  <div class="obj-reward">${rewardText(obj.reward)}</div>
                </div>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="section-head"><h2>百章卷目</h2><span class="sub">卷一可玩，卷二至卷五已留好数据接口</span></div>
      <div class="panel">
        <div class="volume-list">
          ${DATA.canon.volumes.map((vol) => `<div class="volume-row">
            <span class="volume-seal">${h(vol.id.replace("vol", ""))}</span>
            <div class="volume-main">
              <div class="volume-head"><b>${h(vol.title)}</b><em>${h(vol.chapters)}</em></div>
              <p>${h(vol.summary)}</p>
              <div class="volume-beats">${vol.beats.map((b) => `<span>${h(b)}</span>`).join("")}</div>
            </div>
          </div>`).join("")}
        </div>
        <details class="chapter-outline">
          <summary>展开百章细目 · ${DATA.canon.chapters.length} 章</summary>
          <div class="chapter-outline-list">
            ${DATA.canon.chapters.map((chapter) => `<div class="chapter-line">
              <span>${String(chapter.n).padStart(3, "0")}</span>
              <b>${h(chapter.title)}</b>
              <p>${h(chapter.summary)}</p>
            </div>`).join("")}
          </div>
        </details>
      </div>

      <div class="section-head"><h2>全部纪事</h2><span class="sub">共 ${s.log.length} 条</span></div>
      <div class="panel">
        <div class="log-list">
          ${logs.length ? logs.map((log) => `<div class="log-row type-${h(log.type || "normal")}"><span class="log-day">第${log.day}日</span><span class="log-text">${h(log.text)}</span></div>`).join("") : '<p class="tiny muted">尚无纪事。</p>'}
        </div>
      </div>

      <div class="section-head"><h2>存档与设置</h2><span class="sub">此间旧账，只存于你的浏览器</span></div>
      <div class="panel">
        <div class="save-meta">最近存档：${h(saveTime)} · 第 ${s.day} 夜 · ${h(DATA.realms[s.player.realm].name)} · 因果债 ${s.player.debt || 0}</div>
        <div class="settings-actions">
          <button class="btn btn-ghost btn-small" data-action="save-now">立即存档</button>
          <button class="btn btn-ghost btn-small" data-action="export-save">导出存档</button>
          <button class="btn btn-ghost btn-small" data-action="import-save">导入存档</button>
          <button class="btn btn-ghost btn-small" data-action="open-help">掌柜须知</button>
        </div>
        <p class="settings-note">每次接待、修行、夜巡后都会自动存档。清理浏览器数据会令旧账消失，建议偶尔导出一份。</p>
        <div class="danger-zone">
          <button class="btn btn-danger btn-small" data-action="reset-game">重开一铺</button>
        </div>
      </div>`;
  }

  function rewardText(reward) {
    if (!reward) return "";
    const parts = [];
    const map = { stones: "灵石", spirit: "功德", cultivation: "修为", reputation: "声望", debt: "因果债" };
    Object.keys(map).forEach((key) => {
      if (reward[key]) parts.push(map[key] + " +" + reward[key]);
    });
    return parts.length ? "完成奖励：" + parts.join(" · ") : "";
  }

  /* =========================================================
     弹窗基础
     ========================================================= */
  function modalFrame(opts) {
    const options = opts || {};
    const close = options.closable === false ? "" : `<button class="modal-close" data-action="close-modal" aria-label="关闭">×</button>`;
    const head = options.head === false ? "" : `
      <div class="modal-head">
        <div>
          ${options.kicker ? `<div class="modal-kicker">${h(options.kicker)}</div>` : ""}
          <h3>${options.title || ""}</h3>
          ${options.sub ? `<div class="modal-sub">${h(options.sub)}</div>` : ""}
        </div>
        ${close}
      </div>`;
    return `
      <div class="modal-screen">
        <div class="modal-backdrop"></div>
        <div class="modal ${options.size || ""} ${options.className || ""}" role="dialog" aria-modal="true" aria-label="${h(options.title || "万灵当铺")}">
          ${head}
          <div class="modal-body ${options.bodyClass || ""}">
            ${options.body || ""}
            ${options.head === false && options.closable !== false ? `<div class="modal-corner-close">${close}</div>` : ""}
          </div>
          ${options.foot ? `<div class="modal-foot">${options.foot}</div>` : ""}
        </div>
      </div>`;
  }

  function openConfirm(opts) {
    UI.modal = {
      type: "confirm",
      title: opts.title || "确认",
      kicker: opts.kicker || "旧账",
      body: opts.body || "",
      confirmLabel: opts.confirmLabel || "确认",
      confirmAction: opts.confirmAction || "close-modal",
      payload: opts.payload || null,
      danger: Boolean(opts.danger)
    };
    renderModal();
  }

  function renderModal() {
    const root = $("modal-root");
    if (!root) return;
    let html = "";
    if (hasState() && UI.started) {
      if (S().battle) html = battleModal();
      else if (S().flags.dead) {
        html = UI.modal && UI.modal.type === "export" ? exportModal() : deathModal();
      }
      else if (S().pending) html = eventModal();
    }
    if (!html && UI.modal) html = modalFor(UI.modal);
    root.innerHTML = html || "";
    if (WLDP.portraits) WLDP.portraits.mountAll(root);
  }

  function modalFor(modal) {
    if (!modal) return "";
    switch (modal.type) {
      case "customer": return customerModal(modal);
      case "customer-result": return customerResultModal(modal.payload);
      case "item": return itemModal(modal.uid);
      case "codex-item": return codexItemModal(modal.id);
      case "codex-customer": return codexCustomerModal(modal.id);
      case "character": return characterModal(modal.id);
      case "upgrades": return upgradesModal();
      case "mail": return mailModal();
      case "pets": return petsModal();
      case "artifacts": return artifactsModal();
      case "settings": return settingsModal();
      case "product": return productModal(modal.id);
      case "confirm": return confirmModal(modal);
      case "breakthrough-result": return breakthroughResultModal(modal.payload);
      case "day": return dayModal(modal.payload);
      case "help": return helpModal();
      case "performance": return performanceModal();
      case "account": return accountModal();
      case "account-create": return accountCreateModal();
      case "export": return exportModal();
      case "import": return importModal();
      case "intro": return introModal();
      case "death": return deathModal();
      default: return "";
    }
  }

  function productModal(id) {
    const product = DATA.monetization.productById[id];
    if (!product) return "";
    const view = G.getProductState(product);
    const groupNames = { card: "卡权益", recharge: "仙玉充值", jade: "仙玉铺", starter: "新手礼包", story: "主线礼包", volume: "卷目礼包", realm: "破境礼包", shop: "铺界礼包", cultivation: "修为补给" };
    const cardText = product.kind === "card" && view.card && view.card.active
      ? `<span class="tag tag-jade">${view.card.lifetime ? "终身有效" : "剩余 " + view.card.remainingDays + " 日"}</span>`
      : "";
    const methods = !view.isExchange && WLDP.payments ? WLDP.payments.methods() : [];
    const selectedMethod = methods.some((m) => m.id === UI.payMethod) ? UI.payMethod : (methods[0] && methods[0].id);
    const platform = WLDP.payments ? WLDP.payments.platform() : { label: "浏览器" };
    const paymentBlock = methods.length ? `<div class="pay-method-block">
      <div class="pay-method-title"><span>支付方式</span><b>${h(platform.label)}</b></div>
      <div class="pay-method-row">
        ${methods.map((method) => `<button class="pay-method${selectedMethod === method.id ? " is-active" : ""}" data-action="pay-method" data-method="${h(method.id)}">${h(method.label)}</button>`).join("")}
      </div>
    </div>` : "";
    return modalFrame({
      title: product.name,
      kicker: (groupNames[product.group] || "仙市") + " · " + view.priceText,
      sub: product.badge || "",
      size: "modal-lg",
      body: `
        <div class="product-detail-head">
          <div class="product-glyph">${h(product.glyph)}</div>
          <div><h3>${h(product.name)}</h3><p>${h(product.tagline)}</p>${cardText}</div>
        </div>
        <p class="modal-copy">${h(product.desc)}</p>
        <div class="product-value product-value-large">${h(G.getProductContentsText(product))}</div>
        ${product.daily ? `<div class="appraise-box is-good"><b>每日可领</b><br />${h(Object.keys(product.daily).map((key) => ({ xianYu: "仙玉", stones: "灵石", spirit: "功德", cultivation: "修为" }[key] || key) + " +" + product.daily[key]).join(" · "))}</div>` : ""}
        ${view.firstDouble ? '<div class="appraise-box is-good"><b>首充双倍</b><br />这是你的第一次充值，基础仙玉翻倍；赠送部分不翻倍。</div>' : ""}
        ${product.fine ? `<p class="ledger-note">${h(product.fine)}</p>` : ""}
        ${paymentBlock}
        ${view.locked ? `<p class="ledger-note">${h(view.lockReason)}</p>` : ""}
        <p class="ledger-note">${view.isExchange ? "用仙玉兑换，不触发平台支付。" : !WLDP.Payment || WLDP.Payment.mode === "simulation" ? "当前为本地模拟支付，不会真实扣款。接入平台后由服务端创建订单并校验收据。" : "支付由平台处理；到账以服务端订单校验结果为准。"}</p>`,
      foot: `<button class="btn btn-ghost" data-action="close-modal">再想想</button><button class="btn btn-primary" data-action="confirm-buy" data-id="${h(product.id)}" ${view.canBuy ? "" : "disabled"}>${view.canBuy ? (view.isExchange ? "确认兑换 · " : "确认购买 · ") + view.priceText : view.lockReason || "不可购买"}</button>`
    });
  }

  /* =========================================================
     弹窗：客人
     ========================================================= */
  function customerModal(modal) {
    const c = G.getCustomer(modal.uid);
    if (!c) {
      return modalFrame({
        title: "客已走远",
        body: '<p class="modal-copy">柜前只剩一阵山风。这位客人已经走了。</p>',
        foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
      });
    }
    const s = S();
    const tpl = G.getCustomerDef(c);
    const def = G.getCustomerItemDef(c);
    if (!tpl || !def) return "";
    const appraiseChance = Math.round(G.appraiseChance(c) * 100);
    const haggleChance = Math.round(G.haggleChance(c) * 100);
    const canAfford = s.player.stones >= c.ask;
    const isPawn = c.type === "pawn";
    const askLine = isPawn ? tpl.pawnLine : tpl.buyoutLine;
    const caseKnown = Boolean(c.appraised && c.caseInfo);
    const illegalKnown = Boolean(caseKnown && c.caseInfo.verdict === "illegal");
    const suspectKnown = Boolean(caseKnown && c.caseInfo.verdict === "suspect");
    let appraiseBox = "";
    if (caseKnown) {
      if (c.caseInfo.verdict === "clean") {
        appraiseBox = `<div class="appraise-box is-good"><b>鉴价瞳已看清：此当有主、自愿、明码。</b><br />来处：${h(c.caseInfo.origin || "不明")}。契：${h(c.caseInfo.contract || "当票")}。印：${h(c.caseInfo.seal || "无")}。</div>`;
      } else {
        appraiseBox = `<div class="appraise-box is-bad"><b>鉴价瞳已看清：这笔当有问题。</b><br />判词：${h(c.caseInfo.verdict === "illegal" ? "不合规矩，不能收" : "有疑点，收下要担账")}。</div>`;
      }
    } else if (c.appraised && c.fakeRevealed) {
      appraiseBox = `<div class="appraise-box is-bad"><b>你已识破：这是一件赝品。</b><br />灵气虚浮，真值不过 ${Math.round(def.price * 0.12)} 灵石。若按真品价收下，这笔账便要亏到骨头里。</div>`;
    } else if (c.appraised) {
      appraiseBox = `<div class="appraise-box is-good"><b>你已验明：这是真东西。</b><br />市价约 ${def.price} 灵石。对方开价 ${c.ask} 灵石，占市价约 ${Math.round((c.ask / def.price) * 100)} 成。</div>`;
    } else if (c.appraiseFailed) {
      appraiseBox = `<div class="appraise-box"><b>你没看透。</b><br />寿元已经花出去了，可真伪与来处仍笼在雾里。若心里没底，可以只做一桩小当，或者不收。</div>`;
    } else {
      appraiseBox = `<div class="appraise-box"><b>此物来处未明，价签也还没看清。</b><br />开鉴价瞳，折一日寿元。以你如今的眼力，约莫有 ${appraiseChance}% 的把握看穿来处、契、印与真伪。</div>`;
    }
    let caseSheet = "";
    if (caseKnown) {
      const verdictClass = c.caseInfo.verdict === "clean" ? "is-clean" : c.caseInfo.verdict === "suspect" ? "is-suspect" : "is-illegal";
      caseSheet = `<div class="case-sheet ${verdictClass}">
        <div class="case-title"><span>当票验词</span><b>${h(G.caseVerdictText(c.caseInfo))}</b></div>
        <div class="case-grid">
          <div><span>来处</span><b>${h(c.caseInfo.origin || "不明")}</b></div>
          <div><span>原主</span><b>${h(c.caseInfo.owner || "不明")}</b></div>
          <div><span>契约</span><b>${h(c.caseInfo.contract || "当票")}</b></div>
          <div><span>用印</span><b>${h(c.caseInfo.seal || "无")}</b></div>
          <div><span>自愿</span><b>${c.caseInfo.voluntary ? "是" : "否"}</b></div>
          <div><span>明码</span><b>${c.caseInfo.priceClear ? "是" : "否"}</b></div>
        </div>
        <p class="case-verdict">${h(c.caseInfo.issue || "此当有主、自愿、明码。")}</p>
      </div>`;
    }
    const buttons = [];
    if (!c.appraised && !c.appraiseFailed) {
      buttons.push(`<button class="btn btn-ghost" data-action="appraise" data-uid="${h(c.uid)}" ${s.player.lifespan > 1 ? "" : "disabled"}>鉴价瞳 · 折寿 1 日</button>`);
    }
    if (caseKnown && (illegalKnown || suspectKnown)) {
      buttons.push(`<button class="btn btn-ghost" data-action="freeze" data-uid="${h(c.uid)}">疑当 · 冻结</button>`);
    }
    if (!c.haggleUsed && !illegalKnown) {
      buttons.push(`<button class="btn btn-ghost" data-action="haggle" data-uid="${h(c.uid)}">压价 · 约 ${haggleChance}%</button>`);
    }
    buttons.push(`<button class="btn btn-primary" data-action="accept" data-uid="${h(c.uid)}" ${canAfford && !illegalKnown ? "" : "disabled"}>${illegalKnown ? "此当不可收" : suspectKnown ? "仍要收下" : isPawn ? "收下此当" : "买断此物"} · ${c.ask} 灵石</button>`);
    buttons.push(`<button class="btn btn-quiet" data-action="decline" data-uid="${h(c.uid)}">婉拒</button>`);
    const original = c.originalAsk && c.originalAsk !== c.ask ? `<span class="price-strike">${c.originalAsk}</span>` : "";
    const fakeTag = caseKnown
      ? `<span class="tag ${illegalKnown ? "tag-red" : suspectKnown ? "tag-gold" : "tag-jade"}">${h(G.caseVerdictText(c.caseInfo))}</span>`
      : c.fakeRevealed ? '<span class="tag tag-red">赝品</span>' : c.appraised ? '<span class="tag tag-jade">已鉴</span>' : '<span class="tag">未鉴</span>';

    return modalFrame({
      title: h(tpl.name),
      kicker: tpl.title + " · 第 " + s.day + " 夜",
      sub: c.opened ? "已入内 · 接待时辰已耗" : "",
      size: "modal-lg",
      body: `
        <div class="character-portrait customer-portrait pixel-portrait">${WLDP.portraits.markup(DATA.portraitSprites && DATA.portraitSprites[tpl.id] ? tpl.id : "visitor")}</div>
        <div class="customer-banner">
          <div class="customer-seal">${h(tpl.glyph)}</div>
          <div class="who">
            <h3>${h(tpl.name)}</h3>
            <p>${h(tpl.title)}</p>
            <div class="customer-tags">
              <span class="tag">${h(tpl.mood)}</span>
              <span class="tag ${isPawn ? "tag-jade" : "tag-gold"}">${isPawn ? "活当" : "绝当"}</span>
              <span class="tag">${h(def.category ? categoryName(def.category) : "旧物")}</span>
              ${def.category === "fate" ? '<span class="tag tag-gold">命当</span>' : ""}
            </div>
          </div>
        </div>
        <p class="modal-copy">${h(c.intro)}</p>
        <div class="customer-speech">${h(askLine)}</div>
        <div class="offer-sheet ${rarityClass(def.rarity)}">
          <div class="offer-sheet-head">
            <div class="item-title">
              <span class="offer-glyph item-glyph">${h(def.glyph)}</span>
              <div>
                <h4>${h(def.name)}</h4>
                <div class="item-sub">${h(categoryName(def.category))} · <span class="rarity ${rarityClass(def.rarity)}">${h(rarityName(def.rarity))}</span> · ${fakeTag}</div>
              </div>
            </div>
            <div class="price-big"><b>${original}${c.ask}</b><small>${isPawn ? "当金" : "买价"} · 灵石</small></div>
          </div>
          <div class="offer-details">
            <div>物类 <b>${h(categoryName(def.category))}</b></div>
            <div>品阶 <b>${h(rarityName(def.rarity))}</b></div>
            ${isPawn ? `<div>当期 <b>${c.term} 日</b></div><div>赎金 <b>${Math.round(c.ask * (1 + c.interest))} 灵石</b></div>` : `<div>交割 <b>钱货两清</b></div><div>赎期 <b>无</b></div>`}
          </div>
          ${appraiseBox}
          ${caseSheet}
          <div class="customer-actions">${buttons.join("")}</div>
          <p class="offer-actions-note">${canAfford ? "接待已耗 1 时辰。开鉴价瞳另折 1 日寿元；压价不另耗时。" : "你的灵石不够，只能婉拒或先去筹措。"}${illegalKnown ? " 此当不合三规矩，收下会记脏账。" : ""}${c.haggleUsed && c.haggled ? " 已压过价。" : ""}${c.haggleFailed ? " 压价失败，对方反而抬了价。" : ""}</p>
        </div>`
    });
  }

  function customerResultModal(payload) {
    if (!payload) return "";
    const isPawn = payload.type === "pawn";
    return modalFrame({
      title: isPawn ? "当票已立" : "钱货两清",
      kicker: "柜上成交 · 第 " + S().day + " 夜",
      body: `
        <div class="result-box">
          <h4>${isPawn ? "「" + h(payload.item.name) + "」已入当柜" : "「" + h(payload.item.name) + "」已归铺中"}</h4>
          <p>${isPawn
            ? h(payload.customerName) + " 收下 " + payload.price + " 灵石，约定第 " + payload.dueDay + " 日前来赎回。到期未赎，当物归铺。"
            : "你付给 " + h(payload.customerName) + " " + payload.price + " 灵石，此物从此归万灵当铺所有。"}</p>
          <div class="reward-chips">
            <span class="reward-chip">${h(categoryName(payload.item.category))} · ${h(rarityName(payload.item.rarity))}</span>
            <span class="reward-chip">${isPawn ? "赎金 " + payload.returnAmount + " 灵石" : "已入行囊"}</span>
            ${isPawn ? `<span class="reward-chip">当息 ${payload.returnAmount - payload.price} 灵石</span>` : ""}
          </div>
        </div>
        <p class="modal-copy">${isPawn ? "活当未到期之前，不能出售、使用或解契。到期前记得在行囊里发催赎帖；没有回执，按则例不能转死当。" : "此物已在行囊中，可以出售、祭炼或解契。"}${payload.fake && payload.fakeKnown ? " 你清楚它是赝品，出手时莫要心存侥幸。" : ""}</p>`,
      foot: `<button class="btn btn-ghost" data-action="view-inventory">去行囊看看</button><button class="btn btn-primary" data-action="close-modal">收起</button>`
    });
  }

  /* =========================================================
     弹窗：物品
     ========================================================= */
  function itemModal(uid) {
    const inst = G.getItemInstance(uid);
    if (!inst) {
      return modalFrame({
        title: "物已不在",
        body: '<p class="modal-copy">这件东西已经不在行囊里了。</p>',
        foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
      });
    }
    const s = S();
    const def = DATA.itemById[inst.itemId];
    if (!def) return "";
    const isPawned = inst.status === "pawned";
    const isEquipped = inst.status === "equipped";
    const useLines = G.getUseLines(def);
    const equipLines = G.getEquipLines(def);
    const gain = G.getPurifyGain(inst);
    const canPurify = !def.noPurify && !def.quest;
    const canSell = !def.noSell && !def.quest && !isPawned && !isEquipped;
    const actions = [];

    if (def.use && !isPawned && !isEquipped) actions.push(`<button class="btn btn-ghost" data-action="use-item" data-uid="${h(inst.uid)}">服用 · 用掉此物</button>`);
    if (def.equip && !isPawned) {
      actions.push(isEquipped
        ? `<button class="btn btn-ghost" data-action="unequip-item" data-slot="${h(def.equip.slot)}">卸下</button>`
        : `<button class="btn btn-ghost" data-action="equip-item" data-uid="${h(inst.uid)}">祭炼</button>`);
    }
    if (canPurify && !isPawned && !isEquipped) {
      actions.push(`<button class="btn btn-ghost" data-action="purify-item" data-uid="${h(inst.uid)}" ${s.actions > 0 ? "" : "disabled"}>解契 · +${gain.cultivation} 修为 / +${gain.spirit} 功德</button>`);
    }
    if (canSell) actions.push(`<button class="btn btn-primary" data-action="sell-item" data-uid="${h(inst.uid)}">出售 · ${G.getSellPrice(inst)} 灵石</button>`);
    if (isPawned && inst.pawn) {
      actions.push(inst.pawn.reminderSent
        ? `<button class="btn btn-ghost" disabled>催赎帖已发 · 等回执</button>`
        : `<button class="btn btn-ghost" data-action="send-reminder" data-uid="${h(inst.uid)}">发催赎帖 · 按则例第十二条</button>`);
      actions.push(`<button class="btn btn-ghost" disabled>活当中 · 不可动</button>`);
    }

    const statusText = itemStatusText(inst);
    const priceText = isPawned ? G.getPawnReturn(inst) + " 灵石（赎金）" : (def.noSell || def.quest ? "不可出售（可解契）" : G.getSellPrice(inst) + " 灵石（估价）");
    const sourceText = inst.source || "来路不详";
    const tagText = (def.tags || []).map((t) => `<span class="tag">${h(t)}</span>`).join("");
    const detailRows = [
      ["物类", categoryName(def.category)],
      ["品阶", rarityName(def.rarity)],
      ["市价", def.price + " 灵石"],
      ["当前", priceText],
      ["来路", sourceText],
      ["气息", def.qi ? def.qi + " 缕" : "无"]
    ];
    if (isPawned && inst.pawn) {
      detailRows.push(["当期", "第 " + inst.pawn.dueDay + " 日到期"]);
      detailRows.push(["当主", inst.pawn.owner]);
      detailRows.push(["催赎帖", inst.pawn.reminderSent ? "已发 · 第 " + inst.pawn.reminderDay + " 日" : "未发"]);
    }
    if (inst.deadPawn) {
      detailRows.push(["旧当", "原当主 " + inst.deadPawn.owner + "，第 " + inst.deadPawn.dueDay + " 日绝当"]);
    }

    return modalFrame({
      title: h(def.name),
      kicker: categoryName(def.category) + " · " + rarityName(def.rarity),
      sub: statusText + (inst.fakeKnown ? " · 赝品" : ""),
      size: "modal-lg",
      body: `
        <div class="item-detail ${rarityClass(def.rarity)}">
          <div class="item-glyph">${h(def.glyph)}</div>
          <div>
            <h4>${h(def.name)}</h4>
            <div class="item-sub">${h(rarityName(def.rarity))} · ${h(categoryName(def.category))}${inst.fakeKnown ? ' · <span class="tag tag-red">赝品</span>' : ""}</div>
            <div class="hero-meta" style="margin-top:8px">${tagText}</div>
          </div>
        </div>
        <p class="modal-copy mt-16">${h(def.desc)}</p>
        ${inst.caseInfo && inst.caseInfo.verdict !== "clean" ? `<div class="case-sheet ${inst.caseInfo.verdict === "illegal" ? "is-illegal" : "is-suspect"}"><div class="case-title"><span>旧当验词</span><b>${h(G.caseVerdictText(inst.caseInfo))}</b></div><p class="case-verdict">${h(inst.caseInfo.issue || "")}</p></div>` : ""}
        <div class="item-lore">${h(def.lore)}</div>
        ${useLines.length ? `<div class="item-effects"><div class="effect-line"><strong style="font-weight:400;color:var(--ink-2)">使用</strong>：${h(useLines.join(" · "))}${def.use.text ? "。" + h(def.use.text) : ""}</div></div>` : ""}
        ${equipLines.length ? `<div class="item-effects"><div class="effect-line"><strong style="font-weight:400;color:var(--ink-2)">祭炼</strong>：${h(equipLines.join(" · "))}${def.equip.text ? "。" + h(def.equip.text) : ""}</div></div>` : ""}
        <div class="detail-grid">
          ${detailRows.map(([label, value]) => `<div class="detail-row"><span>${h(label)}</span><b>${h(value)}</b></div>`).join("")}
        </div>
        ${isPawned ? '<p class="ledger-note">这是活当。赎期未到之前，不能出售、服用、祭炼或解契。到期前记得发催赎帖：没有回执，按则例不能转死当，当期会顺延三日。</p>' : ""}
        ${actions.length ? `<div class="item-detail-actions">${actions.join("")}</div>` : ""}
        ${def.quest ? '<p class="ledger-note">此物牵涉一段旧账，不能出售或解契。</p>' : ""}`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
    });
  }

  function codexItemModal(id) {
    const def = DATA.itemById[id];
    if (!def) return "";
    return modalFrame({
      title: h(def.name),
      kicker: "灵物谱 · " + categoryName(def.category),
      sub: rarityName(def.rarity) + " · 已录入万象",
      body: `
        <div class="item-detail ${rarityClass(def.rarity)}">
          <div class="item-glyph">${h(def.glyph)}</div>
          <div>
            <h4>${h(def.name)}</h4>
            <div class="item-sub">${h(rarityName(def.rarity))} · ${h(categoryName(def.category))}</div>
            <div class="hero-meta" style="margin-top:8px">${(def.tags || []).map((t) => `<span class="tag">${h(t)}</span>`).join("")}</div>
          </div>
        </div>
        <p class="modal-copy mt-16">${h(def.desc)}</p>
        <div class="item-lore">${h(def.lore)}</div>
        <div class="detail-grid">
          <div class="detail-row"><span>市价</span><b>${def.price} 灵石</b></div>
          <div class="detail-row"><span>灵气</span><b>${def.qi || 0} 缕</b></div>
          <div class="detail-row"><span>品类</span><b>${h(categoryName(def.category))}</b></div>
          <div class="detail-row"><span>品阶</span><b>${h(rarityName(def.rarity))}</b></div>
        </div>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
    });
  }

  function characterModal(id) {
    const person = DATA.canon.characters.find((p) => p.id === id);
    if (!person) return "";
    return modalFrame({
      title: h(person.name),
      kicker: "人物志 · " + person.role,
      sub: person.realm + " · " + person.faction,
      body: `
        ${WLDP.portraits && DATA.portraitSprites && DATA.portraitSprites[person.id] ? `<div class="character-portrait pixel-portrait">${WLDP.portraits.markup(person.id)}</div>` : ""}
        <div class="customer-banner">
          <div class="customer-seal">${h(person.glyph)}</div>
          <div class="who">
            <h3>${h(person.name)}</h3>
            <p>${h(person.role)}</p>
            <div class="customer-tags"><span class="tag tag-jade">${h(person.realm)}</span><span class="tag tag-gold">${h(person.faction)}</span></div>
          </div>
        </div>
        <p class="modal-copy">${h(person.bio)}</p>
        <div class="relationship-block">
          <div class="panel-title"><h3>人物关系</h3><span>${DATA.getCharacterRelations(id).length} 条</span></div>
          ${DATA.getCharacterRelations(id).map((rel) => `<div class="relationship-row">
            <b>${h(rel.otherName)}</b>
            <span>${h(rel.label)}</span>
            <p>${h(rel.note)}</p>
          </div>`).join("")}
        </div>
        <p class="ledger-note">人物志只记录已经写进框架的关系。卷二至卷五的称呼与秘密，等剧情推进后再补。</p>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
    });
  }

  function codexCustomerModal(id) {
    const tpl = DATA.customerById[id];
    if (!tpl) return "";
    const known = S().codex.customers[id];
    if (!known) return "";
    const intro = (tpl.intros || [])[0] || "";
    return modalFrame({
      title: h(tpl.name),
      kicker: "过客录 · " + tpl.title,
      sub: "已见 · 其一言一行录入此卷",
      body: `
        <div class="character-portrait customer-portrait pixel-portrait">${WLDP.portraits.markup(DATA.portraitSprites && DATA.portraitSprites[tpl.id] ? tpl.id : "visitor")}</div>
        <div class="customer-banner">
          <div class="customer-seal">${h(tpl.glyph)}</div>
          <div class="who">
            <h3>${h(tpl.name)}</h3>
            <p>${h(tpl.title)}</p>
            <div class="customer-tags"><span class="tag">${h(tpl.mood)}</span><span class="tag">${tpl.type === "pawn" ? "常作活当" : tpl.type === "buyout" ? "常作绝当" : "活绝皆可"}</span></div>
          </div>
        </div>
        <p class="modal-copy">${h(tpl.bio || "")}</p>
        <div class="customer-speech">${h(intro)}</div>
        <p class="ledger-note">“${h(tpl.pawnLine || tpl.buyoutLine || "")}”</p>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
    });
  }

  /* =========================================================
     弹窗：铺面修缮
     ========================================================= */
  function upgradesModal() {
    const views = G.getUpgradeViews();
    return modalFrame({
      title: "修缮铺面",
      kicker: "一砖一瓦，皆是旧账",
      sub: "门面新增的客位与时辰，次日开张生效。",
      size: "modal-lg",
      body: `
        <div class="upgrade-list">
          ${views.map(({ track, level, cost, can }) => {
            let button = "";
            if (!cost) button = '<button class="btn btn-small" disabled>已至极致</button>';
            else button = `<button class="btn btn-small ${can.ok ? "btn-ghost" : ""}" data-action="upgrade" data-id="${h(track.id)}" ${can.ok ? "" : "disabled"}>修缮</button>`;
            return `
              <div class="upgrade-row">
                <div class="upgrade-glyph">${h(track.glyph)}</div>
                <div class="upgrade-main">
                  <h4>${h(track.name)} <span class="upgrade-level">${Array.from({ length: track.max }, (_, i) => `<i class="${i < level ? "on" : ""}"></i>`).join("")}</span></h4>
                  <p>${h(track.desc)}<br /><span style="color:var(--jade)">${h(track.effect)}</span></p>
                </div>
                <div class="upgrade-cost">
                  ${cost ? `灵石 <b>${cost.stones}</b><br />功德 <b>${cost.spirit}</b><br />${button}` : `已至 <b>第 ${track.max} 重</b><br /><button class="btn btn-small" disabled>已至极致</button>`}
                  ${!can.ok && cost ? `<br /><span class="tiny">${h(can.reason)}</span>` : ""}
                </div>
              </div>`;
          }).join("")}
        </div>
        <p class="ledger-note">修缮会消耗灵石与功德。功德来自解契、冻结疑当与守住规矩；灵石来自买卖与夜巡。</p>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
    });
  }

  function confirmModal(modal) {
    return modalFrame({
      title: h(modal.title || "确认"),
      kicker: modal.kicker || "旧账",
      size: "modal",
      body: `<div class="confirm-copy">${modal.body || ""}</div>`,
      foot: `<button class="btn btn-ghost" data-action="close-modal">再想想</button><button class="btn ${modal.danger ? "btn-danger" : "btn-primary"}" data-action="${h(modal.confirmAction)}">${h(modal.confirmLabel || "确认")}</button>`
    });
  }

  function breakthroughResultModal(payload) {
    if (!payload) return "";
    const ok = payload.success;
    return modalFrame({
      title: ok ? "破境" : "关隘未开",
      kicker: "修行 · 第 " + S().day + " 夜",
      body: `
        <div class="result-box">
          <h4 style="font-size:24px;color:${ok ? "var(--jade)" : "var(--vermilion)"}">${ok ? "丹田轰鸣，灵台洞开" : "灵气反冲，经脉如裂"}</h4>
          <p>${ok
            ? "你踏入「" + h(payload.realm.name) + "」。道体重塑，气血与灵力尽复，寿元增长。"
            : "你没能叩开这道关隘。修为损耗 " + payload.lost + " 点，气血也受了些伤。但路还在，灯也还亮着。"}</p>
          <div class="reward-chips">
            ${ok ? `<span class="reward-chip plus">境界 <b>${h(payload.realm.name)}</b></span><span class="reward-chip plus">寿元 <b>+${payload.realm.lifespan || 0}</b></span><span class="reward-chip">把握 ${Math.round(payload.chance * 100)}%</span>` : `<span class="reward-chip minus">修为 <b>-${payload.lost}</b></span><span class="reward-chip">把握 ${Math.round(payload.chance * 100)}%</span>`}
          </div>
        </div>`,
      foot: '<button class="btn btn-primary" data-action="close-modal">收功</button>'
    });
  }

  /* =========================================================
     弹窗：夜结
     ========================================================= */
  function dayModal(payload) {
    if (!payload) return "";
    const summary = payload.summary || {};
    const story = payload.story;
    const newDay = payload.day || S().day;
    const weather = payload.weather || U.weather(S().weatherId);
    const storyRewards = [];
    if (story) {
      (story.notes || []).forEach((n) => storyRewards.push(n));
      (story.items || []).forEach((item) => storyRewards.push("得到「" + item.name + "」"));
    }
    return modalFrame({
      title: "灯下结账",
      kicker: "第 " + summary.day + " 夜 · 天将明",
      sub: "落锁，收铺，清账。",
      size: "modal-lg",
      body: `
        <div class="day-summary">
          <div class="summary-section">
            <h4>今夜账目</h4>
            <div class="summary-line"><span>接待客人</span><b>${summary.served} 位</b></div>
            <div class="summary-line"><span>成交</span><b>${summary.accepted} 笔</b></div>
            <div class="summary-line"><span>未了生意</span><b>${summary.leftGuests} 位</b></div>
            <div class="summary-line"><span>柜上零卖</span><b class="good">+${summary.income} 灵石</b></div>
            ${summary.interest ? `<div class="summary-line"><span>活当当息</span><b class="good">+${summary.interest} 灵石</b></div>` : ""}
            ${summary.incense ? `<div class="summary-line"><span>铜印香火</span><b class="good">+${summary.incense} 功德</b></div>` : ""}
            <div class="summary-line"><span>一夜休整</span><b>气血 +${summary.restHp} · 灵力尽复</b></div>
            <div class="summary-line"><span>寿元流逝</span><b class="bad">-${summary.lifespanLoss} 日</b></div>
          </div>
          ${summary.pawns && summary.pawns.length ? `
            <div class="summary-section">
              <h4>当票结算</h4>
              ${summary.pawns.map((p) => `<div class="summary-line"><span>${h(p.name)} · 「${h(p.item)}」</span><b class="${p.outcome === "redeemed" ? "good" : p.outcome === "extended" ? "" : "bad"}">${p.outcome === "redeemed" ? "赎回 · +" + p.amount + " 灵石" : p.outcome === "extended" ? "未发催赎帖 · 顺延三日" : "逾期 · 死当归铺"}</b></div>`).join("")}
            </div>` : ""}
          ${story ? `
            <div class="day-story">
              ${story.beat.portrait && WLDP.portraits ? `<div class="story-portrait pixel-portrait">${WLDP.portraits.markup(story.beat.portrait)}</div>` : ""}
              <div class="story-glyph">${h(story.beat.glyph)}</div>
              <h3>${h(story.beat.title)}</h3>
              <div class="story-rule"></div>
              ${story.beat.paragraphs.map((p) => `<p>${h(p)}</p>`).join("")}
              ${storyRewards.length ? `<div class="reward-chips">${storyRewards.map((n) => `<span class="reward-chip plus">${h(n)}</span>`).join("")}</div>` : ""}
              ${story.spawned && story.spawned.length ? `<p class="ledger-note">门外多了一位客人：${story.spawned.map((c) => h(c.name)).join("、")}。</p>` : ""}
            </div>` : ""}
          <div class="new-day-banner">
            <div class="num">${newDay}</div>
            <p>第 ${newDay} 夜 · ${h(weather.name)}<br />${h(weather.line)} 今夜有 ${payload.guests || S().customers.length} 位客人候在门外。</p>
          </div>
        </div>`,
      foot: '<button class="btn btn-primary" data-action="close-day">开门迎客</button>'
    });
  }

  /* =========================================================
     弹窗：夜巡与斗法
     ========================================================= */
  function eventModal() {
    const s = S();
    const pending = s.pending;
    const event = DATA.eventById[pending.eventId];
    const area = DATA.areaById[pending.areaId];
    if (!event || !area) return "";
    if (pending.result) {
      const result = pending.result;
      return modalFrame({
        title: h(result.title),
        kicker: area.name + " · 夜巡归来",
        size: "modal-lg",
        closable: false,
        body: `
          <div class="event-outcome">
            <h4>${result.success === true ? "得手" : result.success === false ? "失手" : "了结"}</h4>
            <p>${h(result.text)}</p>
            ${result.notes && result.notes.length ? `<div class="reward-chips">${result.notes.map((n) => `<span class="reward-chip plus">${h(n)}</span>`).join("")}</div>` : ""}
            ${result.items && result.items.length ? `<div class="result-items">${result.items.map((item) => `<span class="result-item ${rarityClass(item.rarity)}"><i>${h(item.glyph)}</i>${h(item.name)}</span>`).join("")}</div>` : ""}
          </div>`,
        foot: '<button class="btn btn-primary" data-action="close-event-result">合上这一页</button>'
      });
    }
    return modalFrame({
      title: h(event.title),
      kicker: area.name + " · 夜巡",
      sub: "一时辰已耗 · 此路须择其一",
      size: "modal-lg",
      closable: false,
      body: `
        <div class="event-scene">
          <div class="event-sigil">${h(event.sigil)}</div>
          <div class="event-text">${event.text.map((p) => `<p>${h(p)}</p>`).join("")}</div>
          <div class="choice-list">
            ${event.choices.map((choice, index) => {
              const req = G.eventRequirement(choice);
              const odds = choice.check ? Math.round(G.eventOdds(choice) * 10) : null;
              const danger = Boolean(choice.battle);
              return `<button class="choice-btn${danger ? " is-danger" : ""}" data-action="choose-event" data-index="${index}" ${req.ok ? "" : "disabled"}>
                <span class="c-index">${["甲", "乙", "丙", "丁"][index] || index + 1}</span>
                <span class="c-main">${h(choice.label)}<small>${req.ok ? h(choice.hint || "") : h(req.reason || "条件不足")}</small></span>
                <span class="c-odds">${req.ok ? (odds != null ? "把握 " + odds + " 成" : danger ? "凶险" : "定数") : "不可"}</span>
              </button>`;
            }).join("")}
          </div>
          <p class="odds-note">${event.once ? "此夜之事只会发生一次。" : "同样的路，下一次未必再遇见同样的事。"}</p>
        </div>`,
      foot: '<button class="btn btn-quiet" data-action="abandon-event">转身回铺</button>'
    });
  }

  function battleModal() {
    const s = S();
    const b = s.battle;
    const d = G.derived();
    const active = b.phase === "active";
    if (!active) {
      const won = b.phase === "won";
      return `
        <div class="modal-screen">
          <div class="modal-backdrop"></div>
          <div class="modal modal-lg battle-modal" role="dialog" aria-modal="true" aria-label="斗法结果">
            <div class="modal-body battle-body">
              <div class="battle-scene">
                <div class="battle-result ${won ? "win" : "lose"}">
                  <h3>${won ? "胜" : "败"}</h3>
                  <p>${won ? "你收剑而立，" + h(b.name) + "已散作一地尘灰。" : "眼前一黑，再睁眼时已回到铺中。灯还亮着，你还有下一次机会。"}</p>
                  <div class="reward-chips">
                    ${(b.rewardLines || []).map((line) => `<span class="reward-chip">${h(line)}</span>`).join("")}
                  </div>
                  ${(b.rewardItems || []).length ? `<div class="result-items">${b.rewardItems.map((item) => `<span class="result-item ${rarityClass(item.rarity)}"><i>${h(item.glyph)}</i>${h(item.name)}</span>`).join("")}</div>` : ""}
                  <button class="btn btn-ghost" data-action="battle-close">收剑回铺</button>
                </div>
              </div>
            </div>
          </div>
        </div>`;
    }
    const techniques = s.player.techniques.map((id) => DATA.techniqueById[id]).filter((t) => t && t.active);
    const playerHp = U.clamp(s.player.hp, 0, d.maxHp);
    const playerMp = U.clamp(s.player.mp, 0, d.maxMp);
    return `
      <div class="modal-screen">
        <div class="modal-backdrop"></div>
        <div class="modal modal-lg battle-modal" role="dialog" aria-modal="true" aria-label="斗法">
          <div class="modal-body battle-body">
            <div class="battle-scene">
              <div class="battle-head">
                <div>
                  <p class="battle-kind">${h(b.source)} · 斗法</p>
                  <h3>${h(b.name)}</h3>
                </div>
                <span class="turn-count">第 ${b.turn} 回合</span>
              </div>
              <div class="enemy-stage">
                <div class="enemy-seal">${h(b.glyph)}</div>
                <div class="enemy-name">${h(b.name)}</div>
                <div class="enemy-sub">${h(b.sub)}</div>
                <div class="battle-bars">
                  <div class="battle-bar-row"><span>妖祟气血</span><div class="b-track"><div class="b-fill enemy" style="width:${pct(b.hp, b.maxHp)}%"></div></div><span class="b-num">${b.hp} / ${b.maxHp}</span></div>
                  <div class="battle-bar-row"><span>你的气血</span><div class="b-track"><div class="b-fill player" style="width:${pct(playerHp, d.maxHp)}%"></div></div><span class="b-num">${playerHp} / ${d.maxHp}</span></div>
                  <div class="battle-bar-row"><span>灵力</span><div class="b-track"><div class="b-fill mana" style="width:${pct(playerMp, d.maxMp)}%"></div></div><span class="b-num">${playerMp} / ${d.maxMp}</span></div>
                </div>
              </div>
              <div class="battle-log">
                ${(b.logs || []).map((log) => `<p class="${h(log.cls || "")}">${h(log.text)}</p>`).join("")}
              </div>
              <div class="battle-actions">
                <button class="btn" data-action="battle-basic">出招</button>
                <button class="btn" data-action="battle-guard">守势</button>
                <button class="btn" data-action="battle-flee">遁走</button>
                ${techniques.map((t) => `<button class="btn tech" data-action="battle-tech" data-id="${h(t.id)}" ${playerMp >= t.active.mp ? "" : "disabled"}>${h(t.name)} · ${t.active.mp}灵</button>`).join("")}
              </div>
              <p class="battle-foot-note">你与妖祟以命相搏。气血归零不会身死，但会失落部分灵石。</p>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* =========================================================
     弹窗：序章、帮助、存档
     ========================================================= */
  function introModal() {
    const intro = DATA.intro;
    return modalFrame({
      title: intro.title,
      head: false,
      closable: false,
      size: "modal-lg",
      className: "story-modal intro-modal",
      body: `
        ${WLDP.portraits && DATA.portraitSprites && DATA.portraitSprites.shen_yan ? `<div class="intro-portrait pixel-portrait">${WLDP.portraits.markup("shen_yan")}</div>` : ""}
        <div class="story-glyph">${h(intro.glyph)}</div>
        <h3>${h(intro.title)}</h3>
        <div class="story-rule"></div>
        ${intro.paragraphs.map((p) => `<p>${h(p)}</p>`).join("")}
        <div class="signature">${h(intro.signature)}</div>
        <div class="tutorial-grid">
          ${DATA.tutorial.map((step) => `<div class="tutorial-step"><span class="tutorial-glyph">${h(step.glyph)}</span><b>${h(step.title)}</b><p>${h(step.text)}</p></div>`).join("")}
        </div>`,
      foot: '<button class="btn btn-primary btn-large" data-action="close-intro">接下这盏灯</button>'
    });
  }

  function accountModal() {
    const accounts = WLDP.accounts.listAccounts();
    const active = WLDP.accounts.getActive();
    const current = accounts.find((acc) => acc.id === active.account.id) || accounts[0];
    const startedNote = UI.started ? '<p class="ledger-note">你正在店里。读取另一档或切换账号会先保存当前进度，再离开当前局。</p>' : "";
    const slotCards = (current.slots || []).map((slot) => {
      const hasSave = !slot.empty;
      const meta = hasSave
        ? "第 " + slot.day + " 夜 · " + slot.realm + " · " + (slot.updatedAt ? U.formatTime(slot.updatedAt) : "未记录")
        : "空存档位";
      return `<div class="account-slot${hasSave ? " has-save" : ""}">
        <div class="account-slot-head"><b>存档 ${slot.id}</b><span>${h(hasSave ? "已有旧账" : "可开新铺")}</span></div>
        <p>${h(meta)}</p>
        <div class="account-slot-actions">
          ${hasSave
            ? `<button class="btn btn-small btn-primary" data-action="slot-load" data-slot="${slot.id}">读取</button>`
            : `<button class="btn btn-small btn-primary" data-action="slot-new" data-slot="${slot.id}">新开</button>`}
          ${hasSave ? `<button class="btn btn-small" data-action="slot-new" data-slot="${slot.id}">覆盖新开</button>` : ""}
          ${hasSave ? `<button class="btn btn-small btn-quiet" data-action="slot-delete" data-slot="${slot.id}">删除</button>` : ""}
        </div>
      </div>`;
    }).join("");
    const accountRows = accounts.map((acc) => `<div class="account-row${acc.id === current.id ? " is-current" : ""}">
      <div><b>${h(acc.name)}</b><span>${acc.id === current.id ? "当前账号" : "本地账号"} · ${acc.slots.filter((s) => !s.empty).length}/2 档</span></div>
      ${acc.id === current.id ? '<em>使用中</em>' : `<button class="btn btn-small btn-ghost" data-action="account-switch" data-id="${h(acc.id)}">切换</button>`}
    </div>`).join("");
    return modalFrame({
      title: "账号与存档",
      kicker: "一个账号 · 两个存档位",
      sub: "当前：" + current.name,
      size: "modal-lg",
      body: `
        <div class="account-current">
          <div class="account-seal">账</div>
          <div><h3>${h(current.name)}</h3><p>本机账号 · 双存档位 · 两个存档的仙玉、卡权益、礼包记录各自独立</p></div>
        </div>
        <div class="account-slots">${slotCards}</div>
        ${startedNote}
        <div class="account-list-head"><h4>本机账号</h4><button class="btn btn-small btn-ghost" data-action="account-create">新建账号</button></div>
        <div class="account-list">${accountRows}</div>
        <p class="ledger-note">当前为本地账号，不含密码与云同步。正式接 TapTap / iOS / 微信小游戏时，把 <code>WLDP.accounts</code> 的本机存储换成平台账号与云存档接口即可。</p>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
    });
  }

  function accountCreateModal() {
    return modalFrame({
      title: "新建本机账号",
      kicker: "账号 · 双存档",
      sub: "本机最多两个账号",
      body: `
        <p class="modal-copy">给这个账号取一个名字。新建后默认选中存档 1，你也可以再开存档 2。</p>
        <label class="field-label" for="account-name-input">账号名</label>
        <input class="text-input" id="account-name-input" maxlength="12" autocomplete="off" placeholder="例如：沈砚" />
        <p class="ledger-note">本机账号只存在当前浏览器；清理站点数据会一起删除。正式版请用平台账号登录并做云存档。</p>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">取消</button><button class="btn btn-primary" data-action="confirm-account-create">创建</button>'
    });
  }

  function performanceModal() {
    const perf = WLDP.performance;
    const st = perf ? perf.getStatus() : null;
    if (!st) return "";
    const settings = st.settings || {};
    const detected = st.detected || {};
    const current = st.current || {};
    const manual = settings.mode === "manual";
    const target = manual && settings.targetFps ? settings.targetFps : detected.detectedFps || 60;
    const quality = current.quality || (manual && settings.quality !== "auto" ? settings.quality : detected.detectedQuality) || "medium";
    const platformNames = { android: "安卓", taptap: "TapTap", ios: "iOS", wechat: "微信小游戏", web: "浏览器" };
    const qualityNames = { low: "省电", medium: "均衡", high: "精细" };
    return modalFrame({
      title: "帧率与画质",
      kicker: "设备设置 · 30 / 60 / 120",
      sub: (platformNames[detected.platform] || detected.platform || "浏览器") + " · " + (detected.model || "未识别机型"),
      size: "modal-lg",
      body: `
        <div class="perf-status-grid">
          <div><span>识别档位</span><b>${h(detected.tierLabel || "未知")}</b></div>
          <div><span>目标帧率</span><b>${h(target)} FPS</b></div>
          <div><span>画质</span><b>${h(qualityNames[quality] || quality)}</b></div>
          <div><span>实测</span><b>${st.measuredFps ? st.measuredFps + " FPS" : "采样中"}</b></div>
        </div>
        <div class="perf-section">
          <div class="panel-title"><h3>帧率模式</h3><span>手动设置会写入本机</span></div>
          <div class="perf-choice-row">
            <button class="perf-choice${!manual ? " is-active" : ""}" data-action="perf-mode" data-mode="auto"><b>自动</b><span>按机型识别</span></button>
            <button class="perf-choice${manual ? " is-active" : ""}" data-action="perf-mode" data-mode="manual"><b>手动</b><span>自行覆盖</span></button>
          </div>
        </div>
        <div class="perf-section">
          <div class="panel-title"><h3>目标帧率</h3><span>硬件达不到时会自动降画质</span></div>
          <div class="perf-choice-row">
            ${[30, 60, 120].map((fps) => `<button class="perf-choice${Number(target) === fps ? " is-active" : ""}" data-action="perf-target" data-fps="${fps}"><b>${fps}</b><span>${fps === 30 ? "省电 / 低端" : fps === 60 ? "主流" : "高刷旗舰"}</span></button>`).join("")}
          </div>
        </div>
        <div class="perf-section">
          <div class="panel-title"><h3>画质</h3><span>30 帧会自动关闭过渡与战场特效</span></div>
          <div class="perf-choice-row">
            ${["low", "medium", "high"].map((q) => `<button class="perf-choice${quality === q ? " is-active" : ""}" data-action="perf-quality" data-quality="${q}"><b>${qualityNames[q]}</b><span>${q === "low" ? "少动画 / 少阴影" : q === "medium" ? "默认" : "全部动画"}</span></button>`).join("")}
          </div>
        </div>
        <p class="ledger-note">机型识别来自本机 UA / 平台桥接，可能与实际 SoC 有偏差；以手动设置为准。30 帧模式会关闭大部分 CSS 动画、背景模糊和战斗特效，60 帧为默认，120 帧仅在高质量档启用完整特效。</p>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">合上</button>'
    });
  }

  function helpModal() {
    return modalFrame({
      title: "掌柜须知",
      kicker: "万灵当铺 · 规矩",
      sub: "活当可赎，死当不追；绝当之契，莫问来路。",
      size: "modal-lg",
      body: `
        <div class="help-copy">
          ${DATA.help.map((block) => `<div class="help-block"><h4>${h(block.title)}</h4><p>${block.text}</p></div>`).join("")}
        </div>`,
      foot: '<button class="btn btn-ghost" data-action="close-modal">记下了</button>'
    });
  }

  function exportModal() {
    const s = S();
    const text = WLDP.exportSaveText(s);
    return modalFrame({
      title: "导出旧账",
      kicker: "存档",
      sub: "这段文字可以在任意设备上重新导入。",
      size: "modal-lg",
      body: `
        <p class="import-note">存档包含第 ${s.day} 夜的全部进度。请妥善保管，不要随意交给他人。</p>
        <textarea class="save-textarea" id="save-text" readonly>${h(text)}</textarea>`,
      foot: `
        <button class="btn btn-ghost" data-action="copy-save">复制</button>
        <button class="btn btn-ghost" data-action="download-save">下载 .json</button>
        <button class="btn btn-primary" data-action="close-modal">合上</button>`
    });
  }

  function importModal() {
    return modalFrame({
      title: "导入旧账",
      kicker: "存档",
      sub: "导入会覆盖当前进度。",
      size: "modal-lg",
      body: `
        <p class="import-note">将之前导出的存档全文粘贴到下面。导入前，请确认当前进度已不再需要。</p>
        <textarea class="save-textarea" id="import-text" placeholder="在此粘贴存档 JSON……"></textarea>`,
      foot: `
        <button class="btn btn-ghost" data-action="close-modal">取消</button>
        <button class="btn btn-danger" data-action="do-import">导入并覆盖</button>`
    });
  }

  function deathModal() {
    const s = S();
    return modalFrame({
      title: "灯灭",
      kicker: "万灵当铺 · 终",
      closable: false,
      size: "modal-lg",
      className: "story-modal death-modal",
      body: `
        <div class="story-glyph">滅</div>
        <h3>此账已清</h3>
        <div class="story-rule"></div>
        <p>灯油耗尽的那一夜，你在柜台后坐了很久。门外还有客人在等，山雾里也还有人在赶路。</p>
        <p>你把手里的最后一页账合上。灯焰缩成一点青色的灰，铺子却没有倒。它只是暂时闭上了眼。</p>
        <div class="reward-chips" style="justify-content:center">
          <span class="reward-chip">经营 <b>${s.day}</b> 夜</span>
          <span class="reward-chip">境界 <b>${h(DATA.realms[s.player.realm].name)}</b></span>
          <span class="reward-chip">声望 <b>${s.player.reputation}</b></span>
          <span class="reward-chip">解契 <b>${s.stats.itemsPurified}</b> 件</span>
        </div>`,
      foot: `
        <button class="btn btn-ghost" data-action="export-save">导出此账</button>
        <button class="btn btn-primary" data-action="new-after-death">另开新铺</button>`
    });
  }

  /* =========================================================
     操作
     ========================================================= */
  function toast(message, type) {
    const rootEl = $("toast-root");
    if (!rootEl) return;
    while (rootEl.children.length >= 4) rootEl.removeChild(rootEl.firstElementChild);
    const el = document.createElement("div");
    el.className = "toast type-" + (type || "normal");
    el.textContent = message;
    rootEl.appendChild(el);
    setTimeout(() => {
      el.classList.add("is-leaving");
      setTimeout(() => el.remove(), 320);
    }, 2600);
  }

  UI.onSaved = function (result) {
    if (result && result.ok) {
      UI.lastSaved = result.at;
      UI.saveError = "";
    } else {
      UI.saveError = (result && result.error) || "存档失败";
    }
    const el = $("save-state");
    if (el && UI.started) {
      el.textContent = UI.saveError ? "存档失败" : "已存 · " + U.formatTime(UI.lastSaved).slice(11);
      el.title = UI.saveError || "上次存档：" + U.formatTime(UI.lastSaved);
    }
  };

  function renderTutorial() {
    const rootEl = $("tutorial-root");
    if (!rootEl) return;
    document.querySelectorAll(".is-tutorial-target").forEach((el) => el.classList.remove("is-tutorial-target"));
    if (!WLDP.tutorial || !hasState()) { rootEl.innerHTML = ""; return; }
    const tutorialModal = UI.modal && ["customer", "customer-result"].includes(UI.modal.type);
    if (UI.modal && !tutorialModal) { rootEl.innerHTML = ""; return; }
    const step = WLDP.tutorial.currentStep();
    if (!step) { rootEl.innerHTML = ""; return; }
    const target = document.querySelector(step.target);
    if (target) {
      target.classList.add("is-tutorial-target");
      // 应用式界面不自动滚动页面；教程只做高亮，避免把顶栏滚出视口。
      if (!target.closest(".modal-screen")) target.getBoundingClientRect();
    }
    const s = S();
    const stepIndex = s.tutorial.step + 1;
    const total = WLDP.tutorial.steps.length;
    rootEl.innerHTML = `
      <div class="tutorial-card">
        <div class="tutorial-head"><span>新手教程 · ${stepIndex}/${total}</span><button class="tutorial-skip" data-action="skip-tutorial">跳过</button></div>
        <h4>${h(step.title)}</h4>
        <p>${h(step.text)}</p>
        <small>${h(step.hint || "")}</small>
      </div>`;
  }

  function returnToTitle() {
    UI.started = false;
    UI.modal = null;
    UI.drawerOpen = false;
    WLDP.state = null;
    $("game-shell").hidden = true;
    const drawer = $("drawer-root");
    if (drawer) drawer.innerHTML = "";
    refreshTitle();
  }

  function startNewGame(slotId) {
    WLDP.accounts.init();
    const active = WLDP.accounts.getActive();
    const slot = Number(slotId) || active.slotId || 1;
    WLDP.accounts.setActiveSlot(slot);
    const s = WLDP.createNewState();
    s.accountId = active.account.id;
    s.slotId = slot;
    WLDP.state = s;
    G.generateDayCustomers();
    UI.started = true;
    UI.loadedState = null;
    UI.view = "shop";
    UI.invCat = "all";
    UI.invStatus = "all";
    UI.codexTab = "items";
    UI.shopTab = "desk";
    UI.rechargeTab = "cards";
    UI.modal = { type: "intro", locked: true };
    UI.saveError = "";
    $("title-screen").hidden = true;
    $("game-shell").hidden = false;
    WLDP.saveGame(s);
    UI.lastSaved = s.updatedAt;
    renderAll();
  }

  function startContinue(slotId) {
    WLDP.accounts.init();
    const active = WLDP.accounts.getActive();
    const slot = Number(slotId) || active.slotId || 1;
    const loaded = WLDP.accounts.loadSlot(active.account.id, slot) || (Number(slotId) ? null : UI.loadedState);
    if (!loaded) {
      startNewGame(slot);
      return;
    }
    WLDP.accounts.setActiveSlot(slot);
    loaded.accountId = active.account.id;
    loaded.slotId = slot;
    UI.loadedState = loaded;
    WLDP.state = loaded;
    G.clampVitals();
    UI.started = true;
    UI.view = "shop";
    UI.rechargeTab = "cards";
    UI.modal = null;
    UI.saveError = "";
    UI.lastSaved = loaded.updatedAt;
    if (!loaded.customers.length && !loaded.flags.dead) {
      G.generateDayCustomers();
      WLDP.saveGame(loaded);
    }
    $("title-screen").hidden = true;
    $("game-shell").hidden = false;
    if (!loaded.flags.dead && !loaded.flags.introSeen) {
      UI.modal = { type: "intro", locked: true };
    }
    renderAll();
    if (!UI.modal && !loaded.flags.dead && !loaded.battle && !loaded.pending) {
      toast("旧账已翻开。");
    }
  }

  function requestCloseModal() {
    if (UI.busy) return;
    if (hasState() && UI.started) {
      if (S().battle) {
        if (S().battle.phase === "active") return;
        G.closeBattle();
        UI.modal = null;
        renderAll();
        return;
      }
      if (S().pending) {
        if (!S().pending.result) return;
        G.closeEventResult();
        UI.modal = null;
        renderAll();
        return;
      }
      if (S().flags.dead) {
        if (UI.modal && UI.modal.type === "export") {
          UI.modal = null;
          renderAll();
        }
        return;
      }
    }
    if (UI.modal && UI.modal.locked) return;
    UI.modal = null;
    renderAll();
  }

  function saveTextToFile() {
    const s = S();
    if (!s) return;
    const blob = new Blob([WLDP.exportSaveText(s)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "万灵当铺-第" + s.day + "日.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("旧账已导出。", "gain");
  }

  async function copySaveText() {
    const area = $("save-text");
    if (!area) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(area.value);
      } else {
        area.select();
        document.execCommand("copy");
      }
      toast("存档已复制。", "gain");
    } catch (err) {
      area.select();
      try { document.execCommand("copy"); toast("存档已复制。", "gain"); }
      catch (e2) { toast("复制失败，请手动全选复制。", "error"); }
    }
  }

  async function runEndDay() {
    if (UI.busy) return;
    UI.modal = null;
    renderAll();
    UI.busy = true;
    const curtain = $("night-curtain");
    curtain.classList.add("is-on");
    await U.sleep(620);
    let result = null;
    try {
      result = G.endDay();
    } catch (err) {
      console.error(err);
      toast("收铺时出了岔子，请再试一次。", "error");
    }
    curtain.classList.remove("is-on");
    UI.busy = false;
    if (!result) { renderAll(); return; }
    if (!result.ok) {
      toast(result.error || "此刻不能收铺。", "error");
      renderAll();
      return;
    }
    WLDP.tutorial.onAction("end-day");
    if (!result.death) {
      UI.modal = { type: "day", payload: result };
    }
    renderAll();
  }

  function requireLiveState() {
    if (!hasState() || !UI.started) return false;
    if (S().flags.dead) {
      toast("此账已清。", "error");
      return false;
    }
    return true;
  }

  function handleAction(el) {
    const action = el.dataset.action;
    if (!action) return;
    if (UI.busy) return;
    if (hasState() && S().flags.dead && !["new-after-death", "export-save", "download-save", "copy-save", "close-modal"].includes(action)) {
      return;
    }
    const uid = el.dataset.uid;
    const id = el.dataset.id;
    switch (action) {
      case "close-modal":
        requestCloseModal();
        break;

      case "open-drawer":
        UI.drawerOpen = true;
        renderDrawer();
        break;

      case "close-drawer":
        closeDrawer();
        break;

      case "open-mail": {
        const s = S();
        const ids = extraData().mails.map((m) => m.id);
        s.flags.mailRead = Array.from(new Set([].concat(s.flags.mailRead || [], ids)));
        G.save();
        UI.drawerOpen = false;
        UI.modal = { type: "mail" };
        renderAll();
        break;
      }

      case "open-pets":
        UI.drawerOpen = false;
        UI.modal = { type: "pets" };
        renderAll();
        break;

      case "open-artifacts":
        UI.drawerOpen = false;
        UI.modal = { type: "artifacts" };
        renderAll();
        break;

      case "open-settings":
        UI.drawerOpen = false;
        UI.modal = { type: "settings" };
        renderAll();
        break;

      case "mail-claim": {
        const s = S();
        const mail = extraData().mails.find((m) => m.id === id);
        if (!mail) break;
        s.flags.mailClaimed = Array.isArray(s.flags.mailClaimed) ? s.flags.mailClaimed : [];
        if (s.flags.mailClaimed.includes(id)) { toast("这封信已经领过了。", "normal"); break; }
        s.player.stones = (Number(s.player.stones) || 0) + (mail.reward.stones || 0);
        s.player.spirit = (Number(s.player.spirit) || 0) + (mail.reward.spirit || 0);
        s.flags.mailClaimed.push(id);
        WLDP.pushLog(s, "领取了「" + mail.subject + "」：" + (mail.reward.stones || 0) + " 灵石，" + (mail.reward.spirit || 0) + " 功德。", "gain");
        G.save();
        toast("已领取：" + (mail.reward.stones || 0) + " 灵石", "gain");
        renderAll();
        break;
      }

      case "pet-select": {
        const s = S();
        const pet = extraData().pets.find((p) => p.id === id);
        if (!pet) break;
        s.flags.pet = Object.assign({}, s.flags.pet || {}, { id: pet.id });
        WLDP.pushLog(s, "灵宠「" + pet.name + "」趴到了柜台边。", "normal");
        G.save();
        toast("已召唤「" + pet.name + "」", "gain");
        renderAll();
        break;
      }

      case "pet-upgrade": {
        const s = S();
        const view = petView();
        if (s.player.stones < view.cost) { toast("灵石不足，升灵需要 " + view.cost + " 灵石。", "error"); break; }
        s.player.stones -= view.cost;
        s.flags.pet.level = view.level + 1;
        s.player.base.luck = (Number(s.player.base.luck) || 0) + 1;
        WLDP.pushLog(s, "灵宠「" + view.def.name + "」升至 " + s.flags.pet.level + " 级，气运 +1。", "gain");
        G.save();
        toast("灵宠升灵：Lv." + s.flags.pet.level + " · 气运 +1", "gain");
        renderAll();
        break;
      }

      case "artifact-upgrade": {
        const s = S();
        const a = artifactView().find((x) => x.id === id);
        if (!a) break;
        if (a.level >= a.max) { toast("这件灵器已经进阶到顶了。", "normal"); break; }
        if (s.player.stones < a.cost) { toast("灵石不足，升级需要 " + a.cost + " 灵石。", "error"); break; }
        s.player.stones -= a.cost;
        s.flags.artifacts[id] = a.level + 1;
        s.player.base[a.stat] = (Number(s.player.base[a.stat]) || 0) + 1;
        WLDP.pushLog(s, "灵器「" + a.name + "」升至 Lv." + (a.level + 1) + "，" + a.statName + " +1。", "gain");
        G.save();
        toast("灵器进阶：Lv." + (a.level + 1) + " · " + a.statName + " +1", "gain");
        renderAll();
        break;
      }

      case "open-help":
        UI.modal = { type: "help" };
        renderAll();
        break;

      case "open-performance":
        UI.modal = { type: "performance" };
        renderAll();
        break;

      case "show-shop":
        if (WLDP.shopScene) WLDP.shopScene.open();
        break;

      case "replay-cinematic":
        if (WLDP.cinematic) WLDP.cinematic.replay();
        break;

      case "toggle-audio":
        if (WLDP.audio) WLDP.audio.toggle();
        if (UI.modal && UI.modal.type === "settings") renderModal();
        break;

      case "toggle-bgm":
        if (WLDP.audio && WLDP.audio.toggleBgm) WLDP.audio.toggleBgm();
        if (UI.modal && UI.modal.type === "settings") renderModal();
        break;

      case "shop-tab":
        UI.shopTab = el.dataset.tab || "desk";
        renderView();
        break;

      case "open-account":
        UI.drawerOpen = false;
        UI.modal = { type: "account" };
        renderAll();
        break;

      case "account-create":
        if (UI.started) { toast("先回封面，再新建账号。", "error"); break; }
        UI.modal = { type: "account-create" };
        renderAll();
        break;

      case "confirm-account-create": {
        const input = $("account-name-input");
        const result = WLDP.accounts.createAccount(input ? input.value : "本机掌柜");
        if (!result.ok) { toast(result.error, "error"); break; }
        refreshTitle();
        UI.modal = { type: "account" };
        renderModal();
        toast("新账号已建好，存档 1 待开。", "gain");
        break;
      }

      case "account-switch": {
        if (UI.started && WLDP.state) WLDP.saveGame(WLDP.state);
        const result = WLDP.accounts.switchAccount(id);
        if (!result.ok) { toast(result.error, "error"); break; }
        returnToTitle();
        UI.modal = { type: "account" };
        renderModal();
        break;
      }

      case "slot-load": {
        if (UI.started) {
          openConfirm({
            title: "读取这个存档？",
            kicker: "账号 · 双存档",
            body: "当前进度会先自动保存到当前存档位，然后读取选中的存档。",
            confirmLabel: "读取存档",
            confirmAction: "confirm-slot-load",
            payload: { slot: Number(el.dataset.slot) }
          });
        } else {
          startContinue(Number(el.dataset.slot));
        }
        break;
      }

      case "confirm-slot-load": {
        const payload = UI.modal && UI.modal.payload;
        UI.modal = null;
        if (UI.started && WLDP.state) WLDP.saveGame(WLDP.state);
        if (payload) startContinue(payload.slot);
        break;
      }

      case "slot-new": {
        const slot = Number(el.dataset.slot);
        const active = WLDP.accounts.getActive();
        const hasSave = WLDP.accounts.listSlots(active.account.id).find((s) => s.id === slot && !s.empty);
        if (hasSave || UI.started) {
          openConfirm({
            title: "另开新铺？",
            kicker: "账号 · 存档 " + slot,
            body: "存档 " + slot + " 的旧账会被新的开场覆盖。已有进度若想保留，请先导出。",
            confirmLabel: "另开新铺",
            confirmAction: "confirm-slot-new",
            payload: { slot: slot },
            danger: true
          });
        } else {
          startNewGame(slot);
        }
        break;
      }

      case "confirm-slot-new": {
        const payload = UI.modal && UI.modal.payload;
        UI.modal = null;
        if (payload) startNewGame(payload.slot);
        break;
      }

      case "slot-delete": {
        openConfirm({
          title: "删除存档 " + el.dataset.slot + "？",
          kicker: "账号 · 双存档",
          body: "这个存档位里的旧账会被永久删除；当前账号本身与其他存档不受影响。",
          confirmLabel: "删除存档",
          confirmAction: "confirm-slot-delete",
          payload: { slot: Number(el.dataset.slot) },
          danger: true
        });
        break;
      }

      case "confirm-slot-delete": {
        const payload = UI.modal && UI.modal.payload;
        UI.modal = null;
        const active = WLDP.accounts.getActive();
        if (payload) WLDP.accounts.deleteSlot(active.account.id, payload.slot);
        if (UI.started) returnToTitle();
        else refreshTitle();
        UI.modal = { type: "account" };
        renderModal();
        break;
      }

      case "perf-mode": {
        WLDP.performance.setMode(el.dataset.mode || "auto");
        toast(el.dataset.mode === "manual" ? "已切到手动帧率。" : "已切回自动帧率。", "normal");
        renderAll();
        break;
      }

      case "perf-target": {
        WLDP.performance.setTarget(Number(el.dataset.fps) || 0);
        toast("目标帧率： " + (el.dataset.fps || "自动") + " FPS。", "normal");
        renderAll();
        break;
      }

      case "perf-quality": {
        WLDP.performance.setQuality(el.dataset.quality || "auto");
        toast("画质档： " + (el.dataset.quality || "自动") + "。", "normal");
        renderAll();
        break;
      }

      case "open-upgrades":
        UI.modal = { type: "upgrades" };
        renderAll();
        break;

      case "recharge-tab":
        UI.view = "recharge";
        UI.rechargeTab = el.dataset.tab || "cards";
        renderAll();
        break;

      case "buy-product":
        UI.modal = { type: "product", id };
        if (WLDP.payments && WLDP.payments.isAllowed(UI.payMethod) === false) UI.payMethod = WLDP.payments.method();
        renderAll();
        break;

      case "pay-method":
        if (WLDP.payments && WLDP.payments.setMethod(el.dataset.method)) {
          UI.payMethod = el.dataset.method;
          renderAll();
        }
        break;

      case "confirm-buy": {
        if (!requireLiveState()) break;
        const result = G.purchaseProduct(id, {
          method: UI.payMethod || (WLDP.payments && WLDP.payments.method()),
          platform: WLDP.payments && WLDP.payments.platform().id
        });
        if (!result.ok) { toast(result.error, "error"); break; }
        UI.modal = null;
        const bonusLine = result.firstDouble ? " 首充基础仙玉已翻倍。" : "";
        const prefix = result.currency === "xian_yu" ? "仙玉兑换：" : result.simulated ? "模拟支付成功：" : "支付成功：";
        toast(prefix + result.product.name + " 已到账。" + bonusLine, "gain");
        renderAll();
        break;
      }

      case "claim-cards": {
        if (!requireLiveState()) break;
        const result = G.claimCardRewards();
        if (!result.ok) { toast(result.error, "error"); break; }
        toast("今日卡权益已入账：仙玉 +" + (result.total.xianYu || 0) + "，灵石 +" + (result.total.stones || 0) + (result.total.spirit ? "，功德 +" + result.total.spirit : "") + "。", "gain");
        renderAll();
        break;
      }

      case "open-recharge":
        UI.view = "recharge";
        renderAll();
        break;

      case "upgrade": {
        if (!requireLiveState()) break;
        const result = G.upgradeShop(id);
        toast(result.ok ? "铺子已修缮。" : result.error, result.ok ? "gain" : "error");
        renderAll();
        break;
      }

      case "open-customer": {
        if (!requireLiveState()) break;
        const result = G.openCustomer(uid);
        if (!result.ok) {
          toast(result.error, "error");
          break;
        }
        WLDP.tutorial.onAction("open-customer");
        UI.modal = { type: "customer", uid };
        renderAll();
        break;
      }

      case "appraise": {
        if (!requireLiveState()) break;
        const result = G.appraiseCustomer(uid);
        if (!result.ok) { toast(result.error, "error"); break; }
        if (!result.success) toast("这一眼没能看透。寿元已经折进去了。", "error");
        else if (result.caseInfo) toast("鉴定完毕：" + G.caseVerdictText(result.caseInfo) + "。", result.caseInfo.verdict === "clean" ? "gain" : "error");
        else toast(result.fakeRevealed ? "看出来了：这是赝品。" : "看出来了：是真东西。", result.fakeRevealed ? "error" : "gain");
        WLDP.tutorial.onAction("appraise");
        renderAll();
        break;
      }

      case "freeze": {
        if (!requireLiveState()) break;
        const result = G.freezeCustomer(uid);
        if (!result.ok) { toast(result.error, "error"); break; }
        UI.modal = null;
        WLDP.tutorial.onAction("freeze");
        toast("此当冻结为疑当。功德 +" + result.merit + "，声望 +1。", "gain");
        renderAll();
        break;
      }

      case "haggle": {
        if (!requireLiveState()) break;
        const result = G.haggleCustomer(uid);
        if (!result.ok) { toast(result.error, "error"); break; }
        toast(result.success ? "对方让了步，价压下来了。" : "压价不成，价反倒涨了些。", result.success ? "gain" : "error");
        renderAll();
        break;
      }

      case "accept": {
        if (!requireLiveState()) break;
        const result = G.acceptCustomer(uid);
        if (!result.ok) {
          toast(result.error, "error");
          renderAll();
          break;
        }
        const c = result.customer;
        WLDP.tutorial.onAction("accept");
        UI.modal = {
          type: "customer-result",
          payload: {
            item: defOf(result.item),
            customerName: c.name,
            price: result.price,
            type: result.type,
            dueDay: c.dueDay,
            term: c.term,
            returnAmount: result.type === "pawn" ? Math.round(result.price * (1 + c.interest)) : result.price,
            fake: Boolean(c.fake),
            fakeKnown: Boolean(c.fakeRevealed)
          }
        };
        renderAll();
        break;
      }

      case "decline": {
        if (!requireLiveState()) break;
        const result = G.declineCustomer(uid);
        UI.modal = null;
        toast(result.ok ? "你婉拒了这桩生意。" : result.error, result.ok ? "normal" : "error");
        renderAll();
        break;
      }

      case "open-item":
        UI.modal = { type: "item", uid };
        renderAll();
        break;

      case "sell-item": {
        if (!requireLiveState()) break;
        const inst = G.getItemInstance(uid);
        if (!inst) { toast("这件东西已经不在了。", "error"); break; }
        const def = DATA.itemById[inst.itemId];
        const price = G.getSellPrice(inst);
        openConfirm({
          title: "卖出「" + def.name + "」？",
          kicker: "行囊 · 出售",
          body: `<strong>${h(def.name)}</strong><br />此物会离开行囊，换回 <strong>${price} 灵石</strong>。${inst.fake ? "<br /><span style=\"color:var(--vermilion)\">你已看出它是赝品，卖不出真价。</span>" : ""}<br /><br />卖出之后，便不能再赎回。`,
          confirmLabel: "卖出 · " + price + " 灵石",
          confirmAction: "confirm-sell",
          payload: { uid }
        });
        break;
      }

      case "confirm-sell": {
        const payload = UI.modal && UI.modal.payload;
        if (!payload) break;
        const result = G.sellItem(payload.uid);
        UI.modal = null;
        if (result.ok) toast("卖出「" + result.def.name + "」，得 " + result.price + " 灵石。", "gain");
        else toast(result.error, "error");
        renderAll();
        break;
      }

      case "use-item": {
        if (!requireLiveState()) break;
        const result = G.useItem(uid);
        if (!result.ok) { toast(result.error, "error"); renderAll(); break; }
        UI.modal = null;
        toast("服下「" + result.def.name + "」。" + (result.notes || []).join("，"), "gain");
        renderAll();
        break;
      }

      case "equip-item": {
        if (!requireLiveState()) break;
        const result = G.equipItem(uid);
        if (!result.ok) { toast(result.error, "error"); renderAll(); break; }
        UI.modal = null;
        toast("「" + result.def.name + "」已祭炼。", "gain");
        renderAll();
        break;
      }

      case "unequip-item": {
        if (!requireLiveState()) break;
        const result = G.unequipItem(el.dataset.slot);
        if (!result.ok) { toast(result.error, "error"); break; }
        UI.modal = null;
        toast("已卸下法器。");
        renderAll();
        break;
      }

      case "purify-item": {
        if (!requireLiveState()) break;
        const result = G.purifyItem(uid);
        if (!result.ok) { toast(result.error, "error"); break; }
        UI.modal = null;
        toast("解契「" + result.def.name + "」：修为 +" + result.gain.cultivation + "，功德 +" + result.gain.spirit + "。", "gain");
        renderAll();
        break;
      }

      case "send-reminder": {
        if (!requireLiveState()) break;
        const result = G.sendReminder(uid);
        if (!result.ok) { toast(result.error, "error"); break; }
        WLDP.tutorial.onAction("send-reminder");
        toast("催赎帖已送到「" + result.owner + "」门前。第 " + result.dueDay + " 日到期，等回执。", "gain");
        renderAll();
        break;
      }

      case "meditate": {
        if (!requireLiveState()) break;
        const result = G.meditate();
        if (!result.ok) { toast(result.error, "error"); break; }
        toast("灯下打坐，修为 +" + result.gain + "。", "gain");
        renderAll();
        break;
      }

      case "breakthrough": {
        if (!requireLiveState()) break;
        const p = G.getRealmProgress();
        if (p.maxed || !p.ready) { toast("修为还不足，先再坐一会儿。", "error"); break; }
        openConfirm({
          title: "叩问关隘",
          kicker: "修行 · 破境",
          body: `你已积攒 <strong>${p.cultivation}</strong> 点修为，可尝试踏入 <strong>${h(p.next.name)}</strong>。<br />以你如今的道心与气运，破境把握约 <strong>${Math.round(p.chance * 100)}%</strong>。<br /><br />若失败，会损耗约三成修为与部分气血。破境不可急，但也不可一味等。`,
          confirmLabel: "凝神破境",
          confirmAction: "confirm-breakthrough"
        });
        break;
      }

      case "confirm-breakthrough": {
        if (!requireLiveState()) break;
        const result = G.attemptBreakthrough();
        if (!result.ok) { toast(result.error, "error"); break; }
        UI.modal = { type: "breakthrough-result", payload: result };
        renderAll();
        break;
      }

      case "learn-tech": {
        if (!requireLiveState()) break;
        const result = G.learnTechnique(id);
        toast(result.ok ? "参悟了「" + result.tech.name + "」。" : result.error, result.ok ? "gain" : "error");
        renderAll();
        break;
      }

      case "filter-inv": {
        if (el.dataset.cat) UI.invCat = el.dataset.cat;
        if (el.dataset.status) UI.invStatus = el.dataset.status;
        renderAll();
        break;
      }

      case "codex-tab":
        UI.codexTab = el.dataset.tab;
        renderAll();
        break;

      case "open-codex-item":
        UI.modal = { type: "codex-item", id };
        renderAll();
        break;

      case "open-codex-customer":
        UI.modal = { type: "codex-customer", id };
        renderAll();
        break;

      case "open-character":
        UI.modal = { type: "character", id };
        renderAll();
        break;

      case "explore-area": {
        if (!requireLiveState()) break;
        const result = G.startExplore(id);
        if (!result.ok) { toast(result.error, "error"); break; }
        renderAll();
        break;
      }

      case "choose-event": {
        if (!requireLiveState()) break;
        const index = Number(el.dataset.index);
        const result = G.chooseEvent(index);
        if (!result.ok) { toast(result.error, "error"); break; }
        renderAll();
        break;
      }

      case "close-event-result": {
        const result = G.closeEventResult();
        if (!result.ok) { if (result.error) toast(result.error, "error"); break; }
        renderAll();
        break;
      }

      case "abandon-event": {
        const result = G.abandonEvent();
        if (!result.ok) { if (result.error) toast(result.error, "error"); break; }
        renderAll();
        toast("你收了灯，转身回铺。");
        break;
      }

      case "battle-basic": {
        const result = G.battleAction("basic");
        if (!result.ok) toast(result.error, "error");
        renderAll();
        if (result.ok) WLDP.vfx.play("ink_slash", document.querySelector(".enemy-seal"));
        break;
      }

      case "battle-guard": {
        const result = G.battleAction("guard");
        if (!result.ok) toast(result.error, "error");
        renderAll();
        break;
      }

      case "battle-flee": {
        const result = G.battleAction("flee");
        if (!result.ok) toast(result.error, "error");
        else if (result.fled) toast("你借着夜色遁走了。");
        renderAll();
        break;
      }

      case "battle-tech": {
        const result = G.battleAction("tech", id);
        if (!result.ok) toast(result.error, "error");
        renderAll();
        if (result.ok) WLDP.vfx.play("lightning", document.querySelector(".enemy-seal"));
        break;
      }

      case "battle-close": {
        const result = G.closeBattle();
        if (!result.ok) { toast(result.error, "error"); break; }
        renderAll();
        break;
      }

      case "end-day": {
        if (!requireLiveState()) break;
        const s = S();
        const unresolved = s.customers.filter((c) => !c.resolved).length;
        const due = s.inventory.filter((i) => i.status === "pawned" && i.pawn && i.pawn.dueDay <= s.day).length;
        const dueSoon = s.inventory.filter((i) => i.status === "pawned").length;
        openConfirm({
          title: "落锁收铺",
          kicker: "第 " + s.day + " 夜 · 天将明",
          body: `<strong>${h(U.weather(s.weatherId).line)}</strong><br /><br />今夜尚余 <strong>${s.actions}</strong> 个时辰。门外还有 <strong>${unresolved}</strong> 位客人。落锁之后，未了的生意只能等明夜。<br /><br />柜台上有 <strong>${dueSoon}</strong> 件活当，其中 <strong>${due}</strong> 件今夜到期。夜结时会自动结算赎当与零卖流水。`,
          confirmLabel: "落锁收铺",
          confirmAction: "confirm-end-day"
        });
        break;
      }

      case "confirm-end-day":
        runEndDay();
        break;

      case "close-day":
        UI.modal = null;
        renderAll();
        toast("山门重开，客人已经候着了。");
        break;

      case "close-intro": {
        const s = S();
        s.flags.introSeen = true;
        WLDP.tutorial.start();
        UI.modal = null;
        renderAll();
        toast("门外的客人已经等了许久。");
        break;
      }

      case "skip-tutorial": {
        WLDP.tutorial.skip();
        renderAll();
        toast("教程已跳过；掌柜须知里还能查看规矩。");
        break;
      }

      case "view-inventory":
        UI.modal = null;
        UI.view = "inventory";
        renderAll();
        break;

      case "open-item-from-codex":
        UI.modal = { type: "codex-item", id };
        renderAll();
        break;

      case "save-now": {
        const result = G.save();
        toast(result.ok ? "旧账已记下。" : result.error, result.ok ? "gain" : "error");
        renderSaveState();
        break;
      }

      case "export-save":
        UI.modal = { type: "export" };
        renderAll();
        break;

      case "download-save":
        saveTextToFile();
        break;

      case "copy-save":
        copySaveText();
        break;

      case "import-save":
        UI.modal = { type: "import" };
        renderAll();
        break;

      case "do-import": {
        const area = $("import-text");
        if (!area) break;
        const result = WLDP.importSaveText(area.value);
        if (!result.ok) {
          toast(result.error, "error");
          break;
        }
        WLDP.state = result.state;
        G.clampVitals();
        UI.started = true;
        UI.view = "shop";
        UI.modal = null;
        UI.loadedState = null;
        if (!result.state.customers.length && !result.state.flags.dead && !result.state.battle && !result.state.pending) {
          G.generateDayCustomers();
        }
        const saved = WLDP.saveGame(result.state);
        UI.lastSaved = saved.ok ? result.state.updatedAt : 0;
        UI.saveError = saved.ok ? "" : saved.error;
        if (!result.state.flags.dead && !result.state.flags.introSeen) {
          UI.modal = { type: "intro", locked: true };
        }
        $("title-screen").hidden = true;
        $("game-shell").hidden = false;
        renderAll();
        toast("旧账已重新翻开。", "gain");
        break;
      }

      case "reset-game":
        openConfirm({
          title: "重开一铺？",
          kicker: "旧账",
          body: "这会抹去当前的全部进度，另开一间新的万灵当铺。<br /><br />若想留下这段旧账，请先导出存档。",
          confirmLabel: "擦去旧账",
          confirmAction: "confirm-reset",
          danger: true
        });
        break;

      case "confirm-reset":
        UI.modal = null;
        WLDP.deleteSave();
        startNewGame();
        break;

      case "new-after-death":
        WLDP.deleteSave();
        startNewGame();
        break;

      case "scroll-areas": {
        const target = $("area-section");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      }

      case "confirm-new-title": {
        UI.modal = null;
        startNewGame();
        break;
      }

      default:
        break;
    }
  }

  function defOf(inst) {
    return inst ? DATA.itemById[inst.itemId] : null;
  }

  /* =========================================================
     事件绑定与初始化
     ========================================================= */
  function onClick(event) {
    const titleButton = event.target.closest("[data-title-action]");
    if (titleButton) {
      const action = titleButton.dataset.titleAction;
      if (UI.busy) return;
      if (action === "enter") {
        if (UI.loadedState) startContinue();
        else startNewGame();
      } else if (action === "new" || action === "slots") {
        UI.modal = { type: "account" };
        renderAll();
      }
      return;
    }

    const nav = event.target.closest("[data-view]");
    if (nav) {
      if (UI.busy) return;
      if (hasState() && S().flags.dead) return;
      UI.view = nav.dataset.view;
      UI.drawerOpen = false;
      if (UI.modal && !UI.modal.locked) UI.modal = null;
      renderAll();
      const view = document.querySelector("#view");
      if (view) view.scrollTop = 0;
      return;
    }

    const actionEl = event.target.closest("[data-action]");
    if (actionEl) {
      event.preventDefault();
      handleAction(actionEl);
    }
  }

  function onKeyDown(event) {
    if (event.key === "Escape") {
      if (UI.busy) return;
      if (UI.drawerOpen) { closeDrawer(); return; }
      if (hasState() && S().battle && S().battle.phase === "active") return;
      if (UI.modal || (hasState() && S().pending)) requestCloseModal();
    }
  }

  UI.init = function () {
    WLDP.accounts.init();
    if (WLDP.audio) WLDP.audio.init();
    if (WLDP.payments) UI.payMethod = WLDP.payments.method();
    refreshTitle();
    if (WLDP.cinematic) WLDP.cinematic.maybePlay();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    const modalRoot = $("modal-root");
    if (modalRoot) {
      modalRoot.addEventListener("click", (event) => {
        if (event.target.classList.contains("modal-backdrop")) requestCloseModal();
      });
    }
    window.addEventListener("beforeunload", () => {
      if (hasState() && UI.started && !S().flags.dead) WLDP.saveGame(S());
    });
    renderModal();
  };

  UI.startNewGame = startNewGame;
  UI.startContinue = startContinue;
  UI.renderAll = renderAll;
  UI.toast = toast;
})(typeof window !== "undefined" ? window : globalThis);
