import { choice, lesson, mod, norm, num, quiz, sq } from "./h";

const MER_NOTE: [string, string] = ["Edite o modelo `.mer` à esquerda: o diagrama e o SQL aparecem à direita. **Conferir** converte o modelo em tabelas e as testa com inserções.", "Edit the `.mer` model on the left: the diagram and the SQL show on the right. **Check** converts the model into tables and tests them with inserts."];

export const mo1 = mod("mod-1", ["1. Do problema ao modelo", "1. From the problem to the model"], [
  lesson("mod-1-niveis", ["Requisitos, regras de negócio e os três níveis", "Requirements, business rules and the three levels"], [
    `Projetar um banco começa **antes do SQL**: entender o negócio. O caminho clássico:

1. **Minimundo** e **requisitos**: o que o sistema precisa guardar e responder. Converse com quem usa. ("A clínica atende cães e gatos; cada animal tem um tutor; um veterinário atende vários animais.")
2. **Regras de negócio**: frases que viram restrições. ("Todo animal tem **exatamente um** tutor." "O mesmo animal não pode ter duas consultas no mesmo horário.")
3. **Modelo conceitual** (MER): entidades, atributos e relacionamentos, **sem** pensar em tabelas nem em SGBD. É o que se mostra ao cliente.
4. **Modelo lógico** (DER): tabelas, colunas, chaves primárias e estrangeiras. Já depende do modelo relacional, mas não de um produto.
5. **Modelo físico**: tipos exatos, índices, particionamento e o **script** do SGBD escolhido.

Dicas de ouro: **substantivos** do texto viram entidades ou atributos; **verbos** viram relacionamentos; **adjetivos e quantidades** viram atributos e cardinalidades. Pergunte sempre "**quantos?**" nos dois sentidos.

Neste modo, a extensão ¦.mer¦ (Arquivo → Novo → Modelo conceitual) escreve o modelo conceitual em texto; o app desenha o diagrama, **converte** em tabelas passo a passo e gera o SQL.`,
    `Designing a database starts **before SQL**: understanding the business. The classic path:

1. **Miniworld** and **requirements**: what the system must store and answer. Talk to its users. ("The clinic treats dogs and cats; each animal has an owner; a vet sees many animals.")
2. **Business rules**: sentences that become constraints. ("Every animal has **exactly one** owner." "The same animal cannot have two appointments at the same time.")
3. **Conceptual model** (ER): entities, attributes and relationships, **without** thinking of tables or a DBMS. This is what you show the client.
4. **Logical model** (ERD): tables, columns, primary and foreign keys. It depends on the relational model but not on a product.
5. **Physical model**: exact types, indexes, partitioning and the chosen DBMS's **script**.

Golden tips: **nouns** in the text become entities or attributes; **verbs** become relationships; **adjectives and quantities** become attributes and cardinalities. Always ask "**how many?**" in both directions.

In this mode the ¦.mer¦ extension (File → New → Conceptual model) writes the conceptual model as text; the app draws the diagram, **converts** it into tables step by step and generates the SQL.`,
  ], 10),
  quiz("mod-1-quiz", ["Quiz: do problema ao modelo", "Quiz: from the problem to the model"], [
    choice(["Qual nível de modelo mostra entidades e relacionamentos sem se preocupar com tabelas?", "Which model level shows entities and relationships without caring about tables?"], [["Físico", "Physical"], ["Lógico", "Logical"], ["Conceitual", "Conceptual"], ["Nenhum", "None"]], 2, ["O modelo conceitual (MER) é independente de tecnologia.", "The conceptual model (ER) is technology independent."]),
    choice(["Na frase \"um cliente faz vários pedidos\", \"faz\" costuma virar…", "In the sentence \"a customer places many orders\", \"places\" usually becomes…"], [["uma entidade", "an entity"], ["um relacionamento", "a relationship"], ["um índice", "an index"], ["uma coluna", "a column"]], 1, ["Verbos viram relacionamentos; substantivos, entidades.", "Verbs become relationships; nouns, entities."]),
  ], 20),
]);

export const mo2 = mod("mod-2", ["2. MER: entidades e atributos", "2. ER: entities and attributes"], [
  lesson("mod-2-mer", ["Entidades, atributos e identificadores", "Entities, attributes and identifiers"], [
    `Uma **entidade** é algo do mundo sobre o que se guardam dados (Cliente, Produto). Cada **ocorrência** é uma instância (a cliente Ana). Os **atributos** a descrevem.

Tipos de atributo (e como se escrevem no ¦.mer¦):
- **Simples**: ¦nome¦.
- **Identificador** (chave): ¦id PK¦. Distingue cada ocorrência.
- **Composto**: formado por partes: ¦endereco(rua, numero, cidade)¦.
- **Multivalorado**: vários valores: ¦telefones MULTI¦ (no desenho, elipse dupla).
- **Derivado**: calculável a partir de outros: ¦idade DERIVADO¦ (tracejado). **Não** vira coluna.
- **Único**: ¦email UNICO¦ (um candidato a chave).

¦¦¦text
entidade Cliente (id PK, nome, email UNICO, telefones MULTI, endereco(rua, numero))
entidade Produto (codigo PK, nome, preco)
¦¦¦

Boas práticas: dê **uma chave** a cada entidade; use **nomes no singular**; **não repita** um atributo que já está em outra entidade (use um relacionamento).`,
    `An **entity** is something in the world you store data about (Customer, Product). Each **occurrence** is an instance (the customer Ana). **Attributes** describe it.

Attribute kinds (and how they are written in ¦.mer¦):
- **Simple**: ¦nome¦.
- **Identifier** (key): ¦id PK¦. Tells each occurrence apart.
- **Composite**: made of parts: ¦endereco(rua, numero, cidade)¦.
- **Multivalued**: several values: ¦telefones MULTI¦ (a double ellipse in the drawing).
- **Derived**: computable from others: ¦idade DERIVED¦ (dashed). It does **not** become a column.
- **Unique**: ¦email UNIQUE¦ (a candidate key).

¦¦¦text
entity Cliente (id PK, nome, email UNIQUE, telefones MULTI, endereco(rua, numero))
entity Produto (codigo PK, nome, preco)
¦¦¦

Good practice: give **one key** to each entity; use **singular names**; **do not repeat** an attribute that lives in another entity (use a relationship).`,
  ], 10),
  sq("mod-2-ex", "ddl", ["Aluno com vários telefones", "A student with several phones"], 35, {
    db: "vazio",
    mer: true,
    brief: ["Modele a entidade **Aluno** com ¦matricula¦ (identificador), ¦nome¦, ¦nascimento¦ e ¦telefones¦ (um aluno pode ter **vários**). Veja como o multivalorado vira uma tabela à parte na aba Lógico.\\n" + MER_NOTE[0], "Model the **Aluno** entity with ¦matricula¦ (identifier), ¦nome¦, ¦nascimento¦ and ¦telefones¦ (a student may have **several**). See how the multivalued attribute becomes a separate table in the Logical tab.\\n" + MER_NOTE[1]],
    hint: ["¦entidade Aluno (matricula PK, nome, nascimento, telefones MULTI)¦", "¦entity Aluno (matricula PK, nome, nascimento, telefones MULTI)¦"],
    starter: ["# entidade Aluno (...)\n", "# entity Aluno (...)\n"],
    solution: "entidade Aluno (matricula PK, nome, nascimento, telefones MULTI)\n",
    probes: [
      { sql: "insert into aluno (matricula, nome, nascimento) values (1, 'A', date '2000-01-01')", ok: true, label: ["cadastrar um aluno", "adding a student"] },
      { sql: "insert into aluno (matricula, nome) values (1, 'A'), (1, 'B')", ok: false, label: ["matrícula repetida", "repeated matricula"] },
      { sql: "insert into aluno (matricula, nome) values (1, 'A'); insert into aluno_telefones (aluno_matricula, telefones) values (1, '111'), (1, '222')", ok: true, label: ["dois telefones para o mesmo aluno", "two phones for the same student"] },
      { sql: "insert into aluno_telefones (aluno_matricula, telefones) values (9, '111')", ok: false, label: ["telefone de aluno inexistente", "phone of a missing student"] },
    ],
  }),
]);

