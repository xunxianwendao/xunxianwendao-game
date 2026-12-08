/* 平台支付方式白盒测试：node tests/payment-platforms.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const source = fs.readFileSync(path.join(__dirname, "..", "js", "core", "payments.js"), "utf8");
const errors = [];
const assert = (condition, message) => { if (!condition) errors.push(message); };

function load(ua, wx) {
  const window = {};
  window.window = window;
  window.navigator = { userAgent: ua };
  if (wx) window.wx = wx;
  const ctx = { window, console };
  vm.createContext(ctx);
  vm.runInContext(source, ctx, { filename: "js/core/payments.js" });
  return window.WLDP.payments;
}

const android = load("Mozilla/5.0 (Linux; Android 13; SM-S911B Build/TP1A.220624.014) Chrome/120 Mobile Safari/537.36");
assert(android.platform().id === "android", "安卓平台识别错误");
assert(android.methods().map((m) => m.id).join(",") === "alipay,wechat", "安卓支付方式错误");

const ios = load("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Version/17.0 Mobile Safari/604.1");
assert(ios.platform().id === "ios", "iOS 平台识别错误");
assert(ios.methods().length === 1 && ios.methods()[0].id === "apple_iap", "iOS 必须只允许 Apple 内购");

const taptap = load("Mozilla/5.0 (Linux; Android 13; SM-S911B; TapTap) Chrome/120 Mobile Safari/537.36");
assert(taptap.platform().id === "taptap", "TapTap 平台识别错误");
assert(taptap.methods().map((m) => m.id).join(",") === "alipay,wechat", "TapTap 支付方式错误");

const wechat = load("Mozilla/5.0 (Linux; Android 13) Chrome/120", {
  getSystemInfoSync: () => ({ model: "iPhone 15 Pro" })
});
assert(wechat.platform().id === "wechat", "微信小游戏平台识别错误");
assert(wechat.methods().map((m) => m.id).join(",") === "wechat_jsapi", "微信小游戏应只显示微信支付");

const web = load("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120");
assert(web.platform().id === "web", "浏览器平台识别错误");
assert(web.methods().map((m) => m.id).join(",") === "simulation", "浏览器应为模拟支付");

console.log("寻仙问道 · 平台支付测试");
if (errors.length) {
  console.error("失败 " + errors.length + " 项：");
  errors.forEach((message) => console.error("  x " + message));
  process.exit(1);
}
console.log("  安卓 / TapTap / iOS / 微信小游戏 / 浏览器 支付方式均通过。");
