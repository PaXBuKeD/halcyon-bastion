// เมนูเลือกของใน Order: ค้นหา กรอง แล้วเติมราคา Rarity และจำนวนวันให้เอง
import { GEAR, TOOL, MAGIC, BASES, SPELLS } from './items.js';
import { CRAFT } from './rooms.js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CATS = { w: 'อาวุธ', a: 'เกราะ', m: 'กระสุน', g: 'ของใช้', t: 'Tool และเครื่องดนตรี', f: 'Spellcasting Focus', o: 'อาหาร', d: 'สินค้าค้าขาย', n: 'สัตว์', h: 'ยานพาหนะ' };
const RAR = { c: ['common', 'Common'], u: ['uncommon', 'Uncommon'] }, LV = n => (n ? `Level ${n}` : 'Cantrip');
export const coin = cp => (cp % 100 === 0 ? `${(cp / 100).toLocaleString('en-US')} GP` : cp >= 100 ? `${(cp / 100).toLocaleString('en-US')} GP` : cp % 10 === 0 ? `${cp / 10} SP` : `${cp} CP`);
const gear = new Map(GEAR.map(g => [g[0], g])), magic = new Map(MAGIC.map(m => [m[0], m])), spells = new Map(SPELLS.map(s => [s[0], s]));
const letters = tools => Object.keys(TOOL).filter(k => tools.includes(TOOL[k])).join('');
const any = (a, b) => [...a].some(c => b.includes(c));

/** รายการที่เลือกได้ตาม pick / ctx = { opt: Tool ที่ห้องมี, level } */
export function choices(pick, { opt = [], level = 20 } = {}) {
  const [how, a, b] = pick.split(':');
  if (how === 'magic') return MAGIC.filter(m => a === '*' || m[2].includes(a));
  if (how === 'gear') { const L = a === '*' ? letters(opt) : a; return GEAR.filter(g => any(g[3], L)); }
  if (how === 'mount') return GEAR.filter(g => g[2] === 'n');
  if (how === 'spell') { const max = b === '4' && level >= 17 ? 8 : +b; return SPELLS.filter(s => s[1] <= max && any(s[2], a)); }
  return GEAR;
}
/** ค่าที่เติมลง Order เมื่อเลือกของชิ้นหนึ่ง */
export function fill(pick, name, base = '') {
  const how = pick.split(':')[0];
  if (how === 'magic') { const m = magic.get(name), g = gear.get(base); return { item: g ? `${name} (${base})` : name, r: RAR[m[1]][0], use: !!m[3], spell: !!m[4], base: g ? g[1] / 100 : 0 }; }
  if (how === 'spell') { const s = spells.get(name); return pick.endsWith(':3') ? { item: name, l: String(s[1]), mat: s[4] ? s[3] : 0 } : { sp: name }; }
  return { item: name, price: gear.get(name)[1] / 100 };
}
/* ตะกร้า: [{ n ชื่อ, q จำนวน, cp ราคาต่อชิ้น }] ↔ ข้อความ 'Rope ×2, Longsword' */
export const cartText = L => L.map(x => x.n + (x.q > 1 ? ` ×${x.q}` : '')).join(', ');
export const cartSum = L => L.reduce((n, x) => n + x.q * x.cp, 0) / 100;
export function parseCart(text) {
  const o = []; for (const t of String(text || '').split(', ')) { const m = /^(.*?)(?: ×(\d+))?$/.exec(t.trim()), g = gear.get(m[1]); if (g) o.push({ n: g[0], q: +(m[2] || 1), cp: g[1] }); else if (t.trim()) return null; }
  return o;
}
/** ของชิ้นนี้มาจากเมนู (ไม่ต้องแสดงช่องกรอกเอง) */
export function known(pick, item) {
  if (!item) return true; const how = pick.split(':')[0];
  if (how === 'cart') return !!parseCart(item);
  return how === 'magic' ? magic.has(item) || (/ \((.+)\)$/.test(item) && magic.has(item.replace(/ \([^()]*(\([^()]*\))?\)$/, ''))) : how === 'spell' ? spells.has(item) : gear.has(item);
}
/** บรรทัดอธิบายของที่เลือกแล้ว */
export function about(pick, v) {
  const item = v.item ?? v.sp, how = pick.split(':')[0]; if (!item) return '';
  if (how === 'magic') return [v.r === 'common' ? 'Common' : 'Uncommon', v.use && 'ใช้แล้วหมดไป', v.base && `ของพื้นฐาน ${coin(Math.round(v.base * 100))}`].filter(Boolean).join(' · ');
  if (how === 'spell') { const s = spells.get(item); return s ? [LV(s[1]), s[3] && `Material ${s[3].toLocaleString('en-US')} GP${s[4] ? '' : ' (ต้องมี แต่ไม่หมดไป)'}`].filter(Boolean).join(' · ') : ''; }
  return `ราคา ${coin(Math.round(v.price * 100))}`;
}

