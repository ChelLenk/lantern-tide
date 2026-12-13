// Lantern Tide — all the painting: sky, water, dock, angler and fish.
// No images: every shape is drawn with canvas paths so species read by silhouette.

import { VIEW } from "./config.js";

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// A fish facing right, centred on (0,0); length L px. flip with ctx.scale(-1,1).
export function drawFish(ctx, species, L, opts = {}) {
  const H = L * (species.pattern === "long" ? 0.2 : species.pattern === "moon" ? 0.52 : 0.34);
  const wiggle = Math.sin((opts.t || 0) * 9 + (opts.phase || 0)) * (opts.struggle ? 0.16 : 0.05);
  ctx.save();
  ctx.rotate(wiggle * 0.6);
  if (opts.silhouette) ctx.globalAlpha = opts.alpha ?? 0.35;
  const body = opts.silhouette ? "#0c2b3e" : species.body;
  const fin = opts.silhouette ? "#0c2b3e" : species.fin;
  const belly = opts.silhouette ? "#0c2b3e" : species.belly;

  // Tail, wagging with the struggle.
  ctx.fillStyle = fin;
  ctx.beginPath();
  const tailSwing = wiggle * L * 0.35;
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.62, -H * 0.85 + tailSwing, -L * 0.72, -H * 1.05 + tailSwing);
  ctx.quadraticCurveTo(-L * 0.58, tailSwing * 0.6, -L * 0.72, H * 1.05 + tailSwing);
  ctx.quadraticCurveTo(-L * 0.62, H * 0.85 + tailSwing, -L * 0.42, 0);
  ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.72);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.35, L * 0.22, -H * 0.66);
  ctx.quadraticCurveTo(0, -H * 0.5, -L * 0.18, -H * 0.72);
  ctx.fill();
  // Body.
  const bodyGrad = gradient(ctx, 0, -H, 0, H, [[0, body], [0.62, body], [1, belly]]);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, 0);
  ctx.bezierCurveTo(-L * 0.28, -H * 1.02, L * 0.22, -H * 0.98, L * 0.5, -H * 0.1);
  ctx.quadraticCurveTo(L * 0.56, 0, L * 0.5, H * 0.14);
  ctx.bezierCurveTo(L * 0.2, H * 0.98, -L * 0.3, H * 0.95, -L * 0.5, 0);
  ctx.fill();
  if (!opts.silhouette) paintPattern(ctx, species, L, H);
  // Pectoral fin.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.08, H * 0.28);
  ctx.quadraticCurveTo(-L * 0.08, H * 0.95, -L * 0.2, H * 0.86);
  ctx.quadraticCurveTo(-L * 0.04, H * 0.3, L * 0.08, H * 0.28);
  ctx.fill();
  // Eye + mouth.
  if (!opts.silhouette) {
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(L * 0.34, -H * 0.28, Math.max(2.4, L * 0.045), 0, 6.29); ctx.fill();
    ctx.fillStyle = "#17222e";
    ctx.beginPath(); ctx.arc(L * 0.355, -H * 0.28, Math.max(1.3, L * 0.026), 0, 6.29); ctx.fill();
    ctx.strokeStyle = "rgba(20,30,40,.55)";
    ctx.lineWidth = Math.max(1.4, L * 0.014);
    ctx.beginPath();
    ctx.arc(L * 0.47, H * 0.08, L * 0.07, 0.5, 2.2);
    ctx.stroke();
    // Gill curve.
    ctx.beginPath();
    ctx.arc(L * 0.2, 0, H * 0.72, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.restore();
}

function paintPattern(ctx, species, L, H) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, 0);
  ctx.bezierCurveTo(-L * 0.28, -H * 1.02, L * 0.22, -H * 0.98, L * 0.5, -H * 0.1);
  ctx.quadraticCurveTo(L * 0.56, 0, L * 0.5, H * 0.14);
  ctx.bezierCurveTo(L * 0.2, H * 0.98, -L * 0.3, H * 0.95, -L * 0.5, 0);
  ctx.clip();
  if (species.pattern === "bars") {
    ctx.fillStyle = "rgba(38,74,40,.5)";
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.34 + i * L * 0.17, -H, L * 0.07, H * 2);
  } else if (species.pattern === "stripe") {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-L * 0.5, -H * 0.14, L, H * 0.26);
    ctx.globalAlpha = 1;
  } else if (species.pattern === "spots" || species.pattern === "patch") {
    ctx.fillStyle = species.pattern === "patch" ? "rgba(255,255,255,.75)" : "rgba(70,35,20,.55)";
    const dots = [[-0.3, -0.3], [-0.12, 0.25], [0.02, -0.45], [0.16, 0.1], [-0.22, 0.5], [0.3, -0.3], [-0.4, 0.15]];
    for (const [dx, dy] of dots) {
      ctx.beginPath(); ctx.arc(dx * L, dy * H, L * (species.pattern === "patch" ? 0.09 : 0.035), 0, 6.29); ctx.fill();
    }
  } else if (species.pattern === "plates") {
    ctx.strokeStyle = "rgba(240,248,255,.8)";
    ctx.lineWidth = L * 0.02;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.36 + i * L * 0.15, -H * 0.55);
      ctx.lineTo(-L * 0.3 + i * L * 0.15, 0);
      ctx.lineTo(-L * 0.36 + i * L * 0.15, H * 0.55);
      ctx.stroke();
    }
  } else if (species.pattern === "glow") {
    ctx.fillStyle = "#ffe9a8";
    for (let i = 0; i < 7; i++) {
      const x = -L * 0.4 + i * L * 0.13;
      ctx.beginPath(); ctx.arc(x, Math.sin(i * 1.7) * H * 0.3, L * 0.028, 0, 6.29); ctx.fill();
    }
  } else if (species.pattern === "moon") {
    ctx.fillStyle = "rgba(255,244,214,.9)";
    ctx.beginPath(); ctx.arc(-L * 0.05, -H * 0.1, L * 0.13, 0, 6.29); ctx.fill();
    ctx.fillStyle = species.body;
    ctx.beginPath(); ctx.arc(L * 0.02, -H * 0.16, L * 0.11, 0, 6.29); ctx.fill();
  } else if (species.pattern === "crown") {
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    const cx = L * 0.3, cy = -H * 0.95;
    ctx.moveTo(cx - L * 0.09, cy + H * 0.3);
    ctx.lineTo(cx - L * 0.09, cy - H * 0.12); ctx.lineTo(cx - L * 0.03, cy + H * 0.08);
    ctx.lineTo(cx + L * 0.02, cy - H * 0.22); ctx.lineTo(cx + L * 0.07, cy + H * 0.08);
    ctx.lineTo(cx + L * 0.12, cy - H * 0.1); ctx.lineTo(cx + L * 0.12, cy + H * 0.3);
    ctx.closePath(); ctx.fill();
  } else if (species.pattern === "whiskers") {
    ctx.strokeStyle = "rgba(230,238,245,.9)";
    ctx.lineWidth = Math.max(1.4, L * 0.016);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.48, H * 0.12);
      ctx.quadraticCurveTo(L * 0.66, H * (0.12 + 0.3 * s), L * 0.8, H * (0.05 + 0.55 * s));
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The little angler on the dock; rodAngle bends with cast charge and line tension.
export function drawAngler(ctx, x, y, rodAngle, bend, t, reeling) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 2.1) * 1.6;
  // Legs + boots.
  ctx.strokeStyle = "#33415c"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, -52 + bob); ctx.lineTo(-12, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52 + bob); ctx.lineTo(16, -4); ctx.stroke();
  ctx.fillStyle = "#5b3a29";
  ctx.fillRect(-22, -8, 20, 8); ctx.fillRect(8, -8, 20, 8);
  // Coat.
  ctx.fillStyle = "#c65d3b";
  ctx.beginPath();
  ctx.moveTo(-17, -108 + bob);
  ctx.quadraticCurveTo(0, -120 + bob, 18, -108 + bob);
  ctx.lineTo(22, -46 + bob); ctx.quadraticCurveTo(0, -36 + bob, -20, -46 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a34a2e"; ctx.fillRect(-20, -62 + bob, 42, 7); // belt
  // Head + lantern hat.
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(2, -128 + bob, 16, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#2e5e4e";
  ctx.beginPath(); ctx.ellipse(2, -140 + bob, 27, 7, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(2, -142 + bob, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(24, -146 + bob, 4.5, 0, 6.29); ctx.fill(); // hat lantern
  // Arms to the rod grip.
  const gripX = 34, gripY = -96 + bob;
  ctx.strokeStyle = "#c65d3b"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -104 + bob); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -96 + bob); ctx.lineTo(gripX - 12, gripY + 12); ctx.stroke();
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(gripX, gripY, 6, 0, 6.29); ctx.fill();
  // Rod: a quadratic curve whose tip bends toward the fish.
  const rodLen = 215;
  const tipX = gripX + Math.cos(rodAngle) * rodLen;
  const tipY = gripY + Math.sin(rodAngle) * rodLen + bend * 46;
  const midX = gripX + Math.cos(rodAngle) * rodLen * 0.55;
  const midY = gripY + Math.sin(rodAngle) * rodLen * 0.55 + bend * 12;
  ctx.strokeStyle = "#6b4226"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 16);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // Reel.
  ctx.fillStyle = "#d9a441";
  ctx.beginPath(); ctx.arc(gripX + 6, gripY + 14, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#7a5514";
  const spin = reeling ? t * 22 : 0.6;
  ctx.beginPath(); ctx.arc(gripX + 6 + Math.cos(spin) * 7, gripY + 14 + Math.sin(spin) * 7, 3.4, 0, 6.29); ctx.fill();
  ctx.restore();
  return { tipX: x + tipX, tipY: y + tipY, gripX: x + gripX, gripY: y + gripY };
}

export function drawBackdrop(ctx, state, time, spot) {
  const { w, waterY } = VIEW;
  // Sky.
  ctx.fillStyle = gradient(ctx, 0, 0, 0, waterY, [[0, time.sky[0]], [0.55, time.sky[1]], [1, time.sky[2]]]);
  ctx.fillRect(0, 0, w, waterY + 2);
  // Stars at night / dusk.
  if (time.id === "night" || time.id === "dusk") {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173.3) % w, sy = (i * 97.7) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(state.t * 1.4 + i));
      ctx.globalAlpha = (time.id === "night" ? 0.9 : 0.4) * tw;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun / moon with halo.
  const sunX = 1010;
  const halo = ctx.createRadialGradient(sunX, time.sunY, 8, sunX, time.sunY, 190);
  halo.addColorStop(0, "rgba(255,225,160,.75)");
  halo.addColorStop(1, "rgba(255,225,160,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, time.sunY - 200, 400, 400);
  ctx.fillStyle = time.sun;
  ctx.beginPath(); ctx.arc(sunX, time.sunY, time.id === "night" ? 34 : 44, 0, 6.29); ctx.fill();
  if (time.id === "night") {
    ctx.fillStyle = time.sky[1];
    ctx.beginPath(); ctx.arc(sunX + 20, time.sunY - 10, 30, 0, 6.29); ctx.fill();
  }
  // Far mountains + pine ridge.
  mountainLayer(ctx, 0.62, "#3a4a7a", 150, 46);
  mountainLayer(ctx, 0.8, "#2c3d63", 96, 30);
  ctx.fillStyle = "#22365a";
  ctx.beginPath();
  ctx.moveTo(0, waterY);
  for (let x = 0; x <= w; x += 64) ctx.lineTo(x, waterY - 34 - 16 * Math.sin(x * 0.011 + 2));
  ctx.lineTo(w, waterY); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) pineTree(ctx, 30 + i * 50 + (i % 3) * 9, waterY - 26 - 14 * Math.sin(i * 0.7), 30 + (i % 4) * 7, "#1b2f4d");

  // Water body with depth gradient tinted by the spot.
  ctx.fillStyle = gradient(ctx, 0, waterY, 0, VIEW.h, [
    [0, spot.tint], [0.24, "#1d5f7a"], [0.65, "#123f5e"], [1, "#0a2a44"],
  ]);
  ctx.fillRect(0, waterY, w, VIEW.h - waterY);
  // Sun glitter path.
  ctx.fillStyle = "rgba(255,220,150,.5)";
  for (let i = 0; i < 42; i++) {
    const gy = waterY + 8 + i * 6.4;
    const spread = 26 + i * 3.4;
    const gx = sunX + Math.sin(state.t * 2.2 + i * 1.9) * spread * 0.55;
    ctx.globalAlpha = 0.34 * (1 - i / 46);
    ctx.fillRect(gx - spread / 2, gy, spread, 2.6);
  }
  ctx.globalAlpha = 1;
  // Drifting light bands under the surface.
  ctx.strokeStyle = "rgba(190,235,255,.16)";
  ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 340; x <= w; x += 26) {
      const y = waterY + 34 + row * 48 + Math.sin(x * 0.02 + state.t * 1.6 + row * 2) * 4;
      if (x === 340) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Surface line.
  ctx.strokeStyle = "rgba(255,255,255,.65)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 18) {
    const y = waterY + Math.sin(x * 0.045 + state.t * 2.6) * 2.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  drawSpotDressing(ctx, state, spot, time);
  drawDock(ctx, state, time);
}

