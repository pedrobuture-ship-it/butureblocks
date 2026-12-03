import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const restricoes = mod("py-i-restricoes", ["Restrições e retrocesso", "Constraints and backtracking"], [
  lesson(
    "py-i-l-backtracking",
    ["Satisfação de restrições e backtracking", "Constraint satisfaction and backtracking"],
    [
      r`
Alguns problemas não pedem um caminho, e sim **uma configuração que obedeça a regras**: encher um sudoku, colocar rainhas sem que se ataquem, pintar um mapa sem vizinhos da mesma cor, montar uma escala de horários. São os **problemas de satisfação de restrições (CSP)**.

Um CSP tem:

- **Variáveis**: o que precisa receber um valor (as casas do sudoku).
- **Domínios**: os valores possíveis de cada uma (dígitos de 1 a 9).
- **Restrições**: regras entre variáveis (linhas, colunas e blocos sem repetir).

## Backtracking (retrocesso)

Em vez de testar todas as combinações (que são astronômicas), vamos **completando uma variável por vez** e **desistimos de um ramo assim que ele quebra uma regra**:

¦¦¦python
def resolver(i):
    if i == n:
        return True                  # todas as variáveis têm valor
    for valor in dominio:
        if serve(i, valor):          # respeita as restrições até agora?
            atribuir(i, valor)
            if resolver(i + 1):
                return True
            desfazer(i, valor)       # retrocede
    return False
¦¦¦

É o mesmo "faz, recursa, desfaz" do minimax. A diferença: aqui um ramo inválido é **cortado cedo**, sem olhar nenhum dos milhões de preenchimentos que viriam depois. Por isso funciona.

## Exemplo: N rainhas

Colocar ¦n¦ rainhas num tabuleiro ¦n × n¦ sem que duas se ataquem. Uma rainha por linha: a variável é "em que coluna fica a rainha da linha ¦i¦". Duas rainhas se atacam se estão na mesma coluna ou na mesma diagonal: ¦|col1 - col2| == |lin1 - lin2|¦.

## Deixando o backtracking mais esperto

- Escolha primeiro a variável **mais restrita** (a casa do sudoku com menos opções).
- Depois de cada atribuição, **remova do domínio dos vizinhos** o que ficou proibido (propagação). Se algum domínio ficar vazio, desista já.

Backtracking é, no pior caso, exponencial, mas com boas podas resolve instâncias gigantes na prática.
`,
      r`
Some problems do not ask for a path, but for **a configuration that obeys rules**: filling a sudoku, placing queens so they do not attack each other, coloring a map with no same-color neighbors, building a timetable. These are **constraint satisfaction problems (CSP)**.

A CSP has:

- **Variables**: what needs a value (the sudoku cells).
- **Domains**: the possible values of each (digits 1 to 9).
- **Constraints**: rules between variables (rows, columns and blocks with no repeats).

## Backtracking

Instead of testing all the combinations (which are astronomical), we **complete one variable at a time** and **give up on a branch as soon as it breaks a rule**:

¦¦¦python
def solve(i):
    if i == n:
        return True                  # all variables have a value
    for value in domain:
        if fits(i, value):           # respects the constraints so far?
            assign(i, value)
            if solve(i + 1):
                return True
            undo(i, value)           # backtrack
    return False
¦¦¦

It is the same "do, recurse, undo" as in minimax. The difference: here an invalid branch is **cut early**, without looking at any of the millions of fillings that would come after. That is why it works.

## Example: N queens

Place ¦n¦ queens on an ¦n × n¦ board so that no two attack each other. One queen per row: the variable is "which column holds the queen of row ¦i¦". Two queens attack each other if they are in the same column or on the same diagonal: ¦|col1 - col2| == |row1 - row2|¦.

## Making backtracking smarter

- Choose first the **most constrained** variable (the sudoku cell with the fewest options).
- After each assignment, **remove from the neighbors' domains** what became forbidden (propagation). If some domain gets empty, give up right away.

Backtracking is exponential in the worst case, but with good pruning it solves huge instances in practice.
`,
    ],
  ),
  prog(
    "py-i-rainhas",
    ["N rainhas", "N queens"],
    65,
    [r`Leia ¦n¦ e mostre **de quantas maneiras** dá para colocar ¦n¦ rainhas num tabuleiro ¦n × n¦ sem que duas se ataquem. Em seguida, na linha seguinte, a **primeira** solução em ordem lexicográfica das colunas (a coluna de cada linha, números de ¦0¦ a ¦n-1¦, separados por espaço), ou ¦-¦ se não houver nenhuma.\n\nUse backtracking: uma rainha por linha; vetores de "coluna ocupada" e das duas "diagonais ocupadas" deixam o teste rápido.`, r`Read ¦n¦ and print **in how many ways** ¦n¦ queens can be placed on an ¦n × n¦ board with no two attacking each other. Then, on the next line, the **first** solution in lexicographic order of the columns (the column of each row, numbers from ¦0¦ to ¦n-1¦, separated by spaces), or ¦-¦ if there is none.\n\nUse backtracking: one queen per row; "occupied column" and the two "occupied diagonal" vectors make the test fast.`],
    ["Diagonais: lin + col e lin - col + n - 1.", "Diagonals: row + col and row - col + n - 1."],
    [r`n = int(input())
col = [False] * n
d1 = [False] * (2 * n)
d2 = [False] * (2 * n)
pos = [0] * n
total = 0
primeira = ""
`, r`n = int(input())
col = [False] * n
d1 = [False] * (2 * n)
d2 = [False] * (2 * n)
pos = [0] * n
total = 0
primeira = ""
`],
    ["1\n", "4\n", "6\n", "8\n", "2\n", "9\n"],
    { ms: 10000 },
  ),
  prog(
    "py-i-sudoku",
    ["Sudoku", "Sudoku"],
    85,
    [r`Leia 9 linhas de 9 caracteres: dígitos ¦1¦ a ¦9¦ ou ¦.¦ para vazio. Resolva o sudoku por **backtracking** (percorra as casas em ordem de linha, e em cada vazia teste os dígitos de ¦1¦ a ¦9¦ em ordem) e mostre a grade resolvida em 9 linhas de 9 dígitos. Todos os testes têm solução única.\n\nUma casa aceita um dígito se ele não está na mesma linha, na mesma coluna nem no mesmo bloco 3×3.`, r`Read 9 lines of 9 characters: digits ¦1¦ to ¦9¦ or ¦.¦ for empty. Solve the sudoku with **backtracking** (go through the cells in row order, and for each empty one try the digits ¦1¦ to ¦9¦ in order) and print the solved grid as 9 lines of 9 digits. All tests have a unique solution.\n\nA cell accepts a digit if it is not in the same row, the same column or the same 3×3 block.`],
    ["resolver(k) trata a casa k = 0..80; se já tem dígito, vá para k + 1.", "solve(k) handles cell k = 0..80; if it already has a digit, go to k + 1."],
    [r`g = []
for _ in range(9):
    g.append([0 if ch == "." else int(ch) for ch in input()])


def serve(r, c, d):
    # o dígito d cabe na linha r, coluna c?
    return True
`, r`g = []
for _ in range(9):
    g.append([0 if ch == "." else int(ch) for ch in input()])


def serve(r, c, d):
    # does digit d fit at row r, column c?
    return True
`],
    ["53..7....\n6..195...\n.98....6.\n8...6...3\n4..8.3..1\n7...2...6\n.6....28.\n...419..5\n....8..79\n", "534678912\n672195348\n198342567\n859761423\n426853791\n713924856\n961537284\n287419635\n34528617.\n", "..9748...\n7........\n.2.1.9...\n..7...24.\n.64.1.59.\n.98...3..\n...8.3.2.\n........6\n...2759..\n"],
    { ms: 20000 },
  ),
  prog(
    "py-i-coloracao",
    ["Coloração de mapa", "Map coloring"],
    65,
    [r`Leia ¦n m k¦: ¦n¦ regiões (¦0..n-1¦), ¦m¦ fronteiras e ¦k¦ cores. Depois, ¦m¦ linhas ¦a b¦: as regiões ¦a¦ e ¦b¦ são vizinhas. Pinte cada região com uma cor de ¦0¦ a ¦k-1¦ sem que vizinhas tenham a mesma cor. Use backtracking, pintando as regiões na ordem ¦0, 1, 2…¦ e testando as cores em ordem. Mostre a **primeira** coloração encontrada (as cores separadas por espaço), ou ¦impossivel¦.`, r`Read ¦n m k¦: ¦n¦ regions (¦0..n-1¦), ¦m¦ borders and ¦k¦ colors. Then ¦m¦ lines ¦a b¦: regions ¦a¦ and ¦b¦ are neighbors. Paint each region with a color from ¦0¦ to ¦k-1¦ so that neighbors do not share a color. Use backtracking, painting the regions in the order ¦0, 1, 2…¦ and trying the colors in order. Print the **first** coloring found (the colors separated by spaces), or ¦impossivel¦.`],
    ["Antes de pintar a região i com a cor c, confira todos os vizinhos já pintados.", "Before painting region i with color c, check all the neighbors already painted."],
    [r`n, m, k = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
cor = [-1] * n
`, r`n, m, k = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
cor = [-1] * n
`],
    ["4 5 3\n0 1\n0 2\n1 2\n1 3\n2 3\n", "4 6 3\n0 1\n0 2\n0 3\n1 2\n1 3\n2 3\n", "5 5 2\n0 1\n1 2\n2 3\n3 4\n4 0\n", "5 5 3\n0 1\n1 2\n2 3\n3 4\n4 0\n", "1 0 1\n"],
  ),
  quiz("py-i-q-restricoes", ["Quiz: restrições", "Quiz: constraints"], [
    choice(["O que são as **variáveis** num sudoku, como CSP?", "What are the **variables** in a sudoku, as a CSP?"], [["As casas da grade", "The cells of the grid"], ["Os dígitos de 1 a 9", "The digits 1 to 9"], ["As regras de linha e coluna", "The row and column rules"], ["O tempo de resolução", "The solving time"]], 0, ["Variáveis recebem valores; o domínio de cada casa é 1 a 9.", "Variables receive values; each cell's domain is 1 to 9."]),
    choice(["Por que o backtracking é muito melhor que testar todas as combinações?", "Why is backtracking much better than testing every combination?"], [["Corta um ramo assim que ele quebra uma regra", "It cuts a branch as soon as it breaks a rule"], ["Usa menos variáveis", "It uses fewer variables"], ["Sempre acha a melhor solução", "It always finds the best solution"], ["É mais fácil de escrever, mas igual em custo", "It is easier to write, but the same cost"]], 0, ["Os preenchimentos que viriam depois nunca são olhados.", "The fillings that would come after are never looked at."]),
    choice(["Nas N rainhas, duas rainhas (l1, c1) e (l2, c2) estão na mesma diagonal quando:", "In N queens, two queens (r1, c1) and (r2, c2) are on the same diagonal when:"], ["|c1 - c2| == |l1 - l2|", "c1 == c2", "l1 == l2", "c1 + c2 == 0"], 0, ["O deslocamento horizontal é igual ao vertical.", "The horizontal shift equals the vertical shift."]),
    choice(["Qual dica deixa o backtracking mais rápido?", "Which tip makes backtracking faster?"], [["Escolher primeiro a variável com menos opções", "Choose first the variable with the fewest options"], ["Escolher a variável com mais opções", "Choose the variable with the most options"], ["Embaralhar os valores", "Shuffle the values"], ["Não desfazer as atribuições", "Do not undo the assignments"]], 0, ["Variáveis muito restritas falham logo, e falhar cedo é bom.", "Very constrained variables fail early, and failing early is good."]),
    num(["O problema das 4 rainhas tem quantas soluções?", "How many solutions does the 4-queens problem have?"], 2, ["As duas soluções são imagens espelhadas uma da outra: colunas 1 3 0 2 e 2 0 3 1.", "The two solutions are mirror images of each other: columns 1 3 0 2 and 2 0 3 1."]),
  ]),
]);

