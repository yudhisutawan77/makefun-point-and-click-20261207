// state.js — the single source of truth for "The Last Light of Cape Senja".
// Everything the scene draws, the dialogue says and the puzzles check reads
// from here, so a screenshot can rebuild any moment of the game by setting
// this state and drawing once.

export const VIEW = { width: 1280, height: 720 };

// The three ghosts, the chest and the lamp are the game's hotspots. Each one
// carries its own rectangle in scene coordinates, a short label for the
// hover tooltip, and the verb the cursor shows when nothing is selected.
export const HOTSPOTS = [
  { id: 'captain', name: 'Captain Marlowe', verb: 'Talk', x: 150, y: 210, w: 170, h: 210 },
  { id: 'bram', name: 'Old Bram', verb: 'Talk', x: 960, y: 210, w: 170, h: 210 },
  { id: 'lila', name: 'Little Lila', verb: 'Talk', x: 800, y: 380, w: 130, h: 170 },
  { id: 'chest', name: 'Sea Chest', verb: 'Open', x: 1060, y: 462, w: 150, h: 88 },
  { id: 'lamp', name: 'The Great Lamp', verb: 'Look', x: 560, y: 90, w: 160, h: 190 },
];

// Every object the player can carry. `gives` names the item the puzzle hands
// back when this one is used correctly, so the chain reads like a story:
// watch -> shell -> flask, and key -> flower.
export const ITEMS = {
  watch: { name: 'Pocket Watch', hint: 'It still ticks — his time, not yours.' },
  key: { name: 'Brass Key', hint: 'Heavy, salt-stained, warm to the touch.' },
  shell: { name: 'Singing Shell', hint: 'Hold it close: it hums the sea’s song.' },
  flower: { name: 'Pressed Flower', hint: 'A violet, flat as a kept promise.' },
  flask: { name: 'Lamp Oil Flask', hint: 'Full to the brim. The lamp is thirsty.' },
};

/** A fresh game: the lamp dark, two memories in the keeper's pockets. */
export function createGameState() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    shardsLit: 0,
    inventory: ['watch', 'key'],
    selectedItem: null,
    dialogue: {
      speaker: 'Wira',
      text: 'The lamp is dark, and dawn is coming. Three ghosts hold its light — and I hold only their memories.',
    },
    flags: {
      captainHelped: false,
      lilaHelped: false,
      bramHelped: false,
      chestOpen: false,
      lampOiled: false,
      won: false,
    },
    // What each ghost remembers, so their words change after you help them.
    memories: [],
    hovered: null,
    focused: null,
    time: 0,
    startedAt: 0,
    moves: 0,
  };
}

/** The lamp can only wake once all three ghosts have been answered. */
export function shardsNeeded(state) {
  return 3 - state.shardsLit;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
}

/** Record something a ghost will remember, shown again in their later lines. */
export function remember(state, line) {
  state.memories.push(line);
}

/** A one-line progress report, for the HUD and for Wira's hints. */
export function shardLabel(state) {
  if (state.shardsLit === 3) return 'All three shards burn';
  if (state.shardsLit === 0) return 'No shard burns yet';
  return `${state.shardsLit} of 3 shards burn`;
}

/** The lamp wakes only when it has oil and every shard burns. */
export function lampCanWake(state) {
  return state.flags.lampOiled && state.shardsLit === 3;
}