function mountainLayer(ctx, alpha, color, base, amp) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  const peaks = [0, 150, 300, 470, 620, 790, 940, 1100, 1280];
  peaks.forEach((x, i) => {
    ctx.lineTo(x + 70, VIEW.waterY - base - (i % 3) * amp);
    ctx.lineTo(x + 150, VIEW.waterY - base * 0.42);
  });
  ctx.lineTo(VIEW.w, VIEW.waterY);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}

function pineTree(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const wdt = h * (0.62 - i * 0.15);
    const yy = y - i * h * 0.3;
    ctx.beginPath();
    ctx.moveTo(x - wdt / 2, yy); ctx.lineTo(x + wdt / 2, yy); ctx.lineTo(x, yy - h * 0.52);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(x - 2, y, 4, 8);
}

function drawSpotDressing(ctx, state, spot, time) {
  const { waterY } = VIEW;
  if (spot.id === "reeds") {
    // Reed beds + lily pads.
    for (let i = 0; i < 34; i++) {
      const x = 400 + i * 26 + Math.sin(i * 7.3) * 8;
      const h = 52 + (i % 5) * 13;
      const sway = Math.sin(state.t * 1.7 + i) * 5;
      ctx.strokeStyle = i % 3 ? "#2f7d5b" : "#57a773";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, waterY + 16);
      ctx.quadraticCurveTo(x + sway * 0.4, waterY - h * 0.6, x + sway, waterY - h); ctx.stroke();
      if (i % 4 === 0) { ctx.fillStyle = "#8a5a33"; ctx.fillRect(x + sway - 3, waterY - h - 12, 6, 18); }
    }
    for (let i = 0; i < 9; i++) {
      const x = 470 + i * 92, y = waterY + 30 + (i % 3) * 26;
      ctx.fillStyle = "#3d9970";
      ctx.beginPath(); ctx.ellipse(x, y, 26, 8, 0, 0.35, 6.0); ctx.fill();
      if (i % 3 === 0) { ctx.fillStyle = "#ffb7c5"; ctx.beginPath(); ctx.arc(x + 8, y - 5, 6, 0, 6.29); ctx.fill(); }
    }
  } else if (spot.id === "rocks") {
    for (const [x, s] of [[560, 1], [820, 1.5], [1080, 1.1], [680, 0.7]]) {
      ctx.fillStyle = "#5a6b84";
      ctx.beginPath();
      ctx.moveTo(x - 62 * s, waterY + 22);
      ctx.lineTo(x - 34 * s, waterY - 34 * s);
      ctx.lineTo(x + 6 * s, waterY - 56 * s);
      ctx.lineTo(x + 44 * s, waterY - 26 * s);
      ctx.lineTo(x + 66 * s, waterY + 22);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.28)";
      ctx.beginPath();
      ctx.moveTo(x + 6 * s, waterY - 56 * s);
      ctx.lineTo(x + 44 * s, waterY - 26 * s);
      ctx.lineTo(x + 18 * s, waterY - 18 * s);
      ctx.closePath(); ctx.fill();
    }
  } else {
    // Lantern Deep: a string of paper lanterns over the water.
    ctx.strokeStyle = "rgba(20,26,44,.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(360, 128);
    ctx.quadraticCurveTo(820, 208, 1270, 118); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const x = 380 + u * 860;
      const y = 132 + Math.sin(u * Math.PI) * 52 + Math.sin(state.t * 1.8 + i * 1.4) * 3;
      const glow = ctx.createRadialGradient(x, y + 16, 2, x, y + 16, 46);
      glow.addColorStop(0, `rgba(255,190,90,${0.5 * time.glow + 0.14})`);
      glow.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = glow; ctx.fillRect(x - 48, y - 32, 96, 96);
      ctx.fillStyle = i % 2 ? "#ff9e57" : "#ffd166";
      ctx.beginPath(); ctx.ellipse(x, y + 16, 13, 16, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = "rgba(140,70,20,.65)"; ctx.lineWidth = 1.6;
      for (const dx of [-7, 0, 7]) {
        ctx.beginPath(); ctx.moveTo(x + dx, y + 2); ctx.quadraticCurveTo(x + dx * 1.25, y + 16, x + dx, y + 30); ctx.stroke();
      }
      ctx.fillStyle = "#7a3b16"; ctx.fillRect(x - 6, y - 2, 12, 5); ctx.fillRect(x - 6, y + 30, 12, 5);
    }
  }
  // Fireflies when the lanterns matter.
  if (time.glow > 0.5) {
    ctx.fillStyle = "#ffe9a8";
    for (let i = 0; i < 22; i++) {
      const x = 380 + ((i * 211 + state.t * 14 * (i % 3 + 1)) % 880);
      const y = 300 + ((i * 67) % 150) + Math.sin(state.t * 2 + i * 2.2) * 12;
      ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(state.t * 2.4 + i * 1.7));
      ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawDock(ctx, state, time) {
  const { dockY, waterY } = VIEW;
  // Posts into the water.
  ctx.fillStyle = "#4a3220";
  for (const x of [36, 150, 262, 344]) ctx.fillRect(x, dockY + 8, 17, waterY - dockY + 66);
  // Planks.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? "#8a5a33" : "#9c6a3d";
    ctx.fillRect(8 + i * 42, dockY, 40, 15);
    ctx.fillStyle = "rgba(60,35,18,.5)";
    ctx.fillRect(8 + i * 42, dockY + 12, 40, 3);
  }
  ctx.fillStyle = "#6b4226"; ctx.fillRect(4, dockY + 15, 386, 9);
  // Bucket + spare lantern + coiled rope: the day's worth, sitting on the dock.
  ctx.fillStyle = "#3d6e8f";
  ctx.beginPath();
  ctx.moveTo(96, dockY - 34); ctx.lineTo(140, dockY - 34); ctx.lineTo(134, dockY); ctx.lineTo(102, dockY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#274b63"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(118, dockY - 34, 21, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = "#c7d7e8";
  ctx.beginPath(); ctx.ellipse(112, dockY - 36, 15, 5, -0.4, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(126, dockY - 34, 12, 4.4, 0.5, 0, 6.29); ctx.fill();
  const lx = 52, ly = dockY - 30;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58);
  glow.addColorStop(0, `rgba(255,196,96,${0.55 * time.glow + 0.12})`);
  glow.addColorStop(1, "rgba(255,196,96,0)");
  ctx.fillStyle = glow; ctx.fillRect(lx - 60, ly - 60, 120, 120);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.ellipse(lx, ly, 14, 17, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#7a3b16"; ctx.fillRect(lx - 7, ly - 21, 14, 6); ctx.fillRect(lx - 7, ly + 15, 14, 6);
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(210, dockY - 4, 27, 8, 0, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(210, dockY - 7, 18, 5.4, 0, 0, 6.29); ctx.stroke();
  void state;
}
