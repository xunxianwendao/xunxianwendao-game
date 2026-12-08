# 平台支付接入说明

## 平台矩阵

| 平台 | 可用支付 | 说明 |
| --- | --- | --- |
| Android / TapTap | 支付宝、微信支付 | 通过平台 SDK 或服务端统一下单；客户端只拿支付参数 |
| iOS | **Apple 内购（IAP）** | App Store 规则：应用内虚拟道具不得用支付宝/微信外部支付 |
| 微信小游戏 | 微信支付（`wx.requestPayment`） | 需小游戏 AppID、商户号、服务端签名 |
| 浏览器 / 试玩 | 模拟支付 | 仅开发测试，不产生真实扣款 |

> iOS 不能用支付宝/微信卖仙玉、卡权益或礼包。若要做 iOS，必须接 StoreKit 2 / IAP，并让服务端校验 App Store 收据。

## 当前代码

- 平台识别：`js/core/payments.js`
- 支付方式选择：商品弹窗中的“支付方式”
- 模拟支付适配器：`js/systems/monetization.js` 的 `WLDP.Payment`
- 订单记录：`state.monetization.orders`（商品、价格、平台、支付方式、模拟/平台）

当前 `WLDP.Payment.mode = "simulation"`：

```js
WLDP.Payment = {
  mode: "simulation",
  createOrder(item, state, options) { ... },
  verifyOrder(order) { ... }
};
```

它只写本地存档，不能上线收款。

## 服务端订单契约

### 1. 创建订单

`POST /api/orders`

```json
{
  "accountId": "acc_xxx",
  "productId": "card_month",
  "platform": "android",
  "method": "alipay",
  "slotId": 1
}
```

服务端必须：

- 从**服务端商品表**读取价格，不能相信客户端传来的金额
- 创建唯一 `orderId`，状态 `created`
- 返回平台支付参数（支付宝 `orderString` / 微信 `prepay_id` / Apple `productId`）
- 记录 `accountId / productId / price / method / status`

### 2. 客户端调起支付

- Android/TapTap：支付宝 SDK 或微信 OpenSDK
- 微信小游戏：`wx.requestPayment({ timeStamp, nonceStr, package, signType, paySign })`
- iOS：StoreKit `Product.purchase()`

### 3. 服务端验单与发货

`POST /api/orders/verify` 或平台异步回调：

- 支付宝：验证 `sign`、`out_trade_no`、金额、卖家
- 微信：验证 V3 签名、`out_trade_no`、金额、商户号
- Apple：验证 `transactionId` / `receipt`，校验 bundleId、productId

验单通过后：

1. `order.status = paid`
2. 按 `productId` 发货，写 `accountId` 的权益（卡到期时间、一次性礼包、仙玉余额）
3. 用 `orderId` 做幂等，重复回调不重复发货
4. 返回最新权益；客户端刷新，不自行判定支付成功

### 4. 退款 / 补单 / 客服

必须预留：

- 退款回调与权益回收（或标记负余额）
- 掉单查询（`GET /api/orders/:orderId`）
- 客服补单
- 未成年人充值限额与退款流程
- 价格公示、自动续费提示（周卡/月卡不是自动续费，需明确）

## 安全清单

- 客户端不存商户密钥、AppSecret、Apple 共享密钥
- 金额、商品、权益全部以服务端为准
- 订单幂等键：`orderId` + `accountId`
- 支付回调必须验签，不能只信 `return_url`
- 记录平台交易号，便于对账
- 卡权益到期按**服务端时间**计算；本地时间只做展示
- iOS 虚拟商品必须走 IAP；不要引导用户跳转支付宝/微信

## 本轮状态

已完成：

- 平台识别：Android / TapTap / iOS / 微信小游戏 / Web
- 支付方式选择：支付宝 / 微信 / Apple 内购 / 微信支付 / 模拟
- 订单字段：`platform`、`method`、`simulated`
- iOS 限制：只显示 Apple 内购
- 微信小游戏：只显示微信支付

未完成（需要商户资质和服务器）：

- 真实下单、验签、回调、发货、退款
- 平台登录（TapTap 登录 / Sign in with Apple / `wx.login`）
- 云存档
