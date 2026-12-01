// Kebun Senja rendering: everything the player sees is drawn on one canvas —
// the sky and weather, the beds with crops at every stage of growth, the gardener
// holding the watering can, the seed and harvest inventory, and the season calendar.
import { CROPS, CROP_ORDER, growthStage, isMature, sellPrice } from './crops.js';
import { SEASONS, DAYS_PER_YEAR, dayOfYear, dayOfSeason, WEATHER_LABELS } from './seasons.js';
import { BED_ROWS, BED_COLS, MOISTURE_DRY } from './soil.js';
import { harvestCount, harvestValue } from './inventory.js';
import { GOAL_COINS, goalProgress } from './game.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const PLOT_X = 40;
const PLOT_Y = 110;
const PLOT_W = 128;
const PLOT_H = 102;
const PLOT_GAP_X = 8;
const PLOT_GAP_Y = 10;

const PANEL_X = 872;
const PANEL_W = 372;

const SHOP_Y = 136;
const SHOP_CARD_H = 50;
const SHOP_CARD_GAP = 5;

/** How many rows the harvest list shows (at least one: the empty line). */
export function harvestRowCount(game) {
  let count = 0;
  for (const id of CROP_ORDER) if (game.purse.harvest[id] > 0) count += 1;
  return Math.max(1, count);
}

/** Screen rectangle of the sell button, placed under the harvest list. */
export function sellButtonRect(game) {
  const y = 508 + harvestRowCount(game) * 21 + 10;
  return { x: PANEL_X + 8, y, w: PANEL_W - 16, h: 34 };
}

/** Screen rectangle of the goal block, placed under the sell button. */
export function goalBlockY(game) {
  return sellButtonRect(game).y + 46;
}

/** Screen rectangle of a garden plot, for hit testing. */
export function plotRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: PLOT_X + col * (PLOT_W + PLOT_GAP_X),
    y: PLOT_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

/** Screen rectangle of a seed-shop card, for hit testing. */
export function seedCardRect(index) {
  return { x: PANEL_X + 8, y: SHOP_Y + index * (SHOP_CARD_H + SHOP_CARD_GAP), w: PANEL_W - 16, h: SHOP_CARD_H };
}

export function wellRect() {
  return { x: 600, y: 584, w: 248, h: 114 };
}

