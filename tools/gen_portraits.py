#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate consistent xianxia character portraits from Pollinations (Flux)."""
import io
import os
import time
import urllib.parse
import urllib.request

from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "portraits", "illustrated")
os.makedirs(OUT, exist_ok=True)

STYLE = ("masterpiece, Chinese xianxia game character portrait, cinematic semi-realistic ink painting, "
         "waist-up, detailed beautiful face, rain and warm lantern light, dark teal and old gold palette, "
         "elegant, atmospheric, no text, no watermark, no logo, 2:3")

CHARACTERS = {
    "shen-yan": ("young Chinese male pawnshop owner, long black hair half tied, dark indigo robe, "
                 "holding a glowing old bronze lantern, calm tired eyes, faint smile", 101),
    "su-jianwei": ("young Chinese female sword cultivator, long straight black hair, pale blue and white robe, "
                   "cold red eyes, slender sword at her side, ethereal moonlit rain, beautiful and distant", 202),
    "lao-bai": ("old Chinese ghost accountant, long white hair and beard, dark green robe, holding a bronze abacus, "
                "translucent pale skin, kind cunning eyes, candlelight, ghostly", 303),
    "ding-jiu": ("middle-aged Chinese broker, sharp narrow eyes, gray hooded cloak, holding a black ledger, "
                 "sinister polite smile, rain and dim lantern, pawnshop", 404),
    "chen-apo": ("elderly Chinese woman, brown headscarf, dark blue robe, holding a bamboo basket, "
                 "kind weathered face, rain-soaked town, warm lamp", 505),
    "visitor": ("rain-soaked Chinese traveler, wide bamboo hat, layered straw cape, face partly shadowed, "
                "glowing pawnshop door behind, mysterious", 606),
}


def fetch(name, desc, seed):
    prompt = desc + ", " + STYLE
    url = ("https://image.pollinations.ai/prompt/" + urllib.parse.quote(prompt)
           + f"?width=768&height=1152&model=flux&nologo=true&seed={seed}")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=180) as r:
        data = r.read()
    im = Image.open(io.BytesIO(data)).convert("RGB")
    w, h = im.size
    # Remove the Pollinations watermark strip at the bottom.
    im = im.crop((0, 0, w, h - 44))
    # Keep a 2:3-ish portrait frame.
    target_h = int(im.width * 3 / 2)
    if im.height > target_h:
        im = im.crop((0, 0, im.width, target_h))
    im.save(os.path.join(OUT, name + ".jpg"), "JPEG", quality=93, optimize=True)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name + ".jpg")), flush=True)


for key, (desc, seed) in CHARACTERS.items():
    for attempt in range(3):
        try:
            fetch(key, desc, seed + attempt)
            break
        except Exception as e:
            print(key, "attempt", attempt + 1, "failed", e, flush=True)
            time.sleep(4)
