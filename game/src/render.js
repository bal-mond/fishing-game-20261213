// render.js — the harbor itself: phase-lit sky, parallax hills and
// lighthouse, pier with lanterns, layered water with depth bands, the
// fisher and bending rod, line, bobber, and the HUD that always shows the
// catch count, the coins, and what the day is worth.

import { SPOTS } from './species.js';
import {
  basketValue, clockLabel, dayFraction, dayWorth, gearTier, phase, DAY_GOAL,
} from './world.js';
import {
  VIEW, SURFACE_Y, ROD_TIP, CAST_MIN_X, CAST_MAX_X,
  castTargetX, depthBand, fishX, GREEN_LOW, GREEN_HIGH,
} from './fishing.js';
import { drawFish, drawSilhouette } from './fishart.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = 'rgba(13,28,42,0.88)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 16);
  ctx.strokeStyle = 'rgba(255,214,140,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function text(ctx, str, x, y, { size = 20, color = '#fff', align = 'left', weight = 700 } = {}) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// Clickable regions, shared by the painter and the input handler.
export function uiRects(w) {
  const rects = [];
  SPOTS.forEach((spot, i) => {
    rects.push({ id: `spot:${spot.id}`, x: 18 + i * 196, y: 76, w: 186, h: 40 });
  });
  rects.push({ id: 'shop', x: VIEW.w - 218, y: 76, w: 200, h: 44 });
  return rects;
}

