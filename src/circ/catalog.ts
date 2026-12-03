// O catálogo de componentes da bancada (Circuitos, Eletrônica 1 e 2): pinos na grade, propriedades e modelos prontos.
import type { P } from "./sim/engine";

export type L2 = [string, string];
export type PropVal = number | string | boolean;

export interface PropDef {
  key: string;
  label: L2;
  kind: "num" | "text" | "choice" | "bool";
  unit?: string;
  options?: { v: string; label: L2 }[];
  /** só aparece quando outra propriedade tem este valor */
  when?: [string, string];
}
export interface Pin {
  name: string;
  x: number;
  y: number;
}
export type Group = "basic" | "source" | "diode" | "bjt" | "fet" | "amp" | "ic" | "inst";

export interface PartDef {
  type: string;
  group: Group;
  name: L2;
  /** prefixo da referência (R1, C2, Q3…) */
  ref: string;
  pins: Pin[];
  props: PropDef[];
  def: Record<string, PropVal>;
  /** caixa em unidades de grade (para seleção e desenho) */
  w: number;
  h: number;
  /** unidade do valor principal */
  unit?: string;
}

const two: Pin[] = [
  { name: "a", x: 0, y: 0 },
  { name: "b", x: 4, y: 0 },
];
const val = (unit: string, label: L2 = ["Valor", "Value"]): PropDef => ({ key: "value", label, kind: "num", unit });

/* ───────── modelos prontos ───────── */

export interface Preset {
  id: string;
  label: string;
  p: P;
}

export const DIODE_PRESETS: Preset[] = [
  { id: "ideal", label: "Ideal (0 V)", p: { model: "pwl", vf: 0 } },
  { id: "const07", label: "Queda constante 0,7 V", p: { model: "pwl", vf: 0.7 } },
  { id: "custom", label: "Queda constante (V_γ)", p: { model: "pwl", vf: 0.7 } },
  { id: "1N4148", label: "1N4148", p: { model: "exp", is: 2.52e-9, n: 1.752, rs: 0.568, cj: 4e-12 } },
  { id: "1N4007", label: "1N4007", p: { model: "exp", is: 76.9e-9, n: 1.45, rs: 0.0342, cj: 39.8e-12 } },
  { id: "1N5819", label: "1N5819 (Schottky)", p: { model: "exp", is: 31.7e-6, n: 1.373, rs: 0.04, cj: 110e-12 } },
];
export const LED_COLORS: { id: string; label: L2; vf: number }[] = [
  { id: "red", label: ["Vermelho", "Red"], vf: 1.8 },
  { id: "yellow", label: ["Amarelo", "Yellow"], vf: 2.0 },
  { id: "green", label: ["Verde", "Green"], vf: 2.1 },
  { id: "blue", label: ["Azul", "Blue"], vf: 3.0 },
  { id: "white", label: ["Branco", "White"], vf: 3.2 },
];
export const BJT_PRESETS: Preset[] = [
  { id: "2N2222", label: "2N2222", p: { is: 14.34e-15, bf: 255.9, br: 6.092, va: 74.03, cpi: 22e-12, cmu: 7.3e-12 } },
  { id: "2N3904", label: "2N3904", p: { is: 6.734e-15, bf: 416.4, br: 0.7371, va: 74.03, cpi: 4.5e-12, cmu: 3.6e-12 } },
  { id: "BC548", label: "BC548", p: { is: 7.05e-15, bf: 375, br: 1.2, va: 62, cpi: 11e-12, cmu: 4.5e-12 } },
  { id: "2N3906", label: "2N3906 (PNP)", p: { is: 1.41e-15, bf: 180, br: 4, va: 18.7, cpi: 8e-12, cmu: 9.7e-12 } },
  { id: "BC558", label: "BC558 (PNP)", p: { is: 1.5e-15, bf: 250, br: 4, va: 52, cpi: 12e-12, cmu: 5e-12 } },
];
export const MOS_PRESETS: Preset[] = [
  { id: "2N7000", label: "2N7000", p: { vt: 2.1, k: 0.15, lambda: 0.01, cgs: 20e-12, cgd: 5e-12 } },
  { id: "IRF540", label: "IRF540", p: { vt: 3.5, k: 10, lambda: 0.01, cgs: 1.5e-9, cgd: 0.2e-9 } },
  { id: "BS250", label: "BS250 (P)", p: { vt: 3.5, k: 0.1, lambda: 0.01, cgs: 30e-12, cgd: 8e-12 } },
  { id: "generic", label: "Genérico", p: { vt: 1, k: 2e-3, lambda: 0 } },
];
export const JFET_PRESETS: Preset[] = [
  { id: "J201", label: "J201", p: { idss: 0.7e-3, vp: -0.9, lambda: 0.01, cgs: 4e-12, cgd: 2e-12 } },
  { id: "2N5457", label: "2N5457", p: { idss: 3e-3, vp: -2, lambda: 0.01, cgs: 4e-12, cgd: 2e-12 } },
  { id: "generic", label: "Genérico", p: { idss: 5e-3, vp: -2, lambda: 0 } },
];
export const OPAMP_PRESETS: Preset[] = [
  { id: "ideal", label: "Ideal", p: {} },
  { id: "741", label: "741", p: { a0: 2e5, gbw: 1e6, rout: 75, vhi: 13, vlo: -13 } },
  { id: "TL072", label: "TL072", p: { a0: 2e5, gbw: 3e6, rout: 100, vhi: 13.5, vlo: -13.5 } },
  { id: "LM358", label: "LM358 (5 V)", p: { a0: 1e5, gbw: 1e6, rout: 50, vhi: 3.5, vlo: 0.05 } },
];
export const presetsOf = (type: string): Preset[] =>
  type === "D" || type === "Z" || type === "SD" ? DIODE_PRESETS : type === "Q" || type === "QP" ? BJT_PRESETS.filter((p) => (type === "QP") === /PNP/.test(p.label)) : type === "M" || type === "MP" ? MOS_PRESETS.filter((p) => (type === "MP") === /\(P\)/.test(p.label) || (type === "M" && p.id === "generic")) : type === "J" || type === "JP" ? JFET_PRESETS : type === "OA" ? OPAMP_PRESETS : [];

