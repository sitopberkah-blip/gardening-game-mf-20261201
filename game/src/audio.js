// Garden sounds, synthesised with WebAudio: no audio files, nothing to download.
// A soft plip for planting, a splash for watering, a bright chime for harvest,
// coins for a sale, and a short lullaby when the day ends.
let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Create the audio context on the first player gesture (browsers require one). */
export function unlockAudio() {
  if (context) {
    if (context.state === 'suspended') void context.resume();
    return;
  }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) context = new AudioContextClass();
  } catch {
    context = null;
  }
}

function tone(freq, at, dur, type, gain) {
  if (!context || muted) return;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, context.currentTime + at);
  amp.gain.setValueAtTime(0.0001, context.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(gain, context.currentTime + at + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + at + dur);
  osc.connect(amp).connect(context.destination);
  osc.start(context.currentTime + at);
  osc.stop(context.currentTime + at + dur + 0.05);
}

export function playPlant() {
  tone(520, 0, 0.12, 'sine', 0.12);
  tone(780, 0.07, 0.14, 'sine', 0.1);
}

export function playWater() {
  tone(300, 0, 0.1, 'triangle', 0.08);
  tone(240, 0.08, 0.12, 'triangle', 0.08);
  tone(190, 0.16, 0.16, 'triangle', 0.07);
}

export function playHarvest() {
  tone(660, 0, 0.12, 'sine', 0.12);
  tone(880, 0.08, 0.12, 'sine', 0.12);
  tone(1320, 0.16, 0.2, 'sine', 0.1);
}

export function playCoin() {
  tone(988, 0, 0.09, 'square', 0.05);
  tone(1319, 0.08, 0.16, 'square', 0.05);
}

export function playError() {
  tone(160, 0, 0.18, 'sawtooth', 0.06);
}

export function playSleep() {
  const notes = [523, 392, 330, 262];
  notes.forEach((freq, i) => tone(freq, i * 0.16, 0.3, 'sine', 0.09));
}

export function playRefill() {
  tone(440, 0, 0.1, 'sine', 0.09);
  tone(587, 0.09, 0.1, 'sine', 0.09);
  tone(740, 0.18, 0.16, 'sine', 0.09);
}
