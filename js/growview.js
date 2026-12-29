// กล่อง "การเติบโตของฐาน" ในแท็บบันทึก: เลื่อนดูผังย้อนหลังทีละวัน
import { planSvg } from './plan.js';
import { C, groundOf } from './art.js';
import { growth } from './story.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const day = ts => new Date(ts).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' });

export function makeGrowth({ call, getDoc, canEdit, toast, savePng }) {
  let key = '', list = null, i = 0, fid = '', timer = 0, wait = 0, stale = false; const docs = new Map();
  const el = () => document.querySelector('#grow'), btn = (v, t, x = '') => `<button type="button" data-act="grow" data-v="${v}" ${x}>${t}</button>`;
  const stop = () => { clearInterval(timer); timer = 0; };
  const html = () => '<section class="box grow" id="grow"><h2>การเติบโตของฐาน</h2><p class="mut">กำลังเปิดภาพ…</p></section>';
  /** โหลดรายการใหม่เมื่อเปลี่ยนฐานหรือฐานถูกบันทึก */
  async function wire() {
    const d = getDoc(), k = d.id + d.updated; if (!el()) return;
    if (key !== k) { stop(); if (!key.startsWith(d.id)) fid = ''; key = k; list = null; docs.clear(); try { const r = (await call('GET', `/bastions/${d.id}/growth`)).list; if (key !== k) return; list = r; i = list.length - 1; } catch (e) { key = ''; if (el()) el().innerHTML = `<h2>การเติบโตของฐาน</h2><p class="mut">${esc(e.message)}</p>${btn('again', 'ลองใหม่', 'class="sm"')}`; return; } }
    if (list) show();
  }
  async function get(n) { if (!docs.has(n)) docs.set(n, (await call('GET', `/bastions/${getDoc().id}/growth/${n}`)).doc); return docs.get(n); }
  async function show() {
    const box = el(); if (!box) return stop();
    if (!list.length) { box.innerHTML = '<h2>การเติบโตของฐาน</h2><p class="mut">เว็บเก็บภาพผังให้เองทุกวันที่มีการแก้ผังหรือสร้างห้อง ภาพแรกจะขึ้นหลังวาดผังแล้วบันทึก</p>'; return; }
    const s = list[i], turn = ++wait, k = key; let d; try { d = await get(s.n); } catch (e) {
      stop(); if (turn !== wait || k !== key || !el()) return;
      if (e.code === 'not_found' && !stale) { stale = true; key = ''; await wire(); return; } // ภาพนี้เพิ่งถูกลบ โหลดรายการใหม่
      if (!box.querySelector('.gpic')) box.innerHTML = `<h2>การเติบโตของฐาน</h2><p class="mut">${esc(e.message)}</p>${btn('again', 'ลองใหม่', 'class="sm"')}`; else toast(e.message, true); return;
    }
    stale = false; if (turn !== wait || k !== key || !el()) return;
    const f = d.floors.find(x => x.id === fid) || groundOf(d), g = growth(list[i - 1], s), fr = list.reduce((a, x) => [Math.min(a[0], x.fr[0]), Math.min(a[1], x.fr[1]), Math.max(a[2], x.fr[2]), Math.max(a[3], x.fr[3])], [...s.fr]);
    const view = { ...d, floors: d.floors.map(x => (x === groundOf(d) ? { ...x, fr } : x)) }, news = i ? [...d.specials, ...d.basics].filter(r => g.ids.includes(r.id) && r.f === f.id) : [];
    const glow = news.map(r => { const set = new Set(r.cells); return r.cells.map(c => { const [x, y] = c.split(',').map(Number), e = (q, p) => (set.has(q) ? '' : p); return e(`${x},${y - 1}`, `M${x * C} ${y * C}h${C}`) + e(`${x},${y + 1}`, `M${x * C} ${(y + 1) * C}h${C}`) + e(`${x - 1},${y}`, `M${x * C} ${y * C}v${C}`) + e(`${x + 1},${y}`, `M${(x + 1) * C} ${y * C}v${C}`); }).join(''); }).join('');
    const pic = planSvg(view, view.floors.find(x => x.id === f.id), { attrs: `role="img" aria-label="ผัง ${esc(f.name)} วันที่ ${day(s.ts)}"` }).replace(/<\/svg>$/, glow ? `<path class="glow" d="${glow}" fill="none" stroke="#e0a94a" stroke-width="6" stroke-linecap="round"/></svg>` : '</svg>');
    const line = (t, a, c = '') => (a.length ? `<p class="${c}"><b>${t}</b> ${a.map(esc).join(', ')}</p>` : ''), had = document.activeElement?.closest?.('#grow') && document.activeElement.dataset.v;
    box.innerHTML = `<div class="hd"><h2>การเติบโตของฐาน <small>${list.length} ภาพ</small></h2><div class="floors" role="group" aria-label="ชั้น">${d.floors.map(x => btn('floor|' + x.id, esc(x.name), `aria-pressed="${x === f}"`)).join('')}</div></div>
      <div class="gpic">${pic}</div>
      <div class="gbar">${btn('prev', '‹', `aria-label="ภาพก่อนหน้า" ${i ? '' : 'disabled'}`)}<input type="range" min="0" max="${list.length - 1}" value="${i}" data-grow aria-label="เลือกวัน" aria-valuetext="${day(s.ts)}" ${list.length > 1 ? '' : 'disabled'}>${btn('next', '›', `aria-label="ภาพถัดไป" ${i < list.length - 1 ? '' : 'disabled'}`)}${list.length > 1 ? btn('play', timer ? 'หยุด' : 'เล่น', 'class="main"') : ''}</div>
      <div class="gcap" aria-live="polite"><h3>${day(s.ts)}</h3><p class="mut">${s.lv.map(([c, l]) => `${esc(c)} Level ${l}`).join(', ')} · ${s.rooms.length} ห้อง</p>${line(i ? 'เพิ่ม' : 'เริ่มจาก', g.add)}${line('ขยาย', g.up)}${line('รื้อ', g.del)}${line('', g.say)}${i && !g.add.length && !g.up.length && !g.del.length && !g.say.length ? '<p>ปรับผัง</p>' : ''}
      <div class="row">${btn('png', 'บันทึกภาพนี้เป็นไฟล์', 'class="sm"')}${canEdit() ? btn('del', 'ลบภาพนี้', 'class="ghost sm danger"') : ''}</div></div>`;
    if (had) (box.querySelector(`[data-v="${CSS.escape(had)}"]:not(:disabled)`) || box.querySelector('input'))?.focus({ preventScroll: true });
  }
  async function act(v) {
    const [k, x] = v.split('|');
    if (k === 'floor') { fid = x; return show(); }
    if (k === 'again') return wire();
    if (k === 'png') { try { await savePng(await get(list[i].n)); } catch (e) { toast(e.message, true); } return; }
    if (k === 'del') { if (!confirm(`ลบภาพวันที่ ${day(list[i].ts)}? กู้คืนไม่ได้ ตัวฐานไม่เปลี่ยน`)) return; stop(); try { list = (await call('DELETE', `/bastions/${getDoc().id}/growth/${list[i].n}`)).list; } catch (e) { return toast(e.message, true); } i = Math.max(0, Math.min(i, list.length - 1)); return show(); }
    if (k === 'play') { if (timer) stop(); else { if (i >= list.length - 1) i = 0; timer = setInterval(() => { if (!el() || i >= list.length - 1) { stop(); return show(); } i++; if (i >= list.length - 1) stop(); show(); }, 1600); } return show(); }
    stop(); i = Math.max(0, Math.min(list.length - 1, i + (k === 'next' ? 1 : -1))); return show();
  }
  document.addEventListener('input', e => { if (!('grow' in e.target.dataset)) return; stop(); i = +e.target.value; wait++; const at = i; setTimeout(async () => { if (at === i) { await show(); el()?.querySelector('input')?.focus({ preventScroll: true }); } }, 60); });
  return { html, wire, act, leave: stop };
}
