// The BLOOMWARD world: ship, mites, bullets, pollen and the Bloom Core.
// One rule to learn: pop mites before they reach the Core. One risk to
// master: pops at close range pay double, and pollen grows a multiplier
// that a single hit wipes away.

import { CORE, ENEMY_KINDS, FIELD, SCORE, SHIP, wavePlan, waveSpeedScale } from './config.js';
import { makeRng } from './random.js';

export function makeWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    time: 0,
    score: 0,
    wave: 0,
    lives: SHIP.startLives,
    multiplier: 1,
    pollenChain: 0,
    coreHealth: CORE.maxHealth,
    phase: 'title',
    banner: '',
    bannerTime: 0,
    ship: { x: 480, y: 500, vx: 0, vy: 0, fireTimer: 0, dashTimer: 0, dashCooldown: 0, invuln: 0, alive: true },
    bullets: [],
    enemyShots: [],
    enemies: [],
    pollen: [],
    particles: [],
    floaters: [],
    spawnQueue: [],
    spawnTimer: 0,
    stars: [],
  };
  for (let i = 0; i < 90; i += 1) {
    world.stars.push({ x: rng.range(0, FIELD.width), y: rng.range(0, FIELD.height), r: rng.range(0.6, 2.1), tw: rng.range(0, 6.28) });
  }
  return { world, rng };
}

export function startRun(state) {
  const { world } = state;
  world.score = 0;
  world.wave = 0;
  world.lives = SHIP.startLives;
  world.multiplier = 1;
  world.pollenChain = 0;
  world.coreHealth = CORE.maxHealth;
  world.bullets.length = 0;
  world.enemyShots.length = 0;
  world.enemies.length = 0;
  world.pollen.length = 0;
  world.particles.length = 0;
  world.floaters.length = 0;
  world.ship = { x: 480, y: 500, vx: 0, vy: 0, fireTimer: 0, dashTimer: 0, dashCooldown: 0, invuln: 0, alive: true };
  nextWave(state);
}

function nextWave(state) {
  const { world } = state;
  world.wave += 1;
  world.spawnQueue = wavePlan(world.wave);
  world.spawnTimer = 0;
  world.phase = 'playing';
  world.banner = world.wave % 5 === 0 ? `WAVE ${world.wave} — THE HOLLOW WARDEN` : `WAVE ${world.wave}`;
  world.bannerTime = 2.0;
}

function spawnEnemy(state, kind) {
  const { world, rng } = state;
  const spec = ENEMY_KINDS[kind];
  const x = kind === 'warden' ? FIELD.width / 2 : rng.range(50, FIELD.width - 50);
  world.enemies.push({
    kind,
    x,
    y: kind === 'warden' ? 90 : -24,
    vx: 0,
    vy: spec.speed * waveSpeedScale(world.wave),
    health: spec.health + Math.floor(world.wave / 4),
    radius: spec.radius,
    age: 0,
    phase: rng.range(0, 6.28),
    shotTimer: rng.range(1.4, 2.6),
    flash: 0,
  });
}

function burst(state, x, y, color, count, speed) {
  const { world, rng } = state;
  for (let i = 0; i < count; i += 1) {
    const angle = rng.range(0, Math.PI * 2);
    const v = rng.range(speed * 0.3, speed);
    world.particles.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life: rng.range(0.25, 0.7), age: 0, color, r: rng.range(1.5, 3.5) });
  }
}

function addFloater(state, x, y, text, color) {
  state.world.floaters.push({ x, y, text, color, age: 0, life: 0.9 });
}

function awardPop(state, enemy) {
  const { world } = state;
  const ship = world.ship;
  const dist = Math.hypot(enemy.x - ship.x, enemy.y - ship.y);
  const close = dist <= SCORE.closeRangeDist;
  const base = SCORE[enemy.kind] || 100;
  const gained = base * (close ? SCORE.closeRangeBonus : 1) * world.multiplier;
  world.score += gained;
  addFloater(state, enemy.x, enemy.y - 14, close ? `+${gained} CLOSE!` : `+${gained}`, close ? '#ffd75e' : '#eaf6ff');
  if (state.rng.next() < 0.55 || enemy.kind === 'warden') {
    world.pollen.push({ x: enemy.x, y: enemy.y, vy: 70, age: 0, spin: state.rng.range(0, 6.28) });
  }
}

function hurtShip(state, cause) {
  const { world } = state;
  const ship = world.ship;
  if (ship.invuln > 0 || ship.dashTimer > 0 || !ship.alive) return;
  world.lives -= 1;
  world.multiplier = 1;
  world.pollenChain = 0;
  burst(state, ship.x, ship.y, '#7df9ff', 26, 240);
  addFloater(state, ship.x, ship.y - 26, cause, '#ff5e7a');
  if (world.lives <= 0) {
    ship.alive = false;
    endRun(state);
    return;
  }
  ship.x = 480;
  ship.y = 500;
  ship.invuln = SHIP.invulnAfterHit;
}

