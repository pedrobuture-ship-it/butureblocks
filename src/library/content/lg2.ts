import { choice, mod, num, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 5: portas lógicas ───────── */
export const lg5 = mod("bk-lg-c5", ["5. Portas lógicas e circuitos", "5. Logic gates and circuits"], [
  page(
    "bk-lg-5-portas",
    ["Da lógica ao transistor", "From logic to the transistor"],
    [
      r`
Dentro do computador não há "uns e zeros" escritos: há **tensão elétrica**. Uma tensão alta representa **1** (verdadeiro), uma baixa representa **0** (falso). E um **transistor**, um interruptor minúsculo controlado por eletricidade, é a peça que permite fazer **contas lógicas com corrente**.

Combinando poucos transistores, constroem-se as **portas lógicas** (*logic gates*): pequenos circuitos que realizam um conectivo.

| Porta | Símbolo lógico | Saída é 1 quando… |
|---|---|---|
| **NOT** (inversor) | ¬a | a entrada é 0 |
| **AND** | a ∧ b | **as duas** entradas são 1 |
| **OR** | a ∨ b | **pelo menos uma** é 1 |
| **XOR** | a ⊕ b | as entradas são **diferentes** |
| **NAND** | ¬(a ∧ b) | **não** são as duas 1 |
| **NOR** | ¬(a ∨ b) | **nenhuma** é 1 |

Um **circuito combinacional** é uma rede de portas em que a saída depende **só das entradas de agora**. Montar um circuito é desenhar uma fórmula: a fórmula ¦(a ∧ b) ∨ ¬c¦ vira duas portas e um inversor, ligados com fios.

## O NAND é "universal"

Um fato elegante: com **apenas portas NAND** dá para construir **qualquer outra porta** (e portanto qualquer circuito).

- **NOT a** = NAND(a, a)
- **a AND b** = NOT(NAND(a, b)) = NAND(NAND(a, b), NAND(a, b))
- **a OR b** = NAND(NOT a, NOT b)

Por isso uma fábrica de chips pode produzir **bilhões de NANDs iguais** e arrumar as ligações depois. É também o motivo de o NAND ser a base das memórias flash dos pen-drives e SSDs. (O **NOR** também é universal.)

## O que dá para fazer com portas

Tudo: **somar**, comparar, escolher entre valores, guardar um bit na memória, decodificar uma instrução. Os capítulos de Assembly e de Sistemas Operacionais mostraram o que o processador **faz**; aqui você vê do que ele é **feito**: uma montanha de portas lógicas, cada uma resolvendo um pedacinho de uma tabela-verdade.
`,
      r`
Inside the computer there are no written "ones and zeros": there is **electric voltage**. A high voltage represents **1** (true), a low one represents **0** (false). And a **transistor**, a tiny switch controlled by electricity, is the piece that allows **logic calculations with current**.

Combining a few transistors, **logic gates** are built: small circuits that perform a connective.

| Gate | Logical symbol | Output is 1 when… |
|---|---|---|
| **NOT** (inverter) | ¬a | the input is 0 |
| **AND** | a ∧ b | **both** inputs are 1 |
| **OR** | a ∨ b | **at least one** is 1 |
| **XOR** | a ⊕ b | the inputs are **different** |
| **NAND** | ¬(a ∧ b) | they are **not** both 1 |
| **NOR** | ¬(a ∨ b) | **neither** is 1 |

A **combinational circuit** is a network of gates in which the output depends **only on the current inputs**. Building a circuit is drawing a formula: the formula ¦(a ∧ b) ∨ ¬c¦ becomes two gates and an inverter, connected by wires.

## NAND is "universal"

An elegant fact: with **NAND gates alone** you can build **every other gate** (and therefore any circuit).

- **NOT a** = NAND(a, a)
- **a AND b** = NOT(NAND(a, b)) = NAND(NAND(a, b), NAND(a, b))
- **a OR b** = NAND(NOT a, NOT b)

So a chip factory can produce **billions of identical NANDs** and arrange the connections later. It is also why NAND is the basis of the flash memory in USB sticks and SSDs. (**NOR** is universal too.)

## What gates can do

Everything: **add**, compare, choose between values, store a bit in memory, decode an instruction. The Assembly and Operating Systems chapters showed what the processor **does**; here you see what it is **made of**: a mountain of logic gates, each solving a little piece of a truth table.
`,
    ],
    [
      ["lg-transistor", ["Transistor", "Transistor"], ["O interruptor minúsculo controlado por eletricidade com que se fazem as portas lógicas.", "The tiny switch controlled by electricity from which logic gates are made."]],
      ["lg-porta", ["Porta lógica", "Logic gate"], ["Um pequeno circuito que realiza um conectivo: NOT, AND, OR, XOR, NAND, NOR.", "A small circuit that performs a connective: NOT, AND, OR, XOR, NAND, NOR."]],
      ["lg-nand", ["NAND universal", "Universal NAND"], ["Com apenas portas NAND dá para construir qualquer outra porta e qualquer circuito.", "With NAND gates alone you can build any other gate and any circuit."]],
      ["lg-combinacional", ["Circuito combinacional", "Combinational circuit"], ["Rede de portas em que a saída depende só das entradas de agora, sem memória.", "A network of gates where the output depends only on the current inputs, with no memory."]],
    ],
  ),
  page(
    "bk-lg-5-somador",
    ["O somador: como o computador soma", "The adder: how a computer adds"],
    [
      r`
Como um punhado de portas lógicas **soma**? Do mesmo jeito que você soma no papel, **coluna por coluna, com "vai um"**. Só que, em binário, cada coluna só tem 0 e 1.

## Soma de um bit

Somar dois bits ¦a + b¦ dá dois resultados: o bit da **soma** e o "**vai um**" (*carry*):

| a | b | **soma** | **vai um** |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | **1** (pois 1 + 1 = 10 em binário) |

Olhe a coluna da soma: é exatamente a de um **XOR**. E a do vai-um é a de um **AND**. Então um circuito de **uma porta XOR e uma AND** soma dois bits: o **meio-somador** (*half adder*).

## O somador completo

Quando você soma uma coluna no meio da conta, ainda entra o "vai um" **da coluna anterior**. São **três** bits a somar (¦a¦, ¦b¦ e o ¦vem-um¦), formando o **somador completo** (*full adder*):

¦¦¦text
soma  = a XOR b XOR vem_um
vai_um = (a AND b) OR (vem_um AND (a XOR b))
¦¦¦

Ligando o "vai um" de um somador à entrada do próximo, **em fila**, soma-se um número de qualquer largura. É o **somador em cascata** (*ripple-carry*): 64 somadores completos somam dois números de 64 bits. Os processadores modernos usam truques para adivinhar os vai-uns **antes** (somador *carry-lookahead*), para não esperar a fila.

## Do somador à CPU

A **ALU** (*Arithmetic Logic Unit*), o coração do processador, é uma coleção de circuitos assim: somar, subtrair (somar o oposto, em complemento de dois), E, OU, XOR, comparar. A instrução ¦add rax, rbx¦ do Assembly ativa o somador; o ¦CF¦ (*carry flag*) que você viu é **o "vai um" da última coluna**, guardado para a próxima soma; e o **overflow** é quando o resultado não cabe nos bits disponíveis.

E uma **memória de um bit** (um *latch*) também sai de portas, com um truque novo: ligar a **saída** de volta à **entrada**, para o circuito "lembrar". Daí vêm os registradores e a RAM.
`,
      r`
How does a handful of logic gates **add**? The same way you add on paper, **column by column, with a "carry"**. Only that, in binary, each column has only 0 and 1.

## Adding one bit

Adding two bits ¦a + b¦ gives two results: the **sum** bit and the "**carry**":

| a | b | **sum** | **carry** |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | **1** (since 1 + 1 = 10 in binary) |

Look at the sum column: it is exactly that of an **XOR**. And the carry column is that of an **AND**. So a circuit with **one XOR gate and one AND** adds two bits: the **half adder**.

## The full adder

When you add a column in the middle of the calculation, the "carry" **from the previous column** also comes in. That is **three** bits to add (¦a¦, ¦b¦ and the ¦carry-in¦), forming the **full adder**:

¦¦¦text
sum   = a XOR b XOR carry_in
carry = (a AND b) OR (carry_in AND (a XOR b))
¦¦¦

Chaining one adder's "carry" to the next one's input, **in a row**, adds numbers of any width. This is the **ripple-carry adder**: 64 full adders add two 64-bit numbers. Modern processors use tricks to guess the carries **ahead of time** (*carry-lookahead* adder), so as not to wait in line.

## From the adder to the CPU

The **ALU** (*Arithmetic Logic Unit*), the processor's heart, is a collection of circuits like these: add, subtract (add the opposite, in two's complement), AND, OR, XOR, compare. The Assembly instruction ¦add rax, rbx¦ activates the adder; the ¦CF¦ (*carry flag*) you saw is **the last column's "carry"**, kept for the next addition; and **overflow** is when the result does not fit in the available bits.

And a **one-bit memory** (a *latch*) also comes from gates, with a new trick: connecting the **output** back to the **input**, so the circuit "remembers". From there come registers and RAM.
`,
    ],
    [
      ["lg-meiosomador", ["Meio-somador", "Half adder"], ["Soma dois bits com um XOR (a soma) e um AND (o vai-um).", "Adds two bits with an XOR (the sum) and an AND (the carry)."]],
      ["lg-fulladder", ["Somador completo", "Full adder"], ["Soma três bits (a, b e o vem-um da coluna anterior); em fila, soma números de qualquer largura.", "Adds three bits (a, b and the carry-in from the previous column); in a row, it adds numbers of any width."]],
      ["lg-alu", ["ALU", "ALU"], ["A parte do processador que faz a aritmética e a lógica, feita de circuitos como o somador.", "The part of the processor that does arithmetic and logic, built from circuits like the adder."]],
      ["lg-carry", ["Carry e overflow", "Carry and overflow"], ["O vai-um que sai da última coluna (a flag CF) e o resultado que não cabe nos bits disponíveis.", "The carry coming out of the last column (the CF flag) and the result that does not fit the available bits."]],
    ],
  ),
  quiz("bk-lg-5-quiz", ["Quiz: portas lógicas e circuitos", "Quiz: logic gates and circuits"], [
    choice(["Quando a saída de uma porta NAND é 0?", "When is a NAND gate's output 0?"], [["Quando as duas entradas são 1", "When both inputs are 1"], ["Quando uma entrada é 0", "When one input is 0"], ["Nunca", "Never"], ["Sempre", "Always"]], 0, ["NAND = NOT(AND).", "NAND = NOT(AND)."]),
    choice(["Por que o NAND é chamado de \"universal\"?", "Why is NAND called \"universal\"?"], [["Dá para construir qualquer outra porta só com NANDs", "Any other gate can be built with NANDs alone"], ["Porque é a mais rápida", "Because it is the fastest"], ["Porque existe em todo país", "Because it exists in every country"], ["Porque custa menos", "Because it costs less"]], 0, ["NOT, AND e OR saem dele.", "NOT, AND and OR come from it."]),
    choice(["Qual porta dá o bit de SOMA de dois bits?", "Which gate gives the SUM bit of two bits?"], ["AND", "OR", "XOR", "NAND"], 2, ["0+0=0, 0+1=1, 1+1=0: XOR.", "0+0=0, 0+1=1, 1+1=0: XOR."]),
    choice(["E qual porta dá o \"vai um\"?", "And which gate gives the \"carry\"?"], ["AND", "OR", "XOR", "NOT"], 0, ["Só 1 + 1 gera vai-um.", "Only 1 + 1 produces a carry."]),
    num(["Quantos somadores completos são necessários, em cascata, para somar dois números de 8 bits?", "How many full adders are needed, in a ripple, to add two 8-bit numbers?"], 8, ["Um por coluna (por bit).", "One per column (per bit)."]),
    order(["Ponha em ordem a soma binária ¦11 + 01¦ da direita para a esquerda:", "Put in order the binary sum ¦11 + 01¦ from right to left:"], [["Coluna 0: 1 + 1 = 0, vai um", "Column 0: 1 + 1 = 0, carry one"], ["Coluna 1: 1 + 0 + (vem um) = 0, vai um", "Column 1: 1 + 0 + (carry in) = 0, carry one"], ["Sobra o vai-um final: resultado 100", "The final carry remains: result 100"]], ["3 + 1 = 4.", "3 + 1 = 4."]),
  ], 24),
  prog(
    "bk-lg-5-cascata",
    ["Somando com somadores completos", "Adding with full adders"],
    55,
    [r`Simule um somador em cascata. Leia ¦n¦ e depois ¦n¦ linhas ¦A B¦, onde ¦A¦ e ¦B¦ são números **binários do mesmo tamanho** (strings de ¦0¦ e ¦1¦). Some-os coluna por coluna, da **direita para a esquerda**, com um somador completo: a soma é ¦a XOR b XOR vem_um¦ e o vai-um é ¦(a AND b) OR (vem_um AND (a XOR b))¦. Mostre o resultado em binário **com uma coluna a mais** à esquerda, que contém o vai-um final (por exemplo ¦011 + 001 = 0100¦).`, r`Simulate a ripple adder. Read ¦n¦ and then ¦n¦ lines ¦A B¦, where ¦A¦ and ¦B¦ are **binary numbers of the same length** (strings of ¦0¦ and ¦1¦). Add them column by column, from **right to left**, with a full adder: the sum is ¦a XOR b XOR carry_in¦ and the carry is ¦(a AND b) OR (carry_in AND (a XOR b))¦. Print the result in binary **with one extra column** on the left, holding the final carry (for example ¦011 + 001 = 0100¦).`],
    ["Percorra do último índice ao primeiro. Monte a saída acrescentando cada bit à ESQUERDA da string. No fim, ponha o vai-um final na frente.", "Walk from the last index to the first. Build the output by adding each bit to the LEFT of the string. At the end, put the final carry in front."],
    [r`n = int(input())
for i in range(n):
    partes = input().split()
    A = partes[0]
    B = partes[1]
    tamanho = len(A)
    vem = 0
    saida = ""
    for j in range(tamanho - 1, -1, -1):
        a = int(A[j])
        b = int(B[j])
        # calcule o bit da soma e o novo vai-um usando só XOR, AND e OR (^, &, |)
        saida = str(a) + saida
    saida = str(vem) + saida
    print(saida)
`, r`n = int(input())
for i in range(n):
    partes = input().split()
    A = partes[0]
    B = partes[1]
    tamanho = len(A)
    vem = 0
    saida = ""
    for j in range(tamanho - 1, -1, -1):
        a = int(A[j])
        b = int(B[j])
        # compute the sum bit and the new carry using only XOR, AND and OR (^, &, |)
        saida = str(a) + saida
    saida = str(vem) + saida
    print(saida)
`],
    ["3\n011 001\n1111 0001\n1010 0101\n", "2\n1 1\n0000 0000\n", "1\n10110 01101\n"],
  ),
]);

/* ───────── capítulo 6: predicados e quantificadores ───────── */
export const lg6 = mod("bk-lg-c6", ["6. Predicados e quantificadores", "6. Predicates and quantifiers"], [
  page(
    "bk-lg-6-predicados",
    ["Para todo, existe", "For all, there exists"],
    [
      r`
A frase "x > 3" **não é** uma proposição: sem saber quanto vale x, não dá para dizer se é verdadeira. Ela é um **predicado**: uma afirmação **com variável**, que vira proposição quando a variável recebe um valor. Escrevemos ¦P(x)¦.

- ¦P(x)¦ = "x é par". ¦P(4)¦ é verdadeiro, ¦P(7)¦ é falso.

Um predicado é **uma função que devolve verdadeiro ou falso**, e é exatamente o que você programa quando escreve:

¦¦¦python
def eh_par(x: int) -> bool:
    return x % 2 == 0
¦¦¦

## Os quantificadores

Para falar de **vários valores de uma vez**, a lógica tem dois símbolos poderosos:

| Símbolo | Nome | Leitura | Em Python |
|---|---|---|---|
| **∀x P(x)** | universal | "**para todo** x, P(x)" | ¦all(P(x) for x in conjunto)¦ |
| **∃x P(x)** | existencial | "**existe** um x tal que P(x)" | ¦any(P(x) for x in conjunto)¦ |

Em um **conjunto de números** (o *universo*, ou domínio):

- ∀x (x > 0) sobre [3, 5, 8] é **verdadeiro**; sobre [3, −1, 8] é **falso**.
- ∃x (x > 5) sobre [3, 5, 8] é **verdadeiro** (o 8); sobre [3, 4, 5] é **falso**.

## Relação com E e OU

Se o universo é finito, **∀ é um grande E** e **∃ é um grande OU**:

- ∀x P(x) sobre {a, b, c} = P(a) ∧ P(b) ∧ P(c)
- ∃x P(x) sobre {a, b, c} = P(a) ∨ P(b) ∨ P(c)

Por isso o curto-circuito vale aqui: o ¦all¦ para no primeiro falso, e o ¦any¦ para no primeiro verdadeiro.

## O que acontece num universo vazio?

Sobre uma lista **vazia**: ¦all([])¦ é **verdadeiro** (ninguém quebra a regra: verdade vazia, como na implicação) e ¦any([])¦ é **falso** (não há nem um exemplo). É uma fonte clássica de bugs, por exemplo, em validações: "todos os campos são válidos" dá verdadeiro quando não há campos nenhum.
`,
      r`
The sentence "x > 3" **is not** a proposition: without knowing what x is, you cannot say whether it is true. It is a **predicate**: a statement **with a variable**, which becomes a proposition when the variable receives a value. We write ¦P(x)¦.

- ¦P(x)¦ = "x is even". ¦P(4)¦ is true, ¦P(7)¦ is false.

A predicate is **a function that returns true or false**, and it is exactly what you program when you write:

¦¦¦python
def is_even(x: int) -> bool:
    return x % 2 == 0
¦¦¦

## The quantifiers

To talk about **several values at once**, logic has two powerful symbols:

| Symbol | Name | Reading | In Python |
|---|---|---|---|
| **∀x P(x)** | universal | "**for all** x, P(x)" | ¦all(P(x) for x in set)¦ |
| **∃x P(x)** | existential | "**there exists** an x such that P(x)" | ¦any(P(x) for x in set)¦ |

On a **set of numbers** (the *universe*, or domain):

- ∀x (x > 0) over [3, 5, 8] is **true**; over [3, −1, 8] is **false**.
- ∃x (x > 5) over [3, 5, 8] is **true** (the 8); over [3, 4, 5] is **false**.

## Relation to AND and OR

If the universe is finite, **∀ is a big AND** and **∃ is a big OR**:

- ∀x P(x) over {a, b, c} = P(a) ∧ P(b) ∧ P(c)
- ∃x P(x) over {a, b, c} = P(a) ∨ P(b) ∨ P(c)

That is why short-circuiting applies here: ¦all¦ stops at the first false, and ¦any¦ stops at the first true.

## What happens in an empty universe?

Over an **empty** list: ¦all([])¦ is **true** (nobody breaks the rule: vacuous truth, as with implication) and ¦any([])¦ is **false** (there is not even one example). It is a classic source of bugs, for example in validations: "all the fields are valid" gives true when there are no fields at all.
`,
    ],
    [
      ["lg-predicado", ["Predicado", "Predicate"], ["Uma afirmação com variável (x é par) que vira proposição quando x ganha valor. Na programação, uma função que devolve bool.", "A statement with a variable (x is even) that becomes a proposition when x gets a value. In programming, a function returning bool."]],
      ["lg-universal", ["Quantificador universal (∀)", "Universal quantifier (∀)"], ["\"Para todo x\": vale para todos os elementos do universo. Em Python, all(). É um grande E.", "\"For all x\": holds for every element of the universe. In Python, all(). It is a big AND."]],
      ["lg-existencial", ["Quantificador existencial (∃)", "Existential quantifier (∃)"], ["\"Existe um x\": vale para pelo menos um elemento. Em Python, any(). É um grande OU.", "\"There exists an x\": holds for at least one element. In Python, any(). It is a big OR."]],
      ["lg-universo", ["Universo (domínio)", "Universe (domain)"], ["O conjunto de valores sobre o qual os quantificadores falam. Num universo vazio, ∀ é verdadeiro e ∃ é falso.", "The set of values the quantifiers talk about. In an empty universe, ∀ is true and ∃ is false."]],
    ],
  ),
  page(
    "bk-lg-6-negacao",
    ["Negando quantificadores e achando contraexemplos", "Negating quantifiers and finding counterexamples"],
    [
      r`
Como se nega "**todos** os alunos passaram"? A tentação é "**nenhum** aluno passou". **Errado!** Para desmentir "todos passaram" basta **um** que não passou.

## A De Morgan dos quantificadores

- **¬∀x P(x) ≡ ∃x ¬P(x)**: "nem todos passaram" = "existe alguém que **não** passou".
- **¬∃x P(x) ≡ ∀x ¬P(x)**: "não existe quem passou" = "todos **não** passaram".

Regra: **a negação atravessa o quantificador e troca ∀ por ∃** (e vice-versa), negando o predicado. É a mesma ideia de De Morgan, já que ∀ é um E grande e ∃ um OU grande.

| Afirmação | Negação |
|---|---|
| Todos os números são positivos | **Existe** um número que **não** é positivo |
| Existe um número par | **Todos** os números são **ímpares** |
| Todo usuário tem e-mail | Algum usuário **não** tem e-mail |

Em código: ¦not all(x > 0 for x in lista)¦ é o mesmo que ¦any(x <= 0 for x in lista)¦. Repare no ¦<=¦: a negação de ¦>¦.

## O contraexemplo

Para **provar que um ∀ é falso**, basta **um contraexemplo**: um valor que quebra a regra. Para provar que um ∀ é **verdadeiro**, não basta exibir exemplos, nem mil: é preciso mostrar que **vale para todos**.

- "Todo número primo é ímpar." Falso: o contraexemplo é o **2**.
- "A função ¦ordenar¦ funciona com qualquer lista." Uma lista que a quebre (a vazia?) derruba a afirmação.

E essa assimetria é o que sustenta o **teste de software**: testar não **prova** que o programa está certo (seria um ∀ sobre infinitas entradas), mas **um teste que falha é um contraexemplo** e prova que está errado. Como disse Dijkstra: testes mostram a **presença** de bugs, nunca a **ausência**.

## Quantificadores alternados

A **ordem** muda o significado!

- ∀ aluno ∃ nota: "todo aluno tem uma nota". Cada um com a sua.
- ∃ nota ∀ aluno: "existe uma nota que **todo mundo** tem". Bem mais forte.

No SQL, no ¦for¦ aninhado e nas especificações de contrato, trocar a ordem é um bug sutil.
`,
      r`
How do you negate "**all** the students passed"? The temptation is "**no** student passed". **Wrong!** To disprove "all passed" it is enough that **one** did not pass.

## De Morgan for quantifiers

- **¬∀x P(x) ≡ ∃x ¬P(x)**: "not all passed" = "there exists someone who did **not** pass".
- **¬∃x P(x) ≡ ∀x ¬P(x)**: "there is no one who passed" = "all did **not** pass".

Rule: **the negation passes through the quantifier and swaps ∀ for ∃** (and vice versa), negating the predicate. It is the same idea as De Morgan, since ∀ is a big AND and ∃ a big OR.

| Statement | Negation |
|---|---|
| All numbers are positive | There **exists** a number that is **not** positive |
| There is an even number | **All** numbers are **odd** |
| Every user has an email | Some user does **not** have an email |

In code: ¦not all(x > 0 for x in list)¦ is the same as ¦any(x <= 0 for x in list)¦. Notice the ¦<=¦: the negation of ¦>¦.

## The counterexample

To **prove a ∀ is false**, **one counterexample** is enough: a value that breaks the rule. To prove a ∀ is **true**, showing examples is not enough, not even a thousand: you must show that it **holds for all**.

- "Every prime number is odd." False: the counterexample is **2**.
- "The ¦sort¦ function works with any list." A list that breaks it (the empty one?) brings the claim down.

And this asymmetry is what underlies **software testing**: testing does not **prove** the program is right (that would be a ∀ over infinitely many inputs), but **a failing test is a counterexample** and proves it is wrong. As Dijkstra said: tests show the **presence** of bugs, never their **absence**.

## Alternating quantifiers

The **order** changes the meaning!

- ∀ student ∃ grade: "every student has a grade". Each with their own.
- ∃ grade ∀ student: "there is a grade that **everyone** has". Much stronger.

In SQL, nested ¦for¦ loops and contract specifications, swapping the order is a subtle bug.
`,
    ],
    [
      ["lg-negarquant", ["Negação de quantificadores", "Negating quantifiers"], ["¬∀ vira ∃¬ e ¬∃ vira ∀¬: \"nem todos passaram\" é \"alguém não passou\".", "¬∀ becomes ∃¬ and ¬∃ becomes ∀¬: \"not all passed\" is \"someone did not pass\"."]],
      ["lg-contraexemplo", ["Contraexemplo", "Counterexample"], ["Um único valor que quebra uma regra ∀. Um teste que falha é um contraexemplo.", "A single value that breaks a ∀ rule. A failing test is a counterexample."]],
      ["lg-ordemquant", ["Ordem dos quantificadores", "Quantifier order"], ["∀∃ (cada um com o seu) não é ∃∀ (um só para todos): trocar a ordem muda o significado.", "∀∃ (each with their own) is not ∃∀ (one for all): swapping the order changes the meaning."]],
    ],
  ),
  quiz("bk-lg-6-quiz", ["Quiz: predicados e quantificadores", "Quiz: predicates and quantifiers"], [
    choice(["\"x > 3\" é…", "\"x > 3\" is…"], [["Um predicado (depende de x)", "A predicate (depends on x)"], ["Uma tautologia", "A tautology"], ["Sempre falso", "Always false"], ["Sempre verdadeiro", "Always true"]], 0, ["Vira proposição quando x ganha valor.", "It becomes a proposition when x gets a value."]),
    choice(["Em Python, ¦any(...)¦ implementa…", "In Python, ¦any(...)¦ implements…"], [["∃ (existe)", "∃ (there exists)"], ["∀ (para todo)", "∀ (for all)"], ["¬ (não)", "¬ (not)"], ["→ (implica)", "→ (implies)"]], 0, ["any = pelo menos um.", "any = at least one."]),
    choice(["Qual é a negação de \"todo aluno passou\"?", "What is the negation of \"every student passed\"?"], [["Algum aluno não passou", "Some student did not pass"], ["Nenhum aluno passou", "No student passed"], ["Todo aluno reprovou", "Every student failed"], ["Nenhum aluno reprovou", "No student failed"]], 0, ["Basta um contraexemplo.", "One counterexample is enough."]),
    choice(["Quanto vale ¦all([])¦ (universo vazio)?", "What is ¦all([])¦ (empty universe)?"], ["True", "False", "Erro", "None"], 0, ["Verdade vazia: ninguém quebra a regra.", "Vacuous truth: nobody breaks the rule."]),
    choice(["Como se prova que \"todo primo é ímpar\" é falso?", "How do you prove that \"every prime is odd\" is false?"], [["Mostrando o contraexemplo 2", "Showing the counterexample 2"], ["Testando mil primos ímpares", "Testing a thousand odd primes"], ["Não se pode provar", "It cannot be proved"], ["Com um laço for", "With a for loop"]], 0, ["2 é primo e par.", "2 is prime and even."]),
    choice(["Qual é mais forte: \"∃ nota que todo aluno tem\" ou \"todo aluno tem uma nota\"?", "Which is stronger: \"∃ grade that every student has\" or \"every student has a grade\"?"], [["A primeira (uma nota só para todos)", "The first (one grade for everyone)"], ["A segunda", "The second"], ["São iguais", "They are equal"], ["Nenhuma", "Neither"]], 0, ["∃∀ é mais forte que ∀∃.", "∃∀ is stronger than ∀∃."]),
  ], 24),
  prog(
    "bk-lg-6-quantificadores",
    ["Para todo e existe em código", "For all and there exists in code"],
    36,
    [r`Leia o nome de um predicado (¦par¦, ¦positivo¦ ou ¦primo¦), depois ¦n¦ e depois ¦n¦ números inteiros (uma linha, separados por espaço; ¦n¦ pode ser 0 e então a linha vem vazia). Mostre três linhas: ¦para todo: V¦ (ou ¦F¦), ¦existe: V¦ (ou ¦F¦) e ¦quantos: K¦, em que ¦K¦ é a quantidade de números que satisfazem o predicado. Lembre: num universo vazio, ¦para todo¦ é ¦V¦ e ¦existe¦ é ¦F¦. Um número é primo se for maior que 1 e só divisível por 1 e por si mesmo.`, r`Read the name of a predicate (¦par¦, ¦positivo¦ or ¦primo¦), then ¦n¦ and then ¦n¦ integers (one line, space-separated; ¦n¦ can be 0 and then the line comes empty). Print three lines: ¦para todo: V¦ (or ¦F¦), ¦existe: V¦ (or ¦F¦) and ¦quantos: K¦, where ¦K¦ is the number of values satisfying the predicate. Remember: in an empty universe, ¦para todo¦ is ¦V¦ and ¦existe¦ is ¦F¦. A number is prime if it is greater than 1 and only divisible by 1 and itself.`],
    ["Escreva uma função satisfaz(nome, x) -> bool. Depois conte quantos satisfazem: se contou todos, ∀ é V; se contou pelo menos um, ∃ é V.", "Write a function satisfaz(nome, x) -> bool. Then count how many satisfy: if all were counted, ∀ is T; if at least one, ∃ is T."],
    [r`def satisfaz(nome: str, x: int) -> bool:
    # par, positivo ou primo
    return False


nome = input().strip()
n = int(input())
linha = input().split()
numeros = [int(t) for t in linha]
quantos = 0
# conte quantos satisfazem o predicado
todos = True
existe = False
print("para todo:", "V" if todos else "F")
print("existe:", "V" if existe else "F")
print("quantos:", quantos)
`, r`def satisfaz(nome: str, x: int) -> bool:
    # par, positivo or primo
    return False


nome = input().strip()
n = int(input())
linha = input().split()
numeros = [int(t) for t in linha]
quantos = 0
# count how many satisfy the predicate
todos = True
existe = False
print("para todo:", "V" if todos else "F")
print("existe:", "V" if existe else "F")
print("quantos:", quantos)
`],
    ["par\n4\n2 4 6 8\n", "primo\n5\n2 3 4 5 6\n", "positivo\n0\n\n"],
  ),
]);

/* ───────── capítulo 7: provas ───────── */
export const lg7 = mod("bk-lg-c7", ["7. Provas e raciocínio", "7. Proofs and reasoning"], [
  page(
    "bk-lg-7-inferencia",
    ["Regras de inferência: de verdades a novas verdades", "Rules of inference: from truths to new truths"],
    [
      r`
Até aqui você **avaliou** fórmulas. Agora o passo seguinte: **deduzir**. Uma **regra de inferência** é um padrão de raciocínio que, partindo de premissas verdadeiras, **garante** uma conclusão verdadeira. As principais:

| Regra | Premissas | Conclusão | Exemplo |
|---|---|---|---|
| **Modus ponens** | p → q  e  p | **q** | "Se chove, a rua molha. Chove." ⇒ a rua molha |
| **Modus tollens** | p → q  e  ¬q | **¬p** | "Se chove, a rua molha. Está seca." ⇒ não choveu |
| **Silogismo hipotético** | p → q  e  q → r | **p → r** | "Se chove, molha; se molha, escorrega." ⇒ se chove, escorrega |
| **Silogismo disjuntivo** | p ∨ q  e  ¬p | **q** | "Ou é bug ou é a rede. Não é bug." ⇒ é a rede |
| **Simplificação** | p ∧ q | **p** | |

O **modus ponens** ("modo de afirmar") é a regra mais usada de todas, e a base de um **sistema especialista**: um conjunto de regras ¦"se A então B"¦ e fatos, que a máquina **encadeia** para chegar a conclusões. Foi assim que boa parte da **inteligência artificial simbólica** dos anos 1970 funcionava.

## Validade não é verdade

Atenção a uma distinção fundamental: um argumento é **válido** se a conclusão **segue necessariamente** das premissas, **mesmo que as premissas sejam falsas**.

> Todo peixe voa. O atum é um peixe. Logo, o atum voa.

É um argumento **perfeitamente válido** (a forma está certa), porém **não é sólido**, porque uma premissa é falsa. Para ser **sólido** (*sound*) é preciso **válido + premissas verdadeiras**. A lógica cuida só da **forma**: garantir que, se você partiu de verdades, não vai chegar a uma mentira.

## Falácias: raciocínios que parecem válidos e não são

- **Afirmar o consequente**: "Se chove, a rua molha. A rua está molhada. Logo, choveu." ❌ (pode ter sido o caminhão-pipa). É a **conversa** do capítulo 3.
- **Negar o antecedente**: "Se chove, molha. Não choveu. Logo, não molhou." ❌. É a **inversa**.
- **Ataque à pessoa** (*ad hominem*), **apelo à autoridade**, **falso dilema**: falhas de raciocínio fora da lógica formal, mas igualmente comuns.

Ao depurar, é muito fácil cair na primeira: "o erro apareceu depois da minha mudança, logo foi a minha mudança" é afirmar o consequente.
`,
      r`
So far you **evaluated** formulas. Now the next step: **deducing**. A **rule of inference** is a reasoning pattern that, starting from true premises, **guarantees** a true conclusion. The main ones:

| Rule | Premises | Conclusion | Example |
|---|---|---|---|
| **Modus ponens** | p → q  and  p | **q** | "If it rains, the street gets wet. It rains." ⇒ the street gets wet |
| **Modus tollens** | p → q  and  ¬q | **¬p** | "If it rains, the street gets wet. It is dry." ⇒ it did not rain |
| **Hypothetical syllogism** | p → q  and  q → r | **p → r** | "If it rains, it gets wet; if it gets wet, it is slippery." ⇒ if it rains, it is slippery |
| **Disjunctive syllogism** | p ∨ q  and  ¬p | **q** | "Either it is a bug or the network. It is not a bug." ⇒ it is the network |
| **Simplification** | p ∧ q | **p** | |

**Modus ponens** ("mode of affirming") is the most used rule of all, and the basis of an **expert system**: a set of ¦"if A then B"¦ rules and facts, which the machine **chains** to reach conclusions. That is how much of the symbolic **artificial intelligence** of the 1970s worked.

## Validity is not truth

Beware of a fundamental distinction: an argument is **valid** if the conclusion **necessarily follows** from the premises, **even if the premises are false**.

> All fish fly. Tuna is a fish. Therefore tuna flies.

It is a **perfectly valid** argument (the form is right), but **not sound**, because one premise is false. To be **sound** you need **valid + true premises**. Logic takes care only of the **form**: ensuring that, if you started from truths, you will not arrive at a lie.

## Fallacies: reasoning that looks valid and is not

- **Affirming the consequent**: "If it rains, the street gets wet. The street is wet. Therefore it rained." ❌ (it could have been the water truck). It is the **converse** of chapter 3.
- **Denying the antecedent**: "If it rains, it gets wet. It did not rain. Therefore it did not get wet." ❌. It is the **inverse**.
- ***Ad hominem*** (attacking the person), **appeal to authority**, **false dilemma**: reasoning flaws outside formal logic, but equally common.

When debugging, it is very easy to fall into the first: "the error appeared after my change, so it was my change" is affirming the consequent.
`,
    ],
    [
      ["lg-modusponens", ["Modus ponens", "Modus ponens"], ["De \"p → q\" e \"p\", conclui-se q. A base dos sistemas de regras e da IA simbólica.", "From \"p → q\" and \"p\", conclude q. The basis of rule systems and symbolic AI."]],
      ["lg-modustollens", ["Modus tollens", "Modus tollens"], ["De \"p → q\" e \"¬q\", conclui-se ¬p (é a contrapositiva em ação).", "From \"p → q\" and \"¬q\", conclude ¬p (the contrapositive in action)."]],
      ["lg-silogismo", ["Silogismo", "Syllogism"], ["Encadear duas implicações: de p → q e q → r sai p → r.", "Chaining two implications: from p → q and q → r comes p → r."]],
      ["lg-validade", ["Argumento válido e sólido", "Valid and sound argument"], ["Válido: a conclusão segue das premissas pela forma. Sólido: válido e com premissas verdadeiras.", "Valid: the conclusion follows from the premises by form. Sound: valid and with true premises."]],
      ["lg-falacia", ["Falácia", "Fallacy"], ["Um raciocínio que parece válido e não é, como afirmar o consequente.", "Reasoning that looks valid and is not, like affirming the consequent."]],
    ],
  ),
  page(
    "bk-lg-7-provas",
    ["Técnicas de prova: direta, absurdo e indução", "Proof techniques: direct, contradiction and induction"],
    [
      r`
Uma **prova** é uma sequência de passos, cada um justificado por uma regra, que leva de premissas conhecidas a uma conclusão. Três técnicas cobrem a maior parte do que se faz em computação.

## 1. Prova direta

Parte das premissas e vai **em linha reta** até a conclusão.

> **Afirmação**: a soma de dois números pares é par.
> Seja a = 2m e b = 2n. Então a + b = 2m + 2n = 2(m + n), que é múltiplo de 2. ∎

(O símbolo ∎ marca o fim, um "como queríamos demonstrar".)

## 2. Prova por absurdo (contradição)

Supõe-se o **contrário** do que se quer provar e **chega-se a uma contradição**. Como suposição + lógica correta levou a algo impossível, a suposição era falsa.

> **Afirmação**: não existe maior número primo.
> Suponha que o maior primo é P. Considere N = (2·3·5·…·P) + 1. Nenhum primo até P divide N (deixa resto 1). Logo N é primo ou tem um fator primo maior que P. Em ambos os casos existe um primo maior que P: contradição. ∎

(É a prova de Euclides, de 2300 anos atrás.)

## 3. Indução matemática

Para provar uma afirmação para **todos os números naturais**, como um efeito dominó:

1. **Caso base**: vale para n = 0 (ou n = 1).
2. **Passo indutivo**: **se** vale para n, **então** vale para n + 1.

Se o primeiro dominó cai, e cada um derruba o seguinte, **todos** caem.

> **Afirmação**: 1 + 2 + … + n = n(n+1)/2.
> Base: n = 1 → 1 = 1·2/2 ✓.
> Passo: se vale para n, então 1 + … + n + (n+1) = n(n+1)/2 + (n+1) = (n+1)(n+2)/2, que é a fórmula para n+1 ✓. ∎

## Indução e programas

A indução é **a técnica de pensar da recursão**: o caso base é a condição de parada, e o passo indutivo é "supondo que a chamada menor funciona, o resto funciona". Quando você confia que ¦fatorial(n-1)¦ está certo para escrever ¦fatorial(n)¦, está fazendo um raciocínio indutivo. E um **invariante de laço** (algo que continua verdadeiro a cada volta) é provado por indução sobre o número de voltas.

## E os testes?

Um teste mostra que algo funciona **para uma entrada**. Uma prova mostra que funciona **para todas**. Por isso, em sistemas críticos (aviões, marca-passos, chips), usa-se a **verificação formal**: provas feitas (e conferidas por computador) de que o programa cumpre a sua especificação.
`,
      r`
A **proof** is a sequence of steps, each justified by a rule, leading from known premises to a conclusion. Three techniques cover most of what is done in computing.

## 1. Direct proof

Starts from the premises and goes **in a straight line** to the conclusion.

> **Claim**: the sum of two even numbers is even.
> Let a = 2m and b = 2n. Then a + b = 2m + 2n = 2(m + n), which is a multiple of 2. ∎

(The ∎ symbol marks the end, a "quod erat demonstrandum".)

## 2. Proof by contradiction

You suppose the **opposite** of what you want to prove and **reach a contradiction**. Since assumption + correct logic led to something impossible, the assumption was false.

> **Claim**: there is no largest prime number.
> Suppose the largest prime is P. Consider N = (2·3·5·…·P) + 1. No prime up to P divides N (it leaves remainder 1). So N is prime or has a prime factor greater than P. In both cases there is a prime greater than P: contradiction. ∎

(It is Euclid's proof, from 2300 years ago.)

## 3. Mathematical induction

To prove a claim for **all natural numbers**, like a domino effect:

1. **Base case**: it holds for n = 0 (or n = 1).
2. **Inductive step**: **if** it holds for n, **then** it holds for n + 1.

If the first domino falls, and each one knocks down the next, **all** fall.

> **Claim**: 1 + 2 + … + n = n(n+1)/2.
> Base: n = 1 → 1 = 1·2/2 ✓.
> Step: if it holds for n, then 1 + … + n + (n+1) = n(n+1)/2 + (n+1) = (n+1)(n+2)/2, which is the formula for n+1 ✓. ∎

## Induction and programs

Induction is **recursion's way of thinking**: the base case is the stopping condition, and the inductive step is "assuming the smaller call works, the rest works". When you trust that ¦factorial(n-1)¦ is right in order to write ¦factorial(n)¦, you are doing inductive reasoning. And a **loop invariant** (something that stays true on every iteration) is proved by induction on the number of iterations.

## And tests?

A test shows that something works **for one input**. A proof shows that it works **for all**. That is why, in critical systems (aeroplanes, pacemakers, chips), **formal verification** is used: proofs made (and checked by computer) that the program meets its specification.
`,
    ],
    [
      ["lg-provadireta", ["Prova direta", "Direct proof"], ["Parte das premissas e segue em linha reta até a conclusão.", "Starts from the premises and goes in a straight line to the conclusion."]],
      ["lg-absurdo", ["Prova por absurdo", "Proof by contradiction"], ["Supõe o contrário do que quer provar e chega a uma contradição, o que mostra que a suposição era falsa.", "Assumes the opposite of what it wants to prove and reaches a contradiction, showing the assumption was false."]],
      ["lg-inducao", ["Indução matemática", "Mathematical induction"], ["Caso base + passo \"se vale para n, vale para n+1\": como dominós. É a técnica de pensar da recursão.", "Base case + step \"if it holds for n, it holds for n+1\": like dominoes. It is recursion's way of thinking."]],
      ["lg-invariante", ["Invariante de laço", "Loop invariant"], ["Uma condição que continua verdadeira a cada volta do laço e que se prova por indução.", "A condition that stays true on every iteration of the loop and is proved by induction."]],
      ["lg-formal", ["Verificação formal", "Formal verification"], ["Provar, com ajuda de computador, que um programa cumpre a sua especificação para todas as entradas.", "Proving, with computer help, that a program meets its specification for all inputs."]],
    ],
  ),
  quiz("bk-lg-7-quiz", ["Quiz: provas e raciocínio", "Quiz: proofs and reasoning"], [
    choice(["De \"p → q\" e \"p\", o que se conclui (modus ponens)?", "From \"p → q\" and \"p\", what do you conclude (modus ponens)?"], ["q", "¬q", "¬p", "p → ¬q"], 0, ["Afirmando o antecedente, afirma-se o consequente.", "Affirming the antecedent affirms the consequent."]),
    choice(["De \"p → q\" e \"¬q\", o que se conclui (modus tollens)?", "From \"p → q\" and \"¬q\", what do you conclude (modus tollens)?"], ["q", "p", "¬p", "Nada"], 2, ["É a contrapositiva em ação.", "It is the contrapositive in action."]),
    choice(["\"Se chove, a rua molha. A rua está molhada. Logo, choveu.\" É…", "\"If it rains, the street gets wet. The street is wet. So it rained.\" This is…"], [["Uma falácia (afirmar o consequente)", "A fallacy (affirming the consequent)"], ["Modus ponens", "Modus ponens"], ["Modus tollens", "Modus tollens"], ["Uma tautologia", "A tautology"]], 0, ["Pode ter sido o caminhão-pipa.", "It could have been the water truck."]),
    choice(["Um argumento válido com premissa falsa é…", "A valid argument with a false premise is…"], [["Válido, mas não sólido", "Valid, but not sound"], ["Sólido", "Sound"], ["Impossível", "Impossible"], ["Verdadeiro", "True"]], 0, ["A forma está certa; as premissas, não.", "The form is right; the premises are not."]),
    choice(["Quais são os dois passos de uma prova por indução?", "What are the two steps of a proof by induction?"], [["Caso base e passo indutivo", "Base case and inductive step"], ["Hipótese e conclusão", "Hypothesis and conclusion"], ["Teste e depuração", "Test and debug"], ["Entrada e saída", "Input and output"]], 0, ["O primeiro dominó e \"cada um derruba o próximo\".", "The first domino and \"each knocks down the next\"."]),
    choice(["Qual técnica de programação mais se parece com a indução?", "Which programming technique most resembles induction?"], ["Recursão", "Ordenação", "Compilação", "Cache"], 0, ["Caso base = parada; passo = chamada menor.", "Base case = stop; step = smaller call."]),
  ], 24),
  prog(
    "bk-lg-7-regras",
    ["Um motor de regras", "A rules engine"],
    55,
    [r`Implemente o encadeamento para frente (*forward chaining*) com modus ponens. Leia ¦n¦ e depois ¦n¦ regras ¦A B¦ (significa "se A então B"). Depois leia ¦k¦ e ¦k¦ fatos iniciais, um por linha. Repita: percorra as regras **na ordem**; se a premissa ¦A¦ é conhecida e a conclusão ¦B¦ ainda não, aprenda ¦B¦ e mostre ¦deduzido B¦. Pare quando uma volta inteira nada aprender. Por fim mostre ¦total: N¦, a quantidade de fatos conhecidos (iniciais mais deduzidos). Fatos iniciais repetidos contam uma só vez.`, r`Implement forward chaining with modus ponens. Read ¦n¦ and then ¦n¦ rules ¦A B¦ (meaning "if A then B"). Then read ¦k¦ and ¦k¦ initial facts, one per line. Repeat: go through the rules **in order**; if the premise ¦A¦ is known and the conclusion ¦B¦ is not yet, learn ¦B¦ and print ¦deduzido B¦. Stop when a full pass learns nothing. Finally print ¦total: N¦, the number of known facts (initial plus deduced). Repeated initial facts count once.`],
    ["Use um laço while com um indicador mudou. Dentro, percorra as regras; conhecido é uma lista de nomes.", "Use a while loop with a changed flag. Inside, go through the rules; known is a list of names."],
    [r`n = int(input())
premissas: list[str] = []
conclusoes: list[str] = []
for i in range(n):
    p = input().split()
    premissas.append(p[0])
    conclusoes.append(p[1])
k = int(input())
conhecidos: list[str] = []
for i in range(k):
    fato = input().strip()
    if fato not in conhecidos:
        conhecidos.append(fato)
# encadeie as regras até nada mais mudar
print("total:", len(conhecidos))
`, r`n = int(input())
premissas: list[str] = []
conclusoes: list[str] = []
for i in range(n):
    p = input().split()
    premissas.append(p[0])
    conclusoes.append(p[1])
k = int(input())
conhecidos: list[str] = []
for i in range(k):
    fato = input().strip()
    if fato not in conhecidos:
        conhecidos.append(fato)
# chain the rules until nothing changes
print("total:", len(conhecidos))
`],
    ["3\nchove molhado\nmolhado escorrega\nescorrega cuidado\n1\nchove\n", "3\nA B\nC D\nB C\n2\nA\nA\n", "2\nx y\ny z\n1\nw\n"],
  ),
]);

/* ───────── capítulo 8: SAT e a lógica na prática ───────── */
export const lg8 = mod("bk-lg-c8", ["8. SAT e a lógica na prática", "8. SAT and logic in practice"], [
  page(
    "bk-lg-8-sat",
    ["O problema SAT e a explosão exponencial", "The SAT problem and the exponential explosion"],
    [
      r`
No capítulo 2 vimos a pergunta "esta fórmula é **satisfazível**?", ou seja, **existe** alguma combinação de V e F que a torna verdadeira? É o problema **SAT** (*Boolean satisfiability*), e é um dos mais importantes e estudados da computação.

## A forma que os computadores preferem: CNF

Para que programas tratem fórmulas de modo uniforme, elas são escritas na **forma normal conjuntiva (CNF)**: um **E de vários OUs** (de **cláusulas**).

¦¦¦text
(a ∨ ¬b ∨ c) ∧ (¬a ∨ b) ∧ (b ∨ c)
  cláusula 1     cláusula 2   cláusula 3
¦¦¦

Cada **literal** é uma variável (¦a¦) ou sua negação (¦¬a¦). **Toda** fórmula lógica pode ser reescrita em CNF, e é nela que funcionam os programas de resolução. Para a CNF ser **verdadeira**, **todas** as cláusulas precisam ser verdadeiras, e para cada cláusula **basta um** literal verdadeiro.

Em arquivos de texto, o formato clássico ¦DIMACS¦ numera as variáveis e escreve a negação com sinal de menos: a primeira cláusula acima é ¦1 -2 3 0¦.

## Força bruta e o muro exponencial

O jeito óbvio de resolver é testar **todas as 2ⁿ atribuições** (a tabela-verdade inteira), parando na primeira que serve.

| Variáveis | Atribuições a testar |
|---|---|
| 20 | cerca de 1 milhão (um instante) |
| 40 | cerca de 1 trilhão (horas) |
| 80 | mais do que átomos num grão de areia... muitas vezes |
| 1000 | impensável |

E mesmo assim, **nenhum algoritmo conhecido** consegue resolver todo SAT bem mais rápido do que isso **no pior caso**. SAT foi o **primeiro problema provado NP-completo** (Cook, 1971): se alguém achar um jeito rápido para ele, todos os problemas "difíceis" desse tipo (rotas, horários, quebra-cabeças) ficam fáceis de uma vez. Ninguém achou nem provou que é impossível. É o famoso **P versus NP**, um dos sete "problemas do milênio" (o prêmio é de US$ 1 milhão).

## Mas, na prática, SAT é resolvido o tempo todo

Os **solucionadores SAT** modernos (*SAT solvers*) resolvem fórmulas com **milhões de variáveis**, usando truques como a **propagação de unidades** ("a cláusula ¦(a)¦ obriga a = V, e isso simplifica as outras") e o **aprendizado de cláusulas** (guardar o que já se descobriu ser impossível). Eles são usados para:

- **verificar chips** antes de fabricar (um bug custa milhões);
- **resolver dependências** dos gerenciadores de pacotes (¦pip¦, ¦apt¦ e ¦cargo¦ decidem que versões coexistem);
- planejamento, escalonamento, **sudoku** e demonstração automática de teoremas.

Muita coisa difícil no pior caso é **fácil no caso típico**.
`,
      r`
In chapter 2 we saw the question "is this formula **satisfiable**?", that is, does **some** combination of T and F make it true? It is the **SAT** problem (*Boolean satisfiability*), and one of the most important and studied in computing.

## The form computers prefer: CNF

So that programs treat formulas uniformly, they are written in **conjunctive normal form (CNF)**: an **AND of several ORs** (of **clauses**).

¦¦¦text
(a ∨ ¬b ∨ c) ∧ (¬a ∨ b) ∧ (b ∨ c)
  clause 1      clause 2   clause 3
¦¦¦

Each **literal** is a variable (¦a¦) or its negation (¦¬a¦). **Every** logical formula can be rewritten in CNF, and that is where solving programs work. For the CNF to be **true**, **all** clauses must be true, and for each clause **one** true literal is enough.

In text files, the classic ¦DIMACS¦ format numbers the variables and writes negation with a minus sign: the first clause above is ¦1 -2 3 0¦.

## Brute force and the exponential wall

The obvious way to solve it is to test **all 2ⁿ assignments** (the whole truth table), stopping at the first that works.

| Variables | Assignments to test |
|---|---|
| 20 | about 1 million (an instant) |
| 40 | about 1 trillion (hours) |
| 80 | more than the atoms in a grain of sand... many times over |
| 1000 | unthinkable |

And even so, **no known algorithm** solves every SAT instance much faster than that **in the worst case**. SAT was the **first problem proved NP-complete** (Cook, 1971): if someone finds a fast way for it, all the "hard" problems of this kind (routes, timetables, puzzles) become easy at once. Nobody has found one or proved it impossible. It is the famous **P versus NP**, one of the seven "Millennium problems" (the prize is US$ 1 million).

## But in practice, SAT is solved all the time

Modern **SAT solvers** handle formulas with **millions of variables**, using tricks like **unit propagation** ("the clause ¦(a)¦ forces a = T, and that simplifies the others") and **clause learning** (keeping what has already been found impossible). They are used for:

- **verifying chips** before manufacture (a bug costs millions);
- **resolving dependencies** in package managers (¦pip¦, ¦apt¦ and ¦cargo¦ decide which versions coexist);
- planning, scheduling, **sudoku** and automated theorem proving.

A lot of what is hard in the worst case is **easy in the typical case**.
`,
    ],
    [
      ["lg-sat", ["SAT", "SAT"], ["O problema de decidir se uma fórmula lógica tem alguma atribuição que a torne verdadeira. É NP-completo, mas resolvido na prática por solucionadores.", "The problem of deciding whether a logical formula has some assignment that makes it true. It is NP-complete, but solved in practice by solvers."]],
      ["lg-cnf", ["Forma normal conjuntiva (CNF)", "Conjunctive normal form (CNF)"], ["Um E de vários OUs de literais: cada cláusula precisa de um literal verdadeiro, e todas precisam ser verdadeiras.", "An AND of several ORs of literals: each clause needs one true literal, and all must be true."]],
      ["lg-literal", ["Literal e cláusula", "Literal and clause"], ["Literal: uma variável ou sua negação. Cláusula: um OU de literais.", "Literal: a variable or its negation. Clause: an OR of literals."]],
      ["lg-np", ["NP-completo e P vs NP", "NP-complete and P vs NP"], ["Problemas difíceis equivalentes entre si: um jeito rápido para um resolveria todos. Ninguém sabe se existe.", "Hard problems equivalent to each other: a fast way for one would solve them all. Nobody knows if it exists."]],
    ],
  ),
  page(
    "bk-lg-8-pratica",
    ["A lógica no seu dia a dia de programador", "Logic in your everyday programming"],
    [
      r`
Chegamos ao fim com a pergunta mais prática: **onde a lógica aparece no que você escreve?** Em todo lugar.

## No código: escrever condições que não mentem

- **Ler** uma condição complicada: monte a **tabela** (ou teste os casos de borda).
- **Simplificar** um ¦if¦ com as leis de De Morgan, a absorção e a distributiva.
- **Evitar a tautologia e a contradição**: o ¦if¦ que sempre entra ou nunca entra.
- **Pensar nos casos**: toda condição composta tem uma linha para "nenhuma das opções". O ¦else¦ esquecido é a linha que faltou.
- Fugir da **dupla negação**: ¦if not nao_ativo¦ é ¦if ativo¦.
- Usar **retorno antecipado** (*guard clauses*): ¦if not valido: return¦ no começo evita ¦if¦s aninhados, e usa a negação (De Morgan) a seu favor.

## Nos dados: SQL, filtros e buscas

O ¦WHERE¦ de uma consulta e os filtros de uma busca são **fórmulas booleanas**. Ao combinar ¦AND¦ e ¦OR¦ sem parênteses, **a precedência** (¦AND¦ vence ¦OR¦) pode trazer linhas que você não queria, um dos bugs mais clássicos.

E o SQL tem uma peculiaridade: o **NULL** ("desconhecido") cria uma **lógica de três valores** (V, F e desconhecido): ¦NULL = NULL¦ **não** é verdadeiro. Nem a lógica de dois valores cobre o mundo todo.

## No hardware e nas flags

Cada ¦cmp¦ e ¦jz¦ do Assembly, cada ¦if¦ do C, termina em um **bit de flag** que é saída de uma porta lógica. A lógica **é** o computador, em camadas: portas → somador → ALU → processador → linguagem → seu programa.

## Em outras linguagens

- **Prolog** e a **programação lógica**: você escreve fatos e regras (¦pai(joao, maria).¦) e **pergunta**; o interpretador faz a dedução sozinho.
- **Sistemas de tipos** (como o de Rust) são sistemas de **prova**: se o programa compila, certas propriedades estão **provadas**.
- **Testes baseados em propriedades** (*property-based testing*) geram milhares de entradas aleatórias e procuram o **contraexemplo** de um ∀ que você escreveu ("para toda lista, ordenar duas vezes dá o mesmo que uma").

## A mensagem do livro

A lógica não é um assunto separado da programação: **é o que a programação faz**, com outro nome. Quem enxerga a forma de uma condição, e não só os valores, escreve código mais curto, com menos bugs e mais fácil de ler. Dá para treinar isso, e as atividades deste livro são um bom começo.
`,
      r`
We reach the end with the most practical question: **where does logic show up in what you write?** Everywhere.

## In code: writing conditions that do not lie

- **Reading** a complicated condition: build the **table** (or test the edge cases).
- **Simplifying** an ¦if¦ with De Morgan's laws, absorption and distributivity.
- **Avoiding tautology and contradiction**: the ¦if¦ that always or never enters.
- **Thinking about the cases**: every compound condition has a row for "none of the options". The forgotten ¦else¦ is the missing row.
- Avoiding **double negation**: ¦if not not_active¦ is ¦if active¦.
- Using **early return** (*guard clauses*): ¦if not valid: return¦ at the start avoids nested ¦if¦s, and uses negation (De Morgan) in your favour.

## In data: SQL, filters and searches

A query's ¦WHERE¦ and a search's filters are **boolean formulas**. When combining ¦AND¦ and ¦OR¦ without parentheses, **precedence** (¦AND¦ beats ¦OR¦) can bring in rows you did not want, one of the most classic bugs.

And SQL has a peculiarity: **NULL** ("unknown") creates a **three-valued logic** (T, F and unknown): ¦NULL = NULL¦ is **not** true. Not even two-valued logic covers the whole world.

## In hardware and flags

Every Assembly ¦cmp¦ and ¦jz¦, every C ¦if¦, ends in a **flag bit** that is the output of a logic gate. Logic **is** the computer, in layers: gates → adder → ALU → processor → language → your program.

## In other languages

- **Prolog** and **logic programming**: you write facts and rules (¦father(john, mary).¦) and **ask**; the interpreter does the deduction itself.
- **Type systems** (like Rust's) are **proof** systems: if the program compiles, certain properties are **proved**.
- **Property-based testing** generates thousands of random inputs and looks for the **counterexample** of a ∀ you wrote ("for every list, sorting twice gives the same as once").

## The message of the book

Logic is not a subject apart from programming: **it is what programming does**, under another name. Whoever sees the shape of a condition, and not just the values, writes shorter code, with fewer bugs and easier to read. This can be trained, and the activities in this book are a good start.
`,
    ],
    [
      ["lg-guard", ["Retorno antecipado (guard clause)", "Early return (guard clause)"], ["Testar a condição inválida no começo e sair logo, evitando if aninhados.", "Testing the invalid condition at the start and leaving at once, avoiding nested ifs."]],
      ["lg-null", ["NULL e a lógica de três valores", "NULL and three-valued logic"], ["No SQL, NULL é \"desconhecido\": NULL = NULL não é verdadeiro. Dois valores não cobrem o mundo todo.", "In SQL, NULL is \"unknown\": NULL = NULL is not true. Two values do not cover the whole world."]],
      ["lg-prolog", ["Programação lógica (Prolog)", "Logic programming (Prolog)"], ["Você escreve fatos e regras e faz perguntas; o interpretador deduz a resposta.", "You write facts and rules and ask questions; the interpreter deduces the answer."]],
      ["lg-propertytest", ["Teste por propriedades", "Property-based testing"], ["Gera milhares de entradas aleatórias para tentar achar o contraexemplo de uma afirmação \"para todo\".", "Generates thousands of random inputs to try to find the counterexample of a \"for all\" claim."]],
    ],
  ),
  quiz("bk-lg-8-quiz", ["Quiz final: SAT e lógica na prática", "Final quiz: SAT and logic in practice"], [
    choice(["Uma fórmula em CNF é verdadeira quando…", "A CNF formula is true when…"], [["Todas as cláusulas têm pelo menos um literal verdadeiro", "All clauses have at least one true literal"], ["Uma cláusula é verdadeira", "One clause is true"], ["Todos os literais são verdadeiros", "All literals are true"], ["Nenhum literal é falso", "No literal is false"]], 0, ["E de vários OUs.", "An AND of several ORs."]),
    num(["Quantas atribuições a força bruta testa, no pior caso, para uma fórmula com 10 variáveis?", "How many assignments does brute force test, in the worst case, for a formula with 10 variables?"], 1024, ["2¹⁰ = 1024.", "2¹⁰ = 1024."]),
    choice(["O SAT foi o primeiro problema provado…", "SAT was the first problem proved…"], ["NP-completo", "impossível", "linear", "trivial"], 0, ["Cook, 1971.", "Cook, 1971."]),
    choice(["Para que se usam solucionadores SAT hoje?", "What are SAT solvers used for today?"], [["Verificar chips e resolver dependências de pacotes", "Verifying chips and resolving package dependencies"], ["Desenhar sites", "Designing websites"], ["Gravar vídeos", "Recording videos"], ["Nada prático", "Nothing practical"]], 0, ["Resolvem fórmulas com milhões de variáveis.", "They solve formulas with millions of variables."]),
    choice(["No SQL, o que vale ¦NULL = NULL¦?", "In SQL, what is ¦NULL = NULL¦?"], [["Desconhecido (não é verdadeiro)", "Unknown (not true)"], ["Verdadeiro", "True"], ["Falso sempre", "Always false"], ["Erro de sintaxe", "Syntax error"]], 0, ["Lógica de três valores.", "Three-valued logic."]),
    choice(["Qual destas práticas ajuda a evitar o bug da condição esquecida?", "Which of these practices helps avoid the forgotten-condition bug?"], [["Montar a tabela de casos", "Building the table of cases"], ["Escrever mais ifs aninhados", "Writing more nested ifs"], ["Remover o else", "Removing the else"], ["Usar só negações", "Using only negations"]], 0, ["Cada linha da tabela é um caso a tratar.", "Each row of the table is a case to handle."]),
  ], 24),
  prog(
    "bk-lg-8-solver",
    ["Um solucionador SAT por força bruta", "A brute-force SAT solver"],
    55,
    [r`Leia ¦v¦ (número de variáveis, de 1 a 4) e ¦c¦ (número de cláusulas), depois ¦c¦ linhas, cada uma com os literais da cláusula: um inteiro positivo ¦i¦ é a variável ¦i¦ e um negativo ¦-i¦ é a sua negação (ex.: ¦1 -2 3¦ = x1 ∨ ¬x2 ∨ x3). Teste as atribuições em ordem de ¦m = 0¦ até ¦2^v - 1¦, em que a variável ¦i¦ vale **verdadeiro** quando o bit ¦i-1¦ de ¦m¦ é 1 (ou seja, ¦(m // 2^(i-1)) % 2 == 1¦). Mostre ¦SAT¦ seguido de ¦i=V¦ ou ¦i=F¦ para cada variável (ex.: ¦SAT 1=V 2=F¦) para a **primeira** atribuição que satisfaz todas as cláusulas, ou ¦UNSAT¦ se nenhuma satisfaz.`, r`Read ¦v¦ (number of variables, from 1 to 4) and ¦c¦ (number of clauses), then ¦c¦ lines, each with the clause's literals: a positive integer ¦i¦ is variable ¦i¦ and a negative ¦-i¦ is its negation (e.g. ¦1 -2 3¦ = x1 ∨ ¬x2 ∨ x3). Test the assignments in order from ¦m = 0¦ to ¦2^v - 1¦, where variable ¦i¦ is **true** when bit ¦i-1¦ of ¦m¦ is 1 (that is, ¦(m // 2^(i-1)) % 2 == 1¦). Print ¦SAT¦ followed by ¦i=V¦ or ¦i=F¦ for each variable (e.g. ¦SAT 1=V 2=F¦) for the **first** assignment that satisfies all clauses, or ¦UNSAT¦ if none does.`],
    ["Para cada m, avalie cada cláusula: ela é verdadeira se algum literal é. A fórmula é verdadeira se todas as cláusulas são.", "For each m, evaluate each clause: it is true if some literal is. The formula is true if all clauses are."],
    [r`def valor(m: int, i: int) -> bool:
    # a variável i (1 a v) é verdadeira quando o bit i-1 de m vale 1
    return False


v = int(input())
c = int(input())
clausulas: list[list[int]] = []
for i in range(c):
    clausulas.append([int(t) for t in input().split()])
total = 1
for i in range(v):
    total = total * 2
achou = False
# teste m de 0 a total - 1 e mostre a primeira atribuição que satisfaz
print("UNSAT")
`, r`def valor(m: int, i: int) -> bool:
    # variable i (1 to v) is true when bit i-1 of m is 1
    return False


v = int(input())
c = int(input())
clausulas: list[list[int]] = []
for i in range(c):
    clausulas.append([int(t) for t in input().split()])
total = 1
for i in range(v):
    total = total * 2
achou = False
# test m from 0 to total - 1 and print the first satisfying assignment
print("UNSAT")
`],
    ["3\n3\n1 -2 3\n-1 2\n2 3\n", "2\n4\n1 2\n-1 2\n1 -2\n-1 -2\n", "1\n2\n1\n1\n"],
  ),
]);
