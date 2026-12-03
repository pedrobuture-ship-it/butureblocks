import { choice, mod, num, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 1: proposições e conectivos ───────── */
export const lg1 = mod("bk-lg-c1", ["1. Proposições e conectivos", "1. Propositions and connectives"], [
  page(
    "bk-lg-1-proposicoes",
    ["Verdadeiro ou falso, sem meio-termo", "True or false, nothing in between"],
    [
      r`
Todo ¦if¦ que você escreveu pergunta algo que só pode ter **duas respostas**: sim ou não. A **lógica** é a ciência de raciocinar com perguntas assim. Ela nasceu na Grécia com Aristóteles, ganhou álgebra com **George Boole** (1847) e, cem anos depois, virou os circuitos de todo computador.

## O que é uma proposição

Uma **proposição** é uma **afirmação que é verdadeira ou falsa**, mas nunca as duas coisas, nem nenhuma.

| Frase | Proposição? | Valor |
|---|---|---|
| "7 é primo" | sim | **verdadeiro** |
| "2 + 2 = 5" | sim | **falso** |
| "Que horas são?" | não: é pergunta | — |
| "Feche a porta!" | não: é ordem | — |
| "x > 3" | **ainda não**: depende de quanto vale x | (veremos nos predicados) |

Na programação, os dois valores têm nomes: ¦True¦ e ¦False¦ no Python, ¦1¦ e ¦0¦ no C (qualquer valor diferente de zero é "verdadeiro"), e o ¦ZF¦ e as outras *flags* do Assembly guardam o resultado de uma comparação. É o **tipo booleano**, em homenagem a Boole.

## As letras

Para falar de lógica sem se prender a exemplos, damos **letras** às proposições: ¦p¦ = "está chovendo", ¦q¦ = "levo guarda-chuva". E aí combinamos as letras.

## Os três conectivos básicos

| Símbolo | Nome | Em português | Em Python | Quando é verdadeiro |
|---|---|---|---|---|
| **¬p** | negação | "não p" | ¦not p¦ | quando p é falso |
| **p ∧ q** | conjunção | "p **e** q" | ¦p and q¦ | quando **os dois** são verdadeiros |
| **p ∨ q** | disjunção | "p **ou** q" | ¦p or q¦ | quando **pelo menos um** é verdadeiro |

Na prática, é o que você faz toda vez que escreve ¦if idade >= 18 and tem_documento:¦: duas proposições (¦idade >= 18¦ e ¦tem_documento¦) ligadas por um **E**.
`,
      r`
Every ¦if¦ you wrote asks something that can only have **two answers**: yes or no. **Logic** is the science of reasoning with questions like that. It was born in Greece with Aristotle, gained algebra with **George Boole** (1847) and, a hundred years later, became the circuits of every computer.

## What a proposition is

A **proposition** is a **statement that is true or false**, but never both, and never neither.

| Sentence | Proposition? | Value |
|---|---|---|
| "7 is prime" | yes | **true** |
| "2 + 2 = 5" | yes | **false** |
| "What time is it?" | no: it is a question | — |
| "Close the door!" | no: it is an order | — |
| "x > 3" | **not yet**: depends on what x is | (we will see in predicates) |

In programming, the two values have names: ¦True¦ and ¦False¦ in Python, ¦1¦ and ¦0¦ in C (any non-zero value is "true"), and Assembly's ¦ZF¦ and the other *flags* store the result of a comparison. This is the **boolean type**, named after Boole.

## The letters

To talk about logic without being tied to examples, we give **letters** to propositions: ¦p¦ = "it is raining", ¦q¦ = "I take an umbrella". And then we combine the letters.

## The three basic connectives

| Symbol | Name | In English | In Python | When it is true |
|---|---|---|---|---|
| **¬p** | negation | "not p" | ¦not p¦ | when p is false |
| **p ∧ q** | conjunction | "p **and** q" | ¦p and q¦ | when **both** are true |
| **p ∨ q** | disjunction | "p **or** q" | ¦p or q¦ | when **at least one** is true |

In practice, it is what you do every time you write ¦if age >= 18 and has_id:¦: two propositions (¦age >= 18¦ and ¦has_id¦) joined by an **AND**.
`,
    ],
    [
      ["lg-proposicao", ["Proposição", "Proposition"], ["Uma afirmação que é verdadeira ou falsa, nunca as duas e nunca nenhuma. Perguntas e ordens não são.", "A statement that is true or false, never both and never neither. Questions and orders are not."]],
      ["lg-booleano", ["Tipo booleano", "Boolean type"], ["O tipo de dado com só dois valores, verdadeiro e falso, em homenagem a George Boole.", "The data type with just two values, true and false, named after George Boole."]],
      ["lg-negacao", ["Negação (¬)", "Negation (¬)"], ["Inverte o valor: não p é verdadeiro quando p é falso.", "Flips the value: not p is true when p is false."]],
      ["lg-conjuncao", ["Conjunção (∧)", "Conjunction (∧)"], ["O E lógico: só é verdadeiro quando os dois lados são.", "The logical AND: only true when both sides are."]],
      ["lg-disjuncao", ["Disjunção (∨)", "Disjunction (∨)"], ["O OU lógico: é verdadeiro se pelo menos um dos lados é.", "The logical OR: true if at least one side is."]],
    ],
  ),
  page(
    "bk-lg-1-xor",
    ["O \"ou\" que exclui, e o curto-circuito", "The \"or\" that excludes, and short-circuiting"],
    [
      r`
## Dois significados para "ou"

Na conversa, "ou" tem dois sentidos:

- "Quer café **ou** chá?", normalmente você escolhe **um só**: é o ou **exclusivo**.
- "Preciso de login **ou** de uma chave de acesso": pode ter as duas, tudo bem: é o ou **inclusivo**.

A lógica separa os dois, para não deixar dúvida:

| p | q | p ∨ q (inclusivo) | p ⊕ q (**exclusivo**, XOR) |
|---|---|---|---|
| V | V | V | **F** |
| V | F | V | V |
| F | V | V | V |
| F | F | F | F |

O ∨ comum só é falso quando **os dois** são falsos. O **XOR** (¦⊕¦) é verdadeiro quando os dois valores são **diferentes**. No Python você o escreve como ¦p != q¦ (para booleanos) ou ¦p ^ q¦ (nos bits); em C, ¦p ^ q¦; no Assembly, ¦xor¦. Ele é famoso por um truque: ¦xor rax, rax¦ zera um registrador (qualquer valor "diferente de si mesmo" é zero).

## Curto-circuito: parar assim que já se sabe

O computador é preguiçoso, e isso é uma qualidade. Veja:

¦¦¦python
if x != 0 and 100 / x > 5:
    ...
¦¦¦

Se ¦x¦ vale 0, o primeiro lado (¦x != 0¦) é **falso**. Como um E com um lado falso é sempre falso, o Python **nem avalia** o lado direito. Isso evita a divisão por zero! É o **curto-circuito** (*short-circuit evaluation*):

- ¦A and B¦: se A é falso, o resultado é falso **sem olhar B**.
- ¦A or B¦: se A é verdadeiro, o resultado é verdadeiro **sem olhar B**.

Por isso a **ordem** das condições importa, e é um padrão de segurança muito usado: ¦if p != NULL && p->valor > 0¦ em C só acessa ¦p->valor¦ se o ponteiro não for nulo. Se você inverter, o programa trava.

Cuidado: o curto-circuito vale para ¦and¦ e ¦or¦, **não** para os operadores de bits ¦&¦ e ¦|¦, que sempre avaliam os dois lados.
`,
      r`
## Two meanings for "or"

In conversation, "or" has two senses:

- "Do you want coffee **or** tea?", normally you pick **just one**: it is the **exclusive** or.
- "I need a login **or** an access key": you may have both, that is fine: it is the **inclusive** or.

Logic separates the two, to leave no doubt:

| p | q | p ∨ q (inclusive) | p ⊕ q (**exclusive**, XOR) |
|---|---|---|---|
| T | T | T | **F** |
| T | F | T | T |
| F | T | T | T |
| F | F | F | F |

The ordinary ∨ is only false when **both** are false. **XOR** (¦⊕¦) is true when the two values are **different**. In Python you write it as ¦p != q¦ (for booleans) or ¦p ^ q¦ (on bits); in C, ¦p ^ q¦; in Assembly, ¦xor¦. It is famous for a trick: ¦xor rax, rax¦ zeroes a register (any value "different from itself" is zero).

## Short-circuit: stop as soon as you know

The computer is lazy, and that is a virtue. Look:

¦¦¦python
if x != 0 and 100 / x > 5:
    ...
¦¦¦

If ¦x¦ is 0, the first side (¦x != 0¦) is **false**. Since an AND with a false side is always false, Python **does not even evaluate** the right side. That avoids the division by zero! It is **short-circuit evaluation**:

- ¦A and B¦: if A is false, the result is false **without looking at B**.
- ¦A or B¦: if A is true, the result is true **without looking at B**.

That is why the **order** of conditions matters, and it is a widely used safety pattern: ¦if p != NULL && p->value > 0¦ in C only accesses ¦p->value¦ if the pointer is not null. Swap them and the program crashes.

Careful: short-circuiting applies to ¦and¦ and ¦or¦, **not** to the bitwise operators ¦&¦ and ¦|¦, which always evaluate both sides.
`,
    ],
    [
      ["lg-xor", ["XOR (ou exclusivo)", "XOR (exclusive or)"], ["Verdadeiro quando os dois valores são diferentes. Em Assembly, xor rax, rax zera o registrador.", "True when the two values differ. In Assembly, xor rax, rax zeroes the register."]],
      ["lg-curto", ["Curto-circuito", "Short-circuit"], ["Parar de avaliar assim que o resultado já é certo: false and X é falso sem olhar X.", "Stopping evaluation as soon as the result is certain: false and X is false without looking at X."]],
    ],
  ),
  quiz("bk-lg-1-quiz", ["Quiz: proposições e conectivos", "Quiz: propositions and connectives"], [
    choice(["Qual destas frases é uma proposição?", "Which of these sentences is a proposition?"], [["A Terra gira em torno do Sol.", "The Earth orbits the Sun."], ["Que dia é hoje?", "What day is it today?"], ["Feche a janela.", "Close the window."], ["Quem vem?", "Who is coming?"]], 0, ["Só afirmações têm valor verdadeiro ou falso.", "Only statements have a true or false value."]),
    choice(["Quando ¦p and q¦ é verdadeiro?", "When is ¦p and q¦ true?"], [["Quando os dois são verdadeiros", "When both are true"], ["Quando um deles é", "When one of them is"], ["Quando os dois são falsos", "When both are false"], ["Nunca", "Never"]], 0, ["O E é exigente.", "AND is demanding."]),
    choice(["Quando ¦p or q¦ é FALSO?", "When is ¦p or q¦ FALSE?"], [["Só quando os dois são falsos", "Only when both are false"], ["Quando um é falso", "When one is false"], ["Quando os dois são verdadeiros", "When both are true"], ["Sempre", "Always"]], 0, ["O OU só falha se nenhum lado salvar.", "OR only fails if neither side saves it."]),
    choice(["Quando XOR é verdadeiro?", "When is XOR true?"], [["Quando os dois valores são diferentes", "When the two values differ"], ["Quando os dois são iguais", "When the two are equal"], ["Quando os dois são verdadeiros", "When both are true"], ["Nunca", "Never"]], 0, ["V⊕V = F e F⊕F = F.", "T⊕T = F and F⊕F = F."]),
    choice(["Em ¦x != 0 and 100 / x > 5¦, por que ¦x = 0¦ não dá divisão por zero?", "In ¦x != 0 and 100 / x > 5¦, why does ¦x = 0¦ not cause a division by zero?"], [["Curto-circuito: o lado direito nem é avaliado", "Short-circuit: the right side is not even evaluated"], ["O Python esconde o erro", "Python hides the error"], ["Porque 0 é verdadeiro", "Because 0 is true"], ["Porque o E vira OU", "Because AND becomes OR"]], 0, ["Falso E qualquer coisa é falso.", "False AND anything is false."]),
    num(["Se ¦p¦ é verdadeiro e ¦q¦ é falso, quanto vale ¦p and q¦ (1 para V e 0 para F)?", "If ¦p¦ is true and ¦q¦ is false, what is ¦p and q¦ (1 for T and 0 for F)?"], 0, ["V ∧ F = F.", "T ∧ F = F."]),
  ], 24),
  prog(
    "bk-lg-1-conectivos",
    ["Avaliando conectivos", "Evaluating connectives"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ linhas. Cada uma começa com o conectivo ¦AND¦, ¦OR¦, ¦XOR¦ (seguidos de dois valores) ou ¦NOT¦ (seguido de um valor); os valores são ¦V¦ (verdadeiro) ou ¦F¦ (falso). Mostre o resultado, ¦V¦ ou ¦F¦, de cada linha.`, r`Read ¦n¦ and then ¦n¦ lines. Each starts with the connective ¦AND¦, ¦OR¦, ¦XOR¦ (followed by two values) or ¦NOT¦ (followed by one value); the values are ¦V¦ (true) or ¦F¦ (false). Print the result, ¦V¦ or ¦F¦, of each line.`],
    ["Converta \"V\" em True com parte == \"V\"; no fim, imprima \"V\" se o resultado for True e \"F\" caso contrário.", "Convert \"V\" into True with part == \"V\"; at the end, print \"V\" if the result is True and \"F\" otherwise."],
    [r`n = int(input())
for i in range(n):
    partes = input().split()
    op = partes[0]
    a = partes[1] == "V"
    resultado = a
    # para AND, OR e XOR, leia também o segundo valor; NOT usa só o primeiro
    if resultado:
        print("V")
    else:
        print("F")
`, r`n = int(input())
for i in range(n):
    partes = input().split()
    op = partes[0]
    a = partes[1] == "V"
    resultado = a
    # for AND, OR and XOR also read the second value; NOT only uses the first
    if resultado:
        print("V")
    else:
        print("F")
`],
    ["6\nAND V F\nOR V F\nXOR V V\nNOT V\nXOR F V\nAND V V\n", "4\nNOT F\nOR F F\nAND F F\nXOR F F\n", "2\nOR F V\nAND V F\n"],
  ),
]);

/* ───────── capítulo 2: tabelas-verdade ───────── */
export const lg2 = mod("bk-lg-c2", ["2. Tabelas-verdade", "2. Truth tables"], [
  page(
    "bk-lg-2-tabela",
    ["Testando todas as possibilidades", "Testing every possibility"],
    [
      r`
Como saber se uma condição está certa? Dá para **testar todos os casos possíveis**, porque cada proposição só tem dois valores. A **tabela-verdade** é exatamente isso: uma tabela com **uma linha para cada combinação** e uma coluna para o resultado.

## Quantas linhas?

Com **n** proposições, há **2ⁿ** combinações:

| Proposições | Linhas |
|---|---|
| 1 (p) | 2 |
| 2 (p, q) | 4 |
| 3 (p, q, r) | 8 |
| 10 | 1024 |
| 30 | mais de um bilhão |

Esse crescimento exponencial é um aviso importante: testar tudo é fácil para 3 variáveis e **impraticável para 50** (veremos isso no último capítulo).

## Como montar

Convenção: a primeira coluna alterna em blocos grandes, a última alterna a cada linha, e cada linha é uma combinação diferente. Para ¦p ∧ ¬q¦:

| p | q | ¬q | p ∧ ¬q |
|---|---|---|---|
| V | V | F | **F** |
| V | F | V | **V** |
| F | V | F | **F** |
| F | F | V | **F** |

A fórmula só é verdadeira em **um caso**: p verdadeiro e q falso. Repare que criamos uma **coluna intermediária** (¦¬q¦) para não se perder: fórmulas grandes são resolvidas **de dentro para fora**, uma operação por coluna. A **precedência** é: primeiro ¦¬¦, depois ¦∧¦, depois ¦∨¦ (como "×" antes de "+"). Na dúvida, use parênteses, sempre.

## A tabela na programação

Os testes automáticos do ButureBlocks fazem o mesmo em pequeno: dão **várias entradas** e conferem a saída de cada uma. Quando você testa uma função com os casos "zero", "negativo", "positivo", você está montando uma tabela-verdade da sua função. O erro típico (esquecer o caso do meio) é a linha que faltou.
`,
      r`
How do you know a condition is right? You can **test every possible case**, because each proposition has only two values. The **truth table** is exactly that: a table with **one row for each combination** and a column for the result.

## How many rows?

With **n** propositions, there are **2ⁿ** combinations:

| Propositions | Rows |
|---|---|
| 1 (p) | 2 |
| 2 (p, q) | 4 |
| 3 (p, q, r) | 8 |
| 10 | 1024 |
| 30 | over a billion |

That exponential growth is an important warning: testing everything is easy for 3 variables and **impractical for 50** (we will see this in the last chapter).

## How to build one

Convention: the first column alternates in big blocks, the last alternates every row, and each row is a different combination. For ¦p ∧ ¬q¦:

| p | q | ¬q | p ∧ ¬q |
|---|---|---|---|
| T | T | F | **F** |
| T | F | T | **T** |
| F | T | F | **F** |
| F | F | T | **F** |

The formula is only true in **one case**: p true and q false. Notice we created an **intermediate column** (¦¬q¦) so as not to get lost: big formulas are solved **from the inside out**, one operation per column. The **precedence** is: first ¦¬¦, then ¦∧¦, then ¦∨¦ (like "×" before "+"). When in doubt, use parentheses, always.

## The table in programming

ButureBlocks' automated tests do the same on a small scale: they give **several inputs** and check the output of each. When you test a function with the cases "zero", "negative", "positive", you are building a truth table of your function. The typical mistake (forgetting the middle case) is the missing row.
`,
    ],
    [
      ["lg-tabela", ["Tabela-verdade", "Truth table"], ["Uma tabela com uma linha para cada combinação de valores das proposições e o resultado da fórmula em cada uma.", "A table with one row for each combination of the propositions' values and the formula's result in each."]],
      ["lg-2n", ["2 elevado a n", "2 to the power n"], ["Com n proposições há 2ⁿ linhas: testar tudo é fácil com 3 variáveis e impraticável com 50.", "With n propositions there are 2ⁿ rows: testing everything is easy with 3 variables and impractical with 50."]],
      ["lg-precedencia", ["Precedência lógica", "Logical precedence"], ["A ordem de resolução: primeiro ¬, depois ∧, depois ∨. Na dúvida, use parênteses.", "The order of resolution: first ¬, then ∧, then ∨. When in doubt, use parentheses."]],
    ],
  ),
  page(
    "bk-lg-2-classes",
    ["Tautologia, contradição e contingência", "Tautology, contradiction and contingency"],
    [
      r`
Olhar a **coluna do resultado** de uma tabela-verdade já diz muito sobre a fórmula. Há três famílias:

| Tipo | A coluna do resultado | Exemplo | Em código |
|---|---|---|---|
| **Tautologia** | **sempre V** | p ∨ ¬p | uma condição que nunca falha |
| **Contradição** | **sempre F** | p ∧ ¬p | uma condição que nunca acontece |
| **Contingência** | **às vezes V, às vezes F** | p ∧ q | a imensa maioria das condições úteis |

## Por que isso importa para quem programa

- ¦if x > 5 or x <= 5:¦ é uma **tautologia**: o ¦if¦ entra sempre, a condição é **inútil** (e provavelmente um erro de lógica).
- ¦if x > 5 and x < 3:¦ é uma **contradição**: o bloco **jamais executa**, é código morto. Compiladores avisam sobre isso.
- Um bom ¦if¦ é uma **contingência**: depende dos dados.

Os dois primeiros são **bugs silenciosos clássicos**: o programa roda, não dá erro, mas faz a coisa errada. Escrever a tabela (ou testar os casos) revela.

## Equivalência: duas fórmulas, mesma tabela

Duas fórmulas são **equivalentes** (¦≡¦) quando suas colunas de resultado são **idênticas**, linha a linha. Isso é muito útil: dá para **trocar** uma fórmula complicada por uma equivalente mais simples e **ter certeza** de que o programa continua igual.

¦¦¦text
p  q | ¬(p ∧ q) | ¬p ∨ ¬q
V  V |     F     |    F
V  F |     V     |    V
F  V |     V     |    V
F  F |     V     |    V
¦¦¦

As duas colunas coincidem: ¦¬(p ∧ q) ≡ ¬p ∨ ¬q¦. É a famosa **lei de De Morgan**, a que mais se usa no dia a dia (capítulo seguinte).

## Satisfazível?

Uma fórmula é **satisfazível** se **existe pelo menos uma linha V**. Uma contradição **não** é satisfazível; uma tautologia e uma contingência são. Descobrir se uma fórmula é satisfazível é um dos problemas mais famosos da computação (o **SAT**, capítulo 8).
`,
      r`
Looking at the **result column** of a truth table already says a lot about the formula. There are three families:

| Type | The result column | Example | In code |
|---|---|---|---|
| **Tautology** | **always T** | p ∨ ¬p | a condition that never fails |
| **Contradiction** | **always F** | p ∧ ¬p | a condition that never happens |
| **Contingency** | **sometimes T, sometimes F** | p ∧ q | the vast majority of useful conditions |

## Why this matters for programmers

- ¦if x > 5 or x <= 5:¦ is a **tautology**: the ¦if¦ always enters, the condition is **useless** (and probably a logic mistake).
- ¦if x > 5 and x < 3:¦ is a **contradiction**: the block **never runs**, it is dead code. Compilers warn about it.
- A good ¦if¦ is a **contingency**: it depends on the data.

The first two are classic **silent bugs**: the program runs, gives no error, but does the wrong thing. Writing the table (or testing the cases) reveals it.

## Equivalence: two formulas, same table

Two formulas are **equivalent** (¦≡¦) when their result columns are **identical**, row by row. This is very useful: you can **swap** a complicated formula for a simpler equivalent and **be sure** the program stays the same.

¦¦¦text
p  q | ¬(p ∧ q) | ¬p ∨ ¬q
T  T |     F     |    F
T  F |     T     |    T
F  T |     T     |    T
F  F |     T     |    T
¦¦¦

The two columns match: ¦¬(p ∧ q) ≡ ¬p ∨ ¬q¦. That is the famous **De Morgan's law**, the one most used day to day (next chapter).

## Satisfiable?

A formula is **satisfiable** if **at least one row is T**. A contradiction is **not** satisfiable; a tautology and a contingency are. Finding out whether a formula is satisfiable is one of the most famous problems in computing (**SAT**, chapter 8).
`,
    ],
    [
      ["lg-tautologia", ["Tautologia", "Tautology"], ["Fórmula sempre verdadeira, como p ∨ ¬p. Num if, é uma condição inútil.", "A formula that is always true, like p ∨ ¬p. In an if, it is a useless condition."]],
      ["lg-contradicao", ["Contradição", "Contradiction"], ["Fórmula sempre falsa, como p ∧ ¬p. Num if, o bloco nunca executa.", "A formula that is always false, like p ∧ ¬p. In an if, the block never runs."]],
      ["lg-contingencia", ["Contingência", "Contingency"], ["Fórmula que é verdadeira em algumas linhas e falsa em outras: depende dos dados.", "A formula that is true on some rows and false on others: it depends on the data."]],
      ["lg-equivalencia", ["Equivalência lógica (≡)", "Logical equivalence (≡)"], ["Duas fórmulas com a mesma coluna de resultado: dá para trocar uma pela outra sem mudar nada.", "Two formulas with the same result column: you can swap one for the other without changing anything."]],
      ["lg-satisfazivel", ["Satisfazível", "Satisfiable"], ["Fórmula com pelo menos uma linha verdadeira. Decidir isso para fórmulas grandes é o problema SAT.", "A formula with at least one true row. Deciding this for big formulas is the SAT problem."]],
    ],
  ),
  quiz("bk-lg-2-quiz", ["Quiz: tabelas-verdade", "Quiz: truth tables"], [
    num(["Quantas linhas tem a tabela-verdade de uma fórmula com 3 proposições?", "How many rows does the truth table of a formula with 3 propositions have?"], 8, ["2³ = 8.", "2³ = 8."]),
    num(["E com 5 proposições?", "And with 5 propositions?"], 32, ["2⁵ = 32.", "2⁵ = 32."]),
    choice(["¦p ∨ ¬p¦ é…", "¦p ∨ ¬p¦ is…"], [["Uma tautologia", "A tautology"], ["Uma contradição", "A contradiction"], ["Uma contingência", "A contingency"], ["Impossível de saber", "Impossible to know"]], 0, ["Ou p vale, ou ¬p vale: sempre verdadeiro.", "Either p holds or ¬p holds: always true."]),
    choice(["O que há de errado em ¦if x > 5 and x < 3:¦?", "What is wrong with ¦if x > 5 and x < 3:¦?"], [["É uma contradição: o bloco nunca executa", "It is a contradiction: the block never runs"], ["É uma tautologia", "It is a tautology"], ["Falta um else", "An else is missing"], ["Nada", "Nothing"]], 0, ["Nenhum x é maior que 5 e menor que 3.", "No x is greater than 5 and less than 3."]),
    choice(["Quando duas fórmulas são equivalentes?", "When are two formulas equivalent?"], [["Quando têm a mesma coluna de resultado", "When they have the same result column"], ["Quando têm o mesmo tamanho", "When they have the same length"], ["Quando usam as mesmas letras", "When they use the same letters"], ["Nunca", "Never"]], 0, ["Linha a linha, os resultados são iguais.", "Row by row, the results are equal."]),
    order(["Ponha em ordem de resolução (precedência) em ¦p ∨ q ∧ ¬r¦:", "Put in resolution order (precedence) in ¦p ∨ q ∧ ¬r¦:"], [["¬r (negação)", "¬r (negation)"], ["q ∧ (¬r) (conjunção)", "q ∧ (¬r) (conjunction)"], ["p ∨ (…) (disjunção)", "p ∨ (…) (disjunction)"]], ["Primeiro ¬, depois ∧, depois ∨.", "First ¬, then ∧, then ∨."]),
  ], 24),
  prog(
    "bk-lg-2-gerar",
    ["Gerando a tabela-verdade", "Generating the truth table"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ nomes de conectivos entre ¦AND¦, ¦OR¦, ¦XOR¦, ¦IMPLICA¦ (p → q), ¦SSE¦ (p ↔ q) e ¦NAND¦. Para cada um, mostre o nome e depois as 4 linhas da tabela, na ordem ¦V V¦, ¦V F¦, ¦F V¦, ¦F F¦, cada linha no formato ¦p q r¦ (r é o resultado, ¦V¦ ou ¦F¦). ¦IMPLICA¦ só é falso quando p é verdadeiro e q é falso; ¦SSE¦ é verdadeiro quando p e q são iguais.`, r`Read ¦n¦ and then ¦n¦ connective names among ¦AND¦, ¦OR¦, ¦XOR¦, ¦IMPLICA¦ (p → q), ¦SSE¦ (p ↔ q) and ¦NAND¦. For each, print the name and then the 4 rows of the table, in the order ¦V V¦, ¦V F¦, ¦F V¦, ¦F F¦, each row in the format ¦p q r¦ (r is the result, ¦V¦ or ¦F¦). ¦IMPLICA¦ is only false when p is true and q is false; ¦SSE¦ is true when p and q are equal.`],
    ["Escreva uma função aplicar(op, a, b) que devolve um bool. XOR é a != b, SSE é a == b, IMPLICA é (not a) or b.", "Write a function aplicar(op, a, b) that returns a bool. XOR is a != b, SSE is a == b, IMPLICA is (not a) or b."],
    [r`def aplicar(op: str, a: bool, b: bool) -> bool:
    # devolva o resultado de op sobre a e b
    return False


def letra(x: bool) -> str:
    if x:
        return "V"
    return "F"


n = int(input())
for i in range(n):
    op = input().strip()
    print(op)
    for a in [True, False]:
        for b in [True, False]:
            print(letra(a), letra(b), letra(aplicar(op, a, b)))
`, r`def aplicar(op: str, a: bool, b: bool) -> bool:
    # return the result of op on a and b
    return False


def letra(x: bool) -> str:
    if x:
        return "V"
    return "F"


n = int(input())
for i in range(n):
    op = input().strip()
    print(op)
    for a in [True, False]:
        for b in [True, False]:
            print(letra(a), letra(b), letra(aplicar(op, a, b)))
`],
    ["2\nAND\nIMPLICA\n", "3\nXOR\nSSE\nNAND\n", "1\nOR\n"],
  ),
  prog(
    "bk-lg-2-classificar",
    ["Classificando fórmulas", "Classifying formulas"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ colunas de resultado de tabelas-verdade, cada uma como uma sequência de ¦V¦ e ¦F¦ (ex.: ¦VFFV¦). Para cada uma mostre ¦TAUTOLOGIA¦ se tiver só ¦V¦, ¦CONTRADICAO¦ se tiver só ¦F¦, ou ¦CONTINGENCIA¦ nos outros casos, seguido da quantidade de ¦V¦ (ex.: ¦CONTINGENCIA 2¦).`, r`Read ¦n¦ and then ¦n¦ result columns of truth tables, each as a sequence of ¦V¦ and ¦F¦ (e.g. ¦VFFV¦). For each print ¦TAUTOLOGIA¦ if it has only ¦V¦, ¦CONTRADICAO¦ if it has only ¦F¦, or ¦CONTINGENCIA¦ otherwise, followed by the number of ¦V¦ (e.g. ¦CONTINGENCIA 2¦).`],
    ["Conte os V com coluna.count(\"V\"). Compare com o tamanho da coluna.", "Count the Vs with coluna.count(\"V\"). Compare with the column's length."],
    [r`n = int(input())
for i in range(n):
    coluna = input().strip()
    verdadeiros = coluna.count("V")
    tipo = "CONTINGENCIA"
    # decida entre TAUTOLOGIA, CONTRADICAO e CONTINGENCIA
    print(tipo, verdadeiros)
`, r`n = int(input())
for i in range(n):
    coluna = input().strip()
    verdadeiros = coluna.count("V")
    tipo = "CONTINGENCIA"
    # decide between TAUTOLOGIA, CONTRADICAO and CONTINGENCIA
    print(tipo, verdadeiros)
`],
    ["4\nVVVV\nFFFF\nVFFV\nFVVVVVVV\n", "2\nV\nF\n", "3\nVFVFVFVF\nFFFFFFFV\nVVVVVVVV\n"],
  ),
]);

/* ───────── capítulo 3: implicação e De Morgan ───────── */
export const lg3 = mod("bk-lg-c3", ["3. Se… então, e De Morgan", "3. If… then, and De Morgan"], [
  page(
    "bk-lg-3-implicacao",
    ["A implicação: a mais confusa e a mais importante", "Implication: the most confusing and the most important"],
    [
      r`
"**Se** estiver chovendo, **então** levo guarda-chuva." É a **implicação** (ou condicional), escrita ¦p → q¦. Ela aparece em toda promessa, regra e teorema. Mas a sua tabela-verdade parece estranha de primeira:

| p (chove) | q (levo) | p → q |
|---|---|---|
| V | V | **V** (cumpri a promessa) |
| V | F | **F** (quebrei a promessa) |
| F | V | **V** |
| F | F | **V** |

A **única** linha falsa é "p verdadeiro e q falso". O que intriga são as duas últimas: se **não** chove, eu levo ou não o guarda-chuva e **a promessa não foi quebrada**. Quem promete "se chover, levo" não disse nada sobre o dia seco. Por isso, **quando p é falso, a implicação é verdadeira**: ela é "**vazia**" (*vacuously true*).

## A implicação é só um "ou" disfarçado

¦p → q¦ é **equivalente** a ¦¬p ∨ q¦. Confira: só é falso quando ¬p é falso (p verdadeiro) **e** q é falso. No código: ¦if not p or q:¦. É assim que você escreve uma **regra** como "se o usuário é menor de idade, ele precisa de autorização" (¦not menor or autorizado¦).

## Três primos da implicação

Dada ¦p → q¦ ("se chove, levo guarda-chuva"):

| Nome | Fórmula | Frase | Equivale à original? |
|---|---|---|---|
| **Conversa** | q → p | "se levo, então chove" | **não** |
| **Inversa** | ¬p → ¬q | "se não chove, não levo" | **não** |
| **Contrapositiva** | ¬q → ¬p | "se não levo, então não chove" | **sim** |

A **contrapositiva** diz **a mesma coisa** da original, só que de trás para frente. A conversa e a inversa são **erros comuns de raciocínio**: "se é um quadrado, então é um retângulo" é verdade, mas "se é um retângulo, então é um quadrado" é falso.

## O "se e somente se"

¦p ↔ q¦ (bicondicional, "p **se e somente se** q") diz que p e q **têm sempre o mesmo valor**: vale ida e volta. No Python: ¦p == q¦. Definições matemáticas são bicondicionais: "um número é par **se e somente se** o resto da divisão por 2 é zero".
`,
      r`
"**If** it is raining, **then** I take an umbrella." That is **implication** (or conditional), written ¦p → q¦. It shows up in every promise, rule and theorem. But its truth table looks strange at first:

| p (rains) | q (I take) | p → q |
|---|---|---|
| T | T | **T** (I kept the promise) |
| T | F | **F** (I broke the promise) |
| F | T | **T** |
| F | F | **T** |

The **only** false row is "p true and q false". What puzzles people are the last two: if it **does not** rain, I take the umbrella or not and **the promise was not broken**. Whoever promises "if it rains, I take it" said nothing about a dry day. So **when p is false, the implication is true**: it is "**vacuously**" true.

## Implication is just a disguised "or"

¦p → q¦ is **equivalent** to ¦¬p ∨ q¦. Check: it is only false when ¬p is false (p true) **and** q is false. In code: ¦if not p or q:¦. That is how you write a **rule** like "if the user is a minor, they need authorisation" (¦not minor or authorised¦).

## Three cousins of implication

Given ¦p → q¦ ("if it rains, I take an umbrella"):

| Name | Formula | Sentence | Equivalent to the original? |
|---|---|---|---|
| **Converse** | q → p | "if I take it, then it rains" | **no** |
| **Inverse** | ¬p → ¬q | "if it does not rain, I do not take it" | **no** |
| **Contrapositive** | ¬q → ¬p | "if I do not take it, then it does not rain" | **yes** |

The **contrapositive** says **the same thing** as the original, just backwards. The converse and the inverse are **common reasoning errors**: "if it is a square, then it is a rectangle" is true, but "if it is a rectangle, then it is a square" is false.

## The "if and only if"

¦p ↔ q¦ (biconditional, "p **if and only if** q") says that p and q **always have the same value**: it holds both ways. In Python: ¦p == q¦. Mathematical definitions are biconditionals: "a number is even **if and only if** the remainder of dividing by 2 is zero".
`,
    ],
    [
      ["lg-implicacao", ["Implicação (→)", "Implication (→)"], ["\"Se p então q\": só é falsa quando p é verdadeira e q é falsa. Equivale a ¬p ∨ q.", "\"If p then q\": only false when p is true and q is false. Equivalent to ¬p ∨ q."]],
      ["lg-vazia", ["Verdade vazia", "Vacuous truth"], ["Quando p é falso, \"se p então q\" é verdadeira: ninguém quebrou a promessa.", "When p is false, \"if p then q\" is true: nobody broke the promise."]],
      ["lg-contrapositiva", ["Contrapositiva", "Contrapositive"], ["De p → q sai ¬q → ¬p, que diz exatamente a mesma coisa. A conversa e a inversa não.", "From p → q comes ¬q → ¬p, which says exactly the same thing. The converse and inverse do not."]],
      ["lg-bicondicional", ["Bicondicional (↔)", "Biconditional (↔)"], ["\"p se e somente se q\": p e q têm sempre o mesmo valor. Em Python, p == q.", "\"p if and only if q\": p and q always have the same value. In Python, p == q."]],
    ],
  ),
  page(
    "bk-lg-3-demorgan",
    ["As leis de De Morgan", "De Morgan's laws"],
    [
      r`
Dois séculos atrás, **Augustus De Morgan** notou como a **negação atravessa** um E ou um OU, e as duas leis dele são provavelmente as que você **mais usará** em código.

## As leis

- **¬(p ∧ q) ≡ ¬p ∨ ¬q**: "não (A e B)" é "(não A) ou (não B)".
- **¬(p ∨ q) ≡ ¬p ∧ ¬q**: "não (A ou B)" é "(não A) e (não B)".

Em português: **nega-se cada parte e troca-se o E pelo OU** (e vice-versa).

## No dia a dia

"Não é verdade que (está frio **e** chovendo)" quer dizer "**ou** não está frio, **ou** não está chovendo". Aprovado em duas matérias? "Reprovou **em alguma** = **não** (passou em todas)".

## Na programação

Quando você quer uma condição de **saída** de um laço:

¦¦¦python
# continue enquanto NÃO (achou OU acabou)
while not (achou or acabou):
    ...

# De Morgan: o mesmo, sem o "not" por fora
while not achou and not acabou:
    ...
¦¦¦

Ou ao **inverter** um ¦if¦ para sair cedo:

¦¦¦python
# antes
if x >= 0 and x <= 100:
    processar(x)

# fora do intervalo (De Morgan): x < 0 or x > 100
if x < 0 or x > 100:
    return
¦¦¦

Repare no que acontece com as comparações: negar ¦>=¦ dá ¦<¦, negar ¦<=¦ dá ¦>¦, negar ¦==¦ dá ¦!=¦. Errar a negação de um intervalo é uma das **causas mais comuns de bug** (o clássico *off by one* nos limites).

## Outras equivalências úteis

| Lei | Fórmula |
|---|---|
| Dupla negação | ¬¬p ≡ p |
| Comutativa | p ∧ q ≡ q ∧ p |
| Distributiva | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r) |
| Absorção | p ∨ (p ∧ q) ≡ p |
| Idempotência | p ∧ p ≡ p |

A **absorção** é um bom exemplo de simplificação: ¦if x > 0 or (x > 0 and y > 0)¦ é só ¦if x > 0¦. Teste com a tabela.
`,
      r`
Two centuries ago, **Augustus De Morgan** noticed how **negation passes through** an AND or an OR, and his two laws are probably the ones you will **use most** in code.

## The laws

- **¬(p ∧ q) ≡ ¬p ∨ ¬q**: "not (A and B)" is "(not A) or (not B)".
- **¬(p ∨ q) ≡ ¬p ∧ ¬q**: "not (A or B)" is "(not A) and (not B)".

In English: **negate each part and swap the AND for the OR** (and vice versa).

## In everyday life

"It is not true that (it is cold **and** raining)" means "**either** it is not cold, **or** it is not raining". Passed two subjects? "Failed **at some** = **not** (passed all)".

## In programming

When you want a loop's **exit** condition:

¦¦¦python
# keep going while NOT (found OR finished)
while not (found or finished):
    ...

# De Morgan: the same, without the outer "not"
while not found and not finished:
    ...
¦¦¦

Or when **inverting** an ¦if¦ to leave early:

¦¦¦python
# before
if x >= 0 and x <= 100:
    process(x)

# outside the range (De Morgan): x < 0 or x > 100
if x < 0 or x > 100:
    return
¦¦¦

Notice what happens to the comparisons: negating ¦>=¦ gives ¦<¦, negating ¦<=¦ gives ¦>¦, negating ¦==¦ gives ¦!=¦. Getting the negation of a range wrong is one of the **most common causes of bugs** (the classic *off by one* at the limits).

## Other useful equivalences

| Law | Formula |
|---|---|
| Double negation | ¬¬p ≡ p |
| Commutative | p ∧ q ≡ q ∧ p |
| Distributive | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r) |
| Absorption | p ∨ (p ∧ q) ≡ p |
| Idempotence | p ∧ p ≡ p |

**Absorption** is a good example of simplification: ¦if x > 0 or (x > 0 and y > 0)¦ is just ¦if x > 0¦. Test it with the table.
`,
    ],
    [
      ["lg-demorgan", ["Leis de De Morgan", "De Morgan's laws"], ["A negação atravessa E e OU trocando um pelo outro: ¬(p∧q) ≡ ¬p∨¬q e ¬(p∨q) ≡ ¬p∧¬q.", "Negation passes through AND and OR swapping one for the other: ¬(p∧q) ≡ ¬p∨¬q and ¬(p∨q) ≡ ¬p∧¬q."]],
      ["lg-absorcao", ["Absorção e simplificação", "Absorption and simplification"], ["p ∨ (p ∧ q) ≡ p: parte da condição é redundante e pode ser cortada sem mudar o programa.", "p ∨ (p ∧ q) ≡ p: part of the condition is redundant and can be cut without changing the program."]],
      ["lg-offbyone", ["Erro de um (off by one)", "Off by one"], ["O bug de errar o limite por uma unidade, quase sempre ao negar um intervalo (> vs >=).", "The bug of missing the limit by one unit, almost always when negating a range (> vs >=)."]],
    ],
  ),
  quiz("bk-lg-3-quiz", ["Quiz: implicação e De Morgan", "Quiz: implication and De Morgan"], [
    choice(["Quando ¦p → q¦ é falsa?", "When is ¦p → q¦ false?"], [["Quando p é verdadeiro e q é falso", "When p is true and q is false"], ["Quando p é falso", "When p is false"], ["Quando os dois são falsos", "When both are false"], ["Nunca", "Never"]], 0, ["É a única linha falsa: promessa quebrada.", "It is the only false row: a broken promise."]),
    choice(["¦p → q¦ equivale a…", "¦p → q¦ is equivalent to…"], [["¬p ∨ q", "¬p ∨ q"], ["p ∧ ¬q", "p ∧ ¬q"], ["q → p", "q → p"], ["¬p ∧ q", "¬p ∧ q"]], 0, ["Só falha com p verdadeiro e q falso.", "It only fails with p true and q false."]),
    choice(["Qual das três é equivalente a \"se chove, levo guarda-chuva\"?", "Which of the three is equivalent to \"if it rains, I take an umbrella\"?"], [["Se não levo guarda-chuva, não chove (contrapositiva)", "If I do not take an umbrella, it is not raining (contrapositive)"], ["Se levo guarda-chuva, chove (conversa)", "If I take an umbrella, it rains (converse)"], ["Se não chove, não levo (inversa)", "If it does not rain, I do not take it (inverse)"], ["Nenhuma", "None"]], 0, ["A contrapositiva sempre equivale.", "The contrapositive always is equivalent."]),
    choice(["Pela lei de De Morgan, ¦not (a and b)¦ é o mesmo que…", "By De Morgan's law, ¦not (a and b)¦ is the same as…"], [["not a or not b", "not a or not b"], ["not a and not b", "not a and not b"], ["a or b", "a or b"], ["not a or b", "not a or b"]], 0, ["Nega-se cada parte e troca-se o E pelo OU.", "Negate each part and swap AND for OR."]),
    choice(["Qual é a negação de ¦x >= 0 and x <= 100¦?", "What is the negation of ¦x >= 0 and x <= 100¦?"], [["x < 0 or x > 100", "x < 0 or x > 100"], ["x < 0 and x > 100", "x < 0 and x > 100"], ["x <= 0 or x >= 100", "x <= 0 or x >= 100"], ["x > 0 or x < 100", "x > 0 or x < 100"]], 0, ["Nega cada comparação e troca o and por or.", "Negate each comparison and swap and for or."]),
    choice(["A frase \"se é quadrado, então é retângulo\" é verdadeira. E \"se é retângulo, então é quadrado\"?", "The sentence \"if it is a square, then it is a rectangle\" is true. And \"if it is a rectangle, then it is a square\"?"], [["Falsa: é a conversa, que não equivale à original", "False: it is the converse, which is not equivalent to the original"], ["Verdadeira também", "True too"], ["Impossível saber", "Impossible to know"], ["Verdadeira se o retângulo for grande", "True if the rectangle is big"]], 0, ["Conversa ≠ original.", "Converse ≠ original."]),
  ], 24),
  prog(
    "bk-lg-3-condicional",
    ["A implicação e seus três primos", "Implication and its three cousins"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ linhas ¦p q¦ (cada um ¦V¦ ou ¦F¦). Para cada uma mostre quatro valores, separados por espaço, na ordem: a **condicional** ¦p → q¦, a **conversa** ¦q → p¦, a **inversa** ¦¬p → ¬q¦ e a **contrapositiva** ¦¬q → ¬p¦. Cada valor é ¦V¦ ou ¦F¦. (Note que a primeira e a última sempre coincidem.)`, r`Read ¦n¦ and then ¦n¦ lines ¦p q¦ (each ¦V¦ or ¦F¦). For each one print four values, space-separated, in this order: the **conditional** ¦p → q¦, the **converse** ¦q → p¦, the **inverse** ¦¬p → ¬q¦ and the **contrapositive** ¦¬q → ¬p¦. Each value is ¦V¦ or ¦F¦. (Note that the first and the last always match.)`],
    ["Crie uma função implica(a, b) que devolve (not a) or b e use-a quatro vezes com os argumentos certos.", "Create a function implica(a, b) returning (not a) or b and use it four times with the right arguments."],
    [r`def implica(a: bool, b: bool) -> bool:
    # a -> b
    return True


def letra(x: bool) -> str:
    if x:
        return "V"
    return "F"


n = int(input())
for i in range(n):
    partes = input().split()
    p = partes[0] == "V"
    q = partes[1] == "V"
    # condicional, conversa, inversa e contrapositiva
    print(letra(implica(p, q)))
`, r`def implica(a: bool, b: bool) -> bool:
    # a -> b
    return True


def letra(x: bool) -> str:
    if x:
        return "V"
    return "F"


n = int(input())
for i in range(n):
    partes = input().split()
    p = partes[0] == "V"
    q = partes[1] == "V"
    # conditional, converse, inverse and contrapositive
    print(letra(implica(p, q)))
`],
    ["4\nV V\nV F\nF V\nF F\n", "2\nV F\nF V\n", "1\nF F\n"],
  ),
]);

