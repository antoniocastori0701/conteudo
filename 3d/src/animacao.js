// Funções de animação reutilizadas em todos os vídeos.
import * as THREE from 'three';
import { CORES } from './mascote.js';

export const entre = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const suave = (x) => x * x * (3 - 2 * x);
// Entrada com "pulinho" (passa um pouco do tamanho final e volta)
export const pulo = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

// Anima o Tomo: respiração, piscar, quique depois de cair, acenar e braços para cima.
// opcoes.impacto: segundos desde que tocou o chão (negativo = ainda não tocou)
export function animarMascote(tomo, t, opcoes = {}) {
  const { corpo, bracos, olhos, alturaBase } = tomo.userData;
  const { impacto = 99, acenar = false, bracosParaCima = false } = opcoes;

  // Amassa ao tocar o chão e volta balançando
  let esticar = 1 + Math.sin(t * 3) * 0.015;
  if (impacto >= 0 && impacto < 0.8) esticar += -0.22 * Math.exp(-impacto * 6) * Math.cos(impacto * 18);
  corpo.scale.set(1 / Math.sqrt(esticar), esticar, 1 / Math.sqrt(esticar));
  corpo.position.y = alturaBase * esticar;

  // Piscar a cada ~3 s
  const ciclo = (t + 0.7) % 3.1;
  const fechado = ciclo < 0.12 ? 0.1 : 1;
  olhos.forEach((o) => (o.scale.y = fechado));

  // Braços
  const [esq, dir] = bracos;
  esq.rotation.z = Math.sin(t * 2) * 0.08;
  dir.rotation.z = -Math.sin(t * 2) * 0.08;
  if (acenar) dir.rotation.z = 2.3 + Math.sin(t * 12) * 0.35;
  if (bracosParaCima) {
    esq.rotation.z = -2.4 + Math.sin(t * 10) * 0.15;
    dir.rotation.z = 2.4 - Math.sin(t * 10) * 0.15;
  }
}

// Encerramento padrão (marca registrada): confete low-poly caindo em volta do Tomo.
export function encerramento(scene) {
  const cores = [CORES.mostarda, 0xe8445a, 0x2f8a7a, 0xffffff, 0x9b7bff];
  const pecas = [];
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(
      new THREE.TetrahedronGeometry(0.06 + (i % 4) * 0.015),
      new THREE.MeshStandardMaterial({ color: cores[i % cores.length], flatShading: true })
    );
    m.userData = { x: Math.sin(i * 12.9898) * 2.2, z: Math.cos(i * 4.1414) * 1.2 + 0.5, v: 0.8 + (i % 7) * 0.12, fase: i * 0.37 };
    m.visible = false;
    scene.add(m);
    pecas.push(m);
  }
  return {
    atualizar(t, inicio) {
      const dt = t - inicio;
      pecas.forEach((m) => {
        const { x, z, v, fase } = m.userData;
        m.visible = dt > 0;
        if (!m.visible) return;
        const y = 4.2 - ((dt * v + fase) % 4.6);
        m.position.set(x + Math.sin(dt * 2 + fase) * 0.15, y, z);
        m.rotation.set(dt * 3 + fase, dt * 2, 0);
      });
    },
  };
}
