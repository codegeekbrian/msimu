import { esc } from '../utils/format.util.js';

const STYLES = {
  chip: { base: 'rounded-full border px-4 py-2.5 text-sm font-medium', on: 'border-ink bg-ink text-ground', off: 'border-ink/25 text-ink' },
  seg: { base: 'min-h-8 min-w-11 rounded-full px-3 text-[0.8125rem] font-semibold', on: 'bg-gold text-ground', off: 'text-soft' },
};

export function renderChips(options, selected, act, kind = 'chip') {
  const s = STYLES[kind];
  return `<div class="flex flex-wrap gap-2">${options.map(o => {
    const on = String(o.id) === String(selected);
    return `<button type="button" data-act="${act}" data-id="${esc(o.id)}" aria-pressed="${on}" class="${s.base} ${on ? s.on : s.off}">${o.label}</button>`;
  }).join('')}</div>`;
}
