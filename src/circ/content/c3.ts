// Circuitos elétricos 3: Thévenin, Norton e superposição.
import { ladder, P, S } from "./lay";
import { choice, circ, lesson, mod, num, quiz } from "./h";

const thev = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}", { lab: "a" }), P("R", "R2", "{R2}"), P("R", "RL", "{RL}")]);
const super2 = ladder([P("V", "V1", "{Va}"), S("R", "R1", "{R1}"), P("R", "R2", "{R2}", { lab: "a" }), S("R", "R3", "{R3}"), P("V", "V2", "{Vb}")]);

export const teoremas = mod("ce-teor", ["Thévenin, Norton e superposição", "Thévenin, Norton and superposition"], [
  lesson(
    "ce-teor-1",
    ["Thévenin, Norton e superposição", "Thévenin, Norton and superposition"],
    [
      `Circuitos grandes ficam pequenos quando você escolhe bem o ponto de vista.\n\n## Thévenin\n\nVisto de dois terminais, qualquer circuito linear equivale a **uma fonte V_th em série com uma resistência R_th**.\n\n- **V_th**: a tensão entre os terminais com a carga **retirada** (circuito aberto).\n- **R_th**: a resistência entre os terminais com as fontes "apagadas" (fonte de tensão vira fio, fonte de corrente vira aberto).\n\nCom a carga de volta: ¦I_L = V_th / (R_th + R_L)¦.\n\n## Norton\n\nO mesmo circuito é uma fonte de corrente ¦I_N = V_th / R_th¦ em paralelo com ¦R_th¦.\n\n## Superposição\n\nEm um circuito linear com várias fontes, a resposta é a **soma** das respostas a cada fonte sozinha, com as outras apagadas. Útil para duas fontes de tensão como a do exercício.\n\n¦v(a) = v(a | só V1) + v(a | só V2)¦`,
      `Big circuits get small when you pick the right viewpoint.\n\n## Thévenin\n\nSeen from two terminals, any linear circuit is equivalent to **a source V_th in series with a resistance R_th**.\n\n- **V_th**: the voltage across the terminals with the load **removed** (open circuit).\n- **R_th**: the resistance between the terminals with the sources "turned off" (a voltage source becomes a wire, a current source becomes an open).\n\nWith the load back: ¦I_L = V_th / (R_th + R_L)¦.\n\n## Norton\n\nThe same circuit is a current source ¦I_N = V_th / R_th¦ in parallel with ¦R_th¦.\n\n## Superposition\n\nIn a linear circuit with several sources, the response is the **sum** of the responses to each source alone, with the others turned off. Handy for two voltage sources like the exercise.\n\n¦v(a) = v(a | V1 only) + v(a | V2 only)¦`,
    ],
    10,
  ),
  quiz("ce-teor-q1", ["Quiz: teoremas", "Quiz: theorems"], [
    num(["Um divisor de 10 V com R1 = R2 = 1 kΩ alimenta uma carga. Qual o V_th visto pela carga, em volts?", "A 10 V divider with R1 = R2 = 1 kΩ feeds a load. What V_th does the load see, in volts?"], 5, ["Sem a carga, o divisor dá 10 · 1k/2k = 5 V.", "Without the load the divider gives 10 · 1k/2k = 5 V."]),
    num(["Para o mesmo divisor, qual o R_th em ohms (fonte apagada)?", "For the same divider, what is R_th in ohms (source off)?"], 500, ["Com a fonte em curto, R1 e R2 ficam em paralelo: 500 Ω.", "With the source shorted, R1 and R2 are in parallel: 500 Ω."]),
    choice(["Para achar R_th, uma fonte de corrente deve ser…", "To find R_th, a current source must be…"], [["Substituída por um circuito aberto", "Replaced by an open circuit"], ["Substituída por um fio", "Replaced by a wire"], ["Dobrada", "Doubled"], ["Mantida", "Kept"]], 0, ["Fonte de corrente apagada = corrente zero = aberto.", "A turned-off current source = zero current = open."]),
    choice(["A superposição vale para…", "Superposition holds for…"], [["Circuitos lineares", "Linear circuits"], ["Qualquer circuito, inclusive com diodos", "Any circuit, including diodes"], ["Só circuitos CA", "Only AC circuits"], ["Só circuitos com uma fonte", "Only single-source circuits"]], 0, ["Diodos e transistores não são lineares: aí a superposição falha.", "Diodes and transistors are not linear: superposition fails there."]),
  ]),
  circ("ce-teor-a1", "analyze", ["Equivalente de Thévenin", "Thévenin equivalent"], 30, {
    brief: [
      "Uma fonte de **{Vs}V** alimenta **R1 = {R1}Ω** e **R2 = {R2}Ω** (em `a`), e a carga **RL = {RL}Ω** está ligada em `a`. Ache o equivalente de Thévenin visto pela carga e a corrente nela.",
      "A **{Vs}V** source feeds **R1 = {R1}Ω** and **R2 = {R2}Ω** (at `a`), and the load **RL = {RL}Ω** is connected at `a`. Find the Thévenin equivalent seen by the load and the current in it.",
    ],
    hint: ["V_th = Vs · R2/(R1+R2) (carga retirada). R_th = R1 || R2. Depois I_L = V_th / (R_th + RL).", "V_th = Vs · R2/(R1+R2) (load removed). R_th = R1 || R2. Then I_L = V_th / (R_th + RL)."],
    cir: thev,
    vars: { Vs: [6, 9, 12, 15], R1: [1000, 2200, 3300], R2: [1000, 2200, 4700], RL: [1000, 4700, 10000] },
    asks: [
      { id: "vth", label: ["A tensão de Thévenin, V_th", "The Thévenin voltage, V_th"], unit: "V", expr: "Vs*R2/(R1+R2)" },
      { id: "rth", label: ["A resistência de Thévenin, R_th", "The Thévenin resistance, R_th"], unit: "Ω", expr: "par(R1; R2)" },
      { id: "il", label: ["A corrente na carga, I_L", "The load current, I_L"], unit: "A", expr: "i(RL)" },
    ],
  }),
  circ("ce-teor-a2", "analyze", ["Duas fontes: superposição", "Two sources: superposition"], 30, {
    brief: [
      "Duas fontes, **Va = {Va}V** e **Vb = {Vb}V**, alimentam o nó `a` por **R1 = {R1}Ω** e **R3 = {R3}Ω**; **R2 = {R2}Ω** liga `a` ao terra. Calcule a tensão em `a` por superposição.",
      "Two sources, **Va = {Va}V** and **Vb = {Vb}V**, feed node `a` through **R1 = {R1}Ω** and **R3 = {R3}Ω**; **R2 = {R2}Ω** connects `a` to ground. Compute the voltage at `a` by superposition.",
    ],
    hint: ["Com só Va ligada (Vb em curto): v1 = Va · (R2||R3) / (R1 + R2||R3). Com só Vb: v2 = Vb · (R2||R1) / (R3 + R2||R1). A resposta é v1 + v2.", "With only Va on (Vb shorted): v1 = Va · (R2||R3) / (R1 + R2||R3). With only Vb: v2 = Vb · (R2||R1) / (R3 + R2||R1). The answer is v1 + v2."],
    cir: super2,
    vars: { Va: [6, 10, 12], Vb: [3, 5, 9], R1: [1000, 2200], R2: [1000, 4700], R3: [1000, 3300] },
    asks: [
      { id: "v1", label: ["A parcela de Va sozinha, v1", "The share from Va alone, v1"], unit: "V", expr: "Va*par(R2; R3)/(R1 + par(R2; R3))" },
      { id: "v2", label: ["A parcela de Vb sozinha, v2", "The share from Vb alone, v2"], unit: "V", expr: "Vb*par(R2; R1)/(R3 + par(R2; R1))" },
      { id: "va", label: ["A tensão total em `a`", "The total voltage at `a`"], unit: "V", expr: "v(a)" },
    ],
  }),
]);
