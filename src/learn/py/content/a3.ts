import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const repeticoes = mod("py-a-repeticoes", ["Repetições", "Loops"], [
  lesson(
    "py-a-l-lacos",
    ["while e for", "while and for"],
    [
      r`
Computadores são ótimos em repetir. Python tem dois laços.

## for com range

Use quando você sabe **quantas vezes** repetir:

¦¦¦python
for i in range(5):
    print(i)        # 0 1 2 3 4
¦¦¦

- ¦range(5)¦ vai de 0 até 4 (o 5 **não** entra).
- ¦range(1, 6)¦ vai de 1 até 5.
- ¦range(10, 0, -2)¦ vai de 10 até 2, de dois em dois, para baixo.

## while

Repete **enquanto** a condição for verdadeira:

¦¦¦python
n = 1
while n <= 100:
    n *= 2
print(n)   # 128
¦¦¦

Cuidado com o laço infinito: algo dentro do ¦while¦ precisa, em algum momento, tornar a condição falsa.

## Acumuladores

Muito comum: uma variável que vai juntando o resultado.

¦¦¦python
soma = 0
for i in range(1, 101):
    soma += i
print(soma)   # 5050
¦¦¦

## break e continue

¦break¦ sai do laço na hora. ¦continue¦ pula para a próxima volta.

¦¦¦python
while True:
    texto = input()
    if texto == "fim":
        break
    print("você digitou", texto)
¦¦¦

## Como fica em C

Abra **C gerado**: ¦for i in range(5)¦ vira ¦for (long long i = 0; i < 5; i++)¦. O Python é só uma maneira mais curta de escrever o mesmo laço.
`,
      r`
Computers are great at repeating. Python has two loops.

## for with range

Use it when you know **how many times** to repeat:

¦¦¦python
for i in range(5):
    print(i)        # 0 1 2 3 4
¦¦¦

- ¦range(5)¦ goes from 0 to 4 (the 5 is **not** included).
- ¦range(1, 6)¦ goes from 1 to 5.
- ¦range(10, 0, -2)¦ goes from 10 down to 2, two at a time.

## while

Repeats **as long as** the condition is true:

¦¦¦python
n = 1
while n <= 100:
    n *= 2
print(n)   # 128
¦¦¦

Beware of the infinite loop: something inside the ¦while¦ must eventually make the condition false.

## Accumulators

Very common: a variable that gathers the result as it goes.

¦¦¦python
total = 0
for i in range(1, 101):
    total += i
print(total)   # 5050
¦¦¦

## break and continue

¦break¦ leaves the loop right away. ¦continue¦ jumps to the next turn.

¦¦¦python
while True:
    text = input()
    if text == "end":
        break
    print("you typed", text)
¦¦¦

## What it looks like in C

Open **Generated C**: ¦for i in range(5)¦ becomes ¦for (long long i = 0; i < 5; i++)¦. Python is just a shorter way to write the same loop.
`,
    ],
  ),
  prog(
    "py-a-tabuada",
    ["Tabuada", "Times table"],
    15,
    [r`Leia um inteiro ¦n¦ e mostre a tabuada dele de 1 a 10, no formato ¦3 x 4 = 12¦, uma linha por conta.`, r`Read an integer ¦n¦ and print its times table from 1 to 10, in the form ¦3 x 4 = 12¦, one line per product.`],
    ["for i in range(1, 11): e uma f-string.", "for i in range(1, 11): and an f-string."],
    [r`n = int(input())
`, r`n = int(input())
`],
    ["3\n", "7\n", "1\n", "12\n"],
  ),
  prog(
    "py-a-soma-ate",
    ["Soma até zero", "Sum until zero"],
    20,
    [r`Leia números inteiros, um por linha, até aparecer o ¦0¦. Mostre a soma de todos (sem contar o zero) e quantos foram lidos.\n\nSaída: ¦soma=15 quantidade=5¦`, r`Read integers, one per line, until a ¦0¦ appears. Print the sum of all of them (not counting the zero) and how many were read.\n\nOutput: ¦soma=15 quantidade=5¦`],
    ["while True: com break quando n == 0.", "while True: with break when n == 0."],
    [r`soma = 0
qtd = 0
`, r`total = 0
count = 0
`],
    ["1\n2\n3\n4\n5\n0\n", "0\n", "10\n-4\n0\n", "7\n0\n99\n"],
  ),
  prog(
    "py-a-fatorial",
    ["Fatorial", "Factorial"],
    20,
    [r`Leia ¦n¦ (0 a 20) e mostre ¦n!¦ (o produto de 1 até n; ¦0! = 1¦).`, r`Read ¦n¦ (0 to 20) and print ¦n!¦ (the product from 1 to n; ¦0! = 1¦).`],
    ["Comece o acumulador em 1 e multiplique por cada i.", "Start the accumulator at 1 and multiply by each i."],
    [r`n = int(input())
`, r`n = int(input())
`],
    ["5\n", "0\n", "1\n", "10\n", "20\n"],
  ),
  prog(
    "py-a-primos",
    ["Primos até n", "Primes up to n"],
    30,
    [r`Leia ¦n¦ e mostre, em uma linha separados por espaço, todos os números primos de 2 até ¦n¦ (inclusive). Se não houver nenhum, mostre ¦nenhum¦.`, r`Read ¦n¦ and print, on one line separated by spaces, all prime numbers from 2 up to ¦n¦ (inclusive). If there are none, print ¦nenhum¦.`],
    [r`Para cada candidato, teste divisores de 2 até candidato - 1. Use uma variável bool e break.`, r`For each candidate, test divisors from 2 up to candidate - 1. Use a bool variable and break.`],
    [r`n = int(input())
`, r`n = int(input())
`],
    ["30\n", "2\n", "1\n", "50\n", "10\n"],
  ),
  prog(
    "py-a-collatz",
    ["Sequência de Collatz", "Collatz sequence"],
    25,
    [r`Leia um inteiro ¦n > 0¦. Repita: se ¦n¦ for par divida por 2, se for ímpar faça ¦3n + 1¦, até chegar a 1. Mostre quantos passos foram necessários.\n\nExemplo: ¦6¦ → 6, 3, 10, 5, 16, 8, 4, 2, 1 → ¦8¦ passos.`, r`Read an integer ¦n > 0¦. Repeat: if ¦n¦ is even divide it by 2, if odd do ¦3n + 1¦, until you reach 1. Print how many steps it took.\n\nExample: ¦6¦ → 6, 3, 10, 5, 16, 8, 4, 2, 1 → ¦8¦ steps.`],
    ["while n != 1: e conte os passos.", "while n != 1: and count the steps."],
    [r`n = int(input())
passos = 0
`, r`n = int(input())
steps = 0
`],
    ["6\n", "1\n", "27\n", "97\n", "7\n"],
  ),
  quiz("py-a-q-repeticoes", ["Quiz: repetições", "Quiz: loops"], [
    num(["Quantas vezes o corpo roda em ¦for i in range(2, 9):¦?", "How many times does the body run in ¦for i in range(2, 9):¦?"], 7, ["De 2 até 8: 7 valores.", "From 2 to 8: 7 values."]),
    num(["Qual é o último valor de ¦i¦ em ¦for i in range(3, 20, 4):¦?", "What is the last value of ¦i¦ in ¦for i in range(3, 20, 4):¦?"], 19, ["3, 7, 11, 15, 19.", "3, 7, 11, 15, 19."]),
    choice(["O que ¦break¦ faz?", "What does ¦break¦ do?"], [["Sai do laço", "Leaves the loop"], ["Pula para a próxima volta", "Skips to the next turn"], ["Para o programa", "Stops the program"], ["Volta ao começo do arquivo", "Goes back to the start of the file"]], 0, ["¦continue¦ é quem pula para a próxima volta.", "¦continue¦ is the one that skips to the next turn."]),
    choice(["Qual laço roda para sempre?", "Which loop runs forever?"], ["while True: pass", "for i in range(10): pass", "while 1 > 2: pass", "for i in range(0): pass"], 0, ["A condição ¦True¦ nunca fica falsa; só um ¦break¦ ou ¦return¦ sai.", "The condition ¦True¦ never becomes false; only a ¦break¦ or ¦return¦ gets out."]),
    num(["Qual é o valor final de ¦s¦? ¦s = 0¦ e depois ¦for i in range(1, 5): s += i * i¦", "What is the final value of ¦s¦? ¦s = 0¦ and then ¦for i in range(1, 5): s += i * i¦"], 30, ["1 + 4 + 9 + 16 = 30.", "1 + 4 + 9 + 16 = 30."]),
  ]),
]);
