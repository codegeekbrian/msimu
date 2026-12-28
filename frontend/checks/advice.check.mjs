import assert from 'node:assert';
import { getAdvice, getNextPlanting } from '../utils/advice.util.js';

const monthly = [10, 10, 100, 150, 80, 10, 10, 10, 10, 90, 120, 40];
const a = getAdvice({ need: { ROPMN: 600, TEXT: 'medium', TEXTR: 'medium, light' }, monthly, days: 90, start: 3, acres: 2, soil: 'clay' });
assert.deepStrictEqual([a.rain, a.short, a.litres, a.fits], [330, 270, 270 * 4047 * 2, false]);
assert.strictEqual(getAdvice({ need: undefined, monthly, start: 3, acres: 1, soil: 'loam' }).short, null);
assert.strictEqual(getNextPlanting([3, 10], 12), 3);
console.log('ok advice');
