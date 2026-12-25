// ตัวช่วยจัดผัง (ไม่ยุ่งกับหน้าจอ ทดสอบได้ใน node): ปรับขนาดห้อง, บันไดเชื่อมชั้น, จัดของในห้อง, ประตู, รายการที่ต้องแก้
import { ROOM } from './rooms.js';
import * as R from './rules.js';
import { STAMPS, boxOf, isShared, sharedFor } from './art.js';
import { halfOf } from './stamps.js';
import { isOpen, isDoor, onRoom, edgesOf } from './open.js';
import { PLACE } from './places.js';
import { enclosed } from './turn.js';

const xy = c => c.split(',').map(Number), key = (x, y) => `${x},${y}`;
export const nameOf = r => (r.key ? R.roomName(r) : R.basicName(r));
export const roomsOf = d => [...d.specials, ...d.basics];
const reach = cs => cs.every(c => xy(c).every(v => Math.abs(v) < R.REACH));
/** ชื่อสิ่งที่ขวางอยู่ ('' = ว่าง) */
export function blocker(doc, f, cs, self) {
  const occ = R.occupied(doc, f.id), names = new Set();
  for (const c of cs) { const h = occ.get(c); if (h && h.r !== self) names.add(h.kind === 'walls' ? 'กำแพงป้องกัน' : nameOf(h.r)); }
  return [...names].slice(0, 3).join(', ');
}
const sweep = (f, cs) => { const x = new Set(cs); f.halls = f.halls.filter(c => !x.has(c)); f.stairs = f.stairs.filter(c => !x.has(c.split(',', 2).join(','))); };

