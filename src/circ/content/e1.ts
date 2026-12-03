// Eletrônica 1, módulo 1: diodos, retificadores, LED e Zener.
import { ladder, P, S } from "./lay";
import { choice, circ, lesson, mod, num, quiz } from "./h";

const D = "model=const07";
const direto = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}", { lab: "a" }), P("D", "D1", undefined, { x: D })]);
const reverso = ladder([P("V", "V1", "{Vs}"), S("R", "R1", "{R1}", { lab: "a" }), P("D", "D1", undefined, { x: D, up: true })]);
const serie = ladder([P("V", "V1", "{Vs}"), S("D", "D1", undefined, { x: D }), S("D", "D2", undefined, { x: D }), P("R", "R1", "{R1}", { lab: "out" })]);
const meia = (rev: boolean): string => ladder([P("VG", "V1", 0, { x: "amp={Vp} freq=60" }), S("D", "D1", undefined, { x: D, rev }), P("C", "C1", "{C1}", { lab: "out" }), P("R", "R1", "1k")], [".tran 150m 100u"]);
const meiaSemC = (rev: boolean): string => ladder([P("VG", "V1", 0, { x: "amp={Vp} freq=60" }), S("D", "D1", undefined, { x: D, rev }), P("R", "R1", "1k", { lab: "out" })], [".tran 40m 50u"]);
const startLed = "V1 V 0,2 r90 {Vs}\nW 0,0 0,2\nW 0,6 0,8\nW 0,0 4,0\nD1 LED 8,2 r90 color=red\nW 8,0 8,2\nW 8,6 8,8\nW 0,8 8,8\nGND1 GND 0,8 r0\n";
const startZener = "V1 V 0,2 r90 {Vs}\nW 0,0 0,2\nW 0,6 0,8\nW 0,0 4,0\nW 8,0 16,0\n@out 14,0\nRL R 16,2 r90 1k\nW 16,0 16,2\nW 16,6 16,8\nW 0,8 16,8\nGND1 GND 0,8 r0\n";

