#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
寻仙问道 · 原创古风 BGM / UI 音效
纯 Python + numpy 合成，无采样、无第三方旋律。
输出 assets/audio/bgm_xunxian.wav / .ogg 与 SFX wav。
"""
import math
import os
import wave

import numpy as np

SR = 22050
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "audio")
os.makedirs(OUT, exist_ok=True)

NOTE = {
    "D2": 73.42, "F2": 87.31, "G2": 98.00, "A2": 110.00, "Bb2": 116.54,
    "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.00,
    "A3": 220.00, "Bb3": 233.08, "C4": 261.63, "D4": 293.66, "E4": 329.63,
    "F4": 349.23, "G4": 392.00, "A4": 440.00, "C5": 523.25, "D5": 587.33,
}

rng = np.random.default_rng(20261203)


def adsr(n, attack=0.01, decay=0.12, sustain=0.6, release=0.35):
    a = max(1, int(attack * SR)); d = max(1, int(decay * SR)); r = max(1, int(release * SR))
    s = max(0, n - a - d - r)
    env = np.concatenate([np.linspace(0, 1, a), np.linspace(1, sustain, d), np.full(s, sustain), np.linspace(sustain, 0, r)])
    if len(env) < n:
        env = np.pad(env, (0, n - len(env)))
    return env[:n]


def pluck(freq, dur, amp=1.0):
    n = max(1, int(dur * SR))
    t = np.arange(n) / SR
    env = np.exp(-t * 4.2) * (1 - np.exp(-t * 280))
    # 古筝式泛音列，高频衰减更快
    wave = (np.sin(2 * np.pi * freq * t) * 0.62
            + np.sin(2 * np.pi * freq * 2.003 * t) * 0.24 * np.exp(-t * 2.2)
            + np.sin(2 * np.pi * freq * 3.008 * t) * 0.10 * np.exp(-t * 3.2)
            + np.sin(2 * np.pi * freq * 4.017 * t) * 0.05 * np.exp(-t * 4.4))
    # 轻微揉弦
    wave *= 1 + 0.004 * np.sin(2 * np.pi * 5.3 * t + 0.7)
    return wave * env * amp


def pad(freq, dur, amp=1.0):
    n = max(1, int(dur * SR))
    t = np.arange(n) / SR
    env = adsr(n, 0.55, 0.7, 0.55, 1.4)
    wave = (np.sin(2 * np.pi * freq * t) * 0.62
            + np.sin(2 * np.pi * (freq * 1.002) * t + 0.8) * 0.22
            + np.sin(2 * np.pi * (freq * 0.499) * t) * 0.16)
    return wave * env * amp


def bell(freq, dur, amp=1.0):
    n = max(1, int(dur * SR))
    t = np.arange(n) / SR
    env = np.exp(-t * 1.8) * (1 - np.exp(-t * 120))
    wave = (np.sin(2 * np.pi * freq * t) * 0.7
            + np.sin(2 * np.pi * freq * 2.01 * t) * 0.22
            + np.sin(2 * np.pi * freq * 3.98 * t) * 0.08)
    return wave * env * amp


def drum(dur=0.5, amp=1.0):
    n = max(1, int(dur * SR))
    t = np.arange(n) / SR
    f = 70 * np.exp(-t * 13) + 42
    env = np.exp(-t * 8.5)
    click = rng.normal(0, 0.08, n) * np.exp(-t * 55)
    return (np.sin(2 * np.pi * f * t) * 0.85 + click) * env * amp


def rain(dur, amp=0.018):
    n = int(dur * SR)
    noise = rng.normal(0, 1, n)
    # 一阶低通 + 慢速起伏
    out = np.zeros(n)
    prev = 0.0
    for i in range(0, n, 8):
        chunk = noise[i:i + 8]
        if len(chunk):
            chunk = chunk + prev * 0.55
            out[i:i + len(chunk)] = chunk
            prev = chunk[-1]
    env = 0.55 + 0.45 * np.sin(np.arange(n) / SR * 0.7) ** 2
    return out * env * amp


def add(buf, x, at, pan=0.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    x = x[: len(buf) - i]
    left = math.sqrt(0.5 * (1 - pan))
    right = math.sqrt(0.5 * (1 + pan))
    buf[i:i + len(x), 0] += x * left
    buf[i:i + len(x), 1] += x * right


def reverb(buf, taps=((0.13, 0.20), (0.27, 0.12), (0.41, 0.07), (0.61, 0.035))):
    out = buf.copy()
    for delay, gain in taps:
        d = int(delay * SR)
        if d < len(buf):
            out[d:] += buf[:-d] * gain
    return out


def make_bgm():
    bpm = 68
    beat = 60 / bpm
    bars = 16
    total = bars * 4 * beat + 1.2
    n = int(total * SR)
    mix = np.zeros((n, 2), dtype=np.float64)
    add(mix, rain(total, 0.020), 0)

    # 和弦：每两小节换一次，D 羽调式色彩
    chords = [
        ("D3", "F3", "A3"), ("Bb2", "D3", "F3"),
        ("F2", "A2", "C3"), ("C3", "E3", "G3"),
        ("D3", "F3", "A3"), ("Bb2", "D3", "F3"),
        ("G2", "Bb2", "D3"), ("A2", "D3", "E3"),
    ]
    for i in range(bars):
        chord = chords[(i // 2) % len(chords)]
        at = i * 4 * beat
        for j, name in enumerate(chord):
            add(mix, pad(NOTE[name], 4 * beat * 1.02, 0.055), at, (j - 1) * 0.22)
        add(mix, pluck(NOTE[chord[0]] / 2, 4 * beat, 0.10), at, -0.1)
        add(mix, drum(0.55, 0.10 + (0.025 if i % 4 == 0 else 0)), at, 0.0)
        add(mix, drum(0.35, 0.045), at + 2 * beat, 0.1)

    # 原创五声音阶主题，16 小节，带留白
    motif = [
        [("D4", 1), ("F4", .5), ("A4", .5), ("G4", 1), ("F4", .5), ("D4", 1.5)],
        [("F4", .5), ("G4", .5), ("A4", 1), ("C5", 1.5), ("A4", .5)],
        [("G4", .5), ("A4", .5), ("C5", 1), ("D5", 1), ("C5", 1)],
        [("A4", 1), ("G4", .5), ("F4", .5), ("D4", 2)],
        [("D4", .5), ("F4", .5), ("G4", .5), ("A4", .5), ("C5", 1.5), ("A4", .5)],
        [("C5", .5), ("A4", .5), ("G4", 1), ("F4", 1), ("D4", 1)],
        [("F4", .5), ("G4", .5), ("A4", .5), ("C5", .5), ("D5", 1.5), ("C5", .5)],
        [("A4", 1), ("G4", 1), ("F4", 2)],
    ]
    # 后八小节变化：高八度、加花、留白
    for i in range(8):
        at = i * 4 * beat
        cursor = 0.0
        for j, (name, length) in enumerate(motif[i]):
            freq = NOTE[name]
            if i >= 4 and j in (2, 5):
                add(mix, pluck(freq * 2, length * beat * 1.1, 0.12), at + cursor * beat, 0.28)
            add(mix, pluck(freq, length * beat * 1.35, 0.15), at + cursor * beat, -0.1 + 0.1 * (i % 3))
            cursor += length
        if i in (3, 7):
            add(mix, bell(NOTE["D5"], 2.2, 0.06), at + 3.5 * beat, 0.2)
        if i in (0, 4):
            add(mix, bell(NOTE["A4"], 1.8, 0.045), at, -0.25)

    # 后半段重复时加一层低音与稀疏泛音
    for i in range(8):
        at = (8 + i) * 4 * beat
        add(mix, pluck(NOTE[("D2", "Bb2", "F2", "C3")[i // 2]] / 2, 4 * beat, 0.08), at, 0.0)
        if i % 2 == 1:
            add(mix, bell(NOTE["D5"], 2.6, 0.04), at + 2.5 * beat, -0.2)

    mix = reverb(mix)
    # 轻压缩 + 软限幅
    peak = np.max(np.abs(mix))
    if peak > 0:
        mix = mix / peak * 0.92
    mix = np.tanh(mix * 1.15) * 0.88
    # 循环端点短淡入淡出
    fade = int(0.35 * SR)
    mix[:fade] *= np.linspace(0, 1, fade)[:, None]
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    write_wav(os.path.join(OUT, "bgm_xunxian.wav"), mix)
    return total


def write_wav(path, stereo, sr=SR):
    pcm = np.clip(stereo, -1, 1)
    pcm = (pcm * 32767).astype("<i2")
    with wave.open(path, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes(pcm.tobytes())


def sfx_tap():
    n = int(0.09 * SR); t = np.arange(n) / SR
    env = np.exp(-t * 55)
    noise = rng.normal(0, 0.4, n) * np.exp(-t * 90)
    tone = np.sin(2 * np.pi * 880 * t) * 0.4 + np.sin(2 * np.pi * 1320 * t) * 0.15
    return np.stack([(tone + noise) * env, (tone * .8 + noise * .7) * env], axis=1) * 0.55


def sfx_water():
    n = int(0.36 * SR); t = np.arange(n) / SR
    f = 980 * np.exp(-t * 6) + 280
    env = np.exp(-t * 12) * (1 - np.exp(-t * 180))
    tone = np.sin(2 * np.pi * f * t) * 0.75
    splash = rng.normal(0, 1, n) * np.exp(-t * 20) * 0.22
    return np.stack([(tone + splash) * env, (tone * .85 + splash * .9) * env], axis=1) * 0.55


def sfx_paper():
    n = int(0.18 * SR); t = np.arange(n) / SR
    env = np.exp(-t * 18)
    noise = rng.normal(0, 1, n)
    # 高频纸声
    high = np.diff(noise, prepend=noise[0])
    return np.stack([high * env, np.roll(high, 4) * env], axis=1) * 0.25


def sfx_confirm():
    n = int(0.7 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 660 * t) * np.exp(-t * 6)
    b = np.sin(2 * np.pi * 990 * t) * np.exp(-t * 8) * (t > 0.08)
    c = np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 10) * (t > 0.16)
    x = (a + b + c) * 0.28
    return np.stack([x, x * .9], axis=1) * 0.55


def sfx_error():
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 150 * np.exp(-t * 3) + 70
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 7)
    x += rng.normal(0, .12, n) * np.exp(-t * 30)
    return np.stack([x, x * .8], axis=1) * 0.55


def sfx_coin():
    n = int(0.55 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 9)
    b = np.sin(2 * np.pi * 2350 * t) * np.exp(-t * 12)
    c = np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 6) * .4
    return np.stack([a + c, a * .8 + b], axis=1) * 0.22


def main():
    seconds = make_bgm()
    for name, data in [
        ("sfx_tap", sfx_tap()), ("sfx_water", sfx_water()), ("sfx_paper", sfx_paper()),
        ("sfx_confirm", sfx_confirm()), ("sfx_error", sfx_error()), ("sfx_coin", sfx_coin())
    ]:
        write_wav(os.path.join(OUT, name + ".wav"), data)
    print("bgm seconds", round(seconds, 2))
    print("written", OUT)


if __name__ == "__main__":
    main()
