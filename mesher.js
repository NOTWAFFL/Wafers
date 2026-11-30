// Turns boxes into one triangle mesh and "bakes" lighting and shadows into the vertex
// colours. This keeps the whole static room to a single draw call on Quest 2.
const FACES = [ // normal axis, sign, the two in-plane axes (ordered so triangles face outwards)
  [0, 1, 1, 2], [0, -1, 2, 1], [1, 1, 2, 0], [1, -1, 0, 2], [2, 1, 0, 1], [2, -1, 1, 0],
];

export const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

function blocked(p, q, boxes) { // does the segment p->q pass through any box?
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  outer: for (const b of boxes) {
    let t0 = 0, t1 = 1;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-9) { if (p[i] <= b.min[i] || p[i] >= b.max[i]) continue outer; continue; }
      let a = (b.min[i] - p[i]) / d[i], c = (b.max[i] - p[i]) / d[i];
      if (a > c) [a, c] = [c, a];
      if (a > t0) t0 = a;
      if (c < t1) t1 = c;
      if (t0 >= t1) continue outer;
    }
    return true;
  }
  return false;
}

function inside(p, boxes) {
  return boxes.some(b => p[0] > b.min[0] && p[0] < b.max[0] && p[1] > b.min[1] && p[1] < b.max[1] && p[2] > b.min[2] && p[2] < b.max[2]);
}

const FACE_SHADE = [0.86, 0.86, 1, 0.65, 0.93, 0.8];

export function buildMesh(boxes, light = null, cell = 0.4) {
  const position = [], color = [], index = [];
  const casters = light ? boxes.filter(b => b.shadow !== false && !b.glow) : [];
  boxes.forEach(box => {
    const base = rgb(box.color);
    FACES.forEach(([n, s, u, v], f) => {
      const du = box.max[u] - box.min[u], dv = box.max[v] - box.min[v];
      const nu = light ? Math.max(1, Math.min(80, Math.ceil(du / cell))) : 1;
      const nv = light ? Math.max(1, Math.min(80, Math.ceil(dv / cell))) : 1;
      const first = position.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const p = [0, 0, 0];
        p[n] = s > 0 ? box.max[n] : box.min[n];
        p[u] = box.min[u] + du * i / nu;
        p[v] = box.min[v] + dv * j / nv;
        position.push(p[0], p[1], p[2]);
        let k = FACE_SHADE[f];
        if (light && !box.glow) {
          // sample point: just off the surface and slightly inside the face edges
          const q = p.slice();
          q[n] += s * 0.02;
          q[u] += Math.sign((box.min[u] + box.max[u]) / 2 - p[u]) * Math.min(0.03, du / 2);
          q[v] += Math.sign((box.min[v] + box.max[v]) / 2 - p[v]) * Math.min(0.03, dv / 2);
          let sum = 0;
          if (!inside(q, casters)) for (const l of light.lamps) {
            const dx = l.pos[0] - q[0], dy = l.pos[1] - q[1], dz = l.pos[2] - q[2];
            const dist = Math.hypot(dx, dy, dz);
            if (dist >= l.range) continue;
            const facing = ([dx, dy, dz][n] * s) / (dist || 1);
            if (facing <= 0 || blocked(q, l.pos, casters)) continue;
            sum += l.power * (0.35 + 0.65 * facing) * (1 - dist / l.range) ** 1.3;
          }
          const floorAO = n !== 1 && p[1] < 0.5 ? 0.78 + 0.44 * Math.max(0, p[1]) : 1;
          k = Math.min(1.18, (light.ambient * FACE_SHADE[f] + sum) * floorAO);
          // faint grain so large surfaces do not look flat
          k *= 1 + 0.025 * Math.sin(p[0] * 12.7 + p[2] * 7.3 + p[1] * 5.1);
        }
        if (box.glow) k = 1;
        color.push(Math.min(1, base[0] * k), Math.min(1, base[1] * k), Math.min(1, base[2] * k));
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = first + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        index.push(a, b, d, a, d, c);
      }
    });
  });
  return { position: new Float32Array(position), color: new Float32Array(color), index: new Uint32Array(index) };
}
