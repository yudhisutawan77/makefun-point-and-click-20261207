// input.js — mouse and keyboard, both first-class: the game is a point
// and click game, so the mouse leads, but Tab hops between hotspots, Enter
// activates, number keys hold memories, and R starts over. The cursor
// always says what will answer back: pointer over a hotspot, a "use" hand
// while a memory is held, default elsewhere.

import { HOTSPOTS } from './state.js';
import { activateHotspot, nextHotspot } from './puzzle.js';
import { hintLine } from './dialogue.js';
import { playClick, playSelect, unlockAudio } from './audio.js';

/** Which hotspot, if any, sits under scene point (x, y). */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot.id;
  }
  return null;
}

/** Which inventory slot, if any, sits under canvas point (x, y). */
export function inventorySlotAt(state, x, y) {
  if (y < 648 || y > 708) return null;
  let slotX = 130;
  for (let i = 0; i < state.inventory.length; i += 1) {
    if (x >= slotX && x <= slotX + 150) return state.inventory[i];
    slotX += 162;
  }
  return null;
}

/** Pick up or put down a memory from the satchel. */
function toggleItem(state, itemId) {
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    state.dialogue = { speaker: 'Wira', text: 'I put the memory away. The ghosts can wait a moment longer.' };
  } else {
    state.selectedItem = itemId;
    const names = { watch: 'pocket watch', key: 'brass key', shell: 'singing shell', flower: 'pressed flower', flask: 'oil flask' };
    state.dialogue = { speaker: 'Wira', text: `I hold the ${names[itemId] ?? itemId} in my hand. Now — who does it belong to?` };
  }
  playSelect();
}

/** Handle one canvas click in scene coordinates. */
export function handleClick(state, x, y, onShard, onWin) {
  unlockAudio();
  if (state.screen === 'title') {
    state.screen = 'play';
    state.startedAt = performance.now();
    playClick();
    return;
  }
  if (state.screen === 'win') return;
  const itemId = inventorySlotAt(state, x, y);
  if (itemId) {
    toggleItem(state, itemId);
    return;
  }
  const spotId = hotspotAt(x, y);
  if (spotId) {
    const before = state.shardsLit;
    activateHotspot(state, spotId);
    if (state.shardsLit > before) onShard();
    if (state.flags.won) onWin();
    else playClick();
  }
}

/** Handle one keypress. Returns true when the key did something. */
export function handleKey(state, event, onShard, onWin) {
  unlockAudio();
  const key = event.key;
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) {
    state.screen = 'play';
    state.startedAt = performance.now();
    playClick();
    return true;
  }
  if (key === 'r' || key === 'R') return 'restart';
  if (state.screen !== 'play') return false;
  if (key === 'Tab') {
    event.preventDefault();
    nextHotspot(state, event.shiftKey ? -1 : 1);
    const spot = HOTSPOTS.find((s) => s.id === state.focused);
    if (spot) state.hovered = spot.id;
    playClick();
    return true;
  }
  if (key === 'Enter' || key === ' ') {
    const spotId = state.focused ?? 'captain';
    const before = state.shardsLit;
    activateHotspot(state, spotId);
    if (state.shardsLit > before) onShard();
    if (state.flags.won) onWin();
    return true;
  }
  if (key === 'Escape') {
    state.selectedItem = null;
    state.focused = null;
    state.hovered = null;
    return true;
  }
  if (key === 'h' || key === 'H' || key === '?') {
    state.dialogue = hintLine(state);
    playClick();
    return true;
  }
  const digit = Number.parseInt(key, 10);
  if (digit >= 1 && digit <= state.inventory.length) {
    toggleItem(state, state.inventory[digit - 1]);
    return true;
  }
  return false;
}

/** The cursor label for the mouse position: what answers back. */
export function cursorFor(state, x, y) {
  if (state.screen !== 'play') return 'pointer';
  if (inventorySlotAt(state, x, y)) return 'pointer';
  const spotId = hotspotAt(x, y);
  if (!spotId) return 'default';
  if (state.selectedItem) return 'copy';
  return 'pointer';
}
