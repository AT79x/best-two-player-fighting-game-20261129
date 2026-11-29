// Duel Silat — everything the eye sees: the night-market stage, the two
// silat fighters in their poses, the HUD, and the title, pause and
// end screens. All art is drawn in canvas code; no image is loaded.

import { BODY_HEIGHT, FLOOR_Y, VIEW } from './config.js';
import { clockText } from './fight.js';

function line(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function light(hex, amt) {
  // Lighten a hex colour for highlights.
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + amt);
  const g = Math.min(255, ((n >> 8) & 255) + amt);
  const b = Math.min(255, (n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

// A two-segment limb (upper + lower) with round joints.
function limb(ctx, x1, y1, x2, y2, x3, y3, w, color) {
  line(ctx, x1, y1, x2, y2, w, color);
  line(ctx, x2, y2, x3, y3, Math.max(6, w - 2), color);
  disc(ctx, x2, y2, w / 2, color);
}

// A clenched fist: skin disc with a knuckle highlight.
function fist(ctx, x, y, r, skin) {
  disc(ctx, x, y, r, skin);
  disc(ctx, x - r * 0.3, y - r * 0.3, r * 0.45, light(skin, 30));
}

// A simple shoe: dark sole + coloured upper.
function shoe(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x + 4, y - 4, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(x - 8, y - 2, 24, 4);
}

// The fighter's head: neck, hair, sash headband with knot and tails,
// brow, eye, nose and mouth. Drawn at (6, headY) in fighter space.
// eyesOpen=false draws a closed lid (for the KO pose).
function drawHead(ctx, def, headY, eyesOpen = true) {
  // Neck.
  rect(ctx, 0, headY + 10, 12, 12, def.skin);
  rect(ctx, 0, headY + 10, 12, 4, shade(def.skin));
  // Hair behind the headband.
  if (def.id === 'wulan') {
    disc(ctx, -2, headY - 4, 15, '#1c1c22');
    disc(ctx, -8, headY - 16, 8, '#1c1c22'); // bun
    disc(ctx, -10, headY - 14, 3, def.accent); // hair tie
  } else {
    disc(ctx, 0, headY - 6, 15, '#1c1c22'); // short hair cap
  }
  // Face.
  disc(ctx, 6, headY, 16, def.skin);
  disc(ctx, 12, headY + 6, 6, light(def.skin, 18)); // cheek light
  // Headband (ikat) with knot and tails.
  ctx.fillStyle = def.sash;
  ctx.fillRect(-12, headY - 12, 38, 8);
  disc(ctx, -12, headY - 8, 5, def.sash);
  line(ctx, -12, headY - 8, -25, headY + 2, 5, def.sash);
  line(ctx, -12, headY - 6, -22, headY + 10, 4, def.sash);
  // Brow, eye, nose, mouth.
  line(ctx, 9, headY - 8, 18, headY - 9, 2, '#1c1c22');
  if (eyesOpen) {
    disc(ctx, 13, headY - 2, 3, '#ffffff');
    disc(ctx, 14, headY - 2, 1.6, '#14141c');
  } else {
    line(ctx, 9, headY - 2, 18, headY - 2, 2, '#1c1c22');
  }
  line(ctx, 18, headY + 2, 15, headY + 6, 2, shade(def.skin));
  line(ctx, 10, headY + 9, 17, headY + 9, 2, '#7a4a30');
}

// The silat uniform: shirt with collar and shading, diagonal sash with
// knot and hanging ends, and belt. Drawn between shoulderY and hipY.
function drawTorso(ctx, def, shoulderY, hipY) {
  // Shirt body, shaded darker on the far side.
  const grad = ctx.createLinearGradient(-20, 0, 20, 0);
  grad.addColorStop(0, shade(def.cloth));
  grad.addColorStop(0.45, def.cloth);
  grad.addColorStop(1, light(def.cloth, 12));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-20, shoulderY + 6);
  ctx.lineTo(20, shoulderY + 6);
  ctx.lineTo(16, hipY + 6);
  ctx.lineTo(-16, hipY + 6);
  ctx.closePath();
  ctx.fill();
  // Short sleeves.
  rect(ctx, -24, shoulderY + 6, 10, 18, shade(def.cloth));
  rect(ctx, 14, shoulderY + 6, 10, 18, def.cloth);
  // V-neck collar.
  ctx.strokeStyle = shade(def.cloth);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, shoulderY + 6);
  ctx.lineTo(6, shoulderY + 20);
  ctx.lineTo(18, shoulderY + 6);
  ctx.stroke();
  // Belt.
  rect(ctx, -18, hipY - 2, 36, 8, def.sash);
  rect(ctx, -18, hipY + 6, 36, 2, shade(def.sash));
  // Sash: diagonal band with a knot at the waist and hanging ends.
  ctx.strokeStyle = def.sash;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-18, shoulderY + 12);
  ctx.lineTo(16, hipY - 2);
  ctx.stroke();
  disc(ctx, 2, hipY - 2, 7, def.sash);
  line(ctx, 2, hipY + 4, -2, hipY + 18, 4, def.sash);
  line(ctx, 6, hipY + 4, 10, hipY + 16, 4, def.sash);
}

