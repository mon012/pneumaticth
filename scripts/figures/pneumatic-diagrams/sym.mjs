// ISO 1219 pneumatic symbol primitives, emitted as SVG strings.
// Strokes inherit from the .pd stylesheet in global.css; pneumatic triangles
// (pilot, exhaust, compressor) are hollow, flow arrows inside valves are filled.

const f = (n) => +n.toFixed(2);

export const line = (x1, y1, x2, y2, cls = '') =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"${cls ? ` class="${cls}"` : ''}/>`;
export const poly = (pts, cls = '') =>
  `<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}"${cls ? ` class="${cls}"` : ''}/>`;
export const pgon = (pts, cls = '') =>
  `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}"${cls ? ` class="${cls}"` : ''}/>`;
export const rect = (x, y, w, h, cls = '', extra = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${cls ? ` class="${cls}"` : ''}${extra}/>`;
export const circle = (cx, cy, r, cls = '') =>
  `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"${cls ? ` class="${cls}"` : ''}/>`;
export const text = (x, y, s, cls = 'lbl', anchor = 'middle') =>
  `<text x="${f(x)}" y="${f(y)}" class="${cls}" text-anchor="${anchor}">${s}</text>`;

// Filled arrowhead at (x2,y2) pointing along the segment.
export function head(x1, y1, x2, y2, size = 6, cls = 'fill') {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (da) => [x2 - size * Math.cos(a + da), y2 - size * Math.sin(a + da)];
  return pgon([[x2, y2], p(0.42), p(-0.42)], cls);
}
export function arrow(x1, y1, x2, y2, size = 6) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - size * 0.8 * Math.cos(a), by = y2 - size * 0.8 * Math.sin(a);
  return line(x1, y1, bx, by) + head(x1, y1, x2, y2, size);
}
// Hollow triangle pointing from (x,y) in direction ang (radians), pneumatic style.
export function tri(x, y, ang, size = 9, cls = '') {
  const tip = [x + size * Math.cos(ang), y + size * Math.sin(ang)];
  const n = ang + Math.PI / 2, w = size * 0.6;
  return pgon([tip, [x + w * Math.cos(n), y + w * Math.sin(n)], [x - w * Math.cos(n), y - w * Math.sin(n)]], cls || 'hollow');
}
// Exhaust: short stub then hollow triangle pointing down, apex up.
export function exhaust(x, y, len = 8, w = 6) {
  return line(x, y, x, y + len) + pgon([[x, y + len], [x - w, y + len + w * 1.5], [x + w, y + len + w * 1.5]], 'hollow');
}

// ---------- Directional control valves ----------
// cells: array of op lists in unit coords. ops: ['a',x1,y1,x2,y2] arrow,
// ['t',x,'t'|'b'] blocked port, ['l',x1,y1,x2,y2] plain line.
export function cells(x, y, S, list) {
  let s = '';
  list.forEach((ops, i) => {
    const cx = x + i * S;
    s += rect(cx, y, S, S, 'box');
    for (const op of ops) {
      if (op[0] === 'a') s += arrow(cx + op[1] * S, y + op[2] * S, cx + op[3] * S, y + op[4] * S, S * 0.16);
      else if (op[0] === 'l') s += line(cx + op[1] * S, y + op[2] * S, cx + op[3] * S, y + op[4] * S);
      else if (op[0] === 't') {
        const px = cx + op[1] * S, top = op[2] === 't';
        const y0 = top ? y : y + S, y1 = top ? y + S * 0.3 : y + S * 0.7;
        s += line(px, y0, px, y1) + line(px - S * 0.13, y1, px + S * 0.13, y1);
      }
    }
  });
  return s;
}

