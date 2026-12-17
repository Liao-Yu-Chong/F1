import { icon, mountShell } from "../shell.js";
import { teams, findTeam } from "../data/teams.js";
import { applyTeamTheme, initialTeamSlug } from "../theme.js";
import { withFlag, photoCredit, photoSlug } from "../render.js";
import { renderCar } from "../car.js";
import { initStartTest } from "../start-test.js";

mountShell();
initStartTest();

const track = document.querySelector(".runway");
const view = document.querySelector("#car-view");
const strip = document.querySelector(".swatches");
const lineup = document.querySelector("#lineup");
const previous = document.querySelector(".step--prev");
const next = document.querySelector(".step--next");
const pad = n => String(n).padStart(2, "0");
let selected = teams.indexOf(findTeam(initialTeamSlug()));

document.querySelector("#team-count").textContent = pad(teams.length);
previous.innerHTML = next.innerHTML = icon("right");
strip.innerHTML = teams.map(team => `
  <button class="swatch" type="button" data-team="${team.slug}" aria-label="${team.name}">
    <span class="swatch__paint"></span><span class="swatch__name" aria-hidden="true">${team.name}</span>
  </button>`).join("");

function driverLink(driver, team) {
  const split = driver.name.lastIndexOf(" ");
  return `<a class="seat" data-tilt data-number="${driver.number}" href="drivers.html?team=${team.slug}" aria-label="${driver.number} 號 ${driver.name}，查看同隊車手對照">
    <span class="seat__portrait"><img src="assets/img/drivers/${photoSlug(driver.name)}.webp" alt="" width="600" height="800"></span>
    <span class="seat__info">
      <span class="seat__number">${driver.number}</span>
      <span class="seat__name">${driver.name.slice(0, split)} <strong>${driver.name.slice(split+1)}</strong></span>
      <span class="seat__country">${withFlag(driver.country)}</span>
    </span>
    ${icon("link")}
  </a>`;
}

function showTeam(index, direction = 0) {
  selected = (index + teams.length) % teams.length;
  const team = teams[selected];
  applyTeamTheme(team.slug);
  if (direction) {
    const url = new URL(location.href);
    url.searchParams.set("team", team.slug);
    history.replaceState(null, "", url);
  }
  document.querySelector("#team-position").textContent = pad(selected + 1);
  [...strip.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
  const title = team.slug === "red-bull" ? "Red Bull" : team.name;
  view.style.setProperty("--direction", direction || 1);
  view.innerHTML = `
    <h1 class="marque">
      <span class="visually-hidden">${team.name}</span>
      <svg viewBox="0 0 1200 210" aria-hidden="true">
        <text x="600" y="195" text-anchor="middle" textLength="${title.length < 6 ? 860 : 1110}" lengthAdjust="spacingAndGlyphs">${title.toUpperCase()}</text>
      </svg>
    </h1>
    <div class="machine">${renderCar(team)}</div>`;
  lineup.innerHTML = `
    <div class="lineup__panel">
      <div class="lineup__team">
        <h2>${team.fullName}</h2>
        <p>${icon("pin")}${team.base}</p>
        <a class="btn btn--primary" href="teams.html?team=${team.slug}">車隊檔案 ${icon("right")}</a>
      </div>
      ${team.drivers.map(driver => driverLink(driver, team)).join("")}
    </div>
    <p class="credit">${team.drivers.map(photoCredit).filter(Boolean).map(s => "© " + s).join("　")}</p>`;
  lineup.querySelectorAll("img").forEach(img => img.addEventListener("error", () => img.remove(), {once: true}));
  document.querySelector("#team-announcement").textContent = `${team.name}，${selected + 1} / ${teams.length}`;
}

// 車手肖像是車號的預覽入口，移開後回到鍵盤焦點或第一位車手。
function previewNumber(seat) {
  const label = view.querySelector(".racecar__number");
  const value = seat?.dataset.number ?? String(teams[selected].drivers[0].number);
  if (label.textContent === value) return;
  label.textContent = value;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
  }
}
lineup.addEventListener("pointerover", event => {
  if (event.pointerType === "mouse") previewNumber(event.target.closest(".seat") ?? lineup.querySelector(".seat:focus"));
});
lineup.addEventListener("pointerleave", () => previewNumber(lineup.querySelector(".seat:focus")));
lineup.addEventListener("focusin", event => previewNumber(event.target.closest(".seat")));
lineup.addEventListener("focusout", event => previewNumber(event.relatedTarget?.closest(".seat")));

// 焦點保持在原按鈕，連按時不必等動畫結束。
strip.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const index = [...strip.children].indexOf(button);
  if (index !== selected) showTeam(index, Math.sign(index - selected));
});
const step = delta => showTeam(selected + delta, delta);
previous.addEventListener("click", () => step(-1));
next.addEventListener("click", () => step(1));
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return;
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  step(event.key === "ArrowLeft" ? -1 : 1);
  if (strip.contains(event.target)) strip.children[selected].focus({preventScroll:true});
});
let touch;
track.addEventListener("pointerdown", event => {
  if (event.pointerType === "mouse" || !event.isPrimary || event.target.closest("button")) return;
  track.setPointerCapture(event.pointerId);
  touch = event;
});
track.addEventListener("pointercancel", () => { touch = null; });
track.addEventListener("pointerup", event => {
  if (!touch || event.pointerId !== touch.pointerId) return;
  const dx = event.clientX - touch.clientX;
  const dy = event.clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
});
showTeam(selected);