/* ───────── capítulo 4: álgebra booleana e bits ───────── */
export const lg4 = mod("bk-lg-c4", ["4. Álgebra booleana e bits", "4. Boolean algebra and bits"], [
  page(
    "bk-lg-4-algebra",
    ["Fazendo contas com V e F", "Doing arithmetic with T and F"],
    [
      r`
Em 1847, o inglês **George Boole** teve uma ideia: **tratar a lógica como álgebra**. Se V vale **1** e F vale **0**, os conectivos viram operações:

| Lógica | Álgebra booleana | Como número |
|---|---|---|
| p ∧ q (E) | p · q | **multiplicação**: 1·1 = 1, todo o resto 0 |
| p ∨ q (OU) | p + q | **soma**, mas 1 + 1 = 1 |
| ¬p (NÃO) | p̄ | 1 − p |

Isso permite **calcular** com lógica, e simplificar fórmulas como se fossem equações. Um dos exemplos mais úteis é o que chamamos de **leis da álgebra booleana**:

| Lei | E | OU |
|---|---|---|
| **Identidade** | p · 1 = p | p + 0 = p |
| **Dominação** | p · 0 = 0 | p + 1 = 1 |
| **Idempotência** | p · p = p | p + p = p |
| **Complemento** | p · p̄ = 0 | p + p̄ = 1 |
| **Absorção** | p · (p + q) = p | p + p · q = p |

Cada linha tem duas versões simétricas, trocando 0↔1 e E↔OU: é o **princípio da dualidade**.

## Simplificando de verdade

Dê um exemplo concreto: ¦(p ∧ q) ∨ (p ∧ ¬q)¦.

1. Coloque o ¦p¦ em evidência (distributiva): ¦p ∧ (q ∨ ¬q)¦.
2. Complemento: ¦q ∨ ¬q = V¦.
3. Identidade: ¦p ∧ V = p¦.

A fórmula inteira vale só ¦p¦! No código, ¦if (idade >= 18 and tem_doc) or (idade >= 18 and not tem_doc)¦ é o mesmo que ¦if idade >= 18¦. Simplificar ¦if¦s é **tirar condições mortas**, e elas costumam esconder o bug.

## O que o programador leva disso

- Um ¦if¦ cheio de ¦and¦, ¦or¦ e ¦not¦ pode ser **simplificado e conferido** com a tabela.
- É a base do **projeto de circuitos digitais**: menos portas lógicas, mais barato e mais rápido (próximo capítulo).
- Em bancos de dados, o ¦WHERE¦ de uma consulta é uma fórmula booleana, e os otimizadores a reescrevem com estas leis.
`,
      r`
In 1847, the Englishman **George Boole** had an idea: **treat logic as algebra**. If T is **1** and F is **0**, the connectives become operations:

| Logic | Boolean algebra | As a number |
|---|---|---|
| p ∧ q (AND) | p · q | **multiplication**: 1·1 = 1, all else 0 |
| p ∨ q (OR) | p + q | **addition**, but 1 + 1 = 1 |
| ¬p (NOT) | p̄ | 1 − p |

This lets you **calculate** with logic, and simplify formulas as if they were equations. One of the most useful examples is what we call the **laws of boolean algebra**:

| Law | AND | OR |
|---|---|---|
| **Identity** | p · 1 = p | p + 0 = p |
| **Domination** | p · 0 = 0 | p + 1 = 1 |
| **Idempotence** | p · p = p | p + p = p |
| **Complement** | p · p̄ = 0 | p + p̄ = 1 |
| **Absorption** | p · (p + q) = p | p + p · q = p |

Each line has two symmetric versions, swapping 0↔1 and AND↔OR: this is the **principle of duality**.

## Really simplifying

Take a concrete example: ¦(p ∧ q) ∨ (p ∧ ¬q)¦.

1. Factor out ¦p¦ (distributive): ¦p ∧ (q ∨ ¬q)¦.
2. Complement: ¦q ∨ ¬q = T¦.
3. Identity: ¦p ∧ T = p¦.

The whole formula is just ¦p¦! In code, ¦if (age >= 18 and has_id) or (age >= 18 and not has_id)¦ is the same as ¦if age >= 18¦. Simplifying ¦if¦s is **removing dead conditions**, and they often hide the bug.

## What a programmer takes from this

- An ¦if¦ full of ¦and¦, ¦or¦ and ¦not¦ can be **simplified and checked** with the table.
- It is the basis of **digital circuit design**: fewer logic gates, cheaper and faster (next chapter).
- In databases, a query's ¦WHERE¦ is a boolean formula, and optimisers rewrite it with these laws.
`,
    ],
    [
      ["lg-boole", ["Álgebra booleana", "Boolean algebra"], ["A lógica tratada como álgebra: V é 1, F é 0, E é multiplicação, OU é soma (com 1+1=1).", "Logic treated as algebra: T is 1, F is 0, AND is multiplication, OR is addition (with 1+1=1)."]],
      ["lg-dualidade", ["Dualidade", "Duality"], ["Cada lei vale também trocando 0↔1 e E↔OU.", "Each law also holds when swapping 0↔1 and AND↔OR."]],
      ["lg-simplificar", ["Simplificação lógica", "Logical simplification"], ["Reescrever uma condição com as leis da álgebra para obter outra, equivalente e menor.", "Rewriting a condition with the laws of algebra to obtain another, equivalent and shorter."]],
    ],
  ),
  page(
    "bk-lg-4-bits",
    ["Lógica bit a bit: máscaras e flags", "Bit-by-bit logic: masks and flags"],
    [
      r`
Um número inteiro é uma fila de **bits**, e cada bit é um valor lógico. Os operadores **bit a bit** aplicam E, OU, XOR e NÃO **em cada posição ao mesmo tempo**:

¦¦¦text
  1100 1010   (202)
& 1111 0000   (240)   AND: fica só onde os dois têm 1
= 1100 0000   (192)

  1100 1010
| 0000 1111   OR: fica onde algum tem 1
= 1100 1111

  1100 1010
^ 1111 1111   XOR: inverte onde a máscara tem 1
= 0011 0101
¦¦¦

| Operador | C e Python | Assembly |
|---|---|---|
| E bit a bit | ¦a & b¦ | ¦and¦ |
| OU bit a bit | ¦a \| b¦ | ¦or¦ |
| XOR | ¦a ^ b¦ | ¦xor¦ |
| NÃO | ¦~a¦ | ¦not¦ |
| deslocar | ¦a << n¦, ¦a >> n¦ | ¦shl¦, ¦shr¦ |

Atenção a duas confusões clássicas: **¦&&¦ é o E lógico** (em C) e **¦&¦ é o bit a bit**: ¦5 && 2¦ vale 1 (os dois são "verdadeiros"), mas ¦5 & 2¦ vale **0** (¦101¦ e ¦010¦ não têm bit em comum).

## Máscaras: o que cada operação faz

| Quero… | Faço | Exemplo |
|---|---|---|
| **ler** um bit | ¦x & (1 << n)¦ | o bit 3 está ligado? |
| **ligar** um bit | ¦x \| (1 << n)¦ | marcar uma flag |
| **desligar** um bit | ¦x & ~(1 << n)¦ | tirar uma flag |
| **inverter** um bit | ¦x ^ (1 << n)¦ | alternar (liga/desliga) |

É assim que se guardam **muitas respostas sim/não num só número**: as permissões ¦rwx¦ do Unix (¦4+2+1¦) são três bits; as **flags** do Assembly (¦ZF¦, ¦CF¦) são bits de um registrador; os jogos guardam "este botão está pressionado?" em bits.

## O XOR e a distância de Hamming

Contar quantos bits **diferem** entre dois números é contar os ¦1¦ de ¦a ^ b¦, a chamada **distância de Hamming**. É a base de **códigos de correção de erros**: um bit trocado durante a transmissão aparece como um ¦1¦ a mais no XOR.

E uma curiosidade do XOR: ¦a ^ a = 0¦ e ¦a ^ 0 = a¦, o que permite **trocar duas variáveis sem uma terceira**:

¦¦¦python
a = a ^ b
b = a ^ b
a = a ^ b
¦¦¦
`,
      r`
An integer is a row of **bits**, and each bit is a logical value. **Bitwise** operators apply AND, OR, XOR and NOT **to every position at the same time**:

¦¦¦text
  1100 1010   (202)
& 1111 0000   (240)   AND: stays only where both have 1
= 1100 0000   (192)

  1100 1010
| 0000 1111   OR: stays where either has 1
= 1100 1111

  1100 1010
^ 1111 1111   XOR: flips where the mask has 1
= 0011 0101
¦¦¦

| Operator | C and Python | Assembly |
|---|---|---|
| bitwise AND | ¦a & b¦ | ¦and¦ |
| bitwise OR | ¦a \| b¦ | ¦or¦ |
| XOR | ¦a ^ b¦ | ¦xor¦ |
| NOT | ¦~a¦ | ¦not¦ |
| shift | ¦a << n¦, ¦a >> n¦ | ¦shl¦, ¦shr¦ |

Beware of two classic confusions: **¦&&¦ is the logical AND** (in C) and **¦&¦ is the bitwise one**: ¦5 && 2¦ is 1 (both are "true"), but ¦5 & 2¦ is **0** (¦101¦ and ¦010¦ share no bit).

## Masks: what each operation does

| I want to… | I do | Example |
|---|---|---|
| **read** a bit | ¦x & (1 << n)¦ | is bit 3 on? |
| **set** a bit | ¦x \| (1 << n)¦ | mark a flag |
| **clear** a bit | ¦x & ~(1 << n)¦ | remove a flag |
| **toggle** a bit | ¦x ^ (1 << n)¦ | switch (on/off) |

That is how **many yes/no answers are stored in a single number**: Unix's ¦rwx¦ permissions (¦4+2+1¦) are three bits; Assembly's **flags** (¦ZF¦, ¦CF¦) are bits of a register; games store "is this button pressed?" in bits.

## XOR and Hamming distance

Counting how many bits **differ** between two numbers is counting the ¦1¦s of ¦a ^ b¦, the so-called **Hamming distance**. It is the basis of **error-correcting codes**: a bit flipped during transmission shows up as an extra ¦1¦ in the XOR.

And a curiosity of XOR: ¦a ^ a = 0¦ and ¦a ^ 0 = a¦, which lets you **swap two variables without a third**:

¦¦¦python
a = a ^ b
b = a ^ b
a = a ^ b
¦¦¦
`,
    ],
    [
      ["lg-bitwise", ["Operadores bit a bit", "Bitwise operators"], ["&, |, ^ e ~ aplicam E, OU, XOR e NÃO em cada bit ao mesmo tempo. Não confundir & com &&.", "&, |, ^ and ~ apply AND, OR, XOR and NOT to every bit at once. Do not confuse & with &&."]],
      ["lg-mascara", ["Máscara de bits", "Bit mask"], ["Um número usado com & | ^ para ler, ligar, desligar ou inverter bits específicos.", "A number used with & | ^ to read, set, clear or toggle specific bits."]],
      ["lg-flags", ["Flags", "Flags"], ["Vários sim/não guardados nos bits de um só número, como permissões rwx e as flags do Assembly.", "Several yes/no values stored in the bits of a single number, like rwx permissions and Assembly flags."]],
      ["lg-hamming", ["Distância de Hamming", "Hamming distance"], ["Quantos bits diferem entre dois números: a quantidade de 1 em a ^ b. Base dos códigos de correção de erros.", "How many bits differ between two numbers: the count of 1s in a ^ b. Basis of error-correcting codes."]],
    ],
  ),
  quiz("bk-lg-4-quiz", ["Quiz: álgebra booleana e bits", "Quiz: boolean algebra and bits"], [
    choice(["Na álgebra booleana, o que é ¦p · 0¦ (E com falso)?", "In boolean algebra, what is ¦p · 0¦ (AND with false)?"], ["p", "0", "1", "p̄"], 1, ["Dominação: qualquer coisa E falso é falso.", "Domination: anything AND false is false."]),
    choice(["A fórmula ¦(p ∧ q) ∨ (p ∧ ¬q)¦ se simplifica para…", "The formula ¦(p ∧ q) ∨ (p ∧ ¬q)¦ simplifies to…"], ["q", "p", "p ∧ q", "V"], 1, ["Põe-se p em evidência e q ∨ ¬q vale V.", "Factor out p, and q ∨ ¬q is T."]),
    num(["Quanto vale ¦12 & 10¦ (¦1100¦ e ¦1010¦)?", "What is ¦12 & 10¦ (¦1100¦ and ¦1010¦)?"], 8, ["1100 & 1010 = 1000 = 8.", "1100 & 1010 = 1000 = 8."]),
    num(["Quanto vale ¦12 ^ 10¦?", "What is ¦12 ^ 10¦?"], 6, ["1100 ^ 1010 = 0110 = 6.", "1100 ^ 1010 = 0110 = 6."]),
    choice(["Qual expressão LIGA o bit 2 de ¦x¦?", "Which expression SETS bit 2 of ¦x¦?"], ["x & (1 << 2)", "x | (1 << 2)", "x ^ 2", "x >> 2"], 1, ["OU com a máscara liga o bit.", "OR with the mask sets the bit."]),
    choice(["O que o ¦xor eax, eax¦ faz?", "What does ¦xor eax, eax¦ do?"], [["Zera o registrador", "Zeroes the register"], ["Dobra o valor", "Doubles the value"], ["Inverte os bits", "Flips the bits"], ["Nada", "Nothing"]], 0, ["a ^ a = 0.", "a ^ a = 0."]),
  ], 24),
  prog(
    "bk-lg-4-contas",
    ["Operações bit a bit e distância de Hamming", "Bitwise operations and Hamming distance"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ linhas ¦a b¦ (inteiros de 0 a 255). Para cada uma mostre ¦and=X or=Y xor=Z dist=D¦, onde ¦X¦, ¦Y¦ e ¦Z¦ são os resultados dos operadores bit a bit ¦&¦, ¦|¦ e ¦^¦, e ¦D¦ é a **distância de Hamming** (quantos bits diferem, ou seja, quantos ¦1¦ há em ¦a ^ b¦).`, r`Read ¦n¦ and then ¦n¦ lines ¦a b¦ (integers from 0 to 255). For each one print ¦and=X or=Y xor=Z dist=D¦, where ¦X¦, ¦Y¦ and ¦Z¦ are the results of the bitwise operators ¦&¦, ¦|¦ and ¦^¦, and ¦D¦ is the **Hamming distance** (how many bits differ, i.e. how many ¦1¦s are in ¦a ^ b¦).`],
    ["Para contar os 1: enquanto x > 0, some x % 2 e faça x = x // 2.", "To count the 1s: while x > 0, add x % 2 and do x = x // 2."],
    [r`def contar_uns(x: int) -> int:
    # conte os bits 1 de x
    return 0


n = int(input())
for i in range(n):
    partes = input().split()
    a = int(partes[0])
    b = int(partes[1])
    # calcule and, or, xor e a distância
    print("and=" + str(a), "or=" + str(b), "xor=" + str(a), "dist=" + str(contar_uns(a)))
`, r`def contar_uns(x: int) -> int:
    # count the 1 bits of x
    return 0


n = int(input())
for i in range(n):
    partes = input().split()
    a = int(partes[0])
    b = int(partes[1])
    # compute and, or, xor and the distance
    print("and=" + str(a), "or=" + str(b), "xor=" + str(a), "dist=" + str(contar_uns(a)))
`],
    ["3\n12 10\n255 0\n202 240\n", "2\n7 7\n1 128\n", "1\n170 85\n"],
  ),
]);
