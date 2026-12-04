# Plano: modo SQL (Banco de Dados I e II, SGBD, Projeto e Modelagem)

> **Estado: implementado na 0.7.1** (as três trilhas, o simulador de transações, a normalização e o editor `.mer`). Pendências: o arrastar-e-soltar de uma paleta no `.mer` foi trocado por texto + diagrama ao vivo + arrastar entidades; o SERIALIZABLE do simulador é simplificado.


## O pedido

Um modo novo para ensinar **banco de dados e SQL** do zero, cobrindo as três disciplinas clássicas:

- **Banco de Dados I e II**: modelo relacional, criação de tabelas (DDL), manipulação de registros (DML) e consultas, das simples às complexas (filtros, agregação, JOINs, subconsultas, visões, CTEs, funções de janela, procedimentos e gatilhos).
- **Sistemas Gerenciadores de Banco de Dados (SGBD)**: como o PostgreSQL, o MySQL, o Oracle e o SQL Server funcionam por dentro e como se administram: controle de acesso, transações, índices e otimização de consultas.
- **Projeto e Modelagem de Banco de Dados**: transformar regras de negócio em diagramas (MER e DER) e traduzir esses modelos em scripts SQL que funcionam.

## A ideia em uma frase

Um **5º modo** no seletor (**C · Python · Assembly · Circuitos · SQL**). O editor abre arquivos `.sql`, o terminal vira uma **área de resultados** (grade, mensagens e plano de execução) e um **painel de esquema** mostra as tabelas. Tudo roda num **PostgreSQL de verdade, dentro do app**, compilado para WebAssembly. As respostas esperadas dos exercícios vêm do **próprio banco**, rodando a solução de referência, e nunca são escritas à mão. É a mesma regra dos livros (CPython) e dos circuitos (simulador).

## Decisões que precisam de você

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| 1 | **Motor** | (a) **PGlite**: PostgreSQL 17 em WebAssembly (Apache-2.0, v0.6), offline e igual no Windows e no Linux; (b) **SQLite** (sql.js no front ou rusqlite no Rust); (c) exigir um PostgreSQL instalado | **(a)**. O SQLite é leve, mas não tem `GRANT`/papéis, PL/pgSQL nem um `EXPLAIN` decente, e é frouxo com os tipos. Isso mataria metade da disciplina de SGBD. Ninguém deve precisar instalar nada (c). |
| 2 | **Dialeto ensinado** | (a) PostgreSQL como principal, com quadros "como é no MySQL / Oracle / SQL Server"; (b) SQL padrão "neutro" | **(a)**. Só o PostgreSQL executa; os outros aparecem em tabelas de equivalência (`LIMIT` × `TOP` × `FETCH FIRST`, `SERIAL` × `AUTO_INCREMENT` × `IDENTITY`, `||` × `CONCAT` × `+`) e em quizzes. |
| 3 | **Concorrência (transações simultâneas)** | O PGlite tem **uma conexão só**, então duas sessões de verdade não existem. (a) **Simulador didático de duas sessões** (T1 e T2 lado a lado, passo a passo); (b) deixar só a teoria | **(a)**. É assim que Silberschatz e Elmasri/Navathe ensinam: escalonamentos, bloqueios, anomalias e deadlock. No CI, os cenários do simulador são conferidos contra um PostgreSQL real. |
| 4 | **Notação dos diagramas** | MER conceitual em **Chen**, com cardinalidade (mín,máx) como no Heuser; DER lógico em **pé de galinha** | **As duas**, como nas disciplinas, com uma chave para alternar onde fizer sentido |
| 5 | **Como corrigir a modelagem** | (a) o enunciado fixa o **dicionário de dados** (nomes) e as regras de negócio viram **testes de comportamento** (inserções que devem passar ou falhar), mais checagens de estrutura; (b) comparar o desenho com um gabarito | **(a)**. Há vários modelos certos, e o gabarito rígido reprovaria vários deles. |
| 6 | **Bancos de exemplo** | Universos fictícios fixos, gerados de forma determinística | **Três**: **Loja** (clientes, pedidos, itens, produtos, categorias, funcionários com gerente: a base principal), **Escola** (alunos, disciplinas, turmas, matrículas: o N:N clássico) e **Clínica** (médicos, pacientes, consultas: datas e horários). Todos com nomes inventados. |
| 7 | **Banco próprio** | Cada aba `.sql` roda contra um banco escolhido na barra: `loja`, `escola`, `clinica`, `vazio` ou **`meu banco`** | `meu banco` fica salvo (IndexedDB) e exporta/importa um dump `.sql`. Os exercícios sempre partem da semente limpa. |
| 8 | **Cor do modo** | laranja `#ff7a3d` (as outras já foram: azul C, amarelo PY, roxo ASM, verde CIRC) | laranja, com o logo acompanhando, como nos outros modos |
| 9 | **Onde fica** | (a) 5º modo no seletor; (b) só como livro da Biblioteca | **(a)**: tem editor, motor, arquivos e trilhas próprias |

