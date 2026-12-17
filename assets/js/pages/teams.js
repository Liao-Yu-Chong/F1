import { mountShell } from "../shell.js";
import { teams } from "../data/teams.js";
import { renderHero, renderTeamCard } from "../render.js";
import { mountPicker } from "../team-picker.js";

mountShell();
const grid = document.querySelector("#team-grid");
grid.innerHTML = teams.map(renderTeamCard).join("");
mountPicker(document.querySelector("#hero"), grid, renderHero, "車隊檔案");
