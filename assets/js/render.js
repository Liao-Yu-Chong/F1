import { circuitMapCredits } from "./data/circuit-map-credits.js";
import { countryCodes, nationalityCodes } from "./data/countries.js";
import { photoCredits } from "./data/photo-credits.js";
import { icon } from "./shell.js";

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
  );

const statHtml = (label, html) => `<div><dt>${label}</dt><dd>${html}</dd></div>`;
const stat = (label, value) => statHtml(label, escapeHtml(value));
const figure = (value) => `<span class="figure">${escapeHtml(value)}</span>`;

// 國名對不到代碼就只顯示文字，不會出現破圖。國旗是裝飾，alt 留空給讀屏軟體跳過。
const flag = (country) => {
  const code = countryCodes[country];
  return code
    ? `<img class="flag" src="assets/img/flags/${code}.svg" alt="" width="20" height="15" />`
    : "";
};

export const withFlag = (country) => `${flag(country)}${escapeHtml(country)}`;

// 積分榜的國旗走英文國籍那張表，其餘和 flag() 行為一致。
const nationFlag = (nationality) => {
  const code = nationalityCodes[nationality];
  return code
    ? `<img class="flag" src="assets/img/flags/${code}.svg" alt="" width="20" height="15" />`
    : "";
};

// 照片檔名與授權 key 都由姓名推導，不用在 teams.js 手寫 22 條。
// Max Verstappen → max-verstappen（→ assets/img/drivers/max-verstappen.png）
export const photoSlug = (name) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

// 起跑燈：五顆燈依序亮起再一起熄滅（_motion.scss 的 lamp）。
// 起跑測試使用同樣的燈組，由 start-test.js 另行控制時序。
export const startLights = () => `
  <div class="lights" aria-hidden="true">
    ${[0, 1, 2, 3, 4].map((i) => `<span class="lights__lamp" style="--i: ${i}"></span>`).join("")}
  </div>
`;

export const photoCredit = (driver) => {
  const credit = photoCredits[photoSlug(driver.name)];
  return credit
    ? `<a href="${escapeHtml(credit.url)}" rel="noopener">${escapeHtml(credit.by)}</a>（${escapeHtml(credit.license)}）`
    : "";
};

const heroDriver = (driver) => `
  <div class="hero__driver">
    <span class="hero__number" aria-hidden="true">${escapeHtml(driver.number)}</span>
    <img
      class="hero__photo"
      src="assets/img/drivers/${photoSlug(driver.name)}.webp"
      alt=""
      width="600"
      height="800"
      fetchpriority="high"
      decoding="async"
    />
    <p class="hero__driver-name">${escapeHtml(driver.name)}</p>
    <p class="hero__driver-meta"><span class="visually-hidden">車號 ${escapeHtml(driver.number)}，</span>${withFlag(driver.country)}</p>
  </div>
`;

export const renderHero = (team) => {
  const credits = team.drivers.map(photoCredit).filter(Boolean);

  return `
  <div class="container hero__grid">
    <div class="hero__text">
      <h1 class="hero__title">${escapeHtml(team.name)}</h1>
      <p class="hero__lede">${escapeHtml(team.blurb)}</p>
      <dl class="hero__stats">
        ${stat("車隊全名", team.fullName)}
        ${stat("基地", team.base)}
        ${stat("動力單元", team.powerUnit)}
        ${statHtml("首次參賽", figure(team.firstEntry))}
        ${statHtml("車隊冠軍", figure(team.titles))}
      </dl>
      <a class="btn btn--primary" href="drivers.html?team=${team.slug}">比較同隊車手</a>
    </div>
    <figure class="hero__drivers">
      <div class="hero__pair">${team.drivers.map(heroDriver).join("")}</div>
      ${credits.length ? `<figcaption class="credit">照片 © ${credits.join("、")}</figcaption>` : ""}
    </figure>
  </div>
`;
};

