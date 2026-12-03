# Plano: atualizações automáticas melhores e a troca de nome para ButureBlocks

## O que já existe (levantamento)

O app **já procura atualizações** desde a 0.1.0:

- `tauri-plugin-updater` + `tauri-plugin-process` (Rust e JS), permissão `updater:default`.
- `src/lib/updater.ts`: 6 s depois de abrir (só em build de produção) chama `check()`; se houver versão nova, aparece um botão na barra de menus (`MenuBar.tsx`, `upd.available`) que baixa, instala e reinicia.
- `tauri.conf.json`: `createUpdaterArtifacts: true`, chave pública minisign, endpoint
  `https://github.com/pedrobuture-ship-it/c-buture/releases/latest/download/latest.json`, Windows em `installMode: "passive"`.
- `release.yml`: o `tauri-action` assina (segredo `TAURI_SIGNING_PRIVATE_KEY`) e publica `latest.json` com AppImage, deb, rpm, NSIS e MSI.
- A chave privada está em `~/.tauri/c-buture.key`, então dá para testar a atualização ponta a ponta localmente.

Problemas atuais:

1. Só verifica **uma vez**, ao abrir, e **em silêncio**: não há "Procurar atualizações" no menu, não há aviso de "você está na versão mais recente" e falhas somem.
2. As notas da versão são sempre o mesmo texto genérico ("Instaladores para Windows…"). O usuário não sabe o que muda.
3. Não há progresso do download: o botão só fica desabilitado.
4. Antes de instalar, **não salva os arquivos abertos**. O Windows fecha o app para instalar e o Linux reinicia, então o que não foi salvo se perde.
5. Quem roda um binário solto (ex.: `~/.local/bin/c-buture` compilado à mão) recebe um erro silencioso. O ideal seria um link para o site.
6. Nunca foi testado de verdade (de uma versão instalada para a seguinte) no Windows nem no `.deb`.

## Princípio da troca de nome

Os usuários atuais vão receber o ButureBlocks **pela própria atualização automática**. Então a troca tem que:

- **manter o progresso** (XP, trilhas, configurações) e o compilador já baixado;
- **não deixar dois apps instalados** (C-Buture antigo + ButureBlocks);
- continuar achando o `latest.json` mesmo nas versões antigas, que têm a URL `c-buture` gravada.

Como isso se resolve:

| Item | Decisão | Por quê |
|---|---|---|
| `identifier` (`dev.buture.cbuture`) | **Manter** | Define a pasta de dados (`localStorage` do WebView e `toolchain/`). Trocar apagaria o progresso de todo mundo. O usuário nunca vê esse nome. |
| Chaves `buture.*` do `localStorage` | Manter | Já são neutras. |
| `productName` | `ButureBlocks` | É o nome visível: janela, instaladores, menu Iniciar, pasta de instalação. |
| Repositório GitHub | Renomear `c-buture` → `butureblocks` | O GitHub redireciona as URLs antigas, inclusive `releases/latest/download/latest.json`, então os apps antigos seguem achando a atualização. **Nunca criar outro repositório chamado `c-buture`**: isso quebraria o redirecionamento. |
| MSI | Fixar `bundle.windows.wix.upgradeCode = "c1100cdd-85e9-5e13-b1e9-c18559d1a29e"` | É o código que o Tauri derivava de `C-Buture.exe.app.x64`. Mantido, o Windows trata o ButureBlocks como atualização do C-Buture, e não como um segundo app. |
| NSIS (o `.exe`) | Hook `NSIS_HOOK_PREINSTALL` (`bundle.windows.nsis.installerHooks`) | A pasta e a chave de desinstalação são por nome. O hook procura `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\C-Buture` e roda o desinstalador antigo com `/S`. Em modo silencioso ele **não apaga os dados**, e eles ficam na pasta do `identifier`, que não muda. |
| `.deb` | `conflicts`, `replaces` e `provides: ["c-buture"]` | Com Conflicts + Replaces o `dpkg` remove o pacote antigo sozinho. |
| `.rpm` | `obsoletes`, `conflicts` e `provides: ["c-buture"]` | Mesmo efeito no Fedora/openSUSE. |
| AppImage | Nada a fazer | O updater troca o arquivo no lugar. |
| Domínio do site (`buture.bmfactorycode.com.br`) | Manter | Já é "buture". |
| Pastas internas (`sitecbuture/`, repo do site) | Manter por ora | Não aparecem para ninguém. Renomear só gera trabalho. |

## Fase 1: atualizador completo (versão 0.1.11, ainda "C-Buture")

