// สร้าง js/sample.js (Bastion ตัวอย่างในโหมดทดลอง) ผ่าน API ตัวจริง: node scripts/make_sample.mjs
import { writeFileSync } from 'node:fs';
import worker from '../worker/worker.js';
import * as R from '../js/rules.js';
import { upgrade } from '../js/open.js';
import { metaOf, snapOf } from '../js/story.js';
import { onRoom, isOpen } from '../js/open.js';
import { hits } from '../js/art.js';
import { paintLand, snapFree, strokeCells } from '../js/land.js';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let n = 0; const id = () => 'smp' + String(++n).padStart(4, '0');
let row = null; const cp = o => JSON.parse(JSON.stringify(o));
const store = { chars: async () => [{ id: 'demo10', name: 'Maren Holloway' }], list: async () => (row ? [cp(row)] : []), get: async () => cp(row), insert: async d => { row = { ver: 1, doc: cp(d) }; }, update: async d => { row = { ver: row.ver + 1, doc: cp(d) }; return true; } };
const user = { uid: '1', name: 'ผู้เล่น A', avatar: '' }, api = (m, p, b) => worker._api(store, user, m, p, cp(b || {}));
const base = {
  name: 'บ้านเงาเอล์ม', place: 'elmshade-wood', kind: 'land', tagline: 'บ้านไม้สองชั้นที่มีกลิ่นสมุนไพรทั้งปี และมีโพรงถ้ำซ่อนอยู่หลังห้องเก็บของใต้ดิน', images: [],
  story: `บ้านหลังนี้เคยเป็นที่พักของหัวหน้าคนงานตัดไม้จาก Elmsgate (เอล์มสเกต) พอคนงานย้ายไปตัดไม้ลึกเข้าไปใน Elmshade Wood (ป่าเอล์มเชด) บ้านก็ถูกทิ้งร้าง จน Maren Holloway (มาเรน ฮอลโลเวย์) มาเจอระหว่างเดินทางกลับจากภารกิจ และให้ The Halcyon Society ช่วยจัดการเรื่องที่ดินให้

ชั้นล่างเป็นส่วนที่ทุกคนใช้ร่วมกัน ประตูหน้าเปิดเข้าโถงระหว่างห้องรับแขกกับห้องสมุด เดินต่อไปถึงโรงงานช่าง ห้องอาหาร และครัว ฝั่งตะวันออกมีเรือนกระจกต่อจากตัวบ้าน ส่วนแปลงสมุนไพรอยู่ทางตะวันตกในรั้วไม้ที่กันกวางไว้ได้บ้างไม่ได้บ้าง

ชั้นบนเป็นห้องนอนกับมุมอ่านหนังสือ เปิดประตูออกไปเป็นระเบียงหินที่มองเห็นยอดเอล์มทั้งแนว

ตอนขยายห้องเก็บของใต้ดิน คนงานขุดทะลุไปเจอโพรงถ้ำที่มีแอ่งน้ำใสและเห็ดเรืองแสง ปลายอีกด้านมีบันไดลิงขึ้นไปโผล่กลางป่า Maren ใช้เป็นทางลับออกจากบ้าน และยังไม่ได้บอกใครว่ารอยเท้าเล็ก ๆ ริมแอ่งน้ำนั้นไม่ใช่ของคนในบ้าน`,
};
const rect = (x, y, w, h) => { const o = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.push(`${x + i},${y + j}`); return o; };
const T = v => v.map(x => Math.round(x * 10));
const S = (m, x, y, w, r = 0, o = 1) => ({ id: id(), k: 's', m, p: T([x, y]), w: Math.round(w * 10), r, o });
const L = (m, p, x = {}) => ({ id: id(), k: 'l', m, p: T(p), ...x });
const G = (m, p, w, x = {}) => ({ id: id(), k: 'g', m, p: T(p), w: Math.round(w * 10), s: 1, o: 0, ...x });
const TX = (t, x, y, w, o = 1) => ({ id: id(), k: 't', t, p: T([x, y]), w: Math.round(w * 10), o });
const box = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];