// ---- the stage -----------------------------------------------------------

function drawStage(ctx, t) {
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, '#141a38');
  sky.addColorStop(0.55, '#2c2350');
  sky.addColorStop(0.8, '#59353f');
  sky.addColorStop(1, '#1c1420');
  rect(ctx, 0, 0, VIEW.w, VIEW.h, sky);

  // Stars.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 317) % VIEW.w;
    const sy = (i * 173) % 220;
    ctx.globalAlpha = 0.3 + ((i * 7) % 10) / 16;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Moon with a soft halo.
  const halo = ctx.createRadialGradient(1080, 110, 40, 1080, 110, 140);
  halo.addColorStop(0, 'rgba(247,234,208,0.28)');
  halo.addColorStop(1, 'rgba(247,234,208,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(1080, 110, 140, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, 1080, 110, 52, '#f7ead0');
  disc(ctx, 1062, 98, 10, '#e8d5ae');
  disc(ctx, 1098, 126, 7, '#e8d5ae');

  // Far layer: a dark kampung skyline — rooftops, a small tower and lit
  // windows — so the arena has depth behind the stalls.
  ctx.fillStyle = '#1d1636';
  const roofs = [
    [0, 430, 180, 60], [170, 452, 150, 38], [310, 420, 130, 70],
    [430, 448, 170, 42], [590, 425, 140, 65], [720, 450, 160, 40],
    [870, 428, 150, 62], [1010, 448, 140, 42], [1140, 420, 140, 70],
  ];
  for (const [rx, ry, rw] of roofs) {
    ctx.fillRect(rx, ry, rw, FLOOR_Y - ry);
    // Pitched roof cap.
    ctx.beginPath();
    ctx.moveTo(rx - 6, ry);
    ctx.lineTo(rx + rw / 2, ry - 16);
    ctx.lineTo(rx + rw + 6, ry);
    ctx.closePath();
    ctx.fill();
  }
  // A small tower with a pointed roof, centre-left of the moon.
  ctx.fillRect(700, 392, 26, FLOOR_Y - 392);
  ctx.beginPath();
  ctx.moveTo(694, 392);
  ctx.lineTo(713, 366);
  ctx.lineTo(732, 392);
  ctx.closePath();
  ctx.fill();
  // Lit windows, warm and sparse.
  ctx.fillStyle = 'rgba(255,176,32,0.75)';
  for (let i = 0; i < 16; i++) {
    const wx = (i * 173 + 60) % 1240;
    const wy = 440 + ((i * 53) % 36);
    ctx.fillRect(wx, wy, 7, 9);
  }

  // Rooftops and stall awnings, left and right.
  drawStall(ctx, 30, 470, 250, '#c94f43', '#f4e8d0');
  drawStall(ctx, 1000, 470, 250, '#2e7d6b', '#f4e8d0');
  // A food cart in the middle distance, satay grill smoking.
  rect(ctx, 556, 512, 168, 12, '#8a5a34'); // cart roof
  rect(ctx, 560, 524, 160, 12, '#7a4a2b');
  rect(ctx, 575, 536, 130, 64, '#4a3220');
  rect(ctx, 575, 536, 130, 5, '#ffb020');
  // Satay sticks on the grill.
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(596 + i * 18, 528);
    ctx.lineTo(600 + i * 18, 518);
    ctx.stroke();
  }
  // Steam wisps.
  ctx.strokeStyle = 'rgba(244,232,208,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(610 + i * 22, 516);
    ctx.quadraticCurveTo(606 + i * 22, 500, 612 + i * 22, 488 - (i % 2) * 6);
    ctx.stroke();
  }
  // Wheels.
  disc(ctx, 600, 600, 10, '#241a10');
  disc(ctx, 680, 600, 10, '#241a10');
  disc(ctx, 640, 505, 26, '#ffb020');
  ctx.fillStyle = '#2b2b33';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SATE', 640, 510);

  // String lights across the top, swaying gently.
  for (let row = 0; row < 2; row++) {
    const y0 = 60 + row * 46;
    ctx.strokeStyle = '#0c0c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= VIEW.w; x += 80) {
      ctx.lineTo(x, y0 + 14 + Math.sin(x / 180 + t / 40 + row) * 3);
    }
    ctx.stroke();
    const colors = ['#ffb020', '#ff5a5a', '#4dd0c4', '#ffe9a8'];
    for (let x = 40; x < VIEW.w; x += 80) {
      const by = y0 + 14 + Math.sin(x / 180 + t / 40 + row) * 3;
      const glow = 0.7 + 0.3 * Math.sin(t / 12 + x);
      ctx.globalAlpha = glow;
      disc(ctx, x, by + 8, 6, colors[(x / 80) % 4 | 0]);
      ctx.globalAlpha = 0.25;
      disc(ctx, x, by + 8, 12, colors[(x / 80) % 4 | 0]);
      ctx.globalAlpha = 1;
    }
  }

  // Crowd silhouettes watching from behind the ring.
  const crowd = [
    [270, 566, 11], [320, 560, 12], [380, 568, 10], [470, 562, 12],
    [800, 564, 11], [900, 560, 12], [960, 568, 10], [1030, 562, 11],
  ];
  for (const [cx, cy, cr] of crowd) {
    disc(ctx, cx, cy, cr, 'rgba(10,12,26,0.5)');
    ctx.fillStyle = 'rgba(10,12,26,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + cr + 16, cr + 12, 18, 0, Math.PI, 0);
    ctx.fill();
  }

  // Wooden floor.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.h);
  floor.addColorStop(0, '#8a5a34');
  floor.addColorStop(1, '#5d3a20');
  rect(ctx, 0, FLOOR_Y, VIEW.w, VIEW.h - FLOOR_Y, floor);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 24; y < VIEW.h; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.w, y);
    ctx.stroke();
  }
  // The fighting ring: a painted circle on the floor.
  ctx.strokeStyle = 'rgba(255, 210, 62, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, FLOOR_Y + 58, 560, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 210, 62, 0.25)';
  ctx.beginPath();
  ctx.ellipse(640, FLOOR_Y + 58, 480, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawStall(ctx, x, y, w, c1, c2) {
  // Striped awning with a shaded underside.
  for (let i = 0; i < 6; i++) {
    rect(ctx, x + i * (w / 6), y, w / 6, 26, i % 2 === 0 ? c1 : c2);
  }
  rect(ctx, x, y + 26, w, 8, '#2b2b33');
  // Stall posts and body with warm light spilling out.
  rect(ctx, x + 6, y + 34, 8, 96, '#241a10');
  rect(ctx, x + w - 14, y + 34, 8, 96, '#241a10');
  rect(ctx, x + 10, y + 34, w - 20, 96, '#3a2a1c');
  ctx.fillStyle = 'rgba(255, 176, 32, 0.28)';
  ctx.fillRect(x + 10, y + 34, w - 20, 96);
  rect(ctx, x + 10, y + 34, w - 20, 6, '#ffb020');
  // Goods on the counter: jars, fruit, plates.
  disc(ctx, x + 40, y + 58, 10, '#e8b64c');
  rect(ctx, x + 62, y + 44, 16, 20, '#7a9e7e');
  disc(ctx, x + 96, y + 60, 8, '#ff5a5a');
  disc(ctx, x + 112, y + 60, 8, '#ffb020');
  disc(ctx, x + 104, y + 50, 8, '#7ac74f');
  rect(ctx, x + w - 70, y + 46, 22, 18, '#c9a06a');
  // Paper lanterns with glow, hanging from the awning.
  for (const [lx, lc] of [[30, '#ff5a5a'], [w - 30, '#ffb020']]) {
    ctx.globalAlpha = 0.25;
    disc(ctx, x + lx, y + 56, 18, lc);
    ctx.globalAlpha = 1;
    disc(ctx, x + lx, y + 56, 9, lc);
    ctx.fillStyle = 'rgba(20,20,28,0.6)';
    ctx.fillRect(x + lx - 9, y + 52, 18, 2);
    ctx.fillRect(x + lx - 9, y + 60, 18, 2);
  }
  // Hanging sign.
  ctx.fillStyle = '#f4e8d0';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(x < 500 ? 'GORENGAN' : 'ES TEH', x + w / 2, y + 96);
}

// ---- the fighters --------------------------------------------------------

function poseFor(f) {
  // Returns the pose: how far the front arm / front leg reach out, how
  // low the body sits, how far it leans. Numbers are fractions of a full
  // extension, eased by where the move is in its timing.
  const p = { armReach: 0, legReach: 0, crouch: 0, lean: 0, jumpTuck: 0, armUp: 0 };
  const st = f.state;
  if (st === 'crouch' || st === 'sweep') p.crouch = 1;
  if (st === 'block') p.armReach = 0.25;
  if (st === 'hit') p.lean = -0.35;
  if (st === 'jump' || st === 'jumpKick') p.jumpTuck = 1;
  if (st === 'win') p.armUp = 1;
  if (f.attack) {
    const move = { jab: 14, kick: 26, sweep: 27, jumpKick: 107 }[f.attack] || 14;
    const prog = Math.min(1, f.stateT / move);
    // Reach peaks mid-move and pulls back.
    const reach = prog < 0.3 ? prog / 0.3 : prog < 0.6 ? 1 : 1 - (prog - 0.6) / 0.4;
    if (f.attack === 'jab') p.armReach = reach;
    if (f.attack === 'kick' || f.attack === 'sweep') p.legReach = reach;
    if (f.attack === 'jumpKick') { p.legReach = reach; p.jumpTuck = 0.4; }
  }
  return p;
}

function drawFighter(ctx, f, t) {
  const def = f.def;
  const p = poseFor(f);
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  // Fighters are drawn ~40% larger than the first build so they dominate
  // the frame like the standout entries do. Every local coordinate below
  // is in the old scale; this single transform scales the whole body,
  // and BODY_HEIGHT / BODY_HALF_WIDTH in config.js grew by the same
  // factor, so the drawn body and the hitboxes stay in agreement.
  const S = 1.4;
  ctx.scale(S, S);

  // KO: lying flat on the floor, head away from the opponent.
  if (f.state === 'ko') {
    ctx.rotate(-Math.PI / 2 + 0.08);
    ctx.translate(0, -14);
    drawBody(ctx, def, p, t, f, true);
    ctx.restore();
    return;
  }

  const crouchDrop = p.crouch * 42;
  const hipY = -96 + crouchDrop;
  const shoulderY = -136 + crouchDrop;
  const headY = -156 + crouchDrop;
  const lean = p.lean + Math.sin(t / 28 + f.x) * 0.02;

  ctx.rotate(lean * 0.4);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back leg (far side, darker): hip -> knee -> foot.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase / 6) * 16 : 0;
  const tuck = p.jumpTuck;
  limb(ctx, 0, hipY, -12 + step * 0.4, -tuck * 30, -20 + step, -2, 12, shade(def.pants));
  shoe(ctx, -20 + step, -2, shade(def.pants));
  // Front leg: extended kick, or standing with a walk swing.
  const kickX = p.legReach * 74;
  const kickY = -70 - p.legReach * 46;
  if (p.legReach > 0.05) {
    // Motion trail: two fading ghosts of the leg at shorter reaches,
    // so a fast kick reads as a streak in screenshots.
    for (const [ghostReach, alpha] of [[0.45, 0.16], [0.7, 0.28]]) {
      const gx = p.legReach * ghostReach * 74;
      const gy = -70 - p.legReach * ghostReach * 46;
      ctx.globalAlpha = alpha;
      limb(ctx, 0, hipY, 26, hipY + 34, gx, gy, 12, def.pants);
      ctx.globalAlpha = 1;
    }
    limb(ctx, 0, hipY, 26, hipY + 34, kickX, kickY, 12, def.pants);
    shoe(ctx, kickX, kickY, def.pants);
  } else {
    limb(ctx, 0, hipY, 16 - step * 0.4, -tuck * 30, 22 - step, -2, 12, def.pants);
    shoe(ctx, 22 - step, -2, def.pants);
  }

  // Torso: silat uniform with collar, sash and belt.
  drawTorso(ctx, def, shoulderY, hipY);

  // Back arm (far side, darker).
  limb(ctx, -4, shoulderY + 8, -20, shoulderY + 26, -28, shoulderY + 46, 9, shade(def.cloth));
  fist(ctx, -28, shoulderY + 46, 6, shade(def.skin));
  // Front arm: punch, block, victory, or guard.
  if (p.armUp > 0) {
    limb(ctx, 4, shoulderY + 8, 18, shoulderY - 20, 26, shoulderY - 48, 10, def.cloth);
    fist(ctx, 26, shoulderY - 48, 7, def.skin);
  } else if (p.armReach > 0.05) {
    const reachX = 22 + p.armReach * 62;
    const reachY = shoulderY + 16 - p.armReach * 8;
    // Motion trail: fading ghosts of the punching arm.
    for (const [ghostReach, alpha] of [[0.45, 0.16], [0.7, 0.28]]) {
      const gx = 22 + p.armReach * ghostReach * 62;
      const gy = shoulderY + 16 - p.armReach * ghostReach * 8;
      ctx.globalAlpha = alpha;
      limb(ctx, 4, shoulderY + 8, 14, shoulderY + 12, gx, gy, 10, def.cloth);
      ctx.globalAlpha = 1;
    }
    limb(ctx, 4, shoulderY + 8, 14, shoulderY + 12, reachX, reachY, 10, def.cloth);
    fist(ctx, reachX, reachY, 8, def.skin);
  } else if (f.state === 'block') {
    limb(ctx, 4, shoulderY + 8, 28, shoulderY + 28, 34, shoulderY - 6, 9, def.cloth);
    fist(ctx, 34, shoulderY - 8, 7, def.skin);
  } else {
    const guardBob = Math.sin(t / 20 + f.x) * 3;
    limb(ctx, 4, shoulderY + 8, 18, shoulderY + 18, 24, shoulderY + 30 + guardBob, 10, def.cloth);
    fist(ctx, 24, shoulderY + 32 + guardBob, 7, def.skin);
  }

  // Head with headband, hair and face.
  drawHead(ctx, def, headY);

  ctx.restore();
}

