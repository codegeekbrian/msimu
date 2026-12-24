import { CHART } from '../data/chart.data.js';
import { getChartX } from '../components/price-chart.ui.js';

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

// Moving over a chart reads off the nearest point.
export function bindGestures(root) {
  root.addEventListener('pointerdown', scrub);
  root.addEventListener('pointermove', scrub);
}

function scrub(e) {
  const el = e.target.closest('.scrub');
  if (!el) return;
  const points = el.dataset.points.split('|');
  const box = el.getBoundingClientRect();
  const px = ((e.clientX - box.left) / box.width) * CHART.width;
  const ratio = clamp((px - CHART.left) / (CHART.width - CHART.left - CHART.right), 0, 1);
  const i = Math.round(ratio * (points.length - 1));
  el.style.setProperty('--x', (getChartX(i, points.length) / CHART.width) * 100 + '%');
  el.closest('[data-item]').querySelector('.scrub-out').textContent = points[i];
}
