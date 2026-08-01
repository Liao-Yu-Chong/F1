"""把賽道圖裡的 PNG 壓成 WebP。SVG 是向量，不動它。

    python scripts/shrink-maps.py

維基的賽道 PNG 是原始解析度（Zandvoort 單張 4 MB），但版面上只會顯示幾百像素寬。
轉成 WebP 並限制寬度，體積會少一個數量級。原檔留在 _master/ 以便重壓。
"""

import shutil
from pathlib import Path

from PIL import Image

DIR = Path("assets/img/circuits")
MASTER = DIR / "_master"
MAX_WIDTH = 1000
QUALITY = 82

MASTER.mkdir(parents=True, exist_ok=True)
before = after = 0

for source in sorted(DIR.glob("*.png")):
    master = MASTER / source.name
    if not master.exists():
        shutil.copy2(source, master)

    image = Image.open(master).convert("RGBA")
    if image.width > MAX_WIDTH:
        ratio = MAX_WIDTH / image.width
        image = image.resize((MAX_WIDTH, round(image.height * ratio)), Image.LANCZOS)

    target = DIR / f"{source.stem}.webp"
    image.save(target, "WEBP", quality=QUALITY, method=6)

    before += master.stat().st_size
    after += target.stat().st_size
    print(f"{source.name:<24} {master.stat().st_size // 1024:>5} KB -> {target.name:<24} {target.stat().st_size // 1024:>4} KB")
    source.unlink()

if before:
    # 授權檔的 format 欄要跟著改，那是畫面決定副檔名的依據。
    credits = Path("assets/js/data/circuit-map-credits.js")
    text = credits.read_text(encoding="utf-8")
    for webp in DIR.glob("*.webp"):
        slug = webp.stem
        text = text.replace(f'"{slug}": {{\n    "by"', f'"{slug}": {{\n    "by"')
        marker = f'"{slug}"'
        head = text.index(marker)
        tail = text.index("}", head)
        text = text[:head] + text[head:tail].replace('"format": "png"', '"format": "webp"') + text[tail:]
    credits.write_text(text, encoding="utf-8")

    print(f"\n{before / 1024 / 1024:.1f} MB -> {after / 1024 / 1024:.2f} MB（減少 {100 - after / before * 100:.0f}%）")
    print("已同步 circuit-map-credits.js 的 format 欄")
else:
    print("沒有待處理的 PNG")
