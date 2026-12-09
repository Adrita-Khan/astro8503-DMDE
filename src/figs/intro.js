// Chapter 1 figures
const { T, L, C, E, R, P, A, QA, poly, svg, Plot, range, rng, gauss } = require('./lib.js');
const { box, legend, galaxy, blob, cloud } = require('./common.js');
const COS = require('./cosmo.js');
const PI = Math.PI;

module.exports = {
  hubble1929() {
    const g = Plot({ x0: 64, y0: 14, w: 470, h: 260, xr: [0, 2.2], yr: [-300, 1200], xticks: [0, 0.5, 1, 1.5, 2], yticks: [0, 500, 1000], xlabel: 'distance (Mpc, as estimated in 1929)', ylabel: 'velocity (km/s)' });
    let s = g.frame() + g.curve([[0, 0], [2.2, 1100]], 's-acc thick');
    const r = rng(5);
    for (let i = 0; i < 24; i++) { const d = i < 8 ? 0.03 + i * 0.07 : 0.5 + (i - 8) * 0.1; s += C(g.X(d), g.Y(Math.max(-250, 500 * d + gauss(r) * 160)), 4, 'f-amb'); }
    s += T(g.X(1.35), g.Y(970), 'slope = *H*_{0} ≈ 500 km/s/Mpc', 'ta', 'end') + T(g.X(1.6), g.Y(100), 'illustrative points', 'tm small');
    return svg(550, 320, s, 'Velocity against distance with large scatter and a rising straight line');
  },
  timeline() {
    const stops = [[40, 'inflation', '≲10^{−32} s'], [135, 'nuclei', '3 min'], [232, 'CMB released', '380 000 yr'], [335, 'dark ages', ''], [430, 'first stars', '~10^{8} yr'], [525, 'galaxies, clusters', '~10^{9} yr'], [635, 'today', '13.8 × 10^{9} yr']];
    // opening cone: width grows quickly, then steadily, then faster again
    const half = x => (x < 40 ? 4 : 18 + 40 * Math.pow((x - 40) / 600, 0.6) + 4 * Math.pow((x - 40) / 600, 4));
    const xs = range(24, 650, 90);
    let s = poly(xs.map(x => [x, 110 - half(x)]).concat(xs.slice().reverse().map(x => [x, 110 + half(x)])), 'f-accsoft s-acc', true);
    const r = rng(4);
    s += R(228, 110 - half(232), 8, 2 * half(232), 'f-amb');
    for (let i = 0; i < 60; i++) { const x = 420 + r() * 225; s += C(x, 110 + (r() * 2 - 1) * half(x) * 0.85, 1.6 + r() * 1.6, 'f-ink'); }
    stops.forEach(([x, name, when], i) => {
      const up = i % 2 === 0, y = up ? 26 : 200;
      if (up ? 110 - half(x) - 2 > 47 : 110 + half(x) + 2 < 184) s += L(x, up ? 46 : 110 + half(x) + 2, x, up ? 110 - half(x) - 2 : 186, 's-mut dash');
      s += T(x, y, name, 'tb') + T(x, y + 15, when, 'tm small');
    });
    s += A(250, 232, 450, 232, 'ink') + T(350, 250, 'time (not to scale)', 'tm');
    return svg(690, 258, s, 'Timeline from inflation to the present day');
  },
  cosmicweb() {
    let s = '';
    const panel = (x0, clump, title) => {
      const r = rng(11), nodes = [[45, 40], [150, 30], [95, 95], [40, 150], [160, 140]];
      const links = [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1], [3, 4], [1, 4]];
      s += R(x0, 10, 195, 180, 's-axis', 6);
      for (let i = 0; i < 520; i++) {
        let x = 8 + r() * 180, y = 8 + r() * 165;
        const [a, b] = links[Math.floor(r() * links.length)], t = r(), atNode = r() < 0.35;
        const tx = atNode ? nodes[a][0] + gauss(r) * 6 : nodes[a][0] + (nodes[b][0] - nodes[a][0]) * t + gauss(r) * 3.5;
        const ty = atNode ? nodes[a][1] + gauss(r) * 6 : nodes[a][1] + (nodes[b][1] - nodes[a][1]) * t + gauss(r) * 3.5;
        x += (tx - x) * clump; y += (ty - y) * clump;
        s += C(x0 + Math.max(4, Math.min(190, x)), 10 + Math.max(4, Math.min(175, y)), 1.5, 'f-ink');
      }
      s += T(x0 + 97, 210, title);
    };
    panel(5, 0, 'early: nearly uniform'); panel(225, 0.55, 'later: structures grow'); panel(445, 0.95, 'today: web and voids');
    s += A(203, 100, 222, 100, 'acc') + A(423, 100, 442, 100, 'acc');
    return svg(645, 220, s, 'Three stages of matter clustering into a cosmic web');
  },
  rotation() {
    const g = Plot({ x0: 60, y0: 14, w: 480, h: 270, xr: [0, 40], yr: [0, 260], xticks: [0, 10, 20, 30, 40], yticks: [0, 50, 100, 150, 200, 250], xlabel: 'radius (kpc)', ylabel: 'rotation speed (km/s)' });
    const disk = x => 190 * (x / 6) / Math.pow(1 + (x / 6) ** 2.4, 0.625) * 1.25;
    const halo = x => 200 * Math.sqrt(Math.max(0, 1 - (7 / x) * Math.atan(x / 7)));
    const xs = range(0.1, 40, 160);
    let s = g.frame() + g.curve(xs.map(x => [x, disk(x)]), 's-amb thick dash') + g.curve(xs.map(x => [x, halo(x)]), 's-acc thick dash') + g.curve(xs.map(x => [x, Math.hypot(disk(x), halo(x))]), 's-ink thick');
    const r = rng(3);
    for (let x = 3; x < 38; x += 2.7) s += C(g.X(x), g.Y(Math.hypot(disk(x), halo(x)) + gauss(r) * 5), 3.5, 'f-pen');
    s += legend(g.X(19), g.Y(78), [['total = observed', 's-ink thick'], ['visible matter only', 's-amb thick dash'], ['dark halo', 's-acc thick dash']]);
    return svg(555, 325, s, 'Rotation curve stays flat while the visible matter alone would predict a decline');
  },
  snhubble() {
    const g = Plot({ x0: 62, y0: 14, w: 480, h: 270, xr: [0.01, 2], yr: [-0.8, 0.6], xlog: true, xticks: [[0.01, '0.01'], [0.1, '0.1'], [0.5, '0.5'], [1, '1'], [2, '2']], yticks: [-0.5, 0, 0.5], xlabel: 'redshift *z*', ylabel: 'Δm against an empty universe (mag)' });
    const ref = z => COS.distances(z, { Om: 0, Ode: 0 }).dl;
    const dm = (z, p) => 5 * Math.log10(COS.distances(z, p).dl / ref(z));
    const zs = range(Math.log10(0.01), Math.log10(2), 80).map(v => 10 ** v);
    let s = g.frame() + L(g.X(0.01), g.Y(0), g.X(2), g.Y(0), 's-mut dash');
    const curves = [[{ Om: 0.3, Ode: 0.7 }, 's-acc thick'], [{ Om: 0.3, Ode: 0 }, 's-amb thick'], [{ Om: 1, Ode: 0 }, 's-pen thick']];
    for (const [p, cls] of curves) s += g.curve(zs.map(z => [z, dm(z, p)]), cls);
    const r = rng(17);
    for (let i = 0; i < 38; i++) {
      const z = i < 14 ? 0.015 + r() * 0.09 : 0.2 + r() * 0.8, y = dm(z, { Om: 0.3, Ode: 0.7 }) + gauss(r) * 0.09;
      s += L(g.X(z), g.Y(y - 0.09), g.X(z), g.Y(y + 0.09), 's-mut') + C(g.X(z), g.Y(y), 3, 'f-ink');
    }
    s += legend(g.X(0.012), g.Y(-0.46), [['Ω_{m} = 0.3, Ω_{Λ} = 0.7', 's-acc thick'], ['Ω_{m} = 0.3, Ω_{Λ} = 0', 's-amb thick'], ['Ω_{m} = 1, Ω_{Λ} = 0', 's-pen thick']]);
    s += T(g.X(0.092), g.Y(0.47), 'fainter, so farther', 'tm', 'start') + A(g.X(0.08), g.Y(0.34), g.X(0.08), g.Y(0.53), 'mut') + T(g.X(1.95), g.Y(0.5), 'points are simulated', 'tm small', 'end');
    return svg(558, 325, s, 'Supernovae lie above the models without dark energy');
  },
  budgetpie() {
    let s = '';
    const cx = 130, cy = 125, r = 105;
    let a = -PI / 2;
    for (const [frac, cls] of [[0.685, 'f-accsoft s-acc'], [0.265, 'f-ambsoft s-amb'], [0.05, 'f-pen']]) {
      const b = a + frac * 2 * PI;
      s += P(`M${cx} ${cy}L${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}A${r} ${r} 0 ${frac > 0.5 ? 1 : 0} 1 ${cx + r * Math.cos(b)} ${cy + r * Math.sin(b)}Z`, cls);
      a = b;
    }
    const row = (y, cls, name, pct, note) => R(275, y - 13, 18, 18, cls, 3) + T(302, y, name + '  ' + pct, 'tb', 'start') + T(302, y + 18, note, 'tm small', 'start');
    s += row(70, 'f-accsoft s-acc', 'dark energy', '68.5 %', 'accelerates the expansion') + row(125, 'f-ambsoft s-amb', 'dark matter', '26.5 %', 'clusters, emits no light') + row(180, 'f-pen', 'baryons', '4.9 %', 'atoms: stars, gas, dust');
    s += T(302, 226, 'radiation and neutrinos: well below 1 %', 'tm small', 'start');
    return svg(540, 250, s, 'Pie chart: dark energy 68.5 percent, dark matter 26.5 percent, baryons 4.9 percent');
  },
};
