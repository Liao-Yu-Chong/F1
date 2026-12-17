import { icon } from "./shell.js";
import { startLights } from "./render.js";

export function initStartTest() {
  const open = document.querySelector(".launch-test");
  open.querySelector(".launch-test__lights").innerHTML = startLights();
  const dialog = document.createElement("dialog");
  dialog.className = "start-test";
  dialog.setAttribute("aria-labelledby", "test-title");
  dialog.innerHTML = `
    <form method="dialog"><button aria-label="關閉" autofocus>${icon("close")}</button></form>
    <h2 id="test-title">起跑測試</h2>
    <p>等五盞紅燈全熄，立刻按下方按鈕或空白鍵。</p>
    ${startLights()}
    <output></output>
    <button class="btn btn--primary" type="button">開始測試</button>`;
  document.body.append(dialog);
  const action = dialog.querySelector(".btn");
  const lamps = [...dialog.querySelectorAll(".lights__lamp")];
  const result = dialog.querySelector("output");
  let state = "ready";
  let timer;
  let start;

  function reset(message = "") {
    clearTimeout(timer);
    state = "ready";
    lamps.forEach(lamp => lamp.classList.remove("on"));
    result.textContent = message;
    action.textContent = message ? "再試一次" : "開始測試";
  }

  function count(index) {
    if (index === lamps.length) {
      lamps.forEach(lamp => lamp.classList.remove("on"));
      result.textContent = "起跑！";
      start = performance.now();
      state = "go";
      return;
    }
    lamps[index].classList.add("on");
    timer = setTimeout(() => count(index + 1), index === 4 ? 650 + Math.random() * 2300 : 700);
  }

  function press() {
    if (state === "waiting") return reset("搶跑，再試一次");
    if (state === "go") return reset(`${Math.round(performance.now() - start)} ms`);
    state = "waiting";
    result.textContent = "等待熄燈";
    action.textContent = "起跑";
    count(0);
  }

  open.addEventListener("click", () => {
    dialog.showModal();
    action.focus();
  });
  dialog.addEventListener("close", () => reset());
  dialog.addEventListener("keydown", event => {
    if (event.code !== "Space" && (event.key !== "Enter" || event.target !== action)) return;
    if (event.target.closest("form")) return;
    event.preventDefault();
    if (!event.repeat) press();
  });
  action.addEventListener("pointerdown", event => {
    if (event.isPrimary && event.button === 0) press();
  });
  action.addEventListener("click", event => {
    if (event.detail === 0) press();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && dialog.open) reset();
  });
}
