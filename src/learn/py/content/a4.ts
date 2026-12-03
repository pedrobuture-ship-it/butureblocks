import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const listas = mod("py-a-listas", ["Listas e textos", "Lists and strings"], [
  lesson(
    "py-a-l-listas",
    ["Listas", "Lists"],
    [
      r`
Uma **lista** guarda vários valores em ordem, dentro de colchetes.

¦¦¦python
notas = [7.5, 9.0, 6.0]
nomes = ["Ana", "Bia", "Caio"]
vazia: list[int] = []      # lista vazia: diga o tipo dos elementos
¦¦¦

Neste modo, **todos os elementos de uma lista têm o mesmo tipo** (é o que o C por baixo precisa).

## Índices

O primeiro elemento é o de índice **0**. Índices negativos contam do fim.

¦¦¦python
notas[0]     # 7.5
notas[-1]    # 6.0, o último
len(notas)   # 3
¦¦¦

Pedir um índice que não existe dá ¦IndexError¦ e o programa para, dizendo a linha.

## Mudar, juntar, tirar

¦¦¦python
notas.append(10.0)      # põe no fim
notas.insert(0, 5.0)    # põe na posição 0
notas.pop()             # tira o último e devolve
notas.remove(9.0)       # tira a primeira ocorrência
notas[1] = 8.0          # troca um elemento
¦¦¦

## Percorrer

¦¦¦python
for n in notas:                      # cada elemento
    print(n)
for i in range(len(notas)):          # cada posição
    print(i, notas[i])
for i, n in enumerate(notas):        # os dois juntos
    print(i, n)
¦¦¦

## Fatias

¦lista[a:b]¦ pega do índice ¦a¦ até ¦b-1¦. ¦lista[::-1]¦ inverte. ¦lista[:3]¦ são os três primeiros.

## Funções úteis

¦sum(lista)¦, ¦min(lista)¦, ¦max(lista)¦, ¦sorted(lista)¦, ¦x in lista¦ (está na lista?), ¦lista.count(x)¦, ¦lista.index(x)¦.

## Atenção: listas não são copiadas

¦b = a¦ faz **b e a serem a mesma lista**. Para uma cópia use ¦b = a.copy()¦ ou ¦b = a[:]¦. Na aba **C gerado**: uma lista é um ponteiro para um bloco que cresce, exatamente como em C.
`,
      r`
A **list** keeps several values in order, inside square brackets.

¦¦¦python
grades = [7.5, 9.0, 6.0]
names = ["Ana", "Bia", "Caio"]
empty: list[int] = []      # empty list: say the element type
¦¦¦

In this mode, **all elements of a list have the same type** (the C underneath needs that).

## Indexes

The first element has index **0**. Negative indexes count from the end.

¦¦¦python
grades[0]     # 7.5
grades[-1]    # 6.0, the last one
len(grades)   # 3
¦¦¦

Asking for an index that does not exist gives ¦IndexError¦ and the program stops, telling you the line.

## Change, join, remove

¦¦¦python
grades.append(10.0)      # add at the end
grades.insert(0, 5.0)    # add at position 0
grades.pop()             # remove the last and return it
grades.remove(9.0)       # remove the first occurrence
grades[1] = 8.0          # replace an element
¦¦¦

## Walking through

¦¦¦python
for g in grades:                     # each element
    print(g)
for i in range(len(grades)):         # each position
    print(i, grades[i])
for i, g in enumerate(grades):       # both together
    print(i, g)
¦¦¦

## Slices

¦list[a:b]¦ takes from index ¦a¦ up to ¦b-1¦. ¦list[::-1]¦ reverses. ¦list[:3]¦ are the first three.

## Useful functions

¦sum(list)¦, ¦min(list)¦, ¦max(list)¦, ¦sorted(list)¦, ¦x in list¦ (is it in the list?), ¦list.count(x)¦, ¦list.index(x)¦.

## Careful: lists are not copied

¦b = a¦ makes **b and a the same list**. For a copy use ¦b = a.copy()¦ or ¦b = a[:]¦. In the **Generated C** tab: a list is a pointer to a block that grows, exactly as in C.
`,
    ],
  ),
  lesson(
    "py-a-l-textos",
    ["Textos", "Strings"],
    [
      r`
Um texto (¦str¦) funciona quase como uma lista de letras: tem índice, fatia, ¦len¦ e dá para percorrer. A diferença é que **não dá para mudar uma letra**: textos são imutáveis (cada operação cria um texto novo).

¦¦¦python
s = "programar"
s[0]        # "p"
s[-1]       # "r"
s[1:4]      # "rog"
s[::-1]     # "ramargorp"
len(s)      # 9
"gram" in s # True
¦¦¦

## Métodos mais usados

| Método | O que faz |
|---|---|
| ¦s.upper()¦ / ¦s.lower()¦ | maiúsculas / minúsculas |
| ¦s.strip()¦ | tira espaços do começo e do fim |
| ¦s.split()¦ | quebra em palavras: ¦"a b c".split()¦ → ¦["a", "b", "c"]¦ |
| ¦sep.join(lista)¦ | o contrário: ¦"-".join(["a","b"])¦ → ¦"a-b"¦ |
| ¦s.replace("a", "b")¦ | troca trechos |
| ¦s.find("x")¦ | posição de ¦x¦ (ou ¦-1¦) |
| ¦s.startswith("ab")¦ | começa com? |
| ¦s.isdigit()¦, ¦s.isalpha()¦ | só dígitos? só letras? |

## Letras e números

¦ord("a")¦ dá o código da letra (97) e ¦chr(97)¦ volta para ¦"a"¦. Útil para cifras.

## Percorrer um texto

¦¦¦python
for letra in "oi":
    print(letra)
¦¦¦

## Montar textos

¦+¦ junta e ¦*¦ repete: ¦"ab" + "cd"¦ é ¦"abcd"¦ e ¦"-" * 5¦ é ¦"-----"¦. Para misturar com números, use f-string: ¦f"{nome}: {idade}"¦.
`,
      r`
A string (¦str¦) works almost like a list of letters: it has an index, slices, ¦len¦ and can be walked through. The difference is that **you cannot change a letter**: strings are immutable (each operation creates a new string).

¦¦¦python
s = "programming"
s[0]        # "p"
s[-1]       # "g"
s[1:4]      # "rog"
s[::-1]     # "gnimmargorp"
len(s)      # 11
"gram" in s # True
¦¦¦

## Most used methods

| Method | What it does |
|---|---|
| ¦s.upper()¦ / ¦s.lower()¦ | uppercase / lowercase |
| ¦s.strip()¦ | removes spaces at the start and end |
| ¦s.split()¦ | breaks into words: ¦"a b c".split()¦ → ¦["a", "b", "c"]¦ |
| ¦sep.join(list)¦ | the opposite: ¦"-".join(["a","b"])¦ → ¦"a-b"¦ |
| ¦s.replace("a", "b")¦ | swaps parts |
| ¦s.find("x")¦ | position of ¦x¦ (or ¦-1¦) |
| ¦s.startswith("ab")¦ | starts with? |
| ¦s.isdigit()¦, ¦s.isalpha()¦ | digits only? letters only? |

## Letters and numbers

¦ord("a")¦ gives the letter's code (97) and ¦chr(97)¦ goes back to ¦"a"¦. Useful for ciphers.

## Walking through a string

¦¦¦python
for letter in "hi":
    print(letter)
¦¦¦

## Building strings

¦+¦ joins and ¦*¦ repeats: ¦"ab" + "cd"¦ is ¦"abcd"¦ and ¦"-" * 5¦ is ¦"-----"¦. To mix with numbers, use an f-string: ¦f"{name}: {age}"¦.
`,
    ],
  ),
  prog(
    "py-a-media-acima",
    ["Acima da média", "Above average"],
    25,
    [r`Leia ¦n¦ e depois ¦n¦ notas (números com vírgula, uma por linha). Mostre a média com duas casas e, na linha seguinte, quantas notas estão **acima** da média.\n\nSaída: ¦media=7.50¦ e ¦acima=2¦`, r`Read ¦n¦ and then ¦n¦ grades (decimal numbers, one per line). Print the average with two decimals and, on the next line, how many grades are **above** the average.\n\nOutput: ¦media=7.50¦ and ¦acima=2¦`],
    ["Guarde as notas numa lista; calcule a média; percorra de novo contando.", "Keep the grades in a list; compute the average; walk through again counting."],
    [r`n = int(input())
notas: list[float] = []
`, r`n = int(input())
notas: list[float] = []
`],
    ["4\n5\n10\n8\n7\n", "1\n6.5\n", "3\n9\n9\n9\n", "5\n1\n2\n3\n4\n10\n"],
  ),
  prog(
    "py-a-segundo-maior",
    ["O segundo maior", "The second largest"],
    30,
    [r`Leia ¦n¦ e depois ¦n¦ inteiros (um por linha, todos diferentes, ¦n ≥ 2¦). Mostre o **segundo maior**.`, r`Read ¦n¦ and then ¦n¦ integers (one per line, all different, ¦n ≥ 2¦). Print the **second largest**.`],
    ["Dá para ordenar a lista, ou acompanhar o maior e o segundo maior.", "You can sort the list, or keep track of the largest and the second largest."],
    [r`n = int(input())
`, r`n = int(input())
`],
    ["4\n3\n9\n1\n7\n", "2\n5\n8\n", "5\n10\n20\n30\n40\n50\n", "3\n-1\n-5\n-3\n"],
  ),
  prog(
    "py-a-palindromo",
    ["Palíndromo", "Palindrome"],
    25,
    [r`Leia uma palavra e mostre ¦SIM¦ se ela se lê igual de trás para frente, ou ¦NAO¦ se não.`, r`Read a word and print ¦SIM¦ if it reads the same backwards, or ¦NAO¦ if not.`],
    ["Compare o texto com texto[::-1].", "Compare the text with text[::-1]."],
    [r`palavra = input()
`, r`palavra = input()
`],
    ["arara\n", "python\n", "a\n", "abba\n", "abca\n"],
  ),
  prog(
    "py-a-vogais",
    ["Contar vogais", "Count vowels"],
    25,
    [r`Leia uma frase (só letras minúsculas sem acento e espaços) e mostre quantas vogais (a, e, i, o, u) ela tem.`, r`Read a sentence (only lowercase letters without accents, and spaces) and print how many vowels (a, e, i, o, u) it has.`],
    ["Percorra as letras e use: if letra in \"aeiou\":", "Walk through the letters and use: if letter in \"aeiou\":"],
    [r`frase = input()
`, r`frase = input()
`],
    ["programar em python\n", "xyz\n", "aeiou\n", "ola mundo\n"],
  ),
  prog(
    "py-a-cesar",
    ["Cifra de César", "Caesar cipher"],
    30,
    [r`Leia um inteiro ¦k¦ e uma palavra só com letras minúsculas. Mostre a palavra cifrada: cada letra anda ¦k¦ posições no alfabeto (depois do ¦z¦ volta ao ¦a¦).\n\nExemplo: ¦3¦ e ¦abc¦ → ¦def¦; ¦2¦ e ¦xyz¦ → ¦zab¦`, r`Read an integer ¦k¦ and a word with lowercase letters only. Print the encrypted word: each letter moves ¦k¦ places in the alphabet (after ¦z¦ it goes back to ¦a¦).\n\nExample: ¦3¦ and ¦abc¦ → ¦def¦; ¦2¦ and ¦xyz¦ → ¦zab¦`],
    ["ord(letra) - ord(\"a\") dá a posição; some k, use % 26 e volte com chr.", "ord(letter) - ord(\"a\") gives the position; add k, use % 26 and go back with chr."],
    [r`k = int(input())
palavra = input()
saida = ""
`, r`k = int(input())
palavra = input()
saida = ""
`],
    ["3\nabc\n", "2\nxyz\n", "13\nhello\n", "0\npython\n", "25\nb\n"],
  ),
  quiz("py-a-q-listas", ["Quiz: listas e textos", "Quiz: lists and strings"], [
    num(["Qual é o valor de ¦[10, 20, 30, 40][-2]¦?", "What is the value of ¦[10, 20, 30, 40][-2]¦?"], 30, ["O índice -2 é o penúltimo.", "Index -2 is the second to last."]),
    choice([r`O que ¦"python"[1:4]¦ devolve?`, r`What does ¦"python"[1:4]¦ return?`], ["pyt", "yth", "ytho", "pyth"], 1, ["Do índice 1 até o 3: ¦y¦, ¦t¦, ¦h¦.", "From index 1 to 3: ¦y¦, ¦t¦, ¦h¦."]),
    choice(["Depois de ¦a = [1, 2]¦, ¦b = a¦, ¦b.append(3)¦, o que é ¦a¦?", "After ¦a = [1, 2]¦, ¦b = a¦, ¦b.append(3)¦, what is ¦a¦?"], ["[1, 2, 3]", "[1, 2]", ["Erro", "Error"], "[3]"], 0, ["¦b = a¦ não copia: as duas variáveis apontam para a mesma lista.", "¦b = a¦ does not copy: both variables point to the same list."]),
    choice(["Qual linha dá erro?", "Which line is an error?"], ['s = "casa"; s[0] = "p"', 's = "casa"; t = s[1:]', 's = "casa"; n = len(s)', 's = "casa"; u = s.upper()'], 0, ["Textos são imutáveis: não dá para trocar uma letra. Crie um texto novo.", "Strings are immutable: you cannot replace a letter. Create a new string."]),
    num([r`Quanto é ¦len("a b c".split())¦?`, r`What is ¦len("a b c".split())¦?`], 3, [r`¦split()¦ quebra nos espaços: ¦["a", "b", "c"]¦.`, r`¦split()¦ breaks at spaces: ¦["a", "b", "c"]¦.`]),
    num([r`Quanto é ¦ord("c") - ord("a")¦?`, r`What is ¦ord("c") - ord("a")¦?`], 2, ["As letras têm códigos seguidos: c está 2 depois de a.", "Letters have consecutive codes: c is 2 after a."]),
  ]),
]);