function drawBody(ctx, def, p, t, f, lying) {
  // The KO pose reuses the same detailed body, drawn rotated by the caller.
  const hipY = -96;
  const shoulderY = -136;
  const headY = -156;
  // Legs, slightly bent, feet kicked out.
  limb(ctx, 0, hipY, -12, -30, -26, -4, 12, shade(def.pants));
  shoe(ctx, -26, -4, shade(def.pants));
  limb(ctx, 0, hipY, 14, -28, 26, -6, 12, def.pants);
  shoe(ctx, 26, -6, def.pants);
  // Torso with sash and belt.
  drawTorso(ctx, def, shoulderY, hipY);
  // Arms resting at the sides.
  limb(ctx, -4, shoulderY + 8, -20, shoulderY + 26, -26, shoulderY + 44, 9, shade(def.cloth));
  fist(ctx, -26, shoulderY + 44, 6, shade(def.skin));
  limb(ctx, 4, shoulderY + 8, 18, shoulderY + 24, 24, shoulderY + 42, 9, def.cloth);
  fist(ctx, 24, shoulderY + 42, 6, def.skin);
  // Head, eyes closed.
  drawHead(ctx, def, headY, false);
}

function shade(hex) {
  // Darken a hex colour for the far-side limbs.
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((n >> 16) & 255) - 40);
  const g = Math.max(0, ((n >> 8) & 255) - 40);
  const b = Math.max(0, (n & 255) - 40);
  return `rgb(${r},${g},${b})`;
}

