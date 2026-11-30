// Everything that creates Three.js objects.
import * as THREE from 'three';
import { buildMesh } from './mesher.js';

THREE.ColorManagement.enabled = false; // colours appear exactly as written in levels.js

export function meshFromBoxes(boxes, light) {
  const data = buildMesh(boxes, light);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(data.position, 3));
  g.setAttribute('color', new THREE.BufferAttribute(data.color, 3));
  g.setIndex(new THREE.BufferAttribute(data.index, 1));
  g.computeBoundingSphere();
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }));
}

function textTexture(lines, w, h, bg, fg) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = Math.max(64, Math.round(512 * h / w));
  const texture = new THREE.CanvasTexture(canvas);
  drawText(canvas, lines, bg, fg);
  return { canvas, texture };
}

function drawText(canvas, lines, bg, fg) {
  const c = canvas.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, canvas.width, canvas.height);
  c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const row = (canvas.height - 24) / lines.length;
  lines.forEach((text, i) => {
    let size = Math.min(row * 0.72, i === 0 ? 76 : 52);
    c.font = `bold ${size}px system-ui, sans-serif`;
    const wide = c.measureText(text).width;
    if (wide > canvas.width - 36) c.font = `bold ${size * (canvas.width - 36) / wide}px system-ui, sans-serif`;
    c.fillText(text, canvas.width / 2, 12 + row * (i + 0.5));
  });
}

function panel(lines, w, h, bg, fg) {
  const t = textTexture(lines, w, h, bg, fg);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t.texture }));
  mesh.userData.redraw = next => { drawText(t.canvas, next, bg, fg); t.texture.needsUpdate = true; };
  return mesh;
}

export function buildAreaObjects(area) {
  const group = new THREE.Group();
  group.add(meshFromBoxes(area.boxes, { lamps: area.lamps, ambient: area.ambient }));
  const signs = {}, displays = {}, spinners = [], buttons = [];
  for (const s of area.signs) {
    const m = panel(s.lines, s.w, s.h, s.bg, s.fg);
    m.position.set(s.x, s.y, s.z); m.rotation.y = s.yaw;
    group.add(m);
    if (s.id) signs[s.id] = m;
  }
  for (const b of area.buttons) {
    const holder = new THREE.Group();
    holder.position.set(...b.pos); holder.rotation.y = b.yaw;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.1), new THREE.MeshBasicMaterial({ color: b.color }));
    const text = panel([b.label], b.w * 0.92, b.h * 0.82, b.color, '#0d0f11');
    text.position.z = 0.052;
    holder.add(cap, text);
    group.add(holder);
    buttons.push({ ...b, object: holder, held: false, flash: 0 });
  }
  for (const d of area.displays) {
    const holder = new THREE.Group();
    holder.position.set(...d.pos); holder.rotation.y = d.yaw;
    holder.add(meshFromBoxes(d.parts));
    group.add(holder);
    if (d.spin) spinners.push(holder);
    if (d.id) displays[d.id] = holder;
    if (d.mirror) displays.mirror = holder;
  }
  return { group, signs, displays, spinners, buttons };
}

export function setCritter(holder, parts) {
  for (const child of [...holder.children]) { child.geometry.dispose(); child.material.dispose(); holder.remove(child); }
  holder.add(meshFromBoxes(parts));
}

export function disposeGroup(group) {
  group.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
}

// The player's own gloves and arms.
export function createArms(color) {
  const group = new THREE.Group();
  const skin = new THREE.MeshBasicMaterial({ color });
  const dark = new THREE.MeshBasicMaterial({ color });
  dark.color.multiplyScalar(0.65);
  const arms = [-1, 1].map(side => {
    const hand = new THREE.Group();
    hand.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.13), dark));
    for (let i = -1; i <= 1; i++) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.035, 0.07), dark);
      finger.position.set(i * 0.036, 0, -0.09); hand.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.065), dark);
    thumb.position.set(-side * 0.075, 0, -0.025); hand.add(thumb);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 1), skin);
    group.add(hand, arm);
    return { hand, arm, side };
  });
  const setColor = c => { skin.color.set(c); dark.color.set(c).multiplyScalar(0.65); };
  return { group, arms, setColor };
}
