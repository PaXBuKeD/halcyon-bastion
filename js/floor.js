// พื้นที่ปูไว้ (floor.halls + floor.ht): ช่องไหนอยู่ในบ้าน ช่องไหนอยู่นอกบ้าน และเทถังในห้องที่มีผนังล้อม
import { trace } from './art.js';

const key = (x, y) => `${x},${y}`, xy = c => c.split(',', 2).map(Number);
/** เส้นที่นับเป็นผนัง รั้ว เชือก เส้นประ ไม่กั้น */
export const SOLID = ['wall', 'thin', 'wood', 'metal', 'brass'];
const solidLines = f => (f.art || []).filter(a => a.k === 'l' && SOLID.includes(a.m));
const roomsOn = (doc, f) => [...doc.basics, ...doc.specials].filter(r => r.f === f.id && r.cells.length);
const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])), on = (p, q, r) => Math.min(p[0], q[0]) <= r[0] && r[0] <= Math.max(p[0], q[0]) && Math.min(p[1], q[1]) <= r[1] && r[1] <= Math.max(p[1], q[1]), w = o(a, b, c), x = o(a, b, d), y = o(c, d, a), z = o(c, d, b); return (w !== x && y !== z) || (!w && on(a, b, c)) || (!x && on(a, b, d)) || (!y && on(c, d, a)) || (!z && on(c, d, b)); };
/** รอยต่อระหว่างช่องที่มีผนังกั้น: 'x,y>' กั้นกับช่องขวา 'x,yv' กั้นกับช่องล่าง */
function barriers(f) {
  const B = new Set();
  for (const a of solidLines(f)) {
    const P = trace(a).map(p => [p[0] / 10, p[1] / 10]); if (a.z) P.push(P[0]);
    for (let i = 1; i < P.length; i++) { const [p, q] = [P[i - 1], P[i]]; for (let y = Math.floor(Math.min(p[1], q[1]) - 0.51); y <= Math.max(p[1], q[1]) + 0.51; y++) for (let x = Math.floor(Math.min(p[0], q[0]) - 0.51); x <= Math.max(p[0], q[0]) + 0.51; x++) { const c = [x + 0.5, y + 0.5]; if (cross(p, q, c, [x + 1.5, y + 0.5])) B.add(key(x, y) + '>'); if (cross(p, q, c, [x + 0.5, y + 1.5])) B.add(key(x, y) + 'v'); } }
  }
  return B;
}
/** ไหลไปทุกช่องที่ถึงกัน ไม่ทะลุผนัง ok(ช่อง) = เข้าได้ไหม */
function flow(start, B, ok) {
  const S = new Set(start.filter(ok)), q = [...S];
  while (q.length) { const c = q.pop(), [x, y] = xy(c); for (const [n, w] of [[key(x + 1, y), c + '>'], [key(x - 1, y), key(x - 1, y) + '>'], [key(x, y + 1), c + 'v'], [key(x, y - 1), key(x, y - 1) + 'v']]) if (!S.has(n) && !B.has(w) && ok(n)) { S.add(n); q.push(n); } }
  return S;
}
const memo = new Map();
/** ดูว่าส่วนไหนของชั้นอยู่นอกบ้าน: ไหลเข้ามาจากขอบแผ่นได้โดยไม่ผ่านผนังหรือห้อง */
function yard(doc, f) {
  const R = roomsOn(doc, f), lines = solidLines(f), W = doc.walls.filter(w => w.f === f.id).map(w => w.c), k = JSON.stringify([f.halls, lines.map(a => [a.p, a.z, a.s]), R.map(r => r.cells), W]); if (memo.has(k)) return memo.get(k);
  const inRoom = new Set(R.flatMap(r => r.cells)), solid = new Set([...inRoom, ...W]), H = new Set(f.halls); let b = [1e9, 1e9, -1e9, -1e9]; const add = (x, y) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; };
  for (const c of [...H, ...solid]) add(...xy(c)); for (const a of lines) for (let i = 0; i + 1 < a.p.length; i += 2) add(Math.floor(a.p[i] / 10), Math.floor(a.p[i + 1] / 10)); b = [b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2];
  const far = c => { const [x, y] = xy(c); return x < b[0] || x > b[2] || y < b[1] || y > b[3]; }, out = b[0] > b[2] ? new Set() : flow([key(b[0], b[1])], barriers(f), c => !far(c) && !solid.has(c)), cells = new Set([...H].filter(c => out.has(c)));
  if (!lines.some(a => a.z)) { // บ้านที่ยังไม่มีผนังล้อม: ช่องที่ขนาบด้วยห้องสองฝั่งในระยะ 4 ช่องถือเป็นทางเดินในบ้าน
    const near = (c, dx, dy) => { let [x, y] = xy(c); for (let i = 0; i < 4; i++) { x += dx; y += dy; if (inRoom.has(key(x, y))) return true; if (!H.has(key(x, y))) return false; } return false; };
    for (const c of [...cells]) if ((near(c, 1, 0) && near(c, -1, 0)) || (near(c, 0, 1) && near(c, 0, -1))) cells.delete(c);
  }
  const o = { cells, at: c => far(c) || out.has(c) }; if (memo.size > 40) memo.clear(); memo.set(k, o); return o;
}
/** พื้นที่ปูไว้นอกบ้าน (ลาน ระเบียง ทางเดินในสวน) ชั้นบนมองลงมาเห็น */
export const openFloor = (doc, f) => (!f.halls.length || f.look === 'none' ? new Set() : f.look === 'all' ? new Set(f.halls) : yard(doc, f).cells);
/** พื้นรูปทรงแบบไม่มีเส้นที่อยู่นอกบ้าน */
export const openShapes = (doc, f) => (f.art || []).filter(a => { if (a.k !== 'l' || a.m !== 'none' || !a.f) return false; const X = a.p.filter((_, i) => !(i % 2)), Y = a.p.filter((_, i) => i % 2); return yard(doc, f).at(key(Math.floor((Math.min(...X) + Math.max(...X)) / 20), Math.floor((Math.min(...Y) + Math.max(...Y)) / 20))); });
/** เทถัง: ช่องทั้งหมดในบริเวณที่มีผนังหรือห้องล้อม null = ไม่มีอะไรล้อม ไหลออกนอกแผ่น */
export function bucket(doc, f, start, box) {
  const solid = new Set([...roomsOn(doc, f).flatMap(r => r.cells), ...doc.walls.filter(w => w.f === f.id).map(w => w.c)]); let leak = false;
  const S = flow([start], barriers(f), c => { if (leak || solid.has(c)) return false; const [x, y] = xy(c); if (x < box[0] || x >= box[2] || y < box[1] || y >= box[3]) { leak = true; return false; } return true; }); return leak ? null : S;
}
/** ผืนพื้นที่ติดกันและเป็นลายเดียวกับช่องที่แตะ */
export function patch(f, start, T) { const H = new Set(f.halls), m = T.get(start) || ''; return flow([start], barriers(f), c => H.has(c) && (T.get(c) || '') === m); }
/** ช่องที่เป็นตัวบ้านของชั้นนี้: ห้องที่ไม่ใช่ห้องกลางแจ้ง บันได พื้นในบ้าน และข้างในผนังที่ปูพื้นไว้ */
const OPENAIR = ['garden', 'courtyard', 'training-area'];
const within = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** ช่องข้างในรูปปิด */
const under = a => { const P = trace(a).map(p => [p[0] / 10, p[1] / 10]), X = P.map(p => p[0]), Y = P.map(p => p[1]), g = []; for (let y = Math.floor(Math.min(...Y)); y < Math.max(...Y); y++) for (let x = Math.floor(Math.min(...X)); x < Math.max(...X); x++) if (within(x + 0.5, y + 0.5, P)) g.push(key(x, y)); return g; };
export function footprint(doc, f) {
  const out = yard(doc, f).cells, airy = new Set(roomsOn(doc, f).filter(r => OPENAIR.includes(r.key || r.type)).flatMap(r => r.cells)), fill = [], room = new Set(roomsOn(doc, f).flatMap(r => r.cells));
  for (const a of solidLines(f)) if (a.z && a.f) { const g = under(a).filter(c => !airy.has(c)); if (g.some(c => room.has(c))) fill.push(...g); } // ท่าเรือหรือชานที่ไม่มีห้องไม่นับ
  return new Set([...fill, ...roomsOn(doc, f).filter(r => !OPENAIR.includes(r.key || r.type)).flatMap(r => r.cells), ...f.halls.filter(c => !out.has(c)), ...f.stairs.map(c => xy(c).join(','))]);
}
/** ทุกช่องที่มีของก่อสร้างในชั้นนี้ รวมระเบียงและห้องกลางแจ้ง */
export const built = (doc, f) => new Set([...footprint(doc, f), ...roomsOn(doc, f).flatMap(r => r.cells), ...f.halls, ...(f.art || []).filter(a => a.k === 'l' && a.f).flatMap(under)]);
/** แบ่งกลุ่มช่องเป็นสี่เหลี่ยมใหญ่ ๆ [x0, y0, x1, y1] */
export function slabs(cells) {
  const left = new Set(cells), out = [];
  while (left.size) {
    let best = null; const run = new Map(), rows = [...left].map(xy).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (const [x, y] of rows) run.set(key(x, y), (run.get(key(x, y - 1)) || 0) + 1);
    for (const [x, y] of rows) { let h = 1e9; for (let i = x; left.has(key(i, y)); i--) { h = Math.min(h, run.get(key(i, y))); const w = x - i + 1; if (!best || w * h > best[0]) best = [w * h, i, y - h + 1, x + 1, y + 1]; } }
    const [, x0, y0, x1, y1] = best; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) left.delete(key(x, y)); out.push([x0, y0, x1, y1]); if (out.length > 60) break;
  }
  return out;
}
