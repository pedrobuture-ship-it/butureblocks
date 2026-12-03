# ButureBlocks

> Antes chamado **C-Buture** (até a versão 0.1.11). Quem já tinha o app recebe a atualização sozinho e mantém o progresso.

IDE de **C para iniciantes** — o espírito do Code::Blocks, só que moderna: compilador embutido, erros traduzidos para português, depurador visual e uma interface **inspirada no Xcode** (painéis arredondados com vidro fosco, azul do sistema (amarelo no modo Python e roxo no Assembly), botões planos), **modo claro e escuro**, sem animações. Windows e Linux.

Um seletor de esquema **C / ASM** na barra de ferramentas transforma o app no **Assembly Buture**: assembly **x86-64 em sintaxe Intel**, montado com o mesmo GCC (sem instalar nada novo), com depurador de instruções (registradores, flags, pilha e memória) e trilhas de estudo próprias.

Stack: **Tauri 2 (Rust) + React + TypeScript**, CodeMirror 6, xterm.js + PTY real (`portable-pty`), GDB/MI.

## Recursos
- **Interface estilo Xcode**: barra de ferramentas com ▶/■ e depurar, **seletor de esquema** (C ou ASM) e **área de atividade** no centro ("Build concluído · 52 ms", contagem de ⛔ e ⚠, "Pausado na linha 10"). À esquerda o **navegador** (Projeto, Busca, Problemas, Breakpoints, Trilhas, com filtro no rodapé); à direita o **inspetor** (**Ajuda rápida** do que está sob o cursor: instruções, registradores, funções da libc; e dados do arquivo); embaixo a **área de depuração**. Os três painéis são redimensionáveis (arraste a borda; duplo clique restaura) e escondíveis; as larguras ficam salvas.
- **Editor**: abas com ícone de tipo (C, H, S), **jump bar** (pasta › arquivo › função ou rótulo + posição do cursor), **minimapa** (arquivos de até 400 linhas), **breakpoint como seta azul** no número da linha, **mensagem de erro no fim da linha**, e a paleta de cores do tema padrão do Xcode. **Abrir rapidamente** (`Ctrl+P`): abas, arquivos, símbolos e aulas.
- **Reduzir transparência** (Configurações › Aparência, e acompanha a preferência do sistema): troca o vidro fosco por cores sólidas. Fontes Inter e JetBrains Mono embutidas.
- **Dois esquemas de atalhos** (Configurações › Atalhos): *ButureBlocks* (`F9`, `F8`, `F5`…) e *estilo Xcode* (`Ctrl+R` executa, `Ctrl+B` compila, `Ctrl+.` para, `F6`/`F7`/`F8` passo a passo, `Ctrl+Alt+Y` continua). Nos dois: `Ctrl+P` abrir rapidamente, `Ctrl+0` navegador, `Ctrl+⇧+Y` área de depuração, `Ctrl+Alt+0` inspetor, `Ctrl+\` breakpoint na linha.
- **Trilhas em português e inglês**: as 247 aulas, exercícios, quizzes e laboratórios (C e Assembly) seguem o idioma escolhido em Configurações. A tradução fica em `src/learn/en.json` e entra por cima do texto original, por id; um teste confere que todo item tem tradução com a mesma estrutura.
- **Gamificação das trilhas** (fundamentada em estudos de aprendizagem, sem ranking nem recompensas compráveis): **níveis** numerados com barra de XP, **estrelas** por item (concluir, sem dica, de primeira) que dão XP extra, **módulos com cadeado** que abrem com 80% do anterior ou vencendo o **desafio do módulo** (5 perguntas), **revisão espaçada** (1, 3, 7, 21 e 60 dias), **meta diária** de XP, **sequência** com proteções, **três missões do dia**, **33 conquistas** (algumas escondidas), painel **Seu progresso** (calendário, estatísticas, exportar e importar) e dicas da coruja. Todo cadeado abre à vontade: **"Desbloquear mesmo assim"** por módulo ou o **Modo livre** em Configurações. Regras em `src/learn/game.ts`, testadas em `game.test.ts`.
- **Tour guiado** em **Ajuda › Tour guiado** (e na tela de boas-vindas): 13 passos com um exemplo que o próprio tour corrige e roda, até o depurador, e que devolve o app ao estado de antes ao terminar.
- **Terminal em tela cheia** para jogos e programas que desenham a tela (botão na barra do painel, `Ctrl+Shift+Enter` ou `F11` no esquema Xcode), com `Ctrl +`/`Ctrl -` para a letra e opção de abrir assim ao executar. O painel de baixo também maximiza e se redimensiona arrastando.
- **Primeiros passos** na primeira vez que o app abre, dentro do próprio app (não é uma caixa do sistema): escolhe **claro, escuro ou automático** (com prévia ao vivo), liga ou desliga os **efeitos sonoros** (sons suaves de sucesso, erro e conquista, com botão de ouvir) e, no segundo passo, conhece quem fez o app, com foto e contatos (GitHub e e-mail, com botões de abrir e copiar). Os mesmos dados ficam em **Ajuda › Sobre**. Perguntas como "descartar alterações?" também são do app, não do sistema.
- **Boas-vindas** (como a do Xcode) na primeira execução, e **Configurações com abas** (Geral, Editor, Aparência, Atalhos).
- **F9** compila e roda. Terminal interativo real (`scanf`, `Ctrl+C`, cores).
- **Erros em linguagem simples** (PT/EN): ~40 regras sobre as mensagens do GCC, com dicas e sublinhado na linha. Checagem de sintaxe ao digitar (`gcc -fsyntax-only`).
- **Formatador** (clang-format em WebAssembly, sem instalar nada): `⇧Alt+F` ou Executar › Formatar código. Só mexe em espaços (se mexesse em outra coisa, recusa), vira um passo de desfazer e os breakpoints acompanham as linhas. Formata só a seleção, se houver uma. 3 estilos (ButureBlocks, K&R, Allman), "formatar ao salvar" opcional e um `.clang-format` do projeto, se existir, vence.
- **Modo arquivo único** (sem "projeto" obrigatório) e **modo projeto**: abra uma pasta e todos os `.c` são compilados juntos.
- **Depurador** (GDB): breakpoints na margem, `F10` próxima linha, `F11` entrar, `⇧F11` sair, variáveis, pilha, **mapa de memória** (arrays, structs, ponteiros → variável apontada), explicação de `SIGSEGV`.
- **Trilhas de estudo** (134 itens, todas abertas): **Algoritmos**, **Estrutura de Dados 1**, **Estrutura de Dados 2** e **Análise de Algoritmos**. Aulas, quizzes, exercícios com testes automáticos (programas, funções com um `main` escondido, arquivos, detector de vazamento de memória e limite de tempo) e laboratórios que medem o crescimento do seu código e desenham o gráfico. XP e ranks.
- **Modo Assembly (ASM)**: `mov rax, 5` em vez de `movq $5, %rax`. **F9** monta e roda com o `gcc`/`as` que já vêm com o compilador. Biblioteca **Buture** (`print_int`, `print_str`, `read_int`…) igual no Linux e no Windows, que preserva todos os registradores e alinha a pilha sozinha. Destaque de sintaxe, autocompletar, dica ao passar o mouse (instrução, flags, registrador), formatador próprio, checagem enquanto digita e **erros do montador em português** ("`mvo` não é uma instrução. Você quis dizer `mov`?").
- **Depurador de instruções**: `F10` executa uma instrução, `F11` entra nas chamadas. Registradores (hex, com sinal, sem sinal, binário, caractere) com destaque do que mudou, **flags** com explicação, **previsão do salto** ("vai pular porque ZF=1"), **pilha** com `rsp` e `rbp` marcados, visão de memória de rótulos de `.data`, e `SIGSEGV` explicado (pilha desalinhada, `ret` com pilha desequilibrada, divisão inválida…).
- **Modo Python (PY)**: o terceiro item do seletor. Seu Python é **traduzido para C** (e daí para assembly) por um tradutor próprio, escrito em TypeScript, sem instalar Python: roda onde o GCC do app roda, inclusive no Windows. **F9** traduz, compila e executa; a aba **C gerado** mostra o C legível, trecho a trecho, ligado à linha de Python que o originou; *Ver assembly gerado pelo GCC* mostra o assembly com cada instrução ligada à linha de Python; o **depurador** para e anda nas linhas do `.py` (os `#line` do C apontam para o arquivo Python). Erros de execução saem como no Python (`Traceback… ZeroDivisionError: division by zero`, com a linha). Um teste compara a saída de 16 programas e 8 erros com a do CPython.
  - **Subconjunto**: `int`, `float`, `bool`, `str`, listas homogêneas, `if/elif/else`, `while`, `for` com `range`/lista/texto/`enumerate`/`zip`, funções (recursão, parâmetros nomeados e padrão), `global`, compreensões de lista, f-strings com formato, fatias, métodos de texto e lista, `input`, `print`, `math`, `random`. Também **tuplas** (2 a 4 campos, viram `struct`), **listas de listas**, **dicionários** e **conjuntos** (tabelas de espalhamento; `set` só se percorre com `sorted`), `heapq` e `random` com a **mesma sequência do CPython** (Mersenne Twister, com `seed`), e a ordem de avaliação como no Python. Também **classes**: campos, métodos, `__str__`/`__eq__`/`__lt__` e operadores, herança com `super()` e `isinstance`, `@property`, `@staticmethod`, `@classmethod`, `@dataclass` e `None`; cada classe vira uma `struct` e cada objeto, um bloco no heap. Fora dele (`try/except`, `lambda`, outras bibliotecas…) o app diz o que não entende, em português.
  - **Tipos estáticos**: o tradutor descobre o tipo de cada variável (ou use `x: int`, `-> int`). Uma variável não troca de tipo no meio do programa; `int` e `float` se unem em `float`. Limites: inteiros de 64 bits (sem inteiros gigantes), textos nunca liberados, listas de um só tipo.
  - **Trilhas de Python** (184 itens): **Algoritmos** (8 módulos: do primeiro `print` a programação dinâmica, guloso e grafos), **Python por baixo** (o C gerado, números de 64 bits, memória e assembly), **Inteligência Artificial** (busca, A\*, minimax e alfa-beta, backtracking, Bayes e Monte Carlo, bigramas e LLMs) **Programação Orientada a Objetos** (8 módulos: classes, referências, métodos especiais, encapsulamento, estruturas com objetos, herança e polimorfismo, a classe vista como `struct` e projetos), e **Machine Learning do zero** (regressão, descida do gradiente, k-NN, regressão logística, naive Bayes, árvores, k-means, perceptron e XOR com retropropagação), sem bibliotecas. As saídas esperadas são geradas pelo CPython e conferidas contra o tradutor + GCC.
