"""把去背母檔轉成網站實際載入的 WebP。

    python scripts/to-webp.py

    assets/img/drivers/_master/<slug>.png  ->  assets/img/drivers/<slug>.webp

WebP 是失真壓縮，所以母檔要留著：之後想重壓一定是從 _master/ 再轉一次，
不要拿已經壓過的 WebP 再壓。
"""

from pathlib import Path

from PIL import Image

SRC = Path("assets/img/drivers/_master")
DST = Path("assets/img/drivers")
# 版位最寬約 633 CSS px，高解析螢幕算 2 倍，1300px 高綽綽有餘。
MAX_HEIGHT = 1300
QUALITY = 85

before = after = 0

for source in sorted(SRC.glob("*.png")):
    image = Image.open(source).convert("RGBA")

    if image.height > MAX_HEIGHT:
        ratio = MAX_HEIGHT / image.height
        image = image.resize((round(image.width * ratio), MAX_HEIGHT), Image.LANCZOS)

    target = DST / f"{source.stem}.webp"
    # method=6 壓最久但檔案最小，22 張只跑一次，值得。
    image.save(target, "WEBP", quality=QUALITY, method=6)

    before += source.stat().st_size
    after += target.stat().st_size
    print(
        f"{source.name:<28} {source.stat().st_size // 1024:>5} KB"
        f"  ->  {target.name:<28} {target.stat().st_size // 1024:>4} KB"
    )

print(
    f"\n{before / 1024 / 1024:.1f} MB -> {after / 1024 / 1024:.1f} MB"
    f"（減少 {100 - after / before * 100:.0f}%）"
)
