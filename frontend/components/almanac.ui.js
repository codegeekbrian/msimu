import { renderNote } from './note.ui.js';

// Meru seasons by month (1-12). Short rains harvest in the new year.
const ARCS = [
  { season: 'long', months: [3, 4, 5, 6, 7, 8, 9], color: 'var(--color-gold)' },
  { season: 'short', months: [10, 11, 12, 1, 2, 3], color: 'var(--color-soft)' },
];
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

const point = (month, r) => {
  const a = ((month - 1) / 12) * 2 * Math.PI - Math.PI / 2;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)].map(n => n.toFixed(1)).join(' ');
};

function renderWheel(w, today) {
  const month = today.getMonth() + 1;
  const arcs = ARCS.map((a, i) => {
    const r = 72 - i * 11;
    const large = a.months.length > 6 ? 1 : 0;
    return `<path d="M${point(a.months[0], r)}A${r} ${r} 0 ${large} 1 ${point(a.months[0] + a.months.length - 1, r)}" fill="none" stroke="${a.color}" stroke-width="7" stroke-linecap="round"/>`;
  }).join('');
  const letters = w.months
    .split(' ')
    .map((m, i) => `<text x="${point(i + 1, 88).split(' ')[0]}" y="${point(i + 1, 88).split(' ')[1]}" text-anchor="middle" dominant-baseline="middle" font-size="10" fill="currentColor">${m}</text>`)
    .join('');
  const [x, y] = point(month + (today.getDate() - 1) / 31, 66).split(' ');
  const here = ARCS.filter(a => a.months.includes(month)).map(a => w[a.season]).join(' · ');
  return `<figure class="pane grid justify-items-center gap-2 rounded-3xl p-4">
    <svg viewBox="0 0 200 200" class="w-full max-w-xs" role="img" aria-label="${w.now}: ${here}">${arcs}${letters}
      <line x1="100" y1="100" x2="${x}" y2="${y}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="100" cy="100" r="4" fill="currentColor"/></svg>
    <figcaption class="text-center text-sm">${w.now}: <b>${here}</b></figcaption></figure>`;
}

const renderDoors = w =>
  `<nav class="grid grid-cols-3 gap-2">${['compass', 'shamba', 'scores'].map(id => `<a href="#/${id}" class="pane grid min-h-16 place-items-center rounded-2xl p-2 text-center text-sm font-medium">${w[id]}</a>`).join('')}</nav>`;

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

export const renderAlmanac = ({ lang, state }, today = new Date()) =>
  renderWheel(WORDS[lang], today) + renderDoors(WORDS[lang]) + renderMachine(WORDS[lang], state.seasons, state.season);
