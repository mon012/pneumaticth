// Interactive 2D pneumatic circuits for /pneumatic-circuit/.
// Static SVG is generated here; `runtime` is a small script that animates every
// .pcirc on the page from the circuit's logic function (LOGIC below).
import * as s from './sym.mjs';

// Pressurisable line. key = state key in the runtime's `p` map.
const L = (key, pts, pilot = false) => s.poly(pts, `ln${pilot ? ' pl' : ''}`).replace('/>', ` data-p="${key}"/>`);
// Valve body that slides one cell to the right when actuated.
function body(key, type, x, y, S, left, right) {
  const n = s.V[type].length, cy = y + S / 2;
  let o = `<g class="vb" data-v="${key}" data-shift="${S}">` + s.cells(x, y, S, s.V[type]);
  if (left) o += left(x, cy, -1, S);
  if (right) o += right(x + n * S, cy, 1, S);
  return o + '</g>';
}
// Actuators whose feed line must follow the sliding body: a segment of length S
// travels with the body and covers the gap left in the fixed line.
const pilotIn = (key) => (x, cy, dir, S) => {
  const bx = x + dir * S * 0.22;
  return s.tri(bx, cy, dir < 0 ? 0 : Math.PI, S * 0.2) + L(key, [[bx, cy], [bx + dir * S, cy]], true);
};
const solIn = (key) => (x, cy, dir, S) => s.solenoid(x, cy, dir, S) +
  s.poly([[x - S * 0.3, cy], [x - S * 1.3, cy]], 'el').replace('/>', ` data-p="${key}"/>`);
const tag = (x, y, t, a = 'middle') => s.text(x, y, t, 'tag', a);
const note = (x, y, t, a = 'middle') => s.text(x, y, t, 'lbl', a);
const src = (x, y) => s.parts.source(x, y);

function figure(id, vb, svgBody, controls, caption) {
  return `<figure class="pcirc" data-circuit="${id}"><svg class="pd" viewBox="${vb}" role="img" aria-label="${caption}">${svgBody}</svg>` +
    `<div class="pcirc-ctl">${controls}<p class="pcirc-status" aria-live="polite"></p></div><figcaption>${caption}</figcaption></figure>`;
}
const btn = (key, mode, label) => `<button type="button" data-in="${key}" data-mode="${mode}"${mode === 'toggle' ? ' aria-pressed="false"' : ''}>${label}</button>`;
const reset = '<button type="button" data-reset>รีเซ็ต</button>';

export const circuits = {};

// 1. Single-acting cylinder, 3/2 NC push button
{
  const A = s.cylinder('A', 150, 30, 150, 36, { single: true });
  let o = A.svg + tag(225, 22, '1A กระบอกลมทางเดียว');
  o += L('a', [[164, 66], [164, 140]]);
  o += body('v1', '32nc', 114, 140, 40, s.pushButton, s.spring) + tag(80, 132, '1S1', 'start');
  o += L('sup', [[164, 180], [164, 250]]) + src(164, 259) + s.exhaust(184, 180, 5, 5);
  o += note(172, 136, '2', 'start') + note(170, 196, '1', 'start') + note(190, 196, '3', 'start');
  circuits.c1 = figure('c1', '0 0 400 280', o, btn('b1', 'hold', 'กดค้างปุ่ม 1S1') + reset,
    'วงจรที่ 1: กระบอกลมทางเดียวกับวาล์ว 3/2 ปกติปิดแบบปุ่มกด');
}