export const mo3 = mod("mod-3", ["3. Relacionamentos e cardinalidade", "3. Relationships and cardinality"], [
  lesson("mod-3-rel", ["Grau, cardinalidade (mín,máx) e participação", "Degree, cardinality (min,max) and participation"], [
    `Um **relacionamento** liga entidades. Cada ponta tem uma **cardinalidade (mín,máx)**: quantas vezes uma ocorrência **participa**.

¦¦¦text
rel faz Cliente (0,N) -- Pedido (1,1)
¦¦¦

Leia **de cada lado**: um Cliente participa de **0 a N** pedidos (pode não ter nenhum); um Pedido participa de **exatamente 1** cliente (obrigatório). O **mínimo** diz a **participação**: 0 = parcial (opcional), 1 = total (obrigatória). O **máximo** diz o tipo:

| (máx, máx) | Tipo | Exemplo |
|---|---|---|
| 1 e N | **1:N** | Departamento → Funcionários |
| N e N | **N:N** | Alunos ↔ Disciplinas |
| 1 e 1 | **1:1** | Pessoa ↔ Passaporte |

- **Atributos do relacionamento**: algo que só existe *na relação*: a **nota** do aluno na disciplina: ¦[nota]¦.
- **Autorrelacionamento**: a mesma entidade nas duas pontas (Funcionário **gerencia** Funcionário).
- **Grau**: binário (2 entidades), ternário (3, ex.: Médico–Paciente–Remédio). Um ternário pode virar uma **entidade associativa** com relacionamentos binários, que é o mais comum e fácil de mapear.

Cardinalidade em outras notações: o **pé de galinha** do modelo lógico mostra o "muitos" como três traços; o círculo é "opcional" e a barra é "obrigatório".`,
    `A **relationship** links entities. Each end has a **cardinality (min,max)**: how many times an occurrence **takes part**.

¦¦¦text
rel faz Cliente (0,N) -- Pedido (1,1)
¦¦¦

Read **from each side**: a Customer takes part in **0 to N** orders (may have none); an Order takes part in **exactly 1** customer (mandatory). The **minimum** gives the **participation**: 0 = partial (optional), 1 = total (mandatory). The **maximum** gives the type:

| (max, max) | Type | Example |
|---|---|---|
| 1 and N | **1:N** | Department → Employees |
| N and N | **N:N** | Students ↔ Subjects |
| 1 and 1 | **1:1** | Person ↔ Passport |

- **Relationship attributes**: something that exists only *in the relation*: the student's **grade** in the subject: ¦[nota]¦.
- **Self-relationship**: the same entity at both ends (Employee **manages** Employee).
- **Degree**: binary (2 entities), ternary (3, e.g. Doctor–Patient–Drug). A ternary can become an **associative entity** with binary relationships, which is the most common and easiest to map.

In other notations: the logical model's **crow's foot** shows "many" as three prongs; the circle is "optional" and the bar is "mandatory".`,
  ], 10),
  sq("mod-3-1n", "ddl", ["Departamentos e funcionários (1:N)", "Departments and employees (1:N)"], 35, {
    db: "vazio",
    mer: true,
    brief: ["Regra: um **Departamento** (id, nome) tem **vários** funcionários, e um **Funcionario** (id, nome) pertence a **exatamente um** departamento. Use o relacionamento ¦lota¦ (nome livre).\\n" + MER_NOTE[0], "Rule: a **Departamento** (id, nome) has **several** employees, and a **Funcionario** (id, nome) belongs to **exactly one** department. Use the relationship ¦lota¦ (free name).\\n" + MER_NOTE[1]],
    hint: ["¦rel lota Departamento (0,N) -- Funcionario (1,1)¦: a FK vai para o lado do (1,1).", "¦rel lota Departamento (0,N) -- Funcionario (1,1)¦: the FK goes to the (1,1) side."],
    starter: ["entidade Departamento (id PK, nome)\nentidade Funcionario (id PK, nome)\n# rel ...\n", "entity Departamento (id PK, nome)\nentity Funcionario (id PK, nome)\n# rel ...\n"],
    solution: "entidade Departamento (id PK, nome)\nentidade Funcionario (id PK, nome)\nrel lota Departamento (0,N) -- Funcionario (1,1)\n",
    probes: [
      { sql: "insert into departamento values (1, 'TI'); insert into funcionario (id, nome, departamento_id) values (1, 'Ana', 1)", ok: true, label: ["funcionário com departamento", "employee with a department"] },
      { sql: "insert into funcionario (id, nome) values (1, 'Ana')", ok: false, label: ["funcionário sem departamento (participação total)", "employee without a department (total participation)"] },
      { sql: "insert into funcionario (id, nome, departamento_id) values (1, 'Ana', 7)", ok: false, label: ["departamento que não existe", "a department that does not exist"] },
    ],
  }),
  sq("mod-3-nn", "ddl", ["Alunos e disciplinas (N:N com nota)", "Students and subjects (N:N with grade)"], 40, {
    db: "vazio",
    mer: true,
    brief: ["Regra: um **Aluno** (id, nome) cursa **várias** **Disciplina**s (id, nome), e uma disciplina tem **vários** alunos. Cada matrícula guarda a ¦nota¦. Chame o relacionamento de ¦cursa¦.\\n" + MER_NOTE[0], "Rule: a **Aluno** (id, nome) takes **several** **Disciplina**s (id, nome), and a subject has **several** students. Each enrollment keeps the ¦nota¦. Name the relationship ¦cursa¦.\\n" + MER_NOTE[1]],
    hint: ["¦rel cursa Aluno (0,N) -- Disciplina (0,N) [nota]¦ vira a tabela associativa ¦cursa¦.", "¦rel cursa Aluno (0,N) -- Disciplina (0,N) [nota]¦ becomes the associative table ¦cursa¦."],
    starter: ["entidade Aluno (id PK, nome)\nentidade Disciplina (id PK, nome)\n# rel ...\n", "entity Aluno (id PK, nome)\nentity Disciplina (id PK, nome)\n# rel ...\n"],
    solution: "entidade Aluno (id PK, nome)\nentidade Disciplina (id PK, nome)\nrel cursa Aluno (0,N) -- Disciplina (0,N) [nota]\n",
    probes: [
      { sql: "insert into aluno values (1, 'A'); insert into disciplina values (1, 'BD'), (2, 'SO'); insert into cursa (aluno_id, disciplina_id, nota) values (1, 1, 8.5), (1, 2, 7)", ok: true, label: ["um aluno em duas disciplinas, com nota", "one student in two subjects, with a grade"] },
      { sql: "insert into aluno values (1, 'A'); insert into disciplina values (1, 'BD'); insert into cursa (aluno_id, disciplina_id) values (1, 1), (1, 1)", ok: false, label: ["a mesma matrícula duas vezes", "the same enrollment twice"] },
      { sql: "insert into cursa (aluno_id, disciplina_id) values (5, 5)", ok: false, label: ["matrícula de aluno e disciplina inexistentes", "enrollment of a missing student and subject"] },
    ],
  }),
]);

