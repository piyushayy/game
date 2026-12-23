// Lightweight procedural Web Audio synthesizer — zero external audio assets.
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  freqEnd?: number
) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export type SfxType = 'click' | 'coin' | 'hire' | 'launch' | 'event' | 'crisis' | 'levelup' | 'bad' | 'fanfare';

export function playSfx(type: SfxType, enabled: boolean) {
  if (!enabled) return;
  try {
    switch (type) {
      case 'click':
        playTone(540, 0.055, 'triangle', 0.05, 0, 420);
        break;
      case 'coin':
        playTone(784, 0.12, 'sine', 0.065, 0);
        playTone(1046, 0.18, 'sine', 0.06, 0.07);
        break;
      case 'hire':
        playTone(440, 0.1, 'triangle', 0.07, 0);
        playTone(554, 0.12, 'triangle', 0.07, 0.08);
        playTone(659, 0.2, 'triangle', 0.075, 0.16);
        break;
      case 'launch':
        playTone(523, 0.14, 'triangle', 0.08, 0);
        playTone(659, 0.14, 'triangle', 0.08, 0.09);
        playTone(784, 0.14, 'triangle', 0.08, 0.18);
        playTone(1046, 0.35, 'sine', 0.09, 0.27);
        break;
      case 'event':
        playTone(440, 0.16, 'sine', 0.065, 0);
        playTone(587, 0.22, 'sine', 0.06, 0.1);
        break;
      case 'crisis':
        playTone(260, 0.18, 'sawtooth', 0.04, 0, 210);
        playTone(196, 0.28, 'sawtooth', 0.045, 0.16, 165);
        break;
      case 'levelup':
        playTone(392, 0.12, 'triangle', 0.075, 0);
        playTone(523, 0.14, 'triangle', 0.075, 0.08);
        playTone(659, 0.16, 'triangle', 0.075, 0.16);
        playTone(784, 0.3, 'sine', 0.085, 0.25);
        break;
      case 'bad':
        playTone(290, 0.22, 'triangle', 0.07, 0, 170);
        break;
      case 'fanfare':
        [523, 659, 784, 1046, 1318].forEach((f, i) => {
          playTone(f, i === 4 ? 0.55 : 0.16, 'triangle', 0.085, i * 0.095);
        });
        break;
    }
  } catch {
    // Ignore autoplay errors silently
  }
}
