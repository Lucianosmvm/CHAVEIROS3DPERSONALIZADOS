// União booleana (CSG) dos sólidos do chaveiro em uma única malha manifold.
// Carregado dinamicamente só na exportação — não pesa o load da página.
import { Brush, Evaluator, ADDITION } from "three-bvh-csg";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

// Recebe um Group (base + texto + anel) e devolve um Mesh único e fechado.
export function unionToMesh(group) {
  group.updateMatrixWorld(true);

  const ev = new Evaluator();
  ev.useGroups = false;

  let result = null;
  group.traverse((o) => {
    if (!o.isMesh) return;
    let g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld); // assa a posição/escala no próprio vértice
    g.deleteAttribute("uv");
    g = mergeVertices(g);          // indexa: CSG exige malha bem soldada
    g.computeVertexNormals();

    const brush = new Brush(g);
    brush.updateMatrixWorld();
    result = result ? ev.evaluate(result, brush, ADDITION) : brush;
  });

  if (!result) throw new Error("Nada para unir");
  return result;
}