// Standard cell contents. Port x-positions: 2/2 & 3/2 => a=.25, b=.75 ; 5/2 => 4=.25, 2=.75, 5=.2, 1=.5, 3=.8
export const V = {
  '22nc': [[['a', 0.5, 1, 0.5, 0]], [['t', 0.5, 't'], ['t', 0.5, 'b']]],
  '32nc': [[['a', 0.25, 1, 0.25, 0], ['t', 0.75, 'b']], [['a', 0.25, 0, 0.75, 1], ['t', 0.25, 'b']]],
  '32no': [[['a', 0.25, 0, 0.75, 1], ['t', 0.25, 'b']], [['a', 0.25, 1, 0.25, 0], ['t', 0.75, 'b']]],
  '42': [[['a', 0.25, 1, 0.25, 0], ['a', 0.75, 0, 0.75, 1]], [['a', 0.25, 1, 0.75, 0], ['a', 0.25, 0, 0.75, 1]]],
  '52': [[['a', 0.5, 1, 0.25, 0], ['a', 0.75, 0, 0.8, 1], ['t', 0.2, 'b']], [['a', 0.5, 1, 0.75, 0], ['a', 0.25, 0, 0.2, 1], ['t', 0.8, 'b']]],
  '53cc': [
    [['a', 0.5, 1, 0.25, 0], ['a', 0.75, 0, 0.8, 1], ['t', 0.2, 'b']],
    [['t', 0.25, 't'], ['t', 0.75, 't'], ['t', 0.2, 'b'], ['t', 0.5, 'b'], ['t', 0.8, 'b']],
    [['a', 0.5, 1, 0.75, 0], ['a', 0.25, 0, 0.2, 1], ['t', 0.8, 'b']],
  ],
};

// ---------- Actuation (drawn at a valve end; dir -1 = left end, +1 = right end) ----------
export function spring(x, cy, dir, S) {
  const n = 6, len = S * 0.62, h = S * 0.22, pts = [[x, cy]];
  for (let i = 1; i <= n; i++) pts.push([x + dir * (len * i) / (n + 1), cy + (i % 2 ? -h : h)]);
  pts.push([x + dir * len, cy]);
  return poly(pts);
}
export function pushButton(x, cy, dir, S) {
  const e = x + dir * S * 0.34;
  return line(x, cy, e, cy) + `<path d="M${f(e)} ${f(cy - S * 0.24)} A ${f(S * 0.13)} ${f(S * 0.24)} 0 0 ${dir < 0 ? 0 : 1} ${f(e)} ${f(cy + S * 0.24)}"/>` + line(e, cy - S * 0.24, e, cy + S * 0.24);
}
export function lever(x, cy, dir, S) {
  const e = x + dir * S * 0.3;
  return line(x, cy, e, cy) + line(e, cy, e + dir * S * 0.28, cy - S * 0.4) + circle(e + dir * S * 0.31, cy - S * 0.44, S * 0.06, 'fill');
}
export function pedal(x, cy, dir, S) {
  const e = x + dir * S * 0.22;
  return line(x, cy, e, cy) + line(e - dir * S * 0.02, cy + S * 0.3, e + dir * S * 0.3, cy - S * 0.3);
}
export function roller(x, cy, dir, S) {
  const e = x + dir * S * 0.3;
  return line(x, cy, e, cy) + circle(e + dir * S * 0.13, cy, S * 0.13);
}
export function solenoid(x, cy, dir, S) {
  const w = S * 0.3, h = S * 0.5, x0 = dir < 0 ? x - w : x;
  return rect(x0, cy - h / 2, w, h, 'box') + line(x0, cy + h / 2, x0 + w, cy - h / 2);
}
export function pilot(x, cy, dir, S, dashLen = S * 0.6) {
  // hollow triangle pointing into the valve body, dashed line outwards
  const tx = x + dir * S * 0.22;
  return tri(tx, cy, dir < 0 ? 0 : Math.PI, S * 0.2) + line(tx, cy, tx + dir * dashLen, cy, 'pl');
}
export function detent(x, cy, S) {
  // notched bar above the valve stem
  const y = cy - S * 0.62;
  return poly([[x, y], [x + S * 0.3, y], [x + S * 0.4, y - S * 0.12], [x + S * 0.5, y], [x + S * 0.6, y - S * 0.12], [x + S * 0.7, y], [x + S, y]]) + line(x + S * 0.5, y, x + S * 0.5, y + S * 0.12);
}
export function solenoidPilot(x, cy, dir, S) {
  return solenoid(x, cy, dir, S) + tri(x + dir * S * 0.42, cy - S * 0.38, dir < 0 ? 0 : Math.PI, S * 0.14);
}

