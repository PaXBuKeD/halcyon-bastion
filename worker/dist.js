// สร้างด้วย npm run build ห้ามแก้ไฟล์นี้ตรง ๆ วางทั้งไฟล์ใน Cloudflare Worker

// js/tiles.js
var C = 28;
var s = 11;
var rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
var pick = (L3) => L3[Math.floor(rnd() * L3.length)];
var n1 = (v) => +v.toFixed(1);
function planks(tones, line, grain) {
  const W2 = C * 6, H = C * 3, h = C / 2;
  let o2 = "";
  for (let r = 0; r < H / h; r++) {
    const cut2 = [0, 1, 2].map((i) => (i * 2 + [0, 0.9, 1.5, 0.4, 1.2, 1.8][r]) * C % W2).sort((a, b2) => a - b2);
    cut2.forEach((x, i) => {
      const w = (i < 2 ? cut2[i + 1] : cut2[0] + W2) - x, t = pick(tones), y = r * h, g = y + 3 + rnd() * 7, one = (X) => `<rect x="${n1(X)}" y="${y}" width="${n1(w)}" height="${h}" fill="${t}" stroke="${line}" stroke-width="1"/><path d="M${n1(X + 6)} ${n1(g)}q${n1(w / 4)} ${n1(rnd() * 3 - 1.5)} ${n1(w / 2)} 0" fill="none" stroke="${grain}" stroke-width=".8"/><circle cx="${n1(X + 3)}" cy="${y + 7}" r=".9" fill="${line}"/><circle cx="${n1(X + w - 3)}" cy="${y + 7}" r=".9" fill="${line}"/>`;
      o2 += one(x) + (x + w > W2 ? one(x - W2) : "");
    });
  }
  return [W2, H, o2];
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
  const N2 = 6, used2 = /* @__PURE__ */ new Set(), W2 = C * N2;
  let o2 = "";
  const free = (x, y, w, h) => {
    for (let a = 0; a < w; a++) for (let b2 = 0; b2 < h; b2++) if (x + a >= N2 * 2 || y + b2 >= N2 * 2 || used2.has(`${x + a},${y + b2}`)) return false;
    return true;
  };
  for (let y = 0; y < N2 * 2; y++) for (let x = 0; x < N2 * 2; x++) {
    if (used2.has(`${x},${y}`)) continue;
    const [w, h] = [[3, 2], [2, 3], [2, 2], [3, 3], [2, 1], [1, 2], [1, 1]].sort(() => rnd() - 0.6).find((q) => free(x, y, ...q));
    for (let a = 0; a < w; a++) for (let b2 = 0; b2 < h; b2++) used2.add(`${x + a},${y + b2}`);
    const X = x * 14, Y = y * 14, P2 = w * 14, Q = h * 14;
    o2 += `<rect x="${X + 1}" y="${Y + 1}" width="${P2 - 2}" height="${Q - 2}" rx="3.5" fill="${pick(tones)}"/><path d="M${X + 4} ${Y + 2.6}h${P2 - 8}" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>`;
    if (w * h > 3 && rnd() > 0.45) o2 += `<path d="M${n1(X + P2 * 0.3)} ${n1(Y + Q * 0.4)}l${n1(4 + rnd() * 5)} ${n1(3 + rnd() * 3)}l5 -2" fill="none" stroke="${crack}" stroke-width="1"/>`;
  }
  return [W2, W2, `<rect width="${W2}" height="${W2}" fill="${line}"/>${o2}`];
}
function cobble() {
  const W2 = C * 4, d = 14;
  let o2 = `<rect width="${W2}" height="${W2}" fill="#8d918c"/>`;
  for (let j = 0; j < W2 / d; j++) for (let i = 0; i < W2 / d; i++) {
    const x = i * d + (j % 2 ? 7 : 0) + 7, y = j * d + 7, rx = n1(6 + rnd() * 0.8), ry = n1(5.6 + rnd()), t = pick(["#b9bcb4", "#c6c7bd", "#aeb2ad", "#bdb6a8"]), one = (X) => `<ellipse cx="${X}" cy="${y}" rx="${rx}" ry="${ry}" fill="${t}"/><path d="M${X - 3} ${y - 2.6}q3 -2 6 0" fill="none" stroke="#fff" stroke-opacity=".45"/>`;
    o2 += one(x) + (x + 7 > W2 ? one(x - W2) : "");
  }
  return [W2, W2, o2];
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
  const W2 = C * 3;
  let o2 = `<rect width="${W2}" height="${W2}" fill="#d9c3ad"/>`;
  for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) {
    const w = 21, h = W2 / 9, x = i * w + (j % 2 ? 10.5 : 0), t = pick(["#b4664a", "#a95c42", "#c07355", "#9d533c"]), one = (X) => `<rect x="${X + 0.8}" y="${n1(j * h + 0.8)}" width="${w - 1.6}" height="${n1(h - 1.6)}" rx="1" fill="${t}"/>`;
    o2 += one(x) + (x + w > W2 ? one(x - W2) : "");
  }
  return [W2, W2, o2];
}
var mosaic = () => [C, C, `<rect width="${C}" height="${C}" fill="#e8dcc0"/><path d="M14 2L26 14L14 26L2 14Z" fill="#2f7d86"/><path d="M14 7.5L20.5 14L14 20.5L7.5 14Z" fill="#e0b45a"/><circle cx="14" cy="14" r="2.4" fill="#8c3f35"/><path d="M0 0h6L0 6zM28 0v6l-6-6zM0 28v-6l6 6zM28 28h-6l6-6z" fill="#8c3f35"/><path d="M0 0H28V28" fill="none" stroke="#bfae8a" stroke-width=".8"/>`];
var plate = () => {
  let o2 = `<rect width="56" height="56" fill="#9fb0b9"/>`;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) o2 += `<path d="M-2.4 0H2.4" transform="translate(${i * 7 + 3.5} ${j * 7 + 3.5}) rotate(${(i + j) % 2 ? 45 : -45})" stroke="#c9d6dc" stroke-width="1.7" stroke-linecap="round"/>`;
  return [56, 56, `${o2}<path d="M0 0H56V56H0Z" fill="none" stroke="#647783" stroke-width="2"/>${[[4, 4], [52, 4], [4, 52], [52, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#b98328" stroke="#6d4d16" stroke-width=".7"/>`).join("")}`];
};
var carpet = (a, b2, g) => [C, C, `<rect width="${C}" height="${C}" fill="${a}"/><path d="M14 0L28 14L14 28L0 14Z" fill="${b2}"/><path d="M14 5q5 4 0 9q-5 -5 0 -9M14 23q5 -4 0 -9q-5 5 0 9M5 14q4 5 9 0q-5 -5 -9 0M23 14q-4 5 -9 0q5 -5 9 0" fill="${g}"/><path d="M0 -3l3 3l-3 3l-3 -3zM28 -3l3 3l-3 3l-3 -3zM0 25l3 3l-3 3l-3 -3zM28 25l3 3l-3 3l-3 -3z" fill="${g}"/>`];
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
function trimTiles(f, L3 = f.ht) {
  if (!L3) return f;
  const h = new Set(f.halls), out = L3.filter((t) => h.has(cell(t)));
  if (out.length) f.ht = out;
  else delete f.ht;
  return f;
}

// js/roof.js
var U = 2.8;
var INK = "#2a2524";
var f1 = (v) => +v.toFixed(1);
var ROOFS = { gable: ["จั่ว", 2], hip: ["ปั้นหยา", 1], shed: ["เพิงลาด", 4], flat: ["ดาดฟ้า", 1], cone: ["ยอดแหลม", 1], dome: ["โดม", 1] };
var L = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
var rows = (h, a, b2, line, w, half2 = true) => [0, 1].map((j) => Array.from({ length: Math.round(28 / w) + 1 }, (_, i) => {
  const x = i * w - (half2 && j ? w / 2 : 0);
  return `<path d="M${x} ${j * h}h${w}v${f1(h * 0.62)}q${f1(-w / 2)} ${f1(h * 0.62)} ${-w} 0z" fill="${(i + j) % 3 ? a : b2}" stroke="${line}" stroke-width=".9"/>`;
}).join("")).reverse().join("");
var ROOFING = {
  red: ["กระเบื้องแดง", [28, 14, `<rect width="28" height="14" fill="#9c4a34"/>${rows(7, "#b8593f", "#c56a4c", "#7c3524", 7)}`], "#7c3524"],
  slate: ["หินชนวน", [28, 14, `<rect width="28" height="14" fill="#465a6b"/>${[0, 1].map((j) => [0, 1, 2, 3].map((i) => `<rect x="${i * 9.33 - (j ? 4.67 : 0)}" y="${j * 7}" width="9.33" height="7" fill="${(i + j) % 3 ? "#566d80" : "#64798b"}" stroke="#35464f" stroke-width=".9"/>`).join("")).join("")}`], "#35464f"],
  shingle: ["แป้นไม้", [28, 14, `<rect width="28" height="14" fill="#7d5a38"/>${[0, 1].map((j) => [0, 1, 2, 3, 4].map((i) => `<rect x="${i * 7 - (j ? 3.5 : 0)}" y="${j * 7}" width="7" height="7" fill="${["#93693f", "#a0764a", "#86603a"][(i * 2 + j) % 3]}" stroke="#5f4226" stroke-width=".9"/>`).join("")).join("")}`], "#5f4226"],
  thatch: ["ฟาง", [28, 28, `<rect width="28" height="28" fill="#cda75a"/>${Array.from({ length: 26 }, (_, i) => L(`M${i * 11 % 28} ${i * 7 % 28}l${i % 2 ? 1.4 : -1.2} ${6 + i % 3 * 2}`, i % 3 ? "#a9843c" : "#e6c983", 1.2)).join("")}${L("M0 13.5q7 2.6 14 0t14 0M0 27q7 2.6 14 0t14 0", "#8f6d2e", 1.3, 0.7)}`], "#8f6d2e"],
  copper: ["ทองแดง", [14, 28, `<rect width="14" height="28" fill="#6fa392"/>${L("M0 0V28", "#4b7a6b", 2)}${L("M2.200 0V28", "#a3cdbd", 1)}${L("M7 0V28", "#639584", 0.7)}`], "#41695c"],
  metal: ["เหล็กลอน", [9.334, 28, `<rect width="9.334" height="28" fill="#8b9ca7"/>${L("M2 0V28", "#b9c7ce", 2.4)}${L("M7 0V28", "#6d7f8a", 2)}`], "#4c5d67"],
  plank: ["ดาดฟ้าไม้", [56, 28, `<rect width="56" height="28" fill="#b98550"/>${[0, 7, 14, 21].map((y, i) => L(`M0 ${y}H56M${i * 17 % 56} ${y}V${y + 7}`, "#7d5630", 1)).join("")}`], "#5f4226"],
  stone: ["ดาดฟ้าหิน", [28, 28, `<rect width="28" height="28" fill="#c3c8c4"/>${L("M0 0H28M0 14H28M9 0V14M21 14V28", "#949c99", 1.1)}`], "#6d7674"],
  glass: ["กระจก", [28, 28, `<rect width="28" height="28" fill="#a9dcea" opacity=".5"/>${L("M3 14L14 3M5 22L20 7", "#fff", 2, 0.65)}${L("M0 0H28M0 0V28", "#4f6d78", 2.2)}`], "#3c5661"],
  canvas: ["ผ้าใบลาย", [14, 28, `<rect width="14" height="28" fill="#f1e6cd"/><rect width="7" height="28" fill="#b5533a"/>`], "#7c3524"]
};
var own = (o2, k) => Object.prototype.hasOwnProperty.call(o2, k);
var isRoof = (a) => a && a.k === "r" && own(ROOFING, a.m) && own(ROOFS, a.y);
var pat = (id, [w, h, a], x = "") => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${x}>${a}</pattern>`;
var ROOF_DEFS = Object.entries(ROOFING).map(([k, [, p]]) => pat("r-" + k, p) + pat("q-" + k, p, ' patternTransform="rotate(90)"')).join("");
var SHADE = { n: ["#fff", 0.13], w: ["#fff", 0.04], e: ["#1b1410", 0.12], s: ["#1b1410", 0.2] };
function roofSvg(a, see = false) {
  const x0 = Math.min(a.p[0], a.p[2]) * U, y0 = Math.min(a.p[1], a.p[3]) * U, x1 = Math.max(a.p[0], a.p[2]) * U, y1 = Math.max(a.p[1], a.p[3]) * U, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, edge2 = ROOFING[a.m][2], glass = a.m === "glass";
  const poly = (q) => "M" + q.map((p) => p.map(f1).join(" ")).join("L") + "Z", face2 = (q, d) => {
    const p = poly(q), [c, o3] = SHADE[d];
    return `<path d="${p}" fill="url(#${d === "e" || d === "w" ? "q" : "r"}-${a.m})"/><path d="${p}" fill="${c}" fill-opacity="${glass ? o3 / 2 : o3}"/>`;
  };
  const ridge = (d) => L(d, INK, 5) + L(d, glass ? "#dff3f8" : edge2, 3) + L(d, "#fff", 1, 0.45);
  let o2 = "", rim = `M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z`;
  const P2 = { a: [x0, y0], b: [x1, y0], c: [x1, y1], d: [x0, y1] };
  if (a.y === "gable") o2 = a.r % 180 ? face2([P2.a, [cx, y0], [cx, y1], P2.d], "w") + face2([[cx, y0], P2.b, P2.c, [cx, y1]], "e") + ridge(`M${f1(cx)} ${f1(y0)}V${f1(y1)}`) : face2([P2.a, P2.b, [x1, cy], [x0, cy]], "n") + face2([[x0, cy], [x1, cy], P2.c, P2.d], "s") + ridge(`M${f1(x0)} ${f1(cy)}H${f1(x1)}`);
  else if (a.y === "hip") {
    const d = Math.min(w, h) / 2, [p, q] = w >= h ? [[x0 + d, cy], [x1 - d, cy]] : [[cx, y0 + d], [cx, y1 - d]];
    o2 = (w >= h ? face2([P2.a, P2.b, q, p], "n") + face2([P2.d, P2.c, q, p], "s") + face2([P2.a, p, P2.d], "w") + face2([P2.b, q, P2.c], "e") : face2([P2.a, P2.b, p], "n") + face2([P2.d, P2.c, q], "s") + face2([P2.a, p, q, P2.d], "w") + face2([P2.b, p, q, P2.c], "e")) + ridge(`M${[P2.a, p, q].map((v) => v.map(f1).join(" ")).join("L")}${w >= h ? `M${P2.d.map(f1).join(" ")}L${p.map(f1).join(" ")}M${P2.b.map(f1).join(" ")}L${q.map(f1).join(" ")}` : `M${P2.b.map(f1).join(" ")}L${p.map(f1).join(" ")}M${P2.d.map(f1).join(" ")}L${q.map(f1).join(" ")}`}M${P2.c.map(f1).join(" ")}L${q.map(f1).join(" ")}`);
  } else if (a.y === "shed") {
    const d = { 0: "s", 90: "w", 180: "n", 270: "e" }[a.r] || "s";
    o2 = face2([P2.a, P2.b, P2.c, P2.d], d) + ridge({ s: `M${f1(x0)} ${f1(y0)}H${f1(x1)}`, n: `M${f1(x0)} ${f1(y1)}H${f1(x1)}`, w: `M${f1(x1)} ${f1(y0)}V${f1(y1)}`, e: `M${f1(x0)} ${f1(y0)}V${f1(y1)}` }[d]);
  } else if (a.y === "flat") o2 = `<path d="${rim}" fill="url(#r-${a.m})"/><rect x="${f1(x0 + 4)}" y="${f1(y0 + 4)}" width="${f1(Math.max(0, w - 8))}" height="${f1(Math.max(0, h - 8))}" fill="none" stroke="${edge2}" stroke-width="3"/><rect x="${f1(x0 + 6.5)}" y="${f1(y0 + 6.5)}" width="${f1(Math.max(0, w - 13))}" height="${f1(Math.max(0, h - 13))}" fill="none" stroke="#1b1410" stroke-opacity=".22" stroke-width="3"/>`;
  else {
    const N2 = 16, at = (i, k = 1) => {
      const t = i * 2 * Math.PI / N2;
      return [cx + Math.cos(t) * w * k / 2, cy + Math.sin(t) * h * k / 2];
    };
    rim = `M${f1(x0)} ${f1(cy)}A${f1(w / 2)} ${f1(h / 2)} 0 1 1 ${f1(x1)} ${f1(cy)}A${f1(w / 2)} ${f1(h / 2)} 0 1 1 ${f1(x0)} ${f1(cy)}Z`;
    o2 = `<path d="${rim}" fill="url(#r-${a.m})"/>`;
    for (let i = 0; i < N2; i++) {
      const l = Math.cos((i + 0.5) * 2 * Math.PI / N2 - Math.PI * 1.25), [p, q] = [at(i), at(i + 1)];
      o2 += `<path d="M${f1(cx)} ${f1(cy)}L${p.map(f1).join(" ")}A${f1(w / 2)} ${f1(h / 2)} 0 0 1 ${q.map(f1).join(" ")}Z" fill="${l > 0 ? "#fff" : "#1b1410"}" fill-opacity="${f1(Math.abs(l) * (glass ? 14 : 24)) / 100}"/>` + L(`M${f1(cx)} ${f1(cy)}L${p.map(f1).join(" ")}`, edge2, 1.4, 0.7);
    }
    if (a.y === "dome") o2 += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(w * 0.3)}" ry="${f1(h * 0.3)}" fill="none" stroke="${edge2}" stroke-width="1.4" opacity=".7"/><ellipse cx="${f1(cx - w * 0.16)}" cy="${f1(cy - h * 0.18)}" rx="${f1(w * 0.17)}" ry="${f1(h * 0.13)}" fill="#fff" opacity=".35"/>`;
    o2 += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Math.max(3, Math.min(w, h) * 0.05))}" fill="#d9a441" stroke="${INK}" stroke-width="1.6"/>`;
  }
  const out = L(rim, INK, 2.6);
  return see ? `<g opacity="${glass ? 0.6 : 0.26}">${o2}</g>${L(rim, edge2, 2.4, 0.9).replace("/>", ' stroke-dasharray="7 4"/>')}` : o2 + out;
}

// js/land.js
var key = (x, y) => `${x},${y}`;
function cellsOf(a) {
  const o2 = [];
  for (let i = 0; i + 2 < a.p.length; i += 3) for (let k = 0; k < a.p[i + 2]; k++) o2.push(key(a.p[i] + k, a.p[i + 1]));
  return o2;
}
function toRuns(cells2) {
  const P2 = [...cells2].map((c) => c.split(",").map(Number)).sort((a, b2) => a[1] - b2[1] || a[0] - b2[0]), o2 = [];
  for (const [x, y] of P2) {
    const n = o2.length;
    if (n && o2[n - 2] === y && o2[n - 3] + o2[n - 1] === x) o2[n - 1]++;
    else o2.push(x, y, 1);
  }
  return o2;
}
var landBox = (a) => {
  let b2 = null;
  for (let i = 0; i + 2 < a.p.length; i += 3) {
    const [x, y, n] = a.p.slice(i, i + 3);
    b2 = b2 ? [Math.min(b2[0], x), Math.min(b2[1], y), Math.max(b2[2], x + n), Math.max(b2[3], y + 1)] : [x, y, x + n, y + 1];
  }
  return (b2 || [0, 0, 0, 0]).map((v) => v * 10);
};

// js/rooms.js
var N = (v) => Math.max(0, Number(v) || 0);
var txt = (k, l, ph) => ({ k, l, t: "text", ph });
var num = (k, l, def = 0, min = 0, max = 1e6, dec2 = 0) => ({ k, l, t: "num", def, min, max, ...dec2 ? { dec: dec2 } : {} });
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
      in: [sel("b", "สัตว์", [...BEASTS.map((b2) => [b2[0], `${b2[0]} (${b2[1]}) ${gp(b2[2])}`]), ["*", "สัตว์อื่นที่ DM อนุญาต"]]), txt("name", "ชื่อสัตว์ (ถ้ามี)", ""), num("price", "ราคา ถ้าเป็นสัตว์อื่น (GP)", 0)],
      gp: (v) => v.b === "*" ? N(v.price) : BEASTS.find((b2) => b2[0] === v.b)[2],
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
      in: [sel("b", "หุ่นกล", CONSTRUCTS.map((b2) => [b2[0], `${b2[0]}: ${b2[1]} วัน ${gp(b2[2])}`])), txt("name", "ชื่อ (ถ้ามี)", "")],
      days: (v) => CONSTRUCTS.find((b2) => b2[0] === v.b)[1],
      gp: (v) => CONSTRUCTS.find((b2) => b2[0] === v.b)[2],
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
  const b2 = BEASTS.find((x) => name.endsWith(x[0]));
  return b2 && b2[1] !== "Large" ? 0.25 : 1;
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
var PLACES = G.map(([group, L3]) => [group, L3.map(([id, name, th, dir, mi, d, x = {}]) => ({ id, name, th, dir, mi, d, land: LAND[id], ...x })).sort((a, b2) => a.mi - b2.mi)]);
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
var basicType = (b2) => BASICS.find((t) => t[0] === b2.type) || ["?", b2.type, ""];
var basicName = (b2) => b2.name || basicType(b2)[1];
var roomName = (s2) => s2.name || ROOM[s2.key].name;
var fmt = (n) => Math.round(n * 100) / 100 === 0 ? "0" : (Math.round(n * 100) / 100).toLocaleString("en-US");
var defCount = (doc) => doc.defenders.reduce((n, d) => n + d.n, 0);
var nid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b2) => "abcdefghijkmnpqrstuvwxyz23456789"[b2 % 32]).join("");
function buildCost(old, now, mid, { mason = false } = {}) {
  const items = [], mine = (d, k) => d[k].filter((r) => r.o === mid);
  for (const b2 of mine(now, "basics")) {
    const p = old.basics.find((x) => x.id === b2.id);
    let from = p ? p.size : b2.free || null;
    if (!p && !b2.free) items.push({ t: `สร้าง ${basicName(b2)} (${SIZE[b2.size].l})`, gp: SIZE[b2.size].gp, days: SIZE[b2.size].days, free: 1, room: b2.id });
    else while (from !== b2.size && ORDER.indexOf(from) < ORDER.indexOf(b2.size)) {
      const to = ORDER[ORDER.indexOf(from) + 1];
      items.push({ t: `ขยาย ${basicName(b2)} เป็น ${SIZE[to].l}`, ...UP[from], free: 1, room: b2.id });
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
var ctxOf = (doc, s2, mid = s2.o) => ({
  level: doc.members.find((m) => m.id === mid).level,
  vast: s2.vast,
  opt: s2.opt.slice(0, ROOM[s2.key].opt ? ROOM[s2.key].opt.n(s2.vast) : 0).filter(Boolean),
  // ฐานที่แชร์กัน: Defender ใช้ร่วมกันทั้งฐาน (R06) ส่วนผลที่นับ Special Facility อื่น นับเฉพาะของเจ้าของห้อง
  defenders: defCount(doc),
  smithy: doc.specials.some((x) => x.key === "smithy" && x.o === s2.o),
  haunted: doc.specials.filter((x) => x.o === s2.o && isHaunted(x)).length
});
function defaults(order) {
  const v = {};
  for (const f of order.in || []) v[f.k] = f.t === "sel" ? f.opts[0][0] : f.t === "num" ? f.def : f.t === "chk" ? false : "";
  return v;
}
var OPTIONAL = /ถ้ามี|ผู้ร่วมแสดง/;
function orderCost(doc, s2, i, v, mid = s2.o) {
  const o2 = ROOM[s2.key].orders[i], c = ctxOf(doc, s2, mid);
  const days = (o2.days ? o2.days(v, c) : 7) * (s2.curse ? 2 : 1);
  const warn = [o2.min && c.level < o2.min ? `ต้อง Character Level ${o2.min} ขึ้นไป` : "", o2.warn ? o2.warn(v, c) : ""].filter(Boolean);
  for (const f of o2.in || []) if (f.t === "text" && !OPTIONAL.test(f.l) && !["names", "name"].includes(f.k) && !String(v[f.k] || "").trim()) warn.push(`ยังไม่ได้ระบุ "${f.l}"`);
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
function turnCost(doc, plan, extra = 0, mid) {
  const per = {}, lines = [];
  for (const p of plan) {
    const s2 = doc.specials.find((x) => x.id === p.sid);
    if (!s2 || !ROOM[s2.key].orders[p.i]) continue;
    const k = orderCost(doc, s2, p.i, p.v, mid);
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
  const L3 = [`🏡 **Bastion turn: ${doc.name}**`, `${me.char} (Level ${me.level})`, "", `ใช้ ${t.turns} turn = **${t.dt} DT** / จ่าย **${fmt(t.pay)} GP**${t.gain ? ` / ได้ **${fmt(t.gain)} GP**` : ""}`, left(dt, t.dt, gp2, t.pay - t.gain), ""].filter((x, i, a) => x !== "" || a[i - 1] !== "");
  for (const l of t.lines) {
    const d = detail(doc, l);
    if (refs) {
      const o2 = refs[l.s.id] = refs[l.s.id] || { n: roomName(l.s), l: [], t: 0, g: 0 };
      o2.l.push(L3.length, L3.length + 1);
      o2.t += l.turns;
      o2.g += l.void ? 0 : l.gp;
    }
    const of = l.s.o !== mid && doc.members.find((m) => m.id === l.s.o);
    L3.push(`**${roomName(l.s)}${isHaunted(l.s) ? " 👻" : ""}**${of ? ` (ห้องของ ${of.char})` : ""} ${l.o.o ? l.o.o + ": " : ""}${l.o.n}${d ? " (" + d + ")" : ""}`);
    L3.push(`-# ${l.turns} turn${l.void ? " · ❌ ไม่มีผลเพราะเหตุการณ์ผีสิง" : l.gp ? ` · ${l.gp > 0 ? "จ่าย" : "ได้"} ${fmt(Math.abs(l.gp))} GP` : ""}${l.twice && !l.void ? " · ✨ ผีใจดีช่วย ได้ของหรือ GP ที่ผลิต 2 เท่า" : ""}${l.show ? " · " + l.show : ""}${l.o.dice && !l.void ? " · 🎲 ทอยใน thread ด้วย Avrae" : ""}${l.o.dm ? " · รอ DM" : ""}`);
  }
  if (events && events.length) L3.push("", ...events);
  else if (!events && t.haunted.length) L3.push("", `👻 สั่ง Order ห้องผีสิง ${t.haunted.length} ครั้ง เว็บจะทอยเช็คให้ตอนกดทำ turn`);
  if (note) L3.push("", note);
  return L3.join("\n");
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
  const L3 = [
    ...placeLines(doc).map((x, i) => (i ? "-# " : "📍 ") + x),
    doc.kind === "mobile" ? "⚓ Bastion เคลื่อนที่" : "",
    doc.tagline ? `> ${doc.tagline}` : "",
    `**เจ้าของ:** ${doc.members.map((m) => `${m.char} (Level ${m.level})`).join(", ")}`,
    "",
    "**Special Facility**",
    ...doc.specials.length ? doc.specials.map((s2) => `- ${roomName(s2)}${s2.name ? ` (${ROOM[s2.key].name})` : ""} · ${SIZE[sizeOf(s2)].l}${isHaunted(s2) ? " · 👻 ผีสิง" : ""}${s2.opt.filter(Boolean).length ? " · " + s2.opt.filter(Boolean).join(", ") : ""}${crewNames(s2) ? " · Hireling: " + crewNames(s2) : ""}${by(s2)}`) : ["- ยังไม่มี"],
    "",
    "**Basic Facility**",
    ...doc.basics.length ? doc.basics.map((b2) => `- ${basicName(b2)} · ${SIZE[b2.size].l}${by(b2)}`) : ["- ยังไม่มี"]
  ];
  if (doc.walls.length) L3.push(...doc.members.map((m) => [m, doc.walls.filter((w) => w.o === m.id).length]).filter((x) => x[1]).map(([m, n]) => `- กำแพงป้องกัน ${n} ช่อง${by({ o: m.id })}`));
  L3.push("", `**Bastion Defender** ${defCount(doc)}`, ...doc.defenders.map((d) => `- ${d.name || "Defender"} × ${d.n}${d.note ? ` (${d.note})` : ""}`));
  return L3.filter((x, i, a) => x !== "" || i && a[i - 1] !== "").join("\n");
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

// js/stamps.js
var K = "#2a2524";
var f12 = (v) => +v.toFixed(1);
var O = (w = 2.4) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
var B = (x, y, w, h, c, r = 3, sw) => `<rect x="${f12(x)}" y="${f12(y)}" width="${f12(w)}" height="${f12(h)}" rx="${r}" fill="${c}" ${O(sw)}/>`;
var b = (x, y, w, h, c, r = 2, a = 1) => `<rect x="${f12(x)}" y="${f12(y)}" width="${f12(w)}" height="${f12(h)}" rx="${r}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
var R2 = (r, c, x = 0, y = 0, sw) => `<circle cx="${f12(x)}" cy="${f12(y)}" r="${r}" fill="${c}" ${O(sw)}/>`;
var r_ = (r, c, x = 0, y = 0, a = 1) => `<circle cx="${f12(x)}" cy="${f12(y)}" r="${r}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
var P = (d, c, sw) => `<path d="${d}" fill="${c}" ${O(sw)}/>`;
var p_ = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
var L2 = (d, c = K, w = 2.4, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${a}"` : ""}/>`;
var E = (x, y, rx, ry, c, sw) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${O(sw)}/>`;
var G2 = (t, s2) => `<g transform="${t}">${s2}</g>`;
var spin = (n, s2, a0 = 0) => Array.from({ length: n }, (_, i) => G2(`rotate(${f12(a0 + i * 360 / n)})`, s2)).join("");
var shB = (x, y, w, h, r = 4) => b(x + 2, y + 4, w, h, "#1b1410", r, 0.22);
var shR = (r, x = 0, y = 0) => r_(r, "#1b1410", x + 2, y + 4, 0.22);
var star = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => {
  const a = i * Math.PI / n, r = i % 2 ? r2 : r1;
  return `${f12(Math.sin(a) * r)},${f12(-Math.cos(a) * r)}`;
}).join(" ");
var S = (n, r1, r2, c, sw) => `<polygon points="${star(n, r1, r2)}" fill="${c}" ${O(sw)}/>`;
var W = { l: "#d7aa6e", m: "#b98550", d: "#8f6034", x: "#6b4222" };
var ST = { l: "#c6cbc8", m: "#a7aeac", d: "#7d8685" };
var MT = { l: "#b9c7ce", m: "#8b9ca7", d: "#566872" };
var BR = "#d9a441";
var BD = "#a87522";
var LF = ["#4d7c4b", "#6a9a58", "#8fbd74", "#b4d78f"];
var wood = (x, y, w, h, c = W.m, r = 3, n = 3) => {
  const v = h > w, s2 = (v ? w : h) / n;
  let o2 = shB(x, y, w, h, r) + B(x, y, w, h, c, r);
  for (let i = 1; i < n; i++) o2 += L2(v ? `M${f12(x + s2 * i)} ${y + 3}V${y + h - 3}` : `M${x + 3} ${f12(y + s2 * i)}H${x + w - 3}`, K, 1.1, 0.4);
  for (let i = 0; i < n; i++) {
    const q = i * 37 % 30;
    o2 += L2(v ? `M${f12(x + s2 * (i + 0.5))} ${f12(y + h * (0.2 + q / 100))}q1.5 ${f12(h * 0.12)} 0 ${f12(h * 0.25)}` : `M${f12(x + w * (0.2 + q / 100))} ${f12(y + s2 * (i + 0.5))}q${f12(w * 0.12)} 1.5 ${f12(w * 0.25)} 0`, W.x, 1.2, 0.45);
  }
  return o2 + L2(`M${x + 4} ${y + 2.6}H${x + w - 4}`, "#fff", 1.6, 0.35);
};
var cush = (x, y, w, h, c, r = 7) => B(x, y, w, h, c, r) + L2(`M${x + 5} ${y + 4}H${x + w - 6}`, "#fff", 2.2, 0.35) + b(x + 3, y + h - 6, w - 6, 3.5, "#000", 2, 0.12);
var flame = (x, y, s2 = 1) => G2(`translate(${x} ${y}) scale(${s2})`, `${p_("M-13 13C-22-3-6-7-7-25 7-17 7-9 9-5 12-8 11-13 11-16 21-6 19 8 13 13 5 20-6 20-13 13z", "#e8682c")}${p_("M-7 13c-6-10 3-12 3-23 9 7 14 17 9 23-4 4-9 4-12 0z", "#f7b13c")}${p_("M-3 13c-2-5 2-7 3-12 4 5 5 9 3 12-2 2-4 2-6 0z", "#fff0b0")}`);
var glow = (r, a = 0.35, c = "#ffd873") => r_(r, c, 0, 0, a * 0.55) + r_(r * 0.68, c, 0, 0, a);
var stoneRow = (x, y, w, h, n, c = [ST.m, ST.l, "#b6bcb9"]) => Array.from({ length: n }, (_, i) => B(x + w * i / n, y, w / n, h, c[i % c.length], 2, 1.8)).join("");
var pillow = (x, y, w, h) => B(x, y, w, h, "#f6f1e4", 6, 2) + L2(`M${x + 5} ${y + h - 4}q${w / 2 - 5} 3 ${w - 10} 0`, "#c9bfa9", 1.6);
var quilt = (x, y, w, h, c, d, trim) => B(x, y, w, h, c, 4) + b(x + 1.5, y + 1.5, w - 3, 9, trim, 2) + Array.from({ length: 3 }, (_, i) => L2(`M${x + 4} ${f12(y + 20 + i * ((h - 24) / 3))}q${w / 4} 4 ${w / 2 - 4} 0t${w / 2 - 4} 0`, d, 1.8, 0.7)).join("");
var books = (x, y, w, h, n, o2 = 0) => {
  const C3 = ["#a8404a", "#3f6690", "#d1a53d", "#5b8a5a", "#7a5590", "#c9703a", "#e6dcc0"];
  let s2 = "", q = x;
  for (let i = 0; i < n; i++) {
    const t = w / n * [0.8, 1.15, 1, 0.9, 1.15][(i + o2) % 5];
    s2 += b(q, y + (i + o2) % 3, t - 0.9, h - (i + o2) % 3, C3[(i * 3 + o2) % 7], 0.8);
    q += t;
  }
  return s2;
};
var chair0 = (c, seat) => shB(-30, -34, 60, 66, 8) + B(-30, -24, 60, 56, c, 9) + cush(-23, -16, 46, 42, seat, 8) + B(-34, -40, 68, 17, W.d, 7) + L2("M-26-35H26", "#fff", 1.8, 0.35);
var arm = (w, c, d, n) => shB(-w / 2, -26, w, 54, 10) + B(-w / 2, -28, w, 56, d, 10) + Array.from({ length: n }, (_, i) => cush(-w / 2 + 12 + i * (w - 24) / n, -12, (w - 24) / n, 36, c, 6)).join("") + cush(-w / 2 + 3, -27, w - 6, 16, c, 7) + cush(-w / 2, -14, 13, 40, c, 6) + cush(w / 2 - 13, -14, 13, 40, c, 6);
var plate2 = (x, y, s2 = 1) => G2(`translate(${x} ${y}) scale(${s2})`, R2(7, "#f4efe2", 0, 0, 1.6) + r_(4.4, "#fff") + L2("M-1.5 0q2-3 4 0", "#b5533a", 2.2));
var mug = (x, y) => R2(3.4, W.d, x, y, 1.4) + r_(1.9, "#f2d38a", x, y);
var paper = (x, y, a = 0, w = 15, h = 19) => G2(`translate(${x} ${y}) rotate(${a})`, B(-w / 2, -h / 2, w, h, "#f7efd9", 1, 1.4) + [0, 1, 2, 3].map((i) => L2(`M${-w / 2 + 3} ${-h / 2 + 4 + i * 3.6}H${w / 2 - 3 - i % 2 * 3}`, "#8d8068", 1)).join(""));
var candle = (x, y, s2 = 1) => G2(`translate(${x} ${y}) scale(${s2})`, r_(11, "#ffd873", 0, 0, 0.35) + R2(4.6, "#f7efd9", 0, 0, 1.5) + p_("M0-5q3.5 4 0 6.5q-3.5-2.500 0-6.500", "#ee8a2e"));
var bottle = (x, y, c) => R2(4.6, c, x, y, 1.5) + r_(1.7, "#fff", x - 1.4, y - 1.4, 0.7);
var pot = (r = 24) => shR(r) + R2(r, "#b0623c") + R2(r * 0.8, "#5a3d28", 0, 0, 1.6);
var bark = (r, n = 3) => shR(r) + R2(r, W.d) + R2(r * 0.82, W.l, 0, 0, 1.6) + Array.from({ length: n }, (_, i) => `<circle r="${f12(r * 0.82 * ((i + 1) / (n + 1)))}" fill="none" stroke="${W.m}" stroke-width="2"/>`).join("");
var blob = (n, r, w, c, seed = 0) => {
  const P0 = Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n, k = r + Math.sin(i * 2.4 + seed) * w;
    return [Math.cos(a) * k, Math.sin(a) * k];
  }), m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = "";
  P0.forEach((p, i) => {
    const q = P0[(i + 1) % n], a = m(P0[(i + n - 1) % n], p), z = m(p, q), k = 1.28;
    d += `${i ? "" : `M${f12(a[0])} ${f12(a[1])}`}Q${f12(p[0] * k)} ${f12(p[1] * k)} ${f12(z[0])} ${f12(z[1])}`;
  });
  return d + "z";
};
var crown = (c, seed, sp = 1) => p_(blob(9, 38, 3, 0, seed), "#1b1410", 0.22).replace("<path", '<path transform="translate(3 5)"') + P(blob(9, 38, 3, 0, seed), c[0]) + p_(blob(8, 29, 3, 0, seed + 1), c[1]).replace("<path", '<path transform="translate(-3 -4)"') + p_(blob(7, 18, 2.5, 0, seed + 2), c[2]).replace("<path", '<path transform="translate(-8 -10)"') + [[-16, -20], [-2, -24], [-22, -6], [10, -12], [16, 8], [-8, 14], [4, 26], [-24, 14], [24, -14]].map(([x, y], i) => L2(`M${x} ${y}q3.500-4 7 0`, i % 3 ? c[2] : c[3], 2.4, 0.85 * sp)).join("");
var tomb = (x, y, w, h) => shB(x, y, w, h, 12) + P(`M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z`, ST.m) + L2(`M${x + 5} ${y + w / 2}a${w / 2 - 5} ${w / 2 - 5} 0 0 1 ${w - 10} 0`, "#fff", 1.8, 0.4);
var rope = (d, w = 6) => L2(d, K, w + 2.6) + L2(d, "#d3b077", w) + `<path d="${d}" fill="none" stroke="#8d6a38" stroke-width="${w}" stroke-dasharray="1.6 4"/>`;
var rug = (x, y, w, h, a, c, g) => Array.from({ length: Math.round(h / 6) }, (_, i) => L2(`M${x - 4} ${y + 3 + i * 6}h4M${x + w} ${y + 3 + i * 6}h4`, "#e9dcc0", 1.8)).join("") + B(x, y, w, h, a, 2, 2) + `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="none" stroke="${g}" stroke-width="2"/><rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" fill="${c}"/>` + Array.from({ length: Math.max(1, Math.round((w - 20) / 20)) }, (_, i, n = Math.max(1, Math.round((w - 20) / 20))) => {
  const X = x + 10 + (w - 20) * (i + 0.5) / n;
  return p_(`M${f12(X)} ${y + h / 2 - 9}l8 9l-8 9l-8-9z`, g) + p_(`M${f12(X)} ${y + h / 2 - 4.5}l4 4.500l-4 4.500l-4-4.500z`, a);
}).join("");
var STAMPS = {
  /* ---------- เตาและไฟ ---------- */
  fireplace: ["เตาผิง", 18, glow(44, 0.28, "#ffb14d") + shB(-48, -34, 96, 40) + stoneRow(-48, -34, 96, 16, 6) + B(-48, -20, 24, 26, ST.m) + B(24, -20, 24, 26, ST.l) + b(-24, -20, 48, 24, "#2c211d") + L2("M-15 0L13-9M-13-9L15 0", K, 9) + L2("M-15 0L13-9M-13-9L15 0", "#8a5a2e", 6) + flame(0, -9, 0.8) + flame(-11, -5, 0.45) + flame(11, -5, 0.45) + B(-40, 5, 80, 11, "#8d9594", 2) + L2("M-36 8H36", "#fff", 1.6, 0.4) + wood(-50, -38, 100, 9, W.d, 2, 1) + candle(-38, -33, 0.7) + candle(38, -33, 0.7), { box: [100, 60] }],
  hearth: ["เตาไฟหิน", 12, shB(-46, -36, 92, 72, 6) + stoneRow(-46, -36, 92, 17, 5) + stoneRow(-46, 19, 92, 17, 5, [ST.l, ST.m]) + B(-46, -19, 17, 38, ST.m) + B(29, -19, 17, 38, ST.l) + b(-29, -19, 58, 38, "#2c211d") + spin(3, L2("M-17 0H17", K, 9) + L2("M-17 0H17", "#7a4d28", 6), 20) + flame(0, 0, 1), { box: [94, 74] }],
  stove: ["เตาทำครัว", 13, shB(-46, -34, 92, 68) + B(-46, -34, 92, 68, "#4c5860", 5) + b(-42, -31, 84, 5, "#7c8c96") + R2(14, "#2f383d", -23, -6) + R2(14, "#2f383d", 21, -6) + `<circle cx="21" cy="-6" r="9" fill="none" stroke="#e8682c" stroke-width="3"/><circle cx="21" cy="-6" r="4" fill="#f7b13c"/>` + R2(16, MT.m, -23, -6) + R2(11.5, "#c96f3b", -23, -6, 1.6) + r_(3, "#f3dfa4", -27, -9) + r_(2.4, "#7fa64f", -19, -3) + L2("M-7-6H8", MT.d, 5) + B(-38, 17, 76, 12, "#39444b", 3, 1.8) + [-26, -9, 9, 26].map((x) => R2(3.4, BR, x, 23, 1.2)).join(""), { box: [94, 70] }],
  oven: ["เตาอบหิน", 16, shR(44) + R2(44, ST.m) + spin(10, L2("M29 0H42", ST.d, 2.4)) + R2(29, ST.l, 0, -2, 2) + spin(7, L2("M14 0H28", ST.d, 1.8)) + R2(9, "#3a2d27", 0, -4) + P("M-17 32h34v15h-34z", ST.d) + b(-12, 33, 24, 11, "#2c211d") + flame(0, 39, 0.42)],
  brazier: ["กระถางไฟ", 9, glow(48, 0.4, "#ffb14d") + spin(3, B(-3, 20, 6, 16, MT.d, 2, 1.8)) + R2(26, MT.d) + R2(20, "#3a2d27", 0, 0, 1.8) + r_(14, "#c94f22") + flame(0, 0, 0.9)],
  fire: ["กองไฟ", 11, glow(48, 0.35, "#ffb14d") + spin(8, R2(8.5, ST.m, 36, 0, 2) + r_(3, "#fff", 34, -3, 0.35)) + spin(3, L2("M-20 0H20", K, 11) + L2("M-20 0H20", "#8a5a2e", 7.5) + L2("M-16-1H10", "#b98550", 2), 15) + flame(0, 0, 1.15)],
  torch: ["คบเพลิง", 8, glow(48, 0.42, "#ffb14d") + B(-6, 6, 12, 38, "#6d4726", 3) + B(-11, 2, 22, 10, MT.d, 3) + flame(0, -10, 1.05), { box: [40, 96] }],
  lamp: ["โคมไฟ", 8, glow(49, 0.5) + R2(20, BD) + S(6, 17, 12, "#fff3c0", 1.6) + R2(6, "#f7b13c", 0, 0, 1.4)],
  candle: ["เทียน", 5, glow(49, 0.45) + R2(22, BR) + R2(12, "#f7efd9", 0, 0, 2) + p_("M0-14q10 11 0 18q-10-7 0-18", "#ee8a2e") + p_("M0-7q5 6 0 9q-5-3 0-9", "#fff0b0")],
  candelabra: ["เชิงเทียน", 10, glow(49, 0.4) + spin(5, L2("M0 0V-28", K, 7) + L2("M0 0V-28", BR, 4.4) + G2("translate(0 -30)", candle(0, 0, 1.25))) + R2(8, BR)],
  chandelier: ["โคมระย้า", 22, glow(49, 0.32) + `<circle r="34" fill="none" stroke="${K}" stroke-width="7"/><circle r="34" fill="none" stroke="${BR}" stroke-width="4"/>` + spin(4, L2("M0 0H34", K, 5) + L2("M0 0H34", BR, 2.6)) + spin(8, candle(34, 0, 0.8)) + S(8, 11, 7, "#fff3c0", 1.8)],
  lamppost: ["เสาโคม", 10, glow(49, 0.45) + R2(24, MT.d) + S(8, 21, 17, MT.m, 1.6) + R2(13, "#fff3c0", 0, 0, 2) + r_(6, "#f7c65a")],
  /* ---------- ที่นอนที่นั่ง ---------- */
  bed: ["เตียงใหญ่", 19, shB(-38, -48, 76, 96) + B(-38, -48, 76, 96, W.d, 5) + b(-34, -40, 68, 84, "#efe6d2", 4) + pillow(-32, -39, 30, 20) + pillow(2, -39, 30, 20) + quilt(-35, -14, 70, 58, "#a8404a", "#7c2a34", "#efd9a7") + B(-41, -49, 82, 9, W.x, 4) + L2("M-36-46H36", "#fff", 1.6, 0.3), { box: [80, 98] }],
  single: ["เตียงเดี่ยว", 18, shB(-25, -48, 50, 96) + B(-25, -48, 50, 96, W.d, 5) + b(-21, -40, 42, 84, "#efe6d2", 4) + pillow(-18, -39, 36, 19) + quilt(-22, -15, 44, 59, "#3f6690", "#2b4a6c", "#dfe8ee") + B(-28, -49, 56, 9, W.x, 4), { box: [56, 98] }],
  canopy: ["เตียงสี่เสา", 22, shB(-42, -48, 84, 96) + B(-42, -48, 84, 96, W.x, 4) + b(-36, -41, 72, 84, "#efe6d2", 4) + pillow(-33, -39, 31, 19) + pillow(2, -39, 31, 19) + quilt(-37, -14, 74, 57, "#6a4a86", "#4a3163", "#efd9a7") + p_("M-42-48h84v10q-14 9-28 0t-28 0t-28 0z", "#4a3163", 0.9) + [[-40, -46], [40, -46], [-40, 46], [40, 46]].map(([x, y]) => R2(6, BR, x, y, 2)).join(""), { box: [88, 98] }],
  cradle: ["เปลเด็ก", 10, shB(-28, -42, 56, 84, 12) + B(-28, -42, 56, 84, W.m, 12) + b(-22, -36, 44, 72, "#f6f1e4", 9) + pillow(-15, -33, 30, 17) + B(-22, -8, 44, 43, "#9cc7cf", 8, 2) + S(5, 9, 4, "#fff3c0", 0.8) + L2("M-36-34H36M-36 34H36", W.x, 6), { box: [72, 86] }],
  hammock: ["เปลญวน", 20, L2("M-49 0L-34-10M-49 0L-34 0M-49 0L-34 10M49 0L34-10M49 0L34 0M49 0L34 10", "#a88753", 2) + p_("M-35-12Q0-22 35-12V17Q0 26-35 17z", "#1b1410", 0.2) + P("M-35-14Q0-24 35-14V14Q0 24-35 14z", "#d8a65b") + [-18, 0, 18].map((x) => L2(`M${x}-19V19`, "#b5533a", 4)).join("") + pillow(-31, -11, 15, 22), { box: [100, 48] }],
  sofa: ["โซฟา", 20, arm(96, "#b25a50", "#7d3530", 3), { box: [98, 58] }],
  armchair: ["เก้าอี้นวม", 11, G2("scale(1.450)", arm(62, "#4f7f6b", "#2f5447", 1)), { box: [92, 84] }],
  chair: ["เก้าอี้", 7, chair0(W.m, "#b25a50"), { box: [70, 76] }],
  stool: ["สตูล", 6, shR(34) + R2(34, W.m) + R2(26, W.l, 0, 0, 1.6) + L2("M-18-8q18-8 34 0M-20 4q20-6 40 0M-14 15q14-4 28 0", W.d, 2)],
  bench: ["ม้านั่ง", 16, wood(-48, -14, 96, 28, W.m, 4, 3) + [-36, 36].map((x) => r_(2, W.x, x, -8) + r_(2, W.x, x, 8)).join(""), { box: [98, 32] }],
  pew: ["ม้านั่งมีพนัก", 17, wood(-48, -8, 96, 24, W.m, 3, 2) + wood(-48, -20, 96, 12, W.d, 3, 1) + B(-50, -20, 7, 38, W.x, 2) + B(43, -20, 7, 38, W.x, 2), { box: [100, 42] }],
  throne: ["บัลลังก์", 14, shB(-34, -44, 68, 86) + P("M-34-28L-24-46L-12-34L0-48L12-34L24-46L34-28V40H-34z", BR) + cush(-22, -14, 44, 48, "#8f2d35", 6) + cush(-22, -28, 44, 15, "#a63a41", 5) + B(-35, -14, 13, 50, BD, 4) + B(22, -14, 13, 50, BD, 4) + [[-24, -36], [0, -38], [24, -36]].map(([x, y], i) => R2(4, ["#4fa3c7", "#c8414b", "#4fa3c7"][i], x, y, 1.4)).join(""), { box: [72, 92] }],
  cushion: ["เบาะรองนั่ง", 7, shB(-34, -34, 68, 68, 16) + P("M-36-36Q0-26 36-36Q26 0 36 36Q0 26-36 36Q-26 0-36-36z", "#6a4a86") + L2("M-26-26Q0-18 26-26", "#fff", 2.4, 0.35) + R2(5, BR, 0, 0, 1.6) + L2("M-7-7L-20-20M7-7L20-20M7 7L20 20M-7 7L-20 20", "#4a3163", 2)],
  /* ---------- โต๊ะ ---------- */
  table: ["โต๊ะ", 16, wood(-47, -28, 94, 56, W.m, 4, 4) + mug(-28, -10) + R2(8, "#c9703a", 6, 2, 1.8) + r_(3, "#7fa64f", 4, 0) + r_(3, "#c8414b", 9, 4) + paper(30, 4, 14, 13, 16), { box: [96, 60] }],
  longtable: ["โต๊ะอาหารยาว", 34, [-34, -17, 0, 17, 34].map((x) => G2(`translate(${x} -17) scale(.15)`, chair0(W.m, "#b25a50")) + G2(`translate(${x} 17) rotate(180) scale(.15)`, chair0(W.m, "#b25a50"))).join("") + wood(-46, -12, 92, 24, W.m, 3, 3) + b(-44, -3, 88, 6, "#a8404a", 1) + [-34, -17, 0, 17, 34].map((x) => plate2(x, -7.5, 0.42) + plate2(x, 7.5, 0.42)).join("") + candle(-25, 0, 0.42) + candle(25, 0, 0.42) + E(0, 0, 5, 2.6, "#c9703a", 1), { box: [96, 48] }],
  round: ["โต๊ะกลม", 17, [0, 90, 180, 270].map((a) => G2(`rotate(${a}) translate(0 -37) scale(.36)`, chair0(W.m, "#4f7f6b"))).join("") + shR(27) + R2(27, W.m) + `<circle r="21" fill="none" stroke="${W.x}" stroke-width="1.300" opacity=".5"/>` + L2("M-20-9q20-6 40 0M-24 3q24-5 48 0M-16 14q16-4 32 0", W.d, 1.6) + candle(0, 0, 0.9) + mug(-13, 7) + mug(13, -8)],
  tea: ["โต๊ะเล็ก", 8, shR(40) + R2(40, W.d) + R2(33, W.m, 0, 0, 1.8) + R2(20, "#f4efe2", 0, 0, 1.8) + R2(9, "#4f7f9b", -5, -4, 1.8) + L2("M4-6l8-4", K, 4) + R2(5, "#fff", 9, 9, 1.4) + r_(2.6, "#b5733a", 9, 9)],
  desk: ["โต๊ะทำงาน", 16, wood(-48, -30, 96, 50, W.d, 4, 3) + b(-26, -20, 46, 30, "#355e4b", 2) + paper(-10, -6, -8) + paper(8, -4, 9) + candle(-38, -18, 0.9) + books(24, -26, 20, 13, 5) + R2(4, "#27324a", 32, 4, 1.4) + L2("M33 3L44-9", "#f4efe2", 2.6) + G2("translate(0 34) scale(.42)", chair0(W.m, "#8f2d35").replace("scale", "scale")), { box: [98, 84] }],
  counter: ["เคาน์เตอร์ครัว", 17, shB(-48, -18, 96, 36) + B(-48, -18, 96, 36, W.d, 3) + b(-46, -16, 92, 25, ST.l, 2) + L2("M-40-10l12 4l10-5M10-12l14 5", ST.d, 1.3, 0.7) + B(-34, -11, 26, 16, W.l, 2, 1.8) + R2(4.6, "#d8603b", -26, -3, 1.4) + r_(3, "#7fa64f", -17, -5) + L2("M-13 2L-2-6", MT.d, 3) + bottle(14, -6, "#5b8a5a") + bottle(25, -7, "#a8404a") + R2(8, "#efe4cc", 37, -3, 1.8) + L2("M-30 13h12M-6 13h12M18 13h12", BR, 2), { box: [98, 38] }],
  bar: ["บาร์เครื่องดื่ม", 22, shB(-48, -20, 96, 26) + wood(-48, -20, 96, 24, W.d, 4, 2) + b(-46, -4, 92, 5, W.l) + [-36, -20, -4, 12].map((x, i) => mug(x, -11 + i % 2 * 3)).join("") + bottle(28, -13, "#5b8a5a") + bottle(38, -11, "#c9703a") + [-32, -11, 11, 32].map((x) => G2(`translate(${x} 19) scale(.24)`, shR(34) + R2(34, W.m) + R2(25, "#a8404a", 0, 0, 3))).join(""), { box: [98, 50] }],
  mapdesk: ["โต๊ะแผนที่", 22, wood(-48, -32, 96, 64, W.d, 4, 4) + P("M-40-24q20 4 40 0t40 0v48q-20-4-40 0t-40 0z", "#ecdcb0", 1.8) + p_("M-30-14q12-6 20 2t16 0q10 4 4 12t-18 8q-16 2-22-6t0-16z", "#a9c28a") + L2("M14-16q8 8 4 16t10 14", "#4f8ea8", 2.6) + L2("M-24 12L-6 0L8 6L26-10", "#a8404a", 1.8).replace("/>", ' stroke-dasharray="4 4"/>') + [[-24, 12, "#a8404a"], [26, -10, "#3f6690"], [4, -10, "#d1a53d"]].map(([x, y, c]) => P(`M${x} ${y - 9}l4 9h-8z`, c, 1.3)).join("") + S(4, 8, 2.6, "#7a5a34", 0.8).replace("<polygon", '<polygon transform="translate(30 14)"'), { box: [98, 66] }],
  dresser: ["โต๊ะเครื่องแป้ง", 13, wood(-44, -22, 88, 36, W.l, 4, 2) + B(-24, -34, 48, 13, BR, 5) + b(-20, -31, 40, 7, "#cfe8ef", 3) + L2("M-12-29l5 3M-4-30l3 2", "#fff", 2) + bottle(-32, -6, "#c86f93") + bottle(-22, -2, "#7ab4c4") + B(16, -10, 18, 13, "#a8404a", 3, 1.8) + G2("translate(0 30) scale(.4)", shR(34) + R2(34, W.m) + R2(26, "#c86f93", 0, 0, 3)), { box: [92, 80] }],
  /* ---------- ตู้และที่เก็บของ ---------- */
  shelf: ["ชั้นหนังสือ", 17, shB(-48, -17, 96, 34) + B(-48, -17, 96, 34, W.d, 3) + b(-44, -12, 88, 25, W.x, 1) + books(-43, -11, 40, 22, 9) + books(5, -11, 38, 22, 8, 3) + B(-2.5, -14, 5, 28, W.m, 1, 1.4) + L2("M-44-15H44", "#fff", 1.4, 0.3), { box: [98, 36] }],
  wardrobe: ["ตู้เสื้อผ้า", 15, wood(-46, -24, 92, 44, W.d, 3, 2) + B(-48, 14, 96, 9, W.x, 2) + L2("M0-22V14", K, 2.2) + R2(3, BR, -6, 18, 1.2) + R2(3, BR, 6, 18, 1.2) + P("M-34-14l26 8l-26 8z", W.m, 1.5) + P("M34-14l-26 8l26 8z", W.m, 1.5), { box: [98, 50] }],
  cabinet: ["ตู้โชว์", 14, shB(-46, -18, 92, 36) + B(-46, -18, 92, 36, W.x, 3) + b(-41, -13, 82, 24, "#cfe8ef", 2) + R2(7, BR, -28, -1, 1.5) + S(6, 9, 5, "#7ad3e6", 1.3) + G2("translate(27 -1)", S(5, 9, 4, "#e6dcc0", 1.3)) + L2("M-36-9l10 8M12-10l8 7", "#fff", 2.2, 0.8) + L2("M-14-13V11M14-13V11", W.x, 2.4), { box: [94, 38] }],
  chest: ["หีบสมบัติ", 10, shB(-44, -30, 88, 60, 7) + B(-44, -30, 88, 60, W.d, 8) + L2("M-40-14H40M-40 2H40", W.x, 2, 0.6) + L2("M-40-26H40", "#fff", 2, 0.35) + [-30, 24].map((x) => B(x, -31, 8, 62, BR, 1, 1.8)).join("") + b(-44, 9, 88, 4, W.x) + B(-9, 3, 18, 18, BR, 3) + r_(3, K, 0, 10) + L2("M0 11V16", K, 3), { box: [92, 64] }],
  crate: ["ลังไม้", 9, shB(-42, -42, 84, 84) + B(-42, -42, 84, 84, W.l, 3) + [-21, 0, 21].map((x) => L2(`M${x}-40V40`, W.d, 2)).join("") + L2("M-34-34L34 34", K, 13) + L2("M-34-34L34 34", W.m, 9.5) + `<rect x="-38" y="-38" width="76" height="76" rx="2" fill="none" stroke="${K}" stroke-width="12"/><rect x="-38" y="-38" width="76" height="76" rx="2" fill="none" stroke="${W.m}" stroke-width="8.500"/>` + [[-38, -38], [38, -38], [-38, 38], [38, 38]].map(([x, y]) => r_(2.4, W.x, x, y)).join("")],
  barrel: ["ถังไม้", 8, shR(42) + R2(42, W.d) + `<circle r="37" fill="none" stroke="${MT.m}" stroke-width="5"/>` + R2(32, W.l, 0, 0, 1.8) + L2("M-20-24V24M-7-31V31M7-31V31M20-24V24", W.d, 1.8) + R2(6, W.x, 0, 10, 1.6)],
  keg: ["ถังเบียร์", 13, shB(-44, -30, 88, 60, 14) + P("M-42-24Q0-38 42-24V24Q0 38-42 24z", W.m) + [-16, 0, 16].map((y) => L2(`M-41 ${y}Q0 ${y * 1.3} 41 ${y}`, W.d, 1.8)).join("") + [-30, 30].map((x) => L2(`M${x}-27V27`, K, 9) + L2(`M${x}-27V27`, MT.m, 6)).join("") + R2(5, W.x, 0, 0, 1.6) + B(-5, 28, 10, 13, BR, 2, 1.8), { box: [90, 80] }],
  sack: ["กระสอบ", 9, shR(38) + P(blob(8, 34, 3, 0, 2), "#cdb083") + L2("M-22 12q20 12 42-4M-26-2q8 6 14 4M12 20q8-2 12-8", "#9d8052", 2.4) + P("M-13-16q13-12 26 0q-4 8-13 8t-13-8z", "#e6d1a5", 2) + L2("M-12-12q12 8 24 0", "#8a5a2e", 3)],
  basket: ["ตะกร้าผลไม้", 8, shR(38) + R2(38, "#b98550") + `<circle r="33" fill="none" stroke="#7b5227" stroke-width="5" stroke-dasharray="6 4"/>` + r_(27, "#5a3d28") + R2(11, "#c8414b", -10, -8, 1.8) + R2(11, "#d8a03c", 11, -6, 1.8) + R2(11, "#7fa64f", 0, 11, 1.8) + r_(3, "#fff", -13, -12, 0.6) + r_(3, "#fff", 8, -10, 0.6)],
  weapons: ["แร็คอาวุธ", 16, wood(-48, -16, 96, 14, W.d, 3, 1) + [-34, -12, 10, 32].map((x, i) => i % 2 ? L2(`M${x}-12V30`, K, 5.5) + L2(`M${x}-12V30`, W.m, 3) + P(`M${x} 24l-9 6q0 12 9 14z`, MT.l, 1.8) : P(`M${x - 3.5}-2L${x} 40L${x + 3.5}-2z`, MT.l, 1.6) + B(x - 9, -6, 18, 5, BR, 2, 1.5) + B(x - 2.5, -15, 5, 10, "#7c2a34", 2, 1.3)).join(""), { box: [98, 60] }],
  armor: ["ชุดเกราะตั้งโชว์", 10, shR(36) + R2(36, W.d) + R2(30, W.m, 0, 0, 1.6) + P("M-28-6q28-18 56 0l-6 18q-22 10-44 0z", MT.m) + R2(12, MT.l, -25, 0) + R2(12, MT.l, 25, 0) + R2(14, MT.l, 0, -3) + L2("M0-15V8M-7 2H7", MT.d, 2.6) + p_("M-3-17q3-14 14-14q-4 10-8 14z", "#a8404a")],
  /* ---------- ครัวและห้องน้ำ ---------- */
  sink: ["อ่างล้าง", 11, shB(-44, -28, 88, 56) + B(-44, -28, 88, 56, ST.m, 5) + L2("M-39-24H39", "#fff", 2, 0.4) + B(-32, -14, 64, 34, "#f1eee4", 9, 2) + b(-27, -9, 54, 24, "#9fd3e2", 7) + L2("M-18 2q9-5 18 0t18 0", "#fff", 2.2, 0.8) + B(-4, -27, 8, 20, BR, 3, 1.8) + R2(4, BR, -15, -21, 1.5) + R2(4, BR, 15, -21, 1.5), { box: [92, 60] }],
  cauldron: ["หม้อใหญ่", 10, glow(48, 0.2, "#9be07c") + spin(3, R2(6, "#30383c", 0, 36)) + shR(36) + R2(36, "#434d52") + R2(28, "#29312f", 0, 0, 1.8) + r_(25, "#6dae58") + [[-9, -6, 6], [8, 3, 8], [-4, 12, 4], [11, -12, 4]].map(([x, y, r]) => R2(r, "#a9dd86", x, y, 1.3)).join("") + L2("M12 14L38-30", K, 7) + L2("M12 14L38-30", W.l, 4)],
  tub: ["อ่างอาบน้ำ", 18, shB(-28, -46, 56, 92, 26) + B(-28, -46, 56, 92, "#e9e5da", 26) + B(-21, -38, 42, 78, "#9fd3e2", 19, 1.8) + L2("M-12-6q6-4 12 0t12 0M-13 10q6-4 12 0t12 0", "#fff", 2.2, 0.85) + [[-8, -24, 8], [5, -27, 9], [11, -16, 6], [-13, -14, 5], [0, -16, 6]].map(([x, y, r]) => R2(r, "#fff", x, y, 1)).join("") + B(-4, 34, 8, 14, BR, 3, 1.8), { box: [60, 96] }],
  bucket: ["ถังน้ำ", 6, shR(38) + R2(38, W.m) + `<circle r="34" fill="none" stroke="${MT.d}" stroke-width="4"/>` + R2(28, "#6fb6cc", 0, 0, 1.8) + L2("M-14-4q7-5 14 0t14 0", "#fff", 2.6, 0.8) + L2("M-38 0Q0 46 38 0", K, 6) + L2("M-38 0Q0 46 38 0", MT.l, 3)],
  toilet: ["ส้วม", 9, shB(-26, -42, 52, 82) + B(-28, -42, 56, 20, W.m, 4) + E(0, 8, 26, 32, "#f1eee4") + E(0, 10, 17, 22, "#c9d9dc", 1.8) + R2(5, BR, 0, -32, 1.5), { box: [60, 88] }],
  bath: ["บ่อน้ำร้อน", 40, shR(47) + spin(14, R2(8, ST.m, 41, 0, 1.8)) + R2(35, "#6fbccb", 0, 0, 1.8) + r_(26, "#8fd2dc") + L2("M-18-8q6-5 12 0t12 0t12 0M-20 6q6-5 12 0t12 0t12 0", "#fff", 2, 0.8) + L2("M-8-14q-6-8 0-14M6-12q-6-8 0-14", "#fff", 3, 0.55)],
  /* ---------- พรมและของแต่งห้อง ---------- */
  rug: ["พรมแดง", 24, rug(-45, -29, 90, 58, "#8f2d35", "#a63a41", "#e0b45a"), { flat: 1, box: [98, 60] }],
  rugblue: ["พรมน้ำเงิน", 24, rug(-45, -29, 90, 58, "#274a6b", "#31597f", "#d9c48a"), { flat: 1, box: [98, 60] }],
  runner: ["พรมทางยาว", 34, rug(-46, -12, 92, 24, "#355e4b", "#44775f", "#e0c97a"), { flat: 1, box: [100, 26] }],
  rugcircle: ["พรมกลม", 24, R2(47, "#6a4a86", 0, 0, 2) + `<circle r="41" fill="none" stroke="#e0b45a" stroke-width="2.600"/>` + r_(34, "#83629f") + spin(8, p_("M0-32q8 11 0 20q-8-9 0-20", "#e0b45a")) + S(8, 13, 8, "#6a4a86", 1.2) + r_(5, "#e0b45a"), { flat: 1 }],
  pelt: ["พรมหนังสัตว์", 22, P("M-6-46Q0-50 6-46L10-34Q24-36 38-46L46-38Q36-24 28-18Q32 4 28 18Q38 28 46 40L36 46Q24 36 14 34Q6 42 0 48Q-6 42-14 34Q-24 36-36 46L-46 40Q-38 28-28 18Q-32 4-28-18Q-36-24-46-38L-38-46Q-24-36-10-34z", "#8a5f3c", 2) + p_("M-12-26Q0-34 12-26Q20 0 12 24Q0 32-12 24Q-20 0-12-26z", "#a87a50") + E(0, -38, 9, 10, "#7a5230", 1.8) + r_(1.8, K, -3.5, -40) + r_(1.8, K, 3.5, -40) + L2("M-4 0l4 4l4-4M-8 12l4 4M8 12l-4 4", "#7a5230", 2), { flat: 1 }],
  plant: ["ไม้กระถาง", 10, pot(24) + spin(7, P("M0-4C-12-16-10-36 0-46C10-36 12-16 0-4z", LF[1], 1.8) + L2("M0-8V-36", LF[2], 1.8)) + spin(5, P("M0 0C-7-8-6-20 0-27C6-20 7-8 0 0z", LF[2], 1.5), 20)],
  fern: ["เฟิร์นกระถาง", 11, pot(18) + spin(9, L2("M0 0Q6-24 0-46", LF[0], 3) + [12, 20, 28, 36].map((y) => L2(`M${f12(y < 30 ? 2.5 : 1.5)}-${y}l-8-6M${f12(y < 30 ? 2.5 : 1.5)}-${y}l8-4`, LF[1], 3)).join(""))],
  vase: ["แจกันดอกไม้", 8, shR(22) + R2(22, "#4f8ea8") + R2(15, "#2c4f60", 0, 0, 1.6) + spin(6, L2("M0 0V-26", LF[1], 3) + [0, 72, 144, 216, 288].map((a) => `<circle cx="${f12(Math.sin(a / 57.3) * 6)}" cy="${f12(-32 - Math.cos(a / 57.3) * 6)}" r="5" fill="${a % 144 ? "#e58aa4" : "#f0a5b9"}"/>`).join("") + r_(3.6, "#f7dc83", 0, -32)) + R2(7, "#f7efd9", 0, 0, 1.5)],
  painting: ["ภาพแขวนผนัง", 11, shB(-46, -26, 92, 50) + B(-46, -26, 92, 50, BR, 2) + b(-38, -18, 76, 34, "#a9d3df") + p_("M-38 16V4L-20-10L-4 4L10-6L38 8V16z", "#6a9a58") + p_("M-38 16V10Q0 2 38 12V16z", "#4d7c4b") + r_(5, "#fff3c0", 24, -9) + L2("M-43-23H43", "#fff", 1.8, 0.5), { box: [94, 54] }],
  mirror: ["กระจก", 9, shB(-26, -44, 52, 88, 24) + B(-26, -44, 52, 88, BR, 25) + B(-19, -37, 38, 74, "#cfe8ef", 19, 1.6) + L2("M-9-18L7-30M-11-4L11-20", "#fff", 4, 0.9), { box: [56, 92] }],
  clock: ["นาฬิกาตั้งพื้น", 9, wood(-26, -40, 52, 78, W.x, 5, 1) + R2(19, BR, 0, -16, 2) + R2(15, "#f7efd9", 0, -16, 1.5) + spin(12, "").replace(/.*/, "") + [0, 90, 180, 270].map((a) => G2(`translate(0 -16) rotate(${a})`, L2("M0-12V-9", K, 1.8))).join("") + L2("M0-16V-25M0-16L6-13", K, 2.2) + b(-10, 9, 20, 23, "#2a1c12", 2) + L2("M0 9V22", BR, 2) + R2(5, BR, 0, 24, 1.4), { box: [56, 82] }],
  piano: ["เปียโน", 18, p_("M-42-20Q-42-42-14-42Q8-42 12-20Q18-8 44-8V26H-42z", "#1b1410", 0.22).replace("<path", '<path transform="translate(2 4)"') + P("M-42-20Q-42-44-14-44Q8-44 12-22Q18-10 44-10V22H-42z", "#2f2a33") + L2("M-36-20Q-36-38-14-38Q4-38 7-20Q14-5 38-4", "#5c5366", 2.2) + L2("M-24 2V-32M-14 2V-34M-4 2V-28M6 2V-12", BR, 1.3, 0.8) + B(-42, 8, 86, 15, "#f7f3e8", 2, 1.8) + Array.from({ length: 13 }, (_, i) => L2(`M${f12(-42 + (i + 1) * 6.15)} 9V22`, "#a9a292", 0.9)).join("") + [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => b(-38.2 + i * 6.15, 8.5, 4, 8, "#1f1b22", 0.6)).join("") + B(-22, 32, 44, 15, "#8f2d35", 5, 2), { box: [90, 94] }],
  harp: ["ฮาร์ป", 11, P("M-28 42L-34-38Q-20-48-6-34Q12-16 32-30L36-22Q16-2-10-22Q-22-32-26-26L-16 34L30-14L34-8L-12 46z", BR) + [-20, -14, -6, 2, 11, 20].map((x, i) => L2(`M${x}-${[22, 18, 14, 10, 11, 14][i]}L${f12(-15 + (x + 20) * 0.9)} ${f12(30 - (x + 20) * 0.9)}`, "#f7efd9", 1.3)).join("")],
  globe: ["ลูกโลก", 9, shR(38) + `<circle r="38" fill="none" stroke="${K}" stroke-width="9"/><circle r="38" fill="none" stroke="${BR}" stroke-width="5"/>` + R2(29, "#5fa3bd", 0, 0, 2) + p_("M-18-14q10-10 20-4t4 14t-14 4t-10-14zM4 8q10-6 16 0t-6 14q-10 2-10-14z", "#8fbd74") + L2("M-16-18q6-6 14-6", "#fff", 3, 0.6) + L2("M-30-30L30 30", BD, 2.6)],
  books: ["กองหนังสือ", 7, G2("rotate(-12)", shB(-34, -24, 68, 48) + B(-34, -24, 68, 48, "#3f6690", 3) + b(-30, 14, 60, 7, "#f4ecd6")) + G2("translate(-2 -3) rotate(14)", B(-28, -21, 56, 42, "#a8404a", 3) + b(-24, 12, 48, 6, "#f4ecd6") + L2("M-14-10H14M-10-3H10", BR, 2.4))],
  trophy: ["หัวสัตว์สตัฟฟ์", 10, P("M-22-28H22V-6Q22 14 0 22Q-22 14-22-6z", W.d) + E(0, 6, 12, 20, "#a87a50") + E(0, 22, 7, 7, "#6b4a30", 1.8) + r_(2, K, -6, 2) + r_(2, K, 6, 2) + L2("M-8-10Q-20-16-22-34M-16-20L-34-28M-19-28L-32-42M8-10Q20-16 22-34M16-20L34-28M19-28L32-42", K, 7) + L2("M-8-10Q-20-16-22-34M-16-20L-34-28M-19-28L-32-42M8-10Q20-16 22-34M16-20L34-28M19-28L32-42", "#e6d8b8", 4)],
  banner: ["ธงประดับ", 11, shB(-26, -38, 52, 74) + P("M-26-38H26V36L0 22L-26 36z", "#8f2d35") + `<path d="M-20-32H20V25L0 14L-20 25z" fill="none" stroke="#e0b45a" stroke-width="2.200"/>` + S(8, 13, 7, "#e0b45a", 1.2).replace("<polygon", '<polygon transform="translate(0 -10)"') + B(-32, -44, 64, 8, W.d, 4) + R2(5, BR, -32, -40, 1.6) + R2(5, BR, 32, -40, 1.6), { box: [68, 88] }],
  screen: ["ฉากกั้น", 17, L2("M-48 8L-18-8L14 8L46-8", K, 13) + L2("M-48 8L-18-8L14 8L46-8", "#e9dcc0", 8.5) + [[-48, 8], [-18, -8], [14, 8], [46, -8]].map(([x, y]) => R2(5.5, W.x, x, y, 1.8)).join("") + L2("M-38 3l6-3M-6-2l6 3M24 3l6-3", "#a8404a", 3), { box: [100, 34] }],
  statue: ["รูปปั้น", 12, shB(-38, -38, 76, 76) + B(-38, -38, 76, 76, ST.m, 4) + B(-30, -30, 60, 60, ST.l, 3, 1.6) + P("M-24-4q24-16 48 0l-4 15q-20 11-40 0z", "#e3e7e4") + R2(11, "#f1f3f0", 0, -4) + L2("M-6-10q6-5 12 0", ST.d, 2.2) + L2("M18 2L30-22", K, 6.5) + L2("M18 2L30-22", "#e3e7e4", 3.6)],
  /* ---------- ช่าง เวทมนตร์ ความรู้ ---------- */
  workbench: ["โต๊ะช่าง", 17, wood(-48, -28, 96, 52, W.l, 3, 4) + L2("M-34-16L-14 2", K, 7) + L2("M-34-16L-14 2", W.d, 4.4) + G2("translate(-36 -18) rotate(42)", B(-9, -6, 18, 11, MT.m, 2, 1.8)) + P("M0-16h34l-4 8H0z", MT.l, 1.8) + L2("M2-8l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3", MT.d, 1.5) + B(-6, -17, 9, 10, W.d, 3, 1.6) + G2("translate(20 9)", S(8, 9, 6.5, BR, 1.5) + r_(3, W.x)) + p_("M-6 14q5-6 10 0t8-2q-3 7-9 6z", "#efd9a7") + B(38, 12, 14, 16, MT.d, 2), { box: [98, 58] }],
  anvil: ["ทั่ง", 10, shR(38) + R2(40, W.d) + R2(34, W.m, 0, 0, 1.6) + P("M-44-12Q-26-14-22-15H24V13H-22Q-26 12-44 4z", MT.m) + b(-20, -12, 42, 6, MT.l, 1) + r_(2.6, K, 16, 6) + L2("M-4 30L24 14", K, 7) + L2("M-4 30L24 14", W.l, 4) + G2("translate(26 13) rotate(-30)", B(-7, -10, 14, 20, MT.d, 2, 1.8))],
  forge: ["เตาหลอม", 17, glow(46, 0.22, "#ffb14d") + shB(-46, -36, 92, 70) + stoneRow(-46, -36, 92, 16, 5) + stoneRow(-46, 18, 92, 16, 5, [ST.l, ST.m]) + B(-46, -20, 16, 38, ST.m) + B(14, -20, 32, 38, ST.l) + b(-30, -20, 44, 38, "#3a1c12") + [[-20, -8], [-8, 4], [2, -10], [-18, 9], [6, 8], [-6, -10]].map(([x, y], i) => R2(6.5, i % 2 ? "#e8682c" : "#f7a13c", x, y, 1.2)).join("") + P("M18-8L40-16V14L18 6z", "#8a5a2e") + L2("M24-9V7M30-11V9", W.x, 2) + L2("M-8 0L-30 30", K, 7) + L2("M-8 0L-20 16", "#ffd873", 4) + L2("M-20 16L-30 30", MT.m, 4), { box: [94, 72] }],
  grindstone: ["หินลับมีด", 9, wood(-20, -38, 40, 76, W.d, 3, 2) + B(-9, -42, 18, 84, ST.l, 8) + L2("M-4-34V34M3-30V30", ST.d, 1.8) + L2("M-36 0H36", K, 7) + L2("M-36 0H36", MT.m, 4) + R2(5, W.m, 38, 0), { box: [84, 88] }],
  loom: ["กี่ทอผ้า", 14, wood(-44, -40, 88, 12, W.d, 3, 1) + wood(-44, 28, 88, 12, W.d, 3, 1) + B(-42, -30, 9, 60, W.m, 2) + B(33, -30, 9, 60, W.m, 2) + Array.from({ length: 13 }, (_, i) => L2(`M${-30 + i * 5}-28V28`, "#efe4cc", 1.7)).join("") + b(-32, 2, 64, 26, "#a8404a") + L2("M-32 9H32M-32 21H32", "#e0b45a", 3) + p_("M-20 15l5-4l5 4l-5 4zM0 15l5-4l5 4l-5 4z", "#efe4cc") + B(-40, -10, 80, 7, W.l, 2, 1.8), { box: [92, 84] }],
  alchemy: ["โต๊ะแปรธาตุ", 16, wood(-48, -28, 96, 54, W.d, 4, 3) + R2(12, "#cfe8ef", -28, -4, 1.8) + r_(9, "#7ac46f", -28, -3) + r_(2.6, "#fff", -32, -8, 0.8) + L2("M-19-11Q-6-24 8-15", K, 5) + L2("M-19-11Q-6-24 8-15", "#cfe8ef", 2.6) + R2(9, "#cfe8ef", 12, -9, 1.6) + r_(6.5, "#c86f93", 12, -8) + bottle(30, -17, "#4f8ea8") + bottle(40, -14, "#d1a53d") + bottle(33, -6, "#a8404a") + paper(-4, 12, -10, 18, 14) + R2(7, ST.l, 24, 12, 1.6) + L2("M24 12L34 4", ST.d, 4) + candle(-40, 15, 0.65), { box: [98, 58] }],
  orb: ["ลูกแก้ววิเศษ", 8, glow(48, 0.35, "#b79bf0") + R2(27, BR) + S(8, 27, 20, BD, 1.6) + R2(20, "#a98be6", 0, 0, 2) + r_(13, "#cdbcf5", -3, -3) + r_(4.6, "#fff", -7, -8) + L2("M-6 8q8 2 11-6", "#7c5cc4", 2.2)],
  circle: ["วงเวท", 40, r_(48, "#7ad3e6", 0, 0, 0.16) + `<g fill="none" stroke="#1f8fb0" stroke-width="2.200"><circle r="47"/><circle r="39"/><circle r="17"/><polygon points="${star(3, 39, 19.5)}"/><polygon points="${star(3, 39, 19.5)}" transform="rotate(180)"/></g>` + spin(12, L2("M-3-45L0-41L3-45M0-41V-42", "#1f8fb0", 1.8)) + spin(6, R2(4, "#bff0fa", 0, -28, 1).replace(K, "#1f8fb0")) + S(6, 11, 5, "#bff0fa", 1.4).replace(K, "#1f8fb0"), { flat: 1 }],
  altar: ["แท่นบูชา", 16, shB(-46, -28, 92, 56) + B(-46, -28, 92, 56, ST.m, 4) + B(-40, -22, 80, 44, ST.l, 3, 1.6) + b(-14, -22, 28, 44, "#8f2d35") + L2("M-12-20V20M12-20V20", BR, 2) + S(8, 12, 7, BR, 1.6) + r_(4, "#fff3c0") + candle(-29, -10, 1) + candle(29, -10, 1) + candle(-29, 11, 1) + candle(29, 11, 1), { box: [94, 60] }],
  lectern: ["แท่นอ่านหนังสือ", 9, wood(-36, -28, 72, 56, W.d, 5, 2) + P("M0-18Q-14-26-30-19V15Q-14 9 0 17Q14 9 30 15V-19Q14-26 0-18z", "#f7efd9") + L2("M0-18V17", "#b59f78", 2) + [-12, -5, 2].map((y) => L2(`M-24 ${y}q9-4 18 0M6 ${y}q9-4 18 0`, "#8d8068", 1.6)).join("") + p_("M4 12h6v16l-3-4l-3 4z", "#a8404a"), { box: [76, 62] }],
  telescope: ["กล้องดูดาว", 14, spin(3, L2("M0 0V36", K, 8) + L2("M0 0V36", W.d, 5) + R2(4, W.x, 0, 38, 1.6), 40) + G2("rotate(-35)", shB(-9, -46, 18, 78) + B(-9, -14, 18, 44, BR, 3) + B(-12, -46, 24, 34, BD, 3) + b(-9, -44, 18, 6, "#cfe8ef") + B(-6, 28, 12, 13, MT.d, 3) + L2("M-5-12V26", "#fff", 2.4, 0.45))],
  crystal: ["ผลึกมานา", 11, glow(48, 0.25, "#7ad3e6") + P("M-24 40L-38 10L-28-8L-12 6L-10 40z", "#4fb0c9") + P("M10 40L14-8L28-20L40 6L30 40z", "#66c4da") + P("M-15 42L-18-22L0-48L18-22L14 42z", "#8fe0f0") + p_("M0-46L-16-21L-6-14L0 40z", "#c9f4fb") + L2("M-6-14L0-46M-6-14L16-21M-6-14L0 40", "#3f96ad", 1.8), { p: 1 }],
  dummy: ["หุ่นฝึก", 10, shR(20) + L2("M-40 0H40", K, 13) + L2("M-40 0H40", W.d, 9.5) + R2(20, "#cdb083") + L2("M-14-10q14 8 28 0M-16 4q16 8 32 0", "#9d8052", 2.2) + R2(10, "#e0c89a", 0, 0, 1.8) + `<circle r="5" fill="none" stroke="#a8404a" stroke-width="2.600"/>` + R2(5, W.m, -42, 0, 1.8) + R2(5, W.m, 42, 0, 1.8)],
  target: ["เป้าธนู", 10, shR(42) + R2(42, "#efe4cc") + r_(33, "#a8404a") + r_(24, "#efe4cc") + r_(15, "#3f6690") + r_(7, BR) + L2("M3-2L30-26", K, 3.6) + p_("M27-29l9-3l-3 9z", "#a8404a") + L2("M-10 14L-34 32", K, 3.6)],
  /* ---------- เครื่องกลและเรือ ---------- */
  gear: ["เฟือง", 12, p_(`M${star(12, 48, 38).replace(/ /g, "L")}z`, "#1b1410", 0.22).replace("<path", '<path transform="translate(2 4)"') + S(12, 48, 38, BR) + `<circle r="30" fill="none" stroke="${BD}" stroke-width="3"/>` + spin(5, R2(7, "#e4ebe6", 0, -20, 1.8)) + R2(9, BD) + r_(4, K)],
  gears: ["ชุดเฟือง", 17, G2("translate(-18 10) scale(.62)", S(12, 48, 38, BR, 3.6) + spin(5, R2(8, "#6b4a1a", 0, -20, 2)) + R2(9, BD)) + G2("translate(23 -14) scale(.46) rotate(12)", S(10, 48, 36, MT.m, 4.6) + R2(17, MT.d) + r_(7, MT.l)) + G2("translate(20 27) scale(.3)", S(9, 48, 34, "#b5653a", 6) + R2(14, "#7a3d20"))],
  boiler: ["หม้อไอน้ำ", 18, shB(-30, -46, 60, 92, 22) + B(-30, -46, 60, 92, "#b5653a", 24) + L2("M-18-30V28", "#e8a57a", 5, 0.8) + [-24, 0, 24].map((y) => L2(`M-30 ${y}H30`, K, 7) + L2(`M-30 ${y}H30`, BR, 4)).join("") + [-24, 0, 24].flatMap((y) => [-22, -8, 8, 22].map((x) => r_(1.8, "#6d4d16", x, y))).join("") + R2(9, "#f7efd9", 10, -11, 2) + L2("M10-11L15-15", "#a8404a", 2.2) + L2("M30 12H44V-20", K, 9) + L2("M30 12H44V-20", MT.m, 5.5) + R2(7, MT.d, 44, -24), { box: [100, 96] }],
  pipes: ["ท่อไอน้ำ", 17, ["M-48-18H0V18H48", "M-48-2H-16V34H48"].map((d, i) => L2(d, K, 12) + L2(d, i ? BR : "#b5653a", 8.5) + L2(d.replace(/18H|34H/, (m) => m), "#fff", 1.8, 0.3)).join("") + [[-30, -18], [24, 18], [-34, -2], [20, 34]].map(([x, y]) => B(x - 4, y - 8, 8, 16, MT.m, 2, 1.8)).join("") + G2("translate(0 0)", spin(4, L2("M0 0V-9", "#a8404a", 3.6)) + `<circle r="9" fill="none" stroke="#a8404a" stroke-width="3.600"/>`)],
  coil: ["ขดลวดสายฟ้า", 12, glow(48, 0.3, "#8fd8ff") + shR(30) + R2(32, MT.d) + [25, 19, 13].map((r) => `<circle r="${r}" fill="none" stroke="#c97a45" stroke-width="4"/>`).join("") + R2(8, MT.l) + L2("M6-6L18-16L16-26L32-38M-7 5L-20 12L-18 24L-34 32M8 6L22 12L34 8", "#e6fbff", 5) + L2("M6-6L18-16L16-26L32-38M-7 5L-20 12L-18 24L-34 32M8 6L22 12L34 8", "#3aa7d8", 2.2)],
  console: ["แผงควบคุม", 15, shB(-46, -24, 92, 44) + P("M-46-24H46L40 20H-40z", "#5b4634") + b(-40, -19, 80, 4, "#8a6b4c") + R2(9, "#f7efd9", -26, -4, 1.8) + L2("M-26-4L-21-9", "#a8404a", 2) + R2(9, "#f7efd9", -5, -4, 1.8) + L2("M-5-4V-10", "#a8404a", 2) + [12, 21, 30].map((x, i) => L2(`M${x} 4V${-8 + i * 3}`, MT.l, 3) + R2(3.6, ["#a8404a", "#d1a53d", "#5b8a5a"][i], x, -10 + i * 3, 1.3)).join("") + [-28, -18, -8, 2].map((x, i) => R2(2.8, i % 2 ? "#7ad3e6" : "#f7b13c", x, 13, 1.1)).join(""), { box: [94, 48] }],
  helm: ["พังงาเรือ", 13, spin(8, L2("M0 0V-46", K, 7.5) + L2("M0 0V-46", W.m, 4.6) + B(-3.6, -49, 7.2, 13, W.d, 3.5, 1.6)) + `<circle r="28" fill="none" stroke="${K}" stroke-width="13"/><circle r="28" fill="none" stroke="${W.d}" stroke-width="9"/><circle r="28" fill="none" stroke="${BR}" stroke-width="1.800"/>` + R2(10, BR) + r_(4, BD)],
  mast: ["เสากระโดง", 26, wood(-6, -49, 12, 98, W.d, 5, 1) + p_("M8-42Q24 0 8 42z", "#1b1410", 0.18) + P("M4-42Q20 0 4 42z", "#f1e6cd", 1.8) + R2(13, W.m) + R2(7, W.l, 0, 0, 1.6) + L2("M-6-44L-20-20M-6 44L-20 20", "#a88753", 1.8), { box: [44, 100] }],
  prop: ["ใบพัด", 18, spin(3, p_("M-4-4C-22-14-20-42-2-48C10-40 10-16 4-4z", "#1b1410", 0.2).replace("<path", '<path transform="translate(2 3)"') + P("M-4-4C-22-14-20-42-2-48C10-40 10-16 4-4z", BR) + L2("M-2-10Q-10-26-3-42", "#f3d58c", 2.6)) + R2(11, MT.m) + R2(5, MT.d, 0, 0, 1.6)],
  cannon: ["ปืนใหญ่", 15, shB(-34, -20, 52, 40) + B(-34, -18, 48, 36, W.d, 4) + [[-24, -21], [6, -21], [-24, 21], [6, 21]].map(([x, y]) => B(x - 8, y - 5, 16, 10, W.x, 4, 1.8)).join("") + P("M-36-11Q-44 0-36 11L42 8V-8z", "#4a555b") + B(38, -10, 9, 20, "#37424a", 2) + L2("M-28-6L36-4", "#8b9ca7", 2.6) + B(-14, -12, 6, 24, "#37424a", 2, 1.6) + R2(3.6, "#37424a", -44, 0, 1.6), { box: [98, 56] }],
  cannonballs: ["กองกระสุนปืน", 7, [[-16, 12], [16, 12], [0, -15], [0, 3]].map(([x, y]) => shR(16, x, y) + R2(16, "#4a555b", x, y) + r_(4.6, "#9fb0b8", x - 5, y - 6, 0.8)).join("")],
  anchor: ["สมอเรือ", 13, ["K", "M"].map((c, i) => `<g fill="none" stroke="${i ? MT.m : K}" stroke-width="${i ? 6 : 10.5}" stroke-linecap="round" stroke-linejoin="round"><circle cy="-36" r="8"/><path d="M0-27V40M-18-15H18M-36 10c2 20 18 30 36 30s34-10 36-30M-43 18l7-9l8 7M43 18l-7-9l-8 7"/></g>`).join("")],
  boat: ["เรือพาย", 30, p_("M-47 4C-34-14 12-16 48 4C12 24-34 24-47 4z", "#1b1410", 0.2) + P("M-47 0C-36-20 10-20 48 0C10 20-36 20-47 0z", W.d) + P("M-41 0C-32-14 8-14 40 0C8 14-32 14-41 0z", W.l, 1.6) + L2("M-36-4C-20-9 10-8 32-1M-36 5C-20 9 10 8 32 2", W.m, 1.5) + [-22, 2].map((x) => B(x, -13, 7, 26, W.m, 1, 1.8)).join("") + L2("M-14-24L16 10", K, 4) + L2("M-14-24L16 10", W.l, 2.2) + P("M14 7l9 5l-3 5l-9-5z", W.l, 1.5), { box: [98, 48] }],
  ropecoil: ["ขดเชือก", 7, shR(38) + [34, 24, 14].map((r) => rope(`M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0`, 7)).join("") + rope("M32 14Q42 30 48 28", 6)],
  net: ["แหจับปลา", 14, P(blob(9, 40, 4, 0, 3), "none", 2.4).replace('fill="none"', 'fill="#c9b78a" fill-opacity=".25"') + L2("M-34-16L20 34M-22-30L34 20M-4-38L40 4M-38 2L4 38M34-16L-20 34M22-30L-34 20M4-38L-40 4M38 2L-4 38", "#8d7543", 1.8) + spin(8, R2(4, "#c9703a", 41, 0, 1.5))],
  hatch: ["ช่องลงใต้ท้อง", 11, wood(-42, -42, 84, 84, W.d, 4, 1) + b(-32, -32, 64, 64, "#241a13") + L2("M-32-11H32M-32 11H32M-11-32V32M11-32V32", K, 8) + L2("M-32-11H32M-32 11H32M-11-32V32M11-32V32", W.m, 5)],
  chimney: ["ปล่องไฟ", 10, r_(44, "#8c9296", 6, -8, 0.22) + shR(37) + R2(37, "#64757f") + `<circle r="31" fill="none" stroke="${BR}" stroke-width="4"/>` + R2(24, "#262c30") + r_(17, "#15191b") + r_(9, "#a5abad", 8, -10, 0.55) + r_(13, "#c1c6c7", 20, -24, 0.4)],
  /* ---------- สวนและกลางแจ้ง ---------- */
  tree: ["ต้นไม้ใหญ่", 20, crown(LF, 1), { p: 1 }],
  pine: ["ต้นสน", 17, p_(`M${star(11, 47, 33).replace(/ /g, "L")}z`, "#1b1410", 0.22).replace("<path", '<path transform="translate(3 5)"') + S(11, 47, 33, "#34614a") + S(11, 36, 24, "#437558", 1.2) + S(9, 25, 16, "#578c68", 1.1) + S(7, 13, 7, "#7aae82", 1), { p: 1 }],
  autumn: ["ต้นไม้ใบส้ม", 20, crown(["#a8512a", "#cf7434", "#e89b4a", "#f7c878"], 4), { p: 1 }],
  blossom: ["ต้นซากุระ", 20, crown(["#c56d8b", "#e397ad", "#f3bccb", "#fde4ea"], 6) + [[-12, 6], [14, -16], [6, 12], [-20, -14], [20, 4]].map(([x, y]) => r_(3, "#fff", x, y, 0.9)).join(""), { p: 1 }],
  palm: ["ต้นปาล์ม", 20, spin(9, p_("M0 0Q-12-26 2-48Q14-26 0 0z", "#1b1410", 0.18).replace("<path", '<path transform="translate(2 4)"')) + spin(9, P("M0 0Q-12-26 2-48Q12-26 0 0z", "#5c9250", 1.8) + L2("M0-4Q-2-26 2-44", "#a3cf83", 1.8)) + spin(3, R2(5, "#8a5a2e", 0, -6, 1.6))],
  deadtree: ["ต้นไม้แห้ง", 18, spin(5, L2("M0 0Q4-20-2-34M0-20L12-34M-1-28L-12-40", K, 7) + L2("M0 0Q4-20-2-34M0-20L12-34M-1-28L-12-40", "#8b7a68", 4)) + R2(9, "#a39180"), { p: 1 }],
  bush: ["พุ่มไม้", 10, G2("scale(1.080 .92)", crown(["#5c8a4f", "#7eae68", "#a4cf85", "#cbe8ac"], 9)), { p: 1 }],
  hedge: ["แนวพุ่มไม้", 18, shB(-48, -14, 96, 28, 13) + B(-48, -14, 96, 28, LF[0], 13) + b(-45, -12, 90, 18, LF[1], 9) + Array.from({ length: 11 }, (_, i) => L2(`M${-40 + i * 8} ${i % 2 ? -5 : 2}q3-4 6 0`, i % 3 ? LF[2] : LF[3], 2.2)).join(""), { box: [98, 30] }],
  flower: ["ดอกไม้", 7, spin(3, P("M0 8Q-10 30 0 44Q10 30 0 8z", LF[1], 2), 30) + spin(6, E(0, -23, 12, 17, "#e58aa4", 2) + L2("M0-14V-30", "#f6c0cf", 2.6)) + R2(11, "#f2cf5b") + r_(4, "#d99a2b"), { p: 1 }],
  bluebell: ["ดอกไม้สีม่วง", 7, spin(4, P("M0 6Q-10 28 0 42Q10 28 0 6z", LF[1], 2), 45) + [[-15, -14], [15, -12], [0, 14], [-2, -32]].map(([x, y]) => G2(`translate(${x} ${y})`, spin(5, r_(6.5, "#8f7fd6", 0, -8)) + spin(5, r_(3, "#bdb2ee", 0, -8)) + R2(4.4, "#f7dc83", 0, 0, 1.4))).join(""), { p: 1 }],
  flowerbed: ["แปลงดอกไม้", 17, shB(-47, -22, 94, 44, 6) + B(-47, -22, 94, 44, ST.m, 6) + b(-41, -16, 82, 32, "#6b4a30", 3) + Array.from({ length: 14 }, (_, i) => {
    const x = -34 + i % 7 * 11.4, y = i < 7 ? -7 : 8, c = ["#e58aa4", "#f2cf5b", "#8f7fd6", "#e8682c"][i % 4];
    return r_(6, LF[1], x, y) + spin(5, r_(2.4, c, 0, -3.2)).replace(/rotate/g, `translate(${f12(x)} ${y}) rotate`) + r_(1.6, "#fff3c0", x, y);
  }).join(""), { box: [96, 46] }],
  veggie: ["แปลงผัก", 17, shB(-47, -26, 94, 52, 4) + B(-47, -26, 94, 52, W.d, 4) + b(-42, -21, 84, 42, "#5d402b", 2) + [-12, 1, 14].map((y) => L2(`M-40 ${y}H40`, "#4a311f", 2)).join("") + [-31, -10, 11, 32].map((x) => G2(`translate(${x} -10)`, spin(6, P("M0 0Q-5-5 0-9Q5-5 0 0z", LF[2], 1))) + G2(`translate(${x} 11)`, r_(5.5, LF[1]) + R2(3.6, x % 2 ? "#d8603b" : "#e8a13c", 0, 0, 1.1))).join(""), { box: [96, 54] }],
  mushroom: ["เห็ดเรืองแสง", 9, glow(48, 0.28, "#8fa5ff") + G2("translate(17 17) scale(.6)", shR(30) + R2(30, "#6d80d6") + r_(20, "#93a4ee", -4, -5) + [[-10, -8, 5], [9, -4, 4], [0, 12, 4]].map(([x, y, r]) => r_(r, "#e6ecff", x, y)).join("")) + G2("translate(-10 -8)", shR(28) + R2(28, "#5f73d0") + r_(19, "#8798ea", -4, -5) + [[-10, -10, 6], [9, -8, 5], [2, 10, 5], [-14, 6, 3]].map(([x, y, r]) => r_(r, "#e6ecff", x, y)).join("")), { p: 1 }],
  rock: ["ก้อนหิน", 11, p_("M-40 18L-34-20L-8-38L26-30L42-4L34 26L-4 40z", "#1b1410", 0.22).replace("<path", '<path transform="translate(2 4)"') + P("M-40 14L-34-20L-8-38L26-30L42-4L34 24L-4 36z", ST.m) + p_("M-33-19L-8-37L25-29L8-10L-18-6z", ST.l) + p_("M8-10L25-29L41-4L20 6z", "#b6bcb9") + L2("M-18-6L8-10L20 6M-18-6L-26 18M20 6L14 30", ST.d, 2), { p: 1 }],
  stump: ["ตอไม้", 9, spin(5, P("M-8 28Q0 48 8 28z", W.d, 2), 15) + bark(34)],
  log: ["ขอนไม้", 16, shB(-46, -13, 86, 28, 12) + B(-46, -14, 88, 28, W.d, 9) + L2("M-38-6H20M-30 2H28M-40 8H8", W.x, 2) + E(40, 0, 8, 14, W.l) + `<ellipse cx="40" rx="4" ry="8" fill="none" stroke="${W.m}" stroke-width="2"/>` + r_(6, LF[1], -20, -11) + r_(4, LF[2], -12, -12), { box: [98, 34] }],
  lily: ["ใบบัว", 11, [[-16, -10, 24, 20], [18, 12, 20, 200], [16, -24, 13, 100]].map(([x, y, r, a]) => G2(`translate(${x} ${y}) rotate(${a})`, P(`M0 0L${r} -4A${r} ${r} 0 1 0 ${r} 5z`, "#6a9a58", 2) + spin(5, L2(`M-2 0L${-r + 4} 0`, "#9cc983", 1.4), -90))).join("") + G2("translate(-16 -10)", spin(8, P("M0 0Q-5-8 0-14Q5-8 0 0z", "#f6c0d2", 1.3)) + r_(3, "#f2cf5b")), { p: 1 }],
  reeds: ["ต้นอ้อ", 10, [[-22, 14, -14], [-8, 20, -4], [6, 20, 6], [20, 14, 16], [-2, 10, 0]].map(([x, y, a], i) => G2(`translate(${x} ${y}) rotate(${a})`, L2("M0 18V-34", LF[0], 3.6) + L2("M0 10Q10-6 12-22", LF[2], 3.6) + (i % 2 ? "" : B(-3.6, -44, 7.2, 17, "#7a4d28", 3.6, 1.6)))).join(""), { p: 1 }],
  well: ["บ่อน้ำ", 15, shR(44) + spin(12, P("M-11-44A45 45 0 0 1 11-44L7.500-30A31 31 0 0 0-7.500-30z", ST.m, 1.8)) + R2(29, "#3f7f97", 0, 0, 2) + r_(20, "#5fa3bd", -3, -3) + L2("M-14-6q7-5 14 0", "#fff", 2.4, 0.7) + L2("M-46 0H46", K, 9) + L2("M-46 0H46", W.m, 5.5) + R2(9, W.l, 0, 0, 1.8) + L2("M-6 0H6", "#a88753", 3)],
  fountain: ["น้ำพุ", 30, shR(47) + S(8, 50, 46, ST.m) + R2(39, "#5fb2ca", 0, 0, 1.8) + `<circle r="30" fill="none" stroke="#a5dcea" stroke-width="2"/>` + R2(18, ST.l, 0, 0, 1.8) + R2(13, "#7cc8dc", 0, 0, 1.5) + spin(8, L2("M0-8Q2-20 0-29", "#fff", 2.4, 0.85) + r_(2, "#fff", 0, -33, 0.9)) + R2(5, "#e3e7e4", 0, 0, 1.5)],
  pond: ["สระปลา", 34, P(blob(10, 40, 4, 0, 5), "#4f94ab") + p_(blob(9, 31, 4, 0, 6), "#6fb6cc") + [[-14, -8, 20, "#e8682c"], [12, 8, 200, "#f4efe2"], [4, -18, 100, "#e8682c"]].map(([x, y, a, c]) => G2(`translate(${x} ${y}) rotate(${a})`, P("M-9 0Q0-6 8 0L14-4V4L8 0Q0 6-9 0z", c, 1.2))).join("") + spin(9, R2(5.5, ST.m, 42, 0, 1.5), 10) + G2("translate(-18 16) scale(.3)", P("M0 0L30-5A30 30 0 1 0 30 6z", "#6a9a58", 4))],
  birdbath: ["อ่างน้ำนก", 9, shR(38) + S(8, 41, 37, ST.l) + R2(28, "#7cc8dc", 0, 0, 1.8) + L2("M-12 4q6-4 12 0t12 0", "#fff", 2.2, 0.8) + G2("translate(20 -20) rotate(35)", E(0, 0, 8, 12, "#b5533a", 1.8) + R2(5.5, "#b5533a", 0, -12, 1.6) + p_("M-2-17h4l-2-6z", "#f2cf5b"))],
  parasol: ["ร่มสนาม", 18, spin(8, P("M0 0L-18-43Q0-52 18-43z", "#efe4cc", 1.6)).replace(/#efe4cc/g, /* @__PURE__ */ ((m) => {
    let i = 0;
    return () => i++ % 2 ? "#efe4cc" : "#b5533a";
  })()) + R2(4, BR, 0, 0, 1.6)],
  tent: ["เต็นท์", 26, shB(-40, -44, 80, 88) + P("M-40-44L0-36L40-44V44L0 36L-40 44z", "#d8b880") + p_("M0-36L40-44V44L0 36z", "#1b1410", 0.14) + L2("M0-36V36", W.x, 3.6) + P("M-14 41L0 8L14 41L0 36z", "#4a3526", 1.8) + L2("M-40-44L-49-49M40-44L49-49M-40 44L-49 49M40 44L49 49", "#8d6a38", 2.4), { box: [90, 96] }],
  hay: ["กองฟาง", 13, shB(-42, -28, 84, 56, 8) + B(-42, -28, 84, 56, "#e0bb5a", 8) + Array.from({ length: 16 }, (_, i) => L2(`M${f12(-36 + i * 23 % 66)} ${f12(-20 + i * 17 % 42)}l${i % 2 ? 11 : 9} ${i % 3 ? -3 : 4}`, i % 2 ? "#b98f35" : "#f4dc93", 2.2)).join("") + L2("M-16-28V28M16-28V28", "#8d6a38", 3.6), { box: [88, 60] }],
  trough: ["รางน้ำสัตว์", 15, wood(-47, -18, 94, 36, W.d, 4, 1) + b(-40, -11, 80, 22, "#6fb6cc", 3) + L2("M-28 0q8-5 16 0t16 0t16 0", "#fff", 2.2, 0.8), { box: [96, 38] }],
  coop: ["เล้าไก่", 15, wood(-40, -34, 80, 60, "#b5653a", 3, 5) + L2("M-40-4H40", K, 2.6) + B(-10, 20, 20, 13, W.x, 2) + G2("translate(-28 38) scale(.8)", E(0, 0, 9, 7, "#fff", 1.6) + r_(3, "#c8414b", 9, -3)) + G2("translate(26 40) scale(.8)", E(0, 0, 9, 7, "#d8a05a", 1.6) + r_(3, "#c8414b", -9, -3))],
  wagon: ["เกวียน", 24, [[-26, -24], [26, -24], [-26, 24], [26, 24]].map(([x, y]) => B(x - 14, y - 4, 28, 8, W.x, 4)).join("") + wood(-42, -20, 76, 40, W.m, 3, 4) + `<rect x="-42" y="-20" width="76" height="40" rx="3" fill="none" stroke="${W.x}" stroke-width="4"/>` + L2("M34-10H50M34 10H50", W.d, 4) + G2("translate(-22 -2) scale(.3)", P(blob(8, 34, 3, 0, 2), "#cdb083", 5)) + G2("translate(8 1) scale(.28)", B(-42, -42, 84, 84, W.l, 3, 5) + L2("M-40-40L40 40", W.d, 9)), { box: [100, 60] }],
  sign: ["ป้ายบอกทาง", 9, R2(8, W.x) + G2("rotate(-14)", P("M-6-15H34L46-6L34 3H-6z", W.l)) + G2("rotate(12)", P("M6 1H-34L-46 10L-34 19H6z", W.m)) + L2("M4-10L30-14M-30 6L-4 11", W.x, 2.4)],
  scarecrow: ["หุ่นไล่กา", 11, L2("M-44 0H44", K, 9) + L2("M-44 0H44", W.m, 5.5) + P("M-30-9H30V9H16V24H-16V9H-30z", "#3f6690") + R2(17, "#e0bb5a", 0, -4) + `<circle cy="-4" r="9" fill="${W.d}" ${O(1.8)}/>` + spin(3, L2("M-44 0l-5-4M-44 0l-6 0M-44 0l-5 4", "#e0bb5a", 2.2)).split("</g>")[0] + "</g>" + L2("M44 0l5-4M44 0h6M44 0l5 4", "#e0bb5a", 2.2)],
  grave: ["หลุมศพ", 13, B(-20, -18, 40, 62, "#7a6248", 5) + L2("M-12 0h10M2 14h12M-10 28h14", "#5e4a35", 2.4) + tomb(-20, -44, 40, 32) + L2("M-10-28H10M-8-22H8", ST.d, 2.6) + r_(4, "#e58aa4", -13, -9) + r_(4, "#f2cf5b", 12, -8), { box: [46, 92] }],
  beehive: ["รังผึ้ง", 9, shB(-32, -32, 64, 64) + wood(-32, -32, 64, 64, "#e6c67a", 4, 2) + b(-12, 24, 24, 6, K) + [[-22, 38], [18, 42], [30, -30]].map(([x, y]) => E(x, y, 5, 3.6, "#f2b92e", 1.3) + L2(`M${x}-3.600V3.600`.replace("V3.600", `V${y + 3}`).replace("-3.600", ` ${y - 3}`), K, 1.6)).join("")],
  /* ---------- ใต้ดินและน่ากลัว ---------- */
  stalag: ["หินงอก", 12, [[-18, 10, 22, "#9b8f80"], [18, 16, 18, "#ab9f90"], [4, -16, 26, "#b7ab9b"]].map(([x, y, r, c]) => shR(r, x, y) + R2(r, c, x, y) + p_(`M${x} ${y}L${f12(x - r * 0.9)} ${f12(y - r * 0.4)}A${r} ${r} 0 0 1 ${f12(x + r * 0.4)} ${f12(y - r * 0.9)}z`, "#fff", 0.28) + r_(r * 0.24, "#e2d9cb", x - 2, y - 2)).join(""), { p: 1 }],
  ore: ["สายแร่", 13, P("M-44 12L-34-22L-4-40L30-30L44-4L30 28L-10 40z", "#746a5e") + p_("M-33-21L-4-39L29-29L10-12L-16-8z", "#8d8274") + [[-18, -18], [14, -12], [-6, 14], [22, 14], [-28, 8]].map(([x, y], i) => G2(`translate(${x} ${y}) rotate(${i * 40})`, P("M-7-4L1-9L9-2L5 7L-5 6z", i % 2 ? "#f2c55a" : BR, 1.6) + p_("M-4-3L1-6L3-1z", "#fff3c0", 0.8))).join(""), { p: 1 }],
  beam: ["คานค้ำยัน", 20, wood(-48, -9, 96, 18, W.m, 2, 2) + [-40, 40].map((x) => wood(x - 9, -18, 18, 36, W.d, 3, 1) + r_(2.4, MT.l, x, -9) + r_(2.4, MT.l, x, 9)).join(""), { box: [98, 40] }],
  cart: ["รถรางเหมือง", 14, L2("M-48-20H48M-48 20H48", MT.d, 4) + shB(-38, -28, 76, 56) + B(-38, -28, 76, 56, MT.m, 6) + b(-30, -20, 60, 40, "#33291f", 3) + [[-18, -8, 10], [2, -10, 11], [19, -4, 9], [-10, 9, 10], [11, 9, 10]].map(([x, y, r], i) => R2(r, i % 2 ? "#7d7468" : BR, x, y, 1.8) + r_(2.6, "#fff", x - 3, y - 3, 0.5)).join(""), { box: [98, 60] }],
  ladder: ["บันไดลิง/ช่องลง", 10, wood(-40, -45, 80, 90, W.d, 4, 1) + b(-32, -37, 64, 74, "#1f1712", 2) + L2("M-18-36V36M18-36V36", K, 8) + L2("M-18-36V36M18-36V36", W.l, 5) + [-26, -9, 8, 25].map((y) => L2(`M-18 ${y}H18`, K, 7.5) + L2(`M-18 ${y}H18`, W.m, 4.6)).join(""), { box: [84, 94] }],
  bars: ["ลูกกรง", 14, shB(-48, -7, 96, 14) + B(-48, -7, 96, 14, "#4a555b", 3) + [-39, -23.5, -8, 8, 23.5, 39].map((x) => R2(5.5, MT.l, x, 0, 1.6) + r_(1.8, "#fff", x - 1.6, -1.6, 0.8)).join(""), { box: [98, 18] }],
  coffin: ["โลงศพ", 18, p_("M-16-46L16-46L28-20L14 50L-14 50L-28-20z", "#1b1410", 0.22).replace("<path", '<path transform="translate(2 3)"') + P("M-16-48H16L28-22L14 48H-14L-28-22z", W.d) + `<path d="M-13-42H13L22-21L10 42H-10L-22-21z" fill="none" stroke="${W.x}" stroke-width="2.200"/>` + G2("translate(0 -14)", S(8, 13, 7, BR, 1.8) + r_(4, "#fff3c0")) + [[-20, -8], [20, -8], [-14, 26], [14, 26]].map(([x, y]) => R2(2.6, BR, x, y, 1.2)).join(""), { box: [60, 98] }],
  web: ["ใยแมงมุม", 11, `<g fill="none" stroke="#f4f4ef" stroke-width="1.800" stroke-opacity=".95">${spin(8, '<path d="M0 0V-47"/>')}${[14, 26, 38].map((r) => `<path d="${Array.from({ length: 9 }, (_, i) => {
    const a = i * Math.PI / 4, m = a - Math.PI / 8;
    return i ? `Q${f12(Math.sin(m) * r * 0.78)} ${f12(-Math.cos(m) * r * 0.78)} ${f12(Math.sin(a) * r)} ${f12(-Math.cos(a) * r)}` : `M0 ${-r}`;
  }).join("")}"/>`).join("")}</g>` + G2("translate(12 8)", spin(2, L2("M0 0L-9-6M0 0L-10 0M0 0L-9 6", K, 1.6)) + R2(4.6, "#3a2f33", 0, 0, 1))],
  bones: ["กองกระดูก", 10, [[-10, 14, 30], [12, 16, -40]].map(([x, y, a]) => G2(`translate(${x} ${y}) rotate(${a})`, L2("M-20 0H20", K, 9) + L2("M-20 0H20", "#efe6d2", 5.5) + [-22, 22].map((q) => R2(4.6, "#efe6d2", q, -3.6, 1.6) + R2(4.6, "#efe6d2", q, 3.6, 1.6)).join(""))).join("") + P("M-17-14Q-17-36 0-36Q17-36 17-14Q17-6 10-3V5H-10V-3Q-17-6-17-14z", "#f7f0de") + r_(5, K, -7, -15) + r_(5, K, 7, -15) + p_("M0-9l3 5h-6z", K) + L2("M-4 0V5M0 0V5M4 0V5", K, 1.4)],
  chains: ["โซ่ตรวน", 10, [-30, -16, -2, 12].map((y, i) => G2(`translate(${i % 2 ? 2 : -2} ${y})`, `<ellipse rx="${i % 2 ? 4 : 8}" ry="9" fill="none" stroke="${K}" stroke-width="7"/><ellipse rx="${i % 2 ? 4 : 8}" ry="9" fill="none" stroke="${MT.l}" stroke-width="3.600"/>`)).join("") + B(-14, -46, 28, 10, MT.d, 3) + `<circle cy="33" r="12" fill="none" stroke="${K}" stroke-width="9"/><circle cy="33" r="12" fill="none" stroke="${MT.m}" stroke-width="5"/>`],
  /* ---------- ชุดเพิ่ม ---------- */
  nightstand: ["โต๊ะหัวเตียง", 8, wood(-38, -38, 76, 72, W.m, 5, 2) + B(-32, 24, 64, 14, W.d, 3, 1.8) + R2(3.6, BR, 0, 31, 1.2) + r_(26, "#ffd873", -12, -12, 0.4) + R2(16, "#f4e3b4", -12, -12) + R2(7, "#f7b13c", -12, -12, 1.5) + G2("translate(20 6) rotate(12) scale(.36)", B(-28, -21, 56, 42, "#3f6690", 3, 4) + b(-24, 12, 48, 6, "#f4ecd6")), { box: [80, 80] }],
  sidetable: ["โต๊ะข้าง", 7, shR(40) + R2(40, W.m) + `<circle r="33" fill="none" stroke="${W.x}" stroke-width="1.600" opacity=".5"/>` + R2(17, "#4f8ea8", -6, -7, 2) + spin(5, G2("translate(-1 0)", L2("M0 0V-15", LF[1], 3) + r_(6, "#f0a5b9", 0, -18))).replace("<g", "<g") + R2(9, "#f4efe2", 19, 17, 1.8) + r_(5, "#b5733a", 19, 17)],
  coffee: ["โต๊ะกลางโซฟา", 14, shB(-46, -26, 92, 52, 10) + B(-46, -26, 92, 52, W.d, 10) + b(-39, -19, 78, 38, "#cfe8ef", 6, 0.9) + L2("M-32-10l12-7M-28 0l20-12", "#fff", 2.6, 0.8) + G2("translate(-14 4) rotate(-10) scale(.34)", B(-28, -21, 56, 42, "#a8404a", 3, 4)) + R2(8, "#f4efe2", 18, 5, 1.8) + r_(5, "#b5733a", 18, 5) + R2(5, "#5b8a5a", 30, -9, 1.5), { box: [94, 54] }],
  bunk: ["เตียงสองชั้น", 18, shB(-26, -48, 58, 96) + B(-20, -44, 50, 92, W.x, 4) + B(-28, -48, 50, 96, W.d, 4) + b(-24, -42, 42, 86, "#efe6d2", 3) + pillow(-21, -40, 36, 18) + quilt(-25, -16, 44, 60, "#5b8a5a", "#3f6440", "#e6dcc0") + L2("M24-8V34M36-8V34", K, 6) + L2("M24-8V34M36-8V34", W.l, 3.4) + [-2, 10, 22].map((y) => L2(`M24 ${y}H36`, W.l, 3.4)).join(""), { box: [72, 98] }],
  chaise: ["เก้าอี้เอนนอน", 18, shB(-26, -46, 52, 92, 14) + B(-26, -46, 52, 92, "#7d3530", 16) + cush(-20, -18, 40, 58, "#b25a50", 12) + cush(-22, -42, 44, 25, "#c77468", 10), { box: [54, 94] }],
  ottoman: ["ที่วางเท้า", 7, shB(-38, -30, 76, 60, 14) + B(-38, -30, 76, 60, "#2f5447", 14) + cush(-32, -25, 64, 48, "#4f7f6b", 12) + [[-14, -6], [14, -6], [0, 9]].map(([x, y]) => r_(2.6, "#2f5447", x, y)).join(""), { box: [80, 64] }],
  sofacorner: ["โซฟาเข้ามุม", 24, p_("M-46-46H46V-8H-8V46H-46z", "#1b1410", 0.22).replace("<path", '<path transform="translate(2 4)"') + P("M-46-46H46V-6H-6V46H-46z", "#27435e") + cush(-44, -44, 88, 12, "#4d7aa3", 5) + cush(-44, -32, 12, 76, "#4d7aa3", 5) + cush(-31, -31, 25, 25, "#5f8db6", 4) + cush(-5, -31, 24, 25, "#5f8db6", 4) + cush(19, -31, 24, 25, "#5f8db6", 4) + cush(-31, -5, 25, 24, "#5f8db6", 4) + cush(-31, 19, 25, 24, "#5f8db6", 4) + G2("translate(32 -24) rotate(20)", B(-7, -7, 14, 14, "#e0b45a", 3, 1.6))],
  footlocker: ["หีบปลายเตียง", 13, wood(-47, -18, 94, 36, W.m, 4, 2) + [-32, 26].map((x) => B(x, -19, 6, 38, MT.m, 1, 1.6)).join("") + B(-7, 6, 14, 13, BR, 2, 1.8) + G2("translate(0 -8)", b(-22, -4, 44, 9, "#a8404a", 2) + L2("M-22-1H22", "#e0b45a", 1.6)), { box: [96, 40] }],
  cupboard: ["ตู้ลิ้นชัก", 13, wood(-45, -24, 90, 38, W.m, 4, 2) + B(-46, 10, 92, 14, W.d, 2) + L2("M-15 11V23M15 11V23", K, 1.8) + [-30, 0, 30].map((x) => R2(3, BR, x, 17, 1.2)).join("") + candle(-32, -8, 0.8) + G2("translate(4 -7)", B(-13, -8, 26, 14, BR, 2, 1.6) + b(-9, -5, 18, 8, "#a9d3df")) + R2(6, "#4f8ea8", 32, -8, 1.6), { box: [94, 50] }],
  coatrack: ["ราวแขวนเสื้อ", 9, spin(4, L2("M0 0V-24", K, 7) + L2("M0 0V-24", W.d, 4), 45) + G2("translate(-18 -14) rotate(-30)", P("M-13-9H13L18 12H-18z", "#3f6690") + L2("M0-9V12", "#2b4a6c", 2)) + G2("translate(20 -8) rotate(50)", P("M-13-9H13L18 12H-18z", "#8a5f3c") + L2("M0-9V12", "#6b4222", 2)) + G2("translate(2 24)", E(0, 0, 17, 13, "#4a3b34") + E(0, 0, 8, 7, "#6a564c", 1.5) + L2("M-8 2q8 6 16 0", "#a8404a", 2)) + R2(6, W.x)],
  curtain: ["ผ้าม่าน", 18, L2("M-49-6H49", K, 6) + L2("M-49-6H49", BR, 3.4) + [-1, 1].map((s2) => G2(`scale(${s2} 1)`, P("M-46-8Q-42 10-38-2Q-34 12-30 0Q-26 12-22-1Q-18 10-14-8z", "#a8404a") + L2("M-40-6V2M-32-6V4M-24-6V3", "#7c2a34", 2))).join("") + R2(4, BR, -49, -6, 1.6) + R2(4, BR, 49, -6, 1.6), { box: [100, 26] }],
  sconce: ["โคมติดผนัง", 6, glow(48, 0.45) + B(-16, -40, 32, 10, BD, 3) + L2("M0-32V-14", K, 7) + L2("M0-32V-14", BR, 4) + R2(17, BR, 0, 0) + R2(11, "#fff3c0", 0, 0, 1.6) + r_(5, "#f7b13c"), { box: [44, 80] }],
  easel: ["ขาตั้งวาดรูป", 10, L2("M0-30L-24 44M0-30L24 44M0-20V40", K, 7) + L2("M0-30L-24 44M0-30L24 44M0-20V40", W.m, 4) + shB(-32, -40, 64, 54) + B(-32, -40, 64, 54, "#f7f1e2", 2) + p_("M-28 10V-6L-12-20L2-6L14-16L28-4V10z", "#8fbd74") + r_(6, "#f2cf5b", 16, -28) + p_("M-28 10V4Q0-4 28 4V10z", "#4f8ea8") + G2("translate(26 30)", E(0, 0, 14, 10, W.l, 1.8) + r_(2.6, "#a8404a", -6, -2) + r_(2.6, "#3f6690", 0, -5) + r_(2.6, "#f2cf5b", 6, -2)), { box: [80, 90] }],
  chess: ["โต๊ะหมากรุก", 9, wood(-42, -42, 84, 84, W.d, 5, 2) + B(-32, -32, 64, 64, "#efe4cc", 1, 1.8) + Array.from({ length: 32 }, (_, i) => {
    const y = Math.floor(i / 4), x = i % 4 * 2 + (y + 1) % 2;
    return b(-32 + x * 8, -32 + y * 8, 8, 8, "#7a4d28", 0);
  }).join("") + [[-28, -28], [-12, -28], [4, -28], [20, -20], [-4, -12]].map(([x, y]) => R2(3.2, "#2f2a33", x, y, 1)).join("") + [[-28, 28], [-4, 28], [12, 28], [-20, 20], [4, 4]].map(([x, y]) => R2(3.2, "#fff", x, y, 1)).join(""), { box: [86, 86] }],
  billiard: ["โต๊ะบิลเลียด", 26, shB(-48, -28, 96, 56, 7) + B(-48, -28, 96, 56, W.x, 7) + B(-40, -20, 80, 40, "#3f7d5a", 2, 1.8) + [[-40, -20], [0, -21], [40, -20], [-40, 20], [0, 21], [40, 20]].map(([x, y]) => R2(4, "#1d1916", x, y, 1.2)).join("") + [[14, 0, "#a8404a"], [19, -3, "#f2cf5b"], [19, 3, "#3f6690"], [24, -6, "#6a4a86"], [24, 0, "#2f2a33"], [24, 6, "#e8682c"], [-20, 0, "#fff"]].map(([x, y, c]) => R2(2.7, c, x, y, 0.8)).join("") + L2("M-46 14L-24 2", K, 3) + L2("M-46 14L-24 2", W.l, 1.6), { box: [98, 58] }],
  cards: ["โต๊ะไพ่", 13, shR(42) + R2(42, W.d) + R2(34, "#3f7d5a", 0, 0, 1.8) + spin(4, G2("translate(0 -23)", [-1, 0, 1].map((i) => G2(`rotate(${i * 16}) translate(${i * 4} 0)`, B(-4, -6, 8, 12, "#f7f1e2", 1, 1) + r_(1.5, i % 2 ? "#a8404a" : K))).join("")), 45) + R2(5, "#d1a53d", -7, 2, 1.3) + R2(5, "#a8404a", 1, -5, 1.3) + R2(5, "#3f6690", 6, 5, 1.3)],
  dartboard: ["กระดานปาเป้า", 7, shR(44) + R2(44, "#2f2a33") + Array.from({ length: 12 }, (_, i) => G2(`rotate(${i * 30})`, p_("M0 0L-9.600-36A37 37 0 0 1 9.600-36z", i % 2 ? "#efe4cc" : "#3f3a42"))).join("") + `<circle r="33" fill="none" stroke="#a8404a" stroke-width="4"/><circle r="19" fill="none" stroke="#5b8a5a" stroke-width="4"/>` + R2(6, "#a8404a", 0, 0, 1.5) + L2("M4-8L14-22", K, 3) + p_("M12-20l7-7l1 6l-5 4z", "#3f6690")],
  aquarium: ["ตู้ปลา", 13, shB(-46, -22, 92, 44) + B(-46, -22, 92, 44, MT.d, 4) + b(-40, -16, 80, 32, "#5fb2ca", 2) + b(-40, 7, 80, 9, "#d8c094", 2) + L2("M-30 12q-5-9 0-17M-24 12q5-7 1-14M28 12q-4-8 1-16", LF[1], 3) + [[-6, -6, "#e8682c", 1], [14, 1, "#f2cf5b", -1], [2, 6, "#c86f93", 1]].map(([x, y, c, s2]) => G2(`translate(${x} ${y}) scale(${s2} 1)`, P("M-8 0Q0-6 7 0L12-4V4L7 0Q0 6-8 0z", c, 1.2))).join("") + L2("M-36-12H20", "#fff", 2.4, 0.6), { box: [94, 48] }],
  birdcage: ["กรงนก", 8, shR(38) + R2(38, "#efe4cc") + spin(10, L2("M0 0V-37", BR, 2.4)) + `<circle r="38" fill="none" stroke="${K}" stroke-width="7"/><circle r="38" fill="none" stroke="${BR}" stroke-width="3.600"/><circle r="20" fill="none" stroke="${BR}" stroke-width="2.400"/>` + G2("translate(8 7) rotate(30)", E(0, 0, 9, 13, "#4f8ea8", 1.8) + R2(6, "#7ab4c4", 0, -12, 1.5) + p_("M-2-17h4l-2-6z", "#f2cf5b")) + R2(5, BR, 0, 0, 1.5)],
  cat: ["แมว", 7, L2("M22 18Q46 20 38-6", K, 12) + L2("M22 18Q46 20 38-6", "#d8903f", 8) + E(4, 12, 27, 22, "#e0a050") + L2("M2-4v9M12-4v9M22 0v8", "#b56a28", 3) + P("M-30-26L-26-8L-6-20z", "#e0a050") + P("M4-30L2-12L-10-20z", "#e0a050") + R2(17, "#e8ad60", -13, -8) + L2("M-22-8q3-3 6 0M-10-8q3-3 6 0", K, 2) + p_("M-15-3h4l-2 3z", "#a8404a") + L2("M-18 1l-10 2M-8 1l10 2", "#7a4a1c", 1.4)],
  dog: ["สุนัข", 10, L2("M26 10Q40 4 42-10", K, 11) + L2("M26 10Q40 4 42-10", "#8a5f3c", 7) + [[-10, 28], [18, 28], [-10, -14], [18, -10]].map(([x, y]) => E(x, y, 8, 6, "#8a5f3c", 1.8)).join("") + E(6, 8, 27, 20, "#a87a50") + p_("M2-6q14 2 18 12q-10 6-20 0z", "#7a5230") + E(-26, 14, 6, 13, "#6b4222", 1.8) + E(-26, -14, 6, 13, "#6b4222", 1.8) + E(-28, 0, 16, 14, "#a87a50") + E(-40, 0, 8, 7, "#e6cfa8", 1.8) + r_(3, K, -46, 0) + r_(2.2, K, -30, -6) + r_(2.2, K, -30, 6), { box: [96, 72] }],
  petbed: ["ที่นอนสัตว์เลี้ยง", 9, shR(42) + R2(42, "#3f6690") + `<circle r="35" fill="none" stroke="#5f8db6" stroke-width="7"/>` + R2(26, "#efe4cc", 0, 0, 1.8) + L2("M-12-8q12 6 24 0M-14 6q14 6 28 0", "#cbbd9d", 2) + G2("translate(14 12) rotate(35) scale(.5)", L2("M-12 0H12", K, 9) + L2("M-12 0H12", "#fff", 5) + [-13, 13].map((q) => R2(5, "#fff", q, -4, 2) + R2(5, "#fff", q, 4, 2)).join(""))],
  mannequin: ["หุ่นลองเสื้อ", 8, `<ellipse cx="2" cy="5" rx="32" ry="19" fill="#1b1410" opacity=".22"/>` + spin(3, L2("M0 0V38", K, 7) + L2("M0 0V38", W.d, 4)) + E(0, 0, 32, 18, "#6a4a86") + E(0, 0, 21, 11, "#83629f", 1.5) + R2(8, "#e8d8b8", 0, 0, 1.8) + L2("M-24 6Q0 16 24 6", "#e0b45a", 2.4)],
  spinwheel: ["เครื่องปั่นด้าย", 10, wood(-40, 14, 80, 16, W.d, 3, 1) + `<circle cx="-10" cy="-8" r="29" fill="none" stroke="${K}" stroke-width="9"/><circle cx="-10" cy="-8" r="29" fill="none" stroke="${W.m}" stroke-width="5.500"/>` + G2("translate(-10 -8)", spin(8, L2("M0 0V-27", W.d, 2.6)) + R2(5, BR, 0, 0, 1.6)) + L2("M-10-37L32-10M-10 21L32-10", "#efe4cc", 1.6) + R2(9, "#efe4cc", 32, -10) + L2("M26-13l12 6M26-8l12 6", "#cbb98f", 1.6)],
  lute: ["ลูต", 9, G2("rotate(35)", shB(-5, -48, 10, 50) + B(-5, -48, 10, 54, W.x, 2) + P("M0-10C22-6 28 18 20 34C12 46-12 46-20 34C-28 18-22-6 0-10z", W.l) + R2(8, "#3a2a1d", 0, 16, 1.8) + B(-12, 31, 24, 5, W.x, 2, 1.5) + L2("M-2.500-44V32M2.500-44V32", "#fff", 1.2) + [-42, -36].map((y) => L2(`M-10 ${y}H10`, BR, 2.6)).join(""))],
  drum: ["กลอง", 8, shR(40) + R2(40, "#a8404a") + `<circle r="36" fill="none" stroke="${BR}" stroke-width="3"/>` + R2(30, "#f1e6cd", 0, 0, 1.8) + r_(18, "#fff", -4, -4, 0.5) + L2("M-26 24L10-4M34 14L4 4", K, 6) + L2("M-26 24L10-4M34 14L4 4", W.l, 3.4) + R2(4, W.l, 10, -4, 1.4)],
  gramophone: ["เครื่องเล่นแผ่นเสียง", 9, wood(-36, -14, 72, 56, W.d, 5, 2) + R2(21, "#2f2a33", 4, 14) + `<circle cx="4" cy="14" r="14" fill="none" stroke="#57505c" stroke-width="1.600"/>` + r_(5, "#a8404a", 4, 14) + P("M-8-10L-40-30Q-44-46-22-46Q4-48 6-26z", BR) + E(-24, -34, 17, 10, BD, 1.8) + L2("M-6-12L12 6", MT.l, 3.6), { box: [88, 92] }],
  winerack: ["ชั้นไวน์", 13, shB(-46, -20, 92, 40) + B(-46, -20, 92, 40, W.x, 3) + Array.from({ length: 10 }, (_, i) => R2(7, i % 3 === 1 ? "#3f6440" : "#6d2430", -36 + i % 5 * 18, i < 5 ? -9 : 9, 1.5) + r_(2.6, "#c9a86a", -36 + i % 5 * 18, i < 5 ? -9 : 9)).join(""), { box: [94, 42] }],
  pantry: ["ชั้นเก็บอาหาร", 15, wood(-47, -18, 94, 36, W.d, 3, 1) + b(-42, -13, 84, 26, W.x, 1) + [[-33, "#c9703a"], [-19, "#8fbd74"], [-5, "#d1a53d"]].map(([x, c]) => R2(6.5, "#cfe8ef", x, -3, 1.6) + r_(4.4, c, x, -3)).join("") + B(6, -10, 17, 13, "#d7aa6e", 5, 1.6) + L2("M10-8l3 8M16-8l3 8", W.d, 1.6) + R2(8, "#f2cf5b", 33, -2, 1.6) + r_(2, "#d99a2b", 31, -4) + r_(1.6, "#d99a2b", 36, 0), { box: [96, 38] }],
  icebox: ["ตู้เย็นน้ำแข็ง", 10, shB(-36, -34, 72, 66) + B(-36, -34, 72, 58, "#dfe6e4", 5) + B(-36, 18, 72, 14, "#b9c7ce", 4) + L2("M-30-28H30", "#fff", 3) + B(8, 21, 18, 6, BR, 3, 1.6) + G2("translate(0 -6)", spin(6, L2("M0 0V-16M0-10l-5-4M0-10l5-4", "#5fa3bd", 2.6))), { box: [76, 70] }],
  butcher: ["เขียงแล่เนื้อ", 9, wood(-40, -34, 80, 68, W.l, 6, 5) + P("M-22 0Q-28-18-8-18Q14-20 16-4Q16 12-2 12Q-18 14-22 0z", "#c8545a") + p_("M-14-2Q-16-12-4-12Q8-12 8-3Q6 6-4 6Q-12 6-14-2z", "#e99a98") + R2(3.6, "#fff", -4, -3, 1.2) + G2("translate(22 16) rotate(-25)", B(-11, -13, 20, 18, MT.l, 2, 1.8) + B(-2, 5, 6, 17, W.x, 2, 1.5)), { box: [84, 72] }],
  feast: ["สำรับอาหาร", 10, `<ellipse cx="2" cy="5" rx="45" ry="32" fill="#1b1410" opacity=".22"/>` + E(0, 0, 45, 32, MT.l) + E(0, 0, 37, 25, "#dfe8ec", 1.5) + spin(9, p_("M0-20Q-6-26 0-31Q6-26 0-20z", LF[1])).replace(/rotate/g, "scale(1 .74) rotate") + E(-2, 0, 20, 13, "#b5682f") + L2("M-14-5q12-7 24 0", "#e8a867", 3) + E(19, -5, 9, 5, "#c97c3d", 1.6) + R2(3, "#f7efd9", 28, -8, 1.3) + r_(4, "#c8414b", -24, 8) + r_(4, "#f2cf5b", 14, 13), { box: [94, 68] }],
  washstand: ["อ่างล้างหน้า", 8, wood(-38, -30, 76, 60, W.m, 5, 2) + R2(24, "#f4efe2") + R2(17, "#9fd3e2", 0, 0, 1.6) + L2("M-8-2q5-4 9 0t8 0", "#fff", 2.2) + B(-33, -26, 13, 17, "#e58aa4", 3, 1.6) + R2(6, "#f4efe2", 27, -20, 1.6), { box: [80, 64] }],
  towels: ["ราวผ้าขนหนู", 10, L2("M-46-8H46", K, 7) + L2("M-46-8H46", BR, 4) + B(-34, -11, 28, 34, "#f4efe2", 3) + b(-32, 12, 24, 5, "#5f8db6") + B(4, -11, 28, 28, "#c86f93", 3) + b(6, 7, 24, 4, "#f4d3df") + R2(4.6, BD, -46, -8, 1.6) + R2(4.6, BD, 46, -8, 1.6), { box: [100, 48] }],
  laundry: ["ตะกร้าผ้า", 8, shR(38) + R2(38, "#c79b62") + `<circle r="33" fill="none" stroke="#8a5a2e" stroke-width="5" stroke-dasharray="5 4"/>` + r_(27, "#5a3d28") + P("M-22-4Q-14-22 2-16Q4 0-8 10Q-20 10-22-4z", "#f4efe2", 1.8) + P("M0-20Q22-20 24 0Q16 12 6 4Q-2-6 0-20z", "#3f6690", 1.8) + P("M-12 12Q2-2 20 8Q14 26-2 24z", "#a8404a", 1.8)],
  clothesline: ["ราวตากผ้า", 24, L2("M-46 0Q0 6 46 0", "#efe4cc", 2.4) + [-46, 46].map((x) => R2(5, W.d, x, 0, 1.8)).join("") + [[-32, "#f4efe2", 16], [-10, "#3f6690", 14], [10, "#a8404a", 12], [29, "#f2cf5b", 14]].map(([x, c, w]) => B(x - w / 2, -4, w, 13, c, 1, 1.5) + b(x - w / 2 + 2, -5, 2, 4, W.x) + b(x + w / 2 - 4, -5, 2, 4, W.x)).join(""), { box: [100, 26] }],
  safe: ["ตู้เซฟ", 9, shB(-40, -36, 80, 72) + B(-40, -36, 80, 72, MT.d, 4) + B(-31, -27, 62, 54, MT.m, 3, 1.8) + R2(17, MT.l) + spin(12, L2("M0-16V-12", K, 1.5)) + spin(3, L2("M-11 0H11", K, 6) + L2("M-11 0H11", BR, 3.4)) + R2(5, BR, 0, 0, 1.5) + [[-26, -22], [26, -22], [-26, 22], [26, 22]].map(([x, y]) => r_(2.4, "#39444b", x, y)).join(""), { box: [84, 76] }],
  board: ["กระดานภารกิจ", 15, wood(-47, -28, 94, 54, W.d, 3, 1) + b(-41, -22, 82, 42, "#c79b62", 1) + paper(-27, -4, -5, 19, 25) + paper(-3, -8, 4, 17, 20) + paper(23, -3, -3, 22, 27) + B(-8, 6, 13, 11, "#f2cf5b", 1, 1.2) + [[-27, -14, "#a8404a"], [-3, -16, "#3f6690"], [23, -14, "#a8404a"]].map(([x, y, c]) => R2(2.6, c, x, y, 1)).join(""), { box: [96, 56] }],
  blackboard: ["กระดานดำ", 16, shB(-48, -26, 96, 50) + B(-48, -26, 96, 50, W.d, 3) + b(-43, -21, 86, 40, "#2f4a40", 1) + `<g fill="none" stroke="#e9f0ea" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><circle cx="-24" cy="-3" r="11"/><path d="M-24-14L-14 3H-34zM0-13h30M0-5h22M0 3h28M4 11h12"/></g>` + b(-20, 20, 14, 4, "#fff", 1) + b(8, 19, 16, 5, "#8f5a3a", 1), { box: [98, 54] }],
  typewriter: ["เครื่องพิมพ์ดีด", 7, shB(-36, -30, 72, 66, 8) + B(-20, -46, 40, 24, "#f7efd9", 1, 1.8) + L2("M-13-40H13M-13-35H8", "#8d8068", 1.6) + B(-40, -28, 80, 11, MT.m, 5) + P("M-34-17H34L38 34H-38z", "#2f3a40") + Array.from({ length: 18 }, (_, i) => R2(3.7, "#f1e6cd", -26 + i % 6 * 10.4, -4 + Math.floor(i / 6) * 11, 1.1)).join("") + b(-18, 28, 36, 4, "#f1e6cd"), { box: [84, 90] }],
  telegraph: ["เครื่องส่งโทรเลข", 8, wood(-42, -28, 84, 56, W.d, 4, 2) + B(-34, -8, 44, 9, BR, 3, 1.8) + R2(9, "#2f3a40", -30, -3, 1.8) + [18, 32].map((x) => B(x - 6, -18, 12, 26, "#b5653a", 5, 1.8) + L2(`M${x - 5}-10H${x + 5}M${x - 5}-4H${x + 5}M${x - 5} 2H${x + 5}`, "#7a3d20", 1.5)).join("") + P("M-34 14H20Q30 10 38 18", "none", 1).replace('fill="none"', 'fill="none"') + b(-34, 12, 58, 8, "#f7efd9") + L2("M-30 16h3M-24 16h8M-13 16h3M-7 16h3M0 16h8M12 16h3", K, 2), { box: [88, 60] }],
  press: ["แท่นพิมพ์", 17, wood(-44, -36, 88, 72, W.d, 4, 3) + B(-30, -26, 60, 44, MT.m, 3) + b(-24, -20, 48, 32, "#f7efd9", 1) + [0, 1, 2, 3, 4].map((i) => L2(`M-20 ${-15 + i * 6}H${20 - i % 2 * 8}`, "#6b6255", 1.8)).join("") + B(-48, -8, 96, 9, MT.d, 3) + R2(11, MT.l, 0, -4) + L2("M0-4L34 26", K, 8) + L2("M0-4L34 26", W.l, 5) + R2(6, "#a8404a", 34, 26, 1.8), { box: [98, 78] }],
  medicine: ["ตู้ยา", 11, shB(-42, -20, 84, 40) + B(-42, -20, 84, 40, "#e9e5da", 3) + b(-37, -15, 74, 28, "#c9d9dc", 1) + ["#5b8a5a", "#a8404a", "#d1a53d", "#4f8ea8", "#7a5590"].map((c, i) => bottle(-29 + i * 14.5, -6 + i % 2 * 7, c)).join("") + B(-9, 14, 18, 8, "#5b8a5a", 2, 1.5), { box: [88, 44] }],
  scrolls: ["กองม้วนกระดาษ", 7, [[-4, 16, 6], [2, 0, -14], [-2, -16, 10]].map(([x, y, a], i) => G2(`translate(${x} ${y}) rotate(${a})`, B(-36, -8, 72, 16, "#ecdcb0", 7) + L2("M-30-4H28", "#fff", 1.8, 0.6) + E(36, 0, 4, 7.5, "#c9b078", 1.8) + b(-5, -7, 9, 14, ["#a8404a", "#3f6690", "#5b8a5a"][i], 0))).join("")],
  potions: ["ชั้นขวดยา", 13, wood(-46, -16, 92, 32, W.x, 3, 1) + ["#a8404a", "#7ac46f", "#4f8ea8", "#d1a53d", "#a98be6", "#e8682c"].map((c, i) => G2(`translate(${-36 + i * 14.4} ${i % 2 ? 2 : -3})`, r_(9, c, 0, 0, 0.35) + R2(6, "#dcebef", 0, 0, 1.5) + r_(4.3, c) + r_(1.5, "#fff", -2, -2))).join(""), { box: [94, 34] }],
  rune: ["หินรูน", 11, glow(48, 0.25, "#7ad3e6") + shR(30) + P("M-24 36L-32-6L-16-40L14-42L32-14L26 34z", ST.m) + p_("M-15-39L13-41L20-28L-20-26z", ST.l) + L2("M0-26L13-11L0 4L-13-11zM-13 8L0 22L13 8", "#1f8fb0", 7) + L2("M0-26L13-11L0 4L-13-11zM-13 8L0 22L13 8", "#c4f3fb", 3.4)],
  portal: ["ประตูมิติ", 26, glow(49, 0.3, "#a98be6") + spin(12, B(-9, -49, 18, 13, ST.m, 2, 1.8)) + R2(35, "#4a3163") + `<g fill="none" stroke-linecap="round"><path d="M0 0C10-14 26-4 20 12C12 30-18 28-26 6C-32-18-8-34 12-28" stroke="#a98be6" stroke-width="7"/><path d="M0 0C-8 10-18 2-13-9C-6-20 14-18 19-3" stroke="#d9cbfa" stroke-width="4"/></g>` + r_(5, "#fff") + spin(6, r_(2, "#e6d9ff", 0, -29))],
  sarcophagus: ["โลงหิน", 19, shB(-26, -48, 52, 96) + B(-26, -48, 52, 96, ST.m, 6) + B(-19, -42, 38, 84, ST.l, 5, 1.8) + R2(9, "#e3e7e4", 0, -26, 1.8) + P("M-11-14H11L8 30H-8z", "#d3d9d6", 1.8) + L2("M-11-4L6 6M11-4L-6 6", ST.d, 3.6) + L2("M0 10V28", ST.d, 2), { box: [56, 98] }],
  cage: ["กรงขัง", 15, shB(-40, -40, 80, 80) + B(-40, -40, 80, 80, "#6b655c", 3) + [-26, -13, 0, 13, 26].map((x) => L2(`M${x}-38V38`, K, 6) + L2(`M${x}-38V38`, MT.l, 3)).join("") + `<rect x="-40" y="-40" width="80" height="80" rx="3" fill="none" stroke="${K}" stroke-width="10"/><rect x="-40" y="-40" width="80" height="80" rx="3" fill="none" stroke="${MT.d}" stroke-width="6"/>` + B(-8, 32, 16, 14, BR, 2, 1.8) + r_(2.6, K, 0, 38)],
  goldpile: ["กองทอง", 11, shR(38) + P(blob(9, 38, 4, 0, 1), BD) + Array.from({ length: 22 }, (_, i) => {
    const a = i * 2.4, r = 7.2 * Math.sqrt(i);
    return R2(5.6, i % 3 ? BR : "#f2cf5b", Math.cos(a) * r, Math.sin(a) * r, 1.2);
  }).join("") + G2("translate(-10 -9)", P("M0-8L8 0L0 8L-8 0z", "#7ad3e6", 1.5)) + G2("translate(14 8)", P("M0-7L7 0L0 7L-7 0z", "#c8414b", 1.5))],
  ingots: ["แท่งโลหะ", 9, [[-22, 14], [6, 14], [-8, -6], [20, -6], [6, -26]].map(([x, y], i) => G2(`translate(${x} ${y})`, B(-15, -9, 30, 18, i % 2 ? MT.m : BR, 2, 2) + b(-10, -5, 20, 7, "#fff", 1, 0.4))).join("")],
  lumber: ["กองไม้", 15, [-20, -7, 6, 19].map((y, i) => G2(`translate(${i % 2 ? 3 : -2} ${y})`, B(-42, -6, 80, 13, W.d, 6, 2) + L2("M-34-1H16", W.x, 1.5) + E(38, 0.5, 5, 6.5, W.l, 1.6) + r_(1.8, W.m, 38, 0.5))).join(""), { box: [94, 58] }],
  coal: ["กองถ่านหิน", 11, shR(38) + P(blob(10, 38, 4, 0, 7), "#33302f") + [[-18, -12, 11], [8, -20, 10], [20, 2, 12], [-4, 4, 13], [-22, 14, 9], [6, 22, 10]].map(([x, y, r], i) => G2(`translate(${x} ${y}) rotate(${i * 50})`, `<polygon points="${star(3, r, r * 0.86)}" fill="#4b4745" ${O(1.6)}/>` + L2(`M${-r * 0.4} ${-r * 0.4}L${r * 0.3} ${-r * 0.5}`, "#8d8783", 2))).join("")],
  toolbox: ["กล่องเครื่องมือ", 7, shB(-40, -24, 80, 50) + B(-40, -24, 80, 50, "#a8404a", 4) + b(-34, -18, 68, 38, "#3a2a28", 2) + L2("M-26 10L-4-10", K, 8) + L2("M-26 10L-4-10", MT.l, 5) + L2("M4 12L20-12", K, 8) + L2("M4 12L20-12", W.l, 5) + B(14, -18, 14, 9, MT.m, 2, 1.6) + L2("M-40 1H40", K, 7) + L2("M-40 1H40", BR, 4), { box: [84, 54] }],
  valve: ["วาล์วไอน้ำ", 8, L2("M-48 0H48", K, 22) + L2("M-48 0H48", "#b5653a", 17) + L2("M-44-5H44", "#e8a57a", 3, 0.7) + B(-32, -14, 9, 28, BR, 2, 1.8) + B(23, -14, 9, 28, BR, 2, 1.8) + spin(5, L2("M0 0V-25", K, 7) + L2("M0 0V-25", "#a8404a", 4)) + `<circle r="27" fill="none" stroke="${K}" stroke-width="9"/><circle r="27" fill="none" stroke="#a8404a" stroke-width="5.500"/>` + R2(6, BR), { box: [100, 64] }],
  lever: ["คันโยก", 7, shB(-22, -36, 44, 72) + B(-22, -36, 44, 72, MT.d, 5) + b(-5, -28, 10, 56, "#23292d", 4) + L2("M0 8L0-22", K, 11) + L2("M0 8L0-22", MT.l, 7) + R2(11, "#a8404a", 0, -24) + r_(3.6, "#fff", -3, -27, 0.6) + r_(3, "#7ac46f", 14, -28) + r_(3, "#e8682c", 14, 28), { box: [48, 78] }],
  crane: ["เครนยกของ", 22, B(-34, 4, 40, 36, W.d, 4) + spin(4, "").slice(0, 0) + L2("M-14 22L36-34", K, 13) + L2("M-14 22L36-34", W.m, 9) + L2("M-14 22L36-34", W.x, 1.8) + R2(12, MT.m, -14, 22) + R2(5, BR, -14, 22, 1.6) + R2(6, MT.d, 36, -34) + L2("M36-34V-8", "#8d6a38", 2.6) + G2("translate(36 6) scale(.3)", B(-42, -42, 84, 84, W.l, 3, 6) + L2("M-40-40L40 40M40-40L-40 40", W.d, 8))],
  lifering: ["ห่วงชูชีพ", 8, shR(42) + `<circle r="31" fill="none" stroke="${K}" stroke-width="25"/><circle r="31" fill="none" stroke="#f4efe2" stroke-width="20"/><circle r="31" fill="none" stroke="#c8414b" stroke-width="20" stroke-dasharray="24.350 24.350"/><circle r="43" fill="none" stroke="#d3b077" stroke-width="2.600" stroke-dasharray="26 7"/>`],
  bell: ["ระฆังเรือ", 7, shR(36) + B(-40, -7, 80, 14, W.d, 4) + R2(33, BR) + `<circle r="25" fill="none" stroke="${BD}" stroke-width="3.600"/>` + R2(14, "#f2cf5b", 0, 0, 1.8) + R2(5, BD, 0, 0, 1.6) + L2("M-20-14q6-10 16-12", "#fff", 3.6, 0.6) + rope("M0 6V38", 4)],
  ballista: ["หน้าไม้ใหญ่", 18, wood(-9, -30, 18, 74, W.d, 3, 1) + L2("M-44 4Q-30-32 0-30Q30-32 44 4", K, 11) + L2("M-44 4Q-30-32 0-30Q30-32 44 4", W.m, 7) + L2("M-44 4L0 24L44 4", "#efe4cc", 2.4) + L2("M0 28V-42", K, 6) + L2("M0 28V-42", W.l, 3.4) + P("M0-50L7-36H-7z", MT.l, 1.8) + R2(6, MT.d, 0, 36)],
  wheelbarrow: ["รถเข็นดิน", 11, L2("M-20 10L-26 48M20 10L26 48", K, 8) + L2("M-20 10L-26 48M20 10L26 48", W.l, 5) + B(-5, -48, 10, 20, W.x, 4) + shB(-28, -32, 56, 50) + P("M-20-32H20L29 18H-29z", "#5b8a5a") + P("M-15-26H15L22 12H-22z", "#6b4a30", 1.6) + r_(4, "#8a6544", -6, -10) + r_(4, "#8a6544", 8, 0) + G2("translate(-6 2)", spin(5, p_("M0 0Q-5-6 0-12Q5-6 0 0z", LF[2]))), { box: [62, 98] }],
  wateringcan: ["บัวรดน้ำ", 6, L2("M22 0L42-18", K, 11) + L2("M22 0L42-18", MT.m, 7) + G2("translate(42-18) rotate(48)".replace("42-18", "42 -18"), B(-9, -4, 18, 8, BR, 2, 1.8)) + L2("M-20-14Q-48 0-20 16", K, 10) + L2("M-20-14Q-48 0-20 16", MT.d, 6) + shR(24) + R2(25, MT.m) + R2(17, "#5fa3bd", 0, 0, 1.8) + L2("M-7-3q4-4 8 0t7 0", "#fff", 2.2)],
  swing: ["ชิงช้า", 15, L2("M-46-24H46M-46-32V24M46-32V24", K, 9) + L2("M-46-24H46M-46-32V24M46-32V24", W.d, 5.5) + rope("M-22-22V8", 3) + rope("M22-22V8", 3) + wood(-30, 6, 60, 17, W.l, 4, 2), { box: [100, 62] }],
  picnic: ["ผ้าปิกนิก", 20, G2("rotate(-6)", B(-42, -34, 84, 68, "#f4efe2", 2, 2) + Array.from({ length: 24 }, (_, i) => {
    const x = i % 6, y = Math.floor(i / 6);
    return b(-42 + x * 14, -34 + y * 17, (x + y) % 2 ? 0.1 : 14, 17, "#c8414b", 0, 0.75);
  }).join("") + G2("translate(-16 -8) scale(.36)", R2(38, "#b98550", 0, 0, 5) + r_(26, "#5a3d28") + R2(12, "#c8414b", -9, -4, 3) + R2(12, "#7fa64f", 10, 6, 3)) + plate2(16, -8, 1.1) + plate2(12, 16, 1.1) + bottle(-18, 18, "#6d2430")), { flat: 1, box: [94, 80] }],
  steps: ["แผ่นหินทางเดิน", 18, [[-36, 8, 11, 0], [-14, -6, 12, 20], [10, 7, 11, 50], [33, -5, 12, 80]].map(([x, y, r, a]) => G2(`translate(${x} ${y}) rotate(${a})`, shR(r) + P(blob(7, r - 1, 1.5, 0, a), ST.m, 2) + L2("M-4-4q4-3 8 0", "#fff", 1.8, 0.5))).join(""), { flat: 1, box: [98, 44] }],
  arbor: ["ซุ้มไม้เลื้อย", 18, [-34, 34].map((y) => wood(-46, y - 5, 92, 10, W.m, 2, 1)).join("") + [-34, -17, 0, 17, 34].map((x) => wood(x - 4, -44, 8, 88, W.l, 2, 1)).join("") + [[-38, -30], [-22, 26], [-6, -34], [12, 34], [28, -26], [40, 18], [-40, 8], [20, 2]].map(([x, y], i) => G2(`translate(${x} ${y}) scale(${i % 2 ? 0.28 : 0.23})`, P(blob(8, 36, 5, 0, i), LF[1], 4) + p_(blob(7, 22, 4, 0, i + 2), LF[2])) + r_(2.6, i % 2 ? "#e58aa4" : "#fff", x + 3, y - 3)).join("")],
  sunflower: ["ทานตะวัน", 8, spin(14, P("M0-14Q-8-30 0-46Q8-30 0-14z", "#f2b92e", 1.6)) + R2(17, "#6b4222") + r_(12, "#8a5a2e") + [[-5, -5], [5, -4], [0, 4], [-6, 5], [6, 6]].map(([x, y]) => r_(1.8, "#4a2c14", x, y)).join(""), { p: 1 }],
  cactus: ["กระบองเพชร", 9, shR(30) + R2(30, "#4d8a5c") + spin(10, L2("M0-8V-28", "#2f6442", 2.6)) + spin(10, L2("M-2-31l2-6l2 6", "#f4efe2", 1.6), 18) + G2("translate(18 -18)", spin(6, P("M0 0Q-5-7 0-13Q5-7 0 0z", "#e58aa4", 1.3)) + r_(3, "#f2cf5b")), { p: 1 }],
  pumpkin: ["ฟักทอง", 8, shR(40) + R2(40, "#b85f1c") + [-1, 1].map((s2) => G2(`scale(${s2} 1)`, E(24, 0, 15, 33, "#d97a2b", 1.8) + E(13, 0, 14, 38, "#e0852f", 1.8))).join("") + E(0, 0, 12, 40, "#ee9a4c", 1.8) + L2("M-6-24Q-9 0-6 20M18-22Q23 0 18 18", "#fbc98c", 2.6, 0.8) + P("M-5 4L-3-9Q0-15 8-15L9-9Q4-8 5 4z", LF[0], 1.8) + P("M5 2Q18-8 28 2Q18 12 5 2z", LF[1], 1.8) + L2("M8 2H22", LF[3], 1.5), { p: 1 }],
  bamboo: ["กอไผ่", 13, [[-18, -8, 9], [8, -20, 10], [20, 8, 9], [-6, 16, 10], [0, -2, 8]].map(([x, y, r]) => shR(r, x, y) + R2(r, "#7fae5a", x, y, 2) + R2(r * 0.5, "#4d7c3b", x, y, 1.3)).join("") + [[-26, -22, 30], [28, -26, 120], [32, 26, 200], [-28, 28, 290], [0, -38, 80], [4, 38, 250]].map(([x, y, a]) => G2(`translate(${x} ${y}) rotate(${a})`, P("M-14 0Q0-6 14 0Q0 6-14 0z", LF[2], 1.5) + G2("rotate(55)", P("M-12 0Q0-5 12 0Q0 5-12 0z", LF[1], 1.5)))).join(""), { p: 1 }],
  fruittree: ["ต้นผลไม้", 20, crown(LF, 7) + [[-18, -10], [8, -24], [20, 0], [-4, 8], [-22, 14], [12, 22]].map(([x, y]) => R2(4.6, "#c8414b", x, y, 1.5) + r_(1.5, "#fff", x - 1.5, y - 1.5)).join(""), { p: 1 }],
  leaves: ["กองใบไม้", 12, Array.from({ length: 20 }, (_, i) => {
    const a = i * 2.4, r = 8.5 * Math.sqrt(i);
    return G2(`translate(${f12(Math.cos(a) * r)} ${f12(Math.sin(a) * r)}) rotate(${i * 67})`, P("M-10 0Q0-8 10 0Q0 8-10 0z", ["#cf7434", "#e89b4a", "#a8512a", "#d1a53d"][i % 4], 1.3) + L2("M-7 0H7", "#7a3d20", 1, 0.6));
  }).join(""), { p: 1, flat: 1 }],
  horse: ["ม้า", 22, [[-12, -15, -12], [-12, 15, 12], [26, -16, 14], [26, 16, -14]].map(([x, y, a]) => G2(`translate(${x} ${y}) rotate(${a})`, B(-5, -5, 10, 11, "#6b4222", 4, 1.8))).join("") + P("M36-3Q50-8 48 8Q46 22 40 24Q42 10 34 4z", "#33241b") + p_("M-16-15Q8-22 32-15Q42 0 32 15Q8 22-16 15z", "#1b1410", 0.2).replace("<path", '<path transform="translate(2 4)"') + P("M-16-14Q8-20 30-15Q42-8 40 0Q42 8 30 15Q8 20-16 14Q-24 0-16-14z", "#9a6540") + P("M-14-10Q-28-9-33-6V6Q-28 9-14 10z", "#9a6540") + P("M-31-8Q-38-9-46-5Q-50 0-46 5Q-38 9-31 8Q-27 0-31-8z", "#a8744d") + p_("M-44-4Q-49 0-44 4Q-41 0-44-4z", "#5a3a26") + P("M-30-8l-1-8l8 6zM-30 8l-1 8l8-6z", "#7a4d30", 1.6) + r_(1.8, K, -37, -5.5) + r_(1.8, K, -37, 5.5) + P("M-34-2L-26-4L-20-2L-12-4L-6 0L-12 4L-20 2L-26 4L-34 2z", "#33241b", 1.5) + B(2, -17, 22, 34, "#a8404a", 5, 1.8) + L2("M5-14V14M21-14V14", "#e0b45a", 1.6) + E(12, 0, 8, 11, W.d, 1.8) + L2("M8-5Q12-8 16-5", "#fff", 1.8, 0.45), { box: [100, 44] }],
  doghouse: ["บ้านหมา", 13, shB(-36, -40, 72, 76) + wood(-36, -40, 36, 72, "#b5533a", 2, 3) + wood(0, -40, 36, 72, "#c96a4e", 2, 3) + L2("M0-42V33", K, 4) + B(-14, 30, 28, 9, "#2c211d", 3) + G2("translate(26 42)", R2(7, "#5f8db6", 0, 0, 1.6) + r_(4, "#9fd3e2")), { box: [76, 88] }],
  trapdoor: ["ประตูกับดัก", 11, B(-42, -42, 84, 84, ST.d, 3) + wood(-35, -35, 70, 70, W.m, 2, 5) + [-20, 20].map((y) => B(-37, y - 5, 74, 10, MT.d, 2, 1.8) + [-28, 28].map((x) => r_(2.2, MT.l, x, y)).join("")).join("") + `<circle cy="0" r="8" fill="none" stroke="${K}" stroke-width="7"/><circle r="8" fill="none" stroke="${BR}" stroke-width="3.600"/>`],
  rubble: ["เศษหิน", 11, [[-20, 8, 15, 1], [10, -14, 17, 2], [22, 16, 12, 3], [-10, -24, 9, 4], [0, 22, 11, 5], [-32, -12, 7, 6], [34, -8, 7, 7]].map(([x, y, r, q]) => G2(`translate(${x} ${y})`, shR(r) + P(blob(6, r - 1, r * 0.13, 0, q), q % 2 ? ST.m : "#b4a99a", 2) + L2(`M${f12(-r * 0.5)} ${f12(-r * 0.3)}L${f12(r * 0.1)} ${f12(-r * 0.5)}`, "#fff", 2, 0.5))).join(""), { p: 1 }]
};
var slope = (m, y, x0, y0, x1, y1, r = 0) => roofSvg({ m, y, r, p: [x0, y0, x1, y1].map((v) => v / 2.8) });
var pane = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#a9dcea" stroke="#33464d" stroke-width="3"/><path d="M${x + w * 0.2} ${y + h * 0.75}L${x + w * 0.75} ${y + h * 0.2}" stroke="#fff" stroke-width="3" opacity=".7"/>`;
Object.assign(STAMPS, {
  skylight: ["ช่องแสงหลังคา", 12, `<rect x="-46" y="-46" width="92" height="92" rx="5" fill="#8a6a48" stroke="#2a2524" stroke-width="3"/>${pane(-37, -37, 34, 34)}${pane(3, -37, 34, 34)}${pane(-37, 3, 34, 34)}${pane(3, 3, 34, 34)}`],
  roofglass: ["หลังคากระจก", 40, slope("glass", "gable", -48, -34, 48, 34), { box: [96, 68] }],
  glassdome: ["โดมกระจก", 30, slope("glass", "dome", -48, -48, 48, 48)],
  spire: ["ยอดหอคอย", 30, slope("slate", "cone", -48, -48, 48, 48)],
  cupola: ["โดมทองแดง", 20, slope("copper", "dome", -46, -46, 46, 46)],
  dormer: ["หน้าต่างหลังคา", 14, `${slope("red", "gable", -40, -46, 40, 34, 90)}<rect x="-34" y="32" width="68" height="13" fill="#efe3cb" stroke="#2a2524" stroke-width="2.4"/><rect x="-20" y="34" width="40" height="9" fill="#a9dcea" stroke="#33464d" stroke-width="2"/>`],
  awning: ["กันสาดผ้าใบ", 20, `<rect x="-48" y="-24" width="96" height="44" fill="#f1e6cd"/>${[-48, -24, 0, 24].map((x) => `<rect x="${x}" y="-24" width="12" height="44" fill="#b5533a"/>`).join("")}<path d="${Array.from({ length: 8 }, (_, i) => `M${-48 + i * 12} 20q6 10 12 0`).join("")}" fill="#d9c7a0" stroke="#7c3524" stroke-width="1.8"/><path d="M-48 -24H48V20M-48 -24V20" fill="none" stroke="#2a2524" stroke-width="2.6"/><path d="M-48 -21H48" stroke="#5f4226" stroke-width="6"/>`, { box: [96, 56] }],
  stack: ["ปล่องไฟอิฐ", 10, `<rect x="-36" y="-36" width="72" height="72" fill="#a85a42" stroke="#2a2524" stroke-width="4"/><path d="M-36 -12H36M-36 12H36M-12 -36V-12M14 -12V12M-12 12V36M-24 -12V12" stroke="#d9b49c" stroke-width="3"/><rect x="-21" y="-21" width="42" height="42" rx="3" fill="#2f2a29" stroke="#6d3526" stroke-width="5"/><g fill="#eef1f0" opacity=".55"><circle cx="6" cy="-8" r="13"/><circle cx="20" cy="-24" r="16"/><circle cx="36" cy="-40" r="9"/></g>`],
  flue: ["ปล่องเหล็ก", 8, '<circle r="34" fill="#75868f" stroke="#2a2524" stroke-width="4"/><circle r="23" fill="#343c40" stroke="#b9c7ce" stroke-width="4"/><g fill="#dfe5e6" opacity=".6"><circle cx="8" cy="-10" r="12"/><circle cx="24" cy="-28" r="15"/></g>'],
  vane: ["กังหันบอกทิศลม", 10, '<path d="M0 -44V44M-44 0H44" stroke="#33464d" stroke-width="4"/><circle r="9" fill="#d9a441" stroke="#2a2524" stroke-width="3"/><path d="M-34 24L26 -20M26 -20l-17 3M26 -20l-6 16" stroke="#b98328" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-42 34l4 -16l12 14z" fill="#b98328" stroke="#2a2524" stroke-width="2"/>'],
  roofhatch: ["ช่องขึ้นดาดฟ้า", 10, '<rect x="-42" y="-42" width="84" height="84" rx="4" fill="#8a5a2e" stroke="#2a2524" stroke-width="4"/><path d="M-42 -14H42M-42 14H42" stroke="#5f3d1d" stroke-width="3"/><path d="M-26 -42V-30M26 -42V-30" stroke="#33464d" stroke-width="9"/><circle cy="28" r="8" fill="none" stroke="#d9a441" stroke-width="5"/>'],
  flagpole: ["ธงบนหลังคา", 14, '<path d="M-6 -34q18 -12 30 0t24 -2v30q-12 10 -24 2t-30 0z" fill="#a63a41" stroke="#2a2524" stroke-width="3"/><path d="M8 -26l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#e0b45a"/><circle cx="-8" cy="0" r="9" fill="#d9a441" stroke="#2a2524" stroke-width="3"/><path d="M-8 0V-38" stroke="#5f4226" stroke-width="6" stroke-linecap="round"/>'],
  roofgarden: ["แปลงดาดฟ้า", 20, `<rect x="-48" y="-24" width="96" height="48" rx="4" fill="#8a5a2e" stroke="#2a2524" stroke-width="3"/><rect x="-42" y="-18" width="84" height="36" fill="#5b4630"/>${[-32, -14, 5, 23, 36].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? -5 : 5}" r="11" fill="${i % 2 ? "#6fa65b" : "#558b49"}" stroke="#35602f" stroke-width="1.8"/><circle cx="${x + 2}" cy="${i % 2 ? -7 : 3}" r="4" fill="${["#e8c35a", "#d9747f", "#efe6f2"][i % 3]}"/>`).join("")}`, { box: [96, 48] }],
  watertank: ["ถังน้ำบนหลังคา", 14, '<circle r="44" fill="#8a5a2e" stroke="#2a2524" stroke-width="3"/><circle r="36" fill="#5fa9c9" stroke="#5f3d1d" stroke-width="4"/><path d="M-20 -8q10 -8 20 0t20 0M-16 12q8 -7 16 0t16 0" stroke="#d5eef5" stroke-width="3" fill="none"/><circle r="40" fill="none" stroke="#64798a" stroke-width="2.6"/>']
});
var STEP = { wood: ["#c08a52", "#6b4526", "#3d2716"], dark: ["#8a5a36", "#472a18", "#24150c"], stone: ["#c6ccc8", "#7b8584", "#4a5353"], marble: ["#f6f3ea", "#bdb9ad", "#7d7a72"], iron: ["#93a3ac", "#4d5c65", "#28343a"], brick: ["#c97a5c", "#7d4231", "#4c261b"] };
var EDGE = "#2a2524";
var mix = (a, b2, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b2.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
var n2 = (v) => +v.toFixed(1);
var tone = (m, i, n) => mix(STEP[m][0], STEP[m][1], n > 1 ? i / (n - 1) * 0.8 : 0);
var nose = (d) => `<path d="${d}" stroke="#fff" stroke-opacity=".38" stroke-width="1.6" fill="none"/>`;
var flight = (m, x, y, w, h, n) => Array.from({ length: n }, (_, i) => {
  const t = h / n, Y = n2(y + i * t);
  return `<rect x="${x}" y="${Y}" width="${w}" height="${n2(t)}" fill="${tone(m, i, n)}" stroke="${STEP[m][2]}" stroke-width="1.8"/>${nose(`M${x + 2} ${n2(Y + t - 2.4)}H${x + w - 2}`)}`;
}).join("");
var fan = (m, cx, cy, r0, r1, a0, a1, n) => {
  const P2 = (r, a) => `${n2(cx + r * Math.cos(a * Math.PI / 180))} ${n2(cy + r * Math.sin(a * Math.PI / 180))}`, f = a1 > a0 ? 1 : 0, s2 = (a1 - a0) / n;
  return Array.from({ length: n }, (_, i) => {
    const a = a0 + i * s2, b2 = a + s2;
    return `<path d="M${P2(r0, a)}L${P2(r1, a)}A${r1} ${r1} 0 0 ${f} ${P2(r1, b2)}L${P2(r0, b2)}${r0 ? `A${r0} ${r0} 0 0 ${1 - f} ${P2(r0, a)}` : ""}Z" fill="${tone(m, i, n)}" stroke="${STEP[m][2]}" stroke-width="1.8" stroke-linejoin="round"/>`;
  }).join("");
};
var handrail = (d, c = "#8a5a2e", posts = []) => `<path d="${d}" fill="none" stroke="${EDGE}" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${posts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.500" fill="${mix(c, "#ffffff", 0.25)}" stroke="${EDGE}" stroke-width="2.200"/>`).join("")}`;
var sides = (x, y0, y1, c) => handrail(`M${-x} ${y0}V${y1}`, c, [[-x, y0], [-x, y1]]) + handrail(`M${x} ${y0}V${y1}`, c, [[x, y0], [x, y1]]);
var pad = (m, x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${STEP[m][0]}" stroke="${STEP[m][2]}" stroke-width="2"/>`;
var spiral = (m, c) => `<circle r="47" fill="${STEP[m][2]}"/>${fan(m, 0, 0, 0, 45, -80, 235, 14)}<path d="M0 0L${n2(45 * Math.cos(235 * Math.PI / 180))} ${n2(45 * Math.sin(235 * Math.PI / 180))}A45 45 0 0 1 ${n2(45 * Math.cos(280 * Math.PI / 180))} ${n2(45 * Math.sin(280 * Math.PI / 180))}Z" fill="#1d1815"/>${handrail(`M${n2(45 * Math.cos(-80 * Math.PI / 180))} ${n2(45 * Math.sin(-80 * Math.PI / 180))}A45 45 0 1 1 ${n2(45 * Math.cos(235 * Math.PI / 180))} ${n2(45 * Math.sin(235 * Math.PI / 180))}`, c)}<circle r="8" fill="${c}" stroke="${EDGE}" stroke-width="2.600"/>`;
Object.assign(STAMPS, {
  stairwood: ["บันไดไม้", 20, flight("wood", -30, -46, 60, 92, 9) + sides(32, -45, 45, "#9a6a3c"), { box: [80, 104], flat: 1 }],
  stairstone: ["บันไดหิน", 20, flight("stone", -38, -46, 76, 92, 8) + [-44, 34].map((x) => `<rect x="${x}" y="-48" width="10" height="96" rx="2" fill="#99a3a1" stroke="#3f4848" stroke-width="2.200"/>`).join(""), { box: [92, 100], flat: 1 }],
  stairiron: ["บันไดเหล็ก", 20, flight("iron", -26, -46, 52, 92, 11) + '<path d="M-20 -46V46M-10 -46V46M0 -46V46M10 -46V46M20 -46V46" stroke="#28343a" stroke-width="1.200" opacity=".55"/>' + sides(28, -45, 45, "#6f828c"), { box: [72, 104], flat: 1 }],
  staircarpet: ["บันไดปูพรมแดง", 20, flight("marble", -42, -46, 84, 92, 9) + `<rect x="-20" y="-46" width="40" height="92" fill="#a3303a" fill-opacity=".9"/><path d="M-16 -46V46M16 -46V46" stroke="#e0b45a" stroke-width="2.600"/>${Array.from({ length: 8 }, (_, i) => `<path d="M-20 ${n2(-46 + (i + 1) * 92 / 9)}H20" stroke="#5f161d" stroke-width="2"/>`).join("")}` + sides(43, -45, 45, "#d9a441"), { box: [100, 104], flat: 1 }],
  stairgrand: ["บันไดโถงบานออก", 40, Array.from({ length: 8 }, (_, i) => {
    const y = -40 + i * 10, a = n2(24 + i * i * 0.42), c = n2(24 + (i + 1) * (i + 1) * 0.42);
    return `<path d="M${-a} ${y}H${a}L${c} ${y + 10}H${-c}Z" fill="${tone("marble", i, 8)}" stroke="${STEP.marble[2]}" stroke-width="1.600"/><path d="M-11 ${y}H11V${y + 10}H-11Z" fill="#a3303a" stroke="#5f161d" stroke-width="1.200"/>`;
  }).join("") + ["-", ""].map((s2) => handrail(`M${s2}24 -40C${s2}26 -8 ${s2}34 18 ${s2}50 40`, "#d9a441", [[s2 ? -24 : 24, -40], [s2 ? -50 : 50, 40]])).join(""), { box: [114, 96], flat: 1 }],
  stairdouble: ["บันไดคู่โค้ง", 50, pad("marble", -18, -40, 36, 20) + fan("marble", -14, 8, 20, 44, -90, -225, 11) + fan("marble", 14, 8, 20, 44, -90, 45, 11) + '<path d="M-11 -40H11V-20H-11Z" fill="#a3303a" stroke="#5f161d" stroke-width="1.400"/>' + handrail("M-14 -36A44 44 0 0 0 -45.100 39.100", "#d9a441") + handrail("M14 -36A44 44 0 0 1 45.100 39.100", "#d9a441") + handrail("M-28.100 22.100A20 20 0 0 1 -14 -12H14A20 20 0 0 1 28.100 22.100", "#d9a441"), { box: [124, 92], flat: 1 }],
  stairl: ["บันไดหักมุม", 20, flight("wood", -46, -12, 34, 58, 6) + pad("wood", -46, -46, 34, 34) + `<g transform="rotate(90)">${flight("wood", -46, -46, 34, 58, 6)}</g>` + handrail("M-46 46V-46H46", "#9a6a3c", [[-46, 46], [-46, -46], [46, -46]]) + handrail("M-12 46V-12H46", "#9a6a3c", [[-12, 46], [-12, -12], [46, -12]]), { box: [106, 106], flat: 1 }],
  stairu: ["บันไดหักกลับ", 20, pad("wood", -42, -46, 84, 28) + flight("wood", -42, -18, 38, 64, 7) + `<g transform="rotate(180)">${flight("wood", -42, -46, 38, 64, 7)}</g>` + handrail("M0 46V-16", "#9a6a3c", [[0, 46], [0, -16]]) + handrail("M-42 46V-46H42V46", "#9a6a3c", [[-42, 46], [42, 46]]), { box: [98, 106], flat: 1 }],
  staircurve: ["บันไดโค้ง", 20, fan("dark", -44, 44, 40, 86, -90, 0, 10) + handrail("M-44 -42A86 86 0 0 1 42 44", "#a87343", [[-44, -42], [42, 44]]) + handrail("M-44 4A40 40 0 0 1 -4 44", "#a87343", [[-44, 4], [-4, 44]]), { box: [102, 102], flat: 1 }],
  spiralwood: ["บันไดเวียนไม้", 20, spiral("wood", "#9a6a3c"), { flat: 1 }],
  spiraliron: ["บันไดเวียนเหล็ก", 20, spiral("iron", "#6f828c"), { flat: 1 }],
  spiralstone: ["บันไดเวียนหิน", 20, spiral("stone", "#99a3a1"), { flat: 1 }],
  stairdown: ["ช่องบันไดลงใต้ดิน", 20, '<rect x="-40" y="-48" width="80" height="96" rx="2" fill="#8d9795" stroke="#3f4848" stroke-width="3"/><rect x="-31" y="-39" width="62" height="87" fill="#0f0d0c"/>' + Array.from({ length: 7 }, (_, i) => `<rect x="-31" y="${n2(36 - i * 11.4)}" width="62" height="11.400" fill="${mix("#aab3b0", "#0f0d0c", i / 7)}" stroke="#1a1716" stroke-width="1.600"/>`).join(""), { box: [84, 100], flat: 1 }],
  porchsteps: ["บันไดหน้าบ้าน", 20, [46, 34, 22].map((r, i) => `<path d="M${-r} -22A${r} ${r} 0 0 0 ${r} -22Z" fill="${tone("stone", 2 - i, 3)}" stroke="${STEP.stone[2]}" stroke-width="2.200"/>`).join(""), { box: [96, 52], flat: 1 }],
  bricksteps: ["บันไดอิฐเตี้ย", 20, flight("brick", -46, -22, 92, 44, 3) + Array.from({ length: 3 }, (_, i) => `<path d="${Array.from({ length: 6 }, (_2, j) => `M${-34 + j * 15 - i % 2 * 6} ${n2(-22 + i * 14.67)}v12`).join("")}" stroke="#4c261b" stroke-width="1.400" opacity=".7"/>`).join(""), { box: [96, 48], flat: 1 }],
  gardensteps: ["บันไดหินในสวน", 20, [[-4, -40, 26], [5, -21, 30], [-5, 0, 33], [6, 21, 35], [-2, 41, 38]].map(([x, y, w], i) => `<path d="M${x - w} ${y - 5}q${w * 0.4} -6 ${w} -4t${w - 2} 3q5 7 -2 13q-${w} 5 ${-2 * w + 6} 1q-7 -5 -2 -13z" fill="${tone("stone", i, 5)}" stroke="#4a5353" stroke-width="2.200"/><path d="M${x - w * 0.5} ${y + 1}q9 -4 18 0" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none"/>`).join("") + [[-38, -26], [38, -4], [-42, 18], [42, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#6fa65b" stroke="#35602f" stroke-width="1.600"/><circle cx="${x + 5}" cy="${y + 4}" r="4" fill="#8cc074" stroke="#35602f" stroke-width="1.200"/>`).join(""), { box: [98, 104], flat: 1 }],
  ramp: ["ทางลาดไม้", 20, `<rect x="-28" y="-46" width="56" height="92" fill="#b07c48" stroke="${EDGE}" stroke-width="3"/><path d="M-14 -46V46M0 -46V46M14 -46V46" stroke="#6b4526" stroke-width="1.600"/><path d="${[-34, -17, 0, 17, 34].map((y) => `M-26 ${y}H26`).join("")}" stroke="#6b4526" stroke-width="5"/><path d="${[-35, -18, -1, 16, 33].map((y) => `M-26 ${y}H26`).join("")}" stroke="#d6a56c" stroke-width="2"/><rect x="-28" y="8" width="56" height="38" fill="#1b1410" opacity=".14"/>`, { box: [60, 96], flat: 1 }],
  leanladder: ["บันไดพาด", 20, [-34, -20, -6, 8, 22, 36].map((y) => `<path d="M-15 ${y}H15" stroke="${EDGE}" stroke-width="8"/><path d="M-15 ${y}H15" stroke="#c9975c" stroke-width="5"/>`).join("") + ["-", ""].map((s2) => `<path d="M${s2}13 -46L${s2}18 46" stroke="${EDGE}" stroke-width="9.500" stroke-linecap="round"/><path d="M${s2}13 -46L${s2}18 46" stroke="#9a6a3c" stroke-width="6" stroke-linecap="round"/>`).join(""), { box: [48, 102] }],
  ropeladder: ["บันไดเชือก", 20, ["-", ""].map((s2) => `<path d="M${s2}16 -46q${s2 === "-" ? 4 : -4} 12 0 23t0 23t0 23t0 23" stroke="${EDGE}" stroke-width="6.500" fill="none"/><path d="M${s2}16 -46q${s2 === "-" ? 4 : -4} 12 0 23t0 23t0 23t0 23" stroke="#d9bd86" stroke-width="3.600" fill="none"/>`).join("") + [-38, -22, -6, 10, 26, 41].map((y, i) => `<path d="M-22 ${y + i % 2}H22" stroke="${EDGE}" stroke-width="9" stroke-linecap="round"/><path d="M-22 ${y + i % 2}H22" stroke="#b07c48" stroke-width="5.600" stroke-linecap="round"/>`).join(""), { box: [54, 100] }]
});
var DECOR = [
  ["เตาและไฟ", "fireplace hearth stove oven brazier fire torch lamp candle candelabra chandelier lamppost sconce"],
  ["ที่นอนที่นั่ง", "bed single canopy cradle hammock sofa armchair chair stool bench pew throne cushion bunk chaise ottoman sofacorner nightstand footlocker"],
  ["โต๊ะ", "table longtable round tea desk counter bar mapdesk dresser nightstand sidetable coffee chess cards billiard feast"],
  ["ตู้และเก็บของ", "shelf wardrobe cabinet chest crate barrel keg sack basket weapons armor nightstand cupboard footlocker safe pantry winerack medicine potions scrolls coatrack"],
  ["ครัวและห้องน้ำ", "stove oven counter sink cauldron tub bucket toilet bath pantry icebox butcher winerack feast washstand towels laundry clothesline"],
  ["แต่งห้อง", "rug rugblue runner rugcircle pelt plant fern vase painting mirror clock piano harp globe books trophy banner screen statue curtain aquarium birdcage cat dog petbed coatrack easel lute drum gramophone dartboard board"],
  ["ช่างและเวท", "workbench anvil forge grindstone loom alchemy orb circle altar lectern telescope crystal dummy target potions scrolls rune portal mannequin spinwheel press typewriter telegraph blackboard toolbox safe"],
  ["เครื่องกลและเรือ", "gear gears boiler pipes coil console helm mast prop cannon cannonballs anchor boat ropecoil net hatch chimney valve lever crane lifering bell ballista telegraph"],
  ["บันได", "stairwood stairstone stairiron staircarpet stairgrand stairdouble stairl stairu staircurve spiralwood spiraliron spiralstone stairdown porchsteps bricksteps gardensteps steps ramp ladder leanladder ropeladder"],
  ["หลังคา", "roofglass glassdome skylight awning dormer stack flue spire cupola vane roofhatch flagpole roofgarden watertank"],
  ["ธรรมชาติ", "tree pine autumn blossom palm deadtree bush hedge flower bluebell mushroom rock stump log lily reeds crystal fruittree sunflower cactus pumpkin bamboo leaves"],
  ["สวนและลาน", "flowerbed veggie well fountain pond birdbath parasol statue tent hay trough coop wagon sign scarecrow grave beehive arbor swing picnic steps wheelbarrow wateringcan clothesline horse doghouse lumber dog cat"],
  ["ใต้ดิน", "stalag mushroom ore torch beam cart ladder bars coffin web bones chains sarcophagus cage goldpile ingots coal rubble trapdoor rune"]
];
var ROOFTOP = new Set(DECOR.find((d) => d[0] === "หลังคา")[1].split(" "));
var PLANTS = Object.keys(STAMPS).filter((k) => STAMPS[k][3]?.p);
var halfOf = (a) => {
  const q = STAMPS[a.m]?.[3]?.box || [100, 100];
  return [a.w * q[0] / 200, a.w * q[1] / 200];
};

// js/art.js
var C2 = 28;
var U2 = C2 / 10;
var INK2 = "#1b3038";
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
  const rnd2 = () => (s2 = s2 * 16807 % 2147483647) / 2147483647, P2 = [];
  let out = "";
  for (let t = 0; t < n * 60 && P2.length < n; t++) {
    const x = rnd2() * TILE, y = rnd2() * TILE, far = P2.every((q) => {
      const dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y);
      return Math.hypot(Math.min(dx, TILE - dx), Math.min(dy, TILE - dy)) >= gap2;
    });
    if (far) P2.push([x, y, rnd2(), rnd2()]);
  }
  P2.sort((a, b2) => a[1] - b2[1]);
  for (const [x, y, a, b2] of P2) for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) if (x + dx > -26 && x + dx < TILE + 26 && y + dy > -26 && y + dy < TILE + 26) out += `<g transform="translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)})">${draw(a, b2)}</g>`;
  return out;
}
var pen = (c, w = 1.2) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
var n12 = (v) => v.toFixed(1);
var wave = (c) => (a, b2) => {
  const l = 5 + a * 4;
  return `<path d="M${n12(-l)} 0q${n12(l / 2)} -3 ${n12(l)} 0t${n12(l)} 0${b2 > 0.6 ? `M${n12(-l + 5)} 4.5q${n12(l / 3)} -2.4 ${n12(l * 0.66)} 0` : ""}" ${pen(c, 1.3)}/>`;
};
var tuft = (c, k = 1) => (a, b2) => `<path transform="scale(${n12(k * (0.8 + a * 0.45))})" d="M-3 0Q-3.4 -3 -5 -4.6M0 0V${n12(-6 - b2 * 1.5)}M3 0Q3.4 -3 5 -4.6" ${pen(c, 1.15)}/>`;
var crown2 = (a, b2) => {
  const r = 8 + a * 3.6;
  return `<ellipse cx="1.2" cy="2.6" rx="${n12(r)}" ry="${n12(r * 0.94)}" fill="#6f8f62" opacity=".35"/><path d="${Array.from({ length: 9 }, (_, i) => {
    const t = i * Math.PI * 2 / 9 + b2 * 2, u = t + Math.PI * 2 / 9, m = (t + u) / 2, p = (q, k) => `${n12(Math.cos(q) * r * k)} ${n12(Math.sin(q) * r * k)}`;
    return `${i ? "" : "M" + p(t, 0.93)}Q${p(m, 1.22)} ${p(u, 0.93)}`;
  }).join("")}Z" fill="${b2 > 0.5 ? "#9bb989" : "#8fb07e"}" stroke="#688a5b" stroke-width="1"/><path d="M${n12(-r * 0.45)} ${n12(-r * 0.2)}q${n12(r * 0.2)} ${n12(-r * 0.4)} ${n12(r * 0.6)} ${n12(-r * 0.32)}" ${pen("#c3d8b3", 1.3)}/>`;
};
var PAT = {
  grass: scatter(11, 13, 26, tuft("#93a972")),
  forest: scatter(29, 52, 15, crown2),
  water: scatter(7, 12, 28, wave("#82adbd")),
  deep: scatter(19, 15, 25, wave("#6698ad")),
  marsh: scatter(5, 6, 40, (a, b2) => `<ellipse rx="${n12(8 + a * 5)}" ry="${n12(3.4 + b2 * 2)}" fill="#b7cdd0" stroke="#8ea9a8" stroke-width=".9"/>`) + scatter(23, 13, 24, (a, b2) => tuft("#73855f", 1.05)(a, b2) + (b2 > 0.55 ? '<ellipse cy="-8" rx="1.4" ry="2.8" fill="#8a6a48"/>' : "")),
  road: scatter(31, 22, 18, (a, b2) => b2 > 0.4 ? `<ellipse rx="${n12(1.4 + a * 1.4)}" ry="${n12(0.9 + a)}" fill="#c9b18a"/>` : `<path d="M-4 0q4 ${n12(1 + a * 2)} 8 0" ${pen("#c9b18a", 1)}/>`),
  sand: scatter(41, 46, 13, (a, b2) => b2 > 0.86 ? `<path d="M-7 0q3.5 -2.6 7 0t7 0" ${pen("#d3be8b", 1)}/>` : `<circle r="${n12(0.7 + a * 0.5)}" fill="#cbb57f"/>`),
  rock: scatter(53, 11, 30, (a, b2) => {
    const r = 5 + a * 4;
    return `<path transform="rotate(${Math.round(b2 * 90 - 45)})" d="M${n12(-r)} ${n12(r * 0.4)}L${n12(-r * 0.7)} ${n12(-r * 0.6)}L${n12(r * 0.2)} ${n12(-r * 0.8)}L${n12(r)} ${n12(-r * 0.1)}L${n12(r * 0.6)} ${n12(r * 0.6)}Z" fill="#dde0dc" stroke="#a3aaa6" stroke-width="1"/><path d="M${n12(-r * 0.3)} ${n12(-r * 0.3)}L${n12(r * 0.2)} ${n12(r * 0.2)}" ${pen("#a3aaa6", 0.9)}/>`;
  }) + scatter(61, 14, 20, (a, b2) => `<path d="M-3 0l${n12(3 + a * 3)} ${n12(b2 * 4 - 2)}" ${pen("#afb6b2", 1)}/>`),
  snow: scatter(67, 14, 25, (a, b2) => b2 > 0.5 ? `<path d="M${n12(-6 - a * 4)} 0q${n12(6 + a * 4)} -4 ${n12(12 + a * 8)} 0" ${pen("#d3e0e5", 1.3)}/>` : '<circle r="1.1" fill="#cddbe1"/>'),
  lava: scatter(71, 9, 32, (a, b2) => {
    const r = 6 + a * 5;
    return `<path d="M${n12(-r)} 0L${n12(-r * 0.3)} ${n12(-r * 0.6)}L${n12(r * 0.8)} ${n12(-r * 0.4)}L${n12(r)} ${n12(r * 0.3)}L${n12(-r * 0.2)} ${n12(r * 0.6)}Z" fill="#a85a3c" stroke="#7d3a22" stroke-width="1"/>`;
  }) + scatter(73, 9, 28, wave("#f8d58c")),
  cloud: scatter(79, 8, 38, (a, b2) => {
    const k = 0.8 + a * 0.5;
    return `<path transform="scale(${n12(k)})" d="M-11 3a4.5 4.5 0 0 1 3-7 6 6 0 0 1 11-1 4.6 4.6 0 0 1 7 8" ${pen("#c3d1d9", 1.2)}/>`;
  }),
  cave: scatter(83, 12, 28, (a, b2) => b2 > 0.45 ? `<path d="M-5 -1l4 ${n12(2 + a * 2)}l5 -2" ${pen("#b9ad99", 1.2)}/>` : `<circle r="${n12(1 + a)}" fill="#bfb39f"/>`),
  moss: scatter(89, 13, 22, (a, b2) => `<circle r="${n12(1.6 + a * 2)}" fill="#cdf3e1" stroke="#7dbda5" stroke-width=".8"/>`) + scatter(97, 9, 28, tuft("#5fa58c", 0.9))
};
var FPAT = {
  wood: [28, "#d9b98d", '<path d="M0 7H28M0 14H28M0 21H28M0 28H28M9 0V7M20 7V14M6 14V21M17 21V28" stroke="#b9945f" stroke-width="1"/>'],
  stone: [28, "#c9cfcd", '<path d="M0 14H28M0 28H28M10 0V14M22 14V28" stroke="#a4adab" stroke-width="1.2"/>'],
  metal: [28, "#b4c1c9", '<path d="M0 0H28V28" fill="none" stroke="#8c9ca6" stroke-width="1.2"/><circle cx="4" cy="4" r="1.3" fill="#80919b"/><circle cx="24" cy="24" r="1.3" fill="#80919b"/>'],
  canvas: [28, "#e9dcc0", '<path d="M0 0V28" stroke="#cbb88f" stroke-width="1.4"/>'],
  plain: [28, "#d5ded9", ""]
};
var EARTH = "#8a7c6b";
var DEFS = `<defs><pattern id="earth" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${EARTH}"/><g fill="#7b6d5d"><path d="M8 12l6-4 6 5-4 6-7-1zM38 40l8-3 5 6-6 6-7-3z"/><circle cx="42" cy="12" r="3"/><circle cx="14" cy="44" r="4"/><circle cx="28" cy="28" r="2"/></g><g fill="#9a8c7a"><circle cx="30" cy="8" r="1.6"/><circle cx="52" cy="26" r="2"/><circle cx="26" cy="50" r="1.6"/><circle cx="5" cy="30" r="1.6"/></g></pattern>${Object.entries(PAT).map(([k, s2]) => `<pattern id="g-${k}" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse"><rect width="${TILE}" height="${TILE}" fill="${GROUND[k][1]}"/>${s2}</pattern>`).join("")}${Object.entries(FPAT).map(([k, [n, c, s2]]) => `<pattern id="f-${k}" width="${n}" height="${n}" patternUnits="userSpaceOnUse"><rect width="${n}" height="${n}" fill="${c}"/>${s2}</pattern>`).join("")}${TILE_DEFS}${ROOF_DEFS}<pattern id="grid" width="${C2 * 5}" height="${C2 * 5}" patternUnits="userSpaceOnUse"><path d="${[1, 2, 3, 4].map((i) => `M${i * C2} 0V${C2 * 5}M0 ${i * C2}H${C2 * 5}`).join("")}" stroke="#b9c9c4" stroke-width=".6"/><path d="M0 0V${C2 * 5}M0 0H${C2 * 5}" stroke="#a5b8b2" stroke-width="1.4"/></pattern></defs>`;
var o = `stroke="${INK2}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
var ell = (n) => Array.from({ length: n }, (_, i) => [0.5 + 0.5 * Math.cos(i * 2 * Math.PI / n), 0.5 + 0.5 * Math.sin(i * 2 * Math.PI / n)]);
var bez = (a, b2, c, d, n = 10) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b2[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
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
var n22 = (v) => +v.toFixed(1);
var bar = (x, y, w, h, f, x2 = "") => `<rect x="${n22(x)}" y="${n22(y)}" width="${n22(w)}" height="${n22(h)}" fill="${f}" ${x2}/>`;
var T = C2 * 0.42;
var edge = `stroke="${INK2}" stroke-width="1.2"`;
var gap = (L3, f = PLY) => bar(-L3 / 2, -T / 2, L3, T, f);
var jamb = (L3) => `<path d="M${n22(-L3 / 2)} ${n22(-T / 2)}v${n22(T)}M${n22(L3 / 2)} ${n22(-T / 2)}v${n22(T)}" stroke="${INK2}" stroke-width="2" stroke-linecap="square"/>`;
var each = (L3, step, fn) => {
  const n = Math.max(1, Math.round(L3 / step));
  return Array.from({ length: n }, (_, i) => fn(-L3 / 2 + (i + 0.5) * L3 / n, L3 / n, i)).join("");
};
var swing = (x, l, s2) => `<path d="M${n22(x)} 0V${n22(-l)}" stroke="${LEAF}" stroke-width="2.6" stroke-linecap="round"/><path d="M${n22(x)} ${n22(-l)}A${n22(l)} ${n22(l)} 0 0 ${s2 > 0 ? 1 : 0} ${n22(x + s2 * l)} 0" fill="none" stroke="${LEAF}" stroke-width="1" stroke-dasharray="3 2.5"/>`;
var OPEN = {
  door: ["ประตูเดี่ยว", "d", 10, (L3) => gap(L3) + jamb(L3) + swing(-L3 / 2 + 1, L3 - 2, 1)],
  ddoor: ["ประตูคู่", "d", 20, (L3) => gap(L3) + jamb(L3) + swing(-L3 / 2 + 1, L3 / 2 - 1.5, 1) + swing(L3 / 2 - 1, L3 / 2 - 1.5, -1)],
  slide: ["บานเลื่อน", "d", 20, (L3) => gap(L3) + jamb(L3) + bar(-L3 / 2 + 1, -3.6, L3 * 0.56, 3.2, LEAF, edge) + bar(L3 / 2 - 1 - L3 * 0.56, 0.4, L3 * 0.56, 3.2, LEAF, edge)],
  arch: ["ช่องเปิด", "d", 10, (L3) => gap(L3) + jamb(L3) + `<path d="M${n22(-L3 / 2)} ${n22(-T / 2)}h${n22(L3)}M${n22(-L3 / 2)} ${n22(T / 2)}h${n22(L3)}" stroke="${INK2}" stroke-width="1" stroke-dasharray="3 3"/>`],
  gate: ["ประตูใหญ่", "d", 20, (L3) => gap(L3) + bar(-L3 / 2, -4, L3, 8, "#a8733c", edge) + each(L3, 7, (x, w, i) => i ? `<path d="M${n22(x - w / 2)} -4v8" stroke="#6b4522" stroke-width="1"/>` : "") + `<path d="M0 -4v8" stroke="${INK2}" stroke-width="2"/>` + [-1, 1].map((s2) => bar(s2 * L3 / 2 - 4.5, -7.5, 9, 15, "#8d9796", edge)).join("")],
  grate: ["ลูกกรงเหล็ก", "d", 10, (L3) => gap(L3) + jamb(L3) + `<path d="M${n22(-L3 / 2)} 0h${n22(L3)}" stroke="#64798a" stroke-width="2"/>` + each(L3, 5.6, (x) => `<circle cx="${n22(x)}" r="2" fill="#64798a" stroke="${INK2}" stroke-width=".9"/>`)],
  secret: ["ประตูลับ", "d", 10, (L3) => gap(L3, "#52666d") + `<path d="M${n22(-L3 / 2)} ${n22(-T / 2)}h${n22(L3)}M${n22(-L3 / 2)} ${n22(T / 2)}h${n22(L3)}" stroke="${INK2}" stroke-width="1.4" stroke-dasharray="4 2.5"/><circle r="6.2" fill="${PLY}" ${edge}/><text y="3.4" font-size="9.5" font-weight="700" text-anchor="middle" fill="${INK2}" font-family="sans-serif">S</text>`],
  window: ["หน้าต่าง", "w", 10, (L3) => gap(L3) + bar(-L3 / 2, -3.6, L3, 7.2, GLASS, edge) + `<path d="M${n22(-L3 / 2)} 0h${n22(L3)}" stroke="${INK2}" stroke-width="1"/>` + jamb(L3)],
  shutter: ["บานเปิด", "w", 10, (L3) => gap(L3) + bar(-L3 / 2, -3.6, L3, 7.2, GLASS, edge) + jamb(L3) + `<path d="M${n22(-L3 / 2 + 1)} -3l${n22(-L3 * 0.12)} ${n22(-L3 * 0.36)}M${n22(L3 / 2 - 1)} -3l${n22(L3 * 0.12)} ${n22(-L3 * 0.36)}" stroke="${LEAF}" stroke-width="2.6" stroke-linecap="round"/>`],
  bay: ["มุขยื่น", "w", 20, (L3) => {
    const d = Math.min(12, L3 * 0.34), P2 = `M${n22(-L3 / 2)} 0L${n22(-L3 / 2 + d * 0.8)} ${n22(-d)}H${n22(L3 / 2 - d * 0.8)}L${n22(L3 / 2)} 0`;
    return gap(L3) + `<path d="${P2}V${n22(T / 2)}H${n22(-L3 / 2)}Z" fill="${PLY}"/><path d="${P2}" fill="none" stroke="${INK2}" stroke-width="5.4" stroke-linejoin="round"/><path d="${P2}" fill="none" stroke="${GLASS}" stroke-width="3" stroke-linejoin="round"/>` + jamb(L3);
  }],
  stained: ["กระจกสี", "w", 10, (L3) => gap(L3) + each(L3, 5.6, (x, w, i) => bar(x - w / 2, -3.8, w, 7.6, ["#d9747f", "#e8c35a", "#5fa9c9", "#7cb98a"][i % 4], `stroke="${INK2}" stroke-width=".9"`)) + jamb(L3)],
  port: ["ช่องกลม", "w", 10, (L3) => each(L3, C2, (x) => `<circle cx="${n22(x)}" r="7" fill="#b98328" ${edge}/><circle cx="${n22(x)}" r="4.4" fill="${GLASS}" ${edge}/>`)],
  slit: ["ช่องยิงธนู", "w", 10, (L3) => each(L3, C2, (x) => `<path d="M${n22(x - 1.6)} ${n22(-T / 2)}h3.2L${n22(x + 6)} ${n22(T / 2)}h-12z" fill="${PLY}" ${edge}/>`)]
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
    const [w, h] = halfOf(a), t = (a.r || 0) * Math.PI / 180, c = Math.abs(Math.cos(t)), s2 = Math.abs(Math.sin(t)), x = w * c + h * s2, y = w * s2 + h * c;
    return [a.p[0] - x, a.p[1] - y, a.p[0] + x, a.p[1] + y];
  }
  if (a.k === "t") {
    const h = a.w * 0.6, w = Math.max(h, a.t.length * a.w * 0.29);
    return [a.p[0] - w, a.p[1] - h, a.p[0] + w, a.p[1] + h];
  }
  const P2 = pairs(a.p), e = a.k === "g" && !a.z ? a.w / 2 : 0;
  return [Math.min(...P2.map((q) => q[0])) - e, Math.min(...P2.map((q) => q[1])) - e, Math.max(...P2.map((q) => q[0])) + e, Math.max(...P2.map((q) => q[1])) + e];
}
var groundOf = (d) => d.floors.find((f) => !f.b) || d.floors[0];

// js/plan.js
function used(doc, floors2 = doc.floors, pad2 = 0, land2 = true) {
  let b2 = null;
  const add = (x0, y0, x1, y1) => {
    b2 = b2 ? [Math.min(b2[0], x0), Math.min(b2[1], y0), Math.max(b2[2], x1), Math.max(b2[3], y1)] : [x0, y0, x1, y1];
  }, ids3 = new Set(floors2.map((f) => f.id));
  const cell3 = (c) => {
    const [x, y] = c.split(",", 2).map(Number);
    add(x - pad2, y - pad2, x + 1 + pad2, y + 1 + pad2);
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
  return b2;
}
var BLANK = [0, 0, 24, 16];
function frameOf(doc) {
  const fr = groundOf(doc).fr, b2 = used(doc, doc.floors, fr ? 0 : 1);
  if (!fr) return b2 || [...BLANK];
  return b2 ? [Math.min(fr[0], b2[0]), Math.min(fr[1], b2[1]), Math.max(fr[2], b2[2]), Math.max(fr[3], b2[3])] : [...fr];
}
var drawn = (doc, f) => !!((f.art || []).length || f.halls.length || f.stairs.length || [...doc.basics, ...doc.specials].some((r) => r.f === f.id && r.cells.length) || doc.walls.some((w) => w.f === f.id));

// js/story.js
var nameOf = (r) => r.key ? roomName(r) : basicName(r);
var toCrew = (hire) => String(hire || "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 14).map((name) => ({ id: nid(), name: name.slice(0, 60), role: "", note: "", img: "" }));
function mention(refs, rooms, text, from = 0) {
  const L3 = text.split("\n"), taken = new Set(Object.values(refs).flatMap((o2) => o2.l));
  for (let i = from, head = -1; i < L3.length; i++) {
    if (L3[i].startsWith("👻 **")) head = i;
    else if (!L3[i].startsWith("- ")) head = -1;
    if (!taken.has(i)) {
      for (const r of rooms) if (L3[i].includes(`**${nameOf(r)}**`)) {
        const o2 = refs[r.id] = refs[r.id] || { n: nameOf(r), l: [], t: 0, g: 0 };
        for (const k of [head, i]) if (k >= 0 && !o2.l.includes(k)) o2.l.push(k);
      }
    }
  }
  for (const o2 of Object.values(refs)) o2.l.sort((a, b2) => a - b2);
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
  const L3 = await store.snaps(doc.id), put = (n3, ts, d) => store.putSnap(doc.id, n3, ts, metaOf(d), snapOf(d)), last = L3.at(-1);
  let n = last ? last.n + 1 : 1;
  if (!L3.length && hasPlan(before) && dayOf(before.updated) !== dayOf(now)) {
    await put(n, before.updated, before);
    n++;
  }
  if (last && dayOf(last.ts) === dayOf(now)) n = last.n;
  await put(n, now, doc);
  if (L3.length >= MAX_SNAPS && n !== last.n) {
    let k = 1;
    for (let i = 1; i < L3.length - 1; i++) if (L3[i + 1].ts - L3[i - 1].ts < L3[k + 1].ts - L3[k - 1].ts) k = i;
    await store.dropSnap(doc.id, L3[k].n);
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
var pick3 = (L3) => L3[die(L3.length) - 1];
var mineOf = (doc, mid) => doc.specials.filter((s2) => s2.o === mid);
var has = (L3, ...keys) => L3.filter((s2) => keys.includes(s2.key));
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
  const at = tape.out.length, a = once(), b2 = once();
  if (hauntAt(a) === hauntAt(b2)) return { h: hauntAt(a), say: `Meditation Chamber ให้ทอย 2 ครั้ง ได้ ${a} กับ ${b2} เป็นเหตุการณ์เดียวกัน` };
  tape.out.length = at;
  return { wait: { a, b: b2 } };
}
function enclosed(doc) {
  const f = doc.floors.find((x) => !x.b), w = new Set(doc.walls.filter((x) => x.f === f.id).map((x) => x.c)), cells2 = new Set([...doc.basics, ...doc.specials].filter((r) => r.f === f.id).flatMap((r) => r.cells));
  if (!w.size || !cells2.size) return false;
  const P2 = [...w, ...cells2].map((c) => c.split(",").map(Number)), [x0, x1] = [Math.min(...P2.map((p) => p[0])) - 1, Math.max(...P2.map((p) => p[0])) + 1], [y0, y1] = [Math.min(...P2.map((p) => p[1])) - 1, Math.max(...P2.map((p) => p[1])) + 1];
  const seen = /* @__PURE__ */ new Set([`${x0},${y0}`]), q = [[x0, y0]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [a, b2] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const k = `${a},${b2}`;
      if (a < x0 || a > x1 || b2 < y0 || b2 > y1 || seen.has(k) || w.has(k)) continue;
      if (cells2.has(k)) return false;
      seen.add(k);
      q.push([a, b2]);
    }
  }
  return true;
}
function attack(doc, mid) {
  const L3 = mineOf(doc, mid), D = doc.defenders.filter((d) => d.n > 0), O2 = [];
  if (!D.length) {
    const s2 = pick3(L3);
    s2.shut = 1;
    return ["ไม่มี Bastion Defender คอยรับมือ", `**${roomName(s2)}** เสียหาย ใช้ไม่ได้ใน Bastion turn ถัดไป แล้วซ่อมเสร็จเองโดยไม่เสียเงิน`];
  }
  const wall = enclosed(doc) ? 2 : 0, men = has(L3, "war-room").reduce((n3, s2) => n3 + 2 + (s2.men || 0), 0), weird = D.filter((d) => /unspeakable/i.test(d.name)).reduce((n3, d) => n3 + d.n, 0);
  const dice = Math.max(0, 3 - wall - men - weird), arm2 = has(L3, "armory").find((s2) => s2.stock), n = arm2 ? 8 : 6;
  const cut2 = [wall && "กำแพงล้อมรอบฐาน −2 ลูก", men && `นายทหาร −${men} ลูก`, weird && `สิ่งจาก Liminal Space −${weird} ลูก`].filter(Boolean);
  if (cut2.length) O2.push(cut2.join(", "));
  let r = Array.from({ length: dice }, () => die(n));
  O2.push(dice ? `ทอยเสีย Defender ${dice}d${n}${arm2 ? " (คลังของ Armory เต็ม)" : ""}: ${r.join(", ")}` : "ไม่ต้องทอยเสีย Defender");
  const inf = has(L3, "infirmary")[0];
  let again = inf ? inf.vast ? 4 : 2 : 0;
  if (again && r.includes(1)) {
    r = r.map((x) => x === 1 && again-- > 0 ? die(n) : x);
    O2.push(`Triage ของ Infirmary ทอยใหม่เป็น ${r.join(", ")}`);
  }
  if (arm2) {
    arm2.stock = 0;
    O2.push("อุปกรณ์ในคลังของ Armory หมด ต้องสั่ง Trade เติมใหม่");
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
  O2.push(gone.length ? `เสีย Defender ${gone.length} คน: ${gone.join(", ")}` : "ไม่เสีย Defender เลย");
  return O2;
}
function resolve(doc, mid, me, kind, hit) {
  const L3 = mineOf(doc, mid), free = L3.filter((s2) => !isHaunted(s2)), ask = (o2) => {
    me.pend = [...me.pend || [], { id: nid(), ...o2 }].slice(-8);
  };
  if (!L3.length && ["curse", "friend", "dead"].includes(kind)) return ["ไม่มีห้องให้เกิดผล"];
  if (kind === "curse") {
    const s2 = pick3(L3);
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
    const s2 = pick3(L3);
    s2.ghost = 2;
    return [`วิญญาณใจดีเข้าสิง Hireling ของ **${roomName(s2)}** ถ้าห้องนี้ผลิตของหรือ GP จะได้ 2 เท่า นาน 14 วัน (2 turn)`];
  }
  if (kind === "closet") return ["เจอช่องลับขนาด 5 ฟุตในฐาน วาดเพิ่มในผังได้ 1 ช่อง ข้างในอาจมีบางอย่าง แล้วแต่ DM"];
  if (VOID[kind]) {
    if (kind === "storm" && has(L3, "lightning-generator").length) return ["Lightning Generator ดูดสายฟ้าไว้ทั้งหมด ไม่มีผลอะไร"];
    return [`Order ${VOID[kind].join(" และ ")} ของ turn นี้ไม่มีผล`, hit.length ? `Order ที่เสียไป: ${hit.map((l) => `${roomName(l.s)} (${l.o.n})`).join(", ")} ไม่คิด GP ของ Order เหล่านี้` : "turn นี้ไม่มี Order ชนิดนั้น"];
  }
  if (kind === "dead") return ["อันเดธไร้สติกลุ่มหนึ่งเดินออกมาจากหมอกของ The Umbra เข้าโจมตีฐาน แล้วถูกปราบได้", ...attack(doc, mid)];
  if (kind === "mist") {
    const n = die(4), bed = doc.basics.some((b2) => b2.type === "bedroom");
    return [`คนแปลกหน้า ${n} คนเดินออกมาจากหมอก ขอที่พัก`, bed ? "ฐานมี Bedroom ให้พัก ทุกคนจึงอยู่ต่อเป็น Hireling ของฐาน (ไม่มีผลทางกฎ)" : `ฐานไม่มี Bedroom จึงพักอยู่รอบฐาน ${die(4)} วัน แล้วหายกลับเข้าไปในหมอก`];
  }
  if (kind === "priest") {
    const n = die(6), top = `นักบวชคลุมหน้ามาถึงฐาน ทอยเต๋าได้ ${n}`;
    if (n % 2 === 0) {
      const T3 = has(L3, "ancient-altar", "arcane-study", "cabinet-of-curiosities", "seance-parlor");
      if (!T3.length) return [`${top} (เลขคู่): เป็นนักล่าแม่มด แต่ฐานไม่มีห้องที่เขาตามหา`, "ตามหนังสือจะเกิด Extraordinary Opportunity จากตาราง Bastion Events ซึ่งแคมเปญนี้ไม่ใช้ จึงไม่มีผล"];
      const s2 = pick3(T3);
      doc.specials = doc.specials.filter((x) => x !== s2);
      return [`${top} (เลขคู่): เป็นนักล่าแม่มด และทำลาย **${roomName(s2)}**`, `เลือก Special Facility ห้องอื่นมาแทนได้ที่แท็บห้อง (ห้ามเป็น ${ROOM[s2.key].name})`];
    }
    const T2 = has(L3, "reliquary", "sacristy", "sanctuary", "sanctum"), H = L3.filter((s2) => isHaunted(s2) && !ROOM[s2.key].haunted);
    if (!T2.length || !H.length) return [`${top} (เลขคี่): เป็นนักไล่ผี`, T2.length ? "ไม่มีห้องที่ไล่ผีได้ เขาจึงเดินทางต่อ" : "แต่ฐานไม่มี Reliquary, Sacristy, Sanctuary หรือ Sanctum เขาจึงเดินทางต่อ"];
    ask({ t: "exorcist" });
    return [`${top} (เลขคี่): เป็นนักไล่ผี เสนอไล่ผีให้ 1 ห้อง`, "เจ้าของห้องเลือกห้องได้ที่แท็บ Bastion turn"];
  }
  if (kind === "warp") {
    const n = die(4);
    if (n === 4) {
      ask({ t: "warp" });
      return ["ทอย 1d4 ได้ 4: Special Facility 1 ห้องเปลี่ยนเป็นห้องอื่นที่มีคุณสมบัติ", "เจ้าของห้องเลือกห้องได้ที่แท็บ Bastion turn"];
    }
    const T2 = L3.filter((s3) => sizeOf(s3) !== "vast" && !ROOM[s3.key].noplan);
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
    const s2 = p && doc.specials.find((x) => x.id === p.sid), o2 = s2 && ROOM[s2.key].orders[p.i];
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
  const me = doc.members.find((m) => m.id === mid), t = turnCost(doc, plan, extra, mid), E2 = [];
  const inUse = () => doc.specials.filter((s2) => s2.o === mid || t.lines.some((l) => l.s === s2));
  for (const s2 of inUse()) if (s2.shut) s2.shut = 0;
  for (let T2 = 1; T2 <= t.turns; T2++) {
    const here = t.lines.filter((l) => l.start === T2), spook = inUse().filter((s2) => s2.ghost > 0), R3 = [], tag = t.turns > 1 ? `turn ${T2}: ` : "";
    let on = "";
    for (const l of here) {
      if (isHaunted(l.s)) {
        const n = die(6);
        R3.push(`${roomName(l.s)} ได้ ${n}`);
        if (n === 1) on = on || l.s.o;
      }
      if (l.o.fx === "cleanse" && l.p.v.pay === "blood") {
        on = on || l.s.o;
        R3.push("ถวายเลือดที่ Ancient Altar");
      }
      if (l.s.ghost > 0 && ["Craft", "Harvest", "Trade"].includes(l.o.o)) l.twice = 1;
    }
    if (R3.length) E2.push(`-# ${tag}ทอยเช็คผีสิง 1d6: ${R3.join(", ")}${on ? "" : " → ไม่มีอะไรเกิดขึ้น"}`);
    const ev = on ? rollTable(doc, on, me, picks) : null;
    if (ev && ev.wait) return ev;
    const host = on && on !== mid && doc.members.find((m) => m.id === on), kind = ev && ev.h[1], safe = kind === "storm" && has(mineOf(doc, on), "lightning-generator").length;
    const hit = kind && VOID[kind] && !safe ? here.filter((l) => VOID[kind].includes(l.o.o)) : [];
    for (const l of hit) l.void = 1;
    for (const l of here) if (!l.void) applyLine(doc, l, me);
    if (ev) E2.push(`👻 **${tag}${ev.h[2]}** (${ev.say})${host ? ` เกิดกับห้องของ ${host.char}` : ""}`, ...resolve(doc, on, host || me, kind, hit).map((x) => `- ${x}`));
    for (const s2 of spook) s2.ghost--;
  }
  t.pay = t.lines.reduce((n, l) => n + (l.void ? 0 : Math.max(0, l.gp)), 0);
  t.gain = t.lines.reduce((n, l) => n + (l.void ? 0 : Math.max(0, -l.gp)), 0);
  const refs = {};
  return { t, refs, text: turnText(doc, mid, t, { ...say2, events: E2, refs }) };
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
var FOOT2 = { ...Object.fromEntries(Object.entries(STAMPS).map(([m, q]) => [m, halfOf({ m, w: q[1] }).map((v) => Math.round(v * 2 + 0.4) / 10)])), dine: [1.6, 2.3] };

// js/merge.js
var cp = (o2) => o2 === void 0 ? void 0 : JSON.parse(JSON.stringify(o2));
var flat = (o2) => JSON.stringify(o2, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b2) => a[0] < b2[0] ? -1 : 1)) : v);
var same = (a, b2) => a === b2 || JSON.stringify(a) === JSON.stringify(b2) || !!a && !!b2 && typeof a === "object" && typeof b2 === "object" && flat(a) === flat(b2);
var partsOf = (d) => ({ floors: d.floors, basics: d.basics, specials: d.specials, walls: d.walls });
var pick4 = (b2, m, t) => same(b2, m) ? t : m;
var ids = (L3) => new Map((L3 || []).map((x) => [x.id, x]));
var spot = (r) => [r.f, r.cells];
function list(B2, M, T2, one = pick4, twin = (n) => n) {
  const b2 = ids(B2), m = ids(M), t = ids(T2), out = [];
  for (const x of T2 || []) {
    const o2 = b2.get(x.id), n = m.get(x.id);
    if (n) out.push(o2 ? one(o2, n, x) : twin(n, x));
    else if (!o2 || !same(o2, x)) out.push(x);
  }
  for (const x of M || []) if (!t.has(x.id) && !(b2.has(x.id) && same(b2.get(x.id), x))) out.push(x);
  const seq = (L3) => (L3 || []).map((x) => x.id).join();
  if (seq(B2) === seq(T2) && seq(B2) !== seq(M)) {
    const at = new Map((M || []).map((x, i) => [x.id, i]));
    out.sort((p, q) => (at.get(p.id) ?? 1e9) - (at.get(q.id) ?? 1e9));
  }
  return out;
}
var fields = (b2, m, t) => {
  const o2 = {};
  for (const k of /* @__PURE__ */ new Set([...Object.keys(t), ...Object.keys(m)])) {
    const v = pick4(b2[k], m[k], t[k]);
    if (v !== void 0) o2[k] = v;
  }
  return o2;
};
var set = (B2, M, T2) => {
  const b2 = new Set(B2), m = new Set(M), t = new Set(T2);
  return [...T2.filter((c) => !b2.has(c) || m.has(c)), ...M.filter((c) => !b2.has(c) && !t.has(c))];
};
var cell2 = (c) => c.split(",", 2).join(",");
var stairs = (B2, M, T2) => [...new Map(set(B2, M, T2).map((c) => [cell2(c), c])).values()];
function land(B2, M, T2) {
  const map = (L3) => {
    const o2 = /* @__PURE__ */ new Map();
    for (const a of L3) for (const c of cellsOf(a)) o2.set((a.o ? 1 : 0) + "|" + c, a.m);
    return o2;
  };
  if (same(B2, M)) return T2;
  if (same(B2, T2)) return M;
  const b2 = map(B2), m = map(M), t = map(T2), by = /* @__PURE__ */ new Map();
  for (const k of /* @__PURE__ */ new Set([...m.keys(), ...t.keys()])) {
    const v = pick4(b2.get(k) || "", m.get(k) || "", t.get(k) || "");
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
function floor(b2, m, t) {
  const o2 = fields({ ...b2, art: 0 }, { ...m, art: 0 }, { ...t, art: 0 }), of = (f, c) => (f.art || []).filter((a) => a.k === "c" === c);
  for (const k of ["halls", "doors"]) o2[k] = set(b2[k] || [], m[k] || [], t[k] || []);
  o2.stairs = stairs(b2.stairs || [], m.stairs || [], t.stairs || []);
  o2.ht = stairs(b2.ht || [], m.ht || [], t.ht || []);
  trimTiles(o2);
  {
    const up = set(b2.up || [], m.up || [], t.up || []);
    if (up.length) o2.up = up;
    else delete o2.up;
  }
  o2.art = same(b2.art, m.art) ? t.art || [] : same(b2.art, t.art) ? m.art || [] : [...land(of(b2, true), of(m, true), of(t, true)), ...list(of(b2, false), of(m, false), of(t, false))];
  return o2;
}
function floors(B2, M, T2) {
  const out = list(B2, M, T2, floor), has3 = new Set(out.map((f) => f.id));
  M.forEach((f, i) => {
    if (T2.some((x) => x.id === f.id) || !has3.has(f.id)) return;
    const n = out.splice(out.findIndex((x) => x.id === f.id), 1)[0], up = M.slice(0, i).reverse().find((x) => has3.has(x.id));
    out.splice(up ? out.findIndex((x) => x.id === up.id) + 1 : 0, 0, n);
  });
  return out.sort((a, b2) => (b2.b || 0) - (a.b || 0));
}
function merge(base, mine, theirs, mid) {
  const d = cp(theirs), B2 = cp(base), M = cp(mine), hit = [];
  if (!mid || mid !== "*" && !d.members.some((x) => x.id === mid)) return { doc: d, hit };
  for (const k of ["name", "place", "kind", "tagline", "story", "images"]) if (!same(B2[k], M[k])) d[k] = M[k];
  d.defenders = list(B2.defenders, M.defenders, d.defenders, fields);
  const my = (L3) => L3.find((x) => x.id === mid), i = d.members.findIndex((x) => x.id === mid);
  if (i >= 0 && my(B2.members) && my(M.members)) d.members[i] = fields(my(B2.members), my(M.members), d.members[i]);
  const gone = new Set(B2.log.filter((l) => l.o === mid && !M.log.some((x) => x.id === l.id)).map((l) => l.id));
  d.log = d.log.filter((l) => !gone.has(l.id));
  const was = ids(roomsOf(B2)), now = ids(roomsOf(M)), at = new Map(roomsOf(d).map((r) => [r.id, spot(r)])), mv = /* @__PURE__ */ new Set();
  for (const k of ["specials", "basics"]) {
    const all2 = mid === "*", own2 = (L3) => L3.filter((r) => all2 || r.o === mid), rest = d[k].filter((r) => !all2 && r.o !== mid);
    d[k] = [...rest, ...list(own2(B2[k]), own2(M[k]), own2(d[k]).filter((r) => !was.has(r.id) || now.has(r.id)), fields, (n3, x) => all2 ? x : n3)];
    const seq = theirs[k].map((r) => r.id), n = (r) => ((i2) => i2 < 0 ? 1e9 : i2)(seq.indexOf(r.id));
    d[k].sort((p, q) => n(p) - n(q));
  }
  for (const r of roomsOf(d)) {
    const b2 = was.get(r.id), m = now.get(r.id);
    if (b2 && m && !r.key && r.o !== mid && mid !== "*" && (b2.tx || "") !== (m.tx || "")) setTx(r, m.tx);
    if (m && (!b2 || !same(spot(b2), spot(m)))) {
      [r.f, r.cells] = cp(spot(m));
      mv.add(r);
    } else if (at.has(r.id)) [r.f, r.cells] = at.get(r.id);
  }
  d.floors = floors(B2.floors, M.floors, d.floors);
  const wk = (w) => w.o + "|" + w.f + "|" + w.c, bw = new Set(B2.walls.map(wk)), mw = new Set(M.walls.map(wk)), tw = new Set(d.walls.map(wk)), fresh2 = M.walls.filter((w) => !bw.has(wk(w)) && !tw.has(wk(w)));
  d.walls = d.walls.filter((w) => !bw.has(wk(w)) || mw.has(wk(w)));
  for (const f of theirs.floors) if (!d.floors.some((x) => x.id === f.id) && (d.walls.some((w) => w.f === f.id) || roomsOf(d).some((r) => r.f === f.id && r.cells.length))) d.floors.push(cp(f));
  d.floors.sort((a, b2) => (b2.b || 0) - (a.b || 0));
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
  for (const w of fresh2) if (free(w.f, [w.c])) {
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
var ids2 = (L3) => new Map(L3.map((x) => [x.id, x]));
var FEED = 30;
var MAX_MSG = 15e5;
function editDraft(X, off, draft, mid, p, dm) {
  const d = cp2(draft), O2 = ids2(roomsOf(off)), F = ids2(off.floors), again = (x, was, clean) => was && same(x, was) ? cp2(was) : clean();
  if (p.floors) {
    const c = ids2(X.cleanFloors(p.floors));
    d.floors = [...c.values()].map((f) => again((p.floors || []).find((x) => x.id === f.id), F.get(f.id), () => f));
  }
  if (p.mine) {
    const taken = new Set(roomsOf(d).filter((r) => r.o !== mid).map((r) => r.id)), seen = /* @__PURE__ */ new Set();
    for (const [k, max] of [["specials", 8], ["basics", 60]]) {
      const L3 = (Array.isArray(p.mine[k]) ? p.mine[k] : []).slice(0, max).filter((r) => r && X.isId(r.id) && !taken.has(r.id) && !seen.has(r.id) && seen.add(r.id)).map((r) => again(r, O2.get(r.id), () => {
        const was = O2.get(r.id), n = k === "specials" ? X.cleanSpecial(r, mid, was, dm) : X.cleanBasic(r, mid, was);
        if (!was) {
          delete n.born;
          if (n.key) n.haunted = !!ROOM[n.key].haunted;
        }
        return n;
      }));
      const at = new Map(d[k].map((r, i) => [r.id, i]));
      d[k] = [...d[k].filter((r) => r.o !== mid), ...L3].sort((a, b2) => (at.get(a.id) ?? 1e9) - (at.get(b2.id) ?? 1e9));
    }
    const by = {};
    for (const w of (Array.isArray(p.mine.walls) ? p.mine.walls : []).slice(0, 3e3)) if (w && X.isId(w.f)) (by[w.f] = by[w.f] || []).push(w.c);
    d.walls = [...d.walls.filter((w) => w.o !== mid), ...Object.keys(by).flatMap((f) => X.cells(by[f], 3e3).map((c) => ({ o: mid, f, c })))];
  }
  if (p.spots) {
    const R3 = ids2(roomsOf(d));
    for (const x of p.spots.slice(0, 700)) {
      const r = x && R3.get(x.id);
      if (!r || r.o === mid) continue;
      r.cells = X.cells(x.cells, r.key ? 36 : X.SIZES[r.size] || 4);
      r.f = r.cells.length && X.isId(x.f) ? x.f : "";
      if (!r.key && "tx" in x) setTx(r, x.tx);
    }
  }
  return partsOf(X.finish({ ...off, ...d }, mid));
}
function rebaseDraft(was, draft, now, members) {
  const on = new Set(members), none = { members: [], log: [], defenders: [] }, d = merge({ ...none, ...was }, { ...none, ...draft }, { ...none, ...now }, "*").doc, O2 = ids2(roomsOf(was)), N2 = ids2(roomsOf(now)), ok = (r) => on.has(r.o) && !(O2.has(r.id) && !N2.has(r.id));
  return { floors: d.floors, basics: d.basics.filter(ok), specials: d.specials.filter(ok), walls: d.walls.filter((w) => on.has(w.o)) };
}
function dropDraft(off, draft, mid) {
  const d = cp2(off), O2 = ids2(roomsOf(off)), used2 = /* @__PURE__ */ new Set([...off.walls.map((w) => w.f + "|" + w.c), ...roomsOf(off).flatMap((r) => r.cells.map((c) => r.f + "|" + c))]), on = new Set(off.floors.map((f) => f.id)), free = (f, cs) => on.has(f) && cs.every((c) => !used2.has(f + "|" + c));
  for (const k of ["specials", "basics"]) {
    const R3 = ids2(draft[k]);
    d[k] = d[k].filter((r) => r.o === mid || R3.has(r.id)).map((r) => r.o === mid ? r : { ...cp2(R3.get(r.id)), f: r.f, cells: r.cells });
    for (const r of draft[k]) if (r.o !== mid && !O2.has(r.id)) {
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
function whatChanged(a, b2) {
  const out = [], hit = [], A = ids2(roomsOf(a)), B2 = ids2(roomsOf(b2)), fa = ids2(a.floors), fb = ids2(b2.floors);
  let at = "";
  const mv = [];
  for (const r of B2.values()) {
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
  for (const r of A.values()) if (!B2.has(r.id)) out.push(`รื้อห้อง ${nameOf2(r)}`);
  if (mv.length > 3) out.unshift(`จัดผัง ${mv.length} ห้อง`);
  else out.unshift(...mv);
  for (const f of fb.values()) if (!fa.has(f.id)) out.push(`เพิ่ม${f.name}`);
  else if (fa.get(f.id).name !== f.name) out.push(`ตั้งชื่อชั้นเป็น ${f.name}`);
  for (const f of fa.values()) if (!fb.has(f.id)) out.push(`ลบ${f.name}`);
  const w = b2.walls.length - a.walls.length;
  if (w) out.push(`${w > 0 ? "เพิ่ม" : "ลบ"}กำแพงป้องกัน ${Math.abs(w)} ช่อง`);
  if (mv.length <= 3) {
    const kinds = /* @__PURE__ */ new Set();
    for (const f of fb.values()) {
      const o2 = fa.get(f.id);
      if (!o2 || same(o2, f)) continue;
      const n = kinds.size;
      if (!same(o2.stairs, f.stairs)) kinds.add("บันได");
      else if (!same(o2.halls, f.halls)) kinds.add("พื้น");
      else if (!same(o2.ht, f.ht)) kinds.add("ลายพื้น");
      const pa = ids2(o2.art || []), pb = ids2(f.art || []);
      for (const id of /* @__PURE__ */ new Set([...pa.keys(), ...pb.keys()])) {
        const x = pa.get(id), y = pb.get(id);
        if (same(x, y)) continue;
        const z = y || x;
        kinds.add(z.k === "r" ? "หลังคา" : z.k === "c" || z.k === "g" ? "ภูมิประเทศ" : isOpen(z) ? "ประตูหรือหน้าต่าง" : z.k === "s" ? "ของตกแต่ง" : z.k === "t" ? "ข้อความ" : "ผนัง");
      }
      if (!same(o2.up || [], f.up || [])) kinds.add("ห้องที่เห็นจากชั้นบน");
      if (!same(o2.fr, f.fr)) kinds.add("ขนาดแผ่นผัง");
      if (kinds.size > n) at = at || f.id;
    }
    if (kinds.size && !mv.length) out.push(`แก้${[...kinds].slice(0, 3).join(", ")}`);
  }
  return { t: out.slice(0, 3).join(" · ") + (out.length > 3 ? ` และอีก ${out.length - 3} อย่าง` : ""), r: hit.slice(0, 40), f: at };
}
var num2 = (v, a, b2) => Number.isFinite(v) ? Math.max(a, Math.min(b2, Math.round(v * 100) / 100)) : null;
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
    const L3 = this.m.feed, l = L3.at(-1), now = Date.now();
    if (l && l.mid === mid && l.t === c.t && now - l.ts < 6e4) l.ts = now;
    else L3.push({ mid, n: a.n, t: c.t, r: c.r, f: c.f, ts: now });
    this.m.feed = L3.slice(-FEED);
    return this.m.feed.at(-1);
  }
  async fetch(req) {
    const [, , id, act] = new URL(req.url).pathname.split("/");
    if (act === "live") {
      const [a, b2] = Object.values(new WebSocketPair());
      this.s.acceptWebSocket(b2);
      b2.serializeAttachment({ id });
      return new Response(null, { status: 101, webSocket: a });
    }
    const W2 = this.s.getWebSockets();
    if (!W2.length) return new Response("0");
    return this.line(async () => {
      const doc = await this.sync(id);
      if (!doc) {
        this.say({ t: "gone" });
        W2.forEach((w) => {
          try {
            w.close(4004, "gone");
          } catch {
          }
        });
        return new Response("gone");
      }
      for (const w of W2) {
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
4. โหมด **ภูมิประเทศ** กด **สุ่มให้** เพื่อวาดป่า แม่น้ำ ภูเขา หรือถนนรอบฐาน เริ่มจากลักษณะที่ดินของที่ตั้ง
-# จัดใหม่จะแทนห้องและของตกแต่งที่วางไว้เดิม กดเลิกทำเพื่อย้อนกลับได้

**วาดเอง**
- **ห้อง** กดวางให้เว็บหาที่ให้ หรือเลือกห้องแล้วลากบนผัง 1 ช่อง = 5 ฟุต ขนาดไม่เกินที่ห้องนั้นมีได้
- **พื้น** ปูไม้ หิน พรม และอีกหลายลายได้ทุกที่ ไม่มีผนังติดมา พื้นนอกบ้านมองเห็นจากชั้นบนด้วย แตะ Basic Facility เพื่อเปลี่ยนลายพื้นห้อง
- **ผนัง** ลากเอง หรือกด **ล้อมผนังรอบบ้านชั้นนี้**
- **ประตู/หน้าต่าง** เลือกแบบและขนาดก่อน แล้วเลื่อนไปใกล้ผนัง จะดูดเข้าขอบเอง
- **บันได** วางครั้งเดียวเชื่อมสองชั้น บันไดตกแต่งอยู่ในของตกแต่ง หมวดบันได
- **หลังคา** ลากคลุมเอง หรือกดให้เว็บคลุมทั้งชั้น มีหลังคากระจกด้วย ดูแบบโปร่ง ทึบ หรือซ่อนได้
- **ของตกแต่ง** กว่า 250 ชิ้น ฟรีทั้งหมด ค้นชื่อได้ วางตรงไหนก็ได้ กด R เพื่อหมุน
- เพิ่มชั้นบนหรือชั้นใต้ดินได้จากปุ่มข้างชื่อชั้น / **ชั้นลอย** แตะห้องชั้นล่าง แล้วติ๊ก **ชั้นบนมองลงมาเห็นห้องนี้**

**กำแพงป้องกัน** อยู่ในโหมดผนัง เป็นกำแพงตามกฎ ช่องละ 250 GP และ 10 วัน ผนังบ้านทั่วไปในโหมดเดียวกันฟรี

**ปุ่มช่วย** Ctrl+Z เลิกทำ / เลข 1-9 และ 0 เปลี่ยนโหมด / กด Space ค้างแล้วขยับเมาส์เพื่อเลื่อน / ล้อเมาส์หรือสองนิ้วเพื่อซูม / คลิกขวาเปิดเมนู / ลูกศรขยับสิ่งที่เลือก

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
- **สั่ง Order ห้องของเพื่อนได้ทุกห้อง** ห้องละ 1 Order ต่อ 1 turn ของคุณ จ่าย DT กับ GP เอง ใช้ Level ของคุณ และของที่ได้เป็นของคุณ เพื่อนยังสั่งห้องเดียวกันใน turn ของเขาได้ ไม่ต้องรอกัน
- รายละเอียดห้องและกำแพงป้องกันแก้หรือรื้อได้เฉพาะของตัวเอง
- สั่งห้องผีสิงของเพื่อนแล้วเกิดเหตุการณ์ ผลจะเกิดกับห้องของเจ้าของห้อง และเจ้าของห้องเป็นคนเลือกถ้าผลให้เลือกห้อง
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
var cut = (s2, n) => s2.length > n ? s2.slice(0, n - 1).replace(/[\ud800-\udbff]$/, "") + "…" : s2;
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
    throw Object.assign(new Error(`Discord ${r.status} ${j.code || ""} ${j.message || ""}`), { status: r.status, gone: r.status === 404 || [10003, 10008].includes(j.code) });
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
  const P2 = { ...doc.post }, look = JSON.stringify([cut(doc.name, 95), tagsOf(env, doc)]), sent = [], link = env.SITE_URL + "#/b/" + id;
  let err = null;
  try {
    if (files) {
      const payload = headPayload(doc, link, files);
      for (let i = 0; i < 3; i++) try {
        if (P2.thread && P2.msg) await hook(env, "PATCH", "/messages/" + P2.msg, { thread_id: P2.thread }, payload, files);
        else if (P2.thread) P2.msg = (await hook(env, "POST", "", { wait: "true", thread_id: P2.thread }, payload, files)).id;
        else {
          const r = await hook(env, "POST", "", { wait: "true" }, { ...payload, thread_name: cut(doc.name, 95), ...tagsOf(env, doc).length ? { applied_tags: tagsOf(env, doc) } : {} }, files);
          P2.thread = r.channel_id;
          P2.msg = r.id;
          P2.face = look;
        }
        P2.v = doc.pv || 0;
        break;
      } catch (e) {
        if (e.status === 400 && payload.embeds[0].thumbnail) {
          delete payload.embeds[0].thumbnail;
          continue;
        }
        if (!e.gone || i > 1 || !P2.thread) throw e;
        P2.thread = P2.msg = "";
        P2.guide = [];
      }
    }
    if (P2.thread) for (const l of doc.log.filter((x) => !x.sent).sort((a, b2) => a.ts - b2.ts).slice(0, 10)) {
      await hook(env, "POST", "", { wait: "true", thread_id: P2.thread }, logPayload(doc, l));
      sent.push(l.id);
    }
    if (P2.thread && !P2.guide?.length && P2.face !== look && await retag(env, P2.thread, { name: cut(doc.name, 95), applied_tags: tagsOf(env, doc) })) P2.face = look;
  } catch (e) {
    err = e;
    console.error(e.message);
  }
  await save((d) => {
    d.post = { thread: P2.thread || "", msg: P2.msg || "", v: P2.v || 0, face: P2.face || "", lock: 0, ...P2.guide?.length ? { guide: P2.guide } : {} };
    if (P2.thread) d.thread = `https://discord.com/channels/${env.GUILD_ID}/${P2.thread}`;
    for (const l of d.log) if (sent.includes(l.id)) l.sent = 1;
  });
  return !err;
}
async function postGuide(env, P2, tags) {
  const L3 = [...GUIDE.map((g) => ({ embeds: [{ title: g.t, description: g.b, color: GOLD, ...g.img ? { image: { url: env.SITE_URL + g.img } } : {} }] })), { content: GUIDE_EXAMPLE }].map((x) => ({ ...x, allowed_mentions: { parse: [] } }));
  for (let i = 0; i < L3.length; i++) {
    if (P2.guide[i]) try {
      await hook(env, "PATCH", "/messages/" + P2.guide[i], { thread_id: P2.thread }, L3[i]);
      continue;
    } catch (e) {
      if (!e.gone || i) throw e;
      P2.thread = P2.msg = "";
      P2.guide = [];
    }
    if (P2.thread) P2.guide[i] = (await hook(env, "POST", "", { wait: "true", thread_id: P2.thread }, L3[i])).id;
    else {
      const r = await hook(env, "POST", "", { wait: "true" }, { ...L3[i], thread_name: GUIDE_TITLE, ...tags.length ? { applied_tags: tags } : {} });
      P2.thread = r.channel_id;
      P2.guide[0] = r.id;
    }
  }
}
async function goodbye(env, doc) {
  if (!doc.post || !doc.post.thread) return;
  if (env.DISCORD_WEBHOOK) await hook(env, "POST", "", { thread_id: doc.post.thread }, { content: "🏚️ Bastion นี้ถูกลบออกจากเว็บแล้ว", allowed_mentions: { parse: [] } }).catch((e) => console.error(e.message));
  if (env.TAG_ABANDONED) await retag(env, doc.post.thread, { applied_tags: [env.TAG_ABANDONED] }).catch((e) => console.error(e.message));
}

// js/sample.js
var sample_default = { "ver": 3, "doc": { "id": "sampleelm", "name": "Holloway House", "place": "elmshade-wood", "location": "Elmshade Wood (ป่าเอล์มเชด)", "kind": "land", "tagline": "บ้านไม้สองชั้นริมลำธาร มีโรงงานช่าง ห้องสมุด และเรือนกระจก", "story": "Maren Holloway (มาเรน ฮอลโลเวย์) เจอบ้านหลังนี้ตอนหาที่หลบฝนระหว่างทางกลับจากภารกิจ เดิมเป็นที่พักของหัวหน้าคนงานตัดไม้จาก Elmsgate (เอล์มสเกต) แต่ไม่มีใครอยู่มาหลายปี หลังคารั่วและครัวใช้ไม่ได้ ส่วนโครงบ้านยังดีอยู่ Maren จึงขอให้ The Halcyon Society ช่วยเรื่องที่ดิน แล้วซ่อมมาทีละห้อง\n\nจากถนนข้ามสะพานมาก็ถึงประตูหน้า เข้าโถงแล้วห้องรับแขกอยู่ซ้ายมือ ห้องสมุดอยู่ขวามือ ด้านหลังเป็นโรงงานช่าง ห้องอาหาร และครัว สุดทางเดินเปิดไปเรือนกระจกได้ ส่วนแปลงสมุนไพรอยู่ข้างบ้านทางตะวันตก ล้อมรั้วไว้เพราะกวางชอบมากิน\n\nชั้นบนมีห้องนอนสองห้องกับมุมอ่านหนังสือ และมีระเบียงอยู่เหนือประตูหน้า\n\nตอนขุดห้องเก็บของใต้ดิน คนงานเจอโพรงถ้ำที่มีแอ่งน้ำ ปลายโพรงมีทางขึ้นไปโผล่ในป่าหลังบ้าน Maren เก็บไว้เป็นทางออกสำรอง เดือนก่อนมีรอยเท้าเด็กอยู่ริมแอ่งน้ำ ตอนนี้ยังหาไม่ได้ว่าเป็นของใคร", "images": [], "hauntedStart": false, "founder": "ishxncagje", "members": [{ "id": "ishxncagje", "uid": "1", "dname": "ผู้เล่น A", "avatar": "", "folk": [{ "id": "smp0292", "name": "Old Wick", "role": "แขกประจำ", "note": "นักเล่าเรื่องจาก Elmsgate แวะมาพักเดือนละครั้ง", "img": "" }], "cid": "demo10", "char": "Maren Holloway", "level": 9, "freeLevel": 9, "freeUsed": 45, "freeDone": true, "last": [{ "sid": "smp0276", "i": 0, "v": { "item": "Longbow", "price": 50 } }, { "sid": "smp0276", "i": 0, "v": { "item": "Studded Leather Armor", "price": 45 } }, { "sid": "smp0282", "i": 0, "v": {} }, { "sid": "smp0282", "i": 0, "v": {} }, { "sid": "smp0280", "i": 0, "v": {} }, { "sid": "smp0278", "i": 0, "v": { "topic": "ประวัติของ Elmshade Wood" } }] }], "invite": "75ueqieu4cae6hpb", "floors": [{ "id": "smpbase1", "name": "ใต้ดิน 1", "halls": ["5,1", "6,1", "7,1", "8,1", "9,1", "10,1", "11,1"], "stairs": ["11,2,s", "11,3,s"], "doors": [], "art": [{ "id": "smp0253", "k": "s", "p": [-20, 60], "m": "mushroom", "w": 10, "r": 0, "o": 1 }, { "id": "smp0254", "k": "s", "p": [-14, 46], "m": "mushroom", "w": 7, "r": 0, "o": 1 }, { "id": "smp0255", "k": "s", "p": [-46, 2], "m": "mushroom", "w": 9, "r": 0, "o": 1 }, { "id": "smp0256", "k": "s", "p": [-80, 46], "m": "mushroom", "w": 8, "r": 0, "o": 1 }, { "id": "smp0257", "k": "s", "p": [-20, 6], "m": "stalag", "w": 12, "r": 0, "o": 1 }, { "id": "smp0258", "k": "s", "p": [-72, 62], "m": "stalag", "w": 10, "r": 0, "o": 1 }, { "id": "smp0259", "k": "s", "p": [-81, 20], "m": "crystal", "w": 12, "r": 0, "o": 1 }, { "id": "smp0260", "k": "s", "p": [-90, -14], "m": "crystal", "w": 8, "r": 0, "o": 1 }, { "id": "smp0261", "k": "s", "p": [-58, 46], "m": "lily", "w": 8, "r": 0, "o": 1 }, { "id": "smp0262", "k": "s", "p": [42, 16], "m": "beam", "w": 18, "r": 90, "o": 1 }, { "id": "smp0263", "k": "s", "p": [4, 35], "m": "beam", "w": 18, "r": 60, "o": 1 }, { "id": "smp0264", "k": "s", "p": [-97, -52], "m": "ladder", "w": 11, "r": 0, "o": 1 }, { "id": "smp0265", "k": "s", "p": [65, 13], "m": "torch", "w": 6, "r": 0, "o": 1 }, { "id": "smp0266", "k": "s", "p": [100, 13], "m": "torch", "w": 6, "r": 0, "o": 1 }, { "id": "smp0267", "k": "s", "p": [85, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0268", "k": "s", "p": [95, 26], "m": "keg", "w": 9, "r": 0, "o": 1 }, { "id": "smp0269", "k": "s", "p": [85, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0270", "k": "s", "p": [94, 35], "m": "sack", "w": 8, "r": 0, "o": 1 }, { "id": "smp0271", "k": "t", "p": [-54, 33], "w": 6, "t": "แอ่งน้ำ", "o": 1 }, { "id": "smp0272", "k": "t", "p": [-74, -52], "w": 5, "t": "ทางขึ้นไปในป่า", "o": 1 }, { "id": "smp0289", "k": "c", "m": "cave", "p": [-10, -6, 1, -11, -5, 2, -10, -4, 1, -10, -3, 1, -10, -2, 2, -9, -1, 7, -9, 0, 8, -9, 1, 9, 2, 1, 4, -9, 2, 2, -4, 2, 4, 1, 2, 3, -9, 3, 1, -3, 3, 5, -9, 4, 2, -3, 4, 3, -8, 5, 1, -3, 5, 3, -8, 6, 3, -2, 6, 1, -6, 7, 1, -4, 7, 2], "o": 1 }, { "id": "smp0290", "k": "c", "m": "water", "p": [-7, 2, 3, -8, 3, 5, -7, 4, 4, -7, 5, 4], "o": 1 }, { "id": "smp0291", "k": "c", "m": "moss", "p": [-5, 6, 3, -5, 7, 1], "o": 1 }], "b": 1, "ht": ["5,1,stone", "6,1,stone", "7,1,stone", "8,1,stone", "9,1,stone", "10,1,stone", "11,1,stone"] }, { "id": "a3jzwntxuk", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8", "8,2", "9,2", "8,3", "9,3", "10,0", "11,0", "10,1", "11,1"], "stairs": ["11,2,s", "11,3,s", "10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0060", "k": "l", "p": [50, 103, 70, 103, 70, 122, 50, 122], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0061", "k": "l", "p": [50, 168, 70, 168, 70, 174, 50, 174], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0062", "k": "l", "p": [-35, 24, -1, 24, -1, 36, -35, 36], "m": "none", "f": "tdirt", "z": 1 }, { "id": "smp0047", "k": "l", "p": [43, 122, 77, 122, 77, 131, 43, 131], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0048", "k": "l", "p": [43, 159, 77, 159, 77, 168, 43, 168], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0049", "k": "l", "p": [48, 122, 72, 122, 72, 168, 48, 168], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0050", "k": "l", "p": [46, 121, 49, 121, 49, 169, 46, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0051", "k": "l", "p": [45, 120, 50, 120, 50, 124, 45, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0052", "k": "l", "p": [45, 135, 50, 135, 50, 139, 45, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0053", "k": "l", "p": [45, 151, 50, 151, 50, 155, 45, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0054", "k": "l", "p": [45, 166, 50, 166, 50, 170, 45, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0055", "k": "l", "p": [72, 121, 74, 121, 74, 169, 72, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0056", "k": "l", "p": [71, 120, 75, 120, 75, 124, 71, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0057", "k": "l", "p": [71, 135, 75, 135, 75, 139, 71, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0058", "k": "l", "p": [71, 151, 75, 151, 75, 155, 71, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0059", "k": "l", "p": [71, 166, 75, 166, 75, 170, 71, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0063", "k": "l", "p": [147, 109, 159, 109, 159, 132, 147, 132], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0064", "k": "s", "p": [174, 129], "m": "boat", "w": 26, "r": 4, "o": 0 }, { "id": "smp0065", "k": "s", "p": [153, 128], "m": "ropecoil", "w": 6, "r": 0, "o": 0 }, { "id": "smp0066", "k": "l", "p": [35, 90, 85, 90, 85, 103, 35, 103], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0067", "k": "s", "p": [60, 106], "m": "porchsteps", "w": 20, "r": 0, "o": 0 }, { "id": "smp0068", "k": "s", "p": [44, 95], "m": "bench", "w": 13, "r": 0, "o": 0 }, { "id": "smp0069", "k": "s", "p": [79, 96], "m": "plant", "w": 8, "r": 0, "o": 0 }, { "id": "smp0070", "k": "l", "p": [-35, 38, -35, 55, -85, 55, -85, 5, -35, 5, -35, 22], "m": "fence" }, { "id": "smp0071", "k": "s", "p": [-14, 9], "m": "lumber", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-15, -2], "m": "lumber", "w": 14, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-27, 15], "m": "stump", "w": 8, "r": 0, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-22, 47], "m": "wheelbarrow", "w": 11, "r": 60, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-16, 70], "m": "wagon", "w": 22, "r": 90, "o": 0 }, { "id": "smp0076", "k": "s", "p": [-54, 92], "m": "fire", "w": 12, "r": 0, "o": 0 }, { "id": "smp0077", "k": "s", "p": [-54, 77], "m": "log", "w": 16, "r": 0, "o": 0 }, { "id": "smp0078", "k": "s", "p": [-71, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-37, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0080", "k": "s", "p": [80, 112], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [96, 110], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [112, 107], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0083", "k": "s", "p": [128, 98], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0084", "k": "s", "p": [139, 101], "m": "bucket", "w": 5, "r": 0, "o": 0 }, { "id": "smp0085", "k": "s", "p": [186, 6], "m": "fruittree", "w": 18, "r": 239, "o": 0 }, { "id": "smp0086", "k": "s", "p": [210, 4], "m": "fruittree", "w": 18, "r": 137, "o": 0 }, { "id": "smp0087", "k": "s", "p": [188, 30], "m": "fruittree", "w": 18, "r": 278, "o": 0 }, { "id": "smp0088", "k": "s", "p": [212, 28], "m": "fruittree", "w": 18, "r": 351, "o": 0 }, { "id": "smp0089", "k": "s", "p": [186, 54], "m": "fruittree", "w": 18, "r": 18, "o": 0 }, { "id": "smp0090", "k": "s", "p": [210, 53], "m": "fruittree", "w": 18, "r": 150, "o": 0 }, { "id": "smp0091", "k": "s", "p": [199, 73], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0092", "k": "s", "p": [212, 74], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0093", "k": "s", "p": [199, 42], "m": "basket", "w": 7, "r": 0, "o": 0 }, { "id": "smp0094", "k": "s", "p": [143, -14], "m": "clothesline", "w": 24, "r": 0, "o": 0 }, { "id": "smp0095", "k": "s", "p": [143, 70], "m": "coop", "w": 15, "r": 0, "o": 0 }, { "id": "smp0096", "k": "s", "p": [182, 96], "m": "picnic", "w": 18, "r": 15, "o": 0 }, { "id": "smp0097", "k": "s", "p": [-55, 137], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0098", "k": "s", "p": [-15, 127], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0099", "k": "s", "p": [105, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0100", "k": "s", "p": [134, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0101", "k": "s", "p": [220, 117], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0102", "k": "s", "p": [15, 164], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0103", "k": "s", "p": [146, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0104", "k": "s", "p": [180, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0105", "k": "s", "p": [96, 165], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0106", "k": "s", "p": [12, 138], "m": "lily", "w": 8, "r": 0, "o": 0 }, { "id": "smp0107", "k": "s", "p": [22, 149], "m": "lily", "w": 8, "r": 70, "o": 0 }, { "id": "smp0108", "k": "s", "p": [102, 150], "m": "lily", "w": 8, "r": 140, "o": 0 }, { "id": "smp0109", "k": "s", "p": [215, 132], "m": "lily", "w": 8, "r": 210, "o": 0 }, { "id": "smp0110", "k": "s", "p": [-66, 138], "m": "rock", "w": 11, "r": 0, "o": 0 }, { "id": "smp0111", "k": "s", "p": [-47, 163], "m": "rock", "w": 10, "r": 80, "o": 0 }, { "id": "smp0112", "k": "s", "p": [30, 126], "m": "rock", "w": 8, "r": 160, "o": 0 }, { "id": "smp0113", "k": "s", "p": [90, 125], "m": "rock", "w": 7, "r": 240, "o": 0 }, { "id": "smp0114", "k": "s", "p": [205, 154], "m": "rock", "w": 11, "r": 320, "o": 0 }, { "id": "smp0115", "k": "s", "p": [137, 159], "m": "rock", "w": 9, "r": 359, "o": 0 }, { "id": "smp0116", "k": "s", "p": [-26, 166], "m": "rock", "w": 7, "r": 359, "o": 0 }, { "id": "smp0117", "k": "s", "p": [13, 97], "m": "flower", "w": 7, "r": 0, "o": 0 }, { "id": "smp0118", "k": "s", "p": [26, 96], "m": "bluebell", "w": 7, "r": 50, "o": 0 }, { "id": "smp0119", "k": "s", "p": [95, 96], "m": "flower", "w": 7, "r": 100, "o": 0 }, { "id": "smp0120", "k": "s", "p": [107, 96], "m": "bluebell", "w": 7, "r": 150, "o": 0 }, { "id": "smp0121", "k": "s", "p": [-106, 189], "m": "bush", "w": 11, "r": 0, "o": 0 }, { "id": "smp0122", "k": "s", "p": [-46, 192], "m": "tree", "w": 17, "r": 40, "o": 0 }, { "id": "smp0123", "k": "s", "p": [16, 193], "m": "tree", "w": 17, "r": 80, "o": 0 }, { "id": "smp0124", "k": "s", "p": [104, 192], "m": "bush", "w": 11, "r": 120, "o": 0 }, { "id": "smp0125", "k": "s", "p": [170, 191], "m": "tree", "w": 17, "r": 160, "o": 0 }, { "id": "smp0126", "k": "s", "p": [230, 192], "m": "tree", "w": 17, "r": 200, "o": 0 }, { "id": "smp0127", "k": "s", "p": [228, 160], "m": "bush", "w": 11, "r": 240, "o": 0 }, { "id": "smp0128", "k": "s", "p": [86, 166], "m": "sign", "w": 9, "r": 0, "o": 0 }, { "id": "smp0129", "k": "s", "p": [40, 170], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0130", "k": "s", "p": [40, 118], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0131", "k": "s", "p": [80, 119], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0132", "k": "t", "p": [20, -52], "w": 10, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0133", "k": "t", "p": [210, 181], "w": 8, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0134", "k": "t", "p": [-97, -38], "w": 6, "t": "ทางออกจากถ้ำ", "o": 0 }, { "id": "smp0135", "k": "s", "p": [-97, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-64, -44], "m": "pine", "w": 19, "r": 358, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-31, -47], "m": "pine", "w": 15, "r": 0, "o": 0 }, { "id": "smp0003", "k": "s", "p": [59, -51], "m": "tree", "w": 21, "r": 39, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-107, -3], "m": "pine", "w": 22, "r": 195, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-48, -31], "m": "tree", "w": 24, "r": 72, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-118, 14], "m": "pine", "w": 15, "r": 32, "o": 0 }, { "id": "smp0007", "k": "s", "p": [10, -41], "m": "autumn", "w": 24, "r": 123, "o": 0 }, { "id": "smp0008", "k": "s", "p": [201, -26], "m": "pine", "w": 21, "r": 76, "o": 0 }, { "id": "smp0009", "k": "s", "p": [205, -50], "m": "tree", "w": 17, "r": 248, "o": 0 }, { "id": "smp0010", "k": "s", "p": [110, -37], "m": "pine", "w": 17, "r": 18, "o": 0 }, { "id": "smp0011", "k": "s", "p": [238, -24], "m": "tree", "w": 15, "r": 231, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-101, 26], "m": "pine", "w": 16, "r": 135, "o": 0 }, { "id": "smp0013", "k": "s", "p": [237, -52], "m": "autumn", "w": 18, "r": 37, "o": 0 }, { "id": "smp0014", "k": "s", "p": [180, -41], "m": "tree", "w": 22, "r": 110, "o": 0 }, { "id": "smp0015", "k": "s", "p": [220, -43], "m": "tree", "w": 22, "r": 65, "o": 0 }, { "id": "smp0016", "k": "s", "p": [233, 22], "m": "tree", "w": 19, "r": 198, "o": 0 }, { "id": "smp0017", "k": "s", "p": [237, 39], "m": "tree", "w": 18, "r": 46, "o": 0 }, { "id": "smp0018", "k": "s", "p": [-113, 40], "m": "tree", "w": 20, "r": 294, "o": 0 }, { "id": "smp0019", "k": "s", "p": [-47, -53], "m": "pine", "w": 18, "r": 55, "o": 0 }, { "id": "smp0020", "k": "s", "p": [-20, -31], "m": "pine", "w": 19, "r": 145, "o": 0 }, { "id": "smp0021", "k": "s", "p": [-82, -54], "m": "pine", "w": 20, "r": 277, "o": 0 }, { "id": "smp0022", "k": "s", "p": [169, -57], "m": "pine", "w": 21, "r": 263, "o": 0 }, { "id": "smp0023", "k": "s", "p": [-112, -19], "m": "tree", "w": 17, "r": 165, "o": 0 }, { "id": "smp0024", "k": "s", "p": [150, -38], "m": "tree", "w": 19, "r": 295, "o": 0 }, { "id": "smp0025", "k": "s", "p": [83, -58], "m": "tree", "w": 19, "r": 156, "o": 0 }, { "id": "smp0026", "k": "s", "p": [221, -18], "m": "pine", "w": 23, "r": 296, "o": 0 }, { "id": "smp0027", "k": "s", "p": [169, -22], "m": "autumn", "w": 24, "r": 347, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-114, -48], "m": "autumn", "w": 17, "r": 140, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-18, -55], "m": "pine", "w": 20, "r": 291, "o": 0 }, { "id": "smp0030", "k": "s", "p": [146, -56], "m": "tree", "w": 17, "r": 118, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-111, 72], "m": "pine", "w": 17, "r": 354, "o": 0 }, { "id": "smp0032", "k": "s", "p": [238, 64], "m": "tree", "w": 16, "r": 164, "o": 0 }, { "id": "smp0033", "k": "s", "p": [94, -42], "m": "pine", "w": 18, "r": 64, "o": 0 }, { "id": "smp0034", "k": "s", "p": [235, -2], "m": "pine", "w": 19, "r": 13, "o": 0 }, { "id": "smp0035", "k": "s", "p": [127, -59], "m": "tree", "w": 16, "r": 302, "o": 0 }, { "id": "smp0036", "k": "s", "p": [123, -45], "m": "pine", "w": 16, "r": 7, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-78, -23], "m": "tree", "w": 18, "r": 222, "o": 0 }, { "id": "smp0038", "k": "s", "p": [237, 83], "m": "tree", "w": 20, "r": 142, "o": 0 }, { "id": "smp0039", "k": "s", "p": [106, -58], "m": "tree", "w": 15, "r": 290, "o": 0 }, { "id": "smp0040", "k": "s", "p": [78, -41], "m": "tree", "w": 17, "r": 314, "o": 0 }, { "id": "smp0041", "k": "s", "p": [-92, -19], "m": "autumn", "w": 16, "r": 122, "o": 0 }, { "id": "smp0042", "k": "s", "p": [134, -31], "m": "tree", "w": 19, "r": 254, "o": 0 }, { "id": "smp0043", "k": "s", "p": [28, -40], "m": "tree", "w": 17, "r": 241, "o": 0 }, { "id": "smp0044", "k": "s", "p": [220, -59], "m": "tree", "w": 16, "r": 341, "o": 0 }, { "id": "smp0045", "k": "s", "p": [-64, -59], "m": "tree", "w": 17, "r": 97, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-4, -30], "m": "autumn", "w": 16, "r": 210, "o": 0 }, { "id": "smp0136", "k": "l", "p": [120, 10, 160, 10, 160, 50, 120, 50], "m": "metal", "z": 1 }, { "id": "smp0137", "k": "l", "p": [0, 0, 120, 0, 120, 50, 110, 50, 110, 90, 10, 90, 10, 50, 0, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0138", "k": "s", "p": [60, 90], "m": "ddoor", "w": 20, "r": 180, "o": 1 }, { "id": "smp0139", "k": "s", "p": [0, 30], "m": "ddoor", "w": 20, "r": 270, "e": 1, "o": 1 }, { "id": "smp0140", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0141", "k": "s", "p": [60, 40], "m": "arch", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0142", "k": "s", "p": [80, 15], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0143", "k": "s", "p": [100, 15], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0144", "k": "s", "p": [110, 0], "m": "door", "w": 10, "r": 0, "o": 1 }, { "id": "smp0145", "k": "s", "p": [50, 75], "m": "arch", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0146", "k": "s", "p": [70, 75], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0147", "k": "s", "p": [120, 45], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0148", "k": "s", "p": [140, 50], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0149", "k": "s", "p": [20, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0150", "k": "s", "p": [60, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0151", "k": "s", "p": [90, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0152", "k": "s", "p": [30, 90], "m": "bay", "w": 20, "r": 180, "e": 1, "o": 1 }, { "id": "smp0153", "k": "s", "p": [90, 90], "m": "bay", "w": 20, "r": 180, "e": 1, "o": 1 }, { "id": "smp0154", "k": "s", "p": [10, 70], "m": "window", "w": 10, "r": 270, "e": 1, "o": 1 }, { "id": "smp0155", "k": "s", "p": [110, 75], "m": "window", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0156", "k": "s", "p": [140, 10], "m": "window", "w": 30, "r": 0, "e": 1, "o": 1 }, { "id": "smp0157", "k": "s", "p": [160, 30], "m": "window", "w": 30, "r": 90, "e": 1, "o": 1 }, { "id": "smp0158", "k": "s", "p": [10, 6], "m": "workbench", "w": 16, "r": 0, "o": 1 }, { "id": "smp0159", "k": "s", "p": [24, 5], "m": "toolbox", "w": 6, "r": 0, "o": 1 }, { "id": "smp0160", "k": "s", "p": [33, 8], "m": "loom", "w": 11, "r": 0, "o": 1 }, { "id": "smp0161", "k": "s", "p": [21, 21], "m": "table", "w": 15, "r": 0, "o": 1 }, { "id": "smp0162", "k": "s", "p": [35, 21], "m": "mannequin", "w": 7, "r": 0, "o": 1 }, { "id": "smp0163", "k": "s", "p": [35, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0164", "k": "s", "p": [6, 15], "m": "grindstone", "w": 7, "r": 0, "o": 1 }, { "id": "smp0165", "k": "s", "p": [49, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0166", "k": "s", "p": [60, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0167", "k": "s", "p": [71, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0168", "k": "s", "p": [60, 18], "m": "longtable", "w": 30, "r": 0, "o": 1 }, { "id": "smp0169", "k": "s", "p": [49, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0170", "k": "s", "p": [60, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0171", "k": "s", "p": [71, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0172", "k": "s", "p": [45, 35], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0173", "k": "s", "p": [76, 34], "m": "cupboard", "w": 9, "r": 90, "o": 1 }, { "id": "smp0174", "k": "s", "p": [86, 5], "m": "stove", "w": 9, "r": 0, "o": 1 }, { "id": "smp0175", "k": "s", "p": [95, 5], "m": "sink", "w": 8, "r": 0, "o": 1 }, { "id": "smp0176", "k": "s", "p": [90, 16], "m": "butcher", "w": 6, "r": 0, "o": 1 }, { "id": "smp0177", "k": "s", "p": [89, 24], "m": "bench", "w": 14, "r": 0, "o": 1 }, { "id": "smp0178", "k": "s", "p": [115, 6], "m": "icebox", "w": 8, "r": 0, "o": 1 }, { "id": "smp0179", "k": "s", "p": [105, 5], "m": "sack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0180", "k": "s", "p": [5, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0181", "k": "s", "p": [60, 72], "m": "runner", "w": 28, "r": 90, "o": 1 }, { "id": "smp0182", "k": "s", "p": [55, 54], "m": "coatrack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0183", "k": "s", "p": [66, 54], "m": "clock", "w": 7, "r": 0, "o": 1 }, { "id": "smp0184", "k": "s", "p": [30, 69], "m": "rug", "w": 22, "r": 0, "o": 1 }, { "id": "smp0185", "k": "s", "p": [30, 55], "m": "fireplace", "w": 16, "r": 0, "o": 1 }, { "id": "smp0186", "k": "s", "p": [30, 81], "m": "sofa", "w": 17, "r": 180, "o": 1 }, { "id": "smp0187", "k": "s", "p": [30, 70], "m": "coffee", "w": 10, "r": 0, "o": 1 }, { "id": "smp0188", "k": "s", "p": [17, 62], "m": "armchair", "w": 9, "r": 300, "o": 1 }, { "id": "smp0189", "k": "s", "p": [43, 62], "m": "armchair", "w": 9, "r": 60, "o": 1 }, { "id": "smp0190", "k": "s", "p": [15, 84], "m": "gramophone", "w": 7, "r": 0, "o": 1 }, { "id": "smp0191", "k": "s", "p": [80, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0192", "k": "s", "p": [97, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0193", "k": "s", "p": [106, 63], "m": "shelf", "w": 14, "r": 90, "o": 1 }, { "id": "smp0194", "k": "s", "p": [90, 74], "m": "rugblue", "w": 22, "r": 0, "o": 1 }, { "id": "smp0195", "k": "s", "p": [90, 71], "m": "desk", "w": 14, "r": 0, "o": 1 }, { "id": "smp0196", "k": "s", "p": [90, 78], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0197", "k": "s", "p": [105, 85], "m": "globe", "w": 7, "r": 0, "o": 1 }, { "id": "smp0198", "k": "s", "p": [75, 64], "m": "books", "w": 6, "r": 0, "o": 1 }, { "id": "smp0199", "k": "s", "p": [75, 85], "m": "lamp", "w": 6, "r": 0, "o": 1 }, { "id": "smp0200", "k": "s", "p": [132, 16], "m": "flowerbed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0201", "k": "s", "p": [150, 16], "m": "veggie", "w": 15, "r": 0, "o": 1 }, { "id": "smp0202", "k": "s", "p": [140, 30], "m": "fruittree", "w": 15, "r": 0, "o": 1 }, { "id": "smp0203", "k": "s", "p": [155, 30], "m": "fern", "w": 8, "r": 0, "o": 1 }, { "id": "smp0204", "k": "s", "p": [125, 29], "m": "fern", "w": 8, "r": 0, "o": 1 }, { "id": "smp0205", "k": "s", "p": [151, 44], "m": "flowerbed", "w": 14, "r": 0, "o": 1 }, { "id": "smp0206", "k": "s", "p": [126, 37], "m": "wateringcan", "w": 5, "r": 0, "o": 1 }, { "id": "smp0207", "k": "s", "p": [-70, 17], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0208", "k": "s", "p": [-50, 17], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0209", "k": "s", "p": [-70, 30], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0210", "k": "s", "p": [-50, 30], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0211", "k": "s", "p": [-70, 43], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0212", "k": "s", "p": [-50, 43], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0213", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [-3, -3, 40, 53] }, { "id": "smp0214", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [7, 50, 50, 94] }, { "id": "smp0215", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [70, 50, 113, 94] }, { "id": "smp0216", "k": "r", "m": "shingle", "y": "shed", "r": 0, "p": [34, 88, 86, 105] }, { "id": "smp0217", "k": "r", "m": "glass", "y": "gable", "r": 90, "p": [119, 9, 161, 51] }, { "id": "smp0293", "k": "c", "m": "grass", "p": [1, -4, 10, -4, -3, 20, -8, -2, 30, -10, -1, 33, -10, 0, 33, -10, 1, 33, -10, 2, 33, -11, 3, 34, -11, 4, 34, -11, 5, 34, -11, 6, 34, -11, 7, 34, -12, 8, 35, -12, 9, 37, -12, 10, 37, -12, 11, 37, -13, 12, 27, -13, 13, 8, 14, 15, 11, -5, 16, 30, -13, 19, 38], "o": 0 }, { "id": "smp0294", "k": "c", "m": "forest", "p": [-13, -7, 38, -13, -6, 38, -13, -5, 38, -13, -4, 14, 11, -4, 14, -13, -3, 9, 16, -3, 9, -13, -2, 5, 22, -2, 3, -13, -1, 3, 23, -1, 2, -13, 0, 3, 23, 0, 2, -13, 1, 3, 23, 1, 2, -13, 2, 3, 23, 2, 2, -13, 3, 2, 23, 3, 2, -13, 4, 2, 23, 4, 2, -13, 5, 2, 23, 5, 2, -13, 6, 2, 23, 6, 2, -13, 7, 2, 23, 7, 2, -13, 8, 1, 23, 8, 2, -13, 9, 1, -13, 10, 1, -13, 11, 1], "o": 0 }, { "id": "smp0295", "k": "c", "m": "road", "p": [-13, 17, 38, -13, 18, 38], "o": 0 }, { "id": "smp0296", "k": "c", "m": "water", "p": [14, 12, 11, -5, 13, 30, -13, 14, 38, -13, 15, 27, -13, 16, 8], "o": 0 }], "fr": [-13, -7, 25, 20], "ht": ["0,4,wood", "1,4,wood", "2,4,wood", "3,4,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "5,5,wood", "6,5,wood", "5,6,wood", "6,6,wood", "5,7,wood", "6,7,wood", "5,8,wood", "6,8,wood", "8,2,wood", "9,2,wood", "8,3,wood", "9,3,wood", "10,0,stone", "11,0,stone", "10,1,stone", "11,1,stone"] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": ["8,0", "9,0", "10,0", "11,0", "8,1", "9,1", "10,1", "11,1", "4,2", "5,2", "6,2", "7,2", "8,2", "9,2", "4,3", "5,3", "6,3", "7,3", "8,3", "9,3", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "11,2", "11,3", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8"], "stairs": ["10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0218", "k": "l", "p": [40, 0, 120, 0, 120, 50, 40, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0219", "k": "l", "p": [50, 50, 50, 87, 70, 87, 70, 50], "m": "fence" }, { "id": "smp0220", "k": "s", "p": [55, 20], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0221", "k": "s", "p": [75, 20], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0222", "k": "s", "p": [60, 50], "m": "slide", "w": 20, "r": 180, "o": 1 }, { "id": "smp0223", "k": "s", "p": [50, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0224", "k": "s", "p": [70, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0225", "k": "s", "p": [90, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0226", "k": "s", "p": [40, 35], "m": "window", "w": 10, "r": 270, "o": 1 }, { "id": "smp0227", "k": "s", "p": [95, 50], "m": "window", "w": 20, "r": 180, "o": 1 }, { "id": "smp0228", "k": "s", "p": [120, 10], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0229", "k": "s", "p": [49, 10], "m": "bed", "w": 15, "r": 0, "o": 1 }, { "id": "smp0230", "k": "s", "p": [57, 4], "m": "nightstand", "w": 5, "r": 0, "o": 1 }, { "id": "smp0231", "k": "s", "p": [66, 10], "m": "single", "w": 15, "r": 0, "o": 1 }, { "id": "smp0232", "k": "s", "p": [76, 5], "m": "chest", "w": 7, "r": 0, "o": 1 }, { "id": "smp0233", "k": "s", "p": [89, 5], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0234", "k": "s", "p": [113, 5], "m": "dresser", "w": 10, "r": 0, "o": 1 }, { "id": "smp0235", "k": "s", "p": [46, 34], "m": "desk", "w": 13, "r": 270, "o": 1 }, { "id": "smp0236", "k": "s", "p": [53, 34], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0237", "k": "s", "p": [45, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0238", "k": "s", "p": [82, 35], "m": "rugcircle", "w": 22, "r": 0, "o": 1 }, { "id": "smp0239", "k": "s", "p": [75, 35], "m": "armchair", "w": 9, "r": 270, "o": 1 }, { "id": "smp0240", "k": "s", "p": [89, 35], "m": "armchair", "w": 9, "r": 90, "o": 1 }, { "id": "smp0241", "k": "s", "p": [82, 35], "m": "tea", "w": 6, "r": 0, "o": 1 }, { "id": "smp0242", "k": "s", "p": [90, 24], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0243", "k": "s", "p": [56, 73], "m": "telescope", "w": 10, "r": 0, "o": 1 }, { "id": "smp0244", "k": "s", "p": [64, 74], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0245", "k": "s", "p": [66, 55], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0246", "k": "r", "m": "slate", "y": "hip", "r": 0, "p": [37, -3, 123, 53] }, { "id": "smp0247", "k": "s", "p": [108, 12], "m": "stack", "w": 9, "r": 0, "o": 1 }], "ht": ["8,0,wood", "9,0,wood", "10,0,wood", "11,0,wood", "8,1,wood", "9,1,wood", "10,1,wood", "11,1,wood", "4,2,wood", "5,2,wood", "6,2,wood", "7,2,wood", "8,2,wood", "9,2,wood", "4,3,wood", "5,3,wood", "6,3,wood", "7,3,wood", "8,3,wood", "9,3,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "11,2,wood", "11,3,wood", "5,5,dark", "6,5,dark", "5,6,dark", "6,6,dark", "5,7,dark", "6,7,dark", "5,8,dark", "6,8,dark"] }], "basics": [{ "born": 17946612e5, "id": "smp0283", "o": "ishxncagje", "type": "dining", "name": "", "size": "roomy", "free": "roomy", "note": "โต๊ะยาวนั่งได้หกคน", "f": "a3jzwntxuk", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"], "tx": "parquet" }, { "born": 17977716e5, "id": "smp0284", "o": "ishxncagje", "type": "kitchen", "name": "", "size": "cramped", "free": "", "note": "", "f": "a3jzwntxuk", "cells": ["8,0", "9,0", "8,1", "9,1"], "tx": "stone" }, { "born": 17977716e5, "id": "smp0285", "o": "ishxncagje", "type": "parlor", "name": "", "size": "roomy", "free": "", "note": "เตาผิงเป็นของเดิมที่มากับบ้าน", "f": "a3jzwntxuk", "cells": ["1,5", "2,5", "3,5", "4,5", "1,6", "2,6", "3,6", "4,6", "1,7", "2,7", "3,7", "4,7", "1,8", "2,8", "3,8", "4,8"], "tx": "dark" }, { "born": 17946612e5, "id": "smp0286", "o": "ishxncagje", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "free": "cramped", "note": "", "f": "smpfloor2", "cells": ["4,0", "5,0", "4,1", "5,1"], "tx": "dark" }, { "born": 17977716e5, "id": "smp0287", "o": "ishxncagje", "type": "bedroom", "name": "ห้องรับรอง", "size": "cramped", "free": "", "note": "", "f": "smpfloor2", "cells": ["6,0", "7,0", "6,1", "7,1"], "tx": "dark" }, { "born": 17977716e5, "id": "smp0288", "o": "ishxncagje", "type": "storage", "name": "ห้องเก็บของ", "size": "cramped", "free": "", "note": "", "f": "smpbase1", "cells": ["8,2", "9,2", "8,3", "9,3"], "tx": "stone" }], "specials": [{ "id": "smp0276", "o": "ishxncagje", "key": "workshop", "vast": false, "name": "", "opt": ["Carpenter's Tools", "Woodcarver's Tools", "Leatherworker's Tools", "Weaver's Tools", "Tinker's Tools", "Glassblower's Tools"], "crew": [{ "id": "smp0273", "name": "Bram", "role": "หัวหน้าช่าง", "note": "เคยอยู่ทีมตัดไม้ที่ใช้บ้านหลังนี้ งานซ่อมบ้านทั้งหมดก็เป็นฝีมือ Bram", "img": "" }, { "id": "smp0274", "name": "Odette", "role": "ช่างหนัง", "note": "ทำเกราะหนัง กระเป๋า และรองเท้า", "img": "" }, { "id": "smp0275", "name": "Finch", "role": "ลูกมือ", "note": "มาฝึกงานกับ Bram ได้ครึ่งปี", "img": "" }], "note": "ประตูฝั่งตะวันตกเปิดออกไปลานกองไม้", "haunted": false, "roll": "", "f": "a3jzwntxuk", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"], "born": 17946612e5 }, { "id": "smp0278", "o": "ishxncagje", "key": "library", "vast": false, "name": "", "opt": [], "crew": [{ "id": "smp0277", "name": "Isolde", "role": "บรรณารักษ์", "note": "ใครยืมหนังสือไปต้องลงชื่อกับ Isolde ก่อน", "img": "" }], "note": "ส่วนใหญ่เป็นหนังสือเรื่องพืชและสัตว์ในป่า", "haunted": false, "roll": "", "f": "a3jzwntxuk", "cells": ["7,5", "8,5", "9,5", "10,5", "7,6", "8,6", "9,6", "10,6", "7,7", "8,7", "9,7", "10,7", "7,8", "8,8", "9,8", "10,8"], "born": 17946612e5 }, { "id": "smp0280", "o": "ishxncagje", "key": "greenhouse", "vast": false, "name": "", "opt": [], "crew": [{ "id": "smp0279", "name": "Tansy", "role": "คนดูแลเรือนกระจก", "note": "เก็บผลไม้จากต้นกลางห้องให้ทุกเช้า", "img": "" }], "note": "เข้าได้จากสุดทางเดินชั้น 1", "haunted": false, "roll": "", "f": "a3jzwntxuk", "cells": ["12,1", "13,1", "14,1", "15,1", "12,2", "13,2", "14,2", "15,2", "12,3", "13,3", "14,3", "15,3", "12,4", "13,4", "14,4", "15,4"], "born": 17964756e5 }, { "id": "smp0282", "o": "ishxncagje", "key": "garden", "vast": false, "name": "แปลงสมุนไพร", "opt": ["สมุนไพร"], "crew": [{ "id": "smp0281", "name": "Tobin", "role": "คนสวน", "note": "ปลูกสมุนไพรและคอยซ่อมรั้วที่กวางพัง", "img": "" }], "note": "ทางเข้ารั้วอยู่ฝั่งเดียวกับ Workshop", "haunted": false, "roll": "", "f": "a3jzwntxuk", "cells": ["-8,1", "-7,1", "-6,1", "-5,1", "-8,2", "-7,2", "-6,2", "-5,2", "-8,3", "-7,3", "-6,3", "-5,3", "-8,4", "-7,4", "-6,4", "-5,4"], "born": 17964756e5 }], "walls": [], "defenders": [], "log": [{ "id": "smpbuild1", "o": "ishxncagje", "ts": 17977716e5, "dt": 0, "gp": 2500, "free": 45, "rooms": { "smp0284": { "n": "Kitchen", "l": [3], "t": 0, "g": 500 }, "smp0285": { "n": "Parlor", "l": [4], "t": 0, "g": 1e3 }, "smp0287": { "n": "ห้องรับรอง", "l": [5], "t": 0, "g": 500 }, "smp0288": { "n": "ห้องเก็บของ", "l": [6], "t": 0, "g": 500 } }, "kind": "build", "text": "🔨 **ก่อสร้าง: Holloway House**\nMaren Holloway (Level 9)\n\n- สร้าง Kitchen (Cramped): 500 GP, 20 วัน\n- สร้าง Parlor (Roomy): 1,000 GP, 45 วัน\n- สร้าง ห้องรับรอง (Cramped): 500 GP, 20 วัน\n- สร้าง ห้องเก็บของ (Cramped): 500 GP, 20 วัน\n\n-# Basic Facility สร้างพร้อมกัน นับเวลาตามห้องที่นานที่สุด รวม 45 วัน\nจ่าย **2,500 GP** / ใช้ **0 DT** (ใช้เวลาก่อสร้างฟรี 45 วัน)" }, { "id": "smpturn1", "o": "ishxncagje", "ts": 1797948e6, "dt": 14, "gp": 47, "free": 0, "kind": "turn", "text": "🏡 **Bastion turn: Holloway House**\nMaren Holloway (Level 9)\n\nใช้ 2 turn = **14 DT** / จ่าย **47 GP**\n\n**Workshop** Craft: อุปกรณ์ (Longbow, ราคาของ (GP): 50)\n-# 1 turn · จ่าย 25 GP\n**Workshop** Craft: อุปกรณ์ (Studded Leather Armor, ราคาของ (GP): 45)\n-# 1 turn · จ่าย 22 GP\n**แปลงสมุนไพร** Harvest: เก็บผลผลิต\n-# 1 turn · สมุนไพร: สมุนไพรพอทำ Healer's Kit 10 ชุด หรือ Potion of Healing 1 ขวด\n**แปลงสมุนไพร** Harvest: เก็บผลผลิต\n-# 1 turn · สมุนไพร: สมุนไพรพอทำ Healer's Kit 10 ชุด หรือ Potion of Healing 1 ขวด\n**Greenhouse** Harvest: สมุนไพรรักษา\n-# 1 turn\n**Library** Research: ค้นคว้าหัวข้อ (หัวข้อ: ประวัติของ Elmshade Wood)\n-# 1 turn · รอ DM", "rooms": { "smp0276": { "n": "Workshop", "l": [5, 6, 7, 8], "t": 2, "g": 47 }, "smp0282": { "n": "แปลงสมุนไพร", "l": [9, 10, 11, 12], "t": 2, "g": 0 }, "smp0280": { "n": "Greenhouse", "l": [13, 14], "t": 1, "g": 0 }, "smp0278": { "n": "Library", "l": [15, 16], "t": 1, "g": 0 } } }], "revs": { "floors": 1, "m:ishxncagje": 2 }, "pv": 2, "thread": "", "post": {}, "created": 17946612e5, "updated": 1797948e6 }, "growth": [{ "n": 1, "ts": 17946612e5, "meta": { "fr": [-13, -7, 25, 20], "fl": 2, "lv": [["Maren Holloway", 5]], "wall": 0, "rooms": [["smp0276", "Workshop", "roomy", 16], ["smp0278", "Library", "roomy", 16], ["smp0283", "Dining Room", "roomy", 16], ["smp0286", "ห้อง Maren", "cramped", 4]] }, "data": { "kind": "land", "floors": [{ "id": "a3jzwntxuk", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8", "8,2", "9,2", "8,3", "9,3", "10,0", "11,0", "10,1", "11,1"], "stairs": ["10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0060", "k": "l", "p": [50, 103, 70, 103, 70, 122, 50, 122], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0061", "k": "l", "p": [50, 168, 70, 168, 70, 174, 50, 174], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0062", "k": "l", "p": [-35, 24, -1, 24, -1, 36, -35, 36], "m": "none", "f": "tdirt", "z": 1 }, { "id": "smp0047", "k": "l", "p": [43, 122, 77, 122, 77, 131, 43, 131], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0048", "k": "l", "p": [43, 159, 77, 159, 77, 168, 43, 168], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0049", "k": "l", "p": [48, 122, 72, 122, 72, 168, 48, 168], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0050", "k": "l", "p": [46, 121, 49, 121, 49, 169, 46, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0051", "k": "l", "p": [45, 120, 50, 120, 50, 124, 45, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0052", "k": "l", "p": [45, 135, 50, 135, 50, 139, 45, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0053", "k": "l", "p": [45, 151, 50, 151, 50, 155, 45, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0054", "k": "l", "p": [45, 166, 50, 166, 50, 170, 45, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0055", "k": "l", "p": [72, 121, 74, 121, 74, 169, 72, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0056", "k": "l", "p": [71, 120, 75, 120, 75, 124, 71, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0057", "k": "l", "p": [71, 135, 75, 135, 75, 139, 71, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0058", "k": "l", "p": [71, 151, 75, 151, 75, 155, 71, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0059", "k": "l", "p": [71, 166, 75, 166, 75, 170, 71, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0063", "k": "l", "p": [147, 109, 159, 109, 159, 132, 147, 132], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0064", "k": "s", "p": [174, 129], "m": "boat", "w": 26, "r": 4, "o": 0 }, { "id": "smp0065", "k": "s", "p": [153, 128], "m": "ropecoil", "w": 6, "r": 0, "o": 0 }, { "id": "smp0066", "k": "l", "p": [35, 90, 85, 90, 85, 103, 35, 103], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0067", "k": "s", "p": [60, 106], "m": "porchsteps", "w": 20, "r": 0, "o": 0 }, { "id": "smp0068", "k": "s", "p": [44, 95], "m": "bench", "w": 13, "r": 0, "o": 0 }, { "id": "smp0069", "k": "s", "p": [79, 96], "m": "plant", "w": 8, "r": 0, "o": 0 }, { "id": "smp0071", "k": "s", "p": [-14, 9], "m": "lumber", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-15, -2], "m": "lumber", "w": 14, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-27, 15], "m": "stump", "w": 8, "r": 0, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-22, 47], "m": "wheelbarrow", "w": 11, "r": 60, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-16, 70], "m": "wagon", "w": 22, "r": 90, "o": 0 }, { "id": "smp0076", "k": "s", "p": [-54, 92], "m": "fire", "w": 12, "r": 0, "o": 0 }, { "id": "smp0077", "k": "s", "p": [-54, 77], "m": "log", "w": 16, "r": 0, "o": 0 }, { "id": "smp0078", "k": "s", "p": [-71, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-37, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0080", "k": "s", "p": [80, 112], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [96, 110], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [112, 107], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0083", "k": "s", "p": [128, 98], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0084", "k": "s", "p": [139, 101], "m": "bucket", "w": 5, "r": 0, "o": 0 }, { "id": "smp0085", "k": "s", "p": [186, 6], "m": "fruittree", "w": 18, "r": 239, "o": 0 }, { "id": "smp0086", "k": "s", "p": [210, 4], "m": "fruittree", "w": 18, "r": 137, "o": 0 }, { "id": "smp0087", "k": "s", "p": [188, 30], "m": "fruittree", "w": 18, "r": 278, "o": 0 }, { "id": "smp0088", "k": "s", "p": [212, 28], "m": "fruittree", "w": 18, "r": 351, "o": 0 }, { "id": "smp0089", "k": "s", "p": [186, 54], "m": "fruittree", "w": 18, "r": 18, "o": 0 }, { "id": "smp0090", "k": "s", "p": [210, 53], "m": "fruittree", "w": 18, "r": 150, "o": 0 }, { "id": "smp0091", "k": "s", "p": [199, 73], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0092", "k": "s", "p": [212, 74], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0093", "k": "s", "p": [199, 42], "m": "basket", "w": 7, "r": 0, "o": 0 }, { "id": "smp0094", "k": "s", "p": [143, -14], "m": "clothesline", "w": 24, "r": 0, "o": 0 }, { "id": "smp0095", "k": "s", "p": [143, 70], "m": "coop", "w": 15, "r": 0, "o": 0 }, { "id": "smp0096", "k": "s", "p": [182, 96], "m": "picnic", "w": 18, "r": 15, "o": 0 }, { "id": "smp0097", "k": "s", "p": [-55, 137], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0098", "k": "s", "p": [-15, 127], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0099", "k": "s", "p": [105, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0100", "k": "s", "p": [134, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0101", "k": "s", "p": [220, 117], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0102", "k": "s", "p": [15, 164], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0103", "k": "s", "p": [146, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0104", "k": "s", "p": [180, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0105", "k": "s", "p": [96, 165], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0106", "k": "s", "p": [12, 138], "m": "lily", "w": 8, "r": 0, "o": 0 }, { "id": "smp0107", "k": "s", "p": [22, 149], "m": "lily", "w": 8, "r": 70, "o": 0 }, { "id": "smp0108", "k": "s", "p": [102, 150], "m": "lily", "w": 8, "r": 140, "o": 0 }, { "id": "smp0109", "k": "s", "p": [215, 132], "m": "lily", "w": 8, "r": 210, "o": 0 }, { "id": "smp0110", "k": "s", "p": [-66, 138], "m": "rock", "w": 11, "r": 0, "o": 0 }, { "id": "smp0111", "k": "s", "p": [-47, 163], "m": "rock", "w": 10, "r": 80, "o": 0 }, { "id": "smp0112", "k": "s", "p": [30, 126], "m": "rock", "w": 8, "r": 160, "o": 0 }, { "id": "smp0113", "k": "s", "p": [90, 125], "m": "rock", "w": 7, "r": 240, "o": 0 }, { "id": "smp0114", "k": "s", "p": [205, 154], "m": "rock", "w": 11, "r": 320, "o": 0 }, { "id": "smp0115", "k": "s", "p": [137, 159], "m": "rock", "w": 9, "r": 359, "o": 0 }, { "id": "smp0116", "k": "s", "p": [-26, 166], "m": "rock", "w": 7, "r": 359, "o": 0 }, { "id": "smp0117", "k": "s", "p": [13, 97], "m": "flower", "w": 7, "r": 0, "o": 0 }, { "id": "smp0118", "k": "s", "p": [26, 96], "m": "bluebell", "w": 7, "r": 50, "o": 0 }, { "id": "smp0119", "k": "s", "p": [95, 96], "m": "flower", "w": 7, "r": 100, "o": 0 }, { "id": "smp0120", "k": "s", "p": [107, 96], "m": "bluebell", "w": 7, "r": 150, "o": 0 }, { "id": "smp0121", "k": "s", "p": [-106, 189], "m": "bush", "w": 11, "r": 0, "o": 0 }, { "id": "smp0122", "k": "s", "p": [-46, 192], "m": "tree", "w": 17, "r": 40, "o": 0 }, { "id": "smp0123", "k": "s", "p": [16, 193], "m": "tree", "w": 17, "r": 80, "o": 0 }, { "id": "smp0124", "k": "s", "p": [104, 192], "m": "bush", "w": 11, "r": 120, "o": 0 }, { "id": "smp0125", "k": "s", "p": [170, 191], "m": "tree", "w": 17, "r": 160, "o": 0 }, { "id": "smp0126", "k": "s", "p": [230, 192], "m": "tree", "w": 17, "r": 200, "o": 0 }, { "id": "smp0127", "k": "s", "p": [228, 160], "m": "bush", "w": 11, "r": 240, "o": 0 }, { "id": "smp0128", "k": "s", "p": [86, 166], "m": "sign", "w": 9, "r": 0, "o": 0 }, { "id": "smp0129", "k": "s", "p": [40, 170], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0130", "k": "s", "p": [40, 118], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0131", "k": "s", "p": [80, 119], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0132", "k": "t", "p": [20, -52], "w": 10, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0133", "k": "t", "p": [210, 181], "w": 8, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0134", "k": "t", "p": [-97, -38], "w": 6, "t": "ทางออกจากถ้ำ", "o": 0 }, { "id": "smp0135", "k": "s", "p": [-97, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-64, -44], "m": "pine", "w": 19, "r": 358, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-31, -47], "m": "pine", "w": 15, "r": 0, "o": 0 }, { "id": "smp0003", "k": "s", "p": [59, -51], "m": "tree", "w": 21, "r": 39, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-107, -3], "m": "pine", "w": 22, "r": 195, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-48, -31], "m": "tree", "w": 24, "r": 72, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-118, 14], "m": "pine", "w": 15, "r": 32, "o": 0 }, { "id": "smp0007", "k": "s", "p": [10, -41], "m": "autumn", "w": 24, "r": 123, "o": 0 }, { "id": "smp0008", "k": "s", "p": [201, -26], "m": "pine", "w": 21, "r": 76, "o": 0 }, { "id": "smp0009", "k": "s", "p": [205, -50], "m": "tree", "w": 17, "r": 248, "o": 0 }, { "id": "smp0010", "k": "s", "p": [110, -37], "m": "pine", "w": 17, "r": 18, "o": 0 }, { "id": "smp0011", "k": "s", "p": [238, -24], "m": "tree", "w": 15, "r": 231, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-101, 26], "m": "pine", "w": 16, "r": 135, "o": 0 }, { "id": "smp0013", "k": "s", "p": [237, -52], "m": "autumn", "w": 18, "r": 37, "o": 0 }, { "id": "smp0014", "k": "s", "p": [180, -41], "m": "tree", "w": 22, "r": 110, "o": 0 }, { "id": "smp0015", "k": "s", "p": [220, -43], "m": "tree", "w": 22, "r": 65, "o": 0 }, { "id": "smp0016", "k": "s", "p": [233, 22], "m": "tree", "w": 19, "r": 198, "o": 0 }, { "id": "smp0017", "k": "s", "p": [237, 39], "m": "tree", "w": 18, "r": 46, "o": 0 }, { "id": "smp0018", "k": "s", "p": [-113, 40], "m": "tree", "w": 20, "r": 294, "o": 0 }, { "id": "smp0019", "k": "s", "p": [-47, -53], "m": "pine", "w": 18, "r": 55, "o": 0 }, { "id": "smp0020", "k": "s", "p": [-20, -31], "m": "pine", "w": 19, "r": 145, "o": 0 }, { "id": "smp0021", "k": "s", "p": [-82, -54], "m": "pine", "w": 20, "r": 277, "o": 0 }, { "id": "smp0022", "k": "s", "p": [169, -57], "m": "pine", "w": 21, "r": 263, "o": 0 }, { "id": "smp0023", "k": "s", "p": [-112, -19], "m": "tree", "w": 17, "r": 165, "o": 0 }, { "id": "smp0024", "k": "s", "p": [150, -38], "m": "tree", "w": 19, "r": 295, "o": 0 }, { "id": "smp0025", "k": "s", "p": [83, -58], "m": "tree", "w": 19, "r": 156, "o": 0 }, { "id": "smp0026", "k": "s", "p": [221, -18], "m": "pine", "w": 23, "r": 296, "o": 0 }, { "id": "smp0027", "k": "s", "p": [169, -22], "m": "autumn", "w": 24, "r": 347, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-114, -48], "m": "autumn", "w": 17, "r": 140, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-18, -55], "m": "pine", "w": 20, "r": 291, "o": 0 }, { "id": "smp0030", "k": "s", "p": [146, -56], "m": "tree", "w": 17, "r": 118, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-111, 72], "m": "pine", "w": 17, "r": 354, "o": 0 }, { "id": "smp0032", "k": "s", "p": [238, 64], "m": "tree", "w": 16, "r": 164, "o": 0 }, { "id": "smp0033", "k": "s", "p": [94, -42], "m": "pine", "w": 18, "r": 64, "o": 0 }, { "id": "smp0034", "k": "s", "p": [235, -2], "m": "pine", "w": 19, "r": 13, "o": 0 }, { "id": "smp0035", "k": "s", "p": [127, -59], "m": "tree", "w": 16, "r": 302, "o": 0 }, { "id": "smp0036", "k": "s", "p": [123, -45], "m": "pine", "w": 16, "r": 7, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-78, -23], "m": "tree", "w": 18, "r": 222, "o": 0 }, { "id": "smp0038", "k": "s", "p": [237, 83], "m": "tree", "w": 20, "r": 142, "o": 0 }, { "id": "smp0039", "k": "s", "p": [106, -58], "m": "tree", "w": 15, "r": 290, "o": 0 }, { "id": "smp0040", "k": "s", "p": [78, -41], "m": "tree", "w": 17, "r": 314, "o": 0 }, { "id": "smp0041", "k": "s", "p": [-92, -19], "m": "autumn", "w": 16, "r": 122, "o": 0 }, { "id": "smp0042", "k": "s", "p": [134, -31], "m": "tree", "w": 19, "r": 254, "o": 0 }, { "id": "smp0043", "k": "s", "p": [28, -40], "m": "tree", "w": 17, "r": 241, "o": 0 }, { "id": "smp0044", "k": "s", "p": [220, -59], "m": "tree", "w": 16, "r": 341, "o": 0 }, { "id": "smp0045", "k": "s", "p": [-64, -59], "m": "tree", "w": 17, "r": 97, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-4, -30], "m": "autumn", "w": 16, "r": 210, "o": 0 }, { "id": "smp0137", "k": "l", "p": [0, 0, 120, 0, 120, 50, 110, 50, 110, 90, 10, 90, 10, 50, 0, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0138", "k": "s", "p": [60, 90], "m": "ddoor", "w": 20, "r": 180, "o": 1 }, { "id": "smp0139", "k": "s", "p": [0, 30], "m": "ddoor", "w": 20, "r": 270, "e": 1, "o": 1 }, { "id": "smp0140", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0141", "k": "s", "p": [60, 40], "m": "arch", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0144", "k": "s", "p": [110, 0], "m": "door", "w": 10, "r": 0, "o": 1 }, { "id": "smp0146", "k": "s", "p": [70, 75], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0149", "k": "s", "p": [20, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0150", "k": "s", "p": [60, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0153", "k": "s", "p": [90, 90], "m": "bay", "w": 20, "r": 180, "e": 1, "o": 1 }, { "id": "smp0155", "k": "s", "p": [110, 75], "m": "window", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0158", "k": "s", "p": [10, 6], "m": "workbench", "w": 16, "r": 0, "o": 1 }, { "id": "smp0159", "k": "s", "p": [24, 5], "m": "toolbox", "w": 6, "r": 0, "o": 1 }, { "id": "smp0160", "k": "s", "p": [33, 8], "m": "loom", "w": 11, "r": 0, "o": 1 }, { "id": "smp0161", "k": "s", "p": [21, 21], "m": "table", "w": 15, "r": 0, "o": 1 }, { "id": "smp0162", "k": "s", "p": [35, 21], "m": "mannequin", "w": 7, "r": 0, "o": 1 }, { "id": "smp0163", "k": "s", "p": [35, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0164", "k": "s", "p": [6, 15], "m": "grindstone", "w": 7, "r": 0, "o": 1 }, { "id": "smp0165", "k": "s", "p": [49, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0166", "k": "s", "p": [60, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0167", "k": "s", "p": [71, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0168", "k": "s", "p": [60, 18], "m": "longtable", "w": 30, "r": 0, "o": 1 }, { "id": "smp0169", "k": "s", "p": [49, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0170", "k": "s", "p": [60, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0171", "k": "s", "p": [71, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0172", "k": "s", "p": [45, 35], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0173", "k": "s", "p": [76, 34], "m": "cupboard", "w": 9, "r": 90, "o": 1 }, { "id": "smp0177", "k": "s", "p": [89, 24], "m": "bench", "w": 14, "r": 0, "o": 1 }, { "id": "smp0178", "k": "s", "p": [115, 6], "m": "icebox", "w": 8, "r": 0, "o": 1 }, { "id": "smp0179", "k": "s", "p": [105, 5], "m": "sack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0180", "k": "s", "p": [5, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0181", "k": "s", "p": [60, 72], "m": "runner", "w": 28, "r": 90, "o": 1 }, { "id": "smp0182", "k": "s", "p": [55, 54], "m": "coatrack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0183", "k": "s", "p": [66, 54], "m": "clock", "w": 7, "r": 0, "o": 1 }, { "id": "smp0191", "k": "s", "p": [80, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0192", "k": "s", "p": [97, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0193", "k": "s", "p": [106, 63], "m": "shelf", "w": 14, "r": 90, "o": 1 }, { "id": "smp0194", "k": "s", "p": [90, 74], "m": "rugblue", "w": 22, "r": 0, "o": 1 }, { "id": "smp0195", "k": "s", "p": [90, 71], "m": "desk", "w": 14, "r": 0, "o": 1 }, { "id": "smp0196", "k": "s", "p": [90, 78], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0197", "k": "s", "p": [105, 85], "m": "globe", "w": 7, "r": 0, "o": 1 }, { "id": "smp0198", "k": "s", "p": [75, 64], "m": "books", "w": 6, "r": 0, "o": 1 }, { "id": "smp0199", "k": "s", "p": [75, 85], "m": "lamp", "w": 6, "r": 0, "o": 1 }, { "id": "smp0213", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [-3, -3, 40, 53] }, { "id": "smp0214", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [7, 50, 50, 94] }, { "id": "smp0215", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [70, 50, 113, 94] }, { "id": "smp0216", "k": "r", "m": "shingle", "y": "shed", "r": 0, "p": [34, 88, 86, 105] }, { "id": "smp0293", "k": "c", "m": "grass", "p": [1, -4, 10, -4, -3, 20, -8, -2, 30, -10, -1, 33, -10, 0, 33, -10, 1, 33, -10, 2, 33, -11, 3, 34, -11, 4, 34, -11, 5, 34, -11, 6, 34, -11, 7, 34, -12, 8, 35, -12, 9, 37, -12, 10, 37, -12, 11, 37, -13, 12, 27, -13, 13, 8, 14, 15, 11, -5, 16, 30, -13, 19, 38], "o": 0 }, { "id": "smp0294", "k": "c", "m": "forest", "p": [-13, -7, 38, -13, -6, 38, -13, -5, 38, -13, -4, 14, 11, -4, 14, -13, -3, 9, 16, -3, 9, -13, -2, 5, 22, -2, 3, -13, -1, 3, 23, -1, 2, -13, 0, 3, 23, 0, 2, -13, 1, 3, 23, 1, 2, -13, 2, 3, 23, 2, 2, -13, 3, 2, 23, 3, 2, -13, 4, 2, 23, 4, 2, -13, 5, 2, 23, 5, 2, -13, 6, 2, 23, 6, 2, -13, 7, 2, 23, 7, 2, -13, 8, 1, 23, 8, 2, -13, 9, 1, -13, 10, 1, -13, 11, 1], "o": 0 }, { "id": "smp0295", "k": "c", "m": "road", "p": [-13, 17, 38, -13, 18, 38], "o": 0 }, { "id": "smp0296", "k": "c", "m": "water", "p": [14, 12, 11, -5, 13, 30, -13, 14, 38, -13, 15, 27, -13, 16, 8], "o": 0 }], "fr": [-13, -7, 25, 20], "ht": ["0,4,wood", "1,4,wood", "2,4,wood", "3,4,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "5,5,wood", "6,5,wood", "5,6,wood", "6,6,wood", "5,7,wood", "6,7,wood", "5,8,wood", "6,8,wood", "8,2,wood", "9,2,wood", "8,3,wood", "9,3,wood", "10,0,stone", "11,0,stone", "10,1,stone", "11,1,stone"] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": ["8,0", "9,0", "10,0", "11,0", "8,1", "9,1", "10,1", "11,1", "4,2", "5,2", "6,2", "7,2", "8,2", "9,2", "4,3", "5,3", "6,3", "7,3", "8,3", "9,3", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "11,2", "11,3", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8"], "stairs": ["10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0218", "k": "l", "p": [40, 0, 120, 0, 120, 50, 40, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0219", "k": "l", "p": [50, 50, 50, 87, 70, 87, 70, 50], "m": "fence" }, { "id": "smp0220", "k": "s", "p": [55, 20], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0222", "k": "s", "p": [60, 50], "m": "slide", "w": 20, "r": 180, "o": 1 }, { "id": "smp0223", "k": "s", "p": [50, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0225", "k": "s", "p": [90, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0226", "k": "s", "p": [40, 35], "m": "window", "w": 10, "r": 270, "o": 1 }, { "id": "smp0227", "k": "s", "p": [95, 50], "m": "window", "w": 20, "r": 180, "o": 1 }, { "id": "smp0228", "k": "s", "p": [120, 10], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0229", "k": "s", "p": [49, 10], "m": "bed", "w": 15, "r": 0, "o": 1 }, { "id": "smp0230", "k": "s", "p": [57, 4], "m": "nightstand", "w": 5, "r": 0, "o": 1 }, { "id": "smp0233", "k": "s", "p": [89, 5], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0234", "k": "s", "p": [113, 5], "m": "dresser", "w": 10, "r": 0, "o": 1 }, { "id": "smp0235", "k": "s", "p": [46, 34], "m": "desk", "w": 13, "r": 270, "o": 1 }, { "id": "smp0236", "k": "s", "p": [53, 34], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0237", "k": "s", "p": [45, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0238", "k": "s", "p": [82, 35], "m": "rugcircle", "w": 22, "r": 0, "o": 1 }, { "id": "smp0239", "k": "s", "p": [75, 35], "m": "armchair", "w": 9, "r": 270, "o": 1 }, { "id": "smp0240", "k": "s", "p": [89, 35], "m": "armchair", "w": 9, "r": 90, "o": 1 }, { "id": "smp0241", "k": "s", "p": [82, 35], "m": "tea", "w": 6, "r": 0, "o": 1 }, { "id": "smp0242", "k": "s", "p": [90, 24], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0243", "k": "s", "p": [56, 73], "m": "telescope", "w": 10, "r": 0, "o": 1 }, { "id": "smp0244", "k": "s", "p": [64, 74], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0245", "k": "s", "p": [66, 55], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0246", "k": "r", "m": "slate", "y": "hip", "r": 0, "p": [37, -3, 123, 53] }, { "id": "smp0247", "k": "s", "p": [108, 12], "m": "stack", "w": 9, "r": 0, "o": 1 }], "ht": ["8,0,wood", "9,0,wood", "10,0,wood", "11,0,wood", "8,1,wood", "9,1,wood", "10,1,wood", "11,1,wood", "4,2,wood", "5,2,wood", "6,2,wood", "7,2,wood", "8,2,wood", "9,2,wood", "4,3,wood", "5,3,wood", "6,3,wood", "7,3,wood", "8,3,wood", "9,3,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "11,2,wood", "11,3,wood", "5,5,dark", "6,5,dark", "5,6,dark", "6,6,dark", "5,7,dark", "6,7,dark", "5,8,dark", "6,8,dark"] }], "walls": [], "members": [{ "id": "ishxncagje", "char": "Maren Holloway", "level": 5 }], "defenders": [], "basics": [{ "id": "smp0283", "o": "ishxncagje", "type": "dining", "name": "", "size": "roomy", "f": "a3jzwntxuk", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"], "tx": "parquet" }, { "id": "smp0286", "o": "ishxncagje", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "f": "smpfloor2", "cells": ["4,0", "5,0", "4,1", "5,1"], "tx": "dark" }], "specials": [{ "id": "smp0276", "o": "ishxncagje", "key": "workshop", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"] }, { "id": "smp0278", "o": "ishxncagje", "key": "library", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["7,5", "8,5", "9,5", "10,5", "7,6", "8,6", "9,6", "10,6", "7,7", "8,7", "9,7", "10,7", "7,8", "8,8", "9,8", "10,8"] }] } }, { "n": 2, "ts": 17964756e5, "meta": { "fr": [-13, -7, 25, 20], "fl": 2, "lv": [["Maren Holloway", 9]], "wall": 0, "rooms": [["smp0276", "Workshop", "roomy", 16], ["smp0278", "Library", "roomy", 16], ["smp0280", "Greenhouse", "roomy", 16], ["smp0282", "แปลงสมุนไพร", "roomy", 16], ["smp0283", "Dining Room", "roomy", 16], ["smp0286", "ห้อง Maren", "cramped", 4]] }, "data": { "kind": "land", "floors": [{ "id": "a3jzwntxuk", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8", "8,2", "9,2", "8,3", "9,3", "10,0", "11,0", "10,1", "11,1"], "stairs": ["10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0060", "k": "l", "p": [50, 103, 70, 103, 70, 122, 50, 122], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0061", "k": "l", "p": [50, 168, 70, 168, 70, 174, 50, 174], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0062", "k": "l", "p": [-35, 24, -1, 24, -1, 36, -35, 36], "m": "none", "f": "tdirt", "z": 1 }, { "id": "smp0047", "k": "l", "p": [43, 122, 77, 122, 77, 131, 43, 131], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0048", "k": "l", "p": [43, 159, 77, 159, 77, 168, 43, 168], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0049", "k": "l", "p": [48, 122, 72, 122, 72, 168, 48, 168], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0050", "k": "l", "p": [46, 121, 49, 121, 49, 169, 46, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0051", "k": "l", "p": [45, 120, 50, 120, 50, 124, 45, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0052", "k": "l", "p": [45, 135, 50, 135, 50, 139, 45, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0053", "k": "l", "p": [45, 151, 50, 151, 50, 155, 45, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0054", "k": "l", "p": [45, 166, 50, 166, 50, 170, 45, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0055", "k": "l", "p": [72, 121, 74, 121, 74, 169, 72, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0056", "k": "l", "p": [71, 120, 75, 120, 75, 124, 71, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0057", "k": "l", "p": [71, 135, 75, 135, 75, 139, 71, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0058", "k": "l", "p": [71, 151, 75, 151, 75, 155, 71, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0059", "k": "l", "p": [71, 166, 75, 166, 75, 170, 71, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0063", "k": "l", "p": [147, 109, 159, 109, 159, 132, 147, 132], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0064", "k": "s", "p": [174, 129], "m": "boat", "w": 26, "r": 4, "o": 0 }, { "id": "smp0065", "k": "s", "p": [153, 128], "m": "ropecoil", "w": 6, "r": 0, "o": 0 }, { "id": "smp0066", "k": "l", "p": [35, 90, 85, 90, 85, 103, 35, 103], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0067", "k": "s", "p": [60, 106], "m": "porchsteps", "w": 20, "r": 0, "o": 0 }, { "id": "smp0068", "k": "s", "p": [44, 95], "m": "bench", "w": 13, "r": 0, "o": 0 }, { "id": "smp0069", "k": "s", "p": [79, 96], "m": "plant", "w": 8, "r": 0, "o": 0 }, { "id": "smp0070", "k": "l", "p": [-35, 38, -35, 55, -85, 55, -85, 5, -35, 5, -35, 22], "m": "fence" }, { "id": "smp0071", "k": "s", "p": [-14, 9], "m": "lumber", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-15, -2], "m": "lumber", "w": 14, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-27, 15], "m": "stump", "w": 8, "r": 0, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-22, 47], "m": "wheelbarrow", "w": 11, "r": 60, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-16, 70], "m": "wagon", "w": 22, "r": 90, "o": 0 }, { "id": "smp0076", "k": "s", "p": [-54, 92], "m": "fire", "w": 12, "r": 0, "o": 0 }, { "id": "smp0077", "k": "s", "p": [-54, 77], "m": "log", "w": 16, "r": 0, "o": 0 }, { "id": "smp0078", "k": "s", "p": [-71, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-37, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0080", "k": "s", "p": [80, 112], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [96, 110], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [112, 107], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0083", "k": "s", "p": [128, 98], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0084", "k": "s", "p": [139, 101], "m": "bucket", "w": 5, "r": 0, "o": 0 }, { "id": "smp0085", "k": "s", "p": [186, 6], "m": "fruittree", "w": 18, "r": 239, "o": 0 }, { "id": "smp0086", "k": "s", "p": [210, 4], "m": "fruittree", "w": 18, "r": 137, "o": 0 }, { "id": "smp0087", "k": "s", "p": [188, 30], "m": "fruittree", "w": 18, "r": 278, "o": 0 }, { "id": "smp0088", "k": "s", "p": [212, 28], "m": "fruittree", "w": 18, "r": 351, "o": 0 }, { "id": "smp0089", "k": "s", "p": [186, 54], "m": "fruittree", "w": 18, "r": 18, "o": 0 }, { "id": "smp0090", "k": "s", "p": [210, 53], "m": "fruittree", "w": 18, "r": 150, "o": 0 }, { "id": "smp0091", "k": "s", "p": [199, 73], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0092", "k": "s", "p": [212, 74], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0093", "k": "s", "p": [199, 42], "m": "basket", "w": 7, "r": 0, "o": 0 }, { "id": "smp0094", "k": "s", "p": [143, -14], "m": "clothesline", "w": 24, "r": 0, "o": 0 }, { "id": "smp0095", "k": "s", "p": [143, 70], "m": "coop", "w": 15, "r": 0, "o": 0 }, { "id": "smp0096", "k": "s", "p": [182, 96], "m": "picnic", "w": 18, "r": 15, "o": 0 }, { "id": "smp0097", "k": "s", "p": [-55, 137], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0098", "k": "s", "p": [-15, 127], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0099", "k": "s", "p": [105, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0100", "k": "s", "p": [134, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0101", "k": "s", "p": [220, 117], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0102", "k": "s", "p": [15, 164], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0103", "k": "s", "p": [146, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0104", "k": "s", "p": [180, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0105", "k": "s", "p": [96, 165], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0106", "k": "s", "p": [12, 138], "m": "lily", "w": 8, "r": 0, "o": 0 }, { "id": "smp0107", "k": "s", "p": [22, 149], "m": "lily", "w": 8, "r": 70, "o": 0 }, { "id": "smp0108", "k": "s", "p": [102, 150], "m": "lily", "w": 8, "r": 140, "o": 0 }, { "id": "smp0109", "k": "s", "p": [215, 132], "m": "lily", "w": 8, "r": 210, "o": 0 }, { "id": "smp0110", "k": "s", "p": [-66, 138], "m": "rock", "w": 11, "r": 0, "o": 0 }, { "id": "smp0111", "k": "s", "p": [-47, 163], "m": "rock", "w": 10, "r": 80, "o": 0 }, { "id": "smp0112", "k": "s", "p": [30, 126], "m": "rock", "w": 8, "r": 160, "o": 0 }, { "id": "smp0113", "k": "s", "p": [90, 125], "m": "rock", "w": 7, "r": 240, "o": 0 }, { "id": "smp0114", "k": "s", "p": [205, 154], "m": "rock", "w": 11, "r": 320, "o": 0 }, { "id": "smp0115", "k": "s", "p": [137, 159], "m": "rock", "w": 9, "r": 359, "o": 0 }, { "id": "smp0116", "k": "s", "p": [-26, 166], "m": "rock", "w": 7, "r": 359, "o": 0 }, { "id": "smp0117", "k": "s", "p": [13, 97], "m": "flower", "w": 7, "r": 0, "o": 0 }, { "id": "smp0118", "k": "s", "p": [26, 96], "m": "bluebell", "w": 7, "r": 50, "o": 0 }, { "id": "smp0119", "k": "s", "p": [95, 96], "m": "flower", "w": 7, "r": 100, "o": 0 }, { "id": "smp0120", "k": "s", "p": [107, 96], "m": "bluebell", "w": 7, "r": 150, "o": 0 }, { "id": "smp0121", "k": "s", "p": [-106, 189], "m": "bush", "w": 11, "r": 0, "o": 0 }, { "id": "smp0122", "k": "s", "p": [-46, 192], "m": "tree", "w": 17, "r": 40, "o": 0 }, { "id": "smp0123", "k": "s", "p": [16, 193], "m": "tree", "w": 17, "r": 80, "o": 0 }, { "id": "smp0124", "k": "s", "p": [104, 192], "m": "bush", "w": 11, "r": 120, "o": 0 }, { "id": "smp0125", "k": "s", "p": [170, 191], "m": "tree", "w": 17, "r": 160, "o": 0 }, { "id": "smp0126", "k": "s", "p": [230, 192], "m": "tree", "w": 17, "r": 200, "o": 0 }, { "id": "smp0127", "k": "s", "p": [228, 160], "m": "bush", "w": 11, "r": 240, "o": 0 }, { "id": "smp0128", "k": "s", "p": [86, 166], "m": "sign", "w": 9, "r": 0, "o": 0 }, { "id": "smp0129", "k": "s", "p": [40, 170], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0130", "k": "s", "p": [40, 118], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0131", "k": "s", "p": [80, 119], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0132", "k": "t", "p": [20, -52], "w": 10, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0133", "k": "t", "p": [210, 181], "w": 8, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0134", "k": "t", "p": [-97, -38], "w": 6, "t": "ทางออกจากถ้ำ", "o": 0 }, { "id": "smp0135", "k": "s", "p": [-97, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-64, -44], "m": "pine", "w": 19, "r": 358, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-31, -47], "m": "pine", "w": 15, "r": 0, "o": 0 }, { "id": "smp0003", "k": "s", "p": [59, -51], "m": "tree", "w": 21, "r": 39, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-107, -3], "m": "pine", "w": 22, "r": 195, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-48, -31], "m": "tree", "w": 24, "r": 72, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-118, 14], "m": "pine", "w": 15, "r": 32, "o": 0 }, { "id": "smp0007", "k": "s", "p": [10, -41], "m": "autumn", "w": 24, "r": 123, "o": 0 }, { "id": "smp0008", "k": "s", "p": [201, -26], "m": "pine", "w": 21, "r": 76, "o": 0 }, { "id": "smp0009", "k": "s", "p": [205, -50], "m": "tree", "w": 17, "r": 248, "o": 0 }, { "id": "smp0010", "k": "s", "p": [110, -37], "m": "pine", "w": 17, "r": 18, "o": 0 }, { "id": "smp0011", "k": "s", "p": [238, -24], "m": "tree", "w": 15, "r": 231, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-101, 26], "m": "pine", "w": 16, "r": 135, "o": 0 }, { "id": "smp0013", "k": "s", "p": [237, -52], "m": "autumn", "w": 18, "r": 37, "o": 0 }, { "id": "smp0014", "k": "s", "p": [180, -41], "m": "tree", "w": 22, "r": 110, "o": 0 }, { "id": "smp0015", "k": "s", "p": [220, -43], "m": "tree", "w": 22, "r": 65, "o": 0 }, { "id": "smp0016", "k": "s", "p": [233, 22], "m": "tree", "w": 19, "r": 198, "o": 0 }, { "id": "smp0017", "k": "s", "p": [237, 39], "m": "tree", "w": 18, "r": 46, "o": 0 }, { "id": "smp0018", "k": "s", "p": [-113, 40], "m": "tree", "w": 20, "r": 294, "o": 0 }, { "id": "smp0019", "k": "s", "p": [-47, -53], "m": "pine", "w": 18, "r": 55, "o": 0 }, { "id": "smp0020", "k": "s", "p": [-20, -31], "m": "pine", "w": 19, "r": 145, "o": 0 }, { "id": "smp0021", "k": "s", "p": [-82, -54], "m": "pine", "w": 20, "r": 277, "o": 0 }, { "id": "smp0022", "k": "s", "p": [169, -57], "m": "pine", "w": 21, "r": 263, "o": 0 }, { "id": "smp0023", "k": "s", "p": [-112, -19], "m": "tree", "w": 17, "r": 165, "o": 0 }, { "id": "smp0024", "k": "s", "p": [150, -38], "m": "tree", "w": 19, "r": 295, "o": 0 }, { "id": "smp0025", "k": "s", "p": [83, -58], "m": "tree", "w": 19, "r": 156, "o": 0 }, { "id": "smp0026", "k": "s", "p": [221, -18], "m": "pine", "w": 23, "r": 296, "o": 0 }, { "id": "smp0027", "k": "s", "p": [169, -22], "m": "autumn", "w": 24, "r": 347, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-114, -48], "m": "autumn", "w": 17, "r": 140, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-18, -55], "m": "pine", "w": 20, "r": 291, "o": 0 }, { "id": "smp0030", "k": "s", "p": [146, -56], "m": "tree", "w": 17, "r": 118, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-111, 72], "m": "pine", "w": 17, "r": 354, "o": 0 }, { "id": "smp0032", "k": "s", "p": [238, 64], "m": "tree", "w": 16, "r": 164, "o": 0 }, { "id": "smp0033", "k": "s", "p": [94, -42], "m": "pine", "w": 18, "r": 64, "o": 0 }, { "id": "smp0034", "k": "s", "p": [235, -2], "m": "pine", "w": 19, "r": 13, "o": 0 }, { "id": "smp0035", "k": "s", "p": [127, -59], "m": "tree", "w": 16, "r": 302, "o": 0 }, { "id": "smp0036", "k": "s", "p": [123, -45], "m": "pine", "w": 16, "r": 7, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-78, -23], "m": "tree", "w": 18, "r": 222, "o": 0 }, { "id": "smp0038", "k": "s", "p": [237, 83], "m": "tree", "w": 20, "r": 142, "o": 0 }, { "id": "smp0039", "k": "s", "p": [106, -58], "m": "tree", "w": 15, "r": 290, "o": 0 }, { "id": "smp0040", "k": "s", "p": [78, -41], "m": "tree", "w": 17, "r": 314, "o": 0 }, { "id": "smp0041", "k": "s", "p": [-92, -19], "m": "autumn", "w": 16, "r": 122, "o": 0 }, { "id": "smp0042", "k": "s", "p": [134, -31], "m": "tree", "w": 19, "r": 254, "o": 0 }, { "id": "smp0043", "k": "s", "p": [28, -40], "m": "tree", "w": 17, "r": 241, "o": 0 }, { "id": "smp0044", "k": "s", "p": [220, -59], "m": "tree", "w": 16, "r": 341, "o": 0 }, { "id": "smp0045", "k": "s", "p": [-64, -59], "m": "tree", "w": 17, "r": 97, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-4, -30], "m": "autumn", "w": 16, "r": 210, "o": 0 }, { "id": "smp0136", "k": "l", "p": [120, 10, 160, 10, 160, 50, 120, 50], "m": "metal", "z": 1 }, { "id": "smp0137", "k": "l", "p": [0, 0, 120, 0, 120, 50, 110, 50, 110, 90, 10, 90, 10, 50, 0, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0138", "k": "s", "p": [60, 90], "m": "ddoor", "w": 20, "r": 180, "o": 1 }, { "id": "smp0139", "k": "s", "p": [0, 30], "m": "ddoor", "w": 20, "r": 270, "e": 1, "o": 1 }, { "id": "smp0140", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0141", "k": "s", "p": [60, 40], "m": "arch", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0144", "k": "s", "p": [110, 0], "m": "door", "w": 10, "r": 0, "o": 1 }, { "id": "smp0146", "k": "s", "p": [70, 75], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0147", "k": "s", "p": [120, 45], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0148", "k": "s", "p": [140, 50], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0149", "k": "s", "p": [20, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0150", "k": "s", "p": [60, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0153", "k": "s", "p": [90, 90], "m": "bay", "w": 20, "r": 180, "e": 1, "o": 1 }, { "id": "smp0155", "k": "s", "p": [110, 75], "m": "window", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0156", "k": "s", "p": [140, 10], "m": "window", "w": 30, "r": 0, "e": 1, "o": 1 }, { "id": "smp0157", "k": "s", "p": [160, 30], "m": "window", "w": 30, "r": 90, "e": 1, "o": 1 }, { "id": "smp0158", "k": "s", "p": [10, 6], "m": "workbench", "w": 16, "r": 0, "o": 1 }, { "id": "smp0159", "k": "s", "p": [24, 5], "m": "toolbox", "w": 6, "r": 0, "o": 1 }, { "id": "smp0160", "k": "s", "p": [33, 8], "m": "loom", "w": 11, "r": 0, "o": 1 }, { "id": "smp0161", "k": "s", "p": [21, 21], "m": "table", "w": 15, "r": 0, "o": 1 }, { "id": "smp0162", "k": "s", "p": [35, 21], "m": "mannequin", "w": 7, "r": 0, "o": 1 }, { "id": "smp0163", "k": "s", "p": [35, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0164", "k": "s", "p": [6, 15], "m": "grindstone", "w": 7, "r": 0, "o": 1 }, { "id": "smp0165", "k": "s", "p": [49, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0166", "k": "s", "p": [60, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0167", "k": "s", "p": [71, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0168", "k": "s", "p": [60, 18], "m": "longtable", "w": 30, "r": 0, "o": 1 }, { "id": "smp0169", "k": "s", "p": [49, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0170", "k": "s", "p": [60, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0171", "k": "s", "p": [71, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0172", "k": "s", "p": [45, 35], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0173", "k": "s", "p": [76, 34], "m": "cupboard", "w": 9, "r": 90, "o": 1 }, { "id": "smp0177", "k": "s", "p": [89, 24], "m": "bench", "w": 14, "r": 0, "o": 1 }, { "id": "smp0178", "k": "s", "p": [115, 6], "m": "icebox", "w": 8, "r": 0, "o": 1 }, { "id": "smp0179", "k": "s", "p": [105, 5], "m": "sack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0180", "k": "s", "p": [5, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0181", "k": "s", "p": [60, 72], "m": "runner", "w": 28, "r": 90, "o": 1 }, { "id": "smp0182", "k": "s", "p": [55, 54], "m": "coatrack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0183", "k": "s", "p": [66, 54], "m": "clock", "w": 7, "r": 0, "o": 1 }, { "id": "smp0191", "k": "s", "p": [80, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0192", "k": "s", "p": [97, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0193", "k": "s", "p": [106, 63], "m": "shelf", "w": 14, "r": 90, "o": 1 }, { "id": "smp0194", "k": "s", "p": [90, 74], "m": "rugblue", "w": 22, "r": 0, "o": 1 }, { "id": "smp0195", "k": "s", "p": [90, 71], "m": "desk", "w": 14, "r": 0, "o": 1 }, { "id": "smp0196", "k": "s", "p": [90, 78], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0197", "k": "s", "p": [105, 85], "m": "globe", "w": 7, "r": 0, "o": 1 }, { "id": "smp0198", "k": "s", "p": [75, 64], "m": "books", "w": 6, "r": 0, "o": 1 }, { "id": "smp0199", "k": "s", "p": [75, 85], "m": "lamp", "w": 6, "r": 0, "o": 1 }, { "id": "smp0200", "k": "s", "p": [132, 16], "m": "flowerbed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0201", "k": "s", "p": [150, 16], "m": "veggie", "w": 15, "r": 0, "o": 1 }, { "id": "smp0202", "k": "s", "p": [140, 30], "m": "fruittree", "w": 15, "r": 0, "o": 1 }, { "id": "smp0203", "k": "s", "p": [155, 30], "m": "fern", "w": 8, "r": 0, "o": 1 }, { "id": "smp0204", "k": "s", "p": [125, 29], "m": "fern", "w": 8, "r": 0, "o": 1 }, { "id": "smp0205", "k": "s", "p": [151, 44], "m": "flowerbed", "w": 14, "r": 0, "o": 1 }, { "id": "smp0206", "k": "s", "p": [126, 37], "m": "wateringcan", "w": 5, "r": 0, "o": 1 }, { "id": "smp0207", "k": "s", "p": [-70, 17], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0208", "k": "s", "p": [-50, 17], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0209", "k": "s", "p": [-70, 30], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0210", "k": "s", "p": [-50, 30], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0211", "k": "s", "p": [-70, 43], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0212", "k": "s", "p": [-50, 43], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0213", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [-3, -3, 40, 53] }, { "id": "smp0214", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [7, 50, 50, 94] }, { "id": "smp0215", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [70, 50, 113, 94] }, { "id": "smp0216", "k": "r", "m": "shingle", "y": "shed", "r": 0, "p": [34, 88, 86, 105] }, { "id": "smp0217", "k": "r", "m": "glass", "y": "gable", "r": 90, "p": [119, 9, 161, 51] }, { "id": "smp0293", "k": "c", "m": "grass", "p": [1, -4, 10, -4, -3, 20, -8, -2, 30, -10, -1, 33, -10, 0, 33, -10, 1, 33, -10, 2, 33, -11, 3, 34, -11, 4, 34, -11, 5, 34, -11, 6, 34, -11, 7, 34, -12, 8, 35, -12, 9, 37, -12, 10, 37, -12, 11, 37, -13, 12, 27, -13, 13, 8, 14, 15, 11, -5, 16, 30, -13, 19, 38], "o": 0 }, { "id": "smp0294", "k": "c", "m": "forest", "p": [-13, -7, 38, -13, -6, 38, -13, -5, 38, -13, -4, 14, 11, -4, 14, -13, -3, 9, 16, -3, 9, -13, -2, 5, 22, -2, 3, -13, -1, 3, 23, -1, 2, -13, 0, 3, 23, 0, 2, -13, 1, 3, 23, 1, 2, -13, 2, 3, 23, 2, 2, -13, 3, 2, 23, 3, 2, -13, 4, 2, 23, 4, 2, -13, 5, 2, 23, 5, 2, -13, 6, 2, 23, 6, 2, -13, 7, 2, 23, 7, 2, -13, 8, 1, 23, 8, 2, -13, 9, 1, -13, 10, 1, -13, 11, 1], "o": 0 }, { "id": "smp0295", "k": "c", "m": "road", "p": [-13, 17, 38, -13, 18, 38], "o": 0 }, { "id": "smp0296", "k": "c", "m": "water", "p": [14, 12, 11, -5, 13, 30, -13, 14, 38, -13, 15, 27, -13, 16, 8], "o": 0 }], "fr": [-13, -7, 25, 20], "ht": ["0,4,wood", "1,4,wood", "2,4,wood", "3,4,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "5,5,wood", "6,5,wood", "5,6,wood", "6,6,wood", "5,7,wood", "6,7,wood", "5,8,wood", "6,8,wood", "8,2,wood", "9,2,wood", "8,3,wood", "9,3,wood", "10,0,stone", "11,0,stone", "10,1,stone", "11,1,stone"] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": ["8,0", "9,0", "10,0", "11,0", "8,1", "9,1", "10,1", "11,1", "4,2", "5,2", "6,2", "7,2", "8,2", "9,2", "4,3", "5,3", "6,3", "7,3", "8,3", "9,3", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "11,2", "11,3", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8"], "stairs": ["10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0218", "k": "l", "p": [40, 0, 120, 0, 120, 50, 40, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0219", "k": "l", "p": [50, 50, 50, 87, 70, 87, 70, 50], "m": "fence" }, { "id": "smp0220", "k": "s", "p": [55, 20], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0222", "k": "s", "p": [60, 50], "m": "slide", "w": 20, "r": 180, "o": 1 }, { "id": "smp0223", "k": "s", "p": [50, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0225", "k": "s", "p": [90, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0226", "k": "s", "p": [40, 35], "m": "window", "w": 10, "r": 270, "o": 1 }, { "id": "smp0227", "k": "s", "p": [95, 50], "m": "window", "w": 20, "r": 180, "o": 1 }, { "id": "smp0228", "k": "s", "p": [120, 10], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0229", "k": "s", "p": [49, 10], "m": "bed", "w": 15, "r": 0, "o": 1 }, { "id": "smp0230", "k": "s", "p": [57, 4], "m": "nightstand", "w": 5, "r": 0, "o": 1 }, { "id": "smp0233", "k": "s", "p": [89, 5], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0234", "k": "s", "p": [113, 5], "m": "dresser", "w": 10, "r": 0, "o": 1 }, { "id": "smp0235", "k": "s", "p": [46, 34], "m": "desk", "w": 13, "r": 270, "o": 1 }, { "id": "smp0236", "k": "s", "p": [53, 34], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0237", "k": "s", "p": [45, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0238", "k": "s", "p": [82, 35], "m": "rugcircle", "w": 22, "r": 0, "o": 1 }, { "id": "smp0239", "k": "s", "p": [75, 35], "m": "armchair", "w": 9, "r": 270, "o": 1 }, { "id": "smp0240", "k": "s", "p": [89, 35], "m": "armchair", "w": 9, "r": 90, "o": 1 }, { "id": "smp0241", "k": "s", "p": [82, 35], "m": "tea", "w": 6, "r": 0, "o": 1 }, { "id": "smp0242", "k": "s", "p": [90, 24], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0243", "k": "s", "p": [56, 73], "m": "telescope", "w": 10, "r": 0, "o": 1 }, { "id": "smp0244", "k": "s", "p": [64, 74], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0245", "k": "s", "p": [66, 55], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0246", "k": "r", "m": "slate", "y": "hip", "r": 0, "p": [37, -3, 123, 53] }, { "id": "smp0247", "k": "s", "p": [108, 12], "m": "stack", "w": 9, "r": 0, "o": 1 }], "ht": ["8,0,wood", "9,0,wood", "10,0,wood", "11,0,wood", "8,1,wood", "9,1,wood", "10,1,wood", "11,1,wood", "4,2,wood", "5,2,wood", "6,2,wood", "7,2,wood", "8,2,wood", "9,2,wood", "4,3,wood", "5,3,wood", "6,3,wood", "7,3,wood", "8,3,wood", "9,3,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "11,2,wood", "11,3,wood", "5,5,dark", "6,5,dark", "5,6,dark", "6,6,dark", "5,7,dark", "6,7,dark", "5,8,dark", "6,8,dark"] }], "walls": [], "members": [{ "id": "ishxncagje", "char": "Maren Holloway", "level": 9 }], "defenders": [], "basics": [{ "id": "smp0283", "o": "ishxncagje", "type": "dining", "name": "", "size": "roomy", "f": "a3jzwntxuk", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"], "tx": "parquet" }, { "id": "smp0286", "o": "ishxncagje", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "f": "smpfloor2", "cells": ["4,0", "5,0", "4,1", "5,1"], "tx": "dark" }], "specials": [{ "id": "smp0276", "o": "ishxncagje", "key": "workshop", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"] }, { "id": "smp0278", "o": "ishxncagje", "key": "library", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["7,5", "8,5", "9,5", "10,5", "7,6", "8,6", "9,6", "10,6", "7,7", "8,7", "9,7", "10,7", "7,8", "8,8", "9,8", "10,8"] }, { "id": "smp0280", "o": "ishxncagje", "key": "greenhouse", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["12,1", "13,1", "14,1", "15,1", "12,2", "13,2", "14,2", "15,2", "12,3", "13,3", "14,3", "15,3", "12,4", "13,4", "14,4", "15,4"] }, { "id": "smp0282", "o": "ishxncagje", "key": "garden", "vast": false, "name": "แปลงสมุนไพร", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["-8,1", "-7,1", "-6,1", "-5,1", "-8,2", "-7,2", "-6,2", "-5,2", "-8,3", "-7,3", "-6,3", "-5,3", "-8,4", "-7,4", "-6,4", "-5,4"] }] } }, { "n": 3, "ts": 17977716e5, "meta": { "fr": [-13, -7, 25, 20], "fl": 3, "lv": [["Maren Holloway", 9]], "wall": 0, "rooms": [["smp0276", "Workshop", "roomy", 16], ["smp0278", "Library", "roomy", 16], ["smp0280", "Greenhouse", "roomy", 16], ["smp0282", "แปลงสมุนไพร", "roomy", 16], ["smp0283", "Dining Room", "roomy", 16], ["smp0284", "Kitchen", "cramped", 4], ["smp0285", "Parlor", "roomy", 16], ["smp0286", "ห้อง Maren", "cramped", 4], ["smp0287", "ห้องรับรอง", "cramped", 4], ["smp0288", "ห้องเก็บของ", "cramped", 4]] }, "data": { "kind": "land", "floors": [{ "id": "smpbase1", "name": "ใต้ดิน 1", "halls": ["5,1", "6,1", "7,1", "8,1", "9,1", "10,1", "11,1"], "stairs": ["11,2,s", "11,3,s"], "doors": [], "art": [{ "id": "smp0253", "k": "s", "p": [-20, 60], "m": "mushroom", "w": 10, "r": 0, "o": 1 }, { "id": "smp0254", "k": "s", "p": [-14, 46], "m": "mushroom", "w": 7, "r": 0, "o": 1 }, { "id": "smp0255", "k": "s", "p": [-46, 2], "m": "mushroom", "w": 9, "r": 0, "o": 1 }, { "id": "smp0256", "k": "s", "p": [-80, 46], "m": "mushroom", "w": 8, "r": 0, "o": 1 }, { "id": "smp0257", "k": "s", "p": [-20, 6], "m": "stalag", "w": 12, "r": 0, "o": 1 }, { "id": "smp0258", "k": "s", "p": [-72, 62], "m": "stalag", "w": 10, "r": 0, "o": 1 }, { "id": "smp0259", "k": "s", "p": [-81, 20], "m": "crystal", "w": 12, "r": 0, "o": 1 }, { "id": "smp0260", "k": "s", "p": [-90, -14], "m": "crystal", "w": 8, "r": 0, "o": 1 }, { "id": "smp0261", "k": "s", "p": [-58, 46], "m": "lily", "w": 8, "r": 0, "o": 1 }, { "id": "smp0262", "k": "s", "p": [42, 16], "m": "beam", "w": 18, "r": 90, "o": 1 }, { "id": "smp0263", "k": "s", "p": [4, 35], "m": "beam", "w": 18, "r": 60, "o": 1 }, { "id": "smp0264", "k": "s", "p": [-97, -52], "m": "ladder", "w": 11, "r": 0, "o": 1 }, { "id": "smp0265", "k": "s", "p": [65, 13], "m": "torch", "w": 6, "r": 0, "o": 1 }, { "id": "smp0266", "k": "s", "p": [100, 13], "m": "torch", "w": 6, "r": 0, "o": 1 }, { "id": "smp0267", "k": "s", "p": [85, 20], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0268", "k": "s", "p": [95, 26], "m": "keg", "w": 9, "r": 0, "o": 1 }, { "id": "smp0269", "k": "s", "p": [85, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0270", "k": "s", "p": [94, 35], "m": "sack", "w": 8, "r": 0, "o": 1 }, { "id": "smp0271", "k": "t", "p": [-54, 33], "w": 6, "t": "แอ่งน้ำ", "o": 1 }, { "id": "smp0272", "k": "t", "p": [-74, -52], "w": 5, "t": "ทางขึ้นไปในป่า", "o": 1 }, { "id": "smp0289", "k": "c", "m": "cave", "p": [-10, -6, 1, -11, -5, 2, -10, -4, 1, -10, -3, 1, -10, -2, 2, -9, -1, 7, -9, 0, 8, -9, 1, 9, 2, 1, 4, -9, 2, 2, -4, 2, 4, 1, 2, 3, -9, 3, 1, -3, 3, 5, -9, 4, 2, -3, 4, 3, -8, 5, 1, -3, 5, 3, -8, 6, 3, -2, 6, 1, -6, 7, 1, -4, 7, 2], "o": 1 }, { "id": "smp0290", "k": "c", "m": "water", "p": [-7, 2, 3, -8, 3, 5, -7, 4, 4, -7, 5, 4], "o": 1 }, { "id": "smp0291", "k": "c", "m": "moss", "p": [-5, 6, 3, -5, 7, 1], "o": 1 }], "b": 1, "ht": ["5,1,stone", "6,1,stone", "7,1,stone", "8,1,stone", "9,1,stone", "10,1,stone", "11,1,stone"] }, { "id": "a3jzwntxuk", "name": "ชั้น 1", "halls": ["0,4", "1,4", "2,4", "3,4", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8", "8,2", "9,2", "8,3", "9,3", "10,0", "11,0", "10,1", "11,1"], "stairs": ["11,2,s", "11,3,s", "10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0060", "k": "l", "p": [50, 103, 70, 103, 70, 122, 50, 122], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0061", "k": "l", "p": [50, 168, 70, 168, 70, 174, 50, 174], "m": "none", "f": "tcobble", "z": 1 }, { "id": "smp0062", "k": "l", "p": [-35, 24, -1, 24, -1, 36, -35, 36], "m": "none", "f": "tdirt", "z": 1 }, { "id": "smp0047", "k": "l", "p": [43, 122, 77, 122, 77, 131, 43, 131], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0048", "k": "l", "p": [43, 159, 77, 159, 77, 168, 43, 168], "m": "none", "f": "tstone", "z": 1 }, { "id": "smp0049", "k": "l", "p": [48, 122, 72, 122, 72, 168, 48, 168], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0050", "k": "l", "p": [46, 121, 49, 121, 49, 169, 46, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0051", "k": "l", "p": [45, 120, 50, 120, 50, 124, 45, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0052", "k": "l", "p": [45, 135, 50, 135, 50, 139, 45, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0053", "k": "l", "p": [45, 151, 50, 151, 50, 155, 45, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0054", "k": "l", "p": [45, 166, 50, 166, 50, 170, 45, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0055", "k": "l", "p": [72, 121, 74, 121, 74, 169, 72, 169], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0056", "k": "l", "p": [71, 120, 75, 120, 75, 124, 71, 124], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0057", "k": "l", "p": [71, 135, 75, 135, 75, 139, 71, 139], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0058", "k": "l", "p": [71, 151, 75, 151, 75, 155, 71, 155], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0059", "k": "l", "p": [71, 166, 75, 166, 75, 170, 71, 170], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0063", "k": "l", "p": [147, 109, 159, 109, 159, 132, 147, 132], "m": "none", "f": "twood", "z": 1 }, { "id": "smp0064", "k": "s", "p": [174, 129], "m": "boat", "w": 26, "r": 4, "o": 0 }, { "id": "smp0065", "k": "s", "p": [153, 128], "m": "ropecoil", "w": 6, "r": 0, "o": 0 }, { "id": "smp0066", "k": "l", "p": [35, 90, 85, 90, 85, 103, 35, 103], "m": "none", "f": "tdark", "z": 1 }, { "id": "smp0067", "k": "s", "p": [60, 106], "m": "porchsteps", "w": 20, "r": 0, "o": 0 }, { "id": "smp0068", "k": "s", "p": [44, 95], "m": "bench", "w": 13, "r": 0, "o": 0 }, { "id": "smp0069", "k": "s", "p": [79, 96], "m": "plant", "w": 8, "r": 0, "o": 0 }, { "id": "smp0070", "k": "l", "p": [-35, 38, -35, 55, -85, 55, -85, 5, -35, 5, -35, 22], "m": "fence" }, { "id": "smp0071", "k": "s", "p": [-14, 9], "m": "lumber", "w": 16, "r": 0, "o": 0 }, { "id": "smp0072", "k": "s", "p": [-15, -2], "m": "lumber", "w": 14, "r": 0, "o": 0 }, { "id": "smp0073", "k": "s", "p": [-27, 15], "m": "stump", "w": 8, "r": 0, "o": 0 }, { "id": "smp0074", "k": "s", "p": [-22, 47], "m": "wheelbarrow", "w": 11, "r": 60, "o": 0 }, { "id": "smp0075", "k": "s", "p": [-16, 70], "m": "wagon", "w": 22, "r": 90, "o": 0 }, { "id": "smp0076", "k": "s", "p": [-54, 92], "m": "fire", "w": 12, "r": 0, "o": 0 }, { "id": "smp0077", "k": "s", "p": [-54, 77], "m": "log", "w": 16, "r": 0, "o": 0 }, { "id": "smp0078", "k": "s", "p": [-71, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0079", "k": "s", "p": [-37, 93], "m": "log", "w": 16, "r": 90, "o": 0 }, { "id": "smp0080", "k": "s", "p": [80, 112], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0081", "k": "s", "p": [96, 110], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0082", "k": "s", "p": [112, 107], "m": "steps", "w": 15, "r": 0, "o": 0 }, { "id": "smp0083", "k": "s", "p": [128, 98], "m": "well", "w": 16, "r": 0, "o": 0 }, { "id": "smp0084", "k": "s", "p": [139, 101], "m": "bucket", "w": 5, "r": 0, "o": 0 }, { "id": "smp0085", "k": "s", "p": [186, 6], "m": "fruittree", "w": 18, "r": 239, "o": 0 }, { "id": "smp0086", "k": "s", "p": [210, 4], "m": "fruittree", "w": 18, "r": 137, "o": 0 }, { "id": "smp0087", "k": "s", "p": [188, 30], "m": "fruittree", "w": 18, "r": 278, "o": 0 }, { "id": "smp0088", "k": "s", "p": [212, 28], "m": "fruittree", "w": 18, "r": 351, "o": 0 }, { "id": "smp0089", "k": "s", "p": [186, 54], "m": "fruittree", "w": 18, "r": 18, "o": 0 }, { "id": "smp0090", "k": "s", "p": [210, 53], "m": "fruittree", "w": 18, "r": 150, "o": 0 }, { "id": "smp0091", "k": "s", "p": [199, 73], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0092", "k": "s", "p": [212, 74], "m": "beehive", "w": 9, "r": 0, "o": 0 }, { "id": "smp0093", "k": "s", "p": [199, 42], "m": "basket", "w": 7, "r": 0, "o": 0 }, { "id": "smp0094", "k": "s", "p": [143, -14], "m": "clothesline", "w": 24, "r": 0, "o": 0 }, { "id": "smp0095", "k": "s", "p": [143, 70], "m": "coop", "w": 15, "r": 0, "o": 0 }, { "id": "smp0096", "k": "s", "p": [182, 96], "m": "picnic", "w": 18, "r": 15, "o": 0 }, { "id": "smp0097", "k": "s", "p": [-55, 137], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0098", "k": "s", "p": [-15, 127], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0099", "k": "s", "p": [105, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0100", "k": "s", "p": [134, 126], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0101", "k": "s", "p": [220, 117], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0102", "k": "s", "p": [15, 164], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0103", "k": "s", "p": [146, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0104", "k": "s", "p": [180, 154], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0105", "k": "s", "p": [96, 165], "m": "reeds", "w": 9, "r": 0, "o": 0 }, { "id": "smp0106", "k": "s", "p": [12, 138], "m": "lily", "w": 8, "r": 0, "o": 0 }, { "id": "smp0107", "k": "s", "p": [22, 149], "m": "lily", "w": 8, "r": 70, "o": 0 }, { "id": "smp0108", "k": "s", "p": [102, 150], "m": "lily", "w": 8, "r": 140, "o": 0 }, { "id": "smp0109", "k": "s", "p": [215, 132], "m": "lily", "w": 8, "r": 210, "o": 0 }, { "id": "smp0110", "k": "s", "p": [-66, 138], "m": "rock", "w": 11, "r": 0, "o": 0 }, { "id": "smp0111", "k": "s", "p": [-47, 163], "m": "rock", "w": 10, "r": 80, "o": 0 }, { "id": "smp0112", "k": "s", "p": [30, 126], "m": "rock", "w": 8, "r": 160, "o": 0 }, { "id": "smp0113", "k": "s", "p": [90, 125], "m": "rock", "w": 7, "r": 240, "o": 0 }, { "id": "smp0114", "k": "s", "p": [205, 154], "m": "rock", "w": 11, "r": 320, "o": 0 }, { "id": "smp0115", "k": "s", "p": [137, 159], "m": "rock", "w": 9, "r": 359, "o": 0 }, { "id": "smp0116", "k": "s", "p": [-26, 166], "m": "rock", "w": 7, "r": 359, "o": 0 }, { "id": "smp0117", "k": "s", "p": [13, 97], "m": "flower", "w": 7, "r": 0, "o": 0 }, { "id": "smp0118", "k": "s", "p": [26, 96], "m": "bluebell", "w": 7, "r": 50, "o": 0 }, { "id": "smp0119", "k": "s", "p": [95, 96], "m": "flower", "w": 7, "r": 100, "o": 0 }, { "id": "smp0120", "k": "s", "p": [107, 96], "m": "bluebell", "w": 7, "r": 150, "o": 0 }, { "id": "smp0121", "k": "s", "p": [-106, 189], "m": "bush", "w": 11, "r": 0, "o": 0 }, { "id": "smp0122", "k": "s", "p": [-46, 192], "m": "tree", "w": 17, "r": 40, "o": 0 }, { "id": "smp0123", "k": "s", "p": [16, 193], "m": "tree", "w": 17, "r": 80, "o": 0 }, { "id": "smp0124", "k": "s", "p": [104, 192], "m": "bush", "w": 11, "r": 120, "o": 0 }, { "id": "smp0125", "k": "s", "p": [170, 191], "m": "tree", "w": 17, "r": 160, "o": 0 }, { "id": "smp0126", "k": "s", "p": [230, 192], "m": "tree", "w": 17, "r": 200, "o": 0 }, { "id": "smp0127", "k": "s", "p": [228, 160], "m": "bush", "w": 11, "r": 240, "o": 0 }, { "id": "smp0128", "k": "s", "p": [86, 166], "m": "sign", "w": 9, "r": 0, "o": 0 }, { "id": "smp0129", "k": "s", "p": [40, 170], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0130", "k": "s", "p": [40, 118], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0131", "k": "s", "p": [80, 119], "m": "lamppost", "w": 9, "r": 0, "o": 0 }, { "id": "smp0132", "k": "t", "p": [20, -52], "w": 10, "t": "Elmshade Wood", "o": 0 }, { "id": "smp0133", "k": "t", "p": [210, 181], "w": 8, "t": "ไป Elmsgate", "o": 0 }, { "id": "smp0134", "k": "t", "p": [-97, -38], "w": 6, "t": "ทางออกจากถ้ำ", "o": 0 }, { "id": "smp0135", "k": "s", "p": [-97, -52], "m": "ladder", "w": 11, "r": 0, "o": 0 }, { "id": "smp0001", "k": "s", "p": [-64, -44], "m": "pine", "w": 19, "r": 358, "o": 0 }, { "id": "smp0002", "k": "s", "p": [-31, -47], "m": "pine", "w": 15, "r": 0, "o": 0 }, { "id": "smp0003", "k": "s", "p": [59, -51], "m": "tree", "w": 21, "r": 39, "o": 0 }, { "id": "smp0004", "k": "s", "p": [-107, -3], "m": "pine", "w": 22, "r": 195, "o": 0 }, { "id": "smp0005", "k": "s", "p": [-48, -31], "m": "tree", "w": 24, "r": 72, "o": 0 }, { "id": "smp0006", "k": "s", "p": [-118, 14], "m": "pine", "w": 15, "r": 32, "o": 0 }, { "id": "smp0007", "k": "s", "p": [10, -41], "m": "autumn", "w": 24, "r": 123, "o": 0 }, { "id": "smp0008", "k": "s", "p": [201, -26], "m": "pine", "w": 21, "r": 76, "o": 0 }, { "id": "smp0009", "k": "s", "p": [205, -50], "m": "tree", "w": 17, "r": 248, "o": 0 }, { "id": "smp0010", "k": "s", "p": [110, -37], "m": "pine", "w": 17, "r": 18, "o": 0 }, { "id": "smp0011", "k": "s", "p": [238, -24], "m": "tree", "w": 15, "r": 231, "o": 0 }, { "id": "smp0012", "k": "s", "p": [-101, 26], "m": "pine", "w": 16, "r": 135, "o": 0 }, { "id": "smp0013", "k": "s", "p": [237, -52], "m": "autumn", "w": 18, "r": 37, "o": 0 }, { "id": "smp0014", "k": "s", "p": [180, -41], "m": "tree", "w": 22, "r": 110, "o": 0 }, { "id": "smp0015", "k": "s", "p": [220, -43], "m": "tree", "w": 22, "r": 65, "o": 0 }, { "id": "smp0016", "k": "s", "p": [233, 22], "m": "tree", "w": 19, "r": 198, "o": 0 }, { "id": "smp0017", "k": "s", "p": [237, 39], "m": "tree", "w": 18, "r": 46, "o": 0 }, { "id": "smp0018", "k": "s", "p": [-113, 40], "m": "tree", "w": 20, "r": 294, "o": 0 }, { "id": "smp0019", "k": "s", "p": [-47, -53], "m": "pine", "w": 18, "r": 55, "o": 0 }, { "id": "smp0020", "k": "s", "p": [-20, -31], "m": "pine", "w": 19, "r": 145, "o": 0 }, { "id": "smp0021", "k": "s", "p": [-82, -54], "m": "pine", "w": 20, "r": 277, "o": 0 }, { "id": "smp0022", "k": "s", "p": [169, -57], "m": "pine", "w": 21, "r": 263, "o": 0 }, { "id": "smp0023", "k": "s", "p": [-112, -19], "m": "tree", "w": 17, "r": 165, "o": 0 }, { "id": "smp0024", "k": "s", "p": [150, -38], "m": "tree", "w": 19, "r": 295, "o": 0 }, { "id": "smp0025", "k": "s", "p": [83, -58], "m": "tree", "w": 19, "r": 156, "o": 0 }, { "id": "smp0026", "k": "s", "p": [221, -18], "m": "pine", "w": 23, "r": 296, "o": 0 }, { "id": "smp0027", "k": "s", "p": [169, -22], "m": "autumn", "w": 24, "r": 347, "o": 0 }, { "id": "smp0028", "k": "s", "p": [-114, -48], "m": "autumn", "w": 17, "r": 140, "o": 0 }, { "id": "smp0029", "k": "s", "p": [-18, -55], "m": "pine", "w": 20, "r": 291, "o": 0 }, { "id": "smp0030", "k": "s", "p": [146, -56], "m": "tree", "w": 17, "r": 118, "o": 0 }, { "id": "smp0031", "k": "s", "p": [-111, 72], "m": "pine", "w": 17, "r": 354, "o": 0 }, { "id": "smp0032", "k": "s", "p": [238, 64], "m": "tree", "w": 16, "r": 164, "o": 0 }, { "id": "smp0033", "k": "s", "p": [94, -42], "m": "pine", "w": 18, "r": 64, "o": 0 }, { "id": "smp0034", "k": "s", "p": [235, -2], "m": "pine", "w": 19, "r": 13, "o": 0 }, { "id": "smp0035", "k": "s", "p": [127, -59], "m": "tree", "w": 16, "r": 302, "o": 0 }, { "id": "smp0036", "k": "s", "p": [123, -45], "m": "pine", "w": 16, "r": 7, "o": 0 }, { "id": "smp0037", "k": "s", "p": [-78, -23], "m": "tree", "w": 18, "r": 222, "o": 0 }, { "id": "smp0038", "k": "s", "p": [237, 83], "m": "tree", "w": 20, "r": 142, "o": 0 }, { "id": "smp0039", "k": "s", "p": [106, -58], "m": "tree", "w": 15, "r": 290, "o": 0 }, { "id": "smp0040", "k": "s", "p": [78, -41], "m": "tree", "w": 17, "r": 314, "o": 0 }, { "id": "smp0041", "k": "s", "p": [-92, -19], "m": "autumn", "w": 16, "r": 122, "o": 0 }, { "id": "smp0042", "k": "s", "p": [134, -31], "m": "tree", "w": 19, "r": 254, "o": 0 }, { "id": "smp0043", "k": "s", "p": [28, -40], "m": "tree", "w": 17, "r": 241, "o": 0 }, { "id": "smp0044", "k": "s", "p": [220, -59], "m": "tree", "w": 16, "r": 341, "o": 0 }, { "id": "smp0045", "k": "s", "p": [-64, -59], "m": "tree", "w": 17, "r": 97, "o": 0 }, { "id": "smp0046", "k": "s", "p": [-4, -30], "m": "autumn", "w": 16, "r": 210, "o": 0 }, { "id": "smp0136", "k": "l", "p": [120, 10, 160, 10, 160, 50, 120, 50], "m": "metal", "z": 1 }, { "id": "smp0137", "k": "l", "p": [0, 0, 120, 0, 120, 50, 110, 50, 110, 90, 10, 90, 10, 50, 0, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0138", "k": "s", "p": [60, 90], "m": "ddoor", "w": 20, "r": 180, "o": 1 }, { "id": "smp0139", "k": "s", "p": [0, 30], "m": "ddoor", "w": 20, "r": 270, "e": 1, "o": 1 }, { "id": "smp0140", "k": "s", "p": [25, 40], "m": "door", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0141", "k": "s", "p": [60, 40], "m": "arch", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0142", "k": "s", "p": [80, 15], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0143", "k": "s", "p": [100, 15], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0144", "k": "s", "p": [110, 0], "m": "door", "w": 10, "r": 0, "o": 1 }, { "id": "smp0145", "k": "s", "p": [50, 75], "m": "arch", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0146", "k": "s", "p": [70, 75], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0147", "k": "s", "p": [120, 45], "m": "door", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0148", "k": "s", "p": [140, 50], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0149", "k": "s", "p": [20, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0150", "k": "s", "p": [60, 0], "m": "window", "w": 20, "r": 0, "e": 1, "o": 1 }, { "id": "smp0151", "k": "s", "p": [90, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0152", "k": "s", "p": [30, 90], "m": "bay", "w": 20, "r": 180, "e": 1, "o": 1 }, { "id": "smp0153", "k": "s", "p": [90, 90], "m": "bay", "w": 20, "r": 180, "e": 1, "o": 1 }, { "id": "smp0154", "k": "s", "p": [10, 70], "m": "window", "w": 10, "r": 270, "e": 1, "o": 1 }, { "id": "smp0155", "k": "s", "p": [110, 75], "m": "window", "w": 10, "r": 90, "e": 1, "o": 1 }, { "id": "smp0156", "k": "s", "p": [140, 10], "m": "window", "w": 30, "r": 0, "e": 1, "o": 1 }, { "id": "smp0157", "k": "s", "p": [160, 30], "m": "window", "w": 30, "r": 90, "e": 1, "o": 1 }, { "id": "smp0158", "k": "s", "p": [10, 6], "m": "workbench", "w": 16, "r": 0, "o": 1 }, { "id": "smp0159", "k": "s", "p": [24, 5], "m": "toolbox", "w": 6, "r": 0, "o": 1 }, { "id": "smp0160", "k": "s", "p": [33, 8], "m": "loom", "w": 11, "r": 0, "o": 1 }, { "id": "smp0161", "k": "s", "p": [21, 21], "m": "table", "w": 15, "r": 0, "o": 1 }, { "id": "smp0162", "k": "s", "p": [35, 21], "m": "mannequin", "w": 7, "r": 0, "o": 1 }, { "id": "smp0163", "k": "s", "p": [35, 35], "m": "crate", "w": 8, "r": 0, "o": 1 }, { "id": "smp0164", "k": "s", "p": [6, 15], "m": "grindstone", "w": 7, "r": 0, "o": 1 }, { "id": "smp0165", "k": "s", "p": [49, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0166", "k": "s", "p": [60, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0167", "k": "s", "p": [71, 10], "m": "chair", "w": 6, "r": 0, "o": 1 }, { "id": "smp0168", "k": "s", "p": [60, 18], "m": "longtable", "w": 30, "r": 0, "o": 1 }, { "id": "smp0169", "k": "s", "p": [49, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0170", "k": "s", "p": [60, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0171", "k": "s", "p": [71, 26], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0172", "k": "s", "p": [45, 35], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0173", "k": "s", "p": [76, 34], "m": "cupboard", "w": 9, "r": 90, "o": 1 }, { "id": "smp0174", "k": "s", "p": [86, 5], "m": "stove", "w": 9, "r": 0, "o": 1 }, { "id": "smp0175", "k": "s", "p": [95, 5], "m": "sink", "w": 8, "r": 0, "o": 1 }, { "id": "smp0176", "k": "s", "p": [90, 16], "m": "butcher", "w": 6, "r": 0, "o": 1 }, { "id": "smp0177", "k": "s", "p": [89, 24], "m": "bench", "w": 14, "r": 0, "o": 1 }, { "id": "smp0178", "k": "s", "p": [115, 6], "m": "icebox", "w": 8, "r": 0, "o": 1 }, { "id": "smp0179", "k": "s", "p": [105, 5], "m": "sack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0180", "k": "s", "p": [5, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0181", "k": "s", "p": [60, 72], "m": "runner", "w": 28, "r": 90, "o": 1 }, { "id": "smp0182", "k": "s", "p": [55, 54], "m": "coatrack", "w": 7, "r": 0, "o": 1 }, { "id": "smp0183", "k": "s", "p": [66, 54], "m": "clock", "w": 7, "r": 0, "o": 1 }, { "id": "smp0184", "k": "s", "p": [30, 69], "m": "rug", "w": 22, "r": 0, "o": 1 }, { "id": "smp0185", "k": "s", "p": [30, 55], "m": "fireplace", "w": 16, "r": 0, "o": 1 }, { "id": "smp0186", "k": "s", "p": [30, 81], "m": "sofa", "w": 17, "r": 180, "o": 1 }, { "id": "smp0187", "k": "s", "p": [30, 70], "m": "coffee", "w": 10, "r": 0, "o": 1 }, { "id": "smp0188", "k": "s", "p": [17, 62], "m": "armchair", "w": 9, "r": 300, "o": 1 }, { "id": "smp0189", "k": "s", "p": [43, 62], "m": "armchair", "w": 9, "r": 60, "o": 1 }, { "id": "smp0190", "k": "s", "p": [15, 84], "m": "gramophone", "w": 7, "r": 0, "o": 1 }, { "id": "smp0191", "k": "s", "p": [80, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0192", "k": "s", "p": [97, 54], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0193", "k": "s", "p": [106, 63], "m": "shelf", "w": 14, "r": 90, "o": 1 }, { "id": "smp0194", "k": "s", "p": [90, 74], "m": "rugblue", "w": 22, "r": 0, "o": 1 }, { "id": "smp0195", "k": "s", "p": [90, 71], "m": "desk", "w": 14, "r": 0, "o": 1 }, { "id": "smp0196", "k": "s", "p": [90, 78], "m": "chair", "w": 6, "r": 180, "o": 1 }, { "id": "smp0197", "k": "s", "p": [105, 85], "m": "globe", "w": 7, "r": 0, "o": 1 }, { "id": "smp0198", "k": "s", "p": [75, 64], "m": "books", "w": 6, "r": 0, "o": 1 }, { "id": "smp0199", "k": "s", "p": [75, 85], "m": "lamp", "w": 6, "r": 0, "o": 1 }, { "id": "smp0200", "k": "s", "p": [132, 16], "m": "flowerbed", "w": 16, "r": 0, "o": 1 }, { "id": "smp0201", "k": "s", "p": [150, 16], "m": "veggie", "w": 15, "r": 0, "o": 1 }, { "id": "smp0202", "k": "s", "p": [140, 30], "m": "fruittree", "w": 15, "r": 0, "o": 1 }, { "id": "smp0203", "k": "s", "p": [155, 30], "m": "fern", "w": 8, "r": 0, "o": 1 }, { "id": "smp0204", "k": "s", "p": [125, 29], "m": "fern", "w": 8, "r": 0, "o": 1 }, { "id": "smp0205", "k": "s", "p": [151, 44], "m": "flowerbed", "w": 14, "r": 0, "o": 1 }, { "id": "smp0206", "k": "s", "p": [126, 37], "m": "wateringcan", "w": 5, "r": 0, "o": 1 }, { "id": "smp0207", "k": "s", "p": [-70, 17], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0208", "k": "s", "p": [-50, 17], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0209", "k": "s", "p": [-70, 30], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0210", "k": "s", "p": [-50, 30], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0211", "k": "s", "p": [-70, 43], "m": "veggie", "w": 17, "r": 0, "o": 1 }, { "id": "smp0212", "k": "s", "p": [-50, 43], "m": "flowerbed", "w": 17, "r": 0, "o": 1 }, { "id": "smp0213", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [-3, -3, 40, 53] }, { "id": "smp0214", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [7, 50, 50, 94] }, { "id": "smp0215", "k": "r", "m": "shingle", "y": "gable", "r": 90, "p": [70, 50, 113, 94] }, { "id": "smp0216", "k": "r", "m": "shingle", "y": "shed", "r": 0, "p": [34, 88, 86, 105] }, { "id": "smp0217", "k": "r", "m": "glass", "y": "gable", "r": 90, "p": [119, 9, 161, 51] }, { "id": "smp0293", "k": "c", "m": "grass", "p": [1, -4, 10, -4, -3, 20, -8, -2, 30, -10, -1, 33, -10, 0, 33, -10, 1, 33, -10, 2, 33, -11, 3, 34, -11, 4, 34, -11, 5, 34, -11, 6, 34, -11, 7, 34, -12, 8, 35, -12, 9, 37, -12, 10, 37, -12, 11, 37, -13, 12, 27, -13, 13, 8, 14, 15, 11, -5, 16, 30, -13, 19, 38], "o": 0 }, { "id": "smp0294", "k": "c", "m": "forest", "p": [-13, -7, 38, -13, -6, 38, -13, -5, 38, -13, -4, 14, 11, -4, 14, -13, -3, 9, 16, -3, 9, -13, -2, 5, 22, -2, 3, -13, -1, 3, 23, -1, 2, -13, 0, 3, 23, 0, 2, -13, 1, 3, 23, 1, 2, -13, 2, 3, 23, 2, 2, -13, 3, 2, 23, 3, 2, -13, 4, 2, 23, 4, 2, -13, 5, 2, 23, 5, 2, -13, 6, 2, 23, 6, 2, -13, 7, 2, 23, 7, 2, -13, 8, 1, 23, 8, 2, -13, 9, 1, -13, 10, 1, -13, 11, 1], "o": 0 }, { "id": "smp0295", "k": "c", "m": "road", "p": [-13, 17, 38, -13, 18, 38], "o": 0 }, { "id": "smp0296", "k": "c", "m": "water", "p": [14, 12, 11, -5, 13, 30, -13, 14, 38, -13, 15, 27, -13, 16, 8], "o": 0 }], "fr": [-13, -7, 25, 20], "ht": ["0,4,wood", "1,4,wood", "2,4,wood", "3,4,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "5,5,wood", "6,5,wood", "5,6,wood", "6,6,wood", "5,7,wood", "6,7,wood", "5,8,wood", "6,8,wood", "8,2,wood", "9,2,wood", "8,3,wood", "9,3,wood", "10,0,stone", "11,0,stone", "10,1,stone", "11,1,stone"] }, { "id": "smpfloor2", "name": "ชั้น 2", "halls": ["8,0", "9,0", "10,0", "11,0", "8,1", "9,1", "10,1", "11,1", "4,2", "5,2", "6,2", "7,2", "8,2", "9,2", "4,3", "5,3", "6,3", "7,3", "8,3", "9,3", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "11,2", "11,3", "5,5", "6,5", "5,6", "6,6", "5,7", "6,7", "5,8", "6,8"], "stairs": ["10,2,n", "10,3,n"], "doors": [], "art": [{ "id": "smp0218", "k": "l", "p": [40, 0, 120, 0, 120, 50, 40, 50], "m": "wall", "f": "twood", "z": 1 }, { "id": "smp0219", "k": "l", "p": [50, 50, 50, 87, 70, 87, 70, 50], "m": "fence" }, { "id": "smp0220", "k": "s", "p": [55, 20], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0221", "k": "s", "p": [75, 20], "m": "door", "w": 10, "r": 180, "e": 1, "o": 1 }, { "id": "smp0222", "k": "s", "p": [60, 50], "m": "slide", "w": 20, "r": 180, "o": 1 }, { "id": "smp0223", "k": "s", "p": [50, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0224", "k": "s", "p": [70, 0], "m": "window", "w": 10, "r": 0, "e": 1, "o": 1 }, { "id": "smp0225", "k": "s", "p": [90, 0], "m": "window", "w": 10, "r": 0, "o": 1 }, { "id": "smp0226", "k": "s", "p": [40, 35], "m": "window", "w": 10, "r": 270, "o": 1 }, { "id": "smp0227", "k": "s", "p": [95, 50], "m": "window", "w": 20, "r": 180, "o": 1 }, { "id": "smp0228", "k": "s", "p": [120, 10], "m": "window", "w": 10, "r": 90, "o": 1 }, { "id": "smp0229", "k": "s", "p": [49, 10], "m": "bed", "w": 15, "r": 0, "o": 1 }, { "id": "smp0230", "k": "s", "p": [57, 4], "m": "nightstand", "w": 5, "r": 0, "o": 1 }, { "id": "smp0231", "k": "s", "p": [66, 10], "m": "single", "w": 15, "r": 0, "o": 1 }, { "id": "smp0232", "k": "s", "p": [76, 5], "m": "chest", "w": 7, "r": 0, "o": 1 }, { "id": "smp0233", "k": "s", "p": [89, 5], "m": "shelf", "w": 16, "r": 0, "o": 1 }, { "id": "smp0234", "k": "s", "p": [113, 5], "m": "dresser", "w": 10, "r": 0, "o": 1 }, { "id": "smp0235", "k": "s", "p": [46, 34], "m": "desk", "w": 13, "r": 270, "o": 1 }, { "id": "smp0236", "k": "s", "p": [53, 34], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0237", "k": "s", "p": [45, 45], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0238", "k": "s", "p": [82, 35], "m": "rugcircle", "w": 22, "r": 0, "o": 1 }, { "id": "smp0239", "k": "s", "p": [75, 35], "m": "armchair", "w": 9, "r": 270, "o": 1 }, { "id": "smp0240", "k": "s", "p": [89, 35], "m": "armchair", "w": 9, "r": 90, "o": 1 }, { "id": "smp0241", "k": "s", "p": [82, 35], "m": "tea", "w": 6, "r": 0, "o": 1 }, { "id": "smp0242", "k": "s", "p": [90, 24], "m": "shelf", "w": 12, "r": 0, "o": 1 }, { "id": "smp0243", "k": "s", "p": [56, 73], "m": "telescope", "w": 10, "r": 0, "o": 1 }, { "id": "smp0244", "k": "s", "p": [64, 74], "m": "stool", "w": 5, "r": 0, "o": 1 }, { "id": "smp0245", "k": "s", "p": [66, 55], "m": "plant", "w": 7, "r": 0, "o": 1 }, { "id": "smp0246", "k": "r", "m": "slate", "y": "hip", "r": 0, "p": [37, -3, 123, 53] }, { "id": "smp0247", "k": "s", "p": [108, 12], "m": "stack", "w": 9, "r": 0, "o": 1 }], "ht": ["8,0,wood", "9,0,wood", "10,0,wood", "11,0,wood", "8,1,wood", "9,1,wood", "10,1,wood", "11,1,wood", "4,2,wood", "5,2,wood", "6,2,wood", "7,2,wood", "8,2,wood", "9,2,wood", "4,3,wood", "5,3,wood", "6,3,wood", "7,3,wood", "8,3,wood", "9,3,wood", "4,4,wood", "5,4,wood", "6,4,wood", "7,4,wood", "8,4,wood", "9,4,wood", "10,4,wood", "11,4,wood", "11,2,wood", "11,3,wood", "5,5,dark", "6,5,dark", "5,6,dark", "6,6,dark", "5,7,dark", "6,7,dark", "5,8,dark", "6,8,dark"] }], "walls": [], "members": [{ "id": "ishxncagje", "char": "Maren Holloway", "level": 9 }], "defenders": [], "basics": [{ "id": "smp0283", "o": "ishxncagje", "type": "dining", "name": "", "size": "roomy", "f": "a3jzwntxuk", "cells": ["4,0", "5,0", "6,0", "7,0", "4,1", "5,1", "6,1", "7,1", "4,2", "5,2", "6,2", "7,2", "4,3", "5,3", "6,3", "7,3"], "tx": "parquet" }, { "id": "smp0284", "o": "ishxncagje", "type": "kitchen", "name": "", "size": "cramped", "f": "a3jzwntxuk", "cells": ["8,0", "9,0", "8,1", "9,1"], "tx": "stone" }, { "id": "smp0285", "o": "ishxncagje", "type": "parlor", "name": "", "size": "roomy", "f": "a3jzwntxuk", "cells": ["1,5", "2,5", "3,5", "4,5", "1,6", "2,6", "3,6", "4,6", "1,7", "2,7", "3,7", "4,7", "1,8", "2,8", "3,8", "4,8"], "tx": "dark" }, { "id": "smp0286", "o": "ishxncagje", "type": "bedroom", "name": "ห้อง Maren", "size": "cramped", "f": "smpfloor2", "cells": ["4,0", "5,0", "4,1", "5,1"], "tx": "dark" }, { "id": "smp0287", "o": "ishxncagje", "type": "bedroom", "name": "ห้องรับรอง", "size": "cramped", "f": "smpfloor2", "cells": ["6,0", "7,0", "6,1", "7,1"], "tx": "dark" }, { "id": "smp0288", "o": "ishxncagje", "type": "storage", "name": "ห้องเก็บของ", "size": "cramped", "f": "smpbase1", "cells": ["8,2", "9,2", "8,3", "9,3"], "tx": "stone" }], "specials": [{ "id": "smp0276", "o": "ishxncagje", "key": "workshop", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["0,0", "1,0", "2,0", "3,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "2,2", "3,2", "0,3", "1,3", "2,3", "3,3"] }, { "id": "smp0278", "o": "ishxncagje", "key": "library", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["7,5", "8,5", "9,5", "10,5", "7,6", "8,6", "9,6", "10,6", "7,7", "8,7", "9,7", "10,7", "7,8", "8,8", "9,8", "10,8"] }, { "id": "smp0280", "o": "ishxncagje", "key": "greenhouse", "vast": false, "name": "", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["12,1", "13,1", "14,1", "15,1", "12,2", "13,2", "14,2", "15,2", "12,3", "13,3", "14,3", "15,3", "12,4", "13,4", "14,4", "15,4"] }, { "id": "smp0282", "o": "ishxncagje", "key": "garden", "vast": false, "name": "แปลงสมุนไพร", "haunted": false, "opt": [], "f": "a3jzwntxuk", "cells": ["-8,1", "-7,1", "-6,1", "-5,1", "-8,2", "-7,2", "-6,2", "-5,2", "-8,3", "-7,3", "-6,3", "-5,3", "-8,4", "-7,4", "-6,4", "-5,4"] }] } }], "v": 3 };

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
var str = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, "").slice(0, max).toWellFormed().replace(/\ufffd/g, "");
var int = (v, lo, hi, def = lo) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def;
};
var isId = (v) => typeof v === "string" && /^[a-z0-9]{4,20}$/.test(v);
var arr = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];
var url = (v) => {
  const s2 = str(v, 600).trim();
  return /^https:\/\/[^\s"'<>\\]+$/.test(s2) && URL.canParse(s2) && new URL(s2).hostname.includes(".") ? s2 : "";
};
var newId = (n = 10) => {
  const a = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(a, (b2) => "abcdefghijkmnpqrstuvwxyz23456789"[b2 % 32]).join("");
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
var cleanPlace = (b2) => {
  const p = PLACE[String(b2.place)] || bad("no_place");
  if (b2.kind === "mobile" && !p.port) bad("no_port");
  return { place: p.id, location: full(p) };
};
var cleanBase = (b2) => ({
  name: str(b2.name, 80).trim() || bad("no_name"),
  ...cleanPlace(b2),
  kind: b2.kind === "mobile" ? "mobile" : "land",
  tagline: str(b2.tagline, 160),
  story: str(b2.story, 6e3),
  images: arr(b2.images, 8).map((i) => ({ url: url(i && i.url), cap: str(i && i.cap, 120) })).filter((i) => i.url)
});
var dec = (v, a, b2) => Math.max(a, Math.min(b2, Math.round((Number(v) || 0) * 10) / 10));
var word2 = (v) => /^[a-z]{1,16}$/.test(v) ? v : "";
var cleanArt = (v) => arr(v, 800).filter(withId()).filter((a) => ["l", "g", "s", "t", "c", "r"].includes(a.k)).map((a) => {
  if (a.k === "c") {
    const q = arr(a.p, 9e3), p2 = [];
    for (let i = 0; i + 2 < q.length; i += 3) {
      const x = int(q[i], -REACH2, REACH2), y = int(q[i + 1], -REACH2, REACH2);
      p2.push(x, y, int(q[i + 2], 1, REACH2 - x + 1, 1));
    }
    return { id: a.id, k: "c", m: word2(a.m), p: p2, o: a.o ? 1 : 0 };
  }
  if (a.k === "r") {
    const p2 = arr(a.p, 4).map((n) => int(n, -REACH2 * 10, REACH2 * 10, 0));
    return isRoof(a) && p2.length === 4 && p2[2] !== p2[0] && p2[3] !== p2[1] ? { id: a.id, k: "r", m: a.m, y: a.y, r: [90, 180, 270].includes(a.r) ? a.r : 0, p: p2, ...a.a ? { a: 1 } : {} } : { p: [] };
  }
  const loose = a.k === "s" || a.k === "t", p = arr(a.p, loose ? 2 : 600).map((n) => loose ? dec(n, -REACH2 * 10, REACH2 * 10) : int(n, -REACH2 * 10, REACH2 * 10, 0));
  if (p.length % 2) p.pop();
  const o2 = { id: a.id, k: a.k, p };
  if (a.k !== "t") o2.m = word2(a.m);
  if (a.k !== "l") o2.w = loose ? dec(a.w, 2, 400) || 10 : int(a.w, 2, 400, 10);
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
    ...Array.isArray(f.ht) && f.ht.length ? { ht: cleanTiles(f.ht) } : {},
    ...["all", "none"].includes(f.look) ? { look: f.look } : {},
    ...((ups) => ups.length ? { up: ups } : {})([...new Set(arr(f.up, 80).filter(isId))])
  })).map((f) => trimTiles(f)).sort((a, b2) => (b2.b || 0) - (a.b || 0));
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
  size: has2(SIZES, r.size) ? r.size : "cramped",
  free: ["cramped", "roomy"].includes(r.free) ? r.free : "",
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
var newMember = (user, b2) => {
  const m = cleanMember(b2 || {});
  return { id: newId(), uid: user.uid, dname: str(user.name, 60), avatar: url(user.avatar), ...m, freeLevel: m.level, freeUsed: 0, freeDone: false };
};
function addLog(doc, o2, l, past = []) {
  const text = str(l.text, 6e3), rooms = [...new Map([...past, ...doc.specials, ...doc.basics].filter((r) => r.o === o2 || l.kind === "turn").map((r) => [r.id, r])).values()], refs = mention(l.rooms || {}, rooms, text, l.kind === "turn" ? 4 : 0);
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
    if (m.member?.freeDone) who.freeDone = true;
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
    if (!user.dm && Object.values(olds).some((old) => !specials.some((r) => r.id === old.id && r.key === old.key) && (who.hold || doc.members.some((m2) => m2.hold && m2.hold.plan.some((p2) => p2.sid === old.id))))) bad("turn_held", 409);
    const fresh2 = specials.filter((s2) => !olds[s2.id] || olds[s2.id].key !== s2.key), says = [];
    doc.specials = [...doc.specials.filter((r) => r.o !== mid), ...specials.filter((s2) => !fresh2.includes(s2))];
    for (const s2 of fresh2) {
      const first = doc.hauntedStart && mid === doc.founder && !doc.specials.some((r) => r.o === mid);
      doc.specials.push(s2);
      const t = hauntNew(doc, s2, first);
      if (t) says.push("- " + t);
    }
    if (says.length) addLog(doc, mid, { kind: "haunt", text: "ห้องใหม่ของฐานผีสิง\n" + says.join("\n") });
    doc.basics = [...doc.basics.filter((r) => r.o !== mid), ...mine(m.basics, 60, (r, o2) => cleanBasic(r, o2, before.basics.find((b2) => b2.id === r.id)))];
    const kept = new Set(arr(m.log, 2e4).map((l) => l && l.id));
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
  for (const k of ["base", "mine", "member", "revs"]) if (k in body && (!body[k] || typeof body[k] !== "object")) delete body[k];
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
    const nid2 = isId(body.id) && body.id.length >= 8 && body.id !== sample_default.doc.id ? body.id : newId(), had = await store.get(nid2);
    if (had) {
      if (had.doc.members.some((m2) => m2.id === had.doc.founder && m2.uid === user.uid)) return { doc: pub(had.doc, user) };
      bad("bad_id", 409);
    }
    const mine = (await store.list()).filter((r) => r.doc.members.some((m2) => m2.uid === user.uid)).length;
    if (mine >= MAX_PER_USER) bad("too_many", 409);
    const m = newMember(user, await fromRoster(store, user.uid, body.member));
    const now = Date.now();
    const doc = {
      id: nid2,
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
      if (doc.log.some((l) => l.id === tid)) return { doc: pub(doc, user), dup: true };
      if (m.hold) {
        if (m.hold.id === tid) return { doc: pub(doc, user), dup: true };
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
    if (file.size > MAX_PNG || sum > 9e6 || PNG.some((b2, n) => h[n] !== b2)) bad("bad_image");
    files.push({ file, name: str(form.get("n" + i), 40) || "ชั้น" });
  }
  const ok = await sync(store, env, id, files);
  if (!ok) bad("discord", 502);
  return { doc: pub((await store.get(id)).doc, user) };
}
var sampleDoc = () => {
  const d = JSON.parse(JSON.stringify(sample_default.doc));
  Object.assign(d, { name: d.name + " (ตัวอย่าง)", sv: sample_default.v, updated: Date.now() });
  for (const m of d.members) Object.assign(m, { uid: "sample", dname: "ฐานตัวอย่าง", avatar: "" });
  return d;
};
var sampleGrowth = async (store) => {
  for (const g of sample_default.growth) await store.putSnap(sample_default.doc.id, g.n, g.ts, g.meta, g.data);
};
var fresh = false;
async function freshSample(store) {
  const row = await store.get(sample_default.doc.id);
  if (!row || row.doc.sv === sample_default.v) return;
  const { invite, post: p, thread, pv, log } = row.doc, d = { ...sampleDoc(), invite, post: p, thread, pv: (pv || 0) + 1 };
  for (const l of d.log) {
    const was = log.find((x) => x.id === l.id);
    if (was && was.sent) l.sent = was.sent;
  }
  if (await store.update(d, row.ver)) await sampleGrowth(store);
}
async function guide(env, store, user) {
  if (!user || !user.dm) bad(user ? "forbidden" : "login", user ? 403 : 401);
  if (!env.DISCORD_WEBHOOK) bad("no_webhook", 503);
  const id = sample_default.doc.id;
  if (!await store.get(id)) {
    await store.insert({ ...sampleDoc(), invite: newId(16), post: {}, thread: "", pv: 1 });
    await sampleGrowth(store);
  }
  const doc = (await store.get(id)).doc, P2 = { thread: doc.post.thread || "", msg: doc.post.msg || "", guide: [...doc.post.guide || []] }, was = P2.thread;
  let err = null;
  try {
    await postGuide(env, P2, tagsOf(env, doc));
  } catch (e) {
    err = e;
    console.error(e.message);
  }
  for (let i = 0; i < 6; i++) {
    const row = await store.get(id);
    Object.assign(row.doc.post, P2);
    if (P2.thread) row.doc.thread = `https://discord.com/channels/${env.GUILD_ID}/${P2.thread}`;
    if (P2.thread !== was) {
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
async function levels(store) {
  const seen = /* @__PURE__ */ new Map();
  for (const row of await store.list()) {
    let up = 0;
    for (const m of row.doc.members) if (m.cid && m.uid) {
      if (!seen.has(m.uid)) seen.set(m.uid, await store.chars(m.uid));
      const c = seen.get(m.uid).find((x) => x.id === m.cid), lv = c ? int(c.level, 0, 20) : 0;
      if (lv > m.level) {
        m.level = lv;
        up = 1;
      }
    }
    if (up) {
      row.doc.pv = (row.doc.pv || 0) + 1;
      await store.update(row.doc, row.ver);
    }
  }
}
var LEVEL_GAP = 6e4;
var levelAt = 0;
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
    if (!fresh) {
      fresh = true;
      try {
        await freshSample(store);
      } catch (e) {
        fresh = false;
        console.error("sample " + (e && e.message));
      }
    }
    if (req.method === "GET" && env.DESK && (u.pathname === "/bastions" || at[1] && !at[2]) && Date.now() - levelAt > LEVEL_GAP) {
      levelAt = Date.now();
      const job = levels(store).catch((e) => console.error("levels " + (e && (e.code || e.message))));
      if (ctx) ctx.waitUntil(job);
      await Promise.race([job, new Promise((r) => setTimeout(r, 2500))]);
    }
    if (req.method === "POST" && at[2] === "post") return json(await post(req, env, store, user, at[1]));
    if (req.method === "POST" && u.pathname === "/guide") return json(await guide(env, store, user));
    let body = {};
    if (req.method === "POST" || req.method === "PATCH") {
      const t = await req.text();
      if (t.length > 1e6) bad("too_big", 413);
      try {
        body = JSON.parse(t || "{}");
      } catch {
        bad("bad_json");
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) bad("bad_json");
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
  _fresh: freshSample,
  _levels: levels,
  _rig: rig
  /* เต๋าล็อกผลสำหรับเทสต์ */
};
export {
  Live,
  worker_default as default
};
