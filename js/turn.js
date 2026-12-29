// คิดผล Bastion turn: เวลา, ทอยเช็คผีสิง และผลของตารางเหตุการณ์ผีสิง (Worker เป็นคนทอย โหมดทดลองใช้โค้ดเดียวกัน)
import { ROOM } from './rooms.js';
import { turnCost, turnText, applyLine, isHaunted, roomName, sizeOf, defaults, nid, slots } from './rules.js';

/** ทอยเต๋า 1dN แบบไม่เอียง / rig ใช้ในการทดสอบเท่านั้น */
export const rig = [];
let tape = null; // เต๋าของ turn ที่กำลังคิด: old = ผลเดิมที่ทอยไว้ก่อนรอเลือก, out = ผลทั้งหมด [จำนวนหน้า, ผล]
export function die(n) {
  if (!tape) return roll(n);
  const o = tape.old.shift(), v = o && o[0] === n ? o[1] : roll(n); if (o && o[0] !== n) tape.old = []; // ฐานเปลี่ยนจนลำดับเต๋าไม่ตรง ทอยใหม่
  tape.out.push([n, v]); return v;
}
function roll(n) {
  if (rig.length) return rig.shift();
  const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n;
  do crypto.getRandomValues(a); while (a[0] >= top);
  return (a[0] % n) + 1;
}
const pick = L => L[die(L.length) - 1];
const mineOf = (doc, mid) => doc.specials.filter(s => s.o === mid);
const has = (L, ...keys) => L.filter(s => keys.includes(s.key));

