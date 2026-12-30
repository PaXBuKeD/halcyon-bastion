// ทดสอบ: node tests/run.mjs (Node 22 ขึ้นไป)
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/worker.js';
import { ROOMS, ROOM } from '../js/rooms.js';
import * as R from '../js/rules.js';
import { planSvg } from '../js/plan.js';
import * as A2 from '../js/art.js';
import * as Y from '../js/layout.js';
import fs from 'node:fs';
import * as T2 from '../js/turn.js';
import { PLACES, PLACE, travel, miles } from '../js/places.js';
let n = 0; const t = async (name, f) => { await f(); n++; console.log('✓', name); };
const cp = o => JSON.parse(JSON.stringify(o));

/* ---------- D1 จำลองด้วย sqlite ---------- */
const db = new DatabaseSync(':memory:');
const DB = { prepare: q => { let a = []; const s = { bind: (...x) => { a = x; return s; }, run: async () => ({ meta: { changes: Number(db.prepare(q).run(...a).changes) } }), all: async () => ({ results: db.prepare(q).all(...a) }), first: async () => db.prepare(q).get(...a) || null }; return s; } };
const ROSTER = [...'ABCDEFGH'].map(x => ({ id: x, name: x, cls: 'Wizard 9', level: 9 }));
const env = { DESK: { charsOf: async uid => (uid === '999' ? [{ id: 'Z', name: 'Zed', cls: 'Bard', level: 0, uid }] : ROSTER) }, DB, SESSION_SECRET: 'x'.repeat(40), DISCORD_CLIENT_ID: '1', DISCORD_CLIENT_SECRET: 's', SITE_URL: 'https://site.test/b/', GUILD_ID: '99', DM_ROLE_ID: '7' };
const tok = (uid, dm = false, exp = Date.now() + 1e6, use = 'session', sec = env.SESSION_SECRET) => worker._sign({ use, uid, name: 'U' + uid, avatar: '', dm, exp }, sec);
const T = { a: await tok('111'), b: await tok('222'), c: await tok('333'), dm: await tok('444', true) };
const api = async (who, method, path, body) => { const r = await worker.fetch(new Request('https://w.test' + path, { method, headers: who ? { Authorization: 'Bearer ' + (T[who] || who) } : {}, body: body && JSON.stringify(body) }), env); return { s: r.status, ...(await r.json()), h: r.headers }; };
const mk = (o = {}) => ({ base: { name: 'ฐาน', place: 'drywell', kind: 'land' }, member: { cid: 'A', level: 9 }, ...o });
const mineOf = d => ({ member: d.members.find(m => m.id === d.me), basics: d.basics.filter(r => r.o === d.me), specials: d.specials.filter(r => r.o === d.me), walls: d.walls.filter(r => r.o === d.me), log: d.log.filter(r => r.o === d.me) });
const sp = (key, x = {}) => ({ id: R.nid(), key, vast: false, name: '', opt: [], crew: [], note: '', haunted: false, roll: '', f: '', cells: [], ...x });
const bs = (x = {}) => ({ id: R.nid(), type: 'bedroom', name: '', size: 'cramped', free: '', note: '', f: '', cells: [], ...x });

await t('ข้อมูลห้องครบ 43 ห้อง และทุก Order คิดค่าได้', () => {
  assert.equal(ROOMS.length, 43);
  for (const r of ROOMS) for (const vast of [false, true]) for (const lv of [5, 9, 13, 17, 20]) {
    const s = sp(r.key, { o: 'mmmm', vast, opt: r.opt ? r.opt.c.slice(0, r.opt.n(vast)).map(c => c[0]) : [] });
    const d = { name: 'x', members: [{ id: 'mmmm', level: lv, char: 'A' }], specials: [s], basics: [], walls: [], defenders: [] };
    r.orders.forEach((o, i) => { const v = R.defaults(o), k = R.orderCost(d, s, i, v); assert.ok(Number.isFinite(k.gp) && k.turns >= 1, r.key + o.n); const tt = R.turnText(d, 'mmmm', R.turnCost(d, [{ id: 'p', sid: s.id, i, v }])); assert.ok(!/undefined|NaN/.test(tt), tt); });
  }
});
const doc1 = (lv, specials, x = {}) => ({ name: 'x', kind: 'land', members: [{ id: 'mmmm', level: lv, char: 'A', freeLevel: lv, freeUsed: 0, freeDone: false }], specials: specials.map(s => ({ ...s, o: 'mmmm' })), basics: [], walls: [], defenders: [], floors: [{ id: 'ffff', name: '1', halls: [], stairs: [], doors: [] }], ...x });
const cost = (d, i, v = {}, k = 0) => R.orderCost(d, d.specials[k], i, { ...R.defaults(ROOM[d.specials[k].key].orders[i]), ...v });
await t('ค่า Order ตรงกับ Compendium', () => {
  let d = doc1(9, [sp('arcane-study')]);
  assert.deepEqual([cost(d, 2, { r: 'uncommon' }).gp, cost(d, 2, { r: 'uncommon' }).turns], [200, 2]);
  assert.deepEqual([cost(d, 2, { r: 'common' }).gp, cost(d, 2, { r: 'common' }).turns], [50, 1]);
  assert.deepEqual([cost(d, 2, { r: 'uncommon', use: true }).gp, cost(d, 2, { r: 'uncommon', use: true }).turns], [100, 1]);
  assert.equal(cost(doc1(5, [sp('arcane-study')]), 2, { item: 'x' }).warn.length, 1); assert.deepEqual(cost(doc1(9, [sp('arcane-study')]), 2).warn, ['ยังไม่ได้ระบุ "Magic Item"']);
  d = doc1(9, [sp('smithy')]); assert.deepEqual([cost(d, 0, { price: 1500 }).gp, cost(d, 0, { price: 1500 }).days, cost(d, 0, { price: 1500 }).turns], [750, 150, 22]);
  d = doc1(5, [sp('armory')], { defenders: [{ n: 4 }] }); assert.equal(cost(d, 0).gp, 500);
  d = doc1(5, [sp('armory'), sp('smithy')], { defenders: [{ n: 4 }] }); assert.equal(cost(d, 0).gp, 250);
  assert.deepEqual([5, 9, 13, 17].map(l => cost(doc1(l, [sp('storehouse')]), 1, { price: 100 }).gp), [-110, -120, -150, -200]);
  assert.equal(cost(doc1(5, [sp('storehouse')]), 0, { price: 501, item: 'x' }).warn.length, 1);
  assert.deepEqual([9, 13, 17].map(l => cost(doc1(l, [sp('stable')]), 1, { price: 100 }).gp), [-120, -150, -200]);
  assert.equal(cost(doc1(9, [sp('cabinet-of-curiosities')]), 0, { r: '6000' }).turns, 4);
  d = doc1(17, [sp('construct-forge')]); assert.deepEqual([cost(d, 0, { b: 'Shield Guardian' }).gp, cost(d, 0, { b: 'Shield Guardian' }).turns], [25000, 9]);
  d = doc1(13, [sp('artificers-forge')]); assert.deepEqual([cost(d, 0, { r: 'uncommon' }).gp, cost(d, 0, { r: 'uncommon' }).turns], [200, 1]);
  assert.equal(cost(doc1(13, [sp('menagerie')]), 0, { b: 'Owlbear' }).gp, 3500);
});
await t('turn: ห้องที่ใช้นานสุดเป็นตัวกำหนด ห้องอื่นสั่งซ้ำได้', () => {
  const d = doc1(9, [sp('smithy'), sp('garden')]), [a, g] = d.specials, G = () => ({ id: R.nid(), sid: g.id, i: 0, v: {} });
  const r = R.turnCost(d, [{ id: '1', sid: a.id, i: 0, v: { price: 140, item: '' } }, G(), G()]);
  assert.deepEqual([r.turns, r.dt, r.pay], [2, 14, 70]);
});
await t('จำนวนห้องตาม Level และการตรวจกฎ', () => {
  assert.deepEqual([4, 5, 8, 9, 12, 13, 16, 17, 20].map(R.slots), [0, 2, 2, 4, 4, 5, 5, 6, 6]);
  const bad = d => R.problems(d, 'mmmm').filter(p => p.bad).length;
  assert.equal(bad(doc1(5, [sp('library'), sp('smithy')])), 0);
  assert.equal(bad(doc1(5, [sp('library'), sp('smithy'), sp('armory')])), 1);
  assert.equal(bad(doc1(5, [sp('library'), sp('library')])), 1);
  assert.equal(bad(doc1(5, [sp('barrack'), sp('barrack')])), 0);
  assert.equal(bad(doc1(5, [sp('theater')])), 1);
  assert.equal(bad(doc1(9, [sp('navigators-helm')])), 1);
  assert.equal(bad(doc1(9, [sp('navigators-helm')], { kind: 'mobile' })), 0); assert.equal(bad(doc1(9, [sp('library')], { kind: 'mobile' })), 1);
  { const s = doc1(9, [sp('library')], { kind: 'mobile' }); s.members.push({ ...s.members[0], id: 'nnnn', char: 'B' }); assert.equal(bad(s), 1); s.specials.push(sp('navigators-helm', { o: 'nnnn' })); assert.deepEqual(['mmmm', 'nnnn'].map(m => R.problems(s, m).filter(p => p.bad).length), [0, 0]); } // เพื่อนมีให้แล้ว
});
await t('ค่าก่อสร้าง: ฟรี 2 ห้อง ขยาย กำแพง เวลาฟรี Vast', () => {
  const o = doc1(5, []), b = x => ({ ...bs(x), o: 'mmmm' });
  let d = cp(o); d.basics = [b({ free: 'cramped' }), b({ free: 'roomy', size: 'roomy' })];
  assert.equal(R.buildCost(o, d, 'mmmm').items.length, 0);
  d.basics.push(b({ size: 'roomy' })); let c = R.buildCost(o, d, 'mmmm');
  assert.deepEqual([c.gp, c.free, c.dt], [1000, 45, 0]);
  const e = cp(d); e.basics[0].size = 'vast'; e.members[0].freeUsed = 45; c = R.buildCost(d, e, 'mmmm');
  assert.deepEqual([c.gp, c.days, c.free, c.dt], [2500, 105, 55, 50]);
  e.members[0].freeDone = true; assert.equal(R.buildCost(d, e, 'mmmm').dt, 105);
  // หลายห้องพร้อมกัน: จ่าย GP ทุกห้อง เวลาตามห้องที่นานที่สุด กำแพงบวกเพิ่ม
  const g = cp(o); g.members[0].freeDone = true; g.basics = [b(), b({ size: 'roomy' }), b({ size: 'vast' })]; g.walls = [{ o: 'mmmm', f: 'ffff', c: '1,1' }]; c = R.buildCost(o, g, 'mmmm'); assert.deepEqual([c.gp, c.dt, c.together], [4750, 135, true]); assert.match(R.buildText(g, 'mmmm', c), /สร้างพร้อมกัน/);
  const w = cp(o); w.walls = [{ o: 'mmmm', f: 'ffff', c: '1,1' }, { o: 'mmmm', f: 'ffff', c: '2,1' }]; c = R.buildCost(o, w, 'mmmm');
  assert.deepEqual([c.gp, c.days], [500, 20]); c = R.buildCost(o, w, 'mmmm', { mason: true }); assert.deepEqual([c.gp, c.dt, c.guildDays], [0, 0, 2]);
  const x = doc1(5, [sp('garden')]), y = cp(x); y.specials[0].vast = true; assert.equal(R.buildCost(x, y, 'mmmm').gp, 2000);
});
await t('วางห้องอัตโนมัติไม่ทับกัน และผังกันโค้ดแปลกปลอม', () => {
  const d = doc1(17, [sp('library'), sp('theater'), sp('reliquary')]); const f = d.floors[0];
  for (const s of d.specials) { s.cells = R.autoPlace(d, 'ffff', s, R.sizeOf(s)); s.f = 'ffff'; }
  assert.deepEqual(d.specials.map(s => s.cells.length), [16, 36, 4]);
  assert.equal(R.occupied(d, 'ffff').size, 56);
  d.specials[0].name = '<script>x</script>'; assert.ok(!planSvg(d, f).includes('<script'));
});

