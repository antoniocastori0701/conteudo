#!/bin/sh
# Mistura a trilha por baixo da narração, abaixando a música quando há voz.
# Uso: ./mixar-trilha.sh video-narrado.mp4 trilha.wav saida.mp4
set -e
ffmpeg -y -loglevel error -i "$1" -i "$2" -filter_complex "
[0:a]asplit=2[voz][chave];
[1:a]volume=0.035[mus];
[mus][chave]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[musd];
[voz][musd]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$3"
echo salvo "$3"
