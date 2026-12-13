// panels.js — the screens over the harbor: title, the catch card that
// counts each fish, the shop & log that shows what the day was worth, and
// the dusk summary. Buttons are described once here and shared with input.

import { GEAR, RARITY } from './species.js';
import {
  basketValue, dayRating, dayWorth, formatKg, gearTier, nextTier, DAY_GOAL,
} from './world.js';
import { VIEW } from './fishing.js';
import { panel, roundRect, text } from './render.js';
import { drawFish } from './fishart.js';

const SHOP = { x: 150, y: 96, w: 980, h: 540 };

export function shopRects(w) {
  const rects = [
    { id: 'sell', x: SHOP.x + 36, y: SHOP.y + 118, w: 400, h: 52 },
    { id: 'close-shop', x: SHOP.x + SHOP.w - 196, y: SHOP.y + SHOP.h - 66, w: 160, h: 46 },
  ];
  ['rod', 'bait', 'line'].forEach((kind, i) => {
    rects.push({
      id: `buy:${kind}`,
      x: SHOP.x + 352, y: SHOP.y + 202 + i * 104, w: 84, h: 78,
    });
  });
  return rects;
}

function button(ctx, rect, label, { fill = '#b84a39', color = '#fff', size = 19 } = {}) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2, { size, align: 'center', color });
}

export function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(8,18,30,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 290, 104, 700, 470);
  text(ctx, '🏮 LANTERN TIDE 🏮', VIEW.w / 2, 168, { size: 54, align: 'center', color: '#ffd9a0' });
  text(ctx, 'One day at Dawn Harbor. Dawn to dusk, make it pay.',
    VIEW.w / 2, 214, { size: 21, align: 'center', color: '#cfe8f5', weight: 600 });

  const lines = [
    ['🎣  CAST', 'Hold SPACE / mouse to charge — farther casts reach deeper, rarer water.'],
    ['❗  BITE', 'Wait for the ! then strike instantly. Striking at a nibble scares it.'],
    ['🌊  FIGHT', 'Hold to reel, keep tension in the GREEN. Ease off when it surges.'],
    ['🛒  SELL & UPGRADE', 'Basket fish sell at the shop. Better rod, bait and line change everything.'],
    ['🌅  THE DAY', `Spots (1/2/3) and the hour matter. Goal: a day worth ${DAY_GOAL} coins by dusk.`],
  ];
  lines.forEach(([head, body], i) => {
    const y = 268 + i * 52;
    text(ctx, head, 352, y, { size: 20, color: '#ffd166' });
    text(ctx, body, 352, y + 25, { size: 17, color: '#eaf6ff', weight: 600 });
  });

  const pulse = 0.75 + Math.sin(w.time * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Press SPACE or click to start fishing', VIEW.w / 2, 548,
    { size: 26, align: 'center', color: '#a8e063' });
  ctx.globalAlpha = 1;
}

export function drawCaughtCard(ctx, w) {
  if (w.state !== 'caught' || !w.lastCatch) return;
  const c = w.lastCatch;
  const s = c.species;
  const rarity = RARITY[s.rarity];
  const x = 688;
  const y = 150;
  panel(ctx, x, y, 520, 330, 'rgba(13,32,30,0.94)');
  text(ctx, c.trophy ? '🏆 TROPHY CATCH!' : '🎉 CATCH LANDED!',
    x + 260, y + 38, { size: 30, align: 'center', color: '#ffd166' });
  drawFish(ctx, s, x + 260, y + 128, 300, Math.sin(w.time * 3) * 0.06, false,
    s.rarity >= 2 ? 1 : 0);
  text(ctx, s.name, x + 260, y + 196, { size: 34, align: 'center', color: '#fff' });
  text(ctx, `★ ${rarity.name} ★`, x + 260, y + 230,
    { size: 20, align: 'center', color: rarity.color });
  text(ctx, `${formatKg(c.kg)}  ·  worth ${c.coins} coins`,
    x + 260, y + 264, { size: 23, align: 'center', color: '#ffe9a8' });
  text(ctx, `✓ Catch #${w.caughtCount} counted — basket now ${basketValue(w)}c`,
    x + 260, y + 300, { size: 19, align: 'center', color: '#a8e063' });
}

