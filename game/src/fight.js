// Duel Silat — the fight itself: two fighters, their states, the hits,
// the rounds, the timer, and a simple CPU opponent for practice mode.
// The canvas runs at 60 frames a second; every duration is in frames.

import {
  BODY_HALF_WIDTH, BODY_HEIGHT, CHIP_DAMAGE, FLOOR_Y, GRAVITY,
  JUMP_VY, MOVES, ROUND_TIME, ROUNDS_TO_WIN, STAGE_LEFT, STAGE_RIGHT,
  WALK_SPEED, FIGHTERS,
} from './config.js';
import { isHeld, wasPressed } from './input.js';
import { sfx } from './audio.js';
import { makeRng, pick } from './rng.js';

// The keys each human player uses, as event.code values.
const HUMAN_KEYS = [
  { left: 'KeyA', right: 'KeyD', jump: 'KeyW', crouch: 'KeyS', punch: 'KeyF', kick: 'KeyG', block: 'KeyH' },
  { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', crouch: 'ArrowDown', punch: 'KeyK', kick: 'KeyL', block: 'Semicolon' },
];

function newFighter(def, x, facing) {
  return {
    def, x, y: FLOOR_Y, vx: 0, vy: 0, facing,
    onGround: true, health: 100, wins: 0,
    state: 'idle', stateT: 0, stun: 0,
    attack: null, attackHit: false, blockFlash: 0,
    walkPhase: 0,
  };
}

export function createMatch(mode) {
  const match = {
    mode, // '2p' or 'cpu'
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseT: 0,
    round: 1,
    timerFrames: ROUND_TIME * 60,
    hitstop: 0,
    shake: 0,
    banner: '',
    bannerT: 0,
    roundWinner: null,
    matchWinner: null,
    draw: false,
    particles: [],
    rng: makeRng(20261129),
    cpuPlan: null,
    cpuPlanT: 0,
    fighters: [
      newFighter(FIGHTERS[0], 420, 1),
      newFighter(FIGHTERS[1], 860, -1),
    ],
  };
  match.banner = `RONDE ${match.round}`;
  match.bannerT = 100;
  return match;
}

function resetRound(match) {
  const [a, b] = match.fighters;
  Object.assign(a, newFighter(a.def, 420, 1), { wins: a.wins });
  Object.assign(b, newFighter(b.def, 860, -1), { wins: b.wins });
  match.timerFrames = ROUND_TIME * 60;
  match.hitstop = 0;
  match.shake = 0;
  match.particles.length = 0;
  match.roundWinner = null;
  match.draw = false;
  match.banner = `RONDE ${match.round}`;
  match.bannerT = 100;
}

// ---- particles -----------------------------------------------------------

function spawnSparks(match, x, y, kind, heavy = false) {
  const n = kind === 'block' ? 8 : 14;
  for (let i = 0; i < n; i++) {
    const a = match.rng() * Math.PI * 2;
    const sp = 2 + match.rng() * 5;
    match.particles.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
      life: 10 + match.rng() * 10, maxLife: 20,
      size: heavy ? 4 + match.rng() * 4 : 2 + match.rng() * 3,
      color: kind === 'block' ? '#9fd8ff' : pick(match.rng, ['#ffd23e', '#ff9d2e', '#fff3b0']),
      kind: 'spark', heavy,
    });
  }
}

function spawnDust(match, x, y, n) {
  for (let i = 0; i < n; i++) {
    match.particles.push({
      x: x + (match.rng() - 0.5) * 40, y: y - match.rng() * 6,
      vx: (match.rng() - 0.5) * 2, vy: -0.5 - match.rng(),
      life: 14 + match.rng() * 10, maxLife: 24,
      size: 3 + match.rng() * 4,
      color: '#b09a7a', kind: 'dust',
    });
  }
}

function updateParticles(match) {
  for (const p of match.particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'dust') p.vy += 0.05;
    else p.vy += 0.15;
    p.life--;
  }
  match.particles = match.particles.filter((p) => p.life > 0);
}

// ---- controls ------------------------------------------------------------

// One frame of intent for a fighter: held directions, and edges for the
// actions that fire once per press.
function humanKeys(i) {
  const k = HUMAN_KEYS[i];
  return {
    left: isHeld(k.left), right: isHeld(k.right),
    jump: wasPressed(k.jump), crouch: isHeld(k.crouch),
    punch: wasPressed(k.punch), kick: wasPressed(k.kick),
    block: isHeld(k.block),
  };
}