export function sleepButtonRect() {
  return { x: 1096, y: 10, w: 148, h: 38 };
}

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at a growth stage, rooted at (cx, baseY), about `s` pixels tall. */
export function drawCrop(ctx, cropId, stage, cx, baseY, s) {
  const crop = CROPS[cropId];
  if (!crop) return;
  const t = s / 60;
  if (stage === 0) {
    ellipse(ctx, cx - 8 * t, baseY - 4 * t, 3 * t, 2.5 * t, '#8d5a2b');
    ellipse(ctx, cx + 2 * t, baseY - 6 * t, 3 * t, 2.5 * t, '#8d5a2b');
    ellipse(ctx, cx + 10 * t, baseY - 3 * t, 3 * t, 2.5 * t, '#8d5a2b');
    return;
  }
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3 * t;
  ctx.lineCap = 'round';
  if (cropId === 'bunga') {
    const height = stage === 1 ? 14 : stage === 2 ? 30 : 46;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - height * t);
    ctx.stroke();
    leaf(ctx, cx, baseY - height * 0.5 * t, 16 * t, -0.7, crop.leaf);
    leaf(ctx, cx, baseY - height * 0.7 * t, 16 * t, Math.PI + 0.7, crop.leaf);
    if (stage === 3) {
      const hy = baseY - height * t;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ellipse(ctx, cx + Math.cos(a) * 13 * t, hy + Math.sin(a) * 13 * t, 7 * t, 4.5 * t, crop.fruit);
      }
      ellipse(ctx, cx, hy, 9 * t, 9 * t, '#7c4a12');
    } else if (stage === 2) {
      ellipse(ctx, cx, baseY - height * t, 6 * t, 6 * t, '#a3e635');
    }
    return;
  }
  if (stage === 1) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 12 * t);
    ctx.stroke();
    leaf(ctx, cx, baseY - 10 * t, 14 * t, -0.6, crop.leaf);
    leaf(ctx, cx, baseY - 10 * t, 14 * t, Math.PI + 0.6, crop.leaf);
    return;
  }
  if (cropId === 'wortel' && stage === 3) {
    leaf(ctx, cx - 4 * t, baseY - 12 * t, 18 * t, -1.1, crop.leaf);
    leaf(ctx, cx + 4 * t, baseY - 12 * t, 18 * t, -2.0, crop.leaf);
    leaf(ctx, cx, baseY - 14 * t, 18 * t, -1.57, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 9 * t, baseY - 6 * t);
    ctx.lineTo(cx + 9 * t, baseY - 6 * t);
    ctx.lineTo(cx, baseY + 8 * t);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (cropId === 'selada') {
    const r = stage === 2 ? 14 : 20;
    ellipse(ctx, cx - r * 0.45 * t, baseY - r * 0.5 * t, r * 0.62 * t, r * 0.55 * t, crop.leaf);
    ellipse(ctx, cx + r * 0.45 * t, baseY - r * 0.5 * t, r * 0.62 * t, r * 0.55 * t, '#8ce99a');
    ellipse(ctx, cx, baseY - r * 0.85 * t, r * 0.6 * t, r * 0.55 * t, crop.fruit);
    return;
  }
  if (cropId === 'labu') {
    leaf(ctx, cx - 14 * t, baseY - 8 * t, 22 * t, -0.5, crop.leaf);
    leaf(ctx, cx + 14 * t, baseY - 8 * t, 22 * t, Math.PI + 0.5, crop.leaf);
    leaf(ctx, cx, baseY - 16 * t, 20 * t, -1.57, crop.leaf);
    if (stage === 3) {
      ellipse(ctx, cx, baseY - 10 * t, 20 * t, 15 * t, crop.fruit);
      ctx.strokeStyle = '#d9480f';
      ctx.lineWidth = 1.5 * t;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 24 * t);
      ctx.quadraticCurveTo(cx - 6 * t, baseY - 10 * t, cx, baseY + 4 * t);
      ctx.moveTo(cx, baseY - 24 * t);
      ctx.quadraticCurveTo(cx + 6 * t, baseY - 10 * t, cx, baseY + 4 * t);
      ctx.stroke();
    }
    return;
  }
  // tomat: bushy plant, red fruit when mature.
  leaf(ctx, cx - 12 * t, baseY - 10 * t, 20 * t, -0.7, crop.leaf);
  leaf(ctx, cx + 12 * t, baseY - 10 * t, 20 * t, Math.PI + 0.7, crop.leaf);
  leaf(ctx, cx, baseY - 20 * t, 20 * t, -1.57, crop.leaf);
  ellipse(ctx, cx - 10 * t, baseY - 12 * t, 11 * t, 10 * t, crop.leaf);
  ellipse(ctx, cx + 10 * t, baseY - 12 * t, 11 * t, 10 * t, crop.leaf);
  if (stage === 3) {
    ellipse(ctx, cx - 12 * t, baseY - 8 * t, 6 * t, 6 * t, crop.fruit);
    ellipse(ctx, cx + 11 * t, baseY - 10 * t, 6 * t, 6 * t, crop.fruit);
    ellipse(ctx, cx, baseY - 20 * t, 6.5 * t, 6.5 * t, crop.fruit);
  } else if (stage === 2) {
    ellipse(ctx, cx - 8 * t, baseY - 10 * t, 3.5 * t, 3.5 * t, '#94d82d');
    ellipse(ctx, cx + 8 * t, baseY - 12 * t, 3.5 * t, 3.5 * t, '#94d82d');
  }
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** The watering can the gardener holds, drawn at (x, y) at size `s`. */
export function drawWateringCan(ctx, x, y, s) {
  const t = s / 40;
  ctx.fillStyle = '#4dabf7';
  roundRect(ctx, x - 14 * t, y - 10 * t, 28 * t, 20 * t, 4 * t);
  ctx.fill();
  ctx.fillStyle = '#339af0';
  ctx.beginPath();
  ctx.moveTo(x + 12 * t, y - 6 * t);
  ctx.lineTo(x + 26 * t, y - 16 * t);
  ctx.lineTo(x + 30 * t, y - 12 * t);
  ctx.lineTo(x + 14 * t, y + 2 * t);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x + 29 * t, y - 13 * t, 4 * t, 3 * t, '#1971c2');
  ctx.strokeStyle = '#1971c2';
  ctx.lineWidth = 3 * t;
  ctx.beginPath();
  ctx.arc(x - 15 * t, y, 8 * t, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
}

