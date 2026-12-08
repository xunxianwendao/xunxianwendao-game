# 手机机型分档与 30 / 60 / 120 帧

## 数据来源

- 文件：`手机型号总表_游戏帧数优化.docx`
- 规模：25 个品牌、7,784 条机型记录、6,521 个唯一型号代码
- 用途：游戏机型识别、帧率分档、画质配置下发
- 原表来源：MobileModels，CC BY-NC-SA 4.0（文档内注明“商用请自行核对许可”）

**本仓库没有打包这 7,784 条原始机型数据。** 只把表中的命名规律提炼成 `js/data/device-profiles.js` 的分档规则，避免在商业发行物里直接分发非商业许可的数据。正式上线前如需精确到型号，请换用有商业授权的机型库，或在服务端自行维护设备表。

## 三档策略

| 档位 | 目标帧率 | 画质 | 典型设备 | 表现 |
| --- | ---: | --- | --- | --- |
| 旗舰 | 120 | high | iPhone Pro、S24/S25 Ultra、Xiaomi 14–17、Find X7/X8、Mate 60/70、ROG 6+ | 完整过渡、背景雾、战斗特效 |
| 主流 | 60 | medium | iPhone 11–15 非 Pro、Galaxy S20–S22、Redmi Note/K、Reno、Nova、Pixel 6–8 | 默认动画，保留战斗特效 |
| 入门 | 30 | low | REDMI A、Galaxy A0x/A1x、畅享/Y 系列、老机型 | 关闭雾/月亮/装饰动画、模态模糊、卡面入场、战斗特效 |

未知机型回退：

- 8 核以上 + 6GB 以上：60 帧 / medium
- 其余：30 帧 / low
- iOS 未识别：60 帧 / medium

## 识别方式

`js/core/performance.js` 按以下顺序取机型：

1. 微信小游戏：`wx.getSystemInfoSync().model`
2. TapTap / 原生桥：`TapTapBridge.getDeviceModel()` / `NativeBridge.getDeviceModel()` / `AndroidBridge.getDeviceModel()`
3. Android UA：`Android ...; <model> Build/...`
4. iOS / iPad UA
5. 失败则 `未识别机型`

然后：

1. 用 `device-profiles.js` 的高/中/低正则匹配
2. 未命中则按品牌系列回退
3. 仍未命中则按核心数/内存回退
4. 用户可在「帧率」弹窗里手动覆盖 30 / 60 / 120 与画质

## 运行时降级

- `requestAnimationFrame` 每 1.5 秒采样一次实际帧率
- 自动模式连续两次低于目标 76% 时降一档画质
- 30 帧/低画质关闭：
  - 背景雾、月亮、装饰大字
  - 卡面/弹窗/标题入场动画
  - 模态 backdrop-filter
  - 战斗 VFX 层
- 页面切到后台时暂停所有 CSS 动画
- 低画质下不加载/不播放战斗特效

## 覆盖说明

开发时用原表做了规则校验，初版规则命中约 31% 的机型记录；其余为老机型、运营商版本或命名不规范记录，统一走硬件回退。**这不是精确 SoC 分档**，而是为了在不分发原始数据库的前提下给绝大多数设备一个保守起点。

## 自测

```bash
node tests/smoke-engine.js
```

会验证：

- `iPhone 15 Pro` → 120
- `Galaxy S24 Ultra` → 120
- `iPhone 12` → 60
- `REDMI A5` → 30
- 三档正则均可编译

浏览器里点侧栏「帧率」，可手动切 30/60/120，并看到实测 FPS 和识别档位。

## 后续建议

1. 正式上线时接服务端设备表或商业机型库，做精确 SoC 分档。
2. 在 Android/TapTap 原生桥里补 `getDeviceModel()` 和 `getRefreshRate()`。
3. iOS 用 `UIScreen.maximumFramesPerSecond` 判断 120Hz。
4. 微信小游戏用 `wx.getSystemInfoSync().benchmarkLevel` 做二次校正。
5. 对 30 帧设备默认关闭战斗 VFX；对 120 帧设备再开高帧动效。
