import { DEFAULT_LANG, DEFAULT_ACRES, HISTORY_RANGES, MAX_ACRES } from './config/app.config.js';
import { WORDS } from './data/words.data.js';
import { FEED_TABS } from './data/tabs.data.js';
import { bindGestures } from './utils/gesture.util.js';
import { loadAll } from './services/load.svc.js';
import { rankItems } from './components/plant-list.ui.js';
import { renderNote } from './components/note.ui.js';
import { renderTabBar } from './components/tab-bar.ui.js';
import { renderHome } from './views/home.view.js';
import { renderForecast } from './views/forecast.view.js';
import { renderFeed } from './views/feed.view.js';
import { renderPlanner } from './views/planner.view.js';

const $ = id => document.getElementById(id);
const FLAG_WORD = { load: 'bad', schema: 'bad', stale: 'stale', sample: 'sample' };
const VIEWS = { home: renderHome, forecast: renderForecast, feed: renderFeed, planner: renderPlanner };
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const getSavedLang = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
const saveLang = lang => { try { localStorage.setItem('lang', lang); } catch { /* private mode: keep going */ } };

const getSavedAcres = () => { try { return JSON.parse(localStorage.getItem('acres')) || {}; } catch { return {}; } };

const state = {
  lang: getSavedLang() || DEFAULT_LANG, route: 'home', sub: FEED_TABS[0], crop: null, month: 0,
  range: HISTORY_RANGES[HISTORY_RANGES.length - 1], acres: { ...DEFAULT_ACRES, ...getSavedAcres() }, day: 0, sets: {},
};

const ACTIONS = {
  add: id => { state.acres[id] ||= 1; },
  day: id => { state.day = Number(id); },
  crop: id => { state.crop = id; },
  month: id => { state.month = Number(id); },
  range: id => { state.range = Number(id); },
  acres: (id, el) => { state.acres[id] = clamp(state.acres[id] + Number(el.dataset.step), 0, MAX_ACRES); },
};

function parseHash() {
  const [, id = 'home', sub] = location.hash.replace('#', '').split('/');
  state.route = id in VIEWS ? id : 'home';
  state.sub = FEED_TABS.includes(sub) ? sub : FEED_TABS[0];
}

function render() {
  const scrolls = [...document.querySelectorAll('.scroll-row')].map(el => el.scrollLeft);
  const t = WORDS[state.lang];
  const flags = [...new Set(Object.values(state.sets).flatMap(s => s.flags))];
  document.documentElement.lang = state.lang;
  $('title').textContent = t.title;
  $('lang').textContent = t.lang;
  $('settings').textContent = t.settings;
  $('notes').innerHTML = flags.map(f => renderNote(t[FLAG_WORD[f]])).join('');
  try {
    $('view').innerHTML = VIEWS[state.route]({ t, lang: state.lang, state, sets: state.sets });
  } catch (err) {
    console.error(err);
    $('view').innerHTML = renderNote(t.bad);
  }
  document.querySelectorAll('.scroll-row').forEach((el, i) => { el.scrollLeft = scrolls[i] || 0; });
  $('tabs').innerHTML = renderTabBar(t, state.route);
}

$('view').addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !ACTIONS[el.dataset.act]) return;
  const { act, id } = el.dataset;
  ACTIONS[act](id, el);
  try { localStorage.setItem('acres', JSON.stringify(state.acres)); } catch { /* private mode */ }
  render();
  $('view').querySelector(`[data-act="${act}"][data-id="${CSS.escape(id)}"]`)?.focus();
});
bindGestures($('view'));
$('lang').addEventListener('click', () => {
  state.lang = state.lang === 'sw' ? 'en' : 'sw';
  saveLang(state.lang);
  render();
});
window.addEventListener('hashchange', () => { parseHash(); render(); window.scrollTo(0, 0); });

state.sets = await loadAll();
const forecasts = state.sets.forecasts.data;
if (forecasts) state.crop = rankItems(forecasts.items)[0].crop;
parseHash();
render();
