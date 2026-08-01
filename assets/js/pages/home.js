import { mountShell } from "../shell.js";
import { findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { renderHero } from "../render.js";

mountShell();

const team = findTeam(initialTeamSlug());
applyTeamTheme(team.slug);
document.querySelector("#hero").innerHTML = renderHero(team);
