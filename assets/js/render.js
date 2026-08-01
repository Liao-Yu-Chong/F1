import { circuitMapCredits } from "./data/circuit-map-credits.js";
import { countryCodes, nationalityCodes } from "./data/countries.js";
import { photoCredits } from "./data/photo-credits.js";

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
  );

const statHtml = (label, html) => `<div><dt>${label}</dt><dd>${html}</dd></div>`;
const stat = (label, value) => statHtml(label, escapeHtml(value));

// 國名對不到代碼就只顯示文字，不會出現破圖。國旗是裝飾，alt 留空給讀屏軟體跳過。
const flag = (country) => {
  const code = countryCodes[country];
  return code
    ? `<img class="flag" src="assets/img/flags/${code}.svg" alt="" width="20" height="15" />`
    : "";
};

const withFlag = (country) => `${flag(country)}${escapeHtml(country)}`;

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

export const renderHero = (team) => `
  <div class="container hero__grid">
    <div>
      <p class="eyebrow">${escapeHtml(team.fullName)}</p>
      <h1 class="hero__title">${escapeHtml(team.name)}</h1>
      <p class="hero__lede">${escapeHtml(team.blurb)}</p>
      <dl class="stats">
        ${stat("基地", team.base)}
        ${stat("動力單元", team.powerUnit)}
        ${stat("首次參賽", team.firstEntry)}
        ${stat("車隊冠軍", team.titles)}
      </dl>
    </div>
    <div class="hero__driver">
      <p class="eyebrow">車手陣容</p>
      ${team.drivers
        .map(
          (driver) => `
        <p class="hero__driver-name">${escapeHtml(driver.name)}</p>
        <p class="hero__driver-meta">#${escapeHtml(driver.number)} ・ ${withFlag(driver.country)}</p>
      `
        )
        .join("")}
      <a class="hero__cta" href="drivers.html?team=${team.slug}">看兩位車手對照 →</a>
    </div>
  </div>
`;

// index 寫成 --i，_motion.scss 用它算進場延遲，做出依序浮現的效果。
export const renderTeamCard = (team, index = 0) => `
  <button class="team-card" type="button" data-tilt style="--i: ${index}" data-team="${team.slug}" data-slug="${team.slug}">
    <span class="team-card__name">${escapeHtml(team.name)}</span>
    <span class="team-card__meta">${escapeHtml(team.base)} ・ ${escapeHtml(team.powerUnit)}</span>
    <span class="team-card__drivers">
      ${team.drivers.map((driver) => `<span class="badge">${escapeHtml(driver.name)}</span>`).join("")}
    </span>
  </button>
`;

export const renderDriverCard = (driver, index = 0) => `
  <button
    class="driver-card"
    type="button"
    data-tilt
    style="--i: ${index}"
    data-team="${driver.team.slug}"
    data-slug="${driver.team.slug}"
  >
    <span class="driver-card__number" aria-hidden="true">${escapeHtml(driver.number)}</span>
    <span class="driver-card__name">${escapeHtml(driver.name)}</span>
    <span class="driver-card__team">${escapeHtml(driver.team.name)}</span>
    <span class="driver-card__team">${withFlag(driver.country)} ・ 車號 ${escapeHtml(driver.number)}</span>
    ${driver.titles > 0 ? `<span class="driver-card__titles">${driver.titles}× 世界冠軍</span>` : ""}
  </button>
`;

