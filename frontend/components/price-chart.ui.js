import { CHART } from '../data/chart.data.js';

const { width: W, height: H, left: L, right: R, top: T, bottom: B } = CHART;
const LINE = 'fill-none stroke-gold stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round]';

export const getChartX = (i, n) => L + (i * (W - L - R)) / (n - 1 || 1);
const text = (x, y, anchor, value) => `<text class="fill-soft text-[0.625rem]" x="${x}" y="${y}" text-anchor="${anchor}">${value}</text>`;

// Past prices (solid, shaded), then the forecast (dashed) with its likely range.
export function renderTimeline(past, item, label, marks) {
  const prices = [...past, ...item.forecast.map(f => f.price)];
  const start = past.length - 1;
  const lows = item.forecast.map(f => f.low),
    highs = item.forecast.map(f => f.high);
  const base = [past[start], ...item.baseline];
  const all = [...prices, ...base, ...lows, ...highs];
  const min = Math.min(...all),
    max = Math.max(...all);
  const x = i => getChartX(i, prices.length);
  const y = v => H - B - ((v - min) / (max - min || 1)) * (H - T - B);
  const at = (arr, from) => arr.map((v, i) => `${x(from + i)},${y(v)}`).join(' ');
  const band = `${at([past[start], ...highs], start)} ${at([past[start], ...lows], start)
    .split(' ')
    .reverse()
    .join(' ')}`;
  const grid = [min, Math.round((min + max) / 2), max]
    .map(v => `<line class="stroke-line" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/>${text(L - 6, y(v) + 3, 'end', v)}`)
    .join('');
  const axis = [
    [0, 'start'],
    [start, 'middle'],
    [prices.length - 1, 'end'],
  ]
    .map(([i, a]) => text(x(i), H - 6, a, marks[i]))
    .join('');
  const dot = (i, v, fill) => `<circle class="${fill} stroke-gold stroke-2" cx="${x(i)}" cy="${y(v)}" r="4.5"/>`;
  return `<svg class="block h-auto w-full" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
    <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--color-gold)" stop-opacity=".35"/><stop offset="1" stop-color="var(--color-gold)" stop-opacity="0"/></linearGradient></defs>
    ${grid}${axis}
    <polygon fill="url(#area)" points="${x(0)},${H - B} ${at(past, 0)} ${x(start)},${H - B}"/>
    <polygon class="fill-gold/15" points="${band}"/>
    <polyline class="fill-none stroke-soft stroke-[1.5] [stroke-dasharray:2_4]" points="${at(base, start)}"/>
    <polyline class="glow ${LINE}" points="${at(past, 0)}"/>
    <polyline class="${LINE} [stroke-dasharray:6_5]" points="${at(prices.slice(start), start)}"/>
    ${dot(start, past[start], 'fill-gold')}${dot(prices.length - 1, prices[prices.length - 1], 'fill-card')}
  </svg>`;
}
