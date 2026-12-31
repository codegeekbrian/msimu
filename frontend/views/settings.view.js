import { PLACES } from '../data/places.data.js';
import { LANGS } from '../config/app.config.js';
import { EXTRA_WORDS, SIZES, THEMES } from '../data/extra.data.js';

const SOILS = [['unsure', 'Not sure', 'Sijui'], ['sandy', 'Sandy', 'Mchanga'], ['loam', 'Loam', 'Tifutifu'], ['clay', 'Clay', 'Mfinyanzi']];
const WATERS = [['rain', 'Rain only', 'Mvua tu'], ['irrigate', 'I can irrigate', 'Naweza kumwagilia']];

export function renderSettings({ t, state }) {
  const x = EXTRA_WORDS[state.lang];
  const card = (title, body) =>
    `<section class="pane grid content-start gap-3 rounded-3xl p-5"><h3 class="font-head text-xl">${title}</h3>${body}</section>`;
  const pick = (label, act, options, current) =>
    `<div class="grid gap-1.5"><span class="text-xs text-soft">${label}</span><div class="segmented">${options
      .map(([id, text]) => `<button type="button" data-act="${act}" data-id="${id}" aria-pressed="${id === current}">${text}</button>`)
      .join('')}</div></div>`;
  const places = `<label class="grid gap-1.5"><span class="text-xs text-soft">${t.place}</span><select data-set="place" class="min-h-11 rounded-full border border-line bg-card px-4">${Object.entries(
    PLACES,
  )
    .sort(([, a], [, b]) => a.county.localeCompare(b.county) || a.name.localeCompare(b.name))
    .map(([id, p]) => `<option value="${id}" ${id === state.place ? 'selected' : ''}>${p.county === p.name ? p.name : `${p.county}: ${p.name}`}</option>`)
    .join('')}</select></label>
    <button type="button" data-act="locate" data-id="go" class="min-h-11 rounded-full border border-line px-5">${state.lang === 'sw' ? 'Tumia mahali nilipo' : 'Use my location'}</button>
    ${state.locateError ? `<p class="text-sm text-down">${state.lang === 'sw' ? 'Mahali hapakupatikana. Chagua mji.' : 'Location not found. Pick a town.'}</p>` : ''}`;
  return `<h2 class="wide font-head text-3xl">${t.menu.settings}</h2>
    ${card(
      x.look,
      pick(
        x.theme,
        'theme',
        THEMES.map(id => [id, x[id]]),
        state.theme,
      ) +
        pick(
          x.size,
          'size',
          SIZES.map(id => [id, x[id]]),
          state.size,
        ) +
        pick(
          t.language,
          'lang',
          LANGS.map(l => [l.id, l.label]),
          state.lang,
        ),
    )}
    ${card(x.weather, places)}
    ${card(
      state.lang === 'sw' ? 'Shamba' : 'Farm',
      pick(state.lang === 'sw' ? 'Udongo' : 'Soil', 'soil', SOILS.map(([id, ...n]) => [id, n[state.lang === 'sw' ? 1 : 0]]), state.soil) +
        pick(state.lang === 'sw' ? 'Maji' : 'Water', 'water', WATERS.map(([id, ...n]) => [id, n[state.lang === 'sw' ? 1 : 0]]), state.water),
    )}
    <section class="wide grid"><button type="button" data-act="reset" data-id="go" class="min-h-11 rounded-full border border-line px-5 text-down">${state.confirmReset ? t.resetSure : t.reset}</button></section>`;
}
