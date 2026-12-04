import { choice, lesson, mod, num, order, quiz, sq } from "./h";

export const bd1 = mod("sql-1", ["1. Dados, SGBD e o modelo relacional", "1. Data, DBMS and the relational model"], [
  lesson("sql-1-modelo", ["O que é um banco de dados relacional", "What a relational database is"], [
    `Um **SGBD** (sistema gerenciador de banco de dados) guarda os dados, controla quem os acessa e garante que continuem corretos. No modelo **relacional**, tudo é **tabela**:

- **linha** (tupla): um fato, por exemplo um cliente;
- **coluna** (atributo): uma propriedade com um **tipo** (¦integer¦, ¦text¦, ¦date¦…);
- **chave primária** (PK): identifica cada linha de forma única;
- **chave estrangeira** (FK): uma coluna que aponta para a PK de outra tabela e liga os fatos;
- **NULL**: "valor desconhecido ou ausente". Não é zero nem texto vazio.

**SQL** (Structured Query Language) é a linguagem para falar com o banco. Ela é **declarativa**: você diz *o que* quer, e o banco decide *como* buscar.

Este modo roda um **PostgreSQL de verdade** dentro do app. Escolha o banco ¦loja¦ na barra, olhe o painel de esquema (🔑 = PK, 🔗 = FK) e execute com **F5** (ou **Ctrl+Enter** para só a instrução do cursor).

¦¦¦sql
select * from produtos;
¦¦¦

Os comandos se dividem em famílias: **DQL** (consultar: ¦SELECT¦), **DML** (alterar dados: ¦INSERT¦, ¦UPDATE¦, ¦DELETE¦), **DDL** (definir o esquema: ¦CREATE¦, ¦ALTER¦, ¦DROP¦), **DCL** (permissões: ¦GRANT¦, ¦REVOKE¦) e **TCL** (transações: ¦BEGIN¦, ¦COMMIT¦, ¦ROLLBACK¦).`,
    `A **DBMS** (database management system) stores data, controls who accesses it and keeps it correct. In the **relational** model everything is a **table**:

- **row** (tuple): one fact, for example a customer;
- **column** (attribute): a property with a **type** (¦integer¦, ¦text¦, ¦date¦…);
- **primary key** (PK): identifies each row uniquely;
- **foreign key** (FK): a column pointing to another table's PK, linking facts;
- **NULL**: "unknown or missing value". It is neither zero nor an empty string.

**SQL** (Structured Query Language) is the language to talk to the database. It is **declarative**: you say *what* you want and the database decides *how* to fetch it.

This mode runs a **real PostgreSQL** inside the app. Pick the ¦loja¦ database in the bar, look at the schema panel (🔑 = PK, 🔗 = FK) and run with **F5** (or **Ctrl+Enter** for just the statement at the cursor).

¦¦¦sql
select * from produtos;
¦¦¦

Commands fall in families: **DQL** (query: ¦SELECT¦), **DML** (change data: ¦INSERT¦, ¦UPDATE¦, ¦DELETE¦), **DDL** (define the schema: ¦CREATE¦, ¦ALTER¦, ¦DROP¦), **DCL** (permissions: ¦GRANT¦, ¦REVOKE¦) and **TCL** (transactions: ¦BEGIN¦, ¦COMMIT¦, ¦ROLLBACK¦).`,
  ], 10),
  sq("sql-1-primeira", "query", ["Sua primeira consulta", "Your first query"], 15, {
    db: "loja",
    brief: ["Mostre **todas as colunas** de **todos os produtos**.", "Show **all columns** of **all products**."],
    hint: ["¦SELECT *¦ pede todas as colunas; ¦FROM¦ diz a tabela.", "¦SELECT *¦ asks for every column; ¦FROM¦ names the table."],
    starter: ["-- escreva sua consulta aqui\n", "-- write your query here\n"],
    solution: "select * from produtos;",
  }),
  quiz("sql-1-quiz", ["Quiz: modelo relacional", "Quiz: relational model"], [
    choice(["O que uma chave estrangeira garante?", "What does a foreign key guarantee?"], [["Que a coluna é única", "That the column is unique"], ["Que o valor existe na tabela referenciada", "That the value exists in the referenced table"], ["Que a coluna nunca é NULL", "That the column is never NULL"], ["Que a tabela tem índice", "That the table has an index"]], 1, ["A FK mantém a **integridade referencial**: não se aponta para uma linha que não existe.", "The FK keeps **referential integrity**: you cannot point at a row that does not exist."]),
    choice(["Qual comando é DDL?", "Which command is DDL?"], ["SELECT", "UPDATE", "CREATE TABLE", "GRANT"], 2, ["DDL define a estrutura: CREATE, ALTER, DROP.", "DDL defines structure: CREATE, ALTER, DROP."]),
    choice(["NULL significa…", "NULL means…"], [["zero", "zero"], ["texto vazio", "empty string"], ["valor ausente ou desconhecido", "missing or unknown value"], ["falso", "false"]], 2, ["NULL não é valor: é a ausência dele.", "NULL is not a value: it is the absence of one."]),
  ], 30),
]);

