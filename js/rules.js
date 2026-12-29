// กฎ R06: คิดค่าใช้จ่าย ตรวจเงื่อนไข และสร้างข้อความสรุป (ไม่ยุ่งกับหน้าจอ ทดสอบได้ใน node)
import { ROOM, BASICS, beastRoom } from './rooms.js';
import { PLACE, travel, miles, full } from './places.js';

export const SIZE = {
  cramped: { l: 'Cramped', cells: 4, gp: 500, days: 20 },
  roomy: { l: 'Roomy', cells: 16, gp: 1000, days: 45 },
  vast: { l: 'Vast', cells: 36, gp: 3000, days: 125 },
};
const ORDER = ['cramped', 'roomy', 'vast'];
const UP = { cramped: { gp: 500, days: 25 }, roomy: { gp: 2000, days: 80 } };
export const WALL = { gp: 250, days: 10 }, VAST_GP = 2000, TURN = 7, REACH = 250;

export const slots = lv => (lv >= 17 ? 6 : lv >= 13 ? 5 : lv >= 9 ? 4 : lv >= 5 ? 2 : 0);
// up = ขนาดที่เพิ่มจากเหตุการณ์ "ห้องบิดเบี้ยว"
export const sizeOf = s => (s.vast ? 'vast' : ORDER[Math.min(2, ORDER.indexOf(ROOM[s.key].size) + (s.up || 0))]);
export const isHaunted = s => !!(s.haunted || (ROOM[s.key] && ROOM[s.key].haunted) || s.roll === 'even');
export const basicType = b => BASICS.find(t => t[0] === b.type) || ['?', b.type, ''];
export const basicName = b => b.name || basicType(b)[1];
export const roomName = s => s.name || ROOM[s.key].name;
export const fmt = n => Math.round(n * 100) / 100 === 0 ? '0' : (Math.round(n * 100) / 100).toLocaleString('en-US');
export const defCount = doc => doc.defenders.reduce((n, d) => n + d.n, 0);
export const nid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');

/** ค่าก่อสร้างของสมาชิกคนหนึ่ง เทียบก่อนแก้กับหลังแก้ */
export function buildCost(old, now, mid, { mason = false } = {}) {
  const items = [], mine = (d, k) => d[k].filter(r => r.o === mid);
  for (const b of mine(now, 'basics')) {
    const p = old.basics.find(x => x.id === b.id);
    let from = p ? p.size : b.free || null;
    if (!p && !b.free) items.push({ t: `สร้าง ${basicName(b)} (${SIZE[b.size].l})`, gp: SIZE[b.size].gp, days: SIZE[b.size].days, free: 1, room: b.id });
    else while (from !== b.size && ORDER.indexOf(from) < ORDER.indexOf(b.size)) {
      const to = ORDER[ORDER.indexOf(from) + 1];
      items.push({ t: `ขยาย ${basicName(b)} เป็น ${SIZE[to].l}`, ...UP[from], free: 1, room: b.id }); from = to;
    }
  }
  const had = new Set(mine(old, 'walls').map(w => w.f + '|' + w.c));
  const n = mine(now, 'walls').filter(w => !had.has(w.f + '|' + w.c)).length;
  if (n) items.push(mason ? { t: `กำแพงป้องกัน ${n} ช่อง (กิลด์ช่างหินสร้างให้)`, gp: 0, days: n, guild: 1 } : { t: `กำแพงป้องกัน ${n} ช่อง`, gp: n * WALL.gp, days: n * WALL.days, free: 1, wall: 1 });
  for (const s of mine(now, 'specials')) {
    const p = old.specials.find(x => x.id === s.id);
    if (s.vast && !(p && p.key === s.key && p.vast)) items.push({ t: `ขยาย ${roomName(s)} เป็น Vast`, gp: VAST_GP, days: 0, sid: s.id });
  }
  const me = now.members.find(m => m.id === mid);
  const left = me.freeDone ? 0 : Math.max(0, 20 * me.freeLevel - me.freeUsed);
  // Basic Facility หลายห้องสร้างพร้อมกันได้: นับเฉพาะห้องที่ใช้เวลานานที่สุด (ผู้ใช้ตัดสิน 23 ธ.ค. 2026) กำแพงคิดทุกช่อง
  const job = {}; for (const i of items) if (i.room) job[i.room] = (job[i.room] || 0) + i.days;
  const jobs = Object.values(job), walls = items.filter(i => i.wall).reduce((n, i) => n + i.days, 0), freeable = Math.max(0, ...jobs) + walls;
  const free = Math.min(left, freeable);
  return { items, gp: items.reduce((s, i) => s + i.gp, 0), days: freeable, together: jobs.length > 1, guildDays: items.filter(i => i.guild).reduce((s, i) => s + i.days, 0), free, dt: freeable - free, left };
}

