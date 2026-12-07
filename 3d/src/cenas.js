// Cenas renderizadas pelo render.js. Cada cena recebe (largura, altura) e devolve { renderer, scene, camera }.
import * as THREE from 'three';
import { criarMascote, CORES } from './mascote.js';

export function base(largura, altura, fundo) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(largura, altura);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(fundo);
  return { renderer, scene };
}

export function luzes(scene, alvo = new THREE.Vector3()) {
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x3a2760, 1.4));
  const sol = new THREE.DirectionalLight(0xffffff, 2.6);
  sol.position.set(4, 7, 6);
  sol.target.position.copy(alvo);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.left = -6; sol.shadow.camera.right = 6;
  sol.shadow.camera.top = 6; sol.shadow.camera.bottom = -6;
  sol.shadow.bias = -0.0005;
  sol.shadow.radius = 6;
  scene.add(sol, sol.target);
  const contorno = new THREE.DirectionalLight(0xb9a0ff, 1.2);
  contorno.position.set(-5, 3, -4);
  scene.add(contorno);
}

export const plano = (cor, extra = {}) =>
  new THREE.MeshStandardMaterial({ color: cor, flatShading: true, roughness: 0.85, ...extra });

// ---------- Foto de perfil: mini diorama com o mascote numa pilha de livros ----------
export function livroDeitado(l, a, e, cor, corPaginas = 0xfff4e0) {
  const g = new THREE.Group();
  const capaMat = plano(cor, { flatShading: false, roughness: 0.6 });
  const capaG = new THREE.BoxGeometry(l, 0.05, a);
  const cima = new THREE.Mesh(capaG, capaMat); cima.position.y = e - 0.025;
  const baixo = new THREE.Mesh(capaG, capaMat); baixo.position.y = 0.025;
  const lomb = new THREE.Mesh(new THREE.BoxGeometry(0.06, e, a), capaMat); lomb.position.set(-l / 2 + 0.03, e / 2, 0);
  const pags = new THREE.Mesh(new THREE.BoxGeometry(l - 0.08, e - 0.08, a - 0.06), plano(corPaginas, { flatShading: false, roughness: 0.95 }));
  pags.position.set(0.02, e / 2, 0);
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(0.07, e + 0.004, a + 0.004), plano(0xffd34d, { flatShading: false, metalness: 0.5, roughness: 0.35 }));
  faixa.position.set(-l / 2 + 0.25, e / 2, 0);
  g.add(cima, baixo, lomb, pags, faixa);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

export function planta() {
  const g = new THREE.Group();
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 7), plano(0xd9744a));
  vaso.position.y = 0.17;
  const terra = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 7), plano(0x4a3020));
  terra.position.y = 0.33;
  g.add(vaso, terra);
  const folhaMat = plano(0x3c9a68);
  for (let i = 0; i < 6; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 4), folhaMat);
    const ang = (i / 6) * Math.PI * 2;
    f.position.set(Math.cos(ang) * 0.08, 0.55, Math.sin(ang) * 0.08);
    f.rotation.set(Math.sin(ang) * 0.5, 0, -Math.cos(ang) * 0.5);
    g.add(f);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function perfil(largura, altura) {
  const { renderer, scene } = base(largura, altura, CORES.roxo);
  luzes(scene, new THREE.Vector3(0, 1.2, 0));

  // Círculo de luz atrás
  const halo = new THREE.Mesh(new THREE.CircleGeometry(2.15, 64), new THREE.MeshBasicMaterial({ color: CORES.roxoClaro }));
  halo.position.set(0, 1.5, -2);
  scene.add(halo);
  const anel = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.32, 64), new THREE.MeshBasicMaterial({ color: CORES.mostarda }));
  anel.position.set(0, 1.5, -2);
  scene.add(anel);

  // Plataforma low-poly
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.18, 8), plano(0x5b3f94));
  plat.position.y = -0.09;
  const platBase = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.35, 0.4, 8), plano(0x3a2764));
  platBase.position.y = -0.38;
  plat.receiveShadow = true;
  scene.add(plat, platBase);

  // Pilha de livros
  const l1 = livroDeitado(1.7, 1.15, 0.28, 0x2f8a7a);
  l1.rotation.y = 0.12;
  const l2 = livroDeitado(1.5, 1.0, 0.24, 0xe8445a);
  l2.position.y = 0.28; l2.rotation.y = -0.15;
  scene.add(l1, l2);

  const mascote = criarMascote();
  mascote.position.y = 0.52;
  mascote.rotation.y = -0.28;
  scene.add(mascote);

  // Planta e livrinhos de lado
  const p = planta();
  p.position.set(1.25, 0, -0.35);
  scene.add(p);
  const l3 = livroDeitado(0.6, 0.45, 0.14, 0xf5b700);
  l3.position.set(-1.3, 0, 0.2); l3.rotation.y = 0.5;
  const l4 = livroDeitado(0.55, 0.4, 0.12, 0x2f8a7a);
  l4.position.set(-1.28, 0.14, 0.2); l4.rotation.y = 0.2;
  scene.add(l3, l4);

  // Estrelinhas low-poly
  const estrelaMat = plano(CORES.mostarda, { emissive: CORES.mostarda, emissiveIntensity: 0.25 });
  for (const [x, y, s] of [[-1.75, 3.0, 0.14], [1.8, 2.75, 0.11], [-1.95, 1.4, 0.08], [1.95, 1.55, 0.12], [-0.9, 3.55, 0.07], [1.0, 3.5, 0.08]]) {
    const e = new THREE.Mesh(new THREE.OctahedronGeometry(s), estrelaMat);
    e.position.set(x, y, 0.2);
    e.rotation.set(0.4, 0.6, 0);
    scene.add(e);
  }

  const camera = new THREE.PerspectiveCamera(30, largura / altura, 0.1, 100);
  camera.position.set(0, 3.0, 9.6);
  camera.lookAt(0, 1.35, 0);
  return { renderer, scene, camera };
}

