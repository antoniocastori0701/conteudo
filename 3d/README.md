# Livro em 3D: cenas por código

Mascote e cenas do canal feitos com Three.js e renderizados no Chromium.

```
cd 3d
npm install            # instala o three.js
npm install playwright && npx playwright install chromium   # se ainda não tiver
node render.js         # gera saida/foto-perfil.png e saida/diorama-exemplo.png
```

- `src/mascote.js`: o livro-mascote (cores da marca em `CORES`).
- `src/cenas.js`: foto de perfil e diorama de exemplo (floresta de neve).
- `render.js`: abre as cenas no navegador e salva os PNGs em `saida/`.
