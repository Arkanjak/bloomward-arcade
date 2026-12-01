// BLOOMWARD tuning: field size, ship numbers, enemy kinds and the wave table.

export const FIELD = { width: 960, height: 640, hudHeight: 54 };

export const SHIP = {
  radius: 14,
  speed: 340,
  fireGap: 0.14,
  bulletSpeed: 560,
  dashTime: 0.16,
  dashCooldown: 1.6,
  dashSpeed: 880,
  invulnAfterHit: 1.6,
  startLives: 3,
};

export const CORE = { x: 480, y: 572, radius: 30, maxHealth: 100 };

export const SCORE = {
  drifter: 100,
  diver: 150,
  spinner: 250,
  warden: 2000,
  pollen: 25,
  closeRangeBonus: 2,
  closeRangeDist: 150,
  waveClear: 500,
};

export const ENEMY_KINDS = {
  drifter: { radius: 13, health: 1, speed: 62, color: '#ff5e7a', coreDamage: 6 },
  diver: { radius: 12, health: 2, speed: 96, color: '#ff9f43', coreDamage: 8 },
  spinner: { radius: 17, health: 5, speed: 34, color: '#c56bff', coreDamage: 10 },
  warden: { radius: 44, health: 60, speed: 22, color: '#ff3860', coreDamage: 30 },
};

export function wavePlan(wave) {
  const plan = [];
  const drifters = 6 + wave * 2;
  for (let i = 0; i < drifters; i += 1) plan.push({ kind: 'drifter', delay: i * 0.55 });
  if (wave >= 2) {
    const divers = 2 + wave;
    for (let i = 0; i < divers; i += 1) plan.push({ kind: 'diver', delay: 2.5 + i * 0.9 });
  }
  if (wave >= 3) {
    const spinners = Math.floor(wave / 2);
    for (let i = 0; i < spinners; i += 1) plan.push({ kind: 'spinner', delay: 5 + i * 3.2 });
  }
  if (wave % 5 === 0) plan.push({ kind: 'warden', delay: 1.2 });
  return plan.sort((a, b) => a.delay - b.delay);
}

export function waveSpeedScale(wave) {
  return 1 + (wave - 1) * 0.07;
}
