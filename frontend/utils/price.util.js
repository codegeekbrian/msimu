// One source for headline prices: the same market rows the compass ranks, so two screens cannot disagree.
const WEEK = 7 * 864e5;
export function getHeadlines(fallback, markets, town) {
  if (!markets) return fallback;
  const rows = Object.entries(markets.markets).flatMap(([place, m]) =>
    Object.entries(m.prices).map(([crop, p]) => ({ crop, place, km: m.km[town], ...p })),
  );
  const items = new Map((fallback?.items || []).map(i => [i.crop, i]));
  for (const crop of new Set(rows.map(r => r.crop))) {
    const mine = rows.filter(r => r.crop === crop && Number.isFinite(r.km));
    if (!mine.length) continue; // no market distances from this town
    const newest = Math.max(...mine.map(r => Date.parse(r.date)));
    const { place, price, date } = mine.filter(r => newest - Date.parse(r.date) <= WEEK).sort((a, b) => a.km - b.km)[0];
    items.set(crop, { crop, price, date, place, shop: items.get(crop)?.shop });
  }
  return { source: 'KAMIS', items: [...items.values()] };
}
