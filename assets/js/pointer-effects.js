// The same pointer behaviour as login-page. The caller chooses the surfaces
// so neither project needs the other project's markup or deployment path.
export function mountPointerEffects(surfaces) {
  const root = document.documentElement;
  const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const controller = new AbortController();
  const listen = (target, type, handler) =>
    target.addEventListener(type, handler, { signal: controller.signal, passive: true, capture: true });

  const layer = document.createElement('div');
  layer.className = 'pointer-fx';
  layer.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  layer.append(canvas);
  document.body.append(layer);
  const ctx = canvas.getContext('2d');
  const points = [];
  const lights = new Map();
  let frame = 0;
  let pointer = null;
  let needsLight = false;
  let needsPaint = true;
  let scale, shade;
  let radius = 4, velocity = 0, pressUntil = 0, lastFrame = 0;

  function requestDraw() {
    if (pointer && !frame) frame = requestAnimationFrame(draw);
  }

  function repaint() {
    needsPaint = true;
    needsLight = true;
    requestDraw();
  }

  // Resolve light-dark() and the theme variables in the browser. Canvas
  // keeps the resulting colours until the theme or the pixel ratio changes.
  function prepareCanvas() {
    scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineCap = 'round';
    const style = getComputedStyle(layer);
    ctx.strokeStyle = style.borderTopColor;
    ctx.fillStyle = style.color;
    shade = style.outlineColor;
    needsPaint = false;
  }

  // Read the rectangles together before writing. Only nearby surfaces get
  // a light, including adjacent controls across the gap between two cards.
  function updateLights(x, y) {
    needsLight = false;
    const nearby = new Map();
    const scope = layer.parentElement;
    const candidates = [...scope.querySelectorAll(surfaces)];
    if (scope.matches(surfaces)) candidates.push(scope);
    for (const el of candidates) {
      if (el.closest('dialog:not([open])')) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || x < r.left - 182 || x > r.right + 182 ||
          y < r.top - 182 || y > r.bottom + 182) continue;
      nearby.set(el, [(x - r.left) / r.width, (y - r.top) / r.height]);
    }
    for (const [el, light] of lights) {
      if (nearby.has(el) && light.isConnected) continue;
      light.remove();
      lights.delete(el);
    }
    for (const [el, [u, v]] of nearby) {
      let light = lights.get(el);
      if (!light) {
        light = document.createElement('span');
        light.className = 'pointer-light';
        light.setAttribute('aria-hidden', 'true');
        el.append(light);
        lights.set(el, light);
      }
      light.style.setProperty('--spot-x', (u * 100).toFixed(2) + '%');
      light.style.setProperty('--spot-y', (v * 100).toFixed(2) + '%');
    }
  }

  function draw(now) {
    frame = 0;
    const { x, y, pressed, clickable } = pointer;
    if (needsLight) updateLights(x, y);
    if (!ctx) return;
    if (needsPaint || scale !== Math.min(devicePixelRatio || 1, 2)) prepareCanvas();

    // Damped spring. Even a press shorter than one frame compresses the dot.
    const target = pressed || now < pressUntil ? 2.5 : clickable ? 7 : 4;
    const dt = Math.min(1.5, Math.max(0, now - lastFrame) / (1000 / 60));
    lastFrame = now;
    velocity = (velocity + (target - radius) * .28 * dt) * .56 ** dt;
    radius += velocity * dt;
    if (Math.abs(target - radius) + Math.abs(velocity) < .01) {
      radius = target;
      velocity = 0;
    }

    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const last = points.at(-1);
    if (last && x === last.x && y === last.y) {
      for (const p of points) {
        p.x += (x - p.x) * .09;
        p.y += (y - p.y) * .09;
      }
    }
    points.push({ x, y });
    if (points.length > 28) points.shift();

    // Adjacent curves share a midpoint and tangent, including on tight turns.
    let start = points[0];
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      const next = points[i + 1] || p;
      const end = { x: (p.x + next.x) / 2, y: (p.y + next.y) / 2 };
      const t = i / (points.length - 1);
      ctx.globalAlpha = .9 * t ** 1.5;
      ctx.lineWidth = .2 + 4 * t;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.quadraticCurveTo(p.x, p.y, end.x, end.y);
      ctx.stroke();
      start = end;
    }

    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.shadowColor = shade;
    ctx.shadowBlur = 3 * scale;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    if (points.length === 1) root.classList.add('has-trail');

    // Leave the dot painted without running an idle animation loop.
    if (velocity || radius !== target || now < pressUntil || points.some(p => p.x !== x || p.y !== y)) requestDraw();
  }

  function clearPointer() {
    cancelAnimationFrame(frame);
    pointer = null;
    points.length = 0;
    frame = velocity = pressUntil = lastFrame = 0;
    radius = 4;
    root.classList.remove('has-trail');
    ctx?.clearRect(0, 0, innerWidth, innerHeight);
    for (const light of lights.values()) light.remove();
    lights.clear();
  }

  function reset() {
    clearPointer();
    layer.querySelectorAll('.pointer-ripple').forEach(ripple => ripple.remove());
  }

  function ripple(event) {
    const wave = document.createElement('span');
    wave.className = 'pointer-ripple';
    wave.style.left = event.clientX + 'px';
    wave.style.top = event.clientY + 'px';
    wave.addEventListener('animationend', e => {
      if (e.pseudoElement === '::after') wave.remove();
    });
    // Closing a dialog can cancel both animations before the layer moves.
    wave.addEventListener('animationcancel', () => wave.remove(), { once: true });
    layer.append(wave);
  }

  function follow(event) {
    if (quiet.matches || !event.isPrimary) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const native = target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
    if (event.type === 'pointerdown' && event.button === 0 && !native) ripple(event);
    if (event.pointerType !== 'mouse' || native) {
      if (pointer) clearPointer();
      return;
    }
    const action = target.closest('button, a[href], [role="button"], [role="tab"], summary');
    const pressed = (event.buttons & 1) !== 0;
    if (event.type === 'pointerdown' && pressed) pressUntil = performance.now() + 100;
    pointer = {
      x: event.clientX, y: event.clientY, pressed,
      clickable: action && !action.matches(':disabled, [aria-disabled="true"]')
    };
    needsLight = true;
    requestDraw();
  }

  // A body-level canvas cannot paint above a native modal or popover.
  function topLayer() {
    const host = document.querySelector('dialog[open]') ||
      (CSS.supports('selector(:popover-open)') && document.querySelector(':popover-open')) ||
      document.body;
    if (host === layer.parentElement) return;
    // Preserve the opening press, but never replay dialog clicks on the page.
    if (host !== document.body && host.moveBefore) host.moveBefore(layer, null);
    else {
      layer.querySelectorAll('.pointer-ripple').forEach(wave => wave.remove());
      host.append(layer);
    }
    repaint();
  }

  for (const type of ['pointerover', 'pointermove', 'pointerdown', 'pointerup']) listen(document, type, follow);
  // pointerleave does not bubble. Only clear when leaving the viewport.
  root.addEventListener('pointerleave', clearPointer, { signal: controller.signal });
  listen(document, 'pointercancel', reset);
  listen(document, 'visibilitychange', reset);
  window.addEventListener('blur', reset, { signal: controller.signal });
  listen(window, 'pagehide', reset);
  listen(quiet, 'change', reset);
  listen(window, 'resize', repaint);
  listen(window, 'scroll', () => {
    needsLight = true;
    requestDraw();
  });
  listen(document, 'toggle', topLayer);
  listen(document, 'close', topLayer);
  listen(matchMedia('(prefers-color-scheme: dark)'), 'change', repaint);
  const mode = new MutationObserver(repaint);
  mode.observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  topLayer();

  return () => {
    controller.abort();
    mode.disconnect();
    reset();
    layer.remove();
  };
}
