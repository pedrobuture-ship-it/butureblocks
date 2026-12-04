import { choice, lesson, mod, num, quiz, sq, tx } from "./h";

const last = (r: { events: { step: number; text: string }[] }, step: number): string => r.events.filter((e) => e.step === step).map((e) => e.text).join(" ");

export const sg1 = mod("sgbd-1", ["1. Arquitetura de um SGBD", "1. DBMS architecture"], [
  lesson("sgbd-1-arq", ["Por dentro de um SGBD", "Inside a DBMS"], [
    `Quando você roda uma consulta, ela passa por etapas:

1. **Analisador** (*parser*): confere a sintaxe e vira uma árvore.
2. **Reescritor**: expande visões e regras.
3. **Planejador/otimizador**: escolhe **como** executar (qual índice, qual ordem de junções, qual algoritmo), comparando o **custo** estimado de vários planos com base em **estatísticas** das tabelas.
4. **Executor**: roda o plano, lendo páginas do disco por um **buffer** (cache de páginas na memória).

Outras peças: o **catálogo** (as tabelas que descrevem as tabelas: ¦pg_class¦, ¦information_schema¦), o **gerenciador de transações** e de **bloqueios**, o **WAL** (registro de tudo que muda, para recuperar após falhas) e os **processos** de segundo plano (checkpoint, vacuum).

**Como cada SGBD organiza isso**:
- **PostgreSQL**: um processo por conexão, memória compartilhada, MVCC com versões na própria tabela e ¦VACUUM¦ para limpar.
- **MySQL (InnoDB)**: uma thread por conexão, a tabela é o próprio índice da chave primária (*clustered*), versões antigas num *undo log*.
- **Oracle**: instância com vários processos, *undo segments*, otimização por custo muito sofisticada.
- **SQL Server**: motor próprio da Microsoft; por padrão usa bloqueios, com opção de versionamento (*snapshot*).

O que muda é a engenharia; a **interface SQL** e o modelo relacional são os mesmos. Aqui você vai ver, no PostgreSQL real do app, tudo isso acontecendo.`,
    `When you run a query it goes through stages:

1. **Parser**: checks the syntax and builds a tree.
2. **Rewriter**: expands views and rules.
3. **Planner/optimizer**: picks **how** to execute (which index, join order, algorithm), comparing the estimated **cost** of several plans based on table **statistics**.
4. **Executor**: runs the plan, reading disk pages through a **buffer** (in-memory page cache).

Other parts: the **catalog** (tables describing tables: ¦pg_class¦, ¦information_schema¦), the **transaction** and **lock** managers, the **WAL** (a log of every change, for crash recovery) and background **processes** (checkpoint, vacuum).

**How each DBMS organizes this**:
- **PostgreSQL**: one process per connection, shared memory, MVCC with versions in the table itself and ¦VACUUM¦ to clean up.
- **MySQL (InnoDB)**: a thread per connection, the table is the primary-key index itself (*clustered*), old versions in an *undo log*.
- **Oracle**: an instance with several processes, *undo segments*, very sophisticated cost-based optimization.
- **SQL Server**: Microsoft's own engine; locks by default, with optional versioning (*snapshot*).

Engineering differs; the **SQL interface** and the relational model are the same. Here you will watch all this happen on the app's real PostgreSQL.`,
  ], 10),
  quiz("sgbd-1-quiz", ["Quiz: arquitetura", "Quiz: architecture"], [
    choice(["Quem decide qual índice usar numa consulta?", "Who decides which index a query uses?"], [["O analisador", "The parser"], ["O planejador/otimizador", "The planner/optimizer"], ["O executor", "The executor"], ["O programador, sempre", "The programmer, always"]], 1, ["O planejador compara custos de planos usando estatísticas.", "The planner compares plan costs using statistics."]),
    choice(["Para que serve o WAL?", "What is the WAL for?"], [["Acelerar JOINs", "Speeding up JOINs"], ["Registrar mudanças para recuperar após falhas", "Logging changes to recover after failures"], ["Guardar o catálogo", "Storing the catalog"], ["Criptografar dados", "Encrypting data"]], 1, ["Write-Ahead Log: grava antes de aplicar, garantindo a durabilidade.", "Write-Ahead Log: writes before applying, guaranteeing durability."]),
  ], 20),
]);

export const sg2 = mod("sgbd-2", ["2. Armazenamento e MVCC", "2. Storage and MVCC"], [
  lesson("sgbd-2-mvcc", ["Páginas, tuplas e versões", "Pages, tuples and versions"], [
    `Os dados ficam em **páginas** de 8 kB. Cada página guarda várias **tuplas** (versões de linhas). Valores grandes (texto longo, JSON) vão para uma área separada (**TOAST**).

O PostgreSQL usa **MVCC** (*Multi-Version Concurrency Control*): um ¦UPDATE¦ **não altera** a linha; ele cria uma **nova versão** e marca a antiga como encerrada. Cada versão tem:
- ¦xmin¦: a transação que a criou;
- ¦xmax¦: a transação que a apagou/substituiu (0 se está viva);
- ¦ctid¦: a posição física (página, item).

Quem lê vê só as versões que eram válidas no seu **instantâneo** (*snapshot*). **Leitores não bloqueiam escritores, e escritores não bloqueiam leitores.**

Veja você mesmo no editor (banco ¦loja¦):

¦¦¦sql
select ctid, xmin, xmax, id, preco from produtos where id = 1;
update produtos set preco = preco + 1 where id = 1;
select ctid, xmin, xmax, id, preco from produtos where id = 1;
¦¦¦

O ¦ctid¦ mudou: é uma tupla nova. A antiga virou **lixo** (*dead tuple*). O ¦VACUUM¦ recupera esse espaço, e o ¦ANALYZE¦ atualiza as **estatísticas** do planejador. Sem manutenção, a tabela **incha** (*bloat*). O ¦autovacuum¦ faz isso sozinho em produção.

Em outros bancos: o InnoDB e o Oracle guardam as versões antigas num **undo log**, e a linha na tabela é sempre a mais nova.`,
    `Data lives in 8 kB **pages**. Each page holds several **tuples** (row versions). Large values (long text, JSON) go to a separate area (**TOAST**).

PostgreSQL uses **MVCC** (*Multi-Version Concurrency Control*): an ¦UPDATE¦ does **not change** the row; it creates a **new version** and marks the old one as ended. Each version has:
- ¦xmin¦: the transaction that created it;
- ¦xmax¦: the transaction that deleted/replaced it (0 if alive);
- ¦ctid¦: the physical position (page, item).

A reader sees only the versions valid in its **snapshot**. **Readers do not block writers, and writers do not block readers.**

See it yourself in the editor (¦loja¦ database):

¦¦¦sql
select ctid, xmin, xmax, id, preco from produtos where id = 1;
update produtos set preco = preco + 1 where id = 1;
select ctid, xmin, xmax, id, preco from produtos where id = 1;
¦¦¦

The ¦ctid¦ changed: it is a new tuple. The old one became **garbage** (a *dead tuple*). ¦VACUUM¦ reclaims that space, and ¦ANALYZE¦ refreshes the planner's **statistics**. Without maintenance the table **bloats**. ¦autovacuum¦ does this on its own in production.

Elsewhere: InnoDB and Oracle keep old versions in an **undo log**, and the table row is always the newest.`,
  ], 10),
  quiz("sgbd-2-quiz", ["Quiz: MVCC", "Quiz: MVCC"], [
    choice(["O que um UPDATE faz no PostgreSQL?", "What does an UPDATE do in PostgreSQL?"], [["Sobrescreve a linha no mesmo lugar", "Overwrites the row in place"], ["Cria uma nova versão e encerra a antiga", "Creates a new version and ends the old one"], ["Apaga a tabela e recria", "Drops and recreates the table"], ["Bloqueia todos os leitores", "Blocks every reader"]], 1, ["Por isso existe o VACUUM, para recolher as versões mortas.", "That is why VACUUM exists, to collect the dead versions."]),
    choice(["Para que serve o ANALYZE?", "What is ANALYZE for?"], [["Recuperar espaço", "Reclaiming space"], ["Atualizar as estatísticas que o planejador usa", "Refreshing the statistics the planner uses"], ["Verificar permissões", "Checking permissions"], ["Criar índices", "Creating indexes"]], 1, ["Sem estatísticas boas, o planejador escolhe planos ruins.", "Without good statistics the planner picks bad plans."]),
  ], 20),
]);

