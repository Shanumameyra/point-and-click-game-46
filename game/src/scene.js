// The painted scene: a dusk coast, a lighthouse, a cottage, a pier, a
// chest and a gull — drawn fresh from a seed every time, with layered
// brush dabs instead of image files. The sky darkens as the dusk timer
// runs down, so the light matters.

import { mulberry32, range } from './random.js';

// Pre-computed brush dabs for one seed: sky, sea and cliff texture.
export function buildBrush(seed) {
  const rng = mulberry32(seed);
  const dabs = { sky: [], sea: [], cliff: [], grass: [] };
  for (let i = 0; i < 260; i++) {
    dabs.sky.push({ x: range(rng, 0, 1280), y: range(rng, 0, 330), r: range(rng, 14, 60), a: range(rng, 0.04, 0.12), c: i % 3 });
  }
  for (let i = 0; i < 220; i++) {
    dabs.sea.push({ x: range(rng, 0, 1280), y: range(rng, 430, 640), r: range(rng, 10, 42), a: range(rng, 0.05, 0.14), c: i % 3 });
  }
  for (let i = 0; i < 160; i++) {
    dabs.cliff.push({ x: range(rng, 880, 1280), y: range(rng, 380, 640), r: range(rng, 8, 34), a: range(rng, 0.05, 0.13), c: i % 3 });
  }
  for (let i = 0; i < 140; i++) {
    dabs.grass.push({ x: range(rng, 0, 1280), y: range(rng, 560, 660), r: range(rng, 6, 22), a: range(rng, 0.06, 0.15), c: i % 2 });
  }
  return dabs;
}

const SKY_DAB_COLORS = ['#ffb36b', '#e88bb0', '#8f7cc9'];
const SEA_DAB_COLORS = ['#f2a35e', '#7fb3d5', '#3f6d8e'];
const CLIFF_DAB_COLORS = ['#6b4a3a', '#8a6a52', '#4a3428'];
const GRASS_DAB_COLORS = ['#5d7a3a', '#7d9a4a'];

