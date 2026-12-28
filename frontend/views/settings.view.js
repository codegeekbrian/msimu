import { PLACES } from '../data/places.data.js';
import { HOME_WIDGETS, LANGS } from '../config/app.config.js';
import { EXTRA_WORDS, SIZES, THEMES } from '../data/extra.data.js';
import { FARM_WORDS } from '../data/farm.data.js';

const SOILS = [['unsure', 'Not sure', 'Sijui'], ['sandy', 'Sandy', 'Mchanga'], ['loam', 'Loam', 'Tifutifu'], ['clay', 'Clay', 'Mfinyanzi']];
const WATERS = [['rain', 'Rain only', 'Mvua tu'], ['irrigate', 'I can irrigate', 'Naweza kumwagilia']];

export function renderSettings({ t, state }) {
  const w = FARM_WORDS[state.lang],
    x = EXTRA_WORDS[state.lang];
  const card = (title, body) =>
    `<section class="pane grid content-start gap-3 rounded-3xl p-5"><h3 class="font-head text-xl">${title}</h3>${body}</section>`;
  const pick = (label, act, options, current) =>
    `<div class="grid gap-1.5"><span class="text-xs text-soft">${label}</span><div class="segmented">${options
      .map(([id, text]) => `<button type="button" data-act="${act}" data-id="${id}" aria-pressed="${id === current}">${text}</button>`)
      .join('')}</div></div>`;
  const toggle = (attr, id, on, label, movable = true) => `<div class="flex items-center gap-2 border-t border-line pt-2">
    <label class="flex min-h-11 flex-1 items-center justify-between gap-3">${label}<input type="checkbox" role="switch" class="switch" data-${attr}="${id}" ${on ? 'checked' : ''}></label>
    ${movable ? `<button type="button" data-act="up" data-id="${id}" aria-label="${label} &uarr;" class="size-11 text-soft">&uarr;</button>` : ''}</div>`;
  const places = `<label class="grid gap-1.5"><span class="text-xs text-soft">${t.place}</span><select data-set="place" class="min-h-11 rounded-full border border-line bg-card px-4">${Object.entries(
    PLACES,
  )
    .map(([id, p]) => `<option value="${id}" ${id === state.place ? 'selected' : ''}>${p.name}</option>`)
    .join('')}</select></label>`;
  const widgets = [...new Set([...state.widgets, ...HOME_WIDGETS])]
    .map(id => toggle('widget', id, state.widgets.includes(id), t.widgets[id]))
    .join('');
  const sections =
    [...state.order, 'sky3d'].map(id => toggle('section', id, !state.hidden.includes(id), w[id], id !== 'sky3d')).join('') +
    toggle('section', 'mapweather', !state.hidden.includes('mapweather'), x.mapWeather, false);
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
    ${card(t.homeShows, widgets)}
    ${card(w.show, sections)}
    <section class="wide grid"><button type="button" data-act="reset" data-id="go" class="min-h-11 rounded-full border border-line px-5 text-down">${state.confirmReset ? t.resetSure : t.reset}</button></section>`;
}
