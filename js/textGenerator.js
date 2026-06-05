// Gera geometria 3D de texto a partir de fontes typeface JSON.
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { FONTES } from "./config.js";

const fontLoader = new FontLoader();
const fontCache = new Map();

function getFont(name) {
  const url = FONTES[name] || Object.values(FONTES)[0];
  if (fontCache.has(url)) return fontCache.get(url);
  const p = new Promise((resolve, reject) => {
    fontLoader.load(url, resolve, undefined, () => reject(new Error(`Fonte falhou: ${url}`)));
  });
  fontCache.set(url, p);
  return p;
}

// Retorna geometria do texto centralizada em XY, base em Z=0, altura = depth.
export async function generateText(texto, fonteNome, { size = 16, depth = 2 } = {}) {
  const font = await getFont(fonteNome);
  const geometry = new TextGeometry(texto || " ", {
    font,
    size,
    height: depth,
    depth,                 // compat entre versões do TextGeometry
    curveSegments: 8,
    bevelEnabled: false,
  });

  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const cx = (bb.max.x + bb.min.x) / 2;
  const cy = (bb.max.y + bb.min.y) / 2;
  geometry.translate(-cx, -cy, 0);
  return geometry;
}
