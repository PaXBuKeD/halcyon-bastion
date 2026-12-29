// รวมการแก้ของหลายคนในฐานเดียวกัน (ไม่ยุ่งกับหน้าจอ ทดสอบได้ใน node)
// base = ฐานตอนที่เราเริ่มแก้, mine = ที่เราแก้อยู่, theirs = ล่าสุดจากเซิร์ฟเวอร์ → ใช้ของล่าสุดเป็นหลัก แล้ววางเฉพาะสิ่งที่เราเปลี่ยนทับลงไป
import { cellsOf, toRuns } from './land.js';
import { trimTiles, setTx } from './tiles.js';
import { nameOf, roomsOf } from './layout.js';

const cp = o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o))), flat = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => (a[0] < b[0] ? -1 : 1))) : v));
/** เท่ากันไหม ไม่สนลำดับของช่อง */
export const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b) || (!!a && !!b && typeof a === 'object' && typeof b === 'object' && flat(a) === flat(b));
/** ส่วนของฐานที่เป็นร่างร่วมกัน */
export const partsOf = d => ({ floors: d.floors, basics: d.basics, specials: d.specials, walls: d.walls });
const pick = (b, m, t) => (same(b, m) ? t : m), ids = L => new Map((L || []).map(x => [x.id, x]));
const spot = r => [r.f, r.cells];
/** ห้องของคนอื่นที่เราย้าย วาด หรือเก็บ: [{ id, f, cells }] */
export function moved(doc, now, mid) { const was = ids(roomsOf(doc)); return roomsOf(now).filter(r => r.o !== mid && was.has(r.id) && (!same(spot(was.get(r.id)), spot(r)) || (was.get(r.id).tx || '') !== (r.tx || ''))).map(r => ({ id: r.id, f: r.f, cells: r.cells, ...(r.key ? {} : { tx: r.tx || '' }) })); }

