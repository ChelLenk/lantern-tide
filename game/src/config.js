// Lantern Tide — data tables: species, spots, gear and the day's clock.
// Every name, fish and place here is invented for this game.

export const VIEW = { w: 1280, h: 720, waterY: 438, dockX: 318, dockY: 402 };

export const TIMES = [
  { id: "dawn", label: "Dawn", sky: ["#2b3a67", "#e88ca0", "#ffd9a0"], sun: "#ffe3ae", sunY: 330, glow: 0.55 },
  { id: "noon", label: "Midday", sky: ["#3d7ea6", "#8fd0e8", "#e8f7ee"], sun: "#fff6d8", sunY: 110, glow: 0.25 },
  { id: "dusk", label: "Dusk", sky: ["#33255e", "#c65d7b", "#ffb36b"], sun: "#ffcf87", sunY: 360, glow: 0.8 },
  { id: "night", label: "Lantern night", sky: ["#0d1533", "#1d2c5e", "#33507e"], sun: "#f4f1de", sunY: 120, glow: 1 },
];

export const SPOTS = [
  {
    id: "reeds", name: "Reed Shallows", key: "1", depth: "shallow", tint: "#2e8f86",
    blurb: "Warm reeds, quick bites, small bright fish.",
    biteRate: 1.25, sizeBias: 0.8, rarityBias: 0.7,
  },
  {
    id: "deep", name: "Lantern Deep", key: "2", depth: "deep", tint: "#2563a8",
    blurb: "Cold deep water under the lanterns. Slow, heavy fish.",
    biteRate: 0.8, sizeBias: 1.35, rarityBias: 1.2,
  },
  {
    id: "rocks", name: "Moonfall Rocks", key: "3", depth: "rocky", tint: "#4b5fa5",
    blurb: "Broken rock and moonlight. Rare fish, hard fights.",
    biteRate: 0.95, sizeBias: 1.1, rarityBias: 1.6,
  },
  {
    id: "pier", name: "Gullmarket Pier", key: "4", depth: "harbour", tint: "#8f6a3a",
    blurb: "Crates, gulls and harbour giants under the market lanterns.",
    biteRate: 1.05, sizeBias: 1.25, rarityBias: 1.35,
  },
];

// Weather turns with the clock (every five casts) and changes the fishing:
// rain wakes the rare fish, a breeze speeds bites, mist slows everything
// but the deep notices you.
export const WEATHERS = [
  { id: "clear", label: "Clear", icon: "☀", bite: 1.0, rare: 1.0, note: "honest water" },
  { id: "breeze", label: "Breeze", icon: "🍃", bite: 1.3, rare: 1.05, note: "faster bites" },
  { id: "rain", label: "Rain", icon: "🌧", bite: 1.1, rare: 1.45, note: "rare fish wake" },
  { id: "mist", label: "Mist", icon: "🌫", bite: 0.8, rare: 1.3, note: "slow, but the deep stirs" },
];

