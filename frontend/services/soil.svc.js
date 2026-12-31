import { SOIL_URL } from '../config/app.config.js';
import { fetchFirst } from './load.svc.js';
import { getTileId, readTile, describeSoil } from '../utils/soil.util.js';

// Null means the map could not be read; a value of null inside means the map has nothing for that spot.
export async function loadSoil({ lat, lon }) {
  try {
    const index = await fetchFirst(SOIL_URL + 'index.json');
    const tile = getTileId(lat, lon);
    if (!index.tiles.includes(tile)) return describeSoil({ ph: null, sand: null, clay: null });
    const res = await fetch(`${SOIL_URL}${tile}.bin`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`soil tile ${res.status}`);
    return describeSoil(readTile(new Uint8Array(await res.arrayBuffer()), index, lat, lon));
  } catch (err) {
    console.warn('Could not read the soil map', err);
    return null;
  }
}