export const bd2 = mod("sql-2", ["2. SELECT básico", "2. Basic SELECT"], [
  lesson("sql-2-select", ["Projeção, apelidos e ordenação", "Projection, aliases and sorting"], [
    `¦SELECT¦ escolhe **colunas** (a *projeção*). Tudo que vem depois descreve as linhas.

¦¦¦sql
select nome, preco, preco * 1.1 as com_reajuste
from produtos
order by preco desc
limit 3;
¦¦¦

- ¦AS¦ dá um **apelido** à coluna calculada.
- ¦DISTINCT¦ tira linhas repetidas: ¦select distinct cidade from clientes¦.
- ¦ORDER BY¦ ordena (¦ASC¦ padrão, ¦DESC¦); vários critérios se separam por vírgula.
- ¦LIMIT n¦ pega as primeiras *n* linhas e ¦OFFSET k¦ pula *k* (paginação). Sem ¦ORDER BY¦ a ordem **não é garantida**.
- Texto vai entre aspas simples: ¦'Recife'¦. Aspas duplas são para nomes de colunas e tabelas.
- Em outros bancos: ¦TOP 3¦ (SQL Server), ¦FETCH FIRST 3 ROWS ONLY¦ (Oracle e padrão SQL).`,
    `¦SELECT¦ picks **columns** (the *projection*). Everything after it describes the rows.

¦¦¦sql
select nome, preco, preco * 1.1 as com_reajuste
from produtos
order by preco desc
limit 3;
¦¦¦

- ¦AS¦ gives the calculated column an **alias**.
- ¦DISTINCT¦ removes repeated rows: ¦select distinct cidade from clientes¦.
- ¦ORDER BY¦ sorts (¦ASC¦ default, ¦DESC¦); several keys are comma-separated.
- ¦LIMIT n¦ takes the first *n* rows and ¦OFFSET k¦ skips *k* (paging). Without ¦ORDER BY¦ the order is **not guaranteed**.
- Text goes in single quotes: ¦'Recife'¦. Double quotes are for column and table names.
- Elsewhere: ¦TOP 3¦ (SQL Server), ¦FETCH FIRST 3 ROWS ONLY¦ (Oracle and standard SQL).`,
  ], 10),
  sq("sql-2-alias", "query", ["Preço com desconto", "Discounted price"], 15, {
    db: "loja",
    brief: ["Liste o ¦nome¦ de cada produto e o preço com **10% de desconto** na coluna ¦promo¦, do mais caro (preço original) para o mais barato.", "List each product's ¦nome¦ and its price with **10% off** in a column named ¦promo¦, from the most expensive (original price) to the cheapest."],
    hint: ["¦preco * 0.9 as promo¦ e ¦order by preco desc¦.", "¦preco * 0.9 as promo¦ and ¦order by preco desc¦."],
    starter: ["-- colunas: nome, promo\nselect \nfrom produtos\n", "-- columns: nome, promo\nselect \nfrom produtos\n"],
    solution: "select nome, preco * 0.9 as promo from produtos order by preco desc, nome;",
    ordered: true,
  }),
  sq("sql-2-top", "query", ["As cidades dos clientes", "Customers' cities"], 15, {
    db: "loja",
    brief: ["Liste as cidades **distintas** onde há clientes (sem repetir e sem o valor NULL), em ordem alfabética, só as **3 primeiras**.", "List the **distinct** cities where there are customers (no repeats and no NULL), in alphabetical order, only the **first 3**."],
    hint: ["¦select distinct cidade … where cidade is not null order by cidade limit 3¦.", "¦select distinct cidade … where cidade is not null order by cidade limit 3¦."],
    starter: ["-- escreva aqui\n", "-- write here\n"],
    solution: "select distinct cidade from clientes where cidade is not null order by cidade limit 3;",
    ordered: true,
  }),
]);

