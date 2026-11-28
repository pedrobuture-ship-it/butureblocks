import { invoke } from "@tauri-apps/api/core";
import { useSettings, type KeyStyle } from "@/store/settings";

/** Uma nota: frequência, começo e duração em segundos, forma de onda e ganho. */
export interface Note {
  f: number;
  at: number;
  dur: number;
  type: "sine" | "triangle";
  g: number;
}

/** Escala pentatônica de Ré maior (Ré Mi Fá# Lá Si): qualquer sequência soa bem, nunca "errada". */
const PENTA = [587.33, 659.25, 739.99, 880, 987.77, 1174.66];
const n = (f: number, at: number, dur: number, g = 1, type: Note["type"] = "sine"): Note => ({ f, at, dur, type, g });

/**
 * Sons relaxantes: ondas senoidais com um toque de harmônico (timbre de marimba/sino), queda suave e um eco curto.
 * Os de interface (clicar, trocar de aba, abrir) são bem mais baixos que os de resultado (compilou, errou).
 */
export const SOUNDS = {
  // resultado
  granted: [n(784, 0, 0.12), n(1175, 0.1, 0.22)],
  denied: [n(330, 0, 0.14, 1, "triangle"), n(247, 0.12, 0.26, 1, "triangle")],
  level: [523, 659, 784, 1047].map((f, i) => n(f, i * 0.09, 0.2)),
  save: [n(659, 0, 0.18, 0.5), n(880, 0.08, 0.2, 0.5), n(1175, 0.16, 0.3, 0.5)],
  // interface
  click: [n(880, 0, 0.09, 0.3)],
  tab0: [n(PENTA[0] as number, 0, 0.22, 0.45)],
  tab1: [n(PENTA[1] as number, 0, 0.22, 0.45)],
  tab2: [n(PENTA[2] as number, 0, 0.22, 0.45)],
  tab3: [n(PENTA[3] as number, 0, 0.22, 0.45)],
  newtab: [n(659, 0, 0.14, 0.4), n(988, 0.07, 0.22, 0.4)],
  closetab: [n(740, 0, 0.14, 0.35), n(587, 0.07, 0.2, 0.35)],
  open: [n(523, 0, 0.12, 0.3), n(659, 0.06, 0.16, 0.3)],
  close: [n(659, 0, 0.1, 0.28), n(523, 0.06, 0.16, 0.28)],
  on: [n(784, 0, 0.1, 0.35), n(1175, 0.06, 0.16, 0.35)],
  off: [n(1175, 0, 0.1, 0.3), n(784, 0.06, 0.16, 0.3)],
  select: [n(1047, 0, 0.08, 0.28)],
  pop: [n(440, 0, 0.1, 0.4)],
  step: [n(988, 0, 0.06, 0.3)],
  mode: [n(392, 0, 0.2, 0.4), n(587, 0.1, 0.22, 0.4), n(784, 0.2, 0.3, 0.4)],
} satisfies Record<string, Note[]>;

export type SoundName = keyof typeof SOUNDS;

const SR = 32000;
/** Pico do som com o volume no máximo (deixa folga para não estourar). */
const PEAK = 0.7;

/** Volume de 0 a 100 vira ganho com curva quadrática (o ouvido sente o volume em escala logarítmica). */
export const gainOf = (volume: number): number => {
  const v = Math.min(100, Math.max(0, volume)) / 100;
  return PEAK * v * v;
};