const TITLE = { magic: 'เลือก Magic Item', gear: 'เลือกของที่จะสร้าง', cart: 'เลือกสินค้า', mount: 'เลือกสัตว์', spell: 'เลือก Spell' };
/** ctx = { dlg, close, toast, done } / open({ line, field, opt, level, cap }) */
export function makePicker({ dlg, close, toast, done }) {
  let P = null;
  const how = () => P.pick.split(':')[0];
  const b = (v, t, cls = '', x = '') => `<button type="button" class="${cls}" data-act="pk" data-v="${esc(v)}" ${x}>${t}</button>`;
  const chips = (k, L) => (L.length > 1 ? `<div class="chips">${b(`${k}|`, 'ทั้งหมด', '', `aria-pressed="${!P[k]}"`)}${L.map(([v, t]) => b(`${k}|${v}`, esc(t), '', `aria-pressed="${P[k] === v}"`)).join('')}</div>` : '');
  const list = () => { const q = P.q.trim().toLowerCase(), h = how(); return choices(P.pick, P).filter(x => (!q || x[0].toLowerCase().includes(q) || (h === 'spell' && q.length > 1 && x[5].toLowerCase().startsWith(q))) && (!P.cat || (h === 'magic' ? x[1] === P.cat : h === 'spell' ? String(x[1]) === P.cat : h === 'gear' ? x[3].includes(P.cat) : x[2] === P.cat))); };
  const filters = () => {
    const h = how(), L = choices(P.pick, P); if (h === 'magic') return chips('cat', Object.entries(RAR).map(([k, r]) => [k, r[1]])); if (h === 'spell') return chips('cat', [...new Set(L.map(s => s[1]))].map(n => [String(n), LV(n)]));
    if (h === 'cart') return chips('cat', Object.entries(CATS)); const T = P.pick === 'gear:*' ? letters(P.opt) : ''; return chips('cat', [...T].map(k => [k, TOOL[k].replace(/ (Tools|Supplies)$/, '')]));
  };
  const row = x => {
    const h = how(); let mid = '', end = '';
    if (h === 'magic') { const c = CRAFT[RAR[x[1]][0]], k = x[3] ? 2 : 1, sc = x[0].startsWith('Spell Scroll'); mid = [RAR[x[1]][1], x[3] && 'ใช้แล้วหมดไป', x[4] && 'ร่าย Spell ได้', x[5] && BASES[x[5]].length > 1 && 'เลือกของพื้นฐานต่อ'].filter(Boolean).join(' · '); end = sc ? 'ตามกฎเขียน Scroll' : `${c.gp / k} GP`; }
    else if (h === 'spell') { mid = [LV(x[1]), x[3] && `Material ${x[3].toLocaleString('en-US')} GP${x[4] ? '' : ' (ไม่หมดไป)'}`].filter(Boolean).join(' · '); end = x[5]; } else { mid = h === 'gear' ? [...x[3]].map(k => TOOL[k]).join(' หรือ ') : CATS[x[2]]; end = coin(x[1]); }
    const inn = `<b>${esc(x[0])}</b><small>${esc(mid)}</small><em>${end}</em>`;
    if (h !== 'cart') return b(`go|${x[0]}`, inn, 'pk'); const c = P.cart.find(y => y.n === x[0]);
    return `<div class="pk${c ? ' on' : ''}">${inn}<span class="qty">${c ? b(`sub|${x[0]}`, '−', 'sm', `aria-label="ลด ${esc(x[0])}"`) + `<i>${c.q}</i>` : ''}${b(`add|${x[0]}`, '+', 'sm', `aria-label="เพิ่ม ${esc(x[0])}"`)}</span></div>`;
  };
  const LIST = () => { const L = P.base ? BASES[magic.get(P.base)[5]].map(n => gear.get(n)).filter(g => g[0].toLowerCase().includes(P.q.trim().toLowerCase())) : list(); return L.length ? L.map(g => (P.base ? b(`base|${g[0]}`, `<b>${esc(g[0])}</b><small>${CATS[g[2]]}</small><em>${coin(g[1])}</em>`, 'pk') : row(g))).join('') : `<p class="empty">ไม่เจอในรายการ${P.base ? '' : ' พิมพ์เองได้ด้านล่าง'}</p>`; };
  const FOOT = () => { if (how() !== 'cart') return ''; const s = cartSum(P.cart); return `<div class="basket"><span>${P.cart.length ? esc(cartText(P.cart)) : 'ยังไม่ได้เลือก'}</span><b${P.cap && s > P.cap ? ' class="over"' : ''}>${coin(Math.round(s * 100))}${P.cap ? ` / ${P.cap.toLocaleString('en-US')} GP` : ''}</b></div>`; };
  const note = () => (how() === 'spell' ? 'ตัวย่อด้านขวาคือหนังสือที่ใช้ ค้นด้วยตัวย่อได้ เช่น GH' : how() === 'mount' ? 'DM กำหนดว่ามีสัตว์อะไรขาย' : P.pick === 'gear:*' ? 'แสดงเฉพาะของที่ใช้ Tool ในห้องนี้' : '');
  function draw() {
    const h = how(), keep = document.querySelector('#dlg .plist')?.scrollTop || 0;
    dlg(`<div class="pick"><h2>${P.base ? esc(P.base) + ': เลือกของพื้นฐาน' : TITLE[h]}</h2><p class="mut">${P.base ? 'ราคาของพื้นฐานจ่ายเต็มเพิ่มจากค่าสร้าง (R05)' : note()}</p><input type="search" data-pk placeholder="ค้นหาชื่อ" aria-label="ค้นหาชื่อ" value="${esc(P.q)}">${P.base ? '' : filters()}
      <div class="plist">${LIST()}</div><div id="pkfoot">${FOOT()}</div>
      ${P.base ? '' : `<form class="own" data-act="pk-own"><input name="n" maxlength="100" required placeholder="ของที่ไม่มีในรายการ" aria-label="ชื่อของที่ไม่มีในรายการ">${h === 'cart' ? '<input name="p" type="number" min="0" step="0.01" required placeholder="ราคา GP" aria-label="ราคา GP">' : ''}<button class="sm">${h === 'cart' ? 'ใส่' : 'ใช้ชื่อนี้'}</button></form>`}
      <div class="row end">${P.base ? b('back|', 'กลับ', 'ghost') : '<button type="button" class="ghost" data-act="close">ยกเลิก</button>'}${h === 'cart' ? b('ok|', 'ใช้รายการนี้', 'main') : ''}</div></div>`);
    const l = document.querySelector('#dlg .plist'); if (l) l.scrollTop = P.top ? 0 : keep; P.top = false;
  }
  const finish = (v, own) => { const { line, k } = P; close(); done(line, k === 'sp' && 'item' in v ? { sp: v.item } : v, own); };
  const bump = (n, d, cp) => { const c = P.cart.find(x => x.n === n); if (c) { c.q += d; if (c.q < 1) P.cart = P.cart.filter(x => x !== c); } else if (d > 0) P.cart.push({ n, q: d, cp: cp ?? gear.get(n)[1] }); };
  return {
    open(o) { P = { q: '', cat: '', base: '', cart: [], opt: [], ...o, top: true }; if (o.cart) P.cart = o.cart.map(x => ({ ...x })); draw(); },
    act(v) {
      const i = v.indexOf('|'), a = v.slice(0, i), x = v.slice(i + 1);
      if (a === 'cat') { P.cat = P.cat === x ? '' : x; P.top = true; return draw(); } if (a === 'back') { P.base = ''; P.q = ''; return draw(); }
      if (a === 'add' || a === 'sub') { bump(x, a === 'add' ? 1 : -1); return draw(); }
      if (a === 'base') return finish(fill(P.pick, P.base, x));
      if (a === 'ok') { if (!P.cart.length) return toast('ยังไม่ได้เลือกสินค้า', true); const t = cartText(P.cart); if (t.length > 400) return toast('รายการยาวเกินไป แบ่งเป็น 2 Order', true); const { cart } = P; return finish({ item: t, price: cartSum(cart), cart }); }
      if (a === 'go') { const m = how() === 'magic' && magic.get(x), B = m && m[5] ? BASES[m[5]] : []; if (B.length > 1) { P.base = x; P.q = ''; P.top = true; return draw(); } finish(fill(P.pick, x, B[0])); }
    },
    own(q) { const n = String(q.get('n')).trim().replace(/, /g, ' '); if (!n) return; if (how() === 'cart') { bump(n, 1, Math.round(+q.get('p') * 100) || 0); return draw(); } finish({ item: n }, true); },
    search(t) { P.q = t; document.querySelector('#dlg .plist').innerHTML = LIST(); },
  };
}
