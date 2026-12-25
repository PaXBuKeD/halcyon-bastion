// จัดผังให้ทั้งหลัง: เอาห้องที่เลือกไว้มาเรียงเป็นรูปบ้าน คฤหาสน์ ปราสาท เรือ ฯลฯ (ไม่ยุ่งกับหน้าจอ ทดสอบได้ใน node)
// ทุกแบบวางในพิกัดของตัวเองก่อน (จุดกลางอยู่ที่ 0,0) แล้วค่อยย้ายไปที่ว่างที่ใกล้ที่สุดบนผังจริง
import { ROOM } from './rooms.js';
import * as R from './rules.js';
import { layTile } from './tiles.js';
import * as L from './layout.js';
import { SHAPES, shapePts, isShared, groundOf, boxOf as artBox } from './art.js';
import { paintLand } from './land.js';
import { isOpen } from './open.js';

const key = (x, y) => `${x},${y}`, xy = c => c.split(',').map(Number);
/** รหัส: [ชื่อ, คำอธิบาย, ใช้กับฐานแบบไหน (l อยู่กับที่ m เคลื่อนที่), เลือกจำนวนชั้นได้] */
export const STYLES = {
  house: ['บ้าน', 'ห้องสองฝั่งโถงกลาง ประตูหน้าอยู่ทิศใต้', 'l', 1],
  manor: ['คฤหาสน์', 'ตึกกลางกับปีกสองข้าง โอบลานหน้าบ้าน', 'l', 1],
  castle: ['ปราสาท', 'อาคารสี่ด้านล้อมลาน มีหอที่มุม', 'l', 0],
  tower: ['หอคอย', 'หอกลมสูง ชั้นละไม่กี่ห้อง', 'l', 0],
  camp: ['ค่ายหรือหมู่บ้าน', 'แต่ละห้องเป็นอาคารแยก หันหน้าเข้าถนน มีรั้วรอบ', 'l', 0],
  cave: ['ฐานใต้ดิน', 'ห้องกระจายอยู่ในชั้นใต้ดิน เชื่อมกันด้วยอุโมงค์', 'l', 0],
  train: ['ขบวนรถไฟ', 'ห้องอยู่ในตู้รถไฟ เดินทะลุกันได้ทั้งขบวน', 'lm', 0],
  sail: ['เรือใบ', 'ดาดฟ้ากับชั้นใต้ดาดฟ้า มีเสากระโดงและปืนใหญ่', 'ml', 1],
  steam: ['เรือกลไฟ', 'ตัวเรือเหล็ก มีปล่องไฟและใบพัดสองข้าง', 'ml', 1],
  air: ['เรือเหาะ', 'ตัวเรือทรงเพรียว มีใบพัดข้างลำ', 'ml', 1],
};
const SHIP = ['sail', 'steam', 'air'];
export const stylesFor = kind => Object.keys(STYLES).filter(k => STYLES[k][2].includes(kind === 'mobile' ? 'm' : 'l')).sort((a, b) => STYLES[a][2].indexOf(kind === 'mobile' ? 'm' : 'l') - STYLES[b][2].indexOf(kind === 'mobile' ? 'm' : 'l'));

/* ---------- ห้อง ---------- */
const OUT = ['garden', 'courtyard', 'training-area'], WIDE = { cramped: 2, roomy: 4, vast: 9 };
// ห้องที่คนเข้าออกบ่อยอยู่ชั้นล่าง ห้องส่วนตัวและห้องเงียบอยู่ชั้นบน เลขใกล้กันจะได้อยู่ติดกัน
const RANK = {
  stable: 1, storehouse: 2, storage: 2.5, kitchen: 3, dining: 3.5, pub: 4, 'gaming-hall': 4.5, parlor: 5, guildhall: 6, theater: 6.5, smithy: 7, 'artificers-forge': 7.2, workshop: 7.5, 'construct-forge': 8, 'lightning-generator': 8.5, armory: 9, barrack: 9.5, menagerie: 10, infirmary: 11, laboratory: 12, greenhouse: 12.5, 'inquisitive-agency': 13, 'trophy-room': 14, museum: 14.5, 'cabinet-of-curiosities': 14.7,
  'teleportation-circle': 20, 'manifest-zone': 21, archive: 22, library: 22.5, scriptorium: 23, 'arcane-study': 23.5, 'war-room': 24, bedroom: 25, sanctuary: 26, sacristy: 26.5, reliquary: 27, 'ancient-altar': 27.5, sanctum: 28, 'spirit-vault': 28.5, 'seance-parlor': 29, 'meditation-chamber': 30, observatory: 32, rookery: 33, 'navigators-helm': 34,
};
const DECK = ['navigators-helm', 'observatory', 'rookery', 'greenhouse', 'war-room', 'parlor', 'dining', 'kitchen', 'pub']; // เรือ: อยู่ดาดฟ้าก่อน
const sizeOf = r => (r.key ? R.sizeOf(r) : r.size), kindOf = r => r.key || r.type;
const planned = r => !(r.key && ROOM[r.key].noplan);