// ---- foreground ----------------------------------------------------------

// A frame around the fight, drawn after the fighters so it reads as
// being in front of the scene: a dark stall-roof beam across the very
// top, with two paper lanterns hanging at the far left and right.
// Kept clear of the HUD (bars end at y 66, names at y 96) and of the
// fighters, whose heads never rise above y ~350.
function drawForeground(ctx, t) {
  // Roof beam.
  ctx.fillStyle = '#0e0a14';
  ctx.fillRect(0, 0, VIEW.w, 16);
  ctx.fillStyle = '#ffb020';
  ctx.fillRect(0, 16, VIEW.w, 2);
  // Hanging lanterns at the edges.
  for (const [lx, lc] of [[60, '#ff5a5a'], [1220, '#ffb020']]) {
    const sway = Math.sin(t / 30 + lx) * 4;
    ctx.strokeStyle = '#0c0c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, 18);
    ctx.lineTo(lx + sway, 128);
    ctx.stroke();
    ctx.globalAlpha = 0.3;
    disc(ctx, lx + sway, 148, 22, lc);
    ctx.globalAlpha = 1;
    disc(ctx, lx + sway, 148, 12, lc);
    ctx.fillStyle = 'rgba(20,20,28,0.6)';
    ctx.fillRect(lx + sway - 12, 144, 24, 2);
    ctx.fillRect(lx + sway - 12, 152, 24, 2);
  }
}

