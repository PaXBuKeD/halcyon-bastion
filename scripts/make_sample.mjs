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
  name: 'Holloway House', place: 'elmshade-wood', kind: 'land', tagline: 'บ้านไม้สองชั้นริมลำธาร มีโรงงานช่าง ห้องสมุด และเรือนกระจก', images: [],
  story: `Maren Holloway (มาเรน ฮอลโลเวย์) เจอบ้านหลังนี้ตอนหาที่หลบฝนระหว่างทางกลับจากภารกิจ เดิมเป็นที่พักของหัวหน้าคนงานตัดไม้จาก Elmsgate (เอล์มสเกต) แต่ไม่มีใครอยู่มาหลายปี หลังคารั่วและครัวใช้ไม่ได้ ส่วนโครงบ้านยังดีอยู่ Maren จึงขอให้ The Halcyon Society ช่วยเรื่องที่ดิน แล้วซ่อมมาทีละห้อง

จากถนนข้ามสะพานมาก็ถึงประตูหน้า เข้าโถงแล้วห้องรับแขกอยู่ซ้ายมือ ห้องสมุดอยู่ขวามือ ด้านหลังเป็นโรงงานช่าง ห้องอาหาร และครัว สุดทางเดินเปิดไปเรือนกระจกได้ ส่วนแปลงสมุนไพรอยู่ข้างบ้านทางตะวันตก ล้อมรั้วไว้เพราะกวางชอบมากิน

ชั้นบนมีห้องนอนสองห้องกับมุมอ่านหนังสือ และมีระเบียงอยู่เหนือประตูหน้า

ตอนขุดห้องเก็บของใต้ดิน คนงานเจอโพรงถ้ำที่มีแอ่งน้ำ ปลายโพรงมีทางขึ้นไปโผล่ในป่าหลังบ้าน Maren เก็บไว้เป็นทางออกสำรอง เดือนก่อนมีรอยเท้าเด็กอยู่ริมแอ่งน้ำ ตอนนี้ยังหาไม่ได้ว่าเป็นของใคร`,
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

