let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.06,
  endFreq?: number,
  delay = 0,
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMineSound(isRare: boolean) {
  if (isRare) {
    playTone(587.33, 0.08, 'triangle', 0.09);
    playTone(880, 0.14, 'triangle', 0.09, 1046.5, 0.06);
  } else {
    playTone(260, 0.06, 'square', 0.05, 160);
    playTone(390, 0.07, 'square', 0.04, 520, 0.04);
  }
}

export function playBoomSound() {
  playTone(130, 0.28, 'sawtooth', 0.09, 42);
  playTone(95, 0.24, 'square', 0.06, 38, 0.03);
}

export function playPlaceSound() {
  playTone(240, 0.05, 'triangle', 0.06, 360);
}

export function playBreakSound() {
  playTone(210, 0.06, 'square', 0.04, 110);
}

export function playCraftSuccessSound() {
  playTone(523.25, 0.09, 'triangle', 0.08);
  playTone(659.25, 0.09, 'triangle', 0.08, undefined, 0.08);
  playTone(783.99, 0.18, 'triangle', 0.09, undefined, 0.16);
}

export function playErrorSound() {
  playTone(220, 0.1, 'square', 0.05, 150);
  playTone(170, 0.14, 'square', 0.05, 120, 0.09);
}

export function playDispenserSound() {
  playTone(165, 0.06, 'square', 0.07, 90);
  playTone(340, 0.12, 'triangle', 0.08, 680, 0.05);
}

export function playFortuneRevealSound(luck: '大吉' | '中吉' | '小吉' | '吉') {
  if (luck === '大吉') {
    playTone(523.25, 0.1, 'triangle', 0.09);
    playTone(659.25, 0.1, 'triangle', 0.09, undefined, 0.09);
    playTone(783.99, 0.1, 'triangle', 0.09, undefined, 0.18);
    playTone(1046.5, 0.24, 'triangle', 0.1, undefined, 0.27);
  } else if (luck === '中吉') {
    playTone(523.25, 0.1, 'triangle', 0.08);
    playTone(659.25, 0.18, 'triangle', 0.09, undefined, 0.09);
  } else if (luck === '小吉') {
    playTone(440, 0.09, 'triangle', 0.07);
    playTone(587.33, 0.16, 'triangle', 0.07, undefined, 0.08);
  } else {
    playTone(392, 0.16, 'triangle', 0.07, 440);
  }
}

export function playTangyuanPopSound() {
  playTone(460, 0.08, 'sine', 0.08, 720);
}

export function playTempleBellSound() {
  playTone(196, 1.3, 'sine', 0.14);
  playTone(392, 0.9, 'triangle', 0.06, undefined, 0.01);
  playTone(587.33, 0.65, 'sine', 0.035, undefined, 0.015);
}