export const mo4 = mod("mod-4", ["4. Entidade fraca, especialização e agregação", "4. Weak entity, specialization and aggregation"], [
  lesson("mod-4-teoria", ["Entidade fraca e especialização", "Weak entity and specialization"], [
    `**Entidade fraca**: não tem identificador próprio e só existe **ligada a um dono**. O ¦Item¦ de um pedido: o "item 1" só faz sentido dentro de um pedido. Sua chave é a **chave do dono + uma chave parcial** (¦seq¦). No desenho: retângulo duplo.

¦¦¦text
entidade Pedido (numero PK, data)
fraca Item (seq PK_PARCIAL, quantidade) dono Pedido
¦¦¦

No mapeamento, ¦item¦ ganha a PK composta (¦pedido_numero¦, ¦seq¦) e uma FK em cascata: apagar o pedido apaga os itens.

**Especialização/generalização** (herança): uma entidade **geral** (Pessoa) com **subtipos** (Aluno, Professor) que herdam seus atributos e acrescentam os próprios. Duas escolhas:
- **Total** (toda pessoa é de algum subtipo) ou **parcial**;
- **Disjunta** (um só subtipo) ou **sobreposta** (pode ser os dois).

¦¦¦text
entidade Pessoa (cpf PK, nome)
entidade Aluno (curso)
entidade Professor (salario)
espec Pessoa -> Aluno, Professor parcial disjunta
¦¦¦

O app mapeia cada subtipo para **sua tabela, com a PK do pai**. Outras estratégias existem: **uma tabela só** para tudo (com coluna de tipo e muitos NULLs) ou **uma tabela por subtipo sem tabela do pai** (só quando a especialização é total e disjunta).

**Agregação**: tratar um relacionamento como uma entidade para relacioná-lo com outra. Em geral modela-se com uma **entidade associativa**: Consulta (Médico–Paciente) ligada a Exame.`,
    `**Weak entity**: has no identifier of its own and only exists **tied to an owner**. An order's ¦Item¦: "item 1" only makes sense inside an order. Its key is the **owner's key + a partial key** (¦seq¦). Drawn as a double rectangle.

¦¦¦text
entity Pedido (numero PK, data)
weak Item (seq PARTIAL_PK, quantidade) owner Pedido
¦¦¦

In the mapping, ¦item¦ gets the composite PK (¦pedido_numero¦, ¦seq¦) and a cascading FK: deleting the order deletes its items.

**Specialization/generalization** (inheritance): a **general** entity (Person) with **subtypes** (Student, Teacher) that inherit its attributes and add their own. Two choices:
- **Total** (every person is some subtype) or **partial**;
- **Disjoint** (a single subtype) or **overlapping** (may be both).

¦¦¦text
entity Pessoa (cpf PK, nome)
entity Aluno (curso)
entity Professor (salario)
isa Pessoa -> Aluno, Professor partial disjoint
¦¦¦

The app maps each subtype to **its own table, with the parent's PK**. Other strategies exist: **one table** for everything (with a type column and many NULLs) or **one table per subtype with no parent table** (only when the specialization is total and disjoint).

**Aggregation**: treating a relationship as an entity to relate it to another. Usually modeled with an **associative entity**: Appointment (Doctor–Patient) linked to Exam.`,
  ], 10),
  sq("mod-4-fraca", "ddl", ["Pedido e itens (entidade fraca)", "Order and items (weak entity)"], 40, {
    db: "vazio",
    mer: true,
    brief: ["Modele ¦Pedido¦ (numero PK, data) e a entidade **fraca** ¦Item¦ (seq como chave parcial, quantidade), cujo dono é ¦Pedido¦.\\n" + MER_NOTE[0], "Model ¦Pedido¦ (numero PK, data) and the **weak** entity ¦Item¦ (seq as partial key, quantidade), owned by ¦Pedido¦.\\n" + MER_NOTE[1]],
    hint: ["¦fraca Item (seq PK_PARCIAL, quantidade) dono Pedido¦", "¦weak Item (seq PARTIAL_PK, quantidade) owner Pedido¦"],
    starter: ["entidade Pedido (numero PK, data)\n# fraca Item (...) dono Pedido\n", "entity Pedido (numero PK, data)\n# weak Item (...) owner Pedido\n"],
    solution: "entidade Pedido (numero PK, data)\nfraca Item (seq PK_PARCIAL, quantidade) dono Pedido\n",
    probes: [
      { sql: "insert into pedido (numero) values (1), (2); insert into item (pedido_numero, seq, quantidade) values (1, 1, 5), (2, 1, 3)", ok: true, label: ["o item 1 existe em pedidos diferentes", "item 1 exists in different orders"] },
      { sql: "insert into pedido (numero) values (1); insert into item (pedido_numero, seq, quantidade) values (1, 1, 5), (1, 1, 3)", ok: false, label: ["o mesmo item duas vezes no mesmo pedido", "the same item twice in the same order"] },
      { sql: "insert into item (pedido_numero, seq, quantidade) values (9, 1, 5)", ok: false, label: ["item de pedido inexistente", "item of a missing order"] },
      { sql: "insert into pedido (numero) values (1); insert into item (pedido_numero, seq, quantidade) values (1, 1, 5); delete from pedido; select 1 / ((select count(*) from item) = 0)::int", ok: true, label: ["apagar o pedido apaga os itens", "deleting the order deletes its items"] },
    ],
  }),
  sq("mod-4-espec", "ddl", ["Pessoa, aluno e professor", "Person, student and teacher"], 40, {
    db: "vazio",
    mer: true,
    brief: ["Modele ¦Pessoa¦ (cpf PK, nome) com as especializações ¦Aluno¦ (curso) e ¦Professor¦ (salario).\\n" + MER_NOTE[0], "Model ¦Pessoa¦ (cpf PK, nome) with the specializations ¦Aluno¦ (curso) and ¦Professor¦ (salario).\\n" + MER_NOTE[1]],
    hint: ["¦espec Pessoa -> Aluno, Professor¦", "¦isa Pessoa -> Aluno, Professor¦"],
    starter: ["entidade Pessoa (cpf PK, nome)\nentidade Aluno (curso)\nentidade Professor (salario)\n# espec ...\n", "entity Pessoa (cpf PK, nome)\nentity Aluno (curso)\nentity Professor (salario)\n# isa ...\n"],
    solution: "entidade Pessoa (cpf PK, nome)\nentidade Aluno (curso)\nentidade Professor (salario)\nespec Pessoa -> Aluno, Professor parcial disjunta\n",
    probes: [
      { sql: "insert into pessoa values (1, 'A'); insert into aluno (cpf, curso) values (1, 'SI')", ok: true, label: ["uma pessoa que é aluna", "a person who is a student"] },
      { sql: "insert into aluno (cpf, curso) values (9, 'SI')", ok: false, label: ["aluno sem pessoa", "a student with no person"] },
      { sql: "insert into pessoa values (1, 'A'); insert into aluno (cpf, curso) values (1, 'SI'), (1, 'EE')", ok: false, label: ["a mesma pessoa duas vezes como aluna", "the same person twice as a student"] },
    ],
  }),
]);

