import { choice, lesson, mod, quiz, sq } from "./h";

export const bd7 = mod("sql-7", ["7. Subconsultas", "7. Subqueries"], [
  lesson("sql-7-sub", ["Subconsultas: IN, EXISTS e correlacionadas", "Subqueries: IN, EXISTS and correlated"], [
    `Uma **subconsulta** é um ¦SELECT¦ dentro de outro, entre parênteses.

- **Escalar** (uma linha, uma coluna): ¦where preco > (select avg(preco) from produtos)¦.
- **Lista**: ¦where id in (select produto_id from itens)¦.
- ¦EXISTS (subconsulta)¦ é verdadeiro se ela devolve alguma linha, e costuma ser o mais rápido para "tem algum?".
- **Correlacionada**: usa colunas da consulta de fora e roda *para cada linha* dela.
- Na cláusula ¦FROM¦ a subconsulta vira uma tabela temporária com apelido: ¦from (select …) t¦.
- ¦ANY¦ e ¦ALL¦ comparam com um conjunto: ¦preco > ALL (select …)¦.

**Cuidado com ¦NOT IN¦**: se a lista tiver um NULL, ele nunca é verdadeiro (lógica de três valores). ¦NOT EXISTS¦ não tem esse problema.`,
    `A **subquery** is a ¦SELECT¦ inside another, in parentheses.

- **Scalar** (one row, one column): ¦where preco > (select avg(preco) from produtos)¦.
- **List**: ¦where id in (select produto_id from itens)¦.
- ¦EXISTS (subquery)¦ is true if it returns any row, and is usually the fastest for "is there any?".
- **Correlated**: uses columns of the outer query and runs *for each row* of it.
- In ¦FROM¦ the subquery becomes a temporary table with an alias: ¦from (select …) t¦.
- ¦ANY¦ and ¦ALL¦ compare against a set: ¦preco > ALL (select …)¦.

**Beware of ¦NOT IN¦**: if the list contains a NULL it is never true (three-valued logic). ¦NOT EXISTS¦ has no such problem.`,
  ], 10),
  sq("sql-7-in", "query", ["Produtos nunca vendidos", "Products never sold"], 20, {
    db: "loja",
    brief: ["Liste o ¦nome¦ dos produtos que **não aparecem em nenhum item de pedido**, em ordem alfabética. Use uma subconsulta.", "List the ¦nome¦ of products that **appear in no order item**, alphabetically. Use a subquery."],
    hint: ["¦where id not in (select produto_id from itens)¦ ou ¦not exists¦.", "¦where id not in (select produto_id from itens)¦ or ¦not exists¦."],
    starter: ["select nome from produtos\n", "select nome from produtos\n"],
    solution: "select nome from produtos where id not in (select produto_id from itens) order by nome;",
    ordered: true,
    rules: [{ re: "\\(\\s*select", want: true, label: ["Use uma subconsulta.", "Use a subquery."] }],
  }),
  sq("sql-7-corr", "query", ["Acima da média da categoria", "Above the category average"], 30, {
    db: "loja",
    brief: ["Liste o ¦nome¦ dos produtos cujo preço é **maior que a média dos produtos da mesma categoria**. Ordene por nome.", "List the ¦nome¦ of products priced **above the average of products in the same category**. Order by name."],
    hint: ["Subconsulta correlacionada: ¦(select avg(preco) from produtos where categoria_id = p.categoria_id)¦.", "Correlated subquery: ¦(select avg(preco) from produtos where categoria_id = p.categoria_id)¦."],
    starter: ["select p.nome\nfrom produtos p\nwhere p.preco > (\n  -- média da categoria de p\n)\norder by p.nome;\n", "select p.nome\nfrom produtos p\nwhere p.preco > (\n  -- average of p's category\n)\norder by p.nome;\n"],
    solution: "select p.nome from produtos p where p.preco > (select avg(preco) from produtos where categoria_id = p.categoria_id) order by p.nome;",
    ordered: true,
  }),
  sq("sql-7-exists", "query", ["Clientes com pedido enviado", "Customers with a shipped order"], 25, {
    db: "loja",
    brief: ["Liste o ¦nome¦ dos clientes que têm **pelo menos um pedido com status 'enviado'**, usando ¦EXISTS¦. Ordene por nome.", "List the ¦nome¦ of customers with **at least one order with status 'enviado'**, using ¦EXISTS¦. Order by name."],
    hint: ["¦where exists (select 1 from pedidos p where p.cliente_id = c.id and p.status = 'enviado')¦.", "¦where exists (select 1 from pedidos p where p.cliente_id = c.id and p.status = 'enviado')¦."],
    starter: ["select c.nome from clientes c\n", "select c.nome from clientes c\n"],
    solution: "select c.nome from clientes c where exists (select 1 from pedidos p where p.cliente_id = c.id and p.status = 'enviado') order by c.nome;",
    ordered: true,
    rules: [{ re: "\\bexists\\b", want: true, label: ["Use EXISTS.", "Use EXISTS."] }],
  }),
]);

