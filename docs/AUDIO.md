# 原创音乐与音效

这版 BGM 与点击音效都是**原创合成**，没有采样、没有引用现有歌曲旋律，也没有采样任何游戏的点击音（包括《红壤之下》）。

## BGM

- 文件：`assets/audio/bgm_xunxian.mp3`（游戏与 FL Studio 统一使用 MP3）
- 试听源：`audio-source/bgm_xunxian.wav`
- MIDI：`audio-source/xunxian_theme.mid`（可直接导入 FL Studio 继续编曲）
- 时长：约 84.7 秒，无缝循环（8ms 防爆音接缝，不做淡出）
- 速度：68 BPM，4/4
- 调式：C# 宫五声音阶（C# / D# / F# / G# / A#），A/B 两段主题
- 配器：**只有纯钢琴和纯古筝**
- **没有笙箫、雨声、鼓、低音轰鸣、噪声铺底**；轻混响，无恐怖音效
- **默认关闭**：进入游戏不播放 BGM；需要时在左上角三道杠 →「设置」→「背景音乐」手动打开，点击音效不受影响
- 生成源码：`tools/compose_audio.py`

`audio-source/xunxian_theme.mid` 是同一主题的 MIDI 草稿，可在 FL Studio 里换音色、加混响、重排结构，不会覆盖网页里的成品。

## 音效

| 文件 | 触发 |
| --- | --- |
| `sfx_tap.mp3` | 普通按钮/导航 |
| `sfx_water.mp3` | 客人卡、物品卡 |
| `sfx_paper.mp3` | 返回、关闭、翻页 |
| `sfx_confirm.mp3` | 确认、接客、落锁 |
| `sfx_error.mp3` | 错误提示 |
| `sfx_coin.mp3` | 购买、充值、铜钱 |

六个音效全部重新合成：普通点击为短木/瓷质感，水波为下行水滴，纸页为高音轻触，确认为古筝二音，错误为低音磬，铜钱为小铜铃。统一由 `js/core/audio.js` 播放；BGM 首次用户手势后启动，右上角「声/音」可静音。

## 点击水波

`js/core/audio.js` 在 `pointerdown` 时向点击坐标插入 `.click-ripple`：
两层金色/朱砂水波扩散，820ms 后移除。低画质下动画缩短。

## FL Studio

我没有直接写 `.flp` 二进制工程；源 MIDI/WAV 已放在 `audio-source/`。在 FL Studio 里：

1. `File → Import → MIDI file` 选 `audio-source/xunxian_theme.mid`
2. 按古筝 / 钢琴 / 笙 / 箫分配音色（主题 WAV 已带这四种配器）
3. 需要成品时导出 WAV/MP3，覆盖 `assets/audio/bgm_xunxian.mp3`

当前网页版已经使用预渲染的原创 OGG，不依赖 FL Studio 打开。