// 還沒放照片的車手就把 <img>（和它的版權標註）拿掉，不留破圖也不留假標註。
export const dropBrokenPhotos = (root) => {
  root.querySelectorAll(".hero__photo, .duel__photo").forEach((img) => {
    const drop = () => {
      img.closest(".duel__side")?.querySelector(".duel__credit")?.remove();
      img.remove();
    };
    if (img.complete && !img.naturalWidth) drop();
    else img.addEventListener("error", drop, { once: true });
  });
};

// 車隊總表：一列一隊，左邊那條是隊色（計時塔標隊伍的方式）。
export const renderTeamCard = (team) => `
  <li>
    <button class="team-row" type="button" data-team="${team.slug}" data-slug="${team.slug}">
      <span class="team-row__stripe" aria-hidden="true"></span>
      <span class="team-row__name">${escapeHtml(team.name)}</span>
      <span class="team-row__cell"><span class="team-row__label">基地</span>${escapeHtml(team.base)}</span>
      <span class="team-row__cell"><span class="team-row__label">動力單元</span>${escapeHtml(team.powerUnit)}</span>
      <span class="team-row__cell team-row__drivers">
        ${team.drivers.map((driver) => `<span>${escapeHtml(driver.name)}</span>`).join("")}
      </span>
    </button>
  </li>
`;

// 發車格：一格一位車手，車號放大當主角。格子在 CSS 裡左右交錯，像真的發車排位。
export const renderDriverCard = (driver) => `
  <button
    class="grid-slot"
    type="button"
    data-tilt
    data-team="${driver.team.slug}"
    data-slug="${driver.team.slug}"
  >
    <span class="grid-slot__number" aria-hidden="true">${escapeHtml(driver.number)}</span>
    <span class="grid-slot__name">${escapeHtml(driver.name)}</span>
    <span class="grid-slot__team">${escapeHtml(driver.team.name)}</span>
    <span class="grid-slot__meta"><span class="visually-hidden">車號 ${escapeHtml(driver.number)}，</span>${withFlag(driver.country)}</span>
    ${driver.titles > 0 ? `<span class="grid-slot__titles">${driver.titles} 次世界冠軍</span>` : ""}
  </button>
`;

// 照片用 <img> 而不是 CSS 變數裡的 url()：
// 變數裡的相對路徑瀏覽器是相對 CSS 檔解析的，會變成 assets/css/assets/img/...
const duelSide = (driver, team, side) => {
  const slug = photoSlug(driver.name);
  const credit = photoCredit(driver);

  return `
  <article class="duel__side duel__side--${side}">
    <span class="duel__ghost" aria-hidden="true">${escapeHtml(driver.number)}</span>
    <img class="duel__photo" src="assets/img/drivers/${slug}.webp" alt="" width="600" height="800" decoding="async" />
    <div class="duel__body">
      <h2 class="duel__name">${escapeHtml(driver.name).replace(" ", "<br>")}</h2>
      <p class="duel__team">${escapeHtml(team.name)}</p>
      <dl class="duel__stats">
        ${statHtml("車號", figure(driver.number))}
        ${statHtml("國籍", withFlag(driver.country))}
        ${statHtml("世界冠軍", figure(driver.titles))}
      </dl>
      ${credit ? `<p class="duel__credit credit">照片 © ${credit}</p>` : ""}
    </div>
  </article>
`;
};

export const renderDuel = (team) => `
  <div class="container duel">
    ${duelSide(team.drivers[0], team, "left")}
    <span class="duel__vs" aria-hidden="true">VS</span>
    ${duelSide(team.drivers[1], team, "right")}
  </div>
`;

const MONTH_DAY = new Intl.DateTimeFormat("zh-TW", { month: "numeric", day: "numeric", timeZone: "UTC" });
const raceDay = (circuit, className = "") =>
  `<time${className ? ` class="${className}"` : ""} datetime="${escapeHtml(circuit.date)}">${MONTH_DAY.format(new Date(circuit.date))}</time>`;