export const bd3 = mod("sql-3", ["3. Filtros e a lógica de três valores", "3. Filters and three-valued logic"], [
  lesson("sql-3-where", ["WHERE, operadores e NULL", "WHERE, operators and NULL"], [
    `¦WHERE¦ filtra **linhas** antes de qualquer agrupamento.

- Comparações: ¦= <> < <= > >=¦ (diferente é ¦<>¦ ou ¦!=¦).
- Lógica: ¦AND¦, ¦OR¦, ¦NOT¦. Use parênteses: ¦AND¦ vem antes de ¦OR¦.
- Faixa e lista: ¦BETWEEN 10 AND 20¦ (inclui as pontas) e ¦IN ('novo','pago')¦.
- Texto: ¦LIKE 'A%'¦ (começa com A), ¦'%a'¦ (termina), ¦'_a%'¦ (segunda letra a). ¦ILIKE¦ ignora maiúsculas (PostgreSQL).
- **NULL**: ¦= NULL¦ **nunca** é verdadeiro. Use ¦IS NULL¦ e ¦IS NOT NULL¦.

O SQL tem **lógica de três valores**: verdadeiro, falso e *desconhecido*. ¦NULL = NULL¦ é desconhecido, e o ¦WHERE¦ só deixa passar o verdadeiro. Por isso ¦where email <> 'x'¦ **também descarta** quem tem e-mail NULL.

¦¦¦sql
select nome from clientes where email is null;
select * from produtos where preco between 20 and 100 and estoque > 0;
¦¦¦`,
    `¦WHERE¦ filters **rows** before any grouping.

- Comparisons: ¦= <> < <= > >=¦ (not-equal is ¦<>¦ or ¦!=¦).
- Logic: ¦AND¦, ¦OR¦, ¦NOT¦. Use parentheses: ¦AND¦ binds tighter than ¦OR¦.
- Range and list: ¦BETWEEN 10 AND 20¦ (inclusive) and ¦IN ('novo','pago')¦.
- Text: ¦LIKE 'A%'¦ (starts with A), ¦'%a'¦ (ends), ¦'_a%'¦ (second letter a). ¦ILIKE¦ ignores case (PostgreSQL).
- **NULL**: ¦= NULL¦ is **never** true. Use ¦IS NULL¦ and ¦IS NOT NULL¦.

SQL has **three-valued logic**: true, false and *unknown*. ¦NULL = NULL¦ is unknown, and ¦WHERE¦ only lets true through. That is why ¦where email <> 'x'¦ **also drops** rows whose email is NULL.

¦¦¦sql
select nome from clientes where email is null;
select * from produtos where preco between 20 and 100 and estoque > 0;
¦¦¦`,
  ], 10),
  sq("sql-3-nulos", "query", ["Clientes sem e-mail", "Customers without email"], 15, {
    db: "loja",
    brief: ["Liste o ¦nome¦ dos clientes que **não têm e-mail** cadastrado, em ordem alfabética.", "List the ¦nome¦ of customers who have **no email** on record, in alphabetical order."],
    hint: ["¦where email is null¦ (e não ¦= null¦).", "¦where email is null¦ (not ¦= null¦)."],
    starter: ["select nome\nfrom clientes\n-- filtre aqui\n", "select nome\nfrom clientes\n-- filter here\n"],
    solution: "select nome from clientes where email is null order by nome;",
    ordered: true,
  }),
  sq("sql-3-faixa", "query", ["Produtos em faixa de preço", "Products in a price range"], 15, {
    db: "loja",
    brief: ["Liste ¦nome¦ e ¦preco¦ dos produtos com preço **entre 20 e 100** (inclusive) **e** estoque maior que zero, do mais barato ao mais caro.", "List ¦nome¦ and ¦preco¦ of products priced **between 20 and 100** (inclusive) **and** with stock above zero, cheapest first."],
    hint: ["¦between 20 and 100 and estoque > 0¦.", "¦between 20 and 100 and estoque > 0¦."],
    starter: ["select nome, preco\nfrom produtos\n", "select nome, preco\nfrom produtos\n"],
    solution: "select nome, preco from produtos where preco between 20 and 100 and estoque > 0 order by preco, nome;",
    ordered: true,
  }),
  sq("sql-3-like", "query", ["Busca por padrão", "Pattern search"], 15, {
    db: "loja",
    brief: ["Liste os ¦nome¦s dos clientes cujo **nome começa com A ou com C** (sem diferenciar maiúsculas), em ordem alfabética.", "List customers' ¦nome¦ that **starts with A or C** (case-insensitive), in alphabetical order."],
    hint: ["¦ilike 'a%' or nome ilike 'c%'¦, ou ¦~* '^[ac]'¦.", "¦ilike 'a%' or nome ilike 'c%'¦, or ¦~* '^[ac]'¦."],
    starter: ["select nome from clientes\n", "select nome from clientes\n"],
    solution: "select nome from clientes where nome ilike 'a%' or nome ilike 'c%' order by nome;",
    ordered: true,
  }),
]);

