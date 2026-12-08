# 人物立绘

当前立绘由 **VfxSmith Studio AI** 生成，64×96 像素，透明底。

| 文件 | 人物 | 备注 |
| --- | --- | --- |
| `pixel/shen-yan.png` | 沈砚 | 58 帧 idle 循环 |
| `pixel/su-jianwei.png` | 苏见微 | 静态帧 |
| `pixel/lao-bai.png` | 老白 | 静态帧 |
| `pixel/ding-jiu.png` | 丁九 | 静态帧 |
| `pixel/chen-apo.png` | 陈阿婆 | 静态帧 |
| `pixel/visitor.png` | 普通来客 | 雨客，统一占位 |

`pixel/shen-yan.json` 是 VfxSmith 导出的 spritesheet 元数据；`pixel/LICENSE.txt` / `NOTICE.txt` 为导出许可与上游 notices。

## 替换

- 立绘尺寸保持 64×96（或 2:3），透明底。
- 更新 `js/data/portraits.js` 的 `sheet`、`frameW`、`frameH`、`cols`、`rows`、`frames`、`fps`。
- 静态图把 `cols/rows/frames` 设为 1。

> 这五张是像素风立绘，不是厚涂。若要厚涂，需要另找插画源，不能靠 VfxSmith 的 VFX 生成器。