/* ---------- ตารางเหตุการณ์ผีสิง (RHW) ---------- */
// [ผลสูงสุดของช่วง, รหัส, ชื่อ, สรุปผลไว้ให้อ่านก่อนเลือก] เรียงตาม 1d100
export const HAUNTS = [
  [7, 'curse', 'Hireling ต้องคำสาป', 'Hireling 1 ห้องต้องคำสาป งานของห้องนั้นใช้เวลา 2 เท่าจนกว่าจะแก้คำสาป'], [15, 'roam', 'วิญญาณเร่ร่อน', 'ห้องที่ยังไม่ผีสิง 1 ห้องกลายเป็นห้องผีสิง'],
  [22, 'friend', 'ผีใจดี', 'ห้อง 1 ห้องที่ผลิตของหรือ GP ได้ผล 2 เท่า นาน 2 turn'], [29, 'closet', 'ห้องลับ', 'เจอช่องลับ 5 ฟุตในฐาน'],
  [38, 'storm', 'พายุสายฟ้า', 'Order Trade ของ turn นี้ไม่มีผล ยกเว้นมี Lightning Generator'], [47, 'dead', 'คนตายเดินได้', 'อันเดธบุกฐาน อาจเสีย Bastion Defender ถ้าไม่มี Defender ห้อง 1 ห้องเสียหาย'],
  [55, 'mist', 'คนหลงหมอก', 'คนแปลกหน้า 1d4 คนมาขอที่พัก'], [63, 'priest', 'นักบวชลึกลับ', 'ทอย 1d6: เลขคี่เป็นนักไล่ผี เลขคู่เป็นนักล่าแม่มดที่อาจทำลายห้อง 1 ห้อง'],
  [71, 'luck', 'เคราะห์ร้าย', 'Order Harvest ของ turn นี้ไม่มีผล'], [79, 'polter', 'ผีป่วน', 'Order Empower และ Research ของ turn นี้ไม่มีผล'],
  [86, 'warp', 'ห้องบิดเบี้ยว', 'ทอย 1d4: 1–3 ห้อง 1 ห้องใหญ่ขึ้นฟรี 4 ต้องเปลี่ยนห้อง 1 ห้องเป็นห้องอื่น'], [93, 'vision', 'ภาพจากอดีต', 'ได้รู้เรื่องในอดีต เหมือนผลของ Legend Lore'], [100, 'caravan', 'คาราวานพเนจร', 'ได้คำทำนาย เหมือนผลของ Augury 1 ครั้ง'],
];
const VOID = { storm: ['Trade'], luck: ['Harvest'], polter: ['Empower', 'Research'] };
export const hauntAt = n => HAUNTS.find(h => n <= h[0]);
/** ทอยตาราง 1d100 / Meditation Chamber ทอย 2 ครั้งแล้วให้ผู้เล่นเลือก ยังไม่ได้เลือกจะคืน { wait: { a, b } } */
function rollTable(doc, mid, me, picks) {
  const once = () => { for (;;) { const n = die(100); if (hauntAt(n)[1] !== 'roam' || mineOf(doc, mid).some(s => !isHaunted(s))) return n; } }, nm = n => `${n} (${hauntAt(n)[2]})`;
  if (!me.calm) { const n = once(); return { h: hauntAt(n), say: `1d100 = ${n}` }; }
  me.calm = 0; const p = picks.shift(); if (p) return { h: hauntAt(p[p.use]), say: `Meditation Chamber ให้ทอย 2 ครั้ง ได้ ${nm(p.a)} กับ ${nm(p.b)} เลือกใช้ ${p[p.use]}` };
  const at = tape.out.length, a = once(), b = once(); if (hauntAt(a) === hauntAt(b)) return { h: hauntAt(a), say: `Meditation Chamber ให้ทอย 2 ครั้ง ได้ ${a} กับ ${b} เป็นเหตุการณ์เดียวกัน` };
  tape.out.length = at; return { wait: { a, b } };
}
/** กำแพงป้องกันล้อมห้องบนชั้นพื้นดินครบทุกด้านไหม */
export function enclosed(doc) {
  const f = doc.floors.find(x => !x.b), w = new Set(doc.walls.filter(x => x.f === f.id).map(x => x.c)), cells = new Set([...doc.basics, ...doc.specials].filter(r => r.f === f.id).flatMap(r => r.cells));
  if (!w.size || !cells.size) return false;
  const P = [...w, ...cells].map(c => c.split(',').map(Number)), [x0, x1] = [Math.min(...P.map(p => p[0])) - 1, Math.max(...P.map(p => p[0])) + 1], [y0, y1] = [Math.min(...P.map(p => p[1])) - 1, Math.max(...P.map(p => p[1])) + 1];
  const seen = new Set([`${x0},${y0}`]), q = [[x0, y0]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const k = `${a},${b}`; if (a < x0 || a > x1 || b < y0 || b > y1 || seen.has(k) || w.has(k)) continue;
      if (cells.has(k)) return false; seen.add(k); q.push([a, b]);
    }
  }
  return true;
}
function attack(doc, mid) {
  const L = mineOf(doc, mid), D = doc.defenders.filter(d => d.n > 0) /* ใช้ร่วมกันทั้งฐาน */, O = [];
  if (!D.length) { const s = pick(L); s.shut = 1; return ['ไม่มี Bastion Defender คอยรับมือ', `**${roomName(s)}** เสียหาย ใช้ไม่ได้ใน Bastion turn ถัดไป แล้วซ่อมเสร็จเองโดยไม่เสียเงิน`]; }
  const wall = enclosed(doc) ? 2 : 0, men = has(L, 'war-room').reduce((n, s) => n + 2 + (s.men || 0), 0), weird = D.filter(d => /unspeakable/i.test(d.name)).reduce((n, d) => n + d.n, 0);
  const dice = Math.max(0, 3 - wall - men - weird), arm = has(L, 'armory').find(s => s.stock), n = arm ? 8 : 6;
  const cut = [wall && 'กำแพงล้อมรอบฐาน −2 ลูก', men && `นายทหาร −${men} ลูก`, weird && `สิ่งจาก Liminal Space −${weird} ลูก`].filter(Boolean); if (cut.length) O.push(cut.join(', '));
  let r = Array.from({ length: dice }, () => die(n)); O.push(dice ? `ทอยเสีย Defender ${dice}d${n}${arm ? ' (คลังของ Armory เต็ม)' : ''}: ${r.join(', ')}` : 'ไม่ต้องทอยเสีย Defender');
  const inf = has(L, 'infirmary')[0]; let again = inf ? (inf.vast ? 4 : 2) : 0;
  if (again && r.includes(1)) { r = r.map(x => (x === 1 && again-- > 0 ? die(n) : x)); O.push(`Triage ของ Infirmary ทอยใหม่เป็น ${r.join(', ')}`); }
  if (arm) { arm.stock = 0; O.push('อุปกรณ์ในคลังของ Armory หมด ต้องสั่ง Trade เติมใหม่'); }
  let lost = r.filter(x => x === 1).length; const gone = [];
  while (lost-- > 0) { const live = D.filter(d => d.n > 0); if (!live.length) break; const d = pick(live.flatMap(x => Array(Math.min(x.n, 50)).fill(x))); d.n--; gone.push(d.name || 'Defender'); }
  doc.defenders = doc.defenders.filter(d => d.n > 0 || !D.includes(d));
  O.push(gone.length ? `เสีย Defender ${gone.length} คน: ${gone.join(', ')}` : 'ไม่เสีย Defender เลย'); return O;
}
/** ผลของเหตุการณ์ คืนข้อความเป็นบรรทัด */
function resolve(doc, mid, me, kind, hit) { // mid, me = เจ้าของห้องที่ทอยได้เหตุการณ์
  const L = mineOf(doc, mid), free = L.filter(s => !isHaunted(s)), ask = o => { // เจ้าของห้องเป็นคนเลือก
    me.pend = [...(me.pend || []), { id: nid(), ...o }].slice(-8); };
  if (!L.length && ['curse', 'friend', 'dead'].includes(kind)) return ['ไม่มีห้องให้เกิดผล'];
  if (kind === 'curse') { const s = pick(L); s.curse = 1; return [`Hireling ของ **${roomName(s)}** ต้องคำสาป ออกจากห้องไม่ได้ และงานของห้องนี้ใช้เวลา 2 เท่าจนกว่าจะแก้คำสาป (เช่น Remove Curse)`]; }
  if (kind === 'roam') { if (!free.length) return ['ทุกห้องผีสิงอยู่แล้ว']; const s = pick(free); s.haunted = true; return [`**${roomName(s)}** กลายเป็นห้องผีสิง`]; }
  if (kind === 'friend') { const s = pick(L); s.ghost = 2; return [`วิญญาณใจดีเข้าสิง Hireling ของ **${roomName(s)}** ถ้าห้องนี้ผลิตของหรือ GP จะได้ 2 เท่า นาน 14 วัน (2 turn)`]; }
  if (kind === 'closet') return ['เจอช่องลับขนาด 5 ฟุตในฐาน วาดเพิ่มในผังได้ 1 ช่อง ข้างในอาจมีบางอย่าง แล้วแต่ DM'];
  if (VOID[kind]) {
    if (kind === 'storm' && has(L, 'lightning-generator').length) return ['Lightning Generator ดูดสายฟ้าไว้ทั้งหมด ไม่มีผลอะไร'];
    return [`Order ${VOID[kind].join(' และ ')} ของ turn นี้ไม่มีผล`, hit.length ? `Order ที่เสียไป: ${hit.map(l => `${roomName(l.s)} (${l.o.n})`).join(', ')} ไม่คิด GP ของ Order เหล่านี้` : 'turn นี้ไม่มี Order ชนิดนั้น'];
  }
  if (kind === 'dead') return ['อันเดธไร้สติกลุ่มหนึ่งเดินออกมาจากหมอกของ The Umbra เข้าโจมตีฐาน แล้วถูกปราบได้', ...attack(doc, mid)];
  if (kind === 'mist') { const n = die(4), bed = doc.basics.some(b => b.type === 'bedroom'); return [`คนแปลกหน้า ${n} คนเดินออกมาจากหมอก ขอที่พัก`, bed ? 'ฐานมี Bedroom ให้พัก ทุกคนจึงอยู่ต่อเป็น Hireling ของฐาน (ไม่มีผลทางกฎ)' : `ฐานไม่มี Bedroom จึงพักอยู่รอบฐาน ${die(4)} วัน แล้วหายกลับเข้าไปในหมอก`]; }
  if (kind === 'priest') {
    const n = die(6), top = `นักบวชคลุมหน้ามาถึงฐาน ทอยเต๋าได้ ${n}`;
    if (n % 2 === 0) {
      const T = has(L, 'ancient-altar', 'arcane-study', 'cabinet-of-curiosities', 'seance-parlor');
      if (!T.length) return [`${top} (เลขคู่): เป็นนักล่าแม่มด แต่ฐานไม่มีห้องที่เขาตามหา`, 'ตามหนังสือจะเกิด Extraordinary Opportunity จากตาราง Bastion Events ซึ่งแคมเปญนี้ไม่ใช้ จึงไม่มีผล'];
      const s = pick(T); doc.specials = doc.specials.filter(x => x !== s); return [`${top} (เลขคู่): เป็นนักล่าแม่มด และทำลาย **${roomName(s)}**`, `เลือก Special Facility ห้องอื่นมาแทนได้ที่แท็บห้อง (ห้ามเป็น ${ROOM[s.key].name})`];
    }
    const T = has(L, 'reliquary', 'sacristy', 'sanctuary', 'sanctum'), H = L.filter(s => isHaunted(s) && !ROOM[s.key].haunted);
    if (!T.length || !H.length) return [`${top} (เลขคี่): เป็นนักไล่ผี`, T.length ? 'ไม่มีห้องที่ไล่ผีได้ เขาจึงเดินทางต่อ' : 'แต่ฐานไม่มี Reliquary, Sacristy, Sanctuary หรือ Sanctum เขาจึงเดินทางต่อ'];
    ask({ t: 'exorcist' }); return [`${top} (เลขคี่): เป็นนักไล่ผี เสนอไล่ผีให้ 1 ห้อง`, 'เจ้าของห้องเลือกห้องได้ที่แท็บ Bastion turn'];
  }
  if (kind === 'warp') {
    const n = die(4);
    if (n === 4) { ask({ t: 'warp' }); return ['ทอย 1d4 ได้ 4: Special Facility 1 ห้องเปลี่ยนเป็นห้องอื่นที่มีคุณสมบัติ', 'เจ้าของห้องเลือกห้องได้ที่แท็บ Bastion turn']; }
    const T = L.filter(s => sizeOf(s) !== 'vast' && !ROOM[s.key].noplan); if (!T.length) return [`ทอย 1d4 ได้ ${n}: ทุกห้องเป็น Vast อยู่แล้ว ไม่มีผล`];
    const s = pick(T); if (sizeOf(s) === 'roomy' && ROOM[s.key].vast) s.vast = true; else s.up = (s.up || 0) + 1;
    return [`ทอย 1d4 ได้ ${n}: **${roomName(s)}** ขยายเป็น ${sizeOf(s) === 'vast' ? 'Vast' : 'Roomy'} ฟรี`];
  }
  if (kind === 'vision') return ['เห็นภาพเหตุการณ์ในอดีต ได้รู้เรื่องของวิญญาณในฐานหรือประวัติของที่ดินแถบนี้ เหมือนได้ผลของ Legend Lore (ถามรายละเอียดจาก DM ได้ทีหลัง)'];
  return ['คาราวานพเนจรที่ได้ยินเรื่องวิญญาณของฐานแวะมาขอพักหนึ่งคืน และตอบแทนด้วยการทำนายดวง ได้ผลเหมือน Augury 1 ครั้ง'];
}

