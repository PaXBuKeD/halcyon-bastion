// ลิงก์ Cloudflare Worker (ไม่มี / ท้ายลิงก์) ถ้าเว้นว่าง เว็บจะทำงานในโหมดทดลอง: ข้อมูลอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น
const WORKER = 'https://halcyon-bastion.momlalalove.workers.dev';
// เปิดโหมดทดลองได้เสมอด้วย ?demo ท้ายลิงก์ หรือเปิดไฟล์จากเครื่องตรง ๆ
const demo = typeof location !== 'undefined' && (location.protocol === 'file:' || new URLSearchParams(location.search).has('demo'));
export const API_URL = demo ? '' : WORKER;
export const COMPENDIUM = 'https://app.notion.com/p/429924cae7f8819da9d4ef352981c92f';
