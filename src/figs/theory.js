// Chapter 2 figures
const { T, L, C, E, R, P, A, QA, poly, svg, Plot, range, rng, gauss } = require('./lib.js');
const { box, legend, galaxy, blob, cloud, wave } = require('./common.js');
const COS = require('./cosmo.js');
const PI = Math.PI;
const logs = (a, b, n) => range(Math.log10(a), Math.log10(b), n).map(v => 10 ** v);

module.exports = {
  shell() {
    let s = C(190, 140, 105, 'f-accsoft s-acc thick');
    const r = rng(8);
    for (let i = 0; i < 60; i++) { const a = r() * 2 * PI, q = Math.sqrt(r()) * 100; s += C(190 + q * Math.cos(a), 140 + q * Math.sin(a), 2, 'f-ink'); }
    for (let i = 0; i < 45; i++) { const a = r() * 2 * PI, q = 118 + r() * 30; s += C(190 + q * Math.cos(a), 140 + q * Math.sin(a) * 0.85, 2, 'f-mut'); }
    s += A(190, 140, 190 + 105 * Math.cos(-0.5), 140 + 105 * Math.sin(-0.5), 'ink') + T(232, 108, '*r*(*t*)', 'tb');
    const gx = 190 + 105 * Math.cos(-0.5), gy = 140 + 105 * Math.sin(-0.5);
    s += galaxy(gx, gy, 14) + A(gx, gy, gx - 45, gy + 25, 'pen') + T(gx - 20, gy + 40, 'gravity', 'tp small') + A(gx + 8, gy - 4, gx + 62, gy - 34, 'acc') + T(gx + 66, gy - 36, 'velocity', 'ta', 'start');
    s += T(390, 130, 'inside: mass *M*(<*r*) pulls', 'tb', 'start') + T(390, 152, '*M* = (4π/3) ρ *r*^{3}', '', 'start') + T(390, 188, 'outside: spherical shells', 'tm', 'start') + T(390, 206, 'give no net force', 'tm', 'start');
    return svg(580, 295, s, 'A test galaxy on the surface of a uniform sphere');
  },
  comoving() {
    let s = '';
    const pts = [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]];
    const grid = (x0, y0, cell, title, sub) => {
      for (let i = 0; i <= 4; i++) s += L(x0 + i * cell, y0, x0 + i * cell, y0 + 4 * cell, 's-grid') + L(x0, y0 + i * cell, x0 + 4 * cell, y0 + i * cell, 's-grid');
      for (const [i, j] of pts) s += galaxy(x0 + i * cell, y0 + j * cell, 10);
      s += T(x0 + 2 * cell, y0 - 8, title, 'tb') + T(x0 + 2 * cell, y0 + 4 * cell + 18, sub, 'tm');
    };
    grid(30, 55, 22, 'earlier, *a* = 0.55', 'proper'); grid(150, 35, 32, 'today, *a* = 1', 'proper');
    s += A(122, 100, 142, 100, 'acc');
    grid(350, 35, 32, 'comoving, any time', '**x** = **r** / *a*');
    s += T(318, 100, '÷ *a*', 'ta big');
    s += T(240, 215, 'distances grow as *a*', 'ta') + T(414, 215, 'positions stay fixed', 'ta');
    return svg(500, 225, s, 'Galaxy separations grow in proper coordinates but are constant in comoving coordinates');
  },
  piston() {
    let s = '';
    const cyl = (y, len, title) => {
      s += R(100, y, len, 60, 'f-accsoft', 0) + P(`M360 ${y}L100 ${y}L100 ${y + 60}L360 ${y + 60}`, 's-ink thick') + R(100 + len, y, 12, 60, 'f-mut') + L(112 + len, y + 30, 392, y + 30, 's-ink thick');
      for (let i = 12; i < len; i += 26) for (let j = 14; j < 60; j += 22) s += T(100 + i, y + j + 4, 'ε', 'ta small');
      s += T(90, y + 34, title, 'tb', 'end');
    };
    cyl(20, 110, 'before'); cyl(110, 210, 'after');
    s += A(394, 140, 432, 140, 'amb') + T(440, 144, 'pull', 'ta2', 'start');
    s += T(240, 196, 'volume up, energy up: *E* = ε*V*', 'tb') + T(240, 218, 'work must be done: d*E* = −*p* d*V*', '') + T(240, 242, 'so *p* = −ε : negative pressure', 'ta big');
    return svg(490, 252, s, 'A piston enlarging a volume of vacuum energy');
  },
  densities() {
    const g = Plot({ x0: 70, y0: 14, w: 470, h: 280, xr: [1e-5, 3], yr: [1e-2, 1e18], xlog: true, ylog: true, xticks: [[1e-5, '10^{−5}'], [1e-4, '10^{−4}'], [1e-3, '10^{−3}'], [1e-2, '0.01'], [0.1, '0.1'], [1, '1']], yticks: [[1, '1'], [1e4, '10^{4}'], [1e8, '10^{8}'], [1e12, '10^{12}'], [1e16, '10^{16}']], xlabel: 'scale factor *a*', ylabel: 'density / critical density today' });
    const xs = logs(1e-5, 3, 160);
    let s = g.frame();
    s += g.curve(xs.map(a => [a, 8.4e-5 / a ** 4]), 's-pen thick') + g.curve(xs.map(a => [a, 0.3 / a ** 3]), 's-amb thick') + g.curve(xs.map(a => [a, 0.7]), 's-acc thick');
    s += g.curve(xs.map(a => [a, 0.7 * a ** -0.6]), 's-acc dash');
    s += L(g.X(1), g.y0, g.X(1), g.y0 + g.h, 's-mut dash') + T(g.X(1) - 5, g.y0 + 14, 'today', 'tm small', 'end');
    s += legend(g.X(0.012), g.Y(3e16), [['radiation ∝ *a*^{−4}', 's-pen thick'], ['matter ∝ *a*^{−3}', 's-amb thick'], ['Λ (*w* = −1)', 's-acc thick'], ['*w* = −0.8', 's-acc dash']]);
    return svg(555, 335, s, 'Radiation, matter and dark energy densities against scale factor');
  },
  wofz() {
    const g = Plot({ x0: 62, y0: 14, w: 460, h: 260, xr: [0, 3], yr: [-1.1, -0.5], xticks: [0, 1, 2, 3], yticks: [-1.1, -1, -0.9, -0.8, -0.7, -0.6, -0.5], xlabel: 'redshift *z*', ylabel: '*w*(*z*)' });
    const zs = range(0, 3, 120);
    let s = g.frame() + g.curve(zs.map(z => [z, -1]), 's-ink thick') + g.curve(zs.map(z => [z, -1 + 0.2 * z]), 's-pen thick') + g.curve(zs.map(z => [z, -1 + 0.5 * z / (1 + z)]), 's-acc thick') + g.curve(zs.map(z => [z, (-0.6 * z - 0.6) / (z + 0.6)]), 's-amb thick dash');
    s += legend(g.X(1.55), g.Y(-0.84), [['constant −1', 's-ink thick'], ['−1 + 0.2*z*', 's-pen thick'], ['CPL: −1 + 0.5*z*/(1+*z*)', 's-acc thick'], ['transition, *z*_{t} = 0.6', 's-amb thick dash']]);
    return svg(540, 318, s, 'Four dark energy equation of state parametrisations');
  },
  eras() {
    const g = Plot({ x0: 68, y0: 14, w: 470, h: 270, xr: [1e-8, 10], yr: [1e-7, 10], xlog: true, ylog: true, xticks: [[1e-8, '10^{−8}'], [1e-6, '10^{−6}'], [1e-4, '10^{−4}'], [1e-2, '0.01'], [1, '1']], yticks: [[1e-6, '10^{−6}'], [1e-4, '10^{−4}'], [1e-2, '0.01'], [1, '1']], xlabel: 'time (units of 1/*H*_{0})', ylabel: 'scale factor *a*' });
    const par = COS.full({ Om: 0.3, Ode: 0.7 - 8.4e-5, Or: 8.4e-5 });
    const as = logs(1e-7, 10, 140);
    // t(a) accumulated on a logarithmic grid
    let t = 0, prev = 0;
    const pts = [];
    for (const a of as) { t += COS.simpson(x => (x <= 0 ? 0 : 1 / (x * Math.sqrt(COS.E2a(x, par)))), prev, a, 40); prev = a; pts.push([t, a]); }
    let s = g.frame() + g.curve(pts, 's-acc thick');
    const at = a => pts.reduce((best, p) => (Math.abs(Math.log(p[1] / a)) < Math.abs(Math.log(best[1] / a)) ? p : best));
    for (const [a, label] of [[2.8e-4, 'matter = radiation'], [0.75, 'matter = Λ']]) { const p = at(a); s += L(g.X(p[0]), g.y0, g.X(p[0]), g.y0 + g.h, 's-mut dash') + T(g.X(p[0]) - 6, g.y0 + (a < 0.1 ? 150 : 200), label, 'tm small', 'end'); }
    const now = at(1); s += C(g.X(now[0]), g.Y(now[1]), 5, 'f-pen') + T(g.X(now[0]) - 8, g.Y(now[1]) - 8, 'today', 'tp', 'end');
    s += T(g.X(1.5e-7), g.Y(3e-3), '*a* ∝ *t*^{1/2}', 'ta2') + T(g.X(6e-4), g.Y(0.12), '*a* ∝ *t*^{2/3}', 'ta2') + T(g.X(10) - 3, g.Y(0.12), '*a* ∝ e^{*Ht*}', 'ta2', 'end');
    return svg(552, 325, s, 'Scale factor against time showing radiation, matter and dark energy eras');
  },
  sphere() {
    const cx = 200, cy = 160, r = 125;
    let s = C(cx, cy, r, 'f-accsoft s-acc thick') + E(cx, cy, r, 34, 's-accfaint') + C(cx, cy, 70, 's-mut dash');
    const chi = 0.95, px = cx + r * Math.sin(chi), py = cy - r * Math.cos(chi);
    s += L(cx, cy, cx, cy - r, 's-ink') + L(cx, cy, px, py, 's-ink');
    s += P(`M${cx} ${cy - r}A${r} ${r} 0 0 1 ${px} ${py}`, 's-pen xthick');
    s += L(cx, py, px, py, 's-amb thick') + C(cx, cy - r, 4.5, 'f-ink') + C(px, py, 4.5, 'f-ink') + C(cx, cy, 3, 'f-ink');
    s += P(`M${cx} ${cy - 34}A34 34 0 0 1 ${cx + 34 * Math.sin(chi)} ${cy - 34 * Math.cos(chi)}`, 's-ink') + T(cx + 17, cy - 40, 'χ');
    s += T(cx - 8, cy - r - 6, 'observer', 'tb', 'end') + T(px + 10, py - 4, 'object', 'tb', 'start');
    s += T(cx + 78, cy - r - 2, 'distance *a*χ (along the surface)', 'tp', 'start') + T(cx + 48, py + 17, '*a r* = *a* sin χ', 'ta2');
    s += T(cx + r + 20, cy + 40, 'radius *a*(*t*)', 'ta', 'start') + T(cx + r + 20, cy + 70, 'dashed: the same universe', 'tm small', 'start') + T(cx + r + 20, cy + 86, 'at an earlier time', 'tm small', 'start');
    return svg(520, 295, s, 'Slice through a closed universe showing arc length and coordinate radius');
  },
  curvature() {
    let s = '';
    const panel = (x0, bend, title, note) => {
      const ox = x0 + 20, oy = 100;
      // two rays from the ends of an object of fixed size to the observer
      s += P(`M${ox} ${oy}Q${x0 + 90} ${oy - 32 - bend} ${x0 + 170} ${oy - 32}`, 's-acc thick') + P(`M${ox} ${oy}Q${x0 + 90} ${oy + 32 + bend} ${x0 + 170} ${oy + 32}`, 's-acc thick');
      const sx = (x0 + 90 - ox) * 0.7, sy = (32 + bend) * 0.7;
      s += L(ox, oy, ox + sx, oy - sy, 's-pen dash') + L(ox, oy, ox + sx, oy + sy, 's-pen dash');
      s += L(x0 + 170, oy - 32, x0 + 170, oy + 32, 's-amb xthick') + C(ox, oy, 5, 'f-ink');
      s += T(x0 + 98, 20, title, 'tb') + T(x0 + 98, 186, note, 'tm');
    };
    panel(0, 26, 'closed, *k* > 0', 'looks larger'); panel(205, 0, 'flat, *k* = 0', 'reference'); panel(410, -22, 'open, *k* < 0', 'looks smaller');
    s += T(305, 208, 'dashed: direction in which the observer sees the edges', 'tp small');
    return svg(610, 216, s, 'Apparent angular size of the same object in closed, flat and open universes');
  },
  distances() {
    const g = Plot({ x0: 62, y0: 14, w: 470, h: 280, xr: [0, 3], yr: [0, 8], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yticks: [0, 2, 4, 6, 8], xlabel: 'redshift *z*', ylabel: 'distance (units of *c*/*H*_{0})' });
    const zs = range(0.001, 3, 60);
    let s = g.frame();
    for (const [w, style] of [[-1, 'thick'], [-0.8, 'dash'], [-1.2, 'dot']]) {
      const d = zs.map(z => [z, COS.distances(z, { Om: 0.25, Ode: 0.75, w0: w })]);
      s += g.curve(d.map(([z, v]) => [z, v.dl]), 's-pen ' + style) + g.curve(d.map(([z, v]) => [z, v.dc]), 's-acc ' + style) + g.curve(d.map(([z, v]) => [z, v.da]), 's-amb ' + style);
    }
    s += legend(g.X(0.12), g.Y(7.4), [['luminosity *D*_{L}', 's-pen thick'], ['comoving *D*_{c}', 's-acc thick'], ['angular diameter *D*_{A}', 's-amb thick'], ['*w* = −0.8', 's-ink dash'], ['*w* = −1.2', 's-ink dot']]);
    return svg(548, 338, s, 'Three distance measures against redshift for three equations of state');
  },
  volume() {
    const g = Plot({ x0: 66, y0: 14, w: 460, h: 260, xr: [0, 3], yr: [0, 40], xticks: [0, 1, 2, 3], yticks: [0, 10, 20, 30, 40], xlabel: 'redshift *z*', ylabel: 'comoving volume (units of (*c*/*H*_{0})^{3})' });
    const zs = range(0, 3, 40);
    let s = g.frame();
    const V = (z, p) => { const d = COS.distances(z, p); return 4 * PI / 3 * d.dc ** 3; };
    for (const [p, cls] of [[{ Om: 0.25, Ode: 0.75 }, 's-acc thick'], [{ Om: 0.25, Ode: 0.75, w0: -0.8 }, 's-acc dash'], [{ Om: 0.25, Ode: 0.75, w0: -1.2 }, 's-acc dot'], [{ Om: 1, Ode: 0 }, 's-pen thick']]) s += g.curve(zs.map(z => [z, V(z, p)]), cls);
    s += legend(g.X(0.15), g.Y(36), [['Ω_{m} = 0.25, *w* = −1', 's-acc thick'], ['*w* = −0.8', 's-acc dash'], ['*w* = −1.2', 's-acc dot'], ['Ω_{m} = 1', 's-pen thick']]);
    return svg(540, 318, s, 'Comoving volume against redshift');
  },
  velocity() {
    const g = Plot({ x0: 60, y0: 14, w: 470, h: 270, xr: [0, 4], yr: [0, 3], xticks: [0, 1, 2, 3, 4], yticks: [0, 1, 2, 3], xlabel: 'redshift *z*', ylabel: 'velocity / *c*' });
    const zs = range(0, 4, 80);
    let s = g.frame() + L(g.X(0), g.Y(1), g.X(4), g.Y(1), 's-mut dash') + T(g.X(3.95), g.Y(1) - 6, 'speed of light', 'tm small', 'end');
    s += g.curve(zs.map(z => [z, z]), 's-pen thick') + g.curve(zs.map(z => [z, ((1 + z) ** 2 - 1) / ((1 + z) ** 2 + 1)]), 's-amb thick');
    s += g.curve(zs.map(z => [z, COS.distances(z, { Om: 0.3, Ode: 0.7 }).dc]), 's-acc thick');
    s += legend(g.X(1.7), g.Y(2.75), [['linear, *v* = *cz*', 's-pen thick'], ['special relativity', 's-amb thick'], ['recession today, *H*_{0}*D*_{c} (ΛCDM)', 's-acc thick']]);
    return svg(545, 328, s, 'Recession velocity formulas against redshift');
  },
  instability() {
    let s = '';
    const stage = (x, R0, rin, title, sub) => {
      const r = rng(6);
      s += C(x, 100, R0, 's-mut dash') + C(x, 100, rin, 'f-accsoft s-acc');
      for (let i = 0; i < 40; i++) { const a = r() * 2 * PI, q = Math.sqrt(r()) * (rin - 4); s += C(x + q * Math.cos(a), 100 + q * Math.sin(a), 2, 'f-ink'); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, q = R0 + 8 + r() * 10; s += C(x + q * Math.cos(a), 100 + q * Math.sin(a), 2, 'f-mut'); }
      s += T(x, 195, title, 'tb') + T(x, 212, sub, 'tm');
    };
    stage(85, 34, 34, 'early', 'δ ≪ 1'); stage(260, 54, 46, 'later', 'δ grows'); stage(445, 76, 38, 'much later', 'turnaround, collapse');
    s += A(135, 100, 175, 100, 'acc') + A(328, 100, 358, 100, 'acc');
    s += T(260, 232, 'dashed: how large the region would be if it expanded with the average', 'tm small');
    return svg(540, 240, s, 'An overdense region expands more slowly than the background and eventually collapses');
  },
  growth() {
    let s = '';
    const zs = range(0, 5, 50);
    const panel = (x0, title, sets) => {
      const g = Plot({ x0, y0: 34, w: 250, h: 230, xr: [0, 5], yr: [0, 1], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'redshift *z*', ylabel: x0 < 100 ? '*D*(*z*) / *D*(0)' : '' });
      s += g.frame() + T(x0 + 125, 22, title, 'tb');
      for (const [p, cls] of sets) { const D = COS.growth(p), d0 = D(1); s += g.curve(zs.map(z => [z, D(1 / (1 + z)) / d0]), cls); }
      s += legend(x0 + 95, 52, sets.map(([, cls, label]) => [label, cls]), 16);
    };
    const m = (p, cls, label) => [p, cls, label];
    panel(56, 'vary Ω_{m} and Ω_{Λ}', [m({ Om: 0.25, Ode: 0.75 }, 's-ink thick', '(0.25, 0.75)'), m({ Om: 0.25, Ode: 0 }, 's-acc dash', '(0.25, 0)'), m({ Om: 0.25, Ode: 1 }, 's-amb dash', '(0.25, 1)'), m({ Om: 1, Ode: 0.75 }, 's-pen dot', '(1, 0.75)')]);
    panel(350, 'vary *w* (Ω_{m} = 0.25, flat)', [m({ Om: 0.25, Ode: 0.75 }, 's-ink thick', '*w* = −1'), m({ Om: 0.25, Ode: 0.75, w0: -0.6 }, 's-pen dash', '*w* = −0.6'), m({ Om: 0.25, Ode: 0.75, w0: -1.4 }, 's-acc dot', '*w* = −1.4')]);
    return svg(615, 306, s, 'Growth factor against redshift for several cosmologies');
  },
  catchup() {
    const g = Plot({ x0: 62, y0: 14, w: 470, h: 260, xr: [1e-5, 1], yr: [1e-6, 3], xlog: true, ylog: true, xticks: [[1e-5, '10^{−5}'], [1e-4, '10^{−4}'], [1e-3, '10^{−3}'], [1e-2, '0.01'], [0.1, '0.1'], [1, '1']], yticks: [[1e-5, '10^{−5}'], [1e-3, '10^{−3}'], [1e-1, '0.1'], [1, '1']], xlabel: 'scale factor *a*', ylabel: 'density contrast δ (schematic)' });
    const aeq = 3e-4, adec = 9.2e-4;
    const dm = a => (a < aeq ? 6e-4 * (0.75 + 0.25 * a / aeq) : 6e-4 * a / aeq);
    const bar = a => (a < adec ? 6e-5 * (1 + 0.8 * Math.cos(Math.log(a / 1e-5) * 4.2) * Math.min(1, a / 3e-5)) : Math.max(6e-5, dm(a) * (1 - adec / a * (1 - 6e-5 / dm(adec)))));
    const xs = logs(1e-5, 1, 400);
    let s = g.frame() + g.curve(xs.map(a => [a, dm(a)]), 's-acc thick') + g.curve(xs.map(a => [a, bar(a)]), 's-amb thick');
    for (const [a, label, dy] of [[aeq, 'equality', 20], [adec, 'decoupling', 40]]) s += L(g.X(a), g.y0, g.X(a), g.y0 + g.h, 's-mut dash') + T(g.X(a) + (a === aeq ? -5 : 5), g.y0 + dy, label, 'tm small', a === aeq ? 'end' : 'start');
    s += legend(g.X(0.02), g.Y(3e-4), [['dark matter', 's-acc thick'], ['baryons', 's-amb thick']]);
    return svg(545, 318, s, 'Dark matter grows steadily while baryons oscillate and then catch up');
  },
  pk() {
    const g = Plot({ x0: 68, y0: 14, w: 460, h: 270, xr: [1e-4, 10], yr: [10, 1e5], xlog: true, ylog: true, xticks: [[1e-4, '10^{−4}'], [1e-3, '10^{−3}'], [1e-2, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10']], yticks: [[10, '10'], [100, '100'], [1000, '10^{3}'], [1e4, '10^{4}'], [1e5, '10^{5}']], xlabel: 'wavenumber *k* (*h*/Mpc)', ylabel: '*P*(*k*), arbitrary normalisation' });
    const ks = logs(1e-4, 10, 120);
    const P2 = (k, Om) => k ** 0.96 * COS.transfer(k, Om, 0.7, 0.045) ** 2;
    const A0 = 2e4 / Math.max(...ks.map(k => P2(k, 0.3)));
    let s = g.frame() + g.curve(ks.map(k => [k, A0 * P2(k, 0.3)]), 's-acc thick') + g.curve(ks.map(k => [k, A0 * k ** 0.96]), 's-mut dash');
    s += T(g.X(3e-4), g.Y(2000), '∝ *k*^{*n*}', 'ta') + T(g.X(1.2), g.Y(2500), 'suppressed by *T*^{2}(*k*)', 'ta2') + T(g.X(0.02), g.Y(4e4), 'turnover: horizon at equality', 'tm') + T(g.X(0.02), g.Y(40), 'Ω_{m} = 0.3, *n* = 0.96', 'tm small');
    s += T(g.X(1.5e-4), g.Y(14), '← large scales', 'tm small', 'start') + T(g.X(8), g.Y(14), 'small scales →', 'tm small', 'end');
    return svg(545, 328, s, 'Matter power spectrum rising then falling with wavenumber');
  },
  collapse() {
    // parametric top-hat solution: R ~ (1 - cos th), t ~ (th - sin th)
    const th = range(0.02, 1.5 * PI, 120);
    const tt = v => (v - Math.sin(v)) / PI, rr = v => (1 - Math.cos(v)) / 2;
    const g = Plot({ x0: 60, y0: 14, w: 470, h: 250, xr: [0, 2.2], yr: [0, 1.25], xticks: [[0, '0'], [1, '*t*_{ta}'], [2, '2*t*_{ta}']], yticks: [[0, '0'], [0.5, '½'], [1, '1']], xlabel: 'time', ylabel: 'radius / turnaround radius' });
    let s = g.frame() + g.curve(th.map(v => [tt(v), rr(v)]), 's-acc thick');
    s += g.curve(th.filter(v => v >= 1.5 * PI - 0.01).map(v => [tt(v), rr(v)]), 's-acc');
    const last = [tt(1.5 * PI), rr(1.5 * PI)];
    s += P(`M${g.X(last[0])} ${g.Y(last[1])}C${g.X(1.85)} ${g.Y(0.45)} ${g.X(1.9)} ${g.Y(0.5)} ${g.X(2.2)} ${g.Y(0.5)}`, 's-acc thick');
    s += g.curve(th.map(v => [tt(v), rr(v)]).concat([[1.7, 0.4], [1.9, 0.15], [2, 0]]), 's-mut dot');
    s += C(g.X(1), g.Y(1), 5, 'f-pen') + T(g.X(1), g.Y(1) - 10, 'turnaround: δ ≈ 4.6', 'tp') + T(g.X(2.18), g.Y(0.57), 'virialised: *R* = *R*_{ta}/2', 'ta', 'end') + T(g.X(2.0), g.Y(0.06), 'point-like collapse (idealised)', 'tm small', 'end');
    s += T(g.X(0.06), g.Y(1.15), 'Einstein–de Sitter: Δ_{vir} ≈ 178, linear δ_{c} ≈ 1.69', 'tm', 'start');
    return svg(548, 312, s, 'Radius of a collapsing sphere against time');
  },
  deltac() {
    let s = '';
    const zs = range(0, 2, 30);
    const models = [[{ Om: 0.3, Ode: 0.7 }, 's-ink thick', '0.3, *w* = −1'], [{ Om: 0.3, Ode: 0.7, w0: -0.6 }, 's-pen dash', '0.3, *w* = −0.6'], [{ Om: 1, Ode: 0 }, 's-acc dot', 'Ω_{m} = 1']];
    const a = Plot({ x0: 56, y0: 34, w: 240, h: 220, xr: [0, 2], yr: [1.6, 1.72], xticks: [0, 0.5, 1, 1.5, 2], yticks: [1.6, 1.64, 1.68, 1.72], xlabel: '*z*' });
    const b = Plot({ x0: 356, y0: 34, w: 240, h: 220, xr: [0, 2], yr: [1, 5], xticks: [0, 0.5, 1, 1.5, 2], yticks: [1, 2, 3, 4, 5], xlabel: '*z*' });
    s += a.frame() + b.frame() + T(176, 22, 'at virialisation, δ_{c}^{v}(*z*)', 'tb') + T(476, 22, 'extrapolated to today, δ_{c}^{0}(*z*)', 'tb');
    for (const [p, cls] of models) {
      s += a.curve(zs.map(z => [z, COS.deltaCv(z, p)]), cls);
      const D = COS.growth(p);
      s += b.curve(zs.map(z => [z, COS.deltaCv(z, p) * D(1) / D(1 / (1 + z))]), cls);
    }
    s += legend(a.X(0.75), a.Y(1.64), models.map(m => [m[2], m[1]]), 17);
    return svg(612, 298, s, 'Collapse threshold against redshift at virialisation and extrapolated to today');
  },
  massfn() {
    const g = Plot({ x0: 70, y0: 14, w: 450, h: 280, xr: [3e13, 3e15], yr: [1e-9, 1e-3], xlog: true, ylog: true, xticks: [[1e14, '10^{14}'], [1e15, '10^{15}']], yticks: [[1e-9, '10^{−9}'], [1e-7, '10^{−7}'], [1e-5, '10^{−5}'], [1e-3, '10^{−3}']], xlabel: 'mass *M* (*h*^{−1} M_{⊙})', ylabel: 'd*n*/dln *M*  (*h*^{3} Mpc^{−3})' });
    const ms = logs(3e13, 3e15, 50);
    let s = g.frame();
    const models = [[0.12, 0.96, 's-ink thick', '(0.12, 0.96)'], [0.5, 0.6, 's-acc dash', '(0.50, 0.60)'], [1, 0.46, 's-pen dot', '(1.0, 0.46)']];
    for (const [Om, s8, cls] of models) { const m = COS.massFunction({ Om, s8 }); s += g.curve(ms.map(M => [M, m.dndlnM(M)]), cls); }
    s += legend(g.X(4e13), g.Y(2e-7), models.map(m => ['(Ω_{m}, σ_{8}) = ' + m[3], m[2]]));
    s += T(g.X(2.6e15), g.Y(3e-4), 'Press–Schechter, *z* = 0', 'tm', 'end');
    return svg(535, 340, s, 'Cluster mass functions falling steeply with mass');
  },
  probes() {
    let s = box(220, 8, 200, 40, [['dark energy *w*(*z*)', 'tb']], 'f-accsoft s-acc thick');
    s += box(40, 80, 240, 44, [['geometry', 'tb'], ['distances and volumes', 'tm small']], 'f-ambsoft s-amb') + box(360, 80, 240, 44, [['growth of structure', 'tb'], ['how fast contrasts rise', 'tm small']], 'f-pensoft s-pen');
    s += L(280, 48, 160, 80, 's-mut') + L(360, 48, 480, 80, 's-mut');
    const g = [['Type Ia supernovae', '*D*_{L}(*z*)'], ['baryon acoustic oscillations', '*D*_{A}(*z*), *H*(*z*)'], ['CMB acoustic scale', '*D*_{A}(*z*≈1090)'], ['cluster gas fractions', '*D*_{A}(*z*)']];
    const h = [['cluster counts', 'volume and growth'], ['weak lensing', 'geometry and growth'], ['redshift-space distortions', 'growth rate'], ['integrated Sachs–Wolfe', 'decaying potentials']];
    g.forEach((v, i) => { s += box(60, 142 + i * 50, 200, 40, [[v[0]], [v[1], 'ta2 small']]); });
    h.forEach((v, i) => { s += box(380, 142 + i * 50, 200, 40, [[v[0]], [v[1], 'ta2 small']]); });
    s += L(40, 124, 40, 312, 's-amb') + L(600, 124, 600, 312, 's-pen');
    for (let i = 0; i < 4; i++) s += L(40, 162 + i * 50, 60, 162 + i * 50, 's-amb') + L(580, 162 + i * 50, 600, 162 + i * 50, 's-pen');
    return svg(640, 345, s, 'Tree of dark energy probes grouped into geometric and growth tests');
  },
};
