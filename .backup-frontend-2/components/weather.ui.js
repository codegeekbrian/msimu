import { getWeekday } from '../utils/format.util.js';

const MAX_BAR = 80;

export function renderWeather(items, t, lang, day = 0) {
  const cols = `style="grid-template-columns:repeat(${items.length},minmax(0,1fr))"`;
  const max = Math.max(...items.map(d => d.rain), 1);
  const bars = items.map((d, i) =>
    `<button type="button" data-act="day" data-id="${i}" aria-pressed="${i === day}" aria-label="${getWeekday(d.day, lang)} ${d.rain} ${t.mm}"><div class="bar-3d ${i === day ? '' : 'dim'}" style="height:${Math.max(4, Math.round((d.rain / max) * MAX_BAR))}px"><i></i></div></button>`).join('');
  const labels = items.map(d => `<div class="grid gap-1">
      <b>${d.rain} ${t.mm}</b><b>${d.hi}°</b>
      <span class="text-soft">${d.lo}°</span>
      <span class="text-soft">${getWeekday(d.day, lang)}</span></div>`).join('');
  return `<section class="grid gap-3 overflow-hidden rounded-3xl border border-line bg-card p-5">
    <div class="flex items-center justify-between">
      <div>
        <h3 class="font-head text-xl">${t.rainNext}</h3>
        <p class="text-xs text-soft">${t.mm} · ${t.today} ${items[0].hi}°</p>
      </div>
      <div class="orb" aria-hidden="true"></div>
    </div>
    <div class="bars-3d h-32" role="group" aria-label="${t.rainNext}">
      <div class="grid h-full items-end justify-items-center" ${cols}>${bars}</div>
    </div>
    <p class="text-center text-sm" aria-live="polite"><b>${getWeekday(items[day].day, lang)}: ${items[day].rain} ${t.mm}, ${items[day].lo}-${items[day].hi}&deg;</b><br><span class="text-xs text-soft">${t.drag}</span></p>
    <div class="grid gap-1.5 text-center text-xs" ${cols}>${labels}</div>
  </section>`;
}