function dab(ctx, d, color) {
  ctx.globalAlpha = d.a;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(d.x, d.y, d.r, d.r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawOutside(ctx, state, brush, time) {
  const dark = 1 - (state.duskLeft / 300) * 0.55; // 1 at noon-dusk, 0.45 at nightfall
  const W = 1280, H = 720;

  // --- sky ---
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#3d2b5c');
  sky.addColorStop(0.45, '#c65f7a');
  sky.addColorStop(0.8, '#f2a35e');
  sky.addColorStop(1, '#ffd28a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 380);
  for (const d of brush.sky) dab(ctx, d, SKY_DAB_COLORS[d.c]);

  // sun, low and amber
  const sunX = 300, sunY = 330;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  glow.addColorStop(0.4, 'rgba(255, 170, 90, 0.45)');
  glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // clouds: soft overlapping ellipses drifting slowly
  ctx.fillStyle = 'rgba(245, 200, 190, 0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 280 + time * (6 + i * 2)) % 1500) - 120;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 90, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, cy + 8, 70, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- sea ---
  const sea = ctx.createLinearGradient(0, 380, 0, 640);
  sea.addColorStop(0, '#e8906a');
  sea.addColorStop(0.4, '#7d8fb0');
  sea.addColorStop(1, '#33506e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, W, 260);
  for (const d of brush.sea) dab(ctx, d, SEA_DAB_COLORS[d.c]);
  // wave lines
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 410 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x / 90 + time * 0.9 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // sun path on the water
  ctx.fillStyle = 'rgba(255, 205, 120, 0.28)';
  for (let i = 0; i < 12; i++) {
    const w = 60 + i * 14;
    ctx.fillRect(sunX - w / 2, 400 + i * 18, w, 5);
  }

  // --- distant headland ---
  ctx.fillStyle = '#5c4a6e';
  ctx.beginPath();
  ctx.moveTo(0, 430); ctx.lineTo(0, 380); ctx.lineTo(120, 392); ctx.lineTo(230, 430);
  ctx.closePath(); ctx.fill();

  // --- cliff + lighthouse ground (right) ---
  ctx.fillStyle = '#4a3428';
  ctx.beginPath();
  ctx.moveTo(860, 640); ctx.lineTo(880, 430); ctx.lineTo(1010, 380);
  ctx.lineTo(1180, 400); ctx.lineTo(1280, 430); ctx.lineTo(1280, 640);
  ctx.closePath(); ctx.fill();
  for (const d of brush.cliff) dab(ctx, d, CLIFF_DAB_COLORS[d.c]);

  // grass strip
  ctx.fillStyle = '#4c6232';
  ctx.beginPath();
  ctx.moveTo(0, 640); ctx.lineTo(0, 600); ctx.quadraticCurveTo(400, 570, 760, 600);
  ctx.lineTo(880, 600); ctx.lineTo(860, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d7a3a';
  ctx.beginPath();
  ctx.moveTo(0, 640); ctx.lineTo(0, 618); ctx.quadraticCurveTo(420, 592, 780, 618);
  ctx.lineTo(860, 618); ctx.lineTo(860, 640); ctx.closePath(); ctx.fill();
  for (const d of brush.grass) dab(ctx, d, GRASS_DAB_COLORS[d.c]);

  // --- pier (left, wooden planks over the water) ---
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(430, 560, 330, 14);
  ctx.fillStyle = '#7d5a38';
  for (let i = 0; i < 11; i++) ctx.fillRect(436 + i * 30, 560, 24, 14);
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(445, 574, 12, 66);
  ctx.fillRect(725, 574, 12, 66);
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(430, 552, 330, 8);

  // --- cottage (left) ---
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(90, 500, 150, 100);
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(78, 502); ctx.lineTo(165, 440); ctx.lineTo(252, 502);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(150, 540, 30, 60);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(105, 520, 26, 26);
  ctx.fillRect(200, 520, 26, 26);
  ctx.strokeStyle = '#5a3d26';
  ctx.lineWidth = 2;
  ctx.strokeRect(105, 520, 26, 26);
  ctx.strokeRect(200, 520, 26, 26);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(215, 448, 16, 34); // chimney
  ctx.fillStyle = 'rgba(220, 210, 200, 0.7)';
  ctx.beginPath();
  ctx.ellipse(223, 430 - Math.sin(time * 0.7) * 4, 10, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // --- lighthouse (right, on the cliff) ---
  const lx = 1060;
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(lx - 70, 380, 140, 22); // base
  // tapered tower, red and cream bands
  const bands = ['#f2ead8', '#b8442f', '#f2ead8', '#b8442f', '#f2ead8'];
  for (let i = 0; i < 5; i++) {
    const y0 = 380 - (i + 1) * 44;
    const w0 = 96 - i * 9;
    ctx.fillStyle = bands[i];
    ctx.beginPath();
    ctx.moveTo(lx - w0 / 2, y0 + 44);
    ctx.lineTo(lx - (w0 - 9) / 2, y0);
    ctx.lineTo(lx + (w0 - 9) / 2, y0);
    ctx.lineTo(lx + w0 / 2, y0 + 44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60, 40, 30, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // gallery + lamp room
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(lx - 52, 148, 104, 14);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(lx - 40, 108, 80, 40);
  ctx.fillStyle = 'rgba(255, 215, 106, 0.9)';
  ctx.fillRect(lx - 30, 114, 60, 28);
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 40, 108, 80, 40);
  ctx.beginPath();
  ctx.moveTo(lx - 34, 108); ctx.lineTo(lx, 88); ctx.lineTo(lx + 34, 108);
  ctx.closePath();
  ctx.fillStyle = '#2c2620';
  ctx.fill();

  // lamp beam: sweeps slowly; bright once lit
  const beamAngle = -0.5 + Math.sin(time * 0.25) * 0.55;
  const beamAlpha = state.flags.lampLit ? 0.5 : 0.1;
  ctx.save();
  ctx.translate(lx, 128);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, -560, 0);
  beam.addColorStop(0, `rgba(255, 220, 130, ${beamAlpha})`);
  beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14); ctx.lineTo(-560, -90); ctx.lineTo(-560, 90); ctx.lineTo(0, 14);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // --- lighthouse door (hotspot) ---
  const doorOpen = state.flags.doorUnlocked;
  ctx.fillStyle = doorOpen ? '#241a12' : '#5a3d26';
  ctx.beginPath();
  ctx.moveTo(lx - 26, 380); ctx.lineTo(lx - 26, 322);
  ctx.quadraticCurveTo(lx, 300, lx + 26, 322); ctx.lineTo(lx + 26, 380);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (!doorOpen) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(lx + 16, 356, 4, 0, Math.PI * 2); ctx.fill();
  }

  // --- wooden chest on the pier (hotspot) ---
  const cx = 700, cy = 592;
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.roundRect(cx - 42, cy - 26, 84, 52, 6);
  ctx.fill();
  ctx.fillStyle = '#7d5a38';
  ctx.beginPath();
  ctx.roundRect(cx - 42, cy - 26, 84, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(cx - 8, cy - 26, 16, 26);
  ctx.fillStyle = state.flags.chestOpen ? '#3a2c1c' : '#8a6d3b';
  ctx.beginPath(); ctx.arc(cx, cy - 8, 5, 0, Math.PI * 2); ctx.fill();
  if (state.flags.chestOpen) {
    ctx.fillStyle = '#2c2115';
    ctx.beginPath();
    ctx.roundRect(cx - 42, cy - 52, 84, 26, 6);
    ctx.fill();
  }

  // --- gull on a post (hotspot) ---
  const gx = 520, gy = 430;
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(gx - 5, gy, 10, 130);
  const hop = state.flags.metGull ? Math.sin(time * 2) * 2 : 0;
  ctx.fillStyle = '#f2f2ea';
  ctx.beginPath();
  ctx.ellipse(gx, gy - 14 + hop, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx + 16, gy - 26 + hop, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a35e';
  ctx.beginPath();
  ctx.moveTo(gx + 24, gy - 26 + hop); ctx.lineTo(gx + 34, gy - 23 + hop); ctx.lineTo(gx + 24, gy - 22 + hop);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c2620';
  ctx.beginPath(); ctx.arc(gx + 18, gy - 28 + hop, 2, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.hasKey) {
    // the shiny key glints under the gull's foot
    ctx.fillStyle = '#ffd76a';
    ctx.save();
    ctx.translate(gx - 8, gy - 2);
    ctx.rotate(0.6);
    ctx.fillRect(-8, -2, 16, 4);
    ctx.restore();
  }

  // dusk darkening overlay
  if (dark < 1) {
    ctx.fillStyle = `rgba(20, 12, 48, ${1 - dark})`;
    ctx.fillRect(0, 0, W, H);
  }
}

export function drawLampRoom(ctx, state, time) {
  const W = 1280, H = 720;
  // round stone room, warm from the sunset window
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#5d4a63');
  wall.addColorStop(1, '#3a2c40');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let y = 60; y < H; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = 40; x < W; x += 110) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  // floor
  ctx.fillStyle = '#6b5138';
  ctx.fillRect(0, 620, W, 100);
  ctx.fillStyle = '#7d6244';
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 620, 4, 100);

  // round window (hotspot)
  ctx.fillStyle = '#1a1226';
  ctx.beginPath(); ctx.arc(180, 260, 78, 0, Math.PI * 2); ctx.fill();
  const winSky = ctx.createLinearGradient(0, 182, 0, 338);
  winSky.addColorStop(0, '#c65f7a');
  winSky.addColorStop(1, '#f2a35e');
  ctx.fillStyle = winSky;
  ctx.beginPath(); ctx.arc(180, 260, 68, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd28a';
  ctx.beginPath(); ctx.arc(160, 300, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(180, 260, 72, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(108, 260); ctx.lineTo(252, 260); ctx.moveTo(180, 188); ctx.lineTo(180, 332); ctx.stroke();

  // warm sunset pool on the floor beneath the window
  const pool = ctx.createRadialGradient(200, 640, 10, 200, 640, 260);
  pool.addColorStop(0, 'rgba(255, 170, 100, 0.30)');
  pool.addColorStop(1, 'rgba(255, 170, 100, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 480, 520, 240);

  // the great lamp (hotspot)
  const lit = state.flags.lampLit;
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(600, 470, 80, 40); // pedestal
  ctx.fillRect(620, 400, 40, 70);
  if (lit) {
    const glow = ctx.createRadialGradient(640, 300, 10, 640, 300, 320);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.85)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(320, -20, 640, 640);
  }
  ctx.fillStyle = lit ? '#ffe9b0' : '#8a8478';
  ctx.beginPath();
  ctx.arc(640, 300, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(640, 300, 62, 0, Math.PI * 2); ctx.stroke();
  // lens ribs
  ctx.beginPath();
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.moveTo(640, 300);
    ctx.lineTo(640 + Math.cos(ang) * 62, 300 + Math.sin(ang) * 62);
  }
  ctx.stroke();
  // lamp frame
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(560, 226, 160, 14);
  ctx.fillRect(560, 360, 160, 14);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(640, 218, 8, 0, Math.PI * 2); ctx.fill();

  // winding stairs (hotspot) bottom-right
  ctx.fillStyle = '#4a3a2c';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(1040 + i * 8, 640 - i * 16, 150 - i * 10, 14);
  }
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(1030, 480, 10, 160);

  // oil can on the floor if the player carries oil
  if (state.flags.hasOil && !lit) {
    ctx.fillStyle = '#7a5c2e';
    ctx.beginPath();
    ctx.moveTo(520, 600);
    ctx.quadraticCurveTo(545, 575, 555, 600);
    ctx.quadraticCurveTo(555, 620, 520, 620);
    ctx.closePath(); ctx.fill();
  }
}
