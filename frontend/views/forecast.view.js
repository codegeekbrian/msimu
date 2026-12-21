import { renderSearch, renderRow } from '../components/market.ui.js';
import { renderChart, renderHistory, renderAxis } from '../components/price-chart.ui.js';
import { getChange } from '../components/plant-list.ui.js';
import { renderNote } from '../components/note.ui.js';
import { HISTORY_RANGES } from '../config/app.config.js';
import { esc, getMonth, getCropName } from '../utils/format.util.js';

const SORTS = {
  change: (a, b) => getChange(b).pct - getChange(a).pct,
  price: (a, b) => b.now - a.now,
  name: (a, b) => a.crop.localeCompare(b.crop),
};
const FILTERS = { all: () => true, up: i => getChange(i).pct >= 0, down: i => getChange(i).pct < 0, mine: (i, s) => s.mine.includes(i.crop) };

const renderSelect = (key, keys, current, words, label) =>
  `<select data-set="${key}" aria-label="${label}" class="min-h-11 flex-1 rounded-full border border-ink/25 bg-card px-4 text-sm">${Object.keys(keys).map(k =>
    `<option value="${k}" ${k === current ? 'selected' : ''}>${words[k]}</option>`).join('')}</select>`;

function renderDetail({ t, lang, state, sets }, item) {
  const name = getCropName(t, item.crop);
  const past = sets.history.data?.items.find(i => i.crop === item.crop);
  const n = past ? Math.min(state.range, past.prices.length) : 0;
  const v = past?.prices.slice(-n), m = past?.months.slice(-n);
  const last = item.forecast[item.forecast.length - 1];
  const history = past ? `<div class="flex items-center justify-between"><b class="text-sm">${t.hist}</b>
      <select data-set="range" aria-label="${t.months}" class="min-h-9 rounded-full bg-card text-sm">${HISTORY_RANGES.map(r => `<option value="${r}" ${r === state.range ? 'selected' : ''}>${r} ${t.months}</option>`).join('')}</select></div>
    <div class="scrub relative" data-points="${m.map((x, i) => `${getMonth(x, lang)}: ${v[i]}`).join('|')}">${renderHistory(v, name)}<i class="scrub-line"></i></div>
    <output class="scrub-out text-center text-sm font-semibold">${getMonth(m[n - 1], lang)}: ${v[n - 1]}</output>` : renderNote(t.bad);
  return `<section class="rise grid min-w-0 content-start gap-3 rounded-3xl border border-gold/40 bg-card p-5">
    <h2 class="font-head text-3xl">${name}</h2>
    <p class="text-sm text-soft">${esc(sets.forecasts.data.market)} &middot; ${item.now} ${esc(sets.forecasts.data.unit)}</p>
    ${renderChart(item, name)}${renderAxis(['', ...item.forecast.map(f => getMonth(f.month, lang))])}
    <p class="text-xs text-soft">${t.fc} (&mdash;) &middot; ${t.usual} (- -) &middot; ${t.range}: ${last.low}-${last.high}</p>
    ${history}</section>`;
}

export function renderForecast(ctx) {
  const { t, state, sets } = ctx;
  const { data } = sets.forecasts;
  if (!data) return renderNote(t.bad);
  const list = data.items.filter(i => FILTERS[state.filter](i, state)).sort(SORTS[state.sort]);
  const open = data.items.find(i => i.crop === state.open);
  return `${renderSearch(t, state.q)}
    <div class="wide flex gap-2">${renderSelect('filter', FILTERS, state.filter, t.filters, t.filter)}${renderSelect('sort', SORTS, state.sort, t.sorts, t.sort)}</div>
    ${open ? renderDetail(ctx, open) : ''}
    <div class="${open ? '' : 'wide'} grid min-w-0 content-start gap-2">${list.map(i => renderRow(i, ctx)).join('') || `<p class="text-sm text-soft">${t.none}</p>`}</div>`;
}