let D = (await api('POST', '/bastions', { base, member: { cid: 'demo10', level: 9 } })).doc;
const F1 = D.floors[0].id, F2 = 'smpfloor2', B1 = 'smpbase1';

/* ---------- รอบป่า (ตามไปทุกชั้นบนดิน) ---------- */
const plants = [];
const row2 = (m, pts, step, size) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < d; t += step) plants.push(S(m, a[0] + ((b[0] - a[0]) * t) / d + (rnd() - 0.5) * 1.1, a[1] + ((b[1] - a[1]) * t) / d + (rnd() - 0.5) * 1.1, size * (0.8 + rnd() * 0.45), Math.floor(rnd() * 360), 0)); } };
row2('tree', [[-13, 7], [-9.5, 0], [-8.5, -4], [-2, -5.6], [6, -5.2], [13, -5.6], [18, -4.2]], 1.9, 2.1);
row2('pine', [[-14.5, 11], [-12.6, 2.5], [-11.2, -5.5], [-2, -8], [8, -8.2], [17, -7.6]], 2.4, 1.8);
row2('bush', [[-11, 12], [-9.2, 6], [-7.6, -1.6]], 2.3, 1);
row2('bush', [[-4, -3.6], [4, -3.4], [12, -3.7]], 2.7, 0.9);
row2('flower', [[-1.2, 10.3], [3.3, 10.3]], 0.9, 0.55); row2('flower', [[6.9, 10.3], [11, 10.3]], 0.9, 0.55);
const ground = [
];
const outside = [
  L('wood', box(15.6, 11, 4.2, 2.6), { z: 1, f: 'wood' }), // สะพาน
  L('fence', [-3.6, 5.6, -2, 5.6, -2, -0.6, -7.6, -0.6, -7.6, 5.6, -5.4, 5.6]),
  S('well', 13.6, 9.4, 1.6, 0, 0), S('fire', -3, 13.6, 1.5, 0, 0), S('rock', -4.8, 13, 1, 40, 0), S('rock', -1.3, 13.2, 0.9, 110, 0), S('rock', -3.2, 15.4, 0.9, 200, 0),
  S('rock', 15.4, 3.2, 1.2, 20, 0), S('rock', 16.3, 7.4, 0.9, 80, 0), S('rock', 20.6, 1, 1.4, 150, 0), S('crystal', -12.4, -8.6, 1.3, 0, 0),
  S('lamp', 3.6, 11, 1, 0, 0), S('lamp', 6.6, 11, 1, 0, 0), S('boat', 18.3, 7.3, 2.6, 82, 0), S('crate', 12.7, 1.2, 0.9, 10, 0), S('barrel', 12.8, 2.4, 0.8, 0, 0),
  TX('Elmshade Wood', -6, -9.6, 1.5, 0), TX('ลำธาร', 20.4, 9, 0.9, 0), TX('ไป Elmsgate', 8.4, 18.4, 0.9, 0), TX('ทางลับจากถ้ำ', -14.2, -3.8, 0.8, 0), S('ladder', -14.2, -5.2, 1.1, 0, 0),
];
/* ---------- ชั้น 1: ตัวบ้าน 10 × 9 ช่อง ---------- */
const house1 = [
  L('wall', box(0, 0, 10, 9), { z: 1, f: 'wood' }), L('wood', box(3.4, 9, 3.2, 1.2), { z: 1, f: 'wood' }), // ตัวบ้านและชานหน้าบ้าน
  S('ddoor', 5, 9, 2), S('door', 0, 7, 1, 90), S('window', 1.6, 9, 1), S('window', 8.4, 9, 1), S('window', 0, 1.6, 1, 90), S('window', 5.8, 0, 1), S('window', 2, 0, 1),
  S('anvil', 0.8, 0.8, 1), S('gear', 3.2, 0.8, 1), S('table', 2, 3.2, 1.7), S('crate', 0.7, 3.2, 0.8),
  S('table', 6, 3.05, 2), S('chair', 5.1, 0.8, 0.6), S('chair', 6.9, 0.8, 0.6, 0), S('hearth', 8.6, 0.55, 1.1), S('barrel', 9.6, 1.6, 0.6),
  S('hearth', 0.6, 8.2, 1.1, 270), S('round', 3.1, 5.8, 1.4), S('shelf', 9.55, 5.9, 1.6, 90), S('shelf', 9.55, 7.6, 1.6, 90), S('shelf', 7, 5.4, 1.6), S('chair', 7, 8.2, 0.7, 180),
  S('rug', 5, 7.6, 1.7, 90),
  S('bush', 10.7, 1.2, 0.8, 30), S('flower', 11.4, 2.2, 0.6), S('mushroom', 10.6, 6.6, 0.7), S('flower', 11.4, 7.2, 0.6, 40), S('window', 12, 2, 1.4, 90), S('window', 12, 6, 1.4, 90),
  S('bush', -6.4, 1, 0.7), S('bush', -5.2, 1, 0.7, 60), S('bush', -4, 1, 0.7, 120), S('flower', -6.4, 3.8, 0.55), S('flower', -5.2, 3.8, 0.55, 30), S('flower', -4, 3.8, 0.55, 60),
];
/* ---------- ชั้น 2: ห้องนอนและระเบียงหิน ---------- */
const house2 = [
  L('wall', box(0, 0, 10, 5), { z: 1, f: 'wood' }), L('fence', [0, 5, 0, 9, 10, 9, 10, 5], { f: 'stone' }),
  S('slide', 4, 5, 2), S('window', 1, 0, 1), S('window', 6, 0, 1), S('window', 0, 3, 1, 90), S('window', 8, 5, 1), S('chimney', 0.9, 8.4, 0.9),
  S('bed', 0.75, 0.95, 1.6), S('bed', 5.75, 0.95, 1.6), S('chest', 3.4, 0.6, 0.8), S('shelf', 4.4, 0.45, 1.2), S('shelf', 0.45, 4.1, 1.6, 90), S('round', 2.4, 3.9, 1.2), S('rug', 2.4, 3.9, 2), S('shelf', 6.4, 4.6, 1.6), S('chest', 9.4, 0.6, 0.8), S('lamp', 3.8, 3.2, 0.7),
  S('round', 7.4, 7, 1.5), S('bush', 0.8, 5.8, 0.8), S('flower', 9.3, 8.4, 0.6), S('flower', 9.3, 7.6, 0.6, 40), S('flower', 9.3, 6.8, 0.6, 80), S('chair', 3.4, 7.4, 0.7, 180), S('chair', 4.8, 7.4, 0.7, 180),
  TX('มุมอ่านหนังสือ', 2.4, 2.75, 0.45), TX('ระเบียงหิน', 5, 8.4, 0.6),
];
/* ---------- ใต้ดิน ---------- */
const under = [
  G('cave', [3.4, 1.5, 0.4, 2.6, -3.4, 4, -7, 3.2], 1.8, { o: 1 }), G('cave', [-7, -1, -11.4, -0.4, -13, 3, -11.4, 7, -7, 7.6, -4.4, 5.2, -4.6, 1.4], 1, { z: 1, o: 1 }), G('cave', [-12, 0.4, -14, -2.4, -14.2, -4.8], 1.7, { o: 1 }),
  G('water', [-11.4, 3.2, -9.4, 1.8, -7.4, 3, -7.6, 5.4, -10, 6], 1, { z: 1, o: 1 }), G('moss', [-6.6, 6.4, -8.6, 7], 0.9, { o: 1 }), G('moss', [-11.8, 0.9, -10, 0.1], 0.8, { o: 1 }),
  S('mushroom', -6, 6, 1), S('mushroom', -5.4, 4.6, 0.7), S('mushroom', -8.6, 0.2, 0.9), S('mushroom', -12, 4.6, 0.8), S('stalag', -6, 0.6, 1.2), S('stalag', -11.2, 6.2, 1), S('crystal', -12.1, 2, 1.2), S('crystal', -13.1, -1.6, 0.9),
  S('ore', -3.4, 0.6, 1.3), S('ore', -15.4, -1.4, 1.1), S('beam', 0.6, 2.5, 1.9, 70), S('beam', -3.2, 3.9, 1.9, 95), S('ladder', -14.2, -5.2, 1.1), S('torch', 3.6, 1.3, 0.8), S('torch', 6.6, 1.3, 0.8), S('boat', -9, 4.4, 1.9, 25),
  S('barrel', 4.6, 2.5, 0.8), S('barrel', 5.4, 2.5, 0.8), S('crate', 4.6, 3.5, 0.8), TX('แอ่งน้ำใส', -9.4, 3.1, 0.6), TX('ทางลับขึ้นไปในป่า', -11.2, -5.6, 0.6),
];
const H = (name, role, note) => ({ id: id(), name, role, note, img: '' });
const me = D.me, sp = (key, name, cells, f, x) => ({ id: id(), key, vast: false, name: '', opt: [], crew: [], note: '', haunted: false, roll: '', f, cells, ...x, ...(name ? { name } : {}) });
const bs = (type, size, free, cells, f, x = {}) => ({ id: id(), type, size, free, name: '', note: '', cells, f, ...x });
const specials = [
  sp('workshop', '', rect(0, 0, 4, 4), F1, { opt: ["Carpenter's Tools", "Woodcarver's Tools", "Leatherworker's Tools", "Weaver's Tools", "Tinker's Tools", "Glassblower's Tools"], crew: [H('Bram', 'หัวหน้าช่าง', 'ช่างไม้ที่เคยทำงานกับทีมตัดไม้ชุดเดิมของบ้านหลังนี้ รู้ว่าเสาต้นไหนแข็งแรงจริง'), H('Odette', 'ช่างหนัง', 'พูดน้อย วัดทุกอย่างสามครั้งก่อนตัด'), H('Finch', 'ลูกมือ', 'อายุน้อยที่สุดในบ้าน แอบทำของเล่นไม้ไว้ใต้โต๊ะทำงาน')], note: 'ห้องที่เสียงดังที่สุดในบ้าน ทุกคนตกลงกันว่าห้ามใช้ค้อนก่อนเก้าโมงเช้า' }),
  sp('library', '', rect(6, 5, 4, 4), F1, { crew: [H('Isolde', 'บรรณารักษ์', 'จดชื่อทุกคนที่ยืมหนังสือ แม้จะเป็นเจ้าของบ้าน')], note: 'หนังสือครึ่งหนึ่งเป็นบันทึกพืชและสัตว์ในป่า อีกครึ่งเป็นนิยายที่ Isolde ไม่ยอมรับว่าเป็นของตัวเอง' }),
  sp('greenhouse', '', rect(10, 0, 2, 8), F1, { crew: [H('Tansy', 'คนดูแลเรือนกระจก', 'คุยกับต้นไม้ และยืนยันว่าต้นไม้ตอบ')], note: 'ต้นไม้วิเศษอยู่สุดทางเดิน ผลสุกทุกเช้าก่อนแดดส่องถึง' }),
  sp('garden', 'แปลงสมุนไพร', rect(-7, 0, 4, 4), F1, { opt: ['สมุนไพร'], crew: [H('Tobin', 'คนสวน', 'ทำสงครามกับกวางมาสองฤดูแล้ว คะแนนยังเสมอ')], note: 'อยู่ในรั้วไม้ข้างบ้าน กวางยังแอบเข้ามากินเป็นประจำ' }),
];
const basics = [
  bs('dining', 'roomy', 'roomy', rect(4, 0, 4, 4), F1, { note: 'โต๊ะยาวตัวเดียวที่นั่งได้ครบทั้งบ้าน' }), bs('kitchen', 'cramped', '', rect(8, 0, 2, 2), F1), bs('parlor', 'roomy', '', rect(0, 5, 4, 4), F1, { note: 'เตาผิงหินของเดิมจากสมัยคนงานตัดไม้' }),
  bs('bedroom', 'cramped', 'cramped', rect(0, 0, 2, 2), F2, { name: 'ห้อง Maren' }), bs('bedroom', 'cramped', '', rect(5, 0, 2, 2), F2, { name: 'ห้องรับรอง' }), bs('storage', 'cramped', '', rect(4, 2, 2, 2), B1, { name: 'ห้องเก็บของ' }),
];
const floors = [
  { id: B1, name: 'ใต้ดิน 1', b: 1, halls: rect(3, 1, 7, 1), stairs: ['8,2,s', '8,3,s'], doors: ['4,2,n'], art: under },
  { id: F1, name: 'ชั้น 1', halls: [...rect(0, 4, 10, 1), ...rect(4, 5, 2, 4)], stairs: ['8,2,s', '8,3,s', '9,2,n', '9,3,n'], doors: ['2,4,n', '6,4,n', '4,6,w', '6,6,w', '10,4,w', '8,1,w'], art: [...ground, ...outside, ...plants, ...house1] },
  { id: F2, name: 'ชั้น 2', halls: [], stairs: ['9,2,n', '9,3,n'], doors: ['1,2,n', '5,2,n'], art: house2 },
];
// พื้นที่ทั้งหมดลงช่อง
for (const f of floors) for (const a of f.art.filter(x => x.k === 'g')) f.art = paintLand(f.art.filter(x => x !== a), snapFree(a, (g, x, y) => hits(g, x, y)), a.m, a.o === 1 ? 1 : 0, id);
const send = async (mine, more = {}) => { D = (await api('PATCH', '/bastions/' + D.id, { revs: D.revs, mine, ...more })).doc; };
const member = { ...D.members[0], folk: [H('Old Wick', 'แขกประจำ', 'นักเล่าเรื่องที่แวะมาพักทุกต้นเดือน และยังไม่เคยเล่าเรื่องเดิมซ้ำ')] }, own = k => D[k].map(({ o, ...x }) => x);
{ // พื้นที่รอบบ้าน: แผ่นผังพอดีกับที่ใช้ ไม่มีช่องว่างเหลือ
  const F = [-18, -12, 22, 20], C2 = (x0, y0, x1, y1) => { const o = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) o.push(`${x},${y}`); return o; }, inn = c => { const [x, y] = c.split(',').map(Number); return x >= F[0] && x < F[2] && y >= F[1] && y < F[3]; };
  const line = (P, n) => { const o = new Set(); for (let i = 1; i < P.length; i++) strokeCells(P[i - 1], P[i], n).forEach(c => o.add(c)); return [...o].filter(inn); }, put = (m, c) => { floors[1].art = paintLand(floors[1].art, c.filter(inn), m, 0, id); };
  put('grass', C2(...F)); const top = x => (x < -10 ? -4 : x < -6 ? -5 : x < 3 ? -6 : x < 9 ? -7 : x < 15 ? -6 : -5), side = y => (y < 0 ? -11 : y < 4 ? -12 : y < 9 ? -13 : y < 14 ? -14 : y < 17 ? -16 : -18);
  put('forest', C2(...F).filter(c => { const [x, y] = c.split(',').map(Number); return y < top(x) || x < side(y); }));
  put('water', line([[20, -12], [20, -7], [18, -4], [18, 4], [17, 7], [17, 12], [18, 15], [18, 20]], 3));
  put('road', [...C2(4, 9, 6, 20), ...C2(6, 12, 22, 14), ...C2(-5, 6, 0, 7)].filter(c => { const [x] = c.split(',').map(Number); return x < 22; }));
  floors[1].fr = F;
}
upgrade({ floors }); for (const a of floors[1].art) if (a.e && a.p[1] === 40) a.r = 180; // เปิดออกทางเดิน ไม่ชนโต๊ะ
await send({ member, specials, basics, walls: [], log: [] }, { floors });
const bad = R.problems(D, me); if (bad.length) throw new Error(JSON.stringify(bad));
/* ---------- บันทึก: ก่อสร้าง 1 รอบ (เซิร์ฟเวอร์จดให้ตอนบันทึก) และ Bastion turn 1 รอบ ---------- */
const at = k => D.specials.find(s => s.key === k).id;
D = (await api('POST', `/bastions/${D.id}/turn`, { id: 'smpturn1', plan: [
  { sid: at('workshop'), i: 0, v: { item: 'Longbow', price: 50 } }, { sid: at('workshop'), i: 0, v: { item: 'Studded Leather Armor', price: 45 } },
  { sid: at('garden'), i: 0 }, { sid: at('garden'), i: 0 }, { sid: at('greenhouse'), i: 0 }, { sid: at('library'), i: 0, v: { topic: 'ประวัติของ Elmshade Wood' } }] })).doc;
