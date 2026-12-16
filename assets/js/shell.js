import { wordmark } from "./brand.js";
import { initTilt } from "./tilt.js";

// 全站唯一的 header / footer / 導覽來源。四個頁面都呼叫 mountShell()，
// 不在各 HTML 各留一份。currentPage 讀 <body data-page="...">。
const PAGES = [
  { id: "teams", href: "teams.html", label: "車隊" },
  { id: "drivers", href: "drivers.html", label: "車手" },
  { id: "circuits", href: "circuits.html", label: "賽道" },
  { id: "standings", href: "standings.html", label: "積分榜" }
];

const links = (current) =>
  PAGES.map(
    (page) =>
      `<a href="${page.href}"${page.id === current ? ' aria-current="page"' : ""}>${page.label}</a>`
  ).join("");

// 頁首下方那條 .livery 是目前車隊的塗裝色帶，換隊時跟著換色。
const header = (current) => `
  <a class="skip-link" href="#main">跳到主要內容</a>
  <header class="site-header">
    <div class="container site-header__bar">
      <a class="brand" href="index.html" aria-label="F1 Grid 首頁">${wordmark}</a>
      <nav class="nav" aria-label="主選單">${links(current)}</nav>
    </div>
    <div class="livery" aria-hidden="true"></div>
  </header>
`;

// 頁尾上緣是方格旗：頁面的終點線。
const footer = (current) => `
  <footer class="site-footer">
    <div class="finish-line" aria-hidden="true"></div>
    <div class="container site-footer__inner">
      <a class="site-footer__mark" href="index.html">${wordmark}</a>
      <nav class="site-footer__nav" aria-label="頁尾選單">${links(current)}</nav>
      <p class="site-footer__note">資料為個人整理，非官方網站。車隊色取自各隊 2026 年塗裝。</p>
    </div>
  </footer>
`;

export const mountShell = () => {
  const current = document.body.dataset.page;
  document.body.insertAdjacentHTML("afterbegin", header(current));
  document.body.insertAdjacentHTML("beforeend", footer(current));
  initTilt();
};
