# Plano: site do C-Buture (`sitecbuture`)

## 0. O que já existe e o que falta
- **Site antigo:** já existe uma pasta `site/` com uma página simples e três capturas. A `sitecbuture/` substitui essa pasta (as capturas antigas podem ser reaproveitadas).
- **Instaladores:** **ainda não existe nenhum release publicado.** O `release.yml` gera `.exe`/`.msi`, `.deb`/`.rpm` e `.AppImage` quando você publica uma tag `v*`, mas **nunca rodou**. Sem esse primeiro release, o site não tem o que baixar.
- **Chave de assinatura:** o `gh secret list` não mostrou nenhum secret. Sem a chave de assinatura do atualizador (`TAURI_SIGNING_PRIVATE_KEY`), o build de release falha ou sai sem o arquivo de atualização.
- **Licença:** o repositório **não tem arquivo LICENSE**. Hoje, juridicamente, ninguém tem permissão de usar o código.

## 1. Licença: o ponto mais importante
"Pode usar, mas não pode revender e tem que me citar" **não é "open source" no sentido oficial**. A definição da OSI proíbe restringir uso comercial. O termo correto é **"código aberto, uso não comercial"** (em inglês, *source-available*). Se o site disser "open source" com essa restrição, alguém vai apontar o erro.

**Recomendação: PolyForm Noncommercial 1.0.0** para o código do app e do site.
- É uma licença pronta e escrita para software, sem precisar de texto próprio.
- Proíbe uso comercial, incluindo vender ou cobrar pelo app.
- Exige manter o aviso de autoria (*Required Notice*). No arquivo `NOTICE` vai: `Required Notice: Copyright (c) 2026 Pedro Buture — https://github.com/pedrobuture-ship-it`.
- Permite estudar, modificar e usar em escola ou faculdade.

**Para textos, foto e trailer do site: CC BY-NC 4.0** (atribuição obrigatória, sem uso comercial). A Creative Commons não recomenda as licenças CC para código; por isso o código fica na PolyForm.

**Onde aplicar:**
- `LICENSE` e `NOTICE` na raiz do repositório.
- Campo `"license"` no `package.json` e no `Cargo.toml`.
- Seção "Licença" no README.
- Rodapé do app (Sobre) e do site.

**Dependências:** as bibliotecas usadas (MIT, Apache, OFL das fontes) continuam com as próprias licenças. O GCC do Windows (GPL) é baixado pelo app, não vai junto no instalador. Vale uma página `THIRD-PARTY.md` listando tudo.

Não sou advogado. Se for comercializar ou houver risco real, vale uma consulta rápida.

## 2. Pasta no mesmo repositório ou repositório separado?
**Recomendo uma pasta `sitecbuture/` no repositório do app, como você pediu.** Um repositório só para o site não é necessário.

| | Pasta no repo do app | Repo separado |
|---|---|---|
| Versão do site e do app juntas | ✅ | precisa sincronizar |
| Deploy (GitHub Pages, Vercel, Netlify, Cloudflare) | ✅ todos aceitam subpasta | ✅ |
| Peso do vídeo no repo do app | ⚠️ resolvido hospedando o vídeo fora | ✅ |
| Licenças diferentes (código vs conteúdo) | um arquivo por pasta resolve | ✅ mais claro |

O trailer não fica no git: vai como anexo do release ou como link "não listado" no YouTube, e o site só aponta para ele. Assim o repo não incha. Se mesmo assim você preferir separar, a estrutura abaixo vira um repo `c-buture-site` sem mudança.

## 3. Estrutura da pasta
```
sitecbuture/
├── index.html          # página única, PT-BR (EN opcional depois)
├── styles.css          # mesma identidade do app: azul do sistema, painéis arredondados, claro/escuro
├── app.js              # detecta o sistema, busca o último release, copia o e-mail
├── assets/
│   ├── logo.svg        # o lobo
│   ├── pedro.jpg       # foto (versão reduzida, ~40 KB)
│   ├── shots/          # capturas do app (claro e escuro, C e ASM)
│   ├── trailer-poster.jpg
│   └── fonts/          # Inter (servida localmente, sem Google)
├── LICENSE             # CC BY-NC 4.0 (conteúdo do site)
└── README.md           # como rodar local e como publicar
```
Sem framework e sem etapa de build: HTML, CSS e um pouco de JS carregam rápido e funcionam em qualquer hospedagem.

## 4. Seções do site
1. **Topo:** o lobo, "C-Buture", a frase "IDE de C e Assembly para quem está começando". Um **botão de download que detecta o sistema** ("Baixar para Windows" ou "Baixar para Linux") e um link "Outras versões".
2. **Trailer:** vídeo de 30 a 45 s, com imagem de capa, sem tocar sozinho. Se o vídeo estiver em mp4/webm próprio, também leva legenda `.vtt`.
3. **Recursos:** seis cartões curtos (erros em português, depurador visual, Assembly Buture, trilhas com 247 itens, interface estilo Xcode, compilador incluso no Windows), com capturas reais.
4. **Downloads:**
   - **Windows:** `.exe` (recomendado) e `.msi`.
   - **Linux:** `.AppImage` (qualquer distro), `.deb` (Ubuntu/Debian) e `.rpm` (Fedora).
   - Versão, data, tamanho e **SHA-256** de cada arquivo.
   - Instruções rápidas: o aviso do SmartScreen ("Mais informações › Executar assim mesmo", porque o instalador não é assinado) e o `chmod +x` do AppImage.
