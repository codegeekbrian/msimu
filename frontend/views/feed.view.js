import { renderWeather } from '../components/weather.ui.js';
import { renderNews } from '../components/news.ui.js';
import { renderNote } from '../components/note.ui.js';
import { EXTRA_WORDS } from '../data/extra.data.js';

const renderWeatherTab = ({ t, lang, state, sets }) => {
  const { data } = sets.weather;
  return data ? renderWeather(data, t, lang, state.day) : renderNote(EXTRA_WORDS[lang].noLive);
};

const renderNewsTab = ({ t, lang, state, sets }) => {
  const { data } = sets.news;
  return data ? `<h2 class="font-head text-3xl">${t.news}</h2>${renderNews(data.items, t, lang, state.tag)}` : renderNote(t.bad);
};

const SUBVIEWS = { weather: renderWeatherTab, news: renderNewsTab };

export const renderFeed = ctx => SUBVIEWS[ctx.state.sub](ctx);
