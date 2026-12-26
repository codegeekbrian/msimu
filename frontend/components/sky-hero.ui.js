import { showSky } from './sky-3d.ui.js';
import { EXTRA_WORDS } from '../data/extra.data.js';

const getTip = d => (d.rain >= 5 || d.chance >= 60 ? 'wet' : d.wind >= 20 ? 'windy' : 'fine');

// Half-screen sky behind today's headline numbers, fading into the page.
export function addSkyHero(after, data, day, { lang, t }) {
  const w = EXTRA_WORDS[lang],
    pick = data.items[day] || data.items[0];
  const now = data.live && day === 0 ? data.now : null;
  const hero = document.createElement('div');
  hero.className = 'sky-hero wide';
  const facts = data.live
    ? `<b class="font-head text-6xl">${now ? now.temp : pick.hi}&deg;</b>${now ? `<span>${now.rain > 0 ? w.raining : w.dryNow} &middot; ${now.at}</span>` : ''}<span>${w.expected}: ${pick.rain} ${t.mm}</span><span class="glass rounded-full px-4 py-2 text-sm">${w.tips[getTip(pick)]}</span>`
    : `<span class="glass rounded-full px-4 py-2 text-sm">${w.noLive}</span>`;
  hero.innerHTML = `<div class="sky-host"></div><div class="sky-text"><span>${data.market}</span>${facts}</div>`;
  after.after(hero);
  showSky(hero.firstChild, data.live ? data.now : null, t.no3d);
}
