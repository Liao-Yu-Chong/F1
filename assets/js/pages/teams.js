import { mountShell } from "../shell.js";
import { teams, findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { dropBrokenPhotos, renderHero, renderTeamCard } from "../render.js";

mountShell();

const hero = document.querySelector("#hero");
const grid = document.querySelector("#team-grid");

const select = (slug) => {
  const team = findTeam(slug);

  applyTeamTheme(team.slug);
  hero.innerHTML = renderHero(team);
  dropBrokenPhotos(hero);
  grid.querySelectorAll("[data-slug]").forEach((card) => {
    card.setAttribute("aria-current", String(card.dataset.slug === team.slug));
  });
  document.title = `${team.name} ｜ F1 車隊`;
};

grid.innerHTML = teams.map(renderTeamCard).join("");
grid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-slug]");
  if (card) select(card.dataset.slug);
});

select(initialTeamSlug());