export const bd4 = mod("sql-4", ["4. Funções, CASE e datas", "4. Functions, CASE and dates"], [
  lesson("sql-4-funcoes", ["Funções de texto, número e data", "Text, number and date functions"], [
    `O SQL traz muitas funções prontas (os nomes mudam entre bancos; aqui, PostgreSQL):

- **Texto**: ¦upper(x)¦, ¦lower(x)¦, ¦length(x)¦, ¦substr(x, 1, 3)¦, ¦x || y¦ (concatenar), ¦trim(x)¦, ¦replace(x, 'a', 'b')¦.
- **Número**: ¦round(x, 2)¦, ¦ceil¦, ¦floor¦, ¦abs¦, ¦mod(a, b)¦. Divisão de inteiros é inteira: ¦7/2 = 3¦; use ¦7/2.0¦.
- **Data**: ¦current_date¦, ¦extract(month from data)¦, ¦date_trunc('month', data)¦, soma com intervalos (¦data + interval '7 days'¦), e a diferença de datas dá dias.
- **Condicional**: ¦CASE WHEN … THEN … ELSE … END¦.
- **NULL**: ¦COALESCE(a, b)¦ devolve o primeiro não nulo; ¦NULLIF(a, b)¦ vira NULL se forem iguais (ótimo contra divisão por zero).
- **Conversão**: ¦CAST(x AS integer)¦ ou ¦x::integer¦.

¦¦¦sql
select nome, preco,
  case when preco > 100 then 'caro' when preco > 30 then 'médio' else 'barato' end as faixa
from produtos;
¦¦¦`,
    `SQL ships many ready-made functions (names vary between databases; here, PostgreSQL):

- **Text**: ¦upper(x)¦, ¦lower(x)¦, ¦length(x)¦, ¦substr(x, 1, 3)¦, ¦x || y¦ (concatenate), ¦trim(x)¦, ¦replace(x, 'a', 'b')¦.
- **Number**: ¦round(x, 2)¦, ¦ceil¦, ¦floor¦, ¦abs¦, ¦mod(a, b)¦. Integer division is integer: ¦7/2 = 3¦; use ¦7/2.0¦.
- **Date**: ¦current_date¦, ¦extract(month from data)¦, ¦date_trunc('month', data)¦, adding intervals (¦data + interval '7 days'¦), and subtracting dates gives days.
- **Conditional**: ¦CASE WHEN … THEN … ELSE … END¦.
- **NULL**: ¦COALESCE(a, b)¦ returns the first non-null; ¦NULLIF(a, b)¦ becomes NULL when equal (great against division by zero).
- **Conversion**: ¦CAST(x AS integer)¦ or ¦x::integer¦.

¦¦¦sql
select nome, preco,
  case when preco > 100 then 'caro' when preco > 30 then 'médio' else 'barato' end as faixa
from produtos;
¦¦¦`,
  ], 10),
  sq("sql-4-case", "query", ["Faixa de preço", "Price band"], 20, {
    db: "loja",
    brief: ["Para cada produto mostre ¦nome¦ e ¦faixa¦: **'caro'** se o preço passa de 100, **'médio'** se passa de 30 (até 100) e **'barato'** nos demais. Ordene por ¦nome¦.", "For each product show ¦nome¦ and ¦faixa¦: **'caro'** if the price is over 100, **'médio'** if over 30 (up to 100) and **'barato'** otherwise. Order by ¦nome¦."],
    hint: ["¦case when preco > 100 then 'caro' when preco > 30 then 'médio' else 'barato' end as faixa¦.", "¦case when preco > 100 then 'caro' when preco > 30 then 'médio' else 'barato' end as faixa¦."],
    starter: ["select nome,\n  -- case when ... end as faixa\nfrom produtos\norder by nome;\n", "select nome,\n  -- case when ... end as faixa\nfrom produtos\norder by nome;\n"],
    solution: "select nome, case when preco > 100 then 'caro' when preco > 30 then 'médio' else 'barato' end as faixa from produtos order by nome;",
    ordered: true,
    names: true,
  }),
  sq("sql-4-datas", "query", ["Pedidos por mês", "Orders per month"], 20, {
    db: "loja",
    brief: ["Mostre quantos pedidos foram feitos em cada **mês** (use ¦date_trunc('month', data)¦ como ¦mes¦) e a quantidade em ¦qtd¦, em ordem cronológica.", "Show how many orders were placed in each **month** (use ¦date_trunc('month', data)¦ as ¦mes¦) and the count as ¦qtd¦, in chronological order."],
    hint: ["Agrupe pela expressão: ¦group by date_trunc('month', data)¦.", "Group by the expression: ¦group by date_trunc('month', data)¦."],
    starter: ["select date_trunc('month', data) as mes, count(*) as qtd\nfrom pedidos\n-- group by ... order by ...\n", "select date_trunc('month', data) as mes, count(*) as qtd\nfrom pedidos\n-- group by ... order by ...\n"],
    solution: "select date_trunc('month', data) as mes, count(*) as qtd from pedidos group by 1 order by 1;",
    ordered: true,
  }),
  sq("sql-4-coalesce", "query", ["Contato de reserva", "Fallback contact"], 15, {
    db: "loja",
    brief: ["Liste ¦nome¦ e ¦contato¦ dos clientes, onde ¦contato¦ é o e-mail ou, se não houver, o texto **'sem contato'**. Ordene por ¦nome¦.", "List customers' ¦nome¦ and ¦contato¦, where ¦contato¦ is the email or, if missing, the text **'sem contato'**. Order by ¦nome¦."],
    hint: ["¦coalesce(email, 'sem contato')¦.", "¦coalesce(email, 'sem contato')¦."],
    starter: ["select nome from clientes order by nome;\n", "select nome from clientes order by nome;\n"],
    solution: "select nome, coalesce(email, 'sem contato') as contato from clientes order by nome;",
    ordered: true,
  }),
]);