export const sg3 = mod("sgbd-3", ["3. Índices", "3. Indexes"], [
  lesson("sgbd-3-idx", ["B-tree e companhia", "B-tree and friends"], [
    `Um **índice** é uma estrutura auxiliar que acha linhas sem ler a tabela inteira (como o índice remissivo de um livro). O preço: ocupa espaço e **deixa as escritas mais lentas**.

- **B-tree** (o padrão): árvore balanceada ordenada. Serve para ¦=¦, ¦<¦, ¦>¦, ¦BETWEEN¦, ¦ORDER BY¦ e ¦LIKE 'abc%'¦. Busca em O(log n).
- **Hash**: só igualdade. **GIN**: textos, arrays, JSONB. **GiST/BRIN**: geometria, intervalos, tabelas enormes ordenadas.
- **Composto**: ¦create index on vendas (cliente_id, data)¦. A **ordem das colunas importa**: serve para ¦cliente_id¦ sozinho e para ¦cliente_id + data¦, mas **não** para ¦data¦ sozinha.
- **Parcial**: ¦… where status = 'novo'¦ (indexa só uma parte). **De expressão**: ¦create index on t (lower(nome))¦ (para ¦where lower(nome) = …¦). **Único**: garante unicidade (a PK e o ¦UNIQUE¦ criam um).
- **De cobertura** (¦INCLUDE¦): leva colunas extras para responder só pelo índice (*index only scan*).

**Quando o índice não é usado**: tabela pequena (ler tudo é mais barato), condição pouco seletiva (devolve metade da tabela), função aplicada à coluna (¦where extract(year from data) = 2024¦ — reescreva como faixa), tipos diferentes, ou estatísticas velhas.

Crie, confira com **Explicar** (aba Plano) e compare. O banco ¦vendas¦ tem 50 mil linhas para isso.`,
    `An **index** is an auxiliary structure that finds rows without reading the whole table (like a book's index). The price: space, and it **slows writes down**.

- **B-tree** (the default): balanced sorted tree. Serves ¦=¦, ¦<¦, ¦>¦, ¦BETWEEN¦, ¦ORDER BY¦ and ¦LIKE 'abc%'¦. Lookup in O(log n).
- **Hash**: equality only. **GIN**: text, arrays, JSONB. **GiST/BRIN**: geometry, ranges, huge ordered tables.
- **Composite**: ¦create index on vendas (cliente_id, data)¦. **Column order matters**: it serves ¦cliente_id¦ alone and ¦cliente_id + data¦, but **not** ¦data¦ alone.
- **Partial**: ¦… where status = 'novo'¦ (indexes only part). **Expression**: ¦create index on t (lower(nome))¦ (for ¦where lower(nome) = …¦). **Unique**: enforces uniqueness (the PK and ¦UNIQUE¦ create one).
- **Covering** (¦INCLUDE¦): carries extra columns to answer from the index alone (*index only scan*).

**When the index is not used**: tiny table (reading everything is cheaper), unselective condition (returns half the table), a function applied to the column (¦where extract(year from data) = 2024¦ — rewrite as a range), different types, or stale statistics.

Create, check with **Explain** (Plan tab) and compare. The ¦vendas¦ database has 50 thousand rows for this.`,
  ], 10),
  sq("sgbd-3-ex1", "plan", ["Crie o índice certo", "Create the right index"], 35, {
    db: "vendas",
    brief: ["A consulta ¦select * from vendas where cliente_id = 42¦ lê a tabela inteira (**Seq Scan**). Crie **um índice** para que o plano passe a usar índice. Veja o plano com **Explicar** antes e depois.", "The query ¦select * from vendas where cliente_id = 42¦ reads the whole table (**Seq Scan**). Create **an index** so the plan uses an index. Check the plan with **Explain** before and after."],
    hint: ["¦create index on vendas (cliente_id);¦ e, para estatísticas frescas, ¦analyze vendas;¦.", "¦create index on vendas (cliente_id);¦ and, for fresh statistics, ¦analyze vendas;¦."],
    starter: ["-- select * from vendas where cliente_id = 42;\n-- crie o índice:\n", "-- select * from vendas where cliente_id = 42;\n-- create the index:\n"],
    solution: "create index idx_vendas_cliente on vendas (cliente_id); analyze vendas;",
    plan: { query: "select * from vendas where cliente_id = 42", has: ["Index Scan|Bitmap Index Scan|Index Only Scan"], not: ["Seq Scan"] },
  }),
  sq("sgbd-3-ex2", "plan", ["Reescreva para o índice servir", "Rewrite so the index applies"], 40, {
    db: "vendas",
    brief: ["Já existe um índice em ¦data¦ (o código inicial o cria). Mesmo assim, esta consulta não o usa, porque aplica **funções à coluna**:\\n¦select count(*) from vendas where extract(year from data) = 2024 and extract(month from data) = 3 and extract(day from data) = 1¦\\nReescreva-a (devolvendo o mesmo ¦count¦) para o plano usar o índice, **comparando a coluna direto com datas**.", "There is already an index on ¦data¦ (the starter creates it). Still, this query does not use it, because it applies **functions to the column**:\\n¦select count(*) from vendas where extract(year from data) = 2024 and extract(month from data) = 3 and extract(day from data) = 1¦\\nRewrite it (returning the same ¦count¦) so the plan uses the index, **comparing the column directly with dates**."],
    hint: ["¦where data = date '2024-03-01'¦ (ou uma faixa ¦>= … and < …¦).", "¦where data = date '2024-03-01'¦ (or a range ¦>= … and < …¦)."],
    starter: ["create index idx_data on vendas (data);\nanalyze vendas;\n\nselect count(*) from vendas\nwhere extract(year from data) = 2024 and extract(month from data) = 3 and extract(day from data) = 1;\n", "create index idx_data on vendas (data);\nanalyze vendas;\n\nselect count(*) from vendas\nwhere extract(year from data) = 2024 and extract(month from data) = 3 and extract(day from data) = 1;\n"],
    solution: "create index idx_data on vendas (data); analyze vendas; select count(*) from vendas where data = date '2024-03-01';",
    plan: { has: ["Index Scan|Bitmap Index Scan|Index Only Scan"], not: ["Seq Scan"] },
  }),
  quiz("sgbd-3-quiz", ["Quiz: índices", "Quiz: indexes"], [
    choice(["Existe um índice em (a, b). Qual consulta NÃO o aproveita bem?", "There is an index on (a, b). Which query does NOT use it well?"], ["where a = 1", "where a = 1 and b = 2", "where b = 2", "where a = 1 order by b"], 2, ["O índice composto serve de prefixo para a esquerda: só b não é prefixo.", "A composite index serves left prefixes: b alone is not a prefix."]),
    choice(["Qual a principal desvantagem de ter muitos índices?", "What is the main downside of having many indexes?"], [["Consultas ficam incorretas", "Queries become wrong"], ["INSERT/UPDATE/DELETE ficam mais lentos e ocupam espaço", "INSERT/UPDATE/DELETE get slower and use space"], ["Perdem a chave primária", "You lose the primary key"], ["Nenhuma", "None"]], 1, ["Cada escrita atualiza todos os índices da tabela.", "Each write updates every index of the table."]),
  ], 20),
]);

