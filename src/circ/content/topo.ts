// Circuitos de transistor, de amplificador operacional e de 555 já desenhados na grade. Os valores entram como texto
// ("{RC}" para o valor sorteado, ou 2.2k). Todo circuito alimentado tem a fonte numa "ilha" ligada ao circuito por rótulos de nó.
const L = (...ls: string[]): string => `${ls.join("\n")}\n`;

export interface StageOpts {
  /** BJT ("Q"), MOSFET ("M"), JFET ("J") */
  dev?: "Q" | "M" | "J" | "QP" | "MP";
  vcc: string;
  /** resistor de cima do divisor da porta/base (sem ele, a porta só tem R2 ao terra: polarização automática do JFET) */
  r1?: string;
  r2: string;
  rd: string;
  /** resistor de fonte/emissor (se vazio, vai direto ao terra) */
  rs?: string;
  /** parâmetros do dispositivo ("beta=100 vbe=0.7", "model=2N2222", "vt=2 k=2m") */
  p?: string;
  /** amplificador completo: gerador de sinal, capacitores de acoplamento, de desvio e a carga */
  amp?: { rl: string; cin?: string; cout?: string; cs?: string; amp?: string; freq?: string };
}

const DEF_P = { Q: "model=simple beta=100 vbe=0.7 vcesat=0.2", M: "model=generic vt=2 k=2m lambda=0", J: "model=generic idss=8m vp=-3 lambda=0", QP: "model=simple beta=100", MP: "model=generic vt=2 k=2m" } as const;

/** Estágio de um transistor com divisor de polarização: emissor comum (Q), fonte comum (M, J). O primeiro dispositivo é `Q1`, `M1` ou `J1`. */
export function stage(o: StageOpts): string {
  const dev = o.dev ?? "Q";
  const id = dev === "QP" ? "Q1" : dev === "MP" ? "M1" : `${dev}1`;
  // nomes dos nós: coletor/base/emissor para o BJT; dreno/porta/fonte para os FETs
  const bj = dev === "Q" || dev === "QP";
  const [nd, ng, ns] = bj ? ["c", "b", "e"] : ["d", "g", "s"];
  const a = o.amp;
  const out = [
    "# Estágio com transistor",
    `VCC V 0,4 r90 ${o.vcc}`,
    "@vcc 0,4",
    "GND1 GND 0,8 r0",
    "@vcc 8,0",
    "W 8,0 28,0",
    "W 10,22 28,22",
    "GND2 GND 10,22 r0",
    "W 14,0 14,2",
    `RD R 14,2 r90 ${o.rd}`,
    `${id} ${dev} 12,6 r0 ${o.p ?? DEF_P[dev]}`,
    "W 10,10 10,8",
    "W 10,8 12,8",
    `R2 R 10,10 r90 ${o.r2}`,
    "W 10,14 10,22",
    "W 14,6 18,6",
    `@${nd} 16,6`,
    `@${ns} 14,11`,
  ];
  if (o.r1 !== undefined) out.push("W 10,0 10,2", `R1 R 10,2 r90 ${o.r1}`, "W 10,6 10,8");
  if (o.rs !== undefined) out.push("W 14,10 14,12", `RS R 14,12 r90 ${o.rs}`, "W 14,16 14,22");
  else out.push("W 14,10 14,22");
  if (a) {
    out.push(
      `VS VG 0,16 r90 amp=${a.amp ?? "10m"} freq=${a.freq ?? "1k"} value=0`,
      "@in 0,16",
      "GND3 GND 0,20 r0",
      "@in 4,8",
      `CIN C 4,8 r0 ${a.cin ?? "10u"}`,
      "W 8,8 10,8",
      `COUT C 18,6 r0 ${a.cout ?? "10u"}`,
      "W 22,6 26,6",
      "@out 24,6",
      "W 26,6 26,8",
      `RL R 26,8 r90 ${a.rl}`,
      "W 26,12 26,22",
    );
    if (o.rs !== undefined && a.cs !== undefined) out.push("W 14,12 18,12", `CS C 18,12 r90 ${a.cs}`, "W 18,16 18,22");
  } else out.push(`@${ng} 8,8`, "W 8,8 10,8");
  return L(...out);
}

