// Symbol cards for /pneumatic-symbols/. Each card: one SVG + Thai name + note.
import * as s from './sym.mjs';

const svg = (body, vb = '0 0 140 100', label = '') =>
  `<svg class="pd" viewBox="${vb}" role="img" aria-label="${label}">${body}</svg>`;

// Port stubs + numbers under/over the home cell.
function ports(x, y, S, top, bottom, exh = []) {
  let o = '';
  for (const [u, n] of top) o += s.line(x + u * S, y, x + u * S, y - 9) + s.text(x + u * S + 6, y - 3, n, 'pn', 'start');
  for (const [u, n] of bottom) {
    const px = x + u * S;
    o += exh.includes(n) ? s.exhaust(px, y + S, 5, Math.min(5, S * 0.12)) : s.line(px, y + S, px, y + S + 9);
    o += s.text(px + 6, y + S + 9, n, 'pn', 'start');
  }
  return o;
}

const PORTS = {
  '22nc': { top: [[0.5, '2']], bottom: [[0.5, '1']] },
  '32nc': { top: [[0.25, '2']], bottom: [[0.25, '1'], [0.75, '3']], exh: ['3'] },
  '32no': { top: [[0.25, '2']], bottom: [[0.25, '1'], [0.75, '3']], exh: ['3'] },
  '42': { top: [[0.25, '4'], [0.75, '2']], bottom: [[0.25, '1'], [0.75, '3']], exh: ['3'] },
  '52': { top: [[0.25, '4'], [0.75, '2']], bottom: [[0.2, '5'], [0.5, '1'], [0.8, '3']], exh: ['5', '3'] },
  '53cc': { top: [[0.25, '4'], [0.75, '2']], bottom: [[0.2, '5'], [0.5, '1'], [0.8, '3']], exh: ['5', '3'] },
};

export function valve(type, left, right, { S = 38, cx = 70, cy = 48, labels = true } = {}) {
  const cells = s.V[type], n = cells.length, x = cx - (n * S) / 2, y = cy - S / 2;
  const home = n === 3 ? 1 : n - 1, hx = x + home * S, mid = y + S / 2;
  let o = s.cells(x, y, S, cells);
  if (labels) { const p = PORTS[type]; o += ports(hx, y, S, p.top, p.bottom, p.exh || []); }
  if (left) o += left(x, mid, -1, S);
  if (right) o += right(x + n * S, mid, 1, S);
  return o;
}

const card = (name, note, body, vb) =>
  `<figure class="psym">${svg(body, vb, name)}<figcaption><strong>${name}</strong><span>${note}</span></figcaption></figure>`;
const grid = (cards) => `<div class="psym-grid">${cards.join('')}</div>`;

// ---------------- groups ----------------
export const groups = {};

groups.lines = grid([
  card('เส้นทางลมหลัก', 'ท่อลมที่ส่งลมไปทำงาน (Working line)', s.line(20, 50, 120, 50)),
  card('เส้นลมสัญญาณ', 'ลมควบคุม (Pilot line) วาดเป็นเส้นประ', s.line(20, 50, 120, 50, 'pl')),
  card('จุดต่อท่อ', 'ท่อสองเส้นต่อถึงกัน ใส่จุดทึบที่รอยต่อ', s.line(20, 50, 120, 50) + s.line(70, 50, 70, 85) + s.circle(70, 50, 3.2, 'fill')),
  card('ท่อตัดผ่าน', 'ท่อสองเส้นวาดทับกันแต่ไม่ได้ต่อถึงกัน', s.line(20, 50, 120, 50) + s.line(70, 15, 70, 85)),
  card('ท่ออ่อน', 'สายลมแบบยืดหยุ่นที่ต่อกับชิ้นส่วนเคลื่อนที่', `<path d="M20 60 Q 70 15 120 60"/>`),
  card('ระบายลมทิ้ง', 'ปล่อยลมออกสู่บรรยากาศโดยตรง (Exhaust)', s.line(70, 20, 70, 50) + s.exhaust(70, 50, 4)),
  card('ระบายลมผ่านตัวเก็บเสียง', 'Silencer ลดเสียงลมที่พอร์ตระบาย', s.parts.silencer(70, 45)),
  card('จุดต่อปิด', 'พอร์ตที่อุดไว้ ไม่ได้ใช้งาน (Plugged port)', s.line(70, 80, 70, 40) + s.line(60, 40, 80, 40)),
]);

