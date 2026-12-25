// ข้อมูล Special Facility ทั้ง 43 ห้อง ตามหน้า R06.1 ของ Campaign Compendium (ฉบับ 23 ธ.ค. 2026)
// ถ้าแก้ห้องใน Notion ต้องแก้ไฟล์นี้ด้วย
//
// auto  = ได้เอง   info = ข้อมูลเพิ่ม   opt = ตัวเลือกประจำห้อง   orders = Order ที่สั่งได้
// Order : { o ชนิด, n ชื่อ, d คำอธิบาย, in ช่องกรอก, days(v,c), gp(v,c), min Level ขั้นต่ำ, dice ต้องทอย, warn(v,c), fx }
// ช่องกรอกที่มี pick เปิดเมนูเลือกของได้ (ดู picker.js): magic:<ตาราง> gear:<Tool> cart mount spell:<Class>:<Level>
// c = { level, vast, defenders, smithy, haunted } ของฐานตอนนั้น

const N = v => Math.max(0, Number(v) || 0);
const txt = (k, l, ph) => ({ k, l, t: 'text', ph });
const num = (k, l, def = 0, min = 0, max = 1e6, dec = 0) => ({ k, l, t: 'num', def, min, max, ...(dec ? { dec } : {}) });
const pick = (how, l, ph = '', len = 120) => ({ ...txt('item', l, ph), pick: how, len });
const sel = (k, l, opts) => ({ k, l, t: 'sel', opts });
const chk = (k, l) => ({ k, l, t: 'chk' });

export const CRAFT = { common: { l: 'Common', days: 5, gp: 50 }, uncommon: { l: 'Uncommon', days: 10, gp: 200 } };
// สร้าง Magic Item ตามตาราง R05 / helpers = จำนวน Hireling ที่ช่วยกันสร้าง
const scrollOf = v => { const m = /^Spell Scroll \((?:Cantrip|Level (\d))\)/.exec(v.item || ''); return m && SCROLL[+(m[1] || 0)]; }; // Spell Scroll ใช้เวลาและเงินตามกฎเขียน Spell Scroll ของ R05
const magic = (table, min, helpers = 1) => ({
  o: 'Craft', n: `Magic Item (${table})`, min,
  d: helpers > 1 ? 'Hireling 2 คนช่วยกันสร้าง Magic Item ระดับ Common หรือ Uncommon ที่เลือกจาก DMG\'24 ใช้เวลาครึ่งเดียว ถ้า Item ร่าย Spell ได้ Hireling เตรียม Spell นั้นให้เอง'
    : `Hireling สร้าง Magic Item ระดับ Common หรือ Uncommon ที่เลือกจากตาราง ${table} ใน DMG'24 เวลาและเงินตามกฎสร้าง Magic Item`,
  in: [pick('magic:' + ({ Arcana: 'A', Armaments: 'M', Implements: 'I', Relics: 'R' }[table] || '*'), 'Magic Item', 'เช่น Cloak of Protection'), sel('r', 'Rarity', [['common', 'Common'], ['uncommon', 'Uncommon']]), chk('use', 'เป็น Consumable (ครึ่งเดียว)'),
    num('base', 'ราคาของพื้นฐาน (GP)', 0, 0, 1e6, 1), ...(helpers > 1 ? [] : [chk('spell', 'Item นี้ร่าย Spell ได้')])],
  days: v => (scrollOf(v)?.[0] ?? CRAFT[v.r].days / (v.use ? 2 : 1)) / helpers,
  gp: v => (scrollOf(v)?.[1] ?? CRAFT[v.r].gp / (v.use ? 2 : 1)) + N(v.base),
  warn: v => (v.spell && helpers === 1 ? 'Item ที่ร่าย Spell ได้ Character ต้องสร้างเอง เตรียม Spell นั้นไว้ทุกวัน และจ่าย DT ของวันสร้างตามปกติ (R06) ยอดนี้ยังไม่รวม DT ส่วนนั้น' : ''),
});
const craft = (n, d, tool) => ({
  o: 'Craft', n, d: d + ' ค่าวัตถุดิบครึ่งราคา เวลา = ราคา ÷ 10 วัน (R05)',
  in: [pick('gear:' + tool, 'ของที่จะสร้าง', 'เช่น Plate Armor'), num('price', 'ราคาของ (GP)', 10, 0, 1e6, 1)],
  days: v => Math.max(1, Math.ceil(N(v.price) / 10)), gp: v => Math.floor(N(v.price) / 2),
});

export const TOOLS = ["Carpenter's Tools", "Cobbler's Tools", "Glassblower's Tools", "Jeweler's Tools", "Leatherworker's Tools", "Mason's Tools", "Painter's Supplies", "Potter's Tools", "Tinker's Tools", "Weaver's Tools", "Woodcarver's Tools"];
const GARDEN = [['ไม้ประดับ', 'ช่อดอกไม้ 10 ช่อ (ช่อละ 5 GP), น้ำหอม 10 ขวด หรือเทียน 10 เล่ม'], ['พืชอาหาร', 'Rations พอกิน 100 วัน'], ['สมุนไพร', 'สมุนไพรพอทำ Healer\'s Kit 10 ชุด หรือ Potion of Healing 1 ขวด'], ['พืชพิษ', 'พืชพอทำ Antitoxin 2 ขวด หรือ Basic Poison 1 ขวด']];
const BEASTS = [['Hyena', 'Medium', 50], ['Jackal', 'Small', 50], ['Constrictor Snake', 'Large', 250], ['Panther', 'Medium', 250], ['Ape', 'Medium', 500], ['Black Bear', 'Medium', 500], ['Crocodile', 'Large', 500], ['Brown Bear', 'Large', 1000], ['Dire Wolf', 'Large', 1000], ['Giant Vulture', 'Large', 1000], ['Lion', 'Large', 1000], ['Tiger', 'Large', 1000], ['Owlbear', 'Large', 3500]];
const CONSTRUCTS = [['Animated Broom', 7, 250], ['Animated Flying Sword', 7, 250], ['Animated Armor', 14, 1000], ['Scarecrow', 14, 1000], ['Animated Rug of Smothering', 21, 2000], ['Helmed Horror', 42, 5000], ['Shield Guardian', 63, 25000]];
const SCROLL = [[1, 15], [1, 25], [3, 100], [5, 150]];
const POISON = { 'Burnt Othur Fumes': 500, 'Essence of Ether': 300, Torpor: 600 }; // ราคาเต็มใน DMG'24
const LORE = 'ได้ข้อมูลจริงที่ Character ยังไม่รู้สูงสุด 3 อย่าง DM เป็นคนกำหนดข้อมูล';
const ARC = 'ใช้ Arcane Focus หรือ Tool เป็น Spellcasting Focus ได้', HOLY = 'ใช้ Holy Symbol หรือ Druidic Focus เป็น Spellcasting Focus ได้';
const gp = n => n.toLocaleString('en-US') + ' GP';
const charm = (sp, x = '') => `นอน Long Rest ใน Bastion แล้วได้ Charm ร่าย ${sp} ได้ 1 ครั้ง ไม่ใช้ Spell Slot${x} อยู่ 1 turn หรือจนกว่าจะใช้`;

