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

const retry = document.querySelector("#retry");
const display = async () => {
  retry.hidden = true;
  status.textContent = "正在讀取 Jolpica-F1 積分…";
  status.dataset.state = "loading";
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
    document.querySelector("#standings-body").hidden = false;
    document.querySelector(".tower-links").hidden = false;
    retry.hidden = data.source !== "stale";
  } catch {
    status.textContent = "暫時讀不到 Jolpica-F1 的積分資料，請檢查網路後重試。";
    status.dataset.state = "error";
    retry.hidden = false;
  }
};

retry.addEventListener("click", display);
display();
