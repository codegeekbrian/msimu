import { sum } from './format.util.js';

export const getFree = (acres, land) => Math.max(0, land - sum(Object.values(acres)));
export const fitLand = (value, acres, max) => Math.min(max, Math.max(sum(Object.values(acres)), Math.round(Number(value)) || 0));