// 2. Double-acting cylinder, 5/2 lever
function doubleActing({ x0 = 120, cy0 = 30, yV = 150, hy = 115, left = s.lever, right = null, fc = false } = {}) {
  const A = s.cylinder('A', x0, cy0, 180, 36);
  const capX = A.cap[0], rodX = A.rod[0], top = A.cap[1];
  let o = A.svg + tag(x0 + 90, cy0 - 8, '1A กระบอกลมสองทาง');
  if (fc) {
    const fy = (top + hy) / 2;
    o += L('l4', [[capX, top], [capX, hy]]) + L('l2', [[rodX, top], [rodX, hy]]);
    o += `<g transform="rotate(-90 ${capX} ${fy})">${s.parts.oneWayFlow(capX, fy)}</g>`;
    o += `<g transform="rotate(-90 ${rodX} ${fy})">${s.parts.oneWayFlow(rodX, fy)}</g>`;
    o += tag(capX - 30, fy + 4, '1V2', 'end') + tag(rodX + 52, fy + 4, '1V3', 'start');
    o += L('l4', [[182.5, yV], [182.5, hy], [capX, hy]]) + L('l2', [[207.5, yV], [207.5, hy], [rodX, hy]]);
  } else {
    o += L('l4', [[182.5, yV], [182.5, hy], [capX, hy], [capX, top]]) + L('l2', [[207.5, yV], [207.5, hy], [rodX, hy], [rodX, top]]);
  }
  o += body('v1', '52', 120, yV, 50, left, right) + tag(84, yV - 8, '1V1', 'start');
  o += L('sup', [[195, yV + 50], [195, yV + 105]]) + src(195, yV + 114);
  o += s.exhaust(180, yV + 50, 5, 4.5) + s.exhaust(210, yV + 50, 5, 4.5);
  o += note(188, yV - 4, '4', 'start') + note(213, yV - 4, '2', 'start') + note(166, yV + 62, '5', 'end') + note(200, yV + 62, '1', 'start') + note(224, yV + 62, '3', 'start');
  return o;
}
circuits.c2 = figure('c2', '0 0 420 300', doubleActing(), btn('lev', 'toggle', 'โยกคันโยก') + reset,
  'วงจรที่ 2: กระบอกลมสองทางกับวาล์ว 5/2 คันโยกล็อกตำแหน่ง');

circuits.c3 = figure('c3', '0 0 420 330', doubleActing({ yV: 175, hy: 145, fc: true }),
  btn('lev', 'toggle', 'โยกคันโยก') + `<label>เปิดวาล์วปรับความเร็ว <input type="range" min="10" max="100" value="35" data-range="r"></label>` + reset,
  'วงจรที่ 3: ปรับความเร็วกระบอกลมแบบ Meter-out ด้วยวาล์วปรับความเร็วทางเดียว');

// 4/5. Two inputs through an AND / OR element to a pilot-operated 3/2
function logic(kind) {
  const A = s.cylinder('A', 240, 20, 130, 34, { single: true });
  const cx = 147.5, cy = 200;
  let o = A.svg + tag(305, 13, '1A');
  o += L('a', [[254, 54], [254, 110]]);
  o += body('vm', '32nc', 209, 110, 36, pilotIn('pil'), s.spring) + tag(200, 104, '1V2', 'end');
  o += L('pil', [[cx, cy - 26], [cx, 128], [201, 128]], true);
  o += s.exhaust(272, 146, 5, 4.5);
  o += s.rect(cx - 24, cy - 11, 48, 22, 'box') + s.line(cx - 40, cy, cx - 24, cy) + s.line(cx + 24, cy, cx + 40, cy) + s.line(cx, cy - 11, cx, cy - 26);
  if (kind === 'or') {
    o += s.poly([[cx - 18, cy - 8], [cx - 13, cy], [cx - 18, cy + 8]]) + s.poly([[cx + 18, cy - 8], [cx + 13, cy], [cx + 18, cy + 8]]);
    o += `<g class="vb" data-v="ball" data-shift="6">${s.circle(cx, cy, 6, 'box')}</g>`;
  } else {
    o += `<g class="vb" data-v="spool" data-shift="5">${s.rect(cx - 16, cy - 7, 6, 14, 'box') + s.rect(cx + 10, cy - 7, 6, 14, 'box') + s.line(cx - 10, cy, cx + 10, cy)}</g>`;
  }
  o += tag(cx, cy + 30, kind === 'or' ? '1V1 วาล์ว OR' : '1V1 วาล์ว AND');
  o += L('i1', [[57.5, 250], [57.5, cy], [cx - 40, cy]]) + L('i2', [[217.5, 250], [217.5, cy], [cx + 40, cy]]);
  o += body('v1', '32nc', 20, 250, 30, s.pushButton, s.spring) + tag(20, 244, '1S1', 'start');
  o += body('v2', '32nc', 180, 250, 30, s.pushButton, s.spring) + tag(180, 244, '1S2', 'start');
  o += s.exhaust(72.5, 280, 4, 4) + s.exhaust(232.5, 280, 4, 4);
  o += L('sup', [[34, 310], [300, 310], [300, 225], [254, 225], [254, 146]]) + L('sup', [[57.5, 280], [57.5, 310]]) + L('sup', [[217.5, 280], [217.5, 310]]) + src(25, 310);
  o += s.circle(57.5, 310, 2.4, 'fill') + s.circle(217.5, 310, 2.4, 'fill');
  return o;
}
circuits.c4 = figure('c4', '0 0 460 330', logic('and'), btn('b1', 'toggle', 'ปุ่ม 1S1') + btn('b2', 'toggle', 'ปุ่ม 1S2') + reset,
  'วงจรที่ 4: วงจร AND ต้องกดทั้งสองปุ่มกระบอกลมจึงทำงาน (หลักของปุ่มกดสองมือ)');
