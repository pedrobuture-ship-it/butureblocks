// Eletrônica 2, módulo 3: filtros ativos, temporizador 555 e reguladores de tensão.
import { choice, circ, lesson, mod, num, quiz } from "./h";
import { astable555, opInv } from "./topo";

const filtro = (cf: string): string => `${opInv({ vin: "0", gen: "amp=0.1 freq=100", rin: "{Rin}", rf: "{Rf}", cf })}.ac 10 10meg 20\n`;
const timer = (r1: string, r2: string, c: string): string => `${astable555({ vcc: "5", r1, r2, c })}.tran 40m 4u\n`;
const regulador = (r: string): string => `# Regulador 78xx\nV1 V 0,2 r90 {Vin}\nW 0,0 0,2\nW 0,6 0,8\nGND1 GND 0,8 r0\nW 0,0 4,0\n@in 2,0\nU1 REG 4,0 r0 5 vdo=2\nW 6,2 6,8\nW 0,8 12,8\nW 8,0 12,0\n@out 10,0\nRL R 12,2 r90 ${r}\nW 12,0 12,2\nW 12,6 12,8\n`;

export const filtros = mod("e2-filtros", ["Filtros ativos, 555 e reguladores", "Active filters, 555 and regulators"], [
  lesson(
    "e2-filtros-1",
    ["Filtro ativo passa-baixas", "Active low-pass filter"],
    [
      `Pôr um capacitor em paralelo com o resistor de realimentação de um inversor dá um filtro passa-baixas **ativo**: filtra e amplifica ao mesmo tempo, sem carregar a fonte.\n\n¦H(jω) = −(R_f / R_in) / (1 + jω·R_f·C_f)¦\n\n- **Ganho em baixa frequência**: ¦−R_f / R_in¦.\n- **Frequência de corte**: ¦f_c = 1 / (2π · R_f · C_f)¦.\n- Acima de f_c o ganho cai 20 dB por década.\n\nA vantagem sobre o RC passivo: a saída tem baixa impedância e o filtro pode ter ganho.\n\n## Projeto\n\nEscolha R_f e R_in pelo ganho desejado, depois ¦C_f = 1 / (2π · R_f · f_c)¦.`,
      `Putting a capacitor in parallel with an inverter's feedback resistor gives an **active** low-pass filter: it filters and amplifies at once, without loading the source.\n\n¦H(jω) = −(R_f / R_in) / (1 + jω·R_f·C_f)¦\n\n- **Low-frequency gain**: ¦−R_f / R_in¦.\n- **Cutoff frequency**: ¦f_c = 1 / (2π · R_f · C_f)¦.\n- Above f_c the gain falls 20 dB per decade.\n\nThe advantage over a passive RC: the output has a low impedance and the filter can have gain.\n\n## Design\n\nPick R_f and R_in for the gain you want, then ¦C_f = 1 / (2π · R_f · f_c)¦.`,
    ],
    10,
  ),
  lesson(
    "e2-filtros-2",
    ["O temporizador 555 e os reguladores de tensão", "The 555 timer and voltage regulators"],
    [
      `## O 555 astável\n\nDois resistores e um capacitor fazem o 555 oscilar. O capacitor carrega por R1 + R2 até 2/3 de V_CC e descarrega por R2 até 1/3.\n\n¦f = 1,44 / ((R1 + 2·R2) · C)¦\n¦ciclo de trabalho = (R1 + R2) / (R1 + 2·R2)¦\n\nSempre acima de 50% (a carga passa por R1 + R2, a descarga só por R2).\n\n## Reguladores de tensão (78xx)\n\nUm regulador de três pinos (entrada, saída, terra) mantém a saída fixa (7805 = 5 V, 7812 = 12 V) desde que a entrada fique acima da saída por uma **folga** (dropout), de uns 2 V.\n\n¦V_out = V_reg  se  V_in ≥ V_reg + V_dropout¦\n¦V_out = V_in − V_dropout  caso contrário¦\n\nTodo o excesso é dissipado como calor:\n\n¦P = (V_in − V_out) · I_L¦\n\nPor isso um regulador linear de 12 V para 5 V com 1 A esquenta 7 W.`,
      `## The astable 555\n\nTwo resistors and a capacitor make the 555 oscillate. The capacitor charges through R1 + R2 up to 2/3 of V_CC and discharges through R2 down to 1/3.\n\n¦f = 1.44 / ((R1 + 2·R2) · C)¦\n¦duty cycle = (R1 + R2) / (R1 + 2·R2)¦\n\nAlways above 50% (charging goes through R1 + R2, discharging only through R2).\n\n## Voltage regulators (78xx)\n\nA three-pin regulator (input, output, ground) holds a fixed output (7805 = 5 V, 7812 = 12 V) as long as the input stays above the output by a **margin** (dropout) of about 2 V.\n\n¦V_out = V_reg  if  V_in ≥ V_reg + V_dropout¦\n¦V_out = V_in − V_dropout  otherwise¦\n\nAll the excess is dissipated as heat:\n\n¦P = (V_in − V_out) · I_L¦\n\nSo a linear regulator from 12 V to 5 V at 1 A heats up 7 W.`,
    ],
    10,
  ),
  quiz("e2-filtros-q1", ["Quiz: filtros, 555, reguladores", "Quiz: filters, 555, regulators"], [
    num(["555 astável com R1 = 1 kΩ, R2 = 10 kΩ, C = 100 nF. Qual a frequência em **Hz**, arredondada à dezena? (use 1,44)", "Astable 555 with R1 = 1 kΩ, R2 = 10 kΩ, C = 100 nF. What is the frequency in **Hz**, rounded to the ten? (use 1.44)"], 690, ["f = 1,44 / (21k · 100n) = 685,7 ≈ 690 Hz.", "f = 1.44 / (21k · 100n) = 685.7 ≈ 690 Hz."]),
    num(["Um 7805 recebe 12 V e alimenta 200 mA. Quantos **watts** dissipa?", "A 7805 gets 12 V and supplies 200 mA. How many **watts** does it dissipate?"], 1.4, ["P = (12 − 5) · 0,2 = 1,4 W.", "P = (12 − 5) · 0.2 = 1.4 W."]),
    choice(["Num 7805 com folga de 2 V, a entrada de 6 V resulta em saída…", "In a 7805 with a 2 V dropout, a 6 V input results in an output of…"], [["4 V (perde a regulação)", "4 V (loses regulation)"], ["5 V", "5 V"], ["6 V", "6 V"], ["2 V", "2 V"]], 0, ["Precisaria de 7 V na entrada para regular: com 6 V, a saída é 6 − 2 = 4 V.", "It needs 7 V at the input to regulate: with 6 V, the output is 6 − 2 = 4 V."]),
    choice(["O ciclo de trabalho de um 555 astável padrão é…", "The duty cycle of a standard astable 555 is…"], [["Sempre acima de 50%", "Always above 50%"], ["Sempre 50%", "Always 50%"], ["Sempre abaixo de 50%", "Always below 50%"], ["Qualquer valor", "Any value"]], 0, ["Carga por R1+R2, descarga só por R2.", "Charging through R1+R2, discharging only through R2."]),
  ]),
  circ("e2-filtros-a1", "analyze", ["Filtro ativo passa-baixas", "Active low-pass"], 40, {
    brief: [
      "O filtro ativo inversor tem **R_in = {Rin}Ω**, **R_f = {Rf}Ω** e **C_f = 10 nF**. Calcule o ganho em baixa frequência (em dB) e a frequência de corte.",
      "The active inverting filter has **R_in = {Rin}Ω**, **R_f = {Rf}Ω** and **C_f = 10 nF**. Compute the low-frequency gain (in dB) and the cutoff frequency.",
    ],
    hint: ["Ganho = R_f / R_in; em dB, 20·log(ganho) (no caderno, ¦dB(x)¦). Corte: 1 / (2π · R_f · C_f).", "Gain = R_f / R_in; in dB, 20·log(gain) (in the notebook, ¦dB(x)¦). Cutoff: 1 / (2π · R_f · C_f)."],
    cir: filtro("10n"),
    vars: { Rin: [1000, 2200], Rf: [4700, 10000, 22000] },
    asks: [
      { id: "db", label: ["O ganho em baixa frequência, em dB", "The low-frequency gain, in dB"], unit: "dB", expr: "gaindb(out; in; 10)", tol: 0.05 },
      { id: "fc", label: ["A frequência de corte", "The cutoff frequency"], unit: "Hz", expr: "1/(2*pi*val(RF)*val(CF))", tol: 0.02 },
    ],
  }),
  circ("e2-filtros-d1", "design", ["Projete o corte do filtro", "Design the filter cutoff"], 40, {
    brief: [
      "O inversor (R_in = {Rin}Ω, R_f = {Rf}Ω) deve virar um passa-baixas com corte em **{Fc} Hz**. Edite o valor do capacitor **CF** (em paralelo com R_f) e confira no analisador de Bode.",
      "The inverter (R_in = {Rin}Ω, R_f = {Rf}Ω) must become a low-pass with cutoff at **{Fc} Hz**. Edit the value of capacitor **CF** (in parallel with R_f) and check it on the Bode analyser.",
    ],
    hint: ["C_f = 1 / (2π · R_f · f_c).", "C_f = 1 / (2π · R_f · f_c)."],
    cir: filtro("1n"),
    vars: { Rin: [1000], Rf: [10000], Fc: [500, 1000, 2000, 5000] },
    allowed: ["R", "C", "OA", "V", "VG", "GND", "LBL", "BODE"],
    checks: [{ label: ["O corte (−3 dB) fica a ±10% de {Fc} Hz", "The cutoff (−3 dB) is within ±10% of {Fc} Hz"], expr: "f3db(out; in)", min: "Fc*0.9", max: "Fc*1.1" }],
    solution: (v) => filtro(String(1 / (2 * Math.PI * 10000 * (v.Fc as number)))),
  }),
  circ("e2-filtros-a2", "analyze", ["O 555 astável", "The astable 555"], 40, {
    brief: [
      "Um 555 astável com V_CC = 5 V, **R1 = {R1}Ω**, **R2 = {R2}Ω** e **C = {C}F**. Calcule a frequência e o ciclo de trabalho (fração do período com a saída alta, de 0 a 1).",
      "An astable 555 with V_CC = 5 V, **R1 = {R1}Ω**, **R2 = {R2}Ω** and **C = {C}F**. Compute the frequency and the duty cycle (the fraction of the period with the output high, 0 to 1).",
    ],
    hint: ["f = 1,44 / ((R1 + 2·R2)·C); ciclo = (R1 + R2) / (R1 + 2·R2).", "f = 1.44 / ((R1 + 2·R2)·C); duty = (R1 + R2) / (R1 + 2·R2)."],
    cir: timer("{R1}", "{R2}", "{C}"),
    vars: { R1: [1000, 2200], R2: [10000, 22000], C: [47e-9, 100e-9, 220e-9] },
    asks: [
      { id: "f", label: ["A frequência", "The frequency"], unit: "Hz", expr: "freq(out)", tol: 0.07 },
      { id: "d", label: ["O ciclo de trabalho (0 a 1)", "The duty cycle (0 to 1)"], unit: "", expr: "duty(out)", tol: 0.07 },
    ],
  }),
  circ("e2-filtros-d2", "design", ["Ajuste o pisca", "Tune the blinker"], 45, {
    brief: [
      "O 555 astável (R1 = 1 kΩ, C = 100 nF) pisca na frequência errada. Edite **R2** para a saída oscilar perto de **{F} Hz**.",
      "The astable 555 (R1 = 1 kΩ, C = 100 nF) blinks at the wrong frequency. Edit **R2** so the output oscillates near **{F} Hz**.",
    ],
    hint: ["R2 = ((1,44 / (f · C)) − R1) / 2.", "R2 = ((1.44 / (f · C)) − R1) / 2."],
    cir: timer("1k", "2.2k", "100n"),
    vars: { F: [200, 500, 1000] },
    allowed: ["V", "R", "C", "N555", "GND", "LBL", "SCOPE"],
    checks: [{ label: ["A frequência fica a ±8% de {F} Hz", "The frequency is within ±8% of {F} Hz"], expr: "freq(out)", min: "F*0.92", max: "F*1.08" }],
    solution: (v) => timer("1k", String(Math.round((1.44 / ((v.F as number) * 100e-9) - 1000) / 2)), "100n"),
  }),
  circ("e2-filtros-a3", "analyze", ["Regulador 7805", "A 7805 regulator"], 35, {
    brief: [
      "Um regulador 7805 (queda mínima de 2 V) recebe **{Vin}V** e alimenta uma carga de **{RL}Ω**. Qual a tensão na carga, a corrente e a potência dissipada no regulador?",
      "A 7805 regulator (2 V minimum dropout) receives **{Vin}V** and feeds a **{RL}Ω** load. What are the load voltage, the current and the power dissipated in the regulator?",
    ],
    hint: ["Se Vin ≥ 7 V, a saída é 5 V. Se for menor, é Vin − 2 V. A potência do regulador é (Vin − Vout) · I.", "If Vin ≥ 7 V, the output is 5 V. If lower, it is Vin − 2 V. The regulator power is (Vin − Vout) · I."],
    cir: regulador("{RL}"),
    vars: { Vin: [6, 7, 9, 12], RL: [47, 100, 220] },
    asks: [
      { id: "vo", label: ["A tensão na carga", "The load voltage"], unit: "V", expr: "v(out)" },
      { id: "i", label: ["A corrente na carga", "The load current"], unit: "A", expr: "i(RL)" },
      { id: "p", label: ["A potência dissipada no regulador", "The power dissipated in the regulator"], unit: "W", expr: "(Vin - v(out))*i(RL)", abs: 1e-3 },
    ],
  }),
]);
