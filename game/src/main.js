// Lantern Tide — game loop and the cast → bite → hook → fight state machine.
// One day, twenty casts, three spots, a turning clock and a shop on the dock.

import { sfx } from "./audio.js";
import { DAY, GEAR, VIEW } from "./config.js";
import { attachInput } from "./input.js";
import { drawGame } from "./render.js";
import {
  addRipple, burst, floater, gearTier, newDay, recordCatch,
  rollHookedFish, say, secondsToBite, spotOf, stepAmbient, timeOf,
} from "./world.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
let state = newDay(seed);
state.rodAngle = -0.72;
state.rodBend = 0;
state.holding = false;
state.mouse = { x: 760, y: 300 };
state.showHelp = false;

const ROD_TIP = { x: VIEW.dockX + 205, y: VIEW.dockY - 238 };

function castTargetX(power) {
  return Math.min(1180, ROD_TIP.x + 250 + power * 560 * gearTier(state, "rod").cast);
}

function startCast() {
  if (state.castsLeft <= 0) return endDay();
  state.castsLeft -= 1;
  state.castNumber += 1;
  const power = Math.max(0.14, state.power);
  state.castPower = power;
  state.castDistance01 = Math.min(1, power * gearTier(state, "rod").cast);
  state.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, vx: 0, vy: 0, t: 0, fromX: ROD_TIP.x, fromY: ROD_TIP.y, toX: castTargetX(power) };
  state.phase = "flying";
  state.charging = false;
  state.power = 0;
  sfx.castWhoosh();
  say(state, `Cast ${state.castNumber} of ${DAY.casts} — ${spotOf(state).name}, ${timeOf(state).label.toLowerCase()}…`);
}

function landBobber() {
  state.bobber.y = VIEW.waterY + 2;
  state.phase = "waiting";
  state.waitTimer = 0;
  state.nibbles = 0;
  state.biteAt = secondsToBite(state, state.castDistance01);
  addRipple(state, state.bobber.x, VIEW.waterY + 6, true);
  burst(state, state.bobber.x, VIEW.waterY, "#dff4ff", 18, 150);
  sfx.splash(state.castPower > 0.8);
  say(state, state.castDistance01 > 0.82
    ? "Deep water. Something heavy lives down there…"
    : "Bobber down. Watch it — nibbles tease, the golden ! is real.");
}

function startBite() {
  state.phase = "bite";
  state.biteWindow = 0.85;   // seconds to hook before it spits the lure
  state.hooked = rollHookedFish(state, state.castDistance01);
  addRipple(state, state.bobber.x, VIEW.waterY + 6, true);
  burst(state, state.bobber.x, VIEW.waterY, "#ffffff", 22, 190);
  sfx.biteAlarm();
  say(state, "BITE! Click / SPACE to set the hook!", "warn");
}

function hookFish() {
  const h = state.hooked;
  state.phase = "fight";
  state.holding = false;
  state.fishPos = { x: state.bobber.x, y: VIEW.waterY + 66, lean: h.lean, angle: 0 };
  state.bobber = null;
  sfx.hookSet();
  sfx.splash(true);
  burst(state, state.fishPos.x, VIEW.waterY, "#dff4ff", 30, 230);
  say(state, `Hooked! A ${h.species.name} — HOLD to reel, RELEASE on the surge!`, "good");
}

function loseFish(reason) {
  const name = state.hooked ? state.hooked.species.name : "fish";
  state.hooked = null;
  state.bobber = null;
  state.phase = "aim";
  state.shake = 7;
  if (reason === "snap") { sfx.snap(); say(state, `SNAP! The ${name} took your lure. Release during surges!`, "bad"); }
  else if (reason === "spooked") say(state, "Too soon — you spooked it. Wait for the golden !", "bad");
  else say(state, `It spat the hook… the ${name} is gone.`, "bad");
  afterCast();
}

