import { choice, lesson, mod, quiz, sq } from "./h";

export const bd12 = mod("sql-12", ["12. Visões", "12. Views"], [
  lesson("sql-12-views", ["VIEW e visão materializada", "VIEW and materialized view"], [
    `Uma **visão** (¦VIEW¦) é uma consulta com nome, que se usa como se fosse uma tabela:

¦¦¦sql
create view v_pedidos_total as
select p.id, p.cliente_id, sum(i.quantidade * i.preco_unit) as total
from pedidos p join itens i on i.pedido_id = p.id
group by p.id, p.cliente_id;

select * from v_pedidos_total where total > 100;
¦¦¦

Para que serve: **reaproveitar** consultas complicadas, **esconder** colunas sensíveis (damos acesso à visão, não à tabela) e **estabilizar** a interface quando o esquema muda.

- Uma visão **não guarda dados**: a consulta roda toda vez.
- Visões simples (uma tabela, sem agregação) são **atualizáveis**: ¦update¦ na visão altera a tabela. As com junção, ¦GROUP BY¦ ou ¦DISTINCT¦, não.
- ¦CREATE OR REPLACE VIEW¦ troca a definição.
- **Visão materializada** (¦CREATE MATERIALIZED VIEW¦) **guarda** o resultado, o que é rápido para relatórios pesados, mas fica velho: atualize com ¦REFRESH MATERIALIZED VIEW¦.`,
    `A **view** (¦VIEW¦) is a named query you use as if it were a table:

¦¦¦sql
create view v_pedidos_total as
select p.id, p.cliente_id, sum(i.quantidade * i.preco_unit) as total
from pedidos p join itens i on i.pedido_id = p.id
group by p.id, p.cliente_id;

select * from v_pedidos_total where total > 100;
¦¦¦

What it is for: **reusing** complicated queries, **hiding** sensitive columns (grant access to the view, not the table) and **stabilizing** the interface when the schema changes.

- A view **stores no data**: the query runs every time.
- Simple views (one table, no aggregation) are **updatable**: ¦update¦ on the view changes the table. Views with joins, ¦GROUP BY¦ or ¦DISTINCT¦ are not.
- ¦CREATE OR REPLACE VIEW¦ changes the definition.
- A **materialized view** (¦CREATE MATERIALIZED VIEW¦) **stores** the result, which is fast for heavy reports but gets stale: update it with ¦REFRESH MATERIALIZED VIEW¦.`,
  ], 10),
  sq("sql-12-view", "ddl", ["Crie uma visão de totais", "Create a totals view"], 30, {
    db: "loja",
    brief: ["Crie a visão ¦v_pedidos_total¦ com as colunas ¦id¦ (do pedido), ¦cliente_id¦ e ¦total¦ (soma de ¦quantidade * preco_unit¦), uma linha por pedido que tenha itens.", "Create the view ¦v_pedidos_total¦ with the columns ¦id¦ (the order's), ¦cliente_id¦ and ¦total¦ (sum of ¦quantidade * preco_unit¦), one row per order that has items."],
    hint: ["Junte ¦pedidos¦ e ¦itens¦ e agrupe por ¦p.id, p.cliente_id¦.", "Join ¦pedidos¦ and ¦itens¦ and group by ¦p.id, p.cliente_id¦."],
    starter: ["-- create view v_pedidos_total as ...\n", "-- create view v_pedidos_total as ...\n"],
    solution: "create view v_pedidos_total as select p.id, p.cliente_id, sum(i.quantidade * i.preco_unit) as total from pedidos p join itens i on i.pedido_id = p.id group by p.id, p.cliente_id;",
    state: ["select * from v_pedidos_total order by id"],
  }),
]);

