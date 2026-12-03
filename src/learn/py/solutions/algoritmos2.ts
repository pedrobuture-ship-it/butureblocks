import { r } from "../h";

export const SOL: Record<string, string> = {
  "py-a-transposta": r`r, c = map(int, input().split())
m = []
for i in range(r):
    m.append(list(map(int, input().split())))
for j in range(c):
    linha = []
    for i in range(r):
        linha.append(m[i][j])
    print(" ".join(str(x) for x in linha))
`,
  "py-a-mult-matriz": r`n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
b = [list(map(int, input().split())) for _ in range(n)]
for i in range(n):
    linha = []
    for j in range(n):
        s = 0
        for k in range(n):
            s += a[i][k] * b[k][j]
        linha.append(s)
    print(" ".join(str(x) for x in linha))
`,
  "py-a-vida": r`h, w, g = map(int, input().split())
grade = []
for _ in range(h):
    linha = input()
    grade.append([1 if ch == "#" else 0 for ch in linha])
for _ in range(g):
    nova = [[0] * w for _ in range(h)]
    for i in range(h):
        for j in range(w):
            viz = 0
            for di in range(-1, 2):
                for dj in range(-1, 2):
                    if di == 0 and dj == 0:
                        continue
                    ni = i + di
                    nj = j + dj
                    if 0 <= ni < h and 0 <= nj < w:
                        viz += grade[ni][nj]
            if grade[i][j] == 1 and (viz == 2 or viz == 3):
                nova[i][j] = 1
            elif grade[i][j] == 0 and viz == 3:
                nova[i][j] = 1
    grade = nova
for i in range(h):
    print("".join("#" if x == 1 else "." for x in grade[i]))
`,
  "py-a-extremos": r`def resumo(v):
    menor = v[0]
    maior = v[0]
    soma = 0
    for x in v:
        if x < menor:
            menor = x
        if x > maior:
            maior = x
        soma += x
    return menor, maior, soma


n = int(input())
v = list(map(int, input().split()))
a, b, c = resumo(v)
print(a, b, c)
`,
  "py-a-pares": r`n = int(input())
pares = []
for _ in range(n):
    nome, nota = input().split()
    pares.append((-int(nota), nome))
pares.sort()
for neg, nome in pares:
    print(nome, -neg)
`,
  "py-a-contar-palavras": r`texto = input().lower().split()
contagem = {}
for p in texto:
    if p in contagem:
        contagem[p] += 1
    else:
        contagem[p] = 1
for p in sorted(contagem):
    print(f"{p}: {contagem[p]}")
`,
  "py-a-anagramas": r`n = int(input())
palavras = input().split()
grupos: dict[str, list[str]] = {}
for p in palavras:
    chave = "".join(sorted(p))
    if chave not in grupos:
        grupos[chave] = []
    grupos[chave].append(p)
for chave in sorted(grupos):
    print(" ".join(grupos[chave]))
`,
  "py-a-soma-dois": r`n = int(input())
v = list(map(int, input().split()))
alvo = int(input())
visto = {}
achou = False
for j in range(n):
    falta = alvo - v[j]
    if falta in visto:
        print(visto[falta], j)
        achou = True
        break
    visto[v[j]] = j
if not achou:
    print("nenhum")
`,
  "py-a-lab-duplicados": r`n = int(input())
v = list(range(n))
ops = 0
visto = set()
repetido = False
for x in v:
    ops += 1
    if x in visto:
        repetido = True
    visto.add(x)
print(ops)
`,
  "py-a-fib-memo": r`memo: dict[int, int] = {}
chamadas = 0


def fib(n):
    global chamadas
    chamadas += 1
    if n < 2:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]


n = int(input())
resultado = fib(n)
print(f"fib={resultado} chamadas={chamadas}")
`,
  "py-a-troco-min": r`n = int(input())
moedas = list(map(int, input().split()))
valor = int(input())
INF = 10 ** 9
dp = [INF] * (valor + 1)
dp[0] = 0
for v in range(1, valor + 1):
    for m in moedas:
        if m <= v and dp[v - m] + 1 < dp[v]:
            dp[v] = dp[v - m] + 1
print(dp[valor] if dp[valor] < INF else -1)
`,
  "py-a-mochila": r`n, cap = map(int, input().split())
pesos = []
valores = []
for _ in range(n):
    p, v = map(int, input().split())
    pesos.append(p)
    valores.append(v)
dp = [0] * (cap + 1)
for i in range(n):
    for w in range(cap, pesos[i] - 1, -1):
        dp[w] = max(dp[w], dp[w - pesos[i]] + valores[i])
print(dp[cap])
`,
  "py-a-lcs": r`a = input()
b = input()
n = len(a)
m = len(b)
dp = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    for j in range(1, m + 1):
        if a[i - 1] == b[j - 1]:
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
print(dp[n][m])
`,
  "py-a-intervalos": r`n = int(input())
reunioes = []
for _ in range(n):
    ini, fim = map(int, input().split())
    reunioes.append((fim, ini))
reunioes.sort()
ultimo = -1
cont = 0
for fim, ini in reunioes:
    if ini >= ultimo:
        cont += 1
        ultimo = fim
print(cont)
`,
  "py-a-bfs": r`n, m = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
s, t = map(int, input().split())
dist = [-1] * n
dist[s] = 0
fila = [s]
i = 0
while i < len(fila):
    u = fila[i]
    i += 1
    for v in adj[u]:
        if dist[v] == -1:
            dist[v] = dist[u] + 1
            fila.append(v)
print(dist[t])
`,
  "py-a-componentes": r`n, m = map(int, input().split())
adj: list[list[int]] = [[] for _ in range(n)]
for _ in range(m):
    a, b = map(int, input().split())
    adj[a].append(b)
    adj[b].append(a)
visto = [False] * n
comps = 0
for s in range(n):
    if not visto[s]:
        comps += 1
        pilha = [s]
        visto[s] = True
        while pilha:
            u = pilha.pop()
            for v in adj[u]:
                if not visto[v]:
                    visto[v] = True
                    pilha.append(v)
print(comps)
`,
  "py-a-lab-fib": r`memo: dict[int, int] = {}
chamadas = 0


def fib(n):
    global chamadas
    chamadas += 1
    if n < 2:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]


n = int(input())
fib(n)
print(chamadas)
`,
};
