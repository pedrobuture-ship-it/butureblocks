import type { Track } from "../types";
import { choice, lesson, mod, num, prog, quiz, stub } from "./h";

const R = String.raw;

/* ───── harnesses ───── */

const LIST_TYPES = `#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *prox;
} No;
`;

/** Esqueleto de teste para listas encadeadas simples: comandos lidos da entrada. */
const listHarness = (cmds: string): string => R`#include <string.h>
static No *h_fim(No *l, int x) {
    No *n = malloc(sizeof(No));
    n->valor = x;
    n->prox = NULL;
    if (!l) return n;
    No *p = l;
    while (p->prox) p = p->prox;
    p->prox = n;
    return l;
}
int main(void) {
    No *l = NULL;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "print")) {
            if (!l) printf("vazia");
            for (No *p = l; p; p = p->prox) printf(p == l ? "%d" : " %d", p->valor);
            printf("\n");
        }${cmds}
    }
    (void)x;
    (void)h_fim;
    while (l) { No *t = l->prox; free(l); l = t; }
    @REPORT@
    return 0;
}
`;
const cmd = (name: string, body: string): string => R` else if (!strcmp(c, "${name}")) { ${body} }`;

const ARR_SORT = (fn: string): string => R`int main(void) {
    int n, v[1000];
    if (scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n; i++) scanf("%d", &v[i]);
    ${fn}(v, n);
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", v[i]);
    printf("\n");
    return 0;
}
`;

const sortTests: [string, string][] = [
  ["5\n5 4 3 2 1\n", "1 2 3 4 5"],
  ["1\n9\n", "9"],
  ["6\n3 -1 4 1 -5 9\n", "-5 -1 1 3 4 9"],
  ["4\n2 2 1 1\n", "1 1 2 2"],
  ["5\n1 2 3 4 5\n", "1 2 3 4 5"],
];

const sortStarter = (fn: string, what: string): string => `#include <stdio.h>

// ${what}
void ${fn}(int *v, int n) {
    // seu código aqui
}
`;

