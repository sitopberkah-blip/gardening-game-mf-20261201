// Kebun Senja: the game state and its rules. A day is for planting, watering and
// harvesting; the night grows what the soil kept damp. The gardener picks a tool
// (a seed kind or the watering can), clicks plots to use it, buys seeds at the shop,
// sells the basket at market, and sleeps to end the day.
import { CROPS, CROP_ORDER, isMature } from './crops.js';
import { seasonForDay, dayOfSeason, rollWeather } from './seasons.js';
import { freshPlots, plantSeed, waterPlot, harvestPlot, growOvernight } from './soil.js';
import { freshPurse, buySeed, addHarvest, sellHarvest, harvestCount, harvestValue } from './inventory.js';
import { freshCan, canWater, pourCan, refillCan, CAN_PER_WATERING, WATER_PER_WATERING } from './watering.js';
import { playPlant, playWater, playHarvest, playCoin, playError, playSleep, playRefill, unlockAudio } from './audio.js';

export const GOAL_COINS = 200;

/** A new garden on the morning of day 1, spring, sunny, can full. */
export function createGame() {
  return {
    day: 1,
    weather: 'cerah',
    season: seasonForDay(1),
    purse: freshPurse(),
    can: freshCan(),
    plots: freshPlots(),
    tool: 'can',
    screen: 'play',
    report: null,
    hover: null,
    mouse: { x: 640, y: 300, insideGarden: false },
    drops: [],
    toast: '',
    toastUntil: 0,
    now: 0,
  };
}

/** Pick a tool: a seed kind, or 'can' for the watering can. */
export function selectTool(game, tool) {
  if (tool === 'can' || CROPS[tool]) game.tool = tool;
}

/** A short message shown at the bottom of the screen. */
export function say(game, text) {
  game.toast = text;
  game.toastUntil = game.now + 2600;
}

/** What the selected tool does to a plot: harvest when ripe, else plant or water. */
export function clickPlot(game, index) {
  unlockAudio();
  const plot = game.plots[index];
  if (!plot) return;
  if (plot.crop && isMature(CROPS[plot.crop], plot.progress)) {
    const cropId = harvestPlot(plot);
    if (cropId) {
      addHarvest(game.purse, cropId);
      playHarvest();
      say(game, `Panen ${CROPS[cropId].name}! Masuk keranjang.`);
    }
    return;
  }
  if (game.tool !== 'can') {
    if (plot.crop) {
      say(game, 'Petak ini sudah ditanami.');
      playError();
      return;
    }
    if (game.purse.seeds[game.tool] <= 0) {
      say(game, `Benih ${CROPS[game.tool].name} habis — beli di toko benih.`);
      playError();
      return;
    }
    if (plantSeed(plot, game.tool)) {
      game.purse.seeds[game.tool] -= 1;
      playPlant();
      say(game, `Menanam ${CROPS[game.tool].name}. Siram supaya tumbuh.`);
    }
    return;
  }
  if (plot.moisture >= 95) {
    say(game, 'Tanah ini sudah basah kuyup.');
    return;
  }
  if (!canWater(game.can)) {
    say(game, 'Penyiram kosong! Isi ulang di sumur.');
    playError();
    return;
  }
  pourCan(game.can);
  waterPlot(plot, WATER_PER_WATERING);
  game.drops.push({ plot: index, x: (Math.random() - 0.5) * 30, y: 0, life: 1 });
  game.drops.push({ plot: index, x: (Math.random() - 0.5) * 40, y: -12, life: 1 });
  game.drops.push({ plot: index, x: (Math.random() - 0.5) * 30, y: -6, life: 1 });
  playWater();
}

/** Buy one seed of a kind at the shop. */
export function buySeedAction(game, cropId) {
  unlockAudio();
  if (buySeed(game.purse, cropId)) {
    selectTool(game, cropId);
    playCoin();
    say(game, `Beli 1 benih ${CROPS[cropId].name}.`);
  } else {
    say(game, 'Koin tidak cukup untuk benih itu.');
    playError();
  }
}

/** Sell the whole basket at today's market prices. */
export function sellAllAction(game) {
  unlockAudio();
  const value = sellHarvest(game.purse, game.season.id);
  if (value > 0) {
    playCoin();
    say(game, `Panen terjual: +${value} koin!`);
  } else {
    say(game, 'Keranjang masih kosong — panen dulu.');
    playError();
  }
  return value;
}

/** Fill the watering can at the well. */
export function refillAction(game) {
  unlockAudio();
  if (game.can.water >= game.can.capacity) {
    say(game, 'Penyiram sudah penuh.');
    return;
  }
  refillCan(game.can);
  playRefill();
  say(game, 'Penyiram terisi penuh dari sumur.');
}

/** End the day: the night grows the garden, then a new morning begins. */
export function endDay(game) {
  unlockAudio();
  if (game.screen !== 'play') return;
  const oldSeason = game.season;
  const night = growOvernight(game.plots, game.season.id, game.weather);
  game.day += 1;
  game.season = seasonForDay(game.day);
  let weather = rollWeather(Math.random);
  if (game.season.id === 'salju' && weather === 'hujan') weather = 'salju';
  game.weather = weather;
  game.screen = 'report';
  game.report = {
    day: game.day - 1,
    grew: night.grew,
    matured: night.matured,
    thirsty: night.thirsty,
    weather: game.weather,
    seasonChanged: game.season.id !== oldSeason.id,
    newSeason: game.season,
    dayOfSeason: dayOfSeason(game.day),
  };
  playSleep();
}

/** Close the morning report and start playing the new day. */
export function closeReport(game) {
  game.screen = 'play';
  game.report = null;
}

/** Advance water-drop particles; called every animation frame. */
export function updateDrops(game, dt) {
  for (const drop of game.drops) {
    drop.y += dt * 0.12;
    drop.life -= dt * 0.002;
  }
  game.drops = game.drops.filter((drop) => drop.life > 0);
}

/** The gardener's goal: earn this many coins before the year ends. */
export function goalProgress(game) {
  return Math.min(1, game.purse.earned / GOAL_COINS);
}

export { CROP_ORDER, harvestCount, harvestValue, CAN_PER_WATERING };
