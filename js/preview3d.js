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

  // Substitui o objeto exibido. `object` = THREE.Object3D já montado.
  setObject(object) {
    this.group.clear();
    this.group.add(object);
    this.frameObject(object);
  }

  // Ajusta câmera para enquadrar o objeto.
  frameObject(object) {
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    object.position.sub(center); // centraliza o objeto na origem

    const maxDim = Math.max(size.x, size.y, size.z);
    const dist = (maxDim / 2) / Math.tan((this.camera.fov * Math.PI) / 360);
    this.camera.position.set(0, 0, dist * 1.8);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
    this._homeDist = dist * 1.8;
  }

  resetCamera() {
    this.camera.position.set(0, 0, this._homeDist || 160);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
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

  _loop() {
    requestAnimationFrame(this._loop);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