## Como fica na tela

### Exercício de consulta

```text
┌ BD I · 5.3 Junções externas ──────────────────────────────────────────────────┐
│ Liste todos os clientes e quantos pedidos cada um fez, inclusive quem nunca     │
│ comprou (0). Colunas: nome, pedidos. Ordene por pedidos desc, nome.             │
├──────── consulta.sql ──────────────────────────────┬──── Esquema (loja) ────────┤
│ 1  SELECT c.nome, COUNT(p.id) AS pedidos           │ ▾ clientes                 │
│ 2  FROM clientes c                                 │    🔑 id      integer      │
│ 3  LEFT JOIN pedidos p ON p.cliente_id = c.id      │    nome      text          │
│ 4  GROUP BY c.nome                                 │    cidade    text          │
│ 5  ORDER BY pedidos DESC, c.nome;                  │ ▾ pedidos                  │
│                                                    │    🔑 id   🔗 cliente_id   │
│                                                    │ ▸ itens  ▸ produtos        │
├─ Resultado ─ Mensagens ─ Plano ────────────────────┴────────────────────────────┤
│ nome (text)        │ pedidos (bigint)                       38 linhas · 2,1 ms  │
│ Ana Prado          │ 7                                                          │
│ Caio Mendes        │ 5                                                          │
├─────────────────────────────────────────────────────────────────────────────────┤
│ [▶ Executar Ctrl+Enter]   [Conferir]   [Restaurar banco]   [Dica]               │
└─────────────────────────────────────────────────────────────────────────────────┘
```

Depois de **Conferir**:

- ✓, ou um ✗ que explica **o que** difere, sem entregar a resposta:
  - "sua consulta devolveu 35 linhas e a esperada, 38; faltam 3, por exemplo `Rita Lopes | 0`";
  - "a coluna `pedidos` está certa até a linha 4; depois a ordem muda";
  - "faltou a coluna `nome`".
- Uma dica de conceito quando o erro é típico: "o `COUNT(*)` conta a linha do `LEFT JOIN` sem pedido; use `COUNT(p.id)`".
- Por fim, a consulta roda numa **base variante** (mesmo esquema, outros dados). Isso pega soluções "decoradas" (`WHERE id IN (3, 7)`), como o "Nova variação" dos circuitos.

### Área de resultados

- **Resultado**: grade com o tipo de cada coluna no cabeçalho, `NULL` com um visual próprio (diferente de texto vazio), rolagem virtual para muitas linhas e copiar como CSV ou Markdown.
- **Mensagens**: uma linha por instrução (`INSERT 0 3`, `CREATE TABLE`), com tempo e avisos (`NOTICE`).
- **Plano**: `EXPLAIN` em **árvore** (Seq Scan, Index Scan, Hash Join, Sort…), com custo estimado, linhas estimadas × reais e o nó mais caro destacado.
- Várias instruções no arquivo: **Executar** roda todas, `Ctrl+Enter` roda só a instrução do cursor (ou a seleção), e cada resultado ganha uma aba.

### Painel de esquema e diagrama automático