- **C → Assembly**: no modo C, Executar › *Ver assembly gerado pelo GCC* mostra o que o compilador produz (`-O0` a `-O3`), cada trecho ligado à linha de C que o gerou. Um botão leva o resultado para o modo ASM.
- **Trilhas de Assembly** (113 itens): **Fundamentos**, **Controle de fluxo**, **Memória e funções** e **Por dentro do C**. Exercícios de função são chamados por um harness em C e conferem se `rbx`, `rbp` e `r12–r15` foram preservados; desafios de tamanho limitam o número de instruções; há exercícios de ponto flutuante (SSE).
- **Perfil do programa**: tempo, memória (pico, Linux), código de saída, nível de ameaça (avisos).
- 10 modelos de código, autocompletar com snippets e `#include`, abas, autosave, sessão restaurada.
- **Biblioteca** (botão de livro na barra, à direita do seletor C/Python/Assembly, ou `Ctrl+Shift+L`): uma estante de livros para ler no app, em português e inglês, com 161 páginas. **Sistemas Operacionais** (o que é um SO, Unix, BSD, Linux, Windows, processos e memória, arquivos e permissões, servidores), **Arquitetura de Software** (cliente-servidor e stack, HTTP, API e REST, front e rotas do front, backend, bancos e migrations, segurança, arquiteturas e entrega), **Redes** (pacotes, camadas, IP e sub-redes, Ethernet e Wi-Fi, TCP e UDP, DNS, NAT, firewall e VPN, diagnóstico e segurança) **Engenharia de Software** (ciclo de vida e ágil, requisitos e histórias de usuário, design e SOLID, git, testes e TDD, qualidade e revisão, CI/CD e versionamento semântico, estimativas, incidentes, licenças e ética) e **Lógica Computacional** (proposições, tabelas-verdade, implicação e De Morgan, álgebra booleana e bits, portas e somador, quantificadores, provas, SAT): 8 capítulos cada, com quizzes e atividades de Python corrigidas por testes (conferidas no CPython e no tradutor + GCC). Ler é gamificado com o **mesmo XP, nível, estrelas, sequência e revisão das trilhas** (cada página é um item), mais 7 conquistas e um **glossário** de 338 termos que se coleciona lendo. Código em `src/library/`; para acrescentar um livro, veja `src/library/books.ts`.
- **Claro, escuro ou seguir o sistema** (Configurações › Aparência). Nenhuma animação, **exceto o virar de página dentro da Biblioteca**, que tem a opção "Animações na Biblioteca" e some com a preferência de reduzir movimento do sistema. Sons opcionais.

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
`VITE_SELFTEST=1 npx tauri build --debug --no-bundle` e execute com `BUTURE_SELFTEST=<pasta>`: o app roda um roteiro de mais de 150 verificações (compila, executa no PTY, depura com GDB, trilhas (função, vazamento, arquivos, desempenho, laboratório), projeto multi-arquivo…) e grava `result.txt`; a cada cena cria `scene-N` e espera `ack-N` (útil para tirar screenshots). Em builds normais esse código nem entra no bundle.

