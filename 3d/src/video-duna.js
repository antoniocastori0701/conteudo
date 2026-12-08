// Vídeo 1: Duna, de Frank Herbert. Uma cena por fala da narração.
// Os cenários são genéricos e low-poly, sem copiar o visual dos filmes.
import * as THREE from 'three';
import { criarMascote, CORES } from './mascote.js';
import { base, plano, livroDeitado } from './cenas.js';
import { animarMascote, encerramento, suave, pulo, entre } from './animacao.js';

// Duração de cada fala em segundos, medida na narração (python3 narrar.py audio/duna-narracao.mp3 audio/duna-cortes.json ...).
export const FALAS = [
  { texto: 'Esse livro foi lançado em 1965... e até hoje manda no cinema.', dur: 5.954 },
  { texto: 'Eu sou o Tomo, e hoje eu te conto Duna, de Frank Herbert, em um minuto. Sem spoiler do final!', dur: 5.936 },
  { texto: 'Imagina um planeta inteiro coberto de areia. Sem chuva, sem rios, com um calor que mata em poucas horas. Esse é Arrakis.', dur: 7.437 },
  { texto: 'Só que nessa areia existe a especiaria: a substância mais valiosa do universo. Quem controla Arrakis, controla todo mundo.', dur: 7.374 },
  { texto: 'O Imperador entrega o planeta para a família Atreides. O jovem Paul, a mãe dele, Jessica, e o pai, o duque Leto, se mudam para lá.', dur: 11.349 },
  { texto: 'Parece um presente... mas é uma armadilha. Os Harkonnen, inimigos antigos da família, preparam um ataque no meio da noite.', dur: 8.051 },
  { texto: 'Paul e a mãe fogem para o deserto profundo, onde vivem os Fremen, o povo que aprendeu a sobreviver na areia.', dur: 6.312 },
  { texto: 'E embaixo dessa areia vivem os vermes gigantes: criaturas do tamanho de prédios, que atacam qualquer coisa que faça barulho.', dur: 7.363 },
  { texto: 'Entre os Fremen existe uma profecia sobre um messias vindo de outro mundo. E Paul começa a ter visões do futuro...', dur: 6.995 },
  { texto: 'Vale a pena? Pra mim, nota 9. É política, religião e aventura num livro só. E o filme novo estreia dia 17 nos cinemas.', dur: 8.787 },
  { texto: 'Me conta: você leu o livro ou só viu os filmes? Segue o Tomo pra ver o próximo livro!', dur: 5.116 },
];
const PAUSA = 0.4;     // silêncio entre falas
const INICIO = 0.5;    // antes da primeira fala
const FIM_EXTRA = 2.6; // encerramento depois da última fala

// Textos de tela: [linhas, subtítulo]
const TELA = [
  [['Esse livro é de *1965*...'], 'e ainda manda no cinema'],
  [['*Duna*, de Frank Herbert'], 'em 1 minuto, sem spoiler do final'],
  [['*Arrakis*:', 'o planeta deserto']],
  [['A *especiaria*'], 'a coisa mais valiosa do universo'],
  [['A família *Atreides*'], 'ganha o planeta do Imperador'],
  [['Era uma *armadilha*']],
  [['Fuga para o *deserto*'], 'onde vivem os Fremen'],
  [['Os *vermes gigantes*']],
  [['Uma *profecia*...']],
  [['Vale a pena?', '*Nota 9/10*'], 'filme novo: 17/dez nos cinemas'],
  [['Leu o livro ou', 'só viu o *filme*?'], 'segue o Tomo!'],
];

// ---------- Peças low-poly ----------
const AREIA = 0xe9b26a, AREIA_ESCURA = 0xc98d4f, PEDRA = 0x9a6b4a;

