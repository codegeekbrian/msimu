export const ICONS = {
  sell: 'M12 3a9 9 0 100 18 9 9 0 000-18M15 9l-2 5-4 1 2-5z',
  prices: 'M3 11V4h7l11 11-7 7zM7.5 7.5h.01',
  news: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5',
  scores: 'M5 20V11M12 20V4M19 20v-6',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  about: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 11v6M12 7h.01',
  play: 'M7 4l13 8-13 8z',
};
export const renderSvg = id => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[id]}"/></svg>`;
