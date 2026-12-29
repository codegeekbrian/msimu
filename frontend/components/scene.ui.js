// Low-poly Meru hills: flat facets, coloured by the theme, a few hundred bytes.
const FACETS = [
  ['gold', 0.9, '268,34 290,20 314,32 316,56 294,70 270,58'],
  ['soft', 0.35, '0,112 70,46 118,112'],
  ['soft', 0.55, '70,46 118,112 176,112'],
  ['soft', 0.3, '110,112 205,30 250,112'],
  ['soft', 0.5, '205,30 250,112 330,112'],
  ['up', 0.45, '0,100 96,82 190,108 0,140'],
  ['up', 0.7, '96,82 190,108 120,140 0,140'],
  ['up', 0.55, '190,108 280,80 360,96 360,140'],
  ['up', 0.85, '190,108 360,140 120,140'],
  ['gold', 0.55, '0,140 150,116 200,140'],
  ['gold', 0.35, '200,140 262,112 360,122 360,140'],
];
export const renderScene = () =>
  `<svg class="scene wide" viewBox="0 0 360 140" aria-hidden="true">${FACETS.map(
    ([tone, alpha, points]) => `<polygon points="${points}" fill="var(--color-${tone})" fill-opacity="${alpha}"/>`,
  ).join('')}</svg>`;
