// ภาพวาดฟรีบนผัง: เส้น รูปทรง พื้นที่ธรรมชาติ ของตกแต่ง และข้อความ (ไม่มีผลทางกฎ ไม่คิด GP)
// หน่วยของพิกัดคือ 1/10 ช่อง
//   k 'l' เส้น/รูปทรง { m แบบเส้น, p จุด, z ปิดรูป, s โค้ง, f พื้น }   k 'g' พื้นที่ { m, p, w ความกว้าง, z ถมทั้งรูป }
//   k 'c' พื้นที่แบบลงช่อง (ดู land.js) ใช้แทน k 'g' ที่เป็นพู่กันอิสระ
//   k 's' ของตกแต่ง { m, p จุดกลาง, w ขนาด, r องศา } ประตูหน้าต่างดู open.js                k 't' ข้อความ { p, w ขนาด, t }
import { cellsOf, landBox, landMap, outline } from './land.js';
import { TILE_DEFS } from './tiles.js';
export const C = 28, U = C / 10;
const INK = '#1b3038';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---------- แบบเส้น ---------- */
export const LINES = {
  wall: ['กำแพงบ้าน', '#33464d', 0.26], thin: ['ผนังบาง', '#33464d', 0.12], wood: ['ไม้', '#8a5a2e', 0.26], metal: ['เหล็ก', '#64798a', 0.3],
  brass: ['ทองเหลือง', '#b98328', 0.2], fence: ['รั้ว', '#7a5b3a', 0.1], rope: ['เชือก', '#a08450', 0.1], dash: ['เส้นประ', '#4d666b', 0.09],
};
export const FILLS = { '': ['ไม่มีพื้น'], wood: ['พื้นไม้'], stone: ['พื้นหิน'], metal: ['พื้นเหล็ก'], canvas: ['ผ้าใบ'], plain: ['พื้นเรียบ'] };
// [ชื่อ, สีพื้น, สีขอบ, สีแถบด้านในริมขอบ (ถ้ามี)] โทนสีน้ำจาง ๆ ให้ห้องเด่นกว่าพื้น
export const GROUND = {
  grass: ['หญ้า', '#d5e0bd', '#9db07c'], forest: ['ป่า', '#b3c99f', '#6f8f62'], water: ['น้ำ', '#bfdae2', '#6b9bae', '#d9eaee'], deep: ['น้ำลึก', '#9cc2d0', '#4f8299', '#b9d6df'], marsh: ['บึง', '#c6d1b0', '#84967a', '#d3dcc2'],
  road: ['ทาง', '#e0d0b2', '#b59a72'], sand: ['ทราย', '#eee2c0', '#c9b27c'], rock: ['หิน', '#d0d4d0', '#949c99'], snow: ['หิมะ', '#f7fafb', '#b9cad1', '#e6eff2'], lava: ['ลาวา', '#eba67c', '#9c4a2c', '#f6cd8e'], cloud: ['เมฆ', '#edf3f6', '#b3c4cd', '#fbfdfd'], rail: ['รางรถไฟ', '', ''],
  cave: ['โพรงถ้ำ', '#d9d0c0', '#54483c'], moss: ['ตะไคร่เรืองแสง', '#a9d9c4', '#5a9a83', '#c8ecdc'],
};
/* ลายพื้น: โปรยลงแผ่น 5 × 5 ช่อง ต่อกันได้ไม่เห็นรอย ห่าง ๆ ไม่ให้แย่งสายตา */
const TILE = C * 5;
function scatter(seed, n, gap, draw) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, P = []; let out = '';
  for (let t = 0; t < n * 60 && P.length < n; t++) {
    const x = rnd() * TILE, y = rnd() * TILE, far = P.every(q => { const dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y); return Math.hypot(Math.min(dx, TILE - dx), Math.min(dy, TILE - dy)) >= gap; });
    if (far) P.push([x, y, rnd(), rnd()]);
  }
  P.sort((a, b) => a[1] - b[1]); // ของที่อยู่ล่างบังของที่อยู่บน
  for (const [x, y, a, b] of P) for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) if (x + dx > -26 && x + dx < TILE + 26 && y + dy > -26 && y + dy < TILE + 26) out += `<g transform="translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)})">${draw(a, b)}</g>`;
  return out;
}
const pen = (c, w = 1.2) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const n1 = v => v.toFixed(1);
const wave = c => (a, b) => { const l = 5 + a * 4; return `<path d="M${n1(-l)} 0q${n1(l / 2)} -3 ${n1(l)} 0t${n1(l)} 0${b > 0.6 ? `M${n1(-l + 5)} 4.5q${n1(l / 3)} -2.4 ${n1(l * 0.66)} 0` : ''}" ${pen(c, 1.3)}/>`; };
const tuft = (c, k = 1) => (a, b) => `<path transform="scale(${n1(k * (0.8 + a * 0.45))})" d="M-3 0Q-3.4 -3 -5 -4.6M0 0V${n1(-6 - b * 1.5)}M3 0Q3.4 -3 5 -4.6" ${pen(c, 1.15)}/>`;
const crown = (a, b) => { const r = 8 + a * 3.6; return `<ellipse cx="1.2" cy="2.6" rx="${n1(r)}" ry="${n1(r * 0.94)}" fill="#6f8f62" opacity=".35"/><path d="${Array.from({ length: 9 }, (_, i) => { const t = (i * Math.PI * 2) / 9 + b * 2, u = t + Math.PI * 2 / 9, m = (t + u) / 2, p = (q, k) => `${n1(Math.cos(q) * r * k)} ${n1(Math.sin(q) * r * k)}`; return `${i ? '' : 'M' + p(t, 0.93)}Q${p(m, 1.22)} ${p(u, 0.93)}`; }).join('')}Z" fill="${b > 0.5 ? '#9bb989' : '#8fb07e'}" stroke="#688a5b" stroke-width="1"/><path d="M${n1(-r * 0.45)} ${n1(-r * 0.2)}q${n1(r * 0.2)} ${n1(-r * 0.4)} ${n1(r * 0.6)} ${n1(-r * 0.32)}" ${pen('#c3d8b3', 1.3)}/>`; };
const PAT = {
  grass: scatter(11, 13, 26, tuft('#93a972')), forest: scatter(29, 52, 15, crown),
  water: scatter(7, 12, 28, wave('#82adbd')), deep: scatter(19, 15, 25, wave('#6698ad')),
  marsh: scatter(5, 6, 40, (a, b) => `<ellipse rx="${n1(8 + a * 5)}" ry="${n1(3.4 + b * 2)}" fill="#b7cdd0" stroke="#8ea9a8" stroke-width=".9"/>`) + scatter(23, 13, 24, (a, b) => tuft('#73855f', 1.05)(a, b) + (b > 0.55 ? '<ellipse cy="-8" rx="1.4" ry="2.8" fill="#8a6a48"/>' : '')),
  road: scatter(31, 22, 18, (a, b) => (b > 0.4 ? `<ellipse rx="${n1(1.4 + a * 1.4)}" ry="${n1(0.9 + a)}" fill="#c9b18a"/>` : `<path d="M-4 0q4 ${n1(1 + a * 2)} 8 0" ${pen('#c9b18a', 1)}/>`)),
  sand: scatter(41, 46, 13, (a, b) => (b > 0.86 ? `<path d="M-7 0q3.5 -2.6 7 0t7 0" ${pen('#d3be8b', 1)}/>` : `<circle r="${n1(0.7 + a * 0.5)}" fill="#cbb57f"/>`)),
  rock: scatter(53, 11, 30, (a, b) => { const r = 5 + a * 4; return `<path transform="rotate(${Math.round(b * 90 - 45)})" d="M${n1(-r)} ${n1(r * 0.4)}L${n1(-r * 0.7)} ${n1(-r * 0.6)}L${n1(r * 0.2)} ${n1(-r * 0.8)}L${n1(r)} ${n1(-r * 0.1)}L${n1(r * 0.6)} ${n1(r * 0.6)}Z" fill="#dde0dc" stroke="#a3aaa6" stroke-width="1"/><path d="M${n1(-r * 0.3)} ${n1(-r * 0.3)}L${n1(r * 0.2)} ${n1(r * 0.2)}" ${pen('#a3aaa6', 0.9)}/>`; }) + scatter(61, 14, 20, (a, b) => `<path d="M-3 0l${n1(3 + a * 3)} ${n1(b * 4 - 2)}" ${pen('#afb6b2', 1)}/>`),
  snow: scatter(67, 14, 25, (a, b) => (b > 0.5 ? `<path d="M${n1(-6 - a * 4)} 0q${n1(6 + a * 4)} -4 ${n1(12 + a * 8)} 0" ${pen('#d3e0e5', 1.3)}/>` : '<circle r="1.1" fill="#cddbe1"/>')),
  lava: scatter(71, 9, 32, (a, b) => { const r = 6 + a * 5; return `<path d="M${n1(-r)} 0L${n1(-r * 0.3)} ${n1(-r * 0.6)}L${n1(r * 0.8)} ${n1(-r * 0.4)}L${n1(r)} ${n1(r * 0.3)}L${n1(-r * 0.2)} ${n1(r * 0.6)}Z" fill="#a85a3c" stroke="#7d3a22" stroke-width="1"/>`; }) + scatter(73, 9, 28, wave('#f8d58c')),
  cloud: scatter(79, 8, 38, (a, b) => { const k = 0.8 + a * 0.5; return `<path transform="scale(${n1(k)})" d="M-11 3a4.5 4.5 0 0 1 3-7 6 6 0 0 1 11-1 4.6 4.6 0 0 1 7 8" ${pen('#c3d1d9', 1.2)}/>`; }),
  cave: scatter(83, 12, 28, (a, b) => (b > 0.45 ? `<path d="M-5 -1l4 ${n1(2 + a * 2)}l5 -2" ${pen('#b9ad99', 1.2)}/>` : `<circle r="${n1(1 + a)}" fill="#bfb39f"/>`)),
  moss: scatter(89, 13, 22, (a, b) => `<circle r="${n1(1.6 + a * 2)}" fill="#cdf3e1" stroke="#7dbda5" stroke-width=".8"/>`) + scatter(97, 9, 28, tuft('#5fa58c', 0.9)),
};
/** พื้นที่ที่ใช้บนดินและใต้ดิน */
export const SURFACE = ['grass', 'forest', 'water', 'deep', 'marsh', 'road', 'sand', 'rock', 'snow', 'lava', 'cloud', 'rail'], UNDER = ['cave', 'water', 'deep', 'moss', 'lava', 'rock', 'road', 'rail'];
const FPAT = {
  wood: [28, '#d9b98d', '<path d="M0 7H28M0 14H28M0 21H28M0 28H28M9 0V7M20 7V14M6 14V21M17 21V28" stroke="#b9945f" stroke-width="1"/>'],
  stone: [28, '#c9cfcd', '<path d="M0 14H28M0 28H28M10 0V14M22 14V28" stroke="#a4adab" stroke-width="1.2"/>'],
  metal: [28, '#b4c1c9', '<path d="M0 0H28V28" fill="none" stroke="#8c9ca6" stroke-width="1.2"/><circle cx="4" cy="4" r="1.3" fill="#80919b"/><circle cx="24" cy="24" r="1.3" fill="#80919b"/>'],
  canvas: [28, '#e9dcc0', '<path d="M0 0V28" stroke="#cbb88f" stroke-width="1.4"/>'],
  plain: [28, '#d5ded9', ''],
};
export const EARTH = '#8a7c6b', CARVE = '#54483c';
export const DEFS = `<defs><pattern id="earth" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${EARTH}"/><g fill="#7b6d5d"><path d="M8 12l6-4 6 5-4 6-7-1zM38 40l8-3 5 6-6 6-7-3z"/><circle cx="42" cy="12" r="3"/><circle cx="14" cy="44" r="4"/><circle cx="28" cy="28" r="2"/></g><g fill="#9a8c7a"><circle cx="30" cy="8" r="1.6"/><circle cx="52" cy="26" r="2"/><circle cx="26" cy="50" r="1.6"/><circle cx="5" cy="30" r="1.6"/></g></pattern>${Object.entries(PAT).map(([k, s]) => `<pattern id="g-${k}" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse"><rect width="${TILE}" height="${TILE}" fill="${GROUND[k][1]}"/>${s}</pattern>`).join('')}${Object.entries(FPAT).map(([k, [n, c, s]]) => `<pattern id="f-${k}" width="${n}" height="${n}" patternUnits="userSpaceOnUse"><rect width="${n}" height="${n}" fill="${c}"/>${s}</pattern>`).join('')}${TILE_DEFS}<pattern id="grid" width="${C * 5}" height="${C * 5}" patternUnits="userSpaceOnUse"><path d="${[1, 2, 3, 4].map(i => `M${i * C} 0V${C * 5}M0 ${i * C}H${C * 5}`).join('')}" stroke="#b9c9c4" stroke-width=".6"/><path d="M0 0V${C * 5}M0 0H${C * 5}" stroke="#a5b8b2" stroke-width="1.4"/></pattern></defs>`;

