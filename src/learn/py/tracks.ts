import type { Track } from "../types";
import { inicio } from "./content/a1";
import { decisoes } from "./content/a2";
import { repeticoes } from "./content/a3";
import { listas } from "./content/a4";
import { funcoes } from "./content/a5";
import { busca } from "./content/a6";
import { estruturas } from "./content/a7";
import { agentes } from "./content/i1";
import { informada, jogos } from "./content/i2";
import { incerteza, linguagem, restricoes } from "./content/i3";
import { dados, gradiente, regressao } from "./content/m1";
import { arvores, classificacao } from "./content/m2";
import { agrupamento, redes } from "./content/m3";
import { tecnicas } from "./content/a8";
import { asm, doPythonAoC, memoria, numeros } from "./content/b1";
import { encapsulamento, especiais, primeiras, referencias } from "./content/p1";
import { baixoPoo, estruturasPoo, heranca, projetos } from "./content/p2";
import { track } from "./h";

const algoritmos = track(
  "py-algoritmos",
  ["Algoritmos", "Algorithms"],
  ["Da primeira linha de Python até programação dinâmica e grafos.", "From the first line of Python to dynamic programming and graphs."],
  [inicio, decisoes, repeticoes, listas, funcoes, busca, estruturas, tecnicas],
);

const baixo = track(
  "py-baixo",
  ["Python por baixo", "Python underneath"],
  ["O que acontece por baixo do seu Python: o C gerado, os números de 64 bits, a memória e o assembly.", "What happens underneath your Python: the generated C, 64-bit numbers, memory and assembly."],
  [doPythonAoC, numeros, memoria, asm],
);

const poo = track(
  "py-poo",
  ["Programação Orientada a Objetos", "Object-Oriented Programming"],
  ["Classes, objetos, herança e polimorfismo em Python, e o que cada um vira em C por baixo.", "Classes, objects, inheritance and polymorphism in Python, and what each one becomes in C underneath."],
  [primeiras, referencias, especiais, encapsulamento, estruturasPoo, heranca, baixoPoo, projetos],
);

const ia = track(
  "py-ia",
  ["Inteligência Artificial", "Artificial Intelligence"],
  ["Busca, jogos, restrições, incerteza e linguagem: a IA clássica escrita do zero, em Python.", "Search, games, constraints, uncertainty and language: classical AI written from scratch, in Python."],
  [agentes, informada, jogos, restricoes, incerteza, linguagem],
);

const ml = track(
  "py-ml",
  ["Machine Learning do zero", "Machine Learning from scratch"],
  ["Regressão, descida do gradiente, classificação, árvores, agrupamento e redes neurais, sem bibliotecas: só Python e matemática.", "Regression, gradient descent, classification, trees, clustering and neural networks, with no libraries: just Python and math."],
  [dados, regressao, gradiente, classificacao, arvores, agrupamento, redes],
);

/** As trilhas do modo Python. */
export const PY_TRACKS: Track[] = [algoritmos, baixo, poo, ia, ml];
