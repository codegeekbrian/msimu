import { sum, esc } from '../utils/format.util.js';

const WORDS = {
  en: {
    diary: 'Farm diary', planted: 'Planted', cost: 'Spent', sold: 'Sold', note: 'What and how much', ksh: 'KSh', save: 'Save', del: 'Delete', empty: 'Nothing yet',
    spent: 'Spent', earned: 'Earned', left: 'Balance', local: 'Saved on this phone only.',
    game: 'Shamba game', intro: 'A real past season, hidden. Choose your maize acres.', acres: 'Acres', yield: 'Yield per acre (kg)', costs: 'Costs per acre (KSh)',
    plant: 'Plant', again: 'New season', profit: 'Profit', loss: 'Loss', was: 'It was', move: 'price moved', rain: 'rain while growing',
    odds: 'Past seasons that would have lost money', need: 'Add yield and costs first.', basis: 'Today\u2019s maize price, moved as that season moved. Your yield is assumed unchanged.',
    long: 'long rains', short: 'short rains',
  },
  sw: {
    diary: 'Shajara ya shamba', planted: 'Nilipanda', cost: 'Nilitumia', sold: 'Niliuza', note: 'Nini na kiasi', ksh: 'KSh', save: 'Hifadhi', del: 'Futa', empty: 'Bado hakuna',
    spent: 'Matumizi', earned: 'Mapato', left: 'Salio', local: 'Imehifadhiwa kwenye simu hii tu.',
    game: 'Mchezo wa shamba', intro: 'Msimu halisi wa zamani, umefichwa. Chagua ekari za mahindi.', acres: 'Ekari', yield: 'Mavuno kwa ekari (kg)', costs: 'Gharama kwa ekari (KSh)',
    plant: 'Panda', again: 'Msimu mpya', profit: 'Faida', loss: 'Hasara', was: 'Ulikuwa', move: 'bei ilibadilika', rain: 'mvua wakati wa kukua',
    odds: 'Misimu ya zamani ambayo ingeleta hasara', need: 'Weka mavuno na gharama kwanza.', basis: 'Bei ya mahindi ya leo, ikibadilika kama msimu huo. Mavuno yako yamechukuliwa hayabadiliki.',
    long: 'mvua ndefu', short: 'mvua fupi',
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
    <form class="grid gap-2"><select name="kind" class="${INPUT}">${KINDS.map(k => `<option value="${k}" ${draft.kind === k ? 'selected' : ''}>${w[k]}</option>`).join('')}</select>
      <input name="date" type="date" required value="${esc(draft.date || '')}" class="${INPUT}"><input name="amount" value="${esc(draft.amount || '')}" type="number" min="0" inputmode="numeric" placeholder="${w.ksh}" aria-label="${w.ksh}" class="${INPUT}">
      <input name="note" value="${esc(draft.note || '')}" maxlength="80" placeholder="${w.note}" aria-label="${w.note}" class="${INPUT}"><button class="${BUTTON}">${w.save}</button></form>
    <p class="text-sm">${Object.entries(totals).map(([k, v]) => `${w[k]} <b>${money(v)}</b>`).join(' &middot; ')}</p>
    <ul class="grid gap-2">${rows || `<li class="text-soft">${w.empty}</li>`}</ul><p class="text-xs text-soft">${w.local}</p></section>`;
}

export const playSeason = (change, price, kg, cost, acres) => acres * (kg * price * (1 + change / 100) - cost);

function renderGame(w, state) {
  const seasons = (state.seasons || []).filter(s => s.harvest_change_pct != null);
  const price = Number(state.prices?.items.find(p => p.crop === 'maize')?.price);
  if (!seasons.length || !price) return '';
  const { at = seasons.length - 1, played = false } = state.game || {};
  const season = seasons[at % seasons.length];
  const acres = Number(state.gameAcres) > 0 ? Number(state.gameAcres) : 1;
  const kg = state.yields.maize;
  const cost = state.costs.maize;
  const ready = kg > 0 && cost != null;
  const input = (attr, label, value) => `<label class="grid gap-1 text-sm">${label}<input ${attr} type="number" min="0" inputmode="numeric" value="${value ?? ''}" class="${INPUT}"></label>`;
  let result = ready ? '' : `<p class="text-sm text-soft">${w.need}</p>`;
  if (ready && played) {
    const profit = playSeason(season.harvest_change_pct, price, kg, cost, acres);
    const lost = seasons.filter(s => playSeason(s.harvest_change_pct, price, kg, cost, acres) < 0).length;
    result = `<p>${w.was} <b>${season.year} ${w[season.season.split(' ')[0]]}</b>: ${w.move} ${Math.round(season.harvest_change_pct)}%${season.rain_during_pct == null ? '' : `, ${w.rain} ${Math.round(season.rain_during_pct)}%`}</p>
      <p class="font-head text-2xl">${profit < 0 ? w.loss : w.profit}: ${money(profit)}</p>
      <p class="text-sm">${w.odds}: <b>${lost}/${seasons.length}</b></p>`;
  }
  return `<section class="${CARD}"><h2 class="font-head text-2xl">${w.game}</h2><p class="text-sm">${w.intro}</p>
    ${input('data-set="gameAcres" name="gameAcres"', w.acres, acres)}${input('data-yield="maize" name="yield"', w.yield, kg)}${input('data-cost="maize" name="cost"', w.costs, cost)}
    <div class="flex gap-2"><button type="button" data-act="play" data-id="go" class="${BUTTON}">${w.plant}</button><button type="button" data-act="deal" data-id="new" class="min-h-11 px-3">${w.again}</button></div>
    ${result}<p class="text-xs text-soft">${w.basis}</p></section>`;
}

// The one diary, shown here and under Farm > Records.
export const renderRecords = ({ lang, state }) => renderDiary(WORDS[lang], state.records, state.draft);

export const renderShamba = ({ lang, state }) => renderGame(WORDS[lang], state) + renderDiary(WORDS[lang], state.records, state.draft);
