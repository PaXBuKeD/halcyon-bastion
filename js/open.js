// ประตูและหน้าต่าง: ดูดเข้ากับขอบห้องหรือเส้นที่วาดเอง (ไม่ยุ่งกับหน้าจอ ทดสอบได้ใน node)
// ชิ้นภาพ { k: 's', m ชนิดใน OPEN, p จุดกลางบนผนัง, w ความยาว, r องศา (ด้านที่เปิดออก), h 1 = สลับบานพับ, e 1 = ติดขอบห้อง }
import * as R from './rules.js';
import { toCrew } from './story.js';
import { OPEN, trace } from './art.js';

const key = (x, y) => `${x},${y}`;
export const isOpen = a => a.k === 's' && !!OPEN[a.m];
export const isDoor = a => isOpen(a) && OPEN[a.m][1] === 'd';
/** ขอบช่องที่ชิ้นนี้พาดอยู่ ['x,y,n' | 'x,y,w'] (ว่าง = ไม่ได้อยู่บนเส้นตาราง) */
export function edgesOf(a) {
  const r = (a.r || 0) % 180, flat = r === 0, c = a.p[flat ? 0 : 1] / 10, v = a.p[flat ? 1 : 0]; if (r % 90 || v % 10) return [];
  const o = []; for (let i = Math.floor(c - a.w / 20 + 0.1); i < c + a.w / 20 - 0.1; i++) o.push(flat ? `${i},${v / 10},n` : `${v / 10},${i},w`); return o;
}
const sides = k => { const [x, y, s] = k.split(','); return [key(+x, +y), s === 'n' ? key(+x, +y - 1) : key(+x - 1, +y)]; };
/** ชิ้นนี้อยู่บนขอบของห้อง (set = ช่องของห้อง) ทั้งชิ้นไหม */
export const onRoom = (set, a) => { const E = a.e ? edgesOf(a) : []; return E.length > 0 && E.every(k => { const [p, q] = sides(k); return set.has(p) !== set.has(q); }); };
const who = occ => k => { const h = occ.get(k); return !h ? '' : h.kind === 'walls' ? 'W' : h.r.id; };
/** ชิ้นที่ติดขอบห้องแต่ขอบนั้นไม่มีแล้ว */
export function loose(doc, f) { const id = who(R.occupied(doc, f.id)); return (f.art || []).filter(a => a.e && isOpen(a) && !(E => E.length && E.every(k => { const [p, q] = sides(k); return id(p) !== id(q); }))(edgesOf(a))); }
/** ประตูแบบเก่า (f.doors) → ชิ้นแบบใหม่ */
export function upgrade(doc) {
  for (const s of doc.specials || []) if (!s.crew) { s.crew = toCrew(s.hire); delete s.hire; }
  for (const f of doc.floors) if (f.doors?.length) { f.art = [...(f.art || []), ...f.doors.map(k => { const [x, y, s] = k.split(','); return { id: R.nid(), k: 's', m: 'door', p: s === 'n' ? [+x * 10 + 5, +y * 10] : [+x * 10, +y * 10 + 5], w: 10, r: s === 'n' ? 0 : 90, o: 1, e: 1 }; })]; f.doors = []; }
  return doc;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** ช่วงผนังที่เรียบต่อเนื่องของเส้นหนึ่งเส้น ตัดที่มุมหัก */
function runs(a) {
  let P = trace(a); const loop = a.z && P.length > 2, n = P.length, bend = i => { const p = P[(i + n - 1) % n], q = P[i], s = P[(i + 1) % n], t = Math.atan2(s[1] - q[1], s[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); return Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) > 0.45; };
  if (loop) { const k = P.findIndex((_, i) => bend(i)); if (k > 0) P = [...P.slice(k), ...P.slice(0, k)]; P = [...P, P[0]]; }
  const o = [[P[0]]]; for (let i = 1; i < P.length; i++) { o.at(-1).push(P[i]); if (i < P.length - 1) { const t = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) - Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); if (Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) > 0.45) o.push([P[i]]); } }
  return o;
}
/** หาผนังใกล้จุด (x, y) หน่วยช่อง คืนชิ้นที่ดูดเข้าผนังแล้ว หรือ null / w ความยาว (1/10 ช่อง) ผนังสั้นกว่าจะย่อให้พอดี */
export function snapOpen(doc, f, [x, y], m, w, { h = 0, reach = 0.9 } = {}) {
  const id = who(R.occupied(doc, f.id)), cx = Math.floor(x), cy = Math.floor(y), mk = (p, len, r, e) => ({ k: 's', m, p: p.map(v => Math.round(v * 10)), w: Math.max(2, Math.round(len * 10)), r: ((Math.round(r) % 360) + 360) % 360, o: 1, ...(e ? { e: 1 } : {}), ...(h ? { h: 1 } : {}) });
  let best = null; const D = Math.ceil(reach);
  for (let i = cx - D; i <= cx + D; i++) for (let j = cy - D; j <= cy + D + 1; j++) for (const s of ['n', 'w']) {
    const k = `${i},${j},${s}`, [p, q] = sides(k).map(id); if (p === q) continue;
    const d = s === 'n' ? Math.hypot(x - clamp(x, i, i + 1), y - j) : Math.hypot(x - i, y - clamp(y, j, j + 1)); if (d <= reach && (!best || d < best.d - 1e-6)) best = { d, i, j, s, p, q };
  }
  let line = null;
  for (const a of f.art || []) if (a.k === 'l' && a.m !== 'none') for (const P of runs(a)) {
    let at = 0; for (let i = 1; i < P.length; i++) {
      const [a0, b0] = [P[i - 1], P[i]], dx = b0[0] - a0[0], dy = b0[1] - a0[1], l = Math.hypot(dx, dy); if (!l) continue;
      const t = clamp(((x * 10 - a0[0]) * dx + (y * 10 - a0[1]) * dy) / (l * l), 0, 1), d = Math.hypot(x * 10 - a0[0] - t * dx, y * 10 - a0[1] - t * dy) / 10;
      if (d <= reach && (!line || d < line.d - 1e-6)) line = { d, P, at: at + t * l }; at += l;
    }
  }
  if (best && (!line || best.d <= line.d + 0.08)) { // ขอบห้อง: เลื่อนทีละครึ่งช่อง ไม่ข้ามไปผนังของห้องอื่น
    const { i, j, s, p, q } = best, flat = s === 'n', same = n => { const [a, b] = sides(flat ? `${n},${j},n` : `${i},${n},w`).map(id); return a === p && b === q; };
    let a = flat ? i : j, b = a + 1; while (same(a - 1)) a--; while (same(b)) b++;
    const len = Math.min(w / 10, b - a), c = clamp(Math.round(((flat ? x : y) - len / 2) * 2) / 2, a, b - len) + len / 2;
    return flat ? mk([c, j], len, y > j ? 180 : 0, 1) : mk([i, c], len, x > i ? 90 : 270, 1);
  }
  if (!line) return null;
  const { P } = line, L = P.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0), len = Math.min(w, L), go = s => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= l + 1e-6 || i === P.length - 1) { const t = l ? Math.min(1, s / l) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; } s -= l; } return P[0]; };
  const s0 = clamp(P.length === 2 ? Math.round((line.at - len / 2) / 5) * 5 : line.at - len / 2, 0, L - len), A = go(s0), B = go(s0 + len), M = go(s0 + len / 2), c = [(A[0] + B[0] + 2 * M[0]) / 40, (A[1] + B[1] + 2 * M[1]) / 40];
  let r = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI; const t = (r * Math.PI) / 180; if ((x - c[0]) * Math.sin(t) - (y - c[1]) * Math.cos(t) < 0) r += 180;
  return mk(c, len / 10, r, 0);
}
/** จุดที่อยู่ข้างผนังด้านที่ชิ้นนี้เปิดออก ใช้ดูดซ้ำเมื่อเปลี่ยนขนาดหรือเลื่อน */
export const besideOf = (a, side = 1, along = 0) => { const t = ((a.r || 0) * Math.PI) / 180; return [a.p[0] / 10 + Math.sin(t) * 0.05 * side + Math.cos(t) * along, a.p[1] / 10 - Math.cos(t) * 0.05 * side + Math.sin(t) * along]; };
/** ชิ้นเดิมที่ทับกับชิ้นใหม่บนผนังเดียวกัน */
export function clash(f, n) {
  return (f.art || []).filter(a => { if (!isOpen(a) || a === n || a.id === n.id) return false; const d = Math.abs((((a.r || 0) - n.r) % 180 + 180) % 180); if (d > 15 && d < 165) return false; const t = (n.r * Math.PI) / 180, dx = a.p[0] - n.p[0], dy = a.p[1] - n.p[1]; return Math.abs(dy * Math.cos(t) - dx * Math.sin(t)) < 3 && Math.abs(dx * Math.cos(t) + dy * Math.sin(t)) < (a.w + n.w) / 2 - 1; });
}
/** ประตูและหน้าต่างที่ติดอยู่กับเส้นนี้ (ไม่รวมที่ติดขอบห้อง) */
export function onLine(f, l) {
  const P = trace(l), Q = l.z ? [...P, P[0]] : P;
  return (f.art || []).filter(a => isOpen(a) && !a.e && Q.some((q, i) => { if (!i) return false; const p = Q[i - 1], dx = q[0] - p[0], dy = q[1] - p[1], n = dx * dx + dy * dy, t = n ? clamp(((a.p[0] - p[0]) * dx + (a.p[1] - p[1]) * dy) / n, 0, 1) : 0; return Math.hypot(a.p[0] - p[0] - t * dx, a.p[1] - p[1] - t * dy) < 2; }));
}