export const mo5 = mod("mod-5", ["5. Do MER ao modelo lógico", "5. From ER to the logical model"], [
  lesson("mod-5-map", ["As regras de mapeamento", "The mapping rules"], [
    `O **mapeamento** transforma o conceitual em tabelas por regras mecânicas. O app aplica todas e as mostra na aba **Lógico**:

1. **Entidade forte** → uma tabela; o identificador vira a **PK**.
2. **Atributo composto** → uma coluna por parte (¦endereco_rua¦, ¦endereco_numero¦).
3. **Atributo multivalorado** → **tabela própria** (chave da entidade + valor).
4. **Atributo derivado** → não vira coluna (calcula-se na consulta ou numa visão).
5. **Entidade fraca** → tabela com PK = chave do dono + chave parcial; FK em cascata.
6. **Relacionamento 1:N** → **FK no lado "N"** (o lado (1,1)); obrigatória se a participação é total.
7. **Relacionamento N:N** → **tabela associativa** com PK composta pelas duas FKs, mais os atributos do relacionamento.
8. **Relacionamento 1:1** → FK (única) no lado de participação **total**; ou fundir as duas tabelas.
9. **Autorrelacionamento** → FK na própria tabela (¦gerente_id¦).
10. **Especialização** → tabela por subtipo com a PK do pai (ou uma tabela única).

O resultado é o **modelo lógico** (DER): no desenho de **pé de galinha** o lado "muitos" tem três traços; o **círculo** é participação opcional e a **barra**, obrigatória.

O mapeamento é **mecânico**, mas o modelo pode estar **errado**: revise o resultado perguntando "quantos?" de novo, e **normalize** (capítulo 7).`,
    `**Mapping** turns the conceptual model into tables with mechanical rules. The app applies them all and shows them in the **Logical** tab:

1. **Strong entity** → a table; the identifier becomes the **PK**.
2. **Composite attribute** → a column per part (¦endereco_rua¦, ¦endereco_numero¦).
3. **Multivalued attribute** → **its own table** (entity key + value).
4. **Derived attribute** → no column (compute it in the query or a view).
5. **Weak entity** → table with PK = owner key + partial key; cascading FK.
6. **1:N relationship** → **FK on the "N" side** (the (1,1) side); mandatory if participation is total.
7. **N:N relationship** → **associative table** with a PK made of the two FKs, plus the relationship's attributes.
8. **1:1 relationship** → (unique) FK on the **total** participation side; or merge the two tables.
9. **Self-relationship** → FK in the same table (¦gerente_id¦).
10. **Specialization** → a table per subtype with the parent's PK (or a single table).

The result is the **logical model** (ERD): in the **crow's foot** drawing the "many" side has three prongs; the **circle** is optional participation and the **bar**, mandatory.

Mapping is **mechanical**, but the model may be **wrong**: review the result asking "how many?" again, and **normalize** (chapter 7).`,
  ], 10),
  sq("mod-5-11", "ddl", ["Pessoa e passaporte (1:1)", "Person and passport (1:1)"], 35, {
    db: "vazio",
    mer: true,
    brief: ["Regra: toda **Pessoa** (cpf PK, nome) tem **no máximo um** **Passaporte** (numero PK, validade), e todo passaporte pertence a **exatamente uma** pessoa. Chame o relacionamento de ¦tem¦.\\n" + MER_NOTE[0], "Rule: every **Pessoa** (cpf PK, nome) has **at most one** **Passaporte** (numero PK, validade), and every passport belongs to **exactly one** person. Name the relationship ¦tem¦.\\n" + MER_NOTE[1]],
    hint: ["¦rel tem Pessoa (0,1) -- Passaporte (1,1)¦: a FK (única) vai para ¦passaporte¦.", "¦rel tem Pessoa (0,1) -- Passaporte (1,1)¦: the (unique) FK goes to ¦passaporte¦."],
    starter: ["entidade Pessoa (cpf PK, nome)\nentidade Passaporte (numero PK, validade)\n# rel ...\n", "entity Pessoa (cpf PK, nome)\nentity Passaporte (numero PK, validade)\n# rel ...\n"],
    solution: "entidade Pessoa (cpf PK, nome)\nentidade Passaporte (numero PK, validade)\nrel tem Pessoa (0,1) -- Passaporte (1,1)\n",
    probes: [
      { sql: "insert into pessoa values (1, 'A'); insert into passaporte (numero, validade, pessoa_cpf) values (10, date '2030-01-01', 1)", ok: true, label: ["um passaporte para uma pessoa", "one passport for a person"] },
      { sql: "insert into pessoa values (1, 'A'); insert into passaporte (numero, pessoa_cpf) values (10, 1), (11, 1)", ok: false, label: ["dois passaportes para a mesma pessoa (1:1)", "two passports for the same person (1:1)"] },
      { sql: "insert into passaporte (numero) values (10)", ok: false, label: ["passaporte sem dono", "passport with no owner"] },
    ],
  }),
  quiz("mod-5-quiz", ["Quiz: mapeamento", "Quiz: mapping"], [
    choice(["Num relacionamento N:N, o que o mapeamento cria?", "In an N:N relationship, what does mapping create?"], [["Uma FK numa das tabelas", "An FK in one table"], ["Uma tabela associativa com PK composta", "An associative table with a composite PK"], ["Nada", "Nothing"], ["Um índice", "An index"]], 1, ["Cada ocorrência da relação vira uma linha da tabela associativa.", "Each occurrence of the relation becomes a row of the associative table."]),
    choice(["Num 1:N, a FK vai para…", "In a 1:N, the FK goes to…"], [["o lado \"1\"", "the \"1\" side"], ["o lado \"N\"", "the \"N\" side"], ["uma tabela nova sempre", "a new table always"], ["tanto faz", "either one"]], 1, ["O filho (N) aponta para o pai (1).", "The child (N) points to the parent (1)."]),
    choice(["Um atributo derivado (idade) vira…", "A derived attribute (age) becomes…"], [["uma coluna", "a column"], ["uma tabela", "a table"], ["nada: calcula-se a partir da data de nascimento", "nothing: it is computed from the birth date"], ["uma FK", "an FK"]], 2, ["Guardar idade envelhece o dado: calcule-a quando precisar.", "Storing age makes the data stale: compute it when needed."]),
  ], 30),
]);