// The practice CPU: a simple brain that walks in, throws attacks when
// close, blocks when the player winds up, and jumps now and then.
function cpuKeys(match, me, foe) {
  const rng = match.rng;
  if (match.cpuPlanT <= 0 || !match.cpuPlan) {
    const dist = Math.abs(foe.x - me.x);
    const r = rng();
    if (dist > 170) match.cpuPlan = r < 0.7 ? 'approach' : 'approachJump';
    else if (foe.state === 'punch' || foe.state === 'kick' || foe.state === 'sweep') match.cpuPlan = r < 0.55 ? 'block' : 'retreat';
    else match.cpuPlan = pick(rng, ['jab', 'jab', 'kick', 'kick', 'block', 'approach', 'crouchKick']);
    match.cpuPlanT = 14 + Math.floor(rng() * 22);
  }
  match.cpuPlanT--;
  const toward = foe.x > me.x ? 'right' : 'left';
  const away = foe.x > me.x ? 'left' : 'right';
  const keys = { left: false, right: false, jump: false, crouch: false, punch: false, kick: false, block: false };
  switch (match.cpuPlan) {
    case 'approach': keys[toward] = true; break;
    case 'approachJump': keys[toward] = true; keys.jump = match.cpuPlanT % 20 === 0; break;
    case 'retreat': keys[away] = true; break;
    case 'jab': keys.punch = match.cpuPlanT % 12 === 0; break;
    case 'kick': keys.kick = match.cpuPlanT % 12 === 0; break;
    case 'crouchKick': keys.crouch = true; keys.kick = match.cpuPlanT % 12 === 0; break;
    case 'block': keys.block = true; break;
    default: break;
  }
  return keys;
}

// ---- combat --------------------------------------------------------------

function startAttack(f, moveName) {
  f.attack = moveName;
  f.state = moveName;
  f.stateT = 0;
  f.attackHit = false;
  if (f.onGround) f.vx = 0; // a jump kick keeps its air momentum
  sfx.whiff();
}

function attackBox(f, move) {
  // The fist or foot, reaching out from the fighter's front.
  const front = f.x + f.facing * BODY_HALF_WIDTH;
  const reach = f.facing * move.range;
  const x0 = Math.min(front, front + reach);
  const x1 = Math.max(front, front + reach);
  const top = f.y - BODY_HEIGHT + (f.state === 'sweep' || f.state === 'jumpKick' ? 30 : 0);
  return { x0, x1, y0: top, y1: f.y - 20 };
}

function bodyBox(f) {
  return {
    x0: f.x - BODY_HALF_WIDTH, x1: f.x + BODY_HALF_WIDTH,
    y0: f.y - BODY_HEIGHT, y1: f.y,
  };
}

function boxesOverlap(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

function resolveHit(match, attacker, foe, move) {
  const facingFoe = foe.facing === -attacker.facing;
  const blocked = foe.state === 'block' && foe.stun === 0 && facingFoe;
  const midX = foe.x - attacker.facing * BODY_HALF_WIDTH;
  const midY = foe.y - 110;
  if (blocked) {
    foe.health = Math.max(0, foe.health - CHIP_DAMAGE);
    foe.stun = move.blockstun;
    foe.blockFlash = 10;
    foe.vx = attacker.facing * 1.5;
    spawnSparks(match, midX, midY, 'block');
    sfx.block();
  } else {
    foe.health = Math.max(0, foe.health - move.damage);
    foe.stun = move.hitstun;
    foe.state = 'hit';
    foe.stateT = 0;
    foe.vx = attacker.facing * move.knockback;
    match.hitstop = move.hitstop;
    match.shake = Math.min(10, move.damage);
    spawnSparks(match, midX, midY, 'hit', move.damage >= 11);
    if (move.damage >= 11) sfx.kick();
    else sfx.punch();
  }
  if (foe.health <= 0) endRound(match, attacker, foe);
}

function endRound(match, winner, loser) {
  loser.state = 'ko';
  loser.stateT = 0;
  loser.vx = 0;
  winner.wins += 1;
  match.roundWinner = winner;
  match.phase = 'roundEnd';
  match.phaseT = 0;
  match.banner = 'K.O.!';
  match.bannerT = 130;
  match.hitstop = 24;
  match.shake = 14;
  sfx.ko();
}

function timeoutRound(match) {
  const [a, b] = match.fighters;
  match.phase = 'roundEnd';
  match.phaseT = 0;
  if (a.health === b.health) {
    match.draw = true;
    match.banner = 'SERI!';
  } else {
    const winner = a.health > b.health ? a : b;
    winner.wins += 1;
    match.roundWinner = winner;
    match.banner = 'WAKTU HABIS!';
  }
  match.bannerT = 130;
  sfx.bell();
}

// One fighter, one frame.
function updateFighter(match, f, foe, keys) {
  if (f.state === 'ko') return;
  if (f.blockFlash > 0) f.blockFlash--;

  // Stun (from a hit or a blocked hit) freezes the fighter.
  if (f.stun > 0) {
    f.stun--;
    if (f.stun === 0 && f.state !== 'ko') f.state = 'idle';
    f.vx *= 0.8;
  } else if (f.attack) {
    // Mid-attack: advance the move, test the hit once in its window.
    const move = MOVES[f.attack];
    f.stateT++;
    const total = move.startup + move.active + move.recovery;
    if (!f.attackHit && f.stateT > move.startup && f.stateT <= move.startup + move.active) {
      if (boxesOverlap(attackBox(f, move), bodyBox(foe)) && foe.state !== 'ko') {
        f.attackHit = true;
        resolveHit(match, f, foe, move);
      }
    }
    if (f.stateT >= total) {
      f.attack = null;
      f.state = f.onGround ? 'idle' : 'jump';
      f.stateT = 0;
    }
  } else {
    // Free to act.
    const wantLeft = keys.left && !keys.right;
    const wantRight = keys.right && !keys.left;
    const dir = wantLeft ? -1 : wantRight ? 1 : 0;

    if (keys.block && f.onGround) {
      f.state = 'block';
      f.vx = 0;
    } else if (keys.crouch && f.onGround) {
      f.state = 'crouch';
      f.vx = 0;
      if (keys.kick) startAttack(f, 'sweep');
      else if (keys.punch) startAttack(f, 'jab');
    } else {
      if (dir !== 0) {
        f.vx = dir * WALK_SPEED;
        f.state = f.onGround ? 'walk' : 'jump';
        f.walkPhase += 1;
      } else {
        f.vx = 0;
        if (f.onGround) f.state = 'idle';
      }
      if (keys.jump && f.onGround) {
        f.vy = JUMP_VY;
        f.onGround = false;
        f.state = 'jump';
        sfx.jump();
      }
      if (keys.punch) startAttack(f, f.onGround ? 'jab' : 'jumpKick');
      else if (keys.kick) startAttack(f, f.onGround ? 'kick' : 'jumpKick');
    }
  }

  // Face the opponent whenever both are standing free.
  if (f.onGround && foe.onGround && !f.attack && f.stun === 0) {
    f.facing = foe.x >= f.x ? 1 : -1;
  }

  // Physics: gravity, the floor, the stage walls.
  f.vy += GRAVITY;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y >= FLOOR_Y) {
    if (!f.onGround && f.vy > 6) spawnDust(match, f.x, FLOOR_Y, 5);
    if (!f.onGround) sfx.land();
    f.y = FLOOR_Y;
    f.vy = 0;
    f.onGround = true;
    if (f.state === 'jump' || f.state === 'jumpKick') { f.state = 'idle'; f.attack = null; }
  }
  if (f.x < STAGE_LEFT) f.x = STAGE_LEFT;
  if (f.x > STAGE_RIGHT) f.x = STAGE_RIGHT;
}