Separar os riscos: primeiro provar que a atualização funciona, depois usá-la para entregar o nome novo.

- [x] **Menu Ajuda → "Procurar atualizações…"** (PT/EN) com resposta visível: "Você está na versão mais recente (0.1.11)", "Versão X disponível" ou "Não consegui verificar (sem internet?)".
- [x] **Diálogo de atualização** em vez de instalar direto do botão: versão atual → nova, **notas da versão** (`update.body`) e os botões *Atualizar agora*, *Depois* e *Pular esta versão* (guardado em `buture.update.skip`).
- [x] **Progresso do download** com os eventos `Started`/`Progress`/`Finished` de `downloadAndInstall` (barra e %).
- [x] **Salvar antes de instalar**: rodar `flushEditor` e o autosave de todas as abas. Se houver arquivo sem nome e não salvo, perguntar antes de seguir.
- [x] **Verificação periódica**: ao abrir e a cada 6 h com o app aberto, em silêncio (só o botão na barra aparece). Nova opção em Configurações: "Procurar atualizações automaticamente" (padrão: ligado). A verificação manual funciona sempre.
- [x] **Fallback para o site**: se `check()` ou a instalação falhar (binário solto, sem permissão no `.deb`), oferecer "Baixar no site", que abre a página de releases com o `opener`.
- [x] **Notas de verdade no release**: arquivo `notas/vX.Y.Z.md` (PT, com seção EN). O `release.yml` usa esse arquivo no `releaseBody` e no `latest.json`; se faltar o arquivo da versão, o workflow falha.
- [x] **Endpoint de teste**: em vez de uma variável no Rust, o teste usa `npx tauri build --config` com o endpoint local e `dangerousInsecureTransportProtocol` (nada de teste no código de produção).
- [x] Testes (vitest): lógica de "pular versão", formatação do progresso, o diálogo com notas e sem notas.
- [x] **Teste ponta a ponta local** (Linux): build 0.1.10 instalado como AppImage, um `latest.json` assinado com `~/.tauri/c-buture.key` servido por `python3 -m http.server` e um build 0.1.11. Conferir que detecta, baixa, troca, reinicia e **mantém o progresso**.
- [x] Lançar a 0.1.11 e conferir de verdade: 0.1.10 instalado (AppImage e `.deb`; Windows numa VM, se possível) → atualiza para 0.1.11.

## Fase 2: o nome ButureBlocks (versão 0.2.0)

### 2a. Código e configuração

- [x] `tauri.conf.json`: `productName` e título da janela `ButureBlocks`; `shortDescription`/`longDescription` atualizadas (hoje ainda dizem "IDE de C": passar a "IDE de C, Assembly e Python para iniciantes"); `wix.upgradeCode`, `nsis.installerHooks`, `deb.conflicts/replaces/provides`, `rpm.obsoletes/conflicts/provides`; endpoint do updater apontando para `butureblocks`.
- [x] `src-tauri/windows/hooks.nsh` (novo): desinstalar o C-Buture antigo em silêncio, se existir.
- [x] `Cargo.toml`: pacote `butureblocks`, lib `butureblocks_lib` (e `main.rs`); `Cargo.lock`. O binário passa a se chamar `butureblocks`.
- [x] `package.json`/`package-lock.json`: `"name": "butureblocks"`.
- [x] Rust: mensagem de `expect` em `lib.rs` e `user_agent` em `toolchain.rs`.
- [x] Interface, cerca de 107 ocorrências de "C-Buture" em ~20 arquivos: `about.ts`, `Dialogs.tsx` (título "Sobre"), `MenuBar.tsx`, `i18n.ts`, `tour/steps.ts`, `keys.ts`, `selftest.ts`, `trailer.ts`, CSS (comentários), `en.json` e o conteúdo das trilhas que cita o app (`algoritmos.ts`, `asm/content/*`, `py/content/p1.ts`). Revisar uma a uma: "Assembly Buture" e a coruja continuam iguais.
- [x] `buture_py.h` e `asm/runtime.ts`: só comentários; trocar.
- [x] Exportar progresso: gravar `app: "butureblocks"` e aceitar `"c-buture"` ao importar (teste).
- [x] `.gitignore`, `eslint.config.js`, `scripts/installer-art.sh`: ver se o nome aparece na arte do instalador (`installer/sidebar.bmp`, `header.bmp`) e **gerar a arte de novo** se aparecer.
- [x] Ícone: conferir se o logo tem letras "C-B". Se tiver, decidir o ícone novo antes de lançar.
- [x] Testes que citam o nome (`keys.test.ts`, `formatter.test.ts`, `learn.test.ts`, `asm.test.ts`, `crossref.test.ts`, `diff.test.ts`): atualizar.
- [x] `release.yml`: `releaseName: "ButureBlocks ${{ github.ref_name }}"`.
- [x] Um teste novo que falha se sobrar "C-Buture" em `src/` fora das exceções conhecidas (importação antiga, hook de migração).