- Tabelas, visões, funções, índices e papéis, com tipos, 🔑 PK, 🔗 FK, `UNIQUE` e `NOT NULL`. Clicar insere o nome no editor.
- O **autocompletar** do editor usa o esquema real (`@codemirror/lang-sql`, dialeto PostgreSQL).
- Um botão **Diagrama** desenha o **DER do banco atual** (pé de galinha, layout automático, só leitura), lido do catálogo. Serve para entender uma base desconhecida antes de consultar.

### Editor de modelagem (arquivos `.mer`)

```text
┌ Paleta ──────────┬────────────── área de modelagem (grade) ─────────────┬ Propriedades ──┐
│ ▸ Conceitual     │                                                       │ Pedido         │
│   ▭ entidade     │   ┌─────────┐  (0,N)   ◇faz◇   (1,1)  ┌─────────┐     │ entidade forte │
│   ▭▭ fraca       │   │ Cliente │──────────◇───◇──────────│ Pedido  │     │ atributos:     │
│   ◇ relacion.    │   └─────────┘                          └─────────┘     │  ● numero (PK) │
│   ◯ atributo     │     ◯id  ◯nome  ◎telefones            ◯data ◌total    │  ○ data        │
│   △ especializ.  │                                                       │  ◌ total (der.)│
│ ▸ Lógico         │  [Conceitual | Lógico]   [→ Gerar lógico]  [→ SQL]    │                │
└──────────────────┴───────────────────────────────────────────────────────┴────────────────┘
```

## O motor

- **PGlite num Web Worker**, para a interface nunca travar. Ele só carrega quando a pessoa entra no modo SQL (alguns MB de WASM, por carregamento preguiçoso). O CSP do Tauri já libera `wasm-unsafe-eval`.
- **Restaurar a semente na hora**: cada banco de exemplo é criado uma vez e guardado como imagem do diretório de dados (`dumpDataDir` / `loadDataDir`). Restaurar é só recarregar essa imagem, sem rodar o script de novo.
- **Limite de tempo**: `statement_timeout` de alguns segundos (um CTE recursivo sem fim para sozinho). Se ainda travar, o worker é encerrado e recriado.
- **Erros humanos, em PT e EN**, a partir do SQLSTATE, com sugestões tiradas do catálogo:
  - `42703`: "a coluna `nome_cliente` não existe em `clientes`. Você quis dizer `nome`?";
  - `42803`: "`cidade` aparece no SELECT, mas não está no GROUP BY nem dentro de uma agregação";
  - `42P01` (tabela inexistente), `42601` (sintaxe, com a posição marcada no editor), `23505` (chave duplicada), `23503` (FK), `23502` (NOT NULL), `21000` (subconsulta com mais de uma linha), `22012` (divisão por zero), `40P01` (deadlock).
- Arquivos: `src/sql/` (`engine/worker.ts`, `engine/client.ts`, `seeds/*.ts`, `errors.ts`, `grade.ts`, `ResultPane.tsx`, `SchemaPane.tsx`, `PlanTree.tsx`, `TxSim.tsx`, `er/*`).

## Tipos de exercício

Ficam em `src/learn/types.ts`, ao lado de `lesson | program | quiz | lab | circuit`, num tipo `sql` com uma variante por `check`:

1. **`query`: escreva a consulta.** Compara o resultado do aluno com o da referência no mesmo banco:
   - mesmas colunas, com os nomes exigidos só quando o enunciado os pede;
   - linhas iguais como multiconjunto, ou na mesma ordem quando o enunciado pede `ORDER BY`;
   - números com tolerância, e `NULL` igual a `NULL`;
   - depois, a **base variante**.
   - Restrições opcionais ("sem subconsulta", "use JOIN", "sem DISTINCT") são conferidas pelas palavras do código, fora dos comentários e das strings.
