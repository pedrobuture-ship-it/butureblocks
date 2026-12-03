import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const inicio = mod("py-a-inicio", ["Primeiros passos", "First steps"], [
  lesson(
    "py-a-l-programa",
    ["Seu primeiro programa em Python", "Your first Python program"],
    [
      r`
Um programa em Python é um arquivo de texto com instruções, uma por linha. Aqui no app, **seu Python é traduzido para C** e o GCC o compila: por isso o botão **Compilar e executar** (F9) é tão rápido, e por isso você pode olhar a aba **C gerado** para ver o que cada linha vira.

## O menor programa

¦¦¦python
print("Olá, mundo!")
¦¦¦

- ¦print¦ escreve na tela e pula uma linha.
- O texto fica entre aspas: ¦"…"¦ ou ¦'…'¦.
- Não existe ¦main¦ nem ¦;¦: o programa roda de cima para baixo.

## Comentários

Tudo depois de ¦#¦ é ignorado. Use para explicar o que o código faz.

¦¦¦python
# isto é um comentário
print("oi")  # este também
¦¦¦

## Vários valores num print

¦print¦ aceita vários valores separados por vírgula e coloca um espaço entre eles:

¦¦¦python
print("A soma é", 2 + 3)
¦¦¦

Isso escreve ¦A soma é 5¦.

## A indentação é parte da linguagem

Em Python, os quatro espaços no começo da linha dizem o que está dentro de quê. Você vai ver isso nos módulos de decisões e repetições. Por ora, escreva tudo no começo da linha.
`,
      r`
A Python program is a text file with instructions, one per line. In this app, **your Python is translated to C** and GCC compiles it: that is why **Build and run** (F9) is so fast, and why you can open the **Generated C** tab to see what each line turns into.

## The smallest program

¦¦¦python
print("Hello, world!")
¦¦¦

- ¦print¦ writes to the screen and moves to a new line.
- Text goes between quotes: ¦"…"¦ or ¦'…'¦.
- There is no ¦main¦ and no ¦;¦: the program runs from top to bottom.

## Comments

Everything after ¦#¦ is ignored. Use it to explain what the code does.

¦¦¦python
# this is a comment
print("hi")  # so is this
¦¦¦

## Several values in one print

¦print¦ accepts several values separated by commas and puts a space between them:

¦¦¦python
print("The sum is", 2 + 3)
¦¦¦

This writes ¦The sum is 5¦.

## Indentation is part of the language

In Python, the four spaces at the start of a line say what is inside what. You will see this in the decisions and loops modules. For now, write everything at the start of the line.
`,
    ],
  ),
  prog(
    "py-a-ola",
    ["Olá, mundo", "Hello, world"],
    10,
    [r`Escreva um programa que mostre exatamente:\n\n¦Olá, mundo!¦`, r`Write a program that prints exactly:\n\n¦Hello, world!¦`],
    ["Use print com o texto entre aspas.", "Use print with the text between quotes."],
    [r`# escreva seu programa aqui
`, r`# write your program here
`],
    [""],
  ),
  lesson(
    "py-a-l-variaveis",
    ["Variáveis, tipos e entrada", "Variables, types and input"],
    [
      r`
Uma **variável** é um nome para um valor guardado na memória. Em Python você cria uma variável simplesmente dando um valor a ela:

¦¦¦python
idade = 17
altura = 1.72
nome = "Ana"
maior = idade >= 18
¦¦¦

## Os quatro tipos básicos

| Tipo | Exemplo | Para quê |
|---|---|---|
| ¦int¦ | ¦42¦ | números inteiros |
| ¦float¦ | ¦3.14¦ | números com vírgula |
| ¦str¦ | ¦"oi"¦ | texto |
| ¦bool¦ | ¦True¦ / ¦False¦ | verdadeiro ou falso |

## O Python daqui descobre os tipos sozinho

Abra a aba **C gerado** e veja: ¦idade¦ virou ¦long long¦, ¦altura¦ virou ¦double¦, ¦nome¦ virou ¦const char *¦. Uma variável tem **um tipo só** neste modo: ¦x = 1¦ e depois ¦x = "a"¦ dá erro com explicação. (No Python completo isso é permitido; aqui o C por baixo exige um tipo fixo.)

## Ler do teclado

¦input()¦ lê uma linha e devolve **texto**. Para usar como número, converta:

¦¦¦python
n = int(input())        # inteiro
x = float(input())      # com vírgula
nome = input("Nome: ")  # mostra a pergunta antes
¦¦¦

## Contas

¦+¦ ¦-¦ ¦*¦ somam, subtraem e multiplicam. ¦/¦ divide e **sempre** dá ¦float¦ (¦7 / 2¦ é ¦3.5¦). ¦//¦ é a divisão inteira (¦7 // 2¦ é ¦3¦), ¦%¦ é o resto (¦7 % 2¦ é ¦1¦) e ¦**¦ é a potência (¦2 ** 10¦ é ¦1024¦).

## Escrevendo valores no meio do texto: f-strings

¦¦¦python
print(f"{nome} tem {idade} anos")
print(f"média: {7 / 3:.2f}")   # duas casas decimais: 2.33
¦¦¦
`,
      r`
A **variable** is a name for a value kept in memory. In Python you create a variable just by giving it a value:

¦¦¦python
age = 17
height = 1.72
name = "Ana"
adult = age >= 18
¦¦¦

## The four basic types

| Type | Example | What for |
|---|---|---|
| ¦int¦ | ¦42¦ | whole numbers |
| ¦float¦ | ¦3.14¦ | numbers with a decimal point |
| ¦str¦ | ¦"hi"¦ | text |
| ¦bool¦ | ¦True¦ / ¦False¦ | true or false |

## The Python here works out the types by itself

Open the **Generated C** tab and look: ¦age¦ became ¦long long¦, ¦height¦ became ¦double¦, ¦name¦ became ¦const char *¦. A variable has **one type only** in this mode: ¦x = 1¦ and later ¦x = "a"¦ gives an error with an explanation. (Full Python allows it; here the C underneath needs a fixed type.)

## Reading from the keyboard

¦input()¦ reads one line and returns **text**. To use it as a number, convert it:

¦¦¦python
n = int(input())        # integer
x = float(input())      # with a decimal point
name = input("Name: ")  # shows the question first
¦¦¦

## Arithmetic

¦+¦ ¦-¦ ¦*¦ add, subtract and multiply. ¦/¦ divides and **always** gives a ¦float¦ (¦7 / 2¦ is ¦3.5¦). ¦//¦ is integer division (¦7 // 2¦ is ¦3¦), ¦%¦ is the remainder (¦7 % 2¦ is ¦1¦) and ¦**¦ is the power (¦2 ** 10¦ is ¦1024¦).

## Writing values inside text: f-strings

¦¦¦python
print(f"{name} is {age} years old")
print(f"average: {7 / 3:.2f}")   # two decimals: 2.33
¦¦¦
`,
    ],
  ),
  prog(
    "py-a-dobro",
    ["O dobro", "Double"],
    15,
    [r`Leia um número inteiro e mostre o dobro dele.\n\nExemplo: entrada ¦21¦ → saída ¦42¦`, r`Read an integer and print its double.\n\nExample: input ¦21¦ → output ¦42¦`],
    ["Converta com int(input()) e multiplique por 2.", "Convert with int(input()) and multiply by 2."],
    [r`# leia o número e mostre o dobro
`, r`# read the number and print its double
`],
    ["21\n", "0\n", "-7\n", "1000000\n"],
  ),
  prog(
    "py-a-media",
    ["Média de duas notas", "Average of two grades"],
    15,
    [r`Leia duas notas (números com vírgula, uma por linha) e mostre a média com **duas casas decimais**.\n\nExemplo: entrada ¦7.5¦ e ¦9¦ → saída ¦8.25¦`, r`Read two grades (decimal numbers, one per line) and print their average with **two decimal places**.\n\nExample: input ¦7.5¦ and ¦9¦ → output ¦8.25¦`],
    [r`Use float(input()) duas vezes e f"{media:.2f}".`, r`Use float(input()) twice and f"{average:.2f}".`],
    [r`# leia as duas notas
# mostre a média com duas casas
`, r`# read the two grades
# print the average with two decimals
`],
    ["7.5\n9\n", "10\n10\n", "0\n5.5\n", "3.333\n6.666\n"],
  ),
  prog(
    "py-a-celsius",
    ["Celsius para Fahrenheit", "Celsius to Fahrenheit"],
    20,
    [r`Leia uma temperatura em graus Celsius e mostre em Fahrenheit com **uma casa decimal**.\n\nFórmula: ¦F = C × 9 / 5 + 32¦\n\nExemplo: entrada ¦100¦ → saída ¦212.0¦`, r`Read a temperature in degrees Celsius and print it in Fahrenheit with **one decimal place**.\n\nFormula: ¦F = C × 9 / 5 + 32¦\n\nExample: input ¦100¦ → output ¦212.0¦`],
    [r`f"{f:.1f}" escreve com uma casa decimal.`, r`f"{f:.1f}" writes one decimal place.`],
    [r`# leia a temperatura em Celsius
# converta e mostre
`, r`# read the temperature in Celsius
# convert and print
`],
    ["100\n", "0\n", "-40\n", "36.6\n"],
  ),
  prog(
    "py-a-troco",
    ["Troco em moedas", "Change in coins"],
    25,
    [r`Leia um valor em **centavos** (inteiro) e mostre quantas moedas de 50, 25, 10, 5 e 1 centavo formam esse valor, usando o menor número de moedas. Uma linha por moeda, no formato ¦50: 2¦.\n\nExemplo: entrada ¦93¦ →\n¦50: 1¦\n¦25: 1¦\n¦10: 1¦\n¦5: 1¦\n¦1: 3¦`, r`Read an amount in **cents** (integer) and print how many coins of 50, 25, 10, 5 and 1 cent make that amount, using the fewest coins. One line per coin, in the form ¦50: 2¦.\n\nExample: input ¦93¦ →\n¦50: 1¦\n¦25: 1¦\n¦10: 1¦\n¦5: 1¦\n¦1: 3¦`],
    [r`Use // para quantas moedas cabem e % para o que sobra.`, r`Use // for how many coins fit and % for what is left.`],
    [r`valor = int(input())
# 50 centavos: quantas cabem? o que sobra?
`, r`value = int(input())
# 50 cents: how many fit? what is left?
`],
    ["93\n", "0\n", "5\n", "100\n", "249\n"],
  ),
  quiz("py-a-q-inicio", ["Quiz: primeiros passos", "Quiz: first steps"], [
    choice([r`O que ¦print("a", "b")¦ mostra?`, r`What does ¦print("a", "b")¦ show?`], ["ab", "a b", "a,b", ["Dá erro", "It is an error"]], 1, ["¦print¦ separa os valores com um espaço.", "¦print¦ separates the values with a space."]),
    num(["Quanto é ¦17 // 5¦?", "What is ¦17 // 5¦?"], 3, ["Divisão inteira: 5 cabe 3 vezes em 17.", "Integer division: 5 fits 3 times in 17."]),
    num(["Quanto é ¦17 % 5¦?", "What is ¦17 % 5¦?"], 2, ["O resto de 17 dividido por 5 é 2.", "The remainder of 17 divided by 5 is 2."]),
    choice(["Qual é o tipo de ¦7 / 2¦?", "What is the type of ¦7 / 2¦?"], ["int", "float", "str", "bool"], 1, ["¦/¦ sempre devolve ¦float¦: ¦7 / 2¦ é ¦3.5¦.", "¦/¦ always returns a ¦float¦: ¦7 / 2¦ is ¦3.5¦."]),
    choice(["O que ¦input()¦ devolve?", "What does ¦input()¦ return?"], [["Sempre um texto (str)", "Always text (str)"], ["Um inteiro", "An integer"], ["Um float", "A float"], ["Depende do que foi digitado", "It depends on what was typed"]], 0, ["Mesmo que digitem ¦42¦, vem como texto. Use ¦int()¦ ou ¦float()¦ para converter.", "Even if they type ¦42¦, it comes back as text. Use ¦int()¦ or ¦float()¦ to convert."]),
    choice(["Como escrever o ¦total¦ com duas casas decimais?", "How do you print ¦total¦ with two decimal places?"], ['print(f"{total:.2f}")', "print(total.2f)", 'print("total:.2f")', "print(.2f(total))"], 0, ["Numa f-string, ¦:.2f¦ depois do valor pede duas casas.", "In an f-string, ¦:.2f¦ after the value asks for two decimals."]),
  ]),
]);
