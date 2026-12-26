import { PHOTOS } from '../data/photos.data.js';
import { esc } from '../utils/format.util.js';
import { EXTRA_WORDS } from '../data/extra.data.js';

const OLD_DAYS = 30;

export function renderRealPrices(data, t, lang) {
  const w = EXTRA_WORDS[lang];
  if (!data?.items?.length) return `<p class="wide pane rounded-3xl p-4 text-sm">${w.noPrices}</p>`;
  const cards = data.items
    .map(i => {
      const old = (Date.now() - new Date(i.date)) / 864e5 > OLD_DAYS;
      return `<li class="price-tag grid justify-items-center gap-0.5 p-3 pt-6 text-center">${PHOTOS[i.crop] ? `<img src="${PHOTOS[i.crop]}" alt="" class="size-14 rounded-full object-cover">` : ''}<span class="text-sm">${t.crops[i.crop] || esc(i.crop)}</span>
      <b class="font-head text-xl">KSh ${Number(i.price)}<small class="text-xs text-soft">/kg</small></b>
      <span class="text-xs ${old ? 'text-down' : 'text-soft'}">${esc(i.place)} &middot; ${esc(i.date)}${old ? ' &middot; ' + w.old : ''}</span></li>`;
    })
    .join('');
  return `<section class="wide grid gap-3"><div class="awning" aria-hidden="true"></div><h2 class="font-head text-xl">${w.realPrices}</h2><ul class="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-7">${cards}</ul></section>`;
}
