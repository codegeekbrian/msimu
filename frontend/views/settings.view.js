import { renderChips } from '../components/chips.ui.js';
import { HOME_WIDGETS, LANGS } from '../config/app.config.js';

const CARD = 'grid gap-2 rounded-3xl border border-line bg-card p-5';

export function renderSettings({ t, state }) {
  const widgets = HOME_WIDGETS.map(id => `<label class="flex min-h-11 items-center gap-3">
    <input type="checkbox" data-widget="${id}" ${state.widgets.includes(id) ? 'checked' : ''}>${t.widgets[id]}</label>`).join('');
  return `<div class="wide grid content-start gap-4"><h2 class="font-head text-2xl">${t.menu.settings}</h2>
    <section class="${CARD}"><h3 class="text-xs text-soft">${t.language}</h3>${renderChips(LANGS, state.lang, 'lang')}</section>
    <section class="${CARD}"><h3 class="text-xs text-soft">${t.homeShows}</h3>${widgets}</section>
    <section class="${CARD}"><button type="button" data-act="reset" data-id="go" class="min-h-11 text-left text-down">${state.confirmReset ? t.resetSure : t.reset}</button></section></div>`;
}
