// SPDX-License-Identifier: MIT
/* Kazemachi • summer cast 1 • three.js 0.180.0 • see ../THIRD_PARTY/three-LICENSE.txt */

// castbook/islands.mjs
import * as T3 from "three";

// ../footfall/studio/dockyard.mjs
import * as T from "three";
var { PI: pi, cos: C, sin: S, min, max, abs, sqrt, hypot } = Math;
var tau = Math.PI * 2;
var V = (...a3) => new T.Vector3(...a3);
var polar = (r2, y, a3) => [S(a3) * r2, y, C(a3) * r2];
function rng(seed2) {
  let k = seed2 >>> 0;
  return () => {
    k = Math.imul(1664525, k) + 1013904223 >>> 0;
    return k / 4294967296;
  };
}
var swatch = { milk: 16776698, china: 15529471, shade: 11718629, slate: 6853555, deep: 1456734, marine: 938888, teal: 36252, aqua: 1100746, mist: 10154982, gold: 16755996, sun: 16768339, red: 16732222, coral: 16339317, blue: 2651894, iris: 8671981, leaf: 7717936, lemon: 14282019 };
var ribbon = [16462169, 16735537, 16753938, 16766498, 13294356, 8769318, 444546, 114117, 431341, 4543480, 8934120, 15611821];
var vec = new T.Vector3();
var up = V(0, 1, 0);
var normal = new T.Matrix3();
var scratch = new T.Matrix4();
var combined = new T.Matrix4();
var quat = new T.Quaternion();
var eul = new T.Euler();
var p = new T.Vector3();
var s = new T.Vector3();
var box = new T.BoxGeometry();
var unitMap = /* @__PURE__ */ new Map();
var colors = /* @__PURE__ */ new Map();
function cached(key, make2) {
  if (!unitMap.has(key)) unitMap.set(key, make2());
  return unitMap.get(key);
}
function pigment(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c));
  return colors.get(c);
}
function transform(x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0, rx = 0) {
  return scratch.compose(p.set(x, y, z), quat.setFromEuler(eul.set(rx, ry, rz, "YXZ")), s.set(sx, sy, sz));
}
var Yard = class {
  constructor() {
    this.xyz = [];
    this.rgb = [];
    this.norm = [];
    this.idx = [];
    this.mx = new T.Matrix4();
  }
  in(x, y, z, ry, fn, rz = 0, rx = 0, scale = 1) {
    const prev = this.mx;
    this.mx = new T.Matrix4().multiplyMatrices(prev, transform(x, y, z, scale, scale, scale, ry, rz, rx));
    fn(this);
    this.mx = prev;
  }
  at(radius, y, theta, fn, rz = 0, rx = 0, scale = 1) {
    this.in(...polar(radius, y, theta), theta, fn, rz, rx, scale);
  }
  push(g, c, m) {
    const mat4 = m ? combined.multiplyMatrices(this.mx, m) : this.mx;
    const co2 = pigment(c), start = this.xyz.length / 3, att = g.attributes;
    normal.getNormalMatrix(mat4);
    for (let i = 0; i < att.position.count; i++) {
      vec.fromBufferAttribute(att.position, i).applyMatrix4(mat4);
      this.xyz.push(vec.x, vec.y, vec.z);
      vec.fromBufferAttribute(att.normal, i).applyNormalMatrix(normal);
      this.norm.push(vec.x, vec.y, vec.z);
      this.rgb.push(co2.r, co2.g, co2.b);
    }
    if (g.index) {
      const idx = g.index.array;
      for (let i = 0; i < idx.length; i++) this.idx.push(idx[i] + start);
    } else for (let i = 0; i < att.position.count; i++) this.idx.push(start + i);
  }
  box(c, x, y, z, w, h2, d, ry = 0, rz = 0, rx = 0) {
    this.push(box, c, transform(x, y, z, w, h2, d, ry, rz, rx));
  }
  ball(c, x, y, z, r2, ry = r2, rz = r2, n = 12) {
    const u2 = cached("s" + n, () => new T.SphereGeometry(1, n, Math.max(4, n * 0.67 | 0)));
    this.push(u2, c, transform(x, y, z, r2, ry, rz));
  }
  cyl(c, x, y, z, a3, b3, h2, n = 24, ry = 0, rz = 0, rx = 0) {
    const k = Math.max(a3, b3);
    const u2 = cached("c" + [a3 / k, b3 / k, n].join(","), () => new T.CylinderGeometry(a3 / k, b3 / k, 1, n));
    this.push(u2, c, transform(x, y, z, k, h2, k, ry, rz, rx));
  }
  rod(c, start, end, r2, n = 7) {
    const d = V(...end).sub(V(...start)), len = d.length();
    if (len < 1e-5) return;
    const g = cached("r" + n, () => new T.CylinderGeometry(1, 1, 1, n));
    p.fromArray(start).addScaledVector(d, 0.5);
    scratch.compose(p, quat.setFromUnitVectors(up, d.normalize()), s.set(r2, len, r2));
    this.push(g, c, scratch);
  }
  tor(c, x, y, z, r2, tube2, vertical = false, segments = 96, quality = 7) {
    const tor = cached("t" + [r2, tube2, quality, segments].join(","), () => new T.TorusGeometry(r2, tube2, quality, segments));
    this.push(tor, c, transform(x, y, z, 1, 1, 1, 0, 0, vertical ? 0 : pi / 2));
  }
  ring(c, r2, y, t, n = 144, q3 = 7) {
    this.tor(c, 0, y, 0, r2, t, false, n, q3);
  }
  path(c, coords, r2, n = 28, q3 = 7, close = false) {
    const path4 = new T.CatmullRomCurve3(coords.map((e) => V(...e)), close, "centripetal");
    this.push(new T.TubeGeometry(path4, n, r2, q3, close), c);
  }
  sheet(c, m, n, sample) {
    const pos = [], index = [];
    for (let u2 = 0; u2 <= m; u2++) for (let v4 = 0; v4 <= n; v4++) {
      pos.push(...sample(u2 / m, v4 / n));
      let i = u2 * (n + 1) + v4;
      if (u2 && v4) index.push(i - n - 2, i - 1, i, i - n - 2, i, i - n - 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    this.push(g, c);
  }
  // Cross-section in r,y; each discontinuity has its own normal.
  lathe(c, profile2, n = 144, start = 0, end = tau) {
    const co2 = pigment(c), m = this.mx;
    normal.getNormalMatrix(m);
    for (let i = 1; i < profile2.length; i++) {
      const [r1, y1] = profile2[i - 1], [r2, y2] = profile2[i];
      const length = hypot(r2 - r1, y2 - y1);
      if (length < 1e-5) continue;
      const base = this.xyz.length / 3;
      for (let j = 0; j <= n; j++) {
        const a3 = start + j * (end - start) / n, u2 = S(a3), v4 = C(a3);
        for (let k = 0; k < 2; k++) {
          const r3 = k ? r2 : r1;
          vec.set(u2 * r3, k ? y2 : y1, v4 * r3).applyMatrix4(m);
          this.xyz.push(vec.x, vec.y, vec.z);
          vec.set((y2 - y1) * u2 / length, (r1 - r2) / length, (y2 - y1) * v4 / length).applyNormalMatrix(normal);
          this.norm.push(vec.x, vec.y, vec.z);
          this.rgb.push(co2.r, co2.g, co2.b);
        }
        const h2 = base + j * 2;
        if (j) this.idx.push(h2 - 2, h2, h2 + 1, h2 - 2, h2 + 1, h2 - 1);
      }
    }
  }
  band(c, r2, y, w, h2, n = 144, a3 = 0, b3 = tau) {
    this.lathe(c, [[r2 - w, y - h2 / 2], [r2, y - h2 / 2], [r2, y + h2 / 2], [r2 - w, y + h2 / 2], [r2 - w, y - h2 / 2]], n, a3, b3);
  }
  mesh(material2, name = "") {
    const g = new T.BufferGeometry();
    for (const [key, a3] of [["position", this.xyz], ["normal", this.norm], ["color", this.rgb]]) g.setAttribute(key, new T.Float32BufferAttribute(a3, 3));
    g.setIndex(this.idx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const m = new T.Mesh(g, material2);
    m.name = name;
    this.xyz = this.norm = this.rgb = this.idx = null;
    return m;
  }
};
function citySurface() {
  return new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
}

// ../footfall/studio/residents.mjs
import * as T2 from "three";
var C2 = { navy: 1320524, ink: 1581370, cream: 16773326, white: 16776691, coral: 16736870, orange: 16748847, gold: 16038457, lemon: 16770664, aqua: 5822942, teal: 1411990, indigo: 6313917, berry: 12204156, pink: 16758205, green: 6535563, mint: 12182965, brown: 9526337 };
var mats = Object.fromEntries(Object.entries(C2).map(([k, v4]) => [k, new T2.MeshStandardMaterial({ color: v4, roughness: 0.62, metalness: ["gold"].includes(k) ? 0.28 : 0 })]));
var geo = { ball: new T2.SphereGeometry(1, 18, 12), box: new T2.BoxGeometry(1, 1, 1), cyl: new T2.CylinderGeometry(1, 1, 1, 20), cone: new T2.ConeGeometry(1, 1, 20), oct: new T2.OctahedronGeometry(1, 0) };
geo.oct.setIndex(Array.from({ length: geo.oct.attributes.position.count }, (_, i) => i));
var rings = /* @__PURE__ */ new Map();
function mesh(g, shape2, col, p2, s2, rot2) {
  const o = new T2.Mesh(geo[shape2], mats[col]);
  o.position.set(...p2);
  o.scale.set(...s2);
  if (rot2) o.rotation.set(...rot2);
  g.add(o);
  return o;
}
var b = (g, c, p2, s2, r2) => mesh(g, "ball", c, p2, s2, r2);
var q = (g, c, p2, s2, r2) => mesh(g, "box", c, p2, s2, r2);
var cy = (g, c, p2, s2, r2) => mesh(g, "cyl", c, p2, s2, r2);
var co = (g, c, p2, s2, r2) => mesh(g, "cone", c, p2, s2, r2);
var gem = (g, c, p2, s2, r2) => mesh(g, "oct", c, p2, s2, r2);
function ring(g, c, p2, r2, t = 0.025, rot2 = [0, 0, 0], arc4 = Math.PI * 2) {
  const key = `${r2}:${t}:${arc4}`;
  if (!rings.has(key)) rings.set(key, new T2.TorusGeometry(r2, t, 6, 24, arc4));
  const o = new T2.Mesh(rings.get(key), mats[c]);
  o.position.set(...p2);
  o.rotation.set(...rot2);
  g.add(o);
  return o;
}
function rod(g, c, a3, z, r2 = 0.035) {
  const av = new T2.Vector3(...a3), bv = new T2.Vector3(...z), d = bv.clone().sub(av);
  const o = cy(g, c, av.clone().add(bv).multiplyScalar(0.5).toArray(), [r2, d.length(), r2]);
  o.quaternion.setFromUnitVectors(new T2.Vector3(0, 1, 0), d.normalize());
  return o;
}
var ray = new T2.Raycaster(new T2.Vector3(), new T2.Vector3(0, 0, -1));
function skin(g, x, y, z) {
  ray.ray.origin.set(x + 1e-6, y + 3e-7, z + 0.09);
  for (const m of g.children) m.updateMatrixWorld();
  const front2 = ray.intersectObjects(g.children, false).find((v4) => !v4.object.userData.detail && v4.point.z > z - 0.19);
  return front2?.point.z ?? z;
}
function blush(g, x, y, z, w = 0.045, h2 = 0.025) {
  const d = skin(g, x, y, z), r2 = w * 0.37;
  const a3 = skin(g, x - r2, y, d), e = skin(g, x + r2, y, d);
  const cheek = b(g, "pink", [x, y, d + 2e-3], [w, h2, 0.013], [0, Math.atan2(a3 - e, 2 * r2), 0]);
  cheek.userData.detail = true;
}
function smile(g, y, z, r2 = 0.064, thickness = 0.012, arc4 = Math.PI, col = "ink") {
  const start = arc4 === Math.PI ? Math.PI : 0, n = 24, k = 6;
  const geo2 = new T2.TorusGeometry(r2, thickness, k, n, arc4);
  const p2 = geo2.attributes.position;
  for (let i = 0; i <= n; i++) {
    const a3 = start + arc4 * i / n, x = Math.cos(a3) * r2, cy2 = y + Math.sin(a3) * r2;
    const h2 = skin(g, x, cy2, z) + 2e-3;
    for (let j = 0; j <= k; j++) {
      const index = j * (n + 1) + i;
      p2.setZ(index, p2.getZ(index) + h2 - z);
    }
  }
  geo2.computeVertexNormals();
  const m = new T2.Mesh(geo2, mats[col]);
  m.rotation.z = start;
  m.position.set(0, y, z);
  m.userData.detail = true;
  g.add(m);
}
function eye(g, x, y, z, s2 = 0.05, look3 = 0) {
  const face2 = g.userData.mood, wink = face2 === 1 || face2 === 3 && x > 0;
  const d = skin(g, x, y, z);
  z = wink ? d : d + s2 * 0.21;
  (g.userData.eyes ??= []).push([x, y, z, s2]);
  const index = g.children.length;
  if (wink) {
    const at2 = (i) => {
      const a3 = x + i * s2 * 0.46, b3 = y + s2 * (0.26 - 0.075 * i * i);
      return [a3, b3, skin(g, a3, b3, z) + s2 * 0.048];
    };
    const ends = Array.from({ length: 6 }, (_, i) => at2(i - 2.5));
    for (let k = 1; k < ends.length; k++) rod(g, "ink", ends[k - 1], ends[k], s2 * 0.17);
    blush(g, x, y - s2 * 0.88, z, s2 * 0.67, s2 * 0.33);
  } else {
    look3 += s2 * ([0, 0, -0.29, 0, 0.25, 0.11][face2] || 0);
    b(g, "navy", [x, y, z - s2 * 0.05], [s2 * 1.41, s2 * 1.69, s2 * 0.62]);
    b(g, "white", [x, y, z], [s2 * 1.3, s2 * 1.6, s2 * 0.65]);
    b(g, "ink", [x + look3, y, z + s2 * 0.58], [s2 * 0.8, s2 * 1.09, s2 * 0.44]);
    b(g, "white", [x + look3 - s2 * 0.16, y + s2 * 0.38, z + s2 * 1.001], [s2 * 0.255, s2 * 0.255, s2 * 0.17]);
    b(g, "aqua", [x + look3 + s2 * 0.19, y - s2 * 0.54, z + s2 * 0.961], [s2 * 0.14, s2 * 0.14, s2 * 0.089]);
  }
  for (const m of g.children.slice(index)) m.userData.detail = true;
}
function face(g, y, z, spread = 0.15, s2 = 0.045, mouth = "smile") {
  eye(g, -spread, y, z, s2);
  eye(g, spread, y, z, s2);
  if (mouth === "smile") smile(g, y - 0.13, z + 0.012);
  if (mouth === "light") smile(g, y - 0.111, z + 0.012, 0.055, 0.01, Math.PI, "cream");
  if (mouth === "small") smile(g, y - 0.108, z + 0.012, 0.05, 0.011);
  if (mouth === "o") smile(g, y - 0.12, z + 0.015, 0.032, 0.014, Math.PI * 2);
  if (mouth === "beak") co(g, "gold", [0, y - 0.12, z + 0.06], [0.07, 0.16, 0.055], [Math.PI / 2, 0, 0]);
  for (const sign2 of [-1, 1]) blush(g, sign2 * (spread + 0.075), y - 0.09, z);
}
function feet(g, y = 0.1, x = 0.19, col = "navy", stocking = null) {
  for (const j of [-1, 1]) {
    const a3 = j * x, l = 0.08 + j * 0.025;
    b(g, col, [a3, y, l], [0.13, 0.1, 0.21]);
    b(g, "cream", [a3, y - 0.061, l], [0.127, 0.047, 0.21]);
    b(g, "navy", [a3, y - 0.083, l], [0.121, 0.034, 0.203]);
    for (let k = 0; k < 2; k++) q(g, "cream", [a3, y + 0.087 - k * 9e-3, l + 0.071 + k * 0.044], [0.106, 0.012, 0.022]);
    if (stocking) {
      const root = stocking === "stem";
      rod(g, root ? "teal" : stocking, [a3, y + 0.024, l - 0.06], root ? [0, 0.226, 0] : [a3 * 0.74, 0.354, 0], root ? 0.038 : 0.059);
    }
  }
}
function buttons(g, y, z, n = 3, c = "gold") {
  for (let i = 0; i < n; i++) b(g, c, [0, y - i * 0.12, skin(g, 0, y - i * 0.12, z) + 4e-3], [0.025, 0.025, 0.018]);
}
function scarf(g, y, r2 = 0.28, col = "coral") {
  ring(g, col, [0, y, 0], r2, 0.055, [Math.PI / 2, 0, 0]);
  q(g, col, [0.19, y - 0.16, 0.25], [0.12, 0.3, 0.035], [0, 0, -0.18]);
  q(g, "cream", [0.21, y - 0.28, 0.269], [0.105, 0.025, 0.012], [0, 0, -0.18]);
}
function sailor(g, y, w = 0.27) {
  cy(g, "white", [0, y, 0], [w, 0.1, w * 0.8]);
  q(g, "navy", [0, y - 0.04, 0.19], [w * 1.7, 0.04, 0.05]);
  q(g, "gold", [0, y + 0.01, 0.212], [0.07, 0.06, 0.026]);
}
function bell(g, p2, s2 = 0.25, col = "gold") {
  const [x, y, z] = p2;
  const rim2 = y - s2 * 0.6;
  rod(g, col, [x, y + s2 * 0.39, z], [x, y + s2 * 1.08, z], s2 * 0.152);
  co(g, col, [x, y, z], [s2, s2 * 1.25, s2]);
  ring(g, "cream", [x, rim2, z], s2 * 0.972, s2 * 0.122, [Math.PI / 2, 0, 0]);
  b(g, "navy", [x, rim2 - s2 * 0.055, z], [s2 * 0.23, s2 * 0.23, s2 * 0.23]);
}
function braces(g, hip, tray, c = "brown") {
  for (const side of [-1, 1]) {
    const a3 = new T2.Vector3(hip[0] * side, hip[1], hip[2]), z = new T2.Vector3(tray[0] * side, tray[1], tray[2]);
    const direction2 = z.clone().sub(a3);
    const band = q(g, c, a3.clone().lerp(z, 0.5).toArray(), [0.043, direction2.length(), 0.018]);
    band.quaternion.setFromUnitVectors(new T2.Vector3(0, 1, 0), direction2.normalize());
  }
}
function drum(g, p2, s2 = 0.25) {
  const [x, y, z] = p2;
  cy(g, "coral", [x, y, z], [s2, s2 * 0.85, s2]);
  cy(g, "cream", [x, y + s2 * 0.44, z], [s2 * 1.03, 0.025, s2 * 1.03]);
  ring(g, "gold", [x, y - s2 * 0.4, z], s2, 0.02, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const a3 = i * Math.PI / 3;
    rod(g, "gold", [x + Math.sin(a3) * s2, y - s2 * 0.34, z + Math.cos(a3) * s2], [x + Math.sin(a3 + 0.3) * s2, y + s2 * 0.34, z + Math.cos(a3 + 0.3) * s2], 0.012);
  }
}
function accordion(g, p2, w = 0.6) {
  const [x, y, z] = p2;
  q(g, "navy", [x, y, z], [w * 0.67, 0.28, 0.22]);
  for (let i = 0; i < 7; i++) q(g, i % 2 ? "gold" : "berry", [x - w * 0.27 + i * w * 0.09, y, z + 0.025], [0.025, 0.26, 0.27]);
  q(g, "cream", [x - w * 0.45, y, z + 0.03], [w * 0.24, 0.34, 0.3]);
  q(g, "teal", [x + w * 0.45, y, z + 0.03], [w * 0.24, 0.34, 0.3]);
  for (let i = 0; i < 4; i++) {
    q(g, "navy", [x - w * 0.46, y - 0.1 + i * 0.065, z + 0.19], [w * 0.2, 0.012, 0.02]);
    b(g, "gold", [x + w * 0.45, y - 0.08 + i * 0.06, z + 0.185], [0.016, 0.016, 0.012]);
  }
}
function flute(g, a3, z) {
  rod(g, "gold", a3, z, 0.032);
  for (let i = 1; i < 6; i++) {
    const t = i / 7;
    b(g, "ink", [a3[0] * (1 - t) + z[0] * t, a3[1] * (1 - t) + z[1] * t, a3[2] * (1 - t) + z[2] * t + 0.03], [0.014, 0.014, 0.012]);
  }
}
function finish(g) {
  g.updateMatrixWorld(true);
  const bx = new T2.Box3().setFromObject(g), size2 = bx.getSize(new T2.Vector3()), mid = bx.getCenter(new T2.Vector3()), s2 = 1.6 / size2.y;
  g.scale.setScalar(s2);
  g.position.set(-mid.x * s2, -bx.min.y * s2, -mid.z * s2);
  g.updateMatrixWorld(true);
  return g;
}
function make(fn) {
  const g = new T2.Group();
  g.userData.mood = fn.mood || 0;
  fn(g);
  return finish(g);
}
var residents = [
  { id: "r_01", name: "\u6F6E\u7B1B\u3046\u3055\u304E", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 2;
    feet(g);
    q(g, "indigo", [0, 0.51, 0], [0.47, 0.63, 0.33]);
    q(g, "cream", [0, 0.65, 0.18], [0.24, 0.26, 0.035]);
    buttons(g, 0.53, 0.172, 3);
    b(g, "cream", [0, 1.02, 0], [0.33, 0.3, 0.26]);
    b(g, "cream", [-0.17, 1.43, -0.02], [0.09, 0.33, 0.08], [0, 0, -0.14]);
    b(g, "pink", [-0.17, 1.45, 0.052], [0.038, 0.23, 0.018], [0, 0, -0.14]);
    b(g, "cream", [0.19, 1.34, -0.02], [0.11, 0.25, 0.08], [0, 0, -0.39]);
    b(g, "pink", [0.2, 1.36, 0.052], [0.044, 0.17, 0.018], [0, 0, -0.39]);
    face(g, 1.05, 0.25, 0.13, 0.042, "small");
    b(g, "coral", [0, 0.97, 0.264], [0.037, 0.025, 0.02]);
    rod(g, "indigo", [-0.22, 0.72, 0], [-0.43, 0.87, 0.08], 0.075);
    rod(g, "indigo", [0.22, 0.72, 0], [0.4, 1.02, 0.08], 0.075);
    b(g, "cream", [-0.44, 0.88, 0.09], [0.075, 0.065, 0.065]);
    b(g, "cream", [0.4, 1.03, 0.09], [0.065, 0.065, 0.065]);
    rod(g, "navy", [0.39, 1.02, 0.09], [0.59, 1.47, 0.1], 0.014);
    b(g, "gold", [0.59, 1.47, 0.1], [0.026, 0.026, 0.026]);
    q(g, "coral", [0, 0.81, 0.22], [0.2, 0.06, 0.05]);
    co(g, "coral", [-0.09, 0.81, 0.22], [0.08, 0.13, 0.04], [0, 0, Math.PI / 2]);
    co(g, "coral", [0.09, 0.81, 0.22], [0.08, 0.13, 0.04], [0, 0, -Math.PI / 2]);
  }) },
  { id: "r_02", name: "\u5E06\u4FBF\u30DA\u30EA\u30B3", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 4;
    feet(g, 0.08, 0.17, "orange");
    b(g, "white", [0, 0.54, 0], [0.33, 0.43, 0.27]);
    b(g, "teal", [-0.28, 0.61, -0.01], [0.12, 0.3, 0.19], [0, 0, -0.2]);
    b(g, "teal", [0.28, 0.61, -0.01], [0.12, 0.3, 0.19], [0, 0, 0.2]);
    b(g, "white", [0, 1.06, 0.01], [0.26, 0.3, 0.23]);
    b(g, "gold", [0, 0.92, 0.33], [0.18, 0.12, 0.36]);
    q(g, "orange", [0, 0.99, 0.36], [0.37, 0.045, 0.61]);
    eye(g, -0.13, 1.12, 0.2, 0.043);
    eye(g, 0.13, 1.12, 0.2, 0.043);
    sailor(g, 1.34, 0.25);
    rod(g, "brown", [-0.24, 0.88, 0.23], [0.23, 0.38, 0.25], 0.028);
    q(g, "coral", [0.27, 0.45, 0.26], [0.28, 0.24, 0.15], [0, 0, -0.15]);
    q(g, "cream", [0.27, 0.49, 0.345], [0.16, 0.1, 0.02], [0, 0, -0.15]);
    q(g, "navy", [0.27, 0.49, 0.355], [0.08, 0.012, 8e-3], [0, 0, -0.15]);
  }) },
  { id: "r_03", name: "\u86C7\u8179\u306D\u3053", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.09, 0.19, "berry", "orange");
    q(g, "orange", [0, 0.48, 0], [0.47, 0.56, 0.3]);
    b(g, "orange", [0, 0.98, 0], [0.32, 0.28, 0.24]);
    co(g, "orange", [-0.22, 1.23, 0], [0.14, 0.31, 0.12], [0, 0, 0.2]);
    co(g, "orange", [0.22, 1.23, 0], [0.14, 0.31, 0.12], [0, 0, -0.2]);
    co(g, "pink", [-0.22, 1.23, 0.08], [0.075, 0.19, 0.035], [0, 0, 0.2]);
    co(g, "pink", [0.22, 1.23, 0.08], [0.075, 0.19, 0.035], [0, 0, -0.2]);
    face(g, 1.02, 0.235, 0.13, 0.044);
    b(g, "cream", [-0.07, 0.91, 0.24], [0.08, 0.055, 0.032]);
    b(g, "cream", [0.07, 0.91, 0.24], [0.08, 0.055, 0.032]);
    gem(g, "berry", [0, 0.947, 0.264], [0.035, 0.025, 0.034]);
    for (const x of [-1, 1]) {
      rod(g, "navy", [x * 0.106, 0.922, 0.24], [x * 0.35, 0.98, 0.25], 9e-3);
      rod(g, "navy", [x * 0.105, 0.9, 0.24], [x * 0.35, 0.88, 0.25], 9e-3);
    }
    for (const j of [-1, 1]) rod(g, "orange", [j * 0.215, 0.615, 0.055], [j * 0.4, 0.55, 0.244], 0.065);
    accordion(g, [0, 0.54, 0.29], 0.64);
    b(g, "orange", [-0.4, 0.55, 0.23], [0.08, 0.11, 0.08]);
    b(g, "orange", [0.4, 0.55, 0.23], [0.08, 0.11, 0.08]);
    rod(g, "orange", [0.17, 0.282, -0.1], [0.33, 0.18, -0.16], 0.057);
    b(g, "cream", [0.33, 0.4, -0.38], [0.057, 0.064, 0.057]);
    ring(g, "orange", [0.33, 0.4, -0.16], 0.22, 0.055, [0, Math.PI / 2, 0], Math.PI * 1.5);
    q(g, "teal", [0, 1.27, 0], [0.36, 0.06, 0.26]);
    co(g, "teal", [0.06, 1.37, 0], [0.19, 0.23, 0.18], [0, 0, -0.25]);
  }) },
  { id: "r_04", name: "\u84C4\u97F3\u3084\u3069\u304B\u308A", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 2;
    for (const x of [-1, 1]) for (let i = 0; i < 3; i++) {
      rod(g, "coral", [x * 0.23, 0.3, -0.13 + i * 0.15], [x * (0.49 + i * 0.025), 0.1, -0.13 + i * 0.15], 0.044);
      b(g, "orange", [x * (0.49 + i * 0.025), 0.06, -0.13 + i * 0.15], [0.09, 0.055, 0.07]);
    }
    b(g, "coral", [0, 0.35, 0.18], [0.35, 0.22, 0.27]);
    b(g, "teal", [0, 0.68, -0.1], [0.4, 0.46, 0.35]);
    ring(g, "gold", [0, 0.72, 0.23], 0.27, 0.055);
    ring(g, "cream", [0, 0.72, 0.25], 0.15, 0.038);
    b(g, "gold", [0, 0.72, 0.26], [0.05, 0.05, 0.025]);
    for (const x of [-1, 1]) {
      rod(g, "coral", [x * 0.15, 0.49, 0.29], [x * 0.2, 0.799, 0.34], 0.035);
      b(g, "coral", [x * 0.2, 0.79, 0.322], [0.081, 0.089, 0.049]);
      eye(g, x * 0.2, 0.79, 0.36, 0.06);
      rod(g, "coral", [x * 0.3, 0.37, 0.27], [x * 0.47, 0.51, 0.36], 0.05);
      b(g, "orange", [x * 0.5, 0.56, 0.36], [0.13, 0.12, 0.075]);
      co(g, "cream", [x * 0.5, 0.69, 0.36], [0.07, 0.19, 0.06], [0, 0, x * 0.35]);
    }
    ring(g, "navy", [0, 0.36, 0.44], 0.065, 0.014, [0, 0, Math.PI], Math.PI);
    rod(g, "gold", [0.09, 0.98, -0.1], [0.28, 1.17, -0.1], 0.07);
    co(g, "gold", [0.3, 1.25, -0.1], [0.23, 0.32, 0.23], [0, 0, Math.PI - 0.48]);
    ring(g, "cream", [0.37, 1.39, -0.1], 0.23, 0.025).rotation.set(Math.PI / 2, 0, -0.48, "ZYX");
  }) },
  { id: "r_05", name: "\u30E9\u30C3\u30D1\u3044\u304B", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 1;
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.12;
      rod(g, "aqua", [x * 0.79, 0.527, 0], [x * 1.55, 0.12, 0.08], 0.046);
      b(g, "teal", [x * 1.55, 0.09, 0.1], [0.07, 0.06, 0.1]);
    }
    b(g, "aqua", [0, 0.74, 0], [0.29, 0.39, 0.25]);
    co(g, "coral", [0, 1.2, -0.03], [0.33, 0.55, 0.12]);
    co(g, "aqua", [-0.32, 0.88, 0], [0.19, 0.4, 0.07], [0, 0, 0.8]);
    co(g, "aqua", [0.32, 0.88, 0], [0.19, 0.4, 0.07], [0, 0, -0.8]);
    face(g, 0.87, 0.235, 0.12, 0.047, "o");
    rod(g, "aqua", [-0.23, 0.65, 0.1], [-0.37, 0.62, 0.35], 0.055);
    rod(g, "aqua", [0.23, 0.65, 0.1], [0.26, 0.6, 0.36], 0.055);
    rod(g, "gold", [-0.32, 0.65, 0.38], [0.4, 0.65, 0.38], 0.045);
    co(g, "gold", [0.48, 0.65, 0.38], [0.15, 0.3, 0.15], [0, 0, Math.PI / 2]);
    ring(g, "cream", [0.63, 0.65, 0.38], 0.15, 0.018, [0, Math.PI / 2, 0]);
    for (let i = 0; i < 3; i++) {
      rod(g, "gold", [-0.12 + i * 0.1, 0.66, 0.38], [-0.12 + i * 0.1, 0.76, 0.38], 0.018);
      b(g, "cream", [-0.12 + i * 0.1, 0.77, 0.38], [0.035, 0.018, 0.035]);
    }
  }) },
  { id: "r_06", name: "\u9234\u91DD\u30CF\u30EA\u30E2", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.09, 0.19, "navy");
    b(g, "berry", [0, 0.57, -0.07], [0.43, 0.51, 0.32]);
    for (let i = 0; i < 9; i++) {
      const a3 = i / 8 * Math.PI;
      co(g, i % 2 ? "gold" : "coral", [Math.cos(a3) * 0.39, 0.65 + Math.sin(a3) * 0.38, -0.08], [0.1, 0.32, 0.1], [0, 0, a3 - Math.PI / 2]);
    }
    b(g, "cream", [0, 0.64, 0.18], [0.3, 0.33, 0.21]);
    face(g, 0.74, 0.37, 0.12, 0.045);
    b(g, "navy", [0, 0.63, 0.41], [0.055, 0.042, 0.035]);
    rod(g, "berry", [-0.27, 0.5, 0.13], [-0.43, 0.69, 0.22], 0.075);
    rod(g, "berry", [0.27, 0.5, 0.13], [0.44, 0.7, 0.22], 0.075);
    rod(g, "gold", [-0.47, 0.82, 0.23], [0.48, 0.82, 0.23], 0.024);
    for (let i = 0; i < 4; i++) {
      rod(g, "navy", [-0.3 + i * 0.2, 0.82, 0.23], [-0.3 + i * 0.2, 0.68 - i % 2 * 0.04, 0.23], 0.011);
      bell(g, [-0.3 + i * 0.2, 0.61 - i % 2 * 0.04, 0.23], 0.075);
    }
    q(g, "teal", [0, 0.37, 0.304], [0.17, 0.11, 0.045], [0.56, 0, 0]);
  }) },
  { id: "r_07", name: "\u6CE2\u96F2\u304F\u3058\u3089", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 3;
    feet(g, 0.08, 0.2, "navy", "indigo");
    b(g, "indigo", [0, 0.55, 0], [0.59, 0.39, 0.33]);
    b(g, "cream", [0, 0.43, 0.25], [0.44, 0.21, 0.12]);
    b(g, "indigo", [-0.49, 0.43, 0], [0.24, 0.09, 0.15], [0, 0, 0.3]);
    b(g, "indigo", [0.49, 0.43, 0], [0.24, 0.09, 0.15], [0, 0, -0.3]);
    face(g, 0.65, 0.3, 0.22, 0.05);
    rod(g, "indigo", [0, 0.61, -0.25], [0, 0.83, -0.6], 0.1);
    b(g, "aqua", [-0.15, 0.87, -0.63], [0.23, 0.07, 0.12], [0, 0, -0.35]);
    b(g, "aqua", [0.15, 0.87, -0.63], [0.23, 0.07, 0.12], [0, 0, 0.35]);
    sailor(g, 0.95, 0.28);
    for (let i = -1; i <= 1; i++) {
      rod(g, "aqua", [0, 0.966, 0], [i * 0.11, i ? 1.16 : 1.24, 0], 0.035);
      b(g, "aqua", [i * 0.129, i ? 1.19 : 1.29, 0], [0.06, 0.13, 0.06], [0, 0, -i * 0.44]);
    }
    ;
    q(g, "coral", [0.37, 0.67, 0.25], [0.12, 0.14, 0.035], [0, 0, -0.2]);
    q(g, "gold", [0.37, 0.67, 0.267], [0.07, 0.05, 0.01]);
  }) },
  { id: "r_08", name: "\u592A\u9F13\u307D\u3093\u305F", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 4;
    feet(g, 0.09, 0.22, "brown", "brown");
    b(g, "brown", [0, 0.59, 0], [0.36, 0.44, 0.28]);
    b(g, "cream", [0, 0.54, 0.22], [0.28, 0.3, 0.12]);
    b(g, "brown", [0, 1.03, 0], [0.33, 0.29, 0.26]);
    b(g, "brown", [-0.25, 1.25, 0], [0.11, 0.12, 0.075]);
    b(g, "brown", [0.25, 1.25, 0], [0.11, 0.12, 0.075]);
    b(g, "cream", [-0.25, 1.25, 0.05], [0.06, 0.07, 0.025]);
    b(g, "cream", [0.25, 1.25, 0.05], [0.06, 0.07, 0.025]);
    b(g, "navy", [-0.14, 1.04, 0.23], [0.12, 0.095, 0.04], [0, 0, -0.15]);
    b(g, "navy", [0.14, 1.04, 0.23], [0.12, 0.095, 0.04], [0, 0, 0.15]);
    face(g, 1.06, 0.27, 0.13, 0.035);
    b(g, "navy", [0, 0.98, 0.27], [0.055, 0.035, 0.034]);
    braces(g, [0.18, 0.758, 0.138], [0.201, 0.603, 0.31], "coral");
    drum(g, [0, 0.55, 0.42], 0.28);
    rod(g, "brown", [-0.29, 0.78, 0.06], [-0.42, 0.89, 0.31], 0.07);
    rod(g, "brown", [0.29, 0.78, 0.06], [0.42, 0.89, 0.31], 0.07);
    rod(g, "cream", [-0.43, 0.89, 0.31], [-0.17, 0.67, 0.44], 0.025);
    rod(g, "cream", [0.43, 0.89, 0.31], [0.2, 0.69, 0.44], 0.025);
    q(g, "coral", [0, 1.21, 0.21], [0.56, 0.055, 0.035]);
    q(g, "coral", [-0.3, 1.17, 0.1], [0.12, 0.24, 0.04], [0, 0, -0.45]);
  }) },
  { id: "r_09", name: "\u5915\u51EA\u304D\u3064\u306D", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.09, 0.17);
    co(g, "teal", [0, 0.54, 0], [0.3, 0.77, 0.24]);
    b(g, "orange", [0, 1.04, 0], [0.28, 0.27, 0.23]);
    co(g, "orange", [-0.18, 1.29, 0], [0.12, 0.38, 0.09], [0, 0, 0.15]);
    co(g, "orange", [0.18, 1.29, 0], [0.12, 0.38, 0.09], [0, 0, -0.15]);
    co(g, "cream", [-0.18, 1.31, 0.065], [0.06, 0.23, 0.025], [0, 0, 0.15]);
    co(g, "cream", [0.18, 1.31, 0.065], [0.06, 0.23, 0.025], [0, 0, -0.15]);
    b(g, "cream", [-0.1, 0.97, 0.2], [0.15, 0.09, 0.07], [0, 0, -0.3]);
    b(g, "cream", [0.1, 0.97, 0.2], [0.15, 0.09, 0.07], [0, 0, 0.3]);
    eye(g, -0.12, 1.09, 0.21, 0.036);
    eye(g, 0.12, 1.09, 0.21, 0.036);
    gem(g, "navy", [0, 0.99, 0.262], [0.045, 0.03, 0.042]);
    scarf(g, 0.84, 0.24, "berry");
    b(g, "orange", [0.34, 0.43, -0.12], [0.2, 0.37, 0.18], [0, 0, -0.7]);
    b(g, "cream", [0.53, 0.65, -0.12], [0.13, 0.18, 0.15], [0, 0, -0.7]);
    rod(g, "orange", [-0.24, 0.73, 0], [-0.33, 0.821, 0.333], 0.055);
    rod(g, "orange", [0.24, 0.73, 0], [0.28, 0.821, 0.333], 0.055);
    flute(g, [-0.4, 0.83, 0.34], [0.43, 0.83, 0.34]);
  }) },
  { id: "r_10", name: "\u84EE\u62CD\u304B\u3048\u308B", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 2;
    b(g, "green", [-0.3, 0.14, 0.05], [0.22, 0.13, 0.27]);
    b(g, "green", [0.3, 0.14, 0.05], [0.22, 0.13, 0.27]);
    b(g, "green", [0, 0.55, 0], [0.36, 0.42, 0.27]);
    b(g, "lemon", [0, 0.51, 0.22], [0.25, 0.28, 0.09]);
    b(g, "green", [0, 0.94, 0], [0.4, 0.25, 0.25]);
    b(g, "green", [-0.25, 1.12, 0.04], [0.16, 0.17, 0.15]);
    b(g, "green", [0.25, 1.12, 0.04], [0.16, 0.17, 0.15]);
    eye(g, -0.25, 1.14, 0.17, 0.075);
    eye(g, 0.25, 1.14, 0.17, 0.075);
    smile(g, 0.91, 0.245, 0.146, 0.016);
    blush(g, -0.29, 0.94, 0.23, 0.058, 0.03);
    blush(g, 0.29, 0.94, 0.23, 0.058, 0.03);
    cy(g, "teal", [0, 1.25, -0.02], [0.29, 0.035, 0.25]);
    co(g, "pink", [0.05, 1.35, -0.02], [0.1, 0.19, 0.1]);
    rod(g, "green", [-0.29, 0.68, 0.08], [-0.458, 0.55, 0.305], 0.06);
    rod(g, "green", [0.29, 0.68, 0.08], [0.458, 0.55, 0.305], 0.06);
    cy(g, "gold", [-0.47, 0.55, 0.31], [0.18, 0.035, 0.18], [Math.PI / 2, 0, 0.3]);
    cy(g, "gold", [0.47, 0.55, 0.31], [0.18, 0.035, 0.18], [Math.PI / 2, 0, -0.3]);
    b(g, "navy", [-0.47, 0.55, 0.35], [0.045, 0.045, 0.035]);
    b(g, "navy", [0.47, 0.55, 0.35], [0.045, 0.045, 0.035]);
  }) },
  { id: "r_11", name: "\u73CA\u745A\u30A6\u30D1", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 3;
    feet(g, 0.09, 0.18, "coral", "pink");
    b(g, "pink", [0, 0.57, 0], [0.29, 0.42, 0.24]);
    b(g, "cream", [0, 0.52, 0.2], [0.19, 0.26, 0.06]);
    b(g, "pink", [0, 1.02, 0], [0.38, 0.25, 0.25]);
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const y = 0.89 + i * 0.14;
      rod(g, "coral", [side * 0.31, y, 0.02], [side * (0.52 + 0.04 * (i % 2)), y + (i - 1) * 0.1, 0.01], 0.047);
      b(g, "berry", [side * (0.52 + 0.04 * (i % 2)), y + (i - 1) * 0.1, 0.01], [0.065, 0.07, 0.05]);
    }
    face(g, 1.06, 0.24, 0.16, 0.044);
    rod(g, "pink", [-0.24, 0.7, 0.03], [-0.38, 0.63, 0.24], 0.055);
    rod(g, "pink", [0.24, 0.7, 0.03], [0.38, 0.63, 0.24], 0.055);
    rod(g, "navy", [-0.38, 0.64, 0.25], [-0.46, 0.95, 0.3], 0.023);
    rod(g, "navy", [0.38, 0.64, 0.25], [0.48, 0.96, 0.3], 0.023);
    b(g, "lemon", [-0.46, 0.95, 0.3], [0.08, 0.08, 0.08]);
    b(g, "aqua", [0.48, 0.96, 0.3], [0.08, 0.08, 0.08]);
    braces(g, [0.147, 0.599, 0.145], [0.197, 0.378, 0.233], "berry");
    q(g, "teal", [0, 0.35, 0.3], [0.49, 0.13, 0.21]);
    for (let i = 0; i < 5; i++) q(g, ["coral", "orange", "gold", "aqua", "indigo"][i], [-0.2 + i * 0.1, 0.43, 0.3], [0.083, 0.025, 0.22]);
    b(g, "pink", [0, 0.3, -0.28], [0.12, 0.16, 0.28], [0.8, 0, 0]);
  }) },
  { id: "r_12", name: "\u661F\u898B\u3075\u304F\u308D\u3046", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 1;
    feet(g, 0.07, 0.16, "gold", "indigo");
    b(g, "indigo", [0, 0.65, 0], [0.37, 0.52, 0.29]);
    b(g, "cream", [0, 0.57, 0.22], [0.25, 0.34, 0.1]);
    b(g, "indigo", [0, 1.04, 0], [0.36, 0.3, 0.26]);
    co(g, "indigo", [-0.27, 1.26, 0], [0.12, 0.27, 0.1], [0, 0, 0.28]);
    co(g, "indigo", [0.27, 1.26, 0], [0.12, 0.27, 0.1], [0, 0, -0.28]);
    b(g, "cream", [-0.15, 1.05, 0.22], [0.17, 0.19, 0.06]);
    b(g, "cream", [0.15, 1.05, 0.22], [0.17, 0.19, 0.06]);
    eye(g, -0.15, 1.07, 0.28, 0.065);
    eye(g, 0.15, 1.07, 0.28, 0.065);
    co(g, "gold", [0, 0.98, 0.3], [0.065, 0.14, 0.05], [Math.PI / 2, 0, 0]);
    ring(g, "gold", [0.15, 1.07, 0.337], 0.102, 0.018);
    rod(g, "gold", [0.243, 1.039, 0.337], [0.33, 0.68, 0.29], 0.012);
    b(g, "teal", [-0.31, 0.64, 0], [0.13, 0.3, 0.2], [0, 0, -0.2]);
    b(g, "teal", [0.31, 0.64, 0], [0.13, 0.3, 0.2], [0, 0, 0.2]);
    rod(g, "teal", [0.34, 0.64, 0.09], [0.37, 0.678, 0.29], 0.055);
    cy(g, "gold", [0.37, 0.68, 0.31], [0.09, 0.35, 0.09], [0, 0, -0.65]);
    ring(g, "navy", [0.47, 0.82, 0.31], 0.09, 0.02, [0, 0, -0.65]);
    for (let i = 0; i < 3; i++) gem(g, "gold", [(i - 1) * 0.12, 0.61 - i * 0.09, [0.307, 0.321, 0.296][i]], [0.027, 0.041, 0.019]);
  }) },
  { id: "r_13", name: "\u5F26\u82B1\u3072\u307E\u308F\u308A", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 2;
    feet(g, 0.07, 0.15, "teal", "stem");
    rod(g, "teal", [0, 0.17, 0], [0, 1.02, 0], 0.065);
    b(g, "green", [-0.17, 0.42, 0], [0.23, 0.08, 0.09], [0, 0, -0.5]);
    b(g, "green", [0.17, 0.63, 0], [0.23, 0.08, 0.09], [0, 0, 0.5]);
    for (let i = 0; i < 11; i++) {
      const a3 = i * Math.PI * 2 / 11;
      b(g, i % 2 ? "gold" : "lemon", [Math.sin(a3) * 0.34, 1.1 + Math.cos(a3) * 0.34, 0], [0.095, 0.2, 0.055], [0, 0, -a3]);
    }
    b(g, "brown", [0, 1.1, 0.025], [0.27, 0.27, 0.12]);
    face(g, 1.15, 0.145, 0.11, 0.034);
    b(g, "green", [-0.28, 0.78, 0.07], [0.13, 0.055, 0.07], [0, 0, -0.6]);
    b(g, "green", [0.28, 0.76, 0.07], [0.13, 0.055, 0.07], [0, 0, 0.6]);
    rod(g, "green", [-0.24, 0.758, 0.067], [-0.26, 0.79, 0.286], 0.036);
    rod(g, "green", [0.24, 0.758, 0.067], [0.03, 0.818, 0.23], 0.048);
    b(g, "orange", [0, 0.54, 0.24], [0.14, 0.2, 0.07]);
    b(g, "orange", [0, 0.7, 0.24], [0.11, 0.12, 0.07]);
    q(g, "brown", [0, 0.83, 0.25], [0.045, 0.29, 0.05]);
    q(g, "cream", [0, 0.65, 0.306], [0.055, 0.025, 0.036]);
    for (let i = 0; i < 3; i++) rod(g, "cream", [-0.012 + i * 0.012, 0.42, 0.315], [-0.012 + i * 0.012, 0.96, 0.285], 3e-3);
    rod(g, "brown", [-0.3, 0.8, 0.29], [0.32, 0.57, 0.31], 0.012);
    rod(g, "cream", [-0.3, 0.81, 0.3], [0.32, 0.58, 0.32], 4e-3);
  }) },
  { id: "r_14", name: "\u7802\u97F3\u30B5\u30DC", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 4;
    feet(g, 0.07, 0.16, "brown");
    cy(g, "orange", [0, 0.26, 0], [0.27, 0.32, 0.24]);
    ring(g, "cream", [0, 0.42, 0], 0.28, 0.035, [Math.PI / 2, 0, 0]);
    b(g, "green", [0, 0.79, 0], [0.25, 0.49, 0.21]);
    rod(g, "green", [-0.18, 0.65, 0], [-0.4, 0.65, 0], 0.1);
    rod(g, "green", [-0.4, 0.65, 0], [-0.4, 0.94, 0], 0.1);
    rod(g, "green", [0.18, 0.79, 0], [0.4, 0.79, 0], 0.1);
    rod(g, "green", [0.4, 0.79, 0], [0.4, 1.09, 0], 0.1);
    face(g, 0.94, 0.205, 0.095, 0.038);
    for (let i = 0; i < 3; i++) {
      rod(g, "cream", [-0.2, 0.62 + i * 0.18, 0.05], [-0.28, 0.66 + i * 0.18, 0.06], 0.01);
      rod(g, "cream", [0.2, 0.62 + i * 0.18, 0.05], [0.28, 0.66 + i * 0.18, 0.06], 0.01);
    }
    q(g, "berry", [0, 0.58, 0.2], [0.46, 0.21, 0.045]);
    q(g, "lemon", [0, 0.59, 0.221], [0.46, 0.045, 0.01]);
    b(g, "coral", [-0.4, 1.06, 0], [0.11, 0.14, 0.11]);
    b(g, "gold", [0.4, 1.21, 0], [0.11, 0.14, 0.11]);
    for (let i = 0; i < 5; i++) {
      const a3 = i * Math.PI * 2 / 5;
      b(g, "pink", [Math.cos(a3) * 0.09, 1.29 + Math.sin(a3) * 0.08, 0], [0.07, 0.07, 0.04]);
    }
    b(g, "gold", [0, 1.29, 0.04], [0.045, 0.045, 0.03]);
  }) },
  { id: "r_15", name: "\u9418\u5098\u304D\u306E\u3053", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.08, 0.14, "berry", "cream");
    cy(g, "cream", [0, 0.55, 0], [0.19, 0.73, 0.17]);
    b(g, "cream", [0, 0.84, 0], [0.25, 0.22, 0.2]);
    b(g, "coral", [0, 1.09, 0], [0.53, 0.29, 0.37]);
    cy(g, "cream", [0, 0.98, 0], [0.5, 0.05, 0.35]);
    for (const p2 of [[-0.29, 1.22, 0.22], [0.05, 1.34, 0.1], [0.31, 1.2, 0.22], [-0.12, 1.14, 0.34]]) b(g, "cream", p2, [0.074, 0.032, 0.048]);
    face(g, 0.83, 0.2, 0.1, 0.038, "small");
    rod(g, "cream", [-0.17, 0.6, 0], [-0.39, 0.55, 0.15], 0.045);
    rod(g, "cream", [0.17, 0.6, 0], [0.39, 0.68, 0.15], 0.045);
    bell(g, [-0.39, 0.44, 0.15], 0.13);
    bell(g, [0.39, 0.55, 0.15], 0.13);
    q(g, "teal", [0, 0.48, 0.18], [0.32, 0.09, 0.035]);
    q(g, "gold", [0, 0.48, 0.205], [0.05, 0.06, 0.018]);
  }) },
  { id: "r_16", name: "\u6839\u97F3\u3060\u3044\u3053\u3093", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 3;
    b(g, "cream", [0, 0.58, 0], [0.3, 0.47, 0.24]);
    co(g, "cream", [0, 0.19, 0], [0.17, 0.37, 0.15], [0, 0, Math.PI]);
    rod(g, "cream", [-0.17, 0.31, 0], [-0.27, 0.09, 0.05], 0.05);
    rod(g, "cream", [0.17, 0.31, 0], [0.27, 0.09, 0.05], 0.05);
    b(g, "teal", [-0.28, 0.06, 0.09], [0.12, 0.06, 0.15]);
    b(g, "teal", [0.28, 0.06, 0.09], [0.12, 0.06, 0.15]);
    for (let i = 0; i < 5; i++) b(g, i % 2 ? "green" : "teal", [(i - 2) * 0.095, 1.13 + (0.13 - Math.abs(i - 2) * 0.045), 0], [0.065, 0.3, 0.065], [0, 0, (2 - i) * 0.27]);
    face(g, 0.78, 0.225, 0.12, 0.039);
    for (const y of [0.4, 0.48, 0.56]) rod(g, "gold", [-0.18, y, skin(g, -0.18, y, 0.2)], [-0.11, y - 0.015, skin(g, -0.11, y - 0.015, 0.23)], 9e-3);
    rod(g, "cream", [-0.24, 0.66, 0.02], [-0.4, 0.57, 0.22], 0.045);
    rod(g, "cream", [0.24, 0.66, 0.02], [0.393, 0.706, 0.277], 0.045);
    q(g, "navy", [0.33, 0.48, 0.28], [0.13, 0.54, 0.09], [0, 0, -0.28]);
    for (let i = 0; i < 5; i++) q(g, i % 2 ? "white" : "gold", [0.28 + i * 0.025, 0.3 + i * 0.085, 0.331], [0.14, 0.025, 0.031], [0, 0, -0.28]);
    rod(g, "brown", [0.3, 0.28, 0.33], [0.57, 1.15, 0.23], 0.025);
    b(g, "brown", [0.56, 1.16, 0.23], [0.055, 0.09, 0.04]);
  }) },
  { id: "r_17", name: "\u96F2\u9234\u305D\u3089\u3053", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 4;
    feet(g, 0.08, 0.16, "gold");
    rod(g, "navy", [-0.15, 0.16, 0], [-0.15, 0.39, 0], 0.038);
    rod(g, "navy", [0.15, 0.16, 0], [0.15, 0.39, 0], 0.038);
    b(g, "white", [0, 0.7, 0], [0.39, 0.35, 0.27]);
    b(g, "white", [-0.3, 0.72, 0], [0.23, 0.24, 0.23]);
    b(g, "white", [0.31, 0.74, 0], [0.24, 0.23, 0.23]);
    b(g, "white", [-0.14, 0.97, 0], [0.24, 0.25, 0.23]);
    b(g, "white", [0.13, 1.06, 0], [0.25, 0.27, 0.24]);
    face(g, 0.83, 0.27, 0.16, 0.048);
    ring(g, "gold", [0, 1.334, 0], 0.16, 0.026, [Math.PI / 2, 0, 0]);
    rod(g, "aqua", [-0.47, 0.7, 0], [-0.59, 0.55, 0.1], 0.045);
    rod(g, "aqua", [0.47, 0.7, 0], [0.59, 0.76, 0.1], 0.045);
    bell(g, [-0.59, 0.42, 0.1], 0.14);
    rod(g, "navy", [0.59, 0.77, 0.1], [0.64, 1.05, 0.1], 0.018);
    gem(g, "lemon", [0.64, 1.08, 0.1], [0.09, 0.13, 0.045]);
    q(g, "coral", [0, 0.49, 0.214], [0.25, 0.08, 0.04], [0.4, 0, 0]);
    for (const x of [-0.2, 0, 0.2]) {
      rod(g, "gold", [x, 0.43, 0.05], [x, 0.28, 0.05], 0.012);
      gem(g, "aqua", [x, 0.25, 0.05], [0.035, 0.07, 0.035]);
    }
  }) },
  { id: "r_18", name: "\u6B4C\u8336\u30DD\u30C3\u30C8", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.08, 0.17, "navy");
    b(g, "teal", [0, 0.58, 0], [0.37, 0.41, 0.28]);
    cy(g, "gold", [0, 0.94, 0], [0.25, 0.06, 0.22]);
    b(g, "teal", [0, 0.99, 0], [0.25, 0.1, 0.22]);
    b(g, "coral", [0, 1.1, 0], [0.07, 0.07, 0.07]);
    ring(g, "gold", [-0.4, 0.62, 0], 0.25, 0.065, [0, 0, 0]);
    rod(g, "teal", [0.3, 0.61, 0], [0.53, 0.82, 0], 0.1);
    co(g, "teal", [0.58, 0.93, 0], [0.13, 0.28, 0.12], [0, 0, Math.PI - 0.3]);
    ring(g, "cream", [0.62, 1.06, 0], 0.13, 0.021).rotation.set(Math.PI / 2, 0, -0.3, "ZYX");
    face(g, 0.71, 0.27, 0.14, 0.05, "o");
    q(g, "coral", [0, 0.39, 0.28], [0.21, 0.07, 0.04]);
    co(g, "coral", [-0.1, 0.39, 0.28], [0.07, 0.13, 0.04], [0, 0, Math.PI / 2]);
    co(g, "coral", [0.1, 0.39, 0.28], [0.07, 0.13, 0.04], [0, 0, -Math.PI / 2]);
    rod(g, "navy", [-0.14, 0.3, 0.04], [-0.14, 0.17, 0.04], 0.025);
    rod(g, "navy", [0.14, 0.3, 0.04], [0.14, 0.17, 0.04], 0.025);
    rod(g, "gold", [-0.297, 0.45, 0.12], [-0.49, 0.48, 0.29], 0.035);
    q(g, "cream", [-0.51, 0.58, 0.3], [0.2, 0.23, 0.03], [0, 0, -0.18]);
    q(g, "navy", [-0.51, 0.61, 0.315], [0.13, 0.014, 8e-3], [0, 0, -0.18]);
    q(g, "navy", [-0.5, 0.55, 0.315], [0.13, 0.014, 8e-3], [0, 0, -0.18]);
  }) },
  { id: "r_19", name: "\u706F\u308A\u307B\u305F\u308B", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 2;
    feet(g, 0.07, 0.15, "navy", "navy");
    b(g, "navy", [0, 0.67, 0], [0.24, 0.45, 0.2]);
    b(g, "gold", [0, 0.55, 0.07], [0.22, 0.29, 0.2]);
    for (let i = 0; i < 3; i++) ring(g, "orange", [0, 0.43 + i * 0.11, 0.07], 0.2, 0.018, [Math.PI / 2, 0, 0]);
    b(g, "navy", [0, 1.03, 0], [0.24, 0.23, 0.21]);
    face(g, 1.07, 0.2, 0.1, 0.04, "light");
    for (const x of [-1, 1]) {
      rod(g, "navy", [x * 0.105, 1.205, 0], [x * 0.21, 1.4, 0], 0.018);
      b(g, "gold", [x * 0.21, 1.41, 0], [0.055, 0.055, 0.055]);
      b(g, "aqua", [x * 0.29, 0.78, -0.1], [0.18, 0.35, 0.055], [0, 0, x * -0.45]);
      rod(g, "navy", [x * 0.2, 0.85, 0.08], [x * 0.39, 0.73, 0.22], 0.04);
      rod(g, "cream", [x * 0.39, 0.75, 0.24], [x * 0.28, 0.59, 0.42], 0.018);
      b(g, "coral", [x * 0.28, 0.59, 0.42], [0.04, 0.04, 0.04]);
    }
    braces(g, [0.138, 0.652, 0.144], [0.151, 0.453, 0.252], "gold");
    drum(g, [0, 0.42, 0.36], 0.2);
    q(g, "cream", [0, 0.846, 0.158], [0.22, 0.055, 0.05]);
  }) },
  { id: "r_20", name: "\u6587\u9CE5\u3057\u304A\u308A", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 4;
    feet(g, 0.07, 0.16, "gold", "indigo");
    q(g, "indigo", [0, 0.63, 0], [0.52, 0.85, 0.3]);
    q(g, "cream", [0.02, 0.63, 0.175], [0.43, 0.74, 0.055]);
    q(g, "coral", [-0.25, 0.63, 0.02], [0.075, 0.85, 0.36]);
    for (let i = 0; i < 6; i++) q(g, "gold", [0.02, 0.32 + i * 0.11, 0.202], [0.34, 9e-3, 8e-3]);
    b(g, "white", [0, 1.14, 0.02], [0.3, 0.25, 0.23]);
    face(g, 1.17, 0.24, 0.12, 0.04, "beak");
    co(g, "white", [-0.29, 0.86, 0.01], [0.19, 0.48, 0.055], [0, 0, 0.8]);
    co(g, "white", [0.29, 0.86, 0.01], [0.19, 0.48, 0.055], [0, 0, -0.8]);
    q(g, "teal", [0.1, 0.82, 0.222], [0.1, 0.52, 0.025]);
    co(g, "teal", [0.1, 0.53, 0.222], [0.068, 0.12, 0.015], [0, 0, Math.PI]);
    q(g, "gold", [0, 1.37, 0.02], [0.38, 0.045, 0.25]);
    q(g, "navy", [0, 1.41, 0.02], [0.29, 0.045, 0.2]);
    b(g, "coral", [0.04, 1.46, 0.02], [0.055, 0.05, 0.05]);
  }) },
  { id: "r_21", name: "\u76E4\u5DFB\u304B\u305F\u3064\u3080\u308A", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 1;
    b(g, "mint", [0, 0.16, 0.05], [0.55, 0.15, 0.35]);
    b(g, "mint", [0, 0.51, 0.15], [0.24, 0.42, 0.22]);
    b(g, "teal", [0, 0.63, -0.17], [0.46, 0.45, 0.23]);
    cy(g, "navy", [0, 0.65, 0.08], [0.39, 0.06, 0.39], [Math.PI / 2, 0, 0]);
    ring(g, "indigo", [0, 0.65, 0.12], 0.31, 0.012);
    ring(g, "indigo", [0, 0.65, 0.13], 0.24, 0.012);
    ring(g, "indigo", [0, 0.65, 0.14], 0.17, 0.012);
    cy(g, "coral", [0, 0.65, 0.15], [0.1, 0.03, 0.1], [Math.PI / 2, 0, 0]);
    b(g, "gold", [0, 0.65, 0.18], [0.027, 0.027, 0.018]);
    for (const x of [-1, 1]) {
      rod(g, "mint", [x * 0.11, 0.78, 0.21], [x * 0.2, 1.13, 0.22], 0.035);
      b(g, "mint", [x * 0.2, 1.15, 0.22], [0.095, 0.1, 0.075]);
      eye(g, x * 0.2, 1.16, 0.29, 0.052);
    }
    smile(g, 0.77, 0.365, 0.06, 0.013);
    rod(g, "gold", [0.34, 0.51, 0.19], [0.26, 0.81, 0.2], 0.024);
    rod(g, "gold", [0.26, 0.81, 0.2], [0.12, 0.82, 0.2], 0.024);
    q(g, "cream", [0.1, 0.81, 0.21], [0.1, 0.055, 0.045]);
    sailor(g, 0.94, 0.16);
  }) },
  { id: "r_22", name: "\u6D77\u6708\u30EA\u30EA\u30D9\u30EB", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 2;
    for (let i = 0; i < 7; i++) {
      const a3 = i * Math.PI * 2 / 7, x = Math.sin(a3) * 0.24, z = Math.cos(a3) * 0.16;
      rod(g, i % 2 ? "aqua" : "indigo", [x, 0.79, z], [x * 1.25, 0.31, z], 0.034);
      rod(g, i % 2 ? "aqua" : "indigo", [x * 1.25, 0.31, z], [x * 1.55, 0.09, z + 0.08], 0.034);
      b(g, "gold", [x * 1.55, 0.07, z + 0.08], [0.06, 0.06, 0.065]);
    }
    b(g, "aqua", [0, 1.03, 0], [0.48, 0.31, 0.34]);
    cy(g, "teal", [0, 0.87, 0], [0.46, 0.065, 0.32]);
    for (let i = 0; i < 10; i++) {
      const a3 = i * Math.PI * 2 / 10;
      b(g, "aqua", [Math.sin(a3) * 0.42, 0.84, Math.cos(a3) * 0.28], [0.09, 0.09, 0.085]);
    }
    face(g, 1.06, 0.32, 0.18, 0.05);
    b(g, "berry", [0.18, 1.28, -0.05], [0.15, 0.065, 0.12], [0, 0, -0.3]);
    co(g, "berry", [0.22, 1.37, -0.05], [0.1, 0.18, 0.1], [0, 0, -0.3]);
    rod(g, "gold", [-0.18, 0.812, 0.18], [-0.33, 0.62, 0.25], 0.02);
    bell(g, [-0.33, 0.53, 0.25], 0.105);
    rod(g, "gold", [0.18, 0.812, 0.18], [0.33, 0.62, 0.25], 0.02);
    bell(g, [0.33, 0.53, 0.25], 0.105);
  }) },
  { id: "r_23", name: "\u9375\u76E4\u305F\u3053\u4E38", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 1;
    for (let i = 0; i < 8; i++) {
      const a3 = i * Math.PI * 2 / 8, x = Math.sin(a3), z = Math.cos(a3);
      rod(g, "coral", [x * 0.178, 0.468, z * 0.135], [x * 0.47, 0.12, z * 0.32], 0.08);
      b(g, "coral", [x * 0.51, 0.1, z * 0.36], [0.13, 0.085, 0.12]);
      if (z > -0.2) b(g, "cream", [x * 0.49, 0.13, z * 0.36 + 0.07], [0.035, 0.023, 0.018]);
    }
    b(g, "coral", [0, 0.78, 0], [0.35, 0.45, 0.29]);
    face(g, 0.91, 0.275, 0.14, 0.049, "o");
    braces(g, [0.185, 0.685, 0.167], [0.25, 0.434, 0.307], "indigo");
    q(g, "navy", [0, 0.42, 0.41], [0.75, 0.17, 0.28]);
    for (let i = 0; i < 9; i++) {
      q(g, "cream", [-0.32 + i * 0.08, 0.52, 0.45], [0.071, 0.035, 0.24]);
      if (i % 3 !== 0) q(g, "navy", [-0.29 + i * 0.08, 0.55, 0.39], [0.035, 0.03, 0.13]);
    }
    for (const x of [-1, 1]) {
      rod(g, "coral", [x * 0.27, 0.65, 0.08], [x * 0.43, 0.58, 0.37], 0.055);
      b(g, "coral", [x * 0.42, 0.57, 0.41], [0.1, 0.06, 0.1]);
    }
    cy(g, "navy", [0, 1.21, 0], [0.32, 0.05, 0.25]);
    co(g, "navy", [0.04, 1.31, 0], [0.23, 0.23, 0.21], [0, 0, -0.15]);
    q(g, "gold", [0.04, 1.24, 0.2], [0.12, 0.05, 0.025]);
  }) },
  { id: "r_24", name: "\u6728\u7434\u3089\u3063\u3053", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.08, 0.21, "brown", "brown");
    b(g, "brown", [0, 0.6, 0], [0.34, 0.46, 0.26]);
    b(g, "cream", [0, 0.57, 0.2], [0.23, 0.31, 0.1]);
    b(g, "brown", [0, 1.04, 0], [0.31, 0.28, 0.25]);
    b(g, "brown", [-0.25, 1.21, 0], [0.09, 0.095, 0.07]);
    b(g, "brown", [0.25, 1.21, 0], [0.09, 0.095, 0.07]);
    face(g, 1.08, 0.235, 0.13, 0.042);
    b(g, "cream", [-0.07, 0.97, 0.24], [0.09, 0.065, 0.05]);
    b(g, "cream", [0.07, 0.97, 0.24], [0.09, 0.065, 0.05]);
    b(g, "navy", [0, 1.005, 0.29], [0.04, 0.026, 0.02]);
    b(g, "brown", [0.28, 0.31, -0.186], [0.11, 0.27, 0.14], [0, 0, -0.6]);
    scarf(g, 0.83, 0.25, "aqua");
    braces(g, [0.197, 0.719, 0.137], [0.212, 0.404, 0.268], "teal");
    q(g, "navy", [0, 0.41, 0.34], [0.68, 0.09, 0.24]);
    for (let i = 0; i < 6; i++) {
      q(g, ["coral", "orange", "gold", "lemon", "aqua", "teal"][i], [-0.27 + i * 0.108, 0.47, 0.35], [0.09, 0.035, 0.31 - i * 0.022]);
      b(g, "navy", [-0.27 + i * 0.108, 0.495, 0.28], [0.012, 8e-3, 0.012]);
    }
    for (const x of [-1, 1]) {
      rod(g, "brown", [x * 0.27, 0.74, 0.02], [x * 0.39, 0.68, 0.24], 0.06);
      rod(g, "cream", [x * 0.39, 0.68, 0.25], [x * 0.21, 0.57, 0.41], 0.018);
      b(g, "coral", [x * 0.21, 0.57, 0.41], [0.048, 0.048, 0.048]);
    }
  }) },
  { id: "r_25", name: "\u706F\u53F0\u30DA\u30F3\u30AE\u30F3", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 2;
    feet(g, 0.07, 0.17, "orange", "navy");
    b(g, "navy", [0, 0.61, 0], [0.34, 0.48, 0.27]);
    b(g, "cream", [0, 0.6, 0.22], [0.25, 0.36, 0.1]);
    b(g, "navy", [0, 1.05, 0], [0.28, 0.27, 0.24]);
    b(g, "cream", [-0.12, 1.07, 0.21], [0.13, 0.17, 0.055]);
    b(g, "cream", [0.12, 1.07, 0.21], [0.13, 0.17, 0.055]);
    eye(g, -0.12, 1.09, 0.26, 0.042);
    eye(g, 0.12, 1.09, 0.26, 0.042);
    co(g, "gold", [0, 0.99, 0.3], [0.075, 0.15, 0.06], [Math.PI / 2, 0, 0]);
    b(g, "navy", [-0.32, 0.66, 0], [0.11, 0.29, 0.13], [0, 0, -0.35]);
    b(g, "navy", [0.32, 0.66, 0], [0.11, 0.29, 0.13], [0, 0, 0.35]);
    cy(g, "white", [0, 1.32, 0], [0.2, 0.18, 0.17]);
    cy(g, "coral", [0, 1.43, 0], [0.2, 0.06, 0.17]);
    cy(g, "gold", [0, 1.53, 0], [0.15, 0.13, 0.13]);
    for (const x of [-0.1, 0.1]) rod(g, "navy", [x, 1.46, 0.1], [x, 1.6, 0.1], 0.012);
    co(g, "coral", [0, 1.65, 0], [0.24, 0.16, 0.21]);
    b(g, "gold", [0, 1.75, 0], [0.035, 0.045, 0.035]);
    q(g, "coral", [0, 0.85, 0.27], [0.29, 0.06, 0.04]);
    q(g, "coral", [0.11, 0.76, 0.28], [0.08, 0.19, 0.035], [0, 0, -0.15]);
  }) },
  { id: "r_26", name: "\u6F6E\u6B4C\u3042\u3056\u3089\u3057", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 1;
    b(g, "aqua", [0, 0.33, 0], [0.43, 0.3, 0.31]);
    b(g, "aqua", [0, 0.73, 0.02], [0.35, 0.42, 0.29]);
    b(g, "aqua", [-0.35, 0.18, 0.03], [0.22, 0.08, 0.2], [0, 0, -0.15]);
    b(g, "aqua", [0.35, 0.18, 0.03], [0.22, 0.08, 0.2], [0, 0, 0.15]);
    face(g, 0.88, 0.28, 0.16, 0.048);
    b(g, "cream", [-0.08, 0.77, 0.29], [0.11, 0.08, 0.055]);
    b(g, "cream", [0.08, 0.77, 0.29], [0.11, 0.08, 0.055]);
    b(g, "navy", [0, 0.81, 0.35], [0.044, 0.03, 0.025]);
    for (const x of [-1, 1]) for (let i = 0; i < 2; i++) rod(g, "navy", [x * 0.13, 0.76 + i * 0.04, 0.32], [x * 0.3, 0.74 + i * 0.07, 0.32], 7e-3);
    accordion(g, [0, 0.45, 0.31], 0.62);
    b(g, "aqua", [-0.38, 0.47, 0.27], [0.1, 0.13, 0.1]);
    b(g, "aqua", [0.38, 0.47, 0.27], [0.1, 0.13, 0.1]);
    ring(g, "berry", [0, 1.12, 0], 0.25, 0.045, [Math.PI / 2, 0, 0]);
    b(g, "berry", [0.04, 1.17, -0.03], [0.25, 0.08, 0.22]);
    q(g, "gold", [0.12, 1.12, 0.22], [0.08, 0.04, 0.02]);
  }) },
  { id: "r_27", name: "\u5DFB\u89D2\u3048\u3073\u52A9", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.06, 0.16, "berry", "coral");
    b(g, "coral", [0, 0.52, -0.04], [0.25, 0.41, 0.24], [0.15, 0, 0]);
    b(g, "coral", [0, 0.95, 0.06], [0.29, 0.25, 0.24]);
    co(g, "orange", [0, 0.93, 0.3], [0.1, 0.34, 0.07], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) ring(g, "orange", [0, 0.33 + i * 0.13, -0.04], 0.235 - i * 0.014, 0.02, [Math.PI / 2, 0, 0]);
    eye(g, -0.14, 1.07, 0.25, 0.055);
    eye(g, 0.14, 1.07, 0.25, 0.055);
    for (const x of [-1, 1]) {
      rod(g, "gold", [x * 0.13, 1.15, 0.05], [x * 0.29, 1.38, 0.03], 0.015);
      rod(g, "gold", [x * 0.29, 1.38, 0.03], [x * 0.44, 1.32, 0.03], 0.015);
    }
    b(g, "coral", [0, 0.25, -0.3], [0.15, 0.16, 0.2], [0.7, 0, 0]);
    co(g, "orange", [-0.12, 0.29, -0.48], [0.16, 0.3, 0.07], [0.6, 0, -0.6]);
    co(g, "orange", [0.12, 0.29, -0.48], [0.16, 0.3, 0.07], [0.6, 0, 0.6]);
    ring(g, "gold", [0, 0.59, 0.39], 0.2, 0.045);
    ring(g, "gold", [0, 0.59, 0.39], 0.11, 0.025);
    rod(g, "gold", [-0.085, 0.673, 0.39], [-0.145, 0.747, 0.39], 0.023);
    rod(g, "gold", [0.18, 0.51, 0.39], [0.4, 0.64, 0.39], 0.045);
    co(g, "gold", [0.44, 0.74, 0.39], [0.15, 0.27, 0.15], [0, 0, Math.PI - 0.3]);
    for (const x of [-1, 1]) rod(g, "coral", [x * 0.18, 0.708, 0.052], [x * 0.211, 0.588, 0.392], 0.046);
  }) },
  { id: "r_28", name: "\u51E7\u7FBD\u3072\u3085\u3046", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 3;
    gem(g, "lemon", [0, 0.94, 0], [0.44, 0.59, 0.12]);
    gem(g, "coral", [-0.2, 0.95, 0.065], [0.21, 0.27, 0.065]);
    gem(g, "aqua", [0.2, 0.95, 0.065], [0.21, 0.27, 0.065]);
    rod(g, "cream", [0, 0.39, 0.115], [0, 1.49, 0.115], 0.02);
    rod(g, "cream", [-0.42, 0.94, 0.115], [0.42, 0.94, 0.115], 0.02);
    eye(g, -0.13, 1.05, 0.14, 0.045);
    eye(g, 0.13, 1.05, 0.14, 0.045);
    smile(g, 0.9, 0.15, 0.065, 0.013);
    rod(g, "navy", [-0.07, 0.43, 0], [-0.17, 0.1, 0.05], 0.016);
    rod(g, "navy", [0.07, 0.43, 0], [0.2, 0.07, 0.06], 0.016);
    feet(g, 0.07, 0.2, "indigo");
    for (const x of [-1, 1]) {
      q(g, "berry", [x * 0.13, 0.28, 0.06], [0.17, 0.08, 0.035], [0, 0, x * 0.35]);
      rod(g, "navy", [x * 0.34, 0.93, 0.05], [x * 0.55, 0.74, 0.1], 0.02);
      b(g, "cream", [x * 0.56, 0.73, 0.1], [0.06, 0.06, 0.05]);
    }
    rod(g, "navy", [0, 0.478, -9e-3], [0.28, 0.2, -0.15], 0.012);
    rod(g, "navy", [0.28, 0.2, -0.15], [0.4, 0.33, -0.18], 0.012);
    q(g, "coral", [0.35, 0.29, -0.18], [0.17, 0.07, 0.04], [0, 0, 0.65]);
    co(g, "teal", [0, 1.57, 0], [0.12, 0.2, 0.075]);
  }) },
  { id: "r_29", name: "\u6708\u6642\u8A08\u3053\u308D\u3093", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 4;
    feet(g, 0.08, 0.18, "indigo");
    rod(g, "gold", [-0.17, 0.141, 0], [-0.17, 0.44, 0], 0.035);
    rod(g, "gold", [0.17, 0.141, 0], [0.17, 0.44, 0], 0.035);
    cy(g, "gold", [0, 0.79, 0], [0.45, 0.23, 0.45], [Math.PI / 2, 0, 0]);
    cy(g, "cream", [0, 0.79, 0.132], [0.39, 0.06, 0.39], [Math.PI / 2, 0, 0]);
    ring(g, "indigo", [0, 0.79, 0.17], 0.39, 0.022);
    for (let i = 0; i < 12; i++) {
      const a3 = i * Math.PI / 6;
      q(g, "gold", [Math.sin(a3) * 0.34, 0.79 + Math.cos(a3) * 0.34, 0.17], [0.023, 0.06, 0.013], [0, 0, -a3]);
    }
    eye(g, -0.13, 0.89, 0.18, 0.042);
    eye(g, 0.13, 0.89, 0.18, 0.042);
    smile(g, 0.68, 0.18, 0.065, 0.012);
    rod(g, "navy", [0, 0.79, 0.172], [0.02, 1.04, 0.172], 0.013);
    rod(g, "coral", [0, 0.79, 0.183], [0.2, 0.75, 0.183], 0.017);
    b(g, "gold", [0, 0.79, 0.196], [0.035, 0.035, 0.024]);
    cy(g, "gold", [0, 1.28, 0], [0.075, 0.12, 0.075]);
    ring(g, "indigo", [0, 1.43, 0], 0.1, 0.025);
    for (const x of [-1, 1]) {
      rod(g, "gold", [x * 0.43, 0.78, 0], [x * 0.59, 0.62, 0.07], 0.033);
      b(g, "indigo", [x * 0.61, 0.6, 0.08], [0.07, 0.07, 0.07]);
    }
    gem(g, "lemon", [0.32, 1.21, -0.02], [0.11, 0.13, 0.045], [0, 0, -0.25]);
  }) },
  { id: "r_30", name: "\u98A8\u9BC9\u3053\u3088\u307F", category: "\u4F4F\u4EBA", make: () => make((g) => {
    g.userData.mood = 0;
    feet(g, 0.08, 0.17, "teal", "cream");
    b(g, "cream", [0, 0.62, 0], [0.27, 0.43, 0.22]);
    b(g, "coral", [0, 1.02, 0], [0.34, 0.28, 0.25]);
    b(g, "cream", [0, 1.04, 0.16], [0.27, 0.2, 0.14]);
    eye(g, -0.14, 1.1, 0.27, 0.05);
    eye(g, 0.14, 1.1, 0.27, 0.05);
    ring(g, "gold", [0, 0.97, 0.3], 0.065, 0.022);
    co(g, "coral", [-0.32, 1.01, -0.01], [0.16, 0.32, 0.055], [0, 0, 0.8]);
    co(g, "coral", [0.32, 1.01, -0.01], [0.16, 0.32, 0.055], [0, 0, -0.8]);
    for (let row2 = 0; row2 < 3; row2++) for (const x of [-1, 1]) b(g, row2 % 2 ? "aqua" : "gold", [x * 0.14, 0.44 + row2 * 0.14, 0.195], [0.075, 0.05, 0.025]);
    q(g, "indigo", [0, 0.3, 0.03], [0.43, 0.12, 0.32]);
    for (const x of [-1, 1]) {
      rod(g, "cream", [x * 0.23, 0.75, 0.02], [x * 0.41, 0.78, 0.18], 0.05);
      rod(g, "gold", [x * 0.42, 0.78, 0.18], [x * 0.46, 1.09, 0.18], 0.018);
      for (let i = 0; i < 5; i++) rod(g, i % 2 ? "coral" : "lemon", [x * 0.46, 0.87, 0.18], [x * (0.28 + i * 0.09), 1.18 - Math.abs(i - 2) * 0.025, 0.18], 0.023);
    }
    rod(g, "teal", [0, 0.773, -0.136], [0, 0.789, -0.265], 0.075);
    co(g, "teal", [0, 0.68, -0.37], [0.26, 0.46, 0.08], [0.8, 0, Math.PI]);
    rod(g, "gold", [-0.07, 1.25, 0], [-0.12, 1.42, 0], 0.016);
    rod(g, "gold", [0.07, 1.25, 0], [0.12, 1.42, 0], 0.016);
    b(g, "lemon", [-0.12, 1.43, 0], [0.045, 0.045, 0.045]);
    b(g, "lemon", [0.12, 1.43, 0], [0.045, 0.045, 0.045]);
  }) }
];

// castbook/look.mjs
var familyNames = "\u3046\u3055\u304E \u30DA\u30EA\u30AB\u30F3 \u306D\u3053 \u3084\u3069\u304B\u308A \u3044\u304B \u306F\u308A\u306D\u305A\u307F \u3053\u304F\u3058\u3089 \u305F\u306C\u304D \u304D\u3064\u306D \u304B\u3048\u308B \u30A6\u30FC\u30D1\u30FC\u30EB\u30FC\u30D1\u30FC \u3075\u304F\u308D\u3046 \u3072\u307E\u308F\u308A \u30B5\u30DC\u30C6\u30F3 \u304D\u306E\u3053 \u3060\u3044\u3053\u3093 \u96F2 \u30C6\u30A3\u30FC\u30DD\u30C3\u30C8 \u307B\u305F\u308B \u6587\u9CE5 \u304B\u305F\u3064\u3080\u308A \u304F\u3089\u3052 \u305F\u3053 \u3089\u3063\u3053 \u30DA\u30F3\u30AE\u30F3 \u3042\u3056\u3089\u3057 \u3048\u3073 \u51E7 \u61D0\u4E2D\u6642\u8A08 \u3053\u3044\u306E\u307C\u308A".split(" ");
var dyes = "ffd7aa f5a050 dc643d ab6247 704055 af5072 f284a5 ffc5bd b390db 8170c9 5476ab 3a9ec4 87c9ec aee4dd 5bc4bc 29978c 72a85d b3ce65 fbd154 e7ad35 f9e2c5 88a5b5 fff2d8 66495f".split(" ");
var clothes = "bd3144 e95136 f08a26 d8a524 578246 15776a 009c9b 1285b3 23578c 3c386d 7250a3 b04d88 d66c75 f4b787 c0ddab 74c2cb 385365 974e38 e2d7c2".split(" ");
var dyeNames = "\u6843\u306E\u5B9F \u674F \u67FF \u6817 \u3042\u305A\u304D \u6728\u82FA \u685C \u73CA\u745A \u85E4 \u3059\u307F\u308C \u5BB5\u9752 \u6D45\u8471 \u7A7A \u96EB \u82E5\u6C34 \u5E38\u78D0 \u8349\u6728 \u82E5\u8449 \u871C \u9EA6 \u8584\u7D79 \u671D\u9727 \u751F\u6210\u308A \u6851".split(" ");
var uniformNames = "\u7D05 \u6A59 \u831C\u9EC4 \u771F\u936E \u82D4 \u7DD1\u9752 \u9752\u7DD1 \u6E56 \u6D77 \u7460\u7483 \u83D6\u84B2 \u8461\u8404 \u82FA \u8584\u6A59 \u840C\u9EC4 \u96E8 \u85CD \u7126\u8336 \u4E9C\u9EBB".split(" ");
var pins = "\u91CE\u3070\u3089 \u4E09\u65E5\u6708 \u9752\u8449 \u98A8\u8ECA \u9234 \u3061\u3087\u3046\u7D50\u3073 \u6D41\u308C\u661F \u5C01\u7B52".split(" ");
function mix32(x) {
  x = Math.imul(x ^ x >>> 16, 2146121005);
  x = Math.imul(x ^ x >>> 15, 2221713035);
  return (x ^ x >>> 16) >>> 0;
}
function numberOf(v4) {
  if (typeof v4 === "string" && !/^KZ-[0-9]{5}$/.test(v4)) throw RangeError("Resident ID " + v4);
  const n = typeof v4 === "number" ? v4 : Number(v4.slice(3));
  if (!Number.isInteger(n) || n < 1 || n > 5e4) throw RangeError("Resident ID " + v4);
  return n;
}
var labelOf = (n) => "KZ-" + String(numberOf(n)).padStart(5, "0");
function look(v4) {
  const n = numberOf(v4);
  const pick = (n * 73129 + 36121) % 109440;
  const shape2 = pick % 30, skin3 = (Math.floor(pick / 30) + shape2 * 17) % 24;
  const outfit = (Math.floor(pick / 720) + shape2 * 13 + skin3 * 5) % 19;
  const pin = (Math.floor(pick / 13680) + outfit * 3 + skin3 * 5 + shape2 * 7) % 8;
  const h2 = mix32(n + 237), k = mix32(n + 66513);
  const stature = (923 + h2 % 196) * 1e-3, width = (886 + (h2 >>> 9) % 231) * 1e-3;
  const yaw = ((k >>> 16) % 47 - 23) * 0.017;
  return {
    id: labelOf(n),
    n,
    shape: shape2,
    skin: skin3,
    outfit,
    pin,
    stature,
    width,
    side: k >>> 4 & 1 ? 1 : -1,
    eyewear: (k >>> 10) % 7 < 2 ? 1 : 0,
    yaw,
    phase: (h2 >>> 26) / 64 * 6.28318,
    stepHz: 0.803 + (k >>> 8) % 72 * 5e-3,
    tint: (h2 >>> 7) % 7,
    attitude: (h2 >>> 13) % 9
  };
}
function describe(d) {
  return [familyNames[d.shape], dyeNames[d.skin] + "\u8272", uniformNames[d.outfit] + "\u306E\u5DEE\u3057\u8272", (d.side > 0 ? "\u5DE6" : "\u53F3") + "\u306E" + pins[d.pin] + (d.eyewear ? "\u3068\u4E38\u773C\u93E1" : "")];
}

// castbook/islands.mjs
var { PI: pi2, sin: S2, cos: C3, abs: abs2, min: min2, max: max2 } = Math;
var tau2 = 2 * pi2;
var originals = /* @__PURE__ */ new Map();
var trinkets = /* @__PURE__ */ new Map();
var pale = 16773572;
var brass = 15770417;
var navy = 1914699;
var simple = new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.637, metalness: 0.021, side: T3.DoubleSide });
var dye = (code) => new T3.Color(parseInt(code, 16));
var primary = dyes.map(dye);
var secondary = clothes.map(dye);
var adapt = { SphereGeometry: new T3.SphereGeometry(1, 10, 7), CylinderGeometry: new T3.CylinderGeometry(1, 1, 1, 11), ConeGeometry: new T3.ConeGeometry(1, 1, 13) };
var vec2 = new T3.Vector3();
var towards = new T3.Vector3(0, 0, -1);
function hit(m, x, y) {
  let r2 = new T3.Raycaster(new T3.Vector3(x, y, 2.1), towards);
  return r2.intersectObject(m, false)[0]?.point;
}
function original(i, lite) {
  const k = i * 2 + Number(lite);
  if (originals.has(k)) return originals.get(k);
  const group4 = residents[i].make();
  group4.updateMatrixWorld(true);
  const [a3, b3] = group4.userData.eyes.map((e) => new T3.Vector3(...e.slice(0, 3)).applyMatrix4(group4.matrixWorld));
  const d = group4.userData.eyes[0][3] * group4.scale.x;
  const y = (a3.y + b3.y) / 2, w = abs2(a3.x - b3.x), x = (a3.x + b3.x) / 2, z = (a3.z + b3.z) / 2;
  const batch = new Yard(), weights = [], featureRanges = [];
  group4.traverse((m2) => {
    if (!m2.isMesh || !m2.visible) return;
    const geom2 = lite && !m2.userData.detail ? adapt[m2.geometry.type] ?? m2.geometry : m2.geometry;
    const col = m2.material.color.getHex(), h2 = m2.getWorldPosition(vec2).y, span = m2.scale.x * group4.scale.x;
    let tone2 = 0;
    const inFace = h2 > y - 0.224 && h2 < y + 0.246;
    if (!m2.userData.detail && (col !== 1581370 && col !== 1320524 || span > 0.13)) {
      let vivid = ![16776691, 16773326, 16758205].includes(col);
      if (inFace && span > 0.143 || h2 > y - 0.163 && span > 0.087 && vivid) tone2 = 1;
      else if (vivid && h2 > 0.08) tone2 = 2;
      else if (span > 0.187 && h2 < y && h2 > 0.22) tone2 = 3;
      if ([16038457, 16770664].includes(col) && span < 0.083) tone2 = 0;
      if (span < 0.065 && inFace && h2 <= y + 0.088) tone2 = 0;
    }
    const start2 = batch.xyz.length / 3;
    batch.push(geom2, col, m2.matrixWorld);
    if (m2.userData.detail && m2.geometry.type === "TorusGeometry") featureRanges.push([start2, batch.xyz.length / 3, 2, h2]);
    else if (m2.userData.detail && m2.geometry.type === "SphereGeometry" && col !== 16758205 && abs2(h2 - y) < d * 1.1) featureRanges.push([start2, batch.xyz.length / 3, 1, y]);
    else if (m2.geometry.type === "ConeGeometry" && col === 16038457 && abs2(vec2.x - x) < 0.045 && abs2(h2 - y) < 0.18) featureRanges.push([start2, batch.xyz.length / 3, 3, h2]);
    else if (m2.userData.detail && m2.geometry.type === "CylinderGeometry" && abs2(h2 - y) < d * 1.33) featureRanges.push([start2, batch.xyz.length / 3, 4, y]);
    else if (i === 1 && m2.geometry.type === "SphereGeometry" && col === 16038457 && m2.position.z > 0.319) featureRanges.push([start2, batch.xyz.length / 3, 3, h2]);
    else if ((i === 3 || i === 29) && m2.geometry.type === "TorusGeometry" && m2.geometry.parameters.radius < 0.08 && m2.position.z > 0.265) featureRanges.push([start2, batch.xyz.length / 3, 2, h2]);
    else if (i === 26 && m2.geometry.type === "ConeGeometry" && col === 16748847 && m2.position.z > 0.24) featureRanges.push([start2, batch.xyz.length / 3, 3, h2]);
    else if (i === 8 && m2.geometry.type === "SphereGeometry" && col === 16773326 && m2.position.y > 0.92 && m2.position.z > 0.16) featureRanges.push([start2, batch.xyz.length / 3, 3, h2]);
    weights.push([batch.xyz.length / 3, tone2]);
  });
  const m = batch.mesh(simple), geom = m.geometry, minY = geom.boundingBox.min.y;
  geom.translate(0, -minY, 0);
  geom.computeBoundingBox();
  m.updateMatrixWorld(true);
  const channels = new Float32Array(geom.attributes.position.count);
  let start = 0;
  for (const [n, mode] of weights) {
    channels.fill(mode, start, n);
    start = n;
  }
  geom.setAttribute("channelID", new T3.BufferAttribute(channels, 1));
  const foot2 = geom.boundingBox;
  const anchors = {};
  for (let side of [-1, 1]) {
    let p2 = null;
    const bias = { 3: 0.165, 4: 0.214, 6: 0.183, 9: 0.157, 12: 0.168, 20: -0.263, 26: 0.198, 27: 0.173, 28: 0.232 }[i] ?? 0.225;
    for (let dy of [bias, bias * 0.83, bias * 0.67, 0.153, -0.224, -0.285, 0.103, 0]) {
      for (let r3 of [0.685, 0.57, 0.39, 0.24, 0]) {
        p2 = hit(m, x + side * w * r3, y + dy - minY);
        if (p2) break;
      }
      if (p2) break;
    }
    if (!p2) throw Error("cannot place badge on " + i);
    anchors[side] = p2;
  }
  const contacts = {};
  for (const side of [-1, 1]) {
    let pt = null;
    for (const dSide of [1, 0.85, 0.7, 0.4, 0.2, 0]) {
      const xx = x + side * (w * 0.5 + dSide * min2(w * 0.478, max2(0.063, d * 2.304)));
      pt = hit(m, xx, y - minY);
      if (pt && pt.z < z + 0.042) break;
    }
    contacts[side] = pt || hit(m, x + side * w * 0.5, y - minY);
    if (!contacts[side]) throw Error("missing temple " + i);
  }
  const r2 = { featureRanges: featureRanges.map(([start2, end, k2, h2]) => [start2, end, k2, h2 - minY]), contacts, m, geom, a: a3, b: b3, d, y: y - minY, x, z, w, foot: foot2, anchors, height: foot2.max.y, width: foot2.max.x - foot2.min.x };
  originals.set(k, r2);
  return r2;
}
function brooch(b3, id, tier = 2) {
  switch (id) {
    case 0:
      for (let j = 0; j < 5; j++) b3.in(0, 0, 0, 0, () => b3.ball(j % 2 ? 16736853 : 15682642, 0, 0.051, 5e-3, 0.037, 0.049, 0.023, 11), j * tau2 / 5);
      b3.ball(16764228, 0, 0, 0.034, 0.037, 0.037, 0.024, 13);
      break;
    case 1:
      b3.path(16762692, Array.from({ length: 14 }, (_, i) => [-0.078 * C3(i * 0.324 - 2.08), 0.078 * S2(i * 0.324 - 2.08), 0]), 0.017, 19, 7);
      b3.rod(brass, [-0.061, 0, 0], [0.038, 0, 0], 6e-3);
      b3.ball(pale, 0.029, 0, 5e-3, 0.032, 0.032, 0.029, 12);
      break;
    case 2:
      for (let s2 of [-1, 1]) b3.in(0, -0.041, 0, 0, () => b3.ball(s2 > 0 ? 7449661 : 760951, 0, 0.068, 0, 0.038, 0.071, 0.023, 13), s2 * 0.652);
      b3.ball(16743738, 0, -0.03, 9e-3, 0.035, 0.035, 0.028, 13);
      break;
    case 3:
      for (let j = 0; j < 4; j++) b3.in(0, 0, 0, 0, () => b3.box(j % 2 ? pale : 16150066, 0.019, 0.046, 8e-3, 0.053, 0.081, 0.019, 0, 0.44), j * pi2 / 2 + 0.33);
      b3.ball(2437997, 0, 0, 0.031, 0.023, 0.023, 0.029, 10);
      break;
    case 4:
      b3.tor(brass, 0, 0.065, 0, 0.032, 0.011, true, 16);
      b3.ball(16759367, 0, 0, 8e-3, 0.071, 0.064, 0.047, 16);
      b3.tor(13399090, 0, -0.036, 6e-3, 0.061, 9e-3, false, 18);
      b3.ball(7353109, 0, -0.061, 0.025, 0.025, 0.027, 0.023, 11);
      break;
    case 5:
      for (let s2 of [-1, 1]) b3.in(0.047 * s2, 0, 0, 0, () => b3.ball(12464229, 0, 0, 0, 0.067, 0.046, 0.031, 13), s2 * 0.529);
      b3.ball(16756834, 0, 0, 0.019, 0.033, 0.039, 0.023, 13);
      break;
    case 6:
      for (let j = 0; j < 5; j++) b3.in(0, 0, 3e-3, 0, () => b3.in(0, 0.045, 0, 0, () => b3.cyl(16760105, 0, 0, 0, 2e-3, 0.037, 0.092, 6)), j * tau2 / 5);
      b3.ball(16768594, 0, 0, 0.019, 0.038, 0.038, 0.022, 14);
      break;
    case 7:
      b3.box(14312501, 0, 0, 0, 0.163, 0.116, 0.036);
      b3.box(pale, 0, 0, 9e-3, 0.146, 0.099, 0.037);
      for (let s2 of [-1, 1]) b3.rod(14892872, [s2 * 0.072, 0.047, 0.03], [0, -0.014, 0.031], 9e-3, 6);
      break;
  }
}
function trim(d, base, lite, rev) {
  const id = [d.shape, d.side, d.eyewear, d.pin, rev, Number(lite)].join("/");
  if (trinkets.has(id)) return trinkets.get(id);
  const { x, y, z, w, a: a3, b: b3, d: r2, anchors } = base;
  const yard = new Yard(), p2 = anchors[d.side];
  const ratio = min2(1.07, max2(0.659, w * 2.274));
  const offset = rev === 1 ? 0.056 : 0.016;
  yard.in(p2.x, p2.y, p2.z + offset, 0, () => {
    yard.rod(brass, [0, 0, -offset - 0.026], [0, 0, 0.014], 0.012, 7);
    brooch(yard, d.pin);
  }, -0.193 * d.side, -0.19, ratio);
  if (d.eyewear) {
    const rad = min2(w * 0.478, max2(0.063, r2 * 2.304)), out = rev === 1 ? 0.108 : 1.489 * r2 + 0.017, gap = w * 0.5 - rad;
    const colored = rev === 1 ? navy : d.pin % 3 === 1 ? brass : d.pin % 3 === 2 ? 7811891 : 2372168;
    for (let s2 of [-1, 1]) {
      let mid = x + s2 * w * 0.5;
      yard.tor(colored, mid, y, z + out, rad, 78e-4, true, 27, 6);
      const end = base.contacts[s2];
      const reach = rev === 1 ? [mid + s2 * (rad + 0.025), y + 0.01, z - 0.066] : [end.x, y, end.z - 0.019];
      yard.path(colored, [[mid + s2 * rad, y, z + out], [mid + s2 * (rad + 0.012), y + 4e-3, z + out * 0.68], reach], 78e-4, 11, 6);
      yard.ball(16768665, mid + s2 * rad, y, z + out, 0.012, 0.013, 0.014, 8);
    }
    yard.path(colored, [[x - gap - 3e-3, y, z + out], [x, y + 0.014, z + out + 0.014], [x + gap + 3e-3, y, z + out]], 85e-4, 10, 6);
  }
  const geo2 = yard.mesh(simple).geometry;
  trinkets.set(id, geo2);
  return geo2;
}
var channel = (d, k) => k === 1 ? primary[d.skin] : secondary[d.outfit];
var amount = (k, rev) => k === 0 ? 0 : rev === 1 ? 0.93 : [0, 0.836, 0.785, 0.387][k];
function person(parent, id, options = {}) {
  const { lite = false, rev = 2, expressive = false } = options;
  const data = look(id), base = original(data.shape, lite);
  let geom = base.geom.clone(), rgb = geom.attributes.color, code = geom.attributes.channelID;
  let tmp = new T3.Color();
  for (let i = 0; i < code.count; i++) {
    const k = code.getX(i);
    if (k === 0) continue;
    tmp.fromBufferAttribute(rgb, i).lerp(channel(data, k), amount(k, rev));
    rgb.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  geom.deleteAttribute("channelID");
  const g = new T3.Group(), body2 = new T3.Mesh(geom, simple), acc = new T3.Mesh(trim(data, base, lite, rev), simple);
  g.name = data.id;
  g.add(body2, acc);
  if (parent) parent.add(g);
  g.scale.set(data.width, data.stature, data.width);
  g.userData = { resident: data.id, shape: data.shape };
  body2.name = "body";
  acc.name = "keepsake";
  const originalPosition = base.geom.attributes.position.array, v4 = geom.attributes.position;
  function poseFace(t, say, blink, feel) {
    if (!expressive) return;
    const bt = t * data.stepHz * 0.343 + data.phase;
    const hit2 = blink ?? Math.max(0, C3(bt * 6.283)) ** 132;
    const sx = min2(1, max2(0, say));
    for (const [start, end, ch, h2] of base.featureRanges) {
      const ky = ch === 4 ? 1 - 0.49 * hit2 : ch === 1 ? 1 - 0.877 * hit2 : ch === 2 ? 1 + 0.235 * sx : 1 + 0.096 * sx;
      const kx = ch === 2 ? 1 - 0.063 * sx + 0.032 * feel : 1;
      for (let k = start; k < end; k++) {
        const d = k * 3, dy = originalPosition[d + 1] - h2;
        v4.array[d] = originalPosition[d] * kx;
        v4.array[d + 1] = h2 + ky * dy - (ch === 2 ? 3e-3 * sx : ch === 3 ? 9e-3 * sx : 0);
        v4.array[d + 2] = originalPosition[d + 2] + (ch === 2 ? 2e-3 * sx : ch === 3 ? 4e-3 * sx : 0);
      }
    }
    v4.needsUpdate = true;
  }
  function act(t, { x = 0, y = 0, z = 0, yaw = 0, reply = 0, breathe = 1, say = 0, blink, feel = 0 } = {}) {
    poseFace(t, say, blink, feel);
    let a3 = t * data.stepHz + data.phase;
    g.position.set(x, y, z);
    g.rotation.y = yaw + 0.034 * breathe * S2(3.43 * a3) + reply * 0.271 + 0.064 * feel * S2(2.38 * t);
    g.scale.y = data.stature * (1 + 63e-4 * breathe * S2(4.81 * a3) + 0.014 * reply);
  }
  return { g, body: body2, acc, data, act, dispose() {
    geom.dispose();
  } };
}
function pieces(id, { lite = false, rev = 2 } = {}) {
  const d = look(id), base = original(d.shape, lite);
  return { d, base, acc: trim(d, base, lite, rev), tint: primary[d.skin], cloth: secondary[d.outfit] };
}
function shadeMaterial(rev = 2) {
  let mat4 = new T3.MeshStandardMaterial({ vertexColors: true, side: T3.DoubleSide, roughness: 0.637, metalness: 0.021 });
  mat4.onBeforeCompile = (shader) => {
    shader.vertexShader = "attribute float channelID; attribute vec3 hueA; attribute vec3 hueB;\n" + shader.vertexShader.replace("#include <color_vertex>", `
   #include <color_vertex>
   if(channelID>0.5){
    vec3 target=(channelID<1.5?hueA:hueB);
    float k=channelID<1.5?${amount(1, rev)}:channelID<2.5?${amount(2, rev)}:${amount(3, rev)};
    vColor.rgb=mix(vColor.rgb,target,k);
   }
  `);
  };
  mat4.customProgramCacheKey = () => "wardrobe-" + rev;
  return mat4;
}

// encore/rig.mjs
import * as T4 from "three";
var { sin: S3, cos: C4, PI: pi3, abs: abs3, min: min3, max: max3, pow, exp, sqrt: sqrt2, atan2, hypot: hypot2, acos } = Math;
var tau3 = pi3 * 2;
var V2 = (x = 0, y = 0, z = 0) => new T4.Vector3(x, y, z);
var v = (x) => x.isVector3 ? x.clone() : V2(...x);
var u = V2(0, 1, 0);
var mix = (x, y, a3) => x + (y - x) * a3;
var sat = (x) => min3(1, max3(0, x));
var frac = (x) => x - Math.floor(x);
var sm = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
var seg = (a3, b3, t) => sat((t - a3) / (b3 - a3));
var ramp = (a3, b3, t) => sm((t - a3) / (b3 - a3));
var wave = (a3, b3, c, d, t) => ramp(a3, b3, t) * (1 - ramp(c, d, t));
var pulse = (x, w = 0.1) => exp(-x * x / (w * w));
function group(parent, x = 0, y = 0, z = 0, s2 = 1) {
  const g = new T4.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s2);
  if (parent) parent.add(g);
  return g;
}
function mesh2(parent, geometry, material2, x = 0, y = 0, z = 0) {
  const g = new T4.Mesh(geometry, material2);
  g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}
function finish2(b3, parent, opts = {}, name = "") {
  const material2 = opts.isMaterial ? opts : new T4.MeshStandardMaterial({ vertexColors: true, roughness: 0.59, metalness: 0.071, side: T4.DoubleSide, ...opts });
  const m = b3.mesh(material2, name);
  if (parent) parent.add(m);
  return m;
}
function built(parent, fn, opts = {}, name = "") {
  const b3 = new Yard();
  fn(b3);
  return finish2(b3, parent, opts, name);
}
var material = (clr, o = {}) => new T4.MeshStandardMaterial({ color: clr, roughness: 0.58, ...o });
var unlit = (clr, o = {}) => new T4.MeshBasicMaterial({ color: clr, toneMapped: false, ...o });
var hex = (a3, b3, c = 0) => new T4.Color(a3).lerp(new T4.Color(b3), c);
function brush(w, h2, draw) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h2;
  const c = cv.getContext("2d");
  draw(c, w, h2, cv);
  const tex = new T4.CanvasTexture(cv);
  tex.colorSpace = T4.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
var haloes = {};
function lightmap(k = 1) {
  return haloes[k] ??= brush(192, 192, (c, w, h2) => {
    const p2 = c.createRadialGradient(96, 96, 0, 96, 96, 96);
    for (const [t, v4] of [[0, 1], [0.048, 0.95], [0.14, 0.67], [0.28, 0.34], [0.51, 0.111], [0.73, 0.033], [1, 0]]) p2.addColorStop(t, `rgba(255,255,255,${Math.pow(v4, k)})`);
    c.fillStyle = p2;
    c.fillRect(0, 0, w, h2);
  });
}
function halo(g, point2, r2, colour2 = 16764019, opacity = 0.56, k = 1, add = true) {
  const m = new T4.SpriteMaterial({ map: lightmap(k), color: colour2, opacity, transparent: true, depthWrite: false, blending: add ? T4.AdditiveBlending : T4.NormalBlending });
  const sp = new T4.Sprite(m);
  if (g) g.add(sp);
  sp.scale.setScalar(r2);
  sp.position.copy(v(point2));
  return sp;
}
var box2 = new T4.Object3D();
function mapEach(src, fn) {
  const a3 = [];
  for (let j = 0; j < src; j++) a3.push(fn(j));
  return a3;
}
function lock(g, p2) {
  return g.localToWorld(v(p2));
}
var colour = { blue: 1274286, crimson: 15283248, red: 16604472, marine: 218990, sea: 768941, ink: 1256514, milk: 16775647, cream: 16766619, white: 16776952, brass: 13730359, gold: 16759608, lemon: 16767577, aqua: 8122067 };
function trace(parent, n, shaper, material2) {
  const geo2 = new T4.BufferGeometry(), pos = new T4.BufferAttribute(new Float32Array((n + 1) * 6), 3), uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    uv.push(i / n, 0, i / n, 1);
    const k = i * 2;
    if (i) idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k);
  }
  geo2.setAttribute("position", pos);
  geo2.setAttribute("uv", new T4.Float32BufferAttribute(uv, 2));
  geo2.setIndex(idx);
  const m = mesh2(parent, geo2, material2);
  m.frustumCulled = false;
  return { m, material: material2, update(...a3) {
    for (let i = 0; i <= n; i++) {
      const p2 = shaper(i / n, ...a3);
      pos.setXYZ(i * 2, p2[0].x, p2[0].y, p2[0].z);
      pos.setXYZ(i * 2 + 1, p2[1].x, p2[1].y, p2[1].z);
    }
    if (material2.isMeshStandardMaterial || material2.isMeshLambertMaterial) geo2.computeVertexNormals();
    pos.needsUpdate = true;
  } };
}

// night/art.mjs
var ink = 1057602;
var navy2 = 1718883;
var teal = 34191;
var cream = 16772287;
var milk = 16775913;
var gold = 16760389;
var amber = 15896865;
var gilt = 13400365;
var wood = 9453618;
var dust = 5122096;
var red = 14957611;
var rose = 16079978;
var brass2 = { roughness: 0.342, metalness: 0.36 };
var cotton = { roughness: 0.74, metalness: 0 };
var raw = (c = 16777215, a3 = 1) => new T4.Color(c).multiplyScalar(a3);
var lit = (a3 = 1, more = {}) => unlit(raw(16777215, a3), { vertexColors: true, side: T4.DoubleSide, ...more });
var velvet = (o = {}) => {
  const mat4 = new T4.MeshStandardMaterial({ vertexColors: true, roughness: 0.713, metalness: 0.012, side: T4.DoubleSide, ...o });
  mat4.onBeforeCompile = (s2) => {
    s2.fragmentShader = s2.fragmentShader.replace("#include <opaque_fragment>", `
   float velvet=pow(max(0.,1.0-abs(dot(normalize(vViewPosition),normal))),3.6);
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   float edge=max(0.,dot(N,vec3(-.48,.57,-.56)));
   outgoingLight+=.082*diffuseColor.rgb+velvet*(vec3(.038,.124,.151)+vec3(.87,.446,.14)*edge);
   #include <opaque_fragment>`);
  };
  return mat4;
};
var wheel = (n, fn) => {
  for (let i = 0; i < n; i++) fn(tau3 * i / n, i);
};
function disk(b3, c, x, y, z, r2, w = 0.012, n = 36) {
  b3.cyl(c, x, y, z, r2, r2, w, n, 0, 0, pi3 / 2);
}
function star(b3, c, x, y, z, r2, s2 = 0.46, n = 5, d = 0.014) {
  b3.in(x, y, z, 0, () => {
    const points2 = Array.from({ length: n * 2 + 1 }, (_, i) => [r2 * S3(i * pi3 / n) * (i % 2 ? s2 : 1), r2 * C4(i * pi3 / n) * (i % 2 ? s2 : 1), 0]);
    for (let i = 0; i < n * 2; i++) b3.sheet(c, 1, 1, (a3, k) => [a3 * points2[i + k][0], a3 * points2[i + k][1], (1 - a3) * d]);
  });
}
function seal(b3, x, y, z, r2, c = navy2, d = gold) {
  disk(b3, d, x, y, z, r2, 0.16 * r2);
  disk(b3, c, x, y, z + r2 * 0.103, 0.9 * r2, 0.123 * r2);
  star(b3, milk, x, y, z + r2 * 0.186, r2 * 0.782, 0.47, 5, 0.12 * r2);
}
var soft = (p2, c, x, y, z, w, h2, opacity = 0.5) => {
  const m = mesh2(p2, new T4.PlaneGeometry(w * 2, h2 * 2), unlit(c, { transparent: true, opacity, map: lightmap(0.228), depthWrite: false }), x, y, z);
  m.rotation.x = -pi3 / 2;
  return m;
};

// reply/traveler.mjs
var { white, milk: milk2, aqua, red: red2, marine, gold: gold2, brass: brass3, ink: ink2, cream: cream2, blue, crimson, lemon, sea } = colour;
var chestnut = 11623222;
var malt = 14717522;
var oat = 16767392;
var paw = 16773591;
var tea = 281169;
var peacock = 486259;
var silk = 48061;
var russet = 7748139;
var brown = 4202544;
var soft2 = { roughness: 0.64, metalness: 0 };
function traveler(p2) {
  const root = group(p2), body2 = group(root, 0, 0.355, 0.015);
  root.name = "\u65C5\u4EBA\u3000\u98A8\u898B\u685F\u6A4B";
  const boots = [];
  for (const s2 of [-1, 1]) {
    const foot2 = group(root, 0.157 * s2, 0, 0.048 + (s2 > 0 ? 0.073 : 0));
    foot2.rotation.y = s2 * 0.166;
    const sole = built(foot2, (b3) => {
      b3.ball(3743529, 0, 0.057, 0.034, 0.139, 0.057, 0.21, 32);
      b3.ball(8795943, 0, 0.091, 0.038, 0.135, 0.084, 0.197, 32);
      b3.cyl(11162154, 0, 0.156, -0.023, 0.123, 0.113, 0.122, 24);
      b3.band(5710388, 0.136, 0.198, 0.035, 0.055, 23);
      b3.ball(16301388, 0, 0.144, 0.144, 0.083, 0.029, 0.034, 16);
      b3.box(12220215, 0.126 * s2, 0.195, 0.016, 0.024, 0.048, 0.057);
      b3.cyl(2372680, 0, 0.281, -0.032, 0.095, 0.092, 0.157, 26);
      b3.band(16761410, 0.099, 0.236, 0.012, 0.018, 23);
    }, soft2, "\u65C5\u9774");
    const y = new T4.Box3().setFromObject(sole, true).min.y;
    foot2.position.y -= y;
    boots.push(sole);
  }
  const tail = group(body2, -0.01, -0.025, -0.156);
  built(tail, (b3) => {
    b3.path(chestnut, [[0, 0, 0], [-0.111, -0.021, -0.208], [-0.368, -0.109, -0.321], [-0.629, -0.15, -0.267], [-0.724, -0.138, -0.131]], 0.103, 28, 13);
    b3.ball(malt, -0.725, -0.139, -0.131, 0.107, 0.107, 0.141, 25);
  }, soft2);
  built(body2, (b3) => {
    b3.ball(tea, 0, 0.161, 0, 0.299, 0.34, 0.206, 37);
    b3.ball(1131598, 0, 0.029, 0, 0.282, 0.161, 0.184, 31);
    b3.in(0, 0.069, 2e-3, 0, () => b3.tor(gold2, 0, 0, 0, 0.247, 0.012, false, 42));
    b3.ball(peacock, 0, 0.238, 0.033, 0.276, 0.342, 0.194, 32);
    b3.ball(16772545, 0, 0.29, 0.117, 0.178, 0.263, 0.12, 32);
    b3.path(8995358, [[0.221, 0.452, 0.093], [0.154, 0.372, 0.197], [0.04, 0.27, 0.236], [-0.12, 0.14, 0.205], [-0.239, 0.059, 0.124]], 0.036, 17, 10);
    b3.path(14784842, [[0.221, 0.458, 0.104], [0.154, 0.38, 0.217], [0.04, 0.275, 0.258], [-0.12, 0.151, 0.232], [-0.239, 0.078, 0.15]], 0.015, 19, 8);
    for (let i = 0; i < 4; i++) b3.ball(gold2, 0.148, 0.123 + 0.062 * i, 0.188 + 0.023 * S3(pi3 * i / 3), 0.014, 0.015, 0.013, 11);
    b3.in(-0.234, 0.041, 0.102, -0.52, () => {
      b3.box(7877675, 0, 0, 0, 0.224, 0.166, 0.102);
      b3.box(12739364, 0, 0.029, 0.043, 0.227, 0.11, 0.067);
      b3.box(8598817, 0, 4e-3, 0.083, 0.048, 0.087, 0.013);
      b3.ball(gold2, 0, 8e-3, 0.092, 0.019, 0.019, 9e-3, 14);
      for (let k of [-1, 1]) b3.box(16622916, k * 0.095, 0, 0.083, 7e-3, 0.08, 6e-3);
    }, -0.084);
    b3.ball(36757, 0, 0.444, 0, 0.323, 0.117, 0.258, 42);
    b3.in(0, 0.439, 0.067, 0, () => b3.ball(silk, 0, 0, 0, 0.315, 0.083, 0.206, 34), 0.111);
    b3.ball(16764237, 0.125, 0.436, 0.246, 0.052, 0.055, 0.023, 22);
    b3.ball(red2, 0.125, 0.434, 0.269, 0.031, 0.03, 9e-3, 23);
  }, soft2, "\u624B\u7D19\u304B\u3070\u3093");
  const ends = [];
  for (const k of [0, 1]) {
    const wrap = group(body2, -0.221, 0.441, -0.037);
    built(wrap, (b3) => {
      const f = (x, y) => [-(0.523 - 0.101 * k) * x, -0.051 * x + (0.064 + 0.026 * S3(2 * x)) * (2 * y - 1) + 0.035 * S3(4.6 * x), -0.091 * S3(3.4 * x) - 0.043 * x];
      b3.sheet(k ? peacock : silk, 17, 4, f);
      b3.sheet(16761410, 2, 4, (x, y) => f(0.859 + 0.071 * x, y));
      for (let j = 0; j < 6; j++) b3.rod(gold2, f(1, j / 6), f(1.084, j / 6), 4e-3, 6);
    }, soft2);
    ends.push(wrap);
  }
  const head = group(body2, 0, 0.759, 0.014);
  built(head, (b3) => {
    for (let s2 of [-1, 1]) {
      b3.ball(chestnut, s2 * 0.356, 0.136, -0.015, 0.119, 0.132, 0.094, 35);
      b3.ball(russet, s2 * 0.363, 0.14, 0.022, 0.089, 0.089, 0.082, 31);
      b3.ball(16027519, s2 * 0.363, 0.138, 0.04, 0.071, 0.071, 0.071, 27);
    }
    b3.ball(chestnut, 0, 0.016, 0, 0.429, 0.346, 0.338, 54);
    b3.ball(malt, 0, -0.038, 0.034, 0.424, 0.305, 0.332, 55);
    b3.ball(oat, 0, -0.119, 0.083, 0.402, 0.207, 0.287, 48);
    b3.ball(paw, 0, -0.153, 0.245, 0.224, 0.162, 0.142, 44);
    for (let s2 of [-1, 1]) {
      b3.ball(paw, 0.082 * s2, -0.097, 0.303, 0.118, 0.079, 0.088, 32);
      b3.in(0.284 * s2, -0.101, 0.277, 0.643 * s2, () => b3.ball(16751497, 0, 0, 0, 0.06, 0.032, 0.016, 19));
      for (let j = 0; j < 3; j++) {
        b3.ball(10047800, s2 * (0.09 + 0.024 * j), -0.101 + 0.026 * S3(3.941 * j), 0.393 - j * 6e-3, 7e-3, 7e-3, 4e-3, 10);
        const y = -0.119 + 0.024 * j;
        b3.path(4858149, [[s2 * 0.164, y, 0.366], [s2 * 0.277, y + 0.032 * (j - 0.728), 0.348], [s2 * (0.469 - 0.02 * j), y + 0.051 * (j - 0.883), 0.291]], 37e-4, 8, 6);
      }
      b3.in(0.171 * s2, 0.15, 0.286, 0.319 * s2, () => b3.ball(8533795, 0, 0, 0, 0.041, 0.013, 0.014, 18), -0.108 * s2);
    }
    b3.ball(brown, 0, -0.039, 0.392, 0.067, 0.037, 0.037, 34);
    b3.ball(16772582, -0.017, -0.028, 0.424, 0.019, 6e-3, 6e-3, 16);
  }, soft2, "\u3089\u3063\u3053\u306E\u65C5\u4EBA");
  const eyes2 = [];
  for (const s2 of [-1, 1]) {
    const socket = group(head, s2 * 0.173, 0.031, 0.331);
    socket.rotation.y = s2 * 0.387;
    const open = group(socket);
    built(open, (b3) => {
      b3.ball(brown, 0, 0, 0, 0.071, 0.088, 0.028, 29);
      b3.ball(16775649, 0, 0, 2e-3, 0.064, 0.081, 0.036, 32);
    }, soft2);
    const pupil = group(open);
    built(pupil, (b3) => {
      b3.ball(ink2, 0, 2e-3, 0.019, 0.045, 0.063, 0.024, 27);
      b3.ball(1207675, 0, -0.017, 0.027, 0.041, 0.043, 0.019, 29);
      b3.ball(1054761, 0, 0.011, 0.031, 0.035, 0.044, 0.022, 28);
      b3.ball(white, -0.014, 0.031, 0.052, 0.019, 0.021, 5e-3, 18);
      b3.ball(lemon, 0.022, -0.018, 0.047, 9e-3, 9e-3, 5e-3, 16);
    }, { roughness: 0.2 });
    const wink = built(socket, (b3) => b3.path(brown, [[-0.066, -0.011, 6e-3], [-0.032, 0.019, 0.011], [0, 0.031, 0.021], [0.033, 0.021, 0.011], [0.065, -0.011, 6e-3]], 0.013, 17, 7), soft2);
    eyes2.push({ s: s2, open, pupil, wink });
  }
  const mouth = group(head, 0, -0.183, 0.385);
  const smile2 = built(mouth, (b3) => b3.path(brown, mapEach(21, (j) => [0.069 * (j / 10 - 1), -0.036 * S3(pi3 * j / 20), -8e-3 * (j / 10 - 1) ** 2]), 81e-4, 17, 9), soft2);
  const speak = built(mouth, (b3) => {
    b3.ball(4200749, 0, -0.012, -6e-3, 0.067, 0.051, 0.019, 28);
    b3.ball(16147316, 0, -0.032, 2e-3, 0.049, 0.025, 0.015, 25);
  }, soft2);
  const hat = group(head, -0.062, 0.294, -0.018);
  hat.rotation.z = 0.176;
  hat.rotation.x = -0.091;
  built(hat, (b3) => {
    b3.cyl(272707, 0, 0.015, 0, 0.279, 0.259, 0.074, 45);
    b3.cyl(gold2, 0, 0.014, 0, 0.281, 0.271, 0.022, 46);
    b3.ball(peacock, 0, 0.081, 0, 0.333, 0.109, 0.313, 45);
    b3.ball(953481, -0.033, 0.106, -0.02, 0.291, 0.087, 0.27, 44);
    b3.ball(gold2, -0.032, 0.194, -0.022, 0.046, 0.027, 0.046, 24);
    b3.ball(344407, 0.04, -0.014, 0.249, 0.174, 0.023, 0.106, 29);
    b3.tor(gold2, -0.02, 0.093, 0.312, 0.094, 7e-3, true, 44, 8);
    b3.ball(805728, -0.02, 0.093, 0.297, 0.092, 0.092, 0.022, 31);
  }, { roughness: 0.519 });
  const needle = group(hat, -0.02, 0.093, 0.323);
  built(needle, (b3) => {
    for (let j = 0; j < 4; j++) b3.in(0, 0, 0, 0, () => {
      b3.sheet(j % 2 ? 16768890 : 16775920, 8, 3, (x, y) => [0.041 * y * S3(x * pi3) + 0.011 * S3(x * pi3 / 2), 0.082 * x, 9e-3 * S3(x * pi3) * y]);
    }, j * pi3 / 2);
    b3.ball(red2, 0, 0, 0.013, 0.019, 0.018, 9e-3, 17);
  }, soft2);
  const wings2 = [];
  for (const s2 of [-1, 1]) {
    const h2 = group(body2, 0.238 * s2, 0.364, 0.013);
    const wool2 = built(h2, (b3) => {
      b3.ball(tea, 0, -0.116, 0, 0.094, 0.189, 0.113, 29);
      b3.cyl(peacock, 0, -0.165, 0, 0.085, 0.103, 0.189, 28);
      b3.cyl(gold2, 0, -0.243, 0, 0.11, 0.109, 0.033, 27);
      b3.ball(paw, 0, -0.327, 7e-3, 0.099, 0.115, 0.087, 27);
      b3.ball(paw, -0.021 * s2, -0.306, 0.076, 0.058, 0.065, 0.052, 22);
      for (let j = -1; j < 2; j++) b3.ball(paw, j * 0.054, -0.391, 0.011, 0.044, 0.073 - 0.014 * Math.abs(j), 0.063, 23);
    }, soft2);
    wings2.push(h2);
  }
  function act(t, q3, say, duet, hit2) {
    const call = wave(0.778, 1.674, 4.733, 5.521, q3), laugh = wave(5.34, 5.623, 6.269, 6.603, q3);
    const bend = wave(7.517, 8.665, 10.544, 11.376, q3);
    const open = ramp(8.733, 11.862, q3), lift = ramp(11.141, 13.446, q3);
    const g = call * 0.976;
    root.rotation.y = 0.771 - 0.408 * call - 0.392 * open + 0.12 * S3(t * 1.677);
    body2.rotation.z = -0.063 - 0.052 * call * S3(t * 9.54) + 0.093 * laugh + 0.051 * S3(t * 6) * duet;
    body2.rotation.x = -0.083 * call + 0.131 * bend + 0.071 * hit2;
    body2.position.y = 0.355 + 9e-3 * S3(3.136 * t) + laugh * 0.029 * S3(t * 14.196) + 0.02 * hit2;
    head.rotation.set(-0.287 * (1 - ramp(0.3, 3.613, q3)) - 0.046 - 0.071 * call + 0.139 * bend - 0.147 * lift + 0.036 * C4(t * 5.45), 0.139 - 0.113 * lift + 0.114 * S3(t * 2.039), 0.057 * S3(t * 3.35) + 0.096 * call + 0.043 * duet * S3(6.753 * t));
    const shut = wave(3.39, 3.514, 4.102, 4.227, q3) + laugh + wave(9.173, 9.302, 9.366, 9.474, q3) + wave(12.325, 12.501, 13.251, 13.471, q3) + pulse(q3 - 14.211, 0.073);
    for (const { s: s2, open: open2, pupil, wink } of eyes2) {
      open2.visible = shut < 0.462;
      wink.visible = !open2.visible;
      pupil.position.set(-0.012 * s2 + 5e-3 + 3e-3 * C4(q3 * 3.6), 6e-3 * (1 - ramp(1, 3.7, q3)) - 6e-3 * bend + 5e-3 * lift, 7e-3);
      open2.scale.y = 1 - 0.386 * shut;
    }
    smile2.visible = say < 0.125 && laugh < 0.5;
    speak.visible = !smile2.visible;
    speak.scale.set(1.09 - 0.131 * say, 0.47 + 0.834 * say + 0.4 * laugh, 1);
    tail.rotation.y = -0.282 + 0.32 * C4(t * 3.68);
    tail.rotation.z = 0.097 * S3(t * 3.622);
    for (const [j, h2] of wings2.entries()) {
      const s2 = j * 2 - 1;
      const hello = j ? 0 : call;
      h2.rotation.set(-0.383 - 0.12 * C4(t * 4.36 + s2) + 0.187 * hello - 0.474 * bend + (j ? 0.21 : -0.203) * duet - 0.14 * hit2, 0.165 * s2, s2 * (0.317 + 0.116 * C4(t * 4.84 + s2) + hello * (1.763 + 0.441 * S3(t * 11.274)) + 0.276 * laugh + (j ? 1.249 : 0.57) * duet + 0.401 * hit2));
      ends[j].rotation.set(0.647 + 0.127 * S3(t * 4.77), -0.293 - 0.247 * j + 0.087 * S3(t * 6.14), -0.031 + 0.417 * j + 0.181 * S3(t * 4.213 + j));
    }
    needle.rotation.z = -t * 2.224 - 0.91 * hit2;
    return lock(head, [0, -0.033, 0.238]);
  }
  return { root, head, body: body2, wings: wings2, act, boots };
}

// encore/cast.mjs
import * as T5 from "three";
var { sin, cos, PI: pi4, abs: abs4, max: max4, min: min4, exp: exp2, floor } = Math;
var headSphere = new T5.SphereGeometry(1, 48, 32);
var orb = new T5.SphereGeometry(1, 26, 18);
var up2 = V2(0, 1, 0);
function actor(parent, n) {
  const root = group(parent), g = residents[n - 1].make(), m = g.children.slice();
  root.add(g);
  const materials2 = /* @__PURE__ */ new Map();
  function finish4(mat4) {
    if (materials2.has(mat4)) return materials2.get(mat4);
    const copy = mat4.clone();
    const warm = mat4.color.getHex() === 16038457;
    copy.roughness = warm ? 0.271 : 0.515;
    copy.metalness = warm ? 0.19 : 0.018;
    copy.emissive.copy(copy.color).multiplyScalar(warm ? 0.33 : 0.212);
    copy.onBeforeCompile = (s2) => {
      s2.fragmentShader = s2.fragmentShader.replace("#include <opaque_fragment>", `
    float ridge = pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.4);
    vec3 N = inverseTransformDirection(normal,viewMatrix);
    outgoingLight += (vec3(.97,.66,.28)*max(0.,dot(N,vec3(-.73,.5,-.45)))+.29*vec3(.20,.72,.98))*ridge*.622;
    #include <opaque_fragment>`);
    };
    copy.customProgramCacheKey = () => "actor-shine-1";
    materials2.set(mat4, copy);
    return copy;
  }
  for (const o of m) {
    o.material = finish4(o.material);
    if (o.geometry.type === "SphereGeometry") o.geometry = o.scale.x >= 0.16 ? headSphere : orb;
    if (o.userData.detail) o.position.z += n === 22 ? 42e-4 : 33e-4;
  }
  const range2 = (i, j) => m.slice(i, j + 1);
  function pivot(x, y, z, kids) {
    const p2 = group(g, x, y, z);
    for (const child2 of kids) {
      child2.position.sub(p2.position);
      p2.add(child2);
    }
    return p2;
  }
  const eyes2 = (k, x, y, z, d) => [-1, 1].map((side, i) => {
    const gaze = range2(k + i * 5, k + i * 5 + 4);
    const eye3 = pivot(side * x, y, z, gaze);
    const pupil = gaze.slice(2).map((m2) => [m2, m2.position.clone()]);
    const [ax, ay, az] = gaze[0].position.toArray();
    const points2 = Array.from({ length: 11 }, (_, idx) => {
      let u2 = (idx - 5) * 0.2;
      const X = d * 1.317 * u2 + ax, Y = ay + d * (0.433 - 0.575 * u2 * u2), [rx, ry, rz, h2] = n === 9 ? [0.28, 0.27, 0.23, 1.04] : [0.48, 0.31, 0.34, 1.03];
      const surface2 = rz * Math.sqrt(1 - ((X + x * side) / rx) ** 2 - ((Y + y - h2) / ry) ** 2);
      return V2(X, Y, surface2 - z + 0.1209 * d);
    });
    const wink = mesh2(g, new T5.TubeGeometry(new T5.CatmullRomCurve3(points2), 16, 0.184 * d, 10, false), gaze[2].material);
    wink.position.copy(eye3.position);
    return { eye: eye3, pupil, side, d, wink };
  });
  return { root, g, m, pivot, range: range2, eyes: eyes2 };
}
function attention(eyes2, t, offset, glance, smile2 = 0) {
  const wave3 = abs4((t + offset + 1.97) % 3.94 - 1.97);
  const shut = max4(1 - ramp(0.022, 0.103, wave3), smile2);
  for (let { eye: eye3, pupil, d, side, wink } of eyes2) {
    wink.visible = shut > 0.494;
    eye3.visible = !wink.visible;
    eye3.scale.y = 1 - 0.661 * shut;
    eye3.rotation.z = side * 0.109 * shut;
    for (const [k, p2] of pupil) {
      k.position.copy(p2);
      k.position.x += d * 0.263 * glance;
      k.position.y += d * 0.064 * sin(t * 1.652);
    }
  }
}
function placeLink(m, a3, b3) {
  const dir = b3.clone().sub(a3);
  m.position.lerpVectors(a3, b3, 0.5);
  m.scale.y = dir.length();
  m.quaternion.setFromUnitVectors(up2, dir.normalize());
}
function impulse(q3, width = 0.24) {
  const r2 = (q3 % 1 + 1) % 1;
  return exp2(-r2 * r2 / (width * width)) + 0.137 * exp2(-((r2 - 0.36) ** 2) / 0.047);
}
function lily(parent) {
  const { root, g, m, pivot, range: range2, eyes: eyes2 } = actor(parent, 22);
  root.name = "\u6D77\u6708\u30EA\u30EA\u30D9\u30EB\u30FB\u30D9\u30EB";
  const sockets = eyes2(33, 0.18, 1.06, 0.316, 0.05);
  const hands = [-1, 1].map((s2, j) => {
    const h2 = pivot(s2 * 0.18, 0.812, 0.18, range2(48 + 5 * j, 52 + 5 * j));
    const bell2 = pivot(s2 * 0.33, 0.635, 0.25, range2(1, 0));
    for (const o of h2.children.slice(1)) {
      o.position.add(h2.position).sub(bell2.position);
      bell2.add(o);
    }
    bell2.position.sub(h2.position);
    h2.add(bell2);
    return { h: h2, bell: bell2, s: s2, j };
  });
  const ribbon2 = pivot(0.18, 1.278, -0.05, range2(46, 47));
  m[23].position.y -= 0.043;
  m[23].position.z -= 0.021;
  const grin = [];
  for (let i = 0; i <= 24; i++) {
    const a3 = pi4 * (i / 24), x = -cos(a3) * 0.0576, y = 0.964 - sin(a3) * 0.0479;
    const z = 0.34 * Math.sqrt(1 - (x / 0.48) ** 2 - ((y - 1.03) / 0.31) ** 2);
    grin.push(V2(x, y, z + 5e-3));
  }
  m[43].position.set(0, 0, 0);
  m[43].rotation.set(0, 0, 0);
  m[43].geometry = new T5.TubeGeometry(new T5.CatmullRomCurve3(grin), 24, 0.0107, 11, false);
  const mouth = group(g, 0, 0.935, 0.325);
  const lip = mesh2(mouth, headSphere, new T5.MeshStandardMaterial({ color: 4793411, roughness: 0.85 }));
  lip.scale.set(0.063, 0.046, 0.015);
  const tongue = mesh2(mouth, orb, new T5.MeshStandardMaterial({ color: 16744852 }), 0, -0.021, 8e-3);
  tongue.scale.set(0.044, 0.018, 0.012);
  const head = pivot(0, 0.824, 6e-3, [...range2(21, 32), ...sockets.flatMap((q3) => [q3.eye, q3.wink]), m[43], ...range2(44, 45), ribbon2, mouth, ...hands.map((a3) => a3.h)]);
  const hinges = [];
  for (let j = 0; j < 7; j++) {
    const a3 = j * 2 * pi4 / 7, x = sin(a3) * 0.24, z = cos(a3) * 0.16;
    hinges.push({ hi: m[3 * j], lo: m[3 * j + 1], knee: V2(x * 1.25, 0.31, z), hip: V2(x, 0.79, z).sub(head.position), ankle: V2(x * 1.55, 0.086, z + 0.08) });
  }
  const ripples = hinges.map(({ ankle }, j) => {
    const m2 = mesh2(g, new T5.RingGeometry(0.098, 0.113, 44), new T5.MeshBasicMaterial({ color: [16758345, 5040606, 16743009][j % 3], transparent: true, depthWrite: false, blending: T5.AdditiveBlending }), ankle.x, 0.0132, ankle.z);
    m2.rotation.x = -pi4 * 0.5;
    return m2;
  });
  const tip = V2(), elbow = V2();
  return { root, hands, ribbon: ribbon2, head, perform(c, notes) {
    const t = c.at, say = c.say ?? 0, intro = c.name === "hello", farewell = c.name === "see";
    const play = c.play ?? 0;
    const phase = (c.bars + 0.012) / 0.36, small = sin(phase * pi4), motion = sin(2.163 * t);
    const bob = sin(t * 4.01) * 0.011 + play * (0.041 * small + 0.021 * (notes.bass - 0.55));
    head.position.set(0.046 * play * sin(t * 3.19), 0.825 + bob + say * 0.026, 6e-3 + 0.022 * say);
    head.rotation.set(-0.036 + 0.026 * motion + 0.047 * say + 0.054 * small * play, 0.086 * sin(t * 1.417) + 0.087 * play * sin(t * 0.94), 0.043 * motion + 0.064 * small * play);
    ribbon2.rotation.z = 0.09 * sin(t * 4.2) + 0.11 * bob / 0.072;
    const look3 = c.look ?? 0.51 + 0.24 * cos(t * 1.18) + 0.27 * sin(t * 3.7);
    head.rotation.x += c.tilt ?? 0;
    head.rotation.y += c.turn ?? 0;
    head.rotation.z += c.lean ?? 0;
    attention(sockets, t, 1.55, look3, c.smile ?? (farewell ? 0.99 * ramp(0.48, 0.7, c.lin) * (1 - ramp(0.8, 0.99, c.lin)) : 0));
    mouth.visible = say >= 0.155;
    mouth.scale.set(1.02 - 0.134 * say, 0.37 + 0.797 * say, 1);
    m[43].visible = say < 0.155;
    m[43].scale.x = 0.982 + 0.076 * play * small;
    for (const { h: h2, bell: bell2, s: s2, j } of hands) {
      const strike = impulse(phase * 0.5 + 0.5 * j, 0.183);
      const k = j ? notes.right : notes.left;
      const wave3 = j === 1 && c.wave != null ? c.wave : (intro || farewell) && j === 1 ? ramp(0, 0.218, c.lin) * (1 - ramp(0.812, 1, c.lin)) : 0;
      h2.rotation.z = s2 * (0.249 + 0.126 * sin(t * 4.096 + s2) + play * (0.39 + 0.868 * strike + 0.35 * k) + wave3 * (1.182 + 0.244 * sin(t * 13)));
      h2.position.x = s2 * (0.18 + 0.053 * wave3);
      h2.rotation.x = -0.311 - play * (0.23 + 0.111 * small) - wave3 * 0.408;
      bell2.rotation.z = s2 * (0.172 + 0.164 * sin(5.37 * t + s2) + strike * 0.252 * play + 0.38 * wave3 * sin(t * 11 + 1.1));
      bell2.rotation.x = -0.053 + 0.122 * sin(t * 4.8 + 0.42 * j);
    }
    head.updateMatrix();
    for (const [i, h2] of hinges.entries()) {
      const pulse2 = ((phase * 0.49 + 5 - i / 7) % 1 + 1) % 1;
      const pulseLamp = ripples[i];
      pulseLamp.scale.setScalar(0.72 + pulse2 * 1.211);
      pulseLamp.material.opacity = play * (0.018 + 1.478 * ramp(0, 0.075, pulse2) * (1 - ramp(0.08, 0.392, pulse2)));
      pulseLamp.visible = pulseLamp.material.opacity > 0.028;
      tip.copy(h2.hip).applyMatrix4(head.matrix);
      elbow.copy(h2.knee);
      elbow.x += 0.016 * sin(t * 5.6 + i) + tip.x * 0.064;
      elbow.y += 0.34 * bob;
      elbow.z += 0.016 * cos(t * 4.8 + i);
      placeLink(h2.hi, elbow, tip);
      placeLink(h2.lo, h2.ankle, elbow);
    }
  } };
}

// night/lips.json
var lips_default = [
  {
    who: "T",
    at: 0.665021,
    hz: 60,
    env: [
      0,
      9e-3,
      0.048,
      0.13,
      0.201,
      0.23,
      0.248,
      0.273,
      0.301,
      0.328,
      0.345,
      0.332,
      0.317,
      0.451,
      0.732,
      0.907,
      0.95,
      0.932,
      0.84,
      0.762,
      0.824,
      0.926,
      0.953,
      0.926,
      0.863,
      0.755,
      0.611,
      0.459,
      0.359,
      0.34,
      0.364,
      0.397,
      0.428,
      0.433,
      0.369,
      0.245,
      0.12,
      0.038,
      6e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      6e-3,
      0.065,
      0.314,
      0.714,
      0.947,
      0.995,
      0.997,
      0.986,
      0.967,
      0.96,
      0.965,
      0.964,
      0.966,
      0.967,
      0.976,
      0.972,
      0.962,
      0.969,
      0.977,
      0.969,
      0.923,
      0.838,
      0.716,
      0.533,
      0.335,
      0.221,
      0.222,
      0.329,
      0.546,
      0.781,
      0.918,
      0.974,
      0.993,
      0.997,
      0.994,
      0.978,
      0.922,
      0.797,
      0.639,
      0.534,
      0.508,
      0.569,
      0.702,
      0.738,
      0.607,
      0.555,
      0.703,
      0.827,
      0.775,
      0.629,
      0.475,
      0.312,
      0.15,
      0.054,
      0.063,
      0.143,
      0.201,
      0.179,
      0.101,
      0.102,
      0.28,
      0.564,
      0.739,
      0.705,
      0.592,
      0.524,
      0.447,
      0.328,
      0.239,
      0.188,
      0.14,
      0.085,
      0.037,
      0.011,
      2e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "L",
    at: 4.092,
    hz: 60,
    env: [
      0,
      0.037,
      0.194,
      0.502,
      0.763,
      0.891,
      0.945,
      0.959,
      0.951,
      0.953,
      0.951,
      0.938,
      0.92,
      0.895,
      0.839,
      0.792,
      0.814,
      0.855,
      0.879,
      0.908,
      0.942,
      0.953,
      0.944,
      0.923,
      0.892,
      0.847,
      0.773,
      0.666,
      0.536,
      0.38,
      0.211,
      0.083,
      0.034,
      0.049,
      0.079,
      0.099,
      0.107,
      0.108,
      0.101,
      0.09,
      0.079,
      0.066,
      0.05,
      0.034,
      0.02,
      8e-3,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      8e-3,
      0.045,
      0.124,
      0.199,
      0.255,
      0.374,
      0.565,
      0.676,
      0.697,
      0.714,
      0.754,
      0.79,
      0.821,
      0.878,
      0.936,
      0.935,
      0.844,
      0.606,
      0.288,
      0.089,
      0.088,
      0.289,
      0.586,
      0.756,
      0.792,
      0.767,
      0.626,
      0.443,
      0.515,
      0.782,
      0.937,
      0.955,
      0.887,
      0.736,
      0.586,
      0.512,
      0.508,
      0.555,
      0.593,
      0.504,
      0.286,
      0.103,
      0.054,
      0.174,
      0.471,
      0.78,
      0.927,
      0.95,
      0.899,
      0.82,
      0.843,
      0.937,
      0.989,
      0.999,
      1,
      1,
      1,
      0.995,
      0.968,
      0.891,
      0.774,
      0.639,
      0.49,
      0.374,
      0.355,
      0.403,
      0.439,
      0.411,
      0.29,
      0.127,
      0.032,
      0.031,
      0.164,
      0.467,
      0.783,
      0.945,
      0.954,
      0.81,
      0.538,
      0.384,
      0.515,
      0.728,
      0.797,
      0.655,
      0.415,
      0.425,
      0.729,
      0.934,
      0.92,
      0.726,
      0.411,
      0.151,
      0.045,
      0.089,
      0.297,
      0.616,
      0.854,
      0.845,
      0.598,
      0.33,
      0.279,
      0.475,
      0.752,
      0.912,
      0.925,
      0.817,
      0.693,
      0.723,
      0.841,
      0.849,
      0.697,
      0.413,
      0.161,
      0.109,
      0.333,
      0.691,
      0.863,
      0.876,
      0.856,
      0.798,
      0.73,
      0.744,
      0.807,
      0.837,
      0.852,
      0.875,
      0.886,
      0.882,
      0.869,
      0.851,
      0.833,
      0.813,
      0.794,
      0.772,
      0.722,
      0.63,
      0.497,
      0.334,
      0.169,
      0.056,
      0.011,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 8.193,
    hz: 60,
    env: [
      0,
      0.333,
      0.682,
      0.931,
      0.993,
      0.999,
      0.997,
      0.972,
      0.869,
      0.622,
      0.353,
      0.356,
      0.614,
      0.826,
      0.869,
      0.823,
      0.72,
      0.595,
      0.564,
      0.633,
      0.722,
      0.768,
      0.747,
      0.682,
      0.608,
      0.555,
      0.505,
      0.411,
      0.28,
      0.167,
      0.115,
      0.101,
      0.076,
      0.032,
      6e-3,
      1e-3,
      0.012,
      0.091,
      0.351,
      0.702,
      0.869,
      0.91,
      0.944,
      0.94,
      0.88,
      0.744,
      0.533,
      0.408,
      0.511,
      0.721,
      0.822,
      0.816,
      0.786,
      0.755,
      0.717,
      0.685,
      0.697,
      0.786,
      0.91,
      0.958,
      0.942,
      0.946,
      0.97,
      0.958,
      0.926,
      0.925,
      0.901,
      0.799,
      0.612,
      0.357,
      0.138,
      0.034,
      6e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      3e-3,
      0.043,
      0.237,
      0.568,
      0.758,
      0.78,
      0.797,
      0.824,
      0.821,
      0.77,
      0.687,
      0.641,
      0.676,
      0.739,
      0.791,
      0.807,
      0.777,
      0.744,
      0.76,
      0.844,
      0.939,
      0.986,
      0.997,
      0.983,
      0.916,
      0.767,
      0.557,
      0.317,
      0.113,
      0.02,
      2e-3,
      0.014,
      0.096,
      0.339,
      0.657,
      0.837,
      0.9,
      0.918,
      0.879,
      0.803,
      0.669,
      0.432,
      0.172,
      0.035,
      4e-3,
      0,
      0,
      0,
      1e-3,
      6e-3,
      0.028,
      0.064,
      0.09,
      0.097,
      0.081,
      0.046,
      0.015,
      3e-3,
      1e-3,
      0.014,
      0.088,
      0.281,
      0.571,
      0.836,
      0.928,
      0.913,
      0.922,
      0.93,
      0.916,
      0.887,
      0.75,
      0.452,
      0.158,
      0.026,
      4e-3,
      0.032,
      0.19,
      0.524,
      0.838,
      0.966,
      0.953,
      0.875,
      0.768,
      0.676,
      0.68,
      0.756,
      0.835,
      0.894,
      0.942,
      0.967,
      0.954,
      0.884,
      0.751,
      0.636,
      0.605,
      0.64,
      0.669,
      0.6,
      0.397,
      0.167,
      0.042,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 11.758,
    hz: 60,
    env: [
      0,
      0.037,
      0.112,
      0.261,
      0.5,
      0.769,
      0.867,
      0.742,
      0.541,
      0.438,
      0.411,
      0.408,
      0.423,
      0.451,
      0.485,
      0.555,
      0.704,
      0.814,
      0.75,
      0.508,
      0.277,
      0.308,
      0.585,
      0.821,
      0.877,
      0.882,
      0.892,
      0.839,
      0.699,
      0.552,
      0.502,
      0.531,
      0.585,
      0.654,
      0.729,
      0.782,
      0.814,
      0.837,
      0.849,
      0.835,
      0.791,
      0.721,
      0.632,
      0.508,
      0.322,
      0.128,
      0.027,
      5e-3,
      0.015,
      0.034,
      0.042,
      0.032,
      0.016,
      5e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2e-3,
      0.016,
      0.066,
      0.156,
      0.226,
      0.198,
      0.093,
      0.024,
      0.044,
      0.235,
      0.599,
      0.874,
      0.953,
      0.938,
      0.864,
      0.646,
      0.314,
      0.087,
      0.015,
      0.018,
      0.094,
      0.261,
      0.492,
      0.71,
      0.72,
      0.527,
      0.337,
      0.356,
      0.626,
      0.884,
      0.982,
      0.993,
      0.954,
      0.798,
      0.501,
      0.208,
      0.051,
      9e-3,
      0.036,
      0.204,
      0.547,
      0.846,
      0.962,
      0.985,
      0.977,
      0.886,
      0.638,
      0.314,
      0.094,
      0.025,
      0.033,
      0.056,
      0.062,
      0.042,
      0.017,
      4e-3,
      0,
      0,
      0,
      0,
      1e-3,
      0.018,
      0.107,
      0.289,
      0.457,
      0.574,
      0.716,
      0.849,
      0.877,
      0.749,
      0.475,
      0.188,
      0.04,
      5e-3,
      0,
      0,
      7e-3,
      0.071,
      0.324,
      0.715,
      0.94,
      0.987,
      0.978,
      0.944,
      0.877,
      0.732,
      0.562,
      0.494,
      0.444,
      0.289,
      0.107,
      0.023,
      0.057,
      0.289,
      0.679,
      0.91,
      0.919,
      0.786,
      0.507,
      0.199,
      0.04,
      0.016,
      0.093,
      0.361,
      0.737,
      0.922,
      0.876,
      0.695,
      0.501,
      0.525,
      0.763,
      0.925,
      0.954,
      0.927,
      0.847,
      0.69,
      0.541,
      0.503,
      0.547,
      0.679,
      0.869,
      0.976,
      0.998,
      1,
      1,
      0.998,
      0.982,
      0.934,
      0.842,
      0.723,
      0.605,
      0.516,
      0.477,
      0.485,
      0.522,
      0.593,
      0.703,
      0.81,
      0.839,
      0.769,
      0.685,
      0.639,
      0.613,
      0.562,
      0.46,
      0.339,
      0.246,
      0.194,
      0.169,
      0.158,
      0.139,
      0.092,
      0.035,
      6e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 15.706604,
    hz: 60,
    env: [
      0,
      0.023,
      0.126,
      0.336,
      0.531,
      0.635,
      0.683,
      0.715,
      0.727,
      0.68,
      0.548,
      0.403,
      0.324,
      0.269,
      0.202,
      0.147,
      0.114,
      0.104,
      0.124,
      0.193,
      0.373,
      0.662,
      0.885,
      0.953,
      0.924,
      0.842,
      0.75,
      0.681,
      0.676,
      0.742,
      0.818,
      0.867,
      0.897,
      0.932,
      0.959,
      0.951,
      0.931,
      0.923,
      0.853,
      0.639,
      0.355,
      0.139,
      0.035,
      5e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      6e-3,
      0.036,
      0.117,
      0.23,
      0.319,
      0.313,
      0.192,
      0.064,
      0.013,
      0.036,
      0.207,
      0.553,
      0.856,
      0.977,
      0.998,
      0.996,
      0.976,
      0.904,
      0.737,
      0.518,
      0.373,
      0.359,
      0.493,
      0.737,
      0.923,
      0.989,
      0.995,
      0.975,
      0.923,
      0.851,
      0.821,
      0.841,
      0.786,
      0.599,
      0.335,
      0.118,
      0.023,
      5e-3,
      0.034,
      0.193,
      0.504,
      0.766,
      0.893,
      0.96,
      0.984,
      0.964,
      0.91,
      0.816,
      0.648,
      0.42,
      0.234,
      0.136,
      0.077,
      0.032,
      8e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "A",
    at: 20.181,
    hz: 60,
    env: [
      0,
      0.172,
      0.271,
      0.365,
      0.383,
      0.37,
      0.466,
      0.701,
      0.872,
      0.844,
      0.716,
      0.658,
      0.699,
      0.81,
      0.923,
      0.973,
      0.987,
      0.995,
      0.989,
      0.948,
      0.874,
      0.836,
      0.875,
      0.935,
      0.962,
      0.971,
      0.958,
      0.929,
      0.894,
      0.828,
      0.706,
      0.562,
      0.429,
      0.301,
      0.173,
      0.069,
      0.016,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.01,
      0.039,
      0.107,
      0.291,
      0.614,
      0.876,
      0.951,
      0.894,
      0.758,
      0.591,
      0.477,
      0.417,
      0.37,
      0.325,
      0.305,
      0.418,
      0.695,
      0.911,
      0.954,
      0.812,
      0.513,
      0.26,
      0.156,
      0.128,
      0.11,
      0.177,
      0.436,
      0.777,
      0.944,
      0.907,
      0.734,
      0.593,
      0.689,
      0.868,
      0.925,
      0.888,
      0.828,
      0.763,
      0.719,
      0.732,
      0.767,
      0.791,
      0.814,
      0.853,
      0.896,
      0.911,
      0.89,
      0.83,
      0.693,
      0.444,
      0.172,
      0.033,
      3e-3,
      2e-3,
      0.03,
      0.177,
      0.491,
      0.784,
      0.885,
      0.866,
      0.83,
      0.792,
      0.748,
      0.753,
      0.821,
      0.868,
      0.877,
      0.886,
      0.917,
      0.958,
      0.988,
      0.998,
      1,
      0.995,
      0.969,
      0.898,
      0.799,
      0.732,
      0.735,
      0.764,
      0.774,
      0.765,
      0.732,
      0.648,
      0.488,
      0.347,
      0.453,
      0.756,
      0.929,
      0.927,
      0.878,
      0.833,
      0.79,
      0.753,
      0.728,
      0.707,
      0.653,
      0.53,
      0.355,
      0.195,
      0.131,
      0.255,
      0.497,
      0.641,
      0.675,
      0.678,
      0.658,
      0.581,
      0.444,
      0.349,
      0.34,
      0.363,
      0.384,
      0.394,
      0.386,
      0.349,
      0.287,
      0.223,
      0.159,
      0.088,
      0.03,
      5e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "T",
    at: 24.51325,
    hz: 60,
    env: [
      0,
      0.046,
      0.24,
      0.609,
      0.888,
      0.972,
      0.948,
      0.873,
      0.792,
      0.75,
      0.762,
      0.79,
      0.805,
      0.814,
      0.818,
      0.809,
      0.788,
      0.772,
      0.772,
      0.779,
      0.766,
      0.716,
      0.632,
      0.511,
      0.342,
      0.178,
      0.074,
      0.023,
      4e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      4e-3,
      0.043,
      0.224,
      0.551,
      0.797,
      0.887,
      0.913,
      0.938,
      0.966,
      0.981,
      0.991,
      0.998,
      1,
      1,
      1,
      0.999,
      0.99,
      0.942,
      0.84,
      0.747,
      0.747,
      0.826,
      0.872,
      0.868,
      0.853,
      0.821,
      0.773,
      0.731,
      0.699,
      0.676,
      0.671,
      0.676,
      0.673,
      0.658,
      0.643,
      0.658,
      0.737,
      0.849,
      0.916,
      0.959,
      0.967,
      0.917,
      0.861,
      0.861,
      0.893,
      0.906,
      0.879,
      0.808,
      0.628,
      0.349,
      0.177,
      0.205,
      0.333,
      0.49,
      0.58,
      0.558,
      0.473,
      0.393,
      0.363,
      0.37,
      0.385,
      0.421,
      0.457,
      0.444,
      0.396,
      0.34,
      0.267,
      0.168,
      0.078,
      0.026,
      5e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "F",
    at: 35.976937,
    hz: 60,
    env: [
      0,
      0.01,
      0.063,
      0.225,
      0.468,
      0.658,
      0.746,
      0.758,
      0.703,
      0.615,
      0.57,
      0.582,
      0.625,
      0.726,
      0.872,
      0.967,
      0.99,
      0.971,
      0.946,
      0.959,
      0.986,
      0.998,
      1,
      1,
      1,
      1,
      0.998,
      0.994,
      0.984,
      0.964,
      0.939,
      0.908,
      0.882,
      0.876,
      0.883,
      0.859,
      0.734,
      0.521,
      0.367,
      0.331,
      0.343,
      0.356,
      0.363,
      0.361,
      0.352,
      0.346,
      0.346,
      0.384,
      0.523,
      0.73,
      0.868,
      0.896,
      0.877,
      0.867,
      0.874,
      0.881,
      0.875,
      0.867,
      0.881,
      0.9,
      0.882,
      0.821,
      0.733,
      0.644,
      0.597,
      0.564,
      0.461,
      0.291,
      0.171,
      0.123,
      0.099,
      0.07,
      0.038,
      0.013,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      3e-3,
      0.021,
      0.08,
      0.172,
      0.263,
      0.386,
      0.549,
      0.668,
      0.725,
      0.765,
      0.8,
      0.808,
      0.768,
      0.742,
      0.744,
      0.734,
      0.711,
      0.69,
      0.681,
      0.719,
      0.797,
      0.862,
      0.901,
      0.892,
      0.856,
      0.793,
      0.681,
      0.563,
      0.545,
      0.626,
      0.696,
      0.731,
      0.766,
      0.818,
      0.885,
      0.911,
      0.797,
      0.57,
      0.398,
      0.337,
      0.343,
      0.43,
      0.629,
      0.857,
      0.97,
      0.966,
      0.874,
      0.708,
      0.565,
      0.549,
      0.644,
      0.771,
      0.864,
      0.921,
      0.955,
      0.908,
      0.737,
      0.587,
      0.657,
      0.837,
      0.946,
      0.978,
      0.956,
      0.883,
      0.817,
      0.81,
      0.826,
      0.821,
      0.831,
      0.888,
      0.958,
      0.992,
      0.995,
      0.964,
      0.841,
      0.607,
      0.374,
      0.239,
      0.175,
      0.121,
      0.068,
      0.033,
      0.016,
      9e-3,
      5e-3,
      3e-3,
      1e-3,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 40.054,
    hz: 60,
    env: [
      0,
      0.515,
      0.781,
      0.959,
      0.997,
      1,
      0.997,
      0.973,
      0.857,
      0.597,
      0.299,
      0.112,
      0.034,
      8e-3,
      6e-3,
      0.013,
      0.015,
      0.013,
      0.01,
      7e-3,
      5e-3,
      4e-3,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      6e-3,
      0.054,
      0.252,
      0.58,
      0.808,
      0.91,
      0.952,
      0.896,
      0.673,
      0.358,
      0.193,
      0.326,
      0.637,
      0.867,
      0.936,
      0.942,
      0.927,
      0.852,
      0.667,
      0.463,
      0.382,
      0.391,
      0.436,
      0.546,
      0.696,
      0.771,
      0.738,
      0.646,
      0.564,
      0.526,
      0.574,
      0.731,
      0.88,
      0.929,
      0.935,
      0.88,
      0.698,
      0.435,
      0.192,
      0.069,
      0.032,
      0.012,
      2e-3,
      1e-3,
      0.015,
      0.103,
      0.358,
      0.699,
      0.9,
      0.947,
      0.931,
      0.909,
      0.904,
      0.863,
      0.722,
      0.576,
      0.538,
      0.642,
      0.792,
      0.874,
      0.912,
      0.936,
      0.931,
      0.892,
      0.821,
      0.756,
      0.727,
      0.679,
      0.51,
      0.249,
      0.069,
      0.01,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 42.982,
    hz: 60,
    env: [
      0,
      0.815,
      0.845,
      0.879,
      0.884,
      0.833,
      0.707,
      0.53,
      0.391,
      0.359,
      0.434,
      0.61,
      0.823,
      0.939,
      0.902,
      0.759,
      0.619,
      0.515,
      0.447,
      0.441,
      0.504,
      0.599,
      0.66,
      0.67,
      0.669,
      0.72,
      0.795,
      0.821,
      0.843,
      0.897,
      0.942,
      0.964,
      0.978,
      0.992,
      0.998,
      0.989,
      0.935,
      0.813,
      0.68,
      0.592,
      0.501,
      0.37,
      0.251,
      0.175,
      0.123,
      0.081,
      0.047,
      0.023,
      9e-3,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      7e-3,
      0.052,
      0.195,
      0.396,
      0.517,
      0.56,
      0.608,
      0.674,
      0.745,
      0.826,
      0.889,
      0.873,
      0.753,
      0.549,
      0.347,
      0.238,
      0.268,
      0.467,
      0.748,
      0.932,
      0.991,
      0.998,
      0.985,
      0.905,
      0.698,
      0.41,
      0.19,
      0.197,
      0.435,
      0.704,
      0.838,
      0.896,
      0.935,
      0.889,
      0.751,
      0.632,
      0.597,
      0.598,
      0.582,
      0.573,
      0.597,
      0.638,
      0.656,
      0.651,
      0.65,
      0.682,
      0.751,
      0.833,
      0.9,
      0.944,
      0.947,
      0.889,
      0.794,
      0.667,
      0.483,
      0.303,
      0.188,
      0.12,
      0.066,
      0.026,
      6e-3,
      1e-3,
      0,
      0,
      0
    ]
  },
  {
    who: "T",
    at: 46.095687,
    hz: 60,
    env: [
      0,
      0.035,
      0.186,
      0.483,
      0.736,
      0.848,
      0.859,
      0.822,
      0.751,
      0.648,
      0.541,
      0.48,
      0.497,
      0.554,
      0.629,
      0.683,
      0.682,
      0.69,
      0.796,
      0.926,
      0.984,
      0.978,
      0.94,
      0.911,
      0.92,
      0.943,
      0.969,
      0.989,
      0.989,
      0.983,
      0.985,
      0.988,
      0.99,
      0.976,
      0.941,
      0.909,
      0.891,
      0.871,
      0.826,
      0.743,
      0.599,
      0.384,
      0.165,
      0.041,
      5e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2e-3,
      0.026,
      0.15,
      0.412,
      0.677,
      0.821,
      0.854,
      0.847,
      0.847,
      0.85,
      0.844,
      0.861,
      0.888,
      0.911,
      0.938,
      0.936,
      0.897,
      0.863,
      0.849,
      0.835,
      0.803,
      0.765,
      0.725,
      0.677,
      0.632,
      0.6,
      0.543,
      0.453,
      0.392,
      0.383,
      0.422,
      0.507,
      0.612,
      0.728,
      0.831,
      0.877,
      0.868,
      0.835,
      0.813,
      0.82,
      0.835,
      0.836,
      0.817,
      0.73,
      0.565,
      0.423,
      0.448,
      0.672,
      0.889,
      0.945,
      0.836,
      0.567,
      0.26,
      0.146,
      0.308,
      0.625,
      0.878,
      0.962,
      0.89,
      0.66,
      0.421,
      0.472,
      0.767,
      0.956,
      0.992,
      0.985,
      0.953,
      0.891,
      0.838,
      0.84,
      0.886,
      0.907,
      0.879,
      0.826,
      0.749,
      0.652,
      0.55,
      0.469,
      0.434,
      0.415,
      0.388,
      0.35,
      0.292,
      0.228,
      0.171,
      0.125,
      0.089,
      0.059,
      0.037,
      0.021,
      9e-3,
      2e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 49.017,
    hz: 60,
    env: [
      0,
      0.214,
      0.448,
      0.616,
      0.624,
      0.513,
      0.303,
      0.118,
      0.03,
      8e-3,
      0.021,
      0.062,
      0.115,
      0.195,
      0.326,
      0.461,
      0.547,
      0.572,
      0.53,
      0.454,
      0.48,
      0.658,
      0.828,
      0.841,
      0.789,
      0.791,
      0.823,
      0.792,
      0.662,
      0.521,
      0.51,
      0.59,
      0.66,
      0.703,
      0.719,
      0.705,
      0.698,
      0.713,
      0.726,
      0.699,
      0.601,
      0.489,
      0.412,
      0.312,
      0.172,
      0.058,
      0.01,
      3e-3,
      0.012,
      0.026,
      0.028,
      0.017,
      6e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      5e-3,
      0.022,
      0.064,
      0.137,
      0.267,
      0.514,
      0.777,
      0.81,
      0.577,
      0.287,
      0.168,
      0.327,
      0.659,
      0.9,
      0.963,
      0.925,
      0.847,
      0.717,
      0.498,
      0.279,
      0.193,
      0.208,
      0.25,
      0.293,
      0.364,
      0.51,
      0.648,
      0.645,
      0.488,
      0.278,
      0.128,
      0.086,
      0.137,
      0.291,
      0.558,
      0.818,
      0.956,
      0.993,
      0.987,
      0.914,
      0.716,
      0.474,
      0.343,
      0.276,
      0.205,
      0.193,
      0.368,
      0.677,
      0.824,
      0.712,
      0.427,
      0.151,
      0.03,
      0.04,
      0.168,
      0.42,
      0.701,
      0.901,
      0.97,
      0.912,
      0.751,
      0.616,
      0.657,
      0.816,
      0.933,
      0.932,
      0.847,
      0.765,
      0.71,
      0.671,
      0.636,
      0.565,
      0.432,
      0.263,
      0.115,
      0.031,
      5e-3,
      0.011,
      0.08,
      0.312,
      0.668,
      0.907,
      0.956,
      0.864,
      0.652,
      0.45,
      0.483,
      0.725,
      0.92,
      0.975,
      0.916,
      0.776,
      0.679,
      0.706,
      0.772,
      0.816,
      0.849,
      0.879,
      0.881,
      0.86,
      0.836,
      0.786,
      0.666,
      0.509,
      0.381,
      0.298,
      0.261,
      0.234,
      0.157,
      0.073,
      0.023,
      4e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "D",
    at: 56.207833,
    hz: 60,
    env: [
      0,
      0.027,
      0.157,
      0.459,
      0.784,
      0.949,
      0.973,
      0.931,
      0.837,
      0.684,
      0.569,
      0.629,
      0.803,
      0.921,
      0.955,
      0.931,
      0.818,
      0.56,
      0.25,
      0.1,
      0.23,
      0.576,
      0.852,
      0.921,
      0.863,
      0.725,
      0.537,
      0.398,
      0.358,
      0.386,
      0.504,
      0.719,
      0.894,
      0.964,
      0.971,
      0.954,
      0.918,
      0.877,
      0.85,
      0.836,
      0.822,
      0.792,
      0.732,
      0.641,
      0.537,
      0.418,
      0.275,
      0.142,
      0.05,
      0.01,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      5e-3,
      0.024,
      0.098,
      0.264,
      0.489,
      0.723,
      0.897,
      0.962,
      0.967,
      0.977,
      0.974,
      0.951,
      0.918,
      0.828,
      0.634,
      0.381,
      0.164,
      0.05,
      0.043,
      0.114,
      0.194,
      0.197,
      0.118,
      0.045,
      0.065,
      0.269,
      0.628,
      0.89,
      0.956,
      0.903,
      0.717,
      0.387,
      0.131,
      0.114,
      0.342,
      0.668,
      0.835,
      0.798,
      0.657,
      0.548,
      0.567,
      0.674,
      0.766,
      0.816,
      0.814,
      0.733,
      0.617,
      0.572,
      0.576,
      0.616,
      0.736,
      0.891,
      0.971,
      0.991,
      0.989,
      0.941,
      0.796,
      0.574,
      0.383,
      0.299,
      0.291,
      0.286,
      0.254,
      0.236,
      0.291,
      0.402,
      0.54,
      0.722,
      0.885,
      0.881,
      0.657,
      0.346,
      0.14,
      0.044,
      8e-3,
      1e-3,
      8e-3,
      0.073,
      0.327,
      0.722,
      0.949,
      0.996,
      0.998,
      0.993,
      0.984,
      0.958,
      0.857,
      0.697,
      0.583,
      0.497,
      0.387,
      0.357,
      0.52,
      0.782,
      0.91,
      0.911,
      0.883,
      0.842,
      0.796,
      0.766,
      0.745,
      0.738,
      0.739,
      0.707,
      0.661,
      0.656,
      0.701,
      0.751,
      0.801,
      0.825,
      0.823,
      0.831,
      0.843,
      0.832,
      0.823,
      0.832,
      0.843,
      0.769,
      0.54,
      0.278,
      0.127,
      0.059,
      0.021,
      4e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "L",
    at: 60.206,
    hz: 60,
    env: [
      0,
      0.046,
      0.24,
      0.609,
      0.889,
      0.983,
      0.988,
      0.957,
      0.894,
      0.8,
      0.708,
      0.684,
      0.708,
      0.687,
      0.596,
      0.487,
      0.409,
      0.419,
      0.509,
      0.606,
      0.725,
      0.858,
      0.927,
      0.928,
      0.899,
      0.876,
      0.857,
      0.853,
      0.901,
      0.956,
      0.931,
      0.773,
      0.53,
      0.346,
      0.26,
      0.206,
      0.158,
      0.115,
      0.074,
      0.033,
      9e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.02,
      0.107,
      0.242,
      0.316,
      0.357,
      0.391,
      0.389,
      0.303,
      0.155,
      0.059,
      0.108,
      0.372,
      0.732,
      0.915,
      0.953,
      0.948,
      0.835,
      0.536,
      0.207,
      0.053,
      0.063,
      0.149,
      0.24,
      0.31,
      0.393,
      0.547,
      0.752,
      0.893,
      0.913,
      0.861,
      0.795,
      0.745,
      0.719,
      0.701,
      0.675,
      0.638,
      0.596,
      0.553,
      0.506,
      0.461,
      0.424,
      0.399,
      0.38,
      0.334,
      0.236,
      0.115,
      0.034,
      5e-3,
      0,
      0,
      1e-3,
      0.021,
      0.13,
      0.38,
      0.657,
      0.823,
      0.897,
      0.937,
      0.949,
      0.919,
      0.881,
      0.867,
      0.821,
      0.644,
      0.362,
      0.137,
      0.045,
      0.093,
      0.322,
      0.645,
      0.802,
      0.731,
      0.577,
      0.484,
      0.525,
      0.688,
      0.858,
      0.959,
      0.994,
      1,
      1,
      1,
      1,
      0.995,
      0.975,
      0.942,
      0.895,
      0.782,
      0.604,
      0.405,
      0.237,
      0.152,
      0.123,
      0.108,
      0.096,
      0.081,
      0.062,
      0.039,
      0.018,
      5e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 63.481,
    hz: 60,
    env: [
      0,
      0.051,
      0.097,
      0.114,
      0.104,
      0.106,
      0.151,
      0.316,
      0.611,
      0.841,
      0.908,
      0.905,
      0.876,
      0.812,
      0.665,
      0.48,
      0.48,
      0.69,
      0.897,
      0.984,
      0.999,
      0.999,
      0.984,
      0.89,
      0.62,
      0.264,
      0.058,
      7e-3,
      4e-3,
      0.011,
      0.02,
      0.02,
      0.013,
      5e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      3e-3,
      0.041,
      0.231,
      0.593,
      0.88,
      0.977,
      0.972,
      0.944,
      0.923,
      0.796,
      0.482,
      0.171,
      0.031,
      3e-3,
      0,
      0,
      3e-3,
      0.048,
      0.264,
      0.649,
      0.913,
      0.987,
      0.989,
      0.974,
      0.951,
      0.922,
      0.919,
      0.943,
      0.922,
      0.769,
      0.497,
      0.237,
      0.079,
      0.017,
      4e-3,
      0.036,
      0.209,
      0.555,
      0.845,
      0.907,
      0.814,
      0.73,
      0.734,
      0.807,
      0.898,
      0.957,
      0.976,
      0.928,
      0.776,
      0.559,
      0.345,
      0.172,
      0.066,
      0.02,
      5e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.02,
      0.113,
      0.304,
      0.478,
      0.532,
      0.433,
      0.243,
      0.096,
      0.026,
      4e-3,
      1e-3,
      6e-3,
      0.034,
      0.093,
      0.182,
      0.331,
      0.543,
      0.689,
      0.628,
      0.396,
      0.206,
      0.152,
      0.245,
      0.481,
      0.689,
      0.75,
      0.773,
      0.825,
      0.879,
      0.908,
      0.911,
      0.908,
      0.893,
      0.877,
      0.907,
      0.946,
      0.943,
      0.919,
      0.903,
      0.903,
      0.873,
      0.754,
      0.605,
      0.486,
      0.36,
      0.243,
      0.181,
      0.164,
      0.189,
      0.311,
      0.544,
      0.771,
      0.903,
      0.924,
      0.902,
      0.881,
      0.8,
      0.637,
      0.507,
      0.495,
      0.547,
      0.591,
      0.632,
      0.736,
      0.884,
      0.932,
      0.836,
      0.65,
      0.44,
      0.253,
      0.115,
      0.035,
      0.014,
      0.073,
      0.296,
      0.613,
      0.768,
      0.764,
      0.674,
      0.505,
      0.275,
      0.089,
      0.015,
      0.01,
      0.047,
      0.113,
      0.163,
      0.179,
      0.138,
      0.074,
      0.069,
      0.214,
      0.494,
      0.736,
      0.85,
      0.884,
      0.892,
      0.878,
      0.823,
      0.692,
      0.484,
      0.313,
      0.258,
      0.267,
      0.29,
      0.311,
      0.322,
      0.361,
      0.506,
      0.732,
      0.904,
      0.975,
      0.993,
      0.995,
      0.98,
      0.928,
      0.823,
      0.692,
      0.588,
      0.464,
      0.278,
      0.123,
      0.046,
      0.013,
      2e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 71.071,
    hz: 60,
    env: [
      0,
      0.225,
      0.444,
      0.613,
      0.656,
      0.647,
      0.669,
      0.763,
      0.869,
      0.91,
      0.896,
      0.862,
      0.822,
      0.787,
      0.768,
      0.764,
      0.762,
      0.759,
      0.759,
      0.752,
      0.717,
      0.624,
      0.459,
      0.267,
      0.111,
      0.028,
      4e-3,
      0,
      1e-3,
      2e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2e-3,
      0.036,
      0.207,
      0.548,
      0.824,
      0.891,
      0.865,
      0.858,
      0.852,
      0.786,
      0.726,
      0.772,
      0.863,
      0.924,
      0.958,
      0.977,
      0.978,
      0.947,
      0.884,
      0.812,
      0.735,
      0.61,
      0.433,
      0.282,
      0.189,
      0.134,
      0.148,
      0.354,
      0.713,
      0.917,
      0.948,
      0.932,
      0.916,
      0.911,
      0.893,
      0.857,
      0.818,
      0.789,
      0.787,
      0.75,
      0.575,
      0.311,
      0.131,
      0.059,
      0.059,
      0.112,
      0.229,
      0.462,
      0.744,
      0.927,
      0.989,
      0.999,
      1,
      1,
      0.995,
      0.974,
      0.913,
      0.774,
      0.527,
      0.242,
      0.066,
      0.012,
      0.01,
      0.017,
      0.02,
      0.014,
      7e-3,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.011,
      0.08,
      0.312,
      0.665,
      0.909,
      0.988,
      0.999,
      0.996,
      0.969,
      0.864,
      0.624,
      0.315,
      0.099,
      0.018,
      2e-3,
      0,
      2e-3,
      0.034,
      0.196,
      0.534,
      0.838,
      0.934,
      0.847,
      0.619,
      0.323,
      0.102,
      0.016,
      3e-3,
      0.013,
      0.042,
      0.085,
      0.109,
      0.083,
      0.033,
      6e-3,
      3e-3,
      0.042,
      0.231,
      0.562,
      0.808,
      0.931,
      0.979,
      0.956,
      0.847,
      0.682,
      0.565,
      0.537,
      0.571,
      0.651,
      0.739,
      0.808,
      0.88,
      0.95,
      0.948,
      0.802,
      0.52,
      0.253,
      0.101,
      0.036,
      0.01,
      2e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "T",
    at: 77.494479,
    hz: 60,
    env: [
      0,
      0.022,
      0.119,
      0.327,
      0.513,
      0.549,
      0.481,
      0.467,
      0.621,
      0.848,
      0.971,
      0.997,
      0.999,
      0.999,
      0.999,
      0.996,
      0.979,
      0.948,
      0.914,
      0.87,
      0.799,
      0.663,
      0.468,
      0.299,
      0.205,
      0.17,
      0.158,
      0.168,
      0.247,
      0.414,
      0.55,
      0.554,
      0.462,
      0.392,
      0.365,
      0.351,
      0.317,
      0.295,
      0.371,
      0.495,
      0.503,
      0.415,
      0.382,
      0.507,
      0.687,
      0.77,
      0.761,
      0.721,
      0.611,
      0.462,
      0.416,
      0.431,
      0.409,
      0.369,
      0.34,
      0.319,
      0.291,
      0.244,
      0.189,
      0.138,
      0.092,
      0.052,
      0.023,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 80.335,
    hz: 60,
    env: [
      0,
      0.108,
      0.107,
      0.106,
      0.114,
      0.148,
      0.207,
      0.337,
      0.575,
      0.807,
      0.914,
      0.939,
      0.938,
      0.87,
      0.655,
      0.341,
      0.11,
      0.021,
      2e-3,
      0,
      1e-3,
      8e-3,
      0.045,
      0.132,
      0.263,
      0.437,
      0.574,
      0.546,
      0.379,
      0.199,
      0.084,
      0.058,
      0.151,
      0.417,
      0.758,
      0.907,
      0.873,
      0.815,
      0.768,
      0.718,
      0.633,
      0.553,
      0.547,
      0.576,
      0.604,
      0.653,
      0.719,
      0.804,
      0.901,
      0.97,
      0.995,
      0.993,
      0.959,
      0.875,
      0.77,
      0.696,
      0.683,
      0.708,
      0.737,
      0.745,
      0.748,
      0.786,
      0.857,
      0.892,
      0.866,
      0.843,
      0.841,
      0.841,
      0.85,
      0.876,
      0.897,
      0.892,
      0.855,
      0.778,
      0.663,
      0.535,
      0.431,
      0.373,
      0.319,
      0.238,
      0.159,
      0.091,
      0.035,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2e-3,
      0.014,
      0.051,
      0.109,
      0.165,
      0.196,
      0.198,
      0.183,
      0.135,
      0.063,
      0.016,
      3e-3,
      0.011,
      0.087,
      0.341,
      0.681,
      0.839,
      0.892,
      0.936,
      0.918,
      0.825,
      0.682,
      0.517,
      0.344,
      0.181,
      0.07,
      0.019,
      3e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2e-3,
      0.011,
      0.043,
      0.098,
      0.148,
      0.165,
      0.143,
      0.089,
      0.032,
      6e-3,
      0,
      1e-3,
      0.01,
      0.079,
      0.308,
      0.643,
      0.863,
      0.958,
      0.993,
      1,
      1,
      1,
      1,
      1,
      0.994,
      0.95,
      0.789,
      0.511,
      0.257,
      0.096,
      0.022,
      3e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "T",
    at: 88.752083,
    hz: 60,
    env: [
      0,
      0.015,
      0.078,
      0.192,
      0.274,
      0.307,
      0.325,
      0.323,
      0.312,
      0.317,
      0.408,
      0.63,
      0.848,
      0.94,
      0.918,
      0.791,
      0.611,
      0.457,
      0.365,
      0.339,
      0.354,
      0.377,
      0.455,
      0.651,
      0.842,
      0.852,
      0.652,
      0.366,
      0.137,
      0.03,
      3e-3,
      0,
      0,
      0,
      0,
      1e-3,
      0.011,
      0.077,
      0.272,
      0.583,
      0.855,
      0.966,
      0.975,
      0.953,
      0.913,
      0.894,
      0.892,
      0.88,
      0.851,
      0.792,
      0.706,
      0.61,
      0.508,
      0.388,
      0.254,
      0.131,
      0.045,
      9e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.011,
      0.082,
      0.305,
      0.636,
      0.871,
      0.968,
      0.995,
      1,
      1,
      0.999,
      0.988,
      0.927,
      0.796,
      0.714,
      0.794,
      0.91,
      0.94,
      0.922,
      0.891,
      0.847,
      0.834,
      0.819,
      0.763,
      0.692,
      0.624,
      0.545,
      0.492,
      0.465,
      0.44,
      0.432,
      0.417,
      0.368,
      0.263,
      0.136,
      0.129,
      0.3,
      0.497,
      0.603,
      0.687,
      0.71,
      0.642,
      0.542,
      0.535,
      0.624,
      0.685,
      0.688,
      0.644,
      0.529,
      0.34,
      0.153,
      0.045,
      9e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 91.998,
    hz: 60,
    env: [
      0,
      0.34,
      0.55,
      0.633,
      0.616,
      0.616,
      0.526,
      0.336,
      0.19,
      0.133,
      0.143,
      0.241,
      0.46,
      0.729,
      0.9,
      0.886,
      0.67,
      0.356,
      0.128,
      0.031,
      0.013,
      0.063,
      0.226,
      0.48,
      0.693,
      0.81,
      0.834,
      0.686,
      0.39,
      0.164,
      0.147,
      0.385,
      0.713,
      0.842,
      0.826,
      0.821,
      0.824,
      0.817,
      0.817,
      0.826,
      0.823,
      0.784,
      0.731,
      0.701,
      0.617,
      0.426,
      0.28,
      0.284,
      0.46,
      0.734,
      0.915,
      0.925,
      0.811,
      0.645,
      0.483,
      0.382,
      0.357,
      0.382,
      0.481,
      0.671,
      0.855,
      0.915,
      0.825,
      0.67,
      0.589,
      0.609,
      0.662,
      0.725,
      0.785,
      0.81,
      0.835,
      0.866,
      0.852,
      0.742,
      0.531,
      0.308,
      0.163,
      0.1,
      0.084,
      0.121,
      0.284,
      0.576,
      0.822,
      0.947,
      0.991,
      0.998,
      0.993,
      0.981,
      0.97,
      0.963,
      0.91,
      0.762,
      0.547,
      0.345,
      0.22,
      0.154,
      0.093,
      0.035,
      6e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      6e-3,
      0.042,
      0.155,
      0.357,
      0.616,
      0.858,
      0.975,
      0.998,
      0.991,
      0.931,
      0.734,
      0.419,
      0.163,
      0.042,
      7e-3,
      1e-3,
      0,
      2e-3,
      0.012,
      0.056,
      0.167,
      0.39,
      0.689,
      0.872,
      0.795,
      0.529,
      0.384,
      0.518,
      0.728,
      0.847,
      0.879,
      0.909,
      0.962,
      0.993,
      0.993,
      0.961,
      0.866,
      0.697,
      0.48,
      0.277,
      0.127,
      0.041,
      0.015,
      0.022,
      0.029,
      0.022,
      9e-3,
      3e-3,
      0.028,
      0.156,
      0.407,
      0.636,
      0.78,
      0.866,
      0.865,
      0.685,
      0.371,
      0.131,
      0.031,
      5e-3,
      1e-3,
      7e-3,
      0.039,
      0.112,
      0.213,
      0.39,
      0.669,
      0.897,
      0.984,
      0.994,
      0.968,
      0.895,
      0.764,
      0.587,
      0.409,
      0.264,
      0.149,
      0.069,
      0.022,
      4e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 96.508,
    hz: 60,
    env: [
      0,
      0.258,
      0.564,
      0.84,
      0.962,
      0.994,
      0.986,
      0.918,
      0.769,
      0.648,
      0.653,
      0.697,
      0.708,
      0.702,
      0.709,
      0.744,
      0.794,
      0.842,
      0.86,
      0.847,
      0.803,
      0.726,
      0.619,
      0.491,
      0.323,
      0.14,
      0.033,
      4e-3,
      1e-3,
      5e-3,
      0.013,
      0.019,
      0.016,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      6e-3,
      0.035,
      0.126,
      0.341,
      0.664,
      0.891,
      0.932,
      0.821,
      0.569,
      0.265,
      0.072,
      0.01,
      1e-3,
      0,
      1e-3,
      0.019,
      0.12,
      0.38,
      0.71,
      0.921,
      0.989,
      0.999,
      1,
      1,
      1,
      0.998,
      0.971,
      0.834,
      0.565,
      0.332,
      0.227,
      0.171,
      0.1,
      0.035,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      9e-3,
      0.064,
      0.218,
      0.43,
      0.578,
      0.637,
      0.667,
      0.719,
      0.783,
      0.826,
      0.847,
      0.868,
      0.889,
      0.904,
      0.915,
      0.916,
      0.905,
      0.888,
      0.873,
      0.855,
      0.831,
      0.789,
      0.711,
      0.575,
      0.374,
      0.167,
      0.044,
      6e-3,
      1e-3,
      4e-3,
      0.032,
      0.142,
      0.399,
      0.724,
      0.911,
      0.923,
      0.851,
      0.738,
      0.589,
      0.467,
      0.431,
      0.451,
      0.492,
      0.571,
      0.696,
      0.782,
      0.734,
      0.551,
      0.293,
      0.093,
      0.017,
      0.043,
      0.236,
      0.59,
      0.84,
      0.879,
      0.791,
      0.632,
      0.393,
      0.158,
      0.036,
      4e-3,
      2e-3,
      0.027,
      0.157,
      0.424,
      0.652,
      0.703,
      0.66,
      0.677,
      0.769,
      0.879,
      0.961,
      0.994,
      0.999,
      0.997,
      0.983,
      0.951,
      0.903,
      0.815,
      0.629,
      0.365,
      0.145,
      0.036,
      5e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 101.792,
    hz: 60,
    env: [
      0,
      0.205,
      0.477,
      0.766,
      0.916,
      0.939,
      0.929,
      0.949,
      0.981,
      0.997,
      1,
      1,
      1,
      1,
      1,
      1,
      0.999,
      0.99,
      0.941,
      0.809,
      0.599,
      0.364,
      0.168,
      0.052,
      9e-3,
      1e-3,
      0,
      2e-3,
      3e-3,
      2e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2e-3,
      0.023,
      0.128,
      0.331,
      0.509,
      0.611,
      0.669,
      0.694,
      0.692,
      0.692,
      0.714,
      0.745,
      0.758,
      0.732,
      0.631,
      0.417,
      0.17,
      0.036,
      4e-3,
      4e-3,
      0.052,
      0.282,
      0.665,
      0.881,
      0.926,
      0.958,
      0.966,
      0.909,
      0.796,
      0.661,
      0.528,
      0.407,
      0.364,
      0.467,
      0.688,
      0.879,
      0.956,
      0.957,
      0.931,
      0.827,
      0.608,
      0.412,
      0.362,
      0.407,
      0.494,
      0.613,
      0.712,
      0.754,
      0.723,
      0.584,
      0.363,
      0.203,
      0.206,
      0.398,
      0.693,
      0.901,
      0.949,
      0.915,
      0.874,
      0.801,
      0.689,
      0.587,
      0.475,
      0.335,
      0.233,
      0.165,
      0.093,
      0.038,
      0.01,
      2e-3,
      1e-3,
      8e-3,
      0.062,
      0.254,
      0.564,
      0.769,
      0.816,
      0.876,
      0.937,
      0.934,
      0.907,
      0.864,
      0.75,
      0.503,
      0.204,
      0.041,
      4e-3,
      0,
      0,
      3e-3,
      0.046,
      0.255,
      0.616,
      0.825,
      0.82,
      0.757,
      0.686,
      0.622,
      0.581,
      0.554,
      0.524,
      0.489,
      0.462,
      0.449,
      0.425,
      0.364,
      0.276,
      0.197,
      0.136,
      0.078,
      0.031,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "L",
    at: 105.128,
    hz: 60,
    env: [
      0,
      0.055,
      0.281,
      0.675,
      0.915,
      0.964,
      0.974,
      0.97,
      0.924,
      0.837,
      0.747,
      0.687,
      0.619,
      0.506,
      0.442,
      0.512,
      0.602,
      0.66,
      0.716,
      0.789,
      0.888,
      0.965,
      0.99,
      0.974,
      0.938,
      0.879,
      0.746,
      0.574,
      0.427,
      0.273,
      0.152,
      0.142,
      0.18,
      0.198,
      0.194,
      0.176,
      0.156,
      0.139,
      0.119,
      0.089,
      0.054,
      0.026,
      8e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.014,
      0.087,
      0.256,
      0.467,
      0.662,
      0.837,
      0.951,
      0.989,
      0.983,
      0.967,
      0.968,
      0.982,
      0.969,
      0.888,
      0.696,
      0.416,
      0.211,
      0.239,
      0.494,
      0.742,
      0.847,
      0.914,
      0.949,
      0.879,
      0.725,
      0.591,
      0.485,
      0.326,
      0.149,
      0.072,
      0.107,
      0.222,
      0.444,
      0.674,
      0.714,
      0.55,
      0.49,
      0.692,
      0.878,
      0.899,
      0.867,
      0.873,
      0.91,
      0.91,
      0.885,
      0.875,
      0.888,
      0.908,
      0.929,
      0.912,
      0.815,
      0.679,
      0.549,
      0.425,
      0.307,
      0.198,
      0.11,
      0.048,
      0.013,
      2e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 108.502854,
    hz: 60,
    env: [
      0,
      0.024,
      0.125,
      0.305,
      0.47,
      0.645,
      0.83,
      0.95,
      0.992,
      0.995,
      0.972,
      0.913,
      0.837,
      0.791,
      0.791,
      0.789,
      0.72,
      0.542,
      0.315,
      0.132,
      0.036,
      5e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.015,
      0.093,
      0.281,
      0.484,
      0.557,
      0.48,
      0.295,
      0.112,
      0.022,
      2e-3,
      1e-3,
      0.02,
      0.127,
      0.386,
      0.69,
      0.864,
      0.905,
      0.904,
      0.908,
      0.93,
      0.948,
      0.92,
      0.82,
      0.674,
      0.497,
      0.276,
      0.115,
      0.057,
      0.086,
      0.271,
      0.577,
      0.775,
      0.866,
      0.945,
      0.988,
      0.969,
      0.839,
      0.639,
      0.571,
      0.625,
      0.68,
      0.698,
      0.683,
      0.642,
      0.621,
      0.656,
      0.706,
      0.727,
      0.711,
      0.649,
      0.555,
      0.453,
      0.365,
      0.284,
      0.179,
      0.074,
      0.018,
      2e-3,
      0,
      0,
      1e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      6e-3,
      0.037,
      0.119,
      0.209,
      0.246,
      0.266,
      0.325,
      0.489,
      0.753,
      0.929,
      0.949,
      0.9,
      0.883,
      0.922,
      0.972,
      0.995,
      0.992,
      0.939,
      0.766,
      0.479,
      0.232,
      0.108,
      0.089,
      0.179,
      0.388,
      0.63,
      0.739,
      0.737,
      0.742,
      0.787,
      0.845,
      0.871,
      0.875,
      0.874,
      0.768,
      0.53,
      0.38,
      0.349,
      0.311,
      0.211,
      0.091,
      0.031,
      0.088,
      0.341,
      0.688,
      0.832,
      0.828,
      0.817,
      0.749,
      0.576,
      0.375,
      0.367,
      0.6,
      0.843,
      0.946,
      0.91,
      0.73,
      0.485,
      0.336,
      0.331,
      0.458,
      0.693,
      0.883,
      0.893,
      0.775,
      0.676,
      0.612,
      0.54,
      0.46,
      0.365,
      0.266,
      0.203,
      0.149,
      0.098,
      0.053,
      0.018,
      3e-3,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 112.796521,
    hz: 60,
    env: [
      0,
      0.034,
      0.179,
      0.467,
      0.693,
      0.732,
      0.679,
      0.65,
      0.646,
      0.679,
      0.75,
      0.821,
      0.864,
      0.868,
      0.874,
      0.92,
      0.971,
      0.991,
      0.984,
      0.967,
      0.969,
      0.985,
      0.995,
      0.984,
      0.931,
      0.866,
      0.858,
      0.869,
      0.885,
      0.92,
      0.935,
      0.888,
      0.804,
      0.708,
      0.614,
      0.506,
      0.336,
      0.145,
      0.036,
      6e-3,
      6e-3,
      0.049,
      0.213,
      0.504,
      0.742,
      0.774,
      0.587,
      0.303,
      0.096,
      0.017,
      4e-3,
      0.036,
      0.207,
      0.548,
      0.842,
      0.968,
      0.992,
      0.955,
      0.806,
      0.605,
      0.551,
      0.589,
      0.63,
      0.702,
      0.82,
      0.912,
      0.912,
      0.857,
      0.787,
      0.718,
      0.621,
      0.437,
      0.211,
      0.063,
      0.016,
      0.021,
      0.041,
      0.051,
      0.047,
      0.034,
      0.018,
      6e-3,
      1e-3,
      0,
      0,
      0,
      0,
      2e-3,
      0.014,
      0.043,
      0.087,
      0.137,
      0.189,
      0.241,
      0.303,
      0.459,
      0.723,
      0.901,
      0.916,
      0.812,
      0.58,
      0.294,
      0.096,
      0.055,
      0.184,
      0.48,
      0.789,
      0.935,
      0.948,
      0.941,
      0.925,
      0.849,
      0.754,
      0.708,
      0.708,
      0.719,
      0.714,
      0.711,
      0.721,
      0.75,
      0.819,
      0.892,
      0.925,
      0.911,
      0.878,
      0.856,
      0.818,
      0.705,
      0.487,
      0.226,
      0.061,
      8e-3,
      2e-3,
      0.019,
      0.118,
      0.367,
      0.66,
      0.783,
      0.72,
      0.625,
      0.607,
      0.629,
      0.669,
      0.77,
      0.902,
      0.978,
      0.994,
      0.991,
      0.966,
      0.837,
      0.54,
      0.218,
      0.048,
      5e-3,
      0,
      0,
      0,
      1e-3,
      0.011,
      0.082,
      0.3,
      0.63,
      0.861,
      0.933,
      0.947,
      0.914,
      0.851,
      0.808,
      0.779,
      0.752,
      0.716,
      0.639,
      0.53,
      0.412,
      0.302,
      0.214,
      0.149,
      0.102,
      0.063,
      0.029,
      8e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "L",
    at: 116.843,
    hz: 60,
    env: [
      0,
      0.029,
      0.15,
      0.377,
      0.544,
      0.601,
      0.649,
      0.748,
      0.833,
      0.827,
      0.751,
      0.663,
      0.614,
      0.635,
      0.729,
      0.836,
      0.844,
      0.797,
      0.786,
      0.812,
      0.862,
      0.926,
      0.976,
      0.992,
      0.973,
      0.915,
      0.821,
      0.695,
      0.556,
      0.412,
      0.254,
      0.117,
      0.057,
      0.073,
      0.106,
      0.123,
      0.126,
      0.117,
      0.1,
      0.079,
      0.056,
      0.032,
      0.013,
      3e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.015,
      0.092,
      0.276,
      0.552,
      0.83,
      0.969,
      0.987,
      0.917,
      0.673,
      0.311,
      0.083,
      0.015,
      6e-3,
      0.054,
      0.292,
      0.695,
      0.914,
      0.829,
      0.519,
      0.194,
      0.045,
      0.047,
      0.114,
      0.191,
      0.304,
      0.518,
      0.78,
      0.92,
      0.936,
      0.896,
      0.773,
      0.557,
      0.323,
      0.173,
      0.265,
      0.596,
      0.84,
      0.803,
      0.545,
      0.252,
      0.082,
      0.095,
      0.311,
      0.608,
      0.728,
      0.671,
      0.591,
      0.56,
      0.56,
      0.569,
      0.601,
      0.681,
      0.81,
      0.93,
      0.976,
      0.938,
      0.818,
      0.666,
      0.547,
      0.451,
      0.356,
      0.263,
      0.173,
      0.086,
      0.028,
      5e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "L",
    at: 121.462,
    hz: 60,
    env: [
      0,
      0.058,
      0.294,
      0.698,
      0.94,
      0.984,
      0.976,
      0.941,
      0.78,
      0.459,
      0.164,
      0.07,
      0.229,
      0.566,
      0.815,
      0.899,
      0.897,
      0.815,
      0.633,
      0.439,
      0.488,
      0.766,
      0.934,
      0.949,
      0.946,
      0.909,
      0.717,
      0.389,
      0.128,
      0.023,
      2e-3,
      0,
      0,
      0,
      2e-3,
      0.033,
      0.187,
      0.473,
      0.678,
      0.712,
      0.673,
      0.642,
      0.644,
      0.683,
      0.748,
      0.823,
      0.891,
      0.912,
      0.849,
      0.686,
      0.465,
      0.249,
      0.103,
      0.064,
      0.098,
      0.134,
      0.15,
      0.155,
      0.151,
      0.136,
      0.11,
      0.078,
      0.049,
      0.024,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.01,
      0.061,
      0.192,
      0.355,
      0.501,
      0.666,
      0.799,
      0.8,
      0.669,
      0.472,
      0.258,
      0.091,
      0.017,
      2e-3,
      1e-3,
      0.016,
      0.108,
      0.347,
      0.637,
      0.812,
      0.894,
      0.91,
      0.833,
      0.684,
      0.555,
      0.511,
      0.454,
      0.313,
      0.15,
      0.087,
      0.232,
      0.548,
      0.8,
      0.902,
      0.896,
      0.746,
      0.531,
      0.424,
      0.423,
      0.521,
      0.727,
      0.907,
      0.982,
      0.998,
      0.992,
      0.953,
      0.884,
      0.851,
      0.834,
      0.69,
      0.477,
      0.462,
      0.674,
      0.833,
      0.803,
      0.646,
      0.465,
      0.37,
      0.335,
      0.308,
      0.293,
      0.282,
      0.265,
      0.269,
      0.299,
      0.32,
      0.324,
      0.328,
      0.344,
      0.372,
      0.421,
      0.513,
      0.623,
      0.7,
      0.755,
      0.84,
      0.938,
      0.989,
      0.999,
      0.992,
      0.953,
      0.874,
      0.783,
      0.682,
      0.553,
      0.385,
      0.232,
      0.133,
      0.072,
      0.03,
      8e-3,
      1e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 125.219,
    hz: 60,
    env: [
      0,
      0.033,
      0.053,
      0.073,
      0.079,
      0.077,
      0.075,
      0.078,
      0.113,
      0.228,
      0.487,
      0.79,
      0.907,
      0.853,
      0.771,
      0.678,
      0.532,
      0.311,
      0.109,
      0.019,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.013,
      0.087,
      0.288,
      0.586,
      0.834,
      0.943,
      0.981,
      0.997,
      0.999,
      0.986,
      0.919,
      0.787,
      0.658,
      0.552,
      0.473,
      0.454,
      0.462,
      0.435,
      0.364,
      0.284,
      0.222,
      0.192,
      0.172,
      0.137,
      0.093,
      0.052,
      0.018,
      3e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.016,
      0.094,
      0.266,
      0.46,
      0.612,
      0.728,
      0.829,
      0.919,
      0.974,
      0.973,
      0.868,
      0.625,
      0.33,
      0.109,
      0.018,
      2e-3,
      7e-3,
      0.042,
      0.121,
      0.227,
      0.376,
      0.573,
      0.671,
      0.556,
      0.315,
      0.132,
      0.09,
      0.21,
      0.45,
      0.713,
      0.903,
      0.964,
      0.868,
      0.588,
      0.248,
      0.057,
      7e-3,
      4e-3,
      0.052,
      0.282,
      0.674,
      0.9,
      0.917,
      0.886,
      0.846,
      0.755,
      0.556,
      0.3,
      0.103,
      0.03,
      0.037,
      0.062,
      0.075,
      0.07,
      0.049,
      0.024,
      7e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.015,
      0.1,
      0.332,
      0.65,
      0.875,
      0.936,
      0.902,
      0.86,
      0.804,
      0.729,
      0.71,
      0.766,
      0.742,
      0.516,
      0.224,
      0.055,
      7e-3,
      1e-3,
      0.011,
      0.063,
      0.192,
      0.409,
      0.637,
      0.762,
      0.889,
      0.978,
      0.998,
      0.995,
      0.978,
      0.925,
      0.83,
      0.76,
      0.768,
      0.813,
      0.842,
      0.854,
      0.866,
      0.855,
      0.797,
      0.687,
      0.548,
      0.416,
      0.306,
      0.224,
      0.169,
      0.116,
      0.058,
      0.018,
      3e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "T",
    at: 144.825375,
    hz: 60,
    env: [
      0,
      0.048,
      0.248,
      0.622,
      0.897,
      0.985,
      0.993,
      0.983,
      0.967,
      0.914,
      0.746,
      0.48,
      0.248,
      0.199,
      0.382,
      0.65,
      0.852,
      0.915,
      0.865,
      0.81,
      0.802,
      0.82,
      0.847,
      0.859,
      0.774,
      0.615,
      0.539,
      0.623,
      0.789,
      0.886,
      0.856,
      0.678,
      0.479,
      0.517,
      0.728,
      0.834,
      0.848,
      0.792,
      0.57,
      0.26,
      0.086,
      0.115,
      0.259,
      0.393,
      0.492,
      0.545,
      0.574,
      0.667,
      0.811,
      0.895,
      0.858,
      0.736,
      0.586,
      0.551,
      0.688,
      0.815,
      0.852,
      0.834,
      0.723,
      0.555,
      0.415,
      0.291,
      0.178,
      0.084,
      0.025,
      4e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.012,
      0.074,
      0.23,
      0.425,
      0.546,
      0.557,
      0.505,
      0.472,
      0.524,
      0.613,
      0.627,
      0.664,
      0.806,
      0.918,
      0.94,
      0.93,
      0.838,
      0.602,
      0.407,
      0.496,
      0.777,
      0.952,
      0.961,
      0.799,
      0.469,
      0.175,
      0.04,
      5e-3,
      7e-3,
      0.064,
      0.292,
      0.667,
      0.916,
      0.984,
      0.966,
      0.908,
      0.852,
      0.822,
      0.788,
      0.688,
      0.51,
      0.323,
      0.175,
      0.072,
      0.019,
      3e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 158.656,
    hz: 60,
    env: [
      0,
      0.57,
      0.699,
      0.768,
      0.685,
      0.489,
      0.258,
      0.088,
      0.017,
      3e-3,
      0.025,
      0.155,
      0.461,
      0.779,
      0.905,
      0.924,
      0.947,
      0.959,
      0.936,
      0.873,
      0.793,
      0.729,
      0.708,
      0.75,
      0.833,
      0.9,
      0.849,
      0.669,
      0.51,
      0.425,
      0.381,
      0.456,
      0.668,
      0.85,
      0.934,
      0.962,
      0.936,
      0.869,
      0.793,
      0.698,
      0.529,
      0.31,
      0.14,
      0.054,
      0.016,
      3e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.015,
      0.096,
      0.308,
      0.583,
      0.718,
      0.596,
      0.333,
      0.12,
      0.026,
      3e-3,
      2e-3,
      0.023,
      0.141,
      0.427,
      0.746,
      0.917,
      0.976,
      0.993,
      0.989,
      0.965,
      0.923,
      0.876,
      0.831,
      0.782,
      0.694,
      0.553,
      0.412,
      0.293,
      0.182,
      0.114,
      0.094,
      0.101,
      0.151,
      0.307,
      0.542,
      0.715,
      0.843,
      0.946,
      0.988,
      0.985,
      0.975,
      0.981,
      0.973,
      0.929,
      0.858,
      0.742,
      0.567,
      0.39,
      0.29,
      0.246,
      0.166,
      0.064,
      0.011,
      1e-3,
      0,
      0,
      0
    ]
  },
  {
    who: "P",
    at: 162.502,
    hz: 60,
    env: [
      0,
      0.052,
      0.244,
      0.605,
      0.884,
      0.983,
      0.992,
      0.957,
      0.886,
      0.815,
      0.754,
      0.646,
      0.462,
      0.296,
      0.252,
      0.372,
      0.6,
      0.781,
      0.889,
      0.911,
      0.849,
      0.766,
      0.685,
      0.605,
      0.573,
      0.548,
      0.484,
      0.435,
      0.445,
      0.505,
      0.574,
      0.652,
      0.774,
      0.912,
      0.984,
      0.992,
      0.955,
      0.855,
      0.685,
      0.466,
      0.251,
      0.087,
      0.015,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      5e-3,
      0.038,
      0.15,
      0.36,
      0.583,
      0.713,
      0.74,
      0.727,
      0.722,
      0.722,
      0.696,
      0.641,
      0.592,
      0.572,
      0.599,
      0.653,
      0.671,
      0.688,
      0.768,
      0.853,
      0.871,
      0.825,
      0.712,
      0.508,
      0.287,
      0.141,
      0.065,
      0.022,
      4e-3,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "M",
    at: 165.981,
    hz: 60,
    env: [
      0,
      0.052,
      0.221,
      0.509,
      0.677,
      0.657,
      0.535,
      0.353,
      0.166,
      0.048,
      7e-3,
      1e-3,
      6e-3,
      0.058,
      0.258,
      0.605,
      0.876,
      0.977,
      0.996,
      0.995,
      0.989,
      0.987,
      0.982,
      0.959,
      0.913,
      0.839,
      0.738,
      0.61,
      0.427,
      0.225,
      0.104,
      0.069,
      0.121,
      0.343,
      0.676,
      0.873,
      0.946,
      0.981,
      0.994,
      0.989,
      0.943,
      0.822,
      0.656,
      0.561,
      0.599,
      0.677,
      0.741,
      0.804,
      0.825,
      0.777,
      0.715,
      0.667,
      0.624,
      0.588,
      0.538,
      0.429,
      0.285,
      0.178,
      0.104,
      0.06,
      0.081,
      0.23,
      0.513,
      0.783,
      0.928,
      0.964,
      0.97,
      0.98,
      0.99,
      0.993,
      0.969,
      0.883,
      0.742,
      0.618,
      0.538,
      0.436,
      0.268,
      0.114,
      0.074,
      0.133,
      0.265,
      0.449,
      0.609,
      0.716,
      0.76,
      0.738,
      0.716,
      0.734,
      0.741,
      0.723,
      0.724,
      0.773,
      0.853,
      0.926,
      0.973,
      0.993,
      0.998,
      0.985,
      0.925,
      0.777,
      0.554,
      0.313,
      0.13,
      0.04,
      0.035,
      0.079,
      0.119,
      0.131,
      0.132,
      0.131,
      0.119,
      0.104,
      0.079,
      0.044,
      0.015,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.012,
      0.08,
      0.264,
      0.505,
      0.662,
      0.725,
      0.752,
      0.781,
      0.828,
      0.835,
      0.684,
      0.414,
      0.229,
      0.139,
      0.076,
      0.071,
      0.21,
      0.51,
      0.763,
      0.854,
      0.913,
      0.891,
      0.711,
      0.453,
      0.22,
      0.069,
      0.011,
      1e-3,
      1e-3,
      0.017,
      0.103,
      0.309,
      0.522,
      0.603,
      0.626,
      0.696,
      0.823,
      0.938,
      0.978,
      0.929,
      0.807,
      0.663,
      0.5,
      0.322,
      0.183,
      0.111,
      0.067,
      0.026,
      5e-3,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    who: "P",
    at: 169.872,
    hz: 60,
    env: [
      0,
      0.013,
      0.06,
      0.165,
      0.285,
      0.377,
      0.451,
      0.509,
      0.625,
      0.816,
      0.951,
      0.992,
      0.973,
      0.861,
      0.713,
      0.741,
      0.891,
      0.969,
      0.976,
      0.952,
      0.842,
      0.604,
      0.316,
      0.102,
      0.016,
      2e-3,
      0.012,
      0.078,
      0.27,
      0.578,
      0.853,
      0.971,
      0.965,
      0.875,
      0.695,
      0.55,
      0.605,
      0.745,
      0.857,
      0.922,
      0.943,
      0.949,
      0.959,
      0.973,
      0.989,
      0.997,
      0.99,
      0.95,
      0.86,
      0.721,
      0.519,
      0.299,
      0.131,
      0.038,
      6e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.022,
      0.123,
      0.327,
      0.541,
      0.716,
      0.8,
      0.713,
      0.479,
      0.23,
      0.07,
      0.025,
      0.084,
      0.229,
      0.367,
      0.436,
      0.494,
      0.565,
      0.615,
      0.665,
      0.722,
      0.741,
      0.691,
      0.603,
      0.547,
      0.55,
      0.567,
      0.554,
      0.512,
      0.448,
      0.38,
      0.33,
      0.278,
      0.243,
      0.241,
      0.225,
      0.239,
      0.416,
      0.704,
      0.893,
      0.964,
      0.967,
      0.924,
      0.871,
      0.815,
      0.744,
      0.661,
      0.558,
      0.477,
      0.458,
      0.452,
      0.431,
      0.427,
      0.519,
      0.717,
      0.819,
      0.794,
      0.703,
      0.587,
      0.558,
      0.607,
      0.667,
      0.711,
      0.718,
      0.654,
      0.543,
      0.47,
      0.423,
      0.365,
      0.337,
      0.462,
      0.725,
      0.915,
      0.937,
      0.799,
      0.544,
      0.322,
      0.335,
      0.595,
      0.854,
      0.957,
      0.907,
      0.709,
      0.471,
      0.348,
      0.305,
      0.295,
      0.303,
      0.301,
      0.265,
      0.216,
      0.276,
      0.474,
      0.641,
      0.697,
      0.705,
      0.754,
      0.845,
      0.869,
      0.828,
      0.793,
      0.755,
      0.703,
      0.63,
      0.525,
      0.473,
      0.566,
      0.731,
      0.861,
      0.922,
      0.944,
      0.936,
      0.896,
      0.798,
      0.61,
      0.372,
      0.166,
      0.047,
      7e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2e-3,
      0.016,
      0.062,
      0.128,
      0.175,
      0.274,
      0.478,
      0.646,
      0.712,
      0.687,
      0.597,
      0.492,
      0.424,
      0.414,
      0.446,
      0.499,
      0.563,
      0.616,
      0.651,
      0.676,
      0.683,
      0.651,
      0.567,
      0.476,
      0.456,
      0.502,
      0.596,
      0.736,
      0.869,
      0.957,
      0.988,
      0.961,
      0.851,
      0.645,
      0.448,
      0.426,
      0.609,
      0.837,
      0.934,
      0.931,
      0.893,
      0.806,
      0.655,
      0.49,
      0.466,
      0.641,
      0.865,
      0.97,
      0.952,
      0.851,
      0.712,
      0.607,
      0.545,
      0.481,
      0.454,
      0.487,
      0.525,
      0.55,
      0.559,
      0.554,
      0.583,
      0.644,
      0.68,
      0.705,
      0.756,
      0.795,
      0.765,
      0.688,
      0.645,
      0.626,
      0.559,
      0.439,
      0.291,
      0.15,
      0.064,
      0.031,
      0.013,
      3e-3,
      0
    ]
  },
  {
    who: "M",
    at: 175.361292,
    hz: 60,
    env: [
      0,
      1e-3,
      6e-3,
      0.02,
      0.042,
      0.071,
      0.101,
      0.134,
      0.166,
      0.189,
      0.19,
      0.212,
      0.363,
      0.663,
      0.899,
      0.974,
      0.975,
      0.949,
      0.83,
      0.582,
      0.301,
      0.105,
      0.022,
      2e-3,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0.011,
      0.08,
      0.288,
      0.593,
      0.828,
      0.949,
      0.992,
      0.999,
      1,
      1,
      0.996,
      0.975,
      0.935,
      0.874,
      0.762,
      0.627,
      0.54,
      0.5,
      0.446,
      0.366,
      0.298,
      0.246,
      0.189,
      0.132,
      0.075,
      0.029,
      6e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      3e-3,
      0.031,
      0.146,
      0.34,
      0.477,
      0.535,
      0.58,
      0.563,
      0.397,
      0.164,
      0.035,
      6e-3,
      0.035,
      0.203,
      0.541,
      0.818,
      0.879,
      0.864,
      0.867,
      0.777,
      0.568,
      0.336,
      0.197,
      0.156,
      0.17,
      0.222,
      0.331,
      0.559,
      0.786,
      0.75,
      0.498,
      0.346,
      0.365,
      0.426,
      0.473,
      0.566,
      0.751,
      0.918,
      0.987,
      0.999,
      0.998,
      0.968,
      0.819,
      0.522,
      0.247,
      0.091,
      0.027,
      0.024,
      0.048,
      0.062,
      0.056,
      0.044,
      0.029,
      0.014,
      4e-3,
      1e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      9e-3,
      0.031,
      0.068,
      0.095,
      0.078,
      0.033,
      6e-3,
      0,
      1e-3,
      0.019,
      0.126,
      0.407,
      0.748,
      0.92,
      0.942,
      0.949,
      0.949,
      0.883,
      0.717,
      0.454,
      0.183,
      0.039,
      4e-3,
      0,
      0,
      3e-3,
      0.044,
      0.247,
      0.612,
      0.863,
      0.919,
      0.879,
      0.685,
      0.345,
      0.099,
      0.017,
      5e-3,
      0.047,
      0.262,
      0.641,
      0.887,
      0.949,
      0.976,
      0.993,
      0.984,
      0.939,
      0.831,
      0.675,
      0.571,
      0.585,
      0.658,
      0.722,
      0.741,
      0.73,
      0.771,
      0.845,
      0.859,
      0.824,
      0.731,
      0.591,
      0.458,
      0.385,
      0.363,
      0.345,
      0.312,
      0.274,
      0.232,
      0.186,
      0.143,
      0.093,
      0.04,
      0.01,
      1e-3,
      0,
      0,
      0,
      0
    ]
  }
];

// night/cast.mjs
function voice(id, t) {
  let best = 0;
  for (const d of lips_default) if (d.who === id) {
    const f = (t - d.at) * d.hz, i = Math.floor(f);
    if (i >= 0 && i < d.env.length - 1) best = max3(best, mix(d.env[i], d.env[i + 1], f - i));
  }
  return best;
}
function passenger(parent, which, x = 0, y = 0, z = 0, sc = 1) {
  const t = which === "T", actor3 = t ? traveler(parent) : lily(parent);
  const g = actor3.root;
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const down = t ? 0 : -new T4.Box3().setFromObject(g, true).min.y + y;
  const shadow = soft(g, 3281984, 0, 4e-3 - down / sc, 0.058, t ? 0.582 : 0.52, t ? 0.34 : 0.37, 0.56);
  const boots = t ? actor3.boots.map((e) => [e.parent, e.parent.position.clone()]) : null;
  const nod = t ? 1.09 : 1.043;
  const pivot = actor3.head;
  return { g, actor: actor3, pivot, which, shadow, act(time, o = {}) {
    const { yaw = 0, look: look3 = 0, pan = 0, pitch = 0, tilt = 0, smile: smile2 = 0, wave: hello = 0, bow = 0, play = 0, bell: bell2 = 0, weight = 0, point: point2 = 0, other = 0, walk = 0, stride = 0 } = o;
    const say = o.say ?? voice(which, time), w = walk * S3(stride);
    if (t) {
      actor3.act(time, 6.98 + time * 0.016, say, 0, 0);
      const eyes2 = actor3.head.children.filter((e) => e.isGroup && e.children.length === 2 && e.children[0].isGroup && Math.abs(e.position.y - 0.031) < 2e-3);
      for (let i = 0; i < eyes2.length; i++) {
        const a3 = eyes2[i], s2 = a3.position.x > 0 ? 1 : -1, eye3 = a3.children[0], pupil = eye3.children[1];
        const shut = max3(smile2, pulse((time + 1.437) % 3.76 - 1.12, 0.069), pulse((time + 1) % 7.076 - 0.41, 0.077));
        eye3.visible = pupil.visible = shut < 0.611;
        a3.children[1].visible = !eye3.visible;
        eye3.scale.y = 1 - 0.27 * shut;
        pupil.scale.y = 1;
        pupil.position.set(-0.011 * s2 + look3 * 0.021, 4e-3 - 0.021 * pitch + 2e-3 * C4(2.536 * time), 7e-3);
      }
      pivot.rotation.set(pitch + 0.034 * C4(time * 2.961), pan + 0.036 * S3(2.17 * time), tilt + 0.049 * S3(time * 2.861));
      actor3.body.rotation.set(bow + walk * 0.117, 0, weight * 0.061 + 0.028 * C4(time * 3.14));
      actor3.body.position.y = 0.36 + 9e-3 * C4(3.46 * time) + 0.046 * abs3(w);
      for (let j = 0; j < 2; j++) {
        const sign2 = j * 2 - 1, q3 = j ? other : point2;
        const h2 = actor3.wings[j];
        h2.rotation.set(-0.238 - 0.062 * S3(time * 3.22 + sign2) - q3 * 1.29 - 0.36 * bow + 0.581 * sign2 * w, -0.156 * sign2, -0.13 * weight + sign2 * (0.371 + 0.098 * C4(time * 3.335 + sign2) - q3 * 0.147 + hello * (j ? 0 : 1.942 + 0.262 * C4(13.455 * time))));
        const [f, a3] = boots[j];
        f.position.copy(a3);
        f.position.y += max3(0, walk * C4(stride) * sign2) * 0.116;
        f.position.z += sign2 * 0.193 * w;
        f.rotation.x = max3(0, walk * C4(stride) * sign2) * 0.362;
      }
    } else {
      actor3.perform({ at: time, bars: time * 1.031, say, play, look: look3, smile: smile2, tilt: pitch, turn: pan, lean: tilt, wave: hello }, { bass: 0.53 + bell2 * 0.471, left: bell2, right: bell2 });
      for (const { h: h2, j } of actor3.hands) if (point2 > 0) {
        h2.rotation.x -= point2 * (j ? 0.791 : 1.12);
        h2.rotation.z *= 1 - 0.82 * point2;
      }
    }
    g.position.set(o.x ?? x, (o.y ?? y) + down, o.z ?? z);
    g.rotation.y = yaw;
    return lock(g, [0, nod, 0.188]);
  } };
}
var cocoa = 4793143;
var eyeDark = 1643566;
function irisPair(head, kind) {
  const eyes2 = [];
  const scale = kind === "dad" ? 0.887 : kind === "pilot" ? 0.936 : 1;
  const center = kind === "mina" ? 2522244 : kind === "pilot" ? 1266784 : kind === "hare" ? 11553112 : 7356465;
  for (let s2 of [-1, 1]) {
    const g = group(head, 0.183 * s2, 5e-3, 0.328, scale);
    g.rotation.y = s2 * 0.278;
    const discs2 = group(g, 0, 0, 8e-3);
    discs2.scale.z = 0.764;
    built(discs2, (b3) => {
      b3.ball(eyeDark, 0, 5e-3, 0, 0.129, 0.158, 0.043, 38);
      b3.ball(milk, 0, -3e-3, 0.011, 0.119, 0.145, 0.048, 35);
      for (let i = 0; i < 2; i++) if (!["dad", "hare"].includes(kind)) b3.path(eyeDark, [[0.075 * s2, 0.089 - i * 0.024, 0.017], [s2 * 0.122, 0.111 - i * 0.03, 6e-3], [s2 * (0.141 + i * 0.01), 0.142 - i * 0.037, 7e-3]], 8e-3, 9, 7);
    }, { roughness: 0.46 }, "\u307E\u3076\u305F");
    const iris2 = group(discs2, 0, 0, 0.032);
    iris2.scale.z = 0.814;
    built(iris2, (b3) => {
      b3.ball(2300214, 0, 1e-3, 0, 0.098, 0.129, 0.045, 35);
      b3.ball(center, 0, -0.017, 9e-3, 0.092, 0.111, 0.044, 34);
      b3.ball(kind === "mina" ? 7202503 : gold, 0, -0.057, 0.025, 0.073, 0.062, 0.031, 27);
      b3.ball(1054258, 0, 0.011, 0.017, 0.076, 0.104, 0.049, 34);
      b3.ball(1642804, 0, 0.032, 0.029, 0.066, 0.074, 0.042, 31);
      for (let i = -1; i <= 1; i++) b3.ball(15531260, i * 0.027, -0.088 + 8e-3 * abs3(i), 0.058, 28e-4, 0.01, 3e-3, 9);
    }, { roughness: 0.264, metalness: 0.061 });
    built(iris2, (b3) => {
      b3.ball(milk, -0.033, 0.055, 0.068, 0.031, 0.033, 8e-3, 22);
      b3.ball(16772286, 0.034, -0.034, 0.061, 0.012, 0.012, 4e-3, 16);
      b3.ball(16776410, 8e-3, 0.088, 0.066, 9e-3, 9e-3, 6e-3, 13);
    }, lit(1.616), "\u661F\u306E\u6620\u308A\u3053\u307F");
    const lid = built(g, (b3) => {
      b3.path(cocoa, mapEach(19, (i) => [0.103 * (i / 9 - 1), 0.051 * S3(i * pi3 / 18) - 0.018, 0.052 - 0.026 * (i / 9 - 1) ** 2]), 0.014, 18, 8);
      b3.path(cocoa, [[0.077 * s2, 0.021, 0.041], [0.111 * s2, 0.022, 0.039], [0.129 * s2, 0.034, 0.034]], 8e-3, 10);
    }, cotton);
    const brow = group(head, 0.202 * s2, 0.184, 0.295);
    brow.rotation.y = s2 * 0.341;
    built(brow, (b3) => b3.path(kind === "dad" ? milk : 6370634, [[-0.059, -9e-3, 0], [-0.037, 9e-3, 7e-3], [0.011, 0.017, 9e-3], [0.063, -2e-3, 4e-3]], kind === "dad" ? 0.018 : 0.01, 15));
    eyes2.push({ g, discs: discs2, lid, brow, iris: iris2, s: s2 });
  }
  return (t, l, down, shut, feel) => {
    for (const { g, discs: discs2, lid, brow, iris: iris2, s: s2 } of eyes2) {
      discs2.visible = shut < 0.806;
      discs2.scale.y = 1 - 0.96 * shut;
      lid.visible = !discs2.visible;
      iris2.position.set(-s2 * 0.014 + 0.022 * l, 4e-3 - 0.018 * down, 0.039 - 2e-3 * abs3(l));
      brow.position.y = 0.186 + 0.021 * max3(0, feel) + 7e-3 * C4(t * 3.471 + s2 * 0.49);
      brow.rotation.z = s2 * (-0.11 + 0.286 * min3(0, feel) - 0.132 * max3(0, feel));
    }
  };
}
function uniform(body2, kind, color, bevel) {
  const child2 = kind === "mina", dad = kind === "dad", pilot = kind === "pilot", hare = kind === "hare";
  const tunic = child2 ? 1867909 : dad ? 10303038 : pilot ? 1590625 : 1475713;
  const edge = child2 ? 1194327 : dad ? 5451831 : pilot ? 1058899 : 2049641;
  built(body2, (b3) => {
    b3.ball(tunic, 0, 0.281, 0.012, 0.327, 0.353, 0.237, 39);
    b3.ball(edge, 0, 0.092, 0, 0.289, 0.161, 0.201, 35);
    b3.ball(tunic, 0, 0.127, 0.015, 0.328, 0.184, 0.234, 35);
    b3.ball(cream, 0, 0.263, 0.098, 0.229, 0.269, 0.172, 34);
    for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) {
      const x = (j + (i % 2 ? 0.41 : 0)) * 0.083, y = 0.149 + i * 0.066;
      if (abs3(x) < 0.16) b3.in(x, y, 0.256 - x * x * 1.376, 0.3 * j, () => b3.ball(13929297, 0, 0, 0, 0.016, 0.023, 8e-3, 12), -0.291 * j);
    }
    if (child2 || pilot) {
      for (let s2 of [-1, 1]) b3.in(0.236 * s2, 0.261, 0.113, s2 * 0.34, () => b3.ball(tunic, 0, 0, 0, 0.123, 0.258, 0.12, 32), -0.086 * s2);
      b3.in(0, 0.247, 0.077, 0, () => {
        b3.path(5779781, [[-0.224, 0.186, 0.071], [-0.127, 0.123, 0.183], [0.053, -0.022, 0.203], [0.179, -0.101, 0.169], [0.297, -0.155, 0.098]], 0.038, 25, 9);
        b3.path(14583874, [[-0.224, 0.188, 0.104], [-0.127, 0.124, 0.212], [0.053, -0.022, 0.238], [0.179, -0.101, 0.204], [0.297, -0.155, 0.141]], 0.024, 25, 9);
        b3.in(0.229, -0.129, 0.151, 0.373, () => {
          b3.box(7682864, 0, 0, 0, 0.174, 0.141, 0.087);
          b3.box(14975792, 0, 0.018, 0.027, 0.192, 0.106, 0.071);
          b3.ball(gilt, 0, 0.016, 0.061, 0.027, 0.029, 0.011, 18);
          b3.ball(gold, 0, 0.024, 0.073, 0.018, 0.018, 0.011, 14);
        }, 0.119);
      });
    }
    if (dad || hare) {
      b3.in(0, 0.206, 0.191, 0, () => {
        b3.box(dad ? 16499821 : 16217666, 0, 0, 0, 0.372, 0.359, 0.106);
        b3.ball(dad ? 16499821 : 16217666, 0, 0.013, 0.053, 0.196, 0.196, 0.049, 26);
        b3.box(dad ? 11355701 : 620669, 0, -0.059, 0.114, 0.235, 0.096, 0.026);
        b3.box(cream, 0, -0.021, 0.137, 0.241, 0.018, 8e-3);
        for (let s2 of [-1, 1]) b3.rod(8534580, [s2 * 0.176, 0.19, -0.07], [s2 * 0.14, 0.047, 0.085], 0.024, 10);
        for (let i = 0; i < 3; i++) b3.ball(cream, 0.036 * (i - 1), -0.069, 0.136, 6e-3, 9e-3, 9e-3, 7);
        if (dad) b3.rod(milk, [0.045, -0.038, 0.149], [0.077, 0.092, 0.151], 0.012, 9);
      });
    }
    const scarf3 = child2 ? 16474926 : pilot ? 16147004 : dad ? 1272680 : 12661842;
    b3.in(0, 0.406, 0.037, 0, () => {
      b3.ball(scarf3, 0, 0.022, 0, 0.354, 0.111, 0.262, 37);
      b3.in(0, 2e-3, 0.088, 0, () => b3.ball(scarf3, 0, 0, 0, 0.352, 0.079, 0.198, 35), 0.099);
      b3.rod(cream, [-0.021, -0.021, 0.279], [0.048, 0.011, 0.28], 5e-3, 8);
      seal(b3, -0.02, -0.013, 0.286, 0.068, navy2, gold);
    });
  }, velvet(), "\u4ED5\u7ACB\u3066\u305F\u670D");
  const tail = group(body2, -0.24, 0.421, -0.034);
  built(tail, (b3) => {
    for (const [j, d] of [0.293, 0.211].entries()) {
      const path4 = (q3, r2) => [-q3 * d, (2 * r2 - 1) * (0.05 + 0.017 * q3) + q3 * (-0.148 + j * 0.187) + 0.036 * S3(5 * q3), -0.051 * q3 - 0.047 * S3(3.2 * q3) + 0.026 * r2];
      b3.sheet(15090992, 14, 4, path4);
      b3.sheet(gold, 3, 4, (q3, r2) => path4(0.784 + 0.111 * q3, r2));
      for (let k = 0; k < 6; k++) b3.rod(cream, path4(1, k / 5), path4(1.08, k / 5), 4e-3, 6);
    }
  }, cotton);
  return tail;
}
function ears(head, kind, outer, inside) {
  const all = [];
  for (const s2 of [-1, 1]) {
    const ear = group(head, s2 * 0.313, 0.202, -0.045);
    all.push(ear);
    built(ear, (b3) => {
      if (kind === "hare") {
        b3.ball(milk, 0, 0.286, 0, 0.138, 0.432, 0.096, 36);
        b3.ball(16424345, 0, 0.298, 0.018, 0.091, 0.369, 0.091, 32);
        b3.ball(16234384, 0, 0.241, 0.047, 0.061, 0.239, 0.066, 28);
      } else {
        b3.sheet(outer, 26, 19, (q3, w) => [s2 * (0.128 * q3 + 0.047 * S3(0.5 * pi3 * q3)) + 0.127 * C4(w * tau3) * (1 - q3 * q3), q3 * 0.244 - 0.052, 0.148 * S3(w * tau3) * (1 - q3 * q3)]);
        b3.in(0.077 * s2, 0.056, 0.048, 0, () => b3.ball(inside, 0, 0, 0, 0.066, 0.147, 0.049, 21), s2 * -0.587);
        b3.in(0.097 * s2, 0.107, 0.051, 0, () => b3.ball(outer, 0, 0, 0, 0.034, 0.11, 0.031, 21), s2 * -0.684);
      }
    }, velvet(), "\u8033\u306E\u98FE\u308A\u7FBD");
  }
  return all;
}
function cap(head, kind) {
  const o = group(head, 0, 0.305, -0.011);
  o.rotation.z = -0.102;
  if (kind === "pilot") {
    built(o, (b3) => {
      b3.ball(6566441, 0, -0.122, -0.039, 0.486, 0.298, 0.386, 47);
      b3.cyl(4334387, 0, 0.041, 0, 0.402, 0.442, 0.084, 50);
      b3.cyl(10046770, 0, 0.041, 0, 0.404, 0.446, 0.038, 50);
      for (const s2 of [-1, 1]) {
        b3.in(s2 * 0.15, -9e-3, 0.356, s2 * 0.233, () => {
          disk(b3, 6566699, 0, 0, 0, 0.139, 0.083);
          disk(b3, gold, 0, 0, 8e-3, 0.13, 0.089);
          disk(b3, ink, 0, 0, 0.031, 0.112, 0.082);
          b3.ball(1795716, 0, 0, 0.056, 0.104, 0.104, 0.047, 32);
          b3.in(0.02, 0.039, 0.092, 0, () => b3.ball(10154979, 0, 0, 0, 0.077, 0.014, 6e-3, 24), -0.581);
          b3.ball(milk, -0.05, -6e-3, 0.102, 0.012, 0.012, 4e-3, 16);
        });
        b3.in(s2 * 0.421, -0.3, -0.011, s2 * 1.413, () => {
          disk(b3, dust, 0, 0, 0, 0.123, 0.06);
          disk(b3, gilt, 0, 0, 0.019, 0.096, 0.074);
          disk(b3, ink, 0, 0, 0.068, 0.081, 0.02);
          star(b3, gold, 0, 0, 0.084, 0.069);
        });
      }
      b3.rod(gold, [-0.044, -1e-3, 0.384], [0.044, -1e-3, 0.384], 0.016, 10);
    }, brass2, "\u591C\u9593\u98DB\u884C\u306E\u30B4\u30FC\u30B0\u30EB");
  } else if (kind === "dad") {
    built(o, (b3) => {
      b3.cyl(15063755, 0, 0.013, 0, 0.298, 0.326, 0.104, 38);
      b3.cyl(1141112, 0, 0.055, 0, 0.313, 0.318, 0.033, 38);
      b3.ball(milk, 0, 0.134, 0, 0.369, 0.124, 0.321, 34);
      wheel(9, (a3) => b3.at(0.245, 0.156, a3, () => b3.ball(milk, 0, 0, 0, 0.124, 0.093, 0.114, 22)));
      b3.ball(milk, 0, 0.179, 0, 0.212, 0.117, 0.217, 26);
    }, cotton, "\u55AB\u8336\u5BA4\u306E\u5E3D\u5B50");
    built(head, (b3) => {
      for (const s2 of [-1, 1]) {
        b3.in(0.187 * s2, 6e-3, 0.416, 0.221 * s2, () => b3.tor(gilt, 0, 0, 0, 0.176, 0.012, true, 54, 9));
        b3.rod(gold, [0.352 * s2, 0, 0.381], [s2 * 0.449, -0.039, 0.073], 0.012, 8);
        b3.in(0.133 * s2, -0.193, 0.351, 0, () => b3.ball(milk, 0, 0, 0, 0.132, 0.051, 0.058, 25), 0.168 * s2);
      }
      b3.path(gold, [[-0.026, 0.028, 0.446], [0, 0.047, 0.452], [0.026, 0.028, 0.446]], 0.012, 14);
    }, brass2, "\u771F\u936E\u306E\u4E38\u773C\u93E1");
  } else if (kind === "mina") {
    o.rotation.z = -0.139;
    o.position.x = 0.079;
    built(o, (b3) => {
      b3.ball(11290916, 0, 0.012, 0, 0.321, 0.092, 0.276, 34);
      b3.ball(15894817, 0, 0.054, 0, 0.359, 0.112, 0.3, 46);
      b3.ball(16757045, 0, 0.094, -0.031, 0.326, 0.094, 0.273, 36);
      b3.ball(13457187, 0, 0.194, -0.042, 0.043, 0.024, 0.039, 23);
      b3.in(0, 0, 0, 0, () => b3.ball(14709534, 0, 0.01, 0.203, 0.331, 0.03, 0.173, 36), 0.044);
      b3.path(16767593, mapEach(21, (i) => [0.316 * C4(pi3 * i / 20), 3e-3 + 0.012 * C4(pi3 * i / 20), 0.199 + 0.167 * S3(pi3 * i / 20)]), 83e-4, 26, 7);
      seal(b3, 0.138, 0.113, 0.265, 0.078, 1336943, cream);
      for (let i = 0; i < 3; i++) b3.in(0.161 + 0.031 * i, 0.157, 0.215 - i * 0.013, 0.218, () => b3.ball(i === 1 ? 16771755 : 1283735, 0, 0.051, 0, 0.022, 0.101 - i * 0.019, 0.019, 15), -0.466 - i * 0.274);
    }, cotton, "\u30DF\u30CA\u306E\u9EC4\u8272\u3044\u30D9\u30EC\u30FC");
  } else {
    built(o, (b3) => {
      b3.ball(15051592, 0, 0.015, 0, 0.549, 0.045, 0.396, 38);
      b3.cyl(gold, 0, 0.067, 0, 0.219, 0.273, 0.153, 32);
      b3.cyl(30322, 0, 0.062, 0, 0.268, 0.276, 0.05, 32);
      b3.ball(gold, 0, 0.136, 0, 0.224, 0.03, 0.229, 26);
      wheel(6, (a3) => b3.ball(milk, -0.131 + 0.049 * C4(a3), 0.09 + 0.049 * S3(a3), 0.277, 0.033, 0.033, 0.025, 14));
      b3.ball(amber, -0.131, 0.09, 0.297, 0.038, 0.038, 0.015, 15);
    }, cotton);
  }
  return o;
}
function owl(p2, kind = "mina", x = 0, y = 0, z = 0, size2 = 1) {
  const mom = kind === "pilot", dad = kind === "dad", kid = kind === "mina", bunny = kind === "hare", who = kid ? "M" : mom ? "P" : dad ? "D" : "F";
  const coat = kid ? 13134136 : mom ? 9848117 : dad ? 8995635 : milk;
  const crown = kid ? 10240048 : mom ? 6826040 : dad ? 6631482 : milk;
  const pad = kid ? 16769715 : dad ? 16370054 : mom ? 16768417 : milk;
  const tunic = kid ? teal : mom ? navy2 : dad ? 10038850 : teal;
  const childV = kid ? 0.808 : dad ? 1.127 : 1;
  const g = group(p2, x, y, z, size2 * childV), body2 = group(g, 0, 0.246, 0);
  const head = group(body2, 0, 0.724, 0.014);
  head.name = { M: "\u30DF\u30CA", D: "\u7236", P: "\u6BCD", F: "\u82B1\u914D\u9054" }[who];
  g.name = "024 " + head.name;
  const contacts = [];
  for (const s2 of [-1, 1]) {
    const boot = group(g, 0.145 * s2, 0, 0.053 + s2 * 6e-3);
    boot.rotation.y = s2 * 0.15;
    built(boot, (b3) => {
      b3.ball(3547703, 0, 0.047, 0.048, 0.135, 0.047, 0.201, 26);
      b3.ball(mom ? 4531514 : dad ? 7681569 : 11421220, 0, 0.092, 0.058, 0.129, 0.073, 0.199, 31);
      b3.cyl(wood, 0, 0.141, 0, 0.107, 0.112, 0.122, 21);
      b3.cyl(mom ? 13394228 : amber, 0, 0.185, 0, 0.123, 0.124, 0.039, 22);
      b3.cyl(dust, 0, 0.239, 0, 0.089, 0.099, 0.117, 22);
      b3.rod(cream, [-0.062, 0.125, 0.172], [0.065, 0.125, 0.172], 0.011, 7);
      b3.ball(gold, 0.119 * s2, 0.171, 0.011, 0.018, 0.019, 0.019, 12);
    }, cotton);
    contacts.push({ boot, y: -new T4.Box3().setFromObject(boot.children[0], true).min.y + y, s: s2 });
  }
  const shadow = soft(g, 2626604, 3e-3, 3e-3, 0.038, 0.562, 0.395, 0.59);
  const tail = uniform(body2, kind);
  const tufts = ears(head, kind, crown, 16490869);
  built(head, (b3) => {
    b3.ball(coat, 0, 6e-3, 0, 0.478, 0.403, 0.357, 62);
    b3.ball(pad, 0, -0.072, 0.078, 0.47, 0.31, 0.283, 51);
    b3.ball(milk, 0, -0.165, 0.141, 0.354, 0.208, 0.216, 42);
    for (let s2 of [-1, 1]) {
      b3.in(0.193 * s2, 0.014, 0.145, 0.287 * s2, () => {
        b3.ball(pad, 0, 0.011, 0.012, 0.271, 0.28, 0.192, 45);
        b3.ball(milk, 0, -0.015, 0.047, 0.246, 0.252, 0.174, 44);
        b3.ball(16749432, 0.121 * s2, -0.136, 0.172, 0.075, 0.039, 0.021, 26);
        for (let i = 0; i < 3; i++) b3.ball(milk, s2 * (0.088 + 0.025 * i), -0.14 + 9e-3 * S3(3 * i), 0.194, 56e-4, 59e-4, 3e-3, 10);
      });
      for (let i = 0; i < 3; i++) {
        b3.in((0.391 + i * 0.027) * s2, -0.148 + 0.047 * i, 0.073, 0.37 * s2, () => {
          b3.ball(coat, 0, 0.043, 0, 0.038, 0.106, 0.064, 27);
          b3.ball(pad, 0.036 * s2, 2e-3, 5e-3, 0.026, 0.057, 0.068, 22);
        }, 0.467 * s2);
      }
      if (!bunny) for (let j = 0; j < 3; j++) {
        b3.in((0.057 + j * 0.042) * s2, 0.242 + 0.014 * j, 0.243 - 0.029 * j, 0, () => b3.ball(15903589, 0, 0, 0, 0.014, 0.046, 0.013, 14), (0.152 + 0.211 * j) * s2);
      }
    }
    if (!bunny) {
      b3.ball(crown, 0, 0.232, 0.218, 0.081, 0.103, 0.073, 28);
      b3.in(0, 0.174, 0.254, 0, () => b3.ball(coat, 0, 0, 0, 0.037, 0.089, 0.055, 26));
      b3.ball(16772527, 0, 0.219, 0.293, 0.018, 0.039, 8e-3, 21);
    }
  }, velvet(), "\u30CF\u30FC\u30C8\u578B\u306E\u9854\u7FBD");
  const mouth = group(head, 0, -0.099, 0.364);
  const snout = group(mouth), chin = group(mouth, 0, -0.03, 0.012);
  if (!bunny) {
    built(snout, (b3) => {
      b3.ball(16750372, 0, 0, 0.019, 0.067, 0.044, 0.065, 30);
      b3.ball(16761659, 0, 0.013, 0.027, 0.058, 0.034, 0.059, 26);
      b3.in(0, -3e-3, 0.057, 0, () => b3.ball(amber, 0, 0, 0, 0.035, 0.047, 0.031, 24), 0, 0.415);
      b3.ball(16771722, -0.017, 0.029, 0.072, 0.012, 9e-3, 8e-3, 10);
    }, { roughness: 0.419 });
    built(chin, (b3) => b3.ball(16088357, 0, 0, 0.021, 0.049, 0.039, 0.045, 29), { roughness: 0.46 });
  } else {
    built(snout, (b3) => {
      for (const s2 of [-1, 1]) b3.ball(16774877, 0.066 * s2, 0.011, 0.026, 0.081, 0.061, 0.05, 27);
      b3.ball(7157571, 0, 0.039, 0.062, 0.038, 0.026, 0.018, 23);
      b3.path(dust, [[-0.071, -6e-3, 0.077], [-0.042, -0.019, 0.077], [0, -4e-3, 0.081], [0.041, -0.019, 0.077], [0.071, -6e-3, 0.077]], 6e-3, 15);
    }, cotton);
  }
  const lips = group(mouth, 0, -0.047, 0.04);
  built(lips, (b3) => {
    b3.ball(5641769, 0, -3e-3, 0.011, 0.051, 0.046, 0.038, 24);
    b3.ball(rose, 0, -0.021, 0.039, 0.034, 0.023, 0.014, 22);
  }, cotton);
  const face2 = irisPair(head, kind);
  const hat = cap(head, kind);
  const arms = [];
  for (let s2 of [-1, 1]) {
    const shoulder = group(body2, s2 * 0.268, 0.344, 0);
    built(shoulder, (b3) => {
      b3.ball(tunic, 0, -0.127, 5e-3, 0.108, 0.222, 0.144, 28);
      b3.cyl(tunic, 0, -0.139, 0, 0.089, 0.116, 0.176, 23);
      b3.cyl(gold, 0, -0.217, 0, 0.119, 0.124, 0.021, 27);
      b3.cyl(ink, 0, -0.238, 0, 0.12, 0.119, 0.03, 27);
      b3.cyl(gold, 0, -0.261, 0, 0.119, 0.118, 0.012, 24);
      b3.ball(coat, 4e-3 * s2, -0.293, 0, 0.096, 0.129, 0.114, 27);
      for (let i = 0; i < 3; i++) {
        b3.in(8e-3 * s2, -0.303, -0.072 + i * 0.072, 0, () => b3.ball(bunny ? milk : i === 1 ? pad : 16038518, 0, -0.049, 0, 0.068, 0.104 - 0.017 * abs3(i - 1), 0.052, 22), 0.061 * s2, (i - 1) * -0.235);
      }
      b3.ball(pad, 0.013 * s2, -0.306, 0.113, 0.047, 0.066, 0.052, 18);
    }, velvet(), "\u7FBD");
    const tip = group(shoulder, 0, -0.437, 0);
    arms.push({ s: s2, shoulder, tip });
  }
  const meridian = kind === "pilot" ? 1.637 : kind === "dad" ? 0.196 : kind === "mina" ? 0.451 : 3.111;
  const bendY = body2.position.y, neck = head.position.y;
  const act = (t, o = {}) => {
    const { yaw = 0, tilt = 0, pan = 0, pitch = 0, bow = 0, lift = 0, right = 0.12, left = 0.16, reachR = 0.19, reachL = 0.2, point: point2 = 0, hello = 0, look: look3 = 0, down = 0, smile: smile2 = 0, feel = 0, step: step3 = 0, stride = 0, spin = 0 } = o;
    const a3 = t + meridian, weight = step3 * S3(stride);
    const talk = o.say ?? voice(who, t);
    const blink = max3(pulse((a3 + 0.317) % 3.31 - 0.771, 0.081), pulse((a3 + 0.527) % 7.128 - 3.215, 0.073));
    const shut = max3(smile2, blink);
    g.rotation.y = yaw;
    g.position.set(o.x ?? x, o.y ?? y, o.z ?? z);
    for (const { boot, y: dy, s: s2 } of contacts) {
      const swing2 = max3(0, s2 * C4(stride)) * step3;
      boot.rotation.x = 0.483 * swing2;
      boot.position.y = swing2 * 0.114;
      boot.position.z = 0.053 + s2 * 6e-3 + 0.209 * s2 * weight;
    }
    body2.rotation.set(bow + 0.018 * C4(2.143 * a3) + step3 * 0.121, spin + 0.036 * S3(a3 * 3.139) + 0.087 * weight, 0.03 * S3(a3 * 3.376) + 0.076 * weight - 0.018 * hello);
    body2.position.y = bendY + lift + 0.012 * S3(3 * a3) + 0.012 * talk + 0.047 * abs3(weight);
    head.position.y = neck + 9e-3 * S3(3.272 * a3);
    head.rotation.set(pitch + 0.026 * C4(a3 * 3.714) + 0.041 * talk, pan + 0.05 * S3(a3 * 2.452), tilt + 0.044 * C4(a3 * 3.377) + 0.054 * weight);
    face2(a3, look3, down, shut, feel);
    hat.rotation.x = -0.03 + 0.02 * S3(4.43 * a3) + 0.083 * talk;
    tufts.forEach((e, i) => {
      e.rotation.z = (i ? 1 : -1) * (bunny ? -0.204 + 0.151 * S3(5.211 * a3 + i) - 0.259 * hello : -0.057 + 0.079 * S3(4.8 * a3 + i) + 0.183 * tilt);
    });
    tail.rotation.set(0.427 + 0.23 * S3(5.183 * a3) + 0.71 * step3, 0, 0.171 + 0.217 * C4(a3 * 4.67));
    snout.rotation.x = -0.219 * talk;
    chin.position.y = -0.026 - 0.084 * talk;
    chin.rotation.x = 0.662 * talk;
    lips.visible = talk > 0.075;
    lips.scale.set(0.83 + 0.343 * talk, 0.31 + 1.125 * talk, 1);
    for (const { s: s2, shoulder } of arms) {
      const reach = s2 < 0 ? reachR : reachL, spread = s2 < 0 ? right : left;
      const wave3 = hello * (s2 === -1 ? 1 : 0), p3 = point2 * (s2 === 1 ? 1 : 0);
      shoulder.rotation.set(-reach - 0.061 * C4(a3 * 4.931 + s2) - 0.803 * p3 - 0.674 * s2 * weight, 0.115 * s2 + 0.034 * S3(4 * a3), (spread + 0.142 + 0.051 * C4(4.133 * a3 + s2) + 0.943 * p3 + (1.894 + 0.37 * S3(12.346 * a3)) * wave3) * s2, "YXZ");
    }
    return lock(head, [0, -0.045, 0.193]);
  };
  return { g, head, body: body2, pivot: head, arms, act, shadow, who };
}
var palmAxis = V2(0, -1, 0);

// night/buildings.mjs
var iron = 2899813;
var emerald = 1271646;

// night/garden.mjs
var flowers = [16739188, 16759867, 16772046, 6543341, 16409780, 14893885, 9016831, 16751687];
function floret(b3, x, y, z, s2, c, lean = 0, a3 = 0, mode = 0) {
  b3.in(x, y, z, a3, () => {
    if (mode === 1) {
      b3.ball(c, 0, 0.028, 0, 0.079, 0.083, 0.073, 9);
    } else {
      wheel(6, (p2) => b3.in(0, 0, 0, 0, () => b3.ball(c, 0, 0.067, 0.018, 0.041, 0.061, 0.034, 7), p2));
      b3.ball(c === gold ? red : gold, 0, 0, 0.043, 0.059, 0.062, 0.054, 8);
    }
  }, 0, lean, s2);
}
function bouquet(b3, x, y, z, r2, seed2, detail = true) {
  const k = rng(seed2);
  b3.in(x, y, z, 0, () => {
    b3.cyl(seed2 % 3 ? 9977906 : teal, 0, 0.107, 0, 0.179, 0.116, 0.223, 18);
    b3.ring(gilt, 0.176, 0.201, 0.027, 17, 5);
    for (let i = 0; i < (detail ? 11 : 5); i++) {
      const col = flowers[(seed2 + Math.floor(k() * 4)) % 8], a3 = i * 2.3971, d = 0.089 + Math.sqrt(i / 17) * 0.184, h2 = 0.316 + 0.217 * k();
      b3.rod(i % 2 ? 3566674 : 3304012, [0, 0.149, 0], [d * S3(a3), h2, d * C4(a3)], 0.014, 6);
      b3.in(0, 0.235, 0, a3, () => b3.in(0, 0.074, 0.169, 0, () => b3.ball(i % 2 ? 1213813 : 9218882, 0, 0, 0, 0.057, 0.035, 0.187, 7), 0, -0.297));
      floret(b3, d * S3(a3), h2, d * C4(a3), 0.801, col, -0.284 - 0.673 * k(), a3, detail && i % 5 ? 0 : 1);
    }
  }, 0, 0, r2);
}
function nightBloom(root, c = 16761170, k = 0) {
  const flower3 = group(root), s2 = group(flower3);
  const wings2 = [], centres = [];
  const branch = built(flower3, (b3) => {
    b3.path(emerald, [[0, -0.57, 0], [0.042, -0.314, -0.067], [-0.024, -0.11, 0], [0, 0, 0]], 0.013, 23);
    for (let j = 0; j < 4; j++) b3.in(0, -0.21 - j * 0.086, 0, j * 2.399, () => {
      b3.sheet(j % 2 ? 7186230 : 1144674, 14, 6, (u2, w) => [S3(u2 * pi3) ** 0.76 * (w - 0.5) * 0.169, 0.112 * u2 + 0.048 * S3(u2 * pi3) - 0.084 * S3(w * pi3) * S3(u2 * pi3) * 0.416, 0.293 * u2]);
      b3.path(8693845, [[0, 0, 0], [0, 0.079, 0.131], [0, 0.111, 0.286]], 43e-4, 13, 5);
    });
  });
  const head = group(s2), gem3 = group(head);
  const core = built(gem3, (b3) => {
    b3.ball(16034322, 0, 0.018, 0, 0.049, 0.046, 0.05, 23);
    for (let i = 0; i < 28; i++) {
      const a3 = i * 2.399, d = 0.046 * Math.sqrt((i + 1) / 28), h2 = 0.084 - 0.039 * i / 28;
      const x = S3(a3) * d, z = C4(a3) * d;
      b3.rod(15042341, [x, 0, z], [x, h2, z], 2e-3, 5);
      b3.ball(i % 3 ? 16769614 : milk, x, h2, z, 5e-3, 8e-3, 5e-3, 8);
    }
  }, lit(2.137));
  for (let j = 0; j < 2; j++) {
    const n = 6;
    wheel(n, (a3, i) => {
      const seat = group(head);
      seat.rotation.y = a3 + j * 0.501;
      const p2 = group(seat, 0, 7e-3 * j, 0.017);
      const len = 0.268 - j * 0.069;
      const b3 = built(p2, (y) => {
        const sample = (u2, w) => [Math.pow(Math.max(0, S3(pi3 * u2)), 0.706) * (2 * w - 1) * (0.084 + 0.037 * u2), 0.054 * S3(u2 * pi3) - 0.071 * u2 ** 4 + 0.044 * (1 - S3(pi3 * w)) * S3(pi3 * u2), u2 * len];
        y.sheet(j ? hex(c, 16774856, 0.461).getHex() : c, 16, 9, sample);
        y.path(milk, mapEach(15, (h2) => {
          const q3 = sample(h2 / 14, 0.5);
          q3[1] += 2e-3;
          return q3;
        }), 27e-4, 22, 5);
        y.path(j ? cream : gold, mapEach(15, (h2) => sample(h2 / 14, 0)), 23e-4, 19, 4);
      }, { roughness: 0.676, emissive: new T4.Color(c), emissiveIntensity: 0.067 });
      wings2.push([p2, b3, j, i]);
    });
  }
  const light = halo(gem3, [0, 0.086, 0], 1.23, c, 0.345);
  const glows = mapEach(13, (i) => halo(gem3, [0, 0.12, 0], 0.18, i % 2 ? 16767080 : milk, 0.1));
  return { flower: flower3, tick(t, f) {
    const n = sat(f);
    s2.rotation.set(-0.091 + 0.043 * C4(t * 4 + k), 0.279 * S3(2.014 * t + 1.349 * k), 0.047 * S3(t * 2.331 + k));
    head.rotation.x = 0.651 + 0.338 * n;
    for (const [p2, b3, j, i] of wings2) {
      const a3 = ramp(0.049 * j + 0.044 * C4(i + k), 0.747 + 0.191 * j + 0.061 * S3(i), n);
      p2.rotation.x = -1.538 + a3 * (1.517 - j * 0.369) + 0.168 * S3(pi3 * a3 * 2) + 0.067 * S3(t * 5 + i) * a3;
      b3.material.emissiveIntensity = 0.022 + 0.138 * a3 + 0.164 * pulse(a3 - 0.678, 0.183);
      p2.scale.x = 0.328 + 0.669 * a3;
    }
    gem3.scale.setScalar(0.411 + 0.618 * n);
    core.material.color.setScalar(1.911 + 0.541 * S3(t * 6.177));
    light.material.opacity = n * 0.624 + 0.181 * pulse(n - 0.741, 0.161);
    glows.forEach((h2, i) => {
      const w = frac(t * 0.341 + i * 0.4137), a3 = i * 2.39;
      h2.position.set(S3(a3 + w) * (0.057 + w * 0.413), 0.058 + 0.372 * w, 0.467 * w + 0.094 * C4(a3));
      h2.material.opacity = n * 0.742 * S3(w * pi3) ** 1.539;
      h2.scale.setScalar(0.123 * (1 + 0.614 * C4(7 * t + i)));
    });
  } };
}
function handcart(parent) {
  const g = group(parent), wheels = [];
  built(g, (b3) => {
    b3.box(wood, 0, 0.341, 0, 1.245, 0.127, 0.831);
    for (let s2 of [-1, 1]) {
      b3.box(13464884, 0, 0.506, 0.391 * s2, 1.279, 0.247, 0.067);
      b3.box(gold, 0, 0.592, 0.435 * s2, 1.297, 0.047, 0.046);
      for (let j = 0; j < 9; j++) b3.box(s2 === 1 ? 9844517 : wood, j * 0.146 - 0.584, 0.493, 0.424 * s2, 0.069, 0.166, 0.044);
      b3.box(gilt, 0.593 * s2, 0.498, 0, 0.08, 0.234, 0.859);
      b3.rod(8274214, [-0.466, 0.301, 0.316 * s2], [-1.171, 0.551, 0.333 * s2], 0.039);
      for (let j = 0; j < 2; j++) b3.ball(amber, j ? 0.61 : -0.61, 0.679, 0.414 * s2, 0.046, 0.064, 0.046);
    }
    b3.rod(iron, [-1.157, 0.546, -0.347], [-1.157, 0.546, 0.347], 0.044, 12);
    b3.rod(ink, [0, 0.302, -0.52], [0, 0.302, 0.52], 0.056, 13);
    b3.rod(iron, [0.541, 0.32, -0.34], [0.541, 0.32, 0.34], 0.049, 12);
    for (let i of [-1, 1]) {
      b3.cyl(wood, 0.547, 0.219, 0.28 * i, 0.038, 0.042, 0.27, 11);
      disk(b3, ink, 0.547, 0.084, 0.28 * i, 0.088, 0.08, 12);
    }
    for (let i = 0; i < 4; i++) bouquet(b3, (i - 1.5) * 0.288, 0.408, -0.156, 0.694, i * 3 + 27);
    for (let i = 0; i < 3; i++) bouquet(b3, i * 0.383 - 0.386, 0.409, 0.164, 0.63, i * 4 + 49);
  });
  for (let s2 of [-1, 1]) {
    const h2 = group(g, 0, 0.303, 0.492 * s2);
    built(h2, (b3) => {
      b3.tor(ink, 0, 0, 0, 0.269, 0.033, true, 36);
      b3.tor(gilt, 0, 0, 0, 0.237, 0.017, true, 32);
      wheel(10, (a3) => b3.rod(wood, [0, 0, 0], [S3(a3) * 0.241, C4(a3) * 0.241, 0], 0.014, 6));
      disk(b3, teal, 0, 0, 0, 0.078, 0.174, 20);
      disk(b3, amber, 0, 0, s2 * 0.102, 0.046, 0.031, 15);
    });
    wheels.push(h2);
  }
  const flora = [16736410, 16760115, 8177663, 16701377, 14890860].map((c, j) => {
    const t = nightBloom(g, c, j * 1.341);
    t.flower.position.set((j - 2) * 0.236, 0.864 + 0.169 * S3(1.25 * j), 0.135 + 0.107 * C4(j * 1.964));
    t.flower.scale.setScalar([0.539, 0.761, 1.203, 0.732, 0.669][j]);
    t.flower.rotation.z = 0.1 * (2 - j);
    return t;
  });
  const sh = soft(g, ink, 0, 6e-3, 0, 0.93, 0.741, 0.572);
  return { g, wheels, flora, tick(t, x, z, turn = 0, phase = 1) {
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    wheels.forEach((a3) => a3.rotation.z = -x / 0.301);
    flora.forEach((q3, j) => q3.tick(t, seg(52.637 + 0.175 * abs3(j - 2), 54.52 + 0.2 * abs3(j - 2), t)));
  } };
}

// cast.mjs
import * as T46 from "three";

// stationery.mjs
import * as T7 from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// press.mjs
import * as T6 from "three";
var { sin: sin2, cos: cos2, PI: pi5 } = Math;
var two = 2 * pi5;

// stationery.mjs
var { sin: sin3, cos: cos3, PI: pi6, max: max5, min: min5, floor: floor2 } = Math;
var V3 = (...v4) => new T7.Vector3(...v4);
function group2(parent, x = 0, y = 0, z = 0) {
  const g = new T7.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function mesh3(parent, geo2, mat4, x = 0, y = 0, z = 0) {
  const m = new T7.Mesh(geo2, mat4);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// set.mjs
import * as T45 from "three";

// ../footfall/studio/railway.mjs
import * as T34 from "three";

// ../footfall/studio/airchart.mjs
import * as T33 from "three";

// ../footfall/studio/sky-arrival.mjs
import * as T31 from "three";

// ../footfall/studio/structures.mjs
import * as T8 from "three";
var tau4 = Math.PI * 2;
var cos4 = Math.cos;
var sin4 = Math.sin;
var pi7 = Math.PI;
var C5 = { ink: 1586258, nav: 3360375, white: 16776954, pearl: 15661055, ice: 12903423, lilac: 10334703, red: 16728121, coral: 16737888, orange: 16746022, gold: 16759569, lemon: 16771914, blue: 3246066, teal: 572606, mint: 4582858, green: 6735438, pink: 16405142, plum: 9065960 };
var { ink: ink4, nav, white: white2, pearl, ice: ice2, lilac, red: red3, coral, orange: orange2, gold: gold3, lemon: lemon2, blue: blue3, teal: teal2, mint: mint2, green, pink, plum: plum2 } = C5;
var hues = [red3, orange2, gold3, teal2, blue3, pink, green, plum2];
var group3 = () => new T8.Group();
var V4 = (...a3) => new T8.Vector3(...a3);
var mats2 = /* @__PURE__ */ new Map();
function place(p2, m, x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0) {
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz, "YXZ");
  p2.add(m);
  return m;
}
function mesh4(p2, g, c, ...a3) {
  if (!mats2.has(c)) mats2.set(c, new T8.MeshStandardMaterial({ color: c, roughness: 0.74 }));
  return place(p2, new T8.Mesh(g, mats2.get(c)), ...a3);
}
var unit = new T8.BoxGeometry();
function box3(p2, c, x, y, z, w, h2, d, ...r2) {
  let m = mesh4(p2, unit, c, x, y, z, ...r2);
  m.scale.set(w, h2, d);
  return m;
}
function ball(p2, c, x, y, z, w, h2 = w, d = w, n = 16) {
  let m = mesh4(p2, new T8.SphereGeometry(1, n, Math.round(n * 0.625)), c, x, y, z);
  m.scale.set(w, h2, d);
  return m;
}
function cyl(p2, c, x, y, z, t, b3, h2, n = 32, ...r2) {
  return mesh4(p2, new T8.CylinderGeometry(t, b3, h2, n), c, x, y, z, ...r2);
}
function rim(p2, c, x, y, z, r2, w, vert = false, n = 64, len = tau4, angle = 0) {
  let m = mesh4(p2, new T8.TorusGeometry(r2, w, 7, n, len), c, x, y, z);
  m.rotation.set(vert ? 0 : pi7 / 2, 0, angle);
  return m;
}
function arc2(p2, c, y, r2, w, a3, b3, h2 = 0.09, n = 56) {
  let s2 = new T8.Shape();
  s2.absarc(0, 0, r2 + w / 2, a3, b3, false);
  s2.absarc(0, 0, r2 - w / 2, b3, a3, true);
  s2.closePath();
  return mesh4(p2, new T8.ExtrudeGeometry(s2, { depth: h2, curveSegments: Math.max(3, Math.ceil(n * (b3 - a3) / tau4)), bevelEnabled: false }), c, 0, y + h2 / 2, 0, 0, 0, pi7 / 2);
}
function rod2(p2, c, a3, b3, r2, t = r2, n = 8) {
  let u2 = V4(...a3), v4 = V4(...b3), d = v4.clone().sub(u2), m = cyl(p2, c, ...u2.add(v4).multiplyScalar(0.5).toArray(), t, r2, d.length(), n);
  m.quaternion.setFromUnitVectors(V4(0, 1, 0), d.normalize());
  return m;
}
function curve2(p2, c, points2, w, n = 22) {
  return mesh4(p2, new T8.TubeGeometry(new T8.CatmullRomCurve3(points2.map((t) => V4(...t))), n, w, 6, false), c);
}
function plate(p2, c, pts, z, d = 0.08, bevel = 0) {
  let s2 = new T8.Shape(pts.map(([x, y]) => new T8.Vector2(x, y)));
  s2.closePath();
  return mesh4(p2, new T8.ExtrudeGeometry(s2, { depth: d, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }), c, 0, 0, z);
}
function radial(p2, n, r2, y, fn, offset = 0) {
  for (let i = 0; i < n; i++) {
    let a3 = i * tau4 / n + offset;
    fn(place(p2, group3(), r2 * sin4(a3), y, r2 * cos4(a3), a3), i, a3);
  }
}
var architecture = [];
function asset(id, name, fn, category = "\u8857\u3068\u5EFA\u7BC9") {
  architecture.push({ id, name, category, make: () => {
    let p2 = group3();
    fn(p2);
    return p2;
  } });
}
asset("atoll", "\u771F\u73E0\u8C9D\u306E\u6D6E\u5CF6", (p2) => {
  cyl(p2, white2, 0, -0.034, 0, 1, 0.99, 0.068, 96);
  cyl(p2, ice2, 0, -0.114, 0, 0.978, 0.88, 0.105, 96);
  let profile2 = [[1e-3, -0.81], [0.15, -0.785], [0.33, -0.704], [0.55, -0.58], [0.72, -0.414], [0.86, -0.25], [0.94, -0.1]].map((a3) => new T8.Vector2(...a3));
  mesh4(p2, new T8.LatheGeometry(profile2, 72), pearl);
  for (let [y, r2, w, c] of [[-0.064, 0.99, 8e-3, nav], [-0.08, 0.98, 0.012, white2], [-0.15, 0.91, 0.031, lilac], [-0.18, 0.91, 9e-3, ink4], [-0.42, 0.714, 0.012, white2], [-0.71, 0.325, 0.017, blue3], [-0.765, 0.196, 0.025, white2]]) rim(p2, c, 0, y, 0, r2, w, false, 88);
  rim(p2, ice2, 0, 1e-3, 0, 0.925, 7e-3, false, 96);
  rim(p2, nav, 0, 3e-3, 0, 0.898, 2e-3, false, 96);
  radial(p2, 64, 0.862, 28e-5, (g, i) => {
    box3(g, i % 8 ? ice2 : teal2, 0, 0, 0, 9e-3, 46e-5, i % 8 ? 0.021 : 0.047);
  });
  radial(p2, 72, 0.951, -0.111, (g, i) => box3(g, i % 6 ? nav : red3, 0, 0, 0, 0.027, 0.035, 0.017));
  radial(p2, 32, 0.71, -0.385, (g, i) => {
    let m = ball(g, i % 4 ? ice2 : lilac, 0, 0, 0, 0.032, 0.065, 0.016, 8);
    m.rotation.x = 0.7;
  });
  radial(p2, 16, 0.417, -0.634, (g, i) => {
    box3(g, ice2, 0, 0, 0, 0.023, 6e-3, 0.155, 0, 0, -0.54);
    ball(g, teal2, 0, 0.013, 0.088, 0.022, 0.022, 0.022, 7);
  });
  cyl(p2, ice2, 0, -0.818, 0, 0.17, 0.07, 0.1);
  cyl(p2, nav, 0, -0.877, 0, 0.075, 0.075, 0.018);
  ball(p2, teal2, 0, -0.893, 0, 0.048, 0.065, 0.048);
});
asset("crown", "\u743A\u746F\u306E\u56DE\u5ECA", (p2) => {
  cyl(p2, white2, 0, 1.88, 0, 11.7, 12, 3.76, 96);
  cyl(p2, nav, 0, 2.04, 0, 11.9, 11.9, 2.3, 96);
  for (let [y, r2, c, w] of [[0.03, 12.36, ink4, 0.14], [0.23, 12.4, white2, 0.2], [0.48, 12.18, red3, 0.135], [0.75, 12.1, ice2, 0.115], [3.25, 12.03, ice2, 0.18], [3.42, 12.24, gold3, 0.13], [3.73, 12.38, white2, 0.2], [3.94, 12.32, ink4, 0.049]]) rim(p2, c, 0, y, 0, r2, w, false, 96);
  radial(p2, 40, 11.95, 0, (q3, i) => {
    let c = hues[(i * 5 + 1) % 8];
    box3(q3, white2, 0.935, 2, 0, 0.26, 2.54, 0.43);
    box3(q3, c, 0, 1.91, 0, 1.47, 1.96, 0.18);
    box3(q3, ink4, 0, 1.69, 0.16, 1.1, 1.65, 0.15);
    box3(q3, teal2, 0, 1.55, 0.26, 0.92, 1.37, 0.07);
    box3(q3, white2, 0, 1.55, 0.31, 0.055, 1.36, 0.04);
    box3(q3, white2, 0, 2.2, 0.31, 0.95, 0.06, 0.04);
    for (let k = -2; k <= 2; k++) box3(q3, k % 2 ? white2 : c, k * 0.31, 2.75, 0.39, 0.31, 0.14, 0.91, 0, 0, 0.32);
    ball(q3, white2, 0, 3.11, 0.27, 0.15, 0.15, 0.09, 8);
    for (let j of [-1, 1]) {
      box3(q3, gold3, j * 0.121, 1.58, 0.367, 0.042, 0.193, 0.041);
      box3(q3, white2, j * 0.64, 1.37, 0.23, 0.046, 0.83, 0.058);
    }
    box3(q3, ice2, 0, 0.897, 0.373, 1.32, 0.073, 0.52);
    box3(q3, nav, 0, 0.946, 0.492, 0.896, 0.044, 0.249);
    for (let k = -2; k <= 2; k++) box3(q3, k % 2 ? white2 : c, k * 0.31, 2.516, 0.816, 0.303, 0.193, 0.053);
  });
  cyl(p2, pearl, 0, 4.03, 0, 12.49, 12.49, 0.17, 96);
  rim(p2, teal2, 0, 4.13, 0, 11.74, 0.044);
});
asset("organ", "\u96F2\u306E\u30D1\u30A4\u30D7\u30AA\u30EB\u30AC\u30F3", (p2) => {
  cyl(p2, ice2, 0, 0.69, 0, 8.8, 9.4, 1.38, 72);
  cyl(p2, white2, 0, 1.43, 0, 9.46, 9.46, 0.19, 72);
  rim(p2, nav, 0, 1.25, 0, 9.31, 0.13);
  radial(p2, 30, 7.44, 1.46, (q3, i, a3) => {
    const h2 = 2.4 + Math.sin(a3) ** 2 * 5.7 + (1 - Math.cos(a3)) * 4.3 + 1.7 * Math.sin(a3 * 8) ** 2, c = [teal2, ice2, blue3, nav, ice2][i % 5];
    cyl(q3, white2, 0, h2 * 0.5, 0, 0.56, 0.67, h2, 14);
    for (let d of [0.52, 0.81]) cyl(q3, c, 0, h2 - d, 0, 0.596, 0.596, 0.18, 14);
    cyl(q3, c, 0, h2, 0, 0.762, 0.56, 0.38, 14);
    cyl(q3, ink4, 0, h2 + 0.2, 0, 0.6, 0.6, 0.02, 14);
    rim(q3, white2, 0, h2 + 0.2, 0, 0.716, 0.068, false, 16);
    for (let j of [-1, 1]) {
      box3(q3, ice2, j * 0.23, h2 / 2, 0.53, 0.053, Math.max(0.26, h2 - 2.4), 0.071);
      box3(q3, gold3, j * 0.213, h2 - 1.44, 0.606, 0.048, 0.581, 0.064);
    }
    cyl(q3, nav, 0, 0.24, 0, 0.694, 0.724, 0.22, 14);
    cyl(q3, gold3, 0, 0.48, 0, 0.69, 0.69, 0.099, 14);
    box3(q3, nav, 0, h2 - 1.42, 0.556, 0.47, 0.47, 0.06);
    box3(q3, gold3, 0, h2 - 1.58, 0.62, 0.47, 0.094, 0.1);
    if (i % 2 == 0) {
      cyl(q3, gold3, 0, h2 + 1, 0, 0.04, 0.04, 1.8, 6);
      ball(q3, red3, 0, h2 + 1.98, 0, 0.17, 0.24, 0.17, 8);
    }
  });
  cyl(p2, nav, 0, 6.7, 0, 2.54, 5.8, 11, 36);
  cyl(p2, white2, 0, 6.73, 0, 2.83, 5.1, 11.2, 12);
  for (let i = 0; i < 6; i++) rim(p2, i % 2 ? gold3 : red3, 0, 2.9 + i * 1.45, 0, 4.69 - i * 0.3, 0.15, false, 48);
});
asset("rose", "\u516B\u8272\u306E\u98A8\u8AAD\u307F\u8ECA", (p2) => {
  for (let [r2, w, c, z] of [[8.3, 0.11, nav, -0.78], [8.72, 0.066, gold3, -0.77], [6.9, 0.24, white2, -0.7], [6.8, 0.089, teal2, -0.45], [3.38, 0.2, nav, -0.49]]) rim(p2, c, 0, 0, z, r2, w, true, 96);
  for (let i = 0; i < 8; i++) {
    let q3 = place(p2, group3(), 0, 0, 0, 0, i * pi7 / 4), c = [red3, orange2, gold3, teal2, blue3, plum2, pink, coral][i];
    let s2 = new T8.Shape();
    s2.moveTo(-0.58, 1.55);
    s2.bezierCurveTo(-1, 4.4, -0.96, 7.15, 2.8, 9.35);
    s2.bezierCurveTo(2.22, 7.11, 4.7, 6.62, 3.32, 5.46);
    s2.quadraticCurveTo(1, 4.33, 0.46, 1.55);
    s2.closePath();
    mesh4(q3, new T8.ExtrudeGeometry(s2, { depth: 0.39, bevelEnabled: true, bevelSize: 0.085, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 14 }), c);
    plate(q3, white2, [[-0.54, 3.25], [-0.36, 5.78], [0.65, 7.47], [2.21, 8.86], [0.69, 6.7]], 0.421, 0.02);
    plate(q3, lemon2, [[0.4, 4.45], [1.51, 5.53], [3.12, 5.86], [2.33, 6.68], [1.4, 6.19]], 0.426, 0.025);
    for (let j = 0; j < 4; j++) ball(q3, white2, 0.835 + j * 0.214, 4.534 + 0.294 * j, 0.476, 0.073, 0.073, 0.034, 9);
    curve2(q3, white2, [[0, 1.8, 0.56], [0.37, 4.7, 0.55], [1.69, 7.72, 0.56]], 0.06, 11);
    ball(q3, ink4, 0, 8.28, -0.77, 0.23, 0.23, 0.19, 10);
    ball(q3, white2, 0, 8.28, -0.54, 0.12, 0.12, 0.08, 8);
    for (let k = 0; k < 6; k++) {
      let a3 = k * pi7 / 24;
      box3(q3, k === 0 ? red3 : nav, 8.99 * sin4(a3), 8.99 * cos4(a3), -0.71, 0.08, k == 0 ? 0.63 : 0.21, 0.18, 0, -a3);
    }
  }
  for (let i = 0; i < 32; i++) {
    let a3 = i * pi7 / 16;
    ball(p2, i % 2 ? gold3 : ink4, 2.076 * sin4(a3), 2.076 * cos4(a3), 0.901, 0.073, 0.073, 0.066, 9);
  }
  for (let [r2, z, c] of [[2.42, 0.56, ink4], [2.21, 0.73, white2], [1.94, 0.88, gold3], [1.52, 1, nav]]) cyl(p2, c, 0, 0, z, r2, r2, 0.24, 64, 0, 0, pi7 / 2);
  let st = [];
  for (let i = 0; i < 16; i++) {
    let a3 = i * pi7 / 8, r2 = i % 2 ? 0.46 : i % 4 ? 0.99 : 1.43;
    st.push([r2 * sin4(a3), r2 * cos4(a3)]);
  }
  plate(p2, white2, st, 1.12, 0.114, 0.02);
  ball(p2, teal2, 0, 0, 1.25, 0.43, 0.43, 0.27, 20);
  rim(p2, orange2, 0, 0, 1.1, 1.63, 0.066, true);
});
asset("spire", "\u3072\u3070\u308A\u306E\u9418\u697C", (p2) => {
  cyl(p2, white2, 0, 3.57, 0, 0.93, 1.32, 7.14, 12);
  cyl(p2, nav, 0, 6.94, 0, 1.11, 1.19, 1.73, 12);
  radial(p2, 8, 1.09, 7, (q3, i) => {
    box3(q3, white2, 0, 0, 0, 0.18, 1.75, 0.26);
    box3(q3, gold3, 0.35, 0, -0.15, 0.11, 1, 0.18);
  });
  for (let y of [1.2, 5.92, 7.83]) {
    rim(p2, red3, 0, y, 0, 1.29, 0.14, false, 16);
    rim(p2, gold3, 0, y - 0.24, 0, 1.27, 0.069, false, 16);
  }
  cyl(p2, teal2, 0, 9.15, 0, 0.1, 1.47, 2.57, 16);
  cyl(p2, nav, 0, 10.88, 0, 0.039, 0.049, 1.87, 8);
  ball(p2, gold3, 0, 10.46, 0, 0.29);
  radial(p2, 12, 1.35, 0, (q3, i) => {
    box3(q3, white2, 0, 5.51, 0, 0.17, 0.45, 0.31);
    box3(q3, teal2, 0, 0.76, -0.061, 0.316, 0.53, 0.102);
    rod2(q3, gold3, [0, 7.9, 0.049], [0, 10.47, -1.27], 0.039, 0.019, 6);
  });
  cyl(p2, gold3, 0, 6.82, 0, 0.35, 0.694, 1.03, 18);
  ball(p2, gold3, 0, 6.26, 0, 0.181);
  plate(p2, coral, [[0, 11.12], [0, 11.97], [1.68, 11.53]], 0, 0.045);
  radial(p2, 6, 1.1, 3.92, (q3, i) => {
    box3(q3, blue3, 0, 0, 0, 0.3, 1.7, 0.13);
    box3(q3, white2, 0, 0, 0.1, 0.07, 1.7, 0.06);
  });
});
asset("schooner", "\u98A8\u5207\u308A\u306E\u5927\u5E06", (p2) => {
  rod2(p2, nav, [0, 0, 0], [3, 17, 0], 0.24, 0.095, 9);
  for (let j = 0; j < 2; j++) {
    let pts = [], ix = [], co2 = [];
    for (let v4 = 0; v4 <= 12; v4++) for (let u2 = 0; u2 <= 10; u2++) {
      let s2 = u2 / 10, t = v4 / 12, b3 = j ? 1 - t : 1 - Math.pow(t, 2.8), x = 3 * t + (j ? -4 : 7) * b3 * s2;
      pts.push(x, 1 + 15 * t + 1.25 * sin4(pi7 * s2) * (1 - t), 1.9 * sin4(pi7 * s2) * b3);
      if (v4 && u2) {
        let i = v4 * 11 + u2;
        ix.push(i - 12, i - 1, i, i - 12, i, i - 11);
      }
    }
    let g = new T8.BufferGeometry();
    g.setAttribute("position", new T8.Float32BufferAttribute(pts, 3));
    g.setIndex(j ? ix : ix.reverse());
    g.computeVertexNormals();
    mesh4(p2, g, j ? gold3 : white2);
    let h2 = g.clone();
    h2.setIndex([...g.index.array].reverse());
    h2.computeVertexNormals();
    mesh4(p2, h2, j ? orange2 : ice2);
    for (let k = 0; k < 3; k++) {
      let arr = [];
      for (let i = 0; i <= 10; i++) {
        let t = i / 10, b3 = j ? 1 - t : 1 - t ** 2.8, s2 = [1, 0.91, 0.68][k];
        arr.push([3 * t + (j ? -4 : 7) * b3 * s2, 1 + 15 * t + 1.25 * sin4(pi7 * s2) * (1 - t), 1.9 * sin4(pi7 * s2) * b3]);
      }
      curve2(p2, [nav, coral, teal2][k], arr, [0.075, 0.16, 0.057][k]);
    }
  }
  for (let i = 0; i < 12; i++) {
    let y = 1 + 15 * i / 12, x = 3 * i / 12;
    rim(p2, gold3, x, y, 0, 0.21, 0.044, false, 10);
  }
  curve2(p2, ink4, [[3, 17, 0], [5.69, 9.22, -0.112], [7, 1, 0]], 0.035);
  curve2(p2, teal2, [[3, 17, 0], [-1.91, 6.4, -0.12], [-4, 1, 0]], 0.037);
  ball(p2, gold3, 3, 17, 0, 0.32);
  plate(p2, red3, [[3, 16.98], [6, 16.38], [3.9, 16.21], [3, 16.02]], 0, 0.05);
});
asset("terrazzo", "\u5F69\u91C9\u306E\u6E2F\u753A", (p2) => {
  for (let i = 0; i < 11; i++) {
    let a3 = i * 2.4, r2 = Math.sqrt(i) * 0.63, x = r2 * sin4(a3), z = r2 * cos4(a3), h2 = 1.8 + 1.54 * cos4(i * 5) ** 2 + (i < 3 ? 1.8 : 0), c = hues[i % 8];
    let g = place(p2, group3(), x, 0, z, a3);
    cyl(g, white2, 0, h2 * 0.5, 0, 0.52, 0.6, h2, 10);
    cyl(g, c, 0, h2, 0, 0.68, 0.68, 0.24, 10);
    if (i % 2) ball(g, c, 0, h2 + 0.187, 0, 0.59, 0.66, 0.59, 12);
    else cyl(g, c, 0, h2 + 0.49, 0, 0.1, 0.65, 0.8, 10);
    for (let j = 0; j < 3; j++) cyl(g, j == 2 ? c : nav, 0, h2 - 0.4 - 0.56 * j, 0, 0.556 + 0.015 * j, 0.556 + 0.015 * j, 0.21, 10);
    for (let d = 0; d < 8; d++) {
      let a4 = d * pi7 / 4;
      box3(g, white2, 0.567 * sin4(a4), h2 - 0.927, 0.567 * cos4(a4), 0.072, 1.53, 0.083, a4);
    }
    cyl(g, ice2, 0, 0.209, 0, 0.636, 0.664, 0.378, 10);
    if (i % 3 === 0) {
      cyl(g, ink4, 0, h2 + 0.99, 0, 0.026, 0.028, 1.3, 5);
      ball(g, gold3, 0, h2 + 1.63, 0, 0.11, 0.14, 0.11, 6);
    }
  }
});
asset("ribbon", "\u97F3\u968E\u74B0\u72B6\u7DDA", (p2) => {
  for (let j = 0; j < 4; j++) {
    let n = [17, 29, 39, 65][j], r2 = 16 + j * 2.64;
    for (let i = 0; i < n; i++) {
      let a3 = i * tau4 / n, b3 = a3 + tau4 / n * (0.53 + 0.402 * Math.abs(sin4(i * 17 + j)));
      if (i % 7 === 4 && j % 2) continue;
      arc2(p2, [teal2, blue3, plum2, pink, coral, orange2, gold3, mint2][Math.floor(i * 8 / n + j) % 8], 0.8 * j, r2, [1.44, 0.87, 0.49, 0.26][j], a3, b3, 0.29, 92);
      if (j < 2) for (let k = 0; k < 8; k++) {
        let q3 = a3 + (b3 - a3) * (k + 0.5) / 8;
        box3(p2, k % 4 ? white2 : nav, r2 * cos4(q3), 0.8 * j + 0.154, r2 * sin4(q3), k % 4 ? 0.43 : 0.73, 0.028, 0.049, -q3);
      }
    }
    rim(p2, j % 2 ? teal2 : nav, 0, 0.8 * j - 0.21, 0, r2 - 0.46, 0.029, false, 128);
  }
}, "\u7A7A\u3068\u822A\u8DEF");
asset("meridian", "\u4E16\u754C\u6642\u306E\u6C34\u5E73\u7DDA", (p2) => {
  for (let i = 0; i < 108; i++) {
    let a3 = tau4 * i / 108;
    arc2(p2, i % 13 == 6 ? ink4 : i % 7 == 0 ? orange2 : red3, 0, 132, 1.45, a3, a3 + 0.057, 1.72, 164);
    let g = place(p2, group3(), 132 * cos4(a3), 0, 132 * sin4(a3), -a3);
    for (let j = 0; j < 5; j++) {
      let h2 = 1 + ((i * 19 + j * 23) % 37) ** 1.2 * 0.142;
      box3(g, [ice2, pearl, lilac, white2, blue3, teal2][(i + j) % 6], 0, h2 / 2 + 0.92, j * 1.43 - 2.73, 1.6, h2, 1.32);
    }
    if (i % 3 === 0) {
      box3(g, white2, -0.796, 0.03, 0, 0.174, 0.84, 4.52);
      box3(g, orange2, -0.911, 0.08, 0, 0.078, 0.484, 3.44);
    }
    box3(g, ink4, 0, -1.45, 0, 1.5, i % 6 === 0 ? 2 : 0.65, 0.34);
  }
  rim(p2, nav, 0, -2.17, 0, 132, 0.153, false, 260);
  rim(p2, teal2, 0, 3.25, 0, 130, 0.061, false, 270);
}, "\u7A7A\u3068\u822A\u8DEF");

// ../footfall/studio/chapters.mjs
var oldPorts = [1, 2, 5];
var hasGame = (id) => Number.isInteger(id) && id >= 0 && id < 50 && !oldPorts.includes(id);
var newTerrain = (id) => id !== 0 && hasGame(id);
var codex = (id) => String(id + 1).padStart(3, "0");
var diary = [
  ["\u98A8\u5F85\u3061\u306E\u5927\u98A8\u8ECA", "\u671D\u4E00\u756A\u306E\u8FFD\u3044\u98A8", "\u6642\u8A08\u53F0 \u6E2F\u306E\u5E02 \u5408\u594F\u5E83\u5834 \u51FA\u767A\u53F0", "\u5CF6\u3078\u6E21\u308B\u8FFD\u3044\u98A8\u304C\u5439\u304D\u59CB\u3081\u305F\u3002"],
  ["\u65C5\u6642\u8A08\u306E\u5927\u5C4B\u6839", "\u4E8C\u968E\u304B\u3089\u51FA\u767A", "\u4E0A\u968E\u30DB\u30FC\u30E0 \u4E57\u8ECA\u53E3 \u304D\u3063\u3077\u58F2\u308A\u5834 \u5F85\u5408\u5BA4", "\u4E8C\u672C\u306E\u8ECC\u9053\u3092\u629C\u3051\u3066\u3001\u7A7A\u306E\u65C5\u3078\u3002"],
  ["\u82B1\u306E\u5927\u6642\u8A08", "\u9580\u3092\u98FE\u308B\u4E00\u8F2A", "\u73CA\u745A\u306E\u5C0F\u9053 \u91D1\u8272\u306E\u5C0F\u9053 \u7A7A\u8272\u306E\u5C0F\u9053 \u82B1\u8F2A\u306E\u9580", "\u65C5\u4EBA\u306E\u82B1\u304C\u9580\u3067\u3072\u3068\u3064\u306E\u8F2A\u306B\u306A\u3063\u305F\u3002"],
  ["\u592A\u967D\u5100\u3068\u6E21\u308A\u9CE5", "\u767D\u663C\u306E\u661F\u5EA7", "\u5C3E\u7FBD\u306E\u661F \u7FFC\u306E\u661F \u304F\u3061\u3070\u3057\u306E\u661F \u98A8\u5207\u308A\u661F", "\u9752\u7A7A\u306E\u4E2D\u306B\u6E21\u308A\u9CE5\u306E\u59FF\u304C\u6D6E\u304B\u3093\u3060\u3002"],
  ["\u7425\u73C0\u306E\u6B6F\u8ECA\u5BAE", "\u5348\u5F8C\u4E09\u6642\u306E\u5149", "\u73CA\u745A\u5DE5\u623F \u91D1\u7802\u306E\u5742 \u9752\u78C1\u306E\u7A93 \u7D2B\u306E\u6642\u8A08\u5C4B", "\u7425\u73C0\u306B\u9589\u3058\u8FBC\u3081\u3089\u308C\u305F\u5348\u5F8C\u304C\u52D5\u304D\u51FA\u3057\u305F\u3002"],
  ["\u5927\u304D\u306A\u7AEA\u7434", "\u516B\u62CD\u306E\u30A2\u30F3\u30B5\u30F3\u30D6\u30EB", "\u6F14\u594F\u306E\u8F2A \u697D\u5668\u5DE5\u623F \u897F\u306E\u5BA2\u5E2D \u9759\u304B\u306A\u685F\u6A4B", "\u661F\u5F62\u306E\u53CD\u97FF\u677F\u306B\u3001\u3042\u306A\u305F\u306E\u516B\u62CD\u304C\u97FF\u3044\u305F\u3002"],
  ["\u871C\u67D1\u306E\u30C6\u30A3\u30FC\u30DD\u30C3\u30C8", "\u4E09\u6642\u306E\u30D5\u30EB\u30FC\u30C4\u30C6\u30A3\u30FC", "\u871C\u67D1\u7551 \u6843\u306E\u6E29\u5BA4 \u9752\u6797\u6A8E\u5712 \u8D64\u3044\u5B9F\u306E\u5C0F\u9053", "\u7A7A\u306E\u55AB\u8336\u5E97\u306B\u3074\u3063\u305F\u308A\u306E\u679C\u5B9F\u304C\u5C4A\u3044\u305F\u3002"],
  ["\u91D1\u9B5A\u306E\u5E06\u8239", "\u98A8\u306E\u5C0F\u5305", "\u5317\u306E\u5E06\u67F1 \u6771\u306E\u5009\u5EAB \u5357\u306E\u6E21\u3057 \u897F\u306E\u706F\u6A19", "\u3075\u305F\u3064\u306E\u8377\u7269\u3092\u7A4D\u3093\u3060\u91D1\u9B5A\u53F7\u304C\u5E30\u3063\u3066\u304D\u305F\u3002"],
  ["\u958B\u3044\u305F\u672C\u306E\u5BB6", "\u5C0F\u9CE5\u306E\u843D\u3068\u3057\u7269", "\u7A93\u8FBA\u306E\u68DA \u66F8\u7C21\u5BA4 \u8AAD\u66F8\u306E\u4E18 \u7FBD\u6839\u30DA\u30F3\u901A\u308A", "\u672C\u306E\u9593\u3067\u3001\u5C0F\u3055\u306A\u9752\u3044\u7FBD\u6839\u304C\u898B\u3064\u304B\u3063\u305F\u3002"],
  ["\u7A7A\u306E\u6C34\u5DEE\u3057", "\u6700\u521D\u306E\u3072\u3068\u3057\u305A\u304F", "\u5927\u304D\u306A\u6CC9 \u9280\u306E\u53D7\u3051\u76BF \u9752\u3044\u74F6 \u96EB\u306E\u676F", "\u6C34\u5DEE\u3057\u306E\u5148\u304B\u3089\u8679\u8272\u306E\u3057\u305A\u304F\u304C\u843D\u3061\u305F\u3002"],
  ["\u671D\u713C\u3051\u306E\u53CC\u98A8\u8ECA", "\u53CC\u5B50\u306E\u6E2F\u306E\u98A8", "\u6A59\u306E\u57E0\u982D \u6843\u8272\u306E\u5742 \u898B\u5F35\u308A\u306E\u5854 \u93E1\u306E\u685F\u6A4B", "\u4E8C\u3064\u306E\u98A8\u8ECA\u306B\u540C\u3058\u671D\u304C\u6765\u305F\u3002"],
  ["\u671D\u520A\u5217\u8ECA\u306E\u6295\u51FD\u5854", "\u4E00\u756A\u5217\u8ECA\u306E\u5206\u5C90", "\u96C6\u914D\u6240 \u671D\u5E02\u99C5 \u65B0\u805E\u5009\u5EAB \u6642\u8A08\u306E\u756A\u5C0F\u5C4B", "\u671D\u520A\u3092\u8F09\u305B\u305F\u5217\u8ECA\u306E\u9053\u304C\u958B\u3044\u305F\u3002"],
  ["\u30C1\u30E5\u30FC\u30EA\u30C3\u30D7\u306E\u91E3\u9418", "\u671D\u9732\u3092\u5206\u3051\u3066", "\u831C\u306E\u690D\u6728\u5E02 \u671D\u9732\u306E\u4E95\u6238 \u9234\u306E\u6E29\u5BA4 \u904B\u6CB3\u306E\u7AEF", "\u591C\u306E\u3046\u3061\u306B\u9589\u3058\u305F\u82B1\u304C\u3001\u3044\u3063\u305B\u3044\u306B\u958B\u3044\u305F\u3002"],
  ["\u65E5\u306E\u51FA\u306E\u5927\u671B\u9060\u93E1", "\u5730\u5E73\u7DDA\u3092\u306A\u305E\u308B", "\u6C34\u5E73\u5100 \u5915\u661F\u306E\u53F0 \u89B3\u6E2C\u5C0F\u5C4B \u5149\u306E\u5CAC", "\u6771\u306E\u7A7A\u306B\u7D30\u3044\u5149\u306E\u7DDA\u304C\u4F38\u3073\u305F\u3002"],
  ["\u8584\u6C37\u306E\u6247", "\u6C37\u306E\u8272\u898B\u672C", "\u8272\u30AC\u30E9\u30B9\u5E97 \u5927\u6C37\u5BA4 \u89E3\u6C37\u5DE5\u623F \u671D\u65E5\u7A93", "\u671D\u65E5\u306B\u900F\u3051\u308B\u56DB\u3064\u306E\u8272\u304C\u898B\u3048\u305F\u3002"],
  ["\u592A\u9F13\u306E\u76EE\u899A\u307E\u3057\u6642\u8A08", "\u76EE\u899A\u3081\u306E\u884C\u9032", "\u592A\u9F13\u5742 \u8D77\u5E8A\u53F0 \u5587\u53ED\u753A \u97FF\u304D\u306E\u4E18", "\u671D\u306E\u884C\u9032\u304C\u5E83\u5834\u3092\u4E00\u5468\u3057\u305F\u3002"],
  ["\u82FA\u30B8\u30E3\u30E0\u306E\u98A8\u8239\u91DC", "\u671D\u98DF\u306E\u30B8\u30E3\u30E0", "\u82FA\u306E\u68DA \u674F\u306E\u8DEF \u767D\u68A8\u306E\u5EAD \u6728\u82FA\u306E\u4E18", "\u713C\u304D\u305F\u3066\u306E\u30D1\u30F3\u306B\u3001\u8D64\u3044\u30B8\u30E3\u30E0\u304C\u9593\u306B\u5408\u3063\u305F\u3002"],
  ["\u671D\u9727\u306E\u53CC\u80F4\u8239", "\u9727\u306E\u4E2D\u306E\u4E8C\u4FBF", "\u71C8\u706B\u756A \u84EE\u306E\u6CE2\u6B62\u5834 \u6D77\u9727\u4FBF \u6D6E\u685F\u6A4B", "\u9727\u306E\u5411\u3053\u3046\u3067\u4E8C\u672C\u306E\u5E06\u67F1\u304C\u4E26\u3093\u3060\u3002"],
  ["\u7FBD\u6839\u30DA\u30F3\u306E\u66F8\u658E", "\u671D\u306E\u624B\u7D19", "\u925B\u7B46\u306E\u9580 \u7FBD\u6839\u306E\u5EAD \u7D19\u306E\u821F \u30A4\u30F3\u30AF\u6C60", "\u7A93\u8FBA\u306E\u4FBF\u7B8B\u306B\u671D\u306E\u77E5\u3089\u305B\u304C\u5C4A\u3044\u305F\u3002"],
  ["\u671D\u65E5\u3092\u904B\u3076\u6BB5\u3005\u6EDD", "\u8679\u3092\u6E21\u3059\u6C34", "\u8679\u306E\u8CAF\u6C34\u69FD \u4E00\u756A\u6EDD \u4E8C\u756A\u6EDD \u671D\u306E\u6C34\u9580", "\u968E\u6BB5\u306E\u6C34\u304C\u671D\u65E5\u3092\u4E03\u8272\u306B\u5206\u3051\u305F\u3002"],
  ["\u4E09\u65E5\u6708\u306E\u98A8\u898B\u8239", "\u6708\u591C\u306E\u98A8\u5411\u56F3", "\u5317\u6597\u306E\u5854 \u661F\u306E\u6CE2\u6B62\u5834 \u5BB5\u5F85\u3061\u4EAD \u9280\u7802\u306E\u4E18", "\u6708\u306E\u8239\u304C\u591C\u98A8\u3092\u53D7\u3051\u3066\u9032\u307F\u59CB\u3081\u305F\u3002"],
  ["\u6D41\u661F\u306E\u516B\u306E\u5B57\u6A4B", "\u591C\u884C\u4FBF\u306E\u4EA4\u5DEE\u70B9", "\u7720\u308A\u306E\u99C5 \u5929\u306E\u5DDD\u99C5 \u661F\u5C51\u306E\u8ECA\u5EAB \u6708\u5F71\u306E\u99C5", "\u4EA4\u5DEE\u6A4B\u3092\u8D8A\u3048\u3066\u591C\u884C\u4FBF\u304C\u6D41\u308C\u305F\u3002"],
  ["\u661F\u660E\u304B\u308A\u306E\u7761\u84EE", "\u6C34\u93E1\u306E\u82B1\u63A2\u3057", "\u86CD\u306E\u5EAD \u6708\u6843\u306E\u5C4B\u53F0 \u84EE\u306E\u821F \u591C\u9732\u306E\u3057\u305A\u304F", "\u6C34\u9762\u306B\u56DB\u7D44\u306E\u82B1\u3068\u661F\u304C\u4E26\u3093\u3060\u3002"],
  ["\u6708\u3092\u62B1\u304F\u5929\u7403\u5100", "\u3053\u3050\u307E\u306E\u6563\u6B69\u9053", "\u5317\u6975\u661F \u661F\u56F3\u306E\u5353 \u5C0F\u718A\u306E\u8DB3\u8DE1 \u9280\u6CB3\u306E\u6A4B", "\u8FF7\u5B50\u306E\u5C0F\u718A\u304C\u5317\u306E\u661F\u3078\u623B\u3063\u305F\u3002"],
  ["\u5F57\u661F\u306E\u30C6\u30A3\u30A2\u30E9", "\u6D41\u308C\u661F\u306E\u738B\u51A0", "\u5C3E\u306E\u5DE5\u623F \u6C34\u6676\u7A9F \u661F\u7C92\u306E\u4E18 \u9752\u3044\u77F3\u6BB5", "\u591C\u7A7A\u306E\u51A0\u306B\u56DB\u3064\u306E\u77F3\u304C\u306F\u307E\u3063\u305F\u3002"],
  ["\u571F\u661F\u306E\u30EC\u30B3\u30FC\u30C9\u76E4", "\u771F\u591C\u4E2D\u306E\u30EF\u30EB\u30C4", "\u91DD\u306E\u5C0F\u5C4B \u96EA\u306E\u97F3\u76E4 \u6708\u306E\u5186\u821E\u53F0 \u53CD\u97FF\u677F", "\u91D1\u8272\u306E\u91DD\u304C\u591C\u306E\u66F2\u3092\u523B\u3093\u3060\u3002"],
  ["\u661F\u68A8\u306E\u30E9\u30F3\u30BF\u30F3\u6A39", "\u591C\u306E\u30B3\u30F3\u30DD\u30FC\u30C8", "\u5149\u308B\u68A8 \u68EE\u306E\u8461\u8404 \u591C\u306E\u8461\u8404\u623F \u91D1\u67D1\u306E\u5C0F\u5C4B", "\u6708\u660E\u304B\u308A\u306E\u30C7\u30B6\u30FC\u30C8\u304C\u5353\u306B\u4E26\u3093\u3060\u3002"],
  ["\u661F\u96F2\u306E\u304F\u3058\u3089\u8239", "\u304F\u3058\u3089\u306E\u56DE\u904A\u8DEF", "\u661F\u7802\u306E\u8239\u7740\u304D\u5834 \u9BE8\u306E\u80CC \u591C\u7A7A\u306E\u5165\u308A\u6C5F \u6F6E\u5439\u304D\u53F0", "\u304F\u3058\u3089\u8239\u306E\u901A\u3063\u305F\u8DE1\u306B\u4E8C\u3064\u306E\u661F\u304C\u6B8B\u3063\u305F\u3002"],
  ["\u5929\u306E\u5DDD\u306E\u87BA\u65CB\u66F8\u5EAB", "\u6D41\u308C\u661F\u306E\u3057\u304A\u308A", "\u9280\u306E\u66F8\u5EAB \u661F\u56F3\u5DE5\u623F \u5929\u6587\u66F8\u306E\u5EAD \u6D41\u661F\u68DA", "\u9589\u3058\u3066\u3044\u305F\u672C\u304B\u3089\u5C0F\u3055\u306A\u661F\u304C\u843D\u3061\u305F\u3002"],
  ["\u6708\u8679\u306E\u30A2\u30FC\u30C1", "\u6708\u3092\u6620\u3059\u6CC9", "\u6708\u306E\u9262 \u4E0A\u5F26\u306E\u74F6 \u4E0B\u5F26\u306E\u74F6 \u5929\u6C34\u306E\u6C60", "\u6708\u8679\u306E\u4E21\u7AEF\u306B\u540C\u3058\u660E\u304B\u308A\u304C\u3068\u3082\u3063\u305F\u3002"],
  ["\u6D77\u71D5\u306E\u7FBD\u6839\u8ECA", "\u56DB\u65B9\u306E\u6D77\u98A8", "\u51E7\u63DA\u3052\u53F0 \u8C9D\u6BBB\u4EAD \u767D\u6CE2\u306E\u4E18 \u98A8\u8AAD\u307F\u685F\u6A4B", "\u56DB\u7FBD\u306E\u6D77\u71D5\u304C\u540C\u3058\u65B9\u89D2\u3078\u6E21\u3063\u305F\u3002"],
  ["\u73CA\u745A\u7901\u306E\u9AD8\u67B6\u7DDA", "\u7802\u6D5C\u3092\u8D70\u308B\u5FEB\u901F", "\u8C9D\u306E\u99C5 \u9752\u6CE2\u901A\u308A \u6F6E\u306E\u8ECA\u5EAB \u73CA\u745A\u306E\u5CAC", "\u6D77\u5CB8\u6CBF\u3044\u306E\u5FEB\u901F\u304C\u5357\u306E\u5CAC\u307E\u3067\u3064\u306A\u304C\u3063\u305F\u3002"],
  ["\u30CF\u30A4\u30D3\u30B9\u30AB\u30B9\u306E\u5674\u6C34", "\u6F6E\u98A8\u306E\u82B1\u5C4B", "\u82B1\u5098\u306E\u5CB8 \u6D5C\u8FBA\u306E\u82D7\u5E8A \u6F6E\u9A12\u306E\u82B1\u58C7 \u8C9D\u6BBB\u306E\u5E97", "\u6F6E\u98A8\u306B\u5F37\u3044\u82B1\u304C\u6D77\u8FBA\u306E\u5E97\u3092\u98FE\u3063\u305F\u3002"],
  ["\u7F85\u91DD\u76E4\u306E\u5929\u6587\u53F0", "\u8239\u4E57\u308A\u306E\u5357\u5341\u5B57", "\u5357\u6975\u306E\u91DD \u5317\u306E\u5B50\u5348\u7DDA \u74B0\u7901\u53F0 \u5929\u9802\u306E\u5EAD", "\u5357\u5341\u5B57\u304C\u8239\u4E57\u308A\u306E\u76EE\u5370\u306B\u306A\u3063\u305F\u3002"],
  ["\u9752\u3044\u73CA\u745A\u306E\u6D1E\u9580", "\u6D77\u306E\u5E95\u306E\u4FE1\u53F7", "\u9752\u7389\u6E2F \u6CE2\u306E\u6D1E\u7A9F \u9752\u78C1\u306E\u5E02 \u8C9D\u306E\u56DE\u5ECA", "\u9752\u3044\u6C34\u6676\u306E\u4E2D\u3092\u6CE2\u306E\u5149\u304C\u6E21\u3063\u305F\u3002"],
  ["\u5DFB\u8C9D\u306E\u30DB\u30EB\u30F3", "\u6F6E\u9A12\u306E\u8FD4\u4E8B", "\u5DFB\u8C9D\u5DE5\u623F \u3055\u3056\u6CE2\u306E\u4E18 \u6B4C\u306E\u685F\u6A4B \u98A8\u97F3\u306E\u5E97", "\u8C9D\u306B\u8033\u3092\u5BC4\u305B\u308B\u3068\u3001\u6CE2\u304C\u540C\u3058\u6B4C\u3067\u8FD4\u3057\u305F\u3002"],
  ["\u30D1\u30A4\u30F3\u306E\u6C37\u83D3\u5E97", "\u590F\u306E\u304B\u304D\u6C37", "\u6930\u5B50\u306E\u5C0F\u5C4B \u30EC\u30E2\u30F3\u306E\u5E02 \u30D1\u30A4\u30F3\u7551 \u30DE\u30F3\u30B4\u30FC\u5712", "\u5357\u98A8\u306E\u30C6\u30E9\u30B9\u306B\u6C37\u83D3\u304C\u904B\u3070\u308C\u305F\u3002"],
  ["\u7A7A\u98DB\u3076\u30AB\u30BF\u30DE\u30E9\u30F3", "\u7121\u4EBA\u5CF6\u306E\u90F5\u4FBF", "\u6F6E\u8DEF\u306E\u5CAC \u98A8\u5F85\u3061\u6E7E \u6930\u5B50\u306E\u5CF6 \u5CAC\u306E\u90F5\u4FBF\u5C40", "\u5E06\u306B\u98A8\u304C\u6E80\u3061\u3066\u3001\u624B\u7D19\u304C\u4E8C\u3064\u306E\u5CF6\u3078\u5C4A\u3044\u305F\u3002"],
  ["\u74F6\u306B\u6D6E\u304B\u3076\u6D77\u56F3", "\u74F6\u306E\u4E2D\u306E\u7D04\u675F", "\u6F02\u7740\u6D5C \u624B\u7D19\u306E\u68DA \u822A\u6D77\u65E5\u8A8C \u53E4\u5730\u56F3\u5E02", "\u6CE2\u306B\u904B\u3070\u308C\u305F\u8A00\u8449\u304C\u5730\u56F3\u306B\u623B\u3063\u305F\u3002"],
  ["\u73CA\u745A\u306E\u3089\u305B\u3093\u706F\u53F0", "\u6F6E\u4F4D\u3092\u5408\u308F\u305B\u308B", "\u6E80\u6F6E\u306E\u9262 \u6D6E\u304D\u8F2A\u306E\u6CC9 \u73CA\u745A\u306E\u6C34\u69FD \u5E72\u6F6E\u306E\u76BF", "\u8239\u304C\u6E21\u308C\u308B\u6F6E\u4F4D\u306B\u306A\u308A\u3001\u5CAC\u304C\u5149\u3063\u305F\u3002"],
  ["\u82E5\u8449\u306E\u7CF8\u8ECA", "\u68EE\u306E\u6A5F\u7E54\u308A", "\u7CF8\u5DFB\u304D\u53F0 \u82BD\u5439\u304D\u306E\u5EAD \u82E5\u8349\u5009\u5EAB \u5E03\u306E\u5C0F\u5C4B", "\u98A8\u304C\u9577\u3044\u7DD1\u306E\u7CF8\u3092\u7D21\u3044\u3060\u3002"],
  ["\u8526\u3092\u6E21\u308B\u9CE5\u306E\u5DE3\u99C5", "\u68EE\u306E\u74B0\u72B6\u4FBF", "\u679D\u306E\u99C5 \u68EE\u306E\u5206\u5C90 \u7E6D\u306E\u5F85\u5408\u6240 \u68A2\u306E\u8ECA\u5EAB", "\u82E5\u8449\u306E\u30C8\u30F3\u30CD\u30EB\u306B\u68EE\u306E\u4FBF\u304C\u901A\u3063\u305F\u3002"],
  ["\u8776\u306E\u6E29\u5BA4", "\u8776\u304C\u9078\u3076\u82B1", "\u7E6D\u306E\u6E29\u5BA4 \u671D\u9854\u306E\u8DEF \u871C\u306E\u5E02 \u82B1\u7C89\u306E\u5EAD", "\u7E6D\u304B\u3089\u304B\u3048\u3063\u305F\u8776\u304C\u82B1\u58C7\u306E\u4E0A\u3078\u821E\u3044\u4E0A\u304C\u3063\u305F\u3002"],
  ["\u68EE\u306E\u3075\u304F\u308D\u3046\u6642\u8A08", "\u68A2\u306E\u661F\u56F3", "\u3075\u304F\u308D\u3046\u53F0 \u6728\u9670\u306E\u5F84 \u8449\u8108\u306E\u5EAD \u6A39\u4E0A\u306E\u7F85\u91DD\u76E4", "\u679D\u306E\u9593\u304B\u3089\u68EE\u306E\u661F\u56F3\u304C\u898B\u3048\u305F\u3002"],
  ["\u53CC\u8449\u306E\u5B9D\u77F3\u6A39", "\u82BD\u5439\u304D\u306E\u5C48\u6298", "\u7425\u73C0\u306E\u6839 \u6A39\u6DB2\u306E\u7A93 \u65B0\u82BD\u306E\u5854 \u5149\u5408\u6210\u5BA4", "\u65B0\u82BD\u306B\u5438\u3044\u8FBC\u307E\u308C\u305F\u5149\u304C\u8449\u5148\u307E\u3067\u5C4A\u3044\u305F\u3002"],
  ["\u7AF9\u306E\u30D1\u30A4\u30D7\u30AA\u30EB\u30AC\u30F3", "\u6728\u6F0F\u308C\u65E5\u306E\u8F2A\u5531", "\u7AF9\u6797\u53F0 \u98A8\u9234\u306E\u68EE \u6728\u7434\u5C0F\u5C4B \u97F3\u306E\u7A2E\u5C4B", "\u7AF9\u306E\u7BC0\u3092\u629C\u3051\u305F\u65CB\u5F8B\u304C\u68EE\u3058\u3085\u3046\u306B\u5E83\u304C\u3063\u305F\u3002"],
  ["\u6797\u6A8E\u306E\u3053\u3073\u3068\u6751", "\u68EE\u306E\u30D1\u30A4\u4F5C\u308A", "\u91CE\u82FA\u5712 \u68A8\u306E\u6728 \u80E1\u6843\u306E\u4E18 \u6797\u6A8E\u7551", "\u5207\u308A\u5206\u3051\u305F\u30D1\u30A4\u304B\u3089\u82E5\u8449\u306E\u9999\u308A\u304C\u3057\u305F\u3002"],
  ["\u6728\u306E\u8449\u306E\u7BB1\u821F", "\u7A2E\u3092\u904B\u3076\u822A\u6D77", "\u7A2E\u306E\u6E2F \u82D7\u6728\u306E\u6D5C \u5357\u306E\u68EE \u82BD\u5439\u304D\u306E\u5CAC", "\u4E8C\u3064\u306E\u6D5C\u306B\u3001\u6B21\u306E\u68EE\u306E\u7A2E\u304C\u5C4A\u3044\u305F\u3002"],
  ["\u5927\u6A39\u306E\u8AAD\u66F8\u5BA4", "\u68EE\u3092\u3064\u304F\u308B\u4E00\u518A", "\u6839\u306E\u66F8\u658E \u5C0F\u9CE5\u306E\u68DA \u6728\u9670\u306E\u673A \u5E74\u8F2A\u306E\u5EAD", "\u6700\u5F8C\u306E\u30DA\u30FC\u30B8\u3067\u3001\u6728\u306E\u82BD\u304C\u3072\u3089\u3044\u305F\u3002"],
  ["\u96E8\u4E0A\u304C\u308A\u306E\u5927\u6C34\u8ECA", "\u7FA4\u5CF6\u3092\u6F64\u3059\u6700\u5F8C\u306E\u6C34", "\u68EE\u306E\u6E90\u6D41 \u6C34\u8ECA\u5C0F\u5C4B \u82D4\u306E\u6C34\u9580 \u8679\u306E\u7D42\u70B9", "\u5927\u6C34\u8ECA\u304B\u3089\u4E94\u3064\u306E\u7A7A\u3078\u3001\u6C34\u306E\u8F2A\u304C\u5E83\u304C\u3063\u305F\u3002"]
];
var stories = diary.map(([landmark, goal, names, finale], id) => ({ id, landmark, goal, names: names.split(" "), finale, area: Math.floor(id / 10), family: id % 10, code: codex(id) }));

// ../footfall/studio/monuments.mjs
var { ink: ink5, nav: nav2, white: white3, pearl: pearl2, ice: ice3, lilac: lilac2, red: red4, coral: coral2, orange: orange3, gold: gold4, lemon: lemon3, blue: blue4, teal: teal3, mint: mint3, green: green2, pink: pink2, plum: plum3 } = C5;
var bark = 8864568;
var pine = 554602;
var rose2 = 16746393;
var grape = 5784516;
var sky = 4905465;
var cream3 = 16773055;
var colors2 = [[orange3, gold4, coral2, teal3], [pink2, coral2, orange3, blue4], [grape, blue4, sky, gold4], [teal3, blue4, coral2, gold4], [pine, green2, teal3, gold4]];
var sides = [-1, 1];
var child = (g, ...a3) => place(g, group3(), ...a3);
function wheel2(g, n, fn, offset = 0) {
  for (let i = 0; i < n; i++) fn(child(g, 0, 0, 0, 0, offset + i * tau4 / n), i);
}
function round(g, n, r2, y, fn, offset = 0) {
  for (let i = 0; i < n; i++) {
    let a3 = offset + i * tau4 / n;
    fn(child(g, r2 * sin4(a3), y, r2 * cos4(a3), a3), i, a3);
  }
}
function star2(g, c, x, y, z, r2, n = 5) {
  let p2 = Array.from({ length: 2 * n }, (_, i) => {
    let a3 = i * pi7 / n, s2 = i % 2 ? r2 * 0.45 : r2;
    return [x + s2 * sin4(a3), y + s2 * cos4(a3)];
  });
  return plate(g, c, p2, z, r2 * 0.26);
}
function disk2(g, c, x, y, z, r2, d = 0.3, n = 32) {
  return cyl(g, c, x, y, z, r2, r2, d, n, 0, 0, pi7 / 2);
}
function bead(g, c, x, y, z, r2) {
  return ball(g, c, x, y, z, r2, r2, r2, 10);
}
function gem2(g, c, x, y, z, r2, h2, angle = 0) {
  const k = child(g, x, y, z, 0, angle);
  cyl(k, c, 0, h2 * 0.4, 0, r2, r2 * 0.65, h2 * 0.8, 6);
  cyl(k, c, 0, h2 * 0.9, 0, 0.015, r2, h2 * 0.2, 6);
  cyl(k, white3, 0, h2 * 0.14, 0, r2 * 0.83, r2 * 0.8, h2 * 0.03, 6);
  return k;
}
function leaf(g, x, y, z, a3, r2, c = green2, ry = 0) {
  const k = child(g, x, y, z, ry, a3);
  plate(k, c, [[0, 0], [-0.23 * r2, 0.28 * r2], [-0.27 * r2, 0.58 * r2], [0, r2], [0.26 * r2, 0.58 * r2], [0.21 * r2, 0.27 * r2]], -r2 * 0.058, 0.116 * r2);
  rod2(k, mint3, [0, 0, r2 * 0.07], [0, r2 * 0.84, r2 * 0.07], r2 * 0.022, 0.018, 5);
  return k;
}
function plume(g, x, y, z, a3, r2, c = white3) {
  const p2 = child(g, x, y, z, 0, a3);
  p2.scale.setScalar(r2);
  plate(p2, c, [[0, 0], [-0.26, 0.3], [-0.3, 0.48], [-0.12, 0.5], [-0.28, 0.58], [-0.23, 0.74], [0, 1], [0.16, 0.85], [0.26, 0.61], [0.14, 0.52], [0.26, 0.54], [0.23, 0.28]], -0.05, 0.1);
  rod2(p2, gold4, [0, -0.23, 0.06], [0, 0.87, 0.06], 0.025, 6e-3);
}
function clock2(g, x, y, z, r2, c = red4) {
  const p2 = child(g, x, y, z);
  disk2(p2, nav2, 0, 0, 0, r2, 0.6);
  disk2(p2, white3, 0, 0, 0.33, r2 * 0.91, 0.15);
  rim(p2, c, 0, 0, 0.43, r2 * 0.91, 0.065 * r2, true, 32);
  wheel2(p2, 12, (h2, i) => box3(h2, i % 3 ? nav2 : c, 0, 0.725 * r2, 0.46, r2 * (i % 3 ? 0.045 : 0.085), r2 * (i % 3 ? 0.11 : 0.19), 0.07));
  for (let [a3, l] of [[-0.94, 0.6], [0.6, 0.42]]) {
    const pivot = child(p2);
    pivot.userData.joint = { name: l > 0.5 ? "minute" : "hour", i: 0 };
    rod2(pivot, ink5, [0, 0, 0.56], [r2 * l * sin4(a3), r2 * l * cos4(a3), 0.56], 0.053 * r2, 0.035 * r2);
  }
  bead(p2, c, 0, 0, 0.61, r2 * 0.09);
}
function crescent(g, x, y, z, r2, c = gold4, a3 = 0) {
  const p2 = child(g, x, y, z, 0, a3), pts = [];
  for (let j = 0; j <= 32; j++) {
    let t = 0.97 + 4.343 * j / 32;
    pts.push([cos4(t) * r2, sin4(t) * r2]);
  }
  for (let j = 0; j <= 26; j++) {
    let t = 4.82 - 3.357 * j / 26;
    pts.push([r2 * (0.47 + 0.831 * cos4(t)), r2 * 0.831 * sin4(t)]);
  }
  plate(p2, c, pts, -r2 * 0.09, 0.18 * r2);
}
function cog(g, x, y, z, r2, c = gold4, n = 14) {
  const p2 = child(g, x, y, z);
  rim(p2, c, 0, 0, 0, r2 * 0.81, r2 * 0.128, true, 42);
  wheel2(p2, n, (h2) => box3(h2, c, 0, r2 * 0.952, 0, 0.215 * r2, 0.234 * r2, 0.2 * r2));
  wheel2(p2, 6, (h2) => box3(h2, c, 0, r2 * 0.43, 0, r2 * 0.109, 0.79 * r2, r2 * 0.12));
  disk2(p2, nav2, 0, 0, 0, 0.26 * r2, 0.39 * r2, 12);
  disk2(p2, white3, 0, 0, 0.2 * r2, 0.15 * r2, 0.14 * r2, 12);
}
function tower(g, x, z, r2, h2, A, B, roof2 = true) {
  const p2 = child(g, x, 0, z);
  cyl(p2, white3, 0, h2 * 0.5, 0, 0.68 * r2, r2, h2, 20);
  for (let [q3, s2, c] of [[0.08, 1, nav2], [0.13, 0.99, A], [0.76, 0.8, B], [0.89, 0.79, nav2], [0.94, 0.83, white3]]) cyl(p2, c, 0, h2 * q3, 0, r2 * s2, r2 * s2, 0.045 * h2, 24);
  if (roof2) {
    cyl(p2, A, 0, h2 * 1.068, 0, 0.09 * r2, 0.95 * r2, 0.25 * h2, 16);
    bead(p2, gold4, 0, h2 * 1.218, 0, r2 * 0.14);
  }
  round(p2, 8, r2 * 0.84, h2 * 0.5, (k, i) => {
    box3(k, i % 2 ? A : ink5, 0, 0, 0, 0.27 * r2, 0.18 * h2, 0.16 * r2, 0, 0, -0.072);
    box3(k, sky, 0, 0.047 * h2, 0.092 * r2, 0.19 * r2, 0.035 * h2, 0.064 * r2);
  });
  return p2;
}
function wash(g, x, y, z, r2, c = sky) {
  cyl(g, c, x, y, z, r2, r2, 0.2, 32);
  rim(g, white3, x, y + 0.1, z, r2, 0.18, false, 36);
  rim(g, ice3, x, y + 0.11, z, r2 * 0.85, 0.055, false, 32);
}
function dew(g, x, y, z, r2, c = sky) {
  bead(g, c, x, y, z, r2);
  cyl(g, c, x, y + r2 * 0.89, z, 0.015, r2 * 0.955, 1.3 * r2, 9);
}
function rainbow(g, x, y, z, r2, cs = [coral2, gold4, mint3, sky, grape], w = 0.42) {
  cs.forEach((c, i) => rim(g, c, x, y, z, r2 - 2 * w * i, w * 1.013, true, 32, pi7));
}
function jets(g, x, y, z, r2, c = sky, n = 6) {
  const p2 = child(g, x, y, z);
  round(p2, n, 0.04, 0, (k, i) => {
    curve2(k, i % 2 ? c : mint3, [[0, 0, 0], [0, 0.45 * r2, 0.17 * r2], [0, r2 * 0.55, r2 * 0.5], [0, r2 * 0.33, r2 * 0.78], [0, 0, r2]], r2 * 0.028, 12);
    bead(k, c, 0, r2 * 0.54, r2 * 0.62, r2 * 0.064);
  });
}
function facade(g, A, B, z = 0, r2 = 7, h2 = 3.6) {
  const p2 = child(g, 0, 0, z);
  cyl(p2, white3, 0, h2 / 2, 0, r2 * 0.95, r2, h2, 24);
  cyl(p2, A, 0, 0.47, 0, r2 * 1.035, r2 * 1.06, 0.52, 24);
  cyl(p2, B, 0, h2 - 0.42, 0, r2 * 1.055, r2 * 1.02, 0.32, 24);
  cyl(p2, pearl2, 0, h2, 0, r2 * 1.06, r2 * 1.07, 0.35, 24);
  rim(p2, ink5, 0, h2 - 0.12, 0, r2 * 1.066, 0.074, false, 34);
  round(p2, 16, r2 * 0.969, 0.7, (k, i) => {
    let a3 = i % 4 ? A : ink5;
    box3(k, a3, 0, h2 * 0.25, 0, 0.163 * r2, h2 * 0.49, 0.32);
    disk2(k, a3, 0, h2 * 0.49, 0.016, 0.081 * r2, 0.34, 12);
    box3(k, sky, 0, h2 * 0.29, 0.17, 0.118 * r2, 0.246 * h2, 0.09);
    box3(k, cream3, 0, h2 * 0.3, 0.235, 0.019 * r2, 0.28 * h2, 0.08);
  }, 0);
}
function spire(g, x, y, z, h2, A) {
  rod2(g, nav2, [x, y, z], [x, y + h2, z], 0.102, 0.065);
  plate(g, A, [[x, y + h2], [x + h2 * 0.52, y + h2 * 0.87], [x + 0.03, y + h2 * 0.68]], z, 0.11);
  bead(g, gold4, x, y + h2, z, 0.21);
}
function sails(g, x, y, z, r2, c, p2 = 0) {
  const m = child(g, x, y, z, 0, p2);
  m.scale.setScalar(r2);
  plate(m, c, [[0.11, 0], [0.37, 0.05], [0.52, 0.11], [0.54, 0.27], [0.12, 1], [0.2, 0.48]], 0, 0.087);
  plate(m, white3, [[0.11, 0.15], [0.07, 0.97], [-0.43, 0.24], [-0.42, 0.11]], 0.04, 0.08);
  plate(m, c, [[0.07, 0.18], [0.066, 0.29], [-0.39, 0.24], [-0.42, 0.15]], 0.126, 0.035);
  rod2(m, ink5, [0.073, -0.11, 0.04], [0.073, 1.04, 0.04], 0.024, 0.014);
  plate(m, gold4, [[0.09, 1.13], [0.38, 1.08], [0.08, 1]], 0.04, 0.03);
}
function arch(g, x, y, z, r2, c, h2 = 0.46) {
  for (let i of sides) rod2(g, c, [x + i * r2, 0, z], [x + i * r2, y, z], h2 * 1.45, h2);
  rim(g, c, x, y, z, r2, h2, true, 32, pi7);
}
function foot(g, A, B, id) {
  let r2 = 9 + id % 3 * 0.54;
  cyl(g, ice3, 0, 0.17, 0, r2, r2 + 0.32, 0.34, 36);
  cyl(g, white3, 0, 0.45, 0, r2 - 0.19, r2, 0.28, 36);
  rim(g, A, 0, 0.47, 0, r2 - 0.066, 0.125, false, 36);
  rim(g, B, 0, 0.6, 0, r2 - 0.69, 0.09, false, 36);
  round(g, 24, r2 - 0.35, 0.59, (k, i) => box3(k, i % 4 ? A : ink5, 0, 0.034, 0, 0.13, 0.07, i % 4 ? 0.26 : 0.5));
}
function makeMonument(id, parts = null) {
  const { area: z, family: f } = stories[id];
  const [A, B, D, E] = colors2[z], g = group3(), p2 = child(g, 0, 0.63, 0);
  foot(g, A, B, id);
  const pivot = (x, y, z2, motion = "spin") => {
    if (!parts) return child(p2, x, y, z2);
    let body2 = group3();
    parts.push({ body: body2, x, y: y + 0.63, z: z2, motion });
    return body2;
  };
  if (f === 0) {
    if (z === 1) {
      for (let i of sides) {
        let x = i * 5, h2 = i === 1 ? 12.6 : 17, r2 = i === 1 ? 5.8 : 7.7;
        tower(p2, x, -1.8, 3.55, h2, i > 0 ? pink2 : coral2, gold4);
        const rotor = pivot(x, h2 * 0.84, i === 1 ? 3.3 : 1.6);
        rod2(p2, nav2, [x, h2 * 0.84, -0.92], [x, h2 * 0.84, i === 1 ? 3.4 : 1.65], 0.35);
        wheel2(rotor, 6, (k, j) => {
          rod2(k, ink5, [0, 0.3, 0], [0, r2 * 0.95, 0], 0.11);
          let m = child(k);
          m.scale.setScalar(r2);
          plate(m, j % 2 ? white3 : A, [[0, 0.18], [-0.1, 0.28], [-0.22, 0.89], [-0.12, 1], [0.04, 0.92]], 0.015, 0.038);
          plate(m, j % 2 ? orange3 : gold4, [[-0.184, 0.76], [-0.223, 0.89], [-0.123, 0.995], [0.035, 0.922], [0.03, 0.79]], 0.055, 0.01);
        });
        disk2(rotor, nav2, 0, 0, 0, 1.16, 0.75);
        star2(rotor, lemon3, 0, 0, 0.4, 0.85);
      }
      arch(p2, 0, 2.8, 1.9, 3.3, teal3, 0.44);
      clock2(p2, 0, 5.5, 2.5, 1.52, coral2);
    } else if (z === 2) {
      facade(p2, grape, gold4, 0, 6.2, 3);
      tower(p2, 0, -1, 3, 8, grape, gold4, false);
      const ship2 = pivot(0, 12, 0.6, "bob");
      crescent(ship2, 0, 1, 0.36, 9.85, gold4, 1.45);
      sails(ship2, -0.68, -4.7, -0.36, 13.25, blue4, -0.1);
      for (let i = 0; i < 7; i++) star2(ship2, i % 2 ? white3 : plum3, -7.55 + i * 2.43, -7.2 + (i - 3) ** 2 * 0.4, 1.37, 0.57);
      let m = pivot(0, 16.4, 0, "drift");
      round(m, 5, 10, 0, (k, j) => star2(k, j % 2 ? gold4 : mint3, 0, sin4(j * 7.3) * 3.5, 0, 0.78));
    } else if (z === 3) {
      tower(p2, 0, 0, 5.7, 16.8, blue4, lemon3, true);
      for (let i of sides) {
        curve2(p2, teal3, [[i * 3, 0, 1], [i * 6, 4, 0], [i * 7, 8, -1], [i * 6, 10, -2]], 0.47, 13);
        spire(p2, i * 6, 10, -2, 4.2, coral2);
      }
      const m = pivot(0, 15, 4.8);
      wheel2(m, 4, (k, i) => {
        let q3 = child(k, 0, 1.44, 0, 0.06, -0.41);
        plate(q3, i % 2 ? white3 : teal3, [[-1.1, 1], [-3, 4], [-2.6, 7.8], [-1.8, 5.9], [0.1, 4.4], [1.17, 6.23], [1.72, 8.23], [2.03, 5.16], [1.4, 2.5], [0.6, 1], [1, -0.8], [-0.1, -0.05], [-1.35, -1.04]], -0.24, 0.48);
        plate(q3, blue4, [[-1, 1.3], [0, 3.37], [0.63, 1.34], [-0.02, 0]], 0.25, 0.13);
      });
      disk2(m, gold4, 0, 0, 0.4, 1.42, 0.68);
      star2(m, red4, 0, 0, 0.78, 1.1);
    } else {
      for (let i of sides) {
        let x = i * 5.7;
        rod2(p2, bark, [x * 1.31, 0, 0], [x * 0.34, 14, -1.67], 0.96, 0.6);
        let k = child(p2, x + 1.8 * i, 0, 3);
        cyl(k, i < 0 ? mint3 : gold4, 0, 2.8, 0, 1.5, 1.5, 4.8, 12);
        for (let y of [0.4, 5.2]) cyl(k, bark, 0, y, 0, 1.96, 1.96, 0.44, 16);
        for (let j = 0; j < 5; j++) rim(k, white3, 0, 1.3 + j * 0.73, 0, 1.5, 0.045, false, 16);
      }
      let h2 = pivot(0, 13, 1.2);
      rim(h2, pine, 0, 0, 0, 9.1, 0.62, true, 54);
      rim(h2, gold4, 0, 0, 0.31, 8.77, 0.16, true, 52);
      wheel2(h2, 12, (q3, i) => {
        rod2(q3, bark, [0, 0, 0], [0, 9, 0], 0.13);
        leaf(q3, 0, 2.4, 0.4, 0.14, 5.5, i % 2 ? green2 : mint3);
        bead(q3, white3, 0, 9, 0.52, 0.34);
      });
      disk2(h2, gold4, 0, 0, 0.44, 1.7, 1);
      star2(h2, green2, 0, 0, 1, 1.35);
      curve2(p2, gold4, [[-7.6, 4.3, 4], [-4, 8, 3.5], [0, 13, 3.5], [4, 6, 3.4], [7.6, 4.5, 4]], 0.135);
    }
  } else if (f === 1) {
    if (z === 1) {
      facade(p2, coral2, orange3, 0, 7.57, 4.1);
      for (let i of sides) {
        tower(p2, 6 * i, -1.9, 2.35, 10, pink2, gold4);
        spire(p2, 6 * i, 12, -1.9, 3.35, red4);
      }
      box3(p2, red4, 0, 10, 0, 9, 14, 6.6);
      box3(p2, coral2, 0, 16, 0, 10, 1.22, 7.5);
      cyl(p2, red4, 0, 17.6, 0, 0.85, 5.75, 2.4, 8);
      spire(p2, 0, 18.9, 0, 4.1, lemon3);
      box3(p2, white3, 0, 10, 3.45, 7.55, 5.13, 0.41);
      for (let i of sides) {
        rod2(p2, red4, [0, 9, 3.72], [i * 3.7, 12.5, 3.72], 0.135);
      }
      box3(p2, ink5, 0, 13.8, 3.46, 6.3, 0.94, 0.32);
      clock2(p2, 0, 5.87, 3.9, 1.68, orange3);
      const letters2 = pivot(0, 15, 0, "ring");
      round(letters2, 6, 9, 0, (m, j) => {
        box3(m, cream3, 0, sin4(j * 2) * 3, 0, 2.36, 1.42, 0.23);
        for (let i of sides) rod2(m, coral2, [0, sin4(j * 2) * 3, 0.15], [1.14 * i, sin4(j * 2) * 3 + 0.65, 0.15], 0.058);
      });
    } else if (z === 2) {
      facade(p2, nav2, gold4, 0, 7.4, 3.8);
      for (let i of sides) {
        let g2 = child(p2, i * 4.8, 11, -i * 1.3, 0, i * -0.38);
        for (let [r2, c, w] of [[5.9, grape, 0.81], [5.71, white3, 0.29], [5.24, gold4, 0.14]]) rim(g2, c, 0, 0, c === grape ? 0 : 0.67, r2, w, true, 46);
        wheel2(g2, 18, (m, j) => box3(m, j % 3 ? sky : lemon3, 0, 5.8, 0.94, 0.51, 0.21, 0.17));
        rod2(p2, white3, [8 * i, 1, -i * 1.3], [8 * i, 6, -i * 1.3], 1, 0.65);
      }
      clock2(p2, 0, 11, 2.46, 2.35, grape);
      let o = pivot(0, 12, 0, "drift");
      star2(o, lemon3, 8.4, 6.4, 0.52, 2.1);
      for (let i = 0; i < 3; i++) curve2(o, [blue4, mint3, white3][i], [[8, 6.4, 0.5], [4, 8 + i * 0.46, 0.3], [-1, 8.9 + i * 0.79, -0.7], [-5, 9 + i * 1.12, -1.5]], 0.21, 14);
    } else if (z === 3) {
      for (let i = -1; i <= 1; i++) {
        arch(p2, i * 7.2, 4, 0, 3.52, white3, 0.86);
        arch(p2, i * 7.2, 4, 0.72, 3.43, blue4, 0.25);
      }
      box3(p2, teal3, 0, 8.5, 0, 23, 1.8, 5.1);
      box3(p2, white3, 0, 9.42, 0, 23.6, 0.48, 5.75);
      for (let i of sides) for (let j = 0; j < 3; j++) {
        let h2 = 4.5 + (2 - j) * 2.36, x = (4.4 + j * 2.43) * i, k = child(p2, x, 9.5, 0, 0, -i * (0.06 + j * 0.2));
        rod2(k, coral2, [0, 0, 0], [0, h2, 0], 0.85, 0.4);
        bead(k, coral2, 0, h2, 0, 0.51);
        curve2(k, pink2, [[0, 1, 0], [i * 1.2, h2 * 0.34, 0], [i * 1.4, h2 * 0.77, 0]], 0.34, 9);
        bead(k, pink2, i * 1.4, h2 * 0.77, 0, 0.4);
      }
      let m = pivot(0, 14.3, 1.6, "bob");
      clock2(m, 0, 0, 0, 4.1, teal3);
    } else {
      tower(p2, 0, 0, 4.2, 9, pine, gold4, false);
      for (let i of sides) for (let j of [1, -1]) {
        rod2(p2, bark, [0, 2, 0], [i * 6.4, 10, j * 4.6], 1.4, 0.65);
        leaf(p2, i * 5.21, 7, j * 3.2, -i * 0.99, 7.3, j > 0 ? green2 : mint3, j * 0.21);
      }
      for (let j = 0; j < 6; j++) {
        let r2 = 5.34 + j * 0.63, k = child(p2, 0, 9 + j * 0.84, 0, j * 0.75, 0.09);
        rim(k, j % 2 ? bark : orange3, 0, 0, 0, r2, 0.69, false, 24);
      }
      for (let i of [-1, 0, 1]) {
        let m = pivot(i * 4, 14.25, -1.3 + 2.5 * (1 - i * i), "bob");
        ball(m, i === 0 ? cream3 : ice3, 0, 0, 0, 2.21, i ? 3.85 : 4.54, 2.32, 14);
        bead(m, teal3, 0, 1.22, 2.03, 0.42);
      }
      clock2(p2, 0, 10.3, 7.42, 2.53, pine);
    }
  } else if (f === 2) {
    wash(p2, 0, 0.4, 0, 8.1);
    if (z === 1) {
      for (let i of [-1, 0, 1]) {
        let x = i * 6, y = i === 0 ? 18 : i < 0 ? 11.7 : 13.7, Z = i === 0 ? -2 : 1.9;
        curve2(p2, pine, [[i * 3, 0.1, Z], [i * 4.4, y * 0.5, Z - 0.6], [x, y - 4, Z]], 0.46, 13);
        for (let j of sides) leaf(p2, i * 4, 2, Z, -j * 0.77, 6.4, i ? green2 : mint3);
        let k = pivot(x, y, Z, "bob"), c = i > 0 ? orange3 : i === 0 ? pink2 : coral2;
        if (i !== 0) k = place(k, group3(), 0, 0, 0, 0, -i * 0.2);
        cyl(k, c, 0, -1.12, 0, 3.91, 1.86, 5.19, 10);
        rim(k, white3, 0, 1.37, 0, 3.91, 0.16, false, 24);
        round(k, 6, 2.64, 0.26, (q3, j) => {
          let b3 = ball(q3, j % 2 ? c : rose2, 0, 0, 0, 1.91, 3.74, 1.14, 10);
          b3.rotation.x = 0.32;
        });
        rod2(k, gold4, [0, -3, 0], [0, -5.6, 0], 0.145);
        bead(k, gold4, 0, -5.51, 0, 0.72);
      }
    } else if (z === 2) {
      for (let i = 0; i < 6; i++) {
        let t = tau4 * i / 6;
        ball(p2, pine, 5 * cos4(t), 0.76, 5 * sin4(t), 4.28, 0.43, 3.7, 12);
      }
      let h2 = pivot(0, 2.36, 0, "ring");
      for (let j = 0; j < 3; j++) round(h2, [12, 8, 6][j], 5.9 - j * 1.83, j * 2, (k, i) => {
        let u2 = child(k, 0, 1.2, 0, 0, 0, 0.98 - j * 0.31);
        ball(u2, [blue4, sky, ice3][j], 0, 0, 0, 1.94, 4.82, 1.2, 12);
        rod2(u2, j === 0 ? nav2 : mint3, [0, -2, 1.24], [0, 4.5, 0.5], 0.078, 0.015);
      }, j * 0.36);
      bead(h2, gold4, 0, 7.78, 0, 2.13);
      let s2 = pivot(0, 16, 0.56, "bob");
      star2(s2, lemon3, 0, 0, 0, 4.91);
      star2(s2, white3, 0, 0.12, 1.29, 2.72);
      for (let i of sides) star2(s2, sky, i * 6.12, -1.42, 0, 1.1);
    } else if (z === 3) {
      jets(p2, 0, 0.4, 0, 7.9, teal3, 9);
      cyl(p2, sky, 0, 4.73, 0, 1.7, 2.4, 9.6, 18);
      wash(p2, 0, 5.7, 0, 5.4);
      jets(p2, 0, 5.71, 0, 5.05);
      const m = pivot(0, 14.13, 0, "bob");
      wheel2(m, 5, (k, i) => {
        const b3 = ball(k, i % 2 ? red4 : coral2, 0, 4.33, 0, 4.26, 4.67, 1.39, 13);
        b3.rotation.z = 0.12;
        for (let j = -1; j < 2; j++) rod2(k, orange3, [0, 0, 1.06], [j * 2, 6.67, 1.28], 0.12, 0.05);
      });
      disk2(m, gold4, 0, 0, 0.7, 2.22, 2.28);
      curve2(m, lemon3, [[0, 0, 2], [1, 1, 4], [3, 2.7, 6]], 0.44, 12);
      for (let i = 0; i < 5; i++) bead(m, orange3, 3 + cos4(i * tau4 / 5), 2.7 + sin4(i * tau4 / 5), 5.95, 0.64);
      for (let i of sides) leaf(p2, i * 2.37, 5, -0.91, -i * 1, 10, i < 0 ? pine : green2);
    } else {
      facade(p2, pine, green2, 0, 8.2, 2.4);
      for (let j = -3; j <= 3; j++) {
        let x = j * 2.45, r2 = Math.sqrt(8.25 ** 2 - x * x);
        let m2 = child(p2, x, 2.45, 0, pi7 / 2);
        rim(m2, white3, 0, 0.91, 0, r2, 0.17, true, 22, pi7);
      }
      for (let i = 0; i < 6; i++) rim(p2, i % 2 ? green2 : pine, 0, 3.41, 0, 7.8, 0.173, true, 28, pi7).rotation.y = i * pi7 / 6;
      for (let h2 of [3.5, 6.4, 8.4]) rim(p2, teal3, 0, h2, 0, Math.sqrt(7.8 ** 2 - (h2 - 3.4) ** 2), 0.14, false, 36);
      for (let i of sides) {
        leaf(p2, i * 2, 1, 3, -i * 0.67, 6);
        leaf(p2, i * 2, 1, 2, -i * 0.13, 6, mint3);
      }
      let m = pivot(0, 16.13, 1, "float");
      for (let i of sides) {
        for (let j of [0, 1]) {
          let k = child(m, 0, 0, 0, i * 0.27, -i * (j ? 0.43 + 0.6 : 2.13)), w = j ? 9 : 7;
          ball(k, ink5, 0, w * 0.51, 0, j ? 3.81 : 2.65, w * 0.62, 0.66, 14);
          ball(k, j ? gold4 : mint3, 0, w * 0.55, 0.28, j ? 3.23 : 2.26, w * 0.52, 0.59, 12);
          bead(k, j ? coral2 : teal3, 0, w * 0.72, 0.85, j ? 1.31 : 0.85);
          bead(k, white3, 0.53, w * 0.8, 1.69, 0.36);
        }
        curve2(m, ink5, [[0, 2, 0.61], [i * 1.1, 4, 0.63], [i * 2.65, 5.1, 0.71]], 0.12, 8);
        bead(m, gold4, 2.65 * i, 5.1, 0.71, 0.42);
      }
      ball(m, nav2, 0, 0.3, 1, 0.84, 4.1, 0.82, 12);
      bead(m, ink5, 0, 3.5, 1, 1.11);
    }
  } else if (f === 3) {
    facade(p2, A, E, 0, 7.31, 3.8);
    if (z === 0) {
      for (let i of sides) {
        let h2 = child(p2, i * 6, 5, -0.8, 0, -i * 0.32);
        rod2(h2, nav2, [0, -2, 0], [0, 5.52, 0], 0.46, 0.18);
        plume(h2, -i * 0.4, 0.2, 0.5, -i * 0.56, 6.88, white3);
      }
      let s2 = pivot(0, 13, 0);
      wheel2(s2, 16, (q3, i) => {
        plate(q3, i % 2 ? gold4 : orange3, [[-0.94, 5.76], [0.16, i % 2 ? 9.3 : 10.52], [0.94, 5.76]], -0.51, 1);
      });
      ball(s2, orange3, 0, 0, 0, 6.36, 6.36, 4.71, 22);
      rim(s2, lemon3, 0, 0, 0.5, 6.32, 0.22, true, 52);
      for (let i = 0; i < 3; i++) {
        const k = child(p2, 0, 13, 0, 0.29 + i * 0.57, 0.16 * i, 0.76 + i * 0.52);
        rim(k, i === 1 ? nav2 : gold4, 0, 0, 0, 8.6 + i * 0.99, 0.15, true, 52);
        bead(k, [teal3, blue4, coral2][i], 8.6 + i * 0.99, 0, 0, 1.02);
      }
      const b3 = pivot(0, 13.52, 5.4, "bob");
      for (let i of sides) {
        plate(b3, white3, [[0, -1], [i * 1.85, 0.51], [i * 6.87, 2.32], [i * 4.22, -0.52], [i * 1.1, -1.61]], -0.36, 0.66);
      }
      bead(b3, white3, 0, 0.11, 0.03, 0.88);
      rod2(b3, nav2, [0, 0.1, 0.35], [0.06, 0.11, 1.88], 0.45, 0.076);
    } else if (z === 1) {
      for (let i of sides) for (let j of sides) rod2(p2, nav2, [i * 5.12, 3.66, j * 4], [0.9 * i, 11, j], 0.51, 0.43);
      let t = child(p2, 0, 13, 0, 0.86, 0.89, 0);
      for (let [y, r2, h2, c] of [[-9.44, 1.03, 2.31, ink5], [-7.8, 1.87, 1.1, gold4], [-5.91, 2.09, 3.2, white3], [-3, 2.71, 3.55, pink2], [1, 3.16, 5.12, white3], [3.52, 3.36, 0.61, gold4], [5.54, 3.94, 3.96, coral2], [7.83, 4.24, 1.23, nav2], [8.5, 3.76, 0.4, blue4], [8.71, 2.91, 0.32, sky]]) {
        cyl(t, c, 0, y, 0, r2, r2, h2, 32);
      }
      bead(t, white3, 1.26, 8.88, 0.4, 0.62);
      for (let i of sides) disk2(p2, gold4, 0, 11.9, 4.06 * i, 2.12, 1.54);
      let k = pivot(0, 11.93, 4.91);
      cog(k, 0, 0, 0, 2.78, red4, 12);
      let n = pivot(0, 14, 0, "drift");
      round(n, 4, 10, 0, (q3, i) => star2(q3, i % 2 ? sky : gold4, 0, i * 3 - 2, 0, 1.3));
    } else if (z === 2) {
      for (let i of sides) rod2(p2, white3, [5 * i, 3, 0], [10.13 * i, 13.1, 0], 1.18, 0.43);
      let orb3 = pivot(0, 13.94, 0, "ring");
      for (let [a3, b3, c, r2] of [[0.17, 0.12, gold4, 10.28], [-0.4, 0.65, mint3, 9.85], [0.95, -0.5, grape, 8.96], [0.66, 1.16, white3, 8]]) {
        let k = child(orb3, 0, 0, 0, a3, 0, b3);
        rim(k, c, 0, 0, 0, r2, 0.28, true, 52);
        wheel2(k, 16, (q3, j) => box3(q3, j % 4 ? gold4 : lemon3, 0, r2, 0.31, 0.12, j % 4 ? 0.41 : 1.28, 0.19));
        bead(k, c, 0, r2, 0, 1.21);
      }
      crescent(p2, 0, 14, 0, 6.85, lemon3, 0.32);
      star2(p2, white3, 2.25, 14, 1.1, 2.71);
    } else if (z === 3) {
      let k = child(p2, 0, 12.93, 0);
      disk2(k, nav2, 0, 0, -0.3, 9.46, 2.02);
      disk2(k, white3, 0, 0, 0.73, 8.78, 0.32);
      for (let [r2, c, h3] of [[9.08, gold4, 0.27], [7.3, teal3, 0.14], [4.31, blue4, 0.11]]) rim(k, c, 0, 0, 1, r2, h3, true, 56);
      wheel2(k, 32, (m, i) => box3(m, i % 4 ? nav2 : red4, 0, 8.11, 1.22, 0.176, i % 4 ? 0.66 : 1.46, 0.24));
      wheel2(k, 8, (m, i) => plate(m, i % 2 ? ice3 : teal3, [[0, i % 2 ? 4.42 : 6.75], [-1.36, 1], [0, 0.24], [1.36, 1]], 1.08, 0.3));
      let h2 = pivot(0, 12.93, 1.47);
      for (let j of sides) plate(h2, j > 0 ? red4 : blue4, [[0, 8.1 * j], [-1.7, 0], [0, -0.61 * j], [1.7, 0]], 0.13, 0.56);
      disk2(h2, gold4, 0, 0, 0.8, 1.28, 0.45);
      for (let i of sides) {
        rod2(p2, gold4, [i * 6, 3.8, -1], [i * 9.31, 13, -1], 0.82, 0.77);
        bead(p2, gold4, i * 9.38, 13, -0.83, 1.04);
      }
    } else {
      let owl2 = pivot(0, 11.9, 0, "bob");
      ball(owl2, bark, 0, 0, 0, 7.92, 8.64, 5.58, 18);
      for (let i of sides) {
        let m = child(owl2, 3.36 * i, 3.41, 3.57);
        plate(m, bark, [[-2.71, -1.2], [i * 3.82, 6.68], [2.54, 0]], -3, 2.66);
        disk2(m, cream3, 0, 0, 0, 3.76, 2.73);
        disk2(m, ink5, 0, 0, 1.4, 2.32, 0.81);
        disk2(m, gold4, 0, 0.02, 1.81, 1.89, 0.47);
        bead(m, ink5, 0, 0, 2, 1.24);
        bead(m, white3, -0.44, 0.46, 3.12, 0.31);
        leaf(owl2, 6.1 * i, -0.6, 2.24, i * 2.7, 7, green2);
      }
      plate(owl2, orange3, [[-1.43, 1.4], [0, -1.35], [1.43, 1.4]], 5.39, 1.42);
      clock2(owl2, 0, -3.45, 5.1, 3.72, pine);
      for (let i of sides) leaf(p2, 1.6 * i, 4.1, -1, -1.2 * i, 9, green2);
    }
  } else if (f === 4) {
    if (z === 0) {
      facade(p2, orange3, gold4, 0, 8.25, 3.62);
      for (let i of sides) {
        tower(p2, i * 6, -2, 2.95, i === 1 ? 11 : 14, red4, gold4);
        gem2(p2, lemon3, i * 6, i === 1 ? 12.9 : 16.3, -2, 1.44, 4.81);
      }
      gem2(p2, orange3, 0, 3.26, 0, 4.74, 20);
      let w = pivot(-1.63, 12.55, 5.24);
      cog(w, 0, 0, 0, 5.81, gold4, 15);
      let q3 = pivot(5.62, 8.55, 5.28, "counter");
      cog(q3, 0, 0, 0, 3.16, teal3, 9);
      let u2 = pivot(4.31, 18.21, 3.71, "counter");
      cog(u2, 0, 0, 0, 2.58, nav2, 10);
      star2(p2, lemon3, -1.66, 12.64, 6.84, 1.12);
    } else if (z === 1) {
      wash(p2, 0, 0.8, 0, 7.68, ice3);
      for (let i = -4; i <= 4; i++) {
        let a3 = i * 0.268, h2 = 21 - Math.abs(i) * 1.82;
        let k = gem2(p2, [blue4, sky, mint3, ice3, sky, ice3, mint3, sky, blue4][4 + i], -i * 0.56, 1.04, -0.84, 2.43, h2, a3);
        for (let j = 0; j < 4; j++) rod2(k, j % 2 ? white3 : nav2, [0, 1.6, 1.65], [0, h2 * 0.79, 2.13], 0.049, 0.029).position.x += 0.73 * (j - 1.5);
        star2(k, white3, 0, h2 * 0.76, 2.24, 0.82, 4);
      }
      let m = pivot(0, 5.56, 3.3);
      disk2(m, blue4, 0, 0, 0, 3.93, 0.76);
      wheel2(m, 6, (k) => {
        rod2(k, white3, [0, 0, 0.6], [0, 4.12, 0.6], 0.27);
        for (let i of sides) rod2(k, white3, [0, 2.52, 0.6], [i * 0.91, 3.51, 0.6], 0.18);
      });
      bead(m, mint3, 0, 0, 0.65, 0.93);
    } else if (z === 2) {
      facade(p2, grape, sky, 0, 7.7, 4.51);
      let h2 = pivot(0, 5, 0, "ring");
      round(h2, 10, 7.4, 0, (q3, j2) => {
        let r2 = j2 % 2 ? 5.4 : j2 % 4 ? 9.3 : 12;
        plate(q3, gold4, [[-2.56, 0.1], [-1.44, 3.3], [0, r2 * 0.86], [1.44, 3.3], [2.56, 0.1]], -0.27, 0.92);
        gem2(q3, j2 % 2 ? mint3 : plum3, 0, 1.3, 0.64, 1.8, r2);
        star2(q3, j2 % 2 ? sky : lemon3, 0, r2 + 1.55, 0.62, j2 % 2 ? 0.86 : 1.5);
      });
      rim(h2, gold4, 0, 1, 0, 7.62, 0.68, false, 42);
      let j = pivot(0, 20.11, 0, "float");
      star2(j, lemon3, 2, 0.11, 0.63, 4.12);
      for (let i = -1; i <= 1; i++) curve2(j, [blue4, sky, mint3][1 + i], [[1, 0, 1], [-2, 1 + i * 0.93, 0.1], [-5, 0.5 + i * 1.36, 0], [-9, -2 + i * 1.7, -1]], 0.37, 12);
    } else if (z === 3) {
      wash(p2, 0, 0.3, 0, 8.86);
      for (let i of sides) {
        for (let j of [-1, 0, 1]) {
          let x = i * (6.62 + j * 1.68), h3 = 12.23 - Math.abs(j) * 2.75, w = j < 0 ? sky : j > 0 ? blue4 : teal3;
          gem2(p2, w, x, 0, j * 2.45, 2.82, h3, -i * (j * 0.35 + 0.045));
          let k = child(p2, x, 1.3, j - 0.3, 0, -i * (j * 0.42 + 0.09));
          curve2(k, coral2, [[0, 1, 0], [i * 1.57, 4, 0], [i * 0.61, 8.44, 0], [i * 3.42, h3 + 2, 0]], 0.52, 12);
          curve2(k, pink2, [[i, 7, 0], [i * 3, 9, 0], [i * 3.9, h3 - 0.4, 0.35]], 0.44, 8);
          bead(k, coral2, i * 3.42, h3 + 2, 0, 0.63);
        }
      }
      for (let i = -5; i <= 5; i++) {
        let a3 = i * pi7 * 0.1;
        gem2(p2, i % 2 ? blue4 : sky, 6.52 * sin4(a3), 8.53 + 6.52 * cos4(a3), 0.06, 1.81, i % 2 ? 4.51 : 6.34, -a3);
      }
      let h2 = pivot(0, 8.5, 1.75, "bob");
      gem2(h2, mint3, 0, -4, 0, 2.66, 8);
      rim(h2, gold4, 0, 0, 0, 4.66, 0.23, true, 40);
    } else {
      let b3 = child(p2, 0, 0.3, 0);
      rod2(b3, bark, [0, 0, 0], [0, 13, 0], 2.37, 1.29, 9);
      for (let j = 0; j < 7; j++) {
        let a3 = tau4 * j / 7, x = sin4(a3) * 6, Z = cos4(a3) * 5.8, h2 = (j % 2 ? 11.44 : 8.32) + cos4(4 * a3);
        curve2(p2, bark, [[0, 5.44, 0], [x * 0.74, 6.83, Z * 0.43], [x, h2, Z]], 0.74, 9);
        gem2(p2, [green2, teal3, mint3, lemon3, teal3, green2, mint3][j], x, h2 - 0.66, Z, 2.94, 7.33 + j % 2 * 1.31, -0.42 * sin4(a3));
        leaf(p2, 0, 1, 0.2, sin4(a3) * 0.97, 7.8, green2, a3);
      }
      let q3 = pivot(0, 12.83, 0, "bob");
      gem2(q3, teal3, 0, 0, 0, 3.46, 7.19);
      for (let i of sides) leaf(q3, 0, 6, 0, -i * 0.94, 7.22, i < 0 ? green2 : mint3);
      for (let i of sides) star2(p2, gold4, i * 7.22, 18.4, 0.13, 1.9, 4);
    }
  } else if (f === 5) {
    if (z === 1) {
      const drum3 = child(p2, 0, 11.77, 0, -0.21, 0.08, 0.04);
      disk2(drum3, red4, 0, 0, 0, 8.24, 7.92);
      for (let i of sides) {
        disk2(drum3, gold4, 0, 0, i * 3.92, 8.6, 0.86);
        clock2(drum3, 0, 0, i * 4.41, 8.13, coral2);
        rod2(p2, nav2, [i * 7, 0, -0.5], [i * 4.04, 6, -0.4], 0.77, 0.86);
        ball(p2, orange3, i * 5.78, 19.03, -0.07, 4.02, 2.38, 3.31, 16).rotation.z = -i * 0.5;
      }
      wheel2(drum3, 16, (k, i) => rod2(k, cream3, [0, 8.22, -3.72], [i % 2 ? 3.17 : -3.17, 7.74, 3.72], 0.11));
      let h2 = pivot(0, 12.86, 5.72, "bob");
      for (let i of sides) {
        rod2(h2, bark, [-i * 3.4, -6.04, 1], [i * 4, 3.59, 1.22], 0.27, 0.43);
        bead(h2, cream3, i * 4, 3.59, 1.22, 1.21);
      }
    } else if (z === 2) {
      facade(p2, grape, white3, 0, 8.21, 4.32);
      const t = pivot(0, 5.1, 0, "ring");
      cyl(t, ink5, 0, 0.2, 0, 10.83, 10.41, 0.83, 48);
      for (let j = 0; j < 8; j++) rim(t, j % 2 ? nav2 : lilac2, 0, 0.645, 0, 9.9 - j * 0.78, 0.049, false, 42);
      cyl(t, pink2, 0, 0.71, 0, 3.48, 3.48, 0.23);
      round(t, 4, 8.72, 1.2, (k) => star2(k, white3, 0, 0.12, 0, 0.8));
      let orb3 = pivot(0, 14.85, 0, "bob");
      bead(orb3, orange3, 0, 0, 0, 5.81);
      let h2 = child(orb3, 0, 0, 0, 0.07, 0.32, 0.24);
      for (let [r2, c, w] of [[6.26, lemon3, 0.57], [7.74, gold4, 0.44], [8.6, white3, 0.17], [9.45, sky, 0.36], [10.12, blue4, 0.26]]) rim(h2, c, 0, 0, 0, r2, w, false, 54);
      rod2(p2, nav2, [8, 1, -3.1], [8.61, 11.27, -3.1], 0.46);
      rod2(p2, gold4, [8.6, 11.22, -3.13], [7.92, 7.88, 5.81], 0.42);
      box3(p2, red4, 7.91, 7.34, 5.81, 1.32, 1.23, 1.81, 0.26);
      for (let i of sides) star2(p2, mint3, i * 6, 20.8 + i, 0, 1.82);
    } else if (z === 3) {
      wash(p2, 0, 0.26, 0, 8);
      let m = pivot(0, 11.2, 0.24, "bob");
      let v4 = [];
      for (let i = 0; i < 59; i++) {
        let a3 = i * 0.226, r2 = 0.25 + i * 0.116;
        v4.push([-1 + cos4(a3) * r2, sin4(a3) * r2, 4.36 - i * 0.024]);
      }
      curve2(m, coral2, v4, 1.13, 68);
      ball(m, cream3, -1, 0, -1, 7.83, 7.94, 4.56, 18);
      let mouth = child(m, 4.24, 2.04, 0, 0.55, -0.89);
      cyl(mouth, orange3, 0, 4.23, 0, 4.83, 1.53, 9, 24);
      rim(mouth, gold4, 0, 8.76, 0, 4.9, 0.61, false, 36);
      cyl(mouth, ink5, 0, 8.81, 0, 4.51, 4, 0.22, 24);
      rim(mouth, cream3, 0, 8.95, 0, 3.73, 0.18, false, 32);
      for (let i = 0; i < 4; i++) rim(mouth, white3, 0, 1.2 + i * 1.2, 0, 2.03 + 0.45 * i, 0.18, false, 22);
      curve2(p2, blue4, [[-6, 3, 0], [-7, 1, 1], [2, 1, 1], [5, 4, 1]], 0.78);
      for (let i = 0; i < 3; i++) {
        let a3 = child(p2, i * 3.91 - 8.45, 16 + i * 2, -0.5, 0, -0.2);
        rod2(a3, nav2, [0, 0, 0], [0, 4.2, 0], 0.19);
        bead(a3, teal3, -0.53, 0.13, 0, 0.91);
        plate(a3, gold4, [[0, 4.2], [1.89, 3.51], [1.49, 2.26], [0, 2.91]], -0.24, 0.48);
      }
    } else {
      facade(p2, pine, bark, 0, 7.8, 3.47);
      for (let i = -4; i <= 4; i++) {
        let x = 2.2 * i, h2 = 20.5 - 2.25 * Math.abs(i) + i % 2 * 1.53, o = child(p2, x, 2, -1.32, 0, -i * 0.047);
        cyl(o, i % 2 ? green2 : pine, 0, h2 * 0.5, 0, 1.15, 1.24, h2, 12);
        for (let j = 0; j < h2; j += 3.74) cyl(o, gold4, 0, j, 0, 1.29, 1.29, 0.32, 12);
        disk2(o, nav2, 0, h2 - 1.48, 1.09, 0.78, 0.26, 16);
        disk2(o, cream3, 0, h2 - 1.48, 1.24, 0.47, 0.13, 12);
        leaf(o, 0, h2 - 4.71, -0.55, i > 0 ? -1 : 1, 4, green2);
      }
      for (let i = -6; i <= 6; i++) {
        const x = i * 1.05;
        box3(p2, white3, x, 3.84, 6.11, 0.98, 0.54, 4.24, 0, 0, 0.31);
        if ((i + 6) % 7 !== 2 && (i + 6) % 7 !== 6) box3(p2, ink5, x + 0.52, 4.36, 5.42, 0.55, 0.55, 2.41, 0, 0, 0.31);
      }
      let n = pivot(0, 12, 0, "drift");
      round(n, 5, 10.21, 0, (k, i) => {
        rod2(k, nav2, [0, -1.2, 0], [0, 2.11, 0], 0.14);
        bead(k, gold4, -0.49, -1.04, 0, 0.74);
        leaf(k, 0, 1, 0, -0.84, 2.5, mint3);
      });
    }
  } else if (f === 6) {
    if (z === 0) {
      facade(p2, orange3, teal3, 0, 7.6, 3.17);
      ball(p2, orange3, 0, 9.67, 0, 7.44, 7.02, 6.49, 22);
      for (let i = 0; i < 9; i++) {
        let a3 = i * tau4 / 9;
        let q3 = child(p2, 0, 0, 0, a3);
        curve2(q3, gold4, [[0, 4.42, 4.23], [0, 7.63, 6.85], [0, 10.41, 6.96], [0, 14.33, 5]], 0.087, 11);
      }
      cyl(p2, cream3, 0, 15.4, 0, 4.9, 5.7, 1.08, 24);
      rim(p2, gold4, 0, 15.92, 0, 4.98, 0.36, false, 36);
      let h2 = pivot(0, 16.6, 0, "bob");
      ball(h2, orange3, 0, 0.31, 0, 4.97, 1.77, 5.12, 16);
      bead(h2, pine, 0, 2.34, 0, 1.05);
      leaf(h2, 0, 2.2, 0, -1.17, 5.87, green2);
      rim(p2, pine, 6.74, 10.3, 0, 4.62, 0.96, true, 32, pi7 * 1.3, -2.14);
      let sp = child(p2, -5.42, 9.2, 0, 0, 0.74);
      cyl(sp, orange3, 0, 3.42, 0, 1.55, 2.32, 8.6, 16);
      cyl(sp, gold4, 0, 7.88, 0, 1.97, 1.63, 0.67, 16);
      cyl(sp, ink5, 0, 8.22, 0, 1.45, 1.41, 0.16, 16);
      let drops = pivot(-11.65, 12.51, 0.15, "float");
      for (let j = 0; j < 3; j++) dew(drops, -j * 0.38, -j * 2.3, 0, 0.68 - j * 0.1, gold4);
      clock2(p2, 0, 9.61, 6.31, 3.16, green2);
    } else if (z === 1) {
      let h2 = pivot(0, 1.76, 0, "float");
      cyl(h2, bark, 0, 2.05, 0, 4.11, 3.1, 4.05, 12);
      for (let j = 0; j < 5; j++) rim(h2, j % 2 ? cream3 : orange3, 0, 0.37 + 0.88 * j, 0, 3.24 + j * 0.23, 0.14, false, 16);
      round(h2, 8, 3.75, 4, (q3, i) => rod2(q3, nav2, [0, -1, 0], [0, 7.9, 2.19], 0.101, 0.094));
      let b3 = child(h2, 0, 15, 0);
      ball(b3, red4, 0, 1.21, 0, 7.82, 6.9, 7.33, 21);
      cyl(b3, red4, 0, -2.41, 0, 7.78, 2.7, 7.53, 22);
      for (let j = 0; j < 4; j++) round(b3, 12, [5, 6.78, 7.6, 6.51][j], j * 2.31 - 3.17, (k) => ball(k, cream3, 0, 0, 0, 0.28, 0.55, 0.74, 8), j * 0.23);
      round(b3, 7, 0, 7.3, (k) => leaf(k, 0, 0, 0, -1.47, 6.44, green2));
      rod2(b3, pine, [0, 7, 0], [1.41, 10.44, 0], 0.62, 0.38);
      disk2(h2, cream3, 0, 2, 4, 1.67, 0.41, 14);
      star2(h2, red4, 0, 2, 4.22, 1.32);
    } else if (z === 2) {
      for (let j = 0; j < 6; j++) {
        let a3 = tau4 * j / 6, x = 7.4 * cos4(a3), Z = 6.3 * sin4(a3), h2 = 14 + 2.79 * sin4(j * 2);
        curve2(p2, nav2, [[0, 0, 0], [-0.63, 6, 0], [x * 0.62, 10.51, Z * 0.56], [x, h2, Z]], 0.83, 12);
        leaf(p2, x, h2 - 1, Z, j % 2 ? 0.8 : -0.96, 5.52, j % 2 ? mint3 : teal3, a3);
        rod2(p2, gold4, [x, h2, Z], [x, h2 - 2.19, Z], 0.122);
        let q3 = pivot(x, h2 - 5.06, Z, "bob");
        ball(q3, j % 2 ? lemon3 : gold4, 0, -0.8, 0, 2.03, 2.22, 2.03, 14);
        cyl(q3, j % 2 ? lemon3 : gold4, 0, 0.57, 0, 0.88, 1.97, 2.88, 12);
        bead(q3, j % 2 ? lemon3 : gold4, 0, 1.85, 0, 0.89);
        rim(q3, cream3, 0, -0.65, 0, 2.02, 0.12, false, 24);
      }
      star2(p2, gold4, 0, 19, -0.43, 4.61);
      rod2(p2, nav2, [0, 6.5, -1], [0, 18.3, -1], 1.02, 0.48);
      for (let i of sides) leaf(p2, 0, 0, 0, i * 1.08, 8.41, teal3);
    } else if (z === 3) {
      facade(p2, coral2, lemon3, 0, 7.31, 3.37);
      cyl(p2, sky, 0, 6.11, 0, 7.11, 3.13, 6.11, 24);
      for (let j = 0; j < 3; j++) rim(p2, [white3, blue4, white3][j], 0, 5.83 + j * 1.68, 0, 5.22 + j * 1.04, 0.33, false, 38);
      ball(p2, white3, 0, 9.4, 0, 7.45, 3.41, 7.5, 18);
      let h2 = pivot(0, 14.52, 0, "bob");
      ball(h2, gold4, 0, 0, 0, 5.58, 6.35, 5.58, 16);
      for (let j = -2; j <= 2; j++) round(h2, 12, 5.39 - 0.38 * j * j, j * 1.93, (q3) => box3(q3, orange3, 0, 0, 0, 1.38, 1.38, 0.55, 0, 0.78), j * 0.26);
      round(h2, 8, 0, 4.26, (m, j) => leaf(m, 0, 0, 0, j % 2 ? -0.67 : -0.21, 7.67, j % 2 ? pine : green2));
      for (let i of sides) {
        rod2(p2, coral2, [i * 3.41, 8, 1], [i * 9.21, 18, 2], 0.26);
        bead(p2, red4, i * 9.21, 18, 2, 1.43);
      }
    } else {
      for (let i of [-1, 0, 1]) {
        let k = child(p2, i * 6.32, i === 0 ? 0 : 0.56, i === 0 ? -1.72 : 3.5);
        if (i) k.scale.setScalar(0.586);
        let h2 = i === 0 ? 8.33 : 6.81, c = i === 0 ? red4 : i === -1 ? green2 : orange3;
        for (let j of sides) ball(k, c, j * 1.71, h2, 0, 5.04, 6.88, 6.08, 18);
        rod2(k, bark, [0, h2 + 5, 0], [1.04, h2 + 10, 0], 0.61, 0.42);
        leaf(k, 0.9, h2 + 9, 0, 1.12, 6.14, pine);
        let r2 = child(k, 0, h2, 5.84);
        box3(r2, bark, 0, -3, 0, 4.41, 6.51, 1.33);
        disk2(r2, bark, 0, 0, 0, 2.21, 1.31);
        disk2(r2, cream3, 0, 0.16, 0.73, 1.62, 0.2);
        for (let s2 of sides) {
          box3(r2, sky, 0.59 * s2, 0.02, 0.88, 0.79, 1.92, 0.22);
          box3(r2, orange3, 0.82 * s2, -3, 0.82, 1.42, 3.49, 0.41);
        }
        bead(r2, gold4, 0.4, -3, 1, 0.23);
      }
      let birds2 = pivot(0, 18.5, 0, "drift");
      round(birds2, 4, 8.7, 0, (k, i) => {
        bead(k, gold4, 0, i * 0.43, 0, 0.67);
        for (let j of sides) leaf(k, 0, i * 0.43, 0, j * 1.1, 2.08, i % 2 ? white3 : mint3);
      });
    }
  } else if (f === 7) {
    wash(p2, 0, 0.23, 0, 8.83);
    const h2 = pivot(0, z === 2 ? 10 : 7.21, 0, "float");
    const hull = (k, c, size2 = 1) => {
      let q3 = child(k);
      q3.scale.setScalar(size2);
      plate(q3, c, [[-11.29, 1.27], [-10.32, -0.54], [-6.41, -4.41], [5.95, -4.41], [10.42, -0.08], [11.05, 1.08]], -2.61, 5.21);
      box3(q3, cream3, 0, 1.11, 0, 22.43, 0.62, 5.42);
      for (let i of sides) {
        for (let j = -3; j <= 3; j++) {
          disk2(q3, white3, j * 2.44, -1.22, i * 2.65, 0.68, 0.26, 14);
          disk2(q3, nav2, j * 2.44, -1.22, i * 2.82, 0.46, 0.29, 12);
        }
        box3(q3, nav2, 0, -2.53, i * 2.66, 14.91, 0.26, 0.24);
      }
    };
    if (z === 0) {
      ball(h2, red4, 0, -1.1, 0, 9.42, 4.72, 4.45, 21);
      ball(h2, cream3, 0, -2.31, 0, 8.73, 3.68, 4.22, 16);
      const tail = child(h2, -7.74, -1.86, 0), tip = child(tail, 7.74, 1.86, 0);
      tail.userData.joint = { name: "tail", i: 0 };
      for (let j of sides) {
        let k = child(h2, 7.05, -0.36, j * 2.83);
        bead(k, white3, 0, 0, 0, 1.48);
        bead(k, ink5, 0.55, 0.11, j * 0.86, 0.91);
        bead(k, white3, 1.03, 0.47, j * 1.46, 0.27);
        plate(tip, orange3, [[-7.5, -1.24], [-13.16, 3.26 * j], [-12.23, -1.29], [-13.45, -4.83], [-8.51, -3.84]], j * 1.36, 0.52);
        const fin = child(h2, 0.25, -0.86, j * 4.29);
        fin.userData.joint = { name: "fin", i: j };
        plate(child(fin, -0.25, 0.86, -j * 4.29), coral2, [[0.68, -0.56], [-4.37, -0.21], [-3.84, -3.35], [-1.33, -2.21]], j * 4.24, 0.63);
      }
      sails(h2, -1.22, 2.2, 0, 12.61, orange3, 0.08);
      star2(h2, gold4, -1.5, 6.4, 1.88, 1.87);
    } else if (z === 1) {
      for (let i of sides) {
        let k = child(h2, 0, 0, i * 3.42);
        hull(k, i > 0 ? pink2 : orange3, 0.87);
        sails(k, i * 3.89, 1.34, 0, 13.44 - i * 2.24, i > 0 ? coral2 : blue4, 0.08);
      }
      box3(h2, white3, 0, 1.5, 0, 14.6, 0.52, 9.54);
      for (let i of sides) spire(h2, i * 8, 1.4, 0, 5.22, gold4);
      jets(p2, 0, 0.49, 0, 8.48, white3, 6);
    } else if (z === 2) {
      ball(h2, blue4, 0.38, -0.93, 0, 10.32, 6.01, 5.37, 20);
      ball(h2, ice3, 1.5, -2.56, 0, 9.04, 4.58, 5.26, 18);
      for (let i of sides) {
        let t = child(h2, -9.51, 0.48, 0, i * 0.58, -0.44);
        ball(t, blue4, -1.02, 1.73, 0, 3.64, 1.46, 1.77, 12).rotation.z = -0.62;
        plate(h2, teal3, [[-2.83, -0.54], [-6.47, -4.51], [-4.31, -4.37], [1.05, -1.66]], 5 * i, 0.64);
        bead(h2, nav2, 6.63, 0.38, i * 4.07, 0.68);
        bead(h2, white3, 6.93, 0.69, i * 4.64, 0.22);
        curve2(h2, sky, [[3, 3, 0], [2.2, 8, 0], [4.15 * i + 2, 10.44, 0], [6.32 * i + 2, 8.12, 0]], 0.36, 14);
        star2(h2, lemon3, 6.32 * i + 2, 8.11, 0.43, 1.47);
      }
      for (let j = -3; j < 1; j++) star2(h2, white3, j * 1.87, 1.44 + 0.44 * sin4(j), 4.91, 0.74, 4);
    } else if (z === 3) {
      for (let i of sides) {
        let q3 = child(h2, 0, 0, i * 4.24);
        hull(q3, i > 0 ? teal3 : blue4, 0.83);
        plume(h2, -4.34, 1.44, i * 4.3, 1.11, 10.24, i > 0 ? white3 : ice3);
      }
      box3(h2, gold4, 0, 1.35, 0, 13.63, 0.66, 9.66);
      sails(h2, -0.29, 1.78, 0, 16.13, teal3, 0.07);
      sails(h2, 5.91, 1.6, -0.73, 9.73, gold4, 0.07);
      box3(h2, coral2, 0, 4, 2.26, 3.52, 2.56, 1.44);
      for (let i of sides) rod2(h2, white3, [1.67 * i, 5.16, 3.08], [0, 3.43, 3.08], 0.142);
    } else {
      hull(h2, bark, 0.89);
      for (let i of sides) {
        let q3 = child(h2, 0, -1.26, 3.03 * i);
        for (let j of sides) leaf(q3, 0, 0, 0, -j * 1.29, 11.64, i === 1 ? green2 : pine);
      }
      for (let i = 0; i < 3; i++) {
        let k = child(h2, 5 * (i - 1), 1.51, -0.44);
        bead(k, cream3, 0, 1.13, 0, 1.84);
        for (let s2 of sides) leaf(k, 0, 2.51, 0, s2 * 1.12, 3.67, green2);
      }
      rod2(h2, bark, [0, 1.35, -1.24], [0, 16.52, -1.24], 0.45, 0.29);
      for (let i of sides) leaf(h2, 0, 5.46, -1.24, -i * 0.59, 12.6, i > 0 ? pine : mint3);
      spire(h2, 0, 16.6, -1.24, 3.19, orange3);
    }
  } else if (f === 8) {
    const book2 = (g2, x, y, z2, w, h2, c, a3 = 0) => {
      const k = child(g2, x, y, z2, a3);
      box3(k, cream3, 0, 0, 0, w * 0.94, h2 * 0.71, w * 0.73);
      box3(k, c, 0, 0, w * 0.38, w, h2, 0.156 * w);
      for (let i of sides) {
        box3(k, c, 0, i * h2 * 0.43, 0, w, h2 * 0.14, w * 0.86);
        box3(k, gold4, w * 0.31 * i, 0, w * 0.469, w * 0.053, h2 * 0.93, 0.035);
      }
      return k;
    };
    if (z === 0) {
      for (let i of sides) {
        let k = child(p2, 0.42 * i, 6.78, 0, 0, i * 0.34);
        box3(k, red4, i * 5.24, 0, -0.24, 10.61, 14.27, 3.54);
        box3(k, cream3, i * 4.96, 0.04, 0.56, 9.97, 13.41, 3.36);
        for (let n = 0; n < 4; n++) {
          let y = 4.78 - n * 0.86;
          box3(k, nav2, i * 4.82, y, 2.32, n === 3 ? 4.9 : 7.6, 0.22, 0.13);
        }
        box3(k, blue4, i * 5.14, -1.91, 2.4, 4.03, 4.12, 0.47);
        for (let j of sides) {
          box3(k, sky, i * 5.14 + j * 0.83, -1.95, 2.71, 1.3, 3.52, 0.21);
        }
      }
      cyl(p2, gold4, 0, 6.84, 0, 0.82, 0.82, 13.83, 12);
      book2(p2, 0, 1.07, 3.13, 9.23, 1.71, teal3);
      let m = pivot(0, 13.5, 3.24, "bob");
      plume(m, 0, 0, 0, -0.79, 11.71, blue4);
    } else if (z === 1) {
      for (let i = 0; i < 3; i++) book2(p2, 0, 1.04 + i * 2.03, 0, 13.38 - i % 2 * 1.12, 1.98, [coral2, sky, gold4][i], [-0.12, 0.19, 0.01][i]);
      ball(p2, nav2, -1.92, 8.23, 0, 5.02, 3.62, 4.84, 18);
      cyl(p2, ink5, -1.92, 11.21, 0, 3.18, 3.32, 2.18, 16);
      rim(p2, gold4, -1.92, 12.18, 0, 3.13, 0.34, false, 22);
      box3(p2, white3, -1.92, 8.42, 4.61, 5.32, 2.34, 0.49);
      star2(p2, blue4, -1.92, 8.42, 4.93, 1.02, 4);
      let h2 = pivot(0.11, 12.41, 0, "bob");
      plume(h2, 0, 0, 0, -0.53, 14.51, pink2);
      for (let i = 0; i < 3; i++) dew(h2, 6.24 + i * 0.87, -2.13 - 1.58 * i, 0.7, 0.65 - i * 0.11, blue4);
    } else if (z === 2) {
      const m = pivot(0, 0.28, 0, "ring");
      rod2(p2, nav2, [0, 0.31, 0], [0, 22, 0], 1.44, 0.82, 12);
      for (let i = 0; i < 29; i++) {
        let a3 = i * 0.41, r2 = 5.7 - i * 0.035;
        book2(m, r2 * sin4(a3), 0.89 + i * 0.66, r2 * cos4(a3), 5.84, 0.82, [blue4, plum3, teal3, coral2, gold4][i % 5], a3 + pi7 / 2);
        if (i % 5 === 0) star2(m, lemon3, 8.7 * sin4(a3), 2 + i * 0.67, 8.7 * cos4(a3), 1.12);
      }
      let h2 = pivot(0, 22, 0.12, "bob");
      crescent(h2, 0, 0.67, 0, 3.79, lemon3, 0.27);
      star2(h2, sky, 1.25, 0.6, 0, 1.33);
    } else if (z === 3) {
      book2(p2, 0, 1.28, 0, 16.3, 2.42, teal3);
      book2(p2, -1, 3.17, 0, 15.21, 1.37, coral2, 0.16);
      let h2 = child(p2, 0, 11.88, 0, 0, -0.28);
      for (let i of sides) {
        curve2(h2, teal3, [[i * 4.6, -8, 0], [i * 6.76, -7, 0], [i * 6.8, 1, 0], [i * 6, 4.2, 0], [i * 2.36, 7.31, 0], [i * 2.36, 10, 0]], 0.53);
        curve2(h2, sky, [[i * 4.6, -8, 0.37], [i * 6.76, -7, 0.37], [i * 6.8, 1, 0.37], [i * 6, 4.2, 0.37], [i * 2.36, 7.31, 0.37], [i * 2.36, 10, 0.37]], 0.21);
      }
      rod2(h2, teal3, [-4.7, -8, 0], [4.7, -8, 0], 0.52);
      cyl(h2, bark, 0, 10.21, 0, 2.11, 2.13, 3.23, 12);
      rim(h2, mint3, 0, 10.1, 0, 2.63, 0.53, false, 24);
      let scroll = child(h2, 0, -0.42, 0, 0, 0.13);
      box3(scroll, cream3, 0, 0, 0, 10.34, 8.03, 0.42);
      for (let i of sides) cyl(scroll, gold4, i * 5, 0, 0, 0.73, 0.73, 9.11, 14);
      curve2(scroll, coral2, [[-4, -2, 0.43], [-2.44, 0.25, 0.43], [1.3, -0.4, 0.43], [3, 1.74, 0.43]], 0.14, 18);
      star2(scroll, red4, 3, 1.74, 0.54, 1.26, 4);
      for (let i of sides) {
        let m = pivot(i * 8.44, 13, 0, "float");
        bead(m, sky, 0, 0, 0, 1.44);
        bead(m, white3, -0.52, 0.51, 1.21, 0.28);
      }
    } else {
      for (let i of sides) {
        rod2(p2, bark, [0, 0.69, 0], [7.33 * i, 10, 0], 2.17, 1.34);
        rod2(p2, bark, [0, 3, 0], [5.25 * i, 15, -1.2], 1.82, 1.25);
      }
      rod2(p2, bark, [0, 0, 0], [0, 17, 0], 2.91, 1.66);
      round(p2, 8, 5.43, 14.22, (q3, i) => ball(q3, i % 2 ? green2 : pine, 0, 1.14 * sin4(i * 3.6), 0, 4.61, 4.42, 4.19, 12));
      ball(p2, green2, 0, 18, 0, 5.17, 4.72, 5.14, 14);
      book2(p2, 0, 7.1, 4.23, 15.25, 1.62, red4);
      for (let i = -4; i <= 4; i++) {
        let h2 = 3.41 + (i + 4) % 3;
        box3(p2, [gold4, blue4, cream3, coral2, teal3][(i + 4) % 5], i * 1.46, 7.91 + h2 * 0.5, 6.12, 1.39, h2, 2.27, 0, i === -4 ? 0.08 : 0);
        box3(p2, white3, i * 1.46, 8.63, 7.27, 1.42, 0.24, 0.06);
      }
      let k = pivot(0, 18, 0, "ring");
      round(k, 4, 9.23, 0, (q3, j) => plume(q3, 0, 2.31 * sin4(j * 4), 0, -0.71, 4.38, j % 2 ? gold4 : white3));
    }
  } else if (f === 9) {
    wash(p2, 0, 0.42, 0, 8.94, sky);
    if (z === 0) {
      let h2 = pivot(-2.01, 10.46, 0, "bob");
      let a3 = child(h2, 0, 0, 0, 0, -0.21);
      cyl(a3, teal3, 0, 0, 0, 5.41, 6.18, 10.72, 24);
      for (let y of [-5.1, -4.6, 4.68]) rim(a3, white3, 0, y, 0, 5.8 - y * 0.071, 0.24, false, 34);
      rim(a3, gold4, 0, 5.49, 0, 5.43, 0.47, false, 34);
      rim(a3, blue4, -4.67, 1.3, 0, 4.62, 1.04, true, 32, pi7 * 1.21, 1.16);
      rod2(a3, teal3, [4.41, -3.6, 0], [12.04, 5.73, 0], 1.8, 0.88);
      rod2(a3, gold4, [11.33, 4.91, 0], [12.74, 6.27, 0], 1.07, 2.19);
      disk2(a3, white3, 0, -0.06, 5.61, 3.52, 0.57);
      dew(a3, 0, -0.64, 6.05, 1.79, blue4);
      for (let j = 0; j < 6; j++) dew(h2, 14.1 - 0.47 * j, 2.11 - 2.06 * j, 0, 0.61 - j * 0.046, j % 2 ? teal3 : sky);
      jets(p2, 0, 0.53, 0, 8.4, sky, 5);
    } else if (z === 1) {
      for (let i = 0; i < 4; i++) {
        let y = 4 + i * 3.33, r2 = 8 - i * 1.28, x = (i % 2 ? 1 : -1) * 1.18, Z = 1 - i * 1.52;
        cyl(p2, i % 2 ? ice3 : white3, x, y * 0.5, Z, r2, r2 + 0.14, y, 24);
        wash(p2, x, y + 0.01, Z, r2);
        for (let k2 = -3; k2 <= 3; k2++) {
          let h2 = child(p2, x, y, Z, 0.31 * i - 0.43, 0.02);
          curve2(h2, k2 % 2 ? sky : teal3, [[k2 * 0.56, 0.02, r2 - 0.44], [k2 * 0.61, 0.08, r2], [k2 * 0.58, -1, r2 + 0.63], [k2 * 0.61, -3.92, r2 + 0.89]], 0.36, 12);
        }
      }
      rainbow(p2, 0, 12.73, -3.81, 10.86, [coral2, orange3, lemon3, green2, sky, blue4, plum3], 0.43);
      let k = pivot(0, 17.4, -1.22);
      bead(k, gold4, 0, 0, 0, 2.71);
      wheel2(k, 12, (q3) => box3(q3, lemon3, 0, 3.5, 0, 0.47, 1.31, 0.53));
    } else if (z === 2) {
      rainbow(p2, 0, 9.23, 0, 11.23, [grape, blue4, sky, mint3, white3, gold4], 0.56);
      for (let i of sides) {
        for (let j = 0; j < 6; j++) rod2(p2, [grape, blue4, sky, mint3, white3, gold4][j], [i * (11.23 - 1.12 * j), 0, 0], [i * (11.23 - 1.12 * j), 9.29, 0], 0.56);
        jets(p2, i * 6.22, 0.42, 0, 3.86, sky, 5);
      }
      let moon = pivot(0, 9.41, 0.4, "float");
      crescent(moon, 0, 0.31, 0, 5.22, lemon3, 1.16);
      star2(moon, white3, 2.22, -0.05, 0.45, 1.62);
      for (let i = -2; i <= 2; i++) dew(moon, i * 1.34, -5.23 + 0.41 * (i % 2), 0, 0.4, mint3);
    } else if (z === 3) {
      tower(p2, 0, 0, 5.51, 18.31, coral2, blue4, false);
      let path4 = [];
      for (let j = 0; j < 81; j++) {
        let a3 = j * 0.227, r2 = 6.43 - j * 0.021;
        path4.push([sin4(a3) * r2, 1.23 + j * 0.174, cos4(a3) * r2]);
      }
      curve2(p2, coral2, path4, 0.88, 91);
      curve2(p2, white3, path4.map(([x, y, z2]) => [x, y + 0.89, z2]), 0.13, 87);
      cyl(p2, teal3, 0, 19.43, 0, 3.33, 3.33, 4, 20);
      cyl(p2, red4, 0, 22.61, 0, 0.39, 4.97, 3.51, 18);
      spire(p2, 0, 24.13, 0, 3.15, gold4);
      const h2 = pivot(0, 19.37, 0, "ring");
      for (let i of sides) {
        disk2(h2, lemon3, 0, 0, i * 3.34, 1.64, 1.45);
        for (let j = 0; j < 3; j++) star2(h2, gold4, 0, 0, i * (4.44 + 2.23 * j), 1.09 - j * 0.18, 4);
      }
    } else {
      rainbow(p2, 0, 10.01, -3.52, 12.11, [coral2, orange3, lemon3, green2, mint3, blue4, plum3], 0.37);
      for (let i of sides) {
        rod2(p2, pine, [i * 9.65, 0.1, -3.42], [i * 9.65, 10, -3.42], 2.38, 2.51, 10);
        rod2(p2, bark, [i * 6, 0.22, 0.64], [i * 0.8, 10.59, 0.64], 1.13, 0.63);
        jets(p2, i * 7.4, 0.48, 2.23, 4, sky, 5);
      }
      let q3 = pivot(0, 10.61, 2.33);
      for (let z2 of [-0.84, 0.85]) rim(q3, bark, 0, 0, z2, 8.71, 0.54, true, 48);
      wheel2(q3, 16, (k, i) => {
        box3(k, bark, 0, 4.2, 0, 0.54, 8.44, 0.6);
        box3(k, i % 2 ? pine : teal3, 0, 8.87, 0, 2.24, 1.92, 2.74, 0, 0.46);
        box3(k, mint3, 0, 9.36, 1.45, 1.64, 0.18, 0.16, 0, 0.46);
        bead(k, gold4, 0, 8.67, 1.47, 0.31);
      });
      disk2(q3, nav2, 0, 0, 0, 2.36, 3.3);
      disk2(q3, gold4, 0, 0, 1.82, 1.97, 0.41);
      star2(q3, white3, 0, 0, 2.13, 1.61);
      for (let i of sides) {
        leaf(p2, i * 7.41, 0.32, 3.82, -i * 0.78, 6, i > 0 ? mint3 : green2);
        leaf(p2, i * 7.01, 0.43, 2.1, -i * 0.06, 5, green2);
      }
    }
  }
  return g;
}
var towerId = (id) => "h_" + codex(id);
var sculptures = stories.filter((s2) => newTerrain(s2.id)).map((s2) => ({ id: towerId(s2.id), name: s2.landmark, category: "\u65C5\u306E\u5EFA\u7BC9", make: () => makeMonument(s2.id) }));

// ../footfall/studio/transit.mjs
var { ice: ice4, white: white4, nav: nav3, gold: gold5, red: red5, blue: blue5, teal: teal4, green: green3 } = C5;
var railIds = [11, 21, 31, 41];
var railKey = (id) => "h_line" + id;
var tables = [];
function route(id, a3) {
  if (id === 11) return [22.57 * sin4(a3), 8.274 + 1.41 * sin4(2 * a3), -9 + 18.06 * cos4(a3)];
  if (id === 21) return [23.92 * sin4(a3), 9.53 + 3.16 * cos4(a3), -29.2 + 10.92 * sin4(2 * a3)];
  if (id === 31) return [23.44 * sin4(a3) + 1.77 * cos4(2 * a3), 7.59 + 1.85 * cos4(a3 + 0.41), -9 + 17.15 * cos4(a3)];
  let r2 = 19.82 + 1.52 * sin4(4 * a3 - 0.3);
  return [r2 * sin4(a3), 6.86 + 1.72 * cos4(3 * a3), -9 + r2 * cos4(a3)];
}
function table(id) {
  const path4 = [], dist = [0], N = 1024;
  for (let i = 0; i <= N; i++) {
    let p2 = route(id, i * tau4 / N);
    path4.push(p2);
    if (i) {
      let q3 = path4[i - 1];
      dist.push(dist[i - 1] + Math.hypot(...p2.map((v4, j) => v4 - q3[j])));
    }
  }
  const length = dist[N];
  const point2 = (s2) => {
    s2 = (s2 % length + length) % length;
    let a3 = 0, b3 = N;
    while (a3 + 1 < b3) {
      let mid = a3 + b3 >> 1;
      if (dist[mid] > s2) b3 = mid;
      else a3 = mid;
    }
    let mix4 = (s2 - dist[a3]) / (dist[b3] - dist[a3]);
    return path4[a3].map((v4, j) => v4 + (path4[b3][j] - v4) * mix4);
  };
  return { length, point: point2 };
}
function linePoint(id, distance, frac2 = false) {
  let { length, point: point2 } = tables[id] ??= table(id), s2 = frac2 ? length * distance : distance;
  let p2 = point2(s2), a3 = point2(s2 - 1.01), b3 = point2(s2 + 1.01), [u2, v4, w] = a3.map((x, i) => b3[i] - x);
  return [...p2, Math.atan2(-w, u2), Math.atan2(v4, Math.hypot(u2, w))];
}
function rails(id) {
  let g = group3(), { length } = tables[id] ??= table(id), N = Math.ceil(length / 0.95), tint = [red5, blue5, teal4, green3][railIds.indexOf(id)];
  for (let j = 0; j < N; j++) {
    const [x, y, z, r2, b3] = linePoint(id, j / N, true);
    const nod = (c, offset, h2, w, l) => box3(g, c, x + sin4(r2) * offset, y + h2, z + cos4(r2) * offset, length / N * 1.095, w, l, r2, b3);
    nod(white4, 0, -0.43, 0.39, 2.57);
    nod(tint, 0, -0.78, 0.34, 2.11);
    for (let s2 of [-1, 1]) {
      nod(nav3, 0.58 * s2, -0.067, 0.134, 0.127);
      nod(gold5, 1.28 * s2, -0.281, 0.14, 0.098);
    }
    if (j % 3 === 0) box3(g, ice4, x, y - 0.17, z, 0.27, 0.115, 2.83, r2, b3);
    if (j % 14 === 0) {
      rod2(g, ice4, [x, y - 2.01, z], [x, y - 0.91, z], 0.21, 0.91, 7);
      rod2(g, tint, [x, y - 2.61, z], [x, y - 2.01, z], 0.16, 0.23, 7);
    }
  }
  return g;
}
var lineModels = railIds.map((id, k) => ({ id: railKey(id), name: ["\u90F5\u4FBF\u306E\u5468\u56DE\u7DDA", "\u6D41\u661F\u306E\u4EA4\u5DEE\u7DDA", "\u6E1A\u306E\u5FEB\u901F\u7DDA", "\u8526\u306E\u5DE1\u56DE\u7DDA"][k], category: "\u9244\u9053", make: () => rails(id) }));

// ../footfall/studio/workshops.mjs
var { ink: ink6, nav: nav4, white: white5, ice: ice5, lilac: lilac3, red: red6, blue: blue6, teal: teal5, gold: gold6, mint: mint4, coral: coral3, green: green4, pink: pink3, plum: plum4, orange: orange4, lemon: lemon4 } = C5;
var works = [...sculptures, ...lineModels];
var def = (id, name, fn, category = "\u8857\u306E\u4ED5\u639B\u3051") => works.push({ id, name, category, make: () => {
  const g = group3();
  fn(g);
  return g;
} });
def("h_stairs", "\u7A7A\u3078\u7D9A\u304F\u968E\u6BB5", (g) => {
  for (let j = 0; j < 6; j++) {
    let y = 0.2 * j - 0.5, z = (j - 2.5) * 0.5;
    box3(g, white5, 0, y - 0.141, z, 3.53, 0.293, 0.53);
    box3(g, teal5, 0, y - 0.03, z - 0.27, 3.51, 0.068, 0.067);
  }
  for (let i of [-1, 1]) {
    let x = 1.66 * i;
    for (let j of [-1.5, 0, 1.5]) box3(g, nav4, x, 0.4 * j + 0.41, j, 0.096, 1.25, 0.106);
    for (let h2 of [-0.28, 0.96]) rod2(g, h2 > 0 ? gold6 : ice5, [x, h2 - 0.6, -1.5], [x, h2 + 0.6, 1.5], h2 > 0 ? 0.074 : 0.15);
  }
});
def("h_plinth", "\u6D77\u8DEF\u306E\u53F0\u5EA7", (g) => {
  cyl(g, nav4, 0, -0.042, 0, 1.393, 1.346, 0.129, 18);
  for (let [r2, y, c] of [[1.4, 0.1, nav4], [1.31, 0.26, white5], [1.18, 0.42, ice5], [0.93, 0.54, teal5]]) cyl(g, c, 0, y, 0, r2, r2, 0.19, 18);
  rim(g, gold6, 0, 0.47, 0, 1.21, 0.051, false, 20);
});
def("h_burst", "\u65C5\u306E\u706F", (g) => {
  let pts = [];
  for (let i = 0; i < 10; i++) {
    let r2 = i % 2 ? 0.38 : 0.89;
    pts.push([r2 * sin4(i * pi7 / 5), r2 * cos4(i * pi7 / 5)]);
  }
  plate(g, gold6, pts, -0.16, 0.32);
  ball(g, lemon4, 0, 0, 0.17, 0.31, 0.31, 0.19, 9);
  rim(g, gold6, 0, 0, 0, 1.1, 0.061, true, 18);
});
def("h_win", "\u795D\u796D\u306E\u661F\u306E\u8F2A", (g) => {
  for (let i = 0; i < 48; i++) {
    let a3 = tau4 * i / 48, n = place(g, group3(), 14.34 * sin4(a3), 2.23 * sin4(a3 * 3), 14.34 * cos4(a3), a3);
    if (i % 4 === 0) {
      let pts = [];
      for (let j = 0; j < 10; j++) {
        let r2 = j % 2 ? 0.47 : 1.21;
        pts.push([r2 * sin4(j * pi7 / 5), r2 * cos4(j * pi7 / 5)]);
      }
      plate(n, i % 8 ? gold6 : lemon4, pts, -0.16, 0.32);
    } else box3(n, [skyBlue, coral3, mint4][i % 3], 0, 0, 0, 0.33, 0.84, 0.22, 0.4, a3 * 3);
  }
});
var skyBlue = 4245503;
var discs = ["\u98A8\u898B\u306E\u77E2\u5370", "\u66F2\u304C\u308A\u7DDA\u8DEF", "\u30DA\u30A2\u306E\u82B1\u672D", "\u661F\u306E\u3057\u308B\u3057", "\u6C34\u6676\u30B9\u30A4\u30C3\u30C1", "\u97F3\u306E\u7CF8", "\u679C\u7269\u306E\u76BF", "\u6E2F\u306E\u8235", "\u7269\u8A9E\u306E\u7D19", "\u6C34\u4F4D\u8A08"];
var controlKey = (f, i) => "h_token" + f + i;
for (let f = 0; f < 10; f++) for (let i = 0; i < 4; i++) {
  const c = [red6, orange4, teal5, plum4][i], b3 = [pink3, gold6, mint4, lilac3][i];
  def(controlKey(f, i), discs[f] + " " + "ABCD"[i], (g) => {
    const medallion = () => {
      cyl(g, c, 0, 0, 0, 1.31, 1.31, 0.33, 20, 0, 0, pi7 / 2);
      rim(g, white5, 0, 0, 0.18, 1.17, 0.061, true, 24);
    };
    if (f === 0) {
      medallion();
      plate(g, white5, [[-0.26, -0.86], [0.26, -0.86], [0.26, 0.04], [0.7, 0.04], [0, 0.87], [-0.7, 0.04], [-0.26, 0.04]], 0.19, 0.15);
    } else if (f === 1) {
      box3(g, nav4, 0, 0, 0, 2.5, 2.5, 0.54);
      for (let r2 of [1.01, 1.57]) rim(g, white5, 1.23, -1.22, 0.29, r2, 0.124, true, 12, pi7 / 2, pi7 / 2);
      for (let j = 0; j < 5; j++) {
        let m = place(g, group3(), 1.21, -1.21, 0.25, 0, pi7 / 2 + (j + 0.5) * pi7 / 10);
        box3(m, b3, 1.27, 0, 0, 0.98, 0.16, 0.1);
      }
    } else if (f === 2) {
      box3(g, cream4, 0, 0, 0, 1.96, 2.67, 0.29);
      for (let j of [-1, 1]) box3(g, c, 0, j * 1.17, 0.16, 1.72, 0.15, 0.1);
      for (let j = 0; j < 5; j++) {
        let m = place(g, group3(), 0, 0, 0.25, 0, j * tau4 / 5);
        ball(m, c, 0, 0.49, 0, 0.286, 0.41, 0.171, 9);
      }
      ball(g, gold6, 0, 0, 0.44, 0.33, 0.33, 0.17, 10);
    } else if (f === 3) {
      const k = place(g, group3(), 0, 0, 0, 0, i * 0.33);
      for (let j = 0; j < 4; j++) {
        let n = place(k, group3(), 0, 0, 0, 0, pi7 * j / 2);
        plate(n, c, [[-0.47, 0], [0.47, 0], [0, 1.63]], -0.21, 0.42);
      }
      ball(g, lemon4, 0, 0, 0.34, 0.48, 0.48, 0.37, 10);
    } else if (f === 4) {
      cyl(g, c, 0, 0, 0, 0.81, 0.73, 1.57, 6);
      cyl(g, b3, 0, 1.11, 0, 0.04, 0.81, 0.69, 6);
      cyl(g, c, 0, -1.01, 0, 0.72, 0.14, 0.54, 6);
      rim(g, gold6, 0, 0, 0, 1.25, 0.08, false, 20).rotation.x = 0.67;
    } else if (f === 5) {
      ball(g, c, -0.4, -0.61, 0, 0.74, 0.57, 0.66, 12);
      rod2(g, c, [0.22, -0.6, 0], [0.22, 1.43, 0], 0.16);
      plate(g, b3, [[0.23, 1.45], [1.23, 0.93], [1.13, 0.17], [0.22, 0.62]], -0.17, 0.34);
    } else if (f === 6) {
      for (let j of [-1, 1]) ball(g, c, j * 0.34, -0.21, 0, 0.83, 0.96, 0.87, 10);
      rod2(g, nav4, [0, 0.3, 0], [0.28, 1.21, 0], 0.092);
      ball(g, green4, -0.41, 1.03, 0, 0.66, 0.28, 0.42, 10).rotation.z = -0.53;
    } else if (f === 7) {
      rim(g, c, 0, 0, 0, 0.94, 0.21, true, 22);
      for (let j = 0; j < 8; j++) {
        let t = j * tau4 / 8;
        rod2(g, c, [0, 0, 0], [1.36 * sin4(t), 1.36 * cos4(t), 0], 0.11);
      }
      ball(g, gold6, 0, 0, 0, 0.46, 0.46, 0.38, 12);
      plate(g, white5, [[-0.21, 0.25], [0, 0.96], [0.21, 0.25]], 0.25, 0.08);
    } else if (f === 8) {
      box3(g, c, 0, 0, 0, 2.21, 2.85, 0.38);
      box3(g, cream4, 0, 0, 0.23, 1.78, 2.63, 0.19);
      for (let j = 0; j < 4; j++) box3(g, j ? nav4 : c, 0, 0.78 - j * 0.51, 0.36, j === 3 ? 0.81 : 1.44, 0.18, 0.04);
    } else {
      cyl(g, skyBlue, 0, 0, 0, 0.91, 0.91, 2.48, 16);
      rim(g, c, 0, 1.21, 0, 0.91, 0.148, false, 20);
      for (let j = 0; j < 4; j++) box3(g, white5, 0, j * 0.56 - 0.89, 0.93, 0.45, 0.082, 0.076);
    }
  });
}
var cream4 = 16773310;
for (let i = 0; i < 5; i++) {
  const colors42 = colors2[i];
  def("h_wisp" + i, ["\u7A7A\u3092\u5DE1\u308B\u7D19\u5439\u96EA", "\u6771\u306E\u7A7A\u306E\u671D\u713C\u3051", "\u661F\u5C51\u306E\u5929\u306E\u5DDD", "\u6C96\u306E\u767D\u3044\u822A\u8DE1", "\u68EE\u3092\u6E21\u308B\u6728\u306E\u8449"][i], (g) => {
    let k = 5239 + i;
    const r2 = () => {
      k = 1664525 * k + 1013904223 >>> 0;
      return k / 4294967296;
    };
    for (let j = 0; j < 174; j++) {
      let a3 = r2() * tau4, R = 28 + 17 * r2(), x = R * sin4(a3), z = R * cos4(a3), y = 16 * sin4(a3 * 2.1) + r2() * 5, c = colors42[j % 4], q3 = place(g, group3(), x, y, z, a3, j * 0.82);
      if (i === 2 && j % 6 === 0) {
        for (let n = 0; n < 2; n++) box3(q3, lemon4, 0, 0, 0, 0.22, 1.11, 0.19, 0, n * pi7 / 2);
      } else if (i === 4 && j % 3 === 0) plate(q3, c, [[0, -0.7], [-0.32, 0.02], [0, 0.61], [0.32, 0]], -0.046, 0.092);
      else box3(q3, c, 0, 0, 0, 0.11 + r2() * 0.22, 0.2 + r2() * 0.51, 0.12);
    }
    if (i === 3 || i === 1) for (let j = 0; j < 5; j++) {
      let c = colors42[j % 4], a3 = -1.91 + j * 0.17, y = 4 + j * 0.46;
      let q3 = place(g, group3(), 0, y, -7, 0.67, 0.12);
      rim(q3, c, 0, 0, 0, 42 + j * 0.34, j % 2 ? 0.051 : 0.11, false, 34, 3.04, a3);
    }
  }, "\u7A7A\u3068\u822A\u8DEF");
}
var orbit = (g, n, r2, fn) => {
  for (let i = 0; i < n; i++) {
    const a3 = tau4 * i / n;
    fn(place(g, group3(), r2 * sin4(a3), 0, r2 * cos4(a3), a3), i, a3);
  }
};
def("h_aura1", "\u65E5\u306E\u51FA\u306E\u5149\u8F2A", (g) => {
  for (let [r2, c, w] of [[17, gold6, 0.19], [20, orange4, 0.31], [30, pink3, 0.28], [31.1, white5, 0.25], [36, coral3, 0.15]]) rim(g, c, 0, 0, 0, r2, w, false, 96);
  orbit(g, 44, 24.6, (p2, i, a3) => {
    const h2 = 5.23 + 1.6 * sin4(4 * a3);
    box3(p2, [pink3, roseColor, gold6, orange4][i % 4], 0, 0, 0, i % 2 ? 0.51 : 1.54, 0.27, h2, 0.13);
    box3(p2, white5, 0, 0.16, 0, 0.11, 0.12, h2 * 0.89, 0.13);
    if (i % 2 === 0) ball(p2, gold6, 0, 0.06, 9 + sin4(4 * a3), 0.51, 0.38, 0.51, 9);
  });
  orbit(g, 10, 33, (p2, i) => {
    const n = place(p2, group3(), 0, 0, 0.12, 0, -0.09, 0.91);
    plate(n, i % 2 ? white5 : cream4, [[-2.65, -1.66], [2.65, -1.66], [2.65, 1.66], [-2.65, 1.66]], -0.13, 0.26);
    for (let s2 of [-1, 1]) rod2(n, coral3, [0, -0.67, 0.21], [s2 * 2.57, 1.56, 0.21], 0.107);
  });
}, "\u7A7A\u3068\u822A\u8DEF");
var roseColor = 16747650;
def("h_aura2", "\u661F\u96F2\u306E\u822A\u6D77\u56F3", (g) => {
  for (let [r2, c, w] of [[14, lemon4, 0.16], [21, lilac3, 0.24], [21.88, white5, 0.12], [32, lilac3, 0.26], [38, gold6, 0.14]]) rim(g, c, 0, 0, 0, r2, w, false, 100);
  const points2 = [];
  for (let i = 0; i < 36; i++) {
    const a3 = tau4 * i / 36, r2 = 26.91 + 3.44 * sin4(i * 1.48), h2 = 1.3 * sin4(i * 1.62);
    points2.push([r2 * sin4(a3), h2, r2 * cos4(a3)]);
  }
  for (let [j, v4] of points2.entries()) {
    rod2(g, j % 2 ? ice5 : mint4, v4, points2[(j + 1) % points2.length], 0.135);
    ball(g, j % 2 ? gold6 : lemon4, ...v4, j % 4 ? 0.68 : 1.18, 0.62, j % 4 ? 0.68 : 1.18, 9);
  }
  orbit(g, 12, 35, (p2, i) => {
    const u2 = place(p2, group3(), 0, 1.32 * sin4(i), 0, 0, i * 0.11, 0.96);
    let pts = Array.from({ length: 10 }, (_, j) => {
      let t = j * pi7 / 5, r2 = j % 2 ? 0.96 : 2.22;
      return [r2 * sin4(t), r2 * cos4(t)];
    });
    plate(u2, i % 3 ? gold6 : white5, pts, -0.24, 0.48);
  });
  orbit(g, 72, 19, (p2, i) => box3(p2, i % 6 ? ice5 : gold6, 0, 0.26, 0, 0.19, 0.2, i % 6 ? 1.02 : 2.76));
}, "\u7A7A\u3068\u822A\u8DEF");
def("h_aura3", "\u6F6E\u306E\u9053\u3068\u9B5A\u7FA4", (g) => {
  for (let j = 0; j < 5; j++) {
    let pts = [];
    for (let i = 0; i <= 108; i++) {
      let a3 = tau4 * i / 108, r2 = 16 + j * 4.63 + 1.91 * sin4(5 * a3 + 0.56 * j);
      pts.push([r2 * sin4(a3), 0.57 * sin4(3 * a3 + j), r2 * cos4(a3)]);
    }
    curve2(g, [blue6, teal5, mint4, skyBlue, blue6][j], pts, j % 2 ? 0.57 : 0.23, 156);
  }
  orbit(g, 23, 26.41, (k, j, a3) => {
    const q3 = place(k, group3(), 0, 0.65, 5.27 * sin4(3 * a3), 0.16, 0, 1.03);
    const c = [orange4, lemon4, coral3, white5][j % 4];
    const p2 = plate(q3, c, [[-2.34, -1.09], [-1.24, -0.32], [0.22, -1.05], [1.68, -0.67], [2.37, 0.02], [1.46, 0.73], [0.19, 0.97], [-1.24, 0.21], [-2.26, 1.06]], -0.23, 0.48);
    ball(q3, nav4, 1.28, 0.13, 0.29, 0.244, 0.244, 0.244, 7);
    rod2(q3, white5, [-0.1, -0.78, 0.29], [-0.1, 0.78, 0.29], 0.154);
  });
}, "\u7A7A\u3068\u822A\u8DEF");
def("h_aura4", "\u8526\u3092\u6E21\u308B\u82B1\u51A0", (g) => {
  for (let [r2, w, c] of [[15, 0.27, gold6], [20, 0.48, green4], [30, 0.31, teal5], [36, 0.18, green4]]) rim(g, c, 0, 0.2, 0, r2, w, false, 84);
  orbit(g, 48, 24.2, (p2, i, a3) => {
    let m = place(p2, group3(), 0, 0.14, 2.31 * sin4(5 * a3), 0, -0.58 * (i % 2 ? 1 : -1), 1.08);
    const c = [mint4, green4, teal5, green4][i % 4];
    plate(m, c, [[0, -3.45], [-1.26, -0.36], [-0.97, 2.06], [0, 3.83], [0.98, 2.16], [1.26, -0.27]], -0.19, 0.38);
    box3(m, white5, 0, 0.12, 0.23, 0.13, 5.64, 0.11);
  });
  orbit(g, 14, 33, (p2, j) => {
    let h2 = place(p2, group3(), 0, 0.2, sin4(j * 2.43), 0.08, 0.19, 1.14);
    for (let i = 0; i < 5; i++) {
      let m = place(h2, group3(), 0, 0, 0, 0, tau4 * i / 5);
      ball(m, j % 3 === 0 ? coral3 : j % 3 === 1 ? white5 : lemon4, 0, 1.44, 0, 0.99, 1.5, 0.51, 7);
    }
    ball(h2, orange4, 0, 0, 0.41, 0.88, 0.88, 0.51, 8);
  });
}, "\u7A7A\u3068\u822A\u8DEF");

// ../footfall/studio/itineraries.mjs
var hub = [0, 0, -9, 14.2];
var charts = {
  4: ["01 02 13 24 34", [-30, 2, -19, 9], [29, 4, -17, 8], [-21, -3, 13, 8], [16, -5, 20, 10]],
  5: ["01 02 03 24", [-28, 7, -15, 9], [28, 2, -6, 9], [-7, -4, 21, 9], [37, 8, -34, 8]],
  7: ["01 02 03 04 14", [-37, -1, -3, 11], [-5, 9, -40, 9], [31, 3, -12, 10], [-16, -4, 22, 9]],
  8: ["01 02 03 04", [-11, 8, -42, 8], [35, 1, -16, 10], [11, -5, 23, 8], [-29, -3, 4, 9]],
  9: ["01 12 03 34 04", [-25, 5, -27, 8], [-36, 1, -4, 9], [22, -3, 15, 10], [32, 5, -14, 8]],
  10: ["01 12 03 34", [-26, -2, 5, 10], [-11, -8, 27, 8], [27, 5, -25, 9], [42, 0, 2, 8]],
  11: ["01 02 13 24", [-30, 1, -8, 10], [31, 3, -12, 10], [-44, 5, -30, 7.5], [47, 8, -32, 8]],
  12: ["01 02 03 04 34", [-34, 2, -26, 9], [34, 3, -21, 10], [-16, -2, 23, 10], [18, -6, 21, 9]],
  13: ["01 12 03 24 04", [-24, 1, -25, 9], [-34, -4, 4, 10], [27, 4, -1, 9], [-9, -4, 20, 8]],
  14: ["01 02 03 34", [-34, 5, -12, 11], [6, 9, -43, 9], [27, 1, 7, 10], [8, -5, 26, 8]],
  15: ["01 12 03 34 02", [-27, 3, -28, 8], [-32, 0, 2, 8], [28, -3, 2, 9], [42, 4, -21, 8]],
  16: ["01 02 13 04", [-28, 4, -1, 9], [22, 8, -31, 10], [-45, 10, -25, 8], [24, -2, 11, 8]],
  17: ["01 02 13 24 03", [-29, 0, -19, 9], [33, -2, 0, 10], [-18, -6, 18, 9], [14, -7, 23, 8]],
  18: ["01 12 03 34", [-23, -1, 9, 9], [-39, 4, -21, 8], [26, 4, -22, 9], [43, 1, 2, 7.5]],
  19: ["01 02 04 34", [-32, 5, -13, 8], [7, -4, 21, 10], [42, 7, -33, 8], [30, 0, -7, 10]],
  20: ["01 12 23 03 04", [-26, 9, -29, 9], [-39, 5, -7, 8], [-29, -1, 15, 9], [31, -4, 7, 10]],
  21: ["01 12 03 04", [-8, 10, -43, 8], [-34, 5, -26, 9], [31, 1, -5, 10], [-23, -5, 13, 8]],
  22: ["01 02 13 24", [-36, 0, -10, 9], [37, 2, -17, 9], [-32, -5, 17, 8], [24, -2, 9, 9]],
  23: ["01 02 03 04 24", [-34, 4, -8, 10], [-7, -4, 24, 9], [12, 9, -38, 8], [24, -1, 9, 9]],
  24: ["01 12 02 03 34", [-36, 2, -22, 9], [-24, -2, 8, 10], [25, 6, -19, 9], [38, -1, 6, 8]],
  25: ["01 12 03 04 34", [-29, -2, 2, 11], [-45, 8, -27, 8], [26, 7, -31, 9], [33, 2, -3, 9]],
  26: ["01 02 13 04 34", [-31, 2, -3, 9], [0, 11, -43, 10], [-13, -3, 21, 8], [27, 1, 11, 10]],
  27: ["01 02 03 34", [-20, -6, 16, 10], [-21, 7, -34, 10], [33, 4, -10, 9], [15, -1, 13, 8]],
  28: ["01 02 03 14", [-31, -1, -14, 9], [31, 4, -29, 10], [14, -6, 21, 10], [-45, 6, 9, 8]],
  29: ["01 12 23 34 04", [-26, -4, 8, 9], [-33, 2, -22, 8], [-11, 9, -42, 10], [23, 5, -34, 9]],
  30: ["01 12 03 34 24", [-32, 4, -14, 9], [-20, -3, 18, 9], [31, 3, -14, 9], [20, -3, 18, 9]],
  31: ["01 02 03 04", [-36, 2, -5, 10], [1, 8, -43, 8], [35, 5, -9, 8], [5, -6, 23, 10]],
  32: ["01 02 03 24", [-36, 1, -11, 9], [37, 3, -32, 8], [-11, -4, 23, 10], [38, -3, 3, 9]],
  33: ["01 12 03 04 34", [-27, 1, -1, 9], [-40, 7, -29, 10], [16, -4, 19, 10], [32, 3, -13, 9]],
  34: ["01 02 03 04", [-4, -2, 25, 10], [-13, 11, -42, 9], [34, 3, 1, 9], [-35, 5, -16, 8]],
  35: ["01 02 13 04 24", [-29, -2, -3, 10], [22, -2, 14, 9], [-17, -8, 21, 9], [30, 5, -22, 10]],
  36: ["01 12 23 03 04", [29, -4, 5, 10], [44, 3, -18, 8], [23, 9, -35, 9], [-33, 4, -9, 10]],
  37: ["01 02 13 04", [-27, 5, -23, 10], [34, -1, -2, 10], [-33, 0, 8, 8], [6, -5, 21, 8]],
  38: ["01 02 03 34 13", [-31, 0, 1, 10], [15, 7, -37, 9], [-3, -4, 23, 8], [29, -1, 11, 9]],
  39: ["01 02 03 04 12", [-40, 0, -16, 10], [-16, -3, 16, 10], [5, 8, -41, 9], [29, 2, -1, 9]],
  40: ["01 12 03 34 02", [-31, 5, -24, 10], [-28, 0, 9, 8], [32, -3, -10, 9], [14, -8, 17, 8]],
  41: ["01 12 03 34", [-29, 2, -14, 10], [-40, 8, -38, 9], [26, -1, 8, 9], [44, 5, -16, 9]],
  42: ["01 02 13 04", [-34, 1, -19, 9], [34, 3, -16, 10], [-36, -4, 9, 8], [11, -5, 24, 9]],
  43: ["01 02 03 04 23", [-34, 2, 1, 10], [15, -3, 18, 9], [30, 2, -14, 9], [-10, 9, -39, 8]],
  44: ["01 12 03 34 04", [-29, -1, 10, 10], [-41, 6, -20, 9], [28, 7, -23, 9], [31, 0, 6, 10]],
  45: ["01 12 23 03 04", [-12, 7, -38, 9], [-39, 3, -28, 9], [-27, -2, 1, 9], [29, 2, 4, 10]],
  46: ["01 02 13 04", [-28, 3, -22, 10], [29, 6, -25, 9], [-36, -3, 9, 9], [14, -5, 21, 10]],
  47: ["01 12 03 04 14", [-34, 2, -6, 10], [-41, 8, -34, 8], [31, -2, 0, 10], [-5, -5, 21, 10]],
  48: ["01 02 13 24", [-28, 4, -32, 9], [27, 0, -2, 10], [-38, -1, -1, 8], [10, -5, 24, 8]],
  49: ["01 02 03 24 34", [-30, 8, -29, 9], [-23, 1, 14, 10], [34, 6, -23, 8], [23, -4, 10, 10]],
  50: ["01 02 13 24 34", [-32, 6, -21, 10], [32, 6, -21, 10], [-23, -2, 13, 10], [23, -2, 13, 10]]
};
var plan = (id) => {
  const [edges, ...sites] = charts[id + 1];
  return { sites, edges: edges.split(" ").map((k) => Array.from(k, Number)) };
};

// ../footfall/studio/control-mounts.mjs
var { gold: gold7, teal: teal6, nav: nav5, white: white6 } = C5;

// ../footfall/studio/ensemble.mjs
var RAIL = 1;
var MARKET = 2;
var HALL = 5;

// ../footfall/studio/places.mjs
var flowerNames = ["\u73CA\u745A\u30C0\u30EA\u30A2", "\u661F\u306E\u3072\u307E\u308F\u308A", "\u7A7A\u8272\u30D9\u30EB"];
var opening = {
  [RAIL]: [
    ["\u4E8C\u5C64\u306E\u74B0\u72B6\u99C5", [26, 23, 71], [0, 6.5, -2], 43, "\u7FE1\u7FE0\u306E\u5217\u8ECA\u306F\u82B1\u5E02\u5834\u3078\u3001\u6731\u306E\u5217\u8ECA\u306F\u97F3\u697D\u5802\u3078\u3002\u8ECA\u4E21\u3092\u62BC\u3057\u3066\u4E57\u8ECA\u3002", [0, 0.45, 23.7]],
    ["\u7A7A\u306E\u5217\u8ECA", [16, 19, 32], [0, 13.5, -5], 45, "\u82B1\u306E\u5370\u306F\u82B1\u5E02\u5834\u884C\u304D\u3001\u97F3\u7B26\u306F\u97F3\u697D\u5802\u884C\u304D\u3002", [0, 7.45, 14.7]],
    ["\u4E0A\u968E\u30FB\u51FA\u767A\u30DB\u30FC\u30E0", [6.46, 9.1, 20.06], [1.5, 8.69, 13.34], 60, "\u4E0A\u306E\u30DB\u30FC\u30E0\u304B\u3089\u7A7A\u3092\u8D70\u308B\u7279\u5225\u4FBF\u3078\u3002", [0, 7.5, 14.85]],
    ["\u8857\u89D2\u306E\u697D\u968A", [-31, 3.4, 17], [-33, 1.8, 8], 54, "\u5217\u8ECA\u3092\u5F85\u3061\u306A\u304C\u3089\u3001\u697D\u5668\u3067\u547C\u3073\u304B\u3051\u308B\u3002", [-32, 0.62, 10]],
    ["\u96F2\u306E\u5F85\u5408\u5BA4", [40.38, 6.29, 3.35], [39, 4.8, -5], 54, "\u30AC\u30E9\u30B9\u306E\u3088\u3046\u306A\u8857\u3092\u773A\u3081\u308B\u7A93\u8FBA\u3002", [38, 3.04, -3]],
    ["\u4E57\u8ECA\u53E3", [0, 3.4, 38], [0, 4, 24], 51, "\u51FA\u767A\u306F\u4E0A\u968E\u3002\u4EF2\u9593\u3068\u306E\u5F85\u3061\u5408\u308F\u305B\u306F\u4E0B\u306E\u5E83\u5834\u3078\u3002", [0, 0.46, 25.8]],
    ["\u7DDA\u8DEF\u306E\u4E0B", [27, -14, 39], [0, 2, -6], 54, "\u6841\u306E\u5411\u3053\u3046\u306B\u6D6E\u304B\u3076\u99C5\u306E\u4E0B\u5074\u3002", [0, 0.46, 23.7]],
    ["\u5207\u7B26\u58F2\u308A\u5834", [12.4, 3.4, 29], [7.6, 1.8, 22.5], 52, "\u7A7A\u8272\u306E\u7A93\u53E3\u3067\u6B21\u306E\u884C\u304D\u5148\u3092\u9078\u3073\u307E\u3059\u3002", [8, 0.45, 23.6]],
    ["\u98DB\u884C\u8239\u306E\u5165\u6C5F", [-17, 12.4, -16], [-32, 10, -26], 48, "\u99C5\u306E\u5F8C\u308D\u306B\u3042\u308B\u98DB\u884C\u8239\u306E\u505C\u6CCA\u5730\u3002", [-29, 5.04, -25]],
    ["\u6642\u523B\u306E\u5854", [2, 14, 19], [0, 12, 5], 47, "\u5927\u304D\u306A\u6642\u8A08\u306E\u4E0B\u306B\u306F\u4E8C\u3064\u306E\u30DB\u30FC\u30E0\u3002", [0, 7.48, 14.8]],
    ["\u4E0B\u968E\u30FB\u5F85\u3061\u5408\u308F\u305B", [-4.46, 3.16, 29.19], [-0.23, 1.91, 23.19], 61, "\u540C\u3058\u4FBF\u3092\u9078\u3079\u3070\u3001\u767A\u8ECA\u306E\u5408\u56F3\u3067\u4E00\u7DD2\u306B\u51FA\u767A\u3002", [0, 0.46, 24.1]],
    ["\u7DDA\u8DEF\u3092\u898B\u4E0B\u308D\u3059", [-8, 79, 19], [0, 1, -3], 52, "\u8F2A\u306E\u5185\u5074\u3068\u5916\u5074\u3067\u9055\u3046\u5217\u8ECA\u304C\u8D70\u308A\u307E\u3059\u3002", [0, 7.48, 14.8]]
  ],
  [MARKET]: [
    ["\u4E09\u3064\u306E\u82B1\u9053", [18, 32, 71], [0, 6.86, -7], 44, "\u4E09\u3064\u306E\u9053\u306E\u5148\u3067\u82B1\u3092\u6458\u307F\u3001\u5165\u53E3\u306B\u82B1\u8F2A\u3092\u98FE\u308A\u307E\u3057\u3087\u3046\u3002", [0, 0.06, 10.5]],
    ["\u82B1\u306E\u5927\u6642\u8A08", [9, 19, 1], [0, 18, -38], 52, "\u9060\u304F\u304B\u3089\u898B\u3048\u308B\u82B1\u6642\u8A08\u3002\u771F\u4E0B\u306B\u306F\u7A2E\u306E\u304A\u5E97\u304C\u3042\u308A\u307E\u3059\u3002", [0, 5.1, -27.6]],
    ["\u73CA\u745A\u306E\u5C0F\u9053", [-19.3, 5.5, 5.8], [-22, 3.95, -6], 51, "\u73CA\u745A\u8272\u306E\u30C0\u30EA\u30A2\u304C\u54B2\u304F\u897F\u306E\u5EAD\u3002", [-22, 2.06, -3.7]],
    ["\u82B1\u306E\u5674\u6C34", [6.8, 4.4, 17.4], [0, 2.2, 7], 51, "\u4E09\u3064\u306E\u9053\u304C\u51FA\u4F1A\u3046\u5674\u6C34\u3002\u5EAD\u3092\u9078\u3093\u3067\u82B1\u3092\u6301\u3061\u5BC4\u308D\u3046\u3002", [0, 0.06, 10.75]],
    ["\u98A8\u898B\u306E\u30C6\u30E9\u30B9", [32, 5, 15], [34, 2.8, 7], 53, "\u5C11\u3057\u96E2\u308C\u305F\u82B1\u898B\u306E\u5E2D\u3002", [33, 1.04, 8.5]],
    ["\u82B1\u8F2A\u306E\u9580", [1.3, 3.6, 41.5], [0, 2.45, 26], 48, "\u307F\u3093\u306A\u306E\u82B1\u304C\u5165\u53E3\u306E\u8F2A\u306B\u5C4A\u304D\u307E\u3059\u3002", [-1.3, -0.92, 28.1]],
    ["\u82B1\u5CF6\u306E\u88CF\u5074", [32, -19, 43], [0, 2, -8], 55, "\u96F2\u306E\u4E0B\u304B\u3089\u898B\u4E0A\u3052\u308B\u4E09\u672C\u306E\u679D\u3002", [0, 0.05, 10.5]],
    ["\u91D1\u8272\u306E\u5C0F\u9053", [4.6, 6.8, -6.2], [0, 4.8, -18], 52, "\u3072\u307E\u308F\u308A\u306E\u5148\u306B\u82B1\u6642\u8A08\u304C\u898B\u3048\u308B\u5317\u306E\u5EAD\u3002", [0, 3.06, -15.2]],
    ["\u7A7A\u8272\u306E\u5C0F\u9053", [25.6, 4.7, 5.6], [22, 2.95, -6], 51, "\u6C34\u8272\u306E\u30D9\u30EB\u304C\u63FA\u308C\u308B\u6771\u306E\u5EAD\u3002", [22, 1.06, -3.45]],
    ["\u7A2E\u306E\u90F5\u4FBF\u5C40", [-32, 7.6, -6], [-34, 5.6, -17], 51, "\u7A7A\u306E\u65C5\u306B\u7A2E\u3092\u6DFB\u3048\u3066\u3002", [-34, 4.06, -15.8]],
    ["\u82B1\u9053\u306E\u5206\u304B\u308C\u76EE", [0, 6.6, 21.5], [0, 1.5, 3.6], 58, "\u5DE6\u306F\u73CA\u745A\u3001\u5965\u306F\u91D1\u8272\u3001\u53F3\u306F\u7A7A\u8272\u306E\u5EAD\u3002", [0, 0.06, 12]],
    ["\u5EAD\u5712\u3092\u898B\u4E0B\u308D\u3059", [1, 83, 9], [0, 2, -8], 54, "\u4E09\u3064\u306E\u5EAD\u3068\u3001\u305D\u306E\u5148\u306E\u5C0F\u3055\u306A\u82B1\u58C7\u3002", [0, 0.06, 10.5]]
  ],
  [HALL]: [
    ["\u97F3\u697D\u5802\u306E\u5168\u666F", [20, 29, 68], [0, 6, -2], 46, "\u5927\u304D\u306A\u7AEA\u7434\u306E\u524D\u3067\u30018\u62CD\u306E\u97F3\u3092\u91CD\u306D\u307E\u3057\u3087\u3046\u3002", [0, 1.63, 6.7]],
    ["\u5927\u304D\u306A\u7AEA\u7434", [13.2, 15.8, 18.5], [0, 15.21, -17], 52, "\u6BB5\u5E8A\u306E\u5965\u306B\u97FF\u304D\u6E21\u308B\u91D1\u306E\u7AEA\u7434\u3002", [0, 3.06, -7.2]],
    ["\u9375\u76E4\u306E\u6A4B", [-2.3, 6.87, 35.8], [0, 3.15, 25], 54, "\u516B\u3064\u306E\u9375\u76E4\u3092\u6E21\u3063\u3066\u97F3\u306E\u8F2A\u3078\u3002", [0, 2.56, 24]],
    ["\u5408\u594F\u5E83\u5834", [3.8, 5.45, 15.1], [0, 3.15, 3.1], 54, "5\u3064\u306E\u697D\u5668\u306F\u753B\u9762\u304B\u3089\u3082\u30011\u301C5\u306E\u30AD\u30FC\u3067\u3082\u6F14\u594F\u3067\u304D\u307E\u3059\u3002", [0, 1.6, 6.4]],
    ["\u9759\u304B\u306A\u685F\u6A4B", [34, 5.9, 15.2], [35, 4.1, 5], 49, "\u3053\u3053\u306B\u3044\u308B\u9593\u306F\u3001\u307E\u308F\u308A\u306E\u6F14\u594F\u304C\u805E\u3053\u3048\u307E\u305B\u3093\u3002", [35, 2.55, 6.25]],
    ["\u97F3\u306E\u5165\u53E3", [1.3, 5.25, 43], [0, 4.4, 30], 51, "\u5411\u3053\u3046\u306B\u898B\u3048\u308B\u306E\u306F\u5927\u304D\u306A\u7AEA\u7434\u3067\u3059\u3002", [0, 2.56, 32.3]],
    ["\u821E\u53F0\u306E\u4E0B", [30, -15, 34], [0, 1, 1], 52, "\u4E94\u7DDA\u8B5C\u304C\u5F27\u3092\u63CF\u304F\u97F3\u697D\u5802\u306E\u5E95\u3002", [0, 1.63, 6.7]],
    ["\u697D\u5668\u306E\u5DE5\u623F", [-35, 6, 14], [-34, 4.65, 4], 50, "\u697D\u5668\u3068\u697D\u8B5C\u3092\u7528\u610F\u3059\u308B\u5DE5\u623F\u3002", [-34, 3.04, 4.7]],
    ["\u897F\u306E\u89B3\u5BA2\u5E2D", [-21, 8.5, 16], [-5, 3.6, 1.1], 53, "\u6BB5\u5E8A\u306B\u5EA7\u3063\u3066\u30B9\u30C6\u30FC\u30B8\u3092\u773A\u3081\u308B\u3002", [-15, 3.1, 10.3]],
    ["\u6771\u306E\u89B3\u5BA2\u5E2D", [22, 8.4, 16], [6, 3.3, 0], 53, "\u4EF2\u9593\u304C\u9CF4\u3089\u3059\u697D\u5668\u306E\u8272\u3092\u63A2\u3057\u3066\u307F\u3066\u3002", [15, 3.1, 10.3]],
    ["\u6307\u63EE\u53F0", [0.1, 4.57, 1.6], [0, 3.95, 12], 59, "\u6307\u63EE\u8005\u306E\u5074\u304B\u3089\u5BA2\u5E2D\u3092\u898B\u6E21\u3057\u307E\u3059\u3002", [0, 1.6, 4.5]],
    ["\u97F3\u697D\u5802\u3092\u898B\u4E0B\u308D\u3059", [-9, 74, 18], [0, 1, 1], 54, "\u4E2D\u592E\u306E\u821E\u53F0\u3001\u6BB5\u3005\u306E\u5BA2\u5E2D\u3001\u96E2\u308C\u305F\u685F\u6A4B\u3002", [0, 1.63, 6.7]]
  ]
};
var ringPlans = [
  { r: 27, y: 5.08, cy: 0.42, cz: -5, phase: 0.34, rate: 1, paint: 169872 },
  { r: 18, y: 8.16, cy: 7.45, cz: -5, phase: -0.28, rate: -2, paint: 15622978 }
];

// ../footfall/studio/street-solids.mjs
function railIntervals(mode, side) {
  switch (mode) {
    case "spiral":
      return [[-5, 0.24]];
    case "quay":
      if (side < 0) return [[-5, -3.87], [-0.529, 5]];
      break;
    case "threshold":
      return [[-3.49, 1.38]];
    case "bend":
      return [[-4.371, 4.188]];
    case "market":
      return [[side > 0 ? 0.22 : -5, 3.44]];
    case "head":
      return [[-2.64, 5]];
    case "foot":
      return [[-5, 3.6]];
    case "rise":
      if (side < 0) return [[-5, 3.85]];
      break;
    case "branch":
      if (side < 0) return [];
      break;
    case "drop":
      if (side < 0) return [[-4.2, 5]];
      break;
    case "cut":
      return [[-4.73, side < 0 ? 3.56 : 3.156]];
  }
  return [[-5, 5]];
}
var hallPost = (index, side) => side * (Math.abs(index) === 2 && side < 0 ? 1.94 : 1.37);

// ../footfall/studio/craft.mjs
var { ink: ink7, nav: nav6, ice: ice6, pearl: pearl3, white: white7, gold: gold8, lemon: lemon5, red: red7, orange: orange5, teal: teal7, green: green5, blue: blue7, mint: mint5, pink: pink4, coral: coral4, plum: plum5 } = C5;
var tealInk = 25722;
var tide = 308656;
var brass4 = 15308081;
var snow = 16774611;
var rose3 = 15153519;
var cherry = 14303326;
var berry2 = 10233941;
var stem = 1082996;
var leaf2 = 8373828;
var fern = 2602375;
var jade = 218456;
var night2 = 3682931;
var magenta = 13712259;
var orangeRed = 15554093;
var flowerInk = [rose3, 16755221, 1543895];
var craftBook = [];
var asset2 = (id, name, chapter, draw) => craftBook.push({ id, name, category: chapter, make: () => {
  let p2 = group3();
  draw(p2);
  return p2;
} });
var oval = (p2, c, x, y, z, a3, b3, d, n = 10, tilt = 0) => {
  let v4 = ball(p2, c, x, y, z, a3, b3, d, n);
  v4.rotation.z = tilt;
  return v4;
};
var spoke = (p2, i, n, r2 = 0, h2 = 0, off = 0) => {
  let a3 = i * tau4 / n + off;
  return place(p2, group3(), sin4(a3) * r2, h2, cos4(a3) * r2, a3);
};
var bars = (p2, c, coords, r2, n = 7) => {
  for (let i = 1; i < coords.length; i++) rod2(p2, c, coords[i - 1], coords[i], r2, r2, n);
};
function star3(p2, c, x, y, z, r2, points2 = 5) {
  const v4 = [];
  for (let k = 0; k < points2 * 2; k++) {
    let t = k * pi7 / points2, s2 = r2 * (k % 2 ? 0.48 : 1);
    v4.push([s2 * sin4(t), s2 * cos4(t)]);
  }
  return place(p2, plate(group3(), c, v4, 0, r2 * 0.13), x, y, z);
}
function clock3(p2, x, y, z, s2 = 1) {
  const f = place(p2, group3(), x, y, z);
  f.scale.setScalar(s2);
  for (let [r2, c, z0] of [[1.12, ink7, 0], [1.03, gold8, 0.128], [0.93, snow, 0.21]]) cyl(f, c, 0, 0, z0, r2, r2, 0.13, 48, 0, 0, pi7 / 2);
  for (let k = 0; k < 24; k++) {
    let a3 = k * pi7 / 12;
    box3(f, k % 2 ? brass4 : tealInk, 0.81 * sin4(a3), 0.81 * cos4(a3), 0.306, k % 6 ? 0.048 : 0.115, k % 2 ? 0.085 : 0.177, 0.053, 0, -a3);
  }
  rod2(f, tealInk, [0, 0, 0.36], [0.57, 0.34, 0.36], 0.052);
  rod2(f, ink7, [0, 0, 0.388], [-0.31, 0.27, 0.388], 0.068);
  rod2(f, orangeRed, [-0.069, 0.13, 0.412], [0.29, -0.61, 0.412], 0.018);
  ball(f, red7, 0, 0, 0.436, 0.095);
  return f;
}
function post(p2, x, y, z, c, scale = 1) {
  let q3 = place(p2, group3(), x, y, z);
  q3.scale.setScalar(scale);
  cyl(q3, ink7, 0, 0.185, 0, 0.16, 0.22, 0.37, 12);
  cyl(q3, c, 0, 0.93, 0, 0.058, 0.071, 1.58, 12);
  cyl(q3, gold8, 0, 1.62, 0, 0.24, 0.095, 0.18, 12);
  ball(q3, snow, 0, 1.96, 0, 0.26, 0.345, 0.26, 12);
  cyl(q3, c, 0, 2.25, 0, 0.06, 0.29, 0.17, 10);
  ball(q3, gold8, 0, 2.38, 0, 0.067, 0.1, 0.067, 8);
}
function railVehicle(g, c, front2) {
  for (let [z, w] of [[-0.47, 0.178], [0.47, 0.178]]) for (let x of [-1.26, 1.26]) {
    cyl(g, ink7, x, -0.71, z, 0.214, 0.214, w, 12, 0, 0, pi7 / 2);
    cyl(g, brass4, x, -0.71, z * 1.19, 0.099, 0.099, 0.056, 12, 0, 0, pi7 / 2);
  }
  const rig = place(g, group3(), 0, 0, 0);
  if (front2 < 0) rig.rotation.y = pi7;
  box3(rig, tealInk, 0, -0.51, 0, 3.7, 0.34, 1.37);
  box3(rig, white7, 0, 0.04, 0, 3.72, 1.35, 1.47);
  const cabin = front2 ? 1.46 : 1.73;
  if (front2) {
    oval(rig, c, 1.58, -0.22, 0, 0.51, 0.48, 0.724, 16);
    oval(rig, ink7, 1.56, 0.22, 0, 0.49, 0.48, 0.718, 18);
    oval(rig, 4360096, 1.62, 0.27, 0, 0.461, 0.355, 0.66, 16);
    box3(rig, c, 1.73, 0.612, 0, 0.361, 0.168, 1.24);
    box3(rig, c, 2.03, 0.18, 0, 0.061, 0.7, 0.047);
    for (let z of [-0.4, 0.4]) oval(rig, lemon5, 1.978, -0.258, z, 0.075, 0.089, 0.104, 10);
  }
  for (let k of [-1, 1]) {
    let q3 = place(rig, group3(), 0, 0, 0, k > 0 ? 0 : pi7);
    box3(q3, c, 0, -0.378, 0.748, 3.72, 0.316, 0.07);
    box3(q3, gold8, 0, -0.48, 0.793, 3.68, 0.041, 0.018);
    for (let j = 0; j < 4; j++) {
      let x = (j - 1.5) * 0.866;
      box3(q3, ink7, x, 0.18, 0.748, 0.74, 0.723, 0.05);
      box3(q3, 6932441, x, 0.196, 0.784, 0.601, 0.575, 0.033);
      box3(q3, 2847381, x, 0.044, 0.802, 0.6, 0.219, 0.02);
      box3(q3, white7, x - 0.14, 0.318, 0.811, 0.062, 0.284, 0.02, 0, -0.41);
      if (!((j + (front2 || 0)) % 2)) {
        ball(q3, gold8, x + 0.097, 0.112, 0.82, 0.102, 0.11, 0.038, 8);
        box3(q3, tealInk, x + 0.097, -0.018, 0.82, 0.211, 0.089, 0.056);
      }
    }
    box3(q3, c, 0, 0.6, 0.746, 3.73, 0.092, 0.072);
    for (let j of [-1, 1]) {
      box3(q3, white7, j * 0.01, 0.14, 0.824, 0.045, 0.88, 0.035);
      box3(q3, gold8, j * 0.075, 0.094, 0.83, 0.022, 0.133, 0.011);
    }
  }
  box3(rig, c, 0, 0.752, 0, 3.78, 0.2, 1.55);
  box3(rig, white7, 0, 0.89, 0, 3.54, 0.13, 1.389);
  for (let x of [-1.1, 0.02, 1.1]) box3(rig, c, x, 1, 0, 0.72, 0.13, 0.81);
  if (!front2) bars(rig, nav6, [[-0.43, 0.97, 0], [0, 1.48, 0], [0.43, 1, 0]], 0.046);
  else {
    star3(rig, white7, -1.2, -0.35, 0.79, 0.15);
    star3(rig, white7, -1.2, -0.35, -0.83, 0.15);
    for (let k of [-1, 1]) {
      const tab = place(rig, group3(), 0.66, 1.35, k * 0.02, k === 1 ? 0 : pi7);
      cyl(tab, ink7, 0, 0, 0, 0.536, 0.536, 0.071, 22, 0, 0, pi7 / 2);
      cyl(tab, snow, 0, 0, 0.056, 0.47, 0.47, 0.068, 22, 0, 0, pi7 / 2);
      if (front2 > 0) floret2(tab, 0, 0, 0, 0.108, 0.342, 0, true);
      else {
        oval(tab, night2, -0.101, -0.196, 0.123, 0.154, 0.103, 0.061, 9, 0.33);
        rod2(tab, night2, [0.025, -0.17, 0.123], [0.025, 0.316, 0.123], 0.048);
        rod2(tab, magenta, [0.021, 0.285, 0.131], [0.241, 0.156, 0.13], 0.073);
      }
    }
  }
}
for (let i = 0; i < 2; i++) {
  const { r: r2, paint: c } = ringPlans[i];
  asset2("p_track" + i, i ? "\u6731\u306E\u5185\u56DE\u308A\u8ECC\u9053" : "\u7FE1\u7FE0\u306E\u5916\u56DE\u308A\u8ECC\u9053", "\u74B0\u72B6\u99C5", (g) => {
    const count = i ? 120 : 168;
    for (let [dr, h2, w, k] of [[0, -0.61, 0.328, ink7], [0, -0.45, 0.414, c], [0, -0.106, 0.12, ice6], [0.48, -0.09, 0.113, nav6], [-0.48, -0.09, 0.113, nav6], [0.85, -0.25, 0.082, gold8], [-0.85, -0.25, 0.082, gold8]]) rim(g, k, 0, h2, 0, r2 + dr, w, false, count);
    for (let j = 0; j < count; j++) {
      let q3 = spoke(g, j, count, r2, -0.22);
      box3(q3, j % 7 ? white7 : gold8, 0, 0, 0, 0.28, 0.18, 1.746);
      if (j % 4 === 0) box3(q3, c, 0, -0.313, 0.53, 0.342, 0.457, 0.184);
    }
    for (let j = 0; j < 12; j++) {
      let q3 = spoke(g, j, 12, r2, 0, pi7 / 12);
      let h2 = i ? 3.775 : 1.547;
      for (let k of [-1, 1]) {
        rod2(q3, k > 0 ? white7 : c, [0, -h2, -1], [k * 1.54, -0.69, 0], 0.19, 0.09);
        rod2(q3, gold8, [0, -h2, -1], [k * 0.86, -1.02, 0.08], 0.05, 0.05);
      }
      cyl(q3, nav6, 0, -h2, -1, 0.76, 0.32, 0.55, 10);
      ball(q3, c, 0, -h2 - 0.44, -1, 0.32, 0.56, 0.32, 10);
    }
  });
  for (let j = 0; j < 2; j++) asset2("p_car" + i + j, (i ? "\u3042\u304B\u306D" : "\u307F\u306A\u3082") + (j ? "\u30FB\u5BA2\u8ECA" : "\u30FB\u5148\u982D\u8ECA"), "\u74B0\u72B6\u99C5", (g) => railVehicle(g, c, j ? 0 : i ? -1 : 1));
}
asset2("p_hall", "\u65C5\u6642\u8A08\u306E\u5927\u5C4B\u6839", "\u74B0\u72B6\u99C5", (p2) => {
  for (let k = -2; k <= 2; k++) {
    let x = k * 3.4;
    if (k === 0) box3(p2, tealInk, 0, 3.715, 0, 7.124, 0.221, 0.284);
    else for (let s2 of [-1, 1]) {
      cyl(p2, ink7, x, 0.28, hallPost(k, s2), 0.263, 0.34, 0.56, 8);
      cyl(p2, tealInk, x, 2, hallPost(k, s2), 0.101, 0.152, 3.58, 12);
      for (let y of [0.63, 2.6, 3.29]) cyl(p2, gold8, x, y, hallPost(k, s2), 0.16, 0.16, 0.11, 8);
      for (let j of [-1, 1]) rod2(p2, tealInk, [x, 2.81, hallPost(k, s2)], [x + j * 1.47, 4, hallPost(k, s2)], 0.07);
    }
    curve2(p2, tide, [[x, 3.72, 2.44], [x, 4.29, 1.22], [x, 4.56, 0], [x, 4.29, -1.22], [x, 3.72, -2.44]], 0.105, 12);
  }
  for (let j = 0; j < 14; j++) {
    let x = j * 1.03 - 6.695;
    for (let k = -4; k <= 4; k++) {
      let q3 = k * 0.51;
      box3(p2, k === 0 ? gold8 : j % 2 ? 8902363 : white7, x, 4.6 - q3 * q3 * 0.16, q3, 1.03, 0.112, 0.57, 0, 0, Math.atan(q3 * 0.32));
    }
    for (let s2 of [-1, 1]) box3(p2, j % 2 ? teal7 : white7, x, 3.71, s2 * 2.34, 1.02, 0.27, 0.16);
  }
  for (let d of [-1, 1]) {
    box3(p2, tealInk, 0, 3.852, d * 2.32, 14.79, 0.19, 0.199);
    box3(p2, gold8, 0, 3.943, d * 2.33, 14.87, 0.075, 0.2);
    for (let i = -2; i <= 2; i++) {
      let x = 3.41 * i;
      for (let dx of [-1, 1]) rod2(p2, brass4, [x + dx * 0.828, 3.86, d * 2.07], [x + dx * 0.828, 3.15, d * 2.07], 0.042);
      box3(p2, nav6, x, 2.98, d * 2.07, 2.24, 0.58, 0.168);
      for (let u2 = -3; u2 <= 3; u2++) box3(p2, u2 === -3 ? gold8 : mint5, x + u2 * 0.253, 2.98, d * 2.165, u2 === -3 ? 0.188 : 0.146, u2 === -3 ? 0.345 : 0.17, 0.042);
    }
  }
  clock3(p2, 0, 4.28, 2.39, 1.15);
  for (let k of [-1, 1]) {
    let q3 = place(p2, group3(), k * 6.83, 3.87, 0);
    cyl(q3, tealInk, 0, 0.97, 0, 0.14, 0.217, 2.01, 10);
    ball(q3, gold8, 0, 2.07, 0, 0.196);
    plate(q3, coral4, [[0, 1.92], [k * 1.64, 1.54], [0, 1.03]], 0, 0.04);
  }
});
asset2("p_face", "\u7A7A\u8DEF\u306E\u53CC\u7FFC\u6642\u8A08", "\u74B0\u72B6\u99C5", (p2) => {
  clock3(p2, 0, 0, 0, 2.23);
  for (let i of [-1, 1]) for (let j = 0; j < 3; j++) {
    let m = place(p2, group3(), 2.18 * i, 1.1 - j * 0.74, 0);
    plate(m, [tealInk, tide, brass4][j], [[0, 0], [i * (4 - j * 0.86), 0.71], [i * (3.23 - j * 0.76), -0.15], [0, -0.54]], -0.15, 0.33, 0.036);
  }
});
asset2("p_signal", "\u771F\u936E\u306E\u4FE1\u53F7\u706F", "\u74B0\u72B6\u99C5", (p2) => {
  cyl(p2, nav6, 0, 0.3, 0, 0.27, 0.385, 0.6, 12);
  cyl(p2, tealInk, 0, 2, 0, 0.093, 0.132, 3.52, 12);
  for (let i of [0, 1, 2]) {
    let y = 2.54 + i * 0.56;
    box3(p2, ink7, 0, y, 0, 0.58, 0.59, 0.39);
    cyl(p2, gold8, 0, y, 0.224, 0.234, 0.234, 0.064, 16, 0, 0, pi7 / 2);
    ball(p2, [mint5, gold8, red7][i], 0, y, 0.262, 0.188, 0.188, 0.081, 12);
    box3(p2, nav6, 0, y + 0.251, 0.303, 0.541, 0.061, 0.299, 0, 0, 0.15);
  }
  ball(p2, gold8, 0, 4, 0, 0.14);
});
asset2("p_board", "\u767A\u7740\u30DB\u30FC\u30E0", "\u74B0\u72B6\u99C5", (g) => {
  for (let [h2, s2, c] of [[-0.45, 0.36, nav6], [-0.25, 0.19, teal7], [-0.105, 0.22, pearl3]]) box3(g, c, 0, h2, 0, 16.8, s2, 4.85);
  for (let j of [-1, 1]) {
    box3(g, gold8, 0, 0.014, j * 2.09, 16.33, 0.028, 0.13);
    for (let i = -18; i <= 18; i++) box3(g, i % 4 ? ice6 : tide, i * 0.442, 0.021, j * 1.838, 0.2, 0.038, 0.11);
  }
  for (let k of [-1, 1]) for (let j of [-1, 1]) post(g, k * 8, 0, j * 1.76, tide, 0.95);
});
asset2("p_lift", "\u767D\u3044\u3089\u305B\u3093\u968E\u6BB5", "\u74B0\u72B6\u99C5", (g) => {
  cyl(g, tealInk, 0, 3.51, 0, 0.5, 0.73, 7.02, 20);
  let rail = [];
  for (let i = 0; i < 36; i++) {
    let a3 = tau4 * i / 36, q3 = spoke(g, i, 36, 2.18, 0.194 * i);
    const lo = 0.472, hi = 3.833, cut = Math.tan(pi7 / 36);
    const tread = plate(q3, i % 3 ? pearl3 : tide, [[-lo * cut, lo - 2.18], [lo * cut, lo - 2.18], [hi * cut, hi - 2.18], [-hi * cut, hi - 2.18]], 0, 0.194);
    tread.rotation.x = pi7 / 2;
    tread.position.y = 0.095;
    box3(q3, gold8, 0, 0.1, 1.522, 0.54, 0.037, 0.087);
    cyl(q3, tealInk, 0, 0.54, 1.5, 0.036, 0.036, 0.94, 6);
    rail.push([3.68 * sin4(a3), 1.02 + i * 0.194, 3.68 * cos4(a3)]);
  }
  const cap2 = plate(g, pearl3, [[-0.11, 0.61], [0.11, 0.61], [0.39, 3.72], [-0.39, 3.72]], 0, 0.148);
  cap2.rotation.x = pi7 / 2;
  cap2.position.y = 6.959;
  curve2(g, brass4, rail, 0.064, 62);
});
function floret2(g, k, x, y, z, s2 = 1, a3 = 0, low = false) {
  const p2 = place(g, group3(), x, y, z, 0, a3);
  p2.scale.setScalar(s2);
  const count = [9, 12, 5][k], tint = [16746156, lemon5, 7267822][k], c = flowerInk[k];
  for (let i = 0; i < count; i++) {
    let t = i * tau4 / count, q3 = place(p2, group3(), 0, 0, 0, 0, -t);
    oval(q3, i % 2 ? c : tint, 0, 0.65, 0, [0.32, 0.197, 0.415][k], 0.552, 0.146, low ? 6 : 10);
    if (!low) {
      oval(q3, c, 0, 0.48, 0.09, 0.164, 0.312, 0.113, 8, 0.08);
      if (!k) oval(q3, tint, 0.148, 0.36, 0.171, 0.183, 0.33, 0.126, 8, 0.4);
    }
  }
  ball(p2, k === 1 ? 10045476 : gold8, 0, 0, 0.189, 0.361, 0.361, 0.191, low ? 7 : 12);
  if (!low) for (let j = 0; j < 8; j++) ball(p2, j % 2 ? snow : lemon5, 0.234 * sin4(j * pi7 / 4), 0.234 * cos4(j * pi7 / 4), 0.338, 0.059, 0.059, 0.047, 6);
  return p2;
}
function sprig(p2, k, x, y, z, h2, s2 = 0.45, a3 = 0, low = false) {
  let g = place(p2, group3(), x, y, z, a3);
  let dx = 0.23 * sin4(x * 7 + z);
  rod2(g, stem, [0, 0, 0], [dx, h2, 0], 0.042, 0.027, 6);
  for (let j of [-1, 1]) oval(g, j === 1 ? leaf2 : fern, dx * 0.38 + j * 0.179, h2 * (j > 0 ? 0.4 : 0.62), 0, 0.116, h2 * 0.268, 0.104, 7, -j * 0.65);
  let f = floret2(g, k, dx, h2, 0.035, s2, dx, low);
  f.rotation.x = -0.28;
}
for (let k = 0; k < 3; k++) {
  const c = flowerInk[k];
  asset2("p_bloom" + k, flowerNames[k], "\u82B1\u5E02\u5834", (g) => floret2(g, k, 0, 0, 0, 1, 0));
  asset2("p_bed" + k, flowerNames[k] + "\u306E\u9262", "\u82B1\u5E02\u5834", (p2) => {
    cyl(p2, ice6, 0, 0.33, 0, 0.816, 0.56, 0.66, 12);
    cyl(p2, white7, 0, 0.49, 0, 0.8, 0.707, 0.391, 12);
    rim(p2, c, 0, 0.58, 0, 0.778, 0.074, false, 18);
    rim(p2, gold8, 0, 0.25, 0, 0.669, 0.039, false, 16);
    cyl(p2, stem, 0, 0.694, 0, 0.75, 0.75, 0.05, 16);
    for (let i = 0; i < 7; i++) {
      let a3 = tau4 * i / 7;
      oval(p2, i % 2 ? leaf2 : fern, 0.55 * sin4(a3), 0.883, 0.5 * cos4(a3), 0.3, 0.51, 0.185, 7, -sin4(a3) * 0.76);
    }
    sprig(p2, k, 0, 0.73, -0.13, 1.76, 0.603);
    for (let i = 0; i < 4; i++) {
      let a3 = tau4 * i / 4 + 0.43;
      sprig(p2, k, 0.5 * sin4(a3), 0.699, 0.48 * cos4(a3), 1.09 + sin4(a3) * 0.22, 0.32, 0.362 * sin4(a3), true);
    }
  });
  asset2("p_stall" + k, flowerNames[k] + "\u306E\u82B1\u5E97", "\u82B1\u5E02\u5834", (p2) => {
    const dark = [berry2, 11162643, tealInk][k], soft3 = [16756670, 16771450, 9301235][k];
    box3(p2, dark, 0, 0.161, 0, 6.53, 0.32, 3.5);
    box3(p2, snow, 0, 1.746, -1.45, 6.2, 3.2, 0.256);
    for (let i of [-1, 1]) for (let j of [-1, 1]) {
      let x = i * 2.87, z = j * 1.22;
      cyl(p2, white7, x, 2, z, 0.122, 0.184, 4, 12);
      for (let y of [0.41, 3.15, 3.69]) cyl(p2, gold8, x, y, z, 0.181, 0.19, 0.136, 10);
    }
    for (let j = 0; j < 11; j++) {
      let x = (j - 5) * 0.62, col = j % 2 ? white7 : c;
      box3(p2, col, x, 4.027, 0, 0.62, 0.18, 4.392, 0, 0, 0.29);
      oval(p2, col, x, 3.416, 2.123, 0.313, 0.385, 0.115, 9);
      box3(p2, col, x, 3.475, 2.087, 0.62, 0.276, 0.21);
    }
    box3(p2, dark, 0, 3.912, 0.17, 6.97, 0.18, 0.179);
    box3(p2, white7, 0, 1.046, 0.92, 5.89, 0.199, 1.405);
    box3(p2, c, 0, 0.66, 0.896, 5.7, 0.611, 1.15);
    box3(p2, gold8, 0, 0.895, 1.539, 5.73, 0.076, 0.042);
    for (let j = 0; j < 9; j++) {
      let x = (j - 4) * 0.58;
      cyl(p2, j % 2 ? soft3 : white7, x, 1.427, 1.12, 0.247, 0.173, 0.54, 10);
      sprig(p2, k, x, 1.69, 1.12, 0.41 + j % 3 * 0.148, 0.266, 0.26 * sin4(j), true);
      for (let h2 of [1.1, 2.12]) {
        cyl(p2, j % 3 ? soft3 : c, x, h2, -0.957, 0.178, 0.129, 0.384, 8);
        oval(p2, j % 2 ? leaf2 : stem, x, h2 + 0.268, -0.964, 0.168, 0.327, 0.19, 7, 0.3);
      }
    }
    for (let y of [0.882, 1.91]) box3(p2, dark, 0, y, -0.855, 5.61, 0.086, 0.721);
    floret2(p2, k, 0, 4.33, 0.93, 1.041);
    for (let j of [-1, 1]) oval(p2, leaf2, j, 4.046, 0.962, 0.237, 0.76, 0.139, 8, -j * 1.12);
  });
}
asset2("p_arch", "\u82B1\u306E\u30EA\u30FC\u30B9\u9580", "\u82B1\u5E02\u5834", (g) => {
  for (let [r2, w, c] of [[3.86, 0.235, jade], [3.55, 0.096, brass4], [4.14, 0.136, fern]]) rim(g, c, 0, 4.29, 0, r2, w, true, 54, pi7 + 0.739, -0.3695);
  for (let i = 0; i < 36; i++) {
    let a3 = tau4 * i / 36;
    if (cos4(a3) < -0.36) continue;
    let q3 = place(g, group3(), 3.95 * sin4(a3), 4.29 + 3.95 * cos4(a3), 0.112, 0, -a3);
    oval(q3, i % 2 ? leaf2 : fern, 0, 0.42, 0.04, 0.211, 0.56, 0.15, 8, 0.9);
    oval(q3, i % 2 ? stem : mint5, 0, -0.338, 0.084, 0.195, 0.482, 0.13, 8, -0.97);
    ball(q3, white7, 0.27, 0, 0.241, 0.11, 0.126, 0.12, 8);
  }
  for (let k of [-1, 1]) {
    cyl(g, white7, 3.87 * k, 1.986, 0, 0.169, 0.277, 3.97, 12);
    for (let y of [0.32, 0.61, 2.99]) cyl(g, brass4, k * 3.87, y, 0, 0.278, 0.278, 0.146, 12);
    box3(g, tealInk, k * 3.87, 0.19, 0, 1.17, 0.38, 1.53);
  }
  for (let i of [-1, 1]) {
    let q3 = place(g, group3(), 0, 8.146, 0.224);
    oval(q3, rose3, i * 0.558, 0.062, 0, 0.663, 0.38, 0.169, 14, 0.245 * i);
    plate(q3, cherry, [[0, 0], [i * 0.47, -0.08], [i * 1.46, -1.54], [i * 0.95, -1.36], [i * 0.61, -1.682]], -0.041, 0.132);
  }
  ball(g, brass4, 0, 8.123, 0.551, 0.296);
});
asset2("p_fountain", "\u82B1\u3057\u305A\u304F\u306E\u6CC9", "\u82B1\u5E02\u5834", (g) => {
  for (let [y, r2, c] of [[0.152, 3.45, jade], [0.33, 3.39, white7], [0.56, 3.16, ice6], [0.718, 2.868, 5298409]]) {
    cyl(g, c, 0, y, 0, r2, r2 + 0.08, 0.244, 48);
  }
  rim(g, white7, 0, 0.82, 0, 3.1, 0.187);
  rim(g, gold8, 0, 0.621, 0, 3.245, 0.045);
  for (let i = 0; i < 12; i++) {
    let q3 = spoke(g, i, 12);
    curve2(q3, 8120314, [[0, 2.41, 0.3], [0, 3.11, 1], [0, 2.61, 1.82], [0, 0.881, 2.52]], 0.063, 10);
    oval(q3, 13235967, 0, 0.844, 2.52, 0.23, 0.067, 0.172, 8);
    oval(q3, i % 2 ? fern : leaf2, 0, 1.041, 1.094, 0.42, 0.29, 0.663, 8);
  }
  cyl(g, jade, 0, 1.592, 0, 0.38, 0.697, 1.636, 12);
  for (let i = 0; i < 6; i++) {
    let q3 = spoke(g, i, 6, 0, 2.527);
    floret2(q3, i % 3, 0, 0.12, 0.628, 0.56);
  }
  ball(g, gold8, 0, 3.31, 0, 0.34);
});
asset2("p_bee", "\u98A8\u914D\u308A\u306E\u307F\u3064\u3070\u3061", "\u82B1\u5E02\u5834", (g) => {
  oval(g, gold8, 0, 0, 0, 0.65, 0.53, 0.843, 14);
  for (let z of [-0.354, 0.127]) rim(g, ink7, 0, 0, z, z < 0 ? 0.516 : 0.57, 0.088, true, 18);
  for (let s2 of [-1, 1]) {
    oval(g, 12186620, s2 * 0.588, 0.506, -0.212, 0.328, 0.749, 0.147, 13, -s2 * 0.756);
    ball(g, ink7, s2 * 0.198, 0.036, 0.794, 0.083);
    ball(g, white7, s2 * 0.198 - 0.018, 0.071, 0.856, 0.027, 0.027, 0.027, 8);
    rod2(g, nav6, [s2 * 0.09, 0.304, 0.542], [s2 * 0.281, 0.701, 0.4], 0.035);
    ball(g, ink7, s2 * 0.28, 0.71, 0.4, 0.069);
  }
});
var musicPaint = [15881797, orange5, teal7, blue7, plum5];
asset2("p_bowl", "\u534A\u6708\u306E\u6BB5\u5E8A", "\u97F3\u697D\u5802", (g) => {
  for (let j = 0; j < 4; j++) {
    let r2 = 13.06 + j * 2.91, h2 = 1.73 + j * 0.758;
    for (let [a3, b3] of [[-2.49, -1.69], [-1.451, -0.119], [0.119, 1.451], [1.69, 2.49]]) {
      const trim2 = (radius, y, w, thick, c) => arc2(g, c, y, radius, w, pi7 / 2 - b3, pi7 / 2 - a3, thick, 120);
      trim2(r2, h2 - 1.216, 2.964, 2.42, j % 2 ? nav6 : night2);
      trim2(r2, h2 - 0.14, 2.979, 0.28, white7);
      trim2(r2 - 1.46, h2 - 0.348, 0.132, 0.214, j % 2 ? gold8 : orangeRed);
      trim2(r2 - 1.44, h2 - 0.073, 0.136, 0.13, snow);
      trim2(r2 + 0.876, h2 + 0.22, 0.981, 0.39, j % 2 ? magenta : 7487378);
      trim2(r2 + 0.876, h2 + 0.45, 0.998, 0.081, j % 2 ? coral4 : 11897316);
      for (let i = 0; i < 7; i++) {
        let t = a3 + (b3 - a3) * (i + 0.5) / 7;
        cyl(g, i % 2 ? gold8 : teal7, (r2 - 1.047) * sin4(t), h2 + 0.023, (r2 - 1.047) * cos4(t), 0.09, 0.09, 0.045, 8);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    let yaw = [0, pi7 / 2, -pi7 / 2][i], q3 = place(g, group3(), 0, 0, 0, yaw);
    for (let j = -1; j < 18; j++) {
      let h2 = 1.572 + j * 0.16;
      box3(q3, j % 3 ? white7 : ice6, 0, h2 - 0.112, 11.47 + j * 0.667, 2.71 + 0.122 * j, 0.215, j === 17 ? 0.823 : 0.682);
      box3(q3, j % 3 ? gold8 : coral4, 0, h2 - 0.05, 11.143 + j * 0.667, 2.73 + 0.122 * j, 0.075, 0.044);
    }
  }
  for (let i = -25; i <= 25; i++) {
    if (i % 16 === 0) continue;
    let q3 = spoke(g, i, 64, 23.24, 0);
    cyl(q3, ink7, 0, 0.72, 0, 0.17, 0.27, 6.58, 8);
    cyl(q3, gold8, 0, 4.38, 0, 0.238, 0.161, 0.786, 10);
    ball(q3, musicPaint[(i + 25) % 5], 0, 4.89, 0, 0.29, 0.43, 0.29, 9);
  }
  for (let [r2, y, w, c] of [[23.25, 0.3, 0.184, night2], [23.25, 1.18, 0.166, gold8], [23.25, 1.97, 0.144, coral4], [23.25, 2.85, 0.135, gold8], [23.25, 3.68, 0.21, white7]]) {
    let m = rim(g, c, 0, y, 0, r2, w, false, 128, 4.97);
    m.rotation.z = pi7 / 2 - 2.485;
  }
});
asset2("p_pavilion", "\u5915\u7A7A\u306E\u53CD\u97FF\u677F", "\u97F3\u697D\u5802", (p2) => {
  for (const s2 of [-1, 1]) {
    const base = (i) => [s2 * (9.4 + 1.65 * i), -0.417, 11 * (i / 7) ** 2];
    const spine = [[s2 * 8.79, -1.816, 0], [s2 * 13.25, -1.765, 1.962], [s2 * 17.52, -1.765, 9.13], [s2 * 20.95, -0.94, 11]];
    const brace = (i) => {
      const j = i < 4 ? 0 : i < 7 ? 1 : 2, t = i < 4 ? i / 3 : i < 7 ? (i - 3) / 3 : 0.61;
      return spine[j].map((x, k) => x + (spine[j + 1][k] - x) * t);
    };
    for (let i = 0; i <= 7; i++) {
      const [x, y, z] = base(i);
      cyl(p2, night2, x, y, z, 1.082, 0.854, 1.022, 14);
      cyl(p2, brass4, x, y - 0.126, z, 1.096, 1.083, 0.137, 14);
      if (i) {
        rod2(p2, night2, base(i - 1), base(i), 0.865, 0.901, 12);
        rod2(p2, brass4, [x, y - 0.34, z], brace(i), 0.16, 0.227, 8);
      }
    }
    for (let j = 0; j < 3; j++) rod2(p2, nav6, spine[j], spine[j + 1], [0.407, 0.33, 0.32][j], [0.33, 0.321, 0.26][j], 9);
    const reach = 5.61 * Math.tan(0.15 + 0.26 * 2 / 7), pipe = [s2 * (12.7 + reach * cos4(0.81 * 2 / 7)), 5.61, 11 * (2 / 7) ** 2 + reach * sin4(0.81 * 2 / 7)];
    for (let j = 0; j < 3; j++) {
      const u2 = 17.74 + 1.5 * j;
      rod2(p2, brass4, [u2 * s2, 5.01, -1.8], pipe, 0.211, 0.283, 10);
    }
  }
  for (let s2 of [-1, 1]) for (let i = 0; i < 8; i++) {
    let t = i / 7, h2 = 19 - 13 * t + 2 * sin4(t * 3 * pi7), x = 9.4 + i * 1.65;
    let q3 = place(p2, group3(), x * s2, 0, t * t * 11, 0.81 * t * -s2, -s2 * (0.15 + 0.26 * t));
    let c = [night2, magenta, orangeRed, brass4, 10436756, 13520232, 16680524, 14701905][i];
    cyl(q3, ink7, 0, h2 / 2, 0, 0.768, 0.821, h2, 14);
    cyl(q3, c, 0, h2 / 2, 0.074, 0.79, 0.793, h2, 14);
    for (let j of [0.24, 0.47, 0.84]) cyl(q3, gold8, 0, h2 * j, 0.06, 0.841, 0.842, 0.16, 14);
    cyl(q3, snow, 0, h2, 0, 1.057, 0.78, 0.68, 14);
    cyl(q3, c, 0, h2 + 0.43, 0, 1.011, 1.011, 0.18, 14);
    cyl(q3, night2, 0, h2 + 0.539, 0, 0.811, 0.811, 0.05, 14);
    box3(q3, white7, 0, h2 * 0.51, 0.86, 0.345, h2 * 0.518, 0.075);
    star3(q3, gold8, 0, h2 * 0.898, 0.856, 0.43);
  }
  for (let j = 0; j < 3; j++) {
    let m = rim(p2, j === 1 ? orangeRed : gold8, 0, 5, -1.8, 17.74 + j * 1.5, j === 1 ? 0.31 : 0.162, true, 92, pi7);
    m.rotation.z = 0;
  }
  for (let k = 0; k < 17; k++) {
    let a3 = (k + 1) * pi7 / 18;
    let q3 = place(p2, group3(), 19.3 * cos4(a3), 5 + 19.3 * sin4(a3), -1.765);
    ball(q3, k % 2 ? white7 : gold8, 0, 0, 0, 0.462, 0.462, 0.462, 9);
    star3(q3, orangeRed, 0, 0, 0.41, 0.273);
  }
});
asset2("p_keys", "\u97F3\u968E\u306E\u6B69\u9053\u6A4B", "\u97F3\u697D\u5802", (p2) => {
  for (let i = 0; i < 12; i++) {
    let y = 4.31 - i * 0.151, z = i * 0.722;
    box3(p2, night2, 0, y - 0.245, z, 5.09, 0.45, 0.739);
    box3(p2, i % 3 ? white7 : snow, 0, y, z, 4.87, 0.112, 0.744);
    if (![1, 5, 8].includes(i)) box3(p2, ink7, -1.02, y + 0.116, z + 0.308, 2.89, 0.205, 0.27);
    for (let j of [-1, 1]) {
      box3(p2, musicPaint[(i + 2) % 5], j * 2.546, y - 0.15, z, 0.23, 0.43, 0.738);
      cyl(p2, brass4, j * 2.51, y + 0.474, z, 0.046, 0.046, 0.956, 8);
    }
  }
  for (let j of [-1, 1]) rod2(p2, night2, [j * 2.515, 5.32, -0.3], [j * 2.515, 3.533, 8.36], 0.088);
});
asset2("p_quaver", "\u5B99\u306B\u6D6E\u304F\u9023\u7B26", "\u97F3\u697D\u5802", (g) => {
  for (let j of [-1, 1]) {
    oval(g, night2, j * 0.553, j * 0.129, 0, 0.393, 0.244, 0.19, 12, 0.355);
    rod2(g, gold8, [j * 0.553 + 0.315, j * 0.129, 0], [j * 0.553 + 0.315, j * 0.141 + 1.77, 0], 0.066);
  }
  box3(g, magenta, 0.313, 1.66, 0, 1.281, 0.352, 0.186, 0, 0.238);
});
for (let k = 0; k < 5; k++) {
  const c = musicPaint[k];
  asset2("p_disc" + k, ["\u6728\u7434", "\u5C0F\u592A\u9F13", "\u30D4\u30A2\u30CE", "\u30CF\u30FC\u30D7", "\u98A8\u9234"][k] + "\u306E\u97F3\u76E4", "\u97F3\u697D\u5802", (p2) => {
    cyl(p2, night2, 0, 0.079, 0, 1.487, 1.522, 0.16, 48);
    cyl(p2, c, 0, 0.2, 0, 1.49, 1.49, 0.144, 48);
    cyl(p2, snow, 0, 0.297, 0, 1.459, 1.491, 0.067, 48);
    rim(p2, gold8, 0, 0.332, 0, 1.442, 0.029, false, 48);
    for (let i = 0; i < 18; i++) {
      let q3 = spoke(p2, i, 18, 1.353, 0.331);
      box3(q3, c, 0, 0, 0, 0.052, 5e-3, i % 3 ? 0.073 : 0.102);
    }
  });
}
asset2("p_foot", "\u661F\u306E\u9053\u3057\u308B\u3079", "\u4E09\u3064\u306E\u8857", (p2) => {
  post(p2, 0, 0, 0, tealInk, 1.13);
  star3(p2, brass4, 0, 1.333, 0.121, 0.298);
});

// ../footfall/studio/townships.mjs
import * as T10 from "three";

// ../footfall/studio/air.mjs
import * as T9 from "three";
var { ink: ink8, nav: nav7, white: white8, pearl: pearl4, ice: ice7, lilac: lilac4, red: red8, coral: coral5, orange: orange6, gold: gold9, lemon: lemon6, blue: blue8, teal: teal8, mint: mint6, green: green6, pink: pink5, plum: plum6 } = C5;
var air = [];
var def2 = (id, name, fn, category = "\u7A7A\u3068\u822A\u8DEF") => air.push({ id, name, category, make: () => {
  let p2 = group3();
  fn(p2);
  return p2;
} });
def2("liner", "\u871C\u67D1\u8272\u306E\u98DB\u884C\u8239", (p2) => {
  let r2 = place(p2, group3(), 0, 0, 0, 0, pi7 / 2);
  for (let j of [-1, 1]) {
    for (let k = -4; k <= 4; k++) box3(p2, white8, k * 0.314, -2.92, j * 0.57, 0.036, 0.214, 0.031);
    rod2(p2, white8, [-1.35, -2.826, j * 0.57], [1.35, -2.826, j * 0.57], 0.023);
    for (let x of [-2.67, 0, 2.67]) rod2(p2, nav7, [x, -1.17, j * 0.87], [x * 0.36, -2.12, j * 0.45], 0.031);
    box3(p2, red8, 1.18, -2.476, j * 0.576, 0.368, 0.699, 0.071);
    ball(p2, lemon6, 1.218, -2.362, j * 0.628, 0.101, 0.101, 0.042, 10);
  }
  for (let i = 0; i < 6; i++) {
    let q3 = place(p2, group3(), 4.791, 0, 0, 0, 0, i * pi7 / 3);
    ball(q3, nav7, 0, 0.48, 0, 0.075, 0.55, 0.146, 11);
  }
  ball(p2, white8, 4.86, 0, 0, 0.191);
  ball(r2, white8, 0, 0, 0, 1.82, 4.6, 1.82, 36);
  for (let i = 0; i < 16; i++) {
    let g = new T9.SphereGeometry(1, 7, 28, i * pi7 / 8, pi7 / 8 - 4e-3), m = new T9.Mesh(g, new T9.MeshStandardMaterial({ color: i % 2 ? orange6 : lemon6 }));
    m.scale.set(1.833, 4.63, 1.833);
    r2.add(m);
  }
  for (let y of [-3.85, -2.67, 2.7, 3.85]) rim(r2, white8, 0, y, 0, 1.84 * Math.sqrt(1 - (y / 4.61) ** 2), 0.072, false, 40);
  rim(r2, red8, 0, 0, 0, 1.839, 0.166, false, 48);
  ball(p2, red8, -4.55, 0, 0, 0.35, 0.5, 0.5);
  for (let k = 0; k < 4; k++) plate(place(p2, group3(), 0, 0, 0, 0, 0, k * pi7 / 2), [teal8, red8, ink8, red8][k], [[2.53, 0.81], [4.1, 2.37], [5.2, 2.35], [4.67, 0.26]], -0.075, 0.15, 0.055);
  for (let x of [-1.35, 1.26]) for (let z of [-0.39, 0.39]) rod2(p2, ink8, [x, -1.4, z * 2], [x * 0.8, -2.46, z], 0.035);
  box3(p2, nav7, 0, -2.49, 0, 2.83, 0.75, 1);
  ball(p2, red8, 0, -2.89, 0, 1.41, 0.29, 0.54);
  box3(p2, white8, 0, -2.12, 0, 3, 0.12, 1.2);
  for (let x = -1; x <= 1; x += 0.5) for (let z of [-0.52, 0.52]) box3(p2, mint6, x, -2.48, z, 0.34, 0.41, 0.064);
});
def2("tram", "\u6D77\u9CE5\u306E\u4E8C\u4E21\u4FBF", (p2) => {
  for (let i of [-1, 1]) {
    let g = place(p2, group3(), i * 1.55, 0, 0);
    box3(g, white8, 0, 0, 0, 2.95, 1.4, 1.6);
    box3(g, red8, 0, -0.39, 0, 2.96, 0.3, 1.66);
    box3(g, nav7, 0, -0.76, 0, 2.55, 0.19, 1.3);
    for (let d of [-1, 1]) {
      for (let k of [-1, 1]) {
        box3(g, nav7, k * 0.48, 0.034, d * 0.838, 0.047, 1.217, 0.034);
        cyl(g, ink8, k * 0.91, -0.78, d * 0.58, 0.226, 0.226, 0.26, 16, 0, 0, pi7 / 2);
        cyl(g, ice7, k * 0.91, -0.78, d * 0.727, 0.118, 0.118, 0.056, 16, 0, 0, pi7 / 2);
      }
      box3(g, gold9, 0, -0.41, d * 0.866, 0.38, 0.145, 0.035);
      for (let k = -1; k <= 1; k++) box3(g, white8, k * 0.95, 0.41, d * 0.871, 0.679, 0.032, 0.042);
    }
    box3(g, teal8, 0, 0.67, 0, 2.99, 0.17, 1.68);
    for (let j of [-1, 0, 1]) for (let d of [-1, 1]) box3(g, ink8, j * 0.95, 0.17, d * 0.83, 0.78, 0.61, 0.069);
    box3(g, nav7, i * 1.5, 0.16, 0, 0.11, 0.61, 1.48);
    for (let j of [-1, 1]) ball(g, lemon6, i * 1.51, -0.32, j * 0.48, 0.058, 0.119, 0.119, 9);
    rod2(g, ink8, [-0.55, 0.7, 0], [0, 1.4, 0], 0.052);
    rod2(g, ink8, [0.55, 0.7, 0], [0, 1.4, 0], 0.052);
    box3(g, nav7, 0, 1.4, 0, 0.89, 0.12, 0.4);
  }
});
def2("glider", "\u71D5\u306E\u7D19\u98DB\u884C\u6A5F", (p2) => {
  for (let i of [-1, 1]) {
    let g = place(p2, group3(), 0, 0, 0, 0, 0, -i * 0.24);
    plate(g, i > 0 ? teal8 : blue8, [[-1.54, 0], [0.7, 1.24], [0.38, 0.36], [1.38, 0]], 0, 0.038).rotation.x = i * pi7 / 2;
    let inlay = plate(g, white8, [[-1.24, 0.109], [0.535, 0.972], [0.26, 0.529]], 0, 0.012);
    inlay.rotation.x = i * pi7 / 2;
    inlay.position.y = i > 0 ? 0.019 : 0.047;
  }
  for (let j of [-1, 1]) {
    rod2(p2, ink8, [-1.52, 0, 0], [0.699, 0.295, j * 1.204], 0.028, 0.017, 6);
    rod2(p2, gold9, [-1.43, 0, 0], [0.377, 0.086, j * 0.356], 0.026, 0.011, 6);
  }
  plate(p2, coral5, [[-1.48, 0], [0.94, -0.34], [1.3, 0]], 0, 0.056);
  rod2(p2, nav7, [-1.54, 0.012, 0], [1.358, 0.012, 0], 0.023, 0.036);
});
def2("aerostat", "\u8679\u7E1E\u306E\u6C17\u7403", (p2) => {
  for (let i = 0; i < 12; i++) {
    let m = new T9.Mesh(new T9.SphereGeometry(1, 4, 16, i * tau4 / 12, tau4 / 12), new T9.MeshStandardMaterial({ color: i % 2 ? white8 : hues[i / 2 % 8] }));
    m.scale.set(1.06, 1.26, 1.06);
    p2.add(m);
  }
  for (let k = 0; k < 12; k++) {
    let a3 = tau4 * k / 12, points2 = [];
    for (let i = 1; i < 14; i++) {
      let b3 = pi7 * i / 14;
      points2.push([-1.06 * sin4(b3) * cos4(a3), 1.26 * cos4(b3), 1.06 * sin4(b3) * sin4(a3)]);
    }
    curve2(p2, white8, points2, 0.017, 12);
  }
  for (let y of [-2.213, -2.086, -1.97]) rim(p2, orange6, 0, y, 0, 0.298 + 0.22 * (y + 2.13), 0.029, false, 8);
  rim(p2, red8, 0, -0.41, 0, 1.014, 0.037, false, 32);
  cyl(p2, orange6, 0, -1.21, 0, 0.4, 0.32, 0.24, 16);
  cyl(p2, gold9, 0, -2.04, 0, 0.37, 0.26, 0.51, 8);
  rim(p2, ink8, 0, -1.81, 0, 0.36, 0.046, false, 12);
  for (let x of [-0.24, 0.24]) for (let z of [-0.24, 0.24]) rod2(p2, nav7, [x, -1.26, z], [x, -1.9, z], 0.019);
});
function pierGeometry(p2, mode = "closed") {
  box3(p2, white8, 0, -0.19, 0, 3.4, 0.38, 10);
  box3(p2, ice7, 0, -0.44, 0, 2.8, 0.2, 10);
  for (let j of [-1, 1]) {
    box3(p2, teal8, j * 1.46, 6e-3, 0, 0.12, 0.026, 10);
    const ranges = railIntervals(mode, j);
    for (const [lo, hi] of ranges) {
      const middle2 = (lo + hi) * 0.5, n = Math.ceil((hi - lo) / 2);
      box3(p2, nav7, j * 1.7, 0.79, middle2, 0.047, 0.047, hi - lo);
      box3(p2, gold9, j * 1.7, 0.99, middle2, 0.082, 0.082, hi - lo);
      for (let k = 0; k <= n; k++) box3(p2, white8, j * 1.67, 0.46, lo + (hi - lo) * k / n, 0.105, 1.09, 0.11);
    }
  }
  const marked = (t) => mode === "threshold" ? false : mode === "quay" ? t < -3.92 || t > -0.32 : mode === "cut" ? t < 3.31 : true;
  for (let k = -9; k <= 9; k++) if (marked(k * 0.5)) box3(p2, ice7, 0, 5e-3, k * 0.5, 3.393, 0.012, 0.025);
  for (let k = -4; k <= 4; k += 2) if (marked(k)) for (let j of [-1, 1]) box3(p2, orange6, 0.23 * j, 9e-3, k, 0.66, 0.028, 0.13, j * 0.53);
  return p2;
}
def2("slip", "\u4E94\u7DDA\u8B5C\u306E\u685F\u6A4B", (p2) => pierGeometry(p2));
def2("gate", "\u661F\u56F3\u306E\u8EE2\u9001\u9580", (p2) => {
  for (let [r2, w, c] of [[2.61, 0.15, ink8], [2.45, 0.16, white8], [2.21, 0.087, teal8], [2.02, 0.037, blue8]]) rim(p2, c, 0, 2.2, 0, r2, w, true, 56, pi7 + 1.45, -0.725);
  for (let i = 0; i < 60; i++) {
    let a3 = tau4 * i / 60;
    if (cos4(a3) < -0.643) continue;
    let m = place(p2, group3(), 2.44 * sin4(a3), 2.2 + 2.44 * cos4(a3), 0.18, 0, -a3);
    box3(m, i % 5 ? blue8 : red8, 0, 0, 0, i % 5 ? 0.043 : 0.147, i % 5 ? 0.12 : 0.32, 0.085);
    if (!(i % 10)) ball(m, hues[i / 10], 0, 0.33, 0, 0.179);
  }
  for (let x of [-2.082, 2.082]) {
    cyl(p2, white8, x, 0.466, 0, 0.369, 0.58, 0.94);
    cyl(p2, red8, x, 0.45, 0, 0.48, 0.48, 0.09);
    box3(p2, ink8, x, 0.872, 0, 0.637, 0.136, 0.464);
  }
  for (let j of [-1, 1]) {
    for (let k = 0; k < 4; k++) box3(p2, k % 2 ? teal8 : ice7, j * 2.082, 0.014, 0.49 + k * 0.147, 0.235, 0.033, 0.072);
    let a3 = place(p2, group3(), j * 2.578, 2.18, 0);
    cyl(a3, nav7, 0, 0, 0, 0.26, 0.26, 0.68, 16, 0, 0, pi7 / 2);
    cyl(a3, lemon6, 0, 0, 0.36, 0.197, 0.197, 0.065, 16, 0, 0, pi7 / 2);
  }
  for (let i = 0; i < 14; i++) arc2(p2, blue8, 0.042, 1.367, 0.084, i * tau4 / 14, i * tau4 / 14 + 0.24, 0.012);
  cyl(p2, ice7, 0, 0.018, 0, 2.07, 2.23, 0.043, 48);
  rim(p2, teal8, 0, 0.041, 0, 1.73, 0.019);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("clock", "\u6642\u5831\u3068\u901A\u4FE1\u306E\u6A39", (p2) => {
  cyl(p2, nav7, 0, 1.71, 0, 0.097, 0.2, 3.42);
  cyl(p2, ice7, 0, 0.17, 0, 0.36, 0.71, 0.34);
  for (let i = 0; i < 12; i++) {
    let a3 = tau4 * i / 12, x = 1.84 * sin4(a3), y = 3.3 + 1.84 * cos4(a3), g = place(p2, group3(), x, y, 0);
    rod2(p2, nav7, [0, 3.3, 0], [x, y, 0], 0.034);
    cyl(g, hues[i % 8], 0, 0, 0.02, 0.336, 0.336, 0.16, 24, 0, 0, pi7 / 2);
    ball(g, white8, 0, 0.075, 0.12, 0.083);
    ball(g, white8, 0, -0.11, 0.12, 0.151, 0.088, 0.063, 9);
  }
  cyl(p2, white8, 0, 3.3, 0.16, 1.09, 1.09, 0.3, 48, 0, 0, pi7 / 2);
  rim(p2, nav7, 0, 3.3, 0.32, 1.07, 0.068, true);
  for (let i = 0; i < 60; i++) box3(p2, blue8, 0.802 * sin4(i * pi7 / 30), 3.3 + 0.802 * cos4(i * pi7 / 30), 0.322, 0.017, 0.056, 0.022, 0, -i * pi7 / 30);
  for (let i = 0; i < 12; i++) box3(p2, i % 3 ? nav7 : orange6, 0.911 * sin4(i * pi7 / 6), 3.3 + 0.911 * cos4(i * pi7 / 6), 0.33, 0.045, 0.142, 0.034, 0, -i * pi7 / 6);
  rod2(p2, red8, [0, 3.3, 0.4], [-0.53, 3.66, 0.4], 0.055);
  rod2(p2, ink8, [0, 3.3, 0.412], [0.31, 4.08, 0.41], 0.041);
  ball(p2, gold9, 0, 3.3, 0.45, 0.098);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("pointer", "\u884C\u304D\u5148\u306E\u77E2\u7FBD\u6839", (p2) => {
  cyl(p2, nav7, 0, 1.37, 0, 0.066, 0.082, 2.74);
  cyl(p2, white8, 0, 0.14, 0, 0.27, 0.43, 0.28);
  ball(p2, gold9, 0, 2.88, 0, 0.14);
  for (let i = 0; i < 3; i++) {
    let g = place(p2, group3(), 0, 2.45 - 0.51 * i, 0, i % 2 ? pi7 : 0);
    plate(g, [red8, teal8, orange6][i], [[-0.27, -0.2], [1.25, -0.2], [1.53, 0], [1.25, 0.2], [-0.27, 0.2]], 0.115, 0.104);
    for (let z of [0.104, 0.234]) {
      box3(g, white8, 0.54, 0, z, 0.93, 0.085, 0.032);
      for (let j of [-1, 1]) box3(g, white8, 1.066, 0.065 * j, z, 0.196, 0.06, 0.037, 0, -j * 0.69);
      ball(g, ink8, -0.116, 0, z, 0.044);
    }
  }
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("fanlight", "\u697D\u8B5C\u306E\u8B5C\u9762\u706F", (p2) => {
  cyl(p2, ink8, 0, 1.42, 0, 0.047, 0.098, 2.87);
  cyl(p2, pearl4, 0, 0.19, 0, 0.19, 0.31, 0.38);
  curve2(p2, ink8, [[0, 2.83, 0], [0.077, 3.17, 0], [0.48, 3.29, 0], [0.76, 3.03, 0]], 0.063);
  for (let i = 0; i < 6; i++) {
    let a3 = tau4 * i / 6;
    rod2(p2, nav7, [0.76 + 0.179 * sin4(a3), 2.39, 0.179 * cos4(a3)], [0.76 + 0.31 * sin4(a3), 2.91, 0.31 * cos4(a3)], 0.016);
  }
  for (let y of [0.46, 0.53, 2.24]) cyl(p2, gold9, 0, y, 0, 0.119, 0.119, 0.053, 12);
  ball(p2, lemon6, 0.76, 2.7, 0, 0.27, 0.38, 0.27);
  cyl(p2, teal8, 0.76, 2.96, 0, 0.127, 0.38, 0.25);
  cyl(p2, nav7, 0.76, 2.39, 0, 0.22, 0.09, 0.12);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("buoy", "\u822A\u8DEF\u30D6\u30A4", (p2) => {
  cyl(p2, nav7, 0, 0.27, 0, 0.21, 0.31, 0.54, 12);
  rim(p2, orange6, 0, 0.41, 0, 0.27, 0.084, false, 12);
  for (let i = 0; i < 8; i++) {
    let a3 = i * pi7 / 4;
    box3(p2, white8, 0.27 * sin4(a3), 0.21, 0.27 * cos4(a3), 0.074, 0.188, 0.048, a3, 0.24);
  }
  rim(p2, gold9, 0, 0.54, 0, 0.227, 0.036, false, 16);
  rim(p2, ink8, 0, 0.77, 0, 0.196, 0.021, false, 16);
  ball(p2, teal8, 0, 0.68, 0, 0.198, 0.234, 0.198, 12);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("pennants", "\u6E2F\u306E\u9023\u65D7", (p2) => {
  let fn = (t) => [10 * t - 5, 4.24 - 1.09 * sin4(t * pi7), 0];
  for (let x of [-5, 5]) {
    cyl(p2, nav7, x, 2.115, 0, 0.047, 0.07, 4.25, 8);
    ball(p2, gold9, x, 4.34, 0, 0.14);
  }
  curve2(p2, ink8, Array.from({ length: 11 }, (_, i) => fn(i / 10)), 0.031);
  for (let i = 0; i < 15; i++) {
    let [x, y] = fn((i + 0.5) / 15);
    ball(p2, white8, x + 0.035, y - 0.233, 0.061, 0.084, 0.084, 0.022, 8);
    ball(p2, gold9, x, y, 0.034, 0.045, 0.057, 0.055, 7);
    plate(p2, hues[i % 8], [fn((i + 0.08) / 15).slice(0, 2), fn((i + 0.92) / 15).slice(0, 2), [x + 0.125, y - 0.78]], 0, 0.041);
  }
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("stage", "\u6C34\u7D0B\u306E\u30B9\u30C6\u30FC\u30B8", (p2) => {
  cyl(p2, ice7, 0, 0.17, 0, 4.64, 4.91, 0.34, 72);
  cyl(p2, white8, 0, 0.39, 0, 4.42, 4.53, 0.13, 72);
  for (let i = 0; i < 12; i++) arc2(p2, hues[i % 8], 0.462, 4.12, 0.48, i * pi7 / 6 + 0.016, (i + 1) * pi7 / 6 - 0.016, 0.028);
  for (let i = 0; i < 72; i++) {
    let a3 = tau4 * i / 72;
    box3(p2, i % 3 ? ice7 : blue8, 3.52 * sin4(a3), 0.458, 3.52 * cos4(a3), 0.088, 8e-3, i % 3 ? 0.22 : 0.49, a3);
  }
  for (let r2 of [1.65, 1.85, 3.19]) rim(p2, r2 === 1.85 ? gold9 : teal8, 0, 0.463, 0, r2, 0.048);
}, "\u8857\u3068\u5EFA\u7BC9");
def2("kiosk", "\u6D77\u56F3\u306E\u63B2\u793A\u677F", (p2) => {
  box3(p2, nav7, 0, 1.54, 0, 2.44, 1.67, 0.23);
  box3(p2, white8, 0, 1.54, 0.135, 2.28, 1.52, 0.06);
  for (let x of [-0.91, 0.91]) {
    box3(p2, teal8, x, 0.38, 0, 0.109, 0.76, 0.13);
    box3(p2, ink8, x, 0.06, 0, 0.41, 0.115, 0.69);
  }
  let pts = [[-0.88, 1.21, 0.207], [-0.55, 1.84, 0.207], [0.04, 1.59, 0.207], [0.74, 2.02, 0.207], [0.83, 1.22, 0.207], [0.04, 1.59, 0.207]];
  for (let i = 0; i < 5; i++) {
    rod2(p2, nav7, pts[i], pts[i + 1], 0.026);
    ball(p2, hues[i], ...pts[i], 0.126, 0.126, 0.043, 12);
  }
  for (let i = 0; i < 5; i++) box3(p2, hues[i], -0.99 + i * 0.49, 0.839, 0.183, 0.419, 0.064, 0.046);
  box3(p2, teal8, 0, 1.54, -0.143, 2.25, 1.47, 0.088);
  for (let j = 0; j < 4; j++) box3(p2, white8, 0, 1.187 + j * 0.236, -0.203, 1.741 - 0.122 * j, 0.053, 0.055);
  box3(p2, red8, -0.49, 2.13, 0.18, 0.98, 0.093, 0.033);
  box3(p2, ice7, 0.43, 1.01, 0.18, 0.98, 0.095, 0.033);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("totem", "\u30EC\u30BF\u30FC\u7AEF\u672B", (p2) => {
  cyl(p2, nav7, 0, 0.14, 0, 0.47, 0.52, 0.28, 12);
  box3(p2, teal8, 0, 0.63, 0, 0.68, 0.86, 0.5);
  box3(p2, white8, 0, 1.32, 0, 1.27, 1.04, 0.65);
  box3(p2, ink8, 0, 1.34, 0.34, 1.02, 0.7, 0.09);
  box3(p2, red8, 0, 1.35, 0.397, 0.72, 0.43, 0.042);
  for (let j of [-1, 1]) rod2(p2, white8, [0, 1.31, 0.43], [0.34 * j, 1.53, 0.43], 0.022);
  for (let k = 0; k < 6; k++) box3(p2, k == 0 ? red8 : ice7, 0.057 * k - 0.15, 0.693, 0.261, 0.037, 0.033, 0.019);
  box3(p2, nav7, 0, 0.467, 0.261, 0.49, 0.166, 0.044);
  box3(p2, white8, 0, 0.471, 0.286, 0.387, 0.037, 0.016);
  box3(p2, nav7, 0, 0.84, 0.43, 1.15, 0.096, 0.57);
  box3(p2, gold9, 0, 0.91, 0.5, 0.44, 0.045, 0.2);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def2("canopy", "\u6E26\u5DFB\u304D\u30D1\u30E9\u30BD\u30EB", (p2) => {
  cyl(p2, white8, 0, 1.58, 0, 0.04, 0.062, 3.2);
  cyl(p2, nav7, 0, 0.077, 0, 0.38, 0.43, 0.16);
  for (let i = 0; i < 14; i++) {
    let m = new T9.Mesh(new T9.CylinderGeometry(0.084, 1.96, 0.8, 4, 1, false, tau4 * i / 14, tau4 / 14), new T9.MeshStandardMaterial({ color: i % 2 ? white8 : coral5 }));
    place(p2, m, 0, 2.87, 0);
  }
  for (let i = 0; i < 14; i++) {
    let a3 = tau4 * i / 14;
    rod2(p2, nav7, [0, 3.141, 0], [1.95 * sin4(a3), 2.44, 1.95 * cos4(a3)], 0.024, 0.017);
    ball(p2, gold9, 1.96 * sin4(a3), 2.46, 1.96 * cos4(a3), 0.056);
  }
  rim(p2, red8, 0, 2.47, 0, 1.955, 0.044, false, 56);
  ball(p2, gold9, 0, 3.28, 0, 0.146);
}, "\u5E02\u3068\u66AE\u3089\u3057");
def2("palm", "\u9234\u306A\u308A\u306E\u6930\u5B50", (p2) => {
  for (let k = 0; k < 10; k++) {
    let y = 0.27 + 0.291 * k;
    rim(p2, gold9, Math.min(0.416, 0.232 * y), y, 0, 0.167, 0.021, false, 12);
  }
  curve2(p2, orange6, [[0, 0, 0], [0.22, 1, 0], [0.42, 2.6, 0], [0.28, 3.53, 0]], 0.157);
  for (let i = 0; i < 9; i++) {
    let g = place(p2, group3(), 0.28, 3.44, 0, i * 0.698, 0, i % 2 ? 0.21 : 0);
    let a3 = ball(g, i % 2 ? green6 : teal8, 0, 0.29, 1, 0.36, 0.145, 1.16, 12);
    a3.rotation.x = i % 2 ? -0.32 : 0.18;
    rod2(g, lemon6, [0, 0.404, 0.034], [0, 0.438 - Math.sin(a3.rotation.x) * 2, 1.97], 0.021, 0.01);
    ball(g, gold9, 0, -0.079, 0.26, 0.18, 0.24, 0.21, 9);
  }
}, "\u5E02\u3068\u66AE\u3089\u3057");
def2("cascade", "\u6D41\u661F\u306E\u3059\u3060\u308C", (p2) => {
  for (let i = 0; i < 36; i++) {
    let x = (i % 12 - 5.5) * 0.56, z = (i % 3 - 1) * 0.62, t = 0.6 + 5 * sin4(29 * i) ** 2;
    rod2(p2, i % 2 ? ice7 : lilac4, [x, 0, z], [x, -t, z], 0.014);
    ball(p2, hues[i % 8], x, -t, z, 0.096, 0.16, 0.096, 7);
    cyl(p2, gold9, x, -t + 0.156, z, 0.037, 0.07, 0.085, 7);
    if (!(i % 3)) rim(p2, teal8, x, -t, z, 0.214, 0.019, true, 14);
  }
});
def2("prism", "\u6D6E\u904A\u3059\u308B\u65B9\u4F4D\u6676", (p2) => {
  for (let j of [-1, 1]) cyl(p2, j > 0 ? mint6 : blue8, 0, j * 0.55, 0, j > 0 ? 0 : 0.67, j > 0 ? 0.67 : 0, 1.1, 6);
  for (let j = 0; j < 6; j++) {
    let a3 = j * pi7 / 3;
    for (let d of [-1, 1]) rod2(p2, white8, [0.67 * sin4(a3), 0, 0.67 * cos4(a3)], [0, d * 1.089, 0], 0.021, 0.012);
    ball(p2, gold9, 0.87 * sin4(a3), 0, 0.87 * cos4(a3), 0.105);
  }
  rim(p2, orange6, 0, 0, 0, 0.87, 0.071);
  rim(p2, white8, 0, 0, 0, 0.993, 0.047, true).rotation.x = 0.53;
});
def2("kite", "\u63FA\u308C\u308B\u5C3E\u306E\u51E7", (p2) => {
  for (let j of [-1, 1]) {
    plate(p2, j > 0 ? red8 : orange6, [[0, 1], [j * 0.8, 0.25], [0, -1.13]], 0, 0.052);
    rod2(p2, nav7, [0, 0, 0.072], [j * 0.81, 0.25, 0.072], 0.022);
  }
  for (let j of [-1, 1]) {
    plate(p2, white8, [[j * 0.07, 0.56], [j * 0.454, 0.242], [j * 0.07, -0.54]], 0.064, 0.014);
    ball(p2, gold9, j * 0.796, 0.241, 0.066, 0.066);
  }
  for (let k = 0; k < 3; k++) for (let d of [-1, 1]) plate(p2, k % 2 ? red8 : gold9, [[0, -1.384 - k * 0.81], [d * 0.266, -1.26 - k * 0.81], [d * 0.27, -1.539 - k * 0.81]], 0.11, 0.046).position.x = [0.096, -0.445, 0.081][k];
  rod2(p2, white8, [0, -1.13, 0.088], [0, 1, 0.088], 0.034);
  curve2(p2, teal8, [[0, -1, 0], [0.13, -1.52, 0.1], [-0.47, -2.25, 0.23], [0.4, -3.35, 0.17]], 0.049);
});

// ../footfall/studio/atlas.mjs
import * as T14 from "three";

// ../footfall/studio/landing.mjs
var { sin: sin5, cos: cos5, abs: abs5, hypot: hypot3, min: min6, max: max6, PI: pi8 } = Math;
var cache = /* @__PURE__ */ new Map();
function landing(id) {
  if (!newTerrain(id)) return null;
  if (cache.has(id)) return cache.get(id);
  const { edges, sites } = plan(id), pts = [hub, ...sites];
  let best = -1e6, pad;
  for (let k = -58; k <= 58; k++) {
    const a3 = k * 0.054, x = 24 * sin5(a3), z = -9 + 24 * cos5(a3);
    let room = 100;
    for (const [u2, , v4, r2] of sites) room = min6(room, hypot3(u2 - x, v4 - z) - r2 - 5.7);
    for (const [i, j] of edges) {
      const [u2, , v4] = pts[i], [U, , V7] = pts[j], p2 = U - u2, q3 = V7 - v4, t = max6(0, min6(1, ((x - u2) * p2 + (z - v4) * q3) / (p2 * p2 + q3 * q3)));
      room = min6(room, hypot3(x - u2 - t * p2, z - v4 - t * q3) - 7.4);
    }
    const rank = min6(7, room) - abs5(a3) * 3.2 - (room < 1.2 ? 38 : 0);
    if (rank > best) {
      best = rank;
      pad = { x, z, a: a3, s: sin5(a3), c: cos5(a3), r: 5.72, room };
    }
  }
  cache.set(id, pad);
  return pad;
}

// ../footfall/studio/outer-walk.mjs
var { hypot: hypot4, abs: abs6, PI: pi9, sin: sin6, cos: cos6, atan2: atan22, max: max7, min: min7, ceil } = Math;

// ../footfall/studio/footing.mjs
import * as T11 from "three";
var ray2 = new T11.Raycaster(new T11.Vector3(), new T11.Vector3(0, -1, 0), 0, 1.7);
var { hypot: hypot5, abs: abs7, max: max8, min: min8, round: round2, cos: cos7, sin: sin7, atan2: atan23 } = Math;
var mat = new T11.Matrix4();
var legPoint = new T11.Vector3();

// ../footfall/studio/world.mjs
import * as T13 from "three";

// ../footfall/studio/district.mjs
var { ink: ink9, nav: nav8, white: white9, pearl: pearl5, ice: ice8, lilac: lilac5, red: red9, coral: coral6, orange: orange7, gold: gold10, lemon: lemon7, blue: blue9, teal: teal9, mint: mint7, green: green7, pink: pink6, plum: plum7 } = C5;
var district = [];
function def3(id, name, fn, category = "\u8857\u3068\u5EFA\u7BC9") {
  district.push({ id, name, category, make: () => {
    let p2 = group3();
    fn(p2);
    return p2;
  } });
}
def3("house", "\u9752\u3044\u5C4B\u6839\u306E\u5EAD\u4ED8\u304D\u4F4F\u5B85", (p2) => {
  box3(p2, green7, 0, 0.06, 0, 5.12, 0.12, 4.42);
  box3(p2, white9, 0, 1.34, -0.32, 4, 2.53, 2.54);
  plate(p2, pearl5, [[-2, 2.59], [2, 2.59], [0, 3.84]], -1.59, 2.54);
  for (let d of [-1, 1]) {
    box3(p2, blue9, d * 1.085, 3.21, -0.32, 2.66, 0.18, 3.12, 0, -d * 0.554);
    box3(p2, white9, d * 1.085, 3.21, 1.25, 2.66, 0.13, 0.11, 0, -d * 0.554);
    box3(p2, nav8, d * 1.22, 1.56, 0.972, 1.04, 1.14, 0.13);
    for (let j of [-1, 1]) box3(p2, mint7, d * 1.22 + j * 0.213, 1.56, 1.05, 0.37, 0.97, 0.046);
    box3(p2, coral6, d * 1.22, 0.92, 1.13, 1.19, 0.24, 0.33);
    for (let j of [-1, 0, 1]) ball(p2, gold10, d * 1.22 + j * 0.31, 1.11, 1.14, 0.165, 0.153, 0.151, 9);
    for (let k = 0; k < 4; k++) {
      box3(p2, white9, d * (1.12 + 0.389 * k), 0.44, 1.93, 0.29, 0.72, 0.1);
      box3(p2, pearl5, d * 1.7, 0.44, 1.92, 1.8, 0.13, 0.16);
    }
  }
  for (let j of [-1, 1]) {
    for (let k = 0; k < 10; k++) box3(p2, k % 2 ? teal9 : ice8, j * (0.108 + 0.217 * k), 3.937 - 0.135 * k, -0.32, 0.039, 0.056, 3.129, 0, -j * 0.554);
    box3(p2, teal9, j * 2.016, 1.62, -0.32, 0.056, 1.033, 1.21);
    box3(p2, pearl5, j * 2.051, 1.62, -0.32, 0.05, 1.06, 0.058);
    for (let k = -1; k <= 1; k++) box3(p2, nav8, j * 2.06, 1.62 + k * 0.48, -0.32, 0.056, 0.05, 1.22);
    box3(p2, coral6, j * 1.23, 2.29, 1.163, 1.31, 0.094, 0.62, 0, 0, 0.33);
  }
  rod2(p2, nav8, [-1.54, 3.95, -0.86], [-1.54, 2.95, -0.86], 0.036);
  plate(p2, orange7, [[-1.545, 3.94], [-1.545, 3.52], [-2.41, 3.72]], -0.87, 0.055);
  box3(p2, red9, 0.98, 3.61, -1, 0.39, 1.11, 0.51);
  box3(p2, orange7, 0, 1, 1, 0.84, 1.81, 0.19);
  ball(p2, gold10, 0.23, 1, 1.11, 0.067);
  box3(p2, pearl5, 0, 0.13, 1.58, 1.14, 0.09, 1.24);
  rim(p2, teal9, 0, 3, 1, 0.29, 0.058, true);
});
def3("car", "\u67DA\u5B50\u8272\u306E\u5C0F\u578B\u8ECA", (p2) => {
  box3(p2, gold10, 0, 0.74, 0, 1.84, 0.682, 3.37);
  ball(p2, orange7, 0, 0.79, 0.15, 1, 0.39, 1.85);
  box3(p2, nav8, 0, 1.3, -0.24, 1.62, 0.84, 1.89);
  box3(p2, gold10, 0, 1.76, -0.24, 1.74, 0.147, 2.1);
  for (let j of [-1, 1]) {
    box3(p2, teal9, j * 0.379, 1.414, 0.722, 0.693, 0.53, 0.063);
    for (let d of [-1, 1]) {
      box3(p2, teal9, j * 0.823, 1.414, d * 0.454 - 0.24, 0.048, 0.49, 0.787);
      for (let [r2, c, x] of [[0.398, ink9, 0.921], [0.259, pearl5, 1.079], [0.13, teal9, 1.117]]) cyl(p2, c, j * x, 0.399, d * 1.06, r2, r2, 0.195, 24, 0, pi7 / 2);
    }
    ball(p2, lemon7, j * 0.598, 0.748, 1.728, 0.199, 0.165, 0.131, 14);
    ball(p2, red9, j * 0.601, 0.77, -1.673, 0.154, 0.162, 0.083);
  }
  for (let j of [-1, 1]) {
    box3(p2, white9, j * 0.42, 1.865, 0, 0.075, 0.072, 2.4);
    box3(p2, ink9, j * 0.851, 0.97, 0, 0.212, 0.073, 0.34);
    box3(p2, ice8, j * 0.88, 1.39, 0.56, 0.367, 0.132, 0.146);
    for (let k = 0; k < 7; k++) box3(p2, white9, j * 0.263 * k - 0.053 * j, 0.464, 1.747, 0.044, 0.12, 0.039);
  }
  box3(p2, orange7, 0, 2.109, -0.41, 1.29, 0.378, 0.862);
  box3(p2, white9, 0, 2.189, -0.41, 1.31, 0.09, 0.886);
  for (let j of [-1, 1]) box3(p2, nav8, j * 0.414, 2.112, -0.41, 0.067, 0.453, 0.92);
  box3(p2, nav8, 0, 0.54, 1.787, 0.71, 0.17, 0.075);
}, "\u5E02\u3068\u66AE\u3089\u3057");
def3("sofa", "\u8C9D\u6BBB\u30BD\u30D5\u30A1", (p2) => {
  for (let d of [-1, 1]) {
    for (let j of [-1, 1]) cyl(p2, nav8, d * 0.93, 0.135, j * 0.348, 0.059, 0.066, 0.27, 8);
    ball(p2, coral6, d * 1.07, 0.54, 0, 0.24, 0.33, 0.554);
    ball(p2, orange7, d * 0.477, 0.44, 0.141, 0.556, 0.24, 0.463);
    ball(p2, coral6, d * 0.41, 0.78, -0.319, 0.727, 0.53, 0.247);
    ball(p2, white9, d * 0.498, 0.85, -0.09, 0.057);
  }
  for (let d of [-1, 1]) {
    ball(p2, teal9, 0.8 * d, 0.769, 0.117, 0.212, 0.243, 0.124).rotation.z = d * 0.49;
    ball(p2, gold10, 0.784 * d, 0.769, 0.243, 0.049);
    for (let k = 0; k < 4; k++) ball(p2, white9, d * (0.214 + k * 0.164), 0.956, -0.13, 0.02);
  }
  box3(p2, red9, 0, 0.32, 0, 2.32, 0.19, 0.94);
}, "\u5E02\u3068\u66AE\u3089\u3057");
def3("office", "\u9752\u78C1\u306E\u30AA\u30D5\u30A3\u30B9\u68DF", (p2) => {
  for (let i = 0; i < 5; i++) {
    let a3 = tau4 * i / 5, x = 2.66 * sin4(a3), z = 2.66 * cos4(a3), h2 = [5, 11, 14, 8, 6][i], q3 = place(p2, group3(), x, 0, z, a3);
    box3(q3, nav8, 0, h2 * 0.5, 0, 2.82, h2, 2.77);
    for (let k = 0; k < h2; k++) for (let d of [-1, 1]) {
      box3(q3, [teal9, blue9, ice8, nav8][(k + i) % 4], 0, k + 0.54, d * 1.4, 2.71, 0.83, 0.08);
      box3(q3, [ice8, lilac5, teal9][(k + i) % 3], d * 1.426, k + 0.54, 0, 0.09, 0.83, 2.77);
    }
    for (let j = -2; j <= 2; j++) for (let d of [-1, 1]) box3(q3, pearl5, j * 0.688, h2 / 2, d * 1.46, 0.058, h2, 0.071);
    for (let k = 0; k < h2; k += 3) {
      box3(q3, white9, 0, k + 0.09, 0, 3.082, 0.158, 3.064);
      box3(q3, teal9, 0, k + 0.89, 1.62, 2.94, 0.058, 0.59, 0, 0, 0.24);
    }
    if (i % 2) {
      for (let j of [-1, 1]) {
        cyl(q3, teal9, j * 1.05, h2 + 0.583, 0.98, 0.21, 0.22, 1.29, 16);
        rim(q3, white9, j * 1.05, h2 + 1.22, 0.98, 0.224, 0.054, false, 18);
        cyl(q3, ink9, j * 1.05, h2 + 1.233, 0.98, 0.171, 0.171, 0.022, 16);
      }
    }
    box3(q3, white9, 0, h2, 0, 2.98, 0.29, 3);
    box3(q3, ice8, 0, h2 + 0.34, 0, 1.53, 0.42, 1.53);
    cyl(q3, ink9, 0, h2 + 1, 0, 0.039, 0.078, 1.56, 7);
    ball(q3, coral6, 0, h2 + 1.85, 0, 0.102);
  }
});
def3("panel", "\u6D6E\u304F\u696D\u52D9\u30D1\u30CD\u30EB", (p2) => {
  box3(p2, nav8, 0, 1.28, 0, 4.44, 2.55, 0.122);
  box3(p2, blue9, 0, 1.29, 0.071, 4.28, 2.41, 0.053);
  for (let i = 0; i < 9; i++) {
    let h2 = 0.34 + 0.85 * sin4(i * 5) ** 2;
    box3(p2, i === 6 ? gold10 : mint7, -0.582 + i * 0.286, h2 / 2 + 0.399, 0.143, 0.192, h2, 0.067);
  }
  for (let i = 0; i < 6; i++) box3(p2, i % 2 ? ice8 : white9, -1.44, 1.72 - i * 0.246, 0.143, i % 2 ? 0.52 : 0.92, 0.069, 0.061);
  let prev;
  for (let j = 0; j < 9; j++) {
    let pt = [-0.582 + j * 0.286, 0.82 + Math.abs(sin4(j * 5)) * 0.773, 0.215];
    if (prev) rod2(p2, lemon7, prev, pt, 0.017);
    ball(p2, white9, ...pt, 0.047);
    prev = pt;
  }
  box3(p2, teal9, 0, 2.155, 0.145, 4.19, 0.38, 0.051);
  for (let i = 0; i < 3; i++) ball(p2, hues[i], -1.9 + 0.23 * i, 2.154, 0.19, 0.069);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def3("talk", "\u8A00\u8449\u306E\u5186\u5353", (p2) => {
  cyl(p2, teal9, 0, 0.08, 0, 2.73, 2.81, 0.16, 48);
  cyl(p2, white9, 0, 0.46, 0, 0.29, 0.52, 0.61);
  cyl(p2, pearl5, 0, 0.85, 0, 1.23, 1.25, 0.157, 48);
  rim(p2, gold10, 0, 0.937, 0, 1.08, 0.024);
  for (let j = 0; j < 6; j++) {
    let a3 = j * pi7 / 3, q3 = place(p2, group3(), 0.79 * sin4(a3), 0.94, 0.79 * cos4(a3), a3);
    cyl(q3, hues[j], 0, 0.078, 0, 0.101, 0.074, 0.174, 14);
    cyl(q3, white9, 0, 0.175, 0, 0.089, 0.089, 0.024, 14);
    rim(q3, hues[j], 0.11, 0.101, 0, 0.056, 0.015, true, 12);
  }
  rim(p2, teal9, 0, 0.937, 0, 0.5, 0.023);
  cyl(p2, blue9, 0, 0.963, 0, 0.32, 0.32, 0.061);
  for (let i = 0; i < 6; i++) {
    let a3 = tau4 * i / 6, g = place(p2, group3(), 1.83 * sin4(a3), 0.16, 1.83 * cos4(a3), a3);
    cyl(g, nav8, 0, 0.219, 0, 0.156, 0.32, 0.41, 14);
    cyl(g, hues[i], 0, 0.461, 0, 0.426, 0.441, 0.157, 20);
    ball(g, hues[i], 0, 0.76, 0.35, 0.421, 0.38, 0.126);
  }
}, "\u5E02\u3068\u66AE\u3089\u3057");
def3("bubble", "\u4E09\u70B9\u306E\u5439\u304D\u51FA\u3057", (p2) => {
  ball(p2, teal9, 0, 0.51, 0, 0.81, 0.45, 0.203);
  plate(p2, teal9, [[-0.35, 0.31], [-0.05, 0.224], [-0.43, -0.046]], -0.04, 0.098);
  for (let d of [-1, 1]) curve2(p2, mint7, [[-0.593, 0.691, d * 0.117], [-0.434, 0.794, d * 0.117], [-0.18, 0.83, d * 0.117]], 0.022);
  for (let j = -1; j <= 1; j++) ball(p2, white9, j * 0.254, -0.01 + 0.52, -0.195, 0.083);
  for (let j = -1; j <= 1; j++) ball(p2, white9, j * 0.254, 0.51, 0.195, 0.083);
}, "\u6848\u5185\u3068\u88C5\u7F6E");
def3("pulse", "\u8272\u3067\u96C6\u307E\u308B\u4F1A\u8A71\u5CF6", (p2) => {
  for (let i = 0; i < 11; i++) {
    let a3 = i * tau4 / 11, r2 = 4.2 + sin4(a3 * 4) * 1.58, x = r2 * sin4(a3), z = r2 * cos4(a3), s2 = 0.65 + 0.28 * cos4(a3 * 5);
    cyl(p2, i % 2 ? mint7 : pink6, x, 0.081, z, s2, s2, 0.136, 22);
    rim(p2, nav8, x, 0.145, z, s2, 0.021, false, 24);
    for (let j = 0; j < 7; j++) {
      let b3 = tau4 * j / 7;
      ball(p2, hues[j], x + 0.64 * s2 * sin4(b3), 0.219, z + 0.64 * s2 * cos4(b3), 0.058, 0.104, 0.058, 7);
    }
    rod2(p2, ice8, [0, 0.07, 0], [x, 0.07, z], 0.063);
  }
});
def3("ray", "\u7A7A\u3092\u5DE1\u308B\u3072\u304B\u308A\u30A8\u30A4", (p2) => {
  ball(p2, teal9, 0, 0, 0, 1.25, 0.62, 2.05, 28);
  ball(p2, white9, 0, -0.24, 0.08, 1.18, 0.441, 1.909, 24);
  for (let j of [-1, 1]) {
    let pts = [[0.34, 1.03], [1.51, 0.88], [4.46, 2.02], [3.78, 0.53], [2.42, -0.63], [0.51, -1.2]];
    let q3 = place(p2, group3(), 0, 0, 0, 0, j * 0.124);
    plate(q3, j > 0 ? blue9 : teal9, pts.map(([x, y]) => [j * x, y]), -0.091, 0.16, 0.045).rotation.x = pi7 / 2;
    curve2(q3, mint7, [[j * 0.72, 0.2, 0.89], [j * 1.43, 0.16, 0.44], [j * 2.81, 0.18, 1.02], [j * 4.02, 0.15, 1.67]], 0.077);
    ball(p2, ink9, j * 0.75, 0.19, 1.511, 0.175);
    ball(p2, white9, j * 0.75, 0.25, 1.658, 0.066);
    for (let k = 0; k < 3; k++) ball(p2, lemon7, j * (1.07 + k * 0.51), 0.36 + k * 0.03, 0.08, 0.096, 0.081, 0.187);
  }
  curve2(p2, nav8, [[0, 0, -1.4], [-0.46, 0, -2.8], [0.1, 0.53, -3.92], [1.35, 0.67, -5.12]], 0.087);
  ball(p2, gold10, 1.33, 0.69, -5.06, 0.251, 0.251, 0.39);
  for (let k = 0; k < 4; k++) ball(p2, orange7, 0, 0.58, 0.55 - k * 0.47, 0.126, 0.157, 0.132);
}, "\u7A7A\u3068\u822A\u8DEF");
def3("stack", "\u534A\u7403\u306E\u96F2\u3060\u307E\u308A", (p2) => {
  for (let i = 0; i < 8; i++) {
    let a3 = i * tau4 / 8;
    ball(p2, [white9, ice8, mint7, lemon7][i % 4], 2 * sin4(a3), 0, 1.66 * cos4(a3), 0.92, 0.63, 0.96, 14);
  }
  ball(p2, white9, 0, 0.12, 0, 1.81, 1.31, 1.48, 26);
  for (let i = 0; i < 7; i++) {
    let a3 = tau4 * i / 7;
    ball(p2, pearl5, 1.348 * sin4(a3), 0.539, 1.136 * cos4(a3), 0.62, 0.5, 0.612, 16);
  }
}, "\u7A7A\u3068\u822A\u8DEF");
def3("rail", "\u7A7A\u4E2D\u8ECC\u9053\u306E\u30AB\u30FC\u30D6", (p2) => {
  for (let j of [-1, 1]) arc2(p2, ink9, 0, 23 + j * 0.48, 0.109, 0, pi7, 0.13, 80);
  for (let i = 0; i < 65; i++) {
    let a3 = i * pi7 / 64;
    box3(p2, i % 4 ? ice8 : teal9, 23 * cos4(a3), -0.14, 23 * sin4(a3), 1.48, 0.156, 0.26, -a3);
  }
}, "\u7A7A\u3068\u822A\u8DEF");
def3("cube", "\u30E1\u30C3\u30BB\u30FC\u30B8\u30AB\u30D7\u30BB\u30EB", (p2) => {
  box3(p2, nav8, 0, 0, 0, 0.77, 0.77, 0.77);
  for (let d of [-1, 1]) {
    box3(p2, ice8, 0, d * 0.386, 0, 0.765, 0.032, 0.765);
    for (let k of [-1, 1]) {
      box3(p2, teal9, d * 0.366, 0, k * 0.366, 0.059, 0.772, 0.059);
      for (let h2 of [-1, 1]) ball(p2, gold10, d * 0.363, h2 * 0.364, k * 0.365, 0.047, 0.047, 0.047, 8);
    }
    rim(p2, white9, 0, d * 0.409, 0, 0.284, 0.028, false, 28);
  }
  cyl(p2, ink9, 0, 0.421, 0, 0.216, 0.24, 0.048, 24);
  ball(p2, teal9, 0, 0.445, 0, 0.16, 0.094, 0.16, 18);
  ball(p2, lemon7, -0.042, 0.523, 0.042, 0.047, 0.024, 0.047, 10);
  for (let a3 of [0, pi7 / 2, pi7, pi7 * 1.5]) {
    let q3 = place(p2, group3(), 0, 0, 0, a3);
    ball(q3, white9, 0, 0, 0.34, 0.367, 0.368, 0.105);
    rim(q3, coral6, 0, 0, 0.404, 0.35, 0.038, true, 25);
    for (let j = 0; j < 12; j++) ball(q3, j % 3 ? white9 : lemon7, 0.349 * sin4(j * pi7 / 6), 0.349 * cos4(j * pi7 / 6), 0.442, 0.016, 0.016, 0.017, 7);
    box3(q3, teal9, 0, 0, 0.453, 0.39, 0.237, 0.034);
    for (let d of [-1, 1]) rod2(q3, white9, [0, -0.015, 0.48], [0.192 * d, 0.12, 0.48], 0.013);
  }
}, "\u6848\u5185\u3068\u88C5\u7F6E");
var wear = (id, name, fn) => def3(id, name, fn, "\u7740\u305B\u66FF\u3048");
wear("hat", "\u6C34\u7389\u306E\u30AB\u30F3\u30AB\u30F3\u5E3D", (p2) => {
  cyl(p2, gold10, 0, 0.044, 0, 0.709, 0.72, 0.091, 36);
  cyl(p2, lemon7, 0, 0.22, 0, 0.448, 0.48, 0.31, 32);
  cyl(p2, teal9, 0, 0.176, 0, 0.482, 0.484, 0.13);
  for (let j = 0; j < 3; j++) rim(p2, orange7, 0, 0.093, 0, 0.54 + 0.069 * j, 9e-3, false, 44);
  for (let j = 0; j < 16; j++) ball(p2, white9, 0.485 * sin4(j * pi7 / 8), 0.172, 0.485 * cos4(j * pi7 / 8), 0.03, 0.03, 0.03, 7);
});
wear("shades", "\u4E38\u3044\u30B5\u30F3\u30B0\u30E9\u30B9", (p2) => {
  for (let j of [-1, 1]) {
    rim(p2, red9, j * 0.261, 0.22, 0, 0.216, 0.037, true, 29);
    cyl(p2, nav8, j * 0.261, 0.22, 0, 0.196, 0.196, 0.045, 28, 0, 0, pi7 / 2);
    rod2(p2, red9, [j * 0.464, 0.242, 0], [j * 0.449, 0.179, -0.545], 0.029);
    rod2(p2, white9, [j * 0.265, 0.319, 0.035], [j * 0.351, 0.236, 0.036], 0.014);
  }
  for (let d of [-1, 1]) {
    ball(p2, gold10, 0.478 * d, 0.228, 0.029, 0.035);
    rod2(p2, white9, [0.243 * d, 0.272, 0.037], [0.299 * d, 0.217, 0.037], 8e-3);
  }
  rod2(p2, gold10, [-0.067, 0.247, 0], [0.067, 0.247, 0], 0.037);
});
wear("bow", "\u8776\u30CD\u30AF\u30BF\u30A4", (p2) => {
  for (let d of [-1, 1]) {
    plate(p2, pink6, [[0, 0.15], [d * 0.38, 0.32], [d * 0.34, 0.018]], 0, 0.105, 0.035);
    ball(p2, white9, d * 0.26, 0.171, 0.137, 0.029);
  }
  for (let d of [-1, 1]) for (let k = 0; k < 4; k++) box3(p2, white9, d * 0.323, 0.074 + k * 0.061, 0.143, 0.029, 0.026, 0.018);
  ball(p2, gold10, 0, 0.174, 0.096, 0.112);
});
wear("jersey", "\u5E06\u5E03\u306E\u30B7\u30E3\u30C4", (p2) => {
  cyl(p2, teal9, 0, 0.45, 0, 0.39, 0.41, 0.88, 16);
  cyl(p2, white9, 0, 0.87, 0, 0.29, 0.35, 0.062, 18);
  for (let j of [-1, 1]) rod2(p2, orange7, [j * 0.26, 0.76, 0], [j * 0.6, 0.42, 0], 0.198, 0.16, 16);
  for (let i = 0; i < 3; i++) cyl(p2, white9, 0, 0.14 + i * 0.145, 0, 0.417, 0.417, 0.054, 16);
  for (let j = 0; j < 4; j++) ball(p2, nav8, 0, 0.535 + 0.089 * j, 0.398, 0.025);
  ball(p2, gold10, 0.159, 0.686, 0.368, 0.089, 0.089, 0.051);
});
wear("locks", "\u661F\u7559\u3081\u306E\u5DFB\u304D\u9AEA", (p2) => {
  ball(p2, nav8, 0, 0.449, 0, 0.56, 0.28, 0.443);
  for (let d of [-1, 1]) for (let i = 0; i < 5; i++) ball(p2, i % 2 ? plum7 : nav8, d * (0.43 + 0.036 * i), 0.48 - 0.084 * i, 0.101, 0.153, 0.155, 0.242);
  for (let k = 0; k < 6; k++) ball(p2, coral6, 0.498 + 0.103 * sin4(k * pi7 / 3), 0.46 + 0.103 * cos4(k * pi7 / 3), 0.34, 0.077);
  ball(p2, gold10, 0.497, 0.46, 0.37, 0.096);
});
wear("tail", "\u30EA\u30DC\u30F3\u3057\u3063\u307D", (p2) => {
  curve2(p2, orange7, [[0, 0.14, 0], [0.19, 0.31, -0.43], [0.38, 0.554, -0.49], [0.254, 0.78, -0.25], [-0.05, 0.71, -0.33]], 0.125);
  ball(p2, white9, -0.093, 0.71, -0.33, 0.16, 0.151, 0.148);
  for (let d of [-1, 1]) ball(p2, pink6, d * 0.143, 0.159, 0, 0.146, 0.092, 0.081).rotation.z = d * 0.54;
  ball(p2, coral6, 0, 0.148, 0, 0.098);
});

// ../footfall/studio/markets.mjs
import * as T12 from "three";
var C6 = { cream: 16772558, white: 16776433, navy: 2438238, ink: 3487311, coral: 16740443, orange: 16755266, gold: 16306021, teal: 2461335, aqua: 6413776, blue: 9608435, green: 7126652, leaf: 3775353, brown: 10775121, wood: 14262392, pink: 16230325, paper: 16774884 };
var materials = /* @__PURE__ */ new Map();
var mat2 = (color) => {
  const k = C6[color] ?? color;
  if (!materials.has(k)) materials.set(k, new T12.MeshStandardMaterial({ color: k, roughness: 0.68, metalness: 0.08 }));
  return materials.get(k);
};
function indexed(g) {
  if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
  return g;
}
function mesh5(g, c, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new T12.Mesh(indexed(g), mat2(c));
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
var box4 = (p2, c, x, y, z, w, h2, d, ry = 0) => mesh5(new T12.BoxGeometry(w, h2, d), c, p2, x, y, z, 0, ry);
var cyl2 = (p2, c, x, y, z, r2, h2, rt = r2, n = 16) => mesh5(new T12.CylinderGeometry(rt, r2, h2, n), c, p2, x, y, z);
var ball2 = (p2, c, x, y, z, r2, sx = 1, sy = 1, sz = 1) => {
  const m = mesh5(new T12.SphereGeometry(r2, 18, 12), c, p2, x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
};
var ring2 = (p2, c, x, y, z, r2, t = 0.035, rx = 0, ry = 0) => mesh5(new T12.TorusGeometry(r2, t, 6, 24), c, p2, x, y, z, rx, ry);
function rod3(p2, c, a3, b3, r2 = 0.025) {
  const A = new T12.Vector3(...a3), B = new T12.Vector3(...b3), d = B.clone().sub(A);
  const m = cyl2(p2, c, ...A.clone().add(B).multiplyScalar(0.5).toArray(), r2, d.length());
  m.quaternion.setFromUnitVectors(new T12.Vector3(0, 1, 0), d.normalize());
  return m;
}
function curve3(p2, c, points2, r2 = 0.04) {
  return mesh5(new T12.TubeGeometry(new T12.CatmullRomCurve3(points2.map((v4) => new T12.Vector3(...v4))), 24, r2, 6, false), c, p2);
}
function shape(p2, c, points2, depth, x, y, z) {
  const s2 = new T12.Shape();
  points2.forEach((v4, i) => i ? s2.lineTo(...v4) : s2.moveTo(...v4));
  s2.closePath();
  const g = new T12.ExtrudeGeometry(s2, { depth, bevelEnabled: false });
  return mesh5(g, c, p2, x, y, z);
}
function finished(g) {
  g.updateMatrixWorld(true);
  const b3 = new T12.Box3().setFromObject(g);
  g.position.set(-(b3.min.x + b3.max.x) / 2, -b3.min.y, -(b3.min.z + b3.max.z) / 2);
  g.updateMatrixWorld(true);
  return g;
}
function feet2(p2, w, d, h2, c = "navy", x = 0, z = 0) {
  for (const a3 of [-1, 1]) for (const b3 of [-1, 1]) cyl2(p2, c, x + a3 * w / 2, h2 / 2, z + b3 * d / 2, 0.045, h2);
}
function book(p2, x, y, z, w = 0.13, h2 = 0.4, color = "blue", ry = 0) {
  const g = new T12.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  p2.add(g);
  box4(g, color, 0, h2 / 2, 0, w, h2, 0.28);
  box4(g, "paper", 0, h2 / 2, 0.018, w * 0.72, h2 * 0.88, 0.27);
  box4(g, color, 0, h2 / 2, 0.165, w, h2, 0.018);
  box4(g, "gold", 0, h2 * 0.24, 0.18, w * 0.7, 0.018, 0.012);
  return g;
}
function pot(p2, x, y, z, scale = 0.4, kind = 0) {
  const g = new T12.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  p2.add(g);
  cyl2(g, kind % 2 ? "teal" : "coral", 0, 0.25, 0, 0.32, 0.5, 0.43);
  ring2(g, "cream", 0, 0.51, 0, 0.41, 0.045, Math.PI / 2);
  cyl2(g, "brown", 0, 0.51, 0, 0.36, 0.03);
  rod3(g, "leaf", [0, 0.5, 0], [0.05, 1.5, 0], 0.025);
  for (let i = 0; i < 7; i++) {
    const a3 = i * 2.4;
    const yy = 0.68 + i * 0.11;
    const dx = Math.cos(a3) * 0.28, dz = Math.sin(a3) * 0.28;
    rod3(g, "leaf", [0, yy, 0], [dx, yy + 0.24, dz], 0.018);
    const l = ball2(g, i % 2 ? "leaf" : "green", dx, yy + 0.27, dz, 0.23, 0.65, 0.4, 1.5);
    l.rotation.y = -a3;
  }
  return g;
}
function sign(p2, x, y, z, w, color = "navy", symbol = "book") {
  box4(p2, color, x, y, z, w, 0.51, 0.1);
  for (const s2 of [-1, 1]) box4(p2, "gold", x + s2 * (w / 2 - 0.08), y, z + 0.065, 0.035, 0.35, 0.04);
  const g = new T12.Group();
  g.position.set(x, y, z + 0.09);
  p2.add(g);
  if (symbol === "book") {
    shape(g, "cream", [[-0.27, -0.13], [-0.03, -0.19], [0, -0.13], [0.03, -0.19], [0.27, -0.13], [0.27, 0.16], [0.04, 0.11], [0, 0.16], [-0.04, 0.11], [-0.27, 0.16]], 0.025, 0, 0, 0);
    box4(g, "gold", 0, -0.015, 0.04, 0.02, 0.28, 0.015);
  } else if (symbol === "fruit") {
    ball2(g, "orange", 0, 0, 0, 0.17, 1, 1, 0.25);
    rod3(g, "green", [0, 0.12, 0.01], [0.07, 0.22, 0.01], 0.025);
    ball2(g, "green", 0.1, 0.19, 0.01, 0.08, 1.3, 0.4, 0.2);
  } else if (symbol === "music") {
    rod3(g, "cream", [-0.09, -0.08, 0], [-0.09, 0.17, 0], 0.025);
    rod3(g, "cream", [-0.09, 0.17, 0], [0.15, 0.22, 0], 0.025);
    rod3(g, "cream", [0.15, -0.04, 0], [0.15, 0.22, 0], 0.025);
    ball2(g, "gold", -0.15, -0.1, 0, 0.065, 1.4, 0.8, 0.3);
    ball2(g, "gold", 0.09, -0.06, 0, 0.065, 1.4, 0.8, 0.3);
  } else if (symbol === "wear") {
    shape(g, "cream", [[-0.25, 0.11], [-0.11, 0.2], [-0.06, 0.12], [0.06, 0.12], [0.11, 0.2], [0.25, 0.11], [0.16, -0.01], [0.1, 0.03], [0.13, -0.2], [-0.13, -0.2], [-0.1, 0.03], [-0.16, -0.01]], 0.035, 0, 0, 0);
  } else {
    box4(g, "cream", 0, 0, 0, 0.48, 0.29, 0.03);
    rod3(g, color, [-0.23, 0.13, 0.035], [0, -0.04, 0.035], 0.014);
    rod3(g, color, [0, -0.04, 0.035], [0.23, 0.13, 0.035], 0.014);
  }
}
function shelf(p2, x, y, z, w = 1.3, h2 = 1.7) {
  box4(p2, "wood", x - w / 2, y + h2 / 2, z, 0.07, h2, 0.36);
  box4(p2, "wood", x + w / 2, y + h2 / 2, z, 0.07, h2, 0.36);
  box4(p2, "cream", x, y + h2 / 2, z - 0.15, w, h2, 0.045);
  for (let a3 = 0; a3 < 4; a3++) box4(p2, "wood", x, y + a3 * h2 / 3, z, w, 0.055, 0.38);
}
function shell(color, accent) {
  const p2 = new T12.Group();
  box4(p2, "navy", 0, 0.12, 0, 5.32, 0.24, 3.86);
  box4(p2, "cream", 0, 0.255, 0, 5.18, 0.05, 3.72);
  for (let i = -4; i <= 4; i++) box4(p2, "wood", i * 0.56, 0.287, 0.07, 0.014, 0.014, 3.5);
  box4(p2, color, 0, 1.99, -1.68, 5.12, 3.43, 0.19);
  for (const s2 of [-1, 1]) {
    box4(p2, color, s2 * 2.47, 1.9, -0.65, 0.2, 3.25, 2.12);
    cyl2(p2, accent, s2 * 2.37, 1.92, 1.53, 0.11, 3.28);
    cyl2(p2, "gold", s2 * 2.37, 0.46, 1.53, 0.16, 0.31);
    box4(p2, accent, s2 * 2.38, 3.53, 0.05, 0.22, 0.18, 3.38);
  }
  box4(p2, accent, 0, 3.52, 1.54, 4.9, 0.18, 0.21);
  for (let i = 0; i < 7; i++) {
    box4(p2, accent, -1.95 + i * 0.65, 2.69, -1.54, 0.025, 1.14, 0.035);
  }
  box4(p2, "cream", 0, 2.14, -1.53, 4.6, 0.035, 0.05);
  for (let j of [-1, 1]) {
    const x = j * 1.21;
    box4(p2, accent, x, 1.96, -1.79, 1.94, 1.86, 0.1);
    box4(p2, "ink", x, 1.94, -1.849, 1.76, 1.63, 0.061);
    for (let k of [-1, 1]) for (let h2 of [-1, 1]) box4(p2, h2 > 0 ? "aqua" : "teal", x + 0.419 * k, 1.94 + 0.39 * h2, -1.884, 0.745, 0.678, 0.031);
    box4(p2, "cream", x, 1, -1.89, 2, 0.092, 0.149);
    box4(p2, accent, x, 2.97, -1.87, 2, 0.124, 0.16);
    box4(p2, "navy", j * 2.577, 1.97, -0.78, 0.045, 1.75, 1.44);
    box4(p2, "aqua", j * 2.61, 1.97, -0.78, 0.03, 1.57, 1.3);
    for (let k = -2; k <= 2; k++) box4(p2, "cream", j * 2.636, 1.97, -0.78 + k * 0.298, 0.044, 1.63, 0.029);
    box4(p2, accent, j * 2.625, 1.17, -0.78, 0.064, 0.18, 1.71);
    cyl2(p2, "navy", j * 2.31, 1.92, -1.836, 0.041, 3.3);
    rod3(p2, "navy", [j * 1.52, 3.54, 0.743], [j * 1.52, 3.04, 0.743], 0.019);
    cyl2(p2, accent, j * 1.52, 3, 0.743, 0.243, 0.21, 0.078);
    ball2(p2, "gold", j * 1.52, 2.868, 0.743, 0.132);
  }
  box4(p2, accent, 0, 0.793, -1.83, 5.18, 0.178, 0.131);
  box4(p2, "navy", 0, 3.43, -1.82, 5.18, 0.126, 0.13);
  return p2;
}
function counter(p2, x, y, z, w, c = "teal") {
  box4(p2, c, x, y + 0.4, z, w, 0.8, 0.75);
  box4(p2, "cream", x, y + 0.835, z + 0.01, w + 0.12, 0.09, 0.86);
  for (let i = 0; i < Math.ceil(w / 0.3); i++) box4(p2, "gold", x - w / 2 + 0.14 + i * 0.28, y + 0.4, z + 0.39, 0.035, 0.52, 0.022);
}
function hanging(p2, x, z) {
  rod3(p2, "gold", [x, 3.5, z], [x, 3.02, z], 0.018);
  cyl2(p2, "gold", x, 2.97, z, 0.2, 0.18, 0.1);
  ball2(p2, "cream", x, 2.84, z, 0.11);
}
function stripedCanopy(p2, colors5, x = 0, z = 1.3, w = 5) {
  for (let i = 0; i < 10; i++) {
    const g = new T12.Group();
    g.position.set(x - w / 2 + w * (i + 0.5) / 10, 3.25, z);
    p2.add(g);
    const m = box4(g, colors5[i % 2], 0, 0, 0, w / 10, 0.12, 1.16);
    m.rotation.x = 0.17;
    ball2(g, colors5[i % 2], 0, -0.16, 0.56, w / 20, 0.98, 0.6, 0.5);
  }
  rod3(p2, "gold", [x - w / 2, 3.14, z + 0.59], [x + w / 2, 3.14, z + 0.59], 0.035);
}
function shopBooks() {
  const p2 = shell("cream", "teal");
  curve3(p2, "teal", [[-2.61, 3.66, -1.87], [-1.2, 4.25, -1.83], [0.5, 4.11, -1.8], [2.57, 3.78, -1.82]], 0.16);
  for (let i = 0; i < 9; i++) {
    const x = -2.32 + i * 0.58;
    box4(p2, i % 2 ? "aqua" : "teal", x, 3.83 + Math.sin((i + 1) * 0.36) * 0.24, -0.1, 0.59, 0.2, 3.7);
  }
  shape(p2, "coral", [[-0.7, 0], [-0.06, -0.12], [0, -0.04], [0.06, -0.12], [0.7, 0], [0.7, 0.61], [0.09, 0.45], [0, 0.56], [-0.09, 0.45], [-0.7, 0.61]], 0.13, 0, 4.04, -0.16);
  box4(p2, "gold", 0, 4.3, -0.075, 0.04, 0.54, 0.08);
  sign(p2, 0, 3.5, 1.69, 1.7, "navy", "book");
  for (const x of [-1.65, -0.27]) {
    shelf(p2, x, 0.3, -1.3, 1.18, 1.94);
    for (let row2 = 0; row2 < 3; row2++) for (let i = 0; i < 6; i++) book(p2, x - 0.46 + i * 0.17, 0.35 + row2 * 0.64, -1.18, 0.13, 0.33 + 0.07 * ((i + row2) % 3), ["coral", "teal", "blue", "gold"][(i + row2) % 4]);
  }
  shelf(p2, 1.58, 0.3, -1.3, 1.25, 1.94);
  for (let row2 = 0; row2 < 3; row2++) {
    pot(p2, 1.25, 0.36 + row2 * 0.64, -1.25, 0.32, row2);
    pot(p2, 1.88, 0.36 + row2 * 0.64, -1.25, 0.35, row2 + 1);
  }
  counter(p2, -0.85, 0.3, 0.87, 2.35, "teal");
  for (let i = 0; i < 3; i++) {
    box4(p2, ["coral", "blue", "gold"][i], -0.95, 0.3 + 0.91 + i * 0.065, 0.95, 0.65, 0.06, 0.38, -0.15 + i * 0.12);
  }
  pot(p2, 1.66, 0.3, 0.9, 0.72);
  hanging(p2, -1.4, 0.18);
  hanging(p2, 1.4, 0.18);
  return finished(p2);
}
function fruit(p2, x, y, z, col = "orange", r2 = 0.11) {
  ball2(p2, col, x, y + r2, z, r2);
  rod3(p2, "leaf", [x, y + r2 * 1.8, z], [x + 0.018, y + r2 * 2.3, z], 0.012);
}
function cafe() {
  const p2 = shell("coral", "orange");
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.4;
    box4(p2, i % 2 ? "orange" : "gold", x, 3.75 + Math.cos((i - 6) / 6 * Math.PI / 2) * 0.38, -0.1, 0.41, 0.18, 3.66);
  }
  ring2(p2, "orange", 0, 4.34, 0.04, 0.48, 0.08);
  cyl2(p2, "gold", 0, 4.34, 0.04, 0.4, 0.07).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a3 = i * Math.PI / 4;
    rod3(p2, "cream", [0, 4.34, 0.1], [Math.cos(a3) * 0.37, 4.34 + Math.sin(a3) * 0.37, 0.1], 0.018);
  }
  stripedCanopy(p2, ["cream", "coral"]);
  sign(p2, -0.9, 3.51, 1.57, 1.45, "teal", "fruit");
  counter(p2, -0.55, 0.3, 0.75, 3.2, "coral");
  for (let t = 0; t < 3; t++) {
    const x = -1.6 + t * 0.76;
    box4(p2, "wood", x, 1.2, 0.75, 0.65, 0.14, 0.55);
    for (let a3 = 0; a3 < 3; a3++) for (let b3 = 0; b3 < 2; b3++) fruit(p2, x - 0.2 + a3 * 0.19, 1.28, 0.58 + b3 * 0.22, ["orange", "green", "coral"][t], 0.09);
  }
  counter(p2, 1.55, 0.3, -0.85, 1, "teal");
  for (let i = 0; i < 3; i++) {
    cyl2(p2, ["aqua", "orange", "pink"][i], 1.24 + i * 0.3, 1.35, -0.85, 0.105, 0.41);
    cyl2(p2, "cream", 1.24 + i * 0.3, 1.57, -0.85, 0.112, 0.03);
    rod3(p2, "cream", [1.24 + i * 0.3, 1.56, -0.85], [1.3 + i * 0.3, 1.81, -0.85], 0.015);
  }
  box4(p2, "navy", -1.15, 2.3, -1.53, 1.6, 0.95, 0.06);
  for (let i = 0; i < 5; i++) box4(p2, "cream", -1.22, 2.58 - i * 0.14, -1.48, 1.15 - i * 0.12, 0.025, 0.015);
  for (const x of [-1.8, 0.3]) hanging(p2, x, 0.15);
  pot(p2, 2, 0.3, 0.8, 0.5);
  return finished(p2);
}
function guitar(p2, x, y, z, s2 = 0.8) {
  const g = new T12.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s2);
  p2.add(g);
  ball2(g, "wood", 0, 0.35, 0, 0.28, 1, 1.25, 0.25);
  ball2(g, "wood", 0, 0.63, 0, 0.21, 1, 1.1, 0.3);
  box4(g, "navy", 0, 1.08, 0, 0.09, 0.77, 0.08);
  box4(g, "wood", 0, 1.51, 0, 0.14, 0.23, 0.085);
  ball2(g, "navy", 0, 0.58, 0.085, 0.075, 1, 1, 0.15);
  for (let i = 0; i < 4; i++) rod3(g, "gold", [-0.028 + i * 0.019, 0.28, 0.092], [-0.028 + i * 0.019, 1.56, 0.055], 4e-3);
  for (let i = 0; i < 7; i++) box4(g, "gold", 0, 0.83 + i * 0.08, 0.05, 0.1, 9e-3, 0.01);
}
function repair() {
  const p2 = shell("blue", "navy");
  for (let i = 0; i < 7; i++) box4(p2, ["teal", "blue", "navy"][i % 3], (i - 3) * 0.72, 3.87 + i % 3 * 0.18, -0.08, 0.74, 0.3, 3.7);
  rod3(p2, "gold", [1.4, 3.98, 0], [1.4, 4.55, 0], 0.06);
  mesh5(new T12.CylinderGeometry(0.38, 0.08, 0.6, 16), "gold", p2, 1.4, 4.63, 0.27, Math.PI / 2);
  mesh5(new T12.CylinderGeometry(0.32, 0.32, 0.012, 16), "navy", p2, 1.4, 4.63, 0.578, Math.PI / 2);
  ring2(p2, "cream", 1.4, 4.63, 0.59, 0.38, 0.035);
  sign(p2, -0.45, 3.55, 1.68, 2, "navy", "music");
  counter(p2, 0, 0.3, -0.72, 4.15, "blue");
  for (let i = 0; i < 4; i++) box4(p2, "navy", -0.72 + i * 0.5, 0.82, -0.32, 0.42, 0.28, 0.035);
  for (let i = 0; i < 7; i++) {
    box4(p2, "gold", -0.63 + i * 0.21, 1.2, -0.65, 0.15, 0.055, 0.39);
  }
  box4(p2, "navy", 1.35, 1.3, -0.69, 0.77, 0.25, 0.46);
  for (let i = 0; i < 4; i++) {
    cyl2(p2, "gold", 1.1 + i * 0.16, 1.45, -0.63, 0.025, 0.03);
  }
  guitar(p2, -1.74, 0.32, 0.73, 0.88);
  rod3(p2, "navy", [-2, 0.33, 0.9], [-1.75, 0.56, 0.8], 0.035);
  rod3(p2, "navy", [-1.5, 0.33, 0.9], [-1.75, 0.56, 0.8], 0.035);
  box4(p2, "cream", 0, 2.47, -1.52, 2.5, 1.12, 0.07);
  for (let i = 0; i < 5; i++) {
    const x = -0.95 + i * 0.47;
    rod3(p2, "gold", [x, 2.79, -1.44], [x, 2.26, -1.44], 0.025);
    ring2(p2, "teal", x, 2.18, -1.44, 0.095, 0.025);
  }
  ring2(p2, "gold", 1.5, 2.6, -1.41, 0.31, 0.045);
  box4(p2, "navy", 1.5, 2.13, -1.38, 0.06, 0.45, 0.06);
  const stool = new T12.Group();
  p2.add(stool);
  cyl2(stool, "coral", 0.4, 0.82, 0.85, 0.34, 0.13);
  feet2(stool, 0.4, 0.4, 0.75, "navy", 0.4, 0.85);
  hanging(p2, 0, 0.17);
  return finished(p2);
}
function clothing(p2, x, y, z, color = "coral") {
  rod3(p2, "gold", [x, y + 0.45, z], [x, y + 0.64, z], 0.018);
  rod3(p2, "gold", [x - 0.24, y + 0.37, z], [x, y + 0.52, z], 0.015);
  rod3(p2, "gold", [x, y + 0.52, z], [x + 0.24, y + 0.37, z], 0.015);
  shape(p2, color, [[-0.33, 0.31], [-0.13, 0.46], [-0.06, 0.37], [0.06, 0.37], [0.13, 0.46], [0.33, 0.31], [0.25, 0.1], [0.13, 0.16], [0.2, -0.43], [-0.2, -0.43], [-0.13, 0.16], [-0.25, 0.1]], 0.07, x, y, z);
  box4(p2, "gold", x, y - 0.25, z + 0.09, 0.31, 0.025, 0.02);
}
function boutique() {
  const p2 = shell("pink", "teal");
  for (const s2 of [-1, 1]) {
    curve3(p2, "teal", [[s2 * 2.46, 3.68, -1.7], [s2 * 2.46, 4.22, -0.7], [s2 * 1.65, 4.43, 0.5], [s2 * 0.45, 4.05, 1.6]], 0.16);
    for (let i = 0; i < 7; i++) {
      const x = s2 * (0.35 + i * 0.32);
      const m = box4(p2, i % 2 ? "blue" : "aqua", x, 3.95 + Math.sin(i * 0.45) * 0.23, -0.08, 0.34, 0.16, 3.55);
      m.rotation.z = s2 * 0.07;
    }
  }
  ball2(p2, "gold", 0, 4.22, -0.1, 0.4, 1, 0.65, 1);
  ring2(p2, "coral", 0, 4.46, -0.1, 0.31, 0.045, Math.PI / 2);
  sign(p2, 0, 3.5, 1.67, 1.75, "teal", "wear");
  for (const s2 of [-1, 1]) {
    rod3(p2, "gold", [s2 * 1.38, 0.32, -0.55], [s2 * 1.38, 2.46, -0.55], 0.045);
    rod3(p2, "gold", [s2 * 1.38, 2.46, -0.55], [s2 * 1.38, 2.46, 0.95], 0.045);
    for (let i = 0; i < 4; i++) clothing(p2, s2 * 1.38, 1.78, -0.5 + i * 0.42, ["coral", "blue", "cream", "teal"][i]);
  }
  box4(p2, "navy", 0, 0.4, -0.8, 0.85, 0.2, 0.72);
  rod3(p2, "gold", [0, 0.5, -0.8], [0, 1.85, -0.8], 0.035);
  ball2(p2, "cream", 0, 2.35, -0.8, 0.18, 0.7, 1, 1);
  shape(p2, "coral", [[-0.26, 0.3], [-0.15, 0.51], [0.15, 0.51], [0.26, 0.3], [0.16, 0.05], [0.41, -0.7], [-0.41, -0.7], [-0.16, 0.05]], 0.16, 0, 1.62, -0.89);
  box4(p2, "gold", 0, 1.53, -0.68, 0.38, 0.045, 0.04);
  counter(p2, 0, 0.3, 0.97, 1.37, "teal");
  for (let i = 0; i < 3; i++) {
    box4(p2, ["cream", "blue", "coral"][i], 0, 1.22 + i * 0.09, 1.02, 0.64, 0.08, 0.38);
  }
  pot(p2, 2.05, 0.3, 1.1, 0.36);
  hanging(p2, -0.8, 0.45);
  hanging(p2, 0.8, 0.45);
  return finished(p2);
}
function parcel(p2, x, y, z, s2 = 0.35, color = "wood") {
  box4(p2, color, x, y + s2 * 0.5, z, s2, s2, s2 * 0.8);
  box4(p2, "cream", x, y + s2 * 0.51, z, s2 * 0.15, s2 * 1.025, s2 * 0.81);
  box4(p2, "cream", x, y + s2 * 0.51, z, s2 * 1.02, s2 * 1.025, s2 * 0.12);
  box4(p2, "paper", x + s2 * 0.2, y + s2 * 0.77, z + s2 * 0.405, s2 * 0.23, s2 * 0.15, 0.014);
}
function post2() {
  const p2 = shell("aqua", "teal");
  shape(p2, "teal", [[-2.6, 0], [0, 0.9], [2.6, 0]], 3.76, 0, 3.6, -1.88);
  shape(p2, "cream", [[-2.3, 0], [0, 0.72], [2.3, 0]], 0.06, 0, 3.67, 1.89);
  rod3(p2, "gold", [0, 4.4, 0], [0, 5.12, 0], 0.035);
  shape(p2, "coral", [[0, 0], [0.86, 0.08], [0.66, -0.12], [0.86, -0.3], [0, -0.23]], 0.06, 0.03, 5.05, 0);
  sign(p2, 0, 3.53, 1.7, 1.6, "coral", "mail");
  counter(p2, -0.7, 0.3, 0.7, 2.9, "teal");
  box4(p2, "cream", -1.3, 1.61, 0.7, 0.1, 0.78, 0.09);
  box4(p2, "cream", -0.1, 1.61, 0.7, 0.1, 0.78, 0.09);
  box4(p2, "cream", -0.7, 2.03, 0.7, 1.3, 0.1, 0.09);
  rod3(p2, "navy", [-1.2, 1.45, 0.76], [-0.2, 1.45, 0.76], 0.015);
  for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 7; c++) {
    box4(p2, "navy", -1.92 + c * 0.5, 1.65 + r2 * 0.35, -1.53, 0.43, 0.28, 0.12);
    box4(p2, "gold", -1.81 + c * 0.5, 1.65 + r2 * 0.35, -1.45, 0.04, 0.035, 0.035);
    box4(p2, "cream", -1.96 + c * 0.5, 1.65 + r2 * 0.35, -1.45, 0.14, 0.035, 0.015);
  }
  for (let i = 0; i < 4; i++) parcel(p2, 1.35 + i % 2 * 0.48, 0.3 + Math.floor(i / 2) * 0.46, -0.8, 0.43, ["wood", "orange"][i % 2]);
  box4(p2, "coral", 1.65, 0.87, 0.94, 0.63, 1.13, 0.65);
  ball2(p2, "coral", 1.65, 1.43, 0.94, 0.316, 1, 0.5, 1);
  box4(p2, "navy", 1.65, 1.33, 1.275, 0.41, 0.055, 0.025);
  box4(p2, "cream", 1.65, 0.98, 1.28, 0.32, 0.23, 0.025);
  for (let i = 0; i < 3; i++) box4(p2, "teal", 1.65, 0.9 + i * 0.06, 1.3, 0.2, 0.015, 0.015);
  hanging(p2, -1.4, 0.1);
  return finished(p2);
}
function marimba() {
  const p2 = new T12.Group();
  feet2(p2, 1.65, 0.65, 0.9);
  rod3(p2, "gold", [-0.82, 0.3, -0.32], [0.82, 0.3, 0.32], 0.035);
  rod3(p2, "gold", [0.82, 0.3, -0.32], [-0.82, 0.3, 0.32], 0.035);
  box4(p2, "navy", 0, 0.94, 0, 2.08, 0.12, 0.9);
  for (let i = 0; i < 13; i++) {
    const x = -0.94 + i * 0.155, l = 0.8 - i * 0.023;
    box4(p2, i % 3 ? "wood" : "orange", x, 1.045, 0, 0.137, 0.07, l);
    for (const z of [-l * 0.32, l * 0.32]) ball2(p2, "gold", x, 1.09, z, 0.016);
    cyl2(p2, "gold", x, 0.68, 0.1, 0.044, 0.43 - i * 0.018);
  }
  for (let i = 0; i < 2; i++) {
    rod3(p2, "navy", [-0.5 + i * 0.4, 1.1, 0.05], [-0.2 + i * 0.4, 1.14, 0.45], 0.014);
    ball2(p2, "coral", -0.2 + i * 0.4, 1.14, 0.45, 0.052);
  }
  return finished(p2);
}
function drum2() {
  const p2 = new T12.Group();
  cyl2(p2, "wood", 0, 0.66, 0, 0.57, 1.05, 0.57, 20);
  for (const y of [0.15, 1.17]) {
    cyl2(p2, "navy", 0, y, 0, 0.6, 0.09, 0.6, 20);
    cyl2(p2, "cream", 0, y + 0.055, 0, 0.54, 0.025, 0.54, 24);
    ring2(p2, "gold", 0, y + 0.04, 0, 0.59, 0.028, Math.PI / 2);
  }
  for (let i = 0; i < 12; i++) {
    const a3 = i * Math.PI / 6, b3 = a3 + Math.PI / 12;
    rod3(p2, "gold", [Math.sin(a3) * 0.58, 0.18, Math.cos(a3) * 0.58], [Math.sin(b3) * 0.58, 1.13, Math.cos(b3) * 0.58], 0.017);
    box4(p2, "coral", Math.sin(a3) * 0.575, 0.66, Math.cos(a3) * 0.575, 0.05, 0.52, 0.06, -a3);
  }
  for (const x of [-0.3, 0.3]) {
    box4(p2, "navy", x, 0.075, 0, 0.14, 0.15, 0.72);
    ball2(p2, "gold", x, 1.27, 0.1, 0.04);
    rod3(p2, "wood", [x, 1.25, -0.25], [x + 0.1, 1.28, 0.3], 0.017);
  }
  return finished(p2);
}
function piano() {
  const p2 = new T12.Group();
  for (let x of [-0.204, 0, 0.204]) {
    rod3(p2, "gold", [x, 0.205, 0.151], [x, 0.131, 0.408], 0.032);
    box4(p2, "gold", x, 0.131, 0.432, 0.093, 0.048, 0.141);
  }
  for (let j of [-1, 1]) {
    box4(p2, "wood", j * 0.246, 1.33, 0.239, 0.47, 0.35, 0.043);
    box4(p2, "paper", j * 0.246, 1.33, 0.268, 0.445, 0.321, 0.027);
    for (let k = 0; k < 5; k++) {
      box4(p2, "navy", j * 0.246, 1.33 + (k - 2) * 0.038, 0.286, 0.388, 7e-3, 6e-3);
      ball2(p2, "navy", j * 0.246 + (k - 2) * 0.076, 1.33 + (k % 3 - 1) * 0.039, 0.287, 0.019, 1, 0.8, 0.5);
    }
  }
  box4(p2, "navy", 0, 0.87, -0.16, 1.9, 1.7, 0.63);
  box4(p2, "teal", 0, 1.69, -0.13, 2.02, 0.12, 0.76);
  box4(p2, "teal", 0, 0.76, 0.36, 1.98, 0.16, 0.63);
  for (const x of [-0.86, 0.86]) {
    box4(p2, "navy", x, 0.38, 0.43, 0.13, 0.76, 0.21);
    ball2(p2, "gold", x, 0.08, 0.43, 0.08);
  }
  for (let i = 0; i < 28; i++) box4(p2, "cream", -0.875 + i * 0.065, 0.87, 0.43, 0.06, 0.07, 0.39);
  for (let i = 0; i < 27; i++) if (![2, 6].includes(i % 7)) box4(p2, "ink", -0.843 + i * 0.065, 0.926, 0.31, 0.035, 0.065, 0.22);
  box4(p2, "gold", 0, 1.07, 0.188, 1.72, 0.018, 0.025);
  box4(p2, "teal", 0, 1.31, 0.2, 0.75, 0.31, 0.045);
  for (const x of [-0.14, 0, 0.14]) rod3(p2, "gold", [x, 0.1, 0.18], [x, 0.1, 0.58], 0.035);
  for (let i = 0; i < 3; i++) box4(p2, "gold", -0.63 + i * 0.63, 1.42, 0.172, 0.33, 0.022, 0.015);
  return finished(p2);
}
function harp() {
  const p2 = new T12.Group();
  for (let k = 0; k < 14; k++) {
    let x = -0.48 + k * 0.077;
    ball2(p2, "gold", x, 2.06 - (x + 0.48) * 0.37, 0.115, 0.026);
    cyl2(p2, "navy", x, 0.262, 0.026, 0.019, 0.09);
  }
  box4(p2, "navy", 0, 0.09, 0, 1.5, 0.18, 0.65);
  curve3(p2, "teal", [[-0.64, 0.18, 0], [-0.61, 1.25, 0], [-0.48, 2.1, 0], [0.17, 1.94, 0], [0.65, 1.66, 0]], 0.12);
  rod3(p2, "wood", [0.61, 0.2, 0], [0.65, 1.66, 0], 0.14);
  rod3(p2, "gold", [-0.6, 0.23, 0], [0.61, 0.23, 0], 0.055);
  for (let i = 0; i < 14; i++) {
    const x = -0.48 + i * 0.077;
    rod3(p2, i % 4 ? "gold" : "coral", [x, 0.28, 0.025], [x, 2.06 - (x + 0.48) * 0.37, 0.025], 6e-3);
  }
  for (const y of [0.35, 0.56, 0.77, 0.98, 1.19, 1.4]) ball2(p2, "gold", 0.66, y, 0.13, 0.026);
  ball2(p2, "gold", -0.48, 2.1, 0, 0.13);
  return finished(p2);
}
function chime() {
  const p2 = new T12.Group();
  for (const x of [-0.86, 0.86]) {
    box4(p2, "navy", x, 0.06, 0, 0.25, 0.12, 0.74);
    rod3(p2, "teal", [x, 0.1, 0], [x, 2.05, 0], 0.045);
    ball2(p2, "gold", x, 2.07, 0, 0.065);
  }
  rod3(p2, "gold", [-0.86, 2, 0], [0.86, 2, 0], 0.045);
  for (let i = 0; i < 11; i++) {
    const x = -0.7 + i * 0.14, l = 0.5 + i % 6 * 0.17;
    rod3(p2, "cream", [x, 1.99, 0], [x, 1.82, 0], 0.01);
    cyl2(p2, i % 2 ? "gold" : "aqua", x, 1.82 - l / 2, 0, 0.035, l);
    ring2(p2, "navy", x, 1.82 - l + 0.03, 0, 0.035, 8e-3, Math.PI / 2);
  }
  rod3(p2, "navy", [0.95, 0.4, 0], [0.95, 1.1, 0], 0.02);
  ball2(p2, "coral", 0.95, 1.13, 0, 0.06);
  return finished(p2);
}
function bench() {
  const p2 = new T12.Group();
  for (let i = 0; i < 16; i++) box4(p2, "gold", -0.722 + i * 0.096, 0.94, -0.241, 0.041, 0.052, 0.022);
  for (const x of [-0.79, 0.79]) {
    box4(p2, "navy", x, 0.27, 0, 0.1, 0.54, 0.65);
    curve3(p2, "teal", [[x, 0.22, -0.25], [x, 0.8, -0.3], [x, 1.12, -0.15]], 0.045);
    curve3(p2, "gold", [[x, 0.56, 0.27], [x, 0.76, 0.27], [x, 0.76, -0.24]], 0.035);
  }
  for (let i = 0; i < 4; i++) box4(p2, i % 2 ? "wood" : "cream", 0, 0.55, -0.24 + i * 0.16, 1.9, 0.1, 0.13);
  for (let i = 0; i < 3; i++) box4(p2, i === 1 ? "aqua" : "teal", 0, 0.78 + i * 0.16, -0.29, 1.89, 0.125, 0.07);
  for (const x of [-0.79, 0.79]) for (let i = 0; i < 4; i++) ball2(p2, "gold", x, 0.61, -0.24 + i * 0.16, 0.016);
  return finished(p2);
}
function chair(p2, x, z, rot2 = 0) {
  const g = new T12.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rot2;
  p2.add(g);
  feet2(g, 0.38, 0.38, 0.47, "teal");
  cyl2(g, "coral", 0, 0.5, 0, 0.32, 0.09);
  curve3(g, "teal", [[-0.28, 0.52, -0.15], [-0.27, 0.9, -0.22], [0, 1.03, -0.25], [0.27, 0.9, -0.22], [0.28, 0.52, -0.15]], 0.035);
  box4(g, "cream", 0, 0.86, -0.24, 0.45, 0.16, 0.055);
}
function cafeSet() {
  const p2 = new T12.Group();
  cyl2(p2, "gold", 0, 0.07, 0, 0.38, 0.14);
  cyl2(p2, "teal", 0, 0.45, 0, 0.055, 0.8);
  cyl2(p2, "cream", 0, 0.88, 0, 0.63, 0.09, 0.63, 24);
  ring2(p2, "coral", 0, 0.93, 0, 0.59, 0.02, Math.PI / 2);
  chair(p2, -0.95, 0, Math.PI / 2);
  chair(p2, 0.95, 0, -Math.PI / 2);
  cyl2(p2, "coral", -0.17, 1.01, 0.07, 0.073, 0.16);
  ring2(p2, "coral", -0.07, 1.02, 0.07, 0.05, 0.015, 0, Math.PI / 2);
  cyl2(p2, "cream", -0.17, 0.944, 0.07, 0.12, 0.015);
  pot(p2, 0.18, 0.93, -0.1, 0.14);
  return finished(p2);
}
function tree() {
  const p2 = new T12.Group();
  cyl2(p2, "teal", 0, 0.35, 0, 0.57, 0.7, 0.72, 16);
  ring2(p2, "gold", 0, 0.7, 0, 0.69, 0.045, Math.PI / 2);
  cyl2(p2, "brown", 0, 0.71, 0, 0.62, 0.035);
  rod3(p2, "wood", [0, 0.72, 0], [0.04, 2.13, 0], 0.09);
  for (let i = 0; i < 7; i++) {
    const a3 = i * 2.4, x = Math.cos(a3) * 0.4, z = Math.sin(a3) * 0.4, y = 1.64 + i % 3 * 0.3;
    rod3(p2, "wood", [0, 1.3, 0], [x, y, z], 0.035);
    ball2(p2, i % 2 ? "green" : "leaf", x, y + 0.2, z, 0.43, 1, 0.85, 1);
    if (i % 2 === 0) fruit(p2, x + 0.16, y + 0.1, z + 0.3, "orange", 0.095);
  }
  for (let i = 0; i < 8; i++) {
    const a3 = i * Math.PI / 4;
    box4(p2, "cream", Math.cos(a3) * 0.59, 0.36, Math.sin(a3) * 0.59, 0.05, 0.36, 0.05);
  }
  return finished(p2);
}
function bookcase() {
  const p2 = new T12.Group();
  shelf(p2, 0, 0.09, 0, 1.65, 2);
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 8; i++) book(p2, -0.67 + i * 0.19, 0.14 + r2 * 0.66, 0.01, 0.14, 0.37 + 0.055 * ((i + r2) % 3), ["blue", "coral", "gold", "teal"][(i + r2) % 4]);
  box4(p2, "navy", 0, 0.06, 0, 1.82, 0.12, 0.48);
  box4(p2, "teal", 0, 2.16, 0, 1.79, 0.14, 0.49);
  pot(p2, 0.5, 2.23, 0, 0.26);
  return finished(p2);
}
function desk() {
  const p2 = new T12.Group();
  feet2(p2, 1.52, 0.66, 0.76);
  box4(p2, "cream", 0, 0.8, 0, 1.85, 0.1, 0.88);
  box4(p2, "blue", -0.6, 0.5, -0.08, 0.42, 0.46, 0.64);
  for (let i = 0; i < 2; i++) {
    box4(p2, "navy", -0.6, 0.39 + i * 0.22, 0.25, 0.28, 0.025, 0.02);
  }
  box4(p2, "teal", 0, 0.86, -0.22, 0.43, 0.045, 0.27);
  box4(p2, "navy", 0, 1.07, -0.23, 0.07, 0.4, 0.07);
  box4(p2, "navy", 0, 1.35, -0.22, 1.06, 0.65, 0.085);
  box4(p2, "aqua", 0, 1.35, -0.165, 0.95, 0.54, 0.025);
  for (let i = 0; i < 4; i++) box4(p2, "teal", -0.23, 1.47 - i * 0.08, -0.145, 0.36 + i * 0.07, 0.025, 0.01);
  ball2(p2, "gold", 0.32, 1.43, -0.13, 0.085, 1, 1, 0.15);
  box4(p2, "navy", -0.1, 0.89, 0.2, 0.64, 0.035, 0.22);
  for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 9; c++) box4(p2, "cream", -0.37 + c * 0.067, 0.915, 0.13 + r2 * 0.06, 0.05, 0.012, 0.04);
  ball2(p2, "coral", 0.49, 0.9, 0.21, 0.08, 0.7, 0.35, 1);
  pot(p2, 0.75, 0.85, -0.18, 0.2);
  return finished(p2);
}
function watch() {
  const p2 = new T12.Group();
  box4(p2, "teal", 0, 0.024, 0, 0.13, 0.048, 0.52);
  for (let i = 0; i < 6; i++) box4(p2, "aqua", 0, 0.05, -0.215 + i * 0.086, 0.09, 8e-3, 9e-3);
  cyl2(p2, "gold", 0, 0.072, 0, 0.117, 0.053, 0.117, 24);
  cyl2(p2, "navy", 0, 0.102, 0, 0.096, 0.015, 0.096, 24);
  for (let i = 0; i < 12; i++) {
    const a3 = i * Math.PI / 6;
    ball2(p2, "cream", Math.sin(a3) * 0.08, 0.114, Math.cos(a3) * 0.08, 6e-3);
  }
  rod3(p2, "cream", [0, 0.116, 0], [0.04, 0.116, 0.035], 6e-3);
  rod3(p2, "coral", [0, 0.12, 0], [-0.025, 0.12, 0.055], 4e-3);
  box4(p2, "gold", 0.123, 0.075, 0, 0.025, 0.025, 0.035);
  return finished(p2);
}
function terminal() {
  const p2 = new T12.Group();
  box4(p2, "navy", 0, 0.06, 0, 0.28, 0.12, 0.46);
  box4(p2, "gold", 0, 0.124, 0, 0.24, 0.012, 0.42);
  box4(p2, "aqua", 0, 0.136, -0.035, 0.2, 0.012, 0.28);
  for (let i = 0; i < 3; i++) box4(p2, "cream", -0.02, 0.145, -0.105 + i * 0.065, 0.12 - i * 0.02, 9e-3, 0.013);
  for (let i = 0; i < 3; i++) cyl2(p2, i === 1 ? "coral" : "teal", -0.07 + i * 0.07, 0.145, 0.15, 0.021, 0.012);
  box4(p2, "teal", 0.16, 0.06, -0.07, 0.035, 0.05, 0.13);
  return finished(p2);
}
function parcelAsset() {
  const p2 = new T12.Group();
  parcel(p2, 0, 0, 0, 0.48);
  for (let k = 0; k < 3; k++) box4(p2, "navy", 0.087, 0.387 - 0.014 * k, 0.204, 0.071 - k * 0.012, 6e-3, 6e-3);
  for (let x of [-0.12, 0.12]) cyl2(p2, "gold", x, 0.497, 0, 0.037, 0.028);
  box4(p2, "teal", -0.126, 0.147, 0.197, 0.133, 0.084, 0.013);
  box4(p2, "paper", -0.127, 0.157, 0.209, 0.097, 0.018, 5e-3);
  rod3(p2, "teal", [-0.12, 0.49, 0], [-0.12, 0.58, 0], 0.015);
  curve3(p2, "teal", [[-0.12, 0.57, 0], [0, 0.61, 0], [0.12, 0.57, 0]], 0.015);
  rod3(p2, "teal", [0.12, 0.57, 0], [0.12, 0.49, 0], 0.015);
  return finished(p2);
}
function kettle() {
  const p2 = new T12.Group();
  ball2(p2, "coral", 0, 0.22, 0, 0.25, 1, 0.8, 1);
  cyl2(p2, "gold", 0, 0.39, 0, 0.14, 0.045);
  ball2(p2, "teal", 0, 0.45, 0, 0.06, 0.9, 0.7, 0.9);
  curve3(p2, "gold", [[-0.19, 0.22, 0], [-0.38, 0.28, 0], [-0.36, 0.45, 0], [-0.19, 0.41, 0]], 0.032);
  curve3(p2, "coral", [[0.17, 0.19, 0], [0.33, 0.26, 0], [0.4, 0.37, 0]], 0.06);
  ring2(p2, "gold", 0.4, 0.37, 0, 0.06, 0.013, 0.3, Math.PI / 2);
  return finished(p2);
}
function headphones() {
  const p2 = new T12.Group();
  curve3(p2, "navy", [[-0.17, 0.1, 0], [-0.22, 0.35, 0], [0, 0.53, 0], [0.22, 0.35, 0], [0.17, 0.1, 0]], 0.035);
  curve3(p2, "teal", [[-0.18, 0.31, 0], [0, 0.48, 0], [0.18, 0.31, 0]], 0.04);
  for (const x of [-0.18, 0.18]) {
    ball2(p2, "navy", x, 0.14, 0, 0.1, 0.7, 1.25, 1);
    ball2(p2, "coral", x, 0.14, 0.055, 0.085, 0.65, 1, 0.55);
    ring2(p2, "gold", x, 0.14, 0.09, 0.05, 0.012);
  }
  return finished(p2);
}
function lantern2() {
  const p2 = new T12.Group();
  for (let y of [0.13, 0.228, 0.401]) ring2(p2, "gold", 0, y, 0, 0.153, 9e-3, Math.PI / 2);
  cyl2(p2, "navy", 0, 0.055, 0, 0.19, 0.11);
  cyl2(p2, "cream", 0, 0.27, 0, 0.145, 0.36);
  cyl2(p2, "teal", 0, 0.48, 0, 0.21, 0.1, 0.08);
  for (let i = 0; i < 6; i++) {
    const a3 = i * Math.PI / 3;
    rod3(p2, "gold", [Math.cos(a3) * 0.15, 0.1, Math.sin(a3) * 0.15], [Math.cos(a3) * 0.15, 0.45, Math.sin(a3) * 0.15], 0.012);
  }
  ring2(p2, "gold", 0, 0.6, 0, 0.1, 0.017);
  return finished(p2);
}
function watering() {
  const p2 = new T12.Group();
  for (let y of [0.053, 0.107, 0.295]) ring2(p2, "cream", 0, y, 0, 0.196, 9e-3, Math.PI / 2);
  cyl2(p2, "aqua", 0, 0.2, 0, 0.2, 0.37, 0.19);
  cyl2(p2, "teal", 0, 0.392, 0, 0.16, 0.03);
  curve3(p2, "gold", [[-0.15, 0.15, 0], [-0.35, 0.2, 0], [-0.32, 0.46, 0], [-0.14, 0.43, 0]], 0.025);
  rod3(p2, "aqua", [0.15, 0.15, 0], [0.46, 0.38, 0], 0.045);
  const m = cyl2(p2, "gold", 0.48, 0.4, 0, 0.085, 0.04);
  m.rotation.z = -0.95;
  for (let i = 0; i < 4; i++) ball2(p2, "navy", 0.49 + i * 0.012, 0.426 - i * 0.014, 0.035, 6e-3);
  return finished(p2);
}
function tote() {
  const p2 = new T12.Group();
  for (let j of [-1, 1]) for (let i = 0; i < 13; i++) box4(p2, "wood", j * 0.149, 0.028 + 0.029 * i, 0.081, 5e-3, 0.017, 5e-3);
  box4(p2, "cream", 0, 0.2, 0, 0.34, 0.4, 0.16);
  box4(p2, "teal", 0, 0.2, 0.086, 0.23, 0.24, 0.015);
  rod3(p2, "gold", [0.035, 0.16, 0.105], [0.035, 0.28, 0.105], 0.01);
  rod3(p2, "gold", [0.035, 0.28, 0.105], [0.09, 0.265, 0.105], 0.01);
  ball2(p2, "cream", 5e-3, 0.16, 0.108, 0.028, 1.3, 0.8, 0.3);
  for (const z of [-0.055, 0.055]) curve3(p2, "coral", [[-0.12, 0.39, z], [-0.1, 0.58, z], [0.1, 0.58, z], [0.12, 0.39, z]], 0.015);
  return finished(p2);
}
var markets = [
  { id: "m_leafbook", name: "\u8449\u97F3\u66F8\u623F", category: "\u5E02\u3068\u66AE\u3089\u3057", make: shopBooks },
  { id: "m_citruscafe", name: "\u67D1\u6A58\u8336\u5C4B", category: "\u5E02\u3068\u66AE\u3089\u3057", make: cafe },
  { id: "m_tunestudio", name: "\u97F3\u306E\u4FEE\u7406\u820E", category: "\u5E02\u3068\u66AE\u3089\u3057", make: repair },
  { id: "m_ribbonwear", name: "\u98A8\u8863\u6D0B\u54C1\u5E97", category: "\u5E02\u3068\u66AE\u3089\u3057", make: boutique },
  { id: "m_airpost", name: "\u98A8\u5F85\u90F5\u4FBF\u5C40", category: "\u5E02\u3068\u66AE\u3089\u3057", make: post2 },
  { id: "m_marimba", name: "\u6E2F\u306E\u6728\u7434", category: "\u5E02\u3068\u66AE\u3089\u3057", make: marimba },
  { id: "m_drum", name: "\u7D50\u3073\u592A\u9F13", category: "\u5E02\u3068\u66AE\u3089\u3057", make: drum2 },
  { id: "m_piano", name: "\u9752\u3044\u7E26\u30D4\u30A2\u30CE", category: "\u5E02\u3068\u66AE\u3089\u3057", make: piano },
  { id: "m_harp", name: "\u5E06\u306E\u7AEA\u7434", category: "\u5E02\u3068\u66AE\u3089\u3057", make: harp },
  { id: "m_chime", name: "\u6F6E\u98A8\u30C1\u30E3\u30A4\u30E0", category: "\u5E02\u3068\u66AE\u3089\u3057", make: chime },
  { id: "m_bench", name: "\u6CE2\u7E01\u30D9\u30F3\u30C1", category: "\u5E02\u3068\u66AE\u3089\u3057", make: bench },
  { id: "m_cafeseat", name: "\u8A9E\u3089\u3044\u306E\u5353", category: "\u5E02\u3068\u66AE\u3089\u3057", make: cafeSet },
  { id: "m_treepot", name: "\u5B9F\u308A\u306E\u9262\u6728", category: "\u5E02\u3068\u66AE\u3089\u3057", make: tree },
  { id: "m_bookshelf", name: "\u8857\u89D2\u672C\u68DA", category: "\u5E02\u3068\u66AE\u3089\u3057", make: bookcase },
  { id: "m_computer", name: "\u8857\u306E\u6848\u5185\u673A", category: "\u5E02\u3068\u66AE\u3089\u3057", make: desk },
  { id: "m_watch", name: "\u6F6E\u6642\u8155\u6642\u8A08", category: "\u5E02\u3068\u66AE\u3089\u3057", make: watch },
  { id: "m_terminal", name: "\u643A\u5E2F\u6848\u5185\u7AEF\u672B", category: "\u5E02\u3068\u66AE\u3089\u3057", make: terminal },
  { id: "m_parcel", name: "\u624B\u63D0\u3052\u5C0F\u5305", category: "\u5E02\u3068\u66AE\u3089\u3057", make: parcelAsset },
  { id: "m_kettle", name: "\u73CA\u745A\u306E\u8336\u74F6", category: "\u5E02\u3068\u66AE\u3089\u3057", make: kettle },
  { id: "m_headphones", name: "\u97F3\u6B69\u304D\u30D8\u30C3\u30C9\u30DB\u30F3", category: "\u5E02\u3068\u66AE\u3089\u3057", make: headphones },
  { id: "m_lantern", name: "\u98A8\u898B\u30E9\u30F3\u30BF\u30F3", category: "\u5E02\u3068\u66AE\u3089\u3057", make: lantern2 },
  { id: "m_watercan", name: "\u8449\u80B2\u3066\u3058\u3087\u3046\u308D", category: "\u5E02\u3068\u66AE\u3089\u3057", make: watering },
  { id: "m_tote", name: "\u97F3\u7B26\u30C8\u30FC\u30C8", category: "\u5E02\u3068\u66AE\u3089\u3057", make: tote }
];

// ../footfall/studio/world.mjs
var seed = 778;
function rand() {
  seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
  return seed / 4294967296;
}
var extra = [{ name: "\u7A7A\u3092\u6E21\u308B\u97F3\u306E\u7C92", id: "seeds", category: "\u7A7A\u3068\u822A\u8DEF", make: () => {
  let g = group3();
  seed = 183;
  for (let i = 0; i < 1600; i++) {
    let a3 = rand() * tau4, r2 = 23 + rand() * 16, y = 10 * sin4(3 * a3) + cos4(a3 * 5) * 2 + rand() ** 3 * 7, s2 = 0.047 + rand() ** 3 * 0.19;
    if (sin4(a3) < 0.72 && !(cos4(a3) > 0.61 && sin4(a3) < 0.01)) box3(g, hues[i % 8], cos4(a3) * r2, y, sin4(a3) * r2, s2, s2 * 1.7, s2, rand() * 3, rand() * pi7);
  }
  return g;
} }];
var catalog = [...architecture, ...air, ...district, ...markets, ...residents, ...extra];
var finish3 = new T13.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0 });

// ../footfall/studio/atlas.mjs
var { nav: nav9, ink: ink10, white: white10, teal: teal10, blue: blue10, red: red10, coral: coral7, pink: pink7, gold: gold11, lemon: lemon8, mint: mint8, plum: plum8, green: green8, ice: ice9, orange: orange8 } = C5;
var themes = [
  ["\u98A8\u8ECA\u6E2F", "\u98A8\u306E\u56DE\u5ECA", 16736321, 16757805],
  ["\u5929\u6587\u53F0", "\u661F\u306E\u8ECC\u9053", 6768093, 1621478],
  ["\u679C\u6A39\u5712", "\u7A7A\u306E\u679C\u5B9F", 39289, 15191040],
  ["\u6C34\u706F\u53F0", "\u6F6E\u306E\u706F", 555471, 840387],
  ["\u82B1\u5E02\u5834", "\u82B1\u306E\u5927\u6642\u8A08", 16005251, 16750697],
  ["\u97F3\u697D\u5802", "\u5927\u304D\u306A\u7AEA\u7434", 14635570, 16763171],
  ["\u56F3\u66F8\u306E\u5854", "\u7A7A\u306E\u66F8\u5EAB", 2839737, 16344403],
  ["\u74B0\u72B6\u99C5", "\u7A7A\u306E\u5217\u8ECA", 758686, 7785284],
  ["\u6C34\u6676\u8857", "\u5149\u306E\u7D50\u6676", 8802778, 16414651],
  ["\u5E06\u8239\u6E2F", "\u661F\u6E21\u308A\u306E\u8239", 16025113, 2856682]
];
var adjectives = "\u967D\u3060\u307E\u308A \u591C\u660E\u3051 \u661F\u964D\u308A \u5357\u98A8 \u82E5\u8449 \u96F2\u9593 \u521D\u96EA \u671D\u51EA \u6728\u6F0F\u308C\u65E5 \u590F\u81F3 \u9280\u6CB3 \u65E5\u548C \u5915\u6620\u3048 \u51EA\u5F85\u3061 \u9752\u7A7A \u96E8\u4E0A\u304C\u308A \u5F57\u661F \u98A8\u898B \u7389\u97FF \u5915\u6708 \u6625\u98A8 \u73B2\u74CF \u6E80\u6708 \u9752\u5D50 \u767D\u6CE2 \u6F6E\u9A12 \u5C71\u5439 \u3072\u3070\u308A \u6D41\u661F \u85E4\u8272 \u5929\u306E\u5DDD \u9732\u8349 \u68EE\u5F71 \u5BB5\u5F85\u3061 \u305D\u3088\u98A8 \u6C34\u93E1 \u3072\u307E\u308F\u308A \u9060\u96F7 \u831C \u65E5\u8F2A \u6F84\u7A7A \u4E03\u8272 \u8584\u660E \u661F\u5C51 \u9752\u8449 \u304B\u3052\u308D\u3046 \u6CE2\u97F3 \u91D1\u7CF8 \u7D05\u8449 \u5F7C\u65B9".split(" ");
var v2 = (...x) => new T14.Vector3(...x);
var rot = v2(0, 1, 0);
function rng2(i) {
  let a3 = (i + 1) * 8387;
  return () => {
    a3 = Math.imul(1664525, a3) + 1013904223 >>> 0;
    return a3 / 4294967296;
  };
}
var districts = Array.from({ length: 500 }, (_, id) => {
  let n = rng2(id), a3 = id * 2.39996322973, r2 = 142 * Math.sqrt(id), kind = id * 7 % 10, zone = Math.floor(id / 10);
  let center = v2(Math.cos(a3) * r2, id ? (Math.sin(a3 * 2.2) * 103 + (n() - 0.5) * 94) * (1 - Math.exp(-id * 0.16)) : 0, Math.sin(a3) * r2);
  return { id, kind, zone, center, yaw: id ? n() * tau4 : 0, scale: id ? 0.91 + n() * 0.185 : 1, name: id ? adjectives[zone] + "\u306E" + themes[kind][0] : "\u98A8\u5F85\u3061\u5E83\u5834", accent: themes[kind][2], second: themes[kind][3], height: 0.86 + n() * 0.52 };
});

// ../footfall/studio/post-office.mjs
var languages = Object.freeze(["ja", "en", "ko", "zh", "es", "fr", "de", "pt"]);
var limits = Object.freeze({ window: 7e3, burst: 4, period: 4e4, quota: 12, repeat: 12e3, max: 200 });
var unsafe = /\p{Cf}|\p{M}|\s+/gu;
var normal2 = (s2) => s2.normalize("NFKC").toLowerCase();
function fingerprint(raw2) {
  return normal2(raw2).normalize("NFD").replace(unsafe, "").replace(/[\p{P}\u200c\u200d]+/gu, "") || normal2(raw2).replace(unsafe, "");
}

// ../footfall/studio/phrasebook.mjs
var rows = `\u3053\u3093\u306B\u3061\u306F\uFF01|Hello!|\uC548\uB155\uD558\uC138\uC694!|\u4F60\u597D\uFF01|\xA1Hola!|Bonjour !|Hallo!|Ol\xE1!
\u4E00\u7DD2\u306B\u98DB\u307C\u3046|Let's fly together!|\uAC19\uC774 \uB0A0\uC544\uC694!|\u4E00\u8D77\u98DE\u5427\uFF01|\xA1Volemos juntos!|Volons ensemble !|Lass uns zusammen fliegen!|Vamos voar juntos!
\u3042\u308A\u304C\u3068\u3046\uFF01|Thank you!|\uACE0\uB9C8\uC6CC\uC694!|\u8C22\u8C22\uFF01|\xA1Gracias!|Merci !|Danke!|Obrigado!
\u306F\u3058\u3081\u307E\u3057\u3066\uFF01|Nice to meet you!|\uBC18\uAC00\uC6CC\uC694!|\u5F88\u9AD8\u5174\u8BA4\u8BC6\u4F60\uFF01|\xA1Mucho gusto!|Enchant\xE9 !|Freut mich!|Prazer em conhecer voc\xEA!
\u304A\u306F\u3088\u3046\uFF01|Good morning!|\uC88B\uC740 \uC544\uCE68\uC774\uC5D0\uC694!|\u65E9\u4E0A\u597D\uFF01|\xA1Buenos d\xEDas!|Bonjour tout le monde !|Guten Morgen!|Bom dia!
\u3053\u3093\u3070\u3093\u306F\uFF01|Good evening!|\uC88B\uC740 \uC800\uB141\uC774\uC5D0\uC694!|\u665A\u4E0A\u597D\uFF01|\xA1Buenas noches!|Bonsoir !|Guten Abend!|Boa noite!
\u304A\u3084\u3059\u307F\u306A\u3055\u3044|Good night!|\uC798 \uC790\uC694!|\u665A\u5B89\uFF01|\xA1Que descanses!|Bonne nuit !|Gute Nacht!|Durma bem!
\u307E\u305F\u306D\uFF01|See you!|\uB610 \uB9CC\uB098\uC694!|\u518D\u89C1\uFF01|\xA1Hasta luego!|\xC0 bient\xF4t !|Bis bald!|At\xE9 mais!
\u3069\u3046\u3044\u305F\u3057\u307E\u3057\u3066|You're welcome!|\uCC9C\uB9CC\uC5D0\uC694!|\u4E0D\u5BA2\u6C14\uFF01|\xA1De nada!|De rien !|Gern geschehen!|De nada!
\u3054\u3081\u3093\u306A\u3055\u3044|I'm sorry.|\uBBF8\uC548\uD574\uC694.|\u5BF9\u4E0D\u8D77\u3002|Lo siento.|D\xE9sol\xE9.|Tut mir leid.|Desculpe.
\u5927\u4E08\u592B\u3060\u3088|It's okay.|\uAD1C\uCC2E\uC544\uC694.|\u6CA1\u5173\u7CFB\u3002|No pasa nada.|Pas de probl\xE8me.|Kein Problem.|Tudo bem.
\u306F\u3044\uFF01|Yes!|\uB124!|\u662F\u7684\uFF01|\xA1S\xED!|Oui !|Ja!|Sim!
\u3044\u3044\u3048|No.|\uC544\uB2C8\uC694.|\u4E0D\u662F\u3002|No, gracias.|Non.|Nein.|N\xE3o.
\u3044\u3044\u306D\uFF01|Sounds good!|\uC88B\uC544\uC694!|\u597D\u554A\uFF01|\xA1Me parece bien!|Bonne id\xE9e !|Klingt gut!|Boa ideia!
\u3059\u3054\u3044\uFF01|Amazing!|\uB300\uB2E8\uD574\uC694!|\u592A\u68D2\u4E86\uFF01|\xA1Incre\xEDble!|Incroyable !|Unglaublich!|Incr\xEDvel!
\u304D\u308C\u3044\u3060\u306D|It's beautiful!|\uC815\uB9D0 \uC544\uB984\uB2E4\uC6CC\uC694!|\u771F\u7F8E\u554A\uFF01|\xA1Qu\xE9 bonito!|C'est beau !|Wie sch\xF6n!|Que lindo!
\u304A\u3081\u3067\u3068\u3046\uFF01|Congratulations!|\uCD95\uD558\uD574\uC694!|\u606D\u559C\uFF01|\xA1Felicidades!|Bravo !|Gl\xFCckwunsch!|Parab\xE9ns!
\u3044\u3044\u65C5\u3092\uFF01|Have a good trip!|\uC990\uAC70\uC6B4 \uC5EC\uD589 \uB418\uC138\uC694!|\u65C5\u9014\u6109\u5FEB\uFF01|\xA1Buen viaje!|Bon voyage !|Gute Reise!|Boa viagem!
\u3069\u3053\u306B\u3044\u308B\uFF1F|Where are you?|\uC5B4\uB514\uC5D0 \uC788\uC5B4\uC694?|\u4F60\u5728\u54EA\u91CC\uFF1F|\xBFD\xF3nde est\xE1s?|O\xF9 es-tu ?|Wo bist du?|Onde voc\xEA est\xE1?
\u4E00\u7DD2\u306B\u904A\u307C\u3046|Let's play together!|\uAC19\uC774 \uB180\uC544\uC694!|\u4E00\u8D77\u73A9\u5427\uFF01|\xA1Juguemos juntos!|Jouons ensemble !|Lass uns zusammen spielen!|Vamos jogar juntos!
\u3061\u3087\u3063\u3068\u5F85\u3063\u3066|Wait a moment.|\uC7A0\uAE50\uB9CC \uAE30\uB2E4\uB824 \uC8FC\uC138\uC694.|\u7B49\u4E00\u4E0B\u3002|Espera un momento.|Attends un instant.|Warte kurz.|Espere um pouco.
\u4ECA\u884C\u304F\u3088|I'm on my way.|\uC9C0\uAE08 \uAC08\uAC8C\uC694.|\u6211\u8FD9\u5C31\u6765\u3002|Ya voy.|J'arrive.|Ich komme schon.|J\xE1 estou indo.
\u3053\u3053\u306B\u3044\u308B\u3088|I'm here.|\uC5EC\uAE30 \uC788\uC5B4\uC694.|\u6211\u5728\u8FD9\u91CC\u3002|Estoy aqu\xED.|Je suis ici.|Ich bin hier.|Estou aqui.
\u3064\u3044\u3066\u304D\u3066|Follow me!|\uB530\uB77C\uC624\uC138\uC694!|\u8DDF\u6211\u6765\uFF01|\xA1S\xEDgueme!|Suis-moi !|Folge mir!|Venha comigo!
\u624B\u4F1D\u3063\u3066\u304F\u3060\u3055\u3044|Can you help me?|\uB3C4\uC640\uC8FC\uC138\uC694.|\u8BF7\u5E2E\u5E2E\u6211\u3002|\xBFMe ayudas?|Peux-tu m'aider ?|Kannst du mir helfen?|Pode me ajudar?
\u4E00\u7DD2\u306B\u884C\u3053\u3046|Let's go together!|\uAC19\uC774 \uAC00\uC694!|\u4E00\u8D77\u53BB\u5427\uFF01|\xA1Vamos juntos!|Allons-y ensemble !|Gehen wir zusammen!|Vamos juntos!
\u6E96\u5099\u3067\u304D\u305F\u3088|I'm ready!|\uC900\uBE44\uB410\uC5B4\uC694!|\u6211\u51C6\u5907\u597D\u4E86\uFF01|\xA1Ya estoy listo!|Je suis pr\xEAt !|Ich bin bereit!|Estou pronto!
\u3082\u3046\u4E00\u56DE\uFF01|One more time!|\uD55C \uBC88 \uB354\uC694!|\u518D\u6765\u4E00\u6B21\uFF01|\xA1Otra vez!|Encore une fois !|Noch einmal!|Mais uma vez!
\u4EA4\u6D41\u5E83\u5834\u3067\u4F1A\u304A\u3046|Meet me in the plaza.|\uAD50\uB958 \uAD11\uC7A5\uC5D0\uC11C \uB9CC\uB098\uC694.|\u5728\u4EA4\u6D41\u5E7F\u573A\u89C1\u5427\u3002|Nos vemos en la plaza.|On se retrouve sur la place.|Wir treffen uns auf dem Platz.|Encontre-me na pra\xE7a.
\u6E2F\u306B\u623B\u308D\u3046|Let's head back to the harbor.|\uD56D\uAD6C\uB85C \uB3CC\uC544\uAC00\uC694.|\u56DE\u6E2F\u53E3\u5427\u3002|Volvamos al puerto.|Retournons au port.|Zur\xFCck zum Hafen!|Vamos voltar ao porto.
\u82B1\u5E02\u5834\u306B\u884C\u3053\u3046|Let's go to the flower market.|\uAF43\uC2DC\uC7A5\uC5D0 \uAC00\uC694.|\u53BB\u82B1\u5E02\u5427\u3002|Vamos al mercado de flores.|Allons au march\xE9 aux fleurs.|Gehen wir zum Blumenmarkt.|Vamos ao mercado de flores.
\u5217\u8ECA\u306B\u4E57\u308D\u3046|Let's take the train.|\uAE30\uCC28\uB97C \uD0C0\uC694.|\u4E00\u8D77\u5750\u5217\u8F66\u5427\u3002|Tomemos el tren.|Prenons le train.|Nehmen wir den Zug.|Vamos de trem.
\u4E00\u7DD2\u306B\u6F14\u594F\u3057\u3088\u3046|Let's play music together!|\uD568\uAED8 \uC5F0\uC8FC\uD574\uC694!|\u4E00\u8D77\u6F14\u594F\u5427\uFF01|\xA1Toquemos m\xFAsica juntos!|Jouons de la musique ensemble !|Lass uns zusammen musizieren!|Vamos tocar juntos!
\u30D1\u30BA\u30EB\u3092\u89E3\u3053\u3046|Let's solve the puzzle.|\uD37C\uC990\uC744 \uD480\uC5B4\uC694.|\u4E00\u8D77\u89E3\u8C1C\u5427\u3002|Resolvamos el puzle.|R\xE9solvons l'\xE9nigme.|L\xF6sen wir das R\xE4tsel.|Vamos resolver o quebra-cabe\xE7a.
\u5915\u713C\u3051\u3092\u898B\u306B\u884C\u3053\u3046|Let's watch the sunset.|\uB178\uC744\uC744 \uBCF4\uB7EC \uAC00\uC694.|\u53BB\u770B\u665A\u971E\u5427\u3002|Veamos la puesta de sol.|Allons voir le coucher du soleil.|Schauen wir uns den Sonnenuntergang an.|Vamos ver o p\xF4r do sol.
\u5199\u771F\u3092\u64AE\u308D\u3046|Let's take a picture.|\uC0AC\uC9C4\uC744 \uCC0D\uC5B4\uC694.|\u4E00\u8D77\u62CD\u7167\u5427\u3002|Hagamos una foto.|Prenons une photo.|Machen wir ein Foto.|Vamos tirar uma foto.
\u3053\u306E\u8857\u304C\u597D\u304D\uFF01|I love this town!|\uC774 \uB9C8\uC744\uC774 \uC88B\uC544\uC694!|\u6211\u559C\u6B22\u8FD9\u5EA7\u57CE\u5E02\uFF01|\xA1Me encanta esta ciudad!|J'adore cette ville !|Ich liebe diese Stadt!|Eu adoro esta cidade!
\u5927\u98A8\u8ECA\u304C\u898B\u3048\u308B\u3088|I can see the giant windmill.|\uCEE4\uB2E4\uB780 \uD48D\uCC28\uAC00 \uBCF4\uC5EC\uC694.|\u6211\u770B\u5230\u5927\u98CE\u8F66\u4E86\u3002|Veo el gran molino.|Je vois le grand moulin.|Ich sehe die gro\xDFe Windm\xFChle.|Estou vendo o grande moinho.
\u8FF7\u3063\u3061\u3083\u3063\u305F|I'm lost.|\uAE38\uC744 \uC783\uC5C8\uC5B4\uC694.|\u6211\u8FF7\u8DEF\u4E86\u3002|Me he perdido.|Je me suis perdu.|Ich habe mich verlaufen.|Estou perdido.
\u4F55\u8A9E\u3092\u8A71\u3057\u307E\u3059\u304B\uFF1F|What language do you speak?|\uC5B4\uB5A4 \uC5B8\uC5B4\uB97C \uD558\uC138\uC694?|\u4F60\u8BF4\u4EC0\u4E48\u8BED\u8A00\uFF1F|\xBFQu\xE9 idioma hablas?|Quelle langue parles-tu ?|Welche Sprache sprichst du?|Que idioma voc\xEA fala?
\u805E\u3053\u3048\u308B\uFF1F|Can you hear me?|\uB4E4\uB824\uC694?|\u4F60\u80FD\u542C\u89C1\u5417\uFF1F|\xBFMe oyes?|Tu m'entends ?|H\xF6rst du mich?|Est\xE1 me ouvindo?
\u307E\u305F\u660E\u65E5\uFF01|See you tomorrow!|\uB0B4\uC77C \uB9CC\uB098\uC694!|\u660E\u5929\u89C1\uFF01|\xA1Hasta ma\xF1ana!|\xC0 demain !|Bis morgen!|At\xE9 amanh\xE3!
\u3088\u3046\u3053\u305D\u3001\u98A8\u306E\u5927\u74B0\u6E2F\u3078\uFF01|Welcome to the Wind Harbor!|\uBC14\uB78C\uC758 \uD56D\uAD6C\uC5D0 \uC624\uC2E0 \uAC78 \uD658\uC601\uD569\uB2C8\uB2E4!|\u6B22\u8FCE\u6765\u5230\u98CE\u4E4B\u73AF\u6E2F\uFF01|\xA1Te damos la bienvenida al Puerto del Viento!|Bienvenue au port du vent !|Willkommen im Windhafen!|Boas-vindas ao Porto do Vento!
\u3053\u3053\u3067\u5F85\u3064\u306D|I'll wait here.|\uC5EC\uAE30\uC11C \uAE30\uB2E4\uB9B4\uAC8C\uC694.|\u6211\u5728\u8FD9\u91CC\u7B49\u4F60\u3002|Te espero aqu\xED.|Je t'attends ici.|Ich warte hier.|Vou esperar aqui.`.split("\n").map((row2) => row2.split("|"));
var phrases = rows.map((row2) => Object.fromEntries(languages.map((lang, i) => [lang, row2[i]])));
var lookup = /* @__PURE__ */ new Map();
for (const [i, values] of rows.entries()) for (const [j, raw2] of values.entries()) {
  if (!raw2 || values.length !== languages.length) throw Error("translation table row " + i);
  lookup.set(fingerprint(raw2), { i, src: languages[j] });
}
var alias = {
  ja: [[0, "\u3084\u3042", "\u3084\u3063\u307B\u30FC", "\u3053\u3093\u306B\u3061\u306F\u30FC", "\u3069\u3046\u3082", "\u3053\u3093\u306B\u3061\u308F"], [1, "\u3044\u3063\u3057\u3087\u306B\u98DB\u307C\u3046", "\u4E00\u7DD2\u306B\u98DB\u3073\u307E\u3057\u3087\u3046", "\u4E00\u7DD2\u306B\u98DB\u3070\u306A\u3044\uFF1F"], [2, "\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059", "\u3042\u308A\u304C\u3068", "\u3069\u3046\u3082\u3042\u308A\u304C\u3068\u3046"], [3, "\u3088\u308D\u3057\u304F", "\u3088\u308D\u3057\u304F\u304A\u9858\u3044\u3057\u307E\u3059", "\u521D\u3081\u307E\u3057\u3066"], [4, "\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059"], [6, "\u304A\u3084\u3059\u307F"], [7, "\u3055\u3088\u3046\u306A\u3089", "\u30D0\u30A4\u30D0\u30A4", "\u3058\u3083\u3042\u306D"], [11, "\u3046\u3093"], [13, "\u3044\u3044\u3088", "\u4E86\u89E3"], [14, "\u3059\u3054\u3044\u306D", "\u6700\u9AD8"], [15, "\u7DBA\u9E97\u3060\u306D", "\u304D\u308C\u3044", "\u7DBA\u9E97"], [18, "\u4ECA\u3069\u3053", "\u3069\u3053\u306B\u3044\u308B\u306E", "\u3069\u3053\u306B\u3044\u307E\u3059\u304B"], [19, "\u904A\u307C\u3046", "\u3044\u3063\u3057\u3087\u306B\u904A\u307C\u3046", "\u4E00\u7DD2\u306B\u904A\u3073\u307E\u305B\u3093\u304B"], [20, "\u5F85\u3063\u3066", "\u3061\u3087\u3063\u3068\u5F85\u3063\u3066\u304F\u3060\u3055\u3044"], [21, "\u4ECA\u884C\u304D\u307E\u3059"], [24, "\u52A9\u3051\u3066", "\u624B\u4F1D\u3063\u3066"], [29, "\u5927\u74B0\u6E2F\u306B\u623B\u308D\u3046"], [30, "\u82B1\u5E02\u5834\u3078\u884C\u3053\u3046"], [31, "\u96FB\u8ECA\u306B\u4E57\u308D\u3046"], [32, "\u5408\u594F\u3057\u3088\u3046"], [38, "\u9053\u306B\u8FF7\u3044\u307E\u3057\u305F"]],
  en: [[0, "hey", "hi", "hey there", "hello everyone", "hiya"], [1, "let's fly", "lets fly together"], [2, "thanks", "thank you very much", "thanks a lot", "thank you so much"], [7, "bye", "goodbye", "see you later"], [9, "sorry"], [11, "yeah"], [13, "okay", "ok", "sure", "great idea"], [14, "wow", "awesome", "great"], [15, "so beautiful", "beautiful"], [16, "congrats"], [19, "let's play", "play with me"], [20, "wait", "just a moment"], [21, "on my way", "omw"], [24, "help me", "please help", "help"], [26, "ready"], [27, "again"], [30, "let's go to the flower market together"], [32, "let's make music"], [38, "i am lost"]],
  ko: [[0, "\uC548\uB155"], [2, "\uAC10\uC0AC\uD569\uB2C8\uB2E4", "\uACE0\uB9C8\uC6CC"], [7, "\uC798 \uAC00"], [19, "\uAC19\uC774 \uB180\uC790"]],
  zh: [[0, "\u60A8\u597D", "\u5927\u5BB6\u597D"], [2, "\u8B1D\u8B1D", "\u8C22\u8C22\u4F60"], [7, "\u518D\u898B"], [19, "\u4E00\u8D77\u73A9\u5427"]],
  fr: [[0, "salut"], [2, "merci beaucoup"], [7, "au revoir"]],
  de: [[0, "guten tag"], [2, "vielen dank"]],
  pt: [[0, "oi"], [2, "obrigada"], [7, "tchau"]],
  es: [[2, "muchas gracias"], [7, "adi\xF3s"]]
};
for (const [src, sets] of Object.entries(alias)) for (const [i, ...names] of sets) for (const n of names) lookup.set(fingerprint(n), { i, src });

// ../footfall/studio/fairway.mjs
import * as T30 from "three";

// ../footfall/studio/rendezvous.mjs
import * as T19 from "three";

// ../footfall/studio/port-neighbours.mjs
import * as T18 from "three";

// ../footfall/studio/estuary.mjs
import * as T17 from "three";

// ../footfall/studio/archipelago.mjs
import * as T15 from "three";

// ../footfall/studio/sky-swarms.mjs
import * as T16 from "three";

// ../footfall/studio/estuary.mjs
var { milk: milk3, china, slate: slate2, teal: teal11, aqua: aqua2, gold: gold12, deep, coral: coral8 } = swatch;

// ../footfall/studio/port-neighbours.mjs
var { milk: milk4, china: china2, shade, slate: slate3, deep: deep2, marine: marine2, teal: teal12, aqua: aqua3, mist, gold: gold13, sun, coral: coral9, red: red11, blue: blue11 } = swatch;
var map = new Map([...catalog, ...craftBook, ...sculptures].map((q3) => [q3.id, q3]));

// ../footfall/studio/rendezvous.mjs
var a = 0.302;
var r = 342;
var h = 23.84;
var quayFoot = polar(r, h, a);

// ../footfall/studio/sky-people.mjs
import * as T20 from "three";
var home = Math.atan2(281, 878);
var visitors = [
  // radius, angle, height, m/s, resident, tint, size
  [732, home - 0.0174, 118.09, 2.96, 11, 2, 1.94],
  [716, home + 0.0336, 115.37, -3.56, 10, 8, 1.83],
  [692, home + 0.0631, 111.7, -3.68, 24, 1, 1.57],
  [663, home - 0.086, 117.8, 5.41, 20, 6, 2.14],
  [655, home - 0.103, 120.3, 5.54, 19, 0, 1.79],
  [625, home + 0.149, 138.41, -4.61, 27, 8, 2.21],
  [609, home + 0.156, 141.3, -4.25, 18, 11, 1.73],
  [996, 0.309 - 0.0221, 198.03, 3.32, 6, 2, 2.1],
  [983, 0.309 + 0.035, 191.04, -3.58, 7, 10, 1.99],
  [932, 0.294 - 0.054, 201.9, 3.48, 2, 6, 1.88],
  [945, 0.318 + 0.073, 184, -4.67, 23, 7, 1.72],
  [921, 0.325 + 0.083, 180, -4.51, 13, 1, 1.78],
  // Two local pilots wait on either side of the departure approach.
  [889, home - 0.0187, 145.6, 1, 2, 2, 3.17],
  [886, home + 0.021, 141.48, -1, 24, 9, 3.57],
  [858, home - 0.037, 141.5, 3.23, 10, 0, 1.91],
  [850, home + 0.046, 149.2, -4.18, 11, 8, 1.85],
  [965, 0.30875 - 97e-4, 166.6, 1, 7, 5, 2.73],
  [960, 0.30875 + 0.0118, 165.54, -1, 14, 3, 2.87]
];

// ../footfall/studio/keepsakes.mjs
import * as T21 from "three";
var v3 = new T21.Vector3();
var q2 = new T21.Quaternion();
var size = new T21.Vector3();
var mx = new T21.Matrix4();

// ../footfall/studio/sunclock.mjs
import * as T23 from "three";

// ../footfall/studio/rail-hall.mjs
var { milk: milk5, china: china3, shade: shade2, deep: deep3, marine: marine3, teal: teal13, mist: mist2, gold: gold14 } = swatch;

// ../footfall/studio/port-terraces.mjs
var decks = [[164, 22, 20], [201, 11, 21], [236, 2, 16], [269, -6, 10], [304, -12, 13]];
var { milk: milk6, china: china4, shade: shade3, slate: slate4, deep: deep4, marine: marine4, teal: teal14, aqua: aqua4, mist: mist3, gold: gold15, sun: sun2, red: red12, coral: coral10, blue: blue12 } = swatch;
var top = 11.265;
var first = 207.446;
var run = 0.302;
var rise = 9.01 / 43;
var steps = 44;
var transferFloor = (v4) => top - rise * Math.max(0, Math.min(steps, (v4 - first) / run));

// ../footfall/studio/market-day.mjs
import * as T22 from "three";
var { milk: milk7, china: china5, shade: shade4, marine: marine5, deep: deep5, teal: teal15, gold: gold16, mist: mist4 } = swatch;
var stalls = [
  { id: 2, name: "\u82B1\u5E02\u5834", en: "FLOWER MARKET", color: "#d63468" },
  { id: 1, name: "\u74B0\u72B6\u99C5", en: "SKY RAILWAY", color: "#007d8b" },
  { id: 7, name: "\u5E06\u8239\u6E2F", en: "AIRSHIP PIER", color: "#ba5817" },
  { id: 8, name: "\u56F3\u66F8\u306E\u5854", en: "BOOK & LETTER", color: "#4a56b9" }
];
function eachShop(put) {
  for (let j = -1; j <= 3; j++) {
    const a3 = j * tau / 24 + 0.025, start = a3 + 0.016, end = a3 + tau / 24 - 0.018;
    const w = (end - start) * 199 / 11;
    for (let k = 0; k < 11; k++) {
      const q3 = start + (end - start) * (k + 0.5) / 11, kind = ((k / 3 | 0) + j + 3) % 4;
      put({ q: q3, w, kind, j, k });
    }
  }
}
var signs = [];
eachShop(({ q: q3, k, kind }) => {
  if (k === 0 || k === 5 || k === 9) signs.push({ a: q3 - 95e-4, ...stalls[kind] });
});
var streetLamps = [];
for (let j = -1; j <= 3; j++) for (let k = 0; k < 5; k++) {
  const a3 = j * tau / 24 + 0.026 + 0.049 * k;
  if (Math.abs((a3 + pi / 6) % (pi / 6) - pi / 12) >= 0.038) streetLamps.push({ j, k, a: a3 });
}

// ../footfall/studio/sunclock.mjs
var palette = [
  // top, sky, horizon, floor, under, fog, key, skylight, bounce, strength
  [7588333, 13234175, 16776957, 15004925, 10278125, 16055295, 16773335, 16776447, 12439534, 1.86, 2.25],
  [4802434, 16683909, 16769196, 16427142, 9463202, 16762017, 16757607, 16761271, 9602262, 2.71, 1.97],
  [527152, 1782134, 6769048, 1848433, 529975, 4341125, 9363195, 7972591, 9921731, 1.82, 1.52]
].map((r2) => r2.map((c, j) => j < 9 ? new T23.Color(c) : c));
var common = "uniform vec3 zen,highSky,lowSky,below,abyss;uniform float night,dusk,seconds;\n";
var skyFragment = common + `
varying vec3 ray;
void main(){
 vec3 d=normalize(ray);
 float h=d.y+.055;
 float rim=exp(-abs(h)*9.);
 vec3 sky=mix(lowSky,highSky,smoothstep(-.025,.315,h));
 sky=mix(sky,zen,smoothstep(.16,.82,h));
 vec3 sea=mix(abyss,below,smoothstep(-.98,-.21,h));
 vec3 col=mix(sea,sky,smoothstep(-.33,.002,h));
 vec3 sun=normalize(vec3(-.833,.086,-.721));
 float light=max(0.,dot(sun,d));
 float sz=distance(d,sun);
 col+=vec3(1.,.544,.212)*(.68*pow(light,25.)+.23*pow(light,4.))*dusk;
 col+=vec3(1.,.902,.594)*dusk*(1.-smoothstep(.040,.041,sz));
 col+=vec3(.26,.14,.08)*(1.-dusk-night)*pow(light,6.);
 col+=vec3(.11,.072,.13)*rim*dusk;
 vec3 axis=normalize(vec3(.29,.28,-.93));
 float lunar=distance(axis,d);
 float shadowEdge=distance(normalize(axis+vec3(.013,.013,0.0)),d);
 float disk=(1.-smoothstep(.034,.0348,lunar))*smoothstep(.030,.031,shadowEdge);
 col+=night*vec3(.57,.835,1.)*(disk*1.3+.22*exp(-12.*lunar)+.14*exp(-4.*lunar*lunar*96.));
 float ribbon=d.y+.071+.172*sin(d.x*4.7+d.z*2.+seconds*.022);
 float skyBand=exp(-abs(ribbon)*15.)+exp(-abs(ribbon-.133)*24.)*.22;
 col+=vec3(.006,.044,.068)*skyBand*night;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.0058388))))-.5;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=grain/320.;
}`;

// ../footfall/studio/sail-hall.mjs
import * as T24 from "three";
var { milk: milk8, china: china6, deep: deep6, teal: teal16, aqua: aqua5, mist: mist5, gold: gold17, sun: sun3, coral: coral11, marine: marine6 } = swatch;

// ../footfall/studio/wind-sky.mjs
import * as T25 from "three";
var { milk: milk9, china: china7, shade: shade5, slate: slate5, deep: deep7, marine: marine7, teal: teal17, aqua: aqua6, mist: mist6, gold: gold18, sun: sun4, red: red13, coral: coral12, blue: blue13 } = swatch;

// ../footfall/studio/terminal.mjs
import * as T26 from "three";
var { milk: milk10, china: china8, shade: shade6, slate: slate6, deep: deep8, marine: marine8, teal: teal18, aqua: aqua7, mist: mist7, gold: gold19, sun: sun5, red: red14, coral: coral13, blue: blue14 } = swatch;
var signs2 = stalls.map(({ id, name, en, color }) => [String(id + 1).padStart(3, "0"), name, en, color]);

// ../footfall/studio/sky-traffic.mjs
import * as T27 from "three";
var { milk: milk11, china: china9, shade: shade7, slate: slate7, deep: deep9, marine: marine9, teal: teal19, aqua: aqua8, mist: mist8, gold: gold20, sun: sun6, red: red15, coral: coral14, blue: blue15 } = swatch;

// ../footfall/studio/port-carving.mjs
import * as T28 from "three";
var { milk: milk12, china: china10, shade: shade8, slate: slate8, deep: deep10, marine: marine10, teal: teal20, aqua: aqua9, mist: mist9, gold: gold21, sun: sun7, red: red16, coral: coral15, blue: blue16 } = swatch;

// ../footfall/studio/skyport.mjs
import * as T29 from "three";

// ../footfall/studio/fairway.mjs
var { sin: S4, cos: C7, PI: pi10, hypot: hypot6, max: max9, min: min9 } = Math;
var tau5 = 2 * pi10;

// ../footfall/studio/sky-arrival.mjs
var up3 = V(0, 1, 0);

// ../footfall/studio/overflight.mjs
import * as T32 from "three";
var { floor: floor3, ceil: ceil2, min: min10, max: max10, hypot: hypot7, sqrt: sqrt3, cos: cos8, PI: pi11 } = Math;

// ../footfall/studio/footpaths.mjs
var { cos: cos9, sin: sin8, atan2: atan24, hypot: hypot8, abs: abs8, round: round3, max: max11, min: min11, PI: pi12 } = Math;
var step2 = pi12 / 6;
var bridgeAngle = step2 / 2;
var clamp = (x, a3, b3) => max11(a3, min11(b3, x));
var ramp2 = (x, a3, b3, c, d) => c + (d - c) * clamp((x - a3) / (b3 - a3), 0, 1);
var sq = (x) => x * x;
var stopsOnFoot = [
  { key: "market", name: "\u5E02\u5834\u901A\u308A", note: "\u7B2C\u4E8C\u56DE\u5ECA", a: 0.37033, r: 204.49, yaw: -pi12 / 2 - 0.37033 + 0.126, pitch: 0.067 },
  { key: "bridge", name: "\u98A8\u898B\u6A4B", note: "\u6642\u8A08\u306E\u30A2\u30FC\u30C1", a: bridgeAngle, r: 248.45, yaw: -bridgeAngle, pitch: 0.225 },
  { key: "trains", name: "\u7A7A\u4E2D\u6B69\u5ECA", note: "\u5217\u8ECA\u306E\u4E0A", a: bridgeAngle, r: 268.24, yaw: pi12 / 2 - bridgeAngle - 0.16, pitch: -0.17 },
  { key: "terrace", name: "\u5916\u306E\u56DE\u5ECA", note: "\u96F2\u6D77\u3092\u898B\u6E21\u3059", a: bridgeAngle + 0.08, r: 306.05, yaw: -pi12 / 2 - bridgeAngle - 0.08 + 0.026, pitch: 0.16 }
];
var points = [];
eachShop(({ q: q3, k, kind }) => {
  if (k === 0 || k === 5 || k === 9) {
    const a3 = q3 - 95e-4;
    points.push({ ...stalls[kind], x: 202.66 * sin8(a3), z: 202.66 * cos9(a3), a: a3 });
  }
});
var lamps = streetLamps.map(({ a: a3 }, i) => ({ s: sin8(a3), c: cos9(a3), planter: i % 3 !== 2 }));
var mascots = [-0.272, -0.201, -0.117, -0.05, -0.014, 0.05, 0.122, 0.209].map((h2) => [202.03 * sin8(0.318 + h2), 202.03 * cos9(0.318 + h2)]);
function portPaths() {
  const rings2 = [1, 2, 4].map((i, n) => ({ r: decks[i][0], y: decks[i][1] + 0.26, ext: n ? 4.2 : 6.4 }));
  const spokes = Array.from({ length: 12 }, (_, i) => {
    let a3 = bridgeAngle + step2 * i;
    return { a: a3, s: sin8(a3), c: cos9(a3) };
  });
  function ground(x, z) {
    const r2 = hypot8(x, z);
    if (r2 < 202.18 || r2 > 307.55) return null;
    const a3 = atan24(x, z);
    if (r2 < 206.79) {
      if (r2 < 203.61) {
        for (const [u3, v5] of mascots) if (sq(x - u3) + sq(z - v5) < 1.4) return null;
      }
      if (r2 > 205.07 && a3 > -0.28 && a3 < 1.11) {
        for (const l of lamps) {
          const u3 = l.c * x - l.s * z;
          if (u3 < -1.85 || u3 > 0.52) continue;
          const v5 = l.s * x + l.c * z;
          if (u3 * u3 + sq(v5 - 207) < 0.24 || l.planter && abs8(1.24 + u3) < 0.535 && v5 > 205.54) return null;
        }
      }
      return rings2[0].y;
    }
    if (r2 >= 236.63 && r2 <= 239.56) {
      if (abs8(a3 - bridgeAngle) < 0.036) {
        const u3 = x * spokes[0].c - z * spokes[0].s, v5 = x * spokes[0].s + z * spokes[0].c;
        if (sq(abs8(u3) - 5.73) + sq(v5 - 236.49) < 0.49 ** 2) return null;
      }
      return rings2[1].y;
    }
    if (r2 >= 304.64 && r2 <= 307.55) return rings2[2].y;
    const spoke2 = spokes[(round3((a3 - bridgeAngle) / step2) + 12) % 12];
    const u2 = abs8(x * spoke2.c - z * spoke2.s), v4 = x * spoke2.s + z * spoke2.c;
    if (v4 < 206.56 || u2 > 5.36) return null;
    if (v4 < 220.74) return u2 > 5.11 ? null : transferFloor(v4);
    if (v4 < 236.73) {
      if (u2 > 3.03) return null;
      return ramp2(v4, 220.74, 221.2, 2.065, 1.97) + ramp2(v4, 228, 228.56, 0, 0.298);
    }
    if (v4 < 249.45) return v4 >= 249.157 && u2 > 4.84 ? null : 2.273;
    if (u2 > 4.84) return null;
    if (v4 < 256) return ramp2(v4, 249.44, 256, 2.27, 5.71);
    if (v4 < 281) return 5.71;
    if (v4 < 297.55) return ramp2(v4, 281, 297.5, 5.71, -11.99);
    if (u2 > 3.48) return null;
    return ramp2(v4, 303.75, 304.51, -11.99, -11.74);
  }
  function name(x, z) {
    const r2 = hypot8(x, z), a3 = atan24(x, z);
    return r2 < 207.1 ? a3 < -0.22 || a3 > 1.03 ? "\u7B2C\u4E8C\u56DE\u5ECA" : "\u5E02\u5834\u901A\u308A" : r2 < 222 ? "\u98A8\u898B\u968E\u6BB5" : r2 < 240 ? "\u7B2C\u4E09\u56DE\u5ECA" : r2 < 250 ? "\u98A8\u898B\u6A4B" : r2 < 297.7 ? "\u7A7A\u4E2D\u6B69\u5ECA" : "\u5916\u306E\u56DE\u5ECA";
  }
  function spawn(key) {
    const loc = stopsOnFoot.find((p2) => p2.key === key) || stopsOnFoot[0];
    return { x: loc.r * sin8(loc.a), z: loc.r * cos9(loc.a), yaw: loc.yaw, pitch: loc.pitch };
  }
  function interact(p2) {
    let best, rank = 1e6;
    for (const stand of points) {
      const x = stand.x - p2.x, z = stand.z - p2.z, d = hypot8(x, z);
      const facing = (x * sin8(p2.yaw) - z * cos9(p2.yaw)) / max11(0.01, d);
      if (d > 14 || facing < 0.35 && d > 3.6) continue;
      const score = d + 7 * (1 - facing);
      if (score < rank) {
        rank = score;
        best = { label: stand.name + "\u3078", district: stand.id, number: stand.id + 1, color: stand.color };
      }
    }
    return best;
  }
  const actors = mascots.map(([x, z], i) => ({ id: -1, i, kind: [3, 6, 1, 4, 7, 2, 10, 8][i], visible: true, point: { x, y: rings2[0].y, z }, person: true }));
  return { id: -1, rings: rings2, spokes, points, ground, name, spawn, interact, actors };
}

// ../footfall/studio/sky-games.mjs
var range = (n) => Array.from({ length: n }, (_, i) => i);
var adjacent = (a3, b3, w) => Math.abs(a3 % w - b3 % w) + Math.abs(Math.floor(a3 / w) - Math.floor(b3 / w)) === 1;
var topic = (id) => id === -1 ? 9 : id * 7 % 10;
var bit = (i) => 1 << i;
function lampMask(i) {
  let n = 0;
  for (let j = 0; j < 9; j++) if (i === j || adjacent(i, j, 3)) n |= bit(j);
  return n;
}
var crosses = range(9).map(lampMask);
var answers = /* @__PURE__ */ new Map();
for (let i = 0; i < 512; i++) {
  let m = 0;
  for (let k = 0; k < 9; k++) if (i & bit(k)) m ^= crosses[k];
  answers.set(m, i);
}

// ../footfall/studio/settlements.mjs
var { sin: sin9, cos: cos10, PI: pi13, hypot: hypot9, abs: abs9, min: min12, max: max12 } = Math;
var boroughs = [
  ["\u98A8\u8ECA\u306E\u5DE5\u623F", "\u98A8\u8AAD\u307F\u306E\u30D1\u30F3\u5C4B", "\u5C0F\u9EA6\u3092\u3072\u3044\u3066\u3001\u660E\u65E5\u306E\u30D1\u30F3\u3092\u4ED5\u8FBC\u3080\u3088\u3002", "\u671D\u713C\u3051\u30D9\u30FC\u30AB\u30EA\u30FC"],
  ["\u661F\u898B\u53F0", "\u591C\u306E\u55AB\u8336\u5BA4", "\u5929\u6C17\u306E\u3044\u3044\u591C\u306F\u5C4B\u4E0A\u304B\u3089\u661F\u304C\u3088\u304F\u898B\u3048\u308B\u3088\u3002", "\u661F\u898B\u306E\u5EAD"],
  ["\u9752\u679C\u5E02\u5834", "\u679C\u5B9F\u306E\u30B8\u30E5\u30FC\u30B9\u5C4B", "\u4ECA\u671D\u5C4A\u3044\u305F\u68A8\u3067\u3001\u30B8\u30E5\u30FC\u30B9\u3092\u4F5C\u3063\u305F\u3088\u3002", "\u6728\u3082\u308C\u3073\u679C\u6A39\u5712"],
  ["\u6CE2\u6B62\u5834", "\u6E2F\u306E\u30B9\u30FC\u30D7\u5C4B", "\u706F\u53F0\u304C\u3068\u3082\u3063\u305F\u3089\u3001\u8239\u4E57\u308A\u304C\u623B\u3063\u3066\u304F\u308B\u3088\u3002", "\u6F6E\u98A8\u98DF\u5802"],
  ["\u82B1\u306E\u6E29\u5BA4", "\u5E83\u5834\u306E\u82B1\u5C4B", "\u304A\u4ED5\u4E8B\u5E30\u308A\u306E\u4EBA\u306B\u3001\u5C0F\u3055\u306A\u82B1\u675F\u304C\u4EBA\u6C17\u3060\u3088\u3002", "\u3042\u304A\u305E\u3089\u6E29\u5BA4"],
  ["\u697D\u5668\u5DE5\u623F", "\u97F3\u697D\u55AB\u8336", "\u99C5\u306E\u524D\u3067\u6F14\u594F\u304C\u59CB\u307E\u308B\u3088\u3002\u6700\u524D\u5217\u3067\u8074\u3044\u3066\u3044\u3063\u3066\u306D\u3002", "\u99C5\u524D\u97F3\u697D\u796D"],
  ["\u56F3\u66F8\u5BA4", "\u53E4\u672C\u3068\u73C8\u7432", "\u8AAD\u307F\u7D42\u3048\u305F\u672C\u306F\u3001\u6B21\u306E\u99C5\u306E\u672C\u68DA\u306B\u8FD4\u3057\u3066\u3082\u3044\u3044\u3088\u3002", "\u68EE\u306E\u53E4\u66F8\u5E97"],
  ["\u8ECA\u5EAB", "\u99C5\u306E\u304A\u5F01\u5F53\u5C4B", "\u304A\u663C\u306E\u5217\u8ECA\u306B\u9593\u306B\u5408\u3046\u3088\u3046\u3001\u4ECA\u304A\u5F01\u5F53\u3092\u5305\u3093\u3067\u308B\u306E\u3002", "\u9244\u9053\u516C\u5712"],
  ["\u30AC\u30E9\u30B9\u5DE5\u623F", "\u5C0F\u3055\u306A\u7167\u660E\u5E97", "\u7A93\u8FBA\u306B\u98FE\u308B\u30AC\u30E9\u30B9\u3092\u78E8\u3044\u3066\u3044\u308B\u3068\u3053\u308D\u3060\u3088\u3002", "\u5DE5\u82B8\u6A2A\u4E01"],
  ["\u5E06\u306E\u4FEE\u7406\u5834", "\u6E2F\u306E\u96D1\u8CA8\u5E97", "\u6B21\u306E\u4FBF\u304C\u6765\u305F\u3089\u3001\u5E83\u5834\u306E\u65D7\u3092\u65B0\u3057\u304F\u3059\u308B\u3088\u3002", "\u5E06\u5E03\u5E02\u5834"]
];
var lines = [162432, 8677063, 2725450, 3569372, 14764663, 13914933, 5138593, 555431, 8542663, 15753531];
var front = 34.5;
var layout = /* @__PURE__ */ new Map();
function square(id) {
  if (layout.has(id)) return layout.get(id);
  const pad = landing(id), a3 = id < 0 ? pi13 / 12 : pad?.a || 0, s2 = sin9(a3), c = cos10(a3);
  const [x, y, z, r2] = id === -1 ? [307 * s2, -11.74, 307 * c, 0] : pad ? [pad.x, 0, pad.z, pad.r] : id === 1 ? [0, 0.37, 21.9, 11.5] : id === 2 ? [0, -1, 27, 7.46] : id === 5 ? [0, 2.5, 34.1, 7.4] : [0, -3, 31, 6.72];
  const ox = x + s2 * r2, oz = z + c * r2;
  const q3 = {
    id,
    a: a3,
    s: s2,
    c,
    x: ox,
    z: oz,
    y,
    r: r2,
    kind: topic(id),
    palette: lines[topic(id)],
    trades: boroughs[topic(id)],
    at: (u2, v4, h2 = 0) => ({ x: ox + c * u2 + s2 * v4, z: oz - s2 * u2 + c * v4, floor: y + h2 }),
    uv: (X, Z) => ({ u: c * (X - ox) - s2 * (Z - oz), v: s2 * (X - ox) + c * (Z - oz) })
  };
  q3.station = { ...q3.at(0, front, 0.093), yaw: -a3, pitch: 0.035 };
  q3.avenue = { ...q3.at(0, 9), yaw: pi13 - a3, pitch: 0.041 };
  layout.set(id, q3);
  return q3;
}

// ../footfall/studio/airchart.mjs
var { sin: sin10, cos: cos11, PI: pi14, atan2: atan25, min: min13, max: max13, hypot: hypot10, abs: abs10, sqrt: sqrt4 } = Math;
var V5 = (...p2) => new T33.Vector3(...p2);
var up4 = V5(0, 1, 0);
var quay = portPaths();
var pier = square(-1);
var pose = quay.spawn("market");
var harbour = {
  id: -1,
  s: 1,
  rot: 0,
  d: null,
  r: 311,
  title: "\u5927\u74B0\u6E2F",
  code: "\u6E2F",
  centre: V5(0, 65, 0),
  place: (p2) => p2.clone(),
  local: (p2) => p2.clone(),
  mark: V5(pose.x, 28, pose.z),
  key: "market"
};

// ../footfall/studio/railway.mjs
var { cos: cos12, sin: sin11, min: min14, max: max14, abs: abs11, hypot: hypot11, atan2: atan26, PI: pi15, sqrt: sqrt5 } = Math;

// cover-stage.mjs
import * as T35 from "three";
var { PI: pi16, sin: sin12, cos: cos13 } = Math;

// theatre.mjs
import * as T37 from "three";

// stars.mjs
import * as T36 from "three";
var { sin: sin13, cos: cos14, PI: pi17, floor: floor4, min: min15, max: max15, sqrt: sqrt6, exp: exp3 } = Math;

// theatre.mjs
var { PI: pi18, sin: sin14, cos: cos15, max: max16, min: min16, exp: exp4, hypot: hypot12, floor: floor5 } = Math;
var twopi = pi18 * 2;

// vendors.mjs
import * as T38 from "three";

// lip.json
var lip_default = { shop: { start: 49.01, sec: 2.96, hz: 60, levels: [0, 0.106, 0.358, 0.628, 0.832, 0.925, 0.911, 0.842, 0.799, 0.835, 0.933, 1, 1, 1, 0.884, 0.702, 0.498, 0.313, 0.178, 0.108, 0.088, 0.095, 0.111, 0.13, 0.15, 0.172, 0.204, 0.273, 0.407, 0.598, 0.782, 0.9, 0.955, 0.997, 1, 1, 1, 1, 1, 1, 1, 1, 0.841, 0.635, 0.427, 0.239, 0.081, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.131, 0.391, 0.641, 0.821, 0.916, 0.939, 0.901, 0.801, 0.646, 0.452, 0.246, 0.061, 0, 0, 0, 0, 0, 0, 0.017, 0.24, 0.529, 0.829, 1, 1, 1, 1, 0.996, 0.944, 0.955, 0.982, 0.968, 0.909, 0.837, 0.777, 0.742, 0.734, 0.756, 0.817, 0.907, 0.993, 1, 0.931, 0.742, 0.499, 0.273, 0.129, 0.114, 0.233, 0.437, 0.643, 0.791, 0.871, 0.909, 0.925, 0.919, 0.877, 0.794, 0.681, 0.547, 0.392, 0.221, 0.055, 0, 0, 0, 0, 0, 0.067, 0.306, 0.547, 0.714, 0.779, 0.765, 0.71, 0.655, 0.627, 0.626, 0.635, 0.638, 0.632, 0.621, 0.614, 0.619, 0.637, 0.656, 0.667, 0.664, 0.646, 0.616, 0.572, 0.51, 0.418, 0.292, 0.147, 0.011, 0, 0, 0, 0, 0, 0] }, zone2: { start: 60.61, sec: 3.12, hz: 60, levels: [0, 0.026, 0.188, 0.363, 0.53, 0.68, 0.797, 0.869, 0.901, 0.894, 0.844, 0.756, 0.659, 0.586, 0.563, 0.615, 0.749, 0.926, 1, 1, 1, 0.989, 0.777, 0.509, 0.242, 0.037, 0, 0, 0.059, 0.237, 0.445, 0.643, 0.79, 0.857, 0.847, 0.814, 0.83, 0.918, 1, 1, 1, 1, 1, 1, 1, 0.854, 0.625, 0.365, 0.144, 0.029, 0.063, 0.239, 0.486, 0.709, 0.843, 0.888, 0.877, 0.843, 0.813, 0.8, 0.803, 0.808, 0.804, 0.788, 0.766, 0.732, 0.675, 0.592, 0.502, 0.431, 0.398, 0.401, 0.424, 0.456, 0.495, 0.542, 0.581, 0.604, 0.632, 0.692, 0.778, 0.849, 0.873, 0.852, 0.799, 0.721, 0.609, 0.458, 0.282, 0.104, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.101, 0.256, 0.383, 0.481, 0.581, 0.714, 0.875, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.877, 0.745, 0.643, 0.585, 0.568, 0.59, 0.657, 0.763, 0.871, 0.934, 0.937, 0.904, 0.858, 0.797, 0.693, 0.523, 0.307, 0.115, 0.02, 0.048, 0.157, 0.265, 0.306, 0.271, 0.219, 0.233, 0.352, 0.527, 0.652, 0.637, 0.478, 0.252, 0.047, 0, 0, 0, 0, 0.015, 0.233, 0.47, 0.652, 0.745, 0.765, 0.742, 0.694, 0.639, 0.602, 0.603, 0.646, 0.711, 0.771, 0.804, 0.803, 0.764, 0.684, 0.564, 0.407, 0.224, 0.043, 0, 0, 0, 0, 0] }, arrive: { start: 111.92, sec: 3.3589166666666666, hz: 60, levels: [0.075, 0.24, 0.475, 0.666, 0.769, 0.818, 0.853, 0.891, 0.936, 0.991, 1, 1, 1, 0.856, 0.623, 0.39, 0.24, 0.207, 0.256, 0.324, 0.367, 0.373, 0.356, 0.333, 0.316, 0.305, 0.299, 0.295, 0.286, 0.265, 0.227, 0.173, 0.105, 0.028, 0, 0, 0, 0, 0, 0, 0, 0, 0.047, 0.199, 0.343, 0.441, 0.459, 0.384, 0.24, 0.089, 0.012, 0.071, 0.274, 0.551, 0.791, 0.922, 0.93, 0.822, 0.616, 0.363, 0.141, 0.011, 0, 0.024, 0.071, 0.084, 0.054, 0.016, 0.042, 0.188, 0.447, 0.741, 0.988, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.927, 0.849, 0.787, 0.731, 0.675, 0.612, 0.541, 0.458, 0.356, 0.239, 0.118, 0.015, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.162, 0.438, 0.71, 0.915, 1, 1, 0.981, 0.803, 0.54, 0.26, 0.039, 0, 0, 0, 0, 0.159, 0.379, 0.594, 0.73, 0.742, 0.661, 0.586, 0.604, 0.71, 0.828, 0.899, 0.919, 0.897, 0.837, 0.757, 0.684, 0.635, 0.609, 0.608, 0.639, 0.703, 0.785, 0.866, 0.938, 1, 1, 1, 1, 0.995, 0.942, 0.884, 0.801, 0.683, 0.541, 0.393, 0.253, 0.128, 0.023, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, after: { start: 151.95, sec: 1.64, hz: 60, levels: [0, 0.129, 0.367, 0.618, 0.814, 0.931, 0.977, 0.962, 0.893, 0.774, 0.606, 0.397, 0.182, 0.021, 0, 0.083, 0.317, 0.598, 0.825, 0.955, 1, 1, 1, 1, 0.996, 0.994, 0.972, 0.899, 0.755, 0.548, 0.327, 0.152, 0.056, 0.026, 0.023, 0.02, 5e-3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.023, 0.272, 0.57, 0.814, 0.938, 0.955, 0.917, 0.85, 0.757, 0.647, 0.545, 0.46, 0.376, 0.284, 0.204, 0.19, 0.288, 0.484, 0.703, 0.869, 0.965, 1, 1, 1, 1, 1, 0.954, 0.877, 0.825, 0.788, 0.735, 0.639, 0.5, 0.344, 0.2, 0.084, 1e-3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] } };

// vendors.mjs
var { sin: sin15, cos: cos16, PI: pi19, abs: abs12, max: max17, min: min17, floor: floor6, sqrt: sqrt7 } = Math;
var tea2 = 291952;
var green9 = 2197841;
var cream5 = 16775130;
var leaf3 = 2660693;
var honey = 16758063;
var pink8 = 14369396;
var ink11 = 2303808;
var hair = 7422006;
function energy(id, t) {
  const spec = lip_default[id], f = (t - spec.start) * spec.hz;
  return f < 0 || f >= spec.levels.length - 1 ? 0 : mix3(spec.levels[floor6(f)], spec.levels[floor6(f) + 1], f % 1);
}
function flower(b3, x, y, z, col, rad) {
  b3.in(x, y, z, 0.28, () => {
    for (let i = 0; i < 5; i++) {
      let a3 = i * 1.25664;
      b3.in(0.069 * sin15(a3), 0.069 * cos16(a3), 0, 0, () => b3.ball(col, 0, 0, 0, 0.037, 0.064, 0.026, 17), -a3);
    }
    b3.ball(honey, 0, 0, 0.022, 0.043, 0.043, 0.029, 16);
  }, -0.34, -0.25, rad);
}
function merchant(actor3, fruit2) {
  const body2 = actor3.children[0], tone2 = fruit2 ? 16767635 : 16759966;
  const cloth = fruit2 ? tea2 : pink8;
  const mat4 = new T38.MeshStandardMaterial({ roughness: 0.545, emissive: 2235169, vertexColors: true });
  const jacket = new Yard();
  jacket.cyl(cloth, 0, 0.554, 0, 0.25, 0.316, 0.46, 32);
  jacket.band(cream5, 0.254, 0.778, 0.041, 0.054, 32);
  for (let side of [-1, 1]) {
    jacket.rod(cream5, [side * 0.142, 0.761, 0.196], [side * 0.101, 0.563, 0.257], 0.022, 10);
    jacket.ball(honey, side * 0.103, 0.643, 0.247, 0.022, 0.022, 0.022, 12);
    const sleeve = new Yard();
    sleeve.cyl(cloth, 0, -0.098, 0, 0.089, 0.073, 0.193, 22);
    sleeve.band(cream5, 0.08, -0.173, 0.015, 0.043, 20);
    sleeve.ball(tone2, 0, -0.235, 0, 0.084, 0.099, 0.088, 22);
    const arm = actor3.children[side === 1 ? 4 : 2];
    arm.geometry = sleeve.mesh(mat4).geometry;
    arm.material = mat4;
  }
  jacket.box(cream5, 0, 0.511, 0.27, 0.298, 0.301, 0.055);
  jacket.ball(cloth, 0, 0.544, 0.293, 0.081, 0.069, 0.012, 21);
  body2.geometry = jacket.mesh(mat4).geometry;
  body2.material = mat4;
  const head = group2(body2, 0, 0.808, 0), c = new Yard(), w = 0.401, h2 = 0.387, depth = 0.368, H = 0.273;
  const surf = (x, y) => depth * sqrt7(max17(0, 1 - (x / w) ** 2 - ((y - H) / h2) ** 2));
  c.ball(tone2, 0, H, 0, w, h2, depth, 51);
  for (const s2 of [-1, 1]) {
    c.ball(tone2, s2 * 0.391, 0.201, -0.019, 0.065, 0.082, 0.067, 22);
    c.in(s2 * 0.227, 0.208, surf(0.227, 0.208) + 2e-3, s2 * 0.524, () => c.ball(16747909, 0, 0, 0, 0.063, 0.032, 9e-3, 20), 0, 0.163);
  }
  if (fruit2) {
    c.ball(16773554, 0, 0.516, -0.027, 0.419, 0.218, 0.389, 35);
    c.band(leaf3, 0.409, 0.454, 0.045, 0.059, 42);
    c.band(tea2, 0.41, 0.433, 0.05, 0.022, 42);
    c.ball(leaf3, 0.041, 0.435, 0.268, 0.354, 0.025, 0.207, 37);
    c.ball(honey, 0.063, 0.721, -0.044, 0.061, 0.052, 0.057, 24);
    c.rod(7681814, [0.063, 0.739, -0.044], [0.106, 0.824, -0.027], 0.015);
    c.in(0.193, 0.817, -0.023, 0.12, () => c.ball(green9, 0, 0, 0, 0.136, 0.036, 0.079, 23), 0.219, 0.013);
    c.rod(10865214, [0.096, 0.816, 8e-3], [0.273, 0.846, 0.022], 51e-4);
    for (const s2 of [-1, 1]) {
      c.in(0.154 * s2, 0.284, 0.369, s2 * 0.209, () => {
        c.tor(7489067, 0, 0, 0, 0.119, 93e-4, true, 43, 8);
        c.tor(16764533, 0, 0, 4e-3, 0.12, 42e-4, true, 43, 7);
      });
      c.rod(7815720, [s2 * 0.274, 0.287, 0.343], [s2 * 0.401, 0.248, -0.03], 88e-4);
    }
    c.path(6964524, [[-0.036, 0.3, 0.389], [0, 0.318, 0.391], [0.036, 0.3, 0.389]], 9e-3, 13, 7);
    c.ball(16755312, 0, 0.216, 0.366, 0.049, 0.034, 0.031, 22);
  } else {
    c.ball(hair, 0, 0.388, -0.13, 0.444, 0.358, 0.367, 38);
    for (let i = -3; i <= 3; i++) {
      const x = 0.116 * i;
      c.ball(hair, x, 0.531 - abs12(i) * 0.019, 0.221 - i * i * 0.012, 0.117, 0.125, 0.115, 23);
    }
    for (const s2 of [-1, 1]) {
      c.ball(hair, s2 * 0.369, 0.3, 0.032, 0.11, 0.214, 0.179, 24);
      c.ball(hair, s2 * 0.396, 0.118, -0.024, 0.106, 0.141, 0.129, 24);
      c.ball(honey, s2 * 0.422, 0.14, 0.112, 0.043, 0.043, 0.035, 23);
    }
    c.ball(hair, -0.127, 0.699, -0.114, 0.159, 0.161, 0.17, 28);
    flower(c, 0.296, 0.515, 0.216, pink8, 0.903);
    flower(c, 0.196, 0.588, 0.325, cream5, 0.596);
  }
  head.add(c.mesh(mat4));
  const blinks = [];
  for (const s2 of [-1, 1]) {
    const eyes2 = new Yard(), g = group2(head, 0.145 * s2, 0.29, surf(0.145, 0.29));
    g.rotation.y = s2 * 0.309;
    eyes2.ball(ink11, 0, 0, 0, 0.046, 0.066, 0.027, 24);
    eyes2.ball(16774876, -6e-3, 0.021, 0.026, 0.013, 0.014, 9e-3, 16);
    eyes2.ball(6544359, 0.016, -0.028, 0.021, 6e-3, 7e-3, 4e-3, 11);
    g.add(eyes2.mesh(mat4));
    blinks.push(g);
  }
  const lip = new Yard();
  lip.path(ink11, Array.from({ length: 17 }, (_, j) => {
    let a3 = j * pi19 / 16, x = 0.067 * cos16(a3), y = 0.159 - 0.041 * sin15(a3);
    return [x, y, surf(x, y) + 5e-3];
  }), 9e-3, 30, 8);
  const smile2 = lip.mesh(mat4);
  head.add(smile2);
  const mouth = group2(head, 0, 0.142, surf(0, 0.142) + 3e-3);
  mouth.rotation.x = 0.325;
  const lips = new Yard();
  lips.ball(5250355, 0, 0, 0, 0.066, 0.046, 0.014, 26);
  lips.ball(16743041, 0, -0.022, 8e-3, 0.045, 0.017, 9e-3, 17);
  mouth.add(lips.mesh(mat4));
  actor3.userData.performAt = (at2, u2) => {
    const speak = energy(fruit2 ? "zone2" : "shop", at2), a3 = abs12((at2 + (fruit2 ? 0.977 : 2.06)) % 3.144 - 1.572);
    head.rotation.set(0.016 + 0.06 * sin15(at2 * 3.184) + speak * 0.062, fruit2 ? 0.073 * sin15(at2 * 3.289) - 0.186 : -0.053 + 0.062 * cos16(at2 * 2.95), 0.062 * sin15(at2 * 2.816) + speak * 0.054);
    for (const h3 of blinks) h3.scale.y = 0.119 + 0.881 * ramp3(0.019, 0.085, a3);
    mouth.visible = speak > 0.172;
    smile2.visible = !mouth.visible;
    mouth.scale.set(0.923 - 0.167 * speak, 0.316 + 0.763 * speak, 1);
  };
}

// market.mjs
import * as T39 from "three";
var { sin: sin16, cos: cos17, abs: abs13, PI: pi20 } = Math;

// flight.mjs
import * as T41 from "three";

// tmp/swallow.mjs
import * as T40 from "three";

// ../footfall/studio/playboard.mjs
var tone = ["#ec5b4a", "#f4ad21", "#009f9d", "#4676d7", "#af60d9", "#f36e9c"];
var colors3 = ["#f44d49", "#fd9e2e", "#00b085", "#42a9f7", "#a55ada", "#ff73ad", "#617cdf", "#23c19d", "#eb663a", "#0d8395"];
var svg = (body2, domain = "0 0 64 64") => '<svg viewBox="' + domain + '" aria-hidden="true" fill="none">' + body2 + "</svg>";
var circle = (x, y, r2, col) => '<circle cx="' + x + '" cy="' + y + '" r="' + r2 + '" fill="' + col + '"/>';
var path2 = (d, col, line3 = "", width = 2) => '<path d="' + d + '" fill="' + col + '" stroke="' + (line3 || "none") + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>';
var line2 = (d, col, w = 2) => path2(d, "none", col, w);
var middle = (inner, a3, x = 32, y = 32) => '<g transform="rotate(' + a3 + " " + x + " " + y + ')">' + inner + "</g>";
var row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
var white11 = "#fffefa";
var ink12 = "#143b56";
var honey2 = "#ffbf32";
var disk3 = path2("M4 35 Q4 25 32 25 T60 35 Q60 46 32 46 T4 35Z", "#087493");
var windCoin = svg(circle(32, 32, 30, "#f5a422") + circle(32, 29, 26, "#ffcf50") + circle(32, 29, 21, "#e99416") + circle(32, 30, 19, "#ffbe34") + path2("M17 37L26 23 47 17 37 34 17 37Z", white11) + path2("M17 37L26 23 33 29Z", "#ffe7a0") + circle(32, 29, 3, "#e48a16"));
var star4 = path2("M32 5L39 23 59 25 43 39 48 58 32 47 15 58 20 39 5 25 24 23Z", "#ffd34f", "#ffae26", 2.5);
var leaf4 = path2("M33 17Q36 2 53 7Q49 20 33 17Z", "#16ab80") + line2("M32 21Q33 10 26 8", "#724636", 4);
var birds = [
  path2("M8 32Q5 17 22 16L32 18 40 16Q60 16 56 37Q48 63 32 54Q14 63 8 32", "#f05e51") + line2("M16 35Q14 26 22 23", "#ffb399", 4),
  path2("M31 12Q43 11 44 24C45 32 56 30 55 44Q54 59 32 59Q9 59 9 43C9 32 18 31 19 24Q22 13 31 12Z", "#9fc731") + line2("M17 45Q14 40 21 35", "#e2f178", 4),
  path2("M5 41Q9 12 48 16L58 18 55 28Q51 57 16 52L6 50Z", "#ffbd18") + line2("M15 36Q19 26 30 26", "#fff19b", 5),
  ...[row(8, (i) => circle([18, 32, 46, 25, 39, 32, 24, 41][i], [26, 24, 26, 38, 38, 50, 32, 29][i], 10, ["#7253bc", "#9961de", "#6443aa"][i % 3])) + circle(21, 28, 3, "#d4b4ff")]
];
var flower2 = (i) => row(7, (k) => middle(path2("M32 33Q13 9 32 4Q52 10 32 33Z", tone[i]), k * 360 / 7)) + circle(32, 32, 11, "#ffe87d") + circle(32, 32, 6, "#fbb43a");
var basket = svg(path2("M10 25H54L49 54H15Z", "#eaa64c") + path2("M11 34L54 34 53 40 12 40Z", "#ffdd8c") + line2("M21 23Q21 4 32 4Q43 4 43 23", "#c68c45", 5) + path2("M6 21H58V30H6Z", "#fac973") + row(3, (i) => line2("M" + (22 + i * 10) + " 33v16", "#f8d88b", 3)));
var ship = svg(disk3 + path2("M6 42Q32 44 58 40L49 54H18Z", "#fffcf1", ink12) + path2("M11 48H53L49 54H18Z", "#ed6941") + line2("M33 42V6", ink12, 3) + path2("M36 7L55 36H36Z", "#ffd23e", ink12) + path2("M29 13L10 37H29Z", "#fffcf1", ink12) + path2("M33 6L17 11 33 15Z", "#ef5747", ink12, 1.4));
var rocks = svg(disk3 + path2("M5 41L15 22 24 21 33 9 46 13 58 42Z", "#527589") + path2("M33 9L44 27 57 42 44 42 27 29 20 30 23 20Z", "#92adbd") + line2("M5 49Q13 45 20 49T35 49T50 49", white11, 2.3));
var beacon = (i, lit2) => svg(circle(32, 16, 16, lit2 ? "#ffeb88" : "#ffecc5") + path2("M18 55L25 21H39L47 55Z", tone[i], ink12, 2.7) + path2("M22 37L41 29 43 38 20 46Z", white11) + path2("M21 11H43V25H21Z", lit2 ? "#f9b83d" : white11, ink12) + line2("M17 26H47", ink12, 4) + path2("M17 11L32 3 47 11Z", tone[i], ink12) + line2("M11 57H53", ink12, 4) + circle(32, 18, 4, lit2 ? "white" : tone[i]));
var buoy = svg(disk3 + path2("M20 34L25 20H39L44 34Z", white11, ink12) + path2("M12 34H52L44 47H20Z", "#ff5942", ink12) + line2("M32 19V8", ink12, 4) + circle(32, 8, 6, "#fb574e") + line2("M8 51Q20 55 32 51T56 51", white11, 2));
var flag = svg(disk3 + path2("M13 35L33 21 51 35V49H13Z", "#fff7df", ink12) + path2("M8 32L32 17 56 32 51 36 32 25 12 36Z", "#fc845c", ink12) + line2("M33 23V4", ink12, 3) + path2("M33 4L55 9 33 14Z", "#ffd42e", ink12) + path2("M26 49V36H38V49Z", ink12));
var wave2 = svg(line2("M6 31q6-6 13 0t13 0t13 0t13 0M14 41q5-5 10 0t10 0t10 0", "#e9fcff", 3.2));
var wind = (a3, ok) => svg(circle(32, 32, 29, ok ? "#d0f7e6" : "#eaf6f8") + middle(row(4, (i) => middle(path2("M32 32Q31 10 44 8L51 14 42 28Z", i ? i % 2 ? "#64c9b5" : "#09948b" : "#ffcc40"), i * 90 - 24)) + path2("M32 3L41 15 35 15 35 36H29V15H23Z", "#ed573a", white11, 1.7), a3 * 90) + circle(32, 32, 4.2, ink12));
var crystal = (lit2) => svg(path2("M32 3L53 21 50 40 32 61 12 40 11 21Z", lit2 ? "#aefbf1" : "#756998", lit2 ? "#f2ffff" : "#ad9bd3", 2) + path2("M32 3L41 23 39 40 32 61 24 40 23 23Z", lit2 ? "#4fd5de" : "#493b79") + path2("M11 21L23 23 32 3Z", lit2 ? "white" : "#a899c7") + path2("M41 23L53 21 50 40 32 61 39 40Z", lit2 ? "#1c94cc" : "#514586") + (lit2 ? path2("M43 6L45 15 54 17 45 19 43 28 41 19 32 17 41 15Z", white11) : ""));
var ticketArt = { ship, soda: svg(path2("M25 12H39V20Q39 23 45 30Q50 39 47 55Q46 61 32 61Q18 61 17 55Q14 39 19 30Q25 23 25 20Z", "#bdf9fc", ink12, 2.6) + path2("M19 33Q25 36 31 32Q38 28 45 33Q48 43 45 54Q44 58 32 58Q20 58 19 54Q16 43 19 33Z", "#12b9c7") + path2("M23 5H41V13H23Z", honey2, ink12) + circle(32, 43, 10, "#fff9ce") + path2("M24 46L29 37 40 36 34 45Z", "#ff9433") + circle(27, 27, 3, white11) + circle(40, 51, 2, white11) + circle(37, 37, 1.8, white11) + circle(48, 15, 3, "#38cecc") + circle(53, 6, 2, "#f6aa32")), ballot: svg(star4), shop: svg(flower2(0)), post: svg(path2("M6 15H58V50H6Z", "#f8b849", ink12) + path2("M7 16L32 37 58 16Z", white11, ink12) + circle(32, 34, 6, "#ed694b")), tint: (i) => svg(circle(32, 32, 28, colors3[i]) + circle(32, 32, 19, white11) + circle(32, 32, 14, colors3[i]) + middle(path2("M32 4L41 22 32 18 23 22Z", "#ffcf4f"), 40)), wind: wind(0, false), beacon: beacon(0, true), basket, gem: crystal(true) };

// tmp/swallow.mjs
var { cos: cos18, sin: sin17, PI: pi21, min: min18, max: max18, abs: abs14 } = Math;

// flight.mjs
var { sin: sin18, cos: cos19, PI: pi22, max: max19, min: min19 } = Math;

// express.mjs
import * as T43 from "three";

// ../footfall/studio/rolling-stock.mjs
import * as T42 from "three";
var { atan2: atan27, hypot: hypot13, min: min20, max: max20, floor: floor7, PI } = Math;
var up5 = new T42.Vector3();
var body = new T42.Object3D();
var a2 = new T42.Vector3();
var b2 = new T42.Vector3();
var direction = new T42.Vector3();

// express.mjs
var { PI: pi23, abs: abs15, sin: sin19, cos: cos20 } = Math;

// stage.mjs
import * as T44 from "three";
var { PI: pi24, sin: sin20, cos: cos21 } = Math;

// evening.mjs
var { min: min21, max: max21, cos: cos22, sin: sin21, PI: pi25 } = Math;

// noon.mjs
var { sin: sin22, cos: cos23, PI: pi26 } = Math;

// morning.mjs
var { sin: sin23, cos: cos24, PI: PI2 } = Math;

// set.mjs
var { sin: sin24, cos: cos25, PI: pi27, max: max22, min: min22, floor: floor8 } = Math;
var V6 = (...a3) => new T45.Vector3(...a3);
var up6 = V6(0, 1, 0);
var cl = (t) => min22(1, max22(0, t));
var mix3 = (a3, b3, t) => a3 + (b3 - a3) * t;
var smooth2 = (t) => cl(t) * cl(t) * (3 - 2 * cl(t));
var ramp3 = (x, y, t) => smooth2((t - x) / (y - x));

// cast.mjs
var { sin: sin25, cos: cos26, PI: pi28, abs: abs16, max: max23, min: min23, exp: exp5, floor: floor9 } = Math;
var headSphere2 = new T46.SphereGeometry(1, 48, 32);
var orb2 = new T46.SphereGeometry(1, 26, 18);
var up7 = V3(0, 1, 0);
function actor2(parent, n) {
  const root = group2(parent), g = residents[n - 1].make(), m = g.children.slice();
  root.add(g);
  const materials2 = /* @__PURE__ */ new Map();
  function finish4(mat4) {
    if (materials2.has(mat4)) return materials2.get(mat4);
    const copy = mat4.clone();
    const warm = mat4.color.getHex() === 16038457;
    copy.roughness = warm ? 0.271 : 0.515;
    copy.metalness = warm ? 0.19 : 0.018;
    copy.emissive.copy(copy.color).multiplyScalar(warm ? 0.33 : 0.212);
    copy.onBeforeCompile = (s2) => {
      s2.fragmentShader = s2.fragmentShader.replace("#include <opaque_fragment>", `
    float ridge = pow(1.-abs(dot(normalize(vViewPosition),normal)),3.4);
    vec3 N = inverseTransformDirection(normal,viewMatrix);
    outgoingLight += (vec3(.97,.66,.28)*max(0.,dot(N,vec3(-.73,.5,-.45)))+.29*vec3(.20,.72,.98))*ridge*.622;
    #include <opaque_fragment>`);
    };
    copy.customProgramCacheKey = () => "actor-shine-1";
    materials2.set(mat4, copy);
    return copy;
  }
  for (const o of m) {
    o.material = finish4(o.material);
    if (o.geometry.type === "SphereGeometry") o.geometry = o.scale.x >= 0.16 ? headSphere2 : orb2;
    if (o.userData.detail) o.position.z += n === 22 ? 42e-4 : 33e-4;
  }
  const range2 = (i, j) => m.slice(i, j + 1);
  function pivot(x, y, z, kids) {
    const p2 = group2(g, x, y, z);
    for (const child2 of kids) {
      child2.position.sub(p2.position);
      p2.add(child2);
    }
    return p2;
  }
  const eyes2 = (k, x, y, z, d) => [-1, 1].map((side, i) => {
    const gaze = range2(k + i * 5, k + i * 5 + 4);
    const eye3 = pivot(side * x, y, z, gaze);
    const pupil = gaze.slice(2).map((m2) => [m2, m2.position.clone()]);
    const [ax, ay, az] = gaze[0].position.toArray();
    const points2 = Array.from({ length: 11 }, (_, idx) => {
      let u2 = (idx - 5) * 0.2;
      const X = d * 1.317 * u2 + ax, Y = ay + d * (0.433 - 0.575 * u2 * u2), [rx, ry, rz, h2] = n === 9 ? [0.28, 0.27, 0.23, 1.04] : [0.48, 0.31, 0.34, 1.03];
      const surface2 = rz * Math.sqrt(1 - ((X + x * side) / rx) ** 2 - ((Y + y - h2) / ry) ** 2);
      return V3(X, Y, surface2 - z + 0.1209 * d);
    });
    const wink = mesh3(g, new T46.TubeGeometry(new T46.CatmullRomCurve3(points2), 16, 0.184 * d, 10, false), gaze[2].material);
    wink.position.copy(eye3.position);
    return { eye: eye3, pupil, side, d, wink };
  });
  return { root, g, m, pivot, range: range2, eyes: eyes2 };
}
function attention2(eyes2, t, offset, glance, smile2 = 0) {
  const wave3 = abs16((t + offset + 1.97) % 3.94 - 1.97);
  const shut = max23(1 - ramp3(0.022, 0.103, wave3), smile2);
  for (let { eye: eye3, pupil, d, side, wink } of eyes2) {
    wink.visible = shut > 0.712;
    eye3.visible = !wink.visible;
    eye3.scale.y = 1 - 0.917 * shut;
    eye3.rotation.z = side * 0.109 * shut;
    for (const [k, p2] of pupil) {
      k.position.copy(p2);
      k.position.x += d * 0.263 * glance;
      k.position.y += d * 0.064 * sin25(t * 1.652);
    }
  }
}
function placeLink2(m, a3, b3) {
  const dir = b3.clone().sub(a3);
  m.position.lerpVectors(a3, b3, 0.5);
  m.scale.y = dir.length();
  m.quaternion.setFromUnitVectors(up7, dir.normalize());
}
function fox(parent) {
  const { root, g, m, pivot, range: range2, eyes: eyes2 } = actor2(parent, 9);
  root.name = "\u5915\u51EA\u304D\u3064\u306D\u30FB\u6A2A\u7B1B";
  const sockets = eyes2(18, 0.12, 1.09, 0.209, 0.036);
  const ears2 = [-1, 1].map((s2, j) => pivot(0.178 * s2, 1.218, 0, [m[12 + j], m[14 + j]]));
  const tail = pivot(0.134, 0.273, -0.105, range2(32, 33));
  const head = pivot(0, 0.875, 0, [m[11], ...range2(16, 17), ...sockets.flatMap((a3) => [a3.eye, a3.wink]), m[28], ...ears2]);
  const flute2 = pivot(0, 0.827, 0.33, range2(36, 41));
  const scarf3 = pivot(0.191, 0.822, 0.245, range2(30, 31));
  const hands = [-1, 1].map((s2, j) => {
    const paw2 = mesh3(g, orb2, m[11].material);
    paw2.scale.set(0.071, 0.061, 0.07);
    const sleeve = mesh3(g, orb2, m[17].material);
    sleeve.scale.set(0.071, 0.063, 0.07);
    const finger = mesh3(g, orb2, m[17].material);
    finger.scale.set(0.033, 0.058, 0.026);
    return { s: s2, j, paw: paw2, sleeve, finger, arm: m[34 + j] };
  });
  const baseTone = g.position.x;
  g.position.x = baseTone * 0.061;
  for (let i = 0; i < 5; i++) {
    const x = -0.338 + 0.166 * i;
    const bevel = mesh3(flute2, new T46.TorusGeometry(0.032, 5e-3, 6, 21), m[36].material, x, 3e-3, 0.012);
    bevel.rotation.y = pi28 / 2;
  }
  return { root, perform(c, notes) {
    const t = c.at, f = c.bars, play = cl(ramp3(114.8, 115.648, t) - ramp3(148.7, 149.8, t));
    const phase = f * pi28 / 0.36, spin = 0.054 * sin25(t * 3.339) + 0.056 * play * sin25(phase);
    tail.rotation.z = 0.242 * sin25(t * 3.73) + 0.16 * spin;
    tail.rotation.y = 0.3 * sin25(t * 1.825);
    head.rotation.z = spin;
    head.rotation.x = 0.051 * sin25(t * 2.066) + 0.148 * play;
    head.rotation.y = 0.133 * cos26(t * 1.992) * (1 - play * 0.47);
    scarf3.rotation.z = 0.139 * sin25(t * 4.22) + spin;
    ears2[0].rotation.z = 0.128 * sin25(3.5 * t);
    ears2[1].rotation.z = -0.136 * cos26(2.66 * t);
    attention2(sockets, t, 0.394, -0.7 + 0.3 * cos26(t * 1.7), 0.94 * play * ramp3(0.66, 0.93, sin25(2.18 * t)));
    flute2.rotation.z = spin + 0.063 * cos26(phase * 0.5);
    flute2.rotation.y = head.rotation.y * 0.618;
    flute2.position.x = 0.031 * cos26(t * 1.823);
    flute2.position.y = 0.721 + 0.206 * play + 0.034 * sin25(t * 2.91) + play * 0.02 * (notes.pitch - 0.47);
    flute2.position.z = 0.325 - 0.046 * play + 0.035 * cos26(t * 2.1) * (1 - play);
    flute2.updateMatrix();
    for (const { s: s2, j, paw: paw2, sleeve, finger, arm } of hands) {
      const wrist = V3(0.262 * s2, -0.019, -9e-3).applyMatrix4(flute2.matrix);
      const shoulder = V3(0.176 * s2, 0.733, 0.031);
      placeLink2(arm, shoulder, wrist);
      paw2.position.copy(wrist);
      sleeve.position.lerpVectors(wrist, shoulder, 0.275);
      finger.position.set(0.23 * s2, 0.016 + 0.041 * (j ? notes.left : notes.right), 0.018).applyMatrix4(flute2.matrix);
      finger.rotation.x = 0.697;
    }
  } };
}

// encore/swift.mjs
var { white: white12, cream: cream6, crimson: crimson2, brass: brass5, gold: gold22, lemon: lemon9, aqua: aqua10, sea: sea3 } = colour;
var ember = 15680036;
var lacquer = 10821412;
var sun8 = 16757796;
var ink13 = 338240;
var jade2 = 27250;
var silk2 = 16773576;
function leaf5(b3, coords, width, kink, cols, rim2 = 9e-3) {
  function f(x, y, z = 0) {
    const a3 = coords(x), w = width(x);
    return [a3[0], a3[1] + (1 - Math.abs(y)) * kink * w + z, a3[2] + w * y];
  }
  b3.sheet(cols[0], 14, 4, (x, y) => f(x, y - 1));
  b3.sheet(cols[1], 14, 4, (x, y) => f(x, y));
  if (cols[2]) {
    b3.sheet(cols[2], 15, 1, (x, y) => f(x, y * 0.122 + (0.69 - 0.28 * x), 21e-4));
    for (const j of [-1, 1]) b3.path(cols[2], Array.from({ length: 12 }, (_, i) => f(i / 11, j, 1e-3)), rim2, 15, 5);
  }
  b3.path(gold22, Array.from({ length: 12 }, (_, i) => f(i / 11, 0, 42e-4)), 53e-4, 14, 5);
}
var sleek = { metalness: 0.323, roughness: 0.345 };
function featherRig(r2, s2) {
  const joint = group(r2, s2 * 0.174, 0.064, 0.036);
  const z = group(joint);
  z.scale.x = s2;
  const f = group(z, 0.552, 0.061, -0.167);
  built(z, (b3) => {
    leaf5(b3, (t) => [t * 0.647, 0.083 * S3(t * 2.28) + 0.013, -0.16 * t], (t) => 0.304 - 0.083 * t, 0.24, [lacquer, ember, lemon9]);
    b3.ball(12920344, 0.204, 0.089, 0.069, 0.27, 0.081, 0.218, 22);
    for (const [i, c] of [ink13, brass5, lemon9, jade2, lemon9].entries()) b3.cyl(c, 0.269, 0.158 + i * 8e-3, 0.071, 0.105 - i * 0.019, 0.105 - i * 0.019, 0.019, 17);
    for (let i = 0; i < 7; i++) {
      const p2 = i * tau3 / 7;
      b3.ball(sun8, 0.266 + 0.121 * C4(p2), 0.157, 0.069 + 0.121 * S3(p2), 0.013, 0.013, 0.013, 9);
    }
  }, sleek);
  built(f, (b3) => {
    for (let j = 5; j >= 0; j--) {
      let motif = function(t, s3) {
        const pt = fn(t), w = width(t);
        return [pt[0], pt[1] + w * 0.261 * (1 - Math.abs(s3)) + 4e-3, pt[2] + w * s3];
      };
      const extent = 0.975 - j * 0.059;
      const a3 = j * 0.159 + 0.023, z2 = 0.204 - 0.0841 * j;
      const fn = (x) => [x * extent * C4(a3) - 0.046, x * 0.103 + 0.074 * x * x - 0.017 * j, 0.011 + z2 - 0.561 * x * S3(a3) + 0.086 * S3(pi3 * x)];
      const width = (x) => 0.093 * (0.89 + 0.41 * S3(pi3 * x)) * (1 - x ** 3.47) + 1e-3;
      leaf5(b3, fn, width, 0.261, j === 0 ? [crimson2, ember, lemon9] : j === 1 ? [16438921, silk2, gold22] : j === 5 ? [jade2, 1612433, lemon9] : j === 2 ? [lacquer, ember, gold22] : [13974313, j % 2 ? ember : crimson2, gold22], 585e-5);
      b3.sheet(j % 2 ? gold22 : cream6, 6, 2, (x, y) => motif(0.64 + 0.106 * (1 - Math.abs(y * 2 - 1)) + 0.048 * x, (y * 2 - 1) * 0.953));
    }
  }, sleek);
  return { joint, f };
}
function streamer(g, s2) {
  return trace(g, 41, (x, t, fold, dynamics) => {
    const a3 = x * x, delay = t * 6.31 - x * 6.51;
    const tip = V2(s2 * (0.092 + x * 0.463 + S3(delay * 0.68) * 0.119 * a3), -0.052 - 0.212 * x + S3(delay) * 0.126 * x, -0.319 - x * (1.321 + 0.263 * dynamics));
    let width = (0.066 - 0.036 * x) * (0.076 + 0.924 * fold) * (1 - ramp(0.961, 1, x));
    return [tip.clone().add(V2(-width * S3(delay), width * C4(delay), 0)), tip.clone().add(V2(width * S3(delay), -width * C4(delay), 0))];
  }, new T4.MeshStandardMaterial({ side: T4.DoubleSide, color: s2 < 0 ? 15746085 : 16163088, roughness: 0.54, metalness: 0.21 }));
}
function swift(parent) {
  const root = group(parent), body2 = group(root), head = group(body2, 0, 0.16, 0.285);
  const feathers = [featherRig(body2, -1), featherRig(body2, 1)];
  const pennons = [streamer(body2, -1), streamer(body2, 1)];
  built(body2, (b3) => {
    b3.ball(ember, 0, 1e-3, -0.054, 0.252, 0.232, 0.521, 36);
    b3.ball(silk2, 0, -0.073, 0.01, 0.232, 0.191, 0.413, 34);
    b3.ball(lacquer, 0, 0.046, -0.079, 0.245, 0.207, 0.431, 34);
    b3.ball(15286312, 0, 0.09, -0.136, 0.212, 0.187, 0.412, 32);
    for (const s2 of [-1, 1]) {
      b3.in(0, 0, 0, 0, () => {
        const p2 = (t) => [s2 * (0.026 + 0.452 * t + 0.115 * S3(pi3 * t)), 0.018 + 0.052 * t + 0.109 * t * t, -0.361 - 0.701 * t];
        const f = (t, h2, d = 0) => {
          const [x, y, z] = p2(t);
          return [x + s2 * h2 * (0.143 - 0.142 * t), y + d, z - 0.011 * h2];
        };
        b3.sheet(s2 === 1 ? ember : crimson2, 18, 3, (x, y) => f(x, y * 2 - 1));
        for (const i of [-1, 1]) b3.path(gold22, Array.from({ length: 13 }, (_, k) => f(k / 12, i)), 64e-4, 16, 6);
        b3.sheet(lemon9, 8, 2, (x, y) => f(0.317 + 0.19 * y + 0.065 * x, y * 2 - 1, 4e-3));
      });
      b3.in(0.2 * s2, 0.057, -0.153, s2 * 0.24, () => {
        for (let j = 0; j < 3; j++) b3.ball(j === 1 ? gold22 : silk2, s2 * 0.017, -0.03 * j, -0.064 * j, 0.033, 0.017, 0.113, 14);
      }, s2 * 0.47);
    }
    b3.cyl(16037442, 0, 0.061, 0.306, 0.239, 0.242, 0.05, 32, 0, 0, 0.293);
    b3.cyl(jade2, 0, 0.078, 0.286, 0.246, 0.237, 0.048, 32, 0, 0, 0.279);
  }, sleek);
  const eyes2 = [];
  built(head, (b3) => {
    b3.ball(ember, 0, 0, 0, 0.239, 0.217, 0.266, 38);
    b3.ball(16773587, 0, -0.044, 0.079, 0.224, 0.175, 0.229, 36);
    b3.ball(15740964, 0, 0.103, -0.022, 0.233, 0.151, 0.248, 39);
    b3.cyl(11423257, 0, -0.024, 0.314, 5e-3, 0.096, 0.192, 8, 0, 0, pi3 * 0.5);
    b3.cyl(sun8, 0, -8e-3, 0.32, 3e-3, 0.097, 0.211, 8, 0, 0, pi3 * 0.5);
    for (const s2 of [-1, 1]) {
      b3.in(0.038 * s2, 0.183, -0.031, -0.312 * s2, () => {
        b3.path(lacquer, [[0, 0, 0], [0, 0.017, -0.099], [s2 * 0.023, 0.097, -0.192], [s2 * 0.031, 0.138, -0.311]], 0.028, 14, 8);
        b3.ball(gold22, 0.031 * s2, 0.142, -0.311, 0.037, 0.037, 0.055, 20);
      });
      b3.ball(16552042, s2 * 0.2, -0.048, 0.167, 0.033, 0.024, 0.063, 26);
    }
    b3.in(0, 0.169, 0.192, 0, () => b3.box(lemon9, 0, 0, 0, 0.069, 0.071, 0.011, 0, pi3 * 0.25, -0.39));
  }, { metalness: 0.121, roughness: 0.42 });
  for (const s2 of [-1, 1]) {
    const eye3 = group(head, s2 * 0.184, 0.041, 0.17);
    eye3.rotation.y = s2 * 0.794;
    eyes2.push(eye3);
    built(eye3, (b3) => {
      b3.ball(10170655, 0, 0, -0.019, 0.084, 0.087, 0.041, 25);
      b3.ball(ink13, 0, 0, 0, 0.069, 0.077, 0.031, 28);
      b3.ball(jade2, 0, -0.023, 0.015, 0.051, 0.043, 0.018, 25);
      b3.ball(333356, 0, 6e-3, 0.018, 0.046, 0.055, 0.021, 26);
      b3.ball(white12, -0.013, 0.033, 0.038, 0.021, 0.022, 9e-3, 21);
      b3.ball(16571023, 0.021, -0.023, 0.037, 8e-3, 8e-3, 5e-3, 16);
    }, { roughness: 0.214, metalness: 0.214 });
  }
  const bell2 = group(body2, 0, -0.128, 0.327);
  built(bell2, (b3) => {
    b3.tor(gold22, 0, -0.026, 0.014, 0.031, 8e-3, true, 20, 6);
    b3.cyl(brass5, 0, -0.094, 0, 0.029, 0.07, 0.087, 27);
    b3.ball(gold22, 0, -0.081, 0, 0.053, 0.051, 0.051, 22);
    b3.cyl(lemon9, 0, -0.133, 0, 0.068, 0.077, 0.016, 25);
    b3.ball(14712344, 0, -0.153, 0, 0.024, 0.031, 0.024, 20);
  }, { roughness: 0.286, metalness: 0.44 });
  const heart = halo(bell2, [0, -0.126, 0.059], 0.435, 16756545, 0.56);
  const brush2 = group(body2);
  const trails = [];
  const tip1 = V2(-1.687, 0.256, 0.121), tip2 = V2(1.687, 0.256, 0.121);
  function beat(t, energy2 = 0.62, fold = 1, glint = 0) {
    const phase = t * 11.61;
    body2.rotation.set(0.036 * S3(phase - 1.1) - 0.047, 0.026 * S3(t * 2.8), 0.042 * C4(t * 3.87));
    head.rotation.set(0.048 + 0.077 * C4(t * 2.91) + 0.044 * S3(phase), 0.169 * S3(t * 2.612), 0.112 * C4(t * 2.438));
    bell2.rotation.set(0.27 + 0.27 * S3(phase + 0.78), 0.261 * S3(t * 4.07), 0.127 * C4(phase - 0.276));
    for (let j = 0; j < 2; j++) {
      const s2 = j * 2 - 1, { joint, f } = feathers[j];
      joint.rotation.set(0.081 - 0.138 * C4(phase), s2 * (1 - fold) * 1.139, s2 * (0.094 + (0.124 + 0.76 * energy2) * S3(phase)));
      f.rotation.set(-0.056 - 0.228 * energy2 * C4(phase - 0.5), s2 * (0.12 + 0.179 * C4(phase + 0.172)), s2 * (-0.134 + (0.152 + 0.434 * energy2) * S3(phase - 0.946)));
      eyes2[j].scale.y = 0.064 + 0.936 * (1 - pulse((t + 1.527) % 3.173 - 0.12, 0.076));
      pennons[j].update(t, fold, energy2);
    }
    heart.material.opacity = 0.25 + 0.147 * S3(phase) + 0.971 * glint;
    heart.scale.setScalar(0.481 + 0.48 * glint);
  }
  function follow(pos, aim, roll = 0, size2 = 1) {
    root.position.copy(v(pos));
    root.up.copy(u);
    root.lookAt(v(aim));
    root.rotateZ(roll);
    root.scale.setScalar(size2);
  }
  return { root, body: body2, head, bell: bell2, beat, follow, feathers };
}

// encore/maestro.mjs
var { milk: milk13, white: white13, gold: gold23, cream: cream7, red: red17, brass: brass6, sea: sea4, aqua: aqua11, ink: ink14, blue: blue17, crimson: crimson3, lemon: lemon10 } = colour;
var indigo = 533829;
var royal = 803956;
var berry3 = 14355254;
function skate(parent, side) {
  const g = group(parent, 0.211 * side, 0, 0);
  built(g, (b3) => {
    b3.ball(berry3, 0, 0.228, 0.049, 0.193, 0.128, 0.32, 27);
    b3.ball(indigo, 0, 0.156, 0.054, 0.203, 0.081, 0.326, 27);
    b3.ball(16738606, 0, 0.259, 0.143, 0.194, 0.123, 0.229, 27);
    b3.cyl(berry3, 0, 0.329, -0.05, 0.169, 0.141, 0.168, 24);
    b3.cyl(milk13, 0, 0.397, -0.05, 0.18, 0.166, 0.064, 24);
    b3.ball(milk13, 0, 0.313, 0.186, 0.136, 0.091, 0.122, 27);
    for (let k = 0; k < 3; k++) b3.rod(gold23, [-0.105, 0.387 - k * 0.013, 0.106 + k * 0.055], [0.105, 0.387 - k * 0.013, 0.105 + k * 0.055], 0.016, 8);
    for (let k of [-1, 1]) {
      b3.rod(brass6, [0, 0.121, k * 0.146], [0, 0.044, k * 0.146], 0.033, 8);
      b3.rod(gold23, [0, 0.121, k * 0.146], [0, 0.044, k * 0.146 + k * 0.061], 0.019, 7);
    }
    b3.path(white13, [[0, 0.091, -0.312], [0, 0.034, -0.212], [0, 0.028, 0.157], [0, 0.051, 0.294], [0, 0.117, 0.361]], 0.028, 24, 7);
    b3.ball(gold23, 0, 0.117, 0.361, 0.034, 0.034, 0.034, 11);
    b3.ball(gold23, 0.171 * side, 0.253, 0, 0.03, 0.069, 0.067, 16);
  });
  return g;
}
function scarf2(p2, side) {
  const g = group(p2, 0.052 * side, 1.173, -0.344);
  const stripe = trace(g, 34, (q3, t) => {
    const pos = V2(side * (0.056 + 0.283 * q3) + 0.218 * S3(q3 * 11 - 7 * t) * q3, q3 * (0.224 + 0.205 * side - 0.32 * q3) + 0.154 * S3(q3 * 9 - 12 * t) * q3, -q3 * (1.247 + 0.238 * side));
    const u2 = V2(0.065 * C4(q3 * 5 + t * 3), 0.091 + 0.031 * S3(q3 * 5 + t * 3), 0.019).multiplyScalar(0.816 + 0.431 * q3);
    return [pos.clone().sub(u2), pos.clone().add(u2)];
  }, material(side < 0 ? 14882627 : 16732208, { roughness: 0.482, side: T4.DoubleSide }));
  return stripe.update;
}
function maestro(parent) {
  const g = group(parent), coat = group(g, 0, 0.391, 0);
  built(coat, (b3) => {
    b3.ball(indigo, 0, 0.414, 0, 0.471, 0.534, 0.407, 42);
    b3.ball(white13, 0, 0.443, 0.119, 0.426, 0.483, 0.354, 44);
    b3.ball(royal, 0, 0.387, -0.263, 0.301, 0.375, 0.263, 31);
    b3.ball(indigo, 0, 0.196, -0.428, 0.22, 0.147, 0.31, 24);
    for (const side of [-1, 1]) {
      b3.path(royal, [[0.201 * side, 0.827, 0.301], [0.311 * side, 0.57, 0.319], [0.442 * side, 0.387, 0.15], [0.459 * side, 0.251, -0.078]], 0.082, 24, 10);
      b3.path(gold23, [[0.201 * side, 0.823, 0.379], [0.294 * side, 0.58, 0.398], [0.431 * side, 0.337, 0.224]], 0.016, 21, 8);
      b3.in(0.115 * side, 0.733, 0.432, 0, () => {
        b3.ball(berry3, 0, 0, 0, 0.136, 0.103, 0.069, 22);
        b3.ball(red17, 0.036 * side, 0.036, 0.051, 0.071, 0.029, 0.016, 17);
      }, side * 0.19);
    }
    b3.ball(gold23, 0, 0.726, 0.491, 0.059, 0.066, 0.048, 21);
    for (let j = 0; j < 2; j++) b3.ball(indigo, 0, 0.516 - 0.136 * j, 0.468, 0.042, 0.044, 0.021, 19);
    b3.ball(crimson3, 0, 0.829, 0, 0.414, 0.126, 0.435, 37);
    b3.tor(gold23, 0, 0.848, 0, 0.425, 0.015, false, 48);
  });
  const arms = [], feet3 = [], leg = [], scarfTails = [];
  for (const s2 of [-1, 1]) {
    const arm = group(coat, 0.352 * s2, 0.65, 8e-3);
    built(arm, (b3) => {
      b3.sheet(indigo, 30, 24, (u2, r2) => {
        const x = u2 * 0.656, y = -0.029 + 0.067 * S3(pi3 * u2), inv = Math.pow(max3(0, S3(pi3 * u2 ** 0.617)), 0.639);
        return [s2 * x, y + 0.101 * S3(tau3 * r2) * inv, -0.341 * u2 * u2 + 0.216 * inv * C4(tau3 * r2)];
      });
      b3.sheet(white13, 30, 13, (u2, r2) => {
        const x = u2 * 0.67, y = -0.037 + 0.065 * S3(pi3 * u2), inv = Math.pow(max3(0, S3(pi3 * u2 ** 0.617)), 0.639);
        return [s2 * x, y - 0.099 * S3(pi3 * r2) * inv, -0.331 * u2 * u2 + 0.221 * inv * C4(pi3 * r2)];
      });
      b3.in(s2 * 0.454, 0.024, -0.158, 0.78 * s2, () => {
        b3.cyl(gold23, 0, 0, 0, 0.128, 0.129, 0.053, 22, 0, pi3 / 2);
        b3.ball(red17, 0, 0.079, 0.018, 0.038, 0.034, 0.062, 17);
      });
    });
    const lg = group(g, s2 * 0.218, 0.416, -0.021);
    built(lg, (b3) => {
      b3.cyl(indigo, 0, 0.04, 0, 0.139, 0.113, 0.268, 26);
      b3.cyl(cream7, 0, 2e-3, 0, 0.137, 0.118, 0.076, 23);
    });
    arms.push({ s: s2, arm });
    feet3.push({ s: s2, ft: skate(g, s2), lg });
    scarfTails.push(scarf2(g, s2));
  }
  const face2 = group(coat, 0, 0.871, 0.016);
  built(face2, (b3) => {
    b3.ball(indigo, 0, 0.345, 0, 0.59, 0.531, 0.535, 57);
    b3.ball(white13, 0, 0.198, 0.158, 0.538, 0.302, 0.401, 48);
    for (const s2 of [-1, 1]) {
      b3.ball(white13, s2 * 0.192, 0.352, 0.31, 0.32, 0.339, 0.244, 42);
      b3.ball(16750967, s2 * 0.345, 0.2, 0.467, 0.106, 0.062, 0.039, 26);
      b3.ball(cream7, s2 * 0.371, 0.205, 0.5, 0.028, 0.012, 0.011, 13);
      b3.path(royal, [[s2 * 0.107, 0.572, 0.482], [s2 * 0.19, 0.606, 0.478], [s2 * 0.276, 0.592, 0.461]], 0.022, 15, 8);
      b3.in(0.554 * s2, 0.352, -0.038, s2 * pi3 / 2, () => {
        for (const [j, c] of [royal, brass6, gold23, ink14, aqua11].entries()) {
          const r2 = [0.218, 0.192, 0.181, 0.155, 0.117][j];
          b3.cyl(c, 0, 0, 0.029 * j, r2, r2, 0.1, 33, 0, 0, pi3 / 2);
        }
        b3.ball(cream7, 0, 0, 0.188, 0.019, 0.078, 0.023, 14);
        b3.ball(cream7, 0, 0, 0.189, 0.059, 0.021, 0.023, 14);
      });
    }
    b3.path(ink14, [[-0.56, 0.398, 0], [-0.484, 0.718, 0], [-0.218, 0.891, 0], [0.169, 0.921, 0], [0.49, 0.731, 0], [0.56, 0.416, 0]], 0.042, 38, 10);
    b3.in(-0.089, 0.812, -0.069, 0.071, () => {
      b3.cyl(berry3, 0, 0, 0, 0.366, 0.334, 0.087, 36);
      b3.ball(15607358, 0, 0.063, 0, 0.428, 0.126, 0.382, 39);
      b3.tor(gold23, 0, -0.024, 0, 0.339, 0.019, false, 38);
      b3.ball(gold23, 0, 0.213, 0, 0.072, 0.053, 0.068, 23);
      b3.ball(crimson3, 0, 0.224, 0, 0.042, 0.049, 0.042, 17);
    }, 0.205, -0.12);
    b3.ball(16474903, 0, 0.146, 0.558, 0.139, 0.057, 0.086, 25);
    b3.ball(16756002, 0, 0.212, 0.557, 0.167, 0.087, 0.155, 31);
    b3.ball(16768333, -0.03, 0.247, 0.612, 0.092, 0.046, 0.068, 16);
  });
  const eyes2 = [-1, 1].map((s2) => {
    const eye3 = group(face2, 0.196 * s2, 0.381, 0.524);
    built(eye3, (b3) => {
      b3.ball(398635, 0, 0, 0, 0.089, 0.122, 0.051, 33);
      b3.ball(1281690, 0, -0.033, 0.032, 0.067, 0.076, 0.021, 25);
      b3.ball(399409, -0.011, 6e-3, 0.039, 0.066, 0.092, 0.026, 31);
      b3.ball(white13, -0.029, 0.051, 0.066, 0.034, 0.038, 0.021, 22);
      b3.ball(white13, 0.028, -0.047, 0.062, 0.012, 0.013, 0.011, 18);
    });
    return eye3;
  });
  for (const pair of feet3) {
    const pos = pair.ft.children[0].geometry.getAttribute("position");
    pair.blade = [];
    pair.raise = 0;
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) < 0.075) pair.blade.push(V2().fromBufferAttribute(pos, i));
  }
  const mark = V2();
  function pin(height, jump) {
    g.updateWorldMatrix(true, true);
    let minGap = 1e4;
    for (const f of feet3) {
      const { ft, lg, blade, raise } = f;
      const clearance = 0.244 * raise + 1.497 * jump;
      for (let j = 0; j < 5; j++) {
        let gap = 1e4;
        for (const b3 of blade) {
          mark.copy(b3).applyMatrix4(ft.matrixWorld);
          gap = min3(gap, mark.y - height(mark.x, mark.z));
        }
        const dy = (clearance - gap) / g.matrixWorld.elements[5];
        if (abs3(dy) < 2e-6) break;
        ft.position.y += dy;
        lg.position.y += dy;
        ft.updateWorldMatrix(true, false);
      }
      for (const b3 of blade) {
        mark.copy(b3).applyMatrix4(ft.matrixWorld);
        minGap = min3(minGap, mark.y - height(mark.x, mark.z));
      }
    }
    return minGap;
  }
  function dance(t, turn, accent, tilt, heave = 0) {
    const cycle = tau3 * t, hop = abs3(C4(cycle)) ** 1.871;
    coat.position.y = 0.415 + 0.054 * hop + 0.072 * accent;
    coat.rotation.set(0.057 + 0.081 * C4(cycle) + 0.112 * accent, -0.133 + 0.249 * S3(cycle), 0.098 * C4(cycle) + 0.201 * tilt);
    face2.rotation.set(-0.054 + 0.063 * S3(cycle * 2), turn - 0.214 * S3(cycle + 0.314), 0.153 * C4(cycle - 0.42) - 0.091 * tilt);
    for (const eye3 of eyes2) eye3.scale.y = 1 - 0.964 * pulse(frac(t * 0.209 + 0.264) - 0.5, 0.0173);
    for (const { s: s2, arm } of arms) {
      arm.rotation.z = (0.437 + 0.292 * C4(cycle * s2 + 1.972 * s2) + 0.622 * accent) * s2;
      arm.rotation.x = 0.633 - 0.553 * accent;
      arm.rotation.y = s2 * 0.284 - 0.329 * C4(cycle);
    }
    for (const pair of feet3) {
      const { s: s2, ft, lg } = pair;
      const lift = max3(0, S3(cycle) * s2), stride = C4(cycle) * s2;
      pair.raise = lift;
      ft.position.set(s2 * (0.209 + 0.163 * lift + 0.22 * heave), 0.244 * lift + 0.144 * heave, min3(0.34, 0.32 * stride + 0.147 * s2 * heave));
      ft.rotation.set(0.243 * lift - 0.359 * heave * s2, 0.234 * s2, -0.17 * s2 * lift);
      lg.position.copy(ft.position);
      lg.position.y += 0.436;
      lg.position.z -= 0.031;
      lg.rotation.x = -0.931 * stride;
    }
    for (const f of scarfTails) f(t);
  }
  return { g, coat, face: face2, dance, pin };
}

// ../cetacean/whale.mjs
import * as T47 from "three";
var PI3 = Math.PI;
var TAU = PI3 * 2;
var clamp3 = T47.MathUtils.clamp;
var lerp = T47.MathUtils.lerp;
var C8 = {
  navy: 474197,
  deep: 339011,
  blue: 1277851,
  teal: 1280913,
  jade: 3585699,
  ivory: 16773588,
  white: 15988712,
  wood: 9195841,
  woodLight: 13603424,
  gold: 15314509,
  brass: 11631669,
  amber: 16764786,
  coral: 15101009,
  red: 11944516,
  roof: 1473416,
  roofLight: 6075564,
  wall: 16046506,
  shadow: 8081471,
  glass: 7788755,
  black: 532276
};
function mat3(color, roughness = 0.52, metalness = 0, extra2 = {}) {
  return new T47.MeshStandardMaterial({ color, roughness, metalness, ...extra2 });
}
function attachBatch(parent, yard, material2, name) {
  const m = yard.mesh(material2, name);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function rod4(y, c, a3, b3, r2 = 0.035, n = 9) {
  y.rod(c, a3, b3, r2, n);
}
function path3(y, c, p2, r2 = 0.035, n = 36) {
  y.path(c, p2, r2, n, 7);
}
function ball3(parent, material2, p2, s2, name) {
  const m = new T47.Mesh(new T47.SphereGeometry(1, 40, 24), material2);
  m.position.set(...p2);
  m.scale.set(...s2);
  m.name = name;
  parent.add(m);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function tube(parent, material2, p2, r2, name, n = 80) {
  const curve5 = new T47.CatmullRomCurve3(p2.map((a3) => new T47.Vector3(...a3)));
  const m = new T47.Mesh(new T47.TubeGeometry(curve5, n, r2, 8, false), material2);
  m.name = name;
  parent.add(m);
  return m;
}
function colorMix(a3, b3, t) {
  return new T47.Color(a3).lerp(new T47.Color(b3), clamp3(t, 0, 1));
}
var sections = [[-17, 0.23, 0.35, -0.1], [-15.4, 0.53, 0.67, -0.05], [-13, 1, 1.1, 0], [-10, 1.8, 1.9, 0.16], [-7, 2.85, 2.95, 0.22], [-4, 3.66, 3.85, 0.15], [0, 4.1, 4.55, 0.05], [4, 4.2, 4.8, 0.02], [8, 4, 4.72, -0.02], [11.5, 3.7, 4.38, -0.08], [14, 3.4, 4.04, -0.17], [16.1, 2.9, 3.46, -0.26], [17.15, 1.82, 2.37, -0.28], [17.75, 0.01, 0.02, -0.28]];
function profile(x) {
  let k = 0;
  while (k < sections.length - 2 && x > sections[k + 1][0]) k++;
  const a3 = sections[k], b3 = sections[k + 1], p2 = sections[Math.max(0, k - 1)], q3 = sections[Math.min(sections.length - 1, k + 2)];
  const u2 = clamp3((x - a3[0]) / (b3[0] - a3[0]), 0, 1), out = [];
  for (let j = 1; j < 4; j++) {
    const m0 = (b3[j] - p2[j]) / (b3[0] - p2[0]) * (b3[0] - a3[0]);
    const m1 = (q3[j] - a3[j]) / (q3[0] - a3[0]) * (b3[0] - a3[0]);
    out.push((2 * u2 * u2 * u2 - 3 * u2 * u2 + 1) * a3[j] + (u2 * u2 * u2 - 2 * u2 * u2 + u2) * m0 + (-2 * u2 * u2 * u2 + 3 * u2 * u2) * b3[j] + (u2 * u2 * u2 - u2 * u2) * m1);
  }
  return out;
}
function surface(x, a3, offset = 0) {
  const [ry, rz, cy2] = profile(x);
  return [x, cy2 + (ry + offset) * Math.cos(a3), (rz + offset) * Math.sin(a3)];
}
function bodyGeometry() {
  const N = 144, R = 96, pos = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const x = lerp(-17, 17.75, i / N), [ry, rz, cy2] = profile(x);
    for (let j = 0; j <= R; j++) {
      const a3 = j / R * TAU, c = Math.cos(a3), s2 = Math.sin(a3), yy = cy2 + ry * c;
      pos.push(x, yy, rz * s2);
      let co2 = colorMix(C8.navy, C8.teal, Math.pow(clamp3(1 - c, 0, 1), 0.7) * 0.72);
      if (c < -0.18) co2 = colorMix(C8.teal, C8.white, T47.MathUtils.smoothstep(-c, 0.18, 0.43));
      if (c > -0.18 && c < 0.58) co2.lerp(new T47.Color(C8.blue), 0.2 * Math.sin(i / N * PI3));
      col.push(co2.r, co2.g, co2.b);
      const k = i * (R + 1) + j;
      if (i && j) idx.push(k - R - 2, k, k - 1, k - R - 2, k - R - 1, k);
    }
  }
  const g = new T47.BufferGeometry();
  g.setAttribute("position", new T47.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T47.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function leafGeometry(points2, thickness = 0.2, segments = 48, rings2 = 12) {
  const curve5 = new T47.CatmullRomCurve3(points2.map((p2) => new T47.Vector3(p2[0], p2[1], p2[2])));
  const positions = [], colors5 = [], ix = [];
  for (let i = 0; i <= segments; i++) {
    const u2 = i / segments, p2 = curve5.getPoint(u2), w = lerp(points2[0][3], points2[points2.length - 1][3], u2);
    let kk = 0;
    while (kk < points2.length - 2 && u2 > (kk + 1) / (points2.length - 1)) kk++;
    const a3 = points2[kk][3], b3 = points2[kk + 1][3], ww = lerp(a3, b3, (u2 - kk / (points2.length - 1)) * (points2.length - 1));
    const tangent = curve5.getTangent(u2), across = new T47.Vector3(-tangent.z, 0, tangent.x).normalize();
    for (let j = 0; j <= rings2; j++) {
      const theta = j / rings2 * TAU, s2 = Math.sin(theta), c = Math.cos(theta);
      positions.push(p2.x + across.x * ww * s2, p2.y + thickness * Math.pow(Math.sin(PI3 * u2), 0.5) * c, p2.z + across.z * ww * s2);
      const co2 = colorMix(c < 0 ? C8.ivory : C8.navy, c < 0 ? C8.white : C8.teal, u2 * 0.7);
      colors5.push(co2.r, co2.g, co2.b);
      const k = i * (rings2 + 1) + j;
      if (i && j) ix.push(k - rings2 - 2, k, k - 1, k - rings2 - 2, k - rings2 - 1, k);
    }
  }
  const g = new T47.BufferGeometry();
  g.setAttribute("position", new T47.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T47.Float32BufferAttribute(colors5, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
function addHydrofoil(parent, points2, material2, name, thickness = 0.2) {
  const m = new T47.Mesh(leafGeometry(points2, thickness), material2);
  m.name = name;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function roof(y, x, z, baseY, w, d, h2, color = C8.roof) {
  const p2 = [x - w / 2, baseY, z - d / 2, x + w / 2, baseY, z - d / 2, x + w / 2, baseY, z + d / 2, x - w / 2, baseY, z + d / 2, x, baseY + h2, z - d * 0.24, x, baseY + h2, z + d * 0.24];
  const g = new T47.BufferGeometry();
  g.setAttribute("position", new T47.Float32BufferAttribute(p2, 3));
  g.setIndex([0, 1, 4, 1, 2, 5, 1, 5, 4, 2, 3, 5, 3, 0, 4, 3, 4, 5]);
  g.computeVertexNormals();
  y.push(g, color);
  y.box(C8.gold, x, baseY + 0.03, z, w + 0.08, 0.08, d + 0.08);
  rod4(y, C8.gold, [x, baseY + h2, z - d * 0.26], [x, baseY + h2, z + d * 0.26], 0.035);
}
function railing(y, a3, b3, height = 0.48) {
  const v4 = new T47.Vector3(...b3).sub(new T47.Vector3(...a3)), len = v4.length(), n = Math.max(1, Math.ceil(len / 0.6));
  for (let i = 0; i <= n; i++) {
    const t = i / n, p2 = a3.map((x, j) => lerp(x, b3[j], t));
    rod4(y, C8.brass, p2, [p2[0], p2[1] + height, p2[2]], 0.025);
  }
  rod4(y, C8.gold, [a3[0], a3[1] + height, a3[2]], [b3[0], b3[1] + height, b3[2]], 0.03);
  rod4(y, C8.brass, [a3[0], a3[1] + height * 0.48, a3[2]], [b3[0], b3[1] + height * 0.48, b3[2]], 0.018);
}
function createWhale(parent, options = {}) {
  const root = new T47.Group();
  root.name = "Kazemachi | Harbour Whale";
  parent.add(root);
  const bodyMat = mat3(16777215, 0.34, 0.12, { vertexColors: true }), townMat = mat3(16777215, 0.54, 0.16, { vertexColors: true, side: T47.DoubleSide });
  const goldMat = mat3(C8.gold, 0.3, 0.65), darkMat = mat3(C8.deep, 0.42, 0.08), ivoryMat = mat3(C8.white, 0.32, 0.02);
  const glowMat = mat3(C8.amber, 0.28, 0.3, { emissive: C8.amber, emissiveIntensity: 0.35 });
  const aquaGlow = mat3(C8.jade, 0.27, 0.12, { emissive: C8.jade, emissiveIntensity: 0.18 });
  const body2 = new T47.Mesh(bodyGeometry(), bodyMat);
  body2.name = "Continuous variable-section whale body";
  body2.castShadow = true;
  body2.receiveShadow = true;
  root.add(body2);
  const rest = new Float32Array(body2.geometry.attributes.position.array), bodyPos = body2.geometry.attributes.position;
  const flexible = [];
  const tailJoint = new T47.Group();
  tailJoint.position.set(-16.5, -0.1, 0);
  root.add(tailJoint);
  const tailLobes = [];
  for (const side of [-1, 1]) {
    const joint = new T47.Group();
    joint.name = side > 0 ? "Near tail fluke hinge" : "Far tail fluke hinge";
    tailJoint.add(joint);
    tailLobes.push(joint);
    addHydrofoil(joint, [[0, 0, 0, 0.35], [-1.1, 0.15, side * 1.8, 1.2], [-2.8, 0.35, side * 4.6, 1.65], [-4.8, 0.5, side * 7, 0.95], [-5.4, 0.65, side * 7.95, 0.015]], bodyMat, "Sculpted bifurcated tail fluke", 0.25);
    const y = new Yard();
    path3(y, C8.gold, [[0.05, 0.21, 0], [-1.2, 0.39, side * 1.8], [-2.8, 0.57, side * 4.5], [-4.8, 0.66, side * 7]], 0.065, 42);
    path3(y, C8.jade, [[-0.8, 0.26, side * 0.7], [-2, 0.45, side * 2.4], [-4.1, 0.55, side * 4.5], [-5.2, 0.58, side * 6.8]], 0.055, 40);
    attachBatch(joint, y, townMat, "Tail gilded tide lines");
  }
  const fins = [];
  for (const side of [-1, 1]) {
    const fin = new T47.Group();
    fin.name = side > 0 ? "Near pectoral shoulder" : "Far pectoral shoulder";
    fin.position.set(4.1, -1.05, side * 3.7);
    root.add(fin);
    fins.push({ root: fin, side });
    addHydrofoil(fin, [[0.3, 0, 0, 0.55], [-0.6, -0.45, side * 1.8, 1.25], [-2.6, -0.95, side * 4.5, 1.3], [-5, -1, side * 7.2, 0.75], [-6.4, -0.55, side * 8.1, 0.015]], bodyMat, "Long elegant pectoral fin", 0.25);
    const y = new Yard();
    path3(y, C8.gold, [[0.2, 0.15, 0], [-0.6, -0.18, side * 1.9], [-2.5, -0.68, side * 4.4], [-4.9, -0.76, side * 7.2]], 0.06, 44);
    path3(y, C8.ivory, [[-0.5, -0.4, side * 1], [-2.5, -0.8, side * 2.8], [-4.9, -0.98, side * 5.4], [-6.1, -0.57, side * 7.8]], 0.075, 42);
    attachBatch(fin, y, townMat, "Pectoral navigation inlay");
  }
  const dorsal = new T47.Group();
  dorsal.position.set(-8.5, 2.25, 0);
  root.add(dorsal);
  addHydrofoil(dorsal, [[1, 0, 0, 0.42], [-0.2, 1.1, 0, 0.5], [-1.5, 2.6, 0, 0.28], [-2.6, 3.1, 0, 0.015]], bodyMat, "Swept dorsal crest", 0.18);
  flexible.push({ root: dorsal, x: -8.5, y: 2.25, z: 0 });
  const smileYard = new Yard();
  for (const side of [-1, 1]) {
    const lip = [];
    for (let j = 0; j <= 44; j++) {
      const x = lerp(7, 17.58, j / 44), a3 = side * (1.98 - 0.1 * Math.sin(j / 44 * PI3));
      lip.push(surface(x, a3, 0.065));
    }
    path3(smileYard, C8.deep, lip, 0.088, 84);
    const lowerLip = [];
    for (let j = 0; j <= 40; j++) {
      const x = lerp(8.1, 17.2, j / 40), a3 = side * (2.07 - 0.1 * Math.sin(j / 40 * PI3));
      lowerLip.push(surface(x, a3, 0.072));
    }
    path3(smileYard, C8.gold, lowerLip, 0.042, 76);
    const cx = 7.65, cy2 = 0.1, cz = side * 4.68;
    const diamond = [[cx - 0.65, cy2, cz], [cx, cy2 + 0.9, cz - 0.01 * side], [cx + 0.65, cy2, cz], [cx, cy2 - 0.9, cz - 0.01 * side], [cx - 0.65, cy2, cz]];
    path3(smileYard, C8.gold, diamond, 0.045, 48);
    rod4(smileYard, C8.gold, [cx - 1.1, cy2, cz], [cx + 1.1, cy2, cz], 0.025);
    smileYard.ball(C8.amber, cx, cy2, cz + side * 0.025, 0.13, 0.13, 0.07, 16);
  }
  for (let k = -4; k <= 4; k++) {
    const z = k * 0.54, p2 = [];
    for (let j = 0; j <= 24; j++) {
      const x = lerp(1.4, 16.7, j / 24), [ry, rz, cy2] = profile(x), zz = z * Math.sin((x - 1.4) / 15.3 * PI3 * 0.78);
      const y = cy2 - ry * Math.sqrt(Math.max(0, 1 - (zz / rz) ** 2)) - 0.026;
      p2.push([x, y, zz]);
    }
    path3(smileYard, k % 2 ? 12835019 : 13886419, p2, 0.036, 48);
  }
  attachBatch(root, smileYard, townMat, "Mouth, throat pleats and cheek compasses");
  const eyes2 = [];
  for (const side of [-1, 1]) {
    const eg = new T47.Group();
    eg.name = side > 0 ? "Near expressive eye" : "Far expressive eye";
    eg.position.set(12.45, 0.7, side * 4.25);
    eg.scale.set(1.3, 1.3, 1);
    eg.quaternion.setFromUnitVectors(new T47.Vector3(0, 0, 1), new T47.Vector3(0.43, 0.06, side * 0.9).normalize());
    root.add(eg);
    ball3(eg, darkMat, [0, 0, 0], [1.13, 0.94, 0.27], "Soft dark eye surround");
    ball3(eg, ivoryMat, [0, 5e-3, 0.14], [0.92, 0.76, 0.28], "Warm ivory sclera");
    const iris2 = ball3(eg, mat3(C8.teal, 0.2, 0.22), [0.22, 0.02, 0.36], [0.57, 0.6, 0.115], "Sea-green iris");
    const ir = new T47.Mesh(new T47.TorusGeometry(0.48, 0.033, 10, 64), goldMat);
    ir.position.set(0.22, 0.02, 0.455);
    ir.scale.y = 1.03;
    eg.add(ir);
    ball3(eg, darkMat, [0.255, 0.035, 0.45], [0.32, 0.4, 0.075], "Large friendly pupil");
    ball3(eg, mat3(16777215, 0.1), [0.09, 0.24, 0.507], [0.14, 0.17, 0.045], "Large eye catchlight");
    ball3(eg, mat3(16777215, 0.1), [0.38, -0.13, 0.514], [0.057, 0.065, 0.025], "Small eye catchlight");
    tube(eg, mat3(C8.teal, 0.4), [[-0.94, 0.22, 0.19], [-0.62, 0.78, 0.18], [0, 0.94, 0.12], [0.64, 0.74, 0.13], [1, 0.27, 0.12]], 0.13, "Sweeping eyebrow", 42);
    const lid = new T47.Group();
    eg.add(lid);
    const lidMesh = ball3(lid, mat3(C8.teal, 0.38), [0, 0.57, 0.2], [0.98, 0.18, 0.3], "Upper eyelid");
    eyes2.push({ root: eg, lid: lidMesh });
  }
  const lightMeshes = [];
  for (const side of [-1, 1]) {
    for (let stripe = 0; stripe < 3; stripe++) {
      const p2 = [];
      for (let j = 0; j <= 72; j++) {
        const x = lerp(-13.8, 5.8, j / 72), a3 = side * (1.05 + stripe * 0.22 + 0.1 * Math.sin((x + 10) * 0.28));
        p2.push(surface(x, a3, 0.038));
      }
      const m = tube(root, stripe === 1 ? glowMat : goldMat, p2, stripe === 1 ? 0.055 : 0.038, "Long flowing navigation inlay");
      m.userData.rest = new Float32Array(m.geometry.attributes.position.array);
      lightMeshes.push(m);
    }
    for (let j = 0; j < 11; j++) {
      const x = -12 + j * 1.24, a3 = side * (1.52 + 0.05 * Math.sin(j)), p2 = surface(x, a3, 0.085);
      const m = ball3(root, glowMat, p2, [0.13, 0.13, 0.13], "Amber bioluminescent waymark");
      flexible.push({ root: m, x: p2[0], y: p2[1], z: p2[2] });
    }
  }
  const harness = new Yard(), deck = new Yard();
  for (const x of [-5.1, 4.9]) {
    const p2 = [];
    for (let j = 0; j <= 64; j++) p2.push(surface(x, lerp(-2.18, 2.18, j / 64), 0.1));
    path3(harness, C8.wood, p2, 0.19, 84);
    const a3 = [];
    for (let j = 0; j <= 64; j++) a3.push(surface(x, lerp(-2.2, 2.2, j / 64), 0.26));
    path3(harness, C8.gold, a3, 0.048, 84);
    for (const side of [-1, 1]) {
      rod4(harness, C8.brass, [x, 3.15, side * 2.75], [x, 4.8, side * 2.35], 0.13, 12);
      rod4(harness, C8.gold, [x, 2, side * 3.5], [x, 4.7, side * 3], 0.07, 10);
      harness.box(C8.gold, x, 3.03, side * 3, 0.7, 0.56, 0.15);
      harness.box(C8.deep, x, 3.04, side * 3.105, 0.36, 0.27, 0.04);
    }
  }
  deck.cyl(C8.brass, 0, 4.57, 0, 1, 1, 0.26, 64, 0, 0, 0);
  deck.in(0, 0, 0, 0, (y) => {
    y.cyl(C8.wood, 0, 4.68, 0, 1, 1, 0.26, 96);
  }, 0, 0, 1);
  for (let k = -19; k <= 19; k++) {
    const z = k * 0.17, w = 14.2 * Math.sqrt(Math.max(0, 1 - (z / 3.4) ** 2));
    deck.box(k % 3 ? C8.woodLight : 12353879, 0, 4.82, z, w, 0.16, 0.155);
  }
  for (const side of [-1, 1]) {
    const arc4 = [];
    for (let j = 0; j <= 48; j++) {
      const a3 = lerp(0, PI3, j / 48);
      arc4.push([7.12 * Math.cos(a3), 4.86, side * 3.41 * Math.sin(a3)]);
    }
    path3(deck, C8.gold, arc4, 0.12, 80);
    for (let j = 1; j < 15; j++) {
      const a3 = PI3 * j / 15, x = 7.05 * Math.cos(a3), z = side * 3.34 * Math.sin(a3);
      rod4(deck, C8.brass, [x, 4.88, z], [x, 5.45, z], 0.03);
    }
    const upper = arc4.map((p2) => [p2[0], 5.45, p2[2]]);
    path3(deck, C8.gold, upper, 0.035, 80);
    for (const x of [-3.8, 0, 3.8]) {
      const [ry, rz, cy2] = profile(x), anchorY = cy2 + ry * Math.sqrt(Math.max(0, 1 - (3.25 / rz) ** 2));
      path3(harness, C8.brass, [[x, anchorY - 0.04, side * 3.25], [x, 3.8, side * 3.7], [x, 4.65, side * 4.4]], 0.09, 24);
    }
  }
  attachBatch(root, harness, townMat, "Leather saddle and structural brass ribs");
  attachBatch(root, deck, townMat, "Elliptical planked town deck");
  const city = new T47.Group();
  city.name = "Living harbour on the whale back";
  root.add(city);
  const buildings = new Yard(), details = new Yard();
  const lamps2 = [];
  function house(x, z, w, d, h2, roofColor, turn = 0) {
    const y0 = 4.94;
    buildings.in(x, y0, z, turn, (y) => {
      y.box(C8.brass, 0, 0.08, 0, w + 0.15, 0.16, d + 0.15);
      y.box(C8.wall, 0, h2 / 2, 0, w, h2, d);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) y.box(C8.wood, sx * (w / 2 - 0.035), h2 / 2, sz * (d / 2 - 0.035), 0.08, h2, 0.08);
      y.box(C8.wood, 0, h2 * 0.62, 0, w + 0.05, 0.08, d + 0.05);
      roof(y, 0, 0, h2, w + 0.34, d + 0.34, 0.66, roofColor);
      y.box(C8.deep, 0, 0.41, d / 2 + 0.018, 0.34, 0.76, 0.045);
      y.box(C8.gold, 0.12, 0.4, d / 2 + 0.05, 0.04, 0.05, 0.04);
      for (const side of [-1, 1]) {
        y.box(C8.wood, side * w * 0.28, h2 * 0.69, d / 2 + 0.025, 0.36, 0.42, 0.05);
        y.box(C8.glass, side * w * 0.28, h2 * 0.69, d / 2 + 0.055, 0.27, 0.33, 0.025);
        y.box(C8.gold, side * w * 0.28, h2 * 0.69, d / 2 + 0.076, 0.022, 0.35, 0.02);
        y.box(C8.gold, side * w * 0.28, h2 * 0.69, d / 2 + 0.076, 0.28, 0.022, 0.02);
        y.box(C8.wood, side * w * 0.28, h2 * 0.69 - 0.28, d / 2 + 0.16, 0.44, 0.12, 0.3);
        for (let j = 0; j < 4; j++) y.ball(j % 2 ? C8.coral : 8632686, side * w * 0.28 + (j - 1.5) * 0.09, h2 * 0.69 - 0.17, d / 2 + 0.19, 0.065, 0.06, 0.065, 8);
      }
      y.cyl(C8.wood, w * 0.3, h2 + 0.52, -d * 0.2, 0.12, 0.15, 0.65, 10);
      y.cyl(C8.gold, w * 0.3, h2 + 0.86, -d * 0.2, 0.19, 0.19, 0.07, 10);
    });
  }
  house(-4.6, 0.7, 1.85, 1.55, 1.75, C8.coral, -0.12);
  house(-2.3, -1.25, 1.65, 1.55, 2.3, C8.roof, 0.1);
  house(-0.8, 1.2, 1.7, 1.6, 1.9, C8.roofLight, -0.07);
  house(2, 1.35, 1.65, 1.45, 1.85, C8.coral, 0.08);
  house(4.45, 0, 1.7, 1.7, 2.35, C8.roof, -0.14);
  house(2.95, -1.65, 1.35, 1.2, 1.55, C8.woodLight, 0.06);
  buildings.box(C8.wood, -0.1, 4.99, 3.62, 9.2, 0.22, 1.2);
  for (let i = -8; i <= 8; i++) buildings.box(i % 2 ? C8.woodLight : 11827019, i * 0.51, 5.13, 3.62, 0.48, 0.08, 1.2);
  railing(buildings, [-4.6, 5.15, 4.2], [4.5, 5.15, 4.2], 0.55);
  for (const x of [-4.2, 0, 4.2]) {
    rod4(buildings, C8.brass, [x, 3.8, 3.6], [x, 4.98, 4.12], 0.08);
    rod4(buildings, C8.brass, [x, 4.98, 2.9], [x, 4.98, 4.12], 0.08);
  }
  const bridgeZ = -3.1, bridgeA = -4, bridgeB = 3.8;
  for (const x of [bridgeA, bridgeB]) {
    for (const z of [bridgeZ - 0.43, bridgeZ + 0.43]) {
      buildings.box(C8.brass, x, 6.13, z, 0.14, 2.55, 0.14);
      buildings.ball(C8.gold, x, 7.45, z, 0.16, 0.16, 0.16, 12);
      rod4(buildings, C8.brass, [x, 4.94, z], [x + (x < 0 ? 0.7 : -0.7), 5.55, z], 0.065);
    }
    rod4(buildings, C8.gold, [x, 7.2, bridgeZ - 0.53], [x, 7.2, bridgeZ + 0.53], 0.065);
  }
  for (let j = 0; j < 30; j++) {
    const u2 = j / 29, x = lerp(bridgeA, bridgeB, u2), by = 6.05 - 0.62 * Math.sin(PI3 * u2);
    buildings.box(j % 3 ? C8.woodLight : C8.wood, x, by, bridgeZ, 0.245, 0.09, 0.8, 0, Math.cos(PI3 * u2) * -0.075);
    for (const side of [-1, 1]) {
      if (j % 2 === 0) rod4(buildings, C8.brass, [x, by, bridgeZ + side * 0.4], [x, by + 0.7, bridgeZ + side * 0.4], 0.016, 6);
      if (j % 3 === 0) rod4(buildings, C8.gold, [x, by + 0.7, bridgeZ + side * 0.4], [x, 7.25 - 0.56 * Math.sin(PI3 * u2), bridgeZ + side * 0.4], 0.014, 6);
    }
  }
  for (const side of [-1, 1]) {
    path3(buildings, C8.gold, Array.from({ length: 40 }, (_, j) => {
      const u2 = j / 39;
      return [lerp(bridgeA, bridgeB, u2), 7.25 - 0.56 * Math.sin(PI3 * u2), bridgeZ + side * 0.4];
    }), 0.028, 64);
    path3(buildings, C8.wood, Array.from({ length: 40 }, (_, j) => {
      const u2 = j / 39;
      return [lerp(bridgeA, bridgeB, u2), 6.75 - 0.62 * Math.sin(PI3 * u2), bridgeZ + side * 0.4];
    }), 0.021, 64);
  }
  const ox = 0.2, oz = -0.65;
  for (const a3 of [0, PI3 / 2, PI3, PI3 * 1.5]) rod4(buildings, C8.brass, [ox + Math.cos(a3) * 1.18, 4.94, oz + Math.sin(a3) * 1.18], [ox + Math.cos(a3) * 1.18, 7.15, oz + Math.sin(a3) * 1.18], 0.1, 12);
  buildings.cyl(C8.brass, ox, 7.15, oz, 1.55, 1.55, 0.18, 64);
  buildings.cyl(C8.ivory, ox, 7.68, oz, 1.3, 1.35, 1.02, 48);
  buildings.cyl(C8.roof, ox, 8.23, oz, 1.45, 1.45, 0.12, 64);
  buildings.ball(C8.brass, ox, 8.27, oz, 1.39, 1.3, 1.39, 48);
  buildings.tor(C8.gold, ox, 8.25, oz, 1.4, 0.045, false, 72, 8);
  for (let j = 0; j < 8; j++) {
    const a3 = TAU * j / 8;
    buildings.in(ox + 1.31 * Math.sin(a3), 7.77, oz + 1.31 * Math.cos(a3), a3, (y) => {
      y.box(C8.deep, 0, 0, 0, 0.32, 0.47, 0.08);
      y.box(C8.glass, 0, 0, 0.05, 0.24, 0.37, 0.02);
    });
  }
  for (let j = 0; j < 13; j++) {
    const u2 = j / 12, x = lerp(-2.6, -0.4, u2), yy = lerp(5, 7.15, u2);
    buildings.box(C8.woodLight, x, yy, oz + 1.9, 0.24, 0.12, 0.7);
  }
  for (const side of [-1, 1]) rod4(buildings, C8.brass, [-2.7, 5.6, oz + 1.9 + side * 0.38], [-0.35, 7.8, oz + 1.9 + side * 0.38], 0.035);
  buildings.rod(C8.brass, [ox, 9.35, oz], [ox, 10.2, oz], 0.045, 10);
  buildings.tor(C8.gold, ox, 10.14, oz, 0.42, 0.045, true, 64, 8);
  buildings.ball(C8.amber, ox, 10.14, oz, 0.12, 0.12, 0.12, 16);
  const telescope = new T47.Group();
  telescope.position.set(ox, 8.7, oz);
  city.add(telescope);
  const tel = new Yard();
  tel.rod(C8.brass, [0, 0, 0.6], [0, 0.65, 2], 0.2, 20);
  tel.rod(C8.navy, [0, 0.6, 1.91], [0, 0.68, 2.12], 0.235, 24);
  tel.ball(C8.glass, 0, 0.68, 2.13, 0.2, 0.2, 0.08, 24);
  tel.rod(C8.gold, [0, 0, 0], [0, 0.1, 0.8], 0.08, 12);
  attachBatch(telescope, tel, townMat, "Slowly tracking observatory telescope");
  const lx = 5.45, lz = -1.42;
  buildings.cyl(C8.brass, lx, 5.1, lz, 0.68, 0.85, 0.34, 24);
  buildings.cyl(C8.wall, lx, 6.7, lz, 0.45, 0.63, 3.05, 24);
  for (let i = 0; i < 4; i++) buildings.cyl(C8.teal, lx, 5.6 + i * 0.66, lz, 0.63 - i * 0.036, 0.64 - i * 0.036, 0.18, 24);
  buildings.cyl(C8.gold, lx, 8.28, lz, 0.82, 0.82, 0.16, 24);
  buildings.cyl(C8.deep, lx, 8.75, lz, 0.48, 0.48, 0.8, 20);
  for (let j = 0; j < 8; j++) {
    const a3 = j / 8 * TAU;
    rod4(buildings, C8.gold, [lx + 0.5 * Math.sin(a3), 8.35, lz + 0.5 * Math.cos(a3)], [lx + 0.5 * Math.sin(a3), 9.13, lz + 0.5 * Math.cos(a3)], 0.025);
  }
  buildings.cyl(C8.coral, lx, 9.38, lz, 0, 0.88, 0.7, 24);
  buildings.ball(C8.gold, lx, 9.8, lz, 0.13, 0.17, 0.13, 16);
  const lantern3 = ball3(city, glowMat, [lx, 8.75, lz], [0.33, 0.35, 0.33], "Lighthouse illuminated heart");
  lamps2.push(lantern3);
  const wind2 = new T47.Group();
  wind2.position.set(-4.8, 8.32, -1.14);
  city.add(wind2);
  buildings.cyl(C8.wall, -4.8, 6.5, -1.34, 0.52, 0.88, 3.1, 32);
  buildings.cyl(C8.brass, -4.8, 5.03, -1.34, 0.98, 0.98, 0.2, 32);
  buildings.cyl(C8.roof, -4.8, 8.18, -1.34, 0, 0.75, 0.95, 32);
  for (const side of [-1, 1]) rod4(buildings, C8.brass, [-4.8 + side * 0.58, 5.1, -1.4], [-4.8 + side * 0.2, 7.8, -1.4], 0.05);
  const sails2 = new Yard();
  for (let k = 0; k < 4; k++) {
    const a3 = k * PI3 / 2, ca = Math.cos(a3), sa = Math.sin(a3);
    const tr = (r2, w, z) => [ca * r2 - sa * w, sa * r2 + ca * w, z];
    rod4(sails2, C8.brass, [0, 0, 0.12], tr(2.38, 0, 0.12), 0.045, 10);
    const g = new T47.BufferGeometry(), p2 = [...tr(0.6, -0.12, 0.13), ...tr(2.24, -0.12, 0.13), ...tr(2.34, 0.53, 0.13), ...tr(0.82, 0.34, 0.13)];
    g.setAttribute("position", new T47.Float32BufferAttribute(p2, 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.computeVertexNormals();
    sails2.push(g, C8.ivory);
    path3(sails2, C8.gold, [tr(0.6, -0.12, 0.16), tr(2.24, -0.12, 0.16), tr(2.34, 0.53, 0.16), tr(0.82, 0.34, 0.16), tr(0.6, -0.12, 0.16)], 0.025, 20);
    for (let j = 1; j < 5; j++) rod4(sails2, C8.wood, tr(0.65 + j * 0.31, -0.1, 0.17), tr(0.78 + j * 0.31, 0.36 + j * 0.035, 0.17), 0.012, 5);
  }
  sails2.ball(C8.gold, 0, 0, 0.2, 0.2, 0.2, 0.18, 24);
  attachBatch(wind2, sails2, townMat, "Four cloth windmill sails");
  attachBatch(city, buildings, townMat, "Harbour buildings, bridge, observatory and supported structures");
  for (const [x, z] of [[-3, 2.6], [2.6, 2.58]]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rod4(details, C8.wood, [x + sx * 0.5, 4.95, z + sz * 0.35], [x + sx * 0.5, 6.17, z + sz * 0.35], 0.035);
    for (let k = 0; k < 6; k++) details.box(k % 2 ? C8.ivory : C8.coral, x + (k - 2.5) * 0.2, 6.2, z, 0.2, 0.1, 1.02, 0, 0, 0.07);
    details.box(C8.wood, x, 5.35, z, 1.08, 0.12, 0.62);
    for (let j = 0; j < 7; j++) details.ball(j % 3 ? C8.amber : C8.coral, x + (j - 3) * 0.12, 5.48, z, 0.065, 0.065, 0.065, 8);
  }
  for (const x of [-5.9, -2.8, 2.9, 5.9]) {
    details.box(C8.wood, x, 5.17, 2.7, 0.42, 0.52, 0.42);
    details.box(C8.brass, x, 5.3, 2.7, 0.44, 0.055, 0.44);
    details.cyl(C8.wood, x + 0.3, 5.17, 2.9, 0.16, 0.16, 0.46, 12);
    details.tor(C8.brass, x + 0.3, 5.19, 2.9, 0.167, 0.018, false, 20, 5);
  }
  for (const x of [-3, 1.4, 4.2]) {
    rod4(details, C8.brass, [x, 5.12, 4.03], [x, 6.25, 4.03], 0.035);
    path3(details, C8.brass, [[x, 6.2, 4.03], [x, 6.5, 4.03], [x + 0.24, 6.52, 4.03], [x + 0.34, 6.32, 4.03]], 0.025, 20);
    details.box(C8.deep, x + 0.34, 6.18, 4.03, 0.19, 0.27, 0.19);
    details.box(C8.amber, x + 0.34, 6.19, 4.03, 0.12, 0.19, 0.2);
  }
  const tender = new T47.Group();
  tender.position.set(-1.5, 4.15, 5.4);
  city.add(tender);
  const tb = new Yard();
  tb.ball(C8.navy, 0, 0, 0, 1.1, 0.32, 0.43, 28);
  tb.ball(C8.ivory, 0, 0.12, 0, 1.02, 0.2, 0.4, 28);
  tb.box(C8.woodLight, -0.35, 0.28, 0, 0.2, 0.06, 0.66);
  tb.box(C8.woodLight, 0.42, 0.28, 0, 0.2, 0.06, 0.66);
  path3(tb, C8.gold, [[-1, 0.2, 0], [-0.6, 0.28, 0.4], [0.6, 0.28, 0.4], [1, 0.2, 0], [0.6, 0.28, -0.4], [-0.6, 0.28, -0.4], [-1, 0.2, 0]], 0.035, 40);
  attachBatch(tender, tb, townMat, "Tethered harbour tender");
  path3(details, C8.wood, [[-2.3, 5.2, 4.1], [-2.4, 4.7, 4.7], [-2.2, 4.45, 5.4]], 0.025, 24);
  path3(details, C8.wood, [[-0.7, 5.2, 4.1], [-0.5, 4.6, 4.6], [-0.6, 4.4, 5.4]], 0.025, 24);
  const residents2 = [];
  for (const [i, x, z] of [[0, -3.9, 3.4], [1, -2.4, 3.6], [2, 0.1, 3.5], [3, 0.9, 2.55], [4, 3.7, 3.5], [5, -5.2, 2.5], [6, 5.8, 0.6]]) {
    const g = new T47.Group();
    g.position.set(x, 5.16, z);
    city.add(g);
    residents2.push({ g, i });
    const p2 = new Yard();
    const coat = [C8.coral, C8.roof, C8.ivory][i % 3];
    p2.cyl(coat, 0, 0.23, 0, 0.09, 0.14, 0.28, 10);
    p2.ball(C8.woodLight, 0, 0.43, 0, 0.09, 0.1, 0.09, 12);
    p2.cyl(C8.navy, 0, 0.51, 0, 0.13, 0.13, 0.04, 12);
    rod4(p2, C8.deep, [-0.045, 0, 0], [-0.045, 0.16, 0], 0.025, 7);
    rod4(p2, C8.deep, [0.045, 0, 0], [0.045, 0.16, 0], 0.025, 7);
    rod4(p2, coat, [-0.1, 0.32, 0], [-0.19, 0.22, 0.02], 0.035, 7);
    rod4(p2, coat, [0.1, 0.32, 0], [0.17, 0.38, 0.02], 0.035, 7);
    attachBatch(g, p2, townMat, "Tiny harbour resident " + i);
  }
  attachBatch(city, details, townMat, "Market awnings, provisions, rail lanterns and mooring ropes");
  const flagMasts = new Yard(), flags = [];
  for (const [i, x, y, z, scale] of [[0, 6.25, 5, 1.5, 1], [1, -6.4, 4.95, 0.2, 0.8], [2, 1.5, 7.15, -1.6, 0.65], [3, 4.8, 7.8, 0, 0.55]]) {
    rod4(flagMasts, C8.brass, [x, y, z], [x, y + 2.5 * scale, z], 0.035 * scale);
    flagMasts.ball(C8.gold, x, y + 2.5 * scale, z, 0.09 * scale, 0.09 * scale, 0.09 * scale, 12);
    const g = new T47.PlaneGeometry(1.25 * scale, 0.55 * scale, 14, 5);
    g.translate(-0.625 * scale, 0, 0);
    const m = new T47.Mesh(g, mat3(i % 2 ? C8.ivory : C8.coral, 0.62, 0, { side: T47.DoubleSide }));
    m.position.set(x, y + 2.15 * scale, z);
    m.name = "Billowing supported pennant";
    city.add(m);
    flags.push({ mesh: m, rest: new Float32Array(g.attributes.position.array), i, scale });
  }
  attachBatch(city, flagMasts, townMat, "Flag masts with finials");
  const constellations = [];
  for (const side of [-1, 1]) {
    const points2 = [[-4.2, 0.58], [-2.5, 0.95], [-0.7, 0.72], [1.1, 1.12], [3.2, 0.78], [5.1, 1.2]];
    const pp = points2.map(([x, a3]) => surface(x, side * (a3 + 0.6), 0.11));
    const m = tube(root, aquaGlow, pp, 0.04, "Celestial flank constellation", 52);
    m.userData.rest = new Float32Array(m.geometry.attributes.position.array);
    lightMeshes.push(m);
    for (const p2 of pp) {
      const m2 = ball3(root, glowMat, p2, [0.14, 0.14, 0.14], "Constellation pearl");
      flexible.push({ root: m2, x: p2[0], y: p2[1], z: p2[2] });
      constellations.push(m2);
    }
  }
  function bend(x, y, z, t, energy2, flare) {
    const f = clamp3((-x - 3) / 14, 0, 1), s2 = Math.sin(t * (0.74 + energy2 * 0.22) + f * 2.8);
    return [x, y + f * f * s2 * (0.6 + energy2 * 0.85 + flare * 0.35), z + f * f * Math.sin(t * 0.43 + f * 2) * (0.2 + energy2 * 0.4)];
  }
  let lastT = NaN, lastE = NaN, lastF = NaN;
  function tick(t, energy2 = 0.55, flare = 0) {
    t = Number.isFinite(t) ? t : 0;
    energy2 = clamp3(Number.isFinite(energy2) ? energy2 : 0.55, 0, 1);
    flare = clamp3(Number.isFinite(flare) ? flare : 0, 0, 1);
    if (t === lastT && energy2 === lastE && flare === lastF) return;
    lastT = t;
    lastE = energy2;
    lastF = flare;
    for (let i = 0; i < bodyPos.count; i++) {
      const k = i * 3, p2 = bend(rest[k], rest[k + 1], rest[k + 2], t, energy2, flare);
      bodyPos.setXYZ(i, ...p2);
    }
    bodyPos.needsUpdate = true;
    body2.geometry.computeVertexNormals();
    body2.geometry.computeBoundingSphere();
    for (const m of lightMeshes) {
      const p2 = m.geometry.attributes.position, r2 = m.userData.rest;
      for (let i = 0; i < p2.count; i++) {
        const k = i * 3;
        p2.setXYZ(i, ...bend(r2[k], r2[k + 1], r2[k + 2], t, energy2, flare));
      }
      p2.needsUpdate = true;
      m.geometry.computeVertexNormals();
    }
    for (const f of flexible) {
      f.root.position.set(...bend(f.x, f.y, f.z, t, energy2, flare));
    }
    tailJoint.position.set(...bend(-16.5, -0.1, 0, t, energy2, flare));
    tailJoint.rotation.z = Math.cos(t * (0.74 + energy2 * 0.22) + 2.7) * (0.12 + energy2 * 0.12);
    tailJoint.rotation.y = Math.cos(t * 0.43 + 2) * 0.065;
    tailLobes.forEach((g, i) => {
      g.rotation.x = (i === 0 ? -1 : 1) * (0.06 + Math.sin(t * 0.9 + 1) * (0.05 + energy2 * 0.07) + flare * 0.12);
      g.rotation.z = Math.sin(t * 0.9 + 1.3) * 0.09;
    });
    for (const { root: g, side } of fins) {
      g.rotation.x = side * (0.12 + Math.sin(t * 0.81 + side * 0.36) * (0.12 + energy2 * 0.14) - flare * 0.16);
      g.rotation.y = side * (0.05 + Math.sin(t * 0.55) * 0.045);
      g.rotation.z = Math.sin(t * 0.81 + side * 0.36) * 0.1;
    }
    dorsal.rotation.z = Math.sin(t * 0.76) * 0.04;
    wind2.rotation.z = t * (0.44 + energy2 * 0.3) + Math.sin(t * 0.14) * 0.07;
    telescope.rotation.y = Math.sin(t * 0.15) * 0.38;
    telescope.rotation.x = Math.sin(t * 0.19) * 0.08;
    flags.forEach(({ mesh: m, rest: r2, i, scale }) => {
      const p2 = m.geometry.attributes.position;
      for (let j = 0; j < p2.count; j++) {
        const k = j * 3, u2 = clamp3(-r2[k] / (1.25 * scale), 0, 1);
        p2.setXYZ(j, r2[k], r2[k + 1] + Math.sin(t * 2.1 - u2 * 5 + i) * 0.07 * u2 * scale, Math.sin(t * (2.4 + energy2) - u2 * 5.5 + i * 0.8) * 0.18 * u2 * scale);
      }
      p2.needsUpdate = true;
      m.geometry.computeVertexNormals();
    });
    const blinkPhase = ((t + 1.67) % 7.83 + 7.83) % 7.83, blink = Math.exp(-Math.pow((blinkPhase - 0.17) / 0.085, 2));
    eyes2.forEach(({ lid }, i) => {
      lid.scale.y = 0.18 + blink * 0.62;
      lid.position.y = 0.57 - blink * 0.35;
    });
    glowMat.emissiveIntensity = 0.22 + energy2 * 0.25 + flare * 3.2;
    aquaGlow.emissiveIntensity = 0.12 + flare * 2.2;
    constellations.forEach((m, i) => {
      const pulse2 = 1 + flare * (0.32 + 0.2 * Math.sin(t * 2 - i * 0.5));
      m.scale.setScalar(0.14 * pulse2);
    });
    tender.rotation.x = Math.sin(t * 0.8) * 0.035;
    tender.rotation.z = Math.sin(t * 0.7) * 0.045;
    residents2.forEach(({ g, i }) => {
      g.rotation.y = Math.sin(t * 0.25 + i) * 0.25;
      g.rotation.z = Math.sin(t * 0.9 + i) * 0.028;
    });
  }
  root.userData = { design: "Original Kazemachi harbour whale", length: 40.1, nose: [17.75, -0.28, 0], tail: [-21.9, 0.5, 0], cityFocus: [0, 7, 0], eyeNear: [12.45, 0.7, 4.25], previewAngles: { portrait: [33, 16, 45], belly: [23, -14, 27], town: [16, 19, 24] }, seekable: true };
  tick(0);
  return { root, tick };
}

// ../footfall/studio/street-life.mjs
import * as T48 from "three";
var { sin: sin26, cos: cos27, PI: pi29, abs: abs17, min: min24, max: max24, hypot: hypot14, atan2: atan28 } = Math;
var tau6 = pi29 * 2;
var geometries = /* @__PURE__ */ new Map();
var soleProfile;
function shoes(geo2) {
  if (soleProfile) return soleProfile;
  const p2 = geo2.getAttribute("position"), indices = /* @__PURE__ */ new Set();
  for (let i = -128; i <= 128; i++) {
    const angle = 0.612 * i / 128, c = cos27(angle), s2 = sin26(angle);
    let bottom = Infinity, index = 0;
    for (let j = 0; j < p2.count; j++) {
      const y = p2.getY(j) * c - p2.getZ(j) * s2;
      if (y < bottom) {
        index = j;
        bottom = y;
      }
    }
    indices.add(index);
  }
  return soleProfile = Array.from(indices, (i) => ({ x: p2.getX(i), y: p2.getY(i), z: p2.getZ(i) }));
}
function sculpt(key, fn) {
  if (!geometries.has(key)) {
    const b3 = new Yard();
    fn(b3);
    geometries.set(key, b3.mesh(null).geometry);
  }
  return geometries.get(key);
}
function runner(group4, kind, mat4) {
  const root = new T48.Group(), shade9 = new T48.Mesh(sculpt("shade", (b3) => b3.cyl(11259607, 0, 0.016, 0, 0.33, 0.33, 0.01, 12)), mat4);
  const col = ribbon[kind % 12], tone2 = [16767896, 9035985, 16756125, 10210038, 15727871, 16566884][kind % 6];
  const body2 = new T48.Mesh(sculpt("walker" + kind, (b3) => {
    b3.cyl(col, 0, 0.553, 0, 0.24, 0.317, 0.46, 12);
    b3.ball(tone2, 0, 1.055, 0, 0.416, 0.398, 0.361, 13);
    b3.cyl(swatch.sun, 0, 0.806, 0, 0.265, 0.248, 0.089, 12);
    for (const s2 of [-1, 1]) {
      b3.ball(swatch.deep, s2 * 0.144, 1.08, 0.339, 0.046, 0.061, 0.033, 8);
      b3.ball(swatch.milk, s2 * 0.135, 1.1, 0.371, 0.014, 0.015, 0.012, 6);
      b3.ball(16744565, 0.237 * s2, 0.983, 0.29, 0.058, 0.034, 0.019, 7);
      b3.ball(col, 0.28 * s2, kind % 3 === 0 ? 1.503 : 1.286, 0, 0.103, kind % 3 === 0 ? 0.308 : 0.151, 0.114, 8);
    }
    if (kind % 3 === 1) {
      b3.cyl(swatch.milk, 0, 1.348, 0, 0.325, 0.422, 0.182, 12);
      b3.cyl(col, 0, 1.3, 0, 0.421, 0.44, 0.061, 13);
      b3.ball(swatch.sun, 0, 1.462, 0, 0.071, 0.071, 0.071, 7);
    } else if (kind % 3 === 2) {
      b3.ball(col, 0, 1.369, 0, 0.362, 0.194, 0.342, 10);
      b3.ball(swatch.sun, 0, 1.539, 0, 0.076, 0.1, 0.076, 8);
    }
    b3.box(swatch.china, 0, 0.67, -0.27, 0.451, 0.35, 0.236);
    b3.box(swatch.teal, 0, 0.742, -0.397, 0.438, 0.111, 0.036);
    b3.box(swatch.sun, 0, 0.67, -0.407, 0.076, 0.124, 0.043);
    b3.rod(swatch.deep, [-0.039, 0.952, 0.358], [0.039, 0.952, 0.358], 0.014);
    b3.box(swatch.milk, 0, 0.574, 0.258, 0.209, 0.143, 0.042);
    b3.box(swatch.coral, 0, 0.574, 0.281, 0.094, 0.045, 0.01);
  }), mat4);
  root.add(body2, shade9);
  const limbs = [];
  for (const s2 of [-1, 1]) {
    const leg = new T48.Mesh(sculpt("shoes", (b3) => {
      b3.cyl(swatch.marine, 0, 0.014, 0, 0.067, 0.068, 0.435, 7);
      b3.ball(swatch.deep, 0, -0.239, 0.042, 0.092, 0.077, 0.136, 8);
    }), mat4);
    const arm = new T48.Mesh(sculpt("sleeve" + kind, (b3) => {
      b3.cyl(col, 0, -0.093, 0, 0.087, 0.071, 0.191, 8);
      b3.ball(tone2, 0, -0.232, 0, 0.079, 0.093, 0.082, 8);
    }), mat4);
    arm.position.set(0.283 * s2, 0.697, 0);
    leg.position.set(s2 * 0.138, 0.31, 0);
    root.add(arm, leg);
    limbs.push({ s: s2, arm, leg });
  }
  group4.add(root);
  const soles = shoes(limbs[0].leg.geometry);
  return { root, body: body2, limbs, shade: shade9, step(t, amount2, greeting, paving) {
    const swing2 = sin26(t * 6.9) * amount2, raise = cos27(t * 6.9) * amount2;
    const yaw = root.rotation.y, cy2 = cos27(yaw), sy = sin26(yaw), k = root.scale.y, pos = root.position;
    let base = 0, supported = true;
    body2.position.y = 9e-3 + abs17(swing2) * 0.038 + greeting * 0.026;
    body2.rotation.z = 0.029 * swing2 + 0.035 * sin26(t * 2);
    for (const { arm, leg, s: s2 } of limbs) {
      arm.rotation.x = 0.51 * swing2 * s2;
      arm.rotation.z = s2 * (0.206 + (s2 === 1 ? greeting * (2.15 + 0.332 * sin26(t * 10)) : 0));
      leg.rotation.x = -0.612 * swing2 * s2;
      const co2 = cos27(leg.rotation.x), si = sin26(leg.rotation.x);
      let y = Infinity, p2;
      for (const v4 of soles) {
        const h2 = v4.y * co2 - v4.z * si;
        if (h2 < y) {
          p2 = v4;
          y = h2;
        }
      }
      let dy = 0;
      if (paving) {
        const dx = (leg.position.x + p2.x) * k, dz = (p2.y * si + p2.z * co2) * k;
        const h2 = paving(pos.x + dx * cy2 + dz * sy, pos.z + dz * cy2 - dx * sy, pos.y);
        if (h2 != null && abs17(h2 - pos.y) < 0.188) dy = (h2 - pos.y) / k;
        else supported = false;
      }
      base += dy * 0.5;
      leg.position.y = dy - y - 2e-3 + 0.088 * max24(0, raise * s2);
    }
    body2.position.y += base;
    for (const { arm } of limbs) arm.position.y = 0.697 + base;
    return supported;
  } };
}

// castbook/towa.mjs
var { abs: abs18, sqrt: sqrt8, max: max25, min: min25 } = Math;
var swatches = [
  { shell: 14066518, tuft: 16768417, ear: 11033639, pina: 6648628, hem: 4739367, wing: 16771005, lining: 16763256, band: 16774621, iris: 3511672 },
  { shell: 6827587, tuft: 5449532, ear: 8400690, pina: 15895065, hem: 11027482, wing: 3773881, lining: 2449533, band: 16770487, iris: 2659720 },
  { shell: 12997667, tuft: 10239783, ear: 11947556, pina: 555638, hem: 741462, wing: 4664136, lining: 12204857, band: 16757110, iris: 2067046 }
];
var soot = 3151921;
var ink15 = 1642788;
var bronze2 = 11622426;
var saffron = 16759618;
var wool = 16769454;
var coral16 = 16742242;
var ivory = 16772302;
var stitch = 16768416;
var curve4 = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
var named = (p2, name, ...args) => {
  let g = group(p2, ...args);
  g.name = name;
  return g;
};
function wing(p2, s2, pal, rev) {
  const g = named(p2, s2 > 0 ? "wing.L \u2022 darn" : "wing.R", s2 * 0.128, 0.493, -0.064);
  function at2(u2, v4, h2 = 0, layer = 0) {
    const ang = rev === 1 ? -1.535 + 2.49 * u2 : -1.593 + 2.562 * u2;
    const edge = (rev > 1 ? 0.553 : 0.513) + layer * 0.106 + 0.019 * C4(ang * 4) + 0.023 * Math.sqrt(0.5 - 0.5 * C4(u2 * tau3 * 7));
    const r2 = (rev >= 2 ? 0.15 : 0.175) + (rev >= 2 ? 0.478 : 0.491) * Math.sin(v4 * 1.23) - layer * 0.041 + 9e-3 * C4(u2 * tau3 * 7) * v4 + h2 * 0.84;
    const x = r2 * C4(ang) + (rev === 1 ? 9e-3 : 4e-3);
    const z = r2 * 0.748 * S3(ang) - 0.041 + v4 * 0.031 + h2 * 0.12 * S3(ang);
    return [s2 * (x - 0.128), 0.019 - edge * v4 - h2 * 0.45, z + 0.064];
  }
  built(g, (b3) => {
    for (let l of [1, 0]) {
      const intervals = l ? [[0, 0.87, pal.lining], [0.87, 1, 7121836]] : [[0, 0.61, pal.wing], [0.61, 0.73, 6336700], [0.73, 0.781, pal.wing], [0.781, 1, pal.band]];
      for (const [a3, z, c] of intervals) b3.sheet(c, 84, Math.ceil(30 * (z - a3)), (u2, v4) => at2(u2, a3 + (z - a3) * v4, 0, l));
      b3.path(l ? pal.lining : pal.band, curve4(99, (u2) => at2(u2, 1, 0, l)), 9e-3, 147);
      for (const u2 of [0, 1]) b3.path(l ? pal.lining : pal.wing, curve4(16, (k) => at2(u2, k, 0, l)), 0.011, 20);
      if (l === 0) {
        for (let i = 1; i < 7; i++) {
          const u2 = i / 7;
          b3.path(7387078, curve4(19, (t) => at2(u2, t * 0.68 + 0.056, 2e-3)), 26e-4, 24, 5);
          if (rev > 1) for (let n = 0; n < 7; n++) {
            const v4 = 0.147 + n * 0.113;
            b3.rod(16771515, at2(u2 + 0.011, v4, 3e-3), at2(u2 + 0.011, v4 + 0.044, 3e-3), 19e-4, 5);
          }
        }
        for (const a3 of [0.316, 0.777]) {
          const oval2 = (r2, j, h2) => at2(a3 + C4(j * tau3) * r2 * 0.131, 0.494 + S3(j * tau3) * r2 * 0.197, h2);
          for (const [r2, inner, col] of [[1, 0.84, 8402235], [0.84, 0.591, 16767619], [0.591, 0.409, 12604969], [0.409, 5e-3, 8795182]]) b3.sheet(col, 42, 5, (u2, v4) => oval2(r2 + (inner - r2) * v4, u2, 8e-3));
          b3.path(16763495, curve4(38, (k) => oval2(0.848, k, 0.011)), 32e-4, 45, 6);
          if (rev >= 2) b3.path(16758086, curve4(8, (k) => oval2(0.309, 0.48 + 0.23 * k, 0.012)), 7e-3, 11);
        }
      } else if (s2 > 0) {
        for (const slope of [-1, 1]) {
          b3.path(16568722, curve4(8, (x) => at2(0.574 + 0.048 * x, 0.855 + 0.09 * (slope === 1 ? x : 1 - x), 0.013, 1)), 63e-4, 11);
        }
      }
    }
  }, velvet(), "Sky-blue mantle \u2022 brass eyes");
  return { g, s: s2 };
}
function antenna(p2, s2, pal, variant) {
  const g = named(p2, "antenna." + (s2 > 0 ? "L" : "R"), s2 * 0.085, variant === 2 ? 0.232 : 0.218, 0.085);
  const a3 = (t) => variant === 2 ? [s2 * (0.167 + 0.14 * S3(t * 5.46 - 1.54)), 0.07 + 0.189 * t + 0.09 * S3(t * 5.46 - 1.54) + 0.024, 0.042 * t] : [s2 * (0.141 * t + 0.317 * t * t), 0.52 * t - 0.183 * t * t - 0.029 * t * t * t, 0.077 * t - 0.042 * t * t];
  built(g, (b3) => {
    b3.path(5579576, curve4(25, a3), 0.013, 38, 9);
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.74) / 10.35, [x, y, z] = a3(t), k = 1.041 - i * 0.035;
      let dx = s2 * (0.141 + 0.634 * t), dy = 0.52 - 0.366 * t - 0.087 * t * t;
      const tilt = -Math.atan2(dx, dy);
      for (let j of [-1, 1]) {
        b3.in(x, y, z, 0, () => b3.ball(i % 3 ? pal.ear : pal.tuft, 0, 0.055 * k, 0, 0.027 * k, 0.067 * k, 0.017 * k, 16), tilt + j * 0.894, 0.16);
      }
    }
    b3.in(...a3(0.95), 0, () => b3.ball(pal.ear, 0, 0.023, 0, 0.022, 0.056, 0.016, 16), -1.27 * s2);
  }, velvet(), "Frond");
  return { s: s2, g };
}
function eyes(head, s2, pal, rev) {
  const site = named(head, "eye." + (s2 > 0 ? "L" : "R"), s2 * 0.154, 0.032, rev === 1 ? 0.307 : 0.293);
  site.rotation.y = s2 * 0.367;
  const brow = named(site, "brow", 0, 0.155, -0.01);
  built(brow, (b3) => b3.ball(wool, 0, 0, 0, 0.06, 0.034, 0.032, 23), velvet(), "Brow");
  const lid = named(site, "open");
  const pup = named(lid, "iris", 0, 0, 0);
  built(lid, (b3) => {
    b3.ball(soot, 0, 0, 0, 0.111, 0.143, 0.049, 43);
    b3.ball(ivory, 0, -5e-3, 3e-3, 0.103, 0.134, 0.048, 40);
    b3.path(soot, [[0.063 * s2, 0.084, 0.016], [0.112 * s2, 0.061, 0.013], [0.15 * s2, 0.071, 5e-3]], 9e-3, 17);
    if (rev > 1) b3.path(soot, [[0.071 * s2, 0.083, 0.016], [0.099 * s2, 0.084, 0.014], [0.129 * s2, 0.103, 1e-3]], 64e-4, 15);
  }, velvet(), "Eye ring");
  built(pup, (b3) => {
    b3.ball(1515577, 0, 4e-3, 0.024, 0.095, 0.125, 0.047, 42);
    b3.ball(pal.iris, 0, -0.027, 0.034, 0.091, 0.091, 0.042, 37);
    b3.ball(5618336, 0, -0.05, 0.041, 0.077, 0.059, 0.033, 31);
    b3.ball(ink15, -s2 * 8e-3, 0.023, 0.043, 0.072, 0.095, 0.042, 39);
    for (let k = -2; k <= 2; k++) {
      const a3 = 0.44 * k;
      b3.in(0.076 * S3(a3), -0.018 - 0.076 * C4(a3), 0.063 - 7e-3 * abs18(k), 0, () => b3.ball(k % 2 ? 16769447 : 15314012, 0, 0, 0, 38e-4, 8e-3, 5e-3, 10), a3);
    }
  }, { roughness: 0.24, metalness: 0.04 }, "Lagoon");
  built(pup, (b3) => {
    b3.ball(16775647, -0.036, 0.069, 0.075, 0.031, 0.034, 0.018, 24);
    b3.ball(16775133, 0.048, -0.039, 0.067, 0.011, 0.011, 9e-3, 18);
  }, unlit(16777215, { vertexColors: true }), "Window in eye");
  const shut = built(site, (b3) => b3.path(soot, curve4(17, (k) => [(k - 0.5) * 0.201, 0.041 * S3(k * pi3) - 0.021, 0.036 - 0.015 * abs18(2 * k - 1)]), 0.0117, 27, 9), velvet(), "Smile");
  return (blink, look3, down, feel, say, smile2) => {
    brow.position.y = (rev === 1 ? 0.173 : 0.18) + 0.018 * feel + 9e-3 * say - 0.012 * smile2;
    brow.position.z = rev === 1 ? -0.01 : -0.119 - 0.026 * feel + 0.014 * smile2;
    brow.rotation.z = s2 * (0.21 * feel - 0.172 - 0.14 * smile2);
    lid.visible = blink < 0.74;
    shut.visible = !lid.visible;
    lid.scale.y = max25(0.1, 1 - 0.94 * blink + 0.058 * feel);
    pup.position.set(0.022 * look3 - s2 * 3e-3, -0.016 * down, 3e-3);
  };
}
function brassCounter(p2, s2 = 1) {
  const g = named(p2, "counter \u2022 five sliders", 0.229 * s2, 0.138, 0.252);
  built(g, (b3) => {
    b3.tor(saffron, 0, 0, 0, 0.088, 0.011, true, 59, 11);
    b3.rod(bronze2, [-0.085, -0.027, 0], [0.085, -0.027, 0], 6e-3, 10);
    b3.in(0, 0.086, 0, pi3 / 2, () => b3.tor(13330471, 0, 0, 0, 0.023, 8e-3, true, 24, 7));
    b3.box(bronze2, 0, 0.104, -0.035, 0.024, 0.019, 0.065);
  }, brass2, "Counter");
  const beads = [];
  for (let i = 0; i < 5; i++) {
    const q3 = named(g, "bead." + (i + 1), 0, -0.027, 0);
    built(q3, (b3) => b3.ball(i === 4 ? 16772535 : saffron, 0, 0, 0, 0.0115, 0.019, 0.018, 17), brass2, "brass");
    beads.push(q3);
  }
  return { g, beads, tick(t, n) {
    g.rotation.z = 0.058 * S3(4.14 * t);
    g.rotation.y = 0.43 * s2 + 0.023 * C4(t * 3.851);
    for (let i = 0; i < 5; i++) beads[i].position.x = -0.067 + 0.024 * i + 0.038 * sat(i + 1 - n);
  } };
}
function towa(parent, { variant = 1, rev = 2 } = {}) {
  const pal = swatches[variant];
  const g = named(parent, "023 \u2022 \u30C8\u30EF"), body2 = named(g, "torso", 0, 0.264, 0), head = named(body2, "head", 0, 0.803, 0.013);
  const boots = [], arms = [], gaze = [], feelers = [], wings2 = [];
  for (let s2 of [-1, 1]) {
    const boot = named(g, "boot." + (s2 > 0 ? "L" : "R"), s2 * 0.136, 0, 0.037);
    built(boot, (b3) => {
      b3.ball(pal.tuft, 0, 0.207, -0.019, 0.097, 0.139, 0.112, 22);
      b3.ball(8401703, 0, 0.088, 0.022, 0.118, 0.083, 0.15, 23);
      b3.cyl(9386784, 0, 0.128, -0.015, 0.11, 0.1, 0.104, 20);
      b3.cyl(12084256, 0, 0.144, -0.016, 0.115, 0.112, 0.053, 31);
      b3.ball(saffron, s2 * 0.088, 0.144, 0.051, 0.031, 0.029, 0.023, 16);
      b3.in(0, 0.029, 0.023, 0, () => b3.ball(4989732, 0, 0, 0, 0.124, 0.029, 0.155, 26));
    }, velvet(), "Leather \u2022 boot");
    boots.push({ s: s2, boot });
    const a3 = named(body2, s2 > 0 ? "sleeve.L" : "sleeve.R", 0.212 * s2, 0.378, 0.084);
    built(a3, (b3) => {
      b3.ball(pal.shell, 0, -0.085, 0, 0.099, 0.175, 0.103, 28);
      b3.cyl(pal.tuft, 0, -0.19, 0, 0.102, 0.1, 0.084, 29);
      b3.ring(12940620, 0.099, -0.185, 64e-4, 33);
      b3.ball(ivory, 0, -0.267, 4e-3, 0.079, 0.088, 0.083, 24);
      b3.ball(wool, -s2 * 0.057, -0.25, 0.051, 0.043, 0.052, 0.039, 18);
      for (let i = -1; i <= 1; i++) b3.ball(ivory, 0.043 * i, -0.317, 0.011, 0.032, 0.036, 0.044, 14);
    }, velvet(), "Sleeve");
    const tip = named(a3, "palm", 0, -0.316, 0);
    arms.push({ s: s2, shoulder: a3, tip });
  }
  built(body2, (b3) => {
    b3.ball(pal.shell, 0, 0.182, -0.012, 0.298, 0.252, 0.277, 37);
    b3.cyl(pal.pina, 0, 0.197, 0, 0.228, 0.347, 0.365, 48);
    b3.ring(pal.hem, 0.346, 0.018, 0.012, 51);
    b3.ring(16756805, 0.282, 0.226, 0.012, 51);
    for (let k = 0; k < 42; k++) {
      const a3 = tau3 * k / 42;
      b3.rod(stitch, [0.34 * S3(a3), 0.042, 0.34 * C4(a3)], [0.34 * S3(a3 + 0.081), 0.042, 0.34 * C4(a3 + 0.081)], 27e-4, 6);
    }
    for (let s2 of [-1, 1]) {
      b3.in(0.104 * s2, 0.139, 0.295, s2 * 0.316, () => {
        b3.box(12539934, 0, 0, -3e-3, 0.151, 0.139, 0.022, 0, 0, -0.269);
        b3.box(pal.pina, 0, 3e-3, 4e-3, 0.141, 0.13, 0.022, 0, 0, -0.269);
        b3.rod(stitch, [-0.066, 0.06, 4e-3], [0.066, 0.06, 4e-3], 36e-4);
        for (let j = 0; j < 5; j++) b3.rod(stitch, [-0.058 + 0.025 * j, -0.046, 0.034], [-0.045 + 0.025 * j, -0.046, 0.034], 23e-4);
        if (s2 > 0) b3.in(-0.024, -7e-3, 0.026, 0, () => b3.ball(ivory, 0, 0, 0, 0.016, 0.027, 5e-3, 12), 0.62);
      });
      b3.rod(pal.pina, [0.155 * s2, 0.259, 0.211], [0.178 * s2, 0.462, 0.123], 0.032);
      b3.ball(saffron, 0.159 * s2, 0.277, 0.218, 0.028, 0.029, 0.016, 19);
    }
    b3.ball(pal.tuft, 0, 0.374, 0, 0.253, 0.156, 0.239, 28);
    for (let i = 0; i < 19; i++) {
      const a3 = tau3 * i / 19;
      b3.in(0.317 * S3(a3), 0.449 - 0.054 * C4(a3), 0.295 * C4(a3), a3, () => {
        b3.ball(16768423, 0, 0, 0, 0.084, 0.086, 0.088, 21);
        b3.in(-0.017, 0.035, 0.014, 0, () => b3.ball(ivory, 0, 0, 0.01, 0.065, 0.083, 0.074, 18), 0.489);
      });
    }
  }, velvet(), "Work apron \u2022 ruff");
  built(head, (b3) => {
    b3.ball(pal.shell, 0, 0, -0.024, 0.398, 0.295, 0.344, 52);
    for (let s2 of [-1, 1]) {
      b3.in(s2 * 0.342, 0.046, -0.086, 0, () => b3.ball(pal.tuft, 0, 0, 0, 0.084, 0.057, 0.109, 22), -0.34 * s2);
      b3.in(s2 * 0.174, 1e-3, 0.163, 0.353 * s2, () => b3.ball(ivory, 0, 0, 0, 0.182, 0.198, 0.174, 40));
      b3.in(s2 * 0.287, -0.071, 0.279, s2 * 0.442, () => {
        b3.ball(coral16, 0, 0, 0, 0.065, 0.045, 0.024, 24);
        for (let j = -1; j <= 1; j++) b3.ball(16774884, 0.021 * j, 1e-3, 0.022, 43e-4, 53e-4, 42e-4, 10);
        b3.ball(pal.tuft, 0.014 * s2, 0.148, -0.016, 0.011, 9e-3, 0.011, 13);
        b3.ball(pal.tuft, 0.029 * s2, 0.124, -9e-3, 5e-3, 5e-3, 8e-3, 9);
      }, s2 * 0.202);
      b3.in(s2 * 0.046, 0.169, 0.249, 0.084 * s2, () => b3.ball(wool, 0, 0, 0, 53e-4, 0.012, 8e-3, 10), -0.256 * s2);
    }
    b3.ball(16770749, 0, -0.113, 0.203, 0.232, 0.135, 0.143, 43);
    b3.ball(14244640, 0, -0.028, 0.344, 0.029, 0.022, 0.024, 24);
  }, velvet(), "Plum mask");
  const mouth = named(head, "mouth", 0, -0.086, 0.346);
  mouth.rotation.x = 0.193;
  const grin = built(mouth, (b3) => b3.path(soot, curve4(13, (t) => [(t - 0.5) * 0.097, -0.021 * S3(pi3 * t), -4e-3 * ((t - 0.5) * 2) ** 2]), 49e-4, 21), velvet(), "Closed");
  const lips = built(mouth, (b3) => {
    b3.ball(5117735, 0, -9e-3, 1e-3, 0.051, 0.05, 9e-3, 24);
    b3.ball(16741985, 1e-3, -0.037, 6e-3, 0.032, 0.018, 7e-3, 19);
  }, velvet(), "Open");
  for (let s2 of [-1, 1]) {
    gaze.push(eyes(head, s2, pal, rev));
    feelers.push(antenna(head, s2, pal, variant));
    wings2.push(wing(body2, s2, pal, rev));
  }
  const jar = named(body2, "seed vial.R", -0.224, 0.131, 0.254);
  jar.rotation.y = -0.47;
  built(jar, (b3) => {
    b3.cyl(bronze2, 0, 0.082, 0, 0.049, 0.05, 0.032, 24);
    b3.ring(saffron, 0.049, 0.082, 54e-4, 25);
    b3.rod(bronze2, [0, 0.081, 0], [0, 0.128, -0.057], 0.0114);
    for (let i = 0; i < 7; i++) b3.ball(i % 2 ? 16765034 : ivory, 0.032 * C4(i * 2.18), -0.048 + 0.031 * Math.floor(i / 3), 0.032 * S3(i * 2.18), 0.016, 0.019, 0.017, 13);
  }, velvet(), "Seeds");
  const glass = mesh2(jar, new T4.CylinderGeometry(0.059, 0.064, 0.142, 32), material(9555676, { transparent: true, opacity: 0.259, roughness: 0.19, metalness: 0.13, depthWrite: false }));
  glass.name = "glass";
  built(jar, (b3) => {
    b3.ring(16772800, 0.061, -0.07, 43e-4, 25);
    b3.path(16773081, [[-0.034, -0.037, 0.053], [-0.032, -0.023, 0.055], [-0.031, 0.04, 0.052]], 3e-3, 18);
  }, { roughness: 0.18 }, "Glass rim");
  const counter2 = brassCounter(body2);
  function act(t, o = {}) {
    const { yaw = 0, pan = 0, pitch = 0, tilt = 0, step: step3 = 0, stride = 0, say = 0, bow = 0, hello = 0, point: point2 = 0, smile: smile2 = 0, look: look3 = 0, down = 0, feel = 0, spread = 0, listen = 0, count = 0, lift = 0 } = o;
    g.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
    g.rotation.y = yaw;
    const sw = step3 * S3(stride), hop = abs18(sw), blink = o.blink ?? Math.max(smile2, Math.exp(-((((t + 0.37) % 4.33 - 2.139) / 0.081) ** 2)));
    for (const { s: s2, boot } of boots) {
      const up8 = max25(0, step3 * s2 * C4(stride));
      boot.position.y = 0.087 * up8;
      boot.position.z = 0.037 + 0.169 * s2 * sw;
      boot.rotation.x = 0.284 * up8;
    }
    body2.position.y = 0.264 + 9e-3 * S3(3.216 * t) + 0.012 * say + 0.042 * hop + lift;
    body2.rotation.set(0.021 * S3(2.36 * t) + bow + 0.108 * step3, 0.031 * C4(t * 3.226) + 0.078 * sw, 0.019 * C4(t * 2.406) + 0.046 * sw);
    head.rotation.set(pitch + 0.019 * C4(3.18 * t) + say * 0.05, pan + 0.04 * S3(t * 2.562), tilt + 0.029 * S3(t * 3.93) + 0.06 * sw);
    head.position.y = 0.803 + 5e-3 * C4(3.577 * t);
    for (const f of gaze) f(blink, look3, down, feel, say, smile2);
    for (const { s: s2, g: a3 } of feelers) a3.rotation.set(0.17 * S3(4.9 * t + 0.13 * s2) + 0.14 * bow + 0.15 * say + 0.082 * sw, 0, s2 * (-0.037 * C4(4.731 * t + 0.6 * s2) + (s2 === 1 ? -0.49 : -0.06) * listen + 0.101 * feel));
    for (const { s: s2, g: w } of wings2) {
      w.rotation.set(0.038 * S3(t * 3.74) + 0.147 * step3, s2 * 0.039 * C4(t * 3.46), s2 * ((rev === 1 ? 0.06 : 0.015) + 0.027 * S3(4.2 * t) + 0.094 * hop + 0.572 * spread + 0.088 * hello));
    }
    for (const { s: s2, shoulder: q3 } of arms) {
      const reach = (s2 > 0 ? o.reachL : o.reachR) ?? 1.201, invite = s2 < 0 ? hello : point2;
      q3.rotation.set(-reach - 0.06 * C4(3.96 * t + s2) - 0.483 * sw * s2 - 0.251 * invite, -s2 * (0.39 - 0.64 * invite + 0.05 * S3(t * 4.7)), s2 * (0.022 + 0.04 * C4(t * 4.73) + invite * (s2 > 0 ? 0.622 : 1.77 + 0.29 * S3(12 * t))), "YXZ");
    }
    grin.visible = say < 0.059;
    lips.visible = !grin.visible;
    grin.scale.x = 1 + 0.209 * smile2;
    lips.scale.set(0.62 + 0.43 * say + 0.309 * smile2, 0.27 + 0.856 * say, 1);
    counter2.tick(t, count);
    jar.rotation.z = 0.105 * S3(t * 3.21) + 0.191 * sw;
    return lock(head, [0, 0.026, 0.227]);
  }
  act(0);
  return { g, body: body2, head, pivot: head, arms, boots, wings: wings2, feelers, counter: counter2, jar, mouth, act };
}

// castbook/company.mjs
var { sin: sin27, cos: cos28, max: max26, min: min26 } = Math;
function rollOff(q3) {
  const r2 = (q3 % 1 + 1) % 1, gauss = (x, w) => Math.exp(-(x * x) / w);
  const a3 = (x) => gauss(x, 0.183 ** 2) + 0.137 * gauss(x - 0.36, 0.047);
  return a3(r2 - 1) + a3(r2 + 1);
}
var keys = ["florist", "towa", "mina", "traveler", "lily", "mom", "dad", "fox", "guide", "flowers", "juice", "postal", "announcement", "swift", "whale", "penguin"];
var objects = ["cart", "bloom", "wheel"];
function staff(p2, fruit2) {
  const q3 = runner(p2, ((fruit2 ? 467 : 3) * 3 + 64 + 40) % 12, new T4.MeshStandardMaterial({ vertexColors: true, roughness: 0.636 })), g = q3.root;
  g.scale.setScalar(0.93);
  q3.shade.visible = false;
  merchant(g, fruit2);
  const head = q3.body.children.at(-1), eyes2 = head.children.slice(1, 3), mouth = head.children.at(-1), grin = head.children.at(-2);
  return { g, head, limbs: q3.limbs, act(t, o = {}) {
    const { say = 0, hello = 0, step: step3 = 0, pan = 0, tilt = 0, pitch = 0, smile: smile2 = 0, point: point2 = 0 } = o;
    q3.step(t, step3, hello);
    g.position.y = 2e-3;
    const blink = max26(smile2, Math.exp(-(((t + 0.31) % 3.178 - 1.723) ** 2) / 5e-3));
    head.rotation.set(0.024 + 0.052 * S3(t * 3.186) + pitch + say * 0.07, pan + 0.057 * sin27(t * 3.289), tilt + 0.062 * sin27(t * 2.816) + say * 0.034);
    for (const h2 of eyes2) h2.scale.y = 1 - 0.91 * blink;
    mouth.visible = say > 0.102;
    grin.visible = !mouth.visible;
    mouth.scale.set(0.966 - 0.16 * say, 0.327 + 0.707 * say, 1);
    q3.limbs[0].arm.rotation.x -= 1.459 * point2;
    return lock(head, [0, 0.268, 0.132]);
  } };
}
function unseen(p2, post3) {
  const g = group(p2), flap = group(g, 0, 0.823, 0.237), dial = group(g, 0, 0.57, 0);
  if (post3) {
    built(g, (b3) => {
      b3.box(12199973, 0, 0.531, 0, 0.871, 1.033, 0.452);
      b3.box(navy2, 0, 0.061, 0, 0.959, 0.122, 0.536);
      b3.box(14362920, 0, 1.056, 0, 0.963, 0.061, 0.54);
      b3.cyl(15089710, 0, 1.18, 0, 0.047, 0.553, 0.228, 4, pi3 / 4);
      b3.rod(wood, [0, 1.249, 0], [0, 1.566, 0], 0.012);
      b3.ball(gold, 0, 1.558, 0, 0.022, 0.022, 0.023, 14);
      b3.sheet(gold, 1, 1, (a3, v4) => [0.19 * a3, 1.54 - 0.112 * v4 * (1 - a3) - 0.045 * a3, 0]);
      b3.box(ink, 0, 0.891, 0.227, 0.577, 0.082, 0.024);
      disk(b3, navy2, 0, 0.207, 0.239, 0.16, 0.05, 42);
      disk(b3, cream, 0, 0.207, 0.269, 0.134, 0.029, 42);
      wheel(12, (a3) => b3.ball(gold, 0.111 * S3(a3), 0.207 + 0.111 * C4(a3), 0.287, 7e-3, 7e-3, 6e-3, 9));
      b3.rod(ink, [0, 0.207, 0.289], [-0.093, 0.21, 0.289], 8e-3);
      b3.rod(ink, [0, 0.207, 0.29], [0.013, 0.149, 0.29], 8e-3);
    }, {}, "Postal window \u2022 performance proxy");
    built(flap, (b3) => {
      b3.box(milk, 0, -0.196, 0, 0.666, 0.365, 0.032);
      for (let s2 of [-1, 1]) b3.rod(red, [s2 * 0.323, -0.021, 0.023], [0, -0.252, 0.023], 0.015, 9);
    }, velvet(), "Envelope");
  } else {
    built(g, (b3) => {
      b3.cyl(navy2, 0, 0.071, 0, 0.349, 0.388, 0.135, 36);
      b3.cyl(gold, 0, 0.14, 0, 0.331, 0.337, 0.041, 41);
      b3.cyl(teal, 0, 0.234, 0, 0.213, 0.315, 0.176, 48);
      b3.cyl(navy2, 0, 0.509, 0, 0.069, 0.085, 0.592, 21);
      b3.rod(gold, [-0.374, 0.475, 0], [0.374, 0.475, 0], 0.023, 15);
      for (let s2 of [-1, 1]) b3.rod(gold, [0.368 * s2, 0.482, 0], [0.368 * s2, 0.93, 0], 0.03, 15);
    }, brass2, "Public address \u2022 performance proxy");
    dial.position.y = 0.931;
    built(dial, (b3) => {
      disk(b3, teal, 0, 0, 0, 0.357, 0.364, 45);
      b3.tor(gold, 0, 0, 0.183, 0.336, 0.024, true, 48);
      disk(b3, ink, 0, 0, 0.18, 0.313, 0.022, 48);
      for (let j = -4; j <= 4; j++) {
        let y = j * 0.056, r2 = Math.sqrt(0.301 ** 2 - y * y);
        b3.rod(cream, [-r2, y, 0.208], [r2, y, 0.208], 0.011, 9);
      }
      disk(b3, red, 0, 0, 0.225, 0.084, 0.042, 34);
      disk(b3, gold, 0, 0, 0.254, 0.043, 0.012, 24);
      for (let s2 of [-1, 1]) b3.ball(gold, s2 * 0.385, 0, 0, 0.036, 0.059, 0.059, 17);
    }, brass2, "Grille");
  }
  return { g, flap, dial, act(t, o = {}) {
    flap.rotation.x = -0.23 * (o.say || 0);
    dial.rotation.x = -0.108 - 0.09 * (o.say || 0) + S3(t * 2.69) * 0.011;
  } };
}
function chorus(p2, i) {
  const g = group(p2), d = residents[i - 1].make();
  g.add(d);
  let mouth = null;
  if (i === 1) {
    const baton = group(d, 0.22, 0.72, 0), face2 = group(d, 0, 0.87, 0), left = group(d, -0.22, 0.72, 0);
    for (const m of d.children.slice()) {
      if (!m.isMesh) continue;
      const { x, y, z } = m.position;
      let a3 = y > 0.74 && x > 0.309 && z < 0.23 ? baton : y > 0.74 && x < -0.321 && z < 0.195 ? left : y > 0.831 ? face2 : null;
      if (a3) {
        m.position.sub(a3.position);
        a3.add(m);
      }
    }
    mouth = new T4.Mesh(new T4.SphereGeometry(1, 16, 12), new T4.MeshStandardMaterial({ color: 6890026 }));
    face2.add(mouth);
    mouth.position.set(0, 0.037, 0.249);
    mouth.name = "Wind Gate Speaker";
    mouth.scale.set(0.051, 0.014, 0.013);
    return { g, d, mouth, face: face2, baton, act(t, o = {}) {
      const cond = o.hello || o.point || 0;
      face2.rotation.set(-0.08 + 0.051 * S3(t * 3.89) + (o.pitch || 0), (o.pan || 0) + 0.068 * S3(t * 4.25), 0.052 * S3(t * 5.61) + (o.tilt || 0));
      baton.rotation.z = -0.223 + 0.353 * S3(t * 10.18) * cond;
      left.rotation.z = 0.621 - 0.71 * cond - 0.179 * S3(t * 9.65);
      mouth.scale.y = 0.014 + 0.039 * (o.say || 0);
    } };
  }
  return { g, d, act(t, o = {}) {
    g.rotation.set(0, 0.14 * (o.pan || 0), 0);
  } };
}
function flipwheel(p2) {
  const g = group(p2), rotor = group(g, 0, 0.648, 0);
  built(g, (b3) => {
    b3.box(wood, 0, 0.046, 0, 0.883, 0.088, 0.401);
    b3.box(gold, 0, 0.096, 0, 0.823, 0.017, 0.351);
    for (const s2 of [-1, 1]) {
      b3.rod(7620134, [0.332 * s2, 0.107, -0.085], [0, 0.654, -0.088], 0.034, 14);
      b3.cyl(teal, 0.322 * s2, 0.125, -0.085, 0.056, 0.074, 0.055, 24);
    }
    disk(b3, bronze3, 0, 0.648, -0.074, 0.062, 0.113, 24);
  }, {}, "Foot");
  built(rotor, (b3) => {
    b3.tor(15252051, 0, 0, 0, 0.512, 0.025, true, 97);
    b3.tor(8409121, 0, 0, -0.01, 0.287, 0.021, true, 64);
    b3.tor(2844020, 0, 0, -8e-3, 0.493, 0.038, true, 98);
    wheel(12, (a3, i) => {
      b3.in(0, 0, 0, 0, () => {
        b3.rod(gold, [0, 0.02, 0], [0, 0.316, 0], 0.011, 9);
        b3.box(ink, 0, 0.391, 0, 0.187, 0.197, 0.027);
        b3.box(2572384, 0, 0.391, 0.016, 0.169, 0.178, 8e-3);
        b3.rod(8180421, [0, 0.319, 0.024], [0, 0.392, 0.024], 5e-3);
        const k = (1 - C4(i * pi3 / 11)) * 0.5;
        wheel(6, (v4) => b3.in(0, 0.399, 0.025, 0, () => b3.ball(9232381, 0, 0.028, 0, 0.012 + 8e-3 * k, 0.041, 7e-3, 14), pi3 + (v4 - pi3) * (0.097 + 0.898 * k)));
        b3.ball(gold, 0, 0.399, 0.039, 0.011 + 8e-3 * k, 0.011 + 8e-3 * k, 8e-3, 16);
        b3.ball(gold, 0, 0.499, 0.013, 9e-3, 9e-3, 0.01, 10);
      }, -a3);
    });
    disk(b3, gold, 0, 0, 0, 0.078, 0.118, 29);
    disk(b3, red, 0, 0, 0.061, 0.043, 0.039, 27);
    b3.rod(gold, [0, 0, 0.086], [0.154, 0.081, 0.086], 0.017, 9);
    disk(b3, wood, 0.154, 0.081, 0.153, 0.034, 0.14, 21);
  }, { roughness: 0.44, metalness: 0.141 }, "Twelve shutters");
  return { g, rotor, act(t, o = {}) {
    rotor.rotation.z = -(o.phase ?? t * 0.825) * tau3;
  } };
}
var bronze3 = 10774578;
function company(parent, key, options = {}) {
  key = key.replace(/^actor\./, "");
  const g = group(parent);
  let a3;
  if (key === "towa") a3 = towa(g, options);
  else if (["mina", "florist", "mom", "dad"].includes(key)) a3 = owl(g, { florist: "hare", mom: "pilot" }[key] || key);
  else if (["lily", "traveler"].includes(key)) a3 = passenger(g, key === "lily" ? "L" : "T");
  else if (key === "flowers" || key === "juice") a3 = staff(g, key === "juice");
  else if (key === "postal" || key === "announcement") a3 = unseen(g, key === "postal");
  else if (key === "fox") {
    const f = fox(g);
    a3 = { g: f.root, act(t, o) {
      f.perform({ at: 118 + t, bars: t * 1.12 }, { pitch: 0.42 + 0.32 * S3(t * 7.31), left: 0.46 + 0.45 * C4(t * 11), right: 0.42 + 0.41 * S3(t * 9.93) });
    } };
  } else if (key === "swift") {
    let f = swift(g);
    a3 = { ...f, g: f.root, act(t, o) {
      f.beat(t, 0.38 + 0.61 * (o.feel || 0), 1, 0.4);
    } };
  } else if (key === "whale") {
    let f = createWhale(g);
    a3 = { ...f, g: f.root, act(t, o) {
      f.tick(t, 0.46, 0.3);
    } };
  } else if (key === "penguin") {
    const f = maestro(g);
    a3 = { ...f, act(t, o) {
      f.dance(t * 0.84, o.pan || 0, o.hello || 0, S3(5 * t), 0);
      const y = g.getWorldPosition(new T4.Vector3()).y;
      f.pin(() => y, 0);
    } };
  } else if (key === "cart") {
    let f = handcart(g);
    a3 = { ...f, act(t, o) {
      f.tick(53 + (o.bloom ?? 0.617) * 1.59, 0, 0, 0, 1);
      for (const e of f.wheels) e.rotation.z = -t * 1.34;
    } };
  } else if (key === "bloom") {
    let f = nightBloom(g, 8177663, 2.682);
    a3 = { ...f, g: f.flower, act(t, o) {
      f.tick(t, o.bloom ?? 0.8);
    } };
  } else if (key === "wheel") a3 = flipwheel(g);
  else if (key === "guide" || /^r_\d\d$/.test(key)) a3 = chorus(g, key === "guide" ? 1 : Number(key.slice(2)));
  else throw Error("No asset " + key);
  if (a3.g) a3.g.name = a3.g.name || key + ".rig";
  if (a3.shadow && options.studio) a3.shadow.visible = false;
  if (options.studio) g.traverse((m) => {
    if (m.isMesh && m.material?.transparent && m.material?.map && m.rotation.x < -1.4) m.visible = false;
  });
  g.name = key;
  const act = (t, o = {}) => {
    g.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
    g.rotation.y = o.yaw ?? 0;
    const point2 = a3.act(t, { ...o, say: o.say ?? 0, x: 0, y: 0, z: 0, yaw: 0, wave: o.hello ?? o.wave ?? 0, walk: o.step ?? o.walk ?? 0 });
    if (key === "lily" && !options.legacy && (o.play ?? 0) > 0) {
      for (const { h: h2, bell: bell2, j, s: s2 } of a3.actor.hands) {
        const rise2 = rollOff((t * 1.031 + 0.012) / 0.72 + j * 0.5) * o.play * s2;
        h2.rotation.z += rise2 * 0.868;
        bell2.rotation.z += rise2 * 0.252;
      }
    }
    return point2;
  };
  act(0.283);
  return { g, a: a3, act, key };
}

// castbook/stage.mjs
import * as T49 from "three";
var list = [...keys, ...objects];
function studio(canvas, aa = true) {
  const renderer = new T49.WebGLRenderer({ canvas, alpha: true, antialias: aa, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setClearColor(14540253, 0);
  renderer.toneMapping = T49.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new T49.Scene(), cam = new T49.OrthographicCamera(-1, 1, 1, -1, 0.01, 200);
  let hemi = new T49.HemisphereLight(16775400, 15185607, 1.44);
  scene.add(hemi);
  function add(color, power, x, y, z) {
    let q3 = new T49.DirectionalLight(color, power);
    q3.position.set(x, y, z);
    scene.add(q3);
    return q3;
  }
  const key = add(16772560, 2.31, -3.5, 5, 3.78), rim2 = add(16763520, 2.56, 2, 4, -3), cool = add(12115199, 1.32, 4, 1.32, 2), top2 = add(13430015, 1.23, -4, 3.68, -2);
  const rig = new T49.Group();
  scene.add(rig);
  let performer = null, config = "", w = 0, h2 = 0;
  const objects2 = () => {
    let box5 = new T49.Box3();
    rig.updateMatrixWorld(true);
    rig.traverseVisible((o) => {
      if (o.isMesh && !o.isSprite && !(o.material?.transparent && o.material?.map)) {
        let pos = o.geometry.attributes.position;
        if (!pos) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        box5.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
      }
    });
    return box5;
  };
  function show(name, params = {}) {
    let { variant = 1, rev = 2 } = params;
    let id = name + "-" + variant + "-" + rev;
    if (id === config) return performer;
    rig.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        if (o.material?.dispose) o.material.dispose();
      }
    });
    rig.clear();
    rig.position.set(0, 0, 0);
    config = id;
    performer = name.startsWith("KZ-") ? person(rig, name, { rev, expressive: true }) : company(rig, name, { studio: true, variant, rev });
    return performer;
  }
  const P = new T49.Vector3(), axis2 = new T49.Vector3(0, 1, 0);
  function draw(name, t, options = {}) {
    const { pose: pose2 = {}, width = 440, height = 520, turn = 0.266, depress = 0.103, zoom = 0.864, background = null, extent = 0, alt = 0 } = options;
    const a3 = show(name, options);
    if (width !== w || height !== h2) {
      renderer.setSize(width, height, false);
      w = width;
      h2 = height;
    }
    if (background !== null) renderer.setClearColor(background, 1);
    else renderer.setClearColor(0, 0);
    a3.act(t, pose2);
    const box5 = objects2(), middle2 = box5.getCenter(P), size2 = box5.getSize(new T49.Vector3());
    if (!Number.isFinite(middle2.x) || !Number.isFinite(middle2.y) || !Number.isFinite(middle2.z) || !size2.y) throw Error("invalid bounds " + name);
    let yaw = turn + (name === "cart" ? 0.83 : name === "whale" ? 0.09 : name === "swift" ? 0.56 : 0);
    const optDist = extent || Math.max(size2.y * Math.cos(depress) + size2.z * Math.abs(Math.sin(depress)) * 0.632, (Math.abs(size2.x * Math.cos(yaw)) + Math.abs(size2.z * Math.sin(yaw)) * 0.739) * height / width);
    if (options.aim) middle2.set(...options.aim);
    middle2.y += alt;
    let yr = optDist * 0.5 / zoom, xr = yr * w / h2;
    cam.position.set(Math.sin(yaw) * Math.cos(depress), Math.sin(depress), Math.cos(yaw) * Math.cos(depress)).multiplyScalar(85).add(middle2);
    cam.lookAt(middle2);
    cam.left = -xr;
    cam.right = xr;
    cam.top = yr;
    cam.bottom = -yr;
    cam.updateProjectionMatrix();
    if (options.light === "night") {
      hemi.color.set(8622028);
      hemi.intensity = 1.17;
      key.color.set(16758372);
      key.intensity = 2.23;
      rim2.color.set(5896703);
      rim2.intensity = 3.85;
      cool.color.set(6920175);
      cool.intensity = 1.71;
    } else {
      hemi.color.set(16775400);
      hemi.intensity = 1.44;
      key.color.set(16772560);
      key.intensity = 2.31;
      rim2.color.set(16763520);
      rim2.intensity = 2.56;
      cool.color.set(12115199);
      cool.intensity = 1.32;
    }
    renderer.render(scene, cam);
    return { name, t, min: box5.min.toArray(), max: box5.max.toArray(), aim: middle2.toArray(), size: size2.toArray(), extent: optDist, draws: renderer.info.render.calls, tri: renderer.info.render.triangles };
  }
  return { renderer, scene, cam, rig, draw, show, objects: objects2, canvas, get actor() {
    return performer;
  } };
}
var plays = [{}, { smile: 0.95, tilt: 0.125, hello: 0.93, spread: 0.29, step: 0, say: 0.47, point: 0, count: 3, play: 1, bell: 1 }, { pan: -0.225, look: -0.6, listen: 0.88, tilt: -0.11, feel: 0.83, down: 0.15, pitch: 0.026, point: 0.36, other: 0.49, count: 2, bloom: 0.12 }, { hello: 0, say: 0.81, step: 0.67, stride: 1.053, tilt: -0.077, feel: 0.821, look: 0.36, point: 0.76, count: 5, spread: 0.58, bloom: 0.6, play: 1 }];

// castbook/portable.mjs
import { Group as Group20, Scene as Scene4, WebGLRenderer as WebGLRenderer3, OrthographicCamera as OrthographicCamera3, Vector3 as Vector325, REVISION } from "three";

// castbook/terrace.mjs
import * as T50 from "three";
var gold24 = 15769137;
var butter = 16768116;
var ivory2 = 16774617;
var brick = 13391930;
var pink9 = 15953252;
var blue18 = 3699887;
var navy3 = 1327696;
var metal = 2323588;
var teal21 = 38533;
var mint9 = 6347975;
var aqua12 = 11266047;
var plum9 = 7099038;
var tea3 = 15912590;
var pot2 = 10766636;
var colors4 = [brick, 2518682, 3909258, 15962680, 15358598, plum9];
function streets(b3, light, d, n) {
  const R = rng(36141 + d.t * 1289 + n * 7919), accent = parseInt(d.accent?.slice(1) || "006979", 16);
  const choose = (a3) => a3[Math.floor(a3.length * R())];
  const skyline = [14325910, 16366734, 15634803, 16622951, 14985619, 14791864, 13412031, 13014958];
  for (let i = -16; i <= 16; i++) {
    const x = i * 0.57, y2 = -2.05 + R() * 0.35 + 0.48 * Math.cos(0.7 + x * 0.95), z = -17 - R() * 4, a3 = 0.32 + 0.25 * R(), h2 = 0.4 + R() * 0.78;
    const c = choose(skyline);
    light.box(c, x, y2 - h2 * 0.5, z, a3, h2, a3);
    light.cyl(c, x, y2 + 0.09, z, 0.042, a3 * 0.76, 0.2 + R() * 0.47, 5);
    if (R() < 0.55) light.box(c, x + a3 * 0.21, y2 + 0.18, z, 0.045, 0.62, 0.045);
  }
  for (let i = -9; i <= 9; i++) {
    let w = 0.4 + 0.39 * R(), x = i * 0.94 + R() * 0.18, z = -8 - R() * 4, y2 = -0.76, h2 = 0.58 + R() * 1.06 + 0.31 * Math.cos(x + 0.73);
    const shade9 = choose([16768936, 16368545, 16763845, 10072762, 14065565, 16760704]);
    b3.box(shade9, x, y2 + h2 / 2, z, w, h2, w);
    b3.box(ivory2, x, y2 + h2, z, w + 0.063, 0.05, w + 0.079);
    let roof2 = choose([metal, 13264961, brick, plum9, 8745390, accent]);
    if (i % 3 === 0) b3.ball(roof2, x, y2 + h2, z, w * 0.54, 0.32, w * 0.54);
    else b3.cyl(roof2, x, y2 + h2 + 0.16, z, 0.08, w * 0.84, 0.41, 4, pi / 4);
    for (let u2 = 0; u2 < 2; u2++) for (let k = 0; k < Math.floor(h2 / 0.29); k++) {
      light.box(R() > 0.39 ? 16768912 : 8938363, x + (u2 - 0.5) * w * 0.46, y2 + h2 - 0.18 - k * 0.276, z + w * 0.501, 0.106, 0.18, 0.015);
    }
    if (i % 3 === 0) {
      b3.box(gold24, x, y2 + h2 + 0.38, z, 0.027, 0.35, 0.027);
      light.ball(butter, x, y2 + h2 + 0.56, z, 0.046);
    }
  }
  for (let x = -10; x <= 10; x += 2.35) {
    b3.box(12489858, x, -0.46, -6.5, 0.24, 2.62, 0.42);
    for (let s2 of [-1, 1]) b3.rod(13540999, [x, 0.21, -6.28], [x + s2 * 0.88, 0.82, -6.28], 0.099);
  }
  for (let z of [-6.22, -6.78]) b3.box(13335654, 0, 0.822, z, 24, 0.14, 0.09);
  b3.box(16766119, 0, 0.77, -6.5, 24, 0.155, 0.66);
  b3.box(blue18, 0, 0.732, -6.137, 24, 0.036, 0.026);
  for (let side of [-1, 1]) {
    let kind = ((d.kind ?? 4) + (side > 0 ? 3 : 0)) % 10, ax = side * (3.85 + R() * 1.15), h2 = 1.32 + R() * 0.42, z = -4.83;
    const body2 = choose([16236436, ivory2, 16766127]), rim2 = choose([accent, metal, brick]);
    b3.in(ax, -0.55, z, 0, (g) => {
      g.cyl(body2, 0, h2 * 0.51, 0, 0.73, 0.9, h2, 14);
      g.cyl(rim2, 0, h2, 0, 0.81, 0.79, 0.14, 14);
      for (let i = 0; i < 12; i++) {
        const a3 = i * pi / 6;
        g.at(0.73, h2 * 0.72, a3, (p2) => {
          p2.box(metal, 0, 0, 0, 0.26, 0.45, 0.05);
          p2.box(16768402, 0, 0.013, 0.04, 0.18, 0.36, 0.02);
          p2.box(rim2, 0, -0.202, 0.04, 0.34, 0.054, 0.12);
        });
      }
      if (kind === 4 || kind === 2) {
        g.cyl(6739128, 0, h2 + 0.35, 0, 0.766, 0.786, 0.68, 16);
        g.ball(7517877, 0, h2 + 0.68, 0, 0.77, 0.52, 0.77, 24);
        for (let u2 = 0; u2 < 16; u2++) g.at(0.77, h2 + 0.35, u2 * pi / 8, (p2) => {
          p2.box(ivory2, 0, 0, 0, 0.036, 0.73, 0.042);
          p2.path(ivory2, [[0, 0.31, 0], [0, 0.53, -0.052], [0, 0.75, -0.265], [0, 0.87, -0.771]], 0.021, 12);
        });
        g.tor(ivory2, 0, h2 + 0.7, 0, 0.784, 0.036, false, 28);
      } else if (kind === 1) {
        g.ball(4352408, 0, h2 + 0.12, 0, 0.8, 0.77, 0.8, 20);
        g.cyl(gold24, 0, h2 + 0.2, 0, 0.85, 0.85, 0.061);
        g.in(-side * 0.32, h2 + 0.539, 0, -side * 1.31, (m) => {
          m.cyl(metal, 0, 0, 0.24, 0.16, 0.126, 1.05, 13, 0, 0, pi / 2);
          m.cyl(butter, 0, 0, 0.85, 0.26, 0.26, 0.18, 20, 0, 0, pi / 2);
          m.cyl(2642826, 0, 0, 0.95, 0.22, 0.22, 0.04, 20, 0, 0, pi / 2);
        }, 0, -0.51);
      } else if (kind === 3 || kind === 6 || kind === 9) {
        g.cyl(16774850, 0, h2 + 0.53, 0, 0.38, 0.64, 1.06, 12);
        g.cyl(rim2, 0, h2 + 0.79, 0, 0.455, 0.523, 0.19, 12);
        g.cyl(16755773, 0, h2 + 1.23, 0, 0.354, 0.357, 0.36, 12);
        g.cyl(metal, 0, h2 + 1.44, 0, 0.02, 0.573, 0.35, 12);
        g.ball(butter, 0, h2 + 1.66, 0, 0.084);
      } else {
        g.cyl(rim2, 0, h2 + 0.34, 0, 0.03, 0.957, 0.646, 8);
        g.rod(gold24, [0, h2 + 0.53, 0], [0, h2 + 1.31, 0], 0.021);
        g.box(accent, -0.22, h2 + 1.17, 0, 0.438, 0.247, 0.026);
        g.ball(butter, 0, h2 + 1.31, 0, 0.046);
      }
    });
  }
  b3.box(16769720, 0, -0.448, 0, 17, 0.84, 8);
  for (let x = -10; x <= 10; x++) for (let z = -4; z <= 4; z++) b3.box(choose([15848878, 16309692, 16506820, 15980735]), x * 0.87, -0.04, z * 0.827, 0.862, 0.08, 0.82);
  for (let z of [-2.51, -2.4, 2.19, 2.29]) b3.box(z === 2.19 ? accent : gold24, 0, 4e-3, z, 16, 7e-3, 0.035);
  for (let x = -18; x <= 18; x++) b3.box(x % 2 ? gold24 : ivory2, x * 0.4, 3e-3, 2.7, 0.26, 7e-3, 0.26, pi / 4);
  for (let x = -7; x <= 7; x += 0.5) {
    b3.cyl(ivory2, x, 0.448, -2.95, 0.05, 0.07, 0.875, 8);
    if (Number.isInteger(x)) {
      b3.cyl(teal21, x, 0.41, -2.95, 0.083, 0.092, 0.85, 10);
      b3.ball(butter, x, 0.954, -2.95, 0.084);
    }
  }
  b3.box(metal, 0, 0.182, -2.95, 16, 0.08, 0.096);
  b3.box(gold24, 0, 0.871, -2.95, 16, 0.065, 0.11);
  for (let s2 of [-1, 1]) {
    const x = 5.62 * s2;
    b3.cyl(metal, x, 1.976, -2.47, 0.047, 0.11, 3.95);
    b3.ball(gold24, x, 3.98, -2.47, 0.107);
    for (let q3 = 0; q3 < 13; q3++) {
      const cx = s2 * (4.85 + R() * 1.61), cz = -1.68 + R() * 0.49;
      const h2 = 0.411 + R() * 0.28;
      b3.rod(4491366, [cx, 0, cz], [cx, h2, cz], 0.022, 6);
      b3.ball(choose([6204006, 8631889, 1743483]), cx, h2 * 0.5, cz, 0.144, 0.26, 0.125, 9);
      b3.ball(choose([16740977, 16747810, butter, ivory2]), cx, h2 + 0.11, cz, 0.12, 0.12, 0.12, 8);
    }
    b3.box(pot2, s2 * 5.71, 0.175, -1.432, 1.83, 0.35, 0.73);
  }
  const y = (x) => 3.034 + 0.018 * x * x;
  for (let i = 0; i <= 22; i++) {
    let x = -5.62 + 11.24 * i / 22, u2 = x + 11.24 / 22;
    if (i < 22) b3.rod(navy3, [x, y(x), -2.47], [u2, y(u2), -2.47], 95e-4);
    if (i === 0 || i === 22) continue;
    b3.rod(gold24, [x, y(x), -2.47], [x, y(x) - 0.112, -2.47], 0.02);
    const col = [16769682, 16757134, 16769689, 16774606][i % 4];
    light.ball(col, x, y(x) - 0.182, -2.47, 0.087, 0.124, 0.087, 10);
    b3.cyl(brick, x, y(x) - 0.312, -2.47, 0.04, 0.044, 0.038, 8);
  }
}
function carriage(b3, d) {
  const stripe = parseInt(d.accent.slice(1), 16);
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.496;
    b3.box(ivory2, x, 0.304, 0, 1.423, 0.46, 0.495);
    b3.box(stripe, x, 0.163, 0, 1.431, 0.059, 0.516);
    b3.box(16041080, x, 0.55, 0, 1.361, 0.063, 0.496);
    for (let q3 = -2; q3 <= 2; q3++) b3.box(i === -1 && q3 === -2 ? 11922657 : 2516602, x + q3 * 0.276, 0.36, 0.248, 0.22, 0.169, 0.026);
    for (let q3 of [-0.45, 0.45]) b3.cyl(navy3, x + q3, 0.076, 0.141, 0.084, 0.084, 0.22, 10, 0, 0, pi / 2);
  }
  b3.ball(16773827, -2.173, 0.31, 0, 0.214, 0.193, 0.218);
  b3.box(16768373, -2.321, 0.212, 0, 0.092, 0.084, 0.265);
  b3.box(navy3, 0, 0.2, 0, 4.15, 0.04, 0.2);
}
function craft(b3, i, hue, k, side) {
  switch (i) {
    case 0:
      b3.cyl(navy3, 0, 0.046, 0, 0.19, 0.214, 0.09, 12);
      b3.cyl(butter, 0, 0.275, 0, 0.175, 0.17, 0.4, 12);
      for (let j = 0; j < 4; j++) b3.tor(gold24, 0, 0.148 + j * 0.079, 0, 0.173, 9e-3, false, 12);
      b3.cyl(hue, 0, 0.5, 0, 0.103, 0.205, 0.09, 12);
      b3.tor(navy3, 0, 0.58, 0, 0.077, 0.011, true, 12);
      break;
    case 1:
      b3.cyl(hue, 0, 0.126, 0, 0.21, 0.21, 0.245, 12);
      b3.cyl(ivory2, 0, 0.254, 0, 0.209, 0.21, 0.024, 14);
      for (let j = 0; j < 10; j++) b3.at(0.201, 0.128, j * pi / 5, (o) => o.box(gold24, 0, 0, 0, 0.016, 0.256, 0.024, 0, 0.421));
      b3.rod(tea3, [-0.209, 0.32, 0], [0.17, 0.305, -0.12], 0.019);
      b3.ball(gold24, -0.193, 0.32, 0, 0.045);
      break;
    case 2:
      b3.cyl(aqua12, 0, 0.056, 0, 0.311, 0.168, 0.109, 18);
      b3.tor(blue18, 0, 0.112, 0, 0.298, 0.016, false, 18);
      for (let j = 0; j < 3; j++) b3.at(0.105, 0.186, j * tau / 3, (o) => o.ball((j + k) % 2 ? hue : 16759639, 0, 0, 0, 0.104, 0.114, 0.133));
      b3.ball(7580226, 0.02, 0.308, 0, 0.079, 0.031, 0.117);
      break;
    case 3:
    case 11:
      b3.rod(metal, [0, 0, -0.12], [0, 0.57, 0], 0.026);
      b3.box(tea3, 0, 0.068, 0, 0.485, 0.058, 0.326);
      b3.box(i === 11 ? gold24 : hue, 0, 0.342, 0.01, 0.468, 0.468, 0.054);
      b3.box(i === 11 ? 8317439 : ivory2, 0, 0.342, 0.05, 0.409, 0.409, 0.025);
      if (i === 11) {
        b3.box(ivory2, 0.075, 0.324, 0.073, 0.032, 0.264, 0.01, 0, -0.53);
        b3.box(ivory2, -0.015, 0.346, 0.073, 0.057, 0.327, 0.01, 0, -0.53);
      } else {
        b3.box(gold24, 0, 0.31, 0.07, 0.24, 0.2, 0.024);
        b3.box(blue18, 0, 0.31, 0.087, 0.207, 0.16, 0.01);
        b3.box(ivory2, 0, 0.31, 0.098, 0.014, 0.16, 0.016);
        b3.ball(pink9, 0.092, 0.222, 0.099, 0.06);
      }
      break;
    case 4:
      b3.box(blue18, 0, 0.095, 0, 0.398, 0.19, 0.319);
      b3.cyl(gold24, 0, 0.38, 0, 0.02, 0.038, 0.4, 8);
      b3.tor(hue, 0, 0.478, 0.047, 0.143, 0.033, true, 16);
      for (let j = 0; j < 9; j++) b3.box(hue, 0.165 * S(tau * j / 9), 0.478 + 0.165 * C(tau * j / 9), 0.05, 0.052, 0.084, 0.05, 0, -tau * j / 9);
      b3.ball(butter, 0, 0.478, 0.05, 0.071);
      break;
    case 5:
      for (let j = 0; j < 3; j++) b3.in(0, 0.058 + j * 0.106, 0, (j - 1) * 0.187, (m) => {
        const x = j % 2 ? teal21 : hue;
        m.box(x, 0, 0, 0, 0.424, 0.103, 0.319);
        m.box(ivory2, 0, 0, 0.016, 0.398, 0.064, 0.311);
        m.box(butter, 0.115, 0, 0.18, 0.048, 0.036, 0.077);
      });
      break;
    case 6:
    case 7:
      b3.cyl(teal21, 0, 0.044, 0, 0.105, 0.145, 0.086, 9);
      b3.cyl(gold24, 0, 0.37, 0, 0.014, 0.019, 0.666, 8);
      b3.ball(butter, 0, 0.71, 0, 0.039);
      const w = i === 6 ? 0.107 : 0.26;
      b3.box(hue, side * w * 0.52, 0.515, 0, w, 0.287, 0.018);
      if (i === 6) {
        b3.box(pink9, side * w * 1.58, 0.54, 0, w, 0.338, 0.018);
        b3.box(gold24, side * w * 2.61, 0.49, 0, w, 0.251, 0.018);
      }
      break;
    case 8:
      b3.cyl(hue, 0, 0.184, 0, 0.14, 0.128, 0.37, 11);
      b3.cyl(gold24, 0, 0.364, 0, 0.154, 0.158, 0.05, 11);
      b3.box(ivory2, 0, 0.399, 0, 0.154, 0.28, 0.054, 0, 0.05);
      b3.ball(pink9, 0, 0.438, 0.031, 0.043, 0.043, 0.019);
      break;
    case 9:
      b3.box(gold24, 0, 0.06, 0, 0.56, 0.119, 0.326);
      b3.box(hue, 0, 0.305, -0.095, 0.522, 0.404, 0.08);
      b3.box(navy3, 0, 0.295, -0.011, 0.395, 0.32, 0.128);
      for (let s2 of [-1, 1]) b3.box(brick, s2 * 0.201, 0.295, 0.079, 0.091, 0.361, 0.138);
      b3.ball(butter, 0, 0.296, 0.058, 0.087);
      b3.cyl(teal21, 0, 0.128, 0.071, 0.054, 0.106, 0.131, 9);
      break;
    case 10:
      b3.cyl(pot2, 0, 0.11, 0, 0.184, 0.128, 0.232, 12);
      b3.cyl(tea3, 0, 0.215, 0, 0.201, 0.203, 0.07, 12);
      b3.cyl(5518899, 0, 0.254, 0, 0.18, 0.18, 0.015, 12);
      b3.rod(teal21, [0, 0.26, 0], [0, 0.52, 0], 0.019);
      for (let q3 of [-1, 1]) b3.ball(6531123, 0.083 * q3, 0.37 + q3 * 0.046, 0, 0.105, 0.046, 0.066);
      for (let j = 0; j < 6; j++) b3.ball(hue, 0.086 * S(pi * j / 3), 0.584 + 0.086 * C(pi * j / 3), 0, 0.065, 0.065, 0.048, 8);
      b3.ball(butter, 0, 0.584, 0.042, 0.071);
  }
}
function circle2(g, n, w, h2) {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const t = c.getContext("2d"), f = t.createRadialGradient(48, 48, 0, 48, 48, 47);
  f.addColorStop(0, "#3e2425b2");
  f.addColorStop(0.52, "#35223554");
  f.addColorStop(1, "#351b3b00");
  t.fillStyle = f;
  t.fillRect(0, 0, 96, 96);
  const map2 = new T50.CanvasTexture(c);
  const m = new T50.Mesh(new T50.PlaneGeometry(w, h2), new T50.MeshBasicMaterial({ map: map2, transparent: true, depthWrite: false, opacity: n }));
  g.add(m);
  m.rotation.x = -pi / 2;
  return m;
}
function terrace(canvas, aa = true) {
  const renderer = new T50.WebGLRenderer({ canvas, antialias: aa, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setClearColor(16772571, 0);
  renderer.toneMapping = T50.NeutralToneMapping;
  let live = null;
  function mount(d, ids, kind, number) {
    live?.drop();
    const scene = new T50.Scene();
    scene.fog = new T50.FogExp2(16762284, 0.064);
    const camera = new T50.OrthographicCamera(-5.55, 5.55, 2.4, -2.4, 0.01, 100);
    const light = (c, int, x, y, z) => {
      let a3 = new T50.DirectionalLight(c, int);
      a3.position.set(x, y, z);
      scene.add(a3);
    };
    scene.add(new T50.HemisphereLight(14937599, 16767943, 1.56));
    light(16771263, 2.02, 2, 3, 1.77);
    light(16761208, 3.3, -4, 2.84, -2.9);
    light(9293055, 1.55, -3, 2, 3.15);
    const lamp2 = new T50.MeshBasicMaterial({ vertexColors: true }), lit2 = citySurface();
    const point2 = (b4, title, mat4 = lit2) => {
      const m = b4.mesh(mat4, title);
      scene.add(m);
      return m;
    };
    const b3 = new Yard(), sky2 = new Yard();
    streets(b3, sky2, d, number);
    point2(b3, "market");
    point2(sky2, "lights", lamp2);
    let track = new Yard();
    carriage(track, d);
    const rail = point2(track, "train");
    const chairs = [], board = new Yard();
    const stride = Math.min(1.789, 9.04 / (ids.length - 1));
    const pick = new T50.Raycaster();
    let hold = [], W = 0, H = 0;
    const deck = 0.061;
    for (let [i, n] of ids.entries()) {
      const x = (i - (ids.length - 1) * 0.5) * stride, z = -0.43 + 0.053 * x * x;
      const root = new T50.Group();
      scene.add(root);
      const a3 = person(root, n, { expressive: true, lite: true, rev: 2 });
      const bounds = new T50.Box3().setFromObject(root, true);
      const span = bounds.getSize(new T50.Vector3());
      const scale = Math.min(1.52 / span.y, (stride - 0.19) / span.x, 1.43);
      root.position.set(x, deck, z);
      root.scale.setScalar(scale);
      const shadow = circle2(scene, 0.97, Math.min(1.55, stride), 1.113);
      shadow.position.set(x + 0.027, deck + 3e-3, z + 0.014);
      const foot2 = 15585439, rad = Math.min(stride * 0.46, 0.734);
      board.cyl(11558723, x, 0.024, z, rad * 0.96, rad * 0.985, 0.048, 32);
      board.cyl(foot2, x, deck - 65e-4, z, rad * 1.014, rad * 1.014, 0.013, 32);
      let bx = x * 0.925, bz = 1.565 + 0.021 * x * x;
      board.cyl(3961710, bx, 0.059, bz, 0.31, 0.382, 0.111, 18);
      board.cyl(gold24, bx, 0.127, bz, 0.329, 0.31, 0.044, 18);
      const stuff = new Yard();
      craft(stuff, kind, colors4[(i + d.t) % 6], i, x <= 0 ? 1 : -1);
      const art2 = point2(stuff, "made-" + i);
      art2.position.set(bx, 0.15, bz);
      const band = new Yard();
      band.tor(aqua12, 0, 0, 0, 0.324, 0.02, false, 18);
      band.tor(mint9, 0, 0, 0, 0.371, 0.014, false, 20);
      const ribbon2 = point2(band, "second", lamp2);
      ribbon2.position.set(bx, 0.13, bz);
      const disc2 = new Yard();
      disc2.tor(butter, 0, 0, 0, rad * 0.92, 0.022, false, 32);
      const matte = point2(disc2, "floor lens", lamp2);
      matte.position.set(x, deck + 5e-3, z);
      const pendant = new Yard();
      pendant.ball(butter, 0, 0, 0, 0.086, 0.115, 0.079, 6);
      pendant.tor(ivory2, 0, 0, 0, 0.136, 0.012, true, 12);
      const cursor = point2(pendant, "conversation", lamp2);
      cursor.position.set(x, deck + span.y * scale + 0.267, z);
      const seal2 = new Yard();
      seal2.tor(gold24, 0, 0, 0, 0.327, 0.025, false, 20);
      seal2.tor(butter, 0, 0, 0, 0.378, 0.011, false, 24);
      const trim2 = point2(seal2, "finished", lamp2);
      trim2.position.set(bx, 0.124, bz);
      let markerA = null, markerB = null;
      if (kind === 7) {
        const disk4 = new Yard(), wave3 = new Yard(), sign2 = x <= 0 ? 1 : -1;
        disk4.ball(ivory2, sign2 * 0.124, 0.516, 0.015, 0.07, 0.07, 0.018);
        wave3.path(aqua12, [[sign2 * 9e-3, 0.441, 0.015], [sign2 * 0.069, 0.464, 0.015], [sign2 * 0.132, 0.423, 0.015], [sign2 * 0.196, 0.464, 0.015], [sign2 * 0.254, 0.441, 0.015]], 0.021, 12, 5);
        markerA = disk4.mesh(lamp2, "lamp");
        markerB = wave3.mesh(lamp2, "wave");
        art2.add(markerA, markerB);
      }
      chairs.push({ root, i, n, x, z, a: a3, scale, art: art2, markerA, markerB, trim: trim2, ribbon: ribbon2, cursor, matte, span, feet: bounds.min.y, rad });
    }
    point2(board, "kiln");
    const stars2 = new Yard(), R = rng(3592 + number);
    for (let i = 0; i < 58; i++) {
      const x = R() * 11 - 5.5, z = R() * 3 - 2.33, y = 0.3 + R() * 2.96;
      stars2.ball(i % 2 ? butter : ivory2, x, y, z, R() * 0.016 + 7e-3, void 0, void 0, 5);
    }
    const flicker = point2(stars2, "fireflies", lamp2);
    let latest;
    function draw(t, { selected = ids[0], talking = 0, amount: amount2 = 0, finished: finished2 = false, choice = 0, at: at3 = 0, side = 0, still = false, photo = false } = {}) {
      if (W !== canvas.width || H !== canvas.height) {
        W = canvas.width;
        H = canvas.height;
        renderer.setSize(W, H, false);
      }
      const elapsed = t - at3, u2 = Math.max(0, Math.min(1, elapsed / 0.68)), opened = u2 * u2 * (3 - 2 * u2);
      const breath = 0.5 + 0.5 * S(t * 1.16);
      const pan = side * 0.09 + 0.052 * S(t * 0.211), dist = 5.1;
      let cx = 0, cy2 = 1.424, cz = 0, radius = Math.max(5.717, 2.281 * W / H);
      const compact = W / H < 1.68;
      if (compact) {
        radius = Math.max(2.67, 2.73 * W / H);
        let base = chairs.find((a3) => a3.n === selected) ?? chairs[0];
        cx = Math.max(-5.59 + radius, Math.min(5.59 - radius, base.x));
      }
      let offset = 2 * radius * H / W;
      camera.position.set(cx + pan * dist, cy2 + 1.053 + 0.024 * breath, cz + dist);
      camera.lookAt(cx, cy2, cz);
      camera.left = -radius;
      camera.right = radius;
      camera.top = offset * 0.5;
      camera.bottom = -offset * 0.5;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      latest = { cx, radius };
      rail.position.set(photo ? 0.33 : 11.8 - (number * 0.23 + t * 1.22) % 23.6, 0.893, -6.5);
      flicker.position.set(0.31 * S(t * 0.565), 0.21 * C(t * 0.73), 0);
      flicker.visible = finished2;
      for (let site of chairs) {
        const { i, a: a3, n, x, art: art2, trim: trim2, ribbon: ribbon2, cursor, matte, span, feet: feet3 } = site;
        const focus = !photo && n === selected, ripple = finished2 ? Math.max(0, Math.min(1, (elapsed - i * 0.14) * 2.753)) : 0;
        const glow = amount2 === 0 ? 0.38 : finished2 ? 0.96 : focus ? 0.97 : 0.54;
        const to = amount2 > 0 || finished2 ? glow : 0.405;
        const arrival = finished2 ? ripple : opened;
        const grow = still ? to : amount2 === 0 ? 0.405 : 0.405 + (to - 0.405) * arrival;
        const ping = S(pi * arrival) ** 2;
        if (site.markerA) {
          site.markerA.visible = !!amount2 && !choice;
          site.markerB.visible = !!amount2 && !!choice;
        }
        a3.act(t, { y: -feet3, blink: photo ? 0 : void 0, say: n === talking ? 0.42 * (1 + S(23 * t)) : 0.02, reply: focus ? -0.07 * S(t * 2) : -0.047 * C(i + t), yaw: -x * 0.112 + pan, feel: focus ? 0.55 : 0.12 });
        cursor.visible = matte.visible = focus;
        cursor.position.y = deck + span.y * site.scale + 0.226 + 0.041 * S(t * 2.9);
        cursor.rotation.y = 0.5 * S(t * 1.6);
        matte.scale.setScalar(1 + 0.035 * S(t * 3));
        if (finished2 && still) art2.visible = true;
        trim2.visible = finished2 && ripple > 0.5 && !choice;
        site.ribbon.visible = finished2 && ripple > 0.5 && !!choice;
        art2.rotation.y = (kind === 4 || kind === 10 ? 0 : 0.17 * S(i * 1.32 + t * 1.07)) + (choice ? -0.22 : 0.22) * arrival + 0.15 * ping;
        art2.scale.setScalar(grow + 0.118 * ping);
        art2.position.y = 0.15;
        site.root.rotation.y = focus && talking === n ? 0.088 * S(t * 1.8) : 0;
      }
      renderer.render(scene, camera);
      return { count: chairs.length, draws: renderer.info.render.calls, tri: renderer.info.render.triangles, foot: chairs.map((a3) => a3.feet), min: Math.min(...chairs.map((a3) => a3.span.y * a3.scale)) };
    }
    function at2(x, y) {
      pick.setFromCamera(new T50.Vector2(x * 2 - 1, 1 - y * 2), camera);
      const hit2 = pick.intersectObjects(chairs.flatMap((c) => [c.a.body, c.a.acc, c.art]), false)[0];
      if (hit2) return chairs.find((i) => [i.a.body, i.a.acc, i.art].includes(hit2.object))?.n;
      if (y < 0.27 || y > 0.94 || !latest) return null;
      const xx = latest.cx + (x * 2 - 1) * latest.radius;
      const close = [...chairs].sort((a3, b4) => Math.abs(xx - a3.x) - Math.abs(xx - b4.x))[0];
      return Math.abs(xx - close.x) < stride * 0.48 ? close.n : null;
    }
    function drop2() {
      for (let { a: a3 } of chairs) a3.dispose();
      scene.traverse((k) => {
        if (k.isMesh && !k.parent?.userData?.resident) {
          k.geometry?.dispose();
          if (k.material?.map) {
            k.material.map.dispose();
            k.material.dispose();
          }
        }
      });
      lamp2.dispose();
      lit2.dispose();
      scene.clear();
      if (live?.drop === drop2) live = null;
    }
    return live = { draw, at: at2, drop: drop2, scene, chairs, camera };
  }
  return { canvas, renderer, mount };
}

// castbook/carry.mjs
import * as T51 from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
var { sin: sin28, cos: cos29, PI: pi30, max: max27 } = Math;
async function residentGLB(id) {
  const a3 = person(null, id, { rev: 2, expressive: true, lite: false }), g = a3.g, body2 = a3.body;
  g.name = a3.data.id;
  g.userData = { identity: a3.data.id, version: 1, reference: describe(a3.data).join(" / ") };
  body2.name = "Resident";
  a3.acc.name = "Keepsake";
  try {
    a3.act(0, { breathe: 0, blink: 0, say: 0 });
    const shape2 = body2.geometry, rest = shape2.attributes.position.array.slice(), keys2 = [], labels2 = [];
    const add = (name, pose2) => {
      a3.act(0, { breathe: 0, blink: 0, ...pose2 });
      const live = shape2.attributes.position.array;
      const diff = Float32Array.from(live, (x, i) => x - rest[i]);
      if (!diff.some((x) => Math.abs(x) > 4e-6)) return;
      keys2.push(new T51.BufferAttribute(diff, 3));
      labels2.push(name);
    };
    add("Blink", { blink: 1 });
    add("Speak", { say: 1 });
    a3.act(0, { breathe: 0, blink: 0, say: 0 });
    shape2.attributes.position.array.set(rest);
    if (keys2.length) {
      shape2.morphAttributes.position = keys2;
      shape2.morphTargetsRelative = true;
      body2.updateMorphTargets();
      body2.morphTargetDictionary = Object.fromEntries(labels2.map((x, i) => [x, i]));
      shape2.computeBoundingBox();
      shape2.computeBoundingSphere();
    }
    const t = [], yaw = [], size2 = [], face2 = [], f = (x) => Math.exp(-x * x);
    for (let i = 0; i <= 120; i++) {
      const tm = i / 30, u2 = tm * 0.25, arc4 = sin28(pi30 * u2) ** 2, turn = 0.165 * arc4 + 0.034 * sin28(2 * pi30 * u2), y = 1 + 6e-3 * sin28(4 * pi30 * u2) + 0.013 * arc4;
      t.push(tm);
      yaw.push(0, sin28(turn * 0.5), 0, cos29(turn * 0.5));
      size2.push(a3.data.width, a3.data.stature * y, a3.data.width);
      const closed = f((tm - 0.738) / 0.068) + f((tm - 2.814) / 0.066);
      const speak = arc4 ** 2 * (0.27 + 0.73 * max27(0, cos29(tm * 17.1 + 2.12 * sin28(3 * tm))) ** 0.73);
      for (const name of labels2) face2.push(name === "Speak" ? speak : Math.min(1, closed));
    }
    const tracks = [new T51.QuaternionKeyframeTrack(g.name + ".quaternion", t, yaw), new T51.VectorKeyframeTrack(g.name + ".scale", t, size2)];
    if (labels2.length) tracks.push(new T51.NumberKeyframeTrack(body2.name + ".morphTargetInfluences", t, face2));
    const clip = new T51.AnimationClip("Greeting", 4, tracks);
    const scene = new T51.Group();
    scene.name = "Kazemachi";
    scene.add(g);
    const buf = await new GLTFExporter().parseAsync(scene, { binary: true, trs: true, animations: [clip], onlyVisible: true });
    return buf;
  } finally {
    a3.dispose();
  }
}
export {
  Group20 as Group,
  OrthographicCamera3 as OrthographicCamera,
  REVISION,
  Scene4 as Scene,
  Vector325 as Vector3,
  WebGLRenderer3 as WebGLRenderer,
  company,
  createWhale,
  describe,
  familyNames,
  flipwheel,
  handcart,
  keys,
  labelOf,
  list,
  look,
  nightBloom,
  numberOf,
  objects,
  owl,
  passenger,
  person,
  pieces,
  plays,
  residentGLB,
  rollOff,
  shadeMaterial,
  studio,
  swift,
  terrace,
  towa
};
