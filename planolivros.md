# Plano: a Biblioteca (livros dentro do ButureBlocks)

## O pedido

- Um **botão de livro** na barra de cima, no espaço vazio **à direita do seletor C / Python / Assembly** (entre `ButureBlocks › C · 0.2.1 ⌄` e a pílula `main.c · Pronto`).
- Ao clicar, abre a **Biblioteca**: uma estante com livros.
- Livros com conteúdo agora, em **português e inglês**, didáticos e humanos:
  1. **Sistemas Operacionais**: Unix, BSD, Linux, Windows e servidores.
  2. **Arquitetura de Software**: API, REST, stack, backend, frontend, rotas do front, migrations no back e muitos termos técnicos.
- No meio dos livros: **quizzes** e **atividades** nas linguagens que o app já tem (C, Python, Assembly).
- Animações **prontas para receber mais livros** depois.
- Leitura **gamificada**.
- Só a capa (sem conteúdo, "Em breve"): **Redes**, **Engenharia de Software** e **Lógica Computacional**.

## Decisão que precisa de você: animações

Hoje o app tem uma regra explícita **"sem animações, em lugar nenhum"** (`src/styles.css`: `* { animation: none !important; transition: none !important }`). Para a Biblioteca ter animação, é preciso abrir uma exceção.

Recomendação: liberar **só dentro da Biblioteca** (o seletor `.library` desfaz a regra global), com uma opção nova em Configurações, "Animações na biblioteca" (padrão: ligada). Ela desliga sozinha quando o sistema pede menos movimento (`prefers-reduced-motion`). O resto do app continua sem animação.

## Como fica na tela

### Botão

- Ícone `LibraryBig` (lucide) logo depois do seletor de modo, no mesmo estilo dos `.tbtn`. Dica: "Biblioteca" / "Library".
- Um ponto pequeno no ícone quando há um capítulo começado e não terminado. Se o pontinho for demais, sai.
- Atalho: `Ctrl+Shift+L` nos dois esquemas de teclas (`keys.ts`).

### Biblioteca (estante)

- Ocupa a janela toda, por cima do editor (como um modal grande), e fecha com `Esc` ou com o X.
- Livros em **capas na estante**. Cada capa tem uma cor própria, ícone, título e subtítulo, **anel de progresso** (% lido), estrelas e XP ganho.
- Livros "Em breve" (Redes, Engenharia de Software, Lógica Computacional): capa em tons apagados, cadeado e uma faixa "Em breve". Ao clicar, a capa só balança e aparece "Em breve".
- No topo, um resumo do leitor: nível e XP (os mesmos das trilhas), capítulos lidos e sequência de dias.

### Leitor

- **Índice** à esquerda (capítulos e páginas, com ✓ no que já foi lido) e **página** no centro, com uma coluna confortável de ler (~70 caracteres).
- Navegação: botões ‹ › e as setas ← → do teclado; `Página 3 de 12 · Capítulo 2`.
- **Marcador**: reabrir um livro volta para a última página lida.
- Tipos de página:
  - **texto** (o Markdown que as trilhas já usam, com blocos de código coloridos);
  - **quiz** (o mesmo `QuizView` das trilhas: escolha, número, ordenar);
  - **atividade**: um exercício com testes. O botão "Fazer no editor" abre a aba no modo certo (o app troca para Python, C ou Assembly, e a cor muda junto), e "Voltar ao livro" retorna à página;
  - **termo**: cartão de glossário ("O que é uma migration?"), colecionável (ver gamificação).

## Animações (preparadas para mais livros)

Tudo em CSS, com variáveis por livro (`--book-color`, `--book-accent`), para que **um livro novo ganhe todas as animações sem código novo**. Arquivo próprio: `src/library/library.css`.

| Animação | Quando | Duração |
|---|---|---|
| `shelf-in` | a estante aparece; as capas sobem uma a uma | 40 ms de intervalo entre capas |
| `book-hover` | passar o mouse: a capa inclina em 3D e a lombada aparece | 150 ms |
| `book-open` | clicar: a capa gira no eixo Y (perspectiva) e vira o leitor | 450 ms |
| `page-turn-next` / `page-turn-prev` | trocar de página | 260 ms |
| `soon-shake` | clicar num livro "Em breve" | 300 ms |
| `stamp` | capítulo concluído: um carimbo "Lido ✓" com as estrelas | 400 ms |
| `xp-fly` | o "+15 XP" sobe até a barra de nível | 600 ms |
| `card-flip` | um termo novo entra no glossário (o cartão vira) | 400 ms |

Um componente `BookCover` desenha qualquer capa a partir do registro do livro, e `motion.ts` decide se anima (opção ligada, sem `prefers-reduced-motion`).

## Gamificação da leitura

Usa o **mesmo progresso das trilhas** (`useProgress`/`Game`), então a leitura conta para o nível, a meta do dia, a sequência de dias e as revisões.