/* ---------- ทำ turn ---------- */
/** ตรวจ plan ที่ส่งมาจากหน้าเว็บ สั่งได้ทุกห้องในฐาน รวมห้องของเพื่อน (R06) */
export function cleanPlan(doc, mid, raw) {
  return (Array.isArray(raw) ? raw : []).slice(0, 60).map(p => {
    const s = p && doc.specials.find(x => x.id === p.sid), o = s && ROOM[s.key].orders[p.i]; if (!o || !Number.isInteger(p.i)) return null;
    const v = defaults(o), q = p.v || {};
    for (const f of o.in || []) {
      const x = q[f.k]; if (x == null) continue;
      if (f.t === 'chk') v[f.k] = x === true; else if (f.t === 'num') v[f.k] = Math.min(f.max, Math.max(f.min, (f.dec ? Math.round(Number(x) * 100) / 100 : Math.floor(Number(x))) || 0));
      else if (f.t === 'sel') { if (f.opts.some(a => a[0] === x)) v[f.k] = x; } else if (f.t === 'haunted') { if (doc.specials.some(r => r.id === x && isHaunted(r) && !ROOM[r.key].haunted)) v[f.k] = x; } else v[f.k] = String(x).replace(/[\u0000-\u001f]/g, ' ').slice(0, f.len || 120);
    }
    return { id: nid(), sid: s.id, i: p.i, v };
  }).filter(Boolean);
}
/**
 * แก้ doc ตามผลของ turn แล้วคืน { t, refs, text }
 * ถ้า Meditation Chamber ทอยได้ 2 เหตุการณ์ที่ต่างกัน จะไม่แก้ doc และคืน { hold: { a, b, dice, picks } } ให้ผู้เล่นเลือกก่อน เพราะบางเหตุการณ์ทำให้ Order ของ turn เดียวกันไม่มีผล
 * เลือกแล้วเรียกซ้ำด้วย dice เดิม และ picks ที่ต่อท้ายด้วย { a, b, use: 'a' | 'b' } เต๋าที่ทอยไปแล้วจึงไม่เปลี่ยน
 */
