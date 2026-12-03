import { choice, lesson, mod, num, order, prog, quiz, r } from "../h";

export const decisoes = mod("py-a-decisoes", ["Decisões", "Decisions"], [
  lesson(
    "py-a-l-if",
    ["if, elif e else", "if, elif and else"],
    [
      r`
Até agora o programa fazia sempre a mesma coisa. Com ¦if¦ ele **escolhe** o que fazer.

¦¦¦python
nota = float(input())
if nota >= 7:
    print("Aprovado")
elif nota >= 5:
    print("Recuperação")
else:
    print("Reprovado")
¦¦¦

- ¦if¦ testa uma condição. Se for verdadeira, roda o bloco indentado.
- ¦elif¦ ("senão se") testa outra condição, só se as de cima falharam.
- ¦else¦ ("senão") roda quando nenhuma das anteriores foi verdadeira.
- Depois do ¦:¦ vem um **bloco**: as linhas com **4 espaços** a mais. A indentação é o que diz o que está dentro do ¦if¦.

## Comparações

¦==¦ igual · ¦!=¦ diferente · ¦<¦ ¦<=¦ ¦>¦ ¦>=¦. Atenção: ¦=¦ **guarda** um valor, ¦==¦ **compara**.

## Combinar condições

¦and¦ (as duas), ¦or¦ (pelo menos uma), ¦not¦ (inverte):

¦¦¦python
if idade >= 18 and tem_carteira:
    print("pode dirigir")
if dia == "sábado" or dia == "domingo":
    print("fim de semana")
¦¦¦

Python permite comparação em cadeia: ¦0 <= x <= 10¦ quer dizer "x entre 0 e 10".

## O resto: verdadeiro e falso

Uma condição é um valor ¦bool¦ (¦True¦ ou ¦False¦). Você pode guardá-lo numa variável: ¦par = n % 2 == 0¦.

## Dê uma olhada no C

Abra **C gerado**: o ¦if/elif/else¦ vira ¦if / else if / else¦ com chaves, e os ¦and¦/¦or¦ viram ¦&&¦/¦||¦.
`,
      r`
So far the program always did the same thing. With ¦if¦ it **chooses** what to do.

¦¦¦python
grade = float(input())
if grade >= 7:
    print("Passed")
elif grade >= 5:
    print("Retake")
else:
    print("Failed")
¦¦¦

- ¦if¦ tests a condition. If it is true, the indented block runs.
- ¦elif¦ ("else if") tests another condition, only if the ones above failed.
- ¦else¦ runs when none of the previous ones were true.
- After the ¦:¦ comes a **block**: the lines indented by **4 more spaces**. Indentation is what says what is inside the ¦if¦.

## Comparisons

¦==¦ equal · ¦!=¦ different · ¦<¦ ¦<=¦ ¦>¦ ¦>=¦. Careful: ¦=¦ **stores** a value, ¦==¦ **compares**.

## Combining conditions

¦and¦ (both), ¦or¦ (at least one), ¦not¦ (flips it):

¦¦¦python
if age >= 18 and has_license:
    print("can drive")
if day == "saturday" or day == "sunday":
    print("weekend")
¦¦¦

Python allows chained comparisons: ¦0 <= x <= 10¦ means "x between 0 and 10".

## Truth values

A condition is a ¦bool¦ value (¦True¦ or ¦False¦). You can keep it in a variable: ¦even = n % 2 == 0¦.

## Take a look at the C

Open **Generated C**: ¦if/elif/else¦ becomes ¦if / else if / else¦ with braces, and ¦and¦/¦or¦ become ¦&&¦/¦||¦.
`,
    ],
  ),
  prog(
    "py-a-parimpar",
    ["Par ou ímpar", "Even or odd"],
    15,
    [r`Leia um inteiro e mostre ¦PAR¦ ou ¦IMPAR¦.`, r`Read an integer and print ¦PAR¦ or ¦IMPAR¦ (even / odd).`],
    ["Um número é par quando n % 2 == 0.", "A number is even when n % 2 == 0."],
    [r`n = int(input())
# mostre PAR ou IMPAR
`, r`n = int(input())
# print PAR or IMPAR
`],
    ["4\n", "7\n", "0\n", "-3\n", "-8\n"],
  ),
  prog(
    "py-a-faixa",
    ["Situação do aluno", "Student status"],
    20,
    [r`Leia a nota final (0 a 10) e mostre:\n\n- ¦APROVADO¦ se for pelo menos 7;\n- ¦RECUPERACAO¦ se for pelo menos 5 e menos que 7;\n- ¦REPROVADO¦ nos outros casos.`, r`Read the final grade (0 to 10) and print:\n\n- ¦APROVADO¦ if it is at least 7;\n- ¦RECUPERACAO¦ if it is at least 5 and less than 7;\n- ¦REPROVADO¦ otherwise.`],
    ["Teste do maior para o menor: if, elif, else.", "Test from the highest to the lowest: if, elif, else."],
    [r`nota = float(input())
`, r`nota = float(input())
`],
    ["9.5\n", "7\n", "6.99\n", "5\n", "4.9\n", "0\n"],
  ),
  prog(
    "py-a-bissexto",
    ["Ano bissexto", "Leap year"],
    25,
    [r`Leia um ano e mostre ¦SIM¦ se ele for bissexto e ¦NAO¦ se não for.\n\nUm ano é bissexto se for divisível por 4, **exceto** os divisíveis por 100, **a não ser** que também sejam divisíveis por 400. (2000 foi bissexto; 1900 não.)`, r`Read a year and print ¦SIM¦ if it is a leap year and ¦NAO¦ if it is not.\n\nA year is a leap year if it is divisible by 4, **except** those divisible by 100, **unless** they are also divisible by 400. (2000 was a leap year; 1900 was not.)`],
    ["Combine as três condições com and / or.", "Combine the three conditions with and / or."],
    [r`ano = int(input())
`, r`year = int(input())
`],
    ["2024\n", "2023\n", "1900\n", "2000\n", "2100\n", "1600\n"],
  ),
  prog(
    "py-a-triangulo",
    ["Tipo de triângulo", "Triangle type"],
    25,
    [r`Leia três inteiros (um por linha), os lados de um triângulo, e mostre:\n\n- ¦INVALIDO¦ se algum lado for ≤ 0 ou se um lado for maior ou igual à soma dos outros dois;\n- senão ¦EQUILATERO¦ (três iguais), ¦ISOSCELES¦ (dois iguais) ou ¦ESCALENO¦ (todos diferentes).`, r`Read three integers (one per line), the sides of a triangle, and print:\n\n- ¦INVALIDO¦ if any side is ≤ 0 or if one side is greater than or equal to the sum of the other two;\n- otherwise ¦EQUILATERO¦ (all three equal), ¦ISOSCELES¦ (two equal) or ¦ESCALENO¦ (all different).`],
    ["Verifique INVALIDO primeiro; depois compare os lados.", "Check INVALIDO first; then compare the sides."],
    [r`a = int(input())
b = int(input())
c = int(input())
`, r`a = int(input())
b = int(input())
c = int(input())
`],
    ["3\n3\n3\n", "3\n3\n5\n", "3\n4\n5\n", "1\n2\n3\n", "0\n4\n4\n", "5\n5\n2\n"],
  ),
  prog(
    "py-a-maior3",
    ["O maior de três", "The largest of three"],
    20,
    [r`Leia três números inteiros (um por linha) e mostre o maior.`, r`Read three integers (one per line) and print the largest.`],
    ["Guarde o maior até agora numa variável e compare com cada novo valor.", "Keep the largest so far in a variable and compare it with each new value."],
    [r`a = int(input())
b = int(input())
c = int(input())
`, r`a = int(input())
b = int(input())
c = int(input())
`],
    ["1\n2\n3\n", "9\n2\n3\n", "4\n8\n3\n", "-5\n-2\n-9\n", "7\n7\n7\n"],
  ),
  quiz("py-a-q-decisoes", ["Quiz: decisões", "Quiz: decisions"], [
    choice(["O que acontece com ¦if x = 5:¦?", "What happens with ¦if x = 5:¦?"], [["Erro: ¦=¦ guarda valor, ¦==¦ compara", "Error: ¦=¦ stores a value, ¦==¦ compares"], ["Compara x com 5", "Compares x with 5"], ["Guarda 5 em x e segue", "Stores 5 in x and goes on"], ["Sempre é verdadeiro", "Always true"]], 0, ["Numa condição use ¦==¦. O ¦=¦ é a atribuição.", "In a condition use ¦==¦. The ¦=¦ is assignment."]),
    choice(["Quando o ¦else¦ roda?", "When does the ¦else¦ run?"], [["Quando nenhuma das condições acima foi verdadeira", "When none of the conditions above was true"], ["Sempre", "Always"], ["Quando o ¦if¦ foi verdadeiro", "When the ¦if¦ was true"], ["Nunca", "Never"]], 0, ["O ¦else¦ é o caminho de quem sobrou.", "The ¦else¦ is the path for whatever is left."]),
    choice(["Qual é o resultado de ¦True and False or True¦?", "What is the result of ¦True and False or True¦?"], ["True", "False", ["Erro", "Error"], "None"], 0, ["¦and¦ vem antes de ¦or¦: ¦(True and False) or True¦ = ¦False or True¦ = ¦True¦.", "¦and¦ goes before ¦or¦: ¦(True and False) or True¦ = ¦False or True¦ = ¦True¦."]),
    choice(["¦0 <= x <= 10¦ significa:", "¦0 <= x <= 10¦ means:"], [["x está entre 0 e 10, inclusive", "x is between 0 and 10, inclusive"], ["Dá erro", "It is an error"], ["x é 0 ou 10", "x is 0 or 10"], ["Sempre é falso", "It is always false"]], 0, ["Python aceita a comparação em cadeia.", "Python accepts chained comparisons."]),
    num(["Quantas linhas ¦print¦ rodam se ¦n = 5¦ e o código é ¦if n > 3: print(1)¦ seguido de ¦if n > 4: print(2)¦ e ¦if n > 9: print(3)¦?", "How many ¦print¦ lines run if ¦n = 5¦ and the code is ¦if n > 3: print(1)¦ followed by ¦if n > 4: print(2)¦ and ¦if n > 9: print(3)¦?"], 2, ["Cada ¦if¦ é independente: os dois primeiros são verdadeiros.", "Each ¦if¦ is independent: the first two are true."]),
    order(["Ponha em ordem um ¦if¦ completo:", "Put a complete ¦if¦ in order:"], [["if x > 0:", "if x > 0:"], ["    print(\"positivo\")", "    print(\"positive\")"], ["else:", "else:"], ["    print(\"não positivo\")", "    print(\"not positive\")"]], ["O ¦else¦ fecha o ¦if¦ e tem o mesmo recuo dele.", "The ¦else¦ closes the ¦if¦ and has the same indentation."]),
  ]),
]);