export const bd8 = mod("sql-8", ["8. Operações de conjunto", "8. Set operations"], [
  lesson("sql-8-conj", ["UNION, INTERSECT e EXCEPT", "UNION, INTERSECT and EXCEPT"], [
    `Duas consultas com o **mesmo número de colunas e tipos compatíveis** podem ser combinadas:

- ¦UNION¦: todas as linhas das duas, **sem repetidas**. ¦UNION ALL¦ mantém as repetidas (e é mais rápido).
- ¦INTERSECT¦: só as linhas que aparecem nas duas.
- ¦EXCEPT¦: as da primeira que **não** estão na segunda (¦MINUS¦ no Oracle).

¦¦¦sql
select nome from clientes
union
select nome from funcionarios
order by nome;
¦¦¦

O ¦ORDER BY¦ vai uma vez só, no fim. Os nomes das colunas vêm da primeira consulta.`,
    `Two queries with the **same number of columns and compatible types** can be combined:

- ¦UNION¦: all rows of both, **without duplicates**. ¦UNION ALL¦ keeps duplicates (and is faster).
- ¦INTERSECT¦: only rows that appear in both.
- ¦EXCEPT¦: rows of the first that are **not** in the second (¦MINUS¦ in Oracle).

¦¦¦sql
select nome from clientes
union
select nome from funcionarios
order by nome;
¦¦¦

¦ORDER BY¦ goes once, at the end. Column names come from the first query.`,
  ], 10),
  sq("sql-8-except", "query", ["Clientes sem pedido, por conjuntos", "Customers with no order, via sets"], 20, {
    db: "loja",
    brief: ["Liste os ¦id¦s dos clientes que **não têm pedidos** usando ¦EXCEPT¦ (todos os ids de clientes menos os ids que aparecem em ¦pedidos.cliente_id¦). Ordene.", "List the ¦id¦s of customers with **no orders** using ¦EXCEPT¦ (all customer ids minus the ids in ¦pedidos.cliente_id¦). Sort."],
    hint: ["¦select id from clientes except select cliente_id from pedidos¦.", "¦select id from clientes except select cliente_id from pedidos¦."],
    starter: ["select id from clientes\n", "select id from clientes\n"],
    solution: "select id from clientes except select cliente_id from pedidos order by 1;",
    ordered: true,
    rules: [{ re: "\\bexcept\\b", want: true, label: ["Use EXCEPT.", "Use EXCEPT."] }],
  }),
  sq("sql-8-union", "query", ["Uma lista só de pessoas", "One list of people"], 20, {
    db: "loja",
    brief: ["Faça uma lista com duas colunas, ¦nome¦ e ¦origem¦: os nomes de **clientes** (origem 'cliente') e de **funcionários** (origem 'funcionario'), tudo junto, ordenado por nome e depois origem.", "Make a two-column list, ¦nome¦ and ¦origem¦: **customers'** names (origin 'cliente') and **employees'** names (origin 'funcionario'), together, sorted by name then origin."],
    hint: ["¦select nome, 'cliente' as origem from clientes union all select nome, 'funcionario' from funcionarios¦.", "¦select nome, 'cliente' as origem from clientes union all select nome, 'funcionario' from funcionarios¦."],
    starter: ["select nome, 'cliente' as origem from clientes\n", "select nome, 'cliente' as origem from clientes\n"],
    solution: "select nome, 'cliente' as origem from clientes union all select nome, 'funcionario' from funcionarios order by nome, origem;",
    ordered: true,
  }),
]);

