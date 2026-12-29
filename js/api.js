import { API_URL } from './config.js';
export const DEMO = !API_URL;
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* เบราว์เซอร์ไม่ให้เก็บ */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };
export const store = ls;

const MSG = {
  login: 'เข้าสู่ระบบก่อนนะ', forbidden: 'ไม่มีสิทธิ์แก้ส่วนนี้', conflict: 'มีคนอื่นแก้ฐานนี้ไปก่อน', overlap: 'มีห้องทับกันในผัง ลองโหลดหน้าใหม่แล้วจัดอีกครั้ง',
  floor_in_use: 'ลบชั้นนี้ไม่ได้ ยังมีห้องของเพื่อนอยู่', mobile_wall: 'Bastion เคลื่อนที่มีกำแพงป้องกันไม่ได้ ลบกำแพงก่อน', haunted_locked: 'ห้องผีสิงเปลี่ยนหรือรื้อไม่ได้จนกว่าจะหายผีสิง (ใช้ Ancient Altar)',
  bad_invite: 'ลิงก์ชวนใช้ไม่ได้แล้ว ขอลิงก์ใหม่จากเจ้าของฐาน', no_place: 'เลือกที่ตั้งก่อน', no_port: 'ฐานเคลื่อนที่ต้องเลือกท่าประจำที่จอดเรือได้', no_plan: 'เลือก Order ก่อน', bad_choice: 'ห้องที่เลือกใช้ไม่ได้ ลองเลือกใหม่', bad_pick: 'ผลที่ต้องเลือกเปลี่ยนไปแล้ว โหลดหน้าใหม่แล้วเลือกอีกครั้ง', turn_held: 'ฐานนี้มี Bastion turn ที่รอเลือกผลเหตุการณ์อยู่ ให้คนที่ทำ turn นั้นเลือกในแท็บ Bastion turn ก่อน', discord: 'บันทึกในเว็บแล้ว แต่โพสต์ลง Discord ไม่สำเร็จ กดส่งอีกครั้งได้ที่แท็บภาพรวม', bad_image: 'ภาพผังใหญ่เกินไป ส่งไป Discord ไม่ได้',
  full: 'ฐานนี้มีสมาชิกครบ 8 คนแล้ว',
  too_many: 'มี Bastion ครบ 10 แห่งแล้ว', last_member: 'เหลือคนสุดท้ายแล้ว ให้ลบ Bastion แทน', no_name: 'ใส่ชื่อ Bastion ก่อน', no_char: 'เลือก Character ก่อน ถ้าเลือกแล้วยังไม่ได้ ให้โหลดหน้าใหม่', roster: 'ดึงรายชื่อตัวละครไม่ได้ตอนนี้ ลองใหม่อีกครั้ง', too_big: 'ภาพวาดในผังเยอะเกินไป ลองลบบางส่วนหรือรวมเส้น', no_floor: 'ต้องมีชั้นบนดินอย่างน้อย 1 ชั้น', not_found: 'ไม่พบ Bastion นี้',
};
export class ApiError extends Error { constructor(code) { super(MSG[code] || 'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง'); this.code = code; } }