/* ---------- ของตกแต่ง (วาดในกรอบ -50..50) ---------- */
const o = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const star = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n, r = i % 2 ? r2 : r1; return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`; }).join(' ');
const circ = (r, f, x = 0, y = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const box = (x, y, w, h, f, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const ln = (d, c = INK, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const STAMPS = {
  tree: ['ต้นไม้', 18, `<path d="M0-46c14-4 24 6 25 14 14 2 22 14 18 26 6 12-2 26-15 28-4 13-19 20-30 14-14 6-28-2-30-14-13-4-19-17-13-29-5-13 4-26 17-27C-24-38-12-48 0-46z" fill="#6f9c5f" ${o}/><g fill="#8db97b"><circle cx="-12" cy="-16" r="11"/><circle cx="14" cy="-8" r="8"/><circle cx="-4" cy="14" r="8"/></g>`, 1],
  pine: ['ต้นสน', 16, `<polygon points="${star(9, 48, 30)}" fill="#4d7c5b" ${o}/><polygon points="${star(9, 27, 16)}" fill="#6c9d76"/>${circ(4, '#8a5a2e')}`, 1],
  bush: ['พุ่มไม้', 9, `<path d="M-40 6c-6-18 10-30 22-24 6-16 32-14 34 2 18-2 30 16 22 30-6 16-24 16-32 8-10 12-28 10-34-2-6 4-10-4-12-14z" fill="#8fb572" ${o}/>`, 1],
  flower: ['ดอกไม้', 7, `<g fill="#e08aa0" ${o}><circle cy="-22" r="16"/><circle cx="21" cy="-6" r="16"/><circle cx="13" cy="19" r="16"/><circle cx="-13" cy="19" r="16"/><circle cx="-21" cy="-6" r="16"/></g>${circ(11, '#f2cf5b')}`, 1],
  rock: ['ก้อนหิน', 11, `<path d="M-42 14l8-34 28-20 32 8 16 26-10 32-40 12z" fill="#aab1b0" ${o}/>${ln('M-34-20l24 12 36-8M-10-8l-6 40', '#7d8786')}`, 1],
  crystal: ['ผลึกมานา', 11, `<polygon points="0,-48 16,-18 10,40 -10,40 -16,-18" fill="#7ad3e6" ${o}/><polygon points="22,-8 34,8 26,40 14,40" fill="#a5e4f0" ${o}/><polygon points="-24,0 -14,40 -30,40 -36,14" fill="#58b9d0" ${o}/>`, 1],
  bed: ['เตียง', 18, box(-34, -48, 68, 96, '#cfa77a', 5) + box(-27, -42, 54, 22, '#fff', 6) + box(-30, -14, 60, 58, '#b9605a', 4)],
  table: ['โต๊ะ', 16, box(-46, -28, 92, 56, '#c08f5a', 5) + ln('M-46-9H46M-46 9H46', '#9c6d3c', 2)],
  round: ['โต๊ะกลม', 15, [0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${box(-9, -48, 18, 14, '#a8773f', 4)}</g>`).join('') + circ(30, '#c08f5a')],
  chair: ['เก้าอี้', 7, box(-32, -30, 64, 64, '#c08f5a', 8) + box(-36, -44, 72, 16, '#8a5a2e', 6)],
  shelf: ['ชั้นหนังสือ', 16, box(-48, -16, 96, 32, '#8a5a2e') + [-40, -28, -17, -4, 8, 21, 32].map((x, i) => `<rect x="${x}" y="-10" width="9" height="20" fill="${['#b9605a', '#4f8ea8', '#d6b13c', '#6f9c5f'][i % 4]}"/>`).join('')],
  chest: ['หีบ', 9, box(-44, -28, 88, 56, '#9c6532', 6) + ln('M-44-6H44M-22-28V28M22-28V28', '#e0a94a', 5) + box(-7, -12, 14, 14, '#e0a94a')],
  crate: ['ลัง', 9, box(-42, -42, 84, 84, '#c79b62') + ln('M-42-42L42 42M42-42L-42 42', '#8a5a2e', 5)],
  barrel: ['ถัง', 8, circ(42, '#a8733c') + circ(31, '#c08f5a') + ln('M-28-10H28M-28 10H28', '#8a5a2e')],
  hearth: ['เตาไฟ', 12, box(-46, -34, 92, 68, '#8d9796', 4) + `<path d="M-20 18c-12-20 8-24 4-44 20 8 34 28 22 44z" fill="#ee9340" ${o}/>`],
  anvil: ['ทั่ง', 10, `<path d="M-46-20H30l16 8-20 12H12v12l14 14h-50l14-14V0h-20z" fill="#64798a" ${o}/>`],
  gear: ['เฟือง', 12, `<polygon points="${star(12, 48, 37)}" fill="#cf9a3f" ${o}/>${circ(15, '#e4ebe6')}`],
  rug: ['พรม', 24, box(-48, -30, 96, 60, '#a34d57', 3) + `<rect x="-40" y="-22" width="80" height="44" fill="none" stroke="#e0a94a" stroke-width="3"/>`],
  well: ['บ่อน้ำ', 14, circ(46, '#aab1b0') + circ(30, '#4d8aa8')],
  fire: ['กองไฟ', 10, `<g fill="#8d9796" ${o}>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(38 * Math.cos(a / 57.3)).toFixed(0)}" cy="${(38 * Math.sin(a / 57.3)).toFixed(0)}" r="10"/>`).join('')}</g><path d="M-16 18c-10-18 8-22 4-42 20 8 32 28 20 42z" fill="#ee9340" ${o}/>`],
  lamp: ['โคมไฟ', 8, `<circle r="48" fill="#f7dc83" fill-opacity=".45"/>${circ(19, '#f2cf5b')}`],
  statue: ['รูปปั้น', 12, box(-40, -40, 80, 80, '#b5bdbb') + `<polygon points="${star(5, 32, 14)}" fill="#dfe5e3" ${o}/>`],
  mast: ['เสากระโดง', 24, ln('M0-48V48', '#8a5a2e', 7) + circ(13, '#c08f5a')],
  helm: ['พังงา', 12, ln('M0-48V48M-48 0H48M-34-34L34 34M34-34L-34 34', '#8a5a2e', 7) + `<circle r="30" fill="none" stroke="#a8733c" stroke-width="10"/>` + circ(9, '#e0a94a')],
  prop: ['ใบพัด', 18, `<g fill="#b98328" ${o}><ellipse cy="-26" rx="10" ry="22"/><ellipse cy="26" rx="10" ry="22"/><ellipse cx="-26" rx="22" ry="10"/><ellipse cx="26" rx="22" ry="10"/></g>${circ(10, '#64798a')}`],
  cannon: ['ปืนใหญ่', 14, box(-26, -22, 44, 44, '#8a5a2e', 4) + `<path d="M-34-12L46-8V8L-34 12a12 12 0 0 1 0-24z" fill="#4a5d63" ${o}/>`],
  anchor: ['สมอ', 12, `<circle cy="-36" r="9" fill="none" stroke="${INK}" stroke-width="7"/>${ln('M0-27V42M-20-14H20M-36 12c2 20 18 30 36 30s34-10 36-30', INK, 8)}`],
  boat: ['เรือเล็ก', 30, `<path d="M-48 0C-34-20 10-20 48 0 10 20-34 20-48 0z" fill="#c08f5a" ${o}/>${ln('M-20-13V13M6-13V13', '#8a5a2e', 6)}`],
  stalag: ['หินงอก', 12, `<polygon points="-22,40 -10,-44 6,40" fill="#a3988a" ${o}/><polygon points="2,40 18,-14 34,40" fill="#bdb2a3" ${o}/><polygon points="-42,40 -32,2 -20,40" fill="#bdb2a3" ${o}/>`, 1],
  mushroom: ['เห็ดเรืองแสง', 9, `<rect x="-9" y="0" width="18" height="40" rx="7" fill="#efe6d2" ${o}/><path d="M-42 6C-40-52 40-52 42 6z" fill="#7a8fe0" ${o}/><g fill="#d5e2ff"><circle cx="-16" cy="-14" r="6"/><circle cx="12" cy="-20" r="7"/><circle cx="24" cy="-4" r="4"/></g>`, 1],
  ore: ['สายแร่', 13, `<path d="M-44 12l10-34 30-18 34 10 14 26-14 32-40 12z" fill="#7d7468" ${o}/><g fill="#e0a94a" ${o}><polygon points="-18,-16 -6,-22 -2,-8 -14,-4"/><polygon points="10,-8 24,-12 24,4 12,6"/><polygon points="-10,14 4,10 6,24 -8,26"/></g>`, 1],
  torch: ['คบเพลิง', 8, `<circle r="48" fill="#f6b04e" fill-opacity=".35"/>${ln('M0 8V42', '#6d4726', 12)}<path d="M-13 12c-10-18 8-22 4-40 18 8 26 26 14 40z" fill="#ee9340" ${o}/>`],
  beam: ['คานค้ำยัน', 20, box(-48, -12, 96, 24, '#9c6d3c') + box(-46, -20, 16, 40, '#8a5a2e') + box(30, -20, 16, 40, '#8a5a2e')],
  cart: ['รถรางเหมือง', 14, box(-44, -28, 88, 56, '#64798a', 5) + box(-34, -18, 68, 36, '#4a4238', 3) + `<g fill="#e0a94a" ${o}><circle cx="-14" cy="-2" r="9"/><circle cx="6" cy="6" r="9"/><circle cx="18" cy="-6" r="8"/></g>`],
  ladder: ['บันไดลิง/ช่องลง', 10, box(-40, -44, 80, 88, '#27201a', 4) + ln('M-20-40V40M20-40V40', '#c08f5a', 7) + ln('M-20-26H20M-20-8H20M-20 10H20M-20 28H20', '#c08f5a', 6)],
  bars: ['ลูกกรง', 14, box(-48, -8, 96, 16, '#4a5d63') + [-36, -18, 0, 18, 36].map(x => circ(6, '#9fb0b8', x)).join('')],
  coffin: ['โลงศพ', 18, `<polygon points="-16,-48 16,-48 28,-22 14,48 -14,48 -28,-22" fill="#8a5a2e" ${o}/>${ln('M0-32V14M-12-18H12', '#e0a94a', 5)}`],
  chimney: ['ปล่องไฟ', 10, circ(40, '#64798a') + circ(25, '#27383f')],
};
export const PLANTS = Object.keys(STAMPS).filter(k => STAMPS[k][3]);

/* ---------- รูปทรงสำเร็จ (จุดในกรอบ 0..1) ---------- */
const ell = n => Array.from({ length: n }, (_, i) => [0.5 + 0.5 * Math.cos((i * 2 * Math.PI) / n), 0.5 + 0.5 * Math.sin((i * 2 * Math.PI) / n)]);
const bez = (a, b, c, d, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
export const SHAPES = {
  rect: ['สี่เหลี่ยม', [[0, 0], [1, 0], [1, 1], [0, 1]], [8, 6]],
  ellipse: ['วงกลม/วงรี', ell(32), [6, 6]],
  oct: ['หอแปดเหลี่ยม', [[0.3, 0], [0.7, 0], [1, 0.3], [1, 0.7], [0.7, 1], [0.3, 1], [0, 0.7], [0, 0.3]], [6, 6]],
  ell: ['บ้านรูปตัว L', [[0, 0], [0.45, 0], [0.45, 0.5], [1, 0.5], [1, 1], [0, 1]], [12, 10]],
  tee: ['บ้านรูปตัว T', [[0, 0], [1, 0], [1, 0.45], [0.68, 0.45], [0.68, 1], [0.32, 1], [0.32, 0.45], [0, 0.45]], [12, 10]],
  hull: ['เรือใบ', [[0, 0.22], ...bez([0.12, 0.04], [0.45, -0.04], [0.8, 0.02], [1, 0.5]), ...bez([1, 0.5], [0.8, 0.98], [0.45, 1.04], [0.12, 0.96]).slice(1), [0, 0.78]], [26, 9]],
  steam: ['เรือกลไฟ', [[0, 0.1], [0.16, 0.1], [0.16, 0], [0.34, 0], [0.34, 0.1], ...bez([0.6, 0.1], [0.8, 0.1], [0.94, 0.25], [1, 0.5], 8), ...bez([1, 0.5], [0.94, 0.75], [0.8, 0.9], [0.6, 0.9], 8).slice(1), [0.34, 0.9], [0.34, 1], [0.16, 1], [0.16, 0.9], [0, 0.9]], [28, 12]],
  airship: ['เรือเหาะ', [[0, 0.12], [0.1, 0.12], ...bez([0.16, 0.24], [0.35, -0.06], [0.88, -0.02], [1, 0.5], 14), ...bez([1, 0.5], [0.88, 1.02], [0.35, 1.06], [0.16, 0.76], 14).slice(1), [0.1, 0.88], [0, 0.88], [0.05, 0.5]], [32, 13]],
  wagon: ['ตู้รถไฟ', [[0, 0.35], [0.03, 0.35], [0.03, 0], [0.97, 0], [0.97, 0.35], [1, 0.35], [1, 0.65], [0.97, 0.65], [0.97, 1], [0.03, 1], [0.03, 0.65], [0, 0.65]], [18, 4]],
};
export const shapePts = (k, x, y, w, h) => SHAPES[k][1].flatMap(([a, b]) => [Math.round(x + a * w), Math.round(y + b * h)]);

/* ---------- ประตูและหน้าต่าง ---------- */
/* วาดตามความยาวจริง L (px) ผนังอยู่ที่ y = 0 ด้านที่เปิดออกคือ y ติดลบ จึงไม่ยืดตามขนาดเหมือนของตกแต่ง */
const LEAF = '#b87414', PLY = '#e4ebe6', GLASS = '#bfe5ef', n2 = v => +v.toFixed(1), bar = (x, y, w, h, f, x2 = '') => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${f}" ${x2}/>`;
const T = C * 0.42, edge = `stroke="${INK}" stroke-width="1.2"`, gap = (L, f = PLY) => bar(-L / 2, -T / 2, L, T, f), jamb = L => `<path d="M${n2(-L / 2)} ${n2(-T / 2)}v${n2(T)}M${n2(L / 2)} ${n2(-T / 2)}v${n2(T)}" stroke="${INK}" stroke-width="2" stroke-linecap="square"/>`;
const each = (L, step, fn) => { const n = Math.max(1, Math.round(L / step)); return Array.from({ length: n }, (_, i) => fn(-L / 2 + ((i + 0.5) * L) / n, L / n, i)).join(''); };
const swing = (x, l, s) => `<path d="M${n2(x)} 0V${n2(-l)}" stroke="${LEAF}" stroke-width="2.6" stroke-linecap="round"/><path d="M${n2(x)} ${n2(-l)}A${n2(l)} ${n2(l)} 0 0 ${s > 0 ? 1 : 0} ${n2(x + s * l)} 0" fill="none" stroke="${LEAF}" stroke-width="1" stroke-dasharray="3 2.5"/>`;
/** [ชื่อ, d ประตู / w หน้าต่าง, ความยาวเริ่มต้น (1/10 ช่อง), วาด(L)] */
export const OPEN = {
  door: ['ประตูเดี่ยว', 'd', 10, L => gap(L) + jamb(L) + swing(-L / 2 + 1, L - 2, 1)],
  ddoor: ['ประตูคู่', 'd', 20, L => gap(L) + jamb(L) + swing(-L / 2 + 1, L / 2 - 1.5, 1) + swing(L / 2 - 1, L / 2 - 1.5, -1)],
  slide: ['บานเลื่อน', 'd', 20, L => gap(L) + jamb(L) + bar(-L / 2 + 1, -3.6, L * 0.56, 3.2, LEAF, edge) + bar(L / 2 - 1 - L * 0.56, 0.4, L * 0.56, 3.2, LEAF, edge)],
  arch: ['ช่องเปิด', 'd', 10, L => gap(L) + jamb(L) + `<path d="M${n2(-L / 2)} ${n2(-T / 2)}h${n2(L)}M${n2(-L / 2)} ${n2(T / 2)}h${n2(L)}" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>`],
  gate: ['ประตูใหญ่', 'd', 20, L => gap(L) + bar(-L / 2, -4, L, 8, '#a8733c', edge) + each(L, 7, (x, w, i) => (i ? `<path d="M${n2(x - w / 2)} -4v8" stroke="#6b4522" stroke-width="1"/>` : '')) + `<path d="M0 -4v8" stroke="${INK}" stroke-width="2"/>` + [-1, 1].map(s => bar((s * L) / 2 - 4.5, -7.5, 9, 15, '#8d9796', edge)).join('')],
  grate: ['ลูกกรงเหล็ก', 'd', 10, L => gap(L) + jamb(L) + `<path d="M${n2(-L / 2)} 0h${n2(L)}" stroke="#64798a" stroke-width="2"/>` + each(L, 5.6, x => `<circle cx="${n2(x)}" r="2" fill="#64798a" stroke="${INK}" stroke-width=".9"/>`)],
  secret: ['ประตูลับ', 'd', 10, L => gap(L, '#52666d') + `<path d="M${n2(-L / 2)} ${n2(-T / 2)}h${n2(L)}M${n2(-L / 2)} ${n2(T / 2)}h${n2(L)}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="4 2.5"/><circle r="6.2" fill="${PLY}" ${edge}/><text y="3.4" font-size="9.5" font-weight="700" text-anchor="middle" fill="${INK}" font-family="sans-serif">S</text>`],
  window: ['หน้าต่าง', 'w', 10, L => gap(L) + bar(-L / 2, -3.6, L, 7.2, GLASS, edge) + `<path d="M${n2(-L / 2)} 0h${n2(L)}" stroke="${INK}" stroke-width="1"/>` + jamb(L)],
  shutter: ['บานเปิด', 'w', 10, L => gap(L) + bar(-L / 2, -3.6, L, 7.2, GLASS, edge) + jamb(L) + `<path d="M${n2(-L / 2 + 1)} -3l${n2(-L * 0.12)} ${n2(-L * 0.36)}M${n2(L / 2 - 1)} -3l${n2(L * 0.12)} ${n2(-L * 0.36)}" stroke="${LEAF}" stroke-width="2.6" stroke-linecap="round"/>`],
  bay: ['มุขยื่น', 'w', 20, L => { const d = Math.min(12, L * 0.34), P = `M${n2(-L / 2)} 0L${n2(-L / 2 + d * 0.8)} ${n2(-d)}H${n2(L / 2 - d * 0.8)}L${n2(L / 2)} 0`; return gap(L) + `<path d="${P}V${n2(T / 2)}H${n2(-L / 2)}Z" fill="${PLY}"/><path d="${P}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linejoin="round"/><path d="${P}" fill="none" stroke="${GLASS}" stroke-width="3" stroke-linejoin="round"/>` + jamb(L); }],
  stained: ['กระจกสี', 'w', 10, L => gap(L) + each(L, 5.6, (x, w, i) => bar(x - w / 2, -3.8, w, 7.6, ['#d9747f', '#e8c35a', '#5fa9c9', '#7cb98a'][i % 4], `stroke="${INK}" stroke-width=".9"`)) + jamb(L)],
  port: ['ช่องกลม', 'w', 10, L => each(L, C, x => `<circle cx="${n2(x)}" r="7" fill="#b98328" ${edge}/><circle cx="${n2(x)}" r="4.4" fill="${GLASS}" ${edge}/>`)],
  slit: ['ช่องยิงธนู', 'w', 10, L => each(L, C, x => `<path d="M${n2(x - 1.6)} ${n2(-T / 2)}h3.2L${n2(x + 6)} ${n2(T / 2)}h-12z" fill="${PLY}" ${edge}/>`)],
};
export const openSvg = a => `<g transform="translate(${n2(a.p[0] * U)} ${n2(a.p[1] * U)}) rotate(${a.r || 0})${a.h ? ' scale(-1 1)' : ''}">${OPEN[a.m][3](a.w * U)}</g>`;

