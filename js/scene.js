// สุ่มภูมิประเทศรอบฐานตามลักษณะที่ดิน (ไม่ยุ่งกับหน้าจอ ทดสอบได้ใน node) ไม่มีผลทางกฎ
import * as R from './rules.js';
import { PLACE } from './places.js';
import { GROUND, isShared, isEarth, baseOf, groundOf, OPEN, SHAPES, boxOf, trace } from './art.js';
import { cellsOf, landMap, toRuns } from './land.js';
import { frameOf } from './plan.js';
import { seeded } from './arrange.js';

const key = (x, y) => `${x},${y}`, xy = c => c.split(',').map(Number);
/** ลักษณะที่ดิน: [ชื่อ, คำอธิบาย] */
export const LANDS = {
  plains: ['ทุ่งโล่ง', 'หญ้า พุ่มไม้ ทางดิน'], forest: ['ป่า', 'ต้นไม้ล้อมรอบ เว้นลานรอบบ้าน'], river: ['ริมแม่น้ำ', 'แม่น้ำไหลผ่านข้างบ้าน'], lake: ['ริมทะเลสาบ', 'น้ำผืนใหญ่กับหาดทราย'], marsh: ['บึง', 'แอ่งน้ำสลับพื้นแฉะ'],
  coast: ['ริมทะเลหรือท่าเรือ', 'หาดทรายแล้วเป็นน้ำลึก'], cliff: ['ภูเขาหิน', 'ลานหินกับต้นสน'], snow: ['หิมะ', 'หิมะ ต้นสน และหิน'], desert: ['ทราย', 'ทรายกับหินประปราย'], city: ['ในเมือง', 'ถนนรอบที่ดินกับลานหิน'], sea: ['กลางทะเล', 'น้ำทุกด้าน'], sky: ['บนฟ้า', 'หมู่เมฆ'],
  cavern: ['โพรงถ้ำ', 'โพรงรอบห้อง มีหินงอก'], pools: ['ถ้ำน้ำ', 'แอ่งน้ำใต้ดินกับตะไคร่เรืองแสง'], magma: ['ถ้ำลาวา', 'ลาวาไหลผ่านโพรง'], lode: ['เหมือง', 'โพรงที่มีสายแร่และคานค้ำ'],
};
const DEEP = ['cavern', 'pools', 'magma', 'lode'];
export const FEATS = { river: 'มีลำธาร', road: 'มีทาง', rail: 'มีรางรถไฟ' };
/** แบบที่ใช้กับชั้นนี้ได้ */
export const landsFor = (doc, f) => Object.keys(LANDS).filter(k => DEEP.includes(k) === isEarth(doc, f));
/* ทรงเรือจากเส้นโครง (ทั้งที่เว็บจัดและที่วาดเอง) เทียบหลังย่อให้เท่ากัน รวมแบบกลับด้านและหัวเรือชี้ขึ้นลง */
const VESSEL = { hull: 'sea', steam: 'sea', airship: 'air' }, FORM = Object.entries(VESSEL).map(([k, v]) => [v, SHAPES[k][1]]);
/** ฐานเป็นยานแบบไหน: 'sea' เรือ, 'air' เรือเหาะ, 'rail' ขบวนรถไฟ, '' ไม่ใช่ยาน (ห้องส่วนใหญ่ต้องอยู่ในตัวยาน เรือเล็กข้างบ้านจึงไม่นับ) */
export function craftOf(doc) {
  let best = '', size = 0; const all = [...doc.basics, ...doc.specials].filter(r => r.cells.length && !doc.floors.find(f => f.id === r.f && isEarth(doc, f)));
  for (const f of doc.floors) for (const a of f.art || []) {
    if (a.k !== 'l' || !a.z) continue; const b = boxOf(a), w = b[2] - b[0], h = b[3] - b[1]; if (w * h < 2400 || w * h <= size) continue;
    const P = a.p.reduce((q, v, i) => (i % 2 ? q.at(-1).push((v - b[1]) / h) : q.push([(v - b[0]) / w]), q), []);
    const hit = FORM.find(([, S]) => { if (S.length !== P.length) return false; const X = S.map(q => q[0]), Y = S.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), sw = Math.max(...X) - x0, sh = Math.max(...Y) - y0, T = S.map(([x, y]) => [(x - x0) / sw, (y - y0) / sh]); return [0, 1, 2, 3, 4, 5, 6, 7].some(m => T.every(([x, y], i) => { const u = m & 1 ? 1 - x : x, v = m & 2 ? 1 - y : y, [p, q] = m & 4 ? [v, u] : [u, v]; return Math.abs(P[i][0] - p) < 0.04 && Math.abs(P[i][1] - q) < 0.04; })); });
    if (!hit) continue; const C = all.flatMap(r => r.cells.map(xy)), into = C.filter(([x, y]) => x * 10 + 5 > b[0] && x * 10 + 5 < b[2] && y * 10 + 5 > b[1] && y * 10 + 5 < b[3]).length; if (C.length && into < C.length / 2) continue; best = hit[0]; size = w * h;
  }
  return best || (doc.floors.some(f => (f.art || []).some(a => a.k === 'g' && a.m === 'rail' && a.o)) ? 'rail' : doc.kind === 'mobile' ? 'sea' : '');
}
/** เรือที่มีพื้นดินที่เก็บไว้อยู่ใต้ท้องเรือ */
export function aground(doc) {
  if (craftOf(doc) !== 'sea') return false; const M = landMap(doc.floors.flatMap(f => (isEarth(doc, f) ? [] : (f.art || []).filter(a => a.k === 'c')))), B = [...builtOn(doc, doc.floors.filter(f => !isEarth(doc, f)))];
  return B.filter(c => M.has(c) && !['water', 'deep', 'cloud'].includes(M.get(c))).length > B.length * 0.1;
}
/** ค่าเริ่มต้นตามที่ตั้งของฐาน { type, feats } */
export function landOf(doc, f) {
  const p = PLACE[doc.place], [t = 'plains', ...x] = (p?.land || '').split(' ').filter(Boolean); if (isEarth(doc, f)) return { type: t === 'cliff' ? 'lode' : 'cavern', feats: [] };
  const c = craftOf(doc); return c === 'air' ? { type: 'sky', feats: [] } : doc.kind === 'mobile' && c === 'sea' ? { type: 'sea', feats: [] } : { type: t, feats: x };
}