const opt = (p: Preset[]): { v: string; label: L2 }[] => p.map((x) => ({ v: x.id, label: [x.label, x.label] }));
const modelProp = (key: string, label: L2, presets: Preset[], extra: { v: string; label: L2 }[] = []): PropDef => ({ key, label, kind: "choice", options: [...extra, ...opt(presets)] });

export const WAVES = [
  { v: "sin", label: ["Senoidal", "Sine"] as L2 },
  { v: "square", label: ["Quadrada", "Square"] as L2 },
  { v: "tri", label: ["Triangular", "Triangle"] as L2 },
  { v: "pulse", label: ["Pulso", "Pulse"] as L2 },
];

const tr3: Pin[] = [
  { name: "b", x: 0, y: 2 },
  { name: "c", x: 2, y: 0 },
  { name: "e", x: 2, y: 4 },
];
const fet3: Pin[] = [
  { name: "g", x: 0, y: 2 },
  { name: "d", x: 2, y: 0 },
  { name: "s", x: 2, y: 4 },
];

const diodeProps = (extra: PropDef[] = []): PropDef[] => [modelProp("model", ["Modelo", "Model"], DIODE_PRESETS), { key: "vf", label: ["V_γ", "V_γ"], kind: "num", unit: "V", when: ["model", "custom"] }, ...extra];
const bjtProps: PropDef[] = [
  modelProp("model", ["Modelo", "Model"], [], [{ v: "simple", label: ["Simples (β, V_BE)", "Simple (β, V_BE)"] }]),
  { key: "beta", label: ["β", "β"], kind: "num", when: ["model", "simple"] },
  { key: "vbe", label: ["V_BE", "V_BE"], kind: "num", unit: "V", when: ["model", "simple"] },
  { key: "vcesat", label: ["V_CE(sat)", "V_CE(sat)"], kind: "num", unit: "V", when: ["model", "simple"] },
];

