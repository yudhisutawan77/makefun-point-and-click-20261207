// puzzle.js — the heart of the game: what happens when the player clicks
// a hotspot, with or without a memory held in hand. One chain, told as a
// story: watch to the Captain, shell to Lila, flower to Bram, oil to the
// lamp. Each correct trade lights one shard; the third shard plus oil wakes
// the lamp and wins the game.

import { giveItem, lampCanWake, remember, takeItem } from './state.js';
import { talkLine, wrongUseLine } from './dialogue.js';

/** Light one shard of the lamp and remember the kindness. */
function lightShard(state, memory) {
  state.shardsLit = Math.min(3, state.shardsLit + 1);
  remember(state, memory);
}

/**
 * If the lamp already has oil and the last shard just lit, it wakes now —
 * the win must not depend on which of the two the player did last.
 */
function maybeWakeLamp(state) {
  if (lampCanWake(state) && !state.flags.won) {
    state.flags.won = true;
    state.screen = 'win';
    return true;
  }
  return false;
}

/**
 * Use the held item on a hotspot. Returns the dialogue line to show and
 * whether the game was just won.
 */
export function useItemOn(state, itemId, hotspotId) {
  // The Captain lost his watch to the sea.
  if (hotspotId === 'captain' && itemId === 'watch') {
    if (state.flags.captainHelped) return talkLine(state, 'captain');
    takeItem(state, 'watch');
    giveItem(state, 'shell');
    state.flags.captainHelped = true;
    lightShard(state, 'You returned the Captain’s watch.');
    if (maybeWakeLamp(state)) {
      return {
        speaker: 'Captain Marlowe',
        text: '“My watch! It ticks again — and look, keeper, the lamp drinks the oil and wakes! THE LIGHT RETURNS!”',
      };
    }
    return {
      speaker: 'Captain Marlowe',
      text: '“My watch! It ticks again — my time is my own. Take this shell, keeper: it still remembers the tide.”',
    };
  }
  // Little Lila collects shells that sing.
  if (hotspotId === 'lila' && itemId === 'shell') {
    if (state.flags.lilaHelped) return talkLine(state, 'lila');
    takeItem(state, 'shell');
    giveItem(state, 'flask');
    state.flags.lilaHelped = true;
    lightShard(state, 'You gave Lila a singing shell.');
    if (maybeWakeLamp(state)) {
      return {
        speaker: 'Little Lila',
        text: '“It sings! And the lamp — look, keeper, the lamp is waking! THE LIGHT RETURNS!”',
      };
    }
    return {
      speaker: 'Little Lila',
      text: '“It sings! Oh, it sings the sea! Here — I found this oil flask by the stairs. The lamp will need it.”',
    };
  }
  // Old Bram misses his wife's violets.
  if (hotspotId === 'bram' && itemId === 'flower') {
    if (state.flags.bramHelped) return talkLine(state, 'bram');
    takeItem(state, 'flower');
    state.flags.bramHelped = true;
    lightShard(state, 'You gave Bram the pressed violet.');
    if (maybeWakeLamp(state)) {
      return {
        speaker: 'Old Bram',
        text: '“Violets… and the lamp wakes with them! Fifty years, boy — and the light is back. THE LIGHT RETURNS!”',
      };
    }
    return {
      speaker: 'Old Bram',
      text: '“Violets… her violets. Forty years, and I can smell them still. Thank you, boy. The lamp is nearly awake.”',
    };
  }
  // The sea chest opens only for the brass key.
  if (hotspotId === 'chest' && itemId === 'key') {
    if (state.flags.chestOpen) return talkLine(state, 'chest');
    takeItem(state, 'key');
    giveItem(state, 'flower');
    state.flags.chestOpen = true;
    return {
      speaker: 'Wira',
      text: 'The key turns. Inside the chest, wrapped in oilcloth: a pressed violet, kept safe for forty years.',
    };
  }
  // The lamp drinks the oil — but only wakes when all three shards burn.
  if (hotspotId === 'lamp' && itemId === 'flask') {
    if (state.flags.lampOiled) return talkLine(state, 'lamp');
    takeItem(state, 'flask');
    state.flags.lampOiled = true;
    if (state.shardsLit === 3) {
      state.flags.won = true;
      state.screen = 'win';
      return {
        speaker: 'Wira',
        text: 'The oil catches — and the three shards flare as one. THE LIGHT RETURNS over Cape Senja!',
      };
    }
    return {
      speaker: 'Wira',
      text: 'Oil in the lamp at last. But it will not burn until all three shards of light are back.',
    };
  }
  return wrongUseLine(state, itemId, hotspotId);
}

/** Click a hotspot with no item held: talk, look, or try the chest. */
export function activateHotspot(state, hotspotId) {
  state.moves += 1;
  if (state.selectedItem) {
    const itemId = state.selectedItem;
    state.selectedItem = null;
    state.dialogue = useItemOn(state, itemId, hotspotId);
    return state.dialogue;
  }
  state.dialogue = talkLine(state, hotspotId);
  return state.dialogue;
}

/** The game is won when the lamp is oiled and all three shards burn. */
export function checkWin(state) {
  return state.flags.won;
}

/** Which hotspot the keyboard focus should move to next. */
export function nextHotspot(state, direction) {
  const order = ['captain', 'bram', 'lila', 'chest', 'lamp'];
  const current = order.indexOf(state.focused ?? 'captain');
  const next = (current + direction + order.length) % order.length;
  state.focused = order[next];
  return state.focused;
}
