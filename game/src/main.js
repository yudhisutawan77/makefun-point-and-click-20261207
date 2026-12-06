// main.js — boots the game: sizes the canvas to the painted scene, runs
// the frame loop, and wires mouse and keyboard into input.js. With
// ?shot=start|mid|end in the address bar it stages that screenshot scene
// instead of starting fresh, so the screenshots are real renders of the
// game's own code.

import { VIEW, createGameState } from './state.js';
import { drawScene } from './scene.js';
import { cursorFor, handleClick, handleKey, hotspotAt } from './input.js';
import { playShard, playWin, toggleMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let state = shotName ? stageShot(shotName) : createGameState();

/** Fit the 1280x720 scene into the window, keeping its proportions. */
function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

/** Canvas point -> scene point, honouring the fitted size. */
function toScene(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  if (state.screen !== 'play') return;
  const point = toScene(event);
  state.hovered = hotspotAt(point.x, point.y);
  canvas.style.cursor = cursorFor(state, point.x, point.y);
});

canvas.addEventListener('click', (event) => {
  const point = toScene(event);
  const before = state.dialogue.text;
  handleClick(state, point.x, point.y, () => playShard(), () => playWin());
  announce(state, before);
});

// Right-click puts a held memory back in the satchel, no menu involved.
canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (state.selectedItem) {
    state.selectedItem = null;
    state.dialogue = { speaker: 'Wira', text: 'I put the memory away. The ghosts can wait a moment longer.' };
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMuted();
    state.dialogue = { speaker: 'Wira', text: muted ? 'The room falls silent.' : 'A soft chime returns to the room.' };
    return;
  }
  const before = state.dialogue.text;
  const result = handleKey(state, event, () => playShard(), () => playWin());
  if (result === 'restart') {
    state = createGameState();
    state.screen = 'play';
    state.dialogue = { speaker: 'Wira', text: 'The lamp is dark, and dawn is coming. Three ghosts hold its light — and I hold only their memories.' };
  }
  announce(state, before);
});

/** Keep the screen-reader status line in step with the dialogue. */
function announce(next, before) {
  if (next.dialogue.text !== before) {
    status.textContent = `${next.dialogue.speaker}: ${next.dialogue.text}`;
  }
}

/** The frame loop: advance the clock and repaint the room. */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