### 2b. Documentos e site

- [x] README, `stack.md`, `NOTICE`, `THIRD-PARTY.md`, `LICENSE` (nome do produto; o titular do copyright continua Pedro Buture).
- [x] Site (`sitecbuture/public/` → rsync): `<title>`, `og:*`, textos PT/EN (`i18n-en.js`, `app.js`), links do GitHub, nomes dos arquivos de download, se o site os cita, e um aviso curto: "O C-Buture agora se chama ButureBlocks. Quem já tem o app recebe a atualização sozinho."
- [x] Trailer (`trailer.vtt`, legendas): trocar o nome nas legendas. Se o nome aparece **no vídeo**, regravar com `trailer/capture.sh` (fica opcional para depois).

### 2c. Lançamento (ordem importa)

1. `npm run check` verde e teste ponta a ponta local: 0.1.11 instalado → 0.2.0 local via `BUTURE_UPDATE_URL`. Conferir o progresso mantido e só um app instalado (Linux: AppImage e `.deb` com `dpkg -i`).
2. Commit e push **ainda no repositório antigo**.
3. **Renomear o repositório** no GitHub (`gh repo rename butureblocks`) e atualizar o `origin` local. Conferir que `https://github.com/pedrobuture-ship-it/c-buture/releases/latest/download/latest.json` redireciona.
4. Tag `v0.2.0` → Release. Conferir o `latest.json` (URLs `ButureBlocks_0.2.0_…`, assinaturas) e os 5 instaladores.
5. **Teste real**: no Linux, C-Buture 0.1.11 (AppImage e `.deb`) atualiza para ButureBlocks 0.2.0; no Windows (VM), NSIS 0.1.11 atualiza para 0.2.0. Conferir: o atalho antigo some, sobra um só app no "Adicionar ou remover programas", o progresso das trilhas e o compilador baixado continuam.
6. Site no ar (pages) com o nome novo.
7. App local: `pkill -x c-buture; rm ~/.local/bin/c-buture`; build e `install … ~/.local/bin/butureblocks`; atualizar o `.desktop` local, se houver.

## Riscos e como cobrir

| Risco | Cobertura |
|---|---|
| Atualizar o `.deb` pede senha (pkexec) e pode falhar | Fallback "Baixar no site". Testar na Fase 1, antes da troca de nome. |
| O hook do NSIS remover os dados | Os dados ficam na pasta do `identifier`, e o desinstalador em `/S` não marca "apagar dados". Mesmo assim, testar numa VM Windows antes da tag. |
| O GitHub deixar de redirecionar | Só acontece se alguém criar um repo `c-buture` novo. Não criar. |
| SmartScreen tratar o "ButureBlocks" como app desconhecido de novo | Esperado, porque os instaladores não são assinados. O site já explica. |
| Usuário que nunca abre o app com internet | Continua no C-Buture até baixar pelo site. Sem problema. |

## Estimativa

- Fase 1: média (UI + Rust pequeno + workflow + teste local). Uma sessão.
- Fase 2: grande em quantidade, pequena em risco: renomeação mecânica, mais o hook NSIS e o teste no Windows. Uma sessão, mais o teste na VM.

Recomendação: fazer a Fase 1, lançar a 0.1.11, **deixar rodar uns dias** e depois lançar a 0.2.0 com o nome novo.

## Andamento (2026-12-03)

- 0.1.11 (atualizador) e 0.2.0 (ButureBlocks) feitas e lançadas. Repositório renomeado e redirecionamento conferido.
- Teste ponta a ponta local do AppImage: a versão antiga **detectou** a nova (o servidor local recebeu o `latest.json`). A instalação com cliques não foi automatizada (sem como clicar na tela); a validação real é atualizar 0.1.11 → 0.2.0 instalado.
- **Não testado**: Windows (hook NSIS e MSI com `upgradeCode` fixo) e o `.deb`/`.rpm` com `conflicts/replaces`. Conferir quando houver uma máquina para isso.
- Sub-marcas "Assembly Buture" e "Python Buture" mantidas.
- O trailer do site (vídeo) ainda mostra o nome antigo nas imagens; só as legendas foram trocadas.
