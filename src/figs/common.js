// Shapes shared by the figure modules
const { T, L, C, E, R, P, poly, range, rng, gauss } = require('./lib.js');
const PI = Math.PI;

// rounded box with centred lines of text: [[text, class], ...]
const box = (x, y, w, h, lines, cls = 'f-mutsoft s-mut') => {
  let s = R(x, y, w, h, cls, 8);
  lines.forEach((l, i) => { s += T(x + w / 2, y + h / 2 + 4.5 + (i - (lines.length - 1) / 2) * 16.5, l[0], l[1] || ''); });
  return s;
};
// legend entries: [[text, strokeClass], ...] stacked from (x, y)
const legend = (x, y, items, step = 18) => items.map(([text, cls], i) =>
  L(x, y + i * step - 4, x + 22, y + i * step - 4, cls) + T(x + 28, y + i * step, text, 'small', 'start')).join('');
// tilted disc galaxy
const galaxy = (x, y, r, angle = -20, cls = 'f-ambsoft s-amb') =>
  `<g transform="rotate(${angle} ${x} ${y})">` + E(x, y, r, r * 0.42, cls) + E(x, y, r * 0.35, r * 0.22, 'f-amb') + '</g>';
const star = (x, y, r, cls = 'f-amb') => poly(range(0, 9, 10).slice(0, 10).map(i => { const q = i % 2 ? r * 0.45 : r, a = -PI / 2 + i * PI / 5; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), cls, true);
// wavy photon path from (x1,y1) to (x2,y2)
const wave = (x1, y1, x2, y2, cls = 's-amb', amp = 5, wl = 14) => {
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  return poly(range(0, len, Math.ceil(len / 2)).map(t => { const o = amp * Math.sin(2 * PI * t / wl); return [x1 + ux * t - uy * o, y1 + uy * t + ux * o]; }), cls);
};
// soft blob built from nested circles
const blob = (x, y, r, cls = 'f-acc', n = 4, op = 0.13) => Array.from({ length: n }, (_, i) => C(x, y, r * (1 - i / n), cls, `opacity="${op}"`)).join('');
const cloud = (x, y, n, sx, sy, seed, r = 1.8, cls = 'f-ink') => {
  const g = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) s += C(x + gauss(g) * sx, y + gauss(g) * sy, r, cls);
  return s;
};

module.exports = { box, legend, galaxy, star, wave, blob, cloud };
