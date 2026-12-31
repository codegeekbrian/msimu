import { PLACES } from '../data/places.data.js';

const KM_PER_DEGREE = 111;
export const MAX_KM = 150;

// The listed town closest to a phone's position, or null when it is far from all of them (outside Kenya).
export function getNearest(lat, lon) {
  const [id, km] = Object.entries(PLACES)
    .map(([id, p]) => [id, Math.hypot(p.lat - lat, p.lon - lon) * KM_PER_DEGREE])
    .sort((a, b) => a[1] - b[1])[0];
  return km <= MAX_KM ? id : null;
}
