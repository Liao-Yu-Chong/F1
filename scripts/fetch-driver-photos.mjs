// 抓 22 位車手在維基百科的代表圖 + 授權資料。
//   node scripts/fetch-driver-photos.mjs          → 只查，不下載（乾跑）
//   node scripts/fetch-driver-photos.mjs --write  → 下載原圖並寫入授權檔
//
// 產出：
//   assets/img/drivers/_source/<slug>.<ext>   原圖（帶背景，要再去背）
//   assets/js/data/photo-credits.js           授權資料，網站直接讀
import { access, mkdir, writeFile } from "node:fs/promises";
import { drivers } from "../assets/js/data/teams.js";
import { photoSlug } from "../assets/js/render.js";

const WRITE = process.argv.includes("--write");
// Wikimedia 要求 User-Agent 帶得上聯絡方式，把下面換成你的 repo 或 email。
const UA = "F1GuideFanSite/1.0 (https://github.com/Liao-Yu-Chong/F1)";
const SOURCE_DIR = "assets/img/drivers/_source";
// Wikimedia 對密集請求會回 429，每秒一張是安全速率。
const THROTTLE_MS = 1100;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const exists = async (path) => {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
};

// 429／503 退避重試，尊重伺服器給的 Retry-After。
const fetchWithRetry = async (url, attempts = 4) => {
  for (let attempt = 1; ; attempt += 1) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok || attempt >= attempts || ![429, 503].includes(res.status)) return res;

    const wait = Number(res.headers.get("retry-after")) * 1000 || 2000 * 2 ** (attempt - 1);
    console.warn(`  ${res.status}，${wait / 1000}s 後重試（第 ${attempt} 次）`);
    await sleep(wait);
  }
};

const api = async (host, params) => {
  const url = new URL(`https://${host}/w/api.php`);
  Object.entries({ action: "query", format: "json", formatversion: "2", ...params }).forEach(
    ([key, value]) => url.searchParams.set(key, value)
  );

  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
};

const stripHtml = (value) => (value ?? "").replace(/<[^>]*>/g, "").trim();

// Commons 一律把底線正規化成空格，比對前先統一。
const normalizeTitle = (title) => title.replace(/_/g, " ");

// 條目標題和車手名不一致的例外。
const TITLE_OVERRIDES = {
  "George Russell": "George Russell (racing driver)",
  "Carlos Sainz": "Carlos Sainz Jr."
};

const queries = drivers.map((driver) => ({
  slug: photoSlug(driver.name),
  title: TITLE_OVERRIDES[driver.name] ?? driver.name
}));

// 一次問完 22 位，維基單次上限 50 個標題。
const pages = await api("en.wikipedia.org", {
  prop: "pageimages",
  piprop: "original|name",
  redirects: "1",
  titles: queries.map((query) => query.title).join("|")
});

// 維基會把標題正規化再跳轉，可能兩跳，所以往回走到底才對得回車手。
const backlinks = new Map(
  (pages.query.normalized ?? []).concat(pages.query.redirects ?? []).map((hop) => [hop.to, hop.from])
);
const resolve = (title) => {
  const seen = new Set();
  let current = title;
  while (backlinks.has(current) && !seen.has(current)) {
    seen.add(current);
    current = backlinks.get(current);
  }
  return current;
};

const slugByTitle = new Map(queries.map((query) => [query.title, query.slug]));
const found = [];
const missing = [];

for (const page of pages.query.pages) {
  const slug = slugByTitle.get(resolve(page.title)) ?? photoSlug(page.title);

  if (!page.original) {
    missing.push(page.title);
    continue;
  }
  found.push({
    slug,
    title: page.title,
    file: normalizeTitle(`File:${page.pageimage}`),
    url: page.original.source
  });
}

// 再一次問完所有檔案的授權資料。
// iiurlwidth 讓 Commons 幫忙縮圖：版位只有 633px 寬，抓原始檔（常常 10MB+）沒意義。
const info = await api("commons.wikimedia.org", {
  prop: "imageinfo",
  iiprop: "extmetadata|url",
  iiurlwidth: "1000",
  titles: found.map((item) => item.file).join("|")
});

const licenses = new Map(
  info.query.pages
    .filter((page) => page.imageinfo)
    .map((page) => {
      const meta = page.imageinfo[0].extmetadata ?? {};
      return [
        normalizeTitle(page.title),
        {
          by: stripHtml(meta.Artist?.value) || "未標示",
          license: stripHtml(meta.LicenseShortName?.value) || "未標示",
          url: page.imageinfo[0].descriptionurl,
          thumb: page.imageinfo[0].thumburl
        }
      ];
    })
);

const credits = {};

let downloaded = 0;

for (const item of found) {
  const { thumb, ...credit } = licenses.get(item.file) ?? {};
  const source = thumb ?? item.url;

  credits[item.slug] = credit;
  console.log(`${item.slug.padEnd(20)} ${(credit.license ?? "?").padEnd(16)} ${credit.by ?? "?"}`);

  if (!WRITE) continue;

  await mkdir(SOURCE_DIR, { recursive: true });
  const target = `${SOURCE_DIR}/${item.slug}.${source.split(".").pop().toLowerCase()}`;

  // 已經抓過就跳過，中斷後重跑不會重抓。
  if (await exists(target)) {
    console.log(`  已存在，跳過`);
    continue;
  }

  await sleep(THROTTLE_MS);
  const res = await fetchWithRetry(source);
  if (!res.ok) {
    console.warn(`  下載失敗 ${source} → ${res.status}`);
    continue;
  }
  const bytes = Buffer.from(await res.arrayBuffer());
  await writeFile(target, bytes);
  downloaded += bytes.length;
}

if (missing.length) console.warn(`\n維基沒有代表圖：${missing.join("、")}`);

if (WRITE) {
  await writeFile(
    "assets/js/data/photo-credits.js",
    `// 由 \`npm run photos\` 產生，不要手改（手改會在下次執行時被覆蓋）。\n` +
      `// key = 照片檔名去掉副檔名，和 assets/img/drivers/ 裡的檔名一致。\n` +
      `// 沒有對應 key 的車手就不顯示標註 —— 自己拍的或 CC0 的圖不需要掛名。\n` +
      `export const photoCredits = ${JSON.stringify(credits, null, 2)};\n`
  );
  console.log(
    `\n已寫入 ${SOURCE_DIR}/（${(downloaded / 1024 / 1024).toFixed(1)} MB）和 assets/js/data/photo-credits.js`
  );
} else {
  console.log(`\n乾跑結束，沒有下載任何檔案。要實際下載加 --write`);
}
