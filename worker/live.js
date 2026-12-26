/**
 * ร่างร่วมกันแบบเรียลไทม์ (Durable Object 1 ตัวต่อ 1 ฐาน)
 * ร่าง = ผัง ห้อง และกำแพงที่ยังไม่บันทึกจริง ทุกคนในฐานเห็นทันที ไม่จดบันทึก ไม่คิดเงิน ไม่โพสต์ลง Discord
 * แก้ชนกัน: รับเฉพาะคนที่แก้จากร่างรุ่นล่าสุด (v) คนที่ช้ากว่าได้ร่างใหม่ไปรวมที่หน้าเว็บ (js/merge.js) แล้วส่งใหม่
 */
import { merge, same, partsOf } from '../js/merge.js';
import { nameOf, roomsOf } from '../js/layout.js';
import { isOpen, upgrade } from '../js/open.js';
import { setTx } from '../js/tiles.js';
import { ROOM } from '../js/rooms.js';

const cp = o => JSON.parse(JSON.stringify(o)), ids = L => new Map(L.map(x => [x.id, x]));
const FEED = 30, MAX_MSG = 1.5e6;

/** แก้ร่างในนามสมาชิก mid: ห้องของตัวเองแก้ได้ทุกอย่าง ห้องของเพื่อนแก้ได้แค่ตำแหน่ง กำแพงแก้ได้เฉพาะของตัวเอง */
export function editDraft(X, off, draft, mid, p, dm) {
  const d = cp(draft), O = ids(roomsOf(off)), F = ids(off.floors), again = (x, was, clean) => (was && same(x, was) ? cp(was) : clean());
  if (p.floors) { const c = ids(X.cleanFloors(p.floors)); d.floors = [...c.values()].map(f => again((p.floors || []).find(x => x.id === f.id), F.get(f.id), () => f)); }
  if (p.mine) {
    const taken = new Set(roomsOf(d).filter(r => r.o !== mid).map(r => r.id)), seen = new Set();
    for (const [k, max] of [['specials', 8], ['basics', 60]]) {
      const L = (Array.isArray(p.mine[k]) ? p.mine[k] : []).slice(0, max).filter(r => r && X.isId(r.id) && !taken.has(r.id) && !seen.has(r.id) && seen.add(r.id)).map(r => again(r, O.get(r.id), () => {
        const was = O.get(r.id), n = k === 'specials' ? X.cleanSpecial(r, mid, was, dm) : X.cleanBasic(r, mid, was);
        if (!was) { delete n.born; if (n.key) n.haunted = !!ROOM[n.key].haunted; } return n;
      }));
      const at = new Map(d[k].map((r, i) => [r.id, i])); d[k] = [...d[k].filter(r => r.o !== mid), ...L].sort((a, b) => (at.get(a.id) ?? 1e9) - (at.get(b.id) ?? 1e9));
    }
    const by = {}; for (const w of (Array.isArray(p.mine.walls) ? p.mine.walls : []).slice(0, 3000)) if (w && X.isId(w.f)) (by[w.f] = by[w.f] || []).push(w.c);
    d.walls = [...d.walls.filter(w => w.o !== mid), ...Object.keys(by).flatMap(f => X.cells(by[f], 3000).map(c => ({ o: mid, f, c })))];
  }
  if (p.spots) { const R = ids(roomsOf(d)); for (const x of p.spots.slice(0, 700)) { const r = x && R.get(x.id); if (!r || r.o === mid) continue; r.cells = X.cells(x.cells, r.key ? 36 : X.SIZES[r.size] || 4); r.f = r.cells.length && X.isId(x.f) ? x.f : ''; if (!r.key && 'tx' in x) setTx(r, x.tx); } }
  return partsOf(X.finish({ ...off, ...d }, mid));
}
/** ฐานจริงเปลี่ยน (มีคนบันทึก ทำ turn หรือออกจากฐาน): เอาของจริงเป็นหลัก แล้ววางร่างที่ยังค้างทับ */
export function rebaseDraft(was, draft, now, members) {
  const on = new Set(members), none = { members: [], log: [], defenders: [] }, d = merge({ ...none, ...was }, { ...none, ...draft }, { ...none, ...now }, '*').doc, O = ids(roomsOf(was)), N = ids(roomsOf(now)), ok = r => on.has(r.o) && !(O.has(r.id) && !N.has(r.id));
  return { floors: d.floors, basics: d.basics.filter(ok), specials: d.specials.filter(ok), walls: d.walls.filter(w => on.has(w.o)) };
}
/** ทิ้งร่างของสมาชิก mid และส่วนที่ใช้ร่วมกัน ห้องและกำแพงที่เพื่อนยังไม่ได้บันทึกยังอยู่ */
export function dropDraft(off, draft, mid) {
  const d = cp(off), O = ids(roomsOf(off)), used = new Set([...off.walls.map(w => w.f + '|' + w.c), ...roomsOf(off).flatMap(r => r.cells.map(c => r.f + '|' + c))]), on = new Set(off.floors.map(f => f.id)), free = (f, cs) => on.has(f) && cs.every(c => !used.has(f + '|' + c));
  for (const k of ['specials', 'basics']) {
    const R = ids(draft[k]); d[k] = d[k].filter(r => r.o === mid || R.has(r.id)).map(r => (r.o === mid ? r : { ...cp(R.get(r.id)), f: r.f, cells: r.cells }));
    for (const r of draft[k]) if (r.o !== mid && !O.has(r.id)) { const n = cp(r); if (free(n.f, n.cells)) n.cells.forEach(c => used.add(n.f + '|' + c)); else { n.f = ''; n.cells = []; } d[k].push(n); }
  }
  const has = new Set(off.walls.map(w => w.o + w.f + w.c)); for (const w of draft.walls) if (w.o !== mid && !has.has(w.o + w.f + w.c) && free(w.f, [w.c])) { d.walls.push(cp(w)); used.add(w.f + '|' + w.c); }
  return partsOf(d);
}
/** สรุปว่าแก้อะไรไป: { t: ข้อความ, r: ห้องที่โดนแก้, f: ชั้น } */
export function whatChanged(a, b) {
  const out = [], hit = [], A = ids(roomsOf(a)), B = ids(roomsOf(b)), fa = ids(a.floors), fb = ids(b.floors); let at = '';
  const mv = []; for (const r of B.values()) {
    const o = A.get(r.id), n = nameOf(r); if (!o) { out.push(`เพิ่มห้อง ${n}`); hit.push(r.id); continue; }
    if (o.f !== r.f || !same(o.cells, r.cells)) { hit.push(r.id); at = r.f || o.f; mv.push(!o.cells.length ? `วาง ${n}` : !r.cells.length ? `เก็บ ${n} ออกจากผัง` : o.cells.length === r.cells.length ? `ย้าย ${n}` : `แก้รูป ${n}`); }
    else if (!same(o, r)) { hit.push(r.id); out.push(same({ ...o, tx: r.tx }, { ...r, tx: r.tx }) ? `เปลี่ยนพื้นห้อง ${n}` : `แก้รายละเอียด ${n}`); }
  }
  for (const r of A.values()) if (!B.has(r.id)) out.push(`รื้อห้อง ${nameOf(r)}`);
  if (mv.length > 3) out.unshift(`จัดผัง ${mv.length} ห้อง`); else out.unshift(...mv);
  for (const f of fb.values()) if (!fa.has(f.id)) out.push(`เพิ่ม${f.name}`); else if (fa.get(f.id).name !== f.name) out.push(`ตั้งชื่อชั้นเป็น ${f.name}`);
  for (const f of fa.values()) if (!fb.has(f.id)) out.push(`ลบ${f.name}`);
  const w = b.walls.length - a.walls.length; if (w) out.push(`${w > 0 ? 'เพิ่ม' : 'ลบ'}กำแพงป้องกัน ${Math.abs(w)} ช่อง`);
  if (mv.length <= 3) {
    const kinds = new Set(); for (const f of fb.values()) {
      const o = fa.get(f.id); if (!o || same(o, f)) continue; const n = kinds.size; if (!same(o.stairs, f.stairs)) kinds.add('บันได'); else if (!same(o.halls, f.halls)) kinds.add('พื้น'); else if (!same(o.ht, f.ht)) kinds.add('ลายพื้น');
      const pa = ids(o.art || []), pb = ids(f.art || []); for (const id of new Set([...pa.keys(), ...pb.keys()])) { const x = pa.get(id), y = pb.get(id); if (same(x, y)) continue; const z = y || x; kinds.add(z.k === 'r' ? 'หลังคา' : z.k === 'c' || z.k === 'g' ? 'ภูมิประเทศ' : isOpen(z) ? 'ประตูหรือหน้าต่าง' : z.k === 's' ? 'ของตกแต่ง' : z.k === 't' ? 'ข้อความ' : 'ผนัง'); }
      if (!same(o.up || [], f.up || [])) kinds.add('ห้องที่เห็นจากชั้นบน'); if (!same(o.fr, f.fr)) kinds.add('ขนาดแผ่นผัง'); if (kinds.size > n) at = at || f.id;
    }
    if (kinds.size && !mv.length) out.push(`แก้${[...kinds].slice(0, 3).join(', ')}`);
  }
  return { t: out.slice(0, 3).join(' · ') + (out.length > 3 ? ` และอีก ${out.length - 3} อย่าง` : ''), r: hit.slice(0, 40), f: at };
}