export const diodos = mod("e1-diodo", ["Diodos", "Diodes"], [
  lesson(
    "e1-diodo-1",
    ["O diodo e seus modelos", "The diode and its models"],
    [
      `O diodo é uma válvula de mão única: deixa a corrente passar do **anodo** (A) para o **catodo** (K) e bloqueia no sentido contrário.\n\n## A curva real\n\nA corrente cresce de forma **exponencial** com a tensão: ¦I = I_s · (e^(V/(n·V_T)) − 1)¦, com ¦V_T ≈ 25,85 mV¦ (a 27 °C). Por isso a tensão sobre um diodo de silício conduzindo quase não muda: fica perto de **0,6 a 0,7 V**.\n\n## Três modelos, do mais simples ao mais fiel\n\n1. **Ideal**: conduzindo é um fio (0 V); bloqueado é um aberto.\n2. **Queda constante**: conduzindo, tem 0,7 V (Si) fixos. É o que você usa à mão.\n3. **Exponencial** (SPICE): a curva completa. É o que o simulador usa quando você escolhe 1N4148, 1N4007 ou 1N5819.\n\n## Como resolver à mão\n\nChute o estado (conduz ou não), substitua pelo modelo e **confira**: se conduzindo, a corrente tem de ser positiva; se bloqueado, a tensão tem de estar abaixo de 0,7 V.\n\n¦I = (Vs − 0,7) / R¦ para um diodo em série com R.\n\n## LED\n\nUm LED é um diodo que emite luz. A queda é maior (1,8 V vermelho a ~3 V azul) e a corrente típica é de 5 a 20 mA, sempre **limitada por um resistor**.`,
      `The diode is a one-way valve: current flows from the **anode** (A) to the **cathode** (K) and is blocked the other way.\n\n## The real curve\n\nCurrent grows **exponentially** with voltage: ¦I = I_s · (e^(V/(n·V_T)) − 1)¦, with ¦V_T ≈ 25.85 mV¦ (at 27 °C). So the voltage across a conducting silicon diode barely changes: it sits near **0.6 to 0.7 V**.\n\n## Three models, from simplest to most faithful\n\n1. **Ideal**: conducting it is a wire (0 V); blocking it is an open circuit.\n2. **Constant drop**: conducting, it has a fixed 0.7 V (Si). This is what you use by hand.\n3. **Exponential** (SPICE): the full curve. This is what the simulator uses when you pick 1N4148, 1N4007 or 1N5819.\n\n## Solving by hand\n\nGuess the state (conducting or not), substitute the model and **check**: if conducting, the current must be positive; if blocking, the voltage must be below 0.7 V.\n\n¦I = (Vs − 0.7) / R¦ for a diode in series with R.\n\n## LED\n\nAn LED is a diode that emits light. The drop is larger (1.8 V red to ~3 V blue) and the typical current is 5 to 20 mA, always **limited by a resistor**.`,
    ],
    10,
  ),
  lesson(
    "e1-diodo-2",
    ["Retificadores, filtro e Zener", "Rectifiers, filtering and the Zener"],
    [
      `## Retificador de meia onda\n\nUm diodo em série com a carga só deixa passar os semiciclos positivos. A saída tem pico ¦V_p − 0,7¦.\n\n## Onda completa\n\nA **ponte de diodos** aproveita os dois semiciclos (dois diodos conduzem de cada vez, então o pico é ¦V_p − 1,4¦).\n\n## Filtro com capacitor\n\nUm capacitor depois do retificador carrega no pico e descarrega devagar na carga. Sobra uma ondulação (**ripple**):\n\n¦ΔV ≈ I_L / (f · C)¦ (meia onda) e ¦ΔV ≈ I_L / (2 · f · C)¦ (onda completa)\n\nCapacitor maior ou carga menor → menos ondulação.\n\n## Diodo Zener\n\nO Zener é feito para trabalhar **em ruptura reversa**, onde a tensão fica quase constante em V_Z. Com um resistor em série, forma um regulador simples:\n\n¦R_s = (V_in − V_Z) / (I_Z + I_L)¦\n\nO resistor tem de deixar passar corrente suficiente para o Zener e para a carga, mesmo com a menor tensão de entrada.`,
      `## Half-wave rectifier\n\nA diode in series with the load only passes the positive half-cycles. The output peak is ¦V_p − 0.7¦.\n\n## Full wave\n\nThe **diode bridge** uses both half-cycles (two diodes conduct at a time, so the peak is ¦V_p − 1.4¦).\n\n## Capacitor filter\n\nA capacitor after the rectifier charges at the peak and discharges slowly into the load. A ripple remains:\n\n¦ΔV ≈ I_L / (f · C)¦ (half-wave) and ¦ΔV ≈ I_L / (2 · f · C)¦ (full-wave)\n\nBigger capacitor or lighter load → less ripple.\n\n## Zener diode\n\nThe Zener is built to work **in reverse breakdown**, where the voltage is nearly constant at V_Z. With a series resistor it makes a simple regulator:\n\n¦R_s = (V_in − V_Z) / (I_Z + I_L)¦\n\nThe resistor must pass enough current for the Zener and the load, even at the lowest input voltage.`,
    ],
    10,
  ),
  quiz("e1-diodo-q1", ["Quiz: diodos", "Quiz: diodes"], [
    num(["Um diodo (queda de 0,7 V) em série com 330 Ω e uma fonte de 5 V. Quantos **miliampères** passam? (arredonde para o inteiro)", "A diode (0.7 V drop) in series with 330 Ω and a 5 V source. How many **milliamps** flow? (round to the integer)"], 13, ["I = (5 − 0,7)/330 = 13,03 mA.", "I = (5 − 0.7)/330 = 13.03 mA."]),
    choice(["Um diodo com o catodo ligado ao polo positivo e o anodo ao negativo está…", "A diode with its cathode on the positive pole and its anode on the negative is…"], [["Reversamente polarizado (bloqueia)", "Reverse biased (blocking)"], ["Diretamente polarizado (conduz)", "Forward biased (conducting)"], ["Em curto", "Shorted"], ["Queimado", "Burnt out"]], 0, ["Para conduzir, o anodo precisa estar mais positivo que o catodo.", "To conduct, the anode must be more positive than the cathode."]),
    choice(["Qual o pico na saída de um retificador de meia onda com diodo de 0,7 V e entrada de 10 V de pico?", "What is the output peak of a half-wave rectifier with a 0.7 V diode and a 10 V peak input?"], [["9,3 V", "9.3 V"], ["10 V", "10 V"], ["8,6 V", "8.6 V"], ["7,07 V", "7.07 V"]], 0, ["10 − 0,7 = 9,3 V.", "10 − 0.7 = 9.3 V."]),
    choice(["Para diminuir a ondulação de um retificador com filtro, você…", "To reduce the ripple of a filtered rectifier, you…"], [["Aumenta o capacitor", "Increase the capacitor"], ["Diminui o capacitor", "Decrease the capacitor"], ["Aumenta a corrente da carga", "Increase the load current"], ["Troca o diodo por um resistor", "Swap the diode for a resistor"]], 0, ["ΔV ≈ I/(f·C): mais C, menos ΔV.", "ΔV ≈ I/(f·C): more C, less ΔV."]),
  ]),
  circ("e1-diodo-a1", "analyze", ["Calcule o V_D e a corrente", "Compute V_D and the current"], 25, {
    brief: [
      "Uma fonte de **{Vs}V** alimenta **R1 = {R1}Ω** em série com um diodo (modelo de queda constante de 0,7 V). Calcule a tensão **V_D** no diodo, a corrente e a potência no resistor.",
      "A **{Vs}V** source feeds **R1 = {R1}Ω** in series with a diode (constant 0.7 V drop model). Compute the diode voltage **V_D**, the current and the power in the resistor.",
    ],
    hint: ["O diodo conduz: V_D = 0,7 V. A corrente é (Vs − 0,7)/R1 e a potência no resistor é R1·I².", "The diode conducts: V_D = 0.7 V. The current is (Vs − 0.7)/R1 and the resistor power is R1·I²."],
    cir: direto,
    vars: { Vs: [5, 9, 12], R1: [470, 1000, 2200] },
    asks: [
      { id: "vd", label: ["A tensão no diodo, V_D", "The diode voltage, V_D"], unit: "V", expr: "v(a)" },
      { id: "i", label: ["A corrente, I", "The current, I"], unit: "A", expr: "i(R1)" },
      { id: "p", label: ["A potência em R1", "The power in R1"], unit: "W", expr: "p(R1)" },
    ],
  }),
  circ("e1-diodo-a2", "analyze", ["Diodo ao contrário", "A diode the wrong way round"], 25, {
    brief: [
      "Agora o diodo está **invertido** (catodo para cima). A fonte é de **{Vs}V** e R1 = {R1}Ω. Quanto vale a tensão no diodo (nó `a`) e a corrente?",
      "Now the diode is **reversed** (cathode up). The source is **{Vs}V** and R1 = {R1}Ω. What are the diode voltage (node `a`) and the current?",
    ],
    hint: ["Reverso, o diodo é um aberto: não passa corrente, então não há queda em R1 e toda a fonte aparece sobre o diodo.", "Reversed, the diode is an open circuit: no current flows, so there is no drop across R1 and the whole source appears across the diode."],
    cir: reverso,
    vars: { Vs: [5, 9, 12], R1: [1000, 2200] },
    asks: [
      { id: "vd", label: ["A tensão no nó `a`", "The voltage at node `a`"], unit: "V", expr: "v(a)" },
      { id: "i", label: ["A corrente em R1", "The current in R1"], unit: "A", expr: "i(R1)", abs: 1e-6 },
    ],
  }),
  circ("e1-diodo-a3", "analyze", ["Dois diodos em série", "Two diodes in series"], 25, {
    brief: [
      "A fonte de **{Vs}V** liga dois diodos em série (0,7 V cada) a **R1 = {R1}Ω**. Calcule a tensão de saída e a corrente.",
      "The **{Vs}V** source connects two series diodes (0.7 V each) to **R1 = {R1}Ω**. Compute the output voltage and the current.",
    ],
    hint: ["As quedas somam: 1,4 V. A saída é Vs − 1,4 e a corrente é essa tensão sobre R1.", "The drops add: 1.4 V. The output is Vs − 1.4 and the current is that voltage over R1."],
    cir: serie,
    vars: { Vs: [5, 9, 12], R1: [470, 1000, 2200] },
    asks: [
      { id: "vo", label: ["A tensão em `out`", "The voltage at `out`"], unit: "V", expr: "v(out)" },
      { id: "i", label: ["A corrente", "The current"], unit: "A", expr: "i(R1)" },
    ],
  }),
  circ("e1-diodo-a4", "analyze", ["Retificador com filtro", "Filtered rectifier"], 40, {
    brief: [
      "Um retificador de meia onda (diodo de 0,7 V) é alimentado por uma senóide de **{Vp}V** de pico e 60 Hz, com filtro **C1 = {C1}F** e carga de 1 kΩ. Estime o pico da saída e a ondulação pico a pico (use a fórmula aproximada).",
      "A half-wave rectifier (0.7 V diode) is fed by a **{Vp}V** peak, 60 Hz sinusoid, with a **C1 = {C1}F** filter and a 1 kΩ load. Estimate the output peak and the peak-to-peak ripple (use the approximate formula).",
    ],
    hint: ["Pico = Vp − 0,7. A carga puxa I ≈ pico/1k, e ΔV ≈ I / (f · C) com f = 60 Hz.", "Peak = Vp − 0.7. The load draws I ≈ peak/1k, and ΔV ≈ I / (f · C) with f = 60 Hz."],
    cir: meia(false),
    vars: { Vp: [10, 12, 15], C1: [220e-6, 470e-6, 1e-3] },
    asks: [
      { id: "pk", label: ["O pico da saída", "The output peak"], unit: "V", expr: "vmax(out; 80m)", tol: 0.02 },
      { id: "rp", label: ["A ondulação pico a pico, ΔV", "The peak-to-peak ripple, ΔV"], unit: "V", expr: "ripple(out; 80m)", tol: 0.2 },
    ],
  }),
  circ("e1-diodo-d1", "design", ["Resistor para o LED", "A resistor for the LED"], 35, {
    brief: [
      "O LED vermelho (queda de 1,8 V) está ligado a uma fonte de **{Vs}V**, mas falta o resistor limitador no espaço da malha (entre os dois fios do alto). Coloque um resistor ali para o LED ficar com **10 mA**.",
      "The red LED (1.8 V drop) is connected to a **{Vs}V** source, but the limiting resistor is missing from the gap in the loop (between the two top wires). Put a resistor there so the LED carries **10 mA**.",
    ],
    hint: ["R = (Vs − 1,8) / 10 mA. Use o valor comercial mais próximo se quiser; a tolerância é de ±20%. Arraste um resistor para o vão do alto.", "R = (Vs − 1.8) / 10 mA. Use the nearest standard value if you like; the tolerance is ±20%. Drag a resistor into the gap at the top."],
    cir: startLed,
    vars: { Vs: [5, 9, 12] },
    allowed: ["V", "R", "LED", "GND"],
    checks: [{ label: ["O LED conduz de 8 a 12 mA", "The LED carries 8 to 12 mA"], expr: "i(D1)", min: "0.008", max: "0.012" }],
    solution: (v) => `${startLed}R1 R 4,0 r0 ${Math.round((((v.Vs as number) - 1.8) / 0.01) * 10) / 10}\n`,
  }),
  circ("e1-diodo-d2", "design", ["Regulador com Zener", "A Zener regulator"], 45, {
    brief: [
      "A entrada é de **{Vs}V** e a carga RL = 1 kΩ pede **5,1 V** (o rótulo `out` já marca a saída). Monte o regulador: um resistor em série no vão do alto e um diodo Zener de 5,1 V em paralelo com a carga, com o catodo para cima.",
      "The input is **{Vs}V** and the 1 kΩ load RL needs **5.1 V** (the `out` label already marks the output). Build the regulator: a series resistor in the gap at the top and a 5.1 V Zener diode in parallel with the load, cathode up.",
    ],
    hint: ["A carga leva ~5 mA; deixe uns 10 mA no Zener: R = (Vs − 5,1)/15 mA. Ligue o Zener com fios entre o trilho de cima e o de baixo (use F para inverter o sentido).", "The load takes ~5 mA; leave about 10 mA in the Zener: R = (Vs − 5.1)/15 mA. Wire the Zener between the top and bottom rails (use F to flip the direction)."],
    cir: startZener,
    vars: { Vs: [9, 12, 15] },
    allowed: ["V", "R", "Z", "GND"],
    checks: [{ label: ["A saída fica entre 4,9 V e 5,3 V", "The output stays between 4.9 V and 5.3 V"], expr: "v(out)", min: "4.9", max: "5.3" }],
    solution: (v) => `${startZener}R1 R 4,0 r0 ${Math.round((((v.Vs as number) - 5.1) / 0.015) * 10) / 10}\nW 12,0 12,2\nDZ1 Z 12,6 r270 value=5.1\nW 12,6 12,8\n`,
  }),
  circ("e1-diodo-f1", "fix", ["O retificador negativo", "The negative rectifier"], 30, {
    brief: [
      "Este retificador de meia onda devia dar pulsos **positivos** de pico perto de **{Vp}V** em `out`, mas dá pulsos negativos. Há um diodo ao contrário. Conserte (selecione o diodo e aperte F para espelhar).",
      "This half-wave rectifier should give **positive** pulses peaking near **{Vp}V** at `out`, but it gives negative ones. A diode is the wrong way round. Fix it (select the diode and press F to mirror it).",
    ],
    hint: ["O anodo deve ficar do lado da fonte e o catodo do lado da carga. Selecione o diodo e aperte F.", "The anode must face the source and the cathode the load. Select the diode and press F."],
    cir: meiaSemC(true),
    vars: { Vp: [8, 10, 12] },
    checks: [{ label: ["O pico positivo de `out` passa de 80% de Vp", "The positive peak of `out` exceeds 80% of Vp"], expr: "vmax(out; 10m)", min: "Vp*0.8" }],
    solution: meiaSemC(false),
  }),
]);
