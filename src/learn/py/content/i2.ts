import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const informada = mod("py-i-informada", ["Busca informada: custo e A*", "Informed search: cost and A*"], [
  lesson(
    "py-i-l-astar",
    ["Custo uniforme e A*", "Uniform cost and A*"],
    [
      r`
A BFS só acerta quando todas as ações custam o mesmo. Numa estrada, cada trecho tem um tamanho. Precisamos de uma busca que ache o caminho de **menor custo total**.

## Busca de custo uniforme (Dijkstra)

Em vez de uma fila comum, usamos uma **fila de prioridade** (um **heap**): sempre sai o estado com o **menor custo acumulado** ¦g¦.

¦¦¦python
import heapq
fila: list[tuple[int, int]] = [(0, inicio)]       # (custo, estado)
while len(fila) > 0:
    g, u = heapq.heappop(fila)
    if g > dist[u]:
        continue                                 # entrada velha: já achamos algo melhor
    for v, custo in vizinhos[u]:
        if g + custo < dist[v]:
            dist[v] = g + custo
            heapq.heappush(fila, (g + custo, v))
¦¦¦

Cada ¦heappush¦ e ¦heappop¦ custa ¦O(log n)¦. As tuplas se comparam campo a campo, então o menor ¦g¦ sai primeiro.

## O problema: andar às cegas

O custo uniforme explora em todas as direções, inclusive para longe do objetivo. Se sabemos mais sobre o problema, podemos ir **direto** para ele.

## Heurística e A*

Uma **heurística** ¦h(estado)¦ é uma **estimativa** do custo que falta até o objetivo. Numa grade, a **distância de Manhattan** ¦|dr| + |dc|¦ (quantas casas, sem paredes) serve.

O **A\*** ordena a fila por ¦f = g + h¦: o custo já gasto mais a estimativa do que falta.

¦¦¦python
f = g + abs(r - er) + abs(c - ec)
heapq.heappush(fila, (f, g, r, c))
¦¦¦

## Quando o A* é ótimo

Se a heurística **nunca superestima** o custo real (ela é **admissível**), o A* acha o caminho de menor custo, expandindo muito menos estados que o custo uniforme. Manhattan numa grade de movimentos de 1 passo é admissível. Se a heurística superestima, o A* pode devolver um caminho que não é o melhor.

## Heurística é conhecimento

- ¦h = 0¦ para todo estado: o A* vira custo uniforme (sem conhecimento).
- ¦h¦ exata: ele vai reto ao objetivo.
- Quanto mais perto do custo real (sem passar), melhor.

Para o quebra-cabeça de 8 peças, "quantas peças estão fora do lugar" e a soma das distâncias de Manhattan de cada peça são heurísticas clássicas.
`,
      r`
BFS is only right when all actions cost the same. On a road, each stretch has a length. We need a search that finds the path of **lowest total cost**.

## Uniform-cost search (Dijkstra)

Instead of a plain queue, we use a **priority queue** (a **heap**): the state with the **smallest accumulated cost** ¦g¦ always comes out first.

¦¦¦python
import heapq
queue: list[tuple[int, int]] = [(0, start)]       # (cost, state)
while len(queue) > 0:
    g, u = heapq.heappop(queue)
    if g > dist[u]:
        continue                                 # stale entry: we already found better
    for v, cost in neighbors[u]:
        if g + cost < dist[v]:
            dist[v] = g + cost
            heapq.heappush(queue, (g + cost, v))
¦¦¦

Each ¦heappush¦ and ¦heappop¦ costs ¦O(log n)¦. Tuples compare field by field, so the smallest ¦g¦ comes out first.

## The problem: walking blind

Uniform cost explores in all directions, including away from the goal. If we know more about the problem, we can go **straight** to it.

## Heuristic and A*

A **heuristic** ¦h(state)¦ is an **estimate** of the cost still left to the goal. On a grid, the **Manhattan distance** ¦|dr| + |dc|¦ (how many cells, ignoring walls) works.

**A\*** orders the queue by ¦f = g + h¦: the cost already spent plus the estimate of what is left.

¦¦¦python
f = g + abs(r - er) + abs(c - ec)
heapq.heappush(queue, (f, g, r, c))
¦¦¦

## When A* is optimal

If the heuristic **never overestimates** the real cost (it is **admissible**), A* finds the lowest-cost path while expanding far fewer states than uniform cost. Manhattan on a grid with 1-step moves is admissible. If the heuristic overestimates, A* can return a path that is not the best.

## Heuristic is knowledge

- ¦h = 0¦ for every state: A* becomes uniform cost (no knowledge).
- Exact ¦h¦: it goes straight to the goal.
- The closer to the real cost (without going over), the better.

For the 8-puzzle, "how many tiles are out of place" and the sum of each tile's Manhattan distances are classic heuristics.
`,
    ],
  ),
  prog(
    "py-i-custo",
    ["Caminho de menor custo", "Lowest-cost path"],
    60,
    [r`Leia ¦h w¦ e ¦h¦ linhas com ¦w¦ dígitos (de ¦1¦ a ¦9¦): o **custo de entrar** em cada casa (terreno). Partindo do canto superior esquerdo (o custo da casa inicial **não** conta), ande para cima, baixo, esquerda ou direita até o canto inferior direito. Mostre o **menor custo total** (busca de custo uniforme com ¦heapq¦).`, r`Read ¦h w¦ and ¦h¦ lines with ¦w¦ digits (from ¦1¦ to ¦9¦): the **cost of entering** each cell (terrain). Starting at the top-left corner (the start cell's cost does **not** count), move up, down, left or right to the bottom-right corner. Print the **lowest total cost** (uniform-cost search with ¦heapq¦).`],
    ["fila de tuplas (custo, r, c); ao tirar, ignore se custo > dist[r][c].", "queue of tuples (cost, r, c); when popping, skip it if cost > dist[r][c]."],
    [r`import heapq

h, w = map(int, input().split())
g = [input() for _ in range(h)]
INF = 10 ** 9
dist = [[INF] * w for _ in range(h)]
dist[0][0] = 0
fila: list[tuple[int, int, int]] = [(0, 0, 0)]
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
`, r`import heapq

h, w = map(int, input().split())
g = [input() for _ in range(h)]
INF = 10 ** 9
dist = [[INF] * w for _ in range(h)]
dist[0][0] = 0
queue: list[tuple[int, int, int]] = [(0, 0, 0)]
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
`],
    ["2 2\n19\n11\n", "3 3\n123\n456\n789\n", "1 1\n5\n", "4 4\n1911\n1191\n9119\n1111\n", "3 5\n11111\n99991\n11111\n"],
  ),
  prog(
    "py-i-astar",
    ["A* contra BFS", "A* versus BFS"],
    75,
    [r`Leia ¦h w¦ e o labirinto (¦#¦ parede, ¦.¦ livre, ¦S¦ início, ¦E¦ saída). Faça duas buscas:\n\n1. **BFS** (fila comum). Conte quantos estados foram **expandidos** (retirados da fila), parando **ao retirar** ¦E¦ (ele conta).\n2. **A\*** com heurística de **Manhattan**, fila de tuplas ¦(f, -g, r, c)¦ com ¦heapq¦ (o ¦-g¦ desempata a favor de quem já andou mais). Conte as expansões (ignore entradas velhas, com ¦g > dist¦), parando ao retirar ¦E¦ (ele conta).\n\nMostre ¦custo=3 bfs=10 astar=4¦ (o custo, as expansões da BFS e as do A*). Se não há caminho, ¦custo=-1¦ e as contagens são de quando a fila acabou.`, r`Read ¦h w¦ and the maze (¦#¦ wall, ¦.¦ free, ¦S¦ start, ¦E¦ exit). Do two searches:\n\n1. **BFS** (plain queue). Count how many states were **expanded** (taken from the queue), stopping **when ¦E¦ is taken** (it counts).\n2. **A\*** with **Manhattan** heuristic, queue of tuples ¦(f, -g, r, c)¦ with ¦heapq¦ (the ¦-g¦ breaks ties in favor of whoever has walked more). Count the expansions (ignore stale entries, with ¦g > dist¦), stopping when ¦E¦ is taken (it counts).\n\nPrint ¦custo=3 bfs=10 astar=4¦ (the cost, the BFS expansions and the A* ones). If there is no path, ¦custo=-1¦ and the counts are from when the queue ran out.`],
    ["Duas matrizes de distância, uma para cada busca; zere as contagens antes de cada uma.", "Two distance matrices, one for each search; reset the counters before each one."],
    [r`import heapq

h, w = map(int, input().split())
g = [input() for _ in range(h)]
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
sr = 0
sc = 0
er = 0
ec = 0
for i in range(h):
    for j in range(w):
        if g[i][j] == "S":
            sr = i
            sc = j
        if g[i][j] == "E":
            er = i
            ec = j
`, r`import heapq

h, w = map(int, input().split())
g = [input() for _ in range(h)]
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
sr = 0
sc = 0
er = 0
ec = 0
for i in range(h):
    for j in range(w):
        if g[i][j] == "S":
            sr = i
            sc = j
        if g[i][j] == "E":
            er = i
            ec = j
`],
    ["3 4\nS..#\n.#..\n...E\n", "5 5\nS....\n.....\n.....\n.....\n....E\n", "5 6\nS.#...\n..#.#.\n..#.#.\n....#E\n.##...\n", "3 3\nS#E\n.#.\n.#.\n", "1 6\nS....E\n"],
    { ms: 10000 },
  ),
  prog(
    "py-i-oito",
    ["Quebra-cabeça de 8 peças", "The 8-puzzle"],
    80,
    [r`Num tabuleiro 3×3 há as peças ¦1¦ a ¦8¦ e um espaço ¦0¦. Uma jogada desliza uma peça vizinha para o espaço. Leia o tabuleiro como **uma linha de 9 dígitos** (lido de cima para baixo, da esquerda para a direita), por exemplo ¦123456708¦. O objetivo é ¦123456780¦. Mostre o **menor número de jogadas**, ou ¦-1¦ se for impossível.\n\nUse BFS com um dicionário ¦dist: dict[str, int]¦ (o estado é o texto de 9 caracteres). Para os vizinhos, ache a posição do ¦0¦ e troque com as posições adjacentes (¦i - 3¦, ¦i + 3¦, ¦i - 1¦, ¦i + 1¦, sem sair do tabuleiro nem passar de uma linha para outra).`, r`On a 3×3 board there are tiles ¦1¦ to ¦8¦ and one blank ¦0¦. A move slides a neighboring tile into the blank. Read the board as **one line of 9 digits** (top to bottom, left to right), for example ¦123456708¦. The goal is ¦123456780¦. Print the **fewest moves**, or ¦-1¦ if it is impossible.\n\nUse BFS with a dictionary ¦dist: dict[str, int]¦ (the state is the 9-character string). For the neighbors, find the position of ¦0¦ and swap it with the adjacent positions (¦i - 3¦, ¦i + 3¦, ¦i - 1¦, ¦i + 1¦, without leaving the board or going from one row to another).`],
    ["Troque as letras com fatias: s[:a] + s[b] + s[a+1:b] + s[a] + s[b+1:] (com a < b).", "Swap the characters with slices: s[:a] + s[b] + s[a+1:b] + s[a] + s[b+1:] (with a < b)."],
    [r`inicio = input()
meta = "123456780"
dist: dict[str, int] = {inicio: 0}
fila = [inicio]
k = 0
`, r`start = input()
goal = "123456780"
dist: dict[str, int] = {start: 0}
queue = [start]
k = 0
`],
    ["123456708\n", "123456780\n", "123405678\n", "812743650\n", "123456870\n", "867254301\n"],
    { ms: 20000 },
  ),
  quiz("py-i-q-informada", ["Quiz: busca informada", "Quiz: informed search"], [
    choice(["Qual estrutura o custo uniforme usa no lugar da fila da BFS?", "Which structure does uniform cost use in place of the BFS queue?"], [["Uma fila de prioridade (heap)", "A priority queue (heap)"], ["Uma pilha", "A stack"], ["Um conjunto", "A set"], ["Uma matriz", "A matrix"]], 0, ["Sempre sai o estado de menor custo acumulado.", "The state with the lowest accumulated cost always comes out."]),
    choice(["No A*, a fila é ordenada por:", "In A*, the queue is ordered by:"], ["f = g + h", "f = g", "f = h", "f = g * h"], 0, ["g é o custo gasto e h a estimativa do que falta.", "g is the cost spent and h the estimate of what is left."]),
    choice(["O que é uma heurística **admissível**?", "What is an **admissible** heuristic?"], [["Nunca superestima o custo real até o objetivo", "It never overestimates the real cost to the goal"], ["Sempre dá o custo exato", "It always gives the exact cost"], ["É sempre zero", "It is always zero"], ["Sempre superestima", "It always overestimates"]], 0, ["Com ela, o A* acha o caminho de menor custo.", "With it, A* finds the lowest-cost path."]),
    choice(["Se h = 0 em todos os estados, o A* vira:", "If h = 0 in every state, A* becomes:"], [["Busca de custo uniforme", "Uniform-cost search"], ["Busca em profundidade", "Depth-first search"], ["Busca binária", "Binary search"], ["Nada: dá erro", "Nothing: it fails"]], 0, ["Sem conhecimento do problema, só resta o custo gasto.", "Without knowledge of the problem, only the cost spent is left."]),
    num(["Numa grade, você está em (1, 2) e o objetivo está em (4, 6). Quanto vale a distância de Manhattan?", "On a grid, you are at (1, 2) and the goal is at (4, 6). What is the Manhattan distance?"], 7, ["|4 - 1| + |6 - 2| = 3 + 4 = 7.", "|4 - 1| + |6 - 2| = 3 + 4 = 7."]),
  ]),
]);

