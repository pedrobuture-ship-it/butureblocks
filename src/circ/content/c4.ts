// Circuitos elétricos 4: capacitores, indutores e a resposta no tempo.
import { ladder, P, S } from "./lay";
import { choice, circ, lesson, mod, num, quiz } from "./h";

const carga = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}"), P("C", "C1", "1u", { x: "ic=0", lab: "out" })], [".tran 60m 20u"]);
const descarga = ladder([P("C", "C1", "{C1}", { x: "ic={V0}", lab: "out" }), P("R", "R1", "{R1}")], [".tran 60m 20u"]);

export const transitorio = mod("ce-trans", ["Capacitores, indutores e transitórios", "Capacitors, inductors and transients"], [
  lesson(
    "ce-trans-1",
    ["Capacitor, indutor e a constante de tempo", "Capacitor, inductor and the time constant"],
    [
      `Resistores respondem na hora. Capacitores e indutores **guardam energia**, e por isso o tempo entra na conta.\n\n- **Capacitor** (C, farads): guarda carga. ¦I = C · dV/dt¦. A tensão sobre ele **não pode saltar**.\n- **Indutor** (L, henries): guarda campo magnético. ¦V = L · dI/dt¦. A corrente nele **não pode saltar**.\n\n## Carga de um RC\n\nUm capacitor descarregado ligado a uma fonte por um resistor sobe assim:\n\n¦v(t) = Vs · (1 − e^(−t/τ))¦ com ¦τ = R · C¦\n\n- em t = τ chega a 63,2% de Vs;\n- em t = 2,3·τ chega a 90%;\n- em t = 5·τ está praticamente carregado (99,3%).\n\nA descarga é ¦v(t) = V0 · e^(−t/τ)¦. Num RL, a corrente sobe com τ = L/R.\n\nNa bancada, o capacitor com **tensão inicial** definida (a propriedade "Tensão inicial") parte desse valor no instante zero; sem ela, a bancada calcula antes o regime DC.`,
      `Resistors respond instantly. Capacitors and inductors **store energy**, so time enters the maths.\n\n- **Capacitor** (C, farads): stores charge. ¦I = C · dV/dt¦. The voltage across it **cannot jump**.\n- **Inductor** (L, henries): stores magnetic field. ¦V = L · dI/dt¦. The current through it **cannot jump**.\n\n## Charging an RC\n\nAn uncharged capacitor connected to a source through a resistor rises like this:\n\n¦v(t) = Vs · (1 − e^(−t/τ))¦ with ¦τ = R · C¦\n\n- at t = τ it reaches 63.2% of Vs;\n- at t = 2.3·τ it reaches 90%;\n- at t = 5·τ it is practically charged (99.3%).\n\nDischarging is ¦v(t) = V0 · e^(−t/τ)¦. In an RL, the current rises with τ = L/R.\n\nOn the bench, a capacitor with an **initial voltage** set (the "Initial voltage" property) starts from that value at time zero; without it, the bench first computes the DC state.`,
    ],
    10,
  ),
  quiz("ce-trans-q1", ["Quiz: transitórios", "Quiz: transients"], [
    num(["Um RC tem R = 10 kΩ e C = 100 nF. Qual o τ em **milissegundos**?", "An RC has R = 10 kΩ and C = 100 nF. What is τ in **milliseconds**?"], 1, ["τ = 10k · 100n = 1 ms.", "τ = 10k · 100n = 1 ms."]),
    choice(["Em t = τ, um capacitor que carrega de 0 a Vs está em…", "At t = τ, a capacitor charging from 0 to Vs is at…"], [["63% de Vs", "63% of Vs"], ["50% de Vs", "50% of Vs"], ["100% de Vs", "100% of Vs"], ["37% de Vs", "37% of Vs"]], 0, ["1 − e⁻¹ ≈ 0,632.", "1 − e⁻¹ ≈ 0.632."]),
    choice(["O que **não** pode saltar instantaneamente num capacitor?", "What can **not** jump instantly in a capacitor?"], [["A tensão", "The voltage"], ["A corrente", "The current"], ["A resistência", "The resistance"], ["A potência", "The power"]], 0, ["Saltar a tensão exigiria corrente infinita (I = C·dV/dt).", "A voltage jump would need infinite current (I = C·dV/dt)."]),
    num(["Quantos τ são necessários, no mínimo e arredondando, para um capacitor chegar a 99% da carga? (resposta inteira)", "About how many τ are needed, rounding up, to reach 99% of the charge? (integer answer)"], 5, ["e⁻⁵ ≈ 0,0067: após 5τ falta menos de 1%.", "e⁻⁵ ≈ 0.0067: after 5τ less than 1% is missing."]),
  ]),
  circ("ce-trans-a1", "analyze", ["Carga de um capacitor", "Charging a capacitor"], 30, {
    brief: [
      "Em t = 0 uma fonte de **{Vs}V** é ligada a **R1 = {R1}Ω** em série com um capacitor de **1 µF** descarregado. Ache a constante de tempo e a tensão em `out` depois de um τ.",
      "At t = 0 a **{Vs}V** source is connected to **R1 = {R1}Ω** in series with an uncharged **1 µF** capacitor. Find the time constant and the voltage at `out` after one τ.",
    ],
    hint: ["τ = R · C. Em t = τ, v = Vs · (1 − e⁻¹) = 0,632 · Vs.", "τ = R · C. At t = τ, v = Vs · (1 − e⁻¹) = 0.632 · Vs."],
    cir: carga,
    vars: { Vs: [5, 9, 12], R1: [1000, 2200, 4700, 10000] },
    asks: [
      { id: "tau", label: ["A constante de tempo, τ", "The time constant, τ"], unit: "s", expr: "val(R1)*val(C1)" },
      { id: "v1", label: ["A tensão em `out` em t = τ", "The voltage at `out` at t = τ"], unit: "V", expr: "vt(out; val(R1)*val(C1))" },
      { id: "t90", label: ["O tempo para chegar a 90% de {Vs}V", "The time to reach 90% of {Vs}V"], unit: "s", expr: "2.302585*val(R1)*val(C1)" },
    ],
  }),
  circ("ce-trans-a2", "analyze", ["Descarga de um capacitor", "Discharging a capacitor"], 30, {
    brief: [
      "Um capacitor de **{C1}F** carregado com **{V0}V** é ligado a **R1 = {R1}Ω**. Quanto resta de tensão depois de dois τ?",
      "A **{C1}F** capacitor charged to **{V0}V** is connected to **R1 = {R1}Ω**. How much voltage is left after two τ?",
    ],
    hint: ["v(t) = V0 · e^(−t/τ). Em t = 2τ, v = V0 · e⁻² = 0,135 · V0.", "v(t) = V0 · e^(−t/τ). At t = 2τ, v = V0 · e⁻² = 0.135 · V0."],
    cir: descarga,
    vars: { C1: [1e-6], V0: [5, 10, 12], R1: [1000, 2200, 4700] },
    asks: [
      { id: "tau", label: ["A constante de tempo, τ", "The time constant, τ"], unit: "s", expr: "val(R1)*val(C1)" },
      { id: "v2", label: ["A tensão em `out` depois de 2τ", "The voltage at `out` after 2τ"], unit: "V", expr: "vt(out; 2*val(R1)*val(C1))" },
    ],
  }),
]);