function landCatch() {
  const h = state.hooked;
  const entry = recordCatch(state, h);
  state.phase = "caught";
  state.caughtTimer = 3.4;
  state.fishPos = { x: 640, y: 288, lean: 1, angle: 0 };
  sfx.catchJingle(h.species.rarity);
  setTimeout(() => sfx.coin(), 420);
  burst(state, 640, 270, "#ffd166", 34, 260);
  burst(state, VIEW.dockX + 60, VIEW.waterY - 30, "#dff4ff", 24, 210);
  floater(state, 640, 120, `+${entry.coins} 🪙`);
  say(state, entry.isNew
    ? `NEW SPECIES in the log: ${h.species.name}! Day's worth ${state.dayWorth}🪙.`
    : `${h.species.name} counted! Catch #${state.catchCount}, day's worth ${state.dayWorth}🪙.`, "good");
  state.hooked = { ...h };
}

function afterCast() {
  if (state.castsLeft <= 0 && state.phase === "aim") endDay();
}

function endDay() {
  state.phase = "dayend";
  state.won = state.dayWorth >= DAY.goalCoins;
  sfx.dayEnd(state.won);
  say(state, state.won ? "Goal reached — a golden day on Lantern Tide!" : "Out of casts. The lanterns dim…",
    state.won ? "good" : "info");
}

function buyGear(track) {
  const owned = state.gear[track];
  const next = GEAR[track].tiers[owned + 1];
  if (!next) return;
  if (state.coins < next.cost) {
    sfx.denied();
    say(state, `Not enough coins for the ${next.name} (${next.cost}🪙). Catch more fish!`, "bad");
    return;
  }
  state.coins -= next.cost;
  state.gear[track] += 1;
  sfx.buy();
  say(state, `Bought the ${next.name} — ${next.note}.`, "good");
}

const actions = {
  press() {
    if (state.phase === "aim") { state.charging = true; state.power = 0; }
    else if (state.phase === "waiting") loseFish("spooked");
    else if (state.phase === "bite") hookFish();
    else if (state.phase === "fight") state.holding = true;
    else if (state.phase === "caught") state.caughtTimer = Math.min(state.caughtTimer, 0.25);
  },
  release() {
    if (state.phase === "aim" && state.charging) startCast();
    state.holding = false;
  },
  button(id) {
    if (id.startsWith("spot-")) {
      if (state.phase !== "aim") { say(state, "Finish this cast before moving spots.", "warn"); return; }
      state.spotIndex = Number(id.slice(5));
      const spot = spotOf(state);
      say(state, `${spot.name}: ${spot.blurb}`);
    } else if (id === "shop") {
      if (state.phase === "shop") { state.phase = state.shopReturn; }
      else if (state.phase === "aim" || state.phase === "caught") {
        state.shopReturn = "aim"; state.phase = "shop";
      } else say(state, "The shop waits until your line is out of the water.", "warn");
    } else if (id === "help") state.showHelp = !state.showHelp;
    else if (id.startsWith("buy-")) buyGear(id.slice(4));
    else if (id === "restart") {
      const keepSeed = state.seed + 1;
      state = newDay(keepSeed);
      state.rodAngle = -0.72; state.rodBend = 0; state.holding = false;
      state.mouse = { x: 760, y: 300 }; state.showHelp = false;
      say(state, "A new dawn on Lantern Tide. Hold CLICK or SPACE to cast.");
    }
  },
  escape() {
    if (state.phase === "shop") state.phase = state.shopReturn;
    state.showHelp = false;
  },
};

function updateAim(dt) {
  if (state.charging) {
    state.power = Math.min(1, state.power + dt * 0.85);
    state.rodAngle = -0.72 - state.power * 0.5;
    state.rodBend = state.power * 0.55;
  } else {
    state.rodAngle += (-0.72 + Math.sin(state.t * 1.8) * 0.03 - state.rodAngle) * dt * 6;
    state.rodBend += (0 - state.rodBend) * dt * 6;
  }
}

function updateFlying(dt) {
  const b = state.bobber;
  b.t += dt * 1.55;
  const u = Math.min(1, b.t);
  b.x = b.fromX + (b.toX - b.fromX) * u;
  b.y = b.fromY + (VIEW.waterY - b.fromY) * u * u - Math.sin(u * Math.PI) * 210;
  state.rodAngle += (-0.35 - state.rodAngle) * dt * 7;
  state.rodBend += (0.12 - state.rodBend) * dt * 7;
  if (u >= 1) landBobber();
}

