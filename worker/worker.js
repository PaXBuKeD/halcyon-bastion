/**
 * Halcyon Bastion — ระบบหลังบ้าน (Cloudflare Worker + D1)
 * วิธีติดตั้งอยู่ใน README.md
 *
 * Binding : DB (D1 database)
 * Secret  : DISCORD_CLIENT_SECRET, SESSION_SECRET, DISCORD_WEBHOOK (ไม่ใส่ = ไม่โพสต์ลง Discord), BOT_TOKEN (ไม่ใส่ = แท็กและชื่อ thread ไม่เปลี่ยนหลังสร้าง)
 * ตัวแปร  : DISCORD_CLIENT_ID, SITE_URL, GUILD_ID, DM_ROLE_ID, TAG_SOLO, TAG_SHARED, TAG_ABANDONED, TAG_MOBILE, TAG_HAUNTED (ไม่ใส่ก็ได้)
 *
 * ไฟล์ที่วางใน Cloudflare คือ worker/dist.js (รวมกฎและทุกไฟล์ไว้แล้ว สร้างด้วย npm run build)
 * ไฟล์นี้ไม่มีรหัสลับ หน้าเว็บโหมดทดลองใช้ฟังก์ชัน api() ตัวเดียวกันนี้กับข้อมูลในเบราว์เซอร์
 */

import { isTile, setTx, trimTiles } from '../js/tiles.js';
import { isRoof } from '../js/roof.js';
import { makeLive } from './live.js';
import { ROOM } from '../js/rooms.js';
import { PLACE, full } from '../js/places.js';
import { buildCost, buildText, crewNames } from '../js/rules.js';
import { cleanPlan, runTurn, hauntNew, choose, rig } from '../js/turn.js';
import { mention, record, toCrew } from '../js/story.js';
import { sync, postGuide, tagsOf, goodbye } from './discord.js';
import SAMPLE from '../js/sample.js';

const REACH = 250, MAX_FLOORS = 12, MAX_PER_USER = 10;

class Err extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const bad = (code, status = 400) => { throw new Err(status, code); };

