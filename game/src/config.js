// Duel Silat — Arena Pasar Malam: every number the fight runs on.
// One canvas, 1280x720, 60 frames a second. All times are in frames.

export const VIEW = { w: 1280, h: 720 };
export const FLOOR_Y = 600; // feet stand on this line
export const STAGE_LEFT = 90; // fighters may not walk past these
export const STAGE_RIGHT = 1190;
export const GRAVITY = 0.7;
export const WALK_SPEED = 3.4;
export const JUMP_VY = -13.5;
export const ROUND_TIME = 60; // seconds on the clock
export const ROUNDS_TO_WIN = 2; // best of three

// A move: how long it takes to come out, how long it can hit, how long
// before the fighter can act again, how far it reaches, how hard it hits.
export const MOVES = {
  jab: {
    startup: 4, active: 3, recovery: 7,
    range: 123, damage: 6, hitstop: 3,
    knockback: 3.2, hitstun: 13, blockstun: 8,
  },
  kick: {
    startup: 9, active: 4, recovery: 13,
    range: 185, damage: 11, hitstop: 5,
    knockback: 7.5, hitstun: 19, blockstun: 12,
  },
  sweep: { // crouch + kick: low, long, trips a standing guard for chip only
    startup: 8, active: 4, recovery: 15,
    range: 171, damage: 8, hitstop: 4,
    knockback: 5.5, hitstun: 16, blockstun: 10,
  },
  jumpKick: { // any attack while airborne
    startup: 0, active: 99, recovery: 8,
    range: 146, damage: 9, hitstop: 4,
    knockback: 6.5, hitstun: 17, blockstun: 11,
  },
};

export const CHIP_DAMAGE = 1; // what a blocked hit still takes off
export const BODY_HALF_WIDTH = 48; // half the width of a fighter's body box
export const BODY_HEIGHT = 235; // standing height, feet to head

export const FIGHTERS = [
  {
    id: 'rangga',
    name: 'RANGGA',
    title: 'Pendekar Pasar Malam',
    sash: '#e53238', // red sash, red headband
    cloth: '#f4e8d0', // cream training shirt
    pants: '#2b2b33',
    skin: '#c98d5f',
    accent: '#ffb020', // gold trim
  },
  {
    id: 'wulan',
    name: 'WULAN',
    title: 'Bunga Melati Malam',
    sash: '#0aa5a0', // teal sash, teal headband
    cloth: '#efe6f7', // pale lilac training shirt
    pants: '#23232e',
    skin: '#b97a4e',
    accent: '#ff7ab8', // pink trim
  },
];

// Keys, shown on the title screen and in the HUD hint line.
export const CONTROLS = [
  {
    player: 1,
    move: ['A', 'D'],
    jump: 'W',
    crouch: 'S',
    punch: 'F',
    kick: 'G',
    block: 'H',
  },
  {
    player: 2,
    move: ['\u2190', '\u2192'],
    jump: '\u2191',
    crouch: '\u2193',
    punch: 'K',
    kick: 'L',
    block: ';',
  },
];
