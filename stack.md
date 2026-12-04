# Stack do ButureBlocks: onde tudo mora e como atualizar

Documento de referência para retomar o trabalho em outra conversa. Resume o que existe, onde está hospedado e os comandos de cada tarefa. Atualize este arquivo quando algo mudar.

## Visão geral

| Peça | Onde | Observação |
|---|---|---|
| App (código) | https://github.com/pedrobuture-ship-it/butureblocks (**público**) | pasta local `~/Projects/cbuture` |
| Site (código) | https://github.com/pedrobuture-ship-it/ccompilersite (**privado**) | pasta local `~/Projects/sitecbuture` |
| Site (no ar) | https://cbuture.bmfactorycode.com.br e https://ccompilersite.bm-video-storage.workers.dev | Cloudflare (Workers com arquivos estáticos) |
| Instaladores | Releases do repositório do app | gerados pelo GitHub Actions ao empurrar uma tag `vX.Y.Z` |
| Atualização automática do app | `releases/latest/download/latest.json` do repositório do app | lido pelo atualizador do Tauri |

Conta GitHub: `pedrobuture-ship-it` (logada no `gh`). Chave Pix de apoio (aleatória): `853777c5-b781-47fc-97b7-9238093c640f` (constante `AUTHOR.pix` em `src/lib/about.ts`, mostrada em Sobre, no README e no site). Contato do autor no app e no site: GitHub `pedrobuture-ship-it`, e-mail `pedrobuture@gmail.com`.

## 1. O app (repositório `butureblocks`)

Tauri 2 (Rust) + React 19 + TypeScript + CodeMirror 6. IDE de C e de Assembly x86-64 (sintaxe Intel) para iniciantes, para Windows e Linux. Visual inspirado no Xcode, em azul, com modo claro e escuro.