/* ---------- ตรวจและทำความสะอาดข้อมูล ---------- */
const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, max).toWellFormed().replace(/\ufffd/g, ''); // ตัดกลางอีโมจิแล้วเหลือครึ่งตัว Discord ไม่รับ
const int = (v, lo, hi, def = lo) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def; };
const isId = v => typeof v === 'string' && /^[a-z0-9]{4,20}$/.test(v);
const arr = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
const url = v => { const s = str(v, 600).trim(); return /^https:\/\/[^\s"'<>\\]+$/.test(s) && URL.canParse(s) && new URL(s).hostname.includes('.') ? s : ''; };
const newId = (n = 10) => { const a = crypto.getRandomValues(new Uint8Array(n)); return Array.from(a, b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
function cells(v, max) {
  const out = new Set();
  for (const c of arr(v, max + 200)) {
    const m = /^(-?\d{1,3}),(-?\d{1,3})$/.exec(c);
    if (m && Math.abs(m[1]) < REACH && Math.abs(m[2]) < REACH) out.add(+m[1] + ',' + +m[2]);
    if (out.size >= max) break;
  }
  return [...out];
}
const SIZES = { cramped: 4, roomy: 16, vast: 36 };

const cleanPlace = b => {
  const p = PLACE[String(b.place)] || bad('no_place'); if (b.kind === 'mobile' && !p.port) bad('no_port');
  return { place: p.id, location: full(p) };
};
const cleanBase = b => ({
  name: str(b.name, 80).trim() || bad('no_name'), ...cleanPlace(b),
  kind: b.kind === 'mobile' ? 'mobile' : 'land', tagline: str(b.tagline, 160), story: str(b.story, 6000),
  images: arr(b.images, 8).map(i => ({ url: url(i && i.url), cap: str(i && i.cap, 120) })).filter(i => i.url),
});
/** ภาพวาดฟรีบนผัง ดูรูปแบบใน js/art.js */
const dec = (v, a, b) => Math.max(a, Math.min(b, Math.round((Number(v) || 0) * 10) / 10));
const word = v => (/^[a-z]{1,16}$/.test(v) ? v : '');
const cleanArt = v => arr(v, 800).filter(withId()).filter(a => ['l', 'g', 's', 't', 'c', 'r'].includes(a.k)).map(a => {
  if (a.k === 'c') { // พื้นที่ลงช่อง: [x, y, ยาว] ต่อแถว
    const q = arr(a.p, 9000), p = []; for (let i = 0; i + 2 < q.length; i += 3) { const x = int(q[i], -REACH, REACH), y = int(q[i + 1], -REACH, REACH); p.push(x, y, int(q[i + 2], 1, REACH - x + 1, 1)); }
    return { id: a.id, k: 'c', m: word(a.m), p, o: a.o ? 1 : 0 };
  }
  if (a.k === 'r') { const p = arr(a.p, 4).map(n => int(n, -REACH * 10, REACH * 10, 0)); return isRoof(a) && p.length === 4 && p[2] !== p[0] && p[3] !== p[1] ? { id: a.id, k: 'r', m: a.m, y: a.y, r: [90, 180, 270].includes(a.r) ? a.r : 0, p, ...(a.a ? { a: 1 } : {}) } : { p: [] }; }
  const loose = a.k === 's' || a.k === 't', p = arr(a.p, loose ? 2 : 600).map(n => (loose ? dec(n, -REACH * 10, REACH * 10) : int(n, -REACH * 10, REACH * 10, 0))); /* ของตกแต่งวางละเอียดได้ถึง 1/100 ช่อง */ if (p.length % 2) p.pop();
  const o = { id: a.id, k: a.k, p };
  if (a.k !== 't') o.m = word(a.m);
  if (a.k !== 'l') o.w = loose ? dec(a.w, 2, 400) || 10 : int(a.w, 2, 400, 10);
  if (a.k === 's') o.r = int(a.r, 0, 359);
  if (a.k === 't') o.t = str(a.t, 60);
  if (a.k === 'l' && word(a.f)) o.f = a.f;
  if (a.z) o.z = 1; if (a.s) o.s = 1; if (a.a) o.a = 1; if (a.k === 's') for (const k of ['e', 'h']) if (a[k]) o[k] = 1; if (a.k !== 'l' && (a.o === 0 || a.o === 1)) o.o = a.o;
  return o;
}).filter(a => a.p.length >= 2 && (a.k === 't' ? a.t : a.m));
const cleanTiles = v => { const m = new Map(); for (const t of arr(v, 3000)) { const q = /^(-?\d{1,3},-?\d{1,3}),([a-z]{1,12})$/.exec(t); if (q && isTile(q[2])) m.set(q[1], q[2]); } return [...m].map(([c, k]) => c + ',' + k); };
const cleanStairs = v => { const m = new Map(); for (const c of arr(v, 600)) { const t = /^(-?\d{1,3},-?\d{1,3})(?:,([neswc]))?$/.exec(c); if (t && cells([t[1]], 1).length) m.set(t[1], t[2] || 'n'); } return [...m].slice(0, 400).map(([c, d]) => c + ',' + d); };
/** ขอบแผ่นผัง [x0, y0, x1, y1] */
const sheet = v => { if (!Array.isArray(v) || v.length !== 4) return {}; const q = v.map(n => int(n, -REACH, REACH, 0)); return q[2] - q[0] >= 4 && q[3] - q[1] >= 4 ? { fr: q } : {}; };
const cleanFloors = v => {
  const seen = new Set();
  const out = arr(v, MAX_FLOORS).filter(f => f && isId(f.id) && !seen.has(f.id) && seen.add(f.id)).map(f => ({
    id: f.id, name: str(f.name, 40).trim() || 'ชั้น', halls: cells(f.halls, 3000), stairs: cleanStairs(f.stairs),
    doors: [...new Set(arr(f.doors, 400).filter(d => /^-?\d{1,3},-?\d{1,3},[nw]$/.test(d)))], art: cleanArt(f.art), ...(f.b ? { b: 1 } : sheet(f.fr)),
    ...(Array.isArray(f.ht) && f.ht.length ? { ht: cleanTiles(f.ht) } : {}), ...(['all', 'none'].includes(f.look) ? { look: f.look } : {}), ...(ups => (ups.length ? { up: ups } : {}))([...new Set(arr(f.up, 80).filter(isId))]),
  })).map(f => trimTiles(f)).sort((a, b) => (b.b || 0) - (a.b || 0)); // ชั้นใต้ดินอยู่ก่อนชั้นบนดินเสมอ
  if (out.length && out.every(f => f.b)) bad('no_floor');
  if (JSON.stringify(out).length > 4e5) bad('too_big', 413);
  return out.length ? out : bad('no_floor');
};
const cleanDef = v => arr(v, 60).filter(d => d && isId(d.id)).map(d => ({
  id: d.id, name: str(d.name, 120), n: int(d.n, 0, 999), src: isId(d.src) ? d.src : '', note: str(d.note, 200),
}));
const withId = v => { const s = new Set(); return x => x && isId(x.id) && !s.has(x.id) && s.add(x.id); };
/** คนในห้องหรือในฐาน */
const cleanCrew = v => arr(v, 20).filter(withId()).map(c => ({ id: c.id, name: str(c.name, 60).trim(), role: str(c.role, 60).trim(), note: str(c.note, 400).trim(), img: url(c.img) })).filter(c => c.name || c.role || c.note);
const cleanMember = m => ({ folk: cleanCrew(m.folk), cid: str(m.cid, 22), char: str(m.char, 60).trim() || bad('no_char'), level: int(m.level, 1, 20, 5) });
const cleanBasic = (r, o, old) => ({
  born: old ? old.born || 0 : Date.now(), // วันที่สร้าง (0 = ไม่รู้)
  id: r.id, o, type: str(r.type, 20), name: str(r.name, 60), size: has(SIZES, r.size) ? r.size : 'cramped', free: ['cramped', 'roomy'].includes(r.free) ? r.free : '',
  note: str(r.note, 600), f: isId(r.f) ? r.f : '', cells: cells(r.cells, SIZES[r.size] || 4), ...(isTile(r.tx) ? { tx: r.tx } : {}),
});
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// สถานะที่ได้จากเหตุการณ์ผีสิงและ Order เซิร์ฟเวอร์เป็นคนจด หน้าเว็บแก้เองไม่ได้ (ยกเว้นกดว่าแก้คำสาปแล้ว)
const STATE = ['up', 'ghost', 'shut', 'stock', 'men'];
const cleanSpecial = (r, o, old, dm) => {
  if (!has(ROOM, r.key)) bad('bad_room');
  const was = old && old.key === r.key ? old : null;
  const s = {
    id: r.id, o, key: r.key, vast: !!r.vast && (ROOM[r.key].vast || !!(was && was.vast)), name: str(r.name, 60),
    opt: arr(r.opt, 9).map(x => str(x, 40)), crew: cleanCrew(r.crew || toCrew(str(r.hire, 400))), note: str(r.note, 600),
    haunted: was ? (dm ? !!r.haunted : !!was.haunted) : false, roll: was ? (dm && !r.haunted ? '' : was.roll || '') : '',
    f: isId(r.f) ? r.f : '', cells: cells(r.cells, 36), born: was ? was.born || 0 : Date.now(),
  };
  if (was) { for (const k of STATE) if (was[k]) s[k] = was[k]; if (was.curse && r.curse) s.curse = 1; }
  return s;
};

/* ---------- ตรวจภาพรวมของฐานหลังแก้ ---------- */
function finish(doc, mid) {
  const floors = new Set(doc.floors.map(f => f.id)), used = new Map();
  for (const r of [...doc.basics, ...doc.specials]) {
    if (r.cells.length && !floors.has(r.f)) { if (r.o !== mid) bad('floor_in_use', 409); r.cells = []; r.f = ''; }
    for (const c of r.cells) { const k = r.f + '|' + c; if (used.has(k)) bad('overlap', 409); used.set(k, 1); }
  }
  if (doc.kind === 'mobile' && doc.walls.length) bad('mobile_wall', 409);
  doc.walls = doc.walls.filter(w => floors.has(w.f) || (w.o !== mid && bad('floor_in_use', 409)));
  for (const w of doc.walls) { const k = w.f + '|' + w.c; if (used.has(k)) bad('overlap', 409); used.set(k, 1); }
  for (const f of doc.floors) {
    f.halls = f.halls.filter(c => !used.has(f.id + '|' + c)); trimTiles(f);
    f.stairs = f.stairs.filter(c => !used.has(f.id + '|' + c.split(',', 2).join(',')));
  }
  return doc;
}

/** ข้อมูลที่ส่งออกไปหน้าเว็บ: ไม่ส่ง Discord ID (ลิงก์รูปโปรไฟล์มี ID อยู่ด้วย จึงส่งให้เฉพาะสมาชิกฐานและ DM) */
function pub(doc, user) {
  const { invite, members, post, pv, ...rest } = doc;
  rest.log = rest.log.map(({ sent, ...l }) => l);
  rest.posted = !!(post && post.thread) && post.v === (pv || 0) && doc.log.every(l => l.sent);
  const me = user && members.find(m => m.uid === user.uid);
  const o = { ...rest, members: members.map(({ uid, avatar, hold, ...m }) => ({ ...m, ...(hold ? { hold: { id: hold.id, a: hold.a, b: hold.b } } : {}), ...(me || (user && user.dm) ? { avatar } : {}) })), me: me ? me.id : '' };
  if (me && doc.founder === me.id) o.invite = invite;
  return o;
}
/** ชื่อ Character มาจากทะเบียนของเจ้าของเท่านั้น หน้าเว็บส่งแค่รหัส (ฐานเก่าที่เคยพิมพ์ชื่อเองใช้ชื่อเดิมต่อได้) */
async function fromRoster(store, uid, m, old) {
  const cid = str(m && m.cid, 22);
  if (old && (!cid || cid === old.cid)) return { ...m, char: old.char, cid: old.cid || '' };
  const c = (cid && (await store.chars(uid)).find(x => x.id === cid)) || bad('no_char');
  return { ...m, char: c.name, cid };
}
const newMember = (user, b) => { const m = cleanMember(b || {}); return { id: newId(), uid: user.uid, dname: str(user.name, 60), avatar: url(user.avatar), ...m, freeLevel: m.level, freeUsed: 0, freeDone: false }; };
/** จดบันทึก พร้อมจำว่าบรรทัดไหนเป็นของห้องไหน (ประวัติของห้อง) */
function addLog(doc, o, l, past = []) {
  const text = str(l.text, 6000), rooms = [...new Map([...past, ...doc.specials, ...doc.basics].filter(r => r.o === o || l.kind === 'turn').map(r => [r.id, r])).values()], refs = mention(l.rooms || {}, rooms, text, l.kind === 'turn' ? 4 : 0);
  doc.log.push({ id: newId(), o, ts: Date.now(), dt: 0, gp: 0, free: 0, ...l, text, rooms: refs });
}
/** ส่วนที่ขึ้นหัวโพสต์ใน Discord เปลี่ยนเมื่อไหร่ต้องแก้โพสต์ */
const face = d => JSON.stringify([d.name, d.place, d.kind, d.tagline, d.images[0], d.floors, d.members.map(m => [m.char, m.level]), d.basics.map(({ note, born, ...r }) => r), d.specials.map(({ note, ghost, shut, stock, men, curse, born, crew, ...r }) => [r, crewNames({ crew: crew || [] })]), d.walls, d.defenders]);

function applyPatch(doc, user, p) {
  const self = doc.members.find(m => m.uid === user.uid);
  const who = user.dm && isId(p.as) ? doc.members.find(m => m.id === p.as) : self;
  if (!who) bad('forbidden', 403);
  const mid = who.id, revs = p.revs || {}, before = p.mine && JSON.parse(JSON.stringify(doc));
  const check = k => { if ((doc.revs[k] || 0) !== (revs[k] || 0)) bad('conflict', 409); doc.revs[k] = (doc.revs[k] || 0) + 1; };

  if (p.base) {
    if (!user.dm && doc.founder !== mid) bad('forbidden', 403);
    check('base'); Object.assign(doc, cleanBase(p.base));
  }
  if (p.floors) { check('floors'); doc.floors = cleanFloors(p.floors); }
  if (p.defenders) { check('defenders'); doc.defenders = cleanDef(p.defenders); }
  if (p.mine) {
    check('m:' + mid);
    const m = p.mine;
    Object.assign(who, cleanMember(m.member || {})); if (m.member?.freeDone) who.freeDone = true;
    if (self && self.id === mid) { who.dname = str(user.name, 60); who.avatar = url(user.avatar); }
    const taken = new Set([...doc.basics, ...doc.specials].filter(r => r.o !== mid).map(r => r.id));
    const mine = (v, max, fn) => arr(v, max).filter(withId()).map(r => (taken.has(r.id) ? bad('bad_id') : fn(r, mid)));
    const olds = Object.fromEntries(doc.specials.filter(r => r.o === mid).map(r => [r.id, r]));
    const specials = mine(m.specials, 8, (r, o) => cleanSpecial(r, o, olds[r.id], user.dm));
    if (!user.dm) for (const old of doc.specials.filter(r => r.o === mid && r.haunted)) {
      const now = specials.find(r => r.id === old.id);
      if (!now || !now.haunted || now.key !== old.key) bad('haunted_locked', 409);
    }
    if (!user.dm && Object.values(olds).some(old => !specials.some(r => r.id === old.id && r.key === old.key) && (who.hold || doc.members.some(m => m.hold && m.hold.plan.some(p => p.sid === old.id))))) bad('turn_held', 409); // turn ที่รอเลือกผลอ้างถึงห้องเหล่านี้อยู่
    // ห้องใหม่: เซิร์ฟเวอร์ตัดสินว่าผีสิงหรือไม่
    const fresh = specials.filter(s => !olds[s.id] || olds[s.id].key !== s.key), says = [];
    doc.specials = [...doc.specials.filter(r => r.o !== mid), ...specials.filter(s => !fresh.includes(s))];
    for (const s of fresh) { const first = doc.hauntedStart && mid === doc.founder && !doc.specials.some(r => r.o === mid); doc.specials.push(s); const t = hauntNew(doc, s, first); if (t) says.push('- ' + t); }
    if (says.length) addLog(doc, mid, { kind: 'haunt', text: 'ห้องใหม่ของฐานผีสิง\n' + says.join('\n') });
    doc.basics = [...doc.basics.filter(r => r.o !== mid), ...mine(m.basics, 60, (r, o) => cleanBasic(r, o, before.basics.find(b => b.id === r.id)))];
    // ลบบันทึกได้ แต่เพิ่มหรือแก้ข้อความเองไม่ได้
    const kept = new Set(arr(m.log, 20000).map(l => l && l.id));
    for (const l of doc.log) if (l.o === mid && before.log.some(x => x.id === l.id) && !kept.has(l.id)) { l.gone = 1; who.freeUsed = Math.max(0, who.freeUsed - l.free); }
    doc.log = doc.log.filter(l => !l.gone);
    const wf = {};
    for (const w of arr(m.walls, 3000)) if (w && isId(w.f)) (wf[w.f] = wf[w.f] || []).push(w.c);
    doc.walls = [...doc.walls.filter(w => w.o !== mid), ...Object.keys(wf).flatMap(f => cells(wf[f], 3000).map(c => ({ o: mid, f, c })))];
  }
  // ผังวาดช่วยกันได้: สมาชิกย้าย วาด หรือเก็บห้องของเพื่อนได้ แต่ขนาด ชื่อ และ Order ของห้องยังเป็นของเจ้าของห้องคนเดียว
  if (p.plan) {
    const todo = arr(p.plan, 700).filter(withId()).map(x => ({ x, r: [...doc.specials, ...doc.basics].find(r => r.id === x.id) })).filter(({ r }) => r && r.o !== mid);
    for (const o of new Set(todo.map(({ r }) => r.o))) check('m:' + o);
    for (const { x, r } of todo) { r.cells = cells(x.cells, r.key ? 36 : SIZES[r.size] || 4); r.f = r.cells.length && isId(x.f) ? x.f : ''; if (!r.key && 'tx' in x) setTx(r, x.tx); }
  }
  finish(doc, mid);
  if (p.mine) {
    const mason = !!p.mason && doc.specials.some(r => r.o === mid && r.key === 'guildhall' && r.opt[0] === 'กิลด์ช่างหิน'), c = buildCost(before, { ...doc, members: before.members }, mid, { mason });
    const refs = {}; if (c.items.length) { who.freeUsed += c.free; addLog(doc, mid, { rooms: refs, kind: 'build', dt: c.dt, gp: Math.round(c.gp), free: c.free, text: buildText(doc, mid, c, { ...purse(p), refs }) }); }
  }
  return doc;
}
const purse = p => ({ dt: p.dt === '' || p.dt == null ? '' : int(p.dt, 0, 1e6), gp: p.gp === '' || p.gp == null ? '' : int(p.gp, 0, 1e9) });
const memberOf = (doc, user, as) => (user.dm && isId(as) ? doc.members.find(m => m.id === as) : doc.members.find(m => m.uid === user.uid)) || bad('forbidden', 403);
/** เพิ่มเลขรุ่นของทุกส่วนที่เปลี่ยนไปจาก turn หน้าเว็บของเพื่อนจะได้รู้ว่าต้องโหลดใหม่ */
function bump(doc, before) {
  const part = (d, id) => JSON.stringify([d.members.find(m => m.id === id), d.specials.filter(r => r.o === id)]);
  for (const m of doc.members) if (part(doc, m.id) !== part(before, m.id)) doc.revs['m:' + m.id] = (doc.revs['m:' + m.id] || 0) + 1;
  if (JSON.stringify(doc.defenders) !== JSON.stringify(before.defenders)) doc.revs.defenders = (doc.revs.defenders || 0) + 1;
}

/** ทำ turn แล้วจด ถ้าต้องให้ผู้เล่นเลือกผลก่อน เก็บ turn ไว้ที่ member.hold โดยยังไม่แก้อย่างอื่น */
function playTurn(doc, before, m, tid, plan, say, past) {
  const last = plan.map(({ sid, i, v }) => ({ sid, i, v })), r = runTurn(doc, m.id, plan, { ...say, ...past }), me = doc.members.find(x => x.id === m.id);
  if (r.hold) me.hold = { id: tid, plan: last, say, ...r.hold };
  else {
    delete me.hold; me.last = last; // last ไว้ให้กดสั่งซ้ำ
    addLog(doc, me.id, { id: tid, kind: 'turn', dt: r.t.dt, gp: Math.max(0, Math.round(r.t.pay - r.t.gain)), text: r.text, rooms: r.refs }, before.specials);
  }
  bump(doc, before);
}

/**
 * API หลัก แยกจากที่เก็บข้อมูล
 * store: list() get(id) insert(doc) update(doc, ver) → bool remove(id)
 */
async function api(store, user, method, path, body = {}) {
  for (const k of ['base', 'mine', 'member', 'revs']) if (k in body && (!body[k] || typeof body[k] !== 'object')) delete body[k];
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'me') return { user: user ? { name: user.name, avatar: user.avatar, dm: !!user.dm } : null };
  if (parts[0] === 'chars' && method === 'GET') return { list: await store.chars((user || bad('login', 401)).uid) };
  if (parts[0] !== 'bastions') bad('not_found', 404);
  const id = parts[1], sub = parts[2];
  if (id && !isId(id)) bad('not_found', 404);
  if (method === 'GET') {
    if (!id) return { list: (await store.list()).map(({ doc }) => { const { log, story, ...d } = pub(doc, user);
    // หน้ารวมใช้แค่ผังชั้นเดียว ไม่ส่งภาพวาดของทุกชั้นไป
    const has = f => (f.art || []).length || [...d.basics, ...d.specials].some(r => r.f === f.id && r.cells.length);
    d.floors = [d.floors.find(f => !f.b && has(f)) || d.floors.find(has) || d.floors.find(f => !f.b)].map(f => (d.images.length ? { ...f, art: [] } : f)); return d; }) };
    if (sub === 'growth') { // ภาพการเติบโต: รายการ หรือภาพเดียว
      if (!parts[3]) return { list: await store.snaps(id) };
      return { doc: (await store.snap(id, int(parts[3], 0, 1e6))) || bad('not_found', 404) };
    }
    const row = await store.get(id); if (!row) bad('not_found', 404);
    if (sub === 'rev') return { updated: row.doc.updated }; // หน้าเว็บถามเป็นระยะว่ามีใครแก้หรือยัง
    if (sub === 'chars') { // ตัวละครของสมาชิกคนนี้ เจ้าตัวกับ DM ดูได้
      const m = user && row.doc.members.find(x => x.id === parts[3]); if (!m || !(user.dm || m.uid === user.uid)) bad('forbidden', 403);
      return { list: await store.chars(m.uid) };
    }
    return { doc: pub(row.doc, user) };
  }
  if (!user) bad('login', 401);

  if (method === 'POST' && !id) {
    const nid = isId(body.id) && body.id.length >= 8 && body.id !== SAMPLE.doc.id ? body.id : newId(), had = await store.get(nid); // หน้าเว็บตั้งเลขมาให้ กดซ้ำตอนเน็ตหลุดจะไม่ได้ 2 ฐาน
    if (had) { if (had.doc.members.some(m => m.id === had.doc.founder && m.uid === user.uid)) return { doc: pub(had.doc, user) }; bad('bad_id', 409); }
    const mine = (await store.list()).filter(r => r.doc.members.some(m => m.uid === user.uid)).length;
    if (mine >= MAX_PER_USER) bad('too_many', 409);
    const m = newMember(user, await fromRoster(store, user.uid, body.member));
    const now = Date.now();
    const doc = {
      id: nid, ...cleanBase(body.base || {}), hauntedStart: !!body.hauntedStart, founder: m.id, members: [m], invite: newId(16),
      floors: [{ id: newId(), name: 'ชั้น 1', halls: [], stairs: [], doors: [], art: [] }],
      basics: [], specials: [], walls: [], defenders: [], log: [], revs: {}, pv: 1, thread: '', post: {}, created: now, updated: now,
    };
    await store.insert(doc);
    return { doc: pub(doc, user) };
  }

  for (let i = 0; i < 4; i++) {
    const row = await store.get(id); if (!row) bad('not_found', 404);
    const doc = row.doc, before = JSON.parse(JSON.stringify(doc)), self = doc.members.find(m => m.uid === user.uid);
    if (method === 'DELETE' && !sub) {
      if (!user.dm && !(self && doc.founder === self.id && doc.members.length === 1)) bad('forbidden', 403);
      await store.remove(id); return { ok: true };
    }
    if (method === 'DELETE' && sub === 'growth' && parts[3]) { if (!user.dm && !(self && doc.founder === self.id)) bad('forbidden', 403); await store.dropSnap(id, int(parts[3], 0, 1e6)); return { list: await store.snaps(id) }; }
    if (method === 'PATCH' && !sub) {
      if (body.mine) { const w = memberOf(doc, user, body.as); body.mine.member = await fromRoster(store, w.uid, body.mine.member, w); }
      applyPatch(doc, user, body);
    }
    else if (method === 'POST' && sub === 'turn') {
      const m = memberOf(doc, user, body.as), tid = isId(body.id) ? body.id : bad('bad_id');
      if (doc.log.some(l => l.id === tid)) return { doc: pub(doc, user), dup: true }; // กดซ้ำ
      if (m.hold) { if (m.hold.id === tid) return { doc: pub(doc, user), dup: true }; bad('turn_held', 409); }
      const plan = cleanPlan(doc, m.id, body.plan); if (!plan.length) bad('no_plan');
      playTurn(doc, before, m, tid, plan, { extra: int(body.extra, 0, 60), note: str(body.note, 600), ...purse(body) }, {});
    } else if (method === 'POST' && sub === 'choose' && body.use) { // Meditation Chamber: เลือกผลแล้วทำ turn ที่ค้างไว้ต่อ
      const m = memberOf(doc, user, body.as), h = m.hold; if (doc.log.some(l => l.id === body.pid)) return { doc: pub(doc, user) }; // กดซ้ำ
      // ต้องส่งเลขที่ทอยได้มาด้วย กันหน้าเก่าเลือกแทนผลชุดใหม่
      if (!h || h.id !== body.pid || !['a', 'b'].includes(body.use) || h[body.use] !== body.n) bad('bad_pick', 409);
      playTurn(doc, before, m, h.id, cleanPlan(doc, m.id, h.plan), h.say, { dice: h.dice, picks: [...h.picks, { a: h.a, b: h.b, use: body.use }] });
    } else if (method === 'POST' && sub === 'choose') {
      const m = memberOf(doc, user, body.as), text = choose(doc, m.id, body.pid, { room: body.room, to: has(ROOM, body.to) ? body.to : '' }) || bad('bad_choice');
      addLog(doc, m.id, { kind: 'haunt', text }, before.specials); bump(doc, before);
    } else if (method === 'POST' && sub === 'join') {
      if (self) return { doc: pub(doc, user) };
      if (!body.code || body.code !== doc.invite) bad('bad_invite', 403);
      if (doc.members.length >= 8) bad('full', 409);
      doc.members.push(newMember(user, await fromRoster(store, user.uid, body.member)));
    } else if (method === 'POST' && sub === 'invite') {
      if (!self || doc.founder !== self.id) bad('forbidden', 403);
      doc.invite = newId(16);
    } else if (method === 'POST' && sub === 'leave') {
      const t = user.dm && body.mid ? doc.members.find(m => m.id === body.mid) : self;
      if (!t) bad('forbidden', 403);
      if (doc.members.length === 1) bad('last_member', 409);
      // ห้อง กำแพง และบันทึกของคนนั้นออกไปกับเขา (R06 Bastion ที่แชร์กัน)
      doc.members = doc.members.filter(m => m !== t);
      for (const k of ['basics', 'specials', 'walls', 'log']) doc[k] = doc[k].filter(r => r.o !== t.id);
      if (doc.founder === t.id) { doc.founder = doc.members[0].id; doc.invite = newId(16); }
    } else bad('not_found', 404);
    doc.updated = Date.now(); if (face(doc) !== face(before)) doc.pv = (doc.pv || 0) + 1;
    if (await store.update(doc, row.ver)) { try { await record(store, before, doc); } catch (e) { console.error(e && e.message); } return { doc: pub(doc, user) }; } // เก็บภาพไม่สำเร็จไม่กระทบการบันทึก
  }
  return bad('busy', 409);
}

/* ---------- D1 ---------- */
let ready = false;
async function d1store(db) {
  if (!ready) {
    await db.prepare('CREATE TABLE IF NOT EXISTS bastions (id TEXT PRIMARY KEY, ver INTEGER NOT NULL, updated INTEGER NOT NULL, data TEXT NOT NULL)').run();
    await db.prepare('CREATE TABLE IF NOT EXISTS growth (id TEXT NOT NULL, n INTEGER NOT NULL, ts INTEGER NOT NULL, meta TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (id, n))').run();
    ready = true;
  }
  const un = r => r && { ver: r.ver, doc: JSON.parse(r.data) };
  return {
    list: async () => (await db.prepare('SELECT ver, data FROM bastions ORDER BY updated DESC LIMIT 300').all()).results.map(un),
    get: async id => un(await db.prepare('SELECT ver, data FROM bastions WHERE id = ?').bind(id).first()),
    insert: d => db.prepare('INSERT INTO bastions (id, ver, updated, data) VALUES (?, 1, ?, ?)').bind(d.id, d.updated, JSON.stringify(d)).run(),
    update: async (d, ver) => (await db.prepare('UPDATE bastions SET ver = ver + 1, updated = ?, data = ? WHERE id = ? AND ver = ?')
      .bind(d.updated, JSON.stringify(d), d.id, ver).run()).meta.changes === 1,
    remove: async id => { await db.prepare('DELETE FROM growth WHERE id = ?').bind(id).run(); return db.prepare('DELETE FROM bastions WHERE id = ?').bind(id).run(); },
    // ภาพการเติบโตของฐาน แยกตารางไว้ ฐานจะได้ไม่บวม
    snaps: async id => (await db.prepare('SELECT n, ts, meta FROM growth WHERE id = ? ORDER BY n').bind(id).all()).results.map(r => ({ n: r.n, ts: r.ts, ...JSON.parse(r.meta) })),
    snap: async (id, n) => { const r = await db.prepare('SELECT data FROM growth WHERE id = ? AND n = ?').bind(id, n).first(); return r && JSON.parse(r.data); },
    putSnap: (id, n, ts, meta, data) => db.prepare('INSERT OR REPLACE INTO growth (id, n, ts, meta, data) VALUES (?, ?, ?, ?, ?)').bind(id, n, ts, JSON.stringify(meta), JSON.stringify(data)).run(),
    dropSnap: (id, n) => db.prepare('DELETE FROM growth WHERE id = ? AND n = ?').bind(id, n).run(),
  };
}

/* ---------- ล็อกอิน Discord ---------- */
const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hkey = s => crypto.subtle.importKey('raw', enc.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
async function sign(o, secret) {
  const p = b64(enc.encode(JSON.stringify(o)));
  return p + '.' + b64(await crypto.subtle.sign('HMAC', await hkey(secret), enc.encode(p)));
}
async function verify(t, secret, use) {
  try {
    const [p, s] = String(t).split('.');
    if (!await crypto.subtle.verify('HMAC', await hkey(secret), unb64(s), enc.encode(p))) return null;
    const o = JSON.parse(new TextDecoder().decode(unb64(p)));
    return o.use === use && o.exp > Date.now() ? o : null;
  } catch { return null; }
}
const UA = { 'User-Agent': 'DiscordBot (https://github.com/PaXBuKeD/halcyon-bastion, 1.0)' };

async function login(req, env, u) {
  const nonce = newId(20);
  const state = await sign({ use: 'state', nonce, n: str(u.searchParams.get('n'), 40).replace(/[^a-z0-9]/gi, ''), exp: Date.now() + 6e5 }, env.SESSION_SECRET);
  const q = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID, response_type: 'code', redirect_uri: u.origin + '/auth/callback',
    scope: 'identify guilds.members.read', state, prompt: 'none',
  });
  return new Response(null, { status: 302, headers: {
    Location: 'https://discord.com/oauth2/authorize?' + q,
    'Set-Cookie': `hb_state=${nonce}; Path=/auth; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
  } });
}
async function callback(req, env, u) {
  const back = h => new Response(null, { status: 302, headers: {
    Location: env.SITE_URL + '#' + new URLSearchParams(h), 'Set-Cookie': 'hb_state=; Path=/auth; Max-Age=0; HttpOnly; Secure; SameSite=Lax', 'Referrer-Policy': 'no-referrer',
  } });
  const st = await verify(u.searchParams.get('state'), env.SESSION_SECRET, 'state');
  const ck = /(?:^|;\s*)hb_state=([a-z0-9]+)/.exec(req.headers.get('Cookie') || '');
  if (!st || !ck || ck[1] !== st.nonce) return back({ err: 'state' });
  if (!u.searchParams.get('code')) return back({ err: 'cancel' });
  const tr = await fetch('https://discord.com/api/v10/oauth2/token', {
    method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: 'authorization_code',
      code: u.searchParams.get('code'), redirect_uri: u.origin + '/auth/callback',
    }),
  });
  if (!tr.ok) return back({ err: 'discord' });
  const { access_token } = await tr.json();
  const mr = await fetch(`https://discord.com/api/v10/users/@me/guilds/${env.GUILD_ID}/member`, { headers: { ...UA, Authorization: 'Bearer ' + access_token } });
  if (!mr.ok) { const j = await mr.json().catch(() => ({})); console.error('member ' + mr.status + ' ' + (j.code || '')); if (j.code === 10004 || j.code === 10007) return back({ err: 'not_member' }); } // 10004 ไม่รู้จักเซิร์ฟเวอร์นี้, 10007 ไม่ใช่สมาชิก
  if (!mr.ok) return back({ err: 'discord' });
  const m = await mr.json(), d = m.user;
  const token = await sign({
    use: 'session', uid: d.id, name: m.nick || d.global_name || d.username,
    avatar: d.avatar ? `https://cdn.discordapp.com/avatars/${d.id}/${d.avatar}.png?size=64` : '',
    dm: !!env.DM_ROLE_ID && (m.roles || []).includes(env.DM_ROLE_ID), exp: Date.now() + 14 * 864e5,
  }, env.SESSION_SECRET);
  return back({ token, n: st.n });
}

/** หน้าเว็บส่งภาพผังมาให้หลังบันทึก: อัปเดตหัวโพสต์ของ thread */
const MAX_PNG = 3e6, PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
async function post(req, env, store, user, id) {
  if (!user) bad('login', 401);
  const row = await store.get(id); if (!row) bad('not_found', 404);
  if (!user.dm && !row.doc.members.some(m => m.uid === user.uid)) bad('forbidden', 403);
  if (!env.DISCORD_WEBHOOK) bad('no_webhook', 409);
  if (Number(req.headers.get('Content-Length')) > 9.5e6) bad('too_big', 413);
  const form = await req.formData().catch(() => bad('bad_form')), files = []; let sum = 0;
  for (let i = 0; i < 6; i++) {
    const file = form.get('p' + i); if (!file || typeof file === 'string') break;
    const h = new Uint8Array(await file.slice(0, 8).arrayBuffer()); sum += file.size;
    if (file.size > MAX_PNG || sum > 9e6 || PNG.some((b, n) => h[n] !== b)) bad('bad_image');
    files.push({ file, name: str(form.get('n' + i), 40) || 'ชั้น' });
  }
  const ok = await sync(store, env, id, files); if (!ok) bad('discord', 502);
  return { doc: pub((await store.get(id)).doc, user) };
}

/** ฐานตัวอย่าง (js/sample.js) sv = รุ่นของตัวอย่าง */
const sampleDoc = () => { const d = JSON.parse(JSON.stringify(SAMPLE.doc)); Object.assign(d, { name: d.name + ' (ตัวอย่าง)', sv: SAMPLE.v, updated: Date.now() }); for (const m of d.members) Object.assign(m, { uid: 'sample', dname: 'ฐานตัวอย่าง', avatar: '' }); return d; };
const sampleGrowth = async store => { for (const g of SAMPLE.growth) await store.putSnap(SAMPLE.doc.id, g.n, g.ts, g.meta, g.data); };
/** ฐานตัวอย่างที่เคยเปิดไว้: เปลี่ยนเป็นรุ่นใหม่ให้เอง ใช้ thread เดิม */
let fresh = false;
async function freshSample(store) {
  const row = await store.get(SAMPLE.doc.id); if (!row || row.doc.sv === SAMPLE.v) return;
  const { invite, post: p, thread, pv, log } = row.doc, d = { ...sampleDoc(), invite, post: p, thread, pv: (pv || 0) + 1 };
  for (const l of d.log) { const was = log.find(x => x.id === l.id); if (was && was.sent) l.sent = was.sent; } // บันทึกที่โพสต์แล้วแก้ย้อนหลังไม่ได้ ไม่โพสต์ซ้ำ
  if (await store.update(d, row.ver)) await sampleGrowth(store);
}

/** DM กดโพสต์วิธีใช้: ข้อความวิธีใช้ + ฐานตัวอย่างใน thread เดียวกัน กดซ้ำ = แก้ข้อความเดิม */
async function guide(env, store, user) {
  if (!user || !user.dm) bad(user ? 'forbidden' : 'login', user ? 403 : 401); if (!env.DISCORD_WEBHOOK) bad('no_webhook', 503);
  const id = SAMPLE.doc.id;
  if (!await store.get(id)) { await store.insert({ ...sampleDoc(), invite: newId(16), post: {}, thread: '', pv: 1 }); await sampleGrowth(store); }
  const doc = (await store.get(id)).doc, P = { thread: doc.post.thread || '', msg: doc.post.msg || '', guide: [...(doc.post.guide || [])] }, was = P.thread; let err = null;
  try { await postGuide(env, P, tagsOf(env, doc)); } catch (e) { err = e; console.error(e.message); }
  for (let i = 0; i < 6; i++) { // เก็บเลขข้อความไว้แม้ส่งไม่ครบ กดซ้ำจะได้ทำต่อ ไม่เปิดโพสต์ซ้ำ
    const row = await store.get(id); Object.assign(row.doc.post, P); if (P.thread) row.doc.thread = `https://discord.com/channels/${env.GUILD_ID}/${P.thread}`; if (P.thread !== was) { row.doc.post.v = -1; for (const l of row.doc.log) delete l.sent; } if (await store.update(row.doc, row.ver)) break;
  }
  if (err) bad('discord', 502); return { doc: pub((await store.get(id)).doc, user) };
}

/** ถามรายชื่อตัวละครจาก Worker ของ Halcyon Desk ซึ่งอ่านทะเบียนใน Notion อยู่แล้ว (service binding ใน wrangler.toml) */
async function roster(env, uid) {
  try { return (await env.DESK.charsOf(uid)).map(({ id, name, cls, level }) => ({ id, name, cls, level })); } catch (e) { console.error('roster ' + (e && e.message)); return bad('roster', 503); }
}

/** Level ในฐานขึ้นตามทะเบียน เพิ่มอย่างเดียว ไม่ลดค่าที่เจ้าตัวกรอก / ทะเบียนไม่บอก Level หรือถามไม่ได้ = คงเดิม */
async function levels(store) {
  const seen = new Map();
  for (const row of await store.list()) {
    let up = 0;
    for (const m of row.doc.members) if (m.cid && m.uid) {
      if (!seen.has(m.uid)) seen.set(m.uid, await store.chars(m.uid));
      const c = seen.get(m.uid).find(x => x.id === m.cid), lv = c ? int(c.level, 0, 20) : 0; if (lv > m.level) { m.level = lv; up = 1; }
    }
    if (up) { row.doc.pv = (row.doc.pv || 0) + 1; await store.update(row.doc, row.ver); } // มีคนบันทึกตัดหน้า รอบหน้าค่อยทำใหม่
  }
}
const LEVEL_GAP = 60e3; let levelAt = 0;

async function handle(req, env, ctx) {
  const u = new URL(req.url);
  const site = new URL(env.SITE_URL).origin;
  const cors = { 'Access-Control-Allow-Origin': site, Vary: 'Origin' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' } });
  if (u.pathname === '/auth/login') return login(req, env, u);
  if (u.pathname === '/auth/callback') return callback(req, env, u);
  const lv = /^\/bastions\/([a-z0-9]{4,20})\/live$/.exec(u.pathname);
  if (lv) return env.LIVE && req.headers.get('Upgrade') === 'websocket' && req.headers.get('Origin') === site ? room(env, lv[1]).fetch(req) : new Response(null, { status: 426 });
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  try {
    const auth = /^Bearer (.+)$/.exec(req.headers.get('Authorization') || '');
    const user = auth ? await verify(auth[1], env.SESSION_SECRET, 'session') : null;
    const store = { ...await d1store(env.DB), chars: uid => roster(env, uid) }, at = /^\/bastions\/([a-z0-9]{4,20})(?:\/(\w+))?$/.exec(u.pathname) || [];
    if (!fresh) { fresh = true; try { await freshSample(store); } catch (e) { fresh = false; console.error('sample ' + (e && e.message)); } }
    if (req.method === 'GET' && env.DESK && (u.pathname === '/bastions' || (at[1] && !at[2])) && Date.now() - levelAt > LEVEL_GAP) { // ทะเบียนตอบช้าไม่ทำให้หน้าเปิดไม่ได้
      levelAt = Date.now(); const job = levels(store).catch(e => console.error('levels ' + (e && (e.code || e.message)))); if (ctx) ctx.waitUntil(job);
      await Promise.race([job, new Promise(r => setTimeout(r, 2500))]);
    }
    if (req.method === 'POST' && at[2] === 'post') return json(await post(req, env, store, user, at[1]));
    if (req.method === 'POST' && u.pathname === '/guide') return json(await guide(env, store, user));
    let body = {};
    if (req.method === 'POST' || req.method === 'PATCH') {
      const t = await req.text();
      if (t.length > 1e6) bad('too_big', 413);
      try { body = JSON.parse(t || '{}'); } catch { bad('bad_json'); } if (!body || typeof body !== 'object' || Array.isArray(body)) bad('bad_json');
    }
    const gone = req.method === 'DELETE' && !at[2] && at[1] ? await store.get(at[1]) : null;
    const out = await api(store, user, req.method, u.pathname, body);
    if (gone) await goodbye(env, gone.doc);
    if (env.LIVE && req.method !== 'GET' && at[1]) { const tell = room(env, at[1]).fetch(`https://live/bastions/${at[1]}/saved`).catch(e => console.error('live ' + e.message)); if (ctx) ctx.waitUntil(tell); else await tell; } // คนที่เปิดฐานนี้อยู่ได้ของใหม่ทันที
    // ผลของ turn ลง thread ทันที ไม่ต้องรอภาพจากหน้าเว็บ
    if (['turn', 'choose'].includes(at[2]) && await sync(store, env, at[1])) out.doc = pub((await store.get(at[1])).doc, user);
    return json(out);
  } catch (e) {
    if (e instanceof Err) return json({ error: e.code }, e.status);
    console.error(e && e.stack);
    return json({ error: 'server' }, 500);
  }
}

/* ---------- ร่างร่วมกันแบบเรียลไทม์ ---------- */
const room = (env, id) => env.LIVE.get(env.LIVE.idFromName(id));
export const Live = makeLive({ cleanFloors, cleanSpecial, cleanBasic, cells, finish, isId, newId, str, verify, SIZES, store: env => d1store(env.DB) });

export default { fetch: handle, _api: api, _sign: sign, _fresh: freshSample, _levels: levels, _rig: rig /* เต๋าล็อกผลสำหรับเทสต์ */ };
