// Eletrônica 1, módulo 2: o transistor bipolar (BJT): regiões, chave e polarização.
import { choice, circ, lesson, mod, num, quiz } from "./h";
import { bjtSwitch, stage } from "./topo";

const chave = bjtSwitch({ vcc: "{Vcc}", vin: "{Vin}", rb: "{RB}", rc: "{RC}" });
const comRB = bjtSwitch({ vcc: "5", vin: "{Vin}", rb: "4.7k", rc: "330", led: true });
const semRB = comRB.replace("RB R 4,8 r0 4.7k\n", "");
const semTerra = comRB.replace("W 12,10 12,12\n", "");
const bias = stage({ vcc: "{Vcc}", r1: "{R1}", r2: "{R2}", rd: "{RC}", rs: "{RE}", p: "model=simple beta=100 vbe=0.7 vcesat=0.2" });

export const bjt = mod("e1-bjt", ["Transistor bipolar (BJT)", "Bipolar transistor (BJT)"], [
  lesson(
    "e1-bjt-1",
    ["O BJT: regiões e a chave", "The BJT: regions and the switch"],
    [
      `O transistor bipolar tem três terminais: **base** (B), **coletor** (C) e **emissor** (E). Uma pequena corrente de base controla uma corrente bem maior de coletor.\n\n## Regiões de operação (NPN)\n\n| Região | Condição | O que acontece |\n|---|---|---|\n| Corte | V_BE < 0,7 V | I_B = 0, I_C = 0: chave aberta |\n| Ativa | V_BE ≈ 0,7 V e V_CE > 0,2 V | I_C = β · I_B: amplifica |\n| Saturação | V_CE ≈ 0,2 V | I_C < β · I_B: chave fechada |\n\nO ganho de corrente é β (também chamado h_FE), tipicamente 100 a 300. E vale sempre: ¦I_E = I_C + I_B¦.\n\n## O BJT como chave\n\nPara ligar uma carga (um LED, um relé), deixe o transistor ir à saturação: dê base **mais** corrente do que a carga precisa dividida por β.\n\n¦I_C(sat) ≈ (V_CC − V_CE(sat)) / R_C¦\n¦I_B = (V_in − 0,7) / R_B¦ deve ser bem maior que ¦I_C(sat) / β¦\n\nNa saturação, V_CE ≈ 0,2 V. No corte, V_CE = V_CC.\n\n## PNP\n\nÉ o espelho do NPN: as polaridades e os sentidos das correntes se invertem.`,
      `The bipolar transistor has three terminals: **base** (B), **collector** (C) and **emitter** (E). A small base current controls a much larger collector current.\n\n## Operating regions (NPN)\n\n| Region | Condition | What happens |\n|---|---|---|\n| Cutoff | V_BE < 0.7 V | I_B = 0, I_C = 0: open switch |\n| Active | V_BE ≈ 0.7 V and V_CE > 0.2 V | I_C = β · I_B: amplifies |\n| Saturation | V_CE ≈ 0.2 V | I_C < β · I_B: closed switch |\n\nThe current gain is β (also h_FE), typically 100 to 300. And always: ¦I_E = I_C + I_B¦.\n\n## The BJT as a switch\n\nTo turn on a load (an LED, a relay), drive the transistor into saturation: give the base **more** current than the load needs divided by β.\n\n¦I_C(sat) ≈ (V_CC − V_CE(sat)) / R_C¦\n¦I_B = (V_in − 0.7) / R_B¦ must be well above ¦I_C(sat) / β¦\n\nIn saturation, V_CE ≈ 0.2 V. In cutoff, V_CE = V_CC.\n\n## PNP\n\nIt is the mirror of the NPN: polarities and current directions are reversed.`,
    ],
    10,
  ),
  lesson(
    "e1-bjt-2",
    ["Polarização por divisor de base", "Voltage-divider biasing"],
    [
      `Para amplificar, o transistor tem de ficar na região **ativa**, num ponto de operação (**ponto Q**) estável. O circuito clássico usa um divisor R1/R2 na base e um resistor R_E no emissor.\n\n## Passo a passo\n\n1. **Thévenin da base**: ¦V_th = V_CC · R2 / (R1 + R2)¦ e ¦R_th = R1 || R2¦.\n2. **Malha da base**: ¦V_th = I_B · R_th + 0,7 + I_E · R_E¦ com ¦I_E = (β+1) · I_B¦.\n3. Isolando: ¦I_B = (V_th − 0,7) / (R_th + (β+1) · R_E)¦ e ¦I_C = β · I_B¦.\n4. **Malha do coletor**: ¦V_CE = V_CC − I_C · R_C − I_E · R_E¦.\n\nSe V_CE ficar entre uns poucos volts e V_CC, o transistor está na região ativa.\n\n## Por que R_E?\n\nSe β muda (com o transistor ou com a temperatura), I_C quase não muda: R_E dá **realimentação** e estabiliza o ponto Q. Regra de projeto: R_th ≪ (β+1)·R_E.\n\nCom o divisor "duro", ¦I_C ≈ (V_th − 0,7) / R_E¦, uma aproximação rápida.`,
      `To amplify, the transistor must sit in the **active** region at a stable operating point (the **Q point**). The classic circuit uses an R1/R2 divider at the base and an emitter resistor R_E.\n\n## Step by step\n\n1. **Base Thévenin**: ¦V_th = V_CC · R2 / (R1 + R2)¦ and ¦R_th = R1 || R2¦.\n2. **Base loop**: ¦V_th = I_B · R_th + 0.7 + I_E · R_E¦ with ¦I_E = (β+1) · I_B¦.\n3. Solving: ¦I_B = (V_th − 0.7) / (R_th + (β+1) · R_E)¦ and ¦I_C = β · I_B¦.\n4. **Collector loop**: ¦V_CE = V_CC − I_C · R_C − I_E · R_E¦.\n\nIf V_CE falls between a few volts and V_CC, the transistor is in the active region.\n\n## Why R_E?\n\nIf β changes (from part to part or with temperature), I_C barely moves: R_E gives **feedback** and stabilises the Q point. Design rule: R_th ≪ (β+1)·R_E.\n\nWith a "stiff" divider, ¦I_C ≈ (V_th − 0.7) / R_E¦, a quick approximation.`,
    ],
    10,
  ),
  quiz("e1-bjt-q1", ["Quiz: BJT", "Quiz: BJT"], [
    num(["Um BJT com β = 100 e I_B = 50 µA na região ativa. Qual a I_C em **miliampères**?", "A BJT with β = 100 and I_B = 50 µA in the active region. What is I_C in **milliamps**?"], 5, ["I_C = β · I_B = 100 · 50 µA = 5 mA.", "I_C = β · I_B = 100 · 50 µA = 5 mA."]),
    choice(["Qual a tensão V_CE de um transistor saturado (aproximada)?", "What is the V_CE of a saturated transistor (approximately)?"], [["0,2 V", "0.2 V"], ["0,7 V", "0.7 V"], ["V_CC", "V_CC"], ["5 V", "5 V"]], 0, ["Saturado, o transistor é uma chave fechada: V_CE ≈ 0,2 V.", "Saturated, the transistor is a closed switch: V_CE ≈ 0.2 V."]),
    choice(["Em qual região o transistor funciona como amplificador?", "In which region does the transistor work as an amplifier?"], [["Ativa", "Active"], ["Corte", "Cutoff"], ["Saturação", "Saturation"], ["Qualquer uma", "Any of them"]], 0, ["Só na região ativa I_C é proporcional a I_B.", "Only in the active region is I_C proportional to I_B."]),
    choice(["Para que serve o resistor de emissor na polarização?", "What is the emitter resistor for in biasing?"], [["Estabilizar o ponto Q (realimentação)", "Stabilising the Q point (feedback)"], ["Aumentar β", "Raising β"], ["Reduzir V_CC", "Lowering V_CC"], ["Nada", "Nothing"]], 0, ["Se I_C sobe, a queda em R_E sobe e reduz V_BE, puxando I_C de volta.", "If I_C rises, the drop across R_E rises and reduces V_BE, pulling I_C back."]),
  ]),
  circ("e1-bjt-a1", "analyze", ["Chave com transistor", "Transistor switch"], 30, {
    brief: [
      "Um NPN (β = 100, V_BE = 0,7 V, V_CE(sat) = 0,2 V) liga uma carga **RC = {RC}Ω** a uma fonte de **{Vcc}V**. A entrada é de **{Vin}V** com **RB = {RB}Ω**. O transistor está saturado. Calcule I_B, I_C e V_CE.",
      "An NPN (β = 100, V_BE = 0.7 V, V_CE(sat) = 0.2 V) switches a load **RC = {RC}Ω** from a **{Vcc}V** supply. The input is **{Vin}V** through **RB = {RB}Ω**. The transistor is saturated. Compute I_B, I_C and V_CE.",
    ],
    hint: ["I_B = (Vin − 0,7)/RB. Saturado: V_CE = 0,2 V e I_C = (Vcc − 0,2)/RC (menor que β·I_B).", "I_B = (Vin − 0.7)/RB. Saturated: V_CE = 0.2 V and I_C = (Vcc − 0.2)/RC (below β·I_B)."],
    cir: chave,
    vars: { Vcc: [5, 9, 12], Vin: [5], RB: [2200, 4700], RC: [330, 470, 1000] },
    asks: [
      { id: "ib", label: ["A corrente de base, I_B", "The base current, I_B"], unit: "A", expr: "i(RB)" },
      { id: "ic", label: ["A corrente de coletor, I_C", "The collector current, I_C"], unit: "A", expr: "i(Q1;c)" },
      { id: "vce", label: ["A tensão V_CE", "The voltage V_CE"], unit: "V", expr: "v(c)" },
    ],
  }),
  circ("e1-bjt-a2", "analyze", ["Polarização por divisor", "Divider biasing"], 45, {
    brief: [
      "Calcule o ponto de operação do transistor (β = 100, V_BE = 0,7 V): V_CC = **{Vcc}V**, R1 = **{R1}Ω**, R2 = **{R2}Ω**, RC = **{RC}Ω**, RE = **{RE}Ω**.",
      "Compute the transistor's operating point (β = 100, V_BE = 0.7 V): V_CC = **{Vcc}V**, R1 = **{R1}Ω**, R2 = **{R2}Ω**, RC = **{RC}Ω**, RE = **{RE}Ω**.",
    ],
    hint: ["V_th = Vcc·R2/(R1+R2), R_th = R1||R2, I_B = (V_th − 0,7)/(R_th + 101·RE), I_C = 100·I_B, V_CE = Vcc − I_C·RC − I_E·RE.", "V_th = Vcc·R2/(R1+R2), R_th = R1||R2, I_B = (V_th − 0.7)/(R_th + 101·RE), I_C = 100·I_B, V_CE = Vcc − I_C·RC − I_E·RE."],
    cir: bias,
    vars: { Vcc: [12, 15], R1: [47000, 56000], R2: [10000, 12000], RC: [2200, 3300], RE: [1000, 1500] },
    asks: [
      { id: "vth", label: ["A tensão de Thévenin da base, V_th", "The base Thévenin voltage, V_th"], unit: "V", expr: "Vcc*R2/(R1+R2)" },
      { id: "ic", label: ["A corrente de coletor, I_C", "The collector current, I_C"], unit: "A", expr: "i(Q1;c)" },
      { id: "vce", label: ["A tensão V_CE", "The voltage V_CE"], unit: "V", expr: "v(c; e)", tol: 0.04 },
    ],
  }),
  circ("e1-bjt-d1", "design", ["Resistor de base do LED", "Base resistor for the LED"], 40, {
    brief: [
      "O transistor liga um LED a 5 V (resistor de 330 Ω no coletor). A entrada `in` vai a **{Vin}V**. Falta o resistor de base (o vão entre o rótulo `in` e a base). Coloque-o para o transistor **saturar** (V_CE baixo) sem gastar mais de 3 mA da entrada.",
      "The transistor switches an LED from 5 V (330 Ω in the collector). The input `in` goes to **{Vin}V**. The base resistor is missing (the gap between the `in` label and the base). Place it so the transistor **saturates** (low V_CE) without drawing more than 3 mA from the input.",
    ],
    hint: ["O LED pede ~9 mA no coletor, então I_B precisa ser bem maior que 9m/100 = 90 µA. Entre 1,5k e 20k serve. Arraste um resistor para o vão.", "The LED needs ~9 mA in the collector, so I_B must be well above 9m/100 = 90 µA. Between 1.5k and 20k works. Drag a resistor into the gap."],
    cir: semRB,
    vars: { Vin: [3.3, 5] },
    allowed: ["V", "R", "LED", "Q", "GND"],
    checks: [
      { label: ["O transistor satura: V_CE (`v(c)`) abaixo de 0,3 V", "The transistor saturates: V_CE (`v(c)`) below 0.3 V"], expr: "v(c)", max: "0.3" },
      { label: ["A entrada fornece no máximo 3 mA", "The input supplies at most 3 mA"], expr: "i(VIN)", max: "0.003" },
    ],
    solution: comRB,
  }),
  circ("e1-bjt-f1", "fix", ["O transistor que não liga", "The transistor that will not turn on"], 30, {
    brief: [
      "O LED devia acender quando `in` vai a **{Vin}V**, mas está apagado e o coletor fica em 5 V. Algo está desligado. Ache o fio que falta e conserte.",
      "The LED should light when `in` goes to **{Vin}V**, but it is off and the collector sits at 5 V. Something is disconnected. Find the missing wire and fix it.",
    ],
    hint: ["Olhe o emissor do transistor: ele precisa chegar ao terra. Ligue o emissor ao símbolo de terra com um fio.", "Look at the transistor's emitter: it has to reach ground. Wire the emitter to the ground symbol."],
    cir: semTerra,
    vars: { Vin: [3.3, 5] },
    checks: [{ label: ["O transistor conduz: `v(c)` abaixo de 0,3 V", "The transistor conducts: `v(c)` below 0.3 V"], expr: "v(c)", max: "0.3" }],
    solution: comRB,
  }),
]);