/* ---------- โหมดทดลอง: ใช้โค้ดชุดเดียวกับ Worker แต่เก็บในเบราว์เซอร์ ---------- */
export const DEMO_USERS = [{ uid: '1', name: 'ผู้เล่น A' }, { uid: '2', name: 'ผู้เล่น B' }, { uid: '3', name: 'DM ทดลอง', dm: true }];
const DEMO_CHARS = { 1: [['Maren Holloway', 'Diviner Wizard 9', 9], ['Tobin Ashe', 'Rogue 3', 3], ['Sela Quill', 'Bard', 0]], 2: [['Orrin Vale', 'Battle Master Fighter 7', 7]] }; // ตัวละครสมมติ
const demoUser = () => DEMO_USERS.find(u => u.uid === ls.get('hb_demo_user')) || null;
let mem = null;
const grown = () => JSON.parse(ls.get('hb_growth') || '{}');
async function demoCall(method, path, body) {
  const { default: w } = await import('../worker/worker.js');
  mem = mem || JSON.parse(ls.get('hb_demo') || '{}');
  if (ls.get('hb_sample') !== '7') { // ฐานตัวอย่างรุ่นใหม่ แทนของเดิมเฉพาะที่ยังไม่เคยแก้
    const { default: x } = await import('./sample.js'), had = mem[x.doc.id]; if (had ? had.doc.updated === x.doc.updated : !ls.get('hb_sample')) { mem[x.doc.id] = { ver: x.ver, doc: x.doc }; const g = grown(); g[x.doc.id] = x.growth; ls.set('hb_growth', JSON.stringify(g)); } ls.set('hb_sample', '7'); ls.set('hb_demo', JSON.stringify(mem)); }
  const save = () => ls.set('hb_demo', JSON.stringify(mem)), cp = o => JSON.parse(JSON.stringify(o));
  const st = {
    chars: async uid => (DEMO_CHARS[uid] || []).map(([name, cls, level], i) => ({ id: `demo${uid}${i}`, name, cls, level })),
    list: async () => Object.values(mem).map(cp).sort((a, b) => b.doc.updated - a.doc.updated),
    get: async id => (mem[id] ? cp(mem[id]) : null),
    insert: async d => { mem[d.id] = { ver: 1, doc: cp(d) }; save(); },
    update: async (d, ver) => { if (mem[d.id].ver !== ver) return false; mem[d.id] = { ver: ver + 1, doc: cp(d) }; save(); return true; },
    remove: async id => { delete mem[id]; save(); const g = grown(); delete g[id]; ls.set('hb_growth', JSON.stringify(g)); },
    snaps: async id => (grown()[id] || []).map(({ n, ts, meta }) => ({ n, ts, ...meta })), snap: async (id, n) => (grown()[id] || []).find(x => x.n === n)?.data,
    putSnap: async (id, n, ts, meta, data) => { const g = grown(); g[id] = [...(g[id] || []).filter(x => x.n !== n), { n, ts, meta, data }].sort((a, b) => a.n - b.n); ls.set('hb_growth', JSON.stringify(g)); },
    dropSnap: async (id, n) => { const g = grown(); g[id] = (g[id] || []).filter(x => x.n !== n); ls.set('hb_growth', JSON.stringify(g)); },
  };
  try { return await w._api(st, demoUser(), method, path, cp(body || {})); } catch (e) { if (!e.code) console.error(e); throw new ApiError(e.code); }
}

/* ---------- ของจริง ---------- */
export async function call(method, path, body) {
  if (DEMO) return demoCall(method, path, body);
  const h = {}, t = ls.get('hb_token');
  if (t) h.Authorization = 'Bearer ' + t;
  const form = body instanceof FormData;
  if (body && !form) h['Content-Type'] = 'application/json';
  let r, j;
  try { r = await fetch(API_URL + path, { method, headers: h, body: form ? body : body && JSON.stringify(body) }); j = await r.json(); } catch { throw new ApiError('network'); }
  if (!r.ok) { if (j.error === 'login') ls.del('hb_token'); throw new ApiError(j.error); }
  return j;
}
export function login(uid) {
  if (DEMO) { ls.set('hb_demo_user', uid || '1'); return location.reload(); }
  const n = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  try { sessionStorage.setItem('hb_n', n); sessionStorage.setItem('hb_back', location.hash); } catch { /* */ }
  location.href = `${API_URL}/auth/login?n=${n}`;
}
export function logout() { ls.del('hb_token'); ls.del('hb_demo_user'); location.reload(); }
/** รับผลล็อกอินที่กลับมาหลัง # คืนข้อความผิดพลาด (ถ้ามี) */
export function takeLogin() {
  const q = new URLSearchParams(location.hash.slice(1)), err = q.get('err'), token = q.get('token');
  if (!err && !token) return '';
  let n = '', back = '';
  try { n = sessionStorage.getItem('hb_n'); back = sessionStorage.getItem('hb_back') || ''; sessionStorage.removeItem('hb_n'); } catch { /* */ }
  history.replaceState(null, '', location.pathname + (back.startsWith('#/') ? back : '#/'));
  if (token && n && q.get('n') === n) { ls.set('hb_token', token); return ''; }
  return { not_member: 'บัญชี Discord นี้ยังไม่ได้อยู่ในเซิร์ฟเวอร์ Halcyon', cancel: 'ยกเลิกการเข้าสู่ระบบแล้ว' }[err] || 'เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง';
}