/* ---------- ห้อง ---------- */
/** กรอบของห้องสี่เหลี่ยมเต็ม [x0, y0, x1, y1] หรือ null ถ้าเป็นรูปอื่น */
export function rectOf(r) {
  if (!r.cells.length) return null;
  const P = r.cells.map(xy), b = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])) + 1, Math.max(...P.map(p => p[1])) + 1];
  return (b[2] - b[0]) * (b[3] - b[1]) === r.cells.length ? b : null;
}
export const rectCells = ([x0, y0, x1, y1]) => { const o = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) o.push(key(x, y)); return o; };
/** ของวาดที่อยู่ในห้องนี้ จะได้ย้ายตามห้อง */
export function insideRoom(f, r) {
  const set = new Set(r.cells), P = r.cells.map(xy), b = [Math.min(...P.map(p => p[0])) * 10 - 2, Math.min(...P.map(p => p[1])) * 10 - 2, Math.max(...P.map(p => p[0])) * 10 + 12, Math.max(...P.map(p => p[1])) * 10 + 12];
  return (f.art || []).filter(a => { if (isShared(a) || a.k === 'c') return false; const q = boxOf(a), cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2; if (!set.has(key(Math.floor(cx / 10), Math.floor(cy / 10)))) return false; return a.k === 's' || a.k === 't' ? !isOpen(a) : q[0] >= b[0] && q[1] >= b[1] && q[2] <= b[2] && q[3] <= b[3]; });
}
/** ย้ายห้องพร้อมประตูและของข้างใน คืนเหตุผลถ้าย้ายไม่ได้ */
export function moveRoom(doc, r, from, to, dx, dy) {
  const cs = r.cells.map(c => { const [x, y] = xy(c); return key(x + dx, y + dy); });
  if (!reach(cs)) return 'ไกลเกินขอบกระดาน';
  const no = blocker(doc, to, cs, r); if (no) return `ติด ${no}`;
  const occ = R.occupied(doc, from.id), had = new Set(r.cells), things = insideRoom(from, r);
  // ประตูหน้าต่างบนขอบห้องไปด้วย ที่ใช้ร่วมกับห้องอื่น ห้องที่อยู่ที่เดิมเก็บไว้ด้วย
  const mine = (from.art || []).filter(a => isOpen(a) && onRoom(had, a)), both = mine.filter(a => edgesOf(a).every(k => { const [x, y, s] = k.split(','), p = occ.get(key(+x, +y))?.r, q = occ.get(s === 'n' ? key(+x, +y - 1) : key(+x - 1, +y))?.r; return p && q && p !== q; })).map(a => ({ ...a, p: [...a.p], id: R.nid() }));
  things.push(...mine); for (const a of things) a.p = a.p.map((v, i) => v + (i % 2 ? dy : dx) * 10);
  if (from !== to) { from.art = (from.art || []).filter(a => !things.includes(a)); to.art = [...(to.art || []), ...things]; }
  if (both.length) from.art.push(...both);
  r.cells = cs; r.f = to.id; sweep(to, cs); return '';
}
/** เปลี่ยนขนาดห้องสี่เหลี่ยม ประตูบนด้านที่ขยับตามไปด้วย คืนเหตุผลถ้าไม่ได้ */
export function resizeWhy(doc, f, r, b, cap) {
  const w = b[2] - b[0], h = b[3] - b[1]; if (w < 1 || h < 1) return 'เล็กเกินไป';
  if (w * h > cap) return `ได้ไม่เกิน ${cap} ช่อง`;
  const cs = rectCells(b); if (!reach(cs)) return 'ไกลเกินขอบกระดาน';
  const no = blocker(doc, f, cs, r); return no ? `ติด ${no}` : '';
}
export function resizeRoom(doc, f, r, b, cap) {
  const why = resizeWhy(doc, f, r, b, cap); if (why) return why;
  const o = rectOf(r), cs = rectCells(b), clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), had = new Set(r.cells), stay = f.art ? insideRoom(f, r).filter(a => a.a) : [];
  for (const a of (f.art || []).filter(x => isOpen(x) && onRoom(had, x))) { // ประตูหน้าต่างบนด้านที่ขยับตามไปด้วย ด้านสั้นลงก็ย่อให้พอดี
    const flat = (a.r || 0) % 180 === 0, i = flat ? 0 : 1, j = 1 - i; a.p[j] = (a.p[j] === o[j] * 10 ? b[j] : b[j + 2]) * 10; a.w = Math.min(a.w, (b[i + 2] - b[i]) * 10); a.p[i] = Math.round(clamp(a.p[i], b[i] * 10 + a.w / 2, b[i + 2] * 10 - a.w / 2));
  }
  r.cells = cs; sweep(f, cs);
  if (stay.length) furnish(doc, f, r); // ของที่เว็บจัดไว้ จัดใหม่ให้พอดีขนาดใหม่
  return '';
}

/* ---------- บันได ---------- */
/** บันไดชุดเดียวกัน (ช่องติดกัน ทิศเดียวกัน) และชั้นที่เชื่อมกัน: { d, cells, floors, up, down } */
export function stairAt(doc, f, c) {
  const has = (g, k) => g.stairs.find(s => s === k || s.startsWith(k + ',')), s0 = has(f, c); if (!s0) return null;
  const d = s0.split(',')[2] || 'n', on = (g, k) => { const s = has(g, k); return !!s && (s.split(',')[2] || 'n') === d; };
  const cells = [c], seen = new Set([c]); for (let i = 0; i < cells.length; i++) { const [x, y] = xy(cells[i]); for (const k of [key(x + 1, y), key(x - 1, y), key(x, y + 1), key(x, y - 1)]) if (!seen.has(k) && on(f, k)) { seen.add(k); cells.push(k); } }
  const i = doc.floors.indexOf(f), floors = [f], linked = g => g && cells.every(k => on(g, k));
  for (let j = i + 1; linked(doc.floors[j]); j++) floors.push(doc.floors[j]);
  for (let j = i - 1; linked(doc.floors[j]); j--) floors.unshift(doc.floors[j]);
  return { d, cells, floors, up: linked(doc.floors[i + 1]), down: linked(doc.floors[i - 1]) };
}
export function putStair(doc, f, cs, d) { const no = blocker(doc, f, cs); if (no) return `ติด ${no}`; sweep(f, cs); f.stairs.push(...cs.map(c => `${c},${d}`)); return ''; }
export const dropStair = (f, cs) => { const x = new Set(cs); f.stairs = f.stairs.filter(c => !x.has(c.split(',', 2).join(','))); };
/** ย้ายบันไดทุกชั้นที่เชื่อมกันพร้อมกัน */
export function moveStair(doc, st, dx, dy) {
  const cs = st.cells.map(c => { const [x, y] = xy(c); return key(x + dx, y + dy); }); if (!reach(cs)) return 'ไกลเกินขอบกระดาน';
  for (const f of st.floors) { const no = blocker(doc, f, cs); if (no) return `${f.name}: ติด ${no}`; }
  for (const f of st.floors) { dropStair(f, st.cells); putStair(doc, f, cs, st.d); } return '';
}

