// Renderiza um vídeo quadro a quadro e junta em MP4 com o ffmpeg.
// Uso: node video.js intro [--fps 30] [--teste 5]   (--teste N renderiza só N quadros-chave em PNG)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const raiz = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const nome = args[0] || 'intro';
const fps = Number(args[args.indexOf('--fps') + 1]) || 30;
const teste = args.includes('--teste') ? Number(args[args.indexOf('--teste') + 1]) : 0;
// --ss N: renderiza N vezes maior e reduz (supersampling), para bordas mais nítidas
const ss = args.includes('--ss') ? Number(args[args.indexOf('--ss') + 1]) : 1;
const L = 1080, A = 1920;

const tipos = { '.js': 'text/javascript' };
const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') {
    res.setHeader('Content-Type', 'text/html');
    return res.end(`<!doctype html><html><head><style>body{margin:0}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
</head><body><script type="module">
import { criar } from '/src/video-${nome}.js';
const v = criar(${L}, ${A});
v.renderer.setPixelRatio(${ss});
v.renderer.setSize(${L}, ${A});
const tela = document.createElement('canvas');
tela.width = ${L}; tela.height = ${A};
const ctx = tela.getContext('2d');
await document.fonts.load('900 90px Inter');
await document.fonts.load('800 50px Inter');

function linhaRica(texto, y, tamanho) {
  // Partes entre *asteriscos* ficam amarelas
  const partes = texto.split('*');
  ctx.font = '900 ' + tamanho + 'px Inter';
  const largura = partes.reduce((s, p) => s + ctx.measureText(p).width, 0);
  let x = (${L} - largura) / 2;
  partes.forEach((p, i) => {
    ctx.lineWidth = tamanho * 0.2;
    ctx.strokeStyle = '#1c1030';
    ctx.lineJoin = 'round';
    ctx.strokeText(p, x, y);
    ctx.fillStyle = i % 2 ? '#F5B700' : '#FFFFFF';
    ctx.fillText(p, x, y);
    x += ctx.measureText(p).width;
  });
}

window.quadro = (t) => {
  v.atualizar(t);
  v.renderer.render(v.scene, v.camera);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(v.renderer.domElement, 0, 0, ${L}, ${A});
  ctx.textBaseline = 'middle';
  for (const bloco of v.textos(t)) {
    const alfa = bloco.entrada * (1 - bloco.saida);
    ctx.save();
    ctx.globalAlpha = alfa;
    const desloc = (1 - bloco.entrada) * 40;
    const tam = 88;
    let y = 300 + desloc;
    for (const l of bloco.linhas) { linhaRica(l, y, tam); y += tam * 1.15; }
    if (bloco.sub) linhaRica('*' + bloco.sub + '*', y + 10, 50);
    ctx.restore();
  }
  return tela.toDataURL('image/jpeg', 0.97);
};
window.duracao = v.duracao;
window.pronto = true;
</script></body></html>`);
  }
  const arquivo = path.join(raiz, url);
  if (!arquivo.startsWith(raiz) || !fs.existsSync(arquivo)) { res.statusCode = 404; return res.end(); }
  res.setHeader('Content-Type', tipos[path.extname(arquivo)] || 'application/octet-stream');
  fs.createReadStream(arquivo).pipe(res);
});

await new Promise((r) => servidor.listen(0, r));
const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pagina = await navegador.newPage();
pagina.on('pageerror', (e) => console.error('[erro]', e.message));
await pagina.goto(`http://localhost:${servidor.address().port}/`);
await pagina.waitForFunction(() => window.pronto, null, { timeout: 60000 });
const duracao = await pagina.evaluate(() => window.duracao);

const pasta = path.join(raiz, 'saida', `quadros-${nome}`);
fs.rmSync(pasta, { recursive: true, force: true });
fs.mkdirSync(pasta, { recursive: true });
const total = Math.round(duracao * fps);
const indices = teste ? Array.from({ length: teste }, (_, i) => Math.floor((i + 0.5) * total / teste)) : [...Array(total).keys()];
const t0 = Date.now();
for (const [n, i] of indices.entries()) {
  const dados = await pagina.evaluate((t) => window.quadro(t), i / fps);
  const arq = teste ? `teste-${(i / fps).toFixed(1)}s.jpg` : `q${String(i).padStart(5, '0')}.jpg`;
  fs.writeFileSync(path.join(pasta, arq), Buffer.from(dados.split(',')[1], 'base64'));
  if (n % 60 === 0) console.log(`quadro ${n + 1}/${indices.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
await navegador.close();
servidor.close();

if (!teste) {
  const mp4 = path.join(raiz, 'saida', `video-${nome}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(pasta, 'q%05d.jpg'),
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-preset', 'slow', '-profile:v', 'high', '-c:a', 'aac', '-movflags', '+faststart', mp4]);
  console.log('salvo', mp4);
}