export const mo6 = mod("mod-6", ["6. DER e o modelo físico", "6. ERD and the physical model"], [
  lesson("mod-6-fisico", ["Tipos, restrições, índices e o dicionário de dados", "Types, constraints, indexes and the data dictionary"], [
    `O **modelo físico** escolhe os detalhes do SGBD:

- **Tipos exatos**: ¦integer¦ ou ¦bigint¦? ¦numeric(10,2)¦ para dinheiro (nunca ¦float¦). ¦text¦ ou ¦varchar(n)¦? ¦date¦ ou ¦timestamp¦?
- **Restrições**: ¦NOT NULL¦ onde a participação é total; ¦UNIQUE¦ para candidatos a chave; ¦CHECK¦ para regras (¦preco >= 0¦); ¦DEFAULT¦.
- **Chaves**: natural (CPF, ISBN) ou **artificial** (¦id¦ por identidade). Chave artificial é estável e curta; a natural continua ¦UNIQUE¦.
- **Ações de FK**: ¦ON DELETE CASCADE¦ (filhos somem), ¦SET NULL¦, ¦RESTRICT¦ (impede).
- **Índices**: o PostgreSQL **não** cria índice nas FKs; crie nas que aparecem em junções e filtros.
- **Convenções de nomes**: minúsculas, sublinhado, singular ou plural **sempre igual**, FK = ¦tabela_id¦.

O **dicionário de dados** documenta cada tabela e coluna (nome, tipo, tamanho, obrigatório, regra, descrição). No PostgreSQL ele também existe dentro do banco: ¦COMMENT ON COLUMN …¦ e o catálogo (¦information_schema.columns¦).

Dica: gere o SQL do modelo (aba **SQL** do editor de modelo) e refine à mão: tipos, índices e comentários.`,
    `The **physical model** picks the DBMS details:

- **Exact types**: ¦integer¦ or ¦bigint¦? ¦numeric(10,2)¦ for money (never ¦float¦). ¦text¦ or ¦varchar(n)¦? ¦date¦ or ¦timestamp¦?
- **Constraints**: ¦NOT NULL¦ where participation is total; ¦UNIQUE¦ for candidate keys; ¦CHECK¦ for rules (¦preco >= 0¦); ¦DEFAULT¦.
- **Keys**: natural (SSN, ISBN) or **surrogate** (¦id¦ by identity). A surrogate is stable and short; the natural one stays ¦UNIQUE¦.
- **FK actions**: ¦ON DELETE CASCADE¦ (children vanish), ¦SET NULL¦, ¦RESTRICT¦ (blocks).
- **Indexes**: PostgreSQL does **not** create indexes on FKs; create them on the ones used in joins and filters.
- **Naming conventions**: lowercase, underscore, singular or plural **always the same**, FK = ¦table_id¦.

The **data dictionary** documents each table and column (name, type, size, required, rule, description). In PostgreSQL it also lives inside the database: ¦COMMENT ON COLUMN …¦ and the catalog (¦information_schema.columns¦).

Tip: generate the model's SQL (the **SQL** tab of the model editor) and refine by hand: types, indexes and comments.`,
  ], 10),
  sq("mod-6-ddl", "ddl", ["Do DER ao script, com índice na FK", "From ERD to script, with an index on the FK"], 45, {
    db: "vazio",
    brief: ["Escreva o script do modelo: ¦cliente(id PK, nome obrigatório)¦ e ¦pedido(id PK, cliente_id obrigatório → cliente, total numérico >= 0 com padrão 0)¦, com ¦ON DELETE RESTRICT¦ na FK, **e um índice** em ¦pedido(cliente_id)¦.", "Write the model's script: ¦cliente(id PK, required nome)¦ and ¦pedido(id PK, required cliente_id → cliente, numeric total >= 0 defaulting to 0)¦, with ¦ON DELETE RESTRICT¦ on the FK, **and an index** on ¦pedido(cliente_id)¦."],
    hint: ["¦create index idx_pedido_cliente on pedido (cliente_id);¦ e ¦total numeric(10,2) not null default 0 check (total >= 0)¦.", "¦create index idx_pedido_cliente on pedido (cliente_id);¦ and ¦total numeric(10,2) not null default 0 check (total >= 0)¦."],
    starter: ["-- create table cliente ...\n-- create table pedido ...\n-- create index ...\n", "-- create table cliente ...\n-- create table pedido ...\n-- create index ...\n"],
    solution: "create table cliente (id integer primary key, nome text not null); create table pedido (id integer primary key, cliente_id integer not null references cliente(id) on delete restrict, total numeric(10,2) not null default 0 check (total >= 0)); create index idx_pedido_cliente on pedido (cliente_id);",
    probes: [
      { sql: "insert into cliente values (1, 'A'); insert into pedido (id, cliente_id) values (1, 1)", ok: true, label: ["pedido com total padrão", "an order with the default total"] },
      { sql: "insert into cliente values (1, 'A'); insert into pedido (id, cliente_id, total) values (1, 1, -5)", ok: false, label: ["total negativo (CHECK)", "negative total (CHECK)"] },
      { sql: "insert into cliente values (1, 'A'); insert into pedido (id, cliente_id) values (1, 1); delete from cliente", ok: false, label: ["apagar cliente com pedidos (RESTRICT)", "deleting a customer with orders (RESTRICT)"] },
    ],
    rules: [{ re: "create\\s+index[\\s\\S]*pedido\\s*\\(\\s*cliente_id", want: true, label: ["Falta o índice em pedido(cliente_id).", "The index on pedido(cliente_id) is missing."] }],
  }),
]);

