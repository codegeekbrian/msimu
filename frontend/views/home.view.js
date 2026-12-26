import { renderPlantPick } from '../components/plant-pick.ui.js';
import { renderSeasonRing } from '../components/season-ring.ui.js';
import { EXTRA_WORDS } from '../data/extra.data.js';
import { sum } from '../utils/format.util.js';
import { renderTitle, renderRow } from '../components/market.ui.js';
import { renderArt } from '../components/crop-art.ui.js';
import { renderNote } from '../components/note.ui.js';
import { EXTRA_CROPS } from '../config/app.config.js';
import { getWeekday, getCropName } from '../utils/format.util.js';

function renderCrops(ctx) {
  const { t, state, sets } = ctx;
  const { data } = sets.forecasts;
  if (!data) return renderNote(t.bad);
  const rows = data.items.map(i => renderRow(i, ctx, { idle: !state.mine.includes(i.crop) })).join('');
  return `<section class="pane grid content-start gap-2 rounded-3xl p-3">${renderTitle(t.myCrops, t, state.q)}${rows}
    ${state.mine.length ? '' : `<p class="text-sm text-soft">${t.pick}</p>`}</section>`;
}

// Weather is a side note on Home: one slim line that opens the full view.
function renderSky({ t, lang, sets }) {
  const { data } = sets.weather;
  if (!data) return renderNote(EXTRA_WORDS[lang].noLive);
  return `<a href="#/feed/weather" class="pane flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs">
    ${data.items
      .slice(0, 4)
      .map(
        d =>
          `<span class="grid justify-items-center"><span class="text-soft">${getWeekday(d.day, lang)}</span><b class="text-sm">${Math.round(d.hi)}&deg;</b><span class="text-gold">${Math.round(d.rain)} ${t.mm}</span></span>`,
      )
      .join('')}
    <span class="text-soft">${data.live ? `${t.live} ${data.now?.at || ''}` : t.sampleShort} &rsaquo;</span></a>`;
}

const renderIdeas = ({
  t,
  state,
}) => `<div class="wide grid gap-2"><h3 class="font-head text-xl">${t.ideas}</h3><p class="text-xs text-soft">${t.research}</p>
  <div class="scroll-row">${EXTRA_CROPS.map(
    c => `<button type="button" data-act="add" data-id="${c}" class="pane grid w-36 gap-2 rounded-3xl p-3 text-left">
    ${renderArt(c, 'h-20 w-full')}<b class="font-head text-lg">${getCropName(t, c)}</b><span class="text-sm text-gold">${c in state.acres ? t.added : t.addIt}</span></button>`,
  ).join('')}</div></div>`;

const WIDGETS = { crops: renderCrops, weather: renderSky, ideas: renderIdeas };

const renderFarmTile = ({ lang, state }) =>
  `<a href="#/planner" class="pane flex items-center justify-between rounded-2xl px-4 py-3"><span class="font-head text-lg">${EXTRA_WORDS[lang].farm}</span><span class="text-sm text-gold">${sum(Object.values(state.acres))} / ${state.land} ${EXTRA_WORDS[lang].planted} &rsaquo;</span></a>`;

export const renderHome = ctx =>
  renderSeasonRing(ctx) + renderPlantPick(ctx) + ctx.state.widgets.map(id => WIDGETS[id]?.(ctx) || '').join('') + renderFarmTile(ctx);
