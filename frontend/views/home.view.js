import { renderSeasonRing } from '../components/season-ring.ui.js';
import { renderPlantPick } from '../components/plant-pick.ui.js';
import { renderPast } from '../components/almanac.ui.js';
import { EXTRA_WORDS } from '../data/extra.data.js';
import { getWeekday } from '../utils/format.util.js';

function renderSky({ t, lang, sets }) {
  const { data } = sets.weather;
  const days = data
    ? data.items
        .slice(0, 4)
        .map(
          d =>
            `<span class="grid justify-items-center"><span class="text-soft">${getWeekday(d.day, lang)}</span><b class="text-sm">${Math.round(d.hi)}&deg;</b><span class="text-gold">${Math.round(d.rain)} ${t.mm}</span></span>`,
        )
        .join('')
    : `<span>${EXTRA_WORDS[lang].noLive}</span>`;
  return `<a href="#/feed/weather" class="pane flex min-h-14 items-center justify-between gap-2 px-4 py-3 text-xs">${days}<span class="text-soft">&rsaquo;</span></a>`;
}

// The sky shows at once; the field rises into it when the 3D has loaded.
const renderField = () => '<div data-field data-hero class="wide hero relative h-[38svh] min-h-60 w-full touch-pan-y"></div>';

export const renderHome = ctx => renderField() + renderSeasonRing(ctx) + renderSky(ctx) + renderPlantPick(ctx) + renderPast(ctx);