export const mo7 = mod("mod-7", ["7. Normalização", "7. Normalization"], [
  lesson("mod-7-norm", ["Dependências funcionais e formas normais", "Functional dependencies and normal forms"], [
    `A **normalização** organiza as tabelas para eliminar **redundância** e as **anomalias** que ela causa:
- **inserção**: não dá para cadastrar um curso sem aluno;
- **atualização**: mudar o nome de um professor exige mexer em muitas linhas (e esquecer uma gera inconsistência);
- **exclusão**: apagar o último aluno de um curso apaga o curso junto.

A ferramenta é a **dependência funcional** (DF): ¦X → Y¦ quer dizer "se duas linhas têm o mesmo X, têm o mesmo Y". (Ex.: ¦cpf → nome¦.)

- **Fecho** de ¦X¦ (¦X⁺¦): tudo que ¦X¦ determina, direta ou indiretamente.
- **Superchave**: ¦X⁺¦ contém todos os atributos. **Chave candidata**: superchave **mínima**. Atributo **primo** participa de alguma chave.

**Formas normais**:
- **1FN**: valores **atômicos**, sem listas nem grupos repetidos.
- **2FN**: 1FN e **nenhum atributo não primo depende de parte de uma chave composta**.
- **3FN**: 2FN e **nenhum atributo não primo depende de outro não primo** (sem dependência transitiva). Forma exata: para toda DF ¦X → A¦, ¦X¦ é superchave **ou** ¦A¦ é primo.
- **FNBC** (Boyce-Codd): para toda DF ¦X → Y¦ não trivial, **¦X¦ é superchave**.

**Decomposição**: separe a tabela em outras menores, sem **perder informação** (a junção refaz a original) e, de preferência, **preservando as dependências**. A **síntese para 3FN** parte da **cobertura mínima** das DFs, cria uma relação por determinante e garante uma que contenha a chave: sempre dá 3FN, sem perda e preservando dependências. A FNBC nem sempre preserva as dependências.

Nos exercícios a seguir os atributos são letras e o app calcula a resposta correta com os mesmos algoritmos.`,
    `**Normalization** organizes tables to remove **redundancy** and the **anomalies** it causes:
- **insertion**: you cannot add a course with no student;
- **update**: changing a teacher's name means touching many rows (and missing one causes inconsistency);
- **deletion**: deleting a course's last student deletes the course too.

The tool is the **functional dependency** (FD): ¦X → Y¦ means "if two rows have the same X, they have the same Y". (E.g. ¦cpf → nome¦.)

- **Closure** of ¦X¦ (¦X⁺¦): everything ¦X¦ determines, directly or indirectly.
- **Superkey**: ¦X⁺¦ holds every attribute. **Candidate key**: a **minimal** superkey. A **prime** attribute takes part in some key.

**Normal forms**:
- **1NF**: **atomic** values, no lists or repeating groups.
- **2NF**: 1NF and **no non-prime attribute depends on part of a composite key**.
- **3NF**: 2NF and **no non-prime attribute depends on another non-prime** (no transitive dependency). Exact form: for every FD ¦X → A¦, ¦X¦ is a superkey **or** ¦A¦ is prime.
- **BCNF** (Boyce-Codd): for every non-trivial FD ¦X → Y¦, **¦X¦ is a superkey**.

**Decomposition**: split the table into smaller ones without **losing information** (the join rebuilds the original) and, ideally, **preserving dependencies**. **3NF synthesis** starts from the **minimal cover** of the FDs, creates one relation per determinant and guarantees one containing the key: it always gives 3NF, lossless and dependency-preserving. BCNF does not always preserve dependencies.

In the next exercises the attributes are letters and the app computes the right answer with the same algorithms.`,
  ], 10),
  norm("mod-7-fecho", ["Fecho de atributos", "Attribute closure"], 25, {
    brief: ["Dada R(A,B,C,D,E) e as dependências abaixo, calcule os fechos.", "Given R(A,B,C,D,E) and the dependencies below, compute the closures."],
    hint: ["Parta do conjunto e acrescente o lado direito de toda DF cujo lado esquerdo já está contido, até não mudar mais.", "Start from the set and add the right side of every FD whose left side is already contained, until nothing changes."],
    attrs: "ABCDE",
    fds: "A->B; B->C; CD->E",
    asks: [
      { id: "a", label: ["Fecho de A (A⁺)", "Closure of A (A⁺)"], type: "closure", of: "A" },
      { id: "ad", label: ["Fecho de AD (AD⁺)", "Closure of AD (AD⁺)"], type: "closure", of: "AD" },
    ],
  }),
  norm("mod-7-chaves", ["Chaves candidatas e forma normal", "Candidate keys and normal form"], 35, {
    brief: ["R(A,B,C,D) com as dependências abaixo. Ache as chaves candidatas e a forma normal mais alta em que R está.", "R(A,B,C,D) with the dependencies below. Find the candidate keys and the highest normal form R is in."],
    hint: ["Uma chave candidata tem fecho = todos os atributos e é mínima. Depois confira se algum atributo depende de parte da chave (2FN) ou de outro atributo comum (3FN).", "A candidate key has a closure of all attributes and is minimal. Then check whether an attribute depends on part of the key (2NF) or on another ordinary attribute (3NF)."],
    attrs: "ABCD",
    fds: "AB->C; A->D",
    asks: [
      { id: "k", label: ["Chaves candidatas (separe com ;)", "Candidate keys (separate with ;)"], type: "keys" },
      { id: "nf", label: ["Forma normal mais alta", "Highest normal form"], type: "nf" },
    ],
  }),
  norm("mod-7-3fn", ["Decomposição em 3FN", "3NF decomposition"], 45, {
    brief: ["R(A,B,C,D) com as dependências abaixo está na 2FN, mas não na 3FN (há dependência transitiva). Ache a forma normal e decomponha por síntese em 3FN.", "R(A,B,C,D) with the dependencies below is in 2NF but not 3NF (there is a transitive dependency). Find the normal form and decompose by 3NF synthesis."],
    hint: ["Uma relação por determinante: A→B vira AB; B→C vira BC. Garanta uma relação com a chave (AD) — junte os atributos que sobram.", "One relation per determinant: A→B becomes AB; B→C becomes BC. Make sure one relation holds the key (AD) — add the leftover attributes."],
    attrs: "ABCD",
    fds: "A->B; B->C",
    asks: [
      { id: "nf", label: ["Forma normal mais alta", "Highest normal form"], type: "nf" },
      { id: "rel", label: ["Relações da 3FN (separe com ;)", "3NF relations (separate with ;)"], type: "relations" },
    ],
  }),
  quiz("mod-7-quiz", ["Quiz: normalização", "Quiz: normalization"], [
    choice(["Uma tabela com a coluna telefones = '111, 222' viola qual forma normal?", "A table with the column telefones = '111, 222' violates which normal form?"], ["1FN", "2FN", "3FN", "FNBC"], 0, ["Valores não atômicos (listas) violam a 1FN.", "Non-atomic values (lists) violate 1NF."]),
    choice(["Aluno(matricula, curso, nome_curso) com curso → nome_curso tem…", "Aluno(matricula, curso, nome_curso) with curso → nome_curso has…"], [["dependência transitiva (viola a 3FN)", "a transitive dependency (violates 3NF)"], ["tudo certo", "nothing wrong"], ["dependência parcial", "a partial dependency"], ["valores repetidos na PK", "repeated PK values"]], 0, ["nome_curso depende de curso, que não é chave: separe uma tabela de cursos.", "nome_curso depends on curso, which is not a key: split out a courses table."]),
    num(["Uma relação tem a chave AB e a dependência B → C. Em quantas relações a 3FN a decompõe (por síntese)?", "A relation has key AB and the dependency B → C. Into how many relations does 3NF synthesis decompose it (R(A,B,C))?"], 2, ["BC (de B→C) e AB (a chave): 2 relações.", "BC (from B→C) and AB (the key): 2 relations."]),
  ], 30),
]);

export const mo8 = mod("mod-8", ["8. Desnormalização consciente", "8. Deliberate denormalization"], [
  lesson("mod-8-desnorm", ["Quando e por quê desnormalizar", "When and why to denormalize"], [
    `Normalizar protege a **consistência**; mas junções custam. Em **relatórios** e leituras muito frequentes, às vezes se **repete** um dado de propósito (**desnormalização**) para ganhar velocidade.

Formas comuns:
- **Coluna calculada** guardada (¦total¦ do pedido, ¦qtd_itens¦).
- **Tabela de resumo** (¦vendas_por_mes¦), recalculada por rotina.
- **Visão materializada** (¦CREATE MATERIALIZED VIEW¦ + ¦REFRESH¦).
- **Cópia** de uma coluna da tabela vizinha para evitar uma junção.

Os **riscos**: o dado repetido pode **divergir**. Por isso: (1) normalize **primeiro**, (2) desnormalize **só depois de medir** um problema real, (3) mantenha a cópia **por gatilho** ou por visão materializada, **não** por código espalhado na aplicação, e (4) documente.

Em **OLAP** (data warehouses), a desnormalização é a regra (modelo estrela: uma tabela de **fatos** e várias de **dimensões**), porque a carga é de leitura. Em **OLTP** (sistemas do dia a dia), normalize.`,
    `Normalizing protects **consistency**; but joins cost. In **reports** and very frequent reads, sometimes a datum is **repeated** on purpose (**denormalization**) to gain speed.

Common forms:
- A stored **computed column** (the order's ¦total¦, ¦item_count¦).
- A **summary table** (¦sales_by_month¦), rebuilt by a routine.
- A **materialized view** (¦CREATE MATERIALIZED VIEW¦ + ¦REFRESH¦).
- A **copy** of a column from the neighbouring table to avoid a join.

The **risks**: the repeated data can **diverge**. So: (1) normalize **first**, (2) denormalize **only after measuring** a real problem, (3) keep the copy by **trigger** or materialized view, **not** by code scattered in the application, and (4) document it.

In **OLAP** (data warehouses) denormalization is the rule (star schema: one **fact** table and several **dimension** tables), because the load is reads. In **OLTP** (day-to-day systems), normalize.`,
  ], 10),
  sq("mod-8-resumo", "ddl", ["Tabela de resumo", "A summary table"], 35, {
    db: "loja",
    brief: ["Crie a tabela de resumo ¦resumo_categoria¦ com ¦categoria¦ (nome da categoria), ¦produtos¦ (quantos) e ¦estoque_total¦ (soma do estoque), com ¦CREATE TABLE … AS SELECT¦.", "Create the summary table ¦resumo_categoria¦ with ¦categoria¦ (category name), ¦produtos¦ (how many) and ¦estoque_total¦ (stock sum), with ¦CREATE TABLE … AS SELECT¦."],
    hint: ["¦create table resumo_categoria as select c.nome as categoria, count(*) as produtos, sum(p.estoque) as estoque_total from categorias c join produtos p … group by c.nome;¦", "¦create table resumo_categoria as select c.nome as categoria, count(*) as produtos, sum(p.estoque) as estoque_total from categorias c join produtos p … group by c.nome;¦"],
    starter: ["-- create table resumo_categoria as select ...\n", "-- create table resumo_categoria as select ...\n"],
    solution: "create table resumo_categoria as select c.nome as categoria, count(*) as produtos, sum(p.estoque) as estoque_total from categorias c join produtos p on p.categoria_id = c.id group by c.nome;",
    state: ["select categoria, produtos, estoque_total from resumo_categoria order by categoria"],
  }),
]);

