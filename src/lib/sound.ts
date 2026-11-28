import { useSettings } from "@/store/settings";

let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain = 0.04): void {
  if (!useSettings.getState().sound) return;
  try {
    ctx ??= new AudioContext();
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    /* sem áudio */
  }
}

export const sound = {
  click: () => tone(1200, 0, 0.04, "square", 0.02),
  granted: () => {
    tone(660, 0, 0.09, "square");
    tone(880, 0.09, 0.09, "square");
    tone(1320, 0.18, 0.16, "square");
  },
  denied: () => {
    tone(180, 0, 0.18, "sawtooth", 0.05);
    tone(120, 0.18, 0.28, "sawtooth", 0.05);
  },
  level: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.14, "triangle", 0.05));
  },
};
