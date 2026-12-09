# 寻仙问道 · Android APK

## 产物

- 文件：`../寻仙问道_安卓_v1.5.0.apk`
- 包名：`com.wanling.dangpu`
- 版本：1.5.0（versionCode 12）
- minSdk：23（Android 6.0+）
- targetSdk：34
- 方向：竖屏
- 壳：原生 Android WebView，加载 `assets/www/index.html`
- 签名：debug keystore（v1/v2/v3 已验签）
- SHA-256：`5F3D50ECF61739683CFB7DF2BEA77ECBC34435F17217EA64DAEB7BAF4384D4FC`
- 新增：应用式固定界面与底部导航、VfxSmith 青铜印图标、原创 BGM/音效/局部水波、WebGL 3D 铺面、27 秒剧情动画、5 张主人物 + 雨客半写实插画、ink-slash 战斗特效；旧 SVG 与像素小人已删除

## 安装

1. 把 `寻仙问道_安卓_v1.5.0.apk` 传到 Android 手机。
2. 用文件管理器打开，允许“安装未知应用”。
3. 安装后桌面显示「寻仙问道」，点击即玩。

> 如果打开是白屏：先在应用商店更新 **Android System WebView**，再重开。
> 卸载应用会连同 WebView 的本地存档一起清除；游戏内可先导出存档。

## 当前 APK 的限制

- 支付仍是**本地模拟支付**：不会真实扣款。支付宝/微信/Apple 内购需要平台账号、商户号和服务器订单校验。
- 账号是**本机账号**，最多 2 个；每个账号 2 个存档位，两个存档的钱包/卡权益**互不共享**。
- 微信小游戏不能直接使用这个 DOM/WebView 包；微信小游戏需要 Canvas/引擎移植。
- APK 已签名并校验，但当前构建环境没有连接 Android 真机/模拟器，因此未执行 `adb install` 真机启动测试。Web 资源已用 Chrome 从 `android/assets/www/index.html` 启动验证通过。

## 重新打包（可选）

需要：

- Android SDK Build-Tools 34.0.0
- Android platform 34
- JDK 21
- 一个 debug keystore

核心步骤：

```text
aapt2 compile --dir res -o build/res.zip
aapt2 link -o build/app-base.apk -I android.jar \
  --manifest AndroidManifest.xml -R build/res.zip \
  --min-sdk-version 23 --target-sdk-version 34

javac -source 8 -target 8 -classpath android.jar -d build/classes \
  src/com/wanling/dangpu/MainActivity.java \
  src/com/wanling/dangpu/DeviceBridge.java

d8 --lib android.jar --min-api 23 --output build/dex \
  build/classes/com/wanling/dangpu/*.class

# 注意：不要把 assets 用 aapt2 -A 直接打进去。
# 在 Windows 上 aapt2 可能写入反斜杠路径，导致 WebView 找不到文件。
# 用 zip/jar 以正斜杠写入：
#   assets/www/index.html
#   assets/www/css/style.css
#   assets/www/js/...
#   assets/www/assets/vfx/...
#   classes.dex

zipalign -f 4 app-with-assets.apk app-aligned.apk
apksigner sign --ks debug.keystore --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android \
  --out 寻仙问道_安卓_v1.5.0.apk app-aligned.apk
apksigner verify --verbose 寻仙问道_安卓_v1.5.0.apk
```

源码目录：

```text
android/
├─ AndroidManifest.xml
├─ src/com/wanling/dangpu/MainActivity.java
├─ src/com/wanling/dangpu/DeviceBridge.java
├─ res/drawable/icon.png
├─ assets/www/        # 最新网页资源副本（含 portraits / shop-scene / cinematic）
└─ README.md
```


