import { mountShell } from "../shell.js";
import { circuits } from "../data/circuits.js";
import { findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { renderCircuitCard, renderNextRace } from "../render.js";

mountShell();

// 賽道沒有隊色，沿用上一頁選的隊當強調色，整站看起來才連貫。
applyTeamTheme(findTeam(initialTeamSlug()).slug);

const today = new Date().toISOString().slice(0, 10);
const nextRace = circuits.find((circuit) => circuit.date >= today);
const nextRound = nextRace?.round;

const status = (circuit) => {
  if (circuit.round === nextRound) return "next";
  return circuit.date < today ? "done" : "upcoming";
};

document.querySelector("#circuit-grid").innerHTML = circuits
  .map((circuit, index) => renderCircuitCard(circuit, status(circuit), index))
  .join("");

document.querySelector("#circuit-progress").textContent = nextRound
  ? `第 ${nextRound} 站 / 共 ${circuits.length} 站`
  : `${circuits.length} 站全部結束`;

// 下一站：距離比賽日的天數用 UTC 日期相減，避免時區讓天數差一天。
if (nextRace) {
  const days = Math.round((Date.parse(nextRace.date) - Date.parse(today)) / 86_400_000);
  document.querySelector("#next-race").innerHTML = renderNextRace(nextRace, days);
}