// ---- particles -----------------------------------------------------------

function drawParticles(ctx, match) {
  for (const pt of match.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    if (pt.kind === 'spark') {
      // Heavy hits (kick, KO) burst bigger and brighter; light hits
      // and blocks stay small.
      const mag = pt.heavy ? 1.8 : 1;
      const s = pt.size * 3 * mag;
      if (pt.heavy) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife) * 0.35;
        disc(ctx, pt.x, pt.y, s * 1.6, pt.color);
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      }
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pt.x - s, pt.y);
      ctx.lineTo(pt.x + s, pt.y);
      ctx.moveTo(pt.x, pt.y - s);
      ctx.lineTo(pt.x, pt.y + s);
      ctx.stroke();
      disc(ctx, pt.x, pt.y, pt.size * 0.9 * mag, '#ffffff');
    } else {
      disc(ctx, pt.x, pt.y, pt.size, pt.color);
    }
  }
  ctx.globalAlpha = 1;
}

// ---- HUD -----------------------------------------------------------------

function healthBar(ctx, x, y, w, health, flip, color) {
  ctx.fillStyle = 'rgba(8,8,14,0.85)';
  ctx.fillRect(x - 3, y - 3, w + 6, 32);
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, w, 26);
  const fillW = (w * health) / 100;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffd23e');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fillW, y, fillW, 26);
  else ctx.fillRect(x, y, fillW, 26);
  ctx.strokeStyle = '#f4e8d0';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, 32);
}

