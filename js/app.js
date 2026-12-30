import { ROOMS, ROOM, BASICS } from './rooms.js';
import * as R from './rules.js';
import { upgrade } from './open.js';
import { merge, moved, partsOf, same } from './merge.js';
import { makeLive, COLORS } from './live.js';
import { crewNeed, history, pastRooms, nameOf } from './story.js';
import { makeGrowth } from './growview.js';
import { PLACES, PLACE, travel, miles, full, atlas } from './places.js';
import { planSvg, planPng, floorPngs, drawn, front, KIND, hue } from './plan.js';
import { attention, wallState } from './layout.js';
import { makeViewer } from './viewer.js';
import { groundOf, isShared, baseOf as homeFloor } from './art.js';
import { makeEditor } from './editor.js';
import { call, ApiError, login, logout, takeLogin, DEMO, DEMO_USERS, store } from './api.js';
import { COMPENDIUM } from './config.js';
import { GUIDE } from './guide.js';
import { hauntAt } from './turn.js';
import { makePicker, known, about, parseCart } from './picker.js';

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cp = o => JSON.parse(JSON.stringify(o));
const { fmt, SIZE, nid } = R;
const S = { user: null, list: null, doc: null, d: null, as: '', tab: 'home', floor: '', tool: 'move', sel: '', plan: [], extra: 0, dt: '', gp: '', note: '', q: '', fk: '', fo: '', fl: '', busy: false };