export const bd9 = mod("sql-9", ["9. Álgebra relacional", "9. Relational algebra"], [
  lesson("sql-9-alg", ["Álgebra relacional: a base teórica do SQL", "Relational algebra: SQL's theory"], [
    `A **álgebra relacional** é a linguagem formal por trás do SQL: cada operação recebe tabelas e devolve uma tabela.

| Operação | Símbolo | Em SQL |
|---|---|---|
| Seleção | σ<sub>cond</sub>(R) | ¦WHERE¦ |
| Projeção | π<sub>a,b</sub>(R) | lista do ¦SELECT DISTINCT¦ |
| Produto cartesiano | R × S | ¦CROSS JOIN¦ |
| Junção | R ⋈<sub>cond</sub> S | ¦JOIN … ON¦ |
| União | R ∪ S | ¦UNION¦ |
| Interseção | R ∩ S | ¦INTERSECT¦ |
| Diferença | R − S | ¦EXCEPT¦ |
| Renomeação | ρ | ¦AS¦ |
| Divisão | R ÷ S | ¦NOT EXISTS¦ duplo |

Exemplo: π<sub>nome</sub>(σ<sub>preco>50</sub>(produtos)) é ¦select distinct nome from produtos where preco > 50¦.

Diferença importante: a álgebra trabalha com **conjuntos** (sem linhas repetidas); o SQL trabalha com **multiconjuntos**, e por isso precisa do ¦DISTINCT¦. A **divisão** responde "para **todos**": clientes que compraram *todos* os produtos de uma lista, e em SQL é um ¦NOT EXISTS¦ dentro de outro.`,
    `**Relational algebra** is the formal language behind SQL: every operation takes tables and returns a table.

| Operation | Symbol | In SQL |
|---|---|---|
| Selection | σ<sub>cond</sub>(R) | ¦WHERE¦ |
| Projection | π<sub>a,b</sub>(R) | the ¦SELECT DISTINCT¦ list |
| Cartesian product | R × S | ¦CROSS JOIN¦ |
| Join | R ⋈<sub>cond</sub> S | ¦JOIN … ON¦ |
| Union | R ∪ S | ¦UNION¦ |
| Intersection | R ∩ S | ¦INTERSECT¦ |
| Difference | R − S | ¦EXCEPT¦ |
| Rename | ρ | ¦AS¦ |
| Division | R ÷ S | double ¦NOT EXISTS¦ |

Example: π<sub>nome</sub>(σ<sub>preco>50</sub>(produtos)) is ¦select distinct nome from produtos where preco > 50¦.

Important difference: algebra works on **sets** (no duplicate rows); SQL works on **multisets**, so it needs ¦DISTINCT¦. **Division** answers "for **all**": customers who bought *every* product in a list, and in SQL it is one ¦NOT EXISTS¦ inside another.`,
  ], 10),
  sq("sql-9-divisao", "query", ["Divisão relacional", "Relational division"], 35, {
    db: "loja",
    brief: ["Liste o ¦nome¦ dos clientes que compraram **todos** os produtos da categoria de ¦id¦ 1 (em qualquer pedido). Se ninguém comprou todos, o resultado é vazio. Use dois ¦NOT EXISTS¦ aninhados.", "List the ¦nome¦ of customers who bought **every** product of the category with ¦id¦ 1 (in any order). If nobody did, the result is empty. Use two nested ¦NOT EXISTS¦."],
    hint: ["\"Não existe produto da categoria 1 que o cliente não tenha comprado.\"", "\"There is no product of category 1 that the customer has not bought.\""],
    starter: ["select c.nome from clientes c\nwhere not exists (\n  select 1 from produtos p where p.categoria_id = 1 and not exists (\n    -- o cliente comprou p?\n  )\n)\norder by c.nome;\n", "select c.nome from clientes c\nwhere not exists (\n  select 1 from produtos p where p.categoria_id = 1 and not exists (\n    -- did the customer buy p?\n  )\n)\norder by c.nome;\n"],
    solution: "select c.nome from clientes c where not exists (select 1 from produtos p where p.categoria_id = 1 and not exists (select 1 from pedidos pe join itens i on i.pedido_id = pe.id where pe.cliente_id = c.id and i.produto_id = p.id)) order by c.nome;",
    ordered: true,
    noVariant: true,
  }),
  quiz("sql-9-quiz", ["Quiz: álgebra relacional", "Quiz: relational algebra"], [
    choice(["Qual operação da álgebra corresponde ao WHERE?", "Which algebra operation matches WHERE?"], [["Projeção (π)", "Projection (π)"], ["Seleção (σ)", "Selection (σ)"], ["Junção (⋈)", "Join (⋈)"], ["União (∪)", "Union (∪)"]], 1, ["σ escolhe linhas; π escolhe colunas.", "σ picks rows; π picks columns."]),
    choice(["R tem 3 linhas e S tem 4. Quantas linhas tem R × S?", "R has 3 rows and S has 4. How many rows does R × S have?"], ["7", "12", "4", "3"], 1, ["O produto cartesiano combina cada linha de R com cada linha de S: 3 × 4 = 12.", "The cartesian product pairs every row of R with every row of S: 3 × 4 = 12."]),
    choice(["Qual operador do SQL equivale à diferença R − S?", "Which SQL operator matches R − S?"], ["UNION", "INTERSECT", "EXCEPT", "CROSS JOIN"], 2, ["EXCEPT (MINUS no Oracle).", "EXCEPT (MINUS in Oracle)."]),
  ], 30),
]);