/** A small seed pouch, drawn at (x, y) at size `s`. */
export function drawSeedPouch(ctx, x, y, s, color) {
  const t = s / 40;
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.moveTo(x - 12 * t, y - 12 * t);
  ctx.quadraticCurveTo(x - 16 * t, y + 8 * t, x - 8 * t, y + 14 * t);
  ctx.lineTo(x + 8 * t, y + 14 * t);
  ctx.quadraticCurveTo(x + 16 * t, y + 8 * t, x + 12 * t, y - 12 * t);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 2 * t;
  ctx.beginPath();
  ctx.moveTo(x - 12 * t, y - 8 * t);
  ctx.lineTo(x + 12 * t, y - 8 * t);
  ctx.stroke();
  ellipse(ctx, x - 4 * t, y + 2 * t, 3 * t, 3 * t, color);
  ellipse(ctx, x + 4 * t, y + 4 * t, 3 * t, 3 * t, color);
}

function drawSky(ctx, game, t) {
  const season = game.season;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.55, '#e8f5d8');
  grad.addColorStop(1, '#cfe8a8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun, low in the west at dusk over the garden.
  ellipse(ctx, 1120, 84, 30, 30, '#ffd43b');
  ellipse(ctx, 1120, 84, 38, 38, 'rgba(255, 212, 59, 0.25)');
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((t * 0.008 + i * 430) % 1400) - 60;
    const cy = 46 + i * 26;
    ellipse(ctx, cx, cy, 42, 14, 'rgba(255, 255, 255, 0.85)');
    ellipse(ctx, cx + 28, cy + 4, 34, 12, 'rgba(255, 255, 255, 0.85)');
  }
  // Distant hills.
  ctx.fillStyle = '#a9d18e';
  ctx.beginPath();
  ctx.moveTo(0, 130);
  ctx.quadraticCurveTo(300, 84, 640, 126);
  ctx.quadraticCurveTo(980, 168, 1280, 110);
  ctx.lineTo(1280, 170);
  ctx.lineTo(0, 170);
  ctx.closePath();
  ctx.fill();
}