/* ---------- จัดของในห้อง ---------- */
// ขนาดที่ของกินที่: [กว้างตามแนวกำแพง, ลึก] หน่วยเป็นช่อง
const FOOT = { ...Object.fromEntries(Object.entries(STAMPS).map(([m, q]) => [m, halfOf({ m, w: q[1] }).map(v => Math.round(v * 2 + 0.4) / 10)])), dine: [1.6, 2.3] };
// 'ของชิดกำแพง | ของกลางห้อง' เรียงตามความสำคัญ ห้องเล็กได้เฉพาะตัวแรก ๆ
const SET = {
  bedroom: 'bed nightstand wardrobe chest dresser shelf|rug', dining: 'fireplace cabinet plant barrel lamp|dine', kitchen: 'stove counter sink pantry icebox barrel oven|table', parlor: 'fireplace sofa shelf armchair plant clock|rug tea', storage: 'crate barrel chest sack crate keg shelf|crate', courtyard: 'bush flower bench bush lamppost|well tree',
  'arcane-study': 'shelf crystal shelf chest|table', armory: 'weapons armor chest weapons shelf crate|armor', barrack: 'single single single chest single single weapons|table', garden: '|flower bush flower bush flower flower bush flower', library: 'shelf shelf shelf shelf globe lamp|dine', rookery: 'shelf crate|statue', sanctuary: 'altar candelabra plant shelf|rug', 'seance-parlor': 'shelf lamp|round', smithy: 'forge anvil barrel grindstone crate chest|workbench', storehouse: 'crate crate barrel crate barrel chest|crate crate', workshop: 'workbench shelf crate gears chest barrel|table loom',
  'ancient-altar': 'torch torch|statue', 'cabinet-of-curiosities': 'shelf chest crystal|statue', 'gaming-hall': 'bar keg lamp fireplace lamp|round round round', greenhouse: 'barrel|veggie flower plant fern mushroom flowerbed bush', infirmary: 'single single single shelf sink single|table', laboratory: 'alchemy crystal barrel shelf crate|cauldron table', 'navigators-helm': 'helm chest shelf console|', sacristy: 'altar chest candelabra shelf statue|table', scriptorium: 'shelf shelf lectern lamp|desk desk', stable: 'hay trough barrel bars bars bars|', 'teleportation-circle': 'crystal crystal crystal crystal|crystal', theater: 'lamp chest crate lamp crate|rug table chair chair chair chair chair', 'training-area': 'weapons shelf target barrel target|dummy dummy rug', 'trophy-room': 'trophy cabinet trophy chest banner|statue rug',
  archive: 'shelf shelf shelf shelf chest shelf|table', 'artificers-forge': 'forge anvil gears crate shelf|workbench', 'inquisitive-agency': 'shelf chest shelf lamp|dine', 'lightning-generator': 'coil console coil pipes|boiler', 'manifest-zone': 'crystal crystal crystal crystal crystal|crystal statue', 'meditation-chamber': 'lamp lamp|rug', menagerie: 'bars bars barrel bars bars crate bars|tree', museum: 'cabinet statue cabinet painting statue shelf|statue', observatory: 'shelf chest lamp globe|telescope', pub: 'bar keg fireplace barrel shelf|round round', reliquary: 'chest lamp|statue', 'spirit-vault': 'coffin crystal chest torch coffin|statue',
  'construct-forge': 'forge anvil gears crate boiler anvil shelf|gear workbench statue', demiplane: 'crystal|rug', guildhall: 'fireplace shelf banner chest lamp statue|dine dine', 'liminal-space': '|', sanctum: 'altar bed candelabra lamp bed shelf|rug', 'war-room': 'shelf armor banner shelf lamp|mapdesk',
};
const DIRS = [['n', 0], ['e', 90], ['s', 180], ['w', 270]], doorish = a => a.k === 's' && (a.m === 'ladder' || isDoor(a));
/** จัดของให้ห้องหนึ่ง แทนชุดที่เว็บเคยจัด ไม่แตะของที่ผู้เล่นวางหรือย้ายเอง คืนจำนวนชิ้น */
export function furnish(doc, f, r) {
  clearFurnish(f, r); const [W, M] = (SET[r.key || r.type] || '|').split('|').map(s => s.split(' ').filter(Boolean));
  const set = new Set(r.cells), n = r.cells.length, P = r.cells.map(xy), used = insideRoom(f, r).filter(a => a.k === 's' && a.m !== 'rug').map(a => boxOf(a).map(v => v / 10)), out = [];
  for (const a of [...(f.art || []), ...sharedFor(doc, f)]) if (doorish(a)) { // เว้นทางเข้าออก
    const [x, y] = a.p.map(v => v / 10), h = a.w / 20, g = n <= 4 ? 0.55 : 0.9; if (a.m === 'ladder' || (a.r || 0) % 90) { const q = Math.max(0.6, h); used.push([x - q, y - q, x + q, y + q]); } else used.push((a.r || 0) % 180 ? [x - g, y - h, x + g, y + h] : [x - h, y - g, x + h, y + g]);
  }
  const fits = b => { for (let y = Math.floor(b[1]); y < b[3]; y++) for (let x = Math.floor(b[0]); x < b[2]; x++) if (!set.has(key(x, y))) return false; return !used.some(u => b[0] < u[2] - 0.01 && b[2] > u[0] + 0.01 && b[1] < u[3] - 0.01 && b[3] > u[1] + 0.01); };
  const put = (m, x, y, t = 0) => out.push({ id: R.nid(), k: 's', m, p: [Math.round(x * 10), Math.round(y * 10)], w: STAMPS[m][1], r: t, o: 1, a: 1 });
  const small = n <= 4, big = n > 16;
  const X = P.map(p => p[0]), Y = P.map(p => p[1]), cx = X.reduce((a, b) => a + b, 0) / n + 0.5, cy = Y.reduce((a, b) => a + b, 0) / n + 0.5, tall = Math.max(...Y) - Math.min(...Y) >= 3;
  const walls = DIRS.map(([d, t]) => [d, t, P.filter(([x, y]) => !set.has(d === 'n' ? key(x, y - 1) : d === 's' ? key(x, y + 1) : d === 'e' ? key(x + 1, y) : key(x - 1, y))).sort((a, b) => (d === 'n' || d === 's' ? a[0] - b[0] || a[1] - b[1] : a[1] - b[1] || a[0] - b[0]))]);
  const againstWall = (m, from) => {
    const [w, h] = FOOT[m]; // เริ่มจากกำแพงคนละด้าน ของจะได้กระจาย
    for (let q = 0; q < 4; q++) { const [d, t, L] = walls[(from + q) % 4]; for (const [x, y] of L) for (const e of [0.06, 0.35, 0.65]) {
      const b = d === 'n' ? [x + e, y + 0.1, x + e + w, y + 0.1 + h] : d === 's' ? [x + e, y + 0.9 - h, x + e + w, y + 0.9] : d === 'e' ? [x + 0.9 - h, y + e, x + 0.9, y + e + w] : [x + 0.1, y + e, x + 0.1 + h, y + e + w];
      if (fits(b)) { used.push(b); put(m, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, t); return; }
    } }
  };
  const spots = []; for (let y = Math.min(...Y); y <= Math.max(...Y) + 1; y += 0.5) for (let x = Math.min(...X); x <= Math.max(...X) + 1; x += 0.5) spots.push([x, y]);
  spots.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy - (tall ? 0.8 : 0)) - Math.hypot(b[0] - cx, b[1] - cy - (tall ? 0.8 : 0)));
  const middle = m => {
    if (m === 'rug') { const s = spots.find(([x, y]) => { for (const c of [key(Math.floor(x - 1), Math.floor(y - 0.6)), key(Math.floor(x + 0.99), Math.floor(y + 0.59))]) if (!set.has(c)) return false; return true; }); if (s && !small) { put('rug', s[0], s[1]); out.unshift(out.pop()); } return; }
    const [w, h] = FOOT[m], s = spots.find(([x, y]) => fits([x - w / 2, y - h / 2, x + w / 2, y + h / 2])); if (!s) return;
    used.push([s[0] - w / 2 - 0.1, s[1] - h / 2 - 0.1, s[0] + w / 2 + 0.1, s[1] + h / 2 + 0.1]);
    if (m === 'dine') { put('chair', s[0] - 0.4, s[1] - 0.8); put('chair', s[0] + 0.4, s[1] - 0.8); put('table', s[0], s[1]); put('chair', s[0] - 0.4, s[1] + 0.8, 180); put('chair', s[0] + 0.4, s[1] + 0.8, 180); } else put(m, s[0], s[1]);
  };
  if (r.key === 'garden') { for (const [x, y] of P) { const m = (x + y) % 2 ? 'flower' : 'bush'; if (fits([x + 0.1, y + 0.1, x + 0.9, y + 0.9])) put(m, x + 0.5, y + 0.5, ((x * 7 + y * 13) % 8 + 8) % 8 * 45); } } else {
    const wl = small ? W.slice(0, 2).map(m => (m === 'bed' ? 'single' : m)) : big ? [...W, ...W.slice(0, 4)] : W, ml = small ? [] : big ? M : M.slice(0, 2 + (M.length > 4 ? 4 : 0));
    wl.slice(0, 1).forEach(m => againstWall(m, 0)); ml.slice(0, 1).forEach(middle); wl.slice(1).forEach((m, i) => againstWall(m, i + 1)); ml.slice(1).forEach(middle); // ของหลักกลางห้องได้ที่ก่อน ห้องอาหารจะได้มีโต๊ะเสมอ
  }
  f.art = [...(f.art || []), ...out].slice(0, 800); return out.length;
}
export function clearFurnish(f, r) { const x = new Set(insideRoom(f, r).filter(a => a.a)); if (x.size) f.art = f.art.filter(a => !x.has(a)); return x.size; }

