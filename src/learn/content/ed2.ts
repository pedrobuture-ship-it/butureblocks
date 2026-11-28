import type { Track } from "../types";
import { choice, lesson, mod, num, prog, quiz, stub } from "./h";
import { MinHeap, lcg, memo, sortChecksum } from "./gen";

const R = String.raw;

const TREE = `#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *esq;
    struct No *dir;
} No;
`;

/** Ajudantes do teste (inserção sem balanceamento, impressão e liberação). */
const TREE_HELPERS = R`#include <string.h>
__attribute__((unused)) static No *h_ins(No *r, int x) {
    if (!r) {
        No *n = malloc(sizeof(No));
        n->valor = x;
        n->esq = n->dir = NULL;
        return n;
    }
    if (x < r->valor) r->esq = h_ins(r->esq, x);
    else if (x > r->valor) r->dir = h_ins(r->dir, x);
    return r;
}
__attribute__((unused)) static void h_em(No *r, int *first) {
    if (!r) return;
    h_em(r->esq, first);
    printf(*first ? "%d" : " %d", r->valor);
    *first = 0;
    h_em(r->dir, first);
}
__attribute__((unused)) static void h_free(No *r) {
    if (r) { h_free(r->esq); h_free(r->dir); free(r); }
}
`;

const treeCmds = (body: string): string => R`${TREE_HELPERS}
int main(void) {
    No *r = NULL;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "em")) {
            int first = 1;
            if (!r) printf("vazia");
            h_em(r, &first);
            printf("\n");
        }${body}
    }
    (void)x;
    h_free(r);
    @REPORT@
    return 0;
}
`;
const tcmd = (name: string, body: string): string => R` else if (!strcmp(c, "${name}")) { ${body} }`;

const sortTests: [string, string][] = [
  ["5\n5 4 3 2 1\n", "1 2 3 4 5"],
  ["1\n9\n", "9"],
  ["6\n3 -1 4 1 -5 9\n", "-5 -1 1 3 4 9"],
  ["4\n2 2 1 1\n", "1 1 2 2"],
  ["8\n7 3 9 1 8 2 6 4\n", "1 2 3 4 6 7 8 9"],
];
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
const sortStarter = (fn: string, what: string): string => `#include <stdio.h>
#include <stdlib.h>

// ${what}
void ${fn}(int *v, int n) {
    // seu código aqui
}
`;

/* ───── dados dos testes de desempenho ───── */

const pqData = memo(() => {
  const rnd = lcg(7);
  const heap = new MinHeap();
  const lines: string[] = [];
  let sum = 0;
  const q = 300000;
  for (let i = 0; i < q; i++) {
    if (heap.size > 0 && rnd() % 4 === 0) {
      lines.push("E");
      sum += heap.pop();
    } else {
      const x = 1 + (rnd() % 1_000_000_000);
      lines.push(`I ${x}`);
      heap.push(x);
    }
  }
  return { input: `${q}\n${lines.join("\n")}\n`, expected: String(sum) };
});

const sortData = memo(() => {
  const rnd = lcg(11);
  const n = 200000;
  const v = Array.from({ length: n }, () => rnd() % 1_000_000_000);
  return { input: `${n}\n${v.join(" ")}\n`, expected: String(sortChecksum(v)) };
});

const pairData = memo(() => {
  const rnd = lcg(5);
  const n = 200000;
  const evens = Array.from({ length: n }, () => 2 * (rnd() % 500_000_000));
  const yes = Array.from({ length: n }, () => 1 + (rnd() % 1_000_000_000));
  const target = (yes[3] ?? 0) + (yes[n - 5] ?? 0);
  return {
    no: { input: `${n} 999999999\n${evens.join(" ")}\n`, expected: "NAO" },
    yes: { input: `${n} ${target}\n${yes.join(" ")}\n`, expected: "SIM" },
  };
});

