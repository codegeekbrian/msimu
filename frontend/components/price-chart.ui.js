const W = 320, H = 150, PAD = 16;
const LINE = 'fill-none stroke-gold stroke-[3] [stroke-linecap:round] [stroke-linejoin:round]';

const toScale = (n, min, max) => ({
  x: i => PAD + (i * (W - 2 * PAD)) / (n - 1 || 1),
  y: v => H - PAD - ((v - min) / (max - min || 1)) * (H - 2 * PAD),
});
const toLine = (arr, s) => arr.map((v, i) => `${s.x(i)},${s.y(v)}`).join(' ');
const wrap = (label, body) =>
  `<svg class="block h-auto w-full" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${body}</svg>`;
const dot = (s, i, v) => `<circle class="fill-gold" cx="${s.x(i)}" cy="${s.y(v)}" r="5"/>`;

export const renderAxis = labels =>
  `<p class="flex justify-between text-xs text-soft">${labels.map(l => `<span>${l}</span>`).join('')}</p>`;

export function renderChart(item, label) {
  const pts = [{ price: item.now, low: item.now, high: item.now }, ...item.forecast];
  const base = [item.now, ...item.baseline];
  const all = pts.flatMap(p => [p.low, p.high]).concat(base);
  const s = toScale(pts.length, Math.min(...all), Math.max(...all));
  const top = pts.map((p, i) => `${s.x(i)},${s.y(p.high)}`);
  const bottom = pts.map((p, i) => `${s.x(i)},${s.y(p.low)}`).reverse();
  const last = pts.length - 1;
  return wrap(label, `
    <polygon class="fill-gold/15" points="${[...top, ...bottom].join(' ')}"/>
    <polyline class="fill-none stroke-soft stroke-[1.5] [stroke-dasharray:4_3]" points="${toLine(base, s)}"/>
    <polyline class="glow ${LINE}" points="${toLine(pts.map(p => p.price), s)}"/>
    ${dot(s, last, pts[last].price)}`);
}

export function renderHistory(prices, label) {
  const s = toScale(prices.length, Math.min(...prices), Math.max(...prices));
  const last = prices.length - 1, line = toLine(prices, s);
  return wrap(label, `
    <polygon class="fill-gold/12" points="${line} ${s.x(last)},${H - PAD} ${s.x(0)},${H - PAD}"/>
    <polyline class="glow ${LINE}" points="${line}"/>
    ${dot(s, last, prices[last])}`);
}
