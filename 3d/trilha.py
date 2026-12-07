"""Trilha sonora original e simples, gerada por código (sem direitos autorais de terceiros).

Clima alegre e leve: pluck tipo ukulele/marimba em C-G-Am-F, baixo suave, chocalho e um sininho no fim.
Uso: python3 trilha.py <duracao_em_segundos> <saida.wav>
"""
import sys
import wave
import numpy as np

SR = 44100
BPM = 104
BATIDA = 60 / BPM
dur = float(sys.argv[1]) if len(sys.argv) > 1 else 25.5
saida = sys.argv[2] if len(sys.argv) > 2 else "saida/trilha.wav"
N = int(SR * (dur + 1))
mix = np.zeros((N, 2))
rng = np.random.default_rng(3)


def nota(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def pluck(freq, comp, brilho=0.5):
    """Karplus-Strong: corda dedilhada."""
    n = int(SR * comp)
    p = int(SR / freq)
    buf = rng.uniform(-1, 1, p)
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.994 * ((1 - brilho) * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + brilho * buf[i % p])
    env = np.minimum(1, np.arange(n) / 40)
    return out * env


def sino(freq, comp):
    t = np.arange(int(SR * comp)) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2.76 * t)) * np.exp(-t * 3)


def baixo(freq, comp):
    t = np.arange(int(SR * comp)) / SR
    env = np.minimum(1, t / 0.01) * np.exp(-t * 2.2)
    return (np.sin(2 * np.pi * freq * t) + 0.15 * np.sin(2 * np.pi * freq * 2 * t)) * env


def chocalho(comp=0.07):
    n = int(SR * comp)
    ruido = rng.uniform(-1, 1, n)
    ruido = np.diff(ruido, prepend=0)  # tira os graves
    return ruido * np.exp(-np.arange(n) / SR * 60)


def por(sinal, t, vol, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    s = sinal[: N - i] * vol
    mix[i : i + len(s), 0] += s * (1 - pan) / 1
    mix[i : i + len(s), 1] += s * (1 + pan) / 1


# Acordes (fundamental do baixo, notas do arpejo)
acordes = [
    (48, [60, 64, 67, 72]),  # C
    (43, [59, 62, 67, 71]),  # G
    (45, [60, 64, 69, 72]),  # Am
    (41, [60, 65, 69, 72]),  # F
]
padrao = [0, 1, 2, 3, 2, 1, 2, 3]  # arpejo em colcheias
compasso = 4 * BATIDA
t = 0.0
k = 0
while t < dur:
    fund, notas = acordes[k % 4]
    por(baixo(nota(fund), compasso * 0.9), t, 0.32)
    por(baixo(nota(fund), BATIDA * 0.9), t + 2.5 * BATIDA, 0.18)
    for j, idx in enumerate(padrao):
        tt = t + j * BATIDA / 2
        por(pluck(nota(notas[idx]), 0.9, 0.3), tt, 0.22 if j % 2 == 0 else 0.15, pan=-0.25 + 0.5 * (j % 2))
    for j in range(8):
        por(chocalho(), t + j * BATIDA / 2, 0.05 if j % 2 else 0.025, pan=0.3)
    t += compasso
    k += 1

# Sininho de fechamento (C maior) perto do fim, para o encerramento com o Tomo
for i, m in enumerate([72, 76, 79, 84]):
    por(sino(nota(m), 2.0), dur - 6.8 + i * 0.12, 0.12, pan=-0.3 + 0.2 * i)

# Fade-in/out e normalização
env = np.ones(N)
fi = int(0.4 * SR)
env[:fi] = np.linspace(0, 1, fi)
fim = int(dur * SR)
fo = int(1.5 * SR)
env[fim - fo : fim] = np.linspace(1, 0, fo)
env[fim:] = 0
mix *= env[:, None]
mix = mix[:fim]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.8
dados = (mix * 32767).astype(np.int16)
with wave.open(saida, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(dados.tobytes())
print("salvo", saida)
