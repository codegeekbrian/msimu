import { sum, esc } from '../utils/format.util.js';
import { renderNote } from './note.ui.js';
import { getSacks, SACK_KSH, MAX_SACKS } from './field-extras.ui.js';

const WORDS = {
  en: {
    diary: 'Farm diary', planted: 'Planted', cost: 'Spent', sold: 'Sold', note: 'What and how much', ksh: 'KSh', save: 'Save', del: 'Delete', empty: 'Nothing yet',
    spent: 'Spent', earned: 'Earned', left: 'Balance', local: 'Saved on this phone only.',
    game: 'Shamba game', intro: 'A real past season, hidden. Choose your maize acres.', acres: 'Acres', yield: 'Yield per acre (kg)', costs: 'Costs per acre (KSh)',
    plant: 'Plant', again: 'New season', profit: 'Profit', loss: 'Loss', was: 'It was', move: 'price moved', rain: 'rain while growing',
    odds: 'Past seasons that would have lost money', need: 'Add yield and costs first.', basis: 'Today\u2019s maize price, moved as that season moved. Your yield is assumed unchanged.',
    long: 'long rains', short: 'short rains', replay: 'Replay a season', sown: 'Plant', reaped: 'Harvest', sack: 'sack', most: 'showing at most', guess: 'Guess', hidden: 'Hidden season', green: 'greenness', diesel: 'diesel, year', noData: 'Season data could not be loaded.',
  },
  sw: {
    diary: 'Shajara ya shamba', planted: 'Nilipanda', cost: 'Nilitumia', sold: 'Niliuza', note: 'Nini na kiasi', ksh: 'KSh', save: 'Hifadhi', del: 'Futa', empty: 'Bado hakuna',
    spent: 'Matumizi', earned: 'Mapato', left: 'Salio', local: 'Imehifadhiwa kwenye simu hii tu.',
    game: 'Mchezo wa shamba', intro: 'Msimu halisi wa zamani, umefichwa. Chagua ekari za mahindi.', acres: 'Ekari', yield: 'Mavuno kwa ekari (kg)', costs: 'Gharama kwa ekari (KSh)',
    plant: 'Panda', again: 'Msimu mpya', profit: 'Faida', loss: 'Hasara', was: 'Ulikuwa', move: 'bei ilibadilika', rain: 'mvua wakati wa kukua',
    odds: 'Misimu ya zamani ambayo ingeleta hasara', need: 'Weka mavuno na gharama kwanza.', basis: 'Bei ya mahindi ya leo, ikibadilika kama msimu huo. Mavuno yako yamechukuliwa hayabadiliki.',
    long: 'mvua ndefu', short: 'mvua fupi', replay: 'Rudia msimu', sown: 'Panda', reaped: 'Vuna', sack: 'gunia', most: 'mwisho', guess: 'Bashiri', hidden: 'Msimu uliofichwa', green: 'ukijani', diesel: 'dizeli, mwaka', noData: 'Data ya misimu haikupatikana.',
  },
};
const KINDS = ['planted', 'cost', 'sold'];
const CARD = 'pane grid gap-3 rounded-3xl p-4';
const INPUT = 'pane min-h-11 min-w-0 rounded-xl px-3';
const BUTTON = 'min-h-11 rounded-xl bg-gold px-4 font-medium text-card';
const money = v => `${v < 0 ? '-' : ''}KSh ${Math.round(Math.abs(v)).toLocaleString('en-KE')}`;

export const getTotals = records => {
  const total = kinds => sum(records.filter(r => kinds.includes(r.kind)).map(r => Number(r.amount) || 0));
  const spent = total(['planted', 'cost']);
  const earned = total(['sold']);
  return { spent, earned, left: earned - spent };
};