/** Chave com NPN: Vin liga o resistor de base; a carga (resistor, ou resistor + LED) fica entre Vcc e o coletor. */
export function bjtSwitch(o: { vcc: string; vin: string; rb: string; rc: string; led?: boolean; q?: string }): string {
  const lines = [
    "# Chave com transistor",
    `VCC V 0,4 r90 ${o.vcc}`,
    "@vcc 0,4",
    "GND1 GND 0,8 r0",
    `VIN V 0,16 r90 ${o.vin}`,
    "@in 0,16",
    "GND2 GND 0,20 r0",
    "@in 4,8",
    `RB R 4,8 r0 ${o.rb}`,
    "W 8,8 10,8",
    `Q1 Q 10,6 r0 ${o.q ?? "model=simple beta=100 vbe=0.7 vcesat=0.2"}`,
    "W 12,10 12,12",
    "GND3 GND 12,12 r0",
    "@c 17,6",
    "W 12,6 18,6",
  ];
  if (o.led) lines.push("@vcc 12,-4", `RC R 12,-4 r90 ${o.rc}`, "W 12,0 12,2", "D1 LED 12,2 r90 color=red");
  else lines.push("@vcc 12,0", "W 12,0 12,2", `RC R 12,2 r90 ${o.rc}`);
  return L(...lines);
}

export interface OpOpts {
  vin: string;
  rin: string;
  rf: string;
  /** capacitor em paralelo com Rf (passa-baixas ativo) */
  cf?: string;
  /** o amplificador ("model=741" ou nada para o ideal) */
  u?: string;
  /** resistor de carga na saída */
  rl?: string;
  /** gerador de função em vez de fonte DC: "amp=1 freq=1k" */
  gen?: string;
}

const outLoad = (rl?: string): string[] => (rl ? ["W 22,6 22,8", `RL R 22,8 r90 ${rl}`, "W 22,12 22,14", "GND4 GND 22,14 r0"] : []);
const source = (o: { vin: string; gen?: string }, name = "VIN", label = "in", y = 4): string[] => [o.gen ? `${name} VG 0,${y} r90 ${o.gen} value=${o.vin}` : `${name} V 0,${y} r90 ${o.vin}`, `@${label} 0,${y}`, `GND${name} GND 0,${y + 4} r0`];

/** Amplificador inversor: vout = −(Rf/Rin)·vin. */
export function opInv(o: OpOpts): string {
  const fb = o.cf ? ["W 10,1 10,-3", `CF C 10,-3 r0 ${o.cf}`, "W 14,-3 18,-3", "W 18,-3 18,1"] : [];
  return L(
    "# Amplificador inversor",
    ...source(o),
    "@in 4,5",
    `RIN R 4,5 r0 ${o.rin}`,
    "W 8,5 10,5",
    "W 10,5 12,5",
    "W 10,5 10,1",
    `RF R 10,1 r0 ${o.rf}`,
    "W 14,1 18,1",
    "W 18,1 18,6",
    `U1 OA 12,4 r0 ${o.u ?? ""}`.trim(),
    "GNDP GND 12,7 r0",
    "W 16,6 18,6",
    "W 18,6 22,6",
    "@out 20,6",
    ...fb,
    ...outLoad(o.rl),
  );
}

