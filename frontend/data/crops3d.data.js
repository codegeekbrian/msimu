// How each crop looks in the 3D field. color: ground tint and list dot. leaf: plant colour.
// shape: cone (tall, narrow) or ball (bushy). height and width are in field units.
export const SOIL = '#2a1d12';

export const CROP_LOOK = {
  maize: { color: '#f2b44b', leaf: '#7bbf5a', shape: 'cone', height: 1.1, width: 1.7 },
  beans: { color: '#7fd6a0', leaf: '#4f9d5a', shape: 'ball', height: 0.6, width: 1 },
  potatoes: { color: '#c9a27a', leaf: '#5f8f4a', shape: 'ball', height: 0.5, width: 1.1 },
  onions: { color: '#d98aa8', leaf: '#8fc16a', shape: 'cone', height: 0.55, width: 0.7 },
  garlic: { color: '#e8e2d0', leaf: '#9ccf7a', shape: 'cone', height: 0.5, width: 0.6 },
  chia: { color: '#8aa4e8', leaf: '#5c9a6b', shape: 'ball', height: 0.7, width: 0.9 },
  avocado: { color: '#6aa84f', leaf: '#3f7d3a', shape: 'ball', height: 1.6, width: 2 },
  frenchbeans: { color: '#b5e07a', leaf: '#5aa84f', shape: 'ball', height: 0.7, width: 1 },
  snowpeas: { color: '#7fe0d0', leaf: '#5fb86f', shape: 'ball', height: 0.8, width: 0.9 },
};

export const DEFAULT_LOOK = { color: '#9db0a3', leaf: '#6fae4f', shape: 'ball', height: 0.6, width: 1 };
