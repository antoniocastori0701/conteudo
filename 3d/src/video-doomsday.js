// Vídeo: 4 teorias sobre "Vingadores: Doutor Destino" (Avengers: Doomsday), só com o que saiu nos trailers.
// Sem recriar personagens da Marvel: tudo é mostrado com símbolos genéricos (máscara de metal, planetas, trono).
import * as THREE from 'three';
import { criarMascote, CORES } from './mascote.js';
import { base, plano, livroDeitado } from './cenas.js';
import { animarMascote, encerramento, suave, pulo, entre } from './animacao.js';
import { pessoa } from './personagens.js';

// Durações estimadas; troque pelas medidas na narração (narrar.py).
export const FALAS = [
  { texto: 'Vingadores: Doutor Destino estreia dia 16 nos cinemas. E o vilão pode ser culpa dos próprios heróis.', dur: 6.2 },
  { texto: 'Eu sou o Tomo, e separei quatro teorias sobre o filme, só com o que já apareceu nos trailers. Sem spoiler!', dur: 6.4 },
  { texto: 'Teoria um: o multiverso está desabando. Nos trailers, outros planetas aparecem no céu de Nova York, prontos pra bater na Terra.', dur: 7.6 },
  { texto: 'Teoria dois: o Doutor Destino culpa os Vingadores. A viagem no tempo de Ultimato teria bagunçado tudo... e custado algo que ele amava.', dur: 8.2 },
  { texto: 'Teoria três: heróis contra heróis. X-Men e Vingadores começam brigando, antes de perceber quem é o inimigo de verdade.', dur: 7.2 },
  { texto: 'Teoria quatro: o raio do Thor ficou amarelo. Pode ser a Força de Odin, o poder dos reis de Asgard.', dur: 6.0 },
  { texto: 'E o bônus: nos quadrinhos de Guerras Secretas, o Destino junta os pedaços dos mundos destruídos e vira o imperador de um planeta só dele.', dur: 8.4 },
  { texto: 'Minha aposta? Esse filme é só a metade da história, e o final vai deixar tudo pronto pra Guerras Secretas.', dur: 6.2 },
  { texto: 'E você: qual teoria vai acontecer? Comenta aqui... e segue o Tomo pra mais!', dur: 4.6 },
];
const PAUSA = 0.4, INICIO = 0.5, FIM_EXTRA = 2.6;

const TELA = [
  [['*Vingadores:*', '*Doutor Destino*'], 'estreia 16/dez nos cinemas'],
  [['*4 teorias*', 'sobre o filme'], 'só com o que saiu nos trailers'],
  [['Teoria 1:', 'o *multiverso* desaba'], 'outros mundos batendo na Terra'],
  [['Teoria 2:', 'a *culpa* é dos heróis?'], 'a viagem no tempo de Ultimato'],
  [['Teoria 3:', '*heróis contra heróis*'], 'X-Men x Vingadores'],
  [['Teoria 4:', 'o *raio amarelo*'], 'a Força de Odin?'],
  [['*Bônus:* o que os', '*quadrinhos* contam'], 'Guerras Secretas'],
  [['Minha *aposta*'], 'é só a metade da história'],
  [['Qual teoria', '*vai acontecer*?'], 'comenta e segue o Tomo!'],
];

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

function cidade() {
  const g = new THREE.Group();
  g.add(plataforma(2.6, 0x4a4f63, 0x2e3142));
  const janelaMat = new THREE.MeshStandardMaterial({ color: 0x332a1a, emissive: 0xffd27a, emissiveIntensity: 1.3 });
  const cores = [0x6d7593, 0x8a90ad, 0x5a6180, 0x7b6f9a];
  let semente = 5;
  const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 + rnd() * 0.2;
    const r = 0.7 + rnd() * 1.5;
    const x = Math.cos(ang) * r, z = Math.sin(ang) * r - 0.3;
    if (z > 1.0) continue; // deixa a frente livre
    const h = 0.6 + rnd() * 2.0;
    const larg = 0.35 + rnd() * 0.25;
    const predio = new THREE.Mesh(new THREE.BoxGeometry(larg, h, larg), plano(cores[i % 4]));
    predio.position.set(x, h / 2, z);
    g.add(predio);
    for (let j = 0; j < Math.floor(h / 0.3); j++) {
      if (rnd() < 0.45) continue;
      const jan = new THREE.Mesh(new THREE.BoxGeometry(larg * 0.5, 0.08, 0.01), janelaMat);
      jan.position.set(x, 0.2 + j * 0.3, z + larg / 2 + 0.006);
      g.add(jan);
    }
  }
  return g;
}

