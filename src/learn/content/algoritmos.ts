import type { Track } from "../types";
import { FILE_HARNESS } from "../compose";
import { choice, lesson, mod, num, prog, quiz, stub } from "./h";

export const algoritmos: Track = {
  id: "algoritmos",
  title: "Algoritmos",
  blurb: "Da primeira linha de C até ponteiros, structs e arquivos.",
  modules: [
    mod("a-inicio", "Primeiros passos", [
      lesson(
        "a-l-programa",
        "Como um programa em C funciona",
        `
Um programa em C é um arquivo de texto. O **compilador** (aqui, o GCC) traduz esse texto para um arquivo executável, que o computador roda. Por isso o fluxo é sempre: escrever, compilar, executar. O botão **Compilar e executar** (F9) faz os três passos de uma vez.

## A estrutura mínima

\`\`\`c
#include <stdio.h>

int main(void) {
    printf("Olá, mundo!\\n");
    return 0;
}
\`\`\`

- \`#include <stdio.h>\` traz as funções de entrada e saída, como \`printf\`.
- \`main\` é onde o programa começa. Todo programa em C tem uma.
- \`printf\` escreve na tela. O \`\\n\` pula uma linha.
- \`return 0;\` avisa ao sistema que o programa terminou sem erro.
- Cada instrução termina com \`;\`.

## Quando algo dá errado
Se o código tiver um erro, o compilador não gera o executável e a aba **Problemas** mostra o que aconteceu. O erro mais comum de quem começa é esquecer o \`;\`.
`
      ),
      prog(
        "m01-first-access",
        "Olá, mundo",
        50,
        "Todo programa começa mostrando algo na tela. Faça o programa imprimir exatamente:\nOlá, mundo!",
        'Use printf("Olá, mundo!\\n");',
        stub("escreva aqui"),
        [["", "Olá, mundo!"]]
      ),
      lesson(
        "a-l-variaveis",
        "Variáveis, tipos e entrada/saída",
        `
Uma **variável** é um espaço na memória com nome e tipo. O tipo define que valores cabem nela.

| Tipo | Guarda | Formato |
|---|---|---|
| \`int\` | inteiros | \`%d\` |
| \`long\` | inteiros grandes | \`%ld\` |
| \`float\` | reais (7 dígitos) | \`%f\` |
| \`double\` | reais (15 dígitos) | \`%lf\` ao ler, \`%f\` ao imprimir |
| \`char\` | um caractere | \`%c\` |

## Saída com printf
\`\`\`c
int idade = 20;
printf("Idade: %d\\n", idade);
printf("Média: %.2f\\n", 7.456);   // 7.46 (duas casas)
\`\`\`

## Entrada com scanf
\`\`\`c
int n;
scanf("%d", &n);      // o & entrega o ENDEREÇO de n
\`\`\`
O \`&\` é obrigatório: o \`scanf\` precisa saber **onde** guardar o valor. Esquecê-lo é um erro clássico.
`
      ),
      prog(
        "m02-double",
        "Dobro de um número",
        50,
        "Um sensor envia um número inteiro N. Leia N e imprima o dobro dele.\nEntrada: N\nSaída: N*2",
        'scanf("%d", &n); printf("%d\\n", n * 2);',
        stub("leia N e imprima N*2"),
        [["4\n", "8"], ["-3\n", "-6"], ["0\n", "0"], ["1000\n", "2000"]]
      ),
      prog(
        "a-media",
        "Média de duas notas",
        60,
        "Uma escola precisa da média de duas notas. Leia dois números reais e imprima a média com duas casas decimais.\nEntrada: A B\nSaída: média",
        'Leia com "%lf" e imprima com "%.2f".',
        stub("leia duas notas e imprima a média"),
        [["7.5 8.5\n", "8.00"], ["6 7\n", "6.50"], ["10 10\n", "10.00"], ["5.5 6.3\n", "5.90"], ["0 0.5\n", "0.25"]]
      ),
      lesson(
        "a-l-operadores",
        "Operadores e precedência",
        `
## Aritméticos
\`+  -  *  /  %\`. O \`%\` devolve o **resto** da divisão: \`10 % 3\` vale \`1\`.

## Cuidado com a divisão inteira
Entre dois \`int\`, o \`/\` descarta a parte fracionária:
\`\`\`c
int a = 7 / 2;        // 3, não 3.5
double b = 7 / 2.0;   // 3.5
\`\`\`

## Relacionais e lógicos
- Comparação: \`==  !=  <  >  <=  >=\`
- E: \`&&\`, OU: \`||\`, NÃO: \`!\`

\`\`\`c
if (nota >= 0 && nota <= 10) { /* válida */ }
\`\`\`

## Precedência
Multiplicação e divisão vêm antes de soma e subtração. Em caso de dúvida, use parênteses: \`(a + b) / 2\`.

## Atribuição composta
\`x += 5\` equivale a \`x = x + 5\`. Existem também \`-=\`, \`*=\`, \`/=\`, e \`i++\` para somar 1.
`
      ),
      prog(
        "a-segundos",
        "Segundos em horas, minutos e segundos",
        75,
        "Um cronômetro conta em segundos, mas o usuário prefere ver H:MM:SS. Leia o total de segundos e imprima no formato H:MM:SS (minutos e segundos com dois dígitos).\nExemplo: 3725 vira 1:02:05",
        'Use / e % por 3600 e 60, e "%d:%02d:%02d".',
        stub("converta segundos para H:MM:SS"),
        [["3725\n", "1:02:05"], ["59\n", "0:00:59"], ["3600\n", "1:00:00"], ["86399\n", "23:59:59"], ["0\n", "0:00:00"]]
      ),
    ]),
    mod("a-decisoes", "Decisões", [
      lesson(
        "a-l-decisoes",
        "Condicionais: if, else e switch",
        `
O \`if\` executa um bloco apenas quando a condição é verdadeira. Em C, **zero é falso** e qualquer outro valor é verdadeiro.

\`\`\`c
if (n % 2 == 0) {
    printf("par\\n");
} else if (n > 100) {
    printf("ímpar grande\\n");
} else {
    printf("ímpar\\n");
}
\`\`\`

## Cuidado: = não é ==
\`if (x = 5)\` **atribui** 5 a x e a condição sempre vale verdadeiro. Para comparar, use \`==\`.

## switch
Quando há vários valores exatos para comparar, o \`switch\` é mais legível:
\`\`\`c
switch (op) {
    case '+': r = a + b; break;
    case '-': r = a - b; break;
    default:  printf("inválido\\n");
}
\`\`\`
Sem o \`break\`, a execução **continua** no \`case\` seguinte.
`
      ),
      prog(
        "m03-parity",
        "Par ou ímpar",
        75,
        "Um sistema de filas separa números pares e ímpares. Leia N e imprima PAR ou IMPAR.",
        "Use o resto da divisão: n % 2 == 0. Para negativos, o resto pode ser -1.",
        stub("leia N e imprima PAR ou IMPAR"),
        [["10\n", "PAR"], ["7\n", "IMPAR"], ["0\n", "PAR"], ["-5\n", "IMPAR"]]
      ),
      prog(
        "a-triangulo",
        "Classificação de triângulos",
        100,
        "Três segmentos só formam um triângulo se cada lado for menor que a soma dos outros dois (e todos positivos). Leia os três lados (inteiros) e imprima:\nINVALIDO, EQUILATERO (3 iguais), ISOSCELES (2 iguais) ou ESCALENO (todos diferentes).",
        "Teste a validade primeiro. Depois compare os lados.",
        stub("leia três lados e classifique"),
        [["3 3 3\n", "EQUILATERO"], ["3 3 5\n", "ISOSCELES"], ["3 4 5\n", "ESCALENO"], ["1 2 3\n", "INVALIDO"], ["0 4 4\n", "INVALIDO"], ["2 5 5\n", "ISOSCELES"]]
      ),
      prog(
        "a-calculadora",
        "Calculadora com switch",
        100,
        "Leia uma conta no formato `A op B`, com op sendo + - * ou /. Imprima o resultado inteiro.\nSe B for 0 numa divisão, imprima ERRO. Para qualquer outro operador, imprima OPERADOR INVALIDO.",
        'Leia com scanf("%d %c %d", &a, &op, &b). O espaço antes do %c ignora espaços.',
        stub("leia A op B e calcule com switch"),
        [["6 + 7\n", "13"], ["6 - 7\n", "-1"], ["6 * 7\n", "42"], ["7 / 2\n", "3"], ["5 / 0\n", "ERRO"], ["9 % 4\n", "OPERADOR INVALIDO"]]
      ),
      quiz("a-q-decisoes", "Quiz: condicionais", [
        choice("Qual é o valor de `x` depois de `int x = 7 / 2;`?", ["3.5", "3", "4", "2"], 1, "Entre dois inteiros, a divisão descarta a parte fracionária: 7 / 2 = 3."),
        choice("O que faz `if (a = 5)`?", ["Compara a com 5", "Atribui 5 a a e a condição é verdadeira", "Dá erro de compilação", "Atribui 5 e a condição é falsa"], 1, "É uma atribuição, não uma comparação. O resultado é 5, que é verdadeiro."),
        num("Quanto vale `10 % 4`?", 2, "10 dividido por 4 dá 2 com resto 2."),
        choice("O que acontece num `switch` se faltar o `break` de um `case`?", ["Dá erro", "A execução continua no próximo case", "O switch termina", "O programa fecha"], 1, "Sem `break`, o fluxo cai para o case seguinte."),
        choice("Qual condição testa se x está entre 1 e 10, inclusive?", ["1 <= x <= 10", "x >= 1 && x <= 10", "x >= 1 || x <= 10", "x > 1 && x < 10"], 1, "Em C é preciso combinar duas comparações com &&."),
      ]),
    ]),
    mod("a-repeticoes", "Repetições", [
      lesson(
        "a-l-lacos",
        "Laços: while, do-while e for",
        `
Um **laço** repete um bloco enquanto a condição for verdadeira.

\`\`\`c
int i = 1;
while (i <= 3) {          // testa antes
    printf("%d\\n", i);
    i++;
}

do {                      // executa ao menos uma vez
    scanf("%d", &n);
} while (n < 0);

for (int i = 1; i <= 3; i++) {   // início; condição; passo
    printf("%d\\n", i);
}
\`\`\`

O \`for\` reúne as três partes de um contador numa linha. Use \`while\` quando não souber de antemão quantas vezes vai repetir.

## break e continue
- \`break\` sai do laço.
- \`continue\` pula para a próxima volta.

## Laços aninhados
Um laço dentro de outro repete o de dentro **a cada volta** do de fora. Com 3 voltas fora e 4 dentro, o corpo executa 3 × 4 = 12 vezes.

\`\`\`c
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= i; j++) printf("*");
    printf("\\n");
}
\`\`\`

## Cuidado com o laço infinito
Se a condição nunca ficar falsa, o programa não termina. Confira se a variável do teste muda dentro do laço.
`
      ),
      prog(
        "m04-countdown",
        "Contagem regressiva",
        75,
        "Um lançamento começa com uma contagem. Leia N e imprima N, N-1, ..., 1, um por linha, e por fim FIM.",
        "Um for decrescente: for (int i = n; i >= 1; i--)",
        stub("leia N e conte até FIM"),
        [["3\n", "3\n2\n1\nFIM"], ["1\n", "1\nFIM"], ["5\n", "5\n4\n3\n2\n1\nFIM"]]
      ),
      prog(
        "m05-traffic-sum",
        "Soma de valores",
        100,
        "Um medidor registra N leituras. Leia N e depois N inteiros, e imprima a soma deles.\nEntrada: N, depois N números\nSaída: a soma",
        "Acumule numa variável que começa em 0.",
        stub("leia N, depois N números, e imprima a soma"),
        [["3\n10 20 30\n", "60"], ["1\n-5\n", "-5"], ["4\n1 2 3 4\n", "10"], ["5\n100 200 300 400 500\n", "1500"]]
      ),
      prog(
        "m06-biggest-packet",
        "Maior valor",
        100,
        "Dada uma lista de N inteiros, descubra o maior.\nEntrada: N, depois N números\nSaída: o maior",
        "Comece com o primeiro número como o maior e compare cada novo com ele.",
        stub("leia N números e imprima o maior"),
        [["5\n3 9 2 7 4\n", "9"], ["3\n-5 -2 -9\n", "-2"], ["1\n42\n", "42"], ["4\n8 8 8 8\n", "8"]]
      ),
      prog(
        "a-asteriscos",
        "Triângulo de asteriscos",
        100,
        "Laços aninhados desenham formas. Leia N e imprima N linhas: a linha i tem i asteriscos.\nExemplo para N=3:\n*\n**\n***",
        "Um for externo para as linhas e um interno para os asteriscos de cada linha.",
        stub("leia N e desenhe o triângulo"),
        [["3\n", "*\n**\n***"], ["1\n", "*"], ["5\n", "*\n**\n***\n****\n*****"]]
      ),
      quiz("a-q-lacos", "Quiz: laços", [
        num("Quantas vezes executa o corpo de `for (int i = 0; i < 5; i++)`?", 5, "i vale 0, 1, 2, 3 e 4."),
        num("Um `for` com i de 1 a 3 contém outro com j de 1 a 4. Quantas vezes o corpo interno executa?", 12, "3 × 4 = 12."),
        choice("Qual laço executa o corpo pelo menos uma vez, mesmo com a condição falsa?", ["while", "for", "do-while", "nenhum"], 2, "O do-while testa a condição depois do corpo."),
        choice("O que `continue` faz dentro de um laço?", ["Sai do laço", "Pula para a próxima volta", "Reinicia o programa", "Para o programa"], 1, "`continue` ignora o resto da volta atual e segue para a próxima."),
        num("Qual o valor final de `s` em `int s = 0; for (int i = 1; i <= 4; i++) s += i;`?", 10, "1 + 2 + 3 + 4 = 10."),
      ]),
    ]),
    mod("a-vetores", "Vetores, strings e matrizes", [
      lesson(
        "a-l-vetores",
        "Vetores",
        `
Um **vetor** guarda vários valores do mesmo tipo em posições seguidas. Os índices começam em **0**.

\`\`\`c
int v[5] = {10, 20, 30, 40, 50};
printf("%d\\n", v[0]);     // 10
v[2] = 99;

for (int i = 0; i < 5; i++) printf("%d ", v[i]);
\`\`\`

## O tamanho é fixo
\`int v[100]\` reserva 100 posições. Se a quantidade vem do usuário, declare um tamanho máximo ou use alocação dinâmica (veja o módulo de ponteiros).

## Fora dos limites
O C **não verifica** os índices. Escrever em \`v[5]\` num vetor de 5 posições corrompe a memória e pode derrubar o programa. O último índice válido é \`tamanho - 1\`.

## Padrão: ler N valores
\`\`\`c
int n, v[100];
scanf("%d", &n);
for (int i = 0; i < n; i++) scanf("%d", &v[i]);
\`\`\`
`
      ),
      prog(
        "a-inverter-vetor",
        "Inverter um vetor",
        100,
        "Leia N (até 100) e N inteiros e imprima os valores na ordem inversa, separados por espaço.",
        "Guarde os valores num vetor e percorra do último índice até o 0.",
        stub("leia o vetor e imprima de trás para frente", ""),
        [["5\n1 2 3 4 5\n", "5 4 3 2 1"], ["1\n7\n", "7"], ["4\n10 -2 0 8\n", "8 0 -2 10"]]
      ),
      lesson(
        "a-l-strings",
        "Strings",
        `
Em C, uma **string** é um vetor de \`char\` terminado por \`'\\0'\`. O terminador ocupa uma posição, então \`char s[6]\` guarda 5 letras.

\`\`\`c
#include <string.h>

char nome[50];
scanf("%49s", nome);                 // lê uma palavra
fgets(nome, sizeof nome, stdin);     // lê a linha inteira (inclui o \\n)

printf("%s tem %zu letras\\n", nome, strlen(nome));
\`\`\`

## Funções úteis (string.h)
- \`strlen(s)\`: tamanho
- \`strcpy(dest, orig)\`: copia
- \`strcmp(a, b)\`: devolve 0 se forem iguais
- \`strcat(dest, orig)\`: concatena

## Percorrendo uma string
\`\`\`c
for (int i = 0; s[i] != '\\0'; i++) putchar(s[i]);
\`\`\`
Letras são números (código ASCII): \`'a'\` vale 97, e \`'b' - 'a'\` vale 1.
`
      ),
      prog(
        "m08-reverse",
        "Inverter uma palavra",
        125,
        "Leia uma palavra (até 100 letras, sem espaços) e imprima ela de trás para frente.",
        "strlen dá o tamanho. Percorra do último caractere até o primeiro.",
        stub("leia a palavra e imprima invertida", "#include <string.h>\n"),
        [["abc\n", "cba"], ["banana\n", "ananab"], ["x\n", "x"], ["programacao\n", "oacamargorp"]]
      ),
      prog(
        "a-palindromo",
        "Palíndromo",
        125,
        "Um palíndromo se lê igual de trás para frente (arara, ovo). Leia uma palavra e imprima SIM se for palíndromo ou NAO se não for.",
        "Compare s[i] com s[tamanho-1-i] até a metade.",
        stub("leia a palavra e responda SIM ou NAO", "#include <string.h>\n"),
        [["arara\n", "SIM"], ["casa\n", "NAO"], ["a\n", "SIM"], ["abba\n", "SIM"], ["abca\n", "NAO"]]
      ),
      prog(
        "m11-caesar",
        "Cifra de César",
        200,
        "A cifra de César troca cada letra por outra K posições à frente no alfabeto, voltando ao início depois do z. Leia K e uma palavra em minúsculas e imprima a palavra cifrada.\nEntrada: K palavra",
        "Letras são números: (c - 'a' + k) % 26 + 'a'.",
        stub("leia K e a palavra, cifre cada letra"),
        [["3 abc\n", "def"], ["3 xyz\n", "abc"], ["0 hello\n", "hello"], ["13 hello\n", "uryyb"], ["25 b\n", "a"]]
      ),
      lesson(
        "a-l-matrizes",
        "Matrizes",
        `
Uma **matriz** é um vetor de vetores: linhas e colunas.

\`\`\`c
int m[3][3] = {
    {1, 2, 3},
    {4, 5, 6},
    {7, 8, 9},
};
printf("%d\\n", m[1][2]);      // linha 1, coluna 2 → 6
\`\`\`

Para percorrer, use dois laços:
\`\`\`c
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) printf("%d ", m[i][j]);
    printf("\\n");
}
\`\`\`

A **diagonal principal** são os elementos em que o índice da linha é igual ao da coluna: \`m[i][i]\`.
`
      ),
      prog(
        "a-diagonal",
        "Soma da diagonal principal",
        125,
        "Leia N (até 10) e uma matriz N×N de inteiros. Imprima a soma dos elementos da diagonal principal.",
        "A diagonal é m[i][i]: um único laço basta depois de ler tudo.",
        stub("leia a matriz e some a diagonal"),
        [["3\n1 2 3\n4 5 6\n7 8 9\n", "15"], ["2\n1 1\n1 1\n", "2"], ["1\n5\n", "5"], ["3\n-1 0 0\n0 -1 0\n0 0 -1\n", "-3"]]
      ),
    ]),
    mod("a-funcoes", "Funções e recursão", [
      lesson(
        "a-l-funcoes",
        "Funções e escopo",
        `
Uma **função** dá nome a um pedaço de código para reaproveitá-lo.

\`\`\`c
int quadrado(int x) {       // tipo de retorno, nome, parâmetros
    return x * x;
}

int main(void) {
    printf("%d\\n", quadrado(5));   // 25
    return 0;
}
\`\`\`

- A função precisa estar declarada **antes** de ser usada (ou use um protótipo no topo: \`int quadrado(int x);\`).
- \`void\` indica que não devolve nada.
- Os parâmetros são **cópias**: mudar \`x\` dentro da função não muda a variável original. Para alterar o original é preciso usar ponteiros.

## Escopo
Uma variável declarada dentro de uma função só existe nela. Variáveis de \`main\` não são vistas pelas outras funções.
`
      ),
      prog(
        "m07-factorial",
        "Fatorial",
        125,
        "O fatorial de N (N!) é o produto de 1 até N, e 0! vale 1. Leia N (de 0 a 12) e imprima N!.",
        "Acumule o produto num laço. Escreva uma função se quiser praticar.",
        stub("leia N e imprima N!"),
        [["5\n", "120"], ["0\n", "1"], ["1\n", "1"], ["10\n", "3628800"], ["12\n", "479001600"]]
      ),
      prog(
        "m09-prime",
        "Número primo",
        150,
        "Um número é primo se tem exatamente dois divisores: 1 e ele mesmo. Leia N e imprima PRIMO ou COMPOSTO (o 1 não é primo).",
        "Teste divisores de 2 até a raiz de N: i * i <= n.",
        stub("leia N e diga se é PRIMO ou COMPOSTO"),
        [["2\n", "PRIMO"], ["1\n", "COMPOSTO"], ["97\n", "PRIMO"], ["100\n", "COMPOSTO"], ["7919\n", "PRIMO"]]
      ),
      lesson(
        "a-l-recursao",
        "Recursão",
        `
Uma função é **recursiva** quando chama a si mesma. Todo algoritmo recursivo precisa de:

1. **Caso base**: onde a recursão para.
2. **Passo recursivo**: reduz o problema e chama a função de novo.

\`\`\`c
int fatorial(int n) {
    if (n <= 1) return 1;          // caso base
    return n * fatorial(n - 1);    // passo recursivo
}
\`\`\`

Para \`fatorial(3)\`: \`3 * fatorial(2)\` → \`3 * 2 * fatorial(1)\` → \`3 * 2 * 1\`.

## Sem caso base, não para
Se faltar o caso base, as chamadas se acumulam na pilha até o programa travar (*stack overflow*).

## Recursão × laço
Tudo que é recursivo pode virar laço, e vice-versa. A recursão fica mais clara em problemas que se dividem em versões menores de si mesmos. Mais adiante você verá que também tem um custo.
`
      ),
      prog(
        "m10-fibonacci",
        "Sequência de Fibonacci",
        150,
        "Na sequência de Fibonacci cada termo é a soma dos dois anteriores, começando com 1 e 1. Leia N e imprima os N primeiros termos separados por espaço.",
        "Guarde dois termos (a, b) e atualize os dois a cada volta.",
        stub("leia N e imprima os N primeiros termos"),
        [["1\n", "1"], ["2\n", "1 1"], ["10\n", "1 1 2 3 5 8 13 21 34 55"], ["6\n", "1 1 2 3 5 8"]]
      ),
    ]),
    mod("a-ponteiros", "Ponteiros e memória", [
      lesson(
        "a-l-ponteiros",
        "Ponteiros",
        `
Toda variável mora num **endereço** da memória. Um **ponteiro** é uma variável que guarda um endereço.

\`\`\`c
int x = 10;
int *p = &x;      // p guarda o endereço de x

printf("%d\\n", *p);   // 10  (* acessa o que está no endereço)
*p = 20;               // altera x através do ponteiro
printf("%d\\n", x);    // 20
\`\`\`

- \`&x\`: o endereço de x.
- \`*p\`: o valor no endereço guardado em p.
- \`int *p\`: p aponta para um int.

## Para que serve
Como os parâmetros são cópias, uma função não consegue alterar a variável do chamador. Com ponteiros ela consegue:

\`\`\`c
void incrementa(int *n) { *n = *n + 1; }

int a = 5;
incrementa(&a);        // a vale 6
\`\`\`

É por isso que o \`scanf\` pede \`&\`: ele recebe o endereço onde guardar o valor.

## Ponteiro nulo
\`NULL\` significa "não aponta para nada". Usar \`*p\` quando p é NULL derruba o programa (*segmentation fault*). Use o **Depurador** para ver os endereços e o **Mapa de memória** para ver os ponteiros desenhados.
`
      ),
      prog(
        "a-trocar",
        "Trocar dois valores",
        125,
        "Escreva a função `trocar`, que recebe dois ponteiros e troca os valores das variáveis apontadas. O programa de teste já lê os números e chama sua função.",
        "Guarde *a numa variável temporária antes de sobrescrever.",
        `#include <stdio.h>

// Troca o conteúdo das variáveis apontadas por a e b.
void trocar(int *a, int *b) {
    // seu código aqui
}
`,
        [["1 2\n", "2 1"], ["-5 9\n", "9 -5"], ["4 4\n", "4 4"]],
        {
          harness: `#include <stdio.h>
int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    trocar(&a, &b);
    printf("%d %d\\n", a, b);
    return 0;
}
`,
        }
      ),
      lesson(
        "a-l-malloc",
        "Vetores, aritmética de ponteiros e malloc",
        `
## Vetor e ponteiro
O nome de um vetor é o endereço do primeiro elemento. Somar 1 a um ponteiro avança **um elemento**:

\`\`\`c
int v[3] = {10, 20, 30};
int *p = v;
printf("%d\\n", *(p + 2));   // 30, o mesmo que v[2]
\`\`\`

## Alocação dinâmica
Quando o tamanho só é conhecido durante a execução, peça memória com \`malloc\` (em \`stdlib.h\`):

\`\`\`c
int n;
scanf("%d", &n);
int *v = malloc(n * sizeof(int));
if (v == NULL) return 1;      // sem memória

for (int i = 0; i < n; i++) v[i] = i * i;

free(v);                      // devolve a memória
\`\`\`

- \`sizeof(int)\` é o tamanho de um int em bytes.
- Toda memória obtida com \`malloc\` precisa de um \`free\`. Esquecer causa **vazamento de memória**.
- Usar a memória depois do \`free\`, ou liberar duas vezes, é erro grave.

Os exercícios a partir daqui avisam quando você esquece de liberar memória.
`
      ),
      prog(
        "a-vetor-dinamico",
        "Vetor dinâmico",
        150,
        "Leia N e depois N inteiros. Guarde-os num vetor alocado com malloc e imprima a soma. Libere a memória no final; o teste acusa vazamentos.",
        "int *v = malloc(n * sizeof(int)); ... free(v);",
        stub("aloque, leia, some e libere", "#include <stdlib.h>\n"),
        [["3\n1 2 3\n", "6"], ["5\n10 20 30 40 50\n", "150"], ["1\n-4\n", "-4"]],
        { wrapMain: true, leaks: true }
      ),
      quiz("a-q-ponteiros", "Quiz: ponteiros e memória", [
        choice("Em `int *p = &x;`, o que `*p` representa?", ["O endereço de x", "O valor de x", "O endereço de p", "O tamanho de x"], 1, "`*` acessa o valor guardado no endereço."),
        num("Com `int v[4] = {10,20,30,40}; int *p = v;`, quanto vale `*(p + 2)`?", 30, "p + 2 avança dois elementos, apontando para v[2]."),
        choice("O que acontece ao chamar `free` duas vezes no mesmo ponteiro?", ["Nada", "Comportamento indefinido, normalmente um erro grave", "O ponteiro vira NULL", "A memória é limpa duas vezes"], 1, "Liberar duas vezes corrompe o gerenciador de memória."),
        choice("Por que `scanf(\"%d\", n)` (sem &) está errado?", ["Falta o ponto e vírgula", "O scanf precisa do endereço da variável", "n deveria ser double", "O formato está errado"], 1, "Sem o `&`, o scanf recebe o valor de n como se fosse um endereço."),
        choice("Quando `malloc` devolve NULL?", ["Sempre que n é zero", "Quando não há memória disponível", "Quando o ponteiro é local", "Nunca"], 1, "NULL indica falha na alocação."),
      ]),
    ]),
    mod("a-avancado", "Structs, arquivos e módulos", [
      lesson(
        "a-l-struct",
        "struct, typedef e enum",
        `
Uma **struct** agrupa variáveis de tipos diferentes num só tipo:

\`\`\`c
typedef struct {
    char nome[32];
    double nota;
} Aluno;

Aluno a = {"Ana", 8.5};
printf("%s tem %.1f\\n", a.nome, a.nota);

Aluno turma[30];              // vetor de structs
turma[0].nota = 9.0;
\`\`\`

- O \`.\` acessa um campo. Com ponteiro, use \`->\`: \`p->nota\`.
- \`typedef\` dá um nome curto ao tipo (\`Aluno\` em vez de \`struct Aluno\`).

## enum
Um **enum** dá nomes a constantes inteiras:
\`\`\`c
enum Estado { PARADO, ANDANDO, PAUSADO };
enum Estado e = ANDANDO;     // vale 1
\`\`\`
`
      ),
      prog(
        "a-aluno-melhor",
        "Melhor aluno",
        150,
        "Leia N e depois N linhas com `nome nota`. Use uma struct para guardar os dados e imprima o nome e a nota (com uma casa) de quem tirou a maior nota. Em caso de empate, vale o primeiro da lista.",
        'Guarde tudo num vetor de struct. Para imprimir: printf("%s %.1f\\n", ...).',
        stub("leia os alunos e imprima o de maior nota"),
        [["3\nAna 7.5\nBia 9.0\nCaio 8.2\n", "Bia 9.0"], ["2\nLia 5\nMax 5\n", "Lia 5.0"], ["1\nZe 0\n", "Ze 0.0"]]
      ),
      lesson(
        "a-l-arquivos",
        "Arquivos de texto",
        `
Programas também lêem e gravam **arquivos**. O ciclo é: abrir, usar, fechar.

\`\`\`c
FILE *f = fopen("dados.txt", "r");      // "r" ler, "w" gravar, "a" acrescentar
if (f == NULL) { printf("não abriu\\n"); return 1; }

int x;
while (fscanf(f, "%d", &x) == 1) {      // devolve quantos valores leu
    printf("%d\\n", x);
}
fclose(f);
\`\`\`

## Funções
- \`fscanf\` e \`fprintf\`: como \`scanf\` e \`printf\`, mas com o arquivo como primeiro argumento.
- \`fgets(linha, tamanho, f)\`: lê uma linha inteira. Devolve NULL no fim do arquivo.
- \`fclose\`: obrigatório. Sem ele, dados gravados podem se perder.

## Gravar
\`\`\`c
FILE *s = fopen("saida.txt", "w");      // apaga o conteúdo anterior
fprintf(s, "%d\\n", 42);
fclose(s);
\`\`\`

Nos exercícios, o arquivo \`entrada.txt\` já está pronto na pasta do programa, e o teste lê o que você gravar em \`saida.txt\`.
`
      ),
      prog(
        "a-arquivo-contar",
        "Contar linhas e palavras",
        175,
        "Leia o arquivo `entrada.txt` e grave em `saida.txt` duas linhas:\nLINHAS: x\nPALAVRAS: y\nPalavras são sequências separadas por espaços ou quebras de linha.",
        'fopen("entrada.txt", "r"), fgets para as linhas e fscanf("%s") para as palavras (ou um único laço com fgets e strtok).',
        stub("leia entrada.txt e grave saida.txt", "#include <string.h>\n"),
        [["um dois\ntres\n", "LINHAS: 2\nPALAVRAS: 3"], ["a b c d\n", "LINHAS: 1\nPALAVRAS: 4"], ["x\ny\nz\nw\n", "LINHAS: 4\nPALAVRAS: 4"], ["\n", "LINHAS: 1\nPALAVRAS: 0"]],
        { wrapMain: true, files: true, harness: FILE_HARNESS }
      ),
      lesson(
        "a-l-modulos",
        "Dividindo o programa em arquivos",
        `
Programas maiores ficam organizados em vários arquivos:

- \`.h\` (cabeçalho): a **interface**, com os protótipos e tipos.
- \`.c\`: a **implementação**.

\`\`\`c
// geometria.h
#ifndef GEOMETRIA_H
#define GEOMETRIA_H
double area_circulo(double r);
#endif

// geometria.c
#include "geometria.h"
double area_circulo(double r) { return 3.14159 * r * r; }

// main.c
#include <stdio.h>
#include "geometria.h"
int main(void) { printf("%.2f\\n", area_circulo(2)); return 0; }
\`\`\`

- \`#include <...>\` é para bibliotecas do sistema; \`#include "..."\` para os seus arquivos.
- As linhas \`#ifndef / #define / #endif\` (*include guard*) evitam incluir o mesmo cabeçalho duas vezes.

## No ButureBlocks
Use **Arquivo › Abrir pasta**: todos os \`.c\` da pasta são compilados juntos ao apertar F9. Essa ideia (esconder o *como* e mostrar só o *o quê*) é a base dos **tipos abstratos de dados**, assunto da próxima trilha.
`
      ),
    ]),
  ],
};
