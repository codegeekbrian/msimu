import { renderChips } from '../components/chips.ui.js';
import { getCropOptions } from '../components/plant-list.ui.js';
import { renderNote } from '../components/note.ui.js';
import { pickItem } from './home.view.js';
import { esc, getMonth, getCropName } from '../utils/format.util.js';

const pct = (a, b) => Math.round(((a - b) / b) * 100);

export function renderForecast({ t, lang, state, sets }) {
  const { data } = sets.forecasts;
  if (!data) return renderNote(t.bad);
  const item = pickItem(data, state.crop);
  const i = Math.min(state.month, item.forecast.length - 1);
  const f = item.forecast[i];
  const vs = pct(f.price, item.baseline[i]);
  const pos = Math.max(0, Math.min(100, Math.round(((f.price - f.low) / (f.high - f.low || 1)) * 100)));
  const months = item.forecast.map((m, n) => ({ id: n, label: getMonth(m.month, lang) }));
  return `
    <p class="text-xs uppercase tracking-[.18em] text-soft">${esc(data.market)}</p>
    <h2 class="font-head text-5xl leading-none">${getCropName(t, item.crop)}</h2>
    ${renderChips(getCropOptions(data.items, t), item.crop, 'crop')}
    ${renderChips(months, i, 'month')}
    <section class="rise grid gap-4 rounded-3xl border border-line bg-card p-6">
      <div>
        <p class="text-xs text-soft">${t.expected} · ${getMonth(f.month, lang)}</p>
        <p class="font-head text-6xl leading-tight">${f.price}</p>
        <p class="text-sm text-soft">${esc(data.unit)} · ${vs >= 0 ? '+' : ''}${vs}% ${t.vs}</p>
      </div>
      <div class="relative h-3.5 rounded-full bg-ink/10" role="img" aria-label="${t.range}: ${f.low}–${f.high}">
        <div class="absolute inset-y-0 left-0 rounded-full bg-gold/30" style="width:${pos}%"></div>
        <div class="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" style="left:${pos}%"></div>
      </div>
      <p class="flex justify-between text-sm text-soft"><span>${t.low} ${f.low}</span><span>${t.high} ${f.high}</span></p>
    </section>
    <p class="text-sm leading-relaxed text-soft">${t.plan} · ${t.asof}: ${esc(data.as_of)}</p>`;
}