export const jogos = mod("py-i-jogos", ["Jogos: minimax e poda alfa-beta", "Games: minimax and alpha-beta pruning"], [
  lesson(
    "py-i-l-minimax",
    ["Minimax", "Minimax"],
    [
      r`
Num jogo de dois jogadores, o que é bom para um é ruim para o outro. O computador precisa escolher a jogada pensando que **o adversário também joga bem**.

## A ideia do minimax

Chame um jogador de **MAX** (quer o maior valor) e o outro de **MIN** (quer o menor). Dê um valor às posições finais: ¦+1¦ se MAX ganhou, ¦-1¦ se MIN ganhou, ¦0¦ empate. Para as outras posições, o valor vem **de baixo para cima**:

- na vez de MAX: o **maior** valor entre os filhos;
- na vez de MIN: o **menor** valor entre os filhos.

¦¦¦python
def valor(tab, vez):
    if terminou(tab):
        return resultado(tab)
    melhor = -2 if vez == "X" else 2
    for casa in range(9):
        if tab[casa] == ".":
            tab[casa] = vez
            v = valor(tab, "O" if vez == "X" else "X")
            tab[casa] = "."           # desfaz a jogada
            melhor = max(melhor, v) if vez == "X" else min(melhor, v)
    return melhor
¦¦¦

O padrão **faz, recursa, desfaz** (tentativa e retrocesso) aparece em quase toda busca em jogos.

## Tamanho do problema

No jogo da velha são só uns 550 mil caminhos: o computador joga perfeitamente. No xadrez, cerca de ¦10¹²⁰¦: impossível olhar tudo. Programas de xadrez olham alguns lances à frente e usam uma **função de avaliação** (material, posição) para dar nota às posições do corte.

## Poda alfa-beta

Muitos ramos não **precisam** ser olhados. Suponha que MAX já tem uma jogada que vale 3. Ao olhar outra jogada e achar que MIN consegue responder com valor 2, MAX nem precisa ver o resto desse ramo: ele já sabe que não vai escolher essa.

Guardamos dois números: ¦alfa¦ (o melhor que MAX já garantiu) e ¦beta¦ (o melhor que MIN já garantiu). Quando ¦alfa >= beta¦, **corte**: o resto do ramo é ignorado. O resultado é **exatamente o mesmo** do minimax, com bem menos trabalho; com boa ordem das jogadas, a profundidade que dá para olhar quase **dobra**.
`,
      r`
In a two-player game, what is good for one is bad for the other. The computer has to choose its move thinking that **the opponent also plays well**.

## The minimax idea

Call one player **MAX** (wants the largest value) and the other **MIN** (wants the smallest). Give a value to the final positions: ¦+1¦ if MAX won, ¦-1¦ if MIN won, ¦0¦ draw. For the other positions, the value comes **from the bottom up**:

- on MAX's turn: the **largest** value among the children;
- on MIN's turn: the **smallest** value among the children.

¦¦¦python
def value(board, turn):
    if finished(board):
        return result(board)
    best = -2 if turn == "X" else 2
    for cell in range(9):
        if board[cell] == ".":
            board[cell] = turn
            v = value(board, "O" if turn == "X" else "X")
            board[cell] = "."           # undo the move
            best = max(best, v) if turn == "X" else min(best, v)
    return best
¦¦¦

The **do, recurse, undo** pattern (try and backtrack) shows up in almost every game search.

## Size of the problem

In tic-tac-toe there are only about 550 thousand paths: the computer plays perfectly. In chess, about ¦10¹²⁰¦: impossible to look at everything. Chess programs look a few moves ahead and use an **evaluation function** (material, position) to score the positions at the cutoff.

## Alpha-beta pruning

Many branches do **not need** to be looked at. Suppose MAX already has a move worth 3. When looking at another move and finding that MIN can answer with value 2, MAX does not even need to see the rest of that branch: it already knows it will not choose it.

We keep two numbers: ¦alpha¦ (the best MAX has already guaranteed) and ¦beta¦ (the best MIN has already guaranteed). When ¦alpha >= beta¦, **cut**: the rest of the branch is ignored. The result is **exactly the same** as minimax, with far less work; with good move ordering, the depth you can look at almost **doubles**.
`,
    ],
  ),
  prog(
    "py-i-velha",
    ["Jogo da velha perfeito", "Perfect tic-tac-toe"],
    75,
    [r`Leia um tabuleiro do jogo da velha em **uma linha de 9 caracteres** (¦X¦, ¦O¦ ou ¦.¦ para vazio, lido por linhas) e de quem é a vez (¦X¦ ou ¦O¦, na linha seguinte). Os dois jogam **perfeitamente**. Mostre o resultado: ¦X¦ se X ganha, ¦O¦ se O ganha, ¦empate¦.\n\nValores: ¦+1¦ (X ganhou), ¦-1¦ (O ganhou), ¦0¦ (empate; tabuleiro cheio). X maximiza, O minimiza. Verifique as 8 linhas vencedoras.`, r`Read a tic-tac-toe board as **one line of 9 characters** (¦X¦, ¦O¦ or ¦.¦ for empty, read by rows) and whose turn it is (¦X¦ or ¦O¦, on the next line). Both play **perfectly**. Print the result: ¦X¦ if X wins, ¦O¦ if O wins, ¦empate¦ (draw).\n\nValues: ¦+1¦ (X won), ¦-1¦ (O won), ¦0¦ (draw; full board). X maximizes, O minimizes. Check the 8 winning lines.`],
    ["Faz, recursa, desfaz: tab[i] = vez; v = valor(...); tab[i] = \".\".", "Do, recurse, undo: board[i] = turn; v = value(...); board[i] = \".\"."],
    [r`LINHAS = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]


def vencedor(t: list[str]):
    for a, b, c in LINHAS:
        if t[a] != "." and t[a] == t[b] and t[b] == t[c]:
            return t[a]
    return "."


tab = list(input())
vez = input()
`, r`LINHAS = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]


def vencedor(t: list[str]):
    for a, b, c in LINHAS:
        if t[a] != "." and t[a] == t[b] and t[b] == t[c]:
            return t[a]
    return "."


tab = list(input())
vez = input()
`],
    ["XO.OX....\nX\n", ".........\nX\n", "XX.OO....\nX\n", "XX.OO....\nO\n", "XOXOXO.O.\nX\n", "XOXXOO...\nO\n"],
    { ms: 20000 },
  ),
  prog(
    "py-i-nim",
    ["Subtração de 1 a 3", "Subtraction game"],
    50,
    [r`Há ¦n¦ palitos. Cada jogador, na sua vez, retira **1, 2 ou 3** palitos. Quem retira o **último** palito **ganha**. Os dois jogam perfeitamente e o primeiro a jogar é o jogador A. Leia ¦n¦ e mostre ¦A¦ ou ¦B¦, o vencedor.\n\nUse programação dinâmica sobre a ideia do minimax: uma posição é **ganhadora** se existe uma jogada que leva a uma posição **perdedora** para o adversário. Mostre também, na linha seguinte, para ¦n¦ ≤ 12, a lista das posições ganhadoras de ¦0¦ até ¦n¦ como ¦G¦ (ganha) ou ¦P¦ (perde), em um texto de ¦n + 1¦ letras.`, r`There are ¦n¦ sticks. Each player, on their turn, takes **1, 2 or 3** sticks. Whoever takes the **last** stick **wins**. Both play perfectly and the first to play is player A. Read ¦n¦ and print ¦A¦ or ¦B¦, the winner.\n\nUse dynamic programming over the minimax idea: a position is **winning** if there is a move that leads to a **losing** position for the opponent. Also print, on the next line, for ¦n¦ ≤ 12, the list of positions from ¦0¦ to ¦n¦ as ¦G¦ (wins) or ¦P¦ (loses), as a text of ¦n + 1¦ letters.`],
    ["ganha[0] = False. ganha[i] = verdadeiro se algum ganha[i - k] (k = 1..3) for falso.", "wins[0] = False. wins[i] = true if some wins[i - k] (k = 1..3) is false."],
    [r`n = int(input())
ganha = [False] * (n + 1)
`, r`n = int(input())
wins = [False] * (n + 1)
`],
    ["1\n", "4\n", "7\n", "12\n", "10\n", "5\n"],
  ),
  prog(
    "py-i-alfabeta",
    ["Poda alfa-beta", "Alpha-beta pruning"],
    80,
    [r`Uma árvore binária de jogo com **profundidade ¦d¦** tem ¦2^d¦ folhas com valores. Leia ¦d¦ e depois os ¦2^d¦ valores das folhas (na mesma linha, da esquerda para a direita). A raiz é de **MAX**; os níveis alternam MAX, MIN, MAX... Mostre ¦valor=… minimax=… alfabeta=…¦: o valor da raiz e **quantas folhas** cada algoritmo avaliou.\n\nO minimax avalia todas (¦2^d¦). Na poda, depois de calcular um filho, atualize ¦alfa¦ (em MAX) ou ¦beta¦ (em MIN) e pare o laço quando ¦alfa >= beta¦. Os dois devem dar o **mesmo valor**. Os filhos são visitados da esquerda para a direita.`, r`A binary game tree of **depth ¦d¦** has ¦2^d¦ leaves with values. Read ¦d¦ and then the ¦2^d¦ leaf values (on the same line, left to right). The root is **MAX**; the levels alternate MAX, MIN, MAX... Print ¦valor=… minimax=… alfabeta=…¦: the root's value and **how many leaves** each algorithm evaluated.\n\nMinimax evaluates all of them (¦2^d¦). In pruning, after computing a child, update ¦alpha¦ (at MAX) or ¦beta¦ (at MIN) and stop the loop when ¦alpha >= beta¦. Both must give the **same value**. The children are visited left to right.`],
    ["Funções recursivas (indice, profundidade, é_max, alfa, beta); um contador global de folhas para cada.", "Recursive functions (index, depth, is_max, alpha, beta); one global leaf counter for each."],
    [r`d = int(input())
folhas = list(map(int, input().split()))
cont = 0
`, r`d = int(input())
folhas = list(map(int, input().split()))
cont = 0
`],
    ["2\n3 5 2 9\n", "3\n3 5 6 9 1 2 0 -1\n", "1\n4 7\n", "3\n1 2 3 4 5 6 7 8\n", "4\n5 3 6 7 2 1 8 9 4 4 3 2 6 7 8 1\n", "4\n9 8 7 6 5 4 3 2 1 0 -1 -2 -3 -4 -5 -6\n"],
  ),
  quiz("py-i-q-jogos", ["Quiz: jogos", "Quiz: games"], [
    choice(["No minimax, o que faz o jogador MIN em cada posição?", "In minimax, what does the MIN player do at each position?"], [["Escolhe o filho de menor valor", "It picks the child with the smallest value"], ["Escolhe o filho de maior valor", "It picks the child with the largest value"], ["Escolhe um filho ao acaso", "It picks a random child"], ["Não joga", "It does not play"]], 0, ["MIN tenta deixar o valor o mais baixo possível para MAX.", "MIN tries to leave the value as low as possible for MAX."]),
    choice(["O que o padrão \"faz, recursa, desfaz\" garante?", "What does the \"do, recurse, undo\" pattern ensure?"], [["Que o tabuleiro volta ao que era depois de testar cada jogada", "That the board goes back to what it was after testing each move"], ["Que o programa é mais rápido", "That the program is faster"], ["Que o jogo termina em empate", "That the game ends in a draw"], ["Nada", "Nothing"]], 0, ["Sem desfazer, uma jogada de teste ficaria no tabuleiro.", "Without undoing, a test move would stay on the board."]),
    choice(["A poda alfa-beta muda o valor que o minimax devolve para a raiz?", "Does alpha-beta pruning change the value minimax returns for the root?"], [["Não: o valor é o mesmo, só se olha menos", "No: the value is the same, it just looks at less"], ["Sim, fica um pouco pior", "Yes, it gets a bit worse"], ["Sim, fica melhor", "Yes, it gets better"], ["Depende do jogo", "It depends on the game"]], 0, ["Os ramos cortados nunca poderiam mudar a decisão.", "The pruned branches could never change the decision."]),
    choice(["Por que o computador não joga xadrez como joga a velha (olhando tudo)?", "Why does the computer not play chess the way it plays tic-tac-toe (looking at everything)?"], [["Há jogos demais (cerca de 10^120): usa profundidade limitada e uma função de avaliação", "There are too many games (about 10^120): it uses limited depth and an evaluation function"], ["O xadrez é mais fácil", "Chess is easier"], ["Falta memória de vídeo", "There is not enough video memory"], ["Porque as peças se movem", "Because the pieces move"]], 0, ["Olha alguns lances e dá nota à posição do corte.", "It looks a few moves ahead and scores the position at the cutoff."]),
    num(["No jogo de subtração (retirar 1 a 3, quem tira o último ganha), para qual valor de n o primeiro jogador perde pela primeira vez, depois do 0?", "In the subtraction game (take 1 to 3, whoever takes the last wins), for which value of n does the first player lose for the first time, after 0?"], 4, ["Com 1, 2 ou 3 palitos o primeiro leva todos. Com 4, qualquer jogada deixa 1, 2 ou 3 para o rival, que ganha.", "With 1, 2 or 3 sticks the first player takes them all. With 4, any move leaves 1, 2 or 3 for the opponent, who wins."]),
  ]),
]);
