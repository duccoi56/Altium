// Phase 2 (v8.0): Subtle Web Audio & Haptic Feedback for iOS / Mobile & CAD Lab

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume?.().catch(() => {});
  }
  return audioCtx;
}

export function triggerHaptic(type = 'light') {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  const patterns = {
    light: 10,
    medium: 20,
    snap: [12],
    success: [18, 40, 28],
    error: [35, 35, 35]
  };
  try {
    return navigator.vibrate(patterns[type] ?? 10);
  } catch {
    return false;
  }
}

export function playFeedback(type = 'tap', enabled = true) {
  triggerHaptic(type === 'tap' ? 'light' : type);
  if (!enabled) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;

  const now = ctx.currentTime;
  const specs = {
    tap:     [{ freq: 520, dur: 0.04, gain: 0.04, wave: 'sine', delay: 0 }],
    snap:    [{ freq: 760, dur: 0.05, gain: 0.05, wave: 'triangle', delay: 0 }],
    success: [
      { freq: 587.33, dur: 0.08, gain: 0.06, wave: 'sine', delay: 0 },
      { freq: 880.0,  dur: 0.13, gain: 0.06, wave: 'sine', delay: 0.08 }
    ],
    error:   [
      { freq: 240, dur: 0.09, gain: 0.06, wave: 'sawtooth', delay: 0 },
      { freq: 185, dur: 0.12, gain: 0.05, wave: 'sawtooth', delay: 0.09 }
    ]
  };

  const notes = specs[type] || specs.tap;
  try {
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = n.wave;
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      g.gain.setValueAtTime(0.0001, now + n.delay);
      g.gain.exponentialRampToValueAtTime(n.gain, now + n.delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.01);
    }
    return true;
  } catch {
    return false;
  }
}