const O = (m, x, y, w, r = 0) => ({ ...S(m, x, y, w, r), e: 1 }); // ประตูและหน้าต่างที่ติดขอบห้อง
const P = (f, p, x = {}) => L('none', p, { z: 1, f: 't' + f, ...x }); // พื้นไม่มีเส้น ชั้นบนมองลงมาเห็น
const RF = (m, y, x0, y0, x1, y1, r = 0) => ({ id: id(), k: 'r', m, y, r, p: T([x0, y0, x1, y1]) });
/* ---------- นอกบ้าน ---------- */
const FR = [-13, -7, 25, 20], top = x => [0, 0, 0, -1, -1, -2, -2, -2, -2, -3, -3, -3, -3, -3, -4, -4, -4, -4, -4, -4, -4, -4, -4, -4, -3, -3, -3, -3, -3, -2, -2, -2, -2, -2, -2, -1, -1, 0][x + 13], side = y => (y < 3 ? -10 : y < 8 ? -11 : -12), wild = (x, y) => (y < top(x) || x < side(y) || (x >= 23 && y < 9)) && y < 12;
const plants = [], clear = [[-9.7, -5.2, 1.5], [-9.7, -3.8, 1.6], [2, -5.3, 1.4], [0, -5.3, 1.4], [4, -5.3, 1.4]];
for (let i = 0; i < 6000 && plants.length < 96; i++) {
  const k = rnd(), w = 1.5 + rnd() * 0.9, h = w * 0.62, x = FR[0] + h + rnd() * (FR[2] - FR[0] - 2 * h), y = FR[1] + h + rnd() * 18;
  if (!wild(Math.floor(x), Math.floor(y)) || clear.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2]) || plants.some(a => Math.hypot(a.p[0] / 10 - x, a.p[1] / 10 - y) < (a.w / 10 + w) * 0.42)) continue;
  plants.push(S(k > 0.94 ? 'autumn' : k > 0.4 ? 'tree' : 'pine', x, y, w, Math.floor(rnd() * 360), 0));
}
const bridge = [ // สะพานตรงกับประตูหน้า ไม้กระดานขวางทางเดิน
  P('stone', box(4.3, 12.2, 3.4, 0.9)), P('stone', box(4.3, 15.9, 3.4, 0.9)), P('wood', box(4.8, 12.2, 2.4, 4.6)),
  ...[4.6, 7.15].flatMap(x => [P('dark', box(x, 12.1, 0.25, 4.8)), ...[12, 13.5, 15.1, 16.6].map(y => P('dark', box(x - 0.1, y, 0.45, 0.4)))]),
];
const outside = [
  P('cobble', box(5, 10.3, 2, 1.9)), P('cobble', box(5, 16.8, 2, 0.6)), P('dirt', box(-3.5, 2.4, 3.4, 1.2)), ...bridge,
  P('wood', box(14.7, 10.9, 1.2, 2.3)), S('boat', 17.4, 12.9, 2.6, 4, 0), S('ropecoil', 15.3, 12.8, 0.6, 0, 0), // ท่าเรือ
  P('dark', box(3.5, 9, 5, 1.3)), S('porchsteps', 6, 10.6, 2, 0, 0), S('bench', 4.4, 9.5, 1.3, 0, 0), S('plant', 7.9, 9.6, 0.8, 0, 0),
  L('fence', [-3.5, 3.8, -3.5, 5.5, -8.5, 5.5, -8.5, 0.5, -3.5, 0.5, -3.5, 2.2]),
  S('lumber', -1.4, 0.9, 1.6, 0, 0), S('lumber', -1.5, -0.2, 1.4, 0, 0), S('stump', -2.7, 1.5, 0.8, 0, 0), S('wheelbarrow', -2.2, 4.7, 1.1, 60, 0), S('wagon', -1.6, 7, 2.2, 90, 0),
  S('fire', -5.4, 9.2, 1.2, 0, 0), S('log', -5.4, 7.7, 1.6, 0, 0), S('log', -7.1, 9.3, 1.6, 90, 0), S('log', -3.7, 9.3, 1.6, 90, 0),
  ...[[8, 11.2], [9.6, 11], [11.2, 10.7]].map(([x, y]) => S('steps', x, y, 1.5, 0, 0)), S('well', 12.8, 9.8, 1.6, 0, 0), S('bucket', 13.9, 10.1, 0.5, 0, 0),
  ...[[18.6, 0.6], [21, 0.4], [18.8, 3], [21.2, 2.8], [18.6, 5.4], [21, 5.3]].map(([x, y]) => S('fruittree', x, y, 1.8, Math.floor(rnd() * 360), 0)), S('beehive', 19.9, 7.3, 0.9, 0, 0), S('beehive', 21.2, 7.4, 0.9, 0, 0), S('basket', 19.9, 4.2, 0.7, 0, 0),
  S('clothesline', 14.3, -1.4, 2.4, 0, 0), S('coop', 14.3, 7, 1.5, 0, 0), S('picnic', 18.2, 9.6, 1.8, 15, 0),
  ...[[-5.5, 13.7], [-1.5, 12.7], [10.5, 12.6], [13.4, 12.6], [22, 11.7], [1.5, 16.4], [14.6, 15.4], [18, 15.4], [9.6, 16.5]].map(([x, y]) => S('reeds', x, y, 0.9, 0, 0)), ...[[1.2, 13.8], [2.2, 14.9], [10.2, 15], [21.5, 13.2]].map(([x, y], i) => S('lily', x, y, 0.8, i * 70, 0)),
  ...[[-6.6, 13.8, 1.1], [-4.7, 16.3, 1], [3, 12.6, 0.8], [9, 12.5, 0.7], [20.5, 15.4, 1.1], [13.7, 15.9, 0.9], [-2.6, 16.6, 0.7]].map(([x, y, w], i) => S('rock', x, y, w, i * 80, 0)),
  ...[[1.3, 9.7], [2.6, 9.6], [9.5, 9.6], [10.7, 9.6]].map(([x, y], i) => S(i % 2 ? 'bluebell' : 'flower', x, y, 0.7, i * 50, 0)), ...[[-10.6, 18.9], [-4.6, 19.2], [1.6, 19.3], [10.4, 19.2], [17, 19.1], [23, 19.2], [22.8, 16]].map(([x, y], i) => S(i % 3 ? 'tree' : 'bush', x, y, i % 3 ? 1.7 : 1.1, i * 40, 0)),
  S('sign', 8.6, 16.6, 0.9, 0, 0), S('lamppost', 4, 17, 0.9, 0, 0), S('lamppost', 4, 11.8, 0.9, 0, 0), S('lamppost', 8, 11.9, 0.9, 0, 0),
  TX('Elmshade Wood', 2, -5.2, 1, 0), TX('ไป Elmsgate', 21, 18.1, 0.8, 0), TX('ทางออกจากถ้ำ', -9.7, -3.8, 0.6, 0), S('ladder', -9.7, -5.2, 1.1, 0, 0),
];
/* ---------- ชั้น 1 ---------- */
const house1 = [
  L('metal', box(12, 1, 4, 4), { z: 1 }), L('wall', [0, 0, 12, 0, 12, 5, 11, 5, 11, 9, 1, 9, 1, 5, 0, 5], { z: 1, f: 'twood' }),
  S('ddoor', 6, 9, 2, 180), O('ddoor', 0, 3, 2, 270), O('door', 2.5, 4, 1), O('arch', 6, 4, 2), O('door', 8, 1.5, 1, 90), O('door', 10, 1.5, 1, 90), S('door', 11, 0, 1), O('arch', 5, 7.5, 1, 90), O('door', 7, 7.5, 1, 90), O('door', 12, 4.5, 1, 90), O('door', 14, 5, 1, 180),
  O('window', 2, 0, 2), O('window', 6, 0, 2), O('window', 9, 0, 1), O('bay', 3, 9, 2, 180), O('bay', 9, 9, 2, 180), O('window', 1, 7, 1, 270), O('window', 11, 7.5, 1, 90), O('window', 14, 1, 3), O('window', 16, 3, 3, 90),
  S('workbench', 1, 0.6, 1.6), S('toolbox', 2.4, 0.5, 0.6), S('loom', 3.3, 0.8, 1.1), S('table', 2.1, 2.1, 1.5), S('mannequin', 3.5, 2.1, 0.7), S('crate', 3.5, 3.5, 0.8), S('grindstone', 0.6, 1.5, 0.7),
  S('chair', 4.9, 0.95, 0.6), S('chair', 6, 0.95, 0.6), S('chair', 7.1, 0.95, 0.6), S('longtable', 6, 1.75, 3), S('chair', 4.9, 2.55, 0.6, 180), S('chair', 6, 2.55, 0.6, 180), S('chair', 7.1, 2.55, 0.6, 180), S('plant', 4.5, 3.5, 0.7), S('cupboard', 7.55, 3.4, 0.9, 90),
  S('stove', 8.6, 0.5, 0.9), S('sink', 9.5, 0.45, 0.8), S('butcher', 9, 1.6, 0.6), S('bench', 8.9, 2.4, 1.4), S('icebox', 11.5, 0.6, 0.8), S('sack', 10.5, 0.5, 0.7),
  S('plant', 0.5, 4.5, 0.7), S('runner', 6, 7.2, 2.8, 90), S('coatrack', 5.45, 5.4, 0.7), S('clock', 6.6, 5.4, 0.7),
  S('rug', 3, 6.9, 2.2), S('fireplace', 3, 5.5, 1.6), S('sofa', 3, 8.1, 1.7, 180), S('coffee', 3, 7, 1), S('armchair', 1.7, 6.2, 0.9, 300), S('armchair', 4.3, 6.2, 0.9, 60), S('gramophone', 1.5, 8.4, 0.7),
  S('shelf', 7.95, 5.4, 1.6), S('shelf', 9.7, 5.4, 1.6), S('shelf', 10.55, 6.3, 1.4, 90), S('rugblue', 9, 7.4, 2.2), S('desk', 9, 7.1, 1.4), S('chair', 9, 7.75, 0.6, 180), S('globe', 10.5, 8.5, 0.7), S('books', 7.5, 6.4, 0.6), S('lamp', 7.5, 8.5, 0.6),
  S('flowerbed', 13.2, 1.6, 1.6), S('veggie', 15, 1.6, 1.5), S('fruittree', 14, 3, 1.5), S('fern', 15.5, 3, 0.8), S('fern', 12.5, 2.9, 0.8), S('flowerbed', 15.1, 4.4, 1.4), S('wateringcan', 12.6, 3.7, 0.5),
  ...[1.7, 3, 4.3].flatMap((y, i) => [S(i % 2 ? 'flowerbed' : 'veggie', -7, y, 1.7), S(i % 2 ? 'veggie' : 'flowerbed', -5, y, 1.7)]),
  RF('shingle', 'gable', -0.3, -0.3, 4, 5.3, 90), RF('shingle', 'gable', 0.7, 5, 5, 9.4, 90), RF('shingle', 'gable', 7, 5, 11.3, 9.4, 90), RF('shingle', 'shed', 3.4, 8.8, 8.6, 10.5), RF('glass', 'gable', 11.9, 0.9, 16.1, 5.1, 90),
];
/* ---------- ชั้น 2 ---------- */
const house2 = [
  L('wall', box(4, 0, 8, 5), { z: 1, f: 'twood' }), L('fence', [5, 5, 5, 8.7, 7, 8.7, 7, 5]),
  O('door', 5.5, 2, 1, 180), O('door', 7.5, 2, 1, 180), S('slide', 6, 5, 2, 180), O('window', 5, 0, 1), O('window', 7, 0, 1), S('window', 9, 0, 1), S('window', 4, 3.5, 1, 270), S('window', 9.5, 5, 2, 180), S('window', 12, 1, 1, 90),
  S('bed', 4.85, 0.95, 1.5), S('nightstand', 5.7, 0.4, 0.5), S('single', 6.6, 0.95, 1.5), S('chest', 7.55, 0.5, 0.7),
  S('shelf', 8.9, 0.45, 1.6), S('dresser', 11.3, 0.5, 1), S('desk', 4.6, 3.4, 1.3, 270), S('stool', 5.3, 3.4, 0.5), S('plant', 4.5, 4.5, 0.7),
  S('rugcircle', 8.2, 3.5, 2.2), S('armchair', 7.5, 3.5, 0.9, 270), S('armchair', 8.9, 3.5, 0.9, 90), S('tea', 8.2, 3.5, 0.6), S('shelf', 9, 2.35, 1.2),
  S('telescope', 5.6, 7.3, 1), S('stool', 6.4, 7.4, 0.5), S('plant', 6.6, 5.5, 0.7),
  RF('slate', 'hip', 3.7, -0.3, 12.3, 5.3), S('stack', 10.8, 1.2, 0.9),
];
/* ---------- ใต้ดิน ---------- */
const sh = (p, d = 4) => p.map((v, i) => (i % 2 ? v : v + d));
const under = [
  G('cave', [5, 1.5, 3, 1.7, 0.6, 3.6, -3, 3.2], 1.8, { o: 1 }), G('cave', sh([-7, -1, -11.4, -0.4, -13, 3, -11.4, 7, -7, 7.6, -4.4, 5.2, -4.6, 1.4]), 1, { z: 1, o: 1 }), G('cave', sh([-12, 0.4, -13.6, -2.4, -13.7, -4.8]), 1.7, { o: 1 }),
  G('water', sh([-11.4, 3.2, -9.4, 1.8, -7.4, 3, -7.6, 5.4, -10, 6]), 1, { z: 1, o: 1 }), G('moss', sh([-6.6, 6.4, -8.6, 7]), 0.9, { o: 1 }), 
  ...[['mushroom', -6, 6, 1], ['mushroom', -5.4, 4.6, 0.7], ['mushroom', -8.6, 0.2, 0.9], ['mushroom', -12, 4.6, 0.8], ['stalag', -6, 0.6, 1.2], ['stalag', -11.2, 6.2, 1], ['crystal', -12.1, 2, 1.2], ['crystal', -13, -1.4, 0.8], ['lily', -9.8, 4.6, 0.8]].map(([m, x, y, w]) => S(m, x + 4, y, w)),
  S('beam', 4.2, 1.6, 1.8, 90), S('beam', 0.4, 3.5, 1.8, 60), S('ladder', -9.7, -5.2, 1.1), S('torch', 6.5, 1.25, 0.6), S('torch', 10, 1.25, 0.6),
  O('door', 8.5, 2, 1), S('keg', 9.5, 2.6, 0.9), S('crate', 8.5, 3.5, 0.8), S('sack', 9.4, 3.5, 0.8), TX('แอ่งน้ำ', -5.4, 3.3, 0.6), TX('ทางขึ้นไปในป่า', -7.4, -5.2, 0.5),
];
const H = (name, role, note) => ({ id: id(), name, role, note, img: '' });
const me = D.me, sp = (key, name, cells, f, x) => ({ id: id(), key, vast: false, name: '', opt: [], crew: [], note: '', haunted: false, roll: '', f, cells, ...x, ...(name ? { name } : {}) });
const bs = (type, size, free, cells, f, x = {}) => ({ id: id(), type, size, free, name: '', note: '', cells, f, ...x });
const specials = [
  sp('workshop', '', rect(0, 0, 4, 4), F1, { opt: ["Carpenter's Tools", "Woodcarver's Tools", "Leatherworker's Tools", "Weaver's Tools", "Tinker's Tools", "Glassblower's Tools"], crew: [H('Bram', 'หัวหน้าช่าง', 'เคยอยู่ทีมตัดไม้ที่ใช้บ้านหลังนี้ งานซ่อมบ้านทั้งหมดก็เป็นฝีมือ Bram'), H('Odette', 'ช่างหนัง', 'ทำเกราะหนัง กระเป๋า และรองเท้า'), H('Finch', 'ลูกมือ', 'มาฝึกงานกับ Bram ได้ครึ่งปี')], note: 'ประตูฝั่งตะวันตกเปิดออกไปลานกองไม้' }),
  sp('library', '', rect(7, 5, 4, 4), F1, { crew: [H('Isolde', 'บรรณารักษ์', 'ใครยืมหนังสือไปต้องลงชื่อกับ Isolde ก่อน')], note: 'ส่วนใหญ่เป็นหนังสือเรื่องพืชและสัตว์ในป่า' }),
  sp('greenhouse', '', rect(12, 1, 4, 4), F1, { crew: [H('Tansy', 'คนดูแลเรือนกระจก', 'เก็บผลไม้จากต้นกลางห้องให้ทุกเช้า')], note: 'เข้าได้จากสุดทางเดินชั้น 1' }),
  sp('garden', 'แปลงสมุนไพร', rect(-8, 1, 4, 4), F1, { opt: ['สมุนไพร'], crew: [H('Tobin', 'คนสวน', 'ปลูกสมุนไพรและคอยซ่อมรั้วที่กวางพัง')], note: 'ทางเข้ารั้วอยู่ฝั่งเดียวกับ Workshop' }),
];
const basics = [
  bs('dining', 'roomy', 'roomy', rect(4, 0, 4, 4), F1, { tx: 'parquet', note: 'โต๊ะยาวนั่งได้หกคน' }), bs('kitchen', 'cramped', '', rect(8, 0, 2, 2), F1, { tx: 'stone' }), bs('parlor', 'roomy', '', rect(1, 5, 4, 4), F1, { tx: 'dark', note: 'เตาผิงเป็นของเดิมที่มากับบ้าน' }),
  bs('bedroom', 'cramped', 'cramped', rect(4, 0, 2, 2), F2, { tx: 'dark', name: 'ห้อง Maren' }), bs('bedroom', 'cramped', '', rect(6, 0, 2, 2), F2, { tx: 'dark', name: 'ห้องรับรอง' }), bs('storage', 'cramped', '', rect(8, 2, 2, 2), B1, { tx: 'stone', name: 'ห้องเก็บของ' }),
];
const tile = (m, c) => c.map(k => `${k},${m}`), mud = rect(10, 0, 2, 2), hall1 = [...rect(0, 4, 12, 1), ...rect(5, 5, 2, 4), ...rect(8, 2, 2, 2)], up2 = [...rect(8, 0, 4, 2), ...rect(4, 2, 6, 2), ...rect(4, 4, 8, 1), ...rect(11, 2, 1, 2)], deck = rect(5, 5, 2, 4), cellar = rect(5, 1, 7, 1);
const UP = ['10,2,n', '10,3,n'], DOWN = ['11,2,s', '11,3,s'];
const floors = [
  { id: B1, name: 'ใต้ดิน 1', b: 1, halls: cellar, ht: tile('stone', cellar), stairs: DOWN, doors: [], art: under },
  { id: F1, name: 'ชั้น 1', halls: [...hall1, ...mud], ht: [...tile('wood', hall1), ...tile('stone', mud)], stairs: [...DOWN, ...UP], doors: [], art: [...outside, ...plants, ...house1] },
  { id: F2, name: 'ชั้น 2', halls: [...up2, ...deck], ht: [...tile('wood', up2), ...tile('dark', deck)], stairs: UP, doors: [], art: house2 },
];
// พื้นที่ทั้งหมดลงช่อง
for (const f of floors) for (const a of f.art.filter(x => x.k === 'g')) f.art = paintLand(f.art.filter(x => x !== a), snapFree(a, (g, x, y) => hits(g, x, y)), a.m, a.o === 1 ? 1 : 0, id);
const send = async (mine, more = {}) => { D = (await api('PATCH', '/bastions/' + D.id, { revs: D.revs, mine, ...more })).doc; };
const member = { ...D.members[0], folk: [H('Old Wick', 'แขกประจำ', 'นักเล่าเรื่องจาก Elmsgate แวะมาพักเดือนละครั้ง')] }, own = k => D[k].map(({ o, ...x }) => x);
{ // พื้นที่รอบบ้าน: แผ่นผังพอดีกับที่ใช้ ไม่มีช่องว่างเหลือ
  const all = rect(FR[0], FR[1], FR[2] - FR[0], FR[3] - FR[1]), inn = c => { const [x, y] = c.split(',').map(Number); return x >= FR[0] && x < FR[2] && y >= FR[1] && y < FR[3]; };
  const put = (m, c) => { floors[1].art = paintLand(floors[1].art, c.filter(inn), m, 0, id); }, bank = x => (x < -5 ? 14 : x < 14 ? 13 : 12);
  put('grass', all); put('forest', all.filter(c => wild(...c.split(',').map(Number))));
  put('road', all.filter(c => ['17', '18'].includes(c.split(',')[1])));
  for (let x = FR[0]; x < FR[2]; x++) put('water', rect(x, bank(x), 1, 3));
  floors[1].fr = FR;
}
upgrade({ floors });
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
  for (const f of d.floors) for (const r of off.filter(x => x.f === f.id)) { const set = new Set(r.cells), wide = new Set(r.cells); if (r.key === 'garden') for (let y = 0; y < 6; y++) for (let x = -9; x < -3; x++) wide.add(`${x},${y}`);
    f.art = f.art.filter(a => (a.k === 's' || a.k === 't') ? !(isOpen(a) ? onRoom(set, a) || (r.key === 'greenhouse' && a.p[0] >= 120 && a.p[1] <= 50) : wide.has(a.p.map(v => Math.floor(v / 10)).join(','))) : !(r.key === 'garden' && a.k === 'l' && a.m === 'fence' && Math.max(...a.p.filter((_, i) => i % 2 === 0)) <= 0) && !(r.key === 'greenhouse' && ((a.k === 'r' && a.m === 'glass') || (a.k === 'l' && a.m === 'metal')))); }
  d.floors.forEach(f => { f.stairs = base || f.b ? f.stairs : f.stairs.filter(c => !c.startsWith('11,') || f.name !== 'ชั้น 1'); });
  for (const k of ['specials', 'basics']) d[k] = d[k].filter(keep); return d;
};
row.growth = [[T1, stage(early, 5, false)], [T2, stage(mid2, 9, false)], [T3, row.doc]].map(([ts, d], i) => ({ n: i + 1, ts, meta: metaOf(d), data: snapOf(d) }));
row.v = 3; // เพิ่มเลขเมื่อเปลี่ยนฐานตัวอย่าง เว็บจริงจะเปลี่ยนตามเอง
writeFileSync(new URL('../js/sample.js', import.meta.url), '// สร้างด้วย scripts/make_sample.mjs ใช้เฉพาะโหมดทดลอง\nexport default ' + JSON.stringify(row) + ';\n');
console.log(c.gp, 'GP free', c.free, '| turn', t.dt, 'DT', t.gp, 'GP | art', row.doc.floors.map(f => f.art.length), JSON.stringify(row).length, 'bytes');
