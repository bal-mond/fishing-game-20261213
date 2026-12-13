// fishing.js — the act itself: charging a cast, the bobber's flight, the
// wait, the bite window, and the tension fight. A catch is read, not
// mashed: reel while the tension needle sits in the green, ease off when
// the fish surges, and never let the line go slack for long.

import { pickSpecies, rollCatch } from './species.js';
import { gearTier, phase, recordCatch, say } from './world.js';
import { sfx } from './audio.js';

export const VIEW = { w: 1280, h: 720 };
export const SURFACE_Y = 438;
export const ROD_TIP = { x: 438, y: 246 };
export const CAST_MIN_X = 520;
export const CAST_MAX_X = 1190;
export const GREEN_LOW = 32;
export const GREEN_HIGH = 78;

export function castTargetX(power, rodCast) {
  const reach = Math.min(1, power * rodCast);
  return CAST_MIN_X + reach * (CAST_MAX_X - CAST_MIN_X);
}

export function castFraction(x) {
  return Math.max(0, Math.min(1, (x - CAST_MIN_X) / (CAST_MAX_X - CAST_MIN_X)));
}

// Which depth band a cast landed in — farther is deeper and rarer.
export function depthBand(x) {
  const f = castFraction(x);
  if (f < 0.34) return { name: 'Shallows', rare: 0 };
  if (f < 0.72) return { name: 'Kelp Edge', rare: 0.5 };
  return { name: 'Deep Water', rare: 1.1 };
}

export function startCharge(w) {
  if (w.state !== 'idle') return;
  w.state = 'charging';
  w.power = 0;
  w.powerDir = 1;
}

export function releaseCast(w) {
  if (w.state !== 'charging') return;
  const rod = gearTier(w, 'rod');
  const targetX = castTargetX(w.power, rod.cast);
  w.state = 'casting';
  w.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, fromX: ROD_TIP.x, fromY: ROD_TIP.y, targetX, t: 0 };
  sfx.castWhoosh();
}

function splash(w, x, y, count = 16, color = '#dff6ff') {
  for (let i = 0; i < count; i++) {
    w.particles.push({
      x, y,
      vx: (w.rng() - 0.5) * 190,
      vy: -60 - w.rng() * 190,
      life: 0.45 + w.rng() * 0.4,
      size: 2 + w.rng() * 3.5,
      color,
    });
  }
  w.ripples.push({ x, y, r: 6, life: 1 });
}

function scheduleBite(w) {
  const bait = gearTier(w, 'bait');
  const rate = w.spot.biteRate * bait.bite;
  w.biteTimer = (2.2 + w.rng() * 5.5) / rate;
  w.nibbleTimer = 0.7 + w.rng() * 1.6;
}

function beginBite(w) {
  const bait = gearTier(w, 'bait');
  const band = depthBand(w.bobber.x);
  const rareBonus = w.spot.rareBonus + bait.rare + band.rare + phase(w).rareBonus;
  const species = pickSpecies(w.rng, w.spot, phase(w), castFraction(w.bobber.x), rareBonus);
  w.fish = rollCatch(w.rng, species);
  w.state = 'bite';
  w.biteWindow = Math.max(0.62, 1.05 - species.rarity * 0.09);
  splash(w, w.bobber.x, SURFACE_Y, 22);
  sfx.bite();
}

export function hookAttempt(w) {
  if (w.state === 'bite') {
    const s = w.fish.species;
    w.state = 'fight';
    w.tension = 42;
    w.distance = 0.42 + castFraction(w.bobber.x) * 0.5;
    w.staminaLeft = s.stamina * (0.8 + w.fish.kg / s.weight[1] * 0.7);
    w.surge = 0;
    w.surgeWarn = 0;
    w.surgeTimer = 1.4 + w.rng() * 1.8;
    w.slackTimer = 0;
    w.fishAngle = 0;
    say(w, `Hooked! Something ${s.rarity >= 2 ? 'heavy' : 'lively'} is on the line…`, 2.2);
    sfx.hookSet();
    return;
  }
  if (w.state === 'waiting') {
    // Striking at a nibble scares the fish off.
    w.state = 'idle';
    w.bobber = null;
    say(w, 'Too soon — you scared it off. Wait for the !', 2.4);
    sfx.escape();
  }
}

function landFish(w) {
  recordCatch(w, w.fish);
  w.state = 'caught';
  w.caughtAt = w.time;
  splash(w, 430, SURFACE_Y, 30, '#ffe9a8');
  w.shake = 0.25;
  sfx.caught(w.fish.species.rarity);
}

function loseFish(w, reason) {
  w.state = 'idle';
  w.bobber = null;
  const name = w.fish ? w.fish.species.name : 'fish';
  w.fish = null;
  say(w, reason === 'snap'
    ? `SNAP! The line broke — the ${name} is gone. Ease off in the red!`
    : `It slipped the hook — the ${name} escapes. Keep some tension on!`, 3);
  if (reason === 'snap') sfx.snap(); else sfx.escape();
}

