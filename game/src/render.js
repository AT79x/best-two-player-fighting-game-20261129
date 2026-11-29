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

  // Moon.
  disc(ctx, 1080, 110, 52, '#f7ead0');
  disc(ctx, 1062, 98, 10, '#e8d5ae');
  disc(ctx, 1098, 126, 7, '#e8d5ae');

  // Rooftops and stall awnings, left and right.
  drawStall(ctx, 30, 470, 250, '#c94f43', '#f4e8d0');
  drawStall(ctx, 1000, 470, 250, '#2e7d6b', '#f4e8d0');
  // A food cart in the middle distance.
  rect(ctx, 560, 520, 160, 14, '#7a4a2b');
  rect(ctx, 575, 534, 130, 66, '#4a3220');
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
  // Striped awning.
  for (let i = 0; i < 6; i++) {
    rect(ctx, x + i * (w / 6), y, w / 6, 26, i % 2 === 0 ? c1 : c2);
  }
  rect(ctx, x, y + 26, w, 8, '#2b2b33');
  // Stall body and warm light.
  rect(ctx, x + 10, y + 34, w - 20, 96, '#3a2a1c');
  ctx.fillStyle = 'rgba(255, 176, 32, 0.25)';
  ctx.fillRect(x + 10, y + 34, w - 20, 96);
  rect(ctx, x + 10, y + 34, w - 20, 6, '#ffb020');
  // Paper lanterns hanging from the awning.
  disc(ctx, x + 30, y + 52, 9, '#ff5a5a');
  disc(ctx, x + w - 30, y + 52, 9, '#ffb020');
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

  // Back leg (far side, darker).
  const step = f.state === 'walk' ? Math.sin(f.walkPhase / 6) * 16 : 0;
  const tuck = p.jumpTuck;
  line(ctx, 0, hipY, -14 + step * 0.4, -tuck * 34, 11, shade(def.pants));
  line(ctx, -14 + step * 0.4, -tuck * 34, -20 + step, 0, 10, shade(def.pants));
  // Front leg.
  const kickX = p.legReach * 74;
  const kickY = -70 - p.legReach * 46;
  if (p.legReach > 0.05) {
    line(ctx, 0, hipY, 26, hipY + 34, 12, def.pants);
    line(ctx, 26, hipY + 34, kickX, kickY, 11, def.pants);
  } else {
    line(ctx, 0, hipY, 16 - step * 0.4, -tuck * 30, 12, def.pants);
    line(ctx, 16 - step * 0.4, -tuck * 30, 22 - step, 0, 11, def.pants);
  }

  // Torso: training shirt with the sash across it.
  ctx.fillStyle = def.cloth;
  ctx.beginPath();
  ctx.moveTo(-20, shoulderY + 6);
  ctx.lineTo(20, shoulderY + 6);
  ctx.lineTo(16, hipY + 6);
  ctx.lineTo(-16, hipY + 6);
  ctx.closePath();
  ctx.fill();
  // Sash: diagonal band.
  ctx.strokeStyle = def.sash;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-18, shoulderY + 12);
  ctx.lineTo(16, hipY - 2);
  ctx.stroke();
  // Belt.
  rect(ctx, -18, hipY - 2, 36, 8, def.sash);

  // Back arm.
  line(ctx, -4, shoulderY + 8, -26, shoulderY + 44, 10, shade(def.cloth));
  // Front arm: punch, block, or raised in victory.
  if (p.armUp > 0) {
    line(ctx, 4, shoulderY + 8, 26, shoulderY - 46, 10, def.cloth);
    disc(ctx, 26, shoulderY - 48, 7, def.skin);
  } else if (p.armReach > 0.05) {
    const reachX = 22 + p.armReach * 62;
    const reachY = shoulderY + 16 - p.armReach * 8;
    line(ctx, 4, shoulderY + 8, reachX, reachY, 10, def.cloth);
    disc(ctx, reachX, reachY, 8, def.skin);
  } else if (f.state === 'block') {
    line(ctx, 4, shoulderY + 8, 30, shoulderY + 30, 10, def.cloth);
    line(ctx, 30, shoulderY + 30, 34, shoulderY - 6, 9, def.cloth);
    disc(ctx, 34, shoulderY - 8, 7, def.skin);
  } else {
    const guardBob = Math.sin(t / 20 + f.x) * 3;
    line(ctx, 4, shoulderY + 8, 24, shoulderY + 30 + guardBob, 10, def.cloth);
    disc(ctx, 24, shoulderY + 32 + guardBob, 7, def.skin);
  }

  // Head with headband (ikat) and knot.
  disc(ctx, 6, headY, 17, def.skin);
  ctx.fillStyle = def.sash;
  ctx.fillRect(-12, headY - 12, 38, 8);
  line(ctx, -12, headY - 8, -24, headY + 2, 5, def.sash);
  // Wulan's hair bun.
  if (def.id === 'wulan') disc(ctx, -8, headY - 16, 8, '#1c1c22');
  // Eye.
  disc(ctx, 14, headY - 2, 2.5, '#14141c');

  ctx.restore();
}

function drawBody(ctx, def, p, t, f, lying) {
  // The KO pose reuses the same body, drawn rotated by the caller.
  const hipY = -96;
  const shoulderY = -136;
  const headY = -156;
  line(ctx, 0, hipY, -20, -30, 11, shade(def.pants));
  line(ctx, -20, -30, -26, 0, 10, shade(def.pants));
  line(ctx, 0, hipY, 18, -28, 12, def.pants);
  line(ctx, 18, -28, 24, 0, 11, def.pants);
  ctx.fillStyle = def.cloth;
  ctx.beginPath();
  ctx.moveTo(-20, shoulderY + 6);
  ctx.lineTo(20, shoulderY + 6);
  ctx.lineTo(16, hipY + 6);
  ctx.lineTo(-16, hipY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = def.sash;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-18, shoulderY + 12);
  ctx.lineTo(16, hipY - 2);
  ctx.stroke();
  line(ctx, -4, shoulderY + 8, -26, shoulderY + 40, 10, shade(def.cloth));
  line(ctx, 4, shoulderY + 8, 24, shoulderY + 34, 10, def.cloth);
  disc(ctx, 6, headY, 17, def.skin);
  ctx.fillStyle = def.sash;
  ctx.fillRect(-12, headY - 12, 38, 8);
  if (def.id === 'wulan') disc(ctx, -8, headY - 16, 8, '#1c1c22');
  disc(ctx, 14, headY - 2, 2.5, '#14141c');
}

function shade(hex) {
  // Darken a hex colour for the far-side limbs.
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((n >> 16) & 255) - 40);
  const g = Math.max(0, ((n >> 8) & 255) - 40);
  const b = Math.max(0, (n & 255) - 40);
  return `rgb(${r},${g},${b})`;
}

// ---- particles -----------------------------------------------------------

function drawParticles(ctx, match) {
  for (const pt of match.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    if (pt.kind === 'spark') {
      // A four-point star burst.
      const s = pt.size * 2;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pt.x - s, pt.y);
      ctx.lineTo(pt.x + s, pt.y);
      ctx.moveTo(pt.x, pt.y - s);
      ctx.lineTo(pt.x, pt.y + s);
      ctx.stroke();
      disc(ctx, pt.x, pt.y, pt.size * 0.7, '#ffffff');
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
  drawHUD(ctx, match);
  drawBanner(ctx, match);
  if (screen === 'pause') drawPause(ctx);
  if (screen === 'matchEnd') drawMatchEnd(ctx, match);
  ctx.restore();
}
