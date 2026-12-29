import { renderNote } from './note.ui.js';

const WORDS = {
  en: {
    now: 'You are here', long: 'long rains', short: 'short rains', title: 'Time Machine (maize)', rain: 'Rain before planting',
    green: 'Greenness before planting', diesel: 'Diesel over the year', change: 'Price, planting to harvest', meru: 'Meru price at planting',
    open: 'No harvest price yet', none: 'Past seasons could not be loaded.', note: 'This is what happened, not a forecast.',
    months: 'J F M A M J J A S O N D',
    compass: 'Soko compass', shamba: 'Game & diary', scores: 'Scoreboard',
  },
  sw: {
    now: 'Uko hapa', long: 'mvua ndefu', short: 'mvua fupi', title: 'Mashine ya Wakati (mahindi)', rain: 'Mvua kabla ya kupanda',
    green: 'Ukijani kabla ya kupanda', diesel: 'Dizeli kwa mwaka', change: 'Bei, kupanda hadi kuvuna', meru: 'Bei ya Meru wakati wa kupanda',
    open: 'Bei ya mavuno bado', none: 'Misimu ya zamani haikupatikana.', note: 'Hivi ndivyo ilivyokuwa, si utabiri.',
    months: 'J F M A M J J A S O N D',
    compass: 'Dira ya soko', shamba: 'Mchezo na shajara', scores: 'Ubao wa alama',
  },
};
const FACTS = [
  ['rain', 'rain_before_pct', v => `${Math.round(v)}%`],
  ['green', 'green_before_pct', v => `${Math.round(v)}%`],
  ['diesel', 'diesel_12m_pct', v => `${v > 0 ? '+' : ''}${Math.round(v)}%`],
  ['meru', 'meru_price_at_planting', v => `KSh ${Math.round(v)}/kg`],
  ['change', 'harvest_change_pct', v => `${v > 0 ? '+' : ''}${Math.round(v)}%`],
];

const getName = (s, w) => `${s.year} ${w[s.season.split(' ')[0]]}`;

function renderMachine(w, seasons, chosen) {
  if (!seasons?.length) return renderNote(w.none);
  const index = seasons[chosen] ? Number(chosen) : seasons.length - 1;
  const s = seasons[index];
  const options = seasons.map((x, i) => `<option value="${i}" ${i === index ? 'selected' : ''}>${getName(x, w)}</option>`).reverse().join('');
  const facts = FACTS.map(([word, key, show]) => {
    const value = s[key] == null ? (key === 'harvest_change_pct' ? w.open : '–') : show(s[key]);
    return `<li class="flex justify-between gap-2"><span class="text-soft">${w[word]}</span><b>${value}</b></li>`;
  }).join('');
  return `<section class="pane grid gap-2 rounded-3xl p-4"><h3 class="font-head text-xl">${w.title}</h3>
    <select data-set="season" name="season" aria-label="${w.title}" class="pane min-h-11 rounded-xl px-3">${options}</select>
    <ul class="grid gap-2 text-sm">${facts}</ul><p class="text-xs text-soft">${w.note}</p></section>`;
}

export const renderPast = ({ lang, state }) => renderMachine(WORDS[lang], state.seasons, state.season);
