// ตัวดูผังแบบอ่านอย่างเดียว (แท็บภาพรวม): สลับชั้น เลื่อน ซูม ไม่มีทางแก้ผังได้
import { content, frameOf, drawn, front, blueprint, hasRoof, PAPER } from './plan.js';
import { C, DEFS, isEarth, under, isShared, groundOf } from './art.js';
import { makeGlide, twoFinger } from './glide.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** พิมพ์อยู่ในช่องข้อความ ปุ่ม Space ต้องเป็นเว้นวรรคตามปกติ */
export const typing = t => !!t && (t.tagName === 'TEXTAREA' || t.isContentEditable || (t.tagName === 'INPUT' && !/^(checkbox|radio|button|range)$/.test(t.type)));

/** เลือกว่าจะดูหลังคาแบบไหน */
export const roofPick = (act, now) => `<div class="rf" role="group" aria-label="หลังคา"><span>หลังคา</span>${[['see', 'โปร่ง'], ['full', 'ทึบ'], ['off', 'ซ่อน']].map(([k, t]) => `<button type="button" data-act="${act}" data-v="roof|${k}" aria-pressed="${now === k}">${t}</button>`).join('')}</div>`;

export function makeViewer(getDoc) {
  let V = null, id = '', fid = '', ghost = false, full = false, roof = 'see', box, svg, W = 1, H = 1, space = false, last = null, glide;
  const list = d => { const L = d.floors.filter(f => drawn(d, f)); return L.length ? L : []; };
  const floor = () => { const d = getDoc(); if (id !== d.id) { id = d.id; fid = ''; V = null; ghost = false; } return d.floors.find(f => f.id === fid && drawn(d, f)) || front(d) || groundOf(d); };
  const refOf = f => { const d = getDoc(), i = d.floors.indexOf(f); return f.b ? d.floors[i + 1] : i > 0 && !d.floors[i - 1].b ? d.floors[i - 1] : null; };
  const b = (v, t, x = '') => `<button type="button" data-act="view" data-v="${v}" ${x}>${t}</button>`;
  function html() {
    const d = getDoc(), f = floor(), ref = refOf(f);
    return `<div class="plan view solo${full ? ' full' : ''}"><div class="pbar"><div class="floors" role="group" aria-label="ชั้น">${list(d).map(x => b('floor|' + x.id, esc(x.name), `aria-pressed="${x === f}"${x.b ? ' class="dug"' : ''}`)).join('')}</div>
      ${ref && drawn(d, ref) ? `<button type="button" class="tog" data-act="view" data-v="ghost" role="switch" aria-checked="${ghost}"><i></i>เห็นชั้น${f.b ? 'บน' : 'ล่าง'}</button>` : ''}${hasRoof(d) ? roofPick('view', roof) : ''}
      <div class="right"><div class="bg2">${b('out', '−', 'aria-label="ซูมออก"')}${b('in', '+', 'aria-label="ซูมเข้า"')}${b('fit', 'พอดีจอ')}${b('full', full ? 'ย่อกลับ' : 'เต็มจอ')}</div></div></div>
      <div class="big" id="look" tabindex="0" role="group" aria-label="ผัง ${esc(f.name)} ลากเพื่อเลื่อน ใช้ล้อเมาส์เพื่อซูม"></div></div>`;
  }
  function fit() { const q = frameOf(getDoc()), w = q[2] - q[0], h = q[3] - q[1], z = Math.min(56, Math.max(2.5, Math.min(W / w, H / h))); V = { z, x: (q[0] + q[2]) / 2 - W / z / 2, y: (q[1] + q[3]) / 2 - H / z / 2 }; }
  const look = () => glide.move();
  function zoom(k, px = W / 2, py = H / 2) { const z = Math.min(90, Math.max(2.5, V.z * k)); V.x += px / V.z - px / z; V.y += py / V.z - py / z; V.z = z; look(); }
  function wire() {
    box = document.querySelector('#look'); if (!box) return;
    const d = getDoc(), f = floor(), dark = isEarth(d, f), ref = refOf(f), on = ghost && ref; W = box.clientWidth; H = box.clientHeight;
    const q = frameOf(d), at4 = `x="${q[0] * C}" y="${q[1] * C}" width="${(q[2] - q[0]) * C}" height="${(q[3] - q[1]) * C}"`; // นอกแผ่นผังเป็นพื้นโต๊ะ ไม่ใช่ตาราง
    box.innerHTML = `<svg role="img" aria-label="ผัง ${esc(f.name)}">${DEFS}<clipPath id="vsheet"><rect ${at4}/></clipPath><rect ${at4} fill="${dark ? 'url(#earth)' : PAPER}"/><rect ${at4} fill="url(#grid)" opacity="${dark ? 0.3 : 1}"/><g clip-path="url(#vsheet)">${on && !f.b && !ref.b ? `<g opacity=".3">${under((ref.art || []).filter(a => (a.k === 'g' || a.k === 'c') && !isShared(a)))}</g>` : ''}${content(d, f, { roof })}${on ? blueprint(d, ref, { dark }) : ''}</g></svg>`;
    svg = box.firstChild; if (!V || V.w !== W || V.h !== H) { fit(); V.w = W; V.h = H; } glide = makeGlide([svg], () => V, W, H); glide.settle(); twoFinger(box, !full);
    const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, ptr = new Map(); let from = null; last = null;
    const slide = (a, q) => { V.x -= (q[0] - a[0]) / V.z; V.y -= (q[1] - a[1]) / V.z; };
    box.onpointerdown = e => { if (e.button > 1) return; e.preventDefault(); box.focus({ preventScroll: true }); box.setPointerCapture(e.pointerId); ptr.set(e.pointerId, at(e)); from = ptr.size === 1 ? { ...V } : null; box.classList.add('grab'); };
    box.onpointermove = e => {
      const q = at(e), a = ptr.get(e.pointerId);
      if (!a) { if (space && last) { slide(last, q); look(); } last = q; return; }
      last = q;
      if (ptr.size === 2) { const o = [...ptr].find(p => p[0] !== e.pointerId)[1], was = Math.hypot(a[0] - o[0], a[1] - o[1]), now = Math.hypot(q[0] - o[0], q[1] - o[1]); slide([(a[0] + o[0]) / 2, (a[1] + o[1]) / 2], [(q[0] + o[0]) / 2, (q[1] + o[1]) / 2]); zoom(now / Math.max(1, was), (q[0] + o[0]) / 2, (q[1] + o[1]) / 2); } else { slide(a, q); look(); }
      ptr.set(e.pointerId, q);
    };
    box.onpointerup = box.onpointercancel = e => { if (e.type === 'pointercancel' && from && ptr.size === 1) { V.x = from.x; V.y = from.y; look(); } /* นิ้วนี้เลื่อนหน้าเว็บ ผังอยู่ที่เดิม */ ptr.delete(e.pointerId); if (!ptr.size) box.classList.remove('grab'); };
    box.onpointerleave = () => { last = null; };
    box.onwheel = e => { e.preventDefault(); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * 0.004), ...at(e)); };
    box.onkeydown = e => { const m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (m) { e.preventDefault(); slide([0, 0], m); look(); } else if (e.key === '+' || e.key === '=') zoom(1.35); else if (e.key === '-') zoom(1 / 1.35); };
  }
  const redraw = () => { const p = document.querySelector('.plan.solo'); if (!p) return; const key = document.activeElement?.dataset?.v; p.outerHTML = html(); wire(); if (key) document.querySelector(`.plan.solo [data-v="${key}"]`)?.focus({ preventScroll: true }); };
  const setFull = v => { full = v; document.body.classList.toggle('nofull', v); };
  function act(v) {
    const [k, x] = v.split('|');
    if (k === 'in' || k === 'out') return zoom(k === 'in' ? 1.35 : 1 / 1.35);
    if (k === 'fit') { fit(); return look(); }
    if (k === 'floor') fid = x; else if (k === 'roof') roof = x; else if (k === 'ghost') ghost = !ghost; else if (k === 'full') { setFull(!full); V = null; }
    redraw();
  }
  addEventListener('keydown', e => {
    if (!document.querySelector('#look')) return;
    if (e.key === 'Escape' && full && !document.querySelector('dialog[open]')) return act('full');
    if (e.code === 'Space' && !typing(e.target) && document.querySelector('#look:hover')) { e.preventDefault(); space = true; box.classList.add('grab'); }
  });
  addEventListener('keyup', e => { if (e.code === 'Space' && space) { e.preventDefault(); space = false; box?.classList.remove('grab'); } });
  addEventListener('blur', () => { space = false; });
  return { html, wire, act, leave: () => { if (full) setFull(false); } };
}
