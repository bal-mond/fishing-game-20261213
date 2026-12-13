// species.js — the fish, the fishing spots, the gear, and the day's phases.
// Everything the economy and the fight read about a catch lives here, so the
// other modules never hard-code a fish.

export const RARITY = [
  { name: 'Common', color: '#b8c7c9' },
  { name: 'Uncommon', color: '#7fd08c' },
  { name: 'Rare', color: '#5fb8e6' },
  { name: 'Epic', color: '#c792ea' },
  { name: 'Legendary', color: '#ffc857' },
];

// weight: [minKg, maxKg]; value: coins per kg before the size bonus.
// fight: how hard it pulls (0..1); stamina: seconds of green-zone reeling.
// spots: affinity per spot id; phases: affinity per phase id (0 = never).
// shape: body proportions for the painter; pattern: markings it draws.
export const SPECIES = [
  {
    id: 'minnow', name: 'Ember Minnow', rarity: 0, weight: [0.1, 0.6], value: 14,
    fight: 0.12, stamina: 2.2, spots: { pier: 10, kelp: 6, trench: 2 },
    phases: { dawn: 8, morning: 10, noon: 10, golden: 8, dusk: 6 },
    body: '#f2a65a', belly: '#ffe3b3', fin: '#d97b36', pattern: 'stripe', shape: 0.32,
    blurb: 'A thumb of sunrise that travels in sparks.',
  },
  {
    id: 'perch', name: 'Harbor Perch', rarity: 0, weight: [0.4, 1.8], value: 16,
    fight: 0.25, stamina: 3.4, spots: { pier: 10, kelp: 8, trench: 3 },
    phases: { dawn: 7, morning: 10, noon: 9, golden: 8, dusk: 5 },
    body: '#7fae5a', belly: '#e8f0c8', fin: '#e07a4a', pattern: 'bars', shape: 0.42,
    blurb: 'Striped dockside regular; honest weight, honest coin.',
  },
  {
    id: 'mullet', name: 'Silver Mullet', rarity: 1, weight: [0.8, 3.2], value: 22,
    fight: 0.42, stamina: 4.6, spots: { pier: 7, kelp: 9, trench: 5 },
    phases: { dawn: 9, morning: 8, noon: 6, golden: 10, dusk: 7 },
    body: '#a9c6cf', belly: '#f4fbfb', fin: '#6e93a3', pattern: 'stripe', shape: 0.36,
    blurb: 'Leaps at first light like it is dodging the sun.',
  },
  {
    id: 'pike', name: 'Kelp Pike', rarity: 1, weight: [1.2, 5.5], value: 27,
    fight: 0.55, stamina: 5.6, spots: { pier: 2, kelp: 12, trench: 4 },
    phases: { dawn: 8, morning: 9, noon: 7, golden: 9, dusk: 8 },
    body: '#4e7d4f', belly: '#d9e6b0', fin: '#39593c', pattern: 'spots', shape: 0.28,
    blurb: 'A green torpedo that lives inside the kelp curtains.',
  },
  {
    id: 'eel', name: 'Lantern Eel', rarity: 2, weight: [0.9, 4.0], value: 44,
    fight: 0.5, stamina: 6.4, spots: { pier: 4, kelp: 6, trench: 10 },
    phases: { dawn: 10, morning: 3, noon: 1, golden: 6, dusk: 12 },
    body: '#3d5a80', belly: '#98c1d9', fin: '#293f5c', pattern: 'glow', shape: 0.2,
    blurb: 'Carries its own harbor light down its spine.',
  },
  {
    id: 'sturgeon', name: 'Brass Sturgeon', rarity: 2, weight: [4, 14], value: 38,
    fight: 0.72, stamina: 8.5, spots: { pier: 1, kelp: 4, trench: 12 },
    phases: { dawn: 6, morning: 7, noon: 8, golden: 7, dusk: 6 },
    body: '#a98a4b', belly: '#e8d9ae', fin: '#7d6434', pattern: 'plates', shape: 0.34,
    blurb: 'Armored, ancient, and priced like the metal it wears.',
  },
  {
    id: 'koi', name: 'Moon Koi', rarity: 3, weight: [1.5, 6.5], value: 85,
    fight: 0.62, stamina: 7.5, spots: { pier: 5, kelp: 8, trench: 6 },
    phases: { dawn: 12, morning: 2, noon: 0, golden: 5, dusk: 10 },
    body: '#f6f1e7', belly: '#ffffff', fin: '#e4572e', pattern: 'patches', shape: 0.44,
    blurb: 'Only surfaces while the light is still deciding.',
  },
  {
    id: 'arowana', name: 'Crown Arowana', rarity: 4, weight: [3, 11], value: 160,
    fight: 0.9, stamina: 11, spots: { pier: 0, kelp: 3, trench: 9 },
    phases: { dawn: 9, morning: 2, noon: 1, golden: 8, dusk: 12 },
    body: '#d4a017', belly: '#ffe9a8', fin: '#9c7208', pattern: 'scales', shape: 0.3,
    blurb: 'The harbor legend. One catch pays for the whole day.',
  },
];

