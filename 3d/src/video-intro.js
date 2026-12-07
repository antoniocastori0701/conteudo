// Vídeo de introdução do canal (28 s). Apresenta o Tomo e a proposta do canal.
// Exporta criar(largura, altura) -> { renderer, scene, camera, duracao, atualizar(t), textos(t) }
import * as THREE from 'three';
import { criarMascote, CORES } from './mascote.js';
import { base, luzes, plano, arvore, poste, livroDeitado } from './cenas.js';
import { animarMascote, encerramento, suave, pulo, entre } from './animacao.js';

// ---------- Mini ilhas ----------
function ilhaBase(raio, corTopo, corTerra) {
  const g = new THREE.Group();
  const topo = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, 0.14, 8), plano(corTopo));
  topo.position.y = -0.07;
  const terra = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio * 0.75, 0.4, 8), plano(corTerra));
  terra.position.y = -0.34;
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(raio * 0.75, 0.8, 8), plano(0x5a5470));
  ponta.rotation.x = Math.PI;
  ponta.position.y = -0.94;
  topo.receiveShadow = true;
  g.add(topo, terra, ponta);
  return g;
}

function ilhaNeve() {
  const g = ilhaBase(1.2, 0xeef2ff, 0x7a5235);
  [[-0.6, -0.3, 0.7], [0.55, -0.5, 0.6], [-0.2, 0.6, 0.55], [0.7, 0.45, 0.5]].forEach(([x, z, h], i) => {
    const a = arvore(h, [0x2f6b4f, 0x3c8060][i % 2]);
    a.position.set(x, 0, z);
    g.add(a);
  });
  const p = poste();
  p.scale.setScalar(0.55);
  p.position.set(0.05, 0, 0.1);
  g.add(p);
  return g;
}

function ilhaDeserto() {
  const g = ilhaBase(1.2, 0xf0c77a, 0xb07a45);
  const areia = plano(0xe8b866);
  [[-0.3, -0.2, 0.7], [0.5, 0.2, 0.45]].forEach(([x, z, s]) => {
    const pir = new THREE.Mesh(new THREE.ConeGeometry(s, s * 1.1, 4), areia);
    pir.position.set(x, s * 0.55, z);
    pir.rotation.y = Math.PI / 4;
    pir.castShadow = true;
    g.add(pir);
  });
  const cacto = new THREE.Group();
  const verde = plano(0x3c9a68);
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.5, 6), verde);
  tronco.position.y = 0.25;
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 6), verde);
  braco.position.set(0.1, 0.3, 0);
  braco.rotation.z = -0.9;
  cacto.add(tronco, braco);
  cacto.position.set(0.6, 0, -0.5);
  g.add(cacto);
  const sol = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), new THREE.MeshBasicMaterial({ color: 0xffb84d }));
  sol.position.set(-0.6, 1.5, -0.4);
  g.add(sol);
  return g;
}

function ilhaCastelo() {
  const g = ilhaBase(1.2, 0x5fae5a, 0x7a5235);
  const pedra = plano(0xc9c3dc);
  const telhado = plano(0x6a3fb0);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.6), pedra);
  corpo.position.y = 0.3;
  g.add(corpo);
  for (const [x, z, h] of [[-0.5, -0.3, 1.0], [0.5, -0.3, 1.0], [0, -0.35, 1.35]]) {
    const torre = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, h, 7), pedra);
    torre.position.set(x, h / 2, z);
    const teto = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.4, 7), telhado);
    teto.position.set(x, h + 0.2, z);
    g.add(torre, teto);
  }
  const porta = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.02), plano(0x4a3020));
  porta.position.set(0, 0.15, 0.31);
  g.add(porta);
  const bandeira = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.01), plano(CORES.mostarda));
  bandeira.position.set(0.11, 1.85, -0.35);
  const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 4), plano(0x333333));
  mastro.position.set(0, 1.8, -0.35);
  g.add(bandeira, mastro);
  return g;
}

function sombras(obj) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return obj;
}

