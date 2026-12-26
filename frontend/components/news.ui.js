import { esc } from '../utils/format.util.js';
import { EXTRA_WORDS } from '../data/extra.data.js';

export function renderNews(items, t, lang, tag) {
  const w = EXTRA_WORDS[lang];
  const tags = ['all', ...new Set(items.map(n => n.tag))];
  const active = tags.includes(tag) ? tag : 'all';
  const chips = tags
    .map(
      id =>
        `<button type="button" data-act="tag" data-id="${esc(id)}" aria-pressed="${id === active}" class="min-h-11 rounded-full border border-line px-4 text-sm ${id === active ? 'bg-gold text-ground' : 'bg-card'}">${w.tags[id] || esc(id)}</button>`,
    )
    .join('');
  const cards = items
    .filter(n => active === 'all' || n.tag === active)
    .map(
      (n, i) => `
    <a href="${esc(n.link)}" target="_blank" rel="noopener noreferrer" class="pane grid content-start gap-2 rounded-3xl p-5 ${i ? '' : 'wide'}">
      <span class="text-xs font-semibold text-gold">${w.tags[n.tag] || esc(n.tag)}</span>
      <h3 class="font-head ${i ? 'text-lg' : 'text-3xl'} leading-snug">${esc(n.title)}</h3>
      <p class="text-sm text-soft">${esc(n.excerpt)}&hellip;</p>
      <span class="text-xs text-soft">${esc(n.source)} &middot; ${esc(n.date)}</span>
    </a>`,
    )
    .join('');
  return `<div class="wide scroll-row">${chips}</div>${cards}`;
}