2. **`ddl`: crie o esquema.** O catálogo (`information_schema` / `pg_catalog`) confere tabelas, colunas, famílias de tipo (qualquer inteiro serve onde se pede inteiro), PK, FK, UNIQUE, CHECK e NOT NULL. Também há **testes de comportamento**: "inserir pedido sem cliente deve falhar" e "o mesmo cliente com dois pedidos deve passar".
3. **`dml`: altere os dados.** Confere o **estado final** das tabelas (e a saída de `RETURNING`, se houver).
4. **`plan`: otimize.** Lê o `EXPLAIN (FORMAT JSON)`: "a consulta deve usar Index Scan em `pedidos`", "sem Seq Scan em `itens`", "custo abaixo de X". As bases desses exercícios são grandes (dezenas de milhares de linhas via `generate_series`, com `ANALYZE`), para os planos serem estáveis.
5. **`access`: controle de acesso.** O exercício roda **sondas** com `SET ROLE`: o que esse papel deve conseguir fazer e o que deve ser negado (`GRANT`, `REVOKE`, `ROW LEVEL SECURITY`).
6. **`tx`: transações**, no simulador de duas sessões. A pessoa prevê o resultado de um escalonamento ("o que T2 lê?", "quem espera?", "há deadlock?") ou monta um escalonamento que cause ou evite uma anomalia.
7. **`model`: modele.** No editor MER/DER, gera DDL e passa pelos testes de comportamento do item 2.
8. **`norm`: normalize.** Dadas as dependências funcionais, a pessoa calcula fecho, chaves candidatas e decomposição para 3FN ou FNBC. A correção é algorítmica, em TypeScript: forma normal, junção sem perda e preservação de dependências.
9. Teoria continua no `quiz` que já existe (`choice`, `num`, `order`).

XP igual ao das outras trilhas: acertar de primeira dá XP cheio, e "Ver resposta" dá 0.

## O simulador de transações (SGBD)

```text
┌ T1 (READ COMMITTED) ────────────┬ T2 (READ COMMITTED) ────────────┬ conta(id=1) ───┐
│ 1 BEGIN;                        │                                 │ saldo = 100    │
│ 2 SELECT saldo … → 100          │                                 │                │
│                                 │ 3 BEGIN;                        │                │
│                                 │ 4 UPDATE … saldo = 50   🔒 linha│ v2: 50 (T2)    │
│ 5 UPDATE … saldo = 80  ⏳ espera│                                 │                │
│                                 │ 6 COMMIT;                       │ v2 visível     │
│ 5 … continua: saldo = 80        │                                 │ ⚠ atualização  │
│ 7 COMMIT;                       │                                 │   perdida      │
└─────────────────────────────────┴─────────────────────────────────┴────────────────┘
 [◀ passo] [passo ▶]   Isolamento: [READ COMMITTED ▾] [REPEATABLE READ] [SERIALIZABLE]
```

- Um modelo pequeno, em TypeScript, das regras do PostgreSQL: **MVCC** (versões com `xmin`/`xmax` e quem vê qual versão), bloqueio de linha em escrita, espera, os três níveis de isolamento (com os erros de serialização do PostgreSQL em REPEATABLE READ e SERIALIZABLE) e o **grafo de espera** para o deadlock.
- O mesmo painel mostra a teoria clássica: escalonamento serial × serializável, **serializabilidade por conflito** (grafo de precedência) e **2PL**.
- Cada cenário da trilha tem o resultado conferido no CI contra um **PostgreSQL real** (serviço do GitHub Actions, com duas conexões de verdade). Localmente, esse teste é pulado se não houver servidor.

## Modelagem: MER, DER e o formato `.mer`

Como no `.cir`, o **texto é o modelo**. O editor de arrastar só lê e escreve esse texto, o que facilita escrever o conteúdo das trilhas e testar.

```text
# Loja: modelo conceitual
entidade Cliente   (id PK, nome, email UNICO, telefones MULTI, endereco(rua, numero, cidade))
entidade Pedido    (numero PK, data, total DERIVADO)
entidade Produto   (codigo PK, nome, preco)
fraca    Item      (seq PK_PARCIAL, quantidade) dono Pedido
rel faz      Cliente (0,N) -- Pedido (1,1)
rel contem   Pedido  (1,N) -- Produto (0,N)  [quantidade, preco_unit]
espec Pessoa -> Cliente, Funcionario  total disjunta
@pos Cliente (2,3)   # posições do desenho
```

