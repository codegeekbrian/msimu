import { renderWeather } from '../components/weather.ui.js';
import { renderNews } from '../components/news.ui.js';
import { renderNote } from '../components/note.ui.js';
import { FEED_TABS } from '../data/tabs.data.js';


const renderSubnav = (t, sub) => `
  <nav aria-label="${t.tabs.feed}" class="sticky top-0 z-10 -mx-6 flex gap-6 border-b border-line bg-ground/80 px-6 backdrop-blur">
    ${FEED_TABS.map(id => `<a href="#/feed/${id}" ${id === sub ? 'aria-current="page"' : ''}
      class="-mb-px border-b-2 py-3 text-sm font-semibold ${id === sub ? 'border-gold text-ink' : 'border-transparent text-soft'}">${t.feedTabs[id]}</a>`).join('')}
  </nav>`;

const renderWeatherTab = ({ t, lang, state, sets }) => {
  const { data } = sets.weather;
  return data ? renderWeather(data.items, t, lang, state.day) : renderNote(t.bad);
};

const renderNewsTab = ({ t, lang, sets }) => {
  const { data } = sets.news;
  return data ? `<h2 class="font-head text-3xl">${t.news}</h2><div class="scroll-row">${renderNews(data.items, t, lang)}</div>` : renderNote(t.bad);
};

const SUBVIEWS = { weather: renderWeatherTab, news: renderNewsTab };

export const renderFeed = ctx => renderSubnav(ctx.t, ctx.state.sub) + SUBVIEWS[ctx.state.sub](ctx);
