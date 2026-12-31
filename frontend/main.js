import {
  DEFAULT_LANG,
  DEFAULT_ACRES,
  DEFAULT_MINE,
  DEFAULT_WIDGETS,
  HISTORY_RANGES,
  DEFAULT_LAND,
  MAX_LAND,
  DEFAULT_PLACE,
  DATA_URLS,
} from './config/app.config.js';
import { WORDS } from './data/words.data.js';
import { FEED_TABS, MENU } from './data/tabs.data.js';
import { bindGestures } from './utils/gesture.util.js';
import { loadAll, loadLiveWeather, fetchFirst } from './services/load.svc.js';
import { renderNote } from './components/note.ui.js';
import { renderShamba } from './components/shamba.ui.js';
import { renderMarket } from './views/market.view.js';
import { getSky } from './utils/sky.util.js';
import { getHeadlines } from './utils/price.util.js';
import { renderSvg } from './data/icons.data.js';
import { renderScore } from './components/score.ui.js';
import { renderTabBar } from './components/tab-bar.ui.js';
import { renderHome } from './views/home.view.js';
import { renderFeed } from './views/feed.view.js';
import { renderPlanner } from './views/planner.view.js';
import { renderSettings } from './views/settings.view.js';
import { renderAbout } from './views/about.view.js';
import { showField } from './components/field-3d.ui.js';
import { PLACES, HOME_COUNTY } from './data/places.data.js';
import { getNearest } from './utils/place.util.js';
import { loadSoil } from './services/soil.svc.js';
import { getFree, fitLand } from './utils/land.util.js';
import { getTheme } from './utils/theme.util.js';

import { isPlantingRain } from './views/farm.view.js';
import { FARM_WORDS } from './data/farm.data.js';
import { SIM_RAIN } from './components/what-if.ui.js';
import { addSkyHero } from './components/sky-hero.ui.js';
import { EXTRA_WORDS } from './data/extra.data.js';

import { PHOTOS } from './data/photos.data.js';

import { getMapRain } from './components/map-weather.ui.js';
import { moveUp } from './utils/list.util.js';

const $ = id => document.getElementById(id);
const FLAG_WORD = { load: 'bad', schema: 'bad', stale: 'stale', sample: 'sample' };
const VIEWS = {
  home: renderHome,
  market: renderMarket,
  feed: renderFeed,
  planner: renderPlanner,
  settings: renderSettings,
  about: renderAbout,
  shamba: renderShamba,
  scores: renderScore,
};
const MENU_LINK = 'flex min-h-11 items-center gap-3 rounded-xl px-3';
// Old links keep working.
const ALIAS = { almanac: '', forecast: 'market/prices', compass: 'market/sell', farm: 'planner/calendar' };

const getSavedLang = () => {
  try {
    return localStorage.getItem('lang');
  } catch {
    return null;
  }
};
const store = (key, value) => {
  try {
    localStorage.setItem(key, value);
    state.saveError = false;
  } catch {
    state.saveError = true;
  }
};

const getPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem('prefs')) || {};
  } catch {
    return {};
  }
};
const savePrefs = () =>
  store(
    'prefs',
    JSON.stringify({
      land: state.land,
      place: state.place,
      size: state.size,
      theme: state.theme,
      acres: state.acres,
      mine: state.mine,
      widgets: state.widgets,
      hidden: state.hidden,
      yields: state.yields,
      costs: state.costs,
      records: state.records,
      order: state.order,
      soil: state.soil,
      water: state.water,
      spot: state.spot,
      crop: state.crop,
      load: state.load,
      gameAcres: state.gameAcres,
    }),
  );
const toggle = (list, id) => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
const prefs = getPrefs();