export const CATALOG: PartDef[] = [
  { type: "R", group: "basic", name: ["Resistor", "Resistor"], ref: "R", pins: two, props: [val("Ω", ["Resistência", "Resistance"])], def: { value: 1000 }, w: 4, h: 1, unit: "Ω" },
  {
    type: "POT",
    group: "basic",
    name: ["Potenciômetro", "Potentiometer"],
    ref: "RV",
    pins: [...two, { name: "w", x: 2, y: -2 }],
    props: [val("Ω", ["Resistência total", "Total resistance"]), { key: "pos", label: ["Posição (0 a 1)", "Position (0 to 1)"], kind: "num" }],
    def: { value: 10000, pos: 0.5 },
    w: 4,
    h: 3,
    unit: "Ω",
  },
  { type: "C", group: "basic", name: ["Capacitor", "Capacitor"], ref: "C", pins: two, props: [val("F", ["Capacitância", "Capacitance"]), { key: "ic", label: ["Tensão inicial", "Initial voltage"], kind: "num", unit: "V" }], def: { value: 1e-6 }, w: 4, h: 2, unit: "F" },
  { type: "CP", group: "basic", name: ["Capacitor polarizado", "Polarised capacitor"], ref: "C", pins: two, props: [val("F", ["Capacitância", "Capacitance"]), { key: "ic", label: ["Tensão inicial", "Initial voltage"], kind: "num", unit: "V" }], def: { value: 10e-6 }, w: 4, h: 2, unit: "F" },
  { type: "L", group: "basic", name: ["Indutor", "Inductor"], ref: "L", pins: two, props: [val("H", ["Indutância", "Inductance"]), { key: "ic", label: ["Corrente inicial", "Initial current"], kind: "num", unit: "A" }], def: { value: 1e-3 }, w: 4, h: 1, unit: "H" },
  {
    type: "T",
    group: "basic",
    name: ["Transformador", "Transformer"],
    ref: "T",
    pins: [
      { name: "p1", x: 0, y: 0 },
      { name: "p2", x: 0, y: 4 },
      { name: "s1", x: 4, y: 0 },
      { name: "s2", x: 4, y: 4 },
    ],
    props: [{ key: "value", label: ["Relação Np:Ns", "Ratio Np:Ns"], kind: "num" }],
    def: { value: 10 },
    w: 4,
    h: 4,
  },
  {
    type: "TC",
    group: "basic",
    name: ["Transformador com derivação central", "Centre-tapped transformer"],
    ref: "T",
    pins: [
      { name: "p1", x: 0, y: 0 },
      { name: "p2", x: 0, y: 4 },
      { name: "s1", x: 4, y: 0 },
      { name: "sc", x: 4, y: 2 },
      { name: "s2", x: 4, y: 4 },
    ],
    props: [{ key: "value", label: ["Relação Np:Ns (total)", "Ratio Np:Ns (total)"], kind: "num" }],
    def: { value: 5 },
    w: 4,
    h: 4,
  },
  { type: "SW", group: "basic", name: ["Chave", "Switch"], ref: "S", pins: two, props: [{ key: "closed", label: ["Fechada", "Closed"], kind: "bool" }], def: { closed: true }, w: 4, h: 1 },
  { type: "GND", group: "basic", name: ["Terra", "Ground"], ref: "GND", pins: [{ name: "g", x: 0, y: 0 }], props: [], def: {}, w: 1, h: 1 },
  { type: "LBL", group: "basic", name: ["Rótulo de nó", "Net label"], ref: "NET", pins: [{ name: "n", x: 0, y: 0 }], props: [{ key: "name", label: ["Nome", "Name"], kind: "text" }], def: { name: "a" }, w: 2, h: 1 },

  { type: "V", group: "source", name: ["Fonte de tensão DC", "DC voltage source"], ref: "V", pins: two, props: [val("V", ["Tensão", "Voltage"]), { key: "ac", label: ["Amplitude CA (análise AC)", "AC magnitude (AC analysis)"], kind: "num", unit: "V" }], def: { value: 12 }, w: 4, h: 2, unit: "V" },
  {
    type: "VG",
    group: "source",
    name: ["Gerador de funções", "Function generator"],
    ref: "V",
    pins: two,
    props: [
      { key: "wave", label: ["Forma de onda", "Waveform"], kind: "choice", options: WAVES },
      { key: "amp", label: ["Amplitude (pico)", "Amplitude (peak)"], kind: "num", unit: "V" },
      { key: "freq", label: ["Frequência", "Frequency"], kind: "num", unit: "Hz" },
      { key: "value", label: ["Nível DC", "DC offset"], kind: "num", unit: "V" },
      { key: "duty", label: ["Ciclo de trabalho", "Duty cycle"], kind: "num", when: ["wave", "pulse"] },
      { key: "phase", label: ["Fase", "Phase"], kind: "num", unit: "°" },
    ],
    def: { wave: "sin", amp: 1, freq: 1000, value: 0, duty: 0.5, phase: 0, ac: 1 },
    w: 4,
    h: 2,
    unit: "V",
  },
  { type: "I", group: "source", name: ["Fonte de corrente", "Current source"], ref: "I", pins: two, props: [val("A", ["Corrente", "Current"]), { key: "ac", label: ["Amplitude CA", "AC magnitude"], kind: "num", unit: "A" }], def: { value: 1e-3 }, w: 4, h: 2, unit: "A" },
  {
    type: "E",
    group: "source",
    name: ["Fonte de tensão controlada por tensão (VCVS)", "Voltage-controlled voltage source (VCVS)"],
    ref: "E",
    pins: [
      { name: "op", x: 4, y: 0 },
      { name: "on", x: 4, y: 4 },
      { name: "cp", x: 0, y: 0 },
      { name: "cn", x: 0, y: 4 },
    ],
    props: [{ key: "value", label: ["Ganho μ", "Gain μ"], kind: "num" }],
    def: { value: 10 },
    w: 4,
    h: 4,
  },
  {
    type: "G",
    group: "source",
    name: ["Fonte de corrente controlada por tensão (VCCS)", "Voltage-controlled current source (VCCS)"],
    ref: "G",
    pins: [
      { name: "op", x: 4, y: 0 },
      { name: "on", x: 4, y: 4 },
      { name: "cp", x: 0, y: 0 },
      { name: "cn", x: 0, y: 4 },
    ],
    props: [{ key: "value", label: ["Transcondutância g_m", "Transconductance g_m"], kind: "num", unit: "S" }],
    def: { value: 1e-3 },
    w: 4,
    h: 4,
    unit: "S",
  },
  {
    type: "H",
    group: "source",
    name: ["Fonte de tensão controlada por corrente (CCVS)", "Current-controlled voltage source (CCVS)"],
    ref: "H",
    pins: two,
    props: [
      { key: "value", label: ["Transresistência", "Transresistance"], kind: "num", unit: "Ω" },
      { key: "ctrl", label: ["Controlada por (V ou amperímetro)", "Controlled by (V or ammeter)"], kind: "text" },
    ],
    def: { value: 1000, ctrl: "V1" },
    w: 4,
    h: 2,
    unit: "Ω",
  },
  {
    type: "F",
    group: "source",
    name: ["Fonte de corrente controlada por corrente (CCCS)", "Current-controlled current source (CCCS)"],
    ref: "F",
    pins: two,
    props: [
      { key: "value", label: ["Ganho de corrente", "Current gain"], kind: "num" },
      { key: "ctrl", label: ["Controlada por (V ou amperímetro)", "Controlled by (V or ammeter)"], kind: "text" },
    ],
    def: { value: 10, ctrl: "V1" },
    w: 4,
    h: 2,
  },

  { type: "D", group: "diode", name: ["Diodo", "Diode"], ref: "D", pins: two, props: diodeProps(), def: { model: "const07" }, w: 4, h: 2 },
  {
    type: "LED",
    group: "diode",
    name: ["LED", "LED"],
    ref: "D",
    pins: two,
    props: [
      { key: "color", label: ["Cor", "Colour"], kind: "choice", options: LED_COLORS.map((c) => ({ v: c.id, label: c.label })) },
      { key: "real", label: ["Modelo exponencial", "Exponential model"], kind: "bool" },
    ],
    def: { color: "red", real: false },
    w: 4,
    h: 2,
  },
  {
    type: "Z",
    group: "diode",
    name: ["Diodo Zener", "Zener diode"],
    ref: "DZ",
    pins: two,
    props: [{ key: "value", label: ["Tensão Zener", "Zener voltage"], kind: "num", unit: "V" }, { key: "real", label: ["Modelo exponencial", "Exponential model"], kind: "bool" }],
    def: { value: 5.1, real: false },
    w: 4,
    h: 2,
    unit: "V",
  },
  { type: "SD", group: "diode", name: ["Diodo Schottky", "Schottky diode"], ref: "D", pins: two, props: diodeProps(), def: { model: "1N5819" }, w: 4, h: 2 },
  {
    type: "BR",
    group: "diode",
    name: ["Ponte retificadora", "Bridge rectifier"],
    ref: "BR",
    pins: [
      { name: "ac1", x: 0, y: 2 },
      { name: "ac2", x: 4, y: 2 },
      { name: "pos", x: 2, y: 0 },
      { name: "neg", x: 2, y: 4 },
    ],
    props: diodeProps(),
    def: { model: "const07" },
    w: 4,
    h: 4,
  },

  { type: "Q", group: "bjt", name: ["Transistor NPN", "NPN transistor"], ref: "Q", pins: tr3, props: bjtProps, def: { model: "simple", beta: 100, vbe: 0.7, vcesat: 0.2 }, w: 2, h: 4 },
  { type: "QP", group: "bjt", name: ["Transistor PNP", "PNP transistor"], ref: "Q", pins: tr3, props: bjtProps, def: { model: "simple", beta: 100, vbe: 0.7, vcesat: 0.2 }, w: 2, h: 4 },
  { type: "DARL", group: "bjt", name: ["Darlington NPN", "Darlington NPN"], ref: "Q", pins: tr3, props: bjtProps, def: { model: "simple", beta: 100, vbe: 0.7, vcesat: 0.2 }, w: 2, h: 4 },

  {
    type: "M",
    group: "fet",
    name: ["MOSFET canal N", "N-channel MOSFET"],
    ref: "M",
    pins: fet3,
    props: [modelProp("model", ["Modelo", "Model"], MOS_PRESETS.filter((p) => p.id !== "BS250")), { key: "vt", label: ["V_t", "V_t"], kind: "num", unit: "V" }, { key: "k", label: ["k = k'·W/L", "k = k'·W/L"], kind: "num", unit: "A/V²" }, { key: "lambda", label: ["λ", "λ"], kind: "num", unit: "1/V" }],
    def: { model: "generic", vt: 1, k: 2e-3, lambda: 0 },
    w: 2,
    h: 4,
  },
  {
    type: "MP",
    group: "fet",
    name: ["MOSFET canal P", "P-channel MOSFET"],
    ref: "M",
    pins: fet3,
    props: [modelProp("model", ["Modelo", "Model"], MOS_PRESETS.filter((p) => p.id === "BS250" || p.id === "generic")), { key: "vt", label: ["|V_t|", "|V_t|"], kind: "num", unit: "V" }, { key: "k", label: ["k = k'·W/L", "k = k'·W/L"], kind: "num", unit: "A/V²" }, { key: "lambda", label: ["λ", "λ"], kind: "num", unit: "1/V" }],
    def: { model: "generic", vt: 1, k: 2e-3, lambda: 0 },
    w: 2,
    h: 4,
  },
  {
    type: "J",
    group: "fet",
    name: ["JFET canal N", "N-channel JFET"],
    ref: "J",
    pins: fet3,
    props: [modelProp("model", ["Modelo", "Model"], JFET_PRESETS), { key: "idss", label: ["I_DSS", "I_DSS"], kind: "num", unit: "A" }, { key: "vp", label: ["V_P", "V_P"], kind: "num", unit: "V" }, { key: "lambda", label: ["λ", "λ"], kind: "num", unit: "1/V" }],
    def: { model: "generic", idss: 5e-3, vp: -2, lambda: 0 },
    w: 2,
    h: 4,
  },
  {
    type: "JP",
    group: "fet",
    name: ["JFET canal P", "P-channel JFET"],
    ref: "J",
    pins: fet3,
    props: [modelProp("model", ["Modelo", "Model"], JFET_PRESETS), { key: "idss", label: ["I_DSS", "I_DSS"], kind: "num", unit: "A" }, { key: "vp", label: ["V_P (módulo)", "V_P (magnitude)"], kind: "num", unit: "V" }, { key: "lambda", label: ["λ", "λ"], kind: "num", unit: "1/V" }],
    def: { model: "generic", idss: 5e-3, vp: -2, lambda: 0 },
    w: 2,
    h: 4,
  },

  {
    type: "OA",
    group: "amp",
    name: ["Amplificador operacional", "Operational amplifier"],
    ref: "U",
    pins: [
      { name: "inn", x: 0, y: 1 },
      { name: "inp", x: 0, y: 3 },
      { name: "out", x: 4, y: 2 },
    ],
    props: [
      modelProp("model", ["Modelo", "Model"], OPAMP_PRESETS),
      { key: "a0", label: ["Ganho A₀", "Gain A₀"], kind: "num" },
      { key: "gbw", label: ["Produto ganho-banda", "Gain-bandwidth"], kind: "num", unit: "Hz" },
      { key: "vhi", label: ["Saturação +", "Saturation +"], kind: "num", unit: "V" },
      { key: "vlo", label: ["Saturação −", "Saturation −"], kind: "num", unit: "V" },
      { key: "vos", label: ["Offset de entrada", "Input offset"], kind: "num", unit: "V" },
    ],
    def: { model: "ideal" },
    w: 4,
    h: 4,
  },
  {
    type: "REG",
    group: "ic",
    name: ["Regulador de tensão (78xx)", "Voltage regulator (78xx)"],
    ref: "U",
    pins: [
      { name: "in", x: 0, y: 0 },
      { name: "out", x: 4, y: 0 },
      { name: "gnd", x: 2, y: 2 },
    ],
    props: [
      { key: "value", label: ["Tensão de saída", "Output voltage"], kind: "num", unit: "V" },
      { key: "vdo", label: ["Queda mínima (dropout)", "Dropout"], kind: "num", unit: "V" },
    ],
    def: { value: 5, vdo: 2 },
    w: 4,
    h: 2,
    unit: "V",
  },
  {
    type: "N555",
    group: "ic",
    name: ["Temporizador 555", "555 timer"],
    ref: "U",
    pins: [
      { name: "trig", x: 0, y: 1 },
      { name: "thr", x: 0, y: 3 },
      { name: "ctrl", x: 0, y: 5 },
      { name: "out", x: 6, y: 1 },
      { name: "dis", x: 6, y: 3 },
      { name: "rst", x: 6, y: 5 },
      { name: "vcc", x: 3, y: 0 },
      { name: "gnd", x: 3, y: 6 },
    ],
    props: [],
    def: {},
    w: 6,
    h: 6,
  },

  { type: "VM", group: "inst", name: ["Voltímetro", "Voltmeter"], ref: "VM", pins: two, props: [], def: {}, w: 4, h: 2 },
  { type: "AM", group: "inst", name: ["Amperímetro", "Ammeter"], ref: "AM", pins: two, props: [], def: {}, w: 4, h: 2 },
  {
    type: "SCOPE",
    group: "inst",
    name: ["Osciloscópio (2 canais)", "Oscilloscope (2 channels)"],
    ref: "OSC",
    pins: [
      { name: "ch1", x: 0, y: 1 },
      { name: "ch2", x: 0, y: 3 },
    ],
    props: [
      { key: "tstop", label: ["Tempo total", "Total time"], kind: "num", unit: "s" },
      { key: "step", label: ["Passo", "Step"], kind: "num", unit: "s" },
    ],
    def: { tstop: 4e-3, step: 4e-6 },
    w: 4,
    h: 4,
  },
  {
    type: "BODE",
    group: "inst",
    name: ["Analisador de Bode", "Bode analyser"],
    ref: "BODE",
    pins: [
      { name: "in", x: 0, y: 1 },
      { name: "out", x: 0, y: 3 },
    ],
    props: [
      { key: "f1", label: ["Frequência inicial", "Start frequency"], kind: "num", unit: "Hz" },
      { key: "f2", label: ["Frequência final", "Stop frequency"], kind: "num", unit: "Hz" },
    ],
    def: { f1: 10, f2: 1e7 },
    w: 4,
    h: 4,
  },
];

export const DEFS = new Map(CATALOG.map((d) => [d.type, d]));
export const GROUPS: { id: Group; label: L2 }[] = [
  { id: "basic", label: ["Básicos", "Basics"] },
  { id: "source", label: ["Fontes", "Sources"] },
  { id: "diode", label: ["Diodos", "Diodes"] },
  { id: "bjt", label: ["Transistores BJT", "BJT transistors"] },
  { id: "fet", label: ["Transistores FET", "FET transistors"] },
  { id: "amp", label: ["Amplificador operacional", "Op-amp"] },
  { id: "ic", label: ["Circuitos integrados", "Integrated circuits"] },
  { id: "inst", label: ["Instrumentos", "Instruments"] },
];

/** Valores padrão do modelo escolhido num componente. */
export function presetFor(type: string, model: string): P | undefined {
  return presetsOf(type).find((p) => p.id === model)?.p;
}
