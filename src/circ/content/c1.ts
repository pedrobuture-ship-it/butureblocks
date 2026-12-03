// Circuitos elétricos 1: tensão, corrente, resistência e a lei de Ohm.
import { ladder, P, S } from "./lay";
import { choice, circ, lesson, mod, num, quiz } from "./h";

const divisor = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}", { lab: "a" }), P("R", "R2", "{R2}")]);
const start = "V1 V 0,2 r90 {Vs}\nW 0,0 0,2\nW 0,6 0,8\nGND1 GND 0,8 r0\n";

export const fundamentos = mod("ce-fund", ["Tensão, corrente e a lei de Ohm", "Voltage, current and Ohm's law"], [
  lesson(
    "ce-fund-1",
    ["Tensão, corrente e resistência", "Voltage, current and resistance"],
    [
      `Todo circuito conta uma história com três personagens.\n\n- **Tensão** (V, em volts): a "pressão" elétrica entre dois pontos. É sempre medida *entre* dois pontos: V_AB é o potencial de A menos o de B.\n- **Corrente** (I, em ampères): quantas cargas passam por um ponto a cada segundo. Por convenção, vai do + para o − por fora da fonte.\n- **Resistência** (R, em ohms, Ω): a dificuldade que o material impõe à passagem da corrente.\n\n## A lei de Ohm\n\n¦V = R · I¦\n\nSe você conhece duas das grandezas, a terceira vem de graça: ¦I = V / R¦ e ¦R = V / I¦.\n\n## Potência\n\nA potência (watts) que um componente consome é ¦P = V · I¦. Combinada com Ohm: ¦P = R · I²¦ e ¦P = V² / R¦.\n\n## O caderno\n\nNo caderno ao lado, faça as contas como faria no papel: digitando ou com a caneta. O app **não calcula por você**: ele só confere a resposta que você escrever. Responda só com o número, e os prefixos de engenharia valem: ¦2,2k¦ é 2200, ¦4k7¦ é 4700, ¦100u¦ é 0,0001.\n\nA bancada do outro lado mostra o circuito e, depois que você conferir sua resposta, libera os instrumentos.`,
      `Every circuit tells a story with three characters.\n\n- **Voltage** (V, volts): the electrical "pressure" between two points. It is always measured *between* two points: V_AB is the potential of A minus that of B.\n- **Current** (I, amperes): how much charge passes a point each second. By convention it flows from + to − outside the source.\n- **Resistance** (R, ohms, Ω): how much the material resists the current.\n\n## Ohm's law\n\n¦V = R · I¦\n\nKnow two of the quantities and the third comes free: ¦I = V / R¦ and ¦R = V / I¦.\n\n## Power\n\nThe power (watts) a component consumes is ¦P = V · I¦. With Ohm: ¦P = R · I²¦ and ¦P = V² / R¦.\n\n## The notebook\n\nIn the notebook beside this, work the calculations as you would on paper: typing or with the pen. The app **does not calculate for you**: it only checks the answer you write. Answer with just the number; engineering prefixes work: ¦2.2k¦ is 2200, ¦4k7¦ is 4700, ¦100u¦ is 0.0001.\n\nThe bench on the other side shows the circuit and, once you have checked your answer, unlocks the instruments.`,
    ],
    10,
  ),
  quiz("ce-fund-q1", ["Quiz: Ohm e potência", "Quiz: Ohm and power"], [
    num(["Um resistor de 100 Ω está ligado a 5 V. Quantos **miliampères** passam por ele?", "A 100 Ω resistor is across 5 V. How many **milliamps** flow through it?"], 50, ["I = 5 / 100 = 0,05 A = 50 mA.", "I = 5 / 100 = 0.05 A = 50 mA."]),
    num(["Qual a potência, em **watts**, dissipada por um resistor de 10 Ω com 2 A?", "What power, in **watts**, does a 10 Ω resistor dissipate at 2 A?"], 40, ["P = R·I² = 10 · 4 = 40 W.", "P = R·I² = 10 · 4 = 40 W."]),
    choice(["Se a tensão sobre um resistor dobra, o que acontece com a corrente?", "If the voltage across a resistor doubles, what happens to the current?"], [["Dobra", "It doubles"], ["Cai pela metade", "It halves"], ["Fica igual", "It stays the same"], ["Quadruplica", "It quadruples"]], 0, ["I = V/R: a corrente é proporcional à tensão.", "I = V/R: current is proportional to voltage."]),
    choice(["A potência de um resistor com a tensão dobrada:", "The power of a resistor with doubled voltage:"], [["Dobra", "Doubles"], ["Quadruplica", "Quadruples"], ["Fica igual", "Stays the same"], ["Cai pela metade", "Halves"]], 1, ["P = V²/R: dobrar V multiplica P por 4.", "P = V²/R: doubling V multiplies P by 4."]),
  ]),
  circ("ce-fund-a1", "analyze", ["Divisor de tensão", "Voltage divider"], 20, {
    brief: [
      "Uma fonte de **{Vs}V** alimenta dois resistores em série, **R1 = {R1}Ω** e **R2 = {R2}Ω** (o circuito ao lado). Use o caderno para calcular.",
      "A **{Vs}V** source feeds two resistors in series, **R1 = {R1}Ω** and **R2 = {R2}Ω** (the circuit beside this). Use the notebook to work it out.",
    ],
    hint: ["A corrente é a mesma nos dois: I = Vs / (R1 + R2). Depois V = R · I.", "The current is the same through both: I = Vs / (R1 + R2). Then V = R · I."],
    cir: divisor,
    vars: { Vs: [5, 9, 12, 15], R1: [1000, 2200, 3300], R2: [1000, 2200, 4700] },
    asks: [
      { id: "i", label: ["A corrente do circuito, I", "The circuit current, I"], unit: "A", expr: "i(R1)" },
      { id: "va", label: ["A tensão no nó **a** (sobre R2)", "The voltage at node **a** (across R2)"], unit: "V", expr: "v(a)" },
      { id: "p", label: ["A potência dissipada em R1", "The power dissipated in R1"], unit: "W", expr: "p(R1)" },
    ],
  }),
  circ("ce-fund-d1", "design", ["Monte um divisor ao meio", "Build a divider in half"], 25, {
    brief: [
      "A fonte de **{Vs}V** já está na bancada. Monte um divisor de tensão com dois resistores iguais e ponha o rótulo `out` no ponto do meio.\\n\\nO circuito deve entregar metade da tensão da fonte em `out`, sem gastar mais que 2 mA da fonte.",
      "The **{Vs}V** source is already on the bench. Build a voltage divider with two equal resistors and put the label `out` on the middle point.\\n\\nThe circuit must deliver half the source voltage at `out`, without drawing more than 2 mA from the source.",
    ],
    hint: ["Arraste dois resistores da paleta, ligue-os em série com fios e use o componente Rótulo para nomear o nó do meio. Para 2 mA com {Vs}V, a soma dos dois deve passar de Vs/2m.", "Drag two resistors from the palette, wire them in series, and use the Label component to name the middle node. For 2 mA with {Vs}V, the sum of the two must exceed Vs/2m."],
    cir: start,
    vars: { Vs: [6, 10, 12] },
    allowed: ["V", "R", "GND"],
    checks: [
      { label: ["`v(out)` é metade da fonte (±2%)", "`v(out)` is half the source (±2%)"], expr: "v(out)", min: "Vs*0.49", max: "Vs*0.51" },
      { label: ["A fonte entrega no máximo 2 mA", "The source delivers at most 2 mA"], expr: "i(V1)", min: "0.00001", max: "0.002" },
    ],
    solution: ladder([P("V", "V1", "{Vs}"), S("R", "R1", "10k", { lab: "out" }), P("R", "R2", "10k")]),
  }),
]);