/* ---------- เรขาคณิต ---------- */
/** จุดบนเส้นตามที่ตาเห็น เส้นโค้งแตกเป็นท่อนสั้น ๆ */
export function trace(a) {
  const P = pairs(a.p); if (!a.s || P.length < 3) return P;
  const n = P.length, at = i => (a.z ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), o = [P[0]];
  for (let i = 0; i < (a.z ? n : n - 1); i++) { const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push(...bez(p1, [0, 1].map(k => p1[k] + (p2[k] - p0[k]) / 6), [0, 1].map(k => p2[k] - (p3[k] - p1[k]) / 6), p2, 6).slice(1)); }
  if (a.z) o.pop(); return o;
}
export const pairs = p => { const r = []; for (let i = 0; i + 1 < p.length; i += 2) r.push([p[i], p[i + 1]]); return r; };
export function boxOf(a) {
  if (a.k === 'c') return landBox(a);
  if (a.k === 's' && OPEN[a.m]) { const t = ((a.r || 0) * Math.PI) / 180, c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t)), x = (c * a.w) / 2 + s * 2, y = (s * a.w) / 2 + c * 2; return [a.p[0] - x, a.p[1] - y, a.p[0] + x, a.p[1] + y]; }
  if (a.k === 's') { const h = a.w / 2; return [a.p[0] - h, a.p[1] - h, a.p[0] + h, a.p[1] + h]; }
  if (a.k === 't') { const h = a.w * 0.6, w = Math.max(h, a.t.length * a.w * 0.29); return [a.p[0] - w, a.p[1] - h, a.p[0] + w, a.p[1] + h]; }
  const P = pairs(a.p), e = a.k === 'g' && !a.z ? a.w / 2 : 0;
  return [Math.min(...P.map(q => q[0])) - e, Math.min(...P.map(q => q[1])) - e, Math.max(...P.map(q => q[0])) + e, Math.max(...P.map(q => q[1])) + e];
}
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = dx * dx + dy * dy, t = n ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / n)) : 0; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
export function hits(a, x, y, tol = 3) {
  if (a.k === 'c') return cellsOf(a).includes(`${Math.floor(x / 10)},${Math.floor(y / 10)}`);
  if (a.k === 's' && OPEN[a.m]) { const t = ((a.r || 0) * Math.PI) / 180, dx = x - a.p[0], dy = y - a.p[1]; return Math.abs(dx * Math.cos(t) + dy * Math.sin(t)) <= a.w / 2 && Math.abs(dy * Math.cos(t) - dx * Math.sin(t)) <= Math.max(3, Math.min(6, tol)); }
  if (a.k === 's' || a.k === 't') { const b = boxOf(a); return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; }
  const P = pairs(a.p), Q = a.z ? [...P, P[0]] : P, r = a.k === 'g' && !a.z ? a.w / 2 : tol;
  if (P.length === 1) return Math.hypot(x - P[0][0], y - P[0][1]) <= r;
  for (let i = 1; i < Q.length; i++) if (seg(x, y, Q[i - 1], Q[i]) <= r) return true;
  return a.k === 'g' && !!a.z && inside(x, y, P);
}
/** ลดจำนวนจุดของเส้นที่วาดด้วยมือ */
export function thin(P, tol = 1) {
  if (P.length < 3) return P;
  let m = 0, k = 0; for (let i = 1; i < P.length - 1; i++) { const d = seg(P[i][0], P[i][1], P[0], P[P.length - 1]); if (d > m) { m = d; k = i; } }
  return m > tol ? [...thin(P.slice(0, k + 1), tol).slice(0, -1), ...thin(P.slice(k), tol)] : [P[0], P[P.length - 1]];
}
export function path(a) {
  if (a.k === 'c') return outline(cellsOf(a), null, C);
  const P = pairs(a.p).map(([x, y]) => [x * U, y * U]), f = n => +n.toFixed(1);
  if (P.length === 1) return `M${f(P[0][0])} ${f(P[0][1])}l.01 0`;
  if (!a.s || P.length < 3) return 'M' + P.map(q => q.map(f).join(' ')).join('L') + (a.z ? 'Z' : '');
  const n = P.length, at = i => (a.z ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P[0].map(f).join(' ')}`;
  for (let i = 0; i < (a.z ? n : n - 1); i++) { const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`; }
  return d + (a.z ? 'Z' : '');
}