- **XP por página lida**: uma página conta como lida ao chegar ao fim dela e avançar; quizzes e atividades valem mais.
- **Estrelas** nos quizzes e atividades, com as mesmas regras das trilhas (de primeira, sem dica).
- **Capítulo concluído**: carimbo, bônus de XP e as perguntas do quiz entram nas **revisões espaçadas** (1, 3, 7, 21 e 60 dias), como nas trilhas.
- **Glossário colecionável**: cada termo técnico explicado vira um cartão ("API", "REST", "kernel", "daemon", "migration"…). A estante mostra "32 de 60 termos". Os cartões ficam em Glossário (dentro da Biblioteca) para consulta rápida.
- **Selo do livro**: livro terminado ganha um selo dourado na capa.
- **Conquistas novas** (`achievements.ts`, grupo "leitura"):
  - Primeira página
  - Capítulo lido
  - Rato de biblioteca (5 capítulos)
  - Livro concluído
  - Bibliotecário (todos os livros disponíveis)
  - Colecionador (30 termos)
  - Leitura noturna (secreta: ler depois da meia-noite)
- O marcador e o glossário ficam no `Game` (com `migrate`), então **exportar e importar progresso** inclui a leitura.

## Os livros (conteúdo)

Mesmo formato das trilhas de Python: pares `[pt, en]` no próprio arquivo, `¦` para crase, textos curtos e conversados, com analogias do dia a dia e ligação com o que o aluno já viu no app ("lembra da pilha na trilha de Assembly?").

### Livro 1: Sistemas Operacionais (≈ 8 capítulos)

1. **O que é um sistema operacional**: hardware, kernel, espaço do usuário, chamadas de sistema. *Atividade (Assembly)*: um `write` direto com `syscall` (ligação com a trilha de Assembly).
2. **Unix**: Bell Labs, Thompson e Ritchie, o C nasceu para escrever o Unix; "tudo é arquivo", pipes, a filosofia de programas pequenos. *Quiz*.
3. **BSD**: Berkeley, a licença BSD, FreeBSD, OpenBSD (segurança), NetBSD (roda em tudo), e o macOS como parente. *Quiz*.
4. **Linux**: Linus em 1991, kernel × distribuição, GNU, distros (Debian, Arch, Fedora), gerenciadores de pacotes. Exemplo: o ButureBlocks é distribuído em `.deb`, `.rpm` e AppImage, e o capítulo explica por quê. *Quiz*.
5. **Windows**: do MS-DOS ao kernel NT, drivers, registro, caminhos com `\` e fim de linha `\r\n` (o bug que o próprio app já teve), WSL. *Atividade (Python)*: converter caminhos e finais de linha entre Windows e Unix.
6. **Processos e memória**: processo, thread, escalonador, memória virtual e paginação. *Atividades*: escalonador round-robin (Python) e substituição de páginas FIFO × LRU (C).
7. **Arquivos e permissões**: árvore de diretórios, inodes (de leve), `rwx` e `chmod 755`. *Atividade (C)*: converter `755` ↔ `rwxr-xr-x` com operações de bits.
8. **Servidores**: o que é um servidor, por que quase todos rodam Linux, SSH, portas, daemons e `systemd`, logs, nuvem e containers, só a ideia. *Quiz final*.

### Livro 2: Arquitetura de Software (≈ 8 capítulos)

1. **Cliente, servidor e a "stack"**: frontend, backend, banco de dados; o que é "full stack". E por que "stack" aqui não é a pilha da memória. *Quiz*.
2. **HTTP**: pedido e resposta, métodos (GET, POST, PUT, PATCH, DELETE), códigos de status (200, 201, 404, 500), cabeçalhos, JSON. *Atividade (Python)*: ler uma linha de requisição HTTP e responder com o status certo.
3. **API e REST**: o que é uma API, recursos e verbos, rotas como `/usuarios/42`, idempotência, versionamento (`/v1`), paginação. *Atividade (Python)*: um roteador que casa `/usuarios/:id` e extrai os parâmetros.
4. **Frontend**: HTML, CSS e JavaScript; componentes e estado; SPA; **rotas do front** (a URL muda sem recarregar a página). Exemplo: este app é React. *Quiz*.
5. **Backend**: camadas (rota → controller → serviço → repositório), validação, erros, logs. *Atividade (Python)*: separar um handler em camadas.
6. **Banco de dados e migrations**: tabelas, SQL básico, ORM; **migrations** (up/down, ordem, versionar o esquema junto com o código). *Atividade (Python)*: aplicar migrations em ordem e mostrar o esquema final; desfazer a última.
7. **Autenticação e segurança**: sessão × token, senha com hash, HTTPS, CORS, nunca confiar no cliente. *Quiz*.
8. **Arquiteturas e entrega**: monólito × microsserviços, fila, cache, escalar, deploy, CI/CD. Exemplo real: o GitHub Actions do ButureBlocks gera os instaladores sozinho. *Quiz final*.

**Glossário inicial**: ~60 termos (API, endpoint, rota, REST, JSON, HTTP, status, header, frontend, backend, stack, framework, biblioteca, ORM, migration, schema, CRUD, deploy, CI/CD, container, cache, fila, kernel, syscall, processo, thread, daemon, shell, distro, inode, permissão…).

### Capas "Em breve"

- **Redes** (cabos, IP, DNS, TCP/UDP)
- **Engenharia de Software** (requisitos, testes, git, revisão)
- **Lógica Computacional** (proposições, tabelas-verdade, álgebra booleana)

Só aparecem na estante, sem conteúdo. Cada uma é **uma linha no registro**: quando o conteúdo existir, basta trocar `status: "soon"` por `"available"`.

## Por dentro (código)

```
src/library/
  types.ts        Book, Chapter, Page (text | quiz | activity | term), Term
  books.ts        registro: BOOKS = [so, arquitetura, redes(soon), engsw(soon), logica(soon)]
  content/so.ts, content/arq.ts      conteúdo bilíngue
  solutions/      soluções de referência das atividades
  Library.tsx     estante + leitor + glossário
  BookCover.tsx   capa desenhada a partir do registro (cor, ícone, título)
  Reader.tsx      páginas, índice, navegação, marcador
  motion.ts       liga/desliga animações
  library.css     animações e estilos (exceção à regra global)
  library.test.ts conteúdo: ids únicos "bk-", PT e EN em tudo, quizzes ≥ 3 perguntas,
                  atividades com solução que passa (C pelo GCC, Python pelo tradutor + CPython, ASM pelo as)