// rarity: 1 common .. 5 legendary. fight: stamina/pull. spots/times gate where it bites.
export const SPECIES = [
  { id: "minnow", name: "Ember Minnow", rarity: 1, kg: [0.1, 0.4], coins: 6, fight: 0.35, body: "#f2a65a", fin: "#c96f2e", belly: "#ffe0b3", pattern: "stripe", spots: ["reeds", "deep"], times: ["dawn", "noon", "dusk"] },
  { id: "perch", name: "Reed Perch", rarity: 1, kg: [0.3, 1.1], coins: 11, fight: 0.5, body: "#7fb069", fin: "#4c7a45", belly: "#e6f2c8", pattern: "bars", spots: ["reeds"], times: ["dawn", "noon"] },
  { id: "dace", name: "Silver Dace", rarity: 1, kg: [0.2, 0.8], coins: 9, fight: 0.45, body: "#c7d7e8", fin: "#7d9bbd", belly: "#ffffff", pattern: "stripe", spots: ["reeds", "rocks"], times: ["noon", "dusk"] },
  { id: "trout", name: "Copper Trout", rarity: 2, kg: [0.6, 2.2], coins: 22, fight: 0.8, body: "#c97b4a", fin: "#8a4b26", belly: "#f7dcc0", pattern: "spots", spots: ["rocks", "reeds"], times: ["dawn", "dusk"] },
  { id: "catfish", name: "Mud Catfish", rarity: 2, kg: [1.2, 4.5], coins: 30, fight: 1.0, body: "#5d6d7e", fin: "#3d4a57", belly: "#cdd6df", pattern: "whiskers", spots: ["deep", "reeds"], times: ["dusk", "night"] },
  { id: "pike", name: "Glass Pike", rarity: 3, kg: [1.0, 3.8], coins: 46, fight: 1.25, body: "#69b7a5", fin: "#2f7d6b", belly: "#dff5ec", pattern: "long", spots: ["deep", "rocks"], times: ["noon", "dusk"] },
  { id: "koi", name: "Golden Koi", rarity: 3, kg: [0.8, 2.6], coins: 58, fight: 0.9, body: "#f4b942", fin: "#d97b29", belly: "#fff0c2", pattern: "patch", spots: ["reeds", "deep"], times: ["dawn", "dusk"] },
  { id: "eel", name: "Lantern Eel", rarity: 3, kg: [0.7, 2.4], coins: 64, fight: 1.35, body: "#3b4a8f", fin: "#ffd166", belly: "#9fb4ff", pattern: "glow", spots: ["deep"], times: ["night"] },
  { id: "sturgeon", name: "Old Sturgeon", rarity: 4, kg: [4, 11], coins: 110, fight: 1.7, body: "#6b7c8d", fin: "#46545f", belly: "#e8eef2", pattern: "plates", spots: ["deep"], times: ["dawn", "night"] },
  { id: "moonfish", name: "Moonfall Opah", rarity: 4, kg: [2.5, 7], coins: 135, fight: 1.55, body: "#8e6cc8", fin: "#5b3f99", belly: "#e9ddff", pattern: "moon", spots: ["rocks"], times: ["night", "dusk"] },
  { id: "king", name: "Tide King Salmon", rarity: 5, kg: [5, 13], coins: 220, fight: 2.1, body: "#d95d5d", fin: "#8f2f35", belly: "#ffe3d3", pattern: "crown", spots: ["rocks", "deep"], times: ["dawn"] },
  { id: "ghost", name: "Ghost of the Ninth Lantern", rarity: 5, kg: [3, 9], coins: 300, fight: 2.3, body: "#eef6ff", fin: "#a8c8ec", belly: "#ffffff", pattern: "glow", spots: ["deep", "rocks"], times: ["night"] },
  { id: "mackerel", name: "Gullmarket Mackerel", rarity: 1, kg: [0.3, 1.4], coins: 14, fight: 0.55, body: "#3f8f7a", fin: "#256b58", belly: "#e8f5ee", pattern: "bars", spots: ["pier", "reeds"], times: ["dawn", "noon", "dusk"] },
  { id: "snapper", name: "Cinder Snapper", rarity: 2, kg: [0.9, 3.2], coins: 38, fight: 1.05, body: "#d96a4a", fin: "#9c3f24", belly: "#ffe3d3", pattern: "spots", spots: ["pier", "rocks"], times: ["noon", "dusk"] },
  { id: "ray", name: "Veil Ray", rarity: 4, kg: [3.5, 10], coins: 150, fight: 1.8, body: "#4a5a9c", fin: "#2c3866", belly: "#d8e2ff", pattern: "moon", spots: ["pier", "deep"], times: ["night", "dusk"] },
  { id: "marlin", name: "Aurora Marlin", rarity: 5, kg: [6, 16], coins: 340, fight: 2.5, body: "#2e7ab8", fin: "#7ad0e8", belly: "#eaf7ff", pattern: "crown", spots: ["pier", "rocks"], times: ["dawn"] },
];

export const RARITY_LABEL = ["", "common", "uncommon", "rare", "epic", "legendary"];
export const RARITY_COLOR = ["", "#b8c4ce", "#8fd07a", "#57b8e8", "#c792ea", "#ffd166"];

// Three gear tracks, three tiers each. Tier 0 is what you start the day with.
export const GEAR = {
  rod: {
    label: "Rod", icon: "🎣",
    tiers: [
      { name: "Bamboo rod", cost: 0, cast: 1.0, note: "casts to the middle" },
      { name: "Willow rod", cost: 70, cast: 1.18, note: "+18% cast reach" },
      { name: "Lanternwood rod", cost: 180, cast: 1.38, note: "+38% reach, deep water" },
    ],
  },
  line: {
    label: "Line", icon: "🧵",
    tiers: [
      { name: "Hemp line", cost: 0, tension: 1.0, note: "snaps if you hold a surge" },
      { name: "Silk line", cost: 60, tension: 1.35, note: "+35% tension room" },
      { name: "Moonthread line", cost: 160, tension: 1.8, note: "+80% tension room" },
    ],
  },
  lure: {
    label: "Lure", icon: "✨",
    tiers: [
      { name: "Bread crumb", cost: 0, bite: 1.0, rare: 1.0, note: "honest, plain" },
      { name: "Firefly lure", cost: 55, bite: 1.35, rare: 1.25, note: "faster bites, rarer fish" },
      { name: "Ninth-lantern lure", cost: 170, bite: 1.7, rare: 1.7, note: "the deep notices you" },
    ],
  },
};

export const DAY = { casts: 20, goalCoins: 650, startCoins: 25 };
