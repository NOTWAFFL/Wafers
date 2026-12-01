// Turns boxes and rounded shapes into one triangle mesh and "bakes" lighting and shadows
// into the vertex colours, so each whole area is a single draw call on Quest 2.
export const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

const FACES = [ // normal axis, sign, the two in-plane axes
  [0, 1, 1, 2], [0, -1, 2, 1], [1, 1, 2, 0], [1, -1, 0, 2], [2, 1, 0, 1], [2, -1, 1, 0],
];

// Smooth random blotches used for the concrete and floor texture.
function hash(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const s = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const u = s(x - i), v = s(y - j), w = s(z - k);
  const plane = dz => mix(mix(hash(i, j, k + dz), hash(i + 1, j, k + dz), u), mix(hash(i, j + 1, k + dz), hash(i + 1, j + 1, k + dz), u), v);
  return mix(plane(0), plane(1), w);
}

function blocked(p, q, boxes) { // does the segment p->q pass through any box?
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
  const lx = Math.min(p[0], q[0]), hx = Math.max(p[0], q[0]), ly = Math.min(p[1], q[1]), hy = Math.max(p[1], q[1]), lz = Math.min(p[2], q[2]), hz = Math.max(p[2], q[2]);
  outer: for (const b of boxes) {
    if (b.min[0] >= hx || b.max[0] <= lx || b.min[2] >= hz || b.max[2] <= lz || b.min[1] >= hy || b.max[1] <= ly) continue;
    let t0 = 0, t1 = 1;
    for (let i = 0; i < 3; i++) {
      const d = i === 0 ? dx : i === 1 ? dy : dz;
      if (Math.abs(d) < 1e-9) { if (p[i] <= b.min[i] || p[i] >= b.max[i]) continue outer; continue; }
      let a = (b.min[i] - p[i]) / d, c = (b.max[i] - p[i]) / d;
      if (a > c) { const t = a; a = c; c = t; }
      if (a > t0) t0 = a;
      if (c < t1) t1 = c;
      if (t0 >= t1) continue outer;
    }
    return true;
  }
  return false;
}

const contains = (b, p) => p[0] > b.min[0] && p[0] < b.max[0] && p[1] > b.min[1] && p[1] < b.max[1] && p[2] > b.min[2] && p[2] < b.max[2];

