import { r } from "../h";

export const SOL: Record<string, string> = {
  "py-i-jarros": r`a, b, alvo = map(int, input().split())
dist = [[-1] * (b + 1) for _ in range(a + 1)]
dist[0][0] = 0
fila: list[tuple[int, int]] = [(0, 0)]
i = 0
resp = -1
while i < len(fila):
    x, y = fila[i]
    i += 1
    if x == alvo or y == alvo:
        resp = dist[x][y]
        break
    t1 = min(x, b - y)
    t2 = min(y, a - x)
    viz = [(a, y), (x, b), (0, y), (x, 0), (x - t1, y + t1), (x + t2, y - t2)]
    for nx, ny in viz:
        if dist[nx][ny] == -1:
            dist[nx][ny] = dist[x][y] + 1
            fila.append((nx, ny))
print(resp)
`,
  "py-i-labirinto": r`h, w = map(int, input().split())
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
k = 0
while k < len(fila):
    r0, c0 = fila[k]
    k += 1
    for d in range(4):
        nr = r0 + dr[d]
        nc = c0 + dc[d]
        if 0 <= nr < h and 0 <= nc < w and g[nr][nc] != "#" and dist[nr][nc] == -1:
            dist[nr][nc] = dist[r0][c0] + 1
            fila.append((nr, nc))
print(dist[er][ec])
`,
  "py-i-travessia": r`n = int(input())


def segura(m, c, n):
    if m != 0 and c > m:
        return False
    if n - m != 0 and n - c > n - m:
        return False
    return True


dist = [[-1] * (2 * n + 2) for _ in range(n + 1)]
dist[n][2 * n + 1] = 0
fila: list[tuple[int, int, int]] = [(n, n, 1)]
i = 0
while i < len(fila):
    m, c, b = fila[i]
    i += 1
    for dm in range(3):
        for dc in range(3):
            if dm + dc < 1 or dm + dc > 2:
                continue
            if b == 1:
                nm = m - dm
                nc = c - dc
            else:
                nm = m + dm
                nc = c + dc
            if nm < 0 or nm > n or nc < 0 or nc > n:
                continue
            if not segura(nm, nc, n):
                continue
            nb = 1 - b
            if dist[nm][2 * nc + nb] == -1:
                dist[nm][2 * nc + nb] = dist[m][2 * c + b] + 1
                fila.append((nm, nc, nb))
print(dist[0][0])
`,
  "py-i-custo": r`import heapq

h, w = map(int, input().split())
g = [input() for _ in range(h)]
INF = 10 ** 9
dist = [[INF] * w for _ in range(h)]
dist[0][0] = 0
fila: list[tuple[int, int, int]] = [(0, 0, 0)]
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
while len(fila) > 0:
    d0, r0, c0 = heapq.heappop(fila)
    if d0 > dist[r0][c0]:
        continue
    for k in range(4):
        nr = r0 + dr[k]
        nc = c0 + dc[k]
        if 0 <= nr < h and 0 <= nc < w:
            nd = d0 + int(g[nr][nc])
            if nd < dist[nr][nc]:
                dist[nr][nc] = nd
                heapq.heappush(fila, (nd, nr, nc))
print(dist[h - 1][w - 1])
`,
  "py-i-astar": r`import heapq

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

# BFS
dist = [[-1] * w for _ in range(h)]
dist[sr][sc] = 0
fila: list[tuple[int, int]] = [(sr, sc)]
k = 0
exp_bfs = 0
custo = -1
while k < len(fila):
    r0, c0 = fila[k]
    k += 1
    exp_bfs += 1
    if r0 == er and c0 == ec:
        custo = dist[r0][c0]
        break
    for d in range(4):
        nr = r0 + dr[d]
        nc = c0 + dc[d]
        if 0 <= nr < h and 0 <= nc < w and g[nr][nc] != "#" and dist[nr][nc] == -1:
            dist[nr][nc] = dist[r0][c0] + 1
            fila.append((nr, nc))

# A*
INF = 10 ** 9
gd = [[INF] * w for _ in range(h)]
gd[sr][sc] = 0
heap: list[tuple[int, int, int, int]] = [(abs(sr - er) + abs(sc - ec), 0, sr, sc)]
exp_a = 0
while len(heap) > 0:
    f, ng0, r0, c0 = heapq.heappop(heap)
    g0 = -ng0
    if g0 > gd[r0][c0]:
        continue
    exp_a += 1
    if r0 == er and c0 == ec:
        break
    for d in range(4):
        nr = r0 + dr[d]
        nc = c0 + dc[d]
        if 0 <= nr < h and 0 <= nc < w and g[nr][nc] != "#":
            ng = g0 + 1
            if ng < gd[nr][nc]:
                gd[nr][nc] = ng
                heapq.heappush(heap, (ng + abs(nr - er) + abs(nc - ec), -ng, nr, nc))
print(f"custo={custo} bfs={exp_bfs} astar={exp_a}")
`,
  "py-i-oito": r`inicio = input()
meta = "123456780"
dist: dict[str, int] = {inicio: 0}
fila = [inicio]
k = 0
resp = -1
while k < len(fila):
    s = fila[k]
    k += 1
    if s == meta:
        resp = dist[s]
        break
    i = s.find("0")
    outros = []
    if i >= 3:
        outros.append(i - 3)
    if i < 6:
        outros.append(i + 3)
    if i % 3 > 0:
        outros.append(i - 1)
    if i % 3 < 2:
        outros.append(i + 1)
    for j in outros:
        a = min(i, j)
        b = max(i, j)
        t = s[:a] + s[b] + s[a + 1:b] + s[a] + s[b + 1:]
        if t not in dist:
            dist[t] = dist[s] + 1
            fila.append(t)
print(resp)
`,
  "py-i-velha": r`LINHAS = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]


def vencedor(t):
    for a, b, c in LINHAS:
        if t[a] != "." and t[a] == t[b] and t[b] == t[c]:
            return t[a]
    return "."


def valor(t, vez):
    w = vencedor(t)
    if w == "X":
        return 1
    if w == "O":
        return -1
    melhor = -2 if vez == "X" else 2
    jogou = False
    for i in range(9):
        if t[i] == ".":
            jogou = True
            t[i] = vez
            v = valor(t, "O" if vez == "X" else "X")
            t[i] = "."
            if vez == "X":
                melhor = max(melhor, v)
            else:
                melhor = min(melhor, v)
    if not jogou:
        return 0
    return melhor


tab = list(input())
vez = input()
v = valor(tab, vez)
if v == 1:
    print("X")
elif v == -1:
    print("O")
else:
    print("empate")
`,
  "py-i-nim": r`n = int(input())
ganha = [False] * (n + 1)
for i in range(1, n + 1):
    for k in range(1, 4):
        if i - k >= 0 and not ganha[i - k]:
            ganha[i] = True
print("A" if ganha[n] else "B")
print("".join("G" if x else "P" for x in ganha))
`,
  "py-i-alfabeta": r`d = int(input())
folhas = list(map(int, input().split()))
cont = 0


def minimax(ini, prof, eh_max):
    global cont
    if prof == d:
        cont += 1
        return folhas[ini]
    tam = 2 ** (d - prof - 1)
    a = minimax(ini, prof + 1, not eh_max)
    b = minimax(ini + tam, prof + 1, not eh_max)
    return max(a, b) if eh_max else min(a, b)


def poda(ini, prof, eh_max, alfa, beta):
    global cont
    if prof == d:
        cont += 1
        return folhas[ini]
    tam = 2 ** (d - prof - 1)
    if eh_max:
        melhor = -10 ** 9
        for k in range(2):
            v = poda(ini + k * tam, prof + 1, False, alfa, beta)
            melhor = max(melhor, v)
            alfa = max(alfa, melhor)
            if alfa >= beta:
                break
        return melhor
    melhor = 10 ** 9
    for k in range(2):
        v = poda(ini + k * tam, prof + 1, True, alfa, beta)
        melhor = min(melhor, v)
        beta = min(beta, melhor)
        if alfa >= beta:
            break
    return melhor


vm = minimax(0, 0, True)
n1 = cont
cont = 0
va = poda(0, 0, True, -10 ** 9, 10 ** 9)
n2 = cont
print(f"valor={va} minimax={n1} alfabeta={n2}")
`,
  "py-i-rainhas": r`n = int(input())
col = [False] * n
d1 = [False] * (2 * n)
d2 = [False] * (2 * n)
pos = [0] * n
total = 0
primeira = ""


def coloca(i):
    global total, primeira
    if i == n:
        if total == 0:
            primeira = " ".join(str(x) for x in pos)
        total += 1
        return
    for c in range(n):
        if not col[c] and not d1[i + c] and not d2[i - c + n - 1]:
            col[c] = True
            d1[i + c] = True
            d2[i - c + n - 1] = True
            pos[i] = c
            coloca(i + 1)
            col[c] = False
            d1[i + c] = False
            d2[i - c + n - 1] = False


coloca(0)
print(total)
print(primeira if total > 0 else "-")
`,
  "py-i-sudoku": r`g = []
for _ in range(9):
    g.append([0 if ch == "." else int(ch) for ch in input()])


def serve(r, c, d):
    for i in range(9):
        if g[r][i] == d or g[i][c] == d:
            return False
    br = r // 3 * 3
    bc = c // 3 * 3
    for i in range(3):
        for j in range(3):
            if g[br + i][bc + j] == d:
                return False
    return True


def resolver(k):
    if k == 81:
        return True
    r = k // 9
    c = k % 9
    if g[r][c] != 0:
        return resolver(k + 1)
    for d in range(1, 10):
        if serve(r, c, d):
            g[r][c] = d
            if resolver(k + 1):
                return True
            g[r][c] = 0
    return False


resolver(0)
for i in range(9):
    print("".join(str(x) for x in g[i]))
`,
  "py-i-coloracao": r`n, m, k = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
cor = [-1] * n


def pinta(i):
    if i == n:
        return True
    for c in range(k):
        ok = True
        for v in adj[i]:
            if cor[v] == c:
                ok = False
        if ok:
            cor[i] = c
            if pinta(i + 1):
                return True
            cor[i] = -1
    return False


if pinta(0):
    print(" ".join(str(x) for x in cor))
else:
    print("impossivel")
`,
  "py-i-bayes": r`prev = float(input())
sens = float(input())
espec = float(input())
pos = sens * prev + (1 - espec) * (1 - prev)
print(f"{sens * prev / pos:.4f}")
`,
  "py-i-pi": r`import random

seed, n = map(int, input().split())
random.seed(seed)
dentro = 0
for _ in range(n):
    x = random.random()
    y = random.random()
    if x * x + y * y <= 1:
        dentro += 1
print(f"{4 * dentro / n:.5f}")
`,
  "py-i-monty": r`import random

seed, n = map(int, input().split())
random.seed(seed)
manter = 0
trocar = 0
for _ in range(n):
    carro = random.randint(0, 2)
    escolha = random.randint(0, 2)
    aberta = 0
    while aberta == escolha or aberta == carro:
        aberta += 1
    outra = 3 - escolha - aberta
    if escolha == carro:
        manter += 1
    if outra == carro:
        trocar += 1
print(f"manter={manter} trocar={trocar}")
`,
  "py-i-markov": r`t = []
for _ in range(2):
    t.append(list(map(float, input().split())))
s, k = map(int, input().split())
p = [0.0, 0.0]
p[s] = 1.0
for _ in range(k):
    novo = [0.0, 0.0]
    for j in range(2):
        for i in range(2):
            novo[j] += p[i] * t[i][j]
    p = novo
print(f"sol={p[0]:.4f} chuva={p[1]:.4f}")
`,
  "py-i-bigramas": r`palavras = input().split()
p = input()
contagem: dict[str, int] = {}
for i in range(len(palavras) - 1):
    chave = palavras[i] + " " + palavras[i + 1]
    if chave in contagem:
        contagem[chave] += 1
    else:
        contagem[chave] = 1
melhor = "?"
melhor_n = 0
for chave in sorted(contagem):
    partes = chave.split()
    if partes[0] == p and contagem[chave] > melhor_n:
        melhor_n = contagem[chave]
        melhor = partes[1]
print(melhor)
`,
  "py-i-gerar": r`import random

palavras = input().split()
atual = input()
k = int(input())
seed = int(input())
random.seed(seed)
seguintes: dict[str, list[str]] = {}
saida = [atual]
for i in range(len(palavras) - 1):
    a = palavras[i]
    if a not in seguintes:
        seguintes[a] = []
    seguintes[a].append(palavras[i + 1])
for _ in range(k):
    if atual not in seguintes:
        break
    opcoes = seguintes[atual]
    atual = random.choice(opcoes)
    saida.append(atual)
print(" ".join(saida))
`,
  "py-i-autocompletar": r`n = int(input())
historico = input().split()
prefixo = input()
contagem: dict[str, int] = {}
for w in historico:
    if w in contagem:
        contagem[w] += 1
    else:
        contagem[w] = 1
cand: list[tuple[int, str]] = []
for w in sorted(contagem):
    if w.startswith(prefixo):
        cand.append((-contagem[w], w))
cand.sort()
res = []
for i in range(min(3, len(cand))):
    res.append(cand[i][1])
print(" ".join(res) if len(res) > 0 else "-")
`,
};