/* ---------- ชิ้นส่วนที่ใช้ร่วมกัน ---------- */
const floorOf = () => ({ rooms: [], halls: new Set(), stairs: [], art: [], road: [], door: null });
const rect = (x, y, w, h) => { const o = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.push(key(x + i, y + j)); return o; };
/** วางห้องในช่องลึก 4 ช่อง: ห้อง Cramped ชิดผนังนอก ด้านหน้าเป็นโถง / side = ด้านที่ผนังนอกอยู่ */
function slot(F, r, x, y, side) {
  const z = sizeOf(r), flat = side === 'n' || side === 's', w = WIDE[z];
  if (z !== 'cramped') { F.rooms.push({ r, cells: flat ? rect(x, y, w, 4) : rect(x, y, 4, w) }); return w; }
  const [a, b] = side === 'n' ? [[x, y], [x, y + 2]] : side === 's' ? [[x, y + 2], [x, y]] : side === 'w' ? [[x, y], [x + 2, y]] : [[x + 2, y], [x, y]];
  F.rooms.push({ r, cells: rect(...a, 2, 2) }); rect(...b, 2, 2).forEach(c => F.halls.add(c)); return 2;
}
const wide = L2 => L2.reduce((n, r) => n + WIDE[sizeOf(r)], 0);
const byRank = rnd => (a, b) => (RANK[kindOf(a)] || 15) - (RANK[kindOf(b)] || 15) || rnd() - 0.5;
/** แบ่งห้องเป็นสองกองให้ยาวใกล้กัน */
function halve(L2, extra = 0) { const a = [], b = []; for (const r of [...L2].sort((p, q) => WIDE[sizeOf(q)] - WIDE[sizeOf(p)])) (wide(a) <= wide(b) + extra ? a : b).push(r); return [a, b]; }
/** อาคารแถว: ห้องสองฝั่งทางเดินกลางกว้าง 2 ช่อง / foyer = โถงหน้าประตูฝั่งล่าง */
function bar(L2, rnd, foyer = 2, one = false) {
  const F = floorOf(), [top, bot] = one ? [L2, []] : halve(L2, foyer), s = byRank(rnd); top.sort(s); bot.sort(s);
  let x0 = -Math.ceil(wide(top) / 2), x = x0, lo = Math.min(-2, x0), hi = Math.max(2, x0 + wide(top)); for (const r of top) x += slot(F, r, x, -4, 'n');
  if (foyer) {
    const [l, r2] = [[], []]; for (const r of bot) (wide(l) <= wide(r2) ? l : r2).push(r); let q = -1; for (const r of l.reverse()) { q -= WIDE[sizeOf(r)]; slot(F, r, q, 2, 's'); } lo = Math.min(lo, q); q = 1; for (const r of r2) q += slot(F, r, q, 2, 's'); hi = Math.max(hi, q);
    if (bot.length) { rect(-1, 2, 2, 4).forEach(c => F.halls.add(c)); F.door = [0, 6]; } else F.door = [0, 2];
  } else { x = -Math.ceil(wide(bot) / 2); lo = Math.min(lo, x); for (const r of bot) x += slot(F, r, x, 2, 's'); hi = Math.max(hi, x); }
  rect(lo, 0, hi - lo, 2).forEach(c => F.halls.add(c)); F.lo = lo; F.hi = hi; return F;
}
const cellsOf = F => new Set([...F.rooms.flatMap(q => q.cells), ...F.halls]);
const boxOf = cs => { let b = [1e9, 1e9, -1e9, -1e9]; for (const c of cs) { const [x, y] = xy(c); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + 1), Math.max(b[3], y + 1)]; } return b; };
/** เส้นรอบกลุ่มช่อง เป็นรายการวง (วงนอกและรูข้างใน) หน่วย 1/10 ช่อง */
export function loops(cells) {
  const next = new Map(), add = (a, b) => { const l = next.get(a); if (l) l.push(b); else next.set(a, [b]); }, out = [];
  for (const c of cells) { const [x, y] = xy(c); if (!cells.has(key(x, y - 1))) add(key(x, y), key(x + 1, y)); if (!cells.has(key(x + 1, y))) add(key(x + 1, y), key(x + 1, y + 1)); if (!cells.has(key(x, y + 1))) add(key(x + 1, y + 1), key(x, y + 1)); if (!cells.has(key(x - 1, y))) add(key(x, y + 1), key(x, y)); }
  for (const [s] of next) while (next.get(s)?.length) {
    const P = [s]; let at = s, dir = null;
    for (;;) { const [x, y] = xy(at), O = next.get(at), i = O.length > 1 && dir ? Math.max(0, O.indexOf(key(x - dir[1], y + dir[0]))) : 0, to = O.splice(i, 1)[0], [a, b] = xy(to); if (!O.length) next.delete(at); dir = [a - x, b - y]; if (to === s) break; P.push(to); at = to; }
    const Q = P.map(xy), n = Q.length, V = Q.filter((p, i) => { const a = Q[(i + n - 1) % n], b = Q[(i + 1) % n]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); }); if (V.length <= 140) out.push(V.flatMap(p => [p[0] * 10, p[1] * 10]));
  }
  return out;
}
const line = (m, p, f = '') => ({ k: 'l', m, p, z: 1, a: 1, ...(f ? { f } : {}) });
const stamp = (m, x, y, w, r = 0) => ({ k: 's', m, p: [Math.round(x * 10), Math.round(y * 10)], w, r, o: 1, a: 1 });
const door = (m, x, y, w, r = 180) => ({ k: 's', m, p: [Math.round(x * 10), Math.round(y * 10)], w, r, o: 1, a: 1 });
/** ผนังนอกตามรูปอาคารจริง */
const shell = (F, m, f) => { const Q = loops(cellsOf(F)); F.art.push(...Q.map(p => line(m, p, Q.length === 1 ? f : ''))); };
const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if (P[i + 1] > y !== P[j + 1] > y && x < ((P[j] - P[i]) * (y - P[i + 1])) / (P[j + 1] - P[i + 1]) + P[i]) c = !c; return c; };
/** ทรงสำเร็จที่เล็กที่สุดที่ครอบทุกช่อง (เว้นขอบ pad ช่อง) */
export function wrap(shape, cells, { pad = 0.4, long = 2.4, square = false, ratio = 0 } = {}) {
  const b = boxOf(cells), edge = [...cells].filter(c => { const [x, y] = xy(c); return !cells.has(key(x + 1, y)) || !cells.has(key(x - 1, y)) || !cells.has(key(x, y + 1)) || !cells.has(key(x, y - 1)); }).flatMap(c => { const [x, y] = xy(c); return [[x - pad, y - pad], [x + 1 + pad, y - pad], [x - pad, y + 1 + pad], [x + 1 + pad, y + 1 + pad]]; });
  const cw = b[2] - b[0], ch = b[3] - b[1], cy = (b[1] + b[3]) / 2; let best = null;
  for (let h = ch + 1; h <= ch * 1.8 + 6; h++) for (let w = square ? h : Math.max(cw + 1, Math.ceil(h * ratio)); w <= (square ? h : Math.max(cw * long + 8, h * ratio + 1)); w++) {
    if (best && w * h >= best.a) break; if (w < cw) continue; const n = Math.min(16, Math.ceil(w - cw));
    for (const i of Array.from({ length: n + 1 }, (_, k) => k).sort((p, q) => Math.abs(p - n * 0.42) - Math.abs(q - n * 0.42))) { const x = b[0] - ((w - cw) * i) / n, y = cy - h / 2, P = shapePts(shape, x * 10, y * 10, w * 10, h * 10); if (edge.every(([p, q]) => inside(p * 10, q * 10, P))) { best = { a: w * h, x, y, w, h, P }; break; } }
  }
  return best;
}

