import { initTilt } from "./tilt.js";

// 全站唯一的 header / footer / 導覽來源。四個頁面都呼叫 mountShell()，
// 不在各 HTML 各留一份。currentPage 讀 <body data-page="...">。
const PAGES = [
  { id: "teams", href: "teams.html", label: "車隊" },
  { id: "drivers", href: "drivers.html", label: "車手" },
  { id: "circuits", href: "circuits.html", label: "賽道" },
  { id: "standings", href: "standings.html", label: "積分榜" }
];

const header = (current) => `
  <a class="skip-link" href="#main">跳到主要內容</a>
  <header class="site-header">
    <div class="container">
      <a class="brand" href="index.html">F1 Grid</a>
      <nav class="nav" aria-label="主選單">
        ${PAGES.map(
          (page) =>
            `<a href="${page.href}"${page.id === current ? ' aria-current="page"' : ""}>${page.label}</a>`
        ).join("")}
      </nav>
    </div>
  </header>
`;

const footer = `
  <footer class="site-footer">
    <div class="container">資料為個人整理，非官方網站。車隊色取自各隊 2026 年塗裝。</div>
  </footer>
`;

export const mountShell = () => {
  document.body.insertAdjacentHTML("afterbegin", header(document.body.dataset.page));
  document.body.insertAdjacentHTML("beforeend", footer);
  initTilt();
};
