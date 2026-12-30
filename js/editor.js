// แท็บผัง: กระดานที่เลื่อนและซูมได้ เครื่องมือห้อง และเครื่องมือวาดฟรี
import { merge } from './merge.js';
import { DECOR, isFlat } from './stamps.js';
import { TILES, layTile, setTx, tileMap, trimTiles } from './tiles.js';
import { ROOM } from './rooms.js';
import * as R from './rules.js';
import { content, blueprint, used, frameOf, hue, hasRoof, isTop, seenAbove, PAPER } from './plan.js';
import * as L from './layout.js';
import { cellsOf, landMap, paintLand, strokeCells, floodLand, snapFree, toRuns, fitLand } from './land.js';
import { isOpen, snapOpen, besideOf, clash, loose, onLine } from './open.js';
import { typing, roofPick } from './viewer.js';
import { makeGlide, twoFinger } from './glide.js';
import { openFloor, bucket, patch, footprint, built, slabs } from './floor.js';
import { ROOFS, ROOFING, roofSvg } from './roof.js';
import { arrange, loops, STYLES, stylesFor } from './arrange.js';
import { scenery, LANDS, landsFor, landOf, aground, craftOf, FEATS } from './scene.js';
import { C, U, DEFS, LINES, FILLS, fillUrl, GROUND, STAMPS, OPEN, openSvg, PLANTS, SHAPES, shapePts, SURFACE, UNDER, boxOf, hits, thin, pairs, under, over, isShared, isEarth, baseOf, groundOf, sharedFor } from './art.js';

const INKY = '#1b3038';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// 10 โหมดบนแถบซ้าย เรียงตามลำดับที่ใช้จริง (กดเลข 1-9 และ 0 ได้) [รหัส, ชื่อ, ไอคอน, [[เครื่องมือ, ชื่อ, วิธีใช้]]]
const MODES = [
  ['select', 'เลือก', '<path d="M5 3l14 8-6 2-3 6z"/>', [['move', '', 'แตะห้อง บันได หรือภาพวาดเพื่อเลือก แล้วลากเพื่อย้าย ลากที่ว่างเพื่อเลื่อนผัง']]],
  ['room', 'ห้อง', '<path d="M4 4h16v16H4zM4 12h7M14 12h6M11 4v8M14 20v-5"/>', [['arr', 'จัดให้ทั้งหลัง', 'เลือกรูปแบบแล้วกดจัด เว็บเรียงห้องที่เลือกไว้ทุกห้อง ใส่ทางเดิน บันได ประตู และของในห้องให้ ไม่ชอบก็กดซ้ำได้'], ['draw', 'วางเอง', 'กด "วาง" ให้เว็บวางให้ หรือเลือกห้องแล้วลากบนผังเพื่อวาดรูปห้องเอง']]],
  ['floor', 'พื้น', '<path d="M3 7l9-4 9 4-9 4zM3 7v5l9 4 9-4V7M3 12v5l9 4 9-4v-5"/>', [['hall', '', 'ปูทางเดิน ลานบ้าน หรือระเบียงได้ทุกที่ ไม่มีผนังติดมา แตะ Basic Facility เพื่อเปลี่ยนลายพื้นห้อง']]],
  ['build', 'ผนัง', '<path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>', [['line', 'เส้นตรง', 'ลากทีละเส้น ลากต่อจากปลายเดิมเพื่อต่อเส้น กลับมาจุดเริ่มเพื่อปิดรูป'], ['shape', 'รูปทรง', 'เลือกทรงแล้วลากให้ได้ขนาด เลือก "ไม่มีเส้น" ถ้าอยากได้แต่พื้น'], ['pen', 'วาดมือ', 'วาดเส้นโค้งได้อิสระ วาดกลับมาจุดเริ่มเพื่อปิดรูป'], ['wall', 'กำแพงป้องกัน (GP)', 'กำแพงใหญ่ตามกฎ R06 ช่องละ 250 GP และ 10 วัน ส่วนผนังบ้านทั่วไปใช้ 3 แบบแรกซึ่งฟรี']]],
  ['open', 'ประตู/หน้าต่าง', '<path d="M3 21h18M6 21V4h9v17M12 12v1M18 8v5M15 8h6v5h-6"/>', [['door', '', 'เลือกแบบและขนาด แล้วเลื่อนไปใกล้ผนัง จะดูดเข้าขอบให้เอง แตะเพื่อวาง']]],
  ['part', 'บันได', '<path d="M4 20h4v-4h4v-4h4V8h4V4"/>', [['stair', '', 'เลือกทิศที่เดินขึ้น แล้วลากวาง แตะบันไดเดิมเพื่อหมุน']]],
  ['roof', 'หลังคา', '<path d="M2 13L12 4l10 9M5 11v9h14v-9M9 20v-5h6v5"/>', [['roof', '', 'เลือกทรงและวัสดุ แล้วลากคลุมส่วนที่ต้องการ แตะหลังคาเดิมเพื่อแก้']]],
  ['decor', 'ตกแต่ง', '<path d="M5 12V8a3 3 0 013-3h8a3 3 0 013 3v4M3 12a2 2 0 014 0v3h10v-3a2 2 0 014 0v6H3zM6 18v2M18 18v2"/>', [['stamp', 'ของตกแต่ง', 'แตะเพื่อวาง ต้นไม้และหินลากเพื่อโรยเป็นแนวได้'], ['text', 'ข้อความ', 'แตะจุดที่ต้องการแล้วพิมพ์']]],
  ['ground', 'ภูมิประเทศ', '<path d="M3 17q3-3 6 0t6 0 6 0M3 21q3-3 6 0t6 0 6 0M12 13V9M12 3l5 7H7z"/>', [['scene', 'สุ่มให้', 'เลือกลักษณะที่ดิน แล้วกดสุ่มจนกว่าจะถูกใจ เลิกทำได้ทุกครั้ง'], ['ground', 'ระบายเอง', 'ลากเพื่อระบายน้ำ หญ้า ป่า หรือถนน ระบายชนิดใหม่ทับของเดิมได้เลย']]],
  ['erase', 'ลบ', '<path d="M8 20h12M5 15l9-10 6 5-9 10H8z"/>', [['erase', '', 'แตะเพื่อลบทีละชิ้น หรือลากกรอบเพื่อลบทุกอย่างในกรอบ']]],
];
const modeOf = t => MODES.find(m => m[3].some(x => x[0] === t)) || MODES[0];
const DIRS = [['n', '↑ บน'], ['s', '↓ ล่าง'], ['w', '← ซ้าย'], ['e', '→ ขวา'], ['c', 'บันไดเวียน']];
const LENS = [['5', 'ครึ่งช่อง'], ['10', '1 ช่อง'], ['20', '2 ช่อง'], ['30', '3 ช่อง'], ['40', '4 ช่อง']];
const SIZES = [['0.6', 'เล็ก'], ['1', 'กลาง'], ['1.6', 'ใหญ่'], ['2.6', 'ใหญ่มาก']];

/** ctx = { S, me, own, who, toast, refresh, askText, peers, onPoint } peers() = คนอื่นที่อยู่ในผัง, onPoint = เมาส์ของเรา
    own(r) = แก้บนผังได้ไหม: ห้องของทุกคนในฐานแก้ได้ กำแพงป้องกัน (เสียเงิน) เฉพาะของตัวเอง */
