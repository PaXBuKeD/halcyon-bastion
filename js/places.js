// ที่ตั้งที่ The Halcyon Society จัดหาที่ดินให้ได้ ระยะทางมาจาก W04.1, W05 และ W06 ของ Campaign Compendium (23 ธ.ค. 2026)
// ถ้าแก้ระยะทางใน Notion ต้องแก้ไฟล์นี้ด้วย
// [id, ชื่อ, ชื่อไทย, ทิศ, ไมล์จาก Automarath, คำอธิบาย, x]
// x.rail = สถานีที่ลง ('' = มีสถานีที่นี่เลย), x.walk = ไมล์ที่ต้องเดินต่อจากสถานี, x.train = เวลารถไฟเป็นวัน (เมืองเอกของรัฐ ตามตาราง W06)
// x.port = จอดเรือได้ (ใช้เป็นท่าประจำของฐานเคลื่อนที่), x.boat = มีเรือจาก The Anchorage, x.ghost = เข้ากับฐานผีสิง
const G = [
  ['ในเมือง Automarath', [
    ['habitation-rings', 'Habitation Rings', 'แฮบิเทชัน ริงส์', '', 0, 'ย่านที่คนส่วนใหญ่ของเมืองอยู่ มีร้านค้า ตลาด รถราง และคนทุกเผ่า เหมาะกับห้องชุด บ้าน หรือร้าน'],
    ['old-leadendrift', 'Old Leadendrift', 'ย่านเก่าริมน้ำตก', '', 0, 'บ้านหินเก่าสองฝั่งแม่น้ำบนที่ราบสูงข้างน้ำตก ย่านที่เงียบที่สุดของเมือง'],
    ['engine-underbelly', 'Engine Underbelly', 'เอนจิน อันเดอร์เบลลี', '', 0, 'ชั้นห้องเครื่องของเมือง ร้อนและเสียงดัง เต็มไปด้วยเตาหลอมกับช่าง เหมาะกับโรงงานหรือโรงซ่อม'],
    ['anchorage', 'The Anchorage', 'ดิ แองเคอเรจ', '', 0, 'ชุมชนรอบขาจักรกลใต้น้ำตก มืด ชื้น ทางการแทบไม่ลงมา มีท่าเรือแม่น้ำ', { port: 1 }],
  ]],
  ['ใกล้เมือง: เดินถึงภายใน 1 วัน', [
    ['meridian-yards', 'Meridian Yards', 'เมอริเดียน ยาร์ดส์', 'ตะวันตก', 5, 'ลานจอดหัวรถจักรและโรงซ่อมรถไฟ เหมาะกับโกดังหรือโรงซ่อมริมราง', { rail: '' }],
    ['corkscrew-junction', 'Corkscrew Junction', 'คอร์กสกรูว์จังก์ชัน', 'ตะวันออก', 5, 'สถานีเล็กที่ตีนหน้าผา ตรงที่รางรถไฟแยกเป็นสองสาย', { rail: '' }],
    ['the-cradle', 'The Cradle', 'เดอะ เครเดิล', 'เหนือ', 8, 'ลานประกอบป้อมเก่า เหลือนั่งร้านเหล็กยักษ์กับกองชิ้นส่วนขึ้นสนิม'],
    ['wardens-siding', "Warden's Siding", 'วอร์เดนส์ไซดิง', 'ใต้', 20, 'จุดหลีกรถไฟที่มีค่ายทหารเล็ก ๆ อยู่ข้างราง', { rail: '' }],
    ['spraymire', 'The Spraymire', 'สเปรย์ไมร์', 'ตะวันออก', 17, 'ขอบบึงริมแม่น้ำ หมอกลงทุกเช้า'],
  ]],
  ['ชนบทรอบเมือง: เดิน 1–2 วัน', [
    ['drywell', 'Drywell', 'ดรายเวลล์', 'ตะวันตก', 25, 'หมู่บ้านไร่ปศุสัตว์ หลังจากนี้ไปเป็นทุ่งโล่ง เหมาะกับฟาร์ม'],
    ['mistwillow', 'Mistwillow', 'มิสต์วิลโลว์', 'ตะวันออก', 26, 'หมู่บ้านประมงริมแม่น้ำ มีท่าเรือแพ', { port: 1, boat: 1 }],
    ['willowrun', 'The Willowrun', 'วิลโลว์รัน', 'ตะวันออก', 26, 'ป่าวิลโลว์ริมน้ำ ที่ดินอยู่นอกเขตล่าสัตว์ของขุนนาง'],
    ['ferrisford', 'Ferrisford', 'เฟอร์ริสฟอร์ด', 'ตะวันตกเฉียงใต้', 28, 'เมืองเล็กริมสะพานเหล็กที่รถไฟข้ามแม่น้ำ', { rail: '' }],
    ['signal-hill', 'Signal Hill', 'ซิกแนลฮิลล์', 'เหนือ', 30, 'เนินโล่งข้างหอสัญญาณเรือเหาะ มีคนอยู่ไม่กี่คน'],
    ['hollowstep-wood', 'Hollowstep Wood', 'ป่าฮอลโลว์สเต็ป', 'ใต้', 31, 'ป่าในหุบผาแคบ ๆ มีถ้ำตามหน้าผา', { rail: "Warden's Siding", walk: 11 }],
    ['charcoal-hollow', 'Charcoal Hollow', 'หมู่บ้านเผาถ่าน', 'ใต้', 36, 'หมู่บ้านเผาถ่านกลางป่า ส่งถ่านให้โรงตีเหล็กในเมือง', { rail: "Warden's Siding", walk: 16 }],
    ['cottonwood-bottoms', 'Cottonwood Bottoms', 'ป่าคอตตอนวูดริมน้ำ', 'ตะวันตกเฉียงใต้', 38, 'ป่าริมแม่น้ำบนที่ราบสูง ที่พักแรมของคนต้อนสัตว์', { rail: 'Ferrisford', walk: 10 }],
    ['ashwick-redoubt', 'Ashwick Redoubt', 'แอชวิกรีดาวต์', 'ตะวันออกเฉียงใต้', 40, 'ป้อมดินเก่าจากสงครามรอยแยก ข้างป้อมมีหลุมศพหมู่', { ghost: 1 }],
    ['stairfall', 'Stairfall', 'สแตร์ฟอลล์', 'ใต้', 43, 'ผาหินหลายชั้นที่มีถ้ำเต็มหน้าผา เหมาะกับฐานในถ้ำ', { rail: "Warden's Siding", walk: 23 }],
    ['larkspur-halt', 'Larkspur Halt', 'ลาร์คสเปอร์ฮอลต์', 'เหนือ', 45, 'สถานีเติมน้ำที่รถไฟจอดทุกขบวน มีชุมชนเล็กรอบสถานี', { rail: '' }],
    ['brackwater-landing', 'Brackwater Landing', 'แบร็กวอเตอร์แลนดิง', 'ตะวันออก', 46, 'ท่าเรือแพริมแม่น้ำที่เรือสินค้าพักค้างคืน', { port: 1, boat: 1 }],
  ]],
  ['ไกลออกไปในเขตเมืองหลวง', [
    ['copperseam-drift', 'Copperseam Drift', 'เหมืองคอปเปอร์ซีม', 'เหนือ', 59, 'ปากเหมืองทองแดงร้างบนหน้าผา ชั้นล่างน้ำท่วม', { rail: 'Larkspur Halt', walk: 14 }],
    ['tallow-flats', 'Tallow Flats', 'แทลโลว์แฟลตส์', 'ใต้', 65, 'หมู่บ้านเลี้ยงแกะและทำเทียน'],
    ['ottersbank', 'Ottersbank', 'ออตเตอร์สแบงก์', 'ตะวันตกเฉียงใต้', 74, 'หมู่บ้านท่าข้ามแม่น้ำตอนบน ชาวบ้านจับปลาและเลี้ยงนาก', { port: 1 }],
    ['kettle-creek', 'Kettle Creek', 'เคทเทิลครีก', 'ตะวันออกเฉียงใต้', 74, 'เมืองคนงานริมแม่น้ำ', { port: 1, boat: 1 }],
    ['quillons-cross', "Quillon's Cross", 'ควิลลอนส์ครอส', 'ตะวันตก', 81, 'เมืองเล็กที่ทางแยกบนที่ราบสูง มีตลาดม้าและที่ทำการไปรษณีย์ม้าเร็ว'],
    ['elmshade-wood', 'Elmshade Wood', 'ป่าเอล์มเชด', 'เหนือ', 90, 'ป่าเอล์มรอบเมือง Elmsgate มีคนตัดไม้เข้ามาทำงาน', { rail: 'Larkspur Halt', walk: 45 }],
    ['elmsgate', 'Elmsgate', 'เอล์มสเกต', 'เหนือ', 95, 'เมืองเล็กชายป่าก่อนเข้าเขตรัฐ Thornwald', { rail: 'Larkspur Halt', walk: 50 }],
    ['halcyon-waystation', 'Halcyon Waystation', 'บ้านพักสมาคม', 'ตะวันตกเฉียงเหนือ', 97, 'ที่ดินข้างบ้านพักของ The Halcyon Society มีเสบียงและม้าสำรอง'],
    ['hobbs-well', "Hobb's Well", 'บ่อฮอบบ์', 'ตะวันตก', 127, 'บ่อน้ำลึกกลางทุ่งกับร้านค้าร้านเดียว'],
    ['hollis-windpump', 'Hollis Windpump', 'ฮอลลิสวินด์ปั๊ม', 'ตะวันตก', 176, 'ชุมชนสิบกว่าครอบครัวรอบปั๊มน้ำกังหันลม จุดพักสุดท้ายของกองคาราวาน'],
  ]],
  ['รัฐอื่น: ต้องนั่งรถไฟไกล', [
    ['ironcross', 'Ironcross', 'ไอรอนครอส', 'ตะวันออก', 270, 'เมืองเอกของรัฐ Carrowmark ชุมทางรถไฟและตลาดปศุสัตว์', { train: 1 }],
    ['mossgate', 'Mossgate', 'มอสเกต', 'เหนือ', 330, 'เมืองเอกของรัฐ Thornwald เมืองไม้ทั้งเมือง ติดป่าเรดวูดยักษ์', { train: 1 }],
    ['fort-greywater', 'Fort Greywater', 'ป้อมเกรย์วอเตอร์', 'ใต้', 350, 'เมืองป้อมทหารใกล้ชายแดนอันเดธ มีหอเก่าและป้อมร้างให้ซ่อมใช้', { train: 1.5, ghost: 1 }],
    ['port-meridian', 'Port Meridian', 'พอร์ตเมอริเดียน', 'ตะวันตกเฉียงเหนือ', 840, 'เมืองท่าเรือกลไฟที่ใหญ่ที่สุดของทวีป', { train: 3, port: 1 }],
    ['lanternbay', 'Lanternbay', 'แลนเทิร์นเบย์', 'ตะวันออกเฉียงเหนือ', 870, 'เมืองท่าโคมไฟกระดาษ มีท่าเรือเหาะใหญ่', { train: 3, port: 1 }],
    ['copperlode', 'Copperlode', 'คอปเปอร์โลด', 'ตะวันตก', 1070, 'เมืองเหมืองที่สร้างเกาะหน้าผาในเทือกเขา Highreach', { train: 4 }],
  ]],
];
// ลักษณะที่ดินสำหรับปุ่มสุ่มภูมิประเทศ: ชนิดใน scene.js ตามด้วยของเสริม (river road rail)
const LAND = {'habitation-rings': 'city', 'old-leadendrift': 'river road', 'engine-underbelly': 'city', 'anchorage': 'river road', 'meridian-yards': 'plains rail road', 'corkscrew-junction': 'cliff rail road', 'the-cradle': 'plains road', 'wardens-siding': 'plains rail road', 'spraymire': 'marsh road', 'drywell': 'plains road', 'mistwillow': 'river road', 'willowrun': 'forest river road', 'ferrisford': 'river rail road', 'signal-hill': 'plains road', 'hollowstep-wood': 'forest road', 'charcoal-hollow': 'forest road', 'cottonwood-bottoms': 'river road', 'ashwick-redoubt': 'plains road', 'stairfall': 'cliff road', 'larkspur-halt': 'plains rail road', 'brackwater-landing': 'river road', 'copperseam-drift': 'cliff road', 'tallow-flats': 'plains road', 'ottersbank': 'river road', 'kettle-creek': 'river road', 'quillons-cross': 'plains road', 'elmshade-wood': 'forest road', 'elmsgate': 'forest road', 'halcyon-waystation': 'plains road', 'hobbs-well': 'plains road', 'hollis-windpump': 'plains road', 'ironcross': 'city rail', 'mossgate': 'forest road', 'fort-greywater': 'plains road', 'port-meridian': 'coast road', 'lanternbay': 'coast road', 'copperlode': 'cliff road'};
export const PLACES = G.map(([group, L]) => [group, L.map(([id, name, th, dir, mi, d, x = {}]) => ({ id, name, th, dir, mi, d, land: LAND[id], ...x })).sort((a, b) => a.mi - b.mi)]);
export const PLACE = Object.assign(Object.create(null), Object.fromEntries(PLACES.flatMap(g => g[1]).map(p => [p.id, p])));
export const FOOT = 24; // ไมล์ต่อวัน เดินจังหวะปกติ