export const incerteza = mod("py-i-incerteza", ["Incerteza: Bayes, Monte Carlo e Markov", "Uncertainty: Bayes, Monte Carlo and Markov"], [
  lesson(
    "py-i-l-incerteza",
    ["Raciocinar com probabilidade", "Reasoning with probability"],
    [
      r`
O mundo real é incerto: sensores erram, doenças não aparecem em todo teste, o clima muda. Um agente inteligente precisa **raciocinar com probabilidades**.

## Probabilidade condicional

¦P(A | B)¦ é a probabilidade de ¦A¦ **sabendo que** ¦B¦ aconteceu. Ela muda quando temos informação nova.

## O teorema de Bayes

¦¦¦
P(doente | positivo) = P(positivo | doente) · P(doente) / P(positivo)
¦¦¦

Um teste tem **sensibilidade** 99% (pega 99% dos doentes) e **especificidade** 95% (acerta 95% dos sadios). A doença afeta 1% das pessoas. Você testa positivo. Qual a chance de estar doente? Quase todo mundo chuta 95%. Conte numa população de 10 000 pessoas:

- 100 doentes: 99 testam positivo;
- 9 900 sadios: 5% de 9 900 = 495 testam positivo (falsos positivos).

Entre os 594 positivos, só 99 estão doentes: **cerca de 17%**. Quando a doença é rara, os falsos positivos dominam. A "probabilidade a priori" importa muito, e é a base dos filtros de spam.

## Simulação de Monte Carlo

Quando a conta exata é difícil, **sorteie muitas vezes e conte**. Para estimar ¦π¦: sorteie pontos ¦(x, y)¦ no quadrado de lado 1. A fração dos que caem dentro do quarto de círculo ¦x² + y² ≤ 1¦ é ¦π/4¦.

¦¦¦python
import random
random.seed(42)
dentro = 0
for _ in range(n):
    x = random.random()
    y = random.random()
    if x * x + y * y <= 1:
        dentro += 1
print(4 * dentro / n)
¦¦¦

Com a mesma ¦seed¦ o resultado se repete (e é **igual ao do Python de verdade**). O erro cai com ¦1/√n¦: para ter uma casa decimal a mais, são 100 vezes mais sorteios. O Monte Carlo é a base de muita IA (inclusive o AlphaGo).

## Cadeias de Markov

Um sistema com estados e **probabilidades de transição** que dependem só do estado atual. O tempo: se hoje está ensolarado, amanhã é ensolarado com 90%; se chove, amanhã chove com 50%. Repetir a multiplicação do vetor de probabilidades pela matriz de transição leva a uma **distribuição estacionária**: a fração de longo prazo de dias de sol. É a ideia do PageRank, do Google.
`,
      r`
The real world is uncertain: sensors make mistakes, diseases do not show up in every test, the weather changes. An intelligent agent needs to **reason with probabilities**.

## Conditional probability

¦P(A | B)¦ is the probability of ¦A¦ **knowing that** ¦B¦ happened. It changes when we have new information.

## Bayes' theorem

¦¦¦
P(sick | positive) = P(positive | sick) · P(sick) / P(positive)
¦¦¦

A test has **sensitivity** 99% (catches 99% of the sick) and **specificity** 95% (correct for 95% of the healthy). The disease affects 1% of people. You test positive. What is the chance you are sick? Almost everyone guesses 95%. Count in a population of 10 000 people:

- 100 sick: 99 test positive;
- 9 900 healthy: 5% of 9 900 = 495 test positive (false positives).

Among the 594 positives, only 99 are sick: **about 17%**. When the disease is rare, false positives dominate. The "prior probability" matters a lot, and it is the basis of spam filters.

## Monte Carlo simulation

When the exact calculation is hard, **draw many times and count**. To estimate ¦π¦: draw points ¦(x, y)¦ in the square of side 1. The fraction that falls inside the quarter circle ¦x² + y² ≤ 1¦ is ¦π/4¦.

¦¦¦python
import random
random.seed(42)
inside = 0
for _ in range(n):
    x = random.random()
    y = random.random()
    if x * x + y * y <= 1:
        inside += 1
print(4 * inside / n)
¦¦¦

With the same ¦seed¦ the result repeats (and it is **the same as real Python's**). The error falls with ¦1/√n¦: to get one more decimal place, you need 100 times more draws. Monte Carlo is the basis of a lot of AI (including AlphaGo).

## Markov chains

A system with states and **transition probabilities** that depend only on the current state. The weather: if today is sunny, tomorrow is sunny with 90%; if it rains, tomorrow it rains with 50%. Repeatedly multiplying the probability vector by the transition matrix leads to a **stationary distribution**: the long-term fraction of sunny days. It is the idea behind PageRank, from Google.
`,
    ],
  ),
  prog(
    "py-i-bayes",
    ["Teste positivo: estou doente?", "Positive test: am I sick?"],
    50,
    [r`Leia três números reais, um por linha: a **prevalência** (fração da população doente), a **sensibilidade** ¦P(positivo | doente)¦ e a **especificidade** ¦P(negativo | sadio)¦. Mostre ¦P(doente | positivo)¦ pelo teorema de Bayes, com **4 casas decimais** (¦f"{x:.4f}"¦).`, r`Read three real numbers, one per line: the **prevalence** (fraction of the population that is sick), the **sensitivity** ¦P(positive | sick)¦ and the **specificity** ¦P(negative | healthy)¦. Print ¦P(sick | positive)¦ by Bayes' theorem, with **4 decimal places** (¦f"{x:.4f}"¦).`],
    ["P(positivo) = sens · prev + (1 - espec) · (1 - prev).", "P(positive) = sens · prev + (1 - spec) · (1 - prev)."],
    [r`prev = float(input())
sens = float(input())
espec = float(input())
`, r`prev = float(input())
sens = float(input())
espec = float(input())
`],
    ["0.01\n0.99\n0.95\n", "0.5\n0.9\n0.9\n", "0.001\n0.99\n0.99\n", "0.2\n0.8\n0.7\n", "0.3\n1.0\n1.0\n"],
  ),
  prog(
    "py-i-pi",
    ["Estimando π por sorteio", "Estimating π by drawing"],
    60,
    [r`Leia ¦seed¦ e ¦n¦. Chame ¦random.seed(seed)¦ e sorteie ¦n¦ pontos: em cada um, ¦x = random.random()¦ e depois ¦y = random.random()¦ (nessa ordem). Conte os que caem em ¦x*x + y*y <= 1¦ e mostre a estimativa ¦4 * dentro / n¦ com **5 casas decimais**. O resultado é igual ao do Python de verdade.`, r`Read ¦seed¦ and ¦n¦. Call ¦random.seed(seed)¦ and draw ¦n¦ points: for each one, ¦x = random.random()¦ and then ¦y = random.random()¦ (in that order). Count those that fall in ¦x*x + y*y <= 1¦ and print the estimate ¦4 * inside / n¦ with **5 decimal places**. The result matches real Python's.`],
    ["Sempre sorteie x antes de y.", "Always draw x before y."],
    [r`import random

seed, n = map(int, input().split())
random.seed(seed)
dentro = 0
`, r`import random

seed, n = map(int, input().split())
random.seed(seed)
dentro = 0
`],
    ["1 1000\n", "42 100000\n", "7 10\n", "2025 500000\n"],
    { ms: 10000 },
  ),
  prog(
    "py-i-monty",
    ["O problema de Monty Hall", "The Monty Hall problem"],
    60,
    [r`Há 3 portas: um carro atrás de uma, cabras atrás das outras. Você escolhe uma porta; o apresentador abre **outra** com uma cabra (a de menor número que não é a sua escolha nem a do carro); então você pode **manter** ou **trocar** para a porta fechada que sobrou.\n\nLeia ¦seed¦ e ¦n¦. Com ¦random.seed(seed)¦, repita ¦n¦ vezes: ¦carro = random.randint(0, 2)¦ e depois ¦escolha = random.randint(0, 2)¦. Mostre ¦manter=… trocar=…¦ com o número de vitórias de cada estratégia.\n\nVocê vai ver que **trocar ganha cerca de 2/3 das vezes**, ao contrário da intuição.`, r`There are 3 doors: a car behind one, goats behind the others. You pick a door; the host opens **another** one with a goat (the lowest-numbered one that is neither your choice nor the car's); then you may **stay** or **switch** to the remaining closed door.\n\nRead ¦seed¦ and ¦n¦. With ¦random.seed(seed)¦, repeat ¦n¦ times: ¦carro = random.randint(0, 2)¦ and then ¦escolha = random.randint(0, 2)¦. Print ¦manter=… trocar=…¦ with the number of wins of each strategy.\n\nYou will see that **switching wins about 2/3 of the time**, against intuition.`],
    ["A porta que sobrou é 3 - escolha - aberta (as portas somam 0 + 1 + 2 = 3).", "The remaining door is 3 - choice - opened (the doors add up to 0 + 1 + 2 = 3)."],
    [r`import random

seed, n = map(int, input().split())
random.seed(seed)
manter = 0
trocar = 0
`, r`import random

seed, n = map(int, input().split())
random.seed(seed)
manter = 0
trocar = 0
`],
    ["1 1000\n", "5 30000\n", "99 1\n", "123 5000\n"],
    { ms: 10000 },
  ),
  prog(
    "py-i-markov",
    ["Cadeia de Markov do tempo", "A weather Markov chain"],
    65,
    [r`Dois estados: ¦0¦ (sol) e ¦1¦ (chuva). Leia a matriz de transição (2 linhas com 2 números reais: a linha ¦i¦ dá a probabilidade de ir do estado ¦i¦ para cada estado), o estado inicial ¦s¦ e o número de dias ¦k¦. Calcule a distribuição de probabilidade depois de ¦k¦ dias (parta do vetor com 1 no estado ¦s¦ e multiplique ¦k¦ vezes pela matriz). Mostre ¦sol=… chuva=…¦ com **4 casas decimais**.`, r`Two states: ¦0¦ (sunny) and ¦1¦ (rainy). Read the transition matrix (2 lines with 2 real numbers: line ¦i¦ gives the probability of going from state ¦i¦ to each state), the initial state ¦s¦ and the number of days ¦k¦. Compute the probability distribution after ¦k¦ days (start from the vector with 1 at state ¦s¦ and multiply ¦k¦ times by the matrix). Print ¦sol=… chuva=…¦ with **4 decimal places**.`],
    ["novo[j] = soma de p[i] * T[i][j] sobre i.", "new[j] = sum of p[i] * T[i][j] over i."],
    [r`t = []
for _ in range(2):
    t.append(list(map(float, input().split())))
s, k = map(int, input().split())
p = [0.0, 0.0]
p[s] = 1.0
`, r`t = []
for _ in range(2):
    t.append(list(map(float, input().split())))
s, k = map(int, input().split())
p = [0.0, 0.0]
p[s] = 1.0
`],
    ["0.9 0.1\n0.5 0.5\n0 1\n", "0.9 0.1\n0.5 0.5\n0 1000\n", "0.7 0.3\n0.4 0.6\n1 3\n", "1.0 0.0\n0.0 1.0\n0 5\n", "0.0 1.0\n1.0 0.0\n0 7\n"],
  ),
  quiz("py-i-q-incerteza", ["Quiz: incerteza", "Quiz: uncertainty"], [
    choice(["Por que um teste positivo, com 99% de sensibilidade, para uma doença rara, ainda deixa a chance de estar doente baixa?", "Why does a positive test, with 99% sensitivity, for a rare disease still leave a low chance of being sick?"], [["Os falsos positivos entre a multidão de sadios superam os verdadeiros positivos", "The false positives among the crowd of healthy people outnumber the true positives"], ["O teste está sempre errado", "The test is always wrong"], ["Porque 99% é pouco", "Because 99% is low"], ["Porque a doença é contagiosa", "Because the disease is contagious"]], 0, ["É por isso que a probabilidade a priori importa no teorema de Bayes.", "That is why the prior probability matters in Bayes' theorem."]),
    choice(["Para ter uma casa decimal a mais de precisão no Monte Carlo, são necessários:", "To get one more decimal place of precision in Monte Carlo, you need:"], [["Cerca de 100 vezes mais sorteios", "About 100 times more draws"], ["10 vezes mais sorteios", "10 times more draws"], ["O dobro de sorteios", "Twice as many draws"], ["Nenhum sorteio a mais", "No extra draws"]], 0, ["O erro cai com 1/√n.", "The error falls with 1/√n."]),
    choice(["Por que fixar a seed do gerador aleatório é útil?", "Why is fixing the random generator's seed useful?"], [["O resultado se repete: dá para testar e comparar", "The result repeats: you can test and compare"], ["Deixa o sorteio mais aleatório", "It makes the draw more random"], ["Acelera o programa", "It speeds up the program"], ["Evita números negativos", "It avoids negative numbers"]], 0, ["Os números parecem aleatórios, mas são uma sequência determinada pela seed.", "The numbers look random, but are a sequence determined by the seed."]),
    choice(["Numa cadeia de Markov, a probabilidade do próximo estado depende:", "In a Markov chain, the probability of the next state depends:"], [["Só do estado atual", "Only on the current state"], ["De todo o histórico", "On the whole history"], ["Só do estado inicial", "Only on the initial state"], ["Do relógio", "On the clock"]], 0, ["É a propriedade de Markov: o passado importa só através do presente.", "That is the Markov property: the past matters only through the present."]),
    num(["No problema de Monty Hall, trocar de porta ganha o carro em que fração dos casos? Responda em porcentagem (arredonde).", "In the Monty Hall problem, switching doors wins the car in what fraction of cases? Answer as a percentage (round)."], 67, ["Você erra a primeira escolha com 2/3 de chance, e nesse caso trocar leva ao carro.", "You miss on the first pick with 2/3 chance, and in that case switching leads to the car."]),
  ]),
]);

