// BLOOMWARD boot: wires input, world and renderer into one loop.
// Restarts are instant — R or ENTER puts a fresh drone on the field
// in the same frame, no loading, no menus in between.

import { makeInput } from './input.js';
import { runSeed } from './random.js';
import { drawWorld } from './render.js';
import { stagedScene } from './shots.js';
import { makeWorld, startRun, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = makeInput(canvas);

const shotName = new URLSearchParams(window.location.search).get('shot');
const state = shotName ? stagedScene(shotName) : makeWorld(runSeed());
let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  const { world } = state;

  if (!shotName) {
    if (world.phase === 'title' && (input.takePressed('enter') || input.mouse.down)) {
      startRun(state);
    } else if (world.phase === 'gameover' && (input.takePressed('r') || input.takePressed('enter'))) {
      startRun(state);
    } else if (world.phase === 'playing' && input.takePressed('r')) {
      startRun(state);
    } else if (world.phase === 'playing' && input.takePressed('p')) {
      world.phase = 'paused';
    } else if (world.phase === 'paused' && input.takePressed('p')) {
      world.phase = 'playing';
    }
    if (world.phase === 'playing' || world.phase === 'title') updateWorld(state, input, dt);
  }

  drawWorld(ctx, world);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
