// สร้าง js/items.js (ชื่อ ราคา Rarity เท่านั้น ไม่มีคำอธิบายจากหนังสือ) จากโฟลเดอร์ data ที่ดาวน์โหลดไว้นอก repo
// node scripts/make_items.mjs <โฟลเดอร์ data> <โฟลเดอร์หนังสือ partner>   รันใหม่เมื่อ C01/C04/R04/R05 เปลี่ยน หรือมีหนังสือเพิ่ม
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2], J = f => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const items = J('items.json'), all = [...J('items-base.json').baseitem, ...items.item], variants = J('magicvariants.json').magicvariant;
const kind = x => (x.type || '').split('|')[0], P24 = x => x.source === 'XPHB', D24 = x => x.source === 'XDMG', plain = x => x.rarity === 'none' && x.value != null;

/* ---------- อุปกรณ์ทั่วไป ---------- */
// R04: PHB'24 ทั้งหมด + Trade Good และ Trade Bar ของ DMG'24 + ปืน 3 กระบอกในราคาของแคมเปญ
const GUNS = { Revolver: 300, 'Hunting Rifle': 500, Shotgun: 400 };
// ตาราง Tool ที่ใช้สร้างของ จาก R05
const T = { S: "Smith's Tools", A: "Alchemist's Supplies", C: "Carpenter's Tools", B: "Cobbler's Tools", G: "Glassblower's Tools", J: "Jeweler's Tools", L: "Leatherworker's Tools", M: "Mason's Tools", P: "Painter's Supplies", O: "Potter's Tools", K: "Tinker's Tools", W: "Weaver's Tools", D: "Woodcarver's Tools" };
const BY = {
  CD: ['Club', 'Greatclub', 'Quarterstaff'], L: ['Whip', 'Sling', 'Hide Armor', 'Leather Armor', 'Studded Leather Armor', 'Backpack', 'Pouch', 'Quiver', 'Waterskin', 'Parchment', 'Crossbow Bolt Case', 'Map or Scroll Case'],
  K: ['Pistol', 'Musket', ...Object.keys(GUNS), 'Hooded Lantern', 'Bullseye Lantern', 'Lock', 'Manacles', 'Hunting Trap', 'Bell', 'Mirror', 'Shovel', 'Signal Whistle', 'Tinderbox', 'Flask'],
  D: ['Arrows (20)', 'Bolts (20)', 'Needles (50)', 'Dart', 'Ink Pen'], S: ['Firearm Bullets (10)', 'Sling Bullets (20)', 'Ball Bearings', 'Bucket', 'Caltrops', 'Chain', 'Crowbar', 'Grappling Hook', 'Iron Pot', 'Iron Spikes'], W: ['Padded Armor', 'Bedroll', 'Blanket', 'Tent', 'Rope', 'String', 'Net', 'Sack', 'Basket', 'Robe', 'Fine Clothes', "Traveler's Clothes"],
  SD: ['Shield'], JD: ['Crystal', 'Orb', 'Rod', 'Staff', 'Wand'], PD: ['Sprig of Mistletoe', 'Wooden Staff', 'Yew Wand'], JP: ['Amulet', 'Emblem', 'Reliquary'], A: ['Acid', "Alchemist's Fire", 'Oil', 'Perfume', 'Paper', 'Component Pouch'],
  G: ['Glass Bottle', 'Vial', 'Magnifying Glass', 'Spyglass'], C: ['Barrel', 'Chest', 'Ladder', 'Pole', 'Portable Ram', 'Torch'], O: ['Jug', 'Lamp'], B: ["Climber's Kit"], M: ['Block and Tackle'],
};
const named = Object.fromEntries(Object.entries(BY).flatMap(([t, L]) => L.map(n => [n, t]))), hit = new Set();
const toolOf = x => { if (named[x.name]) { hit.add(x.name); return named[x.name]; } const k = kind(x); return k === 'M' || k === 'MA' || k === 'HA' ? 'S' : k === 'R' ? 'D' : ''; };
const CAT = { M: 'w', R: 'w', LA: 'a', MA: 'a', HA: 'a', S: 'a', A: 'm', AT: 't', T: 't', GS: 't', INS: 't', SCF: 'f', G: 'g', FD: 'o', TG: 'd', TB: 'd', MNT: 'n', TAH: 'h', VEH: 'h', SHP: 'h', AIR: 'h' };
const one = ['Arrow', 'Bolt', 'Needle', 'Firearm Bullet', 'Sling Bullet', 'Iron Spike', 'Stabling (per day)'];
const gear = [];
for (const x of all) {
  const k = kind(x), g = D24(x) && GUNS[x.name]; if (one.includes(x.name)) continue;
  if (g) gear.push([x.name, g * 100, 'w', toolOf(x), 1]); else if (plain(x) && CAT[k] && (P24(x) || (D24(x) && 'TG TB'.split(' ').includes(k)))) gear.push([x.name, x.value, CAT[k], toolOf(x), D24(x) ? 1 : 0]);
}
const lost = Object.keys(named).filter(n => !hit.has(n)); if (lost.length) throw new Error('ไม่เจอในหนังสือ: ' + lost);
gear.sort((a, b) => a[0].localeCompare(b[0]));