function updateFight(w, dt, reeling) {
  const s = w.fish.species;
  const rod = gearTier(w, 'rod');
  const snapAt = gearTier(w, 'line').snap;

  // Surges are telegraphed: the fish flashes and the water boils first.
  w.surgeTimer -= dt;
  if (w.surgeTimer <= 0 && w.surge <= 0 && w.surgeWarn <= 0) {
    w.surgeWarn = 0.55;
    w.surgeTimer = 2 + w.rng() * 2.6 - s.fight;
  } else if (w.surgeWarn > 0) {
    w.surgeWarn -= dt;
    if (w.surgeWarn <= 0) {
      w.surge = 0.75 + w.rng() * 0.6;
      sfx.surge();
      splash(w, fishX(w), SURFACE_Y, 12);
    }
  } else if (w.surge > 0) {
    w.surge -= dt;
  }
  const surging = w.surge > 0;

  if (reeling) {
    w.tension += (30 + s.fight * 46 + (surging ? 40 * s.fight : 0)) * dt / rod.control;
    if (w.rng() < dt * 9) sfx.reelClick();
  } else {
    w.tension -= 34 * dt;
    if (surging) w.tension += 26 * s.fight * dt / rod.control;
  }
  w.tension = Math.max(0, w.tension);

  const inGreen = w.tension >= GREEN_LOW && w.tension <= GREEN_HIGH;
  if (reeling && inGreen) {
    w.distance -= dt * 0.085 * rod.control;
    w.staminaLeft -= dt;
  } else if (reeling && w.tension < GREEN_LOW) {
    w.distance -= dt * 0.03;
  }
  if (surging && !reeling) w.distance += dt * 0.055 * (0.5 + s.fight);
  if (w.staminaLeft <= 0) w.distance -= dt * 0.22; // spent fish comes in

  if (w.tension < 9) {
    w.slackTimer += dt;
    if (w.slackTimer > 2.4) return loseFish(w, 'slack');
  } else {
    w.slackTimer = 0;
  }
  if (w.tension >= snapAt) return loseFish(w, 'snap');
  if (w.distance >= 1.02) return loseFish(w, 'slack');
  if (w.distance <= 0.04) return landFish(w);

  w.fishAngle = Math.sin(w.time * (surging ? 11 : 6)) * (surging ? 0.5 : 0.28);
  if (w.rng() < dt * (surging ? 14 : 4)) splash(w, fishX(w), SURFACE_Y, 3);
}

export function fishX(w) {
  return 430 + Math.max(0, w.distance) * 700;
}

export function updateFishing(w, dt, input) {
  if (w.state === 'charging') {
    w.power += w.powerDir * dt * 0.85;
    if (w.power >= 1) { w.power = 1; w.powerDir = -1; }
    if (w.power <= 0) { w.power = 0; w.powerDir = 1; }
  } else if (w.state === 'casting' && w.bobber) {
    const b = w.bobber;
    b.t += dt * 1.5;
    const t = Math.min(1, b.t);
    b.x = b.fromX + (b.targetX - b.fromX) * t;
    const arc = Math.sin(t * Math.PI) * (150 + castFraction(b.targetX) * 130);
    b.y = b.fromY + (SURFACE_Y - b.fromY) * t - arc;
    if (b.t >= 1) {
      b.y = SURFACE_Y;
      w.state = 'waiting';
      splash(w, b.x, SURFACE_Y, 14);
      sfx.plop();
      say(w, `${depthBand(b.x).name} at ${w.spot.name}. Watch the bobber…`, 2.2);
      scheduleBite(w);
    }
  } else if (w.state === 'waiting') {
    w.biteTimer -= dt;
    w.nibbleTimer -= dt;
    if (w.nibbleTimer <= 0 && w.biteTimer > 0.4) {
      w.nibbleTimer = 0.8 + w.rng() * 2;
      w.ripples.push({ x: w.bobber.x, y: SURFACE_Y, r: 4, life: 0.8 });
      sfx.nibble();
    }
    if (w.biteTimer <= 0) beginBite(w);
  } else if (w.state === 'bite') {
    w.biteWindow -= dt;
    if (w.biteWindow <= 0) {
      w.state = 'idle';
      w.bobber = null;
      w.fish = null;
      say(w, 'It took the bait and left. Strike the instant you see !', 2.6);
      sfx.escape();
    }
  } else if (w.state === 'fight') {
    updateFight(w, dt, input.reeling);
  }

  // Particles and ripples always settle.
  for (const p of w.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
    p.life -= dt;
  }
  w.particles = w.particles.filter((p) => p.life > 0);
  for (const r of w.ripples) {
    r.r += dt * 46;
    r.life -= dt * 0.8;
  }
  w.ripples = w.ripples.filter((r) => r.life > 0);
  if (w.shake > 0) w.shake = Math.max(0, w.shake - dt);
}

// Ambient fish drifting under the surface, purely for life.
export function updateAmbient(w, dt) {
  if (w.ambientFish.length < 9 && w.rng() < dt * 0.7) {
    const dir = w.rng() < 0.5 ? 1 : -1;
    w.ambientFish.push({
      x: dir > 0 ? 380 : 1260,
      y: SURFACE_Y + 40 + w.rng() * 190,
      dir,
      speed: 22 + w.rng() * 46,
      size: 16 + w.rng() * 34,
      hue: w.rng(),
      wobble: w.rng() * 6.28,
    });
  }
  for (const f of w.ambientFish) {
    f.x += f.dir * f.speed * dt;
    f.wobble += dt * 3;
  }
  w.ambientFish = w.ambientFish.filter((f) => f.x > 330 && f.x < 1320);
}