const state = {
  lang: getSavedLang() || DEFAULT_LANG,
  route: 'home',
  sub: FEED_TABS[0],
  open: null,
  sort: 'change',
  filter: 'all',
  q: '',
  confirmReset: false,
  saveError: false,
  mine: prefs.mine || DEFAULT_MINE,
  widgets: prefs.widgets || DEFAULT_WIDGETS,
  range: HISTORY_RANGES[HISTORY_RANGES.length - 1],
  acres: prefs.acres || { ...DEFAULT_ACRES },
  day: 0,
  sets: {},
  hidden: prefs.hidden || [],
  yields: prefs.yields || {},
  costs: prefs.costs || {},
  records: prefs.records || [],
  order: prefs.order || ['calendar', 'earnings', 'records'],
  size: prefs.size || 'normal',
  theme: prefs.theme || 'auto',
  soil: prefs.soil || 'unsure',
  water: prefs.water || 'rain',
  crop: prefs.crop,
  load: prefs.load,
  gameAcres: prefs.gameAcres,
  draft: {},
  place: prefs.place in PLACES ? prefs.place : DEFAULT_PLACE,
  spot: prefs.spot, // the phone's own position, kept on the phone
};

// Soil is read at the phone's position when known, otherwise at the town.
async function refreshSoil() {
  const at = state.spot || PLACES[state.place];
  const soil = await loadSoil(at);
  if (at !== (state.spot || PLACES[state.place])) return;
  state.soilMap = soil;
  render();
}

// A new place must not keep showing the old place's weather or soil.
function applyPlace() {
  state.prices = getHeadlines(state.published, state.markets, state.place);
  state.sets.weather = readWeather();
  state.soilMap = null;
  refreshWeather();
  refreshSoil();
}

function locate() {
  const fail = () => {
    state.locateError = true;
    render();
  };
  if (!navigator.geolocation) return fail();
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const spot = { lat: Math.round(coords.latitude * 100) / 100, lon: Math.round(coords.longitude * 100) / 100 };
      const place = getNearest(spot.lat, spot.lon);
      if (!place) return fail();
      Object.assign(state, { place, spot, locateError: false });
      savePrefs();
      applyPlace();
      render();
    },
    fail,
    { timeout: 10000 },
  );
}

const ACTIONS = {
  locate,
  replay: id => {
    state.replay = id;
  },
  play: () => {
    state.game = { ...state.game, played: true };
  },
  deal: () => {
    state.game = { at: Math.floor(Math.random() * 1000), played: false };
  },
  add: id => {
    if (!state.acres[id] && getFree(state.acres, state.land)) state.acres[id] = 1;
  },
  sim: id => {
    state.simRain = id;
  },
  soil: id => {
    state.soil = id;
  },
  water: id => {
    state.water = id;
  },
  theme: id => {
    state.theme = id;
  },
  size: id => {
    state.size = id;
  },
  mode: () => {
    state.theme = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark';
  },
  regrow: () => {
    state.lapse = (state.lapse || 0) + 1;
  },
  simtab: id => {
    state.simTab = id;
  },
  tag: id => {
    state.tag = id;
  },
  month: id => {
    state.month = state.month === Number(id) ? 0 : Number(id);
  },
  day: id => {
    state.day = Number(id);
  },
  open: id => {
    if (state.route === 'home') {
      state.open = id;
      location.hash = '#/market/prices';
    } else state.open = state.open === id ? null : id;
  },
  unrecord: id => {
    state.records.splice(Number(id), 1);
  },
  up: id => {
    state.widgets = moveUp(state.widgets, id);
    state.order = moveUp(state.order, id);
  },
  star: id => {
    state.mine = toggle(state.mine, id);
  },
  remove: id => {
    delete state.acres[id];
  },
  lang: id => {
    if (id in WORDS) {
      state.lang = id;
      store('lang', id);
    }
  },
  reset: () => {
    if (state.confirmReset)
      Object.assign(state, {
        acres: { ...DEFAULT_ACRES },
        mine: [...DEFAULT_MINE],
        widgets: [...DEFAULT_WIDGETS],
        hidden: [],
        yields: {},
        costs: {},
        records: [],
        size: 'normal',
        theme: 'auto',
        order: ['calendar', 'earnings', 'records'],
      });
    state.confirmReset = !state.confirmReset;
  },
  acres: (id, el) => {
    state.acres[id] = Math.max(0, state.acres[id] + Math.min(Number(el.dataset.step), getFree(state.acres, state.land)));
  },
};

