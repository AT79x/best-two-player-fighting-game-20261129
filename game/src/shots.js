// Duel Silat — staged scenes for the screenshots. Each scene builds a
// fresh match, sets the fighters' positions, health and poses by hand,
// and returns one frame to draw: the screenshots are real renders of
// the game's own code, never edited or composited.

import { createMatch } from './fight.js';
import { FLOOR_Y } from './config.js';

// A spark burst placed by hand, so the shot shows the hit landing.
function burst(match, x, y, color) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    match.particles.push({
      x, y,
      vx: Math.cos(a) * 4, vy: Math.sin(a) * 4,
      life: 16, maxLife: 20, size: 4,
      color, kind: 'spark',
    });
  }
}

export function stageShot(name) {
  const match = createMatch('2p');
  const [a, b] = match.fighters;
  match.phase = 'fight';
  match.banner = '';
  match.bannerT = 0;

  if (name === 'title') {
    return { match, screen: 'title', t: 40 };
  }

  if (name === 'fight') {
    // Mid-fight: Wulan's kick is out, Rangga is about to eat it.
    // Centres 170 apart: her extended foot (tip ~126 from her centre)
    // just touches his chest (front edge 48 from his centre).
    a.x = 500; a.health = 64;
    b.x = 670; b.health = 78;
    b.state = 'kick';
    b.attack = 'kick';
    b.stateT = 11; // inside the active window: leg fully out
    b.facing = -1;
    a.facing = 1;
    match.timerFrames = 42 * 60;
    return { match, screen: 'fight', t: 90 };
  }

  if (name === 'ko') {
    // The knockout: Wulan is down, Rangga stands over her, K.O. banner.
    a.x = 560; a.health = 41; a.wins = 1;
    b.x = 745; b.health = 0;
    b.state = 'ko';
    b.facing = 1;
    a.facing = 1;
    a.state = 'win';
    match.banner = 'K.O.!';
    match.bannerT = 90;
    match.roundWinner = a;
    match.phase = 'roundEnd';
    match.timerFrames = 23 * 60; // the clock stopped at 0:23 when the KO landed
    burst(match, 665, FLOOR_Y - 150, '#ffd23e');
    return { match, screen: 'fight', t: 200 };
  }

  if (name === 'block') {
    // Rangga holds his guard against Wulan's kick: the blue block spark.
    a.x = 520; a.health = 82;
    b.x = 690; b.health = 88;
    a.state = 'block';
    a.blockFlash = 8;
    b.state = 'kick';
    b.attack = 'kick';
    b.stateT = 11;
    b.facing = -1;
    a.facing = 1;
    match.timerFrames = 51 * 60;
    burst(match, 572, FLOOR_Y - 170, '#9fd8ff');
    return { match, screen: 'fight', t: 140 };
  }

  // Unknown scene: the title screen.
  return { match, screen: 'title', t: 40 };
}