export const sg4 = mod("sgbd-4", ["4. Plano de execução", "4. Execution plan"], [
  lesson("sgbd-4-plano", ["EXPLAIN: lendo o plano", "EXPLAIN: reading the plan"], [
    `¦EXPLAIN¦ mostra o plano que o planejador escolheu **sem rodar** a consulta; ¦EXPLAIN ANALYZE¦ **roda** e compara estimado com real. Use os botões **Explicar** e **Analisar** (aba **Plano**, em árvore).

Cada **nó** é uma operação, e os dados fluem de baixo para cima:
- **Seq Scan**: lê a tabela toda. **Index Scan / Index Only Scan**: usa o índice. **Bitmap Heap Scan**: junta várias posições do índice e lê as páginas de uma vez.
- Junções: **Nested Loop** (bom com poucas linhas e índice), **Hash Join** (monta uma tabela hash; ótimo para tabelas grandes sem ordem), **Merge Join** (duas entradas já ordenadas).
- **Sort**, **HashAggregate**/**GroupAggregate**, **Limit**.

Cada nó traz **custo** (unidades arbitrárias: o planejador escolhe o menor), **linhas estimadas** e, no ¦ANALYZE¦, **linhas reais** e o tempo. **Estimativa muito diferente da real** costuma ser estatística velha: rode ¦ANALYZE¦.

¦¦¦sql
explain select c.nome, count(*) from clientes c join pedidos p on p.cliente_id = c.id group by c.nome;
¦¦¦

O custo depende de ¦seq_page_cost¦, ¦random_page_cost¦ e do tamanho da tabela: em tabelas pequenas, **ler tudo é mais barato que usar índice**, e o planejador está certo.`,
    `¦EXPLAIN¦ shows the plan the planner chose **without running** the query; ¦EXPLAIN ANALYZE¦ **runs** it and compares estimated with actual. Use the **Explain** and **Analyze** buttons (**Plan** tab, as a tree).

Each **node** is an operation, and data flows bottom to top:
- **Seq Scan**: reads the whole table. **Index Scan / Index Only Scan**: uses the index. **Bitmap Heap Scan**: gathers several index positions and reads pages at once.
- Joins: **Nested Loop** (good with few rows and an index), **Hash Join** (builds a hash table; great for big unsorted tables), **Merge Join** (two already-sorted inputs).
- **Sort**, **HashAggregate**/**GroupAggregate**, **Limit**.

Each node shows **cost** (arbitrary units: the planner picks the lowest), **estimated rows** and, with ¦ANALYZE¦, **actual rows** and time. **An estimate far from the actual** usually means stale statistics: run ¦ANALYZE¦.

¦¦¦sql
explain select c.nome, count(*) from clientes c join pedidos p on p.cliente_id = c.id group by c.nome;
¦¦¦

Cost depends on ¦seq_page_cost¦, ¦random_page_cost¦ and table size: on small tables **reading everything is cheaper than using an index**, and the planner is right.`,
  ], 10),
  quiz("sgbd-4-quiz", ["Quiz: plano de execução", "Quiz: execution plan"], [
    choice(["Qual a diferença entre EXPLAIN e EXPLAIN ANALYZE?", "What is the difference between EXPLAIN and EXPLAIN ANALYZE?"], [["Nenhuma", "None"], ["ANALYZE executa a consulta de verdade e mostra tempos e linhas reais", "ANALYZE really runs the query and shows actual times and rows"], ["EXPLAIN só funciona em SELECT", "EXPLAIN only works on SELECT"], ["ANALYZE cria índices", "ANALYZE creates indexes"]], 1, ["Cuidado: EXPLAIN ANALYZE de um UPDATE realmente altera os dados.", "Careful: EXPLAIN ANALYZE of an UPDATE really changes the data."]),
    choice(["Num plano, de onde partem os dados?", "In a plan, where does data flow from?"], [["Do nó de cima para baixo", "From the top node down"], ["Dos nós mais internos (folhas) para o nó de cima", "From the innermost nodes (leaves) up to the top node"], ["Da esquerda para a direita apenas", "Left to right only"], ["Aleatoriamente", "Randomly"]], 1, ["As folhas (scans) produzem linhas; os nós de cima as combinam.", "Leaves (scans) produce rows; upper nodes combine them."]),
  ], 20),
]);

export const sg5 = mod("sgbd-5", ["5. Otimização de consultas", "5. Query tuning"], [
  lesson("sgbd-5-otim", ["Como deixar uma consulta rápida", "How to make a query fast"], [
    `Uma receita para otimizar:

1. **Meça**: ¦EXPLAIN ANALYZE¦ e olhe o nó mais caro e onde a estimativa erra.
2. **Estatísticas**: ¦ANALYZE tabela¦.
3. **Índice** nas colunas de ¦WHERE¦, ¦JOIN¦ e ¦ORDER BY¦ (e nas **chaves estrangeiras**: o PostgreSQL **não** cria índice para FK).
4. **Filtre cedo e devolva pouco**: evite ¦SELECT *¦ quando só precisa de duas colunas; use ¦LIMIT¦.
5. **Predicados "sargáveis"** (*SARGable*): compare a coluna **sem função** (¦data >= …¦ em vez de ¦extract(year from data)¦; ¦col = x¦ em vez de ¦col + 1 = y¦).
6. **Paginação por chave**: ¦where id > último_visto order by id limit 20¦ é muito melhor que ¦OFFSET 100000¦, que lê e descarta tudo.
7. ¦EXISTS¦ costuma ser melhor que ¦IN (subconsulta grande)¦ e ¦NOT EXISTS¦ que ¦NOT IN¦.
8. **Evite o produto cartesiano**: junção sem ¦ON¦ explode em linhas.
9. **Lote** em vez de laço: um ¦INSERT … SELECT¦ vale mais que mil ¦INSERT¦s.

**Não otimize sem medir**: o plano do seu banco de dados real, com os dados reais, é o que vale.`,
    `A recipe for tuning:

1. **Measure**: ¦EXPLAIN ANALYZE¦ and look at the costliest node and where estimates are off.
2. **Statistics**: ¦ANALYZE table¦.
3. **Index** the ¦WHERE¦, ¦JOIN¦ and ¦ORDER BY¦ columns (and **foreign keys**: PostgreSQL does **not** create an index for an FK).
4. **Filter early and return little**: avoid ¦SELECT *¦ when you need two columns; use ¦LIMIT¦.
5. **SARGable predicates**: compare the column **without a function** (¦data >= …¦ instead of ¦extract(year from data)¦; ¦col = x¦ instead of ¦col + 1 = y¦).
6. **Keyset paging**: ¦where id > last_seen order by id limit 20¦ is far better than ¦OFFSET 100000¦, which reads and discards everything.
7. ¦EXISTS¦ is usually better than ¦IN (big subquery)¦ and ¦NOT EXISTS¦ than ¦NOT IN¦.
8. **Avoid the cartesian product**: a join without ¦ON¦ explodes in rows.
9. **Batch** instead of looping: one ¦INSERT … SELECT¦ beats a thousand ¦INSERT¦s.

**Do not tune without measuring**: the plan on your real database, with real data, is what counts.`,
  ], 10),
  sq("sgbd-5-ex", "plan", ["Índice para a chave estrangeira", "Index for the foreign key"], 35, {
    db: "vendas",
    brief: ["Crie **dois** índices em ¦vendas¦: um em ¦cliente_id¦ e outro em ¦data¦. O plano de ¦select * from vendas where cliente_id = 7 and data = date '2024-05-05'¦ deve usar índice (e não ler a tabela toda).", "Create **two** indexes on ¦vendas¦: one on ¦cliente_id¦ and one on ¦data¦. The plan of ¦select * from vendas where cliente_id = 7 and data = date '2024-05-05'¦ must use an index (not read the whole table)."],
    hint: ["Um índice composto ¦(cliente_id, data)¦ também serve, mas aqui peça os dois separados e o planejador combina (BitmapAnd).", "A composite index ¦(cliente_id, data)¦ also works, but here ask for the two separate ones and the planner combines them (BitmapAnd)."],
    starter: ["-- create index ...\n", "-- create index ...\n"],
    solution: "create index i1 on vendas (cliente_id); create index i2 on vendas (data); analyze vendas;",
    plan: { query: "select * from vendas where cliente_id = 7 and data = date '2024-05-05'", has: ["Index"], not: ["Seq Scan"] },
    rules: [
      { re: "create\\s+index[\\s\\S]*cliente_id", want: true, label: ["Falta um índice em cliente_id.", "An index on cliente_id is missing."] },
      { re: "create\\s+index[\\s\\S]*\\bdata\\b", want: true, label: ["Falta um índice em data.", "An index on data is missing."] },
    ],
  }),
]);