export function runTurn(doc, mid, plan, { dice = [], picks = [], ...o } = {}) {
  const d = JSON.parse(JSON.stringify(doc)); tape = { old: [...dice], out: [] };
  try { const r = playTurn(d, mid, plan, [...picks], o); if (r.wait) return { hold: { ...r.wait, dice: tape.out, picks } }; Object.assign(doc, d); return r; } finally { tape = null; }
}
function playTurn(doc, mid, plan, picks, { extra = 0, ...say }) {
  const me = doc.members.find(m => m.id === mid), t = turnCost(doc, plan, extra, mid), E = [];
  // ห้องที่ turn นี้เกี่ยวข้อง: ห้องของคนสั่งทั้งหมด และห้องของเพื่อนที่ถูกสั่ง
  const inUse = () => doc.specials.filter(s => s.o === mid || t.lines.some(l => l.s === s));
  for (const s of inUse()) if (s.shut) s.shut = 0;
  for (let T = 1; T <= t.turns; T++) {
    const here = t.lines.filter(l => l.start === T), spook = inUse().filter(s => s.ghost > 0), R = [], tag = t.turns > 1 ? `turn ${T}: ` : '';
    let on = ''; // เจ้าของห้องที่ทอยได้เหตุการณ์ เหตุการณ์เกิดกับห้องของคนนั้น
    for (const l of here) { if (isHaunted(l.s)) { const n = die(6); R.push(`${roomName(l.s)} ได้ ${n}`); if (n === 1) on = on || l.s.o; } if (l.o.fx === 'cleanse' && l.p.v.pay === 'blood') { on = on || l.s.o; R.push('ถวายเลือดที่ Ancient Altar'); } if (l.s.ghost > 0 && ['Craft', 'Harvest', 'Trade'].includes(l.o.o)) l.twice = 1; }
    if (R.length) E.push(`-# ${tag}ทอยเช็คผีสิง 1d6: ${R.join(', ')}${on ? '' : ' → ไม่มีอะไรเกิดขึ้น'}`);
    const ev = on ? rollTable(doc, on, me, picks) : null; if (ev && ev.wait) return ev;
    const host = on && on !== mid && doc.members.find(m => m.id === on), kind = ev && ev.h[1], safe = kind === 'storm' && has(mineOf(doc, on), 'lightning-generator').length;
    const hit = kind && VOID[kind] && !safe ? here.filter(l => VOID[kind].includes(l.o.o)) : [];
    for (const l of hit) l.void = 1;
    for (const l of here) if (!l.void) applyLine(doc, l, me);
    if (ev) E.push(`👻 **${tag}${ev.h[2]}** (${ev.say})${host ? ` เกิดกับห้องของ ${host.char}` : ''}`, ...resolve(doc, on, host || me, kind, hit).map(x => `- ${x}`));
    for (const s of spook) s.ghost--;
  }
  t.pay = t.lines.reduce((n, l) => n + (l.void ? 0 : Math.max(0, l.gp)), 0); t.gain = t.lines.reduce((n, l) => n + (l.void ? 0 : Math.max(0, -l.gp)), 0);
  const refs = {}; return { t, refs, text: turnText(doc, mid, t, { ...say, events: E, refs }) };
}
/** ห้องใหม่ขณะมีห้องผีสิง: ทอยคู่ = ผีสิง คืนข้อความ */
export function hauntNew(doc, s, first) {
  s.roll = ''; s.haunted = !!ROOM[s.key].haunted;
  if (s.haunted) return '';
  if (first) { s.haunted = true; return `**${roomName(s)}** เป็นห้องผีสิงห้องแรกของฐาน`; }
  if (!mineOf(doc, s.o).some(x => x !== s && isHaunted(x))) return '';
  const n = die(6); s.roll = n % 2 ? 'odd' : 'even'; s.haunted = n % 2 === 0;
  return `**${roomName(s)}** ทอยเต๋าได้ ${n} (${s.haunted ? 'เลขคู่): กลายเป็นห้องผีสิง' : 'เลขคี่): ไม่ผีสิง'}`;
}
/** ตัวเลือกที่ค้างจากเหตุการณ์ผีสิง คืนข้อความ หรือ '' ถ้าเลือกไม่ถูก */
export function choose(doc, mid, pid, { room = '', to = '' } = {}) {
  const me = doc.members.find(m => m.id === mid), p = (me.pend || []).find(x => x.id === pid), s = doc.specials.find(x => x.id === room && x.o === mid); if (!p) return '';
  let text = '';
  if (p.t === 'exorcist') {
    if (!room) text = 'ไม่รับข้อเสนอของนักไล่ผี';
    else { if (!s || !isHaunted(s) || ROOM[s.key].haunted) return ''; s.haunted = false; s.roll = ''; text = `นักไล่ผีไล่ผีออกจาก **${roomName(s)}** แล้ว`; }
  } else {
    const r = ROOM[to]; if (!s || !r || r.key === s.key || r.level > me.level || (r.mobile && doc.kind !== 'mobile') || (!r.multi && doc.specials.some(x => x.o === mid && x !== s && x.key === to)) || mineOf(doc, mid).length > slots(20)) return '';
    const n = { id: nid(), o: mid, key: to, vast: false, name: '', opt: [], crew: [], note: '', haunted: false, roll: '', f: '', cells: [] }, was = roomName(s);
    if (!r.noplan && sizeOf(n) === sizeOf(s)) { n.f = s.f; n.cells = s.cells; }
    doc.specials[doc.specials.indexOf(s)] = n; text = [`**${was}** บิดเบี้ยวกลายเป็น **${r.name}**`, hauntNew(doc, n, false)].filter(Boolean).join('\n');
  }
  me.pend = me.pend.filter(x => x !== p); return text;
}
