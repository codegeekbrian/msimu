import { APP_VERSION } from '../config/app.config.js';

const CARD = 'grid gap-2 rounded-3xl border border-line bg-card p-5';

export function renderAbout({ t }) {
  const rows = [
    [t.version, APP_VERSION],
    [t.licence, 'MIT'],
  ]
    .map(([k, v]) => `<div class="flex justify-between text-sm"><span class="text-soft">${k}</span><b>${v}</b></div>`)
    .join('');
  return `<div class="wide grid content-start gap-4"><h2 class="font-head text-2xl">${t.menu.about}</h2>
    <section class="${CARD}"><h3 class="font-head text-xl">${t.title}</h3><p>${t.aboutLead}</p>
      <p class="text-sm text-soft">${t.aboutData}</p><p class="text-sm text-soft">${t.aboutWeather}</p></section>
    <section class="${CARD}">${rows}</section></div>`;
}
