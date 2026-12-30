// เลื่อนและซูมผังให้ลื่น: ระหว่างลากขยับภาพที่วาดไว้แล้วทั้งแผ่น หยุดมือแล้วค่อยวาดใหม่ให้คม
import { C } from './art.js';

const M = 0.3; // วาดเผื่อรอบกรอบด้านละ 30% ลากแล้วขอบไม่โล่ง

/** svgs = ภาพที่ซ้อนกันในกรอบเดียว now() = มุมมองล่าสุด { x, y, z } W, H = ขนาดกรอบ onSettle = ตอนวาดใหม่ */
export function makeGlide(svgs, now, W, H, onSettle = () => {}) {
  let at = null, raf = 0, timer = 0;
  const live = () => svgs[0].isConnected;
  function settle() {
    cancelAnimationFrame(raf); clearTimeout(timer); raf = timer = 0; const v = now(); at = { ...v };
    const w = W * (1 + 2 * M), h = H * (1 + 2 * M), box = `${(v.x - (W * M) / v.z) * C} ${(v.y - (H * M) / v.z) * C} ${(w / v.z) * C} ${(h / v.z) * C}`;
    for (const s of svgs) { s.setAttribute('viewBox', box); Object.assign(s.style, { position: 'absolute', left: `${-W * M}px`, top: `${-H * M}px`, width: `${w}px`, height: `${h}px`, transformOrigin: '0 0', willChange: 'transform', transform: 'none' }); }
    onSettle();
  }
  function step() {
    raf = 0; if (!live()) return;
    const v = now(), k = v.z / at.z, l = (at.x - v.x) * v.z - W * M * k, t = (at.y - v.y) * v.z - H * M * k; // มุมซ้ายบนของภาพที่วาดไว้ เทียบกับกรอบ
    if (l > 0 || t > 0 || l + W * (1 + 2 * M) * k < W || t + H * (1 + 2 * M) * k < H || k > 2.5) return settle(); // เลื่อนพ้นส่วนที่เผื่อไว้ หรือขยายจนเบลอ
    const move = k === 1 && !l && !t ? 'none' : `translate(${l + W * M}px,${t + H * M}px) scale(${k})`; for (const s of svgs) s.style.transform = move;
  }
  return {
    settle,
    /** เรียกทุกครั้งที่มุมมองเปลี่ยน */
    move() { if (!at) return settle(); raf = raf || requestAnimationFrame(step); clearTimeout(timer); timer = setTimeout(() => live() && settle(), 180); },
  };
}

/** นิ้วเดียวปัดเลื่อนหน้าเว็บ สองนิ้วเลื่อนและซูมผัง */
export function twoFinger(box, on) {
  box.classList.toggle('coop', on);
  box.ontouchstart = box.ontouchmove = on ? e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); } : null;
}
