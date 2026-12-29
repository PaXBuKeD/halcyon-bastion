// โพสต์ลง forum Bastion ผ่าน webhook ของ Tally (secret: DISCORD_WEBHOOK)
import { postText, isHaunted } from '../js/rules.js';
import { GUIDE, GUIDE_TITLE, GUIDE_EXAMPLE } from '../js/guide.js';

const UA = 'DiscordBot (https://github.com/PaXBuKeD/halcyon-bastion, 1.0)';
const GOLD = 0xe0a94a, COLOR = { build: 0x4690cf, turn: 0x62a552, haunt: 0x9a78dd };
const TITLE = { build: '🔨 ก่อสร้าง', turn: '🏡 Bastion turn', haunt: '👻 เหตุการณ์ผีสิง' };
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/[\ud800-\udbff]$/, '') + '…' : s);
const wait = ms => new Promise(r => setTimeout(r, ms));

/** แท็กของ thread ตามสภาพของฐาน (ID อยู่ใน wrangler.toml) */
export const tagsOf = (env, doc) => [doc.members.length > 1 ? env.TAG_SHARED : env.TAG_SOLO, doc.kind === 'mobile' && env.TAG_MOBILE, (doc.specials.some(isHaunted) || (doc.hauntedStart && !doc.specials.length)) && env.TAG_HAUNTED].filter(Boolean);
/** แก้แท็กและชื่อ thread หลังสร้างแล้ว webhook ทำไม่ได้ ต้องใช้บอท (secret BOT_TOKEN ไม่ใส่ก็ได้) */
async function retag(env, thread, body) {
  if (!env.BOT_TOKEN) return false;
  const r = await fetch('https://discord.com/api/v10/channels/' + thread, { method: 'PATCH', headers: { 'User-Agent': UA, Authorization: 'Bot ' + env.BOT_TOKEN.trim(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) console.error('retag ' + r.status); return r.ok;
}
async function hook(env, method, path, query, payload, files = []) {
  const u = new URL(env.DISCORD_WEBHOOK.trim().replace(/\/$/, '') + path);
  for (const [k, v] of Object.entries(query)) if (v) u.searchParams.set(k, v);
  for (let i = 0; ; i++) {
    let body, headers = { 'User-Agent': UA };
    if (files.length) { body = new FormData(); body.set('payload_json', JSON.stringify(payload)); files.forEach((f, n) => body.set(`files[${n}]`, f.file, `plan-${n}.png`)); } else { body = JSON.stringify(payload); headers['Content-Type'] = 'application/json'; }
    const r = await fetch(u, { method, headers, body });
    if (r.status === 429 && i < 2) { const j = await r.json().catch(() => ({})); await wait(Math.min(4000, (Number(j.retry_after) || 1) * 1000 + 100)); continue; }
    if (r.ok) return r.status === 204 ? {} : r.json();
    const j = await r.json().catch(() => ({}));
    throw Object.assign(new Error(`Discord ${r.status} ${j.code || ''} ${j.message || ''}`), { status: r.status, gone: r.status === 404 || [10003, 10008].includes(j.code) });
  }
}

/** หัวโพสต์: สรุปฐาน + ภาพผังแต่ละชั้น */
export function headPayload(doc, link, files = []) {
  const cover = doc.images[0] && doc.images[0].url;
  const embeds = [{
    title: cut(doc.name, 250), url: link, color: GOLD, description: cut(postText(doc), 3900),
    ...(files[0] ? { image: { url: 'attachment://plan-0.png' } } : {}), ...(cover ? { thumbnail: { url: cover } } : {}),
    footer: { text: files[0] ? `ผัง: ${files[0].name} · อัปเดตเองทุกครั้งที่แก้ฐานในเว็บ` : 'อัปเดตเองทุกครั้งที่แก้ฐานในเว็บ' }, timestamp: new Date(doc.updated).toISOString(),
  }, ...files.slice(1).map((f, i) => ({ title: cut(`ผัง: ${f.name}`, 250), color: GOLD, image: { url: `attachment://plan-${i + 1}.png` } }))];
  const ids = doc.members.map(m => m.uid).filter(x => /^\d{5,25}$/.test(x));
  return { content: ids.map(x => `<@${x}>`).join(' '), embeds, attachments: files.map((f, id) => ({ id, filename: `plan-${id}.png` })), allowed_mentions: { users: ids } };
}
export function logPayload(doc, l) {
  const m = doc.members.find(x => x.id === l.o);
  return { embeds: [{ author: { name: cut(m ? m.char : doc.name, 250) }, title: TITLE[l.kind], color: COLOR[l.kind], description: cut(l.text, 4000), timestamp: new Date(l.ts).toISOString() }], allowed_mentions: { parse: [] } };
}

/**
 * ทำให้ thread ตรงกับเว็บ: สร้าง thread ถ้ายังไม่มี, แก้หัวโพสต์ (เฉพาะตอนมี files ส่งมา), โพสต์บันทึกที่ยังไม่ได้ส่ง
 * เรียกซ้ำได้ ของที่ส่งไปแล้วไม่ส่งซ้ำ
 */
export async function sync(store, env, id, files = null) {
  if (!env.DISCORD_WEBHOOK) return false;
  const save = async fn => { for (let i = 0; i < 6; i++) { const row = await store.get(id); if (!row) return null; if (fn(row.doc) === false) return null; if (await store.update(row.doc, row.ver)) return row.doc; } return null; };
  // กันสร้าง thread ซ้ำเมื่อกดพร้อมกัน
  let doc = null;
  for (let i = 0; i < 5 && !doc; i++) { doc = await save(d => { d.post = d.post || {}; if (d.post.lock > Date.now() - 25000) return false; d.post.lock = Date.now(); return true; }); if (!doc) { if (!await store.get(id)) return false; await wait(700); } }
  if (!doc) return false;
  const P = { ...doc.post }, look = JSON.stringify([cut(doc.name, 95), tagsOf(env, doc)]), sent = [], link = env.SITE_URL + '#/b/' + id; let err = null;
  try {
    if (files) {
      const payload = headPayload(doc, link, files);
      for (let i = 0; i < 3; i++) try {
        if (P.thread && P.msg) await hook(env, 'PATCH', '/messages/' + P.msg, { thread_id: P.thread }, payload, files);
        else if (P.thread) P.msg = (await hook(env, 'POST', '', { wait: 'true', thread_id: P.thread }, payload, files)).id;
        else { const r = await hook(env, 'POST', '', { wait: 'true' }, { ...payload, thread_name: cut(doc.name, 95), ...(tagsOf(env, doc).length ? { applied_tags: tagsOf(env, doc) } : {}) }, files); P.thread = r.channel_id; P.msg = r.id; P.face = look; }
        P.v = doc.pv || 0; break;
      } catch (e) { if (e.status === 400 && payload.embeds[0].thumbnail) { delete payload.embeds[0].thumbnail; continue; } // Discord ไม่รับลิงก์ภาพหน้าปก โพสต์ต่อโดยไม่มีภาพนั้น
        if (!e.gone || i > 1 || !P.thread) throw e; P.thread = P.msg = ''; P.guide = []; } // thread หรือหัวโพสต์ถูกลบไปแล้ว สร้างใหม่
    }
    if (P.thread) for (const l of doc.log.filter(x => !x.sent).sort((a, b) => a.ts - b.ts).slice(0, 10)) { await hook(env, 'POST', '', { wait: 'true', thread_id: P.thread }, logPayload(doc, l)); sent.push(l.id); }
    if (P.thread && !P.guide?.length && P.face !== look && await retag(env, P.thread, { name: cut(doc.name, 95), applied_tags: tagsOf(env, doc) })) P.face = look; // แก้ไม่สำเร็จไม่กระทบโพสต์ ลองใหม่ครั้งหน้า
  } catch (e) { err = e; console.error(e.message); }
  await save(d => { d.post = { thread: P.thread || '', msg: P.msg || '', v: P.v || 0, face: P.face || '', lock: 0, ...(P.guide?.length ? { guide: P.guide } : {}) }; if (P.thread) d.thread = `https://discord.com/channels/${env.GUILD_ID}/${P.thread}`; for (const l of d.log) if (sent.includes(l.id)) l.sent = 1; });
  return !err;
}
/** โพสต์วิธีใช้: เปิด thread ใหม่ หรือแก้ข้อความเดิม / P = { thread, guide: [message id] } แก้ในที่ เรียกซ้ำต่อจากที่ค้างได้ */
export async function postGuide(env, P, tags) {
  const L = [...GUIDE.map(g => ({ embeds: [{ title: g.t, description: g.b, color: GOLD, ...(g.img ? { image: { url: env.SITE_URL + g.img } } : {}) }] })), { content: GUIDE_EXAMPLE }].map(x => ({ ...x, allowed_mentions: { parse: [] } }));
  for (let i = 0; i < L.length; i++) {
    if (P.guide[i]) try { await hook(env, 'PATCH', '/messages/' + P.guide[i], { thread_id: P.thread }, L[i]); continue; } catch (e) { if (!e.gone || i) throw e; P.thread = P.msg = ''; P.guide = []; } // โพสต์ถูกลบไปแล้ว เปิดใหม่
    if (P.thread) P.guide[i] = (await hook(env, 'POST', '', { wait: 'true', thread_id: P.thread }, L[i])).id;
    else { const r = await hook(env, 'POST', '', { wait: 'true' }, { ...L[i], thread_name: GUIDE_TITLE, ...(tags.length ? { applied_tags: tags } : {}) }); P.thread = r.channel_id; P.guide[0] = r.id; }
  }
}
/** บอกใน thread ว่าฐานถูกลบออกจากเว็บ และเปลี่ยนแท็กเป็นทิ้งร้าง (ไม่ลบ thread) */
export async function goodbye(env, doc) {
  if (!doc.post || !doc.post.thread) return;
  if (env.DISCORD_WEBHOOK) await hook(env, 'POST', '', { thread_id: doc.post.thread }, { content: '🏚️ Bastion นี้ถูกลบออกจากเว็บแล้ว', allowed_mentions: { parse: [] } }).catch(e => console.error(e.message));
  if (env.TAG_ABANDONED) await retag(env, doc.post.thread, { applied_tags: [env.TAG_ABANDONED] }).catch(e => console.error(e.message));
}