function updateWaiting(dt) {
  state.waitTimer += dt;
  state.rodAngle += (-0.42 - state.rodAngle) * dt * 4;
  state.rodBend += (0.08 - state.rodBend) * dt * 4;
  if (state.rng() < dt * 0.14) addRipple(state, state.bobber.x + (state.rng() - 0.5) * 90, VIEW.waterY + 8);
  // Teasing nibbles before the real bite.
  const nibbleAt = state.biteAt * (0.45 + state.nibbles * 0.22);
  if (state.nibbles < 2 && state.waitTimer > nibbleAt) {
    state.nibbles += 1;
    addRipple(state, state.bobber.x, VIEW.waterY + 5);
    sfx.nibble();
  }
  if (state.waitTimer >= state.biteAt) startBite();
}

function updateBite(dt) {
  state.biteWindow -= dt;
  state.shake = Math.max(state.shake, 2.4);
  if (state.biteWindow <= 0) loseFish("spat");
}

function updateFight(dt) {
  const h = state.hooked;
  const line = gearTier(state, "line");
  // Surge cycle: calm runs alternate with a red surge you must not hold against.
  h.surgeTimer -= dt;
  if (h.surgeTimer <= 0) {
    h.surge = !h.surge;
    h.surgeTimer = h.surge ? 0.85 + state.rng() * 0.7 : 1.5 + state.rng() * 1.5;
    if (h.surge) { sfx.lineCreak(); say(state, "It surges — RELEASE!", "warn"); }
    else say(state, "It tires — HOLD and reel!", "good");
  }
  h.leanTimer -= dt;
  if (h.leanTimer <= 0) { h.lean = state.rng() < 0.62 ? h.lean : -h.lean; h.leanTimer = 1.1 + state.rng() * 1.2; }

  const pull = h.species.fight * (h.surge ? 1.65 : 0.72);
  if (state.holding) {
    h.tension += dt * (0.34 * pull) / line.tension;
    h.dist -= dt * (h.surge ? 0.012 : 0.085) * (1.25 - h.species.fight * 0.22);
    h.stamina -= dt * 0.16;
    if (state.rng() < dt * 14) sfx.reelClick();
  } else {
    h.tension -= dt * 0.85;
    h.dist += dt * (h.surge ? 0.055 : 0.016) * h.species.fight;  // it takes line back
    h.stamina -= dt * 0.035;
  }
  h.tension = Math.max(0.04, h.tension);
  h.dist = Math.min(1.04, h.dist);
  if (h.tension >= 1) return loseFish("snap");
  if (h.dist >= 1.03) return loseFish("spat");
  if (h.dist <= 0.04 || h.stamina <= -0.6) return landCatch();

  // Fish position: distance maps to x, depth bobs, leaps when close and surging.
  const x = 430 + h.dist * 560 + h.lean * Math.sin(state.t * 2.6) * 26;
  const leap = h.surge && h.dist < 0.45 ? Math.max(0, Math.sin(state.t * 7)) * 74 : 0;
  state.fishPos = {
    x, y: VIEW.waterY + 58 + Math.sin(state.t * 3.4) * 13 - leap,
    lean: h.lean, angle: leap > 8 ? -0.5 * h.lean : Math.sin(state.t * 5) * 0.12,
  };
  if (state.rng() < dt * (h.surge ? 9 : 3.4)) {
    addRipple(state, x, VIEW.waterY + 6, h.surge);
    if (h.surge) burst(state, x, VIEW.waterY, "#dff4ff", 7, 170);
  }
  state.rodAngle = -0.5 - h.tension * 0.34;
  state.rodBend = 0.25 + h.tension * 0.85;
  state.shake = h.tension > 0.8 ? 3.2 : 0;
}

function update(dt) {
  stepAmbient(state, dt);
  if (state.phase === "aim") updateAim(dt);
  else if (state.phase === "flying") updateFlying(dt);
  else if (state.phase === "waiting") updateWaiting(dt);
  else if (state.phase === "bite") updateBite(dt);
  else if (state.phase === "fight") updateFight(dt);
  else if (state.phase === "caught") {
    state.rodAngle += (-0.72 - state.rodAngle) * dt * 4;
    state.rodBend += (0 - state.rodBend) * dt * 4;
    state.caughtTimer -= dt;
    if (state.caughtTimer <= 0) {
      state.phase = "aim";
      state.hooked = null;
      state.fishPos = null;
      say(state, state.castsLeft > 0
        ? `${state.castsLeft} casts left — spot, shop (B), or cast again.`
        : "That was the last cast…");
      afterCast();
    }
  }
}

