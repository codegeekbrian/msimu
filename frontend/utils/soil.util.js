// Reads one spot out of a soil tile written by backend/scripts/build-soil.py.
const DECODE = { x: v => v, 'x/10': v => v / 10, 'expm1(x/10)': v => Math.expm1(v / 10) };

export const getTileId = (lat, lon) => `${Math.floor(lat)}_${Math.floor(lon)}`;

export function readTile(bytes, { cells, noData, layers }, lat, lon) {
  const row = Math.min(cells - 1, Math.floor((Math.floor(lat) + 1 - lat) * cells));
  const col = Math.min(cells - 1, Math.floor((lon - Math.floor(lon)) * cells));
  const at = row * cells + col;
  return Object.fromEntries(
    layers.map(({ id, decode }, i) => {
      const raw = bytes[i * cells * cells + at];
      return [id, raw === noData || raw === undefined ? null : DECODE[decode](raw)];
    }),
  );
}

export function describeSoil({ ph, sand, clay }) {
  const texture = sand === null || clay === null ? null : clay >= 40 ? 'clay' : sand >= 65 && clay < 20 ? 'sandy' : 'loam';
  const acidity = ph === null ? null : ph < 5.5 ? 'low' : ph > 7.5 ? 'high' : 'okay';
  return { ph, texture, acidity };
}
