import type { Track } from "../../types";
import { aprog, callMain, choice, lesson, mod, quiz, stubFns, stubMain } from "../h";

const cases = (...rows: string[]): string => `${rows.length}\n${rows.join("\n")}`;

const DBL = `typedef double (__attribute__((sysv_abi)) *fdd)(double, double);`;
const dblMain = (fn: string, fmt: string): string =>
  `    int casos = (int)rd();\n    fdd f = (fdd)${fn};\n    for (int k = 0; k < casos; k++) {\n        double a = 0, b = 0;\n        if (scanf("%lf %lf", &a, &b) != 2) break;\n        printf("${fmt}\\n", f(a, b));\n    }`;

export const porDentro: Track = {
  id: "asm-por-dentro",
  title: "4 · Por dentro do C",
  blurb: "Ler o que o GCC gera, bits e otimizações, structs e ponto flutuante.",
  modules: [
    mod("s4-gcc", "Ler o assembly do GCC", [
      lesson(
        "s4-l-gcc",
        "O que o GCC gera",
        `
Cada programa em C vira assembly no caminho até o executável. Dá para **ver** o resultado: no **modo C**, abra o menu **Executar › Ver assembly gerado pelo GCC** (ou a aba **Assembly**). Cada trecho vem ligado à linha de C que o produziu; clique nele para ir até a linha.

## O padrão de uma função em \`-O0\`
\`\`\`c
int soma(int a, int b) {
    int r = a + b;
    return r;
}
\`\`\`

\`\`\`text
soma:
    push rbp
    mov rbp, rsp                  # prólogo: abre o quadro
    mov DWORD PTR -20[rbp], edi   # a  (1º argumento)
    mov DWORD PTR -24[rbp], esi   # b  (2º argumento)
    mov edx, DWORD PTR -20[rbp]
    mov eax, DWORD PTR -24[rbp]
    add eax, edx                  # a + b
    mov DWORD PTR -4[rbp], eax    # r
    mov eax, DWORD PTR -4[rbp]    # valor de retorno em eax
    pop rbp
    ret
\`\`\`

Em \`-O0\` o GCC é **literal**: guarda cada variável na pilha e relê. É lento, mas casa linha por linha com o C, ótimo para estudar e depurar.

## Dicionário rápido
| Em C | No assembly |
|---|---|
| \`int\` | registradores de 32 bits (\`eax\`, \`edi\`) e \`DWORD PTR\` |
| \`long\`, ponteiro | 64 bits (\`rax\`, \`QWORD PTR\`) |
| \`char\` | 8 bits (\`al\`, \`BYTE PTR\`) |
| variável local | \`[rbp - N]\` |
| \`if (a > b)\` | \`cmp\` e um salto com a condição invertida |
| \`for\`, \`while\` | rótulos e um salto para trás |
| \`a[i]\` | \`[base + i*tamanho]\` |
| chamada \`f(x)\` | argumento em \`edi\`/\`rdi\`, depois \`call f\` |

## A sintaxe do GCC
O GCC escreve \`DWORD PTR -4[rbp]\`. É o mesmo que \`dword ptr [rbp - 4]\`: o montador aceita os dois jeitos.

## Do C para o ASM
Com o assembly gerado aberto, o botão **Abrir como programa ASM** cria uma aba no modo Assembly com o código e a linha de C como comentário em cada trecho. Você pode editar, executar e depurar passo a passo.
`
      ),
      quiz(
        "s4-q-ler-asm",
        "Quiz: lendo assembly",
        [
          choice("Que função é essa? `mov eax, edi` / `add eax, esi` / `ret`", ["`int dobro(int a)`", "`int soma(int a, int b)`", "`int zero(void)`", "`void f(void)`"], 1, "O primeiro argumento (`edi`) é copiado para `eax` e o segundo (`esi`) é somado. O resultado fica em `eax`: uma soma de dois `int`."),
          choice("O que `cmp DWORD PTR -4[rbp], 5` seguido de `jle .L2` vem de, em C?", ["`if (x > 5) { ... }`", "`if (x <= 5) { ... }`", "`while (x < 5)`", "`x = 5;`"], 0, "O GCC salta sobre o bloco quando a condição é **falsa**: `jle` pula se `x <= 5`, então o bloco roda quando `x > 5`."),
          { type: "num", q: "Com `rdi = 7`, qual o valor de `rax` depois de `lea eax, [rdi + rdi*2]`?", answer: 21, verify: "    mov rdi, 7\n    lea eax, [rdi + rdi*2]", explain: "É `rdi + rdi×2 = 3 × rdi`. O GCC usa `lea` para multiplicar por 3, 5 ou 9 sem `imul`." },
          choice("`xor eax, eax` é a forma curta de escrever…", ["`mov eax, 1`", "`mov eax, 0`", "`not eax`", "`neg eax`"], 1, "Um valor xor ele mesmo dá zero. A instrução é menor que `mov eax, 0`."),
          choice("Em C, `x / 2` para um `int` com sinal costuma virar…", ["`sar` sozinho", "`shr` sozinho", "`sar` com um ajuste para negativos", "`imul`"], 2, "Dividir por 2 com sinal arredonda em direção a zero. O `sar` sozinho arredonda para baixo, então o compilador soma o bit de sinal antes."),
        ]
      ),
      lesson(
        "s4-l-o2",
        "Otimizações: -O0 contra -O2",
        `
O flag \`-O2\` pede ao GCC para gerar código **mais rápido**. Troque a otimização na aba **Assembly** e compare. O que costuma mudar:

- **Variáveis viram registradores.** Nada de \`[rbp - 4]\`: o valor fica em \`eax\`, \`ecx\`…
- **Contas com constantes são feitas na compilação.** \`2 * 3 + 1\` vira \`mov eax, 7\`.
- **Multiplicações e divisões por constantes viram deslocamentos** (\`x * 8\` → \`shl\`) ou \`lea\`.
- **Funções pequenas são embutidas** (\`inline\`): o \`call\` some.
- **Laços são desenrolados** ou transformados em instruções vetoriais.
- **Código que não afeta o resultado é removido.**

\`\`\`c
int soma_ate(int n) {
    int s = 0;
    for (int i = 1; i <= n; i++) s += i;
    return s;
}
\`\`\`

Em \`-O2\` o GCC pode trocar o laço pela fórmula \`n * (n + 1) / 2\`. Ele entende o que o laço faz.

## Por que importa para quem estuda
- No depurador, em código otimizado as variáveis "somem" e as linhas pulam: é normal.
- Medir velocidade só faz sentido com otimização ligada.
- Um \`for\` vazio de espera pode ser **apagado** pelo otimizador.

## O que o aluno deve saber
Otimizar é trocar instruções por outras **equivalentes e mais baratas**. As lições seguintes mostram truques que o compilador faz por você, e que valem na hora de escrever assembly à mão.
`
      ),
      lesson(
        "s4-l-struct",
        "Structs e alinhamento",
        `
Uma \`struct\` é um bloco de memória em que cada campo tem um **deslocamento** fixo. Acessar \`p->campo\` vira \`[rdi + deslocamento]\`.

\`\`\`c
struct Ponto { int x; int y; };       // x em +0, y em +4, tamanho 8
\`\`\`

\`\`\`text
mov eax, [rdi]        # p->x
mov edx, [rdi + 4]    # p->y
\`\`\`

## Alinhamento
O processador prefere que um dado de N bytes fique em um endereço **múltiplo de N**. Por isso o compilador deixa **buracos** (padding) entre os campos:

\`\`\`c
struct A { char a; int b; char c; };
// a em +0, [3 bytes vazios], b em +4, c em +8, [3 de padding no fim] → tamanho 12
\`\`\`

- O tamanho final é arredondado para o maior alinhamento entre os campos.
- Ordenar os campos do **maior para o menor** costuma economizar espaço.
- Um vetor de structs coloca uma struct depois da outra: o elemento \`i\` está em \`base + i * sizeof\`.

## Vetor de structs
\`\`\`text
# struct Ponto vet[10];  vet[i].y
imul rcx, rcx, 8          # tamanho de cada Ponto
mov eax, [rdi + rcx + 4]  # + deslocamento do campo y
\`\`\`
`
      ),
      quiz(
        "s4-q-struct",
        "Quiz: tamanho e deslocamento",
        [
          { type: "num", q: "`struct { char a; int b; char c; }`: qual o tamanho em bytes?", answer: 12, explain: "`a` em 0; `b` precisa de múltiplo de 4, vai para 4; `c` em 8; o total é arredondado para múltiplo de 4: 12." },
          { type: "num", q: "`struct { int x; char y; }`: qual o tamanho em bytes?", answer: 8, explain: "`x` ocupa 0 a 3, `y` fica em 4, e o fim é arredondado para múltiplo de 4: 8." },
          { type: "num", q: "`struct { double d; char c; }`: qual o tamanho em bytes?", answer: 16, explain: "O `double` pede alinhamento de 8, então a struct inteira é arredondada para múltiplo de 8: 16." },
          { type: "num", q: "`struct { char a; short b; }`: em que deslocamento fica `b`?", answer: 2, explain: "`short` tem 2 bytes e pede endereço par. Depois do `char` em 0, ele vai para 2." },
          { type: "num", q: "`struct { long a; char b[3]; short c; }`: em que deslocamento fica `c`?", answer: 12, explain: "`a` em 0 a 7, `b` em 8 a 10, `c` pede endereço par: 12." },
        ]
      ),
    ]),
    mod("s4-bits", "Truques de bits e velocidade", [
      lesson(
        "s4-l-truques",
        "Truques que o compilador usa",
        `
Estes são os atalhos que aparecem sempre em código otimizado.

| Em C | Em assembly |
|---|---|
| \`x * 2ⁿ\` | \`shl x, n\` |
| \`x / 2ⁿ\` (sem sinal) | \`shr x, n\` |
| \`x % 2ⁿ\` (sem sinal) | \`and x, 2ⁿ - 1\` |
| \`x * 3\`, \`x * 5\`, \`x * 9\` | \`lea r, [x + x*2]\`, \`[x + x*4]\`, \`[x + x*8]\` |
| \`x = 0\` | \`xor eax, eax\` |
| \`x == 0\` | \`test x, x\` |
| \`a < b ? a : b\` | \`cmp\` e \`cmov\` (sem salto) |
| arredondar para cima ao múltiplo de 16 | \`add x, 15\` e \`and x, -16\` |

## Divisão com sinal por potência de 2
\`sar\` arredonda para **baixo** (em direção a −∞), mas o C arredonda para zero. Para \`x / 8\` com sinal, some 7 antes de deslocar quando \`x\` for negativo:

\`\`\`text
lea rax, [rdi + 7]
test rdi, rdi
cmovs rdi, rax          # se rdi < 0, usa rdi + 7
sar rdi, 3
\`\`\`

## Sem saltos
Saltos mal previstos custam muitos ciclos. \`cmov\` e \`setcc\` escolhem sem saltar:

\`\`\`text
# min(rdi, rsi)
mov rax, rsi
cmp rdi, rsi
cmovl rax, rdi
\`\`\`

## Instruções de bits prontas
- \`popcnt rax, rdi\`: conta bits 1 de uma vez.
- \`bswap rax\`: inverte a ordem dos bytes (converter endianness).
- \`rol rax, n\` / \`ror rax, n\`: gira os bits.
- \`bsf\` / \`bsr\`: posição do primeiro e do último bit ligado.

## Máscaras
\`-16\` em complemento de 2 é \`...11110000\`: um \`and\` com ele **zera os 4 bits de baixo** e arredonda para baixo ao múltiplo de 16. O número é o mesmo \`~15\` em C.
`
      ),
      aprog(
        "s4-p-div8",
        "Dividir por 8 como o C",
        80,
        `
Leia \`n\` e imprima \`n / 8\` como o C faz (arredondando em direção a zero), **sem usar \`idiv\`**. Para números negativos, some 7 antes de deslocar.
`,
        "lea rax, [rdi + 7]; test rdi, rdi; cmovs rdi, rax; sar rdi, 3.",
        stubMain("use sar com o ajuste para negativos"),
        [["17", "2"], ["-1", "0"], ["-8", "-1"], ["-9", "-1"], ["-16", "-2"], ["0", "0"], ["1000", "125"]]
      ),
      aprog(
        "s4-p-arredonda",
        "Arredondar para cima",
        60,
        `
Leia \`n\` (maior ou igual a 0) e imprima o menor múltiplo de 16 que seja maior ou igual a \`n\`. Use uma máscara, sem dividir.
`,
        "(n + 15) & -16.",
        stubMain("add 15 e depois and -16"),
        [["0", "0"], ["1", "16"], ["16", "16"], ["17", "32"], ["100", "112"], ["1000", "1008"]]
      ),
      aprog(
        "s4-f-minimo",
        "Mínimo sem saltos",
        70,
        `
Implemente \`minimo\`: recebe dois números em \`rdi\` e \`rsi\` e devolve o menor em \`rax\`. **Desafio:** use no máximo 4 instruções (contando o \`ret\`), sem nenhum salto.
`,
        "mov rax, rsi; cmp rdi, rsi; cmovl rax, rdi; ret.",
        stubFns("no máximo 4 instruções, sem saltos", "minimo"),
        [[cases("3 9", "9 3", "-5 -2", "7 7"), "3\n3\n-5\n7"]],
        { fns: ["minimo"], main: callMain("minimo", 2), maxInsns: 4 }
      ),
      aprog(
        "s4-f-sinal",
        "Sinal sem saltos",
        80,
        `
Implemente \`sinal\`: recebe um número em \`rdi\` e devolve \`-1\`, \`0\` ou \`1\` em \`rax\`, **sem saltos** e em no máximo 7 instruções (contando o \`ret\`). Dica: \`setg\` e \`sets\`.
`,
        "rax = (rdi > 0) - (rdi < 0). Use test rdi, rdi, depois setg e sets em registradores de 8 bits diferentes.",
        stubFns("no máximo 7 instruções, sem saltos", "sinal"),
        [[cases("5", "-9", "0", "1000000", "-1"), "1\n-1\n0\n1\n-1"]],
        { fns: ["sinal"], main: callMain("sinal", 1), maxInsns: 7 }
      ),
      aprog(
        "s4-f-bswap",
        "Inverter os bytes",
        60,
        `
Implemente \`inverter_bytes\`: recebe um número de 64 bits em \`rdi\` e devolve o mesmo número com a **ordem dos 8 bytes invertida**. Use a instrução \`bswap\`, em no máximo 3 instruções.
`,
        "mov rax, rdi; bswap rax; ret.",
        stubFns("bswap inverte a ordem dos bytes", "inverter_bytes"),
        [[cases("0x0102030405060708", "1", "255"), "578437695752307201\n72057594037927936\n-72057594037927936"]],
        { fns: ["inverter_bytes"], main: callMain("inverter_bytes", 1), maxInsns: 3 }
      ),
      aprog(
        "s4-f-popcnt",
        "Contar bits com popcnt",
        60,
        `
Implemente \`contar_bits\`: recebe um número em \`rdi\` e devolve quantos bits 1 ele tem. Use a instrução \`popcnt\`, em no máximo 2 instruções.
`,
        "popcnt rax, rdi; ret.",
        stubFns("popcnt faz tudo", "contar_bits"),
        [[cases("13", "0", "255", "-1", "1024"), "3\n0\n8\n64\n1"]],
        { fns: ["contar_bits"], main: callMain("contar_bits", 1), maxInsns: 2 }
      ),
      aprog(
        "s4-f-rotacao",
        "Girar bits",
        70,
        `
Implemente \`girar\`: recebe um número em \`rdi\` e uma quantidade \`n\` em \`rsi\` (de 0 a 63). Devolve o número com os 64 bits **girados para a esquerda** \`n\` posições: os bits que saem pela esquerda voltam pela direita.
`,
        "rol aceita a quantidade em cl. Copie rsi para rcx antes.",
        stubFns("rol com a quantidade em cl", "girar"),
        [[cases("1 4", "0x8000000000000000 1", "255 8", "5 0"), "16\n1\n65280\n5"]],
        { fns: ["girar"], main: callMain("girar", 2), maxInsns: 5 }
      ),
      aprog(
        "s4-f-alinha",
        "Alinhar para cima",
        60,
        `
Implemente \`alinha16\`: recebe um número em \`rdi\` e devolve o menor múltiplo de 16 maior ou igual a ele. Em no máximo 3 instruções.
`,
        "lea rax, [rdi + 15]; and rax, -16; ret.",
        stubFns("(n + 15) & -16", "alinha16"),
        [[cases("0", "1", "16", "17", "1000"), "0\n16\n16\n32\n1008"]],
        { fns: ["alinha16"], main: callMain("alinha16", 1), maxInsns: 3 }
      ),
    ]),
    mod("s4-sse", "Ponto flutuante e vetores", [
      lesson(
        "s4-l-sse",
        "Números com vírgula: SSE",
        `
Números de ponto flutuante (\`float\`, \`double\`) **não** usam \`rax\` e companhia. Eles têm 16 registradores próprios de 128 bits: \`xmm0\` a \`xmm15\`. Uma operação escalar usa só os 32 bits (\`float\`) ou 64 bits (\`double\`) de baixo.

| Instrução | Efeito |
|---|---|
| \`movsd a, b\` | copia um double |
| \`addsd\`, \`subsd\`, \`mulsd\`, \`divsd\` | soma, subtrai, multiplica e divide doubles |
| \`sqrtsd a, b\` | raiz quadrada |
| \`cvtsi2sd xmm, r64\` | converte um inteiro em double |
| \`cvttsd2si r64, xmm\` | converte um double em inteiro (truncando) |
| \`comisd a, b\` | compara doubles (usa \`ja\`, \`jb\`, \`je\`) |

Para \`float\`, troque o final \`sd\` por \`ss\` (\`addss\`, \`movss\`…).

## Convenção de chamada
- Os argumentos \`double\` entram em \`xmm0\`, \`xmm1\`, \`xmm2\`…
- O resultado volta em \`xmm0\`.

\`\`\`asm
    .globl main
    .data
metade: .double 0.5
    .text
media:                          # double media(double a, double b)
    addsd xmm0, xmm1
    mulsd xmm0, qword ptr [rip + metade]
    ret

main:
    mov eax, 7
    cvtsi2sd xmm0, rax          # xmm0 = 7.0
    mov eax, 10
    cvtsi2sd xmm1, rax          # xmm1 = 10.0
    sub rsp, 8                  # alinha a pilha antes do call
    call media                  # xmm0 = 8.5
    add rsp, 8
    cvttsd2si rdi, xmm0         # 8 (trunca)
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

- Constantes de ponto flutuante vão para a memória (\`.double\`) e são lidas com \`[rip + rótulo]\`. Não existe \`mov xmm0, 0.5\`.
- Zerar um registrador \`xmm\`: \`pxor xmm0, xmm0\`.
- A biblioteca Buture não imprime números com vírgula: converta para inteiro com \`cvttsd2si\` ou use \`printf\` do C.
`
      ),
      aprog(
        "s4-f-media",
        "Média de dois doubles",
        80,
        `
Implemente \`media\`: recebe dois \`double\` em \`xmm0\` e \`xmm1\` e devolve a média em \`xmm0\`.
`,
        "addsd xmm0, xmm1 e multiplique por 0.5 guardado em .data com .double.",
        `    .data
metade: .double 0.5
    .text
media:
    # xmm0 = a, xmm1 = b → média em xmm0

    ret
`,
        [["4\n1 3\n2.5 3.5\n-4 4\n10 20", "2.000\n3.000\n0.000\n15.000"]],
        { fns: ["media"], decls: DBL, main: dblMain("media", "%.3f") }
      ),
      aprog(
        "s4-f-hipotenusa",
        "Hipotenusa",
        90,
        `
Implemente \`hipotenusa\`: recebe os catetos \`a\` e \`b\` (doubles em \`xmm0\` e \`xmm1\`) e devolve \`√(a² + b²)\` em \`xmm0\`. Use \`sqrtsd\`.
`,
        "mulsd xmm0, xmm0; mulsd xmm1, xmm1; addsd xmm0, xmm1; sqrtsd xmm0, xmm0.",
        stubFns("a² + b² e depois sqrtsd", "hipotenusa"),
        [["4\n3 4\n5 12\n1 1\n0 7", "5.000\n13.000\n1.414\n7.000"]],
        { fns: ["hipotenusa"], decls: DBL, main: dblMain("hipotenusa", "%.3f") }
      ),
      lesson(
        "s4-l-simd",
        "SIMD: várias contas de uma vez",
        `
**SIMD** (uma instrução, vários dados) usa os registradores \`xmm\` inteiros: 128 bits guardam **4 inteiros de 32 bits** ou 2 de 64. Uma única instrução opera nos quatro ao mesmo tempo.

\`\`\`asm
    .globl main
    .data
    .align 16
a:  .long 1, 2, 3, 4
b:  .long 10, 20, 30, 40
    .bss
    .align 16
r:  .zero 16
    .text
main:
    movdqu xmm0, [rip + a]       # carrega 4 inteiros
    movdqu xmm1, [rip + b]
    paddd xmm0, xmm1             # soma 4 pares de uma vez
    movdqu [rip + r], xmm0       # grava o resultado
    xor ecx, ecx
.l:
    cmp rcx, 4
    jge .fim
    lea rdx, [rip + r]
    movsxd rdi, dword ptr [rdx + rcx*4]
    call print_int
    mov rdi, ' '
    call print_char
    inc rcx
    jmp .l
.fim:
    call print_nl
    xor eax, eax
    ret
\`\`\`

Saída: \`11 22 33 44\`.

## Instruções comuns
| Instrução | Efeito |
|---|---|
| \`movdqu\` | carrega/guarda 16 bytes (qualquer endereço) |
| \`paddd\` / \`psubd\` | soma/subtrai 4 inteiros de 32 bits |
| \`pxor\` | xor de 128 bits (zera com \`pxor xmm0, xmm0\`) |
| \`addps\`, \`mulps\` | contas em 4 \`float\` de uma vez |

Com \`-O3\`, o GCC **vetoriza** laços simples sozinho. Em um somatório de milhares de números, isso pode multiplicar a velocidade por 4 ou mais. Existem extensões maiores (AVX, com \`ymm\` de 256 bits), mas a ideia é a mesma.
`
      ),
      lesson(
        "s4-l-syscall",
        "Chamadas ao sistema (Linux)",
        `
No fundo, todo \`printf\` termina em uma **chamada ao sistema**: um pedido ao kernel. No Linux x86-64 ela se faz com a instrução \`syscall\`:

| Registrador | Papel |
|---|---|
| \`rax\` | número da chamada (1 = \`write\`, 60 = \`exit\`) |
| \`rdi\`, \`rsi\`, \`rdx\` | 1º, 2º e 3º argumentos |

\`\`\`text
# escreve "Oi\\n" na tela (descritor 1) — só no Linux
    mov eax, 1              # write
    mov edi, 1              # stdout
    lea rsi, [rip + msg]    # endereço do texto
    mov edx, 3              # tamanho
    syscall
\`\`\`

- \`write(fd, buffer, tamanho)\` escreve bytes. \`read\` (número 0) lê.
- \`exit(código)\` (número 60) termina o programa na hora.
- \`syscall\` destrói \`rcx\` e \`r11\`.

## Por que este curso não usa
O **Windows não tem** chamadas ao sistema estáveis para programas: os números mudam entre versões, e o caminho oficial é passar pelas bibliotecas (\`kernel32\`). Por isso o ButureBlocks usa a biblioteca Buture, que funciona nos dois sistemas.

Se você está no Linux, vale experimentar: é o jeito mais direto de ver o que a libc faz por baixo.
`
      ),
      quiz(
        "s4-q-final",
        "Quiz final: Assembly Buture",
        [
          { type: "num", q: "`mov rax, 100` / `shl rax, 3`. Qual o valor de `rax`?", answer: 800, verify: "    mov rax, 100\n    shl rax, 3", explain: "Deslocar 3 bits para a esquerda multiplica por 2³ = 8." },
          { type: "num", q: "`mov rax, -100` / `sar rax, 2`. Qual o valor de `rax`?", answer: -25, verify: "    mov rax, -100\n    sar rax, 2", explain: "−100 ÷ 4 = −25. O `sar` preserva o sinal." },
          { type: "num", q: "`mov rax, 37` / `and rax, 15`. Qual o valor de `rax`?", answer: 5, verify: "    mov rax, 37\n    and rax, 15", explain: "`and` com `2⁴ − 1` é o resto da divisão por 16: 37 = 2×16 + 5." },
          { type: "num", q: "`mov rax, 0x00ff` / `popcnt rax, rax`. Qual o valor de `rax`?", answer: 8, verify: "    mov rax, 0x00ff\n    popcnt rax, rax", explain: "`0xff` tem 8 bits ligados." },
          choice("Por que `xor eax, eax` é melhor que `mov rax, 0`?", ["Porque `xor` é mais lento", "Porque é menor e zera o `rax` inteiro", "Porque `mov` não aceita zero", "Porque `xor` preserva as flags"], 1, "Escrever em `eax` zera os 32 bits de cima. Fica menor e mais rápido."),
          choice("Qual a diferença entre `jl` e `jb`?", ["Nenhuma", "`jl` lê com sinal, `jb` lê sem sinal", "`jl` é mais rápido", "`jb` só vale para bytes"], 1, "Os dois comparam o resultado do `cmp`, mas com leituras diferentes dos mesmos bits."),
        ]
      ),
    ]),
  ],
};