export const bd13 = mod("sql-13", ["13. CTEs e consultas recursivas", "13. CTEs and recursive queries"], [
  lesson("sql-13-cte", ["WITH e WITH RECURSIVE", "WITH and WITH RECURSIVE"], [
    `Uma **CTE** (*common table expression*) dá nome a uma subconsulta no início, e deixa a consulta legível, de cima para baixo:

¦¦¦sql
with totais as (
  select cliente_id, sum(i.quantidade * i.preco_unit) as total
  from pedidos p join itens i on i.pedido_id = p.id
  group by cliente_id
)
select c.nome, t.total
from totais t join clientes c on c.id = t.cliente_id
where t.total > (select avg(total) from totais);
¦¦¦

Com ¦WITH RECURSIVE¦ a CTE se referencia a si mesma, o que serve para **hierarquias** (organograma, categorias, árvores de pastas):

¦¦¦sql
with recursive org as (
  select id, nome, 1 as nivel from funcionarios where gerente_id is null   -- âncora
  union all
  select f.id, f.nome, o.nivel + 1                                         -- passo
  from funcionarios f join org o on f.gerente_id = o.id
)
select * from org order by nivel, nome;
¦¦¦

A parte **âncora** roda uma vez; o **passo** roda de novo com as linhas novas até não sobrar nenhuma. Se a hierarquia tiver um **ciclo**, a recursão não acaba (o motor interrompe depois de 8 s).`,
    `A **CTE** (*common table expression*) names a subquery up front, and makes the query readable top to bottom:

¦¦¦sql
with totais as (
  select cliente_id, sum(i.quantidade * i.preco_unit) as total
  from pedidos p join itens i on i.pedido_id = p.id
  group by cliente_id
)
select c.nome, t.total
from totais t join clientes c on c.id = t.cliente_id
where t.total > (select avg(total) from totais);
¦¦¦

With ¦WITH RECURSIVE¦ the CTE refers to itself, which is for **hierarchies** (org charts, categories, folder trees):

¦¦¦sql
with recursive org as (
  select id, nome, 1 as nivel from funcionarios where gerente_id is null   -- anchor
  union all
  select f.id, f.nome, o.nivel + 1                                         -- step
  from funcionarios f join org o on f.gerente_id = o.id
)
select * from org order by nivel, nome;
¦¦¦

The **anchor** runs once; the **step** runs again with the new rows until none are left. If the hierarchy has a **cycle** the recursion never ends (the engine stops it after 8 s).`,
  ], 10),
  sq("sql-13-totais", "query", ["Clientes acima da média de gastos", "Customers above average spending"], 30, {
    db: "loja",
    brief: ["Com uma CTE chamada ¦totais¦ (gasto de cada cliente, ignorando pedidos cancelados), liste o ¦nome¦ dos clientes cujo gasto é **maior que a média dos gastos**. Ordene por nome.", "With a CTE named ¦totais¦ (each customer's spending, ignoring cancelled orders), list the ¦nome¦ of customers whose spending is **above the average spending**. Order by name."],
    hint: ["¦with totais as (…) select … where total > (select avg(total) from totais)¦.", "¦with totais as (…) select … where total > (select avg(total) from totais)¦."],
    starter: ["with totais as (\n  -- cliente_id, total\n)\nselect c.nome\nfrom totais t join clientes c on c.id = t.cliente_id\n-- where ...\norder by c.nome;\n", "with totais as (\n  -- cliente_id, total\n)\nselect c.nome\nfrom totais t join clientes c on c.id = t.cliente_id\n-- where ...\norder by c.nome;\n"],
    solution: "with totais as (select p.cliente_id, sum(i.quantidade * i.preco_unit) as total from pedidos p join itens i on i.pedido_id = p.id where p.status <> 'cancelado' group by p.cliente_id) select c.nome from totais t join clientes c on c.id = t.cliente_id where t.total > (select avg(total) from totais) order by c.nome;",
    ordered: true,
    rules: [{ re: "\\bwith\\b", want: true, label: ["Use uma CTE (WITH).", "Use a CTE (WITH)."] }],
  }),
  sq("sql-13-rec", "query", ["Organograma com níveis", "Org chart with levels"], 35, {
    db: "loja",
    brief: ["Com ¦WITH RECURSIVE¦, mostre ¦nome¦ e ¦nivel¦ de cada funcionário (quem não tem gerente é o nível 1; os subordinados diretos, nível 2…). Ordene por nível e nome.", "With ¦WITH RECURSIVE¦, show each employee's ¦nome¦ and ¦nivel¦ (no manager = level 1; direct reports, level 2…). Order by level and name."],
    hint: ["Âncora: ¦gerente_id is null¦ com ¦1 as nivel¦; passo: junte ¦funcionarios¦ com a CTE por ¦gerente_id = org.id¦ e some 1.", "Anchor: ¦gerente_id is null¦ with ¦1 as nivel¦; step: join ¦funcionarios¦ with the CTE on ¦gerente_id = org.id¦ and add 1."],
    starter: ["with recursive org as (\n  -- âncora\n  union all\n  -- passo\n)\nselect nome, nivel from org order by nivel, nome;\n", "with recursive org as (\n  -- anchor\n  union all\n  -- step\n)\nselect nome, nivel from org order by nivel, nome;\n"],
    solution: "with recursive org as (select id, nome, 1 as nivel from funcionarios where gerente_id is null union all select f.id, f.nome, o.nivel + 1 from funcionarios f join org o on f.gerente_id = o.id) select nome, nivel from org order by nivel, nome;",
    ordered: true,
    rules: [{ re: "with\\s+recursive", want: true, label: ["Use WITH RECURSIVE.", "Use WITH RECURSIVE."] }],
  }),
]);

