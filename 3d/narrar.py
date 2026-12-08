"""Corta a narração (um arquivo com todas as falas) e reposiciona cada fala com pausas fixas.

Uso: python3 narrar.py audio.mp3 cortes.json saida.wav [inicio=0.5] [pausa=0.4]
Imprime as durações das falas para colar em FALAS[].dur no vídeo.
"""
import json, subprocess, sys

audio, cortes, saida = sys.argv[1:4]
inicio = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
pausa = float(sys.argv[5]) if len(sys.argv) > 5 else 0.4
cortes = json.load(open(cortes))
filtros, rotulos, t, durs = [], [], inicio, []
for i, (a, b) in enumerate(cortes):
    a2, b2 = max(0, a - 0.03), b + 0.06
    d = b2 - a2
    ms = int(t * 1000)
    filtros.append(f"[0:a]atrim={a2}:{b2},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d-0.06:.3f}:d=0.06,adelay={ms}|{ms}[f{i}]")
    rotulos.append(f"[f{i}]")
    durs.append(round(d, 3))
    t += d + pausa
filtros.append("".join(rotulos) + f"amix=inputs={len(cortes)}:normalize=0[a]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", audio, "-filter_complex", ";".join(filtros),
                "-map", "[a]", "-ac", "2", "-ar", "44100", saida], check=True)
print(json.dumps(durs))
