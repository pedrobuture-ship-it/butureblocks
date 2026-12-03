#!/usr/bin/env bash
# Gera as imagens do instalador do Windows (NSIS) a partir da coruja.
#   src-tauri/installer/sidebar.bmp  164x314  (boas-vindas e fim)
#   src-tauri/installer/header.bmp   150x57   (demais telas)
# Precisa de rsvg-convert e ImageMagick. Fonte: Inter (instalada no sistema).
set -euo pipefail
cd "$(dirname "$0")/.."
out=src-tauri/installer
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"

# a coruja (cabeça completa), sem o fundo azul do ícone
owl='<path d="M 46 50 L 98 84 Q 128 74 158 84 L 210 50 Q 218 112 208 152 Q 196 218 128 220 Q 60 218 48 152 Q 38 112 46 50 Z" fill="#0b2a63"/>
<path d="M 60 66 L 90 88 L 62 100 Z M 196 66 L 166 88 L 194 100 Z" fill="#1c4a9c"/>
<circle cx="92" cy="142" r="44" fill="#fff"/><circle cx="164" cy="142" r="44" fill="#fff"/>
<path d="M 56 112 Q 92 92 122 118 M 200 112 Q 164 92 134 118" fill="none" stroke="#7fb4ff" stroke-width="7" stroke-linecap="round"/>
<circle cx="92" cy="140" r="30" fill="#ffbe1f"/><circle cx="92" cy="140" r="30" fill="none" stroke="#e08e00" stroke-width="3"/>
<circle cx="92" cy="140" r="14.5" fill="#0b2a63"/><circle cx="86" cy="133" r="5" fill="#fff"/>
<circle cx="164" cy="140" r="30" fill="#ffbe1f"/><circle cx="164" cy="140" r="30" fill="none" stroke="#e08e00" stroke-width="3"/>
<circle cx="164" cy="140" r="14.5" fill="#0b2a63"/><circle cx="158" cy="133" r="5" fill="#fff"/>
<path d="M 116 152 Q 128 148 140 152 Q 138 172 128 184 Q 118 172 116 152 Z" fill="#ff9f0a"/>'

# lateral: degradê azul, coruja grande, nome e uma linha de código no rodapé
cat > "$tmp/side.svg" <<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="656" height="1256" viewBox="0 0 164 314">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#2f8bff"/><stop offset="0.55" stop-color="#0a64e0"/><stop offset="1" stop-color="#06265e"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8fc4ff" stop-opacity="0.55"/><stop offset="1" stop-color="#8fc4ff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="164" height="314" fill="url(#bg)"/>
<circle cx="82" cy="104" r="86" fill="url(#glow)"/>
<g opacity="0.10" stroke="#fff" stroke-width="0.6">
$(for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do echo "<line x1=\"0\" y1=\"$((i*21))\" x2=\"164\" y2=\"$((i*21))\"/>"; done)
</g>
<g transform="translate(22 44) scale(0.47)">$owl</g>
<text x="82" y="204" text-anchor="middle" font-family="Inter" font-weight="800" font-size="21" fill="#fff" letter-spacing="-0.5">ButureBlocks</text>
<rect x="62" y="214" width="40" height="2.5" rx="1.25" fill="#ffbe1f"/>
<text x="82" y="234" text-anchor="middle" font-family="Inter" font-weight="500" font-size="9.5" fill="#cfe4ff">C &#183; Assembly &#183; Python</text>
<text x="82" y="287" text-anchor="middle" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="8.5" fill="#8fc4ff">int main(void) { ... }</text>
</svg>
SVG

# cabeçalho: fundo branco (o NSIS pinta o resto de branco), coruja à direita
cat > "$tmp/head.svg" <<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="228" viewBox="0 0 150 57">
<rect width="150" height="57" fill="#fff"/>
<rect x="88" y="4" width="49" height="49" rx="12" fill="url(#g)"/>
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b9bff"/><stop offset="1" stop-color="#0a64e0"/></linearGradient></defs>
<g transform="translate(92 8) scale(0.16)">$owl</g>
<rect x="0" y="54" width="150" height="3" fill="#0a64e0"/>
<text x="12" y="31" font-family="Inter" font-weight="800" font-size="11.5" fill="#0b2a63" letter-spacing="-0.3">ButureBlocks</text>
</svg>
SVG

for n in side head; do rsvg-convert "$tmp/$n.svg" -o "$tmp/$n.png"; done
# BMP de 24 bits sem canal alfa, como o NSIS exige
magick "$tmp/side.png" -resize 164x314! -alpha off -type truecolor BMP3:"$out/sidebar.bmp"
magick "$tmp/head.png" -resize 150x57! -alpha off -type truecolor BMP3:"$out/header.bmp"
identify "$out/sidebar.bmp" "$out/header.bmp"