function drawSky(ctx, w) {
  const p = phase(w);
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, p.sky[0]);
  grad.addColorStop(0.62, p.sky[1]);
  grad.addColorStop(1, p.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, SURFACE_Y);

  // Sun travelling its arc; low and warm at both ends of the day.
  const f = dayFraction(w);
  const sunX = 180 + f * 920;
  const sunY = SURFACE_Y - 40 - Math.sin(f * Math.PI) * 300;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)');
  glow.addColorStop(0.25, 'rgba(255,205,120,0.45)');
  glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds, two parallax layers.
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 230 + w.time * (4 + i)) % (VIEW.w + 260)) - 130;
    const cy = 70 + (i % 3) * 52;
    cloud(ctx, cx, cy, 46 + (i % 3) * 16);
  }

  // Birds heading home as the light goes.
  ctx.strokeStyle = 'rgba(30,40,60,0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 310 + w.time * 26) % (VIEW.w + 120)) - 60;
    const by = 110 + i * 26 + Math.sin(w.time * 2 + i) * 6;
    const flap = Math.sin(w.time * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, s, s * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x - s * 0.55, y + s * 0.1, s * 0.62, s * 0.26, 0, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.55, y + s * 0.08, s * 0.66, s * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHillsAndLighthouse(ctx, w) {
  // Far hills.
  ctx.fillStyle = 'rgba(58,84,110,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= VIEW.w; x += 40) {
    ctx.lineTo(x, SURFACE_Y - 66 - Math.sin(x * 0.006 + 2) * 44 - Math.sin(x * 0.017) * 16);
  }
  ctx.lineTo(VIEW.w, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  // Near headland on the right with the lighthouse.
  ctx.fillStyle = 'rgba(38,62,84,0.85)';
  ctx.beginPath();
  ctx.moveTo(1010, SURFACE_Y);
  ctx.quadraticCurveTo(1120, SURFACE_Y - 92, 1280, SURFACE_Y - 58);
  ctx.lineTo(1280, SURFACE_Y);
  ctx.closePath();
  ctx.fill();

  const lx = 1152;
  const ly = SURFACE_Y - 86;
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(lx - 17, ly);
  ctx.lineTo(lx - 11, ly - 108);
  ctx.lineTo(lx + 11, ly - 108);
  ctx.lineTo(lx + 17, ly);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(lx - 14.5, ly - 78, 29, 20);
  ctx.fillRect(lx - 12.5, ly - 40, 25, 18);
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(lx - 13, ly - 126, 26, 18);
  ctx.beginPath();
  ctx.moveTo(lx - 16, ly - 126);
  ctx.lineTo(lx, ly - 146);
  ctx.lineTo(lx + 16, ly - 126);
  ctx.closePath();
  ctx.fill();
  // Lamp beam sweeping when the light is low.
  const dim = phase(w).id === 'dawn' || phase(w).id === 'dusk' || phase(w).id === 'golden';
  if (dim) {
    const ang = Math.sin(w.time * 0.35) * 0.5 + 2.75;
    const beam = ctx.createLinearGradient(lx, ly - 117, lx + Math.cos(ang) * 420, ly - 117 + Math.sin(ang) * 420);
    beam.addColorStop(0, 'rgba(255,230,160,0.5)');
    beam.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 117);
    ctx.lineTo(lx + Math.cos(ang - 0.09) * 430, ly - 117 + Math.sin(ang - 0.09) * 430);
    ctx.lineTo(lx + Math.cos(ang + 0.09) * 430, ly - 117 + Math.sin(ang + 0.09) * 430);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(lx, ly - 117, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawWater(ctx, w) {
  const p = phase(w);
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, VIEW.h);
  grad.addColorStop(0, p.id === 'dusk' || p.id === 'dawn' ? '#2e5f7a' : '#2f86ad');
  grad.addColorStop(0.35, '#1d5f82');
  grad.addColorStop(1, '#0a2e47');
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, VIEW.w, VIEW.h - SURFACE_Y);

  // Sun glitter path.
  const f = dayFraction(w);
  const sunX = 180 + f * 920;
  ctx.fillStyle = 'rgba(255,230,170,0.20)';
  for (let i = 0; i < 26; i++) {
    const y = SURFACE_Y + 8 + i * 10;
    const spread = 26 + i * 7;
    const x = sunX + Math.sin(w.time * 2.2 + i * 1.9) * spread * 0.5;
    ctx.fillRect(x - spread / 2, y, spread, 3);
  }

  // Light rays slanting down.
  ctx.fillStyle = 'rgba(190,235,255,0.06)';
  for (let i = 0; i < 5; i++) {
    const x = 460 + i * 180 + Math.sin(w.time * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 70, SURFACE_Y);
    ctx.lineTo(x + 190, VIEW.h);
    ctx.lineTo(x + 60, VIEW.h);
    ctx.closePath();
    ctx.fill();
  }

  // Spot dressing under the surface.
  if (w.spot.id === 'kelp') drawKelp(ctx, w);
  if (w.spot.id === 'trench') drawTrench(ctx, w);
  if (w.spot.id === 'pier') drawPierPiles(ctx, w);

  for (const fish of w.ambientFish) {
    drawSilhouette(ctx, fish.x, fish.y, fish.size, fish.dir, fish.wobble);
  }

  // Surface wave line.
  ctx.strokeStyle = 'rgba(230,250,255,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.03 + w.time * 2.4) * 2.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Depth band labels while aiming, so cast distance is a real choice.
  if (w.state === 'idle' || w.state === 'charging') {
    const bands = [
      ['SHALLOWS', CAST_MIN_X, CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * 0.34],
      ['KELP EDGE', CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * 0.34, CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * 0.72],
      ['DEEP WATER ★', CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * 0.72, CAST_MAX_X],
    ];
    for (const [label, x0, x1] of bands) {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(x0, SURFACE_Y + 4, x1 - x0, 30);
      text(ctx, label, (x0 + x1) / 2, SURFACE_Y + 20, { size: 15, color: 'rgba(255,255,255,0.9)', align: 'center' });
    }
  }
}

function drawKelp(ctx, w) {
  ctx.strokeStyle = 'rgba(46,125,79,0.8)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = 470 + i * 66;
    const sway = Math.sin(w.time * 0.9 + i * 1.3) * 16;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.h);
    ctx.quadraticCurveTo(x + sway, VIEW.h - 110, x + sway * 1.7, VIEW.h - 200 - (i % 3) * 34);
    ctx.stroke();
  }
}