function drawHUD(ctx, match) {
  const [a, b] = match.fighters;
  healthBar(ctx, 40, 34, 480, a.health, false, '#e53238');
  healthBar(ctx, 760, 34, 480, b.health, true, '#0aa5a0');

  ctx.fillStyle = '#f4e8d0';
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(a.def.name, 40, 96);
  ctx.textAlign = 'right';
  ctx.fillText(b.def.name, 1240, 96);

  // Round-win pips under each name.
  for (let i = 0; i < 2; i++) {
    disc(ctx, 52 + i * 26, 112, 8, i < a.wins ? '#ffd23e' : 'rgba(244,232,208,0.25)');
    disc(ctx, 1228 - i * 26, 112, 8, i < b.wins ? '#ffd23e' : 'rgba(244,232,208,0.25)');
  }

  // Timer in the middle.
  disc(ctx, 640, 50, 32, 'rgba(8,8,14,0.9)');
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 50, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(clockText(match), 640, 59);

  ctx.fillStyle = 'rgba(244,232,208,0.75)';
  ctx.font = '15px sans-serif';
  ctx.fillText(`RONDE ${match.round}`, 640, 104);

  // Control hints along the bottom.
  ctx.fillStyle = 'rgba(244,232,208,0.55)';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D gerak · W lompat · S jongkok · F pukul · G tendang · H tahan', 40, 700);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ gerak · ↑ lompat · ↓ jongkok · K pukul · L tendang · ; tahan', 1240, 700);
}

