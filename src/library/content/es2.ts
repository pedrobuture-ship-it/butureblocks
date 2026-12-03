import { choice, mod, num, page, prog, quiz, r } from "../h";

/* ───────── capítulo 5: testes ───────── */
export const es5 = mod("bk-es-c5", ["5. Testes de software", "5. Software testing"], [
  page(
    "bk-es-5-testes",
    ["Por que testar, e o que testar", "Why test, and what to test"],
    [
      r`
Todo programador testa: roda o programa, digita uns valores e vê se "parece certo". O problema é que isso é **lento, manual e esquecível**. Um **teste automatizado** é **código que verifica outro código**, e roda sozinho em segundos, quantas vezes você quiser. Você já usa isso: os exercícios do ButureBlocks são corrigidos por **testes automáticos** (uma entrada e a saída esperada).

## Por que vale o esforço

- **Rede de segurança**: com testes, dá para **mudar o código sem medo**. Se algo quebrar, o teste avisa **na hora**, não o cliente na semana seguinte.
- **Documentação viva**: um teste mostra **como a função deve ser usada** e o que ela promete.
- **Projeto melhor**: código difícil de testar costuma ser acoplado demais (capítulo 3). Testar obriga a pensar em peças pequenas.
- **Menos depuração**: achar um bug com um teste que falha é muito mais rápido do que caçar na mão.

Mas atenção ao que o teste **prova**: ele mostra que o programa funciona **naquele caso**, **nunca que não há bugs**. Cada teste é um exemplo; o ∀ ("para todas as entradas") é impossível de testar por inteiro.

## A anatomia de um teste: Preparar, Agir, Verificar

¦¦¦python
def test_frete_acima_de_1kg():
    pedido = Pedido(peso_kg=2)          # preparar (arrange)
    valor = calcular_frete(pedido)      # agir      (act)
    assert valor == 18                  # verificar (assert)
¦¦¦

Um bom teste é:

- **Rápido** (milissegundos), para rodar a cada mudança;
- **Independente** (não depende de outro teste nem da ordem);
- **Repetível** (mesmo resultado sempre, sem depender da hora, da internet ou do acaso);
- **Claro**: o nome diz **o que** está sendo verificado, e quando falha, o motivo é óbvio.

## O que testar: os casos de borda

Os bugs moram nas **fronteiras**. Para uma função que recebe uma idade, teste o **meio** (30), as **bordas** (0, 17, 18, 130) e o **absurdo** (−1, 200, texto). Para listas: vazia, com um elemento, com muitos, com repetidos. É a mesma ideia da tabela-verdade do livro de Lógica: **cada linha que você esquece é um bug em potencial**.

## Quando um teste falha

Um teste que falha significa uma de **duas coisas**: o **código** está errado, ou o **teste** está errado (ou o requisito mudou). Nunca "conserte" apagando o teste sem entender por quê. Um teste que **às vezes passa e às vezes falha** sem mudar nada (um teste **instável**, *flaky*) é pior que nenhum: ensina o time a **ignorar a cor vermelha**.
`,
      r`
Every programmer tests: runs the program, types a few values and sees if it "looks right". The problem is that this is **slow, manual and forgettable**. An **automated test** is **code that checks other code**, and runs by itself in seconds, as many times as you want. You already use this: ButureBlocks' exercises are graded by **automatic tests** (an input and the expected output).

## Why it is worth the effort

- **Safety net**: with tests, you can **change code without fear**. If something breaks, the test tells you **right away**, not the customer the following week.
- **Living documentation**: a test shows **how the function should be used** and what it promises.
- **Better design**: code that is hard to test is usually too coupled (chapter 3). Testing forces you to think in small pieces.
- **Less debugging**: finding a bug with a failing test is much faster than hunting by hand.

But beware of what a test **proves**: it shows the program works **in that case**, **never that there are no bugs**. Each test is one example; the ∀ ("for all inputs") is impossible to test in full.

## The anatomy of a test: Arrange, Act, Assert

¦¦¦python
def test_shipping_over_1kg():
    order = Order(weight_kg=2)          # arrange
    value = compute_shipping(order)     # act
    assert value == 18                  # assert
¦¦¦

A good test is:

- **Fast** (milliseconds), to run on every change;
- **Independent** (does not depend on another test or on the order);
- **Repeatable** (same result always, not depending on the time, the internet or chance);
- **Clear**: the name says **what** is being checked, and when it fails, the reason is obvious.

## What to test: the edge cases

Bugs live at the **borders**. For a function that receives an age, test the **middle** (30), the **edges** (0, 17, 18, 130) and the **absurd** (−1, 200, text). For lists: empty, with one element, with many, with duplicates. It is the same idea as the truth table in the Logic book: **each row you forget is a potential bug**.

## When a test fails

A failing test means **one of two things**: the **code** is wrong, or the **test** is wrong (or the requirement changed). Never "fix" it by deleting the test without understanding why. A test that **sometimes passes and sometimes fails** without changing anything (a **flaky** test) is worse than none: it teaches the team to **ignore the red colour**.
`,
    ],
    [
      ["es-testeauto", ["Teste automatizado", "Automated test"], ["Código que verifica outro código, rodando sozinho a cada mudança. É a rede de segurança para mudar sem medo.", "Code that checks other code, running by itself on every change. It is the safety net for changing without fear."]],
      ["es-aaa", ["Preparar, agir, verificar", "Arrange, act, assert"], ["A anatomia de um teste: montar o cenário, executar o que se testa e conferir o resultado.", "The anatomy of a test: set up the scenario, run what is being tested and check the result."]],
      ["es-borda", ["Casos de borda", "Edge cases"], ["Os valores nas fronteiras (0, 17, 18; lista vazia) onde moram os bugs.", "The values at the borders (0, 17, 18; empty list) where bugs live."]],
      ["es-flaky", ["Teste instável (flaky)", "Flaky test"], ["Um teste que às vezes passa e às vezes falha sem mudar nada, e ensina o time a ignorar o vermelho.", "A test that sometimes passes and sometimes fails without any change, teaching the team to ignore red."]],
    ],
  ),
  page(
    "bk-es-5-piramide",
    ["A pirâmide, TDD, mocks e cobertura", "The pyramid, TDD, mocks and coverage"],
    [
      r`
## A pirâmide de testes

Há testes de **tamanhos** diferentes, e o equilíbrio importa:

| Tipo | Testa | Velocidade | Quantidade ideal |
|---|---|---|---|
| **Unitário** | uma função ou classe, isolada | milissegundos | **muitos** (a base) |
| **Integração** | várias peças juntas (código + banco, duas APIs) | segundos | alguns |
| **Ponta a ponta** (E2E) | o sistema inteiro, como o usuário (navegador de verdade) | minutos | **poucos** (o topo) |

É uma **pirâmide** porque os de cima são **mais lentos, caros e frágeis**: um teste E2E falha por mil motivos (a rede, uma animação, um botão que mudou de lugar). A pirâmide invertida (poucos unitários, muitos E2E) é o "cone de sorvete": tudo demora e quebra a toda hora.

## Dublês: testar sem depender do mundo

Como testar o envio de e-mail sem **mandar e-mails de verdade**? Usa-se um **dublê** (*test double*), um substituto: um **falso** em memória no lugar do banco, um **mock** que registra "fui chamado com tal argumento" no lugar do serviço de e-mail. Isso só é possível quando o código **recebe suas dependências** (inversão de dependência, do capítulo 3). Cuidado para não exagerar: um teste cheio de mocks verifica que **o mock funciona**, não o sistema.

## TDD: o teste primeiro

No **desenvolvimento guiado por testes** (*Test-Driven Development*), o ciclo é:

1. 🔴 **Vermelho**: escreva um teste para o que ainda **não existe**; ele falha.
2. 🟢 **Verde**: escreva o **mínimo de código** para o teste passar.
3. 🔵 **Refatore**: melhore o código **mantendo os testes verdes**.

Vantagens: o requisito vira teste **antes** de virar código; você nunca escreve código sem propósito; sobra uma boa suíte de testes. Nem todo time usa TDD à risca, mas **"escrever o teste que reproduz o bug antes de corrigi-lo"** é um hábito que todo mundo deveria ter.

## Cobertura: quanto do código os testes executam

A **cobertura** (*coverage*) é a **porcentagem de linhas** (ou ramos) executadas pelos testes.

¦¦¦text
cobertura = linhas executadas por algum teste / total de linhas × 100
¦¦¦

Ela mostra **o que ninguém testa**: as linhas em vermelho no relatório são risco puro. Mas cuidado com a **armadilha**: 100% de cobertura **não significa** que o código está certo, só que **foi executado**. Um teste sem nenhum ¦assert¦ dá cobertura sem verificar nada. Cobertura é um **detector de buracos**, não um **certificado de qualidade**. Quando uma métrica vira meta, deixa de ser boa métrica (a **lei de Goodhart**).

## Outras formas de testar

- **Teste de regressão**: garantir que o que funcionava **continua funcionando** (toda a suíte faz isso).
- **Teste de propriedades**: gerar milhares de entradas aleatórias e verificar uma regra geral ("ordenar duas vezes dá o mesmo que uma").
- **Teste de carga**: quantos usuários aguenta?
- **Teste manual exploratório**: um humano curioso acha o que a automação não imaginou.
`,
      r`
## The test pyramid

There are tests of different **sizes**, and the balance matters:

| Type | Tests | Speed | Ideal quantity |
|---|---|---|---|
| **Unit** | one function or class, isolated | milliseconds | **many** (the base) |
| **Integration** | several pieces together (code + database, two APIs) | seconds | some |
| **End to end** (E2E) | the whole system, as the user (a real browser) | minutes | **few** (the top) |

It is a **pyramid** because those at the top are **slower, costlier and more fragile**: an E2E test fails for a thousand reasons (the network, an animation, a button that moved). The inverted pyramid (few unit tests, many E2E) is the "ice cream cone": everything is slow and breaks all the time.

## Doubles: testing without depending on the world

How do you test sending an email without **sending real emails**? You use a **test double**, a substitute: an in-memory **fake** in place of the database, a **mock** that records "I was called with such-and-such argument" in place of the email service. This is only possible when the code **receives its dependencies** (dependency inversion, from chapter 3). Careful not to overdo it: a test full of mocks verifies that **the mock works**, not the system.

## TDD: the test first

In **Test-Driven Development**, the cycle is:

1. 🔴 **Red**: write a test for what **does not exist yet**; it fails.
2. 🟢 **Green**: write the **minimum code** for the test to pass.
3. 🔵 **Refactor**: improve the code **keeping the tests green**.

Advantages: the requirement becomes a test **before** becoming code; you never write code without purpose; a good test suite is left over. Not every team uses TDD strictly, but **"writing the test that reproduces the bug before fixing it"** is a habit everyone should have.

## Coverage: how much of the code the tests run

**Coverage** is the **percentage of lines** (or branches) executed by the tests.

¦¦¦text
coverage = lines executed by some test / total lines × 100
¦¦¦

It shows **what nobody tests**: the lines in red on the report are pure risk. But beware the **trap**: 100% coverage **does not mean** the code is right, only that it **was executed**. A test with no ¦assert¦ gives coverage without verifying anything. Coverage is a **hole detector**, not a **quality certificate**. When a metric becomes a target, it stops being a good metric (**Goodhart's law**).

## Other ways of testing

- **Regression testing**: ensuring that what worked **still works** (the whole suite does this).
- **Property-based testing**: generating thousands of random inputs and checking a general rule ("sorting twice gives the same as once").
- **Load testing**: how many users can it handle?
- **Exploratory manual testing**: a curious human finds what automation did not imagine.
`,
    ],
    [
      ["es-piramide", ["Pirâmide de testes", "Test pyramid"], ["Muitos testes unitários na base, alguns de integração e poucos ponta a ponta no topo, que são lentos e frágeis.", "Many unit tests at the base, some integration tests and few end-to-end at the top, which are slow and fragile."]],
      ["es-mock", ["Dublê e mock", "Test double and mock"], ["Um substituto (falso, mock) para uma dependência, para testar sem usar o banco ou o e-mail de verdade.", "A substitute (fake, mock) for a dependency, to test without using the real database or email."]],
      ["es-tdd", ["TDD", "TDD"], ["Vermelho, verde, refatorar: escrever o teste que falha, o mínimo para passar e depois melhorar mantendo verde.", "Red, green, refactor: write the failing test, the minimum to pass, then improve while staying green."]],
      ["es-cobertura", ["Cobertura de testes", "Test coverage"], ["A porcentagem do código que os testes executam. Detecta buracos, mas não prova qualidade.", "The percentage of the code the tests run. It detects holes, but does not prove quality."]],
      ["es-regressao", ["Teste de regressão", "Regression test"], ["Garante que o que já funcionava continua funcionando depois de uma mudança.", "Ensures that what already worked still works after a change."]],
    ],
  ),
  quiz("bk-es-5-quiz", ["Quiz: testes", "Quiz: testing"], [
    choice(["Um teste automatizado prova que…", "An automated test proves that…"], [["O código funciona naquele caso", "The code works in that case"], ["Não há bugs", "There are no bugs"], ["O código é bonito", "The code is beautiful"], ["O cliente vai gostar", "The customer will like it"]], 0, ["Cada teste é um exemplo, nunca uma prova geral.", "Each test is an example, never a general proof."]),
    choice(["Na anatomia de um teste, qual é a sigla de 3 passos?", "In a test's anatomy, what are the 3 steps?"], [["Preparar, agir, verificar", "Arrange, act, assert"], ["Ler, escrever, apagar", "Read, write, delete"], ["Compilar, rodar, parar", "Compile, run, stop"], ["Pensar, errar, chorar", "Think, fail, cry"]], 0, ["Arrange, Act, Assert.", "Arrange, Act, Assert."]),
    choice(["Qual tipo de teste deve existir em MAIOR quantidade (a base da pirâmide)?", "Which type of test should exist in the GREATEST quantity (the pyramid's base)?"], ["Unitário", "Integração", "Ponta a ponta", "Manual"], 0, ["São rápidos, baratos e estáveis.", "They are fast, cheap and stable."]),
    choice(["Qual é a ordem do ciclo do TDD?", "What is the order of the TDD cycle?"], [["Vermelho, verde, refatorar", "Red, green, refactor"], ["Verde, vermelho, apagar", "Green, red, delete"], ["Refatorar, vermelho, verde", "Refactor, red, green"], ["Código, deploy, teste", "Code, deploy, test"]], 0, ["Primeiro o teste que falha.", "First the failing test."]),
    num(["Um programa tem 40 linhas e os testes executam 30 delas. Qual a cobertura em %?", "A program has 40 lines and the tests run 30 of them. What is the coverage in %?"], 75, ["30 ÷ 40 = 75%.", "30 ÷ 40 = 75%."]),
    choice(["Por que 100% de cobertura não garante um código correto?", "Why does 100% coverage not guarantee correct code?"], [["Ela só mostra que as linhas foram executadas, não que o resultado foi verificado", "It only shows the lines were run, not that the result was checked"], ["Porque 100% é impossível", "Because 100% is impossible"], ["Porque cobertura mede velocidade", "Because coverage measures speed"], ["Garante, sim", "It does guarantee"]], 0, ["Sem assert, cobre sem verificar.", "Without assert, it covers without checking."]),
  ], 24),
  prog(
    "bk-es-5-cobertura",
    ["Calculando a cobertura", "Computing coverage"],
    36,
    [r`Leia ¦L¦ (o total de linhas do programa, numeradas de 1 a ¦L¦), depois ¦t¦ e depois ¦t¦ linhas, uma por teste, com os números das linhas que o teste executou (separados por espaço; a linha pode vir vazia). Uma linha conta uma vez, mesmo que vários testes a executem. Mostre ¦cobertura: P%¦ (¦P = cobertas * 100 // L¦) e depois ¦nao cobertas: ¦ com os números das linhas **não cobertas** em ordem crescente separados por espaço, ou ¦nao cobertas: nenhuma¦.`, r`Read ¦L¦ (the program's total lines, numbered 1 to ¦L¦), then ¦t¦ and then ¦t¦ lines, one per test, with the numbers of the lines that test executed (space-separated; the line may come empty). A line counts once, even if several tests run it. Print ¦cobertura: P%¦ (¦P = covered * 100 // L¦) and then ¦nao cobertas: ¦ with the numbers of the **uncovered** lines in increasing order separated by spaces, or ¦nao cobertas: nenhuma¦.`],
    ["Uma lista de bools do tamanho L. Para cada número visto, marque a posição numero - 1. Depois conte e liste as que ficaram falsas.", "A list of bools of size L. For each number seen, mark position number - 1. Then count and list the ones left false."],
    [r`total = int(input())
t = int(input())
coberta: list[bool] = []
for i in range(total):
    coberta.append(False)
for i in range(t):
    numeros = input().split()
    # marque as linhas executadas por este teste
cobertas = 0
nao: list[str] = []
# conte as cobertas, liste as não cobertas e troque cobertas pela porcentagem (inteira) do total
print("cobertura: " + str(cobertas) + "%")
if len(nao) == 0:
    print("nao cobertas: nenhuma")
else:
    print("nao cobertas: " + " ".join(nao))
`, r`total = int(input())
t = int(input())
coberta: list[bool] = []
for i in range(total):
    coberta.append(False)
for i in range(t):
    numeros = input().split()
    # mark the lines run by this test
cobertas = 0
nao: list[str] = []
# count the covered ones, list the uncovered ones and replace cobertas with the (integer) percentage of the total
print("cobertura: " + str(cobertas) + "%")
if len(nao) == 0:
    print("nao cobertas: nenhuma")
else:
    print("nao cobertas: " + " ".join(nao))
`],
    ["10\n3\n1 2 3 4\n3 4 5 6\n1 2\n", "5\n2\n1 2 3 4 5\n1\n", "4\n1\n\n"],
  ),
]);

