import { PLANT_MONTHS } from '../data/farm.data.js';

export function getNextPlanting(now, days) {
  const year = now.getFullYear();
  const month = PLANT_MONTHS.find(m => m >= now.getMonth() + 1);
  const plant = new Date(month ? year : year + 1, (month || PLANT_MONTHS[0]) - 1, 1);
  return { plant, harvest: new Date(plant.getTime() + days * 864e5) };
}

// A real forecast for the harvest month wins; sample or missing forecasts fall back to today's KAMIS price.
function getPrice(crop, today, forecasts, harvest) {
  const month = harvest && `${harvest.getFullYear()}-${String(harvest.getMonth() + 1).padStart(2, '0')}`;
  const ahead = !forecasts?.sample && forecasts?.items.find(i => i.crop === crop)?.forecast.find(f => f.month === month);
  if (ahead) return { price: ahead.price, source: 'forecast' };
  const now = today?.items.find(p => p.crop === crop);
  return now ? { price: now.price, source: now.estimated ? 'estimate' : 'today' } : { price: null, source: 'none' };
}

// Blank yield or cost stays unknown (null), never zero.
export function getProfit({ acres, yields, costs, prices, forecasts, days, now }) {
  return Object.keys(acres)
    .filter(crop => acres[crop] > 0)
    .map(crop => {
      const harvest = days[crop] ? getNextPlanting(now, days[crop]).harvest : null;
      const { price, source } = getPrice(crop, prices, forecasts, harvest);
      const earnings = price && yields[crop] > 0 ? acres[crop] * yields[crop] * price : null;
      const cost = costs[crop] >= 0 ? acres[crop] * costs[crop] : null;
      const profit = earnings !== null && cost !== null ? earnings - cost : null;
      return { crop, price, source, earnings, cost, profit };
    });
}
