#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
寻仙问道 · 《青石问灵》v3
只用纯钢琴与纯古筝；C# 宫五声音阶：C# D# F# G# A#
68 BPM，24 小节，尾音折返实现无缝循环。
没有低音轰鸣、没有鼓、没有雨声、没有噪声铺底、没有钟磬。
"""
import math
import os
import wave

import numpy as np

SR = 44100
BPM = 68
BEAT = 60 / BPM
BARS = 24
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio-source")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "audio")
os.makedirs(SRC, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

N = {
    "C#3": 138.59, "D#3": 155.56, "F#3": 185.00, "G#3": 207.65, "A#3": 233.08,
    "C#4": 277.18, "D#4": 311.13, "F#4": 369.99, "G#4": 415.30, "A#4": 466.16,
    "C#5": 554.37, "D#5": 622.25, "F#5": 739.99, "G#5": 830.61, "A#5": 932.33,
    "C#6": 1108.73,
}
# 五声音阶内的开放和弦，全部协和
CHORDS = [
    ["C#3", "F#3", "G#3", "C#4"],
    ["F#3", "C#4", "F#4", "G#4"],
    ["G#3", "D#4", "G#4", "A#4"],
    ["A#3", "F#4", "A#4", "C#5"],
]
# A 段：古筝主旋律
A = [
    [("C#5", 1), ("D#5", .5), ("F#5", .5), ("G#5", 1), ("F#5", 1)],
    [("D#5", .5), ("C#5", .5), ("A#4", 1), ("G#4", 2)],
    [("F#5", 1), ("G#5", 1), ("A#5", 1), ("G#5", 1)],
    [("F#5", .5), ("D#5", .5), ("C#5", 1), ("A#4", 2)],
    [("C#5", .5), ("D#5", .5), ("F#5", .5), ("G#5", .5), ("A#5", 1), ("G#5", 1)],
    [("F#5", .5), ("D#5", .5), ("C#5", .5), ("D#5", .5), ("F#5", 2)],
    [("G#5", .5), ("F#5", .5), ("D#5", 1), ("C#5", 1), ("A#4", 1)],
    [("G#4", 1), ("A#4", 1), ("C#5", 2)],
]
# B 段：钢琴主旋律，落在中高音区
B = [
    [("C#5", .5), ("D#5", .5), ("F#5", 1), ("G#5", 1), ("F#5", 1)],
    [("D#5", .5), ("C#5", .5), ("A#4", 1), ("G#4", 1), ("C#5", 1)],
    [("F#5", .5), ("G#5", .5), ("A#5", 1), ("G#5", 1), ("F#5", 1)],
    [("D#5", 1), ("C#5", 1), ("A#4", 1), ("C#5", 1)],
    [("C#5", .5), ("D#5", .5), ("F#5", .5), ("G#5", .5), ("A#5", 1), ("G#5", 1)],
    [("F#5", .5), ("G#5", .5), ("F#5", .5), ("D#5", .5), ("C#5", 2)],
    [("A#4", .5), ("C#5", .5), ("D#5", 1), ("F#5", 1), ("G#5", 1)],
    [("C#5", 1), ("A#4", 1), ("G#4", 1), ("C#5", 1)],
]


def env(n, a=.008, d=.12, s=.55, r=.28):
    a = max(1, int(a * SR)); d = max(1, int(d * SR)); r = max(1, int(r * SR))
    hold = max(0, n - a - d - r)
    e = np.concatenate([np.linspace(0, 1, a), np.linspace(1, s, d), np.full(hold, s), np.linspace(s, 0, r)])
    if len(e) < n:
        e = np.pad(e, (0, n - len(e)))
    return e[:n]


def piano(freq, dur, amp=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR
    # 温柔钢琴：慢一点的起音，泛音自然衰减
    envl = np.exp(-t * 1.35) * (1 - np.exp(-t * 130))
    wave = np.zeros(n)
    for h, a in [(1, .58), (2, .22), (3, .10), (4, .045), (5, .018)]:
        wave += np.sin(2 * np.pi * freq * h * t + .03 * h) * a * np.exp(-t * (.75 + h * .35))
    return wave * envl * amp


def guzheng(freq, dur, amp=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR
    envl = np.exp(-t * 2.9) * (1 - np.exp(-t * 250))
    wave = np.zeros(n)
    for h, a in [(1, .54), (2, .23), (3, .10), (4, .04)]:
        wave += np.sin(2 * np.pi * freq * h * t + .015 * h) * a * np.exp(-t * (1.9 + h * .45))
    # 古筝揉弦，轻，不颤成恐怖片
    wave *= 1 + .0035 * np.sin(2 * np.pi * 4.8 * t + .5)
    return wave * envl * amp


def add(buf, x, at, pan=0.0):
    i = int(at * SR)
    if i >= len(buf) or len(x) == 0:
        return
    x = x[: len(buf) - i]
    l = math.sqrt(.5 * (1 - pan)); r = math.sqrt(.5 * (1 + pan))
    buf[i:i + len(x), 0] += x * l
    buf[i:i + len(x), 1] += x * r


def section(phrase, start_bar, instrument, accompaniment):
    """ accompaniment 0=钢琴, 1=古筝 """
    for i, notes in enumerate(phrase):
        at = (start_bar + i) * 4 * BEAT
        # 主旋律
        cursor = 0.0
        for name, beats in notes:
            if instrument == "guzheng":
                add(buf, guzheng(N[name], beats * BEAT * 1.30, .18), at + cursor * BEAT, .16)
            else:
                add(buf, piano(N[name], beats * BEAT * 1.20, .15), at + cursor * BEAT, -.12)
            cursor += beats
        # 对位：另一件乐器做轻和声/回音，不抢
        if accompaniment == 0:
            chord = CHORDS[i % 4]
            for j, name in enumerate(chord[:2]):
                add(buf, piano(N[name], 4 * BEAT, .07), at, -.22 + j * .06)
        else:
            chord = CHORDS[i % 4]
            for j, name in enumerate(chord[:3]):
                add(buf, guzheng(N[name], 4 * BEAT, .035), at, .2)


def compose():
    # 额外尾部用于折返，保证循环接缝不切断尾音
    tail = int(6 * SR)
    total = int(BARS * 4 * BEAT * SR) + tail
    global buf
    buf = np.zeros((total, 2), dtype=np.float64)

    # 钢琴：每小节柔和分解和弦，低音只到 C#3，避免轰鸣
    for bar in range(BARS):
        chord = CHORDS[bar % 4]
        at = bar * 4 * BEAT
        root, fifth, octave, color = chord
        pattern = [root, fifth, octave, color, fifth, octave, color, fifth]
        for j, name in enumerate(pattern):
            add(buf, piano(N[name], 3.2, .038), at + j * BEAT / 2, -.34)
        # 低音轻根音（不往下沉八度，避免低频轰鸣）
        add(buf, piano(N[root], 3.9, .030), at, -.28)

    # 古筝：整首的轻拨弦点，让循环不空
    for bar in range(BARS):
        chord = CHORDS[bar % 4]
        at = bar * 4 * BEAT
        for j, name in enumerate([chord[0], chord[1], chord[2], chord[3]]):
            add(buf, guzheng(N[name] * 2, 1.8, .022), at + j * BEAT, .34)

    # 前奏 4 小节：钢琴 + 稀疏古筝
    for i, name in enumerate(["C#5", "D#5", "F#5", "G#5"]):
        add(buf, guzheng(N[name], 2.2, .10), i * 4 * BEAT + BEAT, .18)
        add(buf, piano(N[name], 2.5, .07), i * 4 * BEAT + BEAT * 2, -.2)

    # A 段（4–12）：古筝旋律 + 钢琴和声
    section(A, 4, "guzheng", 0)
    # B 段（12–20）：钢琴旋律 + 古筝和声
    section(B, 12, "piano", 1)
    # 回到 A 的前四句（20–24）
    section(A[:4], 20, "guzheng", 0)

    # 尾部 6 秒折返到开头；不做淡出，循环点仍有尾音
    loop_len = int(BARS * 4 * BEAT * SR)
    body = buf[:loop_len].copy()
    tail_part = buf[loop_len:]
    if len(tail_part):
        body[: len(tail_part)] += tail_part[:loop_len]
    # 环形轻混响，避免普通混响在结尾断层
    out = body.copy()
    for delay, gain in [(0.17, .10), (0.29, .06), (0.47, .035)]:
        d = int(delay * SR)
        if d < loop_len:
            out += np.roll(body, d) * gain
    # 轻微限幅；只在循环接缝做 8ms 防爆音淡入淡出，不改变段落循环
    peak = np.max(np.abs(out))
    if peak > 0:
        out = out / peak * .92
    out = np.tanh(out * 1.02) * .92
    f = int(.008 * SR)
    if f > 0:
        out[:f] *= np.linspace(0, 1, f)[:, None]
        out[-f:] *= np.linspace(1, 0, f)[:, None]
    return out


def write_wav(path, stereo):
    pcm = np.clip(stereo, -1, 1)
    pcm = (pcm * 32767).astype("<i2")
    with wave.open(path, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())


# ---------------- 保留原有 6 个原创点击音效 ----------------
def sfx_tap():
    n = int(.07 * SR); t = np.arange(n) / SR
    envl = np.exp(-t * 42)
    x = (np.sin(2 * np.pi * 620 * t) * .6 + np.sin(2 * np.pi * 930 * t) * .18) * envl
    return np.stack([x, x * .95], axis=1) * .55


def sfx_water():
    n = int(.24 * SR); t = np.arange(n) / SR
    f = 980 * np.exp(-t * 8) + 420
    e = np.exp(-t * 16) * (1 - np.exp(-t * 200))
    x = np.sin(2 * np.pi * f * t) * e
    return np.stack([x, np.roll(x, 6) * .9], axis=1) * .55


def sfx_paper():
    n = int(.16 * SR); t = np.arange(n) / SR
    e = np.exp(-t * 24)
    x = (np.sin(2 * np.pi * 1500 * t) * .18 + np.sin(2 * np.pi * 2100 * t) * .07) * e
    return np.stack([x, np.roll(x, 9)], axis=1) * .55


def sfx_confirm():
    n = int(.65 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * N["C#5"] * t) * np.exp(-t * 5.5)
    b = np.sin(2 * np.pi * N["G#5"] * t) * np.exp(-t * 7.0) * (t > .11)
    return np.stack([a, b], axis=1) * .32


def sfx_error():
    n = int(.42 * SR); t = np.arange(n) / SR
    f = 150 * np.exp(-t * 2.0) + 70
    x = (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 7)
    return np.stack([x, x * .8], axis=1) * .48


def sfx_coin():
    n = int(.55 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 1480 * t) * np.exp(-t * 8)
    b = np.sin(2 * np.pi * 2220 * t) * np.exp(-t * 10)
    c = np.sin(2 * np.pi * 990 * t) * np.exp(-t * 5) * .35
    return np.stack([a + c, a * .75 + b], axis=1) * .22


def main():
    mix = compose()
    wav = os.path.join(SRC, "bgm_xunxian.wav")
    write_wav(wav, mix)
    # 不写入 assets 的 WAV，APK 只用压缩版
    for name, data in [
        ("sfx_tap", sfx_tap()), ("sfx_water", sfx_water()), ("sfx_paper", sfx_paper()),
        ("sfx_confirm", sfx_confirm()), ("sfx_error", sfx_error()), ("sfx_coin", sfx_coin()),
    ]:
        write_wav(os.path.join(OUT, name + ".wav"), data)
    print("loop seconds", round(len(mix) / SR, 3), "wav", os.path.getsize(wav), "bars", BARS)


if __name__ == "__main__":
    main()
