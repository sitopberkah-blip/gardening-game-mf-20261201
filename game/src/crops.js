// Crops of Kebun Senja: what can be planted, how long each takes, what it sells for,
// and which season rewards it. Every crop pays off on a different schedule so the
// choice of what to plant now, against what the season rewards, is a real decision.
export const CROPS = {
  selada: {
    id: 'selada',
    name: 'Selada',
    days: 2,
    seedPrice: 3,
    sellPrice: 8,
    season: 'semi',
    leaf: '#7ed957',
    fruit: '#a8e063',
    blurb: 'Cepat panen, murah, cocok untuk musim semi.',
  },
  wortel: {
    id: 'wortel',
    name: 'Wortel',
    days: 3,
    seedPrice: 5,
    sellPrice: 14,
    season: 'gugur',
    leaf: '#3fae5a',
    fruit: '#ff8c42',
    blurb: 'Akar manis yang tumbuh subur di musim gugur.',
  },
  bunga: {
    id: 'bunga',
    name: 'Bunga Matahari',
    days: 3,
    seedPrice: 6,
    sellPrice: 18,
    season: 'panas',
    leaf: '#2f9e44',
    fruit: '#ffd43b',
    blurb: 'Mekar paling cerah di bawah matahari musim panas.',
  },
  tomat: {
    id: 'tomat',
    name: 'Tomat',
    days: 4,
    seedPrice: 8,
    sellPrice: 24,
    season: 'panas',
    leaf: '#2b8a3e',
    fruit: '#e03131',
    blurb: 'Butuh waktu, tapi buahnya merah dan mahal.',
  },
  labu: {
    id: 'labu',
    name: 'Labu',
    days: 6,
    seedPrice: 12,
    sellPrice: 40,
    season: 'gugur',
    leaf: '#2f9e44',
    fruit: '#f08c00',
    blurb: 'Panen paling lama, hadiah paling besar.',
  },
};

/** The planting order shown in the shop and on the keyboard (keys 1-5). */
export const CROP_ORDER = ['selada', 'wortel', 'bunga', 'tomat', 'labu'];

/** Growth stage of a plot, 0 (seed) to 3 (mature), from progress in day units. */
export function growthStage(crop, progress) {
  if (!crop) return -1;
  const ratio = progress / crop.days;
  if (ratio >= 1) return 3;
  if (ratio >= 0.66) return 2;
  if (ratio >= 0.33) return 1;
  return 0;
}

/** True once a planted crop has had its full growing time. */
export function isMature(crop, progress) {
  return !!crop && progress >= crop.days;
}

/** A crop planted in its favourite season grows one extra step each night. */
export function seasonBonus(crop, seasonId) {
  return crop.season === seasonId ? 1 : 0;
}

/** Harvest sold while its season lasts fetches a fifth more at market. */
export function sellPrice(crop, seasonId) {
  const base = crop.sellPrice;
  return crop.season === seasonId ? Math.round(base * 1.2) : base;
}
