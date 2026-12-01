// BLOOMWARD rendering: the starfield, the Bloom Core, the seed-drone,
// the mites, and a cabinet-style HUD — score across the top, lives in
// the corner, the wave number beside them, and a game-over panel that
// shows the final score.

import { CORE, ENEMY_KINDS, FIELD, SHIP } from './config.js';

export function drawWorld(ctx, world) {
  drawSky(ctx, world);
  drawCore(ctx, world);
  for (const orb of world.pollen) drawPollen(ctx, orb);
  for (const enemy of world.enemies) drawEnemy(ctx, enemy, world.time);
  for (const bullet of world.bullets) drawBullet(ctx, bullet);
  for (const shot of world.enemyShots) drawEnemyShot(ctx, shot);
  if (world.ship.alive && world.phase !== 'title') drawShip(ctx, world);
  for (const p of world.particles) drawParticle(ctx, p);
  drawHud(ctx, world);
  for (const f of world.floaters) drawFloater(ctx, f);
  if (world.bannerTime > 0 && world.banner) drawBanner(ctx, world.banner);
  if (world.phase === 'title') drawTitle(ctx);
  if (world.phase === 'gameover') drawGameOver(ctx, world);
  if (world.phase === 'paused') drawPaused(ctx);
}

function drawSky(ctx, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, '#0a1128');
  grad.addColorStop(0.6, '#101a3d');
  grad.addColorStop(1, '#1a1140');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const star of world.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(world.time * 2 + star.tw);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath();
    ctx.arc(star.x, (star.y + world.time * 9) % FIELD.height, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCore(ctx, world) {
  const pulse = 1 + 0.06 * Math.sin(world.time * 3);
  const r = CORE.radius * pulse;
  const glow = ctx.createRadialGradient(CORE.x, CORE.y, 4, CORE.x, CORE.y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,215,94,0.55)');
  glow.addColorStop(1, 'rgba(255,215,94,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CORE.x, CORE.y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + world.time * 0.4;
    ctx.fillStyle = i % 2 ? '#ff8fb2' : '#ffd75e';
    ctx.beginPath();
    ctx.ellipse(CORE.x + Math.cos(angle) * r * 0.82, CORE.y + Math.sin(angle) * r * 0.82, 11, 6, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(CORE.x, CORE.y, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b3a6b';
  ctx.fillRect(CORE.x - 60, CORE.y + 38, 120, 8);
  ctx.fillStyle = world.coreHealth > 35 ? '#9dffb0' : '#ff5e7a';
  ctx.fillRect(CORE.x - 60, CORE.y + 38, (120 * world.coreHealth) / CORE.maxHealth, 8);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BLOOM CORE', CORE.x, CORE.y + 60);
}

function drawShip(ctx, world) {
  const ship = world.ship;
  if (ship.invuln > 0 && Math.floor(world.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  const flame = 8 + 4 * Math.sin(world.time * 30);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(ship.x - 5, ship.y + 12);
  ctx.lineTo(ship.x + 5, ship.y + 12);
  ctx.lineTo(ship.x, ship.y + 12 + flame);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7df9ff';
  ctx.beginPath();
  ctx.moveTo(ship.x, ship.y - 18);
  ctx.lineTo(ship.x + 13, ship.y + 12);
  ctx.lineTo(ship.x + 5, ship.y + 7);
  ctx.lineTo(ship.x - 5, ship.y + 7);
  ctx.lineTo(ship.x - 13, ship.y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a1128';
  ctx.beginPath();
  ctx.arc(ship.x, ship.y - 4, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd75e';
  ctx.fillRect(ship.x - 9, ship.y - 14, 3, 6);
  ctx.fillRect(ship.x + 6, ship.y - 14, 3, 6);
  ctx.globalAlpha = 1;
  if (ship.dashCooldown > 0) {
    ctx.fillStyle = '#2b3a6b';
    ctx.fillRect(ship.x - 16, ship.y + 22, 32, 4);
    ctx.fillStyle = '#7df9ff';
    ctx.fillRect(ship.x - 16, ship.y + 22, 32 * (1 - ship.dashCooldown / SHIP.dashCooldown), 4);
  }
}

function drawEnemy(ctx, enemy, time) {
  const spec = ENEMY_KINDS[enemy.kind];
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.fillStyle = enemy.flash > 0 ? '#ffffff' : spec.color;
  if (enemy.kind === 'drifter') {
    ctx.rotate(Math.sin(enemy.age * 3 + enemy.phase) * 0.3);
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.lineTo(11, -6);
    ctx.lineTo(4, -11);
    ctx.lineTo(-4, -11);
    ctx.lineTo(-11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b0a1e';
    ctx.beginPath();
    ctx.arc(-3.5, 1, 1.8, 0, Math.PI * 2);
    ctx.arc(3.5, 1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.kind === 'diver') {
    ctx.rotate(Math.PI + Math.sin(enemy.age * 6) * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(9, -9);
    ctx.lineTo(-9, -9);
    ctx.closePath();
    ctx.fill();
  } else if (enemy.kind === 'spinner') {
    ctx.rotate(enemy.age * 2.2);
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(-3, -17, 6, 12);
    }
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.rotate(Math.sin(enemy.age * 1.4) * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b0a1e';
    ctx.beginPath();
    ctx.arc(-12, -6, 6, 0, Math.PI * 2);
    ctx.arc(12, -6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd75e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 10, 14, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  if (enemy.kind !== 'warden' && enemy.health > 1) {
    ctx.fillStyle = '#2b3a6b';
    ctx.fillRect(enemy.x - 12, enemy.y - enemy.radius - 8, 24, 3);
    ctx.fillStyle = '#ffd75e';
    ctx.fillRect(enemy.x - 12, enemy.y - enemy.radius - 8, 24 * Math.max(0, enemy.health) / (spec.health + 2), 3);
  }
  void time;
}

function drawBullet(ctx, bullet) {
  ctx.fillStyle = '#ffe97a';
  ctx.fillRect(bullet.x - 2, bullet.y - 8, 4, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bullet.x - 1, bullet.y - 8, 2, 5);
}

function drawEnemyShot(ctx, shot) {
  ctx.fillStyle = '#ff5e7a';
  ctx.beginPath();
  ctx.arc(shot.x, shot.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd0da';
  ctx.beginPath();
  ctx.arc(shot.x - 1, shot.y - 1, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawPollen(ctx, orb) {
  ctx.save();
  ctx.translate(orb.x, orb.y);
  ctx.rotate(orb.spin);
  ctx.fillStyle = '#ffe97a';
  for (let i = 0; i < 5; i += 1) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -6, 3.2, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticle(ctx, p) {
  ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(7,11,24,0.82)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.hudHeight);
  ctx.strokeStyle = '#2b3a6b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.hudHeight);
  ctx.lineTo(FIELD.width, FIELD.hudHeight);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText('SCORE', FIELD.width / 2, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), FIELD.width / 2, 46);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText('LIVES', 16, 20);
  for (let i = 0; i < Math.max(0, world.lives); i += 1) {
    const x = 26 + i * 24;
    ctx.fillStyle = '#7df9ff';
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x + 8, 42);
    ctx.lineTo(x - 8, 42);
    ctx.closePath();
    ctx.fill();
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText('WAVE', FIELD.width - 16, 20);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillText(String(Math.max(1, world.wave)), FIELD.width - 16, 46);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe97a';
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.fillText(`x${world.multiplier}`, 120, 46);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillText('MULTIPLIER', 120, 20);
}

function drawFloater(ctx, f) {
  ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
  ctx.fillStyle = f.color;
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.text, f.x, f.y);
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, text) {
  ctx.fillStyle = 'rgba(7,11,24,0.55)';
  ctx.fillRect(0, 250, FIELD.width, 64);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, FIELD.width / 2, 292);
}

function panel(ctx, title, lines, titleColor) {
  ctx.fillStyle = 'rgba(7,11,24,0.78)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#101a3d';
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 3;
  const w = 520;
  const h = 240;
  const x = (FIELD.width - w) / 2;
  const y = 190;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = titleColor;
  ctx.font = 'bold 40px Verdana, sans-serif';
  ctx.fillText(title, FIELD.width / 2, y + 58);
  ctx.font = '17px Verdana, sans-serif';
  ctx.fillStyle = '#eaf6ff';
  lines.forEach((line, i) => {
    ctx.fillText(line, FIELD.width / 2, y + 100 + i * 30);
  });
}

function drawTitle(ctx) {
  panel(ctx, 'BLOOMWARD', [
    'Pop the void mites before they bite the Bloom Core.',
    'Close-range pops pay double. Pollen grows your multiplier.',
    'Press ENTER or click to launch.',
  ], '#ffd75e');
}

function drawGameOver(ctx, world) {
  panel(ctx, 'GAME OVER', [
    `FINAL SCORE  ${world.score}`,
    `Waves survived: ${world.wave}   ·   Core health: ${world.coreHealth}%`,
    'Press R or ENTER to fly again.',
  ], '#ff5e7a');
}

function drawPaused(ctx) {
  panel(ctx, 'PAUSED', ['Press P to resume.'], '#9fd8ff');
}