function ilhaDeserto(raio = 2.6) {
  const g = new THREE.Group();
  const topo = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, 0.2, 9), plano(AREIA));
  topo.position.y = -0.1;
  const terra = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio * 0.72, 0.7, 9), plano(AREIA_ESCURA));
  terra.position.y = -0.55;
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(raio * 0.72, 1.3, 9), plano(PEDRA));
  ponta.rotation.x = Math.PI;
  ponta.position.y = -1.55;
  g.add(topo, terra, ponta);
  // Dunas: esferas achatadas meio enterradas
  const dunas = [[-1.2, -0.6, 0.9], [0.9, -1.1, 0.75], [1.3, 0.8, 0.8], [-0.7, 1.3, 0.65], [0.1, -1.9, 0.5], [-1.8, 0.6, 0.5]];
  dunas.forEach(([x, z, r], i) => {
    const d = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), plano(i % 2 ? AREIA : 0xf0c07c));
    d.scale.set(1.4, 0.38, 1);
    d.rotation.y = i;
    d.position.set(x, -0.05, z);
    g.add(d);
  });
  return g;
}

// Bonequinho low-poly: corpo em cone, cabeça, olhos e cabelo simples.
// cabelo: { cor, estilo: 'curto' | 'longo' | 'bagunçado' }; capuz = Fremen (rosto coberto, olhos azuis)
function pessoa(cor, altura = 0.5, capuz = false, cabelo = { cor: 0x3b2a1e, estilo: 'curto' }) {
  const g = new THREE.Group();
  const k = altura / 0.5;
  const corpo = new THREE.Mesh(new THREE.ConeGeometry(0.13 * k, altura * 0.8, 6), plano(cor));
  corpo.position.y = altura * 0.4;
  const r = 0.08 * k;
  const cabeca = new THREE.Group();
  cabeca.position.y = altura * 0.88;
  const rosto = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), plano(capuz ? cor : 0xf1c9a5));
  cabeca.add(rosto);
  g.add(corpo, cabeca);

  // Olhos (Fremen têm olhos azuis brilhantes)
  const branco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const pupilaMat = capuz ? new THREE.MeshBasicMaterial({ color: 0x4fc3ff }) : new THREE.MeshStandardMaterial({ color: 0x1c1030, roughness: 0.2 });
  for (const lado of [-1, 1]) {
    const olho = new THREE.Group();
    if (!capuz) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.3, 10, 8), branco);
      b.scale.z = 0.5;
      olho.add(b);
    }
    const p = new THREE.Mesh(new THREE.SphereGeometry(r * (capuz ? 0.2 : 0.17), 10, 8), pupilaMat);
    p.position.z = r * 0.1;
    olho.add(p);
    olho.position.set(lado * r * 0.38, r * 0.08, r * 0.86);
    cabeca.add(olho);
  }

  if (capuz) {
    // Capuz: cone sobre a cabeça
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, r * 1.6, 6), plano(cor));
    c.position.y = r * 0.75;
    cabeca.add(c);
  } else if (cabelo) {
    const m = plano(cabelo.cor);
    const topo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), m);
    topo.rotation.x = -0.25;
    topo.position.set(0, r * 0.05, -r * 0.08);
    cabeca.add(topo);
    if (cabelo.estilo === 'longo') {
      const tras = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 1.15, r * 2.2, 7, 1, true, Math.PI * 0.5, Math.PI), m);
      tras.position.set(0, -r * 0.7, -r * 0.05);
      tras.material.side = THREE.DoubleSide;
      cabeca.add(tras);
    }
    if (cabelo.estilo === 'bagunçado') {
      for (let i = 0; i < 5; i++) {
        const mecha = new THREE.Mesh(new THREE.ConeGeometry(r * 0.28, r * 0.6, 4), m);
        const ang = -0.9 + i * 0.45;
        mecha.position.set(Math.sin(ang) * r * 0.7, r * 0.85, Math.cos(ang) * r * 0.35);
        mecha.rotation.set(0.5, 0, -ang * 0.6);
        cabeca.add(mecha);
      }
    }
  }
  return g;
}

