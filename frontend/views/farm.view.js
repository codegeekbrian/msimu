import { EXTRA_WORDS } from '../data/extra.data.js';
import { DAYS_TO_HARVEST, GOOD_RAIN_MM, FARM_WORDS } from '../data/farm.data.js';
import { esc, sum, getCropName } from '../utils/format.util.js';
import { renderNote } from '../components/note.ui.js';

const CARD = 'pane grid content-start gap-3 rounded-3xl p-5';
const INPUT = 'min-h-11 min-w-0 rounded-xl border border-ink/25 bg-card px-3';
const card = (title, body) => `<section class="${CARD}"><h3 class="font-head text-xl">${title}</h3>${body}</section>`;

export const isPlantingRain = data => !!data?.live && sum(data.items.map(d => d.rain)) >= GOOD_RAIN_MM;
import { getProfit, getNextPlanting } from '../utils/earnings.util.js';

export function renderFarm({ t, lang, state }, only) {
  const w = FARM_WORDS[lang];
  const show = id => !state.hidden.includes(id);
  const month = d => d.toLocaleDateString(lang === 'sw' ? 'sw-KE' : 'en-KE', { month: 'short', year: 'numeric' });
  const calendar = () =>
    card(
      w.calendar,
      Object.keys(state.acres)
        .filter(c => DAYS_TO_HARVEST[c])
        .map(c => {
          const d = getNextPlanting(new Date(), DAYS_TO_HARVEST[c]);
          return `<p><b>${getCropName(t, c)}</b><br><span class="text-sm text-soft">${w.plant} ${month(d.plant)} &middot; ${w.harvest} ${month(d.harvest)}</span></p>`;
        })
        .join('') + `<p class="text-xs text-soft">${w.guide}</p>`,
    );
  const earnings = () => {
    if (!state.prices) return renderNote(EXTRA_WORDS[lang].noPrices);
    const list = getProfit({ ...state, forecasts: state.sets?.forecasts?.data, days: DAYS_TO_HARVEST, now: new Date() });
    const money = v => (v === null ? '?' : (v < 0 ? '-' : '') + 'KSh ' + Math.round(Math.abs(v)).toLocaleString('en-KE'));
    const known = list.filter(r => r.profit !== null);
    const best = known.length > 1 && Math.max(...known.map(r => r.profit));
    const field = (kind, crop, value, label) =>
      `<label class="grid gap-1 text-xs text-soft">${label}<input type="number" min="0" inputmode="numeric" name="${kind}-${crop}" data-${kind}="${crop}" value="${value ?? ''}" class="w-full ${INPUT} text-base text-ink"></label>`;
    const row = r => `<div class="grid gap-2 border-t border-line pt-3">
      <p class="flex items-baseline gap-2"><b class="flex-1">${getCropName(t, r.crop)}</b>${r.profit === best ? `<small class="text-gold">${w.best}</small>` : ''}
      <b class="${r.profit < 0 ? 'text-down' : 'text-gold'}">${r.profit === null ? w.missing : `${r.profit < 0 ? w.loss : w.profit} ${money(r.profit)}`}</b></p>
      <p class="text-xs text-soft">${r.price ? `KSh ${r.price}/kg, ${w[r.source]}` : w.none} &middot; ${w.sales} ${money(r.earnings)} &middot; ${w.costs} ${money(r.cost)}</p>
      <div class="grid grid-cols-2 gap-2">${field('yield', r.crop, state.yields[r.crop] || '', w.yield)}${field('cost', r.crop, state.costs[r.crop], w.cost)}</div></div>`;
    return card(
      w.earnings,
      list.map(row).join('') +
        (known.length ? `<p><b>${w.total}: ${money(sum(known.map(r => r.profit)))}</b> <small class="text-soft">${known.length}/${list.length}</small></p>` : '') +
        `<p class="text-xs text-soft">${w.estimate}</p>`,
    );
  };
  const records = () =>
    card(
      w.records,
      `<form data-record class="grid grid-cols-2 gap-2">
      <select name="kind" class="${INPUT}"><option value="planted">${w.planted}</option><option value="sold">${w.sold}</option></select>
      <input type="date" name="date" required class="${INPUT}">
      <input name="note" required maxlength="80" placeholder="${w.note}" class="col-span-2 ${INPUT}">
      <button class="col-span-2 min-h-11 rounded-full bg-gold font-semibold text-ground">${w.save}</button></form>` +
        (state.records
          .map(
            (
              r,
              i,
            ) => `<div class="flex items-center gap-2"><span class="flex-1 text-sm"><b>${w[r.kind] || ''}</b> ${esc(r.date)}<br>${esc(r.note)}</span>
      <button type="button" data-act="unrecord" data-id="${i}" class="min-h-11 px-2 text-down">${t.remove}</button></div>`,
          )
          .join('') || `<p class="text-sm text-soft">${w.empty}</p>`),
    );
  const parts = { calendar, earnings, records };
  return state.order
    .filter(id => parts[id] && show(id) && (!only || id === only))
    .map(id => parts[id]())
    .join('');
}
