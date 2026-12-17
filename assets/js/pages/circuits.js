import { icon, mountShell } from "../shell.js";
import { circuits } from "../data/circuits.js";
import { findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { renderCircuitCard, renderRaceFeature } from "../render.js";

mountShell();
applyTeamTheme(findTeam(initialTeamSlug()).slug);

// 用瀏覽者的當地日期比賽曆，不把沒有時間的比賽日當成 UTC 午夜。
const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
const next = circuits.find(circuit => circuit.date >= today);
const feature = next ?? circuits.at(-1);
const days = Math.round((Date.parse(feature.date) - Date.parse(today)) / 86_400_000);
const grid = document.querySelector("#circuit-grid");

document.querySelector("#next-race").innerHTML = renderRaceFeature(feature, days);
document.querySelector("#circuit-progress").textContent = next
  ? `第 ${next.round} 站 / 共 ${circuits.length} 站`
  : `全季 ${circuits.length} 站已結束`;
document.querySelector("#season-summary").textContent =
  `${circuits.filter(circuit => circuit.sprint).length} 站設有衝刺賽。點選賽道圖可放大查看彎道。`;
grid.innerHTML = circuits.map(circuit => {
  const status = circuit === next ? "next" : circuit.date < today ? "done" : "upcoming";
  return renderCircuitCard(circuit, status);
}).join("");

const filter = document.querySelector(".switch");
filter.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  for (const option of filter.children) option.setAttribute("aria-pressed", String(option === button));
  for (const card of grid.children) {
    card.hidden = button.dataset.filter === "sprint" && card.dataset.sprint !== "true";
  }
});

const dialog = document.querySelector(".map-view");
dialog.querySelector("button").innerHTML = icon("close");
grid.addEventListener("click", event => {
  const button = event.target.closest("[data-map]");
  if (!button) return;
  const circuit = circuits.find(c => c.round === Number(button.dataset.map));
  dialog.querySelector("#map-title").textContent = circuit.gp;
  const image = button.querySelector("img").cloneNode();
  image.loading = "eager";
  dialog.querySelector("#map-content").replaceChildren(image, button.nextElementSibling.cloneNode(true));
  dialog.showModal();
});