Mapa rápido:
- Gamificação das trilhas: regras puras em `src/learn/game.ts` (níveis, cadeados, sequência, revisão), conquistas em `src/learn/achievements.ts`, desafio e revisão (quizzes montados na hora) em `src/learn/synthetic.ts`, estado salvo em `src/store/progress.ts` (chave `buture.progress.v2`, migra a v1) e telas em `src/learn/Gamify.tsx`.
- Trilhas de estudo em inglês: `src/learn/en.json` (por id do item, aplicado por `src/learn/localize.ts`). Ao criar ou mudar um item, atualize o JSON; o teste `localize.test.ts` falha se faltar tradução.
- `src/` interface (React): `hud/` barra, painéis, diálogos; `editor/` editor e abas; `panels/` painel de baixo; `store/` estado (zustand); `learn/` trilhas de estudo (C, `learn/asm/` e `learn/py/`: Algoritmos, Python por baixo, POO, IA e ML; conteúdo em `content/`, soluções em `solutions/`, saídas esperadas em `expected.json`, gerado com `PY_GEN=1 npx vitest run src/learn/py/py.test.ts`); `asm/` e `errors/` suporte ao Assembly; `py/` tradutor Python → C (lexer, parser, `translate.ts`, runtime em C `buture_py.h`, modelos e testes diferenciais contra o CPython); `debug/` depurador (GDB/MI); `lib/` utilitários (sons, atalhos, i18n…).
- Modo SQL: `src/sql/` (`CodeMode "sql"`, abas `*.sql` e `*.mer`). PostgreSQL 17 via PGlite (`@electric-sql/pglite`) num Web Worker (`worker.ts`, `client.ts`; o tempo limite encerra e recria o worker, porque `statement_timeout` não interrompe laços infinitos no PGlite). `core.ts` executa e lê o catálogo, `seeds.ts` os bancos fictícios determinísticos, `split.ts` divide instruções, `grade.ts` corrige por comportamento (variantes de base, sondas, regras, plano), `store.ts`/`actions.ts` o estado e as ações, `SqlWork.tsx`/`ResultPane.tsx`/`SchemaPane.tsx`/`PlanTree.tsx` a tela. `er/`: `mer.ts` (texto `.mer`), `map.ts` (MER → lógico → DDL), `ChenDiagram.tsx`, `CrowDiagram.tsx`, `ModelWork.tsx`, `norm.ts` (fecho, chaves, formas normais, síntese 3FN) e `NormView.tsx`. `tx/`: `model.ts` (simulador de MVCC e isolamento, com SSI simplificado) e `TxView.tsx`. `content/` as trilhas `sql-bd`, `sql-sgbd` e `sql-modelagem`; `content.test.ts` roda no PGlite a solução de todo exercício (tem de passar) e o enunciado inicial (tem de falhar). Testes do modo: `npx vitest run src/sql` (cerca de 10 s; sobe o PGlite em Node). Para acrescentar: `sq(id, "query"|"dml"|"ddl"|"access"|"plan", título, xp, {db, brief, hint, starter, solution, ...})`, `tx(...)` ou `norm(...)` em `src/sql/content/`; `mer: true` para respostas em `.mer`.
- Modo Circuitos: `src/circ/` (`CodeMode "circ"`, aba com `mode:"circ"`, nome `*.cir`, e `doc` é o texto do circuito). `sim/` motor MNA (`linalg.ts` LU real e complexa, `engine.ts` dispositivos, `spicetext.ts` netlist de texto, com `Y` para o regulador); `calc.ts` a calculadora usada só nas conferências dos exercícios (`evalSheet`/`evalLine`; o caderno em si não calcula nada, de propósito, e `evalAnswer` aceita só um número), `num.ts` números de engenharia; `catalog.ts` componentes e modelos; `doc.ts` formato `.cir` (`NOME TIPO x,y rNN valor chave=valor`, `W x1,y1 x2,y2`, `@rótulo x,y`, `.tran`, `.ac`; fios e pinos em coordenadas de grade, rótulos de mesmo nome ligam nós) e `buildNetlist`; `session.ts` o que as conferências leem (`v()`, `i()`, `vt()`, `gain()`, `f3db()`, `freq()`…); `Bench.tsx` o editor, `Notebook.tsx`/`Ink.tsx` o caderno digitado e a caneta (anotações em `buture.circ.notes.<id>` no localStorage), `CircWork.tsx` as duas metades, `CircuitView.tsx` o painel do exercício, `exercise.ts` sorteio e correção; `content/` as trilhas `circ-eletrica`, `circ-ele1`, `circ-ele2` (ajudantes `lay.ts`/`topo.ts` desenham circuitos na grade; `content.test.ts` simula todos os exercícios em 30 sorteios e confere as soluções de projeto e conserto). Para acrescentar um exercício: `circ(id, "analyze"|"design"|"fix", título, xp, {brief, hint, cir, vars, asks|checks, solution})` em `src/circ/content/`. O modo não usa compilador (`build`/`debug` voltam cedo).
- Biblioteca (livros): `src/library/` (`books.ts` monta os livros como `Track`s `bk-so`, `bk-arq`, `bk-rd`, `bk-es`, `bk-lg` e `bk-cy` (Cibersegurança, 10 capítulos, ícone `shield`) e os itens `bk-*` entram em `ALL_TRACKS`/`ITEMS`, então XP, nível, revisão e exportação funcionam como nas trilhas; `content/` os capítulos, `solutions*.ts` as soluções de referência das atividades, `expected.json` gerado com `LIB_GEN=1 npx vitest run src/library/library.test.ts`; `Library.tsx`/`BookCover.tsx`/`library.css` a interface; `state.ts` guarda o marcador de leitura em `buture.library.v1`). Atalho `Ctrl+Shift+L`. A única animação é o virar de página (`.lib-back[data-anim="on"] .page.turn-*`), por exceção à regra de nenhuma animação; evite `backdrop-filter` e animações na estante (ficaram travadas no WebKitGTK). Use classes com prefixo `lib-` quando o nome for genérico (`.activity` colidiu com a barra central).
- `src-tauri/src/` Rust: `compile.rs`, `asm.rs`, `debugger.rs`, `runner.rs` (terminal/PTY), `sfx.rs` (sons no Linux), `toolchain.rs` (GCC no Windows).
- `src-tauri/runtime/` biblioteca Buture em Assembly (`rt_linux.s`, `rt_win.s`).
- `sitecbuture/` cópia do site mais os scripts do trailer (veja a seção 3).
- `plano.md`, `planosite.md` e este `stack.md` são documentação. `designnovo.md` e `plano.md` ficam **fora do git** (`.git/info/exclude`).

### Ambiente de desenvolvimento (Linux/Arch com Omarchy)
```bash
cd ~/Projects/cbuture
eval "$(mise env)"            # Node e Rust vêm do mise
npm run check                 # tsc + eslint + vitest
(cd src-tauri && cargo test)
npx tauri dev                 # app com hot reload
```
O Hyprland desta máquina usa a configuração em Lua (`hyprctl eval`/`dispatch` recebem código Lua).

