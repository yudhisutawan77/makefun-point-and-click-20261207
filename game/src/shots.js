// shots.js — the screenshot scenes behind ?shot=start|mid|end. Each one
// plays the real game forward through its own puzzle functions, from a
// fresh state, so every frame is a moment a player could actually reach:
// the opening, a mid-game trade, and the lamp lit again.

import { createGameState } from './state.js';
import { activateHotspot } from './puzzle.js';

/** Play one scripted trade: hold an item, then click its hotspot. */
function trade(state, itemId, hotspotId) {
  state.selectedItem = itemId;
  activateHotspot(state, hotspotId);
}

/**
 * Build the state for a named shot and return the screen to draw.
 * Any unknown name is the opening scene.
 */
export function stageShot(name) {
  const state = createGameState();
  state.screen = 'play';
  // Freeze the clock so every screenshot renders the same frame: the
  // ghosts hover at a fixed height and the stars do not twinkle mid-shot.
  state.time = 2.4;
  if (name === 'mid') {
    // Wira has returned the Captain's watch and opened the sea chest:
    // one shard burns, and Lila is waiting for her shell.
    trade(state, 'watch', 'captain');
    trade(state, 'key', 'chest');
    state.selectedItem = 'shell';
    state.dialogue = {
      speaker: 'Little Lila',
      text: '“I used to collect shells on the rocks below. Will you bring me one that still sings of the sea?”',
    };
    state.hovered = 'lila';
    return state;
  }
  if (name === 'end') {
    // The whole chain, played to the win: watch, chest, shell, flower, oil.
    trade(state, 'watch', 'captain');
    trade(state, 'key', 'chest');
    trade(state, 'shell', 'lila');
    trade(state, 'flower', 'bram');
    trade(state, 'flask', 'lamp');
    return state;
  }
  // start: the opening moment, lamp dark, two memories in the satchel.
  state.hovered = 'captain';
  return state;
}
