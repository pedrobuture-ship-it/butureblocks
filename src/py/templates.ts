import type { Lang } from "@/lib/i18n";

export interface PyTemplate {
  id: string;
  name: { pt: string; en: string };
  code: (lang: Lang) => string;
}

const L = (lang: Lang) => (pt: string, en: string) => (lang === "pt" ? pt : en);

export const PY_TEMPLATES: PyTemplate[] = [
  {
    id: "hello",
    name: { pt: "Olá, mundo", en: "Hello, world" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Seu primeiro programa em Python. Aperte F9 para executar.", "Your first Python program. Press F9 to run.")}
# ${l("Abra a aba \"C gerado\" embaixo para ver este programa traduzido para C.", 'Open the "Generated C" tab below to see this program translated to C.')}
nome = "${l("mundo", "world")}"
print(f"${l("Olá", "Hello")}, {nome}!")
`;
    },
  },
  {
    id: "soma",
    name: { pt: "Ler e somar", en: "Read and add" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Lê dois números e mostra a soma.", "Reads two numbers and prints the sum.")}
a = int(input("${l("Primeiro número: ", "First number: ")}"))
b = int(input("${l("Segundo número: ", "Second number: ")}"))
print(f"{a} + {b} = {a + b}")
`;
    },
  },
  {
    id: "lacos",
    name: { pt: "Laços", en: "Loops" },
    code: (lang) => {
      const l = L(lang);
      return `# for ${l("repete um número conhecido de vezes; ", "repeats a known number of times; ")}while ${l("repete enquanto a condição for verdadeira.", "repeats while the condition is true.")}
for i in range(1, 6):
    print(i, "${l("ao quadrado é", "squared is")}", i ** 2)

total = 0
n = 1
while n <= 100:
    total += n
    n += 1
print("${l("Soma de 1 a 100:", "Sum of 1 to 100:")}", total)
`;
    },
  },
  {
    id: "listas",
    name: { pt: "Listas", en: "Lists" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Uma lista guarda vários valores do mesmo tipo.", "A list holds several values of the same type.")}
notas = [7.5, 9.0, 6.0, 8.5]
notas.append(10.0)

soma = 0.0
for n in notas:
    soma += n

print("${l("Notas:", "Grades:")}", notas)
print(f"${l("Média", "Average")}: {soma / len(notas):.2f}")
print("${l("Maior:", "Highest:")}", max(notas), "${l("Menor:", "Lowest:")}", min(notas))
`;
    },
  },
  {
    id: "funcoes",
    name: { pt: "Funções", en: "Functions" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Anotar os tipos (n: int, -> int) ajuda o tradutor e a você.", "Annotating types (n: int, -> int) helps the translator and you.")}
def fatorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * fatorial(n - 1)


def eh_primo(n: int) -> bool:
    if n < 2:
        return False
    for d in range(2, n):
        if n % d == 0:
            return False
    return True


for i in range(1, 8):
    print(i, fatorial(i), eh_primo(i))
`;
    },
  },
  {
    id: "fibonacci",
    name: { pt: "Fibonacci", en: "Fibonacci" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Os primeiros números da sequência de Fibonacci.", "The first numbers of the Fibonacci sequence.")}
n = int(input("${l("Quantos números? ", "How many numbers? ")}"))
fib = [0, 1]
while len(fib) < n:
    fib.append(fib[-1] + fib[-2])
print(fib[:n])
`;
    },
  },
  {
    id: "texto",
    name: { pt: "Textos", en: "Strings" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Textos têm métodos prontos: upper, split, replace…", "Strings have ready-made methods: upper, split, replace…")}
frase = input("${l("Digite uma frase: ", "Type a sentence: ")}")
print("${l("Maiúsculas:", "Uppercase:")}", frase.upper())
print("${l("Tamanho:", "Length:")}", len(frase))
print("${l("Ao contrário:", "Reversed:")}", frase[::-1])
palavras = frase.split()
print("${l("Palavras:", "Words:")}", len(palavras))
`;
    },
  },
  {
    id: "adivinha",
    name: { pt: "Adivinhe o número", en: "Guess the number" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("O computador sorteia um número e você tenta adivinhar.", "The computer picks a number and you try to guess it.")}
import random

segredo = random.randint(1, 100)
tentativas = 0
while True:
    palpite = int(input("${l("Seu palpite (1 a 100): ", "Your guess (1 to 100): ")}"))
    tentativas += 1
    if palpite < segredo:
        print("${l("Maior!", "Higher!")}")
    elif palpite > segredo:
        print("${l("Menor!", "Lower!")}")
    else:
        print(f"${l("Acertou em", "You got it in")} {tentativas} ${l("tentativas!", "tries!")}")
        break
`;
    },
  },
];
