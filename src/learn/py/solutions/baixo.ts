import { r } from "../h";

export const SOL: Record<string, string> = {
  "py-b-corrige-tipo": r`idade = int(input())
futuro = idade + 10
print("Daqui a 10 anos:", futuro)
`,
  "py-b-maior-fatorial": r`limite = 9223372036854775807
n = 1
f = 1
while f <= limite // (n + 1):
    n += 1
    f *= n
print(n, f)
`,
  "py-b-relogio": r`h = int(input())
k = int(input())
print((h + k) % 24)
`,
  "py-b-copia": r`n = int(input())
original = list(map(int, input().split()))
dobrada = original.copy()
for i in range(len(dobrada)):
    dobrada[i] = dobrada[i] * 2
print("original:", " ".join(str(x) for x in original))
print("dobrada:", " ".join(str(x) for x in dobrada))
`,
  "py-b-lab-concat": r`n = int(input())
s = ""
ops = 0
for i in range(n):
    ops += len(s)
    s = s + "x"
print(ops)
`,
  "py-b-chamadas-fib": r`chamadas = 0


def fib(n):
    global chamadas
    chamadas += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


n = int(input())
r = fib(n)
print(f"fib={r} chamadas={chamadas}")
`,
};