function drawBanner(ctx, match) {
  if (match.bannerT <= 0 || !match.banner) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, match.bannerT / 30);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#14141c';
  ctx.strokeText(match.banner, 640, 330);
  ctx.fillStyle = match.banner === 'K.O.!' ? '#ff3b30' : '#ffd23e';
  ctx.fillText(match.banner, 640, 330);
  ctx.restore();
}

// ---- screens -------------------------------------------------------------

export function drawTitle(ctx, t) {
  drawStage(ctx, t);
  ctx.fillStyle = 'rgba(10,10,20,0.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawForeground(ctx, t);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 96px sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#14141c';
  ctx.strokeText('DUEL SILAT', 640, 180);
  ctx.fillText('DUEL SILAT', 640, 180);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('— Arena Pasar Malam —', 640, 228);

  // The two fighters, introduced by name.
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ff6b6b';
  ctx.fillText('RANGGA', 400, 300);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '20px sans-serif';
  ctx.fillText('Pendekar Pasar Malam', 400, 330);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#4dd0c4';
  ctx.fillText('WULAN', 880, 300);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '20px sans-serif';
  ctx.fillText('Bunga Melati Malam', 880, 330);
  ctx.font = 'bold 44px sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('VS', 640, 312);

  // Controls, one card per player.
  drawControlCard(ctx, 240, 380, 'PEMAIN 1 — RANGGA', [
    'A / D — gerak', 'W — lompat', 'S — jongkok',
    'F — pukul', 'G — tendang', 'H — tahan (tahan)',
  ], '#e53238');
  drawControlCard(ctx, 720, 380, 'PEMAIN 2 — WULAN', [
    '← / → — gerak', '↑ — lompat', '↓ — jongkok',
    'K — pukul', 'L — tendang', '; — tahan (tahan)',
  ], '#0aa5a0');

  const blink = Math.sin(t / 14) > -0.2;
  if (blink) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('ENTER atau klik — DUEL 2 PEMAIN', 640, 618);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('C — latihan lawan CPU', 640, 652);
  }
  ctx.fillStyle = 'rgba(244,232,208,0.6)';
  ctx.font = '16px sans-serif';
  ctx.fillText('P — jeda · R — ulang · M — suara · Menang 2 dari 3 ronde · 60 detik per ronde', 640, 688);
}

function drawControlCard(ctx, x, y, title, rows, color) {
  ctx.fillStyle = 'rgba(8,8,14,0.8)';
  ctx.fillRect(x, y, 320, 182);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 320, 182);
  ctx.fillStyle = color;
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 16, y + 30);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '17px sans-serif';
  rows.forEach((row, i) => ctx.fillText(row, x + 16, y + 58 + i * 21));
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(10,10,20,0.7)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('JEDA', 640, 330);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '24px sans-serif';
  ctx.fillText('Tekan P untuk lanjut · R untuk mulai dari awal', 640, 380);
}

export function drawMatchEnd(ctx, match) {
  ctx.fillStyle = 'rgba(10,10,20,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(match.banner, 640, 300);
  const [a, b] = match.fighters;
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '28px sans-serif';
  ctx.fillText(`${a.def.name} ${a.wins} — ${b.wins} ${b.def.name}`, 640, 360);
  ctx.font = '22px sans-serif';
  ctx.fillText('Tekan R untuk duel lagi', 640, 410);
}

// ---- frame ---------------------------------------------------------------

export function drawFrame(ctx, match, screen, t) {
  ctx.save();
  if (match.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  }
  drawStage(ctx, t);
  if (screen === 'title') {
    ctx.restore();
    drawTitle(ctx, t);
    return;
  }
  for (const f of match.fighters) drawFighter(ctx, f, t);
  drawParticles(ctx, match);
  drawForeground(ctx, t);
  drawHUD(ctx, match);
  drawBanner(ctx, match);
  if (screen === 'pause') drawPause(ctx);
  if (screen === 'matchEnd') drawMatchEnd(ctx, match);
  ctx.restore();
}