/* ---------- ประตู ---------- */
const OPEN = ['garden', 'courtyard'];
/** ห้องที่วางแล้วแต่ยังไม่มีประตู */
export function doorless(doc, own = () => true) {
  return roomsOf(doc).filter(r => {
    if (!r.cells.length || !own(r) || OPEN.includes(r.key || r.type)) return false;
    const f = doc.floors.find(x => x.id === r.f); if (!f) return false; const set = new Set(r.cells);
    return !(f.art || []).some(a => doorish(a) && (a.e ? onRoom(set, a) : r.cells.some(c => { const [x, y] = xy(c); return a.p[0] > x * 10 - 5 && a.p[0] < x * 10 + 15 && a.p[1] > y * 10 - 5 && a.p[1] < y * 10 + 15; })));
  });
}
/** ใส่ประตู 1 บาน: ติดทางเดินก่อน แล้วห้องข้าง ๆ แล้วด้านนอก */
export function addDoor(doc, r) {
  const f = doc.floors.find(x => x.id === r.f), set = new Set(r.cells), occ = R.occupied(doc, f.id), walk = new Set([...f.halls, ...f.stairs.map(c => c.split(',', 2).join(','))]), E = [];
  for (const c of r.cells) { const [x, y] = xy(c); for (const [k, id] of [[key(x, y + 1), `${x},${y + 1},n`], [key(x, y - 1), `${x},${y},n`], [key(x + 1, y), `${x + 1},${y},w`], [key(x - 1, y), `${x},${y},w`]]) if (!set.has(k)) { const h = occ.get(k); E.push([walk.has(k) ? 0 : h ? (h.kind === 'walls' ? 3 : 1) : 2, id]); } }
  const top = Math.min(...E.map(e => e[0])), L = E.filter(e => e[0] === top), [x, y, s] = L[Math.floor(L.length / 2)][1].split(','), flat = s === 'n';
  f.art = [...(f.art || []), { id: R.nid(), k: 's', m: 'door', p: flat ? [+x * 10 + 5, +y * 10] : [+x * 10, +y * 10 + 5], w: 10, r: flat ? (set.has(key(+x, +y)) ? 180 : 0) : set.has(key(+x, +y)) ? 90 : 270, o: 1, e: 1 }]; // บานเปิดเข้าในห้อง
}

