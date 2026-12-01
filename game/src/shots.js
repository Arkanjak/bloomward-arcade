// Staged scenes for the entry's screenshots. Opening the game with
// ?shot=1..4 freezes a seeded, hand-placed moment of real gameplay —
// the same world and renderer the player sees, arranged so each frame
// shows a different part of the game at a glance.

import { makeWorld } from './world.js';

function placeEnemy(world, kind, x, y, health) {
  world.enemies.push({
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    health: health ?? 3,
    radius: kind === 'warden' ? 44 : kind === 'spinner' ? 17 : 13,
    age: 1.2,
    phase: x * 0.01,
    shotTimer: 9,
    flash: 0,
  });
}

function baseScene(seed, wave, score, lives, multiplier) {
  const state = makeWorld(seed);
  const { world } = state;
  world.phase = 'playing';
  world.wave = wave;
  world.score = score;
  world.lives = lives;
  world.multiplier = multiplier;
  world.coreHealth = 82;
  world.time = 12.4;
  world.banner = '';
  world.bannerTime = 0;
  world.ship.x = 470;
  world.ship.y = 470;
  return state;
}

export function stagedScene(name) {
  if (name === '1') {
    const state = baseScene(101, 3, 18450, 3, 3);
    const { world } = state;
    placeEnemy(world, 'drifter', 210, 150, 1);
    placeEnemy(world, 'drifter', 330, 110, 1);
    placeEnemy(world, 'drifter', 620, 140, 1);
    placeEnemy(world, 'drifter', 760, 190, 1);
    placeEnemy(world, 'diver', 540, 230, 2);
    placeEnemy(world, 'spinner', 150, 280, 4);
    world.bullets.push({ x: 463, y: 380, vy: 0 }, { x: 477, y: 340, vy: 0 }, { x: 463, y: 300, vy: 0 });
    world.pollen.push({ x: 420, y: 330, vy: 0, age: 0, spin: 1 }, { x: 560, y: 290, vy: 0, age: 0, spin: 2 });
    world.floaters.push({ x: 540, y: 210, text: '+300 CLOSE!', color: '#ffd75e', age: 0.2, life: 0.9 });
    return state;
  }
  if (name === '2') {
    const state = baseScene(202, 5, 42700, 2, 5);
    const { world } = state;
    world.banner = 'WAVE 5 — THE HOLLOW WARDEN';
    world.bannerTime = 2;
    placeEnemy(world, 'warden', 480, 120, 42);
    placeEnemy(world, 'drifter', 180, 210, 1);
    placeEnemy(world, 'drifter', 800, 230, 1);
    placeEnemy(world, 'spinner', 260, 320, 5);
    world.enemyShots.push({ x: 430, y: 210, vx: 0, vy: 0 }, { x: 480, y: 240, vx: 0, vy: 0 }, { x: 530, y: 210, vx: 0, vy: 0 });
    world.bullets.push({ x: 463, y: 360, vy: 0 }, { x: 477, y: 320, vy: 0 });
    return state;
  }
  if (name === '3') {
    const state = baseScene(303, 7, 68900, 3, 8);
    const { world } = state;
    world.ship.x = 640;
    world.ship.y = 420;
    placeEnemy(world, 'diver', 590, 330, 1);
    placeEnemy(world, 'diver', 700, 300, 2);
    placeEnemy(world, 'drifter', 300, 160, 1);
    placeEnemy(world, 'drifter', 420, 120, 1);
    placeEnemy(world, 'spinner', 820, 180, 3);
    placeEnemy(world, 'spinner', 120, 240, 4);
    world.bullets.push({ x: 633, y: 350, vy: 0 }, { x: 647, y: 350, vy: 0 });
    world.pollen.push({ x: 600, y: 380, vy: 0, age: 0, spin: 0.5 }, { x: 660, y: 360, vy: 0, age: 0, spin: 1.4 }, { x: 630, y: 410, vy: 0, age: 0, spin: 2.2 });
    world.floaters.push({ x: 640, y: 300, text: 'POLLEN x8', color: '#ffe97a', age: 0.2, life: 0.9 });
    world.floaters.push({ x: 590, y: 310, text: '+1200 CLOSE!', color: '#ffd75e', age: 0.3, life: 0.9 });
    return state;
  }
  const state = baseScene(404, 9, 96400, 0, 1);
  const { world } = state;
  world.phase = 'gameover';
  world.ship.alive = false;
  world.coreHealth = 0;
  placeEnemy(world, 'drifter', 300, 200, 1);
  placeEnemy(world, 'spinner', 680, 240, 3);
  return state;
}
