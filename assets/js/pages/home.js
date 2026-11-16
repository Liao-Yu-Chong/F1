import { mountShell } from "../shell.js";
import { findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { dropBrokenPhotos, renderHero } from "../render.js";

mountShell();

const team = findTeam(initialTeamSlug());
applyTeamTheme(team.slug);
const hero = document.querySelector("#hero");
hero.innerHTML = renderHero(team);
dropBrokenPhotos(hero);
