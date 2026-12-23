import { DEFAULT_LANG, DEFAULT_ACRES, DEFAULT_MINE, DEFAULT_WIDGETS, HISTORY_RANGES, MAX_ACRES } from './config/app.config.js';
import { WORDS } from './data/words.data.js';
import { FEED_TABS, MENU } from './data/tabs.data.js';
import { bindGestures } from './utils/gesture.util.js';
import { loadAll, loadLiveWeather } from './services/load.svc.js';
import { renderNote } from './components/note.ui.js';
import { renderTabBar } from './components/tab-bar.ui.js';
import { renderHome } from './views/home.view.js';
import { renderForecast } from './views/forecast.view.js';
import { renderFeed } from './views/feed.view.js';
import { renderPlanner } from './views/planner.view.js';
import { renderSettings } from './views/settings.view.js';
import { renderAbout } from './views/about.view.js';
import { showField } from './components/field-3d.ui.js';
import { getRainTotal } from './utils/field.util.js';

const $ = id => document.getElementById(id);
const FLAG_WORD = { load: 'bad', schema: 'bad', stale: 'stale', sample: 'sample' };
const VIEWS = { home: renderHome, forecast: renderForecast, feed: renderFeed, planner: renderPlanner, settings: renderSettings, about: renderAbout };
const MENU_LINK = 'flex min-h-11 items-center rounded-xl px-3';
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const getSavedLang = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
const store = (key, value) => { try { localStorage.setItem(key, value); state.saveError = false; } catch { state.saveError = true; } };

const getPrefs = () => { try { return JSON.parse(localStorage.getItem('prefs')) || {}; } catch { return {}; } };
const savePrefs = () => store('prefs', JSON.stringify({ acres: state.acres, mine: state.mine, widgets: state.widgets }));
const toggle = (list, id) => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
const prefs = getPrefs();

const state = {
  lang: getSavedLang() || DEFAULT_LANG, route: 'home', sub: FEED_TABS[0], open: null, sort: 'change', filter: 'all', q: '', confirmReset: false, saveError: false, mine: prefs.mine || DEFAULT_MINE, widgets: prefs.widgets || DEFAULT_WIDGETS, month: 0,
  range: HISTORY_RANGES[HISTORY_RANGES.length - 1], acres: prefs.acres || { ...DEFAULT_ACRES }, day: 0, sets: {},
};

const ACTIONS = {
  add: id => { state.acres[id] ||= 1; },
  day: id => { state.day = Number(id); },
  open: id => {
    if (state.route === 'home') { state.open = id; location.hash = '#/forecast'; }
    else state.open = state.open === id ? null : id;
    window.scrollTo(0, 0);
  },
  star: id => { state.mine = toggle(state.mine, id); },
  remove: id => { delete state.acres[id]; },
  month: id => { state.month = Number(id); },
  lang: id => { if (id in WORDS) { state.lang = id; store('lang', id); } },
  reset: () => {
    if (state.confirmReset) Object.assign(state, { acres: { ...DEFAULT_ACRES }, mine: [...DEFAULT_MINE], widgets: [...DEFAULT_WIDGETS] });
    state.confirmReset = !state.confirmReset;
  },
  acres: (id, el) => { state.acres[id] = clamp(state.acres[id] + Number(el.dataset.step), 0, MAX_ACRES); },
};

function parseHash() {
  const [, id = 'home', sub] = location.hash.replace('#', '').split('/');
  state.route = id in VIEWS ? id : 'home';
  state.sub = FEED_TABS.includes(sub) ? sub : FEED_TABS[0];
}

function applySearch() {
  const q = state.q.trim().toLowerCase();
  $('view').querySelectorAll('[data-name]').forEach(el => { el.hidden = q ? !el.dataset.name.includes(q) : el.dataset.idle === '1'; });
}

function render() {
  const scrolls = [...document.querySelectorAll('.scroll-row')].map(el => el.scrollLeft);
  const t = WORDS[state.lang];
  const flags = [...new Set(Object.values(state.sets).flatMap(s => s.flags))];
  document.documentElement.lang = state.lang;
  $('title').textContent = t.title;
  $('menu').innerHTML = MENU.map(id => `<a href="#/${id}" class="${MENU_LINK}">${t.menu[id]}</a>`).join('');
  $('notes').innerHTML = [...flags.map(f => t[FLAG_WORD[f]]), ...(state.saveError ? [t.notSaved] : [])].map(renderNote).join('');
  try {
    $('view').innerHTML = VIEWS[state.route]({ t, lang: state.lang, state, sets: state.sets });
  } catch (err) {
    console.error(err);
    $('view').innerHTML = renderNote(t.bad);
  }
  document.querySelectorAll('.scroll-row').forEach((el, i) => { el.scrollLeft = scrolls[i] || 0; });
  applySearch();
  const field = $('view').querySelector('[data-field]');
  if (field) showField(field, { acres: state.acres, rain: getRainTotal(state.sets.weather), failText: t.no3d });
  $('tabs').innerHTML = renderTabBar(t, state.route);
}

$('view').addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !ACTIONS[el.dataset.act]) return;
  const { act, id } = el.dataset;
  ACTIONS[act](id, el);
  savePrefs();
  render();
  $('view').querySelector(`[data-act="${act}"][data-id="${CSS.escape(id)}"]`)?.focus();
});
bindGestures($('view'));
$('menu').addEventListener('click', () => { $('more').open = false; });
$('view').addEventListener('input', e => {
  if (e.target.matches('[data-q]')) { state.q = e.target.value; applySearch(); }
});
$('view').addEventListener('change', e => {
  const { set, add, widget } = e.target.dataset;
  if (set) state[set] = set === 'range' ? Number(e.target.value) : e.target.value;
  else if (add !== undefined) state.acres[e.target.value] = 1;
  else if (widget) state.widgets = toggle(state.widgets, widget);
  else return;
  savePrefs();
  render();
  if (widget) $('view').querySelector(`[data-widget="${widget}"]`)?.focus();
});
window.addEventListener('hashchange', () => { state.q = ''; state.confirmReset = false; $('more').open = false; parseHash(); render(); window.scrollTo(0, 0); });

state.sets = await loadAll();
parseHash();
render();
loadLiveWeather().then(live => { if (live) { state.sets.weather = live; render(); } });