// ---------- Cylinders ----------
// Returns { svg, ports:{cap:[x,y], rod:[x,y]}, stroke }.
// The piston+rod group is tagged data-cyl=id so the runtime can slide it.
export function cylinder(id, x0, y0, w, h, { single = false, cushion = false } = {}) {
  const stroke = Math.round(w * 0.45), pt = 6, rodLen = w - 6 + 22;
  const cap = [x0 + 14, y0 + h], rod = [x0 + w - 14, y0 + h];
  let s = `<g class="cyl"${id ? ` data-cylid="${id}" data-x0="${x0}" data-w="${w}" data-stroke="${stroke}"` : ''}>`;
  s += rect(x0 + 1, y0 + 1, 0, h - 2, 'ch capch', ' data-ch="cap"');
  s += rect(x0 + 1, y0 + 1, w - 2, h - 2, 'ch rodch', ' data-ch="rod"');
  s += rect(x0, y0, w, h, 'box');
  if (cushion) {
    s += rect(x0 + 3, y0 + h / 2 - 5, 7, 10, 'box') + rect(x0 + w - 10, y0 + h / 2 - 5, 7, 10, 'box');
    s += line(x0 + 4, y0 + h * 0.85, x0 + 18, y0 + h * 0.15) + head(x0 + 4, y0 + h * 0.85, x0 + 18, y0 + h * 0.15, 4);
    s += line(x0 + w - 18, y0 + h * 0.85, x0 + w - 4, y0 + h * 0.15) + head(x0 + w - 18, y0 + h * 0.85, x0 + w - 4, y0 + h * 0.15, 4);
  }
  if (single) s += `<polyline class="spr" data-spring points=""/>`;
  s += `<g data-piston>`;
  s += rect(x0 + 3, y0 + 1, pt, h - 2, 'fill');
  s += rect(x0 + 3 + pt, y0 + h / 2 - 3, rodLen, 6, 'rod');
  s += `</g>`;
  s += line(cap[0], cap[1], cap[0], cap[1] + 0.1); // port marks
  if (!single) s += line(rod[0], rod[1], rod[0], rod[1] + 0.1);
  s += `</g>`;
  return { svg: s, cap, rod, stroke };
}

// ---------- Other components (horizontal flow, ports at left/right of a 2r box) ----------
export const diamond = (cx, cy, r) => pgon([[cx - r, cy], [cx, cy - r], [cx + r, cy], [cx, cy + r]], 'box');