const num = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v * 100) / 100)) : null), word = (v, n) => (typeof v === 'string' && /^[\w-]*$/.test(v) ? v.slice(0, n) : '');
export const makeLive = X => class Live {
  constructor(state, env) { this.s = state; this.env = env; this.q = Promise.resolve(); try { state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch { /* ไม่มีในเทสต์ */ } }
  /** ทำทีละอย่าง ไม่ให้การแก้สองคนสลับกันกลางทาง */
  line(fn) { const r = this.q.then(fn); this.q = r.catch(() => {}); return r; }
  say(o, but) { const t = JSON.stringify(o); for (const w of this.s.getWebSockets()) if (w !== but && w.deserializeAttachment()?.sid) try { w.send(t); } catch { /* หลุดไปแล้ว */ } }
  who() { this.say({ t: 'who', list: this.s.getWebSockets().map(w => w.deserializeAttachment()).filter(a => a?.sid).map(({ sid, mid, n, dm }) => ({ sid, mid, n, dm })) }); }
  keep() { return this.s.storage.put('m', JSON.stringify(this.m)); }
  /** โหลดฐานจริง ถ้าเปลี่ยนไปจากที่ร่างนี้เริ่มไว้ ปรับร่างตาม คืนฐานจริง (null = ถูกลบ) */
  async sync(id) {
    if (!this.m) { const t = await this.s.storage.get('m'); this.m = t ? JSON.parse(t) : null; }
    const row = await (await X.store(this.env)).get(id); if (!row) { this.m = null; await this.s.storage.deleteAll(); return null; }
    const doc = upgrade(row.doc), off = partsOf(doc), m = this.m;
    if (!m) { this.m = { v: 1, updated: doc.updated, off, d: cp(off), feed: [] }; await this.keep(); } else if (m.updated !== doc.updated) { Object.assign(m, { d: rebaseDraft(m.off, m.d, off, doc.members.map(x => x.id)), off, updated: doc.updated, v: m.v + 1 }); await this.keep(); }
    return doc;
  }
  state(x) { const { v, updated, d } = this.m; return { t: 'state', v, updated, d, ...x }; }
  note(a, mid, c) { const L = this.m.feed, l = L.at(-1), now = Date.now(); if (l && l.mid === mid && l.t === c.t && now - l.ts < 6e4) l.ts = now; else L.push({ mid, n: a.n, t: c.t, r: c.r, f: c.f, ts: now }); this.m.feed = L.slice(-FEED); return this.m.feed.at(-1); }
  async fetch(req) {
    const [, , id, act] = new URL(req.url).pathname.split('/');
    if (act === 'live') { const [a, b] = Object.values(new WebSocketPair()); this.s.acceptWebSocket(b); b.serializeAttachment({ id }); return new Response(null, { status: 101, webSocket: a }); }
    const W = this.s.getWebSockets(); if (!W.length) return new Response('0');
    return this.line(async () => {
      const doc = await this.sync(id); if (!doc) { this.say({ t: 'gone' }); W.forEach(w => { try { w.close(4004, 'gone'); } catch { /* */ } }); return new Response('gone'); }
      for (const w of W) { const a = w.deserializeAttachment(); if (!a?.sid) continue; const me = doc.members.find(m => m.uid === a.uid); if (!me && !a.dm) { try { w.close(4003, 'out'); } catch { /* */ } } else if ((me?.id || '') !== a.mid) w.serializeAttachment({ ...a, mid: me?.id || '' }); }
      this.say(this.state({ saved: 1 })); this.who(); return new Response('ok');
    });
  }
  webSocketMessage(ws, msg) { return this.line(async () => { try { await this.hear(ws, msg); } catch (e) { console.error('live ' + (e && e.stack)); } }); }
  async hear(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return; let j; try { j = JSON.parse(msg) || {}; } catch { return; }
    const a = ws.deserializeAttachment() || {}, send = o => ws.send(JSON.stringify(o));
    if (j.t === 'hi') {
      const u = await X.verify(j.token, this.env.SESSION_SECRET, 'session'), doc = u && await this.sync(a.id), me = doc && doc.members.find(m => m.uid === u.uid);
      if (!doc || (!me && !u.dm)) return ws.close(4003, 'no');
      const sid = X.newId(8); ws.serializeAttachment({ id: a.id, sid, uid: u.uid, dm: !!u.dm, mid: me ? me.id : '', n: X.str(me ? me.char : u.name, 60) }); send(this.state({ sid, feed: this.m.feed })); return this.who();
    }
    if (!a.sid) return;
    if (j.t === 'at') return this.say({ t: 'at', sid: a.sid, f: word(j.f, 20), x: num(j.x, -300, 300), y: num(j.y, -300, 300), tool: word(j.tool, 12), sel: word(j.sel, 20), tab: word(j.tab, 8) }, ws);
    if (j.t !== 'edit' && j.t !== 'drop') return;
    const doc = await this.sync(a.id); if (!doc) return; const mid = a.dm && X.isId(j.as) && doc.members.some(m => m.id === j.as) ? j.as : a.mid; if (!mid || !doc.members.some(m => m.id === mid)) return;
    if (j.t === 'edit' && j.v !== this.m.v) return send(this.state({ stale: 1 }));
    let d; try { d = j.t === 'drop' ? dropDraft(this.m.off, this.m.d, mid) : editDraft(X, { ...doc, ...this.m.off }, this.m.d, mid, j.p || {}, a.dm); } catch (e) { return send({ t: 'no', code: e.code || 'server' }); }
    const c = j.t === 'drop' ? { t: 'ทิ้งร่างที่ยังไม่ได้บันทึก', r: [], f: '' } : whatChanged(this.m.d, d); this.m.d = d; this.m.v++; const n = c.t ? this.note(a, mid, c) : null; await this.keep();
    send(this.state({ [j.t === 'drop' ? 'dropped' : 'ack']: 1, note: n })); this.say(this.state({ by: a.sid, note: n }), ws);
  }
  webSocketClose(ws) { ws.serializeAttachment(null); try { ws.close(); } catch { /* */ } this.who(); }
  webSocketError(ws) { this.webSocketClose(ws); }
};