/** ปัญหาตามกฎของสมาชิกคนหนึ่ง: [{ id, bad, t }] bad = ผิดกฎ, ไม่ bad = เตือนให้ตรวจเอง */
export function problems(doc, mid) {
  const out = [], me = doc.members.find(m => m.id === mid), sp = doc.specials.filter(s => s.o === mid);
  const add = (id, bad, t) => out.push({ id, bad, t });
  if (me.level < 5) add('', 1, 'Character ต้อง Level 5 ขึ้นไปถึงจะสร้าง Bastion ได้');
  if (sp.length > slots(me.level)) add('', 1, `Special Facility เกิน: มี ${sp.length} ห้อง แต่ Level ${me.level} ได้ ${slots(me.level)} ห้อง`);
  for (const s of sp) {
    const r = ROOM[s.key], n = roomName(s);
    if (r.level > me.level) add(s.id, 1, `${n} ต้อง Level ${r.level} ขึ้นไป`);
    if (!r.multi && sp.find(x => x.key === s.key) !== s) add(s.id, 1, `${r.name} มีได้ห้องเดียว`);
    if (r.mobile && doc.kind !== 'mobile') add(s.id, 1, `${n} ใช้ได้เฉพาะ Bastion เคลื่อนที่`);
    if (r.opt) {
      const need = r.opt.n(s.vast), got = s.opt.slice(0, need).filter(Boolean);
      if (got.length < need) add(s.id, 0, `${n} ยังเลือก ${r.opt.l} ไม่ครบ (${got.length}/${need})`);
      if (!r.opt.dup && new Set(got).size < got.length) add(s.id, 1, `${n} เลือก ${r.opt.l} ซ้ำกัน`);
    }
  }
  for (const z of ['cramped', 'roomy']) if (doc.basics.filter(b => b.o === mid && b.free === z).length > 1) add('', 1, `Basic Facility ฟรีขนาด ${SIZE[z].l} ได้ 1 ห้อง`);
  for (const b of doc.basics.filter(x => x.o === mid)) if (b.cells.length > SIZE[b.size].cells) add(b.id, 1, `${basicName(b)} วาดเกินพื้นที่ (${b.cells.length}/${SIZE[b.size].cells} ช่อง)`);
  for (const s of sp) if (s.cells.length > SIZE[sizeOf(s)].cells) add(s.id, 1, `${roomName(s)} วาดเกินพื้นที่ (${s.cells.length}/${SIZE[sizeOf(s)].cells} ช่อง)`);
  if (doc.kind === 'mobile' && !doc.specials.some(s => s.key === 'navigators-helm')) add('', 1, `Bastion เคลื่อนที่ต้องมี Navigator's Helm (Level 9)${doc.members.length > 1 ? ' อย่างน้อย 1 ห้อง ของใครก็ได้ในฐาน' : ''}`); // ฐานที่แชร์กันมีห้องเดียวพอ (ผู้ใช้ตัดสิน 23 ธ.ค. 2026)
  if (doc.kind === 'mobile' && doc.walls.some(w => w.o === mid)) add('', 1, 'Bastion เคลื่อนที่สร้างกำแพงป้องกันไม่ได้');
  return out;
}