/* ---------- ของที่อยู่ทุกชั้น ---------- */
/** a.o = 1 เฉพาะชั้นนี้, 0 ตามไปทุกชั้น / ภาพเก่าที่ไม่มีช่องนี้: พื้นที่และต้นไม้ตามไป ที่เหลืออยู่เฉพาะชั้น */
export const isShared = a => a.k !== 'l' && (a.o === undefined ? a.k === 'g' || (a.k === 's' && PLANTS.includes(a.m)) : !a.o);
export const groundOf = d => d.floors.find(f => !f.b) || d.floors[0];
/** ชั้นใต้ดินที่เป็นดินจริง (ฐานบนเรือไม่มีดิน ชั้นล่างคือใต้ดาดฟ้า) */
export const isEarth = (d, f) => !!f.b && d.kind !== 'mobile';
/** ชั้นที่เก็บของส่วนกลาง: บนดินใช้ชั้นพื้นดิน ใต้ดินใช้ชั้นใต้ดินที่อยู่บนสุด */
export const baseOf = (d, f) => (isEarth(d, f) ? d.floors.filter(x => x.b).at(-1) : groundOf(d));
export const sharedFor = (d, f) => { const b = baseOf(d, f); return b === f ? [] : (b.art || []).filter(isShared); };

/* ---------- วาด ---------- */
/** พื้นที่ธรรมชาติและพื้นของรูปทรง (อยู่ใต้ห้อง) */
let clip = 0;
/** พื้นที่แบบลงช่อง: สีและลายก่อน แล้วตาราง แล้วขอบ / solid = ช่องที่มีห้องหรือกำแพงทับ */
function lands(art, solid) {
  const top = art.filter(a => a.k === 'c' && a.p.length && GROUND[a.m] && a.m !== 'rail').sort((a, b) => (a.o || 0) - (b.o || 0)); if (!top.length) return '';
  const full = new Set([...landMap(top).keys(), ...(solid || [])]), D = top.map(a => outline(cellsOf(a), full, C)), fill = [], edge = [];
  top.forEach((a, i) => {
    const [, , c, band] = GROUND[a.m], d = D[i]; fill.push(`<path d="${d}" fill="url(#g-${a.m})"/>`);
    if (band) { const id = `ld${++clip}`; fill.push(`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" clip-path="url(#${id})" fill="none" stroke="${band}" stroke-width="9" stroke-linejoin="round"/>`); }
    fill.push(`<path d="${d}" fill="url(#grid)" opacity=".38"/>`); edge.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${a.m === 'cave' ? 5 : 1.5}" stroke-linejoin="round"/>`);
  });
  return a5(fill, edge);
}
const a5 = (a, b) => a.join('') + b.join('');
export function under(art, solid) {
  const out = []; let run = [], m = '';
  const flush = () => {
    if (!run.length) return;
    const [, , edge] = GROUND[m], j = 'stroke-linecap="round" stroke-linejoin="round"';
    if (m === 'rail') for (const a of run) { const d = path({ ...a, z: 0 }), k = (c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${(C * w).toFixed(1)}" stroke-linejoin="round" ${x}/>`, tie = 'stroke-dasharray="4.5 6"'; out.push(k('#a39b89', 0.96, 'stroke-linecap="round"') + k('#cdc6b6', 0.88, 'stroke-linecap="round"') + k('#8a6a48', 0.76, tie) + k('#4a5d63', 0.56) + k('#cdc6b6', 0.43) + k('#8a6a48', 0.43, tie)); } else {
      for (const a of run) out.push(`<path d="${path(a)}" fill="${a.z ? edge : 'none'}" stroke="${edge}" stroke-width="${(a.z ? 0 : a.w * U) + (m === 'cave' ? 7 : 3)}" ${j}/>`);
      for (const a of run) out.push(`<path d="${path(a)}" fill="${a.z ? `url(#g-${m})` : 'none'}" ${a.z ? '' : `stroke="url(#g-${m})" stroke-width="${a.w * U}" ${j}`}/>`);
    }
    run = [];
  };
  // พื้นที่อิสระแบบเดิม → พื้นที่ลงช่อง → พื้นของรูปทรง
  let laid = false; const lay = () => { if (!laid) { flush(); laid = true; out.push(lands(art, solid)); } };
  const free = art.filter(x => x.k === 'g');
  for (const a of [...free.filter(x => x.m !== 'rail'), ...free.filter(x => x.m === 'rail'), ...art.filter(x => x.k === 'l')]) {
    if (a.m === 'rail' && a.k === 'g') lay();
    if (a.k === 'g' && GROUND[a.m]) { if (a.m !== m) { flush(); m = a.m; } run.push(a); } else if (a.k === 'l' && a.f && FPAT[a.f] && a.p.length > 5) { flush(); lay(); out.push(`<path d="${path({ ...a, z: 1 })}" fill="url(#f-${a.f})"/>`); }
  }
  lay(); flush(); return out.join('');
}
/** เส้น ของตกแต่ง และข้อความ (อยู่บนห้อง) */
export function over(art) {
  const L = [], O = [], T = []; // ประตูหน้าต่างอยู่เหนือเส้นและของเสมอ จะได้เจาะผนังให้เห็น
  for (const a of art) {
    if (a.k === 'l') {
      const [, c, w] = LINES[a.m] || LINES.wall, d = path(a), W = w * C, j = 'fill="none" stroke-linejoin="round"';
      if (a.m === 'fence') L.push(`<path d="${d}" ${j} stroke="${c}" stroke-width="${W}"/><path d="${d}" ${j} stroke="${c}" stroke-width="${W * 3.2}" stroke-dasharray="4 ${C / 2 - 4}"/>`);
      else if (a.m === 'rope' || a.m === 'dash') L.push(`<path d="${d}" ${j} stroke="${c}" stroke-width="${W}" stroke-dasharray="${a.m === 'rope' ? '5 3' : '9 8'}"/>`);
      else L.push(`<path d="${d}" ${j} stroke="${INK}" stroke-width="${W + 2.4}" stroke-linecap="square"/><path d="${d}" ${j} stroke="${c}" stroke-width="${W}" stroke-linecap="square"/>`);
    } else if (a.k === 's' && OPEN[a.m]) O.push(openSvg(a));
    else if (a.k === 's' && STAMPS[a.m]) L.push(`<g transform="translate(${(a.p[0] * U).toFixed(1)} ${(a.p[1] * U).toFixed(1)}) rotate(${a.r || 0}) scale(${((a.w * U) / 100).toFixed(4)})">${STAMPS[a.m][2]}</g>`);
    else if (a.k === 't') T.push(`<text x="${a.p[0] * U}" y="${(a.p[1] + a.w * 0.33) * U}" font-size="${a.w * U}" text-anchor="middle" font-weight="700" fill="${INK}" stroke="#e4ebe6" stroke-width="${a.w * U * 0.16}" paint-order="stroke" stroke-linejoin="round" font-family="'IBM Plex Sans Thai','Noto Sans Thai',sans-serif">${esc(a.t)}</text>`);
  }
  return [L.join('') + O.join(''), T.join('')];
}