### Teste do app real (roteiro de autoteste)
```bash
VITE_SELFTEST=1 npx tauri build --debug --no-bundle     # build com o roteiro
# executar: BUTURE_SELFTEST=<pasta vazia> WEBKIT_DISABLE_DMABUF_RENDERER=1 ./src-tauri/target/debug/butureblocks
# só o modo SQL (liga o PGlite no WebKitGTK, consulta, EXPLAIN e confere um exercício): crie antes o arquivo vazio <pasta>/sqlonly
# a cada cena ele cria scene-<n> e espera ack-<n>; o resultado fica em <pasta>/result.txt ("TUDO OK")
```
- O autoteste usa o mesmo armazenamento local do app instalado: **feche o app instalado antes** (`pkill -x butureblocks`) e abra de novo depois.
- A checagem de velocidade de digitação oscila com a janela em primeiro ou segundo plano (de 5 a 30 ms); rode de novo antes de concluir que piorou.

### Instalar a versão local neste computador
```bash
npx tauri build --no-bundle
install -Dm755 src-tauri/target/release/butureblocks ~/.local/bin/butureblocks
# atalho: ~/.local/share/applications/butureblocks.desktop (usa WEBKIT_DISABLE_DMABUF_RENDERER=1)
```

### Regras do git neste projeto
- **Nada que cite o Claude** em commits ou no repositório, e **sem `Co-Authored-By`**. A identidade é a do usuário: `Pedro Buture <264222788+pedrobuture-ship-it@users.noreply.github.com>` (configurada em cada repositório).
- O `~` (HOME) é um repositório git: **nunca** commite fora das pastas dos projetos.
- Push com o helper do `gh`:
  ```bash
  git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push
  ```
- Fora do git por `.git/info/exclude`: `designnovo.md`, `plano.md`, `fotopedro.jpg`.

### Integração contínua
`.github/workflows/ci.yml` roda a cada push em `main`: `npm run check` e `cargo test`, em Ubuntu e Windows. **Confira o resultado** (`gh run list`): um erro de Windows já passou despercebido uma vez.

## 2. Publicar uma versão (instaladores)

1. Subir a versão em `package.json` (e `package-lock.json`, com `npm install --package-lock-only --offline`), `src-tauri/tauri.conf.json` e `src-tauri/Cargo.toml` (e `Cargo.lock`, com `cargo update -p butureblocks --offline`). O título do "Sobre" e a janela de atualização leem a versão do `package.json` na hora do build. Escrever `notas/vX.Y.Z.md` (português, `---`, inglês): o workflow falha sem ele.
2. Rodar os testes, commitar e dar push em `main`.
3. Criar a tag e empurrar: `git tag -a vX.Y.Z -m "ButureBlocks X.Y.Z" && git push origin vX.Y.Z`.
4. O workflow `release.yml` gera, em Linux e Windows: `.exe` (NSIS), `.msi`, `.AppImage`, `.deb`, `.rpm`, os arquivos `.sig` e o `latest.json`. Leva uns 7 minutos. Acompanhe com `gh run list --workflow Release`.

Assinatura do atualizador:
- Chave privada em `~/.tauri/c-buture.key` (**sem senha**; nunca coloque em commit). Está cadastrada como secret `TAURI_SIGNING_PRIVATE_KEY` no GitHub. A chave pública está em `src-tauri/tauri.conf.json` (`plugins.updater.pubkey`).
- Se a chave for trocada, os apps já instalados deixam de aceitar atualizações.

O instalador NSIS usa a coruja: imagens `src-tauri/installer/sidebar.bmp` (164×314) e `header.bmp` (150×57), geradas por `scripts/installer-art.sh` (rsvg-convert + ImageMagick) e ligadas em `bundle.windows.nsis` no `tauri.conf.json`, junto com o seletor de idioma (PT/EN) e instalação só para o usuário. Só dá para ver no Windows, ao rodar o `.exe` de uma release.

