const r = String.raw;

export const LG_SOLUTIONS: Record<string, string> = {
  "bk-lg-1-conectivos": r`n = int(input())
for i in range(n):
    partes = input().split()
    op = partes[0]
    a = partes[1] == "V"
    resultado = a
    if op == "NOT":
        resultado = not a
    else:
        b = partes[2] == "V"
        if op == "AND":
            resultado = a and b
        elif op == "OR":
            resultado = a or b
        elif op == "XOR":
            resultado = a != b
    if resultado:
        print("V")
    else:
        print("F")
`,
  "bk-lg-2-gerar": r`def aplicar(op: str, a: bool, b: bool) -> bool:
    if op == "AND":
        return a and b
    if op == "OR":
        return a or b
    if op == "XOR":
        return a != b
    if op == "IMPLICA":
        return (not a) or b
    if op == "SSE":
        return a == b
    if op == "NAND":
        return not (a and b)
    return False


def letra(x: bool) -> str:
    if x:
        return "V"
    return "F"


n = int(input())
for i in range(n):
    op = input().strip()
    print(op)
    for a in [True, False]:
        for b in [True, False]:
            print(letra(a), letra(b), letra(aplicar(op, a, b)))
`,
  "bk-lg-2-classificar": r`n = int(input())
for i in range(n):
    coluna = input().strip()
    verdadeiros = coluna.count("V")
    tipo = "CONTINGENCIA"
    if verdadeiros == len(coluna):
        tipo = "TAUTOLOGIA"
    elif verdadeiros == 0:
        tipo = "CONTRADICAO"
    print(tipo, verdadeiros)
`,
  "bk-lg-3-condicional": r`def implica(a: bool, b: bool) -> bool:
    return (not a) or b


def letra(x: bool) -> str:
    if x:
        return "V"
    return "F"


n = int(input())
for i in range(n):
    partes = input().split()
    p = partes[0] == "V"
    q = partes[1] == "V"
    print(letra(implica(p, q)), letra(implica(q, p)), letra(implica(not p, not q)), letra(implica(not q, not p)))
`,
  "bk-lg-4-contas": r`def contar_uns(x: int) -> int:
    total = 0
    while x > 0:
        total += x % 2
        x = x // 2
    return total


n = int(input())
for i in range(n):
    partes = input().split()
    a = int(partes[0])
    b = int(partes[1])
    print("and=" + str(a & b), "or=" + str(a | b), "xor=" + str(a ^ b), "dist=" + str(contar_uns(a ^ b)))
`,
  "bk-lg-5-cascata": r`n = int(input())
for i in range(n):
    partes = input().split()
    A = partes[0]
    B = partes[1]
    tamanho = len(A)
    vem = 0
    saida = ""
    for j in range(tamanho - 1, -1, -1):
        a = int(A[j])
        b = int(B[j])
        soma = a ^ b ^ vem
        vem = (a & b) | (vem & (a ^ b))
        saida = str(soma) + saida
    saida = str(vem) + saida
    print(saida)
`,
  "bk-lg-6-quantificadores": r`def satisfaz(nome: str, x: int) -> bool:
    if nome == "par":
        return x % 2 == 0
    if nome == "positivo":
        return x > 0
    if nome == "primo":
        if x < 2:
            return False
        d = 2
        while d * d <= x:
            if x % d == 0:
                return False
            d += 1
        return True
    return False


nome = input().strip()
n = int(input())
linha = input().split()
numeros = [int(t) for t in linha]
quantos = 0
for x in numeros:
    if satisfaz(nome, x):
        quantos += 1
todos = quantos == len(numeros)
existe = quantos > 0
print("para todo:", "V" if todos else "F")
print("existe:", "V" if existe else "F")
print("quantos:", quantos)
`,
  "bk-lg-7-regras": r`n = int(input())
premissas: list[str] = []
conclusoes: list[str] = []
for i in range(n):
    p = input().split()
    premissas.append(p[0])
    conclusoes.append(p[1])
k = int(input())
conhecidos: list[str] = []
for i in range(k):
    fato = input().strip()
    if fato not in conhecidos:
        conhecidos.append(fato)
mudou = True
while mudou:
    mudou = False
    for j in range(n):
        if premissas[j] in conhecidos and conclusoes[j] not in conhecidos:
            conhecidos.append(conclusoes[j])
            print("deduzido", conclusoes[j])
            mudou = True
print("total:", len(conhecidos))
`,
  "bk-lg-8-solver": r`def valor(m: int, i: int) -> bool:
    d = 1
    for j in range(i - 1):
        d = d * 2
    return (m // d) % 2 == 1


v = int(input())
c = int(input())
clausulas: list[list[int]] = []
for i in range(c):
    clausulas.append([int(t) for t in input().split()])
total = 1
for i in range(v):
    total = total * 2
achou = False
for m in range(total):
    if achou:
        continue
    todas = True
    for cl in clausulas:
        alguma = False
        for lit in cl:
            var = lit
            if lit < 0:
                var = -lit
            val = valor(m, var)
            if lit < 0:
                val = not val
            if val:
                alguma = True
        if not alguma:
            todas = False
    if todas:
        achou = True
        linha = "SAT"
        for i in range(1, v + 1):
            if valor(m, i):
                linha += " " + str(i) + "=V"
            else:
                linha += " " + str(i) + "=F"
        print(linha)
if not achou:
    print("UNSAT")
`,
};
