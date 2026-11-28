import type { Track } from "../../types";
import { aprog, callMain, choice, lesson, mod, order, quiz, stubFns } from "../h";

const stubBss = (comment: string, decl: string): string =>
  `    .globl main\n    .bss\n${decl}\n    .text\nmain:\n    # ${comment}\n\n    xor eax, eax\n    ret\n`;

/** Entrada de um teste de função: a quantidade de casos e, depois, os argumentos de cada um. */
const cases = (...rows: string[]): string => `${rows.length}\n${rows.join("\n")}`;

export const memoria: Track = {
  id: "asm-memoria",
  title: "3 · Memória e funções",
  blurb: "Endereços, vetores, texto, pilha, call/ret e as convenções de chamada.",
  modules: [
    mod("s3-vetores", "Memória e vetores", [
      lesson(
        "s3-l-memoria",
        "Endereçamento de memória",
        `
A memória é uma sequência enorme de bytes, cada um com um **endereço**. Os colchetes \`[ ]\` pedem o conteúdo **desse endereço**. O formato completo de um endereço é:

\`\`\`text
[ base + índice * escala + deslocamento ]
\`\`\`

- **base** e **índice** são registradores de 64 bits (qualquer um, menos que o índice não pode ser \`rsp\`);
- **escala** só pode ser 1, 2, 4 ou 8: o tamanho de cada elemento;
- **deslocamento** é uma constante. Todos os pedaços são opcionais.

| Exemplo | Significado |
|---|---|
| \`[rax]\` | o que está no endereço \`rax\` |
| \`[rax + 8]\` | oito bytes depois |
| \`[rsi + rcx*8]\` | elemento \`rcx\` de um vetor de 8 bytes que começa em \`rsi\` |
| \`[rip + vetor]\` | o rótulo \`vetor\` (o formato seguro em Linux e Windows) |

## O tamanho do acesso
O tamanho vem do registrador do outro lado, ou do prefixo \`byte ptr\`, \`dword ptr\`, \`qword ptr\`:

\`\`\`text
mov rax, [rsi]              # lê 8 bytes
mov eax, [rsi]              # lê 4 bytes (e zera a parte alta de rax)
movzx eax, byte ptr [rsi]   # lê 1 byte, completa com zeros
movsx rax, byte ptr [rsi]   # lê 1 byte, completa com o sinal
mov qword ptr [rsi], 0      # escreve 8 bytes de zero
\`\`\`

## Little-endian
O x86 guarda o byte **menos significativo primeiro**. O número \`0x11223344\` fica na memória como \`44 33 22 11\`. Por isso, ler só o primeiro byte desse número dá \`0x44\`. O painel de memória do depurador mostra os bytes nessa ordem.

## Seções
- \`.data\`: dados com valor inicial.
- \`.bss\`: espaço zerado. \`buf: .zero 800\` reserva 800 bytes.
- \`.text\`: código (somente leitura e executável).
`
      ),
      quiz(
        "s3-q-enderecos",
        "Quiz: endereços",
        [
          { type: "num", q: "Com `rbx = 100` e `rcx = 3`, qual o valor de `rax` depois de `lea rax, [rbx + rcx*8 + 16]`?", answer: 140, verify: "    mov rbx, 100\n    mov rcx, 3\n    lea rax, [rbx + rcx*8 + 16]", explain: "100 + 3×8 + 16 = 140. O `lea` só calcula o endereço." },
          { type: "num", q: "Dois valores são gravados lado a lado: `7` em `buf` e `9` em `buf+8` (8 bytes cada). Qual a soma `[buf] + [buf+8]`?", answer: 16, verify: "    mov qword ptr [rip + buf], 7\n    mov qword ptr [rip + buf + 8], 9\n    mov rax, [rip + buf]\n    add rax, [rip + buf + 8]", explain: "7 + 9. O deslocamento 8 pula o primeiro número de 8 bytes." },
          { type: "num", q: "Depois de gravar `0x1122334455667788` em `buf` (8 bytes), qual o valor do **primeiro byte** (em decimal)?", answer: 136, verify: "    movabs rax, 0x1122334455667788\n    mov [rip + buf], rax\n    movzx eax, byte ptr [rip + buf]", explain: "Little-endian: o byte de menor peso (`0x88` = 136) fica no menor endereço." },
          { type: "num", q: "Um `dword ptr` de `-1` é gravado em `buf` (que estava zerado). Lendo 8 bytes dali, qual o valor sem sinal?", answer: 4294967295, verify: "    mov dword ptr [rip + buf], -1\n    mov rax, [rip + buf]", explain: "Só os 4 primeiros bytes mudaram para `ff`: o valor lido é 2³² − 1." },
          choice("Em um vetor de `long` (8 bytes) que começa em `rsi`, qual endereço é o do terceiro elemento?", ["`[rsi + 2]`", "`[rsi + 3]`", "`[rsi + 16]`", "`[rsi + 24]`"], 2, "O terceiro tem índice 2, e cada elemento ocupa 8 bytes: 2 × 8 = 16."),
        ]
      ),
      lesson(
        "s3-l-vetor",
        "Vetores",
        `
Um vetor é uma sequência de elementos do mesmo tamanho, guardados lado a lado. O elemento \`i\` está em \`base + i * tamanho\`.

\`\`\`asm
    .globl main
    .data
vetor:  .quad 4, 8, 15, 16, 23, 42
    .text
main:
    lea rsi, [rip + vetor]      # rsi = endereço do vetor
    xor eax, eax                # soma = 0
    xor ecx, ecx                # i = 0
.l:
    cmp rcx, 6
    jge .fim
    add rax, [rsi + rcx*8]      # soma += vetor[i]
    inc rcx
    jmp .l
.fim:
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

## Para ler dados em um vetor
Reserve espaço em \`.bss\` e grave cada número lido:

\`\`\`text
    .bss
vet:    .zero 800           # 100 números de 8 bytes
    ...
    call read_int
    mov [rsi + rcx*8], rax
\`\`\`

## Dicas
- Guarde o endereço do vetor em um registrador (\`lea rsi, [rip + vet]\`) e use \`[rsi + rcx*8]\`: o formato de uma instrução só.
- Cuidado com o **fora do limite**: o assembly não avisa. Escrever depois do fim do vetor corrompe outros dados.
- \`.quad\` guarda 8 bytes; para vetores de \`int\` de C use \`.long\` e escala 4.
`
      ),
      aprog(
        "s3-p-soma-vetor",
        "Somar um vetor",
        50,
        `
Leia \`n\` e depois \`n\` números. Guarde-os em um vetor e imprima a soma.
`,
        "Leia cada número com read_int e grave em [rsi + rcx*8]. Depois percorra o vetor somando.",
        stubBss("leia n e os n números em vet", "vet:    .zero 800"),
        [["3\n1 2 3", "6"], ["1\n-5", "-5"], ["5\n10 20 30 40 50", "150"], ["0", "0"]]
      ),
      aprog(
        "s3-p-maior-vetor",
        "Maior elemento",
        50,
        `
Leia \`n\` (maior que zero) e \`n\` números. Imprima o maior deles.
`,
        "Comece com o primeiro elemento como maior e compare com os outros.",
        stubBss("guarde os números e procure o maior", "vet:    .zero 800"),
        [["3\n4 9 2", "9"], ["1\n-7", "-7"], ["4\n-5 -2 -9 -1", "-1"], ["5\n3 3 3 3 3", "3"]]
      ),
      aprog(
        "s3-p-inverter-vetor",
        "Vetor ao contrário",
        60,
        `
Leia \`n\` e \`n\` números e imprima os números na **ordem inversa**, um por linha.
`,
        "Percorra o vetor de n-1 até 0, com o índice indo para baixo.",
        stubBss("leia e imprima de trás para a frente", "vet:    .zero 800"),
        [["3\n1 2 3", "3\n2\n1"], ["1\n9", "9"], ["4\n10 20 30 40", "40\n30\n20\n10"]]
      ),
      aprog(
        "s3-p-busca",
        "Buscar um valor",
        60,
        `
Leia \`n\`, \`n\` números e depois um valor \`x\`. Imprima a posição (começando em 0) da primeira ocorrência de \`x\`, ou \`-1\` se ele não estiver no vetor.
`,
        "Percorra o vetor e compare cada elemento com x. Saia ao achar.",
        stubBss("busca linear", "vet:    .zero 800"),
        [["5\n4 8 15 16 23\n15", "2"], ["3\n1 2 3\n9", "-1"], ["4\n7 7 7 7\n7", "0"], ["1\n5\n5", "0"], ["3\n-1 -2 -3\n-3", "2"]]
      ),
      aprog(
        "s3-p-contar",
        "Contar ocorrências",
        50,
        `
Leia \`n\`, \`n\` números e um valor \`x\`. Imprima quantas vezes \`x\` aparece no vetor.
`,
        "Some 1 a um contador sempre que o elemento for igual a x.",
        stubBss("conte os elementos iguais a x", "vet:    .zero 800"),
        [["5\n1 2 1 3 1\n1", "3"], ["3\n4 5 6\n9", "0"], ["4\n2 2 2 2\n2", "4"], ["1\n0\n0", "1"]]
      ),
      aprog(
        "s3-p-prefixo",
        "Somas acumuladas",
        60,
        `
Leia \`n\` e \`n\` números. Imprima, um por linha, as **somas acumuladas**: o primeiro número, depois a soma dos dois primeiros, e assim por diante.
`,
        "Mantenha um acumulador que cresce a cada elemento e imprima a cada volta.",
        stubBss("acumule e imprima a cada elemento", "vet:    .zero 800"),
        [["4\n1 2 3 4", "1\n3\n6\n10"], ["1\n5", "5"], ["3\n-1 1 -1", "-1\n0\n-1"]]
      ),
      aprog(
        "s3-p-ordenar",
        "Ordenar o vetor",
        90,
        `
Leia \`n\` (até 100) e \`n\` números e imprima-os em **ordem crescente**, um por linha. Use o método da bolha: compare vizinhos e troque quando estiverem fora de ordem, repetindo até ordenar.
`,
        "Dois laços: o de fora conta as passadas; o de dentro compara v[j] com v[j+1] e troca com dois mov para a memória.",
        stubBss("bubble sort em um vetor guardado em vet", "vet:    .zero 800"),
        [["5\n5 2 9 1 7", "1\n2\n5\n7\n9"], ["1\n4", "4"], ["4\n4 3 2 1", "1\n2\n3\n4"], ["3\n-1 -5 0", "-5\n-1\n0"], ["6\n3 3 1 1 2 2", "1\n1\n2\n2\n3\n3"]]
      ),
    ]),
    mod("s3-texto", "Texto", [
      lesson(
        "s3-l-strings",
        "Textos na memória",
        `
Um texto em C (e em assembly) é uma sequência de bytes terminada por um byte **0**. Para percorrer um texto, leia um byte por vez até encontrar o zero.

\`\`\`asm
    .globl main
    .data
msg:    .asciz "assembly"
    .text
main:
    lea rsi, [rip + msg]
    xor ecx, ecx                    # tamanho = 0
.l:
    cmp byte ptr [rsi + rcx], 0     # chegou no zero?
    je .fim
    inc rcx
    jmp .l
.fim:
    mov rdi, rcx
    call print_int                  # 8
    call print_nl
    xor eax, eax
    ret
\`\`\`

## Ler uma linha do teclado
Chame \`read_char\` até receber a quebra de linha (10) ou o fim da entrada (−1), guardando cada caractere em um vetor de bytes:

\`\`\`text
    .bss
buf:    .zero 256
    ...
.ler:
    call read_char
    cmp rax, 10
    je .pronto
    cmp rax, -1
    je .pronto
    mov [rsi + rcx], al        # grava 1 byte
    inc rcx
    jmp .ler
\`\`\`

## Dicas
- Cada caractere ocupa **1 byte**: a escala do índice é 1.
- Use \`al\`, \`bl\`, \`cl\` para guardar um byte, ou \`movzx\` para ler com zeros à esquerda.
- Letras minúsculas têm códigos de 97 a 122; maiúsculas de 65 a 90; dígitos de 48 a 57.
`
      ),
      aprog(
        "s3-p-comprimento",
        "Tamanho da linha",
        50,
        `
Leia uma linha de texto (até a quebra de linha) e imprima quantos caracteres ela tem, sem contar a quebra de linha.
`,
        "Chame read_char em um laço, contando, até receber 10 ou -1. Não precisa nem guardar o texto.",
        stubMain3("leia com read_char até a quebra de linha"),
        [["buture\n", "6"], ["\n", "0"], ["ola mundo\n", "9"], ["a\n", "1"]]
      ),
      aprog(
        "s3-p-vogais",
        "Contar vogais",
        60,
        `
Leia uma linha de texto em letras minúsculas e imprima quantas vogais (\`a e i o u\`) ela contém.
`,
        "Compare cada caractere com as cinco vogais. Uma cadeia de cmp/je funciona.",
        stubMain3("conte a, e, i, o, u"),
        [["assembly\n", "2"], ["aeiou\n", "5"], ["xyz\n", "0"], ["programacao em baixo nivel\n", "11"], ["\n", "0"]]
      ),
      aprog(
        "s3-p-palavras",
        "Contar palavras",
        70,
        `
Leia uma linha e imprima quantas palavras ela tem. Palavras são separadas por um ou mais espaços (código 32), e pode haver espaços no começo e no fim.
`,
        "Uma palavra começa quando o caractere atual não é espaço e o anterior era espaço (ou início). Guarde esse estado em um registrador.",
        stubMain3("conte as transições de espaço para letra"),
        [["ola mundo\n", "2"], ["  um   dois  \n", "2"], ["\n", "0"], ["a\n", "1"], ["um dois tres quatro\n", "4"]]
      ),
      aprog(
        "s3-p-palindromo",
        "É palíndromo?",
        80,
        `
Leia uma linha (sem espaços, em minúsculas) e imprima \`1\` se ela for um palíndromo (lida de trás para a frente é igual) ou \`0\` se não for. Uma linha vazia conta como palíndromo.
`,
        "Guarde a linha em um vetor de bytes e compare buf[i] com buf[n-1-i] até o meio.",
        stubBss("guarde a linha em buf e compare as pontas", "buf:    .zero 256"),
        [["arara\n", "1"], ["assembly\n", "0"], ["abba\n", "1"], ["a\n", "1"], ["\n", "1"], ["ab\n", "0"]]
      ),
      aprog(
        "s3-p-inverter-texto",
        "Texto ao contrário",
        70,
        `
Leia uma linha e imprima o mesmo texto de trás para a frente.
`,
        "Guarde os caracteres em um vetor de bytes e imprima do último ao primeiro com print_char.",
        stubBss("guarde a linha em buf e imprima ao contrário", "buf:    .zero 256"),
        [["abc\n", "cba"], ["assembly\n", "ylbmessa"], ["x\n", "x"], ["ola mundo\n", "odnum alo"]]
      ),
    ]),
    mod("s3-funcoes", "Pilha e funções", [
      lesson(
        "s3-l-pilha",
        "A pilha",
        `
A **pilha** é uma região da memória usada como um bloco de anotações: o último valor guardado é o primeiro a sair. O registrador \`rsp\` aponta para o **topo**. A pilha cresce para **endereços menores**.

| Instrução | Efeito |
|---|---|
| \`push x\` | \`rsp = rsp - 8\`, depois grava \`x\` em \`[rsp]\` |
| \`pop x\` | lê \`[rsp]\` para \`x\`, depois \`rsp = rsp + 8\` |
| \`call f\` | empilha o endereço da próxima instrução e salta para \`f\` |
| \`ret\` | desempilha um endereço e salta para ele |

## O que a pilha guarda
- **Endereços de retorno**: é assim que \`ret\` sabe voltar para quem chamou.
- **Valores temporários** que você precisa preservar durante uma chamada.
- **Variáveis locais** das funções.

## Regra de ouro
Todo \`push\` precisa ter um \`pop\` correspondente. Se a pilha ficar desequilibrada, o \`ret\` desempilha o valor errado e o programa salta para um endereço qualquer: **SIGSEGV**.

## Veja acontecer
Coloque um breakpoint, aperte **F5** e use **F10** para executar uma instrução por vez. O painel **Pilha** mostra cada \`push\` colocando um valor no topo, com o \`rsp\` marcado.

\`\`\`asm
    .globl main
    .text
main:
    mov rax, 1
    mov rbx, 2
    push rax            # guarda
    push rbx
    pop rax             # rax = 2
    pop rbx             # rbx = 1  (trocou!)
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`
`
      ),
      quiz(
        "s3-q-pilha",
        "Quiz: a pilha",
        [
          { type: "num", q: "`mov rax, 10` / `push rax` / `mov rax, 20` / `push rax` / `pop rbx` / `pop rax` / `sub rax, rbx`. Qual o valor final de `rax`?", answer: -10, verify: "    mov rax, 10\n    push rax\n    mov rax, 20\n    push rax\n    pop rbx\n    pop rax\n    sub rax, rbx", explain: "O primeiro `pop` pega 20 (o último a entrar), o segundo pega 10. Depois, 10 − 20 = −10." },
          { type: "num", q: "Quantos bytes o `rsp` diminui a cada `push`?", answer: 8, verify: "    mov rbx, rsp\n    push rax\n    mov rax, rbx\n    sub rax, rsp\n    pop rcx", explain: "A pilha cresce para baixo, de 8 em 8 bytes (64 bits)." },
          { type: "num", q: "Antes de um `call` para uma função da libc, o `rsp` precisa ser múltiplo de quantos bytes?", answer: 16, explain: "As duas convenções (Linux e Windows) exigem alinhamento de 16 bytes no momento do `call`. A biblioteca Buture alinha sozinha." },
          choice("O que o `ret` faz?", ["Zera `rax`", "Desempilha um endereço e salta para ele", "Volta para o início do programa", "Fecha o programa na hora"], 1, "O `ret` usa o endereço empilhado pelo `call` para voltar a quem chamou."),
          order("Ordene os passos de uma chamada de função.", ["Colocar os argumentos em rdi, rsi, rdx…", "call funcao", "A função calcula e deixa o resultado em rax", "ret volta para a instrução depois do call"], "Argumentos primeiro; o `call` empilha o retorno; a função devolve em `rax`; o `ret` retorna."),
        ]
      ),
      aprog(
        "s3-p-pilha-inverter",
        "Inverter com a pilha",
        70,
        `
Leia números até aparecer o \`0\`. Depois imprima os números lidos (sem o zero) na **ordem inversa**, um por linha. Use \`push\` e \`pop\` em vez de um vetor.
`,
        "Empilhe cada número lido e conte quantos foram. Depois faça pop essa quantidade de vezes imprimindo.",
        stubMain3("push em cada número; pop para imprimir"),
        [["1 2 3 0", "3\n2\n1"], ["0", ""], ["7 0", "7"], ["10 20 30 40 0", "40\n30\n20\n10"]]
      ),
      lesson(
        "s3-l-funcoes",
        "Escrevendo funções",
        `
Uma **função** em assembly é um rótulo que termina em \`ret\`. Quem chama usa \`call\`. Para funcionar com código de outras pessoas (e do C), todos seguem a mesma **convenção de chamada**. A do Linux (System V) é esta:

| Papel | Onde fica |
|---|---|
| 1º ao 6º argumento inteiro | \`rdi\`, \`rsi\`, \`rdx\`, \`rcx\`, \`r8\`, \`r9\` |
| valor de retorno | \`rax\` |
| a função **pode** destruir | \`rax\`, \`rcx\`, \`rdx\`, \`rsi\`, \`rdi\`, \`r8\`–\`r11\` |
| a função **precisa preservar** | \`rbx\`, \`rbp\`, \`r12\`–\`r15\` |

Nos exercícios deste curso, suas funções são chamadas com essa convenção nos dois sistemas operacionais.

\`\`\`asm
    .globl main
    .text
quadrado:                   # long quadrado(long x)
    mov rax, rdi
    imul rax, rdi
    ret

main:
    mov rdi, 12
    call quadrado
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
\`\`\`

## Preservar registradores
Se a sua função quer usar \`rbx\`, guarde o valor antigo na pilha e restaure antes do \`ret\`:

\`\`\`text
f:
    push rbx            # guarda o valor do chamador
    ...                 # use rbx à vontade
    pop rbx             # devolve como estava
    ret
\`\`\`

O teste dos exercícios confere isso: se \`rbx\`, \`rbp\` ou \`r12\`–\`r15\` voltarem diferentes, o resultado mostra um erro.

## Recursão
Uma função pode chamar a si mesma. Cada chamada empilha seu retorno e o que você guardar. Use \`push\` para salvar o que precisa depois da chamada:

\`\`\`text
fatorial:
    cmp rdi, 1
    jg .rec
    mov eax, 1
    ret
.rec:
    push rdi            # guarda n
    dec rdi
    call fatorial       # rax = fatorial(n - 1)
    pop rdi             # recupera n
    imul rax, rdi
    ret
\`\`\`
`
      ),
      aprog(
        "s3-f-quadrado",
        "Função quadrado",
        50,
        `
Implemente \`quadrado\`: recebe um número em \`rdi\` e devolve o seu quadrado em \`rax\`.
`,
        "mov rax, rdi e depois imul rax, rdi.",
        stubFns("rdi = x; devolva x*x em rax", "quadrado"),
        [[cases("3", "-4", "0", "1000000"), "9\n16\n0\n1000000000000"]],
        { fns: ["quadrado"], main: callMain("quadrado", 1) }
      ),
      aprog(
        "s3-f-soma3",
        "Função soma de três",
        50,
        `
Implemente \`soma3\`: recebe três números em \`rdi\`, \`rsi\` e \`rdx\` e devolve a soma em \`rax\`.
`,
        "lea rax, [rdi + rsi] e depois add rax, rdx.",
        stubFns("rdi + rsi + rdx → rax", "soma3"),
        [[cases("1 2 3", "-5 5 0", "100 200 300", "0 0 0"), "6\n0\n600\n0"]],
        { fns: ["soma3"], main: callMain("soma3", 3) }
      ),
      aprog(
        "s3-f-maximo",
        "Função máximo",
        50,
        `
Implemente \`maximo\`: recebe dois números em \`rdi\` e \`rsi\` e devolve o maior em \`rax\`.
`,
        "mov rax, rdi; cmp rax, rsi; cmovl rax, rsi.",
        stubFns("o maior entre rdi e rsi → rax", "maximo"),
        [[cases("3 9", "9 3", "-5 -2", "7 7"), "9\n9\n-2\n7"]],
        { fns: ["maximo"], main: callMain("maximo", 2) }
      ),
      aprog(
        "s3-f-absoluto",
        "Função valor absoluto",
        50,
        `
Implemente \`absoluto\`: recebe um número em \`rdi\` e devolve o valor absoluto em \`rax\`, sem usar saltos (dica: \`neg\` e \`cmov\`).
`,
        "mov rax, rdi; neg rax; cmovs rax, rdi. O neg liga SF quando o resultado é negativo.",
        stubFns("|rdi| → rax", "absoluto"),
        [[cases("5", "-5", "0", "-1000000"), "5\n5\n0\n1000000"]],
        { fns: ["absoluto"], main: callMain("absoluto", 1) }
      ),
      aprog(
        "s3-f-potencia",
        "Função potência",
        60,
        `
Implemente \`potencia\`: recebe a base em \`rdi\` e o expoente (maior ou igual a 0) em \`rsi\` e devolve \`base^expoente\` em \`rax\`.
`,
        "Comece com rax = 1 e multiplique pela base rsi vezes.",
        stubFns("rdi ^ rsi → rax", "potencia"),
        [[cases("2 10", "3 0", "5 3", "-2 3", "10 18"), "1024\n1\n125\n-8\n1000000000000000000"]],
        { fns: ["potencia"], main: callMain("potencia", 2) }
      ),
      aprog(
        "s3-f-mdc",
        "Função MDC",
        60,
        `
Implemente \`mdc\`: recebe dois números positivos em \`rdi\` e \`rsi\` e devolve o máximo divisor comum em \`rax\`. Faça com Euclides.
`,
        "Enquanto rsi != 0: troque (rdi, rsi) por (rsi, rdi mod rsi). O resto vem em rdx do idiv.",
        stubFns("Euclides com rdi e rsi", "mdc"),
        [[cases("12 18", "17 5", "100 75", "7 7", "1071 462"), "6\n1\n25\n7\n21"]],
        { fns: ["mdc"], main: callMain("mdc", 2) }
      ),
      aprog(
        "s3-f-fatorial",
        "Função fatorial recursiva",
        80,
        `
Implemente \`fatorial\` **com recursão**: recebe \`n\` (de 0 a 20) em \`rdi\` e devolve \`n!\` em \`rax\`.
`,
        "Caso base: n ≤ 1 devolve 1. Senão: guarde rdi com push, chame fatorial(n-1), recupere rdi com pop e multiplique.",
        stubFns("fatorial(n) = n * fatorial(n-1)", "fatorial"),
        [[cases("0", "1", "5", "10", "20"), "1\n1\n120\n3628800\n2432902008176640000"]],
        { fns: ["fatorial"], main: callMain("fatorial", 1) }
      ),
      aprog(
        "s3-f-fibonacci",
        "Função Fibonacci recursiva",
        90,
        `
Implemente \`fib\` **com recursão dupla**: recebe \`n\` (de 0 a 25) em \`rdi\` e devolve o n-ésimo número de Fibonacci (\`fib(0)=0\`, \`fib(1)=1\`).
`,
        "fib(n) = fib(n-1) + fib(n-2). Guarde o resultado da primeira chamada na pilha enquanto faz a segunda.",
        stubFns("fib(n) = fib(n-1) + fib(n-2)", "fib"),
        [[cases("0", "1", "2", "10", "25"), "0\n1\n1\n55\n75025"]],
        { fns: ["fib"], main: callMain("fib", 1) }
      ),
      aprog(
        "s3-f-soma-vetor",
        "Função soma de vetor",
        70,
        `
Implemente \`soma_vetor\`: recebe em \`rdi\` o endereço de um vetor de números de 8 bytes e em \`rsi\` a quantidade de elementos, e devolve a soma em \`rax\`.
`,
        "É o laço da aula de vetores, mas o endereço e o tamanho chegam em registradores.",
        stubFns("rdi = vetor, rsi = n → soma em rax", "soma_vetor"),
        [["4\n3\n1 2 3\n0\n1\n-7\n4\n10 20 30 40", "6\n0\n-7\n100"]],
        {
          fns: ["soma_vetor"],
          main: `    int casos = (int)rd();\n    for (int k = 0; k < casos; k++) {\n        int n = (int)rd();\n        i64 v[100] = {0};\n        for (int i = 0; i < n; i++) v[i] = rd();\n        printf("%lld\\n", (long long)CALL(soma_vetor, v, n, 0, 0));\n    }`,
        }
      ),
      aprog(
        "s3-f-tamanho-texto",
        "Função tamanho de texto",
        70,
        `
Implemente \`tamanho\`: recebe em \`rdi\` o endereço de um texto terminado em zero e devolve em \`rax\` quantos caracteres ele tem (sem contar o zero).
`,
        "Percorra os bytes com [rdi + rcx] até encontrar um 0.",
        stubFns("rdi = texto; conte até o byte 0", "tamanho"),
        [["4\nassembly\nx\nola\nbuture", "8\n1\n3\n6"]],
        {
          fns: ["tamanho"],
          main: `    int casos = (int)rd();\n    for (int k = 0; k < casos; k++) {\n        char s[256] = {0};\n        if (scanf("%255s", s) != 1) s[0] = 0;\n        printf("%lld\\n", (long long)CALL(tamanho, s, 0, 0, 0));\n    }`,
        }
      ),
      aprog(
        "s3-f-preservar",
        "Preservar registradores",
        70,
        `
Implemente \`dobro_soma\`: recebe \`a\` em \`rdi\` e \`b\` em \`rsi\` e devolve \`2 * (a + b)\` em \`rax\`. Use \`rbx\` para guardar a soma temporariamente e **restaure** \`rbx\` antes de voltar, com \`push\` e \`pop\`.
`,
        "push rbx no começo; pop rbx imediatamente antes do ret. O teste confere se rbx voltou igual.",
        stubFns("use rbx e restaure", "dobro_soma"),
        [[cases("1 2", "10 -4", "0 0", "100 200"), "6\n12\n0\n600"]],
        { fns: ["dobro_soma"], main: callMain("dobro_soma", 2) }
      ),
      lesson(
        "s3-l-prologo",
        "Prólogo, epílogo e variáveis locais",
        `
Funções que precisam de **variáveis locais** reservam espaço na pilha. O costume é montar um **quadro** (stack frame) com \`rbp\` como referência fixa:

\`\`\`text
f:
    push rbp                # guarda o rbp do chamador
    mov rbp, rsp            # rbp passa a apontar para este quadro
    sub rsp, 16             # reserva 16 bytes para variáveis locais
    ...
    mov qword ptr [rbp - 8], 0     # primeira variável local
    mov rax, [rbp - 8]
    ...
    leave                   # mov rsp, rbp ; pop rbp
    ret
\`\`\`

- O **prólogo** (\`push rbp\` / \`mov rbp, rsp\` / \`sub rsp, N\`) abre o quadro.
- O **epílogo** (\`leave\` / \`ret\`) fecha.
- As variáveis ficam em \`[rbp - 8]\`, \`[rbp - 16]\`… e o endereço de retorno em \`[rbp + 8]\`.
- Reserve espaço em múltiplos de 16 para manter o alinhamento da pilha.

É exatamente o que o GCC gera com \`-O0\`. Na aba **Assembly** do modo C você vê esse padrão em cada função.

## Por que usar rbp?
\`rsp\` muda com cada \`push\` e \`pop\`, então \`[rsp + 8]\` aponta para coisas diferentes ao longo da função. Já \`rbp\` fica parado, e \`[rbp - 8]\` é sempre a mesma variável. Compiladores otimizados dispensam o \`rbp\` e calculam os deslocamentos a partir de \`rsp\`.
`
      ),
      aprog(
        "s3-f-acumulador",
        "Variável local na pilha",
        80,
        `
Implemente \`soma_ate\`: recebe \`n\` em \`rdi\` e devolve \`1 + 2 + … + n\` em \`rax\`. Guarde o acumulador em uma **variável local** na pilha (\`[rbp - 8]\`), com prólogo e epílogo.
`,
        "push rbp; mov rbp, rsp; sub rsp, 16. Zere [rbp-8], some rdi nele em um laço e leia o resultado no fim. Termine com leave e ret.",
        stubFns("quadro de pilha com uma variável local", "soma_ate"),
        [[cases("10", "1", "0", "100"), "55\n1\n0\n5050"]],
        { fns: ["soma_ate"], main: callMain("soma_ate", 1) }
      ),
      lesson(
        "s3-l-abi",
        "Linux e Windows: as convenções de chamada",
        `
O assembly depende do **sistema operacional**, não só do processador. Linux e Windows usam o mesmo x86-64, mas combinam de forma diferente como as funções se falam (a **ABI**).

| | Linux (System V) | Windows x64 |
|---|---|---|
| argumentos inteiros | \`rdi\`, \`rsi\`, \`rdx\`, \`rcx\`, \`r8\`, \`r9\` | \`rcx\`, \`rdx\`, \`r8\`, \`r9\` |
| retorno | \`rax\` | \`rax\` |
| preservados | \`rbx\`, \`rbp\`, \`r12\`–\`r15\` | \`rbx\`, \`rbp\`, \`rdi\`, \`rsi\`, \`r12\`–\`r15\` |
| espaço de sombra | não | **32 bytes** reservados antes do \`call\` |
| alinhamento do \`rsp\` no \`call\` | 16 | 16 |

## Por que a biblioteca Buture existe
Se você chamasse \`printf\` direto, o mesmo código **não rodaria nos dois sistemas**. As rotinas \`print_int\`, \`print_str\`… escondem a diferença: você sempre passa o argumento em \`rdi\` e elas cuidam do resto (inclusive do alinhamento).

## Chamar a libc diretamente (Linux)
\`\`\`text
    .data
fmt:    .asciz "%d\\n"
    .text
    ...
    lea rdi, [rip + fmt]        # 1º argumento: o formato
    mov esi, 42                 # 2º argumento
    xor eax, eax                # printf é variádica: al = nº de registradores vetoriais
    call printf                 # rsp precisa estar alinhado em 16
\`\`\`

No Windows o mesmo \`printf\` seria:

\`\`\`text
    lea rcx, [rip + fmt]        # 1º argumento em rcx
    mov edx, 42                 # 2º em rdx
    sub rsp, 32                 # espaço de sombra
    call printf
    add rsp, 32
\`\`\`

## Chamadas ao sistema
\`syscall\` é a porta direta para o **kernel do Linux** (número em \`rax\`, argumentos em \`rdi\`, \`rsi\`, \`rdx\`). O Windows não tem equivalente estável: lá, tudo passa pelas bibliotecas. Por isso este curso não depende de \`syscall\`.

## Consequência prática
Se um programa seu trava dentro do \`printf\` com **SIGSEGV** ou "pilha desalinhada", quase sempre o \`rsp\` não era múltiplo de 16 no \`call\`. O depurador explica isso quando acontece.
`
      ),
      quiz(
        "s3-q-abi",
        "Quiz: convenções de chamada",
        [
          choice("No Linux (System V), qual registrador recebe o **primeiro** argumento inteiro?", ["`rax`", "`rcx`", "`rdi`", "`rsi`"], 2, "A ordem é `rdi`, `rsi`, `rdx`, `rcx`, `r8`, `r9`."),
          choice("No Windows x64, qual registrador recebe o primeiro argumento inteiro?", ["`rdi`", "`rcx`", "`rdx`", "`rax`"], 1, "A ordem no Windows é `rcx`, `rdx`, `r8`, `r9`."),
          choice("Qual registrador **não** precisa ser preservado por uma função no Linux?", ["`rbx`", "`r12`", "`rbp`", "`rcx`"], 3, "`rcx` é um dos registradores que a função pode destruir. Os preservados são `rbx`, `rbp` e `r12`–`r15`."),
          { type: "num", q: "No Windows x64, quantos bytes de espaço de sombra são reservados antes de cada `call`?", answer: 32, explain: "São 4 registradores × 8 bytes: o espaço onde a função chamada pode guardar `rcx`, `rdx`, `r8` e `r9`." },
          choice("Por que as rotinas `print_int` e `read_int` funcionam igual nos dois sistemas?", ["Porque o Windows copia o Linux", "Porque a biblioteca Buture traduz a convenção para cada sistema", "Porque usam `syscall`", "Porque não chamam a libc"], 1, "A biblioteca tem uma versão para cada sistema, mas a interface (`rdi` → rotina) é a mesma."),
        ]
      ),
    ]),
  ],
};

function stubMain3(comment: string): string {
  return `    .globl main\n    .text\nmain:\n    # ${comment}\n\n    xor eax, eax\n    ret\n`;
}