export const sg6 = mod("sgbd-6", ["6. Transações e ACID", "6. Transactions and ACID"], [
  lesson("sgbd-6-acid", ["As quatro garantias: ACID", "The four guarantees: ACID"], [
    `Uma **transação** é um grupo de comandos tratado como **uma coisa só**: ou tudo acontece, ou nada. Exemplo clássico: transferir R$ 30 da conta 1 para a 2.

¦¦¦sql
begin;
update contas set saldo = saldo - 30 where id = 1;
update contas set saldo = saldo + 30 where id = 2;
commit;     -- ou rollback; para desfazer tudo
¦¦¦

**ACID**:
- **A**tomicidade: tudo ou nada. Se der erro no meio, o ¦ROLLBACK¦ desfaz o que foi feito.
- **C**onsistência: a transação leva o banco de um estado válido a outro (as restrições valem).
- **I**solamento: transações simultâneas não se atrapalham (veja o capítulo 7).
- **D**urabilidade: depois do ¦COMMIT¦ o dado sobrevive a queda de energia (graças ao **WAL**).

Mais ferramentas:
- ¦SAVEPOINT nome¦ / ¦ROLLBACK TO nome¦: desfaz só uma parte.
- No PostgreSQL, depois de um **erro** a transação fica *abortada* e só aceita ¦ROLLBACK¦.
- Sem ¦BEGIN¦, cada comando é uma transação (*autocommit*).
- Transações **curtas** são melhores: longas seguram bloqueios e atrapalham o ¦VACUUM¦.`,
    `A **transaction** is a group of statements treated as **one thing**: either everything happens, or nothing. Classic example: transfer $30 from account 1 to 2.

¦¦¦sql
begin;
update contas set saldo = saldo - 30 where id = 1;
update contas set saldo = saldo + 30 where id = 2;
commit;     -- or rollback; to undo everything
¦¦¦

**ACID**:
- **A**tomicity: all or nothing. If something fails halfway, ¦ROLLBACK¦ undoes what was done.
- **C**onsistency: the transaction takes the database from one valid state to another (constraints hold).
- **I**solation: concurrent transactions do not disturb each other (see chapter 7).
- **D**urability: after ¦COMMIT¦ the data survives a power failure (thanks to the **WAL**).

More tools:
- ¦SAVEPOINT name¦ / ¦ROLLBACK TO name¦: undoes only part.
- In PostgreSQL, after an **error** the transaction is *aborted* and only accepts ¦ROLLBACK¦.
- Without ¦BEGIN¦ each statement is a transaction (*autocommit*).
- **Short** transactions are better: long ones hold locks and hinder ¦VACUUM¦.`,
  ], 10),
  sq("sgbd-6-transf", "dml", ["Transferência atômica", "Atomic transfer"], 30, {
    db: "vazio",
    brief: ["O código inicial cria ¦contas¦ com a conta 1 (saldo 100) e a 2 (saldo 50). Faça a **transferência de 30 da conta 1 para a 2 dentro de uma transação** (¦BEGIN¦ … ¦COMMIT¦).", "The starter creates ¦contas¦ with account 1 (balance 100) and 2 (balance 50). Make the **transfer of 30 from account 1 to 2 inside a transaction** (¦BEGIN¦ … ¦COMMIT¦)."],
    hint: ["¦begin; update … saldo - 30 where id = 1; update … saldo + 30 where id = 2; commit;¦", "¦begin; update … saldo - 30 where id = 1; update … saldo + 30 where id = 2; commit;¦"],
    starter: ["create table contas (id integer primary key, saldo numeric not null check (saldo >= 0));\ninsert into contas values (1, 100), (2, 50);\n\n-- sua transação:\n", "create table contas (id integer primary key, saldo numeric not null check (saldo >= 0));\ninsert into contas values (1, 100), (2, 50);\n\n-- your transaction:\n"],
    solution: "create table contas (id integer primary key, saldo numeric not null check (saldo >= 0)); insert into contas values (1, 100), (2, 50); begin; update contas set saldo = saldo - 30 where id = 1; update contas set saldo = saldo + 30 where id = 2; commit;",
    state: ["select id, saldo from contas order by id"],
    rules: [{ re: "\\bbegin\\b", want: true, label: ["Use BEGIN … COMMIT.", "Use BEGIN … COMMIT."] }, { re: "\\bcommit\\b", want: true, label: ["Falta o COMMIT.", "The COMMIT is missing."] }],
  }),
  sq("sgbd-6-rollback", "dml", ["Desfazendo um erro", "Undoing a mistake"], 25, {
    db: "vazio",
    brief: ["O código inicial cria ¦contas¦ (conta 1 com saldo 100). Dentro de uma transação, faça um ¦UPDATE¦ de -20 na conta 1 e **desfaça** tudo com ¦ROLLBACK¦. A conta deve continuar com 100.", "The starter creates ¦contas¦ (1: balance 100). Inside a transaction, make a **valid** ¦UPDATE¦ of -20 and then ¦ROLLBACK¦. The account must still have 100."],
    hint: ["¦begin; update contas set saldo = saldo - 20 where id = 1; rollback;¦", "¦begin; update contas set saldo = saldo - 20 where id = 1; rollback;¦"],
    starter: ["create table contas (id integer primary key, saldo numeric not null check (saldo >= 0));\ninsert into contas values (1, 100);\n\n-- begin; ... rollback;\n", "create table contas (id integer primary key, saldo numeric not null check (saldo >= 0));\ninsert into contas values (1, 100);\n\n-- begin; ... rollback;\n"],
    solution: "create table contas (id integer primary key, saldo numeric not null check (saldo >= 0)); insert into contas values (1, 100); begin; update contas set saldo = saldo - 20 where id = 1; rollback;",
    state: ["select id, saldo from contas order by id"],
    rules: [{ re: "\\brollback\\b", want: true, label: ["Use ROLLBACK.", "Use ROLLBACK."] }, { re: "\\bupdate\\b", want: true, label: ["Faça o UPDATE antes de desfazer.", "Do the UPDATE before undoing."] }],
  }),
  quiz("sgbd-6-quiz", ["Quiz: ACID", "Quiz: ACID"], [
    choice(["Qual propriedade garante que, após o COMMIT, o dado sobrevive a uma queda de energia?", "Which property guarantees that, after COMMIT, data survives a power failure?"], ["Atomicidade", "Consistência", "Isolamento", "Durabilidade"], 3, ["Durabilidade, garantida pelo WAL gravado em disco antes de confirmar.", "Durability, guaranteed by the WAL flushed to disk before confirming."]),
    choice(["Uma transferência debita a conta A e falha antes de creditar B. A atomicidade garante que…", "A transfer debits account A and fails before crediting B. Atomicity guarantees that…"], [["o débito permanece", "the debit stays"], ["o débito é desfeito", "the debit is undone"], ["B recebe em dobro", "B receives double"], ["nada é garantido", "nothing is guaranteed"]], 1, ["Tudo ou nada: o ROLLBACK desfaz o débito.", "All or nothing: ROLLBACK undoes the debit."]),
  ], 20),
]);