function renderDiary(w, records, draft = {}) {
  const totals = getTotals(records);
  const rows = records
    .map(
      (r, i) => `<li class="flex items-center justify-between gap-2"><span><b>${w[r.kind] || ''}</b> ${money(Number(r.amount) || 0)}<br><span class="text-xs text-soft">${esc(r.date || '')} ${esc(r.note || '')}</span></span>
      <button type="button" data-act="unrecord" data-id="${i}" class="min-h-11 px-3 text-sm text-soft">${w.del}</button></li>`,
    )
    .join('');
  return `<section class="${CARD}"><h2 class="font-head text-2xl">${w.diary}</h2>
    <form class="grid grid-cols-2 gap-2"><select name="kind" class="${INPUT} col-span-2">${KINDS.map(k => `<option value="${k}" ${draft.kind === k ? 'selected' : ''}>${w[k]}</option>`).join('')}</select>
      <input name="date" type="date" required value="${esc(draft.date || '')}" class="${INPUT}"><input name="amount" value="${esc(draft.amount || '')}" type="number" min="0" inputmode="numeric" placeholder="${w.ksh}" aria-label="${w.ksh}" class="${INPUT}">
      <input name="note" value="${esc(draft.note || '')}" maxlength="80" placeholder="${w.note}" aria-label="${w.note}" class="${INPUT} col-span-2"><button class="${BUTTON} col-span-2">${w.save}</button></form>
    <p class="text-sm">${Object.entries(totals).map(([k, v]) => `${w[k]} <b>${money(v)}</b>`).join(' &middot; ')}</p>
    <ul class="grid gap-2">${rows || `<li class="text-soft">${w.empty}</li>`}</ul><p class="text-xs text-soft">${w.local}</p></section>`;
}

export const playSeason = (change, price, kg, cost, acres) => acres * (kg * price * (1 + change / 100) - cost);

