import type { Track } from "@/learn/types";
import { track } from "./h";
import { fundamentos } from "./c1";
import { kirchhoff } from "./c2";
import { teoremas } from "./c3";
import { transitorio } from "./c4";
import { ca } from "./c5";
import { diodos } from "./e1";
import { bjt } from "./e2";
import { fet } from "./e3";
import { sinais } from "./e4";
import { opamp } from "./e5";
import { filtros } from "./e6";

const eletrica = track(
  "circ-eletrica",
  ["Circuitos elétricos", "Electric circuits"],
  ["Da lei de Ohm aos circuitos em corrente alternada: o que todo engenheiro precisa saber antes de ligar o primeiro transistor.", "From Ohm's law to AC circuits: what every engineer needs before wiring the first transistor."],
  [fundamentos, kirchhoff, teoremas, transitorio, ca],
);

const ele1 = track(
  "circ-ele1",
  ["Eletrônica 1", "Electronics 1"],
  ["Diodos, transistores bipolares e de efeito de campo: do modelo à polarização.", "Diodes, bipolar and field-effect transistors: from the model to biasing."],
  [diodos, bjt, fet],
);

const ele2 = track(
  "circ-ele2",
  ["Eletrônica 2", "Electronics 2"],
  ["Amplificação de pequenos sinais, amplificadores operacionais, filtros, 555 e reguladores.", "Small-signal amplification, op-amps, filters, the 555 and regulators."],
  [sinais, opamp, filtros],
);

export const CIRC_TRACKS: Track[] = [eletrica, ele1, ele2];