state.land = fitLand(prefs.land || DEFAULT_LAND, state.acres, MAX_LAND);

// Only a real reading for this place, from today and under an hour old, is ever shown.
const readWeather = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('sky'));
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' });
    if (saved.place === state.place && Date.now() - saved.data.fetched < 36e5 && saved.data.items[0].day === today)
      return { data: saved.data, flags: [] };
  } catch {
    /* nothing usable saved */
  }
  return { data: null, flags: [] };
};

function playEnter() {
  const el = document.documentElement;
  el.classList.remove('enter');
  void el.offsetWidth;
  el.classList.add('enter');
  setTimeout(() => el.classList.remove('enter'), 1600);
}

let retryTimer;
async function refreshWeather() {
  clearTimeout(retryTimer);
  const place = state.place;
  const live = await loadLiveWeather(PLACES[place]);
  if (place !== state.place) return;
  if (live) {
    live.data.fetched = Date.now();
    store('sky', JSON.stringify({ place, data: live.data }));
    state.sets.weather = live;
    render();
  } else if (state.sets.weather.data) {
    state.sets.weather = readWeather();
    render();
  }
  if (!live) retryTimer = setTimeout(refreshWeather, 20000);
}

function parseHash() {
  const path = location.hash.replace('#/', '').split('/');
  const [id, sub] = path[0] in ALIAS ? ALIAS[path[0]].split('/') : path;
  state.route = id in VIEWS ? id : 'home';
  state.sub = FEED_TABS.includes(sub) ? sub : FEED_TABS[0];
  state.tab = sub;
}

function applySearch() {
  const q = state.q.trim().toLowerCase();
  $('view')
    .querySelectorAll('[data-name]')
    .forEach(el => {
      el.hidden = q ? !el.dataset.name.includes(q) : el.dataset.idle === '1';
    });
}

