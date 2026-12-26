import { EXTRA_WORDS } from '../data/extra.data.js';
import { PLANT_MONTHS, DAYS_TO_HARVEST, GOOD_RAIN_MM, FARM_WORDS } from '../data/farm.data.js';
import { esc, sum, getCropName } from '../utils/format.util.js';
import { renderNote } from '../components/note.ui.js';

const CARD = 'pane grid content-start gap-3 rounded-3xl p-5';
const INPUT = 'min-h-11 min-w-0 rounded-xl border border-ink/25 bg-card px-3';
const card = (title, body) => `<section class="${CARD}"><h3 class="font-head text-xl">${title}</h3>${body}</section>`;

export const isPlantingRain = data => !!data?.live && sum(data.items.map(d => d.rain)) >= GOOD_RAIN_MM;
import { getEarnings } from '../utils/earnings.util.js';

export function getNextPlanting(now, days) {
  const year = now.getFullYear();
  const month = PLANT_MONTHS.find(m => m >= now.getMonth() + 1);
  const plant = new Date(month ? year : year + 1, (month || PLANT_MONTHS[0]) - 1, 1);
  return { plant, harvest: new Date(plant.getTime() + days * 864e5) };
}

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
    if (!state.prices) return renderNote(EXTRA_WORDS[state.lang].noPrices);
    const list = getEarnings(state.acres, state.yields, state.prices);
    const money = v => 'KSh ' + Math.round(v).toLocaleString('en-KE');
    const per = 'kg';
    return card(
      w.earnings,
      list
        .map(
          r => `<label class="flex items-center gap-3"><span class="flex-1">${getCropName(t, r.crop)}<br><b class="text-gold">${money(r.value)}</b></span>
      <input type="number" min="0" inputmode="numeric" data-yield="${r.crop}" value="${state.yields[r.crop] || ''}" placeholder="${per}" aria-label="${w.yield} (${per}) ${getCropName(t, r.crop)}" class="w-24 ${INPUT}"></label>`,
        )
        .join('') +
        `<p><b>${w.total}: ${money(sum(list.map(r => r.value)))}</b></p><p class="text-xs text-soft">${w.yield} (${per}). ${EXTRA_WORDS[state.lang].atToday}</p>`,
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
