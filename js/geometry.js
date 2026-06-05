// Geometrias auxiliares geradas em código (independentes do SVG).
import * as THREE from "three";

// Anel da argola: disco com furo passante. Extrudado em +Z (0..depth),
// centrado em XY na origem. Cole no topo da silhueta para virar a alça.
export function makeRingGeometry(depth, outer = 6.5, inner = 3) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 48,
  });
}