export const bd5 = mod("sql-5", ["5. Agregação e agrupamento", "5. Aggregation and grouping"], [
  lesson("sql-5-agrega", ["COUNT, SUM, GROUP BY e HAVING", "COUNT, SUM, GROUP BY and HAVING"], [
    `**Agregações** resumem várias linhas em uma: ¦COUNT¦, ¦SUM¦, ¦AVG¦, ¦MIN¦, ¦MAX¦.

¦¦¦sql
select status, count(*) as pedidos
from pedidos
group by status
order by pedidos desc;
¦¦¦

- ¦COUNT(*)¦ conta linhas; ¦COUNT(col)¦ conta as **não nulas**; ¦COUNT(DISTINCT col)¦ conta valores diferentes.
- As agregações **ignoram NULL** (menos ¦COUNT(*)¦).
- ¦GROUP BY¦ forma grupos: cada grupo vira **uma** linha.
- Regra de ouro: toda coluna do ¦SELECT¦ que não está numa agregação **tem de estar no ¦GROUP BY¦** (é o erro "must appear in the GROUP BY clause").
- ¦WHERE¦ filtra **linhas antes** de agrupar; ¦HAVING¦ filtra **grupos depois**: ¦having count(*) > 3¦.

Ordem lógica de execução: ¦FROM¦ → ¦WHERE¦ → ¦GROUP BY¦ → ¦HAVING¦ → ¦SELECT¦ → ¦ORDER BY¦ → ¦LIMIT¦. Por isso o apelido do ¦SELECT¦ não vale no ¦WHERE¦.`,
    `**Aggregates** summarize many rows into one: ¦COUNT¦, ¦SUM¦, ¦AVG¦, ¦MIN¦, ¦MAX¦.

¦¦¦sql
select status, count(*) as pedidos
from pedidos
group by status
order by pedidos desc;
¦¦¦

- ¦COUNT(*)¦ counts rows; ¦COUNT(col)¦ counts the **non-null** ones; ¦COUNT(DISTINCT col)¦ counts different values.
- Aggregates **ignore NULL** (except ¦COUNT(*)¦).
- ¦GROUP BY¦ forms groups: each group becomes **one** row.
- Golden rule: every ¦SELECT¦ column not inside an aggregate **must be in ¦GROUP BY¦** (the "must appear in the GROUP BY clause" error).
- ¦WHERE¦ filters **rows before** grouping; ¦HAVING¦ filters **groups after**: ¦having count(*) > 3¦.

Logical order of execution: ¦FROM¦ → ¦WHERE¦ → ¦GROUP BY¦ → ¦HAVING¦ → ¦SELECT¦ → ¦ORDER BY¦ → ¦LIMIT¦. That is why a ¦SELECT¦ alias does not work in ¦WHERE¦.`,
  ], 10),
  sq("sql-5-status", "query", ["Pedidos por situação", "Orders by status"], 15, {
    db: "loja",
    brief: ["Para cada ¦status¦ de pedido, mostre o ¦status¦ e quantos pedidos há (¦qtd¦). Ordene pela quantidade (maior primeiro) e depois pelo status.", "For each order ¦status¦ show the ¦status¦ and how many orders there are (¦qtd¦). Sort by count (highest first), then by status."],
    hint: ["¦group by status¦ com ¦count(*)¦.", "¦group by status¦ with ¦count(*)¦."],
    starter: ["select status, count(*) as qtd\nfrom pedidos\n", "select status, count(*) as qtd\nfrom pedidos\n"],
    solution: "select status, count(*) as qtd from pedidos group by status order by qtd desc, status;",
    ordered: true,
  }),
  sq("sql-5-having", "query", ["Clientes que compram bastante", "Frequent buyers"], 20, {
    db: "loja",
    brief: ["Liste o ¦cliente_id¦ e a quantidade de pedidos (¦qtd¦) dos clientes com **3 ou mais pedidos não cancelados**. Ordene por ¦cliente_id¦.", "List ¦cliente_id¦ and the order count (¦qtd¦) of customers with **3 or more non-cancelled orders**. Order by ¦cliente_id¦."],
    hint: ["Filtre o status no ¦WHERE¦ (linhas) e a contagem no ¦HAVING¦ (grupos).", "Filter status in ¦WHERE¦ (rows) and the count in ¦HAVING¦ (groups)."],
    starter: ["select cliente_id, count(*) as qtd\nfrom pedidos\n-- where ...\ngroup by cliente_id\n-- having ...\norder by cliente_id;\n", "select cliente_id, count(*) as qtd\nfrom pedidos\n-- where ...\ngroup by cliente_id\n-- having ...\norder by cliente_id;\n"],
    solution: "select cliente_id, count(*) as qtd from pedidos where status <> 'cancelado' group by cliente_id having count(*) >= 3 order by cliente_id;",
    ordered: true,
  }),
  sq("sql-5-media", "query", ["Preço médio por categoria", "Average price per category"], 20, {
    db: "loja",
    brief: ["Mostre, para cada ¦categoria_id¦ de produtos, o preço **médio** arredondado a 2 casas (¦media¦), o **menor** (¦minimo¦) e o **maior** (¦maximo¦). Ordene por ¦categoria_id¦.", "For each product ¦categoria_id¦ show the **average** price rounded to 2 places (¦media¦), the **lowest** (¦minimo¦) and the **highest** (¦maximo¦). Order by ¦categoria_id¦."],
    hint: ["¦round(avg(preco), 2)¦, ¦min(preco)¦, ¦max(preco)¦.", "¦round(avg(preco), 2)¦, ¦min(preco)¦, ¦max(preco)¦."],
    starter: ["select categoria_id\nfrom produtos\n", "select categoria_id\nfrom produtos\n"],
    solution: "select categoria_id, round(avg(preco), 2) as media, min(preco) as minimo, max(preco) as maximo from produtos group by categoria_id order by categoria_id;",
    ordered: true,
  }),
  quiz("sql-5-quiz", ["Quiz: agregação", "Quiz: aggregation"], [
    choice(["Qual a diferença entre WHERE e HAVING?", "What is the difference between WHERE and HAVING?"], [["WHERE filtra grupos; HAVING filtra linhas", "WHERE filters groups; HAVING filters rows"], ["WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois", "WHERE filters rows before grouping; HAVING filters groups after"], ["Não há diferença", "There is no difference"], ["HAVING só funciona sem GROUP BY", "HAVING only works without GROUP BY"]], 1, ["WHERE age sobre linhas; HAVING sobre o resultado das agregações.", "WHERE acts on rows; HAVING acts on aggregate results."]),
    choice(["A tabela tem 10 linhas e 3 têm email NULL. COUNT(email) devolve…", "The table has 10 rows and 3 have NULL email. COUNT(email) returns…"], ["10", "7", "3", "0"], 1, ["COUNT(coluna) ignora NULL; COUNT(*) devolveria 10.", "COUNT(column) ignores NULL; COUNT(*) would return 10."]),
    num(["Uma tabela tem as notas 4, 6 e NULL. Quanto vale AVG(nota)?", "A table has the grades 4, 6 and NULL. What is AVG(grade)?"], 5, ["A média ignora o NULL: (4+6)/2 = 5.", "The average ignores NULL: (4+6)/2 = 5."]),
    order(["Ordem lógica de execução:", "Logical execution order:"], ["FROM", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY"], ["O SELECT só roda depois do HAVING; por isso apelidos não valem antes.", "SELECT only runs after HAVING; that is why aliases do not work earlier."]),
  ], 40),
]);

export const bd6 = mod("sql-6", ["6. Junções (JOINs)", "6. Joins"], [
  lesson("sql-6-joins", ["INNER, LEFT, FULL e autojunção", "INNER, LEFT, FULL and self join"], [
    `Os dados ficam em várias tabelas ligadas por chaves; o ¦JOIN¦ as junta numa consulta. A condição vai em ¦ON¦.

¦¦¦sql
select c.nome, p.id as pedido, p.data
from clientes c
join pedidos p on p.cliente_id = c.id;
¦¦¦

- ¦INNER JOIN¦ (ou só ¦JOIN¦): só as linhas que **casam** nos dois lados.
- ¦LEFT JOIN¦: **todas** as da esquerda; sem par, as colunas da direita vêm NULL. É o jeito de achar "quem **não** tem": ¦where p.id is null¦.
- ¦RIGHT JOIN¦ é o espelho; ¦FULL JOIN¦ mantém os dois lados.
- ¦CROSS JOIN¦: todas as combinações (produto cartesiano). Esquecer a condição do ¦ON¦ faz isso sem querer!
- **Apelidos** de tabela (¦c¦, ¦p¦) encurtam e resolvem colunas ambíguas.
- **Autojunção**: a tabela junta com ela mesma, com dois apelidos (funcionário e gerente).
- Junte quantas tabelas precisar, uma ¦JOIN¦ por vez. Cuidado: juntar 1:N multiplica linhas, e isso afeta ¦COUNT¦ e ¦SUM¦.`,
    `Data lives in several tables linked by keys; ¦JOIN¦ combines them in one query. The condition goes in ¦ON¦.

¦¦¦sql
select c.nome, p.id as pedido, p.data
from clientes c
join pedidos p on p.cliente_id = c.id;
¦¦¦

- ¦INNER JOIN¦ (or just ¦JOIN¦): only rows that **match** on both sides.
- ¦LEFT JOIN¦: **all** from the left; without a match, right columns are NULL. It is how you find "who has **no**…": ¦where p.id is null¦.
- ¦RIGHT JOIN¦ is the mirror; ¦FULL JOIN¦ keeps both sides.
- ¦CROSS JOIN¦: every combination (cartesian product). Forgetting the ¦ON¦ condition does this by accident!
- Table **aliases** (¦c¦, ¦p¦) shorten and resolve ambiguous columns.
- **Self join**: the table joins itself with two aliases (employee and manager).
- Join as many tables as needed, one ¦JOIN¦ at a time. Careful: joining 1:N multiplies rows, which affects ¦COUNT¦ and ¦SUM¦.`,
  ], 10),
  sq("sql-6-inner", "query", ["Produto e categoria", "Product and category"], 15, {
    db: "loja",
    brief: ["Liste o ¦produto¦ (nome do produto) e a ¦categoria¦ (nome da categoria) de cada produto, ordenados por categoria e depois por produto.", "List each product's ¦produto¦ (product name) and ¦categoria¦ (category name), ordered by category then product."],
    hint: ["¦join categorias c on c.id = p.categoria_id¦.", "¦join categorias c on c.id = p.categoria_id¦."],
    starter: ["select p.nome as produto, c.nome as categoria\nfrom produtos p\n-- join ...\n", "select p.nome as produto, c.nome as categoria\nfrom produtos p\n-- join ...\n"],
    solution: "select p.nome as produto, c.nome as categoria from produtos p join categorias c on c.id = p.categoria_id order by c.nome, p.nome;",
    ordered: true,
  }),
  sq("sql-6-left", "query", ["Quem nunca comprou", "Who never bought"], 25, {
    db: "loja",
    brief: ["Liste o ¦nome¦ dos clientes que **nunca fizeram um pedido**, em ordem alfabética.", "List the ¦nome¦ of customers who **never placed an order**, in alphabetical order."],
    hint: ["¦left join pedidos p on p.cliente_id = c.id¦ e ¦where p.id is null¦.", "¦left join pedidos p on p.cliente_id = c.id¦ and ¦where p.id is null¦."],
    starter: ["select c.nome\nfrom clientes c\n", "select c.nome\nfrom clientes c\n"],
    solution: "select c.nome from clientes c left join pedidos p on p.cliente_id = c.id where p.id is null order by c.nome;",
    ordered: true,
    rules: [{ re: "\\bjoin\\b", want: true, label: ["Use uma junção (JOIN).", "Use a join (JOIN)."] }],
  }),
  sq("sql-6-left2", "query", ["Pedidos por cliente, inclusive zero", "Orders per customer, including zero"], 25, {
    db: "loja",
    brief: ["Para **todos** os clientes mostre ¦nome¦ e ¦pedidos¦ (quantos pedidos fez, 0 se nenhum). Ordene por ¦pedidos¦ (maior primeiro) e depois ¦nome¦.", "For **all** customers show ¦nome¦ and ¦pedidos¦ (how many orders, 0 if none). Sort by ¦pedidos¦ (highest first) then ¦nome¦."],
    hint: ["¦count(p.id)¦ conta só os pedidos que existem; ¦count(*)¦ contaria 1 para quem não tem.", "¦count(p.id)¦ counts only existing orders; ¦count(*)¦ would count 1 for those with none."],
    starter: ["select c.nome, count(p.id) as pedidos\nfrom clientes c\n-- left join ...\n", "select c.nome, count(p.id) as pedidos\nfrom clientes c\n-- left join ...\n"],
    solution: "select c.nome, count(p.id) as pedidos from clientes c left join pedidos p on p.cliente_id = c.id group by c.id, c.nome order by pedidos desc, c.nome;",
    ordered: true,
  }),
  sq("sql-6-self", "query", ["Funcionário e gerente", "Employee and manager"], 25, {
    db: "loja",
    brief: ["Liste cada funcionário (¦funcionario¦) com o nome do seu gerente (¦gerente¦). Quem não tem gerente aparece com ¦gerente¦ NULL. Ordene por ¦funcionario¦.", "List each employee (¦funcionario¦) with their manager's name (¦gerente¦). Those without a manager show NULL in ¦gerente¦. Order by ¦funcionario¦."],
    hint: ["Autojunção: ¦funcionarios f left join funcionarios g on g.id = f.gerente_id¦.", "Self join: ¦funcionarios f left join funcionarios g on g.id = f.gerente_id¦."],
    starter: ["select f.nome as funcionario, g.nome as gerente\nfrom funcionarios f\n", "select f.nome as funcionario, g.nome as gerente\nfrom funcionarios f\n"],
    solution: "select f.nome as funcionario, g.nome as gerente from funcionarios f left join funcionarios g on g.id = f.gerente_id order by f.nome;",
    ordered: true,
  }),
  sq("sql-6-tres", "query", ["Total gasto por cliente", "Total spent per customer"], 30, {
    db: "loja",
    brief: ["Mostre ¦nome¦ e ¦total¦ (soma de ¦quantidade * preco_unit¦) de cada cliente que comprou, **ignorando pedidos cancelados**. Arredonde o total a 2 casas. Ordene por total (maior primeiro), depois nome.", "Show ¦nome¦ and ¦total¦ (sum of ¦quantidade * preco_unit¦) for every customer who bought, **ignoring cancelled orders**. Round the total to 2 places. Order by total (highest first), then name."],
    hint: ["Junte clientes → pedidos → itens, filtre ¦p.status <> 'cancelado'¦ e agrupe por cliente.", "Join customers → orders → items, filter ¦p.status <> 'cancelado'¦ and group by customer."],
    starter: ["select c.nome, round(sum(i.quantidade * i.preco_unit), 2) as total\nfrom clientes c\n-- joins ...\n", "select c.nome, round(sum(i.quantidade * i.preco_unit), 2) as total\nfrom clientes c\n-- joins ...\n"],
    solution: "select c.nome, round(sum(i.quantidade * i.preco_unit), 2) as total from clientes c join pedidos p on p.cliente_id = c.id join itens i on i.pedido_id = p.id where p.status <> 'cancelado' group by c.id, c.nome order by total desc, c.nome;",
    ordered: true,
  }),
]);
