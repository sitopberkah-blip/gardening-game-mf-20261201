// Seasons and the calendar of Kebun Senja. A year is four seasons of seven days:
// Semi, Panas, Gugur, then Salju. The calendar strip on screen shows all 28 days,
// the season each day belongs to, and where today falls.
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#8ce99a', dark: '#2b8a3e', sky: '#b8e6c8' },
  { id: 'panas', name: 'Panas', color: '#ffd43b', dark: '#e67700', sky: '#ffe9a8' },
  { id: 'gugur', name: 'Gugur', color: '#ffa94d', dark: '#d9480f', sky: '#ffd8a8' },
  { id: 'salju', name: 'Salju', color: '#a5d8ff', dark: '#1971c2', sky: '#dbeafe' },
];

export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = SEASONS.length * DAYS_PER_SEASON;

/** The season a day number (1-based) falls in. */
export function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

/** Day of the season, 1-based, for a day number. */
export function dayOfSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Which day of the year (1-28) a day number is, for the calendar strip. */
export function dayOfYear(day) {
  return ((day - 1) % DAYS_PER_YEAR) + 1;
}

/** Weather for a new day: mostly sunny, sometimes cloudy, sometimes rain. */
export function rollWeather(random) {
  const roll = random();
  if (roll < 0.15) return 'hujan';
  if (roll < 0.4) return 'berawan';
  return 'cerah';
}

export const WEATHER_LABELS = {
  cerah: 'Cerah',
  berawan: 'Berawan',
  hujan: 'Hujan',
  salju: 'Bersalju',
};