groups.supply = grid([
  card('ปั๊มลม (คอมเพรสเซอร์)', 'วงกลมกับสามเหลี่ยมโปร่งชี้ออก แสดงทิศลมออก', s.parts.compressor(70, 58)),
  card('แหล่งจ่ายลม', 'จุดที่ลมอัดเข้าวงจร ใช้แทนการวาดปั๊มลมทั้งชุด', s.parts.source(70, 70) + s.line(70, 61, 70, 22)),
  card('ถังลม', 'ถังเก็บลมอัด (Air receiver)', s.parts.receiver(70, 50)),
  card('ไส้กรองลม', 'เส้นประในสี่เหลี่ยมข้าวหลามตัดคือไส้กรอง', s.parts.filter(70, 50)),
  card('กรองดักน้ำ ระบายด้วยมือ', 'เส้นใต้ไส้กรองคือน้ำที่ดักไว้ ใต้สุดคือก๊อกระบาย', s.parts.separator(70, 42)),
  card('กรองดักน้ำ ระบายอัตโนมัติ', 'มี Auto drain ระบายน้ำเองเมื่อถ้วยเต็ม', s.parts.autoDrain(70, 38)),
  card('ตัวปรับแรงดันลม', 'Regulator ลดแรงดันขาออกให้คงที่ตามค่าที่ตั้ง', s.parts.regulator(66, 58)),
  card('ตัวผสมน้ำมัน', 'Lubricator ฉีดละอองน้ำมันเข้าลม', s.parts.lubricator(70, 50)),
  card('ชุด FRL แบบย่อ', 'กรอง ปรับแรงดัน และผสมน้ำมันในกรอบเดียว', s.parts.frl(70, 50)),
  card('เครื่องทำลมแห้ง', 'Dryer ดึงความชื้นออกจากลมอัด', s.parts.dryer(70, 50)),
  card('เกจวัดแรงดัน', 'Pressure gauge', s.parts.gauge(70, 42)),
  card('สวิตช์แรงดัน', 'Pressure switch ส่งสัญญาณไฟฟ้าเมื่อแรงดันถึงค่าที่ตั้ง', s.parts.pressureSwitch(70, 38)),
]);

groups.valves = grid([
  card('วาล์ว 2/2 ปกติปิด', '2 พอร์ต 2 ตำแหน่ง เปิด-ปิดลมอย่างเดียว', valve('22nc', s.pushButton, s.spring)),
  card('วาล์ว 3/2 ปกติปิด (NC)', 'ปกติปิดลมเข้า กดแล้วจ่ายลม 1→2 ใช้กับกระบอกลมทางเดียว', valve('32nc', s.pushButton, s.spring)),
  card('วาล์ว 3/2 ปกติเปิด (NO)', 'ปกติจ่ายลม 1→2 กดแล้วตัดลมและระบาย 2→3', valve('32no', s.pushButton, s.spring)),
  card('วาล์ว 4/2', '4 พอร์ต 2 ตำแหน่ง ใช้กับกระบอกลมสองทาง', valve('42', s.pushButton, s.spring)),
  card('วาล์ว 5/2', 'มีพอร์ตระบาย 2 ช่อง (3, 5) แยกปรับความเร็วได้ ใช้มากที่สุด', valve('52', s.solenoid, s.spring)),
  card('วาล์ว 5/3 ตำแหน่งกลางปิด', 'ตำแหน่งกลางปิดทุกพอร์ต กระบอกลมหยุดค้างกลางระยะได้', valve('53cc', s.solenoid, s.solenoid, { S: 32 }), '0 0 140 100'),
]);

groups.actuation = grid([
  card('ปุ่มกด', 'Push button กดแล้ววาล์วเปลี่ยนตำแหน่ง', valve('32nc', s.pushButton, s.spring, { labels: false })),
  card('คันโยก', 'Lever โยกด้วยมือ', valve('32nc', s.lever, s.spring, { labels: false })),
  card('แป้นเหยียบ', 'Pedal เหยียบด้วยเท้า เหลือมือว่างจับชิ้นงาน', valve('32nc', s.pedal, s.spring, { labels: false })),
  card('ลูกกลิ้ง', 'Roller ให้ชิ้นส่วนเครื่องจักรกดเมื่อเคลื่อนถึงตำแหน่ง ใช้เป็น Limit valve', valve('32nc', s.roller, s.spring, { labels: false })),
  card('สปริงดันกลับ', 'Spring return ปล่อยแล้ววาล์วกลับตำแหน่งปกติเอง', valve('32nc', null, s.spring, { labels: false })),
  card('ล็อกตำแหน่ง', 'Detent ขีดบากค้างวาล์วไว้ในตำแหน่งที่โยก', valve('32nc', s.lever, null, { labels: false }) + s.detent(32, 48, 76)),
  card('โซลินอยด์', 'Solenoid รับสัญญาณไฟฟ้าจาก PLC หรือสวิตช์', valve('32nc', s.solenoid, s.spring, { labels: false })),
  card('ลมสัญญาณ (Pilot)', 'สามเหลี่ยมโปร่งกับเส้นประ วาล์วเปลี่ยนตำแหน่งด้วยแรงดันลม', valve('32nc', s.pilot, s.spring, { labels: false })),
  card('โซลินอยด์ผ่านลมนำ', 'Solenoid pilot ใช้คอยล์เล็กเปิดลมนำไปดันสปูล', valve('32nc', s.solenoidPilot, s.spring, { labels: false })),
]);