export const bd10 = mod("sql-10", ["10. DDL: criando o esquema", "10. DDL: creating the schema"], [
  lesson("sql-10-ddl", ["CREATE TABLE, tipos e restrições", "CREATE TABLE, types and constraints"], [
    `A **DDL** (*Data Definition Language*) define a estrutura. O comando central é ¦CREATE TABLE¦:

¦¦¦sql
create table autores (
  id   integer generated by default as identity primary key,
  nome text    not null,
  nasc date
);
create table livros (
  id        integer generated by default as identity primary key,
  titulo    text not null,
  preco     numeric(8,2) not null default 0 check (preco >= 0),
  isbn      text unique,
  autor_id  integer not null references autores(id) on delete cascade
);
¦¦¦

**Tipos comuns**: ¦integer¦, ¦bigint¦, ¦numeric(p,s)¦ (exato, para dinheiro), ¦real/double precision¦ (aproximado), ¦text/varchar(n)¦, ¦boolean¦, ¦date¦, ¦timestamp¦, ¦jsonb¦.

**Restrições** (as regras do banco):
- ¦PRIMARY KEY¦ (única e não nula); pode ser composta: ¦primary key (a, b)¦.
- ¦FOREIGN KEY … REFERENCES¦ com ¦ON DELETE CASCADE | SET NULL | RESTRICT¦.
- ¦UNIQUE¦, ¦NOT NULL¦, ¦CHECK (condição)¦, ¦DEFAULT valor¦.

**Alterar e apagar**: ¦ALTER TABLE t ADD COLUMN c tipo¦, ¦DROP COLUMN¦, ¦ALTER COLUMN c SET NOT NULL¦, ¦ADD CONSTRAINT …¦, ¦DROP TABLE t¦ (¦CASCADE¦ apaga o que depende). Em MySQL o autoincremento é ¦AUTO_INCREMENT¦; no SQL Server, ¦IDENTITY¦.`,
    `**DDL** (*Data Definition Language*) defines structure. The central command is ¦CREATE TABLE¦:

¦¦¦sql
create table autores (
  id   integer generated by default as identity primary key,
  nome text    not null,
  nasc date
);
create table livros (
  id        integer generated by default as identity primary key,
  titulo    text not null,
  preco     numeric(8,2) not null default 0 check (preco >= 0),
  isbn      text unique,
  autor_id  integer not null references autores(id) on delete cascade
);
¦¦¦

**Common types**: ¦integer¦, ¦bigint¦, ¦numeric(p,s)¦ (exact, for money), ¦real/double precision¦ (approximate), ¦text/varchar(n)¦, ¦boolean¦, ¦date¦, ¦timestamp¦, ¦jsonb¦.

**Constraints** (the database's rules):
- ¦PRIMARY KEY¦ (unique and not null); can be composite: ¦primary key (a, b)¦.
- ¦FOREIGN KEY … REFERENCES¦ with ¦ON DELETE CASCADE | SET NULL | RESTRICT¦.
- ¦UNIQUE¦, ¦NOT NULL¦, ¦CHECK (condition)¦, ¦DEFAULT value¦.

**Altering and dropping**: ¦ALTER TABLE t ADD COLUMN c type¦, ¦DROP COLUMN¦, ¦ALTER COLUMN c SET NOT NULL¦, ¦ADD CONSTRAINT …¦, ¦DROP TABLE t¦ (¦CASCADE¦ drops dependents). In MySQL auto-increment is ¦AUTO_INCREMENT¦; in SQL Server, ¦IDENTITY¦.`,
  ], 10),
  sq("sql-10-create", "ddl", ["Crie a tabela de livros", "Create the books table"], 30, {
    db: "vazio",
    brief: ["Crie a tabela ¦livros¦ com: ¦id¦ (inteiro, **chave primária**), ¦titulo¦ (texto, **obrigatório**), ¦ano¦ (inteiro, deve ser **maior que 0**) e ¦preco¦ (numérico com 2 casas, **padrão 0**).\\nO banco será testado com inserções: o código inicial não cria nada.", "Create the table ¦livros¦ with: ¦id¦ (integer, **primary key**), ¦titulo¦ (text, **required**), ¦ano¦ (integer, must be **greater than 0**) and ¦preco¦ (numeric with 2 decimals, **default 0**).\\nThe database will be tested with inserts: the starter creates nothing."],
    hint: ["¦create table livros (id integer primary key, titulo text not null, ano integer check (ano > 0), preco numeric(8,2) default 0);¦", "¦create table livros (id integer primary key, titulo text not null, ano integer check (ano > 0), preco numeric(8,2) default 0);¦"],
    starter: ["-- create table livros (...);\n", "-- create table livros (...);\n"],
    solution: "create table livros (id integer primary key, titulo text not null, ano integer check (ano > 0), preco numeric(8,2) default 0);",
    state: ["select column_name, data_type, is_nullable from information_schema.columns where table_name = 'livros' order by column_name"],
    probes: [
      { sql: "insert into livros (id, titulo, ano) values (1, 'A', 2000)", ok: true, label: ["inserir um livro válido", "inserting a valid book"] },
      { sql: "insert into livros (id, titulo, ano) values (1, 'A', 2000), (1, 'B', 2001)", ok: false, label: ["repetir o id (chave primária)", "repeating the id (primary key)"] },
      { sql: "insert into livros (id, ano) values (2, 2000)", ok: false, label: ["título vazio (NOT NULL)", "missing title (NOT NULL)"] },
      { sql: "insert into livros (id, titulo, ano) values (3, 'C', 0)", ok: false, label: ["ano 0 (CHECK)", "year 0 (CHECK)"] },
      { sql: "insert into livros (id, titulo, ano) values (4, 'D', 1999); select 1 / (case when (select preco from livros where id = 4) = 0 then 1 else 0 end)", ok: true, label: ["preço padrão 0", "default price 0"] },
    ],
  }),
  sq("sql-10-fk", "ddl", ["Autores e livros", "Authors and books"], 35, {
    db: "vazio",
    brief: ["Crie ¦autores(id PK, nome texto obrigatório)¦ e ¦livros(id PK, titulo texto obrigatório, autor_id)¦, onde ¦autor_id¦ é **obrigatório**, referencia ¦autores¦ e **apaga os livros junto** quando o autor é apagado.", "Create ¦autores(id PK, nome required text)¦ and ¦livros(id PK, titulo required text, autor_id)¦, where ¦autor_id¦ is **required**, references ¦autores¦ and **deletes the books too** when the author is deleted."],
    hint: ["¦autor_id integer not null references autores(id) on delete cascade¦.", "¦autor_id integer not null references autores(id) on delete cascade¦."],
    starter: ["-- create table autores ...\n-- create table livros ...\n", "-- create table autores ...\n-- create table livros ...\n"],
    solution: "create table autores (id integer primary key, nome text not null); create table livros (id integer primary key, titulo text not null, autor_id integer not null references autores(id) on delete cascade);",
    state: ["select table_name, column_name, is_nullable from information_schema.columns where table_schema = 'public' order by 1, 2"],
    probes: [
      { sql: "insert into autores values (1, 'X'); insert into livros values (1, 'L', 1)", ok: true, label: ["livro com autor existente", "book with an existing author"] },
      { sql: "insert into livros values (1, 'L', 99)", ok: false, label: ["livro com autor inexistente (FK)", "book with a missing author (FK)"] },
      { sql: "insert into autores values (1, 'X'); insert into livros values (1, 'L', 1); delete from autores; select 1 / ((select count(*) from livros) = 0)::int", ok: true, label: ["apagar o autor apaga os livros (CASCADE)", "deleting the author deletes the books (CASCADE)"] },
      { sql: "insert into autores values (1, 'X'); insert into livros (id, titulo) values (1, 'L')", ok: false, label: ["livro sem autor (NOT NULL)", "book without author (NOT NULL)"] },
    ],
  }),
  sq("sql-10-alter", "ddl", ["Alterar uma tabela existente", "Alter an existing table"], 25, {
    db: "loja",
    brief: ["Na tabela ¦clientes¦: acrescente a coluna ¦ativo¦ (booleano, **obrigatória**, padrão ¦true¦) e faça o ¦email¦ ser **único**.", "On the table ¦clientes¦: add the column ¦ativo¦ (boolean, **required**, default ¦true¦) and make ¦email¦ **unique**."],
    hint: ["¦alter table clientes add column ativo boolean not null default true;¦ e ¦add unique (email)¦.", "¦alter table clientes add column ativo boolean not null default true;¦ and ¦add unique (email)¦."],
    starter: ["-- alter table clientes ...\n", "-- alter table clientes ...\n"],
    solution: "alter table clientes add column ativo boolean not null default true; alter table clientes add unique (email);",
    state: ["select column_name, data_type, is_nullable from information_schema.columns where table_name = 'clientes' order by column_name", "select count(*) filter (where ativo) from clientes"],
    probes: [{ sql: "insert into clientes (nome, email, cadastro) select 'Z', email, current_date from clientes where email is not null limit 1", ok: false, label: ["e-mail repetido (UNIQUE)", "repeated email (UNIQUE)"] }],
  }),
]);

