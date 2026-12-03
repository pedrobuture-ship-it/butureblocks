import { choice, lab, lesson, mod, prog, quiz, r } from "../h";

export const estruturas = mod("py-a-estruturas", ["Matrizes, tuplas e dicionários", "Matrices, tuples and dictionaries"], [
  lesson(
    "py-a-l-matrizes",
    ["Matrizes: listas de listas", "Matrices: lists of lists"],
    [
      r`
Uma **matriz** (ou grade, ou tabuleiro) é uma lista cujos itens são outras listas: cada item interno é uma **linha**.

¦¦¦python
m = [[1, 2, 3],
     [4, 5, 6]]
print(m[1][2])       # 6: linha 1, coluna 2
print(len(m), len(m[0]))   # 2 linhas, 3 colunas
¦¦¦

## Percorrer

Dois laços: um para as linhas e um para as colunas.

¦¦¦python
for i in range(len(m)):
    for j in range(len(m[0])):
        print(m[i][j], end=" ")
    print()
¦¦¦

## Criar uma matriz vazia

Para uma grade de zeros com ¦n¦ linhas e ¦k¦ colunas:

¦¦¦python
grade = [[0] * k for _ in range(n)]     # certo
¦¦¦

Cuidado com esta, que **parece igual e está errada**:

¦¦¦python
errada = [[0] * k] * n      # n cópias da MESMA linha
errada[0][0] = 7
print(errada)               # [[7, 0], [7, 0]]: mudou em todas
¦¦¦

O ¦* n¦ repete a **referência** para a mesma lista (lembra do ¦b = a¦ do módulo "Python por baixo"?). A compreensão cria uma lista nova a cada volta.

## Matrizes vazias com tipo

O tradutor precisa saber o tipo do que vai dentro. Se a lista de linhas começa vazia, anote:

¦¦¦python
vizinhos: list[list[int]] = [[] for _ in range(n)]
¦¦¦

## Copiar uma matriz

¦b = a¦ não copia. ¦a.copy()¦ copia só a lista de fora: as linhas continuam compartilhadas. Para copiar de verdade: ¦[linha[:] for linha in a]¦.
`,
      r`
A **matrix** (or grid, or board) is a list whose items are other lists: each inner item is a **row**.

¦¦¦python
m = [[1, 2, 3],
     [4, 5, 6]]
print(m[1][2])       # 6: row 1, column 2
print(len(m), len(m[0]))   # 2 rows, 3 columns
¦¦¦

## Walking through it

Two loops: one for the rows and one for the columns.

¦¦¦python
for i in range(len(m)):
    for j in range(len(m[0])):
        print(m[i][j], end=" ")
    print()
¦¦¦

## Creating an empty matrix

For a grid of zeros with ¦n¦ rows and ¦k¦ columns:

¦¦¦python
grid = [[0] * k for _ in range(n)]     # right
¦¦¦

Be careful with this one, which **looks the same and is wrong**:

¦¦¦python
wrong = [[0] * k] * n      # n copies of the SAME row
wrong[0][0] = 7
print(wrong)               # [[7, 0], [7, 0]]: it changed in all of them
¦¦¦

The ¦* n¦ repeats the **reference** to the same list (remember ¦b = a¦ from the "Python underneath" module?). The comprehension creates a new list on each turn.

## Empty matrices with a type

The translator needs to know the type of what goes inside. If the list of rows starts empty, annotate it:

¦¦¦python
neighbors: list[list[int]] = [[] for _ in range(n)]
¦¦¦

## Copying a matrix

¦b = a¦ does not copy. ¦a.copy()¦ copies only the outer list: the rows are still shared. To really copy: ¦[row[:] for row in a]¦.
`,
    ],
  ),
  lesson(
    "py-a-l-tuplas",
    ["Tuplas: vários valores juntos", "Tuples: several values together"],
    [
      r`
Uma **tupla** agrupa alguns valores, como uma lista que **não muda**. Escreve-se com parênteses:

¦¦¦python
ponto = (3, 4)
pessoa = ("Ana", 31)
print(ponto[0], pessoa[1])      # 3 31
¦¦¦

## Devolver vários valores

Uma função devolve **uma** coisa, mas essa coisa pode ser uma tupla. E quem chama **desempacota**:

¦¦¦python
def resumo(v):
    return min(v), max(v), sum(v)

menor, maior, soma = resumo([4, 9, 2])
¦¦¦

O mesmo desempacotamento troca duas variáveis: ¦a, b = b, a¦. Também funciona com listas (¦a, b = input().split()¦): se a quantidade não bater, dá ¦ValueError¦.

## Listas de pares

¦¦¦python
alunos = [("Ana", 8), ("Bia", 10), ("Caio", 6)]
for nome, nota in alunos:
    print(nome, nota)
alunos.sort()                       # por nome (depois por nota)
¦¦¦

As tuplas se comparam **campo a campo**: ¦(1, 9) < (2, 0)¦ é verdade. Por isso um truque comum é ordenar por **nota decrescente** guardando ¦(-nota, nome)¦.

## Limites neste modo

- Uma tupla tem de 2 a 4 valores, de tipos conhecidos (números, textos, bool ou listas).
- O índice precisa estar escrito no código: ¦t[0]¦, ¦t[-1]¦ (e não ¦t[i]¦ com uma variável).
- Lá embaixo, a tupla vira um ¦struct¦ do C (¦tup_is¦ para (int, str)): veja na aba **C gerado**.
`,
      r`
A **tuple** groups a few values, like a list that **does not change**. It is written with parentheses:

¦¦¦python
point = (3, 4)
person = ("Ana", 31)
print(point[0], person[1])      # 3 31
¦¦¦

## Returning several values

A function returns **one** thing, but that thing can be a tuple. And the caller **unpacks** it:

¦¦¦python
def summary(v):
    return min(v), max(v), sum(v)

smallest, largest, total = summary([4, 9, 2])
¦¦¦

The same unpacking swaps two variables: ¦a, b = b, a¦. It also works with lists (¦a, b = input().split()¦): if the count does not match, you get a ¦ValueError¦.

## Lists of pairs

¦¦¦python
students = [("Ana", 8), ("Bia", 10), ("Caio", 6)]
for name, grade in students:
    print(name, grade)
students.sort()                     # by name (then by grade)
¦¦¦

Tuples compare **field by field**: ¦(1, 9) < (2, 0)¦ is true. That is why a common trick is to sort by **decreasing grade** by storing ¦(-grade, name)¦.

## Limits in this mode

- A tuple has 2 to 4 values, of known types (numbers, strings, bool or lists).
- The index must be written in the code: ¦t[0]¦, ¦t[-1]¦ (not ¦t[i]¦ with a variable).
- Underneath, the tuple becomes a C ¦struct¦ (¦tup_is¦ for (int, str)): see it in the **Generated C** tab.
`,
    ],
  ),
  lesson(
    "py-a-l-dicionarios",
    ["Dicionários e conjuntos", "Dictionaries and sets"],
    [
      r`
Uma lista acha as coisas pela **posição**. Um **dicionário** acha pela **chave**: um texto, um número, uma tupla.

¦¦¦python
idade = {"Ana": 31, "Bia": 25}
idade["Caio"] = 40          # incluir
print(idade["Ana"])         # 31
print("Bia" in idade)       # True
print(idade.get("Zé", 0))   # 0: valor padrão se a chave não existe
print(len(idade))           # 3
¦¦¦

Pedir uma chave que não existe (¦idade["Zé"]¦) dá ¦KeyError¦. Por isso se usa ¦in¦ ou ¦.get(chave, padrão)¦.

## Contar

O uso mais comum: contar quantas vezes cada coisa aparece.

¦¦¦python
contagem = {}
for palavra in texto.split():
    if palavra in contagem:
        contagem[palavra] += 1
    else:
        contagem[palavra] = 1
¦¦¦

## Percorrer

¦¦¦python
for chave in sorted(idade):            # as chaves, em ordem
    print(chave, idade[chave])
for chave, valor in idade.items():     # pares (chave, valor), na ordem em que entraram
    print(chave, valor)
¦¦¦

## Por que é rápido

Achar uma chave **não olha uma por uma**: o dicionário calcula, a partir da chave, em que posição da tabela ela deve estar (uma **tabela de espalhamento**, ¦hash¦). Custa ¦O(1)¦ em média, não ¦O(n)¦ como o ¦in¦ de uma lista. Veja o ¦dict_str_int¦ na aba **C gerado**.

## Conjuntos

Um **conjunto** (¦set¦) guarda itens **sem repetição** e responde "está aqui?" rápido:

¦¦¦python
vistos = set()
vistos.add(3)
vistos.add(3)               # sem efeito
print(3 in vistos, len(vistos))
a = {1, 2, 3}
b = {3, 4}
print(sorted(a | b), sorted(a & b), sorted(a - b))   # união, interseção, diferença
¦¦¦

A **ordem** dos itens de um conjunto não é definida (nem no Python). Por isso aqui você escreve ¦sorted(conjunto)¦ para percorrer ou imprimir.

## Tipos

Um dicionário vazio precisa de anotação quando o tradutor não consegue adivinhar o tipo: ¦d: dict[str, int] = {}¦ e ¦s: set[int] = set()¦. Valores podem ser listas: ¦dict[str, list[int]]¦ (um grafo!).
`,
      r`
A list finds things by **position**. A **dictionary** finds them by **key**: a string, a number, a tuple.

¦¦¦python
age = {"Ana": 31, "Bia": 25}
age["Caio"] = 40            # add
print(age["Ana"])           # 31
print("Bia" in age)         # True
print(age.get("Zed", 0))    # 0: default value if the key does not exist
print(len(age))             # 3
¦¦¦

Asking for a key that does not exist (¦age["Zed"]¦) gives a ¦KeyError¦. That is why you use ¦in¦ or ¦.get(key, default)¦.

## Counting

The most common use: counting how many times each thing appears.

¦¦¦python
count = {}
for word in text.split():
    if word in count:
        count[word] += 1
    else:
        count[word] = 1
¦¦¦

## Walking through it

¦¦¦python
for key in sorted(age):                # the keys, in order
    print(key, age[key])
for key, value in age.items():         # (key, value) pairs, in the order they went in
    print(key, value)
¦¦¦

## Why it is fast

Finding a key does **not look one by one**: the dictionary computes, from the key, which position of the table it should be at (a **hash table**, ¦hash¦). It costs ¦O(1)¦ on average, not ¦O(n)¦ like the ¦in¦ of a list. See ¦dict_str_int¦ in the **Generated C** tab.

## Sets

A **set** (¦set¦) keeps items **without repetition** and answers "is it here?" fast:

¦¦¦python
seen = set()
seen.add(3)
seen.add(3)                 # no effect
print(3 in seen, len(seen))
a = {1, 2, 3}
b = {3, 4}
print(sorted(a | b), sorted(a & b), sorted(a - b))   # union, intersection, difference
¦¦¦

The **order** of a set's items is not defined (not even in Python). So here you write ¦sorted(set)¦ to walk or print it.

## Types

An empty dictionary needs an annotation when the translator cannot guess the type: ¦d: dict[str, int] = {}¦ and ¦s: set[int] = set()¦. Values can be lists: ¦dict[str, list[int]]¦ (a graph!).
`,
    ],
  ),
  prog(
    "py-a-transposta",
    ["Matriz transposta", "Transposed matrix"],
    35,
    [r`Leia ¦r¦ e ¦c¦ (linhas e colunas), depois a matriz de ¦r¦ linhas com ¦c¦ inteiros cada. Mostre a **transposta**: ¦c¦ linhas com ¦r¦ números separados por espaço (a coluna ¦j¦ vira a linha ¦j¦).`, r`Read ¦r¦ and ¦c¦ (rows and columns), then the matrix with ¦r¦ rows of ¦c¦ integers each. Print the **transpose**: ¦c¦ rows of ¦r¦ numbers separated by spaces (column ¦j¦ becomes row ¦j¦).`],
    ["O elemento (j, i) da transposta é o m[i][j] da original.", "Element (j, i) of the transpose is m[i][j] of the original."],
    [r`r, c = map(int, input().split())
m = []
for i in range(r):
    m.append(list(map(int, input().split())))
# mostre a transposta
`, r`r, c = map(int, input().split())
m = []
for i in range(r):
    m.append(list(map(int, input().split())))
# print the transpose
`],
    ["2 3\n1 2 3\n4 5 6\n", "1 1\n7\n", "3 2\n1 2\n3 4\n5 6\n", "1 4\n9 8 7 6\n", "3 3\n1 0 0\n0 1 0\n0 0 1\n"],
  ),
  prog(
    "py-a-mult-matriz",
    ["Multiplicação de matrizes", "Matrix multiplication"],
    45,
    [r`Leia ¦n¦ e depois duas matrizes ¦A¦ e ¦B¦ de ¦n¦×¦n¦ (¦n¦ linhas cada uma). Mostre o produto ¦A·B¦, uma linha por linha da matriz, números separados por espaço.\n\nO elemento ¦(i, j)¦ do produto é a soma de ¦A[i][k] * B[k][j]¦ para todo ¦k¦.`, r`Read ¦n¦ and then two ¦n¦×¦n¦ matrices ¦A¦ and ¦B¦ (¦n¦ rows each). Print the product ¦A·B¦, one line per row, numbers separated by spaces.\n\nElement ¦(i, j)¦ of the product is the sum of ¦A[i][k] * B[k][j]¦ for every ¦k¦.`],
    ["Três laços aninhados: i, j e k, com um acumulador para cada (i, j).", "Three nested loops: i, j and k, with an accumulator for each (i, j)."],
    [r`n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
b = [list(map(int, input().split())) for _ in range(n)]
# mostre o produto
`, r`n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
b = [list(map(int, input().split())) for _ in range(n)]
# print the product
`],
    ["2\n1 2\n3 4\n5 6\n7 8\n", "1\n3\n4\n", "3\n1 0 0\n0 1 0\n0 0 1\n9 8 7\n6 5 4\n3 2 1\n", "2\n0 1\n1 0\n0 1\n1 0\n"],
  ),
  prog(
    "py-a-vida",
    ["Jogo da Vida", "Game of Life"],
    60,
    [r`O **Jogo da Vida** de Conway: numa grade, cada célula está viva (¦#¦) ou morta (¦.¦). A cada geração:\n- uma célula **viva** com 2 ou 3 vizinhas vivas continua viva; com menos ou mais, morre;\n- uma célula **morta** com exatamente 3 vizinhas vivas nasce.\n\nAs vizinhas são as 8 ao redor; fora da grade conta como morta. Leia ¦h w g¦ (altura, largura, gerações) e as ¦h¦ linhas da grade. Mostre a grade depois de ¦g¦ gerações.`, r`Conway's **Game of Life**: on a grid, each cell is alive (¦#¦) or dead (¦.¦). On each generation:\n- a **live** cell with 2 or 3 live neighbors stays alive; with fewer or more, it dies;\n- a **dead** cell with exactly 3 live neighbors is born.\n\nThe neighbors are the 8 around it; outside the grid counts as dead. Read ¦h w g¦ (height, width, generations) and the ¦h¦ rows of the grid. Print the grid after ¦g¦ generations.`],
    ["Calcule a grade nova numa matriz separada; só depois troque a antiga por ela.", "Compute the new grid in a separate matrix; only then replace the old one with it."],
    [r`h, w, g = map(int, input().split())
grade = []
for _ in range(h):
    linha = input()
    grade.append([1 if ch == "#" else 0 for ch in linha])
# simule g gerações e mostre a grade
`, r`h, w, g = map(int, input().split())
grade = []
for _ in range(h):
    linha = input()
    grade.append([1 if ch == "#" else 0 for ch in linha])
# simulate g generations and print the grid
`],
    ["5 5 1\n.....\n..#..\n..#..\n..#..\n.....\n", "5 5 2\n.....\n..#..\n..#..\n..#..\n.....\n", "4 4 1\n....\n.##.\n.##.\n....\n", "5 5 4\n.#...\n..#..\n###..\n.....\n.....\n", "3 3 3\n###\n###\n###\n"],
    { ms: 10000 },
  ),
  prog(
    "py-a-extremos",
    ["Menor, maior e soma", "Smallest, largest and sum"],
    30,
    [r`Escreva a função ¦resumo(v)¦ que recebe uma lista de inteiros e **devolve três valores**: o menor, o maior e a soma. O programa lê ¦n¦, depois os ¦n¦ inteiros, chama a função, **desempacota** o resultado e mostra os três separados por espaço.`, r`Write the function ¦resumo(v)¦ that takes a list of integers and **returns three values**: the smallest, the largest and the sum. The program reads ¦n¦, then the ¦n¦ integers, calls the function, **unpacks** the result and prints the three separated by spaces.`],
    ["return menor, maior, soma e, ao chamar: a, b, c = resumo(v).", "return smallest, largest, total and, when calling: a, b, c = resumo(v)."],
    [r`def resumo(v):
    return 0, 0, 0


n = int(input())
v = list(map(int, input().split()))
`, r`def resumo(v):
    return 0, 0, 0


n = int(input())
v = list(map(int, input().split()))
`],
    ["4\n4 9 2 7\n", "1\n5\n", "5\n-3 -1 -7 -2 -9\n", "3\n10 10 10\n"],
  ),
  prog(
    "py-a-pares",
    ["Ranking com pares", "Ranking with pairs"],
    40,
    [r`Leia ¦n¦ e depois ¦n¦ linhas ¦nome nota¦ (a nota é inteira). Mostre o ranking: **maior nota primeiro**; em caso de empate, por **nome em ordem alfabética**. Uma linha por pessoa: ¦nome nota¦.\n\nDica: guarde tuplas ¦(-nota, nome)¦ e use ¦.sort()¦.`, r`Read ¦n¦ and then ¦n¦ lines ¦name grade¦ (the grade is an integer). Print the ranking: **highest grade first**; on a tie, by **name in alphabetical order**. One line per person: ¦name grade¦.\n\nHint: store tuples ¦(-grade, name)¦ and use ¦.sort()¦.`],
    ["pares.append((-int(nota), nome)); depois pares.sort().", "pairs.append((-int(grade), name)); then pairs.sort()."],
    [r`n = int(input())
pares: list[tuple[int, str]] = []
for _ in range(n):
    nome, nota = input().split()
# ordene e mostre o ranking
`, r`n = int(input())
pares: list[tuple[int, str]] = []
for _ in range(n):
    nome, nota = input().split()
# sort and print the ranking
`],
    ["3\nAna 8\nBia 10\nCaio 6\n", "4\nZe 5\nAna 5\nBia 9\nCaio 9\n", "1\nSolo 7\n", "5\nE 1\nD 2\nC 3\nB 4\nA 5\n"],
  ),
  prog(
    "py-a-contar-palavras",
    ["Contar palavras", "Count words"],
    40,
    [r`Leia uma linha de texto. Conte quantas vezes cada palavra aparece (ignore maiúsculas e minúsculas). Mostre uma linha por palavra distinta, em **ordem alfabética**, no formato ¦palavra: quantidade¦.`, r`Read a line of text. Count how many times each word appears (ignore upper and lower case). Print one line per distinct word, in **alphabetical order**, as ¦word: count¦.`],
    ["Um dicionário palavra -> contagem; percorra sorted(contagem).", "A dictionary word -> count; walk through sorted(count)."],
    [r`texto = input().lower().split()
contagem: dict[str, int] = {}
`, r`texto = input().lower().split()
contagem: dict[str, int] = {}
`],
    ["o rato roeu a roupa do rei de roma o rato\n", "A a A b B\n", "unico\n", "x y z x y x\n"],
  ),
  prog(
    "py-a-anagramas",
    ["Grupos de anagramas", "Anagram groups"],
    45,
    [r`Duas palavras são **anagramas** se têm as mesmas letras (¦listen¦ e ¦silent¦). Leia ¦n¦ e uma linha com ¦n¦ palavras. Agrupe os anagramas e mostre um grupo por linha (palavras na ordem da entrada, separadas por espaço). Mostre os grupos em ordem alfabética da **chave** do grupo (as letras da palavra, ordenadas).\n\nDica: a chave ¦"".join(sorted(palavra))¦ é igual para anagramas. Anote o dicionário: ¦grupos: dict[str, list[str]] = {}¦.`, r`Two words are **anagrams** if they have the same letters (¦listen¦ and ¦silent¦). Read ¦n¦ and a line with ¦n¦ words. Group the anagrams and print one group per line (words in input order, separated by spaces). Print the groups in alphabetical order of the group's **key** (the word's letters, sorted).\n\nHint: the key ¦"".join(sorted(word))¦ is the same for anagrams. Annotate the dictionary: ¦grupos: dict[str, list[str]] = {}¦.`],
    ["Chave = letras ordenadas; grupos[chave].append(palavra).", "Key = sorted letters; grupos[key].append(word)."],
    [r`n = int(input())
palavras = input().split()
grupos: dict[str, list[str]] = {}
`, r`n = int(input())
palavras = input().split()
grupos: dict[str, list[str]] = {}
`],
    ["6\nlisten silent enlist google gogole cat\n", "3\nabc def ghi\n", "4\nrat tar art car\n", "1\nsolo\n"],
  ),
  prog(
    "py-a-soma-dois",
    ["Soma de dois", "Two sum"],
    50,
    [r`Leia ¦n¦, depois ¦n¦ inteiros (na mesma linha) e um ¦alvo¦. Ache duas posições ¦i < j¦ com ¦v[i] + v[j] == alvo¦ e mostre ¦i j¦. Percorra a lista **uma vez só**, guardando num dicionário os valores já vistos (valor → posição). Mostre a solução com o **menor j**; se não houver, ¦nenhum¦.`, r`Read ¦n¦, then ¦n¦ integers (on the same line) and a ¦target¦. Find two positions ¦i < j¦ with ¦v[i] + v[j] == target¦ and print ¦i j¦. Walk through the list **only once**, keeping the values already seen in a dictionary (value → position). Print the solution with the **smallest j**; if there is none, ¦nenhum¦.`],
    ["Para cada v[j], veja se alvo - v[j] já está no dicionário.", "For each v[j], check whether target - v[j] is already in the dictionary."],
    [r`n = int(input())
v = list(map(int, input().split()))
alvo = int(input())
visto: dict[int, int] = {}
`, r`n = int(input())
v = list(map(int, input().split()))
alvo = int(input())
visto: dict[int, int] = {}
`],
    ["4\n2 7 11 15\n9\n", "3\n3 2 4\n6\n", "2\n1 1\n3\n", "5\n5 75 25 1 3\n100\n", "1\n4\n8\n"],
  ),
  lab(
    "py-a-lab-duplicados",
    ["Laboratório: achar repetidos", "Lab: finding duplicates"],
    50,
    {
      brief: [r`O programa recebe ¦n¦ e monta a lista ¦0..n-1¦ (sem repetidos). Ele procura repetidos comparando **cada par** de itens (dois laços), e conta em ¦ops¦ as comparações: ¦O(n²)¦.\n\nReescreva usando um **conjunto** (¦set¦): para cada item, faça ¦ops += 1¦, veja se ele já está no conjunto e inclua-o. Meça: o custo passa a ser ¦O(n)¦.`, r`The program receives ¦n¦ and builds the list ¦0..n-1¦ (no duplicates). It looks for duplicates by comparing **every pair** of items (two loops), and counts the comparisons in ¦ops¦: ¦O(n²)¦.\n\nRewrite it using a **set** (¦set¦): for each item, do ¦ops += 1¦, check whether it is already in the set and add it. Measure: the cost becomes ¦O(n)¦.`],
      hint: ["visto = set(); para cada x: ops += 1; if x in visto: ...; visto.add(x).", "seen = set(); for each x: ops += 1; if x in seen: ...; seen.add(x)."],
      starter: [r`n = int(input())
v = list(range(n))
ops = 0
repetido = False
for i in range(n):
    for j in range(i + 1, n):
        ops += 1
        if v[i] == v[j]:
            repetido = True
print(ops)
`, r`n = int(input())
v = list(range(n))
ops = 0
repetido = False
for i in range(n):
    for j in range(i + 1, n):
        ops += 1
        if v[i] == v[j]:
            repetido = True
print(ops)
`],
      ns: [100, 200, 400, 800, 1600],
      answer: "O(n)",
    },
  ),
  quiz("py-a-q-estruturas", ["Quiz: matrizes, tuplas e dicionários", "Quiz: matrices, tuples and dictionaries"], [
    choice(["O que muda em ¦m[0][0] = 7¦ quando ¦m = [[0] * 2] * 2¦?", "What changes in ¦m[0][0] = 7¦ when ¦m = [[0] * 2] * 2¦?"], [["As duas linhas (são a mesma lista)", "Both rows (they are the same list)"], ["Só a primeira linha", "Only the first row"], ["Nada", "Nothing"], ["Dá erro", "It is an error"]], 0, ["O ¦* 2¦ repete a referência para a mesma linha. Use a compreensão de lista.", "The ¦* 2¦ repeats the reference to the same row. Use the list comprehension."]),
    choice(["Como se escreve a transposta ¦t[j][i] = m[i][j]¦ no laço?", "How is the transpose ¦t[j][i] = m[i][j]¦ written in a loop?"], [["As colunas viram linhas: o i e o j trocam de lugar", "Columns become rows: i and j swap places"], ["Inverte a ordem das linhas", "It reverses the order of the rows"], ["Soma as linhas", "It adds the rows"], ["Ordena cada linha", "It sorts each row"]], 0, ["O elemento da linha i, coluna j vai para a linha j, coluna i.", "The element at row i, column j goes to row j, column i."]),
    choice(["Qual é o resultado de ¦(1, 9) < (2, 0)¦?", "What is the result of ¦(1, 9) < (2, 0)¦?"], [["True: compara o primeiro campo e já decide", "True: it compares the first field and decides right away"], ["False", "False"], ["Erro: tuplas não se comparam", "Error: tuples cannot be compared"], ["Depende do segundo campo", "It depends on the second field"]], 0, ["Tuplas se comparam campo a campo, como as palavras no dicionário.", "Tuples compare field by field, like words in a dictionary."]),
    choice([r`O que acontece com ¦d["x"]¦ se a chave ¦"x"¦ não está no dicionário?`, r`What happens with ¦d["x"]¦ if the key ¦"x"¦ is not in the dictionary?`], [["KeyError", "KeyError"], ["Devolve 0", "It returns 0"], ["Devolve None", "It returns None"], ["Cria a chave", "It creates the key"]], 0, ["Para não dar erro, teste com ¦in¦ ou use ¦.get(chave, padrão)¦.", "To avoid the error, test with ¦in¦ or use ¦.get(key, default)¦."]),
    choice(["Quanto custa, em média, achar uma chave num dicionário?", "How much does it cost, on average, to find a key in a dictionary?"], ["O(1)", "O(n)", "O(log n)", "O(n²)"], 0, ["A tabela de espalhamento calcula a posição a partir da chave.", "The hash table computes the position from the key."]),
    choice(["Por que o código escreve ¦sorted(conjunto)¦ para imprimir um conjunto?", "Why does the code write ¦sorted(set)¦ to print a set?"], [["A ordem dos itens de um conjunto não é definida", "The order of a set's items is not defined"], ["Porque o conjunto não pode ser impresso de outro jeito", "Because a set cannot be printed any other way"], ["Para remover os repetidos", "To remove the duplicates"], ["Para deixar mais rápido", "To make it faster"]], 0, ["Se a ordem importa, ordene (ou use uma lista).", "If order matters, sort it (or use a list)."]),
  ]),
]);
