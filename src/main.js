import { GAME } from './constants.js';
import { Game } from './game.js';
import { Input } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const input = new Input(canvas);
const game = new Game(ctx, input);

let last = performance.now();
let acc = 0;

function frame(now) {
  const elapsed = Math.min(now - last, GAME.maxFrameMs);
  last = now;
  acc += elapsed;
  while (acc >= GAME.fixedStepMs) {
    game.update(GAME.fixedStepMs / 1000);
    acc -= GAME.fixedStepMs;
  }
  input.endFrame();
  game.render();
  requestAnimationFrame(frame);
}

requestAnimationFrame((t) => {
  last = t;
  frame(t);
});
