#!/usr/bin/env python3
"""Monta o trailer do site com ffmpeg a partir das capturas do app (capture.sh) e da trilha (synth_music.py).

Estilo Apple: fundo limpo, uma frase por cena, a janela do app com cantos arredondados e sombra,
cenas paradas (sem zoom, que fazia a imagem tremer) e transições suaves.

Uso: [TRAILER_LANG=en] build_trailer.py  (gera out/trailer.mp4, out/trailer.webm, out/poster.jpg, out/trailer.vtt)
"""
import glob
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
LANG = os.environ.get("TRAILER_LANG", "pt")  # TRAILER_LANG=en monta o trailer em inglês
SUF = "-en" if LANG == "en" else ""


def L(pt: str, en: str) -> str:
    """Texto no idioma do trailer."""
    return en if LANG == "en" else pt

OUT = os.path.join(HERE, "out" + SUF)
RAW = os.path.join(OUT, "raw")
WORK = os.path.join(OUT, "work")
LOGO = os.path.join(ROOT, "public", "logo.svg")
W, H, FPS = 1920, 1080, 30
XF = 0.6  # duração das transições (dissolve suave)

LIGHT = {"bg": "#f5f5f7", "ink": "#1d1d1f", "eyebrow": "#0071e3"}
DARK = {"bg": "#000000", "ink": "#f5f5f7", "eyebrow": "#2997ff"}


def run(*args: str) -> None:
    subprocess.run(args, check=True)


def raw(prefix: str) -> list[str]:
    files = sorted(glob.glob(os.path.join(RAW, f"*-{prefix}.png")))
    if not files:
        sys.exit(f"falta a captura '{prefix}' em {RAW}: rode capture.sh antes")
    return files


def frame(shot: str, eyebrow: str, title: str, theme: dict, out: str) -> None:
    """Uma tela: frase no topo e a janela do app embaixo, com cantos arredondados e sombra."""
    rgb, mask, alpha, win = (out + x for x in (".rgb.png", ".mask.png", ".alpha.png", ".win.png"))
    ww, wh = 1280, 800
    run("magick", shot, "-resize", f"{ww}x{wh}!", rgb)
    run("magick", "-size", f"{ww}x{wh}", "xc:black", "-fill", "white", "-draw", f"roundrectangle 0,0 {ww - 1},{wh - 1} 16,16", mask)
    run("magick", rgb, mask, "-alpha", "off", "-compose", "CopyOpacity", "-composite", alpha)
    run("magick", alpha, "(", "+clone", "-background", "black", "-shadow", "40x24+0+16", ")", "+swap",
        "-background", "none", "-layers", "merge", "+repage", win)
    run(
        "magick", "-size", f"{W}x{H}", f"xc:{theme['bg']}",
        "-gravity", "north",
        "-font", "Inter-SemiBold", "-pointsize", "28", "-fill", theme["eyebrow"], "-annotate", "+0+52", eyebrow,
        "-font", "Inter-Bold", "-pointsize", "60", "-fill", theme["ink"], "-annotate", "+0+92", title,
        win, "-gravity", "north", "-geometry", "+0+170", "-composite", out,
    )
    for f in (rgb, mask, alpha, win):
        os.remove(f)


def card(lines: list[tuple[str, str, int, str]], out: str, logo_y: int) -> None:
    """Cartão de abertura/encerramento: a coruja e algumas linhas de texto sobre fundo preto."""
    logo = out + ".logo.png"
    run("magick", "-background", "none", "-density", "512", LOGO, "-resize", "210x210", logo)
    cmd = ["magick", "-size", f"{W}x{H}", "xc:#000000", logo, "-gravity", "north", "-geometry", f"+0+{logo_y}", "-composite"]
    for text, font, size, color_y in lines:
        color, y = color_y.split("@")
        cmd += ["-font", font, "-pointsize", str(size), "-fill", color, "-annotate", f"+0+{y}", text]
    run(*cmd, out)
    os.remove(logo)


def still(img: str, dur: float, out: str, zoom: bool = False) -> None:
    """Cena parada. Sem zoom por padrão: o zoompan arredonda a posição a cada quadro e a imagem treme."""
    frames = int(round(dur * FPS))
    vf = (
        f"scale={W * 3 // 2}:{H * 3 // 2},zoompan=z='1+0.035*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},format=yuv420p"
        if zoom
        else f"scale={W}:{H},format=yuv420p"
    )
    # zoompan gera `d` quadros para CADA quadro de entrada: com zoom, entra uma imagem só (sem -loop)
    src = ["-i", img] if zoom else ["-loop", "1", "-framerate", str(FPS), "-i", img]
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *src,
        "-vf", vf, "-frames:v", str(frames), "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", out)


