// Guard: forecast or sample rain must never be drawn as rain falling now.
import assert from 'node:assert';
import { getMapRain } from '../components/map-weather.ui.js';

const day = { items: [{ rain: 16 }] };
assert.equal(getMapRain({ ...day, live: true, now: { rain: 0 } }), 0);
assert.equal(getMapRain(day), 0);
assert.ok(getMapRain({ ...day, live: true, now: { rain: 1 } }) > 0);
console.log('weather check passed');
