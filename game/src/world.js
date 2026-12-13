// world.js — the state of one fishing day: clock, coins, basket, catch log,
// gear, and the goal. Pure data plus small helpers; fishing.js moves it,
// render.js draws it.

import { GEAR, SPOTS, phaseAt } from './species.js';

export const DAY_SECONDS = 240; // dawn to dusk in four real minutes
export const DAY_GOAL = 600; // coins of day-worth that makes a great day

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newDay(seed = 1) {
  return {
    rng: makeRng(seed),
    time: 0, // seconds into the day
    state: 'title', // title | idle | charging | casting | waiting | bite | fight | caught | shop | dayend
    spot: SPOTS[0],
    coins: 30,
    basket: [], // caught, unsold fish
    log: [], // every catch today, newest last
    caughtCount: 0,
    soldTotal: 0,
    bestKg: 0,
    gear: { rod: 0, bait: 0, line: 0 },
    message: '',
    messageUntil: 0,
    // cast + fight scratch, owned by fishing.js
    power: 0,
    powerDir: 1,
    bobber: null,
    fish: null,
    tension: 0,
    distance: 0,
    staminaLeft: 0,
    surge: 0,
    surgeWarn: 0,
    biteTimer: 0,
    nibbleTimer: 0,
    lastCatch: null,
    particles: [],
    ripples: [],
    ambientFish: [],
    shake: 0,
  };
}

export function dayFraction(w) {
  return Math.min(1, w.time / DAY_SECONDS);
}

export function phase(w) {
  return phaseAt(dayFraction(w));
}

export function basketValue(w) {
  return w.basket.reduce((sum, f) => sum + f.coins, 0);
}

// What the day was worth so far: coins in pocket plus fish still in basket.
export function dayWorth(w) {
  return w.coins + basketValue(w);
}

export function gearTier(w, kind) {
  return GEAR[kind].tiers[w.gear[kind]];
}

export function nextTier(w, kind) {
  return GEAR[kind].tiers[w.gear[kind] + 1] ?? null;
}

export function say(w, text, seconds = 2.6) {
  w.message = text;
  w.messageUntil = w.time + seconds;
}

export function recordCatch(w, catch_) {
  w.basket.push(catch_);
  w.log.push(catch_);
  w.caughtCount += 1;
  w.bestKg = Math.max(w.bestKg, catch_.kg);
  w.lastCatch = catch_;
}

export function sellBasket(w) {
  const value = basketValue(w);
  w.coins += value;
  w.soldTotal += value;
  w.basket = [];
  return value;
}

export function buyGear(w, kind) {
  const next = nextTier(w, kind);
  if (!next || w.coins < next.cost) return null;
  w.coins -= next.cost;
  w.gear[kind] += 1;
  return next;
}

export function dayRating(w) {
  const worth = dayWorth(w);
  if (worth >= DAY_GOAL * 1.8) return 'Harbor Legend';
  if (worth >= DAY_GOAL) return 'Great Day';
  if (worth >= DAY_GOAL * 0.55) return 'Good Day';
  if (worth >= DAY_GOAL * 0.25) return 'Quiet Day';
  return 'The fish won today';
}

export function formatKg(kg) {
  return kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toFixed(2)} kg`;
}

export function clockLabel(w) {
  const minutes = 5 * 60 + 30 + dayFraction(w) * (19 * 60 - (5 * 60 + 30));
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
