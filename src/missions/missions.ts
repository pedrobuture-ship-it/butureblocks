import type { Lang } from "@/lib/i18n";

export interface TestCase {
  input: string;
  expected: string;
}

export interface Mission {
  id: string;
  xp: number;
  title: { pt: string; en: string };
  briefing: { pt: string; en: string };
  hint: { pt: string; en: string };
  starter: { pt: string; en: string };
  tests: TestCase[];
}

const stub = (pt: string, en: string) => ({
  pt: `#include <stdio.h>\n\nint main(void) {\n    // ${pt}\n\n    return 0;\n}\n`,
  en: `#include <stdio.h>\n\nint main(void) {\n    // ${en}\n\n    return 0;\n}\n`,
});

export const MISSIONS: Mission[] = [
  {
    id: "m01-first-access",
    xp: 50,
    title: { pt: "Primeiro Acesso", en: "First Access" },
    briefing: {
      pt: "O servidor só responde a quem se identifica. Faça o programa imprimir exatamente:\nACCESS GRANTED",
      en: "The server only answers to those who identify themselves. Make the program print exactly:\nACCESS GRANTED",
    },
    hint: { pt: 'Use printf("ACCESS GRANTED\\n");', en: 'Use printf("ACCESS GRANTED\\n");' },
    starter: stub("escreva aqui", "write here"),
    tests: [{ input: "", expected: "ACCESS GRANTED" }],
  },
  {
    id: "m02-double",
    xp: 50,
    title: { pt: "Eco Dobrado", en: "Double Echo" },
    briefing: {
      pt: "Um sinal chega com um número N. Devolva o dobro dele.\nEntrada: N\nSaída: N*2",
      en: "A signal arrives with a number N. Send back its double.\nInput: N\nOutput: N*2",
    },
    hint: { pt: 'scanf("%d", &n); printf("%d\\n", n * 2);', en: 'scanf("%d", &n); printf("%d\\n", n * 2);' },
    starter: stub("leia N e imprima N*2", "read N and print N*2"),
    tests: [
      { input: "4\n", expected: "8" },
      { input: "-3\n", expected: "-6" },
      { input: "0\n", expected: "0" },
    ],
  },
  {
    id: "m03-parity",
    xp: 75,
    title: { pt: "Senha Par ou Ímpar", en: "Even or Odd Password" },
    briefing: {
      pt: "A porta abre com números pares. Leia N e imprima PAR ou IMPAR.",
      en: "The door opens with even numbers. Read N and print PAR or IMPAR.",
    },
    hint: { pt: "Use o resto da divisão: n % 2 == 0", en: "Use the remainder: n % 2 == 0" },
    starter: stub("leia N e imprima PAR ou IMPAR", "read N and print PAR or IMPAR"),
    tests: [
      { input: "10\n", expected: "PAR" },
      { input: "7\n", expected: "IMPAR" },
      { input: "0\n", expected: "PAR" },
      { input: "-5\n", expected: "IMPAR" },
    ],
  },
  {
    id: "m04-countdown",
    xp: 75,
    title: { pt: "Contagem Regressiva", en: "Countdown" },
    briefing: {
      pt: "A bomba está armada. Leia N e imprima N, N-1, ..., 1, um por linha, e por fim BOOM.",
      en: "The bomb is armed. Read N and print N, N-1, ..., 1, one per line, then BOOM.",
    },
    hint: { pt: "Um for decrescente: for (int i = n; i >= 1; i--)", en: "A descending for: for (int i = n; i >= 1; i--)" },
    starter: stub("leia N e conte até BOOM", "read N and count down to BOOM"),
    tests: [
      { input: "3\n", expected: "3\n2\n1\nBOOM" },
      { input: "1\n", expected: "1\nBOOM" },
      { input: "0\n", expected: "BOOM" },
    ],
  },
  {
    id: "m05-traffic-sum",
    xp: 100,
    title: { pt: "Soma do Tráfego", en: "Traffic Sum" },
    briefing: {
      pt: "Some o tráfego da rede.\nEntrada: N, depois N números inteiros.\nSaída: a soma.",
      en: "Add up the network traffic.\nInput: N, then N integers.\nOutput: their sum.",
    },
    hint: { pt: "Um acumulador: soma += x dentro de um for.", en: "An accumulator: sum += x inside a for." },
    starter: stub("leia N e some N números", "read N and sum N numbers"),
    tests: [
      { input: "3\n1 2 3\n", expected: "6" },
      { input: "1\n-7\n", expected: "-7" },
      { input: "5\n10 20 30 40 50\n", expected: "150" },
    ],
  },
  {
    id: "m06-biggest-packet",
    xp: 100,
    title: { pt: "Maior Pacote", en: "Biggest Packet" },
    briefing: {
      pt: "Ache o maior pacote.\nEntrada: N, depois N inteiros.\nSaída: o maior valor.",
      en: "Find the biggest packet.\nInput: N, then N integers.\nOutput: the largest value.",
    },
    hint: { pt: "Comece com o primeiro número como maior e compare os demais.", en: "Start with the first number as max and compare the rest." },
    starter: stub("leia N números e imprima o maior", "read N numbers and print the largest"),
    tests: [
      { input: "4\n3 9 2 7\n", expected: "9" },
      { input: "3\n-5 -2 -9\n", expected: "-2" },
      { input: "1\n42\n", expected: "42" },
    ],
  },
  {
    id: "m07-factorial",
    xp: 125,
    title: { pt: "Fatorial da Chave", en: "Key Factorial" },
    briefing: {
      pt: "A chave é N! (fatorial). Leia N (0 a 12) e imprima N!.",
      en: "The key is N! (factorial). Read N (0 to 12) and print N!.",
    },
    hint: { pt: "0! = 1. Use um laço multiplicando de 1 até N (long ou int bastam).", en: "0! = 1. Loop multiplying from 1 to N." },
    starter: stub("leia N e imprima N!", "read N and print N!"),
    tests: [
      { input: "0\n", expected: "1" },
      { input: "5\n", expected: "120" },
      { input: "10\n", expected: "3628800" },
      { input: "12\n", expected: "479001600" },
    ],
  },
  {
    id: "m08-reverse",
    xp: 125,
    title: { pt: "Decodificador", en: "Decoder" },
    briefing: {
      pt: "A mensagem chegou ao contrário. Leia uma palavra (sem espaços, até 100 letras) e imprima invertida.",
      en: "The message arrived backwards. Read a word (no spaces, up to 100 letters) and print it reversed.",
    },
    hint: { pt: "Use strlen e um for de trás para frente.", en: "Use strlen and a backwards for loop." },
    starter: {
      pt: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char s[101];\n    scanf("%100s", s);\n    // imprima s invertida\n\n    return 0;\n}\n`,
      en: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char s[101];\n    scanf("%100s", s);\n    // print s reversed\n\n    return 0;\n}\n`,
    },
    tests: [
      { input: "ghost\n", expected: "tsohg" },
      { input: "a\n", expected: "a" },
      { input: "racecar\n", expected: "racecar" },
    ],
  },
  {
    id: "m09-prime",
    xp: 150,
    title: { pt: "Pacote Primo", en: "Prime Packet" },
    briefing: {
      pt: "Só pacotes de ID primo passam pelo firewall. Leia N (>= 2) e imprima PRIMO ou COMPOSTO.",
      en: "Only packets with a prime ID pass the firewall. Read N (>= 2) and print PRIMO or COMPOSTO.",
    },
    hint: { pt: "Teste divisores de 2 até i*i <= n.", en: "Test divisors from 2 while i*i <= n." },
    starter: stub("leia N e imprima PRIMO ou COMPOSTO", "read N and print PRIMO or COMPOSTO"),
    tests: [
      { input: "2\n", expected: "PRIMO" },
      { input: "9\n", expected: "COMPOSTO" },
      { input: "97\n", expected: "PRIMO" },
      { input: "100\n", expected: "COMPOSTO" },
      { input: "7919\n", expected: "PRIMO" },
    ],
  },
  {
    id: "m10-fibonacci",
    xp: 150,
    title: { pt: "Fibonacci do Firewall", en: "Firewall Fibonacci" },
    briefing: {
      pt: "O firewall gira em Fibonacci. Leia N (>= 1) e imprima os N primeiros termos (1 1 2 3 5 ...) separados por espaço, em uma linha.",
      en: "The firewall rotates in Fibonacci. Read N (>= 1) and print the first N terms (1 1 2 3 5 ...) separated by spaces on one line.",
    },
    hint: { pt: "Guarde os dois últimos termos e some.", en: "Keep the last two terms and add them." },
    starter: stub("leia N e imprima N termos", "read N and print N terms"),
    tests: [
      { input: "1\n", expected: "1" },
      { input: "2\n", expected: "1 1" },
      { input: "8\n", expected: "1 1 2 3 5 8 13 21" },
    ],
  },
  {
    id: "m11-caesar",
    xp: 200,
    title: { pt: "Cifra de César", en: "Caesar Cipher" },
    briefing: {
      pt: "Decifre com César.\nEntrada: K e depois uma palavra em minúsculas.\nSaída: cada letra deslocada K posições à frente (com volta de z para a).",
      en: "Decrypt with Caesar.\nInput: K then a lowercase word.\nOutput: each letter shifted K positions ahead (wrapping z to a).",
    },
    hint: { pt: "(c - 'a' + k) % 26 + 'a'", en: "(c - 'a' + k) % 26 + 'a'" },
    starter: {
      pt: `#include <stdio.h>\n\nint main(void) {\n    int k;\n    char s[101];\n    scanf("%d %100s", &k, s);\n    // desloque cada letra\n\n    return 0;\n}\n`,
      en: `#include <stdio.h>\n\nint main(void) {\n    int k;\n    char s[101];\n    scanf("%d %100s", &k, s);\n    // shift each letter\n\n    return 0;\n}\n`,
    },
    tests: [
      { input: "3 abc\n", expected: "def" },
      { input: "1 xyz\n", expected: "yza" },
      { input: "13 hello\n", expected: "uryyb" },
      { input: "0 ghost\n", expected: "ghost" },
    ],
  },
];

export const TOTAL_XP = MISSIONS.reduce((s, m) => s + m.xp, 0);

export function rankFor(xp: number, lang: Lang): string {
  const ranks: [number, string, string][] = [
    [0, "Script Kiddie", "Script Kiddie"],
    [150, "Operador", "Operator"],
    [400, "Infiltrador", "Infiltrator"],
    [800, "Fantasma", "Ghost"],
  ];
  let name = ranks[0]?.[1] ?? "";
  for (const [min, pt, en] of ranks) if (xp >= min) name = lang === "pt" ? pt : en;
  return name;
}

/** Compara saídas ignorando espaços no fim de cada linha e linhas vazias no fim. */
export function sameOutput(actual: string, expected: string): boolean {
  const norm = (s: string) =>
    s
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""))
      .join("\n")
      .replace(/\n+$/, "");
  return norm(actual) === norm(expected);
}
