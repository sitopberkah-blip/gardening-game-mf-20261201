// Kebun Senja input: mouse clicks on plots, the shop, the well and the buttons,
// and the keyboard (1-5 seeds, 6 watering can, Space sleep, S sell, M mute).
import { CROP_ORDER } from './crops.js';
import { plotRect, seedCardRect, sellButtonRect, wellRect, sleepButtonRect } from './render.js';
import {
  selectTool,
  clickPlot,
  buySeedAction,
  sellAllAction,
  refillAction,
  endDay,
  closeReport,
} from './game.js';
import { setMuted, isMuted, unlockAudio } from './audio.js';

function pointIn(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/** Where the mouse is pointing, for hover highlights and the gardener. */
export function hoverAt(game, x, y) {
  if (pointIn(sleepButtonRect(), x, y)) return { kind: 'sleep' };
  for (let i = 0; i < 24; i += 1) {
    if (pointIn(plotRect(i), x, y)) return { kind: 'plot', index: i };
  }
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (pointIn(seedCardRect(i), x, y)) return { kind: 'seed', id: CROP_ORDER[i] };
  }
  if (pointIn(sellButtonRect(game), x, y)) return { kind: 'sell' };
  if (pointIn(wellRect(), x, y)) return { kind: 'well' };
  return null;
}

/** What a click at canvas coordinates (x, y) does. */
export function clickAt(game, x, y) {
  unlockAudio();
  if (game.screen === 'report') {
    closeReport(game);
    return;
  }
  const hover = hoverAt(game, x, y);
  if (!hover) return;
  if (hover.kind === 'sleep') {
    endDay(game);
    return;
  }
  if (hover.kind === 'plot') {
    clickPlot(game, hover.index);
    return;
  }
  if (hover.kind === 'seed') {
    buySeedAction(game, hover.id);
    return;
  }
  if (hover.kind === 'sell') {
    sellAllAction(game);
    return;
  }
  if (hover.kind === 'well') {
    refillAction(game);
  }
}

/** Keyboard shortcuts. Returns true when the key was handled. */
export function keyDown(game, key) {
  unlockAudio();
  if (key === ' ') {
    if (game.screen === 'report') closeReport(game);
    else endDay(game);
    return true;
  }
  if (game.screen !== 'play') return false;
  if (key >= '1' && key <= '5') {
    selectTool(game, CROP_ORDER[Number(key) - 1]);
    return true;
  }
  if (key === '6' || key === 'c' || key === 'C') {
    selectTool(game, 'can');
    return true;
  }
  if (key === 's' || key === 'S') {
    sellAllAction(game);
    return true;
  }
  if (key === 'm' || key === 'M') {
    setMuted(!isMuted());
    return true;
  }
  return false;
}

/** Wire a canvas element to a game: mouse moves, clicks and keys. */
export function attachInput(canvas, game) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    const pos = toCanvas(event);
    game.mouse.x = pos.x;
    game.mouse.y = pos.y;
    game.hover = hoverAt(game, pos.x, pos.y);
    if (pos.x >= 40 && pos.x <= 848 && pos.y >= 110 && pos.y <= 560) {
      game.gardenerX = Math.max(90, Math.min(800, pos.x));
    }
  });
  canvas.addEventListener('click', (event) => {
    const pos = toCanvas(event);
    game.mouse.x = pos.x;
    game.mouse.y = pos.y;
    clickAt(game, pos.x, pos.y);
  });
  window.addEventListener('keydown', (event) => {
    if (keyDown(game, event.key)) event.preventDefault();
  });
}
