import { wordmark } from "./brand.js";
import { initTilt } from "./tilt.js";
import { mountPointerEffects } from "./pointer-effects.js";

const pages = [
  ["home", "首頁"], ["teams", "車隊"], ["drivers", "車手"],
  ["circuits", "賽道"], ["standings", "積分榜"]
];

const paths = {
  right: "M4 12H20M13 5L20 12L13 19",
  link: "M5 19L19 5M6 5H19V18",
  moon: "M20.9 13A9 9 0 0 1 11 3.1A9 9 0 1 0 20.9 13Z",
  sun: "M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5L20 20M20 4l-1.5 1.5M5.5 18.5L4 20",
  close: "M5 5l14 14M19 5L5 19",
  pin: "M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0"
};
export const icon = (name) => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

const links = (current) => pages.map(([id, label]) =>
  `<a href="${id === "home" ? "index" : id}.html"${id === current ? ' aria-current="page"' : ""}>${label}</a>`
).join("");

function appearance() {
  const button = document.querySelector(".appearance");
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => root.dataset.mode ? root.dataset.mode === "dark" : system.matches;
  const update = () => {
    const label = isDark() ? "切換淺色模式" : "切換深色模式";
    button.innerHTML = icon(isDark() ? "sun" : "moon");
    button.setAttribute("aria-label", label);
    button.title = label;
  };
  update();
  system.addEventListener("change", update);
  button.addEventListener("click", () => {
    root.dataset.mode = isDark() ? "light" : "dark";
    try {
      localStorage.setItem("f1:mode", root.dataset.mode);
    } catch { /* 儲存空間停用時，這一頁仍可切換。 */ }
    update();
  });
}

export function mountShell() {
  const current = document.body.dataset.page;
  document.body.insertAdjacentHTML("afterbegin", `
    <a class="skip-link" href="#main">跳到主要內容</a>
    <header class="site-header">
      <div class="container site-header__bar">
        <a class="brand" href="index.html" aria-label="F1 Grid 首頁">${wordmark}</a>
        <nav class="nav" aria-label="主選單">${links(current)}</nav>
        <div class="site-header__tools">
          <span class="season"><i class="chequer" aria-hidden="true"></i>2026 賽季</span>
          <button class="appearance" type="button"></button>
        </div>
      </div>
    </header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <a class="brand" href="index.html">${wordmark}</a>
        <nav class="site-footer__nav" aria-label="頁尾選單">${links(current)}</nav>
        <p class="site-footer__note">2026 賽季個人整理，非官方網站。賽車為示意插畫。</p>
        <a href="#main" class="to-top">回到頂端 ${icon("right")}</a>
      </div>
    </footer>`);
  appearance();
  initTilt();
  mountPointerEffects(`.nav a, .appearance, .btn, .launch-test, .step, .swatch__paint, .lineup__panel, .seat,
    .race-picker__buttons, .race-picker__buttons button, .hero__pair, .team-row,
    .duel__side, .grid-slot, .next-race, .circuit-card, .circuit-card__map button,
    .switch, .switch button, .switch a, .standing, dialog, dialog form button`);
}