Os instaladores do Windows **não são assinados** (aparece o aviso do SmartScreen; o site explica). Versões publicadas: 0.1.0, 0.1.1, 0.1.2, 0.1.3 (falhou no build do Windows, sem release), 0.1.4 (tour guiado, redimensionar o painel, terminal em tela cheia) 0.1.5 (novo logo da coruja, trilhas em inglês, apoio por Pix) 0.1.6 (site em dois idiomas, trailer em inglês, QR Code do Pix, depurador do Windows dentro do terminal do app) 0.1.7 (gamificação das trilhas) 0.1.8 (instalador do Windows com a coruja e seletor de idioma) **0.1.9** (modo Python: tradutor Python → C e as trilhas de Algoritmos, Python por baixo, IA e Machine Learning) 0.1.10 (classes no modo Python e a trilha de Programação Orientada a Objetos), 0.1.11 (janela de atualização com notas e progresso, procurar atualizações no menu, cores por modo: Python amarelo, Assembly roxo) **0.2.0** (o app passa a se chamar **ButureBlocks**; o identificador interno `dev.buture.cbuture` foi mantido para não perder o progresso, o `upgradeCode` do MSI e os pacotes deb/rpm trocam o C-Buture antigo, e o instalador do Windows desinstala o antigo em silêncio). **0.3.0** (a **Biblioteca**: livros de Sistemas Operacionais e Arquitetura de Software, com quizzes, atividades em Python, glossário e o mesmo XP das trilhas) **0.3.1** (corrige a barra central e o card de atividade, e deixa só a animação de virar página) **0.4.0** (os livros de **Redes** e de **Lógica Computacional**) **0.5.0** (o livro de **Engenharia de Software**, que completa a estante) e **0.6.0** (o modo **Circuitos**: caderno com caneta, bancada de arrastar e um simulador próprio; trilhas de Circuitos elétricos, Eletrônica 1 e Eletrônica 2) **0.6.1** (o caderno vira só rascunho, sem resultado por linha; as respostas são só números) **0.6.2** (limpar o caderno usa o diálogo do app) **0.7.0** (o livro de **Cibersegurança** na Biblioteca) e **0.7.1** (o modo **SQL**: PostgreSQL de verdade dentro do app, três trilhas, simulador de transações, normalização e modelo conceitual; logo com a cor de cada modo).

## 3. O site

### Onde está hospedado
- **Cloudflare, "Workers & Pages"**, projeto `ccompilersite` (um Worker com arquivos estáticos, **não** o Pages clássico). A conta é a do `pedrobuture@gmail.com`.
- Endereço do Cloudflare: https://ccompilersite.bm-video-storage.workers.dev
- Domínio próprio: **cbuture.bmfactorycode.com.br** (o domínio `bmfactorycode.com.br` usa o DNS do Cloudflare e está na mesma conta). Se o domínio não abrir logo depois de uma mudança, pode ser cache de "não existe" no DNS do roteador; teste com o DNS 1.1.1.1.
- O projeto está **ligado ao repositório `ccompilersite`**: cada push em `main` faz o Cloudflare publicar sozinho. O projeto antigo `c-buture.pages.dev` foi apagado.

### O que são os dois repositórios do site e do app

**1. `butureblocks` (público)**: o app. Contém também a pasta `sitecbuture/`, que guarda:
- uma cópia do site (`index.html`, `styles.css`, `app.js`, `assets/`);
- os scripts do trailer em `sitecbuture/trailer/` (`capture.sh`, `build_trailer.py`, `synth_music.py`), que dependem do app e por isso **não** vão para o repositório do site.

**2. `ccompilersite` (privado)**: só o site, o que vai para o ar.
```
ccompilersite/
  public/            o que o Cloudflare serve (index.html, styles.css, app.js, _headers, assets/)
  wrangler.jsonc     diz ao Cloudflare para servir só a pasta public/
  deploy.sh          publica à mão (npx wrangler deploy)
  README.md  LICENSE
```
**Cuidado:** nunca aponte o diretório de arquivos para a raiz do repositório: a pasta `.git` seria publicada junto (já aconteceu uma vez e foi corrigido).

### Como atualizar o site
1. Edite os arquivos em `~/Projects/sitecbuture/public/` (`index.html`, `styles.css`, `app.js`, imagens em `assets/`).
2. Teste localmente: `python3 -m http.server -d ~/Projects/sitecbuture/public 8080`.
3. Commit e push em `ccompilersite` (identidade e regras acima). O Cloudflare publica sozinho em cerca de um minuto.
   - Pressa ou o build do Cloudflare falhou? Publique à mão: `cd ~/Projects/sitecbuture && ./deploy.sh` (precisa de `npx wrangler login` uma vez).