circuits.c5 = figure('c5', '0 0 460 330', logic('or'), btn('b1', 'toggle', 'ปุ่ม 1S1') + btn('b2', 'toggle', 'ปุ่ม 1S2') + reset,
  'วงจรที่ 5: วงจร OR กดปุ่มใดปุ่มหนึ่งกระบอกลมก็ทำงาน');

// 6. Semi-automatic return: start valve + roller limit valve a1 on a double-pilot 5/2
{
  const A = s.cylinder('A', 100, 20, 180, 34);
  let o = A.svg + tag(190, 13, '1A');
  o += s.line(388, 14, 388, 62, 'pl') + tag(388, 10, 'a1');
  o += L('l4', [[212.5, 150], [212.5, 110], [114, 110], [114, 54]]) + L('l2', [[237.5, 150], [237.5, 110], [266, 110], [266, 54]]);
  o += body('vm', '52', 150, 150, 50, pilotIn('p14'), pilotIn('p12')) + tag(150, 142, '1V1', 'start');
  o += s.exhaust(210, 200, 5, 4.5) + s.exhaust(240, 200, 5, 4.5);
  o += note(132, 168, '14', 'end') + note(268, 168, '12', 'start');
  o += L('p14', [[77.5, 250], [77.5, 175], [139, 175]], true) + L('p12', [[337.5, 250], [337.5, 175], [311, 175]], true);
  o += body('s1', '32nc', 40, 250, 30, s.pushButton, s.spring) + tag(40, 244, '1S1 เริ่ม', 'start');
  o += body('a1', '32nc', 300, 250, 30, s.roller, s.spring) + tag(300, 244, '1S2 (a1)', 'start');
  o += s.exhaust(92.5, 280, 4, 4) + s.exhaust(352.5, 280, 4, 4);
  o += L('sup', [[34, 310], [337.5, 310], [337.5, 280]]) + L('sup', [[77.5, 280], [77.5, 310]]) + L('sup', [[225, 200], [225, 310]]) + src(25, 310);
  o += s.circle(77.5, 310, 2.4, 'fill') + s.circle(225, 310, 2.4, 'fill');
  circuits.c6 = figure('c6', '0 0 420 330', o, btn('start', 'pulse', 'กดปุ่มเริ่ม 1S1') + reset,
    'วงจรที่ 6: กระบอกลมเคลื่อนออกแล้วกลับเองอัตโนมัติด้วย Limit valve (a1) และวาล์ว 5/2 ลมนำสองด้าน');
}

// 7. Electro-pneumatic: PLC output drives a 5/2 solenoid valve
{
  let o = doubleActing({ left: solIn('y0'), right: s.spring });
  o += s.rect(14, 150, 62, 50, 'box') + tag(45, 172, 'PLC') + note(45, 190, 'Y0');
  o += s.poly([[76, 175], [105, 175]], 'el').replace('/>', ' data-p="y0"/>') + note(90, 168, '24V');
  circuits.c7 = figure('c7', '0 0 420 300', o, btn('y0', 'toggle', 'PLC สั่ง Y0 = ON') + reset,
    'วงจรที่ 7: PLC สั่งโซลินอยด์วาล์ว 5/2 สปริงดันกลับ (วงจรไฟฟ้า-นิวเมติกส์)');
}

