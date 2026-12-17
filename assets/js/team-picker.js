import { findTeam, teams } from "./data/teams.js";
import { dropBrokenPhotos } from "./render.js";
import { applyTeamTheme, initialTeamSlug } from "./theme.js";
import { icon } from "./shell.js";

// 車隊和車手頁共用。索引只換內容，保留頂端選單與鍵盤焦點。
export function mountPicker(stage, grid, render, title) {
  const header = document.createElement("div");
  header.className = "container race-picker";
  header.innerHTML = `<span class="race-picker__label"><i class="slashes" aria-hidden="true"></i>${title}</span>
    <div class="race-picker__buttons">
      <button type="button" aria-label="上一支車隊">${icon("right")}</button>
      <select aria-label="選擇車隊">${teams.map(t => `<option value="${t.slug}">${t.name}</option>`).join("")}</select>
      <button type="button" aria-label="下一支車隊">${icon("right")}</button>
    </div>`;
  stage.before(header);
  stage.tabIndex = -1;
  const select = header.querySelector("select");
  const show = (slug, updateURL = true) => {
    const team = findTeam(slug);
    applyTeamTheme(team.slug);
    select.value = team.slug;
    stage.innerHTML = render(team);
    dropBrokenPhotos(stage);
    grid.querySelectorAll("[data-slug]").forEach(card => {
      card.setAttribute("aria-current", String(card.dataset.slug === team.slug));
    });
    document.title = `${team.name} ${title} ｜ F1 Grid`;
    if (updateURL) {
      const url = new URL(location.href);
      url.searchParams.set("team", team.slug);
      history.replaceState(null, "", url);
    }
  };
  select.addEventListener("change", () => show(select.value));
  header.querySelectorAll("button").forEach((button, i) =>
    button.addEventListener("click", () => {
      const index = select.selectedIndex + (i === 0 ? -1 : 1);
      show(teams[(index + teams.length) % teams.length].slug);
    })
  );
  grid.addEventListener("click", event => {
    const card = event.target.closest("[data-slug]");
    if (!card) return;
    show(card.dataset.slug);
    stage.focus({preventScroll:true});
    header.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  });
  show(initialTeamSlug(), false);
}