export const ed2: Track = {
  id: "ed2",
  title: "Estrutura de Dados 2",
  blurb: "Árvores, heaps, ordenação eficiente, hashing e grafos.",
  modules: [
    mod("e2-arvores", "Árvores binárias", [
      lesson(
        "e2-l-arvores",
        "Árvores binárias e percursos",
        `
Uma **árvore** organiza dados de forma hierárquica: há uma **raiz**, e cada **nó** tem filhos. Numa **árvore binária** cada nó tem no máximo dois: o **esquerdo** e o **direito**. Um nó sem filhos é uma **folha**.

\`\`\`c
typedef struct No {
    int valor;
    struct No *esq;
    struct No *dir;
} No;
\`\`\`

## Termos
- **Altura**: número de níveis, do nó até a folha mais distante. Neste curso, uma árvore vazia tem altura 0 e uma folha tem altura 1.
- **Profundidade** de um nó: quantos passos da raiz até ele.

## Percursos (todos recursivos)
\`\`\`c
void em_ordem(No *r) {
    if (r == NULL) return;      // caso base
    em_ordem(r->esq);
    printf("%d ", r->valor);    // visita
    em_ordem(r->dir);
}
\`\`\`
O que muda entre os três é **quando** se visita a raiz:
- **Pré-ordem**: raiz, esquerda, direita.
- **Em ordem**: esquerda, raiz, direita.
- **Pós-ordem**: esquerda, direita, raiz.

Para a árvore com raiz 4, filhos 2 e 6 e folhas 1, 3, 5 e 7, a ordem dá 1 2 3 4 5 6 7, e a pós-ordem dá 1 3 2 5 7 6 4.

## Liberar a árvore
Para liberar uma árvore é preciso usar a **pós-ordem**: libera os filhos antes de liberar o pai.
`
      ),
      prog(
        "e2-percursos",
        "Os três percursos",
        150,
        "Implemente `pre_ordem`, `em_ordem` e `pos_ordem`, cada uma imprimindo os valores separados por espaço. O teste monta uma árvore e chama as três, uma por linha.\nEntrada: N e N valores inseridos numa árvore binária de busca.",
        'Só muda a posição do printf("%d ", r->valor) em relação às duas chamadas recursivas.',
        `${TREE}
void pre_ordem(No *r) {
    // seu código aqui
}

void em_ordem(No *r) {
    // seu código aqui
}

void pos_ordem(No *r) {
    // seu código aqui
}
`,
        [
          ["7\n4 2 6 1 3 5 7\n", "4 2 1 3 6 5 7\n1 2 3 4 5 6 7\n1 3 2 5 7 6 4"],
          ["3\n3 2 1\n", "3 2 1\n1 2 3\n1 2 3"],
          ["1\n5\n", "5\n5\n5"],
        ],
        {
          leaks: true,
          harness: R`${TREE_HELPERS}
int main(void) {
    No *r = NULL;
    int n, x;
    scanf("%d", &n);
    while (n--) { scanf("%d", &x); r = h_ins(r, x); }
    pre_ordem(r); printf("\n");
    em_ordem(r); printf("\n");
    pos_ordem(r); printf("\n");
    h_free(r);
    @REPORT@
    return 0;
}
`,
        }
      ),
      prog(
        "e2-altura",
        "Altura e contagem de nós",
        150,
        "Implemente `altura` (árvore vazia = 0, folha = 1) e `contar_nos`. O teste imprime os dois valores.\nEntrada: N e N valores inseridos numa árvore binária de busca.",
        "A altura de um nó é 1 + a maior das alturas dos filhos. A contagem é 1 + nós da esquerda + nós da direita.",
        `${TREE}
int altura(No *r) {
    return 0;
}

int contar_nos(No *r) {
    return 0;
}
`,
        [["7\n4 2 6 1 3 5 7\n", "3 7"], ["3\n1 2 3\n", "3 3"], ["1\n5\n", "1 1"], ["0\n", "0 0"], ["5\n5 3 8 2 1\n", "4 5"]],
        {
          leaks: true,
          harness: R`${TREE_HELPERS}
int main(void) {
    No *r = NULL;
    int n, x;
    scanf("%d", &n);
    while (n--) { scanf("%d", &x); r = h_ins(r, x); }
    printf("%d %d\n", altura(r), contar_nos(r));
    h_free(r);
    @REPORT@
    return 0;
}
`,
        }
      ),
      lesson(
        "e2-l-bst",
        "Árvore binária de busca",
        `
Uma **árvore binária de busca (ABB)** mantém uma regra em todos os nós: tudo na subárvore **esquerda** é **menor** que o valor do nó, e tudo na **direita** é **maior**. Com isso, procurar um valor é decidir a cada passo para que lado ir.

## Buscar
\`\`\`c
No *buscar(No *r, int x) {
    if (r == NULL || r->valor == x) return r;
    return x < r->valor ? buscar(r->esq, x) : buscar(r->dir, x);
}
\`\`\`

## Inserir
Desça como na busca até achar uma posição vazia e coloque o novo nó ali. A função devolve a raiz (possivelmente nova):
\`\`\`c
No *inserir(No *r, int x) {
    if (r == NULL) { /* cria e devolve o nó */ }
    if (x < r->valor) r->esq = inserir(r->esq, x);
    else if (x > r->valor) r->dir = inserir(r->dir, x);
    return r;
}
\`\`\`

## Remover: três casos
1. **Folha**: libere o nó e devolva NULL.
2. **Um filho**: libere o nó e devolva o filho.
3. **Dois filhos**: troque o valor do nó pelo **sucessor** (o menor da subárvore direita) e remova o sucessor dali.

## Custo
A busca percorre um caminho da raiz até uma folha: custa a **altura**. Se os dados entram em ordem crescente, a árvore vira uma lista e a altura é n. Árvores balanceadas (próximo módulo) resolvem isso.
`
      ),
      prog(
        "e2-bst-inserir",
        "ABB: inserir e buscar",
        175,
        "Implemente `inserir` (ignora valores repetidos) e `buscar` (devolve 1 se existe, 0 se não). Comandos do teste: `ins x`, `find x` (SIM ou NAO) e `em` (imprime em ordem, ou `vazia`).",
        "Ambas são recursivas: compare x com r->valor e desça para a esquerda ou para a direita.",
        `${TREE}
No *inserir(No *r, int x) {
    return r;
}

int buscar(No *r, int x) {
    return 0;
}
`,
        [
          ["ins 5\nins 3\nins 8\nfind 3\nfind 9\nem\n", "SIM\nNAO\n3 5 8"],
          ["ins 2\nins 2\nem\n", "2"],
          ["em\n", "vazia"],
          ["ins 10\nins 5\nins 15\nins 1\nins 7\nfind 7\nfind 15\nfind 0\nem\n", "SIM\nSIM\nNAO\n1 5 7 10 15"],
        ],
        { leaks: true, harness: treeCmds(tcmd("ins", R`scanf("%d", &x); r = inserir(r, x);`) + tcmd("find", R`scanf("%d", &x); puts(buscar(r, x) ? "SIM" : "NAO");`)) }
      ),
      prog(
        "e2-bst-remover",
        "ABB: remover",
        225,
        "Implemente `remover`, tratando os três casos (folha, um filho, dois filhos) e liberando o nó. Se o valor não existir, a árvore não muda. Comandos: `ins x`, `rem x` e `em`.",
        "No caso de dois filhos, copie para o nó o menor valor da subárvore direita e chame remover nessa subárvore para apagar o sucessor.",
        `${TREE}
// Remove x da árvore e devolve a nova raiz.
No *remover(No *r, int x) {
    return r;
}
`,
        [
          ["ins 5\nins 3\nins 8\nrem 3\nem\n", "5 8"],
          ["ins 5\nins 3\nins 8\nrem 5\nem\n", "3 8"],
          ["ins 5\nins 3\nins 8\nins 7\nins 9\nrem 8\nem\n", "3 5 7 9"],
          ["ins 5\nrem 5\nem\n", "vazia"],
          ["ins 5\nins 3\nrem 9\nem\n", "3 5"],
          ["ins 5\nins 3\nins 4\nrem 3\nem\n", "4 5"],
        ],
        { leaks: true, harness: treeCmds(tcmd("ins", R`scanf("%d", &x); r = h_ins(r, x);`) + tcmd("rem", R`scanf("%d", &x); r = remover(r, x);`)) }
      ),
      quiz("e2-q-arvores", "Quiz: árvores", [
        num("Inserindo 5, 3, 8, 1, 4 (nesta ordem) numa ABB, qual a altura da árvore (folha = 1)?", 3, "5 é a raiz, 3 e 8 ficam abaixo, e 1 e 4 abaixo do 3: 3 níveis."),
        choice("O percurso em ordem de uma ABB visita os valores...", ["Em ordem decrescente", "Em ordem crescente", "Do nível mais alto ao mais baixo", "Em ordem aleatória"], 1, "Esquerda (menores), raiz, direita (maiores): ordem crescente."),
        num("Uma árvore binária completa com 7 nós tem quantas folhas?", 4, "Níveis com 1, 2 e 4 nós: as folhas são os 4 do último nível."),
        choice("Ao remover um nó com dois filhos de uma ABB, ele costuma ser substituído por...", ["Um dos filhos qualquer", "O sucessor em ordem (menor da subárvore direita)", "A raiz", "NULL"], 1, "O sucessor mantém a regra esquerda < nó < direita."),
        choice("Em qual percurso a raiz é visitada por último?", ["Pré-ordem", "Em ordem", "Pós-ordem", "Em largura"], 2, "Pós-ordem: esquerda, direita, raiz. É por isso que serve para liberar a árvore."),
      ]),
    ]),
    mod("e2-avl", "Árvores balanceadas", [
      lesson(
        "e2-l-avl",
        "AVL e rotações",
        `
Numa ABB, inserir valores já ordenados gera uma árvore em forma de lista, e a busca volta a custar n. Uma **árvore AVL** evita isso: em **todo nó**, as alturas das subárvores esquerda e direita diferem **no máximo 1**.

O **fator de balanceamento** de um nó é \`altura(esq) - altura(dir)\`. Numa AVL ele fica sempre em -1, 0 ou 1. Depois de inserir ou remover, se algum nó chegar a +2 ou -2, a árvore é consertada com **rotações**.

## Rotação simples à direita
Usada quando a subárvore esquerda ficou pesada:
\`\`\`c
No *rot_dir(No *y) {
    No *x = y->esq;     // x vira a nova raiz
    y->esq = x->dir;    // a subárvore do meio passa para y
    x->dir = y;
    return x;
}
\`\`\`
A rotação à esquerda é a imagem espelhada.

## Os quatro casos
| Desbalanceamento | Correção |
|---|---|
| Esquerda-esquerda | rotação à direita |
| Direita-direita | rotação à esquerda |
| Esquerda-direita | esquerda no filho, depois direita no nó |
| Direita-esquerda | direita no filho, depois esquerda no nó |

Uma rotação **não quebra** a regra da ABB: a ordem em ordem dos valores continua a mesma. Com as rotações, busca, inserção e remoção custam sempre da ordem de log n.
`
      ),
      prog(
        "e2-rotacoes",
        "Rotações",
        200,
        "Implemente `rot_esq` e `rot_dir`, que recebem a raiz de uma subárvore e devolvem a nova raiz. O teste monta uma ABB com os valores dados (sem balancear), aplica a rotação pedida na raiz e imprime os valores em pré-ordem.\nEntrada: N, N valores e a operação (`esq` ou `dir`).",
        "rot_dir: x = y->esq; y->esq = x->dir; x->dir = y; devolva x. rot_esq é o espelho.",
        `${TREE}
No *rot_esq(No *x) {
    return x;
}

No *rot_dir(No *y) {
    return y;
}
`,
        [
          ["3\n1 2 3\nesq\n", "2 1 3"],
          ["3\n3 2 1\ndir\n", "2 1 3"],
          ["5\n4 2 6 1 3\ndir\n", "2 1 4 3 6"],
          ["5\n2 1 4 3 5\nesq\n", "4 2 1 3 5"],
        ],
        {
          leaks: true,
          harness: R`${TREE_HELPERS}
static void h_pre(No *r, int *first) {
    if (!r) return;
    printf(*first ? "%d" : " %d", r->valor);
    *first = 0;
    h_pre(r->esq, first);
    h_pre(r->dir, first);
}
int main(void) {
    No *r = NULL;
    int n, x, first = 1;
    char op[8];
    scanf("%d", &n);
    while (n--) { scanf("%d", &x); r = h_ins(r, x); }
    scanf("%7s", op);
    if (!strcmp(op, "esq")) r = rot_esq(r);
    else r = rot_dir(r);
    h_pre(r, &first);
    printf("\n");
    h_free(r);
    @REPORT@
    return 0;
}
`,
        }
      ),
      quiz("e2-q-avl", "Quiz: AVL", [
        num("Um nó tem subárvore esquerda de altura 3 e direita de altura 1. Qual o fator de balanceamento (esq - dir)?", 2, "3 - 1 = 2, fora do permitido: precisa de rotação."),
        choice("Inserindo 1, 2 e 3 (nesta ordem) numa AVL, qual rotação corrige a árvore?", ["Direita simples", "Esquerda simples", "Dupla direita-esquerda", "Nenhuma"], 1, "A árvore fica em cadeia à direita (caso direita-direita): rotação à esquerda."),
        choice("Quais fatores de balanceamento são permitidos numa AVL?", ["Somente 0", "-1, 0 e 1", "Qualquer valor", "Apenas positivos"], 1, "Diferença de altura de no máximo 1."),
        num("Qual a maior altura possível de uma AVL com 7 nós (folha = 1)? (Dica: uma AVL de altura 4 precisa de ao menos 7 nós.)", 4, "A AVL mais \"magra\" de altura 4 tem 7 nós; com 7 nós não cabe altura 5."),
        choice("No caso esquerda-direita, o conserto é...", ["Uma rotação à direita", "Uma rotação à esquerda", "Rotação à esquerda no filho e depois à direita no nó", "Remover o nó"], 2, "É uma rotação dupla."),
      ]),
      lesson(
        "e2-l-btree",
        "Árvores B e rubro-negras",
        `
Estas duas estruturas resolvem o mesmo problema da AVL, manter a árvore balanceada, de formas diferentes. Aqui o foco é entender quando e por que são usadas. A implementação completa é mais longa, e por isso não há exercício de código.

## Árvore rubro-negra
É uma ABB em que cada nó é **vermelho** ou **preto**, com regras:
1. A raiz é preta.
2. Um nó vermelho não tem filho vermelho.
3. Todo caminho de um nó até suas folhas tem o mesmo número de nós pretos.

Essas regras garantem que o caminho mais longo seja no máximo o dobro do mais curto. É um balanceamento **mais frouxo** que o da AVL, por isso faz **menos rotações** em inserções e remoções. É a base de estruturas prontas em várias linguagens (por exemplo \`std::map\` do C++).

## Árvore B
Cada nó guarda **muitas chaves** (dezenas ou centenas) e tem vários filhos. A árvore fica baixa e larga, com todas as folhas no mesmo nível.

Como cada acesso a disco é muito mais lento que a memória, ler um nó grande de uma vez e fazer poucos acessos compensa. Por isso as árvores B (e a variante B+) são usadas em **bancos de dados** e **sistemas de arquivos**.

## Comparando
| Estrutura | Melhor uso |
|---|---|
| AVL | Muitas buscas, poucas alterações |
| Rubro-negra | Muitas inserções e remoções em memória |
| Árvore B | Dados em disco |
`
      ),
    ]),
    mod("e2-heap", "Heap e fila de prioridade", [
      lesson(
        "e2-l-heap",
        "Heap e fila de prioridade",
        `
Uma **fila de prioridade** devolve sempre o elemento de **maior prioridade** (aqui, o **menor valor**), não o mais antigo. Ela é implementada com um **heap**.

Um **heap mínimo** é uma árvore binária **quase completa** (todos os níveis cheios, exceto talvez o último, preenchido da esquerda para a direita) em que **cada pai é menor ou igual aos filhos**. O menor elemento fica sempre na raiz.

## Guardado num vetor
Não são necessários ponteiros. Para o elemento no índice \`i\` (a partir de 0):
- pai: \`(i - 1) / 2\`
- filhos: \`2*i + 1\` e \`2*i + 2\`

## Inserir (subir)
Coloque o elemento no fim e **suba** enquanto for menor que o pai, trocando de lugar.

## Remover o mínimo (descer)
Troque a raiz pelo último elemento, diminua o tamanho e **desça** a nova raiz, trocando sempre com o **menor** dos filhos, até a regra voltar a valer.

## Custo
Subir ou descer percorre no máximo a altura da árvore, da ordem de **log n**. Consultar o mínimo é imediato.

## Heapsort
Insira tudo num heap e remova o mínimo n vezes, e os valores saem em ordem. Também se pode transformar o próprio vetor num heap, sem memória extra.
`
      ),
      prog(
        "e2-heap-ops",
        "Heap mínimo",
        200,
        "Implemente `heap_inserir` e `heap_remover` (devolve o menor valor e o retira) para um heap mínimo em vetor. O teste confere se a regra do heap vale depois de cada operação. Comandos: `ins x` e `ext` (imprime o menor ou VAZIO).",
        "Inserir: coloque em v[n++] e suba. Remover: guarde v[0], mova o último para a raiz e desça trocando com o menor filho.",
        `#include <stdio.h>

typedef struct {
    int v[1000];
    int n;
} Heap;

void heap_inserir(Heap *h, int x) {
    // seu código aqui
}

// Remove e devolve o menor elemento (o heap não está vazio).
int heap_remover(Heap *h) {
    return 0;
}
`,
        [
          ["ins 5\nins 3\nins 8\next\next\next\next\n", "3\n5\n8\nVAZIO"],
          ["ins 9\nins 1\nins 7\nins 2\nins 8\next\next\next\n", "1\n2\n7"],
          ["ext\n", "VAZIO"],
          ["ins 4\nins 4\nins 4\next\next\next\n", "4\n4\n4"],
        ],
        {
          harness: R`#include <string.h>
static int h_ok(const Heap *h) {
    for (int i = 1; i < h->n; i++) if (h->v[(i - 1) / 2] > h->v[i]) return 0;
    return 1;
}
int main(void) {
    Heap h;
    h.n = 0;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "ins")) {
            scanf("%d", &x);
            heap_inserir(&h, x);
        } else if (!strcmp(c, "ext")) {
            if (h.n == 0) puts("VAZIO");
            else printf("%d\n", heap_remover(&h));
        }
        if (!h_ok(&h)) puts("HEAP INVALIDO");
    }
    return 0;
}
`,
        }
      ),
      prog("e2-heapsort", "Heapsort", 200, "Implemente `heap_sort`, que ordena o vetor em ordem crescente usando um heap.", "Transforme o vetor num heap máximo; depois troque a raiz com o último e desça a nova raiz no trecho que falta.", sortStarter("heap_sort", "Ordena v (n elementos) em ordem crescente."), sortTests, { harness: ARR_SORT("heap_sort") }),
      prog(
        "e2-fila-prioridade",
        "Fila de prioridade com 300 mil operações",
        250,
        "Um sistema recebe até 300 mil operações: `I x` insere x numa fila de prioridade, e `E` retira o **menor** valor da fila (se estiver vazia, não faz nada). Leia Q e as Q operações e imprima a **soma** dos valores retirados.\nProcurar o menor varrendo a fila toda não termina no tempo: use um heap.",
        "Um heap mínimo faz cada operação em tempo proporcional a log n. Some os valores em um long.",
        stub("leia as operações e some os valores retirados", "#include <stdlib.h>\n"),
        [
          ["6\nI 5\nI 3\nE\nI 1\nE\nE\n", "9"],
          ["3\nE\nI 4\nE\n", "4"],
          { input: () => pqData().input, expected: () => pqData().expected, ms: 3000 },
        ],
        { perf: true }
      ),
    ]),
    mod("e2-ordenacao", "Ordenação eficiente", [
      lesson(
        "e2-l-merge-quick",
        "Mergesort, quicksort e ordenação linear",
        `
Os métodos elementares custam da ordem de n². Estes usam **divisão e conquista** para chegar a **n log n**.

## Mergesort
1. Divida o vetor ao meio.
2. Ordene cada metade (recursivamente).
3. **Intercale** as duas metades ordenadas num vetor auxiliar: compare os primeiros de cada uma e pegue o menor.

\`\`\`c
void merge_sort(int *v, int n) {
    if (n < 2) return;
    int m = n / 2;
    merge_sort(v, m);
    merge_sort(v + m, n - m);
    // intercalar v[0..m) e v[m..n) usando um vetor auxiliar
}
\`\`\`
Sempre faz n log n, mas usa memória extra. É **estável** (mantém a ordem relativa de iguais).

## Quicksort
1. Escolha um **pivô**.
2. **Particione**: menores que o pivô para a esquerda, maiores para a direita.
3. Ordene cada lado recursivamente.

É rápido na prática e não precisa de vetor auxiliar. No pior caso (pivô sempre o menor ou o maior, por exemplo com o vetor já ordenado e pivô no extremo) cai para n². Escolher o elemento do meio como pivô evita esse caso comum.

## Ordenação sem comparações
Quando os valores são inteiros num intervalo pequeno, dá para ordenar contando. No **counting sort**, conte quantas vezes cada valor aparece e reescreva o vetor. Custa da ordem de n + k, onde k é o tamanho do intervalo. O **radix sort** aplica isso dígito por dígito.

Há um limite teórico: nenhum método **baseado em comparações** consegue ser melhor que n log n. Você verá a razão na trilha de Análise de Algoritmos.
`
      ),
      prog("e2-mergesort", "Mergesort", 225, "Implemente `merge_sort`, que ordena o vetor dividindo-o ao meio, ordenando cada metade e intercalando.", "Depois das duas chamadas recursivas, intercale as metades em um vetor auxiliar e copie de volta.", sortStarter("merge_sort", "Ordena v (n elementos) em ordem crescente."), sortTests, { harness: ARR_SORT("merge_sort") }),
      prog("e2-quicksort", "Quicksort", 225, "Implemente `quick_sort`, que escolhe um pivô, particiona o vetor e ordena os dois lados recursivamente.", "Use o elemento do meio como pivô e dois índices que se aproximam, trocando os pares fora de lugar.", sortStarter("quick_sort", "Ordena v (n elementos) em ordem crescente."), sortTests, { harness: ARR_SORT("quick_sort") }),
      prog(
        "e2-ordenar-200k",
        "Ordenar 200 mil números",
        250,
        "Leia N (até 200 mil) e N inteiros entre 0 e 10⁹. Ordene em ordem crescente e imprima um resumo: a soma de (i+1) × v[i] para i de 0 a N-1, módulo 1000000007.\nO tempo limite é curto: métodos de ordem n² não terminam. Use um dos métodos desta trilha ou `qsort`.",
        "Use long long no cálculo. Para ordenar, qsort com uma função de comparação que não faça subtração (pode estourar o int).",
        stub("leia, ordene e imprima o resumo", "#include <stdlib.h>\n"),
        [
          ["5\n5 4 3 2 1\n", "55"],
          ["1\n7\n", "7"],
          { input: () => sortData().input, expected: () => sortData().expected, ms: 3000 },
        ],
        { perf: true }
      ),
      prog(
        "e2-counting",
        "Counting sort",
        200,
        "Implemente `counting_sort` para valores inteiros de 0 a 99. Conte as ocorrências de cada valor num vetor auxiliar e depois reescreva o vetor original em ordem.",
        "int cont[100] = {0}; conte, e depois percorra os valores de 0 a 99 escrevendo cada um cont[k] vezes.",
        sortStarter("counting_sort", "Ordena v (n elementos, valores de 0 a 99)."),
        [["6\n3 1 2 3 0 99\n", "0 1 2 3 3 99"], ["1\n50\n", "50"], ["5\n9 9 9 9 9\n", "9 9 9 9 9"], ["8\n5 4 3 2 1 0 5 4\n", "0 1 2 3 4 4 5 5"]],
        { harness: ARR_SORT("counting_sort") }
      ),
    ]),
    mod("e2-hash", "Tabelas hash", [
      lesson(
        "e2-l-hash",
        "Tabelas hash",
        `
Uma **tabela hash** guarda chaves num vetor, e uma **função de hash** transforma a chave num índice. Se a função distribui bem, inserir, buscar e remover custam **tempo constante**, em média.

\`\`\`c
int hash(int chave) { return chave % TAM; }
\`\`\`
Para chaves de texto, a função combina os caracteres, por exemplo \`h = h * 31 + c\`.

## Colisões
Duas chaves diferentes podem cair no mesmo índice: é uma **colisão**. Há duas soluções clássicas.

### Encadeamento
Cada posição do vetor (**balde**) guarda uma **lista encadeada**. Chaves que colidem ficam na mesma lista:

\`\`\`c
typedef struct No { int chave; struct No *prox; } No;
No *balde[TAM];
\`\`\`

### Endereçamento aberto
Tudo fica no vetor. Se a posição está ocupada, **sonda** outras. Na **sondagem linear**, tenta \`i+1\`, \`i+2\`, … (com \`% TAM\`) até achar uma vazia. Na busca, o mesmo caminho é seguido até achar a chave ou uma posição vazia.

## Fator de carga
É a razão entre elementos e tamanho do vetor. Quanto mais cheia a tabela, mais colisões e mais lenta fica. Tabelas reais crescem (e re-espalham as chaves) quando passam de uns 70%.

## Quando usar
Hash é ótimo para **busca por igualdade** (existe? qual o valor?). Não serve para encontrar o menor, nem para percorrer em ordem: para isso, use árvores.
`
      ),
      prog(
        "e2-hash-enc",
        "Hash com encadeamento",
        200,
        "Implemente `inserir` e `buscar` para uma tabela com 7 baldes e hash `chave % 7`. Insira **no início** da lista do balde e não repita chaves. Comandos: `ins x`, `find x` (SIM ou NAO) e `show` (imprime cada balde).",
        "O balde é chave % B. Antes de inserir, percorra a lista para ver se a chave já existe.",
        `#include <stdio.h>
#include <stdlib.h>
#define B 7

typedef struct No {
    int chave;
    struct No *prox;
} No;

typedef struct {
    No *balde[B];
} Tabela;

void inserir(Tabela *t, int chave) {
    // seu código aqui
}

// Devolve 1 se a chave existe, 0 se não.
int buscar(const Tabela *t, int chave) {
    return 0;
}
`,
        [
          ["ins 7\nins 14\nins 3\nshow\n", "0: 14 7\n1:\n2:\n3: 3\n4:\n5:\n6:"],
          ["ins 7\nins 7\nshow\n", "0: 7\n1:\n2:\n3:\n4:\n5:\n6:"],
          ["ins 5\nins 12\nfind 12\nfind 19\nfind 5\n", "SIM\nNAO\nSIM"],
        ],
        {
          leaks: true,
          harness: R`#include <string.h>
int main(void) {
    Tabela t;
    for (int i = 0; i < B; i++) t.balde[i] = NULL;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "ins")) {
            scanf("%d", &x);
            inserir(&t, x);
        } else if (!strcmp(c, "find")) {
            scanf("%d", &x);
            puts(buscar(&t, x) ? "SIM" : "NAO");
        } else if (!strcmp(c, "show")) {
            for (int i = 0; i < B; i++) {
                printf("%d:", i);
                for (No *p = t.balde[i]; p; p = p->prox) printf(" %d", p->chave);
                printf("\n");
            }
        }
    }
    for (int i = 0; i < B; i++) while (t.balde[i]) { No *n = t.balde[i]->prox; free(t.balde[i]); t.balde[i] = n; }
    @REPORT@
    return 0;
}
`,
        }
      ),
      prog(
        "e2-hash-aberto",
        "Hash com endereço aberto",
        200,
        "Implemente `inserir` e `buscar` para uma tabela de 11 posições com sondagem linear. A posição inicial é `chave % 11`; se estiver ocupada, tente a seguinte (com volta ao início). Posição vazia vale -1. `inserir` devolve 0 se a tabela estiver cheia (repetir uma chave existente não muda nada e devolve 1). `buscar` devolve o índice ou -1.\nComandos: `ins x` (OK ou CHEIA) e `find x` (índice).",
        "Na busca, pare ao achar a chave, ao achar uma posição vazia ou depois de M tentativas.",
        `#include <stdio.h>
#define M 11

// t[i] == -1 indica posição vazia. As chaves são inteiros >= 0.
int inserir(int *t, int chave) {
    return 0;
}

int buscar(const int *t, int chave) {
    return -1;
}
`,
        [
          ["ins 5\nins 16\nfind 16\nfind 27\nfind 5\n", "OK\nOK\n6\n-1\n5"],
          ["ins 10\nins 21\nins 32\nfind 32\n", "OK\nOK\nOK\n1"],
          ["ins 3\nins 3\nfind 3\n", "OK\nOK\n3"],
          { input: () => Array.from({ length: 12 }, (_, i) => `ins ${i}`).join("\n") + "\nfind 11\n", expected: () => "OK\n".repeat(11) + "CHEIA\n-1" },
        ],
        {
          harness: R`#include <string.h>
int main(void) {
    int t[M];
    for (int i = 0; i < M; i++) t[i] = -1;
    char c[8];
    int x;
    while (scanf("%7s", c) == 1) {
        if (!strcmp(c, "ins")) {
            scanf("%d", &x);
            puts(inserir(t, x) ? "OK" : "CHEIA");
        } else if (!strcmp(c, "find")) {
            scanf("%d", &x);
            printf("%d\n", buscar(t, x));
        }
    }
    return 0;
}
`,
        }
      ),
      prog(
        "e2-soma-par",
        "Par com soma alvo",
        250,
        "Dado um alvo S e N números (até 200 mil), diga se existem duas posições diferentes cujos valores somam exatamente S. Imprima SIM ou NAO.\nEntrada: N e S na primeira linha; os N números na segunda.\nTestar todos os pares é lento demais: use uma tabela hash ou ordenação com dois ponteiros.",
        "Ordene (qsort) e use dois índices, um no início e outro no fim: se a soma é maior que S, diminua o fim; se é menor, aumente o início. Use long long.",
        stub("leia os números e procure o par", "#include <stdlib.h>\n"),
        [
          ["4 9\n2 7 11 15\n", "SIM"],
          ["3 100\n1 2 3\n", "NAO"],
          ["2 8\n4 4\n", "SIM"],
          ["1 4\n2\n", "NAO"],
          { input: () => pairData().yes.input, expected: () => pairData().yes.expected, ms: 3000 },
          { input: () => pairData().no.input, expected: () => pairData().no.expected, ms: 3000 },
        ],
        { perf: true }
      ),
    ]),
    mod("e2-grafos", "Grafos", [
      lesson(
        "e2-l-grafos",
        "Grafos: representação, BFS e DFS",
        `
Um **grafo** é um conjunto de **vértices** ligados por **arestas**. Serve para modelar redes, mapas, dependências, amizades. As arestas podem ser **dirigidas** (uma mão) ou não, e ter **pesos**.

## Representações
- **Matriz de adjacência**: \`adj[u][v] = 1\` se existe aresta de u para v. Consulta imediata, mas ocupa n² posições.
- **Lista de adjacência**: para cada vértice, a lista dos vizinhos. Ocupa só n + m e é melhor para grafos esparsos.

\`\`\`c
int adj[MAXV][MAXV];       // matriz
adj[u][v] = adj[v][u] = 1; // aresta não dirigida
\`\`\`

## Busca em largura (BFS)
Visita primeiro os vizinhos, depois os vizinhos dos vizinhos, e assim por diante. Usa uma **fila**. Como vai por camadas, descobre a **menor distância em número de arestas**.

\`\`\`
dist[origem] = 0; enfileira origem
enquanto a fila não estiver vazia:
    u = desenfileira
    para cada vizinho v de u com dist[v] == -1:
        dist[v] = dist[u] + 1; enfileira v
\`\`\`

## Busca em profundidade (DFS)
Segue um caminho até o fim e volta (*backtracking*). É recursiva (ou usa uma **pilha**). Serve para achar **componentes conexas**, detectar ciclos e ordenar topologicamente.

## Componentes conexas
Cada DFS (ou BFS) iniciada num vértice ainda não visitado descobre uma componente. Contar quantas buscas foram necessárias dá o número de componentes.

## Ordenação topológica
Em um grafo dirigido sem ciclos (DAG), é uma ordem dos vértices em que toda aresta vai de um vértice anterior para um posterior (por exemplo, a ordem para cursar disciplinas com pré-requisitos). O método de Kahn repete: pegue um vértice sem arestas chegando, coloque na ordem e remova suas arestas. Se sobrarem vértices, há um ciclo.
`
      ),
      prog(
        "e2-bfs",
        "BFS: menores distâncias",
        225,
        "Implemente `bfs`, que preenche `dist[v]` com o menor número de arestas da origem até v, ou -1 se v for inalcançável. O grafo não dirigido vem numa matriz de adjacência.\nEntrada do teste: N M, M arestas (u v, vértices de 0 a N-1) e a origem.",
        "Inicialize todas as distâncias com -1 e use uma fila (um vetor com início e fim basta).",
        `#include <stdio.h>
#define MAXV 50

// adj[u][v] == 1 se existe aresta. Preencha dist[0..n-1].
void bfs(int n, int adj[MAXV][MAXV], int origem, int *dist) {
    // seu código aqui
}
`,
        [
          ["5 4\n0 1\n0 2\n1 3\n2 3\n0\n", "0 1 1 2 -1"],
          ["4 3\n0 1\n1 2\n2 3\n3\n", "3 2 1 0"],
          ["1 0\n0\n", "0"],
          ["6 5\n0 1\n1 2\n2 3\n3 4\n4 5\n2\n", "2 1 0 1 2 3"],
        ],
        {
          harness: R`int main(void) {
    int n, m, u, v, o;
    static int adj[MAXV][MAXV];
    int dist[MAXV];
    scanf("%d %d", &n, &m);
    while (m--) { scanf("%d %d", &u, &v); adj[u][v] = adj[v][u] = 1; }
    scanf("%d", &o);
    for (int i = 0; i < MAXV; i++) dist[i] = -2;
    bfs(n, adj, o, dist);
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", dist[i]);
    printf("\n");
    return 0;
}
`,
        }
      ),
      prog(
        "e2-componentes",
        "Componentes conexas",
        225,
        "Uma rede tem N computadores (numerados de 1 a N) e M cabos. Conte quantos grupos isolados de computadores existem.\nEntrada: N M, e M linhas com `u v`.",
        "Faça uma DFS ou BFS a partir de cada vértice ainda não visitado e conte quantas vezes iniciou.",
        stub("leia o grafo e conte as componentes"),
        [["1 0\n", "1"], ["4 0\n", "4"], ["5 4\n1 2\n2 3\n3 1\n4 5\n", "2"], ["3 3\n1 2\n2 3\n1 3\n", "1"], ["6 3\n1 2\n3 4\n5 6\n", "3"]]
      ),
      prog(
        "e2-topologica",
        "Ordenação topológica",
        250,
        "Um curso tem N disciplinas (de 1 a N) e M pré-requisitos `u v`, significando que u vem antes de v. Imprima uma ordem válida. Quando houver mais de uma opção, escolha sempre a disciplina de **menor número**. Se houver ciclo, imprima CICLO.",
        "Calcule o grau de entrada de cada vértice. Repetidamente, escolha o menor vértice com grau 0, coloque na resposta e diminua o grau dos seus vizinhos.",
        stub("leia o grafo e imprima a ordem topológica"),
        [
          ["4 3\n1 2\n2 3\n1 4\n", "1 2 3 4"],
          ["3 3\n1 2\n2 3\n3 1\n", "CICLO"],
          ["3 0\n", "1 2 3"],
          ["5 4\n5 1\n4 1\n3 2\n2 4\n", "3 2 4 5 1"],
        ]
      ),
      lesson(
        "e2-l-caminhos",
        "Caminhos mínimos e árvore geradora mínima",
        `
## Dijkstra: menor caminho com pesos
Quando as arestas têm **pesos não negativos** (distâncias, custos), a BFS não basta. O **algoritmo de Dijkstra** mantém para cada vértice a menor distância conhecida até agora:

1. \`dist[origem] = 0\`; os demais começam em "infinito".
2. Repita: escolha, entre os não finalizados, o vértice \`u\` de menor \`dist\`.
3. Marque-o como finalizado e, para cada aresta \`(u, v, w)\`, **relaxe**: se \`dist[u] + w < dist[v]\`, atualize \`dist[v]\`.

Com matriz de adjacência e busca linear pelo menor, custa n². Com um **heap** de prioridade, da ordem de (n + m) log n. Não funciona com pesos **negativos**.

## Árvore geradora mínima
Dado um grafo conexo com pesos, uma **árvore geradora mínima (AGM)** liga todos os vértices usando n - 1 arestas e o menor peso total possível.

- **Kruskal**: ordena as arestas por peso e vai adicionando a menor que **não forme ciclo**.
- **Prim**: parte de um vértice e a cada passo adiciona a aresta mais barata que leva a um vértice novo (parecido com Dijkstra).

## Union-Find
Para saber rapidamente se uma aresta formaria um ciclo, o Kruskal usa a estrutura **union-find**: cada vértice guarda um "representante" do seu grupo.

\`\`\`c
int achar(int *pai, int x) { return pai[x] == x ? x : (pai[x] = achar(pai, pai[x])); }
void unir(int *pai, int a, int b) { pai[achar(pai, a)] = achar(pai, b); }
\`\`\`
Dois vértices estão no mesmo grupo se \`achar(a) == achar(b)\`. A linha com \`pai[x] = ...\` é a **compressão de caminho**, que deixa as buscas quase constantes.
`
      ),
      prog(
        "e2-dijkstra",
        "Dijkstra",
        275,
        "Uma rede tem N pontos e M ligações bidirecionais `u v w` (w é o custo, positivo). Imprima o menor custo do ponto 1 até cada ponto (de 1 a N), separados por espaço, ou -1 se não houver caminho.",
        "Mantenha dist[], um vetor de finalizados, e a cada passo escolha o não finalizado de menor dist. Use long long ou um valor grande como infinito.",
        stub("leia o grafo e calcule as distâncias a partir do ponto 1"),
        [
          ["4 4\n1 2 1\n2 3 2\n1 3 5\n3 4 1\n", "0 1 3 4"],
          ["3 1\n1 2 7\n", "0 7 -1"],
          ["1 0\n", "0"],
          ["5 6\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n4 5 1\n", "0 2 3 7 6"],
        ]
      ),
      quiz("e2-q-grafos", "Quiz: grafos", [
        choice("Qual estrutura a busca em largura (BFS) usa para guardar os vértices a visitar?", ["Pilha", "Fila", "Heap", "Tabela hash"], 1, "A fila garante que os vértices sejam visitados por camadas."),
        num("Quantas posições tem a matriz de adjacência de um grafo com 5 vértices?", 25, "É uma matriz 5 × 5."),
        choice("Por que o Dijkstra não funciona com pesos negativos?", ["Porque o grafo fica dirigido", "Porque um vértice já finalizado pode ter um caminho melhor depois", "Porque o heap não aceita negativos", "Funciona normalmente"], 1, "Ele assume que a menor distância encontrada para o vértice finalizado é definitiva."),
        num("Uma árvore geradora de um grafo conexo com 6 vértices tem quantas arestas?", 5, "Uma árvore com n vértices tem n - 1 arestas."),
        choice("Em que tipo de grafo existe ordenação topológica?", ["Qualquer grafo", "Grafo dirigido sem ciclos", "Grafo completo", "Grafo não dirigido"], 1, "Com um ciclo, nenhum vértice poderia vir antes do outro."),
      ]),
    ]),
  ],
};