/* ---------- แต่ละแบบ ---------- */
/** แบ่งห้องลงชั้น: ชั้นแรกได้มากที่สุด ห้องเงียบอยู่ชั้นบน */
function storeys(L2, n, rnd) {
  const all = [...L2].sort(byRank(rnd)), W = wide(all), out = Array.from({ length: n }, () => []); let i = 0, sum = 0; const goal = n === 1 ? [W] : Array.from({ length: n }, (_, k) => (W / n) * (1 + (0.12 * (n - 1 - 2 * k)) / (n - 1)));
  all.forEach((r, k) => { const w = WIDE[sizeOf(r)]; if (i < n - 1 && sum && sum + w / 2 > goal[i] && all.length - k >= 1) { i++; sum = 0; } out[i].push(r); sum += w; });
  return out.filter(l => l.length);
}
const auto = (L2, n, per) => Math.max(1, Math.min(6, L2.length, n || Math.ceil(wide(L2) / per)));
/** บันไดจุดเดียวกันทุกชั้น */
const climb = Fs => { if (Fs.length > 1) for (const F of Fs) F.stairs = [key(-2, 0), key(-1, 0)]; };
function windows(F, m, { every = 1, w = 10 } = {}) {
  const all = cellsOf(F); let n = 0;
  for (const { r, cells } of F.rooms) {
    if (OUT.includes(kindOf(r))) continue; const set = new Set(cells), side = { n: [], s: [], w: [], e: [] };
    for (const c of cells) { const [x, y] = xy(c); if (!all.has(key(x, y - 1))) side.n.push([x, y]); if (!all.has(key(x, y + 1))) side.s.push([x, y + 1]); if (!all.has(key(x - 1, y))) side.w.push([x, y]); if (!all.has(key(x + 1, y))) side.e.push([x + 1, y]); }
    void set; for (const [d, P] of Object.entries(side)) { if (!P.length || n++ % every) continue; const i = d === 'n' || d === 's' ? 0 : 1; P.sort((a, b) => a[i] - b[i]); const step = P.length >= 8 ? [0.25, 0.75] : [0.5]; for (const t of step) { const q = P[Math.min(P.length - 1, Math.floor(P.length * t))], long = P.length >= 4 && w === 20, at = i ? [q[0], q[1] + (long ? 0 : 0.5)] : [q[0] + (long ? 0 : 0.5), q[1]]; F.art.push({ ...door(['sanctuary', 'sacristy', 'reliquary', 'ancient-altar', 'sanctum'].includes(kindOf(r)) && m !== 'port' ? 'stained' : m, ...at, long ? 20 : 10, { n: 0, e: 90, s: 180, w: 270 }[d]), e: 1 }); } }
  }
}
/** ห้องกลางแจ้งวางรอบอาคาร ไม่บังประตูหน้า */
function outside(F, L2, gap = 1, room = null) {
  const used = cellsOf(F), keepOut = new Set(F.door ? rect(Math.floor(F.door[0]) - 2, F.door[1], 4, 9) : []);
  for (const r of L2) {
    const z = sizeOf(r), S = z === 'vast' ? [[6, 6], [9, 4], [4, 9]] : z === 'roomy' ? [[4, 4]] : [[2, 2]], b = boxOf(used); let best = null;
    for (const [w, h] of S) for (let y = b[1] - h - gap; y <= b[3] + gap; y++) for (let x = b[0] - w - gap; x <= b[2] + gap; x++) {
      const cs = rect(x, y, w, h); if (cs.some(c => used.has(c) || keepOut.has(c)) || (room && !cs.every(c => room.has(c)))) continue; let near = false; for (const c of rect(x - gap, y - gap, w + 2 * gap, h + 2 * gap)) if (used.has(c)) { near = true; break; } if (near && gap) continue;
      const nx = Math.max(b[0], Math.min(b[2], x + w / 2)), ny = Math.max(b[1], Math.min(b[3], y + h / 2)), d = Math.hypot(x + w / 2 - nx, y + h / 2 - ny) * 3 + Math.abs(x + w / 2) * 0.3 + (y + h / 2 < b[1] ? 4 : 0); if (!best || d < best.d) best = { d, cs };
    }
    if (!best) { if (room) return outside(F, L2.slice(L2.indexOf(r)), gap); continue; } F.rooms.push({ r, cells: best.cs, out: 1 }); best.cs.forEach(c => used.add(c));
  }
}
const MAKE = {
  house(inn, out, { rnd, floors }) {
    const Fs = storeys(inn, auto(inn, floors, 24), rnd).map((l, i) => bar(l, rnd, i ? 0 : 2)); climb(Fs); Fs.forEach((F, i) => { shell(F, 'wall', 'wood'); windows(F, 'window'); if (!i) F.art.push(door('ddoor', ...F.door, 20)); });
    Fs[0].art.push(stamp('chimney', Fs[0].hi - 0.8, 0.8, 9)); outside(Fs[0], out); return Fs;
  },
  manor(inn, out, { rnd, floors }) {
    const S2 = storeys(inn, auto(inn, floors, 40), rnd), Fs = S2.map((l, i) => {
      const F = floorOf(), s = byRank(rnd), L2 = [...l].sort((a, b) => WIDE[sizeOf(b)] - WIDE[sizeOf(a)]), top = [], A = [], B = []; const goal = Math.max(16, wide(l) * 0.42);
      for (const r of L2) if (wide(top) + WIDE[sizeOf(r)] <= goal) top.push(r); else (wide(A) <= wide(B) ? A : B).push(r); top.sort(s); A.sort(s); B.sort(s);
      const X = Math.max(A.length + B.length ? 9 : 4, Math.ceil(wide(top) / 2)); let x = -Math.ceil(wide(top) / 2); for (const r of top) x += slot(F, r, x, -4, 'n'); rect(-X, 0, 2 * X, 2).forEach(c => F.halls.add(c));
      for (const [q, side] of [[A, 'w'], [B, 'e']]) { let y = 2; for (const r of q) y += slot(F, r, side === 'w' ? -X : X - 4, y, side); if (q.length) rect(side === 'w' ? -X + 4 : X - 6, 2, 2, y - 2).forEach(c => F.halls.add(c)); }
      F.hi = X; F.door = [0, 2]; void i; return F;
    });
    climb(Fs); Fs.forEach((F, i) => { shell(F, 'wall', 'wood'); windows(F, 'window', { w: 20 }); if (!i) F.art.push(door('gate', ...F.door, 20)); });
    const F = Fs[0], b = boxOf(cellsOf(F)); if (b[3] > 5) F.art.push(stamp('statue', 0, 5.5, 14)); outside(F, out); return Fs;
  },
  castle(inn, out, { rnd }) {
    const len = r => WIDE[sizeOf(r)], L2 = [...inn].sort((a, b) => len(b) - len(a) || rnd() - 0.5), yard = out.length ? Math.max(...out.map(r => (sizeOf(r) === 'vast' ? 6 : 4))) + 2 : 4; let best = null;
    for (let X = 7; X <= 26; X++) for (let H = 7; H <= 34; H++) {
      if (2 * X - 10 < yard || H - 3 < yard) continue; const cost = (2 * X + H + 8) + Math.abs(2 * X - (H + 8)) * 0.6; if (best && cost >= best.cost) continue;
      const bins = [[2 * X, []], [X - 1, []], [X - 1, []], [H, []], [H, []]]; if (L2.every(r => { const q = bins.filter(z => z[0] - wide(z[1]) >= len(r)).sort((a, c) => a[0] - wide(a[1]) - (c[0] - wide(c[1])))[0]; q?.[1].push(r); return q; })) best = { cost, X, H, bins };
    }
    if (!best) return null; const { X, H, bins } = best, F = floorOf(), s = byRank(rnd), run = (l, from, size, at, fill) => { const w = wide(l); let p = from + Math.floor((size - w) / 2); const a = p; if (!l.length) return; l.sort(s).forEach(r => { p += at(r, p); }); for (let i = from; i < from + size; i++) if (i < a || i >= p) fill(i); };
    const hall = cs => cs.forEach(c => F.halls.add(c));
    run(bins[0][1], -X, 2 * X, (r, p) => slot(F, r, p, -4, 'n'), i => hall(rect(i, -4, 1, 4))); run(bins[1][1], -X, X - 1, (r, p) => slot(F, r, p, H, 's'), i => hall(rect(i, H, 1, 4))); run(bins[2][1], 1, X - 1, (r, p) => slot(F, r, p, H, 's'), i => hall(rect(i, H, 1, 4)));
    run(bins[3][1], 0, H, (r, p) => slot(F, r, -X, p, 'w'), i => hall(rect(-X, i, 4, 1))); run(bins[4][1], 0, H, (r, p) => slot(F, r, X - 4, p, 'e'), i => hall(rect(X - 4, i, 4, 1)));
    hall(rect(-X + 4, 0, 2 * X - 8, 1)); hall(rect(-X + 4, H - 1, 2 * X - 8, 1)); hall(rect(-X + 4, 0, 1, H)); hall(rect(X - 5, 0, 1, H)); hall(rect(-1, H, 2, 4));
    const all = [...cellsOf(F)].map(xy), b0 = boxOf(cellsOf(F)), ends = y => { const q = all.filter(p => p[1] === y).map(p => p[0]); return [Math.min(...q), Math.max(...q) + 1]; }; // หอที่มุม วาดเฉพาะส่วนที่ยื่นออกนอกตึก
    for (const [y, t] of [[b0[1], -1], [b0[3], 1]]) ends(t < 0 ? y : y - 1).forEach((x, i) => { const s = i ? 1 : -1; F.art.push({ k: 'l', m: 'wall', f: 'stone', a: 1, p: [[-1, 0], [-1, 2], [0, 3], [2, 3], [3, 2], [3, 0], [2, -1], [0, -1]].flatMap(([p, q]) => [(x + s * p) * 10, (y + t * q) * 10]) }); });
    const Q = loops(cellsOf(F)); F.art.push(...Q.map(p => line('wall', p))); windows(F, 'slit'); F.door = [0, H + 4]; F.art.push(door('gate', 0, H + 4, 20), door('grate', 0, H, 20), door('arch', 0, 1, 20, 180), door('arch', 0, H - 1, 20, 0));
    const inner = new Set(rect(-X + 5, 1, 2 * X - 10, H - 2)), big = out.length > 0; outside(F, out, 1, inner); if (!big) F.art.push(stamp('well', 0, H / 2, 14)); return [F];
  },
  tower(inn, out, { rnd }) {
    const Fs = [], wait = [...inn].sort(byRank(rnd)), len = r => WIDE[sizeOf(r)];
    while (wait.length) {
      const bins = [[10, []], [4, []], [4, []]]; for (const r of [...wait]) { const q = bins.find(z => z[0] - wide(z[1]) >= len(r)); if (q) { q[1].push(r); wait.splice(wait.indexOf(r), 1); } }
      const F = floorOf(); let x = -Math.ceil(wide(bins[0][1]) / 2); for (const r of bins[0][1]) x += slot(F, r, x, -4, 'n'); x = -1; for (const r of bins[1][1]) { x -= len(r); slot(F, r, x, 2, 's'); } x = 1; for (const r of bins[2][1]) x += slot(F, r, x, 2, 's');
      rect(-5, 0, 10, 2).forEach(c => F.halls.add(c)); if (!Fs.length || bins[1][1].length || bins[2][1].length) rect(-1, 2, 2, 4).forEach(c => F.halls.add(c)); Fs.push(F);
    }
    climb(Fs); const w = Fs.map(F => wrap('ellipse', cellsOf(F), { square: true })).sort((a, b) => b.a - a.a)[0], c = w.x + w.w / 2, d = w.y + w.h / 2; Fs[0].door = [0, Math.ceil(d + w.h / 2)];
    Fs.forEach((F, i) => { F.art.push(line('wall', shapePts('ellipse', (c - w.w / 2) * 10, (d - w.h / 2) * 10, w.w * 10, w.h * 10), 'stone')); if (!i) { rect(-1, 6, 2, Math.max(0, Math.floor(d + w.h / 2) - 6)).forEach(k => F.halls.add(k)); F.art.push(door('gate', 0, d + w.h / 2, 20)); } F.hull = w; });
    outside(Fs[0], out, 3); return Fs;
  },
  camp(inn, out, { rnd }) {
    const F = floorOf(), all = [...inn, ...out].sort(() => rnd() - 0.5), half = halve(all), ex = [];
    half.forEach((l, i) => { let x = -Math.ceil((wide(l) + 2 * (l.length - 1)) / 2); for (const r of l) { const z = sizeOf(r), w = WIDE[z], h = z === 'cramped' ? 2 : 4, jig = Math.floor(rnd() * 2); F.rooms.push({ r, cells: rect(x, i ? 3 + jig : -2 - jig - h, w, h), out: 1, face: i ? 'n' : 's' }); x += w + 2; } ex.push(x); });
    const b = boxOf(F.rooms.flatMap(q => q.cells)), B = [b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2]; F.road = rect(B[0] - 3, -1, B[2] - B[0] + 6, 3); F.door = [B[2] + 3, 0];
    const p = [B[0], 2.5, B[0], B[3], B[2], B[3], B[2], 2.5].map(v => v * 10), q = [B[0], -1.5, B[0], B[1], B[2], B[1], B[2], -1.5].map(v => v * 10); F.art.push({ k: 'l', m: 'fence', p, a: 1 }, { k: 'l', m: 'fence', p: q, a: 1 }, stamp('lamp', B[0] + 0.7, -1.7, 8), stamp('lamp', B[2] - 0.7, -1.7, 8), stamp('fire', Math.round((B[0] + B[2]) / 2) + 0.5, 0.5, 10)); return [F];
  },
  cave(inn, out, { rnd }) {
    const F = floorOf(), used = new Set(), mid = []; F.stairs = [key(0, 0), key(0, 1)]; rect(-1, -1, 3, 4).forEach(c => { F.halls.add(c); used.add(c); }); mid.push([0, 0]);
    for (const r of [...inn, ...out].sort(byRank(rnd))) {
      const z = sizeOf(r), [w, h] = z === 'vast' ? (rnd() < 0.5 ? [6, 6] : [9, 4]) : z === 'roomy' ? [[4, 4], [5, 3], [4, 4]][Math.floor(rnd() * 3)] : [2, 2]; let best = null;
      for (let t = 0; t < 700; t++) { const a = rnd() * 6.283, d = 4 + rnd() * (4 + mid.length * 1.9), x = Math.round(Math.cos(a) * d * 1.35 - w / 2), y = Math.round(Math.sin(a) * d - h / 2); if (rect(x - 2, y - 2, w + 4, h + 4).some(c => used.has(c))) continue; if (!best || d < best.d) best = { d, x, y }; }
      if (!best) return null; const cs = rect(best.x, best.y, w, h); F.rooms.push({ r, cells: cs }); cs.forEach(c => used.add(c)); mid.push([best.x + Math.floor(w / 2), best.y + Math.floor(h / 2)]);
    }
    const solid = new Set(F.rooms.flatMap(q => q.cells)), cut = (a, b, d = false) => { let [x, y] = a; const go = () => { const c = key(x, y); if (!solid.has(c)) F.halls.add(c); }; go(); const stepX = () => { while (x !== b[0]) { x += Math.sign(b[0] - x); go(); } }, stepY = () => { while (y !== b[1]) { y += Math.sign(b[1] - y); go(); } }; if (d) { stepX(); stepY(); } else { stepY(); stepX(); } };
    const done = [0]; while (done.length < mid.length) { let q = null; for (const i of done) for (let j = 0; j < mid.length; j++) if (!done.includes(j)) { const d = Math.hypot(mid[i][0] - mid[j][0], mid[i][1] - mid[j][1]); if (!q || d < q.d) q = { d, i, j }; } cut(mid[q.i], mid[q.j], rnd() < 0.5); done.push(q.j); }
    F.stairs.forEach(c => F.halls.delete(c)); const H = [...F.halls]; for (let i = 0; i < H.length; i += 9) { const [x, y] = xy(H[i]); F.art.push(stamp('torch', x + 0.5, y + 0.25, 6)); }
    const G = floorOf(); G.stairs = [...F.stairs]; G.halls = new Set(rect(-1, -1, 3, 4).filter(c => !G.stairs.includes(c))); G.art.push(...loops(new Set(rect(-1, -1, 3, 4))).map(p => line('wall', p, 'stone')), door('ddoor', 0.5, 3, 20), stamp('rock', -1.8, -1.2, 14), stamp('rock', 2.9, 0.2, 12), stamp('rock', 2.4, -1.7, 16)); G.door = [0, 3]; F.under = 1; return [G, F];
  },
  train(inn, out, { rnd }) {
    const F = floorOf(), cars = [], len = r => WIDE[sizeOf(r)]; for (const r of [...inn, ...out].sort(byRank(rnd))) { const q = cars.find(c => wide(c) + len(r) <= 13); if (q) q.push(r); else cars.push([r]); }
    let x = 0; const ends = []; for (const c of cars) { const a = x; for (const r of c) x += slot(F, r, x, -4, 'n'); rect(a, 0, x - a, 1).forEach(k => F.halls.add(k)); F.art.push(line('metal', [a * 10, -40, x * 10, -40, x * 10, 10, a * 10, 10], 'metal')); ends.push([a, x]); x += 1; }
    ends.slice(1).forEach(([a]) => { F.halls.add(key(a - 1, 0)); F.art.push(door('slide', a - 1, 0.5, 10, 90), door('slide', a, 0.5, 10, 270)); }); // ทางเดินข้ามตู้
    F.art.push(line('metal', [x * 10, -35, x * 10 + 25, -35, x * 10 + 25, -28, x * 10 + 72, -28, x * 10 + 90, -15, x * 10 + 72, -2, x * 10 + 25, -2, x * 10 + 25, 5, x * 10, 5], 'metal'), stamp('chimney', x + 6.2, -1.5, 13), stamp('gear', x + 4, -1.5, 12), stamp('hearth', x + 1.3, -2.2, 12, 0));
    F.rail = [-60, -15, (x + 16) * 10, -15]; windows(F, 'window'); F.art.push(door('slide', ends[0][0] + 1.5, 1, 20)); F.door = [ends[0][0] + 1.5, 1]; return [F];
  },
};
for (const k of SHIP) MAKE[k] = (inn, out, { rnd, floors, mobile }) => {
  const all = [...inn, ...out], n = auto(all, floors, 44), up = r => (OUT.includes(kindOf(r)) || DECK.includes(kindOf(r)) ? 0 : 1), S2 = Array.from({ length: n }, () => []);
  for (const r of all.sort((a, b) => up(a) - up(b) || byRank(rnd)(a, b))) { const cap = wide(all) / n; const i = S2.findIndex((l, q) => q === n - 1 || wide(l) + WIDE[sizeOf(r)] / 2 <= cap); S2[i].push(r); }
  const Fs = S2.filter(l => l.length).map(l => bar(l, rnd, 0, wide(l) <= 24)); climb(Fs); if (mobile) Fs.slice(1).forEach(F => { F.under = 1; });
  const shape = { sail: 'hull', steam: 'steam', air: 'airship' }[k], hulls = Fs.map(F => wrap(shape, cellsOf(F), { ratio: 2.3 })), w = hulls.reduce((a, b) => (b.a > a.a ? b : a)); let x0 = Math.min(...hulls.map(q => q.x)), x1 = Math.max(...hulls.map(q => q.x + q.w)); const h = Math.max(...hulls.map(q => q.h)), cy = w.y + w.h / 2;
  let P = shapePts(shape, x0 * 10, (cy - h / 2) * 10, (x1 - x0) * 10, h * 10); for (let t = 0; t < 40 && !Fs.every(F => [...cellsOf(F)].every(c => { const [x, y] = xy(c); return [[0, 0], [1, 0], [0, 1], [1, 1]].every(([i, j]) => inside((x + i) * 10, (y + j) * 10, P)); })); t++) { x0 -= 0.5; x1 += 1; P = shapePts(shape, x0 * 10, (cy - h / 2) * 10, (x1 - x0) * 10, h * 10); }
  Fs.forEach((F, i) => { F.art.push(line(k === 'sail' ? 'wood' : k === 'steam' ? 'metal' : 'brass', P, k === 'steam' ? 'metal' : 'wood')); F.hull = { x: x0, y: cy - h / 2, w: x1 - x0, h }; void i; });
  const F = Fs[0], W2 = x1 - x0, free = (x, y, q) => { const s = cellsOf(F); return !rect(Math.floor(x - q), Math.floor(y - q), Math.ceil(2 * q), Math.ceil(2 * q)).some(c => F.rooms.some(z => z.cells.includes(c))) && s; }, put = (m, x, y, sz, r = 0, q = 0.6) => free(x, y, q) && F.art.push(stamp(m, x, y, sz, r)), bow = x1 - W2 * 0.07;
  if (k !== 'steam' || W2 > 30) put('anchor', bow - 0.6, cy, 12, 90); if (k === 'sail') for (let x = F.lo + 1.5; x < F.hi; x += 7) if (!F.stairs.some(c => Math.abs(xy(c)[0] + 0.5 - x) < 1.6)) F.art.push(stamp('mast', x, 1, 20));
  if (k === 'sail') for (const s of [-1, 1]) put('cannon', F.hi + 1.4, cy + s * 2.6, 13, s < 0 ? 270 : 90);
  if (k === 'steam') { for (const s of [-1, 1]) F.art.push(stamp('gear', x0 + W2 * 0.25, cy + s * (h / 2 - 0.2), 26)); for (const d of [1.2, 3]) put('chimney', F.hi + d, cy, 13); }
  if (k === 'air') for (const Q of Fs) for (const s of [-1, 1]) for (const t of [0.46, 0.74]) Q.art.push(stamp('prop', x0 + W2 * t, cy + s * (h / 2 - (t > 0.6 ? 0.6 : 0)), 22)); Fs.forEach(Q => windows(Q, 'port', { every: 2 })); return Fs;
};

