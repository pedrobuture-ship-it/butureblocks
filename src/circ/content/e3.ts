// Eletrônica 1, módulo 3: transistores de efeito de campo (MOSFET e JFET).
import { choice, circ, lesson, mod, num, quiz } from "./h";
import { stage } from "./topo";

const mos = stage({ dev: "M", vcc: "{Vcc}", r1: "{R1}", r2: "{R2}", rd: "{RD}", rs: "{RS}", p: "model=generic vt=2 k=2m lambda=0" });
const jf = stage({ dev: "J", vcc: "{Vcc}", r2: "1Meg", rd: "{RD}", rs: "{RS}", p: "model=generic idss=8m vp=-3 lambda=0" });

export const fet = mod("e1-fet", ["Transistores de efeito de campo", "Field-effect transistors"], [
  lesson(
    "e1-fet-1",
    ["MOSFET e JFET", "MOSFET and JFET"],
    [
      `Nos FETs, a **tensão** da porta (G) controla a corrente do dreno (D) à fonte (S). A porta não puxa corrente em CC: a impedância de entrada é enorme.\n\n## MOSFET de canal N (enriquecimento)\n\nTem uma tensão de limiar V_t. Com ¦V_GS < V_t¦ está **cortado**.\n\n- **Saturação** (¦V_DS ≥ V_GS − V_t¦): ¦I_D = (k/2) · (V_GS − V_t)²¦. Aqui o FET amplifica.\n- **Triodo** (¦V_DS < V_GS − V_t¦): comporta-se como um resistor controlado; é o modo "chave ligada".\n\nA constante k (A/V²) depende do tamanho do canal.\n\n## JFET de canal N (depleção)\n\nConduz com V_GS = 0 e é "pinçado" por V_GS negativo até V_P (tensão de pinçamento, negativa).\n\n¦I_D = I_DSS · (1 − V_GS / V_P)²¦ na saturação.\n\nA polarização automática liga a porta ao terra por R_G e põe R_S na fonte: ¦V_GS = −I_D · R_S¦.\n\n## Polarização do MOSFET\n\nIgual à do BJT: divisor na porta e R_S na fonte. Como não há corrente de porta, o divisor dá exatamente ¦V_G = V_DD · R2/(R1+R2)¦, e a equação ¦I_D = (k/2) · (V_G − I_D·R_S − V_t)²¦ vira uma quadrática em I_D (fica com a raiz que dá V_GS > V_t).`,
      `In FETs, the gate (G) **voltage** controls the drain (D) to source (S) current. The gate draws no DC current: the input impedance is huge.\n\n## N-channel MOSFET (enhancement)\n\nIt has a threshold voltage V_t. With ¦V_GS < V_t¦ it is **cut off**.\n\n- **Saturation** (¦V_DS ≥ V_GS − V_t¦): ¦I_D = (k/2) · (V_GS − V_t)²¦. Here the FET amplifies.\n- **Triode** (¦V_DS < V_GS − V_t¦): it behaves like a controlled resistor; this is the "switch on" mode.\n\nThe constant k (A/V²) depends on the channel size.\n\n## N-channel JFET (depletion)\n\nIt conducts at V_GS = 0 and is "pinched off" by a negative V_GS down to V_P (the pinch-off voltage, negative).\n\n¦I_D = I_DSS · (1 − V_GS / V_P)²¦ in saturation.\n\nSelf-bias ties the gate to ground through R_G and puts R_S on the source: ¦V_GS = −I_D · R_S¦.\n\n## Biasing the MOSFET\n\nSame as the BJT: a divider on the gate and R_S on the source. With no gate current, the divider gives exactly ¦V_G = V_DD · R2/(R1+R2)¦, and the equation ¦I_D = (k/2) · (V_G − I_D·R_S − V_t)²¦ becomes a quadratic in I_D (keep the root giving V_GS > V_t).`,
    ],
    10,
  ),
  quiz("e1-fet-q1", ["Quiz: FETs", "Quiz: FETs"], [
    num(["Um MOSFET tem k = 2 mA/V², V_t = 2 V e V_GS = 4 V, em saturação. Qual a I_D em **miliampères**?", "A MOSFET has k = 2 mA/V², V_t = 2 V and V_GS = 4 V, in saturation. What is I_D in **milliamps**?"], 4, ["I_D = (k/2)(V_GS − V_t)² = 1m · 4 = 4 mA.", "I_D = (k/2)(V_GS − V_t)² = 1m · 4 = 4 mA."]),
    choice(["Qual a corrente da porta de um MOSFET em CC?", "What is a MOSFET's gate current at DC?"], [["Praticamente zero", "Practically zero"], ["I_D/β", "I_D/β"], ["Igual a I_D", "Equal to I_D"], ["Depende de V_DS", "Depends on V_DS"]], 0, ["A porta é isolada por óxido.", "The gate is insulated by oxide."]),
    choice(["Um MOSFET com V_GS abaixo de V_t está…", "A MOSFET with V_GS below V_t is…"], [["Cortado", "Cut off"], ["Em saturação", "In saturation"], ["Em triodo", "In triode"], ["Queimado", "Burnt out"]], 0, ["Sem canal formado, não há corrente de dreno.", "With no channel formed there is no drain current."]),
    choice(["Num JFET com polarização automática, o V_GS é…", "In a self-biased JFET, V_GS is…"], [["Negativo (−I_D·R_S)", "Negative (−I_D·R_S)"], ["Positivo", "Positive"], ["Zero", "Zero"], ["Igual a V_DD", "Equal to V_DD"]], 0, ["A porta está em 0 V e a fonte sobe I_D·R_S: V_GS = −I_D·R_S.", "The gate is at 0 V and the source rises by I_D·R_S: V_GS = −I_D·R_S."]),
  ]),
  circ("e1-fet-a1", "analyze", ["Polarização do MOSFET", "Biasing the MOSFET"], 45, {
    brief: [
      "Um MOSFET (V_t = 2 V, k = 2 mA/V², sem efeito de comprimento de canal) é polarizado com V_DD = **{Vcc}V**, R1 = **{R1}Ω**, R2 = **{R2}Ω**, R_D = **{RD}Ω** e R_S = **{RS}Ω**. Calcule V_G, I_D e V_DS.",
      "A MOSFET (V_t = 2 V, k = 2 mA/V², no channel-length effect) is biased with V_DD = **{Vcc}V**, R1 = **{R1}Ω**, R2 = **{R2}Ω**, R_D = **{RD}Ω** and R_S = **{RS}Ω**. Compute V_G, I_D and V_DS.",
    ],
    hint: ["V_G = Vdd·R2/(R1+R2). Resolva I_D = 1m·(V_G − I_D·R_S − 2)² (quadrática). V_DS = Vdd − I_D·(R_D + R_S).", "V_G = Vdd·R2/(R1+R2). Solve I_D = 1m·(V_G − I_D·R_S − 2)² (quadratic). V_DS = Vdd − I_D·(R_D + R_S)."],
    cir: mos,
    vars: { Vcc: [12, 15], R1: [100000, 120000], R2: [47000, 56000], RD: [2200, 3300], RS: [1000, 1500] },
    asks: [
      { id: "vg", label: ["A tensão na porta, V_G", "The gate voltage, V_G"], unit: "V", expr: "v(g)" },
      { id: "id", label: ["A corrente de dreno, I_D", "The drain current, I_D"], unit: "A", expr: "i(M1;d)" },
      { id: "vds", label: ["A tensão V_DS", "The voltage V_DS"], unit: "V", expr: "v(d; s)", tol: 0.04 },
    ],
  }),
  circ("e1-fet-a2", "analyze", ["JFET com polarização automática", "Self-biased JFET"], 45, {
    brief: [
      "Um JFET (I_DSS = 8 mA, V_P = −3 V) tem a porta ao terra por 1 MΩ, R_S = **{RS}Ω**, R_D = **{RD}Ω** e V_DD = **{Vcc}V**. Ache I_D, V_GS e V_DS.",
      "A JFET (I_DSS = 8 mA, V_P = −3 V) has its gate grounded through 1 MΩ, R_S = **{RS}Ω**, R_D = **{RD}Ω** and V_DD = **{Vcc}V**. Find I_D, V_GS and V_DS.",
    ],
    hint: ["V_GS = −I_D·R_S. Substitua em I_D = 8m·(1 + V_GS/3)² e resolva a quadrática (a raiz com |V_GS| < 3 V). V_DS = V_DD − I_D·(R_D+R_S).", "V_GS = −I_D·R_S. Substitute into I_D = 8m·(1 + V_GS/3)² and solve the quadratic (the root with |V_GS| < 3 V). V_DS = V_DD − I_D·(R_D+R_S)."],
    cir: jf,
    vars: { Vcc: [12, 15], RD: [1800, 2200], RS: [680, 1000] },
    asks: [
      { id: "id", label: ["A corrente de dreno, I_D", "The drain current, I_D"], unit: "A", expr: "i(J1;d)" },
      { id: "vgs", label: ["A tensão V_GS", "The voltage V_GS"], unit: "V", expr: "v(g; s)", tol: 0.04 },
      { id: "vds", label: ["A tensão V_DS", "The voltage V_DS"], unit: "V", expr: "v(d; s)", tol: 0.04 },
    ],
  }),
]);