export const SPOTS = [
  {
    id: 'pier', name: 'Lantern Pier', key: '1',
    note: 'Shallow and friendly. Fast bites, small fish.',
    biteRate: 1.25, rareBonus: 0, depth: 0.35, hue: 0,
  },
  {
    id: 'kelp', name: 'Kelp Shelf', key: '2',
    note: 'Weed beds hide pike and koi. Slower, richer.',
    biteRate: 0.95, rareBonus: 0.6, depth: 0.6, hue: 1,
  },
  {
    id: 'trench', name: 'Deep Trench', key: '3',
    note: 'Cold dark water. Few bites, heavy legends.',
    biteRate: 0.7, rareBonus: 1.4, depth: 0.92, hue: 2,
  },
];

export const PHASES = [
  { id: 'dawn', name: 'Dawn', until: 0.18, sky: ['#2b3a67', '#e88ca0', '#ffd9a0'], rareBonus: 1.2 },
  { id: 'morning', name: 'Morning', until: 0.45, sky: ['#5aa7d6', '#a8d8ea', '#fdf3d8'], rareBonus: 0 },
  { id: 'noon', name: 'Noon', until: 0.68, sky: ['#3d8fd1', '#8fd0f0', '#eafcff'], rareBonus: -0.4 },
  { id: 'golden', name: 'Golden Hour', until: 0.88, sky: ['#7a4a7e', '#e07a5f', '#ffd166'], rareBonus: 0.8 },
  { id: 'dusk', name: 'Dusk', until: 1.01, sky: ['#1d2440', '#5a4a7a', '#e88ca0'], rareBonus: 1.5 },
];

export const GEAR = {
  rod: {
    label: 'Rod', icon: '🎣',
    tiers: [
      { name: 'Bamboo Rod', cost: 0, cast: 1, control: 1, note: 'Bends like a promise.' },
      { name: 'Glass Rod', cost: 90, cast: 1.18, control: 1.25, note: 'Farther casts, calmer tension.' },
      { name: 'Carbon Rod', cost: 240, cast: 1.36, control: 1.55, note: 'Feather-light, iron-strong.' },
      { name: 'Lanternwood Rod', cost: 520, cast: 1.55, control: 1.95, note: 'Glows at dusk. Fish notice.' },
    ],
  },
  bait: {
    label: 'Bait', icon: '🪱',
    tiers: [
      { name: 'Garden Worm', cost: 0, bite: 1, rare: 0, note: 'The classic. It works.' },
      { name: 'Harbor Shrimp', cost: 70, bite: 1.45, rare: 0.5, note: 'Sooner, better bites.' },
      { name: 'Glow Lure', cost: 200, bite: 1.8, rare: 1.1, note: 'A tiny lantern for fish.' },
      { name: 'Moon Moth', cost: 450, bite: 2.3, rare: 1.9, note: 'Legendary fish rise for it.' },
    ],
  },
  line: {
    label: 'Line', icon: '🧵',
    tiers: [
      { name: 'Hemp Line', cost: 0, snap: 100, note: 'Snaps if you bully it.' },
      { name: 'Braided Line', cost: 80, snap: 125, note: 'Forgives a heavy hand.' },
      { name: 'Steel Leader', cost: 230, snap: 155, note: 'For fish with opinions.' },
      { name: 'Tide Silk', cost: 500, snap: 200, note: 'Nearly unbreakable. Nearly.' },
    ],
  },
};

export function phaseAt(dayFraction) {
  return PHASES.find((p) => dayFraction < p.until) ?? PHASES[PHASES.length - 1];
}

// Pick a species for a bite: spot + phase affinity, tilted by how far the
// cast landed (farther = deeper = rarer) and by bait/spot rare bonuses.
export function pickSpecies(rng, spot, phase, castFraction, rareBonus) {
  const weights = SPECIES.map((s) => {
    const base = (s.spots[spot.id] ?? 0) * (s.phases[phase.id] ?? 0);
    if (base <= 0) return 0;
    const rarityBase = [1, 0.55, 0.26, 0.11, 0.032][s.rarity];
    const rarityTilt = Math.pow(1.45, s.rarity * (0.15 + castFraction * 0.85 + rareBonus * 0.45));
    return base * rarityBase * rarityTilt;
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

// A caught fish: weight skewed toward small, value with a trophy bonus for
// the top of its weight range, so big fish feel like jackpots.
export function rollCatch(rng, species) {
  const t = Math.pow(rng(), 1.6);
  const kg = species.weight[0] + t * (species.weight[1] - species.weight[0]);
  const trophy = 1 + Math.max(0, t - 0.75) * 2.4;
  const coins = Math.max(2, Math.round(kg * species.value * trophy));
  return { species, kg, coins, trophy: t > 0.85 };
}