## Release e atualização automática
1. Chave de assinatura do updater (já gerada em `~/.tauri/c-buture.key`; **a pública está em `tauri.conf.json`**). Guarde a privada em segredo e cadastre no GitHub: `TAURI_SIGNING_PRIVATE_KEY` (conteúdo do arquivo) e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (vazio, a chave foi gerada sem senha).
2. Escreva as notas da versão em `notas/vX.Y.Z.md` (parte em português, uma linha `---`, parte em inglês) e rode `git tag vX.Y.Z && git push --tags` → `.github/workflows/release.yml` (que falha sem o arquivo de notas) gera instaladores, `latest.json` e publica a release. As notas aparecem na janela de atualização do app.
3. O endpoint do updater em `src-tauri/tauri.conf.json` aponta para `github.com/pedrobuture-ship-it/butureblocks/releases/latest/download/latest.json`. **Ajuste se o repositório tiver outro nome.**
4. O app procura atualização 6 s após abrir e a cada 6 horas (só em build de release; dá para desligar em Configurações) e mostra "Atualizar para vX" na barra de status. Em Ajuda › "Procurar atualizações…" a verificação é manual. A janela mostra as notas, o progresso do download e tem "Pular esta versão"; antes de reiniciar, o app salva as abas.

## Site
O site fica em [`sitecbuture/`](sitecbuture/README.md): página estática com os downloads (sempre da última versão no GitHub), o trailer gravado do próprio app e a seção sobre o autor. Veja lá como publicar e como regenerar o trailer.

