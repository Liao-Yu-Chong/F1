import { mountShell } from "../shell.js";
import { drivers, findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { renderDuel, renderDriverCard } from "../render.js";

mountShell();

const stage = document.querySelector("#duel-stage");
const grid = document.querySelector("#driver-grid");

const select = (slug) => {
  const team = findTeam(slug);

  applyTeamTheme(team.slug);
  stage.innerHTML = renderDuel(team);
  // 還沒放照片的車手就把 <img> 和它的版權標註一起拿掉，不留破圖也不留假標註。
  stage.querySelectorAll(".duel__photo").forEach((img) => {
    img.addEventListener("error", () => {
      img.closest(".duel__side").querySelector(".duel__credit")?.remove();
      img.remove();
    });
  });
  grid.querySelectorAll("[data-slug]").forEach((card) => {
    card.setAttribute("aria-current", String(card.dataset.slug === team.slug));
  });
  document.title = `${team.name} 車手 ｜ F1`;
};

// 下面 22 張卡就是換隊的入口，不另外做一排篩選按鈕。
grid.innerHTML = drivers.map(renderDriverCard).join("");
grid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-slug]");
  if (card) select(card.dataset.slug);
});

select(initialTeamSlug());
