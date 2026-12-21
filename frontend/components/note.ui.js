import { esc } from '../utils/format.util.js';

export const renderNote = text =>
  `<p class="rounded-xl bg-warn px-4 py-2 text-sm">${esc(text)}</p>`;