- **Conceitual (Chen)**: entidade (forte e fraca), atributo (simples, composto, **multivalorado**, **derivado**, chave), relacionamento (com atributos, binário e ternário, autorrelacionamento), cardinalidade (mín,máx), **especialização/generalização** (total/parcial, disjunta/sobreposta) e agregação.
- **Lógico (pé de galinha)**: tabelas, colunas, PK, FK e as linhas com o símbolo de cardinalidade.
- **Mapeamento conceitual → lógico passo a passo**, mostrando qual regra foi aplicada: N:N vira tabela associativa; multivalorado vira tabela; composto vira colunas; 1:1 escolhe o lado; e as três estratégias de especialização (uma tabela, uma por subclasse, só as subclasses). Num exercício, a pessoa faz o mapeamento à mão; fora dele, pode ver o app fazer.
- **Lógico → DDL PostgreSQL**, e o caminho de volta (DDL → diagrama) é o diagrama automático do painel de esquema.
- **Normalização**: tabela de dependências funcionais, cálculo do fecho, chaves candidatas, teste de 1FN/2FN/3FN/FNBC e decomposição guiada.
- Exporta PNG/SVG do diagrama.

## As trilhas

Em **português e inglês**, no esquema bilíngue (`[pt, en]` lado a lado). Mais ou menos **80 itens**.

### 1. Banco de Dados I e II (~32 itens)

1. **Dados, SGBD e o modelo relacional**: tabela, linha, coluna, domínio, chave primária, chave estrangeira e `NULL`. Primeira consulta: `SELECT * FROM produtos`.
2. **SELECT básico**: projeção, apelidos, `DISTINCT`, expressões, `ORDER BY`, `LIMIT/OFFSET`.
3. **Filtros**: `WHERE`, `AND/OR/NOT`, `BETWEEN`, `IN`, `LIKE/ILIKE`, `IS NULL` e a lógica de três valores ("por que `= NULL` não acha nada?").
4. **Funções**: texto, números, datas (`date_trunc`, `extract`, intervalos), `CASE`, `COALESCE`, `NULLIF`, conversão de tipos.
5. **Agregação**: `COUNT/SUM/AVG/MIN/MAX`, `GROUP BY`, `HAVING`, e o erro `42803` explicado.
6. **Junções**: `INNER`, `LEFT/RIGHT/FULL`, `CROSS`, autojunção (funcionário → gerente), junção de 3+ tabelas e anti-junção ("clientes que nunca compraram").
7. **Subconsultas**: escalares, `IN`, `EXISTS`, correlacionadas, na cláusula `FROM`, `ANY/ALL`.
8. **Conjuntos**: `UNION [ALL]`, `INTERSECT`, `EXCEPT`.
9. **Álgebra relacional**: σ, π, ⋈, ∪, −, ×, ρ e divisão. Um mini-interpretador traduz a expressão para SQL e roda no banco, para ver que são a mesma coisa.
10. **DDL**: `CREATE TABLE`, tipos, `PRIMARY KEY`, `FOREIGN KEY` (com `ON DELETE`), `UNIQUE`, `CHECK`, `DEFAULT`, identidade, `ALTER TABLE` e `DROP`.
11. **DML**: `INSERT` (vários valores e `INSERT … SELECT`), `UPDATE` com junção, `DELETE`, `RETURNING`, `ON CONFLICT` (upsert) e transação simples (`BEGIN/COMMIT/ROLLBACK`).
12. **BD II, visões**: `CREATE VIEW`, visão atualizável e visão materializada.
13. **BD II, CTEs**: `WITH`, e o `WITH RECURSIVE` para hierarquias (organograma, categorias).
14. **BD II, funções de janela**: `ROW_NUMBER`, `RANK`, `LAG/LEAD`, soma acumulada, `PARTITION BY` e top-N por grupo.
15. **BD II, programação no banco**: funções SQL e PL/pgSQL, procedimentos, **gatilhos** (auditoria, estoque) e as regras de negócio que ficam no banco.
16. **BD II, além do básico**: `JSONB`, arrays, `GROUPING SETS/ROLLUP` e busca textual (só uma apresentação).