/** Gera as amostras (mono, -1 a 1) de uma lista de notas. */
export function synth(notes: Note[], volume: number): Float32Array {
  const end = Math.max(...notes.map((x) => x.at + x.dur)) + 0.3;
  const out = new Float32Array(Math.ceil(end * SR));
  const master = gainOf(volume);
  for (const nt of notes) {
    const i0 = Math.floor(nt.at * SR);
    const len = Math.floor(nt.dur * SR);
    for (let k = 0; k < len && i0 + k < out.length; k++) {
      const t = k / SR;
      const ph = 2 * Math.PI * nt.f * t;
      const base = nt.type === "sine" ? Math.sin(ph) + 0.18 * Math.sin(2 * ph) * Math.pow(0.05, t / nt.dur) : (2 / Math.PI) * Math.asin(Math.sin(ph));
      const wave = base / 1.18;
      // ataque curtinho (sem estalo) e queda exponencial até quase zero
      const env = Math.min(1, t / 0.006) * Math.pow(0.0001, t / nt.dur);
      out[i0 + k] = (out[i0 + k] ?? 0) + wave * env * nt.g * 0.5;
    }
  }
  // eco curto (duas repetições), para o som "respirar" em vez de cortar seco
  const dry = out.slice();
  for (const [delay, amp] of [
    [0.085, 0.28],
    [0.17, 0.14],
  ] as const) {
    const d = Math.floor(delay * SR);
    for (let i = d; i < out.length; i++) out[i] = (out[i] ?? 0) + (dry[i - d] ?? 0) * amp;
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, (out[i] ?? 0) * master * 2));
  return out;
}

/** WAV de 16 bits, mono. */
export function toWav(samples: Float32Array): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const v = new DataView(bytes.buffer);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  w(8, "WAVE");
  w(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, SR, true);
  v.setUint32(28, SR * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, "data");
  v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.round(s * 32767), true));
  return bytes;
}

const b64 = (b: Uint8Array): string => {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};

const isLinux = (): boolean => {
  try {
    return /Linux/i.test(navigator.userAgent) && !/Android/i.test(navigator.userAgent);
  } catch {
    return false;
  }
};

/* ───────────── teclado: sons de digitar ───────────── */

export type KeyKind = "key" | "space" | "enter" | "back";
export type { KeyStyle };
export const KEY_STYLES: KeyStyle[] = ["soft", "clicky", "wood"];
const KEY_VARIANTS = 5;

/** Que tipo de tecla é (ou `null`: atalhos com Ctrl, setas e teclas de função não fazem barulho). */
export function keyKind(e: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "isComposing">): KeyKind | null {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return null;
  if (e.key === " ") return "space";
  if (e.key === "Enter") return "enter";
  if (e.key === "Backspace" || e.key === "Delete") return "back";
  return e.key.length === 1 ? "key" : null;
}

/** Ruído repetível (para o mesmo som sair igual toda vez). */
function noise(seed: number): () => number {
  let x = (seed * 2654435761) >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return (x / 0xffffffff) * 2 - 1;
  };
}

interface Voicing {
  /** frequência do "corpo" da tecla, em Hz */
  f: number;
  /** quanto o corpo demora a sumir, em segundos */
  tau: number;
  /** quanto de "clique" de ruído, e seu brilho (0 a 1) */
  click: number;
  bright: number;
  /** duração total */
  dur: number;
  /** segundo harmônico (timbre) */
  h2: number;
  /** pequeno toque na soltura da tecla */
  release: number;
}

const PENTA_LOW = [293.66, 329.63, 369.99, 440, 493.88];

function voicing(style: KeyStyle, kind: KeyKind, variant: number): Voicing {
  const v = variant % KEY_VARIANTS;
  const k = kind === "space" ? 0.62 : kind === "enter" ? 0.74 : kind === "back" ? 1.18 : 1;
  const longer = kind === "space" ? 1.5 : kind === "enter" ? 1.25 : 1;
  if (style === "clicky") {
    return { f: (330 + v * 14) * k, tau: 0.018 * longer, click: 0.85, bright: 0.9, dur: 0.09 * longer, h2: 0.15, release: 0.35 };
  }
  if (style === "wood") {
    return { f: (PENTA_LOW[v] ?? 330) * k, tau: 0.07 * longer, click: 0.12, bright: 0.2, dur: 0.2 * longer, h2: 0.3, release: 0 };
  }
  // "soft": uma batida abafada, como teclado de membrana macio
  return { f: (190 + v * 12) * k, tau: 0.032 * longer, click: 0.4, bright: 0.25, dur: 0.12 * longer, h2: 0.22, release: 0 };
}