function nave(cor, inimiga = false) {
  const g = new THREE.Group();
  if (inimiga) {
    const casco = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), plano(cor));
    casco.scale.set(1.8, 0.5, 0.9);
    const luz = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
    luz.position.set(0.5, 0, 0);
    g.add(casco, luz);
  } else {
    const casco = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.5, 3, 6), plano(cor));
    casco.rotation.z = Math.PI / 2;
    g.add(casco);
    for (const lado of [-1, 1]) {
      const asa = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.5), plano(0xd8dde6));
      asa.position.set(0.05, 0.05, lado * 0.32);
      asa.userData.lado = lado;
      g.add(asa);
    }
  }
  return g;
}

function palacio() {
  const g = new THREE.Group();
  const pedra = plano(0xd9c3a0), escura = plano(0xb89c74), cupula = plano(0x6f8fa8);
  const baseP = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 1.2), escura);
  baseP.position.y = 0.25;
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 0.9), pedra);
  corpo.position.y = 0.8;
  const domo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), cupula);
  domo.position.y = 1.1;
  g.add(baseP, corpo, domo);
  for (const x of [-0.8, 0.8]) {
    const torre = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 1.4, 6), pedra);
    torre.position.set(x, 0.7, -0.3);
    const topo = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 6), cupula);
    topo.position.set(x, 1.55, -0.3);
    g.add(torre, topo);
  }
  const janelas = [];
  for (const x of [-0.4, 0, 0.4]) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.02), new THREE.MeshStandardMaterial({ color: 0x332211, emissive: 0xffb35a, emissiveIntensity: 0 }));
    j.position.set(x, 0.85, 0.46);
    janelas.push(j);
    g.add(j);
  }
  const bandeira = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.01), plano(0x2f7a4a));
  bandeira.position.set(0.15, 1.85, 0);
  const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 4), plano(0x444444));
  mastro.position.set(0, 1.75, 0);
  g.add(bandeira, mastro);
  g.userData.janelas = janelas;
  return g;
}

function verme() {
  const g = new THREE.Group();
  const pele = plano(0xb7865a);
  const aneis = [];
  for (let i = 0; i < 9; i++) {
    const r = 0.8 - i * 0.035;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.02, 0.42, 9), i % 2 ? pele : plano(0xa57449));
    aneis.push(seg);
    g.add(seg);
  }
  const boca = new THREE.Group();
  const borda = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.12, 6, 12), plano(0x8d5f3c));
  borda.rotation.x = Math.PI / 2;
  const goela = new THREE.Mesh(new THREE.CircleGeometry(0.7, 12), new THREE.MeshBasicMaterial({ color: 0x1a0d08 }));
  goela.rotation.x = -Math.PI / 2;
  goela.position.y = -0.02;
  boca.add(borda, goela);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const dente = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 4), plano(0xfff4e0));
    dente.position.set(Math.cos(a) * 0.6, 0.02, Math.sin(a) * 0.6);
    dente.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2);
    boca.add(dente);
  }
  g.add(boca);
  g.userData = { aneis, boca };
  return g;
}

function sombras(obj) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return obj;
}

function particulas(n, cor, tamanho, emissivo = true) {
  const grupo = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: cor, emissive: emissivo ? cor : 0, emissiveIntensity: emissivo ? 1.2 : 0, flatShading: true });
  for (let i = 0; i < n; i++) {
    const p = new THREE.Mesh(new THREE.TetrahedronGeometry(tamanho * (0.6 + ((i * 37) % 10) / 10)), m);
    p.userData = { x: Math.sin(i * 12.9898) * 2.2, z: Math.cos(i * 78.233) * 2.0, v: 0.4 + ((i * 13) % 7) / 10, f: i * 0.61 };
    grupo.add(p);
  }
  return grupo;
}

