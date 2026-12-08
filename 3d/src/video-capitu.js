// Vídeo: "Capitu traiu ou não?" (Dom Casmurro, Machado de Assis). Formato de julgamento, com o Tomo de juiz.
// Não revela o final do livro: fica na dúvida central, que é pública e famosa.
import * as THREE from 'three';
import { criarMascote, CORES } from './mascote.js';
import { base, plano, livroDeitado } from './cenas.js';
import { animarMascote, encerramento, suave, pulo, entre } from './animacao.js';
import { pessoa } from './personagens.js';

// Durações medidas na narração (python3 narrar.py audio/capitu-narracao.mp3 audio/capitu-cortes.json ...).
export const FALAS = [
  { texto: 'Capitu traiu ou não traiu? Essa pergunta divide o Brasil há mais de 120 anos.', dur: 6.14 },
  { texto: 'Eu sou o Tomo, e hoje a gente vai julgar Dom Casmurro, de Machado de Assis. Você decide no final!', dur: 5.92 },
  { texto: 'Bentinho e Capitu se apaixonam ainda crianças, vizinhos no Rio de Janeiro. Ela tinha os famosos olhos de ressaca: olhos que puxam a gente, como o mar.', dur: 9.99 },
  { texto: 'Eles se casam, e o melhor amigo de Bentinho, Escobar, vive com eles. Até que nasce o filho do casal, Ezequiel.', dur: 6.73 },
  { texto: 'Com o tempo, Bentinho começa a achar que o menino é a cara do Escobar. E o ciúme toma conta de tudo.', dur: 5.87 },
  { texto: 'De um lado, a acusação: os olhares de Capitu, e o menino cada vez mais parecido com Escobar.', dur: 6.13 },
  { texto: 'Do outro, a defesa: quem conta a história é o próprio Bentinho. Um narrador ciumento, que desconfiava de tudo desde criança.', dur: 7.75 },
  { texto: 'Ou seja: a gente só conhece a versão dele. E a Capitu nunca pôde se defender.', dur: 5.12 },
  { texto: 'Machado de Assis nunca deu a resposta. Mais de cem anos depois, a gente continua discutindo. E é isso que faz o livro ser genial.', dur: 8.29 },
  { texto: 'Vale a pena? Nota 10. E como é domínio público, dá pra ler de graça.', dur: 4.48 },
  { texto: 'E aí: Capitu traiu ou não traiu? Comenta aqui embaixo... e segue o Tomo!', dur: 5.33 },
];
const PAUSA = 0.4, INICIO = 0.5, FIM_EXTRA = 2.6;

const TELA = [
  [['Capitu *traiu*', 'ou *não traiu*?'], 'a dúvida de mais de 120 anos'],
  [['O julgamento de', '*Dom Casmurro*'], 'de Machado de Assis'],
  [['Os *olhos de ressaca*'], 'Bentinho e Capitu, ainda crianças'],
  [['O melhor amigo:', '*Escobar*']],
  [['O *ciúme*'], 'o menino é a cara do Escobar?'],
  [['*Acusação*'], 'os olhares e a semelhança'],
  [['*Defesa*'], 'quem conta é o próprio Bentinho'],
  [['Só *um lado*', 'da história']],
  [['Machado *nunca*', 'respondeu']],
  [['Vale a pena?', '*Nota 10/10*'], 'domínio público: dá pra ler de graça'],
  [['*Traiu* ou', '*não traiu*?'], 'comenta aí e segue o Tomo!'],
];

// ---------- Personagens ----------
const CAB_BENTO = { cor: 0x1f1a17, estilo: 'curto' };
const CAB_CAPITU = { cor: 0x2a1a12, estilo: 'longo' };
const CAB_ESCOBAR = { cor: 0x7a4a26, estilo: 'bagunçado' };

// ---------- Peças ----------
function plataforma(raio, corTopo, corLado) {
  const g = new THREE.Group();
  const topo = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, 0.2, 8), plano(corTopo));
  topo.position.y = -0.1;
  const lado = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio * 0.75, 0.6, 8), plano(corLado));
  lado.position.y = -0.5;
  g.add(topo, lado);
  return g;
}