function drawWeatherOverlay(ctx, game, t) {
  if (game.weather === 'hujan') {
    ctx.strokeStyle = 'rgba(51, 154, 240, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 97 + t * 0.35) % 1300;
      const y = (i * 61 + t * 0.9) % 720;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 16);
      ctx.stroke();
    }
  } else if (game.weather === 'salju') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 36; i += 1) {
      const x = (i * 113 + t * 0.05) % 1300;
      const y = (i * 71 + t * 0.16) % 720;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHud(ctx, game) {
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(60, 42, 20, 0.92)';
  roundRect(ctx, 0, 0, VIEW_W, 58, 0);
  ctx.fill();
  ctx.fillStyle = '#ffe8a3';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Kebun Senja', 20, 30);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd43b';
  ctx.fillText(`🪙 ${game.purse.coins}`, 250, 30);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Hari ${game.day}`, 400, 30);
  ctx.fillStyle = game.season.color;
  ctx.fillText(`Musim ${game.season.name} · hari ${dayOfSeason(game.day)}/7`, 510, 30);
  ctx.fillStyle = '#a5d8ff';
  const weatherLabel = WEATHER_LABELS[game.weather] || game.weather;
  ctx.fillText(weatherLabel, 780, 30);
  ctx.fillStyle = '#8ce99a';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`Panen ${harvestCount(game.purse)} · Total ${game.purse.earned} koin`, 885, 30);
  // Sleep button.
  const sleep = sleepButtonRect();
  const hoverSleep = game.hover && game.hover.kind === 'sleep';
  ctx.fillStyle = hoverSleep ? '#9775fa' : '#7048e8';
  roundRect(ctx, sleep.x, sleep.y, sleep.w, sleep.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 Tidur (Space)', sleep.x + sleep.w / 2, sleep.y + sleep.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawCalendar(ctx, game) {
  ctx.save();
  const x0 = 36;
  const y0 = 66;
  const cellW = (VIEW_W - 72) / DAYS_PER_YEAR;
  const cellH = 30;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let d = 1; d <= DAYS_PER_YEAR; d += 1) {
    const seasonIndex = Math.floor((d - 1) / 7);
    const season = SEASONS[seasonIndex];
    const x = x0 + (d - 1) * cellW;
    const isToday = dayOfYear(game.day) === d;
    ctx.fillStyle = isToday ? season.dark : season.color;
    roundRect(ctx, x + 1, y0, cellW - 2, cellH, 5);
    ctx.fill();
    ctx.fillStyle = isToday ? '#ffffff' : '#3b2f1e';
    ctx.fillText(String(d), x + cellW / 2, y0 + cellH / 2 + 1);
    if (isToday) drawStar(ctx, x + cellW - 8, y0 + 7, 5, '#ffd43b');
  }
  ctx.fillStyle = '#3b2f1e';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  let labelX = x0;
  for (const season of SEASONS) {
    ctx.fillText(season.name, labelX + 4, y0 + cellH + 12);
    labelX += cellW * 7;
  }
  ctx.textAlign = 'right';
  ctx.fillText('Kalender musim — hari ini berbintang', VIEW_W - 36, y0 + cellH + 12);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawBeds(ctx, game, t) {
  for (let i = 0; i < game.plots.length; i += 1) {
    const plot = game.plots[i];
    const r = plotRect(i);
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 16;
    const damp = plot.moisture / 100;
    const soilLight = Math.round(176 - damp * 70);
    const soilMid = Math.round(141 - damp * 60);
    ctx.fillStyle = `rgb(${soilLight}, ${soilMid}, 104)`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 60, 20, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(90, 60, 20, 0.25)';
    ctx.lineWidth = 1;
    for (let f = 1; f <= 3; f += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (f * r.h) / 4);
      ctx.lineTo(r.x + r.w - 8, r.y + (f * r.h) / 4);
      ctx.stroke();
    }
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      const stage = growthStage(crop, plot.progress);
      const mature = isMature(crop, plot.progress);
      if (mature) {
        ctx.strokeStyle = `rgba(255, 212, 59, ${0.6 + 0.4 * Math.sin(t * 0.006)})`;
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
        ctx.stroke();
      }
      drawCrop(ctx, plot.crop, stage, cx, baseY, 60);
      if (mature) {
        drawStar(ctx, r.x + r.w - 16, r.y + 16, 7, '#ffd43b');
        ctx.fillStyle = '#3b2f1e';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SIAP PANEN', cx, r.y + 13);
        ctx.textAlign = 'left';
      }
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('petak kosong', cx, r.y + r.h / 2);
      ctx.textAlign = 'left';
    }
    // Dry soil cracks.
    if (plot.moisture < MOISTURE_DRY) {
      ctx.strokeStyle = 'rgba(60, 35, 10, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r.x + 20, r.y + r.h - 26);
      ctx.lineTo(r.x + 34, r.y + r.h - 14);
      ctx.lineTo(r.x + 48, r.y + r.h - 22);
      ctx.moveTo(r.x + r.w - 50, r.y + r.h - 20);
      ctx.lineTo(r.x + r.w - 34, r.y + r.h - 12);
      ctx.stroke();
    }
    // Moisture bar.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    roundRect(ctx, r.x + 10, r.y + r.h - 9, r.w - 20, 5, 2);
    ctx.fill();
    ctx.fillStyle = '#4dabf7';
    roundRect(ctx, r.x + 10, r.y + r.h - 9, (r.w - 20) * damp, 5, 2);
    ctx.fill();
    // Hover highlight.
    if (game.hover && game.hover.kind === 'plot' && game.hover.index === i) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
      ctx.stroke();
    }
  }
  // Water drops falling on a freshly watered plot.
  for (const drop of game.drops) {
    const r = plotRect(drop.plot);
    const x = r.x + r.w / 2 + drop.x;
    const y = r.y + 20 + drop.y;
    ctx.fillStyle = `rgba(77, 171, 247, ${Math.max(0, drop.life)})`;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGardener(ctx, game, t) {
  const x = game.gardenerX ?? 300;
  const y = 690;
  const bob = Math.sin(t * 0.004) * 2;
  // Legs and body.
  ctx.fillStyle = '#5c7cfa';
  roundRect(ctx, x - 14, y - 34 + bob, 28, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#795548';
  ctx.fillRect(x - 12, y - 6, 8, 8);
  ctx.fillRect(x + 4, y - 6, 8, 8);
  // Head and straw hat.
  ellipse(ctx, x, y - 44 + bob, 13, 13, '#ffdbac');
  ctx.fillStyle = '#e9c46a';
  ellipse(ctx, x, y - 52 + bob, 20, 5, '#e9c46a');
  ellipse(ctx, x, y - 56 + bob, 11, 6, '#f4d35e');
  ctx.fillStyle = '#3b2f1e';
  ctx.beginPath();
  ctx.arc(x - 5, y - 44 + bob, 1.6, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 44 + bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Arms hold the tool out in front.
  ctx.strokeStyle = '#ffdbac';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 28 + bob);
  ctx.lineTo(x + 30, y - 18 + bob);
  ctx.stroke();
  if (game.tool === 'can') {
    drawWateringCan(ctx, x + 44, y - 20 + bob, 44);
  } else {
    const crop = CROPS[game.tool];
    drawSeedPouch(ctx, x + 44, y - 20 + bob, 44, crop ? crop.fruit : '#7ed957');
  }
  // A short label above the gardener's head: what is in hand right now.
  const label = game.tool === 'can' ? '💧 Penyiram' : `🌱 Benih ${CROPS[game.tool] ? CROPS[game.tool].name : ''}`;
  ctx.font = 'bold 13px system-ui, sans-serif';
  const labelW = ctx.measureText(label).width + 20;
  const labelX = Math.max(8, Math.min(VIEW_W - labelW - 8, x - labelW / 2));
  ctx.fillStyle = 'rgba(20, 16, 8, 0.85)';
  roundRect(ctx, labelX, y - 92 + bob, labelW, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe8a3';
  ctx.textAlign = 'center';
  ctx.fillText(label, labelX + labelW / 2, y - 75 + bob);
  ctx.textAlign = 'left';
}

function drawWell(ctx, game) {
  const r = wellRect();
  const hover = game.hover && game.hover.kind === 'well';
  ctx.fillStyle = hover ? '#ffe8a3' : '#fff3bf';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Stone well.
  ctx.fillStyle = '#868e96';
  roundRect(ctx, r.x + 16, r.y + 46, 90, 56, 8);
  ctx.fill();
  ctx.fillStyle = '#495057';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(r.x + 22 + i * 28, r.y + 58, 20, 4);
    ctx.fillRect(r.x + 22 + i * 28, r.y + 80, 20, 4);
  }
  ellipse(ctx, r.x + 61, r.y + 50, 42, 8, '#1971c2');
  // Roof posts and roof.
  ctx.fillStyle = '#795548';
  ctx.fillRect(r.x + 22, r.y + 10, 6, 40);
  ctx.fillRect(r.x + 94, r.y + 10, 6, 40);
  ctx.fillStyle = '#e03131';
  ctx.beginPath();
  ctx.moveTo(r.x + 8, r.y + 16);
  ctx.lineTo(r.x + 61, r.y - 6);
  ctx.lineTo(r.x + 114, r.y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b2f1e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('💧 Sumur', r.x + 128, r.y + 28);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Klik untuk mengisi', r.x + 128, r.y + 48);
  ctx.fillText('penyiram sampai', r.x + 128, r.y + 66);
  ctx.fillText('penuh.', r.x + 128, r.y + 84);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = '#1971c2';
  ctx.fillText(`Air: ${game.can.water}/${game.can.capacity}`, r.x + 128, r.y + 104);
}

function drawPanel(ctx, game) {
  ctx.fillStyle = 'rgba(255, 248, 230, 0.96)';
  roundRect(ctx, PANEL_X, 110, PANEL_W, 602, 14);
  ctx.fill();
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3b2f1e';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Toko Benih — klik untuk beli', PANEL_X + 14, 130);
  // Seed shop cards.
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedCardRect(i);
    const selected = game.tool === id;
    const inSeason = crop.season === game.season.id;
    const afford = game.purse.coins >= crop.seedPrice;
    ctx.fillStyle = selected ? '#d3f9d8' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#2b8a3e' : '#dee2e6';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawCrop(ctx, id, 2, r.x + 30, r.y + 40, 36);
    ctx.fillStyle = '#3b2f1e';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(crop.name, r.x + 56, r.y + 19);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#868e96';
    ctx.fillText(`${crop.days} hari · jual ${sellPrice(crop, game.season.id)} koin`, r.x + 56, r.y + 36);
    ctx.fillStyle = inSeason ? '#2b8a3e' : '#868e96';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(inSeason ? '★ musimnya!' : `musim ${crop.season === 'semi' ? 'Semi' : crop.season === 'panas' ? 'Panas' : crop.season === 'gugur' ? 'Gugur' : 'Salju'}`, r.x + 210, r.y + 19);
    ctx.fillStyle = afford ? '#1971c2' : '#e03131';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`🪙 ${crop.seedPrice}`, r.x + r.w - 12, r.y + 19);
    ctx.fillStyle = '#3b2f1e';
    ctx.fillText(`× ${game.purse.seeds[id]}`, r.x + r.w - 12, r.y + 37);
    ctx.textAlign = 'left';
    if (game.hover && game.hover.kind === 'seed' && game.hover.id === id) {
      ctx.strokeStyle = '#7048e8';
      ctx.lineWidth = 2;
      roundRect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 10);
      ctx.stroke();
    }
  });
  // Watering can row: icon, water bar, level, and where to refill.
  const canY = 424;
  ctx.fillStyle = '#3b2f1e';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🪣 Penyiram', PANEL_X + 14, canY);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#868e96';
  ctx.fillText('isi ulang di sumur (klik sumur)', PANEL_X + 128, canY);
  drawWateringCan(ctx, PANEL_X + 34, canY + 24, 38);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  roundRect(ctx, PANEL_X + 62, canY + 16, 240, 13, 6);
  ctx.fill();
  ctx.fillStyle = '#4dabf7';
  roundRect(ctx, PANEL_X + 62, canY + 16, 240 * (game.can.water / game.can.capacity), 13, 6);
  ctx.fill();
  ctx.fillStyle = '#1971c2';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`${game.can.water}/${game.can.capacity}`, PANEL_X + 310, canY + 28);
  // Harvest basket.
  const harvY = 486;
  ctx.fillStyle = '#3b2f1e';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🧺 Keranjang Panen', PANEL_X + 14, harvY);
  ctx.font = '13px system-ui, sans-serif';
  let rowY = harvY + 22;
  let anyHarvest = false;
  for (const id of CROP_ORDER) {
    const count = game.purse.harvest[id];
    if (count === 0) continue;
    anyHarvest = true;
    const crop = CROPS[id];
    drawCrop(ctx, id, 3, PANEL_X + 30, rowY + 6, 24);
    ctx.fillStyle = '#3b2f1e';
    ctx.fillText(`${crop.name} × ${count}`, PANEL_X + 48, rowY + 6);
    ctx.textAlign = 'right';
    ctx.fillText(`${count * sellPrice(crop, game.season.id)} koin`, PANEL_X + PANEL_W - 16, rowY + 6);
    ctx.textAlign = 'left';
    rowY += 21;
  }
  if (!anyHarvest) {
    ctx.fillStyle = '#868e96';
    ctx.fillText('Belum ada panen — tunggu tanaman matang, lalu klik.', PANEL_X + 14, rowY + 2);
    rowY += 21;
  }
  // Sell button.
  const sell = sellButtonRect(game);
  const value = harvestValue(game.purse, game.season.id);
  const hoverSell = game.hover && game.hover.kind === 'sell';
  ctx.fillStyle = value > 0 ? (hoverSell ? '#40c057' : '#2f9e44') : '#adb5bd';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(value > 0 ? `💰 Jual Semua — ${value} koin (S)` : '💰 Jual Semua (S)', sell.x + sell.w / 2, sell.y + sell.h / 2 + 1);
  ctx.textAlign = 'left';
  // Goal.
  const goalY = goalBlockY(game);
  ctx.fillStyle = '#3b2f1e';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(`🎯 Target: ${GOAL_COINS} koin sebelum akhir tahun`, PANEL_X + 14, goalY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  roundRect(ctx, PANEL_X + 14, goalY + 8, PANEL_W - 28, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd43b';
  roundRect(ctx, PANEL_X + 14, goalY + 8, (PANEL_W - 28) * goalProgress(game), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#868e96';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Terkumpul ${game.purse.earned} koin dari penjualan.`, PANEL_X + 14, goalY + 30);
}