// ---------- Cena ----------
export function criar(largura, altura) {
  const { renderer, scene } = base(largura, altura, CORES.roxo);
  const ceu = new THREE.HemisphereLight(0xfff1dc, 0x3a2760, 1.4);
  const sol = new THREE.DirectionalLight(0xffffff, 2.6);
  sol.position.set(4, 7, 6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sol.shadow.bias = -0.0005;
  const contorno = new THREE.DirectionalLight(0xb9a0ff, 1.0);
  contorno.position.set(-5, 3, -4);
  scene.add(ceu, sol, contorno);

  // Linha do tempo: início e fim de cada fala
  const tempos = [];
  let t0 = INICIO;
  for (const f of FALAS) { tempos.push([t0, t0 + f.dur]); t0 += f.dur + PAUSA; }
  const duracao = t0 - PAUSA + FIM_EXTRA;
  // Cada cena começa 0,2 s antes da sua fala
  const inicioCena = tempos.map(([a]) => Math.max(0, a - 0.2));
  const cenaEm = (t) => { let i = 0; while (i + 1 < inicioCena.length && t >= inicioCena[i + 1]) i++; return i; };

  // --- Cenários (grupos que entram e saem) ---
  const sets = {};
  const add = (nome, g) => { sets[nome] = sombras(g); g.visible = false; scene.add(g); return g; };

  // Tomo com mini deserto (cenas 0, 1, 9, 10)
  const palco = add('tomo', new THREE.Group());
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.18, 8), plano(0x5b3f94));
  plat.position.y = -0.09;
  const platBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 0.4, 8), plano(0x3a2764));
  platBase.position.y = -0.38;
  palco.add(plat, platBase);
  const tomo = criarMascote();
  palco.add(tomo);
  const mini = ilhaDeserto(1.1);
  mini.scale.setScalar(0.8);
  mini.position.set(1.45, 2.4, -1.4);
  palco.add(mini);
  const pilha = new THREE.Group();
  [0xe8445a, 0x2f8a7a, CORES.mostarda].forEach((c, i) => {
    const l = livroDeitado(0.8, 0.55, 0.16, c);
    l.position.y = i * 0.16;
    l.rotation.y = i * 0.3 - 0.3;
    pilha.add(l);
  });
  pilha.position.set(-1.25, 0, 0.7);
  palco.add(pilha);

  // Deserto grande (cenas 2, 3, 6, 7, 8)
  const deserto = add('deserto', new THREE.Group());
  deserto.add(ilhaDeserto());
  const rochas = [[1.8, 0.2, 0.35], [-1.9, -0.7, 0.28], [0.4, 1.9, 0.3]];
  const pedras = [];
  rochas.forEach(([x, z, s]) => {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s), plano(PEDRA));
    r.scale.y = 1.4;
    r.position.set(x, s * 0.6, z);
    pedras.push(r);
    deserto.add(r);
  });
  const especiaria = particulas(60, 0xff8a1f, 0.06);
  deserto.add(especiaria);
  const CAB_PAUL = { cor: 0x2a1d16, estilo: 'bagunçado' }, CAB_JESSICA = { cor: 0x8a4b2a, estilo: 'longo' }, CAB_LETO = { cor: 0x2b2b2b, estilo: 'curto' };
  const fugitivos = [pessoa(0x3d5a80, 0.85, false, CAB_PAUL), pessoa(0x6b4f8a, 0.95, false, CAB_JESSICA)];
  fugitivos.forEach((p) => deserto.add(p));
  const fremen = [0, 1, 2].map(() => pessoa(0x8a6a48, 0.85, true));
  fremen.forEach((p, i) => { p.position.set(1.3 - i * 0.45, 0.2, -0.9 - i * 0.25); deserto.add(p); });
  const minhoca = verme();
  deserto.add(minhoca);
  const poeira = particulas(40, 0xd9a35f, 0.08, false);
  deserto.add(poeira);
  const profeta = pessoa(0x3d5a80, 1.0, false, CAB_PAUL);
  profeta.position.set(-1.2, 0.3, -0.6);
  deserto.add(profeta);
  const aneisLuz = [0, 1, 2].map((i) => {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.55 + i * 0.25, 0.025, 4, 40), new THREE.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0.8 }));
    a.position.set(-1.2, 0.85, -0.6);
    deserto.add(a);
    return a;
  });
  const luas = [0.28, 0.18].map((r, i) => {
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshBasicMaterial({ color: 0xf3ecff }));
    l.position.set(1.6 + i * 0.8, 2.3 + i * 0.35, -3.5);
    deserto.add(l);
    return l;
  });

  // Palácio (cenas 4 e 5)
  const cidade = add('palacio', new THREE.Group());
  cidade.add(ilhaDeserto());
  const pal = palacio();
  pal.position.set(0, 0, -0.5);
  cidade.add(pal);
  const familia = [pessoa(0x2f7a4a, 0.95, false, CAB_LETO), pessoa(0x6b4f8a, 0.85, false, CAB_JESSICA), pessoa(0x3d5a80, 0.7, false, CAB_PAUL)];
  familia.forEach((p) => cidade.add(p));
  const naveA = nave(0x8aa0b8);
  naveA.scale.setScalar(1.7);
  cidade.add(naveA);
  const inimigas = [0, 1, 2].map(() => nave(0x8a1f2b, true));
  inimigas.forEach((n) => { n.scale.setScalar(1.4); cidade.add(n); });
  const explosoes = [0, 1, 2, 3].map(() => {
    const e = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), new THREE.MeshBasicMaterial({ color: 0xffa23a, transparent: true }));
    cidade.add(e);
    return e;
  });

  const fim = encerramento(scene);
  const camera = new THREE.PerspectiveCamera(42, largura / altura, 0.1, 100);

  // Qual cenário cada cena usa, cor do fundo e se é noite
  const roteiroCenas = [
    { set: 'tomo', fundo: CORES.roxo },
    { set: 'tomo', fundo: CORES.roxo },
    { set: 'deserto', fundo: 0xf2a65a },
    { set: 'deserto', fundo: 0xd9774a },
    { set: 'palacio', fundo: 0xf2a65a },
    { set: 'palacio', fundo: 0x1b1638, noite: true },
    { set: 'deserto', fundo: 0x1b1638, noite: true },
    { set: 'deserto', fundo: 0xe08a4f },
    { set: 'deserto', fundo: 0x2b1b4a, noite: true },
    { set: 'tomo', fundo: CORES.roxo },
    { set: 'tomo', fundo: CORES.roxo },
  ];
  const corFundo = new THREE.Color();

  function atualizar(t) {
    const i = cenaEm(t);
    const c = roteiroCenas[i];
    const tl = t - inicioCena[i];                  // tempo dentro da cena
    const durCena = (inicioCena[i + 1] ?? duracao) - inicioCena[i];
    const mudouSet = i === 0 || roteiroCenas[i - 1].set !== c.set;

    // Cenário: entra com pulinho quando muda
    for (const [nome, g] of Object.entries(sets)) g.visible = nome === c.set;
    const g = sets[c.set];
    g.scale.setScalar(mudouSet ? Math.max(0.0001, pulo(entre(tl, 0, 0.45))) : 1);

    // Fundo e luz (transição suave de cor no começo da cena)
    const anterior = roteiroCenas[Math.max(0, i - 1)];
    corFundo.set(anterior.fundo).lerp(new THREE.Color(c.fundo), suave(entre(tl, 0, 0.5)));
    scene.background = corFundo;
    const noite = c.noite ? 1 : 0;
    ceu.intensity = 1.4 - noite * 0.8;
    sol.intensity = 2.6 - noite * 1.9;
    sol.color.set(noite ? 0x9fb4ff : 0xfff0d8);

    // Câmera padrão: órbita lenta em volta do cenário
    let raio = 12.5, alt = 4.4, alvoY = 1.0, ang = -0.3 + tl * 0.06, alvoX = 0, alvoZ = 0;

    // ---- Tomo ----
    if (c.set === 'tomo') {
      raio = 9.5; alt = 2.6; alvoY = 1.4; ang = Math.sin(t * 0.3) * 0.2;
      const caiu = i === 0 ? entre(t, 0, 0.8) : 1;
      tomo.position.y = caiu < 1 ? (1 - caiu * caiu) * 6 : 0;
      animarMascote(tomo, t, {
        impacto: i === 0 ? t - 0.8 : 99,
        acenar: (i === 1 && tl < 2.2) || (i === 10 && t > tempos[10][1] - 0.6),
        bracosParaCima: i === 9 && tl > 1.2 && tl < 3.4,
      });
      tomo.rotation.y = Math.sin(t * 0.8) * 0.15;
      mini.rotation.y = t * 0.3;
      mini.position.y = 2.4 + Math.sin(t * 1.4) * 0.12;
      mini.visible = i <= 1;
      pilha.visible = i >= 9;
      if (i === 10) fim.atualizar(t, tempos[10][1] - 0.6);
    }

    // ---- Deserto ----
    if (c.set === 'deserto') {
      especiaria.visible = i === 3;
      fugitivos.forEach((p) => (p.visible = i === 6));
      fremen.forEach((p) => (p.visible = i === 6));
      minhoca.visible = i === 7;
      pedras[2].visible = i !== 7;
      poeira.visible = i === 7;
      profeta.visible = i === 8;
      aneisLuz.forEach((a) => (a.visible = i === 8));
      luas.forEach((l) => (l.visible = c.noite === true));

      if (i === 2) { raio = 13 - tl * 0.25; alt = 6 - tl * 0.2; }
      if (i === 3) {
        raio = 8.5; alt = 2.8; ang = 0.4 + tl * 0.05;
        especiaria.children.forEach((p) => {
          const { x, z, v, f } = p.userData;
          const y = ((tl * v + f) % 3);
          p.position.set(x + Math.sin(tl + f) * 0.2, y, z);
          p.rotation.set(tl * 2 + f, tl, 0);
          p.scale.setScalar(Math.min(1, (3 - y) * 1.5));
        });
      }
      if (i === 6) {
        raio = 8.0; alt = 3.0; alvoY = 0.8;
        const k = tl / durCena;
        fugitivos.forEach((p, j) => {
          p.position.set(-2.0 + k * 2.6 + j * 0.25, 0.25 + Math.abs(Math.sin(tl * 8 + j)) * 0.04, 1.0 - k * 1.4 + j * 0.15);
          p.rotation.y = 0.2;
        });
        const aparece = suave(entre(tl, durCena * 0.45, durCena * 0.6));
        fremen.forEach((p) => p.scale.setScalar(Math.max(0.0001, aparece)));
      }
      if (i === 7) {
        raio = 8.5; alt = 2.2; alvoY = 1.7; ang = 0.2 + tl * 0.04;
        const sobe = suave(entre(tl, 0.4, 2.2));
        const { aneis, boca } = minhoca.userData;
        aneis.forEach((a, j) => {
          // Cada anel segue um arco que sai da areia; os que ainda estão embaixo ficam escondidos
          const ang2 = -0.2 + j * 0.2;
          const sub = -3.2 + sobe * 5.4 - j * 0.5;
          a.position.set(0.2 + Math.sin(ang2) * 0.4 + Math.sin(tl * 1.5 + j * 0.6) * 0.08, sub, -0.6 - j * 0.3 + Math.max(0, sub) * 0.35);
          a.rotation.x = 0.35;
          a.visible = sub > -0.35;
        });
        boca.position.set(aneis[0].position.x, aneis[0].position.y + 0.2, aneis[0].position.z + 0.12);
        boca.rotation.x = 1.0;
        boca.visible = aneis[0].visible;
        boca.children.slice(2).forEach((d, j) => (d.rotation.y = tl * 0.8 + j));
        poeira.children.forEach((p) => {
          const { x, z, v, f } = p.userData;
          const vida = (tl * v + f) % 1.6;
          p.position.set(0.3 + x * 0.6 * vida, vida * 2.0 - vida * vida * 0.9, 0.3 + z * 0.5 * vida);
          p.visible = sobe > 0.05;
        });
      }
      if (i === 8) {
        raio = 6.5; alt = 2.2; alvoY = 1.0; alvoX = -1.0; alvoZ = -0.5; ang = -0.3 + tl * 0.04;
        aneisLuz.forEach((a, j) => {
          a.rotation.set(Math.PI / 2 + Math.sin(tl + j) * 0.5, tl * (0.6 + j * 0.3), 0);
          a.material.opacity = 0.5 + 0.4 * Math.sin(tl * 3 + j);
        });
      }
    }

    // ---- Palácio ----
    if (c.set === 'palacio') {
      raio = 9.0; alt = 3.4; alvoY = 1.0;
      const noiteP = i === 5;
      pal.userData.janelas.forEach((j) => (j.material.emissiveIntensity = noiteP ? 1.5 : 0));
      familia.forEach((p) => (p.visible = !noiteP));
      naveA.visible = !noiteP;
      inimigas.forEach((n) => (n.visible = noiteP));
      explosoes.forEach((e) => (e.visible = noiteP));
      if (!noiteP) {
        const pousa = suave(entre(tl, 0, 2.2));
        naveA.position.set(0.9, 3.2 - pousa * 3.0, 1.3 - pousa * 0.2);
        naveA.rotation.y = -0.6;
        naveA.children.forEach((a) => { if (a.userData.lado) a.rotation.x = Math.sin(tl * 40) * 0.25 * a.userData.lado; });
        const anda = suave(entre(tl, 2.4, 5.5));
        familia.forEach((p, j) => {
          p.position.set(1.2 - anda * 1.0 - j * 0.3, 0.02, 1.1 - anda * 0.6 + j * 0.15);
          p.rotation.y = -0.55;
          p.scale.setScalar(Math.max(0.0001, suave(entre(tl, 2.0 + j * 0.15, 2.4 + j * 0.15))));
        });
      } else {
        raio = 9.5; ang = 0.2 + tl * 0.05;
        inimigas.forEach((n, j) => {
          const chega = suave(entre(tl, 0.8 + j * 0.3, 2.4 + j * 0.3));
          n.position.set(-3.5 + chega * (2.6 + j * 0.9), 2.4 + j * 0.35 + Math.sin(tl * 2 + j) * 0.08, 0.6 - j * 0.6);
        });
        explosoes.forEach((e, j) => {
          const vida = (tl - 2.8 - j * 0.6);
          const k = vida > 0 ? (vida % 1.2) / 1.2 : -1;
          e.visible = k >= 0;
          if (k >= 0) {
            e.scale.setScalar(0.4 + k * 1.6);
            e.material.opacity = 1 - k;
            e.position.set([-0.6, 0.7, 0.1, -0.2][j], [0.9, 1.1, 1.5, 0.5][j], [-0.3, -0.4, -0.6, 0.2][j]);
          }
        });
      }
    }

    camera.position.set(alvoX + Math.sin(ang) * raio, alt, alvoZ + Math.cos(ang) * raio);
    camera.lookAt(alvoX, alvoY, alvoZ);
  }

  function textos(t) {
    const i = cenaEm(t);
    const [linhas, sub] = TELA[i];
    const a = inicioCena[i] + 0.1;
    const b = (inicioCena[i + 1] ?? duracao) - 0.05;
    return [{ linhas, sub, entrada: suave(entre(t, a, a + 0.3)), saida: i < TELA.length - 1 ? suave(entre(t, b - 0.25, b)) : 0 }];
  }

  return { renderer, scene, camera, duracao, atualizar, textos, tempos };
}
