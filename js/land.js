// พื้นที่แบบลงช่อง (น้ำ หญ้า ป่า ทาง ฯลฯ): เก็บเป็นแถวของช่อง ขอบมนเฉพาะมุมที่ไม่ติดอะไร จึงไม่ล้นช่อง
// ชิ้นภาพ { k: 'c', m ชนิด, o 0 ตามไปทุกชั้น / 1 เฉพาะชั้นนี้, p: [x, y, ยาว, x, y, ยาว, …] } หน่วยเป็นช่อง
const key = (x, y) => `${x},${y}`;
export function cellsOf(a) { const o = []; for (let i = 0; i + 2 < a.p.length; i += 3) for (let k = 0; k < a.p[i + 2]; k++) o.push(key(a.p[i] + k, a.p[i + 1])); return o; }
export function toRuns(cells) {
  const P = [...cells].map(c => c.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]), o = [];
  for (const [x, y] of P) { const n = o.length; if (n && o[n - 2] === y && o[n - 3] + o[n - 1] === x) o[n - 1]++; else o.push(x, y, 1); }
  return o;
}
export const landBox = a => { let b = null; for (let i = 0; i + 2 < a.p.length; i += 3) { const [x, y, n] = a.p.slice(i, i + 3); b = b ? [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + n), Math.max(b[3], y + 1)] : [x, y, x + n, y + 1]; } return (b || [0, 0, 0, 0]).map(v => v * 10); };
/** ชนิดพื้นที่ของแต่ละช่องในรายการภาพ เฉพาะชั้นทับของที่ตามไปทุกชั้น */
export function landMap(art) { const m = new Map(); for (const o of [0, 1]) for (const a of art) if (a.k === 'c' && (a.o ? 1 : 0) === o) for (const c of cellsOf(a)) m.set(c, a.m); return m; }

/** ระบายช่อง: m = '' คือลบ / list คือ art ของชั้นที่เก็บ */
export function paintLand(list, cells, m, o, nid) {
  const X = new Set(cells), out = list.filter(a => a.k !== 'c'), by = new Map();
  for (const a of list) if (a.k === 'c') { const k = (a.o ? 1 : 0) + a.m, s = by.get(k) || { id: a.id, m: a.m, o: a.o ? 1 : 0, c: new Set() }; for (const c of cellsOf(a)) if ((o != null && s.o !== o) || !X.has(c)) s.c.add(c); by.set(k, s); }
  if (m) { const k = o + m, s = by.get(k) || { id: nid(), m, o, c: new Set() }; X.forEach(c => s.c.add(c)); by.set(k, s); }
  for (const s of by.values()) if (s.c.size) out.push({ id: s.id, k: 'c', m: s.m, p: toRuns(s.c), o: s.o });
  return out;
}
/** ช่องที่แปรงขนาด n × n ครอบ เมื่อลากจาก a ไป b (หน่วยช่อง ทศนิยมได้) */
export function strokeCells(a, b, n) {
  const o = new Set(), steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 3)), h = (n - 1) / 2;
  for (let i = 0; i <= steps; i++) { const x = Math.floor(a[0] + ((b[0] - a[0]) * i) / steps - h + (n % 2 ? 0 : 0.0)), y = Math.floor(a[1] + ((b[1] - a[1]) * i) / steps - h); for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) o.add(key(x + k, y + j)); }
  return o;
}
/** ถมบริเวณที่ติดกันและเป็นชนิดเดียวกัน หยุดที่กำแพงป้องกันและที่ขอบกรอบ box */
export function floodLand(start, map, walls, box) {
  const [x0, y0, x1, y1] = box, want = map.get(start) || '', seen = new Set([start]), q = [start.split(',').map(Number)];
  if (walls.has(start)) return new Set();
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = key(a, b); if (a < x0 || a >= x1 || b < y0 || b >= y1 || seen.has(k) || walls.has(k) || (map.get(k) || '') !== want) continue; seen.add(k); q.push([a, b]); } }
  return seen;
}