function endRun(state) {
  const { world } = state;
  world.phase = 'gameover';
  world.banner = '';
}

export function updateWorld(state, input, dt) {
  const { world, rng } = state;
  world.time += dt;
  if (world.bannerTime > 0) world.bannerTime -= dt;
  updateParticles(state, dt);
  if (world.phase !== 'playing') return;

  const ship = world.ship;
  ship.fireTimer -= dt;
  ship.dashCooldown -= dt;
  if (ship.invuln > 0) ship.invuln -= dt;

  const axis = input.axis();
  if (input.dashing() && ship.dashCooldown <= 0 && (axis.x !== 0 || axis.y !== 0)) {
    ship.dashTimer = SHIP.dashTime;
    ship.dashCooldown = SHIP.dashCooldown;
    burst(state, ship.x, ship.y, '#7df9ff', 10, 120);
  }
  if (axis.x !== 0 || axis.y !== 0) {
    const len = Math.hypot(axis.x, axis.y) || 1;
    const speed = ship.dashTimer > 0 ? SHIP.dashSpeed : SHIP.speed;
    ship.x += (axis.x / len) * speed * dt;
    ship.y += (axis.y / len) * speed * dt;
  } else if (input.mouse.seen) {
    const dx = input.mouse.x - ship.x;
    const dy = input.mouse.y - ship.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const speed = ship.dashTimer > 0 ? SHIP.dashSpeed : SHIP.speed;
      const step = Math.min(dist, speed * dt);
      ship.x += (dx / dist) * step;
      ship.y += (dy / dist) * step;
    }
  }
  if (ship.dashTimer > 0) ship.dashTimer -= dt;
  ship.x = Math.max(20, Math.min(FIELD.width - 20, ship.x));
  ship.y = Math.max(FIELD.hudHeight + 16, Math.min(FIELD.height - 70, ship.y));

  if (input.firing() && ship.fireTimer <= 0 && ship.alive) {
    ship.fireTimer = SHIP.fireGap;
    world.bullets.push({ x: ship.x - 7, y: ship.y - 12, vy: -SHIP.bulletSpeed });
    world.bullets.push({ x: ship.x + 7, y: ship.y - 12, vy: -SHIP.bulletSpeed });
  }

  world.spawnTimer += dt;
  while (world.spawnQueue.length > 0 && world.spawnQueue[0].delay <= world.spawnTimer) {
    spawnEnemy(state, world.spawnQueue.shift().kind);
  }

  for (const bullet of world.bullets) bullet.y += bullet.vy * dt;
  world.bullets = world.bullets.filter((b) => b.y > FIELD.hudHeight - 8);

  for (const enemy of world.enemies) updateEnemy(state, enemy, dt);

  for (const shot of world.enemyShots) {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
  }
  world.enemyShots = world.enemyShots.filter((s) => s.y < FIELD.height + 12 && s.x > -12 && s.x < FIELD.width + 12);

  collideBullets(state);
  collideShip(state);
  collectPollen(state, dt);

  world.enemies = world.enemies.filter((e) => e.health > 0 && e.y < FIELD.height + 40);

  if (world.phase === 'playing' && world.spawnQueue.length === 0 && world.enemies.length === 0) {
    world.score += SCORE.waveClear * world.wave;
    addFloater(state, FIELD.width / 2, 300, `WAVE CLEAR +${SCORE.waveClear * world.wave}`, '#9dffb0');
    nextWave(state);
  }
  void rng;
}

