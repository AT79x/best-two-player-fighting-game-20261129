// Keyboard state for both players on one keyboard.
// held: what is down right now. pressed: edges since the last frame,
// consumed by the fight so one key press is one attack, never a repeat.

const held = new Set();
const pressed = new Set();

export function installInput() {
  window.addEventListener('keydown', (event) => {
    // The game owns these keys; keep the page from scrolling on arrows.
    if (
      event.code === 'ArrowLeft' || event.code === 'ArrowRight' ||
      event.code === 'ArrowUp' || event.code === 'ArrowDown' ||
      event.code === 'Space'
    ) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
    pressed.clear();
  });
}

export function isHeld(code) {
  return held.has(code);
}

// True once for the frame the key went down, then gone.
export function wasPressed(code) {
  if (pressed.has(code)) {
    pressed.delete(code);
    return true;
  }
  return false;
}

// Any key at all, for "press any key" moments on the title screen.
export function anyPressed() {
  if (pressed.size > 0) {
    pressed.clear();
    return true;
  }
  return false;
}

export function endFrame() {
  pressed.clear();
}
