const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = v => String(v).replace(/[&<>"']/g, c => ESC[c]);
export const sum = list => list.reduce((a, b) => a + b, 0);

const getLocale = lang => (lang === 'sw' ? 'sw-KE' : 'en-KE');
export const getMonth = (m, lang) => new Date(`${m}-01`).toLocaleDateString(getLocale(lang), { month: 'short' });
export const getWeekday = (d, lang) => new Date(`${d}T12:00`).toLocaleDateString(getLocale(lang), { weekday: 'short' });
export const getPriceSource = (real, w) => (real.estimated ? w.estimated : 'KAMIS');
export const getCropName = (t, crop) => esc(t.crops[crop] || crop);
