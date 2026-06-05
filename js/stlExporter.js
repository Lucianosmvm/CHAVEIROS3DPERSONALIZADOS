// Exporta um Object3D para STL binário e dispara download.
import { STLExporter } from "three/addons/exporters/STLExporter.js";

const exporter = new STLExporter();

export function exportSTL(object, filename = "chaveiro.stl") {
  const result = exporter.parse(object, { binary: true }); // DataView
  const blob = new Blob([result], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