def sequence(items: list[tuple[str, float]], out: str) -> None:
    """Vários quadros, cada um por um tempo (digitação, passos do depurador)."""
    lst = out + ".txt"
    with open(lst, "w") as f:
        for img, d in items:
            f.write(f"file '{img}'\nduration {d}\n")
        f.write(f"file '{items[-1][0]}'\n")
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
        "-vf", f"scale={W}:{H},fps={FPS},format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "16", out)
    os.remove(lst)


def duration(path: str) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def vtt_time(t: float) -> str:
    m, s = divmod(max(t, 0), 60)
    return f"00:{int(m):02d}:{s:06.3f}"


def main() -> None:
    os.makedirs(WORK, exist_ok=True)
    segs: list[tuple[str, str]] = []  # (arquivo, legenda)

    # abertura
    p = os.path.join(WORK, "00-abertura.png")
    card([("ButureBlocks", "Inter-Bold", 110, "#f5f5f7@400"), (L("C, Assembly, Python, Circuitos e SQL. De verdade.", "C, Assembly, Python, Circuits and SQL. For real."), "Inter-Medium", 40, "#86868b@555")], p, 150)
    segs.append((p + ".mp4", L("ButureBlocks. C, Assembly, Python, Circuitos e SQL. De verdade.", "ButureBlocks. C, Assembly, Python, Circuits and SQL. For real.")))
    still(p, 3.0, segs[-1][0], zoom=False)

    # digitando
    typed = raw("c-digita")
    imgs = []
    for i, shot in enumerate(typed):
        fp = os.path.join(WORK, f"01-digita-{i:02d}.png")
        frame(shot, L("Editor", "Editor"), L("C para quem está começando.", "C for beginners."), LIGHT, fp)
        imgs.append((fp, 0.11))
    imgs[-1] = (imgs[-1][0], 0.8)
    s = os.path.join(WORK, "01-digita.mp4")
    sequence(imgs, s)
    segs.append((s, L("C para quem está começando.", "C for beginners.")))

    scenes = [
        ("c-erro", L("Erros", "Errors"), L("Explicados em português, na própria linha.", "Explained in plain language, right on the line."), LIGHT, 3.2),
        ("c-roda", "F9", L("Compila e roda num clique.", "Build and run in one click."), LIGHT, 2.8),
        ("c-depura", L("Depurador", "Debugger"), L("Veja variáveis e memória por dentro.", "See variables and memory from the inside."), LIGHT, 3.6),
    ]
    for i, (key, eb, title, theme, d) in enumerate(scenes):
        fp = os.path.join(WORK, f"{2 + i:02d}-{key}.png")
        frame(raw(key)[0], eb, title, theme, fp)
        still(fp, d, fp + ".mp4")
        segs.append((fp + ".mp4", title))

    # assembly: três passos do depurador, cortes secos
    imgs = []
    for i, key in enumerate(["asm-1", "asm-2", "asm-3"]):
        fp = os.path.join(WORK, f"05-{key}.png")
        frame(raw(key)[0], "Assembly Buture", L("x86-64, uma instrução por vez.", "x86-64, one instruction at a time."), DARK, fp)
        imgs.append((fp, 1.7))
    s = os.path.join(WORK, "05-asm.mp4")
    sequence(imgs, s)
    segs.append((s, L("Assembly x86-64, uma instrução por vez.", "x86-64 Assembly, one instruction at a time.")))

    more = [
        ("c-asm", L("Por dentro do C", "Inside C"), L("Veja o assembly que o GCC gera.", "See the assembly GCC generates."), LIGHT, 3.2),
        ("trilha", L("Trilhas", "Tracks"), L("Aulas e exercícios corrigidos na hora.", "Lessons and exercises graded instantly."), LIGHT, 3.4),
        ("py", "Python", L("Python que vira C, linha por linha.", "Python that turns into C, line by line."), LIGHT, 3.2),
        ("ia", L("IA e Machine Learning", "AI and Machine Learning"), L("Do zero, só com Python e matemática.", "From scratch, with just Python and maths."), LIGHT, 3.2),
        ("circ", L("Circuitos e Eletrônica", "Circuits and Electronics"), L("Faça a conta. Confira no osciloscópio.", "Do the maths. Check it on the scope."), DARK, 3.6),
        ("sql", "SQL", L("PostgreSQL de verdade, dentro do app.", "Real PostgreSQL, inside the app."), LIGHT, 3.4),
        ("sql-tx", L("Transações", "Transactions"), L("Veja um deadlock acontecer, passo a passo.", "Watch a deadlock happen, step by step."), LIGHT, 3.4),
    ]
    for i, (key, eb, title, theme, d) in enumerate(more):
        fp = os.path.join(WORK, f"{6 + i:02d}-{key}.png")
        frame(raw(key)[0], eb, title, theme, fp)
        still(fp, d, fp + ".mp4")
        segs.append((fp + ".mp4", title))

    # pares mostrados em sequência, com corte seco
    pairs = [
        (["sql-mer", "sql-der"], L("Modelagem", "Modeling"), L("Do diagrama conceitual às tabelas.", "From the conceptual diagram to tables."), LIGHT, 2.0),
        (["biblioteca", "biblioteca-livro"], L("Biblioteca", "Library"), L("Seis livros para ler com calma.", "Six books to read at your own pace."), LIGHT, 2.0),
    ]
    for j, (keys, eb, title, theme, d) in enumerate(pairs):
        imgs = []
        for key in keys:
            fp = os.path.join(WORK, f"{20 + j:02d}-{key}.png")
            frame(raw(key)[0], eb, title, theme, fp)
            imgs.append((fp, d))
        s = os.path.join(WORK, f"{20 + j:02d}-{keys[0]}.mp4")
        sequence(imgs, s)
        segs.append((s, title))

    fp = os.path.join(WORK, "30-visao-escura.png")
    title = L("Claro ou escuro. Do seu jeito.", "Light or dark. Your way.")
    frame(raw("visao-escura")[0], "Interface", title, DARK, fp)
    still(fp, 3.2, fp + ".mp4")
    segs.append((fp + ".mp4", title))

    # encerramento
    p = os.path.join(WORK, "40-fim.png")
    card(
        [
            ("ButureBlocks", "Inter-Bold", 96, "#f5f5f7@380"),
            (L("Grátis para Windows e Linux.", "Free for Windows and Linux."), "Inter-Medium", 40, "#f5f5f7@520"),
            (L("Código aberto para estudo", "Source available for study") + " · github.com/pedrobuture-ship-it/butureblocks", "Inter-Regular", 26, "#86868b@600"),
        ],
        p,
        140,
    )
    still(p, 4.6, p + ".mp4", zoom=False)
    segs.append((p + ".mp4", L("ButureBlocks. Grátis para Windows e Linux.", "ButureBlocks. Free for Windows and Linux.")))

    # junta tudo com transições suaves
    durs = [duration(f) for f, _ in segs]
    inputs: list[str] = []
    for f, _ in segs:
        inputs += ["-i", f]
    chain = []
    last = "[0:v]"
    offset = 0.0
    starts = [0.0]
    for i in range(1, len(segs)):
        offset += durs[i - 1] - XF
        starts.append(offset)
        tag = f"[v{i}]"
        chain.append(f"{last}[{i}:v]xfade=transition=fade:duration={XF}:offset={offset:.3f}{tag}")
        last = tag
    total = offset + durs[-1]
    silent = os.path.join(WORK, "video.mp4")
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *inputs, "-filter_complex", ";".join(chain), "-map", last,
        "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS), silent)

    # trilha com a duração exata do vídeo
    dry = os.path.join(WORK, "musica-seca.wav")
    music = os.path.join(WORK, "musica.wav")
    run(sys.executable, "-I", os.path.join(HERE, "synth_music.py"), f"{total:.3f}", dry)
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", dry, "-af",
        f"aecho=0.85:0.55:47|79|113|163:0.22|0.16|0.11|0.07,highpass=f=30,lowpass=f=11000,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st={total - 2.0:.3f}:d=2",
        "-t", f"{total:.3f}", "-ar", "48000", music)

    mp4 = os.path.join(OUT, "trailer.mp4")
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", silent, "-i", music, "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
        "-movflags", "+faststart", "-shortest", mp4)
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", mp4, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38",
        "-row-mt", "1", "-c:a", "libopus", "-b:a", "128k", os.path.join(OUT, "trailer.webm"))
    run("magick", os.path.join(WORK, "07-trilha.png"), "-resize", "1600x900", "-quality", "82", os.path.join(OUT, "poster.jpg"))

    with open(os.path.join(OUT, "trailer.vtt"), "w") as f:
        f.write("WEBVTT\n\n")
        for i, ((_, text), st, d) in enumerate(zip(segs, starts, durs)):
            f.write(f"{i + 1}\n{vtt_time(st)} --> {vtt_time(st + d - (XF if i < len(segs) - 1 else 0))}\n{text}\n\n")
    print(f"trailer: {total:.1f} s, {os.path.getsize(mp4) / 1e6:.1f} MB (mp4), {os.path.getsize(os.path.join(OUT, 'trailer.webm')) / 1e6:.1f} MB (webm)")


if __name__ == "__main__":
    main()