function render() {
  const typing = $('view').contains(document.activeElement) ? document.activeElement.name : '';
  const scrolls = [...document.querySelectorAll('.scroll-row')].map(el => el.scrollLeft);
  const t = WORDS[state.lang];
  const flags = [...new Set(Object.values(state.sets).flatMap(s => s.flags))];
  document.documentElement.lang = state.lang;
  Object.assign(document.documentElement.dataset, getTheme(new Date(), state.sets.weather?.data));
  const root = document.documentElement.dataset;
  root.size = state.size;
  root.mode = state.theme === 'dark' || (state.theme === 'auto' && root.sky === 'night') ? 'dark' : 'light';
  root.page = state.route === 'feed' ? state.sub : state.route;
  document.querySelector('meta[name=theme-color]').content = root.mode === 'dark' ? '#170f2b' : '#f4eefb';
  $('place').textContent = PLACES[state.place].name;
  $('mode').innerHTML = root.mode === 'dark' ? '&#9728;' : '&#9790;';
  $('title').innerHTML =
    t.title +
    (flags.includes('sample')
      ? ` <span class="ml-2 rounded-full bg-warn px-2 py-0.5 font-sans text-xs">${EXTRA_WORDS[state.lang].samplePrices}</span>`
      : '');
  $('menu').innerHTML = MENU.map(id => `<a href="#/${id === 'news' ? 'feed/news' : id}" class="${MENU_LINK}">${renderSvg(id)}${t.menu[id]}</a>`).join('');
  $('notes').innerHTML = [
    ...flags.filter(f => f !== 'sample').map(f => t[FLAG_WORD[f]]),
    ...(state.route === 'home' && isPlantingRain(state.sets.weather?.data) ? [FARM_WORDS[state.lang].rain] : []),
    ...(state.saveError ? [t.notSaved] : []),
    ...(PLACES[state.place].county !== HOME_COUNTY
      ? [state.lang === 'sw' ? 'Bei na utabiri ni za Meru kwa sasa.' : 'Prices and forecasts are for Meru for now.']
      : []),
  ]
    .map(renderNote)
    .join('');
  try {
    $('view').innerHTML = VIEWS[state.route]({ t, lang: state.lang, state, sets: state.sets });
  } catch (err) {
    console.error(err);
    $('view').innerHTML = renderNote(t.bad);
  }
  document.querySelectorAll('.scroll-row').forEach((el, i) => {
    el.scrollLeft = scrolls[i] ?? ('end' in el.dataset ? el.scrollWidth : 0);
  });
  applySearch();
  const field = $('view').querySelector('[data-field]');
  // A replayed season drives the field with its own rain and greenness.
  const past = field?.dataset.season !== undefined;
  // Today's field shows the real sky, never the planner's rain practice.
  const hero = field?.dataset.hero !== undefined;
  if (field && !past && !hero) field.dataset.sim = state.simRain;
  document.documentElement.dataset.sky = getSky(state.sets.weather?.data?.now, new Date().getHours());
  if (field)
    showField(field, {
      acres: past ? { maize: 1 } : state.acres,
      rain: past ? Number(field.dataset.rain) : ((hero ? undefined : SIM_RAIN[state.simRain]) ?? getMapRain(state.sets.weather?.data)),
      vigour: past ? Number(field.dataset.vigour) : 1,
      lapse: past ? { key: field.dataset.key, hold: field.dataset.hold ? Number(field.dataset.hold) : null } : null,
      sacks: past ? Number(field.dataset.sacks) : 0,
      // the planner's sky follows live weather; a past season's clouds follow its rain
      cloud: past ? Number(field.dataset.cloud) : (state.sets.weather?.data?.now?.cloud ?? 0) / 100,
      night: !past && state.sets.weather?.data?.now?.day === false,
      failText: t.no3d,
      waitText: state.lang === 'sw' ? 'Shamba la 3D linapakia…' : 'Loading 3D field…',
    });
  const today = state.sets.weather?.data?.items[state.day];
  if (state.route === 'feed' && state.sub === 'weather' && today && !state.hidden.includes('sky3d')) {
    addSkyHero($('view').firstElementChild, state.sets.weather.data, state.day, { lang: state.lang, t });
  }
  $('tabs').innerHTML = renderTabBar(t, { feed: 'home', shamba: 'planner' }[state.route] || state.route);
  // A background redraw (weather) must not drop the box being typed in.
  if (typing) $('view').querySelector(`[name="${typing}"]`)?.focus({ preventScroll: true });
}

