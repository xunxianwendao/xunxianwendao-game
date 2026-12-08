# 原创音乐与音效

这版 BGM 与点击音效都是**原创合成**，没有采样、没有引用现有歌曲旋律。

## BGM

- 文件：`assets/audio/bgm_xunxian.mp3`（兼容旧 WebView；同目录保留 OGG 源）
- 试听源：`audio-source/bgm_xunxian.wav`
- MIDI：`audio-source/xunxian_theme.mid`（可直接导入 FL Studio 继续编曲）
- 时长：约 57.7 秒，循环
- 速度：68 BPM，4/4
- 调式：D 羽五声音阶（D / F / G / A / C）
- 配器思路：古筝式拨弦、低频铺底、钟磬、雨声、框鼓
- 生成源码：`tools/compose_audio.py`

`audio-source/xunxian_theme.mid` 是同一主题的 MIDI 草稿，可在 FL Studio 里换音色、加混响、重排结构，不会覆盖网页里的成品。

## 音效

| 文件 | 触发 |
| --- | --- |
| `sfx_tap.wav` | 普通按钮/导航 |
| `sfx_water.wav` | 客人卡、物品卡 |
| `sfx_paper.wav` | 返回、关闭、翻页 |
| `sfx_confirm.wav` | 确认、接客、落锁 |
| `sfx_error.wav` | 错误提示 |
| `sfx_coin.wav` | 购买、充值、铜钱 |

统一由 `js/core/audio.js` 播放；BGM 首次用户手势后启动，右上角「声/音」可静音。

## 点击水波

`js/core/audio.js` 在 `pointerdown` 时向点击坐标插入 `.click-ripple`：
两层金色/朱砂水波扩散，820ms 后移除。低画质下动画缩短。

## FL Studio

我没有直接写 `.flp` 二进制工程；源 MIDI/WAV 已放在 `audio-source/`。在 FL Studio 里：

1. `File → Import → MIDI file` 选 `audio-source/xunxian_theme.mid`
2. 给三轨换古筝/弦乐/低音音色
3. 需要成品时导出 WAV/MP3，覆盖 `assets/audio/bgm_xunxian.mp3`

当前网页版已经使用预渲染的原创 OGG，不依赖 FL Studio 打开。