/* ---------- Magic Item ของ DMG'24 ---------- */
const LET = { Arcana: 'A', Armaments: 'M', Implements: 'I', Relics: 'R' }, RAR = { common: 'Common', uncommon: 'Uncommon' };
const tables = (L, r) => [...new Set((L || []).map(s => s.split('|')[0].split(' - ')).filter(q => q[1] === RAR[r]).map(q => LET[q[0]]))].join('');
const KEEP = ['Robe of Useful Items', 'Gem of Brightness', 'Deck of Illusions']; // ไม่ใช่ของใช้แล้วหมดไปทั้งชิ้น
const EFFECT = ['Oil of Slipperiness', 'Potion of Comprehension', 'Potion of Growth']; // ได้ผลเหมือน Spell แต่ไม่ได้ร่าย
const SKIP = /^(Bag of Tricks, |Elemental Gem, |Enspelled Staff \(|Potion of \w+ Resistance$)/; // ใช้ชื่อรวมแทน
const bases = {}, baseKey = L => { const s = L.join('|'); let k = Object.keys(bases).find(q => bases[q].join('|') === s); if (!k) { k = String(Object.keys(bases).length); bases[k] = L; } return k; };
const usable = all.filter(x => gear.some(g => g[0] === x.name) && (P24(x) || (D24(x) && GUNS[x.name]))), wpn = x => 'MR'.includes(kind(x)) && kind(x);
const fits = (x, q) => Object.entries(q).every(([k, v]) => (k === 'weapon' ? wpn(x) : k === 'type' ? kind(x) === v.split('|')[0] : k === 'name' ? x.name === v : k === 'source' ? true : x[k] === v));
const magic = [];
for (const x of [...items.item, ...items.itemGroup]) {
  if (!D24(x) || SKIP.test(x.name)) continue; let r = x.rarity;
  if (/^Enspelled (Armor|Weapon|Staff)$/.test(x.name)) r = 'uncommon'; if (!RAR[r]) continue;
  const use = /^(P|SC)$/.test(kind(x)) || ((x.miscTags || []).includes('CNS') && !KEEP.includes(x.name)), spell = /^(Enspelled|Spell Scroll)/.test(x.name) || (!!x.attachedSpells && !EFFECT.includes(x.name));
  const base = x.name === 'Enspelled Staff' ? baseKey(['Quarterstaff']) : x.name === 'Enspelled Armor' ? baseKey(usable.filter(b => /^(LA|MA|HA)$/.test(kind(b))).map(b => b.name)) : x.name === 'Enspelled Weapon' ? baseKey(usable.filter(wpn).map(b => b.name)) : x.baseItem ? baseKey([all.find(b => P24(b) && b.name.toLowerCase() === x.baseItem.split('|')[0])?.name].filter(Boolean)) : '';
  magic.push([x.name, r[0], tables(x.lootTables, r) || (x.name === '+1 Rod of the Pact Keeper' ? 'A' : ''), use ? 1 : 0, spell ? 1 : 0, base]);
}
for (const v of variants) {
  const h = v.inherits || {}; if (h.source !== 'XDMG' || !RAR[h.rarity] || !h.lootTables) continue; const ex = v.excludes?.name;
  const L = usable.filter(b => v.requires.some(q => fits(b, q)) && b.name !== ex).map(b => b.name);
  magic.push([v.name.replace(' (*)', ''), h.rarity[0], tables(h.lootTables, h.rarity), /Ammunition/.test(v.name) ? 1 : 0, 0, baseKey(L)]);
}
magic.sort((a, b) => a[0].localeCompare(b[0]));

/* ---------- Spell ของ Cleric และ Wizard ---------- */
// ลำดับหนังสือตาม C04 เล่มที่อยู่บนกว่าใช้ก่อน (ทางการยุค 2024 → partner → ทางการยุค 2014)
const BOOK = { XPHB: "PHB'24", AU: 'AU', FRHoF: 'FRHoF', EFA: 'EFA', WoW: 'WoW', XGE: 'XGE', TCE: 'TCE', FTD: 'FTD', SCC: 'SCC', BMT: 'BMT', AAG: 'AAG', EGW: 'EGW', IDRotF: 'IDRotF', GGR: 'GGR', AI: 'AI' };
const BREW = [ // [ไฟล์, รหัสในไฟล์, ตัวย่อในแคมเปญ]
  ['collection/D&D Beyond; D&D Beyond Drops', 'DnDBeyondDrops', 'BndD'], ["collection/Ghostfire Gaming; Grim Hollow - Player's Guide - 2024", 'GrimHollowPG24', "GH:PG'24"], ['collection/Avantris; Crooked Moon', 'CrookedMoon24', "TCM'24"],
  ["collection/Mage Hand Press; Valda's Spire of Secrets - Player Pack", 'ValdaPlayerPack', 'VSS:PP1'], ["collection/Mage Hand Press; Valda's Spire of Secrets - Player Pack 2", 'ValdaPlayerPack2', 'VSS:PP2'], ['class/Mage Hand Press; Gunslinger', 'ValdaGunslinger', "GC:VSS'24"],
  ['collection/Kobold Press; Northlands Worldbook', 'NorthlandsWorldbook', 'NWB'], ['collection/Keith Baker; Exploring Eberron - 2024', 'ExploringEberron24', "ExE'24"], ['collection/Keith Baker; Frontiers of Eberron Quickstone', 'FoEQuickstone', 'FoEQ'], ["collection/MonkeyDM; Steinhardt's Guide to the Eldritch Hunt Player Pack", 'SGEHPP', 'SGEHPP'],
];
const CUT = /^(Orien Step|Curse of (Conceited Obsession|Crushing Sensation|Damned Aging|Fastidious Pride|Foul Blight|Ill-Fated Fortune|Insatiable Greed|Lost Sentiment|Ravenous Hunger|Uncontrollable Wrath))$/; // Spell ที่ตัดออกใน C04
const brewDir = process.argv[3]; if (!brewDir) throw new Error('ต้องใส่โฟลเดอร์หนังสือ partner');
const index = J('spells/index.json'), src = J('spells/sources.json'), spells = new Map();
function take(x, who, book) {
  if (x.level > 8 || spells.has(x.name) || CUT.test(x.name)) return; const cl = (who.includes('Cleric') ? 'C' : '') + (who.includes('Wizard') ? 'W' : ''); if (!cl) return;
  const m = x.components?.m, cost = m && typeof m === 'object' ? Math.ceil((m.cost || 0) / 100) : 0; spells.set(x.name, [x.name, x.level, cl, cost, cost && m.consume ? 1 : 0, book]);
}
const official = L => { for (const s of L) if (index[s]) for (const x of J('spells/' + index[s]).spell) if (x.source === s && !(x.reprintedAs && s !== 'XPHB')) { const q = src[s]?.[x.name] || {}; take(x, [...(q.class || []), ...(q.classVariant || [])].map(c => c.name), BOOK[s]); } };
const NEW = ['XPHB', 'AU', 'FRHoF', 'EFA', 'WoW']; official(NEW);
for (const [file, code, book] of BREW) { const L = JSON.parse(readFileSync(join(brewDir, file + '.json'), 'utf8')).spell.filter(x => x.source === code); if (!L.length) throw new Error('ไม่เจอ Spell ใน ' + file); for (const x of L) { if (x._copy) { console.log('ข้าม (คัดลอกจากเล่มอื่น):', x.name, x._copy.source); continue; } take(x, [...(x.classes?.fromClassList || []), ...(x.classes?.fromClassListVariant || [])].map(c => c.name), book); } }
official(Object.keys(BOOK).filter(s => !NEW.includes(s)));
const SP = [...spells.values()].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
const rows = L => '[\n' + L.map(r => '  ' + JSON.stringify(r)).join(',\n') + '\n]';
writeFileSync(new URL('../js/items.js', import.meta.url), `// สร้างด้วย scripts/make_items.mjs อย่าแก้ด้วยมือ: ชื่อ ราคา และ Rarity ของของที่ใช้ได้ตาม C01, C04, R04 และ R05
// อุปกรณ์ [ชื่อ, ราคา CP, หมวด, Tool ที่ใช้สร้าง, 1 = DMG'24]
export const TOOL = ${JSON.stringify(T)};
export const GEAR = ${rows(gear)};
// Magic Item DMG'24 [ชื่อ, c/u, ตาราง A Arcana M Armaments I Implements R Relics, ใช้แล้วหมดไป, ร่าย Spell ได้, ชุดของพื้นฐาน]
export const BASES = ${JSON.stringify(bases)};
export const MAGIC = ${rows(magic)};
// Spell [ชื่อ, Level, C Cleric W Wizard, ค่า Material (GP), Material หมดไป, หนังสือ]
export const SPELLS = ${rows(SP)};
`);
console.log(gear.length, magic.length, SP.length);
