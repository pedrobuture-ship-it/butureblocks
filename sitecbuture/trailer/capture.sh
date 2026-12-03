#!/usr/bin/env bash
# Grava as cenas do trailer a partir do app de verdade, num monitor virtual (headless) do Hyprland,
# sem atrapalhar a tela de quem está usando o computador.
#
# Pré-requisito: build de autoteste do app
#   VITE_SELFTEST=1 npx tauri build --debug --no-bundle
# Uso: sitecbuture/trailer/capture.sh [pasta-de-saída]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
APP="$ROOT/src-tauri/target/debug/butureblocks"
LANG_T="${TRAILER_LANG:-pt}"   # TRAILER_LANG=en grava o trailer em inglês
SUF=""; [ "$LANG_T" = "en" ] && SUF="-en"
OUT="${1:-$ROOT/sitecbuture/trailer/out$SUF/raw}"
RUN="$(mktemp -d)"
MON="BUTURE-TRAILER"
W=1600; H=1000

[ -x "$APP" ] || { echo "falta o build de autoteste: $APP" >&2; exit 1; }
mkdir -p "$OUT"; rm -f "$OUT"/*.png
touch "$RUN/trailer"
[ "$LANG_T" = "en" ] && touch "$RUN/lang-en"

cleanup() {
  [ -n "${PID:-}" ] && kill "$PID" 2>/dev/null || true
  hyprctl eval "hl.config({ cursor = { invisible = false } })" >/dev/null 2>&1 || true
  hyprctl output remove "$MON" >/dev/null 2>&1 || true
  rm -rf "$RUN"
}
trap cleanup EXIT

# monitor virtual (3840x1080) longe dos monitores reais: o mouse não chega lá
# Hyprland 0.56+ (configuração em Lua): eval/dispatch recebem código Lua.
# O cursor fica invisível durante a captura (o monitor virtual desenharia o cursor dentro dos prints);
# volta ao normal no fim, mesmo se o script falhar.
hyprctl eval "hl.config({ cursor = { invisible = true } })" >/dev/null
hyprctl eval "hl.monitor({ output = \"$MON\", mode = \"3840x1080@60\", position = \"20000x20000\", scale = 1 })" >/dev/null
hyprctl output create headless "$MON" >/dev/null
sleep 1
# a área de trabalho que o monitor virtual já está mostrando
WS=$(hyprctl monitors -j | python3 -c "import json,sys; print([m['activeWorkspace']['id'] for m in json.load(sys.stdin) if m['name']=='$MON'][0])")

hyprctl eval "hl.exec_cmd(\"env BUTURE_SELFTEST=$RUN WEBKIT_DISABLE_DMABUF_RENDERER=1 $APP\", { workspace = \"$WS silent\" })" >/dev/null

# espera a janela e descobre o endereço
ADDR=""
for _ in $(seq 1 100); do
  ADDR=$(hyprctl clients -j | python3 -c "import json,sys; c=[x for x in json.load(sys.stdin) if x['class']=='butureblocks' and x['workspace']['id']==$WS]; print(c[0]['address'] if c else '')")
  [ -n "$ADDR" ] && break
  sleep 0.2
done
[ -n "$ADDR" ] || { echo "a janela do app não apareceu no monitor virtual" >&2; exit 1; }
PID=$(hyprctl clients -j | python3 -c "import json,sys; print([x['pid'] for x in json.load(sys.stdin) if x['address']=='$ADDR'][0])")
hyprctl dispatch "hl.dsp.window.float({ action = \"on\", window = \"address:$ADDR\" })" >/dev/null
hyprctl dispatch "hl.dsp.window.resize({ x = $W, y = $H, relative = false, window = \"address:$ADDR\" })" >/dev/null
# janela na metade esquerda: o cursor do monitor virtual fica no centro (x=1920), fora do print
hyprctl dispatch "hl.dsp.window.move({ x = 20060, y = 20040, relative = false, window = \"address:$ADDR\" })" >/dev/null || true
sleep 0.5

geom() {
  hyprctl clients -j | python3 -c "import json,sys; c=[x for x in json.load(sys.stdin) if x['address']=='$ADDR'][0]; print(f\"{c['at'][0]},{c['at'][1]} {c['size'][0]}x{c['size'][1]}\")"
}

echo "capturando em $OUT"
end=$((SECONDS + 600))
while [ $SECONDS -lt $end ]; do
  [ -f "$RUN/result.txt" ] && break
  for f in $(ls "$RUN" | grep '^scene-' | sort); do
    id=${f#scene-}
    [ -e "$RUN/ack-$id" ] && continue
    grim -g "$(geom)" "$OUT/$id.png"
    touch "$RUN/ack-$id"
  done
  sleep 0.05
done
cat "$RUN/result.txt" 2>/dev/null || echo "sem result.txt"
[ -f "$RUN/trailer-error.txt" ] && { echo "ERRO no roteiro:"; cat "$RUN/trailer-error.txt"; }
ls "$OUT" | wc -l
