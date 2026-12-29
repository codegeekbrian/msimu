import { PHOTOS } from '../data/photos.data.js';
import { esc, getMonth, getPriceSource } from '../utils/format.util.js';
import { EXTRA_WORDS } from '../data/extra.data.js';

const OLD_DAYS = 30;

// The shop price sits under the wholesale price, each with its own date.
const renderShop = (shop, w, lang) =>
  shop ? `<span class="text-xs text-soft">${w.shop} KSh ${Number(shop.price)}/kg &middot; ${getMonth(shop.date.slice(0, 7), lang)} ${esc(shop.date.slice(0, 4))}</span>` : '';

export function renderRealPrices(data, t, lang) {
  const w = EXTRA_WORDS[lang];
  if (!data?.items?.length) return `<p class="wide pane rounded-3xl p-4 text-sm">${w.noPrices}</p>`;
  const cards = data.items
    .map(i => {
      const old = (Date.now() - new Date(i.date)) / 864e5 > OLD_DAYS;
      return `<li class="price-tag grid justify-items-center gap-0.5 p-3 pt-6 text-center">${PHOTOS[i.crop] ? `<img src="${PHOTOS[i.crop]}" alt="" class="size-14 rounded-full object-cover">` : ''}<span class="text-sm">${t.crops[i.crop] || esc(i.crop)}</span>
      <b class="font-head text-xl">KSh ${Number(i.price)}<small class="text-xs text-soft">/kg</small></b>
      <span class="text-xs ${old ? 'text-down' : 'text-soft'}">${esc(i.place)} &middot; ${esc(i.date)}${old ? ' &middot; ' + w.old : ''}</span>
      <span class="text-xs font-medium">${getPriceSource(i, w)}</span>${renderShop(i.shop, w, lang)}</li>`;
    })
    .join('');
  const credit = data.items.some(i => i.shop) ? `<p class="text-xs text-soft">${w.shopCredit}</p>` : '';
  return `<section class="wide grid gap-3"><div class="awning" aria-hidden="true"></div><h2 class="font-head text-xl">${w.realPrices}</h2><ul class="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-7">${cards}</ul>${credit}</section>`;
}
