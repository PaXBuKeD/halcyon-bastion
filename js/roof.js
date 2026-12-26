// หลังคา: ชิ้นภาพ { k: 'r', m วัสดุ, y ทรง, r ทิศ (0 90 180 270), p: [x0, y0, x1, y1] } หน่วย 1/10 ช่อง ตกแต่งอย่างเดียว ไม่คิด GP
const C = 28, U = 2.8, INK = '#2a2524', f1 = v => +v.toFixed(1);
/** ทรง → [ชื่อ, คำอธิบาย, หมุนได้กี่ทิศ] */
export const ROOFS = { gable: ['จั่ว', 2], hip: ['ปั้นหยา', 1], shed: ['เพิงลาด', 4], flat: ['ดาดฟ้า', 1], cone: ['ยอดแหลม', 1], dome: ['โดม', 1] };
const L = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${a < 1 ? ` opacity="${a}"` : ''}/>`;
const rows = (h, a, b, line, w, half = true) => [0, 1].map(j => Array.from({ length: Math.round(28 / w) + 1 }, (_, i) => { const x = i * w - (half && j ? w / 2 : 0); return `<path d="M${x} ${j * h}h${w}v${f1(h * 0.62)}q${f1(-w / 2)} ${f1(h * 0.62)} ${-w} 0z" fill="${(i + j) % 3 ? a : b}" stroke="${line}" stroke-width=".9"/>`; }).join('')).reverse().join('');
/** วัสดุ → [ชื่อ, [กว้าง, สูง, ภาพ], สีสัน] แนวกระเบื้องขนานชายคา */
export const ROOFING = {
  red: ['กระเบื้องแดง', [28, 14, `<rect width="28" height="14" fill="#9c4a34"/>${rows(7, '#b8593f', '#c56a4c', '#7c3524', 7)}`], '#7c3524'],
  slate: ['หินชนวน', [28, 14, `<rect width="28" height="14" fill="#465a6b"/>${[0, 1].map(j => [0, 1, 2, 3].map(i => `<rect x="${i * 9.33 - (j ? 4.67 : 0)}" y="${j * 7}" width="9.33" height="7" fill="${(i + j) % 3 ? '#566d80' : '#64798b'}" stroke="#35464f" stroke-width=".9"/>`).join('')).join('')}`], '#35464f'],
  shingle: ['แป้นไม้', [28, 14, `<rect width="28" height="14" fill="#7d5a38"/>${[0, 1].map(j => [0, 1, 2, 3, 4].map(i => `<rect x="${i * 7 - (j ? 3.5 : 0)}" y="${j * 7}" width="7" height="7" fill="${['#93693f', '#a0764a', '#86603a'][(i * 2 + j) % 3]}" stroke="#5f4226" stroke-width=".9"/>`).join('')).join('')}`], '#5f4226'],
  thatch: ['ฟาง', [28, 28, `<rect width="28" height="28" fill="#cda75a"/>${Array.from({ length: 26 }, (_, i) => L(`M${(i * 11) % 28} ${(i * 7) % 28}l${i % 2 ? 1.4 : -1.2} ${6 + (i % 3) * 2}`, i % 3 ? '#a9843c' : '#e6c983', 1.2)).join('')}${L('M0 13.5q7 2.6 14 0t14 0M0 27q7 2.6 14 0t14 0', '#8f6d2e', 1.3, 0.7)}`], '#8f6d2e'],
  copper: ['ทองแดง', [14, 28, `<rect width="14" height="28" fill="#6fa392"/>${L('M0 0V28', '#4b7a6b', 2)}${L('M2.200 0V28', '#a3cdbd', 1)}${L('M7 0V28', '#639584', 0.7)}`], '#41695c'],
  metal: ['เหล็กลอน', [9.334, 28, `<rect width="9.334" height="28" fill="#8b9ca7"/>${L('M2 0V28', '#b9c7ce', 2.4)}${L('M7 0V28', '#6d7f8a', 2)}`], '#4c5d67'],
  plank: ['ดาดฟ้าไม้', [56, 28, `<rect width="56" height="28" fill="#b98550"/>${[0, 7, 14, 21].map((y, i) => L(`M0 ${y}H56M${(i * 17) % 56} ${y}V${y + 7}`, '#7d5630', 1)).join('')}`], '#5f4226'],
  stone: ['ดาดฟ้าหิน', [28, 28, `<rect width="28" height="28" fill="#c3c8c4"/>${L('M0 0H28M0 14H28M9 0V14M21 14V28', '#949c99', 1.1)}`], '#6d7674'],
  glass: ['กระจก', [28, 28, `<rect width="28" height="28" fill="#a9dcea" opacity=".5"/>${L('M3 14L14 3M5 22L20 7', '#fff', 2, 0.65)}${L('M0 0H28M0 0V28', '#4f6d78', 2.2)}`], '#3c5661'],
  canvas: ['ผ้าใบลาย', [14, 28, `<rect width="14" height="28" fill="#f1e6cd"/><rect width="7" height="28" fill="#b5533a"/>`], '#7c3524'],
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const isRoof = a => a && a.k === 'r' && own(ROOFING, a.m) && own(ROOFS, a.y);
const pat = (id, [w, h, a], x = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${x}>${a}</pattern>`;
export const ROOF_DEFS = Object.entries(ROOFING).map(([k, [, p]]) => pat('r-' + k, p) + pat('q-' + k, p, ' patternTransform="rotate(90)"')).join('');
const SHADE = { n: ['#fff', 0.13], w: ['#fff', 0.04], e: ['#1b1410', 0.12], s: ['#1b1410', 0.2] };
/** วาดหลังคา 1 ผืน see = โปร่งให้เห็นห้องข้างใต้ */
export function roofSvg(a, see = false) {
  const x0 = Math.min(a.p[0], a.p[2]) * U, y0 = Math.min(a.p[1], a.p[3]) * U, x1 = Math.max(a.p[0], a.p[2]) * U, y1 = Math.max(a.p[1], a.p[3]) * U, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, edge = ROOFING[a.m][2], glass = a.m === 'glass';
  const poly = q => 'M' + q.map(p => p.map(f1).join(' ')).join('L') + 'Z', face = (q, d) => { const p = poly(q), [c, o] = SHADE[d]; return `<path d="${p}" fill="url(#${d === 'e' || d === 'w' ? 'q' : 'r'}-${a.m})"/><path d="${p}" fill="${c}" fill-opacity="${glass ? o / 2 : o}"/>`; };
  const ridge = d => L(d, INK, 5) + L(d, glass ? '#dff3f8' : edge, 3) + L(d, '#fff', 1, 0.45); let o = '', rim = `M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z`;
  const P = { a: [x0, y0], b: [x1, y0], c: [x1, y1], d: [x0, y1] };
  if (a.y === 'gable') o = a.r % 180 ? face([P.a, [cx, y0], [cx, y1], P.d], 'w') + face([[cx, y0], P.b, P.c, [cx, y1]], 'e') + ridge(`M${f1(cx)} ${f1(y0)}V${f1(y1)}`) : face([P.a, P.b, [x1, cy], [x0, cy]], 'n') + face([[x0, cy], [x1, cy], P.c, P.d], 's') + ridge(`M${f1(x0)} ${f1(cy)}H${f1(x1)}`);
  else if (a.y === 'hip') { const d = Math.min(w, h) / 2, [p, q] = w >= h ? [[x0 + d, cy], [x1 - d, cy]] : [[cx, y0 + d], [cx, y1 - d]]; o = (w >= h ? face([P.a, P.b, q, p], 'n') + face([P.d, P.c, q, p], 's') + face([P.a, p, P.d], 'w') + face([P.b, q, P.c], 'e') : face([P.a, P.b, p], 'n') + face([P.d, P.c, q], 's') + face([P.a, p, q, P.d], 'w') + face([P.b, p, q, P.c], 'e')) + ridge(`M${[P.a, p, q].map(v => v.map(f1).join(' ')).join('L')}${w >= h ? `M${P.d.map(f1).join(' ')}L${p.map(f1).join(' ')}M${P.b.map(f1).join(' ')}L${q.map(f1).join(' ')}` : `M${P.b.map(f1).join(' ')}L${p.map(f1).join(' ')}M${P.d.map(f1).join(' ')}L${q.map(f1).join(' ')}`}M${P.c.map(f1).join(' ')}L${q.map(f1).join(' ')}`); }
  else if (a.y === 'shed') { const d = { 0: 's', 90: 'w', 180: 'n', 270: 'e' }[a.r] || 's'; o = face([P.a, P.b, P.c, P.d], d) + ridge({ s: `M${f1(x0)} ${f1(y0)}H${f1(x1)}`, n: `M${f1(x0)} ${f1(y1)}H${f1(x1)}`, w: `M${f1(x1)} ${f1(y0)}V${f1(y1)}`, e: `M${f1(x0)} ${f1(y0)}V${f1(y1)}` }[d]); }
  else if (a.y === 'flat') o = `<path d="${rim}" fill="url(#r-${a.m})"/><rect x="${f1(x0 + 4)}" y="${f1(y0 + 4)}" width="${f1(Math.max(0, w - 8))}" height="${f1(Math.max(0, h - 8))}" fill="none" stroke="${edge}" stroke-width="3"/><rect x="${f1(x0 + 6.5)}" y="${f1(y0 + 6.5)}" width="${f1(Math.max(0, w - 13))}" height="${f1(Math.max(0, h - 13))}" fill="none" stroke="#1b1410" stroke-opacity=".22" stroke-width="3"/>`;
  else { // ทรงกลม: แบ่งเป็นกลีบ แสงมาจากซ้ายบน
    const N = 16, at = (i, k = 1) => { const t = (i * 2 * Math.PI) / N; return [cx + (Math.cos(t) * w * k) / 2, cy + (Math.sin(t) * h * k) / 2]; }; rim = `M${f1(x0)} ${f1(cy)}A${f1(w / 2)} ${f1(h / 2)} 0 1 1 ${f1(x1)} ${f1(cy)}A${f1(w / 2)} ${f1(h / 2)} 0 1 1 ${f1(x0)} ${f1(cy)}Z`; o = `<path d="${rim}" fill="url(#r-${a.m})"/>`;
    for (let i = 0; i < N; i++) { const l = Math.cos(((i + 0.5) * 2 * Math.PI) / N - Math.PI * 1.25), [p, q] = [at(i), at(i + 1)]; o += `<path d="M${f1(cx)} ${f1(cy)}L${p.map(f1).join(' ')}A${f1(w / 2)} ${f1(h / 2)} 0 0 1 ${q.map(f1).join(' ')}Z" fill="${l > 0 ? '#fff' : '#1b1410'}" fill-opacity="${f1(Math.abs(l) * (glass ? 14 : 24)) / 100}"/>` + L(`M${f1(cx)} ${f1(cy)}L${p.map(f1).join(' ')}`, edge, 1.4, 0.7); }
    if (a.y === 'dome') o += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(w * 0.3)}" ry="${f1(h * 0.3)}" fill="none" stroke="${edge}" stroke-width="1.4" opacity=".7"/><ellipse cx="${f1(cx - w * 0.16)}" cy="${f1(cy - h * 0.18)}" rx="${f1(w * 0.17)}" ry="${f1(h * 0.13)}" fill="#fff" opacity=".35"/>`;
    o += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Math.max(3, Math.min(w, h) * 0.05))}" fill="#d9a441" stroke="${INK}" stroke-width="1.6"/>`;
  }
  const out = L(rim, INK, 2.6); return see ? `<g opacity="${glass ? 0.6 : 0.26}">${o}</g>${L(rim, edge, 2.4, 0.9).replace('/>', ' stroke-dasharray="7 4"/>')}` : o + out;
}