// 照片用 <img> 而不是 CSS 變數裡的 url()：
// 變數裡的相對路徑瀏覽器是相對 CSS 檔解析的，會變成 assets/css/assets/img/...
const duelSide = (driver, team, side) => {
  const slug = photoSlug(driver.name);
  const credit = photoCredits[slug];

  return `
  <article class="duel__side duel__side--${side}" data-tilt>
    <img class="duel__photo" src="assets/img/drivers/${slug}.webp" alt="" decoding="async" />
    ${
      credit
        ? `<p class="duel__credit">照片 © <a href="${escapeHtml(credit.url)}" rel="noopener">${escapeHtml(credit.by)}</a> ・ ${escapeHtml(credit.license)}</p>`
        : ""
    }
    <span class="duel__ghost" aria-hidden="true">${escapeHtml(driver.number)}</span>
    <div class="duel__body">
      <p class="eyebrow">${escapeHtml(team.name)}</p>
      <h2 class="duel__name">${escapeHtml(driver.name)}</h2>
      <dl class="stats stats--duel">
        ${stat("車號", driver.number)}
        ${statHtml("國籍", withFlag(driver.country))}
        ${stat("世界冠軍", driver.titles)}
      </dl>
    </div>
  </article>
`;
};

export const renderDuel = (team) => `
  <div class="duel">
    <span class="duel__seam" aria-hidden="true"></span>
    ${duelSide(team.drivers[0], team, "left")}
    ${duelSide(team.drivers[1], team, "right")}
  </div>
`;

const MONTH_DAY = new Intl.DateTimeFormat("zh-TW", { month: "numeric", day: "numeric" });

// 賽道圖維持原始配色（維基的圖多半是深線淺底），所以襯一塊淺色底板，
// 而不是硬套車隊色 —— 那些圖帶彎道編號和區段標註，改色會糊成一團。
const circuitMap = (circuit) => {
  const credit = circuitMapCredits[circuit.slug];
  if (!credit) return "";

  return `
    <figure class="circuit-card__map">
      <img
        src="assets/img/circuits/${circuit.slug}.${credit.format}"
        alt="${escapeHtml(circuit.name)} 賽道圖"
        loading="lazy"
        decoding="async"
      />
      <figcaption>
        圖 © <a href="${escapeHtml(credit.url)}" rel="noopener">${escapeHtml(credit.by)}</a> ・ ${escapeHtml(credit.license)}
      </figcaption>
    </figure>
  `;
};

// status 由 circuits.js 的 date 算出來，不另外存欄位。
// 車手榜和車隊榜共用同一個列元件，差別只在有沒有國旗。
export const renderStanding = (row, index = 0) => `
  <li
    class="standing"
    data-tilt
    style="--i: ${index}; --fill: ${row.fill.toFixed(1)}%"
    ${row.slug ? `data-team="${row.slug}"` : ""}
  >
    <span class="standing__pos">${row.position}</span>
    <span class="standing__body">
      <span class="standing__title">${row.nationality ? nationFlag(row.nationality) : ""}${escapeHtml(row.title)}</span>
      <span class="standing__meta">${escapeHtml(row.meta)}</span>
    </span>
    <span class="standing__score">
      <span class="standing__points">${row.points}</span>
      <span class="standing__wins">${row.wins} 勝</span>
    </span>
  </li>
`;

export const renderCircuitCard = (circuit, status, index = 0) => `
  <article class="circuit-card" data-tilt style="--i: ${index}" data-status="${status}">
    <div class="circuit-card__head">
      <span class="circuit-card__round">R${circuit.round}</span>
      <span class="circuit-card__date">${MONTH_DAY.format(new Date(circuit.date))}</span>
      ${status === "next" ? '<span class="circuit-card__tag">下一站</span>' : ""}
      ${circuit.sprint ? '<span class="circuit-card__tag circuit-card__tag--sprint">衝刺賽</span>' : ""}
    </div>
    ${circuitMap(circuit)}
    <h3 class="circuit-card__name">${escapeHtml(circuit.gp)}</h3>
    <p class="circuit-card__meta">${withFlag(circuit.country)} ・ ${escapeHtml(circuit.name)}</p>
    <p class="circuit-card__blurb">${escapeHtml(circuit.blurb)}</p>
    <dl class="stats stats--compact">
      ${stat("長度", `${circuit.lengthKm} km`)}
      ${stat("彎道", circuit.corners)}
      ${stat("地點", circuit.city)}
    </dl>
  </article>
`;