export const parts = {
  compressor(cx, cy, r = 16) {
    // hollow triangle pointing outward at the outlet (pneumatic)
    return circle(cx, cy, r, 'box') + tri(cx, cy - r * 0.38, -Math.PI / 2, r * 0.6) +
      line(cx, cy - r, cx, cy - r - 14) + line(cx + r, cy, cx + r + 8, cy) + line(cx + r + 4, cy - 4, cx + r + 4, cy + 4);
  },
  source(cx, cy, r = 9) { return circle(cx, cy, r, 'box') + circle(cx, cy, 2.2, 'fill'); },
  receiver(cx, cy) { return rect(cx - 26, cy - 13, 52, 26, 'box', ' rx="13"') + line(cx - 40, cy, cx - 26, cy) + line(cx + 26, cy, cx + 40, cy); },
  filter(cx, cy, r = 18) { return line(cx - r - 14, cy, cx - r, cy) + line(cx + r, cy, cx + r + 14, cy) + diamond(cx, cy, r) + line(cx, cy - r + 2, cx, cy + r - 2, 'pl'); },
  separator(cx, cy, r = 18) {
    return this.filter(cx, cy, r) + line(cx - r * 0.45, cy + r * 0.55, cx + r * 0.45, cy + r * 0.55) + line(cx, cy + r, cx, cy + r + 10) + line(cx - 6, cy + r + 10, cx + 6, cy + r + 10);
  },
  autoDrain(cx, cy, r = 18) {
    return this.filter(cx, cy, r) + line(cx - r * 0.45, cy + r * 0.55, cx + r * 0.45, cy + r * 0.55) + line(cx, cy + r, cx, cy + r + 8) + diamond(cx, cy + r + 15, 7) + line(cx, cy + r + 22, cx, cy + r + 26);
  },
  lubricator(cx, cy, r = 18) {
    return line(cx - r - 14, cy, cx - r, cy) + line(cx + r, cy, cx + r + 14, cy) + diamond(cx, cy, r) + line(cx, cy - r, cx, cy + r * 0.2) + pgon([[cx - 3.5, cy + r * 0.2], [cx + 3.5, cy + r * 0.2], [cx, cy + r * 0.5]], 'fill');
  },
  dryer(cx, cy, r = 18) {
    return line(cx - r - 14, cy, cx - r, cy) + line(cx + r, cy, cx + r + 14, cy) + diamond(cx, cy, r) + line(cx - r * 0.55, cy, cx + r * 0.55, cy, 'pl') +
      pgon([[cx - 4, cy - r * 0.62], [cx + 4, cy - r * 0.62], [cx, cy - r * 0.3]], 'fill') + pgon([[cx - 4, cy + r * 0.62], [cx + 4, cy + r * 0.62], [cx, cy + r * 0.3]], 'fill');
  },
  regulator(cx, cy, S = 34) {
    // relieving regulator: flow left→right, adjustable spring on top, outlet pressure fed back underneath
    const x0 = cx - S / 2, y0 = cy - S / 2, py = cy + S * 0.18;
    const zz = [[cx, y0]];
    for (let i = 1; i <= 6; i++) zz.push([cx + (i % 2 ? -S * 0.2 : S * 0.2), y0 - (S * 0.5 * i) / 7]);
    zz.push([cx, y0 - S * 0.5]);
    return rect(x0, y0, S, S, 'box') + line(x0 - 14, py, x0, py) + line(x0 + S, py, x0 + S + 14, py) +
      arrow(x0 + S * 0.2, py, x0 + S * 0.8, py, 5) + poly(zz) +
      line(cx - S * 0.35, y0 - S * 0.05, cx + S * 0.35, y0 - S * 0.5) + head(cx - S * 0.35, y0 - S * 0.05, cx + S * 0.35, y0 - S * 0.5, 5) +
      poly([[x0 + S + 8, py], [x0 + S + 8, y0 + S + 8], [cx, y0 + S + 8], [cx, y0 + S]], 'pl');
  },
  gauge(cx, cy, r = 13) { return circle(cx, cy, r, 'box') + arrow(cx - r * 0.6, cy + r * 0.6, cx + r * 0.65, cy - r * 0.65, 5) + line(cx, cy + r, cx, cy + r + 14); },
  silencer(cx, cy) { return line(cx, cy + 22, cx, cy + 8) + rect(cx - 10, cy - 8, 20, 16, 'box') + line(cx - 5, cy - 8, cx - 5, cy + 8) + line(cx, cy - 8, cx, cy + 8) + line(cx + 5, cy - 8, cx + 5, cy + 8); },
  frl(cx, cy) {
    return rect(cx - 30, cy - 18, 60, 36, 'box dd') + line(cx - 44, cy, cx - 30, cy) + line(cx + 30, cy, cx + 44, cy) +
      diamond(cx - 14, cy, 10) + line(cx - 14, cy - 8, cx - 14, cy + 8, 'pl') + arrow(cx + 2, cy + 6, cx + 20, cy - 8, 4) + circle(cx + 11, cy, 8, 'box');
  },
  pressureSwitch(cx, cy) {
    return rect(cx - 16, cy - 14, 32, 28, 'box') + line(cx - 9, cy + 5, cx + 7, cy - 5) + line(cx - 12, cy + 5, cx - 8, cy + 5) + line(cx + 8, cy + 5, cx + 12, cy + 5) +
      line(cx, cy + 14, cx, cy + 30, 'pl') + tri(cx, cy + 22, -Math.PI / 2, 6);
  },
  motor(cx, cy, r = 16) {
    return circle(cx, cy, r, 'box') + tri(cx, cy + r - 1, -Math.PI / 2, r * 0.62) + line(cx, cy + r, cx, cy + r + 12) +
      line(cx + r, cy, cx + r + 10, cy) + line(cx + r + 6, cy - 4, cx + r + 6, cy + 4) + `<path d="M${cx - r - 6} ${cy - 8} A ${r + 6} ${r + 6} 0 0 1 ${cx - 8} ${cy - r - 6}"/>` + head(cx - 14, cy - r - 4, cx - 8, cy - r - 6, 5);
  },
  check(cx, cy, flowRight = true, withSpring = false) {
    // V seat opening toward the ball; flow from the V tip side lifts the ball.
    const d = flowRight ? 1 : -1, tip = cx - d * 4;
    let s = line(cx - 30, cy, cx + 30, cy);
    s = line(cx - 30, cy, tip - d * 2, cy) + line(cx + d * 6 + d * 3, cy, cx + d * 30, cy);
    s += poly([[tip + d * 10, cy - 9], [tip, cy], [tip + d * 10, cy + 9]]) + circle(cx + d * 6, cy, 6, 'box');
    if (withSpring) s += spring(cx + d * 12, cy - 0.1, d, 22).replace('<polyline', '<polyline');
    return s;
  },
  throttle(cx, cy, adjustable = false) {
    let s = line(cx - 30, cy, cx - 6, cy) + line(cx + 6, cy, cx + 30, cy) + line(cx - 6, cy, cx + 6, cy);
    s += `<path d="M${cx - 12} ${cy - 11} Q ${cx} ${cy - 1} ${cx + 12} ${cy - 11}"/><path d="M${cx - 12} ${cy + 11} Q ${cx} ${cy + 1} ${cx + 12} ${cy + 11}"/>`;
    if (adjustable) s += arrow(cx - 12, cy + 16, cx + 12, cy - 16, 5);
    return s;
  },
  oneWayFlow(cx, cy) {
    // throttle on the main path, check valve on a bypass below, dot-dash enclosure
    return parts.throttle(cx, cy, true) + poly([[cx - 22, cy], [cx - 22, cy + 28], [cx + 22, cy + 28], [cx + 22, cy]]) +
      poly([[cx + 4, cy + 20], [cx - 4, cy + 28], [cx + 4, cy + 36]]) + circle(cx + 9, cy + 28, 5, 'box') +
      rect(cx - 27, cy - 20, 54, 62, 'box dd') + circle(cx - 22, cy, 2, 'fill') + circle(cx + 22, cy, 2, 'fill');
  },
  shuttle(cx, cy) {
    return rect(cx - 24, cy - 11, 48, 22, 'box') + line(cx - 40, cy, cx - 24, cy) + line(cx + 24, cy, cx + 40, cy) + line(cx, cy - 11, cx, cy - 26) +
      poly([[cx - 18, cy - 8], [cx - 13, cy], [cx - 18, cy + 8]]) + poly([[cx + 18, cy - 8], [cx + 13, cy], [cx + 18, cy + 8]]) + circle(cx - 6, cy, 6, 'box');
  },
  twoPressure(cx, cy) {
    return rect(cx - 24, cy - 11, 48, 22, 'box') + line(cx - 40, cy, cx - 24, cy) + line(cx + 24, cy, cx + 40, cy) + line(cx, cy - 11, cx, cy - 26) +
      rect(cx - 16, cy - 7, 6, 14, 'box') + rect(cx + 10, cy - 7, 6, 14, 'box') + line(cx - 10, cy, cx + 10, cy);
  },
  quickExhaust(cx, cy) {
    // inlet 1 left, outlet 2 top, exhaust 3 straight to atmosphere on the right
    return rect(cx - 24, cy - 11, 48, 22, 'box') + line(cx - 40, cy, cx - 24, cy) + line(cx, cy - 11, cx, cy - 26) +
      poly([[cx - 18, cy - 8], [cx - 13, cy], [cx - 18, cy + 8]]) + poly([[cx + 18, cy - 8], [cx + 13, cy], [cx + 18, cy + 8]]) + circle(cx - 6, cy, 6, 'box') +
      line(cx + 24, cy, cx + 30, cy) + pgon([[cx + 30, cy], [cx + 39, cy - 6], [cx + 39, cy + 6]], 'hollow');
  },
};