export const mo9 = mod("mod-9", ["9. Do modelo ao script", "9. From the model to the script"], [
  lesson("mod-9-roteiro", ["Um roteiro de entrega", "A delivery checklist"], [
    `O trabalho de modelagem termina com um **script** que qualquer pessoa roda e obtém o mesmo banco. Um roteiro:

1. **DDL** em ordem de dependência (tabelas pai antes das filhas), com todas as restrições.
2. **Carga de dados de teste**: poucos registros, mas que **exercitem os casos**: um cliente sem pedido, empate, valor nulo.
3. **Consultas de negócio**: as perguntas do cliente viram ¦SELECT¦s ("quanto faturamos por mês?"). Se uma pergunta é difícil de responder, o modelo pode estar errado.
4. **Verificação das regras**: tente **violar** cada regra com um ¦INSERT¦ que deve falhar.
5. **Documentação**: dicionário de dados, o diagrama e como rodar.

Boas práticas: script **idempotente** (¦DROP TABLE IF EXISTS¦ no começo, ou ¦CREATE … IF NOT EXISTS¦); **uma transação** para a carga; nomes consistentes; comentários (¦COMMENT ON¦); e versionar o script junto com o código (**migrações**).

No app: o botão **Restaurar** reaplica a semente, e a aba **Diagrama** mostra o banco como ele é, lido do catálogo, para conferir se o resultado bate com o projeto.`,
    `Modeling work ends with a **script** anyone can run to get the same database. A checklist:

1. **DDL** in dependency order (parent tables before children), with every constraint.
2. **Test data load**: few records, but ones that **exercise the cases**: a customer with no orders, a tie, a null value.
3. **Business queries**: the client's questions become ¦SELECT¦s ("how much did we bill per month?"). If a question is hard to answer, the model may be wrong.
4. **Rule checks**: try to **break** each rule with an ¦INSERT¦ that must fail.
5. **Documentation**: data dictionary, the diagram and how to run it.

Good practice: an **idempotent** script (¦DROP TABLE IF EXISTS¦ at the start, or ¦CREATE … IF NOT EXISTS¦); **one transaction** for the load; consistent names; comments (¦COMMENT ON¦); and versioning the script with the code (**migrations**).

In the app: the **Restore** button reapplies the seed, and the **Diagram** tab shows the database as it is, read from the catalog, to check it matches the design.`,
  ], 10),
  sq("mod-9-script", "query", ["Do esquema à pergunta de negócio", "From schema to business question"], 40, {
    db: "vazio",
    brief: ["O script cria ¦livro¦ e ¦emprestimo¦ e carrega dados. Termine com a consulta: **quantos empréstimos cada livro teve**, incluindo os que **nunca** foram emprestados (0). Colunas ¦titulo¦ e ¦vezes¦, ordenado por ¦vezes¦ (maior primeiro) e ¦titulo¦.", "The script creates ¦livro¦ and ¦emprestimo¦ and loads data. Finish with the query: **how many loans each book had**, including books **never** lent (0). Columns ¦titulo¦ and ¦vezes¦, ordered by ¦vezes¦ (highest first) then ¦titulo¦."],
    hint: ["¦left join¦ de livro com emprestimo e ¦count(e.id)¦.", "¦left join¦ livro with emprestimo and ¦count(e.id)¦."],
    starter: ["create table livro (id integer primary key, titulo text not null);\ncreate table emprestimo (id integer primary key, livro_id integer not null references livro(id), data date not null);\ninsert into livro values (1, 'Dom Casmurro'), (2, 'Vidas Secas'), (3, 'Iracema');\ninsert into emprestimo values (1, 1, '2025-01-10'), (2, 1, '2025-02-11'), (3, 2, '2025-03-05');\n\n-- sua consulta:\n", "create table livro (id integer primary key, titulo text not null);\ncreate table emprestimo (id integer primary key, livro_id integer not null references livro(id), data date not null);\ninsert into livro values (1, 'Dom Casmurro'), (2, 'Vidas Secas'), (3, 'Iracema');\ninsert into emprestimo values (1, 1, '2025-01-10'), (2, 1, '2025-02-11'), (3, 2, '2025-03-05');\n\n-- your query:\n"],
    solution: "create table livro (id integer primary key, titulo text not null); create table emprestimo (id integer primary key, livro_id integer not null references livro(id), data date not null); insert into livro values (1, 'Dom Casmurro'), (2, 'Vidas Secas'), (3, 'Iracema'); insert into emprestimo values (1, 1, '2025-01-10'), (2, 1, '2025-02-11'), (3, 2, '2025-03-05'); select l.titulo, count(e.id) as vezes from livro l left join emprestimo e on e.livro_id = l.id group by l.id, l.titulo order by vezes desc, l.titulo;",
    ordered: true,
    noVariant: true,
  }),
]);