function planeta(raio, cor, anel = false) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.IcosahedronGeometry(raio, 1), plano(cor));
  g.add(p);
  if (anel) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(raio * 1.5, raio * 0.06, 4, 24), plano(0xe8d7a8));
    a.rotation.x = Math.PI / 2.4;
    g.add(a);
  }
  return g;
}

function mascara() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.7, roughness: 0.35, flatShading: true });
  const rosto = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), metal);
  rosto.scale.set(0.85, 1.1, 0.45);
  g.add(rosto);
  const escuro = new THREE.MeshBasicMaterial({ color: 0x0d0d12 });
  for (const x of [-0.2, 0.2]) {
    const olho = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.1), escuro);
    olho.position.set(x, 0.15, 0.25);
    olho.rotation.z = x < 0 ? -0.12 : 0.12;
    g.add(olho);
  }
  for (let i = 0; i < 4; i++) {
    const grade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.08), escuro);
    grade.position.set(-0.12 + i * 0.08, -0.3, 0.24);
    g.add(grade);
  }
  // Capuz: meia casca só atrás do rosto
  const capuz = new THREE.Mesh(new THREE.SphereGeometry(0.72, 8, 6, Math.PI * 0.9, Math.PI * 1.2), plano(0x2f4a35, { side: THREE.DoubleSide }));
  capuz.scale.set(1, 1.2, 0.8);
  capuz.position.z = 0.02;
  g.add(capuz);
  return g;
}

function ampulheta() {
  const g = new THREE.Group();
  const vidro = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.45, roughness: 0.1 });
  const cima = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 8), vidro);
  cima.rotation.x = Math.PI;
  cima.position.y = 0.35;
  const baixo = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 8), vidro);
  baixo.position.y = -0.35;
  const areia = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 8), plano(0xf0c07c));
  areia.position.y = -0.55;
  const madeira = plano(0x6b3f26);
  const tampa1 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 8), madeira);
  tampa1.position.y = 0.74;
  const tampa2 = tampa1.clone();
  tampa2.position.y = -0.74;
  g.add(cima, baixo, areia, tampa1, tampa2);
  for (const a of [0, 2.1, 4.2]) {
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.48, 5), madeira);
    haste.position.set(Math.cos(a) * 0.43, 0, Math.sin(a) * 0.43);
    g.add(haste);
  }
  // Rachadura
  const racha = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.4, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  racha.position.set(0.12, 0.3, 0.3);
  racha.rotation.z = 0.5;
  g.add(racha);
  return g;
}

function raio(cor = 0xffe14a) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: cor });
  const pontos = [[0, 0], [0.25, -0.5], [-0.1, -0.9], [0.2, -1.5], [-0.05, -2.0]];
  for (let i = 0; i < pontos.length - 1; i++) {
    const [x1, y1] = pontos[i], [x2, y2] = pontos[i + 1];
    const comp = Math.hypot(x2 - x1, y2 - y1);
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, comp, 0.06), m);
    s.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
    s.rotation.z = Math.atan2(x2 - x1, y2 - y1) * -1;
    g.add(s);
  }
  return g;
}

function trono() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x4b5560, metalness: 0.7, roughness: 0.35, flatShading: true });
  const verde = plano(0x2f4a35);
  const assento = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.8), metal);
  assento.position.y = 0.5;
  const encosto = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.18), metal);
  encosto.position.set(0, 1.2, -0.32);
  const degrau = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 1.2), metal);
  degrau.position.y = 0.16;
  g.add(assento, encosto, degrau);
  for (const x of [-0.5, 0.5]) {
    const braco = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.8), metal);
    braco.position.set(x, 0.8, 0);
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 4), metal);
    ponta.position.set(x * 0.9, 2.05, -0.32);
    g.add(braco, ponta);
  }
  const tecido = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.02), verde);
  tecido.position.set(0, 1.2, -0.22);
  g.add(tecido);
  return g;
}

