#!/usr/bin/env python3
"""Trilha "clean" para o trailer, sintetizada do zero (sem samples nem direitos de terceiros).

Pad suave, arpejo de piano elétrico, grave discreto e percussão leve, em Ré maior a 96 BPM:
Dmaj9 → Bm7 → Gmaj7 → A6sus. Só usa a biblioteca padrão do Python.

Uso: synth_music.py <segundos> <saida.wav>
"""
import math
import random
import struct
import sys
import wave
from array import array

SR = 44100
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT

def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)

# acordes (MIDI): D3=50
CHORDS = [
    {"root": 38, "pad": [62, 66, 69, 73, 76], "arp": [74, 78, 81, 85, 88, 85, 81, 78]},  # Dmaj9
    {"root": 35, "pad": [59, 62, 66, 69, 73], "arp": [71, 74, 78, 81, 86, 81, 78, 74]},  # Bm7(add9)
    {"root": 31, "pad": [59, 62, 66, 67, 71], "arp": [67, 71, 74, 78, 83, 78, 74, 71]},  # Gmaj7
    {"root": 33, "pad": [57, 61, 64, 66, 71], "arp": [69, 73, 76, 78, 81, 78, 76, 73]},  # A6sus
]


def main() -> None:
    total = float(sys.argv[1]) if len(sys.argv) > 1 else 42.0
    out = sys.argv[2] if len(sys.argv) > 2 else "musica.wav"
    n = int(total * SR)
    L = array("f", bytes(4 * n))
    R = array("f", bytes(4 * n))

    def add(start: float, samples, pan: float = 0.0) -> None:
        i0 = int(start * SR)
        gl = math.cos((pan + 1) * math.pi / 4)
        gr = math.sin((pan + 1) * math.pi / 4)
        for k, v in enumerate(samples):
            i = i0 + k
            if i >= n:
                break
            L[i] += v * gl
            R[i] += v * gr

    two_pi = 2 * math.pi

    # pad: notas longas com ataque lento, levemente desafinadas (coro), um acorde por compasso
    def pad_note(f: float, dur: float, gain: float):
        m = int(dur * SR)
        att, rel = 0.9 * SR, 1.2 * SR
        out_ = [0.0] * m
        for det in (-0.0018, 0.0018):
            w = two_pi * f * (1 + det) / SR
            for k in range(m):
                env = min(1.0, k / att) * min(1.0, (m - k) / rel)
                out_[k] += math.sin(w * k) * env * gain * 0.5
        return out_

    # piano elétrico: fundamental + harmônicos que somem rápido, decaimento exponencial
    def ep_note(f: float, gain: float, dur: float = 1.4):
        m = int(dur * SR)
        w = two_pi * f / SR
        out_ = [0.0] * m
        for k in range(m):
            t = k / SR
            a = min(1.0, t / 0.004)
            out_[k] = gain * a * (
                math.sin(w * k) * math.exp(-t / 0.55)
                + 0.28 * math.sin(2 * w * k) * math.exp(-t / 0.18)
                + 0.08 * math.sin(3 * w * k + 0.5) * math.exp(-t / 0.09)
            )
        return out_

    def bass_note(f: float, gain: float, dur: float):
        m = int(dur * SR)
        w = two_pi * f / SR
        return [gain * min(1.0, k / 400) * math.exp(-k / SR / 0.9) * (math.sin(w * k) + 0.15 * math.sin(2 * w * k)) for k in range(m)]

    def kick(gain: float):
        m = int(0.28 * SR)
        out_ = []
        ph = 0.0
        for k in range(m):
            t = k / SR
            f = 48 + 70 * math.exp(-t / 0.035)
            ph += two_pi * f / SR
            out_.append(gain * math.sin(ph) * math.exp(-t / 0.12))
        return out_

    rnd = random.Random(7)

    def tick(gain: float):
        m = int(0.05 * SR)
        prev = 0.0
        out_ = []
        for k in range(m):
            x = rnd.uniform(-1, 1)
            hp = x - prev  # passa-altas simples
            prev = x
            out_.append(gain * hp * math.exp(-k / SR / 0.012))
        return out_

    bars = int(math.ceil(total / BAR))
    end_music = total - 3.2  # depois disso, só o acorde final soando
    for b in range(bars):
        t0 = b * BAR
        if t0 >= end_music:
            break
        ch = CHORDS[b % len(CHORDS)]
        dur = min(BAR + 1.6, total - t0)
        for i, note in enumerate(ch["pad"]):
            add(t0, pad_note(hz(note), dur, 0.030), pan=(-0.5 + i * 0.25))
        if t0 >= BAR * 1:  # arpejo entra no 2º compasso
            for s, note in enumerate(ch["arp"]):
                ts = t0 + s * BEAT / 2
                if ts < end_music:
                    add(ts, ep_note(hz(note), 0.060 if s % 2 == 0 else 0.045), pan=(-0.35 if s % 2 else 0.35))
        if t0 >= BAR * 2:  # grave a partir do 3º compasso
            add(t0, bass_note(hz(ch["root"]), 0.11, BAR * 0.95))
            add(t0 + 2.5 * BEAT, bass_note(hz(ch["root"] + 7), 0.06, BEAT * 1.4))
        if BAR * 4 <= t0 < end_music - BAR:  # percussão leve no meio
            for beat in range(4):
                tb = t0 + beat * BEAT
                if beat in (0, 2):
                    add(tb, kick(0.16))
                else:
                    add(tb, tick(0.022), pan=0.2)
                add(tb + BEAT / 2, tick(0.011), pan=-0.2)

    # final: acorde de Dmaj9 com piano e pad soando até o fim
    for i, note in enumerate([62, 66, 69, 73, 76, 81]):
        add(end_music, ep_note(hz(note), 0.05, 3.2), pan=(-0.4 + i * 0.16))
    for note in [50, 57, 62, 66, 69]:
        add(end_music, pad_note(hz(note), total - end_music, 0.03))
    add(end_music, bass_note(hz(38), 0.12, 3.0))

    # entrada e saída suaves; normaliza para não saturar
    fade_in, fade_out = int(0.6 * SR), int(2.2 * SR)
    peak = 1e-9
    for i in range(n):
        g = min(1.0, i / fade_in) * min(1.0, (n - i) / fade_out)
        L[i] *= g
        R[i] *= g
        peak = max(peak, abs(L[i]), abs(R[i]))
    norm = 0.89 / peak
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for i in range(n):
            frames += struct.pack("<hh", int(L[i] * norm * 32767), int(R[i] * norm * 32767))
        w.writeframes(bytes(frames))


if __name__ == "__main__":
    main()
