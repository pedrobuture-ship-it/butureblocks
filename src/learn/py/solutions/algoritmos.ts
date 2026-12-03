import { r } from "../h";

export const SOL: Record<string, string> = {
  "py-a-ola": r`print("Olá, mundo!")
`,
  "py-a-dobro": r`n = int(input())
print(n * 2)
`,
  "py-a-media": r`a = float(input())
b = float(input())
print(f"{(a + b) / 2:.2f}")
`,
  "py-a-celsius": r`c = float(input())
print(f"{c * 9 / 5 + 32:.1f}")
`,
  "py-a-troco": r`valor = int(input())
for moeda in [50, 25, 10, 5, 1]:
    print(f"{moeda}: {valor // moeda}")
    valor = valor % moeda
`,
  "py-a-parimpar": r`n = int(input())
if n % 2 == 0:
    print("PAR")
else:
    print("IMPAR")
`,
  "py-a-faixa": r`nota = float(input())
if nota >= 7:
    print("APROVADO")
elif nota >= 5:
    print("RECUPERACAO")
else:
    print("REPROVADO")
`,
  "py-a-bissexto": r`ano = int(input())
if (ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0:
    print("SIM")
else:
    print("NAO")
`,
  "py-a-triangulo": r`a = int(input())
b = int(input())
c = int(input())
if a <= 0 or b <= 0 or c <= 0 or a >= b + c or b >= a + c or c >= a + b:
    print("INVALIDO")
elif a == b and b == c:
    print("EQUILATERO")
elif a == b or a == c or b == c:
    print("ISOSCELES")
else:
    print("ESCALENO")
`,
  "py-a-maior3": r`a = int(input())
b = int(input())
c = int(input())
maior = a
if b > maior:
    maior = b
if c > maior:
    maior = c
print(maior)
`,
  "py-a-tabuada": r`n = int(input())
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
`,
  "py-a-soma-ate": r`soma = 0
qtd = 0
while True:
    n = int(input())
    if n == 0:
        break
    soma += n
    qtd += 1
print(f"soma={soma} quantidade={qtd}")
`,
  "py-a-fatorial": r`n = int(input())
f = 1
for i in range(2, n + 1):
    f *= i
print(f)
`,
  "py-a-primos": r`n = int(input())
primos = []
for c in range(2, n + 1):
    primo = True
    for d in range(2, c):
        if c % d == 0:
            primo = False
            break
    if primo:
        primos.append(c)
if len(primos) == 0:
    print("nenhum")
else:
    print(" ".join([str(p) for p in primos]))
`,
  "py-a-collatz": r`n = int(input())
passos = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    passos += 1
print(passos)
`,
  "py-a-media-acima": r`n = int(input())
notas: list[float] = []
for i in range(n):
    notas.append(float(input()))
media = sum(notas) / n
acima = 0
for x in notas:
    if x > media:
        acima += 1
print(f"media={media:.2f}")
print(f"acima={acima}")
`,
  "py-a-segundo-maior": r`n = int(input())
v: list[int] = []
for i in range(n):
    v.append(int(input()))
v.sort()
print(v[-2])
`,
  "py-a-palindromo": r`palavra = input()
if palavra == palavra[::-1]:
    print("SIM")
else:
    print("NAO")
`,
  "py-a-vogais": r`frase = input()
total = 0
for letra in frase:
    if letra in "aeiou":
        total += 1
print(total)
`,
  "py-a-cesar": r`k = int(input())
palavra = input()
saida = ""
for letra in palavra:
    pos = (ord(letra) - ord("a") + k) % 26
    saida += chr(pos + ord("a"))
print(saida)
`,
  "py-a-quadrado": r`def quadrado(x):
    return x * x
`,
  "py-a-mdc": r`def mdc(a, b):
    if b == 0:
        return a
    return mdc(b, a % b)


a = int(input())
b = int(input())
print(mdc(a, b))
`,
  "py-a-pot-mod": r`def pot(b, e, m):
    if e == 0:
        return 1 % m
    if e % 2 == 0:
        p = pot(b, e // 2, m)
        return p * p % m
    return b * pot(b, e - 1, m) % m


b = int(input())
e = int(input())
m = int(input())
print(pot(b, e, m))
`,
  "py-a-hanoi": r`def hanoi(n, origem, destino, aux):
    if n == 0:
        return
    hanoi(n - 1, origem, aux, destino)
    print(f"{origem} -> {destino}")
    hanoi(n - 1, aux, destino, origem)


n = int(input())
hanoi(n, 1, 3, 2)
`,
  "py-a-soma-digitos": r`def soma_digitos(n):
    if n < 10:
        return n
    return n % 10 + soma_digitos(n // 10)


print(soma_digitos(int(input())))
`,
  "py-a-permutacoes": r`def gerar(n: int, atual: list[int], usado: list[bool]):
    if len(atual) == n:
        print(" ".join([str(x) for x in atual]))
        return
    for i in range(1, n + 1):
        if not usado[i]:
            usado[i] = True
            atual.append(i)
            gerar(n, atual, usado)
            atual.pop()
            usado[i] = False


n = int(input())
gerar(n, [], [False] * (n + 1))
`,
  "py-a-busca-bin": r`n = int(input())
v = list(map(int, input().split()))
alvo = int(input())
ini = 0
fim = n - 1
passos = 0
pos = -1
while ini <= fim:
    passos += 1
    meio = (ini + fim) // 2
    if v[meio] == alvo:
        pos = meio
        break
    elif v[meio] < alvo:
        ini = meio + 1
    else:
        fim = meio - 1
if pos == -1:
    print("pos=-1")
else:
    print(f"pos={pos} passos={passos}")
`,
  "py-a-bolha": r`n = int(input())
v = list(map(int, input().split()))
trocas = 0
for i in range(n):
    for j in range(n - i - 1):
        if v[j] > v[j + 1]:
            v[j], v[j + 1] = v[j + 1], v[j]
            trocas += 1
print(" ".join(str(x) for x in v))
print(f"trocas={trocas}")
`,
  "py-a-insercao": r`n = int(input())
v = list(map(int, input().split()))
desloc = 0
for i in range(1, n):
    chave = v[i]
    j = i - 1
    while j >= 0 and v[j] > chave:
        v[j + 1] = v[j]
        desloc += 1
        j -= 1
    v[j + 1] = chave
print(" ".join(str(x) for x in v))
print(f"deslocamentos={desloc}")
`,
  "py-a-merge": r`def merge_sort(v: list[int]) -> list[int]:
    if len(v) <= 1:
        return v
    meio = len(v) // 2
    a = merge_sort(v[:meio])
    b = merge_sort(v[meio:])
    r: list[int] = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            r.append(a[i])
            i += 1
        else:
            r.append(b[j])
            j += 1
    while i < len(a):
        r.append(a[i])
        i += 1
    while j < len(b):
        r.append(b[j])
        j += 1
    return r


n = int(input())
v = list(map(int, input().split()))
print(" ".join(str(x) for x in merge_sort(v)))
`,
  "py-a-lab-bolha": r`n = int(input())
v = [n - i for i in range(n)]
ops = 0
for i in range(n):
    for j in range(n - i - 1):
        ops += 1
        if v[j] > v[j + 1]:
            v[j], v[j + 1] = v[j + 1], v[j]
print(ops)
`,
  "py-a-lab-binaria": r`n = int(input())
v = list(range(n))
alvo = n - 1
ini = 0
fim = n - 1
ops = 0
while ini <= fim:
    ops += 1
    meio = (ini + fim) // 2
    if v[meio] == alvo:
        break
    elif v[meio] < alvo:
        ini = meio + 1
    else:
        fim = meio - 1
print(ops)
`,
};