## Estrutura
```
src-tauri/src/  toolchain · compile · runner (PTY) · exec · debugger (GDB/MI) · files · selftest
src/            format (clang-format WASM + diff por linha) · editor · terminal · errors (parser + tradução) · debug (MI + mapa de memória)
                learn · hud · panels · boot · store · lib
```

## Licença
**Código aberto para estudo e uso não comercial.** O ButureBlocks está sob a [PolyForm Noncommercial 1.0.0](LICENSE): você pode estudar, usar (em casa, na escola, na faculdade), modificar e compartilhar, mas **não pode vender nem usar comercialmente**, e qualquer cópia ou versão modificada precisa manter o aviso de autoria do arquivo [`NOTICE`](NOTICE) (crédito a Pedro Buture). Não é "open source" no sentido da OSI, justamente por proibir o uso comercial. Componentes de terceiros: [`THIRD-PARTY.md`](THIRD-PARTY.md). O site (`sitecbuture/`) tem textos, imagens e trailer sob CC BY-NC 4.0.

## Apoie o projeto
O ButureBlocks é gratuito. Se ele ajudou você, dá para apoiar o desenvolvimento com um Pix de qualquer valor. Chave Pix (aleatória): `853777c5-b781-47fc-97b7-9238093c640f`. Há também um QR Code Pix estático (`public/pix-qr.svg`) e o código "copia e cola". A chave também aparece em **Ajuda › Sobre** e no [site](https://cbuture.bmfactorycode.com.br), com botão de copiar.
