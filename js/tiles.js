// ลายพื้นทางเดิน (ตกแต่งอย่างเดียว ไม่มีผลทางกฎ ไม่คิด GP) เก็บใน floor.ht = ["x,y,ลาย"] ช่องที่ไม่มีในนี้ = พื้นเรียบแบบเดิม
const C = 28;
let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = L => L[Math.floor(rnd() * L.length)], n1 = v => +v.toFixed(1);
/** ไม้กระดาน: แถวละครึ่งช่อง รอยต่อเหลื่อมกัน สีแต่ละแผ่นต่างกันเล็กน้อย */
function planks(tones, line, grain) {
  const W = C * 6, H = C * 3, h = C / 2; let o = '';
  for (let r = 0; r < H / h; r++) {
    const cut = [0, 1, 2].map(i => ((i * 2 + [0, 0.9, 1.5, 0.4, 1.2, 1.8][r]) * C) % W).sort((a, b) => a - b);
    cut.forEach((x, i) => { const w = (i < 2 ? cut[i + 1] : cut[0] + W) - x, t = pick(tones), y = r * h, g = y + 3 + rnd() * 7, one = X => `<rect x="${n1(X)}" y="${y}" width="${n1(w)}" height="${h}" fill="${t}" stroke="${line}" stroke-width="1"/><path d="M${n1(X + 6)} ${n1(g)}q${n1(w / 4)} ${n1(rnd() * 3 - 1.5)} ${n1(w / 2)} 0" fill="none" stroke="${grain}" stroke-width=".8"/><circle cx="${n1(X + 3)}" cy="${y + 7}" r=".9" fill="${line}"/><circle cx="${n1(X + w - 3)}" cy="${y + 7}" r=".9" fill="${line}"/>`; o += one(x) + (x + w > W ? one(x - W) : ''); });
  }
  return [W, H, o];
}
/** ปาร์เกต์สานตะกร้า */
function parquet() {
  let o = ''; const T = ['#c08a50', '#b67e45', '#ca965c', '#ab733c'];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const f = (i + j) % 2, x = i * C + (f ? k * 7 : 0), y = j * C + (f ? 0 : k * 7); o += `<rect x="${x}" y="${y}" width="${f ? 7 : C}" height="${f ? C : 7}" fill="${pick(T)}" stroke="#8a5a2a" stroke-width=".7"/>`; }
  return [C * 4, C * 4, o];
}
/** แผ่นหินขนาดไม่เท่ากัน */
function flags(tones, line, crack) {
  const N = 6, used = new Set(), W = C * N; let o = '';
  const free = (x, y, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (x + a >= N * 2 || y + b >= N * 2 || used.has(`${x + a},${y + b}`)) return false; return true; };
  for (let y = 0; y < N * 2; y++) for (let x = 0; x < N * 2; x++) { if (used.has(`${x},${y}`)) continue; const [w, h] = [[3, 2], [2, 3], [2, 2], [3, 3], [2, 1], [1, 2], [1, 1]].sort(() => rnd() - 0.6).find(q => free(x, y, ...q));
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) used.add(`${x + a},${y + b}`); const X = x * 14, Y = y * 14, P = w * 14, Q = h * 14;
    o += `<rect x="${X + 1}" y="${Y + 1}" width="${P - 2}" height="${Q - 2}" rx="3.5" fill="${pick(tones)}"/><path d="M${X + 4} ${Y + 2.6}h${P - 8}" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>`; if (w * h > 3 && rnd() > 0.45) o += `<path d="M${n1(X + P * 0.3)} ${n1(Y + Q * 0.4)}l${n1(4 + rnd() * 5)} ${n1(3 + rnd() * 3)}l5 -2" fill="none" stroke="${crack}" stroke-width="1"/>`; }
  return [W, W, `<rect width="${W}" height="${W}" fill="${line}"/>${o}`];
}
/** หินกรวดกลม */
function cobble() {
  const W = C * 4, d = 14; let o = `<rect width="${W}" height="${W}" fill="#8d918c"/>`;
  for (let j = 0; j < W / d; j++) for (let i = 0; i < W / d; i++) { const x = i * d + (j % 2 ? 7 : 0) + 7, y = j * d + 7, rx = n1(6 + rnd() * 0.8), ry = n1(5.6 + rnd()), t = pick(['#b9bcb4', '#c6c7bd', '#aeb2ad', '#bdb6a8']), one = X => `<ellipse cx="${X}" cy="${y}" rx="${rx}" ry="${ry}" fill="${t}"/><path d="M${X - 3} ${y - 2.6}q3 -2 6 0" fill="none" stroke="#fff" stroke-opacity=".45"/>`; o += one(x) + (x + 7 > W ? one(x - W) : ''); }
  return [W, W, o];
}
function marble() {
  let o = ''; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = (i + j) % 2, x = i * C, y = j * C; o += `<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="${k ? '#5d7077' : '#eceae3'}"/><path d="M${n1(x + 3 + rnd() * 6)} ${n1(y + 4 + rnd() * 8)}q${n1(5 + rnd() * 4)} ${n1(2 + rnd() * 6)} ${n1(9 + rnd() * 6)} ${n1(5 + rnd() * 8)}" fill="none" stroke="${k ? '#8fa2a8' : '#c5c3ba'}" stroke-width="1.1"/>`; }
  return [C * 4, C * 4, o];
}
function brick() {
  const W = C * 3; let o = `<rect width="${W}" height="${W}" fill="#d9c3ad"/>`; for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const w = 21, h = W / 9, x = i * w + (j % 2 ? 10.5 : 0), t = pick(['#b4664a', '#a95c42', '#c07355', '#9d533c']), one = X => `<rect x="${X + 0.8}" y="${n1(j * h + 0.8)}" width="${w - 1.6}" height="${n1(h - 1.6)}" rx="1" fill="${t}"/>`; o += one(x) + (x + w > W ? one(x - W) : ''); }
  return [W, W, o];
}
const mosaic = () => [C, C, `<rect width="${C}" height="${C}" fill="#e8dcc0"/><path d="M14 2L26 14L14 26L2 14Z" fill="#2f7d86"/><path d="M14 7.5L20.5 14L14 20.5L7.5 14Z" fill="#e0b45a"/><circle cx="14" cy="14" r="2.4" fill="#8c3f35"/><path d="M0 0h6L0 6zM28 0v6l-6-6zM0 28v-6l6 6zM28 28h-6l6-6z" fill="#8c3f35"/><path d="M0 0H28V28" fill="none" stroke="#bfae8a" stroke-width=".8"/>`];
const plate = () => { let o = `<rect width="56" height="56" fill="#9fb0b9"/>`; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) o += `<path d="M-2.4 0H2.4" transform="translate(${i * 7 + 3.5} ${j * 7 + 3.5}) rotate(${(i + j) % 2 ? 45 : -45})" stroke="#c9d6dc" stroke-width="1.7" stroke-linecap="round"/>`; return [56, 56, `${o}<path d="M0 0H56V56H0Z" fill="none" stroke="#647783" stroke-width="2"/>${[[4, 4], [52, 4], [4, 52], [52, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#b98328" stroke="#6d4d16" stroke-width=".7"/>`).join('')}`]; };
const carpet = (a, b, g) => [C, C, `<rect width="${C}" height="${C}" fill="${a}"/><path d="M14 0L28 14L14 28L0 14Z" fill="${b}"/><path d="M14 5q5 4 0 9q-5 -5 0 -9M14 23q5 -4 0 -9q-5 5 0 9M5 14q4 5 9 0q-5 -5 -9 0M23 14q-4 5 -9 0q5 -5 9 0" fill="${g}"/><path d="M0 -3l3 3l-3 3l-3 -3zM28 -3l3 3l-3 3l-3 -3zM0 25l3 3l-3 3l-3 -3zM28 25l3 3l-3 3l-3 -3z" fill="${g}"/>`];
const dirt = () => { let o = '<rect width="84" height="84" fill="#c7a87c"/>'; for (let i = 0; i < 34; i++) { const x = 5 + rnd() * 74, y = 5 + rnd() * 74, k = rnd(); o += k > 0.4 ? `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(0.9 + rnd() * 1.6)}" fill="${pick(['#a98a60', '#dcc39b', '#9c8f7c'])}"/>` : `<path d="M${n1(x)} ${n1(y)}q4 -2 7 0" fill="none" stroke="#b08f63" stroke-width="1.2" stroke-linecap="round"/>`; } return [84, 84, o]; };