export const bd11 = mod("sql-11", ["11. DML: inserir, alterar e apagar", "11. DML: insert, update and delete"], [
  lesson("sql-11-dml", ["INSERT, UPDATE, DELETE e transações", "INSERT, UPDATE, DELETE and transactions"], [
    `A **DML** altera os dados.

¦¦¦sql
insert into categorias (nome) values ('Brinquedos'), ('Jardim');
insert into produtos (nome, categoria_id, preco)
  select 'Kit ' || nome, categoria_id, preco * 3 from produtos where preco < 5;
update produtos set preco = preco * 1.05 where categoria_id = 1;
delete from pedidos where status = 'cancelado';
¦¦¦

- ¦INSERT … VALUES¦ (várias linhas separadas por vírgula) ou ¦INSERT … SELECT¦.
- ¦UPDATE¦ e ¦DELETE¦ **sem ¦WHERE¦ afetam a tabela inteira**. Confira com um ¦SELECT¦ antes.
- ¦RETURNING¦ devolve as linhas afetadas (PostgreSQL): ¦delete from … returning *¦.
- **Upsert**: ¦insert … on conflict (id) do update set nome = excluded.nome¦ ou ¦do nothing¦.
- Apagar uma linha referenciada por uma FK falha, a menos que a FK tenha ¦ON DELETE CASCADE¦. Apague primeiro os filhos.
- **Transação**: ¦BEGIN;¦ … ¦COMMIT;¦ (ou ¦ROLLBACK;¦ para desfazer tudo). Cada comando solto já é uma transação.`,
    `**DML** changes the data.

¦¦¦sql
insert into categorias (nome) values ('Brinquedos'), ('Jardim');
insert into produtos (nome, categoria_id, preco)
  select 'Kit ' || nome, categoria_id, preco * 3 from produtos where preco < 5;
update produtos set preco = preco * 1.05 where categoria_id = 1;
delete from pedidos where status = 'cancelado';
¦¦¦

- ¦INSERT … VALUES¦ (several comma-separated rows) or ¦INSERT … SELECT¦.
- ¦UPDATE¦ and ¦DELETE¦ **without ¦WHERE¦ affect the whole table**. Check with a ¦SELECT¦ first.
- ¦RETURNING¦ gives back the affected rows (PostgreSQL): ¦delete from … returning *¦.
- **Upsert**: ¦insert … on conflict (id) do update set nome = excluded.nome¦ or ¦do nothing¦.
- Deleting a row referenced by an FK fails unless the FK has ¦ON DELETE CASCADE¦. Delete the children first.
- **Transaction**: ¦BEGIN;¦ … ¦COMMIT;¦ (or ¦ROLLBACK;¦ to undo everything). Each loose command is already a transaction.`,
  ], 10),
  sq("sql-11-insert", "dml", ["Cadastrar produtos", "Add products"], 20, {
    db: "loja",
    brief: ["Insira dois produtos na categoria de ¦id¦ 1: **'Lápis'** (preço 2.50, estoque 100) e **'Régua'** (preço 4.00, estoque 40).", "Insert two products into the category with ¦id¦ 1: **'Lápis'** (price 2.50, stock 100) and **'Régua'** (price 4.00, stock 40)."],
    hint: ["¦insert into produtos (nome, categoria_id, preco, estoque) values (…), (…);¦", "¦insert into produtos (nome, categoria_id, preco, estoque) values (…), (…);¦"],
    starter: ["-- insert into produtos ...\n", "-- insert into produtos ...\n"],
    solution: "insert into produtos (nome, categoria_id, preco, estoque) values ('Lápis', 1, 2.50, 100), ('Régua', 1, 4.00, 40);",
    state: ["select nome, categoria_id, preco, estoque from produtos order by nome"],
  }),
  sq("sql-11-update", "dml", ["Reajuste de preços", "Price increase"], 25, {
    db: "loja",
    brief: ["Reajuste em **10%** (arredondando a 2 casas) o preço dos produtos da categoria chamada **'Informática'**. Descubra o ¦id¦ da categoria pelo nome, sem fixar o número.", "Raise by **10%** (rounded to 2 places) the price of products in the category named **'Informática'**. Look the category ¦id¦ up by name, without hard-coding the number."],
    hint: ["¦update produtos set preco = round(preco * 1.1, 2) where categoria_id = (select id from categorias where nome = 'Informática');¦", "¦update produtos set preco = round(preco * 1.1, 2) where categoria_id = (select id from categorias where nome = 'Informática');¦"],
    starter: ["-- update produtos set ...\n", "-- update produtos set ...\n"],
    solution: "update produtos set preco = round(preco * 1.1, 2) where categoria_id = (select id from categorias where nome = 'Informática');",
    state: ["select id, preco from produtos order by id"],
  }),
  sq("sql-11-delete", "dml", ["Limpar pedidos cancelados", "Clean cancelled orders"], 30, {
    db: "loja",
    brief: ["Apague os pedidos com status **'cancelado'**. Os itens deles referenciam o pedido: **apague os itens primeiro**.", "Delete the orders with status **'cancelado'**. Their items reference the order: **delete the items first**."],
    hint: ["Dois ¦DELETE¦s: primeiro ¦itens¦ (¦where pedido_id in (select id from pedidos where status = 'cancelado')¦), depois ¦pedidos¦.", "Two ¦DELETE¦s: first ¦itens¦ (¦where pedido_id in (select id from pedidos where status = 'cancelado')¦), then ¦pedidos¦."],
    starter: ["-- delete from itens ...\n-- delete from pedidos ...\n", "-- delete from itens ...\n-- delete from pedidos ...\n"],
    solution: "delete from itens where pedido_id in (select id from pedidos where status = 'cancelado'); delete from pedidos where status = 'cancelado';",
    state: ["select id from pedidos order by id", "select pedido_id, produto_id from itens order by 1, 2"],
  }),
  sq("sql-11-upsert", "dml", ["Upsert de categoria", "Category upsert"], 25, {
    db: "loja",
    brief: ["Garanta que exista a categoria de ¦id¦ **1** com o nome **'Escritório'**: se o id 1 já existe, **atualize** o nome; se não, insira. Use ¦ON CONFLICT¦.", "Make sure the category with ¦id¦ **1** exists with the name **'Escritório'**: if id 1 exists **update** the name; otherwise insert. Use ¦ON CONFLICT¦."],
    hint: ["¦insert into categorias (id, nome) values (1, 'Escritório') on conflict (id) do update set nome = excluded.nome;¦", "¦insert into categorias (id, nome) values (1, 'Escritório') on conflict (id) do update set nome = excluded.nome;¦"],
    starter: ["-- insert into categorias ... on conflict ...\n", "-- insert into categorias ... on conflict ...\n"],
    solution: "insert into categorias (id, nome) values (1, 'Escritório') on conflict (id) do update set nome = excluded.nome;",
    state: ["select id, nome from categorias order by id"],
    rules: [{ re: "on\\s+conflict", want: true, label: ["Use ON CONFLICT.", "Use ON CONFLICT."] }],
  }),
  quiz("sql-11-quiz", ["Quiz: DML", "Quiz: DML"], [
    choice(["O que acontece com DELETE FROM clientes; (sem WHERE)?", "What happens with DELETE FROM clientes; (no WHERE)?"], [["Nada: o WHERE é obrigatório", "Nothing: WHERE is required"], ["Apaga todas as linhas da tabela", "Deletes every row of the table"], ["Apaga a tabela", "Drops the table"], ["Apaga só a primeira linha", "Deletes only the first row"]], 1, ["Sem WHERE, o comando age em todas as linhas (se nenhuma FK impedir). Dentro de uma transação dá para desfazer com ROLLBACK.", "Without WHERE the command acts on every row (unless an FK blocks it). Inside a transaction you can undo it with ROLLBACK."]),
    choice(["Qual comando desfaz uma transação?", "Which command undoes a transaction?"], ["UNDO", "ROLLBACK", "COMMIT", "REVERT"], 1, ["ROLLBACK descarta as alterações desde o BEGIN.", "ROLLBACK discards the changes since BEGIN."]),
  ], 30),
]);