function planetaRetalhos() {
  // Um "planeta" feito de pedaços de mundos diferentes
  const g = new THREE.Group();
  const cores = [[0xeef2ff, 0x9aa3ad], [0xe9b26a, 0xc98d4f], [0x5fae5a, 0x7a5235], [0xd9534f, 0x5a2a20], [0x8fc7b4, 0x4a6a60], [0xb9b1a3, 0x7d7468]];
  cores.forEach(([topo, lado], i) => {
    const a0 = (i / 6) * Math.PI * 2;
    const h = 0.2 + (i % 3) * 0.12;
    const fatia = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, h, 4, 1, false, a0, Math.PI / 3 - 0.04), plano(topo));
    fatia.position.y = -h / 2 + (i % 2) * 0.08;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.8, 0.6, 4, 1, false, a0, Math.PI / 3 - 0.04), plano(lado));
    base.position.y = -h - 0.3 + (i % 2) * 0.08;
    g.add(fatia, base);
  });
  // Detalhes: árvore, pirâmide, rocha de lava
  const arv = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 6), plano(0x2f6b4f));
  arv.position.set(1.6, 0.45, -0.9);
  const pir = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.5, 4), plano(0xe8b866));
  pir.position.set(-1.5, 0.3, -1.0);
  const lava = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25), new THREE.MeshStandardMaterial({ color: 0xff6a2a, emissive: 0xff4a1a, emissiveIntensity: 0.8, flatShading: true }));
  lava.position.set(-1.3, 0.3, 1.2);
  g.add(arv, pir, lava);
  return g;
}

function claquete() {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.06), plano(0x1c1c22));
  const tampa = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 0.06), plano(0xffffff));
  tampa.position.set(0, 0.32, 0);
  g.add(corpo, tampa);
  for (let i = 0; i < 4; i++) {
    const listra = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.125, 0.065), plano(0x1c1c22));
    listra.position.set(-0.27 + i * 0.18, 0.32, 0);
    listra.rotation.z = 0.5;
    g.add(listra);
  }
  g.userData.tampa = tampa;
  return g;
}

