// Parallax tilt：把指標在元素內的相對位置寫成 CSS 變數，旋轉幅度和高光由 CSS 決定。
//   --px / --py   -1 ~ 1，元素中心為 0
//   --glare-x/y   0% ~ 100%，高光圓心
//
// 用事件委派掛在 document 上，所以車隊切換後重新產生的卡片不用重新初始化。
let active = null;
let pending = null;
let frame = 0;

const clear = (element) => {
  for (const name of ["--px", "--py", "--glare-x", "--glare-y"]) {
    element.style.removeProperty(name);
  }
};

const paint = () => {
  frame = 0;
  if (!active || !pending) return;

  const rect = active.getBoundingClientRect();
  const ratioX = (pending.x - rect.left) / rect.width;
  const ratioY = (pending.y - rect.top) / rect.height;

  active.style.setProperty("--px", ((ratioX - 0.5) * 2).toFixed(3));
  active.style.setProperty("--py", ((ratioY - 0.5) * 2).toFixed(3));
  active.style.setProperty("--glare-x", `${(ratioX * 100).toFixed(1)}%`);
  active.style.setProperty("--glare-y", `${(ratioY * 100).toFixed(1)}%`);
};

const track = (event) => {
  const element = event.target.closest("[data-tilt]");

  if (element !== active) {
    if (active) clear(active);
    active = element;
  }
  if (!element) return;

  pending = { x: event.clientX, y: event.clientY };
  frame ||= requestAnimationFrame(paint);
};

const release = () => {
  if (!active) return;
  clear(active);
  active = null;
};

export const initTilt = () => {
  // 觸控裝置沒有懸停，硬做會在點擊時閃一下；系統要求減少動態時也直接跳過。
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // pointermove 每格只重算一次（paint 裡的 rAF 節流），不會逐事件觸發 reflow。
  document.addEventListener("pointermove", track, { passive: true });
  document.addEventListener("pointerleave", release);
  window.addEventListener("blur", release);
};
