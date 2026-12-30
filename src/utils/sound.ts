/**
 * Original subtle UI sound synthesizer via Web Audio API.
 * Zero external audio files required; respects user mute preference gracefully.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  gainPeak: number,
  delaySec = 0,
  type: OscillatorType = 'sine'
) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Audio playback silently ignored when browser blocks autoplay
  }
}

/** Soft ascending wooden pop for outgoing chat messages */
export function playMessageSentSound(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 0.11, 0.06, 0, 'sine');
  playTone(700, 0.12, 0.04, 0.045, 'triangle');
}

/** Gentle warm chime for incoming chat messages */
export function playMessageReceivedSound(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0.18, 0.055, 0, 'sine'); // D5
  playTone(880, 0.24, 0.045, 0.09, 'sine'); // A5
}

/** Tasteful harmonic chord when a mutual match occurs */
export function playMatchSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.28, 0.05, 0, 'sine'); // C5
  playTone(659.25, 0.3, 0.045, 0.07, 'sine'); // E5
  playTone(783.99, 0.42, 0.05, 0.14, 'triangle'); // G5
}