function drawTrench(ctx, w) {
  ctx.fillStyle = 'rgba(4,20,34,0.85)';
  ctx.beginPath();
  ctx.moveTo(760, VIEW.h);
  ctx.lineTo(900, VIEW.h - 120);
  ctx.lineTo(1040, VIEW.h - 60);
  ctx.lineTo(1180, VIEW.h - 150);
  ctx.lineTo(1280, VIEW.h - 90);
  ctx.lineTo(1280, VIEW.h);
  ctx.closePath();
  ctx.fill();
  // Glowing plankton in the dark.
  for (let i = 0; i < 30; i++) {
    const x = 820 + ((i * 137) % 430);
    const y = SURFACE_Y + 90 + ((i * 89) % 170) + Math.sin(w.time * 1.4 + i) * 5;
    ctx.fillStyle = `rgba(140,230,255,${0.25 + 0.35 * Math.abs(Math.sin(w.time + i))})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPierPiles(ctx, w) {
  ctx.fillStyle = 'rgba(30,50,66,0.7)';
  for (const x of [60, 170, 290]) ctx.fillRect(x, SURFACE_Y, 22, VIEW.h - SURFACE_Y);
  // A shy crab on the harbor floor.
  const cx = 520 + Math.sin(w.time * 0.3) * 60;
  ctx.fillStyle = '#c95f4a';
  ctx.beginPath();
  ctx.ellipse(cx, VIEW.h - 18, 17, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 20, VIEW.h - 28, 7, 0, Math.PI * 2);
  ctx.arc(cx + 20, VIEW.h - 28, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawPierAndFisher(ctx, w) {
  // Deck planks.
  ctx.fillStyle = '#7a5a3d';
  ctx.fillRect(0, SURFACE_Y - 14, 372, 16);
  ctx.fillStyle = '#8f6c47';
  for (let x = 6; x < 372; x += 34) ctx.fillRect(x, SURFACE_Y - 14, 28, 5);
  ctx.fillStyle = '#5d4429';
  for (const x of [40, 160, 300]) ctx.fillRect(x, SURFACE_Y, 20, 130);

  // Lantern posts — the harbor's namesake.
  for (const x of [52, 330]) {
    ctx.fillStyle = '#3d2f22';
    ctx.fillRect(x - 3, SURFACE_Y - 128, 6, 114);
    const flicker = 0.85 + Math.sin(w.time * 9 + x) * 0.15;
    const glow = ctx.createRadialGradient(x, SURFACE_Y - 140, 2, x, SURFACE_Y - 140, 58);
    glow.addColorStop(0, `rgba(255,205,110,${0.65 * flicker})`);
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 60, SURFACE_Y - 200, 120, 120);
    roundRect(ctx, x - 11, SURFACE_Y - 156, 22, 30, 5);
    ctx.fillStyle = '#ffca7a';
    ctx.fill();
    ctx.strokeStyle = '#3d2f22';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Tackle box and basket beside the fisher.
  ctx.fillStyle = '#b84a39';
  roundRect(ctx, 120, SURFACE_Y - 44, 62, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#8f3627';
  ctx.fillRect(120, SURFACE_Y - 44, 62, 8);
  ctx.strokeStyle = '#a97c50';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(186, SURFACE_Y - 14);
  ctx.lineTo(196, SURFACE_Y - 52);
  ctx.lineTo(238, SURFACE_Y - 52);
  ctx.lineTo(248, SURFACE_Y - 14);
  ctx.stroke();
  if (w.basket.length > 0) {
    const top = w.basket[w.basket.length - 1];
    drawFish(ctx, top.species, 217, SURFACE_Y - 58, 58, -0.25);
  }
  text(ctx, `Basket: ${w.basket.length}`, 217, SURFACE_Y + 22, { size: 17, align: 'center', color: '#ffe9a8' });

  drawFisher(ctx, w);
}

function drawFisher(ctx, w) {
  const x = 262;
  const deckY = SURFACE_Y - 14;
  const fighting = w.state === 'fight' || w.state === 'bite';
  const lean = fighting ? 0.16 : w.state === 'charging' ? -0.12 - w.power * 0.14 : 0.05;
  ctx.save();
  ctx.translate(x, deckY);
  ctx.rotate(lean * 0.4);

  // Legs and boots.
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -62);
  ctx.lineTo(-13, -6);
  ctx.moveTo(2, -62);
  ctx.lineTo(17, -6);
  ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(-24, -10, 22, 9);
  ctx.fillRect(10, -10, 24, 9);

  // Coat.
  ctx.fillStyle = '#e0a458';
  ctx.beginPath();
  ctx.moveTo(-19, -58);
  ctx.quadraticCurveTo(-24, -118, -6, -128);
  ctx.lineTo(16, -128);
  ctx.quadraticCurveTo(26, -92, 20, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98a3e';
  ctx.fillRect(-19, -72, 40, 7);

  // Head, hat, scarf.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(5, -146, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.ellipse(5, -158, 27, 7, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5, -158, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c94f4f';
  roundRect(ctx, -9, -134, 30, 10, 5);
  ctx.fill();

  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#e0a458';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(10, -116);
  ctx.quadraticCurveTo(38, -104, 58, -88);
  ctx.moveTo(8, -106);
  ctx.quadraticCurveTo(30, -92, 46, -78);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(58, -88, 7, 0, Math.PI * 2);
  ctx.arc(46, -78, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawRod(ctx, w);
}

export function rodTipNow(w) {
  // The tip bends toward the fish as tension climbs, and back on the charge.
  if (w.state === 'fight' || w.state === 'bite') {
    const bend = Math.min(1, w.tension / 110);
    return { x: ROD_TIP.x + bend * 46, y: ROD_TIP.y + bend * 58 };
  }
  if (w.state === 'charging') {
    return { x: ROD_TIP.x - w.power * 44, y: ROD_TIP.y - w.power * 26 };
  }
  return { ...ROD_TIP };
}

function drawRod(ctx, w) {
  const grip = { x: 320, y: SURFACE_Y - 102 };
  const tip = rodTipNow(w);
  const mid = {
    x: (grip.x + tip.x) / 2 + (tip.x - grip.x) * 0.12,
    y: (grip.y + tip.y) / 2 - 16,
  };
  ctx.strokeStyle = w.gear.rod >= 3 ? '#8a6a2f' : '#6b4a2a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 16);
  ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath();
  ctx.arc(grip.x + 8, grip.y + 12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d8590';
  ctx.beginPath();
  ctx.arc(grip.x + 8, grip.y + 12, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawLineAndBobber(ctx, w) {
  const tip = rodTipNow(w);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.8;

  if (w.state === 'charging') {
    // Dotted arc preview + landing ring in its depth band.
    const targetX = castTargetX(w.power, gearTier(w, 'rod').cast);
    ctx.fillStyle = '#ffd166';
    for (let i = 1; i < 16; i++) {
      const t = i / 16;
      const x = tip.x + (targetX - tip.x) * t;
      const y = tip.y + (SURFACE_Y - tip.y) * t - Math.sin(t * Math.PI) * (150 + w.power * 130);
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(targetX, SURFACE_Y + 4, 30, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, depthBand(targetX).name, targetX, SURFACE_Y - 26,
      { size: 19, align: 'center', color: '#ffd166' });
    return;
  }

  if (!w.bobber && w.state !== 'fight' && w.state !== 'caught') return;

  if (w.state === 'fight' && w.fish) {
    const fx = fishX(w);
    const fy = SURFACE_Y + 26 + Math.sin(w.time * 5) * 8;
    // Taut line, colored by danger.
    ctx.strokeStyle = w.tension > GREEN_HIGH ? '#ff6b5e' : w.tension >= GREEN_LOW ? '#a8e063' : 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) + 26, fx + 34, fy - 8);
    ctx.stroke();
    const len = 92 + Math.min(120, w.fish.kg * 13);
    drawFish(ctx, w.fish.species, fx, fy, len, w.fishAngle ?? 0, true,
      w.surgeWarn > 0 ? 1 : 0);
    if (w.surgeWarn > 0) {
      text(ctx, '⚠ SURGE!', fx, fy - 74, { size: 30, align: 'center', color: '#ffd166' });
    }
    return;
  }

  if (w.bobber) {
    const b = w.bobber;
    const bobY = w.state === 'waiting' ? b.y + Math.sin(w.time * 2.6) * 3.5
      : w.state === 'bite' ? b.y + 13 : b.y;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = w.state === 'casting' ? 8 : 46;
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, bobY) + sag, b.x, bobY);
    ctx.stroke();
    // Bobber: red over white.
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.arc(b.x, bobY - 4, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(b.x, bobY - 4, 10, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, bobY - 4, 10, 0, Math.PI * 2);
    ctx.stroke();
    if (w.state === 'bite') {
      // The bite reads from across the room.
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(b.x, bobY - 66, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b84a39';
      ctx.lineWidth = 4;
      ctx.stroke();
      text(ctx, '!', b.x, bobY - 64, { size: 44, align: 'center', color: '#b84a39' });
    }
  }
}

function drawParticles(ctx, w) {
  for (const r of w.ripples) {
    ctx.strokeStyle = `rgba(230,250,255,${Math.max(0, r.life) * 0.65})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 3, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of w.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, w) {
  panel(ctx, 12, 10, VIEW.w - 24, 58, 'rgba(10,24,38,0.82)');
  text(ctx, '🏮 Lantern Tide', 30, 40, { size: 25, color: '#ffd9a0' });
  const p = phase(w);
  text(ctx, `${clockLabel(w)} · ${p.name}`, 238, 40, { size: 20, color: '#cfe8f5' });
  // Day progress.
  roundRect(ctx, 238, 56, 170, 7, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
  roundRect(ctx, 238, 56, 170 * dayFraction(w), 7, 3);
  ctx.fillStyle = '#ffd166';
  ctx.fill();

  text(ctx, `Caught: ${w.caughtCount}`, 448, 40, { size: 22, color: '#fff' });
  text(ctx, `Coins: ${w.coins}`, 612, 40, { size: 22, color: '#ffd166' });
  text(ctx, `Basket: ${basketValue(w)}c`, 768, 40, { size: 22, color: '#a8e063' });
  text(ctx, `Day worth: ${dayWorth(w)} / ${DAY_GOAL}c`, 1248, 40,
    { size: 21, color: dayWorth(w) >= DAY_GOAL ? '#a8e063' : '#fff', align: 'right' });

  // Spot tabs.
  for (const rect of uiRects(w)) {
    if (rect.id.startsWith('spot:')) {
      const spot = SPOTS.find((s) => `spot:${s.id}` === rect.id);
      const active = w.spot.id === spot.id;
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 11);
      ctx.fillStyle = active ? 'rgba(255,209,102,0.92)' : 'rgba(10,24,38,0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,140,0.5)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      text(ctx, `${spot.key} · ${spot.name}`, rect.x + rect.w / 2, rect.y + 21,
        { size: 18, align: 'center', color: active ? '#4a3410' : '#eaf6ff' });
    } else if (rect.id === 'shop') {
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 11);
      ctx.fillStyle = 'rgba(184,74,57,0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,140,0.6)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      text(ctx, '🛒 Shop & Log (B)', rect.x + rect.w / 2, rect.y + 23,
        { size: 19, align: 'center', color: '#fff' });
    }
  }
  text(ctx, `${gearTier(w, 'rod').name} · ${gearTier(w, 'bait').name} · ${gearTier(w, 'line').name}`,
    18, 136, { size: 16, color: 'rgba(255,255,255,0.85)', weight: 600 });
}

