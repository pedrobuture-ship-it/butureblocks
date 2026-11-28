import type { Track } from "../types";
import { choice, lab, lesson, mod, num, order, prog, quiz, stub } from "./h";
import { lcg, memo } from "./gen";

const kadaneData = memo(() => {
  const rnd = lcg(3);
  const n = 200000;
  const v = Array.from({ length: n }, () => (rnd() % 2001) - 1000);
  let best = v[0] ?? 0;
  let cur = 0;
  for (const x of v) {
    cur = Math.max(x, cur + x);
    best = Math.max(best, cur);
  }
  return { input: `${n}\n${v.join(" ")}\n`, expected: String(best) };
});

const labStarter = (decl: string, body: string, extra = ""): string => `#include <stdio.h>
${extra}
int main(void) {
    int n;
    scanf("%d", &n);
    long ops = 0;   // contador de operações
${decl}
${body}
    printf("%ld\\n", ops);
    return 0;
}
`;

export const analise: Track = {
  id: "analise",
  title: "Análise de Algoritmos",
  blurb: "Medir custo, notação assintótica, recorrências e técnicas de projeto.",
  modules: [
    mod("an-fundamentos", "Fundamentos", [
      lesson(
        "an-l-custo",
        "O que é analisar um algoritmo",
        `
Dois programas podem resolver o mesmo problema e ainda assim se comportar de modo muito diferente quando os dados crescem. A **análise de algoritmos** estuda quanto **recurso** (tempo ou memória) um algoritmo consome em função do **tamanho da entrada**, que chamamos de **n**.

## Por que não medir em segundos?
O tempo em segundos depende do computador, do compilador e de outros programas abertos. Para comparar **algoritmos**, e não máquinas, conta-se o número de **operações elementares**: comparações, atribuições, somas.

## Função de custo
O custo é uma função \`T(n)\`: quantas operações o algoritmo executa para uma entrada de tamanho n.

\`\`\`c
for (int i = 0; i < n; i++) {     // repete n vezes
    soma += v[i];                 // 1 operação por volta
}
\`\`\`
Aqui \`T(n) = n\` somas. Com laços aninhados:

\`\`\`c
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        x++;                      // n × n vezes
\`\`\`
\`T(n) = n²\`. Se n dobra, o trabalho **quadruplica**.

## O que importa é como o custo cresce
Para n pequeno, qualquer algoritmo é rápido. A diferença aparece quando n cresce. Por isso olhamos para a **taxa de crescimento** de T(n), e não para o valor exato. É a ideia da próxima aula de **notação assintótica**.

## Como usar esta trilha
Você vai **contar operações** em programas reais (com um contador \`ops\`), ver o gráfico do crescimento nos **laboratórios**, e resolver exercícios com limite de tempo em que só a solução eficiente passa.
`
      ),
      prog(
        "an-contar-1",
        "Contando execuções",
        100,
        "Considere o trecho abaixo, em que n é lido da entrada:\n\nfor (i = 1; i <= n; i++)\n    for (j = i; j <= n; j++)\n        x++;\n\nEscreva o programa com esses laços e imprima quantas vezes `x++` é executado.",
        "Use uma variável contadora (long) começando em 0 e some 1 dentro do laço de dentro.",
        stub("reproduza os laços e conte as execuções de x++"),
        [["1\n", "1"], ["4\n", "10"], ["10\n", "55"], ["100\n", "5050"], ["2\n", "3"]]
      ),
      lesson(
        "an-l-casos",
        "Melhor, pior e caso médio",
        `
Para o **mesmo tamanho n**, a entrada pode afetar o custo. Considere a busca linear de um valor num vetor:

\`\`\`c
for (int i = 0; i < n; i++)
    if (v[i] == x) return i;
return -1;
\`\`\`

- **Melhor caso**: x está na primeira posição → **1** comparação.
- **Pior caso**: x está na última posição ou não existe → **n** comparações.
- **Caso médio**: se x pode estar em qualquer posição com a mesma chance, são cerca de **n/2** comparações.

## Qual usar?
- O **pior caso** é uma **garantia**: o algoritmo nunca vai custar mais que isso. É o mais usado.
- O **melhor caso** raramente é útil: é otimista demais.
- O **caso médio** é realista, mas exige supor uma distribuição das entradas, o que nem sempre é possível.

## Exemplo: insertion sort
Num vetor **já ordenado**, o insertion sort faz cerca de n comparações (melhor caso). Num vetor em **ordem inversa**, faz cerca de n²/2 (pior caso). O mesmo algoritmo, custos muito diferentes: por isso é preciso dizer **de qual caso** se está falando.
`
      ),
      prog(
        "an-busca-linear",
        "Contar comparações da busca linear",
        125,
        "Leia N e X, depois N inteiros. Faça uma busca linear por X e imprima **quantas comparações** (v[i] == X) foram feitas. A busca para ao encontrar X; se não encontrar, foram N comparações.",
        "Conte uma comparação por posição visitada e saia do laço (break) quando achar.",
        stub("leia os dados e conte as comparações da busca"),
        [["5 3\n1 2 3 4 5\n", "3"], ["5 9\n1 2 3 4 5\n", "5"], ["1 7\n7\n", "1"], ["4 1\n1 2 3 4\n", "1"], ["6 6\n6 5 4 3 2 1\n", "1"]]
      ),
      quiz("an-q-fundamentos", "Quiz: contando operações", [
        num("Quantas vezes executa `x++` em `for (i = 0; i < n; i++) x++;` para n = 7?", 7, "Uma vez por volta: 7."),
        num("Quantas vezes executa `x++` em dois `for` aninhados, ambos de 0 a n-1, com n = 6?", 36, "6 × 6 = 36."),
        num("Quantas vezes executa `x++` em `for (i = 1; i <= n; i *= 2) x++;` para n = 16?", 5, "i vale 1, 2, 4, 8 e 16."),
        choice("O pior caso da busca linear ocorre quando...", ["O valor está na primeira posição", "O valor está na última posição ou não existe", "O vetor está ordenado", "n é par"], 1, "É preciso olhar todas as n posições."),
        choice("Por que se conta operações em vez de medir segundos para comparar algoritmos?", ["Porque segundos são imprecisos demais", "Porque o tempo depende da máquina e o número de operações não", "Porque computadores não medem tempo", "Porque operações são sempre iguais"], 1, "A contagem permite comparar o algoritmo, e não o computador."),
      ]),
    ]),
    mod("an-notacao", "Notação assintótica", [
      lesson(
        "an-l-notacao",
        "Notações O, Ω e Θ",
        `
A **notação assintótica** descreve como uma função cresce quando n fica grande, ignorando detalhes como constantes e termos menores.

## Notação O (limite superior)
\`f(n) = O(g(n))\` quando existem constantes \`c > 0\` e \`n₀\` tais que

\`\`\`
f(n) ≤ c · g(n)   para todo n ≥ n₀
\`\`\`
Em palavras: de certo ponto em diante, f nunca passa de um múltiplo de g.

**Exemplo.** \`f(n) = 3n² + 10n\` é O(n²): com c = 4, vale \`3n² + 10n ≤ 4n²\` quando \`10n ≤ n²\`, isto é, para n ≥ 10. Então n₀ = 10.

## Notação Ω (limite inferior)
\`f(n) = Ω(g(n))\` quando \`f(n) ≥ c · g(n)\` para n ≥ n₀. É o "no mínimo".

## Notação Θ (limite justo)
\`f(n) = Θ(g(n))\` quando f é **O(g) e Ω(g)** ao mesmo tempo. É a descrição precisa do crescimento.

## Regras práticas
1. **Descarte constantes**: \`5n\` e \`n\` crescem igual. Θ(n).
2. **Fique só com o termo dominante**: \`n² + 100n + 7\` é Θ(n²).
3. **Em sequência, vale o maior**: um bloco O(n) seguido de um O(n²) é O(n²).
4. **Em aninhamento, multiplica**: O(n) laço × O(n) por volta = O(n²).

## Cuidado com a leitura
Dizer que um algoritmo "é O(n²)" é uma garantia de **teto**: ele também é O(n³), mas isso não ajuda. Por isso, sempre que possível, prefira dar o **Θ**, ou o O mais justo.
`
      ),
      quiz("an-q-classificar", "Quiz: classificando funções", [
        choice("`3n² + 5n + 2` é...", ["Θ(n)", "Θ(n²)", "Θ(n³)", "Θ(1)"], 1, "O termo dominante é n², e a constante 3 é descartada."),
        choice("`2n` é O(n)?", ["Sim, constantes não mudam a classe", "Não, 2n cresce mais que n", "Só se n for par", "Só se n for grande"], 0, "Basta c = 2."),
        choice("`n` é O(n²)?", ["Não", "Sim, mas é um limite superior folgado", "Só para n > 100", "Sim, e também Θ(n²)"], 1, "n ≤ n² para n ≥ 1, então vale, mas n não é Θ(n²)."),
        choice("`f(n) = Θ(g(n))` significa que f é...", ["Só limitada superiormente por g", "Só limitada inferiormente por g", "Limitada por g dos dois lados (O e Ω)", "Igual a g"], 2, "Θ é o limite justo."),
        choice("`n log n` é Ω(n)?", ["Sim, cresce pelo menos como n", "Não, cresce menos que n", "Só se log n for inteiro", "Nunca"], 0, "log n ≥ 1 a partir de n = 2, então n log n ≥ n."),
      ]),
      lesson(
        "an-l-hierarquia",
        "Hierarquia de crescimento",
        `
As classes que mais aparecem, do crescimento mais lento ao mais rápido:

| Classe | Nome | Exemplo |
|---|---|---|
| O(1) | constante | acessar \`v[i]\` |
| O(log n) | logarítmica | busca binária |
| O(n) | linear | somar um vetor |
| O(n log n) | linearítmica | mergesort |
| O(n²) | quadrática | bubble sort |
| O(n³) | cúbica | multiplicar matrizes (método simples) |
| O(2ⁿ) | exponencial | Fibonacci recursivo ingênuo |
| O(n!) | fatorial | testar todas as permutações |

## O que isso significa na prática
Suponha um computador que faz cerca de **100 milhões** de operações simples por segundo. Para n = 1 milhão:

| Classe | Operações | Tempo |
|---|---|---|
| n | 10⁶ | 0,01 s |
| n log n | 2 × 10⁷ | 0,2 s |
| n² | 10¹² | **2,8 horas** |
| 2ⁿ | impossível | mais que a idade do universo |

Dobrar o tamanho da entrada tem efeito diferente em cada classe: em n² o trabalho quadruplica; em n log n pouco mais que dobra; em 2ⁿ ele **se multiplica pelo valor anterior**.

## Logaritmo
\`log n\` (base 2) é o número de vezes que se pode dividir n por 2 até chegar a 1. \`log₂ 1024 = 10\`; \`log₂ 1 000 000 ≈ 20\`. Cresce tão devagar que, na prática, é quase constante.
`
      ),
      quiz("an-q-ordenar-funcoes", "Quiz: ordenar por crescimento", [
        order("Ordene da classe que cresce **mais devagar** para a que cresce mais rápido.", ["1", "log n", "n", "n log n", "n²", "2ⁿ"], "Constante < logarítmica < linear < linearítmica < quadrática < exponencial."),
        order("Ordene do mais lento para o mais rápido crescimento.", ["n", "n log n", "n²", "n³", "2ⁿ", "n!"], "Polinômios crescem na ordem do expoente; depois vêm a exponencial e a fatorial."),
        num("Quanto vale log₂ 1024?", 10, "2¹⁰ = 1024."),
        choice("Para n muito grande, qual cresce mais rápido: n³ ou 2ⁿ?", ["n³", "2ⁿ", "Crescem igual", "Depende do computador"], 1, "Toda exponencial supera qualquer polinômio a partir de certo ponto."),
        choice("Se n dobra, o que acontece com o trabalho de um algoritmo Θ(n²)?", ["Dobra", "Quadruplica", "Fica igual", "Aumenta em 2"], 1, "(2n)² = 4n²."),
      ]),
      quiz("an-q-provar-o", "Quiz: provando O com constantes", [
        num("`f(n) = 3n² + 10n`. Qual o menor n₀ inteiro tal que `f(n) ≤ 4n²` para todo n ≥ n₀?", 10, "3n² + 10n ≤ 4n² equivale a 10n ≤ n², ou seja, n ≥ 10."),
        num("`f(n) = 5n + 20`. Qual o menor n₀ tal que `f(n) ≤ 6n` para todo n ≥ n₀?", 20, "5n + 20 ≤ 6n equivale a 20 ≤ n."),
        num("`f(n) = 2n² + 3n + 1`, `g(n) = n²`. Qual a menor constante inteira c tal que `f(n) ≤ c·g(n)` para todo n ≥ 1?", 6, "Para n = 1, f = 6 e g = 1; para n maior a razão diminui. Logo c = 6."),
        num("`f(n) = n² + n`, c = 2. Qual o menor n₀ tal que `f(n) ≤ 2n²` para todo n ≥ n₀?", 1, "n² + n ≤ 2n² equivale a n ≤ n², o que vale para n ≥ 1."),
        choice("Para provar que `f(n) = O(g(n))` é preciso encontrar c e n₀ tais que...", ["f(n) = c · g(n) para algum n", "f(n) ≤ c · g(n) para todo n ≥ n₀", "g(n) ≤ c · f(n) para todo n", "f(n) ≥ g(n) para n pequeno"], 1, "É a definição de O."),
      ]),
    ]),
    mod("an-codigo", "Analisando código", [
      lesson(
        "an-l-lacos",
        "Analisando laços",
        `
Para achar o custo de um trecho de código, aplique estas regras:

## Laço simples
\`\`\`c
for (int i = 0; i < n; i++) { /* O(1) */ }
\`\`\`
n voltas × custo do corpo: **Θ(n)**.

## Laços aninhados independentes
\`\`\`c
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) { /* O(1) */ }
\`\`\`
n × n: **Θ(n²)**. Com três laços: Θ(n³).

## Laço dependente
\`\`\`c
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++) { /* O(1) */ }
\`\`\`
O de dentro executa 0, 1, 2, … n-1 vezes: soma = n(n-1)/2. Ainda é **Θ(n²)**, só com constante menor.

## Laço que multiplica ou divide
\`\`\`c
for (int i = 1; i < n; i *= 2) { /* O(1) */ }
\`\`\`
i vale 1, 2, 4, 8, … até passar de n: são cerca de log₂ n voltas. **Θ(log n)**. A busca binária é assim: cada passo descarta metade.

## Combinações
- Laço de n voltas com um laço logarítmico dentro: **Θ(n log n)**.
- Dois blocos em sequência: vale o **maior** dos dois.
- Chamadas de função: some o custo da função chamada.

## Recursão
O custo vem de **quantas chamadas** ocorrem e quanto trabalho cada uma faz. Isso leva às **recorrências**, no módulo seguinte.

## Medir para conferir
Nos laboratórios abaixo você coloca um contador (\`ops++\`) no ponto certo, o app executa o programa com vários valores de n e **desenha o gráfico**. Depois você classifica o crescimento.
`
      ),
      lab(
        "an-lab-soma",
        "Laboratório: soma de n valores",
        150,
        {
          brief: "O programa simula a soma dos n primeiros números. Cada volta do laço realiza **uma soma**. Coloque `ops++` no lugar certo para contar as somas, rode as medições e classifique o crescimento.",
          hint: "Dentro do laço: ops++;",
          starter: labStarter("", "    for (int i = 1; i <= n; i++) {\n        // conte aqui cada soma realizada\n    }"),
          ns: [1000, 2000, 4000, 8000, 16000, 32000],
          answer: "O(n)",
        }
      ),
      lab(
        "an-lab-binaria",
        "Laboratório: busca binária",
        175,
        {
          brief: "O programa simula uma busca binária por um valor **maior que todos** os elementos (pior caso) num vetor ordenado de n posições. Conte **uma comparação por passo** do laço e classifique o crescimento.",
          hint: "Dentro do while: ops++; antes de decidir para que lado ir.",
          starter: labStarter(
            "    int ini = 0, fim = n - 1;",
            "    while (ini <= fim) {\n        int meio = ini + (fim - ini) / 2;\n        // conte aqui cada comparação\n        ini = meio + 1;   // o valor procurado é maior que v[meio]\n    }"
          ),
          ns: [1000, 10000, 100000, 1000000, 10000000, 100000000],
          answer: "O(log n)",
        }
      ),
      lab(
        "an-lab-selecao",
        "Laboratório: comparações do selection sort",
        175,
        {
          brief: "O selection sort compara cada posição com todas as seguintes. Conte **uma comparação por volta do laço de dentro** e classifique o crescimento.",
          hint: "No laço de j: ops++;",
          starter: labStarter("", "    for (int i = 0; i < n - 1; i++) {\n        for (int j = i + 1; j < n; j++) {\n            // conte aqui cada comparação\n        }\n    }"),
          ns: [100, 200, 400, 800, 1600, 3200],
          answer: "O(n²)",
        }
      ),
      lab(
        "an-lab-merge",
        "Laboratório: custo do mergesort",
        200,
        {
          brief: "No mergesort, a intercalação de um trecho de tamanho n faz cerca de **n operações**. A função abaixo reproduz só o custo. Some `n` a `ops` na intercalação e classifique o crescimento do total.",
          hint: "No lugar do comentário: ops += n;",
          starter: `#include <stdio.h>

long ops = 0;

void custo_mergesort(int n) {
    if (n < 2) return;
    int m = n / 2;
    custo_mergesort(m);
    custo_mergesort(n - m);
    // conte aqui as n operações da intercalação
}

int main(void) {
    int n;
    scanf("%d", &n);
    custo_mergesort(n);
    printf("%ld\\n", ops);
    return 0;
}
`,
          ns: [1000, 2000, 4000, 8000, 16000, 32000, 64000],
          answer: "O(n log n)",
        }
      ),
      lab(
        "an-lab-matriz",
        "Laboratório: multiplicação de matrizes",
        200,
        {
          brief: "A multiplicação de duas matrizes n×n pelo método simples usa três laços. Conte **uma multiplicação por volta do laço mais interno** e classifique o crescimento.",
          hint: "No laço de k: ops++;",
          starter: labStarter("", "    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) {\n            for (int k = 0; k < n; k++) {\n                // conte aqui cada multiplicação\n            }\n        }\n    }"),
          ns: [10, 20, 40, 80, 160],
          answer: "O(n³)",
        }
      ),
      lab(
        "an-lab-fib",
        "Laboratório: Fibonacci recursivo",
        225,
        {
          brief: "O Fibonacci recursivo ingênuo recalcula os mesmos valores muitas vezes. Conte **cada chamada** da função `fib` e classifique o crescimento do total de chamadas. (Cuidado: use valores de n pequenos.)",
          hint: "No começo de fib: ops++;",
          starter: `#include <stdio.h>

long ops = 0;

long fib(int n) {
    // conte aqui cada chamada
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}

int main(void) {
    int n;
    scanf("%d", &n);
    fib(n);
    printf("%ld\\n", ops);
    return 0;
}
`,
          ns: [10, 14, 18, 22, 26, 30],
          answer: "O(2ⁿ)",
        }
      ),
      quiz("an-q-codigo", "Quiz: classificando trechos de código", [
        choice("`for (i = 0; i < n; i++) for (j = 0; j < n; j++) x++;`", ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(2ⁿ)"], 2, "Dois laços independentes de n voltas."),
        choice("`for (i = 1; i < n; i *= 2) x++;`", ["Θ(log n)", "Θ(n)", "Θ(n²)", "Θ(1)"], 0, "i dobra a cada volta."),
        choice("`for (i = 0; i < n; i++) for (j = 0; j < i; j++) x++;`", ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(n³)"], 2, "A soma 0 + 1 + ... + (n-1) = n(n-1)/2."),
        choice("Um laço `for` de n voltas, seguido (depois, não dentro) de outro `for` de n voltas.", ["Θ(n)", "Θ(n²)", "Θ(n log n)", "Θ(2n)"], 0, "Em sequência soma-se: n + n = 2n, que é Θ(n)."),
        choice("`for (i = 0; i < n; i++) for (j = 1; j < n; j *= 2) x++;`", ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(log n)"], 1, "n voltas, cada uma com um laço de log n voltas."),
      ]),
    ]),
    mod("an-recorrencias", "Recorrências", [
      lesson(
        "an-l-recorrencias",
        "Recorrências",
        `
Quando o algoritmo é recursivo, o custo é descrito por uma **recorrência**: o custo de n em função do custo de entradas menores.

## Exemplo 1: um passo a menos
\`\`\`c
int soma(int n) { return n == 0 ? 0 : n + soma(n - 1); }
\`\`\`
\`T(n) = T(n-1) + 1\`, com \`T(0) = 1\`. Expandindo (**substituição**):

\`\`\`
T(n) = T(n-1) + 1 = T(n-2) + 2 = ... = T(0) + n = n + 1   →  Θ(n)
\`\`\`

## Exemplo 2: dividir ao meio duas vezes (mergesort)
\`T(n) = 2T(n/2) + n\`: duas chamadas de metade do tamanho, mais n de trabalho para intercalar.

## Árvore de recursão
Desenhe os níveis da recursão e some o trabalho de cada um:

| Nível | Subproblemas | Tamanho de cada | Trabalho do nível |
|---|---|---|---|
| 0 | 1 | n | n |
| 1 | 2 | n/2 | n |
| 2 | 4 | n/4 | n |
| ... | ... | ... | n |
| log n | n | 1 | n |

São log n níveis com n de trabalho cada: **Θ(n log n)**.

## Outros padrões
- \`T(n) = T(n/2) + 1\` (busca binária): um passo por nível, log n níveis → **Θ(log n)**.
- \`T(n) = T(n-1) + n\`: soma 1 + 2 + … + n → **Θ(n²)**.
- \`T(n) = 2T(n-1) + 1\`: o trabalho dobra a cada nível → **Θ(2ⁿ)**.
`
      ),
      lesson(
        "an-l-mestre",
        "Teorema mestre",
        `
Para recorrências do tipo

\`\`\`
T(n) = a · T(n/b) + f(n)         (a ≥ 1, b > 1)
\`\`\`
compare \`f(n)\` com \`n^(log_b a)\`, que é o tamanho do "trabalho das folhas":

| Caso | Condição | Resultado |
|---|---|---|
| 1 | f(n) cresce **menos** que n^(log_b a) | Θ(n^(log_b a)) |
| 2 | f(n) cresce **igual** a n^(log_b a) | Θ(n^(log_b a) · log n) |
| 3 | f(n) cresce **mais** que n^(log_b a) | Θ(f(n)) |

(No caso 3 exige-se uma condição de regularidade, que vale para os exemplos usuais.)

## Exemplos
- **Mergesort**: \`T(n) = 2T(n/2) + n\`. a=2, b=2, log_b a = 1, e f(n) = n cresce igual a n¹ → caso 2: **Θ(n log n)**.
- **Busca binária**: \`T(n) = T(n/2) + 1\`. a=1, b=2, n⁰ = 1, f(n) = 1 igual → caso 2: **Θ(log n)**.
- \`T(n) = 4T(n/2) + n\`: log₂ 4 = 2, f(n) = n cresce menos que n² → caso 1: **Θ(n²)**.
- \`T(n) = 3T(n/2) + n²\`: log₂ 3 ≈ 1,58 e f(n) = n² cresce mais → caso 3: **Θ(n²)**.

## Limitações
O teorema mestre só vale para divisões **proporcionais** (n/b). Para \`T(n) = T(n-1) + n\`, use substituição.
`
      ),
      quiz("an-q-mestre", "Quiz: resolvendo recorrências", [
        choice("`T(n) = 2T(n/2) + n`", ["Θ(log n)", "Θ(n)", "Θ(n log n)", "Θ(n²)"], 2, "Caso 2 do teorema mestre (é a recorrência do mergesort)."),
        choice("`T(n) = T(n/2) + 1`", ["Θ(log n)", "Θ(n)", "Θ(n log n)", "Θ(n²)"], 0, "Caso 2 com a = 1: busca binária."),
        choice("`T(n) = 4T(n/2) + n`", ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(n³)"], 2, "log₂ 4 = 2 e f(n) = n cresce menos que n²: caso 1."),
        choice("`T(n) = T(n-1) + n`", ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(2ⁿ)"], 2, "Não cabe no teorema mestre. Por substituição: n + (n-1) + ... + 1 = n(n+1)/2."),
        choice("`T(n) = 3T(n/2) + n²`", ["Θ(n^1,58)", "Θ(n²)", "Θ(n² log n)", "Θ(n³)"], 1, "log₂ 3 ≈ 1,58 < 2, então f(n) = n² domina: caso 3."),
      ]),
      prog(
        "an-chamadas",
        "Contando chamadas recursivas",
        175,
        "Considere a função:\n\nvoid f(int n) {\n    if (n <= 1) return;\n    f(n / 2);\n    f(n - n / 2);\n}\n\nLeia N, chame `f(N)` e imprima **quantas chamadas** de `f` ocorreram no total (incluindo a primeira). Use uma variável global como contador.",
        "Some 1 ao contador no começo da função, antes do teste do caso base.",
        stub("reproduza f com um contador global", "\nlong chamadas = 0;\n"),
        [["1\n", "1"], ["2\n", "3"], ["3\n", "5"], ["8\n", "15"], ["17\n", "33"], ["1000\n", "1999"]]
      ),
    ]),
    mod("an-tecnicas", "Técnicas de projeto", [
      lesson(
        "an-l-memo",
        "Memoização e programação dinâmica",
        `
O Fibonacci recursivo ingênuo é elegante, mas **recalcula os mesmos valores** muitas vezes:

\`\`\`c
long fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
\`\`\`
\`fib(5)\` chama \`fib(3)\` duas vezes, \`fib(2)\` três vezes, … O número de chamadas cresce como **2ⁿ**: \`fib(50)\` leva minutos, e \`fib(90)\`, séculos.

## Memoização
Guarde cada resultado ao calcular e **reaproveite**:

\`\`\`c
long memo[100];                    // 0 = ainda não calculado
long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    return memo[n] = fib(n - 1) + fib(n - 2);
}
\`\`\`
Agora cada valor de 0 a n é calculado **uma vez**: custo **Θ(n)**.

## Programação dinâmica (de baixo para cima)
Em vez de recursão, preencha uma tabela do menor problema para o maior:

\`\`\`c
long f[100] = {0, 1};
for (int i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2];
\`\`\`
Dá para guardar só os dois últimos valores e gastar memória constante.

## Quando usar
A programação dinâmica serve quando o problema tem:
1. **Subestrutura ótima**: a solução do todo se monta com as soluções das partes.
2. **Subproblemas sobrepostos**: as mesmas partes aparecem repetidas.

Se as partes **não** se repetem (como no mergesort), a divisão e conquista comum basta.
`
      ),
      prog(
        "an-fib-memo",
        "Fibonacci rápido",
        225,
        "Leia N (de 1 a 90) e imprima o N-ésimo número de Fibonacci, com fib(1) = fib(2) = 1. A versão recursiva ingênua não termina no tempo para N grande: use memoização ou um laço.",
        "Um laço guardando os dois últimos valores resolve em n passos. Use long long.",
        stub("leia N e imprima fib(N)"),
        [["10\n", "55"], ["1\n", "1"], { input: "50\n", expected: "12586269025", ms: 2000 }, { input: "90\n", expected: "2880067194370816120", ms: 2000 }],
        { perf: true }
      ),
      lesson(
        "an-l-limite",
        "Limite inferior para ordenação",
        `
Os melhores métodos de ordenação que você viu (mergesort, heapsort) custam **n log n**. Existe um método mais rápido? Para algoritmos que ordenam **comparando elementos**, a resposta é **não**.

## O argumento
Imagine o algoritmo como uma sequência de perguntas "a < b?". Cada resposta separa as possibilidades. Para n elementos distintos, existem **n! ordenações possíveis** (permutações), e o algoritmo precisa distinguir todas elas.

Com k perguntas de sim ou não, é possível distinguir no máximo **2ᵏ** casos. Então é preciso:

\`\`\`
2^k ≥ n!      →      k ≥ log₂(n!)
\`\`\`
E \`log₂(n!)\` é da ordem de **n log n**. Logo, no pior caso, qualquer ordenação por comparação faz **Ω(n log n)** comparações.

## Conclusões
- O mergesort e o heapsort são **ótimos** nessa classe: não dá para melhorar além de constantes.
- O **counting sort** parece "furar" o limite, mas ele não compara elementos: usa os valores como índices, e por isso exige que as chaves estejam num intervalo pequeno.
- Esse tipo de argumento, que prova que **nenhum** algoritmo faz melhor, é uma das maiores contribuições da análise de algoritmos.
`
      ),
      prog(
        "an-kadane",
        "Subvetor de soma máxima",
        250,
        "Dada uma sequência de N inteiros (até 200 mil, positivos ou negativos), encontre a maior soma possível de um trecho **contíguo e não vazio**. Testar todos os trechos é lento demais; há solução em uma única passada.",
        "Percorra guardando a melhor soma terminando na posição atual: atual = max(v[i], atual + v[i]). Guarde o maior valor visto.",
        stub("leia os números e ache a maior soma contígua"),
        [
          ["9\n-2 1 -3 4 -1 2 1 -5 4\n", "6"],
          ["3\n-5 -2 -9\n", "-2"],
          ["1\n5\n", "5"],
          ["5\n1 2 3 4 5\n", "15"],
          { input: () => kadaneData().input, expected: () => kadaneData().expected, ms: 3000 },
        ],
        { perf: true }
      ),
      lesson(
        "an-l-amortizada",
        "Análise amortizada",
        `
Algumas operações são **baratas quase sempre** e **caras raramente**. A **análise amortizada** calcula o custo **médio por operação** num longo trecho de operações, sem usar probabilidade.

## Exemplo: vetor dinâmico
Um vetor que dobra de capacidade quando enche:

\`\`\`c
void push(Vetor *v, int x) {
    if (v->n == v->cap) {                 // cheio: copiar para um vetor maior
        v->cap *= 2;
        v->dados = realloc(v->dados, v->cap * sizeof(int));
    }
    v->dados[v->n++] = x;
}
\`\`\`
Quase todo \`push\` custa 1. Quando enche, a cópia custa o tamanho atual (n). Para n inserções, as cópias somam:

\`\`\`
1 + 2 + 4 + 8 + ... + n/2  <  n
\`\`\`
Total de trabalho: no máximo **2n**. O custo **amortizado** de cada push é **O(1)**, mesmo que um deles, isolado, custe n.

## Por que dobrar?
Se o vetor crescesse **apenas 1 posição** por vez, cada push copiaria tudo e o custo total seria n². Crescer por um **fator** (2, por exemplo) é o que garante a média constante.

## Método do saldo (intuição)
Imagine que cada push "paga" 3 moedas: 1 para si e 2 guardadas. Quando a cópia chegar, o saldo acumulado paga a cópia inteira. É assim que se prova o 2n.
`
      ),
      prog(
        "an-vetor-dinamico",
        "Cópias de um vetor dinâmico",
        175,
        "Um vetor dinâmico começa com capacidade 1 e **dobra** quando enche (copiando todos os elementos). Leia N e simule N inserções, imprimindo o **total de elementos copiados** nas ampliações.\nExemplo: com N=3, a 2ª inserção copia 1 elemento e a 3ª copia 2: total 3.",
        "Quando tamanho == capacidade, some tamanho ao total e dobre a capacidade. Depois insira.",
        stub("simule as inserções e conte as cópias"),
        [["1\n", "0"], ["2\n", "1"], ["3\n", "3"], ["5\n", "7"], ["9\n", "15"], ["1000\n", "1023"]]
      ),
      lesson(
        "an-l-paradigmas",
        "Divisão e conquista, programação dinâmica e algoritmos gulosos",
        `
São três "receitas" para projetar algoritmos eficientes.

## Divisão e conquista
1. **Dividir** o problema em partes menores do mesmo tipo.
2. **Conquistar**: resolver cada parte recursivamente.
3. **Combinar** os resultados.

Exemplos: mergesort, quicksort, busca binária, exponenciação rápida. A análise usa recorrências e o teorema mestre.

### Exponenciação rápida
Calcular \`aᵇ\` multiplicando \`b\` vezes custa **b** passos. Usando \`aᵇ = (a^(b/2))²\`, custa só **log b**:

\`\`\`c
long long pot(long long a, long long b, long long m) {
    if (b == 0) return 1 % m;
    long long h = pot(a, b / 2, m);
    h = h * h % m;
    return b % 2 ? h * a % m : h;
}
\`\`\`
Mesmo para b com 18 dígitos, são apenas uns 60 passos.

## Programação dinâmica
Guarda resultados de subproblemas que **se repetem** (veja a aula de memoização). Exemplos: Fibonacci, mochila, menor caminho, distância entre textos.

## Algoritmos gulosos
A cada passo, escolhem a **melhor opção local**, sem voltar atrás.

**Exemplo: troco com moedas de 1, 5, 10, 25 e 50.** Para 63: pegue 50, depois 10, depois 3 moedas de 1. Resultado: 5 moedas, que é o mínimo.

Cuidado: o guloso nem sempre acerta. Com moedas de 1, 3 e 4, o troco de 6 pelo guloso usa 4 + 1 + 1 (3 moedas), mas o ótimo é 3 + 3 (2 moedas). É preciso **provar** que a escolha local leva ao ótimo global. Prim, Kruskal e Dijkstra são gulosos que funcionam.

## Como escolher
| Se... | Considere |
|---|---|
| Partes independentes | Divisão e conquista |
| Partes que se repetem | Programação dinâmica |
| Escolha local sempre é segura | Guloso |
`
      ),
      prog(
        "an-potencia",
        "Exponenciação modular rápida",
        250,
        "Leia A, B e M e imprima A elevado a B, módulo M (B pode chegar a 10¹⁸). Multiplicar B vezes não termina: use a ideia de elevar ao quadrado e dividir o expoente por 2.\nUse long long (A e M até 10⁹).",
        "Se B é par, A^B = (A^(B/2))². Se é ímpar, multiplique mais uma vez por A. Tire o resto por M a cada multiplicação.",
        stub("leia A B M e calcule (A^B) mod M"),
        [
          ["2 10 1000\n", "24"],
          ["3 200 13\n", "9"],
          ["7 0 5\n", "1"],
          { input: "2 1000000000000000000 1000000007\n", expected: "719476260", ms: 2000 },
          { input: "123456789 987654321987654321 999999937\n", expected: "393010071", ms: 2000 },
        ],
        { perf: true }
      ),
      lesson(
        "an-l-pnp",
        "Classes P e NP",
        `
Até aqui, a pergunta foi "qual a **velocidade** do melhor algoritmo?". Nem todo problema tem uma resposta boa.

## Eficiente = polinomial
Chamamos um algoritmo de **eficiente** quando seu custo é um **polinômio** em n (n, n², n³, ...). Os exponenciais (2ⁿ, n!) viram impraticáveis rapidamente, como mostra a tabela da aula de hierarquia.

## Classe P
Problemas que podem ser **resolvidos** em tempo polinomial. Exemplos: ordenar, achar o menor caminho, buscar um valor.

## Classe NP
Problemas cuja **solução proposta pode ser verificada** em tempo polinomial.

**Exemplo: soma de subconjunto.** Dada uma lista de números e um alvo S, existe um subconjunto que soma S? Achar o subconjunto parece exigir testar até 2ⁿ combinações. Mas se alguém **apresentar** um subconjunto, conferir se ele soma S é rápido.

Todo problema em P também está em NP (se você sabe resolver rápido, sabe conferir rápido).

## A grande pergunta
**P = NP?** Ou seja: todo problema cuja solução se confere rápido também pode ser resolvido rápido? Ninguém sabe. É um dos sete Problemas do Milênio, com prêmio de 1 milhão de dólares.

## NP-completos
São os problemas mais difíceis de NP: se um deles tiver algoritmo polinomial, **todos** os de NP terão. Exemplos famosos: caixeiro-viajante (decisão), mochila, coloração de grafos, satisfatibilidade (SAT).

## O que fazer na prática diante de um problema NP-completo
- Resolver só instâncias **pequenas** de forma exata.
- Usar **aproximações** ou **heurísticas**, que dão boas respostas (nem sempre ótimas) rapidamente.
- Explorar **casos especiais** que são fáceis.
`
      ),
      quiz("an-q-final", "Quiz: revisão final", [
        choice("Qual o limite inferior de comparações para ordenar n elementos por comparação?", ["Ω(n)", "Ω(n log n)", "Ω(n²)", "Ω(log n)"], 1, "Há n! ordenações e cada comparação separa no máximo 2 casos: log₂(n!) ≈ n log n."),
        num("Num vetor dinâmico que dobra a capacidade, o custo amortizado de um push é no máximo cerca de quantas cópias por elemento inserido?", 2, "As cópias somam menos que 2n para n inserções."),
        choice("A programação dinâmica é indicada quando o problema tem subproblemas...", ["Independentes", "Que se repetem (sobrepostos)", "Impossíveis", "De tamanho 1"], 1, "Guardar os resultados evita refazer o mesmo cálculo."),
        choice("Um problema está em NP quando...", ["Não tem solução", "Uma solução proposta pode ser verificada em tempo polinomial", "Só se resolve em tempo exponencial", "É resolvido por um algoritmo guloso"], 1, "Essa é a definição de NP."),
        choice("Um algoritmo guloso...", ["Experimenta todas as possibilidades", "Escolhe a melhor opção local a cada passo, sem voltar atrás", "Divide o problema ao meio", "Sempre dá a solução ótima"], 1, "Nem sempre é ótimo: é preciso provar para cada problema."),
      ]),
    ]),
  ],
};