function interrogacao(cor = CORES.mostarda) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.35, flatShading: true });
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 6, 16, Math.PI * 1.25), m);
  arco.rotation.z = -Math.PI * 0.25;
  arco.position.y = 0.55;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 6), m);
  haste.position.set(0, 0.12, 0);
  const ponto = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), m);
  ponto.position.y = -0.3;
  g.add(arco, haste, ponto);
  return g;
}

function balanca() {
  const g = new THREE.Group();
  const ouro = new THREE.MeshStandardMaterial({ color: 0xffd34d, metalness: 0.6, roughness: 0.3, flatShading: true });
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.15, 8), ouro);
  pe.position.y = 0.07;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 8), ouro);
  poste.position.y = 1.1;
  const topo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), ouro);
  topo.position.y = 2.15;
  const braco = new THREE.Group();
  braco.position.y = 2.05;
  const viga = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.07, 0.07), ouro);
  braco.add(viga);
  const pratos = [-1, 1].map((lado) => {
    const p = new THREE.Group();
    p.position.x = lado * 1.05;
    for (const a of [0, 2.1, 4.2]) {
      const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.8, 4), ouro);
      fio.position.set(Math.cos(a) * 0.15, -0.4, Math.sin(a) * 0.15);
      fio.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
      p.add(fio);
    }
    const prato = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.08, 10), ouro);
    prato.position.y = -0.82;
    p.add(prato);
    braco.add(p);
    return p;
  });
  g.add(pe, poste, topo, braco);
  g.userData = { braco, pratos };
  return g;
}

function casa(cor, larg = 0.9) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.9, 0.7), plano(cor));
  corpo.position.y = 0.45;
  const telhado = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, larg + 0.1, 3), plano(0xb5533c));
  telhado.rotation.z = Math.PI / 2;
  telhado.rotation.x = Math.PI / 2 + Math.PI;
  telhado.scale.set(1, 1, 0.9);
  telhado.position.y = 1.08;
  g.add(corpo, telhado);
  const vidro = plano(0x3d6a8a);
  for (const x of [-larg * 0.25, larg * 0.25]) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.02), vidro);
    j.position.set(x, 0.62, 0.36);
    g.add(j);
  }
  const porta = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.02), plano(0x5a3a22));
  porta.position.set(0, 0.18, 0.36);
  g.add(porta);
  return g;
}

function mar() {
  const geo = new THREE.PlaneGeometry(9, 3, 36, 10);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, plano(0x2f8fb5, { roughness: 0.4 }));
  m.userData.base = geo.attributes.position.array.slice();
  return m;
}

function nuvem(cor) {
  const g = new THREE.Group();
  [[0, 0, 0.35], [0.32, -0.05, 0.27], [-0.32, -0.05, 0.27], [0.12, 0.18, 0.25]].forEach(([x, y, r]) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), plano(cor));
    b.position.set(x, y, 0);
    g.add(b);
  });
  return g;
}

