import { renderChips } from '../components/chips.ui.js';
import { renderHistory, renderAxis } from '../components/price-chart.ui.js';
import { getCropOptions, renderPill } from '../components/plant-list.ui.js';
import { renderWeather } from '../components/weather.ui.js';
import { renderNews } from '../components/news.ui.js';
import { renderNote } from '../components/note.ui.js';
import { FEED_TABS } from '../data/tabs.data.js';
import { esc, sum, getMonth, getCropName } from '../utils/format.util.js';
import { HISTORY_RANGES } from '../config/app.config.js';

const CARD = 'rounded-3xl border border-line bg-card';

const renderSubnav = (t, sub) => `
  <nav aria-label="${t.tabs.feed}" class="sticky top-0 z-10 -mx-6 flex gap-6 border-b border-line bg-ground/80 px-6 backdrop-blur">
    ${FEED_TABS.map(id => `<a href="#/feed/${id}" ${id === sub ? 'aria-current="page"' : ''}
      class="-mb-px border-b-2 py-3 text-sm font-semibold ${id === sub ? 'border-gold text-ink' : 'border-transparent text-soft'}">${t.feedTabs[id]}</a>`).join('')}
  </nav>`;

function renderPrices({ t, lang, state, sets }) {
  const { data } = sets.history;
  if (!data) return renderNote(t.bad);
  const item = data.items.find(i => i.crop === state.crop) || data.items[0];
  const n = Math.min(state.range, item.prices.length);
  const v = item.prices.slice(-n), m = item.months.slice(-n);
  const hi = Math.max(...v), lo = Math.min(...v);
  const stats = [[t.high, hi, getMonth(m[v.indexOf(hi)], lang)], [t.low, lo, getMonth(m[v.indexOf(lo)], lang)],
    [t.avg, Math.round(sum(v) / n), `${n} ${t.months}`]];
  const name = getCropName(t, item.crop);
  const mid = m[Math.floor((n - 1) / 2)];
  return `
    <h2 class="font-head text-3xl leading-tight">${t.hist}</h2>
    ${renderChips(getCropOptions(data.items, t), item.crop, 'crop')}
    <section class="rise ${CARD} grid gap-3.5 p-5">
      <div class="flex items-center justify-between">
        <span class="text-xs text-soft">${esc(data.unit)}</span>
        ${renderChips(HISTORY_RANGES.map(r => ({ id: r, label: `${r}M` })), n, 'range', 'seg')}
      </div>
      <div class="flex items-center justify-between">
        <span class="font-head text-4xl">${v[n - 1]}</span>${renderPill(Math.round(((v[n - 1] - v[0]) / v[0]) * 100), t)}
      </div>
      <div class="scrub relative" data-points="${m.map((x, i) => `${getMonth(x, lang)}: ${v[i]}`).join('|')}">${renderHistory(v, name)}<i class="scrub-line"></i></div>
      <output class="scrub-out text-center text-sm font-semibold">${getMonth(m[n - 1], lang)}: ${v[n - 1]}</output>
      ${renderAxis([m[0], mid, m[n - 1]].map(x => getMonth(x, lang)))}
    </section>
    <div class="grid grid-cols-3 gap-2.5">${stats.map(([label, value, note]) => `
      <div class="${CARD} grid gap-0.5 p-3.5"><span class="text-xs text-soft">${label}</span>
        <b class="font-head text-2xl font-medium">${value}</b><span class="text-xs text-soft">${note}</span></div>`).join('')}
    </div>`;
}

const renderWeatherTab = ({ t, lang, state, sets }) => {
  const { data } = sets.weather;
  return data ? renderWeather(data.items, t, lang, state.day) : renderNote(t.bad);
};

const renderNewsTab = ({ t, lang, sets }) => {
  const { data } = sets.news;
  return data ? `<h2 class="font-head text-3xl">${t.news}</h2><div class="scroll-row">${renderNews(data.items, t, lang)}</div>` : renderNote(t.bad);
};

const SUBVIEWS = { prices: renderPrices, weather: renderWeatherTab, news: renderNewsTab };

export const renderFeed = ctx => renderSubnav(ctx.t, ctx.state.sub) + SUBVIEWS[ctx.state.sub](ctx);
