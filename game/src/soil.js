// The garden beds: a grid of plots, each holding one crop, its growth progress and
// the moisture of its soil. Water and soil carry between days: moisture only falls
// overnight, so a plot watered today still feeds its crop tomorrow.
import { CROPS, growthStage, isMature, seasonBonus } from './crops.js';

export const BED_ROWS = 4;
export const BED_COLS = 6;
export const PLOT_COUNT = BED_ROWS * BED_COLS;

export const MOISTURE_DRY = 25;
export const MOISTURE_MAX = 100;

/** A fresh empty plot: tilled soil, half damp from the morning dew. */
export function emptyPlot() {
  return { crop: null, progress: 0, moisture: 50 };
}

/** A fresh garden: every plot empty. */
export function freshPlots() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) plots.push(emptyPlot());
  return plots;
}

/** Plant a seed in an empty plot. Returns true when it took. */
export function plantSeed(plot, cropId) {
  if (plot.crop || !CROPS[cropId]) return false;
  plot.crop = cropId;
  plot.progress = 0;
  return true;
}

/** Water a plot: returns how much moisture was added (0 when already soaked). */
export function waterPlot(plot, amount) {
  const before = plot.moisture;
  plot.moisture = Math.min(MOISTURE_MAX, plot.moisture + amount);
  return plot.moisture - before;
}

/** Pull a mature crop out of its plot; the plot keeps some dampness behind. */
export function harvestPlot(plot) {
  if (!plot.crop || !isMature(CROPS[plot.crop], plot.progress)) return null;
  const cropId = plot.crop;
  plot.crop = null;
  plot.progress = 0;
  plot.moisture = Math.max(20, plot.moisture - 20);
  return cropId;
}

/**
 * One night passes over the garden. A crop grows when its soil is damp; a crop in
 * its favourite season grows an extra step, and in Salju everything grows half as
 * fast. Rain soaks every plot before growth is counted. Returns what happened.
 */
export function growOvernight(plots, seasonId, weather) {
  const report = { grew: 0, matured: 0, thirsty: 0 };
  for (const plot of plots) {
    if (weather === 'hujan' || weather === 'salju') plot.moisture = MOISTURE_MAX;
    if (!plot.crop) {
      plot.moisture = Math.max(0, plot.moisture - 15);
      continue;
    }
    const crop = CROPS[plot.crop];
    const wasMature = isMature(crop, plot.progress);
    if (plot.moisture >= MOISTURE_DRY) {
      let step = 1 + seasonBonus(crop, seasonId);
      if (seasonId === 'salju') step *= 0.5;
      plot.progress = Math.min(crop.days, plot.progress + step);
      report.grew += 1;
    } else {
      report.thirsty += 1;
    }
    if (!wasMature && isMature(crop, plot.progress)) report.matured += 1;
    plot.moisture = Math.max(0, plot.moisture - 30);
  }
  return report;
}

/** How many plots hold a crop at each growth stage, for the day report. */
export function stageCounts(plots) {
  const counts = [0, 0, 0, 0];
  for (const plot of plots) {
    if (!plot.crop) continue;
    counts[growthStage(CROPS[plot.crop], plot.progress)] += 1;
  }
  return counts;
}