/** รายการที่มี id: เพิ่ม ลบ แก้ ทีละชิ้น */
function list(B, M, T, one = pick, twin = n => n) {
  const b = ids(B), m = ids(M), t = ids(T), out = [];
  for (const x of T || []) { const o = b.get(x.id), n = m.get(x.id); if (n) out.push(o ? one(o, n, x) : twin(n, x)); else if (!o || !same(o, x)) out.push(x); } // เราลบ แต่มีคนแก้ชิ้นนั้นไปแล้ว = เก็บไว้
  for (const x of M || []) if (!t.has(x.id) && !(b.has(x.id) && same(b.get(x.id), x))) out.push(x);
  const seq = L => (L || []).map(x => x.id).join(); if (seq(B) === seq(T) && seq(B) !== seq(M)) { const at = new Map((M || []).map((x, i) => [x.id, i])); out.sort((p, q) => (at.get(p.id) ?? 1e9) - (at.get(q.id) ?? 1e9)); } // สลับชั้นภาพ
  return out;
}
const fields = (b, m, t) => { const o = {}; for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) { const v = pick(b[k], m[k], t[k]); if (v !== undefined) o[k] = v; } return o; };
const set = (B, M, T) => { const b = new Set(B), m = new Set(M), t = new Set(T); return [...T.filter(c => !b.has(c) || m.has(c)), ...M.filter(c => !b.has(c) && !t.has(c))]; };
const cell = c => c.split(',', 2).join(',');
const stairs = (B, M, T) => [...new Map(set(B, M, T).map(c => [cell(c), c])).values()];
/** พื้นที่: เทียบทีละช่อง คนละช่องไม่ทับกัน */
function land(B, M, T) {
  const map = L => { const o = new Map(); for (const a of L) for (const c of cellsOf(a)) o.set((a.o ? 1 : 0) + '|' + c, a.m); return o; };
  if (same(B, M)) return T; if (same(B, T)) return M; const b = map(B), m = map(M), t = map(T), by = new Map();
  for (const k of new Set([...m.keys(), ...t.keys()])) { const v = pick(b.get(k) || '', m.get(k) || '', t.get(k) || ''); if (!v) continue; const g = k[0] + v; if (!by.has(g)) by.set(g, []); by.get(g).push(k.slice(2)); }
  return [...by].map(([g, cs]) => { const o = +g[0], n = g.slice(1), at = x => x.m === n && (x.o ? 1 : 0) === o; return { ...(T.find(at) || M.find(at)), p: toRuns(cs) }; });
}
function floor(b, m, t) {
  const o = fields({ ...b, art: 0 }, { ...m, art: 0 }, { ...t, art: 0 }), of = (f, c) => (f.art || []).filter(a => (a.k === 'c') === c);
  for (const k of ['halls', 'doors']) o[k] = set(b[k] || [], m[k] || [], t[k] || []); o.stairs = stairs(b.stairs || [], m.stairs || [], t.stairs || []);
  o.ht = stairs(b.ht || [], m.ht || [], t.ht || []); trimTiles(o);
  { const up = set(b.up || [], m.up || [], t.up || []); if (up.length) o.up = up; else delete o.up; }
  o.art = same(b.art, m.art) ? t.art || [] : same(b.art, t.art) ? m.art || [] : [...land(of(b, true), of(m, true), of(t, true)), ...list(of(b, false), of(m, false), of(t, false))]; return o;
}
function floors(B, M, T) {
  const out = list(B, M, T, floor), has = new Set(out.map(f => f.id));
  // ชั้นที่เราเพิ่งเพิ่ม อยู่ถัดจากชั้นที่เราวางไว้
  M.forEach((f, i) => { if (T.some(x => x.id === f.id) || !has.has(f.id)) return; const n = out.splice(out.findIndex(x => x.id === f.id), 1)[0], up = M.slice(0, i).reverse().find(x => has.has(x.id)); out.splice(up ? out.findIndex(x => x.id === up.id) + 1 : 0, 0, n); });
  return out.sort((a, b) => (b.b || 0) - (a.b || 0));
}
/** → { doc, hit } hit = ชื่อห้องที่เราวางชนกับของเพื่อน จึงกลับไปที่เดิมหรือถูกเก็บ */
/** mid = '*' คือรวมในนามทุกคน (ใช้ตอนปรับร่างตามฐานจริง) */
export function merge(base, mine, theirs, mid) {
  const d = cp(theirs), B = cp(base), M = cp(mine), hit = []; if (!mid || (mid !== '*' && !d.members.some(x => x.id === mid))) return { doc: d, hit }; // ไม่ได้อยู่ในฐานแล้ว ไม่มีอะไรให้รวม
  for (const k of ['name', 'place', 'kind', 'tagline', 'story', 'images']) if (!same(B[k], M[k])) d[k] = M[k];
  d.defenders = list(B.defenders, M.defenders, d.defenders, fields);
  const my = L => L.find(x => x.id === mid), i = d.members.findIndex(x => x.id === mid); if (i >= 0 && my(B.members) && my(M.members)) d.members[i] = fields(my(B.members), my(M.members), d.members[i]);
  const gone = new Set(B.log.filter(l => l.o === mid && !M.log.some(x => x.id === l.id)).map(l => l.id)); d.log = d.log.filter(l => !gone.has(l.id));
  const was = ids(roomsOf(B)), now = ids(roomsOf(M)), at = new Map(roomsOf(d).map(r => [r.id, spot(r)])), mv = new Set();
  for (const k of ['specials', 'basics']) {
    const all = mid === '*', own = L => L.filter(r => all || r.o === mid), rest = d[k].filter(r => !all && r.o !== mid); // ลบห้องของตัวเองได้แม้เพื่อนเพิ่งย้ายห้องนั้น
    d[k] = [...rest, ...list(own(B[k]), own(M[k]), own(d[k]).filter(r => !was.has(r.id) || now.has(r.id)), fields, (n, x) => (all ? x : n))]; const seq = theirs[k].map(r => r.id), n = r => (i => (i < 0 ? 1e9 : i))(seq.indexOf(r.id)); d[k].sort((p, q) => n(p) - n(q));
  }
  for (const r of roomsOf(d)) { const b = was.get(r.id), m = now.get(r.id); if (b && m && !r.key && r.o !== mid && mid !== '*' && (b.tx || '') !== (m.tx || '')) setTx(r, m.tx); if (m && (!b || !same(spot(b), spot(m)))) { [r.f, r.cells] = cp(spot(m)); mv.add(r); } else if (at.has(r.id)) [r.f, r.cells] = at.get(r.id); }
  d.floors = floors(B.floors, M.floors, d.floors);
  // ชั้นที่ยังมีห้องหรือกำแพงของใครอยู่ ลบไม่ได้
  const wk = w => w.o + '|' + w.f + '|' + w.c, bw = new Set(B.walls.map(wk)), mw = new Set(M.walls.map(wk)), tw = new Set(d.walls.map(wk)), fresh = M.walls.filter(w => !bw.has(wk(w)) && !tw.has(wk(w))); d.walls = d.walls.filter(w => !bw.has(wk(w)) || mw.has(wk(w)));
  for (const f of theirs.floors) if (!d.floors.some(x => x.id === f.id) && (d.walls.some(w => w.f === f.id) || roomsOf(d).some(r => r.f === f.id && r.cells.length))) d.floors.push(cp(f)); d.floors.sort((a, b) => (b.b || 0) - (a.b || 0));
  // ห้องชนกัน: ของที่บันทึกแล้วอยู่ที่เดิม ของที่เราเพิ่งย้ายถอยกลับ
  const on = new Set(d.floors.map(f => f.id)), used = new Set(d.walls.map(w => w.f + '|' + w.c)), free = (f, cs) => on.has(f) && cs.every(c => !used.has(f + '|' + c)), put = r => r.cells.forEach(c => used.add(r.f + '|' + c)), off = r => { r.f = ''; r.cells = []; };
  for (const r of roomsOf(d)) if (!mv.has(r)) { if (r.cells.length && !free(r.f, r.cells)) { off(r); hit.push(nameOf(r)); } put(r); }
  for (const r of mv) { if (r.cells.length && !free(r.f, r.cells)) { hit.push(nameOf(r)); const p = at.get(r.id); if (p && p[1].length && free(...p)) [r.f, r.cells] = cp(p); else off(r); } put(r); }
  for (const w of fresh) if (free(w.f, [w.c])) { d.walls.push(w); used.add(w.f + '|' + w.c); }
  for (const f of d.floors) { f.halls = f.halls.filter(c => !used.has(f.id + '|' + c)); f.stairs = f.stairs.filter(c => !used.has(f.id + '|' + cell(c))); trimTiles(f); }
  return { doc: d, hit };
}
