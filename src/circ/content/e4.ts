// Eletrônica 2, módulo 1: pequenos sinais e o amplificador de emissor comum.
import { choice, circ, lesson, mod, num, quiz } from "./h";
import { stage } from "./topo";

const Q = "model=2N2222";
const amp = (rc: string, rl: string, cs?: string): string => stage({ vcc: "12", r1: "47k", r2: "10k", rd: rc, rs: "1k", p: Q, amp: { rl, ...(cs ? { cs } : {}) } });

export const sinais = mod("e2-sinal", ["Pequenos sinais e emissor comum", "Small signals and common emitter"], [
  lesson(
    "e2-sinal-1",
    ["Do ponto Q ao modelo de pequenos sinais", "From the Q point to the small-signal model"],
    [
      `Um amplificador tem duas vidas: a **CC**, que fixa o ponto de operação (Q), e a **CA**, em que um sinal pequeno oscila em volta dele. Em CA, as fontes CC viram **terra** e o transistor vira um modelo linear.\n\n## Modelo π do BJT\n\nNo ponto Q com corrente de coletor I_C:\n\n- **Transcondutância**: ¦g_m = I_C / V_T¦ (V_T ≈ 25,85 mV). Com 1 mA, g_m ≈ 38,7 mS.\n- **Resistência de entrada**: ¦r_π = β / g_m¦.\n- **Resistência de saída** (efeito Early): ¦r_o = V_A / I_C¦, grande, quase sempre ignorada.\n\nA corrente de coletor de pequenos sinais é ¦i_c = g_m · v_be¦.\n\n## Emissor comum\n\nCom o resistor de emissor **desviado** por um capacitor (um curto em CA):\n\n¦A_v = −g_m · (R_C || R_L)¦\n\nO sinal negativo diz que a saída é **invertida** (fase de 180°). Sem o capacitor de desvio, o resistor de emissor reduz o ganho para ¦A_v ≈ −(R_C || R_L) / (R_E + 1/g_m)¦, mas o torna mais estável e linear.\n\nImpedância de entrada: ¦R_in = R1 || R2 || r_π¦ (com R_E desviado). Os capacitores de acoplamento deixam passar o sinal e bloqueiam a CC; a frequência de corte baixa depende deles.\n\nNo caderno: ¦gm = Ic / VT¦ (VT já é uma constante).`,
      `An amplifier lives two lives: **DC**, which sets the operating (Q) point, and **AC**, where a small signal wiggles around it. In AC, DC sources become **ground** and the transistor becomes a linear model.\n\n## The BJT π model\n\nAt the Q point with collector current I_C:\n\n- **Transconductance**: ¦g_m = I_C / V_T¦ (V_T ≈ 25.85 mV). At 1 mA, g_m ≈ 38.7 mS.\n- **Input resistance**: ¦r_π = β / g_m¦.\n- **Output resistance** (Early effect): ¦r_o = V_A / I_C¦, large, usually ignored.\n\nThe small-signal collector current is ¦i_c = g_m · v_be¦.\n\n## Common emitter\n\nWith the emitter resistor **bypassed** by a capacitor (a short in AC):\n\n¦A_v = −g_m · (R_C || R_L)¦\n\nThe minus sign says the output is **inverted** (180° phase). Without the bypass capacitor, the emitter resistor lowers the gain to ¦A_v ≈ −(R_C || R_L) / (R_E + 1/g_m)¦, but makes it more stable and linear.\n\nInput impedance: ¦R_in = R1 || R2 || r_π¦ (with R_E bypassed). The coupling capacitors pass the signal and block DC; the low cutoff depends on them.\n\nIn the notebook: ¦gm = Ic / VT¦ (VT is already a constant).`,
    ],
    10,
  ),
  quiz("e2-sinal-q1", ["Quiz: pequenos sinais", "Quiz: small signals"], [
    num(["Com I_C = 2 mA e V_T = 25 mV, qual a g_m em **mS** (milissiemens)?", "With I_C = 2 mA and V_T = 25 mV, what is g_m in **mS** (millisiemens)?"], 80, ["g_m = 2m/25m = 0,08 S = 80 mS.", "g_m = 2m/25m = 0.08 S = 80 mS."]),
    num(["Um estágio com g_m = 40 mS, R_C = 5 kΩ e R_L = 5 kΩ (emissor desviado). Qual o módulo do ganho?", "A stage with g_m = 40 mS, R_C = 5 kΩ and R_L = 5 kΩ (emitter bypassed). What is the gain magnitude?"], 100, ["|A_v| = 0,04 · (5k||5k = 2,5k) = 100.", "|A_v| = 0.04 · (5k||5k = 2.5k) = 100."]),
    choice(["A fase da saída de um emissor comum, em relação à entrada, é…", "The output phase of a common emitter, relative to the input, is…"], [["180° (inversora)", "180° (inverting)"], ["0°", "0°"], ["90°", "90°"], ["−45°", "−45°"]], 0, ["Mais v_be → mais I_C → mais queda em R_C → saída desce.", "More v_be → more I_C → more drop across R_C → output falls."]),
    choice(["Para que serve o capacitor em paralelo com R_E?", "What is the capacitor in parallel with R_E for?"], [["Curto-circuitar R_E em CA e recuperar o ganho", "To short R_E in AC and recover the gain"], ["Aumentar a tensão de alimentação", "To raise the supply voltage"], ["Reduzir g_m", "To lower g_m"], ["Filtrar a saída", "To filter the output"]], 0, ["Em CA o emissor vai ao terra; em CC R_E continua estabilizando o ponto Q.", "In AC the emitter goes to ground; in DC R_E still stabilises the Q point."]),
  ]),
  circ("e2-sinal-a1", "analyze", ["Ganho do emissor comum", "Common-emitter gain"], 45, {
    brief: [
      "O amplificador ao lado (transistor 2N2222, polarizado com I_C ≈ **1,4 mA**) tem **R_C = {RC}Ω**, **R_L = {RL}Ω** e o emissor desviado por um capacitor. Calcule g_m, o ganho de tensão e a tensão de pico na saída para uma entrada de 10 mV de pico.",
      "The amplifier beside this (2N2222 transistor biased at I_C ≈ **1.4 mA**) has **R_C = {RC}Ω**, **R_L = {RL}Ω** and the emitter bypassed by a capacitor. Compute g_m, the voltage gain and the peak output voltage for a 10 mV peak input.",
    ],
    hint: ["g_m = I_C / V_T = 1,4 m / 25,85 m. Ganho em módulo: g_m · (R_C || R_L). A saída de pico é o ganho × 10 mV.", "g_m = I_C / V_T = 1.4 m / 25.85 m. Gain magnitude: g_m · (R_C || R_L). The peak output is the gain × 10 mV."],
    cir: `${amp("{RC}", "{RL}", "100u")}.ac 10 10meg 20\n`,
    vars: { RC: [1500, 2200, 3300], RL: [4700, 10000, 22000] },
    asks: [
      { id: "gm", label: ["A transcondutância, g_m", "The transconductance, g_m"], unit: "S", expr: "gm(Q1)", tol: 0.04 },
      { id: "av", label: ["O módulo do ganho, |A_v| (número, sem unidade)", "The gain magnitude, |A_v| (number, no unit)"], unit: "", expr: "gain(out; in; 1k)", tol: 0.07 },
      { id: "vo", label: ["A tensão de pico na saída", "The peak output voltage"], unit: "V", expr: "0.01*gain(out; in; 1k)", tol: 0.07 },
    ],
  }),
  circ("e2-sinal-a2", "analyze", ["Sem o capacitor de desvio", "Without the bypass capacitor"], 45, {
    brief: [
      "O mesmo amplificador, agora **sem** o capacitor de desvio no emissor (R_E = 1 kΩ fica na CA). **R_C = {RC}Ω**, **R_L = {RL}Ω**. Qual é o ganho aproximado?",
      "The same amplifier, now **without** the emitter bypass capacitor (R_E = 1 kΩ stays in AC). **R_C = {RC}Ω**, **R_L = {RL}Ω**. What is the approximate gain?",
    ],
    hint: ["Aproximação: |A_v| ≈ (R_C || R_L) / (R_E + 1/g_m), com g_m ≈ 54 mS (1/g_m ≈ 18 Ω).", "Approximation: |A_v| ≈ (R_C || R_L) / (R_E + 1/g_m), with g_m ≈ 54 mS (1/g_m ≈ 18 Ω)."],
    cir: `${amp("{RC}", "{RL}")}.ac 10 10meg 20\n`,
    vars: { RC: [1500, 2200, 3300], RL: [4700, 10000, 22000] },
    asks: [{ id: "av", label: ["O módulo do ganho, |A_v|", "The gain magnitude, |A_v|"], unit: "", expr: "gain(out; in; 1k)", tol: 0.07 }],
  }),
  circ("e2-sinal-d1", "design", ["Ajuste o ganho", "Tune the gain"], 45, {
    brief: [
      "O amplificador (emissor desviado, R_L = 10 kΩ) precisa de um ganho de módulo próximo de **{G}**. Ajuste o valor do resistor **RC** (clique nele e edite na caixa de propriedades). Meça com o analisador de Bode, ou simule.",
      "The amplifier (emitter bypassed, R_L = 10 kΩ) needs a gain magnitude close to **{G}**. Adjust the value of resistor **RC** (click it and edit in the properties box). Measure with the Bode analyser, or simulate.",
    ],
    hint: ["Com g_m ≈ 54 mS: R_C || R_L ≈ G / 0,054. Resolva R_C (lembre que R_L = 10 kΩ está em paralelo).", "With g_m ≈ 54 mS: R_C || R_L ≈ G / 0.054. Solve for R_C (remember R_L = 10 kΩ is in parallel)."],
    cir: `${amp("1k", "10k", "100u")}.ac 10 10meg 20\n`,
    vars: { G: [40, 60, 80] },
    allowed: ["R", "C", "Q", "V", "VG", "GND", "BODE"],
    checks: [{ label: ["O ganho em 1 kHz fica a ±10% de {G}", "The gain at 1 kHz is within ±10% of {G}"], expr: "gain(out; in; 1k)", min: "G*0.9", max: "G*1.1" }],
    solution: (v) => {
      const g = v.G as number;
      const rp = g / 0.0544; // RC || RL || ro
      const ro = 58e3;
      const rc = 1 / (1 / rp - 1 / 10e3 - 1 / ro);
      return `${amp(String(Math.round(rc)), "10k", "100u")}.ac 10 10meg 20\n`;
    },
  }),
]);
