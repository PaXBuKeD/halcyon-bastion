// คนในฐาน ประวัติของห้อง และภาพการเติบโตของฐาน (ไม่ยุ่งกับหน้าจอ ใช้ทั้งหน้าเว็บและ Worker)
import { ROOM } from './rooms.js';
import { nid, roomName, basicName, sizeOf } from './rules.js';
import { drawn, used, frameOf } from './plan.js';

/* ---------- Hireling ---------- */
export const nameOf = r => (r.key ? roomName(r) : basicName(r));
/** จำนวน Hireling ที่ห้องนี้ได้ตามกฎ */
export function crewNeed(s) {
  const t = ROOM[s.key].hire, v = s.vast && /Vast (\d+)/.exec(t), n = +(v || /(\d+)/.exec(t) || [0, 0])[1]; return n + (s.key === 'war-room' ? s.men || 0 : 0);
}
/** ช่องชื่อแบบเก่า (คั่นด้วยจุลภาค) → รายคน */
export const toCrew = hire => String(hire || '').split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, 14).map(name => ({ id: nid(), name: name.slice(0, 60), role: '', note: '', img: '' }));

/* ---------- ประวัติของห้อง ---------- */
/** เพิ่มบรรทัดที่พูดถึงห้องลงใน refs: { รหัสห้อง: { n ชื่อตอนนั้น, l เลขบรรทัด, t turn, g GP } } / เหตุการณ์ผีสิงเอาหัวข้อมาด้วย */
export function mention(refs, rooms, text, from = 0) {
  const L = text.split('\n'), taken = new Set(Object.values(refs).flatMap(o => o.l)); // บรรทัดของ Order รู้เจ้าของอยู่แล้ว ห้องชื่อซ้ำจะได้ไม่ปนกัน
  for (let i = from, head = -1; i < L.length; i++) {
    if (L[i].startsWith('👻 **')) head = i; else if (!L[i].startsWith('- ')) head = -1;
    if (!taken.has(i)) for (const r of rooms) if (L[i].includes(`**${nameOf(r)}**`)) { const o = (refs[r.id] = refs[r.id] || { n: nameOf(r), l: [], t: 0, g: 0 }); for (const k of [head, i]) if (k >= 0 && !o.l.includes(k)) o.l.push(k); }
  }
  for (const o of Object.values(refs)) o.l.sort((a, b) => a - b); return refs;
}
/** ประวัติของห้องหนึ่ง ใหม่ก่อน: [{ l บันทึก, text, t, g }] */
export function history(doc, id) {
  return doc.log.filter(l => l.rooms && l.rooms[id]).sort((a, b) => b.ts - a.ts).map(l => { const o = l.rooms[id], L = l.text.split('\n'); return { l, text: o.l.map(i => L[i]).filter(x => x != null).join('\n'), t: o.t, g: o.g }; }).filter(x => x.text);
}
/** ห้องทุกห้องที่เคยอยู่ในบันทึก รวมที่รื้อไปแล้ว */
export function pastRooms(doc) {
  const m = new Map(); for (const l of [...doc.log].sort((a, b) => a.ts - b.ts)) for (const [id, o] of Object.entries(l.rooms || {})) m.set(id, { id, name: o.n, gone: true });
  for (const r of [...doc.specials, ...doc.basics]) if (m.has(r.id)) m.set(r.id, { id: r.id, name: nameOf(r) }); return [...m.values()];
}

/* ---------- ภาพการเติบโตของฐาน ---------- */
const all = d => [...d.specials, ...d.basics];
/** ส่วนที่เปลี่ยนแล้วถือว่าฐานโตขึ้น */
export const shape = d => JSON.stringify([d.floors, all(d).map(r => [r.id, r.key || r.type, r.key ? sizeOf(r) : r.size, r.f, r.cells]), d.walls]);
export const hasPlan = d => d.floors.some(f => drawn(d, f));
/** ข้อมูลเท่าที่ต้องใช้วาดผังย้อนหลัง */
export const snapOf = d => ({
  kind: d.kind, floors: d.floors, walls: d.walls, members: d.members.map(({ id, char, level }) => ({ id, char, level })), defenders: [],
  basics: d.basics.map(({ id, o, type, name, size, f, cells, tx }) => ({ id, o, type, name, size, f, cells, ...(tx ? { tx } : {}) })),
  specials: d.specials.map(({ id, o, key, vast, up, name, haunted, f, cells }) => ({ id, o, key, vast, ...(up ? { up } : {}), name, haunted, opt: [], f, cells })),
});
export const metaOf = d => ({ fr: used(d) || frameOf(d), fl: d.floors.filter(f => drawn(d, f)).length, lv: d.members.map(m => [m.char, m.level]), wall: d.walls.length, rooms: all(d).map(r => [r.id, nameOf(r), r.key ? sizeOf(r) : r.size, r.cells.length]) });
/** สิ่งที่ต่างจากภาพก่อนหน้า */
export function growth(was, now) {
  const A = new Map((was ? was.rooms : []).map(r => [r[0], r])), B = new Map(now.rooms.map(r => [r[0], r])), out = { add: [], up: [], del: [], ids: [], say: [] };
  for (const [id, r] of B) { const p = A.get(id); if (!p) { out.add.push(r[1]); out.ids.push(id); } else if (p[2] !== r[2] && ['cramped', 'roomy', 'vast'].indexOf(r[2]) > ['cramped', 'roomy', 'vast'].indexOf(p[2])) { out.up.push(r[1]); out.ids.push(id); } }
  for (const [id, r] of A) if (!B.has(id)) out.del.push(r[1]);
  if (was) { for (const [c, l] of now.lv) { const p = was.lv.find(x => x[0] === c); if (p && l > p[1]) out.say.push(`${c} ขึ้นเป็น Level ${l}`); } if (now.fl > was.fl) out.say.push(`มีเพิ่มเป็น ${now.fl} ชั้น`); if (now.wall > was.wall) out.say.push(`กำแพงป้องกันเพิ่ม ${now.wall - was.wall} ช่อง`); }
  return out;
}
export const MAX_SNAPS = 60;
const dayOf = ts => Math.floor((ts + 7 * 36e5) / 864e5); // วันตามเวลาไทย
/** เก็บภาพของวันนี้ 1 ภาพ แก้หลายครั้งในวันเดียวกันใช้ภาพล่าสุด / store: snaps, putSnap, dropSnap */
export async function record(store, before, doc, now = Date.now()) {
  if (!store.snaps || shape(before) === shape(doc) || (!hasPlan(doc) && !hasPlan(before))) return;
  const L = await store.snaps(doc.id), put = (n, ts, d) => store.putSnap(doc.id, n, ts, metaOf(d), snapOf(d)), last = L.at(-1); let n = last ? last.n + 1 : 1;
  if (!L.length && hasPlan(before) && dayOf(before.updated) !== dayOf(now)) { await put(n, before.updated, before); n++; } // ฐานที่มีอยู่ก่อนเว็บเริ่มเก็บภาพ
  if (last && dayOf(last.ts) === dayOf(now)) n = last.n;
  await put(n, now, doc);
  if (L.length >= MAX_SNAPS && n !== last.n) { let k = 1; for (let i = 1; i < L.length - 1; i++) if (L[i + 1].ts - L[i - 1].ts < L[k + 1].ts - L[k - 1].ts) k = i; await store.dropSnap(doc.id, L[k].n); } // เกินแล้วทิ้งภาพที่ใกล้กันที่สุด ภาพแรกอยู่เสมอ
}
