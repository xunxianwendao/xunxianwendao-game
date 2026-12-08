/* =========================================================
   万灵当铺 · 本地账号与双存档
   每个账号固定两个存档位；真实平台账号可在 AccountProvider 处替换。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA;
  const U = WLDP.util;

  const REGISTRY_KEY = "wanling_accounts_v1";
  const MAX_ACCOUNTS = 2;
  const SLOTS = [1, 2];

  function storage() { return root.localStorage || null; }
  function slotKey(accountId, slotId) { return "wanling_save_" + accountId + "_" + slotId; }
  function uid() { return U.uid("acc"); }

  function emptyRegistry() {
    return { version: 1, currentAccountId: "", activeSlot: 1, accounts: [] };
  }

  function readRegistry() {
    try {
      const raw = storage() && storage().getItem(REGISTRY_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.accounts)) return null;
      return parsed;
    } catch (err) { return null; }
  }

  function writeRegistry(registry) {
    try {
      storage().setItem(REGISTRY_KEY, JSON.stringify(registry));
      return true;
    } catch (err) { return false; }
  }

  function accountRecord(name) {
    return {
      id: uid(),
      name: name || "本机掌柜",
      platform: "local",
      createdAt: Date.now(),
      lastPlayedAt: 0,
      slots: SLOTS.map((id) => ({ id: id, empty: true, day: 0, realm: "", updatedAt: 0 }))
    };
  }

  function summaryFromRaw(raw) {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.player || !parsed.day) return null;
      return {
        empty: false,
        day: Number(parsed.day) || 1,
        realm: (DATA.realms[parsed.player.realm] || DATA.realms[0]).name,
        name: parsed.player.name || "沈砚",
        updatedAt: Number(parsed.updatedAt) || 0
      };
    } catch (err) { return null; }
  }

  function slotMeta(account, slotId) {
    const raw = storage() && storage().getItem(slotKey(account.id, slotId));
    const summary = summaryFromRaw(raw);
    return summary || { id: slotId, empty: true, day: 0, realm: "", updatedAt: 0 };
  }

  function ensure() {
    let registry = readRegistry();
    if (!registry) registry = emptyRegistry();
    if (!registry.accounts.length) {
      const legacy = storage() && storage().getItem(DATA.saveKey);
      const account = accountRecord(legacy ? "青石镇旧账" : "本机掌柜");
      registry.accounts.push(account);
      registry.currentAccountId = account.id;
      registry.activeSlot = 1;
      if (legacy) {
        try {
          const key = slotKey(account.id, 1);
          storage().setItem(key, legacy);
          const summary = summaryFromRaw(legacy);
          account.slots[0] = Object.assign({ id: 1, empty: false }, summary);
        } catch (err) { /* 迁移失败则保留空档 */ }
      }
      writeRegistry(registry);
    }
    if (!registry.accounts.some((a) => a.id === registry.currentAccountId)) {
      registry.currentAccountId = registry.accounts[0].id;
      registry.activeSlot = 1;
      writeRegistry(registry);
    }
    if (!SLOTS.includes(Number(registry.activeSlot))) registry.activeSlot = 1;
    return registry;
  }

  function currentAccount(registry) {
    const reg = registry || ensure();
    return reg.accounts.find((a) => a.id === reg.currentAccountId) || reg.accounts[0] || null;
  }

  function saveSlotRaw(state, accountId, slotId) {
    if (!state) return { ok: false, error: "没有可保存的游戏状态。" };
    const account = ensure().accounts.find((a) => a.id === accountId);
    if (!account) return { ok: false, error: "账号不存在。" };
    try {
      state.updatedAt = Date.now();
      storage().setItem(slotKey(accountId, slotId), JSON.stringify(state));
      const summary = summaryFromRaw(JSON.stringify(state)) || {};
      const slot = account.slots.find((s) => Number(s.id) === Number(slotId));
      if (slot) Object.assign(slot, summary, { id: Number(slotId), empty: false });
      account.lastPlayedAt = Date.now();
      const registry = ensure();
      const target = registry.accounts.find((a) => a.id === accountId);
      if (target) {
        const targetSlot = target.slots.find((s) => Number(s.id) === Number(slotId));
        if (targetSlot) Object.assign(targetSlot, summary, { id: Number(slotId), empty: false });
        target.lastPlayedAt = Date.now();
      }
      registry.currentAccountId = accountId;
      registry.activeSlot = Number(slotId);
      writeRegistry(registry);
      return { ok: true, at: state.updatedAt, accountId: accountId, slotId: Number(slotId) };
    } catch (err) {
      return { ok: false, error: "浏览器拒绝了本地存档。" };
    }
  }

  function loadSlot(accountId, slotId) {
    try {
      const raw = storage() && storage().getItem(slotKey(accountId, slotId));
      if (!raw) return null;
      return WLDP.normalizeState(JSON.parse(raw));
    } catch (err) { return null; }
  }

  function deleteSlot(accountId, slotId) {
    const registry = ensure();
    const account = registry.accounts.find((a) => a.id === accountId);
    if (!account) return false;
    try {
      storage().removeItem(slotKey(accountId, slotId));
      const slot = account.slots.find((s) => Number(s.id) === Number(slotId));
      if (slot) Object.assign(slot, { empty: true, day: 0, realm: "", updatedAt: 0 });
      writeRegistry(registry);
      return true;
    } catch (err) { return false; }
  }

  function createAccount(name) {
    const registry = ensure();
    if (registry.accounts.length >= MAX_ACCOUNTS) return { ok: false, error: "本机最多六个账号。" };
    const account = accountRecord(String(name || "").trim().slice(0, 12) || "本机掌柜");
    registry.accounts.push(account);
    registry.currentAccountId = account.id;
    registry.activeSlot = 1;
    writeRegistry(registry);
    return { ok: true, account: account };
  }

  function switchAccount(id) {
    const registry = ensure();
    if (!registry.accounts.some((a) => a.id === id)) return { ok: false, error: "账号不存在。" };
    registry.currentAccountId = id;
    registry.activeSlot = 1;
    writeRegistry(registry);
    return { ok: true, account: registry.accounts.find((a) => a.id === id) };
  }

  function setActiveSlot(slotId) {
    const registry = ensure();
    if (!SLOTS.includes(Number(slotId))) return false;
    registry.activeSlot = Number(slotId);
    writeRegistry(registry);
    return true;
  }

  function listSlots(accountId) {
    const registry = ensure();
    const account = registry.accounts.find((a) => a.id === accountId) || currentAccount(registry);
    if (!account) return [];
    return SLOTS.map((id) => Object.assign({ id: id }, slotMeta(account, id)));
  }

  function listAccounts() {
    const registry = ensure();
    return registry.accounts.map((account) => ({
      id: account.id,
      name: account.name,
      platform: account.platform,
      createdAt: account.createdAt,
      lastPlayedAt: account.lastPlayedAt || 0,
      current: account.id === registry.currentAccountId,
      slots: SLOTS.map((id) => Object.assign({ id: id }, slotMeta(account, id)))
    }));
  }

  function getActive() {
    const registry = ensure();
    return { account: currentAccount(registry), slotId: Number(registry.activeSlot) || 1 };
  }

  function hasActiveSave() {
    const active = getActive();
    return Boolean(active.account && storage() && storage().getItem(slotKey(active.account.id, active.slotId)));
  }

  function loadActive() {
    const active = getActive();
    if (!active.account) return null;
    return loadSlot(active.account.id, active.slotId);
  }

  function saveActive(state) {
    const active = getActive();
    if (!active.account) return { ok: false, error: "没有可用账号。" };
    return saveSlotRaw(state, active.account.id, active.slotId);
  }

  function deleteActive() {
    const active = getActive();
    if (!active.account) return false;
    return deleteSlot(active.account.id, active.slotId);
  }

  WLDP.accounts = {
    init: ensure,
    listAccounts: listAccounts,
    current: currentAccount,
    getActive: getActive,
    listSlots: listSlots,
    createAccount: createAccount,
    switchAccount: switchAccount,
    setActiveSlot: setActiveSlot,
    loadSlot: loadSlot,
    saveSlot: saveSlotRaw,
    deleteSlot: deleteSlot,
    hasActiveSave: hasActiveSave,
    loadActive: loadActive,
    saveActive: saveActive,
    deleteActive: deleteActive,
    slotKey: slotKey
  };

  /* 让原有 saveGame/loadGame 自动落到当前账号、当前存档位 */
  WLDP.getSaveRaw = function () {
    const active = getActive();
    try { return active.account ? storage().getItem(slotKey(active.account.id, active.slotId)) : null; } catch (err) { return null; }
  };
  WLDP.hasSave = function () { return hasActiveSave(); };
  WLDP.loadGame = function () { return loadActive(); };
  WLDP.saveGame = function (state) { return saveActive(state); };
  WLDP.deleteSave = function () { return deleteActive(); };
})(typeof window !== "undefined" ? window : globalThis);
