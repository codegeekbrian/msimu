import { renderChips } from '../components/chips.ui.js';
import { renderChart, renderAxis } from '../components/price-chart.ui.js';
import { getChange, rankItems, getCropOptions, renderPill } from '../components/plant-list.ui.js';
import { renderNote } from '../components/note.ui.js';
import { EXTRA_CROPS } from '../config/app.config.js';
import { esc, sum, getMonth, getCropName } from '../utils/format.util.js';

const CARD = 'rounded-3xl border border-line bg-card';
const renderStat = (label, value) =>
  `<div class="${CARD} grid gap-1 p-4"><span class="text-xs text-soft">${label}</span><b class="font-head text-xl font-medium">${value}</b></div>`;

export const pickItem = (data, crop) =>
  data.items.find(i => i.crop === crop) || rankItems(data.items)[0];

export function renderHome({ t, lang, state, sets }) {
  const { data } = sets.forecasts;
  if (!data) return renderNote(t.bad);
  const item = pickItem(data, state.crop);
  const { last, pct } = getChange(item);
  const name = getCropName(t, item.crop);
  const weather = sets.weather.data;
  const rain = weather ? `${sum(weather.items.map(d => d.rain))} ${t.mm}` : '–';
  return `
    <h2 class="font-head text-4xl leading-tight">${t.plant}</h2>
    <div class="wide grid gap-2"><p class="text-xs text-soft">${t.movers}</p><div class="scroll-row">${rankItems(data.items).map(i =>
      `<button type="button" data-act="crop" data-id="${i.crop}" class="${CARD} flex items-center gap-3 px-4 py-2">${getCropName(t, i.crop)} <b>${i.now}</b>${renderPill(getChange(i).pct, t)}</button>`).join('')}</div></div>
    ${renderChips(getCropOptions(data.items, t), item.crop, 'crop')}
    <section class="rise ${CARD} grid gap-3 p-5">
      <p class="text-xs text-soft">${t.next} · ${esc(data.market)}</p>
      <div class="flex items-center justify-between">
        <span class="font-head text-4xl">${name}</span>${renderPill(pct, t)}
      </div>
      ${renderChart(item, name)}
      ${renderAxis(['', ...item.forecast.map(f => getMonth(f.month, lang))])}
      <div class="flex flex-wrap gap-4 text-xs text-soft"><span class="flex items-center gap-1.5"><i class="h-2 w-4 rounded-full bg-gold"></i>${t.fc}</span><span class="flex items-center gap-1.5"><i class="h-2 w-4 rounded-full bg-soft"></i>${t.usual}</span><span class="flex items-center gap-1.5"><i class="h-2 w-4 rounded-full bg-gold/15"></i>${t.range}</span></div>
      <p class="flex justify-between text-sm text-soft"><span>${t.range}</span><b class="text-ink">${last.low}–${last.high}</b></p>
    </section>
    <div class="grid grid-cols-2 gap-3">
      ${renderStat(t.rain, rain)}
      ${renderStat(t.now, `${item.now} ${esc(data.unit)}`)}
    </div>
    <div class="wide grid gap-2"><h3 class="font-head text-xl">${t.ideas}</h3><p class="text-xs text-soft">${t.research}</p><div class="scroll-row">${EXTRA_CROPS.map(c =>
      `<button type="button" data-act="add" data-id="${c}" class="${CARD} grid w-40 gap-2 p-4 text-left"><b class="font-head text-lg">${getCropName(t, c)}</b><span class="text-sm text-gold">${c in state.acres ? t.added : t.addIt}</span></button>`).join('')}</div>
    </div>`;
}
