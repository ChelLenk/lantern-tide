// Lantern Tide — the day's state and the rules that pick what bites.

import { DAY, GEAR, SPECIES, SPOTS, TIMES, WEATHERS } from "./config.js";

// Small seeded RNG so screenshot scenes and playtests are reproducible.
export function makeRng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newDay(seed = 1) {
  return {
    phase: "aim",            // aim | flying | waiting | bite | fight | caught | shop | dayend
    seed,
    rng: makeRng(seed * 7919 + 13),
    t: 0,
    spotIndex: 1,            // start at Lantern Deep: the pretty one
    castNumber: 0,
    castsLeft: DAY.casts,
    coins: DAY.startCoins,
    dayWorth: 0,             // coins value of everything caught today
    catchCount: 0,
    log: [],                 // {speciesId, kg, coins, spot, time}
    discovered: {},          // speciesId -> best kg
    gear: { rod: 0, line: 0, lure: 0 },
    power: 0, charging: false, aimAngle: -0.72,
    bobber: null,            // {x,y,vx,vy}
    waitTimer: 0, biteAt: 0, biteWindow: 0, nibbles: 0,
    hooked: null,            // {species, kg, coins, dist, stamina, tension, surge, surgeTimer, lean}
    lastCatch: null,
    message: "Hold CLICK or SPACE to charge your cast — release to throw.",
    messageKind: "info",
    ripples: [], particles: [], floaters: [],
    shadows: [],             // ambient fish silhouettes under the surface
    shake: 0,
    shopReturn: "aim",
    won: false,
  };
}

export const spotOf = (state) => SPOTS[state.spotIndex];
// The clock turns one step every five casts: dawn -> midday -> dusk -> lantern night.
export const timeOf = (state) => TIMES[Math.min(TIMES.length - 1, Math.floor(state.castNumber / 5))];
// Weather turns on the same five-cast clock, offset by the day's seed so
// no two days fish the same: clear, breeze, rain, mist.
export const weatherOf = (state) =>
  WEATHERS[(Math.floor(state.castNumber / 5) + (state.seed % WEATHERS.length)) % WEATHERS.length];
export const gearTier = (state, track) => GEAR[track].tiers[state.gear[track]];

export function say(state, text, kind = "info") {
  state.message = text;
  state.messageKind = kind;
}

// Which species can bite here, now, with this lure — weighted by rarity.
export function biteTable(state) {
  const spot = spotOf(state);
  const time = timeOf(state);
  const lure = gearTier(state, "lure");
  const rows = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spot.id)) continue;
    const inTime = sp.times.includes(time.id);
    let weight = [0, 42, 24, 11, 4.5, 1.4][sp.rarity];
    weight *= inTime ? 1 : 0.12;                       // off-hours fish still exist, rarely
    weight *= Math.pow(lure.rare, sp.rarity - 1);      // a better lure pulls rarer fish up
    weight *= Math.pow(spot.rarityBias, sp.rarity - 1);
    weight *= Math.pow(weatherOf(state).rare, sp.rarity - 1); // rain/mist wake the rare fish
    rows.push({ sp, weight });
  }
  return rows;
}

export function rollHookedFish(state, castDistance01) {
  const rows = biteTable(state);
  const total = rows.reduce((a, r) => a + r.weight, 0);
  let roll = state.rng() * total;
  let species = rows[0].sp;
  for (const row of rows) { roll -= row.weight; if (roll <= 0) { species = row.sp; break; } }
  const spot = spotOf(state);
  // A longer cast reaches deeper, heavier fish.
  const sizeRoll = Math.min(1, Math.max(0, state.rng() * 0.75 + castDistance01 * 0.35));
  const kg = +(species.kg[0] + (species.kg[1] - species.kg[0]) * Math.pow(sizeRoll, 1.4) * spot.sizeBias).toFixed(2);
  const coins = Math.max(2, Math.round(species.coins * (0.55 + kg / Math.max(0.4, species.kg[1]))));
  return {
    species, kg, coins,
    dist: 0.55 + castDistance01 * 0.45,   // 1 = far out, 0 = at the dock
    stamina: species.fight * (0.8 + kg / (species.kg[1] + 1)),
    tension: 0.25, surge: false, surgeTimer: 1.2 + state.rng() * 1.6,
    lean: state.rng() < 0.5 ? -1 : 1, leanTimer: 1.4,
    splashTimer: 0,
  };
}

// Seconds until the bite, given spot, lure and how far the bobber landed.
export function secondsToBite(state, castDistance01) {
  const spot = spotOf(state);
  const lure = gearTier(state, "lure");
  const base = 5.2 / (spot.biteRate * lure.bite * weatherOf(state).bite);
  return Math.max(1.4, base * (0.55 + state.rng() * 0.9) * (1.12 - castDistance01 * 0.25));
}

export function recordCatch(state, hooked) {
  const entry = {
    speciesId: hooked.species.id, kg: hooked.kg, coins: hooked.coins,
    spot: spotOf(state).name, time: timeOf(state).label,
    isNew: !(hooked.species.id in state.discovered),
  };
  state.log.unshift(entry);
  state.discovered[hooked.species.id] = Math.max(state.discovered[hooked.species.id] || 0, hooked.kg);
  state.catchCount += 1;
  state.dayWorth += hooked.coins;
  state.coins += hooked.coins;
  state.lastCatch = { ...entry, species: hooked.species };
  return entry;
}

export function bestCatch(state) {
  return state.log.reduce((best, e) => (!best || e.coins > best.coins ? e : best), null);
}

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }

export function addRipple(state, x, y, big = false) {
  state.ripples.push({ x, y, r: big ? 10 : 4, max: big ? 90 : 46, alpha: 0.75 });
}

export function burst(state, x, y, color, n = 16, speed = 160) {
  for (let i = 0; i < n; i++) {
    const a = state.rng() * Math.PI * 2;
    const v = speed * (0.35 + state.rng() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90,
      life: 0.55 + state.rng() * 0.6, age: 0, color, size: 2 + state.rng() * 3.4,
    });
  }
}

export function floater(state, x, y, text, color = "#ffe9a8") {
  state.floaters.push({ x, y, text, color, age: 0 });
}

export function stepAmbient(state, dt) {
  state.t += dt;
  for (const r of state.ripples) { r.r += dt * 62; r.alpha = Math.max(0, 0.75 * (1 - r.r / r.max)); }
  state.ripples = state.ripples.filter((r) => r.r < r.max);
  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const f of state.floaters) { f.age += dt; f.y -= dt * 44; }
  state.floaters = state.floaters.filter((f) => f.age < 1.7);
  // Ambient silhouettes cruise the shallows so the water always looks alive.
  if (state.shadows.length < 7 && state.rng() < dt * 0.7) {
    const dir = state.rng() < 0.5 ? 1 : -1;
    state.shadows.push({
      x: dir > 0 ? 380 : 1260, y: 478 + state.rng() * 190,
      vx: dir * (22 + state.rng() * 38), size: 0.5 + state.rng() * 0.9,
      species: SPECIES[Math.floor(state.rng() * SPECIES.length)], phase: state.rng() * 6.28,
    });
  }
  for (const s of state.shadows) s.x += s.vx * dt;
  state.shadows = state.shadows.filter((s) => s.x > 330 && s.x < 1320);
  state.shake = Math.max(0, state.shake - dt * 26);
}
