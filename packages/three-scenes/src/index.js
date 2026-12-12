// Punto de entrada de escenas. Cada escena exporta una función pura del tiempo.
// Ejemplo mínimo sin DOM para verificar que three carga en Node:
import * as THREE from 'three';
export function escenaPrueba(t) {
  const scene = new THREE.Scene();
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffb347 }));
  mesh.rotation.y = t * 0.8;
  mesh.position.y = Math.sin(t * 2) * 0.3;
  scene.add(mesh);
  return scene;
}
