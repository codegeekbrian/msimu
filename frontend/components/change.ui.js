export const getChange = item => {
  const last = item.forecast[item.forecast.length - 1];
  return { last, pct: Math.round(((last.price - item.now) / item.now) * 100) };
};

export const renderPill = (pct, t) => {
  const up = pct >= 0;
  const word = pct === 0 ? t.flat : up ? t.up : t.down;
  const tone = up ? 'bg-up/15 text-up' : 'bg-down/15 text-down';
  return `<span class="rounded-full px-3 py-1.5 text-sm font-semibold ${tone}">${pct > 0 ? '+' : ''}${pct}%<span class="sr-only"> ${word}</span></span>`;
};