// [key, ชื่อ, ชื่อไทย, Level, ขนาด, หนังสือ, Notion ID, รายละเอียด]
const R = [
  ['arcane-study', 'Arcane Study', 'ห้องศึกษาเวท', 5, 'roomy', "DMG'24", '429924cae7f8813a9e4ee0bd783ef5e4', { hire: '1 คน', req: ARC, d: 'ห้องค้นคว้าเงียบ ๆ มีโต๊ะเขียนหนังสือและชั้นวางตำรา',
    auto: [['Charm ร่าย Identify', charm('Identify', ' และ Material component')]],
    orders: [{ o: 'Craft', n: 'Arcane Focus', d: 'Hireling ทำ Arcane Focus ให้ 1 ชิ้น ไม่เสียเงิน' }, { o: 'Craft', n: 'สมุดเปล่า', d: 'Hireling ทำสมุดเปล่าให้ 1 เล่ม ค่าวัสดุ 10 GP', gp: () => 10 }, magic('Arcana', 9)] }],
  ['armory', 'Armory', 'คลังอาวุธ', 5, 'roomy', "DMG'24", '429924cae7f88127adb6eece439e0a5c', { hire: '1 คน', d: 'ห้องเก็บเกราะ โล่ อาวุธ และกระสุนไว้ให้ Bastion Defender ใช้',
    auto: [['Defender ตายยากขึ้น', 'ขณะที่คลังเต็ม ทุกครั้งที่ต้องทอยว่าฐานเสีย Defender กี่คน ให้ทอย d8 แทน d6 ทุกลูก เมื่อเหตุการณ์จบ อุปกรณ์ในคลังจะหมด ต้องสั่ง Trade เติมใหม่']],
    orders: [{ o: 'Trade', n: 'เติมคลัง', d: 'จ่าย 100 GP บวกอีก 100 GP ต่อ Bastion Defender 1 คนในฐาน (ถ้าฐานมี Smithy จ่ายครึ่งเดียว)', gp: (v, c) => (100 + 100 * c.defenders) / (c.smithy ? 2 : 1), fx: 'stock',
      show: (v, c) => `Defender ${c.defenders} คน${c.smithy ? ' ฐานมี Smithy จ่ายครึ่งเดียว' : ''}` }] }],
  ['barrack', 'Barrack', 'ค่ายทหาร', 5, 'roomy', "DMG'24", '429924cae7f881fdbb08e7da68a3cc45', { hire: '1 คน', multi: 1, vast: 1, d: 'ที่พักของ Bastion Defender ห้องขนาด Roomy รับได้ 12 คน',
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP รับ Defender ได้ 25 คน'], ['รายชื่อ', 'จดชื่อและจำนวน Defender ของแต่ละค่ายไว้ ถ้าเสีย Defender ให้หักออกจากรายชื่อ']],
    orders: [{ o: 'Recruit', n: 'Bastion Defender', d: 'ได้ Defender เพิ่มสูงสุด 4 คนมาพักในค่ายนี้ ไม่เสียเงิน สั่งไม่ได้ถ้าค่ายเต็มแล้ว', in: [num('n', 'จำนวน', 4, 1, 4), txt('names', 'ชื่อ (ถ้ามี)', '')], fx: 'barrack' }] }],
  ['garden', 'Garden', 'สวน', 5, 'roomy', "DMG'24", '429924cae7f881a4bd6ce0f3f5d892bb', { hire: '1 คน (Vast 2 คน)', multi: 1, vast: 1, d: 'เลือกชนิดสวนตอนสร้าง',
    opt: { l: 'ชนิดสวน', c: GARDEN, n: v => (v ? 2 : 1), dup: 1 },
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP เท่ากับมีสวนขนาด Roomy 2 สวน ชนิดเดียวกันหรือต่างกันก็ได้ และได้ Hireling เพิ่ม 1 คน']],
    orders: [{ o: 'Harvest', n: 'เก็บผลผลิต', d: 'Hireling เก็บผลผลิตตามชนิดสวน ไม่เสียเงิน สวน Vast ได้ผลผลิตของทั้ง 2 สวน', show: (v, c) => c.opt.map(o => { const g = GARDEN.find(x => x[0] === o); return g ? `${g[0]}: ${g[1]}` : ''; }).filter(Boolean).join(' / ') },
      { o: '', n: 'เปลี่ยนชนิดสวน', d: 'ใช้ 21 วัน (3 turn) ระหว่างนั้นห้องนี้ทำอย่างอื่นไม่ได้ และ Character ต้องอยู่ใน Bastion ตอนสั่ง', days: () => 21, in: [sel('plot', 'สวนที่', [['0', '1'], ['1', '2 (เฉพาะ Vast)']]), sel('to', 'เปลี่ยนเป็น', GARDEN.map(g => [g[0], g[0]]))], fx: 'garden' }] }],
  ['library', 'Library', 'ห้องสมุด', 5, 'roomy', "DMG'24", '429924cae7f881ada233f0536707abdb', { hire: '1 คน', d: 'ห้องเก็บหนังสือและที่ค้นคว้า',
    orders: [{ o: 'Research', n: 'ค้นคว้าหัวข้อ', d: 'เลือกหัวข้อ 1 เรื่อง เช่น ตำนาน เหตุการณ์หรือสถานที่ที่มีคนรู้จัก บุคคลสำคัญ ชนิดสิ่งมีชีวิต หรือของที่มีชื่อเสียง ' + LORE, in: [txt('topic', 'หัวข้อ', '')], dm: 1 }] }],
  ['rookery', 'Rookery', 'รังกา', 5, 'cramped', 'RHW', '429924cae7f88146ae13d341f2c583d2', { hire: '1 คน', d: 'มีอีกาอาศัยอยู่เท่ากับ Level ของ Character',
    auto: [['กาส่งสาร', 'ทุกครั้งที่นอน Long Rest ใน Bastion ส่งกา 1 ตัวพร้อมข้อความไม่เกิน 25 คำ ไปหาคนที่เคยพบ หรือคนที่มีคนเคยพบเขาเล่าให้ฟังได้ ผู้รับเขียนตอบกลับมากับกาได้ กาจะกลับรังเมื่อครบ 7 วัน']],
    info: [['กาไปได้ทุกที่', 'ส่งไกลแค่ไหนก็ได้ ขอแค่ผู้รับอยู่ในมิติเดียวกับ Bastion หรือในแดนของ The Umbra ที่เชื่อมกับ Bastion']],
    orders: [{ o: 'Craft', n: 'Mist Talisman', d: 'ส่งกาไปหาคนรู้จักในแดนแห่งหนึ่งของ The Umbra ใช้ 21 วัน (3 turn) จบแล้วได้ Mist Talisman ที่ผูกกับแดนนั้น', days: () => 21, in: [txt('realm', 'แดนที่ผูก', '')] }] }],
  ['sanctuary', 'Sanctuary', 'ห้องบูชา', 5, 'roomy', "DMG'24", '429924cae7f88168a4e2c6fd6a8f9b02', { hire: '1 คน', req: HOLY, d: 'ห้องที่ตั้งรูปเคารพของศาสนา มีมุมเงียบไว้สวดภาวนา',
    auto: [['Charm ร่าย Healing Word', charm('Healing Word')]],
    orders: [{ o: 'Craft', n: 'Sacred Focus', d: 'Hireling ทำ Holy Symbol หรือ Druidic Focus (ไม้เท้า) ให้ 1 ชิ้น ไม่เสียเงิน', in: [sel('w', 'ทำอะไร', [['Holy Symbol', 'Holy Symbol'], ['Druidic Focus (ไม้เท้า)', 'Druidic Focus (ไม้เท้า)']])] }] }],
  ['seance-parlor', 'Séance Parlor', 'ห้องทรงเจ้า', 5, 'cramped', 'RHW', '429924cae7f8810f89d2f2863ab33a9a', { hire: '1 คน', d: 'ห้องที่ม่านระหว่างคนเป็นกับคนตายบางลง',
    auto: [['คุยกับคนตาย', 'หลังนอน Long Rest ในห้องนี้ ร่าย Speak with Dead ได้ทันที ไม่ใช้ Spell Slot และ Material component เลือกคนตายที่รู้ชื่อ แต่ต้องมีชิ้นส่วนร่างของเขา หรือของที่สำคัญกับเขาตอนมีชีวิต']],
    orders: [{ o: 'Research', n: 'ดูดวง', d: 'Hireling ดูดวงให้ Character ได้ Heroic Inspiration ประโยชน์นี้ได้ 1 ครั้งต่อการนอน Long Rest 1 ครั้ง' }] }],
  ['smithy', 'Smithy', 'โรงตีเหล็ก', 5, 'roomy', "DMG'24", '429924cae7f881c39de8e3d9bcba55ed', { hire: '2 คน', d: 'มีเตาหลอม ทั่ง และเครื่องมือสำหรับตีอาวุธ เกราะ และอุปกรณ์อื่น',
    orders: [craft('งานตีเหล็ก', "Hireling สร้างของที่ทำด้วย Smith's Tools", 'S'), magic('Armaments', 9)] }],
  ['storehouse', 'Storehouse', 'โกดัง', 5, 'roomy', "DMG'24", '429924cae7f881388492c77febe1ce62', { hire: '1 คน', d: 'ห้องเย็นและมืดสำหรับเก็บสินค้า (Trade Goods) และของทั่วไปจาก Player\'s Handbook',
    info: [['สั่งได้อย่างเดียว', 'สั่ง Trade 1 ครั้งเลือกได้ว่าซื้อหรือขาย']],
    orders: [{ o: 'Trade', n: 'ซื้อสินค้า', d: 'ซื้อของที่ไม่ใช่ Magic Item มูลค่ารวมไม่เกิน 500 GP (Level 9 ขึ้นไป 2,000 GP, Level 13 ขึ้นไป 5,000 GP) Character จ่ายเงินเอง', in: [pick('cart', 'สินค้า', '', 400), num('price', 'มูลค่ารวม (GP)', 0, 0, 1e6, 1)], gp: v => N(v.price),
      warn: (v, c) => { const m = c.level >= 13 ? 5000 : c.level >= 9 ? 2000 : 500; return N(v.price) > m ? `เกินวงเงินของ Level ${c.level} (${gp(m)})` : ''; } },
      { o: 'Trade', n: 'ขายสินค้า', d: 'ขายของในโกดังแพงกว่าราคาปกติ 10% (Level 9 ขึ้นไป 20%, Level 13 ขึ้นไป 50%, Level 17 ขึ้นไป 100%)', in: [pick('cart', 'สินค้า', '', 400), num('price', 'ราคาปกติรวม (GP)', 0, 0, 1e6, 1)],
        gp: (v, c) => -Math.floor(N(v.price) * (100 + (c.level >= 17 ? 100 : c.level >= 13 ? 50 : c.level >= 9 ? 20 : 10)) / 100) }] }],
  ['workshop', 'Workshop', 'โรงงานช่าง', 5, 'roomy', "DMG'24", '429924cae7f8816ea148ce2472176bed', { hire: '3 คน (Vast 5 คน)', vast: 1, d: "มี Artisan's Tools 6 ชนิด เลือกตอนสร้าง",
    opt: { l: "Artisan's Tools", c: TOOLS.map(t => [t, '']), n: v => (v ? 9 : 6) },
    auto: [['แรงบันดาลใจ', 'พัก Short Rest เต็มในห้องนี้แล้วได้ Heroic Inspiration ประโยชน์นี้ได้ 1 ครั้งต่อการนอน Long Rest 1 ครั้ง']],
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP ได้ Hireling เพิ่ม 2 คน และ Tool เพิ่ม 3 ชนิด']],
    orders: [craft('อุปกรณ์', 'Hireling สร้างของที่ทำด้วย Tool ในห้องนี้', '*'), magic('Implements', 9)] }],

  ['ancient-altar', 'Ancient Altar', 'แท่นบูชาโบราณ', 9, 'cramped', 'RHW', '429924cae7f881a2a23efcc74a5d1347', { hire: '1 คน', d: 'ห้องศักดิ์สิทธิ์สำหรับถวายเครื่องเซ่นแก่พลังลึกลับ',
    auto: [['Blasphemous Charm', 'นอน Long Rest ในห้องนี้แล้วได้ Charm ใช้ Magic action ร่าย Hunger of Hadar ได้ 1 ครั้ง ไม่ต้องใช้ Material component อยู่ 1 turn หรือจนกว่าจะใช้']],
    orders: [{ o: 'Empower', n: 'ไล่ผี', d: 'Hireling ทำพิธี 7 วัน Character ต้องอยู่ใน Bastion ตลอด จบพิธีถวายเงิน 1,000 GP หรือเลือด (ซากสดของสิ่งมีชีวิต Large 1 ตัว หรือ Medium 4 ตัว ที่ไม่ใช่ Construct หรือ Undead) แล้วเลือกห้องผีสิง 1 ห้อง ห้องนั้นหายผีสิง',
      in: [{ k: 'room', l: 'ห้องที่ไล่ผี', t: 'haunted' }, sel('pay', 'ถวาย', [['gp', 'เงิน 1,000 GP'], ['blood', 'เลือด']])], gp: v => (v.pay === 'blood' ? 0 : 1000), warn: v => (v.pay === 'blood' ? 'ถวายเลือด เว็บจะทอยตารางเหตุการณ์ผีสิงด้วย' : ''), fx: 'cleanse' }] }],
  ['cabinet-of-curiosities', 'Cabinet of Curiosities', 'ตู้ของแปลก', 9, 'cramped', 'RHW', '429924cae7f88134b153e3ee76b61597', { hire: '1 คน', d: 'ห้องเล็กสำหรับเก็บและจัดทำบัญชีของแปลกประหลาด',
    info: [['จำนวนของตามห้องผีสิงในฐาน', '0 ห้อง: 1 ชิ้น / 1–2 ห้อง: 1 หรือ 2 ชิ้น ติดคำสาป 01–10 / 3–5 ห้อง: 1d3 ชิ้น ติดคำสาป 01–20 / 6 ห้อง: 1d4 ชิ้น ติดคำสาป 01–25 (DM ทอย 1d100)']],
    orders: [{ o: 'Trade', n: 'หาของแปลก', d: "Hireling ออกไปซื้อของจากแหล่งลึกลับ ใช้ 28 วัน (4 turn) ทอยของจากตาราง Random Magic Items ใน DMG'24 ตาม Rarity", days: () => 28, dice: 1, dm: 1,
      in: [sel('r', 'เงินที่ให้', [['150', '150 GP: Common'], ['600', '600 GP: Uncommon'], ['6000', '6,000 GP: Rare'], ['60000', '60,000 GP: Very Rare']])], gp: v => N(v.r),
      show: (v, c) => `ห้องผีสิงในฐาน ${c.haunted} ห้อง → ` + (c.haunted >= 6 ? 'ได้ 1d4 ชิ้น ติดคำสาป 01–25' : c.haunted >= 3 ? 'ได้ 1d3 ชิ้น ติดคำสาป 01–20' : c.haunted ? 'ได้ 1 หรือ 2 ชิ้น (โยนเหรียญ) ติดคำสาป 01–10' : 'ได้ 1 ชิ้น ไม่ติดคำสาป') }] }],
  ['gaming-hall', 'Gaming Hall', 'ห้องเกม', 9, 'vast', "DMG'24", '429924cae7f88167a9c4ec543ca842bd', { hire: '4 คน', d: 'ห้องนันทนาการ มีหมากรุก ปาเป้า ไพ่ และลูกเต๋า',
    orders: [{ o: 'Trade', n: 'เปิดบ่อน', d: 'เปิดบ่อนพนัน 7 วัน แล้วทอย 1d100 ดูส่วนแบ่ง: 01–50 ได้ 1d6 × 10 GP, 51–85 ได้ 2d6 × 10 GP, 86–95 ได้ 4d6 × 10 GP, 96–00 ได้ 10d6 × 10 GP', dice: 1 }] }],
  ['greenhouse', 'Greenhouse', 'เรือนกระจก', 9, 'roomy', "DMG'24", '429924cae7f881ea863edde1ef58a941', { hire: '1 คน', d: 'ห้องควบคุมอากาศสำหรับปลูกพืชและเห็ดหายาก',
    auto: [['ผลไม้ฟื้นฟู', 'มีต้นไม้วิเศษ 1 ต้นออกผล 3 ลูก ใครกินได้ผลเหมือนร่าย Lesser Restoration ผลที่เด็ดแล้วต้องกินภายใน 24 ชั่วโมง ออกผลใหม่แทนลูกที่เด็ดไปทุกเช้า']],
    orders: [{ o: 'Harvest', n: 'สมุนไพรรักษา', d: 'Hireling ทำ Potion of Healing (greater) ให้ 1 ขวด ไม่เสียเงิน' },
      { o: 'Harvest', n: 'พิษ', d: 'Hireling สกัดพิษให้ 1 ขวด ไม่เสียเงิน', in: [sel('p', 'พิษ', ["Assassin's Blood", 'Malice', 'Pale Tincture', 'Truth Serum'].map(x => [x, x]))] }] }],
  ['infirmary', 'Infirmary', 'ห้องพยาบาล', 9, 'roomy', 'RHW', '429924cae7f881fbaa5bc20206a647d0', { hire: '2 คน (Vast 4 คน)', vast: 1, req: 'proficiency ใน Medicine', d: 'ห้องรักษาฉุกเฉินและดูแลคนเจ็บป่วยในฐาน',
    auto: [['Triage', 'ตอนฐานถูกโจมตีและต้องทอยว่าเสีย Defender กี่คน ทอยใหม่ได้เท่าจำนวน Hireling ของห้องนี้ และต้องใช้ผลที่ทอยใหม่']],
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP ได้ Hireling เพิ่ม 2 คน และทำ Antitoxin หรือเสริม Potion ได้ครั้งละ 4 ขวด']],
    orders: [{ o: 'Craft', n: 'Antitoxin', d: 'Hireling ทำ Antitoxin ให้ 2 ขวด (Vast 4 ขวด) ไม่เสียเงิน จ่ายเพิ่ม 50 GP ต่อขวดเพื่อเสริมพลัง ดื่มแล้วจบสภาพ Poisoned ได้ทันที พลังเสริมหมดเมื่อครบ 28 วัน', in: [num('n', 'เสริมพลังกี่ขวด', 0, 0, 4)], gp: (v, c) => 50 * Math.min(N(v.n), c.vast ? 4 : 2),
      warn: (v, c) => (N(v.n) > (c.vast ? 4 : 2) ? `เสริมได้ไม่เกิน ${c.vast ? 4 : 2} ขวด` : '') },
      { o: 'Craft', n: 'เสริม Potion', d: 'นำ Potion of Healing มาไม่เกิน 2 ขวด (Vast 4 ขวด) ใช้ 14 วัน (2 turn) กลายเป็น Potion of Healing (greater) / Level 13 ขึ้นไปเสริม greater เป็น superior ได้', days: () => 14, in: [num('n', 'กี่ขวด', 2, 1, 4), sel('w', 'เสริม', [['Potion of Healing → greater', 'Potion of Healing → greater'], ['greater → superior', 'greater → superior (Level 13+)']])],
        warn: (v, c) => (N(v.n) > (c.vast ? 4 : 2) ? `เสริมได้ไม่เกิน ${c.vast ? 4 : 2} ขวด` : /^greater/.test(v.w) && c.level < 13 ? 'ต้อง Level 13 ขึ้นไป' : '') }] }],
  ['laboratory', 'Laboratory', 'ห้องแล็บ', 9, 'roomy', "DMG'24", '429924cae7f8818d9916e51f8f6858e6', { hire: '1 คน', d: 'ห้องเก็บอุปกรณ์เล่นแร่แปรธาตุและโต๊ะทำงานสำหรับปรุงสาร',
    orders: [craft('งานเล่นแร่แปรธาตุ', "Hireling สร้างของที่ทำด้วย Alchemist's Supplies", 'A'),
      { o: 'Craft', n: 'พิษ', d: 'Hireling ปรุงพิษให้ 1 ขวด Character จ่ายครึ่งราคาของพิษนั้น', in: [sel('p', 'พิษ', Object.entries(POISON).map(([x, g]) => [x, `${x}: จ่าย ${g / 2} GP`]))], gp: v => POISON[v.p] / 2 }] }],
  ['navigators-helm', "Navigator's Helm", 'ห้องบังคับเรือ', 9, 'cramped', 'EFA', '429924cae7f88189977adfc6a3929855', { hire: '1 คน', mobile: 1, req: 'Bastion ต้องสร้างบนเรือ', d: 'ห้องบังคับเรือที่ทำให้ Bastion บนเรือกลไฟหรือเรือใบเดินทางได้',
    orders: [{ o: 'Empower', n: 'ออกเดินเรือ', d: 'เรือแล่นด้วยความเร็วของเรือ วันละ 8 ชั่วโมงตลอด turn นั้น หยุดก่อนถ้าถึงจุดหมาย หรือมีอะไรมาขวาง', in: [txt('to', 'จุดหมาย', '')] }] }],
  ['sacristy', 'Sacristy', 'ห้องเก็บของศักดิ์สิทธิ์', 9, 'roomy', "DMG'24", '429924cae7f8811fb15acd94a92f6a60', { hire: '1 คน', req: HOLY, d: 'ห้องเตรียมพิธีและเก็บของศักดิ์สิทธิ์กับชุดพิธี',
    auto: [['ฟื้น Spell Slot', 'พัก Short Rest เต็มใน Bastion แล้วได้ Spell Slot Level 5 หรือต่ำกว่าคืน 1 ช่อง ประโยชน์นี้ได้ 1 ครั้งต่อการนอน Long Rest 1 ครั้ง']],
    orders: [{ o: 'Craft', n: 'Holy Water', d: 'Hireling ทำ Holy Water ให้ 1 ขวด ไม่เสียเงิน ทุก 100 GP ที่จ่ายเพิ่ม (สูงสุด 500 GP) Damage ของขวดนั้นเพิ่ม 1d8', in: [sel('x', 'จ่ายเพิ่ม', [0, 1, 2, 3, 4, 5].map(i => [String(i * 100), i ? `${i * 100} GP: +${i}d8` : 'ไม่จ่าย']))], gp: v => N(v.x) }, magic('Relics', 9)] }],
  ['scriptorium', 'Scriptorium', 'ห้องคัดลอก', 9, 'roomy', "DMG'24", '429924cae7f881b5a14fee629865fdd4', { hire: '1 คน', d: 'ห้องเขียนหนังสือ มีโต๊ะและอุปกรณ์เขียนครบ',
    orders: [{ o: 'Craft', n: 'คัดลอกหนังสือ', d: 'Hireling ทำสำเนาหนังสือที่ไม่ใช่ของเวทให้ 1 เล่ม ต้องมีสมุดเปล่ามาให้', in: [txt('item', 'หนังสือ', '')] },
      { o: 'Craft', n: 'Spell Scroll', d: 'Hireling เขียน Spell Scroll ของ Spell Cleric หรือ Wizard Level 3 หรือต่ำกว่าให้ 1 ม้วน เวลาและเงินตามตาราง R05', in: [pick('spell:CW:3', 'Spell'), sel('l', 'Spell Level', [['0', 'Cantrip'], ['1', '1'], ['2', '2'], ['3', '3']]), num('mat', 'ค่า Material ที่มีราคา (GP)', 0)], days: v => SCROLL[v.l][0], gp: v => SCROLL[v.l][1] + N(v.mat) },
      { o: 'Craft', n: 'เอกสาร', d: 'พิมพ์ใบปลิว แผ่นพับ หรือเอกสารแผ่นอื่นได้สูงสุด 50 ชุด ชุดละ 1 GP และแจกในรัศมี 50 ไมล์ได้โดยไม่เสียเพิ่ม', in: [txt('item', 'เรื่อง', ''), num('n', 'จำนวนชุด', 50, 1, 50)], gp: v => N(v.n) }] }],
  ['stable', 'Stable', 'คอกม้า', 9, 'roomy', "DMG'24", '429924cae7f881a38df0e25fd01695a5', { hire: '1 คน', multi: 1, vast: 1, d: 'มาพร้อม Riding Horse หรือ Camel 1 ตัว และ Pony หรือ Mule 2 ตัว เลี้ยงสัตว์ขนาด Large ได้ 3 ตัว (Medium 2 ตัวกินที่เท่า Large 1 ตัว)',
    auto: [['สัตว์เชื่องขึ้น', 'สัตว์ขี่ที่อยู่ในคอกครบ 14 วันขึ้นไป ทอย Wisdom (Animal Handling) กับมันได้ Advantage']],
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP เลี้ยงสัตว์ขนาด Large ได้ 6 ตัว']],
    orders: [{ o: 'Trade', n: 'ซื้อสัตว์', d: 'ซื้อสัตว์ขี่ในราคาปกติมาไว้ในคอก DM กำหนดว่ามีสัตว์อะไรขาย', in: [pick('mount', 'สัตว์'), num('price', 'ราคา (GP)', 0)], gp: v => N(v.price), dm: 1 },
      { o: 'Trade', n: 'ขายสัตว์', d: 'ขายสัตว์ในคอกแพงกว่าราคาปกติ 20% (Level 13 ขึ้นไป 50%, Level 17 ขึ้นไป 100%)', in: [pick('mount', 'สัตว์'), num('price', 'ราคาปกติ (GP)', 0)], gp: (v, c) => -Math.floor(N(v.price) * (c.level >= 17 ? 200 : c.level >= 13 ? 150 : 120) / 100) }] }],
  ['teleportation-circle', 'Teleportation Circle', 'วงเวทเคลื่อนย้าย', 9, 'roomy', "DMG'24", '429924cae7f88144a9b6e7f644cd6013', { hire: '1 คน', d: 'มีวงเวท Teleportation Circle ถาวรจารึกอยู่บนพื้นห้อง',
    info: [['ขอให้ร่าย Spell', 'ขณะ Character อยู่ใน Bastion ขอให้นักเวทร่าย Spell Wizard Level 4 หรือต่ำกว่าให้ 1 ครั้ง (Level 17 ขึ้นไปขอได้ถึง Level 8) Material component ที่มีราคาจ่ายเอง'], ['นักเวท', 'อยู่ 14 วัน หรือจนกว่าจะร่าย Spell ให้ ไม่ช่วยป้องกันฐาน']],
    orders: [{ o: 'Recruit', n: 'เชิญนักเวท', d: 'เชิญนักเวท NPC ที่เป็นมิตร แล้วทอยเต๋า เลขคี่ปฏิเสธ เลขคู่ตอบรับและมาถึงผ่านวงเวท', dice: 1, in: [{ ...pick('spell:W:4', 'Spell ที่จะขอ'), k: 'sp' }] }] }],
  ['theater', 'Theater', 'โรงละคร', 9, 'vast', "DMG'24", '429924cae7f881f9bf24fc56299544b4', { hire: '4 คน', d: 'มีเวที หลังเวทีสำหรับเก็บฉาก และที่นั่งคนดูจำนวนหนึ่ง',
    auto: [['Theater die', 'จบช่วงซ้อม ทุกคนที่ร่วมทอย Charisma (Performance) DC 15 ถ้าคนที่ผ่านมีมากกว่าคนที่ไม่ผ่าน ทุกคนที่ร่วมได้ Theater die d6 (Level 13 ขึ้นไป d8, Level 17 ขึ้นไป d10) ใช้ได้ 1 ครั้ง บวกกับ D20 Test หลังทอย']],
    info: [['ร่วมการแสดง', 'คนแต่งเพลงหรือบท (แต่งก่อนเริ่มซ้อม ใช้ 14 วัน), วาทยกรหรือผู้กำกับ (อยู่ใน Bastion ตลอดการแสดง), นักแสดงนำ (อยู่ใน Bastion ตลอดช่วงซ้อม)']],
    orders: [{ o: 'Empower', n: 'จัดการแสดง', d: 'ซ้อม 14 วัน (2 turn) แล้วแสดงอย่างน้อย 7 วัน รวม 3 turn แสดงต่อได้เรื่อย ๆ จนกว่าจะเริ่มเรื่องใหม่', days: () => 21, dice: 1, in: [txt('item', 'ชื่อการแสดง', ''), txt('who', 'ผู้ร่วมแสดง', '')] }] }],
  ['training-area', 'Training Area', 'ลานฝึก', 9, 'vast', "DMG'24", '429924cae7f881a9bf91f5d87f4bc3c0', { hire: '4 คน', multi: 1, d: 'มีครูฝึกเชี่ยวชาญ 1 คน และคู่ซ้อมอีก 3 คน เปลี่ยนครูได้ทุก Bastion turn',
    opt: { l: 'ครูฝึก', n: () => 1, c: [['Battle Expert', 'ตอนโดนโจมตีด้วยอาวุธหรือ Unarmed Strike ใช้ Reaction ลด Damage ลง 1d4'], ['Skills Expert', 'ได้ proficiency ใน Acrobatics, Athletics, Performance, Sleight of Hand หรือ Stealth 1 อย่าง'], ['Tools Expert', 'ได้ proficiency กับ Tool 1 ชนิดที่เลือก'], ['Unarmed Combat Expert', 'Unarmed Strike ที่โดนเป้าและทำ Damage ได้ ทำ Bludgeoning Damage เพิ่ม 1d4'], ['Weapon Expert', 'เลือกอาวุธ Simple หรือ Martial 1 ชนิด ได้ proficiency ถ้ามีอยู่แล้วใช้ Mastery ของอาวุธนั้นได้']] },
    orders: [{ o: 'Empower', n: 'ฝึกซ้อม', d: 'Character ที่ฝึกในห้องนี้วันละอย่างน้อย 8 ชั่วโมงครบ 7 วัน ได้ผลตามครูฝึก อยู่ 1 turn', in: [txt('who', 'ใครฝึก / เลือกอะไร', '')], show: (v, c) => c.opt[0] || '' }] }],
  ['trophy-room', 'Trophy Room', 'ห้องเก็บถ้วยรางวัล', 9, 'roomy', "DMG'24", '429924cae7f8815fafdbf8430547bcba', { hire: '1 คน', d: 'ห้องเก็บของที่ระลึก เช่น อาวุธจากศึกเก่า หัวสัตว์ที่ล่าได้ และของจากดันเจี้ยน',
    orders: [{ o: 'Research', n: 'ค้นคว้า', d: 'เลือกหัวข้อ เช่น ตำนาน สิ่งมีชีวิต หรือของที่มีชื่อเสียง ไม่จำเป็นต้องเกี่ยวกับของในห้อง ' + LORE, in: [txt('topic', 'หัวข้อ', '')], dm: 1 },
      { o: 'Research', n: 'หาของจุกจิก', d: "จบแล้วทอยเต๋า เลขคี่ไม่เจออะไร เลขคู่เจอ Magic Item 1 ชิ้น ทอยจากตาราง Implements – Common ใน DMG'24", dice: 1 }] }],

  ['archive', 'Archive', 'หอจดหมายเหตุ', 13, 'roomy', "DMG'24", '429924cae7f881b0a217fba2e4cf9ab6', { hire: '1 คน', vast: 1, d: 'คลังหนังสือ แผนที่ และม้วนบันทึกมีค่า มักอยู่หลังประตูลับหรือประตูที่ล็อกไว้ติดกับห้องสมุด',
    opt: { l: 'ตำราอ้างอิง', n: v => (v ? 3 : 1), c: [['ตำราเวทของ Aether-Forge', 'Intelligence (Arcana) เรื่อง Spell, Magic Item, สัญลักษณ์เวท, สำนักเวท และมิติ'], ['พงศาวดาร Hesperia', 'Intelligence (History) เรื่องเหตุการณ์ในอดีต บุคคลในตำนาน อาณาจักรโบราณ สงคราม และอารยธรรมที่สาบสูญ'], ['บันทึกคดีของนักสืบ Automarath', 'Intelligence (Investigation) เรื่องการอนุมานจากเบาะแส กับดัก รหัสลับ ปริศนา และกลไก'], ['สารานุกรมธรรมชาติแห่ง Novia', 'Intelligence (Nature) เรื่องภูมิประเทศ พืช สัตว์ และสภาพอากาศ'], ['คัมภีร์รวมศรัทธาแห่ง Telluria', 'Intelligence (Religion) เรื่องเทพ พิธีกรรม คำสวด ลำดับชั้นนักบวช สัญลักษณ์ศักดิ์สิทธิ์ และลัทธิลับ']] },
    auto: [['ตำราอ้างอิง', 'ขณะที่ Character และตำราอยู่ใน Bastion ได้ Advantage กับ Intelligence check ตอนใช้ action Study เรื่องที่ตำรานั้นครอบคลุม']],
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP ได้ตำราเพิ่มอีก 2 เล่ม']],
    orders: [{ o: 'Research', n: 'หาความรู้', d: 'Hireling ค้นในหอ 7 วัน ได้ความรู้เหมือนร่าย Legend Lore แล้วมาเล่าให้ Character ฟัง', in: [txt('topic', 'เรื่องที่หา', '')], dm: 1 }] }],
  ['artificers-forge', "Artificer's Forge", 'โรงหลอมของ Artificer', 13, 'roomy', 'EFA', '429924cae7f88117a974ef4da11d494e', { hire: '2 คน (ช่างเวท)', req: "ใช้ Artisan's Tools เป็น Spellcasting Focus ได้", d: 'โรงหลอมที่มีช่างเวทประจำ',
    auto: [['ผู้ช่วยสร้าง', "ตอน Character สร้าง Magic Item เองใน Bastion ตามกฎ DMG'24 Hireling 1 หรือ 2 คนของห้องนี้ช่วยได้ ทำให้ใช้เวลาน้อยลง"], ['เติม Charge', 'ทุกครั้งที่ Magic Item ที่อยู่ใน Bastion ฟื้น Charge จะได้ Charge คืนเพิ่มอีก 1']],
    orders: [magic("DMG'24", 13, 2)] }],
  ['inquisitive-agency', 'Inquisitive Agency', 'สำนักงานนักสืบ', 13, 'roomy', 'EFA', '429924cae7f8818c938edc205f39bde1', { hire: '1 คน (เลขานุการ)', d: 'สำนักงานนักสืบของ Character เอง หรือสาขาของสำนักงานใหญ่กว่า',
    info: [['Bastion เคลื่อนที่', 'ระหว่างเดินทางสั่ง Research ห้องนี้ไม่ได้ ไปถึงที่ใหม่แล้ว การสั่งครั้งแรกใช้ 7 วันวางเครือข่ายใหม่ก่อน']],
    orders: [{ o: 'Research', n: 'สืบตัวบุคคล', d: 'รวบรวมความเคลื่อนไหวของคน 1 คนในรัศมี 10 ไมล์จาก Bastion ช่วง 7 วันก่อนหน้าและ 7 วันข้างหน้า', in: [txt('who', 'ชื่อคน', '')], dm: 1 }] }],
  ['lightning-generator', 'Lightning Generator', 'เครื่องกำเนิดสายฟ้า', 13, 'roomy', 'RHW', '429924cae7f88180a802d8da22384de1', { hire: '1 คน', d: 'เครื่องแปลงไฟฟ้าในอากาศมาใช้งานต่าง ๆ',
    auto: [['Charm of Electromancy', 'นอน Long Rest ในห้องนี้ แล้วรับ Lightning Damage 8d6 จากนั้นได้ Charm อยู่ 1 turn มี 3 Charge ใช้ 1 Charge ร่าย Telekinesis ได้'], ['ปลุกชีพ', 'ร่าย Raise Dead หรือ Resurrection ในห้องนี้ ค่า Material component ลดลง 1,000 GP (ต่ำสุด 0 GP)']],
    orders: [{ o: 'Empower', n: 'สายฟ้าแห่งชีวิต', d: 'ร่าย Animate Objects ใส่วัตถุขนาด Large หรือ Huge 1 ชิ้นใน Bastion อยู่ 1 turn ไม่ต้อง Concentration', in: [txt('item', 'วัตถุ', '')] }] }],
  ['manifest-zone', 'Manifest Zone', 'เขตพลังมิติ', 13, 'vast', 'EFA', '429924cae7f8817897baf62b5bf61e3f', { hire: '1 คน', req: 'ใช้ Spellcasting Focus ได้', d: 'ฐานได้รับพลังจากมิติหนึ่งของ The Cosmic Spindle เลือกมิติตอนสร้างห้อง',
    opt: { l: 'มิติ', n: () => 1, c: [['The Empyrean แบบที่ 1', 'ใช้ Charm จบสภาพ Blinded, Deafened, Paralyzed หรือ Poisoned ของตัวเอง'], ['The Empyrean แบบที่ 2', 'Spell ที่ฟื้น Hit Point หรือทำ Radiant Damage ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level'], ['The Arcadia แบบที่ 1', 'Spell สาย Enchantment หรือ Illusion เป้าหมาย 1 ตัวทอย Saving Throw ด้วย Disadvantage'], ['The Arcadia แบบที่ 2', 'Spell ที่เรียก Beast, Elemental หรือ Fey ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level'], ['The Umbra', 'Spell สาย Necromancy ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level'], ['The Primordial แบบที่ 1', 'Spell ที่ทำ Fire Damage ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level'], ['The Primordial แบบที่ 2', 'Spell ที่ทำ Cold Damage ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level'], ['The Pandemonium', 'ตอนโจมตีติด Critical Hit ทำ Damage เพิ่ม 10 เป็นชนิดเดียวกับการโจมตีนั้น'], ['The Nether', 'Spell ที่ปลุกหรือเรียก Undead ทำงานเหมือนใช้ Slot สูงขึ้น 1 Level'], ['The Sidereal', 'ใช้ Bonus Action ได้ Fly Speed เท่ากับ Speed นาน 1 นาที'], ['The Void', "ตอนใช้ Spell Slot ร่าย Spell ทอยตาราง Wild Magic Surge ใน PHB'24 ได้"]] },
    info: [['Bastion เคลื่อนที่', 'การเชื่อมมิติหยุดระหว่างเดินทาง ไปถึงที่ใหม่แล้วสั่ง Empower เพื่อเชื่อมมิติใหม่ ใช้ 7 วัน จากนั้นสั่งได้ตามปกติ']],
    orders: [{ o: 'Empower', n: 'Manifest Charm', d: 'Hireling ทำพิธี 7 วัน ได้ Charm ตามมิติที่เชื่อม อยู่จนกว่าจะใช้ Character ไม่ต้องอยู่ใน Bastion', show: (v, c) => c.opt[0] || '' }] }],
  ['meditation-chamber', 'Meditation Chamber', 'ห้องสมาธิ', 13, 'cramped', "DMG'24", '429924cae7f88137b247eb3a2b1fd2c1', { hire: '1 คน', d: 'ห้องผ่อนคลายที่ช่วยให้กาย ใจ และวิญญาณสมดุล',
    auto: [['เสริมกายใจ', 'ทำสมาธิในห้องนี้ 7 วันโดยไม่ออกจาก Bastion จบแล้วได้ Advantage กับ Saving Throw 2 ชนิด อยู่ 1 turn สุ่มด้วย 1d6 (1 Strength, 2 Dexterity, 3 Constitution, 4 Intelligence, 5 Wisdom, 6 Charisma) ถ้าได้ซ้ำทอยใหม่']],
    orders: [{ o: 'Empower', n: 'ความสงบภายใน', d: 'ครั้งถัดไปที่ต้องทอยเหตุการณ์ของ Bastion (ตารางเหตุการณ์ผีสิง) ทอยได้ 2 ครั้ง เห็นผลทั้งคู่แล้วเลือกเองว่าจะใช้ผลไหน', fx: 'calm' }] }],
  ['menagerie', 'Menagerie', 'สวนสัตว์', 13, 'vast', "DMG'24", '429924cae7f881c69ef7db9d7b6114cb', { hire: '2 คน', d: 'มีคอกพอสำหรับสัตว์ขนาด Large 4 ตัว (Small หรือ Medium 4 ตัวกินที่เท่า Large 1 ตัว)',
    info: [['สัตว์เป็น Defender', 'สัตว์ในห้องนับเป็น Bastion Defender ถ้าเลือกไม่นับ จะเรียกมาป้องกันฐานไม่ได้'], ['สัตว์อื่นที่ DM อนุญาต', 'CR 0–1/8 = 50 GP, 1/4 = 250 GP, 1/2 = 500 GP, 1 = 1,000 GP, 2 = 2,000 GP, 3 = 3,500 GP']],
    orders: [{ o: 'Recruit', n: 'หาสัตว์', d: 'Hireling หาสัตว์ 1 ตัวมาเลี้ยง จ่ายตามราคาในตาราง', in: [sel('b', 'สัตว์', [...BEASTS.map(b => [b[0], `${b[0]} (${b[1]}) ${gp(b[2])}`]), ['*', 'สัตว์อื่นที่ DM อนุญาต']]), txt('name', 'ชื่อสัตว์ (ถ้ามี)', ''), num('price', 'ราคา ถ้าเป็นสัตว์อื่น (GP)', 0)],
      gp: v => (v.b === '*' ? N(v.price) : BEASTS.find(b => b[0] === v.b)[2]), fx: 'beast' }] }],
  ['museum', 'Museum', 'พิพิธภัณฑ์', 13, 'roomy', 'EFA', '429924cae7f881778cb4d33c9f63cbc7', { hire: '1 คน (Vast 3 คน)', vast: 1, d: 'เก็บโบราณวัตถุและสมบัติจากการสำรวจที่ Character เคยไปหรือเคยสนับสนุน',
    opt: { l: 'ที่มาของสมบัติ', n: v => (v ? 2 : 1), c: [['รังมังกรแห่ง Primordia', "ขณะมี Charm รู้ภาษา Draconic / ใช้ Charm ร่าย Dragon's Breath (แบบ Level 4) ใส่ตัวเองเท่านั้น"], ['ป้อมเหล็กแห่ง The Pandemonium', 'ขณะมี Charm รู้ภาษา Abyssal และ Infernal / ใช้ Charm ร่าย Ray of Sickness (แบบ Level 4)'], ['ซากจักรวรรดิ Goblinoid โบราณ', 'ขณะมี Charm รู้ภาษา Goblin / ใช้ Charm ร่าย Staggering Smite'], ['ถ้ำลึกใต้พิภพ', 'ขณะมี Charm ได้ Darkvision 120 ฟุต / ใช้ Charm ได้ Truesight 60 ฟุต นาน 1 นาที'], ['ซากอารยธรรมยักษ์แห่ง Primordia', 'ขณะมี Charm รู้ภาษา Giant / ใช้ Charm ใช้ Bonus Action เปลี่ยนค่า Strength เป็น 25 นาน 1 ชั่วโมง']] },
    auto: [['ความลับในอดีต', 'ศึกษาสมบัติ 7 วัน แล้วนอน Long Rest ใน Bastion ได้ Charm ตามที่มาของสมบัติ อยู่ 1 turn หรือจนกว่าจะใช้']],
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP มีสมบัติ 2 ชิ้นที่มาต่างกัน และได้ Hireling เพิ่ม 2 คน']],
    orders: [{ o: 'Research', n: 'ความรู้เฉพาะทาง', d: 'Hireling ศึกษาสมบัติ 7 วัน ได้ความรู้เรื่องประวัติศาสตร์โบราณเหมือนร่าย Legend Lore', in: [txt('topic', 'เรื่องที่ศึกษา', '')], dm: 1 }] }],
  ['observatory', 'Observatory', 'หอดูดาว', 13, 'roomy', "DMG'24", '429924cae7f8812fbbb8cce84cd0055c', { hire: '1 คน', req: 'ใช้ Spellcasting Focus ได้', d: 'หอบนยอด Bastion มีกล้องส่องท้องฟ้ายามค่ำคืน ส่องไปถึง The Sidereal และ The Void',
    auto: [['Charm ร่าย Contact Other Plane', 'นอน Long Rest ในห้องนี้ ได้ Charm ร่าย Contact Other Plane ได้ 1 ครั้ง ไม่ใช้ Spell Slot อยู่ 1 turn หรือจนกว่าจะใช้']],
    orders: [{ o: 'Empower', n: 'ค้นพบความลับดวงดาว', d: "ส่องดาว 7 คืนติดกัน แล้วทอยเต๋า เลขคู่ไม่ได้อะไร เลขคี่ได้ Charm of Darkvision, Charm of Heroism หรือ Charm of Vitality (DMG'24) ให้ Character หรือคนที่เลือกในมิติเดียวกัน", dice: 1, in: [txt('who', 'ให้ใคร', '')] }] }],
  ['pub', 'Pub', 'ร้านเหล้า', 13, 'roomy', "DMG'24", '429924cae7f8819ca111f2d885a5ab2f', { hire: '1 คน (Vast 4 คน)', vast: 1, d: 'จะเป็นบาร์ ร้านกาแฟ หรือร้านน้ำชาก็ได้ บาร์เทนเดอร์ (Hireling) มีเครือข่ายสายลับในชุมชนใกล้ ๆ',
    opt: { l: 'เครื่องดื่มพิเศษ', n: v => (v ? 2 : 1), c: [['เอลยักษ์ Primordia', 'ตัวใหญ่ขึ้นเหมือนผล Enlarge ของ Spell Enlarge/Reduce'], ['ไวน์ใยไหมของ Tessari', 'ได้ผลเหมือน Spell Spider Climb'], ['ชาแสงจันทร์', 'ได้ Darkvision 60 ฟุต ถ้ามีอยู่แล้วระยะเพิ่มอีก 60 ฟุต'], ['สตาวต์ผู้พิทักษ์', 'ได้ Resistance ต่อ Necrotic Damage'], ['เหล้ากล้าหาญ', 'ผ่าน Saving Throw เพื่อป้องกันหรือจบสภาพ Frightened อัตโนมัติ']] },
    auto: [['เครื่องดื่มพิเศษ', 'เปลี่ยนชนิดได้ตอนเริ่มทุก Bastion turn ดื่ม 1 แก้วได้ผล 24 ชั่วโมง เครื่องดื่มที่รินแล้วหมดพลังใน 24 ชั่วโมง']],
    info: [['ขยายเป็น Vast', 'จ่าย 2,000 GP มีเครื่องดื่มพร้อมกัน 2 อย่าง และได้ Hireling เพิ่ม 3 คน']],
    orders: [{ o: 'Research', n: 'หาข่าว', d: 'ตลอด 7 วัน สายลับรู้เหตุการณ์สำคัญในรัศมี 10 ไมล์จาก Bastion และบอกตำแหน่งของคนหรือสิ่งมีชีวิตที่ Character รู้จักได้ถ้าอยู่ในรัศมี 50 ไมล์', in: [txt('who', 'ตามหาใคร (ถ้ามี)', '')], dm: 1 }] }],
  ['reliquary', 'Reliquary', 'ห้องเก็บพระธาตุ', 13, 'cramped', "DMG'24", '429924cae7f881b2a3ecf1665fa91b92', { hire: '1 คน', req: HOLY, d: 'ห้องนิรภัยเก็บวัตถุศักดิ์สิทธิ์',
    auto: [['Charm ร่าย Greater Restoration', charm('Greater Restoration', ' และ Material component')]],
    orders: [{ o: 'Harvest', n: 'เครื่องราง', d: 'ได้เครื่องราง 1 ชิ้น ไม่เสียเงิน ใช้แทน Material component ของ Spell ได้ 1 ครั้ง ถ้าราคาไม่เกิน 1,000 GP ใช้แล้วต้องนำกลับมาสั่ง Harvest ใหม่' }] }],
  ['spirit-vault', 'Spirit Vault', 'ห้องขังวิญญาณ', 13, 'roomy', 'RHW', '429924cae7f881e58690eb3707bccf7f', { hire: '1 คน', haunted: 1, d: 'ห้องที่มีเวทผนึกไว้ขังและขับไล่วิญญาณร้าย ถือว่าผีสิงเสมอ',
    auto: [['ความรู้ลี้ลับ', 'นอน Long Rest ในห้องนี้ เลือก Charm 1 อย่าง อยู่ 1 turn หรือจนกว่าจะใช้ ไม่ต้องใช้ Material component เลือกใช้ Intelligence, Wisdom หรือ Charisma เป็นค่าร่าย'], ['Charm of Exorcism', 'ร่าย Dispel Evil and Good หรือ Remove Curse'], ['Charm of Malediction', 'ร่าย Hex (แบบ Level 3) หรือ Bestow Curse']],
    orders: [{ o: 'Research', n: 'ถามวิญญาณ', d: 'สอบถามวิญญาณที่ขังไว้ 7 วัน แล้วทอย 1d6 ถ้าได้ 1: Character ทำเองรับ Psychic Damage 6d6 หรือ Hireling ตายทันทีและห้องใช้ไม่ได้จนถึง Bastion turn ถัดไป / 2–6 ได้คำตอบเหมือนร่าย Contact Other Plane สำเร็จ', dice: 1, dm: 1, in: [sel('w', 'ใครทำ', [['Hireling', 'Hireling'], ['Character', 'Character']]), txt('topic', 'คำถาม', '')] }] }],

  ['construct-forge', 'Construct Forge', 'โรงสร้างหุ่นกล', 17, 'vast', 'EFA', '429924cae7f881cd91b2e07498103731', { hire: '2 คน', req: "ใช้ Artisan's Tools เป็น Spellcasting Focus ได้", d: 'โรงสร้างหุ่นกล',
    info: [['หุ่นกลเป็น Defender', 'หุ่นกลนับเป็น Bastion Defender ถ้าเลือกไม่นับ จะเรียกมาป้องกันฐานไม่ได้'], ['ข้อห้าม', 'Warforged Titan สร้างไม่ได้ กฎหมายของ Automarath ห้ามสร้างหุ่นสงครามขนาดยักษ์']],
    orders: [{ o: 'Recruit', n: 'สร้างหุ่นกล', d: 'Hireling สร้างหุ่นกล 1 ตัว ใช้เวลาและเงินตามตาราง', in: [sel('b', 'หุ่นกล', CONSTRUCTS.map(b => [b[0], `${b[0]}: ${b[1]} วัน ${gp(b[2])}`])), txt('name', 'ชื่อ (ถ้ามี)', '')],
      days: v => CONSTRUCTS.find(b => b[0] === v.b)[1], gp: v => CONSTRUCTS.find(b => b[0] === v.b)[2], fx: 'construct' }] }],
  ['demiplane', 'Demiplane', 'มิติส่วนตัว', 17, 'vast', "DMG'24", '429924cae7f88154a0faf8ae811f4696', { hire: '1 คน', noplan: 1, req: ARC, d: 'ประตูกว้าง 5 ฟุต สูง 10 ฟุตปรากฏบนผนังของห้องอื่นใน Bastion ข้างในเป็นห้องหินในมิติพิเศษ ไม่ได้ต่อกับส่วนอื่นของฐาน เปิดได้เฉพาะ Character และ Hireling ของฐาน',
    auto: [['เสกของ', 'ขณะอยู่ในมิตินี้ ใช้ Magic action เสกของธรรมดา ขนาดไม่เกิน 5 ฟุตทุกด้าน ราคาไม่เกิน 5 GP ทำจากวัสดุที่ไม่มีค่า ใช้ได้อีกครั้งหลังนอน Long Rest']],
    orders: [{ o: 'Empower', n: 'อักษรเวทป้องกัน', d: 'อยู่ 1 turn ระหว่างนั้นทุกครั้งที่นอน Long Rest เต็มในมิตินี้ได้ Temporary Hit Point เท่ากับ 5 × Level', show: (v, c) => `Temporary Hit Point ${5 * c.level}` }] }],
  ['guildhall', 'Guildhall', 'หอกิลด์', 17, 'vast', "DMG'24", '429924cae7f881b7aacafa908461c90f', { hire: '1 คน', req: 'มี Expertise ใน Skill ใดก็ได้', d: 'Character เป็นหัวหน้ากิลด์ที่มีสมาชิกราว 50 คน ห้องนี้เป็นห้องประชุมของกิลด์',
    opt: { l: 'กิลด์', n: () => 1, c: [['กิลด์นักผจญภัย', 'ส่งไปฆ่าหรือจับ Beast CR 2 หรือต่ำกว่าในรัศมี 50 ไมล์ ใช้ 1d6 + 1 วัน'], ['กิลด์คนทำขนม', 'ทำขนมให้งานใหญ่ภายใน 7 วัน รับเงิน 500 GP หรือบุญคุณจากเจ้าภาพ'], ['กิลด์โรงเบียร์', 'ส่งเบียร์ถังขนาด 40 แกลลอน 50 ถัง (ถังละ 10 GP) มาถึง Bastion ใน 7 วัน'], ['กิลด์ช่างหิน', 'สร้างกำแพงป้องกันโดยไม่เสียเงิน ช่องละ 1 วันแทน 10 วัน'], ['กิลด์ช่างต่อเรือ', "ต่อพาหนะ 1 ลำจากตาราง Airborne and Waterborne Vehicles ใน PHB'24 จ่ายเต็มราคา ใช้ 1 วันต่อราคา 1,000 GP"], ['กิลด์โจร', 'ขโมยของที่ไม่ใช่ของเวท ขนาดไม่เกิน 5 ฟุต ในรัศมี 50 ไมล์ ส่งถึง Bastion ใน 1d6 + 1 วัน'], ['กิลด์อื่นที่คุยกับ DM', 'ตามที่ตกลงกับ DM']] },
    orders: [{ o: 'Recruit', n: 'มอบหมายงานกิลด์', d: 'รวบรวมสมาชิกไปทำงานตามชนิดกิลด์ งานแบบอื่นต้องให้ DM อนุญาต', in: [txt('job', 'รายละเอียดงาน', ''), num('days', 'ใช้กี่วัน', 7, 1, 400), num('cost', 'เงินที่จ่าย (GP)', 0)], days: v => N(v.days) || 7, gp: v => N(v.cost), dm: 1,
      show: (v, c) => c.opt[0] || '', warn: (v, c) => (c.opt[0] === 'กิลด์ช่างหิน' ? 'วาดกำแพงในแท็บผังแล้ว ตอนบันทึกให้เลือก "กิลด์ช่างหินสร้างให้"' : '') }] }],
  ['liminal-space', 'Liminal Space', 'มิติเชื่อมต่อ', 17, 'vast', 'RHW', '429924cae7f8815c896bd7fe313b1a56', { hire: '1 คน', haunted: 1, noplan: 1, d: 'ห้องนี้ไม่กินพื้นที่ของฐาน ทางเข้าโผล่ตามตู้ ซอกใต้พื้น และเงามืดของห้องอื่น ๆ เชื่อมไปยังมิติเวิ้งว้าง ถือว่าผีสิงเสมอ',
    auto: [['ข้อตกลงมืด', 'เข้าไปเจรจากับสิ่งในห้องนี้ 7 วันโดยไม่ออกจาก Bastion จบแล้วเลือก Dark Gift feat ได้ 1 อย่าง มีได้ทีละ 1 อย่าง ถ้าทำอีกครั้ง feat ใหม่จะแทนอันเดิม']],
    info: [['สิ่งที่อยู่ในห้องเป็น Defender', 'แต่ละตัวนับเป็น Bastion Defender และลดจำนวนลูกเต๋าที่ทอยเสีย Defender ลง 1 ลูก ใช้ stat Unspeakable Horror มีได้สูงสุด 3 ตัว เพิ่มในรายชื่อ Defender โดยใช้ชื่อ Unspeakable Horror เว็บจะลดลูกเต๋าให้เองเมื่อฐานถูกโจมตี']],
    orders: [{ o: 'Recruit', n: 'คนแปลกหน้า', d: 'พิธีอัญเชิญ 7 วัน ใช้ 1,000 GP แล้วทอยเต๋า เลขคี่: ปฏิเสธและฆ่า Hireling ห้องใช้ไม่ได้จนถึง Bastion turn ถัดไป / เลขคู่: ยอมมาอยู่ในห้องนี้', gp: () => 1000, dice: 1 }] }],
  ['sanctum', 'Sanctum', 'วิหารส่วนตัว', 17, 'roomy', "DMG'24", '429924cae7f8815f9d6bd087187888a2', { hire: '4 คน', req: HOLY, d: 'ที่พักใจและที่รักษาตัว',
    auto: [['Charm ร่าย Heal', charm('Heal')], ['กลับวิหาร', 'เตรียม Word of Recall ไว้เสมอ และใช้ Sanctum เป็นจุดหมายของ Spell ได้ คน 1 คนที่เลือกซึ่งมาถึงด้วย Spell นี้ได้ผลของ Heal']],
    orders: [{ o: 'Empower', n: 'พิธีเสริมกำลัง', d: 'ผู้รับไม่ต้องอยู่ใน Bastion ทุกครั้งที่ผู้รับนอน Long Rest ได้ Temporary Hit Point เท่ากับ Level ของคนที่สั่ง อยู่ 1 turn', in: [txt('who', 'ให้ใคร', '')], show: (v, c) => `Temporary Hit Point ${c.level}` }] }],
  ['war-room', 'War Room', 'ห้องบัญชาการ', 17, 'vast', "DMG'24", '429924cae7f88124a777ed2fa1c1f3c2', { hire: '(นายทหาร) 2 คนขึ้นไป', req: 'มี Fighting Style หรือ Unarmored Defense', d: 'ห้องวางแผนการรบกับนายทหารคนสนิท แต่ละคนเป็น Veteran Warrior ที่มี Alignment เดียวกับ Character เริ่มต้นมี 2 คน',
    auto: [['นายทหารช่วยรับมือ', 'นายทหารเป็น Hireling ไม่ใช่ Bastion Defender แต่ถ้าฐานถูกโจมตี นายทหารแต่ละคนที่พักอยู่ในฐานลดจำนวนลูกเต๋าที่ทอยเสีย Defender ลง 1 ลูก']],
    orders: [{ o: 'Recruit', n: 'นายทหาร', d: 'ได้นายทหารเพิ่ม 1 คน มีได้สูงสุด 10 คน', in: [txt('name', 'ชื่อนายทหาร', '')], fx: 'men' },
      { o: 'Recruit', n: 'กองทหาร', d: 'นายทหารแต่ละคนรวบรวม Guard ได้ 100 คนใน 7 วัน (ขี่ Riding Horse ได้ 20 คน) ค่าอาหาร 1 GP ต่อวันต่อทหารหรือม้า 1 ตัว กองทัพต้องมีคนนำ และแตกทัพถ้าขาดอาหาร 1 วัน', in: [num('off', 'นายทหารกี่คน', 2, 1, 10), sel('m', 'แบบ', [['foot', 'เดินเท้า (คนละ 100)'], ['horse', 'ขี่ม้า (คนละ 20)']]), num('days', 'จ่ายค่าอาหารกี่วัน', 0, 0, 365)],
        gp: v => N(v.off) * (v.m === 'horse' ? 40 : 100) * N(v.days), show: v => `Guard ${N(v.off) * (v.m === 'horse' ? 20 : 100)} คน` }] }],
];

export const ROOMS = R.map(([key, name, th, level, size, book, nid, x]) => ({
  key, name, th, level, size, book, hire: '', req: '', auto: [], info: [], ...x, vast: !!x.vast, multi: !!x.multi,
  url: 'https://app.notion.com/p/' + nid, kinds: [...new Set(x.orders.map(o => o.o).filter(Boolean))],
}));
export const ROOM = Object.fromEntries(ROOMS.map(r => [r.key, r]));
/** ที่ที่สัตว์ใน Menagerie ใช้ นับเป็นตัวขนาด Large (มีที่ 4 ตัว) */
export const beastRoom = name => { const b = BEASTS.find(x => name.endsWith(x[0])); return b && b[1] !== 'Large' ? 0.25 : 1; };
export const BASICS = [['bedroom', 'Bedroom', 'ห้องนอน'], ['courtyard', 'Courtyard', 'ลานกลาง'], ['dining', 'Dining Room', 'ห้องอาหาร'], ['kitchen', 'Kitchen', 'ครัว'], ['parlor', 'Parlor', 'ห้องรับแขก'], ['storage', 'Storage', 'ห้องเก็บของ']];
