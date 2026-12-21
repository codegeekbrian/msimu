const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

// Drag turns the 3D bars; moving over a chart reads off the nearest point.
export function bindGestures(root) {
  let start = null, moved = false;
  let angle = { x: -16, y: -32 };
  root.addEventListener('pointerdown', e => {
    moved = false;
    if (e.target.closest('.bars-3d')) start = { x: e.clientX, y: e.clientY, a: angle };
    scrub(e);
  });
  root.addEventListener('pointermove', e => {
    scrub(e);
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) < 6) return;
    moved = true;
    angle = { x: clamp(start.a.x - dy / 4, -40, 0), y: clamp(start.a.y + dx / 3, -60, 60) };
    root.style.setProperty('--rx', angle.x + 'deg');
    root.style.setProperty('--ry', angle.y + 'deg');
  });
  ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, () => { start = null; }));
  root.addEventListener('click', e => { if (moved && e.target.closest('.bars-3d')) e.stopImmediatePropagation(); moved = false; }, true);
}

function scrub(e) {
  const el = e.target.closest('.scrub');
  if (!el) return;
  const points = el.dataset.points.split('|');
  const box = el.getBoundingClientRect();
  const ratio = clamp(((e.clientX - box.left) / box.width * 320 - 16) / 288, 0, 1);
  const i = Math.round(ratio * (points.length - 1));
  el.style.setProperty('--x', (16 + (i / (points.length - 1 || 1)) * 288) / 3.2 + '%');
  el.parentElement.querySelector('.scrub-out').textContent = points[i];
}