```

- **Reaproveitar o que existe**: as páginas de quiz e atividade são `Item`s (`Quiz`, `Program`), então `getItem`, o fluxo de "abrir no editor e testar" (`learnRun`), as estrelas, o XP e as revisões funcionam sem duplicar nada.
- `tracks.ts`: `ITEMS` passa a incluir os itens dos livros. `modeOfItem` ganha o modo de cada atividade de livro, que diz se ela é C, Python ou Assembly.
- As trilhas na barra lateral **não** mostram os livros. A contagem do README separa "itens das trilhas" de "páginas dos livros".
- Estado da UI: `libraryOpen`, `libraryBook`, `libraryPage` em `useApp`; `bookmarks` e `terms` no `Game`.
- i18n: textos da interface em `i18n.ts` (PT e EN); conteúdo nos pares `[pt, en]`.
- Autoteste (`selftest.ts`): abrir a biblioteca, abrir o livro, virar a página, responder um quiz, voltar.

## Fases

- **Fase A (estrutura e visual)**: botão, estante com as 5 capas (2 com conteúdo de exemplo de 1 capítulo cada, 3 "Em breve"), leitor, marcador, animações, opção de desligar animações. Testes de estrutura.
- **Fase B (gamificação)**: XP por página, carimbo de capítulo, `xp-fly`, glossário colecionável, conquistas, revisões, exportar/importar.
- **Fase C (livro de Sistemas Operacionais)**: 8 capítulos, PT/EN, quizzes e atividades com soluções testadas.
- **Fase D (livro de Arquitetura de Software)**: 8 capítulos, PT/EN, quizzes e atividades com soluções testadas.
- **Fase E**: README, `stack.md`, site (um bloco "Biblioteca" e o FAQ), notas `notas/v0.3.0.md`, versão **0.3.0**, release e app local.

## Tamanho

- A e B: uma sessão (interface, animações e integração com o progresso).
- C e D: o grosso do trabalho é **escrever bem** dois livros em duas línguas (≈ 16 capítulos, ~60 termos, ~10 atividades). Uma sessão para cada livro.

## Para decidir antes de começar

1. A exceção de animações só dentro da Biblioteca (recomendado) ou animações no app todo?
2. A leitura conta para o **mesmo nível e XP** das trilhas (recomendado: um só progresso) ou a Biblioteca tem um nível próprio?
3. Versão: **0.3.0** (recomendado, porque é um recurso grande) ou 0.2.x.

## Andamento

- [x] Fase A: estrutura e visual (estante, leitor, capas, botão na barra, Ctrl+Shift+L)
- [x] Fase B: gamificação (mesmo XP das trilhas, carimbo, xp voando, glossário, 7 conquistas)
- [x] Fase C: livro de Sistemas Operacionais (8 capítulos)
- [x] Fase D: livro de Arquitetura de Software (8 capítulos)
- [x] Fase E: README, stack.md, site, notas e versão 0.3.0
- [x] Livros de Redes e Lógica Computacional (0.4.0); falta só Engenharia de Software

- [x] Livro **Engenharia de Software** (`bk-es`, 8 capítulos, 32 páginas, 74 termos), publicado na 0.5.0: a estante fica com os cinco livros e nenhum "Em breve".