export function drawShop(ctx, w) {
  if (w.state !== 'shop') return;
  ctx.fillStyle = 'rgba(8,18,30,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 'rgba(16,30,44,0.97)');
  text(ctx, '🛒 Harbor Shop & Catch Log', SHOP.x + 36, SHOP.y + 42,
    { size: 32, color: '#ffd9a0' });
  text(ctx, `${w.coins} coins · basket ${basketValue(w)}c · day worth ${dayWorth(w)} / ${DAY_GOAL}c`,
    SHOP.x + 36, SHOP.y + 80, { size: 20, color: '#cfe8f5' });

  const rects = shopRects(w);
  const sell = rects.find((r) => r.id === 'sell');
  button(ctx, sell,
    w.basket.length ? `Sell ${w.basket.length} fish for ${basketValue(w)}c` : 'Basket is empty',
    { fill: w.basket.length ? '#4e9a51' : '#54626e', size: 21 });

  // Gear rows: current tier, what the next one changes, and its price.
  ['rod', 'bait', 'line'].forEach((kind, i) => {
    const y = SHOP.y + 196 + i * 104;
    const current = gearTier(w, kind);
    const next = nextTier(w, kind);
    roundRect(ctx, SHOP.x + 36, y, 306, 90, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    text(ctx, `${GEAR[kind].icon} ${GEAR[kind].label}: ${current.name}`,
      SHOP.x + 54, y + 26, { size: 20, color: '#fff' });
    text(ctx, next ? `Next: ${next.name} — ${next.note}` : 'Best in the harbor. ★',
      SHOP.x + 54, y + 58, { size: 16, color: '#cfe8f5', weight: 600 });
    // Tier pips.
    for (let t = 0; t < GEAR[kind].tiers.length; t++) {
      ctx.fillStyle = t <= w.gear[kind] ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(SHOP.x + 268 + t * 18, y + 24, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const buy = rects.find((r) => r.id === `buy:${kind}`);
    if (next) {
      const afford = w.coins >= next.cost;
      button(ctx, buy, `BUY\n${next.cost}c`,
        { fill: afford ? '#b84a39' : '#54626e', size: 20 });
      // Canvas text is single-line; draw the two lines explicitly.
      roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 12);
      ctx.fillStyle = afford ? '#b84a39' : '#54626e';
      ctx.fill();
      text(ctx, 'BUY', buy.x + buy.w / 2, buy.y + 26, { size: 20, align: 'center' });
      text(ctx, `${next.cost}c`, buy.x + buy.w / 2, buy.y + 54,
        { size: 20, align: 'center', color: '#ffd166' });
    } else {
      button(ctx, buy, 'MAX ★', { fill: '#54626e', size: 20 });
    }
  });

  // The log: every catch today, and what the day added up to.
  const lx = SHOP.x + 492;
  roundRect(ctx, lx, SHOP.y + 118, 452, 352, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  text(ctx, `★ Catch log — ${w.caughtCount} fish counted`, lx + 20, SHOP.y + 144,
    { size: 20, color: '#ffd9a0' });
  const rows = [...w.log].reverse().slice(0, 9);
  if (rows.length === 0) {
    text(ctx, 'Nothing yet. The harbor is waiting…', lx + 20, SHOP.y + 186,
      { size: 17, color: '#cfe8f5', weight: 600 });
  }
  rows.forEach((c, i) => {
    const y = SHOP.y + 180 + i * 31;
    drawFish(ctx, c.species, lx + 42, y, 52, 0);
    text(ctx, `#${w.caughtCount - i} ${c.species.name}`, lx + 92, y,
      { size: 17, color: '#eaf6ff', weight: 600 });
    text(ctx, `${formatKg(c.kg)} · ${c.coins}c`, lx + 432, y,
      { size: 17, color: '#ffd166', align: 'right' });
  });
  text(ctx, `Sold so far: ${w.soldTotal}c · Best fish: ${formatKg(w.bestKg)}`,
    lx + 20, SHOP.y + 446, { size: 17, color: '#a8e063' });

  const close = rects.find((r) => r.id === 'close-shop');
  button(ctx, close, 'Fish (B)', { fill: '#3f6d8e', size: 19 });
  text(ctx, 'Gear changes the cast, the bite and the fight — spend to earn.',
    SHOP.x + 36, SHOP.y + SHOP.h - 42, { size: 16, color: '#cfe8f5', weight: 600 });
}

export function drawDayEnd(ctx, w) {
  if (w.state !== 'dayend') return;
  ctx.fillStyle = 'rgba(8,14,28,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 340, 110, 600, 500);
  text(ctx, '🌇 Dusk at Dawn Harbor', VIEW.w / 2, 172,
    { size: 38, align: 'center', color: '#ffd9a0' });
  text(ctx, dayRating(w), VIEW.w / 2, 222,
    { size: 30, align: 'center', color: '#a8e063' });

  const stats = [
    ['🐟 Fish caught & counted', `${w.caughtCount}`],
    ['⚖ Best fish', formatKg(w.bestKg)],
    ['🪙 Coins in pocket', `${w.coins}c`],
    ['🧺 Basket still unsold', `${basketValue(w)}c`],
    ['💰 What the day was worth', `${dayWorth(w)}c  (goal ${DAY_GOAL}c)`],
  ];
  stats.forEach(([label, value], i) => {
    const y = 282 + i * 46;
    text(ctx, label, 408, y, { size: 21, color: '#cfe8f5', weight: 600 });
    text(ctx, value, 872, y, { size: 21, color: '#ffd166', align: 'right' });
  });

  if (w.log.length > 0) {
    const best = [...w.log].sort((a, b) => b.coins - a.coins)[0];
    drawFish(ctx, best.species, VIEW.w / 2, 536, 190, 0, false, 1);
    text(ctx, `Catch of the day: ${best.species.name}, ${formatKg(best.kg)}, ${best.coins}c`,
      VIEW.w / 2, 578, { size: 19, align: 'center', color: '#ffe9a8' });
  }
  text(ctx, 'Press R or click for a new day', VIEW.w / 2, 618,
    { size: 20, align: 'center', color: '#fff' });
}
