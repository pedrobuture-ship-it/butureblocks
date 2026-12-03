// Programas de exemplo em Python usados nos testes: cada um roda no CPython e no tradutor+GCC e a saída tem de ser igual.
export interface Sample {
  name: string;
  src: string;
  stdin?: string;
}

export const SAMPLES: Sample[] = [
  {
    name: "ola e contas",
    src: `print("Olá, mundo!")
a = 7
b = 2
print(a + b, a - b, a * b)
print(a / b, a // b, a % b, a ** b)
print(-7 // 2, -7 % 2, 7 // -2, 7 % -2)
x = 3.5
print(x * 2, x + 1, 10 / 4)
print(True, False, 1 == 1)
print("a", "b", sep="-", end="!\\n")
print()
print(0.1 + 0.2, 1e16, 1e15, 1.5e-7, 100.0, 2.5, 3.0 * 2)
`,
  },
  {
    name: "controle de fluxo",
    src: `n = 10
total = 0
for i in range(n):
    if i % 2 == 0:
        continue
    if i > 8:
        break
    total += i
print(total)
i = 0
while i < 5:
    print(i, end=" ")
    i += 1
print()
for k in range(10, 0, -3):
    print(k)
for k in range(2, 20, 5):
    print(k, end=",")
print()
x = 15
if x < 10:
    print("pequeno")
elif x < 20:
    print("médio")
else:
    print("grande")
print("par" if x % 2 == 0 else "ímpar")
for a in range(3):
    for b in range(3):
        if a == b:
            print(a, b)
`,
  },
  {
    name: "funcoes e recursao",
    src: `def fat(n):
    if n <= 1:
        return 1
    return n * fat(n - 1)

def fib(n: int) -> int:
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

def soma(a, b=10):
    return a + b

def media(xs):
    t = 0.0
    for x in xs:
        t += x
    return t / len(xs)

def diz(nome, vezes):
    for i in range(vezes):
        print("oi,", nome)

print(fat(10), fib(15))
print(soma(1), soma(1, 2), soma(b=5, a=3))
print(media([1, 2, 3, 4]))
diz("Ana", 2)
`,
  },
  {
    name: "listas",
    src: `xs = [5, 3, 8, 1]
print(xs)
xs.append(10)
xs.insert(1, 99)
print(xs, len(xs))
print(xs[0], xs[-1], xs[1:3], xs[::-1], xs[:2], xs[2:])
xs.sort()
print(xs)
xs.sort(reverse=True)
print(xs)
print(sorted(xs), min(xs), max(xs), sum(xs))
print(xs.pop(), xs.pop(0), xs)
xs.remove(8)
print(xs, 3 in xs, 99 in xs, 100 not in xs)
ys = xs.copy()
ys.reverse()
print(ys, xs == ys, xs == xs.copy())
zs = xs + ys
print(zs, [0] * 3, len(zs))
nomes = ["bia", "ana", "carlos"]
nomes.sort()
print(nomes, "ana" in nomes)
vazia = []
vazia.append(1.5)
vazia.append(2.5)
print(vazia)
vazia[0] = 7.5
vazia[1] += 1
print(vazia)
fl = [True, False, True]
print(fl, fl.count(True))
print(xs.index(5) if 5 in xs else -1)
`,
  },
  {
    name: "textos",
    src: `s = "Python é legal"
print(len(s), s.upper(), s.lower(), s[0], s[-1], s[2:6])
print(s.replace("legal", "ótimo"), s.startswith("Py"), s.endswith("x"))
print(s.find("é"), s.find("zzz"), s.count("l"))
print("  espaço  ".strip() + "|", "a,b,c".split(","), "um dois  tres".split())
print("-".join(["a", "b", "c"]), "ab" * 3, "x" + "y")
print("abc" < "abd", "a" == "a", "b" != "b")
for ch in "olá":
    print(ch, end=".")
print()
print("123".isdigit(), "12a".isdigit(), "abc".isalpha(), "Abc".capitalize())
print(s[::-1], s[::2])
print(ord("a"), chr(98), ord("é"), chr(233))
nome = "Ana"
idade = 30
altura = 1.7
print(f"{nome} tem {idade} anos e {altura} m")
print(f"{altura:.2f} | {idade:5d} | {nome:>6} | {nome:<6}| {nome:^7}|")
print(f"{1234567:,} {255:x} {255:08b} {3.14159:8.3f} {0.5:%}")
print(f"{idade + 1} {nome.upper()} {'x' * 3}")
print(f"{{chaves}}")
`,
  },
  {
    name: "entrada",
    stdin: "Maria\n42\n3.5\n",
    src: `nome = input("Nome: ")
idade = int(input("Idade: "))
nota = float(input())
print(f"Olá, {nome}! Em 10 anos terá {idade + 10}.")
print(nota * 2)
`,
  },
  {
    name: "globais",
    src: `contador = 0
limite = 3

def inc():
    global contador
    contador += 1

def mostra():
    print("contador =", contador, "limite =", limite)

for _ in range(limite):
    inc()
mostra()
nomes = []

def add(n):
    nomes.append(n)

add("x")
add("y")
print(nomes)
`,
  },
  {
    name: "compreensao",
    src: `quadrados = [x * x for x in range(6)]
pares = [x for x in range(10) if x % 2 == 0]
print(quadrados, pares)
palavras = ["um", "dois", "tres"]
tam = [len(p) for p in palavras]
mai = [p.upper() for p in palavras]
print(tam, mai)

def dobra(xs):
    return [x * 2 for x in xs]

print(dobra([1, 2, 3]))
quadrados = [q + 1 for q in quadrados if q > 1]
print(quadrados)
`,
  },
  {
    name: "enumerate e zip",
    src: `frutas = ["maçã", "pera", "uva"]
precos = [3.5, 2.0, 8.25]
for i, f in enumerate(frutas):
    print(i, f)
for i, f in enumerate(frutas, 1):
    print(i, f)
for f, p in zip(frutas, precos):
    print(f, p)
for x in sorted(precos, reverse=True):
    print(x)
for x in frutas[1:]:
    print(x)
`,
  },
  {
    name: "numeros",
    src: `print(7 // 2, -7 // 2, 7.5 // 2, -7.5 // 2, 7 % 3, -7 % 3, 7.5 % 2, -7.5 % 2)
print(2 ** 10, 2 ** 0.5, 2 ** -1, 10 ** 15)
print(round(2.5), round(3.5), round(-2.5), round(2.567, 2), round(7))
print(abs(-3), abs(-2.5), min(3, 1, 2), max(1.5, 2.5), max(2.5, 3.5, 1.5))
print(int(3.9), int(-3.9), int("12"), float("1.5"), float(3), str(12) + str(1.5) + str(True))
print(bool(0), bool(5), bool(""), bool("a"), bool(0.0))
print(1 < 2 < 3, 1 < 3 < 2, 3 > 2 >= 2)
print(10 / 3, 1 / 3, 2 / 3, 1e-5, 123456789.123456789)
print(7 & 3, 7 | 8, 5 ^ 1, 1 << 4, 256 >> 2, ~5)
x = 5
x **= 2
x //= 3
x %= 5
print(x)
y = 10
y /= 4
print(y)
import math
print(math.sqrt(16), math.floor(3.7), math.ceil(3.2), math.pi, math.pow(2, 3), math.gcd(12, 18))
print(math.floor(-3.5), math.ceil(-3.5), math.trunc(-3.5), math.log(math.e), math.hypot(3, 4))
`,
  },
  {
    name: "troca e tupla",
    src: `a, b = 1, 2
a, b = b, a
print(a, b)
xs = [1, 2, 3]
xs[0], xs[2] = xs[2], xs[0]
print(xs)
x, y, z = 1, 2.5, "t"
print(x, y, z)
`,
  },
  {
    name: "tipos que se ampliam",
    src: `total = 0
for p in [1.5, 2.5]:
    total += p
print(total)
m = 0
m = m + 0.5
print(m)
`,
  },
  {
    name: "main guard e docstring",
    src: `"""Programa de teste."""

def saudacao(n):
    """diz oi"""
    return "oi " + n

if __name__ == "__main__":
    print(saudacao("Bia"))
`,
  },
  {
    name: "jogo simples",
    stdin: "50\n75\n60\n",
    src: `segredo = 60
tentativas = 0
while True:
    palpite = int(input("Palpite: "))
    tentativas += 1
    if palpite < segredo:
        print("maior")
    elif palpite > segredo:
        print("menor")
    else:
        print(f"Acertou em {tentativas} tentativas!")
        break
`,
  },
  {
    name: "busca binaria e bolha",
    src: `def bolha(v):
    n = len(v)
    for i in range(n):
        for j in range(n - i - 1):
            if v[j] > v[j + 1]:
                v[j], v[j + 1] = v[j + 1], v[j]

def busca(v, alvo):
    lo = 0
    hi = len(v) - 1
    while lo <= hi:
        meio = (lo + hi) // 2
        if v[meio] == alvo:
            return meio
        elif v[meio] < alvo:
            lo = meio + 1
        else:
            hi = meio - 1
    return -1

v = [9, 4, 7, 1, 8, 2]
bolha(v)
print(v)
print(busca(v, 7), busca(v, 5))
primos = []
for n in range(2, 30):
    ehprimo = True
    for d in range(2, n):
        if n % d == 0:
            ehprimo = False
            break
    if ehprimo:
        primos.append(n)
print(primos)
`,
  },
  {
    name: "nao e booleano",
    src: `xs = [1, 2]
if xs:
    print("tem")
nome = ""
if not nome:
    print("vazio")
n = 0
if n or xs:
    print("ok")
if xs and len(xs) > 1:
    print("dois")
v: list[int] = []
print(len(v) == 0, v == [])
`,
  },
  {
    name: "map, any, all, key e geradores",
    stdin: "3 1 4 1 5 9 2 6\npera uva figo banana kiwi\n",
    src: `nums = list(map(int, input().split()))
palavras = input().split()
print(nums)
print(sum(x * x for x in nums), max(x for x in nums if x < 6))
print(any([n > 8 for n in nums]), all([n > 0 for n in nums]), any(n > 100 for n in nums))
print(sorted(palavras, key=len), sorted(palavras, key=len, reverse=True))
print(max(palavras, key=len), min(palavras, key=len))
print(" ".join(str(n * 2) for n in nums))
print(" ".join([p.upper() for p in palavras]))
print(len([n for n in nums if n % 2 == 0]), sum([n for n in nums if n > 3]))


def resto(n):
    return n % 3


nums.sort(key=resto)
print(nums)
print(sorted(nums, key=resto, reverse=True))
print(min(nums, key=resto), max(nums, key=resto))
print(list(map(float, ["1.5", "2"])), list(map(str, nums)), list(map(abs, [-3, 4])))
total = 0
for n in map(int, ["10", "20"]):
    total += n
print(total)
`,
  },
  {
    name: "listas de listas (matrizes)",
    src: `def tabela(n: int, m: int) -> list[list[int]]:
    return [[i * j for j in range(m)] for i in range(n)]


def transposta(a: list[list[int]]) -> list[list[int]]:
    return [[a[i][j] for i in range(len(a))] for j in range(len(a[0]))]


def soma_linhas(a):
    return [sum(linha) for linha in a]


t = tabela(3, 4)
print(t)
print(transposta(t))
print(soma_linhas(t))
t[1][2] = 99
t[2][3] += 5
print(t[1], t[2], t[-1][-1])
grade = [[0] * 3 for _ in range(2)]
grade[0][1] = 7
print(grade)
compart = [[0] * 2] * 2
compart[0][0] = 1
print(compart)
copia = [linha[:] for linha in t]
copia[0][0] = -1
print(t[0], copia[0])
vizinhos: list[list[int]] = [[] for _ in range(4)]
vizinhos[0].append(1)
vizinhos[0].append(2)
vizinhos[2].append(3)
print(vizinhos, len(vizinhos[0]))
for i, linha in enumerate(t):
    for x in linha:
        if x > 8:
            print(i, x)
palavras = [["a", "b"], ["c"]]
print(palavras, [1, 2] in [[1, 2], [3]], [[1, 2], [3]] == [[1, 2], [3]])
print(sorted([[3, 1], [1, 2], [1]]), min([[2], [1, 5]]), max([[2], [1, 5]]))
print(sorted(t, key=len), max(t, key=sum))
fl = [[1.5, 2.0], [0.25]]
print(fl, [len(x) for x in fl])
`,
  },
  {
    name: "tuplas",
    src: `def idade_de(p: tuple[str, int]) -> int:
    return p[1]


def divmod2(a: int, b: int):
    return a // b, a % b


def extremos(xs):
    return min(xs), max(xs)


q, r = divmod2(17, 5)
print(q, r)
lo, hi = extremos([4, 9, 2, 7])
print(lo, hi)
par = (3, "tres")
print(par, par[0], par[1], par[-1], len(par))
a, b = par
print(a, b)
pessoas = [("Ana", 31), ("Bia", 25), ("Caio", 40)]
for nome, idade in pessoas:
    print(nome, idade)
pessoas.append(("Davi", 19))
print(sorted(pessoas))
print(sorted(pessoas, key=idade_de), len(pessoas))
mais_novo = min(pessoas, key=idade_de)
print(mais_novo)
print((1, 2) < (1, 3), (1, 2) == (1, 2), (2, 0) > (1, 9), (1, 2) != (1, 2))
print(("a", 1.5) in [("a", 1.5), ("b", 2.0)])
pontos = [(i, i * i) for i in range(4)]
print(pontos)
fila = [(0, 0)]
fila.append((1, 2))
x, y = fila[1]
print(x, y)
x, y = y, x
print(x, y)
u, v = "7 8".split()
print(u, v)
pares: list[tuple[int, str]] = []
pares.append((1, "um"))
print(pares)
`,
  },
  {
    name: "random igual ao do Python e heapq",
    src: `import random
import heapq

random.seed(42)
print(random.random(), random.random())
print([random.randint(1, 6) for _ in range(8)])
print(random.randrange(10), random.randrange(5, 50, 5), random.randrange(100, 0, -7))
print(random.uniform(1, 2))
print(random.gauss(0, 1), random.gauss(10, 2), random.gauss(0, 1))
cartas = [1, 2, 3, 4, 5, 6, 7, 8]
random.shuffle(cartas)
print(cartas)
nomes = ["a", "b", "c", "d"]
print(random.choice(nomes), random.choice(nomes))
random.seed(2024)
print(random.randint(0, 10 ** 12), random.randint(-5, 5))
random.seed(0)
print(random.random())

fila = []
for x in [5, 3, 8, 1, 9, 2, 7]:
    heapq.heappush(fila, x)
print(fila)
print(heapq.heappop(fila), heapq.heappop(fila), fila)
pares = [(3, "c"), (1, "a"), (2, "b"), (1, "z")]
heapq.heapify(pares)
print(pares)
while pares:
    print(heapq.heappop(pares))
`,
  },
  {
    name: "ordem de avaliação como no Python",
    src: `contador = 0


def passo(x: int) -> int:
    global contador
    contador += 1
    print("passo", x, contador)
    return contador * 10 + x


def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)


a = passo(1) + passo(2) * passo(3)
print(a)
print(passo(4), passo(5), passo(6))
b = [passo(7), passo(8)]
print(b, fib(15))
x = int(input()) - int(input())
print(x)
nums = [1, 2, 3, 4]
print(nums.pop() + nums.pop(), nums)
`,
    stdin: "10\n3\n",
  },
  {
    name: "dicionários e conjuntos",
    src: `def contar(palavras: list[str]) -> dict[str, int]:
    c: dict[str, int] = {}
    for p in palavras:
        if p in c:
            c[p] += 1
        else:
            c[p] = 1
    return c


texto = "o rato roeu a roupa do rei de roma o rato"
c = contar(texto.split())
print(c)
print(len(c), c["rato"], c.get("gato", 0), "rei" in c, "gato" in c)
for p in sorted(c):
    print(p, c[p])
for p, n in c.items():
    if n > 1:
        print(p, n)
melhor = max(c, key=c.get)
print(melhor, c[melhor])
print(sorted(c.values(), reverse=True), list(c.keys())[:3])
memo: dict[int, int] = {}


def fib(n: int) -> int:
    if n < 2:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]


print(fib(60), len(memo))
grafo: dict[int, list[int]] = {}
for a, b in [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5)]:
    grafo.setdefault(a, []).append(b)
    grafo.setdefault(b, []).append(a)
print(grafo)
visitados = set()
fila = [1]
visitados.add(1)
while fila:
    u = fila.pop(0)
    for v in grafo[u]:
        if v not in visitados:
            visitados.add(v)
            fila.append(v)
print(sorted(visitados), len(visitados))
s1 = {1, 2, 3, 4}
s2 = {3, 4, 5}
print(sorted(s1 | s2), sorted(s1 & s2), sorted(s1 - s2), sorted(s1 ^ s2), s1 <= s2, {3} <= s2, s1 == {4, 3, 2, 1})
d = {"x": 1, "y": 2}
d["z"] = 3
del d["x"]
print(d, d.pop("y"), d, d.pop("q", -1))
vistos = {(0, 0), (1, 2)}
vistos.add((2, 3))
print((1, 2) in vistos, (9, 9) in vistos, len(vistos), sorted(vistos))
anagramas: dict[str, list[str]] = {}
for w in ["listen", "silent", "enlist", "google", "gogole", "cat"]:
    chave = "".join(sorted(w))
    if chave not in anagramas:
        anagramas[chave] = []
    anagramas[chave].append(w)
print(anagramas)
quad = {i: i * i for i in range(5)}
pares = {x for x in [1, 2, 2, 3, 3, 3]}
print(quad, sorted(pares), dict([("a", 1), ("b", 2)]))
vazio = {}
vazio["k"] = [1, 2]
print(vazio, not {}, bool({1: 2}))
`,
  },
];