/** ลาย → [ชื่อ, [กว้าง, สูง, ภาพ]] */
export const TILES = {
  wood: ['ไม้', planks(['#d3a870', '#cb9e65', '#dab27c', '#c69860'], '#96693a', '#b0814b')], dark: ['ไม้เข้ม', planks(['#7d5434', '#744c2e', '#865c3b', '#6b452a'], '#46290f', '#5d3a20')], parquet: ['ปาร์เกต์', parquet()],
  stone: ['แผ่นหิน', flags(['#bfc5c1', '#b3bab7', '#c9cdc6', '#a9b1af'], '#7e8886', '#8b9592')], sand: ['หินทราย', flags(['#e0cba0', '#d8c094', '#e8d6b0', '#cfb588'], '#a58d62', '#b59c70')], cobble: ['หินกรวด', cobble()],
  brick: ['อิฐ', brick()], marble: ['หินอ่อน', marble()], mosaic: ['โมเสก', mosaic()], plate: ['แผ่นเหล็ก', plate()], red: ['พรมแดง', carpet('#8f2d35', '#a63a41', '#e0b45a')], blue: ['พรมน้ำเงิน', carpet('#274a6b', '#31597f', '#d9c48a')], dirt: ['ดินอัด', dirt()],
};
export const isTile = k => Object.prototype.hasOwnProperty.call(TILES, k);
export const TILE_DEFS = Object.entries(TILES).map(([k, [, [w, h, a]]]) => `<pattern id="t-${k}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${a}</pattern>`).join('');
/** ลายพื้นของ Basic Facility (r.tx) */
export function setTx(r, k) { if (isTile(k)) r.tx = k; else delete r.tx; return r; }
const cell = c => c.split(',', 2).join(',');
/** ลายของแต่ละช่อง */
export const tileMap = f => new Map((f.ht || []).map(t => [cell(t), t.slice(cell(t).length + 1)]));
/** ปูลายลงบนช่อง m = '' คือพื้นเรียบ */
export function layTile(f, cells, m) { const x = new Set(cells), L = (f.ht || []).filter(t => !x.has(cell(t))); if (m) L.push(...[...x].map(c => `${c},${m}`)); trimTiles(f, L); }
/** เอาลายของช่องที่ไม่ใช่ทางเดินแล้วออก */
export function trimTiles(f, L = f.ht) { if (!L) return f; const h = new Set(f.halls), out = L.filter(t => h.has(cell(t))); if (out.length) f.ht = out; else delete f.ht; return f; }
