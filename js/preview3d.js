// Cena Three.js: render, luzes, OrbitControls, auto-rotação.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export class Preview3D {
  constructor(container) {
    this.container = container;
    this.autoRotate = false;

    this.scene = new THREE.Scene();
    this.scene.background = null;

    const { clientWidth: w, clientHeight: h } = container;
    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 2000);
    this.camera.position.set(0, 0, 160);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;

    // Luzes
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(60, 80, 120);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0x88aaff, 0.4);
    fill.position.set(-80, -40, 60);
    this.scene.add(fill);

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize);

    this._loop = this._loop.bind(this);
    this._loop();
  }

  // Substitui o objeto exibido. `frame=true` reenquadra a câmera;
  // `false` mantém a rotação/zoom atual (ex.: ao mexer um slider).
  setObject(object, frame = true) {
    this._disposeGroup();
    this.group.clear();
    this.group.add(object);
    this._center(object);
    if (frame || !this._homeDist) this._frameCamera(object);
  }

  // Centraliza o objeto na origem sem mexer na câmera.
  _center(object) {
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    object.position.sub(center);
  }

  // Posiciona a câmera em 3/4 (ângulo) para a profundidade ficar óbvia.
  _frameCamera(object) {
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const dist = (maxDim / 2) / Math.tan((this.camera.fov * Math.PI) / 360) * 1.8;
    // Vista angulada: direita, um pouco acima, à frente.
    this.camera.position.set(dist * 0.55, dist * 0.35, dist * 0.85);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
    this._homeDist = dist;
    this._homePos = this.camera.position.clone();
  }

  resetCamera() {
    if (this._homePos) this.camera.position.copy(this._homePos);
    else this.camera.position.set(0, 0, this._homeDist || 160);
    this.controls.target.set(0, 0, 0);
    this.setDragMode("rotate");
    this.controls.update();
  }

  // Define o que o arraste esquerdo faz: girar, mover (pan) ou zoom (dolly).
  setDragMode(mode) {
    const M = THREE.MOUSE;
    this.dragMode = mode;
    this.controls.mouseButtons.LEFT =
      mode === "pan" ? M.PAN : mode === "dolly" ? M.DOLLY : M.ROTATE;
  }

  setAutoRotate(on) {
    this.autoRotate = on;
    this.controls.autoRotate = on;
    this.controls.autoRotateSpeed = 2.2;
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _disposeGroup() {
    this.group.traverse((o) => {
      if (o.isMesh) o.geometry?.dispose();
    });
  }

  _loop() {
    requestAnimationFrame(this._loop);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