Exemplo de exercício: "Mostre, para cada categoria, o produto mais vendido em 2025 (empates aparecem juntos)". Ele combina junção, agregação e `RANK()`, e roda também na base variante.

### 2. Sistemas Gerenciadores de Banco de Dados (~24 itens)

1. **Arquitetura de um SGBD**: processos, memória compartilhada (buffer), catálogo, analisador → planejador → executor. Como o PostgreSQL, o MySQL (InnoDB), o Oracle e o SQL Server se organizam.
2. **Armazenamento**: páginas de 8 kB, heap, tuplas, TOAST, e o **MVCC** visto de dentro (`xmin`, `xmax`, `ctid`) com consultas de verdade no PGlite. Também `VACUUM` e inchaço.
3. **Índices**: B-tree (desenho da árvore), hash, GIN e GiST (só apresentação), compostos (a ordem das colunas importa), parciais, de expressão, de cobertura (`INCLUDE`), e quando o índice **não** é usado.
4. **Plano de execução**: `EXPLAIN` e `EXPLAIN ANALYZE`, a árvore de nós, custo, estatísticas (`pg_stats`) e seletividade.
5. **Otimização**: algoritmos de junção (nested loop, hash, merge), reescrever consultas (`EXISTS` × `IN`, evitar função na coluna filtrada), paginação por chave e `ANALYZE`. Exercícios `plan`.
6. **Transações e ACID**: atomicidade, consistência, isolamento e durabilidade, `SAVEPOINT`.
7. **Concorrência**: anomalias (leitura suja, não repetível, fantasma, atualização perdida, *write skew*), níveis de isolamento, bloqueios, 2PL, MVCC × bloqueio e deadlock. Tudo no **simulador**.
8. **Recuperação**: WAL, checkpoint, falhas, *redo/undo*, backup lógico (`pg_dump`) × físico e recuperação a um ponto no tempo (conceito).
9. **Controle de acesso**: usuários e papéis, `GRANT/REVOKE`, privilégios por coluna, visões como barreira, **segurança por linha (RLS)** e o princípio do menor privilégio. Exercícios `access`.
10. **Dialetos e ferramentas**: quadro PostgreSQL × MySQL × Oracle × SQL Server (tipos, autoincremento, paginação, concatenação, data atual, procedimentos), e quando escolher cada um.

### 3. Projeto e Modelagem de Banco de Dados (~24 itens)

1. **Do problema ao modelo**: requisitos, regras de negócio, minimundo e níveis conceitual → lógico → físico.
2. **MER**: entidades e atributos (todos os tipos), identificador.
3. **Relacionamentos**: grau, cardinalidade (mín,máx), participação total/parcial, autorrelacionamento, ternário, relacionamento com atributo.
4. **Entidade fraca, especialização/generalização e agregação.**
5. **Do MER ao modelo lógico**: as regras de mapeamento, uma por exercício.
6. **DER e o modelo físico**: tipos, restrições, índices e dicionário de dados.
7. **Normalização**: anomalias de inserção, atualização e exclusão; dependência funcional; 1FN, 2FN, 3FN, FNBC (e 4FN, apresentada); exercícios `norm`.
8. **Desnormalização consciente**: quando e por quê (relatórios, campos calculados), e os riscos.
9. **Do modelo ao script**: gerar o DDL, carga de dados de teste e as consultas que respondem às perguntas do negócio.
10. **Projeto final**: um caso completo (por exemplo, uma clínica veterinária fictícia) com regras de negócio → MER → DER → script → carga → 5 consultas de negócio. O corretor roda tudo no banco, e o projeto é o último item da trilha, com XP maior.

## O que muda no app (pontos de atenção)