/* ───────── capítulo 6: qualidade de código ───────── */
export const es6 = mod("bk-es-c6", ["6. Qualidade, refatoração e revisão", "6. Quality, refactoring and review"], [
  page(
    "bk-es-6-qualidade",
    ["Código que dá gosto de ler", "Code that is a pleasure to read"],
    [
      r`
Computadores não se importam se o código é bonito. **Pessoas** se importam, porque passam a maior parte do tempo **lendo** código, o seu e o dos outros. Um código de qualidade é aquele que a próxima pessoa **entende rápido e muda com segurança**.

## Nomes que contam a história

- ❌ ¦d¦, ¦tmp¦, ¦dados2¦, ¦processar()¦
- ✅ ¦dias_ate_vencimento¦, ¦pedidos_pendentes¦, ¦calcular_frete()¦

Um nome deve dizer **o que é** ou **o que faz**. Se precisa de um comentário para explicar a variável, o nome está errado. Funções são **verbos**, variáveis e classes são **substantivos**; booleanos soam como perguntas (¦esta_ativo¦, ¦tem_permissao¦).

## Funções pequenas, com um assunto

Uma função deve **fazer uma coisa**, e fazê-la bem. Se você precisa escrever "e" para descrevê-la ("valida **e** salva **e** envia e-mail"), são três funções. Funções curtas são fáceis de **nomear, testar e reutilizar**.

## Comentários: o porquê, não o quê

¦¦¦python
# ❌ soma 1 ao contador
contador += 1

# ✅ a API conta a partir de 1, mas o nosso vetor começa em 0
indice = posicao_api - 1
¦¦¦

O código diz **o que** faz; o comentário deve dizer **por quê** (uma decisão não óbvia, uma armadilha, um link). Comentário **desatualizado é pior que nenhum**: mente.

## Cheiros de código (*code smells*)

Sinais de que algo **pode** estar errado (não são bugs, mas dão pistas):

| Cheiro | Sintoma | Direção |
|---|---|---|
| **Função gigante** | 200 linhas, dez ¦if¦s aninhados | quebrar em funções menores |
| **Código duplicado** | a mesma regra em três lugares | extrair para um lugar só (DRY) |
| **Muitos parâmetros** | uma função com 8 argumentos | agrupar em um objeto |
| **Números mágicos** | ¦if status == 3¦ | dar nome: ¦STATUS_CANCELADO¦ |
| **Aninhamento fundo** | ¦if¦ dentro de ¦if¦ dentro de ¦for¦ | retorno antecipado (*guard clauses*) |
| **Código morto** | trechos que nunca executam | apagar (o git guarda) |

## Complexidade ciclomática

Quão difícil é **entender e testar** uma função? Uma medida clássica é a **complexidade ciclomática**: **1 + o número de pontos de decisão** (¦if¦, ¦elif¦, ¦for¦, ¦while¦, ¦and¦, ¦or¦, ¦except¦…). Ela também diz **quantos casos de teste** são necessários para cobrir todos os caminhos.

| Complexidade | Leitura |
|---|---|
| 1 a 5 | simples |
| 6 a 10 | moderada: atenção |
| acima de 10 | **alta**: difícil de testar, bom candidato a dividir |

## Ferramentas que ajudam

- **Formatador** (*formatter*): deixa o estilo igual para todos, sem discussão (o ButureBlocks tem um).
- **Linter**: aponta variáveis não usadas, erros prováveis e cheiros. Roda sozinho, antes da revisão.
- **Convenções do time**: um guia de estilo comum vale mais que o "melhor" estilo.
`,
      r`
Computers do not care whether the code is pretty. **People** do, because they spend most of their time **reading** code, their own and others'. Quality code is code that the next person **understands quickly and changes safely**.

## Names that tell the story

- ❌ ¦d¦, ¦tmp¦, ¦data2¦, ¦process()¦
- ✅ ¦days_until_due¦, ¦pending_orders¦, ¦compute_shipping()¦

A name must say **what it is** or **what it does**. If it needs a comment to explain the variable, the name is wrong. Functions are **verbs**, variables and classes are **nouns**; booleans sound like questions (¦is_active¦, ¦has_permission¦).

## Small functions, one subject

A function should **do one thing**, and do it well. If you need to write "and" to describe it ("validates **and** saves **and** sends email"), it is three functions. Short functions are easy to **name, test and reuse**.

## Comments: the why, not the what

¦¦¦python
# ❌ adds 1 to the counter
counter += 1

# ✅ the API counts from 1, but our array starts at 0
index = api_position - 1
¦¦¦

The code says **what** it does; the comment must say **why** (a non-obvious decision, a trap, a link). An **outdated comment is worse than none**: it lies.

## Code smells

Signs that something **may** be wrong (not bugs, but clues):

| Smell | Symptom | Direction |
|---|---|---|
| **Giant function** | 200 lines, ten nested ¦if¦s | split into smaller functions |
| **Duplicated code** | the same rule in three places | extract to one place (DRY) |
| **Many parameters** | a function with 8 arguments | group into an object |
| **Magic numbers** | ¦if status == 3¦ | give it a name: ¦STATUS_CANCELLED¦ |
| **Deep nesting** | ¦if¦ inside ¦if¦ inside ¦for¦ | early return (*guard clauses*) |
| **Dead code** | pieces that never run | delete (git keeps it) |

## Cyclomatic complexity

How hard is a function to **understand and test**? A classic measure is **cyclomatic complexity**: **1 + the number of decision points** (¦if¦, ¦elif¦, ¦for¦, ¦while¦, ¦and¦, ¦or¦, ¦except¦…). It also says **how many test cases** are needed to cover all paths.

| Complexity | Reading |
|---|---|
| 1 to 5 | simple |
| 6 to 10 | moderate: attention |
| above 10 | **high**: hard to test, a good candidate to split |

## Tools that help

- **Formatter**: makes the style the same for everyone, with no argument (ButureBlocks has one).
- **Linter**: points out unused variables, probable errors and smells. It runs by itself, before the review.
- **Team conventions**: a common style guide is worth more than the "best" style.
`,
    ],
    [
      ["es-nomes", ["Bons nomes", "Good names"], ["Um nome diz o que algo é ou faz; funções são verbos, variáveis são substantivos, booleanos soam como perguntas.", "A name says what something is or does; functions are verbs, variables are nouns, booleans sound like questions."]],
      ["es-cheiro", ["Cheiro de código", "Code smell"], ["Um sinal (função gigante, duplicação, números mágicos) de que algo pode estar errado, sem ser um bug.", "A sign (giant function, duplication, magic numbers) that something may be wrong, without being a bug."]],
      ["es-ciclomatica", ["Complexidade ciclomática", "Cyclomatic complexity"], ["1 mais o número de pontos de decisão (if, for, while, and, or...). Mede a dificuldade de entender e testar.", "1 plus the number of decision points (if, for, while, and, or...). Measures how hard it is to understand and test."]],
      ["es-numeromagico", ["Número mágico", "Magic number"], ["Um valor solto no código (status == 3) sem nome. Dê um nome: STATUS_CANCELADO.", "A loose value in the code (status == 3) with no name. Give it a name: STATUS_CANCELLED."]],
      ["es-linter", ["Linter e formatador", "Linter and formatter"], ["Ferramentas que apontam erros prováveis e padronizam o estilo, sem discussão.", "Tools that point out probable errors and standardise the style, with no argument."]],
    ],
  ),
  page(
    "bk-es-6-refatoracao",
    ["Refatorar e revisar o código dos outros", "Refactoring and reviewing others' code"],
    [
      r`
## Refatoração: arrumar sem mudar o comportamento

**Refatorar** é **melhorar a estrutura do código sem mudar o que ele faz**. É como arrumar a cozinha entre um prato e outro: ninguém percebe de fora, mas o próximo prato sai mais fácil. Exemplos de passos pequenos:

- **Renomear** uma variável para um nome melhor.
- **Extrair função**: pegar um trecho e dar-lhe um nome.
- **Substituir um número mágico** por uma constante.
- **Trocar ¦if¦s aninhados por retorno antecipado.**
- **Remover duplicação.**

¦¦¦python
# antes
def preco(p):
    if p.ativo:
        if p.estoque > 0:
            return p.valor * 0.9 if p.promocao else p.valor
        else:
            return None
    else:
        return None

# depois (guard clauses + nomes)
def preco_final(produto):
    if not produto.ativo or produto.estoque == 0:
        return None
    if produto.promocao:
        return produto.valor * DESCONTO_PROMOCAO
    return produto.valor
¦¦¦

**A regra de ouro: só refatore com testes verdes.** Os testes são a prova de que **o comportamento não mudou**. Sem eles, "refatorar" é só mexer e torcer. E **não misture** refatoração com mudança de comportamento no mesmo commit: fica impossível saber qual dos dois causou o bug.

## Dívida técnica

Quando se escolhe o **atalho rápido** (copiar e colar, pular os testes, deixar um "depois eu arrumo"), toma-se um **empréstimo**: ganha-se velocidade **agora**, e paga-se **juros** depois, porque cada mudança futura nesse trecho fica mais lenta e arriscada. É a **dívida técnica**. Dívida **deliberada** e **registrada** pode ser uma boa decisão (para lançar a tempo de uma data importante). Dívida **ignorada** cresce até o time **só conseguir consertar bugs** e nunca fazer algo novo. A prática saudável é **reservar tempo** em toda sprint para pagar um pouco.

## Revisão de código (*code review*)

Um colega lê a sua mudança **antes** de ela entrar. Os benefícios vão além de achar bugs: **espalha conhecimento** (mais gente conhece cada parte), **padroniza** o estilo, e **ensina**. O que olhar:

1. **Corretude**: resolve o problema? E os casos de borda?
2. **Testes**: cobrem o novo comportamento?
3. **Legibilidade**: os nomes e a estrutura são claros?
4. **Design**: respeita as fronteiras do sistema?
5. **Segurança**: valida entradas? vaza algum segredo?

## Como revisar com humanidade

- Comente o **código**, não a **pessoa**: "esta função faz duas coisas, que tal dividir?", em vez de "você fez uma bagunça".
- **Pergunte** em vez de ordenar: "o que acontece se a lista vier vazia?".
- Separe o que **bloqueia** ("isso é um bug") do que é **sugestão** ("nit: eu nomearia diferente").
- **Elogie** o que está bom. Revisão não é só caçar defeito.
- Quem recebe: **não leve para o lado pessoal**. O objetivo é o código ficar melhor, e o de quem revisa é o mesmo que o seu.
`,
      r`
## Refactoring: tidying up without changing behaviour

**Refactoring** is **improving the code's structure without changing what it does**. It is like tidying the kitchen between one dish and the next: nobody notices from outside, but the next dish comes out easier. Examples of small steps:

- **Rename** a variable to a better name.
- **Extract function**: take a piece and give it a name.
- **Replace a magic number** with a constant.
- **Swap nested ¦if¦s for early returns.**
- **Remove duplication.**

¦¦¦python
# before
def price(p):
    if p.active:
        if p.stock > 0:
            return p.value * 0.9 if p.sale else p.value
        else:
            return None
    else:
        return None

# after (guard clauses + names)
def final_price(product):
    if not product.active or product.stock == 0:
        return None
    if product.sale:
        return product.value * SALE_DISCOUNT
    return product.value
¦¦¦

**The golden rule: only refactor with green tests.** The tests are the proof that **behaviour did not change**. Without them, "refactoring" is just poking and hoping. And **do not mix** refactoring with behaviour changes in the same commit: it becomes impossible to know which of the two caused the bug.

## Technical debt

When you choose the **quick shortcut** (copy and paste, skip the tests, leave an "I will fix it later"), you take out a **loan**: you gain speed **now**, and pay **interest** later, because every future change in that spot becomes slower and riskier. That is **technical debt**. **Deliberate** and **recorded** debt can be a good decision (to ship in time for an important date). **Ignored** debt grows until the team **can only fix bugs** and never do anything new. The healthy practice is to **set aside time** in every sprint to pay a little.

## Code review

A colleague reads your change **before** it goes in. The benefits go beyond finding bugs: it **spreads knowledge** (more people know each part), **standardises** style, and **teaches**. What to look at:

1. **Correctness**: does it solve the problem? What about edge cases?
2. **Tests**: do they cover the new behaviour?
3. **Readability**: are the names and structure clear?
4. **Design**: does it respect the system's boundaries?
5. **Security**: does it validate input? does it leak any secret?

## How to review humanely

- Comment on the **code**, not the **person**: "this function does two things, how about splitting?", instead of "you made a mess".
- **Ask** instead of ordering: "what happens if the list comes empty?".
- Separate what **blocks** ("this is a bug") from what is a **suggestion** ("nit: I would name it differently").
- **Praise** what is good. A review is not only hunting defects.
- Whoever receives: **do not take it personally**. The goal is for the code to get better, and the reviewer's goal is the same as yours.
`,
    ],
    [
      ["es-refatoracao", ["Refatoração", "Refactoring"], ["Melhorar a estrutura do código sem mudar o que ele faz, sempre com testes verdes que provem isso.", "Improving the code's structure without changing what it does, always with green tests proving it."]],
      ["es-divida", ["Dívida técnica", "Technical debt"], ["Escolher o atalho rápido agora e pagar juros depois, em mudanças mais lentas e arriscadas.", "Choosing the quick shortcut now and paying interest later, in slower and riskier changes."]],
      ["es-review", ["Revisão de código", "Code review"], ["Um colega lê a mudança antes de entrar: acha bugs, espalha conhecimento e padroniza o estilo.", "A colleague reads the change before it goes in: finds bugs, spreads knowledge and standardises style."]],
      ["es-guard", ["Extrair função e guard clause", "Extract function and guard clause"], ["Dois passos pequenos de refatoração: dar nome a um trecho e sair cedo no lugar de aninhar ifs.", "Two small refactoring steps: naming a piece and leaving early instead of nesting ifs."]],
    ],
  ),
  quiz("bk-es-6-quiz", ["Quiz: qualidade e refatoração", "Quiz: quality and refactoring"], [
    choice(["Qual é o melhor nome para uma variável com os dias até o vencimento?", "Which is the best name for a variable with the days until due?"], ["d", "dias_ate_vencimento", "dados2", "x"], 1, ["O nome deve contar o que é.", "The name should tell what it is."]),
    choice(["Um bom comentário explica…", "A good comment explains…"], [["Por quê (a decisão não óbvia)", "Why (the non-obvious decision)"], ["O que cada linha faz", "What each line does"], ["O nome do autor", "The author's name"], ["Nada", "Nothing"]], 0, ["O código já mostra o quê.", "The code already shows the what."]),
    num(["Qual a complexidade ciclomática de uma função com 2 ¦if¦ e 1 ¦for¦?", "What is the cyclomatic complexity of a function with 2 ¦if¦ and 1 ¦for¦?"], 4, ["1 + 3 pontos de decisão = 4.", "1 + 3 decision points = 4."]),
    choice(["Qual a regra de ouro da refatoração?", "What is the golden rule of refactoring?"], [["Só refatorar com testes verdes", "Only refactor with green tests"], ["Refatorar sem avisar", "Refactor without telling anyone"], ["Mudar o comportamento junto", "Change behaviour at the same time"], ["Apagar os testes", "Delete the tests"]], 0, ["Os testes provam que o comportamento não mudou.", "The tests prove behaviour did not change."]),
    choice(["O que é dívida técnica?", "What is technical debt?"], [["Escolher o atalho agora e pagar juros depois", "Choosing the shortcut now and paying interest later"], ["Dinheiro devido ao banco", "Money owed to the bank"], ["Uma multa de software", "A software fine"], ["Um tipo de bug", "A type of bug"]], 0, ["Cada mudança no trecho fica mais lenta e arriscada.", "Each change in that spot gets slower and riskier."]),
    choice(["Qual comentário de revisão é mais construtivo?", "Which review comment is more constructive?"], [["\"Esta função faz duas coisas; que tal dividir?\"", "\"This function does two things; how about splitting it?\""], ["\"Você fez uma bagunça.\"", "\"You made a mess.\""], ["\"Isso está horrível.\"", "\"This is awful.\""], ["\"Eu faria diferente.\"", "\"I would do it differently.\""]], 0, ["Fale do código, não da pessoa.", "Talk about the code, not the person."]),
  ], 24),
  prog(
    "bk-es-6-complexidade",
    ["Complexidade ciclomática", "Cyclomatic complexity"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ linhas de código de uma função. Calcule a **complexidade ciclomática**: ¦1¦ mais o número de **palavras de decisão** nas linhas, entre ¦if¦, ¦elif¦, ¦for¦, ¦while¦, ¦and¦, ¦or¦ e ¦except¦ (conte cada ocorrência como palavra inteira; troque ¦(¦, ¦)¦ e ¦:¦ por espaços antes de separar as palavras). Mostre ¦complexidade: N¦ e, na linha seguinte, ¦simples¦ (até 5), ¦moderada¦ (6 a 10) ou ¦alta¦ (mais de 10).`, r`Read ¦n¦ and then ¦n¦ lines of a function's code. Compute the **cyclomatic complexity**: ¦1¦ plus the number of **decision words** in the lines, among ¦if¦, ¦elif¦, ¦for¦, ¦while¦, ¦and¦, ¦or¦ and ¦except¦ (count each occurrence as a whole word; replace ¦(¦, ¦)¦ and ¦:¦ with spaces before splitting into words). Print ¦complexidade: N¦ and, on the next line, ¦simples¦ (up to 5), ¦moderada¦ (6 to 10) or ¦alta¦ (more than 10).`],
    ["Para cada linha: linha.replace(\"(\", \" \") e assim por diante; depois split(). Percorra as palavras e some 1 quando estiver na lista de palavras de decisão.", "For each line: line.replace(\"(\", \" \") and so on; then split(). Walk the words and add 1 when it is in the list of decision words."],
    [r`n = int(input())
decisoes = ["if", "elif", "for", "while", "and", "or", "except"]
complexidade = 1
for i in range(n):
    linha = input()
    # troque ( ) : por espaços, separe em palavras e some as palavras de decisão
print("complexidade:", complexidade)
print("simples")
`, r`n = int(input())
decisoes = ["if", "elif", "for", "while", "and", "or", "except"]
complexidade = 1
for i in range(n):
    linha = input()
    # replace ( ) : with spaces, split into words and add the decision words
print("complexidade:", complexidade)
print("simples")
`],
    ["6\ndef frete(p, destino):\n    if p.peso > 10 and destino == \"SP\":\n        return 20\n    for item in p.itens:\n        if item.fragil or item.grande:\n            return 30\n", "3\ndef soma(a, b):\n    total = a + b\n    return total\n", "12\nwhile x > 0:\n    if x % 2 == 0 and x > 10:\n        pass\n    elif x % 3 == 0 or x < 5:\n        pass\n    for i in range(x):\n        if i == 1:\n            pass\n        elif i == 2:\n            pass\n        elif i == 3:\n            pass\n    x -= 1\n"],
  ),
]);

/* ───────── capítulo 7: CI/CD e releases ───────── */
export const es7 = mod("bk-es-c7", ["7. Integração contínua e versões", "7. Continuous integration and releases"], [
  page(
    "bk-es-7-ci",
    ["O pipeline: do commit ao ar", "The pipeline: from commit to live"],
    [
      r`
Você já viu no livro de Arquitetura o que são **CI** e **CD**. Aqui vai o lado de **quem monta o processo**: como uma mudança no código vira, **sozinha e com segurança**, um programa rodando para os usuários.

## O problema que a integração contínua resolve

Antigamente, cada pessoa trabalhava semanas no seu canto e, no fim, vinha o **"inferno da integração"**: juntar tudo e descobrir que nada funcionava junto. A solução: **integrar o tempo todo**, em mudanças pequenas, e verificar **automaticamente** cada uma.

## O pipeline

Um **pipeline** é uma **esteira de etapas** que roda a cada mudança enviada:

¦¦¦text
commit -> [1. compilar] -> [2. lint] -> [3. testes unitários] -> [4. testes de integração]
        -> [5. empacotar] -> [6. publicar em homologação] -> [7. testes E2E] -> [8. produção]
¦¦¦

- **Se uma etapa falha, a esteira para**, e o autor é avisado. O erro é pego **minutos** depois de ser escrito, quando ainda está fresco na cabeça, e não semanas depois.
- As etapas mais **rápidas e baratas vêm primeiro** (lint antes de E2E): falhar rápido economiza tempo.
- O pipeline é **código**, guardado no próprio repositório (um arquivo YAML), com histórico e revisão, como todo o resto. Foi assim que o ButureBlocks é publicado: ao marcar uma versão, uma esteira compila para Windows e Linux, gera os instaladores, assina e publica a release.

## Build reprodutível e artefatos

O resultado do pipeline é um **artefato**: o programa empacotado (um instalador, uma imagem de container). Duas ideias importantes:

- **Construa uma vez, publique muitas**: o **mesmo artefato** que passou nos testes é o que vai para produção. Reconstruir a cada ambiente pode dar um resultado diferente.
- **Build reprodutível**: as mesmas entradas dão o mesmo resultado. Para isso, **fixe as versões** das dependências (os arquivos de lock, como ¦package-lock.json¦).

## Entrega × implantação contínua

- **Entrega contínua** (*delivery*): todo commit que passa **pode** ir para produção; um humano aperta o botão.
- **Implantação contínua** (*deployment*): vai **automaticamente**, sem botão.

## O que mantém o pipeline saudável

- **Pipeline verde é prioridade**: um pipeline vermelho que ninguém conserta vira **ruído**, e o time para de olhar.
- **Rápido**: se leva 40 minutos, as pessoas deixam de integrar com frequência. Meta: **menos de 10 minutos**.
- **Segredos** (chaves) ficam em **cofres** do sistema de CI, nunca no código.
`,
      r`
You saw in the Architecture book what **CI** and **CD** are. Here is the side of **whoever builds the process**: how a change to the code becomes, **by itself and safely**, a program running for users.

## The problem continuous integration solves

In the old days, each person worked for weeks in their own corner and, at the end, came the **"integration hell"**: putting everything together and finding that nothing worked together. The solution: **integrate all the time**, in small changes, and verify **automatically** each one.

## The pipeline

A **pipeline** is an **assembly line of stages** that runs on every change pushed:

¦¦¦text
commit -> [1. build] -> [2. lint] -> [3. unit tests] -> [4. integration tests]
        -> [5. package] -> [6. publish to staging] -> [7. E2E tests] -> [8. production]
¦¦¦

- **If a stage fails, the line stops**, and the author is notified. The error is caught **minutes** after being written, while still fresh in the mind, not weeks later.
- The **faster and cheaper stages come first** (lint before E2E): failing fast saves time.
- The pipeline is **code**, kept in the repository itself (a YAML file), with history and review, like everything else. That is how ButureBlocks is published: when a version is tagged, a line builds for Windows and Linux, creates the installers, signs and publishes the release.

## Reproducible build and artefacts

The pipeline's result is an **artefact**: the packaged program (an installer, a container image). Two important ideas:

- **Build once, deploy many**: the **same artefact** that passed the tests is the one that goes to production. Rebuilding for each environment may give a different result.
- **Reproducible build**: the same inputs give the same result. For that, **pin the versions** of dependencies (the lock files, like ¦package-lock.json¦).

## Continuous delivery × deployment

- **Continuous delivery**: every commit that passes **can** go to production; a human presses the button.
- **Continuous deployment**: it goes **automatically**, with no button.

## What keeps the pipeline healthy

- **A green pipeline is a priority**: a red pipeline that nobody fixes becomes **noise**, and the team stops looking.
- **Fast**: if it takes 40 minutes, people stop integrating often. Target: **under 10 minutes**.
- **Secrets** (keys) live in the CI system's **vaults**, never in the code.
`,
    ],
    [
      ["es-pipeline", ["Pipeline de CI/CD", "CI/CD pipeline"], ["A esteira de etapas (compilar, lint, testes, empacotar, publicar) que roda a cada mudança e para se algo falhar.", "The line of stages (build, lint, tests, package, publish) that runs on every change and stops if something fails."]],
      ["es-artefato", ["Artefato e build reprodutível", "Artefact and reproducible build"], ["O programa empacotado; o mesmo que passou nos testes é o que vai para produção, com versões fixas.", "The packaged program; the same one that passed the tests goes to production, with pinned versions."]],
      ["es-lockfile", ["Arquivo de lock", "Lock file"], ["Fixa as versões exatas das dependências para que o build dê o mesmo resultado sempre.", "Pins the exact versions of dependencies so the build gives the same result every time."]],
      ["es-entregacd", ["Entrega e implantação contínua", "Continuous delivery and deployment"], ["Entrega: pode ir para produção com um botão. Implantação: vai sozinha quando os testes passam.", "Delivery: can go to production with a button. Deployment: goes by itself when the tests pass."]],
    ],
  ),
  page(
    "bk-es-7-versoes",
    ["Versionamento semântico, changelog e releases", "Semantic versioning, changelog and releases"],
    [
      r`
Como **numerar** as versões de um software? Se cada pessoa escolhe qualquer número, ninguém sabe **se pode atualizar sem medo**. O **versionamento semântico** (*SemVer*) dá significado aos números: **MAIOR.MENOR.CORREÇÃO** (¦2.4.1¦).

| Parte | Sobe quando… | Exemplo | Para quem usa |
|---|---|---|---|
| **MAIOR** (2) | há mudança que **quebra** quem usava (*breaking change*) | ¦1.9.3 → 2.0.0¦ | "leia as notas antes de atualizar" |
| **MENOR** (4) | **adiciona** algo novo **sem quebrar** | ¦2.3.5 → 2.4.0¦ | "pode atualizar, ganha recursos" |
| **CORREÇÃO** (1) | **só conserta** bugs | ¦2.4.0 → 2.4.1¦ | "atualize sempre" |

Regras que as pessoas esquecem:

- Quando sobe o **MAIOR**, o **MENOR** e a **CORREÇÃO** **voltam a zero** (¦1.9.3 → 2.0.0¦, não ¦2.9.3¦).
- Quando sobe o **MENOR**, a **CORREÇÃO** volta a zero (¦2.3.5 → 2.4.0¦).
- Se há **várias** mudanças, vale a **mais forte**: uma quebra + uma correção = sobe o MAIOR.
- A versão ¦0.x.y¦ diz "ainda em desenvolvimento: qualquer coisa pode mudar".

Os gerenciadores de pacotes usam isso: ¦^2.4.0¦ significa "qualquer 2.x a partir da 2.4.0" (aceita MENOR e CORREÇÃO, nunca o MAIOR seguinte).

## Changelog: o histórico para humanos

O **git log** é para desenvolvedores; o **changelog** (ou "notas da versão") é para **quem usa**. Boas práticas: agrupar por **Adicionado**, **Alterado**, **Corrigido**, **Removido**; escrever do ponto de vista do usuário ("agora dá para exportar em PDF"), não do código ("refatorei o módulo X"); e **destacar o que quebra**. O ButureBlocks escreve as notas em português e inglês e as mostra na janela de atualização.

## Releases seguras

Publicar não precisa ser um salto no escuro:

- **Tags**: marcar no git o commit exato de cada versão (¦v2.4.1¦). Dá para **reproduzir** qualquer versão antiga.
- **Release candidate**: uma versão quase final (¦2.5.0-rc1¦) para testar antes de oficializar.
- **Lançamento gradual** (*canary*, *rollout*): liberar para 5% dos usuários, olhar as métricas e só então abrir para todos.
- **Feature flags**: o código novo vai **desligado**; liga-se aos poucos, e **desliga-se na hora** se der problema, sem nova versão.
- **Rollback**: ter pronto o caminho de **voltar à versão anterior**.
- **Descontinuação** (*deprecation*): avise com **antecedência** antes de remover algo, e dê um caminho de migração. Quebrar sem avisar destrói a confiança.

## A confiança é o produto

Quem usa o seu software confia que a atualização **não vai estragar o dia dele**. Versionar bem, avisar o que muda e poder **voltar atrás** é como se constrói essa confiança.
`,
      r`
How do you **number** a software's versions? If each person picks any number, nobody knows **whether they can update without fear**. **Semantic versioning** (*SemVer*) gives the numbers meaning: **MAJOR.MINOR.PATCH** (¦2.4.1¦).

| Part | Goes up when… | Example | For users |
|---|---|---|---|
| **MAJOR** (2) | there is a change that **breaks** whoever used it (*breaking change*) | ¦1.9.3 → 2.0.0¦ | "read the notes before updating" |
| **MINOR** (4) | it **adds** something new **without breaking** | ¦2.3.5 → 2.4.0¦ | "you can update, you gain features" |
| **PATCH** (1) | it **only fixes** bugs | ¦2.4.0 → 2.4.1¦ | "always update" |

Rules people forget:

- When **MAJOR** goes up, **MINOR** and **PATCH** **go back to zero** (¦1.9.3 → 2.0.0¦, not ¦2.9.3¦).
- When **MINOR** goes up, **PATCH** goes back to zero (¦2.3.5 → 2.4.0¦).
- If there are **several** changes, the **strongest** counts: one break + one fix = MAJOR goes up.
- A ¦0.x.y¦ version says "still in development: anything may change".

Package managers use this: ¦^2.4.0¦ means "any 2.x from 2.4.0" (accepts MINOR and PATCH, never the next MAJOR).

## Changelog: the history for humans

The **git log** is for developers; the **changelog** (or "release notes") is for **whoever uses it**. Good practices: group by **Added**, **Changed**, **Fixed**, **Removed**; write from the user's point of view ("you can now export to PDF"), not from the code's ("I refactored module X"); and **highlight what breaks**. ButureBlocks writes the notes in Portuguese and English and shows them in the update window.

## Safe releases

Publishing does not have to be a leap in the dark:

- **Tags**: marking in git the exact commit of each version (¦v2.4.1¦). You can **reproduce** any old version.
- **Release candidate**: an almost-final version (¦2.5.0-rc1¦) to test before making it official.
- **Gradual launch** (*canary*, *rollout*): release to 5% of users, watch the metrics and only then open to everyone.
- **Feature flags**: the new code goes **switched off**; it is turned on little by little, and **turned off at once** if there is a problem, with no new version.
- **Rollback**: have the path of **going back to the previous version** ready.
- **Deprecation**: warn **in advance** before removing something, and give a migration path. Breaking without warning destroys trust.

## Trust is the product

Whoever uses your software trusts that the update **will not ruin their day**. Versioning well, warning what changes and being able to **go back** is how that trust is built.
`,
    ],
    [
      ["es-semver", ["SemVer (MAIOR.MENOR.CORREÇÃO)", "SemVer (MAJOR.MINOR.PATCH)"], ["MAIOR sobe quando quebra, MENOR quando adiciona sem quebrar, CORREÇÃO quando só conserta; ao subir um, os da direita voltam a zero.", "MAJOR goes up when it breaks, MINOR when it adds without breaking, PATCH when it only fixes; when one goes up, those to its right reset to zero."]],
      ["es-breaking", ["Mudança que quebra", "Breaking change"], ["Uma alteração que obriga quem usava o software a mudar algo do seu lado. Pede um MAIOR novo.", "A change that forces whoever used the software to change something on their side. It calls for a new MAJOR."]],
      ["es-changelog", ["Changelog", "Changelog"], ["As notas da versão para quem usa: o que foi adicionado, alterado, corrigido e removido, em linguagem do usuário.", "The release notes for users: what was added, changed, fixed and removed, in the user's language."]],
      ["es-canary", ["Lançamento gradual (canary)", "Gradual rollout (canary)"], ["Liberar a versão nova para uma pequena parte dos usuários, olhar as métricas e só então abrir para todos.", "Releasing the new version to a small part of users, watching the metrics and only then opening to everyone."]],
      ["es-deprecacao", ["Descontinuação (deprecation)", "Deprecation"], ["Avisar com antecedência que algo será removido e oferecer um caminho de migração.", "Warning in advance that something will be removed and offering a migration path."]],
    ],
  ),
  quiz("bk-es-7-quiz", ["Quiz: CI/CD e versões", "Quiz: CI/CD and releases"], [
    choice(["O que acontece quando uma etapa do pipeline falha?", "What happens when a pipeline stage fails?"], [["A esteira para e o autor é avisado", "The line stops and the author is notified"], ["O código vai para produção mesmo assim", "The code goes to production anyway"], ["O repositório é apagado", "The repository is deleted"], ["Nada", "Nothing"]], 0, ["Falhar rápido economiza tempo.", "Failing fast saves time."]),
    choice(["\"Construa uma vez, publique muitas\" significa…", "\"Build once, deploy many\" means…"], [["O mesmo artefato testado é o que vai para produção", "The same tested artefact is what goes to production"], ["Compilar em cada ambiente", "Compiling in each environment"], ["Publicar sem testar", "Publishing without testing"], ["Usar só um servidor", "Using only one server"]], 0, ["Reconstruir pode dar resultado diferente.", "Rebuilding may give a different result."]),
    choice(["Qual a próxima versão de ¦1.9.3¦ quando há uma mudança que QUEBRA?", "What is the next version after ¦1.9.3¦ when there is a BREAKING change?"], ["1.9.4", "1.10.0", "2.0.0", "2.9.3"], 2, ["MAIOR sobe e o resto volta a zero.", "MAJOR goes up and the rest resets to zero."]),
    choice(["Qual a próxima versão de ¦2.3.5¦ ao ADICIONAR um recurso sem quebrar nada?", "What is the next version after ¦2.3.5¦ when ADDING a feature without breaking anything?"], ["2.3.6", "2.4.0", "3.0.0", "2.4.5"], 1, ["MENOR sobe e a CORREÇÃO volta a zero.", "MINOR goes up and PATCH resets to zero."]),
    choice(["Para que serve uma feature flag?", "What is a feature flag for?"], [["Ligar e desligar um recurso sem publicar nova versão", "Turning a feature on and off without publishing a new version"], ["Colorir a interface", "Colouring the interface"], ["Contar os usuários", "Counting users"], ["Apagar bugs", "Deleting bugs"]], 0, ["Se der problema, desliga-se na hora.", "If there is a problem, it is turned off at once."]),
    choice(["Para quem escrevemos o changelog?", "Who do we write the changelog for?"], [["Para quem usa o software", "For whoever uses the software"], ["Só para o compilador", "Only for the compiler"], ["Só para o git", "Only for git"], ["Para ninguém", "For nobody"]], 0, ["Em linguagem do usuário, destacando o que quebra.", "In the user's language, highlighting what breaks."]),
  ], 24),
  prog(
    "bk-es-7-versao",
    ["Qual é a próxima versão?", "What is the next version?"],
    36,
    [r`Leia a versão atual no formato ¦M.m.p¦, depois ¦n¦ e depois uma linha com ¦n¦ tipos de mudança separados por espaço, cada um ¦fix¦, ¦feat¦ ou ¦breaking¦ (a linha vem vazia se ¦n¦ é 0). Mostre ¦proxima: X.Y.Z¦ pelas regras do versionamento semântico: se houver ao menos um ¦breaking¦, sobe o **maior** (e menor e correção voltam a 0); senão, se houver ¦feat¦, sobe o **menor** (e a correção volta a 0); senão, se houver ¦fix¦, sobe a **correção**; sem mudanças, a versão **não muda**.`, r`Read the current version in the format ¦M.m.p¦, then ¦n¦ and then a line with ¦n¦ change types separated by spaces, each ¦fix¦, ¦feat¦ or ¦breaking¦ (the line is empty if ¦n¦ is 0). Print ¦proxima: X.Y.Z¦ by the semantic versioning rules: if there is at least one ¦breaking¦, the **major** goes up (and minor and patch reset to 0); otherwise, if there is a ¦feat¦, the **minor** goes up (and patch resets to 0); otherwise, if there is a ¦fix¦, the **patch** goes up; with no changes, the version **does not change**.`],
    ["Separe a versão com split(\".\") e converta cada parte para int. Use \"breaking\" in mudancas, \"feat\" in mudancas e \"fix\" in mudancas.", "Split the version with split(\".\") and convert each part to int. Use \"breaking\" in mudancas, \"feat\" in mudancas and \"fix\" in mudancas."],
    [r`versao = input().strip()
n = int(input())
mudancas = input().split()
partes = versao.split(".")
maior = int(partes[0])
menor = int(partes[1])
correcao = int(partes[2])
# suba a parte certa conforme as mudanças
print("proxima: " + str(maior) + "." + str(menor) + "." + str(correcao))
`, r`versao = input().strip()
n = int(input())
mudancas = input().split()
partes = versao.split(".")
maior = int(partes[0])
menor = int(partes[1])
correcao = int(partes[2])
# bump the right part according to the changes
print("proxima: " + str(maior) + "." + str(menor) + "." + str(correcao))
`],
    ["1.9.3\n3\nfix feat breaking\n", "2.3.5\n2\nfix feat\n", "0.4.0\n0\n\n"],
  ),
]);

/* ───────── capítulo 8: pessoas, estimativas e manutenção ───────── */
export const es8 = mod("bk-es-c8", ["8. Pessoas, prioridades e manutenção", "8. People, priorities and upkeep"], [
  page(
    "bk-es-8-estimar",
    ["Estimar, priorizar e dizer não", "Estimating, prioritising and saying no"],
    [
      r`
Dois assuntos que **ninguém ensina** e que decidem se um projeto dá certo: **quanto tempo vai levar** e **o que fazer primeiro**.

## Estimar: a arte de errar de forma útil

Todo programador subestima. Há razões: esquecemos o que **não é código** (reuniões, revisão, testes, deploy, bugs, imprevistos) e achamos que **tudo vai dar certo**. Algumas regras:

- **Estime em intervalos**, não em um número: "de 3 a 8 dias". O tamanho do intervalo **é a incerteza**; esconder isso engana todo mundo.
- **Divida para estimar**: tarefas pequenas (de horas) são estimáveis; tarefas grandes ("fazer o login") são chutes. Se você não consegue dividir, é porque **ainda não entendeu** o problema.
- **Estime em comparação**: "isto é mais ou menos do tamanho daquilo que fizemos mês passado" é mais confiável do que prever horas do zero (é o que os **pontos** fazem).
- **Use o histórico**: a **velocidade** real das últimas sprints vale mais do que o otimismo.
- **A estimativa não é um compromisso**: é uma **previsão**. E ela **melhora ao longo do projeto**, conforme se aprende (o *cone da incerteza*).
- **A Lei de Hofstadter**: "sempre leva mais tempo do que você espera, **mesmo levando em conta a Lei de Hofstadter**".

## Priorizar: não dá para fazer tudo

Sempre há mais pedidos do que tempo. Para escolher com critério, uma fórmula popular é o **RICE**:

| Letra | Pergunta | Exemplo |
|---|---|---|
| **R**each (alcance) | quantas pessoas isto atinge num período? | 2000 usuários por mês |
| **I**mpact (impacto) | quanto muda a vida de cada uma? (1 a 3) | 2 |
| **C**onfidence (confiança) | quão certos estamos? (em %) | 80% |
| **E**ffort (esforço) | quantas pessoas-mês de trabalho? | 2 |

**Pontuação = (alcance × impacto × confiança) ÷ esforço.** Itens que atingem **muita gente**, com **grande efeito**, com **pouco esforço** sobem; os caros e incertos descem. Nenhuma fórmula decide por você, mas **obriga a conversa** a ser feita com números, em vez de pela opinião de quem fala mais alto.

## Dizer "não" (ou "ainda não")

Dizer sim a tudo é **dizer não à qualidade**. Alternativas a um "não" seco:

- "**Sim, e o que sai** do plano para isso caber?" (o custo fica visível)
- "**Ainda não**: está no backlog, depois do X."
- "**Qual problema** isso resolve? Talvez haja um caminho mais simples."

## Trabalho invisível

O que **mais evita desastre** é o que **não aparece**: documentação, testes, refatoração, revisões, monitoramento, ajudar um colega. Times que só valorizam "funcionalidades novas" acumulam dívida e **quebram em silêncio**.
`,
      r`
Two subjects that **nobody teaches** and that decide whether a project works out: **how long it will take** and **what to do first**.

## Estimating: the art of being wrong usefully

Every programmer underestimates. There are reasons: we forget what **is not code** (meetings, review, tests, deploy, bugs, surprises) and think **everything will go well**. Some rules:

- **Estimate in ranges**, not a single number: "3 to 8 days". The range's size **is the uncertainty**; hiding it fools everyone.
- **Split to estimate**: small tasks (hours) are estimable; big tasks ("make the login") are guesses. If you cannot split it, it is because you **have not yet understood** the problem.
- **Estimate by comparison**: "this is about the size of what we did last month" is more reliable than predicting hours from scratch (it is what **points** do).
- **Use the history**: the real **velocity** of the last sprints is worth more than optimism.
- **An estimate is not a commitment**: it is a **forecast**. And it **improves over the project**, as you learn (the *cone of uncertainty*).
- **Hofstadter's Law**: "it always takes longer than you expect, **even when you take into account Hofstadter's Law**".

## Prioritising: you cannot do everything

There are always more requests than time. To choose with criteria, a popular formula is **RICE**:

| Letter | Question | Example |
|---|---|---|
| **R**each | how many people does this affect in a period? | 2000 users per month |
| **I**mpact | how much does it change each one's life? (1 to 3) | 2 |
| **C**onfidence | how sure are we? (in %) | 80% |
| **E**ffort | how many person-months of work? | 2 |

**Score = (reach × impact × confidence) ÷ effort.** Items that reach **many people**, with **great effect**, with **little effort** rise; costly and uncertain ones fall. No formula decides for you, but it **forces the conversation** to happen with numbers, instead of by the opinion of whoever talks loudest.

## Saying "no" (or "not yet")

Saying yes to everything is **saying no to quality**. Alternatives to a flat "no":

- "**Yes, and what comes out** of the plan to make it fit?" (the cost becomes visible)
- "**Not yet**: it is in the backlog, after X."
- "**What problem** does this solve? Maybe there is a simpler way."

## Invisible work

What **most prevents disaster** is what **does not show**: documentation, tests, refactoring, reviews, monitoring, helping a colleague. Teams that only value "new features" accumulate debt and **break silently**.
`,
    ],
    [
      ["es-estimativa", ["Estimativa", "Estimate"], ["Uma previsão (não um compromisso), melhor em intervalos, comparada ao histórico e que melhora com o projeto.", "A forecast (not a commitment), better as a range, compared to history, and improving over the project."]],
      ["es-rice", ["RICE", "RICE"], ["Pontuação para priorizar: (alcance × impacto × confiança) ÷ esforço.", "A score for prioritising: (reach × impact × confidence) ÷ effort."]],
      ["es-hofstadter", ["Lei de Hofstadter", "Hofstadter's Law"], ["\"Sempre leva mais tempo do que você espera, mesmo levando em conta a Lei de Hofstadter.\"", "\"It always takes longer than you expect, even when you take into account Hofstadter's Law.\""]],
      ["es-invisivel", ["Trabalho invisível", "Invisible work"], ["Documentação, testes, revisão e monitoramento: o que mais evita desastres e menos aparece.", "Documentation, tests, review and monitoring: what most prevents disasters and shows the least."]],
    ],
  ),
  page(
    "bk-es-8-equipe",
    ["Incidentes, documentação, licenças e ética", "Incidents, documentation, licences and ethics"],
    [
      r`
## Quando algo quebra em produção

Mais cedo ou mais tarde, **algo quebra**. O que diferencia times maduros é **como reagem**.

**Durante o incidente**:

1. **Mitigar primeiro**, entender depois: o mais urgente é **parar o dano** (reverter a versão, desligar uma feature flag), não achar o culpado.
2. **Comunicar**: avisar os afetados e manter uma página de status honesta.
3. **Anotar o que se faz** e a que horas: servirá depois.

**Depois do incidente**: o **post-mortem sem culpa** (*blameless*). Reúne-se o time e se pergunta: **o que aconteceu, por que aconteceu, o que aprendemos, o que muda para não se repetir**. O foco é o **sistema**, não a pessoa: se **um erro humano** derrubou tudo, a pergunta é "**por que o sistema permitia** que um erro assim fosse tão destrutivo?". Quando as pessoas têm medo de ser punidas, **escondem os erros**, e aí ninguém aprende.

Para isso existem **monitoramento** (métricas e **alertas**) e **logs**, que vimos nos livros anteriores: descobrir o problema **antes** do usuário.

## Documentação que se usa

Ninguém lê documentação enorme e desatualizada. O que funciona:

- **README**: o que é o projeto, como **rodar em 5 minutos**, como contribuir. A primeira coisa que alguém abre.
- **Documentação junto do código**, no mesmo repositório e na mesma revisão: **muda com ele**.
- **Exemplos** que funcionam (e, melhor, são **testados**).
- **Os porquês**: decisões e armadilhas (os ADRs do capítulo 3). O código mostra **como**; só um humano registra **por que**.
- **Manual de operação** (*runbook*): "se o alerta X disparar, faça Y". Ajuda às três da manhã.

## Licenças de software

Todo código tem **dono**, e usar o código dos outros exige **permissão**. As **licenças** dão essa permissão, com regras.

| Licença | Em resumo |
|---|---|
| **MIT** / **BSD** / **Apache 2.0** | **permissivas**: use à vontade, inclusive em produtos fechados, mantendo o aviso de autoria |
| **GPL** | **copyleft**: se você distribui um programa que usa, o **seu** também deve ter código aberto sob a GPL |
| **Sem licença** | **todos os direitos reservados**: você **não pode** usar nem copiar |

Antes de copiar código de um site ou instalar uma biblioteca, **confira a licença**. Código sem licença não é "livre", é o contrário. (O ButureBlocks, por exemplo, tem o código sob a PolyForm Noncommercial: livre para ver e usar, **não** para fins comerciais.)

## Responsabilidade e ética

Software decide quem **consegue crédito**, quem **aparece nas buscas**, o que um carro faz **na hora do acidente**. Quem constrói tem responsabilidade:

- **Privacidade**: colete **só o que precisa**, guarde **só pelo tempo necessário**, proteja bem. Dados pessoais têm leis (a LGPD no Brasil, o GDPR na Europa).
- **Acessibilidade**: uma interface que pessoas com deficiência também consigam usar (contraste, teclado, leitores de tela).
- **Viés e justiça**: sistemas aprendem com dados do passado, **e herdam os preconceitos dele**. Pergunte: **quem pode ser prejudicado** por este sistema?
- **Dizer não**: às vezes a atitude profissional é **recusar** algo que prejudica as pessoas.

Programar bem é **técnica**. Programar de forma **responsável** é o que faz da técnica uma profissão.
`,
      r`
## When something breaks in production

Sooner or later, **something breaks**. What sets mature teams apart is **how they react**.

**During the incident**:

1. **Mitigate first**, understand later: the most urgent thing is to **stop the damage** (roll back the version, turn off a feature flag), not to find who is to blame.
2. **Communicate**: tell those affected and keep an honest status page.
3. **Note what is done** and at what time: it will be needed later.

**After the incident**: the **blameless post-mortem**. The team gets together and asks: **what happened, why it happened, what we learned, what changes so it does not repeat**. The focus is the **system**, not the person: if **a human error** brought everything down, the question is "**why did the system allow** an error like that to be so destructive?". When people fear being punished, they **hide mistakes**, and then nobody learns.

For this there are **monitoring** (metrics and **alerts**) and **logs**, which we saw in the earlier books: discovering the problem **before** the user.

## Documentation that gets used

Nobody reads huge, outdated documentation. What works:

- **README**: what the project is, how to **run it in 5 minutes**, how to contribute. The first thing anyone opens.
- **Documentation next to the code**, in the same repository and the same review: it **changes with it**.
- **Examples** that work (and, better, are **tested**).
- **The whys**: decisions and traps (the ADRs of chapter 3). The code shows **how**; only a human records **why**.
- **Operations manual** (*runbook*): "if alert X fires, do Y". It helps at three in the morning.

## Software licences

All code has an **owner**, and using others' code requires **permission**. **Licences** give that permission, with rules.

| Licence | In short |
|---|---|
| **MIT** / **BSD** / **Apache 2.0** | **permissive**: use freely, including in closed products, keeping the authorship notice |
| **GPL** | **copyleft**: if you distribute a program that uses it, **yours** must also be open source under the GPL |
| **No licence** | **all rights reserved**: you **may not** use or copy it |

Before copying code from a site or installing a library, **check the licence**. Code with no licence is not "free", it is the opposite. (ButureBlocks, for example, has its code under PolyForm Noncommercial: free to view and use, **not** for commercial purposes.)

## Responsibility and ethics

Software decides who **gets credit**, who **shows up in searches**, what a car does **at the moment of the accident**. Those who build have a responsibility:

- **Privacy**: collect **only what you need**, keep it **only as long as necessary**, protect it well. Personal data has laws (LGPD in Brazil, GDPR in Europe).
- **Accessibility**: an interface people with disabilities can also use (contrast, keyboard, screen readers).
- **Bias and fairness**: systems learn from past data, **and inherit its prejudices**. Ask: **who might be harmed** by this system?
- **Saying no**: sometimes the professional attitude is to **refuse** something that harms people.

Programming well is **technique**. Programming **responsibly** is what turns technique into a profession.
`,
    ],
    [
      ["es-postmortem", ["Post-mortem sem culpa", "Blameless post-mortem"], ["Reunião após um incidente: o que houve, por que, o que aprendemos e o que muda, focando no sistema e não na pessoa.", "A meeting after an incident: what happened, why, what we learned and what changes, focusing on the system and not the person."]],
      ["es-runbook", ["Runbook e README", "Runbook and README"], ["README: o que é e como rodar em 5 minutos. Runbook: \"se o alerta X disparar, faça Y\".", "README: what it is and how to run it in 5 minutes. Runbook: \"if alert X fires, do Y\"."]],
      ["es-licenca", ["Licenças (MIT, GPL)", "Licences (MIT, GPL)"], ["MIT, BSD e Apache são permissivas; a GPL exige abrir o seu código também; sem licença, nada se pode usar.", "MIT, BSD and Apache are permissive; GPL requires opening your code too; with no licence, nothing may be used."]],
      ["es-lgpd", ["Privacidade e LGPD", "Privacy and GDPR"], ["Coletar só o necessário e proteger bem os dados pessoais, que têm leis (LGPD no Brasil, GDPR na Europa).", "Collecting only what is necessary and protecting personal data well, which has laws (LGPD in Brazil, GDPR in Europe)."]],
      ["es-vies", ["Viés e acessibilidade", "Bias and accessibility"], ["Sistemas herdam os preconceitos dos dados; e interfaces devem ser usáveis por pessoas com deficiência.", "Systems inherit the prejudices of data; and interfaces must be usable by people with disabilities."]],
    ],
  ),
  quiz("bk-es-8-quiz", ["Quiz final: pessoas e manutenção", "Final quiz: people and upkeep"], [
    choice(["Por que estimar em intervalo é melhor que em um único número?", "Why is estimating in a range better than a single number?"], [["O intervalo mostra a incerteza", "The range shows the uncertainty"], ["É mais bonito", "It looks nicer"], ["O cliente exige", "The customer demands it"], ["Não é melhor", "It is not better"]], 0, ["Esconder a incerteza engana todo mundo.", "Hiding the uncertainty fools everyone."]),
    num(["Pelo RICE, um item com alcance 100, impacto 2, confiança 80 (%) e esforço 4 tem que pontuação? (alcance × impacto × confiança ÷ esforço, com a confiança como 80)", "By RICE, what score does an item with reach 100, impact 2, confidence 80 (%) and effort 4 get? (reach × impact × confidence ÷ effort, with confidence as 80)"], 4000, ["100 × 2 × 80 ÷ 4 = 4000.", "100 × 2 × 80 ÷ 4 = 4000."]),
    choice(["A primeira prioridade durante um incidente é…", "The first priority during an incident is…"], [["Mitigar o dano (por exemplo, reverter a versão)", "Mitigating the damage (for example, rolling back the version)"], ["Achar o culpado", "Finding who is to blame"], ["Escrever o relatório", "Writing the report"], ["Esperar passar", "Waiting for it to pass"]], 0, ["Entender e investigar vêm depois.", "Understanding and investigating come later."]),
    choice(["O que é um post-mortem sem culpa?", "What is a blameless post-mortem?"], [["Analisar o que o sistema permitiu, sem punir pessoas", "Analysing what the system allowed, without punishing people"], ["Demitir quem errou", "Firing whoever erred"], ["Esconder o erro", "Hiding the mistake"], ["Reiniciar o servidor", "Restarting the server"]], 0, ["Com medo de punição, as pessoas escondem erros.", "With fear of punishment, people hide mistakes."]),
    choice(["Um código sem nenhuma licença pode ser copiado livremente?", "Can code with no licence at all be freely copied?"], [["Não: todos os direitos ficam reservados", "No: all rights are reserved"], ["Sim, está na internet", "Yes, it is on the internet"], ["Sim, se for pequeno", "Yes, if it is small"], ["Só às terças", "Only on Tuesdays"]], 0, ["Sem licença, não há permissão.", "Without a licence, there is no permission."]),
    choice(["Qual licença exige que o seu programa também seja aberto, se você distribuí-lo usando o código dela?", "Which licence requires your program to also be open if you distribute it using its code?"], ["MIT", "GPL", "BSD", "Apache"], 1, ["É a lógica do copyleft.", "It is copyleft's logic."]),
    choice(["Em ética de software, a pergunta central sobre um sistema novo é…", "In software ethics, the central question about a new system is…"], [["Quem pode ser prejudicado por ele?", "Who might be harmed by it?"], ["Quanto ele custa?", "How much does it cost?"], ["Que cor tem?", "What colour is it?"], ["Quem o criou?", "Who created it?"]], 0, ["Responsabilidade vem junto com a técnica.", "Responsibility comes with technique."]),
  ], 24),
  prog(
    "bk-es-8-rice",
    ["Priorizando com RICE", "Prioritising with RICE"],
    55,
    [r`Leia ¦n¦ e depois ¦n¦ linhas ¦nome alcance impacto confianca esforco¦ (todos inteiros; a confiança é um percentual como ¦80¦). Calcule a pontuação **RICE** de cada item: ¦alcance * impacto * confianca // esforco¦. Mostre o ranking, do **maior para o menor** (em empate, o que veio **primeiro** na entrada vem antes), uma linha por item: ¦POSICAO. nome PONTUACAO¦ (ex.: ¦1. busca 4000¦).`, r`Read ¦n¦ and then ¦n¦ lines ¦name reach impact confidence effort¦ (all integers; confidence is a percentage like ¦80¦). Compute each item's **RICE** score: ¦reach * impact * confidence // effort¦. Print the ranking, from **highest to lowest** (on a tie, the one that came **first** in the input goes first), one line per item: ¦POSITION. name SCORE¦ (e.g. ¦1. busca 4000¦).`],
    ["Calcule a lista de pontuações. Depois, repita n vezes: ache o índice do maior ainda não usado (o primeiro em caso de empate), imprima e marque como usado.", "Compute the list of scores. Then, repeat n times: find the index of the highest not yet used (the first on a tie), print it and mark it as used."],
    [r`n = int(input())
nomes: list[str] = []
pontos: list[int] = []
for i in range(n):
    p = input().split()
    nomes.append(p[0])
    # calcule alcance * impacto * confianca // esforco e guarde
    pontos.append(0)
usado: list[bool] = []
for i in range(n):
    usado.append(False)
for posicao in range(1, n + 1):
    # ache o maior ainda não usado e imprima "posicao. nome pontos"
    print(str(posicao) + ".", nomes[posicao - 1], pontos[posicao - 1])
`, r`n = int(input())
nomes: list[str] = []
pontos: list[int] = []
for i in range(n):
    p = input().split()
    nomes.append(p[0])
    # compute alcance * impacto * confianca // esforco and store it
    pontos.append(0)
usado: list[bool] = []
for i in range(n):
    usado.append(False)
for posicao in range(1, n + 1):
    # find the highest not yet used and print "posicao. nome pontos"
    print(str(posicao) + ".", nomes[posicao - 1], pontos[posicao - 1])
`],
    ["4\nbusca 100 2 80 4\nexportar 50 1 100 1\nmodoescuro 2000 1 50 5\nlogin 500 3 90 3\n", "3\na 10 1 100 1\nb 10 1 100 1\nc 5 1 100 1\n", "1\nunico 1 1 100 1\n"],
  ),
]);
