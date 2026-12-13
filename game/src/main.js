// main.js — boot, input (keyboard + mouse), the frame loop, and the
// ?shot= staging used to photograph real moments of the game for the
// entry's screenshots. All rules live in fishing.js; this file only
// connects hands to them.

import { SPOTS, SPECIES } from './species.js';
import {
  newDay, say, sellBasket, buyGear, recordCatch, DAY_SECONDS,
} from './world.js';
import {
  VIEW, SURFACE_Y, startCharge, releaseCast, hookAttempt,
  updateFishing, updateAmbient,
} from './fishing.js';
import { drawScene, uiRects } from './render.js';
import { drawTitle, drawCaughtCard, drawShop, drawDayEnd, shopRects } from './panels.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');
let w = newDay(seed);
let returnState = 'idle';
const input = { reeling: false, held: false };

function setSpot(spot) {
  if (w.state !== 'idle' && w.state !== 'title') return;
  w.spot = spot;
  say(w, `${spot.name} — ${spot.note}`, 2.8);
}

function openShop() {
  if (w.state === 'shop') {
    w.state = returnState;
  } else if (w.state === 'idle' || w.state === 'caught' || w.state === 'title') {
    returnState = w.state === 'title' ? 'idle' : w.state;
    w.state = 'shop';
  }
}

function pressAction() {
  ensureAudio();
  if (w.state === 'title') {
    w.state = 'idle';
    say(w, 'Dawn at Lantern Pier. Hold SPACE to charge your first cast!', 3.2);
  } else if (w.state === 'idle') {
    startCharge(w);
  } else if (w.state === 'waiting' || w.state === 'bite') {
    hookAttempt(w);
  } else if (w.state === 'caught') {
    w.state = 'idle';
    w.bobber = null;
    w.fish = null;
  } else if (w.state === 'dayend') {
    restart();
  }
}

function releaseAction() {
  if (w.state === 'charging') releaseCast(w);
}

function restart() {
  const spot = w.spot;
  w = newDay(seed + Math.floor(Math.random() * 100000));
  w.spot = spot;
  w.state = 'idle';
  say(w, 'A new dawn. The lanterns are lit and the fish are hungry.', 3);
}

function handleShopClick(id) {
  if (id === 'sell') {
    const value = sellBasket(w);
    if (value > 0) {
      sfx.coin();
      say(w, `Sold the basket for ${value} coins.`, 2.4);
    } else {
      sfx.denied();
    }
  } else if (id === 'close-shop') {
    openShop();
  } else if (id.startsWith('buy:')) {
    const bought = buyGear(w, id.slice(4));
    if (bought) {
      sfx.buy();
      say(w, `${bought.name} equipped! ${bought.note}`, 2.8);
    } else {
      sfx.denied();
      say(w, 'Not enough coins — sell fish or catch more.', 2.4);
    }
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.w / rect.width),
    y: (event.clientY - rect.top) * (VIEW.h / rect.height),
  };
}

function hit(rects, point) {
  return rects.find((r) =>
    point.x >= r.x && point.x <= r.x + r.w && point.y >= r.y && point.y <= r.y + r.h);
}

canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  input.held = true;
  input.reeling = true;
  if (w.state === 'shop') {
    const rect = hit(shopRects(w), point);
    if (rect) handleShopClick(rect.id);
    return;
  }
  const rect = hit(uiRects(w), point);
  if (rect && (w.state === 'idle' || w.state === 'title' || w.state === 'caught')) {
    if (rect.id === 'shop') { ensureAudio(); openShop(); return; }
    if (rect.id.startsWith('spot:')) {
      setSpot(SPOTS.find((s) => s.id === rect.id.slice(5)));
      return;
    }
  }
  pressAction();
});

window.addEventListener('pointerup', () => {
  input.held = false;
  input.reeling = false;
  releaseAction();
});

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (event.code === 'Space') {
    event.preventDefault();
    input.held = true;
    input.reeling = true;
    pressAction();
  } else if (key === 'b' || key === 'l') {
    ensureAudio();
    openShop();
  } else if (key === 'm') {
    ensureAudio();
    say(w, toggleMute() ? 'Sound off.' : 'Sound on.', 1.6);
  } else if (key === 'r' && (w.state === 'dayend' || w.state === 'title')) {
    restart();
  } else {
    const spot = SPOTS.find((s) => s.key === key);
    if (spot) setSpot(spot);
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') {
    input.held = false;
    input.reeling = false;
    releaseAction();
  }
});

