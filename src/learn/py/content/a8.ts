import { choice, lab, lesson, mod, num, prog, quiz, r } from "../h";

export const tecnicas = mod("py-a-tecnicas", ["Técnicas: memória, guloso e grafos", "Techniques: memory, greedy and graphs"], [
  lesson(
    "py-a-l-dp",
    ["Programação dinâmica", "Dynamic programming"],
    [
      r`
Veja o Fibonacci recursivo:

¦¦¦python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
¦¦¦

¦fib(40)¦ faz **mais de 300 milhões de chamadas**, porque calcula o mesmo valor muitas e muitas vezes (¦fib(38)¦ aparece dentro de ¦fib(39)¦ e de ¦fib(40)¦…). O custo cresce como ¦O(2ⁿ)¦.

## Memória (memoização)

Guarde o que já foi calculado:

¦¦¦python
memo: dict[int, int] = {}

def fib(n):
    if n < 2:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]
¦¦¦

Cada valor é calculado **uma vez só**: ¦O(n)¦. De 300 milhões de chamadas para 79.

## Tabela (de baixo para cima)

Em vez de recursão, preencha uma lista começando pelos casos pequenos:

¦¦¦python
dp = [0] * (n + 1)
dp[1] = 1
for i in range(2, n + 1):
    dp[i] = dp[i - 1] + dp[i - 2]
¦¦¦

## A receita

1. **Subproblemas**: o problema grande se quebra em versões menores do mesmo problema? (menor número de moedas para o valor ¦v¦ usa o menor número para valores menores.)
2. **Estado**: o que identifica um subproblema? (o valor ¦v¦; ou o par ¦(i, j)¦.)
3. **Transição**: como o estado se calcula a partir de estados menores? (¦dp[v] = min(dp[v - moeda] + 1)¦.)
4. **Casos base** e **ordem** de preenchimento.

Mochila, maior subsequência comum, distância entre textos (a "correção ortográfica" do celular): tudo isso são tabelas assim.
`,
      r`
Look at the recursive Fibonacci:

¦¦¦python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
¦¦¦

¦fib(40)¦ makes **more than 300 million calls**, because it computes the same value again and again (¦fib(38)¦ shows up inside ¦fib(39)¦ and inside ¦fib(40)¦…). The cost grows like ¦O(2ⁿ)¦.

## Memory (memoization)

Keep what has already been computed:

¦¦¦python
memo: dict[int, int] = {}

def fib(n):
    if n < 2:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]
¦¦¦

Each value is computed **only once**: ¦O(n)¦. From 300 million calls down to 79.

## Table (bottom up)

Instead of recursion, fill a list starting from the small cases:

¦¦¦python
dp = [0] * (n + 1)
dp[1] = 1
for i in range(2, n + 1):
    dp[i] = dp[i - 1] + dp[i - 2]
¦¦¦

## The recipe

1. **Subproblems**: does the big problem break into smaller versions of the same problem? (the fewest coins for value ¦v¦ uses the fewest for smaller values.)
2. **State**: what identifies a subproblem? (the value ¦v¦; or the pair ¦(i, j)¦.)
3. **Transition**: how is the state computed from smaller states? (¦dp[v] = min(dp[v - coin] + 1)¦.)
4. **Base cases** and the **order** of filling.

Knapsack, longest common subsequence, edit distance (your phone's "spell check"): all of these are tables like this.
`,
    ],
  ),
  lesson(
    "py-a-l-guloso",
    ["Algoritmos gulosos", "Greedy algorithms"],
    [
      r`
Um algoritmo **guloso** escolhe, a cada passo, a opção que parece **melhor agora**, e nunca volta atrás.

## Troco com moedas de 1, 5, 10, 25

Para dar 63 centavos: pegue a maior moeda que cabe (25, 25), depois a próxima (10), e assim por diante: ¦25+25+10+1+1+1¦. Rápido e certo.

Mas **nem sempre o guloso acerta**. Com moedas ¦1, 3, 4¦ e valor 6, o guloso pega ¦4+1+1¦ (3 moedas), mas o melhor é ¦3+3¦ (2 moedas). Nesse caso a programação dinâmica resolve.

## Quando o guloso funciona: escolha de intervalos

Dadas várias reuniões ¦(início, fim)¦, qual o maior número que cabe numa sala sem sobreposição?

A escolha gulosa certa: ordene pelo **fim** e pegue sempre a que **termina primeiro** e não bate com a anterior. (Pegar a que começa primeiro, ou a mais curta, **não** funciona sempre.)

¦¦¦python
iv.sort()                    # pares (fim, início): ordena pelo fim
ultimo = -1
for fim, inicio in iv:
    if inicio >= ultimo:     # cabe depois da última escolhida
        cont += 1
        ultimo = fim
¦¦¦

## Como saber se o guloso vale

Procure um **argumento de troca**: "se uma solução ótima não usa a minha escolha gulosa, posso trocar e ela não piora". Sem isso, desconfie e teste com casos pequenos contra uma solução que tenta tudo.

Custo típico: **ordenar** (¦O(n log n)¦) e depois um passe (¦O(n)¦).
`,
      r`
A **greedy** algorithm chooses, at each step, the option that looks **best right now**, and never goes back.

## Change with coins of 1, 5, 10, 25

To give 63 cents: take the largest coin that fits (25, 25), then the next (10), and so on: ¦25+25+10+1+1+1¦. Fast and right.

But **greedy is not always right**. With coins ¦1, 3, 4¦ and value 6, greedy takes ¦4+1+1¦ (3 coins), but the best is ¦3+3¦ (2 coins). In that case dynamic programming solves it.

## When greedy works: choosing intervals

Given several meetings ¦(start, end)¦, what is the largest number that fits in one room with no overlap?

The right greedy choice: sort by **end** and always take the one that **ends first** and does not clash with the previous one. (Taking the one that starts first, or the shortest, does **not** always work.)

¦¦¦python
iv.sort()                    # pairs (end, start): sorts by end
last = -1
for end, start in iv:
    if start >= last:        # fits after the last chosen one
        count += 1
        last = end
¦¦¦

## How to know greedy is valid

Look for an **exchange argument**: "if an optimal solution does not use my greedy choice, I can swap it in and it does not get worse". Without that, be suspicious and test small cases against a solution that tries everything.

Typical cost: **sorting** (¦O(n log n)¦) and then one pass (¦O(n)¦).
`,
    ],
  ),
  lesson(
    "py-a-l-grafos",
    ["Grafos: BFS e componentes", "Graphs: BFS and components"],
    [
      r`
Um **grafo** é um conjunto de **vértices** (pontos) ligados por **arestas** (linhas): cidades e estradas, pessoas e amizades, páginas e links.

## Lista de adjacência

Para cada vértice, a lista dos seus vizinhos:

¦¦¦python
n = 5
adj: list[list[int]] = [[] for _ in range(n)]
for a, b in [(0, 1), (0, 2), (1, 3), (3, 4)]:
    adj[a].append(b)
    adj[b].append(a)          # estrada de mão dupla
¦¦¦

## Busca em largura (BFS)

Visita os vértices **do mais perto para o mais longe**, usando uma **fila**. Por isso, em um grafo sem pesos, ela dá o **menor caminho** (menos arestas).

¦¦¦python
dist = [-1] * n
dist[s] = 0
fila = [s]
i = 0                         # cabeça da fila: evita o custo de .pop(0)
while i < len(fila):
    u = fila[i]
    i += 1
    for v in adj[u]:
        if dist[v] == -1:     # ainda não visitado
            dist[v] = dist[u] + 1
            fila.append(v)
¦¦¦

Cada vértice entra na fila uma vez e cada aresta é olhada duas vezes: ¦O(V + E)¦.

## Busca em profundidade (DFS) e componentes

A DFS vai **o mais fundo possível** antes de voltar: usa uma **pilha** (a recursão faz isso sozinha, ou uma lista com ¦.pop()¦). Com ela, descobrimos os **componentes conexos**: grupos de vértices que se alcançam. Para cada vértice ainda não visitado, comece uma busca e marque tudo que ela alcança: cada busca nova é um componente novo.

## BFS ou DFS?

- Menor caminho sem pesos: **BFS**.
- "Dá para chegar?", componentes, ciclos, ordem de tarefas: **DFS** (ou BFS, tanto faz).
`,
      r`
A **graph** is a set of **vertices** (points) joined by **edges** (lines): cities and roads, people and friendships, pages and links.

## Adjacency list

For each vertex, the list of its neighbors:

¦¦¦python
n = 5
adj: list[list[int]] = [[] for _ in range(n)]
for a, b in [(0, 1), (0, 2), (1, 3), (3, 4)]:
    adj[a].append(b)
    adj[b].append(a)          # two-way road
¦¦¦

## Breadth-first search (BFS)

Visits the vertices **from nearest to farthest**, using a **queue**. That is why, in an unweighted graph, it gives the **shortest path** (fewest edges).

¦¦¦python
dist = [-1] * n
dist[s] = 0
queue = [s]
i = 0                         # head of the queue: avoids the cost of .pop(0)
while i < len(queue):
    u = queue[i]
    i += 1
    for v in adj[u]:
        if dist[v] == -1:     # not visited yet
            dist[v] = dist[u] + 1
            queue.append(v)
¦¦¦

Each vertex enters the queue once and each edge is looked at twice: ¦O(V + E)¦.

## Depth-first search (DFS) and components

DFS goes **as deep as possible** before backing up: it uses a **stack** (recursion does this by itself, or a list with ¦.pop()¦). With it we find the **connected components**: groups of vertices that can reach each other. For each vertex not yet visited, start a search and mark everything it reaches: each new search is a new component.

## BFS or DFS?

- Shortest path without weights: **BFS**.
- "Can I get there?", components, cycles, task order: **DFS** (or BFS, either).
`,
    ],
  ),
  prog(
    "py-a-fib-memo",
    ["Fibonacci com memória", "Fibonacci with memory"],
    45,
    [r`Leia ¦n¦ (0 a 90). Calcule ¦fib(n)¦ com **recursão e memória** (um dicionário) e mostre o resultado e **quantas vezes a função foi chamada**: ¦fib=... chamadas=...¦.\n\nSem memória, ¦fib(40)¦ faz mais de 300 milhões de chamadas. Com memória, só ¦2n - 1¦.`, r`Read ¦n¦ (0 to 90). Compute ¦fib(n)¦ with **recursion and memory** (a dictionary) and print the result and **how many times the function was called**: ¦fib=... chamadas=...¦.\n\nWithout memory, ¦fib(40)¦ makes over 300 million calls. With memory, only ¦2n - 1¦.`],
    ["Antes de calcular, confira se n está em memo; depois de calcular, guarde.", "Before computing, check whether n is in memo; after computing, store it."],
    [r`memo: dict[int, int] = {}
chamadas = 0


def fib(n):
    global chamadas
    chamadas += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


n = int(input())
resultado = fib(n)
print(f"fib={resultado} chamadas={chamadas}")
`, r`memo: dict[int, int] = {}
chamadas = 0


def fib(n):
    global chamadas
    chamadas += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


n = int(input())
resultado = fib(n)
print(f"fib={resultado} chamadas={chamadas}")
`],
    ["10\n", "0\n", "1\n", "30\n", "90\n"],
  ),
  prog(
    "py-a-troco-min",
    ["Menor número de moedas", "Fewest coins"],
    55,
    [r`Leia ¦n¦, as ¦n¦ moedas disponíveis (na mesma linha, quantidade ilimitada de cada) e um ¦valor¦. Mostre o **menor número de moedas** que somam o valor, ou ¦-1¦ se for impossível.\n\nPor exemplo, com moedas ¦1 3 4¦ e valor ¦6¦ a resposta é ¦2¦ (3+3), e o método guloso erraria (4+1+1).\n\nUse programação dinâmica: ¦dp[v]¦ = menor número de moedas para o valor ¦v¦.`, r`Read ¦n¦, the ¦n¦ available coins (on the same line, unlimited quantity of each) and a ¦value¦. Print the **fewest coins** that add up to the value, or ¦-1¦ if it is impossible.\n\nFor example, with coins ¦1 3 4¦ and value ¦6¦ the answer is ¦2¦ (3+3), and the greedy method would be wrong (4+1+1).\n\nUse dynamic programming: ¦dp[v]¦ = fewest coins for the value ¦v¦.`],
    ["dp[0] = 0; dp[v] = menor entre dp[v - m] + 1 para cada moeda m <= v.", "dp[0] = 0; dp[v] = the smallest of dp[v - m] + 1 for each coin m <= v."],
    [r`n = int(input())
moedas = list(map(int, input().split()))
valor = int(input())
INF = 10 ** 9
dp = [INF] * (valor + 1)
dp[0] = 0
`, r`n = int(input())
moedas = list(map(int, input().split()))
valor = int(input())
INF = 10 ** 9
dp = [INF] * (valor + 1)
dp[0] = 0
`],
    ["3\n1 3 4\n6\n", "3\n1 5 10\n28\n", "2\n5 10\n3\n", "1\n7\n0\n", "4\n2 5 10 25\n63\n"],
  ),
  prog(
    "py-a-mochila",
    ["Problema da mochila", "The knapsack problem"],
    65,
    [r`Você tem uma mochila que aguenta ¦cap¦ de peso e ¦n¦ objetos, cada um com um peso e um valor (cada objeto só pode ser levado uma vez). Leia ¦n cap¦ e depois ¦n¦ linhas ¦peso valor¦. Mostre o **maior valor total** que cabe na mochila.\n\nDica: ¦dp[w]¦ = melhor valor com capacidade ¦w¦. Para cada objeto, percorra ¦w¦ de ¦cap¦ **descendo** até o peso do objeto (assim ele não é usado duas vezes).`, r`You have a knapsack that holds ¦cap¦ of weight and ¦n¦ items, each with a weight and a value (each item can be taken only once). Read ¦n cap¦ and then ¦n¦ lines ¦weight value¦. Print the **largest total value** that fits in the knapsack.\n\nHint: ¦dp[w]¦ = best value with capacity ¦w¦. For each item, walk ¦w¦ from ¦cap¦ **downwards** to the item's weight (so it is not used twice).`],
    ["dp[w] = max(dp[w], dp[w - peso] + valor), com w descendo.", "dp[w] = max(dp[w], dp[w - weight] + value), with w going down."],
    [r`n, cap = map(int, input().split())
pesos = []
valores = []
for _ in range(n):
    p, v = map(int, input().split())
    pesos.append(p)
    valores.append(v)
dp = [0] * (cap + 1)
`, r`n, cap = map(int, input().split())
pesos = []
valores = []
for _ in range(n):
    p, v = map(int, input().split())
    pesos.append(p)
    valores.append(v)
dp = [0] * (cap + 1)
`],
    ["3 50\n10 60\n20 100\n30 120\n", "1 5\n10 100\n", "4 10\n5 10\n4 40\n6 30\n3 50\n", "2 0\n1 5\n2 6\n", "5 15\n12 4\n2 2\n1 1\n1 2\n4 10\n"],
  ),
  prog(
    "py-a-lcs",
    ["Maior subsequência comum", "Longest common subsequence"],
    65,
    [r`Uma **subsequência** de um texto é o que sobra ao apagar algumas letras (sem mudar a ordem): ¦ace¦ é subsequência de ¦abcde¦. Leia dois textos ¦a¦ e ¦b¦ e mostre o **tamanho da maior subsequência comum** a eles.\n\nTabela: ¦dp[i][j]¦ = resposta para os ¦i¦ primeiros caracteres de ¦a¦ e os ¦j¦ primeiros de ¦b¦. Se as últimas letras são iguais, ¦dp[i-1][j-1] + 1¦; senão, o maior entre ¦dp[i-1][j]¦ e ¦dp[i][j-1]¦.`, r`A **subsequence** of a text is what is left after deleting some letters (without changing the order): ¦ace¦ is a subsequence of ¦abcde¦. Read two texts ¦a¦ and ¦b¦ and print the **length of the longest subsequence** common to both.\n\nTable: ¦dp[i][j]¦ = answer for the first ¦i¦ characters of ¦a¦ and the first ¦j¦ of ¦b¦. If the last letters are equal, ¦dp[i-1][j-1] + 1¦; otherwise, the larger of ¦dp[i-1][j]¦ and ¦dp[i][j-1]¦.`],
    ["Matriz (n+1) x (m+1) de zeros e dois laços de 1 até n e de 1 até m.", "An (n+1) x (m+1) matrix of zeros and two loops from 1 to n and from 1 to m."],
    [r`a = input()
b = input()
n = len(a)
m = len(b)
dp = [[0] * (m + 1) for _ in range(n + 1)]
`, r`a = input()
b = input()
n = len(a)
m = len(b)
dp = [[0] * (m + 1) for _ in range(n + 1)]
`],
    ["abcde\nace\n", "abc\ndef\n", "AGGTAB\nGXTXAYB\n", "aaaa\naa\n", "x\nx\n"],
  ),
  prog(
    "py-a-intervalos",
    ["Salas de reunião", "Meeting room"],
    50,
    [r`Leia ¦n¦ e depois ¦n¦ reuniões ¦início fim¦ (uma por linha). Com **uma só sala**, quantas reuniões, no máximo, dá para fazer sem que se sobreponham? (Uma reunião pode começar no instante em que outra termina.)\n\nEstratégia gulosa: ordene pelo **fim** e pegue sempre a próxima que começa depois do fim da última escolhida.`, r`Read ¦n¦ and then ¦n¦ meetings ¦start end¦ (one per line). With **a single room**, how many meetings at most can be held without overlapping? (A meeting may start at the moment another ends.)\n\nGreedy strategy: sort by **end** and always take the next one that starts after the end of the last chosen one.`],
    ["Guarde pares (fim, início) e use .sort().", "Store (end, start) pairs and use .sort()."],
    [r`n = int(input())
reunioes = []
for _ in range(n):
    ini, fim = map(int, input().split())
    reunioes.append((fim, ini))
`, r`n = int(input())
reunioes = []
for _ in range(n):
    ini, fim = map(int, input().split())
    reunioes.append((fim, ini))
`],
    ["6\n1 4\n3 5\n0 6\n5 7\n3 9\n5 9\n", "3\n1 2\n2 3\n3 4\n", "1\n5 10\n", "4\n1 10\n2 3\n4 5\n6 7\n", "5\n1 3\n1 3\n1 3\n3 5\n3 5\n"],
  ),
  prog(
    "py-a-bfs",
    ["Menor caminho em um grafo", "Shortest path in a graph"],
    60,
    [r`Leia ¦n m¦ (vértices ¦0..n-1¦ e arestas), depois as ¦m¦ arestas ¦a b¦ (de mão dupla) e, por fim, ¦s t¦. Mostre o **menor número de arestas** de ¦s¦ até ¦t¦, ou ¦-1¦ se não houver caminho. Use BFS.`, r`Read ¦n m¦ (vertices ¦0..n-1¦ and edges), then the ¦m¦ edges ¦a b¦ (two-way) and, finally, ¦s t¦. Print the **fewest edges** from ¦s¦ to ¦t¦, or ¦-1¦ if there is no path. Use BFS.`],
    ["Fila como lista com uma posição de cabeça; dist = [-1] * n marca os visitados.", "Queue as a list with a head position; dist = [-1] * n marks the visited."],
    [r`n, m = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
s, t = map(int, input().split())
`, r`n, m = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
s, t = map(int, input().split())
`],
    ["5 4\n0 1\n0 2\n1 3\n3 4\n0 4\n", "4 2\n0 1\n2 3\n0 3\n", "1 0\n0 0\n", "6 7\n0 1\n1 2\n2 3\n3 4\n4 5\n0 5\n1 4\n0 3\n", "3 3\n0 1\n1 2\n0 2\n2 0\n"],
  ),
  prog(
    "py-a-componentes",
    ["Componentes conexos", "Connected components"],
    55,
    [r`Leia ¦n m¦ e as ¦m¦ arestas ¦a b¦ (de mão dupla) de um grafo com vértices ¦0..n-1¦. Mostre **quantos componentes conexos** ele tem (um vértice sozinho conta como um componente).`, r`Read ¦n m¦ and the ¦m¦ edges ¦a b¦ (two-way) of a graph with vertices ¦0..n-1¦. Print **how many connected components** it has (a lone vertex counts as one component).`],
    ["Para cada vértice não visitado: comps += 1 e marque, com uma pilha, tudo que ele alcança.", "For each unvisited vertex: comps += 1 and mark, with a stack, everything it reaches."],
    [r`n, m = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
visto = [False] * n
comps = 0
`, r`n, m = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
visto = [False] * n
comps = 0
`],
    ["5 3\n0 1\n1 2\n3 4\n", "4 0\n", "1 0\n", "6 5\n0 1\n1 2\n2 0\n3 4\n4 5\n", "3 3\n0 1\n1 2\n2 0\n"],
  ),
  lab(
    "py-a-lab-fib",
    ["Laboratório: Fibonacci com e sem memória", "Lab: Fibonacci with and without memory"],
    55,
    {
      brief: [r`O programa lê ¦n¦, calcula ¦fib(n)¦ recursivamente e imprime **quantas chamadas** foram feitas (¦ops¦): cresce como ¦O(2ⁿ)¦. Use a **memória** (um dicionário ¦memo¦) para que cada valor seja calculado uma vez só, mantendo o contador de chamadas, e meça de novo: o custo passa a ser ¦O(n)¦.`, r`The program reads ¦n¦, computes ¦fib(n)¦ recursively and prints **how many calls** were made (¦ops¦): it grows like ¦O(2ⁿ)¦. Use **memory** (a dictionary ¦memo¦) so that each value is computed once, keeping the call counter, and measure again: the cost becomes ¦O(n)¦.`],
      hint: ["if n in memo: return memo[n]; e guarde memo[n] antes de devolver.", "if n in memo: return memo[n]; and store memo[n] before returning."],
      starter: [r`memo: dict[int, int] = {}
chamadas = 0


def fib(n):
    global chamadas
    chamadas += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


n = int(input())
fib(n)
print(chamadas)
`, r`memo: dict[int, int] = {}
chamadas = 0


def fib(n):
    global chamadas
    chamadas += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


n = int(input())
fib(n)
print(chamadas)
`],
      ns: [10, 14, 18, 22, 26],
      answer: "O(n)",
    },
  ),
  quiz("py-a-q-tecnicas", ["Quiz: técnicas", "Quiz: techniques"], [
    choice(["Por que o Fibonacci recursivo simples é tão lento?", "Why is the plain recursive Fibonacci so slow?"], [["Calcula os mesmos valores muitas vezes", "It computes the same values many times"], ["O Python é lento com recursão", "Python is slow with recursion"], ["Usa muita memória RAM", "It uses a lot of RAM"], ["Não é lento", "It is not slow"]], 0, ["A memória (ou a tabela) calcula cada valor uma vez só.", "Memory (or a table) computes each value only once."]),
    choice(["Com moedas ¦1, 3, 4¦ e valor 6, quantas moedas dá o método guloso?", "With coins ¦1, 3, 4¦ and value 6, how many coins does the greedy method give?"], ["3 (4+1+1), mas o melhor é 2 (3+3)", "2 (3+3)", "1", "6"], 0, ["O guloso nem sempre acerta: aqui a programação dinâmica é necessária.", "Greedy is not always right: here dynamic programming is needed."]),
    choice(["Na escolha de intervalos, em que ordem se ordena para o guloso dar o ótimo?", "In interval selection, what is the right sort order for greedy to give the optimum?"], [["Pelo fim (quem termina primeiro)", "By end (whoever ends first)"], ["Pelo início", "By start"], ["Pelo tamanho", "By length"], ["Em ordem alfabética", "In alphabetical order"]], 0, ["Terminar cedo deixa o máximo de tempo para o resto.", "Finishing early leaves the most time for the rest."]),
    choice(["Qual busca dá o menor caminho (em arestas) num grafo sem pesos?", "Which search gives the shortest path (in edges) in an unweighted graph?"], ["BFS (em largura)", "DFS (em profundidade)", "Busca binária", "Nenhuma"], 0, ["A BFS visita os vértices do mais perto para o mais longe.", "BFS visits the vertices from nearest to farthest."]),
    choice(["Qual é o custo da BFS com listas de adjacência?", "What is the cost of BFS with adjacency lists?"], ["O(V + E)", "O(V²)", "O(log V)", "O(E²)"], 0, ["Cada vértice entra na fila uma vez e cada aresta é vista duas vezes.", "Each vertex enters the queue once and each edge is seen twice."]),
    num(["Um grafo tem 7 vértices e 4 arestas, formando dois grupos conectados de 3 e 2 vértices. Quantos componentes conexos ele tem?", "A graph has 7 vertices and 4 edges, forming two connected groups of 3 and 2 vertices. How many connected components does it have?"], 4, ["Os dois grupos, mais os 2 vértices soltos: 4 componentes.", "The two groups, plus the 2 loose vertices: 4 components."]),
  ]),
]);