function sombras(obj) {
  obj.traverse((o) => { if (o.isMesh && !(o.material && o.material.transparent)) { o.castShadow = true; o.receiveShadow = true; } });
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
  scene.add(ceu, sol, contorno);

  const tempos = [];
  let t0 = INICIO;
  for (const f of FALAS) { tempos.push([t0, t0 + f.dur]); t0 += f.dur + PAUSA; }
  const duracao = t0 - PAUSA + FIM_EXTRA;
  const inicioCena = tempos.map(([a]) => Math.max(0, a - 0.2));
  const cenaEm = (t) => { let i = 0; while (i + 1 < inicioCena.length && t >= inicioCena[i + 1]) i++; return i; };

  const sets = {};
  const add = (nome, g) => { sets[nome] = sombras(g); g.visible = false; scene.add(g); return g; };

  // Cidade (cenas 0 e 2)
  const cid = add('cidade', new THREE.Group());
  cid.add(cidade());
  const mascGrande = mascara();
  mascGrande.scale.setScalar(2.2);
  cid.add(mascGrande);
  const planetas = [planeta(0.9, 0xc0563a, true), planeta(0.6, 0x4a7fbf)];
  planetas.forEach((p) => cid.add(p));

  // Máscara e ampulheta (cena 3)
  const altar = add('altar', new THREE.Group());
  altar.add(plataforma(2.0, 0x3a3f4a, 0x24272f));
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.9, 8), plano(0x5a606c));
  pedestal.position.set(-0.6, 0.45, -0.2);
  altar.add(pedestal);
  const masc = mascara();
  masc.position.set(-0.6, 1.6, -0.2);
  altar.add(masc);
  const amp = ampulheta();
  amp.position.set(0.9, 0.8, 0.3);
  altar.add(amp);
  const luzVerde = new THREE.PointLight(0x5aff8a, 4, 4, 1.5);
  luzVerde.position.set(-0.6, 1.6, 1.0);
  altar.add(luzVerde);

  // Times (cena 4)
  const arena = add('arena', new THREE.Group());
  arena.add(plataforma(2.4, 0x8a8f9e, 0x55596a));
  const timeA = [0, 1, 2].map((j) => pessoa([0x2a4fa8, 0x3a6fd8, 0x2a4fa8][j], 0.95, false, { cor: [0x2b2b2b, 0xd9b36a, 0x7a4a26][j], estilo: ['curto', 'longo', 'bagunçado'][j] }));
  const timeB = [0, 1, 2].map((j) => pessoa([0xc23b3b, 0xe8e8ee, 0xc23b3b][j], 0.95, false, { cor: [0x1f1a17, 0x8a4b2a, 0x2b2b2b][j], estilo: ['bagunçado', 'curto', 'longo'][j] }));
  timeA.forEach((p, j) => { p.position.set(-1.3 - (j % 2) * 0.35, 0, -0.5 + j * 0.55); arena.add(p); });
  timeB.forEach((p, j) => { p.position.set(1.3 + (j % 2) * 0.35, 0, -0.5 + j * 0.55); arena.add(p); });
  const faiscas = [0, 1, 2].map(() => { const r = raio(0xffffff); r.scale.setScalar(0.5); arena.add(r); return r; });
  const ameaca = mascara();
  ameaca.scale.setScalar(1.3);
  ameaca.position.set(0, 2.3, -1.6);
  arena.add(ameaca);

  // Tempestade amarela (cena 5)
  const pico = add('pico', new THREE.Group());
  pico.add(plataforma(1.8, 0x6a6e7a, 0x44475a));
  const rocha = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7), plano(0x7a7e8a));
  rocha.scale.set(1.2, 0.7, 1);
  rocha.position.y = 0.3;
  pico.add(rocha);
  // Energia amarela que o raio carrega na rocha (símbolo, sem personagem)
  const energia = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffd21a, emissiveIntensity: 1.5, flatShading: true }));
  energia.position.set(0, 1.0, 0);
  pico.add(energia);
  const nuvens = [[-0.8, 2.45, -0.6, 0.5], [0.5, 2.6, -0.8, 0.6], [1.3, 2.4, -0.4, 0.42]].map(([x, y, z, r]) => {
    const n = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), plano(0x4a4560));
    n.scale.y = 0.6;
    n.position.set(x, y, z);
    pico.add(n);
    return n;
  });
  const raios = [-0.9, 0.2, 1.1].map((x) => { const r = raio(); r.position.set(x, 2.3, -0.3); r.scale.y = 0.75; pico.add(r); return r; });
  const luzRaio = new THREE.PointLight(0xffe14a, 0, 6, 1.2);
  luzRaio.position.set(0, 2.2, 0.8);
  pico.add(luzRaio);

  // Planeta de retalhos com trono (cena 6)
  const mundo = add('mundo', new THREE.Group());
  mundo.add(planetaRetalhos());
  const tr = trono();
  mundo.add(tr);
  const mascTrono = mascara();
  mascTrono.scale.setScalar(0.45);
  mascTrono.position.set(0, 1.3, 0.05);
  mundo.add(mascTrono);
  const hq = livroDeitado(0.8, 0.55, 0.06, 0xd9534f);
  hq.position.set(1.4, 0.15, 1.1);
  hq.rotation.y = -0.4;
  mundo.add(hq);

  // Tomo (cenas 1, 7, 8)
  const palco = add('tomo', new THREE.Group());
  palco.add(plataforma(1.5, 0x5b3f94, 0x3a2764));
  const tomo = criarMascote();
  palco.add(tomo);
  const cl = claquete();
  cl.position.set(-1.2, 0.3, 0.6);
  cl.rotation.y = 0.4;
  palco.add(cl);
  const mini = planetaRetalhos();
  mini.scale.setScalar(0.3);
  mini.position.set(1.35, 2.4, -1.0);
  palco.add(mini);
  const mascMini = mascara();
  mascMini.scale.setScalar(0.5);
  mascMini.position.set(-1.3, 2.3, -0.8);
  palco.add(mascMini);

  const fim = encerramento(scene);
  const camera = new THREE.PerspectiveCamera(42, largura / altura, 0.1, 100);

  const roteiroCenas = [
    { set: 'cidade', fundo: 0x14122a },
    { set: 'tomo', fundo: CORES.roxo },
    { set: 'cidade', fundo: 0x2a1438 },
    { set: 'altar', fundo: 0x0f1f17 },
    { set: 'arena', fundo: 0x2b1b4a },
    { set: 'pico', fundo: 0x1b1a2e },
    { set: 'mundo', fundo: 0x14122a },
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
    ceu.intensity = 1.1; sol.intensity = 2.0;

    let raioC = 10, alt = 3.4, alvoY = 1.1, ang = -0.25 + tl * 0.05, alvoX = 0, alvoZ = 0;

    if (c.set === 'cidade') {
      raioC = 10.5; alt = 2.8; alvoY = 1.8;
      mascGrande.visible = i === 0;
      planetas.forEach((p) => (p.visible = i === 2));
      if (i === 0) {
        // A máscara nasce atrás da cidade, como uma lua
        const sobe = suave(entre(tl, 0.3, 2.5));
        mascGrande.position.set(0, 0.0 + sobe * 2.3, -3.2);
        mascGrande.rotation.y = Math.sin(tl * 0.6) * 0.15;
      }
      if (i === 2) {
        const k = tl / durCena;
        planetas[0].position.set(-1.1 + k * 0.4, 3.6 - k * 0.5, -2.2 + k * 0.8);
        planetas[1].position.set(1.4 - k * 0.3, 3.0 - k * 0.3, -2.0 + k * 0.6);
        planetas.forEach((p, j) => { p.rotation.y = tl * (0.3 + j * 0.2); p.scale.setScalar(1 + k * 0.5); });
        ang = -0.1 + tl * 0.02;
      }
    }

    if (c.set === 'altar') {
      raioC = 7.2; alt = 2.4; alvoY = 1.2; ang = -0.15 + tl * 0.04;
      masc.position.y = 1.6 + Math.sin(tl * 1.5) * 0.06;
      masc.rotation.y = Math.sin(tl * 0.7) * 0.25;
      // Ampulheta gira, racha e para
      amp.rotation.z = Math.min(Math.PI, tl * 0.9);
      amp.position.y = 0.8 + Math.sin(tl * 2) * 0.04;
      luzVerde.intensity = 3 + Math.sin(tl * 4) * 1.2;
    }

    if (c.set === 'arena') {
      raioC = 8.5; alt = 2.6; alvoY = 1.0;
      const vira = suave(entre(tl, durCena * 0.6, durCena * 0.8));
      [...timeA, ...timeB].forEach((p, j) => {
        const lado = j < 3 ? 1 : -1;
        p.rotation.y = lado * (Math.PI / 2) * (1 - vira) + vira * Math.PI;
        p.position.y = Math.abs(Math.sin(tl * 6 + j)) * 0.05 * (1 - vira);
      });
      faiscas.forEach((f, j) => {
        f.visible = vira < 0.5 && Math.sin(tl * 12 + j * 2) > 0;
        f.position.set(-0.2 + j * 0.2, 1.4 + j * 0.1, -0.3 + j * 0.4);
      });
      ameaca.visible = vira > 0.05;
      ameaca.scale.setScalar(1.3 * Math.max(0.0001, pulo(entre(tl, durCena * 0.6, durCena * 0.75))));
      ameaca.position.y = 2.3 + Math.sin(tl * 2) * 0.08;
      ang = vira * 0.2 + tl * 0.02;
    }

    if (c.set === 'pico') {
      raioC = 7.0; alt = 2.0; alvoY = 1.4; ang = -0.15 + tl * 0.04;
      ceu.intensity = 0.7; sol.intensity = 1.0;
      const flash = Math.sin(tl * 7) > 0.6 || Math.sin(tl * 3.1 + 1) > 0.85;
      raios.forEach((r, j) => (r.visible = flash && (j + Math.floor(tl * 3)) % 2 === 0));
      luzRaio.intensity = flash ? 14 : 0;
      energia.rotation.set(tl, tl * 1.3, 0);
      energia.scale.setScalar(0.8 + suave(entre(tl, 0, durCena)) * 0.8 + (flash ? 0.15 : 0));
      nuvens.forEach((n, j) => (n.position.x += Math.sin(tl + j) * 0.001));
    }

    if (c.set === 'mundo') {
      raioC = 9.5; alt = 4.0; alvoY = 0.9; ang = -0.4 + tl * 0.08;
      mascTrono.rotation.y = Math.sin(tl) * 0.2;
    }

    if (c.set === 'tomo') {
      raioC = 9.5; alt = 2.6; alvoY = 1.4; ang = Math.sin(t * 0.3) * 0.2;
      animarMascote(tomo, t, {
        acenar: (i === 1 && tl < 2.0) || (i === 8 && t > tempos[8][1] - 0.6),
        bracosParaCima: i === 7 && tl > 0.8 && tl < 2.8,
      });
      tomo.rotation.y = Math.sin(t * 0.8) * 0.15;
      cl.visible = i === 1;
      cl.userData.tampa.rotation.z = i === 1 && tl > 2.5 && tl < 2.9 ? 0.4 : 0;
      mini.visible = i === 7;
      mini.rotation.y = t * 0.4;
      mascMini.visible = i === 1 || i === 8;
      mascMini.rotation.y = Math.sin(t) * 0.3;
      mascMini.position.y = 2.3 + Math.sin(t * 1.6) * 0.1;
      if (i === 8) fim.atualizar(t, tempos[8][1] - 0.6);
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
