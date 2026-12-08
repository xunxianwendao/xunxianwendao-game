# 美术与 VFX 接入

## 已接入

来自 VfxSmith 的 **开放 MIT 预设**，未修改 PNG：

| 文件 | 用途 | 规格 |
| --- | --- | --- |
| `assets/vfx/arrow-shot.png` | 战斗普通出招 | 300×74 帧，58 帧，30 FPS，4×15 网格 |
| `assets/vfx/lightning-call.png` | 战斗技法 | 290×266 帧，91 帧，30 FPS，10×10 网格 |
| `assets/vfx/ink-slash.png` | 战斗普通出招（新） | 64×64 帧，9 帧，12 FPS，3×3 网格；VfxSmith Studio AI 生成 |

- 元数据：`js/data/vfx.js`
- 播放器：`js/ui/vfx.js`
- 触发：`battle-basic` 播 `ink_slash`，`battle-tech` 播 lightning
- `ink_slash` 由账号 Studio AI 生成：64×64 / 9 帧 / 12 FPS；扣 3.6 credits，生成后余额 511.4；导出包含 LICENSE/NOTICE/JSON
- 30 帧 / 低画质自动关闭；60/120 帧且非低画质才播
- 许可与上游 notices：`assets/vfx/LICENSE.txt`

来源：

- https://vfxsmith.com/effects/moves/arrow-shot/
- https://vfxsmith.com/effects/moves/lightning-call/
- https://vfxsmith.com/licenses/

## 你的 VfxSmith 账号与积分

已通过你登录的 Chrome 会话接入。账号是 **Studio AI**，开始时 515 credits；生成 `Ink Cinnabar Crescent Slash`、5 张主人物立绘、雨客立绘和应用图标后，当前余额 **485.45**。

按 VfxSmith 的定价页，AI 积分用于 **AI Remix 像素 VFX**，不是人像/厚涂立绘生成。它能做雨、灯笼、门光、技能、战斗特效，**不能替代人物立绘**。

我实际用账号发过沈砚对话立绘 prompt，VfxSmith 先自动拒绝：

> This looks like a character animation, building, or UI asset rather than a standalone VFX effect. Smith is built for 2D pixel-art VFX... No credits were charged and nothing was queued.

但界面提供 **Generate anyway**。点它之后，VfxSmith 仍然生成了可用的 64×96 像素人物立绘；沈砚扣 4.11 credits，随后苏见微、老白、丁九、陈阿婆和雨客各生成一张。静态应用图标被拒绝（只扣 0.15 分析费），改成 **Antique Bronze Sun Medallion** 动画印章后成功，扣 4.94；最终余额 **485.45**。所以它不是“完全不能画人/图标”，而是“默认不建议、需要强制或改成动画”；产出仍是像素风，不是厚涂。

已生成并接入的战斗特效：

- `assets/vfx/ink-slash.png` / `.json`
- 64×64，9 帧，12 FPS，3×3 网格
- `battle-basic` 触发
- 导出包内 LICENSE / NOTICE 保留在 `assets/vfx/ink-slash-LICENSE.txt` / `ink-slash-NOTICE.txt`

## 当前接入的 MIT 素材

当前接入的是**不需要登录的 MIT 开放预设**。

如果你要使用 Vault 包（付费、商业授权）：

1. 登录你的账号，导出 PNG sprite sheet（可同时导出 Godot/Unity 包）。
2. 把 sheet 放进 `assets/vfx/`。
3. 在 `js/data/vfx.js` 里加一条：

```js
DATA.vfx.my_skill = {
  name: "My skill",
  sheet: "assets/vfx/my-skill.png",
  frameW: 320,
  frameH: 180,
  cols: 8,
  rows: 6,
  frames: 48,
  fps: 30,
  scale: 0.8,
  license: "Vault · 你的账号授权"
};
```

4. 在 `battle-tech` 或事件里调用 `WLDP.vfx.play("my_skill", target)`。
5. 保留 VfxSmith 的授权说明；Vault 资产不要公开再分发。

## 铺子、入场 CG、人物立绘

| 内容 | 文件 | 说明 |
| --- | --- | --- |
| 立体铺子 | `js/ui/shop-scene.js` + `js/vendor/three.min.js` | 真 WebGL：屋檐、匾额、灯笼、双门、台阶、雨点、环绕镜头 |
| 入场 CG | `js/ui/cinematic.js` | 27 秒、6 镜头 Canvas 剧情动画：雨镇 → 铺门 → 门开人影 → 柜台翻账 → 铜印落账 → 题名；可跳过/重看 |
| 人物立绘 | `assets/portraits/illustrated/*.jpg` | 沈砚、苏见微、老白、丁九、陈阿婆 + 雨客；Pollinations/Flux 半写实插画 |
| 对话入口 | `js/ui/ui.js` + `js/ui/portraits.js` | 人物志、序章、夜结剧情、来客对话 |

**风格说明**：旧 SVG 剪影和 VfxSmith 64×96 像素立绘都被否决并删除。当前使用 Pollinations/Flux 的高分辨率半写实插画（627×800–896），用 `object-fit: cover` 裁切；VfxSmith 只负责 ink-slash 和青铜印图标。

3D 铺子使用本地 Three.js + 运行时几何体/CanvasTexture，是真正的 WebGL 场景；无 WebGL 时退回 CSS 3D。低画质/30 帧会停用雨点和镜头交互。

## 美术方向

VfxSmith 是像素 VFX 库，适合做战斗/技能/掉落特效，不适合替代人物立绘、场景原画。

- 当前 UI 仍是水墨纸张风；VFX 通过 `saturate(.78) sepia(.12)` 压色，避免和界面冲突。
- 人物立绘目前只有对话占位；如果要更精细的厚涂立绘，需要另找插画源，替换 `assets/portraits/` 并给客人/剧情加 `portrait` 字段。
- 如果要继续用 VfxSmith，可以做技能图标、战斗特写、掉落光效、界面转场。
- 若要把 VFX 变成角色动画，需要把 sprite sheet 导入 Aseprite/Godot/Unity，按 pivot 对齐。

## 性能

- arrow 约 56 KB；lightning 约 1.7 MB，仅高画质按需加载。
- 30 帧/低画质不创建 VFX DOM。
- 页面切后台暂停 CSS 动画。
- 详细机型分档见 [DEVICE_PROFILES.md](DEVICE_PROFILES.md)。