// ---------- Diorama de exemplo: floresta de neve com um poste de luz ----------
export function arvore(altura, cor) {
  const g = new THREE.Group();
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.4, 5), plano(0x6b4a2f));
  tronco.position.y = 0.2;
  g.add(tronco);
  for (let i = 0; i < 3; i++) {
    const r = (0.55 - i * 0.14) * altura;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 0.6 * altura, 6), plano(cor));
    cone.position.y = 0.45 + i * 0.32 * altura + 0.3 * altura;
    cone.rotation.y = i * 0.5;
    g.add(cone);
    const neve = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, 0.28 * altura, 6), plano(0xf4f7ff));
    neve.position.y = cone.position.y + 0.17 * altura;
    neve.rotation.y = cone.rotation.y;
    g.add(neve);
  }
  return g;
}

export function poste() {
  const g = new THREE.Group();
  const ferro = plano(0x2a2a35, { flatShading: false, roughness: 0.4, metalness: 0.3 });
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.2, 8), ferro);
  haste.position.y = 1.1;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.2, 8), ferro);
  base.position.y = 0.1;
  const lanterna = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc45a, emissiveIntensity: 2.2, flatShading: true }));
  lanterna.position.y = 2.35;
  const topo = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 6), ferro);
  topo.position.y = 2.6;
  g.add(haste, base, lanterna, topo);
  const luz = new THREE.PointLight(0xffb84d, 6, 4, 1.6);
  luz.position.y = 2.35;
  g.add(luz);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function diorama(largura, altura) {
  const { renderer, scene } = base(largura, altura, CORES.roxo);
  luzes(scene, new THREE.Vector3(0, 0.5, 0));

  // Ilha: topo de neve, laterais de terra e pedra
  const ilha = new THREE.Group();
  const topo = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.25, 9), plano(0xeef2ff));
  topo.position.y = -0.12;
  const terra = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.3, 0.9, 9), plano(0x7a5235));
  terra.position.y = -0.7;
  const pedra = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.6, 9), plano(0x5a5470));
  pedra.position.y = -1.95;
  pedra.rotation.x = Math.PI;
  ilha.add(topo, terra, pedra);
  ilha.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  scene.add(ilha);

  // Árvores
  const verdes = [0x2f6b4f, 0x3c8060, 0x285c45];
  const posicoes = [[-2.1, -0.9, 1.25], [-1.6, -1.9, 1.0], [-2.3, 0.6, 0.9], [2.0, -1.5, 1.2], [1.4, -2.2, 0.85], [2.3, 0.4, 0.95], [-0.6, -2.4, 1.1], [0.7, -2.5, 0.8], [-1.2, 1.9, 0.75], [1.5, 1.8, 0.7]];
  posicoes.forEach(([x, z, h], i) => {
    const a = arvore(h, verdes[i % 3]);
    a.position.set(x, 0, z);
    a.rotation.y = i;
    a.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(a);
  });

  // Pedras
  for (const [x, z, s] of [[1.0, 1.3, 0.22], [-0.9, 1.2, 0.16], [2.4, -0.4, 0.2]]) {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(s), plano(0x8a86a0));
    p.position.set(x, s * 0.5, z);
    p.castShadow = true;
    scene.add(p);
  }

  // Poste de luz e mascote
  const p = poste();
  p.position.set(0.55, 0, -0.35);
  scene.add(p);
  const mascote = criarMascote({ expressao: 'surpreso' });
  mascote.scale.setScalar(0.7);
  mascote.position.set(-0.45, 0, 0.35);
  mascote.rotation.y = 0.45;
  scene.add(mascote);

  // Flocos de neve
  const flocoMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  let semente = 11;
  const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.025 + rnd() * 0.025, 0), flocoMat);
    f.position.set((rnd() - 0.5) * 7, rnd() * 5.5 - 0.5, (rnd() - 0.5) * 6);
    scene.add(f);
  }

  const camera = new THREE.PerspectiveCamera(46, largura / altura, 0.1, 100);
  camera.position.set(0, 6.5, 14.5);
  camera.lookAt(0, 0.1, 0);
  return { renderer, scene, camera, giro: ilha };
}