export const mo10 = mod("mod-10", ["10. Projeto final: clínica veterinária", "10. Final project: veterinary clinic"], [
  lesson("mod-10-projeto", ["O caso", "The case"], [
    `**Projeto final.** Uma clínica veterinária fictícia precisa de um banco. As regras de negócio:

1. Um **Tutor** (¦id¦, ¦nome¦, ¦telefone¦) é dono de **vários** **Animal**is, e todo animal tem **exatamente um** tutor.
2. O **Animal** tem ¦id¦, ¦nome¦ e ¦especie¦.
3. Um **Veterinario** (¦crm¦, ¦nome¦) atende **vários** animais, e um animal pode ser atendido por **vários** veterinários, ao longo do tempo.
4. Cada atendimento registra a ¦data¦ e o ¦diagnostico¦. Chame o relacionamento de ¦atende¦.

Etapas (cada uma vale XP):
- **Modelo conceitual**: escreva o ¦.mer¦ (arquivo ¦.mer¦ do exercício).
- **Script e consultas**: com o esquema pronto, faça as consultas de negócio.

Use tudo que aprendeu: leia as regras **nos dois sentidos**, escolha as cardinalidades, deixe o app mapear e confira o **diagrama lógico**. Boa sorte!`,
    `**Final project.** A fictional veterinary clinic needs a database. The business rules:

1. A **Tutor** (¦id¦, ¦nome¦, ¦telefone¦) owns **several** **Animal**s, and every animal has **exactly one** tutor.
2. The **Animal** has ¦id¦, ¦nome¦ and ¦especie¦.
3. A **Veterinario** (¦crm¦, ¦nome¦) treats **several** animals, and an animal may be treated by **several** vets over time.
4. Each treatment records the ¦data¦ and the ¦diagnostico¦. Name the relationship ¦atende¦.

Stages (each earns XP):
- **Conceptual model**: write the ¦.mer¦ (the exercise's ¦.mer¦ file).
- **Script and queries**: with the schema ready, write the business queries.

Use all you learned: read the rules **in both directions**, choose the cardinalities, let the app map and check the **logical diagram**. Good luck!`,
  ], 10),
  sq("mod-10-modelo", "ddl", ["Projeto: o modelo conceitual", "Project: the conceptual model"], 70, {
    db: "vazio",
    mer: true,
    brief: ["Modele a clínica com as regras da aula: ¦Tutor¦, ¦Animal¦, ¦Veterinario¦, e o relacionamento ¦atende¦ (com ¦data¦ e ¦diagnostico¦). Use a relação ¦possui¦ entre Tutor e Animal.\\n" + MER_NOTE[0], "Model the clinic with the lesson's rules: ¦Tutor¦, ¦Animal¦, ¦Veterinario¦, and the relationship ¦atende¦ (with ¦data¦ and ¦diagnostico¦). Use the relation ¦possui¦ between Tutor and Animal.\\n" + MER_NOTE[1]],
    hint: ["¦rel possui Tutor (0,N) -- Animal (1,1)¦ e ¦rel atende Animal (0,N) -- Veterinario (0,N) [data, diagnostico]¦ (a PK do atendimento é o par animal + veterinário; veja a observação na aula de relacionamentos).", "¦rel possui Tutor (0,N) -- Animal (1,1)¦ and ¦rel atende Animal (0,N) -- Veterinario (0,N) [data, diagnostico]¦."],
    starter: ["entidade Tutor (id PK, nome, telefone)\nentidade Animal (id PK, nome, especie)\nentidade Veterinario (crm PK, nome)\n# rel possui ...\n# rel atende ...\n", "entity Tutor (id PK, nome, telefone)\nentity Animal (id PK, nome, especie)\nentity Veterinario (crm PK, nome)\n# rel possui ...\n# rel atende ...\n"],
    solution: "entidade Tutor (id PK, nome, telefone)\nentidade Animal (id PK, nome, especie)\nentidade Veterinario (crm PK, nome)\nrel possui Tutor (0,N) -- Animal (1,1)\nrel atende Animal (0,N) -- Veterinario (0,N) [data, diagnostico]\n",
    probes: [
      { sql: "insert into tutor values (1, 'Ana', '1'); insert into animal (id, nome, especie, tutor_id) values (1, 'Rex', 'cão', 1)", ok: true, label: ["um animal com tutor", "an animal with a tutor"] },
      { sql: "insert into animal (id, nome, especie) values (1, 'Rex', 'cão')", ok: false, label: ["animal sem tutor", "an animal without a tutor"] },
      { sql: "insert into tutor values (1, 'Ana', '1'); insert into animal (id, nome, especie, tutor_id) values (1, 'Rex', 'cão', 1); insert into veterinario values (10, 'Dra. Lu'); insert into atende (animal_id, veterinario_crm, data, diagnostico) values (1, 10, date '2025-05-05', 'gripe')", ok: true, label: ["registrar um atendimento", "recording a treatment"] },
      { sql: "insert into atende (animal_id, veterinario_crm) values (7, 8)", ok: false, label: ["atendimento de animal e veterinário inexistentes", "treatment for a missing animal and vet"] },
    ],
  }),
  sq("mod-10-consulta", "query", ["Projeto: a pergunta do negócio", "Project: the business question"], 50, {
    db: "vazio",
    brief: ["O script cria ¦tutor¦, ¦animal¦ e ¦atendimento¦ e carrega dados. Termine com a consulta: o ¦nome¦ de cada **tutor** e **quantos atendimentos** os animais dele já tiveram (¦atendimentos¦, 0 se nenhum), do maior para o menor e depois por nome.", "The script creates ¦tutor¦, ¦animal¦ and ¦atendimento¦ and loads data. Finish with the query: each **tutor's** ¦nome¦ and **how many treatments** their animals have had (¦atendimentos¦, 0 if none), highest first then by name."],
    hint: ["Junte tutor → animal → atendimento com ¦left join¦ e conte ¦a.id¦.", "Join tutor → animal → atendimento with ¦left join¦ and count ¦a.id¦."],
    starter: ["create table tutor (id integer primary key, nome text not null);\ncreate table animal (id integer primary key, nome text not null, tutor_id integer not null references tutor(id));\ncreate table atendimento (id integer primary key, animal_id integer not null references animal(id), data date not null);\ninsert into tutor values (1, 'Ana'), (2, 'Bruno'), (3, 'Carla');\ninsert into animal values (1, 'Rex', 1), (2, 'Mia', 1), (3, 'Bob', 2);\ninsert into atendimento values (1, 1, '2025-01-01'), (2, 1, '2025-02-01'), (3, 2, '2025-02-02'), (4, 3, '2025-03-03');\n\n-- sua consulta:\n", "create table tutor (id integer primary key, nome text not null);\ncreate table animal (id integer primary key, nome text not null, tutor_id integer not null references tutor(id));\ncreate table atendimento (id integer primary key, animal_id integer not null references animal(id), data date not null);\ninsert into tutor values (1, 'Ana'), (2, 'Bruno'), (3, 'Carla');\ninsert into animal values (1, 'Rex', 1), (2, 'Mia', 1), (3, 'Bob', 2);\ninsert into atendimento values (1, 1, '2025-01-01'), (2, 1, '2025-02-01'), (3, 2, '2025-02-02'), (4, 3, '2025-03-03');\n\n-- your query:\n"],
    solution: "create table tutor (id integer primary key, nome text not null); create table animal (id integer primary key, nome text not null, tutor_id integer not null references tutor(id)); create table atendimento (id integer primary key, animal_id integer not null references animal(id), data date not null); insert into tutor values (1, 'Ana'), (2, 'Bruno'), (3, 'Carla'); insert into animal values (1, 'Rex', 1), (2, 'Mia', 1), (3, 'Bob', 2); insert into atendimento values (1, 1, '2025-01-01'), (2, 1, '2025-02-01'), (3, 2, '2025-02-02'), (4, 3, '2025-03-03'); select t.nome, count(a.id) as atendimentos from tutor t left join animal an on an.tutor_id = t.id left join atendimento a on a.animal_id = an.id group by t.id, t.nome order by atendimentos desc, t.nome;",
    ordered: true,
    noVariant: true,
  }),
]);
