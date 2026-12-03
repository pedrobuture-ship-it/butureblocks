import { choice, lab, lesson, mod, num, order, prog, quiz, r } from "../h";

export const busca = mod("py-a-busca", ["Busca e ordenação", "Search and sorting"], [
  lesson(
    "py-a-l-busca",
    ["Busca linear e binária", "Linear and binary search"],
    [
      r`
## Busca linear

Olhar um por um até achar. Funciona em qualquer lista, mas no pior caso olha **todos** os ¦n¦ elementos: custa ¦O(n)¦.

¦¦¦python
def buscar(v, alvo):
    for i in range(len(v)):
        if v[i] == alvo:
            return i
    return -1
¦¦¦

## Busca binária

Se a lista está **ordenada**, dá para descartar metade a cada passo: olhe o meio; se o alvo é maior, a resposta está na metade direita; se é menor, na esquerda.

¦¦¦python
def busca_binaria(v, alvo):
    ini = 0
    fim = len(v) - 1
    while ini <= fim:
        meio = (ini + fim) // 2
        if v[meio] == alvo:
            return meio
        elif v[meio] < alvo:
            ini = meio + 1
        else:
            fim = meio - 1
    return -1
¦¦¦

Cada passo corta a lista pela metade, então em uma lista de **um milhão** de itens bastam cerca de **20** passos: custa ¦O(log n)¦. Veja isso medindo, no laboratório deste módulo.

## O preço

A busca binária exige a lista ordenada. Se você vai buscar muitas vezes, vale a pena ordenar uma vez.
`,
      r`
## Linear search

Look one by one until you find it. It works on any list, but in the worst case it looks at **all** ¦n¦ elements: it costs ¦O(n)¦.

¦¦¦python
def search(v, target):
    for i in range(len(v)):
        if v[i] == target:
            return i
    return -1
¦¦¦

## Binary search

If the list is **sorted**, you can discard half at each step: look at the middle; if the target is larger, the answer is in the right half; if smaller, in the left.

¦¦¦python
def binary_search(v, target):
    lo = 0
    hi = len(v) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if v[mid] == target:
            return mid
        elif v[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
¦¦¦

Each step cuts the list in half, so in a list of **a million** items about **20** steps are enough: it costs ¦O(log n)¦. See it by measuring, in this module's lab.

## The price

Binary search requires a sorted list. If you will search many times, it is worth sorting once.
`,
    ],
  ),
  lesson(
    "py-a-l-ordenacao",
    ["Ordenação", "Sorting"],
    [
      r`
Ordenar é pôr os elementos em ordem. O Python já tem ¦sorted()¦ e ¦.sort()¦, mas entender **como** se ordena é a base de algoritmos. Três métodos simples:

## Bolha (bubble sort)

Compara vizinhos e troca os que estão fora de ordem. Depois de cada volta, o maior "sobe" para o fim.

¦¦¦python
for i in range(n):
    for j in range(n - i - 1):
        if v[j] > v[j + 1]:
            v[j], v[j + 1] = v[j + 1], v[j]
¦¦¦

## Seleção

A cada volta, ache o **menor** do que sobrou e leve para a frente.

## Inserção

Como ordenar cartas na mão: pegue a próxima e **insira** na posição certa entre as já ordenadas, deslocando as maiores.

Os três fazem cerca de ¦n²¦ passos: ¦O(n²)¦. Para listas grandes isso é lento.

## Merge sort: dividir e conquistar

1. Divida a lista ao meio.
2. Ordene cada metade (recursão!).
3. **Intercale** as duas metades já ordenadas em uma lista só.

São ¦log n¦ níveis de divisão e cada nível custa ¦n¦ para intercalar: ¦O(n log n)¦. Mil vezes mais rápido que ¦n²¦ para um milhão de itens. O ¦sorted()¦ do Python usa uma ideia parecida.
`,
      r`
Sorting means putting the elements in order. Python already has ¦sorted()¦ and ¦.sort()¦, but understanding **how** sorting works is the base of algorithms. Three simple methods:

## Bubble sort

Compares neighbors and swaps the ones out of order. After each pass, the largest "bubbles up" to the end.

¦¦¦python
for i in range(n):
    for j in range(n - i - 1):
        if v[j] > v[j + 1]:
            v[j], v[j + 1] = v[j + 1], v[j]
¦¦¦

## Selection sort

At each pass, find the **smallest** of what is left and bring it to the front.

## Insertion sort

Like sorting cards in your hand: take the next one and **insert** it at the right place among the already sorted ones, shifting the larger ones.

All three take about ¦n²¦ steps: ¦O(n²)¦. For big lists that is slow.

## Merge sort: divide and conquer

1. Split the list in half.
2. Sort each half (recursion!).
3. **Merge** the two sorted halves into one list.

There are ¦log n¦ levels of splitting and each level costs ¦n¦ to merge: ¦O(n log n)¦. A thousand times faster than ¦n²¦ for a million items. Python's ¦sorted()¦ uses a similar idea.
`,
    ],
  ),
  prog(
    "py-a-busca-bin",
    ["Busca binária", "Binary search"],
    35,
    [r`Leia ¦n¦, depois ¦n¦ inteiros **em ordem crescente** (na mesma linha, separados por espaço) e, na linha seguinte, um ¦alvo¦.\n\nFaça a **busca binária** e mostre a posição do alvo (começando em 0) e quantas comparações de ¦v[meio]¦ foram feitas, no formato ¦pos=3 passos=2¦. Se não achar, ¦pos=-1¦.\n\nConte **uma** comparação por passo (o teste ¦v[meio] == alvo¦ e o ¦<¦ contam como um passo só).`, r`Read ¦n¦, then ¦n¦ integers **in increasing order** (on the same line, separated by spaces) and, on the next line, a ¦target¦.\n\nDo a **binary search** and print the target's position (starting at 0) and how many ¦v[mid]¦ comparisons were made, as ¦pos=3 passos=2¦. If it is not found, ¦pos=-1¦.\n\nCount **one** comparison per step (the test ¦v[mid] == target¦ and the ¦<¦ count as a single step).`],
    ["Some 1 a passos a cada volta do while.", "Add 1 to steps on each turn of the while."],
    [r`n = int(input())
v = list(map(int, input().split()))
alvo = int(input())
`, r`n = int(input())
v = list(map(int, input().split()))
target = int(input())
`],
    ["7\n1 3 5 7 9 11 13\n7\n", "7\n1 3 5 7 9 11 13\n1\n", "7\n1 3 5 7 9 11 13\n13\n", "5\n2 4 6 8 10\n5\n", "1\n42\n42\n", "8\n1 2 3 4 5 6 7 8\n9\n"],
  ),
  prog(
    "py-a-bolha",
    ["Ordenação bolha", "Bubble sort"],
    35,
    [r`Leia ¦n¦ e depois ¦n¦ inteiros (na mesma linha). Ordene com o **método da bolha** (sem usar ¦sorted¦ nem ¦.sort()¦). Mostre a lista ordenada e, na linha seguinte, **quantas trocas** foram feitas.\n\nSaída: ¦1 2 3 4¦ e depois ¦trocas=5¦`, r`Read ¦n¦ and then ¦n¦ integers (on the same line). Sort with **bubble sort** (without using ¦sorted¦ or ¦.sort()¦). Print the sorted list and, on the next line, **how many swaps** were made.\n\nOutput: ¦1 2 3 4¦ and then ¦trocas=5¦`],
    ["Some 1 em trocas dentro do if que troca v[j] e v[j+1].", "Add 1 to swaps inside the if that swaps v[j] and v[j+1]."],
    [r`n = int(input())
v = list(map(int, input().split()))
trocas = 0
`, r`n = int(input())
v = list(map(int, input().split()))
trocas = 0
`],
    ["4\n4 3 2 1\n", "5\n1 2 3 4 5\n", "6\n5 1 4 2 8 0\n", "1\n9\n", "7\n3 3 1 3 2 2 1\n"],
  ),
  prog(
    "py-a-insercao",
    ["Ordenação por inserção", "Insertion sort"],
    40,
    [r`Leia ¦n¦ e depois ¦n¦ inteiros (na mesma linha). Ordene por **inserção** (sem ¦sorted¦ nem ¦.sort()¦). Mostre a lista ordenada e, na linha seguinte, **quantos deslocamentos** (quantas vezes um elemento maior andou uma posição para a direita).\n\nSaída: ¦1 2 3 4¦ e depois ¦deslocamentos=6¦`, r`Read ¦n¦ and then ¦n¦ integers (on the same line). Sort by **insertion** (without ¦sorted¦ or ¦.sort()¦). Print the sorted list and, on the next line, **how many shifts** (how many times a larger element moved one place to the right).\n\nOutput: ¦1 2 3 4¦ and then ¦deslocamentos=6¦`],
    ["Para cada i, guarde chave = v[i] e ande para trás enquanto v[j] > chave.", "For each i, keep key = v[i] and walk backwards while v[j] > key."],
    [r`n = int(input())
v = list(map(int, input().split()))
desloc = 0
`, r`n = int(input())
v = list(map(int, input().split()))
desloc = 0
`],
    ["4\n4 3 2 1\n", "5\n1 2 3 4 5\n", "6\n5 1 4 2 8 0\n", "3\n2 2 1\n"],
  ),
  prog(
    "py-a-merge",
    ["Merge sort", "Merge sort"],
    50,
    [r`Leia ¦n¦ e depois ¦n¦ inteiros (na mesma linha). Ordene com **merge sort** (recursão: divida, ordene as metades, intercale) e mostre a lista ordenada, separada por espaços.\n\nO programa já chama ¦merge_sort¦; escreva a função, que **devolve** uma lista nova ordenada.`, r`Read ¦n¦ and then ¦n¦ integers (on the same line). Sort with **merge sort** (recursion: split, sort the halves, merge) and print the sorted list, separated by spaces.\n\nThe program already calls ¦merge_sort¦; write the function, which **returns** a new sorted list.`],
    ["Caso base: lista com 0 ou 1 elemento. Intercale com dois índices i e j.", "Base case: a list with 0 or 1 element. Merge with two indexes i and j."],
    [r`def merge_sort(v: list[int]) -> list[int]:
    return v


n = int(input())
v = list(map(int, input().split()))
print(" ".join(str(x) for x in merge_sort(v)))
`, r`def merge_sort(v: list[int]) -> list[int]:
    return v


n = int(input())
v = list(map(int, input().split()))
print(" ".join(str(x) for x in merge_sort(v)))
`],
    ["6\n5 2 9 1 5 6\n", "1\n3\n", "8\n8 7 6 5 4 3 2 1\n", "5\n1 1 1 1 1\n", "7\n10 -3 7 0 -3 8 2\n"],
  ),
  lab(
    "py-a-lab-bolha",
    ["Laboratório: o custo da bolha", "Lab: the cost of bubble sort"],
    40,
    {
      brief: [r`O programa ordena com bolha uma lista de ¦n¦ elementos em ordem inversa (o pior caso). **Conte as comparações** em ¦ops¦ (some 1 a cada ¦if v[j] > v[j + 1]¦), rode e descubra a complexidade pelas medições.`, r`The program sorts with bubble sort a list of ¦n¦ elements in reverse order (the worst case). **Count the comparisons** in ¦ops¦ (add 1 at each ¦if v[j] > v[j + 1]¦), run it and find the complexity from the measurements.`],
      hint: ["Ponha ops += 1 logo antes do if. Dobrando n, as operações quadruplicam?", "Put ops += 1 right before the if. When n doubles, do the operations quadruple?"],
      starter: [r`n = int(input())
v = [n - i for i in range(n)]
ops = 0
for i in range(n):
    for j in range(n - i - 1):
        # conte a comparação aqui
        if v[j] > v[j + 1]:
            v[j], v[j + 1] = v[j + 1], v[j]
print(ops)
`, r`n = int(input())
v = [n - i for i in range(n)]
ops = 0
for i in range(n):
    for j in range(n - i - 1):
        # count the comparison here
        if v[j] > v[j + 1]:
            v[j], v[j + 1] = v[j + 1], v[j]
print(ops)
`],
      ns: [50, 100, 200, 400, 800],
      answer: "O(n²)",
    },
  ),
  lab(
    "py-a-lab-binaria",
    ["Laboratório: o custo da busca binária", "Lab: the cost of binary search"],
    40,
    {
      brief: [r`O programa faz uma busca binária pelo **último** elemento de uma lista ordenada de ¦n¦ itens (o pior caso). **Conte os passos** em ¦ops¦ (some 1 a cada volta do ¦while¦) e descubra a complexidade pelas medições.`, r`The program does a binary search for the **last** element of a sorted list of ¦n¦ items (the worst case). **Count the steps** in ¦ops¦ (add 1 on each turn of the ¦while¦) and find the complexity from the measurements.`],
      hint: ["ops += 1 dentro do while. Multiplicar n por 4 soma uma quantidade fixa de passos.", "ops += 1 inside the while. Multiplying n by 4 adds a fixed number of steps."],
      starter: [r`n = int(input())
v = list(range(n))
alvo = n - 1
ini = 0
fim = n - 1
ops = 0
while ini <= fim:
    # conte o passo aqui
    meio = (ini + fim) // 2
    if v[meio] == alvo:
        break
    elif v[meio] < alvo:
        ini = meio + 1
    else:
        fim = meio - 1
print(ops)
`, r`n = int(input())
v = list(range(n))
target = n - 1
lo = 0
hi = n - 1
ops = 0
while lo <= hi:
    # count the step here
    mid = (lo + hi) // 2
    if v[mid] == target:
        break
    elif v[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
print(ops)
`],
      ns: [16, 64, 256, 1024, 4096, 16384, 65536],
      answer: "O(log n)",
    },
  ),
  quiz("py-a-q-busca", ["Quiz: busca e ordenação", "Quiz: search and sorting"], [
    choice(["A busca binária exige que a lista esteja:", "Binary search requires the list to be:"], [["Ordenada", "Sorted"], ["Vazia", "Empty"], ["Só de números pares", "Only even numbers"], ["Sem repetidos", "Without repeats"]], 0, ["Sem ordem, descartar metade não faz sentido.", "Without order, discarding half makes no sense."]),
    num(["Em uma lista de 1024 itens, no máximo quantos passos a busca binária faz (aproximadamente, ¦log₂ 1024¦)?", "In a list of 1024 items, at most how many steps does binary search take (roughly ¦log₂ 1024¦)?"], 10, ["1024 = 2¹⁰: dá para dividir pela metade 10 vezes.", "1024 = 2¹⁰: you can halve 10 times."]),
    choice(["Qual a complexidade do merge sort?", "What is the complexity of merge sort?"], ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], 0, ["¦log n¦ níveis, cada um custando ¦n¦ para intercalar.", "¦log n¦ levels, each costing ¦n¦ to merge."]),
    choice(["Qual destes ordena mais devagar numa lista grande?", "Which of these sorts slowest on a big list?"], [["Bolha", "Bubble sort"], ["Merge sort", "Merge sort"], ["sorted() do Python", "Python's sorted()"], ["Todos iguais", "All the same"]], 0, ["A bolha custa ¦O(n²)¦.", "Bubble sort costs ¦O(n²)¦."]),
    order(["Ponha em ordem os passos do merge sort:", "Put the merge sort steps in order:"], [["Dividir a lista ao meio", "Split the list in half"], ["Ordenar cada metade (recursão)", "Sort each half (recursion)"], ["Intercalar as duas metades ordenadas", "Merge the two sorted halves"]], ["Dividir, conquistar (ordenar as partes) e combinar.", "Divide, conquer (sort the parts) and combine."]),
  ]),
]);
