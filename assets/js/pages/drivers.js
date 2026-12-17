import { mountShell } from "../shell.js";
import { drivers } from "../data/teams.js";
import { renderDuel, renderDriverCard } from "../render.js";
import { mountPicker } from "../team-picker.js";

mountShell();
const grid = document.querySelector("#driver-grid");
grid.innerHTML = drivers.map(renderDriverCard).join("");
mountPicker(document.querySelector("#duel-stage"), grid, renderDuel, "車手對照");
