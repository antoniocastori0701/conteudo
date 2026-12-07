// Livro-mascote do canal: um livro de capa dura em pé, com olhos e sorriso na capa.
// Tudo é feito com formas simples do Three.js, sem modelos externos.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const CORES = {
  roxo: 0x2b1b4a,
  roxoClaro: 0x4a2f7a,
  mostarda: 0xf5b700,
  mostardaEscura: 0xc98f00,
  creme: 0xfff4e0,
  tinta: 0x1c1030,
  bochecha: 0xff7a7a,
  fita: 0xe8445a,
};

const mat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...extra });

// opcoes.expressao: 'feliz' | 'surpreso'
export function criarMascote(opcoes = {}) {
  const { expressao = 'feliz' } = opcoes;
  const mascote = new THREE.Group();

  // Dimensões do livro (em pé): largura x altura x espessura
  const L = 1.4, A = 1.9, E = 0.55, capa = 0.07;

  // Capas (frente e trás) e lombada
  const geoCapa = new RoundedBoxGeometry(L, A, capa, 4, 0.035);
  const frente = new THREE.Mesh(geoCapa, mat(CORES.mostarda));
  frente.position.set(0, 0, E / 2 - capa / 2);
  const tras = new THREE.Mesh(geoCapa, mat(CORES.mostarda));
  tras.position.set(0, 0, -E / 2 + capa / 2);
  const lombada = new THREE.Mesh(new RoundedBoxGeometry(capa * 1.6, A, E, 4, 0.035), mat(CORES.mostardaEscura));
  lombada.position.set(-L / 2 + capa * 0.4, 0, 0);
  mascote.add(frente, tras, lombada);

  // Bloco de páginas (creme), um pouco menor que a capa
  const paginas = new THREE.Mesh(new THREE.BoxGeometry(L - 0.1, A - 0.12, E - capa * 2), mat(CORES.creme, { roughness: 0.9 }));
  paginas.position.set(0.02, 0, 0);
  mascote.add(paginas);

  // Linhas das páginas na lateral direita
  const linhaMat = mat(0xe6d6b8, { roughness: 1 });
  for (let i = 1; i < 6; i++) {
    const linha = new THREE.Mesh(new THREE.BoxGeometry(0.01, A - 0.16, 0.008), linhaMat);
    linha.position.set(L / 2 - 0.025, 0, -E / 2 + capa + (i * (E - capa * 2)) / 6);
    mascote.add(linha);
  }

  // Faixa decorativa na capa
  const faixaMat = mat(CORES.roxo);
  for (const y of [A / 2 - 0.2, -A / 2 + 0.2]) {
    const faixa = new THREE.Mesh(new THREE.BoxGeometry(L - 0.18, 0.06, 0.02), faixaMat);
    faixa.position.set(0.03, y, E / 2 + 0.002);
    mascote.add(faixa);
  }

  // Cantoneiras douradas nos cantos da capa
  const ouro = mat(0xffd34d, { roughness: 0.3, metalness: 0.6 });
  for (const sy of [1, -1]) {
    const t = new THREE.Shape();
    t.moveTo(0, 0); t.lineTo(-0.26, 0); t.lineTo(0, -0.26 ); t.lineTo(0, 0);
    const c = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2 }), ouro);
    c.scale.y = sy;
    c.position.set(L / 2 - 0.03, sy * (A / 2 - 0.03), E / 2 - 0.005);
    mascote.add(c);
  }

  // Emblema de estrela na parte de baixo da capa
  const estrelaForma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.045 : 0.11;
    const ang = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
    i ? estrelaForma.lineTo(x, y) : estrelaForma.moveTo(x, y);
  }
  const estrela = new THREE.Mesh(new THREE.ExtrudeGeometry(estrelaForma, { depth: 0.025, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), ouro);
  estrela.position.set(0.04, -A / 2 + 0.42, E / 2 - 0.005);
  mascote.add(estrela);

  // Nervuras na lombada
  for (const y of [-0.6, -0.2, 0.2, 0.6]) {
    const n = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, E - 0.12, 4, 8), mat(CORES.mostardaEscura));
    n.rotation.x = Math.PI / 2;
    n.position.set(-L / 2 - 0.01, y, 0);
    mascote.add(n);
  }

  // Rosto
  const rosto = new THREE.Group();
  rosto.position.set(0.04, 0.12, E / 2 + 0.01);
  mascote.add(rosto);

  const olho = (x) => {
    const g = new THREE.Group();
    const branco = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), mat(0xffffff, { roughness: 0.3 }));
    branco.scale.set(1, 1.15, 0.45);
    const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), mat(CORES.tinta, { roughness: 0.2 }));
    pupila.scale.set(1, 1.1, 0.5);
    pupila.position.set(0.02, -0.02, 0.07);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    brilho.position.set(0.06, 0.05, 0.12);
    g.add(branco, pupila, brilho);
    g.position.set(x, 0.12, 0);
    return g;
  };
  const olhos = [olho(-0.27), olho(0.27)];
  rosto.add(...olhos);

  // Sobrancelhas
  for (const x of [-0.27, 0.27]) {
    const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.14, 4, 8), mat(CORES.tinta));
    s.rotation.z = Math.PI / 2 + (x < 0 ? -0.18 : 0.18);
    s.position.set(x, 0.43, 0.04);
    rosto.add(s);
  }

  // Boca
  if (expressao === 'surpreso') {
    const boca = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.03, 12, 32), mat(CORES.tinta));
    boca.position.set(0, -0.28, 0.03);
    rosto.add(boca);
  } else {
    const sorriso = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 12, 48, Math.PI), mat(CORES.tinta));
    sorriso.rotation.z = Math.PI;
    sorriso.position.set(0, -0.17, 0.03);
    rosto.add(sorriso);
  }

  // Bochechas
  for (const x of [-0.45, 0.45]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 24, 16), mat(CORES.bochecha, { roughness: 0.8 }));
    b.scale.set(1.2, 0.8, 0.25);
    b.position.set(x, -0.17, 0.01);
    rosto.add(b);
  }

  // Fita marcadora saindo do topo (como um topete)
  const fita = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.015), mat(CORES.fita));
  fita.position.set(0.25, A / 2 + 0.12, 0.05);
  fita.rotation.z = -0.35;
  mascote.add(fita);

  // Bracinhos (cada um num grupo com pivô no ombro, para poder acenar) e pezinhos
  const membroMat = mat(CORES.roxo);
  const bracos = [];
  for (const lado of [-1, 1]) {
    const ombro = new THREE.Group();
    ombro.position.set(lado * (L / 2 + 0.02), 0.08, 0.05);
    const braco = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.35, 6, 12), membroMat);
    braco.position.set(lado * 0.08, -0.23, 0);
    braco.rotation.z = lado * 0.5;
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), membroMat);
    mao.position.set(lado * 0.18, -0.44, 0);
    ombro.add(braco, mao);
    mascote.add(ombro);
    bracos.push(ombro);

    const pe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), membroMat);
    pe.scale.set(1.2, 0.6, 1.5);
    pe.position.set(lado * 0.33, -A / 2 - 0.08, 0.08);
    mascote.add(pe);
  }

  mascote.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  // Base dos pés em y = 0
  mascote.position.y = A / 2 + 0.17;
  const raiz = new THREE.Group();
  raiz.add(mascote);
  // Partes animáveis: corpo (para pular/esticar), braços (ombro esquerdo, direito) e olhos (piscar)
  raiz.userData = { corpo: mascote, bracos, olhos, alturaBase: mascote.position.y };
  return raiz;
}
