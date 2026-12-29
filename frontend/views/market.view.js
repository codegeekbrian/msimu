import { renderCompass } from '../components/compass.ui.js';
import { renderRealPrices } from '../components/real-prices.ui.js';
import { renderForecast } from './forecast.view.js';
import { renderSvg } from '../data/icons.data.js';

const TABS = { sell: ['Sell', 'Uza'], prices: ['Prices', 'Bei'] };

export function renderMarket(ctx) {
  const tab = ctx.state.tab in TABS ? ctx.state.tab : 'sell';
  const nav = `<nav class="wide segmented">${Object.entries(TABS)
    .map(([id, words]) => `<a href="#/market/${id}" ${id === tab ? 'aria-current="page"' : ''} class="grid grid-flow-col justify-center gap-2">${renderSvg(id)}${words[ctx.lang === 'sw' ? 1 : 0]}</a>`)
    .join('')}</nav>`;
  return nav + (tab === 'sell' ? renderCompass(ctx) : renderForecast(ctx) + renderRealPrices(ctx.state.prices, ctx.t, ctx.lang));
}