export const bd14 = mod("sql-14", ["14. Funções de janela", "14. Window functions"], [
  lesson("sql-14-janela", ["OVER, PARTITION BY e ranking", "OVER, PARTITION BY and ranking"], [
    `**Funções de janela** calculam sobre um conjunto de linhas **sem** juntá-las em uma (ao contrário do ¦GROUP BY¦): cada linha continua no resultado, com uma coluna extra.

¦¦¦sql
select categoria_id, nome, preco,
       rank() over (partition by categoria_id order by preco desc) as posicao,
       avg(preco) over (partition by categoria_id) as media_da_categoria
from produtos;
¦¦¦

- ¦OVER (…)¦ define a **janela**: ¦PARTITION BY¦ separa em grupos; ¦ORDER BY¦ ordena dentro do grupo.
- **Ranking**: ¦ROW_NUMBER()¦ (1, 2, 3…), ¦RANK()¦ (empates dividem a posição e deixam buraco), ¦DENSE_RANK()¦ (sem buraco).
- **Vizinhos**: ¦LAG(col)¦ (linha anterior), ¦LEAD(col)¦ (próxima), para variações.
- **Acumulados**: ¦sum(x) over (order by data)¦ é a soma corrida.
- Não dá para usar a janela no ¦WHERE¦. Para "o top 1 de cada grupo", faça uma subconsulta e filtre por ¦posicao = 1¦.`,
    `**Window functions** compute over a set of rows **without** collapsing them (unlike ¦GROUP BY¦): each row stays in the result, with an extra column.

¦¦¦sql
select categoria_id, nome, preco,
       rank() over (partition by categoria_id order by preco desc) as posicao,
       avg(preco) over (partition by categoria_id) as media_da_categoria
from produtos;
¦¦¦

- ¦OVER (…)¦ defines the **window**: ¦PARTITION BY¦ splits into groups; ¦ORDER BY¦ sorts within the group.
- **Ranking**: ¦ROW_NUMBER()¦ (1, 2, 3…), ¦RANK()¦ (ties share the rank and leave a gap), ¦DENSE_RANK()¦ (no gap).
- **Neighbours**: ¦LAG(col)¦ (previous row), ¦LEAD(col)¦ (next), for variations.
- **Running totals**: ¦sum(x) over (order by data)¦ is the running sum.
- You cannot use a window in ¦WHERE¦. For "top 1 of each group", use a subquery and filter on ¦posicao = 1¦.`,
  ], 10),
  sq("sql-14-rank", "query", ["O produto mais caro de cada categoria", "The priciest product per category"], 35, {
    db: "loja",
    brief: ["Mostre ¦categoria_id¦, ¦nome¦ e ¦preco¦ do produto **mais caro de cada categoria** (empates aparecem todos: use ¦RANK¦). Ordene por ¦categoria_id¦ e ¦nome¦.", "Show ¦categoria_id¦, ¦nome¦ and ¦preco¦ of the **most expensive product in each category** (ties all appear: use ¦RANK¦). Order by ¦categoria_id¦ and ¦nome¦."],
    hint: ["Uma subconsulta com ¦rank() over (partition by categoria_id order by preco desc) as pos¦ e, fora, ¦where pos = 1¦.", "A subquery with ¦rank() over (partition by categoria_id order by preco desc) as pos¦ and, outside, ¦where pos = 1¦."],
    starter: ["select categoria_id, nome, preco from (\n  select *, rank() over (...) as pos\n  from produtos\n) t\nwhere pos = 1\norder by categoria_id, nome;\n", "select categoria_id, nome, preco from (\n  select *, rank() over (...) as pos\n  from produtos\n) t\nwhere pos = 1\norder by categoria_id, nome;\n"],
    solution: "select categoria_id, nome, preco from (select *, rank() over (partition by categoria_id order by preco desc) as pos from produtos) t where pos = 1 order by categoria_id, nome;",
    ordered: true,
  }),
  sq("sql-14-acum", "query", ["Faturamento acumulado", "Running revenue"], 35, {
    db: "clinica",
    brief: ["Para cada **dia** (¦inicio::date¦ como ¦dia¦) com consultas **realizadas**, mostre o total do dia (¦total_dia¦) e o **acumulado** (¦acumulado¦) até aquele dia. Ordene por dia.", "For each **day** (¦inicio::date¦ as ¦dia¦) with **completed** appointments (status ¦realizada¦), show the day's total (¦total_dia¦) and the **running total** (¦acumulado¦) up to that day. Order by day."],
    hint: ["¦sum(sum(valor)) over (order by inicio::date)¦: a janela sobre uma agregação.", "¦sum(sum(valor)) over (order by inicio::date)¦: a window over an aggregate."],
    starter: ["select inicio::date as dia, sum(valor) as total_dia\nfrom consultas\nwhere status = 'realizada'\ngroup by 1\norder by 1;\n", "select inicio::date as dia, sum(valor) as total_dia\nfrom consultas\nwhere status = 'realizada'\ngroup by 1\norder by 1;\n"],
    solution: "select inicio::date as dia, sum(valor) as total_dia, sum(sum(valor)) over (order by inicio::date) as acumulado from consultas where status = 'realizada' group by 1 order by 1;",
    ordered: true,
  }),
]);

