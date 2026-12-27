import { EXTRA_WORDS } from '../data/extra.data.js';
import { getProfit } from '../utils/earnings.util.js';
import { DAYS_TO_HARVEST } from '../data/farm.data.js';
import { sum } from '../utils/format.util.js';

export const SIM_RAIN = { real: null, dry: 0, normal: 8, heavy: 40 };

// A rehearsal: the person chooses the harvest and price change; no crop science is assumed.
export function renderWhatIf({ lang, state }) {
  const w = EXTRA_WORDS[lang];
  const sim = { simRain: 'real', simHarvest: 100, simPrice: 100, ...state };
  const base = sum(getProfit({ ...state, forecasts: state.sets?.forecasts?.data, days: DAYS_TO_HARVEST, now: new Date() }).map(r => r.earnings || 0));
  const value = base * (sim.simHarvest / 100) * (sim.simPrice / 100);
  const slider = (key, label) =>
    `<label class="grid gap-1 text-sm">${label}: ${sim[key]}%<input type="range" min="0" max="200" step="10" value="${sim[key]}" data-set="${key}" class="min-h-11 w-full"></label>`;
  return `<section class="pane wide mt-3 grid gap-3 rounded-3xl p-5"><h3 class="font-head text-xl">${w.whatIf} <small class="text-xs text-down">${w.practice}</small></h3>
    <div class="segmented">${Object.keys(SIM_RAIN)
      .map(id => `<button type="button" data-act="sim" data-id="${id}" aria-pressed="${id === sim.simRain}">${w.rains[id]}</button>`)
      .join('')}</div>
    ${slider('simHarvest', w.harvestLabel)}${slider('simPrice', w.priceLabel)}
    <p class="font-head text-2xl">${base ? 'KSh ' + Math.round(value).toLocaleString('en-KE') : `<a href="#/planner/earnings" class="text-sm underline">${w.addYield}</a>`}</p></section>`;
}
