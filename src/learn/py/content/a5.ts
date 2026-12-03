import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const funcoes = mod("py-a-funcoes", ["Funções e recursão", "Functions and recursion"], [
  lesson(
    "py-a-l-funcoes",
    ["Funções", "Functions"],
    [
      r`
Uma **função** é um trecho de código com nome, que você escreve uma vez e usa quantas vezes quiser.

¦¦¦python
def area(base, altura):
    return base * altura / 2

print(area(3, 4))     # 6.0
print(area(10, 5))    # 25.0
¦¦¦

- ¦def nome(parâmetros):¦ define. O corpo vem indentado.
- ¦return valor¦ devolve o resultado e **encerra** a função.
- Sem ¦return¦ a função só faz algo (como ¦print¦) e não devolve nada.
- Os **parâmetros** (¦base¦, ¦altura¦) recebem os **argumentos** da chamada (¦3¦, ¦4¦).

## Tipos nos parâmetros

Aqui o tradutor descobre o tipo pelo que você passa na chamada. Para deixar explícito (e ajudar na leitura), anote:

¦¦¦python
def dobro(n: int) -> int:
    return n * 2
¦¦¦

Uma função em C tem tipos fixos, então um mesmo parâmetro não aceita ¦int¦ numa chamada e ¦str¦ em outra. Olhe a aba **C gerado**: ¦def dobro¦ virou ¦long long dobro(long long n)¦.

## Valor padrão e argumento nomeado

¦¦¦python
def saudacao(nome, vezes=1):
    for i in range(vezes):
        print("Oi,", nome)

saudacao("Ana")
saudacao("Bia", vezes=3)
¦¦¦

## Escopo

Uma variável criada **dentro** da função só existe nela. Variáveis do programa que a função precisa **alterar** devem ser declaradas com ¦global¦ (use pouco: prefira passar valores e devolver o resultado).

## Listas são passadas por referência

Se você passa uma lista para uma função e ela faz ¦append¦, a lista **de fora** muda também: é o mesmo objeto.
`,
      r`
A **function** is a named piece of code that you write once and use as many times as you like.

¦¦¦python
def area(base, height):
    return base * height / 2

print(area(3, 4))     # 6.0
print(area(10, 5))    # 25.0
¦¦¦

- ¦def name(parameters):¦ defines it. The body is indented.
- ¦return value¦ gives back the result and **ends** the function.
- Without ¦return¦ the function just does something (like ¦print¦) and returns nothing.
- The **parameters** (¦base¦, ¦height¦) receive the **arguments** of the call (¦3¦, ¦4¦).

## Types in parameters

Here the translator works out the type from what you pass in the call. To make it explicit (and help reading), annotate:

¦¦¦python
def twice(n: int) -> int:
    return n * 2
¦¦¦

A C function has fixed types, so one parameter cannot take ¦int¦ in one call and ¦str¦ in another. Look at the **Generated C** tab: ¦def twice¦ became ¦long long twice(long long n)¦.

## Default value and named argument

¦¦¦python
def greet(name, times=1):
    for i in range(times):
        print("Hi,", name)

greet("Ana")
greet("Bia", times=3)
¦¦¦

## Scope

A variable created **inside** the function only exists there. Program variables that the function needs to **change** must be declared with ¦global¦ (use sparingly: prefer passing values in and returning the result).

## Lists are passed by reference

If you pass a list to a function and it does ¦append¦, the list **outside** changes too: it is the same object.
`,
    ],
  ),
  lesson(
    "py-a-l-recursao",
    ["Recursão", "Recursion"],
    [
      r`
Uma função **recursiva** chama a si mesma. Para funcionar precisa de duas coisas:

1. **Caso base**: um caso tão simples que a resposta é direta (a função para).
2. **Passo recursivo**: reduz o problema e chama a si mesma com algo **menor**.

¦¦¦python
def fatorial(n):
    if n <= 1:          # caso base
        return 1
    return n * fatorial(n - 1)   # passo recursivo
¦¦¦

¦fatorial(4)¦ → ¦4 * fatorial(3)¦ → ¦4 * 3 * fatorial(2)¦ → ¦4 * 3 * 2 * fatorial(1)¦ → ¦4 * 3 * 2 * 1¦ = 24.

## A pilha de chamadas

Cada chamada espera a próxima terminar, e o computador guarda todas elas numa **pilha**. Se esquecer o caso base, a pilha enche e o programa quebra. Rode no **depurador** (F5) e veja a pilha de chamadas crescer no painel.

## Pensar recursivamente

Pergunte: "se eu já soubesse resolver para um caso menor, como resolveria este?"

- Soma dos dígitos de 1234 = último dígito (4) + soma dos dígitos de 123.
- Torres de Hanói com n discos = mover n-1, mover o maior, mover n-1 de novo.

## Cuidado: recursão repetida

¦fib(n) = fib(n-1) + fib(n-2)¦ funciona, mas recalcula os mesmos valores de novo e de novo: o tempo cresce **exponencialmente**. Você vai consertar isso com **programação dinâmica** no último módulo.
`,
      r`
A **recursive** function calls itself. To work it needs two things:

1. **Base case**: a case so simple that the answer is direct (the function stops).
2. **Recursive step**: shrinks the problem and calls itself with something **smaller**.

¦¦¦python
def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)   # recursive step
¦¦¦

¦factorial(4)¦ → ¦4 * factorial(3)¦ → ¦4 * 3 * factorial(2)¦ → ¦4 * 3 * 2 * factorial(1)¦ → ¦4 * 3 * 2 * 1¦ = 24.

## The call stack

Each call waits for the next to finish, and the computer keeps them all in a **stack**. If you forget the base case, the stack fills up and the program crashes. Run it in the **debugger** (F5) and watch the call stack grow in the panel.

## Thinking recursively

Ask: "if I already knew how to solve a smaller case, how would I solve this one?"

- Sum of the digits of 1234 = last digit (4) + sum of the digits of 123.
- Towers of Hanoi with n disks = move n-1, move the largest, move n-1 again.

## Careful: repeated recursion

¦fib(n) = fib(n-1) + fib(n-2)¦ works, but recomputes the same values again and again: time grows **exponentially**. You will fix that with **dynamic programming** in the last module.
`,
    ],
  ),
  prog(
    "py-a-quadrado",
    ["Sua primeira função", "Your first function"],
    20,
    [r`Complete a função ¦quadrado(x)¦, que devolve ¦x * x¦. O programa já lê os números e chama a sua função; você só escreve a função.`, r`Complete the function ¦quadrado(x)¦, which returns ¦x * x¦. The program already reads the numbers and calls your function; you only write the function.`],
    ["return x * x", "return x * x"],
    [r`def quadrado(x):
    # devolva x ao quadrado
    return 0
`, r`def quadrado(x):
    # return x squared
    return 0
`],
    ["3\n", "0\n", "-5\n", "12\n"],
    { harness: r`n = int(input())
print(quadrado(n))
` },
  ),
  prog(
    "py-a-mdc",
    ["MDC de Euclides", "Euclid's GCD"],
    30,
    [r`Leia dois inteiros positivos e mostre o **máximo divisor comum**.\n\nAlgoritmo de Euclides: ¦mdc(a, b) = a¦ se ¦b = 0¦; senão ¦mdc(b, a % b)¦. Escreva-o como função **recursiva**.`, r`Read two positive integers and print the **greatest common divisor**.\n\nEuclid's algorithm: ¦gcd(a, b) = a¦ if ¦b = 0¦; otherwise ¦gcd(b, a % b)¦. Write it as a **recursive** function.`],
    ["def mdc(a, b): if b == 0: return a; return mdc(b, a % b)", "def mdc(a, b): if b == 0: return a; return mdc(b, a % b)"],
    [r`def mdc(a, b):
    return 0


a = int(input())
b = int(input())
print(mdc(a, b))
`, r`def mdc(a, b):
    return 0


a = int(input())
b = int(input())
print(mdc(a, b))
`],
    ["12\n18\n", "17\n5\n", "100\n10\n", "48\n36\n", "7\n7\n"],
  ),
  prog(
    "py-a-pot-mod",
    ["Potência rápida", "Fast power"],
    35,
    [r`Leia ¦b¦, ¦e¦ e ¦m¦ e mostre ¦b^e mod m¦ (o resto de ¦b¦ elevado a ¦e¦ dividido por ¦m¦).\n\nUse a recursão da potência rápida: se ¦e = 0¦ é ¦1¦; se ¦e¦ é par, ¦p = pot(b, e/2)¦ e o resultado é ¦p·p¦; se ímpar, ¦b · pot(b, e-1)¦. Tire o resto por ¦m¦ **a cada multiplicação**, para os números não crescerem.`, r`Read ¦b¦, ¦e¦ and ¦m¦ and print ¦b^e mod m¦ (the remainder of ¦b¦ raised to ¦e¦ divided by ¦m¦).\n\nUse the fast-power recursion: if ¦e = 0¦ it is ¦1¦; if ¦e¦ is even, ¦p = pow(b, e/2)¦ and the result is ¦p·p¦; if odd, ¦b · pow(b, e-1)¦. Take the remainder by ¦m¦ **at every multiplication**, so the numbers do not grow.`],
    ["Cada chamada reduz o expoente pela metade (ou em 1).", "Each call halves the exponent (or reduces it by 1)."],
    [r`def pot(b, e, m):
    return 0


b = int(input())
e = int(input())
m = int(input())
print(pot(b, e, m))
`, r`def pot(b, e, m):
    return 0


b = int(input())
e = int(input())
m = int(input())
print(pot(b, e, m))
`],
    ["2\n10\n1000\n", "3\n200\n13\n", "7\n0\n5\n", "2\n1000000\n1000000007\n", "10\n18\n1000000007\n"],
  ),
  prog(
    "py-a-hanoi",
    ["Torres de Hanói", "Towers of Hanoi"],
    40,
    [r`Leia ¦n¦ (1 a 6) e mostre os movimentos para passar ¦n¦ discos do pino 1 para o pino 3, usando o 2 como auxiliar. Um movimento por linha, no formato ¦1 -> 3¦.\n\nRegra: mova ¦n-1¦ discos para o auxiliar, mova o maior para o destino, mova os ¦n-1¦ de volta por cima.`, r`Read ¦n¦ (1 to 6) and print the moves to take ¦n¦ disks from peg 1 to peg 3, using 2 as helper. One move per line, in the form ¦1 -> 3¦.\n\nRule: move ¦n-1¦ disks to the helper, move the largest to the destination, move the ¦n-1¦ back on top.`],
    ["def hanoi(n, origem, destino, aux): ... chame duas vezes com n - 1.", "def hanoi(n, origem, destino, aux): ... call twice with n - 1."],
    [r`def hanoi(n, origem, destino, aux):
    pass


n = int(input())
hanoi(n, 1, 3, 2)
`, r`def hanoi(n, origem, destino, aux):
    pass


n = int(input())
hanoi(n, 1, 3, 2)
`],
    ["1\n", "2\n", "3\n", "4\n"],
  ),
  prog(
    "py-a-soma-digitos",
    ["Soma dos dígitos", "Sum of digits"],
    25,
    [r`Leia um inteiro não negativo e mostre a soma dos dígitos dele, com uma função **recursiva**. (¦1234¦ → ¦10¦)`, r`Read a non-negative integer and print the sum of its digits, with a **recursive** function. (¦1234¦ → ¦10¦)`],
    ["O último dígito é n % 10; o resto é n // 10.", "The last digit is n % 10; the rest is n // 10."],
    [r`def soma_digitos(n):
    return 0


print(soma_digitos(int(input())))
`, r`def soma_digitos(n):
    return 0


print(soma_digitos(int(input())))
`],
    ["1234\n", "0\n", "9\n", "999999\n", "100000\n"],
  ),
  prog(
    "py-a-permutacoes",
    ["Permutações", "Permutations"],
    45,
    [r`Leia ¦n¦ (1 a 6) e mostre todas as permutações dos números de 1 a ¦n¦, uma por linha, números separados por espaço, em **ordem crescente**.\n\nPara ¦n = 3¦: ¦1 2 3¦, ¦1 3 2¦, ¦2 1 3¦, ¦2 3 1¦, ¦3 1 2¦, ¦3 2 1¦.\n\nIdeia (retrocesso): escolha o próximo número ainda não usado, chame a função para o resto, depois desfaça a escolha.`, r`Read ¦n¦ (1 to 6) and print all permutations of the numbers 1 to ¦n¦, one per line, numbers separated by spaces, in **increasing order**.\n\nFor ¦n = 3¦: ¦1 2 3¦, ¦1 3 2¦, ¦2 1 3¦, ¦2 3 1¦, ¦3 1 2¦, ¦3 2 1¦.\n\nIdea (backtracking): pick the next unused number, call the function for the rest, then undo the choice.`],
    ["Uma lista atual e uma lista de bool usado. Ao voltar da recursão: atual.pop() e usado[i] = False.", "A current list and a list of bool used. After the recursion returns: current.pop() and used[i] = False."],
    [r`def gerar(n: int, atual: list[int], usado: list[bool]):
    pass


n = int(input())
gerar(n, [], [False] * (n + 1))
`, r`def gerar(n: int, atual: list[int], usado: list[bool]):
    pass


n = int(input())
gerar(n, [], [False] * (n + 1))
`],
    ["1\n", "2\n", "3\n", "4\n"],
  ),
  quiz("py-a-q-funcoes", ["Quiz: funções e recursão", "Quiz: functions and recursion"], [
    choice(["O que acontece com o código depois de um ¦return¦ dentro da função?", "What happens to the code after a ¦return¦ inside the function?"], [["Não roda: a função termina", "It does not run: the function ends"], ["Roda normalmente", "It runs normally"], ["Roda só uma vez", "It runs only once"], ["Dá erro", "It is an error"]], 0, ["¦return¦ devolve o valor e sai da função na hora.", "¦return¦ gives back the value and leaves the function right away."]),
    choice(["Uma função sem ¦return¦ devolve:", "A function without ¦return¦ returns:"], ["None", "0", ["Texto vazio", "An empty string"], ["Dá erro", "It is an error"]], 0, ["Em Python devolve ¦None¦ (nada). Aqui o tradutor não deixa usar esse resultado.", "In Python it returns ¦None¦ (nothing). Here the translator does not let you use that result."]),
    num([r`Quanto vale ¦f(4)¦? ¦def f(n): return 1 if n <= 1 else n + f(n - 1)¦`, r`What is ¦f(4)¦? ¦def f(n): return 1 if n <= 1 else n + f(n - 1)¦`], 10, ["f(4) = 4 + f(3) = 4 + 3 + f(2) = 4 + 3 + 2 + f(1) = 4 + 3 + 2 + 1 = 10.", "f(4) = 4 + f(3) = 4 + 3 + f(2) = 4 + 3 + 2 + f(1) = 4 + 3 + 2 + 1 = 10."]),
    choice(["O que acontece numa função recursiva sem caso base?", "What happens to a recursive function with no base case?"], [["Ela chama a si mesma até a pilha estourar", "It calls itself until the stack overflows"], ["Para sozinha em 100 chamadas", "It stops by itself after 100 calls"], ["Devolve 0", "It returns 0"], ["Nada de especial", "Nothing special"]], 0, ["Cada chamada ocupa espaço na pilha; sem fim, ela acaba.", "Each call takes stack space; with no end, it runs out."]),
    choice(["Se uma função faz ¦v.append(1)¦ para uma lista ¦v¦ recebida, o que acontece com a lista de quem chamou?", "If a function does ¦v.append(1)¦ on a list ¦v¦ it received, what happens to the caller's list?"], [["Também muda: é a mesma lista", "It changes too: it is the same list"], ["Não muda: a função recebe uma cópia", "It does not change: the function gets a copy"], ["Dá erro", "It is an error"], ["Fica vazia", "It becomes empty"]], 0, ["Listas são passadas por referência.", "Lists are passed by reference."]),
  ]),
]);