/** สัญญาณรบกวนแบบนุ่ม 0..1 */
function noise(rnd) {
  const T = new Map(), at = (x, y) => { const k = key(x, y); if (!T.has(k)) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ salt; h = Math.imul(h ^ (h >>> 13), 1274126177); T.set(k, ((h ^ (h >>> 16)) >>> 0) / 4294967295); } return T.get(k); }, salt = Math.floor(rnd() * 2 ** 31), s = t => t * t * (3 - 2 * t);
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  return (x, y, k) => one(x / k, y / k) * 0.68 + one(x / k * 2.1 + 40, y / k * 2.1 + 90) * 0.32;
}
const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** ช่องที่มีสิ่งก่อสร้าง (ทุกชั้นบนดิน หรือเฉพาะชั้นใต้ดินที่เลือก) รวมพื้นที่ในรูปปิด */
export function builtOn(doc, floors) {
  const s = new Set(); for (const f of floors) {
    for (const c of R.occupied(doc, f.id).keys()) s.add(c); f.halls.forEach(c => s.add(c)); f.stairs.forEach(c => s.add(c.split(',', 2).join(',')));
    for (const a of f.art || []) if (a.k === 'l' && (a.z || a.f) && !isShared(a)) { const P = trace(a).map(p => [p[0] / 10, p[1] / 10]), b = boxOf(a).map(v => v / 10); if ((b[2] - b[0]) * (b[3] - b[1]) > 12000) continue; for (let y = Math.floor(b[1]); y < b[3]; y++) for (let x = Math.floor(b[0]); x < b[2]; x++) if (inside(x + 0.5, y + 0.5, P)) s.add(key(x, y)); }
  }
  return s;
}
/** ระยะจากสิ่งก่อสร้างของทุกช่องในกรอบ */
function spread(from, [x0, y0, x1, y1], stop = () => false) {
  const D = new Map(), q = []; for (const c of from) { D.set(c, 0); q.push(c); }
  for (let i = 0; i < q.length; i++) { const [x, y] = xy(q[i]), d = D.get(q[i]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + a, y + b); if (x + a < x0 || x + a >= x1 || y + b < y0 || y + b >= y1 || D.has(k) || stop(k)) continue; D.set(k, d + 1); q.push(k); } } return D;
}
/** ประตูหน้าบ้าน: ประตูที่กว้างที่สุดที่เปิดออกนอกตัวอาคาร { x, y, side } */
function frontDoor(f, built, b) {
  let best = null; for (const a of f.art || []) if (a.k === 's' && OPEN[a.m]?.[1] === 'd') {
    const t = (a.r || 0) % 180, x = a.p[0] / 10, y = a.p[1] / 10; if (t % 90) continue; const L = t ? [[Math.round(x) - 1, Math.floor(y), 'w'], [Math.round(x), Math.floor(y), 'e']] : [[Math.floor(x), Math.round(y) - 1, 'n'], [Math.floor(x), Math.round(y), 's']];
    for (const [i, j, side] of L) if (!built.has(key(i, j)) && built.has(key(i + (side === 'w' ? 1 : side === 'e' ? -1 : 0), j + (side === 'n' ? 1 : side === 's' ? -1 : 0)))) { const s = a.w + ({ gate: 20, ddoor: 10 }[a.m] || 0) + (side === 's' ? 3 : 0); if (!best || s > best.s) best = { s, x: i, y: j, side }; }
  }
  return best || { x: Math.floor((b[0] + b[2]) / 2), y: b[3], side: 's' };
}

