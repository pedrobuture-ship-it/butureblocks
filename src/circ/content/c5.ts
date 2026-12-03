// Circuitos elétricos 5: corrente alternada, impedância, filtros e ressonância.
import { ladder, P, S } from "./lay";
import { choice, circ, lesson, mod, num, quiz } from "./h";
import { plain } from "../doc";

const passaBaixas = ladder([P("VG", "V1", 0, { x: "amp=1 freq=1k", lab: "in" }), S("R", "R1", "{R1}"), P("C", "C1", "{C1}", { lab: "out" })], [".ac 10 10meg 20"]);
const startFiltro = "V1 VG 0,2 r90 amp=1 freq=1k value=0\nW 0,0 0,2\nW 0,6 0,8\nGND1 GND 0,8 r0\n@in 0,0\n.ac 10 1meg 20\n";

export const ca = mod("ce-ca", ["Corrente alternada e filtros", "AC and filters"], [
  lesson(
    "ce-ca-1",
    ["Fasores e impedância", "Phasors and impedance"],
    [
      `Quando a fonte é uma senóide, ¦v(t) = V·cos(ωt + φ)¦ com ¦ω = 2πf¦, todo circuito linear responde com senóides **da mesma frequência**. Só mudam a amplitude e a fase, e isso cabe num número complexo: o **fasor**.\n\nA lei de Ohm continua valendo, trocando R por **impedância** Z (em ohms, complexa):\n\n| Componente | Impedância |\n|---|---|\n| Resistor | R |\n| Indutor | jωL |\n| Capacitor | 1 / (jωC) |\n\nAssociações seguem as mesmas regras (Z em série soma; em paralelo, inverso da soma dos inversos).\n\n## No caderno\n\nO caderno entende números complexos: ¦j¦ é a unidade imaginária, ¦10∠30¦ é um fasor em polar, e ¦mag()¦, ¦ang()¦ e ¦dB()¦ extraem módulo, ângulo (em graus) e decibéis.\n\n¦¦¦\nf = 1k\nC = 100n\nZc = 1 / (j * 2*pi*f * C)\nmag(Zc)\nang(Zc)\n¦¦¦`,
      `When the source is a sinusoid, ¦v(t) = V·cos(ωt + φ)¦ with ¦ω = 2πf¦, every linear circuit responds with sinusoids **of the same frequency**. Only amplitude and phase change, and that fits in a complex number: the **phasor**.\n\nOhm's law still holds, with R replaced by **impedance** Z (ohms, complex):\n\n| Component | Impedance |\n|---|---|\n| Resistor | R |\n| Inductor | jωL |\n| Capacitor | 1 / (jωC) |\n\nCombinations follow the same rules (series Z adds; parallel is the inverse of the sum of inverses).\n\n## In the notebook\n\nThe notebook understands complex numbers: ¦j¦ is the imaginary unit, ¦10∠30¦ is a phasor in polar form, and ¦mag()¦, ¦ang()¦ and ¦dB()¦ give magnitude, angle (degrees) and decibels.\n\n¦¦¦\nf = 1k\nC = 100n\nZc = 1 / (j * 2*pi*f * C)\nmag(Zc)\nang(Zc)\n¦¦¦`,
    ],
    10,
  ),
  lesson(
    "ce-ca-2",
    ["Filtros RC e a frequência de corte", "RC filters and the cutoff frequency"],
    [
      `Como a impedância do capacitor cai com a frequência, um RC **filtra**.\n\n## Passa-baixas\n\nResistor em série, capacitor ao terra, saída no capacitor. Em baixa frequência o capacitor é "aberto" e a saída = entrada; em alta, ele "em curto" e a saída some.\n\n¦H(jω) = 1 / (1 + jωRC)¦ e ¦f_c = 1 / (2π·R·C)¦\n\nNa **frequência de corte** o ganho é 1/√2 = 0,707 (**−3 dB**) e a fase é **−45°**. Acima, cai 20 dB por década.\n\n## Passa-altas\n\nTrocando as posições (capacitor em série, resistor ao terra) a saída só aparece acima de f_c.\n\n## Ressonância\n\nUm indutor e um capacitor trocam energia na frequência ¦f₀ = 1 / (2π·√(L·C))¦. Num RLC em série a impedância cai ao mínimo (só R) em f₀; num paralelo, ela sobe ao máximo.\n\nA bancada traça isso no **diagrama de Bode** (ganho em dB e fase por frequência) com o instrumento *Analisador de Bode*.`,
      `Since the capacitor's impedance falls with frequency, an RC **filters**.\n\n## Low-pass\n\nResistor in series, capacitor to ground, output across the capacitor. At low frequency the capacitor is "open" and output = input; at high frequency it is "shorted" and the output vanishes.\n\n¦H(jω) = 1 / (1 + jωRC)¦ and ¦f_c = 1 / (2π·R·C)¦\n\nAt the **cutoff frequency** the gain is 1/√2 = 0.707 (**−3 dB**) and the phase is **−45°**. Above that it falls 20 dB per decade.\n\n## High-pass\n\nSwapping the positions (capacitor in series, resistor to ground) the output only appears above f_c.\n\n## Resonance\n\nAn inductor and a capacitor trade energy at the frequency ¦f₀ = 1 / (2π·√(L·C))¦. In a series RLC the impedance drops to its minimum (just R) at f₀; in a parallel one it rises to its maximum.\n\nThe bench draws all this on the **Bode plot** (gain in dB and phase against frequency) with the *Bode analyser* instrument.`,
    ],
    10,
  ),
  quiz("ce-ca-q1", ["Quiz: CA e filtros", "Quiz: AC and filters"], [
    num(["Qual a frequência de corte, em **hertz**, de um RC com R = 1 kΩ e C = 159,15 nF? (arredonde para a centena)", "What is the cutoff frequency, in **hertz**, of an RC with R = 1 kΩ and C = 159.15 nF? (round to the hundred)"], 1000, ["f_c = 1/(2π · 1k · 159,15n) = 1000 Hz.", "f_c = 1/(2π · 1k · 159.15n) = 1000 Hz."]),
    choice(["Na frequência de corte de um passa-baixas, o ganho é…", "At the cutoff of a low-pass, the gain is…"], [["0,707 (−3 dB)", "0.707 (−3 dB)"], ["0,5 (−6 dB)", "0.5 (−6 dB)"], ["1 (0 dB)", "1 (0 dB)"], ["0", "0"]], 0, ["|H| = 1/√2 ≈ 0,707, ou −3 dB.", "|H| = 1/√2 ≈ 0.707, or −3 dB."]),
    choice(["A impedância de um capacitor, quando a frequência aumenta…", "A capacitor's impedance, as frequency increases…"], [["Diminui", "Decreases"], ["Aumenta", "Increases"], ["Fica igual", "Stays the same"], ["Vira zero e depois sobe", "Goes to zero and then rises"]], 0, ["|Z_C| = 1/(ωC): quanto maior ω, menor |Z_C|.", "|Z_C| = 1/(ωC): the larger ω, the smaller |Z_C|."]),
    choice(["Um passa-baixas de primeira ordem cai quantos dB por década acima de f_c?", "A first-order low-pass falls how many dB per decade above f_c?"], [["20", "20"], ["6", "6"], ["40", "40"], ["3", "3"]], 0, ["Cada ×10 na frequência divide o ganho por 10: −20 dB.", "Each ×10 in frequency divides the gain by 10: −20 dB."]),
  ]),
  circ("ce-ca-a1", "analyze", ["Filtro RC passa-baixas", "RC low-pass filter"], 30, {
    brief: [
      "Um filtro RC passa-baixas, com **R1 = {R1}Ω** e **C1 = {C1}F**, recebe uma senóide em `in`. A saída é `out`. Ache a frequência de corte e o ganho em duas frequências.",
      "An RC low-pass with **R1 = {R1}Ω** and **C1 = {C1}F** takes a sinusoid at `in`. The output is `out`. Find the cutoff frequency and the gain at two frequencies.",
    ],
    hint: ["f_c = 1/(2πRC). Na f_c o ganho é 0,707 e a fase é −45°. Dez vezes acima: |H| = 1/√(1+100).", "f_c = 1/(2πRC). At f_c the gain is 0.707 and the phase is −45°. Ten times higher: |H| = 1/√(1+100)."],
    cir: passaBaixas,
    vars: { R1: [1000, 2200, 4700], C1: [47e-9, 100e-9, 220e-9] },
    asks: [
      { id: "fc", label: ["A frequência de corte, f_c", "The cutoff frequency, f_c"], unit: "Hz", expr: "1/(2*pi*val(R1)*val(C1))", tol: 0.02 },
      { id: "g", label: ["O ganho |out/in| em f_c (número, sem unidade)", "The gain |out/in| at f_c (number, no unit)"], unit: "", expr: "gain(out; in; 1/(2*pi*val(R1)*val(C1)))", tol: 0.02 },
      { id: "ph", label: ["A fase de out em relação a in, em f_c", "The phase of out relative to in, at f_c"], unit: "°", expr: "phase(out; in; 1/(2*pi*val(R1)*val(C1)))", tol: 0.03 },
      { id: "db", label: ["O ganho em dB uma década acima de f_c", "The gain in dB one decade above f_c"], unit: "dB", expr: "gaindb(out; in; 10/(2*pi*val(R1)*val(C1)))", tol: 0.03 },
    ],
  }),
  circ("ce-ca-d1", "design", ["Projete um passa-baixas", "Design a low-pass"], 40, {
    brief: [
      "Projete um filtro RC passa-baixas com frequência de corte perto de **{Fc} Hz**. A entrada já está na bancada (rótulo `in`). Ponha o rótulo `out` na saída. Depois use o analisador de Bode para ver o diagrama.\\n\\nUse R = 1 kΩ e escolha o capacitor.",
      "Design an RC low-pass with cutoff near **{Fc} Hz**. The input is already on the bench (label `in`). Put the label `out` on the output. Then use the Bode analyser to see the plot.\\n\\nUse R = 1 kΩ and choose the capacitor.",
    ],
    hint: ["C = 1 / (2π · R · f_c). Com R = 1 kΩ, para 1 kHz dá cerca de 159 nF. O capacitor vai do nó `out` ao terra.", "C = 1 / (2π · R · f_c). With R = 1 kΩ, for 1 kHz this is about 159 nF. The capacitor goes from node `out` to ground."],
    cir: startFiltro,
    vars: { Fc: [500, 800, 1600, 3200] },
    allowed: ["VG", "R", "C", "GND", "BODE"],
    checks: [{ label: ["A frequência de corte (−3 dB) fica a ±10% de {Fc} Hz", "The cutoff (−3 dB) is within ±10% of {Fc} Hz"], expr: "f3db(out; in)", min: "Fc*0.9", max: "Fc*1.1" }],
    solution: (v) => {
      const c = 1 / (2 * Math.PI * 1000 * (v.Fc as number));
      return ladder([P("VG", "V1", 0, { x: "amp=1 freq=1k", lab: "in" }), S("R", "R1", "1k"), P("C", "C1", plain(c), { lab: "out" })], [".ac 10 1meg 20"]);
    },
  }),
]);