/* ---------- ลงผังจริง ---------- */
export function seeded(n) { let s = (Math.abs(Math.floor(n)) % 2147483646) + 1; const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f(); f(); return f; }
const newFloor = (doc, b) => { const n = doc.floors.filter(x => !!x.b === b).length + 1, f = { id: R.nid(), name: b ? (doc.kind === 'mobile' ? `ใต้ดาดฟ้า ${n}` : `ใต้ดิน ${n}`) : `ชั้น ${n}`, halls: [], stairs: [], doors: [], art: [], ...(b ? { b: 1 } : {}) }; if (b) doc.floors.unshift(f); else doc.floors.push(f); return f; };
/** จัดห้องของ mid (ว่าง = ของทุกคนในฐาน) ใหม่ทั้งหมด คืนข้อความเมื่อทำไม่ได้ ('' = สำเร็จ) / clear = เอาโครงและของตกแต่งเดิมออก (พื้นที่ธรรมชาติยังอยู่) */
export function arrange(doc, mid, { style, floors = 0, seed = 1, clear = true, furnish = true, tile = '' } = {}) {
  const mine = L.roomsOf(doc).filter(r => (!mid || r.o === mid) && planned(r)); if (!mine.length) return 'ยังไม่มีห้องให้จัด เลือกห้องในแท็บห้องก่อน';
  const rnd = seeded(seed), out = mine.filter(r => OUT.includes(kindOf(r))), inn = mine.filter(r => !out.includes(r)), use = inn.length ? [inn, out] : [out, []];
  const Fs = MAKE[style](use[0], use[1], { rnd, floors, mobile: doc.kind === 'mobile' }); if (!Fs || Fs.some(F => !F)) return 'จัดแบบนี้ไม่ลงตัว ลองกดอีกครั้งหรือเลือกแบบอื่น';
  // ชั้นที่ใช้: แบบที่มีชั้นใต้ดินใช้ชั้น b ที่ใกล้พื้นที่สุดก่อน
  const nUp = Fs.filter(F => !F.under).length, nB = Fs.length - nUp, haveB = doc.floors.filter(f => f.b).length; if (Math.max(nUp, doc.floors.length - haveB) + Math.max(nB, haveB) > 12) return 'ต้องใช้มากกว่า 12 ชั้น ลองแบบอื่น';
  const old = mine.filter(r => r.cells.length).flatMap(r => r.cells), others = L.roomsOf(doc).filter(r => mid && r.o !== mid && r.cells.length), had = old.length ? old : others.length ? others.flatMap(r => r.cells) : doc.walls.map(w => w.c), at = had.length ? boxOf(had) : [0, 0, 0, 0];
  for (const r of mine) { r.cells = []; r.f = ''; }
  while (doc.floors.filter(f => !f.b).length < nUp) newFloor(doc, false); while (doc.floors.filter(f => f.b).length < nB) newFloor(doc, true);
  const ups = doc.floors.filter(f => !f.b), dn = doc.floors.filter(f => f.b).reverse(); let u = 0, d = 0; const to = Fs.map(F => (F.under ? dn[d++] : ups[u++]));
  // ชั้นเรียงจากล่างขึ้นบนในอาคาร บันไดเชื่อมชั้นที่ติดกัน / หาที่ว่างใกล้ที่เดิม
  const foot = Fs.map(F => new Set([...cellsOf(F), ...F.stairs])), whole = boxOf(foot.flatMap(s => [...s])), busy = to.map(f => { const s = new Set(R.occupied(doc, f.id).keys()); return s; }), X = Math.round((at[0] + at[2] - whole[0] - whole[2]) / 2), Y = Math.round((at[1] + at[3] - whole[1] - whole[3]) / 2), pad = others.length ? 1 : 0;
  let go = null; const ok = (dx, dy) => foot.every((s, i) => { if (!busy[i].size) return whole.every((v, k) => Math.abs(v + (k % 2 ? dy : dx)) < R.REACH); for (const c of s) { const [x, y] = xy(c); for (let a = -pad; a <= pad; a++) for (let b = -pad; b <= pad; b++) if (busy[i].has(key(x + dx + a, y + dy + b))) return false; if (Math.abs(x + dx) >= R.REACH || Math.abs(y + dy) >= R.REACH) return false; } return true; });
  for (let r = 0; r < 90 && !go; r++) for (let j = -r; j <= r && !go; j++) for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : 2 * r || 1) if (ok(X + i, Y + j)) { go = [X + i, Y + j]; break; }
  if (!go) return 'ไม่มีที่ว่างพอบนผัง';
  const [dx, dy] = go, mv = c => { const [x, y] = xy(c); return key(x + dx, y + dy); }, shift = a => ({ ...a, id: R.nid(), p: a.p.map((v, i) => v + (i % 2 ? dy : dx) * 10) });
  const alone = !others.length, ownFloor = f => clear && alone && (to.includes(f) || !doc.walls.some(w => w.f === f.id));
  for (const f of doc.floors) {
    if (clear) f.art = (f.art || []).filter(a => (isShared(a) ? !(a.k === 'g' && a.a) : alone ? false : !(a.a && a.k !== 's') && !(a.a && !isOpen(a) && !others.some(r => r.f === f.id && r.cells.includes(key(Math.floor(a.p[0] / 10), Math.floor(a.p[1] / 10)))))));
    if (ownFloor(f)) { f.halls = []; f.stairs = []; f.doors = []; }
  }
  Fs.forEach((F, i) => {
    const f = to[i], cs = new Set([...foot[i]].map(mv)); f.halls = f.halls.filter(c => !cs.has(c)); f.stairs = f.stairs.filter(c => !cs.has(c.split(',', 2).join(',')));
    const walk = [...F.halls].filter(c => !F.stairs.includes(c)).map(mv); for (const q of F.rooms) { q.r.f = f.id; q.r.cells = q.cells.map(mv); } f.halls.push(...walk); layTile(f, walk, tile); f.stairs.push(...F.stairs.map(c => `${mv(c)},${F.stairs[0].split(',')[0] === F.stairs[1].split(',')[0] ? 'n' : 'e'}`));
    if (F.road.length) f.art = paintLand(f.art, F.road.map(mv), 'road', 1, R.nid); if (F.rail) f.art.push({ ...shift({ k: 'g', m: 'rail', p: F.rail, w: 10, s: 1, a: 1 }), o: 1 }); f.art.push(...F.art.map(shift));
  });
  tidyFloors(doc, to);
  for (const F of Fs) for (const q of F.rooms) if (!OUT.includes(kindOf(q.r)) || kindOf(q.r) === 'training-area') entry(doc, q, F);
  if (furnish) Fs.forEach((F, i) => F.rooms.forEach(q => L.furnish(doc, to[i], q.r)));
  { // ต้นไม้ที่สุ่มไว้ก่อนแล้วไม่ให้ทับอาคารใหม่
    const on = new Set(Fs.flatMap(F => [...cellsOf(F)].map(mv))), g0 = groundOf(doc); g0.art = (g0.art || []).filter(a => !(a.k === 's' && isShared(a) && artCells(a).some(c => on.has(c))));
  }
  const g = groundOf(doc); if (!doc.floors.some(f => (f.art || []).some(a => a.k === 'c' && !a.o))) {
    let b = null; for (const f of doc.floors) for (const q of [...L.roomsOf(doc).filter(r => r.f === f.id && r.cells.length).map(r => boxOf(r.cells)), ...(f.halls.length ? [boxOf(f.halls)] : []), ...(f.art || []).map(a => artBox(a).map(v => v / 10)), ...doc.walls.filter(w => w.f === f.id).map(w => boxOf([w.c]))]) b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q;
    g.fr = [Math.floor(b[0]) - 1, Math.floor(b[1]) - 1, Math.ceil(b[2]) + 1, Math.ceil(b[3]) + 1].map(v => Math.max(-R.REACH, Math.min(R.REACH, v)));
  }
  return '';
}
const artCells = a => { const b = artBox(a).map(v => v / 10); return rect(Math.floor(b[0] + 0.2), Math.floor(b[1] + 0.2), Math.max(1, Math.ceil(b[2] - 0.2) - Math.floor(b[0] + 0.2)), Math.max(1, Math.ceil(b[3] - 0.2) - Math.floor(b[1] + 0.2))); };
/** ชั้นว่างที่เหลือจากการจัดครั้งก่อนเอาออก (เฉพาะชั้นที่ไม่มีอะไรเลย) */
function tidyFloors(doc, used) { doc.floors = doc.floors.filter(f => used.includes(f) || f.halls.length || f.stairs.length || (f.art || []).length || L.roomsOf(doc).some(r => r.f === f.id) || doc.walls.some(w => w.f === f.id)); }
/** ประตูห้อง: ติดทางเดินก่อน ห้องที่เป็นอาคารแยกหันหน้าเข้าถนน */
function entry(doc, q, F) {
  const f = doc.floors.find(x => x.id === q.r.f), P = q.r.cells.map(xy), b = boxOf(q.r.cells); void F;
  if (q.face) { const y = q.face === 'n' ? b[1] : b[3], x = Math.floor((b[0] + b[2]) / 2); f.art.push({ id: R.nid(), ...door('door', x + 0.5, y, 10, q.face === 'n' ? 180 : 0), e: 1 }); return; }
  const had = f.art.filter(a => a.e && isOpen(a)); const walk = new Set([...f.halls, ...f.stairs.map(c => c.split(',', 2).join(','))]), S = { n: [], s: [], w: [], e: [] };
  for (const [x, y] of P) { if (y === b[1] && walk.has(key(x, y - 1))) S.n.push(x); if (y === b[3] - 1 && walk.has(key(x, y + 1))) S.s.push(x); if (x === b[0] && walk.has(key(x - 1, y))) S.w.push(y); if (x === b[2] - 1 && walk.has(key(x + 1, y))) S.e.push(y); }
  const [d, l] = Object.entries(S).sort((p, r) => r[1].length - p[1].length)[0]; if (!l.length) { L.addDoor(doc, q.r); f.art.at(-1).a = 1; } else {
    const t = l.sort((p, r) => p - r)[Math.floor(l.length / 2)] + 0.5, flat = d === 'n' || d === 's', big = l.length > 6; f.art.push({ id: R.nid(), ...door(big ? 'ddoor' : 'door', flat ? t + (big ? 0.5 : 0) : d === 'w' ? b[0] : b[2], flat ? (d === 'n' ? b[1] : b[3]) : t + (big ? 0.5 : 0), big ? 20 : 10, { n: 180, s: 0, w: 90, e: 270 }[d]), e: 1 }); // บานเปิดเข้าในห้อง
  }
  const n = f.art.at(-1), hit = had.find(a => a.p.join() === n.p.join()); if (hit) f.art = f.art.filter(a => a !== hit);
}
