const r = String.raw;

export const ES_SOLUTIONS: Record<string, string> = {
  "bk-es-1-sprints": r`v = int(input())
n = int(input())
nomes: list[str] = []
pontos: list[int] = []
for i in range(n):
    partes = input().split()
    nomes.append(partes[0])
    pontos.append(int(partes[1]))
sprint = 1
atual: list[str] = []
soma = 0
for i in range(n):
    if soma + pontos[i] > v:
        print("Sprint " + str(sprint) + ": " + " ".join(atual) + " (" + str(soma) + " pts)")
        sprint += 1
        atual = []
        soma = 0
    atual.append(nomes[i])
    soma += pontos[i]
print("Sprint " + str(sprint) + ": " + " ".join(atual) + " (" + str(soma) + " pts)")
print("total: " + str(sprint) + " sprints")
`,
  "bk-es-2-historia": r`n = int(input())
for i in range(n):
    historia = input().strip()
    a: int = -1
    b: int = -1
    if historia.startswith("Como "):
        a = historia.find(", quero ")
        if a > 0:
            resto = historia[a + 8:]
            j = resto.find(" para ")
            if j >= 0:
                b = a + 8 + j
    if a > 0 and b > 0:
        papel = historia[5:a]
        acao = historia[a + 8:b]
        beneficio = historia[b + 6:]
        print("ok: " + papel + " | " + acao + " | " + beneficio)
    else:
        print("invalida")
`,
  "bk-es-3-acoplamento": r`n = int(input())
ordem: list[str] = []
entrada: dict[str, int] = {}
saida: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    a = partes[0]
    b = partes[1]
    if a not in entrada:
        ordem.append(a)
        entrada[a] = 0
        saida[a] = 0
    if b not in entrada:
        ordem.append(b)
        entrada[b] = 0
        saida[b] = 0
    saida[a] += 1
    entrada[b] += 1
melhor = ordem[0]
maior = -1
for nome in ordem:
    p = saida[nome] * 100 // (entrada[nome] + saida[nome])
    print(nome, "entrada=" + str(entrada[nome]), "saida=" + str(saida[nome]), "instabilidade=" + str(p) + "%")
    if p > maior:
        maior = p
        melhor = nome
print("mais instavel:", melhor)
`,
  "bk-es-4-merge": r`n = int(input())
conflitos = 0
for i in range(n):
    partes = input().split()
    base = partes[0]
    nossa = partes[1]
    deles = partes[2]
    if nossa == deles:
        resultado = nossa
    elif nossa == base:
        resultado = deles
    elif deles == base:
        resultado = nossa
    else:
        resultado = "CONFLITO(" + nossa + "|" + deles + ")"
        conflitos += 1
    print(resultado)
print("conflitos:", conflitos)
`,
  "bk-es-5-cobertura": r`total = int(input())
t = int(input())
coberta: list[bool] = []
for i in range(total):
    coberta.append(False)
for i in range(t):
    numeros = input().split()
    for x in numeros:
        coberta[int(x) - 1] = True
cobertas = 0
nao: list[str] = []
for i in range(total):
    if coberta[i]:
        cobertas += 1
    else:
        nao.append(str(i + 1))
print("cobertura: " + str(cobertas * 100 // total) + "%")
if len(nao) == 0:
    print("nao cobertas: nenhuma")
else:
    print("nao cobertas: " + " ".join(nao))
`,
  "bk-es-6-complexidade": r`n = int(input())
decisoes = ["if", "elif", "for", "while", "and", "or", "except"]
complexidade = 1
for i in range(n):
    linha = input()
    linha = linha.replace("(", " ").replace(")", " ").replace(":", " ")
    for palavra in linha.split():
        if palavra in decisoes:
            complexidade += 1
print("complexidade:", complexidade)
if complexidade <= 5:
    print("simples")
elif complexidade <= 10:
    print("moderada")
else:
    print("alta")
`,
  "bk-es-7-versao": r`versao = input().strip()
n = int(input())
mudancas = input().split()
partes = versao.split(".")
maior = int(partes[0])
menor = int(partes[1])
correcao = int(partes[2])
if "breaking" in mudancas:
    maior += 1
    menor = 0
    correcao = 0
elif "feat" in mudancas:
    menor += 1
    correcao = 0
elif "fix" in mudancas:
    correcao += 1
print("proxima: " + str(maior) + "." + str(menor) + "." + str(correcao))
`,
  "bk-es-8-rice": r`n = int(input())
nomes: list[str] = []
pontos: list[int] = []
for i in range(n):
    p = input().split()
    nomes.append(p[0])
    pontos.append(int(p[1]) * int(p[2]) * int(p[3]) // int(p[4]))
usado: list[bool] = []
for i in range(n):
    usado.append(False)
for posicao in range(1, n + 1):
    melhor = -1
    for j in range(n):
        if not usado[j]:
            if melhor == -1 or pontos[j] > pontos[melhor]:
                melhor = j
    usado[melhor] = True
    print(str(posicao) + ".", nomes[melhor], pontos[melhor])
`,
};