/* ---------- รายการที่ต้องแก้ ---------- */
/** [{ t, bad, tab, id }] ของสมาชิกคนหนึ่ง กดแล้วไปที่ห้องหรือแท็บนั้น */
export function attention(doc, mid) {
  const own = r => r.o === mid, me = doc.members.find(m => m.id === mid), L = R.problems(doc, mid).map(p => ({ t: p.t, bad: !!p.bad, id: p.id, tab: p.id && /วาดเกิน/.test(p.t) ? 'plan' : 'rooms' }));
  const add = (t, tab, id = '', bad = false) => L.push({ t, tab, id, bad }), names = a => a.slice(0, 4).map(nameOf).join(', ') + (a.length > 4 ? ` และอีก ${a.length - 4} ห้อง` : '');
  const p = PLACE[doc.place]; if (doc.founder === mid && (!p || (doc.kind === 'mobile' && !p.port))) add('ยังไม่ได้เลือกที่ตั้ง', 'set', '', true);
  if (me.hold) add('Bastion turn รอให้เลือกผลเหตุการณ์ผีสิง', 'turn', '', true);
  if ((me.pend || []).length) add('มีเหตุการณ์ผีสิงรอให้เลือก', 'turn', '', true);
  for (const s of doc.specials.filter(own)) if (s.curse) add(`${nameOf(s)}: Hireling ต้องคำสาป`, 'rooms', s.id);
  const slot = R.slots(me.level) - doc.specials.filter(own).length; if (slot > 0) add(`เลือก Special Facility ได้อีก ${slot} ห้อง`, 'rooms');
  const free = ['cramped', 'roomy'].filter(z => !doc.basics.some(b => own(b) && b.free === z)); if (free.length) add(`ยังไม่ได้เลือก Basic Facility ฟรี ${free.length} ห้อง`, 'rooms');
  const off = roomsOf(doc).filter(r => own(r) && !r.cells.length && !(r.key && ROOM[r.key].noplan)); if (off.length) add(`ยังไม่ได้วางลงผัง: ${names(off)}`, 'plan', off[0].id);
  const shut = doorless(doc, own); if (shut.length) add(`ยังไม่มีประตู: ${names(shut)}`, 'plan', shut[0].id);
  return L.sort((a, b) => b.bad - a.bad);
}
export const wallState = doc => (!doc.walls.length ? '' : enclosed(doc) ? 'กำแพงป้องกันล้อมฐานครบแล้ว' : 'กำแพงป้องกันยังไม่ล้อมครบ ถ้าล้อมครบจะเสีย Defender น้อยลงเมื่อฐานถูกโจมตี');