/** เส้นรอบพื้นที่ มุมมนเฉพาะที่ไม่ติดพื้นที่อื่นหรือห้อง (full) จึงไม่มีร่องระหว่างกัน */
export function outline(cells, full, C, r = 0.34) {
  const S = cells instanceof Set ? cells : new Set(cells), next = new Map(), add = (a, b) => { const l = next.get(a); if (l) l.push(b); else next.set(a, [b]); };
  for (const c of S) { const [x, y] = c.split(',').map(Number); if (!S.has(key(x, y - 1))) add(key(x, y), key(x + 1, y)); if (!S.has(key(x + 1, y))) add(key(x + 1, y), key(x + 1, y + 1)); if (!S.has(key(x, y + 1))) add(key(x + 1, y + 1), key(x, y + 1)); if (!S.has(key(x - 1, y))) add(key(x, y + 1), key(x, y)); }
  const f = n => +(n * C).toFixed(1); let d = '';
  for (const [s] of next) while (next.get(s)?.length) {
    const L = [s]; let at = s, dir = null;
    for (;;) { // ที่จุดซึ่งสองช่องแตะกันแค่มุม เลี้ยวขวาก่อน จะได้เป็นคนละวง
      const [x, y] = at.split(',').map(Number), O = next.get(at); let i = 0;
      if (O.length > 1 && dir) { const right = key(x - dir[1], y + dir[0]); i = Math.max(0, O.indexOf(right)); }
      const to = O.splice(i, 1)[0], [a, b] = to.split(',').map(Number); if (!O.length) next.delete(at); dir = [a - x, b - y]; if (to === s) break; L.push(to); at = to;
    }
    const P = L.map(k => k.split(',').map(Number)), n = P.length, V = P.filter((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); });
    const N = V.length, at2 = (p, q, t) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) / l) * t, p[1] + ((q[1] - p[1]) / l) * t]; };
    V.forEach((p, i) => {
      const a = V[(i + N - 1) % N], b = V[(i + 1) % N], [x, y] = p, soft = ![key(x, y), key(x - 1, y), key(x, y - 1), key(x - 1, y - 1)].some(k => !S.has(k) && full && full.has(k));
      if (!soft) { d += `${i ? 'L' : 'M'}${f(x)} ${f(y)}`; return; }
      const u = at2(p, a, r), v = at2(p, b, r); d += `${i ? 'L' : 'M'}${f(u[0])} ${f(u[1])}Q${f(x)} ${f(y)} ${f(v[0])} ${f(v[1])}`;
    });
    d += 'Z';
  }
  return d;
}
/** เปลี่ยนขอบแผ่นผังจาก a เป็น b: ตัดช่องที่อยู่นอกแผ่น และต่อแถวริมออกไปเมื่อแผ่นขยาย */
export function fitLand(list, a, b) {
  return list.flatMap(it => {
    if (it.k !== 'c') return [it]; const o = new Set();
    for (const c of cellsOf(it)) {
      const [x, y] = c.split(',').map(Number), X = [x], Y = [y];
      if (x === a[0]) for (let i = b[0]; i < a[0]; i++) X.push(i); if (x === a[2] - 1) for (let i = a[2]; i < b[2]; i++) X.push(i);
      if (y === a[1]) for (let i = b[1]; i < a[1]; i++) Y.push(i); if (y === a[3] - 1) for (let i = a[3]; i < b[3]; i++) Y.push(i);
      for (const i of X) for (const j of Y) if (i >= b[0] && i < b[2] && j >= b[1] && j < b[3]) o.add(key(i, j));
    }
    return o.size ? [{ ...it, p: toRuns(o) }] : [];
  });
}
/** แปลงพื้นที่วาดอิสระแบบเดิมให้ลงช่อง (หน่วยของ p คือ 1/10 ช่อง) */
export function snapFree(a, inside) {
  const P = []; for (let i = 0; i + 1 < a.p.length; i += 2) P.push([a.p[i] / 10, a.p[i + 1] / 10]); const o = new Set(), h = a.z ? 0 : a.w / 20;
  if (!a.z) for (let i = 0; i < P.length; i++) strokeCells(P[Math.max(0, i - 1)], P[i], 1).forEach(c => o.add(c));
  const X = P.map(p => p[0]), Y = P.map(p => p[1]);
  for (let y = Math.floor(Math.min(...Y) - h); y <= Math.max(...Y) + h; y++) for (let x = Math.floor(Math.min(...X) - h); x <= Math.max(...X) + h; x++) if (inside(a, (x + 0.5) * 10, (y + 0.5) * 10)) o.add(key(x, y));
  return o;
}
