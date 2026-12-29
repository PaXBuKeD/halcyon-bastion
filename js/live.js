// ร่างร่วมกันแบบเรียลไทม์ ฝั่งหน้าเว็บ: ส่งสิ่งที่แก้ รับของเพื่อน และบอกว่าใครกำลังทำอะไร
import { API_URL } from './config.js';
import { store } from './api.js';
import { merge, moved, partsOf, same } from './merge.js';
import { upgrade } from './open.js';

const cp = o => JSON.parse(JSON.stringify(o));
export const COLORS = ['#e8590c', '#7048e8', '#0c8599', '#c2255c', '#2f9e44', '#1971c2', '#a5620c', '#862e9c'];
/** ctx = { S, me, busy (กำลังลากหรือพิมพ์), dragging, rebase, redraw, official, trouble, gone, out, info } */
export function makeLive({ S, me, busy, dragging, rebase, redraw, official, trouble, gone, out, info }) {
  let ws = null, id = '', sid = '', v = 0, seen = null, sent = null, ready = false, tries = 0, timer = 0, beat = 0, inbox = null, stuck = '', at = {}, atT = 0, applying = false;
  const L = { feed: [], who: [], at: {}, flash: {} };
  const post = o => ws?.readyState === 1 && ws.send(JSON.stringify(o));
  const dirty = () => ready && S.d && seen && !same(partsOf(S.d), seen);
  function join(x) { if (id === x) return; leave(); if (!API_URL || !store.get('hb_token')) return; id = x; open(); }
  function leave() { id = ''; clearTimeout(timer); clearInterval(beat); ready = false; seen = sent = inbox = null; stuck = ''; Object.assign(L, { feed: [], who: [], at: {}, flash: {} }); const w = ws; ws = null; try { w?.close(); } catch { /* */ } }
  function open() {
    const w = ws = new WebSocket(API_URL.replace(/^http/, 'ws') + `/bastions/${id}/live`);
    w.onopen = () => post({ t: 'hi', token: store.get('hb_token') }); w.onmessage = e => { if (w === ws && e.data !== 'pong') hear(JSON.parse(e.data)); };
    w.onclose = e => { if (w !== ws) return; const was = ready; ready = false; sent = null; L.who = []; L.at = {}; info(); if (e.code === 4003 || e.code === 4004) { ws = null; if (was && e.code === 4003) out(); return; } timer = setTimeout(() => id && open(), Math.min(30000, 1000 * 2 ** tries++)); };
    clearInterval(beat); beat = setInterval(() => { if (ws?.readyState === 1) ws.send('ping'); }, 30000);
  }
  function hear(m) {
    if (m.t === 'who') { L.who = m.list; for (const k of Object.keys(L.at)) if (!m.list.some(x => x.sid === k)) delete L.at[k]; at = {}; return info(); }
    if (m.t === 'at') { L.at[m.sid] = m; return info(true); }
    if (m.t === 'gone') return gone();
    if (m.t === 'no') { sent = null; stuck = JSON.stringify(partsOf(S.d)); info(); return trouble(m.code); }
    if (m.t !== 'state') return;
    if (m.sid) { sid = m.sid; tries = 0; L.feed = m.feed || []; }
    if (m.note) { const l = L.feed.at(-1); if (l && l.mid === m.note.mid && l.t === m.note.t) L.feed.pop(); L.feed = [...L.feed, m.note].slice(-30); if (m.by) { for (const r of m.note.r) L.flash[r] = m.note.mid; setTimeout(() => { for (const r of m.note.r) delete L.flash[r]; info(true); }, 3500); } }
    if (m.ack || m.dropped) m.base = sent; if (m.ack || m.stale || m.dropped || m.sid) sent = null;
    inbox = { ...m, base: inbox?.base && !m.base ? inbox.base : m.base }; take();
  }
  /** ใส่ร่างล่าสุดลงในหน้าที่เปิดอยู่ รอถ้ากำลังลากหรือพิมพ์ */
  async function take() {
    if (!inbox || applying) return; if (busy()) { setTimeout(take, 150); return; }
    applying = true;
    try {
      const m = inbox, news = m.updated !== S.doc.updated ? await official() : null; if (inbox !== m || !id) return; if (busy()) return;
      inbox = null; const base = { ...S.doc, ...(m.base || seen || partsOf(S.doc)) }, now = partsOf(S.d), theirs = { ...(news ? upgrade(news) : S.doc), ...m.d };
      const quiet = !news && same(m.d, now); v = m.v; ready = true;
      if (!quiet) { const r = merge(base, S.d, theirs, me()); if (!m.base) rebase(base, theirs); if (news) S.doc = news; S.d = r.doc; if (r.hit.length) trouble('', r.hit); }
      seen = m.d; if (quiet) info(); else redraw(); push();
    } catch { setTimeout(take, 2000); } finally { applying = false; if (inbox) setTimeout(take, 60); }
  }
  let wait = 0;
  /** เรียกทุกครั้งที่หน้าเปลี่ยน ส่งร่างเมื่อมีอะไรต่างไปจริง ๆ ทีละชุด */
  function push() { clearTimeout(wait); wait = setTimeout(() => {
    if (!ready || sent || inbox || !me() || !S.d || dragging()) { if (ready && dragging()) push(); return; } if (!dirty()) return; if (stuck && stuck === JSON.stringify(partsOf(S.d))) return; stuck = '';
    const p = cp(partsOf(S.d)), my = me(), mine = k => p[k].filter(r => r.o === my), was = { ...S.doc, ...seen }, o = {}; if (!same(p.floors, seen.floors)) o.floors = p.floors;
    if (['specials', 'basics', 'walls'].some(k => !same(mine(k), seen[k].filter(r => r.o === my)))) o.mine = { specials: mine('specials'), basics: mine('basics'), walls: mine('walls') };
    const sp = moved(was, { ...S.d, ...p }, my); if (sp.length) o.spots = sp; if (!Object.keys(o).length) return; sent = p; post({ t: 'edit', v, as: S.as || '', p: o }); info();
  }, 200); }
  /** บอกเพื่อนว่าเราอยู่ตรงไหน ใช้เครื่องมืออะไร */
  function here(o) { if (!ready || L.who.length < 2) return; const n = { ...at, ...o }; if (same(n, at)) return; at = n; if (!atT) atT = setTimeout(() => { atT = 0; post({ t: 'at', ...at }); }, 150); }
  return { L, join, leave, push, here, get on() { return ready; }, get seen() { return seen; }, get sid() { return sid; }, get stuck() { return !!stuck; }, synced: () => ready && !sent && !inbox && !dirty(), drop: () => { sent = cp(partsOf(S.d)); post({ t: 'drop', as: S.as || '' }); } };
}
