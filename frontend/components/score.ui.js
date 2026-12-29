import { renderNote } from './note.ui.js';

const WORDS = {
  en: {
    title: 'Scoreboard', none: 'No scores yet.', model: 'Model', wins: 'Beats it', loses: 'Does not beat it', tests: 'tests', tested: 'Tested on', to: 'to',
    week: 'Price next week (% error, lower wins)', market: 'Best market next week (% right, higher wins)',
    range: 'Price range in 4 weeks (miss score, lower wins)', season: 'Season price from similar seasons (% error, lower wins)',
    'same price': 'Same price', "this week's best": 'This week\u2019s best', 'usual past swing': 'Usual past swing',
    inside: 'Real price fell inside the range', odd: 'Odd price entries left out before testing (3x from the month\u2019s usual)',
  },
  sw: {
    title: 'Ubao wa alama', none: 'Hakuna alama bado.', model: 'Modeli', wins: 'Inashinda', loses: 'Haishindi', tests: 'majaribio', tested: 'Imejaribiwa', to: 'hadi',
    week: 'Bei ya wiki ijayo (% kosa, ndogo ni bora)', market: 'Soko bora wiki ijayo (% sahihi, kubwa ni bora)',
    range: 'Kiwango cha bei wiki 4 (alama ya kosa, ndogo ni bora)', season: 'Bei ya msimu kutoka misimu inayofanana (% kosa, ndogo ni bora)',
    'same price': 'Bei ile ile', "this week's best": 'Bora ya wiki hii', 'usual past swing': 'Mabadiliko ya kawaida',
    inside: 'Bei halisi ilikuwa ndani ya kiwango', odd: 'Bei zisizo za kawaida ziliondolewa (mara 3 ya kawaida ya mwezi)',
  },
};

export function renderScore({ lang, state }) {
  const w = WORDS[lang];
  const s = state.scores;
  if (!s?.jobs) return renderNote(w.none);
  const rows = s.jobs
    .map(
      j => `<li class="pane grid gap-1 rounded-3xl p-4"><b>${w[j.job]}</b>
      <span class="text-sm">${w.model} <b>${j.model}</b> &middot; ${w[j.simple_name]} <b>${j.simple}</b></span>
      <span class="text-sm ${j.wins ? 'text-gold' : 'text-soft'}">${j.wins ? w.wins : w.loses} (${j.tests} ${w.tests})</span>
      ${j.inside == null ? '' : `<span class="text-xs text-soft">${w.inside}: ${j.inside}%</span>`}</li>`,
    )
    .join('');
  return `<h2 class="font-head text-2xl">${w.title}</h2><ul class="grid gap-3">${rows}</ul>
    <p class="text-xs text-soft">${w.tested} ${s.from} ${w.to} ${s.to}. ${w.odd}: ${s.odd.left_out}</p>`;
}
