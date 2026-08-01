"""批次去背：assets/img/drivers/_source/*  →  assets/img/drivers/_master/<slug>.png

不用 rembg.exe：pip 產生的 exe 啟動器沒有簽章，會被 Device Guard 原則擋掉。
直接呼叫 Python API 就沒這個問題。

    python scripts/cutout.py

第一次執行會下載 u2net_human_seg 模型（約 176MB）到 ~/.u2net/，之後都是離線跑。
輸出會覆蓋同名 PNG。想保留手工調過的圖，先把 _source/ 裡的同名原圖刪掉。
"""

from pathlib import Path

from rembg import new_session, remove

SRC = Path("assets/img/drivers/_source")
DST = Path("assets/img/drivers/_master")
DST.mkdir(parents=True, exist_ok=True)
SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}

session = new_session("u2net_human_seg")
count = 0

for source in sorted(SRC.iterdir()):
    if source.suffix.lower() not in SUFFIXES:
        continue

    target = DST / f"{source.stem}.png"
    target.write_bytes(remove(source.read_bytes(), session=session))
    count += 1
    print(f"{source.name:<45} -> {target.name:<28} {target.stat().st_size // 1024:>5} KB")

print(f"\n完成 {count} 張，輸出在 {DST}/")
