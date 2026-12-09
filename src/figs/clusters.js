// Chapter 3 figures
const { T, L, C, E, R, P, A, QA, poly, svg, Plot, range, rng, gauss } = require('./lib.js');
const { box, legend, galaxy, blob, cloud } = require('./common.js');
const COS = require('./cosmo.js');
const PI = Math.PI;
const logs = (a, b, n) => range(Math.log10(a), Math.log10(b), n).map(v => 10 ** v);

module.exports = {
  cluster() {
    let s = E(200, 150, 185, 135, 'f-mutsoft s-mut dash') + blob(200, 150, 105, 'f-pen', 5, 0.14);
    const r = rng(23);
    for (let i = 0; i < 34; i++) s += galaxy(200 + gauss(r) * 55, 150 + gauss(r) * 40, 4 + r() * 5, r() * 180 - 90);
    s += galaxy(200, 150, 15, 10);
    s += P('M138 58 Q196 30 258 56', 's-acc thick') + P('M150 245 Q200 262 246 248', 's-acc');
    const key = (y, x, text, sub, cls) => L(x, y, 430, y - 4, 's-mut') + T(436, y, text, cls, 'start') + T(436, y + 16, sub, 'tm small', 'start');
    s += key(52, 250, 'lensed arc', 'a background galaxy', 'ta') + key(110, 238, 'galaxies', 'a few per cent of the mass', 'ta2') + key(165, 280, 'hot gas, 10^{7}–10^{8} K', 'seen in X-rays and SZ', 'tp') + key(235, 360, 'dark matter halo', 'most of the mass', 'tb');
    return svg(610, 295, s, 'Galaxy cluster with galaxies, hot gas, dark matter halo and a lensed arc');
  },
  brems() {
    const g = Plot({ x0: 62, y0: 14, w: 465, h: 270, xr: [0.3, 12], yr: [1e-3, 3], xlog: true, ylog: true, xticks: [[0.5, '0.5'], [1, '1'], [2, '2'], [5, '5'], [10, '10']], yticks: [[1e-3, '10^{−3}'], [1e-2, '0.01'], [0.1, '0.1'], [1, '1']], xlabel: 'photon energy (keV)', ylabel: 'emissivity (arbitrary)' });
    const es = logs(0.3, 12, 120);
    let s = g.frame();
    const set = [[1, 's-pen thick', 1], [3, 's-amb thick', 1], [8, 's-acc thick', 1]];
    for (const [kT, cls] of set) s += g.curve(es.map(E0 => [E0, Math.pow(kT, -0.5) * Math.exp(-E0 / kT)]), cls);
    for (const [E0, name] of [[0.65, 'O'], [1.02, 'Ne, Fe L'], [2.0, 'Si'], [6.7, 'Fe K']]) s += L(g.X(E0), g.Y(1.1), g.X(E0), g.Y(2.2), 's-ink thick') + T(g.X(E0), g.Y(2.45), name, 'small');
    s += legend(g.X(0.4), g.Y(0.015), set.map(([kT, cls]) => ['*k*_{B}*T* = ' + kT + ' keV', cls]));
    return svg(540, 328, s, 'Thermal bremsstrahlung spectra for three temperatures with emission line positions');
  },
  clustermass() {
    let s = '';
    const parts = [[0.84, 'f-accsoft s-acc', 'dark matter', '≈ 80–85 %'], [0.13, 'f-ambsoft s-amb', 'hot gas', '≈ 10–15 %'], [0.03, 'f-pen', 'stars', 'a few %']];
    let x = 20;
    for (const [f, cls] of parts) { s += R(x, 40, f * 540, 60, cls); x += f * 540; }
    s += T(247, 66, 'dark matter', 'tb') + T(247, 84, '≈ 80–85 %') + T(509, 66, 'hot gas', 'tb') + T(509, 84, '10–15 %', 'small') + L(552, 40, 552, 24, 's-pen') + T(558, 20, 'stars, a few %', 'tp small', 'end');
    s += P('M474 108 v12 h86 v-12', 's-ink') + T(517, 138, 'baryons', 'tb') + T(290, 138, 'total mass of a massive cluster: about 10^{14}–10^{15} M_{⊙}', 'tm', 'middle');
    return svg(580, 150, s, 'Mass budget bar of a cluster');
  },
  bullet() {
    let s = blob(130, 105, 70, 'f-acc', 5, 0.14) + blob(450, 105, 55, 'f-acc', 5, 0.14);
    s += P('M215 105 C240 55 290 50 300 105 C290 160 240 155 215 105Z', 'f-pensoft s-pen thick');
    s += P('M380 105 C362 80 340 72 322 105 C340 138 362 130 380 105Z', 'f-pensoft s-pen thick') + P('M388 74 Q400 105 388 136', 's-pen thick');
    const r = rng(31);
    for (let i = 0; i < 26; i++) s += galaxy(130 + gauss(r) * 26, 105 + gauss(r) * 24, 4 + r() * 3, r() * 90);
    for (let i = 0; i < 12; i++) s += galaxy(450 + gauss(r) * 18, 105 + gauss(r) * 16, 4 + r() * 3, r() * 90);
    s += A(105, 190, 55, 190, 'ink') + A(465, 190, 525, 190, 'ink');
    s += T(130, 28, 'galaxies + lensing mass', 'ta') + T(450, 28, 'galaxies + lensing mass', 'ta') + T(300, 190, 'X-ray gas, slowed by ram pressure', 'tp') + T(300, 215, 'most baryons are in the gas, yet most mass is not there', 'tm small');
    return svg(580, 222, s, 'Merging clusters with mass peaks separated from the gas');
  },
  cuspcore() {
    const g = Plot({ x0: 66, y0: 14, w: 450, h: 250, xr: [0.005, 5], yr: [1e-3, 1e3], xlog: true, ylog: true, xticks: [[0.01, '0.01'], [0.1, '0.1'], [1, '1']], yticks: [[1e-2, '0.01'], [1, '1'], [100, '100']], xlabel: 'radius / scale radius', ylabel: 'density (arbitrary)' });
    const xs = logs(0.005, 5, 100);
    let s = g.frame() + g.curve(xs.map(x => [x, 1 / (x * (1 + x) ** 2)]), 's-acc thick') + g.curve(xs.map(x => [x, 6 / ((1 + x / 0.15) * (1 + (x / 0.55) ** 2))]), 's-amb thick');
    s += legend(g.X(0.4), g.Y(300), [['cusp: ρ ∝ 1/*r* inside (NFW)', 's-acc thick'], ['core: much flatter centre', 's-amb thick']]);
    s += T(g.X(0.02), g.Y(0.01), 'predicted by cold dark matter', 'ta small', 'start') + T(g.X(0.02), g.Y(0.003), 'a core would hint at self-interaction or feedback', 'ta2 small', 'start');
    return svg(530, 310, s, 'Density profiles with a central cusp and with a core');
  },
  line() {
    let s = '';
    const cont = E0 => 1.9 * Math.exp(-(E0 - 2.8) / 2.2);
    const gau = (E0, m, sig) => Math.exp(-((E0 - m) ** 2) / (2 * sig * sig));
    const known = [[3.12, 0.35], [3.31, 0.2], [3.9, 0.45]];
    const panel = (x0, sig, title) => {
      const g = Plot({ x0, y0: 34, w: 240, h: 200, xr: [3, 4.1], yr: [0.8, 2.4], xticks: [3, 3.5, 4], yticks: [], xlabel: 'energy (keV)', ylabel: x0 < 100 ? 'counts' : '' });
      const area = 0.1 / sig;
      const f = E0 => cont(E0) + known.reduce((a, [m, h]) => a + h * 0.018 / sig * gau(E0, m, sig), 0) + 0.14 * 0.018 / sig * gau(E0, 3.55, sig);
      s += g.frame() + g.curve(range(3, 4.1, 600).map(E0 => [E0, f(E0)]), 's-acc thick') + g.curve(range(3, 4.1, 50).map(E0 => [E0, cont(E0)]), 's-mut dash') + T(x0 + 120, 22, title, 'tb');
      s += A(g.X(3.55), g.Y(2.2), g.X(3.55), g.Y(cont(3.55) + 0.14 * 0.018 / sig + 0.07), 'pen') + T(g.X(3.55), g.Y(2.26), '3.5 keV?', 'tp small');
    };
    panel(36, 0.05, 'CCD, width about 120 eV'); panel(322, 0.004, 'calorimeter, width about 10 eV');
    return svg(580, 278, s, 'A weak line seen with low and high spectral resolution');
  },
  fgasz() {
    const g = Plot({ x0: 62, y0: 14, w: 460, h: 250, xr: [0, 1.2], yr: [0.05, 0.14], xticks: [0, 0.3, 0.6, 0.9, 1.2], yticks: [0.06, 0.08, 0.1, 0.12, 0.14], xlabel: 'redshift *z*', ylabel: 'inferred gas fraction' });
    const zs = range(0.02, 1.2, 40);
    const ratio = z => Math.pow(COS.distances(z, { Om: 1, Ode: 0 }).da / COS.distances(z, { Om: 0.3, Ode: 0.7 }).da, 1.5);
    let s = g.frame() + g.curve(zs.map(z => [z, 0.11]), 's-acc thick') + g.curve(zs.map(z => [z, 0.11 * ratio(z)]), 's-pen thick');
    s += T(g.X(0.65), g.Y(0.116), 'analysed with the true model: constant', 'ta') + T(g.X(0.62), g.Y(0.069), 'same data analysed assuming Ω_{m} = 1', 'tp');
    return svg(540, 308, s, 'Gas fraction appears to change with redshift if the wrong cosmology is assumed');
  },
  webevolve() {
    let s = '';
    const panel = (x, y, n, seed) => {
      s += R(x, y, 150, 105, 's-axis', 5);
      const r = rng(seed);
      for (let i = 0; i < 200; i++) s += C(x + 4 + r() * 142, y + 4 + r() * 97, 0.9, 'f-mut');
      const g = rng(99);
      for (let i = 0; i < n; i++) { const px = x + 18 + g() * 114, py = y + 16 + g() * 73; s += blob(px, py, 13, 'f-pen', 3, 0.28) + C(px, py, 3, 'f-pen'); }
    };
    panel(130, 30, 9, 3); panel(300, 30, 8, 4); panel(130, 150, 9, 5); panel(300, 150, 1, 6);
    s += T(205, 20, 'today', 'tb') + T(375, 20, 'redshift ≈ 0.6', 'tb') + T(120, 80, 'low density', 'tb', 'end') + T(120, 98, 'Ω_{m} ≈ 0.3', 'tm', 'end') + T(120, 200, 'high density', 'tb', 'end') + T(120, 218, 'Ω_{m} = 1', 'tm', 'end');
    s += T(290, 275, 'red patches: massive clusters (illustration)', 'tm small');
    return svg(470, 282, s, 'Number of clusters today and in the past for low and high matter density');
  },
  omz() {
    const g = Plot({ x0: 60, y0: 14, w: 470, h: 260, xr: [0.1, 1e5], yr: [0, 1.05], xlog: true, xticks: [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100'], [1000, '10^{3}'], [1e4, '10^{4}'], [1e5, '10^{5}']], yticks: [0, 0.5, 1], xlabel: 'redshift *z*', ylabel: 'share of the total density' });
    const zs = logs(0.1, 1e5, 160);
    let s = g.frame();
    const draw = (Om, Ode, style) => {
      const p = COS.full({ Om, Ode: Ode - 8.4e-5, Or: 8.4e-5 });
      const part = (z, v) => v / COS.E(z, p) ** 2;
      s += g.curve(zs.map(z => [z, part(z, Om * (1 + z) ** 3)]), 's-amb ' + style) + g.curve(zs.map(z => [z, part(z, p.Ode)]), 's-acc ' + style) + g.curve(zs.map(z => [z, part(z, 8.4e-5 * (1 + z) ** 4)]), 's-pen ' + style);
    };
    draw(0.3, 0.7, 'thick'); draw(0.3, 0, 'dash');
    s += T(g.X(45), g.Y(0.93), 'matter: fastest growth', 'ta2') + T(g.X(0.14), g.Y(0.75), 'Λ', 'ta big', 'start') + T(g.X(3e4), g.Y(0.9), 'radiation', 'tp');
    s += T(g.X(20), g.Y(0.5), 'solid: (0.3, 0.7)', 'small', 'start') + T(g.X(20), g.Y(0.41), 'dashed: (0.3, 0), open', 'small', 'start');
    return svg(545, 318, s, 'Matter, dark energy and radiation shares against redshift');
  },
  massfnw() {
    let s = '';
    const ms = logs(1e14, 2e15, 24);
    const panel = (x0, z, title) => {
      const g = Plot({ x0, y0: 34, w: 240, h: 230, xr: [1e14, 2e15], yr: [1e-9, 1e-4], xlog: true, ylog: true, xticks: [[1e14, '10^{14}'], [1e15, '10^{15}']], yticks: x0 < 100 ? [[1e-9, '10^{−9}'], [1e-7, '10^{−7}'], [1e-5, '10^{−5}']] : [], xlabel: '*M* (*h*^{−1} M_{⊙})' });
      s += g.frame() + T(x0 + 120, 22, title, 'tb');
      for (const [w0, cls] of [[-1, 's-ink thick'], [-0.5, 's-pen dash'], [-1.25, 's-acc dot']]) { const m = COS.massFunction({ Om: 0.3, s8: 0.8, w0, z }); s += g.curve(ms.map(M => [M, m.dndlnM(M)]), cls); }
      return g;
    };
    const a = panel(62, 0.05, '*z* = 0.05'); panel(330, 0.6, '*z* = 0.6');
    s += legend(a.X(1.15e14), a.Y(4e-8), [['*w* = −1', 's-ink thick'], ['*w* = −0.5', 's-pen dash'], ['*w* = −1.25', 's-acc dot']], 17);
    return svg(590, 308, s, 'Mass functions for three equations of state at two redshifts');
  },
  bias() {
    const xs = range(0, 100, 500);
    const r = rng(77);
    const waves = Array.from({ length: 14 }, () => [0.05 + r() * 1.4, r() * 2 * PI, 0.25 + r() * 0.3]);
    const d = x => waves.reduce((a, [k, ph, am]) => a + am * Math.sin(k * x + ph), 0) + 0.9 * Math.exp(-((x - 30) ** 2) / 90) + 0.8 * Math.exp(-((x - 74) ** 2) / 70) - 0.35;
    const g = Plot({ x0: 50, y0: 14, w: 500, h: 220, xr: [0, 100], yr: [-3, 4], xticks: [], yticks: [[0, '0']], xlabel: 'position', ylabel: 'density contrast' });
    const th = 1.55;
    let s = g.frame() + g.curve(xs.map(x => [x, d(x)]), 's-acc') + L(g.X(0), g.Y(th), g.X(100), g.Y(th), 's-pen dash') + T(g.X(50), g.Y(2.9), 'dashed line: threshold for a cluster', 'tp small');
    for (let i = 2; i < xs.length - 2; i++) if (d(xs[i]) > th && d(xs[i]) >= d(xs[i - 1]) && d(xs[i]) > d(xs[i + 1])) s += C(g.X(xs[i]), g.Y(d(xs[i])) - 8, 5, 'f-amb');
    s += T(g.X(50), g.Y(3.5), 'peaks above the threshold bunch where long waves are high', 'tm');
    return svg(565, 275, s, 'Rare high peaks cluster on top of long wavelength density waves');
  },
  grasp() {
    let s = '';
    const sky = (x, fov, title, sub) => {
      s += R(x, 40, 200, 160, 's-axis', 6) + T(x + 100, 26, title, 'tb') + T(x + 100, 220, sub, 'tm');
      const r = rng(2);
      for (let i = 0; i < 70; i++) s += C(x + 6 + r() * 188, 46 + r() * 148, 1.4, 'f-ink');
      const nx = Math.floor(200 / fov), ny = Math.floor(160 / fov), off = fov > 40 ? (200 - nx * fov) / 2 : 0;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i + j * Math.floor(200 / fov)) < (fov > 40 ? 99 : 7)) s += C(x + off + fov / 2 + i * fov, 40 + fov / 2 + j * fov, fov / 2 - 1, 'f-accsoft s-acc', 'opacity="0.75"');
    };
    sky(20, 22, 'small field of view', 'same time: a small patch'); sky(270, 52, 'large field of view', 'same time: far more sky');
    s += T(245, 245, 'grasp = effective area × field of view', 'tb');
    return svg(490, 255, s, 'A wide field of view covers more sky per observation');
  },
};
