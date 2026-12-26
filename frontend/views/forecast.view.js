import { renderTitle, renderRow } from '../components/market.ui.js';
import { renderTimeline, getChartX } from '../components/price-chart.ui.js';
import { getChange } from '../components/change.ui.js';
import { renderNote } from '../components/note.ui.js';
import { HISTORY_RANGES } from '../config/app.config.js';
import { CHART } from '../data/chart.data.js';
import { esc, getMonth, getCropName } from '../utils/format.util.js';

const SORTS = {
  change: (a, b) => getChange(b).pct - getChange(a).pct,
  price: (a, b) => b.now - a.now,
  name: (a, b) => a.crop.localeCompare(b.crop),
};
const FILTERS = {
  all: () => true,
  up: i => getChange(i).pct >= 0,
  down: i => getChange(i).pct < 0,
  mine: (i, s) => s.mine.includes(i.crop),
};

const renderSelect = (key, keys, current, words, label) =>
  `<select data-set="${key}" aria-label="${label}" class="min-h-11 min-w-0 flex-1 rounded-full border border-ink/25 bg-card px-4 text-sm">${Object.keys(
    keys,
  )
    .map(k => `<option value="${k}" ${k === current ? 'selected' : ''}>${words[k]}</option>`)
    .join('')}</select>`;

function renderDetail({ t, lang, state, sets }, item) {
  const past = sets.history.data?.items.find(i => i.crop === item.crop);
  const prices = past ? past.prices.slice(-state.range) : [item.now];
  const months = past ? past.months.slice(-state.range) : [sets.forecasts.data.as_of.slice(0, 7)];
  const marks = [...months, ...item.forecast.map(f => f.month)].map(m => getMonth(m, lang));
  const points = marks.map((m, i) => `${m}: ${i < prices.length ? prices[i] : item.forecast[i - prices.length].price} KSh`);
  const now = prices.length - 1;
  const x = (getChartX(now, points.length) / CHART.width) * 100;
  const chips = prices
    .map(
      (p, i) => `<span class="grid justify-items-center rounded-2xl border border-line px-3 py-1 text-xs">
      <span class="text-soft">${marks[i]} '${months[i].slice(2, 4)}</span><b class="font-head text-lg">${p}</b></span>`,
    )
    .join('');
  const last = item.forecast[item.forecast.length - 1];
  return `<div class="rise grid min-w-0 gap-3 border-t border-line p-3">
    <div class="flex items-center justify-between gap-2"><output class="scrub-out font-head text-xl">${points[now]}</output>
      <select data-set="range" aria-label="${t.months}" class="min-h-9 rounded-full bg-card text-sm">${HISTORY_RANGES.map(r => `<option value="${r}" ${r === state.range ? 'selected' : ''}>${r} ${t.months}</option>`).join('')}</select></div>
    <div class="scrub relative" style="--x:${x}%" data-points="${points.join('|')}">${renderTimeline(prices, item, getCropName(t, item.crop), marks)}<i class="scrub-line"></i></div>
    <p class="text-center text-xs text-soft">${t.fc}: ${last.low}-${last.high} KSh &middot; ${esc(sets.forecasts.data.market)}</p>
    ${past ? `<div class="scroll-row" data-end>${chips}</div>` : renderNote(t.bad)}</div>`;
}

export function renderForecast(ctx) {
  const { t, state, sets } = ctx;
  const { data } = sets.forecasts;
  if (!data) return renderNote(t.bad);
  const list = data.items.filter(i => FILTERS[state.filter](i, state)).sort(SORTS[state.sort]);
  const rows = list.map(i => renderRow(i, ctx, { detail: state.open === i.crop ? renderDetail(ctx, i) : '' })).join('');
  return `<div class="wide">
    <div class="pane sticky top-[4.25rem] z-10 -mx-2 grid gap-2 rounded-3xl p-3">${renderTitle(t.tabs.forecast, t, state.q)}
      <div class="flex gap-2">${renderSelect('filter', FILTERS, state.filter, t.filters, t.filter)}${renderSelect('sort', SORTS, state.sort, t.sorts, t.sort)}</div></div>
    <div class="mt-3 grid gap-2 lg:grid-cols-2">${rows || `<p class="text-sm text-soft">${t.none}</p>`}</div></div>`;
}
