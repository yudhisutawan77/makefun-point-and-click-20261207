// dialogue.js — every line the ghosts and the keeper say. The ghosts
// remember: once you help one, their words change for the rest of the game,
// and Wira's own thoughts track what is still missing.

import { hasItem } from './state.js';

/** What a ghost says when you simply click them, before any item is used. */
export function talkLine(state, id) {
  if (id === 'captain') {
    if (state.flags.captainHelped) {
      const cross = crossTalkLine(state, 'captain');
      if (cross && (state.flags.lilaHelped || state.flags.bramHelped)) return cross;
      return {
        speaker: 'Captain Marlowe',
        text: 'You gave me back my time. The sea is quiet now — go on, keeper. The light remembers you.',
      };
    }
    return {
      speaker: 'Captain Marlowe',
      text: '“The sea took my watch, and my watch took my time. I cannot rest while the hours are lost.”',
    };
  }
  if (id === 'lila') {
    if (state.flags.lilaHelped) {
      return {
        speaker: 'Little Lila',
        text: '“The shell sings when I hold it! Listen — it hums the tide. Thank you, keeper. I can sleep now.”',
      };
    }
    return {
      speaker: 'Little Lila',
      text: '“I used to collect shells on the rocks below. Will you bring me one that still sings of the sea?”',
    };
  }
  if (id === 'bram') {
    if (state.flags.bramHelped) {
      return {
        speaker: 'Old Bram',
        text: '“Violets. My wife pressed them between the logbook pages, forty years ago. The lamp is almost awake.”',
      };
    }
    return {
      speaker: 'Old Bram',
      text: '“I kept this lamp for fifty years, boy. My wife’s violets grew by the door — I miss their colour most.”',
    };
  }
  if (id === 'chest') {
    if (state.flags.chestOpen) {
      return { speaker: 'Wira', text: 'The chest stands open. Inside, a pressed violet — Bram’s wife kept it safe all these years.' };
    }
    return { speaker: 'Wira', text: 'A sea chest, locked tight. The brass key in my satchel should fit — salt has not eaten it yet.' };
  }
  if (id === 'lamp') {
    if (state.flags.won) {
      return { speaker: 'Wira', text: 'The Great Lamp burns again. Cape Senja is safe until dawn — and the ghosts are finally at rest.' };
    }
    const left = 3 - state.shardsLit;
    if (state.flags.lampOiled) {
      return { speaker: 'Wira', text: `The lamp has oil now. ${left} shard${left === 1 ? '' : 's'} of light still missing — the ghosts hold them.` };
    }
    return { speaker: 'Wira', text: `The Great Lamp is cold and dark. ${left} shard${left === 1 ? '' : 's'} of its light are missing — and its oil flask is dry.` };
  }
  return { speaker: 'Wira', text: '...' };
}

/** The line shown when an item is used on the wrong person or thing. */
export function wrongUseLine(state, itemId, hotspotId) {
  const names = { captain: 'Captain Marlowe', lila: 'Little Lila', bram: 'Old Bram', chest: 'the sea chest', lamp: 'the Great Lamp' };
  if (hotspotId === 'chest' && itemId !== 'key') {
    return { speaker: 'Wira', text: 'That will not open the chest. Only the brass key fits this lock.' };
  }
  if (hotspotId === 'lamp' && itemId !== 'flask') {
    return { speaker: 'Wira', text: 'The lamp does not want that. It wants oil — and the light of three answered ghosts.' };
  }
  return { speaker: 'Wira', text: `“No — ${names[hotspotId] ?? 'that'} does not need this. The right memory belongs to the right ghost.”` };
}

/** Wira's hint about what is still missing, for the player who is stuck. */
export function hintLine(state) {
  if (!state.flags.captainHelped && hasItem(state, 'watch')) {
    return { speaker: 'Wira', text: 'The Captain lost his watch to the sea. I carry a pocket watch — perhaps it is his.' };
  }
  if (!state.flags.chestOpen && hasItem(state, 'key')) {
    return { speaker: 'Wira', text: 'The sea chest is locked, and I hold its brass key. Something inside may be worth keeping.' };
  }
  if (state.flags.captainHelped && !state.flags.lilaHelped && hasItem(state, 'shell')) {
    return { speaker: 'Wira', text: 'Lila wants a shell that still sings. The Captain gave me one — it hums in my pocket.' };
  }
  if (!state.flags.bramHelped && hasItem(state, 'flower')) {
    return { speaker: 'Wira', text: 'Old Bram misses his wife’s violets. I found a pressed flower in the chest — it is his, surely.' };
  }
  if (state.shardsLit === 3 && !state.flags.lampOiled && hasItem(state, 'flask')) {
    return { speaker: 'Wira', text: 'All three shards burn — but the lamp is dry. The oil flask Lila gave me belongs in the lamp.' };
  }
  return { speaker: 'Wira', text: 'Talk to the ghosts. Each one misses something I carry.' };
}

/** Cross-talk: a ghost who is already at rest mentions the others by name,
// so the room feels like one story instead of three separate errands. */
export function crossTalkLine(state, id) {
  const rested = [];
  if (state.flags.captainHelped) rested.push('the Captain');
  if (state.flags.lilaHelped) rested.push('little Lila');
  if (state.flags.bramHelped) rested.push('Old Bram');
  if (rested.length === 0) return null;
  const names = { captain: 'Captain Marlowe', lila: 'Little Lila', bram: 'Old Bram' };
  return {
    speaker: names[id] ?? 'Wira',
    text: `“${rested.join(' and ')} ${rested.length === 1 ? 'rests' : 'rest'} easier now. The lamp feels it — so do I.”`,
  };
}
