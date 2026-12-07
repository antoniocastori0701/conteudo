#!/bin/sh
# Encaixa as 5 falas da narração (um arquivo só) nas cenas do vídeo de introdução.
# Cortes medidos pelas pausas do áudio: [início, fim] de cada fala -> momento em que entra no vídeo.
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i saida/video-intro.mp4 -i audio/intro-narracao.mp3 -filter_complex "
[1:a]atrim=0:3.61,asetpts=PTS-STARTPTS,afade=t=out:st=3.55:d=0.06,adelay=600|600[f1];
[1:a]atrim=3.92:6.58,asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=2.6:d=0.06,adelay=4600|4600[f2];
[1:a]atrim=6.92:10.30,asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=3.32:d=0.06,adelay=7650|7650[f3];
[1:a]atrim=10.62:13.48,asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=2.8:d=0.06,adelay=11350|11350[f4];
[1:a]atrim=13.79:16.50,asetpts=PTS-STARTPTS,afade=t=in:d=0.04,adelay=14650|14650[f5];
[f1][f2][f3][f4][f5]amix=inputs=5:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,apad[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 44100 -ac 2 -shortest -movflags +faststart saida/video-intro-narrado.mp4
echo salvo saida/video-intro-narrado.mp4