// 賽道圖維持原始配色（維基的圖多半是深線淺底），所以襯一塊淺色底板，
// 而不是硬套車隊色 —— 那些圖帶彎道編號和區段標註，改色會糊成一團。
const circuitMap = (circuit) => {
  const credit = circuitMapCredits[circuit.slug];
  if (!credit) return "";

  return `
    <figure class="circuit-card__map">
      <button type="button" data-map="${circuit.round}" aria-haspopup="dialog" aria-label="放大${escapeHtml(circuit.gp)}賽道圖">
        <img
          src="assets/img/circuits/${circuit.slug}.${credit.format}"
          alt="${escapeHtml(circuit.name)} 賽道圖"
          loading="lazy"
          decoding="async"
        />
        ${icon("link")}
      </button>
      <figcaption class="credit">
        圖 © <a href="${escapeHtml(credit.url)}" rel="noopener">${escapeHtml(credit.by)}</a>（${escapeHtml(credit.license)}）
      </figcaption>
    </figure>
  `;
};

// 計時塔的一列。車手榜和車隊榜共用，差別只在有沒有國旗。
// gap 是和第一名的積分差，由頁面算好放進 row。--fill 是 0 ~ 1 的比例，給 scaleX 用。
export const renderStanding = (row, index = 0) => `
  <li
    class="standing"
    style="--i: ${index}; --fill: ${(row.fill / 100).toFixed(3)}"
    ${row.slug ? `data-team="${row.slug}"` : ""}
  >
    <span class="standing__pos">${row.position}</span>
    <span class="standing__stripe" aria-hidden="true"></span>
    <span class="standing__body">
      <span class="standing__title">${row.nationality ? nationFlag(row.nationality) : ""}${escapeHtml(row.title)}</span>
      ${row.meta ? `<span class="standing__meta">${escapeHtml(row.meta)}</span>` : ""}
    </span>
    <span class="standing__gap">${row.gap > 0 ? `−${row.gap}` : "領先"}</span>
    <span class="standing__score">
      <span class="standing__points">${row.points}<span class="visually-hidden"> 分</span></span>
      <span class="standing__wins">${row.wins} 勝</span>
    </span>
  </li>
`;

// status 由 circuits.js 的 date 算出來，不另外存欄位。
export const renderCircuitCard = (circuit, status) => `
  <article class="circuit-card" data-status="${status}" data-sprint="${!!circuit.sprint}">
    <div class="circuit-card__head">
      <span class="circuit-card__round">R${String(circuit.round).padStart(2, "0")}</span>
      ${status === "next" ? '<span class="tag tag--next">下一站</span>' : ""}
      ${circuit.sprint ? '<span class="tag">衝刺賽</span>' : ""}
      ${raceDay(circuit, "circuit-card__date")}
    </div>
    ${circuitMap(circuit)}
    <h3 class="circuit-card__name">${escapeHtml(circuit.gp)}</h3>
    <p class="circuit-card__meta">${escapeHtml(circuit.name)}</p>
    <p class="circuit-card__blurb">${escapeHtml(circuit.blurb)}</p>
    <dl class="circuit-card__stats">
      ${stat("長度", `${circuit.lengthKm} km`)}
      ${stat("彎道", circuit.corners)}
      ${statHtml("地點", `${escapeHtml(circuit.city)}<br />${withFlag(circuit.country)}`)}
    </dl>
  </article>
`;

// 賽曆頁上方的「下一站」：起跑燈、站名、距離比賽日還有幾天。
// 資料只有日期沒有發車時間，所以只算天數，不做秒數倒數。
export const renderRaceFeature = (circuit, days) => `
  <div class="next-race">
    <p class="next-race__label">${days < 0 ? '<i class="chequer" aria-hidden="true"></i>收官站' : `${startLights()}下一站`}</p>
    <h2 class="next-race__gp">${escapeHtml(circuit.gp)}</h2>
    <p class="next-race__where">${withFlag(circuit.country)} ${escapeHtml(circuit.city)}，${escapeHtml(circuit.name)}</p>
    <dl class="next-race__figures">
      ${days < 0 ? statHtml("彎道", figure(circuit.corners)) : statHtml("距離比賽日", days > 0 ? `${figure(days)} 天` : figure("今天"))}
      ${statHtml("比賽日", raceDay(circuit, "figure"))}
      ${statHtml("賽道長度", `${figure(circuit.lengthKm)} km`)}
    </dl>
  </div>
`;
