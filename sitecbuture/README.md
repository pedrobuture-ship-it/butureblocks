# Site do ButureBlocks

Página única e estática (HTML, CSS e um pouco de JS, sem etapa de build). Tudo é servido do próprio site:
fontes, imagens e o trailer. A única chamada externa é à API do GitHub, para achar a última versão.

```
sitecbuture/
├── index.html, styles.css, app.js
├── assets/        logo, foto, capturas (webp), fontes Inter, trailer (mp4, webm, vtt e capa)
├── trailer/       scripts que gravam e montam o trailer
└── LICENSE        CC BY-NC 4.0 para textos, imagens e vídeo
```

> Onde o site está hospedado, quais são os dois repositórios e como atualizar cada um: veja o `stack.md` na raiz do repositório.

## Ver localmente
```bash
python3 -m http.server -d sitecbuture 8080   # abra http://localhost:8080
```

## Publicar
**GitHub Pages (recomendado):** em *Settings › Pages › Source*, escolha **GitHub Actions**. Depois rode o
workflow **Site** (aba *Actions › Site › Run workflow*). O site fica em
`https://pedrobuture-ship-it.github.io/butureblocks/`. Para publicar sozinho a cada mudança na pasta, descomente o
gatilho `push` em `.github/workflows/pages.yml`.

**Vercel, Netlify ou Cloudflare Pages:** importe o repositório, defina a pasta raiz como `sitecbuture` e deixe
o comando de build vazio.

## Downloads
Os botões apontam para a última versão publicada no GitHub (`releases/latest`), escolhendo o arquivo pelo
nome (`.exe`, `.msi`, `.AppImage`, `.deb`, `.rpm`). Se a API não responder ou ainda não houver versão, os
botões levam à página de versões. Para publicar uma versão: `git tag v0.1.0 && git push --tags`
(o workflow `release.yml` gera os instaladores).

## Trailer
Feito só com capturas do app de verdade, ffmpeg e uma trilha sintetizada do zero.
```bash
VITE_SELFTEST=1 npx tauri build --debug --no-bundle   # build com o roteiro de cenas
sitecbuture/trailer/capture.sh                        # grava as cenas (Hyprland, monitor virtual)
python3 sitecbuture/trailer/build_trailer.py          # monta vídeo, trilha, capa e legendas em trailer/out/
cp sitecbuture/trailer/out/{trailer.mp4,trailer.webm,trailer.vtt} sitecbuture/assets/
cp sitecbuture/trailer/out/poster.jpg sitecbuture/assets/trailer-poster.jpg
```
- Para o trailer em inglês, rode `capture.sh` e `build_trailer.py` com `TRAILER_LANG=en` (grava `out-en/`); o site troca de vídeo, capa, legenda e capturas (`assets/shots-en/`) junto com o idioma.
- `src/trailer.ts` (no app) é o roteiro: cada cena grava um arquivo e espera o print.
- `capture.sh` cria um monitor virtual do Hyprland, abre o app nele e tira os prints da janela, sem mexer
  na sua tela. O cursor fica invisível enquanto grava.
- `synth_music.py` gera a música (pad, piano elétrico, grave e percussão leve, em Ré maior a 96 BPM).
- `build_trailer.py` compõe cada cena (frase + janela com cantos arredondados e sombra), aplica um leve
  zoom, junta tudo com transições suaves e mistura a música.