// ---------------------------------------------------------------------------
// Runtime. LOGIC[id](st) -> { p:{line:bool}, v:{valve:shift}, cyl:{A:{cap,rod,spring,speed}}, msg }
export const runtime = `(()=>{
const LOGIC={
c1:s=>{const a=!!s.in.b1;return{p:{sup:1,a},v:{v1:a},cyl:{A:{cap:a,spring:1}},
 msg:a?'กดปุ่ม: วาล์วจ่ายลม 1→2 เข้ากระบอกลม ก้านสูบเคลื่อนออก':s.pos.A>0.01?'ปล่อยปุ่ม: ลมในกระบอกระบายทิ้งทาง 2→3 สปริงดันก้านสูบกลับ':'ปกติวาล์วปิดลมเข้า (พอร์ต 1 ปิด) กดปุ่มค้างไว้เพื่อดูการทำงาน'}},
c2:s=>{const a=!!s.in.lev;return{p:{sup:1,l4:a,l2:!a},v:{v1:a},cyl:{A:{cap:a,rod:!a}},
 msg:a?'โยกแล้ว: ลม 1→4 ดันก้านสูบออก ฝั่งก้านสูบระบาย 2→3':'ตำแหน่งปกติ: ลม 1→2 ดันก้านสูบเข้า ฝั่งท้ายกระบอกระบาย 4→5'}},
c3:s=>{const a=!!s.in.lev,r=(s.r.r??35)/100;return{p:{sup:1,l4:a,l2:!a},v:{v1:a},cyl:{A:{cap:a,rod:!a,speed:.12+.9*r}},
 msg:'วาล์วปรับความเร็วหรี่ลมขาออก (Meter-out) ลมขาเข้าไหลผ่านเช็ควาล์วได้เต็มที่ ยิ่งเปิดน้อย กระบอกลมยิ่งเคลื่อนช้าและนิ่ง'}},
c4:s=>{const a=!!s.in.b1,b=!!s.in.b2,o=a&&b;return{p:{sup:1,i1:a,i2:b,pil:o,a:o},v:{v1:a,v2:b,vm:o,spool:a&&!b?1:b&&!a?-1:0},cyl:{A:{cap:o,spring:1}},
 msg:o?'มีลมเข้าทั้งสองทาง วาล์ว AND จ่ายลมสัญญาณ กระบอกลมทำงาน':a||b?'กดอยู่ปุ่มเดียว วาล์ว AND ยังไม่จ่ายลมออก':'กดปุ่มทั้ง 1S1 และ 1S2'}},
c5:s=>{const a=!!s.in.b1,b=!!s.in.b2,o=a||b;if(a&&!b)s.mem=1;else if(b&&!a)s.mem=-1;return{p:{sup:1,i1:a,i2:b,pil:o,a:o},v:{v1:a,v2:b,vm:o,ball:s.mem||0},cyl:{A:{cap:o,spring:1}},
 msg:o?'มีลมเข้าทางใดทางหนึ่ง ลูกบอลในวาล์ว OR ปิดอีกทางกันลมรั่วย้อน แล้วจ่ายลมออกพอร์ตบน':'กดปุ่ม 1S1 หรือ 1S2 ปุ่มใดก็ได้'}},
c6:s=>{const st=!!s.in.start,a1=s.pos.A>.97;if(st&&!a1)s.mem=1;if(a1&&!st)s.mem=0;const m=!!s.mem;return{p:{sup:1,p14:st,p12:a1,l4:m,l2:!m},v:{s1:st,a1,vm:m},cyl:{A:{cap:m,rod:!m}},
 msg:a1?'ก้านสูบชนลูกกลิ้ง a1: ส่งลมสัญญาณเข้าพอร์ต 12 วาล์วสลับ ก้านสูบกลับเอง':m?'ลมสัญญาณเข้าพอร์ต 14 วาล์วสลับและค้างตำแหน่ง ก้านสูบเคลื่อนออก':'กดปุ่มเริ่มครั้งเดียว กระบอกลมจะออกและกลับเองครบรอบ'}},
c7:s=>{const a=!!s.in.y0;return{p:{sup:1,y0:a,l4:a,l2:!a},v:{v1:a},cyl:{A:{cap:a,rod:!a}},
 msg:a?'PLC จ่ายไฟ 24V เข้าคอยล์ วาล์วสลับ ลม 1→4 ดันก้านสูบออก':'ไม่มีไฟเข้าคอยล์ สปริงดันวาล์วกลับ ลม 1→2 ดันก้านสูบเข้า'}},
};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.pcirc').forEach(root=>{
 const logic=LOGIC[root.dataset.circuit];if(!logic)return;
 const st={in:{},r:{},pos:{},mem:0};const cyl={};
 root.querySelectorAll('[data-cylid]').forEach(g=>{const id=g.dataset.cylid;st.pos[id]=0;cyl[id]={x0:+g.dataset.x0,w:+g.dataset.w,k:+g.dataset.stroke,pis:g.querySelector('[data-piston]'),cap:g.querySelector('[data-ch=cap]'),rod:g.querySelector('[data-ch=rod]'),spr:g.querySelector('[data-spring]'),y:+g.querySelector('[data-ch=cap]').getAttribute('y'),h:+g.querySelector('[data-ch=cap]').getAttribute('height')}});
 const lines=[...root.querySelectorAll('[data-p]')],valves=[...root.querySelectorAll('[data-v]')],status=root.querySelector('.pcirc-status');
 let out=null,last=0,raf=0,visible=true;
 function drawCyl(id,c,o){const p=st.pos[id],d=p*c.k;c.pis.setAttribute('transform','translate('+d.toFixed(2)+' 0)');
  c.cap.setAttribute('width',(2+d).toFixed(2));c.rod.setAttribute('x',(c.x0+9+d).toFixed(2));c.rod.setAttribute('width',Math.max(0,c.w-10-d).toFixed(2));
  c.cap.classList.toggle('on',!!(o&&o.cap));c.rod.classList.toggle('on',!!(o&&o.rod));
  if(c.spr){const a=c.x0+9+d+2,b=c.x0+c.w-2,n=8,m=c.y+c.h/2,pts=[];for(let i=0;i<=n;i++)pts.push((a+(b-a)*i/n).toFixed(1)+','+(m+(i&&i<n?(i%2?-1:1)*c.h*.32:0)).toFixed(1));c.spr.setAttribute('points',pts.join(' '))}}
 function frame(t){const dt=Math.min(.05,(t-(last||t))/1000);last=t;out=logic(st);
  for(const l of lines)l.classList.toggle('on',!!out.p[l.dataset.p]);
  for(const v of valves){const k=+(out.v[v.dataset.v]||0);v.style.transform='translateX('+(k*+v.dataset.shift)+'px)'}
  let moving=false;
  for(const id in cyl){const o=out.cyl[id]||{},dir=(o.cap?1:0)-((o.rod||o.spring)?1:0),sp=(o.speed||1)*.85;
   if(dir&&st.pos[id]!==(dir>0?1:0)){st.pos[id]=Math.min(1,Math.max(0,st.pos[id]+(reduce?dir:dir*dt*sp)));moving=true}drawCyl(id,cyl[id],o)}
  if(status.textContent!==out.msg)status.textContent=out.msg;
  raf=visible&&(moving||root.dataset.busy)?requestAnimationFrame(frame):0;if(!raf)last=0}
 const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 root.querySelectorAll('[data-in]').forEach(b=>{const k=b.dataset.in,m=b.dataset.mode;
  if(m==='toggle')b.addEventListener('click',()=>{st.in[k]=!st.in[k];b.setAttribute('aria-pressed',st.in[k]);kick()});
  else if(m==='hold'){const on=e=>{e.preventDefault();st.in[k]=1;b.classList.add('held');kick()},off=()=>{st.in[k]=0;b.classList.remove('held');kick()};
   b.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,off));
   b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)on(e)});b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')off()});b.addEventListener('contextmenu',e=>e.preventDefault())}
  else if(m==='pulse')b.addEventListener('click',()=>{st.in[k]=1;b.classList.add('held');root.dataset.busy=1;kick();setTimeout(()=>{st.in[k]=0;b.classList.remove('held');delete root.dataset.busy;kick()},500)})});
 root.querySelectorAll('[data-range]').forEach(r=>{st.r[r.dataset.range]=+r.value;r.addEventListener('input',()=>{st.r[r.dataset.range]=+r.value;kick()})});
 root.querySelector('[data-reset]')?.addEventListener('click',()=>{st.in={};st.mem=0;for(const id in st.pos)st.pos[id]=0;root.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false'));kick()});
 new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)kick()}).observe(root);
 frame(performance.now());
});
})();`;
