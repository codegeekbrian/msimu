import { renderWeather } from '../components/weather.ui.js';
import { renderNews } from '../components/news.ui.js';
import { renderNote } from '../components/note.ui.js';
import { EXTRA_WORDS } from '../data/extra.data.js';
import { FEED_TABS } from '../data/tabs.data.js';


const renderSubnav = (t, sub) => `
  <nav aria-label="${t.tabs.feed}" class="wide sticky top-[4.5rem] z-10"><div class="segmented glass mx-auto max-w-xs">
    ${FEED_TABS.map(id => `<a href="#/feed/${id}" ${id === sub ? 'aria-current="page"' : ''}>${t.feedTabs[id]}</a>`).join('')}
  </div></nav>`;

const renderWeatherTab = ({ t, lang, state, sets }) => {
  const { data } = sets.weather;
  return data ? renderWeather(data, t, lang, state.day) : renderNote(EXTRA_WORDS[lang].noLive);
};

const renderNewsTab = ({ t, lang, state, sets }) => {
  const { data } = sets.news;
  return data ? `<h2 class="font-head text-3xl">${t.news}</h2>${renderNews(data.items, t, lang, state.tag)}` : renderNote(t.bad);
};

const SUBVIEWS = { weather: renderWeatherTab, news: renderNewsTab };

export const renderFeed = ctx => renderSubnav(ctx.t, ctx.state.sub) + SUBVIEWS[ctx.state.sub](ctx);
