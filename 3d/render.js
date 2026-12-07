// Renderiza as cenas em PNG usando o Chromium do Playwright.
// Uso: node render.js [perfil|diorama|todas]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
// O Playwright pode estar instalado globalmente; o require encontra pelos caminhos do Node.
const { chromium } = createRequire(import.meta.url)('playwright');

const raiz = path.dirname(fileURLToPath(import.meta.url));
const saida = path.join(raiz, 'saida');
fs.mkdirSync(saida, { recursive: true });

const tipos = { '.js': 'text/javascript', '.html': 'text/html' };
const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') {
    res.setHeader('Content-Type', 'text/html');
    return res.end(`<!doctype html><html><head><style>body{margin:0}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
</head><body><script type="module">
import * as cenas from '/src/cenas.js';
window.renderizar = (nome, l, a) => {
  document.body.innerHTML = '';
  const { renderer, scene, camera } = cenas[nome](l, a);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
};
window.pronto = true;
</script></body></html>`);
  }
  const arquivo = path.join(raiz, url);
  if (!arquivo.startsWith(raiz) || !fs.existsSync(arquivo)) { res.statusCode = 404; return res.end(); }
  res.setHeader('Content-Type', tipos[path.extname(arquivo)] || 'application/octet-stream');
  fs.createReadStream(arquivo).pipe(res);
});

const trabalhos = {
  perfil: [['perfil', 1024, 1024, 'foto-perfil.png']],
  diorama: [['diorama', 1080, 1920, 'diorama-exemplo.png']],
};
const escolha = process.argv[2] || 'todas';
const lista = escolha === 'todas' ? Object.values(trabalhos).flat() : trabalhos[escolha];

await new Promise((r) => servidor.listen(0, r));
const porta = servidor.address().port;
const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pagina = await navegador.newPage();
pagina.on('console', (m) => console.log('[pagina]', m.text()));
pagina.on('pageerror', (e) => console.error('[erro]', e.message));
await pagina.goto(`http://localhost:${porta}/`);
await pagina.waitForFunction(() => window.pronto);
for (const [cena, l, a, nome] of lista) {
  const dados = await pagina.evaluate(([c, l, a]) => window.renderizar(c, l, a), [cena, l, a]);
  fs.writeFileSync(path.join(saida, nome), Buffer.from(dados.split(',')[1], 'base64'));
  console.log('salvo', nome);
}
await navegador.close();
servidor.close();