function renderBars(seasons, at) {
  const top = Math.max(...seasons.map(x => Math.abs(x.harvest_change_pct)), 1);
  return `<div class="scroll-row items-center" data-end>${seasons
    .map((x, i) => {
      const size = Math.max(0.25, (Math.abs(x.harvest_change_pct) / top) * 3).toFixed(2);
      const rose = x.harvest_change_pct >= 0;
      return `<button type="button" data-act="replay" data-id="${i}" aria-pressed="${i === at}" aria-label="${x.year} ${x.season}" class="grid h-32 w-8 grid-rows-[3rem_3rem_auto] justify-items-center rounded-xl text-[0.625rem] ${i === at ? 'bg-gold/25' : ''}">
        <span class="self-end w-3 rounded-t-full ${rose ? 'bg-up' : ''}" style="height:${rose ? size : 0}rem"></span><span class="w-3 rounded-b-full ${rose ? '' : 'bg-down'}" style="height:${rose ? 0 : size}rem"></span><span>'${String(x.year).slice(2)}</span></button>`;
    })
    .join('')}</div>`;
}

function renderGame(w, state) {
  const seasons = (state.seasons || []).filter(s => s.harvest_change_pct != null);
  const price = Number(state.prices?.items.find(p => p.crop === 'maize')?.price);
  if (!seasons.length || !price) return renderNote(w.noData);
  const guess = state.simTab === 'guess';
  const { at: secret = 0, played = false } = state.game || {};
  const at = guess ? secret % seasons.length : (seasons[state.replay] ? Number(state.replay) : seasons.length - 1);
  const season = seasons[at];
  const hidden = guess && !played;
  const acres = Number(state.gameAcres) > 0 ? Number(state.gameAcres) : 1;
  const kg = state.yields.maize;
  const cost = state.costs.maize;
  const ready = kg > 0 && cost != null;
  const rain = hidden ? 100 : (season.rain_during_pct ?? 100);
  const green = hidden ? 100 : (season.green_during_pct ?? 100);
  const input = (attr, label, value) => `<label class="grid content-end gap-1 text-xs">${label}<input ${attr} type="number" min="0" inputmode="numeric" value="${value ?? ''}" class="${INPUT}"></label>`;
  const fact = (label, value) => `<div class="grid justify-items-center rounded-2xl border border-line bg-card/70 p-2 text-center"><span class="text-xs text-soft">${label}</span><b class="font-head text-lg">${value}</b></div>`;
  const pct = v => (v == null ? '-' : `${Math.round(v)}%`);
  const sacks = ready && !hidden ? getSacks(playSeason(season.harvest_change_pct, price, kg, cost, acres)) : 0;
  let money_ = `<p class="text-sm text-soft">${w.need}</p>`;
  if (ready && !hidden) {
    const profit = playSeason(season.harvest_change_pct, price, kg, cost, acres);
    const lost = seasons.filter(s => playSeason(s.harvest_change_pct, price, kg, cost, acres) < 0).length;
    money_ = `<p class="font-head text-2xl">${profit < 0 ? w.loss : w.profit}: ${money(profit)}</p><p class="text-sm">${w.odds}: <b>${lost}/${seasons.length}</b></p>`;
  } else if (ready) money_ = '';
  const tab = (id, label) => `<button type="button" data-act="simtab" data-id="${id}" aria-pressed="${(id === 'guess') === guess}">${label}</button>`;
  return `<div class="segmented">${tab('replay', w.replay)}${tab('guess', w.guess)}</div>
    <div data-field data-season="${at}" data-rain="${(rain / 100) * 15}" data-vigour="${green / 100}" data-cloud="${Math.min(rain / 200, 1)}" data-sacks="${sacks}" data-key="${at}-${hidden}-${state.lapse || 0}" data-hold="${hidden ? 0.12 : ''}" class="relative h-[34svh] min-h-56 w-full touch-pan-y overflow-hidden rounded-[2rem]"></div>
    ${hidden ? '' : `<div class="flex items-center gap-2 text-xs"><button type="button" data-act="regrow" data-id="go" aria-label="${w.again}" class="min-h-11 px-2">&#9654;</button><span>${w.sown}</span><input data-lapse type="range" min="0" max="100" aria-label="${w.sown} - ${w.reaped}" class="min-h-11 min-w-0 flex-1 accent-gold"><span>${w.reaped}</span></div>
    ${sacks > 0 ? `<p class="text-center text-xs text-soft">1 ${w.sack} = ${money(SACK_KSH)}${sacks === MAX_SACKS ? ` (${w.most} ${MAX_SACKS})` : ''}</p>` : ''}`}
    <section class="${CARD}"><h2 class="font-head text-2xl">${hidden ? w.hidden : `${season.year} ${w[season.season.split(' ')[0]]}`}</h2>
    <div class="grid grid-cols-2 gap-2">${fact(w.move, hidden ? '?' : pct(season.harvest_change_pct))}${fact(w.rain, hidden ? '?' : pct(season.rain_during_pct))}${fact(w.green, hidden ? '?' : pct(season.green_during_pct))}${fact(w.diesel, hidden ? '?' : pct(season.diesel_12m_pct))}</div>
    <div class="grid grid-cols-2 gap-2">${input('data-set="gameAcres" name="gameAcres"', w.acres, acres)}${input('data-yield="maize" name="yield"', w.yield, kg)}${input('data-cost="maize" name="cost"', w.costs, cost)}
    ${guess ? `<div class="grid content-end gap-1"><button type="button" data-act="play" data-id="go" class="${BUTTON}">${w.plant}</button><button type="button" data-act="deal" data-id="new" class="min-h-11">${w.again}</button></div>` : ''}</div>
    ${money_}${guess ? '' : renderBars(seasons, at)}<p class="text-xs text-soft">${w.basis}</p></section>`;
}

// The one diary, shown here and under Farm > Records.
export const renderRecords = ({ lang, state }) => renderDiary(WORDS[lang], state.records, state.draft);

export const renderShamba = ({ lang, state }) => renderGame(WORDS[lang], state);
