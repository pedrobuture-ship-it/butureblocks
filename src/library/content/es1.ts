import { choice, mod, num, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 1: o que é engenharia de software ───────── */
export const es1 = mod("bk-es-c1", ["1. O que é engenharia de software", "1. What software engineering is"], [
  page(
    "bk-es-1-oque",
    ["Programar é uma parte; construir software é o todo", "Programming is a part; building software is the whole"],
    [
      r`
Escrever um programa de 50 linhas que resolve um exercício é **programar**. Manter durante dez anos um sistema que 200 pessoas alteram, que milhões usam e que **não pode** parar é outra coisa. Essa outra coisa se chama **engenharia de software**: o conjunto de **métodos, práticas e cuidados** para construir software que **funciona, dura e pode mudar**.

## De onde veio o nome

Nos anos 1960, os computadores ficaram potentes e os programas, enormes. Projetos estouravam o prazo, o orçamento e **não faziam o que o cliente queria**, e alguns custaram vidas. O problema foi batizado de **crise do software**. Em 1968, uma conferência da OTAN adotou o termo "engenharia de software": se pontes e aviões têm método, programas também precisam ter.

## Por que software é diferente de uma ponte

- **É invisível**: não dá para "ver" o progresso de um programa pela obra.
- **Muda o tempo todo**: ninguém pede para "mudar a ponte" depois de pronta, mas todo software recebe pedidos novos.
- **Não gasta**: não enferruja, mas **envelhece**, porque o mundo ao redor (sistemas, bibliotecas, leis) muda.
- **Pequenos erros, grandes estragos**: um caractere errado pode derrubar um serviço inteiro.

## O que se faz em um projeto

| Atividade | Pergunta que responde |
|---|---|
| **Requisitos** | o que o sistema deve fazer, e para quem? |
| **Design** | como vamos organizar o código para isso? |
| **Implementação** | escrever o código |
| **Testes** | funciona? continua funcionando? |
| **Entrega** (deploy) | como coloco no ar com segurança? |
| **Manutenção** | como corrigir, melhorar e evoluir? |

A surpresa para quem está começando: **a maior parte do custo e do tempo está na manutenção**, não em escrever a primeira versão. Dizem que se **lê** código dez vezes mais do que se escreve. Por isso engenharia é, em boa parte, escrever **pensando em quem vai ler e mudar depois**, e esse alguém muitas vezes é **você mesmo daqui a seis meses**.

## Engenheiro, desenvolvedor, programador?

Os nomes variam, mas o trabalho moderno inclui programar, conversar com pessoas, decidir trocas ("rápido, barato ou bom: escolha dois"), escrever para humanos e **aprender sempre**. Código é o meio; o objetivo é **resolver o problema de alguém**.
`,
      r`
Writing a 50-line program that solves an exercise is **programming**. Maintaining for ten years a system that 200 people change, that millions use and that **must not** stop is something else. That something else is called **software engineering**: the set of **methods, practices and care** for building software that **works, lasts and can change**.

## Where the name came from

In the 1960s, computers got powerful and programs huge. Projects blew their deadlines and budgets and **did not do what the customer wanted**, and some cost lives. The problem was named the **software crisis**. In 1968, a NATO conference adopted the term "software engineering": if bridges and aeroplanes have method, programs need it too.

## Why software is different from a bridge

- **It is invisible**: you cannot "see" a program's progress from the building site.
- **It changes all the time**: nobody asks to "change the bridge" once it is built, but all software gets new requests.
- **It does not wear out**: it does not rust, but it **ages**, because the world around it (systems, libraries, laws) changes.
- **Small mistakes, big damage**: one wrong character can bring a whole service down.

## What is done in a project

| Activity | Question it answers |
|---|---|
| **Requirements** | what must the system do, and for whom? |
| **Design** | how will we organise the code for that? |
| **Implementation** | writing the code |
| **Testing** | does it work? does it still work? |
| **Delivery** (deploy) | how do I put it live safely? |
| **Maintenance** | how to fix, improve and evolve it? |

The surprise for beginners: **most of the cost and time is in maintenance**, not in writing the first version. They say code is **read** ten times more than it is written. That is why engineering is, largely, writing **with the person who will read and change it in mind**, and that person is often **yourself six months from now**.

## Engineer, developer, programmer?

The names vary, but modern work includes programming, talking to people, deciding trade-offs ("fast, cheap or good: pick two"), writing for humans and **always learning**. Code is the means; the goal is **solving someone's problem**.
`,
    ],
    [
      ["es-engenharia", ["Engenharia de software", "Software engineering"], ["Os métodos e cuidados para construir software que funciona, dura e pode mudar.", "The methods and care for building software that works, lasts and can change."]],
      ["es-crise", ["Crise do software", "Software crisis"], ["O problema dos anos 1960: projetos que estouravam prazo e orçamento e não faziam o que o cliente queria.", "The 1960s problem: projects that blew deadlines and budgets and did not do what the customer wanted."]],
      ["es-manutencao", ["Manutenção", "Maintenance"], ["Corrigir, melhorar e evoluir o software depois de pronto, onde está a maior parte do custo.", "Fixing, improving and evolving software once it is built, where most of the cost lies."]],
      ["es-ciclo", ["Ciclo de vida do software", "Software life cycle"], ["As atividades de um projeto: requisitos, design, implementação, testes, entrega e manutenção.", "A project's activities: requirements, design, implementation, testing, delivery and maintenance."]],
    ],
  ),
  page(
    "bk-es-1-processos",
    ["Cascata, ágil, Scrum e Kanban", "Waterfall, agile, Scrum and Kanban"],
    [
      r`
Como organizar o trabalho do time? Há duas grandes famílias.

## Cascata (*waterfall*)

As etapas acontecem **uma depois da outra**, como uma cachoeira: requisitos → design → código → testes → entrega. Cada fase termina antes da próxima. É previsível e bem documentado. O problema: o cliente só **vê o software no fim**, meses ou anos depois, e descobre que não era isso que queria; voltar atrás custa caro. Funciona quando os requisitos são **estáveis e bem conhecidos** (um sistema de controle de avião, por exemplo).

## Ágil

Em 2001, 17 pessoas escreveram o **Manifesto Ágil**, que valoriza:

- **indivíduos e interações** mais que processos e ferramentas;
- **software funcionando** mais que documentação completa;
- **colaboração com o cliente** mais que negociação de contrato;
- **responder a mudanças** mais que seguir um plano.

Não é "sem processo"; é **ciclos curtos**: entregar um pedacinho funcionando, mostrar, **aprender com o retorno** e ajustar. Como o mundo muda, errar cedo e barato é melhor do que acertar tarde.

## Scrum

O método ágil mais conhecido organiza o trabalho em **sprints**: ciclos de 1 a 4 semanas.

- **Product Backlog**: a lista de tudo o que se quer, ordenada por prioridade (do *Product Owner*, que representa o cliente).
- **Planejamento da sprint**: o time escolhe do topo da lista o que **cabe** na sprint, conforme a sua **velocidade** (quantos pontos entregou nas sprints anteriores).
- **Reunião diária** (*daily*): 15 minutos, "o que fiz, o que farei, o que me bloqueia".
- **Revisão**: mostra-se o que ficou pronto ao cliente.
- **Retrospectiva**: o time discute **como melhorar** o próprio jeito de trabalhar.

Os itens são estimados em **pontos** (uma medida **relativa** de esforço e incerteza, não de horas): "essa tarefa é o dobro daquela". A **velocidade** média ajuda a prever quantas sprints faltam.

## Kanban

Um quadro com colunas (**A fazer → Fazendo → Feito**). A regra central é **limitar o trabalho em andamento** (WIP): "no máximo 3 coisas em *Fazendo*". Isso evita começar tudo e não terminar nada, e deixa os **gargalos** visíveis. Não tem sprints, o fluxo é contínuo.

## Qual escolher?

| | Cascata | Scrum | Kanban |
|---|---|---|---|
| Ritmo | fases | sprints fixas | fluxo contínuo |
| Mudança | cara | bem-vinda entre sprints | a qualquer hora |
| Bom para | requisitos fixos | produtos novos | suporte, manutenção |

Na prática, **cada time mistura** o que funciona.
`,
      r`
How do you organise the team's work? There are two big families.

## Waterfall

The stages happen **one after the other**, like a waterfall: requirements → design → code → tests → delivery. Each phase ends before the next. It is predictable and well documented. The problem: the customer only **sees the software at the end**, months or years later, and finds out it is not what they wanted; going back is expensive. It works when requirements are **stable and well known** (an aircraft control system, for example).

## Agile

In 2001, 17 people wrote the **Agile Manifesto**, which values:

- **individuals and interactions** over processes and tools;
- **working software** over comprehensive documentation;
- **customer collaboration** over contract negotiation;
- **responding to change** over following a plan.

It is not "no process"; it is **short cycles**: deliver a little piece that works, show it, **learn from the feedback** and adjust. Since the world changes, failing early and cheaply is better than getting it right late.

## Scrum

The best-known agile method organises work into **sprints**: cycles of 1 to 4 weeks.

- **Product Backlog**: the list of everything wanted, ordered by priority (by the *Product Owner*, who represents the customer).
- **Sprint planning**: the team picks from the top of the list what **fits** in the sprint, according to its **velocity** (how many points it delivered in previous sprints).
- **Daily meeting** (*daily*): 15 minutes, "what I did, what I will do, what blocks me".
- **Review**: what got done is shown to the customer.
- **Retrospective**: the team discusses **how to improve** its own way of working.

Items are estimated in **points** (a **relative** measure of effort and uncertainty, not of hours): "this task is twice that one". The average **velocity** helps predict how many sprints are left.

## Kanban

A board with columns (**To do → Doing → Done**). The central rule is to **limit work in progress** (WIP): "at most 3 things in *Doing*". This avoids starting everything and finishing nothing, and makes **bottlenecks** visible. There are no sprints, the flow is continuous.

## Which one to choose?

| | Waterfall | Scrum | Kanban |
|---|---|---|---|
| Rhythm | phases | fixed sprints | continuous flow |
| Change | expensive | welcome between sprints | any time |
| Good for | fixed requirements | new products | support, maintenance |

In practice, **each team mixes** what works.
`,
    ],
    [
      ["es-cascata", ["Cascata (waterfall)", "Waterfall"], ["Etapas uma depois da outra, sem voltar. Previsível, mas o cliente só vê o software no fim.", "Stages one after the other, with no going back. Predictable, but the customer only sees the software at the end."]],
      ["es-agil", ["Métodos ágeis", "Agile methods"], ["Ciclos curtos de entrega, retorno do cliente e adaptação à mudança, em vez de um grande plano fixo.", "Short delivery cycles, customer feedback and adaptation to change, instead of one big fixed plan."]],
      ["es-sprint", ["Sprint e backlog", "Sprint and backlog"], ["Sprint: ciclo curto de trabalho. Backlog: a lista priorizada de tudo o que se quer construir.", "Sprint: a short work cycle. Backlog: the prioritised list of everything to be built."]],
      ["es-velocidade", ["Pontos e velocidade", "Points and velocity"], ["Pontos medem esforço relativo; a velocidade é quantos pontos o time entrega por sprint, e serve para prever prazos.", "Points measure relative effort; velocity is how many points the team delivers per sprint, used to predict deadlines."]],
      ["es-kanban", ["Kanban e WIP", "Kanban and WIP"], ["Quadro de fluxo contínuo que limita o trabalho em andamento para evitar gargalos.", "A continuous-flow board that limits work in progress to avoid bottlenecks."]],
    ],
  ),
  quiz("bk-es-1-quiz", ["Quiz: o que é engenharia de software", "Quiz: what software engineering is"], [
    choice(["Onde está a maior parte do custo de um software ao longo da vida?", "Where is most of a software's cost over its lifetime?"], [["Na manutenção", "In maintenance"], ["Na primeira versão", "In the first version"], ["No computador usado", "In the computer used"], ["Na embalagem", "In the packaging"]], 0, ["Corrigir e evoluir custa mais do que escrever a primeira versão.", "Fixing and evolving costs more than writing the first version."]),
    choice(["O que foi a \"crise do software\"?", "What was the \"software crisis\"?"], [["Projetos que estouravam prazo e orçamento e não atendiam o cliente", "Projects that blew deadlines and budgets and did not satisfy the customer"], ["A falta de computadores", "A lack of computers"], ["Um vírus", "A virus"], ["Uma lei", "A law"]], 0, ["Nos anos 1960; levou ao termo \"engenharia de software\".", "In the 1960s; it led to the term \"software engineering\"."]),
    choice(["Qual a principal fraqueza do modelo em cascata?", "What is the main weakness of the waterfall model?"], [["O cliente só vê o software no fim", "The customer only sees the software at the end"], ["Não tem fases", "It has no phases"], ["É rápido demais", "It is too fast"], ["Não permite testes", "It does not allow tests"]], 0, ["Descobrir tarde que não era isso custa caro.", "Finding out late that it was not that is expensive."]),
    choice(["O que é a velocidade (velocity) num time Scrum?", "What is velocity in a Scrum team?"], [["Quantos pontos o time entrega, em média, por sprint", "How many points the team delivers, on average, per sprint"], ["A rapidez de digitar", "Typing speed"], ["A internet do escritório", "The office internet"], ["Quantas reuniões por dia", "How many meetings per day"]], 0, ["Serve para prever quantas sprints faltam.", "It helps predict how many sprints are left."]),
    num(["Um time entrega 20 pontos por sprint. Quantas sprints são necessárias para um backlog de 70 pontos?", "A team delivers 20 points per sprint. How many sprints are needed for a 70-point backlog?"], 4, ["70 ÷ 20 = 3,5, arredonda para cima: 4.", "70 ÷ 20 = 3.5, rounded up: 4."]),
    choice(["Qual é a regra central do Kanban?", "What is Kanban's central rule?"], [["Limitar o trabalho em andamento (WIP)", "Limiting work in progress (WIP)"], ["Fazer reuniões de uma hora", "Holding one-hour meetings"], ["Nunca mudar nada", "Never changing anything"], ["Ter sprints de um dia", "Having one-day sprints"]], 0, ["Evita começar tudo e não terminar nada.", "It avoids starting everything and finishing nothing."]),
  ], 24),
  prog(
    "bk-es-1-sprints",
    ["Planejando sprints", "Planning sprints"],
    36,
    [r`Leia a velocidade ¦v¦ (pontos por sprint), depois ¦n¦ e depois ¦n¦ linhas ¦nome pontos¦ (o backlog, em ordem de prioridade; cada item tem no máximo ¦v¦ pontos). Distribua os itens **em ordem**: coloque-os na sprint atual enquanto a soma não passar de ¦v¦; se o próximo não couber, abra uma nova sprint. Mostre uma linha por sprint, ¦Sprint K: nomes separados por espaço (X pts)¦, e no fim ¦total: S sprints¦.`, r`Read the velocity ¦v¦ (points per sprint), then ¦n¦ and then ¦n¦ lines ¦name points¦ (the backlog, in priority order; each item has at most ¦v¦ points). Distribute the items **in order**: put them in the current sprint while the sum does not exceed ¦v¦; if the next one does not fit, open a new sprint. Print one line per sprint, ¦Sprint K: names separated by spaces (X pts)¦, and at the end ¦total: S sprints¦.`],
    ["Guarde a lista de nomes da sprint atual e a soma. Ao não caber, imprima a sprint, zere a lista e a soma e aumente o contador. No fim, imprima a última.", "Keep the current sprint's list of names and the sum. When it does not fit, print the sprint, reset the list and the sum and increase the counter. At the end, print the last one."],
    [r`v = int(input())
n = int(input())
nomes: list[str] = []
pontos: list[int] = []
for i in range(n):
    partes = input().split()
    nomes.append(partes[0])
    pontos.append(int(partes[1]))
sprint = 1
atual: list[str] = []
soma = 0
# distribua os itens em ordem, abrindo uma sprint nova quando o próximo não couber
print("Sprint " + str(sprint) + ": " + " ".join(atual) + " (" + str(soma) + " pts)")
print("total: " + str(sprint) + " sprints")
`, r`v = int(input())
n = int(input())
nomes: list[str] = []
pontos: list[int] = []
for i in range(n):
    partes = input().split()
    nomes.append(partes[0])
    pontos.append(int(partes[1]))
sprint = 1
atual: list[str] = []
soma = 0
# distribute the items in order, opening a new sprint when the next one does not fit
print("Sprint " + str(sprint) + ": " + " ".join(atual) + " (" + str(soma) + " pts)")
print("total: " + str(sprint) + " sprints")
`],
    ["10\n5\nlogin 5\ncadastro 3\nbusca 8\nperfil 2\nrelatorio 7\n", "5\n3\na 5\nb 5\nc 5\n", "20\n2\nx 4\ny 6\n"],
  ),
]);

/* ───────── capítulo 2: requisitos ───────── */
export const es2 = mod("bk-es-c2", ["2. Requisitos: o que construir", "2. Requirements: what to build"], [
  page(
    "bk-es-2-requisitos",
    ["Entender o problema antes de escrever código", "Understanding the problem before writing code"],
    [
      r`
A maior causa de projeto fracassado **não é código ruim**: é construir **a coisa errada**. Os **requisitos** descrevem o que o sistema deve fazer e sob quais condições. Descobri-los é uma habilidade humana, com mais conversa do que tecnologia.

## Dois tipos de requisito

| Tipo | O que descreve | Exemplo |
|---|---|---|
| **Funcional** | **o que** o sistema faz | "o usuário pode redefinir a senha por e-mail" |
| **Não funcional** | **como** ele deve ser: qualidade | "a página carrega em menos de 2 s"; "só o dono vê os próprios dados"; "funciona no celular" |

Os não funcionais são **esquecidos com frequência** e custam caro depois. Os clássicos: **desempenho**, **segurança**, **disponibilidade** ("no ar 99,9% do tempo"), **usabilidade**, **escalabilidade**, **manutenibilidade**.

## Quem é o "cliente"?

Quase nunca é uma pessoa só. São os **interessados** (*stakeholders*): quem paga, quem usa, quem opera, quem é afetado. Eles querem coisas **diferentes e às vezes opostas**; achar o equilíbrio é parte do trabalho.

## Como descobrir o que as pessoas precisam

- **Entrevistas**: pergunte "como você faz isso hoje?" mais do que "o que você quer?". As pessoas descrevem **soluções** ("quero um botão azul") quando você precisa do **problema** ("perco 2 horas por semana copiando dados").
- **Observação**: ver alguém usar o sistema antigo revela o que ninguém diria.
- **Protótipos**: um desenho de telas, em papel, mostra mal-entendidos em minutos, antes de qualquer código.
- **Perguntar "por quê?" cinco vezes** acha a necessidade por trás do pedido.

## Sinais de requisito ruim

- **Vago**: "o sistema deve ser rápido". Quão rápido? Meça: "95% das buscas respondem em até 300 ms".
- **Ambíguo**: "os usuários mais antigos têm desconto". Mais antigos em idade ou em tempo de conta?
- **Não testável**: se não há como verificar, não é requisito, é desejo.
- **Misto de solução e problema**: "use o banco X" é uma decisão de design, não um requisito.

Um bom requisito é **claro, testável, necessário e rastreável** (dá para ligar a ele o código e os testes que o atendem).
`,
      r`
The biggest cause of a failed project is **not bad code**: it is building **the wrong thing**. **Requirements** describe what the system must do and under what conditions. Discovering them is a human skill, with more conversation than technology.

## Two types of requirement

| Type | What it describes | Example |
|---|---|---|
| **Functional** | **what** the system does | "the user can reset the password by email" |
| **Non-functional** | **how** it must be: quality | "the page loads in under 2 s"; "only the owner sees their own data"; "works on mobile" |

Non-functional ones are **often forgotten** and cost a lot later. The classics: **performance**, **security**, **availability** ("up 99.9% of the time"), **usability**, **scalability**, **maintainability**.

## Who is the "customer"?

Almost never a single person. They are the **stakeholders**: who pays, who uses, who operates, who is affected. They want **different and sometimes opposite** things; finding the balance is part of the job.

## How to find out what people need

- **Interviews**: ask "how do you do this today?" more than "what do you want?". People describe **solutions** ("I want a blue button") when you need the **problem** ("I lose 2 hours a week copying data").
- **Observation**: watching someone use the old system reveals what nobody would say.
- **Prototypes**: a sketch of screens, on paper, shows misunderstandings in minutes, before any code.
- **Asking "why?" five times** finds the need behind the request.

## Signs of a bad requirement

- **Vague**: "the system must be fast". How fast? Measure it: "95% of searches answer within 300 ms".
- **Ambiguous**: "older users get a discount". Older in age or in account time?
- **Not testable**: if there is no way to verify it, it is not a requirement, it is a wish.
- **A mix of solution and problem**: "use database X" is a design decision, not a requirement.

A good requirement is **clear, testable, necessary and traceable** (you can link to it the code and the tests that satisfy it).
`,
    ],
    [
      ["es-requisito", ["Requisito funcional e não funcional", "Functional and non-functional requirement"], ["Funcional: o que o sistema faz. Não funcional: como ele deve ser (desempenho, segurança, disponibilidade...).", "Functional: what the system does. Non-functional: how it must be (performance, security, availability...)."]],
      ["es-stakeholder", ["Interessados (stakeholders)", "Stakeholders"], ["Quem paga, usa, opera ou é afetado pelo sistema, com necessidades que podem se opor.", "Whoever pays for, uses, operates or is affected by the system, with needs that may conflict."]],
      ["es-prototipo", ["Protótipo", "Prototype"], ["Um desenho ou versão simples das telas que revela mal-entendidos antes de escrever código.", "A drawing or simple version of the screens that reveals misunderstandings before writing code."]],
      ["es-testavel", ["Requisito testável", "Testable requirement"], ["Um requisito escrito de forma que dá para verificar objetivamente se foi cumprido.", "A requirement written in a way that lets you objectively check whether it was met."]],
    ],
  ),
  page(
    "bk-es-2-historias",
    ["Histórias de usuário e critérios de aceitação", "User stories and acceptance criteria"],
    [
      r`
Nos times ágeis, em vez de documentos de 200 páginas, os requisitos viram **histórias de usuário** (*user stories*): descrições curtas do que **uma pessoa** precisa, em linguagem do dia a dia.

## O formato

> **Como** <papel>, **quero** <ação>, **para** <benefício>.

Exemplos:

- Como **cliente**, quero **salvar meus endereços**, para **não digitar tudo a cada compra**.
- Como **administrador**, quero **bloquear um usuário**, para **impedir abusos**.

Cada parte tem um propósito: o **papel** diz *quem* (e evita a história "genérica"); a **ação** diz *o quê*; e o **benefício** diz *por quê*, a parte mais importante, pois deixa o time propor **alternativas** que cheguem ao mesmo valor.

## INVEST: o que torna uma história boa

| Letra | Significa | Em outras palavras |
|---|---|---|
| **I** | Independente | dá para fazer sem esperar outra |
| **N** | Negociável | os detalhes se conversam |
| **V** | Valiosa | entrega valor a alguém |
| **E** | Estimável | o time consegue calcular o esforço |
| **S** | Pequena (*Small*) | cabe numa sprint |
| **T** | Testável | dá para saber que acabou |

Uma história grande demais é um **épico**, e deve ser **quebrada** em histórias menores.

## Critérios de aceitação: "quando está pronto?"

Cada história tem **critérios** que dizem **quando está pronta**. Um formato popular é o **Dado / Quando / Então** (*Given / When / Then*):

¦¦¦text
Dado que tenho 2 endereços salvos
Quando faço uma compra e escolho o endereço 1
Então o pedido é enviado para o endereço 1
¦¦¦

Esses critérios viram **testes**, e às vezes literalmente: ferramentas como o Cucumber executam essas frases como testes automáticos. É o elo entre **requisito** e **teste**.

## Priorizar: não dá para fazer tudo

Há sempre mais ideias do que tempo. O método **MoSCoW** ajuda a decidir:

- **M**ust (**precisa**): sem isso o produto não serve.
- **S**hould (**deveria**): importante, mas há contorno.
- **C**ould (**poderia**): bom ter.
- **W**on't (**não agora**): fica para depois.

E o **MVP** (*Minimum Viable Product*, produto mínimo viável) é a menor versão que **já ensina algo** ao ser usada por gente real: lançar cedo para **aprender** o que realmente importa antes de gastar meses construindo o que ninguém quer.
`,
      r`
In agile teams, instead of 200-page documents, requirements become **user stories**: short descriptions of what **one person** needs, in everyday language.

## The format

> **As a** <role>, **I want** <action>, **so that** <benefit>.

Examples:

- As a **customer**, I want to **save my addresses**, so that I **do not type everything on each purchase**.
- As an **administrator**, I want to **block a user**, so that I can **stop abuse**.

Each part has a purpose: the **role** says *who* (and avoids the "generic" story); the **action** says *what*; and the **benefit** says *why*, the most important part, since it lets the team propose **alternatives** that reach the same value.

## INVEST: what makes a story good

| Letter | Means | In other words |
|---|---|---|
| **I** | Independent | can be done without waiting for another |
| **N** | Negotiable | details are discussed |
| **V** | Valuable | delivers value to someone |
| **E** | Estimable | the team can work out the effort |
| **S** | Small | fits in a sprint |
| **T** | Testable | you can tell when it is done |

A story that is too large is an **epic**, and should be **split** into smaller stories.

## Acceptance criteria: "when is it done?"

Each story has **criteria** that say **when it is done**. A popular format is **Given / When / Then**:

¦¦¦text
Given I have 2 saved addresses
When I make a purchase and choose address 1
Then the order is shipped to address 1
¦¦¦

These criteria become **tests**, sometimes literally: tools like Cucumber run these sentences as automated tests. It is the link between **requirement** and **test**.

## Prioritising: you cannot do everything

There are always more ideas than time. The **MoSCoW** method helps decide:

- **M**ust: without this the product is useless.
- **S**hould: important, but there is a workaround.
- **C**ould: nice to have.
- **W**on't (not now): left for later.

And the **MVP** (*Minimum Viable Product*) is the smallest version that **already teaches something** when used by real people: launching early to **learn** what really matters before spending months building what nobody wants.
`,
    ],
    [
      ["es-historia", ["História de usuário", "User story"], ["\"Como <papel>, quero <ação>, para <benefício>\": um requisito curto, do ponto de vista de uma pessoa.", "\"As a <role>, I want <action>, so that <benefit>\": a short requirement from one person's point of view."]],
      ["es-invest", ["INVEST", "INVEST"], ["Os seis critérios de uma boa história: independente, negociável, valiosa, estimável, pequena e testável.", "The six criteria for a good story: independent, negotiable, valuable, estimable, small and testable."]],
      ["es-aceitacao", ["Critério de aceitação", "Acceptance criterion"], ["Uma condição objetiva (Dado/Quando/Então) que diz quando a história está pronta; vira teste.", "An objective condition (Given/When/Then) that says when the story is done; it becomes a test."]],
      ["es-moscow", ["MoSCoW", "MoSCoW"], ["Priorização em Must, Should, Could e Won't: o que precisa, o que deveria, o que poderia e o que fica para depois.", "Prioritisation into Must, Should, Could and Won't: what is needed, what should be, what could be and what is left for later."]],
      ["es-mvp", ["MVP", "MVP"], ["O produto mínimo viável: a menor versão que já ensina algo quando usada por gente real.", "The minimum viable product: the smallest version that already teaches something when used by real people."]],
    ],
  ),
  quiz("bk-es-2-quiz", ["Quiz: requisitos", "Quiz: requirements"], [
    choice(["Qual é um requisito NÃO funcional?", "Which is a NON-functional requirement?"], [["A busca responde em até 300 ms", "Search answers within 300 ms"], ["O usuário pode excluir a conta", "The user can delete the account"], ["O sistema envia e-mail de boas-vindas", "The system sends a welcome email"], ["O usuário vê o histórico", "The user sees the history"]], 0, ["Fala de como (desempenho), não de o quê.", "It is about how (performance), not what."]),
    choice(["Por que \"o sistema deve ser rápido\" é um requisito ruim?", "Why is \"the system must be fast\" a bad requirement?"], [["É vago e não dá para testar", "It is vague and cannot be tested"], ["É curto demais", "It is too short"], ["Fala de velocidade", "It talks about speed"], ["Não é ruim", "It is not bad"]], 0, ["Falta um número que se possa medir.", "It lacks a number you can measure."]),
    choice(["Em \"Como cliente, quero X, para Y\", qual parte diz o PORQUÊ?", "In \"As a customer, I want X, so that Y\", which part says WHY?"], ["Como cliente", "quero X", "para Y", "Nenhuma", ], 2, ["O benefício é a parte mais importante.", "The benefit is the most important part."]),
    choice(["A letra \"S\" do INVEST significa…", "The \"S\" in INVEST means…"], [["Pequena (cabe numa sprint)", "Small (fits in a sprint)"], ["Segura", "Safe"], ["Simples", "Simple"], ["Sistêmica", "Systemic"]], 0, ["Histórias grandes (épicos) devem ser quebradas.", "Large stories (epics) should be split."]),
    choice(["O que é um MVP?", "What is an MVP?"], [["A menor versão que já ensina algo com usuários reais", "The smallest version that already teaches something with real users"], ["A versão final perfeita", "The perfect final version"], ["Um tipo de teste", "A type of test"], ["O melhor programador", "The best programmer"]], 0, ["Lançar cedo para aprender.", "Launching early to learn."]),
    order(["Ponha em ordem os níveis do MoSCoW, do mais urgente ao que fica para depois:", "Put the MoSCoW levels in order, from most urgent to left-for-later:"], [["Must (precisa)", "Must"], ["Should (deveria)", "Should"], ["Could (poderia)", "Could"], ["Won't (não agora)", "Won't (not now)"]], ["M, S, C, W.", "M, S, C, W."]),
  ], 24),
  prog(
    "bk-es-2-historia",
    ["Validando histórias de usuário", "Validating user stories"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ linhas, cada uma uma história que deveria seguir o formato ¦Como PAPEL, quero ACAO para BENEFICIO¦ (textos sem acentos). Uma história é **válida** se começa com ¦Como ¦, depois contém ¦, quero ¦ e, **depois disso**, contém ¦ para ¦. Para as válidas mostre ¦ok: PAPEL | ACAO | BENEFICIO¦ (os três pedaços sem os conectivos); para as outras, ¦invalida¦.`, r`Read ¦n¦ and then ¦n¦ lines, each a story that should follow the format ¦Como PAPEL, quero ACAO para BENEFICIO¦ (texts without accents). A story is **valid** if it starts with ¦Como ¦, then contains ¦, quero ¦ and, **after that**, contains ¦ para ¦. For the valid ones print ¦ok: PAPEL | ACAO | BENEFICIO¦ (the three pieces without the connectives); for the others, ¦invalida¦.`],
    ["Use find() no texto e em fatias: a = historia.find(\", quero \"); depois procure \" para \" em historia[a + 8:]. O papel vai de 5 até a; a ação de a + 8 até o \" para \"; o benefício vem depois dele (+ 6).", "Use find() on the text and on slices: a = historia.find(\", quero \"); then look for \" para \" in historia[a + 8:]. The role goes from 5 to a; the action from a + 8 to the \" para \"; the benefit comes after it (+ 6)."],
    [r`n = int(input())
for i in range(n):
    historia = input().strip()
    # confira o formato e extraia papel, ação e benefício
    print("invalida")
`, r`n = int(input())
for i in range(n):
    historia = input().strip()
    # check the format and extract role, action and benefit
    print("invalida")
`],
    ["4\nComo cliente, quero salvar enderecos para nao digitar tudo\nComo admin, quero bloquear usuario para impedir abusos\nQuero um botao azul\nComo gerente, quero relatorio\n", "2\nComo aluno, quero ver notas para acompanhar o curso\nComo ana, quero x para\n", "1\nSem formato nenhum\n"],
  ),
]);

/* ───────── capítulo 3: design ───────── */
export const es3 = mod("bk-es-c3", ["3. Design e arquitetura do código", "3. Code design and architecture"], [
  page(
    "bk-es-3-design",
    ["Abstração, coesão e acoplamento", "Abstraction, cohesion and coupling"],
    [
      r`
Com os requisitos em mãos, **como organizar o código**? O design de software é a arte de **dividir um problema grande em peças pequenas que se encaixam**, de modo que dê para **entender uma peça sem entender o resto** e **mudar uma sem quebrar as outras**.

## Abstração: esconder o que não importa

Quando você chama ¦sorted(lista)¦, não precisa saber **como** a ordenação funciona: só **o que** ela faz. Isso é **abstração**: oferecer uma **interface** simples e esconder a **implementação**. Cada função, classe e módulo é uma abstração, e a qualidade do design está em **onde se traçam essas fronteiras**.

## Coesão: cada peça com um único assunto

Um módulo tem **alta coesão** quando tudo dentro dele **tem a ver com a mesma coisa**. Um módulo ¦utils¦ com "enviar e-mail, calcular imposto, desenhar botão" tem **baixa coesão**: é uma gaveta de bagunça. O princípio: **uma razão para mudar**.

## Acoplamento: o quanto uma peça depende da outra

Duas peças são **acopladas** quando mudar uma obriga a mudar a outra. Existe sempre um pouco, mas o ideal é **baixo acoplamento**.

| | Baixo acoplamento | Alto acoplamento |
|---|---|---|
| Conhecimento mútuo | só a interface | detalhes internos |
| Mudança | fica local | se espalha pelo sistema |
| Teste | cada peça sozinha | só o conjunto |

A regra de ouro do design é **alta coesão e baixo acoplamento**: peças focadas que conversam por interfaces pequenas.

## Como medir o acoplamento

Desenhe o grafo de dependências ("o módulo A usa o módulo B"). Para cada módulo, conte:

- **entrada** (*fan-in*): quantos outros dependem **dele**;
- **saída** (*fan-out*): de quantos ele depende.

A **instabilidade** é ¦saída ÷ (entrada + saída)¦. Um módulo de que **muitos dependem** e que depende de poucos (instabilidade perto de 0) é **estável**: mudá-lo é arriscado, então deve ser bem pensado. Um módulo que depende de muitos e que ninguém usa (perto de 1) é **instável**: pode mudar à vontade. O ideal é que **as dependências apontem para os módulos mais estáveis**.

Dependências em **círculo** (A usa B, B usa C, C usa A) são um mau sinal: nada pode ser entendido ou testado sozinho.

## Regras de bolso

- **DRY** (*Don't Repeat Yourself*): cada conhecimento mora **num só lugar**. Copiar e colar uma regra de negócio é plantar um bug futuro.
- **KISS** (*Keep It Simple*): a solução mais simples que resolve.
- **YAGNI** (*You Aren't Gonna Need It*): não construa hoje o que talvez precise amanhã.
`,
      r`
With the requirements in hand, **how do you organise the code**? Software design is the art of **dividing a big problem into small pieces that fit together**, so that you can **understand one piece without understanding the rest** and **change one without breaking the others**.

## Abstraction: hiding what does not matter

When you call ¦sorted(list)¦, you do not need to know **how** the sorting works: only **what** it does. That is **abstraction**: offering a simple **interface** and hiding the **implementation**. Each function, class and module is an abstraction, and the quality of the design lies in **where these borders are drawn**.

## Cohesion: each piece with a single subject

A module has **high cohesion** when everything inside it **is about the same thing**. A ¦utils¦ module with "send email, compute tax, draw button" has **low cohesion**: it is a junk drawer. The principle: **one reason to change**.

## Coupling: how much one piece depends on another

Two pieces are **coupled** when changing one forces changing the other. There is always a little, but the ideal is **low coupling**.

| | Low coupling | High coupling |
|---|---|---|
| Mutual knowledge | only the interface | internal details |
| Change | stays local | spreads through the system |
| Testing | each piece alone | only the whole |

The golden rule of design is **high cohesion and low coupling**: focused pieces that talk through small interfaces.

## How to measure coupling

Draw the dependency graph ("module A uses module B"). For each module, count:

- **fan-in**: how many others depend **on it**;
- **fan-out**: how many it depends on.

**Instability** is ¦fan-out ÷ (fan-in + fan-out)¦. A module that **many depend on** and that depends on few (instability near 0) is **stable**: changing it is risky, so it should be well thought out. A module that depends on many and that nobody uses (near 1) is **unstable**: it may change freely. The ideal is for **dependencies to point toward the most stable modules**.

Dependencies in a **circle** (A uses B, B uses C, C uses A) are a bad sign: nothing can be understood or tested alone.

## Rules of thumb

- **DRY** (*Don't Repeat Yourself*): each piece of knowledge lives **in one place**. Copy-pasting a business rule is planting a future bug.
- **KISS** (*Keep It Simple*): the simplest solution that works.
- **YAGNI** (*You Aren't Gonna Need It*): do not build today what you might need tomorrow.
`,
    ],
    [
      ["es-abstracao", ["Abstração", "Abstraction"], ["Oferecer uma interface simples e esconder a implementação: usar sorted() sem saber como ordena.", "Offering a simple interface and hiding the implementation: using sorted() without knowing how it sorts."]],
      ["es-coesao", ["Coesão", "Cohesion"], ["O quanto tudo dentro de um módulo tem a ver com a mesma coisa. Alta coesão: uma razão para mudar.", "How much everything inside a module is about the same thing. High cohesion: one reason to change."]],
      ["es-acoplamento", ["Acoplamento", "Coupling"], ["O quanto mudar uma peça obriga a mudar outra. O ideal é baixo, com conversa só por interfaces.", "How much changing one piece forces changing another. The ideal is low, talking only through interfaces."]],
      ["es-instabilidade", ["Instabilidade (fan-in e fan-out)", "Instability (fan-in and fan-out)"], ["Saída ÷ (entrada + saída): perto de 0 é estável (muitos dependem dele), perto de 1 é instável.", "Fan-out ÷ (fan-in + fan-out): near 0 is stable (many depend on it), near 1 is unstable."]],
      ["es-dry", ["DRY, KISS e YAGNI", "DRY, KISS and YAGNI"], ["Não repita conhecimento, mantenha simples e não construa hoje o que talvez precise amanhã.", "Do not repeat knowledge, keep it simple and do not build today what you might need tomorrow."]],
    ],
  ),
  page(
    "bk-es-3-padroes",
    ["Princípios SOLID, padrões e UML", "SOLID principles, patterns and UML"],
    [
      r`
## SOLID: cinco princípios de design orientado a objetos

| Letra | Princípio | Ideia |
|---|---|---|
| **S** | **Responsabilidade única** | uma classe, uma razão para mudar |
| **O** | **Aberto/fechado** | aberto para **estender**, fechado para **modificar** (novos tipos entram sem mexer no código antigo) |
| **L** | **Substituição de Liskov** | onde se espera um ¦Animal¦, qualquer subclasse deve servir **sem surpresas** |
| **I** | **Segregação de interfaces** | várias interfaces pequenas, melhor que uma gigante |
| **D** | **Inversão de dependência** | dependa de **abstrações**, não de detalhes |

O **D** é o mais útil de saber. Em vez de a classe ¦Pedido¦ criar diretamente um ¦PostgresBanco¦, ela recebe **qualquer coisa que saiba salvar** (um ¦Repositório¦). Assim, no teste você passa um falso em memória, e amanhã troca o banco sem mexer no ¦Pedido¦.

## Padrões de projeto (*design patterns*)

São **receitas para problemas que se repetem**, catalogadas em 1994 pelo livro da "Gangue dos Quatro". Alguns exemplos:

- **Singleton**: garantir **uma só instância** (cuidado: vira variável global disfarçada).
- **Factory**: uma função que **decide qual classe criar**.
- **Observer**: objetos **se inscrevem** para ser avisados de um evento (é o que o ¦onClick¦ do frontend faz).
- **Strategy**: trocar **o algoritmo** em tempo de execução (várias formas de calcular frete).
- **Adapter**: **traduzir** uma interface para outra que o resto espera.

Um padrão é **vocabulário**: dizer "isto é um Observer" resume uma conversa de meia hora. Mas **não é para aplicar sempre**: usar padrão onde não há problema é complicar à toa (volta o KISS).

## Camadas e arquiteturas

Em escala maior, o design vira **arquitetura**: como as grandes partes se organizam. Você viu no livro de **Arquitetura de Software** as camadas (rota, serviço, repositório), o monólito e os microsserviços. O princípio é o mesmo: **dependências que apontam numa só direção**, regras de negócio **no centro**, sem saber de banco, tela ou rede.

## UML: desenhar para conversar

A **UML** (*Unified Modeling Language*) é uma linguagem de **diagramas**. Os mais usados: **diagrama de classes** (quem tem o quê e quem se relaciona com quem), **de sequência** (a ordem das mensagens entre as partes, ótimo para explicar uma requisição) e **de casos de uso**. Não é para documentar tudo: um desenho no quadro **alinha o time** em dez minutos. Se o diagrama não ajuda a conversa, jogue fora.

## Decisões e registros

Boas equipes anotam **decisões de arquitetura** (os chamados ADRs): "escolhemos X em vez de Y **porque**…". Daqui a dois anos, ninguém lembrará o motivo, e o registro evita refazer a discussão ou desfazer a decisão por ignorância.
`,
      r`
## SOLID: five principles of object-oriented design

| Letter | Principle | Idea |
|---|---|---|
| **S** | **Single responsibility** | one class, one reason to change |
| **O** | **Open/closed** | open to **extension**, closed to **modification** (new types come in without touching old code) |
| **L** | **Liskov substitution** | where an ¦Animal¦ is expected, any subclass must work **without surprises** |
| **I** | **Interface segregation** | several small interfaces are better than one giant one |
| **D** | **Dependency inversion** | depend on **abstractions**, not on details |

**D** is the most useful to know. Instead of the ¦Order¦ class directly creating a ¦PostgresDatabase¦, it receives **anything that knows how to save** (a ¦Repository¦). That way, in the test you pass an in-memory fake, and tomorrow you swap the database without touching ¦Order¦.

## Design patterns

They are **recipes for problems that repeat**, catalogued in 1994 by the "Gang of Four" book. Some examples:

- **Singleton**: guaranteeing **a single instance** (careful: it becomes a disguised global variable).
- **Factory**: a function that **decides which class to create**.
- **Observer**: objects **subscribe** to be told about an event (it is what the frontend's ¦onClick¦ does).
- **Strategy**: swapping **the algorithm** at run time (several ways to compute shipping).
- **Adapter**: **translating** one interface into another that the rest expects.

A pattern is **vocabulary**: saying "this is an Observer" sums up a half-hour conversation. But it is **not to be applied everywhere**: using a pattern where there is no problem is complicating for nothing (back to KISS).

## Layers and architectures

At larger scale, design becomes **architecture**: how the big parts are organised. You saw in the **Software Architecture** book the layers (route, service, repository), the monolith and microservices. The principle is the same: **dependencies pointing in one direction**, business rules **at the centre**, knowing nothing of database, screen or network.

## UML: drawing to talk

**UML** (*Unified Modeling Language*) is a language of **diagrams**. The most used: **class diagram** (who has what and who relates to whom), **sequence diagram** (the order of messages between the parts, great for explaining a request) and **use case diagram**. It is not for documenting everything: a drawing on the whiteboard **aligns the team** in ten minutes. If the diagram does not help the conversation, throw it away.

## Decisions and records

Good teams note **architecture decisions** (called ADRs): "we chose X over Y **because**…". Two years from now, nobody will remember the reason, and the record avoids redoing the discussion or undoing the decision out of ignorance.
`,
    ],
    [
      ["es-solid", ["SOLID", "SOLID"], ["Cinco princípios de design: responsabilidade única, aberto/fechado, Liskov, segregação de interfaces e inversão de dependência.", "Five design principles: single responsibility, open/closed, Liskov, interface segregation and dependency inversion."]],
      ["es-inversao", ["Inversão de dependência", "Dependency inversion"], ["Depender de abstrações (qualquer coisa que saiba salvar) e não de detalhes (um banco específico).", "Depending on abstractions (anything that knows how to save) and not on details (a specific database)."]],
      ["es-padrao", ["Padrão de projeto", "Design pattern"], ["Uma receita catalogada para um problema que se repete: Factory, Observer, Strategy, Adapter. É vocabulário, não obrigação.", "A catalogued recipe for a recurring problem: Factory, Observer, Strategy, Adapter. It is vocabulary, not obligation."]],
      ["es-uml", ["UML", "UML"], ["Linguagem de diagramas (classes, sequência, casos de uso) para alinhar o time conversando.", "A language of diagrams (classes, sequence, use cases) to align the team through conversation."]],
      ["es-adr", ["Registro de decisão (ADR)", "Decision record (ADR)"], ["Nota curta que registra o que se decidiu e por quê, para ninguém refazer a discussão depois.", "A short note recording what was decided and why, so nobody redoes the discussion later."]],
    ],
  ),
  quiz("bk-es-3-quiz", ["Quiz: design", "Quiz: design"], [
    choice(["Qual combinação é o objetivo do bom design?", "Which combination is the goal of good design?"], [["Alta coesão e baixo acoplamento", "High cohesion and low coupling"], ["Baixa coesão e alto acoplamento", "Low cohesion and high coupling"], ["Alta coesão e alto acoplamento", "High cohesion and high coupling"], ["Tanto faz", "It does not matter"]], 0, ["Peças focadas que conversam por interfaces pequenas.", "Focused pieces that talk through small interfaces."]),
    choice(["Um módulo ¦utils¦ com e-mail, imposto e botão tem…", "A ¦utils¦ module with email, tax and button has…"], [["Baixa coesão", "Low cohesion"], ["Alta coesão", "High cohesion"], ["Nenhum acoplamento", "No coupling"], ["Boa abstração", "Good abstraction"]], 0, ["É uma gaveta de bagunça.", "It is a junk drawer."]),
    num(["Um módulo tem 3 dependentes (entrada) e depende de 1 (saída). Qual a instabilidade em percentual? (saída ÷ (entrada + saída) × 100)", "A module has 3 dependents (fan-in) and depends on 1 (fan-out). What is the instability in percent? (fan-out ÷ (fan-in + fan-out) × 100)"], 25, ["1 ÷ 4 = 25%.", "1 ÷ 4 = 25%."]),
    choice(["O que a inversão de dependência (o D do SOLID) recomenda?", "What does dependency inversion (the D of SOLID) recommend?"], [["Depender de abstrações e não de detalhes concretos", "Depending on abstractions, not on concrete details"], ["Depender só de bibliotecas", "Depending only on libraries"], ["Inverter o banco de dados", "Inverting the database"], ["Evitar classes", "Avoiding classes"]], 0, ["Facilita trocar o banco e testar com um falso.", "It makes swapping the database and testing with a fake easier."]),
    choice(["O que significa DRY?", "What does DRY mean?"], [["Cada conhecimento mora num só lugar", "Each piece of knowledge lives in one place"], ["Código sem comentários", "Code without comments"], ["Evitar funções", "Avoiding functions"], ["Programar rápido", "Programming fast"]], 0, ["Don't Repeat Yourself.", "Don't Repeat Yourself."]),
    choice(["Para que serve um diagrama UML?", "What is a UML diagram for?"], [["Alinhar o time conversando sobre o desenho", "Aligning the team by talking about the design"], ["Compilar o código", "Compiling the code"], ["Substituir os testes", "Replacing tests"], ["Medir velocidade", "Measuring speed"]], 0, ["Se não ajuda a conversa, jogue fora.", "If it does not help the conversation, throw it away."]),
  ], 24),
  prog(
    "bk-es-3-acoplamento",
    ["Medindo o acoplamento", "Measuring coupling"],
    55,
    [r`Leia ¦n¦ e depois ¦n¦ dependências ¦A B¦ (o módulo ¦A¦ depende de ¦B¦). Liste os módulos na ordem em que aparecem pela primeira vez (lendo ¦A¦ e depois ¦B¦ de cada linha). Para cada módulo mostre ¦nome entrada=E saida=S instabilidade=P%¦, onde ¦E¦ é quantos módulos dependem dele (aparece como ¦B¦), ¦S¦ é de quantos ele depende (aparece como ¦A¦) e ¦P¦ é ¦S * 100 // (E + S)¦. Por fim mostre ¦mais instavel: NOME¦ (o primeiro de maior instabilidade).`, r`Read ¦n¦ and then ¦n¦ dependencies ¦A B¦ (module ¦A¦ depends on ¦B¦). List the modules in the order they first appear (reading ¦A¦ and then ¦B¦ of each line). For each module print ¦name entrada=E saida=S instabilidade=P%¦, where ¦E¦ is how many modules depend on it (appears as ¦B¦), ¦S¦ is how many it depends on (appears as ¦A¦) and ¦P¦ is ¦S * 100 // (E + S)¦. Finally print ¦mais instavel: NAME¦ (the first with the highest instability).`],
    ["Dois dicionários entrada e saida, e uma lista com a ordem dos nomes. Ao ver um nome novo, inicialize os dois contadores em 0.", "Two dictionaries entrada and saida, and a list with the order of names. On seeing a new name, initialise both counters to 0."],
    [r`n = int(input())
ordem: list[str] = []
entrada: dict[str, int] = {}
saida: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    a = partes[0]
    b = partes[1]
    # registre a e b (se novos) e conte a dependência
for nome in ordem:
    print(nome, "entrada=" + str(entrada[nome]), "saida=" + str(saida[nome]), "instabilidade=0%")
print("mais instavel:", ordem[0])
`, r`n = int(input())
ordem: list[str] = []
entrada: dict[str, int] = {}
saida: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    a = partes[0]
    b = partes[1]
    # register a and b (if new) and count the dependency
for nome in ordem:
    print(nome, "entrada=" + str(entrada[nome]), "saida=" + str(saida[nome]), "instabilidade=0%")
print("mais instavel:", ordem[0])
`],
    ["5\nui api\nui auth\napi db\napi auth\nauth db\n", "3\nA B\nB C\nA C\n", "2\nx y\nz y\n"],
  ),
]);

/* ───────── capítulo 4: git ───────── */
export const es4 = mod("bk-es-c4", ["4. Controle de versão e git", "4. Version control and git"], [
  page(
    "bk-es-4-git",
    ["Commits, branches e a máquina do tempo", "Commits, branches and the time machine"],
    [
      r`
Quem nunca teve pastas como ¦trabalho_final¦, ¦trabalho_final2¦, ¦trabalho_final_AGORA_vai¦? O **controle de versão** resolve isso: um sistema que **guarda o histórico de todas as mudanças**, permite **voltar a qualquer ponto** e deixa **várias pessoas trabalharem juntas** sem sobrescrever o trabalho umas das outras. O mais usado do mundo é o **git** (criado por Linus Torvalds, o mesmo do Linux, em 2005).

## Os conceitos

- **Repositório** (*repo*): a pasta do projeto **com o histórico**.
- **Commit**: uma **fotografia** do projeto num momento, com **autor, data e mensagem**. Cada commit tem um identificador único (um *hash*, como ¦a3f9c21¦) e **aponta para o anterior**, formando uma corrente.
- **Branch** (ramo): uma **linha de trabalho independente**, que parte de um commit. O ramo principal costuma se chamar ¦main¦.
- **Merge**: juntar um ramo de volta em outro.
- **Remoto** (*remote*): uma cópia do repositório em outro lugar, como o GitHub.

¦¦¦text
main:     A --- B --- C ------------ F      (F = merge)
                       \          /
funcionalidade:         D --- E --
¦¦¦

## O fluxo do dia a dia

¦¦¦bash
git status              # o que mudou?
git add arquivo.py      # separar para o próximo commit ("staging")
git commit -m "Corrige o cálculo do frete"
git pull                # trazer as mudanças dos outros
git push                # enviar as minhas
git log --oneline       # ver o histórico
¦¦¦

O **staging** (área de preparação) é um detalhe útil: você escolhe **exatamente o que entra** no commit, e pode separar uma mudança grande em commits pequenos e coerentes.

## Boas mensagens de commit

A mensagem é uma carta para o **você do futuro**. Compare:

- ❌ ¦arrumei¦, ¦mudanças¦, ¦asdf¦
- ✅ ¦Corrige o cálculo do frete para pedidos acima de 1 kg¦

Regras: **uma linha curta** dizendo **o quê** (no imperativo), e, se precisar, um parágrafo explicando **por quê**. **Um commit, uma ideia**: assim cada um pode ser entendido, revisado e **desfeito** isoladamente.

## O que NÃO colocar no git

- **Segredos**: senhas, chaves de API (um arquivo ¦.env¦). Quem as sobe, mesmo apagando depois, deve **considerá-las vazadas**: o histórico guarda tudo. Troque a chave.
- **Arquivos gerados** (a pasta ¦node_modules¦, binários compilados): vão num arquivo ¦.gitignore¦.
- Arquivos **muito grandes**.

O git também é uma **máquina do tempo**: ¦git revert¦ desfaz um commit criando outro; ¦git bisect¦ acha, por busca binária (você já a conhece), **qual commit introduziu um bug**.
`,
      r`
Who has never had folders like ¦final_work¦, ¦final_work2¦, ¦final_work_NOW_it_works¦? **Version control** solves that: a system that **keeps the history of all changes**, lets you **go back to any point** and lets **several people work together** without overwriting each other's work. The most used in the world is **git** (created by Linus Torvalds, the same of Linux, in 2005).

## The concepts

- **Repository** (*repo*): the project folder **with its history**.
- **Commit**: a **snapshot** of the project at a moment, with **author, date and message**. Each commit has a unique identifier (a *hash*, like ¦a3f9c21¦) and **points to the previous one**, forming a chain.
- **Branch**: an **independent line of work**, starting from a commit. The main branch is usually called ¦main¦.
- **Merge**: joining a branch back into another.
- **Remote**: a copy of the repository somewhere else, such as GitHub.

¦¦¦text
main:     A --- B --- C ------------ F      (F = merge)
                       \          /
feature:                D --- E --
¦¦¦

## The day-to-day flow

¦¦¦bash
git status              # what changed?
git add file.py         # set aside for the next commit ("staging")
git commit -m "Fix shipping calculation"
git pull                # bring in others' changes
git push                # send mine
git log --oneline       # see the history
¦¦¦

**Staging** (the preparation area) is a useful detail: you choose **exactly what goes into** the commit, and can split a big change into small, coherent commits.

## Good commit messages

The message is a letter to **your future self**. Compare:

- ❌ ¦fixed¦, ¦changes¦, ¦asdf¦
- ✅ ¦Fix shipping calculation for orders over 1 kg¦

Rules: **a short line** saying **what** (in the imperative), and, if needed, a paragraph explaining **why**. **One commit, one idea**: that way each can be understood, reviewed and **undone** in isolation.

## What NOT to put in git

- **Secrets**: passwords, API keys (a ¦.env¦ file). Whoever pushes them, even deleting later, must **consider them leaked**: the history keeps everything. Change the key.
- **Generated files** (the ¦node_modules¦ folder, compiled binaries): they go in a ¦.gitignore¦ file.
- **Very large** files.

Git is also a **time machine**: ¦git revert¦ undoes a commit by creating another; ¦git bisect¦ finds, by binary search (which you already know), **which commit introduced a bug**.
`,
    ],
    [
      ["es-git", ["git e repositório", "git and repository"], ["O sistema de controle de versão mais usado: guarda todo o histórico de um projeto e deixa várias pessoas trabalharem juntas.", "The most used version control system: it keeps a project's whole history and lets several people work together."]],
      ["es-commit", ["Commit", "Commit"], ["Uma fotografia do projeto com autor, data e mensagem, ligada ao commit anterior por um hash.", "A snapshot of the project with author, date and message, linked to the previous commit by a hash."]],
      ["es-branch", ["Branch e merge", "Branch and merge"], ["Branch: linha de trabalho independente. Merge: juntar um ramo de volta em outro.", "Branch: an independent line of work. Merge: joining a branch back into another."]],
      ["es-gitignore", ["Segredos e .gitignore", "Secrets and .gitignore"], ["Senhas e chaves nunca vão para o git (o histórico guarda tudo); arquivos gerados vão no .gitignore.", "Passwords and keys never go into git (the history keeps everything); generated files go in .gitignore."]],
      ["es-bisect", ["git bisect", "git bisect"], ["Acha por busca binária qual commit introduziu um bug.", "Finds by binary search which commit introduced a bug."]],
    ],
  ),
  page(
    "bk-es-4-colaboracao",
    ["Pull request, conflitos e fluxos de equipe", "Pull requests, conflicts and team workflows"],
    [
      r`
## Pull request: pedir para juntar

Em equipe, ninguém escreve direto no ramo ¦main¦. O fluxo comum é:

1. Criar um **ramo** para a tarefa (¦git switch -c corrige-frete¦).
2. Fazer commits pequenos e **enviar** o ramo.
3. Abrir um **pull request** (PR, ou *merge request*): um pedido de "por favor, juntem isso ao ¦main¦".
4. O **CI** roda os testes automaticamente (veremos isso adiante).
5. Colegas **revisam** o código e comentam.
6. Aprovado e com testes verdes, o PR é **mesclado**.

Isso garante que **todo código tem um segundo par de olhos** e passa pelos testes **antes** de chegar ao principal. Boas práticas de um PR: **pequeno** (menos de 400 linhas se possível: ninguém revisa bem 3000), com **descrição** do que e por quê, e foco em **uma coisa**.

## Conflitos: quando duas pessoas mexem no mesmo trecho

O git junta as mudanças **automaticamente** se elas estiverem em lugares diferentes do arquivo. Mas se duas pessoas **alteram a mesma linha** de maneiras diferentes, o git **não sabe quem tem razão** e marca um **conflito**:

¦¦¦text
<<<<<<< HEAD
preco = 10
=======
preco = 12
>>>>>>> promocao
¦¦¦

Você decide (fica uma das versões, a outra, ou uma mistura), apaga as marcas e faz o commit.

A lógica do git para cada linha é um **merge de três vias**, com o **ancestral comum** (a **base**) e as duas versões, a **nossa** e a **deles**:

| Nossa × base | Deles × base | Resultado |
|---|---|---|
| igual à base | mudou | fica a **deles** |
| mudou | igual à base | fica a **nossa** |
| mudou igual à deles | | fica essa (a mesma) |
| **mudou, e diferente** | **mudou** | **conflito** |

Só há conflito quando **os dois lados mudaram a mesma coisa de formas diferentes**. Para **evitar** conflitos: ramos de **vida curta**, **trazer o ¦main¦ para o seu ramo com frequência**, e conversar quando duas pessoas mexem na mesma parte.

## Fluxos de equipe

- **Trunk-based**: todos integram no ¦main¦ **várias vezes por dia**, em mudanças minúsculas, com *feature flags* para esconder o que não está pronto. Combina com entrega contínua.
- **Git Flow**: ramos de longa duração (¦develop¦, ¦release¦, ¦hotfix¦). Mais cerimônia; faz sentido com versões fixas e lançamentos.
- **Fork e PR**: no código aberto, você faz uma **cópia** (*fork*) do projeto, muda na sua cópia e pede a inclusão, sem precisar de permissão para escrever no original.

## Boa convivência

Nunca reescreva o histórico **já compartilhado** (¦git push --force¦ no ramo principal é como rasgar páginas de um caderno que outras pessoas estão lendo). Se errou, **crie um commit novo** que conserta.
`,
      r`
## Pull request: asking to merge

In a team, nobody writes straight to the ¦main¦ branch. The common flow is:

1. Create a **branch** for the task (¦git switch -c fix-shipping¦).
2. Make small commits and **push** the branch.
3. Open a **pull request** (PR, or *merge request*): a request of "please merge this into ¦main¦".
4. **CI** runs the tests automatically (we will see this later).
5. Colleagues **review** the code and comment.
6. Approved and with green tests, the PR is **merged**.

This ensures that **all code gets a second pair of eyes** and goes through the tests **before** reaching the main branch. Good PR practices: **small** (under 400 lines if possible: nobody reviews 3000 well), with a **description** of what and why, and focused on **one thing**.

## Conflicts: when two people touch the same spot

Git merges changes **automatically** if they are in different places of the file. But if two people **change the same line** in different ways, git **does not know who is right** and marks a **conflict**:

¦¦¦text
<<<<<<< HEAD
price = 10
=======
price = 12
>>>>>>> promotion
¦¦¦

You decide (one version stays, the other, or a mix), delete the marks and commit.

Git's logic for each line is a **three-way merge**, with the **common ancestor** (the **base**) and the two versions, **ours** and **theirs**:

| Ours × base | Theirs × base | Result |
|---|---|---|
| same as base | changed | **theirs** stays |
| changed | same as base | **ours** stays |
| changed the same as theirs | | that one stays (the same) |
| **changed, and different** | **changed** | **conflict** |

There is a conflict only when **both sides changed the same thing in different ways**. To **avoid** conflicts: **short-lived** branches, **bringing ¦main¦ into your branch often**, and talking when two people touch the same part.

## Team workflows

- **Trunk-based**: everyone integrates into ¦main¦ **several times a day**, in tiny changes, with *feature flags* to hide what is not ready. It fits continuous delivery.
- **Git Flow**: long-lived branches (¦develop¦, ¦release¦, ¦hotfix¦). More ceremony; makes sense with fixed versions and launches.
- **Fork and PR**: in open source, you make a **copy** (*fork*) of the project, change it in your copy and ask for inclusion, without needing write permission on the original.

## Good manners

Never rewrite **already shared** history (¦git push --force¦ on the main branch is like tearing pages out of a notebook other people are reading). If you made a mistake, **create a new commit** that fixes it.
`,
    ],
    [
      ["es-pr", ["Pull request", "Pull request"], ["Um pedido para juntar um ramo no principal, com revisão dos colegas e testes automáticos antes.", "A request to merge a branch into the main one, with colleagues' review and automatic tests first."]],
      ["es-conflito", ["Conflito de merge", "Merge conflict"], ["Quando dois lados mudaram a mesma linha de modos diferentes e o git não sabe qual vale.", "When both sides changed the same line in different ways and git does not know which counts."]],
      ["es-tresvias", ["Merge de três vias", "Three-way merge"], ["Compara a base, a nossa versão e a deles: só há conflito se os dois lados mudaram diferente.", "Compares the base, our version and theirs: there is a conflict only if both sides changed differently."]],
      ["es-trunk", ["Trunk-based e Git Flow", "Trunk-based and Git Flow"], ["Duas formas de organizar ramos: integrar no principal várias vezes ao dia, ou usar ramos de longa vida.", "Two ways of organising branches: integrating into the main one several times a day, or using long-lived branches."]],
      ["es-fork", ["Fork", "Fork"], ["Uma cópia de um projeto na sua conta, para propor mudanças sem permissão de escrita no original.", "A copy of a project in your account, to propose changes without write permission on the original."]],
    ],
  ),
  quiz("bk-es-4-quiz", ["Quiz: git", "Quiz: git"], [
    choice(["O que é um commit?", "What is a commit?"], [["Uma fotografia do projeto com autor, data e mensagem", "A snapshot of the project with author, date and message"], ["Um ramo", "A branch"], ["Um servidor", "A server"], ["Um erro", "An error"]], 0, ["Cada commit aponta para o anterior.", "Each commit points to the previous one."]),
    choice(["Qual é uma boa mensagem de commit?", "Which is a good commit message?"], [["Corrige o cálculo do frete acima de 1 kg", "Fix shipping calculation above 1 kg"], ["arrumei", "fixed"], ["asdf", "asdf"], ["mudanças", "changes"]], 0, ["Diz o que mudou, no imperativo.", "It says what changed, in the imperative."]),
    choice(["Você subiu uma senha no git sem querer e apagou no commit seguinte. Ela está segura?", "You accidentally pushed a password to git and deleted it in the next commit. Is it safe?"], [["Não: o histórico guarda tudo; troque a senha", "No: the history keeps everything; change the password"], ["Sim, foi apagada", "Yes, it was deleted"], ["Sim, o git criptografa", "Yes, git encrypts"], ["Depende do dia", "Depends on the day"]], 0, ["Considere-a vazada.", "Consider it leaked."]),
    choice(["Quando acontece um conflito de merge?", "When does a merge conflict happen?"], [["Quando os dois lados mudaram a mesma linha de formas diferentes", "When both sides changed the same line in different ways"], ["Sempre que há dois ramos", "Whenever there are two branches"], ["Quando o servidor cai", "When the server is down"], ["Quando o commit é grande", "When the commit is big"]], 0, ["Se só um lado mudou, o git resolve sozinho.", "If only one side changed, git resolves it alone."]),
    choice(["Por que um pull request pequeno é melhor?", "Why is a small pull request better?"], [["É revisado com mais atenção e entra com menos risco", "It is reviewed more carefully and goes in with less risk"], ["Ocupa menos disco", "It takes less disk"], ["Não precisa de testes", "It needs no tests"], ["O git exige", "Git requires it"]], 0, ["Ninguém revisa bem 3000 linhas.", "Nobody reviews 3000 lines well."]),
    choice(["Qual comando acha, por busca binária, o commit que introduziu um bug?", "Which command finds, by binary search, the commit that introduced a bug?"], ["git bisect", "git log", "git add", "git push"], 0, ["Metade do histórico a cada passo.", "Half of the history at each step."]),
  ], 24),
  prog(
    "bk-es-4-merge",
    ["Merge de três vias", "Three-way merge"],
    36,
    [r`Simule o merge de três vias, linha a linha. Leia ¦n¦ e depois ¦n¦ linhas ¦base nossa deles¦ (três palavras). Para cada linha: se ¦nossa¦ e ¦deles¦ são iguais, fica ¦nossa¦; senão, se ¦nossa¦ é igual à ¦base¦, fica ¦deles¦; senão, se ¦deles¦ é igual à ¦base¦, fica ¦nossa¦; senão é um conflito e mostre ¦CONFLITO(nossa|deles)¦. Mostre o resultado de cada linha e, no fim, ¦conflitos: K¦.`, r`Simulate the three-way merge, line by line. Read ¦n¦ and then ¦n¦ lines ¦base ours theirs¦ (three words). For each line: if ¦ours¦ and ¦theirs¦ are equal, ¦ours¦ stays; otherwise, if ¦ours¦ equals ¦base¦, ¦theirs¦ stays; otherwise, if ¦theirs¦ equals ¦base¦, ¦ours¦ stays; otherwise it is a conflict and print ¦CONFLITO(ours|theirs)¦. Print the result of each line and, at the end, ¦conflitos: K¦.`],
    ["Teste nesta ordem: nossa == deles, depois nossa == base, depois deles == base. O que sobrar é conflito.", "Test in this order: ours == theirs, then ours == base, then theirs == base. What is left is a conflict."],
    [r`n = int(input())
conflitos = 0
for i in range(n):
    partes = input().split()
    base = partes[0]
    nossa = partes[1]
    deles = partes[2]
    resultado = base
    # aplique as regras do merge de três vias
    print(resultado)
print("conflitos:", conflitos)
`, r`n = int(input())
conflitos = 0
for i in range(n):
    partes = input().split()
    base = partes[0]
    nossa = partes[1]
    deles = partes[2]
    resultado = base
    # apply the three-way merge rules
    print(resultado)
print("conflitos:", conflitos)
`],
    ["5\npreco10 preco10 preco12\nlogin login login\nfrete5 frete7 frete5\ntitulo A B\nx y y\n", "3\na a a\nb c d\ne f e\n", "1\nu u v\n"],
  ),
]);
