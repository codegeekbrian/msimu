import { PHOTOS } from '../data/photos.data.js';
import { CROP_LOOK, DEFAULT_LOOK } from '../data/crops3d.data.js';

const SHAPES = { cone: 'M12 3l5 16H7z', ball: 'M12 6a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z' };

export function renderArt(crop, size = 'size-12') {
  if (PHOTOS[crop]) return `<img src="${PHOTOS[crop]}" alt="" loading="lazy" class="${size} shrink-0 rounded-xl object-cover">`;
  const look = CROP_LOOK[crop] || DEFAULT_LOOK;
  return `<span aria-hidden="true" class="${size} grid shrink-0 place-items-center rounded-xl" style="background:${look.color}33">
    <svg viewBox="0 0 24 24" class="size-2/3" fill="${look.leaf}"><path d="${SHAPES[look.shape]}"/><path stroke="${look.color}" stroke-width="2" d="M12 17v5"/></svg></span>`;
}