export const sg7 = mod("sgbd-7", ["7. Concorrência e isolamento", "7. Concurrency and isolation"], [
  lesson("sgbd-7-iso", ["Anomalias e níveis de isolamento", "Anomalies and isolation levels"], [
    `Quando várias transações rodam ao mesmo tempo, podem surgir **anomalias**:

- **Leitura suja**: ler dado que outra transação ainda não confirmou. (O PostgreSQL **nunca** permite.)
- **Leitura não repetível**: ler a mesma linha duas vezes e obter valores diferentes porque outra transação confirmou no meio.
- **Fantasma**: repetir uma consulta por faixa e aparecerem linhas novas.
- **Atualização perdida**: duas transações leem o mesmo valor e a segunda sobrescreve a primeira.
- ***Write skew***: duas transações leem os mesmos dados, escrevem em linhas **diferentes** e juntas quebram uma regra (dois médicos de plantão saem ao mesmo tempo e ninguém fica).

**Níveis de isolamento** (do SQL padrão), como o PostgreSQL os trata:

| Nível | Não repetível | Fantasma | Write skew |
|---|---|---|---|
| READ COMMITTED (padrão) | pode | pode | pode |
| REPEATABLE READ | não | não* | pode |
| SERIALIZABLE | não | não | não |

(*) o padrão permite fantasma aqui, mas o PostgreSQL usa um instantâneo e não deixa.

- **READ COMMITTED**: cada comando enxerga o que estava confirmado **quando ele começou**.
- **REPEATABLE READ**: a transação inteira usa **um só instantâneo**. Se tentar alterar uma linha mudada por outra, recebe o erro **40001** e deve ser **repetida**.
- **SERIALIZABLE**: o resultado equivale a uma execução **em série**; o banco detecta dependências perigosas e aborta uma delas (**40001**).

Escritas na mesma linha **esperam** (bloqueio de linha) até a outra transação terminar. Duas esperando uma pela outra = **deadlock** (**40P01**): o banco desfaz uma. A teoria clássica chama isso de **2PL** (*two-phase locking*) e testa se um escalonamento é **serializável por conflito** com um **grafo de precedência** (sem ciclos = serializável).

Nos exercícios a seguir, você acompanha **duas sessões, T1 e T2**, passo a passo, e pode **trocar o nível de isolamento** para ver o que muda.`,
    `When several transactions run at once, **anomalies** can appear:

- **Dirty read**: reading data another transaction has not committed. (PostgreSQL **never** allows it.)
- **Non-repeatable read**: reading the same row twice and getting different values because another transaction committed in between.
- **Phantom**: repeating a range query and new rows appear.
- **Lost update**: two transactions read the same value and the second overwrites the first.
- ***Write skew***: two transactions read the same data, write **different** rows and together break a rule (two on-call doctors leave at once and nobody is left).

**Isolation levels** (from standard SQL), as PostgreSQL treats them:

| Level | Non-repeatable | Phantom | Write skew |
|---|---|---|---|
| READ COMMITTED (default) | possible | possible | possible |
| REPEATABLE READ | no | no* | possible |
| SERIALIZABLE | no | no | no |

(*) the standard allows phantoms here, but PostgreSQL uses a snapshot and does not allow them.

- **READ COMMITTED**: each statement sees what was committed **when it started**.
- **REPEATABLE READ**: the whole transaction uses **one snapshot**. If it tries to change a row altered by another it gets error **40001** and must be **retried**.
- **SERIALIZABLE**: the result equals a **serial** execution; the database detects dangerous dependencies and aborts one (**40001**).

Writes to the same row **wait** (row lock) until the other transaction ends. Two waiting for each other = **deadlock** (**40P01**): the database undoes one. Classic theory calls this **2PL** (*two-phase locking*) and tests whether a schedule is **conflict-serializable** with a **precedence graph** (no cycles = serializable).

In the next exercises you follow **two sessions, T1 and T2**, step by step, and can **change the isolation level** to see what changes.`,
  ], 10),
  tx("sgbd-7-t1", ["Leitura não repetível", "Non-repeatable read"], 25, {
    brief: ["Duas sessões, com a linha ¦a = 100¦. T1 lê ¦a¦, T2 a altera e confirma, e T1 lê de novo. Avance os passos.", "Two sessions, with the row ¦a = 100¦. T1 reads ¦a¦, T2 changes it and commits, and T1 reads again. Step through."],
    hint: ["Olhe o log depois do passo 6. Troque T1 para REPEATABLE READ e refaça.", "Look at the log after step 6. Switch T1 to REPEATABLE READ and redo it."],
    init: { a: 100 },
    steps: ["1:begin", "1:select a", "2:begin", "2:update a=50", "2:commit", "1:select a", "1:commit"],
    iso: ["rc", "rc"],
    qs: [
      { q: ["Em READ COMMITTED, o que T1 lê no passo 6?", "In READ COMMITTED, what does T1 read in step 6?"], options: [["100", "100"], ["50", "50"], ["Nada (linha bloqueada)", "Nothing (row locked)"]], answer: 1, explain: ["Cada comando vê o que já foi confirmado: o 50 de T2. É uma leitura não repetível.", "Each statement sees what is committed: T2's 50. It is a non-repeatable read."], of: (r) => (last(r, 5).includes("= 50") ? 1 : 0) },
      { q: ["Se T1 estivesse em REPEATABLE READ, o passo 6 leria…", "If T1 were in REPEATABLE READ, step 6 would read…"], options: [["100", "100"], ["50", "50"], ["Um erro", "An error"]], answer: 0, explain: ["O instantâneo é o mesmo durante toda a transação: continua 100.", "The snapshot is the same throughout the transaction: still 100."] },
    ],
  }),
  tx("sgbd-7-t2", ["Atualização concorrente", "Concurrent update"], 30, {
    brief: ["A conta ¦a = 100¦. T1 tira 30 e T2 tira 50 **sem** confirmar de imediato. O que acontece com a linha travada?", "Account ¦a = 100¦. T1 takes 30 and T2 takes 50 **without** committing right away. What happens with the locked row?"],
    hint: ["Observe a coluna \"ainda não confirmado\" e o ⏳ de T2.", "Watch the \"uncommitted\" column and T2's ⏳."],
    init: { a: 100 },
    steps: ["1:begin", "1:update a=a-30", "2:begin", "2:update a=a-50", "1:commit", "2:commit"],
    iso: ["rc", "rc"],
    qs: [
      { q: ["No passo 4, T2 tenta mudar a linha que T1 alterou. O que ocorre?", "In step 4, T2 tries to change the row T1 changed. What happens?"], options: [["T2 sobrescreve T1", "T2 overwrites T1"], ["T2 espera T1 terminar (bloqueio de linha)", "T2 waits for T1 to finish (row lock)"], ["Erro imediato", "Immediate error"]], answer: 1, explain: ["Escritas na mesma linha são serializadas: T2 espera.", "Writes to the same row are serialized: T2 waits."], of: (r) => (last(r, 3).includes("⏳") ? 1 : 0) },
      { q: ["Em READ COMMITTED, qual o valor final de a?", "In READ COMMITTED, what is the final value of a?"], options: [["70", "70"], ["50", "50"], ["20", "20"]], answer: 2, explain: ["T2 relê a linha confirmada (70) e aplica -50: 20. Nenhuma atualização se perde.", "T2 re-reads the committed row (70) and applies -50: 20. No update is lost."], of: (r) => (r.frames[r.frames.length - 1]?.committed.a === 20 ? 2 : -1) },
      { q: ["Com T2 em REPEATABLE READ, o que T2 recebe quando T1 confirma?", "With T2 in REPEATABLE READ, what does T2 get when T1 commits?"], options: [["Valor final 20", "Final value 20"], ["Erro 40001 (serialização): deve repetir a transação", "Error 40001 (serialization): must retry the transaction"], ["Fica esperando para sempre", "Waits forever"]], answer: 1, explain: ["A linha mudou depois do instantâneo de T2, então ele é abortado.", "The row changed after T2's snapshot, so it is aborted."] },
    ],
  }),
  tx("sgbd-7-t3", ["Fantasmas", "Phantoms"], 25, {
    brief: ["Há duas linhas (a e b). T1 conta as linhas duas vezes; no meio, T2 insere uma nova e confirma.", "There are two rows (a and b). T1 counts the rows twice; in between, T2 inserts a new one and commits."],
    hint: ["Compare as duas contagens de T1 em READ COMMITTED e em REPEATABLE READ.", "Compare T1's two counts in READ COMMITTED and in REPEATABLE READ."],
    init: { a: 100, b: 100 },
    steps: ["1:begin", "1:select count", "2:begin", "2:insert c=5", "2:commit", "1:select count", "1:commit"],
    iso: ["rc", "rc"],
    qs: [
      { q: ["Em READ COMMITTED, a segunda contagem de T1 é…", "In READ COMMITTED, T1's second count is…"], options: [["2", "2"], ["3", "3"]], answer: 1, explain: ["A linha nova apareceu: um fantasma.", "The new row showed up: a phantom."], of: (r) => (last(r, 5).includes("= 3") ? 1 : 0) },
      { q: ["No PostgreSQL, em REPEATABLE READ, a segunda contagem é…", "In PostgreSQL, under REPEATABLE READ, the second count is…"], options: [["2", "2"], ["3", "3"]], answer: 0, explain: ["O instantâneo é fixo: não há fantasmas.", "The snapshot is fixed: no phantoms."] },
    ],
  }),
  tx("sgbd-7-t4", ["Write skew: dois plantonistas", "Write skew: two on-call doctors"], 40, {
    brief: ["Regra: **pelo menos um** médico deve ficar de plantão (¦a¦ e ¦b¦ valem 1 se estão de plantão). Cada sessão confere a soma (2) e tira **um** médico diferente. Quem faz isso ao mesmo tempo quebra a regra?", "Rule: **at least one** doctor must stay on call (¦a¦ and ¦b¦ are 1 when on call). Each session checks the sum (2) and removes a **different** doctor. Does doing so at the same time break the rule?"],
    hint: ["Veja o valor final em REPEATABLE READ e em SERIALIZABLE.", "See the final value under REPEATABLE READ and under SERIALIZABLE."],
    init: { a: 1, b: 1 },
    steps: ["1:begin", "2:begin", "1:select sum", "2:select sum", "1:update a=0", "2:update b=0", "1:commit", "2:commit"],
    iso: ["rr", "rr"],
    qs: [
      { q: ["Em REPEATABLE READ, como termina?", "Under REPEATABLE READ, how does it end?"], options: [["a = 0 e b = 0: ninguém de plantão (anomalia)", "a = 0 and b = 0: nobody on call (anomaly)"], ["T2 recebe erro", "T2 gets an error"], ["a = 1 e b = 1", "a = 1 and b = 1"]], answer: 0, explain: ["As escritas são em linhas diferentes: não há conflito de escrita, e o instantâneo esconde o outro. É o write skew.", "The writes are to different rows: no write conflict, and the snapshot hides the other one. That is write skew."], of: (r) => (r.frames[r.frames.length - 1]?.committed.a === 0 && r.frames[r.frames.length - 1]?.committed.b === 0 ? 0 : -1) },
      { q: ["Mudando as duas para SERIALIZABLE, o que acontece no passo 8?", "Switching both to SERIALIZABLE, what happens in step 8?"], options: [["Nada muda", "Nothing changes"], ["T2 é abortada com 40001 e deve ser repetida", "T2 is aborted with 40001 and must be retried"], ["T1 é abortada", "T1 is aborted"]], answer: 1, explain: ["O banco detecta a dependência cruzada de leitura/escrita e recusa a segunda. Ao repetir, T2 vê que só resta um médico.", "The database detects the crossed read/write dependency and refuses the second. On retry, T2 sees only one doctor left."] },
    ],
  }),
  tx("sgbd-7-t5", ["Deadlock", "Deadlock"], 35, {
    brief: ["T1 trava ¦a¦ e depois quer ¦b¦; T2 trava ¦b¦ e depois quer ¦a¦. Cada uma espera a outra.", "T1 locks ¦a¦ and then wants ¦b¦; T2 locks ¦b¦ and then wants ¦a¦. Each waits for the other."],
    hint: ["O banco detecta o ciclo de espera e desfaz uma das transações.", "The database detects the wait cycle and undoes one transaction."],
    init: { a: 100, b: 100 },
    steps: ["1:begin", "2:begin", "1:update a=a+1", "2:update b=b+1", "1:update b=b+1", "2:update a=a+1", "1:commit", "2:commit"],
    iso: ["rc", "rc"],
    qs: [
      { q: ["O que acontece no passo 6?", "What happens in step 6?"], options: [["As duas esperam para sempre", "Both wait forever"], ["O banco detecta o deadlock (40P01) e desfaz uma transação", "The database detects the deadlock (40P01) and undoes one transaction"], ["T2 vence sem esperar", "T2 wins without waiting"]], answer: 1, explain: ["O grafo de espera tem um ciclo; uma transação é a vítima e as outras seguem.", "The wait-for graph has a cycle; one transaction is the victim and the others go on."], of: (r) => (last(r, 5).includes("40P01") ? 1 : 0) },
      { q: ["Como evitar deadlocks na aplicação?", "How to avoid deadlocks in the application?"], options: [["Travar sempre as linhas na mesma ordem", "Always lock rows in the same order"], ["Usar transações bem longas", "Use very long transactions"], ["Desligar o isolamento", "Turn isolation off"]], answer: 0, explain: ["Se todos pedem ¦a¦ e depois ¦b¦, nunca há ciclo. Transações curtas também ajudam.", "If everyone asks ¦a¦ then ¦b¦, there is never a cycle. Short transactions help too."] },
    ],
  }),
]);