/** สุ่มใหม่ทั้งแผ่น / keep = ไม่ทับพื้นที่ที่วาดไว้, room = จำนวนช่องที่เผื่อรอบฐาน (0 = ใช้แผ่นเดิม), trees 0-3 */
export function scenery(doc, f, { type, feats = [], trees = 2, room = 0, keep = false, seed = 1 }) {
  const rnd = seeded(seed), N = noise(rnd), earth = isEarth(doc, f), home = earth ? f : baseOf(doc, f), g = groundOf(doc), floors = earth ? [f] : doc.floors.filter(x => doc.kind === 'mobile' || !x.b), built = builtOn(doc, floors);
  const span = L => { let b = null; for (const c of L) { const [x, y] = xy(c); b = b ? [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + 1), Math.max(b[3], y + 1)] : [x, y, x + 1, y + 1]; } return b; }, b = span(built) || [-3, -3, 3, 3], lim = R.REACH - 1;
  let box = frameOf(doc); const loose = room ? (home.art || []).filter(a => a.k !== 'c' && a.k !== 'g' && (!isShared(a) || (keep && !a.a))).map(a => boxOf(a).map(v => v / 10)) : []; if (room) { box = [b[0] - room, b[1] - room, b[2] + room, b[3] + room]; for (const q of loose) box = [Math.min(box[0], Math.floor(q[0])), Math.min(box[1], Math.floor(q[1])), Math.max(box[2], Math.ceil(q[2])), Math.max(box[3], Math.ceil(q[3]))]; } box = box.map(v => Math.max(-lim, Math.min(lim, v))); if (box[2] - box[0] > 160 || box[3] - box[1] > 160) return 'แผ่นผังใหญ่เกินไป เลือกระยะรอบฐานเป็น 6, 10 หรือ 16 ช่อง';
  const [x0, y0, x1, y1] = box, W = x1 - x0, H = y1 - y0, dug = new Set([...built]), inRoom = a => dug.has(key(Math.floor(a.p[0] / 10), Math.floor(a.p[1] / 10))), stays = (home.art || []).filter(a => (earth ? a.k === 'l' || a.k === 't' || (a.k === 's' && (!a.a || OPEN[a.m] || inRoom(a))) || (a.k === 'g' && !a.a) : !isShared(a) || (keep && !a.a && (a.k === 's' || a.k === 't')))), kept = keep ? (home.art || []).filter(a => (a.k === 'c' && (earth || isShared(a))) || (a.k === 'g' && !a.a && !earth && isShared(a))) : [], hold = landMap([...kept, ...(earth ? [] : (home.art || []).filter(a => a.k === 'c' && !isShared(a)))]);
  const outer = []; for (let x = x0; x < x1; x++) outer.push(key(x, y0), key(x, y1 - 1)); for (let y = y0; y < y1; y++) outer.push(key(x0, y), key(x1 - 1, y));
  const open = spread(outer.filter(c => !built.has(c)), box, c => built.has(c)), D = spread(built.size ? built : [key(0, 0)], box), M = new Map(), S = [], F = frontDoor(floors.find(x => !x.b) || f, built, b), opp = { n: 's', s: 'n', e: 'w', w: 'e' }, afloat = !earth && !['sea', 'sky'].includes(type) && craftOf(doc) === 'sea';
  const free = c => !built.has(c) && open.has(c), each = fn => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) fn(x, y, key(x, y)); }, gap = { n: b[1] - y0, s: y1 - b[3], w: b[0] - x0, e: x1 - b[2] };
  /** ด้านที่ไม่ใช่หน้าบ้านและมีที่ว่างพอ */
  const sides = ['n', 'e', 'w', 's'].filter(s => s !== F.side).sort(() => rnd() - 0.5).sort((p, q) => (gap[q] >= 4) - (gap[p] >= 4)), water = sides[0], far = { n: (x, y) => b[1] - y, s: (x, y) => y - b[3] + 1, w: x => b[0] - x, e: x => x - b[2] + 1 };
  if (earth) return under();
  const base = { forest: 'grass', cliff: 'grass', snow: 'snow', desert: 'sand', city: 'rock', sea: 'water', sky: '' }[type] ?? 'grass';
  each((x, y, c) => {
    const n = N(x, y, 7), m = N(x + 300, y - 200, 4), d = D.get(c) ?? 99; let k = base;
    if (type === 'forest') k = d > 1.5 + n * 5 && n > 0.24 ? 'forest' : 'grass';
    if (type === 'plains') k = n > 0.72 && d > 2 ? 'forest' : m > 0.8 && d > 1 ? 'sand' : 'grass';
    if (type === 'river' || type === 'lake' || type === 'coast') k = n > 0.66 && d > 3 ? 'forest' : 'grass';
    if (type === 'marsh') k = d < 2 ? 'grass' : n > 0.6 ? 'water' : n > 0.36 ? 'marsh' : 'grass';
    if (type === 'cliff') { const far2 = far[water](x, y) / Math.max(4, gap[water]); k = n + Math.max(0, far2) * 0.5 > 0.56 && d > 0 ? 'rock' : n < 0.26 && d > 2 ? 'forest' : 'grass'; }
    if (type === 'snow') k = n > 0.68 && d > 1 ? 'rock' : n < 0.22 && d > 3 ? 'water' : 'snow';
    if (type === 'desert') k = n > 0.7 && d > 1 ? 'rock' : 'sand';
    if (type === 'city') k = (afloat ? n > 0.66 : d > 0 && d < 3 + n * 1.5) ? 'grass' : 'rock';
    if (type === 'sea') k = d > 2 + n * 5 ? 'deep' : 'water';
    if (type === 'sky') k = n > 0.5 ? 'cloud' : '';
    M.set(c, k);
  });
  // เรืออยู่ในน้ำเสมอ: แหล่งน้ำในแผ่นดินมีสองฝั่ง ทะเลสาบ ท่าเรือ และเมืองมีฝั่งเดียว ลำเรือขนานฝั่ง
  let shore = '', edge = null; if (afloat) {
    const two = !['lake', 'coast', 'city', 'marsh'].includes(type), banks = (b[2] - b[0] >= b[3] - b[1] ? ['n', 's'] : ['w', 'e']).sort(() => rnd() - 0.5).sort((p, q) => gap[q] - gap[p]).filter((s, i) => gap[s] >= 4 && (two || !i));
    shore = banks[0] || ''; edge = (s, x, y) => { const G = gap[s], u = 'ns'.includes(s) ? x : y; return type === 'city' ? Math.max(2, Math.round(G * 0.35)) : Math.max(2, G * (s === shore ? 0.38 : 0.5) + (N(u + 700, s === shore ? 11 : 47, 6) - 0.5) * Math.min(5, G * 0.5)); };
    each((x, y, c) => { const L = banks.map(s => edge(s, x, y) - far[s](x, y) + 0.5), w = L.length ? Math.min(...L) : 9; if (w > 0) M.set(c, w > 2.4 + N(x + 80, y + 20, 5) * 2 ? 'deep' : 'water'); else if (w > -1.2 && !['city', 'snow', 'marsh', 'cliff'].includes(type)) M.set(c, 'sand'); });
  }
  // น้ำผืนใหญ่ข้างหนึ่งของฐาน
  if (!afloat && (type === 'lake' || type === 'coast')) { const G = Math.max(3, gap[water]); each((x, y, c) => { if (!free(c)) return; const along = 'ns'.includes(water) ? x : y, t = far[water](x, y) - (N(along + 900, 17, 6) * 0.5 + (type === 'lake' ? Math.abs(along - ('ns'.includes(water) ? b[0] + b[2] : b[1] + b[3]) / 2) / (('ns'.includes(water) ? W : H) * 0.9) : 0) + 0.12) * G; if (t > 1.2) M.set(c, t > 1.2 + G * 0.24 ? 'deep' : 'water'); else if (t > -0.6) M.set(c, 'sand'); }); }
  // แม่น้ำ: ไหลขนานด้านหนึ่งของบ้าน / ลำธาร: แคบกว่า
  if (!afloat && (type === 'river' || feats.includes('river'))) {
    const big = type === 'river', side = sides.find(s => gap[s] >= (big ? 6 : 4)) || water, flat = 'ns'.includes(side), wide = big ? Math.max(3, Math.min(6, Math.round(gap[side] * 0.45))) : 2, mid = Math.max(wide / 2 + 1.5, gap[side] * 0.56), amp = Math.max(0, Math.min(mid - wide / 2 - 1.2, gap[side] - mid - wide / 2 + 1, 4)), ph = rnd() * 6.3, wl = 13 + rnd() * 9;
    each((x, y, c) => { if (!free(c)) return; const u = flat ? x : y, o = mid + Math.sin(u / wl * 6.283 + ph) * amp * 0.7 + (N(u + 500, 3, 5) - 0.5) * amp, t = Math.abs(far[side](x, y) - 0.5 - o); if (t <= wide / 2) M.set(c, big && wide >= 4 && t < wide / 2 - 1.2 ? 'deep' : 'water'); else if (t <= wide / 2 + 0.9 && N(x + 70, y + 70, 3) > 0.5 && !['snow', 'rock'].includes(M.get(c))) M.set(c, big ? 'sand' : 'grass'); });
  }
  // รางรถไฟ: ผ่านด้านข้างที่ไม่มีน้ำ
  let rail = null; if (feats.includes('rail') && (!afloat || shore)) {
    const s = afloat ? shore : [F.side, opp[F.side], ...sides].filter(q => q !== water || !['lake', 'coast', 'river'].includes(type)).sort((p, q) => gap[q] - gap[p])[0], flat = 'ns'.includes(s), at = { n: y0 + Math.max(1, gap.n * 0.3), s: y1 - 1 - Math.max(1, gap.s * 0.3), w: x0 + Math.max(1, gap.w * 0.3), e: x1 - 1 - Math.max(1, gap.e * 0.3) }[s], P = [], n = 7, bend = Math.min(1.6, gap[s] * 0.14), ph = rnd() * 6;
    for (let i = 0; i <= n; i++) { const u = (flat ? x0 : y0) + ((flat ? W : H) * i) / n, v = Math.round((at + Math.sin(i * 0.9 + ph) * bend) * 10) + 5; P.push(...(flat ? [Math.round(u * 10), v] : [v, Math.round(u * 10)])); }
    rail = new Set(); for (let i = 0; i + 3 < P.length; i += 2) for (let t = 0; t <= 1; t += 0.05) { const X = Math.floor((P[i] + (P[i + 2] - P[i]) * t) / 10), Y = Math.floor((P[i + 1] + (P[i + 3] - P[i + 1]) * t) / 10); for (const q of [0, 1, -1]) rail.add(flat ? key(X, Y + q) : key(X + q, Y)); }
    if ([...rail].every(c => !built.has(c))) S.push({ k: 'g', m: 'rail', p: P, w: 10, s: 1 }); else rail = null; if (rail) for (const c of rail) if (['forest', 'water', 'deep', 'marsh'].includes(M.get(c))) M.set(c, 'grass');
  }
  // ทางจากหน้าบ้านไปขอบแผ่นที่ใกล้ที่สุด
  const way = (from, w, m) => {
    const cost = new Map([[from, 0]]), prev = new Map(), q = [[0, from]]; let end = null;
    while (q.length) { let i = 0; for (let j = 1; j < q.length; j++) if (q[j][0] < q[i][0]) i = j; const [d, c] = q.splice(i, 1)[0]; if (d > cost.get(c)) continue; const [x, y] = xy(c); if (x === x0 || x === x1 - 1 || y === y0 || y === y1 - 1) { end = c; break; } for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + a, y + e); if (!M.has(k) || built.has(k)) continue; const n = d + 1 + N(x + a + 50, y + e, 4) * 2 + (['water', 'deep'].includes(M.get(k)) ? 9 : 0) + (D.get(k) < 2 ? 1.5 : 0); if (n < (cost.get(k) ?? 1e9)) { cost.set(k, n); prev.set(k, c); q.push([n, k]); } } }
    for (let c = end; c; c = prev.get(c)) { const [x, y] = xy(c); for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) { const k = key(x + i, y + j); if (M.has(k) && !built.has(k)) M.set(k, m); } }
  };
  if (afloat && shore && (type === 'city' || feats.includes('road'))) { // สะพานเทียบเรือ แล้วเป็นทางต่อจากฝั่งไปขอบแผ่น
    const flat = 'ns'.includes(shore), m = Math.floor(flat ? (b[0] + b[2]) / 2 : (b[1] + b[3]) / 2), at = i => (shore === 'n' ? [m, b[1] - 1 - i] : shore === 's' ? [m, b[3] + i] : shore === 'w' ? [b[0] - 1 - i, m] : [b[2] + i, m]); let i = 0, c = '';
    for (; i < gap[shore]; i++) { c = key(...at(i)); if (!['water', 'deep'].includes(M.get(c))) break; if (!built.has(c)) M.set(c, 'road'); } if (M.has(c)) { if (type === 'city') each((x, y, k) => { const t = far[shore](x, y) - edge(shore, x, y); if (t === 2 || t === 3) M.set(k, 'road'); }); way(c, type === 'city' ? 2 : 1, 'road'); }
  }
  if (type === 'city' && !afloat) { // ถนนรอบที่ดิน แล้วออกไปตามแนวตรง
    const r = Math.max(2, Math.min(5, Math.floor(Math.min(...Object.values(gap)) / 2))), q = [b[0] - r - 2, b[1] - r - 2, b[2] + r + 1, b[3] + r + 1]; each((x, y, c) => { if (!free(c)) return; const on = (v, t) => v === t || v === t + 1, X = on(x, q[0]) || on(x, q[2]), Y = on(y, q[1]) || on(y, q[3]); if (X || Y) M.set(c, 'road'); });
  }
  const street = (home.art || []).filter(a => a.k === 'c' && a.m === 'road' && a.o).flatMap(cellsOf).map(xy); // ค่ายมีถนนอยู่แล้ว ต่อปลายสองข้างออกไปเลย
  for (const [x, y] of street) if (M.has(key(x, y))) M.set(key(x, y), 'road');
  if (street.length && base) { const X = street.map(p => p[0]), y = street.map(p => p[1]).sort((p, q) => p - q)[street.length >> 1]; for (const [a, z] of [[x0, Math.min(...X)], [Math.max(...X) + 1, x1]]) for (let x = a; x < z; x++) for (const j of [-1, 0, 1]) { const k = key(x, y + j); if (M.has(k) && !built.has(k)) M.set(k, 'road'); } }
  const dc = key(F.x, F.y); if (!afloat && !street.length && (feats.includes('road') || type === 'city' || type === 'plains') && M.has(dc) && !built.has(dc) && !['sea', 'sky'].includes(type)) way(dc, type === 'city' ? 2 : 1, 'road');
  /* ของตกแต่ง */
  const cap = Math.max(0, Math.min(260, 780 - stays.length)), taken = [], bare = new Set(['water', 'deep', 'road', 'lava']), put = (m, x, y, w, r = 0) => { const h = w / 20; for (let j = Math.floor(y - h * 0.8); j <= Math.floor(y + h * 0.8); j++) for (let i = Math.floor(x - h * 0.8); i <= Math.floor(x + h * 0.8); i++) { const c = key(i, j), k = M.get(c); if (!M.has(c) || built.has(c) || hold.has(c) || rail?.has(c) || (m !== 'boat' && bare.has(k)) || (m === 'boat' && !['water', 'deep'].includes(k))) return false; } if (x - h < x0 || x + h > x1 || y - h < y0 || y + h > y1 || taken.some(t => Math.hypot(t[0] - x, t[1] - y) < (t[2] + h) * 0.78)) return false; taken.push([x, y, h]); S.push({ k: 's', m, p: [Math.round(x * 10), Math.round(y * 10)], w: Math.round(w), r }); return true; };
  const area = W * H, sow = (n, mix, ok = () => true) => { for (let i = 0, t = 0; i < n && t < n * 14 && taken.length < cap; t++) { const x = x0 + rnd() * W, y = y0 + rnd() * H, c = key(Math.floor(x), Math.floor(y)); if (!ok(M.get(c), D.get(c) ?? 99, c) || !open.has(c)) continue; const [m, w] = mix[Math.floor(rnd() * mix.length)]; if (put(m, x, y, w * (0.8 + rnd() * 0.45), ['rock', 'crystal'].includes(m) ? (Math.floor(rnd() * 30) + 345) % 360 : Math.floor(rnd() * 360))) i++; } };
  const q = [0, 0.4, 1, 1.9][trees] * area / 100, wood = (m, d) => d > 0 && (m === 'forest' || (m === 'grass' && rnd() < 0.3));
  if (type === 'forest') { sow(q * 4.2, [['tree', 19], ['tree', 23], ['pine', 18], ['tree', 16]], wood); sow(q * 1.2, [['bush', 9], ['rock', 9], ['flower', 6]], m => m === 'grass'); }
  if (['plains', 'river', 'lake', 'coast'].includes(type)) { sow(q * 1.5, [['tree', 19], ['tree', 16], ['bush', 10]], wood); sow(q * 1.1, [['bush', 9], ['flower', 6], ['flower', 7], ['rock', 8]], m => m === 'grass'); sow(q * 0.3, [['rock', 10]], m => m === 'sand'); }
  if (type === 'marsh') { sow(q * 1.5, [['tree', 16], ['bush', 10], ['bush', 9]], (m, d) => d > 1); sow(q * 0.5, [['rock', 9]], m => m === 'marsh'); }
  if (type === 'cliff') { sow(q * 1.6 + area / 160, [['rock', 13], ['rock', 18], ['rock', 9]], m => m === 'rock'); sow(q * 1.7, [['pine', 17], ['pine', 14]], (m, d) => m !== 'rock' && d > 0); sow(area / 700, [['crystal', 10]], m => m === 'rock'); }
  if (type === 'snow') { sow(q * 2, [['pine', 17], ['pine', 14]], (m, d) => m === 'snow' && d > 0); sow(area / 170, [['rock', 11], ['rock', 15]], (m, d) => d > 0); }
  if (type === 'desert') { sow(area / 120, [['rock', 11], ['rock', 16]], (m, d) => d > 0); sow(q * 0.5, [['bush', 8]], (m, d) => d > 1); }
  if (type === 'city') { sow(q * 1.5, [['tree', 15], ['bush', 9], ['flower', 6]], m => m === 'grass'); sow(area / 160, [['lamp', 8]], (m, d, c) => { const [x, y] = xy(c); return m !== 'road' && [key(x + 1, y), key(x - 1, y), key(x, y + 1), key(x, y - 1)].some(k => M.get(k) === 'road'); }); }
  if (afloat ? type !== 'sea' : ['coast', 'lake', 'river'].includes(type)) sow(type === 'coast' ? 3 : 1, [['boat', 28]], m => m === 'water' || m === 'deep'); if (type === 'sea') sow(area / 900, [['rock', 13]], (m, d) => d > 6);
  for (const s of S) if (s.m === 'boat') s.r = 'ns'.includes(shore || water) ? 0 : 90;
  return finish(0);

  /** ใต้ดิน: โพรงต่อจากห้องและทางเดินเท่านั้น เฉพาะชั้นนี้ */
  function under() {
    const size = (x, y) => N(x, y, 6), cut = new Set(); each((x, y, c) => { const d = D.get(c) ?? 99; if (d <= 1 ? size(x, y) > 0.42 : size(x, y) > 0.44 + d * 0.022) cut.add(c); });
    const seen = new Set(), q2 = [...built].filter(c => { const [x, y] = xy(c); return f.halls.includes(c) || [key(x + 1, y), key(x - 1, y), key(x, y + 1), key(x, y - 1)].some(k => f.halls.includes(k)); }), all = q2.length ? q2 : [...built].slice(0, 1); let i = 0; const Q = [...all];
    while (i < Q.length) { const [x, y] = xy(Q[i++]); for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + a, y + e); if (seen.has(k) || built.has(k) || !cut.has(k)) continue; seen.add(k); Q.push(k); } }
    if (seen.size < 12) return 'ชั้นนี้ยังไม่มีทางเดินให้โพรงต่อออกไป วาดทางเดินก่อนแล้วลองใหม่';
    for (const c of seen) { const [x, y] = xy(c), n = N(x + 200, y + 200, 4), rim = [key(x + 1, y), key(x - 1, y), key(x, y + 1), key(x, y - 1)].some(k => !seen.has(k)); let k = 'cave'; if (type === 'pools') k = n > 0.6 && !rim ? 'water' : n < 0.32 ? 'moss' : 'cave'; if (type === 'magma') k = n > 0.62 && !rim ? 'lava' : n < 0.3 ? 'rock' : 'cave'; if (type === 'lode') k = n < 0.34 ? 'rock' : 'cave'; if (type === 'cavern') k = n > 0.74 && !rim ? 'water' : 'cave'; M.set(c, k); }
    const put2 = (m, w) => { const L = [...seen], used = []; return n => { for (let t = 0, k = 0; t < n * 14 && k < n && L.length; t++) { const c = L[Math.floor(rnd() * L.length)], [x, y] = xy(c); if (['water', 'lava'].includes(M.get(c)) || used.concat(spots).some(p => Math.hypot(p[0] - x, p[1] - y) < 1.7)) continue; used.push([x, y]); spots.push([x, y]); S.push({ k: 's', m, p: [x * 10 + 5, y * 10 + 5], w: Math.round(w * (0.85 + rnd() * 0.35)), r: (Math.floor(rnd() * 24) + 348) % 360 }); k++; } }; }, spots = [], n = Math.min(60, seen.size / 16) * [0.3, 0.6, 1, 1.7][trees];
    put2('stalag', 12)(n * (type === 'lode' ? 0.3 : 0.9)); if (type === 'pools') put2('mushroom', 9)(n * 0.8); if (type === 'cavern') put2('mushroom', 9)(n * 0.3); if (type === 'lode') { put2('ore', 13)(n * 0.7); put2('beam', 16)(n * 0.25); put2('cart', 13)(1); } if (type === 'magma') put2('rock', 12)(n * 0.5); put2('crystal', 11)(n * 0.3); return finish(1);
  }
  function finish(o) {
    const by = new Map(); for (const [c, m] of M) if (m && GROUND[m] && !(keep && hold.has(c)) && !(o && built.has(c))) { if (!by.has(m)) by.set(m, []); by.get(m).push(c); }
    const land = [...by].map(([m, L]) => ({ id: R.nid(), k: 'c', m, p: toRuns(L), o }));
    // รวมกับพื้นที่ที่เก็บไว้: ชนิดเดียวกันอยู่ชิ้นเดียวกันเสมอ
    for (const a of kept) { const t = a.k === 'c' && land.find(x => x.m === a.m && x.o === (a.o ? 1 : 0)); if (t) t.p = toRuns(new Set([...cellsOf(t), ...cellsOf(a)])); else land.push(a); }
    const plants = S.map(a => ({ id: R.nid(), ...a, o, a: 1 })), first = stays.filter(a => a.k === 'l'); home.art = [...land, ...plants.filter(a => a.k === 'g'), ...first, ...stays.filter(a => a.k !== 'l'), ...plants.filter(a => a.k !== 'g')].slice(0, 800);
    if (!earth) { for (const x of doc.floors) if (x !== home && !isEarth(doc, x)) x.art = (x.art || []).filter(a => !isShared(a)); if (room) { g.fr = box; } }
    return '';
  }
}