function sombras(obj) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return obj;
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
  const holofote = new THREE.SpotLight(0xffffff, 0, 12, 0.5, 0.6);
  holofote.position.set(0, 6, 2);
  scene.add(ceu, sol, contorno, holofote, holofote.target);

  const tempos = [];
  let t0 = INICIO;
  for (const f of FALAS) { tempos.push([t0, t0 + f.dur]); t0 += f.dur + PAUSA; }
  const duracao = t0 - PAUSA + FIM_EXTRA;
  const inicioCena = tempos.map(([a]) => Math.max(0, a - 0.2));
  const cenaEm = (t) => { let i = 0; while (i + 1 < inicioCena.length && t >= inicioCena[i + 1]) i++; return i; };

  const sets = {};
  const add = (nome, g) => { sets[nome] = sombras(g); g.visible = false; scene.add(g); return g; };

  // --- Tribunal ---
  const trib = add('tribunal', new THREE.Group());
  trib.add(plataforma(2.6, 0x8a5a3b, 0x5e3a25));
  // Piso em xadrez
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
    if (x * x + z * z > 6) continue;
    const ladrilho = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.02, 0.58), plano((x + z) % 2 ? 0xa46d48 : 0x7d4f33));
    ladrilho.position.set(x * 0.6, 0.01, z * 0.6);
    trib.add(ladrilho);
  }
  const madeira = plano(0x6b3f26), madeiraClara = plano(0x8c5a38);
  const tablado = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 1.0), madeira);
  tablado.position.set(0, 0.17, -1.4);
  const bancada = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.6, 0.35), madeiraClara);
  bancada.position.set(0, 0.65, -0.95);
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 0.37), plano(0xffd34d, { metalness: 0.5 }));
  faixa.position.set(0, 0.92, -0.95);
  trib.add(tablado, bancada, faixa);
  const juiz = criarMascote();
  juiz.scale.setScalar(0.75);
  juiz.position.set(0, 0.35, -1.5);
  trib.add(juiz);
  // Martelo na mão direita do Tomo
  const martelo = new THREE.Group();
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 6), plano(0x4a2a18));
  cabo.rotation.z = Math.PI / 2;
  cabo.position.x = 0.2;
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 8), plano(0x5e3a25));
  cabeca.position.x = 0.45;
  martelo.add(cabo, cabeca);
  martelo.position.set(0.18, -0.44, 0.05);
  juiz.userData.bracos[1].add(martelo);
  // Púlpitos de acusação (esquerda) e defesa (direita)
  const pulpitos = [-1, 1].map((lado) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.5), madeiraClara);
    p.position.set(lado * 1.5, 0.4, 0.6);
    trib.add(p);
    return p;
  });
  const luzAcus = new THREE.PointLight(0xff4b4b, 0, 3.5, 1.5);
  luzAcus.position.set(-1.5, 1.6, 0.9);
  const luzDef = new THREE.PointLight(0x4b9bff, 0, 3.5, 1.5);
  luzDef.position.set(1.5, 1.6, 0.9);
  trib.add(luzAcus, luzDef);
  // Provas da acusação: um olho e o menino
  const provaOlho = new THREE.Group();
  const olhoB = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), plano(0xffffff, { flatShading: false }));
  olhoB.scale.set(1.4, 0.8, 0.5);
  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), plano(0x3b2414, { flatShading: false }));
  iris.position.z = 0.1;
  iris.scale.z = 0.5;
  provaOlho.add(olhoB, iris);
  provaOlho.position.set(-1.5, 1.75, 0.6);
  const provaMenino = pessoa(0x7a9b5a, 0.55, false, CAB_ESCOBAR);
  provaMenino.position.set(-1.5, 0.8, 0.6);
  trib.add(provaOlho, provaMenino);
  // Prova da defesa: livro aberto com Bentinho narrador e uma pena
  const livroDef = livroDeitado(0.8, 0.55, 0.12, 0x2f8a7a);
  livroDef.position.set(1.5, 0.8, 0.6);
  livroDef.rotation.y = -0.3;
  const narrador = pessoa(0x2c3e66, 0.6, false, CAB_BENTO);
  narrador.position.set(1.5, 0.92, 0.6);
  const pena = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 4), plano(0xfff4e0));
  pena.position.set(1.85, 1.3, 0.6);
  pena.rotation.z = -0.5;
  trib.add(livroDef, narrador, pena);
  // Balança e interrogação
  const bal = balanca();
  bal.position.set(0, 0, 0.6);
  trib.add(bal);
  const pesoBento = livroDeitado(0.55, 0.4, 0.1, 0x2c3e66);
  const pesoBento2 = livroDeitado(0.5, 0.36, 0.1, 0xe8445a);
  pesoBento2.position.y = 0.1;
  const pilhaBento = new THREE.Group();
  pilhaBento.add(pesoBento, pesoBento2);
  pilhaBento.position.y = -0.78;
  bal.userData.pratos[0].add(pilhaBento);
  const capituBal = pessoa(0x9b4f7a, 0.5, false, CAB_CAPITU);
  capituBal.position.y = -0.78;
  bal.userData.pratos[1].add(capituBal);
  const duvida = interrogacao();
  duvida.position.set(0, 2.9, -0.4);
  duvida.scale.setScalar(1.3);
  trib.add(duvida);

  // --- Rua do Rio com o mar ao fundo ---
  const rua = add('rua', new THREE.Group());
  rua.add(plataforma(2.6, 0xb9b1a3, 0x7d7468));
  const pedrasRua = plano(0xa39a8b);
  for (let i = 0; i < 26; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.22), pedrasRua);
    p.position.set(-2.1 + (i % 13) * 0.33, 0.015, 0.7 + Math.floor(i / 13) * 0.26 + (i % 2) * 0.03);
    rua.add(p);
  }
  [[-1.55, 0xf2d06b, 0.5], [1.55, 0xe79aa8, -0.5]].forEach(([x, c, r]) => {
    const h = casa(c);
    h.position.set(x, 0, -0.6);
    h.rotation.y = r;
    rua.add(h);
  });
  const ondas = mar();
  ondas.position.set(0, -0.05, -2.7);
  rua.add(ondas);
  const bentoKid = pessoa(0x2c3e66, 0.68, false, CAB_BENTO);
  const capituKid = pessoa(0x9b4f7a, 0.64, false, CAB_CAPITU);
  const bentoAdulto = pessoa(0x2c3e66, 0.9, false, CAB_BENTO);
  const capituAdulta = pessoa(0x9b4f7a, 0.84, false, CAB_CAPITU);
  const escobar = pessoa(0x7a6b3a, 0.92, false, CAB_ESCOBAR);
  const ezequiel = pessoa(0x7a9b5a, 0.45, false, CAB_ESCOBAR);
  const coracao = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0xe8445a, emissive: 0xe8445a, emissiveIntensity: 0.4, flatShading: true }));
  const nuvemCiume = nuvem(0x3f6b4a);
  const raio = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 3), new THREE.MeshBasicMaterial({ color: 0xc8ff5a }));
  nuvemCiume.add(raio);
  raio.position.set(0.05, -0.4, 0);
  raio.rotation.z = 0.3;
  const duvidaRua = interrogacao();
  duvidaRua.scale.setScalar(0.7);
  [bentoKid, capituKid, bentoAdulto, capituAdulta, escobar, ezequiel, coracao, nuvemCiume, duvidaRua].forEach((o) => rua.add(o));

  // --- Tomo (cenas finais) ---
  const palco = add('tomo', new THREE.Group());
  palco.add(plataforma(1.5, 0x5b3f94, 0x3a2764));
  const tomo = criarMascote();
  palco.add(tomo);
  const pilha = new THREE.Group();
  [0x2c3e66, 0x9b4f7a, CORES.mostarda].forEach((c, i) => {
    const l = livroDeitado(0.8, 0.55, 0.16, c);
    l.position.y = i * 0.16;
    l.rotation.y = i * 0.3 - 0.3;
    pilha.add(l);
  });
  pilha.position.set(-1.25, 0, 0.7);
  palco.add(pilha);
  const duvidaTomo = interrogacao();
  duvidaTomo.position.set(1.35, 2.3, -0.3);
  palco.add(duvidaTomo);

  const fim = encerramento(scene);
  const camera = new THREE.PerspectiveCamera(42, largura / altura, 0.1, 100);

  const roteiroCenas = [
    { set: 'tribunal', fundo: 0x2b1b4a },
    { set: 'tribunal', fundo: 0x2b1b4a },
    { set: 'rua', fundo: 0x8fd0ef },
    { set: 'rua', fundo: 0x8fd0ef },
    { set: 'rua', fundo: 0x51607a },
    { set: 'tribunal', fundo: 0x3a1420 },
    { set: 'tribunal', fundo: 0x14254a },
    { set: 'tribunal', fundo: 0x2b1b4a },
    { set: 'tribunal', fundo: 0x1b1430 },
    { set: 'tomo', fundo: CORES.roxo },
    { set: 'tomo', fundo: CORES.roxo },
  ];
  const corFundo = new THREE.Color();

  function atualizar(t) {
    const i = cenaEm(t);
    const c = roteiroCenas[i];
    const tl = t - inicioCena[i];
    const durCena = (inicioCena[i + 1] ?? duracao) - inicioCena[i];
    const mudouSet = i === 0 || roteiroCenas[i - 1].set !== c.set;

    for (const [nome, g] of Object.entries(sets)) g.visible = nome === c.set;
    sets[c.set].scale.setScalar(mudouSet ? Math.max(0.0001, pulo(entre(tl, 0, 0.45))) : 1);

    const anterior = roteiroCenas[Math.max(0, i - 1)];
    corFundo.set(anterior.fundo).lerp(new THREE.Color(c.fundo), suave(entre(tl, 0, 0.5)));
    scene.background = corFundo;
    ceu.intensity = 1.4; sol.intensity = 2.6; holofote.intensity = 0;

    let raioC = 10, alt = 3.4, alvoY = 1.1, ang = -0.25 + tl * 0.05, alvoX = 0, alvoZ = 0;

    if (c.set === 'tribunal') {
      // O que aparece em cada cena do tribunal
      bal.visible = i === 0 || i === 7;
      duvida.visible = i === 8;
      provaOlho.visible = provaMenino.visible = i === 5;
      livroDef.visible = narrador.visible = pena.visible = i === 6;
      luzAcus.intensity = i === 5 ? 8 : 0;
      luzDef.intensity = i === 6 ? 8 : 0;
      pulpitos.forEach((p) => (p.visible = i >= 5 && i <= 6));
      juiz.visible = i === 1 || i === 8;

      // Balança indecisa (cena 0) ou pendendo para a versão do Bentinho (cena 7)
      const inclina = i === 0 ? Math.sin(tl * 2.2) * 0.25 : -0.3 + Math.sin(tl * 1.5) * 0.03;
      bal.userData.braco.rotation.z = inclina;
      bal.userData.pratos.forEach((p) => (p.rotation.z = -inclina));
      pilhaBento.visible = capituBal.visible = i === 7;
      duvida.rotation.y = tl * 0.8;
      duvida.position.y = 2.9 + Math.sin(tl * 2) * 0.1;

      if (i === 0) { raioC = 9; alt = 2.8; alvoY = 1.4; }
      if (i === 1 || i === 8) {
        raioC = 7.5; alt = 2.6; alvoY = 1.3; alvoZ = -0.8; ang = Math.sin(tl * 0.4) * 0.15;
        // Tomo bate o martelo no começo da cena 1
        const bate = i === 1 && tl > 2.4 && tl < 3.4;
        animarMascote(juiz, t, { acenar: i === 1 && tl < 1.8 });
        if (bate) juiz.userData.bracos[1].rotation.z = 1.6 + Math.abs(Math.sin((tl - 2.4) * 9)) * 0.9;
        else if (!(i === 1 && tl < 1.8)) juiz.userData.bracos[1].rotation.z = 1.0;
        duvida.position.set(1.15, 2.0 + Math.sin(tl * 2) * 0.1, -1.2);
        duvida.scale.setScalar(0.9);
      }
      if (i === 5) {
        raioC = 6.5; alt = 2.4; alvoX = -1.2; alvoY = 1.2; alvoZ = 0.3; ang = 0.15 + tl * 0.04;
        provaOlho.position.y = 1.85 + Math.sin(tl * 2) * 0.06;
        iris.position.x = Math.sin(tl * 1.3) * 0.08;
        provaMenino.rotation.y = Math.sin(tl) * 0.3;
      }
      if (i === 6) {
        raioC = 6.5; alt = 2.4; alvoX = 1.2; alvoY = 1.2; alvoZ = 0.3; ang = -0.15 - tl * 0.04;
        pena.rotation.z = -0.5 + Math.sin(tl * 6) * 0.15;
        pena.position.x = 1.85 + Math.sin(tl * 3) * 0.08;
      }
      if (i === 7) { raioC = 8; alt = 2.6; alvoY = 1.4; alvoZ = 0.6; }
      if (i === 8) {
        holofote.intensity = 40;
        holofote.target.position.set(0, 0.5, -1.2);
        ceu.intensity = 0.6; sol.intensity = 0.8;
      }
    }

    if (c.set === 'rua') {
      // Mar com ondas
      const pos = ondas.geometry.attributes.position;
      const b = ondas.userData.base;
      const forte = i === 2 ? 1.6 : 1;
      for (let k = 0; k < pos.count; k++) {
        const x = b[k * 3], z = b[k * 3 + 2];
        pos.array[k * 3 + 1] = Math.sin(x * 1.4 + t * 2.2) * 0.08 * forte + Math.cos(z * 2 + t * 1.7) * 0.06 * forte;
      }
      pos.needsUpdate = true;
      ondas.geometry.computeVertexNormals();

      bentoKid.visible = capituKid.visible = coracao.visible = i === 2;
      bentoAdulto.visible = capituAdulta.visible = escobar.visible = i >= 3;
      ezequiel.visible = i >= 3;
      nuvemCiume.visible = duvidaRua.visible = i === 4;

      if (i === 2) {
        raioC = 6.2; alt = 2.7; alvoY = 0.5; alvoZ = 0.5; ang = 0.05 + tl * 0.02;
        bentoKid.position.set(-0.3, 0.02, 0.9);
        capituKid.position.set(0.3, 0.02, 0.9);
        bentoKid.rotation.y = 0.5; capituKid.rotation.y = -0.5;
        [bentoKid, capituKid].forEach((p, j) => (p.position.y = 0.02 + Math.abs(Math.sin(tl * 3 + j)) * 0.05));
        coracao.position.set(0, 0.85 + Math.sin(tl * 2) * 0.08, 0.9);
        coracao.rotation.y = tl * 2;
        coracao.scale.setScalar(Math.max(0.0001, pulo(entre(tl, 0.8, 1.3))) * (1 + Math.sin(tl * 6) * 0.08));
        ceu.intensity = 1.6;
      }
      if (i >= 3) {
        raioC = 7.5; alt = 2.3; alvoY = 0.7; alvoZ = 0.5;
        bentoAdulto.position.set(-0.8, 0.02, 0.9); bentoAdulto.rotation.y = 0.3;
        capituAdulta.position.set(-0.2, 0.02, 0.95); capituAdulta.rotation.y = 0;
        escobar.position.set(0.8, 0.02, 0.85); escobar.rotation.y = -0.3;
        const nasce = i === 3 ? pulo(entre(tl, durCena * 0.65, durCena * 0.65 + 0.5)) : 1;
        ezequiel.scale.setScalar(Math.max(0.0001, nasce * (i === 3 ? 0.6 : 1)));
        ezequiel.position.set(i === 3 ? -0.2 : 0.35, 0.02, i === 3 ? 1.35 : 1.25);
        ezequiel.rotation.y = i === 4 ? -0.2 : 0;
      }
      if (i === 4) {
        raioC = 6.8; alvoX = -0.1; ang = -0.2 + tl * 0.04;
        ceu.intensity = 0.9; sol.intensity = 1.2;
        nuvemCiume.position.set(-0.8, 1.45 + Math.sin(tl * 2) * 0.05, 0.9);
        nuvemCiume.scale.setScalar(Math.max(0.0001, pulo(entre(tl, 1.2, 1.8))));
        raio.visible = Math.sin(tl * 9) > 0.3;
        duvidaRua.position.set(0.6, 1.5 + Math.sin(tl * 2.5) * 0.08, 1.05);
        duvidaRua.rotation.y = tl;
        duvidaRua.scale.setScalar(0.6 * Math.max(0.0001, pulo(entre(tl, 0.4, 0.9))));
        // Bentinho olha de um para o outro
        bentoAdulto.rotation.y = 0.6 + Math.sin(tl * 1.6) * 0.5;
      }
    }

    if (c.set === 'tomo') {
      raioC = 9.5; alt = 2.6; alvoY = 1.4; ang = Math.sin(t * 0.3) * 0.2;
      animarMascote(tomo, t, {
        bracosParaCima: i === 9 && tl > 0.8 && tl < 2.8,
        acenar: i === 10 && t > tempos[10][1] - 0.6,
      });
      tomo.rotation.y = Math.sin(t * 0.8) * 0.15;
      duvidaTomo.visible = i === 10;
      duvidaTomo.rotation.y = t;
      duvidaTomo.position.y = 2.3 + Math.sin(t * 2) * 0.1;
      if (i === 10) fim.atualizar(t, tempos[10][1] - 0.6);
    }

    camera.position.set(alvoX + Math.sin(ang) * raioC, alt, alvoZ + Math.cos(ang) * raioC);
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
