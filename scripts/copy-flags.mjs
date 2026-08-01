// flag-icons 有 271 面國旗，只把用得到的複製進 assets/img/flags/，
// 不讓 node_modules 變成網站的執行期相依。
//
//   node scripts/copy-flags.mjs
import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { countryCodes } from "../assets/js/data/countries.js";

const SRC = "node_modules/flag-icons/flags/4x3";
const DST = "assets/img/flags";

await mkdir(DST, { recursive: true });

const wanted = new Set(Object.values(countryCodes));

// 先清掉 countries.js 已經移除的國家，避免留下沒人用的檔案。
for (const file of await readdir(DST).catch(() => [])) {
  if (file.endsWith(".svg") && !wanted.has(file.replace(".svg", ""))) {
    await rm(`${DST}/${file}`);
    console.log(`移除沒用到的 ${file}`);
  }
}

for (const code of [...wanted].sort()) {
  await copyFile(`${SRC}/${code}.svg`, `${DST}/${code}.svg`);
}

console.log(`${wanted.size} 面國旗已就位（${DST}/）`);
