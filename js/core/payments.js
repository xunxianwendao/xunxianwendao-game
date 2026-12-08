/* =========================================================
   万灵当铺 · 平台与支付方式
   只负责“选哪条支付通道”和订单参数；真实签名/回调必须在服务端。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};

  const PLATFORMS = {
    android: {
      id: "android", label: "安卓 / TapTap",
      methods: [
        { id: "alipay", label: "支付宝" },
        { id: "wechat", label: "微信支付" }
      ]
    },
    taptap: {
      id: "taptap", label: "TapTap",
      methods: [
        { id: "alipay", label: "支付宝" },
        { id: "wechat", label: "微信支付" }
      ]
    },
    ios: {
      id: "ios", label: "iOS",
      methods: [
        { id: "apple_iap", label: "Apple 内购" }
      ]
    },
    wechat: {
      id: "wechat", label: "微信小游戏",
      methods: [
        { id: "wechat_jsapi", label: "微信支付" }
      ]
    },
    web: {
      id: "web", label: "浏览器 / 试玩",
      methods: [
        { id: "simulation", label: "模拟支付" }
      ]
    }
  };

  function detect() {
    const ua = (root.navigator && root.navigator.userAgent) || "";
    if (root.wx && typeof root.wx.getSystemInfoSync === "function") return PLATFORMS.wechat;
    if (/TapTap/i.test(ua)) return PLATFORMS.taptap;
    if (/iPhone|iPad|iPod/i.test(ua)) return PLATFORMS.ios;
    if (/Android/i.test(ua)) return PLATFORMS.android;
    return PLATFORMS.web;
  }

  let platform = detect();
  let method = platform.methods[0].id;

  function methods() {
    return platform.methods.slice();
  }

  function setMethod(id) {
    if (platform.methods.some((m) => m.id === id)) {
      method = id;
      return true;
    }
    return false;
  }

  function isAllowed(id) {
    return platform.methods.some((m) => m.id === id);
  }

  WLDP.payments = {
    platforms: PLATFORMS,
    detect: detect,
    platform: function () { return platform; },
    methods: methods,
    method: function () { return method; },
    methodLabel: function (id) {
      const found = platform.methods.find((m) => m.id === (id || method));
      return found ? found.label : (id || method);
    },
    setMethod: setMethod,
    isAllowed: isAllowed,
    /* 服务端订单接口约定，真实接入时替换 */
    orderEndpoint: "/api/orders",
    verifyEndpoint: "/api/orders/verify"
  };
})(typeof window !== "undefined" ? window : globalThis);
