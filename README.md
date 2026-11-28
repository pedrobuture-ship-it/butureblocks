# C-Buture

IDE de **C para iniciantes** — o espírito do Code::Blocks, só que moderna: compilador embutido, erros traduzidos para português, depurador visual e um visual limpo em azul e branco, **modo claro e escuro**, sem animações. Windows e Linux.

Stack: **Tauri 2 (Rust) + React + TypeScript**, CodeMirror 6, xterm.js + PTY real (`portable-pty`), GDB/MI.

## Recursos
- **F9** compila e roda. Terminal interativo real (`scanf`, `Ctrl+C`, cores).
- **Erros em linguagem simples** (PT/EN): ~40 regras sobre as mensagens do GCC, com dicas e sublinhado na linha. Checagem de sintaxe ao digitar (`gcc -fsyntax-only`).
- **Formatador** (clang-format em WebAssembly, sem instalar nada): `⇧Alt+F` ou Executar › Formatar código. Só mexe em espaços (se mexesse em outra coisa, recusa), vira um passo de desfazer e os breakpoints acompanham as linhas. Formata só a seleção, se houver uma. 3 estilos (C-Buture, K&R, Allman), "formatar ao salvar" opcional e um `.clang-format` do projeto, se existir, vence.
- **Modo arquivo único** (sem "projeto" obrigatório) e **modo projeto**: abra uma pasta e todos os `.c` são compilados juntos.
- **Depurador** (GDB): breakpoints na margem, `F10` próxima linha, `F11` entrar, `⇧F11` sair, variáveis, pilha, **mapa de memória** (arrays, structs, ponteiros → variável apontada), explicação de `SIGSEGV`.
- **Trilhas de estudo** (134 itens, todas abertas): **Algoritmos**, **Estrutura de Dados 1**, **Estrutura de Dados 2** e **Análise de Algoritmos**. Aulas, quizzes, exercícios com testes automáticos (programas, funções com um `main` escondido, arquivos, detector de vazamento de memória e limite de tempo) e laboratórios que medem o crescimento do seu código e desenham o gráfico. XP e ranks.
- **Perfil do programa**: tempo, memória (pico, Linux), código de saída, nível de ameaça (avisos).
- 10 modelos de código, autocompletar com snippets e `#include`, abas, autosave, sessão restaurada.
- **Claro, escuro ou seguir o sistema** (Configurações › Aparência). Nenhuma animação. Sons opcionais.

## Compilador
| Sistema | Como é encontrado |
|---|---|
| Linux | `gcc`, `cc` ou `clang` do sistema (e `gdb`). Se faltar, o app mostra o comando da sua distro. |
| Windows | Baixa o **WinLibs** (GCC + GDB, ~250 MB) na primeira execução para a pasta de dados do app. Nenhum PATH para configurar. |

## Desenvolver
```bash
eval "$(mise env)"          # Rust/Node via mise (ver mise.toml)
npm install
npm run check               # tsc + eslint + vitest
(cd src-tauri && cargo test)
npx tauri dev               # app com hot reload
npx tauri build             # instaladores (deb/rpm/AppImage; exe/msi no Windows)
```
Linux precisa de `webkit2gtk-4.1`, `gtk3`, `librsvg`, `patchelf`.

### Autoteste do app real
`VITE_SELFTEST=1 npx tauri build --debug --no-bundle` e execute com `BUTURE_SELFTEST=<pasta>`: o app roda um roteiro de mais de 70 verificações (compila, executa no PTY, depura com GDB, trilhas (função, vazamento, arquivos, desempenho, laboratório), projeto multi-arquivo…) e grava `result.txt`; a cada cena cria `scene-N` e espera `ack-N` (útil para tirar screenshots). Em builds normais esse código nem entra no bundle.

## Release e atualização automática
1. Chave de assinatura do updater (já gerada em `~/.tauri/c-buture.key`; **a pública está em `tauri.conf.json`**). Guarde a privada em segredo e cadastre no GitHub: `TAURI_SIGNING_PRIVATE_KEY` (conteúdo do arquivo) e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (vazio, a chave foi gerada sem senha).
2. `git tag v0.1.0 && git push --tags` → `.github/workflows/release.yml` gera instaladores, `latest.json` e publica a release.
3. O endpoint do updater em `src-tauri/tauri.conf.json` aponta para `github.com/pedrobuture-ship-it/c-buture/releases/latest/download/latest.json`. **Ajuste se o repositório tiver outro nome.**
4. O app procura atualização 6 s após abrir (só em build de release) e mostra "Atualizar para vX" na barra de status.

## Site
`site/index.html` é uma página estática (GitHub Pages: publique a pasta `site/`).

## Estrutura
```
src-tauri/src/  toolchain · compile · runner (PTY) · exec · debugger (GDB/MI) · files · selftest
src/            format (clang-format WASM + diff por linha) · editor · terminal · errors (parser + tradução) · debug (MI + mapa de memória)
                learn · hud · panels · boot · store · lib
```