function drawReport(ctx, game) {
  ctx.fillStyle = 'rgba(20, 16, 8, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 520;
  const h = 300;
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 2;
  ctx.stroke();
  const rep = game.report;
  ctx.fillStyle = '#3b2f1e';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`🌙 Hari ${rep.day} selesai`, VIEW_W / 2, y + 44);
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    `🌱 ${rep.grew} tanaman tumbuh semalam.`,
    `✨ ${rep.matured} tanaman matang dan siap panen.`,
    rep.thirsty > 0 ? `💧 ${rep.thirsty} tanaman kehausan — siram pagi ini.` : '💧 Semua tanaman cukup air.',
    `🌤️ Cuaca besok: ${WEATHER_LABELS[rep.weather] || rep.weather}.`,
  ];
  if (rep.seasonChanged) lines.push(`🍂 Musim berganti menjadi ${rep.newSeason.name}!`);
  lines.forEach((line, i) => ctx.fillText(line, x + 36, y + 92 + i * 30));
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Klik atau tekan Space untuk memulai hari berikutnya', VIEW_W / 2, y + h - 28);
  ctx.textAlign = 'left';
}

function drawToast(ctx, game) {
  if (!game.toast || game.now > game.toastUntil) return;
  ctx.font = 'bold 15px system-ui, sans-serif';
  const w = ctx.measureText(game.toast).width + 32;
  const x = (VIEW_W - w) / 2;
  const y = 552;
  ctx.fillStyle = 'rgba(20, 16, 8, 0.8)';
  roundRect(ctx, x, y, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(game.toast, VIEW_W / 2, y + 14);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawCursor(ctx, game) {
  if (!game.mouse || game.mouse.x === undefined) return;
  const { x, y } = game.mouse;
  if (game.tool === 'can') {
    drawWateringCan(ctx, x + 16, y - 6, 36);
  } else {
    const crop = CROPS[game.tool];
    drawSeedPouch(ctx, x + 16, y - 6, 36, crop ? crop.fruit : '#7ed957');
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.stroke();
}

/** Draw the whole game for this animation frame. */
export function render(ctx, game, t) {
  game.now = t;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, game, t);
  drawWeatherOverlay(ctx, game, t);
  drawCalendar(ctx, game);
  drawBeds(ctx, game, t);
  drawGardener(ctx, game, t);
  drawWell(ctx, game);
  drawPanel(ctx, game);
  drawHud(ctx, game);
  ctx.fillStyle = '#3b2f1e';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Klik petak: tanam / siram / panen · 1-5 pilih benih · 6 penyiram · Space tidur · S jual · M suara', 40, 712);
  drawToast(ctx, game);
  if (game.screen === 'report') drawReport(ctx, game);
  if (game.screen === 'play') drawCursor(ctx, game);
}
