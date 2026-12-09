// Chapter 4 figures
const { T, L, C, E, R, P, A, QA, poly, head, svg, Plot, range, rng, gauss } = require('./lib.js');
const { box, legend, galaxy, blob, cloud, wave, star } = require('./common.js');
const COS = require('./cosmo.js');
const PI = Math.PI;
const logs = (a, b, n) => range(Math.log10(a), Math.log10(b), n).map(v => 10 ** v);

module.exports = {
  horn() {
    let s = P('M150 112L290 55L290 195L150 138Z', 'f-mutsoft s-ink thick') + R(104, 106, 46, 38, 'f-accsoft s-acc thick', 3) + R(40, 168, 76, 46, 'f-accsoft s-acc', 6);
    s += L(115, 144, 90, 168, 's-ink') + L(220, 167, 220, 222, 's-ink thick') + L(180, 222, 260, 222, 's-ink thick');
    for (const y of [70, 100, 130, 165]) s += wave(450, y + (y - 118) * 0.5, 300, y, 's-amb', 4, 18) + head(320, y + (y - 118) * 0.07, 296, y, 'amb');
    s += T(127, 98, 'receiver', 'tb') + T(78, 188, 'cold load', 'ta') + T(78, 204, 'calibration', 'tm small') + T(222, 40, 'horn: very clean beam', 'tb');
    s += T(466, 80, 'sky signal', 'ta2', 'start') + T(466, 100, 'same from every', 'tm', 'start') + T(466, 118, 'direction, all year', 'tm', 'start') + T(466, 150, 'excess ≈ 3 K at 7.35 cm', 'tp', 'start');
    return svg(610, 232, s, 'Horn antenna receiving a uniform excess signal, compared with a cold load');
  },
  blackbody() {
    const g = Plot({ x0: 66, y0: 14, w: 465, h: 270, xr: [0.05, 30], yr: [1e-3, 1e3], xlog: true, ylog: true, xticks: [[0.1, '0.1'], [1, '1'], [10, '10']], yticks: [[1e-3, '10^{−3}'], [0.1, '0.1'], [10, '10'], [1000, '10^{3}']], xlabel: 'wavenumber 1/λ (cm^{−1})', ylabel: 'intensity (MJy/sr)' });
    const xs = logs(0.05, 30, 160);
    const rj = x => { const nu = x * 100 * 2.99792458e8; return 2 * nu * nu * 1.380649e-23 * 2.7255 / (2.99792458e8) ** 2 * 1e20; };
    let s = g.frame() + g.curve(xs.map(x => [x, rj(x)]), 's-mut dash') + g.curve(xs.map(x => [x, COS.planckMJy(x, 2.7255)]), 's-acc thick');
    const mark = (x, label, dx, dy, anchor) => { s += C(g.X(x), g.Y(COS.planckMJy(x, 2.7255)), 5, 'f-pen') + T(g.X(x) + dx, g.Y(COS.planckMJy(x, 2.7255)) + dy, label, 'tp', anchor); };
    mark(1 / 7.35, 'Penzias and Wilson, 7.35 cm', 10, 14, 'start'); mark(5.4, 'peak', 0, -10, 'middle');
    s += T(g.X(1.8), g.Y(450), 'Rayleigh–Jeans ∝ ν^{2}', 'tm', 'end') + T(g.X(25), g.Y(0.01), '2.7255 K', 'ta', 'end');
    return svg(545, 328, s, 'Black body spectrum of the cosmic microwave background');
  },
  xe() {
    const g = Plot({ x0: 62, y0: 14, w: 470, h: 250, xr: [1700, 700], yr: [0, 1.08], xticks: [1600, 1400, 1200, 1000, 800], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'redshift *z* (time runs to the right)', ylabel: 'ionised fraction *x*_{e}' });
    // Plot() clips against xr[0] <= x <= xr[1], so the reversed axis is drawn point by point
    const line = (pts, cls) => poly(pts.map(([z, x]) => [g.X(z), g.Y(x)]), cls);
    let s = g.frame() + line(range(700, 1700, 200).map(z => [z, COS.saha(z)]), 's-acc thick');
    s += line([[1700, 1], [1600, 0.99], [1500, 0.96], [1400, 0.89], [1300, 0.7], [1200, 0.42], [1100, 0.16], [1000, 0.045], [900, 0.013], [800, 0.004], [700, 0.002]], 's-amb thick dash');
    s += L(g.X(1090), g.y0, g.X(1090), g.y0 + g.h, 's-pen dash') + T(g.X(1090) + 6, g.y0 + 18, 'last scattering, *z* ≈ 1090', 'tp small', 'start');
    s += legend(g.X(1065), g.Y(0.74), [['Saha equilibrium', 's-acc thick'], ['delayed (schematic)', 's-amb thick dash']]);
    return svg(545, 310, s, 'Ionised fraction falling with time, with the delayed curve above the equilibrium one at late times');
  },
  lss() {
    const cx = 120, cy = 130;
    let s = P(`M${cx + 330} ${cy - 108}A360 360 0 0 1 ${cx + 330} ${cy + 108}L${cx + 280} ${cy + 94}A310 310 0 0 0 ${cx + 280} ${cy - 94}Z`, 'f-ambsoft s-amb');
    s += C(cx, cy, 7, 'f-ink') + T(cx, cy + 28, 'observer', 'tb');
    for (const dy of [-60, -20, 20, 60]) s += L(cx, cy, cx + 300 + (60 - Math.abs(dy)) * 0.25, cy + dy, 's-mut dash');
    const r = rng(12);
    for (let i = 0; i < 70; i++) { const t = (r() - 0.5) * 0.56, q = 318 + r() * 42; s += C(cx + q * Math.cos(t), cy + q * Math.sin(t), 2.2, r() > 0.5 ? 'f-pen' : 'f-acc'); }
    s += T(cx + 292, 22, 'shell of last scattering', 'ta2') + T(cx + 110, 235, 'fine ripples across the shell depth average out', 'tm');
    s += A(cx + 365, cy + 70, cx + 316, cy + 70, 'ink') + A(cx + 316, cy + 70, cx + 365, cy + 70, 'ink') + T(cx + 372, cy + 74, 'thickness', 'small', 'start');
    return svg(570, 245, s, 'The last scattering shell has finite thickness');
  },
  sachswolfe() {
    const well = x => 90 + 95 * Math.exp(-((x - 170) ** 2) / 4200);
    let s = poly(range(20, 420, 120).map(x => [x, well(x)]), 's-ink thick');
    s += blob(170, 165, 34, 'f-pen', 4, 0.25) + wave(185, 160, 400, 48, 's-amb', 5, 16) + head(385, 55, 404, 46, 'amb');
    s += T(170, 214, 'over-density: potential Φ < 0', 'tb') + T(408, 40, 'to observer', 'ta2', 'start') + T(90, 78, 'flat potential', 'tm');
    s += T(440, 100, 'intrinsic: hotter gas', 'tp', 'start') + T(440, 118, '−(2/3) Φ/*c*^{2}', 'tp', 'start') + T(440, 150, 'climbing out: redshift', 'ta', 'start') + T(440, 168, '+ Φ/*c*^{2}', 'ta', 'start') + T(440, 204, 'net: δ*T*/*T* = Φ/3*c*^{2} < 0', 'tb', 'start');
    return svg(630, 226, s, 'A photon leaving a potential well loses energy');
  },
  dipole() {
    let s = '';
    const cx = 210, cy = 110, a = 180, b = 95;
    for (let i = 0; i < 36; i++) for (let j = 0; j < 20; j++) {
      const x = -1 + (i + 0.5) / 18, y = -1 + (j + 0.5) / 10;
      if (x * x + y * y > 1) continue;
      const mu = x * 0.9 - y * 0.35;
      s += R(cx + x * a - 5.2, cy + y * b - 5, 10.4, 10, mu > 0 ? 'f-pen' : 'f-acc', 0, `opacity="${(Math.min(1, Math.abs(mu)) * 0.85 + 0.05).toFixed(2)}"`);
    }
    s += E(cx, cy, a, b, 's-ink');
    s += A(cx, cy, cx + 105, cy - 40, 'ink', 'thick') + T(cx + 80, cy - 46, '**v**', 'big');
    s += T(420, 70, 'ahead: hotter', 'tp', 'start') + T(420, 90, '+3.35 mK', 'tp', 'start') + T(420, 140, 'behind: colder', 'ta', 'start') + T(420, 160, '−3.35 mK', 'ta', 'start') + T(210, 228, 'speed relative to the CMB: 368 km/s', 'tm');
    return svg(540, 238, s, 'Sky map of the CMB dipole');
  },
  ttspec() {
    const g = Plot({ x0: 66, y0: 14, w: 465, h: 270, xr: [2, 2500], yr: [0, 6500], xlog: true, xticks: [[2, '2'], [10, '10'], [100, '100'], [1000, '1000']], yticks: [0, 2000, 4000, 6000], xlabel: 'multipole ℓ  (angle ≈ 180°/ℓ)', ylabel: 'ℓ(ℓ+1)*C*_{ℓ}/2π  (µK^{2})' });
    const D = COS.cmbSpectrum();
    let s = R(g.X(2), g.y0, g.X(40) - g.X(2), g.h, 'f-accsoft') + R(g.X(1000), g.y0, g.X(2500) - g.X(1000), g.h, 'f-ambsoft') + g.frame() + g.curve(logs(2, 2500, 400).map(l => [l, D(l)]), 's-ink thick');
    s += T(g.X(9), g.Y(2200), 'Sachs–Wolfe', 'ta') + T(g.X(9), g.Y(1750), 'plateau', 'ta') + T(g.X(1650), g.Y(4300), 'damping', 'ta2') + T(g.X(1650), g.Y(3850), 'tail', 'ta2');
    s += T(g.X(220), g.Y(6150), '1st: compression', 'tp') + T(g.X(530), g.Y(3250), '2nd', 'tp') + T(g.X(850), g.Y(3100), '3rd', 'tp') + T(g.X(55), g.Y(5100), 'acoustic peaks', 'tm');
    return svg(545, 328, s, 'Temperature power spectrum with plateau, acoustic peaks and damping tail');
  },
  acoustic() {
    let s = '';
    const panel = (x0, spread, n, cls, title, sub) => {
      s += poly(range(0, 200, 80).map(x => [x0 + x, 80 + 90 * Math.exp(-((x - 100) ** 2) / 1800)]), 's-ink thick');
      s += blob(x0 + 100, 135, spread * 1.6, cls, 4, 0.2) + cloud(x0 + 100, 135, n, spread * 0.5, spread * 0.32, n, 2.4, cls);
      s += T(x0 + 100, 30, title, 'tb') + T(x0 + 100, 50, sub, 'tm') + T(x0 + 100, 214, 'dark-matter well', 'tm small');
    };
    panel(10, 24, 60, 'f-pen', 'compression', 'denser, hotter');
    panel(330, 36, 60, 'f-acc', 'rarefaction', 'thinner, cooler');
    s += A(222, 100, 318, 100, 'amb', 'thick') + T(270, 90, 'photon pressure', 'ta2 small') + A(318, 140, 222, 140, 'ink', 'thick') + T(270, 160, 'gravity', 'small');
    return svg(540, 224, s, 'Photon-baryon gas oscillating in a potential well');
  },
  phases() {
    const g = Plot({ x0: 94, y0: 14, w: 430, h: 230, xr: [0, 1], yr: [-1.35, 1.35], xticks: [[0, 'start'], [1, 'recombination']], yticks: [[-1, 'rarefied'], [0, '0'], [1, 'compressed']], xlabel: 'time' });
    const ts = range(0, 1, 120);
    let s = g.frame() + L(g.X(0), g.Y(0), g.X(1), g.Y(0), 's-grid');
    const modes = [[1, 's-pen thick', '1st peak: half a cycle'], [2, 's-acc thick', '2nd peak: one cycle'], [3, 's-amb thick', '3rd peak: one and a half']];
    // all modes start at rest at mid-phase and reach an extremum at recombination
    for (const [n, cls] of modes) { s += g.curve(ts.map(t => [t, -Math.cos(n * PI * t)]), cls) + C(g.X(1), g.Y(-Math.cos(n * PI)), 5, cls.split(' ')[0].replace('s-', 'f-')); }
    s += legend(g.X(0.2), g.Y(-0.75), modes.map(m => [m[2], m[1]]), 16);
    return svg(575, 290, s, 'Three modes reaching extrema at recombination');
  },
  silk() {
    const r = rng(41);
    let x = 120, y = 120, pts = [[x, y]];
    for (let i = 0; i < 90; i++) { const a = r() * 2 * PI; x += 13 * Math.cos(a); y += 13 * Math.sin(a); pts.push([x, y]); }
    const cx = 160, cy = 125;
    const dx = cx - (pts[0][0] + pts[pts.length - 1][0]) / 2, dy = cy - (pts[0][1] + pts[pts.length - 1][1]) / 2;
    pts = pts.map(p => [p[0] + dx, p[1] + dy]);
    let s = poly(pts, 's-amb');
    for (const p of pts) s += C(p[0], p[1], 2, 'f-ink');
    const a = pts[0], b = pts[pts.length - 1];
    s += C(a[0], a[1], 6, 'f-acc') + C(b[0], b[1], 6, 'f-pen') + L(a[0], a[1], b[0], b[1], 's-pen dash thick');
    s += T(340, 80, 'each kink: one Thomson scattering', 'tm', 'start') + T(340, 112, 'net displacement', 'tp', 'start') + T(340, 132, '*d* ≈ √*N* × mean free path', 'tb', 'start') + T(340, 170, 'hot and cold regions smaller', '', 'start') + T(340, 188, 'than *d* are mixed together', '', 'start');
    return svg(590, 250, s, 'Random walk of a photon');
  },
  secondaries() {
    let s = R(20, 30, 20, 190, 'f-ambsoft s-amb', 4) + T(30, 240, 'last scattering', 'ta2 small', 'start') + C(610, 125, 8, 'f-ink') + T(610, 150, 'observer', 'small');
    s += P('M40 125 C120 125 150 100 230 112 S340 140 420 126 S540 125 600 125', 's-acc thick') + head(560, 125, 602, 125, 'acc');
    const r = rng(15);
    for (let i = 0; i < 45; i++) s += C(88 + r() * 40, 50 + r() * 150, 2, 'f-mut');
    s += blob(200, 160, 34, 'f-pen', 4, 0.2) + blob(330, 125, 28, 'f-acc', 4, 0.22) + blob(440, 125, 24, 'f-pen', 4, 0.3);
    for (let i = 0; i < 8; i++) s += galaxy(440 + gauss(r) * 10, 125 + gauss(r) * 9, 4, r() * 90);
    s += E(550, 125, 12, 60, 'f-mutsoft s-mut');
    const tag = (x, y, name, sub, yl) => L(x, yl, x, y < 125 ? y + 20 : y - 14, 's-mut dash') + T(x, y, name, 'tb') + T(x, y + 15, sub, 'tm small');
    s += tag(108, 20, 'reionisation', 'damping τ', 48) + tag(200, 218, 'lensing', 'smooths the peaks', 195) + tag(330, 40, 'ISW', 'changing potentials', 98) + tag(440, 214, 'tSZ, kSZ', 'cluster electrons', 150) + tag(550, 30, 'Milky Way', 'foregrounds', 66);
    return svg(640, 250, s, 'Secondary effects along the path of a CMB photon');
  },
  thomson() {
    let s = C(240, 130, 13, 'f-ink') + T(240, 135, 'e^{−}', 'tinv small');
    s += A(60, 130, 218, 130, 'pen', 'xthick', 18) + A(420, 130, 262, 130, 'pen', 'xthick', 18);
    s += A(240, 20, 240, 110, 'acc', 'thick') + A(240, 240, 240, 150, 'acc', 'thick');
    s += T(110, 108, 'hotter: more intense', 'tp') + T(255, 36, 'colder', 'ta', 'start');
    s += wave(250, 142, 360, 222, 's-amb', 4, 14) + head(344, 210, 366, 227, 'amb') + T(372, 232, 'to observer', 'ta2', 'start');
    s += L(455, 150, 455, 90, 's-ink xthick') + L(440, 120, 470, 120, 's-ink thick') + T(480, 108, 'unequal', 'tb', 'start') + T(480, 126, 'polarisation', 'tb', 'start') + T(455, 75, 'seen head-on', 'tm small');
    return svg(580, 250, s, 'Thomson scattering of a quadrupole radiation field produces linear polarisation');
  },
  ebmodes() {
    let s = '';
    const panel = (x, turn, title, sub, cls) => {
      for (const [rad, n] of [[26, 8], [50, 14]]) for (let i = 0; i < n; i++) {
        const t = i / n * 2 * PI, px = x + rad * Math.cos(t), py = 85 + rad * Math.sin(t), a = t + turn;
        s += L(px - 8 * Math.cos(a), py - 8 * Math.sin(a), px + 8 * Math.cos(a), py + 8 * Math.sin(a), cls + ' thick');
      }
      s += C(x, 85, 4, 'f-ink') + T(x, 162, title, 'tb') + T(x, 180, sub, 'tm small');
    };
    panel(80, 0, 'E, radial', 'mirror symmetric', 's-acc'); panel(220, PI / 2, 'E, tangential', 'mirror symmetric', 's-acc');
    panel(390, PI / 4, 'B, one hand', 'mirror gives the other', 's-pen'); panel(530, -PI / 4, 'B, other hand', 'mirror gives the first', 's-pen');
    s += L(305, 20, 305, 170, 's-grid');
    return svg(610, 188, s, 'E-mode and B-mode polarisation patterns');
  },
  polspec() {
    const g = Plot({ x0: 68, y0: 14, w: 460, h: 270, xr: [2, 2500], yr: [1e-4, 2e4], xlog: true, ylog: true, xticks: [[2, '2'], [10, '10'], [100, '100'], [1000, '1000']], yticks: [[1e-4, '10^{−4}'], [1e-2, '0.01'], [1, '1'], [100, '100'], [1e4, '10^{4}']], xlabel: 'multipole ℓ', ylabel: 'ℓ(ℓ+1)*C*_{ℓ}/2π  (µK^{2})' });
    const D = COS.cmbSpectrum(), ls = logs(2, 2500, 300);
    const bump = (l, l0, a, w) => a * Math.exp(-(Math.log(l / l0) ** 2) / (2 * w * w));
    const ee = l => bump(l, 4, 0.05, 0.55) + 42 * Math.pow(l / 1000, 2) / (1 + Math.pow(l / 1000, 2)) * 2 * (1 - 0.75 * Math.cos(2 * PI * (l - 140) / 296)) / 1.75 * Math.exp(-Math.pow(l / 1500, 2)) + 3e-4 * (l / 10) ** 2 / (1 + (l / 100) ** 2);
    const lens = l => 0.09 * Math.pow(l / 1000, 2) / (1 + Math.pow(l / 1000, 2.6)) * 2;
    const tens = l => bump(l, 90, 8e-4, 0.55) + bump(l, 4, 2e-3, 0.5);
    let s = g.frame() + g.curve(ls.map(l => [l, D(l)]), 's-ink thick') + g.curve(ls.map(l => [l, ee(l)]), 's-acc thick') + g.curve(ls.map(l => [l, lens(l)]), 's-pen thick') + g.curve(ls.map(l => [l, tens(l)]), 's-amb thick dash');
    s += T(g.X(3), g.Y(6000), 'TT', 'tb', 'start') + T(g.X(250), g.Y(6), 'EE', 'ta') + T(g.X(1400), g.Y(0.4), 'BB, lensing', 'tp') + T(g.X(2.4), g.Y(5.5e-3), 'BB from gravitational waves, *r* ≈ 0.01', 'ta2', 'start');
    return svg(545, 328, s, 'Relative levels of temperature and polarisation spectra');
  },
  transfer() {
    const g = Plot({ x0: 66, y0: 14, w: 460, h: 270, xr: [1e-3, 3], yr: [1e-4, 2], xlog: true, ylog: true, xticks: [[1e-3, '10^{−3}'], [1e-2, '0.01'], [0.1, '0.1'], [1, '1']], yticks: [[1e-4, '10^{−4}'], [1e-2, '0.01'], [1, '1']], xlabel: 'wavenumber *k* (*h*/Mpc)', ylabel: 'transfer function *T*(*k*)' });
    const ks = logs(1e-3, 3, 400);
    const cdm = k => COS.transfer(k, 0.3, 0.7, 0.045);
    const bar = k => { const x = k * 150, env = cdm(k) * Math.exp(-Math.pow(k / 0.12, 1.4)); return x < 1.5 ? cdm(k) * Math.exp(-Math.pow(k / 0.12, 1.4)) : Math.max(1e-6, env * Math.abs(Math.cos((x - 1.5) * 0.9)) + env * 0.05); };
    const hdm = k => cdm(k) * Math.exp(-Math.pow(k / 0.09, 1.5));
    const mdm = k => cdm(k) * (0.3 + 0.7 * Math.exp(-Math.pow(k / 0.09, 1.5)));
    let s = g.frame() + g.curve(ks.map(k => [k, cdm(k)]), 's-acc thick') + g.curve(ks.map(k => [k, mdm(k)]), 's-amb thick dash') + g.curve(ks.map(k => [k, hdm(k)]), 's-pen thick') + g.curve(ks.map(k => [k, bar(k)]), 's-ink');
    s += legend(g.X(1.5e-3), g.Y(8e-3), [['cold dark matter', 's-acc thick'], ['mixed', 's-amb thick dash'], ['hot (neutrinos)', 's-pen thick'], ['baryons only', 's-ink']]);
    return svg(545, 328, s, 'Transfer functions of different matter types');
  },
};
