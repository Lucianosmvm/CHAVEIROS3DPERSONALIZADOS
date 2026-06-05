// Orquestra UI, geração da geometria, preview e export.
import * as THREE from "three";
import { MODELOS, FONTES, DEFAULTS, PLA_DENSITY } from "./config.js";
import { loadModel } from "./modelLoader.js";
import { generateText } from "./textGenerator.js";
import { Preview3D } from "./preview3d.js";
import { exportSTL } from "./stlExporter.js";

const $ = (id) => document.getElementById(id);

const state = { ...DEFAULTS };
const preview = new Preview3D($("viewport"));

const matBase = new THREE.MeshStandardMaterial({ color: 0x5cbf3a, metalness: 0.1, roughness: 0.55 });
const matText = new THREE.MeshStandardMaterial({ color: 0xe7f7df, metalness: 0.1, roughness: 0.5 });

// ---------- Monta UI ----------
function buildModelButtons() {
  const grid = $("modelos");
  grid.innerHTML = "";
  for (const [id, m] of Object.entries(MODELOS)) {
    const b = document.createElement("button");
    b.className = "model-btn" + (id === state.modelo ? " active" : "");
    b.dataset.id = id;
    b.innerHTML = `<span class="ico" style="font-size:20px">${m.icon}</span><span>${m.label}</span>`;
    b.onclick = () => {
      state.modelo = id;
      [...grid.children].forEach((c) => c.classList.toggle("active", c.dataset.id === id));
      rebuild();
    };
    grid.appendChild(b);
  }
}

function buildFontOptions() {
  const sel = $("fonte");
  sel.innerHTML = "";
  for (const name of Object.keys(FONTES)) {
    const o = document.createElement("option");
    o.value = o.textContent = name;
    if (name === state.fonte) o.selected = true;
    sel.appendChild(o);
  }
}

// ---------- Bindings ----------
function bindControls() {
  $("nome").value = state.nome;
  $("nome").oninput = (e) => { state.nome = e.target.value.toUpperCase(); e.target.value = state.nome; debounceRebuild(); };
  $("fonte").onchange = (e) => { state.fonte = e.target.value; rebuild(); };

  bindSlider("espessura", "espessura-val", (v) => `${v} mm`, (v) => (state.espessura = v));
  bindSlider("tamanho", "tamanho-val", (v) => `${v} %`, (v) => (state.tamanho = v));
  bindSlider("relevo", "relevo-val", (v) => `${v} mm`, (v) => (state.relevo = v));

  $("gerar").onclick = onExport;
  $("autorotate").onclick = (e) => {
    const on = !preview.autoRotate;
    preview.setAutoRotate(on);
    e.currentTarget.classList.toggle("active", on);
  };
  $("t-reset").onclick = () => preview.resetCamera();
  $("t-full").onclick = () => $("viewport").parentElement.requestFullscreen?.();
}

function bindSlider(id, outId, fmt, set) {
  const el = $(id), out = $(outId);
  const update = () => {
    const v = parseFloat(el.value);
    out.textContent = fmt(v);
    set(v);
    const pct = ((v - el.min) / (el.max - el.min)) * 100;
    el.style.background = `linear-gradient(90deg, var(--green) 0 ${pct}%, var(--line) ${pct}% 100%)`;
  };
  el.value = state[id];
  el.oninput = () => { update(); debounceRebuild(); };
  update();
}

let debounceTimer;
function debounceRebuild() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(rebuild, 220);
}

// ---------- Geração ----------
let currentObject = null;

async function buildKeychain() {
  const cfg = MODELOS[state.modelo];

  const [{ geometry: baseGeo, width, height }, textGeo] = await Promise.all([
    loadModel(cfg.file, state.espessura),
    generateText(state.nome || " ", state.fonte, {
      size: 11 * (state.tamanho / 100),
      depth: state.relevo,
    }),
  ]);

  const group = new THREE.Group();

  const base = new THREE.Mesh(baseGeo, matBase);
  group.add(base);

  const text = new THREE.Mesh(textGeo, matText);
  text.position.set(cfg.textPosition.x, cfg.textPosition.y, state.espessura); // sobre a face frontal
  group.add(text);

  group.userData.dims = { width, height, thickness: state.espessura + state.relevo };
  return group;
}

async function rebuild() {
  $("loading").classList.remove("hidden");
  try {
    const obj = await buildKeychain();
    currentObject = obj;
    preview.setObject(obj);
    updateStats(obj);
  } catch (err) {
    console.error(err);
    $("loading").textContent = "Erro: " + err.message;
    return;
  }
  $("loading").classList.add("hidden");
  $("loading").textContent = "Carregando…";
}

// ---------- Estatísticas ----------
function meshVolumeMM3(geometry) {
  const pos = geometry.attributes.position;
  const idx = geometry.index;
  let vol = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const tri = (i0, i1, i2) => {
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    vol += a.dot(b.clone().cross(c)) / 6;
  };
  if (idx) for (let i = 0; i < idx.count; i += 3) tri(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
  else for (let i = 0; i < pos.count; i += 3) tri(i, i + 1, i + 2);
  return Math.abs(vol);
}

function triCount(geometry) {
  return geometry.index ? geometry.index.count / 3 : geometry.attributes.position.count / 3;
}

function updateStats(group) {
  const d = group.userData.dims;
  let vol = 0, tris = 0;
  group.traverse((o) => {
    if (o.isMesh) { vol += meshVolumeMM3(o.geometry); tris += triCount(o.geometry); }
  });
  const cm3 = vol / 1000;
  const peso = cm3 * PLA_DENSITY * 0.5; // ~50% (parede + 20% infill aproximado)
  const minutos = Math.round(cm3 * 11 + 8);

  $("s-largura").textContent = d.width.toFixed(1) + " mm";
  $("s-altura").textContent = d.height.toFixed(1) + " mm";
  $("s-espessura").textContent = d.thickness.toFixed(1) + " mm";
  $("s-peso").textContent = peso.toFixed(1) + " g";
  $("s-tris").textContent = Math.round(tris).toLocaleString("pt-BR") + " triângulos";
  $("s-vol").textContent = Math.round(vol).toLocaleString("pt-BR") + " mm³";
  $("s-tempo").textContent = `${Math.floor(minutos / 60)}h ${String(minutos % 60).padStart(2, "0")}m`;
}

// ---------- Export ----------
async function onExport() {
  const btn = $("gerar");
  btn.disabled = true;
  try {
    if (!currentObject) await rebuild();
    const nome = (state.nome || "chaveiro").toLowerCase().replace(/[^a-z0-9]+/g, "-") || "chaveiro";
    exportSTL(currentObject, `${nome}-${state.modelo}.stl`);
  } catch (err) {
    console.error(err);
    alert("Falha ao exportar: " + err.message);
  } finally {
    btn.disabled = false;
  }
}

// ---------- Init ----------
buildModelButtons();
buildFontOptions();
bindControls();
rebuild();
