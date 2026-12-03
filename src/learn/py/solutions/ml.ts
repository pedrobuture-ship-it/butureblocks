import { r } from "../h";

export const SOL: Record<string, string> = {
  "py-m-estatistica": r`import math

n = int(input())
xs = list(map(float, input().split()))
media = sum(xs) / n
var = 0.0
for x in xs:
    var += (x - media) * (x - media)
var = var / n
print(f"media={media:.4f} variancia={var:.4f} desvio={math.sqrt(var):.4f}")
`,
  "py-m-normalizar": r`import math

n = int(input())
xs = list(map(float, input().split()))
lo = min(xs)
hi = max(xs)
media = sum(xs) / n
var = 0.0
for x in xs:
    var += (x - media) * (x - media)
dp = math.sqrt(var / n)
print(" ".join(f"{(x - lo) / (hi - lo):.3f}" for x in xs))
print(" ".join(f"{(x - media) / dp:.3f}" for x in xs))
`,
  "py-m-treino-teste": r`import random

n = int(input())
f = float(input())
seed = int(input())
indices = list(range(n))
random.seed(seed)
random.shuffle(indices)
k = int(n * f)
print("treino: " + " ".join(str(i) for i in indices[:k]))
print("teste: " + " ".join(str(i) for i in indices[k:]))
`,
  "py-m-minimos": r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
mx = sum(xs) / n
my = sum(ys) / n
sxy = 0.0
sxx = 0.0
for i in range(n):
    sxy += (xs[i] - mx) * (ys[i] - my)
    sxx += (xs[i] - mx) * (xs[i] - mx)
a = sxy / sxx
b = my - a * mx
print(f"a={a:.4f} b={b:.4f}")
`,
  "py-m-erro": r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
a, b = map(float, input().split())
my = sum(ys) / n
res = 0.0
tot = 0.0
for i in range(n):
    e = ys[i] - (a * xs[i] + b)
    res += e * e
    tot += (ys[i] - my) * (ys[i] - my)
print(f"mse={res / n:.4f} r2={1 - res / tot:.4f}")
`,
  "py-m-correlacao": r`import math

n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
mx = sum(xs) / n
my = sum(ys) / n
sxy = 0.0
sxx = 0.0
syy = 0.0
for i in range(n):
    sxy += (xs[i] - mx) * (ys[i] - my)
    sxx += (xs[i] - mx) * (xs[i] - mx)
    syy += (ys[i] - my) * (ys[i] - my)
print(f"{sxy / math.sqrt(sxx * syy):.4f}")
`,
  "py-m-gd1d": r`x = float(input())
taxa = float(input())
passos = int(input())
for _ in range(passos):
    x = x - taxa * 2 * (x - 3)
print(f"x={x:.4f} f={(x - 3) * (x - 3) + 1:.4f}")
`,
  "py-m-gd-linear": r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
taxa = float(input())
epocas = int(input())
a = 0.0
b = 0.0
for _ in range(epocas):
    ga = 0.0
    gb = 0.0
    for i in range(n):
        e = a * xs[i] + b - ys[i]
        ga += e * xs[i]
        gb += e
    ga = 2 / n * ga
    gb = 2 / n * gb
    a = a - taxa * ga
    b = b - taxa * gb
mse = 0.0
for i in range(n):
    e = a * xs[i] + b - ys[i]
    mse += e * e
print(f"a={a:.4f} b={b:.4f} mse={mse / n:.4f}")
`,
  "py-m-taxas": r`xs = [1.0, 2.0, 3.0, 4.0]
ys = [2.0, 4.0, 6.0, 8.0]
k = int(input())
taxas = list(map(float, input().split()))
for taxa in taxas:
    a = 0.0
    b = 0.0
    for _ in range(30):
        ga = 0.0
        gb = 0.0
        for i in range(4):
            e = a * xs[i] + b - ys[i]
            ga += e * xs[i]
            gb += e
        a = a - taxa * (2 / 4 * ga)
        b = b - taxa * (2 / 4 * gb)
    mse = 0.0
    for i in range(4):
        e = a * xs[i] + b - ys[i]
        mse += e * e
    mse = mse / 4
    if mse > 1000000.0 or mse != mse:
        print(f"taxa={taxa:.4f} diverge")
    else:
        print(f"taxa={taxa:.4f} mse={mse:.4f}")
`,
  "py-m-acuracia": r`n = int(input())
real = list(map(int, input().split()))
prev = list(map(int, input().split()))
vp = 0
fp = 0
fn = 0
vn = 0
for i in range(n):
    if real[i] == 1 and prev[i] == 1:
        vp += 1
    elif real[i] == 0 and prev[i] == 1:
        fp += 1
    elif real[i] == 1 and prev[i] == 0:
        fn += 1
    else:
        vn += 1
prec = vp / (vp + fp) if vp + fp > 0 else 0.0
rev = vp / (vp + fn) if vp + fn > 0 else 0.0
print(f"acuracia={(vp + vn) / n:.4f} precisao={prec:.4f} revocacao={rev:.4f}")
`,
  "py-m-knn": r`n = int(input())
px: list[float] = []
py: list[float] = []
cl: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    px.append(float(sa))
    py.append(float(sb))
    cl.append(int(sc))
q = int(input())
consultas: list[tuple[float, float]] = []
for _ in range(q):
    qa, qb = map(float, input().split())
    consultas.append((qa, qb))
k = int(input())
for qx, qy in consultas:
    d: list[tuple[float, int]] = []
    for i in range(n):
        d.append(((px[i] - qx) * (px[i] - qx) + (py[i] - qy) * (py[i] - qy), i))
    d.sort()
    votos = [0] * 10
    for j in range(k):
        dist, idx = d[j]
        votos[cl[idx]] += 1
    melhor = 0
    for c in range(10):
        if votos[c] > votos[melhor]:
            melhor = c
    print(melhor)
`,
  "py-m-logistica": r`import math

n = int(input())
x1: list[float] = []
x2: list[float] = []
y: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    x1.append(float(sa))
    x2.append(float(sb))
    y.append(int(sc))
taxa = float(input())
epocas = int(input())
w1 = 0.0
w2 = 0.0
b = 0.0
for _ in range(epocas):
    g1 = 0.0
    g2 = 0.0
    gb = 0.0
    for i in range(n):
        z = w1 * x1[i] + w2 * x2[i] + b
        p = 1 / (1 + math.exp(-z))
        g1 += (p - y[i]) * x1[i]
        g2 += (p - y[i]) * x2[i]
        gb += p - y[i]
    w1 = w1 - taxa * g1 / n
    w2 = w2 - taxa * g2 / n
    b = b - taxa * gb / n
acertos = 0
for i in range(n):
    z = w1 * x1[i] + w2 * x2[i] + b
    p = 1 / (1 + math.exp(-z))
    pred = 1 if p >= 0.5 else 0
    if pred == y[i]:
        acertos += 1
print(f"w1={w1:.3f} w2={w2:.3f} b={b:.3f} acuracia={acertos / n:.3f}")
`,
  "py-m-gini": r`import math

n = int(input())
rotulos = list(map(int, input().split()))
cont = [0] * 10
for r in rotulos:
    cont[r] += 1
gini = 1.0
ent = 0.0
for c in cont:
    if c > 0:
        p = c / n
        gini -= p * p
        ent -= p * math.log2(p)
print(f"gini={gini:.4f} entropia={ent:.4f}")
`,
  "py-m-toco": r`n = int(input())
xs: list[float] = []
cs: list[int] = []
for _ in range(n):
    a, b = input().split()
    xs.append(float(a))
    cs.append(int(b))
vals = sorted(set(xs))
if len(vals) < 2:
    print("sem divisao")
else:
    melhor_g = 2.0
    melhor_t = 0.0
    for i in range(len(vals) - 1):
        t = (vals[i] + vals[i + 1]) / 2
        e0 = 0
        e1 = 0
        d0 = 0
        d1 = 0
        for j in range(n):
            if xs[j] <= t:
                if cs[j] == 0:
                    e0 += 1
                else:
                    e1 += 1
            else:
                if cs[j] == 0:
                    d0 += 1
                else:
                    d1 += 1
        ne = e0 + e1
        nd = d0 + d1
        ge = 1.0 - (e0 / ne) * (e0 / ne) - (e1 / ne) * (e1 / ne)
        gd = 1.0 - (d0 / nd) * (d0 / nd) - (d1 / nd) * (d1 / nd)
        g = (ne * ge + nd * gd) / n
        if g < melhor_g:
            melhor_g = g
            melhor_t = t
    print(f"limiar={melhor_t:.4f} gini={melhor_g:.4f}")
`,
  "py-m-naive": r`import math

n = int(input())
total = {"spam": 0, "ham": 0}
cont: dict[str, int] = {}
vocab: set[str] = set()
for _ in range(n):
    partes = input().split()
    classe = partes[0]
    total[classe] += 1
    visto: set[str] = set()
    for w in partes[1:]:
        if w not in visto:
            visto.add(w)
            vocab.add(w)
            chave = classe + " " + w
            if chave in cont:
                cont[chave] += 1
            else:
                cont[chave] = 1
teste = input().split()
palavras = sorted(set(w for w in teste if w in vocab))
pontos = {"spam": 0.0, "ham": 0.0}
for classe in ["spam", "ham"]:
    s = math.log(total[classe] / n)
    for w in palavras:
        chave = classe + " " + w
        c = cont[chave] if chave in cont else 0
        s += math.log((c + 1) / (total[classe] + 2))
    pontos[classe] = s
if pontos["spam"] > pontos["ham"]:
    r = "spam"
else:
    r = "ham"
print(f"spam={pontos['spam']:.3f} ham={pontos['ham']:.3f} -> {r}")
`,
  "py-m-kmeans": r`n, k = map(int, input().split())
px: list[float] = []
py: list[float] = []
for _ in range(n):
    sa, sb = input().split()
    px.append(float(sa))
    py.append(float(sb))
cx = px[:k]
cy = py[:k]
grupo = [-1] * n
for _ in range(100):
    mudou = False
    for i in range(n):
        melhor = 0
        md = (px[i] - cx[0]) * (px[i] - cx[0]) + (py[i] - cy[0]) * (py[i] - cy[0])
        for j in range(1, k):
            d = (px[i] - cx[j]) * (px[i] - cx[j]) + (py[i] - cy[j]) * (py[i] - cy[j])
            if d < md:
                md = d
                melhor = j
        if grupo[i] != melhor:
            grupo[i] = melhor
            mudou = True
    if not mudou:
        break
    for j in range(k):
        sx = 0.0
        sy = 0.0
        q = 0
        for i in range(n):
            if grupo[i] == j:
                sx += px[i]
                sy += py[i]
                q += 1
        if q > 0:
            cx[j] = sx / q
            cy[j] = sy / q
inercia = 0.0
for i in range(n):
    j = grupo[i]
    inercia += (px[i] - cx[j]) * (px[i] - cx[j]) + (py[i] - cy[j]) * (py[i] - cy[j])
for j in range(k):
    print(f"{cx[j]:.3f} {cy[j]:.3f}")
print(f"inercia={inercia:.3f}")
`,
  "py-m-cotovelo": r`n, kmax = map(int, input().split())
px: list[float] = []
py: list[float] = []
for _ in range(n):
    sa, sb = input().split()
    px.append(float(sa))
    py.append(float(sb))


def kmeans(k):
    cx = px[:k]
    cy = py[:k]
    grupo = [-1] * n
    for _ in range(100):
        mudou = False
        for i in range(n):
            melhor = 0
            md = (px[i] - cx[0]) * (px[i] - cx[0]) + (py[i] - cy[0]) * (py[i] - cy[0])
            for j in range(1, k):
                d = (px[i] - cx[j]) * (px[i] - cx[j]) + (py[i] - cy[j]) * (py[i] - cy[j])
                if d < md:
                    md = d
                    melhor = j
            if grupo[i] != melhor:
                grupo[i] = melhor
                mudou = True
        if not mudou:
            break
        for j in range(k):
            sx = 0.0
            sy = 0.0
            q = 0
            for i in range(n):
                if grupo[i] == j:
                    sx += px[i]
                    sy += py[i]
                    q += 1
            if q > 0:
                cx[j] = sx / q
                cy[j] = sy / q
    inercia = 0.0
    for i in range(n):
        j = grupo[i]
        inercia += (px[i] - cx[j]) * (px[i] - cx[j]) + (py[i] - cy[j]) * (py[i] - cy[j])
    return inercia


for k in range(1, kmax + 1):
    print(f"k={k} inercia={kmeans(k):.3f}")
`,
  "py-m-perceptron": r`n = int(input())
x1: list[int] = []
x2: list[int] = []
y: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    x1.append(int(sa))
    x2.append(int(sb))
    y.append(int(sc))
w1 = 0
w2 = 0
b = 0
achou = False
for ep in range(1, 101):
    erros = 0
    for i in range(n):
        z = w1 * x1[i] + w2 * x2[i] + b
        previsao = 1 if z >= 0 else 0
        erro = y[i] - previsao
        if erro != 0:
            erros += 1
            w1 += erro * x1[i]
            w2 += erro * x2[i]
            b += erro
    if erros == 0:
        print(f"w1={w1} w2={w2} b={b} epocas={ep}")
        achou = True
        break
if not achou:
    print("nao convergiu")
`,
  "py-m-xor": r`import math

taxa = float(input())
epocas = int(input())
w = [[0.5, -0.4], [0.3, 0.8]]
b = [0.1, -0.2]
v = [0.7, -0.6]
c = 0.05
xs = [[0, 0], [0, 1], [1, 0], [1, 1]]
ys = [0, 1, 1, 0]


def sigmoide(z):
    return 1 / (1 + math.exp(-z))


def saida(x1, x2):
    h0 = sigmoide(w[0][0] * x1 + w[0][1] * x2 + b[0])
    h1 = sigmoide(w[1][0] * x1 + w[1][1] * x2 + b[1])
    return h0, h1, sigmoide(v[0] * h0 + v[1] * h1 + c)


for _ in range(epocas):
    for e in range(4):
        x1 = xs[e][0]
        x2 = xs[e][1]
        h0, h1, o = saida(x1, x2)
        d_o = (o - ys[e]) * o * (1 - o)
        d0 = d_o * v[0] * h0 * (1 - h0)
        d1 = d_o * v[1] * h1 * (1 - h1)
        v[0] -= taxa * d_o * h0
        v[1] -= taxa * d_o * h1
        c -= taxa * d_o
        w[0][0] -= taxa * d0 * x1
        w[0][1] -= taxa * d0 * x2
        b[0] -= taxa * d0
        w[1][0] -= taxa * d1 * x1
        w[1][1] -= taxa * d1 * x2
        b[1] -= taxa * d1
for e in range(4):
    h0, h1, o = saida(xs[e][0], xs[e][1])
    print(f"{xs[e][0]} {xs[e][1]} -> {o:.3f}")
`,
  "py-m-formas": r`import math

n = int(input())
imgs: list[list[int]] = []
rot: list[int] = []
for _ in range(n):
    texto, r0 = input().split()
    imgs.append([int(ch) for ch in texto])
    rot.append(int(r0))
taxa = float(input())
epocas = int(input())
teste = [int(ch) for ch in input()]
w = [0.0] * 9
b = 0.0
for _ in range(epocas):
    for e in range(n):
        z = b
        for i in range(9):
            z += w[i] * imgs[e][i]
        p = 1 / (1 + math.exp(-z))
        erro = p - rot[e]
        for i in range(9):
            w[i] -= taxa * erro * imgs[e][i]
        b -= taxa * erro
z = b
for i in range(9):
    z += w[i] * teste[i]
p = 1 / (1 + math.exp(-z))
print(f"p={p:.3f} classe={1 if p >= 0.5 else 0}")
`,
};