export const sg8 = mod("sgbd-8", ["8. Recuperação e backup", "8. Recovery and backup"], [
  lesson("sgbd-8-rec", ["WAL, checkpoint e backups", "WAL, checkpoint and backups"], [
    `**Como o banco sobrevive a uma queda.** Antes de alterar uma página de dados, o banco escreve a mudança no **WAL** (*write-ahead log*), em sequência e em disco. O ¦COMMIT¦ só termina quando o WAL foi gravado. As páginas de dados são gravadas depois, em lote.

- **Checkpoint**: de tempos em tempos, o banco grava as páginas sujas e marca "até aqui está em disco".
- **Recuperação** depois de uma queda: **refaz** (*redo*) o que está no WAL depois do último checkpoint e **desfaz** (*undo*) o que não foi confirmado.
- **Falhas**: de transação (erro de lógica), de sistema (queda de energia) e de **mídia** (o disco morreu). Só o **backup** salva do último caso.

**Backups**
- **Lógico** (¦pg_dump¦): gera um script SQL (¦CREATE¦ + ¦INSERT¦), portátil e pequeno. Restaurar é lento em bancos grandes.
- **Físico** (cópia dos arquivos + WAL): rápido de restaurar e permite **recuperação para um ponto no tempo** (*PITR*): "volte o banco para ontem às 14h59, antes do ¦DELETE¦ sem ¦WHERE¦".
- **Replicação**: uma cópia viva em outro servidor (alta disponibilidade). **Réplica não é backup**: um ¦DROP TABLE¦ é replicado também.
- Regra 3-2-1: 3 cópias, 2 tipos de mídia, 1 fora do local. E **teste a restauração**: backup que nunca foi restaurado é só esperança.

Neste app, o botão **Restaurar** recria o banco de exemplo, o equivalente de restaurar um backup.`,
    `**How the database survives a crash.** Before changing a data page, the database writes the change to the **WAL** (*write-ahead log*), sequentially, on disk. ¦COMMIT¦ only finishes after the WAL is written. Data pages are written later, in batches.

- **Checkpoint**: from time to time the database writes dirty pages and marks "everything up to here is on disk".
- **Recovery** after a crash: **redo** what is in the WAL after the last checkpoint and **undo** what was not committed.
- **Failures**: transaction (logic error), system (power loss) and **media** (the disk died). Only a **backup** saves you from the last one.

**Backups**
- **Logical** (¦pg_dump¦): produces a SQL script (¦CREATE¦ + ¦INSERT¦), portable and small. Restoring is slow for big databases.
- **Physical** (file copy + WAL): fast to restore and allows **point-in-time recovery** (*PITR*): "take the database back to yesterday 2:59 pm, before the ¦DELETE¦ without ¦WHERE¦".
- **Replication**: a live copy on another server (high availability). **A replica is not a backup**: a ¦DROP TABLE¦ is replicated too.
- 3-2-1 rule: 3 copies, 2 media types, 1 off-site. And **test the restore**: a backup never restored is just hope.

In this app the **Restore** button recreates the example database, the equivalent of restoring a backup.`,
  ], 10),
  quiz("sgbd-8-quiz", ["Quiz: recuperação", "Quiz: recovery"], [
    choice(["Por que o WAL é gravado ANTES das páginas de dados?", "Why is the WAL written BEFORE the data pages?"], [["Para economizar espaço", "To save space"], ["Para poder refazer o que se perdeu numa queda", "To be able to redo what was lost in a crash"], ["Porque é mais bonito", "Because it looks nicer"], ["Para criptografar", "To encrypt"]], 1, ["Gravação sequencial rápida garante a durabilidade; as páginas vão depois.", "Fast sequential writing guarantees durability; pages follow."]),
    choice(["Um DELETE sem WHERE apagou tudo ontem às 15h. O que permite voltar para as 14h59?", "A DELETE without WHERE wiped everything yesterday at 3 pm. What lets you go back to 2:59 pm?"], [["A réplica", "The replica"], ["Backup físico com WAL arquivado (PITR)", "Physical backup with archived WAL (PITR)"], ["O ANALYZE", "ANALYZE"], ["Um índice", "An index"]], 1, ["A réplica copiou o DELETE também; PITR reaplica o WAL só até o instante escolhido.", "The replica copied the DELETE too; PITR replays the WAL only up to the chosen instant."]),
  ], 20),
]);

