import { mountShell } from "../shell.js";
import { findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { loadStandings } from "../standings-api.js";
import { renderStanding } from "../render.js";

mountShell();
applyTeamTheme(findTeam(initialTeamSlug()).slug);

const status = document.querySelector("#standings-status");
const driverList = document.querySelector("#driver-standings");
const teamList = document.querySelector("#team-standings");

const NOTE = {
  live: (d) => `2026 賽季 第 ${d.round} 站後 ・ 資料來源 Jolpica-F1`,
  cache: (d) => `2026 賽季 第 ${d.round} 站後 ・ 讀自本次瀏覽的快取`,
  stale: (d) => `第 ${d.round} 站後（快取）・ 連線失敗，顯示的是上次抓到的資料`
};

try {
  const data = await loadStandings();

  // gap = 和第一名的積分差，計時塔每列都標。
  const withGap = (rows) => rows.map((row) => ({ ...row, gap: rows[0].points - row.points }));

  driverList.innerHTML = withGap(data.drivers)
    .map((row, index) => renderStanding(row, index))
    .join("");
  teamList.innerHTML = withGap(data.teams)
    .map((row, index) =>
      renderStanding({ ...row, meta: row.slug ? findTeam(row.slug).base : "" }, index)
    )
    .join("");
  status.textContent = NOTE[data.source](data);
  status.dataset.state = data.source === "stale" ? "warn" : "ok";
} catch (error) {
  // 沒有快取可退，就把原因講清楚，不要留一個空白頁面。
  status.textContent = `積分榜載入失敗：${error.message}`;
  status.dataset.state = "error";
  document.querySelector("#standings-body").hidden = true;
}
