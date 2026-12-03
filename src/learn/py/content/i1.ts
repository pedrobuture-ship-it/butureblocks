import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const agentes = mod("py-i-agentes", ["Agentes e busca", "Agents and search"], [
  lesson(
    "py-i-l-agentes",
    ["O que é um agente de IA", "What an AI agent is"],
    [
      r`
Na IA clássica, um **agente** é qualquer coisa que **percebe** um ambiente e **age** para atingir um objetivo: um robô aspirador, um programa de xadrez, um motorista automático.

Muitos problemas se descrevem sempre com as mesmas peças. É a **formulação de um problema de busca**:

- **Estado**: uma "foto" da situação (as posições das peças no tabuleiro).
- **Estado inicial**: de onde se parte.
- **Ações**: o que se pode fazer em cada estado.
- **Transição**: para qual estado cada ação leva.
- **Teste de objetivo**: este estado resolve o problema?
- **Custo**: quanto custa cada ação (muitas vezes 1).

Uma **solução** é a sequência de ações do estado inicial até um objetivo. Resolver = **procurar** no **espaço de estados**, que é um grafo: estados são vértices e ações são arestas. Você já sabe percorrer grafos!

## Exemplo: os dois jarros

Dois jarros com capacidades 3 e 5 litros, sem marcação. Como medir exatamente 4 litros? O estado é o par ¦(a, b)¦ de litros em cada jarro. As ações: encher um, esvaziar um, despejar um no outro.

## Busca em largura (BFS) como solucionador

¦¦¦python
fila = [estado_inicial]
distancia = {estado_inicial: 0}     # também serve de "já visitado"
while fila: ...
¦¦¦

A BFS expande os estados do mais perto para o mais longe; a primeira vez que encontra um objetivo, o caminho tem o **menor número de ações**. Ela é **completa** (acha solução se existir) e **ótima** (quando todas as ações custam o mesmo), mas guarda muitos estados na memória.

## Busca em profundidade (DFS)

Mergulha o mais fundo possível antes de voltar. Usa pouca memória, mas **não garante o menor caminho** e pode se perder em caminhos enormes. Guardar os estados já visitados evita andar em círculos.

## Comparando

| | BFS | DFS |
|---|---|---|
| Menor caminho | sim | não |
| Memória | muita | pouca |
| Estrutura | fila | pilha |
`,
      r`
In classical AI, an **agent** is anything that **perceives** an environment and **acts** to reach a goal: a robot vacuum, a chess program, an automatic driver.

Many problems are described with the same pieces. This is the **formulation of a search problem**:

- **State**: a "snapshot" of the situation (the positions of the pieces on the board).
- **Initial state**: where you start.
- **Actions**: what can be done in each state.
- **Transition**: which state each action leads to.
- **Goal test**: does this state solve the problem?
- **Cost**: how much each action costs (often 1).

A **solution** is the sequence of actions from the initial state to a goal. Solving = **searching** the **state space**, which is a graph: states are vertices and actions are edges. You already know how to walk graphs!

## Example: the two jugs

Two jugs with capacities 3 and 5 liters, with no markings. How do you measure exactly 4 liters? The state is the pair ¦(a, b)¦ of liters in each jug. The actions: fill one, empty one, pour one into the other.

## Breadth-first search (BFS) as a solver

¦¦¦python
queue = [initial_state]
distance = {initial_state: 0}       # also serves as "already visited"
while queue: ...
¦¦¦

BFS expands states from nearest to farthest; the first time it finds a goal, the path has the **fewest actions**. It is **complete** (it finds a solution if one exists) and **optimal** (when all actions cost the same), but it keeps many states in memory.

## Depth-first search (DFS)

Dives as deep as possible before backing up. Uses little memory, but **does not guarantee the shortest path** and can get lost in huge paths. Keeping the visited states avoids walking in circles.

## Comparing

| | BFS | DFS |
|---|---|---|
| Shortest path | yes | no |
| Memory | a lot | little |
| Structure | queue | stack |
`,
    ],
  ),
  prog(
    "py-i-jarros",
    ["Os dois jarros", "The two jugs"],
    55,
    [r`Leia ¦a b alvo¦: as capacidades de dois jarros e a quantidade desejada. Cada ação conta 1: **encher** um jarro, **esvaziar** um jarro ou **despejar** um no outro até esvaziar o de origem ou encher o de destino. Mostre o **menor número de ações** para que algum jarro fique com exatamente ¦alvo¦ litros, ou ¦-1¦ se for impossível.\n\nEstado: ¦(x, y)¦ com ¦0 <= x <= a¦ e ¦0 <= y <= b¦. Use BFS com uma matriz de distâncias ¦dist[x][y]¦ (¦-1¦ = não visitado).`, r`Read ¦a b target¦: the capacities of two jugs and the desired amount. Each action counts 1: **fill** a jug, **empty** a jug or **pour** one into the other until the source is empty or the destination is full. Print the **fewest actions** for some jug to hold exactly ¦target¦ liters, or ¦-1¦ if it is impossible.\n\nState: ¦(x, y)¦ with ¦0 <= x <= a¦ and ¦0 <= y <= b¦. Use BFS with a distance matrix ¦dist[x][y]¦ (¦-1¦ = not visited).`],
    ["Os vizinhos de (x, y): (a, y), (x, b), (0, y), (x, 0) e os dois despejos.", "The neighbors of (x, y): (a, y), (x, b), (0, y), (x, 0) and the two pours."],
    [r`a, b, alvo = map(int, input().split())
dist = [[-1] * (b + 1) for _ in range(a + 1)]
dist[0][0] = 0
fila: list[tuple[int, int]] = [(0, 0)]
i = 0
`, r`a, b, alvo = map(int, input().split())
dist = [[-1] * (b + 1) for _ in range(a + 1)]
dist[0][0] = 0
fila: list[tuple[int, int]] = [(0, 0)]
i = 0
`],
    ["3 5 4\n", "3 5 1\n", "2 4 3\n", "4 9 6\n", "5 5 0\n", "1 7 7\n", "6 10 8\n"],
  ),
  prog(
    "py-i-labirinto",
    ["Saindo do labirinto", "Leaving the maze"],
    60,
    [r`Leia ¦h w¦ e as ¦h¦ linhas de um labirinto: ¦#¦ parede, ¦.¦ livre, ¦S¦ início, ¦E¦ saída. O agente anda uma casa para cima, baixo, esquerda ou direita. Mostre o **menor número de passos** de ¦S¦ até ¦E¦, ou ¦-1¦ se não houver caminho.`, r`Read ¦h w¦ and the ¦h¦ rows of a maze: ¦#¦ wall, ¦.¦ free, ¦S¦ start, ¦E¦ exit. The agent moves one cell up, down, left or right. Print the **fewest steps** from ¦S¦ to ¦E¦, or ¦-1¦ if there is no path.`],
    ["Os quatro movimentos: dr = [-1, 1, 0, 0] e dc = [0, 0, -1, 1].", "The four moves: dr = [-1, 1, 0, 0] and dc = [0, 0, -1, 1]."],
    [r`h, w = map(int, input().split())
g = [input() for _ in range(h)]
dist = [[-1] * w for _ in range(h)]
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
fila: list[tuple[int, int]] = []
er = 0
ec = 0
for i in range(h):
    for j in range(w):
        if g[i][j] == "S":
            dist[i][j] = 0
            fila.append((i, j))
        if g[i][j] == "E":
            er = i
            ec = j
`, r`h, w = map(int, input().split())
g = [input() for _ in range(h)]
dist = [[-1] * w for _ in range(h)]
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
queue: list[tuple[int, int]] = []
er = 0
ec = 0
for i in range(h):
    for j in range(w):
        if g[i][j] == "S":
            dist[i][j] = 0
            queue.append((i, j))
        if g[i][j] == "E":
            er = i
            ec = j
`],
    ["3 4\nS..#\n.#..\n...E\n", "3 3\nS#E\n.#.\n.#.\n", "1 5\nS...E\n", "4 5\nS.#..\n..#.#\n#...#\n..#.E\n", "2 2\nSE\n..\n"],
  ),
  prog(
    "py-i-travessia",
    ["Travessia do rio", "River crossing"],
    65,
    [r`Três missionários e três canibais querem atravessar um rio num barco que leva **1 ou 2** pessoas (o barco não anda vazio). Em nenhuma margem pode haver mais canibais que missionários **se houver algum missionário ali** (senão eles são comidos).\n\nEstado: ¦(m, c, b)¦ = missionários e canibais na margem esquerda e ¦b¦ = 1 se o barco está na esquerda. Leia ¦n¦ (a quantidade de cada, em vez de 3) e mostre o **menor número de travessias**, ou ¦-1¦ se for impossível. (Com 3 a resposta é 11; com 4, não tem solução com barco de 2.)`, r`Three missionaries and three cannibals want to cross a river in a boat that carries **1 or 2** people (the boat does not travel empty). On no bank may there be more cannibals than missionaries **if there is at least one missionary there** (otherwise they are eaten).\n\nState: ¦(m, c, b)¦ = missionaries and cannibals on the left bank and ¦b¦ = 1 if the boat is on the left. Read ¦n¦ (the amount of each, instead of 3) and print the **fewest crossings**, or ¦-1¦ if it is impossible. (With 3 the answer is 11; with 4, there is no solution with a boat of 2.)`],
    ["Uma função segura(m, c, n) confere as duas margens; o barco leva (dm, dc) com 1 <= dm + dc <= 2. A matriz guarda o estado (m, c, b) em dist[m][2 * c + b].", "A function safe(m, c, n) checks both banks; the boat carries (dm, dc) with 1 <= dm + dc <= 2. The matrix stores the state (m, c, b) in dist[m][2 * c + b]."],
    [r`n = int(input())


def segura(m, c, n):
    # confira as duas margens
    return True


dist = [[-1] * (2 * n + 2) for _ in range(n + 1)]   # dist[m][2 * c + b]
`, r`n = int(input())


def segura(m, c, n):
    # check both banks
    return True


dist = [[-1] * (2 * n + 2) for _ in range(n + 1)]   # dist[m][2 * c + b]
`],
    ["3\n", "1\n", "2\n", "4\n", "5\n"],
  ),
  quiz("py-i-q-agentes", ["Quiz: agentes e busca", "Quiz: agents and search"], [
    choice(["O que é o **espaço de estados** de um problema de busca?", "What is the **state space** of a search problem?"], [["O grafo cujos vértices são os estados e cujas arestas são as ações", "The graph whose vertices are the states and whose edges are the actions"], ["A memória do computador", "The computer's memory"], ["A lista de ações do agente", "The agent's list of actions"], ["O tamanho do tabuleiro", "The size of the board"]], 0, ["Resolver o problema é procurar um caminho nesse grafo.", "Solving the problem is searching for a path in that graph."]),
    choice(["Todas as ações custam 1. Qual busca garante o caminho com menos ações?", "All actions cost 1. Which search guarantees the path with the fewest actions?"], ["BFS", "DFS", "Nenhuma das duas", "As duas"], 0, ["A BFS expande por camadas de distância.", "BFS expands in layers of distance."]),
    choice(["Por que guardar os estados já visitados?", "Why keep the visited states?"], [["Para não andar em círculos e não repetir trabalho", "So you do not walk in circles or repeat work"], ["Para a busca ficar menos completa", "To make the search less complete"], ["Porque o Python exige", "Because Python requires it"], ["Para usar menos memória", "To use less memory"]], 0, ["Sem isso, a busca pode nunca terminar quando há ciclos.", "Without it, the search may never finish when there are cycles."]),
    choice(["Qual a principal desvantagem da BFS?", "What is the main disadvantage of BFS?"], [["Guarda muitos estados na memória", "It keeps many states in memory"], ["Não acha o menor caminho", "It does not find the shortest path"], ["Não é completa", "It is not complete"], ["Só funciona em árvores", "It only works on trees"]], 0, ["A fronteira da BFS cresce rápido.", "The BFS frontier grows fast."]),
    num(["No problema dos jarros 3 e 5 com alvo 4, o estado inicial é (0, 0). Quantos estados diferentes existem no total (todos os pares possíveis)?", "In the 3 and 5 jug problem with target 4, the initial state is (0, 0). How many different states exist in total (all possible pairs)?"], 24, ["Os valores de x vão de 0 a 3 (4 opções) e os de y de 0 a 5 (6 opções): 4 × 6 = 24.", "x goes from 0 to 3 (4 options) and y from 0 to 5 (6 options): 4 × 6 = 24."]),
  ]),
]);
