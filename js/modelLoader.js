// Carrega um SVG, converte para shapes e extruda em geometria 3D.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { TARGET_WIDTH } from "./config.js";

const svgLoader = new SVGLoader();
const cache = new Map();

function loadSVGText(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then((r) => {
    if (!r.ok) throw new Error(`SVG não encontrado: ${url}`);
    return r.text();
  });
  cache.set(url, p);
  return p;
}

// Retorna { geometry, width, height } centralizado na origem (XY), face em +Z.
export async function loadModel(url, depth) {
  const text = await loadSVGText(url);
  const data = svgLoader.parse(text);

  const shapes = [];
  for (const path of data.paths) {
    // `true` ajuda a detectar furos (winding) em SVGs bem formados.
    const pathShapes = SVGLoader.createShapes(path);
    for (const s of pathShapes) shapes.push(s);
  }
  if (shapes.length === 0) throw new Error("SVG sem formas preenchidas");

  let geometry = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: false,
    curveSegments: 24,
  });

  // SVG tem Y para baixo: espelha em Y para orientar certo.
  geometry.scale(1, -1, 1);

  // Centraliza e escala para a largura alvo (mm).
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const w = bb.max.x - bb.min.x;
  const h = bb.max.y - bb.min.y;
  const scale = TARGET_WIDTH / w;
  geometry.scale(scale, scale, 1);

  geometry.computeBoundingBox();
  const bb2 = geometry.boundingBox;
  const cx = (bb2.max.x + bb2.min.x) / 2;
  const cy = (bb2.max.y + bb2.min.y) / 2;
  geometry.translate(-cx, -cy, 0);

  return { geometry, width: w * scale, height: h * scale };
}