/* ---------- Bastion turn ---------- */
/** mid = คนสั่ง (ฐานที่แชร์กันสั่งห้องของเพื่อนได้ คิดตาม Level ของคนสั่ง) */
export const ctxOf = (doc, s, mid = s.o) => ({
  level: doc.members.find(m => m.id === mid).level, vast: s.vast, opt: s.opt.slice(0, ROOM[s.key].opt ? ROOM[s.key].opt.n(s.vast) : 0).filter(Boolean),
  // ฐานที่แชร์กัน: Defender ใช้ร่วมกันทั้งฐาน (R06) ส่วนผลที่นับ Special Facility อื่น นับเฉพาะของเจ้าของห้อง
  defenders: defCount(doc),
  smithy: doc.specials.some(x => x.key === 'smithy' && x.o === s.o), haunted: doc.specials.filter(x => x.o === s.o && isHaunted(x)).length,
});
export function defaults(order) {
  const v = {};
  for (const f of order.in || []) v[f.k] = f.t === 'sel' ? f.opts[0][0] : f.t === 'num' ? f.def : f.t === 'chk' ? false : '';
  return v;
}
const OPTIONAL = /ถ้ามี|ผู้ร่วมแสดง/;
/** คิด Order 1 อย่าง: { days, turns, gp, warn, show } */
export function orderCost(doc, s, i, v, mid = s.o) {
  const o = ROOM[s.key].orders[i], c = ctxOf(doc, s, mid);
  const days = (o.days ? o.days(v, c) : 7) * (s.curse ? 2 : 1);
  const warn = [o.min && c.level < o.min ? `ต้อง Character Level ${o.min} ขึ้นไป` : '', o.warn ? o.warn(v, c) : ''].filter(Boolean);
  // ช่องที่ต้องกรอก ไม่งั้นโพสต์จะไม่มีชื่อของ
  for (const f of o.in || []) if (f.t === 'text' && !OPTIONAL.test(f.l) && !['names', 'name'].includes(f.k) && !String(v[f.k] || '').trim()) warn.push(`ยังไม่ได้ระบุ "${f.l}"`);
  if (o.fx === 'barrack') {
    const cap = s.vast ? 25 : 12, have = doc.defenders.filter(d => d.src === s.id).reduce((n, d) => n + d.n, 0);
    if (have + Number(v.n) > cap) warn.push(`ค่ายนี้รับได้ ${cap} คน ตอนนี้มี ${have} คน`);
  }
  if (o.fx === 'beast') { const use = doc.defenders.filter(d => d.src === s.id).reduce((n, d) => n + d.n * beastRoom(d.name), 0) + beastRoom(v.b); if (use > 4) warn.push('Menagerie มีที่พอสำหรับสัตว์ขนาด Large 4 ตัวเท่านั้น'); }
  if (o.fx === 'men' && 2 + (s.men || 0) >= 10) warn.push('มีนายทหารครบ 10 คนแล้ว');
  if (s.curse) warn.push('Hireling ต้องคำสาป งานห้องนี้ใช้เวลา 2 เท่า');
  if (o.fx === 'garden' && v.plot === '1' && !s.vast) warn.push('สวนนี้มีสวนเดียว');
  if (o.fx === 'cleanse' && !v.room) warn.push('เลือกห้องที่จะไล่ผีก่อน');
  return { o, days, turns: Math.max(1, Math.ceil(days / TURN)), gp: o.gp ? o.gp(v, c) : 0, warn, show: o.show ? o.show(v, c) : '' };
}
/** plan = [{ id, sid, i, v }] → สรุปทั้งรอบ */
export function turnCost(doc, plan, extra = 0, mid) {
  const per = {}, lines = [];
  for (const p of plan) {
    const s = doc.specials.find(x => x.id === p.sid); if (!s || !ROOM[s.key].orders[p.i]) continue;
    const k = orderCost(doc, s, p.i, p.v, mid);
    // start = turn ที่เริ่ม Order นี้ ห้องที่เสียหาย (shut) ต้องข้าม turn แรก
    const at = per[p.sid] ?? (s.shut || 0); per[p.sid] = at + k.turns; lines.push({ p, s, start: at + 1, ...k });
  }
  const turns = Math.max(plan.length ? 1 : 0, Number(extra) || 0, ...Object.values(per));
  return {
    turns, dt: turns * TURN, lines, per,
    pay: lines.reduce((n, l) => n + Math.max(0, l.gp), 0), gain: lines.reduce((n, l) => n + Math.max(0, -l.gp), 0),
    haunted: lines.filter(l => isHaunted(l.s)),
  };
}
function detail(doc, l) {
  const bits = [];
  for (const f of l.o.in || []) {
    const v = l.p.v[f.k];
    if (f.t === 'chk') { if (v) bits.push(f.l); continue; }
    if (v === '' || v == null || (f.t === 'num' && !Number(v))) continue;
    if (f.t === 'haunted') { const r = doc.specials.find(x => x.id === v); if (r) bits.push(`${f.l}: ${roomName(r)}`); continue; }
    const s = f.t === 'sel' ? (f.opts.find(o => o[0] === v) || [, v])[1] : f.t === 'num' ? fmt(Number(v)) : v;
    bits.push(f.t === 'text' && ['item', 'name'].includes(f.k) ? s : `${f.l}: ${s}`);
  }
  return bits.join(', ');
}
const left = (dt, useDt, gp, useGp) => [['DT', dt, useDt], ['GP', gp, useGp]].filter(x => x[1] !== '' && x[1] != null).map(([l, has, use]) => `${l} คงเหลือ: ${fmt(Number(has) - use)}`).join(' / ');
export function turnText(doc, mid, t, { dt = '', gp = '', note = '', events = null, refs = null } = {}) {
  const me = doc.members.find(m => m.id === mid);
  const L = [`🏡 **Bastion turn: ${doc.name}**`, `${me.char} (Level ${me.level})`, '', `ใช้ ${t.turns} turn = **${t.dt} DT** / จ่าย **${fmt(t.pay)} GP**${t.gain ? ` / ได้ **${fmt(t.gain)} GP**` : ''}`, left(dt, t.dt, gp, t.pay - t.gain), ''].filter((x, i, a) => x !== '' || a[i - 1] !== '');
  for (const l of t.lines) {
    const d = detail(doc, l);
    if (refs) { const o = (refs[l.s.id] = refs[l.s.id] || { n: roomName(l.s), l: [], t: 0, g: 0 }); o.l.push(L.length, L.length + 1); o.t += l.turns; o.g += l.void ? 0 : l.gp; }
    const of = l.s.o !== mid && doc.members.find(m => m.id === l.s.o);
    L.push(`**${roomName(l.s)}${isHaunted(l.s) ? ' 👻' : ''}**${of ? ` (ห้องของ ${of.char})` : ''} ${l.o.o ? l.o.o + ': ' : ''}${l.o.n}${d ? ' (' + d + ')' : ''}`);
    L.push(`-# ${l.turns} turn${l.void ? ' · ❌ ไม่มีผลเพราะเหตุการณ์ผีสิง' : l.gp ? ` · ${l.gp > 0 ? 'จ่าย' : 'ได้'} ${fmt(Math.abs(l.gp))} GP` : ''}${l.twice && !l.void ? ' · ✨ ผีใจดีช่วย ได้ของหรือ GP ที่ผลิต 2 เท่า' : ''}${l.show ? ' · ' + l.show : ''}${l.o.dice && !l.void ? ' · 🎲 ทอยใน thread ด้วย Avrae' : ''}${l.o.dm ? ' · รอ DM' : ''}`);
  }
  if (events && events.length) L.push('', ...events);
  else if (!events && t.haunted.length) L.push('', `👻 สั่ง Order ห้องผีสิง ${t.haunted.length} ครั้ง เว็บจะทอยเช็คให้ตอนกดทำ turn`);
  if (note) L.push('', note);
  return L.join('\n');
}
export function buildText(doc, mid, c, { dt = '', gp = '', refs = null } = {}) {
  const me = doc.members.find(m => m.id === mid);
  if (refs) c.items.forEach((i, k) => { const r = [...doc.basics, ...doc.specials].find(x => x.id === (i.room || i.sid)); if (r) { const o = (refs[r.id] = refs[r.id] || { n: r.key ? roomName(r) : basicName(r), l: [], t: 0, g: 0 }); o.l.push(3 + k); o.g += i.gp; } });
  return [`🔨 **ก่อสร้าง: ${doc.name}**`, `${me.char} (Level ${me.level})`, '',
    ...c.items.map(i => `- ${i.t}: ${fmt(i.gp)} GP${i.days ? `, ${i.days} วัน` : ''}`), '',
    `${c.together ? `-# Basic Facility สร้างพร้อมกัน นับเวลาตามห้องที่นานที่สุด รวม ${c.days} วัน\n` : ''}จ่าย **${fmt(c.gp)} GP** / ใช้ **${c.dt} DT**${c.free ? ` (ใช้เวลาก่อสร้างฟรี ${c.free} วัน)` : ''}`,
    left(dt, c.dt, gp, c.gp)].join('\n').trim();
}
/** ที่ตั้งเป็นบรรทัด: ชื่อ, ระยะ, เวลาเดินทาง */
export function placeLines(doc) {
  const p = PLACE[doc.place]; if (!p) return [doc.location || 'ยังไม่ได้เลือกที่ตั้ง'];
  return [(doc.kind === 'mobile' ? 'ท่าประจำ: ' : '') + full(p), miles(p) + (p.mi ? ' · ' + travel(p).join(' · ') : '')];
}
/** ชื่อ Hireling ของห้อง คั่นด้วยจุลภาค */
export const crewNames = s => (s.crew ? s.crew.map(c => c.name).filter(Boolean).join(', ') : s.hire || '');
/** เนื้อหาโพสต์แรกของ thread ตามหัวข้อ "Thread ของ Bastion" */
export function postText(doc) {
  const many = doc.members.length > 1, by = r => { const m = doc.members.find(x => x.id === r.o); return many && m ? ` [${m.char}]` : ''; };
  const L = [...placeLines(doc).map((x, i) => (i ? '-# ' : '📍 ') + x), doc.kind === 'mobile' ? '⚓ Bastion เคลื่อนที่' : '', doc.tagline ? `> ${doc.tagline}` : '',
    `**เจ้าของ:** ${doc.members.map(m => `${m.char} (Level ${m.level})`).join(', ')}`, '', '**Special Facility**',
    ...(doc.specials.length ? doc.specials.map(s => `- ${roomName(s)}${s.name ? ` (${ROOM[s.key].name})` : ''} · ${SIZE[sizeOf(s)].l}${isHaunted(s) ? ' · 👻 ผีสิง' : ''}${s.opt.filter(Boolean).length ? ' · ' + s.opt.filter(Boolean).join(', ') : ''}${crewNames(s) ? ' · Hireling: ' + crewNames(s) : ''}${by(s)}`) : ['- ยังไม่มี']),
    '', '**Basic Facility**', ...(doc.basics.length ? doc.basics.map(b => `- ${basicName(b)} · ${SIZE[b.size].l}${by(b)}`) : ['- ยังไม่มี'])];
  if (doc.walls.length) L.push(...doc.members.map(m => [m, doc.walls.filter(w => w.o === m.id).length]).filter(x => x[1]).map(([m, n]) => `- กำแพงป้องกัน ${n} ช่อง${by({ o: m.id })}`));
  L.push('', `**Bastion Defender** ${defCount(doc)}`, ...doc.defenders.map(d => `- ${d.name || 'Defender'} × ${d.n}${d.note ? ` (${d.note})` : ''}`));
  return L.filter((x, i, a) => x !== '' || (i && a[i - 1] !== '')).join('\n');
}

