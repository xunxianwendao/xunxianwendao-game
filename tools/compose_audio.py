#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
寻仙问道 · 原创古风主题《青石问灵》
24 小节，D 宫五声音阶（D E F# A B）。
配器：古筝、钢琴、笙、箫；无雨声、无鼓、无噪声铺底。
另外合成 6 个原创 UI 音效（不采样、不抄任何游戏）。
"""
import math
import os
import wave

import numpy as np

SR = 44100
BPM = 72
BEAT = 60 / BPM
BARS = 24
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "audio")
SRC = os.path.join(ROOT, "audio-source")
os.makedirs(OUT, exist_ok=True)
os.makedirs(SRC, exist_ok=True)

N = {
    "D2": 73.42, "E2": 82.41, "F#2": 92.50, "A2": 110.00, "B2": 123.47,
    "D3": 146.83, "E3": 164.81, "F#3": 185.00, "G3": 196.00, "A3": 220.00, "B3": 246.94,
    "D4": 293.66, "E4": 329.63, "F#4": 369.99, "G4": 392.00, "A4": 440.00, "B4": 493.88,
    "D5": 587.33, "E5": 659.25, "F#5": 739.99, "G5": 783.99, "A5": 880.00, "B5": 987.77,
    "D6": 1174.66,
}
CHORDS = [
    ("D", ["D3", "F#3", "A3"]),
    ("Bm", ["B2", "D3", "F#3"]),
    ("G", ["G3", "B3", "D4"]),
    ("Asus", ["A2", "B2", "E3"]),
]
# 原创主题 A：箫
A_THEME = [
    [("D5", 1), ("E5", .5), ("F#5", .5), ("A5", 1), ("F#5", 1)],
    [("E5", .5), ("D5", .5), ("B4", 1), ("A4", 2)],
    [("F#5", 1), ("A5", 1), ("B5", 1), ("A5", 1)],
    [("F#5", .5), ("E5", .5), ("D5", 1), ("B4", 2)],
    [("D5", .5), ("E5", .5), ("F#5", .5), ("A5", .5), ("B5", 1), ("A5", 1)],
    [("F#5", .5), ("E5", .5), ("D5", .5), ("E5", .5), ("F#5", 2)],
    [("A5", .5), ("F#5", .5), ("E5", 1), ("D5", 1), ("B4", 1)],
    [("A4", 1), ("B4", 1), ("D5", 2)],
]
# 原创主题 B：古筝，节奏更流动
B_THEME = [
    [("A5", .5), ("B5", .5), ("A5", .5), ("F#5", .5), ("E5", 1), ("D5", 1)],
    [("F#5", .5), ("A5", .5), ("B5", 1), ("A5", 1), ("F#5", 1)],
    [("E5", .5), ("F#5", .5), ("A5", .5), ("B5", .5), ("D6", 1), ("B5", 1)],
    [("A5", 1), ("F#5", 1), ("E5", 1), ("D5", 1)],
    [("D5", .5), ("E5", .5), ("F#5", .5), ("A5", .5), ("B5", 1), ("A5", 1)],
    [("B5", .5), ("A5", .5), ("F#5", .5), ("E5", .5), ("D5", 1), ("B4", 1)],
    [("A4", .5), ("B4", .5), ("D5", .5), ("E5", .5), ("F#5", 1), ("A5", 1)],
    [("B5", 1), ("A5", 1), ("F#5", 2)],
]


def adsr(n, a=0.01, d=0.1, s=0.65, r=0.25):
    a = max(1, int(a * SR)); d = max(1, int(d * SR)); r = max(1, int(r * SR))
    hold = max(0, n - a - d - r)
    env = np.concatenate([
        np.linspace(0, 1, a), np.linspace(1, s, d),
        np.full(hold, s), np.linspace(s, 0, r)
    ])
    if len(env) < n:
        env = np.pad(env, (0, n - len(env)))
    return env[:n]


def piano(freq, dur, amp=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR
    env = np.exp(-t * 1.65) * (1 - np.exp(-t * 320))
    # 钢琴：基频 + 轻微非谐泛音，无需噪声
    wave = np.zeros(n)
    for h, a in [(1, .62), (2, .20), (3, .09), (4, .05), (5, .025)]:
        wave += np.sin(2 * np.pi * freq * h * (1 + .0007 * h * h) * t) * a * np.exp(-t * (1.1 + h * .5))
    return wave * env * amp


def guzheng(freq, dur, amp=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR
    env = np.exp(-t * 3.4) * (1 - np.exp(-t * 400))
    wave = np.zeros(n)
    for h, a in [(1, .58), (2, .26), (3, .12), (4, .055), (5, .025)]:
        wave += np.sin(2 * np.pi * freq * h * t + .02 * h) * a * np.exp(-t * (2.2 + h * .55))
    # 古筝揉弦与轻微起音弯音
    wave *= 1 + .006 * np.sin(2 * np.pi * 5.2 * t + .3)
    wave *= 1 + .002 * np.sin(2 * np.pi * 2.1 * t)
    return wave * env * amp


def sheng(freq, dur, amp=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR
    env = adsr(n, .10, .18, .60, .55)
    vib = 1 + .004 * np.sin(2 * np.pi * 5.0 * t + .4)
    wave = (np.sin(2 * np.pi * freq * vib * t) * .62
            + np.sin(2 * np.pi * freq * 3.001 * vib * t) * .22
            + np.sin(2 * np.pi * freq * 5.004 * vib * t) * .08)
    return wave * env * amp


def xiao(freq, dur, amp=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR
    env = adsr(n, .12, .10, .72, .5)
    vib = 1 + .005 * np.sin(2 * np.pi * 4.6 * t + .8)
    wave = (np.sin(2 * np.pi * freq * vib * t) * .80
            + np.sin(2 * np.pi * freq * 2 * vib * t) * .11
            + np.sin(2 * np.pi * freq * 3 * vib * t) * .035)
    return wave * env * amp


def add(buf, x, at, pan=0.0):
    i = int(at * SR)
    if i >= len(buf) or len(x) == 0:
        return
    x = x[: len(buf) - i]
    l = math.sqrt(.5 * (1 - pan)); r = math.sqrt(.5 * (1 + pan))
    buf[i:i + len(x), 0] += x * l
    buf[i:i + len(x), 1] += x * r


def reverb(buf):
    out = buf.copy()
    for delay, gain in [(0.19, .16), (0.29, .10), (0.43, .06), (0.61, .035)]:
        d = int(delay * SR)
        if d < len(buf):
            out[d:] += buf[:-d] * gain
    return out


def compose():
    total = BARS * 4 * BEAT + 1.8
    mix = np.zeros((int(total * SR), 2), dtype=np.float64)

    # 钢琴伴奏 + 低音，每小节 8 个八分音符
    for bar in range(BARS):
        chord = CHORDS[bar % 4][1]
        at = bar * 4 * BEAT
        r = N[chord[0]]
        pattern = [r, N[chord[1]], N[chord[2]], r * 2, N[chord[1]], N[chord[2]], r * 2, N[chord[1]]]
        for j, f in enumerate(pattern):
            add(mix, piano(f, 4.2, .055 if bar >= 4 else .045), at + j * BEAT / 2, -.36)
        add(mix, piano(r / 2, 4 * BEAT * .95, .095), at, -.30)

    # 笙：整首的柔和和声底，进入后不抢旋律
    for bar in range(2, BARS):
        chord = CHORDS[bar % 4][1]
        at = bar * 4 * BEAT
        for j, name in enumerate(chord):
            add(mix, sheng(N[name], 4 * BEAT * 1.02, .026), at, -.15 + j * .16)

    # 前奏：箫的长音
    for i, (bar, name, dur) in enumerate([(2, "A4", 2), (3, "F#4", 2), (4, "E4", 4)]):
        add(mix, xiao(N[name], dur * BEAT, .10), bar * 4 * BEAT, -.05)

    # A 段（5–12 小节）：箫主旋律
    for i, phrase in enumerate(A_THEME):
        at = (4 + i) * 4 * BEAT
        cursor = 0.0
        for name, beats in phrase:
            add(mix, xiao(N[name], beats * BEAT * 1.15, .19), at + cursor * BEAT, -.04)
            add(mix, guzheng(N[name] / 2, beats * BEAT * .9, .045), at + cursor * BEAT, .3)
            cursor += beats

    # B 段（13–20 小节）：古筝主旋律，箫作高八度回声
    for i, phrase in enumerate(B_THEME):
        at = (12 + i) * 4 * BEAT
        cursor = 0.0
        for name, beats in phrase:
            add(mix, guzheng(N[name], beats * BEAT * 1.2, .20), at + cursor * BEAT, .2)
            add(mix, xiao(N[name] * 2, beats * BEAT * .7, .035), at + cursor * BEAT, -.2)
            cursor += beats

    # 20–23 小节尾声：回到箫与钢琴
    outro = [
        [("D5", 1), ("E5", .5), ("F#5", .5), ("A5", 1), ("F#5", 1)],
        [("E5", 1), ("D5", 1), ("B4", 2)],
        [("A4", .5), ("B4", .5), ("D5", 1), ("E5", 1), ("F#5", 1)],
        [("D5", 4)],
    ]
    for i, phrase in enumerate(outro):
        at = (20 + i) * 4 * BEAT
        cursor = 0.0
        for name, beats in phrase:
            add(mix, xiao(N[name], beats * BEAT * 1.35, .16), at + cursor * BEAT, -.06)
            add(mix, piano(N[name], beats * BEAT * 1.2, .055), at + cursor * BEAT, -.25)
            cursor += beats
        chord = CHORDS[i % 4][1]
        for j, name in enumerate(chord):
            add(mix, sheng(N[name], 4 * BEAT, .022), at, -.1 + j * .15)

    # 结尾轻钟（不是噪声；纯正弦泛音）
    at = 23 * 4 * BEAT
    n = int(4.2 * SR); t = np.arange(n) / SR
    bell = (np.sin(2 * np.pi * N["D5"] * t) + .35 * np.sin(2 * np.pi * N["D5"] * 2.01 * t)) * np.exp(-t * 1.2)
    add(mix, bell * .06, at, .1)

    mix = reverb(mix)
    # 循环淡入淡出，避免端点爆音
    fade = int(.45 * SR)
    mix[:fade] *= np.linspace(0, 1, fade)[:, None]
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    peak = np.max(np.abs(mix))
    if peak > 0:
        mix = mix / peak * .92
    # 软限幅，不产生失真
    mix = np.tanh(mix * 1.05) * .90
    return mix


def write_wav(path, stereo):
    pcm = np.clip(stereo, -1, 1)
    pcm = (pcm * 32767).astype("<i2")
    with wave.open(path, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())


def sfx_tap():
    n = int(.07 * SR); t = np.arange(n) / SR
    env = np.exp(-t * 42)
    x = (np.sin(2 * np.pi * 620 * t) * .6 + np.sin(2 * np.pi * 930 * t) * .18) * env
    return np.stack([x, x * .95], axis=1) * .55


def sfx_water():
    n = int(.24 * SR); t = np.arange(n) / SR
    f = 980 * np.exp(-t * 8) + 420
    env = np.exp(-t * 16) * (1 - np.exp(-t * 200))
    x = np.sin(2 * np.pi * f * t) * env
    return np.stack([x, np.roll(x, 6) * .9], axis=1) * .55


def sfx_paper():
    n = int(.16 * SR); t = np.arange(n) / SR
    env = np.exp(-t * 24)
    x = (np.sin(2 * np.pi * 1500 * t) * .18 + np.sin(2 * np.pi * 2100 * t) * .07) * env
    return np.stack([x, np.roll(x, 9)], axis=1) * .55


def sfx_confirm():
    n = int(.65 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * N["D5"] * t) * np.exp(-t * 5.5)
    b = np.sin(2 * np.pi * N["A5"] * t) * np.exp(-t * 7.0) * (t > .11)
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
    write_wav(os.path.join(OUT, "bgm_xunxian.wav"), mix)
    for name, data in [
        ("sfx_tap", sfx_tap()), ("sfx_water", sfx_water()), ("sfx_paper", sfx_paper()),
        ("sfx_confirm", sfx_confirm()), ("sfx_error", sfx_error()), ("sfx_coin", sfx_coin()),
    ]:
        write_wav(os.path.join(OUT, name + ".wav"), data)
    print("seconds", round(len(mix) / SR, 2), "wav", os.path.getsize(wav))


if __name__ == "__main__":
    main()