const [c, t] = row.doc.log; c.id = 'smpbuild1'; c.ts = Date.UTC(2026, 11, 20, 13); t.ts = Date.UTC(2026, 11, 22, 14); row.doc.members[0].freeDone = true;
row.doc.id = 'sampleelm'; row.doc.updated = Date.UTC(2026, 11, 22, 14); row.doc.created = Date.UTC(2026, 10, 14, 13);
/* ---------- ภาพการเติบโต: ย้อนจากฐานที่เสร็จแล้ว เอาห้องที่ยังไม่มีในตอนนั้นออก ---------- */
const T1 = Date.UTC(2026, 10, 14, 13), T2 = Date.UTC(2026, 11, 5, 13), T3 = Date.UTC(2026, 11, 20, 13), is = (...k) => r => k.includes(r.key || r.type) || k.includes(r.name);
const early = is('workshop', 'library', 'dining', 'ห้อง Maren'), mid2 = r => early(r) || is('greenhouse', 'garden')(r);
for (const r of [...row.doc.specials, ...row.doc.basics]) r.born = early(r) ? T1 : mid2(r) ? T2 : T3;
const stage = (keep, lv, base) => {
  const d = JSON.parse(JSON.stringify(row.doc)), off = [...d.specials, ...d.basics].filter(r => !keep(r)); d.members[0].level = lv; if (!base) d.floors = d.floors.filter(f => !f.b);
  for (const f of d.floors) for (const r of off.filter(x => x.f === f.id)) { const set = new Set(r.cells), wide = new Set(r.cells); if (r.key === 'garden') for (let y = -1; y < 5; y++) for (let x = -8; x < -2; x++) wide.add(`${x},${y}`);
    f.art = f.art.filter(a => (a.k === 's' || a.k === 't') ? !(isOpen(a) ? onRoom(set, a) || (r.key === 'greenhouse' && a.p[0] === 120) : wide.has(a.p.map(v => Math.floor(v / 10)).join(','))) : !(r.key === 'garden' && a.k === 'l' && a.m === 'fence' && Math.max(...a.p.filter((_, i) => i % 2 === 0)) <= 0)); }
  d.floors.forEach(f => { f.stairs = base || f.b ? f.stairs : f.stairs.filter(c => !c.startsWith('8,') || f.name !== 'ชั้น 1'); });
  for (const k of ['specials', 'basics']) d[k] = d[k].filter(keep); return d;
};
row.growth = [[T1, stage(early, 5, false)], [T2, stage(mid2, 9, false)], [T3, row.doc]].map(([ts, d], i) => ({ n: i + 1, ts, meta: metaOf(d), data: snapOf(d) }));
writeFileSync(new URL('../js/sample.js', import.meta.url), '// สร้างด้วย scripts/make_sample.mjs ใช้เฉพาะโหมดทดลอง\nexport default ' + JSON.stringify(row) + ';\n');
console.log(c.gp, 'GP free', c.free, '| turn', t.dt, 'DT', t.gp, 'GP | art', row.doc.floors.map(f => f.art.length), JSON.stringify(row).length, 'bytes');