4. **Mantenha as duas cópias iguais:** copie a mudança para o app e dê commit lá também:
   ```bash
   rsync -a --exclude _headers --exclude trailer --exclude LICENSE --exclude README.md ~/Projects/sitecbuture/public/ ~/Projects/cbuture/sitecbuture/
   # depois: git add/commit/push em ~/Projects/cbuture
   ```
   (e, se a mudança nasceu em `sitecbuture/`, faça o caminho inverso com `rsync` para `ccompilersite/public/`, **excluindo** `LICENSE`, `README.md` e `trailer`, que não vão para o ar).

**Os downloads não precisam de novo deploy.** O `app.js` do site consulta `api.github.com/repos/pedrobuture-ship-it/butureblocks/releases/latest` e monta os botões pelos nomes dos arquivos (`.exe`, `.msi`, `.AppImage`, `.deb`, `.rpm`). Basta publicar uma release nova. Sem versão ou sem resposta da API, os botões levam à página de versões.

### Idioma do site
O site detecta o idioma do navegador (português se começar com `pt`, senão inglês), tem o botão **PT/EN** na barra e guarda a escolha em `localStorage`. O português está no próprio HTML; o inglês fica em `i18n-en.js` (chave = `data-i18n`/`data-i18n-alt`). Ao criar ou mudar um texto no HTML, marque com `data-i18n="kN"` e acrescente a tradução em `i18n-en.js`. O trailer e as capturas em inglês são `assets/trailer-en.*`, `assets/trailer-poster-en.jpg` e `assets/shots-en/`.

### Trailer (vídeo do site)
Feito só com capturas do app real, ffmpeg e uma música sintetizada por script. Para refazer, a partir do repositório do app (passo a passo em `sitecbuture/README.md`):
```bash
VITE_SELFTEST=1 npx tauri build --debug --no-bundle
sitecbuture/trailer/capture.sh            # grava as cenas num monitor virtual do Hyprland (cursor some durante a gravação)
python3 sitecbuture/trailer/build_trailer.py   # gera mp4, webm, vtt e capa em sitecbuture/trailer/out/
```
Para o trailer em inglês, repita os dois comandos com `TRAILER_LANG=en` (a saída vai para `out-en/`) e copie os arquivos como `trailer-en.mp4`, `trailer-en.webm`, `trailer-en.vtt` e `trailer-poster-en.jpg`; as capturas em inglês viram `assets/shots-en/*.webp`. Depois copie `trailer.mp4`, `trailer.webm`, `trailer.vtt` e `poster.jpg` (como `trailer-poster.jpg`) para `assets/` nos **dois** repositórios. O roteiro das cenas está em `src/trailer.ts`. Nunca faça o vídeo ter zoom nas imagens paradas (treme). A saída fica em `sitecbuture/trailer/out/`, ignorada pelo git.

## 4. Licenças
- **Código:** PolyForm Noncommercial 1.0.0 (`LICENSE`), com o crédito obrigatório em `NOTICE`. Termo correto: "código aberto para estudo e uso não comercial", **não** "open source" (a OSI proíbe restringir uso comercial).
- **Textos, imagens, foto e trailer do site:** CC BY-NC 4.0.
- **Terceiros:** `THIRD-PARTY.md` (fontes Inter e JetBrains Mono são OFL; o GCC do Windows é baixado pelo app e não vai no instalador).

## 5. Outras contas e ferramentas
- **Cloudflare:** `npx wrangler` está logado por OAuth nesta máquina (`npx wrangler whoami`). Projetos de Pages clássico exigem `--force` na criação; o Worker do site já existe.
- **GitHub:** `gh` logado como `pedrobuture-ship-it`; secret `TAURI_SIGNING_PRIVATE_KEY` cadastrado no repositório do app.

## 6. Pendências e ideias em aberto
- Testar de verdade no Windows: o conserto do depurador (a 0.1.1 deixou de passar o programa por um shell) e a atualização automática 0.1.0 para 0.1.1.
- Sons de teclado gravados: nenhuma licença foi confirmada (as páginas do OpenGameArt bloquearam a leitura). Hoje os sons de digitação são gerados por código; veja o histórico da conversa para os candidatos.
- O texto do site não menciona ainda o depurador do Windows nem a versão; só mexer se quiser.
- Instalador do Windows sem assinatura de código (SmartScreen).
