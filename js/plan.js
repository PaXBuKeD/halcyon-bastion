// วาดผังห้องเป็น SVG (สีและเส้นใส่ในตัว เพื่อให้บันทึกเป็นภาพได้) ผังไม่มีขอบ พิกัดติดลบได้
import { TILES, tileMap } from './tiles.js';
import { ROOM } from './rooms.js';
import { openFloor, openShapes, built } from './floor.js';
import { isRoof, roofSvg } from './roof.js';
import { ROOFTOP } from './stamps.js';
import { basicName, roomName, isHaunted } from './rules.js';
import { C, U, DEFS, CARVE, under, over, boxOf, path, sharedFor, isShared, isEarth, groundOf } from './art.js';

export const KIND = { Craft: '#d9793d', Empower: '#9a78dd', Harvest: '#62a552', Recruit: '#cf5656', Research: '#4690cf', Trade: '#c99f24' };
export const BASE = '#8fa5a4', PAPER = '#e4ebe6', INK = '#1b3038';
export const hue = r => (r.key ? KIND[ROOM[r.key].kinds[0]] || BASE : BASE);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const xy = c => c.split(',').map(Number);

/** ขอบเขตที่มีของวาดอยู่ เผื่อขอบ 1 ช่อง */
export function bounds(doc, f) {
  let b = null;
  const add = (x0, y0, x1, y1) => { b = b ? [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1)] : [x0, y0, x1, y1]; };
  const cell = c => { const [x, y] = c.split(',', 2).map(Number); add(x, y, x + 1, y + 1); };
  for (const r of [...doc.basics, ...doc.specials]) if (r.f === f.id) r.cells.forEach(cell);
  for (const w of doc.walls) if (w.f === f.id) cell(w.c);
  f.halls.forEach(cell); f.stairs.forEach(cell);
  for (const a of [...(f.art || []), ...sharedFor(doc, f)]) { const q = boxOf(a).map(n => n / 10), e = a.s ? Math.min(4, Math.max(q[2] - q[0], q[3] - q[1]) * 0.07) : 0; add(q[0] - e, q[1] - e, q[2] + e, q[3] + e); } // เส้นโค้งล้นจุดที่วาดเล็กน้อย
  return b && [b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1];
}
/** กรอบที่เล็กที่สุดที่ครอบของทุกชั้น (ต้นไม้หรือเส้นที่ยื่นออกไปไม่ถึงครึ่งช่องไม่นับ) null = ผังว่าง / pad = เว้นขอบให้สิ่งก่อสร้าง */
export function used(doc, floors = doc.floors, pad = 0, land = true) {
  let b = null; const add = (x0, y0, x1, y1) => { b = b ? [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1)] : [x0, y0, x1, y1]; }, ids = new Set(floors.map(f => f.id));
  const cell = c => { const [x, y] = c.split(',', 2).map(Number); add(x - pad, y - pad, x + 1 + pad, y + 1 + pad); };
  for (const r of [...doc.basics, ...doc.specials]) if (ids.has(r.f)) r.cells.forEach(cell); for (const w of doc.walls) if (ids.has(w.f)) cell(w.c);
  for (const f of floors) { f.halls.forEach(cell); f.stairs.forEach(cell); for (const a of f.art || []) { if (!land && a.k === 'c') continue; const q = boxOf(a).map(n => n / 10), k = a.k === 'c' ? 0 : a.k === 't' ? Math.max(0, (q[2] - q[0]) / 2 - 0.5) : Math.min(0.6, (q[2] - q[0]) / 2, (q[3] - q[1]) / 2); add(Math.floor(q[0] + k + 0.01), Math.floor(q[1] + k + 0.01), Math.ceil(q[2] - k - 0.01), Math.ceil(q[3] - k - 0.01)); } }
  return b;
}
export const BLANK = [0, 0, 24, 16];
/** ขอบแผ่นผัง ใช้ร่วมกันทุกชั้น เก็บเป็น fr ของชั้นพื้นดิน ไม่มีวันเล็กกว่าของที่วาด */
export function frameOf(doc) {
  const fr = groundOf(doc).fr, b = used(doc, doc.floors, fr ? 0 : 1); if (!fr) return b || [...BLANK];
  return b ? [Math.min(fr[0], b[0]), Math.min(fr[1], b[1]), Math.max(fr[2], b[2]), Math.max(fr[3], b[3])] : [...fr];
}
function label(r, name) {
  const pts = r.cells.map(xy), cx = pts.reduce((s, p) => s + p[0], 0) / pts.length + 0.5, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length + 0.5;
  const w = Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])) + 1;
  const max = Math.max(5, Math.floor(w * 3.1)), lines = [];
  for (const word of name.split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && (lines[last] + ' ' + word).length <= max) lines[last] += ' ' + word; else lines.push(word);
  }
  const long = Math.max(...lines.map(l => l.length)), fs = Math.min(C * 0.56, (w * C * 0.88) / (long * 0.6)), show = lines.slice(0, 4);
  return show.map((l, i) => `<text x="${cx * C}" y="${(cy * C + (i - (show.length - 1) / 2) * fs * 1.12 + fs * 0.35).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" font-weight="600" fill="${INK}" stroke="${PAPER}" stroke-width="3" stroke-opacity=".6" paint-order="stroke" font-family="'IBM Plex Sans Thai','Noto Sans Thai',sans-serif">${esc(l)}</text>`).join('');
}
/** บันได: ลูกศรชี้ทางที่เดินจากชั้นนี้ (way: up สีส้ม, down สีน้ำเงินชี้กลับทาง, both หัวลูกศรสองข้าง) tag = ป้ายที่โคนลูกศร */
const TURN = { n: 0, e: 90, s: 180, w: 270 }, STEP = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const UPC = '#a5620c', DOWNC = '#155f9c';
function stair(c, way = 'up', tag = '') {
  const [x, y, d] = c.split(','), g = `<g transform="translate(${(+x + 0.5) * C} ${(+y + 0.5) * C})`, col = way === 'down' ? DOWNC : way === 'both' ? INK : UPC;
  const bg = `<rect x="${-C / 2}" y="${-C / 2}" width="${C}" height="${C}" fill="#c3d0ca"/>`;
  const text = (tx, ty) => (tag ? `<text x="${tx}" y="${ty + 3}" font-size="8.5" font-weight="700" text-anchor="middle" fill="${col}" stroke="${PAPER}" stroke-width="3" paint-order="stroke" font-family="'IBM Plex Sans Thai','Noto Sans Thai',sans-serif">${tag}</text>` : '');
  if (d === 'c') return `${g}">${bg}<circle r="${C * 0.46}" fill="#d7e0dc" stroke="${INK}" stroke-width="1.6"/>${Array.from({ length: 10 }, (_, i) => `<path d="M0 0L${(C * 0.46 * Math.cos(i * 0.628)).toFixed(1)} ${(C * 0.46 * Math.sin(i * 0.628)).toFixed(1)}" stroke="#5d7472" stroke-width="1.2"/>`).join('')}<circle r="${C * 0.1}" fill="${INK}"/>${text(0, 7)}</g>`;
  const deg = ((TURN[d] || 0) + (way === 'down' ? 180 : 0)) % 360, r = (deg * Math.PI) / 180, tail = C * (tag ? 0.06 : 0.32), head = y0 => `M${-C * 0.16} ${y0 + Math.sign(-y0) * C * 0.2}L0 ${y0}L${C * 0.16} ${y0 + Math.sign(-y0) * C * 0.2}`;
  const arrow = way === 'both' ? tag ? '' : `M0 ${-C * 0.34}V${C * 0.34}${head(-C * 0.34)}${head(C * 0.34)}` : `M0 ${tail}V${-C * 0.34}${head(-C * 0.34)}`;
  return `${g}">${bg}<g transform="rotate(${deg})"><path d="${[-0.3, -0.1, 0.1, 0.3].map(t => `M${-C / 2} ${t * C}H${C / 2}`).join('')}" stroke="#5d7472" stroke-width="1.2"/><path d="M${-C / 2} ${-C / 2}V${C / 2}M${C / 2} ${-C / 2}V${C / 2}" stroke="${INK}" stroke-width="1.6"/><path d="${arrow}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g>${way === 'both' ? text(0, 0) : text(-Math.sin(r) * C * 0.3, Math.cos(r) * C * 0.32)}</g>`;
}
/** บันไดทุกช่องของชั้นหนึ่ง: ดูจากชั้นข้าง ๆ ว่าขึ้นหรือลง */
function stairs(doc, f) {
  const i = doc.floors.indexOf(f), [up, dn] = [doc.floors[i + 1], doc.floors[i - 1]].map(g => new Set(g ? g.stairs : [])), here = new Set(f.stairs);
  return f.stairs.map(c => {
    const [x, y, d] = c.split(','), u = up.has(c), n = dn.has(c), way = u && n ? 'both' : n ? 'down' : 'up', S = STEP[d], k = way === 'down' ? 1 : -1;
    const at = (dx, dy) => here.has(`${+x + dx},${+y + dy},${d}`); // ป้ายอยู่ช่องโคนลูกศร ช่องเดียวต่อบันไดหนึ่งชุด
    const first = S ? !at(S[0] * k, S[1] * k) && !at(-Math.abs(S[1]), -Math.abs(S[0])) : !at(-1, 0) && !at(0, -1);
    return stair(c, way, first && (u || n) ? (u && n ? 'ขึ้น/ลง' : u ? 'ขึ้น' : 'ลง') : '');
  });
}
/** ชั้นนี้มีของของตัวเองไหม (ไม่นับของที่ตามมาจากชั้นอื่น) */
export const drawn = (doc, f) => !!((f.art || []).length || f.halls.length || f.stairs.length || [...doc.basics, ...doc.specials].some(r => r.f === f.id && r.cells.length) || doc.walls.some(w => w.f === f.id));
/** ชั้นที่ใช้เป็นภาพหน้าปก: ชั้นพื้นดินก่อน */
export const front = doc => [groundOf(doc), ...doc.floors].find(f => drawn(doc, f));
const squares = cs => cs.map(c => { const [x, y] = c.split(',', 2).map(Number); return `M${x * C} ${y * C}h${C}v${C}h${-C}z`; }).join('');
/** พื้นที่ปูไว้ (ทางเดิน ลาน) เฉพาะช่องใน cells */
function pave(f, cells = f.halls) {
  const o = [], T = tileMap(f), by = {}; for (const c of cells) { const m = T.get(c); if (m && TILES[m]) (by[m] = by[m] || []).push(c); }
  for (const c of cells) { const [x, y] = xy(c); if (!TILES[T.get(c)]) { o.push(`<rect x="${x * C}" y="${y * C}" width="${C + 0.5}" height="${C + 0.5}" fill="#cfd9d2"/><circle cx="${(x + 0.5) * C}" cy="${(y + 0.5) * C}" r="${C * 0.07}" fill="#8a9c98"/>`); } }
  for (const [m, cs] of Object.entries(by)) o.push(`<path d="${squares(cs)}" fill="url(#t-${m})" stroke="url(#t-${m})" stroke-width=".6"/>`);
  if (T.size) { const H = new Set([...f.halls, ...f.stairs.map(c => c.split(',', 2).join(','))]), e = []; for (const c of cells) { const [x, y] = xy(c), m = T.get(c) || '', d = k => H.has(k) && (T.get(k) || '') === m; if (!d(`${x},${y - 1}`)) e.push(`M${x * C} ${y * C}h${C}`); if (!d(`${x},${y + 1}`)) e.push(`M${x * C} ${(y + 1) * C}h${C}`); if (!d(`${x - 1},${y}`)) e.push(`M${x * C} ${y * C}v${C}`); if (!d(`${x + 1},${y}`)) e.push(`M${(x + 1) * C} ${y * C}v${C}`); } o.push(`<path d="${e.join('')}" fill="none" stroke="#33251a" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="square"/>`); } // ขอบบาง ๆ ให้ลายดูเป็นผืน
  return o.join('');
}
/** พื้นและขอบของห้อง */
function roomsSvg(rooms, sel = '') {
  const o = [], L = (a, b, c, d, w, col, x = '') => o.push(`<line x1="${a * C}" y1="${b * C}" x2="${c * C}" y2="${d * C}" stroke="${col}" stroke-width="${w}" ${x}/>`);
  for (const r of rooms) {
    const set = new Set(r.cells), col = hue(r), on = r.id === sel, tx = !r.key && TILES[r.tx] && r.tx;
    if (tx) o.push(`<path d="${squares(r.cells)}" fill="${PAPER}"/><path d="${squares(r.cells)}" fill="url(#t-${tx})" stroke="url(#t-${tx})" stroke-width=".6"/>${on ? `<path d="${squares(r.cells)}" fill="#7ad3e6" fill-opacity=".14"/>` : ''}`);
    else for (const c of r.cells) { const [x, y] = xy(c), at = `x="${x * C}" y="${y * C}" width="${C + 0.5}" height="${C + 0.5}"`; o.push(`<rect ${at} fill="${PAPER}"/><rect ${at} fill="${col}" fill-opacity="${on ? 0.62 : r.key ? 0.42 : 0.3}"/>`); }
    for (const c of r.cells) {
      const [x, y] = xy(c), w = on ? 4 : 2.6, ink = on ? '#0c5a6d' : INK, cap = 'stroke-linecap="square"';
      if (!set.has(`${x},${y - 1}`)) L(x, y, x + 1, y, w, ink, cap);
      if (!set.has(`${x},${y + 1}`)) L(x, y + 1, x + 1, y + 1, w, ink, cap);
      if (!set.has(`${x - 1},${y}`)) L(x, y, x, y + 1, w, ink, cap);
      if (!set.has(`${x + 1},${y}`)) L(x + 1, y, x + 1, y + 1, w, ink, cap);
    }
    if (r.key && isHaunted(r)) { const [x, y] = xy(r.cells[0]); o.push(`<text x="${(x + 0.5) * C}" y="${(y + 0.78) * C}" font-size="${C * 0.7}" text-anchor="middle">👻</text>`); }
  }
  return o.join('');
}
/** ห้องที่เลือกให้ชั้นบนมองเห็น (floor.up = รหัสห้อง) เช่น โถงใต้ชั้นลอย */
export const seenAbove = (doc, r) => doc.floors.some(g => g.up && g.up.includes(r.id));
/** ห้องของชั้นล่างที่มองลงไปเห็นจากชั้นนี้ พร้อมประตูและของในห้อง ส่วนที่มีชั้นอื่นคั่นอยู่มองไม่เห็น */
function below(doc, f, labels) {
  const i = doc.floors.indexOf(f), o = [];
  doc.floors.slice(0, i).forEach((g, n) => {
    const all = [...doc.basics, ...doc.specials].filter(r => r.f === g.id && r.cells.length && seenAbove(doc, r)), H = g.look === 'all' ? g.halls : []; if (!all.length && !H.length) return;
    const shut = new Set(doc.floors.slice(n + 1, i).flatMap(m => [...built(doc, m)])), cells = [...all.flatMap(r => r.cells), ...H].filter(c => !shut.has(c)); if (!cells.length) return;
    const id = `up-${f.id}-${g.id}`, [top, text] = over((g.art || []).filter(a => !isTop(a) && !isShared(a)));
    o.push(`<clipPath id="${id}"><path d="${cells.map(c => { const [x, y] = xy(c); return `M${x * C - 6} ${y * C - 6}h${C + 12}v${C + 12}h${-C - 12}z`; }).join('')}"/></clipPath><g opacity=".6"><g clip-path="url(#${id})">${H.length ? pave(g, H) : ''}${roomsSvg(all)}${top}${text}</g>${labels ? all.filter(r => r.cells.some(c => !shut.has(c))).map(r => label(r, r.key ? roomName(r) : basicName(r))).join('') : ''}</g>`);
  });
  return o.join('');
}
/** หลังคาและของบนหลังคา อยู่บนสุดของชั้น */
export const isTop = a => isRoof(a) || (a.k === 's' && ROOFTOP.has(a.m));
export const hasRoof = doc => doc.floors.some(f => (f.art || []).some(isTop));
/** how: see โปร่งให้เห็นห้อง / full ทึบ / off ซ่อน */
function roofs(art, how) { if (how === 'off') return ''; const A = art.filter(isRoof), S = over(art.filter(a => a.k === 's' && ROOFTOP.has(a.m)))[0]; return A.map(a => roofSvg(a, how !== 'full')).join('') + (S && how !== 'full' ? `<g opacity=".55">${S}</g>` : S); }
/** เนื้อในของผังหนึ่งชั้น */
export function content(doc, f, { labels = true, sel = '', roof = 'see' } = {}) {
  const o = [], art = f.art || [], L = (a, b, c, d, w, col, x = '') => o.push(`<line x1="${a * C}" y1="${b * C}" x2="${c * C}" y2="${d * C}" stroke="${col}" stroke-width="${w}" ${x}/>`);
  const share = sharedFor(doc, f), earth = isEarth(doc, f);
  const solid = new Set([...doc.basics, ...doc.specials].filter(r => r.f === f.id).flatMap(r => r.cells).concat(doc.walls.filter(w => w.f === f.id).map(w => w.c)));
  // มองลงไปเห็นพื้นนอกบ้านและหลังคาของชั้นล่าง
  const low = f.b ? [] : doc.floors.slice(0, doc.floors.indexOf(f)).filter(g => !g.b), yard = low.map(g => under(openShapes(doc, g)) + pave(g, [...openFloor(doc, g)])).join('');
  if (share.length || yard) o.push(`<g opacity=".5">${under(share, solid)}${yard}${over(share.filter(a => !isTop(a))).join('')}</g>`);
  { const t = roof === 'off' ? '' : low.map(g => roofs(g.art || [], 'full')).join(''); if (t) o.push(`<g opacity=".7">${t}</g>`); }
  if (earth) { // ขอบโพรงที่ขุดในดิน
    const dug = [...f.halls, ...f.stairs, ...[...doc.basics, ...doc.specials].filter(r => r.f === f.id).flatMap(r => r.cells)];
    if (dug.length) o.push(`<path d="${squares(dug)}" fill="${CARVE}" stroke="${CARVE}" stroke-width="13" stroke-linejoin="round"/>`);
    for (const a of art) if (a.k === 'g' && a.m === 'rail') o.push(`<path d="${path({ ...a, z: 0 })}" fill="none" stroke="${CARVE}" stroke-width="${C * 1.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${path({ ...a, z: 0 })}" fill="none" stroke="#c4b8a5" stroke-width="${C * 2.1}" stroke-linecap="round" stroke-linejoin="round"/>`);
    for (const a of art) if (a.k === 'l' && a.f) o.push(`<path d="${path({ ...a, z: 1 })}" fill="${CARVE}" stroke="${CARVE}" stroke-width="15" stroke-linejoin="round"/>`);
  }
  const down = below(doc, f, labels); if (down) o.push(under(art.filter(a => a.k !== 'l'), solid), down, under(art.filter(a => a.k === 'l'), solid)); else o.push(under(art, solid));
  o.push(pave(f));
  o.push(...stairs(doc, f));
  const rooms = [...doc.basics, ...doc.specials].filter(r => r.f === f.id && r.cells.length);
  o.push(roomsSvg(rooms, sel));
  for (const w of doc.walls.filter(v => v.f === f.id)) { const [x, y] = xy(w.c); o.push(`<rect x="${x * C}" y="${y * C}" width="${C + 0.5}" height="${C + 0.5}" fill="#4a5d63"/><rect x="${(x + 0.22) * C}" y="${(y + 0.22) * C}" width="${C * 0.56}" height="${C * 0.56}" fill="#74888d"/>`); }
  for (const d of f.doors) {
    const [x, y, s] = d.split(','), X = +x, Y = +y;
    if (s === 'n') { L(X + 0.2, Y, X + 0.8, Y, 6, PAPER); L(X + 0.2, Y, X + 0.8, Y, 3, '#b87414'); } else { L(X, Y + 0.2, X, Y + 0.8, 6, PAPER); L(X, Y + 0.2, X, Y + 0.8, 3, '#b87414'); }
  }
  const [top, text] = over(art.filter(a => !isTop(a)));
  o.push(top); o.push(roofs(art, roof)); if (labels) for (const r of rooms) o.push(label(r, r.key ? roomName(r) : basicName(r)));
  o.push(text); return o.join('');
}
/** ชั้นล่างแบบเส้นพิมพ์เขียว วางทับบนชั้นปัจจุบันเพื่อเทียบตำแหน่ง */
export function blueprint(doc, f, { dark = false } = {}) {
  const o = [], B = dark ? '#d8f1ff' : '#1673b8', RIM = dark ? '#2b3b45' : PAPER, rooms = [...doc.basics, ...doc.specials].filter(r => r.f === f.id && r.cells.length);
  const edges = cs => { const s = new Set(cs); return cs.map(c => { const [x, y] = xy(c); return (s.has(`${x},${y - 1}`) ? '' : `M${x * C} ${y * C}h${C}`) + (s.has(`${x},${y + 1}`) ? '' : `M${x * C} ${(y + 1) * C}h${C}`) + (s.has(`${x - 1},${y}`) ? '' : `M${x * C} ${y * C}v${C}`) + (s.has(`${x + 1},${y}`) ? '' : `M${(x + 1) * C} ${y * C}v${C}`); }).join(''); };
  for (const r of rooms) o.push(`<path d="${squares(r.cells)}" fill="${B}" fill-opacity=".09"/><path d="${edges(r.cells)}" fill="none" stroke="${B}" stroke-width="2" stroke-dasharray="6 4"/>`);
  if (f.halls.length) o.push(`<path d="${edges(f.halls)}" fill="none" stroke="${B}" stroke-width="1.2" stroke-dasharray="2 4"/>`);
  const walls = doc.walls.filter(w => w.f === f.id).map(w => w.c); if (walls.length) o.push(`<path d="${edges(walls)}" fill="${B}" fill-opacity=".15" stroke="${B}" stroke-width="1.6"/>`);
  // แนวน้ำบนดิน จะได้รู้ว่าขุดอยู่ใต้ทะเลสาบหรือไม่
  if (dark) for (const a of f.art || []) if ((a.k === 'g' || a.k === 'c') && ['water', 'deep'].includes(a.m)) o.push(`<path d="${path(a)}" fill="${a.z || a.k === 'c' ? '#5fc0e6' : 'none'}" stroke="#5fc0e6" stroke-width="${a.z || a.k === 'c' ? 0 : a.w * U}" stroke-linecap="round" stroke-linejoin="round" opacity=".28"/>`);
  for (const a of f.art || []) if (a.k === 'l' && a.m !== 'none') o.push(`<path d="${path(a)}" fill="none" stroke="${B}" stroke-width="2.4" stroke-dasharray="6 4"/>`);
  o.push(`<g opacity=".55">${stairs(doc, f).join('')}</g>`);
  for (const r of rooms) { // ชื่อห้องชั้นล่างอยู่มุมบนซ้าย ไม่ทับชื่อห้องชั้นบนที่อยู่กลางห้อง
    const P = r.cells.map(xy), y = Math.min(...P.map(q => q[1])), x = Math.min(...P.filter(q => q[1] === y).map(q => q[0]));
    o.push(`<text x="${(x + 0.18) * C}" y="${(y + 0.52) * C}" font-size="${C * 0.38}" font-weight="600" fill="${B}" stroke="${RIM}" stroke-width="3" stroke-opacity=".7" paint-order="stroke" font-family="'IBM Plex Sans Thai','Noto Sans Thai',sans-serif">${esc(r.key ? roomName(r) : basicName(r))}</text>`);
  }
  return `<g opacity=".75">${o.join('')}</g>`;
}
/** ภาพนิ่งของชั้นหนึ่ง ตัดเฉพาะส่วนที่มีของ */
export function planSvg(doc, f, { labels = true, attrs = '', ratio = 0, scale = 1, roof = 'see' } = {}) {
  let [x0, y0, x1, y1] = frameOf(doc);
  if (ratio) { // ขยายกรอบให้ได้สัดส่วนของการ์ด
    let w = Math.max(9, x1 - x0), h = Math.max(6, y1 - y0);
    if (w / h < ratio) w = h * ratio; else h = w / ratio;
    x0 = (x0 + x1 - w) / 2; y0 = (y0 + y1 - h) / 2; x1 = x0 + w; y1 = y0 + h;
  }
  const W = (x1 - x0) * C, H = (y1 - y0) * C, at = `x="${x0 * C}" y="${y0 * C}" width="${W}" height="${H}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 * C} ${y0 * C} ${W} ${H}" width="${W * scale}" height="${H * scale}" ${attrs}>${DEFS}<rect ${at} fill="${isEarth(doc, f) ? 'url(#earth)' : PAPER}"/><rect ${at} fill="url(#grid)" opacity="${isEarth(doc, f) ? 0.3 : 1}"/>${content(doc, f, { labels, roof })}</svg>`;
}
/** รวมทุกชั้นเป็นภาพ PNG เดียว สำหรับแนบใน Discord */
export async function planPng(doc, roof = 'see') {
  const fs = doc.floors.filter(f => drawn(doc, f)).reverse(), imgs = [];
  if (!fs.length) return null;
  const fr = frameOf(doc), big = Math.max(fr[2] - fr[0], fr[3] - fr[1]) * C, scale = Math.min(1.5, 3600 / big);
  for (const f of fs) {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(planSvg(doc, f, { scale, roof }));
    await img.decode(); imgs.push([f, img]);
  }
  const W = Math.max(...imgs.map(i => i[1].width), 480) + 48, H = 76 + imgs.reduce((s, i) => s + i[1].height + 56, 0);
  const k = Math.min(1, Math.sqrt(16e6 / (W * H)), 16000 / H), cv = document.createElement('canvas'); cv.width = Math.floor(W * k); cv.height = Math.floor(H * k); // Safari บน iPhone ทำภาพเกิน 16 ล้านพิกเซลไม่ได้
  const g = cv.getContext('2d'); g.scale(k, k); g.fillStyle = '#15100c'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e8893a'; g.font = '30px Chonburi, serif'; g.fillText(doc.name, 24, 48, W - 48);
  let y = 76;
  for (const [f, img] of imgs) { g.fillStyle = '#f3e9d9'; g.font = '600 18px "IBM Plex Sans Thai", sans-serif'; g.fillText(f.name, 24, y + 20); g.drawImage(img, 24, y + 32); y += img.height + 56; }
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
/** ภาพ PNG แยกชั้นสำหรับหัวโพสต์ใน Discord: ชั้นพื้นดินก่อน สูงสุด 6 ชั้น */
export async function floorPngs(doc) {
  const top = front(doc), out = []; if (!top) return out;
  for (const f of [top, ...doc.floors.filter(x => x !== top && drawn(doc, x))].slice(0, 6)) {
    const b = frameOf(doc), side = Math.max(b[2] - b[0], b[3] - b[1]) * C, img = new Image();
    for (let max = 1600; max >= 700; max *= 0.7) {
      const s = planSvg(doc, f, { scale: Math.min(1.5, max / side) }); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; cv.getContext('2d').drawImage(img, 0, 0);
      const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (blob && blob.size < 1.4e6) { out.push([f.name, blob]); break; }
    }
  }
  return out;
}