export const ed1: Track = {
  id: "ed1",
  title: "Estrutura de Dados 1",
  blurb: "Listas, pilhas, filas, ordenação e busca.",
  modules: [
    mod("e1-tad", "TAD e listas sequenciais", [
      lesson(
        "e1-l-tad",
        "Tipos abstratos de dados",
        `
Um **tipo abstrato de dados (TAD)** descreve o que uma estrutura **faz**, sem dizer **como** ela é guardada. Quem usa só conhece as operações.

Exemplo, o TAD **Lista**: criar, inserir, remover, buscar, imprimir. Ele pode ser implementado com um vetor ou com nós ligados por ponteiros; o programa que usa a lista não precisa saber qual.

## Como isso aparece em C
- O arquivo \`.h\` declara o tipo e as funções (a interface).
- O arquivo \`.c\` guarda a implementação.

\`\`\`c
// lista.h
typedef struct Lista Lista;
Lista *lista_criar(void);
int    lista_inserir(Lista *l, int x);
void   lista_liberar(Lista *l);
\`\`\`

## Como estudar cada estrutura
Para cada estrutura desta trilha, pergunte:
1. Quais são as operações?
2. Como os dados ficam na memória?
3. Quanto custa cada operação? (Na trilha **Análise de Algoritmos** você aprende a medir isso.)

Nos exercícios, você implementa as funções e um programa de teste já pronto chama cada uma delas com comandos lidos da entrada.
`
      ),
      lesson(
        "e1-l-lista-seq",
        "Lista sequencial",
        `
Na **lista sequencial** os elementos ficam lado a lado num vetor, com um contador de quantos estão em uso.

\`\`\`c
#define MAX 100
typedef struct {
    int v[MAX];
    int n;          // quantos elementos existem
} Lista;
\`\`\`

## Inserir na posição pos
Para abrir espaço, desloque para a direita tudo que está de \`pos\` em diante, **começando pelo último**:

\`\`\`c
for (int i = l->n; i > pos; i--) l->v[i] = l->v[i - 1];
l->v[pos] = x;
l->n++;
\`\`\`

## Remover da posição pos
Desloque para a esquerda, começando por \`pos + 1\`:

\`\`\`c
for (int i = pos; i < l->n - 1; i++) l->v[i] = l->v[i + 1];
l->n--;
\`\`\`

## Validar sempre
Antes de mexer, confira se a posição é válida (de 0 a \`n\` para inserir, de 0 a \`n-1\` para remover) e se há espaço.

## Prós e contras
- Acesso por índice é imediato.
- Inserir ou remover no início desloca muitos elementos.
- O tamanho máximo é fixo.
`
      ),
      prog(
        "e1-lista-seq",
        "Inserir e remover numa lista sequencial",
        150,
        "Implemente `inserir_pos` e `remover_pos` para a lista sequencial. As duas devolvem 1 em caso de sucesso e 0 se a posição for inválida (ou se a lista estiver cheia, na inserção).\nO teste lê comandos: `ins pos x`, `rem pos` e `print`.",
        "Ao inserir, desloque a partir do último elemento. Ao remover, desloque a partir de pos + 1.",
        `#include <stdio.h>
#define MAX 100

typedef struct {
    int v[MAX];
    int n;
} Lista;

// Insere x na posição pos (0 a n), deslocando os seguintes.
// Devolve 1 se inseriu, 0 se pos for inválida ou a lista estiver cheia.
int inserir_pos(Lista *l, int pos, int x) {
    return 0;
}

// Remove o elemento da posição pos (0 a n-1), deslocando os seguintes.
// Devolve 1 se removeu, 0 se pos for inválida.
int remover_pos(Lista *l, int pos) {
    return 0;
}
`,
        [
          ["ins 0 5\nins 1 7\nins 1 6\nprint\n", "OK\nOK\nOK\n[5 6 7]"],
          ["ins 0 1\nrem 0\nprint\nrem 0\n", "OK\nOK\n[]\nERRO"],
          ["ins 3 9\nprint\n", "ERRO\n[]"],
          ["ins 0 1\nins 0 2\nins 0 3\nrem 1\nprint\n", "OK\nOK\nOK\nOK\n[3 1]"],
          { input: () => "ins 0 1\n".repeat(101), expected: () => "OK\n".repeat(100) + "ERRO" },
        ],
        {
          harness: R`#include <string.h>
int main(void) {
    Lista l;
    l.n = 0;
    char c[8];
    int a, b;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "ins")) {
            scanf("%d %d", &a, &b);
            puts(inserir_pos(&l, a, b) ? "OK" : "ERRO");
        } else if (!strcmp(c, "rem")) {
            scanf("%d", &a);
            puts(remover_pos(&l, a) ? "OK" : "ERRO");
        } else if (!strcmp(c, "print")) {
            printf("[");
            for (int i = 0; i < l.n; i++) printf(i ? " %d" : "%d", l.v[i]);
            puts("]");
        }
    }
    return 0;
}
`,
        }
      ),
      prog(
        "e1-lista-ordenada",
        "Inserção ordenada e busca",
        150,
        "Mantenha a lista sempre em ordem crescente. Implemente `inserir_ordenado` (coloca x na posição certa) e `buscar` (devolve o índice de x ou -1).\nComandos do teste: `ins x`, `find x`, `print`.",
        "Procure a primeira posição cujo valor é maior que x, abra espaço ali e insira.",
        `#include <stdio.h>
#define MAX 100

typedef struct {
    int v[MAX];
    int n;
} Lista;

// Insere x mantendo a ordem crescente. Se a lista estiver cheia, não faz nada.
void inserir_ordenado(Lista *l, int x) {
    // seu código aqui
}

// Devolve o índice de x, ou -1 se não existir.
int buscar(const Lista *l, int x) {
    return -1;
}
`,
        [
          ["ins 5\nins 1\nins 3\nprint\n", "[1 3 5]"],
          ["ins 4\nins 4\nins 2\nprint\n", "[2 4 4]"],
          ["ins 10\nins 20\nfind 20\nfind 15\nfind 10\n", "1\n-1\n0"],
          ["find 1\nprint\n", "-1\n[]"],
        ],
        {
          harness: R`#include <string.h>
int main(void) {
    Lista l;
    l.n = 0;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "ins")) {
            scanf("%d", &x);
            inserir_ordenado(&l, x);
        } else if (!strcmp(c, "find")) {
            scanf("%d", &x);
            printf("%d\n", buscar(&l, x));
        } else if (!strcmp(c, "print")) {
            printf("[");
            for (int i = 0; i < l.n; i++) printf(i ? " %d" : "%d", l.v[i]);
            puts("]");
        }
    }
    return 0;
}
`,
        }
      ),
    ]),
    mod("e1-encadeadas", "Listas encadeadas", [
      lesson(
        "e1-l-encadeada",
        "Lista encadeada simples",
        `
Numa **lista encadeada** cada elemento é um **nó** alocado separadamente, que guarda o valor e o endereço do próximo nó. A lista é identificada pelo endereço do primeiro nó (a **cabeça**).

\`\`\`c
typedef struct No {
    int valor;
    struct No *prox;      // NULL no último nó
} No;
\`\`\`

## Inserir no início
\`\`\`c
No *inserir_inicio(No *lista, int x) {
    No *n = malloc(sizeof(No));
    n->valor = x;
    n->prox = lista;      // o novo nó aponta para a antiga cabeça
    return n;             // e passa a ser a nova cabeça
}
\`\`\`
Uso: \`lista = inserir_inicio(lista, 5);\`. A função **devolve** a nova cabeça porque a variável do chamador é uma cópia.

## Percorrer
\`\`\`c
for (No *p = lista; p != NULL; p = p->prox) printf("%d ", p->valor);
\`\`\`

## Remover
Guarde o nó anterior para religar a lista, e só então libere:
\`\`\`c
anterior->prox = atual->prox;
free(atual);
\`\`\`
Remover a cabeça é um caso especial: a nova cabeça é \`atual->prox\`.

## Cuidados
- Todo \`malloc\` precisa de um \`free\`. Os testes acusam nós que ficaram sem liberar.
- Percorrer até a posição k custa k passos: não há acesso direto por índice.
- Desenhe os nós e setas no papel (ou veja o **Mapa de memória** no depurador) antes de mexer nos ponteiros.
`
      ),
      prog(
        "e1-enc-inicio",
        "Inserir no início",
        125,
        "Implemente `inserir_inicio`, que cria um nó com o valor e o coloca como primeiro da lista. O teste usa os comandos `ini x` e `print`.",
        "O novo nó aponta para a cabeça atual; devolva o novo nó.",
        `${LIST_TYPES}
// Insere x no início da lista e devolve a nova cabeça.
No *inserir_inicio(No *lista, int x) {
    return lista;
}
`,
        [["ini 1\nini 2\nini 3\nprint\n", "3 2 1"], ["print\n", "vazia"], ["ini 7\nprint\n", "7"]],
        { leaks: true, harness: listHarness(cmd("ini", R`scanf("%d", &x); l = inserir_inicio(l, x);`)) }
      ),
      prog(
        "e1-enc-fim",
        "Inserir no fim",
        125,
        "Implemente `inserir_fim`, que acrescenta um nó ao final da lista. Atenção ao caso da lista vazia. Comandos: `fim x` e `print`.",
        "Se a lista é vazia, o novo nó é a cabeça. Senão, ande até o último nó (prox == NULL).",
        `${LIST_TYPES}
// Insere x no final da lista e devolve a cabeça.
No *inserir_fim(No *lista, int x) {
    return lista;
}
`,
        [["fim 1\nfim 2\nfim 3\nprint\n", "1 2 3"], ["fim 9\nprint\n", "9"], ["fim 5\nfim 5\nprint\n", "5 5"]],
        { leaks: true, harness: listHarness(cmd("fim", R`scanf("%d", &x); l = inserir_fim(l, x);`)) }
      ),
      prog(
        "e1-enc-remover",
        "Remover um valor",
        175,
        "Implemente `remover`, que apaga da lista a primeira ocorrência de x (liberando o nó) e devolve a cabeça. Se x não existir, a lista fica igual. Comandos: `fim x`, `rem x` e `print`.",
        "Guarde o nó anterior. Se o nó a remover é a cabeça, devolva cabeca->prox.",
        `${LIST_TYPES}
// Remove a primeira ocorrência de x e devolve a cabeça.
No *remover(No *lista, int x) {
    return lista;
}
`,
        [
          ["fim 1\nfim 2\nfim 3\nrem 2\nprint\n", "1 3"],
          ["fim 1\nfim 2\nrem 1\nprint\n", "2"],
          ["fim 1\nfim 2\nrem 2\nprint\n", "1"],
          ["fim 4\nrem 4\nprint\n", "vazia"],
          ["fim 1\nrem 9\nprint\n", "1"],
          ["fim 5\nfim 5\nrem 5\nprint\n", "5"],
        ],
        { leaks: true, harness: listHarness(cmd("fim", R`scanf("%d", &x); l = h_fim(l, x);`) + cmd("rem", R`scanf("%d", &x); l = remover(l, x);`)) }
      ),
      prog(
        "e1-enc-inverter",
        "Inverter a lista",
        200,
        "Implemente `inverter`, que reverte a ordem dos nós **sem criar nós novos**, apenas religando os ponteiros. Comandos: `fim x`, `inv` e `print`.",
        "Use três ponteiros: anterior, atual e proximo. Em cada passo, atual->prox = anterior.",
        `${LIST_TYPES}
// Inverte a lista religando os nós e devolve a nova cabeça.
No *inverter(No *lista) {
    return lista;
}
`,
        [["fim 1\nfim 2\nfim 3\ninv\nprint\n", "3 2 1"], ["inv\nprint\n", "vazia"], ["fim 8\ninv\nprint\n", "8"], ["fim 1\nfim 2\ninv\ninv\nprint\n", "1 2"]],
        { leaks: true, harness: listHarness(cmd("fim", R`scanf("%d", &x); l = h_fim(l, x);`) + cmd("inv", R`l = inverter(l);`)) }
      ),
      lesson(
        "e1-l-dupla",
        "Lista duplamente encadeada e circular",
        `
## Duplamente encadeada
Cada nó guarda também o endereço do **anterior**:

\`\`\`c
typedef struct NoD {
    int valor;
    struct NoD *ant, *prox;
} NoD;
\`\`\`

Com isso é possível percorrer nos dois sentidos e remover um nó sem precisar de um ponteiro auxiliar para o anterior. O preço é um ponteiro a mais por nó e mais ligações a manter. Ao inserir, **atualize os dois lados**:

\`\`\`c
novo->ant = ultimo;
ultimo->prox = novo;
\`\`\`

## Circular
Numa lista **circular** o último nó aponta de volta para o primeiro. O fim da volta é detectado comparando com o ponto de partida, e não com \`NULL\`:

\`\`\`c
No *p = inicio;
do {
    printf("%d ", p->valor);
    p = p->prox;
} while (p != inicio);
\`\`\`

Listas circulares são úteis quando há um ciclo natural, como revezamento de jogadores. Você usará essa ideia no problema de Josephus.
`
      ),
      prog(
        "e1-dupla",
        "Inserir no fim de uma lista dupla",
        175,
        "Implemente `inserir_fim_d` para uma lista duplamente encadeada. Os nós precisam ter `ant` e `prox` corretos: o teste imprime a lista de frente para trás (`print`) e de trás para frente (`rprint`).",
        "O novo nó recebe ant = último e o último recebe prox = novo. Cuidado com a lista vazia.",
        `#include <stdio.h>
#include <stdlib.h>

typedef struct NoD {
    int valor;
    struct NoD *ant;
    struct NoD *prox;
} NoD;

// Insere x no final e devolve a cabeça.
NoD *inserir_fim_d(NoD *lista, int x) {
    return lista;
}
`,
        [
          ["fim 1\nfim 2\nfim 3\nprint\nrprint\n", "1 2 3\n3 2 1"],
          ["fim 5\nprint\nrprint\n", "5\n5"],
          ["print\nrprint\n", "vazia\nvazia"],
        ],
        {
          leaks: true,
          harness: R`#include <string.h>
int main(void) {
    NoD *l = NULL;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "fim")) {
            scanf("%d", &x);
            l = inserir_fim_d(l, x);
        } else if (!strcmp(c, "print")) {
            if (!l) printf("vazia");
            for (NoD *p = l; p; p = p->prox) printf(p == l ? "%d" : " %d", p->valor);
            printf("\n");
        } else if (!strcmp(c, "rprint")) {
            NoD *u = l;
            while (u && u->prox) u = u->prox;
            if (!u) printf("vazia");
            for (NoD *p = u; p; p = p->ant) printf(p == u ? "%d" : " %d", p->valor);
            printf("\n");
        }
    }
    while (l) { NoD *t = l->prox; free(l); l = t; }
    @REPORT@
    return 0;
}
`,
        }
      ),
      quiz("e1-q-listas", "Quiz: listas", [
        choice("Qual a vantagem da lista encadeada sobre o vetor ao inserir no início?", ["Acesso por índice mais rápido", "Não precisa deslocar os elementos existentes", "Gasta menos memória por elemento", "Não precisa de ponteiros"], 1, "Basta criar o nó e ajustar a cabeça; nada é deslocado."),
        num("Uma lista sequencial tem 5 elementos. Inserir na posição 0 desloca quantos elementos?", 5, "Todos os 5 passam uma posição para a direita."),
        choice("O que acontece se você remover um nó da lista mas esquecer o `free`?", ["O programa não compila", "A lista corrompe", "Vazamento de memória", "Nada, o sistema libera na hora"], 2, "O nó sai da lista mas continua ocupando memória."),
        choice("O que cada nó de uma lista duplamente encadeada guarda além do valor?", ["Só o próximo", "O anterior e o próximo", "O tamanho da lista", "O índice"], 1, "Os campos `ant` e `prox`."),
        choice("Para chegar ao k-ésimo nó de uma lista encadeada é preciso...", ["Acessar direto pelo índice", "Percorrer k nós a partir da cabeça", "Ordenar a lista", "Usar um vetor auxiliar"], 1, "Não há acesso direto: o custo cresce com k."),
      ]),
    ]),
    mod("e1-pilhas", "Pilhas", [
      lesson(
        "e1-l-pilha",
        "Pilha (LIFO)",
        `
Uma **pilha** guarda elementos de modo que o **último a entrar é o primeiro a sair** (*LIFO*), como uma pilha de pratos. As operações ficam todas numa ponta, o **topo**:

- \`push(x)\`: empilha
- \`pop()\`: desempilha e devolve o topo
- \`topo()\`: consulta sem remover
- \`vazia()\`: testa se não há nada

## Com vetor
\`\`\`c
typedef struct { int v[MAX]; int topo; } Pilha;   // topo = quantidade

push: p->v[p->topo++] = x;
pop:  x = p->v[--p->topo];
\`\`\`
Teste **cheia** antes de empilhar e **vazia** antes de desempilhar.

## Com lista encadeada
Empilhar é inserir no início; desempilhar é remover o início. Não há limite de tamanho (só a memória).

## Onde pilhas aparecem
- A **pilha de chamadas** das funções (por isso a recursão infinita estoura a pilha).
- Desfazer (Ctrl+Z).
- Conferir parênteses e avaliar expressões.
`
      ),
      prog(
        "e1-pilha-vet",
        "Pilha com vetor",
        150,
        "Implemente `push` e `pop` para a pilha em vetor (capacidade 5). `push` devolve 0 se estiver cheia; `pop` devolve 0 se estiver vazia, e guarda o valor em `*x`.\nComandos: `push x` (imprime OK ou CHEIA) e `pop` (imprime o valor ou VAZIA).",
        "O campo topo conta os elementos: push escreve em v[topo++], pop lê v[--topo].",
        `#include <stdio.h>
#define MAX 5

typedef struct {
    int v[MAX];
    int topo;      // quantidade de elementos
} Pilha;

int push(Pilha *p, int x) {
    return 0;
}

int pop(Pilha *p, int *x) {
    return 0;
}
`,
        [
          ["push 1\npush 2\npush 3\npop\npop\npop\npop\n", "OK\nOK\nOK\n3\n2\n1\nVAZIA"],
          ["push 1\npush 2\npush 3\npush 4\npush 5\npush 6\n", "OK\nOK\nOK\nOK\nOK\nCHEIA"],
          ["pop\n", "VAZIA"],
          ["push 7\npop\npush 8\npop\n", "OK\n7\nOK\n8"],
        ],
        {
          harness: R`#include <string.h>
int main(void) {
    Pilha p;
    p.topo = 0;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "push")) {
            scanf("%d", &x);
            puts(push(&p, x) ? "OK" : "CHEIA");
        } else if (!strcmp(c, "pop")) {
            if (pop(&p, &x)) printf("%d\n", x);
            else puts("VAZIA");
        }
    }
    return 0;
}
`,
        }
      ),
      prog(
        "e1-pilha-enc",
        "Pilha encadeada",
        175,
        "Implemente a pilha com nós alocados. `push` recebe o endereço da cabeça (`No **topo`) para poder alterá-la; `pop` devolve 0 se vazia e libera o nó removido. Comandos: `push x` e `pop` (imprime o valor ou VAZIA).",
        "push é inserir no início; pop é remover o início e dar free.",
        `#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *prox;
} No;

void push(No **topo, int x) {
    // seu código aqui
}

int pop(No **topo, int *x) {
    return 0;
}
`,
        [
          ["push 1\npush 2\npush 3\npop\npop\npop\npop\n", "3\n2\n1\nVAZIA"],
          ["pop\n", "VAZIA"],
          ["push 4\npush 5\npop\n", "5"],
        ],
        {
          leaks: true,
          harness: R`#include <string.h>
int main(void) {
    No *t = NULL;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "push")) {
            scanf("%d", &x);
            push(&t, x);
        } else if (!strcmp(c, "pop")) {
            if (pop(&t, &x)) printf("%d\n", x);
            else puts("VAZIA");
        }
    }
    while (t) { No *n = t->prox; free(t); t = n; }
    @REPORT@
    return 0;
}
`,
        }
      ),
      prog(
        "e1-parenteses",
        "Parênteses balanceados",
        175,
        "Um editor precisa conferir se (), [] e {} estão balanceados. Leia uma sequência sem espaços e imprima BALANCEADO ou DESBALANCEADO. Cada fechamento deve corresponder ao último abertura ainda aberto.",
        "Empilhe cada abertura. Ao ver um fechamento, o topo deve ser o par correspondente. No fim, a pilha deve estar vazia.",
        stub("leia a sequência e confira com uma pilha"),
        [["([]{})\n", "BALANCEADO"], ["([)]\n", "DESBALANCEADO"], ["((\n", "DESBALANCEADO"], ["{[()]}\n", "BALANCEADO"], [")(\n", "DESBALANCEADO"], ["()()\n", "BALANCEADO"]]
      ),
      prog(
        "e1-posfixa",
        "Expressão pós-fixa",
        200,
        "Na notação pós-fixa o operador vem depois dos operandos: `3 4 + 2 *` equivale a (3+4)*2. Leia N e depois N símbolos (números inteiros ou + - * /) e imprima o resultado, usando uma pilha. A divisão é inteira.",
        "Número: empilhe. Operador: desempilhe b e depois a, calcule a op b e empilhe o resultado. Um token como -3 é número (tem mais de um caractere).",
        stub("avalie a expressão com uma pilha", "#include <stdlib.h>\n#include <string.h>\n"),
        [["5\n3 4 + 2 *\n", "14"], ["3\n2 3 *\n", "6"], ["9\n5 1 2 + 4 * + 3 -\n", "14"], ["1\n42\n", "42"], ["3\n8 2 /\n", "4"], ["3\n3 10 -\n", "-7"]]
      ),
    ]),
    mod("e1-filas", "Filas", [
      lesson(
        "e1-l-fila",
        "Fila e deque",
        `
Uma **fila** guarda elementos de modo que o **primeiro a entrar é o primeiro a sair** (*FIFO*), como uma fila de atendimento.

- \`enqueue(x)\`: entra no **fim**
- \`dequeue()\`: sai do **início**

## Fila circular com vetor
Se o início apenas avançasse pelo vetor, o espaço liberado seria desperdiçado. Na fila **circular** os índices dão a volta usando o resto da divisão:

\`\`\`c
typedef struct { int v[MAX]; int ini; int n; } Fila;

enqueue: f->v[(f->ini + f->n) % MAX] = x;  f->n++;
dequeue: x = f->v[f->ini];  f->ini = (f->ini + 1) % MAX;  f->n--;
\`\`\`
Cheia: \`n == MAX\`. Vazia: \`n == 0\`.

## Com lista encadeada
Guarde ponteiros para o **primeiro** e o **último** nó. Enfileirar liga um nó depois do último; desenfileirar remove o primeiro. Ambas custam o mesmo, sem percorrer a lista. Quando a fila esvazia, lembre-se de zerar também o ponteiro do fim.

## Deque
Um **deque** permite inserir e remover nas duas pontas. Uma lista duplamente encadeada o implementa naturalmente.

## Usos
Filas de impressão, atendimento por ordem de chegada, e a busca em largura em grafos (trilha **Estrutura de Dados 2**).
`
      ),
      prog(
        "e1-fila-circ",
        "Fila circular",
        175,
        "Implemente `enqueue` e `dequeue` para uma fila circular com capacidade 5. `enqueue` devolve 0 se cheia; `dequeue` devolve 0 se vazia. Comandos: `enq x` (OK ou CHEIA) e `deq` (o valor ou VAZIA).",
        "A posição de inserção é (ini + n) % MAX. Ao remover, avance ini também com % MAX.",
        `#include <stdio.h>
#define MAX 5

typedef struct {
    int v[MAX];
    int ini;      // índice do primeiro
    int n;        // quantidade
} Fila;

int enqueue(Fila *f, int x) {
    return 0;
}

int dequeue(Fila *f, int *x) {
    return 0;
}
`,
        [
          ["enq 1\nenq 2\nenq 3\ndeq\ndeq\ndeq\ndeq\n", "OK\nOK\nOK\n1\n2\n3\nVAZIA"],
          ["enq 1\nenq 2\nenq 3\nenq 4\nenq 5\nenq 6\n", "OK\nOK\nOK\nOK\nOK\nCHEIA"],
          ["enq 1\nenq 2\nenq 3\nenq 4\nenq 5\ndeq\ndeq\nenq 6\nenq 7\nenq 8\ndeq\ndeq\ndeq\ndeq\ndeq\ndeq\n", "OK\nOK\nOK\nOK\nOK\n1\n2\nOK\nOK\nCHEIA\n3\n4\n5\n6\n7\nVAZIA"],
        ],
        {
          harness: R`#include <string.h>
int main(void) {
    Fila f;
    f.ini = 0;
    f.n = 0;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "enq")) {
            scanf("%d", &x);
            puts(enqueue(&f, x) ? "OK" : "CHEIA");
        } else if (!strcmp(c, "deq")) {
            if (dequeue(&f, &x)) printf("%d\n", x);
            else puts("VAZIA");
        }
    }
    return 0;
}
`,
        }
      ),
      prog(
        "e1-fila-enc",
        "Fila encadeada",
        200,
        "Implemente a fila com nós alocados, guardando o primeiro e o último. `enqueue` cria o nó; `dequeue` devolve 0 se vazia, senão guarda o valor em `*x` e libera o nó. Comandos: `enq x` e `deq`.",
        "Se a fila ficar vazia depois de remover, faça também f->fim = NULL.",
        `#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *prox;
} No;

typedef struct {
    No *ini;
    No *fim;
} Fila;

void enqueue(Fila *f, int x) {
    // seu código aqui
}

int dequeue(Fila *f, int *x) {
    return 0;
}
`,
        [
          ["enq 1\nenq 2\nenq 3\ndeq\ndeq\ndeq\ndeq\n", "1\n2\n3\nVAZIA"],
          ["deq\n", "VAZIA"],
          ["enq 1\ndeq\nenq 2\ndeq\ndeq\n", "1\n2\nVAZIA"],
          ["enq 4\nenq 5\ndeq\n", "4"],
        ],
        {
          leaks: true,
          harness: R`#include <string.h>
int main(void) {
    Fila f = {NULL, NULL};
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "enq")) {
            scanf("%d", &x);
            enqueue(&f, x);
        } else if (!strcmp(c, "deq")) {
            if (dequeue(&f, &x)) printf("%d\n", x);
            else puts("VAZIA");
        }
    }
    while (f.ini) { No *n = f.ini->prox; free(f.ini); f.ini = n; }
    @REPORT@
    return 0;
}
`,
        }
      ),
      prog(
        "e1-josephus",
        "Problema de Josephus",
        200,
        "N pessoas formam um círculo, numeradas de 1 a N. Contando a partir da pessoa 1, a K-ésima é eliminada, e a contagem recomeça na pessoa seguinte, até restar uma. Leia N e K e imprima o número do sobrevivente.\nExemplo: N=7, K=3 elimina 3, 6, 2, 7, 5, 1 e sobra o 4.",
        "Simule com uma fila: tire K-1 pessoas do início e coloque no fim; a K-ésima sai de vez.",
        stub("leia N e K e simule com uma fila"),
        [["7 3\n", "4"], ["5 2\n", "3"], ["1 5\n", "1"], ["10 1\n", "10"], ["6 4\n", "5"], ["41 3\n", "31"]]
      ),
      quiz("e1-q-pilhas-filas", "Quiz: pilhas e filas", [
        choice("Qual estrutura segue a regra LIFO (último a entrar, primeiro a sair)?", ["Fila", "Pilha", "Lista ordenada", "Vetor"], 1, "É a regra da pilha."),
        num("Pilha vazia: push 1, push 2, push 3, pop. Qual valor está no topo agora?", 2, "O pop removeu o 3; o topo é o 2."),
        choice("Qual estrutura é a mais adequada para implementar o desfazer (Ctrl+Z)?", ["Fila", "Pilha", "Árvore", "Grafo"], 1, "A última ação feita é a primeira a ser desfeita."),
        num("Fila circular de capacidade 5 com ini = 3 e n = 2. Em que índice do vetor entra o próximo elemento?", 0, "(ini + n) % 5 = (3 + 2) % 5 = 0."),
        choice("Numa fila, `dequeue` remove...", ["O elemento mais recente", "O elemento mais antigo", "O maior elemento", "Um elemento qualquer"], 1, "FIFO: sai quem entrou primeiro."),
      ]),
    ]),
    mod("e1-ordenacao", "Ordenação e busca", [
      lesson(
        "e1-l-ordenacao",
        "Ordenação elementar",
        `
Ordenar é colocar os elementos em ordem. Os três métodos elementares usam dois laços aninhados.

## Bubble sort
Compara vizinhos e troca os que estão fora de ordem. A cada passada, o maior valor "sobe" para o final.

\`\`\`c
for (int i = 0; i < n - 1; i++)
    for (int j = 0; j < n - 1 - i; j++)
        if (v[j] > v[j + 1]) { int t = v[j]; v[j] = v[j + 1]; v[j + 1] = t; }
\`\`\`

## Selection sort
Em cada passo, procura o **menor** elemento do trecho que falta ordenar e o coloca na posição certa. Faz no máximo n-1 trocas.

## Insertion sort
Mantém o início ordenado e insere cada novo elemento na posição certa, deslocando os maiores para a direita. É rápido quando o vetor já está quase ordenado.

\`\`\`c
for (int i = 1; i < n; i++) {
    int x = v[i], j = i - 1;
    while (j >= 0 && v[j] > x) { v[j + 1] = v[j]; j--; }
    v[j + 1] = x;
}
\`\`\`

## Custo
Os três fazem da ordem de n² comparações no pior caso. Isso fica lento com muitos dados, e é por isso que a trilha **Estrutura de Dados 2** apresenta métodos melhores (mergesort, quicksort, heapsort).
`
      ),
      prog("e1-bubble", "Bubble sort", 125, "Implemente `bubble`, que ordena o vetor em ordem crescente com o método da bolha.", "Dois laços: a cada passada, compare v[j] com v[j+1] e troque se estiverem fora de ordem.", sortStarter("bubble", "Ordena v (n elementos) em ordem crescente."), sortTests, { harness: ARR_SORT("bubble") }),
      prog("e1-selection", "Selection sort", 125, "Implemente `selecao`, que ordena o vetor em ordem crescente escolhendo o menor elemento a cada passo.", "Para cada posição i, ache o índice do menor elemento de i até o fim e troque com v[i].", sortStarter("selecao", "Ordena v (n elementos) em ordem crescente."), sortTests, { harness: ARR_SORT("selecao") }),
      prog("e1-insertion", "Insertion sort", 125, "Implemente `insercao`, que ordena o vetor inserindo cada elemento na posição correta da parte já ordenada.", "Guarde v[i], desloque para a direita os elementos maiores e coloque o valor no espaço aberto.", sortStarter("insercao", "Ordena v (n elementos) em ordem crescente."), sortTests, { harness: ARR_SORT("insercao") }),
      prog(
        "e1-trocas",
        "Contar as trocas do bubble sort",
        150,
        "Medir o trabalho de um algoritmo é o primeiro passo para compará-los. Leia N e N inteiros, ordene com o bubble sort e imprima **quantas trocas** foram feitas.",
        "Use uma variável contadora e some 1 a cada troca de vizinhos.",
        stub("ordene com bubble sort contando as trocas"),
        [["5\n5 4 3 2 1\n", "10"], ["3\n1 2 3\n", "0"], ["4\n2 1 4 3\n", "2"], ["5\n3 1 2 5 4\n", "3"], ["1\n8\n", "0"]]
      ),
      lesson(
        "e1-l-busca",
        "Busca sequencial e binária",
        `
## Busca sequencial
Percorre o vetor até achar o valor. Serve para qualquer vetor, mas no pior caso olha todos os n elementos.

## Busca binária
Exige o vetor **ordenado**. Compara com o elemento do **meio** e descarta metade do vetor a cada passo:

\`\`\`c
int ini = 0, fim = n - 1;
while (ini <= fim) {
    int meio = ini + (fim - ini) / 2;
    if (v[meio] == x) return meio;
    if (v[meio] < x) ini = meio + 1;
    else fim = meio - 1;
}
return -1;
\`\`\`

Com 1000 elementos, a busca sequencial pode olhar 1000 e a binária no máximo cerca de 10. Dobrar o vetor soma só **uma** comparação. Esse ganho é o assunto da trilha **Análise de Algoritmos**.

## Detalhes que erram muito
- \`(ini + fim) / 2\` pode estourar o \`int\` com vetores enormes; prefira \`ini + (fim - ini) / 2\`.
- Se o laço usa \`ini <= fim\`, os limites se movem para \`meio ± 1\`.
`
      ),
      prog(
        "e1-binaria",
        "Busca binária",
        175,
        "Implemente `busca_binaria`, que devolve o índice de x num vetor ordenado ou -1 se não existir. O teste lê o vetor e várias consultas.",
        "Mantenha ini e fim e compare com v[meio]. Pare quando ini > fim.",
        `#include <stdio.h>

// v está em ordem crescente. Devolve o índice de x ou -1.
int busca_binaria(const int *v, int n, int x) {
    return -1;
}
`,
        [
          ["5\n1 3 5 7 9\n3\n7 4 1\n", "3\n-1\n0"],
          ["1\n10\n2\n10 5\n", "0\n-1"],
          ["6\n2 4 6 8 10 12\n4\n12 2 11 6\n", "5\n0\n-1\n2"],
        ],
        {
          harness: R`int main(void) {
    int n, q, v[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &v[i]);
    scanf("%d", &q);
    while (q--) {
        int x;
        scanf("%d", &x);
        printf("%d\n", busca_binaria(v, n, x));
    }
    return 0;
}
`,
        }
      ),
      quiz("e1-q-ord-busca", "Quiz: ordenação e busca", [
        num("Quantas trocas o bubble sort faz no vetor [3, 1, 2]?", 2, "3↔1 dá [1,3,2]; 3↔2 dá [1,2,3]. São 2 trocas."),
        choice("A busca binária exige que o vetor esteja...", ["Sem repetições", "Ordenado", "Com tamanho par", "Alocado dinamicamente"], 1, "Ela decide qual metade descartar comparando com o meio, o que só funciona em vetor ordenado."),
        num("Em 1000 elementos ordenados, a busca binária faz no máximo cerca de quantas comparações?", 10, "Cada passo divide por 2: log₂(1000) ≈ 10."),
        choice("Qual método insere cada elemento na posição certa dentro da parte já ordenada?", ["Bubble sort", "Selection sort", "Insertion sort", "Busca binária"], 2, "É a ideia do insertion sort."),
        choice("Qual o número máximo de trocas do selection sort em n elementos?", ["n²", "n - 1", "n log n", "1"], 1, "Faz no máximo uma troca por posição, exceto a última: n - 1."),
      ]),
    ]),
  ],
};
