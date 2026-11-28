import type { Track } from "../../types";
import { aprog, choice, lesson, mod, quiz, stubMain } from "../h";

export const fluxo: Track = {
  id: "asm-fluxo",
  title: "2 · Controle de fluxo",
  blurb: "cmp, flags, saltos, if/else, laços e tabelas de salto.",
  modules: [
    mod("s2-cmp", "Comparar e saltar", [
      lesson(
        "s2-l-cmp",
        "cmp, flags e saltos",
        `
Em assembly não existe \`if\`. Existe uma conversa em duas etapas:

1. Uma instrução **compara** ou calcula e deixa pistas em **flags**.
2. Um **salto condicional** lê as flags e decide se pula ou segue.

## As flags
As flags são bits do processador atualizados por \`cmp\`, \`add\`, \`sub\`, \`and\`, \`test\` e outras:

| Flag | Liga quando… |
|---|---|
| **ZF** (zero) | o resultado foi 0 |
| **SF** (sinal) | o resultado foi negativo |
| **CF** (carry) | houve "vai-um" sem sinal; no \`cmp\`, o primeiro era menor (sem sinal) |
| **OF** (overflow) | o resultado não coube com sinal |

\`cmp a, b\` calcula \`a - b\`, **descarta** o resultado e guarda só as flags. O depurador mostra as flags e diz se o próximo salto será tomado.

## Saltos condicionais
Logo depois do \`cmp a, b\`:

| Instrução | Pula se… | Condição |
|---|---|---|
| \`je\` / \`jz\` | a = b | ZF=1 |
| \`jne\` / \`jnz\` | a ≠ b | ZF=0 |
| \`jl\` | a < b (com sinal) | SF≠OF |
| \`jle\` | a ≤ b (com sinal) | ZF=1 ou SF≠OF |
| \`jg\` | a > b (com sinal) | ZF=0 e SF=OF |
| \`jge\` | a ≥ b (com sinal) | SF=OF |

\`jmp rótulo\` pula sempre.

\`\`\`asm
    .globl main
    .text
main:
    call read_int
    cmp rax, 10
    jge .grande         # se rax >= 10, pula
    mov rdi, 0
    jmp .imprime
.grande:
    mov rdi, 1
.imprime:
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

Rótulos que começam com \`.\` (como \`.grande\`) são locais ao arquivo e evitam conflito de nomes.
`
      ),
      quiz(
        "s2-q-flags",
        "Quiz: flags",
        [
          { type: "num", q: "Depois de `mov rax, 5` e `cmp rax, 5`, qual o valor da flag **ZF** (0 ou 1)?", answer: 1, verify: "    mov rax, 5\n    cmp rax, 5\n    sete al\n    movzx eax, al", explain: "5 − 5 = 0, então ZF liga." },
          { type: "num", q: "Depois de `mov rax, 3` e `cmp rax, 5`, qual o valor da flag **SF**?", answer: 1, verify: "    mov rax, 3\n    cmp rax, 5\n    sets al\n    movzx eax, al", explain: "3 − 5 = −2, que é negativo: SF liga." },
          { type: "num", q: "Depois de `mov rax, 3` e `cmp rax, 5`, qual o valor da flag **CF**?", answer: 1, verify: "    mov rax, 3\n    cmp rax, 5\n    setc al\n    movzx eax, al", explain: "Sem sinal, 3 é menor que 5. O \"empréstimo\" da subtração liga o CF." },
          { type: "num", q: "Depois de `xor rax, rax` e `test rax, rax`, qual o valor de **ZF**?", answer: 1, verify: "    xor rax, rax\n    test rax, rax\n    sete al\n    movzx eax, al", explain: "O `and` de 0 com 0 dá 0, então ZF liga. É o jeito comum de perguntar se um registrador é zero." },
          { type: "num", q: "Depois de `mov rax, 0x7fffffffffffffff` e `add rax, 1`, qual o valor de **OF**?", answer: 1, verify: "    mov rax, 0x7fffffffffffffff\n    add rax, 1\n    seto al\n    movzx eax, al", explain: "O maior número positivo com sinal mais 1 vira negativo: estouro, OF liga." },
        ]
      ),
      lesson(
        "s2-l-sinal",
        "Com sinal ou sem sinal?",
        `
Os mesmos bits podem ser lidos de dois jeitos, e existem **dois conjuntos de saltos** para isso. Escolher o conjunto errado é o erro clássico em assembly.

| Comparação | Com sinal | Sem sinal |
|---|---|---|
| menor | \`jl\` | \`jb\` |
| menor ou igual | \`jle\` | \`jbe\` |
| maior | \`jg\` | \`ja\` |
| maior ou igual | \`jge\` | \`jae\` |

O mnemônico diz a diferença: **l**ess/**g**reater são números com sinal; **b**elow/**a**bove são sem sinal.

## Exemplo
Com \`rax = -1\` e \`cmp rax, 1\`:

- \`jl\` **pula**: −1 é menor que 1.
- \`jb\` **não pula**: sem sinal, −1 é \`0xffff…ffff\`, o maior número possível.

## Qual usar?
- Valores que podem ser negativos (\`int\`, \`long\`): \`jl\`, \`jg\`.
- Tamanhos, índices e endereços (\`size_t\`, \`unsigned\`, ponteiros): \`jb\`, \`ja\`.

Os compiladores de C fazem exatamente essa escolha: olhe o tipo da variável e você sabe qual salto o GCC vai gerar.

## Truque: um intervalo com uma comparação
\`10 ≤ n ≤ 20\` vira \`n - 10 ≤ 10\` **sem sinal**: se \`n\` estiver fora, a subtração dá um número enorme (ou negativo, que sem sinal é enorme).

\`\`\`text
sub rax, 10
cmp rax, 10
jbe .dentro
\`\`\`
`
      ),
      quiz(
        "s2-q-sinal",
        "Quiz: com sinal ou sem sinal",
        [
          { type: "num", q: "`mov rax, -1` / `cmp rax, 1` / `setl al`. Quanto vale `al` (0 ou 1)?", answer: 1, verify: "    mov rax, -1\n    cmp rax, 1\n    setl al\n    movzx eax, al", explain: "Com sinal, −1 < 1, então `setl` guarda 1." },
          { type: "num", q: "`mov rax, -1` / `cmp rax, 1` / `setb al`. Quanto vale `al` (0 ou 1)?", answer: 0, verify: "    mov rax, -1\n    cmp rax, 1\n    setb al\n    movzx eax, al", explain: "Sem sinal, −1 é `0xffff…ffff`, que não é menor que 1." },
          { type: "num", q: "`mov rax, 200` / `cmp al, 100` / `setl al`. Quanto vale `al`?", answer: 1, verify: "    mov rax, 200\n    cmp al, 100\n    setl al\n    movzx eax, al", explain: "Em 8 bits, 200 (`0xc8`) lido com sinal é −56, que é menor que 100." },
          choice("Qual salto escolher para comparar dois `unsigned int`?", ["`jl` e `jg`", "`jb` e `ja`", "`je` e `jne`", "Tanto faz"], 1, "Valores sem sinal pedem `jb`/`ja` (below/above)."),
          choice("Depois de `cmp a, b`, qual salto pula quando `a ≥ b` com sinal?", ["`jl`", "`jle`", "`jge`", "`jb`"], 2, "`jge` (greater or equal) é o inverso de `jl`."),
        ]
      ),
      aprog(
        "s2-p-sinal",
        "Sinal do número",
        40,
        `
Leia um número e imprima \`-1\` se ele for negativo, \`0\` se for zero ou \`1\` se for positivo.
`,
        "cmp rax, 0 e depois jl, jg. O que sobrar é zero.",
        stubMain("compare com 0 e imprima -1, 0 ou 1"),
        [["5", "1"], ["-9", "-1"], ["0", "0"], ["100000", "1"], ["-1", "-1"]]
      ),
      aprog(
        "s2-p-maior",
        "O maior de dois",
        40,
        `
Leia dois números e imprima o maior deles.
`,
        "Compare a e b. Use cmovg ou um salto para escolher qual vai para rdi.",
        stubMain("compare e imprima o maior"),
        [["3 9", "9"], ["9 3", "9"], ["-5 -2", "-2"], ["7 7", "7"], ["-10 0", "0"]]
      ),
      aprog(
        "s2-p-maior3",
        "O maior de três",
        50,
        `
Leia três números e imprima o maior.
`,
        "Guarde o maior até agora em um registrador e compare com cada novo número.",
        stubMain("mantenha o maior até agora em um registrador"),
        [["1 2 3", "3"], ["3 2 1", "3"], ["2 9 4", "9"], ["-1 -2 -3", "-1"], ["5 5 5", "5"]]
      ),
      aprog(
        "s2-p-abs",
        "Valor absoluto",
        40,
        `
Leia um número e imprima o seu valor absoluto (sem o sinal).
`,
        "Se for negativo, use neg para trocar o sinal.",
        stubMain("se for negativo, neg"),
        [["5", "5"], ["-5", "5"], ["0", "0"], ["-1000000", "1000000"]]
      ),
      aprog(
        "s2-p-ordena2",
        "Colocar em ordem",
        50,
        `
Leia dois números e imprima os dois em ordem crescente, um por linha.
`,
        "Se a > b, troque os valores com xchg antes de imprimir.",
        stubMain("troque se estiverem fora de ordem"),
        [["3 9", "3\n9"], ["9 3", "3\n9"], ["-1 -5", "-5\n-1"], ["4 4", "4\n4"]]
      ),
      aprog(
        "s2-p-intervalo",
        "Dentro do intervalo",
        50,
        `
Leia um número e imprima \`1\` se ele estiver entre 10 e 20 (incluindo os dois), ou \`0\` caso contrário. Faça com duas comparações, ou com a comparação sem sinal da aula.
`,
        "Subtrair 10 e comparar com 10 usando jbe resolve com uma única comparação.",
        stubMain("10 <= n <= 20"),
        [["10", "1"], ["20", "1"], ["15", "1"], ["9", "0"], ["21", "0"], ["-5", "0"], ["0", "0"]]
      ),
    ]),
    mod("s2-if", "if, else e escolhas", [
      lesson(
        "s2-l-if",
        "Como o if vira assembly",
        `
Um \`if\` de C vira um **salto sobre o bloco** quando a condição é falsa. Repare que a condição vira **o contrário**.

\`\`\`text
if (x > 5) {          cmp rax, 5
    A;                jle .depois      # se NÃO (x > 5), pula
}                     ... A ...
B;                .depois:
                      ... B ...
\`\`\`

## if / else
\`\`\`text
if (x > 5) { A } else { B }

    cmp rax, 5
    jle .senao
    ... A ...
    jmp .fim            # sem isso o else rodaria também
.senao:
    ... B ...
.fim:
\`\`\`

O \`jmp .fim\` no fim do bloco A é o que mais se esquece.

## Condições compostas
- **E** (\`&&\`): se qualquer teste falhar, pule para o "senão". Teste um depois do outro.
- **OU** (\`||\`): se qualquer teste for verdadeiro, pule para o bloco. Teste um depois do outro.

## cmov: escolher sem saltar
\`cmovCC destino, origem\` copia **só se** a condição vale. Dá para calcular o maior de dois sem nenhum salto:

\`\`\`text
cmp rax, rbx
cmovl rax, rbx      # se rax < rbx, rax = rbx
\`\`\`

## setcc: transformar a condição em 0 ou 1
\`setl al\` coloca 1 em \`al\` se a última comparação foi "menor", senão 0. Combine com \`movzx eax, al\` para ter um número completo.
`
      ),
      aprog(
        "s2-p-nota",
        "Conceito da nota",
        50,
        `
Leia uma nota de 0 a 100 e imprima o conceito em uma letra: \`A\` (90 ou mais), \`B\` (80 a 89), \`C\` (70 a 79), \`D\` (60 a 69) ou \`F\` (abaixo de 60).
`,
        "Compare do maior limite para o menor e carregue a letra em rdi com mov rdi, 'A'. Use print_char e depois print_nl.",
        stubMain("cadeia de comparações, da mais alta para a mais baixa"),
        [["95", "A"], ["90", "A"], ["89", "B"], ["75", "C"], ["60", "D"], ["59", "F"], ["0", "F"], ["100", "A"]]
      ),
      aprog(
        "s2-p-bissexto",
        "Ano bissexto",
        60,
        `
Leia um ano e imprima \`1\` se ele for bissexto, ou \`0\` se não for. É bissexto quando é divisível por 4, exceto os divisíveis por 100, a não ser que também sejam divisíveis por 400.
`,
        "Teste o resto da divisão (rdx depois de idiv) por 400, depois 100, depois 4.",
        stubMain("regra do 400, do 100 e do 4"),
        [["2000", "1"], ["1900", "0"], ["2024", "1"], ["2023", "0"], ["2100", "0"], ["2400", "1"], ["1996", "1"]]
      ),
    ]),
    mod("s2-lacos", "Laços", [
      lesson(
        "s2-l-lacos",
        "while, do-while e for",
        `
Um laço é um **salto para trás**. Os três laços de C são variações do mesmo padrão.

## while
\`\`\`text
while (i < n) { corpo; i++; }

.topo:
    cmp rcx, rbx
    jge .fim            # condição falsa: sai
    ... corpo ...
    inc rcx
    jmp .topo
.fim:
\`\`\`

## do-while
O teste fica no **fim**, e o salto condicional volta para o começo. É mais curto: só uma comparação por volta.

\`\`\`text
.topo:
    ... corpo ...
    dec rcx
    jnz .topo           # o dec já deixou ZF pronto, sem precisar de cmp
\`\`\`

## for
\`for (i = 0; i < n; i++)\` é um \`while\` com a inicialização antes e o incremento no fim.

\`\`\`asm
    .globl main
    .text
main:
    xor ecx, ecx            # i = 0
    xor eax, eax            # soma = 0
.topo:
    cmp rcx, 10
    jge .fim
    add rax, rcx            # soma += i
    inc rcx
    jmp .topo
.fim:
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

## Dicas
- Escolha um registrador para cada variável e **anote** qual é qual em comentários.
- \`loop .rótulo\` decrementa \`rcx\` e pula se não for zero. É compacto, mas costuma ser mais lento que \`dec\` + \`jnz\`.
- \`break\` é um \`jmp\` para o rótulo depois do laço. \`continue\` é um \`jmp\` para o incremento.
- Laços que dependem de divisão (como dígitos de um número) usam \`cqo\` e \`idiv\` a cada volta.
`
      ),
      aprog(
        "s2-p-contagem",
        "Contar até n",
        40,
        `
Leia \`n\` e imprima os números de 1 até \`n\`, um por linha. Se \`n\` for 0 ou negativo, não imprima nada.
`,
        "Use rcx como contador. Salte para o fim se rcx > n.",
        stubMain("laço de 1 até n"),
        [["3", "1\n2\n3"], ["1", "1"], ["0", ""], ["5", "1\n2\n3\n4\n5"]]
      ),
      aprog(
        "s2-p-soma-n",
        "Soma de 1 até n",
        40,
        `
Leia \`n\` e imprima a soma \`1 + 2 + … + n\`.
`,
        "Acumule em um registrador. A fórmula n*(n+1)/2 também vale, mas faça com o laço.",
        stubMain("acumule i em um laço"),
        [["10", "55"], ["1", "1"], ["0", "0"], ["100", "5050"], ["1000", "500500"]]
      ),
      aprog(
        "s2-p-fatorial",
        "Fatorial",
        50,
        `
Leia \`n\` (de 0 a 20) e imprima \`n!\`, o produto de 1 até \`n\`. O fatorial de 0 é 1.
`,
        "Comece com 1 e multiplique por cada i com imul.",
        stubMain("produto de 1 até n"),
        [["0", "1"], ["1", "1"], ["5", "120"], ["10", "3628800"], ["20", "2432902008176640000"]]
      ),
      aprog(
        "s2-p-fibonacci",
        "Fibonacci",
        60,
        `
Leia \`n\` (de 0 a 90) e imprima o n-ésimo número de Fibonacci, com \`fib(0) = 0\`, \`fib(1) = 1\` e \`fib(n) = fib(n-1) + fib(n-2)\`.
`,
        "Mantenha dois valores (o anterior e o atual) e avance n vezes.",
        stubMain("dois registradores avançam juntos"),
        [["0", "0"], ["1", "1"], ["2", "1"], ["10", "55"], ["50", "12586269025"], ["90", "2880067194370816120"]]
      ),
      aprog(
        "s2-p-potencia",
        "Potência",
        50,
        `
Leia a base \`a\` e o expoente \`b\` (com \`b ≥ 0\`) e imprima \`a\` elevado a \`b\`. Use um laço de multiplicações.
`,
        "Comece com 1 e multiplique por a, b vezes.",
        stubMain("multiplique a por ele mesmo b vezes"),
        [["2 10", "1024"], ["3 0", "1"], ["5 3", "125"], ["-2 3", "-8"], ["7 1", "7"], ["10 18", "1000000000000000000"]]
      ),
      aprog(
        "s2-p-soma-ate-zero",
        "Somar até o zero",
        50,
        `
Leia números até aparecer o \`0\` e imprima a soma de todos os lidos antes dele.
`,
        "Chame read_int dentro do laço e saia quando rax for zero (test rax, rax + jz).",
        stubMain("leia até encontrar 0"),
        [["3 4 5 0", "12"], ["0", "0"], ["10 -10 7 0", "7"], ["1 1 1 1 1 1 0", "6"]]
      ),
      aprog(
        "s2-p-primo",
        "É primo?",
        70,
        `
Leia \`n\` (maior ou igual a 1) e imprima \`1\` se ele for primo ou \`0\` se não for. Teste os divisores \`d\` enquanto \`d * d ≤ n\`.
`,
        "1 não é primo. Teste d = 2, 3, 4… e pare no primeiro que dividir (resto zero em rdx).",
        stubMain("divisores de 2 até a raiz de n"),
        [["1", "0"], ["2", "1"], ["3", "1"], ["4", "0"], ["17", "1"], ["91", "0"], ["97", "1"], ["1000003", "1"]]
      ),
      aprog(
        "s2-p-mdc",
        "Máximo divisor comum",
        60,
        `
Leia \`a\` e \`b\` (positivos) e imprima o seu MDC com o algoritmo de Euclides: enquanto \`b ≠ 0\`, troque \`(a, b)\` por \`(b, a mod b)\`.
`,
        "O resto da divisão fica em rdx depois de idiv. O novo a é o antigo b.",
        stubMain("Euclides: (a, b) → (b, a mod b)"),
        [["12 18", "6"], ["17 5", "1"], ["100 75", "25"], ["7 7", "7"], ["1071 462", "21"]]
      ),
      aprog(
        "s2-p-soma-digitos",
        "Soma dos dígitos",
        60,
        `
Leia \`n\` (maior ou igual a 0) e imprima a soma dos seus dígitos decimais. Por exemplo, 1234 dá 10.
`,
        "Divida por 10 repetidamente: o resto (rdx) é o último dígito e o quociente é o que sobra.",
        stubMain("n mod 10 e n / 10 em um laço"),
        [["1234", "10"], ["0", "0"], ["9", "9"], ["99999", "45"], ["1000000", "1"]]
      ),
      aprog(
        "s2-p-inverter-numero",
        "Inverter os dígitos",
        60,
        `
Leia \`n\` (maior ou igual a 0) e imprima o número com os dígitos invertidos. Por exemplo, 1234 vira 4321 e 1200 vira 21.
`,
        "A cada volta: r = r * 10 + (n mod 10); n = n / 10.",
        stubMain("monte o resultado dígito a dígito"),
        [["1234", "4321"], ["1200", "21"], ["7", "7"], ["0", "0"], ["100001", "100001"]]
      ),
      aprog(
        "s2-p-collatz",
        "Passos de Collatz",
        60,
        `
Leia \`n\` (maior ou igual a 1). Enquanto \`n\` for diferente de 1: se for par, divida por 2; se for ímpar, multiplique por 3 e some 1. Imprima quantos passos foram necessários.
`,
        "Teste o bit 0 para saber se é par. n/2 é um shr; 3n+1 é um lea.",
        stubMain("conte os passos até chegar em 1"),
        [["1", "0"], ["2", "1"], ["6", "8"], ["7", "16"], ["27", "111"], ["97", "118"]]
      ),
      aprog(
        "s2-p-popcount",
        "Contar bits ligados",
        60,
        `
Leia \`n\` (maior ou igual a 0) e imprima quantos bits têm valor 1 na sua forma binária. Por exemplo, 13 (\`1101\`) tem 3.
`,
        "A cada volta, some n & 1 e desloque n para a direita, até n virar 0.",
        stubMain("some o bit 0 e desloque"),
        [["13", "3"], ["0", "0"], ["255", "8"], ["1024", "1"], ["1000000007", "16"]]
      ),
      quiz(
        "s2-q-lacos",
        "Quiz: laços",
        [
          { type: "num", q: "`xor eax, eax` / `mov ecx, 1` / `.l: add eax, ecx` / `inc ecx` / `cmp ecx, 5` / `jle .l`. Qual o valor final de `eax`?", answer: 15, verify: "    xor eax, eax\n    mov ecx, 1\n.l:\n    add eax, ecx\n    inc ecx\n    cmp ecx, 5\n    jle .l", explain: "O laço soma 1+2+3+4+5. O `jle` volta enquanto `ecx ≤ 5`." },
          { type: "num", q: "`mov rcx, 4` / `xor eax, eax` / `.l: add rax, 3` / `dec rcx` / `jnz .l`. Qual o valor final de `rax`?", answer: 12, verify: "    mov rcx, 4\n    xor eax, eax\n.l:\n    add rax, 3\n    dec rcx\n    jnz .l", explain: "O corpo roda 4 vezes e soma 3 em cada: 12. O `dec` já prepara o ZF para o `jnz`." },
          { type: "num", q: "`mov rax, 1` / `mov rcx, 10` / `.l: shl rax, 1` / `loop .l`. Qual o valor final de `rax`?", answer: 1024, verify: "    mov rax, 1\n    mov rcx, 10\n.l:\n    shl rax, 1\n    loop .l", explain: "`loop` decrementa `rcx` e repete 10 vezes: 2¹⁰." },
          choice("O que acontece se esquecermos o `jmp .fim` no fim do bloco \"então\" de um if/else?", ["Nada, o programa funciona", "O bloco \"senão\" também executa", "O programa não monta", "O laço vira infinito"], 1, "Sem o `jmp`, a execução \"cai\" no bloco seguinte."),
          choice("Qual é o laço com um único salto condicional por volta?", ["while", "do-while", "for com break", "Nenhum"], 1, "No do-while o teste fica no fim; o salto condicional volta ao topo."),
        ]
      ),
      lesson(
        "s2-l-aninhados",
        "Laços dentro de laços",
        `
Para ter um laço dentro de outro, use **registradores diferentes** para cada contador e cuide para que a rotina que você chama não os altere. A biblioteca Buture preserva todos os registradores, então \`rcx\` e \`rbx\` estão seguros em volta dos \`call print_*\`.

\`\`\`asm
    .globl main
    .text
main:
    call read_int
    mov rbx, rax            # n
    mov r8, 1               # linha = 1
.linha:
    cmp r8, rbx
    jg .fim
    mov rcx, r8             # colunas = linha
.coluna:
    mov rdi, '*'
    call print_char
    dec rcx
    jnz .coluna
    call print_nl
    inc r8
    jmp .linha
.fim:
    xor eax, eax
    ret
\`\`\`

Este programa imprime um triângulo de asteriscos: a linha \`i\` tem \`i\` asteriscos.

## Cuidados
- Dê nomes aos rótulos que mostrem o laço (\`.linha\`, \`.coluna\`) em vez de \`.l1\`, \`.l2\`.
- Se o laço interno usa \`rcx\`, o externo **não** pode usar \`rcx\`.
- Funções suas (com \`call\`) podem alterar \`rax\`, \`rcx\`, \`rdx\`, \`rsi\`, \`rdi\` e \`r8–r11\`. Na lição de funções você verá como proteger o que importa.
`
      ),
      aprog(
        "s2-p-triangulo",
        "Triângulo de asteriscos",
        70,
        `
Leia \`n\` e imprima um triângulo: a linha \`i\` (de 1 a \`n\`) tem \`i\` asteriscos \`*\`.
`,
        "Dois laços: o de fora conta as linhas, o de dentro imprime os asteriscos com print_char.",
        stubMain("laço de linhas com laço de colunas"),
        [["3", "*\n**\n***"], ["1", "*"], ["5", "*\n**\n***\n****\n*****"], ["0", ""]]
      ),
      aprog(
        "s2-p-tabuada",
        "Tabuada",
        60,
        `
Leia \`n\` e imprima a tabuada de \`n\`: os produtos \`n × 1\` até \`n × 10\`, um por linha.
`,
        "Laço de 1 a 10 com imul.",
        stubMain("n * i para i de 1 até 10"),
        [["7", "7\n14\n21\n28\n35\n42\n49\n56\n63\n70"], ["1", "1\n2\n3\n4\n5\n6\n7\n8\n9\n10"], ["-2", "-2\n-4\n-6\n-8\n-10\n-12\n-14\n-16\n-18\n-20"]]
      ),
      lesson(
        "s2-l-switch",
        "switch e tabela de saltos",
        `
Um \`switch\` com muitos casos seguidos é compilado como uma **tabela de saltos**: um vetor de endereços de código. Em vez de comparar com cada caso, o programa usa o valor como índice e salta direto.

\`\`\`asm
    .globl main
    .data
tabela: .quad .zero_, .um, .dois
    .text
main:
    call read_int           # lê 0, 1 ou 2
    cmp rax, 2
    ja .outro               # sem sinal: pega negativos também
    lea rcx, [rip + tabela]
    jmp [rcx + rax*8]       # salta para tabela[rax]
.zero_:
    mov rdi, 100
    jmp .imprime
.um:
    mov rdi, 111
    jmp .imprime
.dois:
    mov rdi, 222
    jmp .imprime
.outro:
    mov rdi, -1
.imprime:
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

- \`.quad .zero_, .um, .dois\` guarda os **endereços** dos três rótulos, 8 bytes cada.
- \`[rcx + rax*8]\` escolhe a entrada \`rax\` da tabela. A escala 8 é o tamanho de cada endereço.
- \`jmp [memória]\` salta para o endereço **guardado** lá.
- O \`ja\` (sem sinal) deixa passar só 0, 1 e 2: um número negativo vira enorme e cai em \`.outro\`, protegendo a tabela.

Para poucos casos, uma sequência de \`cmp\` e \`je\` é igual ou melhor. A tabela vence quando os casos são muitos e seguidos.
`
      ),
      aprog(
        "s2-p-dia",
        "Dia da semana",
        70,
        `
Leia um número de 1 a 7 e imprima o dia da semana (\`domingo\`, \`segunda\`, \`terca\`, \`quarta\`, \`quinta\`, \`sexta\`, \`sabado\`). Para outro valor, imprima \`invalido\`. Se quiser, use uma tabela de saltos ou uma tabela de textos.
`,
        "Uma tabela .quad com os endereços de sete textos .asciz permite imprimir com mov rdi, [tabela + rax*8 - 8].",
        stubMain("de 1 a 7: um texto por dia"),
        [["1", "domingo"], ["2", "segunda"], ["3", "terca"], ["4", "quarta"], ["5", "quinta"], ["6", "sexta"], ["7", "sabado"], ["0", "invalido"], ["8", "invalido"], ["-3", "invalido"]]
      ),
    ]),
  ],
};