5. **Código aberto:** link para o repositório, o texto "código aberto para estudo e uso não comercial — não pode ser vendido e deve citar o autor", o nome da licença com link e um resumo em três linhas (pode / não pode / precisa citar).
6. **Sobre mim:** foto, nome, um parágrafo seu, GitHub `pedrobuture-ship-it` e e-mail.
7. **Perguntas frequentes:** "Preciso instalar o GCC?", "Funciona no Mac?" (não), "É grátis?", "Posso usar na minha aula?".
8. **Rodapé:** licença, repositório, versão e "Feito por Pedro Buture".

**Downloads sempre atualizados:** o `app.js` consulta a API do GitHub (`/repos/pedrobuture-ship-it/c-buture/releases/latest`) e monta os links pelos nomes dos arquivos. Se a API falhar (limite de uso ou sem internet), os botões levam à página de releases. Assim o site não precisa ser editado a cada versão.

**E-mail:** o endereço público atrai spam. A sugestão é montar o texto via JS (robôs simples não leem) e oferecer o botão "copiar". Se você quiser o e-mail visível no HTML, também dá.

## 5. Mini trailer (30 a 45 s, 1920×1080)
**Roteiro:**

| Tempo | Cena |
|---|---|
| 0–3 s | Lobo e "C-Buture" |
| 3–10 s | Digitando C, erro traduzido no fim da linha, correção, F9 roda |
| 10–17 s | Depurador: breakpoint, variáveis e mapa de memória |
| 17–26 s | Troca para ASM: registradores e flags mudando, previsão do salto |
| 26–33 s | Trilhas: exercício passando, "+80 XP" |
| 33–40 s | Claro ↔ escuro, "Windows e Linux", "Baixe grátis", endereço do site |

**Produção:**
1. **Captura do app real.** O roteiro de autoteste já sabe dirigir o app pelas cenas (compilar, depurar, ASM, trilhas). Faço uma versão "modo trailer", com pausas e digitação em ritmo humano, e gravo a janela com o `wf-recorder`. No Hyprland o `grim` travou antes. Se o `wf-recorder` também travar, gravo a interface com o Playwright (que funcionou para as capturas), simulando as respostas do compilador.
2. **Montagem** com ffmpeg ou Remotion (já usado no seu projeto `editorpro`): títulos curtos, cortes, sem efeitos chamativos.
3. **Áudio:** música livre de direitos (com a licença guardada junto) ou sem som. Legendas em PT.
4. **Exportação:** MP4 H.264 com menos de 10 MB e WebM, mais a capa em JPG.

## 6. Antes do site: o primeiro release
1. Gerar a chave do atualizador (`npx tauri signer generate`), guardar a chave pública no `tauri.conf.json` e cadastrar a privada e a senha como secrets do repositório.
2. Adicionar `LICENSE` e `NOTICE` (item 1).
3. Criar a tag `v0.1.0` e dar push. O `release.yml` roda pela primeira vez. Provavelmente vai precisar de um ou dois ajustes, porque nunca rodou.
4. Conferir o release: os 5 instaladores e o `latest.json`.
5. **Testar os instaladores numa máquina Windows de verdade.** O CI só compila e roda testes; ninguém ainda abriu o app no Windows.
6. Opcional: gerar os SHA-256 no próprio workflow e anexar um `SHA256SUMS.txt`.

## 7. Publicação (você escolhe onde)
- **GitHub Pages (recomendado):** gratuito, mesmo repositório. Um workflow `pages.yml` publica a `sitecbuture/` a cada push que mexe nela. O endereço fica `pedrobuture-ship-it.github.io/c-buture`, com domínio próprio opcional.
- **Vercel, Netlify ou Cloudflare Pages:** importar o repositório e apontar a pasta raiz para `sitecbuture`, sem comando de build. Deixo um `README` com os passos de cada um.

## 8. Verificação
- Lighthouse acima de 95 (desempenho, acessibilidade, SEO).
- Funciona em celular (sem rolagem lateral) e em claro e escuro.
- Detecção de sistema: no Windows aparece `.exe`; no Linux, `.AppImage`; em Mac ou celular, "Outras versões".
- Os links de download respondem; o SHA-256 bate com o arquivo baixado.
- O trailer carrega só ao clicar; capa e legenda aparecem.
- Metadados para compartilhamento (`og:image`) com o lobo.

## 9. Decisões que são suas
1. **Licença:** PolyForm Noncommercial para o código e CC BY-NC para o conteúdo do site (recomendo). A outra opção é uma licença própria, que é mais arriscada.
2. **Nome no site:** "código aberto para uso não comercial" (correto) ou "open source" (incorreto com essa restrição).
3. **Onde fica o trailer:** anexo do release (recomendo) ou YouTube não listado.
4. **Publicação:** GitHub Pages (recomendo) ou Vercel, Netlify, Cloudflare.
5. **Idioma:** só PT-BR agora, ou PT e EN.
6. **GitHub no site:** `pedrobuture` (como você pediu) ou `pedrobuture-ship-it` (a conta onde está o repositório).