export function makeEditor({ S, me, own, who, toast, refresh, askText, peers = () => ({ at: [], rooms: [] }), onPoint = () => {} }) {
  const E = S.ed = { view: null, vfor: '', art: '', full: false, dir: 'n', line: 'wall', fill: '', shape: 'rect', ground: 'grass', brush: '2', stamp: 'tree', size: '1', open: 'door', lens: {}, hinge: 0, snap: true, ghost: { up: true, base: false, below: true }, only: {}, last: {}, st: '', link: '', space: false, undo: [], redo: [], style: '', high: '0', fur: true, wild: null, land: '', feats: null, trees: '2', room: '10', keep: null, whose: 'all', tile: '', cat: '', srot: 0, ssnap: false, how: 'rect', pave: '1', rshape: 'gable', rmat: 'red', rdir: '0', roof: 'see' };
  const shared = () => S.d.members.length > 1, isMine = r => r.o === me(), pool = r => own(r) && (E.whose === 'all' || !shared() || isMine(r)); // pool = ห้องที่จัดทั้งหลังแตะ
  let holding = false, last0 = null;
  const floor = () => S.d.floors.find(f => f.id === S.floor) || groundOf(S.d);
  const find = id => S.d.specials.find(r => r.id === id) || S.d.basics.find(r => r.id === id);
  const capOf = r => R.SIZE[r.key ? R.sizeOf(r) : r.size].cells;
  const rooms = () => [...S.d.specials, ...S.d.basics];
  const art = () => floor().art || (floor().art = []);
  const earth = () => isEarth(S.d, floor());
  const seen = () => [...sharedFor(S.d, floor()), ...art()];
  const picked = () => seen().find(a => a.id === E.art);
  const homeOf = a => S.d.floors.find(f => (f.art || []).includes(a));
  /** ชั้นที่ใช้เทียบ: ใต้ดินเทียบกับชั้นข้างบน ชั้นอื่นเทียบกับชั้นข้างล่าง */
  const refOf = f => S.d.floors[S.d.floors.indexOf(f) + (f.b ? 1 : -1)];
  const gkey = f => (f.b ? 'below' : f === groundOf(S.d) ? 'base' : 'up');
  const mats = () => (earth() ? UNDER : SURFACE).map(k => [k, GROUND[k][0]]);
  const decor = () => (earth() ? [DECOR.at(-1), ...DECOR.slice(0, -1)] : DECOR);
  const catNow = () => (decor().some(d => d[0] === E.cat) ? E.cat : decor()[0][0]);
  /* ติ๊ก "เฉพาะชั้นนี้": จำแยกตามหมวด ค่าเริ่มต้น พื้นที่กับธรรมชาติตามไปทุกชั้น ของในบ้านอยู่เฉพาะชั้น */
  const kindNow = () => (S.tool === 'ground' ? 'g' : S.tool === 'text' ? 't' : DECOR.find(g => g[1].split(' ').includes(E.stamp))[0]);
  const onlyKey = () => (earth() ? 'u|' : 's|') + kindNow();
  const only = () => E.only[onlyKey()] ?? (earth() || !['g', 'ธรรมชาติ', 'สวนและลาน'].includes(kindNow()));
  const onlyBox = (k, v) => `<label class="chk only"><input type="checkbox" data-ed="${k}" ${v ? 'checked' : ''}> เฉพาะชั้นนี้<small>${v ? 'ไม่ตามไปชั้นอื่น' : earth() ? 'ตามไปทุกชั้นใต้ดิน' : S.d.kind === 'mobile' ? 'ตามไปทุกชั้น' : 'ตามไปทุกชั้นบนดิน'}</small></label>`;
  /** ของที่ตามไปทุกชั้นต้องเก็บไว้ที่ชั้นหลักเสมอ */
  function settle() { for (const f of S.d.floors) { const h = baseOf(S.d, f); if (h === f || !f.art?.some(isShared)) continue; h.art = [...(h.art || []), ...f.art.filter(isShared)]; f.art = f.art.filter(a => !isShared(a)); } }

  /* ---------- เลิกทำ / ทำซ้ำ ---------- */
  const snap = () => JSON.stringify({ floors: S.d.floors, walls: S.d.walls, at: rooms().filter(own).map(r => [r.id, r.f, r.cells, r.tx || '']) });
  const restore = j => { const o = JSON.parse(j); S.d.floors = o.floors; S.d.walls = o.walls; for (const [id, f, cells, tx] of o.at) { const r = find(id); if (r) { if (!r.key) setTx(r, tx); r.f = f; r.cells = cells.slice(0, capOf(r)); } } if (!S.d.floors.some(f => f.id === S.floor)) S.floor = groundOf(S.d).id; E.art = ''; };
  function commit(fn) {
    const b = snap(), g = groundOf(S.d), had = frameOf(S.d), own4 = g.fr, r = fn(); tidy();
    { const h = groundOf(S.d); if (!own4 && !h.fr) h.fr = had; h.fr = frameOf(S.d); } // ของที่วางนอกแผ่นทำให้แผ่นขยายตาม
    if (snap() !== b) { E.undo.push(b); if (E.undo.length > 60) E.undo.shift(); E.redo = []; }
    refresh(); return r;
  }
  const step = (a, b) => { if (!a.length) return; b.push(snap()); restore(a.pop()); refresh(); };
  /** เอาประตูหน้าต่างที่ติดขอบห้องแต่ขอบนั้นไม่มีแล้วออก */
  function tidy() {
    for (const f of S.d.floors) {
      trimTiles(f); const x = new Set(loose(S.d, f)); if (x.size) f.art = f.art.filter(a => !x.has(a));
    }
  }
  const clean = (f, cs) => { const x = new Set(cs); f.halls = f.halls.filter(c => !x.has(c)); f.stairs = f.stairs.filter(c => !x.has(c.split(',', 2).join(','))); };

  /* ---------- หน้าจอ ---------- */
  const names = o => Object.entries(o).map(([k, x]) => [k, x[0]]);
  const chips = (title, act, list, v) => `<div class="grp">${title ? `<h4>${title}</h4>` : ''}<div class="chips">${list.map(([k, t]) => `<button type="button" data-act="ed" data-v="${act}|${k}" aria-pressed="${String(v) === String(k)}">${esc(t)}</button>`).join('')}</div></div>`;
  const b = (act, t, cls = '', x = '') => `<button type="button" class="${cls}" data-act="${act}" ${x}>${t}</button>`;
  const does = list => `<div class="chips">${list.map(([k, l, c]) => b('ed', l, c || '', `data-v="sel|${k}"`)).join('')}</div>`;
  const nameOf = L.nameOf, artName = a => (a.k === 's' ? (OPEN[a.m] || STAMPS[a.m])?.[0] : a.k === 'g' ? GROUND[a.m]?.[0] : a.k === 't' ? 'ข้อความ' : a.k === 'r' ? `หลังคา${ROOFS[a.y][0]}` : a.m === 'none' ? 'พื้นรูปทรง' : a.z ? 'ห้องหรือรูปทรง' : 'ผนัง') || '';
  const swatch = () => `<div class="grp"><h4>ชนิด</h4><div class="sw">${mats().map(([k, n]) => `<button type="button" data-act="ed" data-v="ground|${k}" aria-pressed="${E.ground === k}"><svg viewBox="0 0 56 40" aria-hidden="true">${k === 'rail' ? `<rect width="56" height="40" fill="${PAPER}"/>${under([{ k: 'g', m: 'rail', p: [-10, 7, 40, 7], w: 10 }])}` : `<rect width="56" height="40" fill="url(#g-${k})"/>`}</svg>${n}</button>`).join('')}<button type="button" data-act="ed" data-v="ground|none" aria-pressed="${E.ground === 'none'}"><svg viewBox="0 0 56 40" aria-hidden="true"><rect width="56" height="40" fill="${PAPER}"/><path d="M18 10l20 20M38 10L18 30" stroke="#cf5656" stroke-width="4" stroke-linecap="round"/></svg>ลบ</button></div></div>`;
  const tiles = (title, act = 'tile', now = E.tile, none = 'พื้นเรียบ') => `<div class="grp">${title ? `<h4>${title}</h4>` : ''}<div class="sw">${[['', none], ...Object.entries(TILES).map(([k, t]) => [k, t[0]])].map(([k, n]) => `<button type="button" data-act="ed" data-v="${act}|${k}" aria-pressed="${now === k}"><svg viewBox="0 0 84 60" aria-hidden="true"><rect width="84" height="60" fill="${k ? `url(#t-${k})` : '#cfd9d2'}"/></svg>${n}</button>`).join('')}</div></div>`;
  const roomTiles = r => (r && !r.key && own(r) ? `${tiles('ลายพื้นห้อง', 'rtile', r.tx || '', 'สีปกติ')}<div class="stack">${b('ed', 'ใช้ลายนี้กับทุก Basic Facility ในชั้นนี้', 'sm', 'data-v="rtileall|"')}</div>` : '');
  /** พื้นของรูปทรง ลายเดียวกับโหมดพื้น */
  const FL = ['', 'plain', ...Object.keys(TILES).map(k => 't' + k), 'metal', 'canvas'], fillName = k => (k[0] === 't' && TILES[k.slice(1)] ? TILES[k.slice(1)][0] : FILLS[k][0]);
  const fills = (act, now) => `<div class="grp"><h4>พื้นข้างใน</h4><div class="sw">${[...FL, ...(['wood', 'stone'].includes(now) ? [now] : [])].map(k => `<button type="button" data-act="ed" data-v="${act}|${k}" aria-pressed="${now === k}"><svg viewBox="0 0 84 60" aria-hidden="true">${k ? `<rect width="84" height="60" fill="${fillUrl(k)}"/>` : '<rect width="84" height="60" fill="#e4ebe6"/><path d="M26 14l32 32M58 14L26 46" stroke="#cf5656" stroke-width="6" stroke-linecap="round"/>'}</svg>${fillName(k)}${['wood', 'stone'].includes(k) ? ' (แบบเดิม)' : ''}</button>`).join('')}</div></div>`;
  const lineNow = () => (E.line === 'none' && S.tool !== 'shape' ? 'wall' : E.line), lineList = z => names(LINES).filter(x => z || x[0] !== 'none');
  const roofIcon = (y, m, r = 0) => `<svg viewBox="0 0 84 60" aria-hidden="true">${roofSvg({ m, y, r, p: ['cone', 'dome'].includes(y) ? [6, 2, 24, 20] : [1.5, 2, 28.5, 19.5] })}</svg>`;
  const roofShapes = (act, now, m) => `<div class="grp"><h4>ทรง</h4><div class="stamps rfs">${Object.keys(ROOFS).map(k => `<button type="button" data-act="ed" data-v="${act}|${k}" aria-pressed="${now === k}">${roofIcon(k, m)}<span>${ROOFS[k][0]}</span></button>`).join('')}</div></div>`;
  const roofMats = (act, now) => `<div class="grp"><h4>วัสดุ</h4><div class="sw">${Object.keys(ROOFING).map(k => `<button type="button" data-act="ed" data-v="${act}|${k}" aria-pressed="${now === k}"><svg viewBox="0 0 84 60" aria-hidden="true"><rect width="84" height="60" fill="${PAPER}"/><rect width="84" height="60" fill="url(#r-${k})"/></svg>${ROOFING[k][0]}</button>`).join('')}</div></div>`;
  const SLOPE = [['0', '↓ ล่าง'], ['180', '↑ บน'], ['90', '← ซ้าย'], ['270', '→ ขวา']];
  const olen = () => +(E.lens[E.open] || OPEN[E.open][2]);
  const openPick = (act, v) => [['d', 'ประตู'], ['w', 'หน้าต่าง']].map(([g, n]) => `<div class="grp"><h4>${n}</h4><div class="stamps">${Object.keys(OPEN).filter(k => OPEN[k][1] === g).map(k => `<button type="button" data-act="ed" data-v="${act}|${k}" aria-pressed="${v === k}"><svg viewBox="-20 ${k === 'door' ? -29 : -18} 40 ${k === 'door' ? 38 : 30}" aria-hidden="true"><path d="M-20 0H20" stroke="#33464d" stroke-width="7"/>${openSvg({ m: k, p: [0, 0], w: 10 })}</svg><span>${OPEN[k][0]}</span></button>`).join('')}</div></div>`).join('');
  function roomList() {
    const d = S.d, f = floor(), row = r => {
      const n = r.cells.length, x = r.key && ROOM[r.key].noplan;
      return `<div class="pr${S.sel === r.id ? ' on' : ''}" style="--k:${hue(r)}"><button data-act="sel" data-v="${r.id}" aria-pressed="${S.sel === r.id}" ${x ? 'disabled' : ''}><b>${esc(nameOf(r))}</b><span>${x ? 'ไม่กินพื้นที่' : n ? `${n}/${capOf(r)} ช่อง${r.f !== f.id ? ` · ${esc(d.floors.find(y => y.id === r.f)?.name || '')}` : ''}` : `ยังไม่ได้วาง · ${capOf(r)} ช่อง`}${shared() && !isMine(r) ? ` · ของ ${esc(who(r.o)?.char || '')}` : ''}</span></button>${x ? '' : n ? b('ed', 'เก็บ', 'ghost sm', `data-v="unplace|${r.id}" title="เอาออกจากผัง"`) : b('ed', 'วาง', 'main sm', `data-v="auto|${r.id}" title="วางเป็นสี่เหลี่ยมในที่ว่างกลางจอ"`)}</div>`;
    };
    const L = rooms().filter(own).sort((a, b) => isMine(b) - isMine(a));
    return L.length ? L.map(row).join('') : `<p class="mut">ยังไม่มีห้อง ${b('tab', 'ไปเลือกห้อง', 'sm', 'data-v="rooms"')}</p>`;
  }
  /** ให้ชั้นบนมองเห็นห้องเหล่านี้หรือไม่ */
  const setUp = (ids, on, more) => commit(() => { more?.(); for (const g of S.d.floors) if (g.up) { g.up = g.up.filter(x => !ids.includes(x)); if (!g.up.length) delete g.up; } if (on) for (const id of ids) { const g = S.d.floors.find(x => x.id === find(id).f); if (g) (g.up = g.up || []).push(id); } });
  const tick = (k, v, t) => `<label class="chk"><input type="checkbox" data-ed="${k}" ${v ? 'checked' : ''}> ${t}</label>`;
  const styleNow = () => { const L2 = stylesFor(S.d.kind); return L2.includes(E.style) ? E.style : L2[0]; };
  /** พื้นที่ที่ผู้เล่นวาดเองหรือมีอยู่ก่อนเปิดหน้านี้ (E.made = ลายพื้นที่ที่เพิ่งสุ่ม) */
  const landKey = h => JSON.stringify((h.art || []).filter(a => a.k === 'c' && (isShared(a) || h.b)).map(a => [a.m, a.p])), mine4 = () => { const h = earth() ? floor() : groundOf(S.d), k = landKey(h); return k !== '[]' && k !== E.made; };
  const keep = () => E.keep ?? mine4(), wild = () => E.wild ?? !mine4();
  const sceneNow = () => { const L2 = landsFor(S.d, floor()), q = landOf(S.d, floor()), type = L2.includes(E.land) ? E.land : q.type; return { type, feats: E.feats || q.feats }; };
  const seedNow = () => crypto.getRandomValues(new Uint32Array(1))[0];
  /** บันไดที่วางใหม่เชื่อมกับชั้นไหน [ค่าตอนนี้, ตัวเลือก] */
  const linkTo = () => { const i = S.d.floors.indexOf(floor()), up = S.d.floors[i + 1], dn = S.d.floors[i - 1], o = [up && ['up', '↑ ' + up.name], dn && ['down', '↓ ' + dn.name], ['none', 'เฉพาะชั้นนี้']].filter(Boolean); return [o.some(x => x[0] === E.link) ? E.link : o[0][0], o]; };
  const GMODE = [['1', '1 ช่อง'], ['2', '2 ช่อง'], ['4', '4 ช่อง'], ['rect', 'ลากกรอบ'], ['fill', 'ถมทั้งบริเวณ']];
  const HOW = [['rect', 'ลากกรอบ'], ['1', 'แปรง 1 ช่อง'], ['2', '2 ช่อง'], ['4', '4 ช่อง'], ['fill', 'เทเต็มบริเวณ']];
  /** แผงขวา: แสดงเฉพาะสิ่งที่เกี่ยวกับโหมดตอนนี้ */
  function panel() {
    const t = S.tool, m = modeOf(t), tool = m[3].find(x => x[0] === t), a = picked(), f = floor(), ref = refOf(f), sel = find(S.sel), subs = m[3].filter(x => x[0] !== 'wall' || (S.d.kind !== 'mobile' && !f.b));
    const sn = `<label class="chk"><input type="checkbox" data-ed="snap" ${E.snap ? 'checked' : ''}> ดูดเข้าตาราง</label>`, size = () => chips('ขนาด', 'size', SIZES, E.size);
    let o = '';
    if (t === 'move' && a && isOpen(a)) return `<h3>${esc(artName(a))}</h3><p class="hint">ลากหรือกดลูกศรเพื่อเลื่อนไปตามผนัง ลากไปผนังอื่นได้</p>${chips('ขนาด', 'olen2', LENS, a.w)}<div class="grp chips">${b('ed', 'สลับด้านที่เปิด', '', 'data-v="oturn|side"')}${b('ed', 'สลับบานพับ', '', 'data-v="oturn|hinge"')}${b('ed', 'ลบ', 'danger', 'data-v="sel|del"')}</div>${openPick('open2', a.m)}`;
    if (t === 'move' && a && a.k === 'r') return `<h3>${esc(artName(a))}</h3><p class="hint">ลากเพื่อย้าย ลากมุมสีฟ้าเพื่อปรับขนาด ตกแต่งอย่างเดียว ไม่คิดเงิน</p>${does([...(a.y === 'gable' ? [['rot', 'หมุนสันหลังคา']] : []), ['dup', 'ทำสำเนา'], ['front', 'ไว้บนสุด'], ['back', 'ไว้ล่างสุด']])}${a.y === 'shed' ? chips('ลาดลงไปทาง', 'rturn', SLOPE, a.r || 0) : ''}${roofShapes('ry', a.y, a.m)}${roofMats('rm', a.m)}<div class="grp">${b('ed', 'ลบหลังคานี้', 'sm danger', 'data-v="sel|del"')}</div>`;
    if (t === 'move' && a) {
      return `<h3>${esc(artName(a))}</h3><p class="hint">ลากหรือกดลูกศรเพื่อย้าย ลากมุมสีฟ้าเพื่อปรับขนาด${a.k === 's' ? ' ลากวงกลมสีทองหรือกด R เพื่อหมุน' : ''}</p>${a.k === 's' || a.k === 't' ? `<div class="grp">${tick('ssnap', E.ssnap, 'ดูดเข้าตาราง (ครึ่งช่อง)')}</div>` : ''}${does([...(a.k === 't' ? [['retext', 'แก้ข้อความ']] : [...(a.k === 's' ? [['l15', '↺ 15°'], ['r15', '↻ 15°']] : []), ['rot', a.k === 's' ? '↻ 90°' : 'หมุน'], ['flip', 'กลับซ้ายขวา']]), ['big', 'ใหญ่ขึ้น'], ['small', 'เล็กลง'], ['dup', 'ทำสำเนา'], ['front', 'ไว้บนสุด'], ['back', 'ไว้ล่างสุด']])}${a.k === 'l' ? '' : `<div class="grp">${onlyBox('aonly', !isShared(a))}</div>`}
        ${a.k === 'l' ? chips('เส้นรอบ', 'aline', lineList(a.z), a.m) + (a.z ? fills('afill', a.f || '') : '') : a.k === 'g' ? chips('ชนิด', 'aground', mats(), a.m) : ''}<div class="grp">${b('ed', 'ลบชิ้นนี้', 'sm danger', 'data-v="sel|del"')}</div>`;
    }
    if (t === 'move' && sel) return `<h3>${esc(nameOf(sel))}</h3><p class="hint">${sel.cells.length}/${capOf(sel)} ช่อง ${L.rectOf(sel) ? 'ลากมุมหรือขอบสีฟ้าเพื่อปรับขนาด ลากหรือกดลูกศรเพื่อย้าย ประตูและของในห้องตามไปด้วย' : 'ลากหรือกดลูกศรเพื่อย้าย'}</p><div class="stack">${b('ed', 'จัดของในห้อง', 'main sm', `data-v="deco|${sel.id}"`)}</div><div class="grp chips">${b('ed', 'แก้รูปห้อง', '', 'data-v="mode|room"')}${b('ed', 'เอาของที่เว็บจัดออก', '', `data-v="undeco|${sel.id}"`)}${b('ed', 'เก็บออกจากผัง', '', `data-v="unplace|${sel.id}"`)}</div>${S.d.floors.length > 1 ? `<div class="grp"><h4>ย้ายไปชั้น</h4><div class="chips">${S.d.floors.filter(x => x !== f).map(x => b('ed', esc(x.name), '', `data-v="tofloor|${x.id}"`)).join('')}</div></div>` : ''}${S.d.floors.at(-1) !== f ? `<div class="grp">${tick('upsee', seenAbove(S.d, sel), 'ชั้นบนมองลงมาเห็นห้องนี้')}<p class="mut">ใช้กับโถงที่มีชั้นลอย เห็นประตูและของในห้องด้วย</p></div>` : ''}${roomTiles(sel)}`;
    if (t === 'move' && stairNow()) { const s = stairNow(), i = S.d.floors.indexOf(f), up = S.d.floors[i + 1], dn = S.d.floors[i - 1]; return `<h3>บันได</h3><p class="hint">ลากหรือกดลูกศรเพื่อย้าย ทุกชั้นที่เชื่อมกันย้ายพร้อมกัน</p>${up || dn ? `<div class="grp"><h4>เชื่อมกับ</h4><div class="chips">${up ? `<button type="button" data-act="ed" data-v="stlink|up" aria-pressed="${s.up}">↑ ${esc(up.name)}</button>` : ''}${dn ? `<button type="button" data-act="ed" data-v="stlink|down" aria-pressed="${s.down}">↓ ${esc(dn.name)}</button>` : ''}</div></div>` : ''}<div class="grp chips">${b('ed', 'หมุน', '', 'data-v="strot|"')}${b('ed', 'ลบทุกชั้นที่เชื่อมกัน', 'danger', 'data-v="stdel|"')}</div>`; }
    if (t === 'move') return `<h3>${esc(f.name)}</h3><p class="hint">${tool[2]}</p><label class="f"><span>ชื่อชั้น</span><input maxlength="40" data-b="floors|${f.id}|name" value="${esc(f.name)}"></label>
        <div class="grp"><h4>ขนาดแผ่นผัง ${(q => `${q[2] - q[0]}×${q[3] - q[1]} ช่อง`)(frameOf(S.d))}</h4><p class="mut">ลากขอบสีทองเพื่อขยายหรือหด พื้นที่ริมขอบจะยืดหรือถูกตัดตาม ใช้ร่วมกันทุกชั้น</p>${b('ed', 'ตัดให้พอดีกับที่วาด', 'sm', 'data-v="trim|"')}</div>
        ${(g => { const R2 = g ? [...S.d.specials, ...S.d.basics].filter(r => r.f === g.id && r.cells.length) : []; const every = R2.every(r => seenAbove(S.d, r)) && (!g?.halls.length || g.look === 'all'); return R2.length ? `<div class="grp"><h4>เห็นห้องของ${esc(g.name)}</h4><p class="mut">สำหรับชั้นลอย กดเลือกห้องที่มองลงไปเห็น</p><div class="chips">${R2.map(r => `<button type="button" data-act="ed" data-v="upr|${r.id}" aria-pressed="${seenAbove(S.d, r)}">${esc(nameOf(r))}</button>`).join('')}${g.halls.length ? `<button type="button" data-act="ed" data-v="uphall|${g.id}" aria-pressed="${g.look === 'all'}">ทางเดิน</button>` : ''}${R2.length > 1 ? b('ed', every ? 'ไม่เห็นเลย' : 'เห็นทุกห้อง', '', `data-v="upall|${g.id}"`) : ''}</div></div>` : ''; })(S.d.floors[S.d.floors.indexOf(f) - 1])}
        ${f.b ? `<p class="mut">${earth() ? 'ชั้นใต้ดิน: วางห้องหรือปูพื้นแล้วเว็บขุดดินให้ ใช้โหมดภูมิประเทศ "โพรงถ้ำ" ขุดเป็นรูปอิสระได้' : 'ชั้นใต้ดาดฟ้า'}</p>` : ''}
        <div class="stack">${ref?.art?.some(x => x.k === 'l') ? b('ed', `ลอกโครงจาก${esc(ref.name)}`, 'sm', 'data-v="copyart|"') : ''}${b('png', 'บันทึกภาพผัง', 'sm')}${S.d.floors.length > 1 && (f.b || S.d.floors.filter(x => !x.b).length > 1) ? b('floor-del', 'ลบชั้นนี้', 'ghost sm danger') : ''}</div>`;
    if (t === 'arr') {
      const L2 = rooms().filter(r => pool(r) && !(r.key && ROOM[r.key].noplan)), st = styleNow(), mates = rooms().some(r => !pool(r) && r.cells.length), who2 = shared() ? chips('จัดห้องของ', 'whose', [['all', 'ทุกคนในฐาน'], ['me', 'ฉันคนเดียว']], E.whose) : '';
      o = who2; o += L2.length ? `<div class="grp"><h4>รูปแบบ</h4><div class="styles">${stylesFor(S.d.kind).map(k => `<button type="button" data-act="ed" data-v="style|${k}" aria-pressed="${st === k}"><b>${STYLES[k][0]}</b><small>${STYLES[k][1]}</small></button>`).join('')}</div></div>${STYLES[st][3] ? chips('จำนวนชั้น', 'high', [['0', 'ให้เว็บเลือก'], ['1', '1'], ['2', '2'], ['3', '3']], E.high) : ''}<details class="tl"><summary>ลายพื้นทางเดิน: ${E.tile ? TILES[E.tile][0] : 'พื้นเรียบ'}</summary>${tiles('')}</details><div class="grp">${tick('fur', E.fur, 'จัดของในห้องให้ด้วย')}${tick('wild', wild(), 'สุ่มพื้นที่รอบฐานใหม่ด้วย')}</div>
        <div class="stack">${b('ed', L2.some(r => r.cells.length) ? 'จัดใหม่' : `จัด ${L2.length} ห้อง`, 'main', 'data-v="arrange|"')}</div><p class="mut">${mates ? 'ห้องของเพื่อนและกำแพงป้องกันอยู่ที่เดิม' : 'ห้อง ผนัง และของตกแต่งที่วางไว้เดิมจะถูกจัดใหม่ทั้งหมด กำแพงป้องกันอยู่ที่เดิม'} กดเลิกทำเพื่อย้อนกลับได้</p>` : roomList();
    }
    if (t === 'scene') {
      const q = sceneNow(); o = `${chips('ลักษณะที่ดิน', 'land', landsFor(S.d, f).map(k => [k, LANDS[k][0]]), q.type)}<p class="mut">${LANDS[q.type][1]}</p>${earth() || ['sea', 'sky'].includes(q.type) ? '' : `<div class="grp">${Object.entries(FEATS).filter(([k]) => !(k === 'river' && (['river', 'lake', 'coast'].includes(q.type) || craftOf(S.d) === 'sea'))).map(([k, n]) => tick('ft-' + k, q.feats.includes(k), n)).join('')}</div>`}${['sea', 'sky'].includes(q.type) ? '' : chips(earth() ? 'หินงอกและของตกแต่ง' : 'ต้นไม้และหิน', 'trees', [['0', 'ไม่มี'], ['1', 'น้อย'], ['2', 'กลาง'], ['3', 'มาก']], E.trees)}${chips('ระยะรอบฐาน', 'room', [['0', 'เท่าแผ่นเดิม'], ['6', '6 ช่อง'], ['10', '10 ช่อง'], ['16', '16 ช่อง']], E.room)}
        <div class="grp">${tick('keep', keep(), 'เก็บพื้นที่และต้นไม้ที่วาดไว้แล้ว')}</div><div class="stack">${b('ed', 'สุ่ม', 'main', 'data-v="scene|"')}</div>`;
    }
    if (t === 'draw') o = `${roomList()}<div class="stack">${b('ed', 'จัดของทุกห้องในชั้นนี้', 'sm', 'data-v="decoall|"')}${L.doorless(S.d, own).length ? b('ed', 'ใส่ประตูให้ห้องที่ยังไม่มี', 'sm', 'data-v="doors|"') : ''}</div>${roomTiles(find(S.sel))}`;
    if (t === 'stair') { const c = linkTo(); o = chips('เดินขึ้นไปทาง', 'dir', DIRS, E.dir) + '<p class="mut">ลูกศรส้ม = ทางขึ้น ลูกศรน้ำเงิน = ทางลง ชั้นบนกลับทิศให้เอง</p>' + (c[1].length > 1 ? chips('วางให้ทั้งสองชั้น', 'link', c[1], c[0]) : '<p class="mut">ฐานมีชั้นเดียว เพิ่มชั้นแล้วบันไดจะเชื่อมกันได้</p>') + `<div class="stack">${b('ed', 'วางบันไดตกแต่ง (ไม่เชื่อมชั้น)', 'sm', 'data-v="decostair|"')}</div>`; }
    if (t === 'hall') {
      const out = f.b ? 0 : openFloor(S.d, f).size, up = !f.b && S.d.floors.at(-1) !== f, del = E.pave === '0';
      o = chips('', 'pave', [['1', 'ปูพื้น'], ['0', 'ลบพื้น']], E.pave) + chips(del ? 'วิธีลบ' : 'วิธีปู', 'how', HOW, E.how) + (E.how === 'fill' ? `<p class="mut">${del ? 'แตะพื้นเพื่อลบทั้งผืนที่เป็นลายเดียวกัน' : 'แตะในบริเวณที่มีผนังล้อมเพื่อปูให้เต็ม หรือแตะพื้นเดิมเพื่อเปลี่ยนลายทั้งผืน'}</p>` : '') + (del ? '' : tiles('ลาย'))
        + (f.halls.length ? `${del ? '' : `<div class="stack">${b('ed', 'เปลี่ยนพื้นทั้งชั้นเป็นลายนี้', 'sm', 'data-v="tileall|"')}</div>`}${up ? chips('ชั้นบนมองลงมาเห็น', 'look', [['', 'เฉพาะพื้นนอกบ้าน'], ['all', 'ทั้งหมด'], ['none', 'ไม่เห็น']], f.look || '') : ''}<p class="mut">ชั้นนี้ปูไว้ ${f.halls.length} ช่อง${up ? ` เห็นจากชั้นบน ${out} ช่อง` : ''}</p>` : '');
    }
    if (t === 'roof') {
      const n = footprint(S.d, f).size; o = `<div class="stack">${b('ed', 'คลุมหลังคาให้ทั้งชั้น', 'main', `data-v="roofall|" ${n ? '' : 'disabled'}`)}</div>${n ? '' : '<p class="mut">วางห้องในชั้นนี้ก่อน เว็บถึงจะคลุมหลังคาให้ได้</p>'}${roofShapes('rshape', E.rshape, E.rmat)}${E.rshape === 'shed' ? chips('ลาดลงไปทาง', 'rdir', SLOPE, E.rdir) : ''}${roofMats('rmat', E.rmat)}<div class="stack">${b('ed', 'วางปล่องไฟ ช่องแสง กันสาด', 'sm', 'data-v="rooftop|"')}</div><p class="mut">เห็นห้องใต้หลังคาได้ เปลี่ยนเป็นทึบหรือซ่อนที่แถบด้านบน</p>${sn}`;
    }
    if (['line', 'shape', 'pen'].includes(t)) o += (footprint(S.d, f).size ? `<div class="stack">${b('ed', 'ล้อมผนังรอบบ้านชั้นนี้', 'sm', 'data-v="shell|"')}</div>` : '') + (t === 'shape' ? chips('ทรง', 'shape', names(SHAPES), E.shape) : '') + chips(t === 'shape' ? 'เส้นรอบ' : 'แบบผนัง', 'line', lineList(t === 'shape'), lineNow()) + (t === 'shape' ? fills('fill', E.fill) : '') + (t === 'pen' ? '' : `<div class="grp">${sn}</div>`);
    if (t === 'ground') o = onlyBox('only', only()) + (E.ground === 'rail' ? '<p class="mut">ลากไปตามทาง รางจะอยู่กลางช่องเสมอ</p>' : chips('วิธีระบาย', 'brush', GMODE, E.brush)) + swatch() + (seen().some(a => a.k === 'g' && a.m !== 'rail') ? `<div class="stack">${b('ed', 'จัดพื้นที่แบบเดิมให้ลงช่อง', 'sm', 'data-v="snapland|"')}</div>` : '');
    if (t === 'door') o = chips('ขนาด (1 ช่อง = 5 ฟุต)', 'olen', LENS, olen()) + openPick('open', E.open) + '<p class="mut">บานเปิดไปด้านที่เมาส์อยู่ แตะซ้ำที่เดิมเพื่อสลับบานพับ วางทับของเดิมได้เลย</p>';
    if (t === 'stamp') {
      const q = (S.dq || '').trim().toLowerCase(), all = [...new Set(DECOR.flatMap(d => d[1].split(' ')))], list = q ? all.filter(k => STAMPS[k][0].toLowerCase().includes(q) || k.includes(q)) : decor().find(d => d[0] === catNow())[1].split(' ');
      o = `<input type="search" class="dq" placeholder="ค้นหาของ เช่น เตาผิง" aria-label="ค้นหาของตกแต่ง" data-s="dq" data-live value="${esc(S.dq || '')}">${q ? '' : chips('', 'cat', decor().map(d => [d[0], d[0]]), catNow())}<div class="stamps">${list.map(k => `<button type="button" data-act="ed" data-v="stamp|${k}" aria-pressed="${E.stamp === k}"><svg viewBox="-55 -55 110 110" aria-hidden="true">${STAMPS[k][2]}</svg><span>${STAMPS[k][0]}</span></button>`).join('') || '<p class="mut">ไม่พบของชื่อนี้</p>'}</div>
        ${size()}<div class="grp"><h4>หมุนก่อนวาง ${E.srot}°</h4><div class="chips">${b('ed', '↺ 15°', '', 'data-v="spin|345"')}${b('ed', '↻ 15°', '', 'data-v="spin|15"')}${b('ed', '↻ 90°', '', 'data-v="spin|90"')}${E.srot ? b('ed', 'ตรง', '', 'data-v="spin|0"') : ''}</div><p class="mut">กด R หรือ Shift+R ขณะวางก็ได้</p></div><div class="grp">${tick('ssnap', E.ssnap, 'ดูดเข้าตาราง (ครึ่งช่อง)')}${onlyBox('only', only())}</div>`;
    }
    if (t === 'text') o = onlyBox('only', only()) + size();
    return `<h3>${m[1]}${['build', 'ground', 'decor', 'floor', 'roof'].includes(m[0]) && t !== 'wall' ? ' <small>ฟรี</small>' : ''}</h3>${subs.length > 1 ? `<div class="seg">${subs.map(x => `<button data-act="tool" data-v="${x[0]}" aria-pressed="${x[0] === t}">${x[1]}</button>`).join('')}</div>` : ''}<p class="hint">${tool[2]}</p>${o}`;
  }
  function html() {
    const d = S.d, f = floor(), e = !!me(), ref = refOf(f), here = rooms().filter(r => r.f === f.id && r.cells.length);
    if (!e) S.tool = 'pan'; else if (S.tool === 'pan') S.tool = 'move';
    if (S.tool === 'wall' && (f.b || d.kind === 'mobile')) S.tool = 'line'; if (S.tool === 'roof' && E.roof === 'off') E.roof = 'see';
    if (!(earth() ? UNDER : SURFACE).includes(E.ground)) E.ground = earth() ? 'cave' : 'water';
    E.last[modeOf(S.tool)[0]] = S.tool;
    return `<div class="plan${E.full ? ' full' : ''}${e ? '' : ' view'}">
      <div class="pbar"><div class="floors" role="group" aria-label="ชั้น">${d.floors.map(x => `<button data-act="floor" data-v="${x.id}" aria-pressed="${x.id === f.id}"${x.b ? ' class="dug"' : ''}>${esc(x.name)}</button>`).join('')}</div>${e && d.floors.length < 12 ? `<div class="bg2">${b('floor-add', '+ ชั้นบน')}${b('floor-add', d.kind === 'mobile' ? '+ ใต้ดาดฟ้า' : '+ ใต้ดิน', '', 'data-v="b"')}</div>` : ''}
        ${ref ? `<button type="button" class="tog" data-act="ed" data-v="ghost|" role="switch" aria-checked="${E.ghost[gkey(f)]}"><i></i>เห็นชั้น${f.b ? 'บน' : 'ล่าง'}</button>` : ''}${hasRoof(d) || S.tool === 'roof' ? roofPick('ed', E.roof) : ''}
        <div class="right">${e ? `<div class="bg2">${b('ed', 'เลิกทำ', '', `data-v="undo|" ${E.undo.length ? '' : 'disabled'} title="Ctrl+Z"`)}${b('ed', 'ทำใหม่', '', `data-v="redo|" ${E.redo.length ? '' : 'disabled'} title="Ctrl+Shift+Z"`)}</div>` : ''}<div class="bg2">${b('ed', '−', '', 'data-v="zoom|out" aria-label="ซูมออก"')}${b('ed', '+', '', 'data-v="zoom|in" aria-label="ซูมเข้า"')}${b('ed', 'พอดีจอ', '', 'data-v="zoom|fit"')}${b('ed', E.full ? 'ย่อกลับ' : 'เต็มจอ', '', 'data-v="full|"')}</div></div></div>
      <div class="desk">${e ? `<nav class="rail" aria-label="เครื่องมือ">${MODES.map((m, i) => `<button data-act="ed" data-v="mode|${m[0]}" title="${m[1]} (กด ${(i + 1) % 10})" aria-pressed="${modeOf(S.tool) === m}"><svg viewBox="0 0 24 24" aria-hidden="true">${m[2]}</svg>${m[1]}<kbd>${(i + 1) % 10}</kbd></button>`).join('')}</nav>` : ''}
        <div class="big" id="plan" data-tool="${S.tool}"></div>
        <aside class="pane">${e ? panel() : `<h3>ห้องใน${esc(f.name)}</h3>${here.map(r => `<p class="lg" style="--k:${hue(r)}">${esc(nameOf(r))}</p>`).join('') || '<p class="mut">ยังไม่ได้วางห้อง</p>'}<div class="stack">${b('png', 'บันทึกภาพผัง', 'sm')}</div>`}</aside></div>
      <p class="foot">1 ช่อง = 5 ฟุต · ล้อเมาส์หรือสองนิ้วเพื่อซูม${e ? ' · กดเลข 1-9 และ 0 เปลี่ยนโหมด · กด Space ค้างแล้วขยับเมาส์เพื่อเลื่อน · คลิกขวาเปิดเมนู · ลูกศรขยับ, Shift + ลูกศรปรับขนาดห้อง' : '<span class="mouse"> · ลากเพื่อเลื่อน</span><span class="finger"> · นิ้วเดียวปัดเลื่อนหน้าเว็บ กดเต็มจอเพื่อลากผังด้วยนิ้วเดียว</span>'}</p></div>`;
  }

  /* ---------- มุมมอง ---------- */
  let box, svg, lid, W = 1, H = 1;
  function fit() {
    const b = frameOf(S.d), w = b[2] - b[0] + 1.2, h = b[3] - b[1] + 1.2, z = Math.min(56, Math.max(2.5, Math.min(W / w, H / h)));
    E.view = { z, x: (b[0] + b[2]) / 2 - W / z / 2, y: (b[1] + b[3]) / 2 - H / z / 2 };
  }
  let glide = null, ez = 0;
  const trim = () => { ez = E.view.z; lid.querySelector('#edge').innerHTML = edges(); drawPeers(); }; // เส้นขอบและชื่อเพื่อนหนาเท่าเดิมทุกระยะซูม
  function look() { glide.move(); if (ez !== E.view.z) trim(); }
  /** เมาส์และห้องที่เพื่อนกำลังแก้ สีประจำตัวของแต่ละคน */
  function drawPeers() {
    const g = lid?.querySelector('#peers'); if (!g || !E.view) return; const k = C / E.view.z, f = floor().id, P = peers();
    const box2 = (id, col, dash) => { const r = find(id); if (!r || r.f !== f || !r.cells.length) return ''; const q = r.cells.map(c => c.split(',').map(Number)), x0 = Math.min(...q.map(c => c[0])), y0 = Math.min(...q.map(c => c[1])), x1 = Math.max(...q.map(c => c[0])) + 1, y1 = Math.max(...q.map(c => c[1])) + 1; return `<rect x="${x0 * C - 2 * k}" y="${y0 * C - 2 * k}" width="${(x1 - x0) * C + 4 * k}" height="${(y1 - y0) * C + 4 * k}" rx="${4 * k}" fill="${col}" fill-opacity=".12" stroke="${col}" stroke-width="${3 * k}"${dash ? ` stroke-dasharray="${8 * k} ${5 * k}"` : ''}/>`; };
    g.innerHTML = P.rooms.map(r => box2(r.id, r.col)).join('') + P.at.filter(p => p.f === f).map(p => (p.sel ? box2(p.sel, p.col, true) : '') + (p.x == null ? '' : `<g transform="translate(${p.x * C} ${p.y * C}) scale(${k})"><path d="M0 0L0 17L4.6 13L8 20L11 18.6L7.8 11.8L13.6 11.4Z" fill="${p.col}" stroke="#fff" stroke-width="1.4"/><text x="16" y="25" font-size="13" font-weight="700" fill="${p.col}" stroke="#fff" stroke-width="3.5" paint-order="stroke">${esc(p.name)}</text></g>`)).join('');
  }
  function zoom(k, px = W / 2, py = H / 2) { const v = E.view, z = Math.min(90, Math.max(2.5, v.z * k)); v.x += px / v.z - px / z; v.y += py / v.z - py / z; v.z = z; look(); }
  function marks() {
    const a = S.tool === 'move' && picked(), k = C / E.view.z;
    if (!a && S.tool === 'move') {
      const r = find(S.sel), q = r && r.f === floor().id && own(r) && L.rectOf(r), st = !r && stairNow();
      if (st) return st.cells.map(c => { const [x, y] = c.split(',').map(Number); return `<rect x="${x * C}" y="${y * C}" width="${C}" height="${C}" fill="#7ad3e6" fill-opacity=".35" stroke="#0c5a6d" stroke-width="${2 * k}"/>`; }).join('');
      if (!q) return ''; const [x0, y0, x1, y1] = q.map(v => v * C), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, h = Math.min(Math.max(6 * k, 3), C * 0.45);
      return [['nw', x0, y0], ['n', mx, y0], ['ne', x1, y0], ['e', x1, my], ['se', x1, y1], ['s', mx, y1], ['sw', x0, y1], ['w', x0, my]].map(([d, x, y]) => `<rect class="hd8" data-h="${d}" x="${x - h}" y="${y - h}" width="${2 * h}" height="${2 * h}" fill="#7ad3e6" stroke="#0c5a6d" stroke-width="${1.6 * k}" style="cursor:${{ n: 'ns', s: 'ns', e: 'ew', w: 'ew', nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw' }[d]}-resize"/>`).join('');
    }
    if (!a) return '';
    if (isOpen(a)) return `<rect x="${-a.w * U / 2 - 4}" y="-10" width="${a.w * U + 8}" height="20" rx="4" transform="translate(${a.p[0] * U} ${a.p[1] * U}) rotate(${a.r || 0})" fill="#7ad3e6" fill-opacity=".35" stroke="#0c5a6d" stroke-width="${2 * k}"/>`;
    const [x0, y0, x1, y1] = boxOf(a).map(n => n * U), h = Math.max(6, 11 * (C / E.view.z));
    return `<rect x="${x0 - 4}" y="${y0 - 4}" width="${x1 - x0 + 8}" height="${y1 - y0 + 8}" fill="none" stroke="#0c5a6d" stroke-width="${2 * (C / E.view.z)}" stroke-dasharray="${6 * (C / E.view.z)}"/><rect id="grip" x="${x1 + 4 - h}" y="${y1 + 4 - h}" width="${2 * h}" height="${2 * h}" fill="#7ad3e6" stroke="#0c5a6d" stroke-width="${2 * (C / E.view.z)}"/>${a.k === 's' ? `<line x1="${(x0 + x1) / 2}" y1="${y0 - 4}" x2="${(x0 + x1) / 2}" y2="${y0 - 4 - 2.4 * h}" stroke="#0c5a6d" stroke-width="${2 * k}"/><circle id="spin" cx="${(x0 + x1) / 2}" cy="${y0 - 4 - 2.4 * h}" r="${h}" fill="#e0a94a" stroke="#22180a" stroke-width="${2 * k}" style="cursor:grab"><title>ลากเพื่อหมุน</title></circle>` : ''}`;
  }
  /** ขอบแผ่นผัง ลากได้ทั้ง 4 ด้านและ 4 มุม (โหมดเลือก) */
  function edges() {
    const [x0, y0, x1, y1] = frameOf(S.d).map(v => v * C), k = C / E.view.z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = 26 * k, w = 5 * k;
    const line = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="#e0a94a" stroke-width="${2 * k}" pointer-events="none"/>`; if (!me() || S.tool !== 'move') return line;
    const hit = (d, x, y, W1, H1, cur) => `<rect data-fr="${d}" x="${x}" y="${y}" width="${W1}" height="${H1}" fill="transparent" style="cursor:${cur}-resize"><title>ลากเพื่อขยายหรือหดแผ่นผัง</title></rect>`, pill = (x, y, a, b) => `<rect x="${x - a}" y="${y - b}" width="${2 * a}" height="${2 * b}" rx="${Math.min(a, b)}" fill="#e0a94a" stroke="#22180a" stroke-width="${k}" pointer-events="none"/>`;
    const g = 9 * k, c = 13 * k; return line + hit('n', x0, y0 - g, x1 - x0, g * 1.4, 'ns') + hit('s', x0, y1 - g * 0.4, x1 - x0, g * 1.4, 'ns') + hit('w', x0 - g, y0, g * 1.4, y1 - y0, 'ew') + hit('e', x1 - g * 0.4, y0, g * 1.4, y1 - y0, 'ew')
      + [['nw', x0, y0, 'nwse'], ['ne', x1, y0, 'nesw'], ['sw', x0, y1, 'nesw'], ['se', x1, y1, 'nwse']].map(([d, x, y, cur]) => hit(d, x - c, y - c, 2 * c, 2 * c, cur) + `<circle cx="${x}" cy="${y}" r="${6 * k}" fill="#e0a94a" stroke="#22180a" stroke-width="${k}" pointer-events="none"/>`).join('') + pill(mx, y0, L, w) + pill(mx, y1, L, w) + pill(x0, my, w, L) + pill(x1, my, w, L);
  }
  function paint() {
    const f = floor(), ref = refOf(f), on = ref && E.ghost[gkey(f)], dark = earth();
    const low = on && !f.b && !ref.b ? `<g opacity=".3">${under((ref.art || []).filter(a => (a.k === 'g' || a.k === 'c') && !isShared(a)))}</g>` : '';
    const q = frameOf(S.d), at4 = `x="${q[0] * C}" y="${q[1] * C}" width="${(q[2] - q[0]) * C}" height="${(q[3] - q[1]) * C}"`;
    box.innerHTML = `<svg id="svg" role="img" aria-label="ผัง ${esc(f.name)}">${DEFS}<clipPath id="sheet"><rect ${at4}/></clipPath><rect ${at4} fill="${dark ? 'url(#earth)' : PAPER}"/><rect ${at4} fill="url(#grid)" opacity="${dark ? 0.3 : 1}"/><g clip-path="url(#sheet)">${low}${content(S.d, f, { sel: S.sel, roof: E.roof })}</g></svg><svg class="top" aria-hidden="true"><g id="edge"></g>${on ? `<g class="below" pointer-events="none">${blueprint(S.d, ref, { dark })}</g>` : ''}<g id="mk">${marks()}</g><g id="gh"></g><g id="peers" pointer-events="none"></g></svg>`;
    svg = box.firstChild; lid = box.lastChild; glide = makeGlide([svg, lid], () => E.view, W, H); glide.settle(); trim();
  }

  /* ---------- การลาก ---------- */
  const cellsIn = (p, q) => { const o = []; for (let y = Math.min(p[1], q[1]); y <= Math.max(p[1], q[1]); y++) for (let x = Math.min(p[0], q[0]); x <= Math.max(p[0], q[0]); x++) o.push(`${x},${y}`); return o; };
  const near = n => Math.round(E.snap ? Math.round(n / 5) * 5 : n);
  const inReach = p => p.every(n => Math.abs(n) < R.REACH * 10);
  const add = a => { if (!inReach(a.p)) return toast('ไกลเกินขอบกระดาน (250 ช่องจากจุดกลาง)', true); const n = { id: R.nid(), ...a }; if (isOpen(n)) n.o = 1; else if (a.k !== 'l' && a.k !== 'r') n.o = only() ? 1 : 0; const h = isShared(n) ? baseOf(S.d, floor()) : floor(); h.art = h.art || []; if (h.art.length >= 800) return toast('ชั้นนี้มีภาพวาดครบ 800 ชิ้นแล้ว', true); h.art.push(n); return n.id; };
  /** ของตกแต่งและข้อความวางตรงไหนก็ได้ ถ้าติ๊กดูดเข้าตารางจะลงทุกครึ่งช่อง */
  const spot1 = n => (E.ssnap ? Math.round(n / 5) * 5 : Math.round(n * 10) / 10);
  /** ระบายพื้นที่ลงช่อง: ของที่ตามไปทุกชั้นเก็บที่ชั้นหลัก / ลบ = ลบทั้งสองแบบ */
  function lay(cells, m) {
    if (!cells.length) return; const f = floor(), h = baseOf(S.d, f), o = only() ? 1 : 0;
    if (!m) { f.art = paintLand(f.art || [], cells, '', null, R.nid); if (h !== f) h.art = paintLand(h.art || [], cells, '', 0, R.nid); return; }
    if (o) f.art = paintLand(f.art || [], cells, m, 1, R.nid); else { f.art = paintLand(f.art || [], cells, '', 1, R.nid); h.art = paintLand(h.art || [], cells, m, 0, R.nid); }
  }
/** สิ่งที่อยู่ตรงจุดนั้น: หลังคาแบบโปร่งแตะได้ที่ขอบ จะได้ไม่บังห้องข้างใต้ */
  const roofAt = (x, y, tol = 0) => { const L = art().filter(a => a.k === 'r' && hits(a, x, y)).reverse(); return tol ? L.find(a => { const b = boxOf(a); return Math.min(x - b[0], b[2] - x, y - b[1], b[3] - y) <= tol; }) : L[0]; };
  const topArt = (x, y) => { const L = seen().filter(a => E.roof !== 'off' || !isTop(a)), t = Math.max(2, 42 / E.view.z), rank = a => (isTop(a) ? 2 : a.k === 's' && isFlat(a.m) ? 0 : 1), hi = L.filter(a => 'stl'.includes(a.k)).sort((a, b) => rank(a) - rank(b)).reverse().find(a => hits(a, x, y, t)), up = E.roof === 'full' ? roofAt(x, y) : E.roof === 'see' ? roofAt(x, y, t) : null; return { hi: hi && (isTop(hi) || E.roof !== 'full') ? hi : up || hi, lo: L.find(a => a.k === 'g' && hits(a, x, y, t)) || [...L].reverse().find(a => a.k === 'l' && a.f && hits({ ...a, k: 'g', z: 1 }, x, y)) }; };
  function wire() {
    box = document.querySelector('#plan'); if (!box) return;
    W = box.clientWidth; H = box.clientHeight;
    const key = S.d.id + floor().id; if (!E.view || E.vfor !== S.d.id) { fit(); E.vfor = S.d.id; } else if (E.vw && E.vw !== W) { E.view.x += (E.vw - W) / E.view.z / 2; E.view.y += (E.vh - H) / E.view.z / 2; }
    E.vw = W; E.vh = H; void key; paint(); twoFinger(box, !me() && !E.full);
    const at = e => { const r = box.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, x = E.view.x + px / E.view.z, y = E.view.y + py / E.view.z; return { px, py, x, y, c: [Math.floor(x), Math.floor(y)], u: [x * 10, y * 10] }; };
    const ghost = s => { lid.querySelector('#gh').innerHTML = s; };
    const ptr = new Map(); let op = null, pinch = null, last = null; box.onpointerleave = () => { last = null; onPoint(null); if (['door', 'stamp'].includes(S.tool) && !op) ghost(''); };
    const pan = p => { const v = { ...E.view }; return { move: q => { E.view.x = v.x - (q.px - p.px) / v.z; E.view.y = v.y - (q.py - p.py) / v.z; look(); }, up() {}, off() { E.view = v; look(); } }; };
    const rectOp = (p, color, fn) => { let q = p; const show = () => { const x = Math.min(p.c[0], q.c[0]), y = Math.min(p.c[1], q.c[1]), w = Math.abs(p.c[0] - q.c[0]) + 1, h = Math.abs(p.c[1] - q.c[1]) + 1; ghost(`<rect x="${x * C}" y="${y * C}" width="${w * C}" height="${h * C}" fill="${color}" fill-opacity=".3" stroke="${color}" stroke-width="2"/><text x="${(x + w / 2) * C}" y="${y * C - 6}" font-size="15" font-weight="700" text-anchor="middle" fill="${color}">${w}×${h}</text>`); }; show(); return { move: n => { q = n; show(); }, up: () => { const cs = Math.abs(p.c[0] - q.c[0]) * Math.abs(p.c[1] - q.c[1]) > 2500 ? null : cellsIn(p.c, q.c); if (!cs) { ghost(''); return toast('ลากกรอบใหญ่เกินไป แบ่งวาดทีละส่วน', true); } if (cs.some(c => c.split(',').some(v => Math.abs(v) >= R.REACH))) { ghost(''); return toast('ไกลเกินขอบกระดาน', true); } fn(cs, p, q); } }; };
    const show = a => ghost(a.k === 'r' ? `<g opacity=".85">${roofSvg(a)}</g>` : under([a]) + over([a]).join(''));

    /** ภาพตัวอย่างประตูหน้าต่างที่ดูดเข้าผนังแล้ว ไม่มีผนังใกล้ ๆ ก็ลอยจาง ๆ ตามเมาส์ */
    const reach = () => Math.max(0.9, Math.min(3, 26 / E.view.z));
    const seeOpen = (p, n, m, w) => { const k = Math.max(1, C / E.view.z); ghost(n ? `<rect x="${-n.w * U / 2 - 3}" y="-9" width="${n.w * U + 6}" height="18" rx="4" transform="translate(${n.p[0] * U} ${n.p[1] * U}) rotate(${n.r})" fill="#7ad3e6" fill-opacity=".55"/>${openSvg(n)}<text x="${n.p[0] * U}" y="${n.p[1] * U + 26 * k}" font-size="${12 * k}" font-weight="700" text-anchor="middle" fill="${INKY}" stroke="${PAPER}" stroke-width="${3.5 * k}" paint-order="stroke">${n.w / 10} ช่อง${n.w < w ? ' (ผนังยาวเท่านี้)' : ''}</text>` : `<g opacity=".4">${openSvg({ m, p: p.u, w })}</g>`); };
    const hover = p => { if (S.tool === 'stamp' && me() && !E.space && !op) return ghost(`<g opacity=".6">${over([{ k: 's', m: E.stamp, p: p.u.map(spot1), w: STAMPS[E.stamp][1] * +E.size, r: E.srot }])[0]}</g>`); if (S.tool === 'door' && me() && !E.space) seeOpen(p, snapOpen(S.d, floor(), [p.x, p.y], E.open, olen(), { h: E.hinge, reach: reach() }), E.open, olen()); };
    function start(p, e) {
      const f = floor(), t = S.tool, occ = R.occupied(S.d, f.id), hit = occ.get(p.c.join(','));
      if (t === 'pan' || t === 'arr' || t === 'scene' || e.button === 1 || E.space) return pan(p);
      if (t === 'move') {
        const a = picked();
        if (a && e.target.id === 'spin') { // หมุนอิสระ เข้าใกล้มุม 45 องศาแล้วดูดให้ตรง
          let r = a.r || 0; const h0 = Math.atan2(p.u[1] - a.p[1], p.u[0] - a.p[0]) * 57.29578, r0 = r; return { move: q => { r = Math.round(r0 + Math.atan2(q.u[1] - a.p[1], q.u[0] - a.p[0]) * 57.29578 - h0); const n = Math.round(r / 45) * 45; if (Math.abs(r - n) < 5) r = n; r = ((r % 360) + 360) % 360; show({ ...a, r }); }, up: () => (r === r0 ? refresh() : commit(() => { a.r = r; delete a.a; })) };
        }
        if (a && e.target.id === 'grip') { // ปรับขนาด
          const b = boxOf(a), src = JSON.parse(JSON.stringify(a)); let n = src;
          return { move: q => { n = resize(src, b, Math.max(0.1, (q.u[0] - b[0]) / Math.max(1, b[2] - b[0])), Math.max(0.1, (q.u[1] - b[1]) / Math.max(1, b[3] - b[1]))); show(n); }, up: () => commit(() => { Object.assign(a, n); delete a.a; }) };
        }
        const side = e.target.dataset && e.target.dataset.fr;
        if (side) { // ลากขอบแผ่นผัง
          const o = frameOf(S.d), b = used(S.d, S.d.floors, 0, false); let q = o, stop = false;
          return { move: n => {
            const x = Math.round(n.x), y = Math.round(n.y), lim = R.REACH - 1, near4 = [side.includes('w') ? Math.max(-lim, Math.min(x, o[2] - 4)) : o[0], side.includes('n') ? Math.max(-lim, Math.min(y, o[3] - 4)) : o[1], side.includes('e') ? Math.min(lim, Math.max(x, o[0] + 4)) : o[2], side.includes('s') ? Math.min(lim, Math.max(y, o[1] + 4)) : o[3]];
            q = b ? [Math.min(near4[0], b[0]), Math.min(near4[1], b[1]), Math.max(near4[2], b[2]), Math.max(near4[3], b[3])] : near4; stop = q.join() !== near4.join(); const col = stop ? '#ff9b8c' : '#e0a94a', k = C / E.view.z;
            ghost(`<rect x="${q[0] * C}" y="${q[1] * C}" width="${(q[2] - q[0]) * C}" height="${(q[3] - q[1]) * C}" fill="${col}" fill-opacity=".1" stroke="${col}" stroke-width="${3 * k}" stroke-dasharray="${8 * k}"/><text x="${((q[0] + q[2]) / 2) * C}" y="${((q[1] + q[3]) / 2) * C}" font-size="${22 * k}" font-weight="700" text-anchor="middle" fill="${INKY}" stroke="${PAPER}" stroke-width="${5 * k}" paint-order="stroke">${q[2] - q[0]}×${q[3] - q[1]} ช่อง${stop ? ' · ติดของที่วาดไว้' : ''}</text>`);
          }, up: () => { if (q.join() === o.join()) return ghost(''); commit(() => { const g = groundOf(S.d); g.fr = q; for (const h of S.d.floors) if (!!h.b === !!floor().b || (h.art || []).some(a => a.k === 'c')) h.art = fitLand(h.art || [], o, h.b && h !== floor() ? q.map((v, i) => (i < 2 ? Math.max(v, o[i]) : Math.min(v, o[i]))) : q); }); } };
        }
        const grip = e.target.dataset && e.target.dataset.h, rs = grip && find(S.sel);
        if (rs) { // ลากมุมหรือขอบของห้อง
          const o = L.rectOf(rs); let q = o, why = '';
          return { move: n => { const x = Math.round(n.x), y = Math.round(n.y); q = [grip.includes('w') ? Math.min(x, o[2] - 1) : o[0], grip.includes('n') ? Math.min(y, o[3] - 1) : o[1], grip.includes('e') ? Math.max(x, o[0] + 1) : o[2], grip.includes('s') ? Math.max(y, o[1] + 1) : o[3]];
            why = L.resizeWhy(S.d, f, rs, q, capOf(rs)); const col = why ? '#cf3f3f' : '#0c5a6d', [w, h] = [q[2] - q[0], q[3] - q[1]]; ghost(`<rect x="${q[0] * C}" y="${q[1] * C}" width="${w * C}" height="${h * C}" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="2.5"/><text x="${(q[0] + w / 2) * C}" y="${q[1] * C - 8}" font-size="${13 * Math.max(1, C / E.view.z)}" font-weight="700" text-anchor="middle" fill="${col}" stroke="${PAPER}" stroke-width="4" paint-order="stroke">${w}×${h}${why ? ' ' + esc(why) : ` (${w * h}/${capOf(rs)} ช่อง)`}</text>`); },
            up: () => commit(() => { if (q.join() !== o.join()) deny(L.resizeRoom(S.d, f, rs, q, capOf(rs)) + (why.startsWith('ได้ไม่เกิน') && !rs.key && rs.size !== 'vast' ? ' ขยายห้องได้ที่แท็บห้อง' : '')); }) };
        }
        const top0 = topArt(...p.u), held = a && a.k === 'r' && hits(a, ...p.u) ? a : null, hi = held || top0.hi, { lo } = top0, room = !hi && hit && hit.kind !== 'walls' && own(hit.r) ? hit.r : null, sr = !hi && !room ? L.stairAt(S.d, f, p.c.join(',')) : null, g = hi || (room || sr ? null : lo); E.st = '';
        if (sr) { E.st = p.c.join(','); E.art = ''; S.sel = ''; let dx = 0, dy = 0; return { move: q => { dx = q.c[0] - p.c[0]; dy = q.c[1] - p.c[1]; ghost(sr.cells.map(c => { const [x, y] = c.split(',').map(Number); return `<rect x="${(x + dx) * C}" y="${(y + dy) * C}" width="${C}" height="${C}" fill="#a5620c" fill-opacity=".45"/>`; }).join('')); }, up: () => (dx || dy ? commit(() => nudgeStair(sr, dx, dy)) : refresh()) }; }
        if (g && isOpen(g)) { E.art = g.id; S.sel = ''; let n = null, went = false; return { move: q => { if (!went && Math.hypot(q.px - p.px, q.py - p.py) < 4) return; went = true; n = snapOpen(S.d, f, [q.x, q.y], g.m, g.w, { h: g.h, reach: reach() }); seeOpen(q, n, g.m, g.w); }, up: () => (went && n ? commit(() => fitOpen(g, n)) : refresh()) }; }
        if (g) { E.art = g.id; S.sel = ''; let d = [0, 0], went = false; return { move: q => { d = g.k === 's' || g.k === 't' ? [0, 1].map(i => Math.round((spot1(g.p[i] + q.u[i] - p.u[i]) - g.p[i]) * 10) / 10) : [near(q.u[0] - p.u[0]), near(q.u[1] - p.u[1])]; went = true; show({ ...g, p: g.p.map((v, i) => v + d[i % 2]) }); }, up: () => (went && (d[0] || d[1]) ? commit(() => { const n = g.p.map((v, i) => Math.round((v + d[i % 2]) * 10) / 10); if (inReach(n)) { if (g.k === 'l') for (const w of onLine(homeOf(g), g)) w.p = w.p.map((v, i) => v + d[i % 2]); g.p = n; delete g.a; } }) : (held && !went && (() => { const n = top0.hi !== held && top0.hi; E.art = n ? n.id : ''; if (!n && hit && hit.kind !== 'walls' && own(hit.r)) S.sel = hit.r.id; })(), refresh())) }; }
        if (room) { E.art = ''; S.sel = room.id; let dx = 0, dy = 0; return { move: q => { dx = q.c[0] - p.c[0]; dy = q.c[1] - p.c[1]; const to = room.cells.map(c => { const [x, y] = c.split(',').map(Number); return `${x + dx},${y + dy}`; }), bad = !!L.blocker(S.d, f, to, room); ghost(room.cells.map(c => { const [x, y] = c.split(',').map(Number); return `<rect x="${(x + dx) * C}" y="${(y + dy) * C}" width="${C}" height="${C}" fill="${bad ? '#cf3f3f' : '#0c5a6d'}" fill-opacity=".35"/>`; }).join('')); }, up: () => (dx || dy ? commit(() => shift(room, dx, dy)) : refresh()) }; }
        const o = pan(p), had = E.art || S.sel; E.art = ''; S.sel = ''; return { move: o.move, up: () => had && refresh() };
      }
      if (t === 'door') {
        const at2 = q => snapOpen(S.d, f, [q.x, q.y], E.open, olen(), { h: E.hinge, reach: reach() }); let n = at2(p), q0 = p; seeOpen(p, n, E.open, olen());
        return { move: q => { q0 = q; n = at2(q); seeOpen(q, n, E.open, olen()); }, up: () => { void q0; if (!n) { ghost(''); return toast('เลื่อนไปใกล้ขอบห้องหรือเส้นผนังก่อน', true); } commit(() => putOpen(n)); } };
      }
      if (t === 'draw') {
        const sel = find(S.sel);
        if (hit && hit.kind !== 'walls' && own(hit.r) && hit.r.id !== S.sel) { S.sel = hit.r.id; refresh(); return null; }
        if (!sel || !own(sel)) { toast('เลือกห้องจากรายการก่อนวาด', true); return null; }
        return rectOp(p, '#0c5a6d', cs => commit(() => {
          if (sel.f !== f.id) { sel.f = f.id; sel.cells = []; }
          const n = cs.filter(c => !R.occupied(S.d, f.id).has(c)), room = capOf(sel) - sel.cells.length;
          if (n.length > room) return toast(`ห้องนี้ใช้ได้ ${capOf(sel)} ช่อง เหลืออีก ${room} ช่อง`, true);
          sel.cells.push(...n); clean(f, n);
        }));
      }
      if (t === 'wall') return rectOp(p, '#4a5d63', cs => commit(() => { const n = cs.filter(c => !occ.has(c)); S.d.walls.push(...n.map(c => ({ o: me(), f: f.id, c }))); clean(f, n); }));
      if (t === 'hall') {
        const how = E.how, del = E.pave === '0', c0 = p.c.join(','), st = new Set(f.stairs.map(c => c.split(',', 2).join(','))), H = new Set(f.halls);
        const put = cs => commit(() => { const x = new Set(cs); if (del) { f.halls = f.halls.filter(c => !x.has(c)); trimTiles(f); return; } const n = [...x].filter(c => !occ.has(c) && !st.has(c)); f.halls.push(...n.filter(c => !H.has(c))); layTile(f, n, E.tile); });
        const tap = () => { // แตะห้อง = เปลี่ยนลายพื้นห้อง
          const x = hit && hit.kind !== 'walls' ? hit.r : null; if (!x) return false; if (x.key) toast('Special Facility ใช้สีตามประเภทห้อง เปลี่ยนลายพื้นได้เฉพาะ Basic Facility', true); else if (own(x)) commit(() => setTx(x, del ? '' : E.tile)); return true; };
        if (how === 'fill') return { move() {}, up: () => { if (tap()) return; if (H.has(c0)) { const g = [...patch(f, c0, tileMap(f))]; return put(g); } if (del) return toast('ตรงนี้ไม่มีพื้นที่ปูไว้', true); const g = bucket(S.d, f, c0, frameOf(S.d)); if (!g) return toast('บริเวณนี้ไม่มีผนังล้อมรอบ ลากกรอบหรือใช้แปรงปูแทน', true); put(g); } };
        if (how === 'rect') { const o = rectOp(p, del ? '#cf5656' : '#0c5a6d', put); let far = false; return { move: q => { if (q.c.join() !== p.c.join()) far = true; o.move(q); }, up: () => { if (!far && tap()) return ghost(''); o.up(); } }; }
        const at = q => [q.u[0] / 10, q.u[1] / 10], S1 = strokeCells(at(p), at(p), +how), ok = c => c.split(',').every(v => Math.abs(v) < R.REACH) && !occ.has(c) && !st.has(c); let l = at(p), far = false;
        const see = () => ghost([...S1].filter(ok).map(k => { const [x, y] = k.split(','); return `<rect x="${x * C}" y="${y * C}" width="${C}" height="${C}" fill="${del ? '#cf5656' : E.tile ? `url(#t-${E.tile})` : '#cfd9d2'}" fill-opacity="${del ? 0.4 : 0.9}" stroke="${del ? '#cf5656' : '#0c5a6d'}" stroke-opacity=".35"/>`; }).join('')); see();
        return { move: q => { const n = at(q); if (q.c.join() !== p.c.join()) far = true; strokeCells(l, n, +how).forEach(c => S1.add(c)); l = n; see(); }, up: () => { if (!far && tap()) return ghost(''); put([...S1].filter(ok)); } };
      }
      if (t === 'roof') {
        const a = [near(p.u[0]), near(p.u[1])]; let b = a; const mk = () => { const q = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; return { k: 'r', m: E.rmat, y: E.rshape, r: E.rshape === 'shed' ? +E.rdir : E.rshape === 'gable' && q[3] - q[1] > q[2] - q[0] ? 90 : 0, p: q }; };
        return { move: q => { b = [near(q.u[0]), near(q.u[1])]; if (b[0] === a[0] || b[1] === a[1]) return ghost(''); const k = Math.max(1, C / E.view.z); show(mk()); lid.querySelector('#gh').insertAdjacentHTML('beforeend', `<text x="${((a[0] + b[0]) / 2) * U}" y="${Math.min(a[1], b[1]) * U - 8 * k}" font-size="${14 * k}" font-weight="700" text-anchor="middle" fill="${INKY}" stroke="${PAPER}" stroke-width="${4 * k}" paint-order="stroke">${Math.abs(b[0] - a[0]) / 10}×${Math.abs(b[1] - a[1]) / 10}</text>`); },
          up: () => { ghost(''); if (Math.abs(b[0] - a[0]) >= 5 && Math.abs(b[1] - a[1]) >= 5) return commit(() => { add(mk()); }); const x = roofAt(...p.u); if (x) { S.tool = 'move'; E.art = x.id; S.sel = ''; return refresh(); } toast('ลากให้ได้ขนาดหลังคาที่ต้องการ', true); } };
      }
      if (t === 'stair') return rectOp(p, '#a5620c', (cs, a, b) => commit(() => {
        const old = cs.length === 1 && L.stairAt(S.d, f, cs[0]); void a; void b;
        if (old) { // แตะบันไดเดิม = หมุนทุกชั้นที่เชื่อมกัน
          const o = ['n', 'e', 's', 'w']; if (old.d === E.dir) E.dir = o[(o.indexOf(E.dir) + 1) % 4]; for (const g of old.floors) { L.dropStair(g, old.cells); L.putStair(S.d, g, old.cells, E.dir); } return;
        }
        const n = cs.filter(c => !occ.has(c)), k = linkTo()[0], g = k !== 'none' && S.d.floors[S.d.floors.indexOf(f) + (k === 'up' ? 1 : -1)]; if (!n.length) return toast('ตรงนี้มีห้องหรือกำแพงอยู่', true);
        L.putStair(S.d, f, n, E.dir); const why = g ? L.putStair(S.d, g, n, E.dir) : ''; if (why) toast(`วางแค่ชั้นนี้ เพราะ${g.name}${why}`, true);
      }));
      if (t === 'erase') {
        const { hi, lo } = topArt(...p.u); let drag = false; const r = rectOp(p, '#cf5656', cs => commit(() => {
          const x = new Set(cs), xs = cs.map(c => c.split(',').map(Number)), b = [Math.min(...xs.map(v => v[0])) * 10, Math.min(...xs.map(v => v[1])) * 10, Math.max(...xs.map(v => v[0])) * 10 + 10, Math.max(...xs.map(v => v[1])) * 10 + 10];
          if (!drag) {
            const drop = a => SEL.del(a); if (hi) return drop(hi);
            const c = cs[0], solid = (hit && own(hit.r)) || f.halls.includes(c) || f.stairs.some(s => s.startsWith(c + ',') || s === c);
            if (!solid) { if (landMap(seen()).has(c)) lay([c], ''); else if (lo) drop(lo); return; }
          } else f.art = paintLand(art(), cs, '', null, R.nid).filter(a => { if (a.k === 'c') return true; const q = boxOf(a); return !(q[0] >= b[0] && q[1] >= b[1] && q[2] <= b[2] && q[3] <= b[3]); });
          for (const m of rooms()) if (own(m) && m.f === f.id) m.cells = m.cells.filter(c => !x.has(c));
          S.d.walls = S.d.walls.filter(w => !(own(w) && w.f === f.id && x.has(w.c)));
          for (const c of cs) { const st = L.stairAt(S.d, f, c); if (st) st.floors.filter(g => g !== f).forEach(g => L.dropStair(g, [c])); } clean(f, cs);
        }));
        return { move: q => { if (q.c.join() !== p.c.join()) drag = true; r.move(q); }, up: r.up };
      }
      if (t === 'line') {
        const a = [near(p.u[0]), near(p.u[1])]; let b = a;
        return { move: q => { b = [near(q.u[0]), near(q.u[1])]; show({ k: 'l', m: lineNow(), p: [...a, ...b] }); }, up: () => { if (a.join() === b.join()) return ghost(''); commit(() => {
          const L = art().at(-1), n = L && L.k === 'l' && !L.z && !L.s && L.m === lineNow() ? L.p.length : 0;
          if (n && n < 590 && L.p[n - 2] === a[0] && L.p[n - 1] === a[1]) { if (L.p[0] === b[0] && L.p[1] === b[1] && n >= 6) L.z = 1; else L.p.push(...b); } else add({ k: 'l', m: lineNow(), p: [...a, ...b] });
        }); } };
      }
      if (t === 'ground' && E.ground === 'rail') { // ราง: จุดอยู่กลางช่องเสมอ
        const P = [[p.c[0] * 10 + 5, p.c[1] * 10 + 5]], mk = () => ({ k: 'g', m: 'rail', p: P.flat(), w: 10, s: 1 });
        return { move: q => { const l = P.at(-1), n = [q.c[0] * 10 + 5, q.c[1] * 10 + 5]; if (n.join() === l.join()) return; if (P.length > 1 && P.at(-2).join() === n.join()) P.pop(); else if (P.length < 280) P.push(n); show(mk()); }, up: () => { if (P.length < 2) return ghost(''); commit(() => add({ ...mk(), p: thin(P, 0.5).flat() })); } };
      }
      if (t === 'ground') {
        const how = E.brush, m = E.ground === 'none' ? '' : E.ground, at = q => [q.u[0] / 10, q.u[1] / 10], sheet = frameOf(S.d), ok = c => { const [x, y] = c.split(',').map(Number); return x >= sheet[0] && x < sheet[2] && y >= sheet[1] && y < sheet[3]; }; if (!ok(p.c.join(','))) { const o = pan(p); return o; } let S1 = new Set(), l = at(p);
        const see = () => { const c = [...S1].filter(ok); ghost(m ? `<g opacity=".85">${under([{ k: 'c', m, p: toRuns(c), o: 1 }])}</g>` : c.map(k => { const [x, y] = k.split(','); return `<rect x="${x * C}" y="${y * C}" width="${C}" height="${C}" fill="#cf5656" fill-opacity=".4"/>`; }).join('')); };
        if (how === 'fill') { S1 = floodLand(p.c.join(','), landMap(seen()), new Set(S.d.walls.filter(w => w.f === f.id).map(w => w.c)), sheet); } else S1 = how === 'rect' ? new Set(cellsIn(p.c, p.c)) : strokeCells(l, l, +how);
        see();
        return { move: q => { if (how === 'fill') return; if (how === 'rect') { const w = Math.abs(q.c[0] - p.c[0]) + 1, h = Math.abs(q.c[1] - p.c[1]) + 1; if (w * h <= 10000) S1 = new Set(cellsIn(p.c, q.c)); } else { const n = at(q); strokeCells(l, n, +how).forEach(c => S1.add(c)); l = n; } see(); },
          up: () => commit(() => lay([...S1].filter(ok), m)) };
      }
      if (t === 'pen') {
        const P = [p.u.map(Math.round)], mk = (pts, z) => ({ k: 'l', m: lineNow(), p: pts.flat(), s: 1, ...(z ? { z: 1 } : {}) });
        return { move: q => { const n = q.u.map(Math.round), l = P.at(-1); if (Math.hypot(n[0] - l[0], n[1] - l[1]) < 2) return; P.push(n); show(mk(P)); }, up: () => {
          let pts = thin(P, 1.2); for (let k = 2; pts.length > 280; k *= 1.6) pts = thin(P, k);
          const [a, b] = [P[0], P.at(-1)], loop = P.length > 8 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 9;
          if (pts.length < 2) return ghost('');
          if (loop) while (pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 12) pts = pts.slice(0, -1);
          commit(() => add(mk(pts, loop && pts.length > 2)));
        } };
      }
      if (t === 'shape') {
        const a = [near(p.u[0]), near(p.u[1])], mk = b => ({ k: 'l', m: lineNow(), z: 1, ...(E.fill ? { f: E.fill } : {}), p: shapePts(E.shape, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) });
        const [dw, dh] = SHAPES[E.shape][2]; let b = null;
        const size = b2 => `<text x="${(a[0] + b2[0]) / 2 * U}" y="${Math.min(a[1], b2[1]) * U - 8}" font-size="15" font-weight="700" text-anchor="middle" fill="#0c5a6d">${Math.abs(b2[0] - a[0]) / 10}×${Math.abs(b2[1] - a[1]) / 10}</text>`;
        return { move: q => { b = [near(q.u[0]), near(q.u[1])]; const s = mk(b); ghost(under([s]) + over([s]).join('') + size(b)); }, up: () => commit(() => { if (!b || Math.abs(b[0] - a[0]) < 10 || Math.abs(b[1] - a[1]) < 10) b = [a[0] + dw * 10, a[1] + dh * 10]; add(mk(b)); }) };
      }
      if (t === 'stamp') {
        const s = STAMPS[E.stamp], base = s[1] * +E.size, plant = PLANTS.includes(E.stamp), out = [];
        const put = (x, y) => { const v = plant && out.length ? 0.75 + Math.random() * 0.5 : 1, j = plant && out.length ? base * 0.25 : 0; out.push({ k: 's', m: E.stamp, p: [spot1(x + (Math.random() - 0.5) * j), spot1(y + (Math.random() - 0.5) * j)], w: Math.max(3, Math.round(base * v)), r: !plant || out.length === 0 && E.srot ? E.srot : ['mushroom', 'stalag', 'crystal'].includes(E.stamp) ? (Math.floor(Math.random() * 24) + 348) % 360 : Math.floor(Math.random() * 360) }); ghost(over(out)[0]); };
        put(...p.u); let l = p.u;
        return { move: q => { if (!plant) { out.length = 0; put(...q.u); return; } if (out.length < 150 && Math.hypot(q.u[0] - l[0], q.u[1] - l[1]) >= base * 0.8) { l = q.u; put(...q.u); } }, up: () => commit(() => { let id; for (const x of out) id = add(x); if (!plant && id) E.art = id; }) };
      }
      if (t === 'text') { const w = Math.round(9 * +E.size); askText('', v => commit(() => add({ k: 't', p: p.u.map(spot1), w, t: v }))); return null; }
      return null;
    }
    box.oncontextmenu = e => { e.preventDefault(); if (me()) openMenu(e, at(e)); };
    box.onpointerdown = e => {
      if (e.button > 1) return; holding = true; e.preventDefault(); const a = document.activeElement; if (a && a !== document.body && a.closest('.plan')) { a.blur(); if (typing(a)) return; } // ออกจากช่องกรอก คีย์ลัดจะได้ใช้ได้
      box.setPointerCapture(e.pointerId); ptr.set(e.pointerId, at(e));
      if (ptr.size === 2) { op = null; ghost(''); const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.px - b.px, a.py - b.py), x: (a.px + b.px) / 2, y: (a.py + b.py) / 2 }; return; }
      if (ptr.size === 1) op = start(at(e), e);
    };
    box.onpointermove = e => {
      onPoint(at(e)); last0 = e;
      // กด Space ค้างแล้วขยับเมาส์ เลื่อนได้เลยโดยไม่ต้องคลิก
      if (!ptr.has(e.pointerId)) { hover(at(e)); if (E.space && last) { E.view.x -= (e.clientX - last[0]) / E.view.z; E.view.y -= (e.clientY - last[1]) / E.view.z; look(); } last = [e.clientX, e.clientY]; return; }
      last = [e.clientX, e.clientY]; ptr.set(e.pointerId, at(e));
      if (pinch && ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.px - b.px, a.py - b.py), x = (a.px + b.px) / 2, y = (a.py + b.py) / 2; E.view.x -= (x - pinch.x) / E.view.z; E.view.y -= (y - pinch.y) / E.view.z; zoom(d / Math.max(1, pinch.d), x, y); pinch = { d, x, y }; return; }
      if (op) for (const c of e.getCoalescedEvents?.() || [e]) op.move(at(c));
    };
    const end = (e, ok) => { ptr.delete(e.pointerId); holding = ptr.size > 0; if (pinch) { if (!ptr.size) pinch = null; return; } const o = op; op = null; if (o && ok) o.up(); else if (o) { ghost(''); o.off?.(); } };
    box.onpointerup = e => end(e, true); box.onpointercancel = e => end(e, false);
    box.onwheel = e => { e.preventDefault(); const p = at(e); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * 0.004), p.px, p.py); const m = lid.querySelector('#mk'); m.innerHTML = marks(); };
  }

  /* ---------- แก้ของ ---------- */
  function resize(a, b, kx, ky) {
    if (a.k === 's' || a.k === 't') { const k = Math.max(kx, ky); return { ...a, w: Math.max(3, Math.min(400, Math.round(a.w * k))) }; }
    return { ...a, p: a.p.map((v, i) => Math.round(b[i % 2] + (v - b[i % 2]) * (i % 2 ? ky : kx))), ...(a.k === 'g' ? { w: Math.max(3, Math.min(400, Math.round(a.w * Math.sqrt(kx * ky)))) } : {}) };
  }
  const deny = t => { if (t) toast('วางไม่ได้: ' + t, true); return !t; };
  const shift = (r, dx, dy) => deny(L.moveRoom(S.d, r, floor(), floor(), dx, dy));
  /** ย้ายห้องไปอีกชั้น ที่เดิมถ้าว่าง ไม่ว่างก็หาที่ใกล้ที่สุด */
  function toFloor(r, id) {
    commit(() => {
      const from = floor(), to = S.d.floors.find(x => x.id === id); let why = L.moveRoom(S.d, r, from, to, 0, 0);
      if (why) { const P = r.cells.map(c => c.split(',').map(Number)); for (let q = 1; q < 40 && why; q++) for (const [dx, dy] of [[q, 0], [-q, 0], [0, q], [0, -q], [q, q], [-q, -q]]) if (why) why = L.moveRoom(S.d, r, from, to, dx, dy); void P; }
      if (deny(why)) { S.floor = id; S.sel = r.id; }
    });
  }
  const stairNow = () => (E.st ? L.stairAt(S.d, floor(), E.st) : null);
  const deco = (r, on) => commit(() => { const n = on ? L.furnish(S.d, floor(), r) : L.clearFurnish(floor(), r); if (!n) toast(on ? 'ห้องนี้ไม่มีที่ว่างพอวางของ' : 'ห้องนี้ไม่มีของที่เว็บจัดไว้'); });
  /* ---------- เมนูคลิกขวา ---------- */
  let ctx = null;
  const shutMenu = () => { ctx?.remove(); ctx = null; };
  function menu(e, title, list) {
    shutMenu(); ctx = document.createElement('div'); ctx.className = 'ctx'; ctx.setAttribute('role', 'menu'); ctx.innerHTML = `<b>${esc(title)}</b>`;
    for (const [t, fn, cls] of list.filter(Boolean)) { const n = document.createElement('button'); n.type = 'button'; n.setAttribute('role', 'menuitem'); n.textContent = t; n.className = cls || ''; n.onclick = ev => { ev.stopPropagation(); shutMenu(); fn(); }; ctx.append(n); }
    document.body.append(ctx); const w = ctx.offsetWidth, h = ctx.offsetHeight; ctx.style.left = Math.max(6, Math.min(e.clientX, innerWidth - w - 6)) + 'px'; ctx.style.top = Math.max(6, Math.min(e.clientY, innerHeight - h - 6)) + 'px'; ctx.querySelector('button')?.focus({ preventScroll: true });
  }
  function openMenu(e, p) {
    const f = floor(), hit = R.occupied(S.d, f.id).get(p.c.join(',')), { hi, lo } = topArt(...p.u), room = hit && hit.kind !== 'walls' && own(hit.r) ? hit.r : null, st = L.stairAt(S.d, f, p.c.join(','));
    S.tool = 'move'; E.art = ''; S.sel = ''; E.st = '';
    const a = hi || (!room && !st && lo);
    if (a && isOpen(a)) { E.art = a.id; refresh(); return menu(e, artName(a), [['สลับด้านที่เปิด', () => DO.oturn('side')], ['สลับบานพับ', () => DO.oturn('hinge')], ['ลบ', () => DO.sel('del'), 'danger']]); }
    if (a) { E.art = a.id; refresh(); return menu(e, artName(a), [a.k === 't' ? ['แก้ข้อความ', () => DO.sel('retext')] : a.k !== 'r' || ROOFS[a.y][1] > 1 ? ['หมุน', () => DO.sel('rot')] : null, ['ทำสำเนา', () => DO.sel('dup')], ['ไว้บนสุด', () => DO.sel('front')], ['ไว้ล่างสุด', () => DO.sel('back')], room && [`เลือกห้อง ${nameOf(room)}`, () => { E.art = ''; S.sel = room.id; refresh(); }], ['ลบ', () => DO.sel('del'), 'danger']]); }
    if (room) { S.sel = room.id; refresh(); return menu(e, nameOf(room), [['แก้รูปห้อง', () => { S.sel = room.id; S.tool = 'draw'; refresh(); }], ['จัดของในห้อง', () => deco(room, true)], ['เอาของที่เว็บจัดออก', () => deco(room, false)], ...S.d.floors.filter(x => x !== f).map(x => [`ย้ายไป${x.name}`, () => toFloor(room, x.id)]), ['เก็บออกจากผัง', () => DO.unplace(room.id), 'danger']]); }
    if (st) { E.st = p.c.join(','); refresh(); return menu(e, 'บันได', [['หมุน', () => DO.strot()], !st.up && S.d.floors[S.d.floors.indexOf(f) + 1] && ['เชื่อมขึ้นชั้นบน', () => DO.stlink('up')], !st.down && S.d.floors[S.d.floors.indexOf(f) - 1] && ['เชื่อมลงชั้นล่าง', () => DO.stlink('down')], ['ลบบันไดทุกชั้นที่เชื่อมกัน', () => DO.stdel(), 'danger']]); }
    refresh(); const wait = rooms().filter(r => own(r) && !r.cells.length && !(r.key && ROOM[r.key].noplan)).slice(0, 8);
    menu(e, f.name, [...wait.map(r => [`วาง ${nameOf(r)} ตรงนี้`, () => DO.auto(r.id, p)]), ['พอดีจอ', () => DO.zoom('fit')]]);
  }
  /** วางประตูหรือหน้าต่าง: ทับของเดิมบนผนังช่วงนั้น แตะซ้ำที่เดิมด้วยแบบเดิม = สลับบานพับ */
  function putOpen(n) {
    const f = floor(), old = clash(f, n), same = old.find(a => a.m === n.m && a.w === n.w && a.r === n.r && a.p.join() === n.p.join());
    if (same) { if (same.h) delete same.h; else same.h = 1; return; } f.art = art().filter(a => !old.includes(a)); add(n);
  }
  /** เปลี่ยนชิ้นเดิมให้ไปอยู่ตามที่ดูดได้ */
  function fitOpen(a, n) { const h = homeOf(a), id = a.id; for (const k of ['a', 'e', 'h']) delete a[k]; Object.assign(a, n, { id }); const x = clash(h, a); h.art = h.art.filter(v => !x.includes(v)); }
  const reOpen = (a, { w = a.w, m = a.m, side = 1, along = 0, h = a.h } = {}) => { const n = snapOpen(S.d, floor(), besideOf(a, side, along), m, w, { h, reach: 0.4 }); if (n) fitOpen(a, n); else Object.assign(a, { m, w, h: h ? 1 : 0, r: side < 0 ? ((a.r || 0) + 180) % 360 : a.r || 0 }); };
  const turn = (a, fn) => { const b = boxOf(a), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; a.p = pairs(a.p).flatMap(([x, y]) => fn(x - cx, y - cy).map((v, i) => Math.round(v + (i ? cy : cx)))); };
  const SEL = {
    r15: a => { a.r = ((a.r || 0) + 15) % 360; }, l15: a => { a.r = ((a.r || 0) + 345) % 360; },
    rot: a => { if (a.k === 'r') a.r = a.y === 'gable' ? (a.r % 180 ? 0 : 90) : ((a.r || 0) + 90) % 360; else if (a.k === 's') a.r = ((a.r || 0) + 90) % 360; else if (a.k !== 't') turn(a, (x, y) => [-y, x]); },
    flip: a => { if (a.k === 's') { if (a.h) delete a.h; else a.h = 1; } else if (a.k !== 't') turn(a, (x, y) => [-x, y]); },
    big: a => Object.assign(a, resize(a, boxOf(a), 1.2, 1.2)), small: a => Object.assign(a, resize(a, boxOf(a), 1 / 1.2, 1 / 1.2)),
    dup: a => { const n = JSON.parse(JSON.stringify(a)); n.id = R.nid(); n.p = n.p.map(v => v + 10); homeOf(a).art.push(n); E.art = n.id; },
    front: a => { const h = homeOf(a); h.art = [...h.art.filter(x => x !== a), a]; }, back: a => { const h = homeOf(a); h.art = [a, ...h.art.filter(x => x !== a)]; },
    del: a => { const h = homeOf(a), on = a.k === 'l' ? onLine(h, a) : []; h.art = h.art.filter(x => x !== a && !on.includes(x)); E.art = ''; },
  };
  const top = () => { const p = document.querySelector('.pane'); if (p) p.scrollTop = 0; };
  const DO = {
    olen: v => { E.lens[E.open] = v; refresh(); }, olen2: v => commit(() => reOpen(picked(), { w: +v })), open2: v => commit(() => reOpen(picked(), { m: v })),
    oturn: v => commit(() => { const a = picked(); reOpen(a, v === 'side' ? { side: -1 } : { h: a.h ? 0 : 1 }); }),
    upr: id => setUp([id], !seenAbove(S.d, find(id))), uphall: id => commit(() => { const g = S.d.floors.find(x => x.id === id); if (g.look === 'all') delete g.look; else g.look = 'all'; }),
    upall: id => { const g = S.d.floors.find(x => x.id === id), R2 = [...S.d.specials, ...S.d.basics].filter(r => r.f === id && r.cells.length), on = !(R2.every(r => seenAbove(S.d, r)) && (!g.halls.length || g.look === 'all')); setUp(R2.map(r => r.id), on, () => { if (on && g.halls.length) g.look = 'all'; else if (!on) delete g.look; }); },
    rtile: k => commit(() => setTx(find(S.sel), k)), rtileall: () => commit(() => { const k = find(S.sel).tx, L2 = S.d.basics.filter(r => r.f === floor().id && r.cells.length); L2.forEach(r => setTx(r, k)); toast(`เปลี่ยนพื้น ${L2.length} ห้องแล้ว`); }),
    tileall: () => commit(() => { const f = floor(); layTile(f, f.halls, E.tile); toast(`ปู${E.tile ? TILES[E.tile][0] : 'พื้นเรียบ'}ทั้ง${f.name} แล้ว`); }),
    undo: () => step(E.undo, E.redo), redo: () => step(E.redo, E.undo),
    full: () => { E.full = !E.full; document.body.classList.toggle('nofull', E.full); refresh(); },
    zoom: v => { if (v === 'fit') { fit(); paint(); } else { zoom(v === 'in' ? 1.35 : 1 / 1.35); paint(); } },
    sel: k => { const a = picked(); if (!a) return; if (k === 'retext') return askText(a.t, v => commit(() => { a.t = v; })); commit(() => { delete a.a; SEL[k](a); }); },
    aline: k => commit(() => { const a = picked(); a.m = k; if (k === 'none' && !a.f) a.f = 'plain'; }), aground: k => commit(() => { picked().m = k; }), afill: k => commit(() => { const a = picked(); if (k) a.f = k; else { delete a.f; if (a.m === 'none') a.m = 'wall'; } }),
    look: k => commit(() => { if (k) floor().look = k; else delete floor().look; }),
    line: k => { E.line = k; if (k === 'none' && !E.fill) E.fill = 'plain'; refresh(); }, fill: k => { E.fill = k; if (!k && E.line === 'none') E.line = 'wall'; refresh(); },
    ry: k => commit(() => { const a = picked(); a.y = k; if (k !== 'shed') a.r = k === 'gable' && a.p[3] - a.p[1] > a.p[2] - a.p[0] ? 90 : 0; }), rm: k => commit(() => { picked().m = k; }), rturn: k => commit(() => { picked().r = +k; }),
    decostair: () => { S.tool = 'stamp'; E.cat = 'บันได'; S.dq = ''; E.stamp = 'stairwood'; top(); refresh(); },
    rooftop: () => { S.tool = 'stamp'; E.cat = 'หลังคา'; S.dq = ''; E.stamp = 'skylight'; if (E.roof === 'off') E.roof = 'see'; top(); refresh(); },
    /** หลังคาคลุมทุกส่วนของบ้านที่ไม่มีชั้นบนทับอยู่ */
    roofall: () => { let n = 0; commit(() => {
      const f = floor(), i = S.d.floors.indexOf(f), up = f.b ? new Set() : new Set(S.d.floors.slice(i + 1).flatMap(g => [...built(S.d, g)])), cells = [...footprint(S.d, f)].filter(c => !up.has(c)), e = 3;
      f.art = art().filter(a => !(a.k === 'r' && a.a)); // กดซ้ำ = เปลี่ยนชุดเดิมที่เว็บคลุมให้
      for (const [x0, y0, x1, y1] of slabs(cells)) { const w = x1 - x0, h = y1 - y0; if (add({ k: 'r', a: 1, m: E.rmat, y: E.rshape, r: E.rshape === 'shed' ? +E.rdir : E.rshape === 'gable' && h > w ? 90 : 0, p: [x0 * 10 - e, y0 * 10 - e, x1 * 10 + e, y1 * 10 + e] })) n++; }
    }); toast(n ? 'คลุมหลังคาแล้ว เปลี่ยนทรงหรือวัสดุแล้วกดอีกครั้งเพื่อเปลี่ยนทั้งชุด' : 'ชั้นนี้มีชั้นบนทับอยู่ทั้งหมด ไปคลุมที่ชั้นบนสุดแทน', !n); },
    /** ผนังตามแนวนอกของบ้าน */
    shell: () => { let n = 0; commit(() => { const m = lineNow() === 'none' ? 'wall' : lineNow(); for (const q of loops(footprint(S.d, floor()))) { const old = art().find(a => a.k === 'l' && a.z && a.p.join() === q.join()); if (old) old.m = m; else add({ k: 'l', m, p: q, z: 1 }); n++; } }); toast(`ล้อมผนังแล้ว ${n} แนว ใส่ประตูได้ที่โหมดประตู/หน้าต่าง`); },
    mode: k => { const m = MODES.find(x => x[0] === k); S.tool = k === 'room' && S.sel ? 'draw' : E.last[k] || (k === 'room' ? (rooms().some(r => own(r) && r.cells.length) ? 'draw' : 'arr') : k === 'ground' ? (mine4() ? 'ground' : 'scene') : m[3][0][0]); E.art = ''; if (k !== 'room' && k !== 'select') S.sel = ''; top(); refresh(); },
    ghost: () => { const k = gkey(floor()); E.ghost[k] = !E.ghost[k]; refresh(); },
    trim: () => { const g = groundOf(S.d), b = used(S.d, S.d.floors, 1); if (!b) return toast('ผังยังว่างอยู่', true); const c = used(S.d), land = used({ ...S.d, basics: [], specials: [], walls: [], floors: S.d.floors.map(f => ({ ...f, halls: [], stairs: [], art: (f.art || []).filter(a => a.k === 'c') })) });
      commit(() => { g.fr = b.map((v, i) => (land && land[i] === c[i] ? c[i] : v)); if (g.fr[2] - g.fr[0] < 4) g.fr[2] = g.fr[0] + 4; if (g.fr[3] - g.fr[1] < 4) g.fr[3] = g.fr[1] + 4; }); fit(); paint(); },
    snapland: () => commit(() => { let n = 0; for (const h of new Set([floor(), baseOf(S.d, floor())])) for (const a of (h.art || []).filter(x => x.k === 'g' && x.m !== 'rail')) { const sh = isShared(a); h.art = paintLand(h.art.filter(x => x !== a), snapFree(a, (g, x, y) => hits(g, x, y)), a.m, sh ? 0 : 1, R.nid); n++; } toast(`จัดพื้นที่ ${n} ชิ้นให้ลงช่องแล้ว กดเลิกทำได้`); }),
    deco: id => deco(find(id), true), undeco: id => deco(find(id), false), tofloor: id => toFloor(find(S.sel), id),
    decoall: () => commit(() => { const L2 = rooms().filter(r => own(r) && r.f === floor().id && r.cells.length); L2.forEach(r => L.furnish(S.d, floor(), r)); toast(L2.length ? `จัดของให้ ${L2.length} ห้องแล้ว กดเลิกทำได้` : 'ชั้นนี้ยังไม่มีห้อง', !L2.length); }),
    arrange: () => { let why = ''; const st = styleNow(), was = snap(); commit(() => {
      why = arrange(S.d, shared() && E.whose === 'all' ? '' : me(), { style: st, floors: STYLES[st][3] ? +E.high : 0, seed: seedNow(), furnish: E.fur, tile: E.tile }); if (why) return restore(was); if (!S.d.floors.some(x => x.id === S.floor) || !rooms().some(r => pool(r) && r.f === S.floor)) S.floor = (S.d.floors.find(x => !x.b && rooms().some(r => pool(r) && r.f === x.id)) || S.d.floors.find(x => rooms().some(r => pool(r) && r.f === x.id)) || groundOf(S.d)).id;
      if (wild()) { const g = groundOf(S.d), q = landOf(S.d, g); scenery(S.d, g, { ...q, type: st === 'air' ? 'sky' : q.type, trees: +E.trees, room: 10, seed: seedNow() }); E.made = landKey(g); }
    }); if (why) return toast(why, true); fit(); paint(); if (aground(S.d)) toast('เรือยังอยู่บนพื้นที่เดิม ติ๊ก "สุ่มพื้นที่รอบฐานใหม่ด้วย" แล้วจัดอีกครั้ง เรือจะลงน้ำ', true); else toast(`จัดเป็น${STYLES[st][0]}แล้ว กดอีกครั้งเพื่อดูแบบอื่น`); },
    scene: () => { const q = sceneNow(), f = floor(), h = earth() ? f : groundOf(S.d); const k0 = keep(); let why = ''; commit(() => { why = scenery(S.d, f, { ...q, trees: +E.trees, room: +E.room, keep: k0, seed: seedNow() }); if (!why && !k0) E.made = landKey(h); }); if (why) return toast(why, true); fit(); paint(); if (k0 && !earth() && aground(S.d)) toast('เรือยังอยู่บนพื้นที่เดิมที่เก็บไว้ เอาติ๊ก "เก็บพื้นที่และต้นไม้ที่วาดไว้แล้ว" ออกแล้วสุ่มอีกครั้ง เรือจะลงน้ำ', true); },
    land: v => { E.land = v; refresh(); }, spin: v => { E.srot = +v ? (E.srot + +v) % 360 : 0; refresh(); },
    doors: () => commit(() => { const x = L.doorless(S.d, own); x.forEach(r => L.addDoor(S.d, r)); toast(`ใส่ประตูให้ ${x.length} ห้องแล้ว`); }),
    strot: () => commit(() => { const st = stairNow(), o = ['n', 'e', 's', 'w', 'c'], d = o[(o.indexOf(st.d) + 1) % 5]; for (const f of st.floors) { L.dropStair(f, st.cells); L.putStair(S.d, f, st.cells, d); } }),
    stdel: () => commit(() => { const st = stairNow(); for (const f of st.floors) L.dropStair(f, st.cells); E.st = ''; }),
    stlink: k => commit(() => { const st = stairNow(), g = S.d.floors[S.d.floors.indexOf(floor()) + (k === 'up' ? 1 : -1)]; if (k === 'up' ? st.up : st.down) L.dropStair(g, st.cells); else deny(L.putStair(S.d, g, st.cells, st.d).replace(/^ติด/, `${g.name}: ติด`)); }),
    auto: (id, p) => commit(() => { const r = find(id), v = E.view, f = floor(), cs = R.autoPlace(S.d, f.id, r, r.key ? R.sizeOf(r) : r.size, p ? [p.x, p.y] : [v.x + W / v.z / 2, v.y + H / v.z / 2]); if (!cs) return toast('ไม่มีที่ว่างแถวนี้ เลื่อนผังไปที่ว่างแล้วลองใหม่', true); r.f = f.id; r.cells = cs; clean(f, cs); S.sel = id; }),
    unplace: id => commit(() => { const r = find(id); r.cells = []; r.f = ''; }),
    copyart: () => commit(() => { const p = refOf(floor()); floor().art = [...art(), ...p.art.filter(a => a.k === 'l').map(a => ({ ...JSON.parse(JSON.stringify(a)), id: R.nid() }))].slice(0, 800); }),
  };
  const act = v => { const i = v.indexOf('|'), k = v.slice(0, i), x = v.slice(i + 1); if ((/^(strot|stdel|stlink)$/.test(k) && !stairNow()) || (/^(aline|aground|afill|ry|rm|rturn|olen2|open2|oturn)$/.test(k) && !picked()) || (/^(rtile|rtileall|tofloor)$/.test(k) && !find(S.sel)) || (/^(auto|unplace|deco|undeco|upr)$/.test(k) && !find(x)) || (/^(uphall|upall)$/.test(k) && !S.d.floors.some(f => f.id === x))) { toast('เพื่อนเพิ่งลบสิ่งนี้ไป', true); return refresh(); } if (DO[k]) DO[k](x); else { E[k] = x; refresh(); } };
  const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const nudgeStair = (st, dx, dy) => { if (deny(L.moveStair(S.d, st, dx, dy))) { const [x, y] = E.st.split(',').map(Number); E.st = `${x + dx},${y + dy}`; } };
  /** ลูกศรขยับสิ่งที่เลือก / Shift + ลูกศรปรับขนาดห้อง */
  function nudge([dx, dy], big) {
    const a = picked(), r = find(S.sel), st = stairNow();
    if (a && isOpen(a)) commit(() => { const t = ((a.r || 0) * Math.PI) / 180; reOpen(a, { along: Math.sign(Math.round((dx * Math.cos(t) + dy * Math.sin(t)) * 10)) * 0.5 }); });
    else if (a) commit(() => { const k = big ? 10 : a.k === 's' || a.k === 't' ? 1 : 2, n = a.p.map((v, i) => Math.round((v + (i % 2 ? dy : dx) * (a.k === 'r' ? 5 : k)) * 10) / 10); if (inReach(n)) { a.p = n; delete a.a; } });
    else if (r && r.f === floor().id && r.cells.length && own(r)) { const q = big && L.rectOf(r); if (big && !q) return false; commit(() => (big ? deny(L.resizeRoom(S.d, floor(), r, [q[0], q[1], q[2] + dx, q[3] + dy], capOf(r))) : shift(r, dx, dy))); } else if (st) commit(() => nudgeStair(st, dx, dy)); else return false;
    return true;
  }
  addEventListener('pointerdown', e => { if (ctx && !ctx.contains(e.target)) shutMenu(); }, true); addEventListener('wheel', shutMenu, { passive: true }); addEventListener('hashchange', shutMenu);
  addEventListener('keydown', e => { if (ctx && e.key === 'Escape') { e.stopImmediatePropagation(); shutMenu(); } }, true);
  addEventListener('keydown', e => {
    if (S.tab !== 'plan' || !S.d || !document.querySelector('#plan') || typing(e.target) || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && E.full) return DO.full();
    if (!me()) return;
    if (e.code === 'Space' && document.querySelector('#plan:hover')) { e.preventDefault(); E.space = true; box?.classList.add('grab'); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? DO.redo() : DO.undo(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); DO.redo(); } else if (S.tool === 'move' && e.target.tagName !== 'SELECT' && ARROW[e.key] && nudge(ARROW[e.key], e.shiftKey)) e.preventDefault(); else if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && /^(Digit|Numpad)\d$/.test(e.code)) { const m = MODES[(+e.code.at(-1) + 9) % 10]; e.preventDefault(); DO.mode(m[0]); } else if ((e.key === 'Delete' || e.key === 'Backspace') && S.tool === 'move' && picked()) { e.preventDefault(); act('sel|del'); } else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && (S.tool === 'stamp' || (S.tool === 'move' && picked()?.k === 's' && !isOpen(picked())))) { e.preventDefault(); const d = e.shiftKey ? 345 : 15; if (S.tool === 'stamp') { E.srot = (E.srot + d) % 360; if (last0) box?.onpointermove?.(last0); refresh(); } else commit(() => { const a = picked(); a.r = ((a.r || 0) + d) % 360; delete a.a; }); }
  });
  addEventListener('keyup', e => { if (e.code === 'Space' && E.space) { e.preventDefault(); E.space = false; box?.classList.remove('grab'); } });
  addEventListener('blur', () => { E.space = false; box?.classList.remove('grab'); });
  /** มีของใหม่จากเพื่อนระหว่างที่เราแก้อยู่: ใส่ของเพื่อนลงในประวัติเลิกทำด้วย กดเลิกทำแล้วงานของเพื่อนจะไม่หาย */
  function rebase(base, doc) {
    const fix = j => { const o = JSON.parse(j), at = new Map(o.at.map(x => [x[0], x])), past = k => S.d[k].map(r => (at.has(r.id) ? (q => (r.key ? q : setTx(q, at.get(r.id)[3])))({ ...r, f: at.get(r.id)[1], cells: at.get(r.id)[2] }) : r)), d = merge(base, { ...S.d, floors: o.floors, walls: o.walls, specials: past('specials'), basics: past('basics') }, doc, me()).doc; return JSON.stringify({ floors: d.floors, walls: d.walls, at: L.roomsOf(d).filter(own).map(r => [r.id, r.f, r.cells, r.tx || '']) }); };
    E.undo = E.undo.slice(-20).map(fix); E.redo = E.redo.slice(-20).map(fix);
  }
  return { html, wire, act, tidy, floor, rebase, drawPeers, busy: () => holding || !!ctx, reset: () => { E.undo = []; E.redo = []; E.art = ''; E.st = ''; shutMenu(); }, leave: () => { holding = false; shutMenu(); E.full = false; document.body.classList.remove('nofull'); }, toggle: (k, v) => {
    if (k === 'upsee') return setUp([S.sel], v);
    if (k.startsWith('ft-')) { const q = sceneNow().feats, n = k.slice(3); E.feats = v ? [...new Set([...q, n])] : q.filter(x => x !== n); return refresh(); } if (['fur', 'wild', 'keep', 'ssnap'].includes(k)) { E[k] = v; return refresh(); }
    if (k === 'only') { E.only[onlyKey()] = v; refresh(); } else if (k === 'aonly') commit(() => { const a = picked(), h = homeOf(a), to = v ? floor() : baseOf(S.d, floor()); a.o = v ? 1 : 0; if (h !== to) { h.art = h.art.filter(x => x !== a); to.art = [...(to.art || []), a]; } }); else { E[k] = v; refresh(); }
  }, settle, commit };
}