function updateEnemy(state, enemy, dt) {
  const { world } = state;
  enemy.age += dt;
  if (enemy.flash > 0) enemy.flash -= dt;
  const spec = ENEMY_KINDS[enemy.kind];
  if (enemy.kind === 'drifter') {
    enemy.y += enemy.vy * dt;
    enemy.x += Math.sin(enemy.age * 2.4 + enemy.phase) * 46 * dt;
  } else if (enemy.kind === 'diver') {
    if (enemy.age < 0.8) {
      enemy.y += enemy.vy * 0.5 * dt;
    } else {
      const dx = world.ship.x - enemy.x;
      const dy = world.ship.y - enemy.y;
      const dist = Math.hypot(dx, dy) || 1;
      enemy.x += (dx / dist) * spec.speed * 1.55 * dt;
      enemy.y += (dy / dist) * spec.speed * 1.55 * dt;
    }
  } else if (enemy.kind === 'spinner') {
    enemy.y += enemy.vy * dt;
    enemy.x += Math.cos(enemy.age * 1.6 + enemy.phase) * 30 * dt;
    enemy.shotTimer -= dt;
    if (enemy.shotTimer <= 0 && enemy.y > FIELD.hudHeight + 20) {
      enemy.shotTimer = 2.4;
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2 + enemy.age;
        world.enemyShots.push({ x: enemy.x, y: enemy.y, vx: Math.cos(angle) * 120, vy: Math.sin(angle) * 120 + 40 });
      }
    }
  } else if (enemy.kind === 'warden') {
    enemy.x = FIELD.width / 2 + Math.sin(enemy.age * 0.55) * 210;
    enemy.y = 110 + Math.sin(enemy.age * 0.9) * 16;
    enemy.shotTimer -= dt;
    if (enemy.shotTimer <= 0) {
      enemy.shotTimer = 1.5;
      const dx = world.ship.x - enemy.x;
      const dy = world.ship.y - enemy.y;
      const dist = Math.hypot(dx, dy) || 1;
      for (const spread of [-0.16, 0, 0.16]) {
        const angle = Math.atan2(dy, dx) + spread;
        world.enemyShots.push({ x: enemy.x, y: enemy.y + 30, vx: Math.cos(angle) * 170, vy: Math.sin(angle) * 170 });
      }
    }
  }
  enemy.x = Math.max(16, Math.min(FIELD.width - 16, enemy.x));

  const coreDist = Math.hypot(enemy.x - CORE.x, enemy.y - CORE.y);
  if (coreDist < enemy.radius + CORE.radius) {
    enemy.health = 0;
    world.coreHealth -= spec.coreDamage;
    burst(state, CORE.x, CORE.y - 10, '#ff9f43', 18, 200);
    addFloater(state, CORE.x, CORE.y - 48, `CORE -${spec.coreDamage}`, '#ff9f43');
    if (world.coreHealth <= 0) {
      world.coreHealth = 0;
      burst(state, CORE.x, CORE.y, '#ffd75e', 60, 320);
      endRun(state);
    }
  }
}

function collideBullets(state) {
  const { world } = state;
  for (const bullet of world.bullets) {
    for (const enemy of world.enemies) {
      if (enemy.health <= 0) continue;
      const dist = Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y);
      if (dist < enemy.radius + 4) {
        bullet.y = -100;
        enemy.health -= 1;
        enemy.flash = 0.08;
        burst(state, bullet.x, bullet.y, ENEMY_KINDS[enemy.kind].color, 4, 130);
        if (enemy.health <= 0) {
          burst(state, enemy.x, enemy.y, ENEMY_KINDS[enemy.kind].color, enemy.kind === 'warden' ? 60 : 16, 260);
          awardPop(state, enemy);
        }
        break;
      }
    }
  }
}

function collideShip(state) {
  const { world } = state;
  const ship = world.ship;
  if (!ship.alive) return;
  for (const enemy of world.enemies) {
    if (enemy.health <= 0) continue;
    if (Math.hypot(enemy.x - ship.x, enemy.y - ship.y) < enemy.radius + SHIP.radius - 2) {
      enemy.health = 0;
      burst(state, enemy.x, enemy.y, ENEMY_KINDS[enemy.kind].color, 14, 220);
      hurtShip(state, 'RAMMED!');
      return;
    }
  }
  for (const shot of world.enemyShots) {
    if (Math.hypot(shot.x - ship.x, shot.y - ship.y) < SHIP.radius + 3) {
      shot.y = FIELD.height + 99;
      hurtShip(state, 'HIT!');
      return;
    }
  }
}

function collectPollen(state, dt) {
  const { world } = state;
  const ship = world.ship;
  for (const orb of world.pollen) {
    orb.age += dt;
    orb.y += orb.vy * dt;
    orb.spin += dt * 3;
    if (ship.alive && Math.hypot(orb.x - ship.x, orb.y - ship.y) < 30) {
      orb.age = 99;
      world.pollenChain += 1;
      world.multiplier = Math.min(8, 1 + Math.floor(world.pollenChain / 4));
      world.score += SCORE.pollen * world.multiplier;
      addFloater(state, orb.x, orb.y - 12, `POLLEN x${world.multiplier}`, '#ffe97a');
      burst(state, orb.x, orb.y, '#ffe97a', 6, 110);
    }
  }
  world.pollen = world.pollen.filter((o) => o.age < 6 && o.y < FIELD.height - 40);
}

function updateParticles(state, dt) {
  const { world } = state;
  for (const p of world.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
  }
  world.particles = world.particles.filter((p) => p.age < p.life);
  for (const f of world.floaters) {
    f.age += dt;
    f.y -= 34 * dt;
  }
  world.floaters = world.floaters.filter((f) => f.age < f.life);
}