export const sg9 = mod("sgbd-9", ["9. Controle de acesso", "9. Access control"], [
  lesson("sgbd-9-acesso", ["Papéis, GRANT e segurança por linha", "Roles, GRANT and row-level security"], [
    `O banco decide **quem** pode fazer **o quê**. No PostgreSQL, usuários e grupos são **papéis** (*roles*).

¦¦¦sql
create role atendente;                      -- um papel
grant select on clientes to atendente;      -- pode ler
grant select (id, nome) on pedidos to atendente;   -- só algumas colunas
revoke select on clientes from atendente;   -- tira o privilégio
¦¦¦

- **Privilégios**: ¦SELECT¦, ¦INSERT¦, ¦UPDATE¦, ¦DELETE¦, ¦EXECUTE¦ (funções), ¦USAGE¦ etc., por tabela, coluna, esquema ou banco.
- **Princípio do menor privilégio**: dê só o que a função precisa. O aplicativo **não** deve conectar como superusuário.
- **Visões como barreira**: crie uma visão sem as colunas sensíveis (e-mail, salário) e dê acesso **à visão**, não à tabela.
- **Segurança por linha** (*RLS*): ¦alter table t enable row level security;¦ e ¦create policy p on t for select to papel using (condição)¦ limitam **quais linhas** cada papel enxerga.
- Teste "como o papel": ¦set role atendente;¦ … ¦reset role;¦.
- **Injeção de SQL**: nunca monte consultas concatenando texto do usuário; use **parâmetros** (¦$1¦). Isso protege melhor que qualquer permissão.

Outros bancos: MySQL (¦CREATE USER¦ + ¦GRANT¦), Oracle (usuários, perfis e papéis), SQL Server (logins, usuários e esquemas).`,
    `The database decides **who** can do **what**. In PostgreSQL users and groups are **roles**.

¦¦¦sql
create role atendente;                      -- a role
grant select on clientes to atendente;      -- may read
grant select (id, nome) on pedidos to atendente;   -- only some columns
revoke select on clientes from atendente;   -- takes the privilege away
¦¦¦

- **Privileges**: ¦SELECT¦, ¦INSERT¦, ¦UPDATE¦, ¦DELETE¦, ¦EXECUTE¦ (functions), ¦USAGE¦ etc., per table, column, schema or database.
- **Least privilege principle**: grant only what the job needs. The application must **not** connect as a superuser.
- **Views as a barrier**: create a view without the sensitive columns (email, salary) and grant access **to the view**, not the table.
- **Row-level security** (*RLS*): ¦alter table t enable row level security;¦ and ¦create policy p on t for select to role using (condition)¦ limit **which rows** each role sees.
- Test "as the role": ¦set role atendente;¦ … ¦reset role;¦.
- **SQL injection**: never build queries by concatenating user text; use **parameters** (¦$1¦). That protects better than any permission.

Other databases: MySQL (¦CREATE USER¦ + ¦GRANT¦), Oracle (users, profiles and roles), SQL Server (logins, users and schemas).`,
  ], 10),
  sq("sgbd-9-grant", "access", ["Papel com leitura limitada", "A read-limited role"], 35, {
    db: "loja",
    brief: ["Crie o papel ¦estagiario¦ e dê a ele **apenas leitura** (¦SELECT¦) nas tabelas ¦clientes¦ e ¦produtos¦. Ele **não** pode ler ¦itens¦ nem alterar nada.", "Create the role ¦estagiario¦ and give it **read-only** access (¦SELECT¦) to the tables ¦clientes¦ and ¦produtos¦. It must **not** read ¦itens¦ nor change anything."],
    hint: ["¦create role estagiario; grant select on clientes, produtos to estagiario;¦", "¦create role estagiario; grant select on clientes, produtos to estagiario;¦"],
    starter: ["-- create role ...\n-- grant ...\n", "-- create role ...\n-- grant ...\n"],
    solution: "create role estagiario; grant select on clientes, produtos to estagiario;",
    probes: [
      { sql: "set role estagiario; select * from clientes", ok: true, label: ["ler clientes", "reading clientes"] },
      { sql: "set role estagiario; select * from produtos", ok: true, label: ["ler produtos", "reading produtos"] },
      { sql: "set role estagiario; select * from itens", ok: false, label: ["ler itens", "reading itens"] },
      { sql: "set role estagiario; update clientes set nome = 'X'", ok: false, label: ["alterar clientes", "changing clientes"] },
      { sql: "set role estagiario; delete from produtos", ok: false, label: ["apagar produtos", "deleting produtos"] },
    ],
  }),
  sq("sgbd-9-view", "access", ["Uma visão sem dados sensíveis", "A view without sensitive data"], 40, {
    db: "loja",
    brief: ["O papel ¦atendente¦ precisa ver ¦id¦, ¦nome¦ e ¦cidade¦ dos clientes, mas **não o e-mail**. Crie o papel, a visão ¦v_clientes_publico¦ (só essas colunas) e dê ¦SELECT¦ **na visão** (e não na tabela).", "The role ¦atendente¦ needs to see customers' ¦id¦, ¦nome¦ and ¦cidade¦, but **not the email**. Create the role, the view ¦v_clientes_publico¦ (only those columns) and grant ¦SELECT¦ **on the view** (not on the table)."],
    hint: ["¦create view … as select id, nome, cidade from clientes; grant select on v_clientes_publico to atendente;¦", "¦create view … as select id, nome, cidade from clientes; grant select on v_clientes_publico to atendente;¦"],
    starter: ["-- create role ...\n-- create view ...\n-- grant ...\n", "-- create role ...\n-- create view ...\n-- grant ...\n"],
    solution: "create role atendente; create view v_clientes_publico as select id, nome, cidade from clientes; grant select on v_clientes_publico to atendente;",
    probes: [
      { sql: "set role atendente; select id, nome, cidade from v_clientes_publico", ok: true, label: ["ler a visão", "reading the view"] },
      { sql: "set role atendente; select email from v_clientes_publico", ok: false, label: ["ver e-mail pela visão", "seeing email through the view"] },
      { sql: "set role atendente; select email from clientes", ok: false, label: ["ler a tabela clientes", "reading the clientes table"] },
    ],
  }),
  sq("sgbd-9-rls", "access", ["Segurança por linha (RLS)", "Row-level security (RLS)"], 45, {
    db: "loja",
    brief: ["O papel ¦vendedor1¦ só pode enxergar os **pedidos do cliente 1**. Crie o papel, dê ¦SELECT¦ em ¦pedidos¦, ligue a segurança por linha na tabela e crie uma ¦POLICY¦ de leitura para ele com ¦cliente_id = 1¦.", "The role ¦vendedor1¦ may only see **customer 1's orders**. Create the role, grant ¦SELECT¦ on ¦pedidos¦, enable row-level security on the table and create a read ¦POLICY¦ for it with ¦cliente_id = 1¦."],
    hint: ["¦alter table pedidos enable row level security; create policy p on pedidos for select to vendedor1 using (cliente_id = 1);¦", "¦alter table pedidos enable row level security; create policy p on pedidos for select to vendedor1 using (cliente_id = 1);¦"],
    starter: ["-- create role ...\n-- grant select ...\n-- alter table ... enable row level security;\n-- create policy ...\n", "-- create role ...\n-- grant select ...\n-- alter table ... enable row level security;\n-- create policy ...\n"],
    solution: "create role vendedor1; grant select on pedidos to vendedor1; alter table pedidos enable row level security; create policy p on pedidos for select to vendedor1 using (cliente_id = 1);",
    probes: [
      { sql: "set role vendedor1; select 1 / (select count(*) from pedidos where cliente_id = 1)", ok: true, label: ["ver os pedidos do cliente 1", "seeing customer 1's orders"] },
      { sql: "set role vendedor1; select 1 / ((select count(*) from pedidos where cliente_id <> 1) = 0)::int", ok: true, label: ["não ver pedidos de outros clientes", "not seeing other customers' orders"] },
    ],
  }),
]);

