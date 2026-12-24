// Earnings at today's real price. Crops without a KAMIS price are left out, never guessed.
export const getEarnings = (acres, yields, prices) => (prices?.items || []).filter(p => acres[p.crop] > 0)
  .map(p => ({ crop: p.crop, value: acres[p.crop] * (yields[p.crop] || 0) * p.price }));
