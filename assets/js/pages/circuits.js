import { mountShell } from "../shell.js";
import { circuits } from "../data/circuits.js";
import { findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { renderCircuitCard } from "../render.js";

mountShell();

// 賽道沒有隊色，沿用上一頁選的隊當強調色，整站看起來才連貫。
applyTeamTheme(findTeam(initialTeamSlug()).slug);

const today = new Date().toISOString().slice(0, 10);
const nextRound = circuits.find((circuit) => circuit.date >= today)?.round;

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
