import { choice, mod, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 5: backend ───────── */
export const arq5 = mod("bk-arq-c5", ["5. Backend: onde as regras moram", "5. Backend: where the rules live"], [
  page(
    "bk-arq-5-camadas",
    ["Camadas: rota, serviço e repositório", "Layers: route, service and repository"],
    [
      r`
O backend recebe o pedido, decide o que fazer e responde. Um backend que mistura tudo num único arquivo vira um novelo. A solução clássica é separar em **camadas**, cada uma com uma responsabilidade:

| Camada | Responsabilidade | Exemplo |
|---|---|---|
| **Rota / controller** | falar HTTP: ler o pedido, devolver o status e o JSON | ¦POST /usuarios¦ chama o serviço e devolve ¦201¦ |
| **Serviço** | as **regras do negócio** | "não pode ter dois usuários com o mesmo e-mail" |
| **Repositório** | falar com o **banco de dados** | ¦salvar(usuario)¦, ¦buscar_por_email(email)¦ |

O pedido desce pelas camadas e a resposta sobe. A regra de ouro: **cada camada só conhece a de baixo**. A rota não escreve SQL; o repositório não sabe o que é HTTP. Assim dá para trocar o banco sem mexer nas regras, e testar as regras sem subir um servidor.

## Middleware

Algumas tarefas valem para **todos os pedidos**: conferir o login, registrar no log, medir o tempo. Em vez de repetir em cada rota, elas ficam em **middlewares**: peças que o pedido atravessa em fila antes de chegar à rota (e a resposta atravessa na volta).

¦¦¦text
pedido -> [log] -> [autenticação] -> [rota] -> serviço -> repositório
resposta <-  [log] <-  [formato JSON] <-
¦¦¦

## Configuração fora do código

Senhas de banco, chaves de API e endereços mudam entre ambientes. Eles ficam em **variáveis de ambiente** (¦DATABASE_URL¦), nunca escritos no código nem enviados ao repositório. Foi assim que o ButureBlocks guarda a chave que assina as atualizações: como um segredo do GitHub, fora do código.

## Stateless e escala

Um backend **sem estado** (nenhuma informação do usuário presa na memória de um servidor) pode ser copiado: com dez cópias atrás de um balanceador, qualquer uma atende qualquer pedido. O que precisa ser lembrado vai para o banco.
`,
      r`
The backend receives the request, decides what to do and responds. A backend that mixes everything in a single file becomes a tangle. The classic solution is to separate it into **layers**, each with one responsibility:

| Layer | Responsibility | Example |
|---|---|---|
| **Route / controller** | speak HTTP: read the request, return the status and JSON | ¦POST /users¦ calls the service and returns ¦201¦ |
| **Service** | the **business rules** | "there cannot be two users with the same email" |
| **Repository** | talk to the **database** | ¦save(user)¦, ¦find_by_email(email)¦ |

The request goes down through the layers and the response comes back up. The golden rule: **each layer only knows the one below**. The route does not write SQL; the repository does not know what HTTP is. This way you can swap the database without touching the rules, and test the rules without starting a server.

## Middleware

Some tasks apply to **every request**: checking the login, writing to the log, timing. Instead of repeating them in each route, they live in **middlewares**: pieces the request crosses in a line before reaching the route (and the response crosses on the way back).

¦¦¦text
request -> [log] -> [authentication] -> [route] -> service -> repository
response <- [log] <- [JSON format]   <-
¦¦¦

## Configuration outside the code

Database passwords, API keys and addresses change between environments. They live in **environment variables** (¦DATABASE_URL¦), never written in the code nor sent to the repository. That is how ButureBlocks keeps the key that signs updates: as a GitHub secret, outside the code.

## Stateless and scale

A **stateless** backend (no user information stuck in one server's memory) can be copied: with ten copies behind a balancer, any one serves any request. What needs remembering goes to the database.
`,
    ],
    [
      ["arq-camada", ["Camada", "Layer"], ["Uma parte do backend com uma responsabilidade só (rota, serviço, repositório), que conhece apenas a camada de baixo.", "A part of the backend with a single responsibility (route, service, repository) that only knows the layer below."]],
      ["arq-servico", ["Serviço (regras de negócio)", "Service (business rules)"], ["A camada onde moram as regras do sistema, sem saber de HTTP nem de SQL.", "The layer where the system's rules live, knowing neither HTTP nor SQL."]],
      ["arq-repositorio", ["Repositório", "Repository"], ["A camada que guarda e busca dados no banco, escondendo o SQL do resto do sistema.", "The layer that stores and fetches data in the database, hiding the SQL from the rest of the system."]],
      ["arq-middleware", ["Middleware", "Middleware"], ["Peça que todo pedido atravessa antes de chegar à rota: login, log, medição de tempo.", "A piece every request crosses before reaching the route: login, log, timing."]],
      ["arq-envvar", ["Variável de ambiente", "Environment variable"], ["Configuração (senha, endereço, chave) guardada fora do código e lida na hora de executar.", "Configuration (password, address, key) kept outside the code and read at run time."]],
    ],
  ),
  page(
    "bk-arq-5-erros",
    ["Validar, errar bem e deixar rastros", "Validate, fail well and leave traces"],
    [
      r`
## Nunca confie no que chega

Tudo que vem do cliente pode estar errado, incompleto ou malicioso. O backend **valida** antes de usar: o e-mail tem "@"? A idade é um número? O campo veio vazio? A validação no frontend ajuda o usuário, mas só a **validação no backend** é segura, porque um atacante pode ignorar a tela e mandar o pedido direto.

## Errar com educação

Quando algo está errado, devolva o **status certo** e uma mensagem útil:

| Situação | Status |
|---|---|
| Pedido malformado ou dados inválidos | ¦400¦ (ou ¦422¦, "dados que não passam nas regras") |
| Não está logado | ¦401¦ |
| Está logado mas não pode | ¦403¦ |
| O recurso não existe | ¦404¦ |
| Conflito (e-mail já cadastrado) | ¦409¦ |
| Bug no servidor | ¦500¦ |

Uma boa resposta de erro diz o que deu errado **sem vazar segredos** (nada de mostrar o SQL ou o caminho dos arquivos do servidor):

¦¦¦json
{ "erro": "dados invalidos", "campos": ["idade", "email"] }
¦¦¦

## Logs: o diário do backend

Cada pedido importante deve deixar um rastro: quem pediu, o quê, quanto demorou, qual foi o status. Em caso de problema, o log é a sua única máquina do tempo. Bons logs têm **níveis**: ¦INFO¦ (rotina), ¦WARN¦ (estranho), ¦ERROR¦ (falhou). E **nunca** gravam senhas.

## Testes

O backend em camadas é fácil de testar: as regras do serviço viram **testes automáticos** (que o ButureBlocks também usa para corrigir seus exercícios) rodados a cada mudança. Um bug que um teste pega hoje é um bug que o usuário não encontra amanhã.
`,
      r`
## Never trust what arrives

Everything that comes from the client can be wrong, incomplete or malicious. The backend **validates** before using it: does the email have an "@"? Is the age a number? Did the field come empty? Frontend validation helps the user, but only **backend validation** is safe, because an attacker can ignore the screen and send the request directly.

## Failing politely

When something is wrong, return the **right status** and a useful message:

| Situation | Status |
|---|---|
| Malformed request or invalid data | ¦400¦ (or ¦422¦, "data that fails the rules") |
| Not logged in | ¦401¦ |
| Logged in but not allowed | ¦403¦ |
| The resource does not exist | ¦404¦ |
| Conflict (email already registered) | ¦409¦ |
| A bug on the server | ¦500¦ |

A good error response says what went wrong **without leaking secrets** (never show the SQL or the paths of the server's files):

¦¦¦json
{ "error": "invalid data", "fields": ["age", "email"] }
¦¦¦

## Logs: the backend's diary

Each important request should leave a trace: who asked, what, how long it took, what the status was. When there is a problem, the log is your only time machine. Good logs have **levels**: ¦INFO¦ (routine), ¦WARN¦ (odd), ¦ERROR¦ (failed). And they **never** record passwords.

## Tests

A layered backend is easy to test: the service's rules become **automated tests** (which ButureBlocks also uses to grade your exercises) run on every change. A bug a test catches today is a bug the user does not find tomorrow.
`,
    ],
    [
      ["arq-validacao", ["Validação", "Validation"], ["Conferir, no servidor, se os dados recebidos fazem sentido antes de usá-los.", "Checking, on the server, that the received data makes sense before using it."]],
      ["arq-422", ["400 e 422", "400 and 422"], ["Status para pedido malformado (400) ou com dados que não passam nas regras (422).", "Status for a malformed request (400) or data that fails the rules (422)."]],
      ["arq-nivelLog", ["Nível de log", "Log level"], ["A gravidade de uma mensagem de log: INFO (rotina), WARN (estranho), ERROR (falhou).", "A log message's severity: INFO (routine), WARN (odd), ERROR (failed)."]],
      ["arq-teste", ["Teste automático", "Automated test"], ["Código que verifica sozinho se outro código funciona, rodado a cada mudança.", "Code that checks by itself that other code works, run on every change."]],
    ],
  ),
  quiz("bk-arq-5-quiz", ["Quiz: backend", "Quiz: backend"], [
    choice(["Em qual camada devem ficar as regras do negócio?", "In which layer should the business rules live?"], ["Serviço", "Rota", "Repositório", "CSS"], 0, ["A rota fala HTTP; o repositório fala com o banco.", "The route speaks HTTP; the repository talks to the database."]),
    choice(["Por que a validação precisa estar no backend?", "Why must validation be in the backend?"], [["Porque o cliente pode ser contornado por quem manda o pedido direto", "Because the client can be bypassed by whoever sends the request directly"], ["Porque o frontend não existe", "Because the frontend does not exist"], ["Porque é mais bonito", "Because it is prettier"], ["Para economizar memória", "To save memory"]], 0, ["A validação no front é só conforto para o usuário.", "Frontend validation is only comfort for the user."]),
    choice(["O que é um middleware?", "What is a middleware?"], [["Uma peça que todo pedido atravessa antes da rota", "A piece every request crosses before the route"], ["Um tipo de banco", "A type of database"], ["Uma linguagem", "A language"], ["Um navegador", "A browser"]], 0, ["Exemplos: log e autenticação.", "Examples: logging and authentication."]),
    choice(["Onde guardar a senha do banco de dados?", "Where should the database password be kept?"], [["Em variável de ambiente, fora do código", "In an environment variable, outside the code"], ["Escrita no código-fonte", "Written in the source code"], ["No repositório do git", "In the git repository"], ["Num comentário", "In a comment"]], 0, ["Segredos nunca vão para o repositório.", "Secrets never go into the repository."]),
    choice(["Qual status é o ideal para \"e-mail já cadastrado\"?", "Which status is ideal for \"email already registered\"?"], ["200", "404", "409", "500"], 2, ["409 Conflict.", "409 Conflict."]),
    order(["Ponha o caminho de um pedido no backend em camadas:", "Put a request's path through a layered backend in order:"], [["Rota recebe o pedido", "Route receives the request"], ["Serviço aplica as regras", "Service applies the rules"], ["Repositório consulta o banco", "Repository queries the database"], ["Rota devolve o status e o JSON", "Route returns the status and the JSON"]], ["Desce até o banco e sobe com a resposta.", "It goes down to the database and comes back up with the response."]),
  ], 24),
  prog(
    "bk-arq-5-validar",
    ["Validando um cadastro", "Validating a sign-up"],
    55,
    [r`Leia ¦n¦ e depois ¦n¦ cadastros, cada um numa linha ¦nome idade email¦ (três palavras; um nome vazio vem escrito como ¦-¦). Valide: ¦nome¦ não pode ser ¦-¦; ¦idade¦ tem de ser um número inteiro de 0 a 130 (só dígitos); ¦email¦ precisa ter um ¦@¦ e, depois dele, pelo menos um ponto. Mostre ¦ok¦ se tudo estiver certo, senão ¦erro: ¦ e os nomes dos campos inválidos separados por vírgula, na ordem nome, idade, email (ex.: ¦erro: idade,email¦).`, r`Read ¦n¦ and then ¦n¦ sign-ups, each on a line ¦name age email¦ (three words; an empty name is written as ¦-¦). Validate: ¦name¦ cannot be ¦-¦; ¦age¦ must be an integer from 0 to 130 (digits only); ¦email¦ needs an ¦@¦ and, after it, at least one dot. Print ¦ok¦ if everything is right, otherwise ¦erro: ¦ and the names of the invalid fields separated by commas, in the order nome, idade, email (e.g. ¦erro: idade,email¦).`],
    ["Monte uma lista de campos com erro e use \",\".join(lista). Para o e-mail, confira \"@\" in e depois do @ um \".\".", "Build a list of fields with errors and use \",\".join(list). For the email, check \"@\" in it and then a \".\" after the @."],
    [r`n = int(input())
for i in range(n):
    partes = input().split()
    nome = partes[0]
    idade = partes[1]
    email = partes[2]
    erros: list[str] = []
    # acrescente "nome", "idade" e/ou "email" a erros quando forem inválidos
    if len(erros) == 0:
        print("ok")
    else:
        print("erro: " + ",".join(erros))
`, r`n = int(input())
for i in range(n):
    partes = input().split()
    nome = partes[0]
    idade = partes[1]
    email = partes[2]
    erros: list[str] = []
    # append "nome", "idade" and/or "email" to erros when they are invalid
    if len(erros) == 0:
        print("ok")
    else:
        print("erro: " + ",".join(erros))
`],
    ["4\nAna 30 ana@site.com\n- 20 x@y.z\nBia 200 bia@site\nCaio abc caio.site.com\n", "2\nDu 0 du@a.b\nEli 130 eli@a.b.c\n", "3\n- x a\nFay 131 f@g\nGil 45 @\n"],
  ),
]);

/* ───────── capítulo 6: banco de dados e migrations ───────── */
export const arq6 = mod("bk-arq-c6", ["6. Banco de dados e migrations", "6. Databases and migrations"], [
  page(
    "bk-arq-6-bd",
    ["Tabelas, SQL e ORM", "Tables, SQL and ORMs"],
    [
      r`
Um **banco de dados** guarda dados de forma **durável** (sobrevive ao desligar), **organizada** e que muitos acessam ao mesmo tempo, com regras de segurança. O tipo mais comum é o **relacional**: os dados ficam em **tabelas**, parecidas com planilhas.

| id | nome | email |
|---|---|---|
| 1 | Ana | ana@site.com |
| 2 | Bruno | bruno@site.com |

- Cada **linha** é um registro (um usuário); cada **coluna** é um campo, com um tipo (número, texto, data).
- A **chave primária** (¦id¦) identifica cada linha de forma única.
- Uma **chave estrangeira** liga tabelas: a tabela ¦pedidos¦ tem a coluna ¦usuario_id¦, que aponta para um usuário. Uma pessoa, vários pedidos.

## SQL: a linguagem dos bancos

O **SQL** descreve **o que você quer**, não como buscar. As quatro operações do CRUD:

¦¦¦sql
INSERT INTO usuarios (nome, email) VALUES ('Ana', 'ana@site.com');   -- criar
SELECT nome FROM usuarios WHERE id = 1;                              -- ler
UPDATE usuarios SET nome = 'Ana Maria' WHERE id = 1;                 -- atualizar
DELETE FROM usuarios WHERE id = 1;                                   -- apagar
¦¦¦

Repare na correspondência com o REST: ¦POST¦ → ¦INSERT¦, ¦GET¦ → ¦SELECT¦, ¦PUT/PATCH¦ → ¦UPDATE¦, ¦DELETE¦ → ¦DELETE¦. E o ¦WHERE¦ é o que evita mexer em todos os usuários de uma vez (esquecê-lo num ¦DELETE¦ é um clássico desastre).

## Índices e ORM

Um **índice** é um "sumário" da tabela: encontrar um usuário pelo e-mail sem índice significa olhar linha por linha (é a busca linear que você já estudou); com índice, vira algo como busca binária.

Um **ORM** (*Object-Relational Mapper*) deixa você usar o banco como se fossem objetos da sua linguagem, sem escrever SQL na mão: ¦Usuario.buscar(id=1)¦. É prático, mas vale saber o SQL que ele gera por baixo.

## Tipos de banco

PostgreSQL, MySQL e SQLite são relacionais. Existem também os **NoSQL** (MongoDB, Redis), que guardam documentos ou pares chave-valor. O SQLite é um banco inteiro dentro de um arquivo, usado em celulares e em muitos apps.
`,
      r`
A **database** stores data **durably** (it survives power-off), **organised**, and lets many people access it at the same time, with security rules. The most common type is **relational**: data lives in **tables**, much like spreadsheets.

| id | name | email |
|---|---|---|
| 1 | Ana | ana@site.com |
| 2 | Bruno | bruno@site.com |

- Each **row** is a record (a user); each **column** is a field, with a type (number, text, date).
- The **primary key** (¦id¦) identifies each row uniquely.
- A **foreign key** links tables: the ¦orders¦ table has a ¦user_id¦ column, which points to a user. One person, several orders.

## SQL: the language of databases

**SQL** describes **what you want**, not how to fetch it. The four CRUD operations:

¦¦¦sql
INSERT INTO users (name, email) VALUES ('Ana', 'ana@site.com');   -- create
SELECT name FROM users WHERE id = 1;                              -- read
UPDATE users SET name = 'Ana Maria' WHERE id = 1;                 -- update
DELETE FROM users WHERE id = 1;                                   -- delete
¦¦¦

Notice the match with REST: ¦POST¦ → ¦INSERT¦, ¦GET¦ → ¦SELECT¦, ¦PUT/PATCH¦ → ¦UPDATE¦, ¦DELETE¦ → ¦DELETE¦. And ¦WHERE¦ is what keeps you from touching every user at once (forgetting it in a ¦DELETE¦ is a classic disaster).

## Indexes and ORMs

An **index** is a table's "table of contents": finding a user by email without an index means looking row by row (the linear search you already studied); with an index, it becomes something like binary search.

An **ORM** (*Object-Relational Mapper*) lets you use the database as if it were objects of your language, without hand-writing SQL: ¦User.find(id=1)¦. It is handy, but worth knowing the SQL it generates underneath.

## Types of database

PostgreSQL, MySQL and SQLite are relational. There are also **NoSQL** ones (MongoDB, Redis), which store documents or key-value pairs. SQLite is a whole database inside a file, used on phones and in many apps.
`,
    ],
    [
      ["arq-tabela", ["Tabela", "Table"], ["Onde um banco relacional guarda os dados: linhas (registros) e colunas (campos com tipo).", "Where a relational database stores data: rows (records) and columns (typed fields)."]],
      ["arq-chaveprimaria", ["Chave primária", "Primary key"], ["A coluna que identifica cada linha de uma tabela de modo único, em geral o id.", "The column that uniquely identifies each row of a table, usually the id."]],
      ["arq-chaveestrangeira", ["Chave estrangeira", "Foreign key"], ["Uma coluna que aponta para a chave primária de outra tabela, ligando as duas.", "A column pointing to another table's primary key, linking the two."]],
      ["arq-sql", ["SQL", "SQL"], ["A linguagem para pedir dados a um banco relacional: SELECT, INSERT, UPDATE, DELETE.", "The language for asking a relational database for data: SELECT, INSERT, UPDATE, DELETE."]],
      ["arq-indice", ["Índice", "Index"], ["Um \"sumário\" de uma coluna que acelera as buscas, como a busca binária.", "A column's \"table of contents\" that speeds up searches, like binary search."]],
      ["arq-orm", ["ORM", "ORM"], ["Biblioteca que deixa você usar o banco como objetos da linguagem, sem escrever SQL à mão.", "A library that lets you use the database as language objects, without hand-writing SQL."]],
    ],
  ),
  page(
    "bk-arq-6-migrations",
    ["Migrations: o histórico do esquema", "Migrations: the schema's history"],
    [
      r`
O código do sistema fica no git, com o histórico de cada mudança. E o **esquema do banco** (quais tabelas e colunas existem)? Se alguém adiciona uma coluna ¦telefone¦ à mão no banco do seu computador, o colega, o servidor de testes e a produção não saberão. Resultado: "na minha máquina funciona".

A solução são as **migrations** (migrações): cada mudança no esquema é escrita num **arquivo versionado**, que vai para o git junto com o código. Um programa aplica os arquivos pendentes, **na ordem**, em qualquer banco.

¦¦¦text
migrations/
  001_criar_usuarios.sql      ->  CREATE TABLE usuarios (...)
  002_adicionar_email.sql     ->  ALTER TABLE usuarios ADD email TEXT
  003_criar_pedidos.sql       ->  CREATE TABLE pedidos (...)
¦¦¦

## Para cima e para baixo

Cada migration costuma ter duas partes:

- **up** (subir): aplica a mudança.
- **down** (descer): desfaz, para voltar atrás se algo der errado.

O banco guarda uma tabelinha (em geral ¦schema_migrations¦) com **qual foi a última migration aplicada**: a **versão** do esquema. Rodar "migrar" aplica todas as que vêm depois da versão atual. Rodar "voltar" desfaz a última.

## Regras de ouro

1. **Nunca edite uma migration que já foi aplicada** em algum lugar. Crie uma nova, que corrige.
2. **Uma mudança por migration**: fica fácil de entender e de desfazer.
3. **Migre antes de subir o código novo**: o código pode depender da coluna nova.
4. Mudanças que **apagam dados** (¦DROP COLUMN¦) pedem cuidado e backup: o *down* não traz os dados de volta.
5. Teste em uma cópia antes de rodar na produção.

## Seeds

Além do esquema, às vezes se precisa de **dados iniciais** (a lista de países, um usuário administrador). Eles ficam em arquivos chamados *seeds*, separados das migrations.
`,
      r`
The system's code lives in git, with the history of every change. What about the **database schema** (which tables and columns exist)? If someone adds a ¦phone¦ column by hand to the database on their computer, the colleague, the test server and production will not know. Result: "it works on my machine".

The solution is **migrations**: each change to the schema is written in a **versioned file**, which goes into git together with the code. A program applies the pending files, **in order**, to any database.

¦¦¦text
migrations/
  001_create_users.sql      ->  CREATE TABLE users (...)
  002_add_email.sql         ->  ALTER TABLE users ADD email TEXT
  003_create_orders.sql     ->  CREATE TABLE orders (...)
¦¦¦

## Up and down

Each migration usually has two parts:

- **up**: applies the change.
- **down**: undoes it, so you can go back if something goes wrong.

The database keeps a small table (usually ¦schema_migrations¦) with **which was the last migration applied**: the schema's **version**. Running "migrate" applies all those that come after the current version. Running "rollback" undoes the last one.

## Golden rules

1. **Never edit a migration that has already been applied** somewhere. Create a new one that fixes it.
2. **One change per migration**: easy to understand and to undo.
3. **Migrate before shipping the new code**: the code may depend on the new column.
4. Changes that **delete data** (¦DROP COLUMN¦) call for care and a backup: *down* does not bring the data back.
5. Test on a copy before running in production.

## Seeds

Besides the schema, sometimes you need **initial data** (the list of countries, an administrator user). It lives in files called *seeds*, separate from the migrations.
`,
    ],
    [
      ["arq-migration", ["Migration", "Migration"], ["Um arquivo versionado que descreve uma mudança no esquema do banco, aplicada em ordem em qualquer ambiente.", "A versioned file describing a change to the database schema, applied in order in any environment."]],
      ["arq-esquema", ["Esquema (schema)", "Schema"], ["A estrutura do banco: quais tabelas e colunas existem e de que tipo são.", "The database's structure: which tables and columns exist and of what type."]],
      ["arq-updown", ["Up e down", "Up and down"], ["As duas direções de uma migration: up aplica a mudança, down a desfaz.", "The two directions of a migration: up applies the change, down undoes it."]],
      ["arq-seed", ["Seed", "Seed"], ["Dados iniciais inseridos no banco (um administrador, uma lista de países), separados das migrations.", "Initial data inserted into the database (an administrator, a list of countries), separate from migrations."]],
    ],
  ),
  quiz("bk-arq-6-quiz", ["Quiz: bancos de dados", "Quiz: databases"], [
    choice(["O que uma chave primária faz?", "What does a primary key do?"], [["Identifica cada linha de modo único", "Uniquely identifies each row"], ["Criptografa a tabela", "Encrypts the table"], ["Apaga linhas antigas", "Deletes old rows"], ["Troca o idioma", "Changes the language"]], 0, ["Normalmente a coluna ¦id¦.", "Normally the ¦id¦ column."]),
    choice(["Qual comando SQL corresponde ao POST do REST?", "Which SQL command matches REST's POST?"], ["SELECT", "INSERT", "UPDATE", "DELETE"], 1, ["POST cria; INSERT cria uma linha.", "POST creates; INSERT creates a row."]),
    choice(["O que acontece num ¦DELETE FROM usuarios¦ SEM ¦WHERE¦?", "What happens in a ¦DELETE FROM users¦ WITHOUT ¦WHERE¦?"], [["Apaga todos os usuários", "It deletes all users"], ["Apaga um usuário", "It deletes one user"], ["Nada", "Nothing"], ["Dá um aviso e não apaga", "It warns and does not delete"]], 0, ["O ¦WHERE¦ limita as linhas afetadas.", "¦WHERE¦ limits the affected rows."]),
    choice(["Para que servem as migrations?", "What are migrations for?"], [["Versionar as mudanças do esquema do banco junto com o código", "Versioning the database schema changes together with the code"], ["Mudar o servidor de lugar", "Moving the server"], ["Compactar fotos", "Compressing photos"], ["Traduzir o site", "Translating the site"]], 0, ["Todo ambiente aplica as mesmas mudanças, na mesma ordem.", "Every environment applies the same changes in the same order."]),
    choice(["Uma migration já aplicada em produção tem um erro. O certo é…", "A migration already applied in production has a mistake. The right thing is…"], [["Criar uma nova migration que corrige", "Create a new migration that fixes it"], ["Editar a antiga", "Edit the old one"], ["Apagar a antiga do git", "Delete the old one from git"], ["Ignorar", "Ignore it"]], 0, ["Nunca edite uma migration já aplicada.", "Never edit an already-applied migration."]),
    choice(["O que o \"down\" de uma migration faz?", "What does a migration's \"down\" do?"], [["Desfaz a mudança", "Undoes the change"], ["Apaga o banco", "Deletes the database"], ["Aplica a próxima", "Applies the next one"], ["Faz backup", "Makes a backup"]], 0, ["É a volta do up.", "It is the return of up."]),
  ], 24),
  prog(
    "bk-arq-6-migrar",
    ["Aplicando e desfazendo migrations", "Applying and undoing migrations"],
    55,
    [r`Simule uma ferramenta de migrations. Leia ¦n¦ e depois ¦n¦ nomes de migrations, na ordem. A versão do banco começa em 0. Depois leia ¦m¦ e ¦m¦ comandos:\n- ¦up¦: se ainda houver migration pendente, aplique a próxima e mostre ¦aplicada NOME¦; senão mostre ¦nada para aplicar¦;\n- ¦down¦: se a versão for maior que 0, desfaça a última aplicada e mostre ¦revertida NOME¦; senão mostre ¦nada para desfazer¦;\n- ¦status¦: mostre ¦versao N¦.`, r`Simulate a migrations tool. Read ¦n¦ and then ¦n¦ migration names, in order. The database version starts at 0. Then read ¦m¦ and ¦m¦ commands:\n- ¦up¦: if there is still a pending migration, apply the next one and print ¦aplicada NAME¦; otherwise print ¦nada para aplicar¦;\n- ¦down¦: if the version is greater than 0, undo the last applied one and print ¦revertida NAME¦; otherwise print ¦nada para desfazer¦;\n- ¦status¦: print ¦versao N¦.`],
    ["A versão é o número de migrations aplicadas: a migration \"da vez\" no up é nomes[versao]; no down, nomes[versao - 1].", "The version is the number of applied migrations: the one to apply on up is nomes[versao]; on down, nomes[versao - 1]."],
    [r`n = int(input())
nomes = []
for i in range(n):
    nomes.append(input().strip())
versao = 0
m = int(input())
for i in range(m):
    cmd = input().strip()
    # trate up, down e status
    print("versao", versao)
`, r`n = int(input())
nomes = []
for i in range(n):
    nomes.append(input().strip())
versao = 0
m = int(input())
for i in range(m):
    cmd = input().strip()
    # handle up, down and status
    print("versao", versao)
`],
    ["3\ncriar_usuarios\nadicionar_email\ncriar_pedidos\n6\nup\nup\nstatus\ndown\ndown\ndown\n", "2\na\nb\n5\nup\nup\nup\nstatus\ndown\n", "1\nunica\n3\ndown\nstatus\nup\n"],
  ),
]);

/* ───────── capítulo 7: autenticação e segurança ───────── */
export const arq7 = mod("bk-arq-c7", ["7. Autenticação e segurança", "7. Authentication and security"], [
  page(
    "bk-arq-7-auth",
    ["Quem é você? E o que pode fazer?", "Who are you? And what may you do?"],
    [
      r`
Dois conceitos que parecem iguais, mas não são:

- **Autenticação**: provar **quem você é** (login, senha, digital).
- **Autorização**: decidir **o que você pode fazer** (você é o dono dessa conta? é administrador?).

Lembra de ¦401¦ e ¦403¦? O ¦401¦ é falha de autenticação; o ¦403¦ é falha de autorização.

## Senhas: nunca em texto puro

Um sistema **nunca guarda a senha** do usuário. Guarda o **hash**: o resultado de uma função matemática de mão única. Dá para calcular o hash de uma senha, mas não dá para voltar do hash para a senha. No login, o sistema calcula o hash do que foi digitado e compara com o guardado.

- Se o banco vazar, o atacante só tem hashes.
- Duas pessoas com a mesma senha teriam o mesmo hash, então se mistura um pedaço aleatório, o **sal** (*salt*), a cada senha.
- Use funções feitas para isso (bcrypt, argon2). Funções como SHA-256 puro são rápidas demais, o que ajuda quem tenta adivinhar.

## Lembrar quem você é: sessão ou token

Como o HTTP não tem estado, depois do login o cliente precisa provar a cada pedido que já entrou.

| | **Sessão** (cookie) | **Token** (JWT) |
|---|---|---|
| Onde fica a informação | no **servidor** (o cookie traz só um número) | **dentro do token**, assinado |
| Para sair (logout) | o servidor apaga a sessão | difícil: o token vale até expirar |
| Escala | precisa compartilhar sessões entre servidores | qualquer servidor valida sozinho |

O **JWT** (*JSON Web Token*) é um texto com três partes (cabeçalho, dados, assinatura). Qualquer um pode **ler** os dados, mas só quem tem a chave consegue **assinar**; mexeu nos dados, a assinatura deixa de bater. Por isso **nunca ponha segredos dentro de um JWT**.

## Login com terceiros

O botão "entrar com Google/GitHub" usa **OAuth**: você prova quem é ao Google, e ele entrega ao site um token dizendo "esta pessoa é fulana", sem o site nunca ver a sua senha.
`,
      r`
Two concepts that look the same but are not:

- **Authentication**: proving **who you are** (login, password, fingerprint).
- **Authorization**: deciding **what you may do** (are you the owner of this account? are you an administrator?).

Remember ¦401¦ and ¦403¦? ¦401¦ is an authentication failure; ¦403¦ is an authorization failure.

## Passwords: never in plain text

A system **never stores the user's password**. It stores the **hash**: the result of a one-way mathematical function. You can compute the hash of a password, but you cannot go from the hash back to the password. At login, the system computes the hash of what was typed and compares it with the stored one.

- If the database leaks, the attacker only has hashes.
- Two people with the same password would have the same hash, so a random piece, the **salt**, is mixed into each password.
- Use functions made for this (bcrypt, argon2). Plain functions like SHA-256 are too fast, which helps whoever is trying to guess.

## Remembering who you are: session or token

Since HTTP has no state, after login the client has to prove with each request that it already got in.

| | **Session** (cookie) | **Token** (JWT) |
|---|---|---|
| Where the information lives | on the **server** (the cookie only carries a number) | **inside the token**, signed |
| To log out | the server deletes the session | hard: the token is valid until it expires |
| Scale | sessions must be shared between servers | any server validates on its own |

A **JWT** (*JSON Web Token*) is text with three parts (header, data, signature). Anyone can **read** the data, but only whoever has the key can **sign**; change the data and the signature stops matching. That is why you **never put secrets inside a JWT**.

## Login with third parties

The "sign in with Google/GitHub" button uses **OAuth**: you prove who you are to Google, and it hands the site a token saying "this person is so-and-so", without the site ever seeing your password.
`,
    ],
    [
      ["arq-autenticacao", ["Autenticação", "Authentication"], ["Provar quem você é, por exemplo com login e senha.", "Proving who you are, for example with login and password."]],
      ["arq-autorizacao", ["Autorização", "Authorization"], ["Decidir o que uma pessoa já identificada pode fazer.", "Deciding what an already identified person may do."]],
      ["arq-hash", ["Hash de senha", "Password hash"], ["O resultado de uma função de mão única sobre a senha: dá para calcular, mas não para desfazer.", "The result of a one-way function applied to the password: it can be computed but not reversed."]],
      ["arq-salt", ["Sal (salt)", "Salt"], ["Um pedaço aleatório misturado a cada senha antes do hash, para senhas iguais terem hashes diferentes.", "A random piece mixed into each password before hashing, so equal passwords get different hashes."]],
      ["arq-sessao", ["Sessão e cookie", "Session and cookie"], ["O servidor guarda quem está logado; o cookie no navegador traz só o número da sessão.", "The server keeps who is logged in; the cookie in the browser only carries the session number."]],
      ["arq-jwt", ["JWT", "JWT"], ["Token assinado que carrega dados do usuário. Qualquer um lê os dados, só quem tem a chave assina.", "A signed token carrying user data. Anyone can read the data, only the key holder can sign."]],
      ["arq-oauth", ["OAuth", "OAuth"], ["O protocolo do \"entrar com Google/GitHub\": um terceiro confirma quem você é sem entregar sua senha ao site.", "The \"sign in with Google/GitHub\" protocol: a third party confirms who you are without giving your password to the site."]],
    ],
  ),
  page(
    "bk-arq-7-web",
    ["HTTPS, CORS e as portas que não se deixa abertas", "HTTPS, CORS and the doors you must not leave open"],
    [
      r`
## HTTPS: a conversa em segredo

O **HTTP** puro viaja como texto: quem está no meio do caminho (o Wi-Fi do café) consegue **ler** e **alterar** o que passa. O **HTTPS** é o mesmo HTTP dentro de uma camada de criptografia (**TLS**). O cadeado do navegador diz que:

1. a conversa está **cifrada** (ninguém no meio lê);
2. o servidor é **quem diz ser** (um **certificado** emitido por uma autoridade confirma o dono do domínio).

Hoje todo site deveria usar HTTPS. É grátis (Let's Encrypt) e a porta padrão é a ¦443¦.

## CORS: a regra do navegador

Por segurança, o navegador **não deixa** um site (¦a.com¦) ler respostas de outro (¦b.com¦) sem permissão. Isso se chama **política de mesma origem**. Para liberar, o servidor de ¦b.com¦ responde com um cabeçalho que lista as origens aceitas: o **CORS** (*Cross-Origin Resource Sharing*). Quando você vê "blocked by CORS" no console, o problema quase sempre é do servidor, que não permitiu aquela origem. Repare: **é uma proteção do navegador**; um programa fora do navegador (como o ¦curl¦) ignora o CORS.

## Os ataques clássicos

| Ataque | O que é | Defesa |
|---|---|---|
| **SQL injection** | o atacante digita SQL num campo e o servidor o executa | **nunca montar SQL juntando texto**; usar consultas parametrizadas |
| **XSS** | um script malicioso entra na página e roda no navegador de outras pessoas | escapar tudo que vem do usuário antes de mostrar |
| **CSRF** | um site engana o seu navegador a fazer um pedido ao banco "em seu nome" | tokens anti-CSRF e cookies ¦SameSite¦ |
| **Força bruta** | tentar milhares de senhas | limite de tentativas, senhas fortes |

O fio comum é a regra de ouro: **nunca confie no cliente**. Valide, escape e limite tudo no servidor.

## Segredos e privilégio mínimo

- Chaves e senhas ficam em **variáveis de ambiente** ou num cofre, nunca no git.
- **Privilégio mínimo**: cada programa e cada pessoa recebe só a permissão de que precisa. Um backend que só lê dados não deveria ter senha de administrador do banco.
- **Atualize** as dependências: muitas invasões usam falhas já corrigidas em versões novas.
`,
      r`
## HTTPS: the conversation in secret

Plain **HTTP** travels as text: whoever sits in the middle of the road (the café's Wi-Fi) can **read** and **change** what goes by. **HTTPS** is the same HTTP inside an encryption layer (**TLS**). The browser's padlock says that:

1. the conversation is **encrypted** (nobody in the middle reads it);
2. the server is **who it says it is** (a **certificate** issued by an authority confirms the domain's owner).

Today every site should use HTTPS. It is free (Let's Encrypt) and the default port is ¦443¦.

## CORS: the browser's rule

For safety, the browser **does not let** one site (¦a.com¦) read responses from another (¦b.com¦) without permission. This is called the **same-origin policy**. To allow it, the ¦b.com¦ server answers with a header listing the accepted origins: **CORS** (*Cross-Origin Resource Sharing*). When you see "blocked by CORS" in the console, the problem is almost always on the server, which did not allow that origin. Notice: **it is a browser protection**; a program outside the browser (like ¦curl¦) ignores CORS.

## The classic attacks

| Attack | What it is | Defence |
|---|---|---|
| **SQL injection** | the attacker types SQL into a field and the server runs it | **never build SQL by gluing text**; use parameterised queries |
| **XSS** | a malicious script gets into the page and runs in other people's browsers | escape everything coming from users before showing it |
| **CSRF** | a site tricks your browser into making a request to the bank "on your behalf" | anti-CSRF tokens and ¦SameSite¦ cookies |
| **Brute force** | trying thousands of passwords | attempt limits, strong passwords |

The common thread is the golden rule: **never trust the client**. Validate, escape and limit everything on the server.

## Secrets and least privilege

- Keys and passwords live in **environment variables** or a vault, never in git.
- **Least privilege**: each program and each person gets only the permission they need. A backend that only reads data should not have the database administrator password.
- **Update** the dependencies: many break-ins use flaws already fixed in newer versions.
`,
    ],
    [
      ["arq-https", ["HTTPS / TLS", "HTTPS / TLS"], ["HTTP dentro de uma camada de criptografia: ninguém no meio lê nem altera, e o certificado confirma o servidor.", "HTTP inside an encryption layer: nobody in the middle reads or changes it, and the certificate confirms the server."]],
      ["arq-cors", ["CORS", "CORS"], ["Regra do navegador que bloqueia um site de ler respostas de outro, a menos que o servidor permita aquela origem.", "A browser rule that blocks a site from reading another's responses unless the server allows that origin."]],
      ["arq-sqli", ["SQL injection", "SQL injection"], ["Ataque em que SQL digitado pelo usuário é executado pelo servidor. A defesa é usar consultas parametrizadas.", "An attack where SQL typed by the user is run by the server. The defence is using parameterised queries."]],
      ["arq-xss", ["XSS", "XSS"], ["Ataque que injeta um script malicioso numa página para rodar no navegador de outras pessoas.", "An attack that injects a malicious script into a page so it runs in other people's browsers."]],
      ["arq-minimo", ["Privilégio mínimo", "Least privilege"], ["Dar a cada pessoa ou programa só a permissão de que precisa, e nada além.", "Giving each person or program only the permission they need, and nothing more."]],
    ],
  ),
  quiz("bk-arq-7-quiz", ["Quiz: segurança", "Quiz: security"], [
    choice(["O que é autorização?", "What is authorization?"], [["Decidir o que uma pessoa identificada pode fazer", "Deciding what an identified person may do"], ["Provar quem é a pessoa", "Proving who the person is"], ["Criptografar o disco", "Encrypting the disk"], ["Escolher a cor do site", "Choosing the site's colour"]], 0, ["Autenticação é provar quem é; autorização é o que pode.", "Authentication is proving who; authorization is what they may do."]),
    choice(["Por que um sistema guarda o hash da senha e não a senha?", "Why does a system store the password hash and not the password?"], [["Se o banco vazar, as senhas não ficam expostas", "If the database leaks, the passwords are not exposed"], ["Para ocupar menos espaço", "To take up less space"], ["Para o usuário esquecer a senha", "So the user forgets the password"], ["Por nenhum motivo", "For no reason"]], 0, ["O hash é de mão única.", "The hash is one-way."]),
    choice(["Qual é a melhor defesa contra SQL injection?", "What is the best defence against SQL injection?"], [["Consultas parametrizadas", "Parameterised queries"], ["Esconder a tabela", "Hiding the table"], ["Usar maiúsculas", "Using capital letters"], ["Desligar o servidor", "Turning the server off"]], 0, ["Nunca monte SQL juntando texto do usuário.", "Never build SQL by gluing user text."]),
    choice(["O que o HTTPS garante?", "What does HTTPS guarantee?"], [["Conversa cifrada e servidor confirmado por certificado", "An encrypted conversation and a server confirmed by a certificate"], ["Que o site nunca cai", "That the site never goes down"], ["Que o site não tem bugs", "That the site has no bugs"], ["Que o site é rápido", "That the site is fast"]], 0, ["TLS cifra; o certificado confirma o dono.", "TLS encrypts; the certificate confirms the owner."]),
    choice(["Um erro \"blocked by CORS\" no navegador normalmente significa…", "A \"blocked by CORS\" error in the browser usually means…"], [["O servidor não permitiu aquela origem", "The server did not allow that origin"], ["O computador quebrou", "The computer broke"], ["A internet caiu", "The internet went down"], ["O CSS está errado", "The CSS is wrong"]], 0, ["Cabe ao servidor liberar a origem.", "It is up to the server to allow the origin."]),
    choice(["O que há de errado em colocar um segredo dentro de um JWT?", "What is wrong with putting a secret inside a JWT?"], [["Qualquer pessoa consegue ler os dados do token", "Anyone can read the token's data"], ["O JWT não aceita texto", "A JWT does not accept text"], ["O JWT apaga o segredo", "A JWT deletes the secret"], ["Nada", "Nothing"]], 0, ["Assinado não é o mesmo que escondido.", "Signed is not the same as hidden."]),
  ], 24),
  prog(
    "bk-arq-7-senha",
    ["Medindo a força de uma senha", "Measuring a password's strength"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ senhas (sem espaços). Uma senha só é **forte** se tiver pelo menos 8 caracteres, ao menos um dígito, ao menos uma letra maiúscula e ao menos uma minúscula. Para cada senha mostre ¦forte¦ ou ¦fraca: ¦ seguido dos problemas separados por vírgula, nesta ordem: ¦curta¦, ¦sem_numero¦, ¦sem_maiuscula¦, ¦sem_minuscula¦.`, r`Read ¦n¦ and then ¦n¦ passwords (without spaces). A password is only **strong** if it has at least 8 characters, at least one digit, at least one uppercase letter and at least one lowercase letter. For each password print ¦forte¦ or ¦fraca: ¦ followed by the problems separated by commas, in this order: ¦curta¦, ¦sem_numero¦, ¦sem_maiuscula¦, ¦sem_minuscula¦.`],
    ["Percorra os caracteres com isdigit(), isupper() e islower() e marque se viu cada tipo.", "Walk the characters with isdigit(), isupper() and islower() and mark whether you saw each kind."],
    [r`n = int(input())
for i in range(n):
    senha = input().strip()
    problemas: list[str] = []
    # confira tamanho, dígito, maiúscula e minúscula
    if len(problemas) == 0:
        print("forte")
    else:
        print("fraca: " + ",".join(problemas))
`, r`n = int(input())
for i in range(n):
    senha = input().strip()
    problemas: list[str] = []
    # check length, digit, uppercase and lowercase
    if len(problemas) == 0:
        print("forte")
    else:
        print("fraca: " + ",".join(problemas))
`],
    ["4\nabc\nSenha123Forte\nsenhasemnumero\nSENHA12345\n", "3\n12345678\nAbcdefg1\nabcdefgh\n", "2\nA1a\nZz9Zz9Zz9\n"],
  ),
]);

/* ───────── capítulo 8: arquiteturas e entrega ───────── */
export const arq8 = mod("bk-arq-c8", ["8. Arquiteturas e entrega", "8. Architectures and delivery"], [
  page(
    "bk-arq-8-monolito",
    ["Monólito, microsserviços, filas e caches", "Monolith, microservices, queues and caches"],
    [
      r`
Como organizar um sistema grande? Duas famílias de resposta:

## Monólito

Todo o backend é **um programa só**, com todas as funções dentro. Vantagens: simples de desenvolver, testar e publicar; as partes conversam por chamadas de função, que são rápidas. Desvantagens: com o tempo vira um bloco enorme, qualquer mudança exige publicar tudo, e uma falha pode derrubar tudo. **Para começar, é quase sempre a melhor escolha.**

## Microsserviços

O sistema é cortado em **vários programas pequenos**, cada um dono de uma função (usuários, pagamentos, notificações), conversando por API ou fila. Vantagens: cada time publica o seu serviço sozinho, e cada serviço escala conforme a necessidade. Desvantagens: a rede entra no meio de tudo (é mais lenta e pode falhar), é mais difícil depurar e o custo de operar cresce muito. Faz sentido para times e sistemas grandes, **não para começar**.

## Peças que aparecem sempre

- **Balanceador de carga** (*load balancer*): fica na frente de várias cópias do backend e reparte os pedidos entre elas. É por isso que o backend precisa ser sem estado.
- **Cache**: uma memória rápida onde se guardam respostas que custam caro para calcular, para entregar a mesma resposta de novo sem refazer o trabalho. Cuidado: o dado do cache pode ficar **desatualizado**. Quando o cache enche, é preciso escolher o que tirar (lembra do **LRU**, o da memória virtual?).
- **Fila de mensagens**: em vez de fazer uma tarefa demorada na hora (mandar 10 mil e-mails), o backend **põe um recado na fila** e responde logo; outro programa, o *worker*, vai tirando da fila e fazendo. Absorve picos de pedidos.

## Escalar

- **Vertical**: comprar uma máquina maior. Simples, mas tem teto.
- **Horizontal**: ter **mais máquinas**, com um balanceador na frente. Quase sem teto, mas exige backend sem estado.
`,
      r`
How do you organise a big system? Two families of answers:

## Monolith

The whole backend is **a single program**, with all functions inside. Advantages: simple to develop, test and publish; the parts talk through function calls, which are fast. Disadvantages: over time it becomes a huge block, any change requires publishing everything, and one failure can bring everything down. **To start, it is almost always the best choice.**

## Microservices

The system is cut into **several small programs**, each owning one function (users, payments, notifications), talking through an API or a queue. Advantages: each team publishes its own service alone, and each service scales as needed. Disadvantages: the network enters the middle of everything (it is slower and can fail), it is harder to debug and the cost of operating grows a lot. It makes sense for large teams and systems, **not for starting**.

## Pieces that always show up

- **Load balancer**: sits in front of several copies of the backend and divides the requests among them. That is why the backend must be stateless.
- **Cache**: a fast memory where costly-to-compute answers are kept, to deliver the same answer again without redoing the work. Careful: cached data can become **stale**. When the cache fills up, you must choose what to remove (remember **LRU**, from virtual memory?).
- **Message queue**: instead of doing a slow task on the spot (sending 10 thousand emails), the backend **puts a note in the queue** and answers right away; another program, the *worker*, takes from the queue and does it. It absorbs request spikes.

## Scaling

- **Vertical**: buying a bigger machine. Simple, but with a ceiling.
- **Horizontal**: having **more machines**, with a balancer in front. Almost no ceiling, but it requires a stateless backend.
`,
    ],
    [
      ["arq-monolito", ["Monólito", "Monolith"], ["Um sistema em que todo o backend é um programa só.", "A system where the whole backend is a single program."]],
      ["arq-microsservico", ["Microsserviços", "Microservices"], ["Um sistema cortado em vários programas pequenos, cada um dono de uma função, que conversam por API ou fila.", "A system cut into several small programs, each owning one function, that talk through an API or a queue."]],
      ["arq-balanceador", ["Balanceador de carga", "Load balancer"], ["Fica na frente de várias cópias do backend e reparte os pedidos entre elas.", "Sits in front of several copies of the backend and divides the requests among them."]],
      ["arq-cache", ["Cache", "Cache"], ["Memória rápida que guarda respostas caras de calcular para entregá-las de novo sem refazer o trabalho.", "A fast memory that keeps costly-to-compute answers to deliver them again without redoing the work."]],
      ["arq-fila", ["Fila de mensagens", "Message queue"], ["Onde o backend deixa tarefas demoradas para outro programa (worker) fazer depois.", "Where the backend leaves slow tasks for another program (a worker) to do later."]],
      ["arq-escalar", ["Escalar", "Scaling"], ["Dar conta de mais pedidos: vertical (máquina maior) ou horizontal (mais máquinas).", "Handling more requests: vertical (a bigger machine) or horizontal (more machines)."]],
    ],
  ),
  page(
    "bk-arq-8-entrega",
    ["Do código ao ar: deploy, CI/CD e observabilidade", "From code to live: deploy, CI/CD and observability"],
    [
      r`
Escrever o código é metade do caminho. A outra metade é **colocá-lo no ar** com segurança e saber se está funcionando.

## Ambientes

Um sistema sério tem pelo menos três: **desenvolvimento** (sua máquina), **homologação** (*staging*, uma cópia da produção para testar) e **produção** (o que os usuários usam). Nunca se testa direto em produção.

## Deploy

**Deploy** é o ato de colocar uma nova versão no ar. À mão, é lento e dá erro (esqueceu um passo). Por isso se automatiza:

- **CI** (*Continuous Integration*, integração contínua): a cada mudança enviada ao git, um robô **compila e roda todos os testes**. Se falhar, a mudança não entra.
- **CD** (*Continuous Delivery / Deployment*): se os testes passaram, o robô **publica** a nova versão sozinho.

Um exemplo real: o ButureBlocks. Quando a versão é marcada com uma *tag* (¦v0.2.0¦), o GitHub Actions compila o app para Windows e Linux, gera os instaladores, assina, escreve as notas e publica a release. O programa instalado no seu computador descobre a versão nova sozinho. Isso é CI/CD, e o app usa o **versionamento semântico** (¦maior.menor.correção¦): a correção conserta, o menor adiciona sem quebrar, o maior pode quebrar.

## Estratégias de publicação seguras

- **Rollback**: voltar à versão anterior se algo der errado. Por isso a versão antiga precisa continuar à mão (e as migrations têm *down*).
- **Canário** (*canary*): liberar a versão nova para 5% dos usuários primeiro e olhar se aparecem erros.
- **Feature flag**: o código novo vai para produção **desligado** e se liga depois, com um interruptor.

## Observabilidade: saber o que está acontecendo

Um sistema no ar precisa ser **observado**:

- **Logs**: o diário dos eventos.
- **Métricas**: números ao longo do tempo (pedidos por segundo, tempo de resposta, uso de memória).
- **Alertas**: avisam a pessoa certa quando algo passa do limite, antes de os usuários reclamarem.

Quem constrói software que **fica no ar** aprende rápido que lançar é só o começo.
`,
      r`
Writing the code is half the road. The other half is **putting it live** safely and knowing whether it is working.

## Environments

A serious system has at least three: **development** (your machine), **staging** (a copy of production for testing) and **production** (what users use). You never test straight in production.

## Deploy

**Deploy** is the act of putting a new version live. By hand it is slow and error-prone (you forgot a step). So it gets automated:

- **CI** (*Continuous Integration*): on every change sent to git, a robot **builds and runs all the tests**. If they fail, the change does not get in.
- **CD** (*Continuous Delivery / Deployment*): if the tests passed, the robot **publishes** the new version by itself.

A real example: ButureBlocks. When a version is marked with a *tag* (¦v0.2.0¦), GitHub Actions builds the app for Windows and Linux, creates the installers, signs them, writes the notes and publishes the release. The program installed on your computer discovers the new version on its own. That is CI/CD, and the app uses **semantic versioning** (¦major.minor.patch¦): patch fixes, minor adds without breaking, major may break.

## Safe publishing strategies

- **Rollback**: going back to the previous version if something goes wrong. That is why the old version must stay at hand (and migrations have *down*).
- **Canary**: releasing the new version to 5% of users first and watching for errors.
- **Feature flag**: the new code goes to production **switched off** and is turned on later, with a switch.

## Observability: knowing what is happening

A live system must be **observed**:

- **Logs**: the diary of events.
- **Metrics**: numbers over time (requests per second, response time, memory use).
- **Alerts**: warn the right person when something crosses the limit, before users complain.

Whoever builds software that **stays live** learns quickly that launching is only the beginning.
`,
    ],
    [
      ["arq-deploy", ["Deploy", "Deploy"], ["Colocar uma nova versão do sistema no ar.", "Putting a new version of the system live."]],
      ["arq-ci", ["CI (integração contínua)", "CI (continuous integration)"], ["Um robô que compila e roda os testes a cada mudança enviada ao git.", "A robot that builds and runs the tests on every change sent to git."]],
      ["arq-cd", ["CD (entrega contínua)", "CD (continuous delivery)"], ["O robô que publica sozinho a nova versão quando os testes passam.", "The robot that publishes the new version by itself when the tests pass."]],
      ["arq-semver", ["Versionamento semântico", "Semantic versioning"], ["Numerar versões como maior.menor.correção: o maior pode quebrar, o menor adiciona, a correção conserta.", "Numbering versions as major.minor.patch: major may break, minor adds, patch fixes."]],
      ["arq-rollback", ["Rollback", "Rollback"], ["Voltar à versão anterior quando a nova dá problema.", "Going back to the previous version when the new one has problems."]],
      ["arq-featureflag", ["Feature flag", "Feature flag"], ["Um interruptor que liga ou desliga um recurso novo sem publicar outra versão.", "A switch that turns a new feature on or off without publishing another version."]],
      ["arq-observabilidade", ["Observabilidade", "Observability"], ["Conseguir saber o que um sistema no ar está fazendo, por logs, métricas e alertas.", "Being able to tell what a live system is doing, through logs, metrics and alerts."]],
    ],
  ),
  quiz("bk-arq-8-quiz", ["Quiz final: arquitetura e entrega", "Final quiz: architecture and delivery"], [
    choice(["Para começar um projeto novo, qual costuma ser a melhor escolha?", "To start a new project, which is usually the best choice?"], [["Um monólito simples", "A simple monolith"], ["Cem microsserviços", "A hundred microservices"], ["Nenhum código", "No code at all"], ["Só frontend", "Frontend only"]], 0, ["Microsserviços só pagam o custo quando há times e sistema grandes.", "Microservices only pay for their cost when there are large teams and systems."]),
    choice(["O que um balanceador de carga faz?", "What does a load balancer do?"], [["Reparte os pedidos entre várias cópias do backend", "Divides requests among several copies of the backend"], ["Criptografa o banco", "Encrypts the database"], ["Traduz o site", "Translates the site"], ["Compila o código", "Compiles the code"]], 0, ["Por isso o backend precisa ser sem estado.", "That is why the backend must be stateless."]),
    choice(["Qual o risco de um cache?", "What is the risk of a cache?"], [["Entregar dados desatualizados", "Delivering stale data"], ["Deixar o sistema mais lento sempre", "Always making the system slower"], ["Apagar o banco", "Deleting the database"], ["Não há risco", "There is no risk"]], 0, ["O cache guarda uma cópia; a original pode ter mudado.", "The cache keeps a copy; the original may have changed."]),
    choice(["O que a integração contínua (CI) faz a cada mudança?", "What does continuous integration (CI) do on every change?"], [["Compila e roda os testes automaticamente", "Builds and runs the tests automatically"], ["Apaga o código antigo", "Deletes the old code"], ["Desliga o servidor", "Turns the server off"], ["Cobra o cliente", "Charges the customer"]], 0, ["Se falhar, a mudança não entra.", "If it fails, the change does not get in."]),
    choice(["Na versão ¦2.4.1¦, qual número muda quando a mudança PODE quebrar quem usa?", "In version ¦2.4.1¦, which number changes when the change CAN break its users?"], ["O primeiro (2)", "O segundo (4)", "O terceiro (1)", "Nenhum", ], 0, ["Maior.menor.correção: o maior sinaliza quebra.", "Major.minor.patch: the major signals a break."]),
    choice(["Qual destes NÃO é um dos pilares da observabilidade?", "Which of these is NOT a pillar of observability?"], ["Logs", "Métricas", "Alertas", "Papel de parede"], 3, ["Logs, métricas e alertas.", "Logs, metrics and alerts."]),
  ], 24),
  prog(
    "bk-arq-8-cache",
    ["Um cache LRU", "An LRU cache"],
    55,
    [r`Implemente um cache com capacidade ¦c¦ e a regra **LRU**: quando estiver cheio e entrar uma chave nova, sai a que está há mais tempo sem ser usada (tanto ler quanto escrever contam como uso). Leia ¦c¦, depois ¦n¦ e depois ¦n¦ comandos: ¦PUT chave valor¦ (guarda ou atualiza, sem imprimir nada) e ¦GET chave¦ (mostre ¦hit valor¦ se a chave estiver no cache, ou ¦miss¦).`, r`Implement a cache with capacity ¦c¦ and the **LRU** rule: when it is full and a new key comes in, the one that has gone longest without being used leaves (both reading and writing count as use). Read ¦c¦, then ¦n¦ and then ¦n¦ commands: ¦PUT key value¦ (stores or updates, printing nothing) and ¦GET key¦ (print ¦hit value¦ if the key is in the cache, or ¦miss¦).`],
    ["Duas listas paralelas (chaves e valores) com o mais antigo no começo. A cada uso, remova a chave e coloque no fim.", "Two parallel lists (keys and values) with the oldest at the front. On every use, remove the key and append it at the end."],
    [r`cap = int(input())
n = int(input())
chaves: list[str] = []
valores: list[str] = []
for i in range(n):
    p = input().split()
    if p[0] == "PUT":
        # guarde (ou atualize) e remova o mais antigo se passou da capacidade
        pass
    else:
        # GET: hit com o valor, ou miss
        print("miss")
`, r`cap = int(input())
n = int(input())
chaves: list[str] = []
valores: list[str] = []
for i in range(n):
    p = input().split()
    if p[0] == "PUT":
        # store (or update) and remove the oldest if over capacity
        pass
    else:
        # GET: hit with the value, or miss
        print("miss")
`],
    ["2\n7\nPUT a 1\nPUT b 2\nGET a\nPUT c 3\nGET b\nGET a\nGET c\n", "1\n4\nPUT x 10\nGET x\nPUT y 20\nGET x\n", "3\n6\nPUT a 1\nPUT b 2\nPUT c 3\nGET a\nPUT d 4\nGET b\n"],
  ),
]);
