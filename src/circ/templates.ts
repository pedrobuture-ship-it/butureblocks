// Circuitos de partida para a bancada livre (Arquivo → Novo, no modo Circuitos).
import type { TemplateLike } from "@/lib/modes";
import { ladder, P, S } from "./content/lay";
import { astable555, bridge, opInv, stage } from "./content/topo";

const t = (id: string, pt: string, en: string, code: string): TemplateLike => ({ id, name: { pt, en }, code: () => code });

export const CIRC_CODE = {
  divisor: ladder([P("V", "V1", "12"), S("R", "R1", "1k", { lab: "a" }), P("R", "R2", "2k")], [], "Divisor de tensão"),
  rc: ladder([P("VG", "V1", 0, { x: "amp=1 freq=1k", lab: "in" }), S("R", "R1", "1.6k"), P("C", "C1", "100n", { lab: "out" })], [".ac 10 10meg 20"], "Filtro RC passa-baixas"),
  led: ladder([P("V", "V1", "5"), S("R", "R1", "330"), P("LED", "D1", undefined, { x: "color=red" })], [], "LED com resistor"),
  retificador: ladder([P("VG", "V1", 0, { x: "amp=10 freq=60" }), S("D", "D1", undefined, { x: "model=1N4007" }), P("C", "C1", "100u", { lab: "out" }), P("R", "RL", "1k")], [".tran 100m 100u"], "Retificador de meia onda com filtro"),
  ce: `${stage({ vcc: "12", r1: "47k", r2: "10k", rd: "2.2k", rs: "1k", p: "model=2N2222", amp: { rl: "10k", cs: "100u" } })}.ac 10 10meg 20\n`,
  inversor: `${opInv({ vin: "0", gen: "amp=0.1 freq=1k", rin: "1k", rf: "10k", u: "model=741" })}.ac 10 10meg 20\n`,
  ponte: `${bridge({ amp: "10", freq: "60", model: "1N4007", c: "470u", rl: "1k" })}.tran 100m 100u\n`,
  timer: `${astable555({ vcc: "5", r1: "1k", r2: "10k", c: "100n" })}.tran 20m 4u\n`,
};

export const CIRC_TEMPLATES: TemplateLike[] = [
  t("divisor", "Divisor de tensão", "Voltage divider", CIRC_CODE.divisor),
  t("rc", "Filtro RC passa-baixas", "RC low-pass filter", CIRC_CODE.rc),
  t("led", "LED com resistor", "LED with resistor", CIRC_CODE.led),
  t("retificador", "Retificador de meia onda", "Half-wave rectifier", CIRC_CODE.retificador),
  t("ce", "Amplificador emissor comum", "Common-emitter amplifier", CIRC_CODE.ce),
  t("inversor", "Amplificador inversor (741)", "Inverting amplifier (741)", CIRC_CODE.inversor),
  t("ponte", "Retificador em ponte", "Bridge rectifier", CIRC_CODE.ponte),
  t("timer", "Pisca com 555", "555 blinker", CIRC_CODE.timer),
];