/* ---------- ระบบหลังบ้าน ---------- */
let id, A;
await t('ดูได้โดยไม่ล็อกอิน สร้างต้องล็อกอิน', async () => {
  assert.equal((await api('', 'GET', '/bastions')).s, 200);
  assert.equal((await api('', 'POST', '/bastions', mk())).s, 401);
  assert.equal((await api(await tok('9', false, Date.now() - 1), 'POST', '/bastions', mk())).s, 401);
  assert.equal((await api(await tok('9', true, undefined, 'session', 'wrong'), 'POST', '/bastions', mk())).s, 401);
  assert.equal((await api(await tok('9', true, undefined, 'state'), 'POST', '/bastions', mk())).s, 401);
  const r = await api('a', 'POST', '/bastions', mk()); assert.equal(r.s, 200); A = r.doc; id = A.id; assert.ok(A.me && A.invite);
});
await t('ไม่ส่ง Discord ID และลิงก์ชวนให้คนนอก', async () => {
  for (const p of ['/bastions', '/bastions/' + id]) { const s = JSON.stringify(await api('b', 'GET', p)); assert.ok(!s.includes('"111"') && !s.includes('uid') && !s.includes(A.invite)); }
});
await t('คนนอกแก้ไม่ได้', async () => {
  assert.equal((await api('b', 'PATCH', '/bastions/' + id, { revs: {}, base: { name: 'hack' } })).s, 403);
  assert.equal((await api('b', 'PATCH', '/bastions/' + id, { as: A.me, revs: {}, mine: mineOf(A) })).s, 403);
  assert.equal((await api('b', 'DELETE', '/bastions/' + id)).s, 403);
  assert.equal((await api('b', 'POST', `/bastions/${id}/join`, { code: 'nope', member: { cid: 'B', level: 5 } })).s, 403);
});
let B;
await t('แชร์ฐาน: แก้ได้เฉพาะของตัวเอง', async () => {
  B = (await api('b', 'POST', `/bastions/${id}/join`, { code: A.invite, member: { cid: 'B', level: 9 } })).doc; assert.ok(B.me && !B.invite);
  const f = A.floors[0].id, m = mineOf(A); m.specials = [sp('library', { f, cells: ['1,1', '2,1'] })];
  A = (await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, mine: m })).doc; assert.equal(A.specials[0].o, A.me);
  assert.equal((await api('b', 'PATCH', '/bastions/' + id, { revs: B.revs, base: { name: 'x' } })).s, 403);
  const w = mineOf(B); w.specials = [sp('smithy', { f, cells: ['2,1'] })];
  assert.equal((await api('b', 'PATCH', '/bastions/' + id, { revs: B.revs, mine: w })).error, 'overlap');
  w.specials[0].cells = ['5,5']; w.specials.push({ ...A.specials[0], name: 'steal' });
  assert.equal((await api('b', 'PATCH', '/bastions/' + id, { revs: B.revs, mine: w })).error, 'bad_id');
  w.specials.pop(); const r = await api('b', 'PATCH', '/bastions/' + id, { revs: B.revs, mine: w }); assert.equal(r.s, 200); B = r.doc; assert.equal(B.specials.length, 2);
});
await t('แก้ชนกัน: ส่วนเดียวกันต้องโหลดใหม่ ส่วนของตัวเองไม่ชนกับเพื่อน', async () => {
  const d1 = [{ id: 'aaaa', name: 'Guard', n: 2 }];
  assert.equal((await api('b', 'PATCH', '/bastions/' + id, { revs: B.revs, defenders: d1 })).s, 200);
  assert.equal((await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, defenders: d1 })).error, 'conflict');
  const r = await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, mine: mineOf(A) }); assert.equal(r.s, 200); A = r.doc;
});
const rigged = async (nums, fn) => { for (const q of new Set([T2.rig, worker._rig])) { q.length = 0; q.push(...nums); } const r = await fn(); assert.ok(!T2.rig.length || !worker._rig.length, 'ทอยไม่ครบ'); T2.rig.length = worker._rig.length = 0; return r; };
await t('ผีสิง: เซิร์ฟเวอร์ทอยห้องใหม่เอง ผู้เล่นแก้ผลเองไม่ได้ ห้องผีสิงรื้อไม่ได้', async () => {
  let D = (await api('c', 'POST', '/bastions', mk({ hauntedStart: true }))).doc; const go = async (m, x = {}) => api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m, ...x });
  let m = mineOf(D); m.specials = [sp('library'), sp('garden', { roll: 'odd' }), sp('smithy', { haunted: true, stock: 1 })];
  D = (await rigged([4, 3], () => go(m))).doc; assert.deepEqual(D.specials.map(s => [s.haunted, s.roll, s.stock]), [[true, '', undefined], [true, 'even', undefined], [false, 'odd', undefined]]); assert.equal(D.log.at(-1).kind, 'haunt');
  m = mineOf(D); m.specials[1].haunted = false; m.specials[1].roll = 'odd'; D = (await go(m)).doc; assert.ok(D.specials[1].haunted);
  m = mineOf(D); m.specials.shift(); assert.equal((await go(m)).error, 'haunted_locked');
  // บันทึก: เพิ่มเองไม่ได้ ลบได้
  m = mineOf(D); m.log.push({ id: 'fake', text: 'x', kind: 'turn' }); m.member.freeUsed = 0; m.member.pend = [{ id: 'x' }]; D = (await go(m)).doc; assert.ok(!D.log.some(l => l.id === 'fake') && !D.members[0].pend);
  m = mineOf(D); m.log = []; D = (await go(m)).doc; assert.equal(D.log.length, 0);
});
await t('Bastion turn ที่เซิร์ฟเวอร์: ทอยผีสิง, ไล่ผี, กดซ้ำไม่ทำซ้ำ, แก้ของคนอื่นไม่ได้', async () => {
  let D = (await api('c', 'POST', '/bastions', mk({ member: { cid: 'C', level: 13 }, hauntedStart: true }))).doc; let m = mineOf(D);
  m.specials = [sp('library'), sp('ancient-altar'), sp('barrack')]; D = (await rigged([1, 1], () => api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m }))).doc;
  const [L, A1, K] = D.specials, turn = (plan, x = {}) => api('c', 'POST', `/bastions/${D.id}/turn`, { id: 'turnn1', plan, ...x });
  assert.equal((await api('b', 'POST', `/bastions/${D.id}/turn`, { id: 'turnn1', plan: [{ sid: L.id, i: 0 }] })).s, 403); assert.equal((await turn([])).error, 'no_plan'); assert.equal((await turn([{ sid: L.id, i: 9 }])).error, 'no_plan');
  const plan = [{ sid: L.id, i: 0, v: { topic: 'ก'.repeat(500) } }, { sid: A1.id, i: 0, v: { room: L.id, pay: 'gp' } }, { sid: K.id, i: 0, v: { n: 99 } }];
  let r = await rigged([5], () => turn(plan, { dt: 20, gp: 1500 })); D = r.doc; const l = D.log.at(-1);
  assert.deepEqual([D.specials[0].haunted, D.defenders[0].n, l.dt, l.gp, l.kind], [false, 4, 7, 1000, 'turn']); assert.match(l.text, /ไม่มีอะไรเกิดขึ้น/); assert.match(l.text, /DT คงเหลือ: 13 \/ GP คงเหลือ: 500/);
  r = await turn(plan); assert.equal(r.doc.defenders.length, 1); assert.equal(r.doc.log.length, D.log.length);
});
await t('Meditation Chamber ที่เซิร์ฟเวอร์: เห็นผลทั้งคู่ เลือกเอง ทำ turn อื่นหรือรื้อห้องหนีไม่ได้ จดผลครั้งเดียว', async () => {
  let D = (await api('c', 'POST', '/bastions', mk({ member: { cid: 'C', level: 13 }, hauntedStart: true }))).doc; let m = mineOf(D);
  m.specials = [sp('library'), sp('armory'), sp('meditation-chamber')]; D = (await rigged([1, 1], () => api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m }))).doc;
  const [L, A1, M] = D.specials, turn = (tid, plan) => api('c', 'POST', `/bastions/${D.id}/turn`, { id: tid, plan, note: 'โน้ต ' + tid, dt: 20, gp: 500 }), pick = (use, n, x = {}, who = 'c') => api(who, 'POST', `/bastions/${D.id}/choose`, { pid: 'medit2', use, n, ...x });
  D = (await turn('medit1', [{ sid: M.id, i: 0 }])).doc; assert.equal(D.members[0].calm, 1); const n = D.log.length;
  // ทอยผีสิงได้ 1 แล้วตารางได้ 30 (พายุ: Trade ไม่มีผล) กับ 90 (ภาพจากอดีต)
  const plan = [{ sid: L.id, i: 0 }, { sid: A1.id, i: 0 }]; D = (await rigged([1, 30, 90], () => turn('medit2', plan))).doc;
  assert.deepEqual([D.members[0].hold, D.log.length, D.members[0].calm, !!D.specials[1].stock], [{ id: 'medit2', a: 30, b: 90 }, n, 1, false]);
  assert.ok(!JSON.stringify((await api('b', 'GET', '/bastions/' + D.id)).doc).includes('โน้ต medit2'));
  assert.equal((await turn('medit2', plan)).doc.log.length, n); assert.equal((await turn('medit3', plan)).error, 'turn_held');
  m = mineOf(D); m.specials = m.specials.filter(s => s.id !== A1.id); assert.equal((await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).error, 'turn_held');
  m = mineOf(D); m.member.hold = null; D = (await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc; assert.ok(D.members[0].hold);
  assert.equal((await pick('b', 90, {}, 'b')).s, 403); for (const [u, k] of [['b', 30], ['z', 90]]) assert.equal((await pick(u, k)).error, 'bad_pick'); assert.equal((await pick('a', 30, { pid: 'medit9' })).error, 'bad_pick');
  D = (await pick('b', 90)).doc; const l = D.log.at(-1); assert.deepEqual([D.members[0].hold, D.members[0].calm, D.specials[1].stock, D.log.length, l.id, l.kind, l.gp > 0], [undefined, 0, 1, n + 1, 'medit2', 'turn', true]);
  assert.match(l.text, /Library ได้ 1/); assert.match(l.text, /ได้ 30 \(พายุสายฟ้า\) กับ 90 \(ภาพจากอดีต\) เลือกใช้ 90/); assert.match(l.text, /โน้ต medit2/); assert.match(l.text, /DT คงเหลือ: 13/);
  assert.equal((await pick('a', 30)).doc.log.length, n + 1); // กดซ้ำไม่ทำซ้ำ
});
await t('ตารางผีสิง: ช่วง 1d100 ครบและทุกเหตุการณ์คิดผลได้', async () => {
  const at = n => T2.HAUNTS.find(h => n <= h[0])[1]; assert.deepEqual([1, 7, 8, 15, 16, 22, 23, 29, 30, 38, 39, 47, 48, 55, 56, 63, 64, 71, 72, 79, 80, 86, 87, 93, 94, 100].map(at), ['curse', 'curse', 'roam', 'roam', 'friend', 'friend', 'closet', 'closet', 'storm', 'storm', 'dead', 'dead', 'mist', 'mist', 'priest', 'priest', 'luck', 'luck', 'polter', 'polter', 'warp', 'warp', 'vision', 'vision', 'caravan', 'caravan']);
  const mkd = (keys, x = {}) => { const d = doc1(20, keys.map((k, i) => sp(k, { haunted: i === 0 })), x); return d; }, P = (d, ...is) => is.map(([k, i, v]) => ({ id: R.nid(), sid: d.specials[k].id, i, v: { ...R.defaults(ROOM[d.specials[k].key].orders[i]), ...v } }));
  const go = (d, plan, dice, x) => rigged(dice, () => T2.runTurn(d, 'mmmm', plan, x));
  let d = mkd(['library', 'smithy']); let r = await go(d, P(d, [0, 0]), [1, 1, 2]); assert.equal(d.specials[1].curse, 1); assert.equal(R.orderCost(d, d.specials[1], 0, { price: 70 }).days, 14);
  d = mkd(['library', 'smithy']); await go(d, P(d, [0, 0]), [1, 10, 1]); assert.ok(d.specials[1].haunted);
  d = mkd(['library']); await go(d, P(d, [0, 0]), [1, 10, 90]); // ทุกห้องผีสิงแล้ว ทอยใหม่
  d = mkd(['library', 'garden']); await go(d, P(d, [0, 0]), [1, 20, 2]); assert.equal(d.specials[1].ghost, 2); r = await go(d, P(d, [1, 0], [1, 0], [1, 0]), []); assert.deepEqual(r.t.lines.map(l => !!l.twice), [true, true, false]); assert.equal(d.specials[1].ghost, 0);
  // พายุ: Trade ไม่มีผล ไม่คิดเงิน / มี Lightning Generator ไม่เป็นไร
  d = mkd(['library', 'armory', 'garden']); r = await go(d, P(d, [0, 0], [1, 0], [2, 0]), [1, 30]); assert.deepEqual([r.t.pay, d.specials[1].stock], [0, undefined]); assert.match(r.text, /❌/);
  d = mkd(['library', 'armory', 'lightning-generator']); r = await go(d, P(d, [0, 0], [1, 0]), [1, 38]); assert.deepEqual([r.t.pay, d.specials[1].stock], [100, 1]);
  d = mkd(['library', 'garden']); r = await go(d, P(d, [0, 0], [1, 0]), [1, 64]); assert.ok(r.t.lines[1].void && !r.t.lines[0].void); r = await go(d, P(d, [0, 0], [1, 0]), [1, 72]); assert.ok(r.t.lines[0].void && !r.t.lines[1].void);
  // คนตายเดินได้: 3d6, Armory เป็น d8, กำแพงล้อม −2, Infirmary ทอยใหม่, ไม่มี Defender ห้องเสียหาย
  const def = n => [{ id: 'dddd', name: 'Guard', n, src: '', note: '' }];
  d = mkd(['library'], { defenders: def(5) }); await go(d, P(d, [0, 0]), [1, 40, 1, 1, 6, 1, 1]); assert.equal(d.defenders[0].n, 3);
  d = mkd(['library', 'armory'], { defenders: def(1) }); d.specials[1].stock = 1; await go(d, P(d, [0, 0]), [1, 40, 1, 1, 8, 1]); assert.deepEqual([d.defenders.length, d.specials[1].stock], [0, 0]);
  d = mkd(['library', 'infirmary'], { defenders: def(5) }); await go(d, P(d, [0, 0]), [1, 40, 1, 1, 1, 5, 5, 1]); assert.equal(d.defenders[0].n, 4);
  d = mkd(['library', 'smithy']); await go(d, P(d, [0, 0]), [1, 40, 2]); assert.equal(d.specials[1].shut, 1); assert.equal(R.turnCost(d, P(d, [1, 0, { price: 70 }])).turns, 2); await go(d, P(d, [0, 0]), [2]); assert.equal(d.specials[1].shut, 0);
  d = mkd(['library'], { defenders: def(5) }); d.specials[0].f = 'ffff'; d.specials[0].cells = ['1,1']; const ring = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) ring.push({ o: 'mmmm', f: 'ffff', c: `${i},${j}` });
  d.walls = ring.slice(1); assert.ok(T2.enclosed(d)); d.walls = ring.filter(w => w.c !== '1,0'); assert.ok(!T2.enclosed(d)); d.walls = ring; await go(d, P(d, [0, 0]), [1, 40, 6]);
  // นักบวช
  d = mkd(['seance-parlor', 'smithy']); await go(d, P(d, [0, 0]), [1, 60, 2, 1]); assert.deepEqual(d.specials.map(s => s.key), ['smithy']);
  d = mkd(['library', 'sanctum']); await go(d, P(d, [0, 0]), [1, 60, 3]); let p = d.members[0].pend[0]; assert.equal(p.t, 'exorcist'); assert.equal(T2.choose(d, 'mmmm', p.id, { room: d.specials[1].id }), ''); assert.ok(T2.choose(d, 'mmmm', p.id, { room: d.specials[0].id })); assert.deepEqual([d.specials[0].haunted, d.members[0].pend.length], [false, 0]);
  // ห้องบิดเบี้ยว
  d = mkd(['reliquary']); await go(d, P(d, [0, 0]), [1, 80, 1, 1]); assert.equal(R.sizeOf(d.specials[0]), 'roomy'); d = mkd(['garden']); await go(d, P(d, [0, 0]), [1, 80, 3, 1]); assert.ok(d.specials[0].vast);
  d = mkd(['library', 'smithy']); await go(d, P(d, [0, 0]), [1, 86, 4]); p = d.members[0].pend[0]; assert.equal(T2.choose(d, 'mmmm', p.id, { room: d.specials[1].id, to: 'library' }), ''); await rigged([2], () => T2.choose(d, 'mmmm', p.id, { room: d.specials[1].id, to: 'armory' })); assert.deepEqual([d.specials[1].key, d.specials[1].haunted], ['armory', true]);
  // เกิดได้ turn ละ 1 ครั้ง / ถวายเลือดทอยตารางเสมอ / Meditation Chamber ทอย 2 ครั้ง
  d = mkd(['library', 'smithy']); d.specials[1].haunted = true; r = await go(d, P(d, [0, 0], [1, 0], [0, 0]), [1, 1, 90, 1, 95]); assert.equal((r.text.match(/👻 \*\*turn/g) || []).length, 2);
  d = mkd(['library', 'ancient-altar']); r = await go(d, P(d, [1, 0, { pay: 'blood', room: d.specials[0].id }]), [90]); assert.deepEqual([d.specials[0].haunted, r.t.pay], [false, 0]);
  d = mkd(['library', 'meditation-chamber']); await go(d, P(d, [1, 0]), []); assert.equal(d.members[0].calm, 1); {
    // ได้ 2 เหตุการณ์ที่ต่างกัน: คืนให้เลือกก่อน ฐานยังไม่เปลี่ยน / เลือกแล้วใช้เต๋าเดิม ทั้งผลดีและผลร้ายเลือกได้
    const plan = P(d, [0, 0]), was = JSON.stringify(d), { hold: h } = await go(d, plan, [1, 40, 25]); assert.deepEqual([h.a, h.b, h.dice, JSON.stringify(d) === was], [40, 25, [[6, 1]], true]);
    const pick = (use, dice) => { const c = cp(d); return go(c, plan, dice, { dice: h.dice, picks: [{ a: h.a, b: h.b, use }] }).then(x => ({ ...x, c })); };
    r = await pick('b', []); assert.match(r.text, /👻 \*\*ห้องลับ\*\* \(Meditation Chamber ให้ทอย 2 ครั้ง ได้ 40 \(คนตายเดินได้\) กับ 25 \(ห้องลับ\) เลือกใช้ 25\)/); assert.equal(r.c.members[0].calm, 0);
    r = await pick('a', [2]); assert.match(r.text, /คนตายเดินได้\*\*.*เลือกใช้ 40/); assert.equal(r.c.specials[1].shut, 1);
    r = await go(d, plan, [1, 24, 29]); assert.match(r.text, /24 กับ 29 เป็นเหตุการณ์เดียวกัน/); assert.equal(d.members[0].calm, 0); // เหตุการณ์เดียวกัน ไม่ต้องถาม
  }
  // สุ่มจริงจำนวนมาก ไม่มีข้อความเพี้ยน
  for (let i = 0; i < 4000; i++) { d = mkd(['library', 'armory', 'garden', 'reliquary', 'cabinet-of-curiosities', 'infirmary'], { defenders: def(6), basics: i % 2 ? [{ id: 'bbbb', o: 'mmmm', type: 'bedroom', size: 'cramped', cells: [] }] : [] }); d.specials.forEach(s => { s.haunted = true; }); r = T2.runTurn(d, 'mmmm', P(d, [0, 0], [1, 0], [2, 0], [3, 0], [5, 0])); assert.ok(!/undefined|NaN|null|\[object/.test(r.text), r.text); assert.ok(r.text.length < 4000); }
});
await t('ฐานที่แชร์กัน: ห้องแยกคน แต่ Defender ใช้ร่วมกันทั้งตอนคิดราคาและตอนถูกโจมตี', async () => {
  const d = doc1(13, [sp('armory'), sp('cabinet-of-curiosities')], { members: ['mmmm', 'nnnn'].map(id => ({ id, level: 13, char: id })) }); d.specials.push(sp('smithy', { o: 'nnnn', haunted: true }), sp('barrack', { o: 'nnnn' }));
  d.defenders = [{ id: 'aaaa', n: 2, src: '' }, { id: 'bbbb', n: 4, src: d.specials[3].id }]; assert.equal(cost(d, 0).gp, 700); assert.equal(R.ctxOf(d, d.specials[1]).haunted, 0);
  // ฝั่ง mmmm ถูกโจมตี ใช้ Defender จาก Barrack ของ nnnn ได้ ห้องจึงไม่เสียหาย
  d.defenders = [{ id: 'bbbb', name: 'Guard', n: 4, src: d.specials[3].id, note: '' }]; d.specials[0].haunted = true; const { runTurn, cleanPlan } = T2; let r = null; for (let i = 0; i < 3000 && !(r && /คนตายเดินได้/.test(r.text)); i++) { const c = cp(d); r = runTurn(c, 'mmmm', cleanPlan(c, 'mmmm', [{ sid: c.specials[0].id, i: 0 }])); r.c = c; }
  assert.match(r.text, /คนตายเดินได้/); assert.ok(!/ไม่มี Bastion Defender/.test(r.text) && r.c.specials.every(s => !s.shut));
});
await t('ที่ตั้ง: ข้อมูลครบ เวลาเดินทางคิดจาก 24 ไมล์ต่อวัน', () => {
  const L = PLACES.flatMap(g => g[1]); assert.equal(new Set(L.map(p => p.id)).size, L.length); for (const p of L) assert.ok(p.name && p.th && p.d && travel(p).length && !/undefined|NaN/.test(miles(p) + travel(p)));
  assert.equal(travel(PLACE.elmsgate)[0], 'เดินเท้าราว 4 วัน'); assert.equal(travel(PLACE['port-meridian'])[0], 'รถไฟราว 3 วัน'); assert.equal(travel(PLACE['fort-greywater'])[0], 'รถไฟราว 1 วันครึ่ง'); assert.ok(L.some(p => p.port && !p.mi));
});
await t('Tally: สร้าง thread, แก้หัวโพสต์, ส่ง turn, ไม่ส่งซ้ำ, สร้างใหม่เมื่อ thread ถูกลบ', async () => {
  const real = globalThis.fetch, calls = []; let gone = false, down = false, n = 100; env.DISCORD_WEBHOOK = 'https://discord.com/api/webhooks/1/tok';
  globalThis.fetch = async (u, o) => { u = new URL(u); const f = o.body instanceof FormData, p = JSON.parse(f ? o.body.get('payload_json') : o.body); if (down) return Response.json({ message: 'x' }, { status: 500 }); if (gone && u.searchParams.get('thread_id')) { return Response.json({ code: 10003 }, { status: 404 }); } calls.push({ m: o.method, u, p, files: f ? [...o.body.keys()].filter(k => k.startsWith('files')).length : 0 }); const id = String(++n); return Response.json({ id, channel_id: u.searchParams.get('thread_id') || id }); };
  const png = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1])]), send = async (who, bid, ...bl) => { const f = new FormData(); bl.forEach((b, i) => { f.set('p' + i, b, 'a.png'); f.set('n' + i, 'ชั้น ' + i); }); const r = await worker.fetch(new Request(`https://w.test/bastions/${bid}/post`, { method: 'POST', headers: { Authorization: 'Bearer ' + T[who] }, body: f }), env); return { s: r.status, ...(await r.json()) }; };
  let D = (await api('a', 'POST', '/bastions', mk({ base: { name: 'ฐาน @everyone', place: 'drywell' } }))).doc; assert.equal(D.posted, false); assert.equal((await send('b', D.id)).s, 403); assert.equal((await send('a', D.id, new Blob(['<html>']))).error, 'bad_image');
  const [r1, r2] = await Promise.all([send('a', D.id), send('a', D.id)]); assert.ok(r1.s === 200 && r2.s === 200); assert.equal(calls.filter(c => c.p.thread_name).length, 1); assert.equal(calls[0].p.thread_name, 'ฐาน @everyone'); assert.deepEqual(calls[0].p.allowed_mentions, { users: [] });
  D = r2.doc.posted ? r2.doc : r1.doc; assert.equal(D.thread, 'https://discord.com/channels/99/101'); calls.length = 0;
  const m = mineOf(D); m.specials = [sp('garden')]; m.basics = [bs()]; D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m, dt: 5 })).doc; assert.equal(D.posted, false); assert.equal(calls.length, 0);
  D = (await send('a', D.id, png, png)).doc; assert.deepEqual(calls.map(c => [c.m, c.files, c.p.embeds.length]), [['PATCH', 2, 2], ['POST', 0, 1]]); assert.match(calls[1].p.embeds[0].description, /ก่อสร้าง/); assert.ok(D.posted); calls.length = 0;
  D = (await api('a', 'POST', `/bastions/${D.id}/turn`, { id: 'turnn1', plan: [{ sid: D.specials[0].id, i: 0 }] })).doc; assert.deepEqual([calls.length, calls[0].u.searchParams.get('thread_id'), D.posted], [1, '101', true]);
  await send('a', D.id, png); assert.deepEqual(calls.map(c => c.m), ['POST', 'PATCH']); calls.length = 0;
  down = true; D = (await api('a', 'POST', `/bastions/${D.id}/turn`, { id: 'turnn2', plan: [{ sid: D.specials[0].id, i: 0 }] })).doc; assert.ok(D.log.some(l => l.id === 'turnn2') && !D.posted); assert.equal((await send('a', D.id)).error, 'discord'); down = false; D = (await send('a', D.id)).doc; assert.ok(D.posted); assert.equal(calls.length, 2); calls.length = 0;
  gone = true; setTimeout(() => {}, 0); const g = globalThis.fetch; globalThis.fetch = async (u, o) => { const r = await g(u, o); if (new URL(u).searchParams.get('thread_id')) gone = false; return r; };
  D = (await send('a', D.id)).doc; assert.ok(calls[0].p.thread_name && !D.thread.endsWith('/101')); assert.ok(!JSON.stringify(D).includes('tok'));
  calls.length = 0; await api('a', 'DELETE', '/bastions/' + D.id); assert.match(calls[0].p.content, /ถูกลบ/); globalThis.fetch = real; delete env.DISCORD_WEBHOOK;
});
await t('แท็กของ thread: ตามสภาพของฐาน เปลี่ยนด้วยบอท ทิ้งร้างเมื่อลบ', async () => {
  const { tagsOf } = await import('../worker/discord.js'), E = { TAG_SOLO: 's', TAG_SHARED: 'h', TAG_ABANDONED: 'x', TAG_MOBILE: 'm', TAG_HAUNTED: 'g' }, d = (o = {}) => ({ members: [1], kind: 'land', specials: [], ...o });
  assert.deepEqual([tagsOf(E, d()), tagsOf(E, d({ members: [1, 2], kind: 'mobile' })), tagsOf(E, d({ hauntedStart: true })), tagsOf(E, d({ hauntedStart: true, specials: [{ key: 'library', haunted: false }] })), tagsOf({}, d())], [['s'], ['h', 'm'], ['s', 'g'], ['s'], []]);
  const real = globalThis.fetch, bot = [], posts = []; Object.assign(env, E, { DISCORD_WEBHOOK: 'https://discord.com/api/webhooks/1/tok', BOT_TOKEN: 'bt' }); let ok = false;
  globalThis.fetch = async (u, o) => { if (String(u).includes('/channels/')) { bot.push([String(u), JSON.parse(o.body), o.headers.Authorization]); return Response.json({}, { status: ok ? 200 : 403 }); } const p = JSON.parse(o.body instanceof FormData ? o.body.get('payload_json') : o.body); posts.push(p); return Response.json({ id: '55', channel_id: '55' }); };
  try {
    const post = async bid => { const r = await worker.fetch(new Request(`https://w.test/bastions/${bid}/post`, { method: 'POST', headers: { Authorization: 'Bearer ' + T.c }, body: new FormData() }), env); return (await r.json()).doc; };
    let D = (await api('c', 'POST', '/bastions', mk())).doc; await post(D.id); assert.deepEqual([posts[0].applied_tags, bot.length], [['s'], 0]); await post(D.id); assert.equal(bot.length, 0);
    D = (await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, base: { name: 'ชื่อใหม่', place: 'port-meridian', kind: 'mobile' } })).doc; D = await post(D.id); assert.ok(D.posted); ok = true; await post(D.id); assert.equal(bot.length, 2); assert.deepEqual(bot[1], ['https://discord.com/api/v10/channels/55', { name: 'ชื่อใหม่', applied_tags: ['s', 'm'] }, 'Bot bt']); await post(D.id); assert.equal(bot.length, 2);
    assert.ok(!JSON.stringify((await api(null, 'GET', '/bastions/' + D.id)).doc).includes('bt"')); await api('c', 'DELETE', '/bastions/' + D.id); assert.deepEqual(bot[2][1], { applied_tags: ['x'] });
  } finally { globalThis.fetch = real; for (const k of [...Object.keys(E), 'DISCORD_WEBHOOK', 'BOT_TOKEN']) delete env[k]; }
});
await t('DM แก้แทนได้, ฐานเคลื่อนที่ไม่มีกำแพง, ลิงก์อันตรายถูกตัด', async () => {
  let D = (await api('dm', 'GET', '/bastions/' + id)).doc; D.me = B.me; const m = mineOf(D); m.member.level = 13;
  D = (await api('dm', 'PATCH', '/bastions/' + id, { as: B.me, revs: D.revs, mine: m })).doc; assert.equal(D.members.find(x => x.id === B.me).level, 13); assert.equal(D.members.find(x => x.id === B.me).dname, 'U222');
  A = (await api('a', 'GET', '/bastions/' + id)).doc; const w = mineOf(A); w.walls = [{ f: A.floors[0].id, c: '9,9' }]; A = (await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, mine: w })).doc; assert.equal(A.walls.length, 1);
  const base = { name: 'N', place: 'mistwillow', images: [{ url: 'javascript:alert(1)' }, { url: 'https://x.test/a.png' }], thread: 'http://bad' };
  assert.equal((await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, base: { ...base, kind: 'mobile' } })).error, 'mobile_wall');
  A = (await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, base })).doc; assert.deepEqual([A.images.length, A.thread, A.location], [1, '', 'Mistwillow (มิสต์วิลโลว์)']);
  for (const [b, e] of [[{ ...base, place: 'x' }, 'no_place'], [{ ...base, place: 'constructor' }, 'no_place'], [{ ...base, place: 'drywell', kind: 'mobile' }, 'no_port']]) assert.equal((await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, base: b })).error, e);
});
await t('ลบชั้นที่มีห้องเพื่อนไม่ได้ แยกตัวแล้วห้องออกไปด้วย', async () => {
  const f2 = [{ id: 'newf', name: '2' }];
  assert.equal((await api('a', 'PATCH', '/bastions/' + id, { revs: A.revs, floors: f2 })).error, 'floor_in_use');
  assert.equal((await api('a', 'DELETE', '/bastions/' + id)).s, 403);
  await api('a', 'POST', `/bastions/${id}/leave`); B = (await api('b', 'GET', '/bastions/' + id)).doc;
  assert.deepEqual([B.members.length, B.founder === B.me, B.walls.length, B.specials.every(s => s.o === B.me), !!B.invite], [1, true, 0, true, true]);
  assert.equal((await api('b', 'POST', `/bastions/${id}/leave`)).error, 'last_member');
  assert.equal((await api('b', 'DELETE', '/bastions/' + id)).s, 200); assert.equal((await api('b', 'GET', '/bastions/' + id)).s, 404);
});
await t('ล็อกอิน Discord: state, คุกกี้, สมาชิกเซิร์ฟเวอร์, role DM', async () => {
  const L = await worker.fetch(new Request('https://w.test/auth/login?n=abc123'), env), u = new URL(L.headers.get('Location')), ck = L.headers.get('Set-Cookie').split(';')[0];
  assert.equal(u.searchParams.get('redirect_uri'), 'https://w.test/auth/callback');
  const real = globalThis.fetch; let member = 200;
  globalThis.fetch = async x => (String(x).includes('oauth2/token') ? Response.json({ access_token: 't' }) : String(x) !== 'https://discord.com/api/v10/users/@me/guilds/99/member' ? Response.json({ message: '404: Not Found', code: 0 }, { status: 404 }) : member === 200 ? Response.json({ nick: 'Pax', roles: ['7'], user: { id: '555', username: 'p' } }) : Response.json({ code: member }, { status: 404 }));
  const cb = c => worker.fetch(new Request(`https://w.test/auth/callback?code=x&state=${u.searchParams.get('state')}`, { headers: c ? { Cookie: c } : {} }), env).then(r => r.headers.get('Location'));
  const ok = await cb(ck), h = new URLSearchParams(new URL(ok).hash.slice(1)); assert.ok(ok.startsWith('https://site.test/b/#')); assert.equal(h.get('n'), 'abc123');
  assert.deepEqual((await api(h.get('token'), 'GET', '/me')).user, { name: 'Pax', avatar: '', dm: true });
  assert.match(await cb(''), /err=state/); assert.match(await cb('hb_state=other'), /err=state/);
  member = 10004; assert.match(await cb(ck), /err=not_member/); member = 0; assert.match(await cb(ck), /err=discord/); globalThis.fetch = real;
});
await t('ผังไม่มีขอบ บันไดมีทิศ ภาพวาดผ่านการกรอง', async () => {
  let D = (await api('c', 'POST', '/bastions', mk())).doc; const f = cp(D.floors[0]);
  f.halls = ['-40,120', '999,0', 'x']; f.stairs = ['3,3,e', '3,3,w', '4,4', '5,5,q', '-9,-9,c'];
  f.art = [{ id: 'aaaa', k: 'l', m: 'wood', p: [-900, 5, 1200.7, 8, 3], z: 1, f: 'wood' }, { id: 'bbbb', k: 's', m: '<x>', p: [1, 1], w: 5 }, { id: 'cccc', k: 't', t: '<b>hi</b>', p: [1, 2], w: 9 }, { id: 'dddd', k: 'z', p: [1, 2] }, { id: 'aaaa', k: 's', m: 'tree', p: [0, 0], w: 9 }, { id: 'eeee', k: 's', m: 'tree', p: [10, 10], w: 9e9, r: 45 }];
  D = (await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: [f] })).doc; const g = D.floors[0];
  assert.deepEqual([g.halls, g.stairs], [['-40,120'], ['3,3,w', '4,4,n', '-9,-9,c']]);
  assert.deepEqual(g.art.map(a => a.id), ['aaaa', 'cccc', 'eeee']); assert.deepEqual(g.art[0].p, [-900, 5, 1200, 8]); assert.equal(g.art[2].w, 400);
  const svg = planSvg(D, g); assert.ok(!svg.includes('<b>') && !/NaN|undefined/.test(svg));
  // ห้องทับบันได → บันไดหาย
  const m = mineOf(D); m.specials = [sp('library', { f: g.id, cells: ['3,3', '-100,-50'] })]; D = (await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc;
  assert.deepEqual([D.floors[0].stairs, D.specials[0].cells.length], [['4,4,n', '-9,-9,c'], 2]);
  const big = cp(D.floors[0]); big.art = Array.from({ length: 800 }, (_, i) => ({ id: 'a' + String(i).padStart(5, '0'), k: 'l', m: 'wall', p: Array(600).fill(1111) }));
  assert.equal((await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: [big] })).s, 413);
});
await t('ชั้นใต้ดินและของที่ตามไปทุกชั้น', async () => {
  let D = (await api('c', 'POST', '/bastions', mk())).doc; const [g] = D.floors, F = (id, x) => ({ id, name: id, halls: [], stairs: [], doors: [], art: [], ...x });
  g.art = [{ id: 'lake', k: 'g', m: 'water', p: [0, 0, 90, 9], w: 40, o: 0 }, { id: 'bedd', k: 's', m: 'bed', p: [5, 5], w: 18, o: 1 }, { id: 'oldt', k: 's', m: 'tree', p: [5, 5], w: 18 }];
  const send = [g, F('upup'), F('cave', { b: 1 }), F('deep', { b: 1, art: [{ id: 'moss', k: 'g', m: 'moss', p: [1, 1], w: 9, o: 1 }] })];
  D = (await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: send })).doc;
  assert.deepEqual(D.floors.map(f => [f.id, f.b || 0]), [['cave', 1], ['deep', 1], [g.id, 0], ['upup', 0]]);
  const at = id => A2.sharedFor(D, D.floors.find(f => f.id === id)).map(a => a.id);
  assert.deepEqual([at('upup'), at(g.id), at('cave'), at('deep')], [['lake', 'oldt'], [], [], []]);
  assert.ok(planSvg(D, D.floors[0]).includes('fill="url(#earth)"') && !planSvg(D, D.floors[3]).includes('fill="url(#earth)"'));
  assert.ok(planSvg(D, D.floors[3]).includes('url(#g-water)') && !planSvg(D, D.floors[0]).includes('fill="none" stroke="url(#g-water)'));
  D.kind = 'mobile'; assert.deepEqual(at('cave'), ['lake', 'oldt']); assert.ok(!planSvg(D, D.floors[0]).includes('fill="url(#earth)"')); D.kind = 'land';
  assert.equal((await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: [F('cave', { b: 1 })] })).error, 'no_floor');
  const L = (await api('', 'GET', '/bastions')).list.find(x => x.id === D.id); assert.equal(L.floors[0].id, g.id);
});
await t('ของตกแต่ง รูปทรง และแบบพื้นทุกชนิดวาดได้', () => {
  const art = [...Object.keys(A2.STAMPS).map((m, i) => ({ id: 's' + i, k: 's', m, p: [i, i], w: 10 })), ...Object.keys(A2.GROUND).map((m, i) => ({ id: 'g' + i, k: 'g', m, p: [0, 0, 50, 50], w: 20, s: 1 })), ...Object.keys(A2.SHAPES).flatMap(m => Object.keys(A2.LINES).map(l => ({ id: m + l, k: 'l', m: l, z: 1, f: 'wood', p: A2.shapePts(m, 0, 0, 100, 60) })))];
  const d = doc1(5, []); d.floors[0].art = art; const s = planSvg(d, d.floors[0]); assert.ok(!/NaN|undefined/.test(s));
  assert.ok(Object.keys(A2.STAMPS).every(k => /^[a-z]{1,16}$/.test(k)) && Object.keys(A2.GROUND).every(k => /^[a-z]{1,16}$/.test(k)));
});
const O = await import('../js/open.js'), up = d => O.upgrade(d), at = f => (f.art || []).filter(O.isOpen).flatMap(a => O.edgesOf(a)).sort();
const F3 = (id, x = {}) => ({ id, name: id, halls: [], stairs: [], doors: [], art: [], ...x }), sq = (x, y, w, h) => Y.rectCells([x, y, x + w, y + h]);
await t('ปรับขนาดและย้ายห้อง: ประตูและของตามไป บอกสิ่งที่ขวาง', () => {
  const d = doc1(9, [sp('library', { f: 'ffff', cells: sq(0, 0, 4, 4) }), sp('smithy', { f: 'ffff', cells: sq(6, 0, 2, 4) })]), [f] = (d.floors = [F3('ffff', { doors: ['4,1,w', '1,0,n'], halls: ['4,5'], art: [{ id: 'tabl', k: 's', m: 'table', p: [20, 20], w: 16, o: 1 }, { id: 'tree', k: 's', m: 'tree', p: [20, 20], w: 16, o: 0 }, { id: 'hous', k: 'l', m: 'wall', z: 1, p: [0, 0, 100, 0, 100, 60, 0, 60] }] }), F3('gggg')]), [L, M] = d.specials;
  up(d); assert.match(Y.resizeWhy(d, f, L, [0, 0, 5, 4], 16), /16/); assert.equal(Y.resizeRoom(d, f, L, [0, 0, 3, 5], 16), ''); assert.deepEqual([L.cells.length, at(f)], [15, ['1,0,n', '3,1,w']]);
  assert.match(Y.moveRoom(d, L, f, f, 4, 0), /Smithy/); assert.equal(Y.moveRoom(d, L, f, f, 2, 1), ''); assert.deepEqual([at(f), f.art[0].p, f.art[1].p, f.halls.length], [['3,1,n', '5,2,w'], [40, 30], [20, 20], 0]);
  assert.equal(Y.moveRoom(d, L, f, d.floors[1], 0, 0), ''); assert.deepEqual([L.f, at(f).length, at(d.floors[1]).length, d.floors[1].art.filter(a => !O.isOpen(a)).map(a => a.id)], ['gggg', 0, 2, ['tabl']]); assert.equal(Y.rectOf({ cells: ['0,0', '1,1'] }), null); assert.ok(M);
  // ประตูร่วมของสองห้องยังอยู่กับห้องที่ไม่ได้ย้าย
  const e = doc1(9, [sp('library', { f: 'ffff', cells: sq(0, 0, 2, 2) }), sp('smithy', { f: 'ffff', cells: sq(2, 0, 2, 2) })]); e.floors = [F3('ffff', { doors: ['2,0,w'] })]; up(e); Y.moveRoom(e, e.specials[0], e.floors[0], e.floors[0], -3, 0); assert.deepEqual(at(e.floors[0]), ['-1,0,w', '2,0,w']);
});
await t('บันไดเชื่อมชั้น: ย้ายพร้อมกัน บอกชั้นที่ติด', () => {
  const d = doc1(9, [sp('library', { f: 'cccc', cells: ['5,0'] })]); d.floors = [F3('aaaa', { stairs: ['0,0,n', '0,1,n'] }), F3('bbbb', { stairs: ['0,0,n', '0,1,n', '9,9,e'] }), F3('cccc', { stairs: ['0,0,n', '0,1,n'] })];
  let s = Y.stairAt(d, d.floors[1], '0,1'); assert.deepEqual([s.floors.length, s.up, s.down, s.cells.length], [3, true, true, 2]); assert.match(Y.moveStair(d, s, 5, 0), /cccc.*Library/); assert.equal(Y.moveStair(d, s, 0, 1), ''); assert.ok(d.floors.every(f => f.stairs.includes('0,2,n') && !f.stairs.includes('0,0,n')));
  s = Y.stairAt(d, d.floors[1], '9,9'); assert.deepEqual([s.floors.length, s.up, s.down], [1, false, false]); assert.match(planSvg(d, d.floors[1]), /ขึ้น\/ลง/); { const cut = h => h.replace(/<defs>[^]*?<\/defs>/g, ''), up = cut(planSvg(d, d.floors[0])), dn = cut(planSvg(d, d.floors[2])); assert.ok(up.includes('rotate(0)') && up.includes('>ขึ้น<') && !up.includes('rotate(180)')); assert.ok(dn.includes('rotate(180)') && dn.includes('>ลง<') && !dn.includes('rotate(0)')); } assert.ok(!/undefined/.test(planSvg(d, d.floors[0])));
});
await t('จัดของในห้อง: ทุกชนิด ไม่ล้นห้อง ไม่ซ้อน ไม่ขวางประตู จัดซ้ำไม่เพิ่ม ไม่แตะของที่วางเอง', async () => {
  const shapes = { cramped: [sq(0, 0, 2, 2), sq(0, 0, 4, 1)], roomy: [sq(0, 0, 4, 4), sq(-3, -3, 2, 8), sq(0, 0, 8, 2)], vast: [sq(0, 0, 6, 6), sq(0, 0, 9, 4)] };
  for (const key of [...ROOMS.map(r => r.key), 'bedroom', 'courtyard', 'dining', 'kitchen', 'parlor', 'storage']) for (const z of Object.keys(shapes)) for (const cells of shapes[z]) {
    if (key === 'liminal-space') continue; const r = { id: 'rrrr', o: 'mmmm', f: 'ffff', cells, ...(ROOM[key] ? { key, vast: false, opt: [] } : { type: key, size: z }) }, d = doc1(20, []), f = F3('ffff'), [x0, y0] = cells[0].split(',').map(Number); d.floors = [f]; d[ROOM[key] ? 'specials' : 'basics'].push(r); f.doors = [`${x0},${y0},n`]; f.art = [{ id: 'mine', k: 's', m: 'gear', p: [x0 * 10 + 15, y0 * 10 + 5], w: 4, o: 1 }]; up(d);
    const n = Y.furnish(d, f, r); assert.ok(n > 0 || cells.length <= 4, key + z); const A = f.art.filter(a => a.a), X = new Set(cells); assert.equal(A.length, n);
    for (const a of A) assert.ok(X.has(a.p.map(v => Math.floor(v / 10)).join(',')), key); assert.equal(new Set(A.map(a => a.p.join())).size - (A.some(a => a.m === 'rug') ? 0 : 0) >= A.length - 1, true);
    assert.ok(!A.some(a => a.m !== 'rug' && Math.abs(a.p[0] - x0 * 10 - 5) < 5 && Math.abs(a.p[1] - y0 * 10) < 8), 'ขวางประตู ' + key); Y.furnish(d, f, r); assert.equal(f.art.filter(a => a.a).length, n); assert.equal(Y.clearFurnish(f, r), n); assert.deepEqual(f.art.filter(a => !O.isOpen(a)).map(a => a.id), ['mine']);
  }
});
await t('รายการต้องแก้ ประตูอัตโนมัติ และ Order ของ turn ที่แล้ว', async () => {
  const d = doc1(9, [sp('library', { f: 'ffff', cells: sq(0, 0, 4, 4) }), sp('garden'), sp('theater')], { place: 'drywell', founder: 'mmmm' }); d.floors = [F3('ffff', { halls: ['4,2'] })]; let L = Y.attention(d, 'mmmm').map(x => x.t).join('|'); assert.match(L, /เลือกได้อีก|ได้อีก 1 ห้อง/); assert.match(L, /ไม่มีประตู: Library/); assert.match(L, /ยังไม่ได้วางลงผัง: Garden, Theater/);
  Y.doorless(d).forEach(r => Y.addDoor(d, r)); assert.deepEqual([at(d.floors[0]), Y.doorless(d).length], [['4,2,w'], 0]);
  let D = (await api('c', 'POST', '/bastions', mk())).doc; const m = mineOf(D); m.specials = [sp('garden')]; D = (await api('c', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc; D = (await api('c', 'POST', `/bastions/${D.id}/turn`, { id: 'turnn1', plan: [{ sid: D.specials[0].id, i: 0 }] })).doc; assert.deepEqual(D.members[0].last, [{ sid: D.specials[0].id, i: 0, v: {} }]);
});
await t('พื้นที่ลงช่อง: ไม่ซ้อน ไม่ล้น ลบได้ ถมหยุดที่ขอบ เซิร์ฟเวอร์เก็บครบ', async () => {
  const L = await import('../js/land.js'), P = await import('../js/plan.js'); let i = 0; const id = () => 'c' + String(++i).padStart(3, '0');
  let A = L.paintLand([], sq(0, 0, 6, 4), 'grass', 0, id); A = L.paintLand(A, sq(2, 1, 2, 2), 'water', 0, id); const m = L.landMap(A); assert.deepEqual([m.size, m.get('2,1'), m.get('0,0'), A.length], [24, 'water', 'grass', 2]);
  assert.equal(A.reduce((n, a) => n + L.cellsOf(a).length, 0), 24); assert.equal(L.landMap(L.paintLand(A, sq(0, 0, 6, 1), '', null, id)).size, 18); assert.deepEqual(L.landBox(A[0]), [0, 0, 60, 40]);
  assert.equal(L.floodLand('0,0', m, new Set(), [0, 0, 9, 9]).size, 20); assert.equal(L.floodLand('8,8', m, new Set(), [0, 0, 9, 9]).size, 81 - 24); assert.equal(L.strokeCells([0.5, 0.5], [3.5, 0.5], 1).size, 4); assert.equal(L.strokeCells([1.9, 1.9], [1.9, 1.9], 2).size, 4);
  // เส้นขอบไม่ออกนอกช่อง และช่องที่แตะกันแค่มุมเป็นคนละวง
  const N = L.outline(sq(3, 3, 2, 2), null, 10).match(/-?[\d.]+/g).map(Number); assert.ok(Math.min(...N) >= 30 && Math.max(...N) <= 50); assert.equal(L.outline(['0,0', '1,1'], null, 10).split('Z').length, 3); assert.equal(L.outline(sq(0, 0, 3, 3).filter(c => c !== '1,1'), null, 10).split('Z').length, 3);
  let D = (await api('a', 'POST', '/bastions', mk())).doc; const put = async x => (D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: [{ ...D.floors[0], ...x }] })).doc);
  await put({ art: A, fr: [-3, -2, 12, 9] }); assert.equal(L.landMap(D.floors[0].art).size, 24); assert.deepEqual([D.floors[0].fr, P.frameOf(D)], [[-3, -2, 12, 9], [-3, -2, 12, 9]]);
  D.floors[0].art = L.paintLand(D.floors[0].art, ['20,0'], 'sand', 0, id); assert.equal(P.frameOf(D)[2], 21); await put({ fr: [5, 5, 5, 5] }); assert.equal(D.floors[0].fr, undefined);
  // ลากขอบ: หดแล้วตัด ขยายแล้วต่อแถวริม
  const cut = L.landMap(L.fitLand(A, [0, 0, 6, 4], [0, 0, 3, 4])); assert.deepEqual([cut.size, cut.get('2,1')], [12, 'water']); const big = L.landMap(L.fitLand(A, [0, 0, 6, 4], [-2, 0, 6, 6])); assert.deepEqual([big.size, big.get('-2,5'), big.get('2,5')], [48, 'grass', 'grass']);
});
await t('ประตูหน้าต่าง: ดูดเข้าขอบห้องและเส้น ย่อตามผนัง ไปกับห้อง หายเมื่อขอบหาย', async () => {
  const A = await import('../js/art.js'), d = doc1(9, [sp('library', { f: 'ffff', cells: sq(0, 0, 4, 4) }), sp('smithy', { f: 'ffff', cells: sq(4, 0, 4, 2) })]), f = F3('ffff', { art: [{ id: 'wal1', k: 'l', m: 'wall', p: [0, 100, 100, 100] }, { id: 'wal2', k: 'l', m: 'wall', p: [200, 0, 300, 100] }, { id: 'wal3', k: 'l', m: 'wall', z: 1, p: A.shapePts('ellipse', 400, 0, 100, 100) }] }); d.floors = [f]; const S = (x, y, m = 'door', w = 10) => O.snapOpen(d, f, [x, y], m, w);
  assert.deepEqual([S(1.4, -0.2).p, S(1.4, -0.2).r, S(1.4, 0.2).r, S(1.4, 0.2).e], [[15, 0], 0, 180, 1]); assert.equal(S(2, 2), null); assert.equal(S(-0.1, 2).r, 270); assert.equal(S(0.1, 2).r, 90);
  let n = S(4.1, 0.2, 'gate', 40); assert.deepEqual([n.w, n.p], [20, [40, 10]]); // ผนังร่วมของสองห้องยาวแค่ 2 ช่อง
  n = S(3.8, 4.1, 'window', 20); assert.deepEqual([n.p, n.r], [[30, 40], 180]); n = S(5.1, 10.2, 'window', 20); assert.deepEqual([n.p, n.e, n.r], [[50, 100], undefined, 180]);
  n = S(25.1, 4.9); assert.ok(Math.abs(n.r - 45) < 1 && Math.abs(n.p[0] - n.p[1] - 200) < 2); n = S(45, -0.1, 'window', 20); assert.ok(n && !n.e && n.w === 20 && Math.abs(n.p[1]) < 5);
  f.art.push({ id: 'dor1', ...S(4.1, 1) }, { id: 'win1', ...S(1.5, 4.1, 'window', 20) }, { id: 'win2', ...S(5, 10.1, 'window') }); assert.deepEqual([O.loose(d, f).length, O.clash(f, S(2, 4.1)).map(a => a.id), O.onLine(f, f.art[0]).map(a => a.id)], [0, ['win1'], ['win2']]);
  assert.ok(!Y.doorless(d).length); assert.equal(Y.resizeRoom(d, f, d.specials[0], [0, 0, 1, 6], 16), ''); assert.deepEqual([f.art.at(-2).w, f.art.at(-2).p], [10, [5, 60]]); d.specials[0].cells = []; assert.deepEqual(O.loose(d, f).map(a => a.id).sort(), ['dor1', 'win1']);
  for (const m of Object.keys(A.OPEN)) for (const w of [5, 10, 40]) assert.ok(!/NaN|undefined/.test(A.openSvg({ m, p: [0, 0], w, r: 90, h: 1 })), m);
  let D = (await api('a', 'POST', '/bastions', mk())).doc; D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: [{ ...D.floors[0], art: [{ id: 'dor1', k: 's', m: 'gate', p: [5, 0], w: 40, r: 270, e: 1, h: 1, o: 1 }] }] })).doc; assert.deepEqual(D.floors[0].art[0], { id: 'dor1', k: 's', m: 'gate', p: [5, 0], w: 40, r: 270, e: 1, h: 1, o: 1 });
});
await t('Hireling: ชื่อแบบเก่าแปลงเป็นรายคน กรองข้อมูล จำนวนตามกฎ', async () => {
  const S = await import('../js/story.js'); assert.deepEqual([['workshop', false], ['workshop', true], ['garden', true], ['theater', false], ['war-room', false]].map(([key, vast]) => S.crewNeed({ key, vast })), [3, 5, 2, 4, 2]); assert.equal(S.crewNeed({ key: 'war-room', men: 3 }), 5); for (const r of ROOMS) assert.ok(S.crewNeed({ key: r.key, vast: false }) >= 1, r.key);
  let D = (await api('a', 'POST', '/bastions', mk())).doc, m = mineOf(D); const { crew, ...old } = sp('library'); void crew; m.specials = [{ ...old, hire: 'Isolde, Bram' }]; m.member.folk = [{ id: 'folk1', name: 'Wick', role: '', note: '', img: 'javascript:alert(1)' }, { id: 'folk2', name: ' ' }];
  D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc; assert.deepEqual([D.specials[0].crew.map(c => c.name), D.specials[0].hire, D.members[0].folk], [['Isolde', 'Bram'], undefined, [{ id: 'folk1', name: 'Wick', role: '', note: '', img: '' }]]); assert.match(R.postText(D), /Hireling: Isolde, Bram/); assert.ok(D.specials[0].born > 1e12);
  const born = D.specials[0].born; m = cp(mineOf(D)); m.specials[0].born = 5; m.specials[0].crew[0].role = 'บรรณารักษ์'; D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc; assert.deepEqual([D.specials[0].crew[0].role, D.specials[0].born], ['บรรณารักษ์', born]);
});
await t('ฐานที่แชร์กัน: สั่งห้องของเพื่อนได้ทุกห้อง คิด Level ของคนสั่ง เหตุการณ์ผีสิงเกิดกับเจ้าของห้อง', async () => {
  const S = await import('../js/story.js'); let D = (await api('a', 'POST', '/bastions', mk({ member: { cid: 'A', level: 17 } }))).doc, m = mineOf(D); const id = D.id, inv = D.invite;
  m.specials = [sp('library'), sp('storehouse'), sp('smithy')]; D = (await api('a', 'PATCH', '/bastions/' + id, { revs: D.revs, mine: m })).doc;
  assert.equal((await api('b', 'POST', `/bastions/${id}/turn`, { id: 'shared0', plan: [{ sid: D.specials[0].id, i: 0 }] })).s, 403); // ยังไม่ได้เข้าฐาน
  let B = await api('b', 'POST', `/bastions/${id}/join`, { invite: inv, code: inv, member: { cid: 'B', level: 5 } }); assert.equal(B.s, 200); D = B.doc; const [lib, store, smith] = D.specials, b = D.me, own = lib.o;
  assert.equal(R.orderCost(D, store, 0, { price: 600, item: 'x' }, b).warn.length, 1); assert.equal(R.orderCost(D, store, 0, { price: 600, item: 'x' }).warn.length, 0);
  const rev = D.revs['m:' + own]; D = (await api('b', 'POST', `/bastions/${id}/turn`, { id: 'shared1', plan: [{ sid: lib.id, i: 0, v: { topic: 'q' } }, { sid: smith.id, i: 0, v: { item: 'Longsword', price: 30 } }] })).doc; const l = D.log.at(-1);
  assert.deepEqual([l.o, l.dt, l.gp], [b, 7, 15]); assert.match(l.text, /\*\*Smithy\*\* \(ห้องของ A\)/); assert.equal(S.history(D, smith.id)[0].l.id, 'shared1'); assert.equal(D.revs['m:' + own], rev);
  assert.equal((await api('a', 'POST', `/bastions/${id}/turn`, { id: 'shared2', plan: [{ sid: smith.id, i: 0, v: { item: 'x', price: 30 } }] })).s, 200); // เจ้าของยังสั่งห้องเดิมใน turn ของตัวเองได้
  D = (await api('b', 'GET', '/bastions/' + id)).doc; const d = cp(D); d.specials[0].haunted = true; const P = [{ id: 'p', sid: lib.id, i: 0, v: {} }];
  for (const [n, chk] of [[1, x => x.specials.some(s => s.curse)], [80, null], [40, x => x.specials.some(s => s.shut)]]) { const x = cp(d); T2.rig.push(1, n, 1); const r = T2.runTurn(x, b, P); T2.rig.length = 0; assert.match(r.text, /เกิดกับห้องของ A/); if (chk) assert.ok(chk(x), String(n)); }
  const w = cp(d); T2.rig.push(1, 80, 4); T2.runTurn(w, b, P); T2.rig.length = 0; assert.deepEqual([w.members.find(q => q.id === own).pend.length, w.members.find(q => q.id === b).pend], [1, undefined]); // เจ้าของห้องเป็นคนเลือก
  const g = cp(d); g.specials[0].haunted = false; g.specials[2].shut = 1; g.specials[2].ghost = 2; const r = T2.runTurn(g, b, [{ id: 'p', sid: smith.id, i: 0, v: { item: 'x', price: 30 } }]); assert.deepEqual([r.t.turns, g.specials[2].shut, g.specials[2].ghost], [2, 0, 0]);
  assert.equal((await api('dm', 'DELETE', '/bastions/' + id)).s, 200);
});
await t('เน็ตหลุดแล้วกดซ้ำ: สร้างฐานไม่ซ้ำ และ turn ที่ทำไปแล้วบอกว่าซ้ำ', async () => {
  const x = mk({ id: 'newbase123' }), a = await api('a', 'POST', '/bastions', x), b = await api('a', 'POST', '/bastions', x); assert.deepEqual([a.doc.id, b.doc.id, b.doc.created], ['newbase123', 'newbase123', a.doc.created]);
  assert.equal((await api('b', 'POST', '/bastions', x)).error, 'bad_id'); const z = (await api('a', 'POST', '/bastions', mk({ id: 'sampleelm' }))).doc; assert.notEqual(z.id, 'sampleelm'); await api('a', 'DELETE', '/bastions/' + z.id);
  const m = mineOf(a.doc); m.specials = [sp('library')]; const D = (await api('a', 'PATCH', '/bastions/newbase123', { revs: a.doc.revs, mine: m })).doc, go = () => api('a', 'POST', '/bastions/newbase123/turn', { id: 'dupturn1', plan: [{ sid: D.specials[0].id, i: 0 }] });
  assert.equal((await go()).dup, undefined); const r = await go(); assert.deepEqual([r.dup, r.doc.log.filter(l => l.id === 'dupturn1').length], [true, 1]); await api('a', 'DELETE', '/bastions/newbase123');
});
await t('ประวัติของห้อง: บันทึกรู้ว่าบรรทัดไหนเป็นของห้องไหน แม้ห้องชื่อซ้ำหรือถูกรื้อ', async () => {
  const S = await import('../js/story.js'); let D = (await api('b', 'POST', '/bastions', mk())).doc, m = mineOf(D); m.specials = [sp('garden', { opt: ['อาหาร'] }), sp('garden', { opt: ['สมุนไพร'] }), sp('smithy')]; m.basics = [bs({ size: 'cramped' })];
  D = (await api('b', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc; const [g1, g2, sm] = D.specials, [b1] = D.basics; assert.match(S.history(D, b1.id)[0].text, /สร้าง Bedroom/); assert.equal(S.history(D, b1.id)[0].g, 500);
  D = (await api('b', 'POST', `/bastions/${D.id}/turn`, { id: 'turnhist', plan: [{ sid: g2.id, i: 0 }, { sid: sm.id, i: 0, v: { item: 'Longsword', price: 30 } }] })).doc;
  assert.deepEqual([S.history(D, g1.id).length, S.history(D, g2.id).length, S.history(D, sm.id)[0].g, S.history(D, sm.id)[0].t], [0, 1, 15, 1]); assert.match(S.history(D, sm.id)[0].text, /Longsword/); assert.ok(!/Longsword/.test(S.history(D, g2.id)[0].text));
  m = mineOf(D); m.specials = m.specials.filter(x => x.id !== sm.id); m.log.forEach(l => { l.rooms = {}; }); D = (await api('b', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc; const past = S.pastRooms(D); assert.ok(past.some(p => p.id === sm.id && p.gone) && past.some(p => p.id === g2.id && !p.gone));
  assert.deepEqual(S.mention({}, [{ id: 'aaaa', key: 'library' }], 'x\n👻 **หัวข้อ** (1)\n- **Library** กลายเป็น'), { aaaa: { n: 'Library', l: [1, 2], t: 0, g: 0 } });
});
await t('การเติบโต: วันละภาพ แก้ข้อความไม่นับ บอกสิ่งที่เพิ่ม ลบได้เฉพาะผู้ก่อตั้ง ลบฐานแล้วหายด้วย', async () => {
  const S = await import('../js/story.js'), real = Date.now; let now = Date.UTC(2026, 0, 5, 3); Date.now = () => now; const TT = { ...T }; for (const [k, u] of [['a', '111'], ['b', '222']]) T[k] = await tok(u, false, now + 1e11);
  try {
    let D = (await api('b', 'POST', '/bastions', mk())).doc; const G = async (who = 'b') => (await api(who, 'GET', `/bastions/${D.id}/growth`)).list, put = async (fn, x = {}) => { const m = mineOf(D); fn(m); const r = await api('b', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m, ...x }); if (!r.doc) throw new Error(JSON.stringify(r)); D = r.doc; }; const f = D.floors[0].id;
    await put(m => { m.specials = [sp('library')]; }); assert.equal((await G()).length, 0); // ยังไม่ได้วาดผัง
    await put(m => { Object.assign(m.specials[0], { f, cells: sq(0, 0, 4, 4) }); }); now += 36e5; await put(m => { m.specials.push(sp('smithy', { f, cells: sq(4, 0, 4, 4) })); }); let L = await G(); assert.deepEqual([L.length, L[0].rooms.length], [1, 2]);
    now += 864e5; await put(m => { m.specials[0].note = 'x'; }); assert.equal((await G()).length, 1); await put(m => { m.basics = [bs({ f, cells: sq(0, 4, 2, 2) })]; m.member.level = 10; }); L = await G(null); assert.equal(L.length, 2); const g = S.growth(L[0], L[1]); assert.deepEqual([g.add, g.del, g.say], [['Bedroom'], [], ['A ขึ้นเป็น Level 10']]);
    const s = (await api(null, 'GET', `/bastions/${D.id}/growth/${L[0].n}`)).doc; assert.deepEqual([s.specials.length, s.basics.length], [2, 0]); assert.ok(!/undefined|NaN/.test(planSvg(s, s.floors[0]))); assert.ok(!JSON.stringify(s).includes('222'));
    assert.equal((await api('a', 'DELETE', `/bastions/${D.id}/growth/${L[0].n}`)).s, 403); assert.equal((await api('b', 'DELETE', `/bastions/${D.id}/growth/${L[0].n}`)).list.length, 1); assert.equal((await api('b', 'GET', `/bastions/${D.id}/growth/99`)).s, 404);
    const mem = []; const st = { snaps: async () => mem.map(({ n, ts }) => ({ n, ts })), putSnap: async (_, n, ts) => { const i = mem.findIndex(x => x.n === n); if (i >= 0) mem[i] = { n, ts }; else mem.push({ n, ts }); }, dropSnap: async (_, n) => { mem.splice(mem.findIndex(x => x.n === n), 1); } }; const A0 = cp(D); for (let i = 0; i < 90; i++) { const B = cp(A0); B.floors[0].halls = [`${i % 50},20`]; await S.record(st, A0, B, now + i * 864e5 + 1); } assert.equal(mem.length, S.MAX_SNAPS); assert.equal(mem[0].n, 1);
    await api('b', 'DELETE', '/bastions/' + D.id); assert.equal(db.prepare('SELECT COUNT(*) c FROM growth WHERE id = ?').get(D.id).c, 0);
  } finally { Date.now = real; Object.assign(T, TT); }
});
await t('เมนูเลือกของ: ของตรงกับห้อง ราคาถูก คิดเงินกับวันตามกฎ', async () => {
  const I = await import('../js/items.js'), P = await import('../js/picker.js'), names = (k, c) => P.choices(k, c).map(x => x[0]);
  assert.equal(new Set(I.GEAR.map(g => g[0])).size, I.GEAR.length); assert.equal(new Set(I.MAGIC.map(g => g[0])).size, I.MAGIC.length); for (const g of I.GEAR) assert.ok(g[1] > 0, g[0]); for (const m of I.MAGIC) assert.ok(m[2] || m[0] === '', m[0]);
  for (const x of ['Laser Pistol', 'Automatic Rifle', 'Dynamite Stick', 'Purple Worm Poison']) assert.ok(!I.GEAR.some(g => g[0] === x), x);
  assert.deepEqual(['Revolver', 'Hunting Rifle', 'Shotgun', 'Pistol', 'Musket'].map(n => P.fill('cart', n).price), [300, 500, 400, 250, 500]);
  assert.ok(names('gear:S').includes('Plate Armor') && !names('gear:S').includes('Longbow')); assert.deepEqual(names('gear:*', { opt: ["Mason's Tools"] }), ['Block and Tackle']); assert.ok(names('magic:I').includes('Bag of Holding') && !names('magic:R').includes('Bag of Holding'));
  assert.ok(names('spell:CW:3').includes('Revivify') && !names('spell:CW:3').includes('Eldritch Blast') && !names('spell:W:4').includes('Revivify')); assert.ok(names('spell:W:4', { level: 17 }).includes('Clone') && !names('spell:W:4', { level: 16 }).includes('Clone')); assert.equal(I.SPELLS.find(s => s[0] === 'Mold Earth')[5], 'FoEQ');
  const bk = n => I.SPELLS.find(s => s[0] === n)?.[5]; assert.equal(new Set(I.SPELLS.map(s => s[0])).size, I.SPELLS.length); assert.deepEqual(['Arcane Aegis', 'Earth Tremor', 'Force Blast', 'Fireball', 'Toll the Dead'].map(bk), ["GH:PG'24", 'FoEQ', "ExE'24", "PHB'24", "PHB'24"]); assert.ok(!I.SPELLS.some(s => /^Curse of |^Orien Step$/.test(s[0])));
  const D = (k, i, v, lv = 13) => { const d = doc1(lv, [sp(k)]), q = T2.cleanPlan(d, d.members[0].id, [{ sid: d.specials[0].id, i, v }])[0], c = R.orderCost(d, d.specials[0], i, q.v); return [c.gp, c.days]; }, at = (k, n) => ROOM[k].orders.findIndex(o => o.n.startsWith(n));
  assert.deepEqual(D('smithy', at('smithy', 'Magic'), P.fill('magic:M', '+1 Weapon', 'Longsword')), [215, 10]); assert.deepEqual(D('arcane-study', at('arcane-study', 'Magic'), P.fill('magic:A', 'Spell Scroll (Level 3)')), [150, 5]); assert.deepEqual(D('sacristy', at('sacristy', 'Magic'), P.fill('magic:R', 'Potion of Healing')), [25, 2.5]);
  assert.deepEqual(D('scriptorium', at('scriptorium', 'Spell'), P.fill('spell:CW:3', 'Revivify')), [450, 5]); assert.deepEqual(D('smithy', 0, P.fill('gear:S', 'Plate Armor')), [750, 150]); assert.deepEqual(D('laboratory', at('laboratory', 'พิษ'), { p: 'Torpor' }), [300, 7]);
  const cart = [{ n: 'Rope', q: 2, cp: 100 }, { n: 'Torch', q: 3, cp: 1 }]; assert.equal(P.cartText(cart), 'Rope ×2, Torch ×3'); assert.deepEqual(P.parseCart(P.cartText(cart)), cart); assert.equal(P.cartSum(cart), 2.03); assert.deepEqual(D('storehouse', 0, { item: P.cartText(cart), price: P.cartSum(cart) }), [2.03, 7]);
  assert.ok(P.known('magic:M', '+1 Weapon (Longsword)') && P.known('magic:M', '+1 Ammunition (Arrows (20))') && P.known('gear:D', 'Arrows (20)') && !P.known('gear:S', 'ดาบของปู่')); for (const f of ['../js/items.js', '../js/picker.js']) assert.ok(!/5e.?tools/i.test(fs.readFileSync(new URL(f, import.meta.url), 'utf8')));
});
await t('จัดผังทั้งหลัง: ทุกแบบวางครบ ไม่ทับกัน มีประตู บันไดเชื่อม ห้องและกำแพงของเพื่อนอยู่ที่เดิม', async () => {
  const { arrange, STYLES } = await import('../js/arrange.js'), { scenery, landsFor } = await import('../js/scene.js'), { loose } = await import('../js/open.js'), Lay = await import('../js/layout.js');
  const { sq } = { sq: (x, y, w, h) => Array.from({ length: w * h }, (_, i) => `${x + (i % w)},${y + Math.floor(i / w)}`) }, mk4 = kind => { const L = [sp('library'), sp('smithy'), sp('garden'), sp('barrack', { vast: true }), sp('war-room'), sp('reliquary')], d = doc1(17, L); d.kind = kind; d.floors = [{ id: 'gnd0', name: 'ชั้น 1', halls: [], stairs: [], doors: [], art: [] }]; d.basics = ['bedroom', 'kitchen', 'storage', 'dining', 'courtyard'].map((type, i) => ({ ...bs({ type, size: i > 2 ? 'roomy' : 'cramped' }), id: 'bas' + i, o: d.members[0].id, f: '', cells: [] })); d.walls = d.walls || []; return d; };
  for (const style of Object.keys(STYLES)) for (let seed = 1; seed <= 6; seed++) for (const kind of ['land', 'mobile']) {
    if (kind === 'mobile' && !STYLES[style][2].includes('m')) continue; const d = mk4(kind), mid = d.members[0].id, tag = `${style} ${kind} ${seed}`;
    if (seed > 3) { d.members.push({ ...d.members[0], id: 'mate1' }); d.specials.push(sp('museum', { id: 'mate0', o: 'mate1', f: 'gnd0', cells: sq(2, 2, 4, 4) })); if (kind === 'land') d.walls = sq(-12, 0, 1, 6).map(c => ({ o: 'mate1', f: 'gnd0', c })); }
    assert.equal(arrange(d, mid, { style, seed, floors: seed % 4 }), '', tag); const all = [...d.specials, ...d.basics], seen = new Set(d.walls.map(w => w.f + '|' + w.c)); if (seed > 3) assert.deepEqual(d.specials.find(s => s.id === 'mate0').cells, sq(2, 2, 4, 4));
    for (const r of all) { const cap = R.SIZE[r.key ? R.sizeOf(r) : r.size].cells; assert.ok(r.cells.length >= cap - 1 && r.cells.length <= cap, tag); assert.ok(d.floors.some(f => f.id === r.f)); for (const c of r.cells) { const k = r.f + '|' + c; assert.ok(!seen.has(k), tag + ' ทับ ' + k); seen.add(k); } }
    for (const f of d.floors) { for (const c of [...f.halls, ...f.stairs.map(s => s.split(',', 2).join(','))]) assert.ok(!seen.has(f.id + '|' + c), tag + ' hall'); assert.equal(loose(d, f).length, 0, tag); assert.ok(f.art.length <= 800); assert.ok(!f.art.some(a => a.p.some(v => !Number.isFinite(v))), tag); }
    assert.deepEqual(Lay.doorless(d, r => r.o === mid).map(Lay.nameOf), [], tag); const many = d.floors.filter(f => all.some(r => r.f === f.id && r.o === mid)); if (many.length > 1) for (const f of many) assert.ok(f.stairs.length >= 2, tag);
    // เดินถึงกันหมด: ทุกประตูห้องติดทางเดิน (ยกเว้นห้องที่เป็นอาคารแยกหรือกลางแจ้ง)
    const g = d.floors.find(f => !f.b), before = JSON.stringify(all.map(r => [r.f, r.cells])); for (const type of landsFor(d, g)) { assert.equal(scenery(d, g, { type, feats: ['river', 'road', 'rail'], room: 10, seed }), '', tag + type); assert.ok(g.art.length <= 800); }
    assert.equal(JSON.stringify(all.map(r => [r.f, r.cells])), before); const plants = g.art.filter(a => a.k === 's' && a.o === 0 && a.a), solid = new Set(all.filter(r => r.f === g.id).flatMap(r => r.cells)); assert.ok(!plants.some(a => solid.has(`${Math.floor(a.p[0] / 10)},${Math.floor(a.p[1] / 10)}`)), tag); assert.ok(JSON.stringify(d.floors).length < 2e5);
  }
});
await t('สุ่มภูมิประเทศ: ทุกที่ตั้งมีลักษณะที่ดิน เก็บของที่วาดเองได้ ใต้ดินไม่ลบประตูและของในห้อง เซิร์ฟเวอร์เก็บครบ', async () => {
  const { scenery, LANDS, landOf, landsFor } = await import('../js/scene.js'), { arrange } = await import('../js/arrange.js'), { landMap } = await import('../js/land.js'), { PLACE } = await import('../js/places.js');
  for (const p of Object.values(PLACE)) { const [k, ...x] = p.land.split(' '); assert.ok(LANDS[k], p.id); assert.ok(x.every(v => ['river', 'road', 'rail'].includes(v)), p.id); }
  let D = (await api('a', 'POST', '/bastions', mk())).doc, m = mineOf(D); m.specials = [sp('library'), sp('smithy')]; D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: m })).doc; D.place = 'elmshade-wood'; const mid = D.members[0].id, g = D.floors.find(f => !f.b); assert.deepEqual(landOf(D, g), { type: 'forest', feats: ['road'] });
  assert.equal(arrange(D, mid, { style: 'house', seed: 4 }), ''); g.art.push({ id: 'mypond', k: 'c', m: 'lava', p: [40, 0, 3], o: 0 }, { id: 'mystat', k: 's', m: 'statue', p: [420, 45], w: 12, r: 0, o: 1 }); assert.equal(scenery(D, g, { type: 'forest', feats: ['river', 'road'], keep: true, seed: 2 }), ''); const M = landMap(g.art); assert.deepEqual(['40,0', '42,0'].map(c => M.get(c)), ['lava', 'lava']); assert.ok(g.art.some(a => a.id === 'mystat'));
  scenery(D, g, { type: 'snow', seed: 3, room: 6 }); assert.ok(![...landMap(g.art).values()].includes('lava') && g.art.some(a => a.id === 'mystat')); const n = g.art.length; scenery(D, g, { type: 'snow', seed: 3, room: 6 }); assert.equal(g.art.length, n);
  const r = await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: D.floors, mine: { ...mineOf(D) } }); assert.ok(r.doc, JSON.stringify(r)); assert.deepEqual(r.doc.floors.map(f => f.art), D.floors.map(f => f.art));
  assert.equal(arrange(D, mid, { style: 'cave', seed: 4 }), ''); const b = D.floors.find(f => f.b), had = b.art.length; assert.ok(landsFor(D, b).includes('lode')); assert.equal(scenery(D, b, { type: 'lode', seed: 1, room: 8 }), ''); assert.ok(b.art.filter(a => a.k === 's').length >= had); scenery(D, b, { type: 'pools', seed: 2, room: 8 }); assert.ok(!b.art.some(a => a.m === 'ore'));
});
await t('ภูมิประเทศของเรือ: ใต้และรอบลำเป็นน้ำทุกลักษณะที่ดิน เรือเหาะอยู่บนฟ้า รถไฟอยู่บนบก บ้านไม่ถูกน้ำล้อม', async () => {
  const { scenery, LANDS, landOf, craftOf, aground, builtOn } = await import('../js/scene.js'), { arrange } = await import('../js/arrange.js'), { landMap } = await import('../js/land.js'), { shapePts } = await import('../js/art.js');
  let D0 = (await api('a', 'POST', '/bastions', mk())).doc, m = mineOf(D0); m.specials = [sp('library'), sp('smithy')]; D0 = (await api('a', 'PATCH', '/bastions/' + D0.id, { revs: D0.revs, mine: m })).doc; const mid = D0.members[0].id, make = (kind, style, seed = 4) => { const d = JSON.parse(JSON.stringify(D0)); d.kind = kind; d.place = 'willowrun'; assert.equal(arrange(d, mid, { style, seed }), ''); return [d, d.floors.find(f => !f.b)]; };
  const wet = k => ['water', 'deep'].includes(k);
  for (const kind of ['land', 'mobile']) for (const style of ['sail', 'steam']) for (const type of Object.keys(LANDS).slice(0, 11)) for (const room of [0, 6, 16]) { const [d, g] = make(kind, style, room + 1); assert.equal(craftOf(d), 'sea'); scenery(d, g, { type, feats: ['river', 'road', 'rail'], room, seed: room + 3 }); const M = landMap(g.art), B = builtOn(d, d.floors.filter(f => kind === 'mobile' || !f.b)); for (const c of B) assert.ok(wet(M.get(c)) || !M.has(c), `${kind} ${style} ${type} ${room} ${c} ${M.get(c)}`); assert.equal(aground(d), false); if (room === 16 && type !== 'sea') assert.ok([...M.values()].some(k => !wet(k) && k !== 'road'), type); }
  const [s, sg] = make('land', 'sail'); assert.equal(landOf(s, sg).type, 'forest'); sg.art.push({ id: 'mygrs', k: 'c', m: 'grass', p: [...builtOn(s, [sg])].flatMap(c => [...c.split(',').map(Number), 1]), o: 0 }); assert.ok(aground(s));
  assert.equal(landOf(...make('land', 'air')).type, 'sky'); assert.equal(landOf(...make('mobile', 'sail')).type, 'sea'); assert.equal(landOf(...make('mobile', 'train')).type, 'forest');
  const [h, hg] = make('land', 'house'); hg.art.push({ id: 'myboat', k: 'l', m: 'wood', z: 1, p: shapePts('hull', 400, 0, 120, 40) }); assert.equal(craftOf(h), ''); for (const [sx, sy] of [[1, -1], [-1, 1]]) { const [q, qg] = make('land', 'steam'); for (const f of q.floors) for (const a of f.art) if (a.k === 'l') a.p = a.p.map((v, i) => v * (i % 2 ? sy : sx)); for (const r of [...q.specials, ...q.basics]) r.cells = r.cells.map(c => c.split(',').map((v, i) => ((i ? sy : sx) < 0 ? -v - 1 : +v)).join()); void qg; assert.equal(craftOf(q), 'sea'); }
});
await t('โพสต์วิธีใช้: เฉพาะ DM เปิดโพสต์เดียว มีตัวอย่างต่อท้าย กดซ้ำแก้ของเดิม ค้างกลางทางแล้วทำต่อได้', async () => {
  const { GUIDE, GUIDE_TITLE } = await import('../js/guide.js'); for (const g of GUIDE) assert.ok(g.b.length <= 4000 && g.t.length < 200, g.t); assert.ok(GUIDE_TITLE.length <= 100); assert.ok(!/5e.?tools/i.test(JSON.stringify(GUIDE)));
  const real = globalThis.fetch, calls = []; let n = 500, fail = 3, gone = false; assert.equal((await api('dm', 'POST', '/guide', {})).error, 'no_webhook'); env.DISCORD_WEBHOOK = 'https://discord.com/api/webhooks/1/tok';
  globalThis.fetch = async (u, o) => { u = new URL(u); const f = o.body instanceof FormData, p = JSON.parse(f ? o.body.get('payload_json') : o.body); if (fail > 0 && --fail === 0) return Response.json({ message: 'x' }, { status: 500 }); if (gone) { gone = false; return Response.json({ code: 10008 }, { status: 404 }); } calls.push({ m: o.method, p, th: u.searchParams.get('thread_id') }); const id = String(++n); return Response.json({ id, channel_id: u.searchParams.get('thread_id') || id }); };
  try {
    assert.equal((await api('a', 'POST', '/guide', {})).s, 403); assert.equal((await api(null, 'POST', '/guide', {})).s, 401); assert.equal((await api('dm', 'POST', '/guide', {})).error, 'discord'); assert.equal(calls.length, 2); // ล้มที่ข้อความที่ 3
    let D = (await api('dm', 'POST', '/guide', {})).doc; assert.equal(calls.filter(c => c.p.thread_name).length, 1); assert.equal(calls[0].p.thread_name, GUIDE_TITLE); assert.equal(calls.filter(c => c.m === 'POST').length, GUIDE.length + 1); assert.equal(D.thread, 'https://discord.com/channels/99/501'); assert.equal(D.posted, false); assert.match(D.name, /ตัวอย่าง/);
    calls.length = 0; const send = async () => (await (await worker.fetch(new Request(`https://w.test/bastions/${D.id}/post`, { method: 'POST', headers: { Authorization: 'Bearer ' + T.dm }, body: new FormData() }), env)).json()).doc;
    D = await send(); assert.ok(D.posted); assert.deepEqual([...new Set(calls.map(c => c.th))], ['501']); assert.equal(calls.length, 1 + D.log.length); assert.equal(calls[0].p.content, ''); assert.match(calls[0].p.embeds[0].title, /ตัวอย่าง/);
    calls.length = 0; D = (await api('dm', 'POST', '/guide', {})).doc; assert.ok(D.posted && calls.length === GUIDE.length + 1 && calls.every(c => c.m === 'PATCH' && c.th === '501')); assert.equal((await api('dm', 'GET', `/bastions/${D.id}/growth`)).list.length, 3);
    calls.length = 0; gone = true; D = (await api('dm', 'POST', '/guide', {})).doc; assert.equal(calls.filter(c => c.p.thread_name).length, 1); assert.ok(!D.posted && !D.thread.endsWith('/501')); D = await send(); assert.ok(D.posted); await api('dm', 'DELETE', '/bastions/' + D.id);
  } finally { globalThis.fetch = real; delete env.DISCORD_WEBHOOK; }
});
await t('ฐานตัวอย่าง: รุ่นเก่าบนเว็บจริงเปลี่ยนเป็นรุ่นใหม่เอง ใช้ thread เดิม และไม่โพสต์บันทึกซ้ำ', async () => {
  const { default: X } = await import('../js/sample.js'), old = JSON.parse(JSON.stringify(X.doc)); Object.assign(old, { name: 'เก่า', invite: 'abcd', pv: 3, thread: 'th', post: { thread: '1', v: 3 } }); old.log.forEach(l => { l.sent = '9'; }); old.log[0].text = 'ข้อความเก่า';
  let row = { ver: 1, doc: old }, n = 0, snaps = 0; const st = { get: async () => row && JSON.parse(JSON.stringify(row)), update: async (d, v) => { assert.equal(v, row.ver); row = { ver: v + 1, doc: d }; n++; return true; }, putSnap: async () => { snaps++; } };
  await worker._fresh(st); assert.equal(n, 1); assert.equal(snaps, 3); assert.match(row.doc.name, /Holloway House \(ตัวอย่าง\)/); assert.deepEqual([row.doc.thread, row.doc.pv, row.doc.invite, row.doc.sv], ['th', 4, 'abcd', X.v]); assert.deepEqual(row.doc.log.map(l => !!l.sent), [true, true]); assert.ok(row.doc.members.every(m => m.uid === 'sample'));
  await worker._fresh(st); assert.equal(n, 1); row = null; await worker._fresh(st); assert.equal(n, 1);
});
await t('Character เลือกได้เฉพาะของตัวเอง ชื่อมาจากทะเบียน และฐานเก่าใช้ชื่อเดิมต่อได้', async () => {
  T.z = await tok('999'); const l = await api('z', 'GET', '/chars'); assert.deepEqual(l.list, [{ id: 'Z', name: 'Zed', cls: 'Bard', level: 0 }]); assert.equal((await api(null, 'GET', '/chars')).s, 401);
  for (const member of [{ cid: 'A', level: 9 }, { char: 'พิมพ์เอง', level: 9 }]) assert.equal((await api('z', 'POST', '/bastions', mk({ member }))).error, 'no_char');
  let D = (await api('z', 'POST', '/bastions', mk({ member: { cid: 'Z', char: 'ปลอม', level: 6 } }))).doc, r; assert.deepEqual([D.members[0].char, D.members[0].cid, D.members[0].level], ['Zed', 'Z', 6]);
  const id = D.id, mid = D.me, p = '/bastions/' + id, put = (who, m, x = {}) => api(who, 'PATCH', p, { revs: D.revs, mine: { ...mineOf({ ...D, me: mid }), member: { ...D.members[0], ...m } }, ...x });
  r = await put('z', { char: 'ปลอม', level: 7 }); assert.deepEqual([r.doc.members[0].char, r.doc.members[0].level], ['Zed', 7]); D = r.doc;
  assert.equal((await put('z', { cid: 'B' })).error, 'no_char'); assert.equal((await put('dm', { cid: 'B' }, { as: mid })).error, 'no_char');
  const raw = db.prepare('SELECT * FROM bastions WHERE id = ?').get(id), col = Object.keys(raw).find(k => String(raw[k]).startsWith('{')), old = JSON.parse(raw[col]); delete old.members[0].cid; old.members[0].char = 'ชื่อเดิม'; db.prepare(`UPDATE bastions SET ${col} = ? WHERE id = ?`).run(JSON.stringify(old), id);
  D = (await api('z', 'GET', p)).doc; r = await put('z', { level: 8 }); assert.deepEqual([r.doc.members[0].char, r.doc.members[0].level], ['ชื่อเดิม', 8]); D = r.doc; r = await put('z', { cid: 'Z' }); assert.equal(r.doc.members[0].char, 'Zed');
  const c = `${p}/chars/${mid}`; assert.equal((await api('dm', 'GET', c)).list[0].id, 'Z'); assert.equal((await api('z', 'GET', c)).s, 200); assert.equal((await api('b', 'GET', c)).s, 403); assert.equal((await api(null, 'GET', c)).s, 403);
  const was = env.DESK; env.DESK = undefined; assert.equal((await api('z', 'GET', '/chars')).error, 'roster'); D = r.doc; assert.equal((await put('z', { level: 9 })).s, 200); env.DESK = was;
});
const { merge, moved } = await import('../js/merge.js'), { arrange: arr2, stylesFor: sf2 } = await import('../js/arrange.js');
await t('ช่วยกันวาดผัง: ย้ายห้องเพื่อนได้ แต่แก้อย่างอื่นของเพื่อนไม่ได้ คนนอกแก้ไม่ได้', async () => {
  let A = (await api('a', 'POST', '/bastions', mk())).doc; const p = '/bastions/' + A.id, a = A.me; let B = (await api('b', 'POST', p + '/join', { code: A.invite, member: { cid: 'B', level: 9 } })).doc; const b = B.me, F = A.floors[0].id;
  const rb = bs({ f: F, cells: ['0,0', '1,0'], name: 'ของบี' }), sb = sp('garden', { note: 'ลับ' }); B = (await api('b', 'PATCH', p, { revs: B.revs, mine: { ...mineOf(B), basics: [rb], specials: [sb] } })).doc; const logs = B.log.length;
  A = (await api('a', 'GET', p)).doc; const go = (who, d, x) => api(who, 'PATCH', p, { revs: d.revs, ...x });
  let r = await go('a', A, { plan: [{ id: rb.id, f: F, cells: ['5,5', '6,5'], name: 'แฮก', size: 'vast' }, { id: sb.id, f: F, cells: ['8,8'], key: 'smithy' }] }); assert.equal(r.s, 200);
  const x = r.doc.basics.find(q => q.id === rb.id), y = r.doc.specials.find(q => q.id === sb.id); assert.deepEqual([x.cells, x.name, x.size, x.o, y.cells, y.key, y.note, y.o], [['5,5', '6,5'], 'ของบี', 'cramped', b, ['8,8'], 'garden', 'ลับ', b]); assert.equal(r.doc.log.length, logs);
  assert.equal((await go('b', B, { mine: mineOf(B) })).error, 'conflict'); assert.equal((await go('a', A, { plan: [{ id: rb.id, f: F, cells: [] }] })).error, 'conflict'); assert.equal((await go('c', r.doc, { plan: [{ id: rb.id, f: '', cells: [] }] })).s, 403);
  assert.equal((await go('a', r.doc, { plan: [{ id: rb.id, f: F, cells: ['8,8'] }] })).error, 'overlap'); assert.equal((await go('a', r.doc, { plan: [{ id: rb.id, f: F, cells: ['1,1', '1,2', '1,3', '1,4', '1,5', '1,6'] }] })).doc.basics[0].cells.length, 4);
  assert.equal((await api('a', 'GET', p + '/rev')).updated, (await api('a', 'GET', p)).doc.updated);
});
await t('รวมงานที่วาดพร้อมกัน: ห้อง ทางเดิน พื้นที่ ของตกแต่ง ชั้น ไม่หายทั้งสองฝั่ง', () => {
  const G = () => ({ ...doc1(9, [sp('garden')]), log: [], images: [] }), o = G(); o.members.push({ id: 'nnnn', level: 9, char: 'B' }); const r1 = bs({ o: 'mmmm', f: 'ffff', cells: ['0,0'] }), r2 = bs({ o: 'nnnn', f: 'ffff', cells: ['5,5'] }); o.basics = [r1, r2];
  o.floors[0].halls = ['9,9', '9,8']; o.floors[0].art = [{ id: 'land', k: 'c', m: 'grass', o: 0, p: [20, 20, 3] }, { id: 'tree', k: 's', m: 'tree', p: [1, 1], w: 10 }];
  const m = cp(o), h = cp(o); assert.deepEqual(merge(o, o, o, 'mmmm').doc, o);
  m.floors[0].halls = ['9,9', '3,3']; m.floors[0].art = [{ id: 'land', k: 'c', m: 'grass', o: 0, p: [20, 20, 4] }, { id: 'new1', k: 's', m: 'rock', p: [2, 2], w: 10 }]; m.basics[1].cells = ['6,6']; m.floors.push({ id: 'up11', name: 'ชั้น 2', halls: ['1,1'], stairs: [], doors: [], art: [] }); m.basics[0].note = 'โน้ต';
  h.floors[0].halls.push('7,7'); h.floors[0].art[0].p = [20, 20, 2]; h.floors[0].art.push({ id: 'land2', k: 'c', m: 'water', o: 0, p: [30, 30, 2] }, { id: 'new2', k: 's', m: 'tree', p: [3, 3], w: 10 }); h.basics[0].cells = ['2,2']; h.basics[1].name = 'เพื่อนตั้งชื่อ'; h.floors.push({ id: 'dn11', name: 'หอ', halls: [], stairs: [], doors: [], art: [] });
  const { doc: d, hit } = merge(o, m, h, 'mmmm'), f = d.floors[0], at = id => d.basics.find(r => r.id === id); assert.deepEqual(hit, []);
  assert.deepEqual([...f.halls].sort(), ['3,3', '7,7', '9,9']); assert.deepEqual([at(r1.id).cells, at(r1.id).note, at(r2.id).cells, at(r2.id).name], [['2,2'], 'โน้ต', ['6,6'], 'เพื่อนตั้งชื่อ']); assert.deepEqual(d.floors.map(q => q.id), ['ffff', 'up11', 'dn11']);
  const ids = f.art.map(a => a.id); assert.ok(['land', 'land2', 'new1', 'new2'].every(i => ids.includes(i)) && !ids.includes('tree')); assert.deepEqual([...f.art.find(a => a.id === 'land').p], [20, 20, 2, 23, 20, 1]);
  assert.deepEqual(moved(h, d, 'mmmm'), [{ id: r2.id, f: 'ffff', cells: ['6,6'], tx: '' }]);
  const c1 = cp(o), c2 = cp(o); c1.basics[1].cells = ['3,3']; c2.basics[0].cells = ['3,3']; const z = merge(o, c1, c2, 'mmmm'); assert.deepEqual([z.hit.length, z.doc.basics.find(r => r.id === r2.id).cells, z.doc.basics.find(r => r.id === r1.id).cells], [1, ['5,5'], ['3,3']]);
  const e1 = cp(o), e2 = cp(o); e1.basics = e1.basics.filter(r => r.id !== r1.id); e2.basics[0].cells = ['1,1']; assert.ok(!merge(o, e1, e2, 'mmmm').doc.basics.some(r => r.id === r1.id));
});
await t('จัดทั้งหลังให้ทุกคนในฐาน: ครบทุกห้อง ไม่ทับกัน ขนาดและเจ้าของเดิม', () => {
  for (const [n, kind] of [[2, 'land'], [4, 'land'], [8, 'land'], [3, 'mobile']]) for (const style of sf2(kind)) for (const seed of [1, 7]) {
    const M = Array.from({ length: n }, (_, i) => 'mem' + i), d = { ...doc1(9, []), kind, log: [], members: M.map(id => ({ id, level: 9, char: id })) }; d.floors[0].art = [];
    d.specials = M.flatMap(o => ['library', 'smithy', 'garden', 'armory'].map(k => sp(k, { o }))); d.basics = M.flatMap(o => [bs({ o }), bs({ o, size: 'roomy', type: 'dining' })]);
    const why = arr2(d, '', { style, seed }); if (why) { console.log('  จัดไม่ได้', n, style, why); assert.ok(n > 4, `${n} ${style} ${why}`); continue; } const u = new Set(); for (const r of [...d.specials, ...d.basics]) { assert.ok(r.cells.length, style); for (const c of r.cells) { const k = r.f + c; assert.ok(!u.has(k)); u.add(k); } }
  }
});
await t('ร่างสด: เห็นพร้อมกัน ไม่แตะฐานจริง สิทธิ์ถูกคน แก้ชนกันแล้วไม่หาย บันทึกจริงแล้วร่างของเพื่อนยังอยู่', async () => {
  const { Live } = await import('../worker/worker.js'), objs = new Map(), sk = [], wait = () => new Promise(r => setTimeout(r, 15));
  const mkState = () => { const kv = new Map(), ws = []; return { ws, storage: { get: async k => kv.get(k), put: async (k, v) => void kv.set(k, v), deleteAll: async () => kv.clear() }, getWebSockets: () => ws.filter(w => !w.shut), acceptWebSocket: w => ws.push(w) }; };
  env.LIVE = { idFromName: x => x, get: x => { if (!objs.has(x)) { const st = mkState(); objs.set(x, Object.assign(new Live(st, env), { st })); } const o = objs.get(x); return { fetch: u => o.fetch(new Request(u)) }; } };
  const conn = async (id, token) => { env.LIVE.get(id); const o = objs.get(id); let att = { id }; const w = { got: [], send: x => w.got.push(JSON.parse(x)), close: c => { w.shut = c || 1; }, serializeAttachment: a => { att = a; }, deserializeAttachment: () => att }; o.st.acceptWebSocket(w); w.say = m => o.webSocketMessage(w, JSON.stringify(m)); await w.say({ t: 'hi', token }); w.last = () => w.got.filter(m => m.t === 'state').at(-1); sk.push(w); return w; };
  let A = (await api('a', 'POST', '/bastions', mk())).doc; const p = '/bastions/' + A.id, a = A.me; let B = (await api('b', 'POST', p + '/join', { code: A.invite, member: { cid: 'B', level: 9 } })).doc; const b = B.me, F = A.floors[0].id, r1 = bs({ f: F, cells: ['0,0'], name: 'หนึ่ง' });
  A = (await api('a', 'PATCH', p, { revs: B.revs, mine: { ...mineOf({ ...B, me: a }), basics: [r1] } })).doc; const out = await conn(A.id, T.c), non = await conn(A.id, 'x'); assert.equal(out.shut, 4003); assert.equal(non.shut, 4003); assert.equal(out.got.length, 0);
  const wa = await conn(A.id, T.a), wb = await conn(A.id, T.b), up = (await api('a', 'GET', p)).updated; let s = wa.last(); assert.equal(JSON.stringify(s).includes('"uid"') || JSON.stringify(wb.got).includes('222'), false); assert.deepEqual(wa.got.at(-1).list.map(x => x.mid), [a, b]);
  const nb = bs({ f: F, cells: ['3,3'], name: 'ร่างของบี' }), fl = cp(s.d.floors); fl[0].halls = ['9,9'];
  await wb.say({ t: 'edit', v: s.v, p: { floors: fl, mine: { specials: [], basics: [nb, { ...r1, name: 'ยึด' }], walls: [{ f: F, c: '4,4', o: a }] }, spots: [{ id: r1.id, f: F, cells: ['1,1'], name: 'แฮก' }] } });
  s = wa.last(); const x = s.d.basics.find(r => r.id === r1.id); assert.deepEqual([x.cells, x.name, x.o, s.d.basics.length, s.d.walls, s.d.floors[0].halls], [['1,1'], 'หนึ่ง', a, 2, [{ o: b, f: F, c: '4,4' }], ['9,9']]); assert.match(s.note.t, /ร่างของบี/); assert.equal(s.note.mid, b);
  assert.deepEqual((await api('a', 'GET', p)).doc.basics.map(r => r.cells), [['0,0']]); // ฐานจริงยังไม่เปลี่ยน
  await wa.say({ t: 'edit', v: s.v - 1, p: { spots: [{ id: nb.id, f: F, cells: [] }] } }); assert.ok(wa.last().stale); assert.equal(wa.last().v, s.v);
  await wa.say({ t: 'edit', v: s.v, p: { spots: [{ id: nb.id, f: F, cells: ['1,1'] }] } }); assert.equal(wa.got.at(-1).code, 'overlap'); assert.equal(objs.get(A.id).m.v, s.v);
  // เอบันทึกจริง: ส่วนกลางกับของเอเป็นของจริง ห้องและกำแพงใหม่ของบียังเป็นร่าง
  const now = (await api('a', 'GET', p)).doc; const save = await api('a', 'PATCH', p, { revs: now.revs, floors: s.d.floors, mine: { ...mineOf({ ...now, me: a }), basics: [x] } }); assert.equal(save.s, 200); await wait();
  s = wb.last(); assert.ok(s.saved); assert.equal(s.updated, save.doc.updated); assert.ok(s.d.basics.some(r => r.id === nb.id) && s.d.walls.length === 1); assert.deepEqual([save.doc.basics.length, save.doc.walls.length, save.doc.floors[0].halls], [1, 0, ['9,9']]);
  await wa.say({ t: 'drop' }); s = wa.last(); assert.ok(s.d.basics.some(r => r.id === nb.id)); await wb.say({ t: 'drop' }); s = wb.last(); assert.deepEqual([s.d.basics.length, s.d.walls.length], [1, 0]);
  // ห้องผีสิงและผลที่เซิร์ฟเวอร์ใส่ให้ต้องเข้าไปในร่าง
  const sg = sp('garden', { f: F, cells: ['6,6'] }); await wb.say({ t: 'edit', v: s.v, p: { mine: { specials: [sg], basics: [], walls: [] } } }); const q = (await api('b', 'GET', p)).doc; await api('b', 'PATCH', p, { revs: q.revs, mine: { ...mineOf({ ...q, me: b }), specials: [sg] } }); await wait(); assert.ok(wb.last().d.specials[0].born > 0);
  const dm = await conn(A.id, T.dm); await dm.say({ t: 'edit', v: dm.last().v, p: { floors: [] } }); assert.ok(!dm.got.at(-1).ack); await dm.say({ t: 'edit', v: dm.last().v, as: b, p: { mine: { specials: [{ ...sg, name: 'ชื่อใหม่' }], basics: [], walls: [] } } }); assert.equal(wb.last().d.specials[0].name, 'ชื่อใหม่');
  await api('b', 'POST', p + '/leave', {}); await wait(); assert.equal(wb.shut, 4003); assert.equal(wa.last().d.specials.length, 0); await api('a', 'DELETE', p); await wait(); assert.equal(wa.got.at(-1).t, 'gone'); delete env.LIVE;
});
await t('ลายพื้นทางเดิน: เก็บเฉพาะลายที่มีจริงบนทางเดิน รวมงานได้ จัดทั้งหลังปูให้ วาดออกมาได้', async () => {
  const { TILES, layTile, tileMap } = await import('../js/tiles.js'); let D = (await api('a', 'POST', '/bastions', mk())).doc; const fl = cp(D.floors); fl[0].halls = ['0,0', '1,0', '2,0']; fl[0].ht = ['0,0,wood', '1,0,<b>', '1,0,constructor', '9,9,wood', '0,0,stone', 5];
  D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: fl })).doc; assert.deepEqual(D.floors[0].ht, ['0,0,stone']); assert.ok(!('ht' in (await api('a', 'POST', '/bastions', mk())).doc.floors[0]));
  const o = { ...doc1(9, []), log: [], images: [] }; o.floors[0].halls = ['0,0', '1,0', '2,0']; o.floors[0].ht = ['0,0,wood', '1,0,wood', '2,0,wood']; const m = cp(o), h = cp(o); layTile(m.floors[0], ['0,0'], 'red'); layTile(h.floors[0], ['1,0'], ''); h.floors[0].halls.push('3,0'); layTile(h.floors[0], ['3,0'], 'marble');
  const f = merge(o, m, h, 'mmmm').doc.floors[0]; assert.deepEqual([...tileMap(f)].sort(), [['0,0', 'red'], ['2,0', 'wood'], ['3,0', 'marble']]);
  const a = { ...doc1(9, ['library', 'smithy', 'garden', 'armory'].map(k => sp(k))), log: [] }; a.floors[0].art = []; assert.equal(arr2(a, 'mmmm', { style: 'house', seed: 2, tile: 'parquet' }), ''); const g = a.floors[0]; assert.equal(g.ht.length, g.halls.length);
  const rb = bs({ tx: 'wood' }), rx = bs({ tx: '__proto__' }); D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, mine: { ...mineOf(D), basics: [rb, rx] } })).doc; assert.deepEqual(D.basics.map(r => r.tx), ['wood', undefined]);
  const J = (await api('b', 'POST', `/bastions/${D.id}/join`, { code: D.invite, member: { cid: 'B', level: 9 } })).doc, J2 = cp(J); J2.basics[0].tx = 'red'; const pl = moved(J, J2, J.me); assert.deepEqual(pl, [{ id: rb.id, f: '', cells: [], tx: 'red' }]); D = (await api('b', 'PATCH', '/bastions/' + D.id, { revs: J.revs, plan: pl })).doc; assert.equal(D.basics[0].tx, 'red');
  const J3 = cp(J); J3.basics[0].name = 'ตั้งชื่อ'; assert.deepEqual((r => [r.tx, r.name])(merge(J, J2, J3, J.me).doc.basics[0]), ['red', 'ตั้งชื่อ']); a.basics = [bs({ tx: 'marble', f: g.id, cells: ['50,50'] })];
  const svg = planSvg(a, g); assert.ok(svg.includes('url(#t-parquet)')); assert.ok(svg.includes('fill="url(#t-marble)"')); for (const k of Object.keys(TILES)) assert.ok(svg.includes(`id="t-${k}"`)); assert.ok(!/NaN|undefined/.test(svg));
});
await t('ของตกแต่ง: วางละเอียด หมุน กลับซ้ายขวา พรมอยู่ใต้ของอื่น ชิ้นซ้ำอ้างถึงกัน ทุกห้องจัดของได้', async () => {
  const { DECOR, STAMPS: ST, halfOf } = await import('../js/stamps.js'), { over, hits: hit } = A2; let D = (await api('a', 'POST', '/bastions', mk())).doc; const fl = cp(D.floors), S1 = (id, m, p, x = {}) => ({ id, k: 's', m, p, w: 20, r: 0, o: 1, ...x });
  fl[0].art = [S1('aaaa', 'sofa', [12.34, -7.77], { r: 33, h: 1, w: 12.5 }), S1('bbbb', 'rug', [10, 10]), S1('cccc', 'sofa', [30, 30])]; D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: fl })).doc; const a = D.floors[0].art; assert.deepEqual([a[0].p, a[0].r, a[0].h, a[0].w], [[12.3, -7.8], 33, 1, 12.5]);
  const o = over(a)[0]; assert.ok(o.indexOf('s-rug') < o.indexOf('s-sofa')); assert.equal(o.split('id="s-sofa"').length, 2); assert.equal(o.split('<use href="#s-sofa"').length, 2); assert.match(o, /scale\(-0/);
  assert.ok(hit(S1('x', 'sofa', [0, 0]), 9, 0) && !hit(S1('x', 'sofa', [0, 0]), 0, 9) && hit(S1('x', 'sofa', [0, 0], { r: 90 }), 0, 9)); assert.ok(DECOR.every(d => d[1].split(' ').every(k => ST[k]))); assert.ok(Object.keys(ST).every(k => halfOf({ m: k, w: 10 }).every(v => v > 0)) && Object.keys(ST).length > 120);
  const L4 = await import('../js/layout.js'); for (const [x, y, r] of [[5, 0, 180], [15, 0, 180], [5, 20, 0], [15, 20, 0], [0, 5, 90], [20, 15, 90]]) { const q = bs({ f: 'ffff', cells: ['0,0', '1,0', '0,1', '1,1'] }), d = doc1(9, []); d.basics = [q]; d.floors[0].art = [{ id: 'door1', k: 's', m: 'door', p: [x, y], w: 10, r, o: 1, e: 1 }]; L4.furnish(d, d.floors[0], q); assert.ok(d.floors[0].art.some(z => z.m === 'single'), `เตียง ${x},${y}`); } for (const [key, n] of [...ROOMS.map(r => [r.key, 16]), ['bedroom', 4], ['kitchen', 4], ['parlor', 16], ['dining', 16]]) { const sq = Array.from({ length: n }, (_, i) => `${i % Math.sqrt(n)},${Math.floor(i / Math.sqrt(n))}`), r = ROOM[key] ? sp(key, { f: 'ffff', cells: sq }) : bs({ type: key, f: 'ffff', cells: sq }), d = doc1(17, []); d.floors[0].art = []; if (ROOM[key]) d.specials = [r]; else d.basics = [r]; const c = L4.furnish(d, d.floors[0], r); if (key !== 'liminal-space' && !ROOM[key]?.noplan) assert.ok(c >= (n > 4 ? 2 : 1), key + c); }
});
await t('พื้นกับหลังคา: พื้นนอกบ้านเห็นจากชั้นบน ในบ้านไม่เห็น เทเต็มบริเวณไม่ทะลุผนัง หลังคาเก็บและรวมงานได้', async () => {
  const F = await import('../js/floor.js'), RF = await import('../js/roof.js'); const two = () => { const d = { ...doc1(9, []), log: [], images: [] }; d.floors = [{ id: 'ffff', name: 'ชั้น 1', halls: [], stairs: [], doors: [], art: [] }, { id: 'gggg', name: 'ชั้น 2', halls: [], stairs: [], doors: [], art: [] }]; return d; };
  // บ้าน 4×4 มีผนังล้อม ข้างในปูไม้ ข้างนอกปูหิน
  const d = two(), f = d.floors[0], box4 = (x0, y0, x1, y1) => { const o = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) o.push(`${x},${y}`); return o; }; f.art = [{ id: 'wwww', k: 'l', m: 'wall', p: [0, 0, 40, 0, 40, 40, 0, 40], z: 1 }]; f.halls = [...box4(0, 0, 4, 4), ...box4(4, 0, 6, 4)]; f.ht = [...box4(0, 0, 4, 4).map(c => c + ',wood'), ...box4(4, 0, 6, 4).map(c => c + ',brick')];
  assert.deepEqual([...F.openFloor(d, f)].sort(), box4(4, 0, 6, 4).sort()); let up = planSvg(d, d.floors[1]); assert.ok(up.includes('fill="url(#t-brick)"') && !up.includes('fill="url(#t-wood)"')); f.look = 'all'; assert.ok(planSvg(d, d.floors[1]).includes('fill="url(#t-wood)"')); f.look = 'none'; assert.ok(!planSvg(d, d.floors[1]).includes('fill="url(#t-brick)"')); delete f.look;
  // ไม่มีผนัง: ทางเดินระหว่างห้องอยู่ในบ้าน ลานข้างบ้านอยู่นอกบ้าน
  const h = two(), g = h.floors[0]; h.basics = [bs({ f: 'ffff', cells: box4(0, 0, 4, 2) }), bs({ f: 'ffff', cells: box4(0, 4, 4, 6) })]; g.halls = [...box4(0, 2, 4, 4), ...box4(0, 6, 4, 9)]; assert.deepEqual([...F.openFloor(h, g)].sort(), box4(0, 6, 4, 9).sort());
  // เทถัง
  const e = two(), q = e.floors[0]; q.art = cp(f.art); assert.equal(F.bucket(e, q, '1,1', [-5, -5, 20, 20]).size, 16); assert.equal(F.bucket(e, q, '9,9', [-5, -5, 20, 20]), null); q.art[0].m = 'fence'; assert.equal(F.bucket(e, q, '1,1', [-5, -5, 20, 20]), null);
  // พื้นรูปทรงไม่มีเส้น: ไม่วาดผนัง ประตูไม่ดูด และเห็นจากชั้นบน
  const s = two(); s.floors[0].art = [{ id: 'ssss', k: 'l', m: 'none', f: 'tbrick', z: 1, p: [0, 0, 40, 0, 40, 40, 0, 40] }]; assert.equal(A2.over(s.floors[0].art)[0], ''); assert.ok(planSvg(s, s.floors[1]).includes('fill="url(#t-brick)"')); { const { snapOpen: so } = await import('../js/open.js'); assert.equal(so(s, s.floors[0], [2, 0], 'door', 10), null); }
  // หลังคา
  for (const m of Object.keys(RF.ROOFING)) for (const y of Object.keys(RF.ROOFS)) for (const r of [0, 90, 180, 270]) for (const see of [true, false]) assert.ok(!/NaN|undefined/.test(RF.roofSvg({ m, y, r, p: [0, 0, 50, 30] }, see)), m + y);
  assert.deepEqual(F.slabs(box4(0, 0, 4, 2).concat(box4(0, 2, 2, 5))).reduce((n, b) => n + (b[2] - b[0]) * (b[3] - b[1]), 0), 14); let D = (await api('a', 'POST', '/bastions', mk())).doc; const fl = cp(D.floors), rf = (id, x = {}) => ({ id, k: 'r', m: 'glass', y: 'gable', r: 90, p: [0, 0, 40, 60], ...x });
  fl[0].look = 'all'; fl[0].art = [rf('aaaa', { junk: 1 }), rf('bbbb', { m: 'constructor' }), rf('cccc', { p: [0, 0, 0, 5] }), rf('dddd', { r: 45, y: 'shed' }), rf('eeee', { p: [1, 2] })]; D = (await api('a', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: fl })).doc; assert.deepEqual(D.floors[0].art, [rf('aaaa'), rf('dddd', { r: 0, y: 'shed' })]); assert.equal(D.floors[0].look, 'all');
  const full = planSvg(D, D.floors[0], { roof: 'full' }), off = planSvg(D, D.floors[0], { roof: 'off' }), body = v => v.slice(v.indexOf('</defs>')); assert.ok(body(full).includes('url(#q-glass)') && body(planSvg(D, D.floors[0])).includes('stroke-dasharray="7 4"') && !body(off).includes('-glass)'));
  const m1 = cp(D), m2 = cp(D); m1.floors[0].art[0].m = 'red'; m2.floors[0].art.push(rf('ffff', { m: 'slate' })); assert.deepEqual(merge(D, m1, m2, D.me).doc.floors[0].art.map(a => a.m).sort(), ['glass', 'red', 'slate']);
});
await t('ชั้นลอย: ห้องที่เลือกไว้เห็นจากชั้นบนพร้อมของในห้อง ชั้นที่คั่นอยู่บังได้ เก็บและรวมงานได้', async () => {
  const sq = (x, y, n) => Array.from({ length: n * n }, (_, i) => `${x + (i % n)},${y + Math.floor(i / n)}`), F0 = (id, x = {}) => ({ id, name: id, halls: [], stairs: [], doors: [], art: [], ...x }), d = { ...doc1(9, []), log: [], images: [] }, A = bs({ f: 'ffff', cells: sq(0, 0, 2), tx: 'marble' }), Z = bs({ f: 'ffff', cells: sq(5, 0, 2), tx: 'red' }); d.basics = [A, Z];
  d.floors = [F0('ffff', { art: [{ id: 'sofa1', k: 's', m: 'sofa', p: [10, 10], w: 10, r: 0, o: 1 }] }), F0('gggg'), F0('hhhh')]; const has = (i, k) => planSvg(d, d.floors[i]).includes(k), M = 'fill="url(#t-marble)"'; assert.ok(!has(1, M)); d.floors[0].up = [A.id, 'gone1'];
  assert.ok(has(1, M) && has(1, 'id="s-sofa"') && !has(1, 'fill="url(#t-red)"') && has(2, M)); d.floors[1].halls = sq(0, 0, 2); assert.ok(!has(2, M)); d.floors[1].halls = [];
  const m1 = cp(d), m2 = cp(d); m1.floors[0].up = ['gone1']; m2.floors[0].up.push(Z.id); assert.deepEqual(merge(d, m1, m2, 'mmmm').doc.floors[0].up, ['gone1', Z.id]);
  let D = (await api('b', 'POST', '/bastions', mk())).doc; const fl = cp(D.floors); fl[0].up = ['abcd', 'abcd', '<b>', 5]; D = (await api('b', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: fl })).doc; assert.deepEqual(D.floors[0].up, ['abcd']); const f2 = cp(D.floors); f2[0].up = []; D = (await api('b', 'PATCH', '/bastions/' + D.id, { revs: D.revs, floors: f2 })).doc; assert.ok(!('up' in D.floors[0]));
});
await t('Level ในฐานเพิ่มตามทะเบียนเอง ไม่ลด ไม่ทับด้วย 0 และทะเบียนล่มไม่กระทบ', async () => {
  const W = (await import('../worker/worker.js')).default, mk1 = (id, cid, level) => ({ id, uid: 'u' + id, cid, level }), rows = [{ ver: 1, doc: { id: 'd1', pv: 3, updated: 7, members: [mk1('a', 'A', 5), mk1('b', 'B', 7), mk1('c', 'C', 5), mk1('d', '', 5), mk1('e', 'gone', 5)] } }, { ver: 1, doc: { id: 'd2', pv: 1, updated: 8, members: [mk1('b', 'B', 7)] } }], saved = [];
  const reg = { A: 6, B: 5, C: 0 }, st = { list: async () => cp(rows), chars: async () => Object.entries(reg).map(([id, level]) => ({ id, level })), update: async (d, v) => { saved.push([d, v]); return true; } };
  await W._levels(st); assert.equal(saved.length, 1); assert.deepEqual(saved[0][0].members.map(m => m.level), [6, 7, 5, 5, 5]); assert.equal(saved[0][0].pv, 4); assert.equal(saved[0][0].updated, 7);
  await assert.rejects(W._levels({ ...st, chars: async () => { throw new Error('x'); } })); assert.equal(saved.length, 1);
});
console.log(`ผ่านทั้งหมด ${n} ข้อ`);
