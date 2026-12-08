// Personagens humanos low-poly reutilizados nos vídeos.
import * as THREE from 'three';
import { plano } from './cenas.js';

// Bonequinho low-poly: corpo em cone, cabeça, olhos e cabelo simples.
// cabelo: { cor, estilo: 'curto' | 'longo' | 'bagunçado' }; capuz = Fremen (rosto coberto, olhos azuis)
export function pessoa(cor, altura = 0.5, capuz = false, cabelo = { cor: 0x3b2a1e, estilo: 'curto' }) {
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

