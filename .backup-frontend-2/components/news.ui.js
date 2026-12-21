import { esc } from '../utils/format.util.js';

const pick = (v, lang) => (typeof v === 'string' ? v : v?.[lang] || v?.en || '');

export const renderNews = (items, t, lang) => items.map(n => `
  <article class="grid w-64 content-start gap-1.5 border-t border-line py-3.5">
    <span class="text-[11px] tracking-[.14em] text-gold">${esc(t.tags[n.tag] || n.tag)}</span>
    <h3 class="text-[15px] font-medium leading-snug">${esc(pick(n.title, lang))}</h3>
    <span class="text-xs text-soft">${esc(n.hours_ago)} ${t.ago}</span>
  </article>`).join('');