- `CodeMode` ganha `"sql"`: `lib/modes.ts` (extensões `.sql` e `.mer`), `TabBar` (ícone "SQL"), `StatusBar` ("PostgreSQL 17 · WASM" e o banco atual), `MenuBar` (o menu Executar continua: Executar e Executar instrução), `Inspector`, filtros do diálogo de arquivos em `store/actions.ts`, `tour/flow.ts` e `selftest.ts`.
- Cor do modo em `xcode.css`, incluindo as variáveis do logo (`--logo-a`…) que acabaram de entrar.
- `learn/tracks.ts`: `SQL_TRACKS`, `SQL_IDS` e `modeOfItem`.
- **Exportar progresso**: inclui os arquivos `.mer` dos exercícios e, opcionalmente, o dump de `meu banco`.
- `en.json` e o teste de localização: as mesmas armadilhas da Biblioteca (sem `//` fora de comentários; em SQL, o comentário é `--`, então o `commentCount` precisa conhecer esse marcador).
- Tamanho do instalador: cresce alguns MB por causa do WASM do PostgreSQL.
- Site e README: o quinto modo.

## Testes

- **Cada exercício**:
  - a solução de referência passa;
  - o código inicial falha;
  - uma solução "decorada" (valores fixos) falha na base variante.
  - Tudo no vitest, com o PGlite rodando no Node.
- **Instantâneos**: os resultados esperados são gerados pelo motor (`SQL_GEN=1`, como o `LIB_GEN`) e guardados em `expected.json`. Assim, uma atualização do PGlite que mude algum resultado aparece no teste.
- **Erros**: um teste por SQLSTATE mapeado, nas duas línguas.
- **Corretor**: ordem, NULL, tolerância, colunas a mais e a menos, e as mensagens de diferença.
- **`.mer`**: ler/escrever sem perda, cada regra de mapeamento e o DDL gerado executando no PGlite.
- **Normalização**: casos clássicos dos livros (fecho, chaves, decomposição).
- **Simulador de transações**: cenários conferidos contra um PostgreSQL real no CI.
- `npm run check` completo antes de cada release.

## Fases

0. **Pré-teste (1 a 2 dias)**:
   - PGlite no WebKitGTK (Linux) e no WebView2 (Windows), dentro de um worker, conferindo tempo de partida, memória e `dumpDataDir/loadDataDir`;
   - `EXPLAIN ANALYZE`;
   - **se `SET ROLE` aplica mesmo os privilégios** no modo de usuário único do PGlite.
   - Se algo falhar, ajustamos o plano antes de começar (ver Riscos).
1. **0.8.0: motor + modo SQL + Banco de Dados I**:
   - worker, editor `.sql` com autocompletar, grade, mensagens, painel de esquema, erros PT/EN;
   - bancos de exemplo, `meu banco`, corretor `query/ddl/dml`;
   - capítulos 1–11 da trilha 1.
2. **0.9.0: Banco de Dados II + SGBD**:
   - capítulos 12–16 da trilha 1;
   - árvore do `EXPLAIN`, exercícios `plan` e `access`;
   - simulador de transações e trilha 2 completa;
   - diagrama automático do esquema.
3. **0.10.0: Projeto e Modelagem**:
   - editor MER/DER, formato `.mer`, mapeamento, normalização e DDL gerado;
   - trilha 3 e projeto final.

## Riscos

- **PGlite no WebKitGTK**: WASM grande, memória e workers. É o primeiro item do pré-teste. Plano B: SQLite (rusqlite embutido no Rust), com a trilha de SGBD reduzida (sem papéis e sem PL/pgSQL, e com o plano mais simples).
- **Privilégios no modo de usuário único**: se o `SET ROLE` não barrar acessos de verdade, os exercícios `access` conferem os `GRANT`s pelo catálogo (`has_table_privilege`), em vez de tentar o acesso.
- **Concorrência simulada pode divergir do PostgreSQL real**: por isso os cenários são conferidos no CI contra um servidor de verdade.
- **Corretor rígido demais** (ordem de colunas, apelidos, arredondamento): comparação normalizada, tolerância e mensagens que dizem exatamente o que difere. Os nomes de coluna só são exigidos quando o enunciado os pede.
- **Modelagem tem várias respostas certas**: correção por comportamento, não por desenho.
- **Volume de conteúdo** (~80 itens bilíngues): dividido em três releases, como foram os circuitos.
- **Partida lenta do motor**: carregamento preguiçoso ao entrar no modo, aquecido em segundo plano, com imagens prontas das sementes.