// Keep the two bodies from standing inside each other.
function separateBodies(a, b) {
  const minGap = BODY_HALF_WIDTH * 2 - 6;
  const gap = b.x - a.x;
  if (Math.abs(gap) < minGap && a.y > FLOOR_Y - BODY_HEIGHT && b.y > FLOOR_Y - BODY_HEIGHT) {
    const push = (minGap - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    a.x -= push * dir;
    b.x += push * dir;
    if (a.x < STAGE_LEFT) a.x = STAGE_LEFT;
    if (b.x > STAGE_RIGHT) b.x = STAGE_RIGHT;
  }
}

// ---- the match -----------------------------------------------------------

export function updateMatch(match) {
  if (match.bannerT > 0) match.bannerT--;
  if (match.shake > 0.3) match.shake *= 0.86;
  else match.shake = 0;
  updateParticles(match);

  // Hitstop freezes everything for a few frames after a clean hit.
  if (match.hitstop > 0) {
    match.hitstop--;
    return;
  }

  if (match.phase === 'intro') {
    match.phaseT++;
    if (match.phaseT >= 100) {
      match.phase = 'fight';
      match.phaseT = 0;
      match.banner = 'FIGHT!';
      match.bannerT = 55;
      sfx.bell();
    }
    return;
  }

  if (match.phase === 'roundEnd') {
    match.phaseT++;
    if (match.phaseT >= 150) {
      if (match.matchWinner) {
        match.phase = 'matchEnd';
        match.phaseT = 0;
        match.banner = `${match.matchWinner.def.name} MENANG!`;
        match.bannerT = 0;
      } else if (match.roundWinner && match.roundWinner.wins >= ROUNDS_TO_WIN) {
        match.matchWinner = match.roundWinner;
        match.phase = 'matchEnd';
        match.phaseT = 0;
        match.banner = `${match.matchWinner.def.name} MENANG!`;
        match.bannerT = 0;
      } else {
        if (!match.draw) match.round++;
        resetRound(match);
        match.phase = 'intro';
        match.phaseT = 0;
      }
    }
    return;
  }

  if (match.phase === 'matchEnd') return;

  // phase === 'fight'
  match.timerFrames--;
  if (match.timerFrames <= 0) {
    match.timerFrames = 0;
    timeoutRound(match);
    return;
  }

  const [a, b] = match.fighters;
  const keysA = humanKeys(0);
  const keysB = match.mode === 'cpu' ? cpuKeys(match, b, a) : humanKeys(1);
  updateFighter(match, a, b, keysA);
  updateFighter(match, b, a, keysB);
  separateBodies(a, b);
}

// The round clock as M:SS.
export function clockText(match) {
  const total = Math.ceil(match.timerFrames / 60);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
