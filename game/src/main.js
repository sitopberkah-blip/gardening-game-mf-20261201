// Kebun Senja bootstrap: size the canvas, build a fresh game (or stage a screenshot
// scene from ?shot=), and run the animation loop. The loop only draws: the rules
// live in game.js, the pictures in render.js, and input in input.js.
import { createGame, updateDrops } from './game.js';
import { render, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const game = createGame();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, game);
else {
  game.toast = 'Selamat datang di Kebun Senja! Tanam, siram, panen.';
  game.toastUntil = 6000;
}

attachInput(canvas, game);

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  updateDrops(game, dt);
  render(ctx, game, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screen-reader status line: what the game shows, in words.
const status = document.getElementById('status');
setInterval(() => {
  if (!status) return;
  status.textContent = `Kebun Senja: hari ${game.day}, musim ${game.season.name}, ${game.purse.coins} koin, penyiram ${game.can.water} persen.`;
}, 2000);