const handleClick = e => {
  const el = e.target.closest('[data-act]');
  if (!el || !ACTIONS[el.dataset.act]) return;
  const { act, id } = el.dataset;
  const top = el.getBoundingClientRect().top;
  ACTIONS[act](id, el);
  savePrefs();
  render();
  const same = $('view').querySelector(`[data-act="${act}"][data-id="${CSS.escape(id)}"]`);
  same?.focus({ preventScroll: true });
  // Keep the tapped row where it was, even when a card above it closes.
  if (same && act === 'open') window.scrollBy(0, same.getBoundingClientRect().top - top);
};
$('view').addEventListener('click', handleClick);
document.addEventListener('click', e => {
  if (!$('more').contains(e.target)) $('more').open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('more').open) {
    $('more').open = false;
    $('more').querySelector('summary').focus();
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-act]')) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
$('mode').addEventListener('click', () => {
  ACTIONS.mode();
  savePrefs();
  render();
});
bindGestures($('view'));
$('menu').addEventListener('click', () => {
  $('more').open = false;
});
$('view').addEventListener('input', e => {
  // Keep a half-written diary entry through background redraws.
  if (e.target.form) state.draft = Object.fromEntries(new FormData(e.target.form));
  if (e.target.matches('[data-q]')) {
    state.q = e.target.value;
    applySearch();
  }
});
$('view').addEventListener('change', e => {
  const { set, add, widget, section, yield: crop, cost } = e.target.dataset;
  if (set === 'land') state.land = fitLand(e.target.value, state.acres, MAX_LAND);
  else if (set) state[set] = set === 'range' ? Number(e.target.value) : e.target.value;
  else if (add !== undefined) ACTIONS.add(e.target.value);
  else if (widget) state.widgets = toggle(state.widgets, widget);
  else if (section) state.hidden = toggle(state.hidden, section);
  else if (crop) state.yields[crop] = Math.max(0, Number(e.target.value) || 0);
  else if (cost) {
    if (e.target.value === '') delete state.costs[cost];
    else state.costs[cost] = Math.max(0, Number(e.target.value) || 0);
  } else return;
  savePrefs();
  if (set === 'place') {
    Object.assign(state, { spot: undefined, locateError: false });
    savePrefs();
    applyPlace();
  }
  // Wait for focus to reach the next box, so redrawing does not drop it.
  if (crop || cost) return setTimeout(render);
  render();
  if (widget) $('view').querySelector(`[data-widget="${widget}"]`)?.focus();
});
let tap = [innerWidth / 2, innerHeight / 2];
document.addEventListener('pointerdown', e => (tap = [e.clientX, e.clientY]), true);
const showScreen = () => {
  state.q = '';
  state.confirmReset = false;
  $('more').open = false;
  parseHash();
  render();
  window.scrollTo(0, 0);
  playEnter();
  if (state.route === 'market' && state.open)
    $('view')
      .querySelector(`[data-item="${CSS.escape(state.open)}"]`)
      ?.scrollIntoView();
};
window.addEventListener('hashchange', () => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return showScreen();
  ['x', 'y'].forEach((axis, i) => document.documentElement.style.setProperty(`--tap-${axis}`, `${tap[i]}px`));
  document.startViewTransition(showScreen);
});

$('view').addEventListener('submit', e => {
  e.preventDefault();
  state.records.unshift(Object.fromEntries(new FormData(e.target)));
  state.draft = {};
  savePrefs();
  render();
});

Object.assign(state, { simRain: 'real', simHarvest: 100, simPrice: 100 });
state.sets = await loadAll();
state.sets.weather = readWeather();
const published = await fetchFirst(DATA_URLS.prices).catch(() => null);
const [crops, rain, shop] = await Promise.all([DATA_URLS.crops, DATA_URLS.rain, DATA_URLS.shop].map(u => fetchFirst(u).catch(() => null)));
state.tables = { crops, rain, shop };
state.published = published;
state.seasons = await fetchFirst('./data/maize-seasons.json').catch(() => null);
[state.markets, state.scores] = await Promise.all(['markets', 'scores'].map(n => fetchFirst(`./data/${n}.json`).catch(() => null)));
state.prices = getHeadlines(published, state.markets, state.place);
parseHash();
render();
playEnter();
refreshWeather();
refreshSoil();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshWeather();
});
setInterval(refreshWeather, 15 * 60 * 1000);
if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('sw.js')
    .then(() => Promise.all([navigator.serviceWorker.ready, caches.open('msimu-v1')]))
    .then(([, cache]) =>
      Promise.all(
        [
          ...new Set([
            location.pathname,
            './vendor/three/three.module.min.js',
            './assets/photos/sky-sun.jpg',
            './assets/photos/sky-rain.jpg',
            ...Object.values(PHOTOS),
            ...performance
              .getEntriesByType('resource')
              .map(e => e.name)
              .filter(u => u.startsWith(location.origin)),
          ]),
        ].map(u => cache.add(u).catch(() => console.warn('Not saved for offline', u))),
      ),
    )
    .catch(err => console.warn('Offline mode unavailable', err));