/* ---------- ของใช้ร่วม ---------- */
let tt;
function toast(t, bad) { const e = $('#toast'); e.textContent = t; e.className = 'on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => (e.className = ''), 4200); }
async function copy(t) {
  try { await navigator.clipboard.writeText(t); toast('คัดลอกแล้ว'); } catch {
    const a = document.createElement('textarea'); a.value = t; ($('#dlg').open ? $('#dlg') : document.body).append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้ เลือกข้อความแล้วคัดลอกเอง', !ok);
  }
}
const dlg = html => { const d = $('#dlg'); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; };
const close = () => $('#dlg').close();
const run = async fn => { if (S.busy) return; S.busy = true; const slow = setTimeout(() => document.body.classList.add('wait'), 350); try { await fn(); } catch (e) { if (!e.code) console.error(e); if (e.code === 'login' && S.user) { S.user = null; drawTop(); toast('หมดเวลาเข้าสู่ระบบแล้ว กดเข้าสู่ระบบใหม่ที่มุมขวาบน', true); } else toast(e.message, true); } finally { S.busy = false; clearTimeout(slow); document.body.classList.remove('wait'); } };
const tag = k => (k ? `<span class="k" style="--k:${KIND[k]}">${k}</span>` : '');
const btn = (act, t, cls = '', x = '') => `<button type="button" class="${cls}" data-act="${act}" ${x}>${t}</button>`;
const field = (l, inner, hint = '') => `<label class="f"><span>${l}</span>${inner}${hint ? `<small>${hint}</small>` : ''}</label>`;
const bind = (c, id, k) => `data-b="${c}|${id}|${k}"`;
const opts = (list, v) => list.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('');

/* ---------- สิทธิ์และการบันทึก ---------- */
const me = () => (S.as && S.doc?.members.some(m => m.id === S.as) ? S.as : '') || (S.doc && S.doc.me) || '';
const isFounder = () => !!me() && (S.doc.founder === me() || (S.user && S.user.dm));
const mine = (d, m) => ({
  member: d.members.find(x => x.id === m), basics: d.basics.filter(r => r.o === m), specials: d.specials.filter(r => r.o === m), walls: d.walls.filter(r => r.o === m), log: d.log.filter(r => r.o === m),
});
const baseOf = d => ({ name: d.name, place: d.place || '', kind: d.kind, tagline: d.tagline, story: d.story, images: d.images });
function changed(d = S.d) {
  if (!d || !me()) return [];
  const o = S.doc, c = [];
  if (isFounder() && !same(baseOf(o), baseOf(d))) c.push('base');
  if (!same(o.floors, d.floors)) c.push('floors');
  if (!same(o.defenders, d.defenders)) c.push('defenders');
  if (!same(mine(o, me()), mine(d, me()))) c.push('mine');
  if (moved(o, d, me()).length) c.push('plan');
  return c;
}
/** ส่วนที่ยังไม่ได้อยู่ในร่างร่วมกัน (ข้อมูลฐาน, Level, Defender) ออกจากหน้าแล้วจะหาย */
const unsafe = () => (!S.d ? 0 : tie.on && tie.synced() ? changed({ ...S.d, ...partsOf(S.doc) }).length : changed().length);
/** ฐานจริงเปลี่ยนจาก turn หรือสมาชิก ร่างที่ยังไม่บันทึกอยู่ครบ */
function fresh(doc, sent) {
  if (!tie.on || !S.d) return sent && !same(S.d, sent) ? adopt(doc, sent) : setDoc(doc); upgrade(doc); const p = partsOf(S.d), left = r => doc.members.some(m => m.id === r.o); for (const k of ['basics', 'specials', 'walls']) p[k] = p[k].filter(left);
  S.d = merge({ ...(sent || S.doc), ...p }, S.d, { ...doc, ...p }, me()).doc; S.doc = doc;
}
function setDoc(doc) { ed.reset(); upgrade(doc); S.doc = doc; S.d = cp(doc); if (!doc.floors.some(f => f.id === S.floor)) S.floor = groundOf(doc).id; }
/** รับฐานล่าสุดจากเซิร์ฟเวอร์ โดยสิ่งที่เรายังไม่ได้บันทึกยังอยู่ครบ คืนชื่อห้องที่ชนกับของเพื่อน */
function adopt(doc, base = S.doc) {
  upgrade(doc); const r = merge(base, S.d, doc, me()); ed.rebase(base, doc); S.doc = doc; S.d = r.doc; if (!S.d.floors.some(f => f.id === S.floor)) S.floor = groundOf(S.d).id; return r.hit;
}
const clashText = hit => `${hit.slice(0, 4).join(', ')} ชนกับของที่เพื่อนวางไว้ เว็บย้ายกลับที่เดิมหรือเก็บออกจากผังให้ ตรวจแล้วบันทึกอีกครั้ง`;
/** เราไม่ได้เป็นสมาชิกของฐานนี้แล้ว (DM นำออก หรือแยกตัวจากอีกแท็บ): เปิดดูต่อได้อย่างเดียว */
function outside(doc) {
  if (S.doc?.id !== doc.id || !S.doc.me || doc.me) return; tie.leave(); if ($('#dlg').open) $('#dlg').close(); S.as = ''; S.plan = []; setDoc(doc); if (S.tab === 'set') S.tab = 'home'; re(); toast('คุณไม่ได้เป็นสมาชิกของฐานนี้แล้ว เปิดดูได้อย่างเดียว', true);
}
/** ฐานที่แชร์กัน: ดึงงานของเพื่อนมาใส่ผังที่เปิดอยู่เป็นระยะ ไม่ขัดจังหวะตอนกำลังลากหรือพิมพ์ */
async function live() {
  const d = S.doc, idle = () => S.doc === d && !S.busy && !document.hidden && !$('#dlg').open && !tie.on && !ed.busy() && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if (!d || !me() || d.members.length < 2 || !idle()) return;
  try {
    if ((await call('GET', `/bastions/${d.id}/rev`)).updated === d.updated) return; const { doc } = await call('GET', '/bastions/' + d.id); if (d.me && !doc.me) return outside(doc); if (!idle()) return; // กำลังทำอะไรอยู่ รอรอบหน้า
    const hit = adopt(doc); re(); toast(hit.length ? clashText(hit) : 'เพื่อนเพิ่งแก้ฐาน เว็บอัปเดตให้แล้ว', !!hit.length);
  } catch { /* รอบหน้าลองใหม่ */ }
}
setInterval(live, 8000);
async function push(extra = {}, tries = 0) {
  const ch = changed(), m = me(), d = S.d, p = { revs: S.doc.revs, ...extra };
  if (S.as && S.as !== S.doc.me) p.as = S.as;
  if (ch.includes('base')) p.base = baseOf(d);
  if (ch.includes('floors')) p.floors = d.floors;
  if (ch.includes('defenders')) p.defenders = d.defenders;
  if (ch.includes('plan')) p.plan = moved(S.doc, d, m);
  if (ch.includes('mine')) Object.assign(p, { mine: { ...mine(d, m), log: d.log.filter(l => l.o === m).map(l => ({ id: l.id })) }, mason: !!S.mason, dt: S.dt, gp: S.gp });
  const sent = cp(d);
  try { const { doc } = await call('PATCH', '/bastions/' + d.id, p); fresh(doc, sent); } catch (e) {
    if (!['conflict', 'overlap', 'floor_in_use'].includes(e.code) || tries > 3) throw e;
    // มีคนบันทึกก่อน: รวมกับของล่าสุดแล้วบันทึกต่อให้เลย หยุดถามเฉพาะตอนห้องชนกัน
    const { doc } = await call('GET', '/bastions/' + d.id); if (doc.updated === S.doc.updated) throw e;
    const hit = adopt(doc); if (hit.length) { draw(); throw Object.assign(new Error(clashText(hit)), { code: 'conflict' }); }
    return push(extra, tries + 1);
  }
}
/** ลิงก์ภาพที่เซิร์ฟเวอร์รับ (ตรงกับ url() ใน worker.js) */
const okImg = v => { try { return /^https:\/\/[^\s"'<>\\]+$/.test(String(v).trim()) && new URL(String(v).trim()).hostname.includes('.'); } catch { return false; } };
function askSave() {
  const wrong = isFounder() ? S.d.images.findIndex(i => i.url.trim() && !okImg(i.url)) : -1;
  if (wrong >= 0) { S.tab = 'set'; re(); document.querySelector(`[data-img="${wrong}|url"]`)?.focus(); return toast(`ลิงก์ภาพที่ ${wrong + 1} ใช้ไม่ได้ ต้องเป็นลิงก์ที่ขึ้นต้นด้วย https:// แก้หรือลบก่อนบันทึก`, true); }
  const c = cost();
  const badOnes = R.problems(S.d, me()).filter(p => p.bad);
  if (!c.items.length && !badOnes.length) return save();
  const hasMason = c.items.some(i => i.wall || i.guild) && S.d.specials.some(s => s.o === me() && s.key === 'guildhall' && s.opt[0] === 'กิลด์ช่างหิน');
  dlg(`<h2>สรุปก่อนบันทึก</h2>
    ${badOnes.length ? `<div class="warn bad"><b>ยังไม่ตรงกฎ</b><ul>${badOnes.map(p => `<li>${esc(p.t)}</li>`).join('')}</ul></div>` : ''}
    ${c.items.length ? `<table class="sum">${c.items.map(i => `<tr><td>${esc(i.t)}</td><td>${fmt(i.gp)} GP</td><td>${i.days ? i.days + ' วัน' : ''}</td></tr>`).join('')}
      <tr class="tot"><td>รวม</td><td>${fmt(c.gp)} GP</td><td>${c.dt} DT</td></tr></table>
      ${c.together ? `<p class="mut">Basic Facility สร้างพร้อมกันได้ เวลานับตามห้องที่นานที่สุด รวมทั้งงานนี้ ${c.days} วัน</p>` : ''}${c.free ? `<p class="mut">ใช้เวลาก่อสร้างฟรี ${c.free} วัน จากที่เหลือ ${c.left} วัน</p>` : ''}
      ${hasMason ? `<label class="chk"><input type="checkbox" data-act="mason" ${S.mason ? 'checked' : ''}> กิลด์ช่างหินสร้างให้ (ฟรี ช่องละ 1 วัน สั่งผ่าน Guildhall)</label>` : ''}
      ${purse()}
      <p class="mut">เว็บจดรายการนี้ไว้และให้ Tally โพสต์ลง thread ให้ แต่ไม่แตะ Sheet ของตัวละคร อย่าลืมไปหัก DT กับ GP เอง</p>` : ''}
    <div class="row end">${btn('close', 'กลับไปแก้', 'ghost')}${btn('save-go', badOnes.length ? 'บันทึกทั้งที่ยังไม่ตรงกฎ' : 'บันทึก', 'main')}</div>`);
}
const purse = () => `<div class="two">${field('DT ที่มีตอนนี้', `<input type="number" min="0" inputmode="numeric" data-s="dt" value="${esc(S.dt)}">`)}${field('GP ที่มีตอนนี้', `<input type="number" min="0" inputmode="decimal" data-s="gp" value="${esc(S.gp)}">`)}</div><p class="mut">ใส่แล้วเว็บคิดยอดคงเหลือในโพสต์ให้ (R06 ให้บอก DT คงเหลือทุกครั้ง)</p>`;
const cost = () => R.buildCost(S.doc, { ...S.d, members: S.doc.members }, me(), { mason: S.mason });
/** เซิร์ฟเวอร์คิดค่าก่อสร้างและจดบันทึกให้เอง */
function save() {
  run(async () => {
    const had = new Set(S.doc.log.map(l => l.id)); await push(); S.mason = false; S.dt = S.gp = ''; $('#dlg').open && close(); draw();
    const ghost = S.doc.log.filter(l => l.kind === 'haunt' && !had.has(l.id)); toast('บันทึกแล้ว'); publish();
    if (ghost.length) dlg(`<h2>👻 ผลทอยห้องผีสิง</h2><div class="md">${md(ghost.map(l => l.text).join('\n'))}</div><div class="row end">${btn('close', 'รับทราบ', 'main')}</div>`);
  });
}

/* ---------- Discord ---------- */
/** แสดงตัวหนา รายการ และตัวเล็กของข้อความที่ Tally โพสต์ */
const md = t => esc(t).split('\n').map(l => l.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^-#\s?(.*)/, '<small>$1</small>').replace(/^- (.*)/, '<span class="li">$1</span>').replace(/^&#62; (.*)/, '<em>$1</em>')).map(l => `<div>${l || '&nbsp;'}</div>`).join('');
/** ส่งภาพผังให้ Tally อัปเดตหัวโพสต์ ทำเบื้องหลัง ไม่ขวางการใช้งาน */
let sending = false;
async function publish(loud) {
  if (DEMO || sending || !S.doc) return; sending = true; const id = S.doc.id;
  try {
    const f = new FormData(); (await floorPngs(S.doc)).forEach(([n, b], i) => { f.set('p' + i, b, `p${i}.png`); f.set('n' + i, n); });
    const { doc } = await call('POST', `/bastions/${id}/post`, f);
    if (S.doc?.id === id) { for (const d of [S.doc, S.d]) { d.posted = doc.posted; d.thread = doc.thread; } if (['home', 'log', 'crew'].includes(S.tab) && !changed().length) drawBase(); }
    if (loud) toast('อัปเดตใน Discord แล้ว');
  } catch (e) { if (e.code !== 'no_webhook' || loud) toast(e.code === 'no_webhook' ? 'ยังไม่ได้ตั้งค่า webhook ของ Tally ดูวิธีใน README' : e.message, true); } finally { sending = false; }
}
/** ตัวอย่าง thread ที่ Tally จะโพสต์ */
function dlgThread() {
  const d = S.doc, top = front(d), rest = d.floors.filter(f => f !== top && drawn(d, f)), at = m => d.members.find(x => x.id === m)?.char || '';
  const fig = f => `<div class="pv">${planSvg(d, f, { attrs: 'aria-hidden="true"' })}</div>`;
  dlg(`<h2>Thread ใน forum Bastion</h2><p class="mut">Tally สร้าง thread ชื่อ "${esc(d.name)}" แล้วโพสต์แบบนี้ หัวโพสต์แก้ตัวเองทุกครั้งที่บันทึกฐาน</p>
    <div class="em"><b>${esc(d.name)}</b><div class="md">${md(R.postText(d))}</div>${top ? fig(top) : ''}</div>${rest.map(f => `<div class="em"><b>ผัง: ${esc(f.name)}</b>${fig(f)}</div>`).join('')}
    ${[...d.log].sort((a, b) => a.ts - b.ts).map(l => `<div class="em ${l.kind}"><small>${esc(at(l.o))}</small><b>${LOGS[l.kind]}</b><div class="md">${md(l.text)}</div></div>`).join('')}
    <div class="row end">${btn('close', 'ปิด', 'main')}</div>`);
}
const LOGS = { build: '🔨 ก่อสร้าง', turn: '🏡 Bastion turn', haunt: '👻 เหตุการณ์ผีสิง' };

/* ---------- ที่ตั้ง ---------- */
const placeHtml = (d, link) => { const p = PLACE[d.place]; return p ? `<p>${d.kind === 'mobile' ? 'ท่าประจำ: ' : ''}${link ? `<a class="loc" href="${atlas(p)}" title="เปิดที่ตั้งใน Halcyon Atlas">${esc(full(p))}</a>` : esc(full(p))}</p><p class="far">${esc(miles(p))}${p.mi ? travel(p).map(t => ` <span>${esc(t)}</span>`).join('') : ''}</p>` : `<p>${esc(d.location || 'ยังไม่ได้เลือกที่ตั้ง')}</p>`; };
const placeList = (kind, v) => `<fieldset class="places"><legend>${kind === 'mobile' ? 'ท่าประจำของเรือ' : 'ที่ตั้ง'}</legend><p class="mut">ที่ดินที่ The Halcyon Society จัดหาให้ได้ ระยะทางวัดจาก Automarath เมืองหลวงที่สมาคมตั้งอยู่</p><div class="pl">${PLACES.map(([g, L]) => [g, L.filter(p => kind !== 'mobile' || p.port)]).filter(x => x[1].length).map(([g, L]) => `<h4>${g}</h4>${L.map(p => `<label class="place"><input type="radio" name="place" required value="${p.id}"${p.id === v ? ' checked' : ''}><span><b>${esc(p.name)}</b> ${esc(p.th)}<small>${esc(p.d)}</small></span><span class="mi"><b>${p.mi ? `${fmt(p.mi)} ไมล์` : 'ในเมือง'}</b>${p.mi ? `<small>${travel(p).map(esc).join('<br>')}</small>` : ''}${p.ghost ? '<small>👻 เข้ากับฐานผีสิง</small>' : ''}</span></label>`).join('')}`).join('')}</div></fieldset>`;

/* ---------- แถบบน ---------- */
function drawTop() {
  const u = S.user;
  $('#top').innerHTML = `<a class="hub" href="https://paxbuked.github.io/halcyon/">← เว็บทั้งหมด</a><a class="mark" href="#/">Halcyon <b>Bastion</b></a>
    <nav><a href="#/"${/^#\/(b|$)/.test(location.hash || '#/') ? ' class="on"' : ''}>ฐานทั้งหมด</a><a href="#/rooms"${location.hash.startsWith('#/rooms') ? ' class="on"' : ''}>ห้องพิเศษ</a><a href="#/help"${location.hash.startsWith('#/help') ? ' class="on"' : ''}>วิธีใช้</a><a href="${COMPENDIUM}" target="_blank" rel="noopener">กฎ R06</a></nav>
    <div class="who">${DEMO ? `<select data-act="demo-user" aria-label="ผู้ใช้ทดลอง"><option value="">ยังไม่เข้าสู่ระบบ</option>${opts(DEMO_USERS.map(x => [x.uid, x.name]), DEMO_USERS.find(x => u && x.name === u.name)?.uid)}</select>`
    : u ? `${u.avatar ? `<img src="${esc(u.avatar)}" alt="">` : ''}<span>${esc(u.name)}${u.dm ? ' <em>DM</em>' : ''}</span>${btn('logout', 'ออก', 'ghost sm')}` : btn('login', 'เข้าสู่ระบบด้วย Discord', 'main sm')}</div>
    ${DEMO ? '<p class="demo">โหมดทดลอง: ข้อมูลอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น เลือกผู้ใช้ทดลองที่มุมขวาบนได้</p>' : ''}`;
}

/* ---------- วิธีใช้ ---------- */
const gmd = t => md(t).replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/&#60;#(\d+)&#62;/g, '<a href="https://discord.com/channels/1544425759861375116/$1" target="_blank" rel="noopener">ห้องถามตอบใน Discord</a>');
function drawHelp() {
  $('#app').innerHTML = `<section class="head"><div><h1>วิธีใช้</h1><p>สร้างฐาน วางผัง และทำ Bastion turn ทีละขั้น</p></div>${S.user?.dm ? btn('guide', 'โพสต์วิธีใช้ใน Discord', 'main') : btn('new', 'สร้าง Bastion', 'main')}</section>
    <div class="help">${GUIDE.map(g => `<section class="box"><h2>${esc(g.t)}</h2><div class="md">${gmd(g.b)}</div>${g.img ? `<img src="${g.img}" alt="ตัวอย่างผังแบบบ้าน คฤหาสน์ ปราสาท และค่าย" loading="lazy">` : ''}</section>`).join('')}</div>`;
}
/** DM: ให้ Tally เปิดโพสต์วิธีใช้พร้อมฐานตัวอย่าง หรือแก้โพสต์เดิม */
function dlgGuide() {
  dlg(`<h2>โพสต์วิธีใช้ใน Discord</h2><p>Tally จะเปิดโพสต์ใหม่ใน forum Bastion ใส่วิธีใช้ทั้ง ${GUIDE.length} หัวข้อของหน้านี้ แล้วตามด้วยฐานตัวอย่าง "Holloway House" พร้อมผัง การก่อสร้าง และ Bastion turn ฐานนี้จะขึ้นในหน้ารวมของเว็บด้วย</p><p>โพสต์แล้วให้กดปักหมุดใน Discord เอง ถ้าเคยโพสต์ไว้ กดอีกครั้งจะแก้ข้อความเดิม ไม่เปิดโพสต์ซ้ำ</p>
    ${DEMO ? '<p class="warn">โหมดทดลองโพสต์จริงไม่ได้ ต้องกดจากเว็บจริง</p>' : ''}<div class="row end">${btn('close', 'ยกเลิก', 'ghost')}${btn('guide-go', 'โพสต์', 'main', DEMO ? 'disabled' : '')}</div>`);
}

/* ---------- หน้ารวม ---------- */
const picture = d => {
  if (d.images[0]) return `<img src="${esc(d.images[0].url)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
  const f = front(d) || groundOf(d);
  return planSvg(d, f, { labels: false, ...(d.id === SAMPLE ? { roof: 'off' } : {}), attrs: 'aria-hidden="true" preserveAspectRatio="xMidYMid slice"' });
};
/** ฐานตัวอย่าง: แถบแยกต่างหาก ไม่ปนกับฐานของผู้เล่น */
const SAMPLE = 'sampleelm', bare = d => d.name.replace(/ \(ตัวอย่าง\)$/, '');
const sampleCard = d => `<a class="eg" href="#/b/${d.id}"><div class="pic">${picture(d)}</div><div><b class="mk">ตัวอย่าง</b><h2>${esc(bare(d))}</h2><p>ฐานนี้ทำไว้ให้ดูเป็นตัวอย่าง ไม่ใช่ของผู้เล่น กดเข้าไปดูผัง ห้อง Hireling และบันทึก Bastion turn ได้ก่อนเริ่มสร้างของตัวเอง</p><span class="go">เปิดดูตัวอย่าง</span></div></a>`;
function drawList() {
  const every = S.list || [], eg = every.find(d => d.id === SAMPLE), L = every.filter(d => d !== eg), q = S.q.toLowerCase();
  const show = L.filter(d => (!q || [d.name, PLACE[d.place] ? full(PLACE[d.place]) : d.location, ...d.members.map(m => m.char + ' ' + m.dname)].join(' ').toLowerCase().includes(q)) && (!S.fk || d.specials.some(s => s.key === S.fk)));
  const used = [...new Set(L.flatMap(d => d.specials.map(s => s.key)))].map(k => [k, ROOM[k]?.name || k]).sort((a, b) => a[1].localeCompare(b[1]));
  $('#app').innerHTML = `<section class="head"><div><h1>แบบแปลนของสมาคม</h1><p>Bastion ทุกแห่งของสมาชิก The Halcyon Society เปิดดูผัง ห้อง และเรื่องราวของฐานเพื่อนได้ทุกแห่ง</p></div>${btn('new', 'สร้าง Bastion', 'main')}</section>
    ${eg ? sampleCard(eg) + `<h2 class="sec">ฐานของผู้เล่น</h2>` : ''}
    ${L.length ? `<div class="filter"><input type="search" placeholder="ค้นชื่อฐาน Character หรือที่ตั้ง" aria-label="ค้นหา" data-s="q" data-live value="${esc(S.q)}"><select data-s="fk" data-live aria-label="กรองตามห้อง"><option value="">มีห้องอะไรก็ได้</option>${opts(used, S.fk)}</select></div>` : ''}
    <div class="cards">${show.map(d => `<a class="card" href="#/b/${d.id}"><div class="pic">${picture(d)}</div>
      <div class="tb"><h2>${esc(d.name)}</h2>${placeHtml(d)}
      <dl><div><dt>เจ้าของ</dt><dd>${d.members.map(m => esc(m.char)).join(', ')}</dd></div><div><dt>Level</dt><dd>${d.members.map(m => m.level).join(', ')}</dd></div><div><dt>ห้องพิเศษ</dt><dd>${d.specials.length}</dd></div></dl>
      <div class="dots">${d.specials.map(s => `<i style="background:${hue(s)}" title="${esc(R.roomName(s))}"></i>`).join('')}${d.kind === 'mobile' ? '<span>⚓ เคลื่อนที่</span>' : ''}${d.specials.some(R.isHaunted) ? '<span>👻 ผีสิง</span>' : ''}${d.me ? '<span class="my">ฐานของฉัน</span>' : ''}</div></div></a>`).join('')}</div>
    ${!L.length ? '<div class="empty"><h2>ยังไม่มี Bastion สักแห่ง</h2><p>Character Level 5 ขึ้นไปสร้างได้ เริ่มจากตั้งชื่อฐานและเลือกที่ตั้ง</p></div>' : !show.length ? '<p class="empty">ไม่มีฐานที่ตรงกับที่ค้น</p>' : ''}`;
}
const FORUM = 'https://discord.com/channels/1544425759861375116/1571777814469017600';
const noChars = () => `<p>ไม่พบ Character ของบัญชี Discord นี้ในทะเบียน</p><p class="mut">โพสต์ Character ใน<a href="${FORUM}" target="_blank" rel="noopener">ห้องตัวละคร</a>ก่อน ถ้าโพสต์แล้วแต่ยังไม่ขึ้น บอก DM ให้เพิ่มในทะเบียน</p>`;
const charOpts = L => L.map(c => [c.id, c.name + (c.cls ? ` · ${c.cls}` : '')]);
/** ช่องเลือก Character + Level (Level เติมจากทะเบียน แก้ได้เพราะทะเบียนอาจตามไม่ทัน) */
const charPick = L => `<div class="two">${field('Character', `<select name="cid" data-act="cid" required>${L.length > 1 ? '<option value="">เลือก Character</option>' : ''}${opts(charOpts(L), '')}</select>`)}${field('Level', `<input name="level" type="number" min="5" max="20" value="${(L.length === 1 && L[0].level) || ''}" required>`, 'ต้อง Level 5 ขึ้นไป')}</div>`;
async function dlgNew() {
  if (!S.user) return needLogin();
  const L = S.mine = (await call('GET', '/chars')).list;
  if (!L.length) return dlg(`<h2>สร้าง Bastion</h2>${noChars()}<div class="row end">${btn('close', 'ปิด', 'ghost')}</div>`);
  dlg(`<form data-act="create"><h2>สร้าง Bastion</h2>
    ${field('ชื่อ Bastion', '<input name="name" required maxlength="80">')}
    ${charPick(L)}
    ${field('แบบของฐาน', '<select name="kind" data-act="new-kind"><option value="land">อยู่กับที่</option><option value="mobile">เคลื่อนที่ (เรือกลไฟหรือเรือใบ)</option></select>', 'ฐานเคลื่อนที่ต้องมี Navigator\'s Helm (Level 9) 1 ห้อง และสร้างกำแพงป้องกันไม่ได้')}
    <div id="places">${placeList('land', '')}</div>
    <label class="chk"><input type="checkbox" name="haunted"> เปิดใช้กติกา Bastion ผีสิง <small>Special Facility ห้องแรกจะเป็นห้องผีสิง เว็บทอยเช็คและคิดผลเหตุการณ์ผีสิงให้เองทั้งหมด</small></label>
    <div class="row end">${btn('close', 'ยกเลิก', 'ghost')}<button class="main">สร้าง</button></div></form>`);
}
const needLogin = () => dlg(`<h2>เข้าสู่ระบบก่อน</h2><p>การดูฐานไม่ต้องล็อกอิน แต่การสร้างหรือแก้ต้องใช้บัญชี Discord ที่อยู่ในเซิร์ฟเวอร์ Halcyon</p><div class="row end">${btn('close', 'ปิด', 'ghost')}${btn('login', DEMO ? 'ใช้ผู้เล่น A (ทดลอง)' : 'เข้าสู่ระบบด้วย Discord', 'main')}</div>`);

/* ---------- รายละเอียดห้อง ---------- */
const roomBody = (r, opt = []) => `<p>${esc(r.d)}</p>${r.req ? `<p class="req">เงื่อนไข: ${esc(r.req)}</p>` : ''}
  <ul class="fx">${r.auto.map(a => `<li><b class="auto">ได้เอง: ${esc(a[0])}</b> ${esc(a[1])}</li>`).join('')}${r.orders.map(o => `<li><b class="ord">${o.o ? `สั่ง ${o.o}: ` : ''}${esc(o.n)}</b> ${o.min ? `(Level ${o.min} ขึ้นไป) ` : ''}${esc(o.d)}</li>`).join('')}${r.info.map(a => `<li><b>${esc(a[0])}</b> ${esc(a[1])}</li>`).join('')}</ul>
  ${r.opt && r.opt.c.some(c => c[1]) ? `<table class="opt"><tr><th>${esc(r.opt.l)}</th><th>ผล</th></tr>${r.opt.c.map(c => `<tr${opt.includes(c[0]) ? ' class="on"' : ''}><td>${esc(c[0])}</td><td>${esc(c[1])}</td></tr>`).join('')}</table>` : ''}
  <p class="mut">Hireling ${esc(r.hire)} · ${esc(r.book)} · <a href="${r.url}" target="_blank" rel="noopener">อ่านเต็มใน Compendium</a></p>`;
const sizes = r => (r.vast ? `${SIZE[r.size].l}/Vast` : SIZE[r.size].l);
function drawRooms() {
  const L = ROOMS.filter(r => (!S.fo || r.kinds.includes(S.fo)) && (!S.fl || r.level === +S.fl));
  $('#app').innerHTML = `<section class="head"><div><h1>ห้องพิเศษทั้งหมด</h1><p>Special Facility ที่เปิดให้ใช้ในแคมเปญ สีของแต่ละห้องคือชนิด Order และใช้สีเดียวกันในผังทุกแห่ง</p></div></section>${roomFilter()}
    ${[5, 9, 13, 17].map(l => { const g = L.filter(r => r.level === l); return g.length ? `<h2 class="lv">Level ${l}</h2><div class="cat">${g.map(r => `<details class="room" style="--k:${hue(r)}"><summary><b>${esc(r.name)}</b><span>${esc(r.th)}</span><em>${r.kinds.map(tag).join('')} ${sizes(r)}${r.multi ? ' · มีได้หลายห้อง' : ''}</em></summary>${roomBody(r)}</details>`).join('')}</div>` : ''; }).join('') || '<p class="empty">ไม่มีห้องที่ตรงกับตัวกรอง</p>'}`;
}
const roomFilter = () => `<div class="filter"><select data-s="fo" data-live aria-label="Order"><option value="">ทุก Order</option>${opts(Object.keys(KIND).map(k => [k, k]), S.fo)}</select><select data-s="fl" data-live aria-label="Level"><option value="">ทุก Level</option>${opts([5, 9, 13, 17].map(l => [l, 'Level ' + l]), S.fl)}</select></div>`;

/* ---------- หน้าฐาน ---------- */
const TABS = [['home', 'ภาพรวม'], ['plan', 'ผัง'], ['rooms', 'ห้อง'], ['crew', 'Hireling'], ['turn', 'Bastion turn'], ['log', 'บันทึก']], SET = ['set', 'ตั้งค่า'];
const own = r => !!me() && r.o === me();
/** ห้องที่สั่ง Order ได้: ห้องของตัวเอง และห้องของเพื่อนที่บันทึกจริงแล้ว (ร่างของเพื่อนยังไม่นับ) */
const usable = s => own(s) || (!!me() && S.doc.specials.some(x => x.id === s.id && x.key === s.key));
const who = id => S.d.members.find(m => m.id === id);
function drawBase() {
  const d = S.d, many = d.members.length > 1, dmPick = S.user?.dm; if (S.tab === 'set' && !me()) S.tab = 'home';
  $('#app').innerHTML = `${d.id === SAMPLE ? '<p class="egbar"><b class="mk">ตัวอย่าง</b> ฐานนี้ทำไว้ให้ดูเป็นตัวอย่าง ไม่ใช่ของผู้เล่น</p>' : ''}<section class="title"><div><h1>${esc(d.id === SAMPLE ? bare(d) : d.name)}</h1>${placeHtml(d, true)}${d.tagline ? `<p class="tag">${esc(d.tagline)}</p>` : ''}</div>
      <dl>${d.members.map(m => `<div><dt>${many ? (m.id === d.founder ? 'ผู้ก่อตั้ง' : 'ร่วมฐาน') : 'เจ้าของ'}</dt><dd>${esc(m.char)} <small>Level ${m.level}</small></dd></div>`).join('')}<div><dt>Defender</dt><dd>${R.defCount(d)}</dd></div></dl></section>
    ${dmPick ? `<div class="dm"><label>DM แก้ในฐานะ <select data-act="as"><option value="">${d.me ? 'ตัวเอง' : 'ไม่แก้ (ดูอย่างเดียว)'}</option>${opts(d.members.filter(m => m.id !== d.me).map(m => [m.id, m.char]), S.as)}</select></label></div>` : ''}
    <nav class="tabs" role="tablist">${(me() ? [...TABS, SET] : TABS).map(([k, t]) => `<button role="tab" aria-selected="${S.tab === k}" data-act="tab" data-v="${k}">${t}</button>`).join('')}</nav>
    <div id="team" aria-live="off"></div>
    <div id="tab">${{ home: tabHome, plan: tabPlan, rooms: tabRooms, crew: tabCrew, turn: tabTurn, log: tabLog, set: tabSet }[S.tab]()}</div>`;
  { const n = $('.tabs'), t = n.querySelector('[aria-selected=true]'); if (t && t.offsetLeft + t.offsetWidth > n.offsetLeft + n.clientWidth) n.scrollLeft = t.offsetLeft - n.offsetLeft - 40; } // จอแคบ: แท็บที่เปิดอยู่ต้องมองเห็น
  drawTeam(); tie.here({ tab: S.tab, f: S.floor, tool: S.tool, sel: S.tab === 'plan' ? S.sel : '' });
  if (S.tab === 'plan') ed.wire(); else ed.leave();
  if (S.tab === 'home') view.wire(); else view.leave();
  if (S.tab === 'log') grow.wire(); else grow.leave();
}
/** กล่อง "ต้องแก้": รวมทุกอย่างที่ยังไม่ตรงกฎหรือยังทำไม่เสร็จ */
function todo() {
  const L = attention(S.d, me()), w = wallState(S.d), n = L.filter(x => x.bad).length;
  return `<section class="box todo"><h2>${n ? 'ต้องแก้' : L.length ? 'ยังทำไม่เสร็จ' : 'พร้อมใช้'} ${L.length ? `<small>${L.length}</small>` : ''}</h2>${L.map(x => `<button type="button" class="td${x.bad ? ' bad' : ''}" data-act="goto" data-v="${x.tab}|${x.id}">${esc(x.t)}</button>`).join('') || '<p class="mut">ฐานตรงกฎทุกข้อ</p>'}${w ? `<p class="mut">${w}</p>` : ''}</section>`;
}
function tabHome() {
  const d = S.d, url = /^https:/.test(d.thread) ? d.thread : '';
  return `<div class="cols"><div>
    ${d.images.some(i => okImg(i.url)) ? `<div class="gal">${d.images.filter(i => okImg(i.url)).map(i => `<figure><img src="${esc(i.url)}" alt="${esc(i.cap)}" loading="lazy" referrerpolicy="no-referrer">${i.cap ? `<figcaption>${esc(i.cap)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
    ${front(d) ? `${view.html()}<p class="foot"><span class="mouse">ลากหรือกด Space ค้างแล้วขยับเมาส์เพื่อเลื่อน · ล้อเมาส์เพื่อซูม</span><span class="finger">ใช้สองนิ้วเลื่อนและซูมผัง หรือกดเต็มจอเพื่อลากด้วยนิ้วเดียว</span> · หน้านี้ดูอย่างเดียว ไม่แก้ผัง ${btn('tab', 'ดูการเติบโตของฐาน', 'ghost sm', 'data-v="log"')}</p>` : `<p class="empty">ยังไม่ได้วาดผัง ${me() ? btn('tab', 'ไปวาดผัง', 'sm', 'data-v="plan"') : ''}</p>`}
    ${d.story ? `<div class="story">${esc(d.story)}</div>` : ''}
    </div><aside>${me() ? todo() : ''}
    <section class="box"><h2>ห้องพิเศษ <small>${d.specials.length}</small></h2>${d.specials.map(x => `<p class="lg" style="--k:${hue(x)}">${esc(R.roomName(x))}${R.isHaunted(x) ? ' 👻' : ''}</p>`).join('') || `<p class="mut">ยังไม่มี ${me() ? btn('tab', 'ไปเลือกห้อง', 'sm', 'data-v="rooms"') : ''}</p>`}</section>
    <section class="box"><h2>Bastion Defender <small>${R.defCount(d)}</small></h2>
      ${d.defenders.map(x => (me() ? `<div class="def"><input aria-label="ชื่อ" ${bind('defenders', x.id, 'name')} value="${esc(x.name)}"><input aria-label="จำนวน" type="number" min="0" max="999" data-n ${bind('defenders', x.id, 'n')} value="${x.n}">${btn('def-del', '×', 'ghost sm', `data-v="${x.id}" aria-label="ลบ"`)}<input class="w" aria-label="หมายเหตุ" placeholder="หมายเหตุ" ${bind('defenders', x.id, 'note')} value="${esc(x.note)}"></div>` : `<p>${esc(x.name)} × ${x.n}${x.note ? ` <small>${esc(x.note)}</small>` : ''}</p>`)).join('') || '<p class="mut">ยังไม่มี ได้จาก Order Recruit ของ Barrack, Menagerie และ Construct Forge</p>'}
      ${me() ? btn('def-add', 'เพิ่ม Defender', 'sm') : ''}</section>
    <section class="box"><h2>Thread ใน Discord</h2>${url ? `<p><a href="${esc(url)}" target="_blank" rel="noopener">เปิด thread ของฐานนี้</a></p>` : ''}
      ${DEMO ? '<p class="mut">โหมดทดลองไม่โพสต์จริง กดดูตัวอย่างได้ว่า Tally จะโพสต์อะไร</p>' : me() && !d.posted ? `<p class="mut">${url ? 'มีการแก้ที่ยังไม่ได้ส่งไป Discord' : 'ยังไม่มี thread'}</p>` : url ? '<p class="mut">Tally อัปเดตให้เองทุกครั้งที่บันทึกฐานหรือทำ turn</p>' : ''}
      <div class="stack">${DEMO ? btn('thread', 'ดูตัวอย่าง thread', 'sm') : me() && !d.posted ? btn('publish', url ? 'ส่งอัปเดตไป Discord' : 'ให้ Tally สร้าง thread', 'main sm') : ''}${btn('png', 'บันทึกภาพผังเป็นไฟล์', 'sm')}</div></section>
    </aside></div>`;
}

/* ---------- แท็บตั้งค่า ---------- */
/** ตัวละครของสมาชิก m โหลดครั้งแรกที่เปิดแท็บ */
function charsOf(m) {
  const k = S.d.id + m.id; S.chars = S.chars || {};
  if (!S.chars[k]) { S.chars[k] = { wait: true }; call('GET', `/bastions/${S.d.id}/chars/${m.id}`).then(r => { S.chars[k] = r; }, e => { S.chars[k] = { err: e.message }; }).then(() => { if (S.d && S.tab === 'set') re(); }); }
  return S.chars[k];
}
function myChar(m) {
  const c = charsOf(m), L = c.list || [], at = L.some(x => x.id === m.cid);
  return field('Character', `<select data-act="my-cid" data-v="${m.id}" ${L.length ? '' : 'disabled'}>${at ? '' : `<option value="">${esc(m.char)}${c.list && !m.cid ? ' (ชื่อเดิม)' : ''}</option>`}${opts(charOpts(L), m.cid || '')}</select>`, c.wait ? 'กำลังโหลดรายชื่อ' : esc(c.err || '') || (L.length ? 'รายชื่อมาจากตัวละครของบัญชี Discord นี้' : 'ไม่พบตัวละครของบัญชี Discord นี้ในทะเบียน'));
}
function tabSet() {
  const d = S.d, f = isFounder(), m = who(me());
  return `<div class="sets"><section class="box"><h2>Character ของฉัน</h2>${myChar(m)}${field('Level', `<input type="number" min="1" max="20" ${bind('members', m.id, 'level')} data-n value="${m.level}">`, `ได้ Special Facility ${R.slots(m.level)} ห้อง${m.cid ? ' / Level เพิ่มตามทะเบียนตัวละครให้เอง' : ''}`)}
      ${m.freeDone ? '<p class="mut">ปิดช่วงสร้างครั้งแรกแล้ว การก่อสร้างใช้ DT ตามปกติ</p>' : `<p>เวลาก่อสร้างฟรีเหลือ <b>${Math.max(0, 20 * m.freeLevel - m.freeUsed)}</b> จาก ${20 * m.freeLevel} วัน</p>${btn('free-done', 'สร้างครั้งแรกเสร็จแล้ว', 'sm')}<p class="mut">ได้ครั้งเดียวตอนสร้างฐาน (20 × Level) กดปุ่มนี้เมื่อจัดฐานครั้งแรกเสร็จ</p>`}</section>
    ${f ? `<section class="box"><h2>ข้อมูลฐาน</h2>
      ${field('ชื่อ Bastion', `<input maxlength="80" ${bind('', '', 'name')} value="${esc(d.name)}">`)}<div class="f"><span>${d.kind === 'mobile' ? 'ท่าประจำ' : 'ที่ตั้ง'}</span>${placeHtml(d)}${PLACE[d.place] && !(d.kind === 'mobile' && !PLACE[d.place].port) ? '' : '<p class="warn">เลือกที่ตั้งก่อนบันทึก</p>'}${btn('place', 'เลือกที่ตั้ง', 'sm')}</div>
      ${field('คำโปรย', `<input maxlength="160" ${bind('', '', 'tagline')} value="${esc(d.tagline)}">`)}
      ${field('แบบของฐาน', `<select ${bind('', '', 'kind')}>${opts([['land', 'อยู่กับที่'], ['mobile', 'เคลื่อนที่ (เรือกลไฟหรือเรือใบ)']], d.kind)}</select>`)}
      ${field('เรื่องราวของฐาน', `<textarea rows="8" maxlength="6000" ${bind('', '', 'story')}>${esc(d.story)}</textarea>`)}
</section><section class="box"><h2>ภาพของฐาน</h2>
      ${d.images.map((i, n) => `<div class="imgrow"><input type="url" aria-label="ลิงก์ภาพ" data-img="${n}|url" value="${esc(i.url)}" placeholder="https://…"><input aria-label="คำบรรยายภาพ" data-img="${n}|cap" value="${esc(i.cap)}" placeholder="คำบรรยาย">${btn('img-del', 'ลบ', 'ghost sm', `data-v="${n}"`)}</div>`).join('')}
      ${d.images.length < 8 ? btn('img-add', 'เพิ่มภาพ', 'sm') : ''}<p class="mut">ใส่ลิงก์ตรงของไฟล์ภาพ (https) ภาพแรกเป็นภาพปก ลิงก์ภาพจาก Discord หมดอายุเอง ควรฝากภาพที่อื่น เช่น postimages</p></section>` : ''}
    <section class="box"><h2>สมาชิกของฐาน</h2>${d.members.map(x => `<p class="mem">${x.avatar ? `<img src="${esc(x.avatar)}" alt="">` : ''}<span>${esc(x.char)} <small>${esc(x.dname)}</small></span>${S.user?.dm && d.members.length > 1 ? btn('kick', 'นำออก', 'ghost sm', `data-v="${x.id}"`) : ''}</p>`).join('')}
      ${d.invite ? `<div class="row">${btn('invite', 'คัดลอกลิงก์ชวน', 'sm')}${btn('invite-new', 'เปลี่ยนลิงก์', 'ghost sm')}</div><p class="mut">คนที่เปิดลิงก์นี้เข้าร่วมฐานได้ ทุกคนช่วยกันวาดผังและย้ายห้องของกันได้ ส่วนรายละเอียดห้อง กำแพงป้องกัน และ Bastion turn แก้ได้เฉพาะของตัวเอง</p>` : ''}
      <div class="row">${d.me && d.members.length > 1 ? btn('leave', 'แยกตัวออกจากฐาน', 'ghost sm danger') : ''}${(d.me && d.members.length === 1) || S.user?.dm ? btn('del', 'ลบ Bastion', 'ghost sm danger') : ''}</div></section></div>`;
}

/* ---------- แท็บห้อง ---------- */
function issues(id) { return me() ? R.problems(S.d, me()).filter(p => p.id === id).map(p => `<p class="warn${p.bad ? ' bad' : ''}">${esc(p.t)}</p>`).join('') : ''; }
const since = ts => new Date(ts).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', timeZone: 'Asia/Bangkok' });
const histBtn = x => { const n = history(S.d, x.id).length; return n || x.born ? `<div class="row">${btn('hist', `ประวัติของห้อง${n ? ` (${n})` : ''}`, 'ghost sm', `data-v="${x.id}"`)}${x.born ? `<span class="mut">สร้างเมื่อ ${since(x.born)}</span>` : ''}</div>` : ''; };
/** ประวัติของห้องหนึ่ง: ยอดรวมและทุกบันทึกที่พูดถึงห้องนี้ */
function dlgHist(id) {
  const x = findRoom(id), H = history(S.d, id), T = H.filter(h => h.l.kind === 'turn'), turns = T.reduce((n, h) => n + h.t, 0), paid = H.reduce((n, h) => n + Math.max(0, h.g), 0), got = H.reduce((n, h) => n + Math.max(0, -h.g), 0);
  dlg(`<h2>${esc(nameOf(x))}</h2><p class="mut">ประวัติของห้อง${x.name ? ` · ${x.key ? esc(ROOM[x.key].name) : esc(R.basicType(x)[1])}` : ''}${x.born ? ` · สร้างเมื่อ ${since(x.born)}` : ''}</p>
    <div class="nums"><div><b>${turns}</b><span>turn ที่ทำงาน</span></div><div><b>${fmt(paid)}</b><span>GP ที่จ่าย</span></div>${got ? `<div><b>${fmt(got)}</b><span>GP ที่ได้</span></div>` : ''}</div>
    <ol class="hist">${H.map(h => `<li class="${h.l.kind}"><time>${day(h.l.ts)}</time><b>${LOGS[h.l.kind]}</b><div class="md">${md(h.text)}</div></li>`).join('')}${x.born ? `<li><time>${since(x.born)}</time><b>สร้างห้องนี้</b></li>` : ''}</ol>
    <p class="mut">ดึงจากแท็บบันทึก ลบบันทึกรายการไหน รายการนั้นหายจากที่นี่ด้วย</p><div class="row end">${btn('close', 'ปิด', 'main')}</div>`);
}

/* ---------- แท็บ Hireling ---------- */
const face = (c, k = '#8fa5a4') => (c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<i style="--k:${k}" aria-hidden="true">${esc([...(c.name || '?').replace(/^[เแโใไ]/, '')][0] || '?')}</i>`);
const crewOf = id => (id ? findRoom(id).crew : who(me()).folk || (who(me()).folk = []));
function person(c, room, o, k, tags = '') {
  const in2 = `${face(c, k)}<span><b>${esc(c.name) || 'ยังไม่มีชื่อ'}</b>${c.role ? `<em>${esc(c.role)}</em>` : ''}${tags}${c.note ? `<small class="pre">${esc(c.note)}</small>` : ''}</span>`;
  return o ? `<button type="button" class="pp" data-act="crew-edit" data-v="${room}|${c.id}" aria-label="แก้ ${esc(c.name || 'Hireling')}">${in2}</button>` : `<div class="pp">${in2}</div>`;
}
function tabCrew() {
  const d = S.d, many = d.members.length > 1, L = [...d.specials].sort((a, b) => own(b) - own(a)), all = L.reduce((n, s) => n + Math.max(crewNeed(s), s.crew.length), 0), named = L.reduce((n, s) => n + s.crew.filter(c => c.name).length, 0);
  const folk = d.members.filter(m => m.id === me() || (m.folk || []).length);
  return `<div class="hd"><h2>Hireling <small>${all} คน${all ? ` · ตั้งชื่อแล้ว ${named}` : ''}</small></h2></div>
    <p class="mut">จำนวน Hireling ของแต่ละห้องเป็นไปตามกฎ ส่วนชื่อ หน้าที่ และเรื่องราวใช้เล่น Roleplay ไม่มีผลทางกฎ</p>
    <div class="crews">${L.map(s => { const r = ROOM[s.key], o = own(s), n = crewNeed(s), last = history(d, s.id).find(h => h.l.kind === 'turn'), k = hue(s), free = Math.max(0, n - s.crew.length);
      const tags = `${s.curse ? '<u class="bad">ต้องคำสาป</u>' : ''}${s.ghost > 0 ? '<u>ผีใจดีช่วยงาน</u>' : ''}`;
      return `<section class="rm" data-room="${s.id}" style="--k:${k}"><header><div><h3>${esc(R.roomName(s))}</h3><p>${s.name ? esc(r.name) + ' · ' : ''}${esc(r.hire)}${many ? ` · ${esc(who(s.o).char)}` : ''}</p></div>${r.kinds.length ? `<div class="meta">${r.kinds.map(tag).join('')}</div>` : ''}</header>
        <div class="pps">${s.crew.map(c => person(c, s.id, o, k, tags)).join('')}${free ? (o ? `<button type="button" class="pp new" data-act="crew-edit" data-v="${s.id}|"><i aria-hidden="true">+</i><span><b>ตั้งชื่อ Hireling</b><small>เหลืออีก ${free} คน</small></span></button>` : `<p class="mut">อีก ${free} คนยังไม่ได้ตั้งชื่อ</p>`) : ''}${s.crew.length > n ? `<p class="warn">มี ${s.crew.length} คน แต่ห้องนี้ได้ ${n} คน</p>` : ''}</div>
        ${last ? `<p class="last"><b>งานล่าสุด</b> ${esc(last.text.split('\n')[0].replace(/^\*\*.+?\*\*\s*/, ''))} <time>${since(last.l.ts)}</time></p>` : ''}</section>`; }).join('') || '<p class="empty">ยังไม่มี Special Facility จึงยังไม่มี Hireling</p>'}</div>
    ${folk.length ? `<div class="hd"><h2>คนอื่นในฐาน</h2></div><p class="mut">ครอบครัว แขกประจำ หรือคนที่มาขอพักอยู่ด้วย ไม่นับเป็น Hireling ของห้องและไม่มีผลทางกฎ</p>${folk.map(m => `${many ? `<h3 class="of">${esc(m.char)}</h3>` : ''}<div class="pps wide">${(m.folk || []).map(c => person(c, '', m.id === me(), '#8fa5a4')).join('')}${m.id === me() && (m.folk || []).length < 20 ? '<button type="button" class="pp new" data-act="crew-edit" data-v="|"><i aria-hidden="true">+</i><span><b>เพิ่มคน</b></span></button>' : ''}</div>`).join('')}` : ''}
    ${d.defenders.length ? `<div class="hd"><h2>Bastion Defender <small>${R.defCount(d)}</small></h2></div><div class="pps wide">${d.defenders.map(x => `<div class="pp">${face(x, '#6d8794')}<span><b>${esc(x.name || 'Defender')} × ${x.n}</b>${x.note ? `<em>${esc(x.note)}</em>` : ''}</span></div>`).join('')}</div>` : ''}`;
}
function dlgCrew(v) {
  const [room, id] = v.split('|'), c = crewOf(room).find(x => x.id === id) || { name: '', role: '', note: '', img: '' }, s = room && findRoom(room);
  dlg(`<form data-act="crew" data-v="${esc(v)}"><h2>${id ? 'แก้ข้อมูล' : room ? 'ตั้งชื่อ Hireling' : 'เพิ่มคนในฐาน'}</h2><p class="mut">${s ? esc(R.roomName(s)) : 'คนอื่นในฐาน'}</p>
    <div class="two">${field('ชื่อ', `<input name="name" maxlength="60" required value="${esc(c.name)}" autofocus>`)}${field('หน้าที่', `<input name="role" maxlength="60" value="${esc(c.role)}" placeholder="${s ? 'เช่น หัวหน้าช่าง' : 'เช่น แขกประจำ'}">`)}</div>
    ${field('เรื่องราวหรือนิสัย', `<textarea name="note" rows="3" maxlength="400">${esc(c.note)}</textarea>`)}${field('ลิงก์รูป', `<input name="img" type="url" pattern="https://.+[.].+" title="ลิงก์ต้องขึ้นต้นด้วย https://" value="${esc(c.img)}" placeholder="https://…">`, 'ไม่ใส่ก็ได้ ลิงก์รูปจาก Discord หมดอายุเอง')}
    <div class="row end">${id ? btn('crew-del', s ? 'เอาชื่อนี้ออก' : 'ลบ', 'ghost danger', `data-v="${esc(v)}"`) : ''}${btn('close', 'ยกเลิก', 'ghost')}<button class="main">ตกลง</button></div></form>`);
}
/** สถานะที่ค้างจากเหตุการณ์ผีสิงหรือ Order */
const state = (s, o) => [
  s.curse && `<p class="warn bad">Hireling ต้องคำสาป งานห้องนี้ใช้เวลา 2 เท่า ${o ? btn('uncurse', 'แก้คำสาปแล้ว', 'sm', `data-v="${s.id}"`) : ''}</p>`,
  s.shut && '<p class="warn bad">ห้องเสียหาย ใช้ไม่ได้ใน Bastion turn ถัดไป</p>', s.ghost > 0 && `<p class="note">✨ ผีใจดีช่วยงาน ได้ผลผลิต 2 เท่าอีก ${s.ghost} turn</p>`,
  s.stock && '<p class="note">คลังเต็ม พร้อมใช้เมื่อฐานถูกโจมตี</p>', s.men > 0 && `<p class="note">นายทหาร ${2 + s.men} คน</p>`,
].filter(Boolean).join('');
function specialCard(s) {
  const r = ROOM[s.key], o = own(s), z = R.sizeOf(s), was = S.doc.specials.find(x => x.id === s.id), gh = R.isHaunted(s), many = S.d.members.length > 1;
  const locked = was && was.haunted && !S.user?.dm;
  return `<article class="rm" data-room="${s.id}" style="--k:${hue(s)}"><header><div><h3>${esc(R.roomName(s))}${gh ? ' <span title="ผีสิง">👻</span>' : ''}</h3><p>${s.name ? esc(r.name) + ' · ' : ''}${esc(r.th)}</p></div><div class="meta">${r.kinds.map(tag).join('')}<span>${SIZE[z].l}</span>${many ? `<span>${esc(who(s.o).char)}</span>` : ''}</div></header>
    ${o ? issues(s.id) : ''}${state(s, o)}
    ${o ? `${field('ชื่อห้อง', `<input maxlength="60" placeholder="${esc(r.name)}" ${bind('specials', s.id, 'name')} value="${esc(s.name)}">`)}
      ${r.opt && r.opt.n(s.vast) > 3 ? `<fieldset><legend>${esc(r.opt.l)} <small>เลือกแล้ว ${s.opt.filter(Boolean).length} จาก ${r.opt.n(s.vast)}</small></legend><div class="chips">${r.opt.c.map(([c]) => { const on = s.opt.includes(c); return `<button type="button" data-act="chip" data-v="${s.id}|${esc(c)}" aria-pressed="${on}"${!on && s.opt.filter(Boolean).length >= r.opt.n(s.vast) ? ' disabled' : ''}>${esc(c.replace(/ (Tools|Supplies)$/, ''))}</button>`; }).join('')}</div></fieldset>` : r.opt ? `<fieldset><legend>${esc(r.opt.l)}</legend>${Array.from({ length: r.opt.n(s.vast) }, (_, i) => `<select aria-label="${esc(r.opt.l)} ${i + 1}" data-opt="${s.id}|${i}"><option value="">เลือก</option>${opts(r.opt.c.map(c => [c[0], c[0]]), s.opt[i] || '')}</select>`).join('')}</fieldset>` : ''}
      ${!was && !r.haunted && (S.d.hauntedStart && me() === S.d.founder && !S.doc.specials.some(own) || S.doc.specials.some(x => own(x) && R.isHaunted(x))) ? '<p class="warn">👻 ฐานนี้มีห้องผีสิง เว็บจะทอยให้ตอนบันทึกว่าห้องใหม่ผีสิงด้วยไหม</p>' : ''}
      ${field('รายละเอียดห้อง', `<textarea rows="2" maxlength="600" ${bind('specials', s.id, 'note')}>${esc(s.note)}</textarea>`)}
      <div class="row">${r.vast ? (s.vast ? (was && was.vast ? '' : btn('vast', 'ยกเลิกการขยาย', 'ghost sm', `data-v="${s.id}"`)) : btn('vast', `ขยายเป็น Vast (${fmt(R.VAST_GP)} GP)`, 'sm', `data-v="${s.id}"`)) : ''}${locked ? '<span class="mut">ห้องผีสิงเปลี่ยนไม่ได้จนกว่าจะหายผีสิง</span>' : btn('sp-del', 'รื้อห้องนี้', 'ghost sm danger', `data-v="${s.id}"`)}</div>`
    : `${s.opt.filter(Boolean).length ? `<p><b>${esc(r.opt?.l || '')}</b> ${esc(s.opt.filter(Boolean).join(', '))}</p>` : ''}${s.note ? `<p class="pre">${esc(s.note)}</p>` : ''}`}
    <p class="crewline"><b>Hireling</b> ${esc(R.crewNames(s)) || `<span class="mut">${o ? `${esc(r.hire)} ยังไม่ได้ตั้งชื่อ` : 'ไม่ได้ระบุชื่อ'}</span>`} ${btn('goto', o ? 'จัดการ' : 'ดู', 'ghost sm', `data-v="crew|${s.id}"`)}</p>${histBtn(s)}
    <details><summary>ห้องนี้ทำอะไรได้</summary>${roomBody(r, s.opt)}</details></article>`;
}
function basicCard(b) {
  const o = own(b), was = S.doc.basics.find(x => x.id === b.id), up = { cramped: ['roomy', 500, 25], roomy: ['vast', 2000, 80] }[b.size], many = S.d.members.length > 1;
  return `<article class="rm basic" data-room="${b.id}"><header><div><h3>${esc(R.basicName(b))}</h3><p>${b.name ? R.basicType(b)[1] + ' · ' : ''}${R.basicType(b)[2]}</p></div><div class="meta"><span>${SIZE[b.size].l}</span>${b.free ? '<span>ฟรี</span>' : ''}${many ? `<span>${esc(who(b.o).char)}</span>` : ''}</div></header>
    ${o ? `${issues(b.id)}<div class="two">${field('ชนิด', `<select ${bind('basics', b.id, 'type')}>${opts(BASICS.map(t => [t[0], `${t[1]} (${t[2]})`]), b.type)}</select>`)}${field('ชื่อห้อง', `<input maxlength="60" ${bind('basics', b.id, 'name')} value="${esc(b.name)}">`)}</div>${field('รายละเอียดห้อง', `<textarea rows="2" maxlength="600" ${bind('basics', b.id, 'note')}>${esc(b.note)}</textarea>`)}
      <div class="row">${up ? btn('bs-up', `ขยายเป็น ${SIZE[up[0]].l} (${fmt(up[1])} GP, ${up[2]} วัน)`, 'sm', `data-v="${b.id}"`) : ''}${b.size !== (was ? was.size : b.free || b.first || b.size) ? btn('bs-down', 'ยกเลิกการขยาย', 'ghost sm', `data-v="${b.id}"`) : ''}${btn('bs-del', 'รื้อห้องนี้', 'ghost sm danger', `data-v="${b.id}"`)}</div>` : b.note ? `<p class="pre">${esc(b.note)}</p>` : ''}${histBtn(b)}</article>`;
}
function tabRooms() {
  const d = S.d, m = me() && who(me()), n = m ? d.specials.filter(s => s.o === m.id).length : 0, sort = l => [...l].sort((a, b) => (own(b) ? 1 : 0) - (own(a) ? 1 : 0));
  const hasFree = z => d.basics.some(b => own(b) && b.free === z);
  return `${m ? issues('') : ''}<div class="hd"><h2>Special Facility ${m ? `<small>${n} จาก ${R.slots(m.level)} ห้อง</small>` : ''}</h2>${m ? btn('pick', 'เลือกห้อง', 'main sm', n >= R.slots(m.level) ? 'disabled title="ครบจำนวนตาม Level แล้ว รื้อห้องเดิมก่อนเพื่อสร้างห้องอื่นแทน"' : '') : ''}</div>
    <div class="rms">${sort(d.specials).map(specialCard).join('') || '<p class="empty">ยังไม่มี Special Facility</p>'}</div>
    <div class="hd"><h2>Basic Facility</h2></div>
    ${m ? `<div class="add">${['cramped', 'roomy'].filter(z => !hasFree(z)).map(z => btn('bs-add', `${SIZE[z].l} ฟรี`, 'main sm', `data-v="${z}|1"`)).join('')}${Object.entries(SIZE).map(([z, x]) => btn('bs-add', `${x.l} ${fmt(x.gp)} GP, ${x.days} วัน`, 'sm', `data-v="${z}|"`)).join('')}</div>` : ''}
    <div class="rms">${sort(d.basics).map(basicCard).join('') || '<p class="empty">ยังไม่มี Basic Facility</p>'}</div>`;
}
function dlgPick() {
  const d = S.d, m = who(me());
  dlg(`<h2>เลือก Special Facility</h2>${roomFilter()}<div class="cat">${ROOMS.filter(r => (!S.fo || r.kinds.includes(S.fo)) && (!S.fl || r.level === +S.fl)).map(r => {
    const no = r.level > m.level ? `ต้อง Level ${r.level}` : !r.multi && d.specials.some(s => own(s) && s.key === r.key) ? 'มีแล้ว' : r.mobile && d.kind !== 'mobile' ? 'เฉพาะฐานเคลื่อนที่' : '';
    return `<details class="room${no ? ' no' : ''}" style="--k:${hue(r)}"><summary><b>${esc(r.name)}</b><span>${esc(r.th)}</span><em>${r.kinds.map(tag).join('')} ${sizes(r)}${no ? ` · ${no}` : ''}</em></summary>${roomBody(r)}${no ? '' : btn('sp-add', 'สร้างห้องนี้', 'main sm', `data-v="${r.key}"`)}</details>`; }).join('')}</div><div class="row end">${btn('close', 'ปิด', 'ghost')}</div>`);
}

/* ---------- แท็บผัง ---------- */
const findRoom = id => S.d.specials.find(r => r.id === id) || S.d.basics.find(r => r.id === id);
const capOf = r => SIZE[r.key ? R.sizeOf(r) : r.size].cells;
let textDone = null;
const view = makeViewer(() => S.d);
const ed = makeEditor({ S, me: () => me(), own: r => (r.id ? !!me() : own(r)), who: id => who(id), toast, refresh: () => re(), peers: () => ({ at: Object.values(tie.L.at).map(a => { const w = tie.L.who.find(x => x.sid === a.sid); return w && a.tab === 'plan' ? { ...a, name: w.n, col: color(w.mid) } : null; }).filter(Boolean), rooms: Object.entries(tie.L.flash).map(([id, m]) => ({ id, col: color(m) })) }), onPoint: p => tie.here(p ? { x: p.x, y: p.y } : { x: null, y: null }), askText(v, fn) {
  textDone = fn; dlg(`<form data-act="text"><h2>ข้อความบนผัง</h2>${field('ข้อความ', `<input name="t" maxlength="60" required value="${esc(v)}" autofocus>`)}<div class="row end">${btn('close', 'ยกเลิก', 'ghost')}<button class="main">วาง</button></div></form>`);
} });
const tabPlan = () => ed.html();
/* ---------- ร่างร่วมกันแบบเรียลไทม์ ---------- */
const color = m => COLORS[Math.max(0, S.doc?.members.findIndex(x => x.id === m) ?? 0) % COLORS.length];
const typing = () => { const a = document.activeElement; return !!a?.closest('#app') && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['checkbox', 'radio'].includes(a.type))); };
const tie = makeLive({
  S, me: () => me(), dragging: () => ed.busy(), busy: () => ed.busy() || typing(), rebase: (a, b) => ed.rebase(a, b),
  redraw: () => { if (S.as && !S.doc.members.some(m => m.id === S.as)) { S.as = ''; S.plan = []; if ($('#dlg').open) close(); toast('คนที่คุณแก้แทนอยู่ออกจากฐานนี้แล้ว', true); } if (!S.d.floors.some(f => f.id === S.floor)) S.floor = groundOf(S.d).id; re(); }, official: async () => (await call('GET', '/bastions/' + S.doc.id)).doc,
  trouble: (code, hit) => toast(hit ? clashText(hit) : `ร่างนี้ยังส่งให้เพื่อนไม่ได้: ${new ApiError(code).message}`, true),
  gone: () => { if (!S.doc) return; S.doc = S.d = null; tie.leave(); toast('ฐานนี้ถูกลบแล้ว', true); location.hash = '#/'; }, out: () => { const id = S.doc?.id; setTimeout(() => S.doc?.id === id && !S.busy && call('GET', '/bastions/' + id).then(r => outside(r.doc)).catch(() => {}), 800); }, info: only => { if (!S.d) return; ed.drawPeers(); drawTeam(); if (!only) drawBar(); },
});
const TOOL = { move: 'จัดผัง', draw: 'วาดห้อง', arr: 'จัดห้องทั้งหลัง', wall: 'สร้างกำแพงป้องกัน', hall: 'ปูพื้น', roof: 'ทำหลังคา', stair: 'วางบันได', door: 'ใส่ประตูหรือหน้าต่าง', erase: 'ลบของ', ground: 'ระบายภูมิประเทศ', scene: 'สุ่มภูมิประเทศ', stamp: 'วางของตกแต่ง', text: 'เขียนข้อความ' };
const ago = t => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? 'เมื่อกี้' : s < 3600 ? `${Math.floor(s / 60)} นาทีก่อน` : s < 86400 ? `${Math.floor(s / 3600)} ชม. ก่อน` : day(t); };
/** ใครอยู่ในฐานตอนนี้ กำลังทำอะไร และแก้อะไรไปล่าสุด */
function drawTeam() {
  const e = $('#team'); if (!e) return; const solo = S.doc.members.length < 2 && tie.L.who.length < 2; if (!tie.on || solo) { e.innerHTML = ''; e.className = ''; return; } e.className = 'on';
  const seen = new Set(), ppl = tie.L.who.filter(w => { const k = w.sid === tie.sid ? 'me' : w.mid + w.n; return !seen.has(k) && seen.add(k); }), doing = w => { if (w.sid === tie.sid) return 'คุณ'; const a = tie.L.at[w.sid]; if (!a) return 'เปิดดูอยู่'; if (a.tab !== 'plan') return `แท็บ${[...TABS, SET].find(t => t[0] === a.tab)?.[1] || ''}`; const r = a.sel && findRoom(a.sel), f = S.d.floors.find(x => x.id === a.f); return `${r ? `กำลังแก้ ${nameOf(r)}` : `กำลัง${TOOL[a.tool] || 'วาดผัง'}`}${f ? ` · ${f.name}` : ''}`; };
  const F = [...tie.L.feed].reverse(), row = l => `<li style="--c:${color(l.mid)}"><b>${esc(l.n)}</b> ${esc(l.t)} <time>${ago(l.ts)}</time></li>`, open = e.querySelector('details')?.open;
  const html = `<div class="ppl">${ppl.map(w => `<span style="--c:${color(w.mid)}"><i></i><b>${esc(w.n)}</b> <small>${esc(doing(w))}</small></span>`).join('')}</div>${F.length ? `<details${open ? ' open' : ''}><summary><ul>${row(F[0])}</ul></summary><ul>${F.slice(1).map(row).join('') || '<li>ยังไม่มีรายการก่อนหน้า</li>'}</ul></details>` : ''}`;
  if (e.dataset.h !== html) { e.innerHTML = html; e.dataset.h = html; }
}
setInterval(() => { if (S.d) drawTeam(); }, 30000);

/* ---------- แท็บ Bastion turn ---------- */
function tabTurn() {
  const d = S.d, m = me() && who(me());
  if (!m) return '<p class="empty">เฉพาะสมาชิกของฐานนี้สั่ง Bastion turn ได้ ดูผลที่ผ่านมาในแท็บบันทึก</p>';
  const sp = d.specials.filter(usable).sort((a, b) => own(b) - own(a) || d.members.findIndex(m => m.id === a.o) - d.members.findIndex(m => m.id === b.o)); S.plan = S.plan.filter(p => sp.some(s => s.id === p.sid));
  const pend = (m.hold ? holdBox(m.hold) : '') + (m.pend || []).map(pendBox).join('');
  if (!sp.length) return `${pend}<p class="empty">ฐานนี้ยังไม่มี Special Facility เลือกห้องในแท็บห้องก่อน</p>`;
  const t = R.turnCost(d, S.plan, S.extra, m.id);
  const again = lastPlan(m);
  return `${pend}${again.length && !S.plan.length && !m.hold ? `<div class="row again">${btn('again', 'สั่งเหมือน turn ที่แล้ว', 'main')}<span class="mut">${esc(again.map(p => `${R.roomName(findRoom(p.sid))}: ${ROOM[findRoom(p.sid).key].orders[p.i].n}`).join(' / '))}</span></div>` : ''}<div class="cols"><div>${sp.map(s => { const r = ROOM[s.key], L = t.lines.filter(l => l.s === s); return `<article class="rm" style="--k:${hue(s)}"><header><div><h3>${esc(R.roomName(s))}${R.isHaunted(s) ? ' 👻' : ''}</h3><p>${s.name ? esc(r.name) : esc(r.th)}${own(s) ? '' : ` · <b class="of">ห้องของ ${esc(who(s.o)?.char || 'เพื่อน')}</b>`}</p></div><div class="meta"><span>${t.per[s.id] || 0} จาก ${t.turns} turn</span></div></header>${state(s, own(s))}
      ${L.map(l => `<div class="or"><div class="ot"><b>${tag(l.o.o)} ${esc(l.o.n)}</b><span>${l.turns} turn${l.gp ? ` · ${l.gp > 0 ? 'จ่าย' : 'ได้'} ${fmt(Math.abs(l.gp))} GP` : ''}</span>${btn('or-del', '×', 'ghost sm', `data-v="${l.p.id}" aria-label="ลบ Order"`)}</div><p>${esc(l.o.d)}</p>
        ${(l.o.in || []).length ? `<div class="ins">${l.o.in.map(f => orderField(l, f)).join('')}</div>` : ''}${l.show ? `<p class="show">${esc(l.show)}</p>` : ''}${l.o.dice ? '<p class="mut">🎲 ทอยใน thread ของ Bastion ด้วย Avrae</p>' : ''}${l.warn.map(w => `<p class="warn">${esc(w)}</p>`).join('')}</div>`).join('')}
      <div class="add">${again.some(p => p.sid === s.id) && !L.length ? btn('again', '↻ ซ้ำของเดิม', 'sm', `data-v="${s.id}"`) : ''}${r.orders.map((o, i) => btn('or-add', `${o.o ? o.o + ': ' : ''}${esc(o.n)}`, 'sm', `data-v="${s.id}|${i}"`)).join('')}</div></article>`; }).join('')}</div>
    <aside><section class="box stick"><h2>รอบนี้ใช้</h2><div class="nums"><div><b>${t.dt}</b><span>DT (${t.turns} turn)</span></div><div><b>${fmt(t.pay)}</b><span>GP ที่จ่าย</span></div>${t.gain ? `<div><b>${fmt(t.gain)}</b><span>GP ที่ได้</span></div>` : ''}</div>
      ${field('จำนวน turn อย่างน้อย', `<input type="number" min="0" max="60" data-s="extra" data-re value="${S.extra || ''}">`, 'เพิ่มได้ถ้าต้องอยู่ใน Bastion นานกว่านี้')}${purse()}
      ${field('โน้ตเพิ่มเติม', `<textarea rows="2" data-s="note" data-re>${esc(S.note)}</textarea>`)}
      <pre id="out">${esc(S.plan.length ? R.turnText(d, m.id, t, S) : 'เลือก Order ของแต่ละห้องก่อน')}</pre>
      ${changed().includes('mine') ? '<p class="warn">ห้องหรือข้อมูลของคุณยังเป็นร่าง บันทึกจริงก่อนแล้วค่อยทำ turn</p>' : ''}
      ${m.hold ? '<p class="warn">เลือกผลเหตุการณ์ของ turn ที่แล้วก่อน จึงทำ turn ใหม่ได้</p>' : ''}<div class="row">${btn('turn-go', 'ทำ Bastion turn', 'main', S.plan.length && !changed().includes('mine') && !m.hold ? '' : 'disabled')}</div>
      <p class="mut">กดแล้วเว็บจดให้ และ Tally โพสต์ลง thread ทันที ถ้ามีห้องผีสิง เว็บทอยเช็คและคิดผลให้ด้วย Order ที่มี 🎲 ยังทอยเองด้วย Avrae เว็บไม่แตะ Sheet แต่จะเพิ่ม Defender จาก Barrack, Menagerie และ Construct Forge เปลี่ยนชนิดสวน และไล่ผีให้</p></section></aside></div>`;
}
/** หลังทำ turn: แสดงผล หรือพาไปที่กล่องเลือกถ้ายังรอเลือกผล */
function turnDone(id) {
  draw(); const l = S.d.log.find(x => x.id === id);
  if (!l) return $('.pend')?.scrollIntoView({ block: 'center' });
  publish(); dlg(`<h2>ผลของ Bastion turn</h2><div class="md">${md(l.text)}</div><p class="mut">${DEMO ? 'เว็บจริง Tally จะโพสต์ข้อความนี้ลง thread' : 'Tally โพสต์ลง thread ของฐานให้'} อย่าลืมแก้ Sheet ให้ตรงกัน</p><div class="row end">${btn('log-copy', 'คัดลอก', 'ghost', `data-v="${l.id}"`)}${btn('close', 'เสร็จ', 'main')}</div>`);
}
/** Meditation Chamber: เห็นผลทั้ง 2 ครั้งแล้วเลือก turn ยังไม่จบจนกว่าจะเลือก */
function holdBox(h) {
  const one = k => { const n = h[k], [, , name, info] = hauntAt(n); return `<div class="hpick"><b><i>${n}</i> ${esc(name)}</b><p>${esc(info)}</p>${btn('hold-pick', 'ใช้ผลนี้', 'main', `data-v="${k}" aria-label="ใช้ผล ${n} ${esc(name)}"`)}</div>`; };
  return `<section class="box pend"><h2>👻 Meditation Chamber: เลือก 1 จาก 2 ผล</h2><p class="mut">เกิดเหตุการณ์ผีสิงใน Bastion turn นี้ ทอย 1d100 สองครั้งได้ตามนี้ turn จะเสร็จและโพสต์ลง thread หลังเลือก เลือกแล้วเปลี่ยนไม่ได้</p><div class="hpicks">${one('a')}${one('b')}</div></section>`;
}
/** ตัวเลือกที่ค้างจากเหตุการณ์ผีสิง */
function pendBox(p) {
  const sp = S.doc.specials.filter(own), m = who(me());
  const rooms = p.t === 'exorcist' ? sp.filter(s => R.isHaunted(s) && !ROOM[s.key].haunted) : sp;
  return `<form class="box pend" data-act="choose" data-v="${p.id}"><h2>👻 ${p.t === 'exorcist' ? 'นักไล่ผีเสนอไล่ผีให้ 1 ห้อง' : 'ห้องบิดเบี้ยว: ต้องเปลี่ยน Special Facility 1 ห้อง'}</h2><div class="two">${field('ห้อง', `<select name="room">${p.t === 'exorcist' ? '<option value="">ไม่รับ ให้ผีอยู่ต่อ</option>' : ''}${opts(rooms.map(s => [s.id, R.roomName(s)]), '')}</select>`)}
    ${p.t === 'warp' ? field('เปลี่ยนเป็น', `<select name="to">${opts(ROOMS.filter(r => r.level <= m.level && (!r.mobile || S.d.kind === 'mobile') && (r.multi || !sp.some(s => s.key === r.key))).map(r => [r.key, `${r.name} (Level ${r.level})`]), '')}</select>`, 'เลือกห้องที่ Character ผ่านเงื่อนไข') : ''}</div><div class="row"><button class="main">ยืนยัน</button></div></form>`;
}
/** Order ของ turn ที่แล้วที่ยังสั่งได้ หัวข้อค้นคว้าต้องใส่ใหม่ */
const lastPlan = m => (m.last || []).filter(p => { const s = findRoom(p.sid), o = s && usable(s) && ROOM[s.key]?.orders[p.i]; return o && o.fx !== 'cleanse' && o.fx !== 'garden'; }).map(p => { const v = { ...p.v }; if (ROOM[findRoom(p.sid).key].orders[p.i].o === 'Research') for (const k of ['topic', 'who']) if (k in v) v[k] = ''; return { ...p, v }; });
function orderField(l, f) {
  const pf = (l.o.in || []).find(x => x.pick);
  if (pf && f !== pf && AUTO.includes(f.k) && !l.p.man && known(pf.pick, l.p.v[pf.k])) return ''; // เมนูเติมให้แล้ว
  if (f.pick) {
    const x = l.p.v[f.k], ok = known(f.pick, x) || !!l.p.cart;
    if (l.p.man || !ok) return `<div class="f wide"><span>${esc(f.l)}</span><div class="pickrow"><input data-o="${l.p.id}|${f.k}" maxlength="${f.len || 120}" placeholder="${esc(f.ph || '')}" value="${esc(x)}" aria-label="${esc(f.l)}">${btn('item', 'เลือกจากเมนู', 'main', `data-v="${l.p.id}|${f.k}"`)}</div></div>`;
    return `<div class="f wide"><span>${esc(f.l)}</span><div class="pickrow">${btn('item', x ? `<b>${esc(x)}</b><small>${esc(about(f.pick, l.p.v))}</small>` : 'เลือก…', 'pickb', `data-v="${l.p.id}|${f.k}"`)}${btn('pick-man', 'กรอกเอง', 'ghost sm', `data-v="${l.p.id}"`)}</div></div>`;
  }
  const a = `data-o="${l.p.id}|${f.k}"`, v = l.p.v[f.k];
  if (f.t === 'chk') return `<label class="chk"><input type="checkbox" ${a} ${v ? 'checked' : ''}> ${esc(f.l)}</label>`;
  if (f.t === 'sel') return field(esc(f.l), `<select ${a}>${opts(f.opts, v)}</select>`);
  if (f.t === 'haunted') return field(esc(f.l), `<select ${a}><option value="">เลือกห้อง</option>${opts(S.d.specials.filter(s => R.isHaunted(s) && !ROOM[s.key].haunted).map(s => [s.id, R.roomName(s)]), v)}</select>`);
  return field(esc(f.l), f.t === 'num' ? `<input type="number" ${a}${f.dec ? ' step="0.01"' : ''} min="${f.min}" max="${f.max}" value="${esc(v)}">` : `<input ${a} maxlength="120" placeholder="${esc(f.ph || '')}" value="${esc(v)}">`);
}
const AUTO = ['r', 'use', 'base', 'spell', 'price', 'l', 'mat'];
const picker = makePicker({ dlg, close, toast, done: (id, v, own2) => { const p = S.plan.find(x => x.id === id); if (!p) return; const { cart, ...q } = v; delete p.cart; if (cart) p.cart = cart; Object.assign(p.v, q); p.man = !!own2 && Object.keys(p.v).some(k => AUTO.includes(k)); re(); } });
const turnOut = () => R.turnText(S.d, me(), R.turnCost(S.d, S.plan, S.extra, me()), S);

/* ---------- แท็บบันทึก ---------- */
const day = ts => new Date(ts).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' });
const grow = makeGrowth({ call, getDoc: () => S.doc, canEdit: () => isFounder(), toast, savePng: d => run(() => png(d)) });
function tabLog() {
  const P = pastRooms(S.d), one = P.some(p => p.id === S.lr) ? S.lr : '', L = S.d.log.filter(l => !one || l.rooms?.[one]).sort((a, b) => b.ts - a.ts);
  return `${grow.html()}<div class="hd"><h2>บันทึก <small>${L.length}</small></h2>${P.length ? `<select class="pickr" data-s="lr" data-live aria-label="ดูเฉพาะห้อง"><option value="">ทุกห้อง</option>${opts(P.map(p => [p.id, p.name + (p.gone ? ' (รื้อแล้ว)' : '')]), one)}</select>` : ''}</div>
    ${L.length ? `<div class="log">${L.map(l => `<details><summary><b>${LOGS[l.kind]}</b><span>${esc(who(l.o)?.char || '')}</span>${l.kind === 'haunt' ? '' : `<span>${l.dt} DT · ${fmt(l.gp)} GP</span>`}<time>${day(l.ts)}</time></summary><div class="md">${md(l.text)}</div><div class="row">${btn('log-copy', 'คัดลอก', 'sm', `data-v="${l.id}"`)}${own(l) ? btn('log-del', 'ลบบันทึกนี้', 'ghost sm danger', `data-v="${l.id}"`) : ''}</div></details>`).join('')}</div>` : '<p class="empty">ยังไม่มีบันทึก การก่อสร้างและ Bastion turn ที่จดไว้จะอยู่ที่นี่</p>'}`;
}

/* ---------- แถบบันทึก ---------- */
function drawBar() {
  const c = S.d && location.hash.startsWith('#/b/') ? changed() : [];
  $('#bar').className = c.length ? 'on' : '';
  if (tie.on) tie.push(); if (!c.length) { $('#bar').innerHTML = ''; return; }
  const b = cost();
  $('#bar').innerHTML = `<span>${tie.on ? `<i class="dr">ร่าง</i> ${tie.stuck ? 'ร่างล่าสุดยังส่งไม่ได้ ลองแก้ใหม่อีกครั้ง' : !tie.synced() ? 'กำลังเก็บร่าง…' : `${S.doc.members.length > 1 ? 'เพื่อนในฐานเห็นแล้ว' : 'เก็บร่างไว้แล้ว'} ยังไม่โพสต์ลง Discord`}` : 'ยังไม่ได้บันทึก'}${b.items.length ? ` <b>${fmt(b.gp)} GP · ${b.dt} DT</b>${b.free ? ` (ฟรี ${b.free} วัน)` : ''}` : ''}</span>${btn('undo', 'ทิ้งที่แก้', 'ghost')}${btn('save', tie.on ? 'บันทึกจริง' : 'บันทึก', 'main')}`;
}

/* ---------- เส้นทาง ---------- */
function draw() {
  const h = location.hash || '#/'; drawTop();
  if (h.startsWith('#/rooms')) drawRooms(); else if (h.startsWith('#/help')) drawHelp(); else if (h.startsWith('#/b/')) { if (S.d) drawBase(); } else if (S.list) drawList();
  drawBar();
}
let nav = 0; // เปิดหน้าอื่นก่อนหน้าเดิมโหลดเสร็จ ผลที่มาช้าต้องไม่ทับหน้าใหม่
async function route() {
  const [, p, id, code] = (location.hash || '#/').split('/'), my = ++nav;
  if (p !== 'b') { tie.leave(); ed.leave(); view.leave(); S.doc = S.d = null; S.as = ''; S.plan = []; }
  drawTop(); $('#dlg').open && close();
  try {
    if (S.lost) { S.user = (await call('GET', '/me')).user; S.lost = false; if (my !== nav) return; } // เปิดหน้าตอนเน็ตหลุด ถามใหม่ว่าใครล็อกอินอยู่
    if (p === 'b' && id) { if (S.doc?.id !== id) { S.tab = 'home'; S.sel = ''; S.as = ''; S.plan = []; S.doc = S.d = null; tie.leave(); ed.leave(); view.leave(); $('#app').innerHTML = '<p class="load">กำลังเปิดแบบแปลน…</p>'; const { doc } = await call('GET', '/bastions/' + id); if (my !== nav) return; setDoc(doc); document.title = S.doc.name + ' · Halcyon Bastion'; scrollTo(0, 0); if (S.user && (S.doc.me || S.user.dm)) tie.join(id); else tie.leave(); } } else if (p === 'join') { await join(id, code); const l = S.list || (await call('GET', '/bastions')).list; if (my !== nav) return; S.list = l; } else if (p === 'help') { document.title = 'วิธีใช้ · Halcyon Bastion'; scrollTo(0, 0); } else if (p === 'rooms') document.title = 'ห้องพิเศษ · Halcyon Bastion'; else { const l = (await call('GET', '/bastions')).list; if (my !== nav) return; S.list = l; document.title = 'Halcyon Bastion'; }
    draw();
  } catch (e) { if (my !== nav) return; document.title = 'Halcyon Bastion'; $('#app').innerHTML = `<div class="empty"><h2>${esc(e.message)}</h2>${e.code === 'network' ? `<p>${btn('retry', 'ลองใหม่', 'main')}</p>` : ''}<p><a href="#/">กลับไปดูฐานทั้งหมด</a></p></div>`; drawBar(); }
}
async function join(id, code) {
  if (!S.user) return needLogin();
  const L = S.mine = (await call('GET', '/chars')).list;
  dlg(`<form data-act="join" data-v="${esc(id)}|${esc(code)}"><h2>เข้าร่วม Bastion</h2><p>ทุกคนสั่ง Order ห้องพิเศษได้ทุกห้องในฐาน โดยทำ Bastion turn ด้วย DT และ GP ของตัวเอง ส่วนการแก้หรือรื้อห้องยังเป็นของเจ้าของห้อง</p>
    ${L.length ? `${charPick(L)}<div class="row end"><button class="main">เข้าร่วม</button></div>` : noChars()}</form>`);
}

/* ---------- ปุ่มต่าง ๆ ---------- */
const rm = (k, id) => { S.d[k] = S.d[k].filter(r => r.id !== id); };
const re = () => {
  if (S.d && me()) ed.settle();
  // วาดหน้าใหม่โดยคืนโฟกัสให้ปุ่มเดิม และจำตำแหน่งแถบที่เลื่อนได้
  const a = document.activeElement, inApp = a?.dataset?.act && a.closest('#app'), key = inApp ? `[data-act="${a.dataset.act}"]${'v' in a.dataset ? `[data-v="${CSS.escape(a.dataset.v)}"]` : ':not([data-v])'}` : '', at = inApp ? [...document.querySelectorAll('#app button')].indexOf(a) : -1, sc = $('.pane')?.scrollTop;
  if (me()) ed.tidy(); drawBase(); drawBar();
  if (key) { const all = [...document.querySelectorAll('#app button')]; ($('#app ' + key + ':not(:disabled)') || (at < 0 ? null : all.slice(at).find(b => !b.disabled) || all.slice(0, at).reverse().find(b => !b.disabled)))?.focus({ preventScroll: true }); } // ปุ่มเดิมหายไปแล้ว ไปปุ่มที่อยู่ใกล้ที่สุด
  if (sc && $('.pane')) $('.pane').scrollTop = sc;
};
async function png(d, roof) { const b = await planPng(d, roof); if (!b) return toast('ยังไม่ได้วางห้องลงผัง', true); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `bastion-${S.d.id}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const A = {
  guide: dlgGuide, 'guide-go': () => run(async () => {
    const b = $('#dlg .main'); if (b) { b.disabled = true; b.textContent = 'กำลังโพสต์…'; }
    let doc; try { ({ doc } = await call('POST', '/guide', {})); } catch (e) { close(); throw e.code === 'no_webhook' ? Object.assign(new Error('ยังไม่ได้ตั้งค่า webhook ของ Tally ดูวิธีใน README'), { code: 'no_webhook' }) : e; }
    close(); S.tab = 'home'; S.as = ''; setDoc(doc); await publish(); location.hash = '#/b/' + doc.id; toast(S.doc.posted ? 'โพสต์แล้ว กดเปิด thread เพื่อปักหมุด' : 'โพสต์วิธีใช้แล้ว แต่ตัวอย่างยังไม่ครบ กดส่งอัปเดตไป Discord อีกครั้ง', !S.doc.posted);
  }),
  retry: () => route(), close, login: () => login(), logout, new: () => run(dlgNew), pick: dlgPick, save: askSave,
  undo: () => { if (!confirm(tie.on && S.doc.members.length > 1 ? 'ทิ้งร่างผังที่ทุกคนช่วยกันวาดไว้ตั้งแต่บันทึกจริงครั้งล่าสุด?\nห้องและกำแพงใหม่ที่เพื่อนยังไม่ได้บันทึกจะยังอยู่' : 'ทิ้งทุกอย่างที่ยังไม่ได้บันทึก?')) return; if (tie.on) { S.d = { ...cp(S.doc), ...partsOf(S.d) }; ed.reset(); tie.drop(); } else setDoc(S.doc); re(); },
  'save-go': () => save(),
  tab: v => { S.tab = v; re(); }, floor: v => { S.floor = v; if (S.tool === 'move' && S.sel && findRoom(S.sel)?.f !== v) S.sel = ''; re(); }, tool: v => { S.tool = v; S.ed.art = ''; re(); }, ed: v => ed.act(v), view: v => view.act(v), thread: dlgThread, publish: () => publish(true),
  grow: v => grow.act(v), hist: dlgHist, 'crew-edit': dlgCrew, 'crew-del': v => { const [room, id] = v.split('|'), L = crewOf(room); L.splice(L.findIndex(c => c.id === id), 1); close(); re(); },
  uncurse: v => { delete findRoom(v).curse; re(); }, place: () => dlg(`<form data-act="place"><h2>เลือกที่ตั้ง</h2>${placeList(S.d.kind, S.d.place)}<div class="row end">${btn('close', 'ยกเลิก', 'ghost')}<button class="main">เลือก</button></div></form>`),
  sel: v => { S.sel = v; S.tool = 'draw'; const r = findRoom(v); if (r.cells.length && r.f) S.floor = r.f; re(); },
'floor-add': v => ed.commit(() => {
    const d = S.d, n = d.floors.filter(x => !!x.b === !!v).length + 1, f = { id: nid(), name: v ? (d.kind === 'mobile' ? `ใต้ดาดฟ้า ${n}` : `ใต้ดิน ${n}`) : `ชั้น ${n}`, halls: [], stairs: [], doors: [], art: [], ...(v ? { b: 1 } : {}) };
    if (v) d.floors.unshift(f); else d.floors.push(f);
    S.floor = f.id; S.ed.art = '';
  }),
  'floor-del': () => ed.commit(() => {
    const f = ed.floor(), on = [...S.d.specials, ...S.d.basics, ...S.d.walls.map(w => ({ ...w, cells: [w.c] }))].filter(r => r.f === f.id && r.cells.length);
    if (on.some(r => !r.id && !own(r))) return toast('ยังมีกำแพงป้องกันของเพื่อนในชั้นนี้', true);
    if (!f.b && S.d.floors.filter(x => !x.b).length < 2) return toast('ต้องมีชั้นบนดินอย่างน้อย 1 ชั้น', true);
    if ((on.length || f.art?.length) && !confirm('ห้องในชั้นนี้จะถูกเก็บออกจากผัง ส่วนกำแพงและภาพวาดจะหายไป ลบชั้นนี้เลยไหม?')) return;
    for (const r of [...S.d.specials, ...S.d.basics]) if (r.f === f.id) { r.f = ''; r.cells = []; }
    S.d.walls = S.d.walls.filter(w => w.f !== f.id); // ของที่ตามไปทุกชั้นยังอยู่กับชั้นที่เหลือ
    const keep = (f.art || []).filter(isShared); rm('floors', f.id); const next = S.d.floors.find(x => !!x.b === !!f.b) || groundOf(S.d);
    if (keep.length && !!next.b === !!f.b) { const h = homeFloor(S.d, next); h.art = [...(h.art || []), ...keep]; }
    S.floor = next.id;
  }),
  'img-add': () => { S.d.images.push({ url: '', cap: '' }); re(); }, 'img-del': v => { S.d.images.splice(+v, 1); re(); },
  'def-add': () => { S.d.defenders.push({ id: nid(), name: 'Guard', n: 1, src: '', note: '' }); re(); }, 'def-del': v => { rm('defenders', v); re(); },
  'free-done': () => { if (confirm('ปิดช่วงสร้างครั้งแรก? หลังจากนี้การก่อสร้างใช้ DT ตามปกติ')) { who(me()).freeDone = true; re(); } },
  'bs-add': v => { const [z, fr] = v.split('|'); S.d.basics.push({ id: nid(), o: me(), type: z === 'cramped' ? 'bedroom' : 'dining', name: '', size: z, free: fr ? z : '', note: '', f: '', cells: [] }); re(); },
  'bs-up': v => { const b = findRoom(v); b.size = b.size === 'cramped' ? 'roomy' : 'vast'; re(); },
  'bs-down': v => { const b = findRoom(v); b.size = b.size === 'vast' ? 'roomy' : 'cramped'; b.cells = b.cells.slice(0, capOf(b)); re(); },
  'bs-del': v => { if (!S.doc.basics.some(b => b.id === v) || confirm('รื้อห้องนี้? เงินที่จ่ายไปแล้วไม่ได้คืน')) { rm('basics', v); re(); } },
  'sp-add': key => {
    const d = S.d, r = ROOM[key];
    d.specials.push({ id: nid(), o: me(), key, vast: false, name: '', opt: [], crew: [], note: '', haunted: !!r.haunted, roll: '', f: '', cells: [] });
    close(); re(); toast(`เพิ่ม ${r.name} แล้ว วางลงผังได้ในแท็บผัง`);
  },
  'sp-del': v => { const s = findRoom(v); if (R.isHaunted(s) && S.doc.specials.some(x => x.id === v) && !S.user?.dm) return toast('ห้องผีสิงรื้อไม่ได้จนกว่าจะหายผีสิง', true); if (!S.doc.specials.some(x => x.id === v) || confirm(`รื้อ ${R.roomName(s)}? สร้างห้องอื่นแทนได้ทันที`)) { rm('specials', v); re(); } },
  chip: v => { const i = v.indexOf('|'), s = findRoom(v.slice(0, i)), c = v.slice(i + 1); s.opt = s.opt.filter(Boolean); s.opt = s.opt.includes(c) ? s.opt.filter(x => x !== c) : [...s.opt, c]; re(); },
  vast: v => { const s = findRoom(v); s.vast = !s.vast; s.cells = s.cells.slice(0, capOf(s)); re(); },
  'or-add': v => { const [sid, i] = v.split('|'), s = findRoom(sid); S.plan.push({ id: nid(), sid, i: +i, v: R.defaults(ROOM[s.key].orders[i]) }); re(); }, 'or-del': v => { S.plan = S.plan.filter(p => p.id !== v); re(); },
  item: v => { const [id, k] = v.split('|'), p = S.plan.find(x => x.id === id), s = findRoom(p.sid), o = ROOM[s.key].orders[p.i], f = o.in.find(x => x.k === k), level = who(me()).level; picker.open({ line: id, k, pick: f.pick, opt: s.opt.filter(Boolean), level, cart: f.pick === 'cart' ? p.cart || parseCart(p.v.item) || [] : [], cap: f.pick === 'cart' && p.i === 0 ? (level >= 13 ? 5000 : level >= 9 ? 2000 : 500) : 0 }); },
  pk: v => picker.act(v), 'pick-man': v => { S.plan.find(p => p.id === v).man = true; re(); },
  again: v => { S.plan.push(...lastPlan(who(me())).filter(p => !v || p.sid === v).map(p => ({ id: nid(), ...cp(p) }))); re(); toast('ใส่ Order ให้แล้ว ตรวจก่อนกดทำ turn'); },
  goto: v => { const [t, id] = v.split('|'), r = id && findRoom(id); S.tab = t; if (t === 'plan') { S.sel = id; S.tool = r && r.cells.length ? 'move' : 'draw'; if (r && r.f) S.floor = r.f; } re(); document.querySelector(['rooms', 'crew'].includes(t) && id ? `[data-room="${id}"]` : '.tabs')?.scrollIntoView({ block: 'start' }); },
  'turn-go': () => run(async () => {
    const warn = [...new Set(R.turnCost(S.d, S.plan, S.extra, me()).lines.flatMap(l => l.warn.map(w => `${R.roomName(l.s)} (${l.o.n}): ${w}`)))]; if (warn.length && !confirm('มีข้อที่ควรตรวจก่อน:\n- ' + warn.join('\n- ') + '\n\nทำ turn เลยไหม?')) return;
    S.turnId = S.turnId || nid(); // กดซ้ำตอนเน็ตหลุดจะไม่ทำ turn ซ้ำ
    const id = S.turnId, { doc, dup } = await call('POST', `/bastions/${S.d.id}/turn`, { id, as: S.as, plan: S.plan.map(({ sid, i, v }) => ({ sid, i, v })), extra: S.extra, note: S.note, dt: S.dt, gp: S.gp });
    S.turnId = ''; fresh(doc); const did = dup ? (who(me()).hold?.plan || who(me()).last || []).map(p => p.sid + p.i) : null, late = did ? S.plan.filter(p => { const n = did.indexOf(p.sid + p.i); if (n >= 0) did.splice(n, 1); return n < 0; }) : [];
    if (late.length) { S.plan = late; turnDone(id); return toast('turn ที่กดก่อนเน็ตหลุดสำเร็จไปแล้วตามผลนี้ ส่วน Order ที่เพิ่มทีหลังยังไม่ได้ทำ', true); }
    S.plan = []; S.extra = 0; S.note = ''; S.dt = ''; S.gp = ''; turnDone(id);
  }),
  'hold-pick': k => run(async () => {
    const h = who(me()).hold; fresh((await call('POST', `/bastions/${S.d.id}/choose`, { as: S.as, pid: h.id, use: k, n: h[k] })).doc); turnDone(h.id);
  }),
  'log-copy': v => { const l = S.d.log.find(x => x.id === v); return l ? copy(l.text) : toast('บันทึกนี้ถูกลบไปแล้ว', true); },
  'log-del': v => { const l = S.d.log.find(x => x.id === v); if (!confirm('ลบบันทึกนี้? ห้องและ Defender ที่ได้จากรายการนี้ยังอยู่เหมือนเดิม และโพสต์ใน Discord ไม่ถูกลบ')) return; void l; rm('log', v); re(); },
  png: () => run(() => png(S.d, S.tab === 'plan' ? S.ed?.roof : 'see')),
  invite: () => copy(`${location.href.split('#')[0]}#/join/${S.d.id}/${S.d.invite}`),
  'invite-new': () => run(async () => { S.doc.invite = S.d.invite = (await call('POST', `/bastions/${S.d.id}/invite`)).doc.invite; toast('เปลี่ยนลิงก์แล้ว ลิงก์เดิมใช้ไม่ได้อีก'); }),
  leave: () => { if (confirm('แยกตัวออกจากฐานนี้? ห้อง กำแพง และบันทึกของคุณจะออกไปด้วยและหายจากหน้านี้')) run(async () => { await call('POST', `/bastions/${S.d.id}/leave`); S.doc = S.d = null; tie.leave(); location.hash = '#/'; }); },
  kick: v => { if (confirm(`นำ ${who(v).char} ออก? ห้องและกำแพงของเขาจะหายไปจากฐานนี้`)) run(async () => { const { doc } = await call('POST', `/bastions/${S.d.id}/leave`, { mid: v }); S.as = ''; fresh(doc); re(); }); },
  del: () => { if (confirm(`ลบ ${S.d.name} ถาวร? กู้คืนไม่ได้`)) run(async () => { await call('DELETE', '/bastions/' + S.d.id); S.doc = S.d = null; tie.leave(); location.hash = '#/'; }); },
};
const ROOMY = new Set(['sel', 'hist', 'uncurse', 'bs-up', 'bs-down', 'bs-del', 'sp-del', 'chip', 'vast', 'or-add', 'crew-edit', 'crew-del']);
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || /^(SELECT|INPUT|FORM)$/.test(b.tagName) || b.disabled) return; const act = b.dataset.act, v = b.dataset.v;
  if (ROOMY.has(act) && v && !v.startsWith('|') && !findRoom(v.split('|')[0])) { if ($('#dlg').open) close(); toast('ห้องนี้ถูกรื้อไปแล้ว', true); return re(); } // เพื่อนเพิ่งรื้อหรือออกจากฐาน
  A[act]?.(v); });
document.addEventListener('submit', e => {
  const f = e.target, a = f.dataset.act; if (!a) return; e.preventDefault(); const q = new FormData(f), member = { cid: q.get('cid'), level: +q.get('level') };
  if (a === 'create') run(async () => { S.newId = S.newId || nid(); const { doc } = await call('POST', '/bastions', { id: S.newId, base: { name: q.get('name'), place: q.get('place'), kind: q.get('kind') }, member, hauntedStart: !!q.get('haunted') }); S.newId = ''; close(); S.tab = 'home'; setDoc(doc); publish(); location.hash = '#/b/' + doc.id; });
  if (a === 'crew') { const [room, id] = f.dataset.v.split('|'); if (room && !findRoom(room)) { close(); return toast('ห้องนี้ถูกรื้อไปแล้ว', true); } const L = crewOf(room), v = Object.fromEntries(['name', 'role', 'note', 'img'].map(k => [k, String(q.get(k) || '').trim()])); if (!v.name) return; const c = L.find(x => x.id === id); if (c) Object.assign(c, v); else L.push({ id: nid(), ...v }); close(); re(); }
  if (a === 'place') { S.d.place = q.get('place'); close(); re(); }
  if (a === 'choose') run(async () => { fresh((await call('POST', `/bastions/${S.d.id}/choose`, { as: S.as, pid: f.dataset.v, room: q.get('room') || '', to: q.get('to') || '' })).doc); re(); toast('บันทึกแล้ว ดูผลในแท็บบันทึก'); publish(); });
  if (a === 'pk-own') picker.own(q);
  if (a === 'text') { const v = String(q.get('t')).trim(); close(); if (v) textDone(v); }
  if (a === 'join') run(async () => { const [id, code] = f.dataset.v.split('|'); await call('POST', `/bastions/${id}/join`, { code, member }); close(); S.doc = null; location.hash = '#/b/' + id; });
});
function edit(e, done) {
  const t = e.target, D = t.dataset;
  if ((D.b || D.img || D.opt) && !S.d) return;
  if (D.b) { const [c, id, k] = D.b.split('|'), o = c ? S.d[c].find(x => x.id === id) : S.d; if (!o) return; let v = t.value; if ('n' in D) { v = Math.floor(+v || 0); if (done) v = Math.min(+t.max, Math.max(+t.min, v)); } o[k] = v; } else if (D.img) { const [i, k] = D.img.split('|'); if (!S.d.images[i]) return; S.d.images[i][k] = t.value; } else if (D.opt) { const [id, i] = D.opt.split('|'), s = findRoom(id); if (!s) return; while (s.opt.length <= +i) s.opt.push(''); s.opt[i] = t.value; } else if (D.o) { const [id, k] = D.o.split('|'), l = S.plan.find(p => p.id === id); if (!l) return; l.v[k] = t.type === 'checkbox' ? t.checked : t.value; } else if (D.s) {
    S[D.s] = t.value;
    if ('live' in D) { const p = t.selectionStart; $('#dlg').open ? dlgPick() : draw(); const n = document.querySelector(`${$('#dlg').open ? '#dlg ' : ''}[data-s="${D.s}"]`); n?.focus(); if (t.type === 'search') n.setSelectionRange(p, p); return; }
  } else return;
  if (S.tab === 'turn' && $('#out') && S.plan.length) $('#out').textContent = turnOut();
  if (done && !$('#dlg').open) {
    // วาดใหม่หลังออกจากช่อง โดยคืนโฟกัสให้ช่องที่กำลังจะไป
    setTimeout(() => { const a = document.activeElement, key = a && a !== document.body && ['b', 's', 'o', 'opt', 'img', 'v'].map(k => (a.dataset[k] ? `[data-${k}="${a.dataset[k]}"]` : '')).find(Boolean); if (S.d) drawBase(); if (key) document.querySelector('#app ' + key)?.focus(); drawBar(); }, 120);
  } else drawBar();
}
document.addEventListener('input', e => { if ('pk' in e.target.dataset) return picker.search(e.target.value); if (e.target.tagName !== 'SELECT' && e.target.type !== 'checkbox') edit(e, false); });
document.addEventListener('change', e => {
  const t = e.target, a = t.dataset.act;
  if (a === 'demo-user') { t.value ? login(t.value) : logout(); return; }
  if (a === 'cid') { const c = S.mine.find(x => x.id === t.value); t.form.elements.level.value = c?.level || ''; return; }
  if (a === 'my-cid') { const m = who(t.dataset.v), c = charsOf(m).list.find(x => x.id === t.value); if (c) Object.assign(m, { cid: c.id, char: c.name, level: c.level || m.level }); else { const o = S.doc.members.find(x => x.id === m.id); Object.assign(m, { cid: o.cid, char: o.char, level: o.level }); } return re(); }
  if (a === 'as') { S.as = t.value; if (tie.on) { S.d = { ...cp(S.doc), ...cp(partsOf(S.d)) }; ed.reset(); } else setDoc(S.doc); S.plan = []; S.sel = ''; return re(); }
  if (t.dataset.ed) return ed.toggle(t.dataset.ed, t.checked);
  if (a === 'new-kind') { $('#places').innerHTML = placeList(t.value, new FormData(t.form).get('place')); return; }
  if (a === 'mason') { S.mason = t.checked; return askSave(); }
  if (t.type === 'search' || (t.dataset.s && 'live' in t.dataset && t.tagName !== 'SELECT')) return;
  edit(e, true);
});
addEventListener('hashchange', async e => {
  if (S.d && unsafe() && !location.hash.startsWith('#/b/' + S.d.id) && !confirm('มีการแก้ที่ยังไม่ได้บันทึก ออกจากหน้านี้เลยไหม?')) { window.history.replaceState(null, '', e.oldURL); return drawTop(); }
  route();
});
addEventListener('beforeunload', e => { if (S.d && unsafe()) e.preventDefault(); });

(async () => {
  const err = takeLogin();
  try { S.user = (await call('GET', '/me')).user; if (!DEMO && !S.user) store.del('hb_token'); } catch (e) { S.lost = true; toast(e.message, true); } // เน็ตหลุดไม่ใช่หมดเวลา เก็บการเข้าสู่ระบบไว้
  await route(); if (err) toast(err, true);
})();