export const bd15 = mod("sql-15", ["15. Programação no banco: funções e gatilhos", "15. In-database programming: functions and triggers"], [
  lesson("sql-15-plpgsql", ["Funções, procedimentos e gatilhos", "Functions, procedures and triggers"], [
    `O banco também executa código. No PostgreSQL, a linguagem procedural é a **PL/pgSQL**.

¦¦¦sql
create function total_pedido(p integer) returns numeric
language sql as $$
  select coalesce(sum(quantidade * preco_unit), 0) from itens where pedido_id = p
$$;

select id, total_pedido(id) from pedidos;
¦¦¦

Um **gatilho** (¦TRIGGER¦) roda sozinho quando há ¦INSERT¦, ¦UPDATE¦ ou ¦DELETE¦, e serve para auditoria e regras que o ¦CHECK¦ não alcança:

¦¦¦sql
create function guarda_preco() returns trigger language plpgsql as $$
begin
  insert into log_preco (produto_id, antigo, novo) values (old.id, old.preco, new.preco);
  return new;
end $$;

create trigger t_preco after update of preco on produtos
for each row execute function guarda_preco();
¦¦¦

- Dentro de um gatilho ¦row-level¦, ¦OLD¦ é a linha antes e ¦NEW¦ depois.
- ¦BEFORE¦ pode alterar ou recusar (¦raise exception¦); ¦AFTER¦ reage.
- **Procedimentos** (¦CREATE PROCEDURE¦, chamados com ¦CALL¦) podem controlar transações; **funções** devolvem valor e entram em consultas.
- Lógica no banco roda perto dos dados e vale para todas as aplicações, mas é mais difícil de versionar e testar: use com critério.
- Oracle usa PL/SQL; SQL Server, T-SQL; MySQL, procedimentos próprios.`,
    `The database also runs code. In PostgreSQL the procedural language is **PL/pgSQL**.

¦¦¦sql
create function total_pedido(p integer) returns numeric
language sql as $$
  select coalesce(sum(quantidade * preco_unit), 0) from itens where pedido_id = p
$$;

select id, total_pedido(id) from pedidos;
¦¦¦

A **trigger** (¦TRIGGER¦) runs by itself on ¦INSERT¦, ¦UPDATE¦ or ¦DELETE¦, and serves auditing and rules ¦CHECK¦ cannot reach:

¦¦¦sql
create function guarda_preco() returns trigger language plpgsql as $$
begin
  insert into log_preco (produto_id, antigo, novo) values (old.id, old.preco, new.preco);
  return new;
end $$;

create trigger t_preco after update of preco on produtos
for each row execute function guarda_preco();
¦¦¦

- In a ¦row-level¦ trigger, ¦OLD¦ is the row before and ¦NEW¦ after.
- ¦BEFORE¦ can change or refuse (¦raise exception¦); ¦AFTER¦ reacts.
- **Procedures** (¦CREATE PROCEDURE¦, called with ¦CALL¦) can control transactions; **functions** return a value and go inside queries.
- Logic in the database runs near the data and holds for every application, but is harder to version and test: use judgment.
- Oracle uses PL/SQL; SQL Server, T-SQL; MySQL, its own procedures.`,
  ], 10),
  sq("sql-15-func", "ddl", ["Função total_pedido", "The total_pedido function"], 35, {
    db: "loja",
    brief: ["Crie a função ¦total_pedido(p integer)¦ que devolve (numeric) a soma de ¦quantidade * preco_unit¦ dos itens do pedido ¦p¦, ou **0** se ele não tem itens.", "Create the function ¦total_pedido(p integer)¦ returning (numeric) the sum of ¦quantidade * preco_unit¦ for order ¦p¦'s items, or **0** if it has none."],
    hint: ["¦create function total_pedido(p integer) returns numeric language sql as $$ select coalesce(sum(…), 0) from itens where pedido_id = p $$;¦", "¦create function total_pedido(p integer) returns numeric language sql as $$ select coalesce(sum(…), 0) from itens where pedido_id = p $$;¦"],
    starter: ["-- create function total_pedido ...\n", "-- create function total_pedido ...\n"],
    solution: "create function total_pedido(p integer) returns numeric language sql as $$ select coalesce(sum(quantidade * preco_unit), 0) from itens where pedido_id = p $$;",
    state: ["select id, total_pedido(id) from pedidos order by id", "select total_pedido(-1)"],
  }),
  sq("sql-15-trigger", "ddl", ["Auditoria de preços com gatilho", "Price audit with a trigger"], 45, {
    db: "loja",
    brief: ["Crie a tabela ¦log_preco(produto_id integer, antigo numeric, novo numeric)¦ e um **gatilho** em ¦produtos¦ que, depois de cada ¦UPDATE¦ que **mude o preço**, grave uma linha em ¦log_preco¦ com o id, o preço antigo e o novo.", "Create the table ¦log_preco(produto_id integer, antigo numeric, novo numeric)¦ and a **trigger** on ¦produtos¦ that, after each ¦UPDATE¦ that **changes the price**, writes a row to ¦log_preco¦ with the id, the old price and the new one."],
    hint: ["Uma função ¦returns trigger¦ com ¦insert … values (old.id, old.preco, new.preco); return new;¦ e ¦create trigger … after update of preco on produtos for each row execute function …¦.", "A function ¦returns trigger¦ with ¦insert … values (old.id, old.preco, new.preco); return new;¦ and ¦create trigger … after update of preco on produtos for each row execute function …¦."],
    starter: ["-- create table log_preco ...\n-- create function ... returns trigger ...\n-- create trigger ...\n", "-- create table log_preco ...\n-- create function ... returns trigger ...\n-- create trigger ...\n"],
    solution: "create table log_preco (produto_id integer, antigo numeric, novo numeric); create function guarda_preco() returns trigger language plpgsql as $$ begin insert into log_preco values (old.id, old.preco, new.preco); return new; end $$; create trigger t_preco after update of preco on produtos for each row execute function guarda_preco();",
    probes: [
      { sql: "update produtos set preco = preco + 1 where id = 1; select 1 / (select count(*) from log_preco)", ok: true, label: ["mudar um preço grava no log", "changing a price writes to the log"] },
      { sql: "update produtos set preco = preco + 1 where id <= 3; select 1 / ((select count(*) from log_preco) - 2)", ok: true, label: ["três preços mudados gravam três linhas", "three prices changed write three rows"] },
      { sql: "update produtos set estoque = estoque + 1 where id = 1; select 1 / ((select count(*) from log_preco) + 1)", ok: true, label: ["mudar só o estoque não grava", "changing only the stock does not write"] },
    ],
    state: ["select count(*) from log_preco"],
  }),
  quiz("sql-15-quiz", ["Quiz: gatilhos e funções", "Quiz: triggers and functions"], [
    choice(["Num gatilho de UPDATE, NEW e OLD representam…", "In an UPDATE trigger, NEW and OLD stand for…"], [["a tabela nova e a antiga", "the new and old table"], ["a linha depois e antes da alteração", "the row after and before the change"], ["o usuário novo e o antigo", "the new and old user"], ["a transação atual e a anterior", "the current and previous transaction"]], 1, ["OLD é a linha antes; NEW, depois.", "OLD is the row before; NEW, after."]),
  ], 20),
]);