/** ผลของ Order 1 อย่างที่เว็บจดให้ได้เลย (ที่ไม่ต้องทอย) */
export function applyLine(doc, { s, o, p: { v } }, me) {
  if (o.fx === 'barrack' && Number(v.n)) doc.defenders.push({ id: nid(), name: v.names || 'Guard', n: Number(v.n), src: s.id, note: roomName(s) });
  if (o.fx === 'beast' || o.fx === 'construct') doc.defenders.push({ id: nid(), name: [v.name, v.b === '*' ? 'สัตว์ที่ DM อนุญาต' : v.b].filter(Boolean).join(' · '), n: 1, src: s.id, note: roomName(s) });
  if (o.fx === 'garden') { while (s.opt.length < 2) s.opt.push(''); s.opt[Number(v.plot)] = v.to; }
  if (o.fx === 'cleanse') { const r = doc.specials.find(x => x.id === v.room); if (r) { r.haunted = false; r.roll = ''; } }
  if (o.fx === 'stock') s.stock = 1;
  if (o.fx === 'men') s.men = Math.min(8, (s.men || 0) + 1);
  if (o.fx === 'calm') me.calm = 1;
}

/* ---------- ผังห้อง ---------- */
/** ช่องที่ถูกใช้แล้วบนชั้นหนึ่ง: 'x,y' → { kind, r } */
export function occupied(doc, f) {
  const m = new Map();
  for (const k of ['basics', 'specials']) for (const r of doc[k]) if (r.f === f) for (const c of r.cells) m.set(c, { kind: k, r });
  for (const w of doc.walls) if (w.f === f) m.set(w.c, { kind: 'walls', r: w });
  return m;
}
/** หาที่ว่างวางห้องสี่เหลี่ยมจัตุรัส ใกล้จุด [cx, cy] ที่สุด */
export function autoPlace(doc, f, room, size, [cx, cy] = [0, 0]) {
  const n = Math.sqrt(SIZE[size].cells), occ = occupied(doc, f);
  for (const [c, o] of occ) if (o.r === room) occ.delete(c);
  const X = Math.round(cx - n / 2), Y = Math.round(cy - n / 2);
  for (let r = 0; r < 80; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx += Math.abs(dy) === r ? 1 : 2 * r || 1) {
    const cs = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) cs.push(`${X + dx + i},${Y + dy + j}`);
    if (cs.every(c => !occ.has(c) && c.split(',').every(v => Math.abs(v) < REACH))) return cs;
  }
  return null;
}
