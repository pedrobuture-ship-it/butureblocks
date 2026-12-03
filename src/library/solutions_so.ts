const r = String.raw;

export const SO_SOLUTIONS: Record<string, string> = {
  "bk-so-1-syscalls": r`n = int(input())
for i in range(n):
    num = int(input())
    if num == 0:
        print("read")
    elif num == 1:
        print("write")
    elif num == 2:
        print("open")
    elif num == 3:
        print("close")
    elif num == 39:
        print("getpid")
    elif num == 60:
        print("exit")
    else:
        print("desconhecida")
`,
  "bk-so-2-grep": r`palavra = input()
n = int(input())
total = 0
for i in range(n):
    linha = input()
    if palavra in linha:
        total += 1
print(total)
`,
  "bk-so-4-kernel": r`def partes(v: str) -> list[int]:
    corte = v.split("-")[0]
    saida = []
    for p in corte.split("."):
        saida.append(int(p))
    return saida


def comparar(a: list[int], b: list[int]) -> int:
    for i in range(3):
        if a[i] > b[i]:
            return 1
        if a[i] < b[i]:
            return -1
    return 0


n = int(input())
for i in range(n):
    c = comparar(partes(input()), partes(input()))
    if c > 0:
        print("a")
    elif c < 0:
        print("b")
    else:
        print("igual")
`,
  "bk-so-5-wsl": r`n = int(input())
for i in range(n):
    caminho = input().strip()
    letra = caminho[0].lower()
    resto = caminho[2:].replace("\\", "/")
    print("/mnt/" + letra + resto)
`,
  "bk-so-6-roundrobin": r`q = int(input())
n = int(input())
nomes = []
resta = []
for i in range(n):
    partes = input().split()
    nomes.append(partes[0])
    resta.append(int(partes[1]))
fila = []
for i in range(n):
    fila.append(i)
tempo = 0
while len(fila) > 0:
    i = fila.pop(0)
    fatia = min(q, resta[i])
    tempo += fatia
    resta[i] -= fatia
    if resta[i] > 0:
        fila.append(i)
    else:
        print(nomes[i], tempo)
`,
  "bk-so-6-paginas": r`def faltas_fifo(f: int, acessos: list[int]) -> int:
    ram = []
    faltas = 0
    for p in acessos:
        if p not in ram:
            faltas += 1
            if len(ram) == f:
                ram.pop(0)
            ram.append(p)
    return faltas


def faltas_lru(f: int, acessos: list[int]) -> int:
    ram = []
    faltas = 0
    for p in acessos:
        if p in ram:
            ram.remove(p)
        else:
            faltas += 1
            if len(ram) == f:
                ram.pop(0)
        ram.append(p)
    return faltas


f = int(input())
n = int(input())
acessos = [int(x) for x in input().split()]
print("FIFO", faltas_fifo(f, acessos))
print("LRU", faltas_lru(f, acessos))
`,
  "bk-so-7-chmod": r`n = int(input())
for i in range(n):
    texto = input().strip()
    saida = ""
    for c in texto:
        d = int(c)
        saida += "r" if d >= 4 else "-"
        saida += "w" if (d // 2) % 2 == 1 else "-"
        saida += "x" if d % 2 == 1 else "-"
    print(saida)
`,
  "bk-so-8-log": r`n = int(input())
c2 = 0
c4 = 0
c5 = 0
for i in range(n):
    partes = input().split()
    status = int(partes[2])
    classe = status // 100
    if classe == 2:
        c2 += 1
    elif classe == 4:
        c4 += 1
    elif classe == 5:
        c5 += 1
print("2xx:", c2)
print("4xx:", c4)
print("5xx:", c5)
if c5 > 0:
    print("ALERTA")
else:
    print("tudo bem")
`,
};