export const sg10 = mod("sgbd-10", ["10. Dialetos: PostgreSQL × MySQL × Oracle × SQL Server", "10. Dialects: PostgreSQL × MySQL × Oracle × SQL Server"], [
  lesson("sgbd-10-dial", ["O mesmo SQL, sotaques diferentes", "The same SQL, different accents"], [
    `O SQL tem um **padrão** (ANSI/ISO), mas cada banco tem seu **dialeto**. O básico (¦SELECT¦, ¦JOIN¦, ¦GROUP BY¦) é igual; mudam os detalhes. Neste app tudo roda em PostgreSQL; a tabela mostra como seria nos outros:

| Tarefa | PostgreSQL | MySQL | Oracle | SQL Server |
|---|---|---|---|---|
| Primeiras 5 linhas | ¦LIMIT 5¦ | ¦LIMIT 5¦ | ¦FETCH FIRST 5 ROWS ONLY¦ | ¦SELECT TOP 5¦ |
| Autoincremento | ¦GENERATED … AS IDENTITY¦ / ¦SERIAL¦ | ¦AUTO_INCREMENT¦ | ¦GENERATED AS IDENTITY¦ | ¦IDENTITY(1,1)¦ |
| Concatenar | ¦a \\|\\| b¦ | ¦CONCAT(a, b)¦ | ¦a \\|\\| b¦ | ¦a + b¦ / ¦CONCAT¦ |
| Data de hoje | ¦CURRENT_DATE¦ | ¦CURDATE()¦ | ¦SYSDATE¦ | ¦GETDATE()¦ |
| Texto | ¦text¦ | ¦VARCHAR¦ / ¦TEXT¦ | ¦VARCHAR2¦ | ¦NVARCHAR¦ |
| Se nulo | ¦COALESCE¦ | ¦IFNULL¦ / ¦COALESCE¦ | ¦NVL¦ / ¦COALESCE¦ | ¦ISNULL¦ / ¦COALESCE¦ |
| Diferença de conjuntos | ¦EXCEPT¦ | ¦EXCEPT¦ (8.0.31+) | ¦MINUS¦ | ¦EXCEPT¦ |
| Upsert | ¦ON CONFLICT¦ | ¦ON DUPLICATE KEY UPDATE¦ | ¦MERGE¦ | ¦MERGE¦ |
| Código no banco | PL/pgSQL | procedimentos MySQL | PL/SQL | T-SQL |

Dicas de portabilidade: prefira as formas do **padrão** (¦COALESCE¦, ¦CASE¦, ¦FETCH FIRST¦, ¦JOIN … ON¦); isole o que é específico (¦ON CONFLICT¦, ¦ILIKE¦, ¦JSONB¦); e teste no banco de destino.

**Quando escolher cada um**: PostgreSQL (recursos avançados, extensões, código aberto), MySQL/MariaDB (web, simples e amplamente hospedado), Oracle (grandes empresas, recursos de alta disponibilidade e suporte), SQL Server (ecossistema Microsoft). SQLite é um banco **embutido** num arquivo, ótimo para aplicativos locais e protótipos.`,
    `SQL has a **standard** (ANSI/ISO), but each database has its own **dialect**. The basics (¦SELECT¦, ¦JOIN¦, ¦GROUP BY¦) are the same; details differ. Everything here runs on PostgreSQL; the table shows how it would be elsewhere:

| Task | PostgreSQL | MySQL | Oracle | SQL Server |
|---|---|---|---|---|
| First 5 rows | ¦LIMIT 5¦ | ¦LIMIT 5¦ | ¦FETCH FIRST 5 ROWS ONLY¦ | ¦SELECT TOP 5¦ |
| Auto-increment | ¦GENERATED … AS IDENTITY¦ / ¦SERIAL¦ | ¦AUTO_INCREMENT¦ | ¦GENERATED AS IDENTITY¦ | ¦IDENTITY(1,1)¦ |
| Concatenate | ¦a \\|\\| b¦ | ¦CONCAT(a, b)¦ | ¦a \\|\\| b¦ | ¦a + b¦ / ¦CONCAT¦ |
| Today's date | ¦CURRENT_DATE¦ | ¦CURDATE()¦ | ¦SYSDATE¦ | ¦GETDATE()¦ |
| Text | ¦text¦ | ¦VARCHAR¦ / ¦TEXT¦ | ¦VARCHAR2¦ | ¦NVARCHAR¦ |
| If null | ¦COALESCE¦ | ¦IFNULL¦ / ¦COALESCE¦ | ¦NVL¦ / ¦COALESCE¦ | ¦ISNULL¦ / ¦COALESCE¦ |
| Set difference | ¦EXCEPT¦ | ¦EXCEPT¦ (8.0.31+) | ¦MINUS¦ | ¦EXCEPT¦ |
| Upsert | ¦ON CONFLICT¦ | ¦ON DUPLICATE KEY UPDATE¦ | ¦MERGE¦ | ¦MERGE¦ |
| In-database code | PL/pgSQL | MySQL procedures | PL/SQL | T-SQL |

Portability tips: prefer the **standard** forms (¦COALESCE¦, ¦CASE¦, ¦FETCH FIRST¦, ¦JOIN … ON¦); isolate what is specific (¦ON CONFLICT¦, ¦ILIKE¦, ¦JSONB¦); and test on the target database.

**When to pick each**: PostgreSQL (advanced features, extensions, open source), MySQL/MariaDB (web, simple and widely hosted), Oracle (large enterprises, high-availability features and support), SQL Server (Microsoft ecosystem). SQLite is a database **embedded** in a file, great for local apps and prototypes.`,
  ], 10),
  quiz("sgbd-10-quiz", ["Quiz: dialetos", "Quiz: dialects"], [
    choice(["Como pegar só as 5 primeiras linhas no SQL Server?", "How to take only the first 5 rows in SQL Server?"], ["LIMIT 5", "SELECT TOP 5", "FETCH 5", "ROWNUM < 5"], 1, ["SQL Server usa TOP; MySQL e PostgreSQL usam LIMIT; o padrão é FETCH FIRST.", "SQL Server uses TOP; MySQL and PostgreSQL use LIMIT; the standard is FETCH FIRST."]),
    num(["Quantos dos quatro bancos da tabela (PostgreSQL, MySQL, Oracle, SQL Server) usam LIMIT 5 para as primeiras 5 linhas?", "How many of the table's four databases (PostgreSQL, MySQL, Oracle, SQL Server) use LIMIT 5 for the first 5 rows?"], 2, ["PostgreSQL e MySQL.", "PostgreSQL and MySQL."]),
  ], 20),
]);
