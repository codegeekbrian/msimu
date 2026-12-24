// Guard: earnings use real prices only and skip crops that have none.
import assert from 'node:assert';
import { getEarnings } from '../utils/earnings.util.js';

const prices = { items: [{ crop: 'maize', price: 45 }] };
assert.deepEqual(getEarnings({ maize: 2, chia: 1 }, { maize: 100, chia: 50 }, prices), [{ crop: 'maize', value: 9000 }]);
assert.deepEqual(getEarnings({ maize: 2 }, {}, null), []);
console.log('earnings check passed');
