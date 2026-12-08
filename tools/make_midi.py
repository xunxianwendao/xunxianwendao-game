#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""寻仙问道 · 原创主题 MIDI，供 FL Studio 继续编曲。"""
import os
import struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio-source")
os.makedirs(OUT, exist_ok=True)

NOTE = {
    "D2": 38, "F2": 41, "G2": 43, "A2": 45, "Bb2": 46, "C3": 48,
    "D3": 50, "E3": 52, "F3": 53, "G3": 55, "A3": 57, "Bb3": 58,
    "C4": 60, "D4": 62, "E4": 64, "F4": 65, "G4": 67, "A4": 69,
    "C5": 72, "D5": 74,
}
TPQ = 480
BPM = 68

MOTIF = [
    [("D4", 1), ("F4", .5), ("A4", .5), ("G4", 1), ("F4", .5), ("D4", 1.5)],
    [("F4", .5), ("G4", .5), ("A4", 1), ("C5", 1.5), ("A4", .5)],
    [("G4", .5), ("A4", .5), ("C5", 1), ("D5", 1), ("C5", 1)],
    [("A4", 1), ("G4", .5), ("F4", .5), ("D4", 2)],
    [("D4", .5), ("F4", .5), ("G4", .5), ("A4", .5), ("C5", 1.5), ("A4", .5)],
    [("C5", .5), ("A4", .5), ("G4", 1), ("F4", 1), ("D4", 1)],
    [("F4", .5), ("G4", .5), ("A4", .5), ("C5", .5), ("D5", 1.5), ("C5", .5)],
    [("A4", 1), ("G4", 1), ("F4", 2)],
]
CHORDS = [
    ("D3", "F3", "A3"), ("Bb2", "D3", "F3"), ("F2", "A2", "C3"), ("C3", "E3", "G3"),
    ("D3", "F3", "A3"), ("Bb2", "D3", "F3"), ("G2", "Bb2", "D3"), ("A2", "D3", "E3"),
]


def vlq(n):
    buf = [n & 0x7F]
    n >>= 7
    while n:
        buf.append((n & 0x7F) | 0x80)
        n >>= 7
    return bytes(reversed(buf))


def event(delta, data):
    return vlq(delta) + data


def track(events):
    # events: (abs_tick, priority, bytes)
    events.sort(key=lambda x: (x[0], x[1]))
    last = 0
    out = b""
    for tick, _, data in events:
        out += event(tick - last, data)
        last = tick
    out += event(0, b"\xFF\x2F\x00")
    return b"MTrk" + struct.pack(">I", len(out)) + out


def main():
    conductor = [
        (0, 0, b"\xFF\x51\x03" + (int(60_000_000 / BPM)).to_bytes(3, "big")),
        (0, 0, b"\xFF\x58\x04\x04\x02\x18\x08"),
        (0, 0, b"\xFF\x03" + b"xunxian theme"),
    ]
    melody = []
    for i in range(8):
        bar = (i + 8) % 16
        at = bar * 4 * TPQ
        cursor = 0.0
        for name, length in MOTIF[i]:
            start = int(at + cursor * TPQ)
            end = int(start + length * TPQ * 0.92)
            melody.append((start, 2, bytes([0x90, NOTE[name], 88])))
            melody.append((end, 1, bytes([0x80, NOTE[name], 0])))
            cursor += length
    for i in range(16):
        at = i * 4 * TPQ
        chord = CHORDS[(i // 2) % len(CHORDS)]
        for name in chord:
            melody.append((at, 0, bytes([0x90, NOTE[name], 46])))
            melody.append((at + 4 * TPQ - 10, 1, bytes([0x80, NOTE[name], 0])))
        bass = chord[0]
        melody.append((at, 0, bytes([0x90, NOTE[bass] - 12, 56])))
        melody.append((at + 4 * TPQ - 10, 1, bytes([0x80, NOTE[bass] - 12, 0])))
    data = b"MThd" + struct.pack(">IHHH", 6, 1, 2, TPQ) + track(conductor) + track(melody)
    path = os.path.join(OUT, "xunxian_theme.mid")
    with open(path, "wb") as f:
        f.write(data)
    print(path, len(data))


if __name__ == "__main__":
    main()