/** Um som de tecla (mono, pico normalizado em 1, sem eco). `variant` muda um pouco a altura e o ruído. */
export function renderKey(style: KeyStyle, kind: KeyKind, variant: number): Float32Array {
  const vo = voicing(style, kind, variant);
  const out = new Float32Array(Math.ceil((vo.dur + 0.06) * SR));
  const rnd = noise(variant * 7 + kind.length * 31 + style.length * 101);
  let lp = 0;
  // corte do passa-baixas do ruído: mais brilho = corte mais alto
  const a = 0.08 + vo.bright * 0.6;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.0015);
    const body = Math.sin(2 * Math.PI * vo.f * t) * Math.exp(-t / vo.tau) + vo.h2 * Math.sin(2 * Math.PI * vo.f * 2.4 * t) * Math.exp(-t / (vo.tau * 0.5));
    lp += a * (rnd() - lp);
    let v = attack * body + vo.click * lp * Math.exp(-t / 0.006);
    if (vo.release > 0 && t > 0.045) v += vo.release * 0.5 * lp * Math.exp(-(t - 0.045) / 0.005);
    out[i] = v;
  }
  const peak = out.reduce((m, x) => Math.max(m, Math.abs(x)), 1e-9);
  for (let i = 0; i < out.length; i++) out[i] = (out[i] ?? 0) / peak;
  return out;
}

/* ───────────── reprodução ───────────── */

let ctx: AudioContext | null = null;
let warned = false;
const lastAt = new Map<string, number>();
let tabStep = 0;
let lastKeyAt = 0;
let lastVariant = 0;

/** Para os testes: com `on`, não toca nada e só anota o que tocaria. */
export const dry = { on: false, log: [] as string[] };

/** Sons de interface (cliques, abas…) podem ser desligados à parte dos de resultado. */
const UI = new Set<SoundName>(["click", "tab0", "tab1", "tab2", "tab3", "newtab", "closetab", "open", "close", "on", "off", "select", "pop", "step", "mode"]);

/** Sons já entregues ao reprodutor (nativo no Linux, buffers do WebAudio no resto). */
const registered = new Set<string>();
const buffers = new Map<string, AudioBuffer>();

function pcmB64(samples: Float32Array): string {
  const bytes = new Uint8Array(samples.length * 2);
  const v = new DataView(bytes.buffer);
  samples.forEach((x, i) => v.setInt16(i * 2, Math.round(Math.max(-1, Math.min(1, x)) * 32767), true));
  return b64(bytes);
}

/** Entrega o som uma vez só: depois, tocar é só mandar o nome e o ganho (barato, serve para digitação). */
async function ensure(id: string, make: () => Float32Array): Promise<void> {
  if (registered.has(id)) return;
  registered.add(id);
  const samples = make();
  if (isLinux()) {
    await invoke("sfx_register", { id, pcmB64: pcmB64(samples) });
    return;
  }
  ctx ??= new AudioContext();
  const buf = ctx.createBuffer(1, samples.length, SR);
  buf.getChannelData(0).set(samples);
  buffers.set(id, buf);
}

async function trigger(id: string, gain: number): Promise<void> {
  if (isLinux()) {
    await invoke<string>("sfx_play", { id, gain });
    return;
  }
  const buf = buffers.get(id);
  if (!buf || !ctx) return;
  if (ctx.state === "suspended") await ctx.resume();
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(g).connect(ctx.destination);
  src.start();
}

function warnOnce(e: unknown): void {
  if (warned) return;
  warned = true;
  // avisa uma vez só; sem som não é motivo para atrapalhar o resto
  void import("@/store/app").then((m) => m.useApp.getState().toast(`${String(e).slice(0, 140)}`, "bad"));
}

