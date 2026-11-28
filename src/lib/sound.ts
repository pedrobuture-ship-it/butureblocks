import { useSettings } from "@/store/settings";

let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain = 0.04, force = false): void {
  if (!force && !useSettings.getState().sound) return;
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

/** Sons discretos e agradáveis (ondas suaves): sucesso sobe, erro desce, conquista faz um arpejo. */
export const sound = {
  click: () => tone(1400, 0, 0.05, "sine", 0.03),
  granted: () => {
    tone(784, 0, 0.12, "sine", 0.06);
    tone(1175, 0.1, 0.22, "sine", 0.06);
  },
  denied: () => {
    tone(330, 0, 0.14, "triangle", 0.06);
    tone(247, 0.12, 0.26, "triangle", 0.06);
  },
  level: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.2, "sine", 0.06));
  },
  /** Prévia: toca os dois sons principais, mesmo que a opção ainda esteja desligada na hora do clique. */
  preview: () => {
    tone(784, 0, 0.12, "sine", 0.06, true);
    tone(1175, 0.1, 0.22, "sine", 0.06, true);
  },
};
