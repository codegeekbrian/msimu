import { WEATHER_FACTS } from '../data/weather-facts.data.js';
import { renderWeek } from './week.ui.js';
import { getWeekday } from '../utils/format.util.js';

const MAX_BAR = 4.5; // rem
const tile = (label, value) =>
  `<div class="pane grid justify-items-center rounded-2xl px-2 py-3 text-center"><span class="text-xs text-soft">${label}</span><b class="font-head text-lg">${value}</b></div>`;

export function renderWeather({ items, hours = [], soil, market }, t, lang, day = 0) {
  const max = Math.max(...items.map(d => d.rain), 1);
  const index = items[day] ? day : 0;
  const pick = items[index];
  const bars = items
    .map(
      (
        d,
        i,
      ) => `<button type="button" data-act="day" data-id="${i}" aria-pressed="${i === index}" class="grid content-end justify-items-center gap-1 rounded-2xl py-2 text-xs ${i === index ? 'bg-gold/15' : ''}">
      <b>${d.rain}</b><span class="block w-5 rounded-t-md ${i === index ? 'bg-gold' : 'bg-gold/40'}" style="height:${Math.max(0.2, (d.rain / max) * MAX_BAR).toFixed(2)}rem"></span>
      <span class="text-soft">${getWeekday(d.day, lang)}</span></button>`,
    )
    .join('');
  const facts = WEATHER_FACTS.filter(f => pick[f.key] !== undefined && pick[f.key] !== null).map(f =>
    tile(t.facts[f.key], pick[f.key] + f.unit),
  );
  if (Number.isFinite(soil)) facts.push(tile(t.facts.soil, soil + '%'));
  const strip = hours.map(h => tile(h.time, `${h.temp}&deg;<br><span class="text-xs text-gold">${h.chance ?? 0}%</span>`)).join('');
  return `<section class="pane wide grid gap-3 rounded-3xl p-5">
    <div class="flex items-baseline justify-between"><h3 class="font-head text-xl">${t.rainNext} &middot; ${market}</h3><span class="text-xs text-soft">${t.mm}</span></div>
    <div class="grid items-end gap-1" style="grid-template-columns:repeat(${items.length},minmax(0,1fr))">${bars}</div>
    <p class="text-center text-sm" aria-live="polite"><b>${getWeekday(pick.day, lang)}: ${pick.rain} ${t.mm}, ${pick.lo}-${pick.hi}&deg;</b></p>
  </section>
  ${renderWeek(items, t, lang)}
  ${facts.length ? `<div class="grid grid-cols-3 gap-2">${facts.join('')}</div>` : ''}
  ${strip ? `<div class="scroll-row">${strip}</div>` : ''}`;
}