groups.control = grid([
  card('เช็ควาล์ว', 'ลมไหลได้ทางเดียว ไหลจากด้านปลาย V ดันลูกบอลเปิด', s.parts.check(70, 50, true)),
  card('เช็ควาล์วมีสปริง', 'ต้องมีแรงดันเกินแรงสปริงจึงเปิด', s.parts.check(62, 50, true, true)),
  card('วาล์วหรี่ลม', 'Throttle valve ลดอัตราการไหลทั้งสองทิศ', s.parts.throttle(70, 50)),
  card('วาล์วหรี่ลมปรับได้', 'ลูกศรเฉียงคือปรับค่าได้', s.parts.throttle(70, 50, true)),
  card('วาล์วปรับความเร็วทางเดียว', 'One-way flow control หรี่ทางหนึ่ง อีกทางไหลผ่านเช็ควาล์ว', s.parts.oneWayFlow(70, 34)),
  card('วาล์ว OR (Shuttle)', 'ลมเข้าทางซ้ายหรือขวาทางใดก็ออกพอร์ตบน', s.parts.shuttle(70, 58)),
  card('วาล์ว AND (Two-pressure)', 'ต้องมีลมเข้าทั้งสองทางพร้อมกันจึงออกพอร์ตบน', s.parts.twoPressure(70, 58)),
  card('วาล์วระบายเร็ว', 'Quick exhaust ระบายลมจากกระบอกลมทิ้งใกล้ตัว ให้กระบอกเคลื่อนเร็วขึ้น', s.parts.quickExhaust(64, 58)),
]);

function cylCard(opts, extra = '') {
  const c = s.cylinder('', 22, 32, 96, 30, opts);
  let o = c.svg.replace('data-spring points=""', `points="${springPts(22, 96, 32, 30)}"`);
  o += s.line(c.cap[0], c.cap[1], c.cap[0], c.cap[1] + 14);
  if (!opts.single) o += s.line(c.rod[0], c.rod[1], c.rod[0], c.rod[1] + 14);
  return o.replace(/<rect[^>]*data-ch="[a-z]+"[^>]*\/>/g, '') + extra;
}
function springPts(x0, w, y0, h) {
  const a = x0 + 9, b = x0 + w - 2, n = 8, pts = [];
  for (let i = 0; i <= n; i++) pts.push(`${(a + ((b - a) * i) / n).toFixed(1)},${(y0 + h / 2 + (i % 2 ? -h * 0.32 : h * 0.32) * (i && i < n ? 1 : 0)).toFixed(1)}`);
  return pts.join(' ');
}

groups.actuators = grid([
  card('กระบอกลมทางเดียว', 'Single acting ลมดันออก สปริงดันกลับ มีพอร์ตเดียว', cylCard({ single: true })),
  card('กระบอกลมสองทาง', 'Double acting ลมดันทั้งออกและเข้า มี 2 พอร์ต', cylCard({})),
  card('กระบอกลมมีกันกระแทก', 'Adjustable cushion ชะลอลูกสูบช่วงท้ายระยะ ปรับได้ที่ลูกศร', cylCard({ cushion: true })),
  card('มอเตอร์ลม', 'Air motor หมุนทางเดียว สามเหลี่ยมชี้เข้าคือลมเข้า', s.parts.motor(70, 46)),
]);

// Large annotated 5/2 for "how to read a valve symbol".
export function anatomy() {
  const S = 80, x = 60, y = 64;
  let o = s.cells(x, y, S, s.V['52']);
  o += ports(x + S, y, S, PORTS['52'].top, PORTS['52'].bottom, ['5', '3']).replace(/class="pn"/g, 'class="pn big"');
  o += s.solenoid(x, y + S / 2, -1, S) + s.spring(x + 2 * S, y + S / 2, 1, S);
  o += s.text(x + S / 2, y - 44, 'ตำแหน่ง a', 'lbl') + s.text(x + S / 2, y - 28, '(จ่ายไฟแล้ว)', 'lbl');
  o += s.text(x + 1.5 * S, y - 44, 'ตำแหน่งปกติ', 'lbl em') + s.text(x + 1.5 * S, y - 28, '(ต่อท่อที่ช่องนี้)', 'lbl em');
  o += s.text(x - 10, y + S + 26, 'วิธีสั่งงาน', 'lbl') + s.text(x + 2 * S + 22, y + S + 26, 'วิธีดันกลับ', 'lbl');
  const lx = 330;
  o += s.text(lx, 70, '1 = ลมเข้า', 'lbl', 'start');
  o += s.text(lx, 92, '2, 4 = ลมออกไปกระบอกลม', 'lbl', 'start');
  o += s.text(lx, 114, '3, 5 = ระบายลมทิ้ง', 'lbl', 'start');
  o += s.text(lx, 136, 'ลูกศร = ทางลม', 'lbl', 'start');
  o += s.text(lx, 158, 'ตัว T = พอร์ตปิด', 'lbl', 'start');
  return `<figure class="psym-anatomy">${svg(o, '0 0 540 210', 'องค์ประกอบสัญลักษณ์วาล์ว 5/2')}<figcaption>วาล์ว 5/2 โซลินอยด์ สปริงดันกลับ: ช่องสี่เหลี่ยมแต่ละช่องคือหนึ่งตำแหน่ง ลูกศรคือทางลม ตัว T คือพอร์ตที่ปิด</figcaption></figure>`;
}
