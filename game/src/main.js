// Duel Silat — the loop: title screen, the fight, pause, and the
// match-end screen. Enter starts a two-player duel, C starts practice
// against the CPU, P pauses, R restarts, M mutes, click starts too.

import { VIEW } from './config.js';
import { createMatch, updateMatch } from './fight.js';
import { drawFrame } from './render.js';
import { endFrame, installInput, isHeld, wasPressed, anyPressed } from './input.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

installInput();

// A read-only handle for automated play-testing (screenshots and the
// test driver read the live match through it; the game never writes
// through it).
window.__duel = {
  get match() { return match; },
  get screen() { return screen; },
  start(mode) { startMatch(mode); },
};

let screen = 'title'; // title | fight | pause | matchEnd
let match = createMatch('2p');
let frame = 0;

// A screenshot scene (?shot=title|fight|ko|block) stages the fight and
// draws exactly one frame, so the screenshots are real renders of the
// game's own code.
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  const staged = stageShot(shotName);
  drawFrame(ctx, staged.match, staged.screen, staged.t);
  document.title = `Duel Silat — ${shotName}`;
} else {
  requestAnimationFrame(tick);
}

function tick() {
  frame++;
  if (screen === 'title') {
    ensureAudio();
    if (wasPressed('KeyC')) {
      startMatch('cpu');
    } else if (wasPressed('Enter') || anyPressed()) {
      startMatch('2p');
    }
    drawFrame(ctx, match, 'title', frame);
  } else if (screen === 'fight') {
    if (wasPressed('KeyP')) {
      screen = 'pause';
    } else if (wasPressed('KeyR')) {
      match = createMatch(match.mode);
      screen = 'fight';
    } else {
      updateMatch(match);
      if (match.phase === 'matchEnd') {
        match.fighters[match.matchWinner === match.fighters[0] ? 0 : 1].state = 'win';
        screen = 'matchEnd';
      }
    }
    drawFrame(ctx, match, 'fight', frame);
  } else if (screen === 'pause') {
    if (wasPressed('KeyP')) screen = 'fight';
    else if (wasPressed('KeyR')) {
      match = createMatch(match.mode);
      screen = 'fight';
    }
    drawFrame(ctx, match, 'pause', frame);
  } else if (screen === 'matchEnd') {
    if (wasPressed('KeyR') || wasPressed('Enter')) {
      match = createMatch(match.mode);
      screen = 'fight';
    }
    drawFrame(ctx, match, 'matchEnd', frame);
  }

  if (wasPressed('KeyM')) toggleMute();
  // Clicking the canvas also starts a duel from the title screen.
  endFrame();
  requestAnimationFrame(tick);
}

function startMatch(mode) {
  match = createMatch(mode);
  screen = 'fight';
  sfx.select();
}

canvas.addEventListener('pointerdown', () => {
  ensureAudio();
  if (screen === 'title') startMatch('2p');
});