async function play(name: SoundName, force: boolean): Promise<void> {
  const { sound: on, volume, uiSounds } = useSettings.getState();
  if ((!on && !force) || volume <= 0) return;
  if (!force && UI.has(name) && !uiSounds) return;
  // o mesmo som não repete antes de 60 ms (clique duplo, evento + atalho…)
  const now = Date.now();
  if (now - (lastAt.get(name) ?? 0) < 60) return;
  lastAt.set(name, now);
  if (dry.on) {
    dry.log.push(name);
    return;
  }
  try {
    // registrados com o volume no máximo; o volume do usuário entra como ganho (curva quadrática)
    await ensure(name, () => synth(SOUNDS[name], 100));
    await trigger(name, gainOf(volume) / gainOf(100));
  } catch (e) {
    warnOnce(e);
  }
}

/** Registra de antemão os sons de um estilo de teclado, para a primeira tecla já sair sem atraso. */
export async function prewarmKeys(style: KeyStyle): Promise<void> {
  if (dry.on) return;
  try {
    for (let v = 0; v < KEY_VARIANTS; v++) await ensure(`key:${style}:key:${v}`, () => renderKey(style, "key", v));
    for (const kind of ["space", "enter", "back"] as const) await ensure(`key:${style}:${kind}:0`, () => renderKey(style, kind, 0));
  } catch (e) {
    warnOnce(e);
  }
}

function key(kind: KeyKind, force = false): void {
  const { sound: on, volume, keySounds, keyStyle } = useSettings.getState();
  if ((!on || !keySounds || volume <= 0) && !force) return;
  const now = Date.now();
  if (now - lastKeyAt < 18) return; // teclas em rajada não viram uma buzina
  lastKeyAt = now;
  // varia a altura entre teclas seguidas (nunca repete a mesma duas vezes)
  const variant = kind === "key" ? (lastVariant = (lastVariant + 1 + Math.floor(Math.random() * (KEY_VARIANTS - 1))) % KEY_VARIANTS) : 0;
  const id = `key:${keyStyle}:${kind}:${variant}`;
  if (dry.on) {
    dry.log.push(id);
    return;
  }
  // teclas são ~35% mais baixas que os sons de resultado (aparecem muito mais vezes)
  const gain = (gainOf(volume) / gainOf(100)) * 0.65;
  void ensure(id, () => renderKey(keyStyle, kind, variant))
    .then(() => trigger(id, gain))
    .catch(warnOnce);
}

export const sound = {
  granted: () => void play("granted", false),
  denied: () => void play("denied", false),
  level: () => void play("level", false),
  save: () => void play("save", false),
  click: () => void play("click", false),
  /** Trocar de aba: notas da escala pentatônica em sequência, como sinos de vento. */
  tab: () => void play(`tab${tabStep++ % 4}` as SoundName, false),
  newTab: () => void play("newtab", false),
  closeTab: () => void play("closetab", false),
  open: () => void play("open", false),
  close: () => void play("close", false),
  toggle: (isOn: boolean) => void play(isOn ? "on" : "off", false),
  select: () => void play("select", false),
  pop: () => void play("pop", false),
  step: () => void play("step", false),
  mode: () => void play("mode", false),
  /** Uma tecla (chamada pelo ouvinte global de teclado). */
  key: (kind: KeyKind) => key(kind),
  /** Prévia do estilo de teclado: algumas teclas seguidas, mesmo com a opção desligada. */
  keyPreview: (style?: KeyStyle) => {
    const st = style ?? useSettings.getState().keyStyle;
    void prewarmKeys(st).then(() => {
      const kinds: KeyKind[] = ["key", "key", "key", "space", "key", "key", "enter"];
      kinds.forEach((k, i) =>
        setTimeout(() => {
          const prev = useSettings.getState().keyStyle;
          if (prev !== st) useSettings.setState({ keyStyle: st });
          key(k, true);
          lastKeyAt = 0;
          if (prev !== st) useSettings.setState({ keyStyle: prev });
        }, i * 140),
      );
    });
  },
  /** Prévia: toca mesmo com os efeitos desligados (usada ao ligar a opção e no botão "Ouvir"). */
  preview: () => void play("granted", true),
};
