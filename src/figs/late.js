// Chapter 5 and 6 figures
const { T, L, C, E, R, P, A, QA, poly, head, svg, Plot, range, rng, gauss } = require('./lib.js');
const { box, legend, galaxy, blob, cloud, wave, star } = require('./common.js');
const PI = Math.PI;
const logs = (a, b, n) => range(Math.log10(a), Math.log10(b), n).map(v => 10 ** v);

module.exports = {
  parallax() {
    let s = C(90, 130, 22, 'f-amb') + E(90, 130, 34, 92, 's-mut dash') + C(90, 38, 8, 'f-acc') + C(90, 222, 8, 'f-acc');
    s += star(320, 130, 11, 'f-pen') + L(90, 38, 520, 211.6, 's-acc') + L(90, 222, 520, 48.4, 's-acc') + L(90, 130, 320, 130, 's-mut dash') + L(90, 38, 90, 222, 's-mut');
    const r = rng(51);
    for (let i = 0; i < 26; i++) s += star(545 + r() * 60, 20 + r() * 220, 2.5 + r() * 2, 'f-mut');
    s += P('M270 130A50 50 0 0 1 273.6 111.3', 's-pen thick') + T(258, 120, '*p*', 'tp big');
    s += T(90, 18, 'Earth, January', 'ta') + T(90, 248, 'Earth, July', 'ta') + T(98, 105, '1 au', 'tm', 'start') + T(205, 148, 'distance *d*', 'tm') + T(320, 108, 'nearby star', 'tp') + T(578, 14, 'distant stars', 'tm small');
    s += T(520, 235, 'seen in July', 'small', 'end') + T(520, 30, 'seen in January', 'small', 'end');
    return svg(620, 258, s, 'Parallax triangle from the Earth orbit to a nearby star');
  },
  ladder() {
    let s = '';
    const rungs = [['radar', 'Solar System, ≲ 10^{−3} pc'], ['trigonometric parallax', 'to ≈ 5–10 kpc'], ['main-sequence fitting', 'to a few 10 kpc'], ['RR Lyrae', 'to ≈ 1 Mpc'], ['Cepheids', 'to tens of Mpc with HST'], ['Type Ia supernovae', 'to *z* ≈ 2']];
    rungs.forEach(([name, reach], i) => {
      const x = 20 + i * 62, y = 262 - i * 50;
      s += box(x, y, 220, 40, [[name, 'tb'], [reach, 'tm small']], i === 5 ? 'f-ambsoft s-amb thick' : 'f-accsoft s-acc');
      if (i < 5) s += QA(x + 14, y - 1, x + 22, y - 30, x + 60, y - 30, 'mut');
    });
    s += T(470, 235, 'each step is calibrated', '', 'start') + T(470, 253, 'on the one below', '', 'start') + T(300, 318, 'longer reach upwards', 'tm', 'start') + A(284, 320, 284, 296, 'mut');
    return svg(640, 328, s, 'Distance ladder from radar to supernovae');
  },
  msfit() {
    const g = Plot({ x0: 62, y0: 14, w: 440, h: 270, xr: [0, 1.6], yr: [18, 0], xticks: [[0, 'blue'], [0.8, ''], [1.6, 'red']], yticks: [0, 4, 8, 12, 16], xlabel: 'colour (temperature)', ylabel: 'magnitude' });
    const ms = c => 1.5 + 6.2 * c - 0.6 * c * c * c * 0.3;
    // reversed magnitude axis: points are mapped directly
    const dots = (off, cls, seed) => { const r = rng(seed); let s = ''; for (let i = 0; i < 150; i++) { const c = 0.05 + r() * 1.45, m = ms(c) + off + gauss(r) * 0.35; if (m < 17.8 && m > 0.2) s += C(g.X(c), g.Y(m), 2.2, cls); } return s; };
    let s = g.frame() + dots(0, 'f-acc', 61) + dots(6, 'f-pen', 62);
    s += A(g.X(0.5), g.Y(ms(0.5)), g.X(0.5), g.Y(ms(0.5) + 6), 'ink', 'thick') + T(g.X(0.52), g.Y(7.6), 'Δ = difference of', 'tb', 'start') + T(g.X(0.52), g.Y(8.7), 'distance moduli', 'tb', 'start');
    s += T(g.X(1.0), g.Y(4.5), 'nearby cluster (known)', 'ta', 'start') + T(g.X(0.05), g.Y(15.5), 'distant cluster', 'tp', 'start');
    return svg(520, 328, s, 'Colour magnitude diagram of two main sequences offset vertically');
  },
  plrel() {
    const g = Plot({ x0: 66, y0: 14, w: 460, h: 260, xr: [0.3, 100], yr: [10, 3e4], xlog: true, ylog: true, xticks: [[0.5, '0.5'], [1, '1'], [10, '10'], [100, '100']], yticks: [[10, '10'], [100, '100'], [1000, '10^{3}'], [1e4, '10^{4}']], xlabel: 'pulsation period (days)', ylabel: 'luminosity (L_{⊙})' });
    let s = g.frame();
    const band = (fn, x1, x2, cls, line, seed) => { s += g.curve(logs(x1, x2, 20).map(p => [p, fn(p)]), line + ' thick'); const r = rng(seed); for (let i = 0; i < 40; i++) { const p = 10 ** (Math.log10(x1) + r() * Math.log10(x2 / x1)); s += C(g.X(p), g.Y(fn(p) * 10 ** (gauss(r) * 0.07)), 2, cls); } };
    band(p => 360 * Math.pow(p, 1.15), 1.2, 60, 'f-acc', 's-acc', 71);
    band(p => 110 * Math.pow(p, 0.95), 1.5, 40, 'f-amb', 's-amb', 72);
    band(() => 48, 0.35, 0.95, 'f-pen', 's-pen', 73);
    s += T(g.X(9), g.Y(11000), 'classical Cepheids (Type I)', 'ta', 'end') + T(g.X(14), g.Y(480), 'Type II (W Virginis)', 'ta2', 'start') + T(g.X(0.55), g.Y(25), 'RR Lyrae', 'tp');
    return svg(540, 318, s, 'Period luminosity relations');
  },
  h0hist() {
    const g = Plot({ x0: 62, y0: 14, w: 470, h: 260, xr: [1920, 2030], yr: [30, 800], ylog: true, xticks: [1930, 1950, 1970, 1990, 2010], yticks: [[50, '50'], [100, '100'], [200, '200'], [500, '500']], xlabel: 'year of publication', ylabel: '*H*_{0} (km/s/Mpc)' });
    let s = g.frame();
    const pt = (yr, v, lo, hi, cls = 'f-ink') => L(g.X(yr), g.Y(lo), g.X(yr), g.Y(hi), 's-mut thick') + C(g.X(yr), g.Y(v), 4, cls);
    s += pt(1927, 600, 575, 630) + pt(1929, 500, 465, 535) + pt(1952, 280, 250, 310) + pt(1956, 180, 160, 200) + pt(1958, 75, 50, 110);
    for (const y of [1972, 1978, 1985]) s += pt(y, 52, 46, 60, 'f-acc') + pt(y + 2, 98, 88, 108, 'f-amb');
    s += pt(2001, 72, 64, 80, 'f-pen') + pt(2018, 73.5, 71.8, 75.1, 'f-pen') + pt(2021, 73, 72, 74.1, 'f-pen') + pt(2018.5, 67.3, 66.8, 67.9, 'f-acc');
    s += T(g.X(1932), g.Y(600), 'Lemaître, Hubble', 'small', 'start') + T(g.X(1975), g.Y(135), 'two camps: ≈ 100 and ≈ 50', 'tm') + T(g.X(2029), g.Y(130), 'Cepheids ≈ 73', 'tp small', 'end') + T(g.X(2029), g.Y(40), 'CMB ≈ 67', 'ta small', 'end');
    return svg(548, 318, s, 'Published Hubble constant values over a century');
  },
  onion() {
    let s = '';
    const shells = [[130, 'f-mutsoft s-mut', 'H → He'], [108, 'f-accsoft s-acc', 'He → C, O'], [88, 'f-mutsoft s-mut', 'C → Ne, Mg'], [70, 'f-ambsoft s-amb', 'Ne → O, Mg'], [53, 'f-pensoft s-pen', 'O → Si, S'], [37, 'f-ambsoft s-amb', 'Si → Fe, Ni'], [21, 'f-pen', 'iron core']];
    shells.forEach(([r, cls]) => { s += C(160, 145, r, cls); });
    // leader start points chosen so that no two leaders cross
    const heights = [55, 82, 102, 122, 140, 156, 165];
    shells.forEach(([r, , label], i) => {
      const next = shells[i + 1] ? shells[i + 1][0] : 0, mid = (r + next) / 2, y = 38 + i * 36, py = heights[i];
      const px = 160 + Math.sqrt(Math.max(16, mid * mid - (py - 145) ** 2));
      s += L(px, py, 330, y, 's-mut') + C(px, py, 2.5, 'f-ink') + T(336, y + 4, label, i === 6 ? 'tp' : '', 'start');
    });
    s += T(160, 295, 'not to scale', 'tm small');
    return svg(470, 304, s, 'Concentric burning shells around an iron core');
  },
  snia() {
    let s = '';
    const stage = (x, title, sub, draw) => { s += draw(x) + T(x, 150, title, 'tb') + T(x, 167, sub, 'tm small'); };
    stage(70, 'binary', 'two stars', x => C(x - 28, 75, 22, 'f-ambsoft s-amb') + C(x + 30, 75, 14, 'f-ambsoft s-amb'));
    stage(200, 'white dwarf', 'one star finishes first', x => C(x - 20, 75, 5, 'f-ink') + C(x + 25, 75, 24, 'f-pensoft s-pen'));
    stage(340, 'accretion', 'mass flows over', x => C(x + 28, 75, 34, 'f-pensoft s-pen') + P(`M${x - 6} 75Q${x - 30} 100 ${x - 30} 80`, 's-pen thick') + E(x - 30, 75, 17, 7, 's-pen') + C(x - 30, 75, 5, 'f-ink'));
    stage(480, '≈ *M*_{Ch}', 'carbon ignites', x => C(x, 75, 12, 'f-amb') + C(x, 75, 22, 's-amb dash'));
    stage(595, 'explosion', 'no remnant', x => star(x, 75, 42, 'f-amb') + star(x, 75, 22, 'f-pen'));
    for (const x of [125, 262, 410, 528]) s += A(x, 75, x + 22, 75, 'acc');
    return svg(650, 178, s, 'Stages from a binary system to a Type Ia supernova');
  },
  lightcurve() {
    const lc = (t, st) => { const u = t / st; return -19.3 - 1.7 * (st - 1) + (u < 0 ? 0.0125 * u * u * 2 : u < 35 ? 3.1 * (u / 35) ** 1.5 : 3.1 + (u - 35) * 0.016); };
    let s = '';
    const panel = (x0, title, fn, ylabel) => {
      const g = Plot({ x0, y0: 34, w: 240, h: 220, xr: [-15, 60], yr: [-15.5, -20.2], xticks: [0, 20, 40, 60], yticks: x0 < 100 ? [-20, -19, -18, -17, -16] : [], xlabel: 'days from peak', ylabel });
      s += g.frame() + T(x0 + 120, 22, title, 'tb');
      for (const [st, cls] of [[1.2, 's-acc'], [1.0, 's-ink'], [0.8, 's-pen']]) s += poly(range(-15, 60, 100).map(t => fn(t, st)).filter(p => p[1] <= -15.5).map(p => [g.X(p[0]), g.Y(p[1])]), cls + ' thick');
    };
    panel(56, 'as observed', (t, st) => [t, lc(t, st)], 'absolute magnitude');
    panel(330, 'after stretch correction', (t, st) => [t / st, lc(t, st) + 1.7 * (st - 1)], '');
    s += legend(180, 56, [['broad', 's-acc thick'], ['typical', 's-ink thick'], ['narrow', 's-pen thick']], 16);
    return svg(590, 298, s, 'Light curves before and after stretch correction');
  },
  baoshell() {
    let s = '';
    const stage = (x, title, sub, rb, rg, rdm) => {
      s += blob(x, 105, rdm, 'f-ink', 4, 0.12);
      if (rg) s += C(x, 105, rg, 's-amb dash thick');
      if (rb) s += C(x, 105, rb, 's-pen xthick'); else s += blob(x, 105, 20, 'f-pen', 3, 0.35);
      s += T(x, 205, title, 'tb') + T(x, 222, sub, 'tm small');
    };
    stage(70, 'initial bump', 'everything together', 0, 0, 22); stage(210, 'sound wave', 'gas and light move out', 36, 36, 20);
    stage(370, 'recombination', 'baryon shell stops', 60, 78, 24); stage(540, 'later', 'gravity shares the pattern', 66, 0, 34);
    s += blob(540, 105, 78, 'f-ink', 6, 0.03);
    s += A(540, 105, 540 + 66 * 0.707, 105 - 66 * 0.707, 'ink') + T(600, 40, '≈ 150 Mpc', 'tb');
    s += legend(20, 244, [['baryons', 's-pen thick']]) + legend(150, 244, [['photons', 's-amb dash thick']]) + legend(280, 244, [['dark matter (shading)', 's-mut thick']]);
    return svg(650, 252, s, 'Evolution of a spherical sound wave leaving a baryon shell');
  },
  bbn() {
    let s = '';
    const eta = logs(1, 10, 60);
    const strip = (y0, h, yr, fn, cls, label, ticks) => {
      const g = Plot({ x0: 82, y0, w: 440, h, xr: [1, 10], yr, xlog: true, ylog: true, xticks: [], yticks: ticks });
      s += g.frame() + R(g.X(5.9), y0, g.X(6.3) - g.X(5.9), h, 'f-ambsoft') + g.curve(eta.map(e => [e, fn(e)]), cls + ' thick') + T(g.x0 + 8, y0 + h - 8, label, 'tb', 'start');
      return g;
    };
    strip(14, 62, [0.2, 0.28], e => 0.247 + 0.0105 * Math.log(e / 6), 's-acc', '^{4}He mass fraction', [[0.22, '0.22'], [0.26, '0.26']]);
    strip(86, 92, [5e-6, 6e-4], e => 2.55e-5 * Math.pow(e / 6, -1.6), 's-pen', 'D/H', [[1e-5, '10^{−5}'], [1e-4, '10^{−4}']]);
    const li = strip(188, 82, [8e-11, 2e-9], e => 1.1e-10 * Math.pow(e / 2.6, -2.2) + 4.7e-10 * Math.pow(e / 6, 2) , 's-amb', '^{7}Li/H', [[1e-10, '10^{−10}'], [1e-9, '10^{−9}']]);
    s += R(li.X(1), li.Y(1.9e-10), li.X(10) - li.X(1), li.Y(1.3e-10) - li.Y(1.9e-10), 'f-pensoft', 0, 'opacity="0.7"') + T(li.X(9.8), li.Y(1.05e-10), 'observed lithium', 'tp small', 'end');
    for (const v of [1, 2, 5, 10]) s += T(li.X(v), 288, String(v), 'tm');
    s += T(302, 306, 'baryon-to-photon ratio η × 10^{10}') + T(li.X(6.1), 10, 'CMB value', 'ta2 small');
    return svg(540, 314, s, 'Light element abundances against the baryon to photon ratio');
  },
  hyperfine() {
    let s = '';
    const atom = (x, same, title, sub) => {
      s += C(x, 90, 46, 's-mut dash') + C(x, 90, 12, 'f-pen') + C(x + 46, 90, 7, 'f-acc');
      s += A(x, 106, x, 66, 'ink', 'thick') + A(x + 46, same ? 112 : 66, x + 46, same ? 68 : 114, 'ink', 'thick');
      s += T(x, 164, title, 'tb') + T(x, 182, sub, 'tm small');
    };
    atom(100, true, 'spins parallel', 'slightly higher energy'); atom(420, false, 'spins antiparallel', 'ground level');
    s += wave(190, 90, 320, 90, 's-amb', 12, 40) + head(300, 90, 325, 90, 'amb') + T(255, 55, 'photon', 'ta2') + T(255, 132, 'λ = 21.1 cm', 'tb') + T(255, 150, '1420 MHz', 'tm');
    s += T(100, 30, 'proton + electron', 'small');
    return svg(520, 190, s, 'Hydrogen spin flip emitting a 21 centimetre photon');
  },
  lyaforest() {
    let s = star(560, 45, 16, 'f-amb') + T(560, 18, 'quasar', 'tb') + galaxy(40, 45, 16) + T(40, 18, 'telescope', 'tb') + L(60, 45, 540, 45, 's-amb dash');
    const clouds = [[150, 0.35], [230, 0.7], [285, 0.45], [375, 0.8], [455, 0.55]];
    for (const [x, d] of clouds) s += E(x, 45, 14, 20, 'f-accsoft s-acc');
    const g = Plot({ x0: 50, y0: 100, w: 520, h: 150, xr: [0, 100], yr: [0, 1.15], xticks: [], yticks: [[0, '0'], [1, '']], xlabel: 'observed wavelength →', ylabel: 'flux' });
    const lines = clouds.map(([x, d], i) => [8 + i * 13 + (i === 2 ? -3 : 0), d]);
    const f = x => { let v = 0.62; v += 0.5 * Math.exp(-((x - 80) ** 2) / 6) + (x > 82 ? 0.03 : 0); for (const [m, d] of lines) v *= 1 - d * Math.exp(-((x - m) ** 2) / 0.9); return v; };
    s += g.frame() + g.curve(range(0, 100, 700).map(x => [x, f(x)]), 's-ink');
    s += T(g.X(84), g.Y(1.04), 'Lyman α emission', 'ta2 small', 'start') + T(g.X(30), g.Y(0.9), 'forest: one line per cloud', 'ta') + T(g.X(30), g.Y(0.08), 'bluer = nearer cloud', 'tm small');
    return svg(590, 292, s, 'Quasar light passing through gas clouds and the resulting spectrum');
  },
  phasespace() {
    const g = Plot({ x0: 70, y0: 14, w: 450, h: 280, xr: [0.1, 1e6], yr: [1e3, 3e8], xlog: true, ylog: true, xticks: [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100'], [1e3, '10^{3}'], [1e4, '10^{4}'], [1e6, '10^{6}']], yticks: [[1e3, '10^{3}'], [1e4, '10^{4}'], [1e5, '10^{5}'], [1e6, '10^{6}'], [1e7, '10^{7}'], [1e8, '10^{8}']], xlabel: 'density / mean density', ylabel: 'temperature (K)' });
    let s = g.frame();
    const area = (lx, ly, rx, ry, rot, cls, n, dot, seed) => {
      const cx = g.X(10 ** lx), cy = g.Y(10 ** ly), w = g.X(10 ** (lx + rx)) - cx, h = cy - g.Y(10 ** (ly + ry));
      const r = rng(seed);
      let o = '';
      for (let i = 0; i < n; i++) { const u = gauss(r) * w * 0.45, v = gauss(r) * h * 0.45, c = Math.cos(rot), q = Math.sin(rot); o += C(Math.max(g.x0 + 2, Math.min(g.x0 + g.w - 2, cx + u * c - v * q)), Math.max(g.y0 + 2, Math.min(g.y0 + g.h - 2, cy + u * q + v * c)), 1.6, dot); }
      return o;
    };
    s += area(0.4, 3.9, 1.1, 0.35, -0.42, '', 300, 'f-acc', 81) + area(0.8, 5.9, 1.0, 0.8, 0, '', 260, 'f-amb', 82) + area(1.9, 5.1, 0.7, 0.5, 0, '', 150, 'f-ink', 83) + area(3.4, 7.4, 0.7, 0.45, 0, '', 200, 'f-pen', 84) + area(4.2, 4.1, 0.8, 0.15, 0.2, '', 120, 'f-mut', 85);
    s += T(g.X(1.5), g.Y(2e3), 'diffuse cool gas (Lyα forest)', 'ta', 'start') + T(g.X(0.15), g.Y(3e6), 'WHIM', 'ta2 big', 'start') + T(g.X(300), g.Y(4e4), 'around galaxies (CGM)', 'tb small', 'start') + T(g.X(3e3), g.Y(1.4e8), 'clusters', 'tp') + T(g.X(3e4), g.Y(4e3), 'cold dense clouds', 'tm small');
    return svg(535, 340, s, 'Phase diagram of intergalactic and circumgalactic gas');
  },
  filament() {
    let s = P('M150 105C230 135 300 150 400 150L400 180C300 190 210 170 120 150Z', 'f-pensoft') + blob(130, 120, 78, 'f-pen', 6, 0.16) + blob(440, 165, 62, 'f-pen', 6, 0.16);
    const r = rng(91);
    for (let i = 0; i < 55; i++) { const t = r(), x = 130 + 310 * t + gauss(r) * 14, y = 120 + 45 * t + gauss(r) * 15; s += galaxy(x, y, 3 + r() * 3, r() * 90); }
    s += T(130, 30, 'cluster', 'tb') + T(440, 88, 'cluster', 'tb') + T(285, 215, 'filament: faint, soft X-rays; a chain of galaxies', 'tm') + L(285, 200, 285, 175, 's-mut');
    return svg(560, 228, s, 'Two clusters joined by a filament of gas and galaxies');
  },
  absorption() {
    let s = star(40, 55, 16, 'f-amb') + T(40, 22, 'blazar', 'tb') + L(58, 55, 520, 55, 's-acc thick') + head(480, 55, 522, 55, 'acc');
    s += E(210, 55, 26, 36, 'f-pensoft s-pen') + E(360, 55, 18, 28, 'f-ambsoft s-amb') + T(210, 112, 'WHIM filament, *z*_{1}', 'tp') + T(360, 112, 'Milky Way halo, *z* = 0', 'ta2');
    s += R(525, 38, 46, 34, 'f-mutsoft s-ink', 5) + T(548, 22, 'telescope', 'tb');
    const g = Plot({ x0: 50, y0: 130, w: 520, h: 120, xr: [20, 23.5], yr: [0, 1.2], xticks: [20, 21, 22, 23], yticks: [], xlabel: 'wavelength (Å)', ylabel: 'flux' });
    const z = 0.03, l0 = 21.6;
    const f = x => 0.9 * (1 - 0.35 * Math.exp(-((x - l0) ** 2) / 0.0012)) * (1 - 0.55 * Math.exp(-((x - l0 * (1 + z)) ** 2) / 0.0012));
    s += g.frame() + g.curve(range(20, 23.5, 600).map(x => [x, f(x)]), 's-ink') + T(g.X(21.6), g.Y(0.4), 'O VII, *z* = 0', 'ta2 small') + T(g.X(22.25), g.Y(0.24), 'O VII, *z* = 0.03', 'tp small');
    return svg(590, 292, s, 'Absorption lines imprinted on a blazar spectrum');
  },
  stacking() {
    let s = '';
    const panel = (x, halos, bridge, title) => {
      s += R(x, 30, 160, 120, 's-axis', 6);
      if (bridge) s += E(x + 80, 90, 46, bridge === 2 ? 20 : 13, 'f-amb', `opacity="${bridge === 2 ? 0.65 : 0.4}"`);
      if (halos) s += blob(x + 45, 90, 30, 'f-pen', 5, 0.25) + blob(x + 115, 90, 30, 'f-pen', 5, 0.25);
      s += T(x + 80, 20, title, 'tb');
    };
    panel(10, true, 1, 'stack of many pairs'); panel(220, true, 0, 'model: two haloes'); panel(430, false, 2, 'difference');
    s += T(195, 96, '−', 'big tb') + T(405, 96, '=', 'big tb') + T(300, 180, 'a single pair is far too faint; the average of very many pairs is not', 'tm');
    return svg(600, 190, s, 'Subtracting halo models from a stacked image leaves a filament');
  },
  census() {
    const g = Plot({ x0: 200, y0: 12, w: 350, h: 250, xr: [0, 45], yr: [0, 7], xticks: [0, 10, 20, 30, 40], yticks: [], xlabel: 'share of all baryons (%)' });
    let s = g.frame();
    const rows = [['stars', 7, 2, 'f-amb'], ['cold gas', 1.7, 0.4, 'f-acc'], ['hot galaxy haloes', 5, 3, 'f-amb'], ['hot cluster gas', 4, 1.5, 'f-pen'], ['Lyman-α forest', 28, 11, 'f-acc'], ['warm WHIM', 15, null, 'f-ambsoft s-amb'], ['hot WHIM', null, null, 'f-pensoft s-pen']];
    rows.forEach(([name, v, err, cls], i) => {
      const y = 22 + i * 35;
      s += T(192, y + 13, name, '', 'end');
      if (v !== null) s += R(g.X(0), y, g.X(v) - g.X(0), 18, cls);
      if (err) s += L(g.X(v - err), y + 9, g.X(v + err), y + 9, 's-ink thick');
      if (name === 'warm WHIM') s += L(g.X(11), y + 9, g.X(23), y + 9, 's-ink thick');
      if (v === null) s += R(g.X(9), y, g.X(40) - g.X(9), 18, cls + ' dash') + T(g.X(24.5), y + 13, 'between 9 and 40', 'small');
    });
    return svg(565, 308, s, 'Bar chart of the baryon census');
  },
  microcal() {
    let s = wave(10, 55, 90, 55, 's-amb', 7, 14) + head(70, 55, 96, 55, 'amb') + T(45, 35, 'X-ray photon', 'ta2 small');
    s += R(100, 30, 90, 50, 'f-mutsoft s-ink thick', 4) + T(145, 60, 'absorber', 'tb') + R(115, 84, 60, 28, 'f-accsoft s-acc thick', 3) + T(145, 103, 'TES', 'ta') + L(145, 112, 145, 160, 's-mut dash') + R(90, 160, 110, 40, 'f-accsoft s-acc', 6) + T(145, 185, 'bath, 50 mK');
    s += T(154, 140, 'weak link', 'tm small', 'start');
    const g = Plot({ x0: 280, y0: 24, w: 250, h: 150, xr: [0, 10], yr: [0, 1.15], xticks: [], yticks: [], xlabel: 'time', ylabel: '' });
    s += g.frame() + T(268, 99, 'temperature', '', 'middle', 'transform="rotate(-90 268 99)"');
    s += g.curve(range(0, 10, 200).map(t => [t, t < 1.5 ? 0.08 : 0.08 + 0.9 * Math.exp(-(t - 1.5) / 2.2) * (1 - Math.exp(-(t - 1.5) / 0.12))]), 's-pen thick');
    s += A(g.X(1), g.Y(0.1), g.X(1), g.Y(0.92), 'ink') + T(g.X(2.9), g.Y(0.98), 'Δ*T* = *E*_{γ} / *C*', 'tb', 'start') + T(g.X(5.5), g.Y(0.45), 'cools back', 'tm small', 'start');
    return svg(545, 215, s, 'Micro-calorimeter schematic and temperature pulse');
  },
};