function drawPowerMeter(ctx, w) {
  if (w.state !== 'charging') return;
  const x = 392;
  const y = 196;
  panel(ctx, x - 14, y - 44, 316, 92);
  text(ctx, 'CAST POWER', x + 136, y - 24, { size: 17, align: 'center', color: '#ffd9a0' });
  roundRect(ctx, x, y, 272, 26, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + 272, 0);
  grad.addColorStop(0, '#7fd08c');
  grad.addColorStop(0.65, '#ffd166');
  grad.addColorStop(1, '#ff6b5e');
  roundRect(ctx, x, y, 272 * w.power, 26, 8);
  ctx.fillStyle = grad;
  ctx.fill();
  text(ctx, 'Release! Farther = deeper = rarer', x + 144, y + 42,
    { size: 15, align: 'center', color: '#cfe8f5', weight: 600 });
}

function drawTensionMeter(ctx, w) {
  if (w.state !== 'fight') return;
  const snapAt = gearTier(w, 'line').snap;
  const x = 340;
  const y = 636;
  const width = 640;
  panel(ctx, x - 18, y - 52, width + 36, 104);
  text(ctx, 'LINE TENSION — hold SPACE / mouse to reel, ease off in the red',
    x + width / 2, y - 32, { size: 17, align: 'center', color: '#ffd9a0' });
  // Track with slack / green / danger zones scaled to the line's snap point.
  const scale = (v) => x + (v / snapAt) * width;
  roundRect(ctx, x, y - 12, width, 26, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  ctx.fillStyle = 'rgba(168,224,99,0.85)';
  ctx.fillRect(scale(GREEN_LOW), y - 12, scale(GREEN_HIGH) - scale(GREEN_LOW), 26);
  ctx.fillStyle = 'rgba(255,107,94,0.85)';
  ctx.fillRect(scale(GREEN_HIGH), y - 12, scale(snapAt) - scale(GREEN_HIGH), 26);
  text(ctx, 'SLACK', scale(GREEN_LOW / 2), y + 1, { size: 13, align: 'center', color: '#dfeaf2' });
  text(ctx, 'REEL ✓', (scale(GREEN_LOW) + scale(GREEN_HIGH)) / 2, y + 1,
    { size: 15, align: 'center', color: '#1d3a12' });
  text(ctx, 'SNAP!', (scale(GREEN_HIGH) + scale(snapAt)) / 2, y + 1,
    { size: 15, align: 'center', color: '#4a1008' });
  // Needle.
  const nx = scale(Math.min(w.tension, snapAt));
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 22);
  ctx.lineTo(nx - 9, y - 38);
  ctx.lineTo(nx + 9, y - 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 2.5, y - 14, 5, 30);
  // Fish distance + stamina.
  text(ctx, `Fish: ${Math.round(w.distance * 42)} m`, x + 4, y + 34, { size: 16, color: '#cfe8f5' });
  roundRect(ctx, x + 110, y + 26, 300, 13, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  roundRect(ctx, x + 110, y + 26, 300 * Math.max(0, 1 - w.distance), 13, 6);
  ctx.fillStyle = '#5fb8e6';
  ctx.fill();
  text(ctx, w.surge > 0 ? '🌊 IT SURGES — LET GO!' : w.surgeWarn > 0 ? '⚠ surge coming…' : 'Read the fish: reel in the green',
    x + width - 4, y + 34,
    { size: 17, align: 'right', color: w.surge > 0 ? '#ff9d8a' : '#ffe9a8' });
}

function drawHintAndMessage(ctx, w) {
  const hints = {
    idle: 'Hold SPACE or mouse to charge your cast · 1/2/3 change spot · B shop & log',
    charging: 'Release to cast!',
    waiting: 'Wait for the bobber… strike only when you see !',
    bite: 'NOW! Press SPACE or click to set the hook!',
    fight: '',
    caught: 'Press SPACE or click to keep fishing · B to sell & upgrade',
    title: '',
    shop: '',
    dayend: '',
  };
  const hint = hints[w.state];
  if (hint) {
    const width = hint.length * 10.4 + 36;
    panel(ctx, (VIEW.w - width) / 2, VIEW.h - 52, width, 40, 'rgba(10,24,38,0.78)');
    text(ctx, hint, VIEW.w / 2, VIEW.h - 31, { size: 18, align: 'center', color: '#eaf6ff' });
  }
  if (w.message && w.time < w.messageUntil && w.state !== 'title') {
    const width = Math.min(880, w.message.length * 11 + 44);
    panel(ctx, (VIEW.w - width) / 2, 128, width, 46, 'rgba(74,52,16,0.9)');
    text(ctx, w.message, VIEW.w / 2, 152, { size: 20, align: 'center', color: '#ffe9a8' });
  }
}

// Recent catches, bottom-left: the running log the day is judged by.
function drawMiniLog(ctx, w) {
  if (w.log.length === 0 || w.state === 'shop' || w.state === 'title' || w.state === 'fight') return;
  const rows = w.log.slice(-4).reverse();
  const h = 40 + rows.length * 27;
  panel(ctx, 14, VIEW.h - h - 14, 322, h, 'rgba(10,24,38,0.78)');
  text(ctx, `★ Catch log — ${w.caughtCount} counted`, 30, VIEW.h - h + 8,
    { size: 17, color: '#ffd9a0' });
  rows.forEach((c, i) => {
    text(ctx, `#${w.caughtCount - i} ${c.species.name}`, 30, VIEW.h - h + 38 + i * 27,
      { size: 16, color: '#eaf6ff', weight: 600 });
    text(ctx, `${c.kg.toFixed(2)} kg · ${c.coins}c`, 320, VIEW.h - h + 38 + i * 27,
      { size: 16, color: '#ffd166', align: 'right' });
  });
}

export function drawScene(ctx, w) {
  ctx.save();
  if (w.shake > 0) {
    ctx.translate((Math.random() - 0.5) * w.shake * 22, (Math.random() - 0.5) * w.shake * 14);
  }
  drawSky(ctx, w);
  drawHillsAndLighthouse(ctx, w);
  drawWater(ctx, w);
  drawPierAndFisher(ctx, w);
  drawLineAndBobber(ctx, w);
  drawParticles(ctx, w);
  ctx.restore();

  drawHud(ctx, w);
  drawMiniLog(ctx, w);
  drawPowerMeter(ctx, w);
  drawTensionMeter(ctx, w);
  drawHintAndMessage(ctx, w);
}
