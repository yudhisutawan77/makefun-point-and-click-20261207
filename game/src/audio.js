// audio.js — tiny WebAudio synth, no sound files at all. A soft chime for
// a click, a rising shimmer when a shard lights, and a warm chord when the
// lamp wakes. Silent until the player's first gesture (browsers demand it),
// and M toggles it off entirely.

let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

/** Call from the first click or keypress so the browser unlocks sound. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

/** One gentle sine note, fading out on its own. */
function note(freq, delay, length, volume) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const start = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length + 0.05);
  } catch {
    // Sound is garnish; a game that cannot beep still plays.
  }
}

export function playClick() {
  note(660, 0, 0.12, 0.08);
}

export function playSelect() {
  note(520, 0, 0.1, 0.07);
  note(780, 0.05, 0.12, 0.06);
}

export function playShard() {
  note(523, 0, 0.35, 0.1);
  note(659, 0.08, 0.35, 0.1);
  note(784, 0.16, 0.5, 0.1);
}

export function playWin() {
  const chord = [392, 494, 587, 784];
  chord.forEach((freq, i) => note(freq, i * 0.1, 1.4, 0.09));
  note(1046, 0.5, 1.6, 0.07);
}