export function buildMesh(items, light = null, cell = 0.45) {
  const position = [], color = [], index = [];
  const casters = light && !light.fast ? items.filter(b => !b.type && b.shadow !== false && !b.glow) : [];
  // each lamp only needs to test the boxes within its reach
  const lamps = light ? light.lamps.map(l => ({
    ...l, tint: l.tint ? rgb(l.tint) : [1, 1, 1],
    near: light.fast ? [] : casters.filter(b => [0, 1, 2].every(i => b.min[i] < l.pos[i] + l.range && b.max[i] > l.pos[i] - l.range)),
  })) : [];

  function vertex(p, n, item, base, grain) {
    position.push(p[0], p[1], p[2]);
    // simple direction shading so edges stay readable
    const face = n[1] > 0 ? 0.84 + 0.16 * n[1] : 0.84 + 0.2 * n[1];
    const side = face - 0.07 * Math.abs(n[2]) + 0.02 * Math.abs(n[0]);
    if (item.glow) { color.push(base[0], base[1], base[2]); return; }
    let r = side, g = side, b = side;
    if (light) {
      const q = [p[0] + n[0] * 0.02, p[1] + n[1] * 0.02, p[2] + n[2] * 0.02];
      if (grain) { q[0] += grain[0]; q[1] += grain[1]; q[2] += grain[2]; }
      r = g = b = light.ambient * side;
      for (const l of lamps) {
        const dx = l.pos[0] - q[0], dy = l.pos[1] - q[1], dz = l.pos[2] - q[2];
        const dist = Math.hypot(dx, dy, dz);
        if (dist >= l.range) continue;
        const facing = (dx * n[0] + dy * n[1] + dz * n[2]) / (dist || 1);
        if (facing <= 0 || blocked(q, l.pos, l.near)) continue;
        const s = l.power * (0.35 + 0.65 * facing) * (1 - dist / l.range) ** 1.3;
        r += s * l.tint[0]; g += s * l.tint[1]; b += s * l.tint[2];
      }
      let k = n[1] === 0 && p[1] < 0.5 ? 0.8 + 0.4 * Math.max(0, p[1]) : 1; // darker near floor
      if (item.grain) k *= 1 + item.grain * (noise(p[0] * 1.3, p[1] * 1.3, p[2] * 1.3) + 0.5 * noise(p[0] * 4.1, p[1] * 4.1, p[2] * 4.1) - 0.75);
      r = Math.min(1.2, r * k); g = Math.min(1.2, g * k); b = Math.min(1.2, b * k);
    }
    color.push(Math.min(1, base[0] * r), Math.min(1, base[1] * g), Math.min(1, base[2] * b));
  }

  function box(item) {
    const base = rgb(item.color);
    FACES.forEach(([n, s, u, v]) => {
      const du = item.max[u] - item.min[u], dv = item.max[v] - item.min[v];
      const at = (fu, fv, out = 0) => { const p = [0, 0, 0]; p[n] = (s > 0 ? item.max[n] : item.min[n]) + s * out; p[u] = item.min[u] + du * fu; p[v] = item.min[v] + dv * fv; return p; };
      // skip faces that are completely buried inside another box
      if (light && !light.fast && casters.some(c => c !== item && [[0.01, 0.01], [0.99, 0.01], [0.01, 0.99], [0.99, 0.99]].every(([a, b]) => contains(c, at(a, b, 0.005))))) return;
      const nu = light && !item.glow ? Math.max(1, Math.min(90, Math.ceil(du / cell))) : 1;
      const nv = light && !item.glow ? Math.max(1, Math.min(90, Math.ceil(dv / cell))) : 1;
      const normal = [0, 0, 0]; normal[n] = s;
      const first = position.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const p = at(i / nu, j / nv);
        // sample the light slightly inside the face so edges do not turn black
        const nudge = [0, 0, 0];
        nudge[u] = Math.sign(du / 2 + item.min[u] - p[u]) * Math.min(0.03, du / 2);
        nudge[v] = Math.sign(dv / 2 + item.min[v] - p[v]) * Math.min(0.03, dv / 2);
        vertex(p, normal, item, base, nudge);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = first + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        index.push(a, b, d, a, d, c);
      }
    });
  }

  // grid of points -> triangles; fn(i, j) returns [point, normal]
  function surface(item, cols, rows, fn) {
    const base = rgb(item.color), first = position.length / 3, pts = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const [p, n] = fn(i, j); pts.push([p, n]); vertex(p, n, item, base);
    }
    const tri = (a, b, c) => { // wind every triangle to face along its normal
      const [A, B, C] = [pts[a][0], pts[b][0], pts[c][0]];
      const e = [0, 1, 2].map(k => B[k] - A[k]), f = [0, 1, 2].map(k => C[k] - A[k]);
      const x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      if (Math.hypot(...x) < 1e-10) return;
      const d = [0, 1, 2].reduce((s, k) => s + x[k] * (pts[a][1][k] + pts[b][1][k] + pts[c][1][k]), 0);
      index.push(first + a, first + (d < 0 ? c : b), first + (d < 0 ? b : c));
    };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1;
      tri(a, b, d); tri(a, d, c);
    }
  }

  function ball(item) {
    const cols = item.seg || 10, rows = Math.max(5, Math.round(cols * 0.7));
    surface(item, cols, rows, (i, j) => {
      const a = i / cols * Math.PI * 2, t = j / rows * Math.PI - Math.PI / 2;
      const unit = [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)];
      const n = unit.map((v, k) => v / item.r[k]), l = Math.hypot(...n);
      return [unit.map((v, k) => item.c[k] + v * item.r[k]), n.map(v => v / l)];
    });
  }

  // cylinder or cone from point a to point b with radius r at a and r2 at b
  function cyl(item) {
    const { a, b, r, r2 = r, seg = 8 } = item;
    const d = [0, 1, 2].map(k => b[k] - a[k]), h = Math.hypot(...d), w = d.map(v => v / h);
    const ref = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [ref[1] * w[2] - ref[2] * w[1], ref[2] * w[0] - ref[0] * w[2], ref[0] * w[1] - ref[1] * w[0]];
    u = u.map(v => v / Math.hypot(...u));
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const pieces = Math.max(1, Math.ceil(h / (light ? 0.9 : 9)));
    for (let s = 0; s < seg; s++) { // flat sides give the faceted, low-poly look
      const ang = i => (s + i + 0.5) / seg * Math.PI * 2;
      const mid = (s + 1) / seg * Math.PI * 2;
      const n = [0, 1, 2].map(k => u[k] * Math.cos(mid) + v[k] * Math.sin(mid));
      surface(item, 1, pieces, (i, j) => {
        const t = j / pieces, rad = r + (r2 - r) * t;
        return [[0, 1, 2].map(k => a[k] + d[k] * t + (u[k] * Math.cos(ang(i)) + v[k] * Math.sin(ang(i))) * rad), n];
      });
    }
    for (const [centre, rad, dir] of [[a, r, -1], [b, r2, 1]]) {
      if (rad <= 0) continue;
      surface(item, seg, 1, (i, j) => {
        const t = (i + 0.5) / seg * Math.PI * 2;
        return [[0, 1, 2].map(k => centre[k] + (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * rad * j), w.map(q => q * dir)];
      });
    }
  }

  for (const item of items) {
    if (item.hidden) continue;
    if (item.type === 'ball') ball(item); else if (item.type === 'cyl') cyl(item); else box(item);
  }
  return { position: new Float32Array(position), color: new Float32Array(color), index: new Uint32Array(index) };
}
