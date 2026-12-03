// Circuitos elétricos 2: as leis de Kirchhoff e as associações de resistores.
import { ladder, P, S } from "./lay";
import { choice, circ, lesson, mod, num, quiz } from "./h";

const paralelo = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}", { lab: "a" }), P("R", "R2", "{R2}"), P("R", "R3", "{R3}")]);
const curto = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}", { lab: "out" }), P("R", "R2", "{R2}")], ["W 12,2 12,6"]);
const curtoOk = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}", { lab: "out" }), P("R", "R2", "{R2}")]);

export const kirchhoff = mod("ce-kirch", ["Kirchhoff e associações", "Kirchhoff and combinations"], [
  lesson(
    "ce-kirch-1",
    ["As leis de Kirchhoff", "Kirchhoff's laws"],
    [
      `Duas regras resolvem qualquer circuito de resistores.\n\n## Lei das correntes (LKC)\n\nEm cada nó, a soma das correntes que entram é igual à soma das que saem. A carga não some nem se acumula num ponto.\n\n## Lei das tensões (LKT)\n\nAo percorrer uma malha fechada, a soma das tensões é zero: o que a fonte "sobe", os componentes "descem".\n\n¦12 V − V_R1 − V_R2 = 0¦\n\n## Associações\n\n- **Em série** (mesma corrente): ¦R_eq = R1 + R2¦. A tensão se divide: ¦V_R2 = Vs · R2 / (R1 + R2)¦.\n- **Em paralelo** (mesma tensão): ¦1/R_eq = 1/R1 + 1/R2¦, ou, para dois resistores, ¦R_eq = R1·R2 / (R1+R2)¦. A corrente se divide: o resistor menor leva mais.\n\nNo caderno, o operador ¦||¦ calcula o paralelo: ¦1k || 2k¦ vale 667 Ω.`,
      `Two rules solve any resistor circuit.\n\n## Current law (KCL)\n\nAt every node, the currents entering equal the currents leaving. Charge neither disappears nor piles up at a point.\n\n## Voltage law (KVL)\n\nAround a closed loop, the voltages add to zero: what the source "raises", the components "drop".\n\n¦12 V − V_R1 − V_R2 = 0¦\n\n## Combinations\n\n- **In series** (same current): ¦R_eq = R1 + R2¦. The voltage divides: ¦V_R2 = Vs · R2 / (R1 + R2)¦.\n- **In parallel** (same voltage): ¦1/R_eq = 1/R1 + 1/R2¦, or for two resistors ¦R_eq = R1·R2 / (R1+R2)¦. The current divides: the smaller resistor carries more.\n\nIn the notebook the ¦||¦ operator computes the parallel: ¦1k || 2k¦ is 667 Ω.`,
    ],
    10,
  ),
  quiz("ce-kirch-q1", ["Quiz: série e paralelo", "Quiz: series and parallel"], [
    num(["Dois resistores de 100 Ω em paralelo. Qual a resistência equivalente, em ohms?", "Two 100 Ω resistors in parallel. What is the equivalent resistance, in ohms?"], 50, ["Dois iguais em paralelo dão metade: 50 Ω.", "Two equal resistors in parallel give half: 50 Ω."]),
    num(["R1 = 1 kΩ em série com R2 = 3 kΩ, com 8 V. Quantos **volts** caem em R2?", "R1 = 1 kΩ in series with R2 = 3 kΩ, across 8 V. How many **volts** drop across R2?"], 6, ["V_R2 = 8 · 3k/4k = 6 V.", "V_R2 = 8 · 3k/4k = 6 V."]),
    choice(["Três correntes chegam a um nó: 2 mA, 3 mA e 1 mA. Uma quarta sai dele. Qual o valor?", "Three currents arrive at a node: 2 mA, 3 mA and 1 mA. A fourth leaves it. What is its value?"], [["6 mA", "6 mA"], ["4 mA", "4 mA"], ["0 mA", "0 mA"], ["2 mA", "2 mA"]], 0, ["LKC: o que sai é a soma do que entra, 2+3+1 = 6 mA.", "KCL: what leaves is the sum of what enters, 2+3+1 = 6 mA."]),
    choice(["Em paralelo, qual resistor leva mais corrente?", "In parallel, which resistor carries more current?"], [["O de menor resistência", "The one with the smaller resistance"], ["O de maior resistência", "The one with the larger resistance"], ["Todos igual", "All the same"], ["Depende da fonte", "Depends on the source"]], 0, ["A tensão é a mesma; I = V/R é maior onde R é menor.", "The voltage is the same; I = V/R is larger where R is smaller."]),
  ]),
  circ("ce-kirch-a1", "analyze", ["Divisor de corrente", "Current divider"], 25, {
    brief: [
      "Uma fonte de **{Vs}V** alimenta **R1 = {R1}Ω**, que se liga a dois resistores em paralelo: **R2 = {R2}Ω** e **R3 = {R3}Ω**.",
      "A **{Vs}V** source feeds **R1 = {R1}Ω**, which connects to two resistors in parallel: **R2 = {R2}Ω** and **R3 = {R3}Ω**.",
    ],
    hint: ["Primeiro o paralelo: Rp = R2 || R3. Depois Req = R1 + Rp e I = Vs / Req. A tensão em `a` é I · Rp.", "First the parallel: Rp = R2 || R3. Then Req = R1 + Rp and I = Vs / Req. The voltage at `a` is I · Rp."],
    cir: paralelo,
    vars: { Vs: [6, 9, 12], R1: [1000, 2200], R2: [1000, 2200, 4700], R3: [1000, 3300, 4700] },
    asks: [
      { id: "req", label: ["A resistência equivalente vista pela fonte", "The equivalent resistance seen by the source"], unit: "Ω", expr: "val(R1) + par(val(R2); val(R3))" },
      { id: "i", label: ["A corrente total, I", "The total current, I"], unit: "A", expr: "i(R1)" },
      { id: "i2", label: ["A corrente em R2", "The current in R2"], unit: "A", expr: "i(R2)" },
    ],
  }),
  circ("ce-kirch-f1", "fix", ["Conserte o curto", "Fix the short"], 25, {
    brief: [
      "Este divisor devia entregar **{Vs}V · R2/(R1+R2)** no nó `out`, mas lê quase **0 V**. Há um fio onde não deveria haver. Encontre e apague.",
      "This divider should deliver **{Vs}V · R2/(R1+R2)** at node `out`, but it reads almost **0 V**. A wire is where none should be. Find it and delete it.",
    ],
    hint: ["Procure um fio ligando os dois terminais de um mesmo resistor. Clique nele e aperte Delete.", "Look for a wire joining the two terminals of one resistor. Click it and press Delete."],
    cir: curto,
    vars: { Vs: [6, 9, 12], R1: [1000, 2200], R2: [1000, 2200, 4700] },
    checks: [{ label: ["`v(out)` bate com o divisor (±2%)", "`v(out)` matches the divider (±2%)"], expr: "v(out)", min: "Vs*R2/(R1+R2)*0.98", max: "Vs*R2/(R1+R2)*1.02" }],
    solution: curtoOk,
  }),
]);