function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0.016);
  frame.last = now;

  if (!shot) {
    const clockRuns = !['title', 'shop', 'dayend'].includes(w.state);
    if (clockRuns) {
      w.time += dt;
      if (w.time >= DAY_SECONDS && w.state !== 'fight' && w.state !== 'bite') {
        w.state = 'dayend';
        sfx.dayEnd();
      }
    } else if (w.state === 'title') {
      w.time += dt * 0.15; // gentle dawn drift behind the title
    }
    updateFishing(w, dt, input);
    updateAmbient(w, dt);
  }

  drawScene(ctx, w);
  drawCaughtCard(ctx, w);
  drawShop(ctx, w);
  drawDayEnd(ctx, w);
  if (w.state === 'title') drawTitle(ctx, w);
  requestAnimationFrame(frame);
}
frame.last = performance.now();

// ---- Screenshot staging -------------------------------------------------
// ?shot=cast|fight|caught|shop freezes a real, reachable game state so the
// entry's screenshots photograph the game itself, never a mock-up.

function fakeCatch(speciesId, kg, coins, trophy = false) {
  return { species: SPECIES.find((s) => s.id === speciesId), kg, coins, trophy };
}

function stageShot(name) {
  const logSeed = [
    fakeCatch('minnow', 0.42, 8),
    fakeCatch('perch', 1.35, 24),
    fakeCatch('mullet', 2.4, 58),
    fakeCatch('pike', 3.8, 112),
    fakeCatch('perch', 1.02, 18),
    fakeCatch('eel', 2.2, 104),
    fakeCatch('mullet', 1.7, 40),
  ];
  for (const c of logSeed) recordCatch(w, c);
  w.basket = logSeed.slice(-3);
  w.soldTotal = 92;
  w.coins = 184;
  w.gear = { rod: 1, bait: 1, line: 0 };
  w.ambientFish = [
    { x: 640, y: 540, dir: 1, speed: 0, size: 44, wobble: 1 },
    { x: 900, y: 610, dir: -1, speed: 0, size: 58, wobble: 3 },
    { x: 1080, y: 520, dir: -1, speed: 0, size: 34, wobble: 5 },
    { x: 520, y: 640, dir: 1, speed: 0, size: 38, wobble: 2 },
  ];
  w.ripples = [
    { x: 760, y: SURFACE_Y, r: 42, life: 0.8 },
    { x: 1020, y: SURFACE_Y, r: 26, life: 0.6 },
  ];

  if (name === 'cast') {
    w.time = DAY_SECONDS * 0.07;
    w.spot = SPOTS[0];
    w.state = 'charging';
    w.power = 0.82;
  } else if (name === 'fight') {
    w.time = DAY_SECONDS * 0.79;
    w.spot = SPOTS[1];
    w.state = 'fight';
    w.fish = fakeCatch('koi', 4.26, 392, true);
    w.tension = 57;
    w.distance = 0.46;
    w.staminaLeft = 4;
    w.surgeWarn = 0.4;
    w.fishAngle = -0.18;
    w.bobber = { x: 752, y: SURFACE_Y };
    say(w, 'Hooked! Something heavy is on the line…', 99);
  } else if (name === 'caught') {
    w.time = DAY_SECONDS * 0.84;
    w.spot = SPOTS[2];
    const trophy = fakeCatch('arowana', 8.74, 1510, true);
    recordCatch(w, trophy);
    w.basket = [...logSeed.slice(-3), trophy];
    w.state = 'caught';
    w.bobber = null;
  } else if (name === 'shop') {
    w.time = DAY_SECONDS * 0.58;
    w.spot = SPOTS[1];
    w.coins = 326;
    w.state = 'shop';
    returnState = 'idle';
  } else {
    w.state = 'idle';
  }
}

if (shot) stageShot(shot);
requestAnimationFrame(frame);
