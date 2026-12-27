// Guard: profit never guesses a blank figure and never treats a sample forecast as real.
import assert from 'node:assert';
import { getProfit } from '../utils/earnings.util.js';

const base = {
  acres: { maize: 2, chia: 1 },
  yields: { maize: 100 },
  costs: { maize: 1000 },
  prices: { items: [{ crop: 'maize', price: 45 }] },
  days: { maize: 150 },
  now: new Date(2026, 11, 27), // plants March 2027, harvests July 2027
};
const ahead = sample => ({ sample, items: [{ crop: 'maize', forecast: [{ month: '2027-07', price: 60 }] }] });
const maize = extra => getProfit({ ...base, ...extra })[0];

assert.equal(maize().profit, 7000);
assert.equal(maize({ forecasts: ahead(false) }).profit, 10000);
assert.equal(maize({ forecasts: ahead(true) }).source, 'today');
assert.equal(maize({ costs: {} }).profit, null);
assert.equal(maize({ costs: { maize: 0 } }).profit, 9000);
assert.equal(maize({ yields: {} }).profit, null);
assert.equal(maize({ costs: { maize: 6000 } }).profit, -3000);
assert.equal(getProfit(base)[1].source, 'none');
console.log('earnings check passed');
