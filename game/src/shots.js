// Screenshot scenes behind ?shot=cover|planting|harvest|season. Each scene builds a
// real game state — the same plots, purse and calendar the player would reach by
// playing — and poses the gardener and the tool so the frame shows the garden at
// its most complete. Nothing here is drawn by hand: the frame is the game itself.
import { CROPS } from './crops.js';
import { seasonForDay } from './seasons.js';

/** Fill the plots from a layout: [cropId or null, progress in days, moisture]. */
function layOut(game, layout) {
  for (let i = 0; i < game.plots.length; i += 1) {
    const [cropId, progress, moisture] = layout[i] || [null, 0, 50];
    game.plots[i] = { crop: cropId, progress, moisture };
  }
}

function setDay(game, day, weather) {
  game.day = day;
  game.season = seasonForDay(day);
  game.weather = weather;
}

/** Cover: a summer morning, beds at every stage, can in hand, basket half full. */
function stageCover(game) {
  setDay(game, 10, 'cerah');
  game.purse.coins = 128;
  game.purse.earned = 96;
  game.purse.seeds = { selada: 2, wortel: 3, bunga: 2, tomat: 2, labu: 1 };
  game.purse.harvest = { selada: 2, wortel: 1, bunga: 0, tomat: 3, labu: 0 };
  game.can.water = 60;
  game.tool = 'can';
  game.mouse = { x: 512, y: 300 };
  game.gardenerX = 512;
  game.hover = { kind: 'plot', index: 9 };
  layOut(game, [
    ['selada', 2, 80], ['selada', 1.4, 70], ['wortel', 2.4, 85], ['wortel', 0.6, 40], ['bunga', 3, 90], ['bunga', 1.2, 55],
    ['tomat', 4, 75], ['tomat', 2.8, 65], ['tomat', 1.1, 45], ['labu', 4.2, 80], ['labu', 1.8, 60], ['labu', 0.4, 35],
    ['selada', 0.4, 50], ['wortel', 3, 70], ['bunga', 1.8, 60], ['tomat', 3.6, 85], [null, 0, 45], ['labu', 5.4, 75],
    ['selada', 1.8, 65], ['wortel', 1.5, 55], [null, 0, 30], ['bunga', 2.6, 70], ['tomat', 0.5, 40], ['labu', 6, 90],
  ]);
  game.drops = [
    { plot: 9, x: -10, y: 0, life: 1 },
    { plot: 9, x: 8, y: -10, life: 0.9 },
    { plot: 9, x: 0, y: -18, life: 0.8 },
  ];
  game.toast = 'Siram tanaman yang kehausan sebelum tidur!';
  game.toastUntil = 1e9;
}

/** Planting: a spring morning, fresh beds, sprouts coming up, seeds in hand. */
function stagePlanting(game) {
  setDay(game, 2, 'cerah');
  game.purse.coins = 52;
  game.purse.earned = 12;
  game.purse.seeds = { selada: 5, wortel: 4, bunga: 3, tomat: 2, labu: 1 };
  game.purse.harvest = { selada: 0, wortel: 0, bunga: 0, tomat: 0, labu: 0 };
  game.can.water = 100;
  game.tool = 'selada';
  game.mouse = { x: 300, y: 380 };
  game.gardenerX = 300;
  game.hover = { kind: 'plot', index: 14 };
  layOut(game, [
    ['selada', 0.5, 60], ['selada', 0.2, 55], [null, 0, 50], [null, 0, 50], ['wortel', 0.8, 65], [null, 0, 45],
    ['tomat', 0.4, 60], [null, 0, 50], [null, 0, 50], ['bunga', 0.6, 60], [null, 0, 40], [null, 0, 50],
    [null, 0, 50], ['selada', 1.1, 70], [null, 0, 50], [null, 0, 45], [null, 0, 50], ['wortel', 0.3, 55],
    [null, 0, 45], [null, 0, 50], ['bunga', 0.2, 55], [null, 0, 50], [null, 0, 50], [null, 0, 40],
  ]);
  game.toast = 'Pilih benih, klik petak kosong untuk menanam.';
  game.toastUntil = 1e9;
}

/** Harvest: an autumn afternoon, pumpkins and tomatoes ripe, basket full. */
function stageHarvest(game) {
  setDay(game, 18, 'berawan');
  game.purse.coins = 214;
  game.purse.earned = 187;
  game.purse.seeds = { selada: 1, wortel: 2, bunga: 1, tomat: 1, labu: 2 };
  game.purse.harvest = { selada: 3, wortel: 4, bunga: 2, tomat: 5, labu: 2 };
  game.can.water = 40;
  game.tool = 'can';
  game.mouse = { x: 640, y: 230 };
  game.gardenerX = 640;
  game.hover = { kind: 'plot', index: 4 };
  layOut(game, [
    ['labu', 6, 70], ['tomat', 4, 65], ['wortel', 3, 60], ['selada', 2, 55], ['labu', 6, 75], ['tomat', 4, 70],
    ['bunga', 3, 60], ['wortel', 3, 65], ['tomat', 4, 60], ['labu', 5.2, 70], ['selada', 2, 50], ['wortel', 2.4, 55],
    ['tomat', 3.8, 65], ['labu', 6, 80], [null, 0, 40], ['bunga', 3, 60], ['wortel', 3, 55], ['selada', 1.6, 50],
    ['labu', 4.8, 65], ['tomat', 4, 70], ['wortel', 2.8, 60], [null, 0, 35], ['bunga', 2.6, 55], ['tomat', 3.2, 60],
  ]);
  game.toast = 'Labu dan tomat matang! Klik untuk memanen.';
  game.toastUntil = 1e9;
}

/** Season: a snowy winter day, the calendar deep in Salju, hardy sprouts waiting. */
function stageSeason(game) {
  setDay(game, 24, 'salju');
  game.purse.coins = 96;
  game.purse.earned = 164;
  game.purse.seeds = { selada: 2, wortel: 3, bunga: 0, tomat: 1, labu: 1 };
  game.purse.harvest = { selada: 1, wortel: 2, bunga: 0, tomat: 0, labu: 1 };
  game.can.water = 80;
  game.tool = 'wortel';
  game.mouse = { x: 420, y: 460 };
  game.gardenerX = 420;
  game.hover = { kind: 'plot', index: 20 };
  layOut(game, [
    ['wortel', 1.2, 70], ['selada', 0.8, 65], [null, 0, 60], ['wortel', 2.1, 70], [null, 0, 55], ['labu', 2.4, 65],
    [null, 0, 60], ['wortel', 0.6, 55], ['selada', 1.4, 70], [null, 0, 60], ['tomat', 1.8, 65], [null, 0, 55],
    ['wortel', 2.6, 75], [null, 0, 60], ['labu', 3.1, 70], [null, 0, 55], ['selada', 0.5, 60], ['wortel', 1.7, 65],
    [null, 0, 60], ['wortel', 2.2, 70], ['labu', 1.1, 60], [null, 0, 55], ['selada', 1.9, 65], [null, 0, 60],
  ]);
  game.toast = 'Musim Salju: tanaman tumbuh setengah kecepatan.';
  game.toastUntil = 1e9;
}

/**
 * Set the game to a named screenshot scene. Unknown names fall back to the cover.
 */
export function stageShot(name, game) {
  game.screen = 'play';
  game.report = null;
  game.drops = [];
  if (name === 'planting') stagePlanting(game);
  else if (name === 'harvest') stageHarvest(game);
  else if (name === 'season') stageSeason(game);
  else stageCover(game);
  return game;
}

export { CROPS };