export const linguagem = mod("py-i-linguagem", ["Linguagem: bigramas e LLMs", "Language: bigrams and LLMs"], [
  lesson(
    "py-i-l-linguagem",
    ["Prevendo a próxima palavra", "Predicting the next word"],
    [
      r`
Como o celular sugere a próxima palavra? Como um chatbot escreve um parágrafo? A ideia central é simples: **prever a próxima palavra** dado o que veio antes.

## Modelo de bigramas

Um **bigrama** é um par de palavras seguidas. Contando, em um texto, quais palavras vêm depois de cada palavra, temos um **modelo de linguagem**:

¦¦¦python
texto = "o gato viu o rato e o gato fugiu".split()
seguintes: dict[str, list[str]] = {}
for i in range(len(texto) - 1):
    a = texto[i]
    if a not in seguintes:
        seguintes[a] = []
    seguintes[a].append(texto[i + 1])
# seguintes["o"] == ["gato", "rato", "gato"]
¦¦¦

Depois de "o", a palavra "gato" tem 2/3 de chance e "rato" 1/3. **Escolher a próxima palavra sorteando** entre as que seguiram (¦random.choice¦) gera texto novo, que imita o estilo do original: é uma cadeia de Markov!

## Mais contexto, melhor texto

Com bigramas, o texto gerado só é coerente de uma palavra para a próxima. Usando os **dois ou três** últimos tokens (n-gramas maiores), fica mais fluente, mas precisa de muito mais texto para ter exemplos de cada contexto, e os contextos nunca vistos não têm previsão.

## Como os LLMs resolvem isso

Um **modelo de linguagem grande (LLM)**, como o Claude, faz a **mesma tarefa**: dado o texto até agora, calcular a probabilidade de cada próximo **token** (pedaço de palavra) e sortear um. A diferença está em **como** ele calcula essa probabilidade:

- Em vez de **contar** sequências exatas, uma **rede neural** gigante (bilhões de números) aprendeu padrões que se **generalizam**: contextos nunca vistos ainda recebem boas previsões.
- Ela olha **todo o texto anterior** (milhares ou milhões de tokens), com um mecanismo chamado **atenção**, e não só as 1 ou 2 últimas palavras.
- A palavra vira um **vetor** (embedding) em que significados parecidos ficam perto.
- Foi treinado em enorme quantidade de texto, e depois ajustado para seguir instruções e conversar.

O que você escreve neste módulo é o esqueleto do mesmo ciclo: **contar → probabilidade → sortear → repetir**. Na trilha de Machine Learning, você vai ver como o aprendizado "de verdade" (ajustar números para errar menos) funciona.
`,
      r`
How does your phone suggest the next word? How does a chatbot write a paragraph? The central idea is simple: **predict the next word** given what came before.

## Bigram model

A **bigram** is a pair of consecutive words. By counting, in a text, which words come after each word, we have a **language model**:

¦¦¦python
text = "the cat saw the mouse and the cat fled".split()
following: dict[str, list[str]] = {}
for i in range(len(text) - 1):
    a = text[i]
    if a not in following:
        following[a] = []
    following[a].append(text[i + 1])
# following["the"] == ["cat", "mouse", "cat"]
¦¦¦

After "the", the word "cat" has a 2/3 chance and "mouse" 1/3. **Choosing the next word by drawing** among those that followed (¦random.choice¦) generates new text that imitates the original's style: it is a Markov chain!

## More context, better text

With bigrams, the generated text is only coherent from one word to the next. Using the **last two or three** tokens (bigger n-grams) makes it more fluent, but it needs far more text to have examples of each context, and contexts never seen have no prediction.

## How LLMs solve this

A **large language model (LLM)**, like Claude, does the **same task**: given the text so far, compute the probability of each next **token** (word piece) and draw one. The difference is in **how** it computes that probability:

- Instead of **counting** exact sequences, a giant **neural network** (billions of numbers) learned patterns that **generalize**: contexts never seen still get good predictions.
- It looks at **all the previous text** (thousands or millions of tokens), with a mechanism called **attention**, and not just the last 1 or 2 words.
- Each word becomes a **vector** (embedding) in which similar meanings are close.
- It was trained on an enormous amount of text, and then tuned to follow instructions and chat.

What you write in this module is the skeleton of the same cycle: **count → probability → draw → repeat**. In the Machine Learning track, you will see how "real" learning (adjusting numbers to make fewer mistakes) works.
`,
    ],
  ),
  prog(
    "py-i-bigramas",
    ["O que vem depois?", "What comes next?"],
    55,
    [r`Leia uma linha de texto (palavras em minúsculas separadas por espaço) e, na linha seguinte, uma palavra ¦p¦. Conte, para cada par de palavras seguidas ¦(a, b)¦, quantas vezes ¦b¦ vem logo depois de ¦a¦. Mostre a palavra que mais vem depois de ¦p¦; em caso de empate, a primeira em **ordem alfabética**. Se ¦p¦ nunca é seguida por nada, mostre ¦?¦.\n\nDica: um dicionário com chave ¦a + " " + b¦ e valor a contagem; ou um dicionário de dicionários simulado com um dicionário de contagens por par.`, r`Read a line of text (lowercase words separated by spaces) and, on the next line, a word ¦p¦. Count, for each pair of consecutive words ¦(a, b)¦, how many times ¦b¦ comes right after ¦a¦. Print the word that most often comes after ¦p¦; on a tie, the first in **alphabetical order**. If ¦p¦ is never followed by anything, print ¦?¦.\n\nHint: a dictionary with key ¦a + " " + b¦ and the count as value; or a dictionary of dictionaries simulated with a dictionary of counts per pair.`],
    ["Chave = a + \" \" + b. Depois percorra sorted(contagem) procurando as chaves que começam com p + \" \".", "Key = a + \" \" + b. Then walk through sorted(count) looking for the keys that start with p + \" \"."],
    [r`palavras = input().split()
p = input()
contagem: dict[str, int] = {}
`, r`palavras = input().split()
p = input()
contagem: dict[str, int] = {}
`],
    ["o gato viu o rato e o gato fugiu\no\n", "a b a c a b a c a c\na\n", "x y z\nz\n", "um dois um tres um dois\num\n", "sol sol sol\nsol\n"],
  ),
  prog(
    "py-i-gerar",
    ["Gerando texto", "Generating text"],
    75,
    [r`Leia uma linha de texto, uma palavra inicial, o número ¦k¦ de palavras a gerar e ¦seed¦ (as três em linhas separadas). Monte o modelo de bigramas: para cada palavra, a **lista de seguintes na ordem em que aparecem** (com repetição). Chame ¦random.seed(seed)¦ e gere ¦k¦ palavras a partir da inicial: a cada passo, ¦opcoes = seguintes[atual]¦ e depois ¦atual = random.choice(opcoes)¦ (o ¦choice¦ aqui precisa de uma variável). Se a palavra atual não tem seguintes, **pare**. Mostre a palavra inicial e as geradas, separadas por espaço (o resultado é igual ao do Python de verdade).`, r`Read a line of text, a starting word, the number ¦k¦ of words to generate and ¦seed¦ (the three on separate lines). Build the bigram model: for each word, the **list of followers in the order they appear** (with repetition). Call ¦random.seed(seed)¦ and generate ¦k¦ words from the starting one: at each step, ¦opcoes = seguintes[atual]¦ and then ¦atual = random.choice(opcoes)¦ (¦choice¦ needs a variable here). If the current word has no followers, **stop**. Print the starting word and the generated ones, separated by spaces (the result matches real Python's).`],
    ["seguintes: dict[str, list[str]] = {}; random.choice(lista) sorteia um item.", "seguintes: dict[str, list[str]] = {}; random.choice(list) draws one item."],
    [r`import random

palavras = input().split()
atual = input()
k = int(input())
seed = int(input())
random.seed(seed)
seguintes: dict[str, list[str]] = {}
saida = [atual]
`, r`import random

palavras = input().split()
atual = input()
k = int(input())
seed = int(input())
random.seed(seed)
seguintes: dict[str, list[str]] = {}
saida = [atual]
`],
    ["o gato viu o rato e o gato fugiu do rato\no\n8\n1\n", "a b a c a b a d\na\n10\n42\n", "x y z\nz\n5\n3\n", "ele disse que ela disse que ele nao disse nada\nele\n12\n7\n"],
  ),
  prog(
    "py-i-autocompletar",
    ["Autocompletar", "Autocomplete"],
    55,
    [r`Leia ¦n¦ e uma linha com ¦n¦ palavras (um "histórico de digitação", com repetição) e, na linha seguinte, um **prefixo**. Sugira até **3** palavras **distintas** do histórico que começam com o prefixo, das mais frequentes para as menos; em caso de empate, ordem alfabética. Mostre as sugestões separadas por espaço, ou ¦-¦ se não houver nenhuma.\n\nDica: conte com um dicionário, junte tuplas ¦(-contagem, palavra)¦ numa lista e ordene.`, r`Read ¦n¦ and a line with ¦n¦ words (a "typing history", with repetition) and, on the next line, a **prefix**. Suggest up to **3** **distinct** words from the history that start with the prefix, from most to least frequent; on a tie, alphabetical order. Print the suggestions separated by spaces, or ¦-¦ if there are none.\n\nHint: count with a dictionary, gather tuples ¦(-count, word)¦ in a list and sort.`],
    ["palavra.startswith(prefixo) diz se começa com o prefixo.", "word.startswith(prefix) tells whether it starts with the prefix."],
    [r`n = int(input())
historico = input().split()
prefixo = input()
contagem: dict[str, int] = {}
`, r`n = int(input())
history = input().split()
prefix = input()
count: dict[str, int] = {}
`],
    ["8\ncasa casa carro casa carta carro cama cafe\nca\n", "3\nsol lua mar\nx\n", "5\nbola bala bola bolo bala\nb\n", "4\nab ab ab ab\nab\n", "6\nzebra zoo zoo zip zip zero\nz\n"],
  ),
  quiz("py-i-q-linguagem", ["Quiz: linguagem", "Quiz: language"], [
    choice(["O que um modelo de bigramas guarda?", "What does a bigram model store?"], [["Para cada palavra, quais palavras vêm depois e quantas vezes", "For each word, which words come after it and how many times"], ["O significado de cada palavra", "The meaning of each word"], ["A gramática da língua", "The grammar of the language"], ["Só as letras do texto", "Only the letters of the text"]], 0, ["É um modelo de contagem de pares seguidos.", "It is a model counting consecutive pairs."]),
    choice(["Por que o texto gerado por bigramas só é coerente de uma palavra para a seguinte?", "Why is text generated by bigrams only coherent from one word to the next?"], [["Cada palavra é sorteada olhando só a anterior", "Each word is drawn looking only at the previous one"], ["O sorteio é muito aleatório", "The draw is too random"], ["Falta vocabulário", "There is not enough vocabulary"], ["Por causa da seed", "Because of the seed"]], 0, ["Mais contexto (n-gramas maiores, ou atenção em LLMs) melhora a coerência.", "More context (bigger n-grams, or attention in LLMs) improves coherence."]),
    choice(["Qual é a **tarefa** que um LLM realiza?", "What is the **task** an LLM performs?"], [["Prever o próximo token dado o texto até agora", "Predicting the next token given the text so far"], ["Buscar a resposta num banco de dados de frases prontas", "Looking up the answer in a database of ready-made sentences"], ["Traduzir tudo para inglês", "Translating everything into English"], ["Contar palavras", "Counting words"]], 0, ["A mesma tarefa do bigrama, com uma forma muito mais poderosa de calcular as probabilidades.", "The same task as the bigram, with a much more powerful way of computing the probabilities."]),
    choice(["O que a rede neural de um LLM faz melhor que a contagem de bigramas?", "What does an LLM's neural network do better than bigram counting?"], [["Generaliza para contextos que nunca viu e usa todo o texto anterior", "It generalizes to contexts it never saw and uses all the previous text"], ["Guarda o texto original inteiro", "It stores the whole original text"], ["Evita usar probabilidades", "It avoids using probabilities"], ["Usa menos memória", "It uses less memory"]], 0, ["Esses são os papéis dos parâmetros aprendidos e da atenção.", "Those are the roles of the learned parameters and of attention."]),
    num(["No texto \"o gato viu o rato e o gato fugiu\", quantas vezes aparece o bigrama (\"o\", \"gato\")?", "In the text \"the cat saw the mouse and the cat fled\", how many times does the bigram (\"the\", \"cat\") appear?"], 2, ["\"o gato viu\" e \"o gato fugiu\".", "\"the cat saw\" and \"the cat fled\"."]),
  ]),
]);