/** Programas que precisam falhar em tempo de execução com a mesma mensagem do Python. */
export const FAILING: Sample[] = [
  { name: "divisao por zero", src: "a = 0\nprint(10 / a)\n" },
  { name: "div inteira por zero", src: "a = 0\nprint(10 // a)\n" },
  { name: "indice fora", src: "xs = [1, 2]\nprint(xs[5])\n" },
  { name: "indice de texto", src: 's = "ab"\nprint(s[9])\n' },
  { name: "int invalido", src: 'print(int("abc"))\n' },
  { name: "pop vazio", src: "xs = [1]\nxs.pop()\nxs.pop()\n" },
  { name: "assert", src: "x = 3\nassert x == 4, \"x errado\"\n" },
  { name: "float invalido", src: 'print(float("x"))\n' },
  { name: "chave ausente", src: 'd = {"a": 1}\nprint(d["b"])\n' },
  { name: "chave ausente (tupla)", src: "d = {(1, 2): 3}\nprint(d[(2, 1)])\n" },
  { name: "desempacotar a mais", src: "a, b = [1, 2, 3]\nprint(a, b)\n" },
  { name: "desempacotar a menos", src: 'a, b, c = "x y".split()\nprint(a, b, c)\n' },
  { name: "remover do conjunto", src: "s = {1, 2}\ns.remove(5)\n" },
];
