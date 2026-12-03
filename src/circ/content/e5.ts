// Eletrônica 2, módulo 2: amplificadores operacionais.
import { choice, circ, lesson, mod, num, quiz } from "./h";
import { opInv, opNon, opSum } from "./topo";

const inv = (o: { vin: string; rin: string; rf: string; cf?: string; u?: string; gen?: string }): string => opInv(o);
const real = (rf?: string): string => { const t = inv({ vin: "{Vin}", rin: "{Rin}", rf: rf ?? "{Rf}", u: "model=741" }); return rf === "" ? t.replace(/RF R .*\n/, "") : t; };
const semRF = real("");

export const opamp = mod("e2-opamp", ["Amplificadores operacionais", "Operational amplifiers"], [
  lesson(
    "e2-opamp-1",
    ["O amp. op. ideal e a realimentação", "The ideal op-amp and feedback"],
    [
      `O amplificador operacional tem duas entradas, inversora (−) e não-inversora (+), e uma saída. A saída tenta fazer a diferença entre as entradas ficar em zero:\n\n¦V_out = A · (V₊ − V₋)¦ com A enorme (10⁵ ou mais).\n\n## Duas regras para o amp. op. ideal com realimentação negativa\n\n1. As entradas **não puxam corrente** (impedância infinita).\n2. A diferença entre elas é **zero**: ¦V₊ = V₋¦ (o "curto-circuito virtual").\n\nCom essas duas regras, qualquer circuito vira uma conta de LKC no nó inversor.\n\n## Inversor\n\nR_in da entrada ao nó (−), R_f da saída ao nó (−), (+) no terra. O nó (−) fica em 0 V:\n\n¦V_out = −(R_f / R_in) · V_in¦\n\n## Não-inversor\n\nEntrada no (+); R_f da saída ao (−) e R_g do (−) ao terra.\n\n¦V_out = (1 + R_f / R_g) · V_in¦\n\n## Somador inversor\n\n¦V_out = −R_f · (V₁/R₁ + V₂/R₂)¦\n\n## Limitações reais\n\n- **Saturação**: a saída não passa das tensões de alimentação (cerca de ±13 V para um 741 com ±15 V).\n- **Produto ganho-banda** (GBW): ¦f_3dB ≈ GBW / ganho em malha fechada¦. Um 741 tem 1 MHz.`,
      `The operational amplifier has two inputs, inverting (−) and non-inverting (+), and one output. The output tries to make the difference between the inputs zero:\n\n¦V_out = A · (V₊ − V₋)¦ with A huge (10⁵ or more).\n\n## Two rules for the ideal op-amp with negative feedback\n\n1. The inputs **draw no current** (infinite impedance).\n2. The difference between them is **zero**: ¦V₊ = V₋¦ (the "virtual short").\n\nWith those two rules, any circuit becomes a KCL equation at the inverting node.\n\n## Inverting\n\nR_in from the input to the (−) node, R_f from the output to the (−) node, (+) at ground. The (−) node sits at 0 V:\n\n¦V_out = −(R_f / R_in) · V_in¦\n\n## Non-inverting\n\nInput at (+); R_f from the output to (−) and R_g from (−) to ground.\n\n¦V_out = (1 + R_f / R_g) · V_in¦\n\n## Inverting summer\n\n¦V_out = −R_f · (V₁/R₁ + V₂/R₂)¦\n\n## Real limitations\n\n- **Saturation**: the output cannot exceed the supply voltages (about ±13 V for a 741 with ±15 V).\n- **Gain-bandwidth product** (GBW): ¦f_3dB ≈ GBW / closed-loop gain¦. A 741 has 1 MHz.`,
    ],
    10,
  ),
  quiz("e2-opamp-q1", ["Quiz: amp. op.", "Quiz: op-amps"], [
    num(["Inversor com R_in = 1 kΩ e R_f = 10 kΩ, V_in = 0,3 V. Qual a V_out em **volts**?", "Inverting amplifier with R_in = 1 kΩ and R_f = 10 kΩ, V_in = 0.3 V. What is V_out in **volts**?"], -3, ["V_out = −10 · 0,3 = −3 V.", "V_out = −10 · 0.3 = −3 V."]),
    num(["Não-inversor com R_f = 9 kΩ e R_g = 1 kΩ. Qual o ganho?", "Non-inverting amplifier with R_f = 9 kΩ and R_g = 1 kΩ. What is the gain?"], 10, ["1 + 9k/1k = 10.", "1 + 9k/1k = 10."]),
    choice(["No amp. op. ideal com realimentação negativa, a tensão entre as entradas é…", "In the ideal op-amp with negative feedback, the voltage between the inputs is…"], [["Zero", "Zero"], ["Igual à saída", "Equal to the output"], ["Infinita", "Infinite"], ["Igual à alimentação", "Equal to the supply"]], 0, ["Curto-circuito virtual: V₊ = V₋.", "Virtual short: V₊ = V₋."]),
    choice(["Um 741 (GBW = 1 MHz) com ganho de 100: qual a banda aproximada?", "A 741 (GBW = 1 MHz) with gain 100: what is the approximate bandwidth?"], [["10 kHz", "10 kHz"], ["1 MHz", "1 MHz"], ["100 kHz", "100 kHz"], ["100 Hz", "100 Hz"]], 0, ["1 MHz / 100 = 10 kHz.", "1 MHz / 100 = 10 kHz."]),
  ]),
  circ("e2-opamp-a1", "analyze", ["Amplificador inversor", "Inverting amplifier"], 30, {
    brief: [
      "Um amplificador inversor ideal tem **R_in = {Rin}Ω**, **R_f = {Rf}Ω** e entrada de **{Vin}V**. Calcule o ganho, a tensão de saída e a corrente em R_f.",
      "An ideal inverting amplifier has **R_in = {Rin}Ω**, **R_f = {Rf}Ω** and a **{Vin}V** input. Compute the gain, the output voltage and the current in R_f.",
    ],
    hint: ["Ganho = −R_f / R_in. O nó inversor está em 0 V (terra virtual): a corrente é V_in / R_in e passa toda por R_f.", "Gain = −R_f / R_in. The inverting node is at 0 V (virtual ground): the current is V_in / R_in and all of it flows through R_f."],
    cir: inv({ vin: "{Vin}", rin: "{Rin}", rf: "{Rf}" }),
    vars: { Vin: [0.2, 0.5, 1], Rin: [1000, 2200], Rf: [4700, 10000, 22000] },
    asks: [
      { id: "g", label: ["O ganho, V_out / V_in", "The gain, V_out / V_in"], unit: "", expr: "-val(RF)/val(RIN)" },
      { id: "vo", label: ["A tensão de saída", "The output voltage"], unit: "V", expr: "v(out)" },
      { id: "i", label: ["A corrente em R_f", "The current in R_f"], unit: "A", expr: "i(RF)" },
    ],
  }),
  circ("e2-opamp-a2", "analyze", ["Amplificador não-inversor", "Non-inverting amplifier"], 30, {
    brief: [
      "Um não-inversor ideal tem **R_f = {Rf}Ω** e **R_g = {Rg}Ω**, com entrada de **{Vin}V**. Qual o ganho e a tensão de saída?",
      "An ideal non-inverting amplifier has **R_f = {Rf}Ω** and **R_g = {Rg}Ω**, with a **{Vin}V** input. What are the gain and the output voltage?",
    ],
    hint: ["Ganho = 1 + R_f / R_g. A saída é o ganho × V_in (mesmo sinal).", "Gain = 1 + R_f / R_g. The output is the gain × V_in (same sign)."],
    cir: opNon({ vin: "{Vin}", rin: "{Rg}", rf: "{Rf}" }),
    vars: { Vin: [0.2, 0.5, 1], Rg: [1000, 2200], Rf: [4700, 10000, 22000] },
    asks: [
      { id: "g", label: ["O ganho, V_out / V_in", "The gain, V_out / V_in"], unit: "", expr: "1 + val(RF)/val(RG)" },
      { id: "vo", label: ["A tensão de saída", "The output voltage"], unit: "V", expr: "v(out)" },
    ],
  }),
  circ("e2-opamp-a3", "analyze", ["Somador inversor", "Inverting summer"], 35, {
    brief: [
      "Um somador inversor tem **V1 = {V1}V** (R1 = {R1}Ω), **V2 = {V2}V** (R2 = {R2}Ω) e **R_f = {Rf}Ω**. Calcule a parcela de cada entrada e a saída.",
      "An inverting summer has **V1 = {V1}V** (R1 = {R1}Ω), **V2 = {V2}V** (R2 = {R2}Ω) and **R_f = {Rf}Ω**. Compute each input's share and the output.",
    ],
    hint: ["V_out = −R_f · (V1/R1 + V2/R2). Cada parcela é −R_f · V/R.", "V_out = −R_f · (V1/R1 + V2/R2). Each share is −R_f · V/R."],
    cir: opSum({ v1: "{V1}", v2: "{V2}", r1: "{R1}", r2: "{R2}", rf: "{Rf}" }),
    vars: { V1: [0.5, 1], V2: [0.3, 0.8], R1: [1000, 2200], R2: [1000, 4700], Rf: [4700, 10000] },
    asks: [
      { id: "p1", label: ["A parcela de V1 na saída", "V1's share of the output"], unit: "V", expr: "-val(RF)*V1/val(R1)" },
      { id: "p2", label: ["A parcela de V2 na saída", "V2's share of the output"], unit: "V", expr: "-val(RF)*V2/val(R2)" },
      { id: "vo", label: ["A tensão de saída", "The output voltage"], unit: "V", expr: "v(out)" },
    ],
  }),
  circ("e2-opamp-a4", "analyze", ["Banda do amp. op. real", "Real op-amp bandwidth"], 40, {
    brief: [
      "Um não-inversor com um **741 real** (produto ganho-banda de **1 MHz**) tem **R_f = {Rf}Ω** e **R_g = {Rg}Ω**. Qual o ganho em baixa frequência e a frequência de corte (−3 dB)?",
      "A non-inverting amplifier with a **real 741** (**1 MHz** gain-bandwidth product) has **R_f = {Rf}Ω** and **R_g = {Rg}Ω**. What are the low-frequency gain and the −3 dB cutoff frequency?",
    ],
    hint: ["Ganho = 1 + R_f/R_g. A banda vale GBW dividido pelo ganho em malha fechada.", "Gain = 1 + R_f/R_g. The bandwidth is the GBW divided by the closed-loop gain."],
    cir: `${opNon({ vin: "0", gen: "amp=0.05 freq=1k", rin: "{Rg}", rf: "{Rf}", u: "model=741" })}.ac 10 10meg 20\n`,
    vars: { Rg: [1000], Rf: [4000, 9000, 19000, 49000] },
    asks: [
      { id: "g", label: ["O ganho em baixa frequência", "The low-frequency gain"], unit: "", expr: "1 + Rf/Rg", tol: 0.03 },
      { id: "fc", label: ["A frequência de corte, f_3dB", "The cutoff frequency, f_3dB"], unit: "Hz", expr: "f3db(out; in)", tol: 0.08 },
    ],
  }),
  circ("e2-opamp-d1", "design", ["Projete o ganho", "Design the gain"], 35, {
    brief: [
      "Monte (ou ajuste) o amplificador inversor para um ganho de **−{G}**. R_in = 1 kΩ já está na bancada. Edite o valor de R_f para a tensão de saída ficar em **−{G} × {Vin}V**, mantendo R_f entre 1 kΩ e 100 kΩ.",
      "Build (or adjust) the inverting amplifier for a gain of **−{G}**. R_in = 1 kΩ is already on the bench. Edit the R_f value so the output voltage is **−{G} × {Vin}V**, keeping R_f between 1 kΩ and 100 kΩ.",
    ],
    hint: ["R_f = G · R_in = G kΩ.", "R_f = G · R_in = G kΩ."],
    cir: inv({ vin: "{Vin}", rin: "1k", rf: "2.2k" }),
    vars: { G: [4, 6, 10, 15], Vin: [0.2, 0.4] },
    allowed: ["V", "R", "OA", "GND", "LBL"],
    checks: [
      { label: ["`v(out)` fica a ±3% de −G · V_in", "`v(out)` is within ±3% of −G · V_in"], expr: "v(out)", min: "-G*Vin*1.03", max: "-G*Vin*0.97" },
      { label: ["R_f entre 1 kΩ e 100 kΩ", "R_f between 1 kΩ and 100 kΩ"], expr: "val(RF)", min: "999", max: "100001" },
    ],
    solution: (v) => inv({ vin: String(v.Vin), rin: "1k", rf: `${v.G}k` }),
  }),
  circ("e2-opamp-f1", "fix", ["Sem realimentação", "No feedback"], 35, {
    brief: [
      "Este inversor devia ter ganho **−{Rf}/{Rin}**, mas a saída trava numa tensão de saturação. Falta o resistor de realimentação **RF**, da saída ao nó inversor (onde os fios do alto terminam soltos). Recoloque-o com **{Rf}Ω**.",
      "This inverting amplifier should have a gain of **−{Rf}/{Rin}**, but the output sticks at a saturation voltage. The feedback resistor **RF**, from the output to the inverting node, is missing (where the top wires end loose). Put it back with **{Rf}Ω**.",
    ],
    hint: ["Os fios do alto têm duas pontas soltas, em (10,1) e (14,1). Coloque um resistor horizontal entre elas.", "The top wires have two loose ends, at (10,1) and (14,1). Place a horizontal resistor between them."],
    cir: semRF,
    vars: { Vin: [0.2, 0.5], Rin: [1000, 2200], Rf: [10000, 22000] },
    checks: [{ label: ["`v(out)` bate com −R_f/R_in · V_in (±3%)", "`v(out)` matches −R_f/R_in · V_in (±3%)"], expr: "v(out)", min: "-Vin*Rf/Rin*1.03", max: "-Vin*Rf/Rin*0.97" }],
    solution: real(),
  }),
]);
