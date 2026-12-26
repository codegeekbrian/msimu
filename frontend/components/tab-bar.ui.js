import { TABS } from '../data/tabs.data.js';

const TAB = 'flex h-full flex-1 flex-col items-center justify-center gap-0.5 rounded-3xl text-[0.6875rem] font-semibold';
const ON = 'bg-gold/15 text-gold ring-1 ring-gold/30';
const ICON =
  'width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

export const renderTabBar = (t, active) =>
  TABS.map(tab => {
    const on = tab.id === active;
    return `<a href="${tab.hash}" ${on ? 'aria-current="page"' : ''} class="${TAB} ${on ? ON : 'text-soft'}">
    <svg ${ICON}><path d="${tab.d}"/></svg>${t.tabs[tab.id]}</a>`;
  }).join('');