/** Amplificador não-inversor: vout = (1 + Rf/Rg)·vin. `rin` é o Rg (do nó inversor ao terra). */
export function opNon(o: OpOpts): string {
  return L(
    "# Amplificador não-inversor",
    ...source(o),
    "@in 12,7",
    "W 12,5 10,5",
    "W 10,5 10,1",
    `RF R 10,1 r0 ${o.rf}`,
    "W 14,1 18,1",
    "W 18,1 18,6",
    `U1 OA 12,4 r0 ${o.u ?? ""}`.trim(),
    "W 16,6 18,6",
    "W 18,6 22,6",
    "@out 20,6",
    "W 10,5 10,7",
    `RG R 10,7 r90 ${o.rin}`,
    "W 10,11 10,13",
    "GNDG GND 10,13 r0",
    ...outLoad(o.rl),
  );
}

/** Somador inversor: vout = −Rf·(V1/R1 + V2/R2). */
export function opSum(o: { v1: string; v2: string; r1: string; r2: string; rf: string; u?: string }): string {
  return L(
    "# Somador inversor",
    ...source({ vin: o.v1 }, "V1", "in1", 0),
    ...source({ vin: o.v2 }, "V2", "in2", 10),
    "@in1 4,3",
    `R1 R 4,3 r0 ${o.r1}`,
    "W 8,3 10,3",
    "@in2 4,7",
    `R2 R 4,7 r0 ${o.r2}`,
    "W 8,7 10,7",
    "W 10,1 10,3",
    "W 10,3 10,5",
    "W 10,5 10,7",
    "W 10,5 12,5",
    `RF R 10,1 r0 ${o.rf}`,
    "W 14,1 18,1",
    "W 18,1 18,6",
    `U1 OA 12,4 r0 ${o.u ?? ""}`.trim(),
    "GNDP GND 12,7 r0",
    "W 16,6 18,6",
    "W 18,6 22,6",
    "@out 20,6",
  );
}

/** Astável com 555: f = 1,44 / ((R1 + 2·R2)·C). Tudo se liga por rótulos de nó. */
export function astable555(o: { vcc: string; r1: string; r2: string; c: string }): string {
  return L(
    "# 555 astável",
    `VCC V 0,0 r90 ${o.vcc}`,
    "@vcc 0,0",
    "GND1 GND 0,4 r0",
    "U1 N555 8,2 r0",
    "@thr 8,3",
    "@thr 8,5",
    "@vcc 11,2",
    "@vcc 14,7",
    "@dis 14,5",
    "@out 14,3",
    "GND2 GND 11,8 r0",
    `R1 R 19,0 r90 ${o.r1}`,
    "@vcc 19,0",
    "W 19,4 19,6",
    "@dis 19,6",
    `R2 R 19,8 r90 ${o.r2}`,
    "@dis 19,8",
    "W 19,12 19,14",
    "@thr 19,14",
    `C1 C 25,8 r90 ${o.c}`,
    "@thr 25,8",
    "W 25,12 25,14",
    "GND3 GND 25,14 r0",
    "RO R 31,8 r90 1k",
    "@out 31,8",
    "W 31,12 31,14",
    "GND4 GND 31,14 r0",
  );
}

/** Retificador de onda completa em ponte com filtro e carga. */
export function bridge(o: { amp: string; freq: string; model?: string; c?: string; rl: string }): string {
  const lines = [
    "# Retificador em ponte",
    `VS VG 0,4 r90 amp=${o.amp} freq=${o.freq} value=0`,
    "@ac1 0,4",
    "@ac2 0,8",
    `BR1 BR 6,4 r0 model=${o.model ?? "const07"}`,
    "@ac1 6,6",
    "@ac2 10,6",
    "W 8,4 8,2",
    "W 8,2 24,2",
    "@out 14,2",
    "W 8,8 8,10",
    "W 8,10 24,10",
    "GND1 GND 8,10 r0",
    "W 16,2 16,4",
    `RL R 16,4 r90 ${o.rl}`,
    "W 16,8 16,10",
  ];
  if (o.c) lines.push("W 20,2 20,4", `C1 CP 20,4 r90 ${o.c}`, "W 20,8 20,10");
  return L(...lines);
}
