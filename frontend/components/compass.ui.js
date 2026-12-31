import { renderNote } from './note.ui.js';
import { esc, getCropName } from '../utils/format.util.js';

// A pickup: diesel only, there and back. No driver, hire or market fees.
export const KM_PER_LITRE = 8;
export const DEFAULT_LOAD = 1000;
const WORDS = {
  en: {
    title: 'Soko compass', crop: 'Crop', load: 'Load (kg)', net: 'after diesel', km: 'km', far: 'Diesel at', none: 'No market prices yet.', meru: 'The compass covers Meru towns only for now.',
    note: 'Diesel only, 8 km per litre, both ways. Hire, driver and market fees are not counted. Check the price date.',
    range: 'Likely in 4 weeks',
  },
  sw: {
    title: 'Dira ya soko', crop: 'Zao', load: 'Mzigo (kg)', net: 'baada ya dizeli', km: 'km', far: 'Dizeli', none: 'Hakuna bei za soko bado.', meru: 'Dira inahusu miji ya Meru tu kwa sasa.',
    note: 'Dizeli tu, km 8 kwa lita, kwenda na kurudi. Kukodi, dereva na ada za soko hazijahesabiwa. Angalia tarehe ya bei.',
    range: 'Huenda wiki 4 zijazo',
  },
};

export function rankMarkets(data, crop, town, load = DEFAULT_LOAD) {
  return Object.entries(data.markets)
    .filter(([, m]) => m.prices[crop] && Number.isFinite(m.km[town]))
    .map(([name, m]) => {
      const haul = (2 * m.km[town] * data.diesel) / KM_PER_LITRE / load;
      return { name, km: m.km[town], ...m.prices[crop], net: m.prices[crop].price - haul };
    })
    .sort((a, b) => b.net - a.net);
}

export function renderCompass({ t, lang, state }) {
  const w = WORDS[lang];
  if (!state.markets) return renderNote(w.none);
  const crops = [...new Set(Object.values(state.markets.markets).flatMap(m => Object.keys(m.prices)))];
  const crop = crops.includes(state.crop) ? state.crop : crops[0];
  const load = Number(state.load) > 0 ? Number(state.load) : DEFAULT_LOAD;
  const list = rankMarkets(state.markets, crop, state.place, load);
  if (!list.length) return renderNote(w.meru);
  const top = Math.max(...list.map(r => r.net), 1);
  const range = state.scores?.range_4_weeks?.[crop];
  const rows = list
    .map(
      r => `<li class="grid gap-1"><span class="flex justify-between gap-2"><b>${esc(r.name)}</b><b>KSh ${r.net.toFixed(1)}/kg</b></span>
      <progress class="h-2 w-full accent-gold" max="${top}" value="${Math.max(0, r.net)}"></progress>
      <span class="text-xs text-soft">KSh ${r.price} &middot; ${r.km} ${w.km} &middot; ${r.date}</span></li>`,
    )
    .join('');
  return `<section class="pane grid gap-3 rounded-3xl p-4"><h2 class="font-head text-2xl">${w.title}</h2>
    <div class="grid grid-cols-2 gap-2"><label class="grid gap-1 text-sm">${w.crop}<select data-set="crop" name="crop" class="pane min-h-11 rounded-xl px-3">${crops.map(c => `<option value="${c}" ${c === crop ? 'selected' : ''}>${getCropName(t, c)}</option>`).join('')}</select></label>
    <label class="grid gap-1 text-sm">${w.load}<input data-set="load" name="load" type="number" min="1" inputmode="numeric" value="${load}" class="pane min-h-11 min-w-0 rounded-xl px-3"></label></div>
    ${range ? `<p class="text-sm">${w.range}: <b>KSh ${range.low}-${range.high}/kg</b></p>` : ''}
    <p class="text-xs text-soft">${w.net}. ${w.far} KSh ${state.markets.diesel} (${state.markets.diesel_month})</p>
    <ul class="grid gap-3">${rows}</ul><p class="text-xs text-soft">${w.note} &copy; OpenStreetMap</p></section>`;
}
