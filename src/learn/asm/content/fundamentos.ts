import type { Track } from "../../types";
import { aprog, choice, lesson, mod, order, quiz, stubMain } from "../h";

export const fundamentos: Track = {
  id: "asm-fundamentos",
  title: "1 · Fundamentos",
  blurb: "Bits, registradores, mov, aritmética e a biblioteca Buture.",
  modules: [
    mod("s1-bits", "Números por dentro", [
      lesson(
        "s1-l-bits",
        "Bits, bytes e hexadecimal",
        `
O processador só entende **bits**: valores que são 0 ou 1. Oito bits formam um **byte**, e um byte guarda 256 valores diferentes (de 0 a 255). Registradores de 64 bits guardam 8 bytes.

## Hexadecimal
Escrever 64 zeros e uns é cansativo. O **hexadecimal** (base 16) usa os dígitos \`0-9\` e \`a-f\` e cada dígito vale exatamente 4 bits. Em assembly, números em hexa começam com \`0x\`.

| Decimal | Binário | Hexa |
|---|---|---|
| 5 | \`0101\` | \`0x5\` |
| 10 | \`1010\` | \`0xa\` |
| 15 | \`1111\` | \`0xf\` |
| 255 | \`1111 1111\` | \`0xff\` |

## Números negativos: complemento de 2
Para guardar \`-1\`, o processador usa **complemento de 2**: inverte todos os bits e soma 1. Em 8 bits, \`-1\` é \`1111 1111\` (\`0xff\`). O bit mais à esquerda é o **bit de sinal**: 1 significa negativo.

- O mesmo padrão de bits pode ser lido com ou sem sinal. \`0xff\` é 255 sem sinal e −1 com sinal.
- Quem decide a leitura é a instrução que você usa depois (por exemplo, \`jl\` lê com sinal e \`jb\` lê sem sinal).

## Tamanhos
| Nome | Bits | Palavra em assembly |
|---|---|---|
| byte | 8 | \`byte\` |
| word | 16 | \`word\` |
| dword | 32 | \`dword\` |
| qword | 64 | \`qword\` |
`
      ),
      quiz(
        "s1-q-bits",
        "Quiz: bits e hexadecimal",
        [
          { type: "num", q: "Quanto vale `0xff` em decimal?", answer: 255, verify: "    mov rax, 0xff", explain: "`ff` são dois dígitos de 4 bits cheios: 15×16 + 15 = 255." },
          { type: "num", q: "Quanto vale o binário `1010` em decimal?", answer: 10, verify: "    mov rax, 0b1010", explain: "8 + 2 = 10. Em hexa é `0xa`." },
          { type: "num", q: "Quantos valores diferentes cabem em 1 byte?", answer: 256, explain: "8 bits dão 2⁸ = 256 combinações (0 a 255 sem sinal)." },
          choice("Em 8 bits com complemento de 2, qual padrão representa −1?", ["`0x00`", "`0x01`", "`0x80`", "`0xff`"], 3, "Todos os bits em 1. Somando 1 a `0xff`, o resultado volta a `0x00`."),
          { type: "num", q: "Depois de `mov rax, 0x1234`, qual o valor de `al` (o byte mais baixo), em decimal?", answer: 52, verify: "    mov rax, 0x1234\n    movzx eax, al", explain: "`al` guarda os 8 bits de baixo: `0x34`, que é 3×16 + 4 = 52." },
        ]
      ),
    ]),
    mod("s1-regs", "Registradores e o primeiro programa", [
      lesson(
        "s1-l-regs",
        "Registradores",
        `
**Registradores** são pequenas memórias dentro do processador. São o lugar mais rápido para guardar um valor, e quase toda instrução trabalha com eles.

## Os 16 de uso geral
\`rax\`, \`rbx\`, \`rcx\`, \`rdx\`, \`rsi\`, \`rdi\`, \`rbp\`, \`rsp\` e \`r8\` até \`r15\`. Todos têm 64 bits. Alguns têm papéis combinados:

- \`rax\`: resultado de funções e de multiplicações e divisões.
- \`rdi\`, \`rsi\`, \`rdx\`, \`rcx\`: primeiros argumentos das funções (convenção do Linux).
- \`rsp\`: topo da pilha. \`push\`, \`pop\`, \`call\` e \`ret\` mudam ele.
- \`rip\`: endereço da próxima instrução. Você não escreve nele diretamente.

## Partes de um registrador
Cada registrador pode ser usado inteiro ou em pedaços:

| 64 bits | 32 bits | 16 bits | 8 bits |
|---|---|---|---|
| \`rax\` | \`eax\` | \`ax\` | \`al\` |
| \`rbx\` | \`ebx\` | \`bx\` | \`bl\` |
| \`rsi\` | \`esi\` | \`si\` | \`sil\` |
| \`r8\` | \`r8d\` | \`r8w\` | \`r8b\` |

## Uma regra que surpreende
Escrever em um registrador de **32 bits** zera os 32 bits de cima. Já escrever em 8 ou 16 bits **não** mexe no resto. Por isso \`xor eax, eax\` zera o \`rax\` inteiro e é menor que \`xor rax, rax\`.

Passe o mouse sobre um registrador no editor: o ButureBlocks mostra o tamanho e para que serve.
`
      ),
      lesson(
        "s1-l-estrutura",
        "Seu primeiro programa em assembly",
        `
Um programa em assembly é uma lista de instruções, uma por linha. Este exemplo mostra uma mensagem:

\`\`\`asm
    .globl main
    .data
msg:    .asciz "Olá, Assembly!\\n"

    .text
main:
    lea rdi, [rip + msg]
    call print_str
    xor eax, eax
    ret
\`\`\`

## O que cada parte faz
- \`.globl main\` torna o rótulo \`main\` visível. É onde o programa começa.
- \`.data\` abre a seção de **dados**. \`msg:\` é um **rótulo**, um nome para um endereço. \`.asciz\` guarda um texto terminado em 0.
- \`.text\` abre a seção de **código**.
- \`lea rdi, [rip + msg]\` coloca o endereço do texto em \`rdi\`.
- \`call print_str\` chama uma rotina da **biblioteca Buture**, que imprime o texto apontado por \`rdi\`.
- \`xor eax, eax\` coloca 0 em \`eax\`, o código de saída do programa.
- \`ret\` encerra \`main\`.

## A biblioteca Buture
Funciona igual no Linux e no Windows e preserva todos os registradores:

| Rotina | O que faz |
|---|---|
| \`print_int\` | imprime \`rdi\` como número com sinal |
| \`print_char\` | imprime o caractere cujo código está em \`dil\` |
| \`print_str\` | imprime o texto apontado por \`rdi\` |
| \`print_nl\` | pula uma linha |
| \`read_int\` | lê um número e devolve em \`rax\` |
| \`read_char\` | lê um caractere e devolve em \`rax\` |

## Comentários
Comentários começam com \`#\`. O \`;\` **não** é comentário no assembler do GNU: ele separa instruções.
`
      ),
      aprog(
        "s1-p-ola",
        "Olá, Assembly",
        30,
        `
Escreva um programa que imprima exatamente \`Ola, Assembly!\` e pule uma linha. Guarde o texto em \`.data\` e use \`print_str\`.
`,
        "Copie o programa da aula e troque o texto. Lembre do \\n no fim do .asciz.",
        stubMain("guarde o texto em .data e imprima com print_str", 'msg:    .asciz "?"'),
        [["", "Ola, Assembly!"], ["", "Ola, Assembly!"], ["", "Ola, Assembly!"]]
      ),
      aprog(
        "s1-p-eco",
        "Ecoar um número",
        30,
        `
Leia um número com \`read_int\` e imprima o mesmo número. É o jeito mais curto de ver entrada e saída juntas.
`,
        "read_int devolve o número em rax. print_int espera o número em rdi.",
        stubMain("read_int → rax; print_int usa rdi"),
        [["5", "5"], ["-3", "-3"], ["0", "0"], ["123456789012", "123456789012"]]
      ),
    ]),
    mod("s1-mov", "Mover e calcular", [
      lesson(
        "s1-l-mov",
        "mov, lea e xchg",
        `
\`mov destino, origem\` **copia** o valor de origem para o destino. A origem não muda. É a instrução mais usada.

\`\`\`text
mov rax, 5          # rax = 5 (número direto)
mov rbx, rax        # rbx = rax
mov rcx, [rsi]      # rcx = o que está na memória em rsi
mov [rsi], rcx      # memória em rsi = rcx
\`\`\`

## Regras do mov
- Os dois lados precisam ter o **mesmo tamanho**. \`mov al, rbx\` dá erro.
- **Memória para memória** não existe. Passe por um registrador.
- Colchetes \`[ ]\` significam "o que está **nesse endereço**". Sem colchetes é o valor ou o endereço em si.
- Se o tamanho não for claro (\`mov [rax], 1\`), diga qual é: \`mov qword ptr [rax], 1\`.

## lea: calcular um endereço
\`lea rax, [rbx + rcx*4 + 8]\` calcula \`rbx + rcx*4 + 8\` e guarda o **resultado** em \`rax\`, sem ler memória. Por isso também serve como uma conta barata:

\`\`\`text
lea rax, [rbx + rbx*2]   # rax = rbx * 3
lea rdx, [rcx + 10]      # rdx = rcx + 10
\`\`\`

## xchg
\`xchg a, b\` troca os dois valores.
`
      ),
      lesson(
        "s1-l-aritmetica",
        "Aritmética: add, sub, imul e idiv",
        `
As contas básicas modificam o **destino**: \`add rax, rbx\` faz \`rax = rax + rbx\`.

| Instrução | Efeito |
|---|---|
| \`add a, b\` | \`a = a + b\` |
| \`sub a, b\` | \`a = a - b\` |
| \`inc a\` / \`dec a\` | soma / subtrai 1 |
| \`neg a\` | \`a = -a\` |
| \`imul a, b\` | \`a = a * b\` (com sinal) |

## Divisão: o par rdx:rax
A divisão é diferente. \`idiv divisor\` divide o número de **128 bits** formado por \`rdx:rax\` pelo divisor:

- o **quociente** vai para \`rax\`;
- o **resto** vai para \`rdx\`.

Antes de dividir, preencha \`rdx\` com o sinal de \`rax\` usando \`cqo\`:

\`\`\`asm
    .globl main
    .text
main:
    mov rax, 17
    mov rcx, 5
    cqo                 # estende o sinal de rax para rdx
    idiv rcx            # rax = 3 (quociente), rdx = 2 (resto)
    mov rdi, rax
    call print_int
    call print_nl
    mov rdi, rdx
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

- Esquecer o \`cqo\` deixa lixo em \`rdx\` e a divisão falha com o erro **SIGFPE**.
- Dividir por zero também dá **SIGFPE**.
- A divisão arredonda em direção a zero: \`-17 / 5\` dá \`-3\` e resto \`-2\`.
`
      ),
      aprog(
        "s1-p-soma",
        "Somar dois números",
        40,
        `
Leia dois números e imprima a soma. É o primeiro programa que usa um registrador para guardar um valor enquanto você chama outra rotina.
`,
        "Guarde o primeiro número em rbx (ou rcx) antes de chamar read_int de novo, porque rax será sobrescrito.",
        stubMain("leia a, leia b, imprima a + b"),
        [["3 4", "7"], ["-10 4", "-6"], ["0 0", "0"], ["1000000000000 1", "1000000000001"]]
      ),
      aprog(
        "s1-p-troca",
        "Inverter a ordem",
        40,
        `
Leia dois números \`a\` e \`b\` e imprima \`b\` e depois \`a\`, separados por um espaço, na mesma linha.
`,
        "print_char imprime o caractere cujo código está em dil. O espaço é o código 32, ou ' '.",
        stubMain("imprima b, um espaço, e a"),
        [["1 2", "2 1"], ["10 -5", "-5 10"], ["7 7", "7 7"]]
      ),
      aprog(
        "s1-p-dobro-triplo",
        "Dobro e triplo",
        40,
        `
Leia um número \`n\` e imprima, em linhas separadas, \`2n\` e \`3n\`. Tente usar \`lea\` para o triplo.
`,
        "lea rax, [rbx + rbx*2] calcula rbx * 3 sem usar imul.",
        stubMain("imprima n*2 e depois n*3"),
        [["5", "10\n15"], ["-4", "-8\n-12"], ["0", "0\n0"], ["1000", "2000\n3000"]]
      ),
      aprog(
        "s1-p-divmod",
        "Quociente e resto",
        50,
        `
Leia \`a\` e \`b\` (com \`b\` diferente de zero) e imprima, em linhas separadas, o quociente e o resto da divisão inteira \`a / b\`.
`,
        "mov rax, a; cqo; idiv b → quociente em rax e resto em rdx. O divisor precisa estar em um registrador diferente de rax e rdx.",
        stubMain("cqo + idiv: quociente em rax, resto em rdx"),
        [["17 5", "3\n2"], ["-17 5", "-3\n-2"], ["100 7", "14\n2"], ["8 8", "1\n0"], ["3 10", "0\n3"]]
      ),
      aprog(
        "s1-p-media3",
        "Média de três",
        50,
        `
Leia três números e imprima a média inteira, isto é, \`(a + b + c) / 3\` com a divisão arredondando em direção a zero.
`,
        "Some em um registrador, depois cqo e idiv por 3. Para dividir por uma constante, coloque o 3 em um registrador antes.",
        stubMain("soma dos três, depois idiv por 3"),
        [["3 6 9", "6"], ["1 1 2", "1"], ["-5 -5 -5", "-5"], ["10 20 31", "20"], ["0 0 0", "0"]]
      ),
      aprog(
        "s1-p-celsius",
        "Celsius para Fahrenheit",
        50,
        `
Leia uma temperatura em Celsius e imprima em Fahrenheit com a fórmula \`F = C * 9 / 5 + 32\`, usando só números inteiros. Faça a multiplicação antes da divisão.
`,
        "imul rax, 9 (ou imul rax, rax, 9), depois cqo e idiv por 5, depois add 32.",
        stubMain("C*9, dividido por 5, mais 32"),
        [["100", "212"], ["0", "32"], ["37", "98"], ["-40", "-40"], ["-10", "14"]]
      ),
      quiz(
        "s1-q-mov",
        "Quiz: o que vale rax?",
        [
          { type: "num", q: "`mov rax, 5` / `mov rbx, rax` / `add rbx, 3` / `mov rax, rbx`. Qual o valor final de `rax`?", answer: 8, verify: "    mov rax, 5\n    mov rbx, rax\n    add rbx, 3\n    mov rax, rbx", explain: "`rbx` recebe uma cópia de 5, soma 3 e volta para `rax`." },
          { type: "num", q: "Com `mov rax, 2`, qual o valor de `rax` depois de `lea rax, [rax*4 + rax + 1]`?", answer: 11, verify: "    mov rax, 2\n    lea rax, [rax*4 + rax + 1]", explain: "2×4 + 2 + 1 = 11. O `lea` só calcula, não lê a memória." },
          { type: "num", q: "`mov rax, 10` / `mov rcx, 3` / `cqo` / `idiv rcx`. Qual o valor de `rax` no fim?", answer: 3, verify: "    mov rax, 10\n    mov rcx, 3\n    cqo\n    idiv rcx", explain: "O quociente de 10 por 3 vai para `rax` e o resto (1) vai para `rdx`." },
          { type: "num", q: "Depois de `mov eax, -1`, qual o valor de `rax` visto sem sinal?", answer: 4294967295, verify: "    mov eax, -1", explain: "Escrever em `eax` zera a parte alta de `rax`. Sobram 32 bits em 1: 2³² − 1." },
          choice("Qual instrução é inválida?", ["`mov rax, rbx`", "`mov [rax], rbx`", "`mov [rax], [rbx]`", "`mov rax, [rbx]`"], 2, "Memória para memória não existe: passe por um registrador."),
        ]
      ),
    ]),
    mod("s1-dados", "Dados e bits", [
      lesson(
        "s1-l-data",
        "Dados: .data, .bss e rótulos",
        `
Valores que o programa precisa ter prontos vão na seção \`.data\`. Cada rótulo é um nome para o endereço do dado.

\`\`\`text
    .data
idade:  .quad 30           # 8 bytes
cor:    .byte 7            # 1 byte
nome:   .asciz "Ana"       # texto com 0 no fim
nums:   .quad 4, 8, 15     # três valores seguidos
    .bss
buffer: .zero 64           # 64 bytes zerados
\`\`\`

| Diretiva | Tamanho |
|---|---|
| \`.byte\` | 1 byte |
| \`.word\` | 2 bytes |
| \`.long\` | 4 bytes |
| \`.quad\` | 8 bytes |
| \`.zero N\` | N bytes de zero |

## Ler e escrever
Use o rótulo entre colchetes, **sempre com \`rip\`**: esse formato funciona em Linux e Windows.

\`\`\`asm
    .globl main
    .data
idade:  .quad 30
    .text
main:
    mov rax, [rip + idade]     # lê
    inc rax
    mov [rip + idade], rax     # escreve
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

Para o **endereço** do dado (e não o valor), use \`lea rdi, [rip + idade]\`.

## O tamanho vem do registrador
\`mov eax, [rip + cor]\` lê 4 bytes. Se o dado tem 1 byte, use \`movzx eax, byte ptr [rip + cor]\`.
`
      ),
      aprog(
        "s1-p-bonus",
        "Somar o bônus",
        40,
        `
O dado \`bonus\` já está em \`.data\` com o valor 100. Leia um número \`n\` e imprima \`n + bonus\`, lendo o valor da memória.
`,
        "mov rax, [rip + bonus] lê o valor guardado em bonus.",
        stubMain("leia n e some o valor guardado em bonus", "bonus:  .quad 100"),
        [["5", "105"], ["-100", "0"], ["0", "100"], ["900", "1000"]]
      ),
      lesson(
        "s1-l-bitops",
        "Operações com bits",
        `
Estas instruções trabalham em cada bit do valor, e são essenciais em assembly.

| Instrução | Efeito |
|---|---|
| \`and a, b\` | 1 só onde os dois são 1 |
| \`or a, b\` | 1 onde pelo menos um é 1 |
| \`xor a, b\` | 1 onde os dois são diferentes |
| \`not a\` | inverte todos os bits |
| \`shl a, n\` | desloca n bits para a esquerda (× 2ⁿ) |
| \`shr a, n\` | desloca n bits para a direita, entrando zeros (÷ 2ⁿ sem sinal) |
| \`sar a, n\` | desloca para a direita **mantendo o sinal** (÷ 2ⁿ com sinal) |

## Usos clássicos
- **Máscara:** \`and rax, 0xff\` mantém só o byte de baixo.
- **Par ou ímpar:** \`and rax, 1\` dá 0 para par e 1 para ímpar.
- **Ligar um bit:** \`or rax, 1 << 3\` liga o bit 3.
- **Zerar um registrador:** \`xor eax, eax\`.
- **Multiplicar por potência de 2:** \`shl rax, 3\` multiplica por 8.
- **Testar um bit:** desloque para a direita e use \`and 1\`.

## test
\`test a, b\` faz o \`and\` só para atualizar as **flags**, sem guardar o resultado. \`test rax, rax\` é o jeito comum de perguntar "rax é zero?".

\`\`\`text
shr rax, 3      # joga fora 3 bits de baixo
and rax, 1      # fica só com o bit que sobrou
\`\`\`
`
      ),
      aprog(
        "s1-p-par-impar",
        "Par ou ímpar",
        40,
        `
Leia um número e imprima \`0\` se ele for par ou \`1\` se for ímpar, usando \`and\` com o bit de baixo.
`,
        "O bit 0 de um número é 1 quando ele é ímpar. Isso vale também para negativos.",
        stubMain("and com 1 isola o bit 0"),
        [["4", "0"], ["7", "1"], ["0", "0"], ["-3", "1"], ["-8", "0"]]
      ),
      aprog(
        "s1-p-potencia2",
        "Potência de 2",
        40,
        `
Leia \`n\` (de 0 a 40) e imprima \`2\` elevado a \`n\`, usando um deslocamento de bits.
`,
        "Coloque 1 em rax e use shl rax, cl. O contador de deslocamento precisa estar em cl.",
        stubMain("1 deslocado n vezes para a esquerda"),
        [["0", "1"], ["1", "2"], ["10", "1024"], ["40", "1099511627776"], ["16", "65536"]]
      ),
      aprog(
        "s1-p-byte-baixo",
        "Byte de baixo",
        40,
        `
Leia um número e imprima só o seu byte menos significativo (valor de 0 a 255). Use uma máscara com \`and\`.
`,
        "and rax, 0xff.",
        stubMain("máscara 0xff"),
        [["300", "44"], ["255", "255"], ["256", "0"], ["1000", "232"], ["-1", "255"]]
      ),
      aprog(
        "s1-p-bit-k",
        "O bit número k",
        50,
        `
Leia \`n\` e \`k\` (de 0 a 63) e imprima o valor do bit \`k\` de \`n\` (0 ou 1). O bit 0 é o de menor peso.
`,
        "Desloque n para a direita k vezes (shr com cl) e faça and com 1.",
        stubMain("shr n, k; and 1"),
        [["5 0", "1"], ["5 1", "0"], ["5 2", "1"], ["1024 10", "1"], ["255 8", "0"], ["-1 63", "1"]]
      ),
      lesson(
        "s1-l-texto",
        "Caracteres e texto",
        `
Um **caractere** é só um número: o seu código **ASCII**. A letra \`A\` é 65, \`a\` é 97, o dígito \`0\` é 48 e o espaço é 32.

\`\`\`text
mov rdi, 'A'        # o montador troca por 65
call print_char     # imprime A
mov rdi, 65         # igual ao de cima
call print_char
\`\`\`

## Dois truques úteis
- A letra minúscula é a maiúscula **mais 32**: \`'a' - 'A' = 32\`. Para converter, subtraia 32 (ou desligue o bit 5).
- Um dígito vira número subtraindo \`'0'\` (48): \`'7' - '0' = 7\`.

## Ler caracteres
\`call read_char\` devolve o código do próximo caractere em \`rax\`. No fim da entrada devolve −1.

## Texto na memória
\`.asciz "Ana"\` guarda os bytes \`'A'\`, \`'n'\`, \`'a'\`, \`0\`. O zero no fim marca onde o texto acaba, e é assim que \`print_str\` sabe parar.

\`\`\`text
movzx eax, byte ptr [rdi]     # lê o primeiro caractere
movzx eax, byte ptr [rdi + 1] # lê o segundo
\`\`\`
`
      ),
      aprog(
        "s1-p-ascii",
        "Código do caractere",
        40,
        `
Leia um único caractere com \`read_char\` e imprima o seu código ASCII como número.
`,
        "read_char devolve o código em rax. É só imprimir com print_int.",
        stubMain("read_char → print_int"),
        [["A", "65"], ["a", "97"], ["0", "48"], ["~", "126"]]
      ),
      aprog(
        "s1-p-maiuscula",
        "Maiúscula",
        50,
        `
Leia um caractere. Se for uma letra minúscula (de \`a\` a \`z\`), imprima a maiúscula; senão, imprima o mesmo caractere. Pule uma linha no fim.
`,
        "Se o código estiver entre 97 e 122, subtraia 32. Compare com cmp e salte com jl/jg, ou use jb/ja.",
        stubMain("converta apenas a-z"),
        [["a", "A"], ["z", "Z"], ["M", "M"], ["5", "5"], ["m", "M"]]
      ),
      quiz(
        "s1-q-bitops",
        "Quiz: operações com bits",
        [
          { type: "num", q: "`mov rax, 0b1100` / `and rax, 0b1010`. Qual o valor de `rax`?", answer: 8, verify: "    mov rax, 0b1100\n    and rax, 0b1010", explain: "O `and` mantém só os bits que estão ligados nos dois: `1000`, que é 8." },
          { type: "num", q: "`mov rax, 0b1100` / `or rax, 0b1010`. Qual o valor de `rax`?", answer: 14, verify: "    mov rax, 0b1100\n    or rax, 0b1010", explain: "O `or` liga o bit se qualquer um dos dois tem: `1110`, que é 14." },
          { type: "num", q: "`mov rax, 1` / `shl rax, 10`. Qual o valor de `rax`?", answer: 1024, verify: "    mov rax, 1\n    shl rax, 10", explain: "Cada `shl` dobra o valor: 2¹⁰ = 1024." },
          { type: "num", q: "`mov rax, -16` / `sar rax, 2`. Qual o valor de `rax`?", answer: -4, verify: "    mov rax, -16\n    sar rax, 2", explain: "O `sar` mantém o sinal: −16 ÷ 4 = −4. Um `shr` daria um número enorme." },
          order("Ordene as instruções para calcular `rax = (5 + 3) * 2`.", ["mov rax, 5", "add rax, 3", "shl rax, 1"], "Primeiro o valor inicial, depois a soma e por fim o dobro (`shl rax, 1` multiplica por 2)."),
        ]
      ),
    ]),
  ],
};
