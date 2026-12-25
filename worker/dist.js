// สร้างด้วย npm run build ห้ามแก้ไฟล์นี้ตรง ๆ วางทั้งไฟล์ใน Cloudflare Worker

// js/tiles.js
var C = 28;
var s = 11;
var rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
var pick = (L) => L[Math.floor(rnd() * L.length)];
var n1 = (v) => +v.toFixed(1);
function planks(tones, line, grain) {
  const W = C * 6, H = C * 3, h = C / 2;
  let o2 = "";
  for (let r = 0; r < H / h; r++) {
    const cut2 = [0, 1, 2].map((i) => (i * 2 + [0, 0.9, 1.5, 0.4, 1.2, 1.8][r]) * C % W).sort((a, b) => a - b);
    cut2.forEach((x, i) => {
      const w = (i < 2 ? cut2[i + 1] : cut2[0] + W) - x, t = pick(tones), y = r * h, g = y + 3 + rnd() * 7, one = (X) => `<rect x="${n1(X)}" y="${y}" width="${n1(w)}" height="${h}" fill="${t}" stroke="${line}" stroke-width="1"/><path d="M${n1(X + 6)} ${n1(g)}q${n1(w / 4)} ${n1(rnd() * 3 - 1.5)} ${n1(w / 2)} 0" fill="none" stroke="${grain}" stroke-width=".8"/><circle cx="${n1(X + 3)}" cy="${y + 7}" r=".9" fill="${line}"/><circle cx="${n1(X + w - 3)}" cy="${y + 7}" r=".9" fill="${line}"/>`;
      o2 += one(x) + (x + w > W ? one(x - W) : "");
    });
  }
  return [W, H, o2];
}
function parquet() {
  let o2 = "";
  const T2 = ["#c08a50", "#b67e45", "#ca965c", "#ab733c"];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    const f = (i + j) % 2, x = i * C + (f ? k * 7 : 0), y = j * C + (f ? 0 : k * 7);
    o2 += `<rect x="${x}" y="${y}" width="${f ? 7 : C}" height="${f ? C : 7}" fill="${pick(T2)}" stroke="#8a5a2a" stroke-width=".7"/>`;
  }
  return [C * 4, C * 4, o2];
}
function flags(tones, line, crack) {
  const N2 = 6, used2 = /* @__PURE__ */ new Set(), W = C * N2;
  let o2 = "";
  const free = (x, y, w, h) => {
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (x + a >= N2 * 2 || y + b >= N2 * 2 || used2.has(`${x + a},${y + b}`)) return false;
    return true;
  };
  for (let y = 0; y < N2 * 2; y++) for (let x = 0; x < N2 * 2; x++) {
    if (used2.has(`${x},${y}`)) continue;
    const [w, h] = [[3, 2], [2, 3], [2, 2], [3, 3], [2, 1], [1, 2], [1, 1]].sort(() => rnd() - 0.6).find((q) => free(x, y, ...q));
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) used2.add(`${x + a},${y + b}`);
    const X = x * 14, Y = y * 14, P = w * 14, Q = h * 14;
    o2 += `<rect x="${X + 1}" y="${Y + 1}" width="${P - 2}" height="${Q - 2}" rx="3.5" fill="${pick(tones)}"/><path d="M${X + 4} ${Y + 2.6}h${P - 8}" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>`;
    if (w * h > 3 && rnd() > 0.45) o2 += `<path d="M${n1(X + P * 0.3)} ${n1(Y + Q * 0.4)}l${n1(4 + rnd() * 5)} ${n1(3 + rnd() * 3)}l5 -2" fill="none" stroke="${crack}" stroke-width="1"/>`;
  }
  return [W, W, `<rect width="${W}" height="${W}" fill="${line}"/>${o2}`];
}
function cobble() {
  const W = C * 4, d = 14;
  let o2 = `<rect width="${W}" height="${W}" fill="#8d918c"/>`;
  for (let j = 0; j < W / d; j++) for (let i = 0; i < W / d; i++) {
    const x = i * d + (j % 2 ? 7 : 0) + 7, y = j * d + 7, rx = n1(6 + rnd() * 0.8), ry = n1(5.6 + rnd()), t = pick(["#b9bcb4", "#c6c7bd", "#aeb2ad", "#bdb6a8"]), one = (X) => `<ellipse cx="${X}" cy="${y}" rx="${rx}" ry="${ry}" fill="${t}"/><path d="M${X - 3} ${y - 2.6}q3 -2 6 0" fill="none" stroke="#fff" stroke-opacity=".45"/>`;
    o2 += one(x) + (x + 7 > W ? one(x - W) : "");
  }
  return [W, W, o2];
}
function marble() {
  let o2 = "";
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const k = (i + j) % 2, x = i * C, y = j * C;
    o2 += `<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="${k ? "#5d7077" : "#eceae3"}"/><path d="M${n1(x + 3 + rnd() * 6)} ${n1(y + 4 + rnd() * 8)}q${n1(5 + rnd() * 4)} ${n1(2 + rnd() * 6)} ${n1(9 + rnd() * 6)} ${n1(5 + rnd() * 8)}" fill="none" stroke="${k ? "#8fa2a8" : "#c5c3ba"}" stroke-width="1.1"/>`;
  }
  return [C * 4, C * 4, o2];
}
function brick() {
  const W = C * 3;
  let o2 = `<rect width="${W}" height="${W}" fill="#d9c3ad"/>`;
  for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) {
    const w = 21, h = W / 9, x = i * w + (j % 2 ? 10.5 : 0), t = pick(["#b4664a", "#a95c42", "#c07355", "#9d533c"]), one = (X) => `<rect x="${X + 0.8}" y="${n1(j * h + 0.8)}" width="${w - 1.6}" height="${n1(h - 1.6)}" rx="1" fill="${t}"/>`;
    o2 += one(x) + (x + w > W ? one(x - W) : "");
  }
  return [W, W, o2];
}
var mosaic = () => [C, C, `<rect width="${C}" height="${C}" fill="#e8dcc0"/><path d="M14 2L26 14L14 26L2 14Z" fill="#2f7d86"/><path d="M14 7.5L20.5 14L14 20.5L7.5 14Z" fill="#e0b45a"/><circle cx="14" cy="14" r="2.4" fill="#8c3f35"/><path d="M0 0h6L0 6zM28 0v6l-6-6zM0 28v-6l6 6zM28 28h-6l6-6z" fill="#8c3f35"/><path d="M0 0H28V28" fill="none" stroke="#bfae8a" stroke-width=".8"/>`];
var plate = () => {
  let o2 = `<rect width="56" height="56" fill="#9fb0b9"/>`;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) o2 += `<path d="M-2.4 0H2.4" transform="translate(${i * 7 + 3.5} ${j * 7 + 3.5}) rotate(${(i + j) % 2 ? 45 : -45})" stroke="#c9d6dc" stroke-width="1.7" stroke-linecap="round"/>`;
  return [56, 56, `${o2}<path d="M0 0H56V56H0Z" fill="none" stroke="#647783" stroke-width="2"/>${[[4, 4], [52, 4], [4, 52], [52, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#b98328" stroke="#6d4d16" stroke-width=".7"/>`).join("")}`];
};
var carpet = (a, b, g) => [C, C, `<rect width="${C}" height="${C}" fill="${a}"/><path d="M14 0L28 14L14 28L0 14Z" fill="${b}"/><path d="M14 5q5 4 0 9q-5 -5 0 -9M14 23q5 -4 0 -9q-5 5 0 9M5 14q4 5 9 0q-5 -5 -9 0M23 14q-4 5 -9 0q5 -5 9 0" fill="${g}"/><path d="M0 -3l3 3l-3 3l-3 -3zM28 -3l3 3l-3 3l-3 -3zM0 25l3 3l-3 3l-3 -3zM28 25l3 3l-3 3l-3 -3z" fill="${g}"/>`];
var dirt = () => {
  let o2 = '<rect width="84" height="84" fill="#c7a87c"/>';
  for (let i = 0; i < 34; i++) {
    const x = 5 + rnd() * 74, y = 5 + rnd() * 74, k = rnd();
    o2 += k > 0.4 ? `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(0.9 + rnd() * 1.6)}" fill="${pick(["#a98a60", "#dcc39b", "#9c8f7c"])}"/>` : `<path d="M${n1(x)} ${n1(y)}q4 -2 7 0" fill="none" stroke="#b08f63" stroke-width="1.2" stroke-linecap="round"/>`;
  }
  return [84, 84, o2];
};
var TILES = {
  wood: ["ไม้", planks(["#d3a870", "#cb9e65", "#dab27c", "#c69860"], "#96693a", "#b0814b")],
  dark: ["ไม้เข้ม", planks(["#7d5434", "#744c2e", "#865c3b", "#6b452a"], "#46290f", "#5d3a20")],
  parquet: ["ปาร์เกต์", parquet()],
  stone: ["แผ่นหิน", flags(["#bfc5c1", "#b3bab7", "#c9cdc6", "#a9b1af"], "#7e8886", "#8b9592")],
  sand: ["หินทราย", flags(["#e0cba0", "#d8c094", "#e8d6b0", "#cfb588"], "#a58d62", "#b59c70")],
  cobble: ["หินกรวด", cobble()],
  brick: ["อิฐ", brick()],
  marble: ["หินอ่อน", marble()],
  mosaic: ["โมเสก", mosaic()],
  plate: ["แผ่นเหล็ก", plate()],
  red: ["พรมแดง", carpet("#8f2d35", "#a63a41", "#e0b45a")],
  blue: ["พรมน้ำเงิน", carpet("#274a6b", "#31597f", "#d9c48a")],
  dirt: ["ดินอัด", dirt()]
};
var isTile = (k) => Object.prototype.hasOwnProperty.call(TILES, k);
var TILE_DEFS = Object.entries(TILES).map(([k, [, [w, h, a]]]) => `<pattern id="t-${k}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${a}</pattern>`).join("");
function setTx(r, k) {
  if (isTile(k)) r.tx = k;
  else delete r.tx;
  return r;
}
var cell = (c) => c.split(",", 2).join(",");
function trimTiles(f, L = f.ht) {
  if (!L) return f;
  const h = new Set(f.halls), out = L.filter((t) => h.has(cell(t)));
  if (out.length) f.ht = out;
  else delete f.ht;
  return f;
}

// js/land.js
var key = (x, y) => `${x},${y}`;
function cellsOf(a) {
  const o2 = [];
  for (let i = 0; i + 2 < a.p.length; i += 3) for (let k = 0; k < a.p[i + 2]; k++) o2.push(key(a.p[i] + k, a.p[i + 1]));
  return o2;
}
function toRuns(cells2) {
  const P = [...cells2].map((c) => c.split(",").map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]), o2 = [];
  for (const [x, y] of P) {
    const n = o2.length;
    if (n && o2[n - 2] === y && o2[n - 3] + o2[n - 1] === x) o2[n - 1]++;
    else o2.push(x, y, 1);
  }
  return o2;
}
var landBox = (a) => {
  let b = null;
  for (let i = 0; i + 2 < a.p.length; i += 3) {
    const [x, y, n] = a.p.slice(i, i + 3);
    b = b ? [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + n), Math.max(b[3], y + 1)] : [x, y, x + n, y + 1];
  }
  return (b || [0, 0, 0, 0]).map((v) => v * 10);
};

// js/rooms.js
var N = (v) => Math.max(0, Number(v) || 0);
var txt = (k, l, ph) => ({ k, l, t: "text", ph });
var num = (k, l, def = 0, min = 0, max = 1e6, dec = 0) => ({ k, l, t: "num", def, min, max, ...dec ? { dec } : {} });
var pick2 = (how, l, ph = "", len = 120) => ({ ...txt("item", l, ph), pick: how, len });
var sel = (k, l, opts) => ({ k, l, t: "sel", opts });
var chk = (k, l) => ({ k, l, t: "chk" });
var CRAFT = { common: { l: "Common", days: 5, gp: 50 }, uncommon: { l: "Uncommon", days: 10, gp: 200 } };
var scrollOf = (v) => {
  const m = /^Spell Scroll \((?:Cantrip|Level (\d))\)/.exec(v.item || "");
  return m && SCROLL[+(m[1] || 0)];
};
var magic = (table, min, helpers = 1) => ({
  o: "Craft",
  n: `Magic Item (${table})`,
  min,
  d: helpers > 1 ? "Hireling 2 คนช่วยกันสร้าง Magic Item ระดับ Common หรือ Uncommon ที่เลือกจาก DMG'24 ใช้เวลาครึ่งเดียว ถ้า Item ร่าย Spell ได้ Hireling เตรียม Spell นั้นให้เอง" : `Hireling สร้าง Magic Item ระดับ Common หรือ Uncommon ที่เลือกจากตาราง ${table} ใน DMG'24 เวลาและเงินตามกฎสร้าง Magic Item`,
  in: [
    pick2("magic:" + ({ Arcana: "A", Armaments: "M", Implements: "I", Relics: "R" }[table] || "*"), "Magic Item", "เช่น Cloak of Protection"),
    sel("r", "Rarity", [["common", "Common"], ["uncommon", "Uncommon"]]),
    chk("use", "เป็น Consumable (ครึ่งเดียว)"),
    num("base", "ราคาของพื้นฐาน (GP)", 0, 0, 1e6, 1),
    ...helpers > 1 ? [] : [chk("spell", "Item นี้ร่าย Spell ได้")]
  ],
  days: (v) => (scrollOf(v)?.[0] ?? CRAFT[v.r].days / (v.use ? 2 : 1)) / helpers,
  gp: (v) => (scrollOf(v)?.[1] ?? CRAFT[v.r].gp / (v.use ? 2 : 1)) + N(v.base),
  warn: (v) => v.spell && helpers === 1 ? "Item ที่ร่าย Spell ได้ Character ต้องสร้างเอง เตรียม Spell นั้นไว้ทุกวัน และจ่าย DT ของวันสร้างตามปกติ (R06) ยอดนี้ยังไม่รวม DT ส่วนนั้น" : ""
});
var craft = (n, d, tool) => ({
  o: "Craft",
  n,
  d: d + " ค่าวัตถุดิบครึ่งราคา เวลา = ราคา ÷ 10 วัน (R05)",
  in: [pick2("gear:" + tool, "ของที่จะสร้าง", "เช่น Plate Armor"), num("price", "ราคาของ (GP)", 10, 0, 1e6, 1)],
  days: (v) => Math.max(1, Math.ceil(N(v.price) / 10)),
  gp: (v) => Math.floor(N(v.price) / 2)
});
var TOOLS = ["Carpenter's Tools", "Cobbler's Tools", "Glassblower's Tools", "Jeweler's Tools", "Leatherworker's Tools", "Mason's Tools", "Painter's Supplies", "Potter's Tools", "Tinker's Tools", "Weaver's Tools", "Woodcarver's Tools"];
var GARDEN = [["ไม้ประดับ", "ช่อดอกไม้ 10 ช่อ (ช่อละ 5 GP), น้ำหอม 10 ขวด หรือเทียน 10 เล่ม"], ["พืชอาหาร", "Rations พอกิน 100 วัน"], ["สมุนไพร", "สมุนไพรพอทำ Healer's Kit 10 ชุด หรือ Potion of Healing 1 ขวด"], ["พืชพิษ", "พืชพอทำ Antitoxin 2 ขวด หรือ Basic Poison 1 ขวด"]];
var BEASTS = [["Hyena", "Medium", 50], ["Jackal", "Small", 50], ["Constrictor Snake", "Large", 250], ["Panther", "Medium", 250], ["Ape", "Medium", 500], ["Black Bear", "Medium", 500], ["Crocodile", "Large", 500], ["Brown Bear", "Large", 1e3], ["Dire Wolf", "Large", 1e3], ["Giant Vulture", "Large", 1e3], ["Lion", "Large", 1e3], ["Tiger", "Large", 1e3], ["Owlbear", "Large", 3500]];
var CONSTRUCTS = [["Animated Broom", 7, 250], ["Animated Flying Sword", 7, 250], ["Animated Armor", 14, 1e3], ["Scarecrow", 14, 1e3], ["Animated Rug of Smothering", 21, 2e3], ["Helmed Horror", 42, 5e3], ["Shield Guardian", 63, 25e3]];
var SCROLL = [[1, 15], [1, 25], [3, 100], [5, 150]];
var POISON = { "Burnt Othur Fumes": 500, "Essence of Ether": 300, Torpor: 600 };
var LORE = "ได้ข้อมูลจริงที่ Character ยังไม่รู้สูงสุด 3 อย่าง DM เป็นคนกำหนดข้อมูล";
var ARC = "ใช้ Arcane Focus หรือ Tool เป็น Spellcasting Focus ได้";
var HOLY = "ใช้ Holy Symbol หรือ Druidic Focus เป็น Spellcasting Focus ได้";
var gp = (n) => n.toLocaleString("en-US") + " GP";
var charm = (sp, x = "") => `นอน Long Rest ใน Bastion แล้วได้ Charm ร่าย ${sp} ได้ 1 ครั้ง ไม่ใช้ Spell Slot${x} อยู่ 1 turn หรือจนกว่าจะใช้`;
var R = [
  ["arcane-study", "Arcane Study", "ห้องศึกษาเวท", 5, "roomy", "DMG'24", "429924cae7f8813a9e4ee0bd783ef5e4", {
    hire: "1 คน",
    req: ARC,
    d: "ห้องค้นคว้าเงียบ ๆ มีโต๊ะเขียนหนังสือและชั้นวางตำรา",
    auto: [["Charm ร่าย Identify", charm("Identify", " และ Material component")]],
    orders: [{ o: "Craft", n: "Arcane Focus", d: "Hireling ทำ Arcane Focus ให้ 1 ชิ้น ไม่เสียเงิน" }, { o: "Craft", n: "สมุดเปล่า", d: "Hireling ทำสมุดเปล่าให้ 1 เล่ม ค่าวัสดุ 10 GP", gp: () => 10 }, magic("Arcana", 9)]
  }],
  ["armory", "Armory", "คลังอาวุธ", 5, "roomy", "DMG'24", "429924cae7f88127adb6eece439e0a5c", {
    hire: "1 คน",
    d: "ห้องเก็บเกราะ โล่ อาวุธ และกระสุนไว้ให้ Bastion Defender ใช้",
    auto: [["Defender ตายยากขึ้น", "ขณะที่คลังเต็ม ทุกครั้งที่ต้องทอยว่าฐานเสีย Defender กี่คน ให้ทอย d8 แทน d6 ทุกลูก เมื่อเหตุการณ์จบ อุปกรณ์ในคลังจะหมด ต้องสั่ง Trade เติมใหม่"]],
    orders: [{
      o: "Trade",
      n: "เติมคลัง",
      d: "จ่าย 100 GP บวกอีก 100 GP ต่อ Bastion Defender 1 คนในฐาน (ถ้าฐานมี Smithy จ่ายครึ่งเดียว)",
      gp: (v, c) => (100 + 100 * c.defenders) / (c.smithy ? 2 : 1),
      fx: "stock",
      show: (v, c) => `Defender ${c.defenders} คน${c.smithy ? " ฐานมี Smithy จ่ายครึ่งเดียว" : ""}`
    }]
  }],
  ["barrack", "Barrack", "ค่ายทหาร", 5, "roomy", "DMG'24", "429924cae7f881fdbb08e7da68a3cc45", {
    hire: "1 คน",
    multi: 1,
    vast: 1,
    d: "ที่พักของ Bastion Defender ห้องขนาด Roomy รับได้ 12 คน",
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP รับ Defender ได้ 25 คน"], ["รายชื่อ", "จดชื่อและจำนวน Defender ของแต่ละค่ายไว้ ถ้าเสีย Defender ให้หักออกจากรายชื่อ"]],
    orders: [{ o: "Recruit", n: "Bastion Defender", d: "ได้ Defender เพิ่มสูงสุด 4 คนมาพักในค่ายนี้ ไม่เสียเงิน สั่งไม่ได้ถ้าค่ายเต็มแล้ว", in: [num("n", "จำนวน", 4, 1, 4), txt("names", "ชื่อ (ถ้ามี)", "")], fx: "barrack" }]
  }],
  ["garden", "Garden", "สวน", 5, "roomy", "DMG'24", "429924cae7f881a4bd6ce0f3f5d892bb", {
    hire: "1 คน (Vast 2 คน)",
    multi: 1,
    vast: 1,
    d: "เลือกชนิดสวนตอนสร้าง",
    opt: { l: "ชนิดสวน", c: GARDEN, n: (v) => v ? 2 : 1, dup: 1 },
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP เท่ากับมีสวนขนาด Roomy 2 สวน ชนิดเดียวกันหรือต่างกันก็ได้ และได้ Hireling เพิ่ม 1 คน"]],
    orders: [
      { o: "Harvest", n: "เก็บผลผลิต", d: "Hireling เก็บผลผลิตตามชนิดสวน ไม่เสียเงิน สวน Vast ได้ผลผลิตของทั้ง 2 สวน", show: (v, c) => c.opt.map((o2) => {
        const g = GARDEN.find((x) => x[0] === o2);
        return g ? `${g[0]}: ${g[1]}` : "";
      }).filter(Boolean).join(" / ") },
      { o: "", n: "เปลี่ยนชนิดสวน", d: "ใช้ 21 วัน (3 turn) ระหว่างนั้นห้องนี้ทำอย่างอื่นไม่ได้ และ Character ต้องอยู่ใน Bastion ตอนสั่ง", days: () => 21, in: [sel("plot", "สวนที่", [["0", "1"], ["1", "2 (เฉพาะ Vast)"]]), sel("to", "เปลี่ยนเป็น", GARDEN.map((g) => [g[0], g[0]]))], fx: "garden" }
    ]
  }],
  ["library", "Library", "ห้องสมุด", 5, "roomy", "DMG'24", "429924cae7f881ada233f0536707abdb", {
    hire: "1 คน",
    d: "ห้องเก็บหนังสือและที่ค้นคว้า",
    orders: [{ o: "Research", n: "ค้นคว้าหัวข้อ", d: "เลือกหัวข้อ 1 เรื่อง เช่น ตำนาน เหตุการณ์หรือสถานที่ที่มีคนรู้จัก บุคคลสำคัญ ชนิดสิ่งมีชีวิต หรือของที่มีชื่อเสียง " + LORE, in: [txt("topic", "หัวข้อ", "")], dm: 1 }]
  }],
  ["rookery", "Rookery", "รังกา", 5, "cramped", "RHW", "429924cae7f88146ae13d341f2c583d2", {
    hire: "1 คน",
    d: "มีอีกาอาศัยอยู่เท่ากับ Level ของ Character",
    auto: [["กาส่งสาร", "ทุกครั้งที่นอน Long Rest ใน Bastion ส่งกา 1 ตัวพร้อมข้อความไม่เกิน 25 คำ ไปหาคนที่เคยพบ หรือคนที่มีคนเคยพบเขาเล่าให้ฟังได้ ผู้รับเขียนตอบกลับมากับกาได้ กาจะกลับรังเมื่อครบ 7 วัน"]],
    info: [["กาไปได้ทุกที่", "ส่งไกลแค่ไหนก็ได้ ขอแค่ผู้รับอยู่ในมิติเดียวกับ Bastion หรือในแดนของ The Umbra ที่เชื่อมกับ Bastion"]],
    orders: [{ o: "Craft", n: "Mist Talisman", d: "ส่งกาไปหาคนรู้จักในแดนแห่งหนึ่งของ The Umbra ใช้ 21 วัน (3 turn) จบแล้วได้ Mist Talisman ที่ผูกกับแดนนั้น", days: () => 21, in: [txt("realm", "แดนที่ผูก", "")] }]
  }],
  ["sanctuary", "Sanctuary", "ห้องบูชา", 5, "roomy", "DMG'24", "429924cae7f88168a4e2c6fd6a8f9b02", {
    hire: "1 คน",
    req: HOLY,
    d: "ห้องที่ตั้งรูปเคารพของศาสนา มีมุมเงียบไว้สวดภาวนา",
    auto: [["Charm ร่าย Healing Word", charm("Healing Word")]],
    orders: [{ o: "Craft", n: "Sacred Focus", d: "Hireling ทำ Holy Symbol หรือ Druidic Focus (ไม้เท้า) ให้ 1 ชิ้น ไม่เสียเงิน", in: [sel("w", "ทำอะไร", [["Holy Symbol", "Holy Symbol"], ["Druidic Focus (ไม้เท้า)", "Druidic Focus (ไม้เท้า)"]])] }]
  }],
  ["seance-parlor", "Séance Parlor", "ห้องทรงเจ้า", 5, "cramped", "RHW", "429924cae7f8810f89d2f2863ab33a9a", {
    hire: "1 คน",
    d: "ห้องที่ม่านระหว่างคนเป็นกับคนตายบางลง",
    auto: [["คุยกับคนตาย", "หลังนอน Long Rest ในห้องนี้ ร่าย Speak with Dead ได้ทันที ไม่ใช้ Spell Slot และ Material component เลือกคนตายที่รู้ชื่อ แต่ต้องมีชิ้นส่วนร่างของเขา หรือของที่สำคัญกับเขาตอนมีชีวิต"]],
    orders: [{ o: "Research", n: "ดูดวง", d: "Hireling ดูดวงให้ Character ได้ Heroic Inspiration ประโยชน์นี้ได้ 1 ครั้งต่อการนอน Long Rest 1 ครั้ง" }]
  }],
  ["smithy", "Smithy", "โรงตีเหล็ก", 5, "roomy", "DMG'24", "429924cae7f881c39de8e3d9bcba55ed", {
    hire: "2 คน",
    d: "มีเตาหลอม ทั่ง และเครื่องมือสำหรับตีอาวุธ เกราะ และอุปกรณ์อื่น",
    orders: [craft("งานตีเหล็ก", "Hireling สร้างของที่ทำด้วย Smith's Tools", "S"), magic("Armaments", 9)]
  }],
  ["storehouse", "Storehouse", "โกดัง", 5, "roomy", "DMG'24", "429924cae7f881388492c77febe1ce62", {
    hire: "1 คน",
    d: "ห้องเย็นและมืดสำหรับเก็บสินค้า (Trade Goods) และของทั่วไปจาก Player's Handbook",
    info: [["สั่งได้อย่างเดียว", "สั่ง Trade 1 ครั้งเลือกได้ว่าซื้อหรือขาย"]],
    orders: [
      {
        o: "Trade",
        n: "ซื้อสินค้า",
        d: "ซื้อของที่ไม่ใช่ Magic Item มูลค่ารวมไม่เกิน 500 GP (Level 9 ขึ้นไป 2,000 GP, Level 13 ขึ้นไป 5,000 GP) Character จ่ายเงินเอง",
        in: [pick2("cart", "สินค้า", "", 400), num("price", "มูลค่ารวม (GP)", 0, 0, 1e6, 1)],
        gp: (v) => N(v.price),
        warn: (v, c) => {
          const m = c.level >= 13 ? 5e3 : c.level >= 9 ? 2e3 : 500;
          return N(v.price) > m ? `เกินวงเงินของ Level ${c.level} (${gp(m)})` : "";
        }
      },
      {
        o: "Trade",
        n: "ขายสินค้า",
        d: "ขายของในโกดังแพงกว่าราคาปกติ 10% (Level 9 ขึ้นไป 20%, Level 13 ขึ้นไป 50%, Level 17 ขึ้นไป 100%)",
        in: [pick2("cart", "สินค้า", "", 400), num("price", "ราคาปกติรวม (GP)", 0, 0, 1e6, 1)],
        gp: (v, c) => -Math.floor(N(v.price) * (100 + (c.level >= 17 ? 100 : c.level >= 13 ? 50 : c.level >= 9 ? 20 : 10)) / 100)
      }
    ]
  }],
  ["workshop", "Workshop", "โรงงานช่าง", 5, "roomy", "DMG'24", "429924cae7f8816ea148ce2472176bed", {
    hire: "3 คน (Vast 5 คน)",
    vast: 1,
    d: "มี Artisan's Tools 6 ชนิด เลือกตอนสร้าง",
    opt: { l: "Artisan's Tools", c: TOOLS.map((t) => [t, ""]), n: (v) => v ? 9 : 6 },
    auto: [["แรงบันดาลใจ", "พัก Short Rest เต็มในห้องนี้แล้วได้ Heroic Inspiration ประโยชน์นี้ได้ 1 ครั้งต่อการนอน Long Rest 1 ครั้ง"]],
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP ได้ Hireling เพิ่ม 2 คน และ Tool เพิ่ม 3 ชนิด"]],
    orders: [craft("อุปกรณ์", "Hireling สร้างของที่ทำด้วย Tool ในห้องนี้", "*"), magic("Implements", 9)]
  }],
  ["ancient-altar", "Ancient Altar", "แท่นบูชาโบราณ", 9, "cramped", "RHW", "429924cae7f881a2a23efcc74a5d1347", {
    hire: "1 คน",
    d: "ห้องศักดิ์สิทธิ์สำหรับถวายเครื่องเซ่นแก่พลังลึกลับ",
    auto: [["Blasphemous Charm", "นอน Long Rest ในห้องนี้แล้วได้ Charm ใช้ Magic action ร่าย Hunger of Hadar ได้ 1 ครั้ง ไม่ต้องใช้ Material component อยู่ 1 turn หรือจนกว่าจะใช้"]],
    orders: [{
      o: "Empower",
      n: "ไล่ผี",
      d: "Hireling ทำพิธี 7 วัน Character ต้องอยู่ใน Bastion ตลอด จบพิธีถวายเงิน 1,000 GP หรือเลือด (ซากสดของสิ่งมีชีวิต Large 1 ตัว หรือ Medium 4 ตัว ที่ไม่ใช่ Construct หรือ Undead) แล้วเลือกห้องผีสิง 1 ห้อง ห้องนั้นหายผีสิง",
      in: [{ k: "room", l: "ห้องที่ไล่ผี", t: "haunted" }, sel("pay", "ถวาย", [["gp", "เงิน 1,000 GP"], ["blood", "เลือด"]])],
      gp: (v) => v.pay === "blood" ? 0 : 1e3,
      warn: (v) => v.pay === "blood" ? "ถวายเลือด เว็บจะทอยตารางเหตุการณ์ผีสิงด้วย" : "",
      fx: "cleanse"
    }]
  }],
  ["cabinet-of-curiosities", "Cabinet of Curiosities", "ตู้ของแปลก", 9, "cramped", "RHW", "429924cae7f88134b153e3ee76b61597", {
    hire: "1 คน",
    d: "ห้องเล็กสำหรับเก็บและจัดทำบัญชีของแปลกประหลาด",
    info: [["จำนวนของตามห้องผีสิงในฐาน", "0 ห้อง: 1 ชิ้น / 1–2 ห้อง: 1 หรือ 2 ชิ้น ติดคำสาป 01–10 / 3–5 ห้อง: 1d3 ชิ้น ติดคำสาป 01–20 / 6 ห้อง: 1d4 ชิ้น ติดคำสาป 01–25 (DM ทอย 1d100)"]],
    orders: [{
      o: "Trade",
      n: "หาของแปลก",
      d: "Hireling ออกไปซื้อของจากแหล่งลึกลับ ใช้ 28 วัน (4 turn) ทอยของจากตาราง Random Magic Items ใน DMG'24 ตาม Rarity",
      days: () => 28,
      dice: 1,
      dm: 1,
      in: [sel("r", "เงินที่ให้", [["150", "150 GP: Common"], ["600", "600 GP: Uncommon"], ["6000", "6,000 GP: Rare"], ["60000", "60,000 GP: Very Rare"]])],
      gp: (v) => N(v.r),
      show: (v, c) => `ห้องผีสิงในฐาน ${c.haunted} ห้อง → ` + (c.haunted >= 6 ? "ได้ 1d4 ชิ้น ติดคำสาป 01–25" : c.haunted >= 3 ? "ได้ 1d3 ชิ้น ติดคำสาป 01–20" : c.haunted ? "ได้ 1 หรือ 2 ชิ้น (โยนเหรียญ) ติดคำสาป 01–10" : "ได้ 1 ชิ้น ไม่ติดคำสาป")
    }]
  }],
  ["gaming-hall", "Gaming Hall", "ห้องเกม", 9, "vast", "DMG'24", "429924cae7f88167a9c4ec543ca842bd", {
    hire: "4 คน",
    d: "ห้องนันทนาการ มีหมากรุก ปาเป้า ไพ่ และลูกเต๋า",
    orders: [{ o: "Trade", n: "เปิดบ่อน", d: "เปิดบ่อนพนัน 7 วัน แล้วทอย 1d100 ดูส่วนแบ่ง: 01–50 ได้ 1d6 × 10 GP, 51–85 ได้ 2d6 × 10 GP, 86–95 ได้ 4d6 × 10 GP, 96–00 ได้ 10d6 × 10 GP", dice: 1 }]
  }],
  ["greenhouse", "Greenhouse", "เรือนกระจก", 9, "roomy", "DMG'24", "429924cae7f881ea863edde1ef58a941", {
    hire: "1 คน",
    d: "ห้องควบคุมอากาศสำหรับปลูกพืชและเห็ดหายาก",
    auto: [["ผลไม้ฟื้นฟู", "มีต้นไม้วิเศษ 1 ต้นออกผล 3 ลูก ใครกินได้ผลเหมือนร่าย Lesser Restoration ผลที่เด็ดแล้วต้องกินภายใน 24 ชั่วโมง ออกผลใหม่แทนลูกที่เด็ดไปทุกเช้า"]],
    orders: [
      { o: "Harvest", n: "สมุนไพรรักษา", d: "Hireling ทำ Potion of Healing (greater) ให้ 1 ขวด ไม่เสียเงิน" },
      { o: "Harvest", n: "พิษ", d: "Hireling สกัดพิษให้ 1 ขวด ไม่เสียเงิน", in: [sel("p", "พิษ", ["Assassin's Blood", "Malice", "Pale Tincture", "Truth Serum"].map((x) => [x, x]))] }
    ]
  }],
  ["infirmary", "Infirmary", "ห้องพยาบาล", 9, "roomy", "RHW", "429924cae7f881fbaa5bc20206a647d0", {
    hire: "2 คน (Vast 4 คน)",
    vast: 1,
    req: "proficiency ใน Medicine",
    d: "ห้องรักษาฉุกเฉินและดูแลคนเจ็บป่วยในฐาน",
    auto: [["Triage", "ตอนฐานถูกโจมตีและต้องทอยว่าเสีย Defender กี่คน ทอยใหม่ได้เท่าจำนวน Hireling ของห้องนี้ และต้องใช้ผลที่ทอยใหม่"]],
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP ได้ Hireling เพิ่ม 2 คน และทำ Antitoxin หรือเสริม Potion ได้ครั้งละ 4 ขวด"]],
    orders: [
      {
        o: "Craft",
        n: "Antitoxin",
        d: "Hireling ทำ Antitoxin ให้ 2 ขวด (Vast 4 ขวด) ไม่เสียเงิน จ่ายเพิ่ม 50 GP ต่อขวดเพื่อเสริมพลัง ดื่มแล้วจบสภาพ Poisoned ได้ทันที พลังเสริมหมดเมื่อครบ 28 วัน",
        in: [num("n", "เสริมพลังกี่ขวด", 0, 0, 4)],
        gp: (v, c) => 50 * Math.min(N(v.n), c.vast ? 4 : 2),
        warn: (v, c) => N(v.n) > (c.vast ? 4 : 2) ? `เสริมได้ไม่เกิน ${c.vast ? 4 : 2} ขวด` : ""
      },
      {
        o: "Craft",
        n: "เสริม Potion",
        d: "นำ Potion of Healing มาไม่เกิน 2 ขวด (Vast 4 ขวด) ใช้ 14 วัน (2 turn) กลายเป็น Potion of Healing (greater) / Level 13 ขึ้นไปเสริม greater เป็น superior ได้",
        days: () => 14,
        in: [num("n", "กี่ขวด", 2, 1, 4), sel("w", "เสริม", [["Potion of Healing → greater", "Potion of Healing → greater"], ["greater → superior", "greater → superior (Level 13+)"]])],
        warn: (v, c) => N(v.n) > (c.vast ? 4 : 2) ? `เสริมได้ไม่เกิน ${c.vast ? 4 : 2} ขวด` : /^greater/.test(v.w) && c.level < 13 ? "ต้อง Level 13 ขึ้นไป" : ""
      }
    ]
  }],
  ["laboratory", "Laboratory", "ห้องแล็บ", 9, "roomy", "DMG'24", "429924cae7f8818d9916e51f8f6858e6", {
    hire: "1 คน",
    d: "ห้องเก็บอุปกรณ์เล่นแร่แปรธาตุและโต๊ะทำงานสำหรับปรุงสาร",
    orders: [
      craft("งานเล่นแร่แปรธาตุ", "Hireling สร้างของที่ทำด้วย Alchemist's Supplies", "A"),
      { o: "Craft", n: "พิษ", d: "Hireling ปรุงพิษให้ 1 ขวด Character จ่ายครึ่งราคาของพิษนั้น", in: [sel("p", "พิษ", Object.entries(POISON).map(([x, g]) => [x, `${x}: จ่าย ${g / 2} GP`]))], gp: (v) => POISON[v.p] / 2 }
    ]
  }],
  ["navigators-helm", "Navigator's Helm", "ห้องบังคับเรือ", 9, "cramped", "EFA", "429924cae7f88189977adfc6a3929855", {
    hire: "1 คน",
    mobile: 1,
    req: "Bastion ต้องสร้างบนเรือ",
    d: "ห้องบังคับเรือที่ทำให้ Bastion บนเรือกลไฟหรือเรือใบเดินทางได้",
    orders: [{ o: "Empower", n: "ออกเดินเรือ", d: "เรือแล่นด้วยความเร็วของเรือ วันละ 8 ชั่วโมงตลอด turn นั้น หยุดก่อนถ้าถึงจุดหมาย หรือมีอะไรมาขวาง", in: [txt("to", "จุดหมาย", "")] }]
  }],
  ["sacristy", "Sacristy", "ห้องเก็บของศักดิ์สิทธิ์", 9, "roomy", "DMG'24", "429924cae7f8811fb15acd94a92f6a60", {
    hire: "1 คน",
    req: HOLY,
    d: "ห้องเตรียมพิธีและเก็บของศักดิ์สิทธิ์กับชุดพิธี",
    auto: [["ฟื้น Spell Slot", "พัก Short Rest เต็มใน Bastion แล้วได้ Spell Slot Level 5 หรือต่ำกว่าคืน 1 ช่อง ประโยชน์นี้ได้ 1 ครั้งต่อการนอน Long Rest 1 ครั้ง"]],
    orders: [{ o: "Craft", n: "Holy Water", d: "Hireling ทำ Holy Water ให้ 1 ขวด ไม่เสียเงิน ทุก 100 GP ที่จ่ายเพิ่ม (สูงสุด 500 GP) Damage ของขวดนั้นเพิ่ม 1d8", in: [sel("x", "จ่ายเพิ่ม", [0, 1, 2, 3, 4, 5].map((i) => [String(i * 100), i ? `${i * 100} GP: +${i}d8` : "ไม่จ่าย"]))], gp: (v) => N(v.x) }, magic("Relics", 9)]
  }],
  ["scriptorium", "Scriptorium", "ห้องคัดลอก", 9, "roomy", "DMG'24", "429924cae7f881b5a14fee629865fdd4", {
    hire: "1 คน",
    d: "ห้องเขียนหนังสือ มีโต๊ะและอุปกรณ์เขียนครบ",
    orders: [
      { o: "Craft", n: "คัดลอกหนังสือ", d: "Hireling ทำสำเนาหนังสือที่ไม่ใช่ของเวทให้ 1 เล่ม ต้องมีสมุดเปล่ามาให้", in: [txt("item", "หนังสือ", "")] },
      { o: "Craft", n: "Spell Scroll", d: "Hireling เขียน Spell Scroll ของ Spell Cleric หรือ Wizard Level 3 หรือต่ำกว่าให้ 1 ม้วน เวลาและเงินตามตาราง R05", in: [pick2("spell:CW:3", "Spell"), sel("l", "Spell Level", [["0", "Cantrip"], ["1", "1"], ["2", "2"], ["3", "3"]]), num("mat", "ค่า Material ที่มีราคา (GP)", 0)], days: (v) => SCROLL[v.l][0], gp: (v) => SCROLL[v.l][1] + N(v.mat) },
      { o: "Craft", n: "เอกสาร", d: "พิมพ์ใบปลิว แผ่นพับ หรือเอกสารแผ่นอื่นได้สูงสุด 50 ชุด ชุดละ 1 GP และแจกในรัศมี 50 ไมล์ได้โดยไม่เสียเพิ่ม", in: [txt("item", "เรื่อง", ""), num("n", "จำนวนชุด", 50, 1, 50)], gp: (v) => N(v.n) }
    ]
  }],
  ["stable", "Stable", "คอกม้า", 9, "roomy", "DMG'24", "429924cae7f881a38df0e25fd01695a5", {
    hire: "1 คน",
    multi: 1,
    vast: 1,
    d: "มาพร้อม Riding Horse หรือ Camel 1 ตัว และ Pony หรือ Mule 2 ตัว เลี้ยงสัตว์ขนาด Large ได้ 3 ตัว (Medium 2 ตัวกินที่เท่า Large 1 ตัว)",
    auto: [["สัตว์เชื่องขึ้น", "สัตว์ขี่ที่อยู่ในคอกครบ 14 วันขึ้นไป ทอย Wisdom (Animal Handling) กับมันได้ Advantage"]],
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP เลี้ยงสัตว์ขนาด Large ได้ 6 ตัว"]],
    orders: [
      { o: "Trade", n: "ซื้อสัตว์", d: "ซื้อสัตว์ขี่ในราคาปกติมาไว้ในคอก DM กำหนดว่ามีสัตว์อะไรขาย", in: [pick2("mount", "สัตว์"), num("price", "ราคา (GP)", 0)], gp: (v) => N(v.price), dm: 1 },
      { o: "Trade", n: "ขายสัตว์", d: "ขายสัตว์ในคอกแพงกว่าราคาปกติ 20% (Level 13 ขึ้นไป 50%, Level 17 ขึ้นไป 100%)", in: [pick2("mount", "สัตว์"), num("price", "ราคาปกติ (GP)", 0)], gp: (v, c) => -Math.floor(N(v.price) * (c.level >= 17 ? 200 : c.level >= 13 ? 150 : 120) / 100) }
    ]
  }],
  ["teleportation-circle", "Teleportation Circle", "วงเวทเคลื่อนย้าย", 9, "roomy", "DMG'24", "429924cae7f88144a9b6e7f644cd6013", {
    hire: "1 คน",
    d: "มีวงเวท Teleportation Circle ถาวรจารึกอยู่บนพื้นห้อง",
    info: [["ขอให้ร่าย Spell", "ขณะ Character อยู่ใน Bastion ขอให้นักเวทร่าย Spell Wizard Level 4 หรือต่ำกว่าให้ 1 ครั้ง (Level 17 ขึ้นไปขอได้ถึง Level 8) Material component ที่มีราคาจ่ายเอง"], ["นักเวท", "อยู่ 14 วัน หรือจนกว่าจะร่าย Spell ให้ ไม่ช่วยป้องกันฐาน"]],
    orders: [{ o: "Recruit", n: "เชิญนักเวท", d: "เชิญนักเวท NPC ที่เป็นมิตร แล้วทอยเต๋า เลขคี่ปฏิเสธ เลขคู่ตอบรับและมาถึงผ่านวงเวท", dice: 1, in: [{ ...pick2("spell:W:4", "Spell ที่จะขอ"), k: "sp" }] }]
  }],
  ["theater", "Theater", "โรงละคร", 9, "vast", "DMG'24", "429924cae7f881f9bf24fc56299544b4", {
    hire: "4 คน",
    d: "มีเวที หลังเวทีสำหรับเก็บฉาก และที่นั่งคนดูจำนวนหนึ่ง",
    auto: [["Theater die", "จบช่วงซ้อม ทุกคนที่ร่วมทอย Charisma (Performance) DC 15 ถ้าคนที่ผ่านมีมากกว่าคนที่ไม่ผ่าน ทุกคนที่ร่วมได้ Theater die d6 (Level 13 ขึ้นไป d8, Level 17 ขึ้นไป d10) ใช้ได้ 1 ครั้ง บวกกับ D20 Test หลังทอย"]],
    info: [["ร่วมการแสดง", "คนแต่งเพลงหรือบท (แต่งก่อนเริ่มซ้อม ใช้ 14 วัน), วาทยกรหรือผู้กำกับ (อยู่ใน Bastion ตลอดการแสดง), นักแสดงนำ (อยู่ใน Bastion ตลอดช่วงซ้อม)"]],
    orders: [{ o: "Empower", n: "จัดการแสดง", d: "ซ้อม 14 วัน (2 turn) แล้วแสดงอย่างน้อย 7 วัน รวม 3 turn แสดงต่อได้เรื่อย ๆ จนกว่าจะเริ่มเรื่องใหม่", days: () => 21, dice: 1, in: [txt("item", "ชื่อการแสดง", ""), txt("who", "ผู้ร่วมแสดง", "")] }]
  }],
  ["training-area", "Training Area", "ลานฝึก", 9, "vast", "DMG'24", "429924cae7f881a9bf91f5d87f4bc3c0", {
    hire: "4 คน",
    multi: 1,
    d: "มีครูฝึกเชี่ยวชาญ 1 คน และคู่ซ้อมอีก 3 คน เปลี่ยนครูได้ทุก Bastion turn",
    opt: { l: "ครูฝึก", n: () => 1, c: [["Battle Expert", "ตอนโดนโจมตีด้วยอาวุธหรือ Unarmed Strike ใช้ Reaction ลด Damage ลง 1d4"], ["Skills Expert", "ได้ proficiency ใน Acrobatics, Athletics, Performance, Sleight of Hand หรือ Stealth 1 อย่าง"], ["Tools Expert", "ได้ proficiency กับ Tool 1 ชนิดที่เลือก"], ["Unarmed Combat Expert", "Unarmed Strike ที่โดนเป้าและทำ Damage ได้ ทำ Bludgeoning Damage เพิ่ม 1d4"], ["Weapon Expert", "เลือกอาวุธ Simple หรือ Martial 1 ชนิด ได้ proficiency ถ้ามีอยู่แล้วใช้ Mastery ของอาวุธนั้นได้"]] },
    orders: [{ o: "Empower", n: "ฝึกซ้อม", d: "Character ที่ฝึกในห้องนี้วันละอย่างน้อย 8 ชั่วโมงครบ 7 วัน ได้ผลตามครูฝึก อยู่ 1 turn", in: [txt("who", "ใครฝึก / เลือกอะไร", "")], show: (v, c) => c.opt[0] || "" }]
  }],
  ["trophy-room", "Trophy Room", "ห้องเก็บถ้วยรางวัล", 9, "roomy", "DMG'24", "429924cae7f8815fafdbf8430547bcba", {
    hire: "1 คน",
    d: "ห้องเก็บของที่ระลึก เช่น อาวุธจากศึกเก่า หัวสัตว์ที่ล่าได้ และของจากดันเจี้ยน",
    orders: [
      { o: "Research", n: "ค้นคว้า", d: "เลือกหัวข้อ เช่น ตำนาน สิ่งมีชีวิต หรือของที่มีชื่อเสียง ไม่จำเป็นต้องเกี่ยวกับของในห้อง " + LORE, in: [txt("topic", "หัวข้อ", "")], dm: 1 },
      { o: "Research", n: "หาของจุกจิก", d: "จบแล้วทอยเต๋า เลขคี่ไม่เจออะไร เลขคู่เจอ Magic Item 1 ชิ้น ทอยจากตาราง Implements – Common ใน DMG'24", dice: 1 }
    ]
  }],
  ["archive", "Archive", "หอจดหมายเหตุ", 13, "roomy", "DMG'24", "429924cae7f881b0a217fba2e4cf9ab6", {
    hire: "1 คน",
    vast: 1,
    d: "คลังหนังสือ แผนที่ และม้วนบันทึกมีค่า มักอยู่หลังประตูลับหรือประตูที่ล็อกไว้ติดกับห้องสมุด",
    opt: { l: "ตำราอ้างอิง", n: (v) => v ? 3 : 1, c: [["ตำราเวทของ Aether-Forge", "Intelligence (Arcana) เรื่อง Spell, Magic Item, สัญลักษณ์เวท, สำนักเวท และมิติ"], ["พงศาวดาร Hesperia", "Intelligence (History) เรื่องเหตุการณ์ในอดีต บุคคลในตำนาน อาณาจักรโบราณ สงคราม และอารยธรรมที่สาบสูญ"], ["บันทึกคดีของนักสืบ Automarath", "Intelligence (Investigation) เรื่องการอนุมานจากเบาะแส กับดัก รหัสลับ ปริศนา และกลไก"], ["สารานุกรมธรรมชาติแห่ง Novia", "Intelligence (Nature) เรื่องภูมิประเทศ พืช สัตว์ และสภาพอากาศ"], ["คัมภีร์รวมศรัทธาแห่ง Telluria", "Intelligence (Religion) เรื่องเทพ พิธีกรรม คำสวด ลำดับชั้นนักบวช สัญลักษณ์ศักดิ์สิทธิ์ และลัทธิลับ"]] },
    auto: [["ตำราอ้างอิง", "ขณะที่ Character และตำราอยู่ใน Bastion ได้ Advantage กับ Intelligence check ตอนใช้ action Study เรื่องที่ตำรานั้นครอบคลุม"]],
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP ได้ตำราเพิ่มอีก 2 เล่ม"]],
    orders: [{ o: "Research", n: "หาความรู้", d: "Hireling ค้นในหอ 7 วัน ได้ความรู้เหมือนร่าย Legend Lore แล้วมาเล่าให้ Character ฟัง", in: [txt("topic", "เรื่องที่หา", "")], dm: 1 }]
  }],
  ["artificers-forge", "Artificer's Forge", "โรงหลอมของ Artificer", 13, "roomy", "EFA", "429924cae7f88117a974ef4da11d494e", {
    hire: "2 คน (ช่างเวท)",
    req: "ใช้ Artisan's Tools เป็น Spellcasting Focus ได้",
    d: "โรงหลอมที่มีช่างเวทประจำ",
    auto: [["ผู้ช่วยสร้าง", "ตอน Character สร้าง Magic Item เองใน Bastion ตามกฎ DMG'24 Hireling 1 หรือ 2 คนของห้องนี้ช่วยได้ ทำให้ใช้เวลาน้อยลง"], ["เติม Charge", "ทุกครั้งที่ Magic Item ที่อยู่ใน Bastion ฟื้น Charge จะได้ Charge คืนเพิ่มอีก 1"]],
    orders: [magic("DMG'24", 13, 2)]
  }],
  ["inquisitive-agency", "Inquisitive Agency", "สำนักงานนักสืบ", 13, "roomy", "EFA", "429924cae7f8818c938edc205f39bde1", {
    hire: "1 คน (เลขานุการ)",
    d: "สำนักงานนักสืบของ Character เอง หรือสาขาของสำนักงานใหญ่กว่า",
    info: [["Bastion เคลื่อนที่", "ระหว่างเดินทางสั่ง Research ห้องนี้ไม่ได้ ไปถึงที่ใหม่แล้ว การสั่งครั้งแรกใช้ 7 วันวางเครือข่ายใหม่ก่อน"]],
    orders: [{ o: "Research", n: "สืบตัวบุคคล", d: "รวบรวมความเคลื่อนไหวของคน 1 คนในรัศมี 10 ไมล์จาก Bastion ช่วง 7 วันก่อนหน้าและ 7 วันข้างหน้า", in: [txt("who", "ชื่อคน", "")], dm: 1 }]
  }],
  ["lightning-generator", "Lightning Generator", "เครื่องกำเนิดสายฟ้า", 13, "roomy", "RHW", "429924cae7f88180a802d8da22384de1", {
    hire: "1 คน",
    d: "เครื่องแปลงไฟฟ้าในอากาศมาใช้งานต่าง ๆ",
    auto: [["Charm of Electromancy", "นอน Long Rest ในห้องนี้ แล้วรับ Lightning Damage 8d6 จากนั้นได้ Charm อยู่ 1 turn มี 3 Charge ใช้ 1 Charge ร่าย Telekinesis ได้"], ["ปลุกชีพ", "ร่าย Raise Dead หรือ Resurrection ในห้องนี้ ค่า Material component ลดลง 1,000 GP (ต่ำสุด 0 GP)"]],
    orders: [{ o: "Empower", n: "สายฟ้าแห่งชีวิต", d: "ร่าย Animate Objects ใส่วัตถุขนาด Large หรือ Huge 1 ชิ้นใน Bastion อยู่ 1 turn ไม่ต้อง Concentration", in: [txt("item", "วัตถุ", "")] }]
  }],
  ["manifest-zone", "Manifest Zone", "เขตพลังมิติ", 13, "vast", "EFA", "429924cae7f8817897baf62b5bf61e3f", {
    hire: "1 คน",
    req: "ใช้ Spellcasting Focus ได้",
    d: "ฐานได้รับพลังจากมิติหนึ่งของ The Cosmic Spindle เลือกมิติตอนสร้างห้อง",
    opt: { l: "มิติ", n: () => 1, c: [["The Empyrean แบบที่ 1", "ใช้ Charm จบสภาพ Blinded, Deafened, Paralyzed หรือ Poisoned ของตัวเอง"], ["The Empyrean แบบที่ 2", "Spell ที่ฟื้น Hit Point หรือทำ Radiant Damage ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level"], ["The Arcadia แบบที่ 1", "Spell สาย Enchantment หรือ Illusion เป้าหมาย 1 ตัวทอย Saving Throw ด้วย Disadvantage"], ["The Arcadia แบบที่ 2", "Spell ที่เรียก Beast, Elemental หรือ Fey ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level"], ["The Umbra", "Spell สาย Necromancy ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level"], ["The Primordial แบบที่ 1", "Spell ที่ทำ Fire Damage ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level"], ["The Primordial แบบที่ 2", "Spell ที่ทำ Cold Damage ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level"], ["The Pandemonium", "ตอนโจมตีติด Critical Hit ทำ Damage เพิ่ม 10 เป็นชนิดเดียวกับการโจมตีนั้น"], ["The Nether", "Spell ที่ปลุกหรือเรียก Undead ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level"], ["The Sidereal", "ใช้ Bonus Action ได้ Fly Speed เท่ากับ Speed นาน 1 นาที"], ["The Void", "ตอนใช้ Spell Slot ร่าย Spell ทอยตาราง Wild Magic Surge ใน PHB'24 ได้"]] },
    info: [["Bastion เคลื่อนที่", "การเชื่อมมิติหยุดระหว่างเดินทาง ไปถึงที่ใหม่แล้วสั่ง Empower เพื่อเชื่อมมิติใหม่ ใช้ 7 วัน จากนั้นสั่งได้ตามปกติ"]],
    orders: [{ o: "Empower", n: "Manifest Charm", d: "Hireling ทำพิธี 7 วัน ได้ Charm ตามมิติที่เชื่อม อยู่จนกว่าจะใช้ Character ไม่ต้องอยู่ใน Bastion", show: (v, c) => c.opt[0] || "" }]
  }],
  ["meditation-chamber", "Meditation Chamber", "ห้องสมาธิ", 13, "cramped", "DMG'24", "429924cae7f88137b247eb3a2b1fd2c1", {
    hire: "1 คน",
    d: "ห้องผ่อนคลายที่ช่วยให้กาย ใจ และวิญญาณสมดุล",
    auto: [["เสริมกายใจ", "ทำสมาธิในห้องนี้ 7 วันโดยไม่ออกจาก Bastion จบแล้วได้ Advantage กับ Saving Throw 2 ชนิด อยู่ 1 turn สุ่มด้วย 1d6 (1 Strength, 2 Dexterity, 3 Constitution, 4 Intelligence, 5 Wisdom, 6 Charisma) ถ้าได้ซ้ำทอยใหม่"]],
    orders: [{ o: "Empower", n: "ความสงบภายใน", d: "ครั้งถัดไปที่ต้องทอยเหตุการณ์ของ Bastion (ตารางเหตุการณ์ผีสิง) ทอยได้ 2 ครั้ง เห็นผลทั้งคู่แล้วเลือกเองว่าจะใช้ผลไหน", fx: "calm" }]
  }],
  ["menagerie", "Menagerie", "สวนสัตว์", 13, "vast", "DMG'24", "429924cae7f881c69ef7db9d7b6114cb", {
    hire: "2 คน",
    d: "มีคอกพอสำหรับสัตว์ขนาด Large 4 ตัว (Small หรือ Medium 4 ตัวกินที่เท่า Large 1 ตัว)",
    info: [["สัตว์เป็น Defender", "สัตว์ในห้องนับเป็น Bastion Defender ถ้าเลือกไม่นับ จะเรียกมาป้องกันฐานไม่ได้"], ["สัตว์อื่นที่ DM อนุญาต", "CR 0–1/8 = 50 GP, 1/4 = 250 GP, 1/2 = 500 GP, 1 = 1,000 GP, 2 = 2,000 GP, 3 = 3,500 GP"]],
    orders: [{
      o: "Recruit",
      n: "หาสัตว์",
      d: "Hireling หาสัตว์ 1 ตัวมาเลี้ยง จ่ายตามราคาในตาราง",
      in: [sel("b", "สัตว์", [...BEASTS.map((b) => [b[0], `${b[0]} (${b[1]}) ${gp(b[2])}`]), ["*", "สัตว์อื่นที่ DM อนุญาต"]]), txt("name", "ชื่อสัตว์ (ถ้ามี)", ""), num("price", "ราคา ถ้าเป็นสัตว์อื่น (GP)", 0)],
      gp: (v) => v.b === "*" ? N(v.price) : BEASTS.find((b) => b[0] === v.b)[2],
      fx: "beast"
    }]
  }],
  ["museum", "Museum", "พิพิธภัณฑ์", 13, "roomy", "EFA", "429924cae7f881778cb4d33c9f63cbc7", {
    hire: "1 คน (Vast 3 คน)",
    vast: 1,
    d: "เก็บโบราณวัตถุและสมบัติจากการสำรวจที่ Character เคยไปหรือเคยสนับสนุน",
    opt: { l: "ที่มาของสมบัติ", n: (v) => v ? 2 : 1, c: [["รังมังกรแห่ง Primordia", "ขณะมี Charm รู้ภาษา Draconic / ใช้ Charm ร่าย Dragon's Breath (แบบ Level 4) ใส่ตัวเองเท่านั้น"], ["ป้อมเหล็กแห่ง The Pandemonium", "ขณะมี Charm รู้ภาษา Abyssal และ Infernal / ใช้ Charm ร่าย Ray of Sickness (แบบ Level 4)"], ["ซากจักรวรรดิ Goblinoid โบราณ", "ขณะมี Charm รู้ภาษา Goblin / ใช้ Charm ร่าย Staggering Smite"], ["ถ้ำลึกใต้พิภพ", "ขณะมี Charm ได้ Darkvision 120 ฟุต / ใช้ Charm ได้ Truesight 60 ฟุต นาน 1 นาที"], ["ซากอารยธรรมยักษ์แห่ง Primordia", "ขณะมี Charm รู้ภาษา Giant / ใช้ Charm ใช้ Bonus Action เปลี่ยนค่า Strength เป็น 25 นาน 1 ชั่วโมง"]] },
    auto: [["ความลับในอดีต", "ศึกษาสมบัติ 7 วัน แล้วนอน Long Rest ใน Bastion ได้ Charm ตามที่มาของสมบัติ อยู่ 1 turn หรือจนกว่าจะใช้"]],
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP มีสมบัติ 2 ชิ้นที่มาต่างกัน และได้ Hireling เพิ่ม 2 คน"]],
    orders: [{ o: "Research", n: "ความรู้เฉพาะทาง", d: "Hireling ศึกษาสมบัติ 7 วัน ได้ความรู้เรื่องประวัติศาสตร์โบราณเหมือนร่าย Legend Lore", in: [txt("topic", "เรื่องที่ศึกษา", "")], dm: 1 }]
  }],
  ["observatory", "Observatory", "หอดูดาว", 13, "roomy", "DMG'24", "429924cae7f8812fbbb8cce84cd0055c", {
    hire: "1 คน",
    req: "ใช้ Spellcasting Focus ได้",
    d: "หอบนยอด Bastion มีกล้องส่องท้องฟ้ายามค่ำคืน ส่องไปถึง The Sidereal และ The Void",
    auto: [["Charm ร่าย Contact Other Plane", "นอน Long Rest ในห้องนี้ ได้ Charm ร่าย Contact Other Plane ได้ 1 ครั้ง ไม่ใช้ Spell Slot อยู่ 1 turn หรือจนกว่าจะใช้"]],
    orders: [{ o: "Empower", n: "ค้นพบความลับดวงดาว", d: "ส่องดาว 7 คืนติดกัน แล้วทอยเต๋า เลขคู่ไม่ได้อะไร เลขคี่ได้ Charm of Darkvision, Charm of Heroism หรือ Charm of Vitality (DMG'24) ให้ Character หรือคนที่เลือกในมิติเดียวกัน", dice: 1, in: [txt("who", "ให้ใคร", "")] }]
  }],
  ["pub", "Pub", "ร้านเหล้า", 13, "roomy", "DMG'24", "429924cae7f8819ca111f2d885a5ab2f", {
    hire: "1 คน (Vast 4 คน)",
    vast: 1,
    d: "จะเป็นบาร์ ร้านกาแฟ หรือร้านน้ำชาก็ได้ บาร์เทนเดอร์ (Hireling) มีเครือข่ายสายลับในชุมชนใกล้ ๆ",
    opt: { l: "เครื่องดื่มพิเศษ", n: (v) => v ? 2 : 1, c: [["เอลยักษ์ Primordia", "ตัวใหญ่ขึ้นเหมือนผล Enlarge ของ Spell Enlarge/Reduce"], ["ไวน์ใยไหมของ Tessari", "ได้ผลเหมือน Spell Spider Climb"], ["ชาแสงจันทร์", "ได้ Darkvision 60 ฟุต ถ้ามีอยู่แล้วระยะเพิ่มอีก 60 ฟุต"], ["สตาวต์ผู้พิทักษ์", "ได้ Resistance ต่อ Necrotic Damage"], ["เหล้ากล้าหาญ", "ผ่าน Saving Throw เพื่อป้องกันหรือจบสภาพ Frightened อัตโนมัติ"]] },
    auto: [["เครื่องดื่มพิเศษ", "เปลี่ยนชนิดได้ตอนเริ่มทุก Bastion turn ดื่ม 1 แก้วได้ผล 24 ชั่วโมง เครื่องดื่มที่รินแล้วหมดพลังใน 24 ชั่วโมง"]],
    info: [["ขยายเป็น Vast", "จ่าย 2,000 GP มีเครื่องดื่มพร้อมกัน 2 อย่าง และได้ Hireling เพิ่ม 3 คน"]],
    orders: [{ o: "Research", n: "หาข่าว", d: "ตลอด 7 วัน สายลับรู้เหตุการณ์สำคัญในรัศมี 10 ไมล์จาก Bastion และบอกตำแหน่งของคนหรือสิ่งมีชีวิตที่ Character รู้จักได้ถ้าอยู่ในรัศมี 50 ไมล์", in: [txt("who", "ตามหาใคร (ถ้ามี)", "")], dm: 1 }]
  }],
  ["reliquary", "Reliquary", "ห้องเก็บพระธาตุ", 13, "cramped", "DMG'24", "429924cae7f881b2a3ecf1665fa91b92", {
    hire: "1 คน",
    req: HOLY,
    d: "ห้องนิรภัยเก็บวัตถุศักดิ์สิทธิ์",
    auto: [["Charm ร่าย Greater Restoration", charm("Greater Restoration", " และ Material component")]],
    orders: [{ o: "Harvest", n: "เครื่องราง", d: "ได้เครื่องราง 1 ชิ้น ไม่เสียเงิน ใช้แทน Material component ของ Spell ได้ 1 ครั้ง ถ้าราคาไม่เกิน 1,000 GP ใช้แล้วต้องนำกลับมาสั่ง Harvest ใหม่" }]
  }],
  ["spirit-vault", "Spirit Vault", "ห้องขังวิญญาณ", 13, "roomy", "RHW", "429924cae7f881e58690eb3707bccf7f", {
    hire: "1 คน",
    haunted: 1,
    d: "ห้องที่มีเวทผนึกไว้ขังและขับไล่วิญญาณร้าย ถือว่าผีสิงเสมอ",
    auto: [["ความรู้ลี้ลับ", "นอน Long Rest ในห้องนี้ เลือก Charm 1 อย่าง อยู่ 1 turn หรือจนกว่าจะใช้ ไม่ต้องใช้ Material component เลือกใช้ Intelligence, Wisdom หรือ Charisma เป็นค่าร่าย"], ["Charm of Exorcism", "ร่าย Dispel Evil and Good หรือ Remove Curse"], ["Charm of Malediction", "ร่าย Hex (แบบ Level 3) หรือ Bestow Curse"]],
    orders: [{ o: "Research", n: "ถามวิญญาณ", d: "สอบถามวิญญาณที่ขังไว้ 7 วัน แล้วทอย 1d6 ถ้าได้ 1: Character ทำเองรับ Psychic Damage 6d6 หรือ Hireling ตายทันทีและห้องใช้ไม่ได้จนถึง Bastion turn ถัดไป / 2–6 ได้คำตอบเหมือนร่าย Contact Other Plane สำเร็จ", dice: 1, dm: 1, in: [sel("w", "ใครทำ", [["Hireling", "Hireling"], ["Character", "Character"]]), txt("topic", "คำถาม", "")] }]
  }],
  ["construct-forge", "Construct Forge", "โรงสร้างหุ่นกล", 17, "vast", "EFA", "429924cae7f881cd91b2e07498103731", {
    hire: "2 คน",
    req: "ใช้ Artisan's Tools เป็น Spellcasting Focus ได้",
    d: "โรงสร้างหุ่นกล",
    info: [["หุ่นกลเป็น Defender", "หุ่นกลนับเป็น Bastion Defender ถ้าเลือกไม่นับ จะเรียกมาป้องกันฐานไม่ได้"], ["ข้อห้าม", "Warforged Titan สร้างไม่ได้ กฎหมายของ Automarath ห้ามสร้างหุ่นสงครามขนาดยักษ์"]],
    orders: [{
      o: "Recruit",
      n: "สร้างหุ่นกล",
      d: "Hireling สร้างหุ่นกล 1 ตัว ใช้เวลาและเงินตามตาราง",
      in: [sel("b", "หุ่นกล", CONSTRUCTS.map((b) => [b[0], `${b[0]}: ${b[1]} วัน ${gp(b[2])}`])), txt("name", "ชื่อ (ถ้ามี)", "")],
      days: (v) => CONSTRUCTS.find((b) => b[0] === v.b)[1],
      gp: (v) => CONSTRUCTS.find((b) => b[0] === v.b)[2],
      fx: "construct"
    }]
  }],
  ["demiplane", "Demiplane", "มิติส่วนตัว", 17, "vast", "DMG'24", "429924cae7f88154a0faf8ae811f4696", {
    hire: "1 คน",
    noplan: 1,
    req: ARC,
    d: "ประตูกว้าง 5 ฟุต สูง 10 ฟุตปรากฏบนผนังของห้องอื่นใน Bastion ข้างในเป็นห้องหินในมิติพิเศษ ไม่ได้ต่อกับส่วนอื่นของฐาน เปิดได้เฉพาะ Character และ Hireling ของฐาน",
    auto: [["เสกของ", "ขณะอยู่ในมิตินี้ ใช้ Magic action เสกของธรรมดา ขนาดไม่เกิน 5 ฟุตทุกด้าน ราคาไม่เกิน 5 GP ทำจากวัสดุที่ไม่มีค่า ใช้ได้อีกครั้งหลังนอน Long Rest"]],
    orders: [{ o: "Empower", n: "อักษรเวทป้องกัน", d: "อยู่ 1 turn ระหว่างนั้นทุกครั้งที่นอน Long Rest เต็มในมิตินี้ได้ Temporary Hit Point เท่ากับ 5 × Level", show: (v, c) => `Temporary Hit Point ${5 * c.level}` }]
  }],
  ["guildhall", "Guildhall", "หอกิลด์", 17, "vast", "DMG'24", "429924cae7f881b7aacafa908461c90f", {
    hire: "1 คน",
    req: "มี Expertise ใน Skill ใดก็ได้",
    d: "Character เป็นหัวหน้ากิลด์ที่มีสมาชิกราว 50 คน ห้องนี้เป็นห้องประชุมของกิลด์",
    opt: { l: "กิลด์", n: () => 1, c: [["กิลด์นักผจญภัย", "ส่งไปฆ่าหรือจับ Beast CR 2 หรือต่ำกว่าในรัศมี 50 ไมล์ ใช้ 1d6 + 1 วัน"], ["กิลด์คนทำขนม", "ทำขนมให้งานใหญ่ภายใน 7 วัน รับเงิน 500 GP หรือบุญคุณจากเจ้าภาพ"], ["กิลด์โรงเบียร์", "ส่งเบียร์ถังขนาด 40 แกลลอน 50 ถัง (ถังละ 10 GP) มาถึง Bastion ใน 7 วัน"], ["กิลด์ช่างหิน", "สร้างกำแพงป้องกันโดยไม่เสียเงิน ช่องละ 1 วันแทน 10 วัน"], ["กิลด์ช่างต่อเรือ", "ต่อพาหนะ 1 ลำจากตาราง Airborne and Waterborne Vehicles ใน PHB'24 จ่ายเต็มราคา ใช้ 1 วันต่อราคา 1,000 GP"], ["กิลด์โจร", "ขโมยของที่ไม่ใช่ของเวท ขนาดไม่เกิน 5 ฟุต ในรัศมี 50 ไมล์ ส่งถึง Bastion ใน 1d6 + 1 วัน"], ["กิลด์อื่นที่คุยกับ DM", "ตามที่ตกลงกับ DM"]] },
    orders: [{
      o: "Recruit",
      n: "มอบหมายงานกิลด์",
      d: "รวบรวมสมาชิกไปทำงานตามชนิดกิลด์ งานแบบอื่นต้องให้ DM อนุญาต",
      in: [txt("job", "รายละเอียดงาน", ""), num("days", "ใช้กี่วัน", 7, 1, 400), num("cost", "เงินที่จ่าย (GP)", 0)],
      days: (v) => N(v.days) || 7,
      gp: (v) => N(v.cost),
      dm: 1,
      show: (v, c) => c.opt[0] || "",
      warn: (v, c) => c.opt[0] === "กิลด์ช่างหิน" ? 'วาดกำแพงในแท็บผังแล้ว ตอนบันทึกให้เลือก "กิลด์ช่างหินสร้างให้"' : ""
    }]
  }],
  ["liminal-space", "Liminal Space", "มิติเชื่อมต่อ", 17, "vast", "RHW", "429924cae7f8815c896bd7fe313b1a56", {
    hire: "1 คน",
    haunted: 1,
    noplan: 1,
    d: "ห้องนี้ไม่กินพื้นที่ของฐาน ทางเข้าโผล่ตามตู้ ซอกใต้พื้น และเงามืดของห้องอื่น ๆ เชื่อมไปยังมิติเวิ้งว้าง ถือว่าผีสิงเสมอ",
    auto: [["ข้อตกลงมืด", "เข้าไปเจรจากับสิ่งในห้องนี้ 7 วันโดยไม่ออกจาก Bastion จบแล้วเลือก Dark Gift feat ได้ 1 อย่าง มีได้ทีละ 1 อย่าง ถ้าทำอีกครั้ง feat ใหม่จะแทนอันเดิม"]],
    info: [["สิ่งที่อยู่ในห้องเป็น Defender", "แต่ละตัวนับเป็น Bastion Defender และลดจำนวนลูกเต๋าที่ทอยเสีย Defender ลง 1 ลูก ใช้ stat Unspeakable Horror มีได้สูงสุด 3 ตัว เพิ่มในรายชื่อ Defender โดยใช้ชื่อ Unspeakable Horror เว็บจะลดลูกเต๋าให้เองเมื่อฐานถูกโจมตี"]],
    orders: [{ o: "Recruit", n: "คนแปลกหน้า", d: "พิธีอัญเชิญ 7 วัน ใช้ 1,000 GP แล้วทอยเต๋า เลขคี่: ปฏิเสธและฆ่า Hireling ห้องใช้ไม่ได้จนถึง Bastion turn ถัดไป / เลขคู่: ยอมมาอยู่ในห้องนี้", gp: () => 1e3, dice: 1 }]
  }],
  ["sanctum", "Sanctum", "วิหารส่วนตัว", 17, "roomy", "DMG'24", "429924cae7f8815f9d6bd087187888a2", {
    hire: "4 คน",
    req: HOLY,
    d: "ที่พักใจและที่รักษาตัว",
    auto: [["Charm ร่าย Heal", charm("Heal")], ["กลับวิหาร", "เตรียม Word of Recall ไว้เสมอ และใช้ Sanctum เป็นจุดหมายของ Spell ได้ คน 1 คนที่เลือกซึ่งมาถึงด้วย Spell นี้ได้ผลของ Heal"]],
    orders: [{ o: "Empower", n: "พิธีเสริมกำลัง", d: "ผู้รับไม่ต้องอยู่ใน Bastion ทุกครั้งที่ผู้รับนอน Long Rest ได้ Temporary Hit Point เท่ากับ Level ของคนที่สั่ง อยู่ 1 turn", in: [txt("who", "ให้ใคร", "")], show: (v, c) => `Temporary Hit Point ${c.level}` }]
  }],
  ["war-room", "War Room", "ห้องบัญชาการ", 17, "vast", "DMG'24", "429924cae7f88124a777ed2fa1c1f3c2", {
    hire: "(นายทหาร) 2 คนขึ้นไป",
    req: "มี Fighting Style หรือ Unarmored Defense",
    d: "ห้องวางแผนการรบกับนายทหารคนสนิท แต่ละคนเป็น Veteran Warrior ที่มี Alignment เดียวกับ Character เริ่มต้นมี 2 คน",
    auto: [["นายทหารช่วยรับมือ", "นายทหารเป็น Hireling ไม่ใช่ Bastion Defender แต่ถ้าฐานถูกโจมตี นายทหารแต่ละคนที่พักอยู่ในฐานลดจำนวนลูกเต๋าที่ทอยเสีย Defender ลง 1 ลูก"]],
    orders: [
      { o: "Recruit", n: "นายทหาร", d: "ได้นายทหารเพิ่ม 1 คน มีได้สูงสุด 10 คน", in: [txt("name", "ชื่อนายทหาร", "")], fx: "men" },
      {
        o: "Recruit",
        n: "กองทหาร",
        d: "นายทหารแต่ละคนรวบรวม Guard ได้ 100 คนใน 7 วัน (ขี่ Riding Horse ได้ 20 คน) ค่าอาหาร 1 GP ต่อวันต่อทหารหรือม้า 1 ตัว กองทัพต้องมีคนนำ และแตกทัพถ้าขาดอาหาร 1 วัน",
        in: [num("off", "นายทหารกี่คน", 2, 1, 10), sel("m", "แบบ", [["foot", "เดินเท้า (คนละ 100)"], ["horse", "ขี่ม้า (คนละ 20)"]]), num("days", "จ่ายค่าอาหารกี่วัน", 0, 0, 365)],
        gp: (v) => N(v.off) * (v.m === "horse" ? 40 : 100) * N(v.days),
        show: (v) => `Guard ${N(v.off) * (v.m === "horse" ? 20 : 100)} คน`
      }
    ]
  }]
];
var ROOMS = R.map(([key2, name, th, level, size, book, nid2, x]) => ({
  key: key2,
  name,
  th,
  level,
  size,
  book,
  hire: "",
  req: "",
  auto: [],
  info: [],
  ...x,
  vast: !!x.vast,
  multi: !!x.multi,
  url: "https://app.notion.com/p/" + nid2,
  kinds: [...new Set(x.orders.map((o2) => o2.o).filter(Boolean))]
}));
var ROOM = Object.fromEntries(ROOMS.map((r) => [r.key, r]));
var beastRoom = (name) => {
  const b = BEASTS.find((x) => name.endsWith(x[0]));
  return b && b[1] !== "Large" ? 0.25 : 1;
};
var BASICS = [["bedroom", "Bedroom", "ห้องนอน"], ["courtyard", "Courtyard", "ลานกลาง"], ["dining", "Dining Room", "ห้องอาหาร"], ["kitchen", "Kitchen", "ครัว"], ["parlor", "Parlor", "ห้องรับแขก"], ["storage", "Storage", "ห้องเก็บของ"]];

// js/places.js
var G = [
  ["ในเมือง Automarath", [
    ["habitation-rings", "Habitation Rings", "แฮบิเทชัน ริงส์", "", 0, "ย่านที่คนส่วนใหญ่ของเมืองอยู่ มีร้านค้า ตลาด รถราง และคนทุกเผ่า เหมาะกับห้องชุด บ้าน หรือร้าน"],
    ["old-leadendrift", "Old Leadendrift", "ย่านเก่าริมน้ำตก", "", 0, "บ้านหินเก่าสองฝั่งแม่น้ำบนที่ราบสูงข้างน้ำตก ย่านที่เงียบที่สุดของเมือง"],
    ["engine-underbelly", "Engine Underbelly", "เอนจิน อันเดอร์เบลลี", "", 0, "ชั้นห้องเครื่องของเมือง ร้อนและเสียงดัง เต็มไปด้วยเตาหลอมกับช่าง เหมาะกับโรงงานหรือโรงซ่อม"],
    ["anchorage", "The Anchorage", "ดิ แองเคอเรจ", "", 0, "ชุมชนรอบขาจักรกลใต้น้ำตก มืด ชื้น ทางการแทบไม่ลงมา มีท่าเรือแม่น้ำ", { port: 1 }]
  ]],
  ["ใกล้เมือง: เดินถึงภายใน 1 วัน", [
    ["meridian-yards", "Meridian Yards", "เมอริเดียน ยาร์ดส์", "ตะวันตก", 5, "ลานจอดหัวรถจักรและโรงซ่อมรถไฟ เหมาะกับโกดังหรือโรงซ่อมริมราง", { rail: "" }],
    ["corkscrew-junction", "Corkscrew Junction", "คอร์กสกรูว์จังก์ชัน", "ตะวันออก", 5, "สถานีเล็กที่ตีนหน้าผา ตรงที่รางรถไฟแยกเป็นสองสาย", { rail: "" }],
    ["the-cradle", "The Cradle", "เดอะ เครเดิล", "เหนือ", 8, "ลานประกอบป้อมเก่า เหลือนั่งร้านเหล็กยักษ์กับกองชิ้นส่วนขึ้นสนิม"],
    ["wardens-siding", "Warden's Siding", "วอร์เดนส์ไซดิง", "ใต้", 20, "จุดหลีกรถไฟที่มีค่ายทหารเล็ก ๆ อยู่ข้างราง", { rail: "" }],
    ["spraymire", "The Spraymire", "สเปรย์ไมร์", "ตะวันออก", 17, "ขอบบึงริมแม่น้ำ หมอกลงทุกเช้า"]
  ]],
  ["ชนบทรอบเมือง: เดิน 1–2 วัน", [
    ["drywell", "Drywell", "ดรายเวลล์", "ตะวันตก", 25, "หมู่บ้านไร่ปศุสัตว์ หลังจากนี้ไปเป็นทุ่งโล่ง เหมาะกับฟาร์ม"],
    ["mistwillow", "Mistwillow", "มิสต์วิลโลว์", "ตะวันออก", 26, "หมู่บ้านประมงริมแม่น้ำ มีท่าเรือแพ", { port: 1, boat: 1 }],
    ["willowrun", "The Willowrun", "วิลโลว์รัน", "ตะวันออก", 26, "ป่าวิลโลว์ริมน้ำ ที่ดินอยู่นอกเขตล่าสัตว์ของขุนนาง"],
    ["ferrisford", "Ferrisford", "เฟอร์ริสฟอร์ด", "ตะวันตกเฉียงใต้", 28, "เมืองเล็กริมสะพานเหล็กที่รถไฟข้ามแม่น้ำ", { rail: "" }],
    ["signal-hill", "Signal Hill", "ซิกแนลฮิลล์", "เหนือ", 30, "เนินโล่งข้างหอสัญญาณเรือเหาะ มีคนอยู่ไม่กี่คน"],
    ["hollowstep-wood", "Hollowstep Wood", "ป่าฮอลโลว์สเต็ป", "ใต้", 31, "ป่าในหุบผาแคบ ๆ มีถ้ำตามหน้าผา", { rail: "Warden's Siding", walk: 11 }],
    ["charcoal-hollow", "Charcoal Hollow", "หมู่บ้านเผาถ่าน", "ใต้", 36, "หมู่บ้านเผาถ่านกลางป่า ส่งถ่านให้โรงตีเหล็กในเมือง", { rail: "Warden's Siding", walk: 16 }],
    ["cottonwood-bottoms", "Cottonwood Bottoms", "ป่าคอตตอนวูดริมน้ำ", "ตะวันตกเฉียงใต้", 38, "ป่าริมแม่น้ำบนที่ราบสูง ที่พักแรมของคนต้อนสัตว์", { rail: "Ferrisford", walk: 10 }],
    ["ashwick-redoubt", "Ashwick Redoubt", "แอชวิกรีดาวต์", "ตะวันออกเฉียงใต้", 40, "ป้อมดินเก่าจากสงครามรอยแยก ข้างป้อมมีหลุมศพหมู่", { ghost: 1 }],
    ["stairfall", "Stairfall", "สแตร์ฟอลล์", "ใต้", 43, "ผาหินหลายชั้นที่มีถ้ำเต็มหน้าผา เหมาะกับฐานในถ้ำ", { rail: "Warden's Siding", walk: 23 }],
    ["larkspur-halt", "Larkspur Halt", "ลาร์คสเปอร์ฮอลต์", "เหนือ", 45, "สถานีเติมน้ำที่รถไฟจอดทุกขบวน มีชุมชนเล็กรอบสถานี", { rail: "" }],
    ["brackwater-landing", "Brackwater Landing", "แบร็กวอเตอร์แลนดิง", "ตะวันออก", 46, "ท่าเรือแพริมแม่น้ำที่เรือสินค้าพักค้างคืน", { port: 1, boat: 1 }]
  ]],
  ["ไกลออกไปในเขตเมืองหลวง", [
    ["copperseam-drift", "Copperseam Drift", "เหมืองคอปเปอร์ซีม", "เหนือ", 59, "ปากเหมืองทองแดงร้างบนหน้าผา ชั้นล่างน้ำท่วม", { rail: "Larkspur Halt", walk: 14 }],
    ["tallow-flats", "Tallow Flats", "แทลโลว์แฟลตส์", "ใต้", 65, "หมู่บ้านเลี้ยงแกะและทำเทียน"],
    ["ottersbank", "Ottersbank", "ออตเตอร์สแบงก์", "ตะวันตกเฉียงใต้", 74, "หมู่บ้านท่าข้ามแม่น้ำตอนบน ชาวบ้านจับปลาและเลี้ยงนาก", { port: 1 }],
    ["kettle-creek", "Kettle Creek", "เคทเทิลครีก", "ตะวันออกเฉียงใต้", 74, "เมืองคนงานริมแม่น้ำ", { port: 1, boat: 1 }],
    ["quillons-cross", "Quillon's Cross", "ควิลลอนส์ครอส", "ตะวันตก", 81, "เมืองเล็กที่ทางแยกบนที่ราบสูง มีตลาดม้าและที่ทำการไปรษณีย์ม้าเร็ว"],
    ["elmshade-wood", "Elmshade Wood", "ป่าเอล์มเชด", "เหนือ", 90, "ป่าเอล์มรอบเมือง Elmsgate มีคนตัดไม้เข้ามาทำงาน", { rail: "Larkspur Halt", walk: 45 }],
    ["elmsgate", "Elmsgate", "เอล์มสเกต", "เหนือ", 95, "เมืองเล็กชายป่าก่อนเข้าเขตรัฐ Thornwald", { rail: "Larkspur Halt", walk: 50 }],
    ["halcyon-waystation", "Halcyon Waystation", "บ้านพักสมาคม", "ตะวันตกเฉียงเหนือ", 97, "ที่ดินข้างบ้านพักของ The Halcyon Society มีเสบียงและม้าสำรอง"],
    ["hobbs-well", "Hobb's Well", "บ่อฮอบบ์", "ตะวันตก", 127, "บ่อน้ำลึกกลางทุ่งกับร้านค้าร้านเดียว"],
    ["hollis-windpump", "Hollis Windpump", "ฮอลลิสวินด์ปั๊ม", "ตะวันตก", 176, "ชุมชนสิบกว่าครอบครัวรอบปั๊มน้ำกังหันลม จุดพักสุดท้ายของกองคาราวาน"]
  ]],
  ["รัฐอื่น: ต้องนั่งรถไฟไกล", [
    ["ironcross", "Ironcross", "ไอรอนครอส", "ตะวันออก", 270, "เมืองเอกของรัฐ Carrowmark ชุมทางรถไฟและตลาดปศุสัตว์", { train: 1 }],
    ["mossgate", "Mossgate", "มอสเกต", "เหนือ", 330, "เมืองเอกของรัฐ Thornwald เมืองไม้ทั้งเมือง ติดป่าเรดวูดยักษ์", { train: 1 }],
    ["fort-greywater", "Fort Greywater", "ป้อมเกรย์วอเตอร์", "ใต้", 350, "เมืองป้อมทหารใกล้ชายแดนอันเดธ มีหอเก่าและป้อมร้างให้ซ่อมใช้", { train: 1.5, ghost: 1 }],
    ["port-meridian", "Port Meridian", "พอร์ตเมอริเดียน", "ตะวันตกเฉียงเหนือ", 840, "เมืองท่าเรือกลไฟที่ใหญ่ที่สุดของทวีป", { train: 3, port: 1 }],
    ["lanternbay", "Lanternbay", "แลนเทิร์นเบย์", "ตะวันออกเฉียงเหนือ", 870, "เมืองท่าโคมไฟกระดาษ มีท่าเรือเหาะใหญ่", { train: 3, port: 1 }],
    ["copperlode", "Copperlode", "คอปเปอร์โลด", "ตะวันตก", 1070, "เมืองเหมืองที่สร้างเกาะหน้าผาในเทือกเขา Highreach", { train: 4 }]
  ]]
];
var LAND = { "habitation-rings": "city", "old-leadendrift": "river road", "engine-underbelly": "city", "anchorage": "river road", "meridian-yards": "plains rail road", "corkscrew-junction": "cliff rail road", "the-cradle": "plains road", "wardens-siding": "plains rail road", "spraymire": "marsh road", "drywell": "plains road", "mistwillow": "river road", "willowrun": "forest river road", "ferrisford": "river rail road", "signal-hill": "plains road", "hollowstep-wood": "forest road", "charcoal-hollow": "forest road", "cottonwood-bottoms": "river road", "ashwick-redoubt": "plains road", "stairfall": "cliff road", "larkspur-halt": "plains rail road", "brackwater-landing": "river road", "copperseam-drift": "cliff road", "tallow-flats": "plains road", "ottersbank": "river road", "kettle-creek": "river road", "quillons-cross": "plains road", "elmshade-wood": "forest road", "elmsgate": "forest road", "halcyon-waystation": "plains road", "hobbs-well": "plains road", "hollis-windpump": "plains road", "ironcross": "city rail", "mossgate": "forest road", "fort-greywater": "plains road", "port-meridian": "coast road", "lanternbay": "coast road", "copperlode": "cliff road" };
var PLACES = G.map(([group, L]) => [group, L.map(([id, name, th, dir, mi, d, x = {}]) => ({ id, name, th, dir, mi, d, land: LAND[id], ...x })).sort((a, b) => a.mi - b.mi)]);
var PLACE = Object.assign(/* @__PURE__ */ Object.create(null), Object.fromEntries(PLACES.flatMap((g) => g[1]).map((p) => [p.id, p])));
var FOOT = 24;
var half = (mi) => Math.max(0.5, Math.ceil(mi / FOOT * 2 - 0.2) / 2);
var say = (n) => n === 0.5 ? "ครึ่งวัน" : n % 1 ? `${Math.floor(n)} วันครึ่ง` : `${n} วัน`;
function travel(p) {
  if (!p.mi) return ["อยู่ในเมือง ไม่ต้องเดินทาง"];
  if (p.train) return [`รถไฟราว ${say(p.train)}`];
  const o2 = [`เดินเท้าราว ${say(half(p.mi))}`];
  if (p.rail === "") o2.push("รถไฟไม่กี่ชั่วโมง");
  if (p.rail) o2.push(`รถไฟไป ${p.rail} แล้วเดินต่อราว ${say(half(p.walk))}`);
  if (p.boat) o2.push("มีเรือจาก The Anchorage");
  return o2;
}
var miles = (p) => p.mi ? `${p.dir}ของ Automarath ราว ${p.mi.toLocaleString("en-US")} ไมล์` : "อยู่ใน Automarath";
var full = (p) => `${p.name} (${p.th})`;

// js/rules.js
var SIZE = {
  cramped: { l: "Cramped", cells: 4, gp: 500, days: 20 },
  roomy: { l: "Roomy", cells: 16, gp: 1e3, days: 45 },
  vast: { l: "Vast", cells: 36, gp: 3e3, days: 125 }
};
var ORDER = ["cramped", "roomy", "vast"];
var UP = { cramped: { gp: 500, days: 25 }, roomy: { gp: 2e3, days: 80 } };
var WALL = { gp: 250, days: 10 };
var VAST_GP = 2e3;
var TURN = 7;
var slots = (lv) => lv >= 17 ? 6 : lv >= 13 ? 5 : lv >= 9 ? 4 : lv >= 5 ? 2 : 0;
var sizeOf = (s2) => s2.vast ? "vast" : ORDER[Math.min(2, ORDER.indexOf(ROOM[s2.key].size) + (s2.up || 0))];
var isHaunted = (s2) => !!(s2.haunted || ROOM[s2.key] && ROOM[s2.key].haunted || s2.roll === "even");
var basicType = (b) => BASICS.find((t) => t[0] === b.type) || ["?", b.type, ""];
var basicName = (b) => b.name || basicType(b)[1];
var roomName = (s2) => s2.name || ROOM[s2.key].name;
var fmt = (n) => Math.round(n * 100) / 100 === 0 ? "0" : (Math.round(n * 100) / 100).toLocaleString("en-US");
var defCount = (doc) => doc.defenders.reduce((n, d) => n + d.n, 0);
var nid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
function buildCost(old, now, mid, { mason = false } = {}) {
  const items = [], mine = (d, k) => d[k].filter((r) => r.o === mid);
  for (const b of mine(now, "basics")) {
    const p = old.basics.find((x) => x.id === b.id);
    let from = p ? p.size : b.free || null;
    if (!p && !b.free) items.push({ t: `สร้าง ${basicName(b)} (${SIZE[b.size].l})`, gp: SIZE[b.size].gp, days: SIZE[b.size].days, free: 1, room: b.id });
    else while (from !== b.size && ORDER.indexOf(from) < ORDER.indexOf(b.size)) {
      const to = ORDER[ORDER.indexOf(from) + 1];
      items.push({ t: `ขยาย ${basicName(b)} เป็น ${SIZE[to].l}`, ...UP[from], free: 1, room: b.id });
      from = to;
    }
  }
  const had = new Set(mine(old, "walls").map((w) => w.f + "|" + w.c));
  const n = mine(now, "walls").filter((w) => !had.has(w.f + "|" + w.c)).length;
  if (n) items.push(mason ? { t: `กำแพงป้องกัน ${n} ช่อง (กิลด์ช่างหินสร้างให้)`, gp: 0, days: n, guild: 1 } : { t: `กำแพงป้องกัน ${n} ช่อง`, gp: n * WALL.gp, days: n * WALL.days, free: 1, wall: 1 });
  for (const s2 of mine(now, "specials")) {
    const p = old.specials.find((x) => x.id === s2.id);
    if (s2.vast && !(p && p.key === s2.key && p.vast)) items.push({ t: `ขยาย ${roomName(s2)} เป็น Vast`, gp: VAST_GP, days: 0, sid: s2.id });
  }
  const me = now.members.find((m) => m.id === mid);
  const left2 = me.freeDone ? 0 : Math.max(0, 20 * me.freeLevel - me.freeUsed);
  const job = {};
  for (const i of items) if (i.room) job[i.room] = (job[i.room] || 0) + i.days;
  const jobs = Object.values(job), walls = items.filter((i) => i.wall).reduce((n3, i) => n3 + i.days, 0), freeable = Math.max(0, ...jobs) + walls;
  const free = Math.min(left2, freeable);
  return { items, gp: items.reduce((s2, i) => s2 + i.gp, 0), days: freeable, together: jobs.length > 1, guildDays: items.filter((i) => i.guild).reduce((s2, i) => s2 + i.days, 0), free, dt: freeable - free, left: left2 };
}
var ctxOf = (doc, s2) => ({
  level: doc.members.find((m) => m.id === s2.o).level,
  vast: s2.vast,
  opt: s2.opt.slice(0, ROOM[s2.key].opt ? ROOM[s2.key].opt.n(s2.vast) : 0).filter(Boolean),
  // ฐานที่แชร์กัน: Defender ใช้ร่วมกันทั้งฐาน (R06) ส่วน Special Facility นับเฉพาะของเจ้าของห้อง
  defenders: defCount(doc),
  smithy: doc.specials.some((x) => x.key === "smithy" && x.o === s2.o),
  haunted: doc.specials.filter((x) => x.o === s2.o && isHaunted(x)).length
});
function defaults(order) {
  const v = {};
  for (const f of order.in || []) v[f.k] = f.t === "sel" ? f.opts[0][0] : f.t === "num" ? f.def : f.t === "chk" ? false : "";
  return v;
}
function orderCost(doc, s2, i, v) {
  const o2 = ROOM[s2.key].orders[i], c = ctxOf(doc, s2);
  const days = (o2.days ? o2.days(v, c) : 7) * (s2.curse ? 2 : 1);
  const warn = [o2.min && c.level < o2.min ? `ต้อง Character Level ${o2.min} ขึ้นไป` : "", o2.warn ? o2.warn(v, c) : ""].filter(Boolean);
  if (o2.fx === "barrack") {
    const cap = s2.vast ? 25 : 12, have = doc.defenders.filter((d) => d.src === s2.id).reduce((n, d) => n + d.n, 0);
    if (have + Number(v.n) > cap) warn.push(`ค่ายนี้รับได้ ${cap} คน ตอนนี้มี ${have} คน`);
  }
  if (o2.fx === "beast") {
    const use = doc.defenders.filter((d) => d.src === s2.id).reduce((n, d) => n + d.n * beastRoom(d.name), 0) + beastRoom(v.b);
    if (use > 4) warn.push("Menagerie มีที่พอสำหรับสัตว์ขนาด Large 4 ตัวเท่านั้น");
  }
  if (o2.fx === "men" && 2 + (s2.men || 0) >= 10) warn.push("มีนายทหารครบ 10 คนแล้ว");
  if (s2.curse) warn.push("Hireling ต้องคำสาป งานห้องนี้ใช้เวลา 2 เท่า");
  if (o2.fx === "garden" && v.plot === "1" && !s2.vast) warn.push("สวนนี้มีสวนเดียว");
  if (o2.fx === "cleanse" && !v.room) warn.push("เลือกห้องที่จะไล่ผีก่อน");
  return { o: o2, days, turns: Math.max(1, Math.ceil(days / TURN)), gp: o2.gp ? o2.gp(v, c) : 0, warn, show: o2.show ? o2.show(v, c) : "" };
}
function turnCost(doc, plan, extra = 0) {
  const per = {}, lines = [];
  for (const p of plan) {
    const s2 = doc.specials.find((x) => x.id === p.sid);
    if (!s2) continue;
    const k = orderCost(doc, s2, p.i, p.v);
    const at = per[p.sid] ?? (s2.shut || 0);
    per[p.sid] = at + k.turns;
    lines.push({ p, s: s2, start: at + 1, ...k });
  }
  const turns = Math.max(plan.length ? 1 : 0, Number(extra) || 0, ...Object.values(per));
  return {
    turns,
    dt: turns * TURN,
    lines,
    per,
    pay: lines.reduce((n, l) => n + Math.max(0, l.gp), 0),
    gain: lines.reduce((n, l) => n + Math.max(0, -l.gp), 0),
    haunted: lines.filter((l) => isHaunted(l.s))
  };
}
function detail(doc, l) {
  const bits = [];
  for (const f of l.o.in || []) {
    const v = l.p.v[f.k];
    if (f.t === "chk") {
      if (v) bits.push(f.l);
      continue;
    }
    if (v === "" || v == null || f.t === "num" && !Number(v)) continue;
    if (f.t === "haunted") {
      const r = doc.specials.find((x) => x.id === v);
      if (r) bits.push(`${f.l}: ${roomName(r)}`);
      continue;
    }
    const s2 = f.t === "sel" ? (f.opts.find((o2) => o2[0] === v) || [, v])[1] : f.t === "num" ? fmt(Number(v)) : v;
    bits.push(f.t === "text" && ["item", "name"].includes(f.k) ? s2 : `${f.l}: ${s2}`);
  }
  return bits.join(", ");
}
var left = (dt, useDt, gp2, useGp) => [["DT", dt, useDt], ["GP", gp2, useGp]].filter((x) => x[1] !== "" && x[1] != null).map(([l, has3, use]) => `${l} คงเหลือ: ${fmt(Number(has3) - use)}`).join(" / ");
function turnText(doc, mid, t, { dt = "", gp: gp2 = "", note = "", events = null, refs = null } = {}) {
  const me = doc.members.find((m) => m.id === mid);
  const L = [`🏡 **Bastion turn: ${doc.name}**`, `${me.char} (Level ${me.level})`, "", `ใช้ ${t.turns} turn = **${t.dt} DT** / จ่าย **${fmt(t.pay)} GP**${t.gain ? ` / ได้ **${fmt(t.gain)} GP**` : ""}`, left(dt, t.dt, gp2, t.pay - t.gain), ""].filter((x, i, a) => x !== "" || a[i - 1] !== "");
  for (const l of t.lines) {
    const d = detail(doc, l);
    if (refs) {
      const o2 = refs[l.s.id] = refs[l.s.id] || { n: roomName(l.s), l: [], t: 0, g: 0 };
      o2.l.push(L.length, L.length + 1);
      o2.t += l.turns;
      o2.g += l.void ? 0 : l.gp;
    }
    L.push(`**${roomName(l.s)}${isHaunted(l.s) ? " 👻" : ""}** ${l.o.o ? l.o.o + ": " : ""}${l.o.n}${d ? " (" + d + ")" : ""}`);
    L.push(`-# ${l.turns} turn${l.void ? " · ❌ ไม่มีผลเพราะเหตุการณ์ผีสิง" : l.gp ? ` · ${l.gp > 0 ? "จ่าย" : "ได้"} ${fmt(Math.abs(l.gp))} GP` : ""}${l.twice && !l.void ? " · ✨ ผีใจดีช่วย ได้ของหรือ GP ที่ผลิต 2 เท่า" : ""}${l.show ? " · " + l.show : ""}${l.o.dice && !l.void ? " · 🎲 ทอยใน thread ด้วย Avrae" : ""}${l.o.dm ? " · รอ DM" : ""}`);
  }
  if (events && events.length) L.push("", ...events);
  else if (!events && t.haunted.length) L.push("", `👻 สั่ง Order ห้องผีสิง ${t.haunted.length} ครั้ง เว็บจะทอยเช็คให้ตอนกดทำ turn`);
  if (note) L.push("", note);
  return L.join("\n");
}
function buildText(doc, mid, c, { dt = "", gp: gp2 = "", refs = null } = {}) {
  const me = doc.members.find((m) => m.id === mid);
  if (refs) c.items.forEach((i, k) => {
    const r = [...doc.basics, ...doc.specials].find((x) => x.id === (i.room || i.sid));
    if (r) {
      const o2 = refs[r.id] = refs[r.id] || { n: r.key ? roomName(r) : basicName(r), l: [], t: 0, g: 0 };
      o2.l.push(3 + k);
      o2.g += i.gp;
    }
  });
  return [
    `🔨 **ก่อสร้าง: ${doc.name}**`,
    `${me.char} (Level ${me.level})`,
    "",
    ...c.items.map((i) => `- ${i.t}: ${fmt(i.gp)} GP${i.days ? `, ${i.days} วัน` : ""}`),
    "",
    `${c.together ? `-# Basic Facility สร้างพร้อมกัน นับเวลาตามห้องที่นานที่สุด รวม ${c.days} วัน
` : ""}จ่าย **${fmt(c.gp)} GP** / ใช้ **${c.dt} DT**${c.free ? ` (ใช้เวลาก่อสร้างฟรี ${c.free} วัน)` : ""}`,
    left(dt, c.dt, gp2, c.gp)
  ].join("\n").trim();
}
function placeLines(doc) {
  const p = PLACE[doc.place];
  if (!p) return [doc.location || "ยังไม่ได้เลือกที่ตั้ง"];
  return [(doc.kind === "mobile" ? "ท่าประจำ: " : "") + full(p), miles(p) + (p.mi ? " · " + travel(p).join(" · ") : "")];
}
var crewNames = (s2) => s2.crew ? s2.crew.map((c) => c.name).filter(Boolean).join(", ") : s2.hire || "";
function postText(doc) {
  const many = doc.members.length > 1, by = (r) => {
    const m = doc.members.find((x) => x.id === r.o);
    return many && m ? ` [${m.char}]` : "";
  };
  const L = [
    ...placeLines(doc).map((x, i) => (i ? "-# " : "📍 ") + x),
    doc.kind === "mobile" ? "⚓ Bastion เคลื่อนที่" : "",
    doc.tagline ? `> ${doc.tagline}` : "",
    `**เจ้าของ:** ${doc.members.map((m) => `${m.char} (Level ${m.level})`).join(", ")}`,
    "",
    "**Special Facility**",
    ...doc.specials.length ? doc.specials.map((s2) => `- ${roomName(s2)}${s2.name ? ` (${ROOM[s2.key].name})` : ""} · ${SIZE[sizeOf(s2)].l}${isHaunted(s2) ? " · 👻 ผีสิง" : ""}${s2.opt.filter(Boolean).length ? " · " + s2.opt.filter(Boolean).join(", ") : ""}${crewNames(s2) ? " · Hireling: " + crewNames(s2) : ""}${by(s2)}`) : ["- ยังไม่มี"],
    "",
    "**Basic Facility**",
    ...doc.basics.length ? doc.basics.map((b) => `- ${basicName(b)} · ${SIZE[b.size].l}${by(b)}`) : ["- ยังไม่มี"]
  ];
  if (doc.walls.length) L.push(...doc.members.map((m) => [m, doc.walls.filter((w) => w.o === m.id).length]).filter((x) => x[1]).map(([m, n]) => `- กำแพงป้องกัน ${n} ช่อง${by({ o: m.id })}`));
  L.push("", `**Bastion Defender** ${defCount(doc)}`, ...doc.defenders.map((d) => `- ${d.name || "Defender"} × ${d.n}${d.note ? ` (${d.note})` : ""}`));
  return L.filter((x, i, a) => x !== "" || i && a[i - 1] !== "").join("\n");
}
function applyLine(doc, { s: s2, o: o2, p: { v } }, me) {
  if (o2.fx === "barrack" && Number(v.n)) doc.defenders.push({ id: nid(), name: v.names || "Guard", n: Number(v.n), src: s2.id, note: roomName(s2) });
  if (o2.fx === "beast" || o2.fx === "construct") doc.defenders.push({ id: nid(), name: [v.name, v.b === "*" ? "สัตว์ที่ DM อนุญาต" : v.b].filter(Boolean).join(" · "), n: 1, src: s2.id, note: roomName(s2) });
  if (o2.fx === "garden") {
    while (s2.opt.length < 2) s2.opt.push("");
    s2.opt[Number(v.plot)] = v.to;
  }
  if (o2.fx === "cleanse") {
    const r = doc.specials.find((x) => x.id === v.room);
    if (r) {
      r.haunted = false;
      r.roll = "";
    }
  }
  if (o2.fx === "stock") s2.stock = 1;
  if (o2.fx === "men") s2.men = Math.min(8, (s2.men || 0) + 1);
  if (o2.fx === "calm") me.calm = 1;
}

// js/art.js
var C2 = 28;
var U = C2 / 10;
var INK = "#1b3038";
var GROUND = {
  grass: ["หญ้า", "#d5e0bd", "#9db07c"],
  forest: ["ป่า", "#b3c99f", "#6f8f62"],
  water: ["น้ำ", "#bfdae2", "#6b9bae", "#d9eaee"],
  deep: ["น้ำลึก", "#9cc2d0", "#4f8299", "#b9d6df"],
  marsh: ["บึง", "#c6d1b0", "#84967a", "#d3dcc2"],
  road: ["ทาง", "#e0d0b2", "#b59a72"],
  sand: ["ทราย", "#eee2c0", "#c9b27c"],
  rock: ["หิน", "#d0d4d0", "#949c99"],
  snow: ["หิมะ", "#f7fafb", "#b9cad1", "#e6eff2"],
  lava: ["ลาวา", "#eba67c", "#9c4a2c", "#f6cd8e"],
  cloud: ["เมฆ", "#edf3f6", "#b3c4cd", "#fbfdfd"],
  rail: ["รางรถไฟ", "", ""],
  cave: ["โพรงถ้ำ", "#d9d0c0", "#54483c"],
  moss: ["ตะไคร่เรืองแสง", "#a9d9c4", "#5a9a83", "#c8ecdc"]
};
var TILE = C2 * 5;
function scatter(seed, n, gap2, draw) {
  let s2 = seed;
  const rnd2 = () => (s2 = s2 * 16807 % 2147483647) / 2147483647, P = [];
  let out = "";
  for (let t = 0; t < n * 60 && P.length < n; t++) {
    const x = rnd2() * TILE, y = rnd2() * TILE, far = P.every((q) => {
      const dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y);
      return Math.hypot(Math.min(dx, TILE - dx), Math.min(dy, TILE - dy)) >= gap2;
    });
    if (far) P.push([x, y, rnd2(), rnd2()]);
  }
  P.sort((a, b) => a[1] - b[1]);
  for (const [x, y, a, b] of P) for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) if (x + dx > -26 && x + dx < TILE + 26 && y + dy > -26 && y + dy < TILE + 26) out += `<g transform="translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)})">${draw(a, b)}</g>`;
  return out;
}
var pen = (c, w = 1.2) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
var n12 = (v) => v.toFixed(1);
var wave = (c) => (a, b) => {
  const l = 5 + a * 4;
  return `<path d="M${n12(-l)} 0q${n12(l / 2)} -3 ${n12(l)} 0t${n12(l)} 0${b > 0.6 ? `M${n12(-l + 5)} 4.5q${n12(l / 3)} -2.4 ${n12(l * 0.66)} 0` : ""}" ${pen(c, 1.3)}/>`;
};
var tuft = (c, k = 1) => (a, b) => `<path transform="scale(${n12(k * (0.8 + a * 0.45))})" d="M-3 0Q-3.4 -3 -5 -4.6M0 0V${n12(-6 - b * 1.5)}M3 0Q3.4 -3 5 -4.6" ${pen(c, 1.15)}/>`;
var crown = (a, b) => {
  const r = 8 + a * 3.6;
  return `<ellipse cx="1.2" cy="2.6" rx="${n12(r)}" ry="${n12(r * 0.94)}" fill="#6f8f62" opacity=".35"/><path d="${Array.from({ length: 9 }, (_, i) => {
    const t = i * Math.PI * 2 / 9 + b * 2, u = t + Math.PI * 2 / 9, m = (t + u) / 2, p = (q, k) => `${n12(Math.cos(q) * r * k)} ${n12(Math.sin(q) * r * k)}`;
    return `${i ? "" : "M" + p(t, 0.93)}Q${p(m, 1.22)} ${p(u, 0.93)}`;
  }).join("")}Z" fill="${b > 0.5 ? "#9bb989" : "#8fb07e"}" stroke="#688a5b" stroke-width="1"/><path d="M${n12(-r * 0.45)} ${n12(-r * 0.2)}q${n12(r * 0.2)} ${n12(-r * 0.4)} ${n12(r * 0.6)} ${n12(-r * 0.32)}" ${pen("#c3d8b3", 1.3)}/>`;
};
var PAT = {
  grass: scatter(11, 13, 26, tuft("#93a972")),
  forest: scatter(29, 52, 15, crown),
  water: scatter(7, 12, 28, wave("#82adbd")),
  deep: scatter(19, 15, 25, wave("#6698ad")),
  marsh: scatter(5, 6, 40, (a, b) => `<ellipse rx="${n12(8 + a * 5)}" ry="${n12(3.4 + b * 2)}" fill="#b7cdd0" stroke="#8ea9a8" stroke-width=".9"/>`) + scatter(23, 13, 24, (a, b) => tuft("#73855f", 1.05)(a, b) + (b > 0.55 ? '<ellipse cy="-8" rx="1.4" ry="2.8" fill="#8a6a48"/>' : "")),
  road: scatter(31, 22, 18, (a, b) => b > 0.4 ? `<ellipse rx="${n12(1.4 + a * 1.4)}" ry="${n12(0.9 + a)}" fill="#c9b18a"/>` : `<path d="M-4 0q4 ${n12(1 + a * 2)} 8 0" ${pen("#c9b18a", 1)}/>`),
  sand: scatter(41, 46, 13, (a, b) => b > 0.86 ? `<path d="M-7 0q3.5 -2.6 7 0t7 0" ${pen("#d3be8b", 1)}/>` : `<circle r="${n12(0.7 + a * 0.5)}" fill="#cbb57f"/>`),
  rock: scatter(53, 11, 30, (a, b) => {
    const r = 5 + a * 4;
    return `<path transform="rotate(${Math.round(b * 90 - 45)})" d="M${n12(-r)} ${n12(r * 0.4)}L${n12(-r * 0.7)} ${n12(-r * 0.6)}L${n12(r * 0.2)} ${n12(-r * 0.8)}L${n12(r)} ${n12(-r * 0.1)}L${n12(r * 0.6)} ${n12(r * 0.6)}Z" fill="#dde0dc" stroke="#a3aaa6" stroke-width="1"/><path d="M${n12(-r * 0.3)} ${n12(-r * 0.3)}L${n12(r * 0.2)} ${n12(r * 0.2)}" ${pen("#a3aaa6", 0.9)}/>`;
  }) + scatter(61, 14, 20, (a, b) => `<path d="M-3 0l${n12(3 + a * 3)} ${n12(b * 4 - 2)}" ${pen("#afb6b2", 1)}/>`),
  snow: scatter(67, 14, 25, (a, b) => b > 0.5 ? `<path d="M${n12(-6 - a * 4)} 0q${n12(6 + a * 4)} -4 ${n12(12 + a * 8)} 0" ${pen("#d3e0e5", 1.3)}/>` : '<circle r="1.1" fill="#cddbe1"/>'),
  lava: scatter(71, 9, 32, (a, b) => {
    const r = 6 + a * 5;
    return `<path d="M${n12(-r)} 0L${n12(-r * 0.3)} ${n12(-r * 0.6)}L${n12(r * 0.8)} ${n12(-r * 0.4)}L${n12(r)} ${n12(r * 0.3)}L${n12(-r * 0.2)} ${n12(r * 0.6)}Z" fill="#a85a3c" stroke="#7d3a22" stroke-width="1"/>`;
  }) + scatter(73, 9, 28, wave("#f8d58c")),
  cloud: scatter(79, 8, 38, (a, b) => {
    const k = 0.8 + a * 0.5;
    return `<path transform="scale(${n12(k)})" d="M-11 3a4.5 4.5 0 0 1 3-7 6 6 0 0 1 11-1 4.6 4.6 0 0 1 7 8" ${pen("#c3d1d9", 1.2)}/>`;
  }),
  cave: scatter(83, 12, 28, (a, b) => b > 0.45 ? `<path d="M-5 -1l4 ${n12(2 + a * 2)}l5 -2" ${pen("#b9ad99", 1.2)}/>` : `<circle r="${n12(1 + a)}" fill="#bfb39f"/>`),
  moss: scatter(89, 13, 22, (a, b) => `<circle r="${n12(1.6 + a * 2)}" fill="#cdf3e1" stroke="#7dbda5" stroke-width=".8"/>`) + scatter(97, 9, 28, tuft("#5fa58c", 0.9))
};
var FPAT = {
  wood: [28, "#d9b98d", '<path d="M0 7H28M0 14H28M0 21H28M0 28H28M9 0V7M20 7V14M6 14V21M17 21V28" stroke="#b9945f" stroke-width="1"/>'],
  stone: [28, "#c9cfcd", '<path d="M0 14H28M0 28H28M10 0V14M22 14V28" stroke="#a4adab" stroke-width="1.2"/>'],
  metal: [28, "#b4c1c9", '<path d="M0 0H28V28" fill="none" stroke="#8c9ca6" stroke-width="1.2"/><circle cx="4" cy="4" r="1.3" fill="#80919b"/><circle cx="24" cy="24" r="1.3" fill="#80919b"/>'],
  canvas: [28, "#e9dcc0", '<path d="M0 0V28" stroke="#cbb88f" stroke-width="1.4"/>'],
  plain: [28, "#d5ded9", ""]
};
var EARTH = "#8a7c6b";
var DEFS = `<defs><pattern id="earth" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${EARTH}"/><g fill="#7b6d5d"><path d="M8 12l6-4 6 5-4 6-7-1zM38 40l8-3 5 6-6 6-7-3z"/><circle cx="42" cy="12" r="3"/><circle cx="14" cy="44" r="4"/><circle cx="28" cy="28" r="2"/></g><g fill="#9a8c7a"><circle cx="30" cy="8" r="1.6"/><circle cx="52" cy="26" r="2"/><circle cx="26" cy="50" r="1.6"/><circle cx="5" cy="30" r="1.6"/></g></pattern>${Object.entries(PAT).map(([k, s2]) => `<pattern id="g-${k}" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse"><rect width="${TILE}" height="${TILE}" fill="${GROUND[k][1]}"/>${s2}</pattern>`).join("")}${Object.entries(FPAT).map(([k, [n, c, s2]]) => `<pattern id="f-${k}" width="${n}" height="${n}" patternUnits="userSpaceOnUse"><rect width="${n}" height="${n}" fill="${c}"/>${s2}</pattern>`).join("")}${TILE_DEFS}<pattern id="grid" width="${C2 * 5}" height="${C2 * 5}" patternUnits="userSpaceOnUse"><path d="${[1, 2, 3, 4].map((i) => `M${i * C2} 0V${C2 * 5}M0 ${i * C2}H${C2 * 5}`).join("")}" stroke="#b9c9c4" stroke-width=".6"/><path d="M0 0V${C2 * 5}M0 0H${C2 * 5}" stroke="#a5b8b2" stroke-width="1.4"/></pattern></defs>`;
var o = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
var star = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => {
  const a = i * Math.PI / n, r = i % 2 ? r2 : r1;
  return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`;
}).join(" ");
var circ = (r, f, x = 0, y = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
var box = (x, y, w, h, f, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
var ln = (d, c = INK, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
var STAMPS = {
  tree: ["ต้นไม้", 18, `<path d="M0-46c14-4 24 6 25 14 14 2 22 14 18 26 6 12-2 26-15 28-4 13-19 20-30 14-14 6-28-2-30-14-13-4-19-17-13-29-5-13 4-26 17-27C-24-38-12-48 0-46z" fill="#6f9c5f" ${o}/><g fill="#8db97b"><circle cx="-12" cy="-16" r="11"/><circle cx="14" cy="-8" r="8"/><circle cx="-4" cy="14" r="8"/></g>`, 1],
  pine: ["ต้นสน", 16, `<polygon points="${star(9, 48, 30)}" fill="#4d7c5b" ${o}/><polygon points="${star(9, 27, 16)}" fill="#6c9d76"/>${circ(4, "#8a5a2e")}`, 1],
  bush: ["พุ่มไม้", 9, `<path d="M-40 6c-6-18 10-30 22-24 6-16 32-14 34 2 18-2 30 16 22 30-6 16-24 16-32 8-10 12-28 10-34-2-6 4-10-4-12-14z" fill="#8fb572" ${o}/>`, 1],
  flower: ["ดอกไม้", 7, `<g fill="#e08aa0" ${o}><circle cy="-22" r="16"/><circle cx="21" cy="-6" r="16"/><circle cx="13" cy="19" r="16"/><circle cx="-13" cy="19" r="16"/><circle cx="-21" cy="-6" r="16"/></g>${circ(11, "#f2cf5b")}`, 1],
  rock: ["ก้อนหิน", 11, `<path d="M-42 14l8-34 28-20 32 8 16 26-10 32-40 12z" fill="#aab1b0" ${o}/>${ln("M-34-20l24 12 36-8M-10-8l-6 40", "#7d8786")}`, 1],
  crystal: ["ผลึกมานา", 11, `<polygon points="0,-48 16,-18 10,40 -10,40 -16,-18" fill="#7ad3e6" ${o}/><polygon points="22,-8 34,8 26,40 14,40" fill="#a5e4f0" ${o}/><polygon points="-24,0 -14,40 -30,40 -36,14" fill="#58b9d0" ${o}/>`, 1],
  bed: ["เตียง", 18, box(-34, -48, 68, 96, "#cfa77a", 5) + box(-27, -42, 54, 22, "#fff", 6) + box(-30, -14, 60, 58, "#b9605a", 4)],
  table: ["โต๊ะ", 16, box(-46, -28, 92, 56, "#c08f5a", 5) + ln("M-46-9H46M-46 9H46", "#9c6d3c", 2)],
  round: ["โต๊ะกลม", 15, [0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${box(-9, -48, 18, 14, "#a8773f", 4)}</g>`).join("") + circ(30, "#c08f5a")],
  chair: ["เก้าอี้", 7, box(-32, -30, 64, 64, "#c08f5a", 8) + box(-36, -44, 72, 16, "#8a5a2e", 6)],
  shelf: ["ชั้นหนังสือ", 16, box(-48, -16, 96, 32, "#8a5a2e") + [-40, -28, -17, -4, 8, 21, 32].map((x, i) => `<rect x="${x}" y="-10" width="9" height="20" fill="${["#b9605a", "#4f8ea8", "#d6b13c", "#6f9c5f"][i % 4]}"/>`).join("")],
  chest: ["หีบ", 9, box(-44, -28, 88, 56, "#9c6532", 6) + ln("M-44-6H44M-22-28V28M22-28V28", "#e0a94a", 5) + box(-7, -12, 14, 14, "#e0a94a")],
  crate: ["ลัง", 9, box(-42, -42, 84, 84, "#c79b62") + ln("M-42-42L42 42M42-42L-42 42", "#8a5a2e", 5)],
  barrel: ["ถัง", 8, circ(42, "#a8733c") + circ(31, "#c08f5a") + ln("M-28-10H28M-28 10H28", "#8a5a2e")],
  hearth: ["เตาไฟ", 12, box(-46, -34, 92, 68, "#8d9796", 4) + `<path d="M-20 18c-12-20 8-24 4-44 20 8 34 28 22 44z" fill="#ee9340" ${o}/>`],
  anvil: ["ทั่ง", 10, `<path d="M-46-20H30l16 8-20 12H12v12l14 14h-50l14-14V0h-20z" fill="#64798a" ${o}/>`],
  gear: ["เฟือง", 12, `<polygon points="${star(12, 48, 37)}" fill="#cf9a3f" ${o}/>${circ(15, "#e4ebe6")}`],
  rug: ["พรม", 24, box(-48, -30, 96, 60, "#a34d57", 3) + `<rect x="-40" y="-22" width="80" height="44" fill="none" stroke="#e0a94a" stroke-width="3"/>`],
  well: ["บ่อน้ำ", 14, circ(46, "#aab1b0") + circ(30, "#4d8aa8")],
  fire: ["กองไฟ", 10, `<g fill="#8d9796" ${o}>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(38 * Math.cos(a / 57.3)).toFixed(0)}" cy="${(38 * Math.sin(a / 57.3)).toFixed(0)}" r="10"/>`).join("")}</g><path d="M-16 18c-10-18 8-22 4-42 20 8 32 28 20 42z" fill="#ee9340" ${o}/>`],
  lamp: ["โคมไฟ", 8, `<circle r="48" fill="#f7dc83" fill-opacity=".45"/>${circ(19, "#f2cf5b")}`],
  statue: ["รูปปั้น", 12, box(-40, -40, 80, 80, "#b5bdbb") + `<polygon points="${star(5, 32, 14)}" fill="#dfe5e3" ${o}/>`],
  mast: ["เสากระโดง", 24, ln("M0-48V48", "#8a5a2e", 7) + circ(13, "#c08f5a")],
  helm: ["พังงา", 12, ln("M0-48V48M-48 0H48M-34-34L34 34M34-34L-34 34", "#8a5a2e", 7) + `<circle r="30" fill="none" stroke="#a8733c" stroke-width="10"/>` + circ(9, "#e0a94a")],
  prop: ["ใบพัด", 18, `<g fill="#b98328" ${o}><ellipse cy="-26" rx="10" ry="22"/><ellipse cy="26" rx="10" ry="22"/><ellipse cx="-26" rx="22" ry="10"/><ellipse cx="26" rx="22" ry="10"/></g>${circ(10, "#64798a")}`],
  cannon: ["ปืนใหญ่", 14, box(-26, -22, 44, 44, "#8a5a2e", 4) + `<path d="M-34-12L46-8V8L-34 12a12 12 0 0 1 0-24z" fill="#4a5d63" ${o}/>`],
  anchor: ["สมอ", 12, `<circle cy="-36" r="9" fill="none" stroke="${INK}" stroke-width="7"/>${ln("M0-27V42M-20-14H20M-36 12c2 20 18 30 36 30s34-10 36-30", INK, 8)}`],
  boat: ["เรือเล็ก", 30, `<path d="M-48 0C-34-20 10-20 48 0 10 20-34 20-48 0z" fill="#c08f5a" ${o}/>${ln("M-20-13V13M6-13V13", "#8a5a2e", 6)}`],
  stalag: ["หินงอก", 12, `<polygon points="-22,40 -10,-44 6,40" fill="#a3988a" ${o}/><polygon points="2,40 18,-14 34,40" fill="#bdb2a3" ${o}/><polygon points="-42,40 -32,2 -20,40" fill="#bdb2a3" ${o}/>`, 1],
  mushroom: ["เห็ดเรืองแสง", 9, `<rect x="-9" y="0" width="18" height="40" rx="7" fill="#efe6d2" ${o}/><path d="M-42 6C-40-52 40-52 42 6z" fill="#7a8fe0" ${o}/><g fill="#d5e2ff"><circle cx="-16" cy="-14" r="6"/><circle cx="12" cy="-20" r="7"/><circle cx="24" cy="-4" r="4"/></g>`, 1],
  ore: ["สายแร่", 13, `<path d="M-44 12l10-34 30-18 34 10 14 26-14 32-40 12z" fill="#7d7468" ${o}/><g fill="#e0a94a" ${o}><polygon points="-18,-16 -6,-22 -2,-8 -14,-4"/><polygon points="10,-8 24,-12 24,4 12,6"/><polygon points="-10,14 4,10 6,24 -8,26"/></g>`, 1],
  torch: ["คบเพลิง", 8, `<circle r="48" fill="#f6b04e" fill-opacity=".35"/>${ln("M0 8V42", "#6d4726", 12)}<path d="M-13 12c-10-18 8-22 4-40 18 8 26 26 14 40z" fill="#ee9340" ${o}/>`],
  beam: ["คานค้ำยัน", 20, box(-48, -12, 96, 24, "#9c6d3c") + box(-46, -20, 16, 40, "#8a5a2e") + box(30, -20, 16, 40, "#8a5a2e")],
  cart: ["รถรางเหมือง", 14, box(-44, -28, 88, 56, "#64798a", 5) + box(-34, -18, 68, 36, "#4a4238", 3) + `<g fill="#e0a94a" ${o}><circle cx="-14" cy="-2" r="9"/><circle cx="6" cy="6" r="9"/><circle cx="18" cy="-6" r="8"/></g>`],
  ladder: ["บันไดลิง/ช่องลง", 10, box(-40, -44, 80, 88, "#27201a", 4) + ln("M-20-40V40M20-40V40", "#c08f5a", 7) + ln("M-20-26H20M-20-8H20M-20 10H20M-20 28H20", "#c08f5a", 6)],
  bars: ["ลูกกรง", 14, box(-48, -8, 96, 16, "#4a5d63") + [-36, -18, 0, 18, 36].map((x) => circ(6, "#9fb0b8", x)).join("")],
  coffin: ["โลงศพ", 18, `<polygon points="-16,-48 16,-48 28,-22 14,48 -14,48 -28,-22" fill="#8a5a2e" ${o}/>${ln("M0-32V14M-12-18H12", "#e0a94a", 5)}`],
  chimney: ["ปล่องไฟ", 10, circ(40, "#64798a") + circ(25, "#27383f")]
};
var PLANTS = Object.keys(STAMPS).filter((k) => STAMPS[k][3]);
var ell = (n) => Array.from({ length: n }, (_, i) => [0.5 + 0.5 * Math.cos(i * 2 * Math.PI / n), 0.5 + 0.5 * Math.sin(i * 2 * Math.PI / n)]);
var bez = (a, b, c, d, n = 10) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
});
var SHAPES = {
  rect: ["สี่เหลี่ยม", [[0, 0], [1, 0], [1, 1], [0, 1]], [8, 6]],
  ellipse: ["วงกลม/วงรี", ell(32), [6, 6]],
  oct: ["หอแปดเหลี่ยม", [[0.3, 0], [0.7, 0], [1, 0.3], [1, 0.7], [0.7, 1], [0.3, 1], [0, 0.7], [0, 0.3]], [6, 6]],
  ell: ["บ้านรูปตัว L", [[0, 0], [0.45, 0], [0.45, 0.5], [1, 0.5], [1, 1], [0, 1]], [12, 10]],
  tee: ["บ้านรูปตัว T", [[0, 0], [1, 0], [1, 0.45], [0.68, 0.45], [0.68, 1], [0.32, 1], [0.32, 0.45], [0, 0.45]], [12, 10]],
  hull: ["เรือใบ", [[0, 0.22], ...bez([0.12, 0.04], [0.45, -0.04], [0.8, 0.02], [1, 0.5]), ...bez([1, 0.5], [0.8, 0.98], [0.45, 1.04], [0.12, 0.96]).slice(1), [0, 0.78]], [26, 9]],
  steam: ["เรือกลไฟ", [[0, 0.1], [0.16, 0.1], [0.16, 0], [0.34, 0], [0.34, 0.1], ...bez([0.6, 0.1], [0.8, 0.1], [0.94, 0.25], [1, 0.5], 8), ...bez([1, 0.5], [0.94, 0.75], [0.8, 0.9], [0.6, 0.9], 8).slice(1), [0.34, 0.9], [0.34, 1], [0.16, 1], [0.16, 0.9], [0, 0.9]], [28, 12]],
  airship: ["เรือเหาะ", [[0, 0.12], [0.1, 0.12], ...bez([0.16, 0.24], [0.35, -0.06], [0.88, -0.02], [1, 0.5], 14), ...bez([1, 0.5], [0.88, 1.02], [0.35, 1.06], [0.16, 0.76], 14).slice(1), [0.1, 0.88], [0, 0.88], [0.05, 0.5]], [32, 13]],
  wagon: ["ตู้รถไฟ", [[0, 0.35], [0.03, 0.35], [0.03, 0], [0.97, 0], [0.97, 0.35], [1, 0.35], [1, 0.65], [0.97, 0.65], [0.97, 1], [0.03, 1], [0.03, 0.65], [0, 0.65]], [18, 4]]
};
var LEAF = "#b87414";
var PLY = "#e4ebe6";
var GLASS = "#bfe5ef";
var n2 = (v) => +v.toFixed(1);
var bar = (x, y, w, h, f, x2 = "") => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${f}" ${x2}/>`;
var T = C2 * 0.42;
var edge = `stroke="${INK}" stroke-width="1.2"`;
var gap = (L, f = PLY) => bar(-L / 2, -T / 2, L, T, f);
var jamb = (L) => `<path d="M${n2(-L / 2)} ${n2(-T / 2)}v${n2(T)}M${n2(L / 2)} ${n2(-T / 2)}v${n2(T)}" stroke="${INK}" stroke-width="2" stroke-linecap="square"/>`;
var each = (L, step, fn) => {
  const n = Math.max(1, Math.round(L / step));
  return Array.from({ length: n }, (_, i) => fn(-L / 2 + (i + 0.5) * L / n, L / n, i)).join("");
};
var swing = (x, l, s2) => `<path d="M${n2(x)} 0V${n2(-l)}" stroke="${LEAF}" stroke-width="2.6" stroke-linecap="round"/><path d="M${n2(x)} ${n2(-l)}A${n2(l)} ${n2(l)} 0 0 ${s2 > 0 ? 1 : 0} ${n2(x + s2 * l)} 0" fill="none" stroke="${LEAF}" stroke-width="1" stroke-dasharray="3 2.5"/>`;
var OPEN = {
  door: ["ประตูเดี่ยว", "d", 10, (L) => gap(L) + jamb(L) + swing(-L / 2 + 1, L - 2, 1)],
  ddoor: ["ประตูคู่", "d", 20, (L) => gap(L) + jamb(L) + swing(-L / 2 + 1, L / 2 - 1.5, 1) + swing(L / 2 - 1, L / 2 - 1.5, -1)],
  slide: ["บานเลื่อน", "d", 20, (L) => gap(L) + jamb(L) + bar(-L / 2 + 1, -3.6, L * 0.56, 3.2, LEAF, edge) + bar(L / 2 - 1 - L * 0.56, 0.4, L * 0.56, 3.2, LEAF, edge)],
  arch: ["ช่องเปิด", "d", 10, (L) => gap(L) + jamb(L) + `<path d="M${n2(-L / 2)} ${n2(-T / 2)}h${n2(L)}M${n2(-L / 2)} ${n2(T / 2)}h${n2(L)}" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>`],
  gate: ["ประตูใหญ่", "d", 20, (L) => gap(L) + bar(-L / 2, -4, L, 8, "#a8733c", edge) + each(L, 7, (x, w, i) => i ? `<path d="M${n2(x - w / 2)} -4v8" stroke="#6b4522" stroke-width="1"/>` : "") + `<path d="M0 -4v8" stroke="${INK}" stroke-width="2"/>` + [-1, 1].map((s2) => bar(s2 * L / 2 - 4.5, -7.5, 9, 15, "#8d9796", edge)).join("")],
  grate: ["ลูกกรงเหล็ก", "d", 10, (L) => gap(L) + jamb(L) + `<path d="M${n2(-L / 2)} 0h${n2(L)}" stroke="#64798a" stroke-width="2"/>` + each(L, 5.6, (x) => `<circle cx="${n2(x)}" r="2" fill="#64798a" stroke="${INK}" stroke-width=".9"/>`)],
  secret: ["ประตูลับ", "d", 10, (L) => gap(L, "#52666d") + `<path d="M${n2(-L / 2)} ${n2(-T / 2)}h${n2(L)}M${n2(-L / 2)} ${n2(T / 2)}h${n2(L)}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="4 2.5"/><circle r="6.2" fill="${PLY}" ${edge}/><text y="3.4" font-size="9.5" font-weight="700" text-anchor="middle" fill="${INK}" font-family="sans-serif">S</text>`],
  window: ["หน้าต่าง", "w", 10, (L) => gap(L) + bar(-L / 2, -3.6, L, 7.2, GLASS, edge) + `<path d="M${n2(-L / 2)} 0h${n2(L)}" stroke="${INK}" stroke-width="1"/>` + jamb(L)],
  shutter: ["บานเปิด", "w", 10, (L) => gap(L) + bar(-L / 2, -3.6, L, 7.2, GLASS, edge) + jamb(L) + `<path d="M${n2(-L / 2 + 1)} -3l${n2(-L * 0.12)} ${n2(-L * 0.36)}M${n2(L / 2 - 1)} -3l${n2(L * 0.12)} ${n2(-L * 0.36)}" stroke="${LEAF}" stroke-width="2.6" stroke-linecap="round"/>`],
  bay: ["มุขยื่น", "w", 20, (L) => {
    const d = Math.min(12, L * 0.34), P = `M${n2(-L / 2)} 0L${n2(-L / 2 + d * 0.8)} ${n2(-d)}H${n2(L / 2 - d * 0.8)}L${n2(L / 2)} 0`;
    return gap(L) + `<path d="${P}V${n2(T / 2)}H${n2(-L / 2)}Z" fill="${PLY}"/><path d="${P}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linejoin="round"/><path d="${P}" fill="none" stroke="${GLASS}" stroke-width="3" stroke-linejoin="round"/>` + jamb(L);
  }],
  stained: ["กระจกสี", "w", 10, (L) => gap(L) + each(L, 5.6, (x, w, i) => bar(x - w / 2, -3.8, w, 7.6, ["#d9747f", "#e8c35a", "#5fa9c9", "#7cb98a"][i % 4], `stroke="${INK}" stroke-width=".9"`)) + jamb(L)],
  port: ["ช่องกลม", "w", 10, (L) => each(L, C2, (x) => `<circle cx="${n2(x)}" r="7" fill="#b98328" ${edge}/><circle cx="${n2(x)}" r="4.4" fill="${GLASS}" ${edge}/>`)],
  slit: ["ช่องยิงธนู", "w", 10, (L) => each(L, C2, (x) => `<path d="M${n2(x - 1.6)} ${n2(-T / 2)}h3.2L${n2(x + 6)} ${n2(T / 2)}h-12z" fill="${PLY}" ${edge}/>`)]
};
var pairs = (p) => {
  const r = [];
  for (let i = 0; i + 1 < p.length; i += 2) r.push([p[i], p[i + 1]]);
  return r;
};
function boxOf(a) {
  if (a.k === "c") return landBox(a);
  if (a.k === "s" && OPEN[a.m]) {
    const t = (a.r || 0) * Math.PI / 180, c = Math.abs(Math.cos(t)), s2 = Math.abs(Math.sin(t)), x = c * a.w / 2 + s2 * 2, y = s2 * a.w / 2 + c * 2;
    return [a.p[0] - x, a.p[1] - y, a.p[0] + x, a.p[1] + y];
  }
  if (a.k === "s") {
    const h = a.w / 2;
    return [a.p[0] - h, a.p[1] - h, a.p[0] + h, a.p[1] + h];
  }
  if (a.k === "t") {
    const h = a.w * 0.6, w = Math.max(h, a.t.length * a.w * 0.29);
    return [a.p[0] - w, a.p[1] - h, a.p[0] + w, a.p[1] + h];
  }
  const P = pairs(a.p), e = a.k === "g" && !a.z ? a.w / 2 : 0;
  return [Math.min(...P.map((q) => q[0])) - e, Math.min(...P.map((q) => q[1])) - e, Math.max(...P.map((q) => q[0])) + e, Math.max(...P.map((q) => q[1])) + e];
}
var groundOf = (d) => d.floors.find((f) => !f.b) || d.floors[0];

// js/plan.js
function used(doc, floors2 = doc.floors, pad = 0, land2 = true) {
  let b = null;
  const add = (x0, y0, x1, y1) => {
    b = b ? [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1)] : [x0, y0, x1, y1];
  }, ids3 = new Set(floors2.map((f) => f.id));
  const cell3 = (c) => {
    const [x, y] = c.split(",", 2).map(Number);
    add(x - pad, y - pad, x + 1 + pad, y + 1 + pad);
  };
  for (const r of [...doc.basics, ...doc.specials]) if (ids3.has(r.f)) r.cells.forEach(cell3);
  for (const w of doc.walls) if (ids3.has(w.f)) cell3(w.c);
  for (const f of floors2) {
    f.halls.forEach(cell3);
    f.stairs.forEach(cell3);
    for (const a of f.art || []) {
      if (!land2 && a.k === "c") continue;
      const q = boxOf(a).map((n) => n / 10), k = a.k === "c" ? 0 : a.k === "t" ? Math.max(0, (q[2] - q[0]) / 2 - 0.5) : Math.min(0.6, (q[2] - q[0]) / 2, (q[3] - q[1]) / 2);
      add(Math.floor(q[0] + k + 0.01), Math.floor(q[1] + k + 0.01), Math.ceil(q[2] - k - 0.01), Math.ceil(q[3] - k - 0.01));
    }
  }
  return b;
}
var BLANK = [0, 0, 24, 16];
function frameOf(doc) {
  const fr = groundOf(doc).fr, b = used(doc, doc.floors, fr ? 0 : 1);
  if (!fr) return b || [...BLANK];
  return b ? [Math.min(fr[0], b[0]), Math.min(fr[1], b[1]), Math.max(fr[2], b[2]), Math.max(fr[3], b[3])] : [...fr];
}
var drawn = (doc, f) => !!((f.art || []).length || f.halls.length || f.stairs.length || [...doc.basics, ...doc.specials].some((r) => r.f === f.id && r.cells.length) || doc.walls.some((w) => w.f === f.id));

// js/story.js
var nameOf = (r) => r.key ? roomName(r) : basicName(r);
var toCrew = (hire) => String(hire || "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 14).map((name) => ({ id: nid(), name: name.slice(0, 60), role: "", note: "", img: "" }));
function mention(refs, rooms, text, from = 0) {
  const L = text.split("\n"), taken = new Set(Object.values(refs).flatMap((o2) => o2.l));
  for (let i = from, head = -1; i < L.length; i++) {
    if (L[i].startsWith("👻 **")) head = i;
    else if (!L[i].startsWith("- ")) head = -1;
    if (!taken.has(i)) {
      for (const r of rooms) if (L[i].includes(`**${nameOf(r)}**`)) {
        const o2 = refs[r.id] = refs[r.id] || { n: nameOf(r), l: [], t: 0, g: 0 };
        for (const k of [head, i]) if (k >= 0 && !o2.l.includes(k)) o2.l.push(k);
      }
    }
  }
  for (const o2 of Object.values(refs)) o2.l.sort((a, b) => a - b);
  return refs;
}
var all = (d) => [...d.specials, ...d.basics];
var shape = (d) => JSON.stringify([d.floors, all(d).map((r) => [r.id, r.key || r.type, r.key ? sizeOf(r) : r.size, r.f, r.cells]), d.walls]);
var hasPlan = (d) => d.floors.some((f) => drawn(d, f));
var snapOf = (d) => ({
  kind: d.kind,
  floors: d.floors,
  walls: d.walls,
  members: d.members.map(({ id, char, level }) => ({ id, char, level })),
  defenders: [],
  basics: d.basics.map(({ id, o: o2, type, name, size, f, cells: cells2, tx }) => ({ id, o: o2, type, name, size, f, cells: cells2, ...tx ? { tx } : {} })),
  specials: d.specials.map(({ id, o: o2, key: key2, vast, up, name, haunted, f, cells: cells2 }) => ({ id, o: o2, key: key2, vast, ...up ? { up } : {}, name, haunted, opt: [], f, cells: cells2 }))
});
var metaOf = (d) => ({ fr: used(d) || frameOf(d), fl: d.floors.filter((f) => drawn(d, f)).length, lv: d.members.map((m) => [m.char, m.level]), wall: d.walls.length, rooms: all(d).map((r) => [r.id, nameOf(r), r.key ? sizeOf(r) : r.size, r.cells.length]) });
var MAX_SNAPS = 60;
var dayOf = (ts) => Math.floor((ts + 7 * 36e5) / 864e5);
async function record(store, before, doc, now = Date.now()) {
  if (!store.snaps || shape(before) === shape(doc) || !hasPlan(doc) && !hasPlan(before)) return;
  const L = await store.snaps(doc.id), put = (n3, ts, d) => store.putSnap(doc.id, n3, ts, metaOf(d), snapOf(d)), last = L.at(-1);
  let n = last ? last.n + 1 : 1;
  if (!L.length && hasPlan(before) && dayOf(before.updated) !== dayOf(now)) {
    await put(n, before.updated, before);
    n++;
  }
  if (last && dayOf(last.ts) === dayOf(now)) n = last.n;
  await put(n, now, doc);
  if (L.length >= MAX_SNAPS && n !== last.n) {
    let k = 1;
    for (let i = 1; i < L.length - 1; i++) if (L[i + 1].ts - L[i - 1].ts < L[k + 1].ts - L[k - 1].ts) k = i;
    await store.dropSnap(doc.id, L[k].n);
  }
}

// js/open.js
var isOpen = (a) => a.k === "s" && !!OPEN[a.m];
function upgrade(doc) {
  for (const s2 of doc.specials || []) if (!s2.crew) {
    s2.crew = toCrew(s2.hire);
    delete s2.hire;
  }
  for (const f of doc.floors) if (f.doors?.length) {
    f.art = [...f.art || [], ...f.doors.map((k) => {
      const [x, y, s2] = k.split(",");
      return { id: nid(), k: "s", m: "door", p: s2 === "n" ? [+x * 10 + 5, +y * 10] : [+x * 10, +y * 10 + 5], w: 10, r: s2 === "n" ? 0 : 90, o: 1, e: 1 };
    })];
    f.doors = [];
  }
  return doc;
}

// js/turn.js
var rig = [];
var tape = null;
function die(n) {
  if (!tape) return roll(n);
  const o2 = tape.old.shift(), v = o2 && o2[0] === n ? o2[1] : roll(n);
  if (o2 && o2[0] !== n) tape.old = [];
  tape.out.push([n, v]);
  return v;
}
function roll(n) {
  if (rig.length) return rig.shift();
  const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n;
  do
    crypto.getRandomValues(a);
  while (a[0] >= top);
  return a[0] % n + 1;
}
var pick3 = (L) => L[die(L.length) - 1];
var mineOf = (doc, mid) => doc.specials.filter((s2) => s2.o === mid);
var has = (L, ...keys) => L.filter((s2) => keys.includes(s2.key));
var HAUNTS = [
  [7, "curse", "Hireling ต้องคำสาป", "Hireling 1 ห้องต้องคำสาป งานของห้องนั้นใช้เวลา 2 เท่าจนกว่าจะแก้คำสาป"],
  [15, "roam", "วิญญาณเร่ร่อน", "ห้องที่ยังไม่ผีสิง 1 ห้องกลายเป็นห้องผีสิง"],
  [22, "friend", "ผีใจดี", "ห้อง 1 ห้องที่ผลิตของหรือ GP ได้ผล 2 เท่า นาน 2 turn"],
  [29, "closet", "ห้องลับ", "เจอช่องลับ 5 ฟุตในฐาน"],
  [38, "storm", "พายุสายฟ้า", "Order Trade ของ turn นี้ไม่มีผล ยกเว้นมี Lightning Generator"],
  [47, "dead", "คนตายเดินได้", "อันเดธบุกฐาน อาจเสีย Bastion Defender ถ้าไม่มี Defender ห้อง 1 ห้องเสียหาย"],
  [55, "mist", "คนหลงหมอก", "คนแปลกหน้า 1d4 คนมาขอที่พัก"],
  [63, "priest", "นักบวชลึกลับ", "ทอย 1d6: เลขคี่เป็นนักไล่ผี เลขคู่เป็นนักล่าแม่มดที่อาจทำลายห้อง 1 ห้อง"],
  [71, "luck", "เคราะห์ร้าย", "Order Harvest ของ turn นี้ไม่มีผล"],
  [79, "polter", "ผีป่วน", "Order Empower และ Research ของ turn นี้ไม่มีผล"],
  [86, "warp", "ห้องบิดเบี้ยว", "ทอย 1d4: 1–3 ห้อง 1 ห้องใหญ่ขึ้นฟรี 4 ต้องเปลี่ยนห้อง 1 ห้องเป็นห้องอื่น"],
  [93, "vision", "ภาพจากอดีต", "ได้รู้เรื่องในอดีต เหมือนผลของ Legend Lore"],
  [100, "caravan", "คาราวานพเนจร", "ได้คำทำนาย เหมือนผลของ Augury 1 ครั้ง"]
];
var VOID = { storm: ["Trade"], luck: ["Harvest"], polter: ["Empower", "Research"] };
var hauntAt = (n) => HAUNTS.find((h) => n <= h[0]);
function rollTable(doc, mid, me, picks) {
  const once = () => {
    for (; ; ) {
      const n = die(100);
      if (hauntAt(n)[1] !== "roam" || mineOf(doc, mid).some((s2) => !isHaunted(s2))) return n;
    }
  }, nm = (n) => `${n} (${hauntAt(n)[2]})`;
  if (!me.calm) {
    const n = once();
    return { h: hauntAt(n), say: `1d100 = ${n}` };
  }
  me.calm = 0;
  const p = picks.shift();
  if (p) return { h: hauntAt(p[p.use]), say: `Meditation Chamber ให้ทอย 2 ครั้ง ได้ ${nm(p.a)} กับ ${nm(p.b)} เลือกใช้ ${p[p.use]}` };
  const at = tape.out.length, a = once(), b = once();
  if (hauntAt(a) === hauntAt(b)) return { h: hauntAt(a), say: `Meditation Chamber ให้ทอย 2 ครั้ง ได้ ${a} กับ ${b} เป็นเหตุการณ์เดียวกัน` };
  tape.out.length = at;
  return { wait: { a, b } };
}
function enclosed(doc) {
  const f = doc.floors.find((x) => !x.b), w = new Set(doc.walls.filter((x) => x.f === f.id).map((x) => x.c)), cells2 = new Set([...doc.basics, ...doc.specials].filter((r) => r.f === f.id).flatMap((r) => r.cells));
  if (!w.size || !cells2.size) return false;
  const P = [...w, ...cells2].map((c) => c.split(",").map(Number)), [x0, x1] = [Math.min(...P.map((p) => p[0])) - 1, Math.max(...P.map((p) => p[0])) + 1], [y0, y1] = [Math.min(...P.map((p) => p[1])) - 1, Math.max(...P.map((p) => p[1])) + 1];
  const seen = /* @__PURE__ */ new Set([`${x0},${y0}`]), q = [[x0, y0]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const k = `${a},${b}`;
      if (a < x0 || a > x1 || b < y0 || b > y1 || seen.has(k) || w.has(k)) continue;
      if (cells2.has(k)) return false;
      seen.add(k);
      q.push([a, b]);
    }
  }
  return true;
}
function attack(doc, mid) {
  const L = mineOf(doc, mid), D = doc.defenders.filter((d) => d.n > 0), O = [];
  if (!D.length) {
    const s2 = pick3(L);
    s2.shut = 1;
    return ["ไม่มี Bastion Defender คอยรับมือ", `**${roomName(s2)}** เสียหาย ใช้ไม่ได้ใน Bastion turn ถัดไป แล้วซ่อมเสร็จเองโดยไม่เสียเงิน`];
  }
  const wall = enclosed(doc) ? 2 : 0, men = has(L, "war-room").reduce((n3, s2) => n3 + 2 + (s2.men || 0), 0), weird = D.filter((d) => /unspeakable/i.test(d.name)).reduce((n3, d) => n3 + d.n, 0);
  const dice = Math.max(0, 3 - wall - men - weird), arm = has(L, "armory").find((s2) => s2.stock), n = arm ? 8 : 6;
  const cut2 = [wall && "กำแพงล้อมรอบฐาน −2 ลูก", men && `นายทหาร −${men} ลูก`, weird && `สิ่งจาก Liminal Space −${weird} ลูก`].filter(Boolean);
  if (cut2.length) O.push(cut2.join(", "));
  let r = Array.from({ length: dice }, () => die(n));
  O.push(dice ? `ทอยเสีย Defender ${dice}d${n}${arm ? " (คลังของ Armory เต็ม)" : ""}: ${r.join(", ")}` : "ไม่ต้องทอยเสีย Defender");
  const inf = has(L, "infirmary")[0];
  let again = inf ? inf.vast ? 4 : 2 : 0;
  if (again && r.includes(1)) {
    r = r.map((x) => x === 1 && again-- > 0 ? die(n) : x);
    O.push(`Triage ของ Infirmary ทอยใหม่เป็น ${r.join(", ")}`);
  }
  if (arm) {
    arm.stock = 0;
    O.push("อุปกรณ์ในคลังของ Armory หมด ต้องสั่ง Trade เติมใหม่");
  }
  let lost = r.filter((x) => x === 1).length;
  const gone = [];
  while (lost-- > 0) {
    const live = D.filter((d2) => d2.n > 0);
    if (!live.length) break;
    const d = pick3(live.flatMap((x) => Array(Math.min(x.n, 50)).fill(x)));
    d.n--;
    gone.push(d.name || "Defender");
  }
  doc.defenders = doc.defenders.filter((d) => d.n > 0 || !D.includes(d));
  O.push(gone.length ? `เสีย Defender ${gone.length} คน: ${gone.join(", ")}` : "ไม่เสีย Defender เลย");
  return O;
}
function resolve(doc, mid, me, kind, hit) {
  const L = mineOf(doc, mid), free = L.filter((s2) => !isHaunted(s2)), ask = (o2) => {
    me.pend = [...me.pend || [], { id: nid(), ...o2 }].slice(-8);
  };
  if (kind === "curse") {
    const s2 = pick3(L);
    s2.curse = 1;
    return [`Hireling ของ **${roomName(s2)}** ต้องคำสาป ออกจากห้องไม่ได้ และงานของห้องนี้ใช้เวลา 2 เท่าจนกว่าจะแก้คำสาป (เช่น Remove Curse)`];
  }
  if (kind === "roam") {
    if (!free.length) return ["ทุกห้องผีสิงอยู่แล้ว"];
    const s2 = pick3(free);
    s2.haunted = true;
    return [`**${roomName(s2)}** กลายเป็นห้องผีสิง`];
  }
  if (kind === "friend") {
    const s2 = pick3(L);
    s2.ghost = 2;
    return [`วิญญาณใจดีเข้าสิง Hireling ของ **${roomName(s2)}** ถ้าห้องนี้ผลิตของหรือ GP จะได้ 2 เท่า นาน 14 วัน (2 turn)`];
  }
  if (kind === "closet") return ["เจอช่องลับขนาด 5 ฟุตในฐาน วาดเพิ่มในผังได้ 1 ช่อง ข้างในอาจมีบางอย่าง แล้วแต่ DM"];
  if (VOID[kind]) {
    if (kind === "storm" && has(L, "lightning-generator").length) return ["Lightning Generator ดูดสายฟ้าไว้ทั้งหมด ไม่มีผลอะไร"];
    return [`Order ${VOID[kind].join(" และ ")} ของ turn นี้ไม่มีผล`, hit.length ? `Order ที่เสียไป: ${hit.map((l) => `${roomName(l.s)} (${l.o.n})`).join(", ")} ไม่คิด GP ของ Order เหล่านี้` : "turn นี้ไม่มี Order ชนิดนั้น"];
  }
  if (kind === "dead") return ["อันเดธไร้สติกลุ่มหนึ่งเดินออกมาจากหมอกของ The Umbra เข้าโจมตีฐาน แล้วถูกปราบได้", ...attack(doc, mid)];
  if (kind === "mist") {
    const n = die(4), bed = doc.basics.some((b) => b.type === "bedroom");
    return [`คนแปลกหน้า ${n} คนเดินออกมาจากหมอก ขอที่พัก`, bed ? "ฐานมี Bedroom ให้พัก ทุกคนจึงอยู่ต่อเป็น Hireling ของฐาน (ไม่มีผลทางกฎ)" : `ฐานไม่มี Bedroom จึงพักอยู่รอบฐาน ${die(4)} วัน แล้วหายกลับเข้าไปในหมอก`];
  }
  if (kind === "priest") {
    const n = die(6), top = `นักบวชคลุมหน้ามาถึงฐาน ทอยเต๋าได้ ${n}`;
    if (n % 2 === 0) {
      const T3 = has(L, "ancient-altar", "arcane-study", "cabinet-of-curiosities", "seance-parlor");
      if (!T3.length) return [`${top} (เลขคู่): เป็นนักล่าแม่มด แต่ฐานไม่มีห้องที่เขาตามหา`, "ตามหนังสือจะเกิด Extraordinary Opportunity จากตาราง Bastion Events ซึ่งแคมเปญนี้ไม่ใช้ จึงไม่มีผล"];
      const s2 = pick3(T3);
      doc.specials = doc.specials.filter((x) => x !== s2);
      return [`${top} (เลขคู่): เป็นนักล่าแม่มด และทำลาย **${roomName(s2)}**`, `เลือก Special Facility ห้องอื่นมาแทนได้ที่แท็บห้อง (ห้ามเป็น ${ROOM[s2.key].name})`];
    }
    const T2 = has(L, "reliquary", "sacristy", "sanctuary", "sanctum"), H = L.filter((s2) => isHaunted(s2) && !ROOM[s2.key].haunted);
    if (!T2.length || !H.length) return [`${top} (เลขคี่): เป็นนักไล่ผี`, T2.length ? "ไม่มีห้องที่ไล่ผีได้ เขาจึงเดินทางต่อ" : "แต่ฐานไม่มี Reliquary, Sacristy, Sanctuary หรือ Sanctum เขาจึงเดินทางต่อ"];
    ask({ t: "exorcist" });
    return [`${top} (เลขคี่): เป็นนักไล่ผี เสนอไล่ผีให้ 1 ห้อง`, "เลือกห้องได้ที่แท็บ Bastion turn"];
  }
  if (kind === "warp") {
    const n = die(4);
    if (n === 4) {
      ask({ t: "warp" });
      return ["ทอย 1d4 ได้ 4: Special Facility 1 ห้องเปลี่ยนเป็นห้องอื่นที่มีคุณสมบัติ", "เลือกห้องได้ที่แท็บ Bastion turn"];
    }
    const T2 = L.filter((s3) => sizeOf(s3) !== "vast" && !ROOM[s3.key].noplan);
    if (!T2.length) return [`ทอย 1d4 ได้ ${n}: ทุกห้องเป็น Vast อยู่แล้ว ไม่มีผล`];
    const s2 = pick3(T2);
    if (sizeOf(s2) === "roomy" && ROOM[s2.key].vast) s2.vast = true;
    else s2.up = (s2.up || 0) + 1;
    return [`ทอย 1d4 ได้ ${n}: **${roomName(s2)}** ขยายเป็น ${sizeOf(s2) === "vast" ? "Vast" : "Roomy"} ฟรี`];
  }
  if (kind === "vision") return ["เห็นภาพเหตุการณ์ในอดีต ได้รู้เรื่องของวิญญาณในฐานหรือประวัติของที่ดินแถบนี้ เหมือนได้ผลของ Legend Lore (ถามรายละเอียดจาก DM ได้ทีหลัง)"];
  return ["คาราวานพเนจรที่ได้ยินเรื่องวิญญาณของฐานแวะมาขอพักหนึ่งคืน และตอบแทนด้วยการทำนายดวง ได้ผลเหมือน Augury 1 ครั้ง"];
}
function cleanPlan(doc, mid, raw) {
  return (Array.isArray(raw) ? raw : []).slice(0, 60).map((p) => {
    const s2 = p && doc.specials.find((x) => x.id === p.sid && x.o === mid), o2 = s2 && ROOM[s2.key].orders[p.i];
    if (!o2 || !Number.isInteger(p.i)) return null;
    const v = defaults(o2), q = p.v || {};
    for (const f of o2.in || []) {
      const x = q[f.k];
      if (x == null) continue;
      if (f.t === "chk") v[f.k] = x === true;
      else if (f.t === "num") v[f.k] = Math.min(f.max, Math.max(f.min, (f.dec ? Math.round(Number(x) * 100) / 100 : Math.floor(Number(x))) || 0));
      else if (f.t === "sel") {
        if (f.opts.some((a) => a[0] === x)) v[f.k] = x;
      } else if (f.t === "haunted") {
        if (doc.specials.some((r) => r.id === x && isHaunted(r) && !ROOM[r.key].haunted)) v[f.k] = x;
      } else v[f.k] = String(x).replace(/[\u0000-\u001f]/g, " ").slice(0, f.len || 120);
    }
    return { id: nid(), sid: s2.id, i: p.i, v };
  }).filter(Boolean);
}
function runTurn(doc, mid, plan, { dice = [], picks = [], ...o2 } = {}) {
  const d = JSON.parse(JSON.stringify(doc));
  tape = { old: [...dice], out: [] };
  try {
    const r = playTurn(d, mid, plan, [...picks], o2);
    if (r.wait) return { hold: { ...r.wait, dice: tape.out, picks } };
    Object.assign(doc, d);
    return r;
  } finally {
    tape = null;
  }
}
function playTurn(doc, mid, plan, picks, { extra = 0, ...say2 }) {
  const me = doc.members.find((m) => m.id === mid), t = turnCost(doc, plan, extra), E = [];
  for (const s2 of mineOf(doc, mid)) s2.shut = 0;
  for (let T2 = 1; T2 <= t.turns; T2++) {
    const here = t.lines.filter((l) => l.start === T2), spook = mineOf(doc, mid).filter((s2) => s2.ghost > 0), R2 = [], tag = t.turns > 1 ? `turn ${T2}: ` : "";
    let on = false;
    for (const l of here) {
      if (isHaunted(l.s)) {
        const n = die(6);
        R2.push(`${roomName(l.s)} ได้ ${n}`);
        if (n === 1) on = true;
      }
      if (l.o.fx === "cleanse" && l.p.v.pay === "blood") {
        on = true;
        R2.push("ถวายเลือดที่ Ancient Altar");
      }
      if (l.s.ghost > 0 && ["Craft", "Harvest", "Trade"].includes(l.o.o)) l.twice = 1;
    }
    if (R2.length) E.push(`-# ${tag}ทอยเช็คผีสิง 1d6: ${R2.join(", ")}${on ? "" : " → ไม่มีอะไรเกิดขึ้น"}`);
    const ev = on ? rollTable(doc, mid, me, picks) : null;
    if (ev && ev.wait) return ev;
    const kind = ev && ev.h[1], safe = kind === "storm" && has(mineOf(doc, mid), "lightning-generator").length;
    const hit = kind && VOID[kind] && !safe ? here.filter((l) => VOID[kind].includes(l.o.o)) : [];
    for (const l of hit) l.void = 1;
    for (const l of here) if (!l.void) applyLine(doc, l, me);
    if (ev) E.push(`👻 **${tag}${ev.h[2]}** (${ev.say})`, ...resolve(doc, mid, me, kind, hit).map((x) => `- ${x}`));
    for (const s2 of spook) s2.ghost--;
  }
  t.pay = t.lines.reduce((n, l) => n + (l.void ? 0 : Math.max(0, l.gp)), 0);
  t.gain = t.lines.reduce((n, l) => n + (l.void ? 0 : Math.max(0, -l.gp)), 0);
  const refs = {};
  return { t, refs, text: turnText(doc, mid, t, { ...say2, events: E, refs }) };
}
function hauntNew(doc, s2, first) {
  s2.roll = "";
  s2.haunted = !!ROOM[s2.key].haunted;
  if (s2.haunted) return "";
  if (first) {
    s2.haunted = true;
    return `**${roomName(s2)}** เป็นห้องผีสิงห้องแรกของฐาน`;
  }
  if (!mineOf(doc, s2.o).some((x) => x !== s2 && isHaunted(x))) return "";
  const n = die(6);
  s2.roll = n % 2 ? "odd" : "even";
  s2.haunted = n % 2 === 0;
  return `**${roomName(s2)}** ทอยเต๋าได้ ${n} (${s2.haunted ? "เลขคู่): กลายเป็นห้องผีสิง" : "เลขคี่): ไม่ผีสิง"}`;
}
function choose(doc, mid, pid, { room: room2 = "", to = "" } = {}) {
  const me = doc.members.find((m) => m.id === mid), p = (me.pend || []).find((x) => x.id === pid), s2 = doc.specials.find((x) => x.id === room2 && x.o === mid);
  if (!p) return "";
  let text = "";
  if (p.t === "exorcist") {
    if (!room2) text = "ไม่รับข้อเสนอของนักไล่ผี";
    else {
      if (!s2 || !isHaunted(s2) || ROOM[s2.key].haunted) return "";
      s2.haunted = false;
      s2.roll = "";
      text = `นักไล่ผีไล่ผีออกจาก **${roomName(s2)}** แล้ว`;
    }
  } else {
    const r = ROOM[to];
    if (!s2 || !r || r.key === s2.key || r.level > me.level || r.mobile && doc.kind !== "mobile" || !r.multi && doc.specials.some((x) => x.o === mid && x !== s2 && x.key === to) || mineOf(doc, mid).length > slots(20)) return "";
    const n = { id: nid(), o: mid, key: to, vast: false, name: "", opt: [], crew: [], note: "", haunted: false, roll: "", f: "", cells: [] }, was = roomName(s2);
    if (!r.noplan && sizeOf(n) === sizeOf(s2)) {
      n.f = s2.f;
      n.cells = s2.cells;
    }
    doc.specials[doc.specials.indexOf(s2)] = n;
    text = [`**${was}** บิดเบี้ยวกลายเป็น **${r.name}**`, hauntNew(doc, n, false)].filter(Boolean).join("\n");
  }
  me.pend = me.pend.filter((x) => x !== p);
  return text;
}

// js/layout.js
var nameOf2 = (r) => r.key ? roomName(r) : basicName(r);
var roomsOf = (d) => [...d.specials, ...d.basics];

// js/merge.js
var cp = (o2) => o2 === void 0 ? void 0 : JSON.parse(JSON.stringify(o2));
var flat = (o2) => JSON.stringify(o2, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => a[0] < b[0] ? -1 : 1)) : v);
var same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b) || !!a && !!b && typeof a === "object" && typeof b === "object" && flat(a) === flat(b);
var partsOf = (d) => ({ floors: d.floors, basics: d.basics, specials: d.specials, walls: d.walls });
var pick4 = (b, m, t) => same(b, m) ? t : m;
var ids = (L) => new Map((L || []).map((x) => [x.id, x]));
var spot = (r) => [r.f, r.cells];
function list(B, M, T2, one = pick4, twin = (n) => n) {
  const b = ids(B), m = ids(M), t = ids(T2), out = [];
  for (const x of T2 || []) {
    const o2 = b.get(x.id), n = m.get(x.id);
    if (n) out.push(o2 ? one(o2, n, x) : twin(n, x));
    else if (!o2 || !same(o2, x)) out.push(x);
  }
  for (const x of M || []) if (!t.has(x.id) && !(b.has(x.id) && same(b.get(x.id), x))) out.push(x);
  const seq = (L) => (L || []).map((x) => x.id).join();
  if (seq(B) === seq(T2) && seq(B) !== seq(M)) {
    const at = new Map((M || []).map((x, i) => [x.id, i]));
    out.sort((p, q) => (at.get(p.id) ?? 1e9) - (at.get(q.id) ?? 1e9));
  }
  return out;
}
var fields = (b, m, t) => {
  const o2 = {};
  for (const k of /* @__PURE__ */ new Set([...Object.keys(t), ...Object.keys(m)])) {
    const v = pick4(b[k], m[k], t[k]);
    if (v !== void 0) o2[k] = v;
  }
  return o2;
};
var set = (B, M, T2) => {
  const b = new Set(B), m = new Set(M), t = new Set(T2);
  return [...T2.filter((c) => !b.has(c) || m.has(c)), ...M.filter((c) => !b.has(c) && !t.has(c))];
};
var cell2 = (c) => c.split(",", 2).join(",");
var stairs = (B, M, T2) => [...new Map(set(B, M, T2).map((c) => [cell2(c), c])).values()];
function land(B, M, T2) {
  const map = (L) => {
    const o2 = /* @__PURE__ */ new Map();
    for (const a of L) for (const c of cellsOf(a)) o2.set((a.o ? 1 : 0) + "|" + c, a.m);
    return o2;
  };
  if (same(B, M)) return T2;
  if (same(B, T2)) return M;
  const b = map(B), m = map(M), t = map(T2), by = /* @__PURE__ */ new Map();
  for (const k of /* @__PURE__ */ new Set([...m.keys(), ...t.keys()])) {
    const v = pick4(b.get(k) || "", m.get(k) || "", t.get(k) || "");
    if (!v) continue;
    const g = k[0] + v;
    if (!by.has(g)) by.set(g, []);
    by.get(g).push(k.slice(2));
  }
  return [...by].map(([g, cs]) => {
    const o2 = +g[0], n = g.slice(1), at = (x) => x.m === n && (x.o ? 1 : 0) === o2;
    return { ...T2.find(at) || M.find(at), p: toRuns(cs) };
  });
}
function floor(b, m, t) {
  const o2 = fields({ ...b, art: 0 }, { ...m, art: 0 }, { ...t, art: 0 }), of = (f, c) => (f.art || []).filter((a) => a.k === "c" === c);
  for (const k of ["halls", "doors"]) o2[k] = set(b[k] || [], m[k] || [], t[k] || []);
  o2.stairs = stairs(b.stairs || [], m.stairs || [], t.stairs || []);
  o2.ht = stairs(b.ht || [], m.ht || [], t.ht || []);
  trimTiles(o2);
  o2.art = same(b.art, m.art) ? t.art || [] : same(b.art, t.art) ? m.art || [] : [...land(of(b, true), of(m, true), of(t, true)), ...list(of(b, false), of(m, false), of(t, false))];
  return o2;
}
function floors(B, M, T2) {
  const out = list(B, M, T2, floor), has3 = new Set(out.map((f) => f.id));
  M.forEach((f, i) => {
    if (T2.some((x) => x.id === f.id) || !has3.has(f.id)) return;
    const n = out.splice(out.findIndex((x) => x.id === f.id), 1)[0], up = M.slice(0, i).reverse().find((x) => has3.has(x.id));
    out.splice(up ? out.findIndex((x) => x.id === up.id) + 1 : 0, 0, n);
  });
  return out.sort((a, b) => (b.b || 0) - (a.b || 0));
}
function merge(base, mine, theirs, mid) {
  const d = cp(theirs), B = cp(base), M = cp(mine), hit = [];
  if (!mid) return { doc: d, hit };
  for (const k of ["name", "place", "kind", "tagline", "story", "images"]) if (!same(B[k], M[k])) d[k] = M[k];
  d.defenders = list(B.defenders, M.defenders, d.defenders, fields);
  const my = (L) => L.find((x) => x.id === mid), i = d.members.findIndex((x) => x.id === mid);
  if (i >= 0 && my(B.members) && my(M.members)) d.members[i] = fields(my(B.members), my(M.members), d.members[i]);
  const gone = new Set(B.log.filter((l) => l.o === mid && !M.log.some((x) => x.id === l.id)).map((l) => l.id));
  d.log = d.log.filter((l) => !gone.has(l.id));
  const was = ids(roomsOf(B)), now = ids(roomsOf(M)), at = new Map(roomsOf(d).map((r) => [r.id, spot(r)])), mv = /* @__PURE__ */ new Set();
  for (const k of ["specials", "basics"]) {
    const all2 = mid === "*", own = (L) => L.filter((r) => all2 || r.o === mid), rest = d[k].filter((r) => !all2 && r.o !== mid);
    d[k] = [...rest, ...list(own(B[k]), own(M[k]), own(d[k]).filter((r) => !was.has(r.id) || now.has(r.id)), fields, (n3, x) => all2 ? x : n3)];
    const seq = theirs[k].map((r) => r.id), n = (r) => ((i2) => i2 < 0 ? 1e9 : i2)(seq.indexOf(r.id));
    d[k].sort((p, q) => n(p) - n(q));
  }
  for (const r of roomsOf(d)) {
    const b = was.get(r.id), m = now.get(r.id);
    if (b && m && !r.key && r.o !== mid && mid !== "*" && (b.tx || "") !== (m.tx || "")) setTx(r, m.tx);
    if (m && (!b || !same(spot(b), spot(m)))) {
      [r.f, r.cells] = cp(spot(m));
      mv.add(r);
    } else if (at.has(r.id)) [r.f, r.cells] = at.get(r.id);
  }
  d.floors = floors(B.floors, M.floors, d.floors);
  const wk = (w) => w.o + "|" + w.f + "|" + w.c, bw = new Set(B.walls.map(wk)), mw = new Set(M.walls.map(wk)), tw = new Set(d.walls.map(wk)), fresh = M.walls.filter((w) => !bw.has(wk(w)) && !tw.has(wk(w)));
  d.walls = d.walls.filter((w) => !bw.has(wk(w)) || mw.has(wk(w)));
  for (const f of theirs.floors) if (!d.floors.some((x) => x.id === f.id) && (d.walls.some((w) => w.f === f.id) || roomsOf(d).some((r) => r.f === f.id && r.cells.length))) d.floors.push(cp(f));
  d.floors.sort((a, b) => (b.b || 0) - (a.b || 0));
  const on = new Set(d.floors.map((f) => f.id)), used2 = new Set(d.walls.map((w) => w.f + "|" + w.c)), free = (f, cs) => on.has(f) && cs.every((c) => !used2.has(f + "|" + c)), put = (r) => r.cells.forEach((c) => used2.add(r.f + "|" + c)), off = (r) => {
    r.f = "";
    r.cells = [];
  };
  for (const r of roomsOf(d)) if (!mv.has(r)) {
    if (r.cells.length && !free(r.f, r.cells)) {
      off(r);
      hit.push(nameOf2(r));
    }
    put(r);
  }
  for (const r of mv) {
    if (r.cells.length && !free(r.f, r.cells)) {
      hit.push(nameOf2(r));
      const p = at.get(r.id);
      if (p && p[1].length && free(...p)) [r.f, r.cells] = cp(p);
      else off(r);
    }
    put(r);
  }
  for (const w of fresh) if (free(w.f, [w.c])) {
    d.walls.push(w);
    used2.add(w.f + "|" + w.c);
  }
  for (const f of d.floors) {
    f.halls = f.halls.filter((c) => !used2.has(f.id + "|" + c));
    f.stairs = f.stairs.filter((c) => !used2.has(f.id + "|" + cell2(c)));
    trimTiles(f);
  }
  return { doc: d, hit };
}

// worker/live.js
var cp2 = (o2) => JSON.parse(JSON.stringify(o2));
var ids2 = (L) => new Map(L.map((x) => [x.id, x]));
var FEED = 30;
var MAX_MSG = 15e5;
function editDraft(X, off, draft, mid, p, dm) {
  const d = cp2(draft), O = ids2(roomsOf(off)), F = ids2(off.floors), again = (x, was, clean) => was && same(x, was) ? cp2(was) : clean();
  if (p.floors) {
    const c = ids2(X.cleanFloors(p.floors));
    d.floors = [...c.values()].map((f) => again((p.floors || []).find((x) => x.id === f.id), F.get(f.id), () => f));
  }
  if (p.mine) {
    const taken = new Set(roomsOf(d).filter((r) => r.o !== mid).map((r) => r.id)), seen = /* @__PURE__ */ new Set();
    for (const [k, max] of [["specials", 8], ["basics", 60]]) {
      const L = (Array.isArray(p.mine[k]) ? p.mine[k] : []).slice(0, max).filter((r) => r && X.isId(r.id) && !taken.has(r.id) && !seen.has(r.id) && seen.add(r.id)).map((r) => again(r, O.get(r.id), () => {
        const was = O.get(r.id), n = k === "specials" ? X.cleanSpecial(r, mid, was, dm) : X.cleanBasic(r, mid, was);
        if (!was) {
          delete n.born;
          if (n.key) n.haunted = !!ROOM[n.key].haunted;
        }
        return n;
      }));
      const at = new Map(d[k].map((r, i) => [r.id, i]));
      d[k] = [...d[k].filter((r) => r.o !== mid), ...L].sort((a, b) => (at.get(a.id) ?? 1e9) - (at.get(b.id) ?? 1e9));
    }
    const by = {};
    for (const w of (Array.isArray(p.mine.walls) ? p.mine.walls : []).slice(0, 3e3)) if (w && X.isId(w.f)) (by[w.f] = by[w.f] || []).push(w.c);
    d.walls = [...d.walls.filter((w) => w.o !== mid), ...Object.keys(by).flatMap((f) => X.cells(by[f], 3e3).map((c) => ({ o: mid, f, c })))];
  }
  if (p.spots) {
    const R2 = ids2(roomsOf(d));
    for (const x of p.spots.slice(0, 700)) {
      const r = x && R2.get(x.id);
      if (!r || r.o === mid) continue;
      r.cells = X.cells(x.cells, r.key ? 36 : X.SIZES[r.size] || 4);
      r.f = r.cells.length && X.isId(x.f) ? x.f : "";
      if (!r.key && "tx" in x) setTx(r, x.tx);
    }
  }
  return partsOf(X.finish({ ...off, ...d }, mid));
}
function rebaseDraft(was, draft, now, members) {
  const on = new Set(members), none = { members: [], log: [], defenders: [] }, d = merge({ ...none, ...was }, { ...none, ...draft }, { ...none, ...now }, "*").doc, O = ids2(roomsOf(was)), N2 = ids2(roomsOf(now)), ok = (r) => on.has(r.o) && !(O.has(r.id) && !N2.has(r.id));
  return { floors: d.floors, basics: d.basics.filter(ok), specials: d.specials.filter(ok), walls: d.walls.filter((w) => on.has(w.o)) };
}
function dropDraft(off, draft, mid) {
  const d = cp2(off), O = ids2(roomsOf(off)), used2 = /* @__PURE__ */ new Set([...off.walls.map((w) => w.f + "|" + w.c), ...roomsOf(off).flatMap((r) => r.cells.map((c) => r.f + "|" + c))]), on = new Set(off.floors.map((f) => f.id)), free = (f, cs) => on.has(f) && cs.every((c) => !used2.has(f + "|" + c));
  for (const k of ["specials", "basics"]) {
    const R2 = ids2(draft[k]);
    d[k] = d[k].filter((r) => r.o === mid || R2.has(r.id)).map((r) => r.o === mid ? r : { ...cp2(R2.get(r.id)), f: r.f, cells: r.cells });
    for (const r of draft[k]) if (r.o !== mid && !O.has(r.id)) {
      const n = cp2(r);
      if (free(n.f, n.cells)) n.cells.forEach((c) => used2.add(n.f + "|" + c));
      else {
        n.f = "";
        n.cells = [];
      }
      d[k].push(n);
    }
  }
  const has3 = new Set(off.walls.map((w) => w.o + w.f + w.c));
  for (const w of draft.walls) if (w.o !== mid && !has3.has(w.o + w.f + w.c) && free(w.f, [w.c])) {
    d.walls.push(cp2(w));
    used2.add(w.f + "|" + w.c);
  }
  return partsOf(d);
}
function whatChanged(a, b) {
  const out = [], hit = [], A = ids2(roomsOf(a)), B = ids2(roomsOf(b)), fa = ids2(a.floors), fb = ids2(b.floors);
  let at = "";
  const mv = [];
  for (const r of B.values()) {
    const o2 = A.get(r.id), n = nameOf2(r);
    if (!o2) {
      out.push(`เพิ่มห้อง ${n}`);
      hit.push(r.id);
      continue;
    }
    if (o2.f !== r.f || !same(o2.cells, r.cells)) {
      hit.push(r.id);
      at = r.f || o2.f;
      mv.push(!o2.cells.length ? `วาง ${n}` : !r.cells.length ? `เก็บ ${n} ออกจากผัง` : o2.cells.length === r.cells.length ? `ย้าย ${n}` : `แก้รูป ${n}`);
    } else if (!same(o2, r)) {
      hit.push(r.id);
      out.push(same({ ...o2, tx: r.tx }, { ...r, tx: r.tx }) ? `เปลี่ยนพื้นห้อง ${n}` : `แก้รายละเอียด ${n}`);
    }
  }
  for (const r of A.values()) if (!B.has(r.id)) out.push(`รื้อห้อง ${nameOf2(r)}`);
  if (mv.length > 3) out.unshift(`จัดผัง ${mv.length} ห้อง`);
  else out.unshift(...mv);
  for (const f of fb.values()) if (!fa.has(f.id)) out.push(`เพิ่ม${f.name}`);
  else if (fa.get(f.id).name !== f.name) out.push(`ตั้งชื่อชั้นเป็น ${f.name}`);
  for (const f of fa.values()) if (!fb.has(f.id)) out.push(`ลบ${f.name}`);
  const w = b.walls.length - a.walls.length;
  if (w) out.push(`${w > 0 ? "เพิ่ม" : "ลบ"}กำแพงป้องกัน ${Math.abs(w)} ช่อง`);
  if (mv.length <= 3) {
    const kinds = /* @__PURE__ */ new Set();
    for (const f of fb.values()) {
      const o2 = fa.get(f.id);
      if (!o2 || same(o2, f)) continue;
      const n = kinds.size;
      if (!same(o2.stairs, f.stairs)) kinds.add("บันได");
      else if (!same(o2.halls, f.halls)) kinds.add("ทางเดิน");
      else if (!same(o2.ht, f.ht)) kinds.add("ลายพื้นทางเดิน");
      const pa = ids2(o2.art || []), pb = ids2(f.art || []);
      for (const id of /* @__PURE__ */ new Set([...pa.keys(), ...pb.keys()])) {
        const x = pa.get(id), y = pb.get(id);
        if (same(x, y)) continue;
        const z = y || x;
        kinds.add(z.k === "c" || z.k === "g" ? "พื้นที่" : isOpen(z) ? "ประตูหรือหน้าต่าง" : z.k === "s" ? "ของตกแต่ง" : z.k === "t" ? "ข้อความ" : "โครงสร้าง");
      }
      if (!same(o2.fr, f.fr)) kinds.add("ขนาดแผ่นผัง");
      if (kinds.size > n) at = at || f.id;
    }
    if (kinds.size && !mv.length) out.push(`แก้${[...kinds].slice(0, 3).join(", ")}`);
  }
  return { t: out.slice(0, 3).join(" · ") + (out.length > 3 ? ` และอีก ${out.length - 3} อย่าง` : ""), r: hit.slice(0, 40), f: at };
}
var num2 = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v * 100) / 100)) : null;
var word = (v, n) => typeof v === "string" && /^[\w-]*$/.test(v) ? v.slice(0, n) : "";
var makeLive = (X) => class Live {
  constructor(state, env) {
    this.s = state;
    this.env = env;
    this.q = Promise.resolve();
    try {
      state.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    } catch {
    }
  }
  /** ทำทีละอย่าง ไม่ให้การแก้สองคนสลับกันกลางทาง */
  line(fn) {
    const r = this.q.then(fn);
    this.q = r.catch(() => {
    });
    return r;
  }
  say(o2, but) {
    const t = JSON.stringify(o2);
    for (const w of this.s.getWebSockets()) if (w !== but && w.deserializeAttachment()?.sid) try {
      w.send(t);
    } catch {
    }
  }
  who() {
    this.say({ t: "who", list: this.s.getWebSockets().map((w) => w.deserializeAttachment()).filter((a) => a?.sid).map(({ sid, mid, n, dm }) => ({ sid, mid, n, dm })) });
  }
  keep() {
    return this.s.storage.put("m", JSON.stringify(this.m));
  }
  /** โหลดฐานจริง ถ้าเปลี่ยนไปจากที่ร่างนี้เริ่มไว้ ปรับร่างตาม คืนฐานจริง (null = ถูกลบ) */
  async sync(id) {
    if (!this.m) {
      const t = await this.s.storage.get("m");
      this.m = t ? JSON.parse(t) : null;
    }
    const row = await (await X.store(this.env)).get(id);
    if (!row) {
      this.m = null;
      await this.s.storage.deleteAll();
      return null;
    }
    const doc = upgrade(row.doc), off = partsOf(doc), m = this.m;
    if (!m) {
      this.m = { v: 1, updated: doc.updated, off, d: cp2(off), feed: [] };
      await this.keep();
    } else if (m.updated !== doc.updated) {
      Object.assign(m, { d: rebaseDraft(m.off, m.d, off, doc.members.map((x) => x.id)), off, updated: doc.updated, v: m.v + 1 });
      await this.keep();
    }
    return doc;
  }
  state(x) {
    const { v, updated, d } = this.m;
    return { t: "state", v, updated, d, ...x };
  }
  note(a, mid, c) {
    const L = this.m.feed, l = L.at(-1), now = Date.now();
    if (l && l.mid === mid && l.t === c.t && now - l.ts < 6e4) l.ts = now;
    else L.push({ mid, n: a.n, t: c.t, r: c.r, f: c.f, ts: now });
    this.m.feed = L.slice(-FEED);
    return this.m.feed.at(-1);
  }
  async fetch(req) {
    const [, , id, act] = new URL(req.url).pathname.split("/");
    if (act === "live") {
      const [a, b] = Object.values(new WebSocketPair());
      this.s.acceptWebSocket(b);
      b.serializeAttachment({ id });
      return new Response(null, { status: 101, webSocket: a });
    }
    const W = this.s.getWebSockets();
    if (!W.length) return new Response("0");
    return this.line(async () => {
      const doc = await this.sync(id);
      if (!doc) {
        this.say({ t: "gone" });
        W.forEach((w) => {
          try {
            w.close(4004, "gone");
          } catch {
          }
        });
        return new Response("gone");
      }
      for (const w of W) {
        const a = w.deserializeAttachment();
        if (!a?.sid) continue;
        const me = doc.members.find((m) => m.uid === a.uid);
        if (!me && !a.dm) {
          try {
            w.close(4003, "out");
          } catch {
          }
        } else if ((me?.id || "") !== a.mid) w.serializeAttachment({ ...a, mid: me?.id || "" });
      }
      this.say(this.state({ saved: 1 }));
      this.who();
      return new Response("ok");
    });
  }
  webSocketMessage(ws, msg) {
    return this.line(async () => {
      try {
        await this.hear(ws, msg);
      } catch (e) {
        console.error("live " + (e && e.stack));
      }
    });
  }
  async hear(ws, msg) {
    if (typeof msg !== "string" || msg.length > MAX_MSG) return;
    let j;
    try {
      j = JSON.parse(msg) || {};
    } catch {
      return;
    }
    const a = ws.deserializeAttachment() || {}, send = (o2) => ws.send(JSON.stringify(o2));
    if (j.t === "hi") {
      const u = await X.verify(j.token, this.env.SESSION_SECRET, "session"), doc2 = u && await this.sync(a.id), me = doc2 && doc2.members.find((m) => m.uid === u.uid);
      if (!doc2 || !me && !u.dm) return ws.close(4003, "no");
      const sid = X.newId(8);
      ws.serializeAttachment({ id: a.id, sid, uid: u.uid, dm: !!u.dm, mid: me ? me.id : "", n: X.str(me ? me.char : u.name, 60) });
      send(this.state({ sid, feed: this.m.feed }));
      return this.who();
    }
    if (!a.sid) return;
    if (j.t === "at") return this.say({ t: "at", sid: a.sid, f: word(j.f, 20), x: num2(j.x, -300, 300), y: num2(j.y, -300, 300), tool: word(j.tool, 12), sel: word(j.sel, 20), tab: word(j.tab, 8) }, ws);
    if (j.t !== "edit" && j.t !== "drop") return;
    const doc = await this.sync(a.id);
    if (!doc) return;
    const mid = a.dm && X.isId(j.as) && doc.members.some((m) => m.id === j.as) ? j.as : a.mid;
    if (!mid || !doc.members.some((m) => m.id === mid)) return;
    if (j.t === "edit" && j.v !== this.m.v) return send(this.state({ stale: 1 }));
    let d;
    try {
      d = j.t === "drop" ? dropDraft(this.m.off, this.m.d, mid) : editDraft(X, { ...doc, ...this.m.off }, this.m.d, mid, j.p || {}, a.dm);
    } catch (e) {
      return send({ t: "no", code: e.code || "server" });
    }
    const c = j.t === "drop" ? { t: "ทิ้งร่างที่ยังไม่ได้บันทึก", r: [], f: "" } : whatChanged(this.m.d, d);
    this.m.d = d;
    this.m.v++;
    const n = c.t ? this.note(a, mid, c) : null;
    await this.keep();
    send(this.state({ [j.t === "drop" ? "dropped" : "ack"]: 1, note: n }));
    this.say(this.state({ by: a.sid, note: n }), ws);
  }
  webSocketClose(ws) {
    ws.serializeAttachment(null);
    try {
      ws.close();
    } catch {
    }
    this.who();
  }
  webSocketError(ws) {
    this.webSocketClose(ws);
  }
};

// js/guide.js
var GUIDE_TITLE = "📌 วิธีใช้เว็บ Halcyon Bastion (มีตัวอย่าง)";
var WEB = "https://paxbuked.github.io/halcyon-bastion/";
var R06 = "https://app.notion.com/p/429924cae7f8819da9d4ef352981c92f";
var ASK = "<#1576893796879437926>";
var GUIDE = [
  { t: "🏡 เว็บ Halcyon Bastion", b: `🔗 **[เปิดเว็บ Halcyon Bastion](${WEB})**
ใช้สร้างฐาน วาดผัง และทำ Bastion turn แล้ว Tally จะเปิดโพสต์ของฐานใน forum นี้ให้เอง โพสต์นี้มีวิธีใช้ทุกขั้น ท้ายโพสต์เป็นตัวอย่างฐานที่สร้างด้วยเว็บ

**ก่อนเริ่ม**
- Character ต้อง Level 5 ขึ้นไป
- เข้าสู่ระบบด้วยบัญชี Discord ที่อยู่ในเซิร์ฟเวอร์นี้ (ปุ่มมุมขวาบน)
- ใช้บนมือถือได้ แต่วาดผังบนคอมพิวเตอร์สะดวกกว่า

**ทำตามนี้ 5 ขั้น**
1. กด **สร้าง Bastion** ใส่ชื่อฐาน เลือก Character ของตัวเอง ตรวจ Level และเลือกที่ตั้ง
2. แท็บ **ห้อง** เลือก Special Facility และ Basic Facility ฟรี 2 ห้อง
3. แท็บ **ผัง** กดให้เว็บจัดห้องทั้งหลัง หรือวาดเอง
4. กด **บันทึกจริง** แถบล่างของจอ
5. แท็บ **Bastion turn** สั่งงานฐานเมื่อมี DT

**เว็บทำให้**
- ตรวจว่าเลือกห้องได้ตาม Level และกฎ คิด GP กับ DT
- ให้ Tally เปิดโพสต์ของฐาน อัปเดตผัง และโพสต์การก่อสร้างกับ Bastion turn ทุกครั้ง

**ต้องทำเอง**
- หัก DT กับ GP และจดของที่ได้ใน Sheet เพราะเว็บไม่แตะ Sheet
- ทอยเต๋าของ Order ที่มีรูป 🎲 ด้วย Avrae ในโพสต์ของฐานตัวเอง

ลองเล่นก่อนได้ที่ [โหมดทดลอง](${WEB}?demo) ข้อมูลอยู่ในเครื่องของคุณเท่านั้น และไม่โพสต์ลง Discord` },
  { t: "1️⃣ สร้างฐานและเลือกห้อง", b: `**สร้างฐาน**
- **ที่ตั้ง** เลือกจากรายการที่ดินที่ The Halcyon Society จัดหาให้ แต่ละแห่งบอกระยะจาก Automarath และเวลาเดินทาง
- **แบบของฐาน** อยู่กับที่ หรือเคลื่อนที่ (เรือ) แบบเคลื่อนที่ต้องมี Navigator's Helm 1 ห้อง
- **Bastion ผีสิง** ติ๊กเปิดตอนสร้างได้ เปิดแล้ว Special Facility ห้องแรกจะผีสิงทันที และห้องผีสิงรื้อไม่ได้จนกว่าจะไล่ผี

**แท็บห้อง**
- กด **เลือกห้อง** เพื่อเลือก Special Facility จำนวนที่มีได้ขึ้นกับ Level (Level 5 ได้ 2 ห้อง) กดชื่อห้องเพื่ออ่านผลของห้องก่อนเลือกได้
- กด **Cramped ฟรี** และ **Roomy ฟรี** เพื่อรับ Basic Facility ฟรี 2 ห้อง ปุ่มที่มีราคาคือห้องที่ต้องจ่าย GP
- ตั้งชื่อห้อง เขียนรายละเอียด และเลือกของประจำห้องได้ เช่น ชนิดสวนของ Garden หรือ Tool ของ Workshop

**แท็บ Hireling** ตั้งชื่อ หน้าที่ และเรื่องราวให้คนในฐาน ไม่บังคับ

**แท็บภาพรวม** กล่อง "ต้องแก้" รวมทุกอย่างที่ยังไม่ครบ กดแล้วพาไปจุดนั้น

**แท็บตั้งค่า** แก้ Level ของ Character ทุกครั้งที่ขึ้น Level จะได้ปลดล็อกห้องใหม่ แก้ที่ตั้ง คำโปรย เรื่องราว และภาพของฐานได้ที่นี่ด้วย เมื่อจัดฐานครั้งแรกเสร็จแล้ว กด **สร้างครั้งแรกเสร็จแล้ว** เพื่อปิดเวลาก่อสร้างฟรี (20 × Level วัน)` },
  { t: "2️⃣ วางผัง", img: "img/layouts.jpg", b: `**ทางลัด ให้เว็บจัดให้**
1. แท็บ **ผัง** เลือกโหมด **ห้อง** แล้วกด **จัดให้ทั้งหลัง**
2. เลือกรูปแบบ: บ้าน คฤหาสน์ ปราสาท หอคอย ค่ายหรือหมู่บ้าน ฐานใต้ดิน ขบวนรถไฟ เรือใบ เรือกลไฟ เรือเหาะ
3. กด **จัด** เว็บวางทุกห้องพร้อมทางเดิน บันได ประตู หน้าต่าง และของในห้อง ไม่ชอบก็กดซ้ำได้แบบใหม่
4. โหมด **พื้นที่** กด **สุ่มให้** เพื่อวาดป่า แม่น้ำ ภูเขา หรือถนนรอบฐาน เริ่มจากลักษณะที่ดินของที่ตั้ง
-# จัดใหม่จะแทนห้องและของตกแต่งที่วางไว้เดิม กดเลิกทำเพื่อย้อนกลับได้

**วาดเอง**
- **ห้อง** กดวางให้เว็บหาที่ให้ หรือเลือกห้องแล้วลากบนผัง 1 ช่อง = 5 ฟุต ขนาดไม่เกินที่ห้องนั้นมีได้
- **ประตู/หน้าต่าง** เลือกแบบและขนาดก่อน แล้วเลื่อนไปใกล้ผนัง จะดูดเข้าขอบเอง
- **บันได/ทางเดิน** บันไดวางครั้งเดียวเชื่อมสองชั้น พื้นทางเดินเลือกลายได้ เช่น ไม้ หิน พรม
- **ลายพื้นห้อง** แตะ Basic Facility ในผังแล้วเลือกลายที่แผงขวา
- **โครงสร้าง, พื้นที่, ตกแต่ง** วาดผนัง ภูมิประเทศ และวางของได้อิสระ ฟรีทั้งหมด
- เพิ่มชั้นบนหรือชั้นใต้ดินได้จากปุ่มข้างชื่อชั้น

**กำแพงป้องกัน** อยู่ในโหมดบันได/ทางเดิน เป็นกำแพงตามกฎ ช่องละ 250 GP และ 10 วัน ผนังบ้านทั่วไปให้ใช้โหมดโครงสร้างซึ่งฟรี

**ปุ่มช่วย** Ctrl+Z เลิกทำ / กด Space ค้างแล้วขยับเมาส์เพื่อเลื่อน / ล้อเมาส์หรือสองนิ้วเพื่อซูม / คลิกขวาเปิดเมนู / ลูกศรขยับสิ่งที่เลือก

**อย่าลืมกดบันทึกจริง** ก่อนกด ทุกอย่างเป็นแค่ร่าง ถ้ามีค่าก่อสร้าง เว็บจะสรุป GP กับ DT ให้ดูก่อน แล้ว Tally โพสต์ลงโพสต์ของฐาน` },
  { t: "3️⃣ ทำ Bastion turn", b: `1 turn ใช้ 7 DT ทุกห้องสั่ง Order ได้ห้องละ 1 อย่าง ทำได้ทุกเมื่อที่มี DT

1. แท็บ **Bastion turn** กดปุ่ม Order ใต้ห้องที่อยากสั่ง
2. Order ที่ต้องเลือกของ เช่น สร้าง Magic Item ซื้อสินค้า หรือเขียน Spell Scroll กด **เลือก…** เพื่อเปิดรายการของที่ห้องนั้นทำได้ เว็บเติมราคาและเวลาให้ ของที่ไม่มีในรายการพิมพ์เองได้
3. ใส่ DT กับ GP ที่มีตอนนี้ เว็บจะคิดยอดคงเหลือในโพสต์ให้
4. ตรวจกล่อง **รอบนี้ใช้** แล้วกด **ทำ Bastion turn** Tally โพสต์ผลลงโพสต์ของฐานทันที
5. Order ที่มี 🎲 ให้ทอยด้วย Avrae ในโพสต์ของฐาน แล้วแก้ Sheet ให้ตรงกัน

**ควรรู้**
- Order ที่ใช้เวลานานกว่า 7 วัน เว็บคิดจำนวน turn ให้ และห้องอื่นสั่ง Order เพิ่มได้ครบทุก turn ที่จ่าย
- กด **สั่งเหมือน turn ที่แล้ว** ได้ถ้าจะทำแบบเดิม
- ถ้าห้องของคุณยังเป็นร่าง ต้องกดบันทึกจริงก่อน ถึงจะทำ turn ได้
- กดทำ turn แล้วย้อนกลับไม่ได้ ถ้ากดผิดให้แจ้ง DM` },
  { t: "4️⃣ ฐานที่แชร์กันและฐานผีสิง", b: `**ชวนเพื่อนเข้าฐาน**
- คนสร้างฐานไปที่แท็บ **ตั้งค่า** กด **คัดลอกลิงก์ชวน** แล้วส่งให้เพื่อน อยู่ด้วยกันได้สูงสุด 8 คน
- ทุกคนช่วยกันวาดผังได้ วาด ย้าย หรือสั่งจัดทั้งหลังให้ห้องของเพื่อนได้ด้วย และเห็นสดว่าใครกำลังแก้อะไร
- สิ่งที่วาดเป็น **ร่าง** ก่อนเสมอ เพื่อนในฐานเห็นทันทีและเปิดใหม่ก็ยังอยู่ แต่ยังไม่คิดเงินและไม่โพสต์ลง Discord จนกว่าจะกด **บันทึกจริง**
- ห้องใหม่และกำแพงของใคร คนนั้นต้องกดบันทึกจริงเอง ส่วนผังที่วาดร่วมกัน ใครกดก็ได้
- รายละเอียดห้อง กำแพงป้องกัน และ Bastion turn แก้ได้เฉพาะของตัวเอง ใช้ DT ของตัวเอง ไม่ต้องรอกัน
- Defender ใช้ร่วมกันทั้งฐาน
- Character ของ Player คนเดียวกันอยู่ฐานเดียวกันไม่ได้

**ฐานผีสิง**
- เว็บทอยเต๋าให้ทั้งหมด ทั้งตอนได้ห้องใหม่ ตอนสั่ง Order ห้องผีสิง และตารางเหตุการณ์ แล้ว Tally โพสต์ผลให้
- บางเหตุการณ์ให้คุณเลือกห้องเอง กล่องเลือกจะขึ้นในแท็บ Bastion turn
- ถ้าใช้ Meditation Chamber ไว้ เว็บทอยเหตุการณ์ 2 ครั้งแล้วให้คุณเลือกผล turn นั้นจะเสร็จเมื่อเลือกแล้ว
- ไล่ผีได้ด้วยห้อง Ancient Altar

**ดูย้อนหลัง** แท็บ **บันทึก** มีทุกการก่อสร้างและทุก turn พร้อมภาพการเติบโตของฐาน ส่วนประวัติของแต่ละห้องกดดูได้จากการ์ดห้อง` },
  { t: "❓ ปัญหาที่พบบ่อย", b: `**เข้าสู่ระบบไม่ได้** ตรวจว่า Discord ในเบราว์เซอร์เป็นบัญชีที่อยู่ในเซิร์ฟเวอร์นี้
**ผังไม่ขึ้นใน Discord** เปิดแท็บภาพรวมแล้วกด **ส่งอัปเดตไป Discord**
**ขึ้นว่าห้องชนกับของที่เพื่อนวางไว้** วางห้องทับที่กันพอดี ย้ายห้องนั้นไปที่ว่างแล้วบันทึกอีกครั้ง
**หน้าเว็บไม่เหมือนในวิธีใช้** กด Ctrl+F5 เพื่อโหลดรุ่นล่าสุด
**เคยเปิดโพสต์ของฐานเองไว้แล้ว** สร้างฐานเดิมในเว็บได้ Tally จะเปิดโพสต์ใหม่ให้ แล้วปิดโพสต์เก่า
**สร้างฐานผิด** ลบได้ที่แท็บตั้งค่า ฐานที่ลบแล้วกู้คืนไม่ได้

เจอบั๊กหรือสงสัยกฎ ถามได้ที่ ${ASK} แนบภาพหน้าจอและลิงก์ของฐานมาด้วย
📖 กฎฉบับเต็ม: [R06 Bastion](${R06})` }
];
var GUIDE_EXAMPLE = "⬇️ **ตัวอย่างจากของจริง** ข้อความถัดจากนี้คือสิ่งที่ Tally โพสต์ให้เมื่อสร้างฐานในเว็บ เริ่มจากข้อมูลฐานกับผัง แล้วตามด้วยการก่อสร้างและ Bastion turn ฐานของคุณจะได้โพสต์แยกของตัวเองหน้าตาแบบนี้";

// worker/discord.js
var UA = "DiscordBot (https://github.com/PaXBuKeD/halcyon-bastion, 1.0)";
var GOLD = 14723402;
var COLOR = { build: 4624591, turn: 6464850, haunt: 10123485 };
var TITLE = { build: "🔨 ก่อสร้าง", turn: "🏡 Bastion turn", haunt: "👻 เหตุการณ์ผีสิง" };
var cut = (s2, n) => s2.length > n ? s2.slice(0, n - 1) + "…" : s2;
var wait = (ms) => new Promise((r) => setTimeout(r, ms));
var tagsOf = (env, doc) => [doc.members.length > 1 ? env.TAG_SHARED : env.TAG_SOLO, doc.kind === "mobile" && env.TAG_MOBILE, (doc.specials.some(isHaunted) || doc.hauntedStart && !doc.specials.length) && env.TAG_HAUNTED].filter(Boolean);
async function retag(env, thread, body) {
  if (!env.BOT_TOKEN) return false;
  const r = await fetch("https://discord.com/api/v10/channels/" + thread, { method: "PATCH", headers: { "User-Agent": UA, Authorization: "Bot " + env.BOT_TOKEN.trim(), "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) console.error("retag " + r.status);
  return r.ok;
}
async function hook(env, method, path2, query, payload, files = []) {
  const u = new URL(env.DISCORD_WEBHOOK.trim().replace(/\/$/, "") + path2);
  for (const [k, v] of Object.entries(query)) if (v) u.searchParams.set(k, v);
  for (let i = 0; ; i++) {
    let body, headers = { "User-Agent": UA };
    if (files.length) {
      body = new FormData();
      body.set("payload_json", JSON.stringify(payload));
      files.forEach((f, n) => body.set(`files[${n}]`, f.file, `plan-${n}.png`));
    } else {
      body = JSON.stringify(payload);
      headers["Content-Type"] = "application/json";
    }
    const r = await fetch(u, { method, headers, body });
    if (r.status === 429 && i < 2) {
      const j2 = await r.json().catch(() => ({}));
      await wait(Math.min(4e3, (Number(j2.retry_after) || 1) * 1e3 + 100));
      continue;
    }
    if (r.ok) return r.status === 204 ? {} : r.json();
    const j = await r.json().catch(() => ({}));
    throw Object.assign(new Error(`Discord ${r.status} ${j.code || ""} ${j.message || ""}`), { gone: r.status === 404 || [10003, 10008].includes(j.code) });
  }
}
function headPayload(doc, link, files = []) {
  const cover = doc.images[0] && doc.images[0].url;
  const embeds = [{
    title: cut(doc.name, 250),
    url: link,
    color: GOLD,
    description: cut(postText(doc), 3900),
    ...files[0] ? { image: { url: "attachment://plan-0.png" } } : {},
    ...cover ? { thumbnail: { url: cover } } : {},
    footer: { text: files[0] ? `ผัง: ${files[0].name} · อัปเดตเองทุกครั้งที่แก้ฐานในเว็บ` : "อัปเดตเองทุกครั้งที่แก้ฐานในเว็บ" },
    timestamp: new Date(doc.updated).toISOString()
  }, ...files.slice(1).map((f, i) => ({ title: cut(`ผัง: ${f.name}`, 250), color: GOLD, image: { url: `attachment://plan-${i + 1}.png` } }))];
  const ids3 = doc.members.map((m) => m.uid).filter((x) => /^\d{5,25}$/.test(x));
  return { content: ids3.map((x) => `<@${x}>`).join(" "), embeds, attachments: files.map((f, id) => ({ id, filename: `plan-${id}.png` })), allowed_mentions: { users: ids3 } };
}
function logPayload(doc, l) {
  const m = doc.members.find((x) => x.id === l.o);
  return { embeds: [{ author: { name: cut(m ? m.char : doc.name, 250) }, title: TITLE[l.kind], color: COLOR[l.kind], description: cut(l.text, 4e3), timestamp: new Date(l.ts).toISOString() }], allowed_mentions: { parse: [] } };
}
async function sync(store, env, id, files = null) {
  if (!env.DISCORD_WEBHOOK) return false;
  const save = async (fn) => {
    for (let i = 0; i < 6; i++) {
      const row = await store.get(id);
      if (!row) return null;
      if (fn(row.doc) === false) return null;
      if (await store.update(row.doc, row.ver)) return row.doc;
    }
    return null;
  };
  let doc = null;
  for (let i = 0; i < 5 && !doc; i++) {
    doc = await save((d) => {
      d.post = d.post || {};
      if (d.post.lock > Date.now() - 25e3) return false;
      d.post.lock = Date.now();
      return true;
    });
    if (!doc) {
      if (!await store.get(id)) return false;
      await wait(700);
    }
  }
  if (!doc) return false;
  const P = { ...doc.post }, look = JSON.stringify([cut(doc.name, 95), tagsOf(env, doc)]), sent = [], link = env.SITE_URL + "#/b/" + id;
  let err = null;
  try {
    if (files) {
      const payload = headPayload(doc, link, files);
      for (let i = 0; i < 2; i++) try {
        if (P.thread && P.msg) await hook(env, "PATCH", "/messages/" + P.msg, { thread_id: P.thread }, payload, files);
        else if (P.thread) P.msg = (await hook(env, "POST", "", { wait: "true", thread_id: P.thread }, payload, files)).id;
        else {
          const r = await hook(env, "POST", "", { wait: "true" }, { ...payload, thread_name: cut(doc.name, 95), ...tagsOf(env, doc).length ? { applied_tags: tagsOf(env, doc) } : {} }, files);
          P.thread = r.channel_id;
          P.msg = r.id;
          P.face = look;
        }
        P.v = doc.pv || 0;
        break;
      } catch (e) {
        if (!e.gone || i || !P.thread) throw e;
        P.thread = P.msg = "";
        P.guide = [];
      }
    }
    if (P.thread) for (const l of doc.log.filter((x) => !x.sent).sort((a, b) => a.ts - b.ts).slice(0, 10)) {
      await hook(env, "POST", "", { wait: "true", thread_id: P.thread }, logPayload(doc, l));
      sent.push(l.id);
    }
    if (P.thread && !P.guide?.length && P.face !== look && await retag(env, P.thread, { name: cut(doc.name, 95), applied_tags: tagsOf(env, doc) })) P.face = look;
  } catch (e) {
    err = e;
    console.error(e.message);
  }
  await save((d) => {
    d.post = { thread: P.thread || "", msg: P.msg || "", v: P.v || 0, face: P.face || "", lock: 0, ...P.guide?.length ? { guide: P.guide } : {} };
    if (P.thread) d.thread = `https://discord.com/channels/${env.GUILD_ID}/${P.thread}`;
    for (const l of d.log) if (sent.includes(l.id)) l.sent = 1;
  });
  return !err;
}
async function postGuide(env, P, tags) {
  const L = [...GUIDE.map((g) => ({ embeds: [{ title: g.t, description: g.b, color: GOLD, ...g.img ? { image: { url: env.SITE_URL + g.img } } : {} }] })), { content: GUIDE_EXAMPLE }].map((x) => ({ ...x, allowed_mentions: { parse: [] } }));
  for (let i = 0; i < L.length; i++) {
    if (P.guide[i]) try {
      await hook(env, "PATCH", "/messages/" + P.guide[i], { thread_id: P.thread }, L[i]);
      continue;
    } catch (e) {
      if (!e.gone || i) throw e;
      P.thread = P.msg = "";
      P.guide = [];
    }
    if (P.thread) P.guide[i] = (await hook(env, "POST", "", { wait: "true", thread_id: P.thread }, L[i])).id;
    else {
      const r = await hook(env, "POST", "", { wait: "true" }, { ...L[i], thread_name: GUIDE_TITLE, ...tags.length ? { applied_tags: tags } : {} });
      P.thread = r.channel_id;
      P.guide[0] = r.id;
    }
  }
}
async function goodbye(env, doc) {
  if (!doc.post || !doc.post.thread) return;
  if (env.DISCORD_WEBHOOK) await hook(env, "POST", "", { thread_id: doc.post.thread }, { content: "🏚️ Bastion นี้ถูกลบออกจากเว็บแล้ว", allowed_mentions: { parse: [] } }).catch((e) => console.error(e.message));
  if (env.TAG_ABANDONED) await retag(env, doc.post.thread, { applied_tags: [env.TAG_ABANDONED] }).catch((e) => console.error(e.message));
}

// js/sample.js
var sample_default = { "ver": 3, "doc": { "id": "sampleelm", "name": "บ้านเงาเอล์ม", "place": "elmshade-wood", "location": "Elmshade Wood (ป่าเอล์มเชด)", "kind": "land", "tagline": "บ้านไม้สองชั้นที่มีกลิ่นสมุนไพรทั้งปี และมีโพรงถ้ำซ่อนอยู่หลังห้องเก็บของใต้ดิน", "story": "บ้านหลังนี้เคยเป็นที่พักของหัวหน้าคนงานตัดไม้จาก Elmsgate (เอล์มสเกต) พอคนงานย้ายไปตัดไม้ลึกเข้าไปใน Elmshade Wood (ป่าเอล์มเชด) บ้านก็ถูกทิ้งร้าง จน Maren Holloway (มาเรน ฮอลโลเวย์) มาเจอระหว่างเดินทางกลับจากภารกิจ และให้ The Halcyon Society ช่วยจัดการเรื่องที่ดินให้\n\nชั้นล่างเป็นส่วนที่ทุกคนใช้ร่วมกัน ประตูหน้าเปิดเข้าโถงระหว่างห้องรับแขกกับห้องสมุด เดินต่อไปถึงโรงงานช่าง ห้องอาหาร และครัว ฝั่งตะวันออกมีเรือนกระจกต่อจากตัวบ้าน ส่วนแปลงสมุนไพรอยู่ทางตะวันตกในรั้วไม้ที่กันกวางไว้ได้บ้างไม่ได้บ้าง\n\nชั้นบนเป็นห้องนอนกับมุมอ่านหนังสือ เปิดประตูออกไปเป็นระเบียงหินที่มองเห็นยอดเอล์มทั้งแนว\n\nตอนขยายห้องเก็บของใต้ดิน คนงานขุดทะลุไปเจอโพรงถ้ำที่มีแอ่งน้ำใสและเห็ดเรืองแสง ปลายอีกด้านมีบันไดลิงขึ้นไปโผล่กลางป่า Maren ใช้เป็นทางลับออกจากบ้าน และยังไม่ได้บอกใครว่ารอยเท้าเล็ก ๆ ริมแอ่งน้ำนั้นไม่ใช่ของคนในบ้าน", "images": [], "hauntedStart": false, "founder": "4u3hz8wyyf", "members": [{ "id": "4u3hz8wyyf", "uid": "1", "dname": "ผู้เล่น A", "avatar": "", "folk": [{ "id": "smp0200", "name": "Old Wick", "role": "แขกประจำ", "note": "นักเล่าเรื่องที่แวะมาพักทุกต้นเดือน และยังไม่เคยเล่าเรื่องเดิมซ้ำ", "img": "" }], "char": "Maren Holloway", "level": 9, "freeLevel": 9, "freeUsed": 45, "freeDone": true, "last": [{ "sid": "smp0184", "i": 0, "v": { "item": "Longbow", "price": 50 } }, { "sid": "smp0184", "i": 0, "v": { "item": "Studded Leather Armor", "price": 45 } }, { "sid": "smp0190", "i": 0, "v": {} }, { "sid": "smp0190", "i": 0, "v": {} }, { "sid": "smp0188", "i": 0, "v": {} }, { "sid": "smp0186", "i": 0, "v": { "topic": "ประวัติของ Elmshade Wood" } }] }], "invite": "k9df26pz7h5pub73", "floors": [{ "id": "smpbase1", "name": "ใต้ดิน 1", "halls": ["3,1", "4,1", "5,1", "6,1", "7,1", "8,1", "9,1"], "stairs": ["8,2,s", "8,3,s"], "doors": [], "art": [{ "id": "smp0160", "k": "s", "p": [-60, 60], "m": "mushroom", "w": 10, "r": 0, "o": 1 }, { "id": "smp0161", "k": "s", "p": [-54, 46], "m": "mushroom", "w": 7, "r": 0, "o": 1 }, { "id": "smp0162", "k": "s", "p": [-86, 2], "m": "mushroom", "w": 9, "r": 0, "o": 1 }, { "id": "smp0163", "k": "s", "p": [-120, 46], "m": "mushroom", "w": 8, "r": 0, "o": 1 }, { "id": "smp0164", "k": "s", "p": [-60, 6], "m": "stalag", "w": 12, "r": 0, "o": 1 }, { "id": "smp0165", "k": "s", "p": [-112, 62], "m": "stalag", "w": 10, "r": 0, "o": 1 }, { "id": "smp0166", "k": "s", "p": [-121, 20], "m": "crystal", "w": 12, "r": 0, "o": 1 }, { "id": "smp0167", "k": "s", "p": [-131, -16], "m": "crystal", "w": 9, "r": 0, "o": 1 }, { "id": "smp0168", "k": "s", "p": [-34, 6], "m": "ore", "w": 13, "r": 0, "o": 1 }, { "id": "smp0169", "k": "s", "p": [-154, -14], "m": "ore", "w": 11, "r": 0, "o": 1 }, { "id": "smp0170", "k": "s", "p": [6, 25], "m": "beam", "w": 19, "r": 70, "o": 1 }, { "id": "smp0171", "k": "s", "p": [-32, 39], "m": "beam", "w": 19, "r": 95, "o": 1 }, { "id": "smp0172", "k": "s", "p": [-142, -52], "m": "ladder", "w": 11, "r": 0, "o": 1 }, { "id": "smp0173", "k": "s", "p": [36, 13], "m": "torch", "w": 8, "r": 0, "o": 1 }, { "id": "smp0174", "k": "s", "p": [66, 13], "m": "torch", "w": 8, "r": 0, "o": 1 }, { "id": "smp0175", "k": "s", "p": [-90, 44], "m": "boat", "w": 19, "r": 25, "o": 1 }, { "id": "smp0176", "k": "s", "p": [46, 25], "m": "barrel", "w": 8, "r": 0, "o": 1 }, { "id": "smp0177", "k": "s", "p": [54, 25], "m": "barrel", "w": 8, "r": 0, "o": 1 }, { "id": "smp0178", "k": "s", "p": [46, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0179", "k": "t", "p": [-94, 31], "w": 6, "t": "แอ่งน้ำใส", "o": 1 }, { "id": "smp0180", "k": "t", "p": [-112, -56], "w": 6, "t": "ทางลับขึ้นไปในป่า", "o": 1 }, { "id": "smp0197", "k": "c", "m": "cave", "p": [-15, -6, 1, -15, -5, 2, -15, -4, 2, -15, -3, 2, -14, -2, 2, -14, -1, 8, -13, 0, 1, -9, 0, 4, -13, 1, 9, 1, 1, 3, -13, 2, 2, -8, 2, 4, -2, 2, 5, -13, 3, 1, -7, 3, 8, -13, 4, 2, -7, 4, 5, -12, 5, 1, -7, 5, 3, -12, 6, 3, -6, 6, 1, -10, 7, 1, -8, 7, 2], "o": 1 }, { "id": "smp0198", "k": "c", "m": "water", "p": [-11, 2, 3, -12, 3, 5, -11, 4, 4, -11, 5, 4], "o": 1 }, { "id": "smp0199", "k": "c", "m": "moss", "p": [-12, 0, 3, -9, 6, 3, -9, 7, 1], "o": 1 }, { "id": "ujpuy3xkqw", "k": "s", "p": [45, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }], "b": 1 }, { "id": "c52wreeas5", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "4,5", "5,5", "4,6", "5,6", "4,7", "5,7", "4,8", "5,8"], "stairs": ["8,2,s", "8,3,s", "9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0069", "k": "l", "p": [156, 110, 198, 110, 198, 136, 156, 136], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0070", "k": "l", "p": [-36, 56, -20, 56, -20, -6, -76, -6, -76, 56, -54, 56], "m": "fence" }, { "id": "smp0071", "k": "s", "p": [136, 94], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-30, 136], "m": "fire", "w": 15, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-48, 130], "m": "rock", "w": 10, "r": 40, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-13, 132], "m": "rock", "w": 9, "r": 110, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-32, 154], "m": "rock", "w": 9, "r": 200, "o": 0 }, { "id": "smp0076", "k": "s", "p": [154, 32], "m": "rock", "w": 12, "r": 20, "o": 0 }, { "id": "smp0077", "k": "s", "p": [163, 74], "m": "rock", "w": 9, "r": 80, "o": 0 }, { "id": "smp0078", "k": "s", "p": [206, 10], "m": "rock", "w": 14, "r": 150, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-124, -86], "m": "crystal", "w": 13, "r": 0, "o": 0 }, { "id": "smp0080", "k": "s", "p": [36, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [66, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [183, 73], "m": "boat", "w": 26, "r": 82, "o": 0 }, { "id": "smp0083", "k": "s", "p": [127, 12], "m": "crate", "w": 9, "r": 10, "o": 0 }, { "id": "smp0084", "k": "s", "p": [128, 24], "m": "barrel", "w": 8, "r": 0, "o": 0 }, { "id": "smp0085", "k": "t", "p": [-60, -96], "w": 15, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0086", "k": "t", "p": [204, 90], "w": 9, "t": "ลำธาร", "o": 0 }, { "id": "smp0087", "k": "t", "p": [84, 184], "w": 9, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0088", "k": "t", "p": [-142, -38], "w": 8, "t": "ทางลับจากถ้ำ", "o": 0 }, { "id": "smp0089", "k": "s", "p": [-142, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-135, 75], "m": "tree", "w": 20, "r": 75, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-119, 53], "m": "tree", "w": 20, "r": 270, "o": 0 }, { "id": "smp0003", "k": "s", "p": [-110, 36], "m": "tree", "w": 23, "r": 228, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-101, 16], "m": "tree", "w": 20, "r": 254, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-94, -3], "m": "tree", "w": 23, "r": 168, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-90, 3], "m": "tree", "w": 18, "r": 184, "o": 0 }, { "id": "smp0007", "k": "s", "p": [-86, -16], "m": "tree", "w": 23, "r": 207, "o": 0 }, { "id": "smp0008", "k": "s", "p": [-81, -32], "m": "tree", "w": 20, "r": 120, "o": 0 }, { "id": "smp0009", "k": "s", "p": [-81, -42], "m": "tree", "w": 18, "r": 107, "o": 0 }, { "id": "smp0010", "k": "s", "p": [-67, -47], "m": "tree", "w": 26, "r": 200, "o": 0 }, { "id": "smp0011", "k": "s", "p": [-46, -45], "m": "tree", "w": 17, "r": 98, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-29, -54], "m": "tree", "w": 21, "r": 69, "o": 0 }, { "id": "smp0013", "k": "s", "p": [-16, -61], "m": "tree", "w": 20, "r": 123, "o": 0 }, { "id": "smp0014", "k": "s", "p": [1, -50], "m": "tree", "w": 22, "r": 59, "o": 0 }, { "id": "smp0015", "k": "s", "p": [17, -56], "m": "tree", "w": 20, "r": 152, "o": 0 }, { "id": "smp0016", "k": "s", "p": [35, -53], "m": "tree", "w": 23, "r": 83, "o": 0 }, { "id": "smp0017", "k": "s", "p": [60, -53], "m": "tree", "w": 25, "r": 228, "o": 0 }, { "id": "smp0018", "k": "s", "p": [61, -52], "m": "tree", "w": 22, "r": 248, "o": 0 }, { "id": "smp0019", "k": "s", "p": [84, -54], "m": "tree", "w": 23, "r": 90, "o": 0 }, { "id": "smp0020", "k": "s", "p": [99, -56], "m": "tree", "w": 20, "r": 140, "o": 0 }, { "id": "smp0021", "k": "s", "p": [120, -51], "m": "tree", "w": 18, "r": 294, "o": 0 }, { "id": "smp0022", "k": "s", "p": [125, -57], "m": "tree", "w": 18, "r": 28, "o": 0 }, { "id": "smp0023", "k": "s", "p": [154, -54], "m": "tree", "w": 23, "r": 51, "o": 0 }, { "id": "smp0024", "k": "s", "p": [166, -45], "m": "tree", "w": 18, "r": 331, "o": 0 }, { "id": "smp0025", "k": "s", "p": [-141, 114], "m": "pine", "w": 22, "r": 326, "o": 0 }, { "id": "smp0026", "k": "s", "p": [-137, 84], "m": "pine", "w": 14, "r": 89, "o": 0 }, { "id": "smp0027", "k": "s", "p": [-139, 58], "m": "pine", "w": 19, "r": 83, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-127, 40], "m": "pine", "w": 20, "r": 85, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-122, 22], "m": "pine", "w": 17, "r": 321, "o": 0 }, { "id": "smp0030", "k": "s", "p": [-126, 1], "m": "pine", "w": 14, "r": 328, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-116, -18], "m": "pine", "w": 15, "r": 324, "o": 0 }, { "id": "smp0032", "k": "s", "p": [-117, -41], "m": "pine", "w": 19, "r": 244, "o": 0 }, { "id": "smp0033", "k": "s", "p": [-115, -58], "m": "pine", "w": 16, "r": 203, "o": 0 }, { "id": "smp0034", "k": "s", "p": [-94, -58], "m": "pine", "w": 20, "r": 257, "o": 0 }, { "id": "smp0035", "k": "s", "p": [-66, -73], "m": "pine", "w": 15, "r": 330, "o": 0 }, { "id": "smp0036", "k": "s", "p": [-47, -72], "m": "pine", "w": 22, "r": 13, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-16, -76], "m": "pine", "w": 22, "r": 343, "o": 0 }, { "id": "smp0038", "k": "s", "p": [7, -81], "m": "pine", "w": 16, "r": 261, "o": 0 }, { "id": "smp0039", "k": "s", "p": [32, -82], "m": "pine", "w": 16, "r": 145, "o": 0 }, { "id": "smp0040", "k": "s", "p": [56, -81], "m": "pine", "w": 17, "r": 223, "o": 0 }, { "id": "smp0041", "k": "s", "p": [79, -84], "m": "pine", "w": 20, "r": 152, "o": 0 }, { "id": "smp0042", "k": "s", "p": [77, -84], "m": "pine", "w": 22, "r": 357, "o": 0 }, { "id": "smp0043", "k": "s", "p": [105, -76], "m": "pine", "w": 22, "r": 71, "o": 0 }, { "id": "smp0044", "k": "s", "p": [129, -83], "m": "pine", "w": 18, "r": 200, "o": 0 }, { "id": "smp0045", "k": "s", "p": [155, -72], "m": "pine", "w": 18, "r": 67, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-111, 116], "m": "bush", "w": 11, "r": 187, "o": 0 }, { "id": "smp0047", "k": "s", "p": [-103, 98], "m": "bush", "w": 11, "r": 130, "o": 0 }, { "id": "smp0048", "k": "s", "p": [-94, 71], "m": "bush", "w": 9, "r": 195, "o": 0 }, { "id": "smp0049", "k": "s", "p": [-95, 62], "m": "bush", "w": 9, "r": 84, "o": 0 }, { "id": "smp0050", "k": "s", "p": [-86, 37], "m": "bush", "w": 8, "r": 278, "o": 0 }, { "id": "smp0051", "k": "s", "p": [-79, 20], "m": "bush", "w": 12, "r": 245, "o": 0 }, { "id": "smp0052", "k": "s", "p": [-73, -13], "m": "bush", "w": 11, "r": 216, "o": 0 }, { "id": "smp0053", "k": "s", "p": [-38, -32], "m": "bush", "w": 7, "r": 48, "o": 0 }, { "id": "smp0054", "k": "s", "p": [-18, -40], "m": "bush", "w": 8, "r": 3, "o": 0 }, { "id": "smp0055", "k": "s", "p": [15, -30], "m": "bush", "w": 8, "r": 48, "o": 0 }, { "id": "smp0056", "k": "s", "p": [37, -32], "m": "bush", "w": 8, "r": 164, "o": 0 }, { "id": "smp0057", "k": "s", "p": [72, -36], "m": "bush", "w": 10, "r": 278, "o": 0 }, { "id": "smp0058", "k": "s", "p": [93, -37], "m": "bush", "w": 7, "r": 82, "o": 0 }, { "id": "smp0059", "k": "s", "p": [-9, 108], "m": "flower", "w": 5, "r": 333, "o": 0 }, { "id": "smp0060", "k": "s", "p": [-3, 99], "m": "flower", "w": 5, "r": 216, "o": 0 }, { "id": "smp0061", "k": "s", "p": [2, 98], "m": "flower", "w": 5, "r": 232, "o": 0 }, { "id": "smp0062", "k": "s", "p": [16, 103], "m": "flower", "w": 7, "r": 27, "o": 0 }, { "id": "smp0063", "k": "s", "p": [23, 101], "m": "flower", "w": 4, "r": 2, "o": 0 }, { "id": "smp0064", "k": "s", "p": [68, 99], "m": "flower", "w": 5, "r": 332, "o": 0 }, { "id": "smp0065", "k": "s", "p": [81, 106], "m": "flower", "w": 5, "r": 307, "o": 0 }, { "id": "smp0066", "k": "s", "p": [92, 106], "m": "flower", "w": 6, "r": 205, "o": 0 }, { "id": "smp0067", "k": "s", "p": [94, 102], "m": "flower", "w": 6, "r": 178, "o": 0 }, { "id": "smp0068", "k": "s", "p": [106, 105], "m": "flower", "w": 6, "r": 227, "o": 0 }, { "id": "smp0090", "k": "l", "p": [0, 0, 100, 0, 100, 90, 0, 90], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0091", "k": "l", "p": [34, 90, 66, 90, 66, 102, 34, 102], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0092", "k": "s", "p": [50, 90], "m": "ddoor", "w": 20, "r": 0, "o": 1 }, { "id": "smp0093", "k": "s", "p": [0, 70], "m": "door", "w": 10, "r": 90, "o": 1 }, { "id": "smp0094", "k": "s", "p": [16, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0095", "k": "s", "p": [84, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0096", "k": "s", "p": [0, 16], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0097", "k": "s", "p": [58, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0098", "k": "s", "p": [20, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0099", "k": "s", "p": [8, 8], "m": "anvil", "w": 10, "r": 0, "o": 1 }, { "id": "smp0100", "k": "s", "p": [32, 8], "m": "gear", "w": 10, "r": 0, "o": 1 }, { "id": "smp0101", "k": "s", "p": [20, 32], "m": "table", "w": 17, "r": 0, "o": 1 }, { "id": "smp0102", "k": "s", "p": [7, 32], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0103", "k": "s", "p": [60, 31], "m": "table", "w": 20, "r": 0, "o": 1 }, { "id": "smp0104", "k": "s", "p": [51, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0105", "k": "s", "p": [69, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0106", "k": "s", "p": [86, 6], "m": "hearth", "w": 11, "r": 0, "o": 1 }, { "id": "smp0107", "k": "s", "p": [96, 16], "m": "barrel", "w": 6, "r": 0, "o": 1 }, { "id": "smp0108", "k": "s", "p": [6, 82], "m": "hearth", "w": 11, "r": 270, "o": 1 }, { "id": "smp0109", "k": "s", "p": [31, 58], "m": "round", "w": 14, "r": 0, "o": 1 }, { "id": "smp0110", "k": "s", "p": [96, 59], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0111", "k": "s", "p": [96, 76], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0112", "k": "s", "p": [70, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0113", "k": "s", "p": [70, 82], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0114", "k": "s", "p": [50, 76], "m": "rug", "w": 17, "r": 90, "o": 1 }, { "id": "smp0115", "k": "s", "p": [107, 12], "m": "bush", "w": 8, "r": 30, "o": 1 }, { "id": "smp0116", "k": "s", "p": [114, 22], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0117", "k": "s", "p": [106, 66], "m": "mushroom", "w": 7, "r": 0, "o": 1 }, { "id": "smp0118", "k": "s", "p": [114, 72], "m": "flower", "w": 6, "r": 40, "o": 1 }, { "id": "smp0119", "k": "s", "p": [120, 20], "m": "window", "w": 14, "r": 90, "o": 1 }, { "id": "smp0120", "k": "s", "p": [120, 60], "m": "window", "w": 14, "r": 90, "o": 1 }, { "id": "smp0121", "k": "s", "p": [-64, 10], "m": "bush", "w": 7, "r": 0, "o": 1 }, { "id": "smp0122", "k": "s", "p": [-52, 10], "m": "bush", "w": 7, "r": 60, "o": 1 }, { "id": "smp0123", "k": "s", "p": [-40, 10], "m": "bush", "w": 7, "r": 120, "o": 1 }, { "id": "smp0124", "k": "s", "p": [-64, 38], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0125", "k": "s", "p": [-52, 38], "m": "flower", "w": 6, "r": 30, "o": 1 }, { "id": "smp0126", "k": "s", "p": [-40, 38], "m": "flower", "w": 6, "r": 60, "o": 1 }, { "id": "smp0201", "k": "c", "m": "grass", "p": [3, -7, 6, -6, -6, 21, -10, -5, 27, 21, -5, 1, -11, -4, 28, 20, -4, 2, -11, -3, 28, 20, -3, 2, -11, -2, 28, 20, -2, 2, -11, -1, 28, 20, -1, 2, -12, 0, 29, 20, 0, 2, -12, 1, 29, 20, 1, 2, -12, 2, 29, 20, 2, 2, -12, 3, 28, 20, 3, 2, -13, 4, 29, 20, 4, 2, -13, 5, 29, 20, 5, 2, -13, 6, 8, 0, 6, 16, 19, 6, 3, -13, 7, 29, 19, 7, 3, -13, 8, 29, 19, 8, 3, -14, 9, 18, 6, 9, 10, 19, 9, 3, -14, 10, 18, 6, 10, 10, 19, 10, 3, -14, 11, 18, 6, 11, 10, 19, 11, 3, -14, 12, 18, -14, 13, 18, -16, 14, 20, 6, 14, 10, 20, 14, 2, -16, 15, 20, 6, 15, 10, 20, 15, 2, -16, 16, 20, 6, 16, 11, 20, 16, 2, -18, 17, 22, 6, 17, 11, 20, 17, 2, -18, 18, 22, 6, 18, 11, 20, 18, 2, -18, 19, 22, 6, 19, 11, 20, 19, 2], "o": 0 }, { "id": "smp0202", "k": "c", "m": "forest", "p": [-18, -12, 37, -18, -11, 37, -18, -10, 37, -18, -9, 37, -18, -8, 36, -18, -7, 21, 9, -7, 8, -18, -6, 12, 15, -6, 2, -18, -5, 8, -18, -4, 7, -18, -3, 7, -18, -2, 7, -18, -1, 7, -18, 0, 6, -18, 1, 6, -18, 2, 6, -18, 3, 6, -18, 4, 5, -18, 5, 5, -18, 6, 5, -18, 7, 5, -18, 8, 5, -18, 9, 4, -18, 10, 4, -18, 11, 4, -18, 12, 4, -18, 13, 4, -18, 14, 2, -18, 15, 2, -18, 16, 2], "o": 0 }, { "id": "smp0203", "k": "c", "m": "water", "p": [19, -12, 3, 19, -11, 3, 19, -10, 3, 19, -9, 3, 18, -8, 4, 17, -7, 5, 17, -6, 5, 17, -5, 4, 17, -4, 3, 17, -3, 3, 17, -2, 3, 17, -1, 3, 17, 0, 3, 17, 1, 3, 17, 2, 3, 16, 3, 4, 16, 4, 4, 16, 5, 4, 16, 6, 3, 16, 7, 3, 16, 8, 3, 16, 9, 3, 16, 10, 3, 16, 11, 3, 16, 14, 4, 16, 15, 4, 17, 16, 3, 17, 17, 3, 17, 18, 3, 17, 19, 3], "o": 0 }, { "id": "smp0204", "k": "c", "m": "road", "p": [-5, 6, 5, 4, 9, 2, 4, 10, 2, 4, 11, 2, 4, 12, 18, 4, 13, 18, 4, 14, 2, 4, 15, 2, 4, 16, 2, 4, 17, 2, 4, 18, 2, 4, 19, 2], "o": 0 }, { "id": "b2eaiutfza", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "e836cywb7a", "k": "s", "p": [65, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "95prnaxhj3", "k": "s", "p": [40, 65], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "ujnxvzx49x", "k": "s", "p": [60, 65], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "ytw2mehin9", "k": "s", "p": [100, 45], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "bry8yiyavg", "k": "s", "p": [80, 15], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }], "fr": [-18, -12, 22, 20] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": [], "stairs": ["9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0127", "k": "l", "p": [0, 0, 100, 0, 100, 50, 0, 50], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0128", "k": "l", "p": [0, 50, 0, 90, 100, 90, 100, 50], "m": "fence", "f": "stone" }, { "id": "smp0129", "k": "s", "p": [40, 50], "m": "slide", "w": 20, "r": 0, "o": 1 }, { "id": "smp0130", "k": "s", "p": [10, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0131", "k": "s", "p": [60, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0132", "k": "s", "p": [0, 30], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0133", "k": "s", "p": [80, 50], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0134", "k": "s", "p": [9, 84], "m": "chimney", "w": 9, "r": 0, "o": 1 }, { "id": "smp0135", "k": "s", "p": [8, 10], "m": "bed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0136", "k": "s", "p": [58, 10], "m": "bed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0137", "k": "s", "p": [34, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0138", "k": "s", "p": [44, 5], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0139", "k": "s", "p": [5, 41], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0140", "k": "s", "p": [24, 39], "m": "round", "w": 12, "r": 0, "o": 1 }, { "id": "smp0141", "k": "s", "p": [24, 39], "m": "rug", "w": 20, "r": 0, "o": 1 }, { "id": "smp0142", "k": "s", "p": [64, 46], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0143", "k": "s", "p": [94, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0144", "k": "s", "p": [38, 32], "m": "lamp", "w": 7, "r": 0, "o": 1 }, { "id": "smp0145", "k": "s", "p": [74, 70], "m": "round", "w": 15, "r": 0, "o": 1 }, { "id": "smp0146", "k": "s", "p": [8, 58], "m": "bush", "w": 8, "r": 0, "o": 1 }, { "id": "smp0147", "k": "s", "p": [93, 84], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0148", "k": "s", "p": [93, 76], "m": "flower", "w": 6, "r": 40, "o": 1 }, { "id": "smp0149", "k": "s", "p": [93, 68], "m": "flower", "w": 6, "r": 80, "o": 1 }, { "id": "smp0150", "k": "s", "p": [34, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0151", "k": "s", "p": [48, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0152", "k": "t", "p": [24, 28], "w": 5, "t": "มุมอ่านหนังสือ", "o": 1 }, { "id": "smp0153", "k": "t", "p": [50, 84], "w": 6, "t": "ระเบียงหิน", "o": 1 }, { "id": "nqzcpzn3yw", "k": "s", "p": [15, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "c8a48aijjk", "k": "s", "p": [55, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }] }], "basics": [{ "born": 17946612e5, "id": "smp0191", "o": "4u3hz8wyyf", "type": "dining", "name": "", "size": "roomy", "free": "roomy", "note": "โต๊ะยาวตัวเดียวที่นั่งได้ครบทั้งบ้าน", "f": "c52wreeas5", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"] }, { "born": 17977716e5, "id": "smp0192", "o": "4u3hz8wyyf", "type": "kitchen", "name": "", "size": "cramped", "free": "", "note": "", "f": "c52wreeas5", "cells": ["8,0", "9,0", "8,1", "9,1"] }, { "born": 17977716e5, "id": "smp0193", "o": "4u3hz8wyyf", "type": "parlor", "name": "", "size": "roomy", "free": "", "note": "เตาผิงหินของเดิมจากสมัยคนงานตัดไม้", "f": "c52wreeas5", "cells": ["0,5", "1,5", "2,5", "3,5", "0,6", "1,6", "2,6", "3,6", "0,7", "1,7", "2,7", "3,7", "0,8", "1,8", "2,8", "3,8"] }, { "born": 17946612e5, "id": "smp0194", "o": "4u3hz8wyyf", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "free": "cramped", "note": "", "f": "smpfloor2", "cells": ["0,0", "1,0", "0,1", "1,1"] }, { "born": 17977716e5, "id": "smp0195", "o": "4u3hz8wyyf", "type": "bedroom", "name": "ห้องรับรอง", "size": "cramped", "free": "", "note": "", "f": "smpfloor2", "cells": ["5,0", "6,0", "5,1", "6,1"] }, { "born": 17977716e5, "id": "smp0196", "o": "4u3hz8wyyf", "type": "storage", "name": "ห้องเก็บของ", "size": "cramped", "free": "", "note": "", "f": "smpbase1", "cells": ["4,2", "5,2", "4,3", "5,3"] }], "specials": [{ "id": "smp0184", "o": "4u3hz8wyyf", "key": "workshop", "vast": false, "name": "", "opt": ["Carpenter's Tools", "Woodcarver's Tools", "Leatherworker's Tools", "Weaver's Tools", "Tinker's Tools", "Glassblower's Tools"], "crew": [{ "id": "smp0181", "name": "Bram", "role": "หัวหน้าช่าง", "note": "ช่างไม้ที่เคยทำงานกับทีมตัดไม้ชุดเดิมของบ้านหลังนี้ รู้ว่าเสาต้นไหนแข็งแรงจริง", "img": "" }, { "id": "smp0182", "name": "Odette", "role": "ช่างหนัง", "note": "พูดน้อย วัดทุกอย่างสามครั้งก่อนตัด", "img": "" }, { "id": "smp0183", "name": "Finch", "role": "ลูกมือ", "note": "อายุน้อยที่สุดในบ้าน แอบทำของเล่นไม้ไว้ใต้โต๊ะทำงาน", "img": "" }], "note": "ห้องที่เสียงดังที่สุดในบ้าน ทุกคนตกลงกันว่าห้ามใช้ค้อนก่อนเก้าโมงเช้า", "haunted": false, "roll": "", "f": "c52wreeas5", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"], "born": 17946612e5, "shut": 0 }, { "id": "smp0186", "o": "4u3hz8wyyf", "key": "library", "vast": false, "name": "", "opt": [], "crew": [{ "id": "smp0185", "name": "Isolde", "role": "บรรณารักษ์", "note": "จดชื่อทุกคนที่ยืมหนังสือ แม้จะเป็นเจ้าของบ้าน", "img": "" }], "note": "หนังสือครึ่งหนึ่งเป็นบันทึกพืชและสัตว์ในป่า อีกครึ่งเป็นนิยายที่ Isolde ไม่ยอมรับว่าเป็นของตัวเอง", "haunted": false, "roll": "", "f": "c52wreeas5", "cells": ["6,5", "7,5", "8,5", "9,5", "6,6", "7,6", "8,6", "9,6", "6,7", "7,7", "8,7", "9,7", "6,8", "7,8", "8,8", "9,8"], "born": 17946612e5, "shut": 0 }, { "id": "smp0188", "o": "4u3hz8wyyf", "key": "greenhouse", "vast": false, "name": "", "opt": [], "crew": [{ "id": "smp0187", "name": "Tansy", "role": "คนดูแลเรือนกระจก", "note": "คุยกับต้นไม้ และยืนยันว่าต้นไม้ตอบ", "img": "" }], "note": "ต้นไม้วิเศษอยู่สุดทางเดิน ผลสุกทุกเช้าก่อนแดดส่องถึง", "haunted": false, "roll": "", "f": "c52wreeas5", "cells": ["10,0", "11,0", "10,1", "11,1", "10,2", "11,2", "10,3", "11,3", "10,4", "11,4", "10,5", "11,5", "10,6", "11,6", "10,7", "11,7"], "born": 17964756e5, "shut": 0 }, { "id": "smp0190", "o": "4u3hz8wyyf", "key": "garden", "vast": false, "name": "แปลงสมุนไพร", "opt": ["สมุนไพร"], "crew": [{ "id": "smp0189", "name": "Tobin", "role": "คนสวน", "note": "ทำสงครามกับกวางมาสองฤดูแล้ว คะแนนยังเสมอ", "img": "" }], "note": "อยู่ในรั้วไม้ข้างบ้าน กวางยังแอบเข้ามากินเป็นประจำ", "haunted": false, "roll": "", "f": "c52wreeas5", "cells": ["-7,0", "-6,0", "-5,0", "-4,0", "-7,1", "-6,1", "-5,1", "-4,1", "-7,2", "-6,2", "-5,2", "-4,2", "-7,3", "-6,3", "-5,3", "-4,3"], "born": 17964756e5, "shut": 0 }], "walls": [], "defenders": [], "log": [{ "id": "smpbuild1", "o": "4u3hz8wyyf", "ts": 17977716e5, "dt": 0, "gp": 2500, "free": 45, "rooms": { "smp0192": { "n": "Kitchen", "l": [3], "t": 0, "g": 500 }, "smp0193": { "n": "Parlor", "l": [4], "t": 0, "g": 1e3 }, "smp0195": { "n": "ห้องรับรอง", "l": [5], "t": 0, "g": 500 }, "smp0196": { "n": "ห้องเก็บของ", "l": [6], "t": 0, "g": 500 } }, "kind": "build", "text": "🔨 **ก่อสร้าง: บ้านเงาเอล์ม**\nMaren Holloway (Level 9)\n\n- สร้าง Kitchen (Cramped): 500 GP, 20 วัน\n- สร้าง Parlor (Roomy): 1,000 GP, 45 วัน\n- สร้าง ห้องรับรอง (Cramped): 500 GP, 20 วัน\n- สร้าง ห้องเก็บของ (Cramped): 500 GP, 20 วัน\n\n-# Basic Facility สร้างพร้อมกัน นับเวลาตามห้องที่นานที่สุด รวม 45 วัน\nจ่าย **2,500 GP** / ใช้ **0 DT** (ใช้เวลาก่อสร้างฟรี 45 วัน)" }, { "id": "smpturn1", "o": "4u3hz8wyyf", "ts": 1797948e6, "dt": 14, "gp": 47, "free": 0, "kind": "turn", "text": "🏡 **Bastion turn: บ้านเงาเอล์ม**\nMaren Holloway (Level 9)\n\nใช้ 2 turn = **14 DT** / จ่าย **47 GP**\n\n**Workshop** Craft: อุปกรณ์ (Longbow, ราคาของ (GP): 50)\n-# 1 turn · จ่าย 25 GP\n**Workshop** Craft: อุปกรณ์ (Studded Leather Armor, ราคาของ (GP): 45)\n-# 1 turn · จ่าย 22 GP\n**แปลงสมุนไพร** Harvest: เก็บผลผลิต\n-# 1 turn · สมุนไพร: สมุนไพรพอทำ Healer's Kit 10 ชุด หรือ Potion of Healing 1 ขวด\n**แปลงสมุนไพร** Harvest: เก็บผลผลิต\n-# 1 turn · สมุนไพร: สมุนไพรพอทำ Healer's Kit 10 ชุด หรือ Potion of Healing 1 ขวด\n**Greenhouse** Harvest: สมุนไพรรักษา\n-# 1 turn\n**Library** Research: ค้นคว้าหัวข้อ (หัวข้อ: ประวัติของ Elmshade Wood)\n-# 1 turn · รอ DM", "rooms": { "smp0184": { "n": "Workshop", "l": [5, 6, 7, 8], "t": 2, "g": 47 }, "smp0190": { "n": "แปลงสมุนไพร", "l": [9, 10, 11, 12], "t": 2, "g": 0 }, "smp0188": { "n": "Greenhouse", "l": [13, 14], "t": 1, "g": 0 }, "smp0186": { "n": "Library", "l": [15, 16], "t": 1, "g": 0 } } }], "revs": { "floors": 1, "m:4u3hz8wyyf": 2 }, "pv": 2, "thread": "", "post": {}, "created": 17946612e5, "updated": 1797948e6 }, "growth": [{ "n": 1, "ts": 17946612e5, "meta": { "fr": [-18, -12, 22, 20], "fl": 2, "lv": [["Maren Holloway", 5]], "wall": 0, "rooms": [["smp0184", "Workshop", "roomy", 16], ["smp0186", "Library", "roomy", 16], ["smp0191", "Dining Room", "roomy", 16], ["smp0194", "ห้อง Maren", "cramped", 4]] }, "data": { "kind": "land", "floors": [{ "id": "c52wreeas5", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "4,5", "5,5", "4,6", "5,6", "4,7", "5,7", "4,8", "5,8"], "stairs": ["9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0069", "k": "l", "p": [156, 110, 198, 110, 198, 136, 156, 136], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0071", "k": "s", "p": [136, 94], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-30, 136], "m": "fire", "w": 15, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-48, 130], "m": "rock", "w": 10, "r": 40, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-13, 132], "m": "rock", "w": 9, "r": 110, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-32, 154], "m": "rock", "w": 9, "r": 200, "o": 0 }, { "id": "smp0076", "k": "s", "p": [154, 32], "m": "rock", "w": 12, "r": 20, "o": 0 }, { "id": "smp0077", "k": "s", "p": [163, 74], "m": "rock", "w": 9, "r": 80, "o": 0 }, { "id": "smp0078", "k": "s", "p": [206, 10], "m": "rock", "w": 14, "r": 150, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-124, -86], "m": "crystal", "w": 13, "r": 0, "o": 0 }, { "id": "smp0080", "k": "s", "p": [36, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [66, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [183, 73], "m": "boat", "w": 26, "r": 82, "o": 0 }, { "id": "smp0083", "k": "s", "p": [127, 12], "m": "crate", "w": 9, "r": 10, "o": 0 }, { "id": "smp0084", "k": "s", "p": [128, 24], "m": "barrel", "w": 8, "r": 0, "o": 0 }, { "id": "smp0085", "k": "t", "p": [-60, -96], "w": 15, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0086", "k": "t", "p": [204, 90], "w": 9, "t": "ลำธาร", "o": 0 }, { "id": "smp0087", "k": "t", "p": [84, 184], "w": 9, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0088", "k": "t", "p": [-142, -38], "w": 8, "t": "ทางลับจากถ้ำ", "o": 0 }, { "id": "smp0089", "k": "s", "p": [-142, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-135, 75], "m": "tree", "w": 20, "r": 75, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-119, 53], "m": "tree", "w": 20, "r": 270, "o": 0 }, { "id": "smp0003", "k": "s", "p": [-110, 36], "m": "tree", "w": 23, "r": 228, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-101, 16], "m": "tree", "w": 20, "r": 254, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-94, -3], "m": "tree", "w": 23, "r": 168, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-90, 3], "m": "tree", "w": 18, "r": 184, "o": 0 }, { "id": "smp0007", "k": "s", "p": [-86, -16], "m": "tree", "w": 23, "r": 207, "o": 0 }, { "id": "smp0008", "k": "s", "p": [-81, -32], "m": "tree", "w": 20, "r": 120, "o": 0 }, { "id": "smp0009", "k": "s", "p": [-81, -42], "m": "tree", "w": 18, "r": 107, "o": 0 }, { "id": "smp0010", "k": "s", "p": [-67, -47], "m": "tree", "w": 26, "r": 200, "o": 0 }, { "id": "smp0011", "k": "s", "p": [-46, -45], "m": "tree", "w": 17, "r": 98, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-29, -54], "m": "tree", "w": 21, "r": 69, "o": 0 }, { "id": "smp0013", "k": "s", "p": [-16, -61], "m": "tree", "w": 20, "r": 123, "o": 0 }, { "id": "smp0014", "k": "s", "p": [1, -50], "m": "tree", "w": 22, "r": 59, "o": 0 }, { "id": "smp0015", "k": "s", "p": [17, -56], "m": "tree", "w": 20, "r": 152, "o": 0 }, { "id": "smp0016", "k": "s", "p": [35, -53], "m": "tree", "w": 23, "r": 83, "o": 0 }, { "id": "smp0017", "k": "s", "p": [60, -53], "m": "tree", "w": 25, "r": 228, "o": 0 }, { "id": "smp0018", "k": "s", "p": [61, -52], "m": "tree", "w": 22, "r": 248, "o": 0 }, { "id": "smp0019", "k": "s", "p": [84, -54], "m": "tree", "w": 23, "r": 90, "o": 0 }, { "id": "smp0020", "k": "s", "p": [99, -56], "m": "tree", "w": 20, "r": 140, "o": 0 }, { "id": "smp0021", "k": "s", "p": [120, -51], "m": "tree", "w": 18, "r": 294, "o": 0 }, { "id": "smp0022", "k": "s", "p": [125, -57], "m": "tree", "w": 18, "r": 28, "o": 0 }, { "id": "smp0023", "k": "s", "p": [154, -54], "m": "tree", "w": 23, "r": 51, "o": 0 }, { "id": "smp0024", "k": "s", "p": [166, -45], "m": "tree", "w": 18, "r": 331, "o": 0 }, { "id": "smp0025", "k": "s", "p": [-141, 114], "m": "pine", "w": 22, "r": 326, "o": 0 }, { "id": "smp0026", "k": "s", "p": [-137, 84], "m": "pine", "w": 14, "r": 89, "o": 0 }, { "id": "smp0027", "k": "s", "p": [-139, 58], "m": "pine", "w": 19, "r": 83, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-127, 40], "m": "pine", "w": 20, "r": 85, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-122, 22], "m": "pine", "w": 17, "r": 321, "o": 0 }, { "id": "smp0030", "k": "s", "p": [-126, 1], "m": "pine", "w": 14, "r": 328, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-116, -18], "m": "pine", "w": 15, "r": 324, "o": 0 }, { "id": "smp0032", "k": "s", "p": [-117, -41], "m": "pine", "w": 19, "r": 244, "o": 0 }, { "id": "smp0033", "k": "s", "p": [-115, -58], "m": "pine", "w": 16, "r": 203, "o": 0 }, { "id": "smp0034", "k": "s", "p": [-94, -58], "m": "pine", "w": 20, "r": 257, "o": 0 }, { "id": "smp0035", "k": "s", "p": [-66, -73], "m": "pine", "w": 15, "r": 330, "o": 0 }, { "id": "smp0036", "k": "s", "p": [-47, -72], "m": "pine", "w": 22, "r": 13, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-16, -76], "m": "pine", "w": 22, "r": 343, "o": 0 }, { "id": "smp0038", "k": "s", "p": [7, -81], "m": "pine", "w": 16, "r": 261, "o": 0 }, { "id": "smp0039", "k": "s", "p": [32, -82], "m": "pine", "w": 16, "r": 145, "o": 0 }, { "id": "smp0040", "k": "s", "p": [56, -81], "m": "pine", "w": 17, "r": 223, "o": 0 }, { "id": "smp0041", "k": "s", "p": [79, -84], "m": "pine", "w": 20, "r": 152, "o": 0 }, { "id": "smp0042", "k": "s", "p": [77, -84], "m": "pine", "w": 22, "r": 357, "o": 0 }, { "id": "smp0043", "k": "s", "p": [105, -76], "m": "pine", "w": 22, "r": 71, "o": 0 }, { "id": "smp0044", "k": "s", "p": [129, -83], "m": "pine", "w": 18, "r": 200, "o": 0 }, { "id": "smp0045", "k": "s", "p": [155, -72], "m": "pine", "w": 18, "r": 67, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-111, 116], "m": "bush", "w": 11, "r": 187, "o": 0 }, { "id": "smp0047", "k": "s", "p": [-103, 98], "m": "bush", "w": 11, "r": 130, "o": 0 }, { "id": "smp0048", "k": "s", "p": [-94, 71], "m": "bush", "w": 9, "r": 195, "o": 0 }, { "id": "smp0049", "k": "s", "p": [-95, 62], "m": "bush", "w": 9, "r": 84, "o": 0 }, { "id": "smp0050", "k": "s", "p": [-86, 37], "m": "bush", "w": 8, "r": 278, "o": 0 }, { "id": "smp0052", "k": "s", "p": [-73, -13], "m": "bush", "w": 11, "r": 216, "o": 0 }, { "id": "smp0053", "k": "s", "p": [-38, -32], "m": "bush", "w": 7, "r": 48, "o": 0 }, { "id": "smp0054", "k": "s", "p": [-18, -40], "m": "bush", "w": 8, "r": 3, "o": 0 }, { "id": "smp0055", "k": "s", "p": [15, -30], "m": "bush", "w": 8, "r": 48, "o": 0 }, { "id": "smp0056", "k": "s", "p": [37, -32], "m": "bush", "w": 8, "r": 164, "o": 0 }, { "id": "smp0057", "k": "s", "p": [72, -36], "m": "bush", "w": 10, "r": 278, "o": 0 }, { "id": "smp0058", "k": "s", "p": [93, -37], "m": "bush", "w": 7, "r": 82, "o": 0 }, { "id": "smp0059", "k": "s", "p": [-9, 108], "m": "flower", "w": 5, "r": 333, "o": 0 }, { "id": "smp0060", "k": "s", "p": [-3, 99], "m": "flower", "w": 5, "r": 216, "o": 0 }, { "id": "smp0061", "k": "s", "p": [2, 98], "m": "flower", "w": 5, "r": 232, "o": 0 }, { "id": "smp0062", "k": "s", "p": [16, 103], "m": "flower", "w": 7, "r": 27, "o": 0 }, { "id": "smp0063", "k": "s", "p": [23, 101], "m": "flower", "w": 4, "r": 2, "o": 0 }, { "id": "smp0064", "k": "s", "p": [68, 99], "m": "flower", "w": 5, "r": 332, "o": 0 }, { "id": "smp0065", "k": "s", "p": [81, 106], "m": "flower", "w": 5, "r": 307, "o": 0 }, { "id": "smp0066", "k": "s", "p": [92, 106], "m": "flower", "w": 6, "r": 205, "o": 0 }, { "id": "smp0067", "k": "s", "p": [94, 102], "m": "flower", "w": 6, "r": 178, "o": 0 }, { "id": "smp0068", "k": "s", "p": [106, 105], "m": "flower", "w": 6, "r": 227, "o": 0 }, { "id": "smp0090", "k": "l", "p": [0, 0, 100, 0, 100, 90, 0, 90], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0091", "k": "l", "p": [34, 90, 66, 90, 66, 102, 34, 102], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0092", "k": "s", "p": [50, 90], "m": "ddoor", "w": 20, "r": 0, "o": 1 }, { "id": "smp0093", "k": "s", "p": [0, 70], "m": "door", "w": 10, "r": 90, "o": 1 }, { "id": "smp0094", "k": "s", "p": [16, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0095", "k": "s", "p": [84, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0096", "k": "s", "p": [0, 16], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0097", "k": "s", "p": [58, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0098", "k": "s", "p": [20, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0099", "k": "s", "p": [8, 8], "m": "anvil", "w": 10, "r": 0, "o": 1 }, { "id": "smp0100", "k": "s", "p": [32, 8], "m": "gear", "w": 10, "r": 0, "o": 1 }, { "id": "smp0101", "k": "s", "p": [20, 32], "m": "table", "w": 17, "r": 0, "o": 1 }, { "id": "smp0102", "k": "s", "p": [7, 32], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0103", "k": "s", "p": [60, 31], "m": "table", "w": 20, "r": 0, "o": 1 }, { "id": "smp0104", "k": "s", "p": [51, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0105", "k": "s", "p": [69, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0110", "k": "s", "p": [96, 59], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0111", "k": "s", "p": [96, 76], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0112", "k": "s", "p": [70, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0113", "k": "s", "p": [70, 82], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0114", "k": "s", "p": [50, 76], "m": "rug", "w": 17, "r": 90, "o": 1 }, { "id": "smp0201", "k": "c", "m": "grass", "p": [3, -7, 6, -6, -6, 21, -10, -5, 27, 21, -5, 1, -11, -4, 28, 20, -4, 2, -11, -3, 28, 20, -3, 2, -11, -2, 28, 20, -2, 2, -11, -1, 28, 20, -1, 2, -12, 0, 29, 20, 0, 2, -12, 1, 29, 20, 1, 2, -12, 2, 29, 20, 2, 2, -12, 3, 28, 20, 3, 2, -13, 4, 29, 20, 4, 2, -13, 5, 29, 20, 5, 2, -13, 6, 8, 0, 6, 16, 19, 6, 3, -13, 7, 29, 19, 7, 3, -13, 8, 29, 19, 8, 3, -14, 9, 18, 6, 9, 10, 19, 9, 3, -14, 10, 18, 6, 10, 10, 19, 10, 3, -14, 11, 18, 6, 11, 10, 19, 11, 3, -14, 12, 18, -14, 13, 18, -16, 14, 20, 6, 14, 10, 20, 14, 2, -16, 15, 20, 6, 15, 10, 20, 15, 2, -16, 16, 20, 6, 16, 11, 20, 16, 2, -18, 17, 22, 6, 17, 11, 20, 17, 2, -18, 18, 22, 6, 18, 11, 20, 18, 2, -18, 19, 22, 6, 19, 11, 20, 19, 2], "o": 0 }, { "id": "smp0202", "k": "c", "m": "forest", "p": [-18, -12, 37, -18, -11, 37, -18, -10, 37, -18, -9, 37, -18, -8, 36, -18, -7, 21, 9, -7, 8, -18, -6, 12, 15, -6, 2, -18, -5, 8, -18, -4, 7, -18, -3, 7, -18, -2, 7, -18, -1, 7, -18, 0, 6, -18, 1, 6, -18, 2, 6, -18, 3, 6, -18, 4, 5, -18, 5, 5, -18, 6, 5, -18, 7, 5, -18, 8, 5, -18, 9, 4, -18, 10, 4, -18, 11, 4, -18, 12, 4, -18, 13, 4, -18, 14, 2, -18, 15, 2, -18, 16, 2], "o": 0 }, { "id": "smp0203", "k": "c", "m": "water", "p": [19, -12, 3, 19, -11, 3, 19, -10, 3, 19, -9, 3, 18, -8, 4, 17, -7, 5, 17, -6, 5, 17, -5, 4, 17, -4, 3, 17, -3, 3, 17, -2, 3, 17, -1, 3, 17, 0, 3, 17, 1, 3, 17, 2, 3, 16, 3, 4, 16, 4, 4, 16, 5, 4, 16, 6, 3, 16, 7, 3, 16, 8, 3, 16, 9, 3, 16, 10, 3, 16, 11, 3, 16, 14, 4, 16, 15, 4, 17, 16, 3, 17, 17, 3, 17, 18, 3, 17, 19, 3], "o": 0 }, { "id": "smp0204", "k": "c", "m": "road", "p": [-5, 6, 5, 4, 9, 2, 4, 10, 2, 4, 11, 2, 4, 12, 18, 4, 13, 18, 4, 14, 2, 4, 15, 2, 4, 16, 2, 4, 17, 2, 4, 18, 2, 4, 19, 2], "o": 0 }, { "id": "b2eaiutfza", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "e836cywb7a", "k": "s", "p": [65, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "ujnxvzx49x", "k": "s", "p": [60, 65], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }], "fr": [-18, -12, 22, 20] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": [], "stairs": ["9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0127", "k": "l", "p": [0, 0, 100, 0, 100, 50, 0, 50], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0128", "k": "l", "p": [0, 50, 0, 90, 100, 90, 100, 50], "m": "fence", "f": "stone" }, { "id": "smp0129", "k": "s", "p": [40, 50], "m": "slide", "w": 20, "r": 0, "o": 1 }, { "id": "smp0130", "k": "s", "p": [10, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0131", "k": "s", "p": [60, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0132", "k": "s", "p": [0, 30], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0133", "k": "s", "p": [80, 50], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0134", "k": "s", "p": [9, 84], "m": "chimney", "w": 9, "r": 0, "o": 1 }, { "id": "smp0135", "k": "s", "p": [8, 10], "m": "bed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0137", "k": "s", "p": [34, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0138", "k": "s", "p": [44, 5], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0139", "k": "s", "p": [5, 41], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0140", "k": "s", "p": [24, 39], "m": "round", "w": 12, "r": 0, "o": 1 }, { "id": "smp0141", "k": "s", "p": [24, 39], "m": "rug", "w": 20, "r": 0, "o": 1 }, { "id": "smp0142", "k": "s", "p": [64, 46], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0143", "k": "s", "p": [94, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0144", "k": "s", "p": [38, 32], "m": "lamp", "w": 7, "r": 0, "o": 1 }, { "id": "smp0145", "k": "s", "p": [74, 70], "m": "round", "w": 15, "r": 0, "o": 1 }, { "id": "smp0146", "k": "s", "p": [8, 58], "m": "bush", "w": 8, "r": 0, "o": 1 }, { "id": "smp0147", "k": "s", "p": [93, 84], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0148", "k": "s", "p": [93, 76], "m": "flower", "w": 6, "r": 40, "o": 1 }, { "id": "smp0149", "k": "s", "p": [93, 68], "m": "flower", "w": 6, "r": 80, "o": 1 }, { "id": "smp0150", "k": "s", "p": [34, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0151", "k": "s", "p": [48, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0152", "k": "t", "p": [24, 28], "w": 5, "t": "มุมอ่านหนังสือ", "o": 1 }, { "id": "smp0153", "k": "t", "p": [50, 84], "w": 6, "t": "ระเบียงหิน", "o": 1 }, { "id": "nqzcpzn3yw", "k": "s", "p": [15, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }] }], "walls": [], "members": [{ "id": "4u3hz8wyyf", "char": "Maren Holloway", "level": 5 }], "defenders": [], "basics": [{ "id": "smp0191", "o": "4u3hz8wyyf", "type": "dining", "name": "", "size": "roomy", "f": "c52wreeas5", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"] }, { "id": "smp0194", "o": "4u3hz8wyyf", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "f": "smpfloor2", "cells": ["0,0", "1,0", "0,1", "1,1"] }], "specials": [{ "id": "smp0184", "o": "4u3hz8wyyf", "key": "workshop", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"] }, { "id": "smp0186", "o": "4u3hz8wyyf", "key": "library", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["6,5", "7,5", "8,5", "9,5", "6,6", "7,6", "8,6", "9,6", "6,7", "7,7", "8,7", "9,7", "6,8", "7,8", "8,8", "9,8"] }] } }, { "n": 2, "ts": 17964756e5, "meta": { "fr": [-18, -12, 22, 20], "fl": 2, "lv": [["Maren Holloway", 9]], "wall": 0, "rooms": [["smp0184", "Workshop", "roomy", 16], ["smp0186", "Library", "roomy", 16], ["smp0188", "Greenhouse", "roomy", 16], ["smp0190", "แปลงสมุนไพร", "roomy", 16], ["smp0191", "Dining Room", "roomy", 16], ["smp0194", "ห้อง Maren", "cramped", 4]] }, "data": { "kind": "land", "floors": [{ "id": "c52wreeas5", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "4,5", "5,5", "4,6", "5,6", "4,7", "5,7", "4,8", "5,8"], "stairs": ["9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0069", "k": "l", "p": [156, 110, 198, 110, 198, 136, 156, 136], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0070", "k": "l", "p": [-36, 56, -20, 56, -20, -6, -76, -6, -76, 56, -54, 56], "m": "fence" }, { "id": "smp0071", "k": "s", "p": [136, 94], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-30, 136], "m": "fire", "w": 15, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-48, 130], "m": "rock", "w": 10, "r": 40, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-13, 132], "m": "rock", "w": 9, "r": 110, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-32, 154], "m": "rock", "w": 9, "r": 200, "o": 0 }, { "id": "smp0076", "k": "s", "p": [154, 32], "m": "rock", "w": 12, "r": 20, "o": 0 }, { "id": "smp0077", "k": "s", "p": [163, 74], "m": "rock", "w": 9, "r": 80, "o": 0 }, { "id": "smp0078", "k": "s", "p": [206, 10], "m": "rock", "w": 14, "r": 150, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-124, -86], "m": "crystal", "w": 13, "r": 0, "o": 0 }, { "id": "smp0080", "k": "s", "p": [36, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [66, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [183, 73], "m": "boat", "w": 26, "r": 82, "o": 0 }, { "id": "smp0083", "k": "s", "p": [127, 12], "m": "crate", "w": 9, "r": 10, "o": 0 }, { "id": "smp0084", "k": "s", "p": [128, 24], "m": "barrel", "w": 8, "r": 0, "o": 0 }, { "id": "smp0085", "k": "t", "p": [-60, -96], "w": 15, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0086", "k": "t", "p": [204, 90], "w": 9, "t": "ลำธาร", "o": 0 }, { "id": "smp0087", "k": "t", "p": [84, 184], "w": 9, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0088", "k": "t", "p": [-142, -38], "w": 8, "t": "ทางลับจากถ้ำ", "o": 0 }, { "id": "smp0089", "k": "s", "p": [-142, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-135, 75], "m": "tree", "w": 20, "r": 75, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-119, 53], "m": "tree", "w": 20, "r": 270, "o": 0 }, { "id": "smp0003", "k": "s", "p": [-110, 36], "m": "tree", "w": 23, "r": 228, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-101, 16], "m": "tree", "w": 20, "r": 254, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-94, -3], "m": "tree", "w": 23, "r": 168, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-90, 3], "m": "tree", "w": 18, "r": 184, "o": 0 }, { "id": "smp0007", "k": "s", "p": [-86, -16], "m": "tree", "w": 23, "r": 207, "o": 0 }, { "id": "smp0008", "k": "s", "p": [-81, -32], "m": "tree", "w": 20, "r": 120, "o": 0 }, { "id": "smp0009", "k": "s", "p": [-81, -42], "m": "tree", "w": 18, "r": 107, "o": 0 }, { "id": "smp0010", "k": "s", "p": [-67, -47], "m": "tree", "w": 26, "r": 200, "o": 0 }, { "id": "smp0011", "k": "s", "p": [-46, -45], "m": "tree", "w": 17, "r": 98, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-29, -54], "m": "tree", "w": 21, "r": 69, "o": 0 }, { "id": "smp0013", "k": "s", "p": [-16, -61], "m": "tree", "w": 20, "r": 123, "o": 0 }, { "id": "smp0014", "k": "s", "p": [1, -50], "m": "tree", "w": 22, "r": 59, "o": 0 }, { "id": "smp0015", "k": "s", "p": [17, -56], "m": "tree", "w": 20, "r": 152, "o": 0 }, { "id": "smp0016", "k": "s", "p": [35, -53], "m": "tree", "w": 23, "r": 83, "o": 0 }, { "id": "smp0017", "k": "s", "p": [60, -53], "m": "tree", "w": 25, "r": 228, "o": 0 }, { "id": "smp0018", "k": "s", "p": [61, -52], "m": "tree", "w": 22, "r": 248, "o": 0 }, { "id": "smp0019", "k": "s", "p": [84, -54], "m": "tree", "w": 23, "r": 90, "o": 0 }, { "id": "smp0020", "k": "s", "p": [99, -56], "m": "tree", "w": 20, "r": 140, "o": 0 }, { "id": "smp0021", "k": "s", "p": [120, -51], "m": "tree", "w": 18, "r": 294, "o": 0 }, { "id": "smp0022", "k": "s", "p": [125, -57], "m": "tree", "w": 18, "r": 28, "o": 0 }, { "id": "smp0023", "k": "s", "p": [154, -54], "m": "tree", "w": 23, "r": 51, "o": 0 }, { "id": "smp0024", "k": "s", "p": [166, -45], "m": "tree", "w": 18, "r": 331, "o": 0 }, { "id": "smp0025", "k": "s", "p": [-141, 114], "m": "pine", "w": 22, "r": 326, "o": 0 }, { "id": "smp0026", "k": "s", "p": [-137, 84], "m": "pine", "w": 14, "r": 89, "o": 0 }, { "id": "smp0027", "k": "s", "p": [-139, 58], "m": "pine", "w": 19, "r": 83, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-127, 40], "m": "pine", "w": 20, "r": 85, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-122, 22], "m": "pine", "w": 17, "r": 321, "o": 0 }, { "id": "smp0030", "k": "s", "p": [-126, 1], "m": "pine", "w": 14, "r": 328, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-116, -18], "m": "pine", "w": 15, "r": 324, "o": 0 }, { "id": "smp0032", "k": "s", "p": [-117, -41], "m": "pine", "w": 19, "r": 244, "o": 0 }, { "id": "smp0033", "k": "s", "p": [-115, -58], "m": "pine", "w": 16, "r": 203, "o": 0 }, { "id": "smp0034", "k": "s", "p": [-94, -58], "m": "pine", "w": 20, "r": 257, "o": 0 }, { "id": "smp0035", "k": "s", "p": [-66, -73], "m": "pine", "w": 15, "r": 330, "o": 0 }, { "id": "smp0036", "k": "s", "p": [-47, -72], "m": "pine", "w": 22, "r": 13, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-16, -76], "m": "pine", "w": 22, "r": 343, "o": 0 }, { "id": "smp0038", "k": "s", "p": [7, -81], "m": "pine", "w": 16, "r": 261, "o": 0 }, { "id": "smp0039", "k": "s", "p": [32, -82], "m": "pine", "w": 16, "r": 145, "o": 0 }, { "id": "smp0040", "k": "s", "p": [56, -81], "m": "pine", "w": 17, "r": 223, "o": 0 }, { "id": "smp0041", "k": "s", "p": [79, -84], "m": "pine", "w": 20, "r": 152, "o": 0 }, { "id": "smp0042", "k": "s", "p": [77, -84], "m": "pine", "w": 22, "r": 357, "o": 0 }, { "id": "smp0043", "k": "s", "p": [105, -76], "m": "pine", "w": 22, "r": 71, "o": 0 }, { "id": "smp0044", "k": "s", "p": [129, -83], "m": "pine", "w": 18, "r": 200, "o": 0 }, { "id": "smp0045", "k": "s", "p": [155, -72], "m": "pine", "w": 18, "r": 67, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-111, 116], "m": "bush", "w": 11, "r": 187, "o": 0 }, { "id": "smp0047", "k": "s", "p": [-103, 98], "m": "bush", "w": 11, "r": 130, "o": 0 }, { "id": "smp0048", "k": "s", "p": [-94, 71], "m": "bush", "w": 9, "r": 195, "o": 0 }, { "id": "smp0049", "k": "s", "p": [-95, 62], "m": "bush", "w": 9, "r": 84, "o": 0 }, { "id": "smp0050", "k": "s", "p": [-86, 37], "m": "bush", "w": 8, "r": 278, "o": 0 }, { "id": "smp0051", "k": "s", "p": [-79, 20], "m": "bush", "w": 12, "r": 245, "o": 0 }, { "id": "smp0052", "k": "s", "p": [-73, -13], "m": "bush", "w": 11, "r": 216, "o": 0 }, { "id": "smp0053", "k": "s", "p": [-38, -32], "m": "bush", "w": 7, "r": 48, "o": 0 }, { "id": "smp0054", "k": "s", "p": [-18, -40], "m": "bush", "w": 8, "r": 3, "o": 0 }, { "id": "smp0055", "k": "s", "p": [15, -30], "m": "bush", "w": 8, "r": 48, "o": 0 }, { "id": "smp0056", "k": "s", "p": [37, -32], "m": "bush", "w": 8, "r": 164, "o": 0 }, { "id": "smp0057", "k": "s", "p": [72, -36], "m": "bush", "w": 10, "r": 278, "o": 0 }, { "id": "smp0058", "k": "s", "p": [93, -37], "m": "bush", "w": 7, "r": 82, "o": 0 }, { "id": "smp0059", "k": "s", "p": [-9, 108], "m": "flower", "w": 5, "r": 333, "o": 0 }, { "id": "smp0060", "k": "s", "p": [-3, 99], "m": "flower", "w": 5, "r": 216, "o": 0 }, { "id": "smp0061", "k": "s", "p": [2, 98], "m": "flower", "w": 5, "r": 232, "o": 0 }, { "id": "smp0062", "k": "s", "p": [16, 103], "m": "flower", "w": 7, "r": 27, "o": 0 }, { "id": "smp0063", "k": "s", "p": [23, 101], "m": "flower", "w": 4, "r": 2, "o": 0 }, { "id": "smp0064", "k": "s", "p": [68, 99], "m": "flower", "w": 5, "r": 332, "o": 0 }, { "id": "smp0065", "k": "s", "p": [81, 106], "m": "flower", "w": 5, "r": 307, "o": 0 }, { "id": "smp0066", "k": "s", "p": [92, 106], "m": "flower", "w": 6, "r": 205, "o": 0 }, { "id": "smp0067", "k": "s", "p": [94, 102], "m": "flower", "w": 6, "r": 178, "o": 0 }, { "id": "smp0068", "k": "s", "p": [106, 105], "m": "flower", "w": 6, "r": 227, "o": 0 }, { "id": "smp0090", "k": "l", "p": [0, 0, 100, 0, 100, 90, 0, 90], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0091", "k": "l", "p": [34, 90, 66, 90, 66, 102, 34, 102], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0092", "k": "s", "p": [50, 90], "m": "ddoor", "w": 20, "r": 0, "o": 1 }, { "id": "smp0093", "k": "s", "p": [0, 70], "m": "door", "w": 10, "r": 90, "o": 1 }, { "id": "smp0094", "k": "s", "p": [16, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0095", "k": "s", "p": [84, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0096", "k": "s", "p": [0, 16], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0097", "k": "s", "p": [58, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0098", "k": "s", "p": [20, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0099", "k": "s", "p": [8, 8], "m": "anvil", "w": 10, "r": 0, "o": 1 }, { "id": "smp0100", "k": "s", "p": [32, 8], "m": "gear", "w": 10, "r": 0, "o": 1 }, { "id": "smp0101", "k": "s", "p": [20, 32], "m": "table", "w": 17, "r": 0, "o": 1 }, { "id": "smp0102", "k": "s", "p": [7, 32], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0103", "k": "s", "p": [60, 31], "m": "table", "w": 20, "r": 0, "o": 1 }, { "id": "smp0104", "k": "s", "p": [51, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0105", "k": "s", "p": [69, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0110", "k": "s", "p": [96, 59], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0111", "k": "s", "p": [96, 76], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0112", "k": "s", "p": [70, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0113", "k": "s", "p": [70, 82], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0114", "k": "s", "p": [50, 76], "m": "rug", "w": 17, "r": 90, "o": 1 }, { "id": "smp0115", "k": "s", "p": [107, 12], "m": "bush", "w": 8, "r": 30, "o": 1 }, { "id": "smp0116", "k": "s", "p": [114, 22], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0117", "k": "s", "p": [106, 66], "m": "mushroom", "w": 7, "r": 0, "o": 1 }, { "id": "smp0118", "k": "s", "p": [114, 72], "m": "flower", "w": 6, "r": 40, "o": 1 }, { "id": "smp0119", "k": "s", "p": [120, 20], "m": "window", "w": 14, "r": 90, "o": 1 }, { "id": "smp0120", "k": "s", "p": [120, 60], "m": "window", "w": 14, "r": 90, "o": 1 }, { "id": "smp0121", "k": "s", "p": [-64, 10], "m": "bush", "w": 7, "r": 0, "o": 1 }, { "id": "smp0122", "k": "s", "p": [-52, 10], "m": "bush", "w": 7, "r": 60, "o": 1 }, { "id": "smp0123", "k": "s", "p": [-40, 10], "m": "bush", "w": 7, "r": 120, "o": 1 }, { "id": "smp0124", "k": "s", "p": [-64, 38], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0125", "k": "s", "p": [-52, 38], "m": "flower", "w": 6, "r": 30, "o": 1 }, { "id": "smp0126", "k": "s", "p": [-40, 38], "m": "flower", "w": 6, "r": 60, "o": 1 }, { "id": "smp0201", "k": "c", "m": "grass", "p": [3, -7, 6, -6, -6, 21, -10, -5, 27, 21, -5, 1, -11, -4, 28, 20, -4, 2, -11, -3, 28, 20, -3, 2, -11, -2, 28, 20, -2, 2, -11, -1, 28, 20, -1, 2, -12, 0, 29, 20, 0, 2, -12, 1, 29, 20, 1, 2, -12, 2, 29, 20, 2, 2, -12, 3, 28, 20, 3, 2, -13, 4, 29, 20, 4, 2, -13, 5, 29, 20, 5, 2, -13, 6, 8, 0, 6, 16, 19, 6, 3, -13, 7, 29, 19, 7, 3, -13, 8, 29, 19, 8, 3, -14, 9, 18, 6, 9, 10, 19, 9, 3, -14, 10, 18, 6, 10, 10, 19, 10, 3, -14, 11, 18, 6, 11, 10, 19, 11, 3, -14, 12, 18, -14, 13, 18, -16, 14, 20, 6, 14, 10, 20, 14, 2, -16, 15, 20, 6, 15, 10, 20, 15, 2, -16, 16, 20, 6, 16, 11, 20, 16, 2, -18, 17, 22, 6, 17, 11, 20, 17, 2, -18, 18, 22, 6, 18, 11, 20, 18, 2, -18, 19, 22, 6, 19, 11, 20, 19, 2], "o": 0 }, { "id": "smp0202", "k": "c", "m": "forest", "p": [-18, -12, 37, -18, -11, 37, -18, -10, 37, -18, -9, 37, -18, -8, 36, -18, -7, 21, 9, -7, 8, -18, -6, 12, 15, -6, 2, -18, -5, 8, -18, -4, 7, -18, -3, 7, -18, -2, 7, -18, -1, 7, -18, 0, 6, -18, 1, 6, -18, 2, 6, -18, 3, 6, -18, 4, 5, -18, 5, 5, -18, 6, 5, -18, 7, 5, -18, 8, 5, -18, 9, 4, -18, 10, 4, -18, 11, 4, -18, 12, 4, -18, 13, 4, -18, 14, 2, -18, 15, 2, -18, 16, 2], "o": 0 }, { "id": "smp0203", "k": "c", "m": "water", "p": [19, -12, 3, 19, -11, 3, 19, -10, 3, 19, -9, 3, 18, -8, 4, 17, -7, 5, 17, -6, 5, 17, -5, 4, 17, -4, 3, 17, -3, 3, 17, -2, 3, 17, -1, 3, 17, 0, 3, 17, 1, 3, 17, 2, 3, 16, 3, 4, 16, 4, 4, 16, 5, 4, 16, 6, 3, 16, 7, 3, 16, 8, 3, 16, 9, 3, 16, 10, 3, 16, 11, 3, 16, 14, 4, 16, 15, 4, 17, 16, 3, 17, 17, 3, 17, 18, 3, 17, 19, 3], "o": 0 }, { "id": "smp0204", "k": "c", "m": "road", "p": [-5, 6, 5, 4, 9, 2, 4, 10, 2, 4, 11, 2, 4, 12, 18, 4, 13, 18, 4, 14, 2, 4, 15, 2, 4, 16, 2, 4, 17, 2, 4, 18, 2, 4, 19, 2], "o": 0 }, { "id": "b2eaiutfza", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "e836cywb7a", "k": "s", "p": [65, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "ujnxvzx49x", "k": "s", "p": [60, 65], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "ytw2mehin9", "k": "s", "p": [100, 45], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }], "fr": [-18, -12, 22, 20] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": [], "stairs": ["9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0127", "k": "l", "p": [0, 0, 100, 0, 100, 50, 0, 50], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0128", "k": "l", "p": [0, 50, 0, 90, 100, 90, 100, 50], "m": "fence", "f": "stone" }, { "id": "smp0129", "k": "s", "p": [40, 50], "m": "slide", "w": 20, "r": 0, "o": 1 }, { "id": "smp0130", "k": "s", "p": [10, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0131", "k": "s", "p": [60, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0132", "k": "s", "p": [0, 30], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0133", "k": "s", "p": [80, 50], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0134", "k": "s", "p": [9, 84], "m": "chimney", "w": 9, "r": 0, "o": 1 }, { "id": "smp0135", "k": "s", "p": [8, 10], "m": "bed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0137", "k": "s", "p": [34, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0138", "k": "s", "p": [44, 5], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0139", "k": "s", "p": [5, 41], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0140", "k": "s", "p": [24, 39], "m": "round", "w": 12, "r": 0, "o": 1 }, { "id": "smp0141", "k": "s", "p": [24, 39], "m": "rug", "w": 20, "r": 0, "o": 1 }, { "id": "smp0142", "k": "s", "p": [64, 46], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0143", "k": "s", "p": [94, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0144", "k": "s", "p": [38, 32], "m": "lamp", "w": 7, "r": 0, "o": 1 }, { "id": "smp0145", "k": "s", "p": [74, 70], "m": "round", "w": 15, "r": 0, "o": 1 }, { "id": "smp0146", "k": "s", "p": [8, 58], "m": "bush", "w": 8, "r": 0, "o": 1 }, { "id": "smp0147", "k": "s", "p": [93, 84], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0148", "k": "s", "p": [93, 76], "m": "flower", "w": 6, "r": 40, "o": 1 }, { "id": "smp0149", "k": "s", "p": [93, 68], "m": "flower", "w": 6, "r": 80, "o": 1 }, { "id": "smp0150", "k": "s", "p": [34, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0151", "k": "s", "p": [48, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0152", "k": "t", "p": [24, 28], "w": 5, "t": "มุมอ่านหนังสือ", "o": 1 }, { "id": "smp0153", "k": "t", "p": [50, 84], "w": 6, "t": "ระเบียงหิน", "o": 1 }, { "id": "nqzcpzn3yw", "k": "s", "p": [15, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }] }], "walls": [], "members": [{ "id": "4u3hz8wyyf", "char": "Maren Holloway", "level": 9 }], "defenders": [], "basics": [{ "id": "smp0191", "o": "4u3hz8wyyf", "type": "dining", "name": "", "size": "roomy", "f": "c52wreeas5", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"] }, { "id": "smp0194", "o": "4u3hz8wyyf", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "f": "smpfloor2", "cells": ["0,0", "1,0", "0,1", "1,1"] }], "specials": [{ "id": "smp0184", "o": "4u3hz8wyyf", "key": "workshop", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"] }, { "id": "smp0186", "o": "4u3hz8wyyf", "key": "library", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["6,5", "7,5", "8,5", "9,5", "6,6", "7,6", "8,6", "9,6", "6,7", "7,7", "8,7", "9,7", "6,8", "7,8", "8,8", "9,8"] }, { "id": "smp0188", "o": "4u3hz8wyyf", "key": "greenhouse", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["10,0", "11,0", "10,1", "11,1", "10,2", "11,2", "10,3", "11,3", "10,4", "11,4", "10,5", "11,5", "10,6", "11,6", "10,7", "11,7"] }, { "id": "smp0190", "o": "4u3hz8wyyf", "key": "garden", "vast": false, "name": "แปลงสมุนไพร", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["-7,0", "-6,0", "-5,0", "-4,0", "-7,1", "-6,1", "-5,1", "-4,1", "-7,2", "-6,2", "-5,2", "-4,2", "-7,3", "-6,3", "-5,3", "-4,3"] }] } }, { "n": 3, "ts": 17977716e5, "meta": { "fr": [-18, -12, 22, 20], "fl": 3, "lv": [["Maren Holloway", 9]], "wall": 0, "rooms": [["smp0184", "Workshop", "roomy", 16], ["smp0186", "Library", "roomy", 16], ["smp0188", "Greenhouse", "roomy", 16], ["smp0190", "แปลงสมุนไพร", "roomy", 16], ["smp0191", "Dining Room", "roomy", 16], ["smp0192", "Kitchen", "cramped", 4], ["smp0193", "Parlor", "roomy", 16], ["smp0194", "ห้อง Maren", "cramped", 4], ["smp0195", "ห้องรับรอง", "cramped", 4], ["smp0196", "ห้องเก็บของ", "cramped", 4]] }, "data": { "kind": "land", "floors": [{ "id": "smpbase1", "name": "ใต้ดิน 1", "halls": ["3,1", "4,1", "5,1", "6,1", "7,1", "8,1", "9,1"], "stairs": ["8,2,s", "8,3,s"], "doors": [], "art": [{ "id": "smp0160", "k": "s", "p": [-60, 60], "m": "mushroom", "w": 10, "r": 0, "o": 1 }, { "id": "smp0161", "k": "s", "p": [-54, 46], "m": "mushroom", "w": 7, "r": 0, "o": 1 }, { "id": "smp0162", "k": "s", "p": [-86, 2], "m": "mushroom", "w": 9, "r": 0, "o": 1 }, { "id": "smp0163", "k": "s", "p": [-120, 46], "m": "mushroom", "w": 8, "r": 0, "o": 1 }, { "id": "smp0164", "k": "s", "p": [-60, 6], "m": "stalag", "w": 12, "r": 0, "o": 1 }, { "id": "smp0165", "k": "s", "p": [-112, 62], "m": "stalag", "w": 10, "r": 0, "o": 1 }, { "id": "smp0166", "k": "s", "p": [-121, 20], "m": "crystal", "w": 12, "r": 0, "o": 1 }, { "id": "smp0167", "k": "s", "p": [-131, -16], "m": "crystal", "w": 9, "r": 0, "o": 1 }, { "id": "smp0168", "k": "s", "p": [-34, 6], "m": "ore", "w": 13, "r": 0, "o": 1 }, { "id": "smp0169", "k": "s", "p": [-154, -14], "m": "ore", "w": 11, "r": 0, "o": 1 }, { "id": "smp0170", "k": "s", "p": [6, 25], "m": "beam", "w": 19, "r": 70, "o": 1 }, { "id": "smp0171", "k": "s", "p": [-32, 39], "m": "beam", "w": 19, "r": 95, "o": 1 }, { "id": "smp0172", "k": "s", "p": [-142, -52], "m": "ladder", "w": 11, "r": 0, "o": 1 }, { "id": "smp0173", "k": "s", "p": [36, 13], "m": "torch", "w": 8, "r": 0, "o": 1 }, { "id": "smp0174", "k": "s", "p": [66, 13], "m": "torch", "w": 8, "r": 0, "o": 1 }, { "id": "smp0175", "k": "s", "p": [-90, 44], "m": "boat", "w": 19, "r": 25, "o": 1 }, { "id": "smp0176", "k": "s", "p": [46, 25], "m": "barrel", "w": 8, "r": 0, "o": 1 }, { "id": "smp0177", "k": "s", "p": [54, 25], "m": "barrel", "w": 8, "r": 0, "o": 1 }, { "id": "smp0178", "k": "s", "p": [46, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0179", "k": "t", "p": [-94, 31], "w": 6, "t": "แอ่งน้ำใส", "o": 1 }, { "id": "smp0180", "k": "t", "p": [-112, -56], "w": 6, "t": "ทางลับขึ้นไปในป่า", "o": 1 }, { "id": "smp0197", "k": "c", "m": "cave", "p": [-15, -6, 1, -15, -5, 2, -15, -4, 2, -15, -3, 2, -14, -2, 2, -14, -1, 8, -13, 0, 1, -9, 0, 4, -13, 1, 9, 1, 1, 3, -13, 2, 2, -8, 2, 4, -2, 2, 5, -13, 3, 1, -7, 3, 8, -13, 4, 2, -7, 4, 5, -12, 5, 1, -7, 5, 3, -12, 6, 3, -6, 6, 1, -10, 7, 1, -8, 7, 2], "o": 1 }, { "id": "smp0198", "k": "c", "m": "water", "p": [-11, 2, 3, -12, 3, 5, -11, 4, 4, -11, 5, 4], "o": 1 }, { "id": "smp0199", "k": "c", "m": "moss", "p": [-12, 0, 3, -9, 6, 3, -9, 7, 1], "o": 1 }, { "id": "ujpuy3xkqw", "k": "s", "p": [45, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }], "b": 1 }, { "id": "c52wreeas5", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "4,5", "5,5", "4,6", "5,6", "4,7", "5,7", "4,8", "5,8"], "stairs": ["8,2,s", "8,3,s", "9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0069", "k": "l", "p": [156, 110, 198, 110, 198, 136, 156, 136], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0070", "k": "l", "p": [-36, 56, -20, 56, -20, -6, -76, -6, -76, 56, -54, 56], "m": "fence" }, { "id": "smp0071", "k": "s", "p": [136, 94], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-30, 136], "m": "fire", "w": 15, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-48, 130], "m": "rock", "w": 10, "r": 40, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-13, 132], "m": "rock", "w": 9, "r": 110, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-32, 154], "m": "rock", "w": 9, "r": 200, "o": 0 }, { "id": "smp0076", "k": "s", "p": [154, 32], "m": "rock", "w": 12, "r": 20, "o": 0 }, { "id": "smp0077", "k": "s", "p": [163, 74], "m": "rock", "w": 9, "r": 80, "o": 0 }, { "id": "smp0078", "k": "s", "p": [206, 10], "m": "rock", "w": 14, "r": 150, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-124, -86], "m": "crystal", "w": 13, "r": 0, "o": 0 }, { "id": "smp0080", "k": "s", "p": [36, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [66, 110], "m": "lamp", "w": 10, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [183, 73], "m": "boat", "w": 26, "r": 82, "o": 0 }, { "id": "smp0083", "k": "s", "p": [127, 12], "m": "crate", "w": 9, "r": 10, "o": 0 }, { "id": "smp0084", "k": "s", "p": [128, 24], "m": "barrel", "w": 8, "r": 0, "o": 0 }, { "id": "smp0085", "k": "t", "p": [-60, -96], "w": 15, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0086", "k": "t", "p": [204, 90], "w": 9, "t": "ลำธาร", "o": 0 }, { "id": "smp0087", "k": "t", "p": [84, 184], "w": 9, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0088", "k": "t", "p": [-142, -38], "w": 8, "t": "ทางลับจากถ้ำ", "o": 0 }, { "id": "smp0089", "k": "s", "p": [-142, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-135, 75], "m": "tree", "w": 20, "r": 75, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-119, 53], "m": "tree", "w": 20, "r": 270, "o": 0 }, { "id": "smp0003", "k": "s", "p": [-110, 36], "m": "tree", "w": 23, "r": 228, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-101, 16], "m": "tree", "w": 20, "r": 254, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-94, -3], "m": "tree", "w": 23, "r": 168, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-90, 3], "m": "tree", "w": 18, "r": 184, "o": 0 }, { "id": "smp0007", "k": "s", "p": [-86, -16], "m": "tree", "w": 23, "r": 207, "o": 0 }, { "id": "smp0008", "k": "s", "p": [-81, -32], "m": "tree", "w": 20, "r": 120, "o": 0 }, { "id": "smp0009", "k": "s", "p": [-81, -42], "m": "tree", "w": 18, "r": 107, "o": 0 }, { "id": "smp0010", "k": "s", "p": [-67, -47], "m": "tree", "w": 26, "r": 200, "o": 0 }, { "id": "smp0011", "k": "s", "p": [-46, -45], "m": "tree", "w": 17, "r": 98, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-29, -54], "m": "tree", "w": 21, "r": 69, "o": 0 }, { "id": "smp0013", "k": "s", "p": [-16, -61], "m": "tree", "w": 20, "r": 123, "o": 0 }, { "id": "smp0014", "k": "s", "p": [1, -50], "m": "tree", "w": 22, "r": 59, "o": 0 }, { "id": "smp0015", "k": "s", "p": [17, -56], "m": "tree", "w": 20, "r": 152, "o": 0 }, { "id": "smp0016", "k": "s", "p": [35, -53], "m": "tree", "w": 23, "r": 83, "o": 0 }, { "id": "smp0017", "k": "s", "p": [60, -53], "m": "tree", "w": 25, "r": 228, "o": 0 }, { "id": "smp0018", "k": "s", "p": [61, -52], "m": "tree", "w": 22, "r": 248, "o": 0 }, { "id": "smp0019", "k": "s", "p": [84, -54], "m": "tree", "w": 23, "r": 90, "o": 0 }, { "id": "smp0020", "k": "s", "p": [99, -56], "m": "tree", "w": 20, "r": 140, "o": 0 }, { "id": "smp0021", "k": "s", "p": [120, -51], "m": "tree", "w": 18, "r": 294, "o": 0 }, { "id": "smp0022", "k": "s", "p": [125, -57], "m": "tree", "w": 18, "r": 28, "o": 0 }, { "id": "smp0023", "k": "s", "p": [154, -54], "m": "tree", "w": 23, "r": 51, "o": 0 }, { "id": "smp0024", "k": "s", "p": [166, -45], "m": "tree", "w": 18, "r": 331, "o": 0 }, { "id": "smp0025", "k": "s", "p": [-141, 114], "m": "pine", "w": 22, "r": 326, "o": 0 }, { "id": "smp0026", "k": "s", "p": [-137, 84], "m": "pine", "w": 14, "r": 89, "o": 0 }, { "id": "smp0027", "k": "s", "p": [-139, 58], "m": "pine", "w": 19, "r": 83, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-127, 40], "m": "pine", "w": 20, "r": 85, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-122, 22], "m": "pine", "w": 17, "r": 321, "o": 0 }, { "id": "smp0030", "k": "s", "p": [-126, 1], "m": "pine", "w": 14, "r": 328, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-116, -18], "m": "pine", "w": 15, "r": 324, "o": 0 }, { "id": "smp0032", "k": "s", "p": [-117, -41], "m": "pine", "w": 19, "r": 244, "o": 0 }, { "id": "smp0033", "k": "s", "p": [-115, -58], "m": "pine", "w": 16, "r": 203, "o": 0 }, { "id": "smp0034", "k": "s", "p": [-94, -58], "m": "pine", "w": 20, "r": 257, "o": 0 }, { "id": "smp0035", "k": "s", "p": [-66, -73], "m": "pine", "w": 15, "r": 330, "o": 0 }, { "id": "smp0036", "k": "s", "p": [-47, -72], "m": "pine", "w": 22, "r": 13, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-16, -76], "m": "pine", "w": 22, "r": 343, "o": 0 }, { "id": "smp0038", "k": "s", "p": [7, -81], "m": "pine", "w": 16, "r": 261, "o": 0 }, { "id": "smp0039", "k": "s", "p": [32, -82], "m": "pine", "w": 16, "r": 145, "o": 0 }, { "id": "smp0040", "k": "s", "p": [56, -81], "m": "pine", "w": 17, "r": 223, "o": 0 }, { "id": "smp0041", "k": "s", "p": [79, -84], "m": "pine", "w": 20, "r": 152, "o": 0 }, { "id": "smp0042", "k": "s", "p": [77, -84], "m": "pine", "w": 22, "r": 357, "o": 0 }, { "id": "smp0043", "k": "s", "p": [105, -76], "m": "pine", "w": 22, "r": 71, "o": 0 }, { "id": "smp0044", "k": "s", "p": [129, -83], "m": "pine", "w": 18, "r": 200, "o": 0 }, { "id": "smp0045", "k": "s", "p": [155, -72], "m": "pine", "w": 18, "r": 67, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-111, 116], "m": "bush", "w": 11, "r": 187, "o": 0 }, { "id": "smp0047", "k": "s", "p": [-103, 98], "m": "bush", "w": 11, "r": 130, "o": 0 }, { "id": "smp0048", "k": "s", "p": [-94, 71], "m": "bush", "w": 9, "r": 195, "o": 0 }, { "id": "smp0049", "k": "s", "p": [-95, 62], "m": "bush", "w": 9, "r": 84, "o": 0 }, { "id": "smp0050", "k": "s", "p": [-86, 37], "m": "bush", "w": 8, "r": 278, "o": 0 }, { "id": "smp0051", "k": "s", "p": [-79, 20], "m": "bush", "w": 12, "r": 245, "o": 0 }, { "id": "smp0052", "k": "s", "p": [-73, -13], "m": "bush", "w": 11, "r": 216, "o": 0 }, { "id": "smp0053", "k": "s", "p": [-38, -32], "m": "bush", "w": 7, "r": 48, "o": 0 }, { "id": "smp0054", "k": "s", "p": [-18, -40], "m": "bush", "w": 8, "r": 3, "o": 0 }, { "id": "smp0055", "k": "s", "p": [15, -30], "m": "bush", "w": 8, "r": 48, "o": 0 }, { "id": "smp0056", "k": "s", "p": [37, -32], "m": "bush", "w": 8, "r": 164, "o": 0 }, { "id": "smp0057", "k": "s", "p": [72, -36], "m": "bush", "w": 10, "r": 278, "o": 0 }, { "id": "smp0058", "k": "s", "p": [93, -37], "m": "bush", "w": 7, "r": 82, "o": 0 }, { "id": "smp0059", "k": "s", "p": [-9, 108], "m": "flower", "w": 5, "r": 333, "o": 0 }, { "id": "smp0060", "k": "s", "p": [-3, 99], "m": "flower", "w": 5, "r": 216, "o": 0 }, { "id": "smp0061", "k": "s", "p": [2, 98], "m": "flower", "w": 5, "r": 232, "o": 0 }, { "id": "smp0062", "k": "s", "p": [16, 103], "m": "flower", "w": 7, "r": 27, "o": 0 }, { "id": "smp0063", "k": "s", "p": [23, 101], "m": "flower", "w": 4, "r": 2, "o": 0 }, { "id": "smp0064", "k": "s", "p": [68, 99], "m": "flower", "w": 5, "r": 332, "o": 0 }, { "id": "smp0065", "k": "s", "p": [81, 106], "m": "flower", "w": 5, "r": 307, "o": 0 }, { "id": "smp0066", "k": "s", "p": [92, 106], "m": "flower", "w": 6, "r": 205, "o": 0 }, { "id": "smp0067", "k": "s", "p": [94, 102], "m": "flower", "w": 6, "r": 178, "o": 0 }, { "id": "smp0068", "k": "s", "p": [106, 105], "m": "flower", "w": 6, "r": 227, "o": 0 }, { "id": "smp0090", "k": "l", "p": [0, 0, 100, 0, 100, 90, 0, 90], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0091", "k": "l", "p": [34, 90, 66, 90, 66, 102, 34, 102], "m": "wood", "f": "wood", "z": 1 }, { "id": "smp0092", "k": "s", "p": [50, 90], "m": "ddoor", "w": 20, "r": 0, "o": 1 }, { "id": "smp0093", "k": "s", "p": [0, 70], "m": "door", "w": 10, "r": 90, "o": 1 }, { "id": "smp0094", "k": "s", "p": [16, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0095", "k": "s", "p": [84, 90], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0096", "k": "s", "p": [0, 16], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0097", "k": "s", "p": [58, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0098", "k": "s", "p": [20, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0099", "k": "s", "p": [8, 8], "m": "anvil", "w": 10, "r": 0, "o": 1 }, { "id": "smp0100", "k": "s", "p": [32, 8], "m": "gear", "w": 10, "r": 0, "o": 1 }, { "id": "smp0101", "k": "s", "p": [20, 32], "m": "table", "w": 17, "r": 0, "o": 1 }, { "id": "smp0102", "k": "s", "p": [7, 32], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0103", "k": "s", "p": [60, 31], "m": "table", "w": 20, "r": 0, "o": 1 }, { "id": "smp0104", "k": "s", "p": [51, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0105", "k": "s", "p": [69, 8], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0106", "k": "s", "p": [86, 6], "m": "hearth", "w": 11, "r": 0, "o": 1 }, { "id": "smp0107", "k": "s", "p": [96, 16], "m": "barrel", "w": 6, "r": 0, "o": 1 }, { "id": "smp0108", "k": "s", "p": [6, 82], "m": "hearth", "w": 11, "r": 270, "o": 1 }, { "id": "smp0109", "k": "s", "p": [31, 58], "m": "round", "w": 14, "r": 0, "o": 1 }, { "id": "smp0110", "k": "s", "p": [96, 59], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0111", "k": "s", "p": [96, 76], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0112", "k": "s", "p": [70, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0113", "k": "s", "p": [70, 82], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0114", "k": "s", "p": [50, 76], "m": "rug", "w": 17, "r": 90, "o": 1 }, { "id": "smp0115", "k": "s", "p": [107, 12], "m": "bush", "w": 8, "r": 30, "o": 1 }, { "id": "smp0116", "k": "s", "p": [114, 22], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0117", "k": "s", "p": [106, 66], "m": "mushroom", "w": 7, "r": 0, "o": 1 }, { "id": "smp0118", "k": "s", "p": [114, 72], "m": "flower", "w": 6, "r": 40, "o": 1 }, { "id": "smp0119", "k": "s", "p": [120, 20], "m": "window", "w": 14, "r": 90, "o": 1 }, { "id": "smp0120", "k": "s", "p": [120, 60], "m": "window", "w": 14, "r": 90, "o": 1 }, { "id": "smp0121", "k": "s", "p": [-64, 10], "m": "bush", "w": 7, "r": 0, "o": 1 }, { "id": "smp0122", "k": "s", "p": [-52, 10], "m": "bush", "w": 7, "r": 60, "o": 1 }, { "id": "smp0123", "k": "s", "p": [-40, 10], "m": "bush", "w": 7, "r": 120, "o": 1 }, { "id": "smp0124", "k": "s", "p": [-64, 38], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0125", "k": "s", "p": [-52, 38], "m": "flower", "w": 6, "r": 30, "o": 1 }, { "id": "smp0126", "k": "s", "p": [-40, 38], "m": "flower", "w": 6, "r": 60, "o": 1 }, { "id": "smp0201", "k": "c", "m": "grass", "p": [3, -7, 6, -6, -6, 21, -10, -5, 27, 21, -5, 1, -11, -4, 28, 20, -4, 2, -11, -3, 28, 20, -3, 2, -11, -2, 28, 20, -2, 2, -11, -1, 28, 20, -1, 2, -12, 0, 29, 20, 0, 2, -12, 1, 29, 20, 1, 2, -12, 2, 29, 20, 2, 2, -12, 3, 28, 20, 3, 2, -13, 4, 29, 20, 4, 2, -13, 5, 29, 20, 5, 2, -13, 6, 8, 0, 6, 16, 19, 6, 3, -13, 7, 29, 19, 7, 3, -13, 8, 29, 19, 8, 3, -14, 9, 18, 6, 9, 10, 19, 9, 3, -14, 10, 18, 6, 10, 10, 19, 10, 3, -14, 11, 18, 6, 11, 10, 19, 11, 3, -14, 12, 18, -14, 13, 18, -16, 14, 20, 6, 14, 10, 20, 14, 2, -16, 15, 20, 6, 15, 10, 20, 15, 2, -16, 16, 20, 6, 16, 11, 20, 16, 2, -18, 17, 22, 6, 17, 11, 20, 17, 2, -18, 18, 22, 6, 18, 11, 20, 18, 2, -18, 19, 22, 6, 19, 11, 20, 19, 2], "o": 0 }, { "id": "smp0202", "k": "c", "m": "forest", "p": [-18, -12, 37, -18, -11, 37, -18, -10, 37, -18, -9, 37, -18, -8, 36, -18, -7, 21, 9, -7, 8, -18, -6, 12, 15, -6, 2, -18, -5, 8, -18, -4, 7, -18, -3, 7, -18, -2, 7, -18, -1, 7, -18, 0, 6, -18, 1, 6, -18, 2, 6, -18, 3, 6, -18, 4, 5, -18, 5, 5, -18, 6, 5, -18, 7, 5, -18, 8, 5, -18, 9, 4, -18, 10, 4, -18, 11, 4, -18, 12, 4, -18, 13, 4, -18, 14, 2, -18, 15, 2, -18, 16, 2], "o": 0 }, { "id": "smp0203", "k": "c", "m": "water", "p": [19, -12, 3, 19, -11, 3, 19, -10, 3, 19, -9, 3, 18, -8, 4, 17, -7, 5, 17, -6, 5, 17, -5, 4, 17, -4, 3, 17, -3, 3, 17, -2, 3, 17, -1, 3, 17, 0, 3, 17, 1, 3, 17, 2, 3, 16, 3, 4, 16, 4, 4, 16, 5, 4, 16, 6, 3, 16, 7, 3, 16, 8, 3, 16, 9, 3, 16, 10, 3, 16, 11, 3, 16, 14, 4, 16, 15, 4, 17, 16, 3, 17, 17, 3, 17, 18, 3, 17, 19, 3], "o": 0 }, { "id": "smp0204", "k": "c", "m": "road", "p": [-5, 6, 5, 4, 9, 2, 4, 10, 2, 4, 11, 2, 4, 12, 18, 4, 13, 18, 4, 14, 2, 4, 15, 2, 4, 16, 2, 4, 17, 2, 4, 18, 2, 4, 19, 2], "o": 0 }, { "id": "b2eaiutfza", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "e836cywb7a", "k": "s", "p": [65, 40], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "95prnaxhj3", "k": "s", "p": [40, 65], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "ujnxvzx49x", "k": "s", "p": [60, 65], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "ytw2mehin9", "k": "s", "p": [100, 45], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "bry8yiyavg", "k": "s", "p": [80, 15], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }], "fr": [-18, -12, 22, 20] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": [], "stairs": ["9,2,n", "9,3,n"], "doors": [], "art": [{ "id": "smp0127", "k": "l", "p": [0, 0, 100, 0, 100, 50, 0, 50], "m": "wall", "f": "wood", "z": 1 }, { "id": "smp0128", "k": "l", "p": [0, 50, 0, 90, 100, 90, 100, 50], "m": "fence", "f": "stone" }, { "id": "smp0129", "k": "s", "p": [40, 50], "m": "slide", "w": 20, "r": 0, "o": 1 }, { "id": "smp0130", "k": "s", "p": [10, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0131", "k": "s", "p": [60, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0132", "k": "s", "p": [0, 30], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0133", "k": "s", "p": [80, 50], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0134", "k": "s", "p": [9, 84], "m": "chimney", "w": 9, "r": 0, "o": 1 }, { "id": "smp0135", "k": "s", "p": [8, 10], "m": "bed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0136", "k": "s", "p": [58, 10], "m": "bed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0137", "k": "s", "p": [34, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0138", "k": "s", "p": [44, 5], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0139", "k": "s", "p": [5, 41], "m": "shelf", "w": 16, "r": 90, "o": 1 }, { "id": "smp0140", "k": "s", "p": [24, 39], "m": "round", "w": 12, "r": 0, "o": 1 }, { "id": "smp0141", "k": "s", "p": [24, 39], "m": "rug", "w": 20, "r": 0, "o": 1 }, { "id": "smp0142", "k": "s", "p": [64, 46], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0143", "k": "s", "p": [94, 6], "m": "chest", "w": 8, "r": 0, "o": 1 }, { "id": "smp0144", "k": "s", "p": [38, 32], "m": "lamp", "w": 7, "r": 0, "o": 1 }, { "id": "smp0145", "k": "s", "p": [74, 70], "m": "round", "w": 15, "r": 0, "o": 1 }, { "id": "smp0146", "k": "s", "p": [8, 58], "m": "bush", "w": 8, "r": 0, "o": 1 }, { "id": "smp0147", "k": "s", "p": [93, 84], "m": "flower", "w": 6, "r": 0, "o": 1 }, { "id": "smp0148", "k": "s", "p": [93, 76], "m": "flower", "w": 6, "r": 40, "o": 1 }, { "id": "smp0149", "k": "s", "p": [93, 68], "m": "flower", "w": 6, "r": 80, "o": 1 }, { "id": "smp0150", "k": "s", "p": [34, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0151", "k": "s", "p": [48, 74], "m": "chair", "w": 7, "r": 180, "o": 1 }, { "id": "smp0152", "k": "t", "p": [24, 28], "w": 5, "t": "มุมอ่านหนังสือ", "o": 1 }, { "id": "smp0153", "k": "t", "p": [50, 84], "w": 6, "t": "ระเบียงหิน", "o": 1 }, { "id": "nqzcpzn3yw", "k": "s", "p": [15, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "c8a48aijjk", "k": "s", "p": [55, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }] }], "walls": [], "members": [{ "id": "4u3hz8wyyf", "char": "Maren Holloway", "level": 9 }], "defenders": [], "basics": [{ "id": "smp0191", "o": "4u3hz8wyyf", "type": "dining", "name": "", "size": "roomy", "f": "c52wreeas5", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"] }, { "id": "smp0192", "o": "4u3hz8wyyf", "type": "kitchen", "name": "", "size": "cramped", "f": "c52wreeas5", "cells": ["8,0", "9,0", "8,1", "9,1"] }, { "id": "smp0193", "o": "4u3hz8wyyf", "type": "parlor", "name": "", "size": "roomy", "f": "c52wreeas5", "cells": ["0,5", "1,5", "2,5", "3,5", "0,6", "1,6", "2,6", "3,6", "0,7", "1,7", "2,7", "3,7", "0,8", "1,8", "2,8", "3,8"] }, { "id": "smp0194", "o": "4u3hz8wyyf", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "f": "smpfloor2", "cells": ["0,0", "1,0", "0,1", "1,1"] }, { "id": "smp0195", "o": "4u3hz8wyyf", "type": "bedroom", "name": "ห้องรับรอง", "size": "cramped", "f": "smpfloor2", "cells": ["5,0", "6,0", "5,1", "6,1"] }, { "id": "smp0196", "o": "4u3hz8wyyf", "type": "storage", "name": "ห้องเก็บของ", "size": "cramped", "f": "smpbase1", "cells": ["4,2", "5,2", "4,3", "5,3"] }], "specials": [{ "id": "smp0184", "o": "4u3hz8wyyf", "key": "workshop", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"] }, { "id": "smp0186", "o": "4u3hz8wyyf", "key": "library", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["6,5", "7,5", "8,5", "9,5", "6,6", "7,6", "8,6", "9,6", "6,7", "7,7", "8,7", "9,7", "6,8", "7,8", "8,8", "9,8"] }, { "id": "smp0188", "o": "4u3hz8wyyf", "key": "greenhouse", "vast": false, "name": "", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["10,0", "11,0", "10,1", "11,1", "10,2", "11,2", "10,3", "11,3", "10,4", "11,4", "10,5", "11,5", "10,6", "11,6", "10,7", "11,7"] }, { "id": "smp0190", "o": "4u3hz8wyyf", "key": "garden", "vast": false, "name": "แปลงสมุนไพร", "haunted": false, "opt": [], "f": "c52wreeas5", "cells": ["-7,0", "-6,0", "-5,0", "-4,0", "-7,1", "-6,1", "-5,1", "-4,1", "-7,2", "-6,2", "-5,2", "-4,2", "-7,3", "-6,3", "-5,3", "-4,3"] }] } }] };

// worker/worker.js
var REACH2 = 250;
var MAX_FLOORS = 12;
var MAX_PER_USER = 10;
var Err = class extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
};
var bad = (code, status = 400) => {
  throw new Err(status, code);
};
var str = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").slice(0, max);
var int = (v, lo, hi, def = lo) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def;
};
var isId = (v) => typeof v === "string" && /^[a-z0-9]{4,20}$/.test(v);
var arr = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];
var url = (v) => {
  const s2 = str(v, 600).trim();
  return /^https:\/\/[^\s"'<>]+$/.test(s2) ? s2 : "";
};
var newId = (n = 10) => {
  const a = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(a, (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
};
function cells(v, max) {
  const out = /* @__PURE__ */ new Set();
  for (const c of arr(v, max + 200)) {
    const m = /^(-?\d{1,3}),(-?\d{1,3})$/.exec(c);
    if (m && Math.abs(m[1]) < REACH2 && Math.abs(m[2]) < REACH2) out.add(+m[1] + "," + +m[2]);
    if (out.size >= max) break;
  }
  return [...out];
}
var SIZES = { cramped: 4, roomy: 16, vast: 36 };
var cleanPlace = (b) => {
  const p = PLACE[String(b.place)] || bad("no_place");
  if (b.kind === "mobile" && !p.port) bad("no_port");
  return { place: p.id, location: full(p) };
};
var cleanBase = (b) => ({
  name: str(b.name, 80).trim() || bad("no_name"),
  ...cleanPlace(b),
  kind: b.kind === "mobile" ? "mobile" : "land",
  tagline: str(b.tagline, 160),
  story: str(b.story, 6e3),
  images: arr(b.images, 8).map((i) => ({ url: url(i && i.url), cap: str(i && i.cap, 120) })).filter((i) => i.url)
});
var word2 = (v) => /^[a-z]{1,16}$/.test(v) ? v : "";
var cleanArt = (v) => arr(v, 800).filter(withId()).filter((a) => ["l", "g", "s", "t", "c"].includes(a.k)).map((a) => {
  if (a.k === "c") {
    const q = arr(a.p, 9e3), p2 = [];
    for (let i = 0; i + 2 < q.length; i += 3) {
      const x = int(q[i], -REACH2, REACH2), y = int(q[i + 1], -REACH2, REACH2);
      p2.push(x, y, int(q[i + 2], 1, REACH2 - x + 1, 1));
    }
    return { id: a.id, k: "c", m: word2(a.m), p: p2, o: a.o ? 1 : 0 };
  }
  const p = arr(a.p, a.k === "s" || a.k === "t" ? 2 : 600).map((n) => int(n, -REACH2 * 10, REACH2 * 10, 0));
  if (p.length % 2) p.pop();
  const o2 = { id: a.id, k: a.k, p };
  if (a.k !== "t") o2.m = word2(a.m);
  if (a.k !== "l") o2.w = int(a.w, 2, 400, 10);
  if (a.k === "s") o2.r = int(a.r, 0, 359);
  if (a.k === "t") o2.t = str(a.t, 60);
  if (a.k === "l" && word2(a.f)) o2.f = a.f;
  if (a.z) o2.z = 1;
  if (a.s) o2.s = 1;
  if (a.a) o2.a = 1;
  if (a.k === "s") {
    for (const k of ["e", "h"]) if (a[k]) o2[k] = 1;
  }
  if (a.k !== "l" && (a.o === 0 || a.o === 1)) o2.o = a.o;
  return o2;
}).filter((a) => a.p.length >= 2 && (a.k === "t" ? a.t : a.m));
var cleanTiles = (v) => {
  const m = /* @__PURE__ */ new Map();
  for (const t of arr(v, 3e3)) {
    const q = /^(-?\d{1,3},-?\d{1,3}),([a-z]{1,12})$/.exec(t);
    if (q && isTile(q[2])) m.set(q[1], q[2]);
  }
  return [...m].map(([c, k]) => c + "," + k);
};
var cleanStairs = (v) => {
  const m = /* @__PURE__ */ new Map();
  for (const c of arr(v, 600)) {
    const t = /^(-?\d{1,3},-?\d{1,3})(?:,([neswc]))?$/.exec(c);
    if (t && cells([t[1]], 1).length) m.set(t[1], t[2] || "n");
  }
  return [...m].slice(0, 400).map(([c, d]) => c + "," + d);
};
var sheet = (v) => {
  if (!Array.isArray(v) || v.length !== 4) return {};
  const q = v.map((n) => int(n, -REACH2, REACH2, 0));
  return q[2] - q[0] >= 4 && q[3] - q[1] >= 4 ? { fr: q } : {};
};
var cleanFloors = (v) => {
  const seen = /* @__PURE__ */ new Set();
  const out = arr(v, MAX_FLOORS).filter((f) => f && isId(f.id) && !seen.has(f.id) && seen.add(f.id)).map((f) => ({
    id: f.id,
    name: str(f.name, 40).trim() || "ชั้น",
    halls: cells(f.halls, 3e3),
    stairs: cleanStairs(f.stairs),
    doors: [...new Set(arr(f.doors, 400).filter((d) => /^-?\d{1,3},-?\d{1,3},[nw]$/.test(d)))],
    art: cleanArt(f.art),
    ...f.b ? { b: 1 } : sheet(f.fr),
    ...Array.isArray(f.ht) && f.ht.length ? { ht: cleanTiles(f.ht) } : {}
  })).map((f) => trimTiles(f)).sort((a, b) => (b.b || 0) - (a.b || 0));
  if (out.length && out.every((f) => f.b)) bad("no_floor");
  if (JSON.stringify(out).length > 4e5) bad("too_big", 413);
  return out.length ? out : bad("no_floor");
};
var cleanDef = (v) => arr(v, 60).filter((d) => d && isId(d.id)).map((d) => ({
  id: d.id,
  name: str(d.name, 120),
  n: int(d.n, 0, 999),
  src: isId(d.src) ? d.src : "",
  note: str(d.note, 200)
}));
var withId = (v) => {
  const s2 = /* @__PURE__ */ new Set();
  return (x) => x && isId(x.id) && !s2.has(x.id) && s2.add(x.id);
};
var cleanCrew = (v) => arr(v, 20).filter(withId()).map((c) => ({ id: c.id, name: str(c.name, 60).trim(), role: str(c.role, 60).trim(), note: str(c.note, 400).trim(), img: url(c.img) })).filter((c) => c.name || c.role || c.note);
var cleanMember = (m) => ({ folk: cleanCrew(m.folk), cid: str(m.cid, 22), char: str(m.char, 60).trim() || bad("no_char"), level: int(m.level, 1, 20, 5) });
var cleanBasic = (r, o2, old) => ({
  born: old ? old.born || 0 : Date.now(),
  // วันที่สร้าง (0 = ไม่รู้)
  id: r.id,
  o: o2,
  type: str(r.type, 20),
  name: str(r.name, 60),
  size: SIZES[r.size] ? r.size : "cramped",
  free: SIZES[r.free] ? r.free : "",
  note: str(r.note, 600),
  f: isId(r.f) ? r.f : "",
  cells: cells(r.cells, SIZES[r.size] || 4),
  ...isTile(r.tx) ? { tx: r.tx } : {}
});
var has2 = (o2, k) => Object.prototype.hasOwnProperty.call(o2, k);
var STATE = ["up", "ghost", "shut", "stock", "men"];
var cleanSpecial = (r, o2, old, dm) => {
  if (!has2(ROOM, r.key)) bad("bad_room");
  const was = old && old.key === r.key ? old : null;
  const s2 = {
    id: r.id,
    o: o2,
    key: r.key,
    vast: !!r.vast && (ROOM[r.key].vast || !!(was && was.vast)),
    name: str(r.name, 60),
    opt: arr(r.opt, 9).map((x) => str(x, 40)),
    crew: cleanCrew(r.crew || toCrew(str(r.hire, 400))),
    note: str(r.note, 600),
    haunted: was ? dm ? !!r.haunted : !!was.haunted : false,
    roll: was ? dm && !r.haunted ? "" : was.roll || "" : "",
    f: isId(r.f) ? r.f : "",
    cells: cells(r.cells, 36),
    born: was ? was.born || 0 : Date.now()
  };
  if (was) {
    for (const k of STATE) if (was[k]) s2[k] = was[k];
    if (was.curse && r.curse) s2.curse = 1;
  }
  return s2;
};
function finish(doc, mid) {
  const floors2 = new Set(doc.floors.map((f) => f.id)), used2 = /* @__PURE__ */ new Map();
  for (const r of [...doc.basics, ...doc.specials]) {
    if (r.cells.length && !floors2.has(r.f)) {
      if (r.o !== mid) bad("floor_in_use", 409);
      r.cells = [];
      r.f = "";
    }
    for (const c of r.cells) {
      const k = r.f + "|" + c;
      if (used2.has(k)) bad("overlap", 409);
      used2.set(k, 1);
    }
  }
  if (doc.kind === "mobile" && doc.walls.length) bad("mobile_wall", 409);
  doc.walls = doc.walls.filter((w) => floors2.has(w.f) || w.o !== mid && bad("floor_in_use", 409));
  for (const w of doc.walls) {
    const k = w.f + "|" + w.c;
    if (used2.has(k)) bad("overlap", 409);
    used2.set(k, 1);
  }
  for (const f of doc.floors) {
    f.halls = f.halls.filter((c) => !used2.has(f.id + "|" + c));
    trimTiles(f);
    f.stairs = f.stairs.filter((c) => !used2.has(f.id + "|" + c.split(",", 2).join(",")));
  }
  return doc;
}
function pub(doc, user) {
  const { invite, members, post: post2, pv, ...rest } = doc;
  rest.log = rest.log.map(({ sent, ...l }) => l);
  rest.posted = !!(post2 && post2.thread) && post2.v === (pv || 0) && doc.log.every((l) => l.sent);
  const me = user && members.find((m) => m.uid === user.uid);
  const o2 = { ...rest, members: members.map(({ uid, avatar, hold, ...m }) => ({ ...m, ...hold ? { hold: { id: hold.id, a: hold.a, b: hold.b } } : {}, ...me || user && user.dm ? { avatar } : {} })), me: me ? me.id : "" };
  if (me && doc.founder === me.id) o2.invite = invite;
  return o2;
}
async function fromRoster(store, uid, m, old) {
  const cid = str(m && m.cid, 22);
  if (old && (!cid || cid === old.cid)) return { ...m, char: old.char, cid: old.cid || "" };
  const c = cid && (await store.chars(uid)).find((x) => x.id === cid) || bad("no_char");
  return { ...m, char: c.name, cid };
}
var newMember = (user, b) => {
  const m = cleanMember(b || {});
  return { id: newId(), uid: user.uid, dname: str(user.name, 60), avatar: url(user.avatar), ...m, freeLevel: m.level, freeUsed: 0, freeDone: false };
};
function addLog(doc, o2, l, past = []) {
  const text = str(l.text, 6e3), rooms = [...new Map([...past, ...doc.specials, ...doc.basics].filter((r) => r.o === o2).map((r) => [r.id, r])).values()], refs = mention(l.rooms || {}, rooms, text, l.kind === "turn" ? 4 : 0);
  doc.log.push({ id: newId(), o: o2, ts: Date.now(), dt: 0, gp: 0, free: 0, ...l, text, rooms: refs });
}
var face = (d) => JSON.stringify([d.name, d.place, d.kind, d.tagline, d.images[0], d.floors, d.members.map((m) => [m.char, m.level]), d.basics.map(({ note, born, ...r }) => r), d.specials.map(({ note, ghost, shut, stock, men, curse, born, crew, ...r }) => [r, crewNames({ crew: crew || [] })]), d.walls, d.defenders]);
function applyPatch(doc, user, p) {
  const self = doc.members.find((m) => m.uid === user.uid);
  const who = user.dm && isId(p.as) ? doc.members.find((m) => m.id === p.as) : self;
  if (!who) bad("forbidden", 403);
  const mid = who.id, revs = p.revs || {}, before = p.mine && JSON.parse(JSON.stringify(doc));
  const check = (k) => {
    if ((doc.revs[k] || 0) !== (revs[k] || 0)) bad("conflict", 409);
    doc.revs[k] = (doc.revs[k] || 0) + 1;
  };
  if (p.base) {
    if (!user.dm && doc.founder !== mid) bad("forbidden", 403);
    check("base");
    Object.assign(doc, cleanBase(p.base));
  }
  if (p.floors) {
    check("floors");
    doc.floors = cleanFloors(p.floors);
  }
  if (p.defenders) {
    check("defenders");
    doc.defenders = cleanDef(p.defenders);
  }
  if (p.mine) {
    check("m:" + mid);
    const m = p.mine;
    Object.assign(who, cleanMember(m.member || {}));
    if (m.member.freeDone) who.freeDone = true;
    if (self && self.id === mid) {
      who.dname = str(user.name, 60);
      who.avatar = url(user.avatar);
    }
    const taken = new Set([...doc.basics, ...doc.specials].filter((r) => r.o !== mid).map((r) => r.id));
    const mine = (v, max, fn) => arr(v, max).filter(withId()).map((r) => taken.has(r.id) ? bad("bad_id") : fn(r, mid));
    const olds = Object.fromEntries(doc.specials.filter((r) => r.o === mid).map((r) => [r.id, r]));
    const specials = mine(m.specials, 8, (r, o2) => cleanSpecial(r, o2, olds[r.id], user.dm));
    if (!user.dm) for (const old of doc.specials.filter((r) => r.o === mid && r.haunted)) {
      const now = specials.find((r) => r.id === old.id);
      if (!now || !now.haunted || now.key !== old.key) bad("haunted_locked", 409);
    }
    if (!user.dm && who.hold && Object.values(olds).some((old) => !specials.some((r) => r.id === old.id && r.key === old.key))) bad("turn_held", 409);
    const fresh = specials.filter((s2) => !olds[s2.id] || olds[s2.id].key !== s2.key), says = [];
    doc.specials = [...doc.specials.filter((r) => r.o !== mid), ...specials.filter((s2) => !fresh.includes(s2))];
    for (const s2 of fresh) {
      const first = doc.hauntedStart && mid === doc.founder && !doc.specials.some((r) => r.o === mid);
      doc.specials.push(s2);
      const t = hauntNew(doc, s2, first);
      if (t) says.push("- " + t);
    }
    if (says.length) addLog(doc, mid, { kind: "haunt", text: "ห้องใหม่ของฐานผีสิง\n" + says.join("\n") });
    doc.basics = [...doc.basics.filter((r) => r.o !== mid), ...mine(m.basics, 60, (r, o2) => cleanBasic(r, o2, before.basics.find((b) => b.id === r.id)))];
    const kept = new Set(arr(m.log, 400).map((l) => l && l.id));
    for (const l of doc.log) if (l.o === mid && before.log.some((x) => x.id === l.id) && !kept.has(l.id)) {
      l.gone = 1;
      who.freeUsed = Math.max(0, who.freeUsed - l.free);
    }
    doc.log = doc.log.filter((l) => !l.gone);
    const wf = {};
    for (const w of arr(m.walls, 3e3)) if (w && isId(w.f)) (wf[w.f] = wf[w.f] || []).push(w.c);
    doc.walls = [...doc.walls.filter((w) => w.o !== mid), ...Object.keys(wf).flatMap((f) => cells(wf[f], 3e3).map((c) => ({ o: mid, f, c })))];
  }
  if (p.plan) {
    const todo = arr(p.plan, 700).filter(withId()).map((x) => ({ x, r: [...doc.specials, ...doc.basics].find((r) => r.id === x.id) })).filter(({ r }) => r && r.o !== mid);
    for (const o2 of new Set(todo.map(({ r }) => r.o))) check("m:" + o2);
    for (const { x, r } of todo) {
      r.cells = cells(x.cells, r.key ? 36 : SIZES[r.size] || 4);
      r.f = r.cells.length && isId(x.f) ? x.f : "";
      if (!r.key && "tx" in x) setTx(r, x.tx);
    }
  }
  finish(doc, mid);
  if (p.mine) {
    const mason = !!p.mason && doc.specials.some((r) => r.o === mid && r.key === "guildhall" && r.opt[0] === "กิลด์ช่างหิน"), c = buildCost(before, { ...doc, members: before.members }, mid, { mason });
    const refs = {};
    if (c.items.length) {
      who.freeUsed += c.free;
      addLog(doc, mid, { rooms: refs, kind: "build", dt: c.dt, gp: Math.round(c.gp), free: c.free, text: buildText(doc, mid, c, { ...purse(p), refs }) });
    }
  }
  return doc;
}
var purse = (p) => ({ dt: p.dt === "" || p.dt == null ? "" : int(p.dt, 0, 1e6), gp: p.gp === "" || p.gp == null ? "" : int(p.gp, 0, 1e9) });
var memberOf = (doc, user, as) => (user.dm && isId(as) ? doc.members.find((m) => m.id === as) : doc.members.find((m) => m.uid === user.uid)) || bad("forbidden", 403);
function bump(doc, before) {
  const part = (d, id) => JSON.stringify([d.members.find((m) => m.id === id), d.specials.filter((r) => r.o === id)]);
  for (const m of doc.members) if (part(doc, m.id) !== part(before, m.id)) doc.revs["m:" + m.id] = (doc.revs["m:" + m.id] || 0) + 1;
  if (JSON.stringify(doc.defenders) !== JSON.stringify(before.defenders)) doc.revs.defenders = (doc.revs.defenders || 0) + 1;
}
function playTurn2(doc, before, m, tid, plan, say2, past) {
  const last = plan.map(({ sid, i, v }) => ({ sid, i, v })), r = runTurn(doc, m.id, plan, { ...say2, ...past }), me = doc.members.find((x) => x.id === m.id);
  if (r.hold) me.hold = { id: tid, plan: last, say: say2, ...r.hold };
  else {
    delete me.hold;
    me.last = last;
    addLog(doc, me.id, { id: tid, kind: "turn", dt: r.t.dt, gp: Math.max(0, Math.round(r.t.pay - r.t.gain)), text: r.text, rooms: r.refs }, before.specials);
  }
  bump(doc, before);
}
async function api(store, user, method, path2, body = {}) {
  const parts = path2.split("/").filter(Boolean);
  if (parts[0] === "me") return { user: user ? { name: user.name, avatar: user.avatar, dm: !!user.dm } : null };
  if (parts[0] === "chars" && method === "GET") return { list: await store.chars((user || bad("login", 401)).uid) };
  if (parts[0] !== "bastions") bad("not_found", 404);
  const id = parts[1], sub = parts[2];
  if (id && !isId(id)) bad("not_found", 404);
  if (method === "GET") {
    if (!id) return { list: (await store.list()).map(({ doc }) => {
      const { log, story, ...d } = pub(doc, user);
      const has3 = (f) => (f.art || []).length || [...d.basics, ...d.specials].some((r) => r.f === f.id && r.cells.length);
      d.floors = [d.floors.find((f) => !f.b && has3(f)) || d.floors.find(has3) || d.floors.find((f) => !f.b)].map((f) => d.images.length ? { ...f, art: [] } : f);
      return d;
    }) };
    if (sub === "growth") {
      if (!parts[3]) return { list: await store.snaps(id) };
      return { doc: await store.snap(id, int(parts[3], 0, 1e6)) || bad("not_found", 404) };
    }
    const row = await store.get(id);
    if (!row) bad("not_found", 404);
    if (sub === "rev") return { updated: row.doc.updated };
    if (sub === "chars") {
      const m = user && row.doc.members.find((x) => x.id === parts[3]);
      if (!m || !(user.dm || m.uid === user.uid)) bad("forbidden", 403);
      return { list: await store.chars(m.uid) };
    }
    return { doc: pub(row.doc, user) };
  }
  if (!user) bad("login", 401);
  if (method === "POST" && !id) {
    const mine = (await store.list()).filter((r) => r.doc.members.some((m2) => m2.uid === user.uid)).length;
    if (mine >= MAX_PER_USER) bad("too_many", 409);
    const m = newMember(user, await fromRoster(store, user.uid, body.member));
    const now = Date.now();
    const doc = {
      id: newId(),
      ...cleanBase(body.base || {}),
      hauntedStart: !!body.hauntedStart,
      founder: m.id,
      members: [m],
      invite: newId(16),
      floors: [{ id: newId(), name: "ชั้น 1", halls: [], stairs: [], doors: [], art: [] }],
      basics: [],
      specials: [],
      walls: [],
      defenders: [],
      log: [],
      revs: {},
      pv: 1,
      thread: "",
      post: {},
      created: now,
      updated: now
    };
    await store.insert(doc);
    return { doc: pub(doc, user) };
  }
  for (let i = 0; i < 4; i++) {
    const row = await store.get(id);
    if (!row) bad("not_found", 404);
    const doc = row.doc, before = JSON.parse(JSON.stringify(doc)), self = doc.members.find((m) => m.uid === user.uid);
    if (method === "DELETE" && !sub) {
      if (!user.dm && !(self && doc.founder === self.id && doc.members.length === 1)) bad("forbidden", 403);
      await store.remove(id);
      return { ok: true };
    }
    if (method === "DELETE" && sub === "growth" && parts[3]) {
      if (!user.dm && !(self && doc.founder === self.id)) bad("forbidden", 403);
      await store.dropSnap(id, int(parts[3], 0, 1e6));
      return { list: await store.snaps(id) };
    }
    if (method === "PATCH" && !sub) {
      if (body.mine) {
        const w = memberOf(doc, user, body.as);
        body.mine.member = await fromRoster(store, w.uid, body.mine.member, w);
      }
      applyPatch(doc, user, body);
    } else if (method === "POST" && sub === "turn") {
      const m = memberOf(doc, user, body.as), tid = isId(body.id) ? body.id : bad("bad_id");
      if (doc.log.some((l) => l.id === tid)) return { doc: pub(doc, user) };
      if (m.hold) {
        if (m.hold.id === tid) return { doc: pub(doc, user) };
        bad("turn_held", 409);
      }
      const plan = cleanPlan(doc, m.id, body.plan);
      if (!plan.length) bad("no_plan");
      playTurn2(doc, before, m, tid, plan, { extra: int(body.extra, 0, 60), note: str(body.note, 600), ...purse(body) }, {});
    } else if (method === "POST" && sub === "choose" && body.use) {
      const m = memberOf(doc, user, body.as), h = m.hold;
      if (doc.log.some((l) => l.id === body.pid)) return { doc: pub(doc, user) };
      if (!h || h.id !== body.pid || !["a", "b"].includes(body.use) || h[body.use] !== body.n) bad("bad_pick", 409);
      playTurn2(doc, before, m, h.id, cleanPlan(doc, m.id, h.plan), h.say, { dice: h.dice, picks: [...h.picks, { a: h.a, b: h.b, use: body.use }] });
    } else if (method === "POST" && sub === "choose") {
      const m = memberOf(doc, user, body.as), text = choose(doc, m.id, body.pid, { room: body.room, to: has2(ROOM, body.to) ? body.to : "" }) || bad("bad_choice");
      addLog(doc, m.id, { kind: "haunt", text }, before.specials);
      bump(doc, before);
    } else if (method === "POST" && sub === "join") {
      if (self) return { doc: pub(doc, user) };
      if (!body.code || body.code !== doc.invite) bad("bad_invite", 403);
      if (doc.members.length >= 8) bad("full", 409);
      doc.members.push(newMember(user, await fromRoster(store, user.uid, body.member)));
    } else if (method === "POST" && sub === "invite") {
      if (!self || doc.founder !== self.id) bad("forbidden", 403);
      doc.invite = newId(16);
    } else if (method === "POST" && sub === "leave") {
      const t = user.dm && body.mid ? doc.members.find((m) => m.id === body.mid) : self;
      if (!t) bad("forbidden", 403);
      if (doc.members.length === 1) bad("last_member", 409);
      doc.members = doc.members.filter((m) => m !== t);
      for (const k of ["basics", "specials", "walls", "log"]) doc[k] = doc[k].filter((r) => r.o !== t.id);
      if (doc.founder === t.id) {
        doc.founder = doc.members[0].id;
        doc.invite = newId(16);
      }
    } else bad("not_found", 404);
    doc.updated = Date.now();
    if (face(doc) !== face(before)) doc.pv = (doc.pv || 0) + 1;
    if (await store.update(doc, row.ver)) {
      try {
        await record(store, before, doc);
      } catch (e) {
        console.error(e && e.message);
      }
      return { doc: pub(doc, user) };
    }
  }
  return bad("busy", 409);
}
var ready = false;
async function d1store(db) {
  if (!ready) {
    await db.prepare("CREATE TABLE IF NOT EXISTS bastions (id TEXT PRIMARY KEY, ver INTEGER NOT NULL, updated INTEGER NOT NULL, data TEXT NOT NULL)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS growth (id TEXT NOT NULL, n INTEGER NOT NULL, ts INTEGER NOT NULL, meta TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (id, n))").run();
    ready = true;
  }
  const un = (r) => r && { ver: r.ver, doc: JSON.parse(r.data) };
  return {
    list: async () => (await db.prepare("SELECT ver, data FROM bastions ORDER BY updated DESC LIMIT 300").all()).results.map(un),
    get: async (id) => un(await db.prepare("SELECT ver, data FROM bastions WHERE id = ?").bind(id).first()),
    insert: (d) => db.prepare("INSERT INTO bastions (id, ver, updated, data) VALUES (?, 1, ?, ?)").bind(d.id, d.updated, JSON.stringify(d)).run(),
    update: async (d, ver) => (await db.prepare("UPDATE bastions SET ver = ver + 1, updated = ?, data = ? WHERE id = ? AND ver = ?").bind(d.updated, JSON.stringify(d), d.id, ver).run()).meta.changes === 1,
    remove: async (id) => {
      await db.prepare("DELETE FROM growth WHERE id = ?").bind(id).run();
      return db.prepare("DELETE FROM bastions WHERE id = ?").bind(id).run();
    },
    // ภาพการเติบโตของฐาน แยกตารางไว้ ฐานจะได้ไม่บวม
    snaps: async (id) => (await db.prepare("SELECT n, ts, meta FROM growth WHERE id = ? ORDER BY n").bind(id).all()).results.map((r) => ({ n: r.n, ts: r.ts, ...JSON.parse(r.meta) })),
    snap: async (id, n) => {
      const r = await db.prepare("SELECT data FROM growth WHERE id = ? AND n = ?").bind(id, n).first();
      return r && JSON.parse(r.data);
    },
    putSnap: (id, n, ts, meta, data) => db.prepare("INSERT OR REPLACE INTO growth (id, n, ts, meta, data) VALUES (?, ?, ?, ?, ?)").bind(id, n, ts, JSON.stringify(meta), JSON.stringify(data)).run(),
    dropSnap: (id, n) => db.prepare("DELETE FROM growth WHERE id = ? AND n = ?").bind(id, n).run()
  };
}
var enc = new TextEncoder();
var b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var unb64 = (s2) => Uint8Array.from(atob(s2.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
var hkey = (s2) => crypto.subtle.importKey("raw", enc.encode(s2), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
async function sign(o2, secret) {
  const p = b64(enc.encode(JSON.stringify(o2)));
  return p + "." + b64(await crypto.subtle.sign("HMAC", await hkey(secret), enc.encode(p)));
}
async function verify(t, secret, use) {
  try {
    const [p, s2] = String(t).split(".");
    if (!await crypto.subtle.verify("HMAC", await hkey(secret), unb64(s2), enc.encode(p))) return null;
    const o2 = JSON.parse(new TextDecoder().decode(unb64(p)));
    return o2.use === use && o2.exp > Date.now() ? o2 : null;
  } catch {
    return null;
  }
}
var UA2 = { "User-Agent": "DiscordBot (https://github.com/PaXBuKeD/halcyon-bastion, 1.0)" };
async function login(req, env, u) {
  const nonce = newId(20);
  const state = await sign({ use: "state", nonce, n: str(u.searchParams.get("n"), 40).replace(/[^a-z0-9]/gi, ""), exp: Date.now() + 6e5 }, env.SESSION_SECRET);
  const q = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    response_type: "code",
    redirect_uri: u.origin + "/auth/callback",
    scope: "identify guilds.members.read",
    state,
    prompt: "none"
  });
  return new Response(null, { status: 302, headers: {
    Location: "https://discord.com/oauth2/authorize?" + q,
    "Set-Cookie": `hb_state=${nonce}; Path=/auth; Max-Age=600; HttpOnly; Secure; SameSite=Lax`
  } });
}
async function callback(req, env, u) {
  const back = (h) => new Response(null, { status: 302, headers: {
    Location: env.SITE_URL + "#" + new URLSearchParams(h),
    "Set-Cookie": "hb_state=; Path=/auth; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
    "Referrer-Policy": "no-referrer"
  } });
  const st = await verify(u.searchParams.get("state"), env.SESSION_SECRET, "state");
  const ck = /(?:^|;\s*)hb_state=([a-z0-9]+)/.exec(req.headers.get("Cookie") || "");
  if (!st || !ck || ck[1] !== st.nonce) return back({ err: "state" });
  if (!u.searchParams.get("code")) return back({ err: "cancel" });
  const tr = await fetch("https://discord.com/api/v10/oauth2/token", {
    method: "POST",
    headers: { ...UA2, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      client_secret: env.DISCORD_CLIENT_SECRET,
      grant_type: "authorization_code",
      code: u.searchParams.get("code"),
      redirect_uri: u.origin + "/auth/callback"
    })
  });
  if (!tr.ok) return back({ err: "discord" });
  const { access_token } = await tr.json();
  const mr = await fetch(`https://discord.com/api/v10/users/@me/guilds/${env.GUILD_ID}/member`, { headers: { ...UA2, Authorization: "Bearer " + access_token } });
  if (!mr.ok) {
    const j = await mr.json().catch(() => ({}));
    console.error("member " + mr.status + " " + (j.code || ""));
    if (j.code === 10004 || j.code === 10007) return back({ err: "not_member" });
  }
  if (!mr.ok) return back({ err: "discord" });
  const m = await mr.json(), d = m.user;
  const token = await sign({
    use: "session",
    uid: d.id,
    name: m.nick || d.global_name || d.username,
    avatar: d.avatar ? `https://cdn.discordapp.com/avatars/${d.id}/${d.avatar}.png?size=64` : "",
    dm: !!env.DM_ROLE_ID && (m.roles || []).includes(env.DM_ROLE_ID),
    exp: Date.now() + 14 * 864e5
  }, env.SESSION_SECRET);
  return back({ token, n: st.n });
}
var MAX_PNG = 3e6;
var PNG = [137, 80, 78, 71, 13, 10, 26, 10];
async function post(req, env, store, user, id) {
  if (!user) bad("login", 401);
  const row = await store.get(id);
  if (!row) bad("not_found", 404);
  if (!user.dm && !row.doc.members.some((m) => m.uid === user.uid)) bad("forbidden", 403);
  if (!env.DISCORD_WEBHOOK) bad("no_webhook", 409);
  if (Number(req.headers.get("Content-Length")) > 95e5) bad("too_big", 413);
  const form = await req.formData().catch(() => bad("bad_form")), files = [];
  let sum = 0;
  for (let i = 0; i < 6; i++) {
    const file = form.get("p" + i);
    if (!file || typeof file === "string") break;
    const h = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    sum += file.size;
    if (file.size > MAX_PNG || sum > 9e6 || PNG.some((b, n) => h[n] !== b)) bad("bad_image");
    files.push({ file, name: str(form.get("n" + i), 40) || "ชั้น" });
  }
  const ok = await sync(store, env, id, files);
  if (!ok) bad("discord", 502);
  return { doc: pub((await store.get(id)).doc, user) };
}
async function guide(env, store, user) {
  if (!user || !user.dm) bad(user ? "forbidden" : "login", user ? 403 : 401);
  if (!env.DISCORD_WEBHOOK) bad("no_webhook", 503);
  const id = sample_default.doc.id;
  if (!await store.get(id)) {
    const doc2 = JSON.parse(JSON.stringify(sample_default.doc));
    Object.assign(doc2, { name: doc2.name + " (ตัวอย่าง)", invite: newId(16), post: {}, thread: "", pv: 1, updated: Date.now() });
    for (const m of doc2.members) Object.assign(m, { uid: "sample", dname: "ฐานตัวอย่าง", avatar: "" });
    for (const l of doc2.log) delete l.sent;
    await store.insert(doc2);
    for (const g of sample_default.growth) await store.putSnap(id, g.n, g.ts, g.meta, g.data);
  }
  const doc = (await store.get(id)).doc, P = { thread: doc.post.thread || "", msg: doc.post.msg || "", guide: [...doc.post.guide || []] }, was = P.thread;
  let err = null;
  try {
    await postGuide(env, P, tagsOf(env, doc));
  } catch (e) {
    err = e;
    console.error(e.message);
  }
  for (let i = 0; i < 6; i++) {
    const row = await store.get(id);
    Object.assign(row.doc.post, P);
    if (P.thread) row.doc.thread = `https://discord.com/channels/${env.GUILD_ID}/${P.thread}`;
    if (P.thread !== was) {
      row.doc.post.v = -1;
      for (const l of row.doc.log) delete l.sent;
    }
    if (await store.update(row.doc, row.ver)) break;
  }
  if (err) bad("discord", 502);
  return { doc: pub((await store.get(id)).doc, user) };
}
async function roster(env, uid) {
  try {
    return (await env.DESK.charsOf(uid)).map(({ id, name, cls, level }) => ({ id, name, cls, level }));
  } catch (e) {
    console.error("roster " + (e && e.message));
    return bad("roster", 503);
  }
}
async function handle(req, env, ctx) {
  const u = new URL(req.url);
  const site = new URL(env.SITE_URL).origin;
  const cors = { "Access-Control-Allow-Origin": site, Vary: "Origin" };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    ...cors,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400"
  } });
  if (u.pathname === "/auth/login") return login(req, env, u);
  if (u.pathname === "/auth/callback") return callback(req, env, u);
  const lv = /^\/bastions\/([a-z0-9]{4,20})\/live$/.exec(u.pathname);
  if (lv) return env.LIVE && req.headers.get("Upgrade") === "websocket" && req.headers.get("Origin") === site ? room(env, lv[1]).fetch(req) : new Response(null, { status: 426 });
  const json = (o2, status = 200) => new Response(JSON.stringify(o2), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  try {
    const auth = /^Bearer (.+)$/.exec(req.headers.get("Authorization") || "");
    const user = auth ? await verify(auth[1], env.SESSION_SECRET, "session") : null;
    const store = { ...await d1store(env.DB), chars: (uid) => roster(env, uid) }, at = /^\/bastions\/([a-z0-9]{4,20})(?:\/(\w+))?$/.exec(u.pathname) || [];
    if (req.method === "POST" && at[2] === "post") return json(await post(req, env, store, user, at[1]));
    if (req.method === "POST" && u.pathname === "/guide") return json(await guide(env, store, user));
    let body = {};
    if (req.method === "POST" || req.method === "PATCH") {
      const t = await req.text();
      if (t.length > 1e6) bad("too_big", 413);
      try {
        body = JSON.parse(t || "{}") || {};
      } catch {
        bad("bad_json");
      }
    }
    const gone = req.method === "DELETE" && !at[2] && at[1] ? await store.get(at[1]) : null;
    const out = await api(store, user, req.method, u.pathname, body);
    if (gone) await goodbye(env, gone.doc);
    if (env.LIVE && req.method !== "GET" && at[1]) {
      const tell = room(env, at[1]).fetch(`https://live/bastions/${at[1]}/saved`).catch((e) => console.error("live " + e.message));
      if (ctx) ctx.waitUntil(tell);
      else await tell;
    }
    if (["turn", "choose"].includes(at[2]) && await sync(store, env, at[1])) out.doc = pub((await store.get(at[1])).doc, user);
    return json(out);
  } catch (e) {
    if (e instanceof Err) return json({ error: e.code }, e.status);
    console.error(e && e.stack);
    return json({ error: "server" }, 500);
  }
}
var room = (env, id) => env.LIVE.get(env.LIVE.idFromName(id));
var Live = makeLive({ cleanFloors, cleanSpecial, cleanBasic, cells, finish, isId, newId, str, verify, SIZES, store: (env) => d1store(env.DB) });
var worker_default = {
  fetch: handle,
  _api: api,
  _sign: sign,
  _rig: rig
  /* เต๋าล็อกผลสำหรับเทสต์ */
};
export {
  Live,
  worker_default as default
};
