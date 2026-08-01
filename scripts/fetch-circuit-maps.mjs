// 抓賽道線稿圖與授權資料。
//   node scripts/fetch-circuit-maps.mjs          → 只查，不下載
//   node scripts/fetch-circuit-maps.mjs --write  → 下載 SVG 並寫入授權檔
//
// 圖檔名不逐條去查賽道條目，而是解析維基「List of Formula One circuits」那張表，
// 用賽道長度當比對鍵 —— circuits.js 的長度就是從同一張表抄來的，精確且唯一。
//
// 產出：
//   assets/img/circuits/<slug>.svg              線稿圖
//   assets/js/data/circuit-map-credits.js       授權資料
import { access, mkdir, writeFile } from "node:fs/promises";
import { circuits } from "../assets/js/data/circuits.js";

const WRITE = process.argv.includes("--write");
const UA = "F1GuideFanSite/1.0 (https://github.com/Liao-Yu-Chong/F1)";
const OUT_DIR = "assets/img/circuits";
const THROTTLE_MS = 1100;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const stripHtml = (value) => (value ?? "").replace(/<[^>]*>/g, "").trim();
const normalizeTitle = (title) => title.replace(/_/g, " ");

const exists = async (path) => {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
};

const api = async (host, params) => {
  const url = new URL(`https://${host}/w/api.php`);
  Object.entries({ action: "parse", format: "json", formatversion: "2", ...params }).forEach(
    ([key, value]) => url.searchParams.set(key, value)
  );

  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
};

const listPage = await api("en.wikipedia.org", {
  page: "List of Formula One circuits",
  prop: "wikitext"
});

// 現役賽道那幾列有 bgcolor=FBCEB1 標記。
const byLength = new Map();
for (const row of listPage.parse.wikitext.split("|-").filter((r) => r.includes("bgcolor=FBCEB1"))) {
  const lines = row.split("\n").map((l) => l.trim());
  const file = (lines.find((l) => /\[\[File:/i.test(l))?.match(/\[\[File:([^|\]]+)/i) ?? [])[1];
  const km = (lines.find((l) => /convert\|[\d.]+\|km/.test(l))?.match(/convert\|([\d.]+)\|km/) ?? [])[1];
  if (km && file) byLength.set(Number(km), normalizeTitle(file));
}

// 總表漏放的補在這裡（Lusail 那一列沒有地圖欄，但條目本身有）。
const FILE_OVERRIDES = {
  lusail: "Lusail International Circuit 2023.svg"
};

const found = circuits
  .map((circuit) => ({
    slug: circuit.slug,
    gp: circuit.gp,
    file: FILE_OVERRIDES[circuit.slug] ?? byLength.get(circuit.lengthKm)
  }))
  .filter((item) => {
    if (!item.file) console.warn(`找不到線稿圖：${item.gp}`);
    return Boolean(item.file);
  });

// 一次問完所有檔案的授權。
// iiurlwidth 讓 Commons 先縮好圖再給。維基的賽道 PNG 有的高達 3 億像素
// （Zandvoort 解壓後會觸發 Pillow 的解壓縮炸彈防護），沒必要抓原始檔。
const info = await api("commons.wikimedia.org", {
  action: "query",
  prop: "imageinfo",
  iiprop: "extmetadata|url",
  iiurlwidth: "1200",
  titles: found.map((item) => `File:${item.file}`).join("|")
});

const licenses = new Map(
  info.query.pages
    .filter((page) => page.imageinfo)
    .map((page) => [
      normalizeTitle(page.title),
      {
        by: stripHtml(page.imageinfo[0].extmetadata?.Artist?.value) || "未標示",
        license: stripHtml(page.imageinfo[0].extmetadata?.LicenseShortName?.value) || "未標示",
        url: page.imageinfo[0].descriptionurl,
        // SVG 要原始檔（縮圖會被 Commons 轉成點陣圖，向量就白費了）；
        // 點陣圖一律拿縮圖版。
        src: page.title.toLowerCase().endsWith(".svg")
          ? page.imageinfo[0].url
          : (page.imageinfo[0].thumburl ?? page.imageinfo[0].url)
      }
    ])
);

const credits = {};
let downloaded = 0;

for (const item of found) {
  const { src, ...credit } = licenses.get(`File:${item.file}`) ?? {};
  const format = item.file.split(".").pop().toLowerCase();

  console.log(
    `${item.slug.padEnd(20)} ${format.padEnd(4)} ${(credit.license ?? "?").padEnd(18)} ${credit.by ?? "?"}`
  );

  // 維持原圖配色，所以 PNG 也收 —— 排除點陣圖的理由本來只有「改不了顏色」。
  credits[item.slug] = { ...credit, format };

  if (!WRITE) continue;
  const target = `${OUT_DIR}/${item.slug}.${format}`;
  await mkdir(OUT_DIR, { recursive: true });
  if (await exists(target)) {
    console.log("  已存在，跳過");
    continue;
  }

  await sleep(THROTTLE_MS);
  const res = await fetch(src, { headers: { "User-Agent": UA } });
  if (!res.ok) {
    console.warn(`  下載失敗 → ${res.status}`);
    continue;
  }
  const body = Buffer.from(await res.arrayBuffer());
  await writeFile(target, body);
  downloaded += body.length;
}

if (WRITE) {
  await writeFile(
    "assets/js/data/circuit-map-credits.js",
    "// 由 `npm run maps` 產生，不要手改。key = assets/img/circuits/ 裡的檔名。\n" +
      `export const circuitMapCredits = ${JSON.stringify(credits, null, 2)};\n`
  );
  console.log(`\n下載 ${(downloaded / 1024).toFixed(0)} KB，授權寫入 circuit-map-credits.js`);
} else {
  console.log(`\n乾跑結束（SVG ${Object.keys(credits).length} 張）。要下載加 --write`);
}