/** จำนวนวันเดินเท้า ปัดเป็นครึ่งวัน */
const half = mi => Math.max(0.5, Math.ceil((mi / FOOT) * 2 - 0.2) / 2);
const say = n => (n === 0.5 ? 'ครึ่งวัน' : n % 1 ? `${Math.floor(n)} วันครึ่ง` : `${n} วัน`);
/** ['เดินเท้า 2 วัน', 'รถไฟไม่กี่ชั่วโมง'] */
export function travel(p) {
  if (!p.mi) return ['อยู่ในเมือง ไม่ต้องเดินทาง'];
  if (p.train) return [`รถไฟราว ${say(p.train)}`];
  const o = [`เดินเท้าราว ${say(half(p.mi))}`];
  if (p.rail === '') o.push('รถไฟไม่กี่ชั่วโมง');
  if (p.rail) o.push(`รถไฟไป ${p.rail} แล้วเดินต่อราว ${say(half(p.walk))}`);
  if (p.boat) o.push('มีเรือจาก The Anchorage');
  return o;
}
export const miles = p => (p.mi ? `${p.dir}ของ Automarath ราว ${p.mi.toLocaleString('en-US')} ไมล์` : 'อยู่ใน Automarath');
export const full = p => `${p.name} (${p.th})`;

/** หน้าของที่ตั้งนี้ใน Halcyon Atlas ย่านในเมืองไม่มีหน้าของตัวเอง ให้ไปที่ Automarath */
export const atlas = p => 'https://paxbuked.github.io/Halcyon-Chronicle-Atlas/#' + (p.mi ? p.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'automarath');
