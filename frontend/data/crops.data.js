// The one crop list. The app, notebooks 1, 2 and 3 and the price script all read it.
// Keep it plain JSON after the equals sign: Python reads it too. Add a crop here, then run notebook 3.
// "days" is left out for tree crops. "kamis_id" and "kamis" are only needed for prices.
export const CROPS = {
  "maize": {"species": "Zea mays", "days": 150, "en": "Maize", "sw": "Mahindi", "kamis_id": 1, "kamis": ["Dry Maize"]},
  "beans": {"species": "Phaseolus vulgaris", "days": 90, "en": "Beans", "sw": "Maharagwe", "kamis_id": 64, "kamis": ["Mixed Beans", "Beans Red Haricot (Wairimu)", "Beans (Yellow-Green)"]},
  "potatoes": {"species": "Solanum tuberosum", "days": 110, "en": "Potatoes", "sw": "Viazi", "kamis_id": 163, "kamis": ["White Irish Potatoes"]},
  "frenchbeans": {"species": "Phaseolus vulgaris", "days": 60, "en": "French beans", "sw": "Maharagwe mboga", "kamis_id": 177, "kamis": ["French Beans", "French beans"]},
  "snowpeas": {"species": "Pisum sativum", "days": 80, "en": "Snow peas", "sw": "Njegere tamu", "kamis": ["Snow Peas", "Snow peas"]},
  "onions": {"species": "Allium cepa", "days": 150, "en": "Onions", "sw": "Vitunguu", "kamis_id": 158, "kamis": ["Dry Onions"]},
  "garlic": {"species": "Allium sativum", "days": 150, "en": "Garlic", "sw": "Kitunguu saumu", "kamis_id": 180, "kamis": ["Garlic"]},
  "chia": {"species": "Salvia hispanica", "days": 120, "en": "Chia", "sw": "Chia"},
  "avocado": {"species": "Persea americana", "en": "Avocado", "sw": "Parachichi", "kamis_id": 142, "kamis": ["Avocado"]}
};