// --- Screenshot staging (?shot=cover|fight|shop|catch): real game states, posed. ---
function stageShot(name) {
  const give = (speciesId, kg, coins) => {
    state.log.push({ speciesId, kg, coins, spot: "Lantern Deep", time: "Dusk", isNew: false });
    state.discovered[speciesId] = kg;
    state.catchCount += 1; state.dayWorth += coins; state.coins += coins;
  };
  if (name === "cover" || name === "fight") {
    state.castNumber = 11; state.castsLeft = 9; // dusk
    give("perch", 0.9, 14); give("koi", 2.1, 52); give("trout", 1.7, 27);
    give("catfish", 3.4, 38); give("pike", 2.8, 49);
    state.phase = "fight"; state.holding = name === "cover";
    const species = name === "cover"
      ? { id: "koi", name: "Golden Koi", rarity: 3, body: "#f4b942", fin: "#d97b29", belly: "#fff0c2", pattern: "patch", fight: 0.9 }
      : { id: "moonfish", name: "Moonfall Opah", rarity: 4, body: "#8e6cc8", fin: "#5b3f99", belly: "#e9ddff", pattern: "moon", fight: 1.55 };
    state.spotIndex = name === "cover" ? 1 : 2;
    state.hooked = {
      species, kg: name === "cover" ? 2.42 : 5.86, coins: 64,
      dist: 0.34, stamina: 0.7, tension: name === "cover" ? 0.62 : 0.9,
      surge: name !== "cover", surgeTimer: 9, lean: 1, leanTimer: 9,
    };
    state.fishPos = { x: 690, y: VIEW.waterY - 26, lean: 1, angle: -0.42 };
    state.rodAngle = -0.82; state.rodBend = 0.85;
    say(state, name === "cover"
      ? "Hooked! A Golden Koi — HOLD to reel, RELEASE on the surge!"
      : "⚠ SURGE — RELEASE THE LINE!", name === "cover" ? "good" : "warn");
    for (let i = 0; i < 5; i++) addRipple(state, 640 + i * 26, VIEW.waterY + 8, i === 2);
    burst(state, 690, VIEW.waterY - 6, "#dff4ff", 26, 220);
  } else if (name === "shop") {
    state.castNumber = 16; state.castsLeft = 4; // lantern night
    give("eel", 1.9, 71); give("koi", 2.4, 58); give("sturgeon", 7.2, 118);
    give("perch", 0.8, 12); give("moonfish", 4.6, 126);
    state.gear = { rod: 1, line: 1, lure: 0 };
    state.phase = "shop"; state.shopReturn = "aim";
    say(state, "Night market on the dock — spend the day's catch.");
  } else if (name === "catch") {
    state.castNumber = 2; state.castsLeft = 17; state.spotIndex = 0; // dawn reeds
    give("minnow", 0.3, 7); give("perch", 0.9, 14);
    const species = { id: "koi", name: "Golden Koi", rarity: 3, body: "#f4b942", fin: "#d97b29", belly: "#fff0c2", pattern: "patch", fight: 0.9 };
    state.hooked = { species, kg: 2.42, coins: 64, dist: 0, stamina: 0, tension: 0.2, surge: false, surgeTimer: 9, lean: 1, leanTimer: 9 };
    recordCatch(state, state.hooked);
    state.phase = "caught"; state.caughtTimer = 99;
    state.fishPos = { x: 640, y: 288, lean: 1, angle: 0 };
    say(state, "NEW SPECIES in the log: Golden Koi! Day's worth 85🪙.", "good");
  }
  // Let ambient fish and ripples exist in the still frame.
  for (let i = 0; i < 40; i++) stepAmbient(state, 0.12);
}

const shot = params.get("shot");
if (shot) stageShot(shot);

attachInput(canvas, state, actions);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else stepAmbient(state, dt * 0.35);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