// ---------- Cena ----------
export function criar(largura, altura) {
  const { renderer, scene } = base(largura, altura, CORES.roxo);
  luzes(scene, new THREE.Vector3(0, 1, 0));

  // Plataforma central
  const plat = sombras(new THREE.Group());
  const topo = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.18, 8), plano(0x5b3f94));
  topo.position.y = -0.09;
  const fundo = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 0.4, 8), plano(0x3a2764));
  fundo.position.y = -0.38;
  plat.add(topo, fundo);
  scene.add(plat);

  const tomo = criarMascote();
  scene.add(tomo);

  // Três mini mundos em volta
  const ilhas = [ilhaNeve(), ilhaDeserto(), ilhaCastelo()].map(sombras);
  const lugares = [new THREE.Vector3(-1.8, 1.2, -0.6), new THREE.Vector3(1.8, 1.7, -0.6), new THREE.Vector3(0, 2.7, -3.4)];
  ilhas.forEach((i) => scene.add(i));

  // Livros que caem e empilham ao lado do Tomo
  const coresLivros = [0xe8445a, 0x2f8a7a, CORES.mostarda, 0x6a3fb0, 0xf08a4b];
  const livros = coresLivros.map((c, i) => {
    const l = sombras(livroDeitado(0.8 - i * 0.04, 0.55, 0.16, c));
    scene.add(l);
    return l;
  });

  // Confete low-poly do encerramento
  const fim = encerramento(scene);

  const camera = new THREE.PerspectiveCamera(42, largura / altura, 0.1, 100);
  // Marcos de tempo [tempo original da animação, tempo no vídeo final], ajustados à narração.
  // A animação foi desenhada em 28 s; o vídeo final tem 20,5 s com as falas encaixadas.
  const marcos = [[0, 0], [4.5, 4.45], [10.4, 7.5], [16.2, 11.25], [22.9, 14.5], [28, 20.5]];
  const duracao = marcos[marcos.length - 1][1];
  const warp = (tv) => {
    for (let i = 1; i < marcos.length; i++) {
      const [a0, v0] = marcos[i - 1], [a1, v1] = marcos[i];
      if (tv <= v1) return a0 + ((tv - v0) / (v1 - v0)) * (a1 - a0);
    }
    return marcos[marcos.length - 1][0];
  };

  function atualizar(tv) {
    const t = warp(tv);
    // Câmera: começa perto do Tomo, abre para mostrar os mundos e gira devagar
    const abre = suave(entre(t, 3.5, 6));
    const fecha = suave(entre(t, 22, 23.5));
    const ang = Math.sin(t * 0.22) * 0.25 * (1 - fecha);
    const dist = 6.2 + abre * 6.8 - fecha * 5.5;
    const alt = 1.6 + abre * 2.6 - fecha * 2.1;
    const alvoY = 1.1 + abre * 0.75 - fecha * 0.6;
    camera.position.set(Math.sin(ang) * dist, alt, Math.cos(ang) * dist);
    camera.lookAt(0, alvoY, 0);

    // Tomo cai do céu e quica (0 a 1,2 s)
    const queda = entre(t, 0, 1.0);
    tomo.position.y = queda < 1 ? (1 - queda * queda) * 6 : 0;
    animarMascote(tomo, t, {
      impacto: t - 1.0,
      acenar: (t > 1.4 && t < 3.6) || t > 23.2,
      bracosParaCima: t > 12.4 && t < 15.5,
    });
    tomo.rotation.y = Math.sin(t * 0.8) * 0.15;

    // Ilhas surgem uma a uma (4,5 / 5,3 / 6,1 s) e flutuam
    ilhas.forEach((ilha, i) => {
      const entra = pulo(entre(t, 4.5 + i * 0.8, 5.3 + i * 0.8));
      const sai = suave(entre(t, 21.8, 22.8));
      const s = Math.max(0.0001, entra * (1 - sai) * 0.72);
      ilha.scale.setScalar(s);
      ilha.position.copy(lugares[i]);
      ilha.position.y += Math.sin(t * 1.3 + i * 2) * 0.12;
      ilha.rotation.y = t * 0.25 + i;
    });

    // Livros caem um a um (16,3 s em diante) formando uma pilha à direita
    livros.forEach((l, i) => {
      const inicio = 16.3 + i * 0.45;
      const k = entre(t, inicio, inicio + 0.45);
      const sai = suave(entre(t, 21.8, 22.6));
      const y = i * 0.16 + (1 - k * k) * 5;
      l.position.set(1.7 + (i % 2) * 0.05, y, 0.6 - (i % 3) * 0.05);
      l.rotation.y = -0.4 + i * 0.25 + (1 - k) * 2;
      l.visible = t >= inicio && sai < 1;
      l.scale.setScalar(Math.max(0.0001, 1 - sai));
    });

    fim.atualizar(t, 23);
  }

  // Textos na tela: [início, fim, linhas]. Palavras entre * ficam em destaque (amarelo).
  const roteiro = [
    [0.6, 4.2, ['Oi! Eu sou o *Tomo*'], 'o livro mais curioso da internet'],
    [4.5, 10.2, ['Aqui, cada *livro*', 'vira um *mundo em 3D*']],
    [10.4, 16.0, ['Em *1 minuto* você', 'conhece a história...'], 'sem spoiler do final!'],
    [16.2, 22.2, ['Os livros que estão', '*bombando* e os que', '*viraram filme*']],
    [22.9, 28.0, ['*Segue* o canal!'], 'tem livro novo toda semana'],
  ];
  function textos(tv) {
    const t = warp(tv);
    return roteiro
      .filter(([a, b]) => t >= a && t < b)
      .map(([a, b, linhas, sub]) => ({ linhas, sub, entrada: suave(entre(t, a, a + 0.35)), saida: suave(entre(t, b - 0.3, b)) }));
  }

  return { renderer, scene, camera, duracao, atualizar, textos };
}