export const bd16 = mod("sql-16", ["16. Além do básico", "16. Beyond the basics"], [
  lesson("sql-16-alem", ["JSONB, arrays, ROLLUP e agregações de texto", "JSONB, arrays, ROLLUP and text aggregates"], [
    `Alguns recursos poderosos do PostgreSQL (e de outros bancos modernos):

- **JSONB**: documentos dentro de uma coluna. ¦dados->>'cidade'¦ extrai texto; ¦dados @> '{"vip": true}'¦ testa conteúdo; dá para indexar (GIN). Bom para atributos variáveis, mas não substitui modelar com colunas.
- **Arrays**: ¦text[]¦, ¦ANY(arr)¦, ¦unnest(arr)¦ (uma linha por elemento), ¦array_agg(col)¦ (junta valores numa lista).
- ¦string_agg(col, ', ' ORDER BY col)¦: junta textos de um grupo numa linha.
- **Totais com ¦ROLLUP¦**: ¦group by rollup(a, b)¦ gera os subtotais e o total geral numa consulta. ¦GROUPING SETS¦ e ¦CUBE¦ combinam outros agrupamentos. A linha de total tem NULL nas colunas "recolhidas" (¦grouping(col)¦ diferencia de um NULL de verdade).
- **Busca textual**: ¦to_tsvector¦ e ¦to_tsquery¦ (por palavras, com radicais) e a extensão ¦pg_trgm¦ (parecido com).
- **Filtro por agregação**: ¦count(*) filter (where status = 'pago')¦.

Isso não cabe no SQL padrão mais básico, e muda de banco para banco: veja o quadro de dialetos mais à frente.`,
    `Some powerful PostgreSQL features (and of other modern databases):

- **JSONB**: documents inside a column. ¦dados->>'cidade'¦ extracts text; ¦dados @> '{"vip": true}'¦ tests containment; can be indexed (GIN). Good for variable attributes, but does not replace modeling with columns.
- **Arrays**: ¦text[]¦, ¦ANY(arr)¦, ¦unnest(arr)¦ (one row per element), ¦array_agg(col)¦ (collects values in a list).
- ¦string_agg(col, ', ' ORDER BY col)¦: joins a group's texts into one line.
- **Totals with ¦ROLLUP¦**: ¦group by rollup(a, b)¦ yields subtotals and the grand total in one query. ¦GROUPING SETS¦ and ¦CUBE¦ combine other groupings. The total row has NULL in the "rolled up" columns (¦grouping(col)¦ tells it from a real NULL).
- **Text search**: ¦to_tsvector¦ and ¦to_tsquery¦ (by words, with stems) and the ¦pg_trgm¦ extension (similar to).
- **Aggregate filter**: ¦count(*) filter (where status = 'pago')¦.

This goes beyond the most basic standard SQL and varies between databases: see the dialects table further on.`,
  ], 10),
  sq("sql-16-agg", "query", ["Produtos de cada categoria numa linha", "Each category's products on one line"], 30, {
    db: "loja",
    brief: ["Mostre, para cada categoria, o ¦categoria¦ (nome) e os ¦produtos¦ numa **única linha de texto**, separados por ', ' e em ordem alfabética. Ordene por categoria.", "For each category show the ¦categoria¦ (name) and its ¦produtos¦ in a **single text line**, separated by ', ' and alphabetically ordered. Order by category."],
    hint: ["¦string_agg(p.nome, ', ' order by p.nome)¦ com ¦group by c.nome¦.", "¦string_agg(p.nome, ', ' order by p.nome)¦ with ¦group by c.nome¦."],
    starter: ["select c.nome as categoria\nfrom categorias c join produtos p on p.categoria_id = c.id\n", "select c.nome as categoria\nfrom categorias c join produtos p on p.categoria_id = c.id\n"],
    solution: "select c.nome as categoria, string_agg(p.nome, ', ' order by p.nome) as produtos from categorias c join produtos p on p.categoria_id = c.id group by c.nome order by c.nome;",
    ordered: true,
  }),
  sq("sql-16-rollup", "query", ["Subtotais e total geral", "Subtotals and grand total"], 35, {
    db: "loja",
    brief: ["Mostre ¦categoria_id¦ e ¦itens¦ (quantos produtos) e ¦estoque¦ (soma do estoque) por categoria **e uma última linha com o total geral** (categoria NULL). Use ¦ROLLUP¦. Ordene por ¦categoria_id¦ com o NULL no fim.", "Show ¦categoria_id¦, ¦itens¦ (how many products) and ¦estoque¦ (stock sum) per category **plus a last row with the grand total** (NULL category). Use ¦ROLLUP¦. Order by ¦categoria_id¦ with NULL last."],
    hint: ["¦group by rollup(categoria_id)¦ e ¦order by categoria_id nulls last¦.", "¦group by rollup(categoria_id)¦ and ¦order by categoria_id nulls last¦."],
    starter: ["select categoria_id, count(*) as itens, sum(estoque) as estoque\nfrom produtos\n", "select categoria_id, count(*) as itens, sum(estoque) as estoque\nfrom produtos\n"],
    solution: "select categoria_id, count(*) as itens, sum(estoque) as estoque from produtos group by rollup(categoria_id) order by categoria_id nulls last;",
    ordered: true,
    rules: [{ re: "rollup", want: true, label: ["Use ROLLUP.", "Use ROLLUP."] }],
  }),
]);
