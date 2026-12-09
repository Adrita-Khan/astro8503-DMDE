/* ---------- shared helpers for the interactive tools ---------- */
const { T, L, C, E, R, P, A, poly, head, Plot, range, rng, gauss } = K;
const PI = Math.PI;
const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = (w, h, body, label, max) => `<svg class="fg" viewBox="0 0 ${w} ${h}" style="max-width:${max || Math.round(w * 1.15)}px" role="img" aria-label="${label}">${body}</svg>`;
const add = (root, tag, cls = '', html = '') => { const n = el(tag, cls ? { class: cls } : {}, html); root.appendChild(n); return n; };
function slider(ctl, label, min, max, step, value, fmt, onInput) {
  const l = add(ctl, 'label', '', `<span>${label}</span>`);
  const i = el('input', { type: 'range', min, max, step }), o = el('output');
  i.value = value; o.textContent = fmt(+value);
  l.append(i, o);
  i.oninput = () => { o.textContent = fmt(+i.value); onInput(+i.value); };
  return { input: i, set(v) { i.value = v; o.textContent = fmt(+i.value); } };
}
function choice(ctl, items, onPick, first = 0) {
  const wrap = add(ctl, 'span', 'row');
  wrap.style.margin = '0';
  const bs = items.map((name, k) => { const b = add(wrap, 'button', k === first ? 'on' : '', name); b.type = 'button'; b.onclick = () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(k); }; return b; });
  return { clear() { bs.forEach(x => x.classList.remove('on')); } };
}
const readout = root => { const d = add(root, 'div', 'readout'); return items => { d.innerHTML = items.map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join(''); }; };
function animate(root, ctl, step) {
  let playing = !reduced, last = null;
  const b = add(ctl, 'button', '', playing ? '❚❚ Pause' : '▶ Play');
  b.type = 'button';
  b.onclick = () => { playing = !playing; b.textContent = playing ? '❚❚ Pause' : '▶ Play'; };
  const frame = t => {
    const dt = last === null ? 0 : Math.min(0.05, (t - last) / 1000);
    last = t;
    if (playing && root.offsetParent) step(dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
const sci = (v, d = 2) => {
  if (!isFinite(v)) return '—';
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -2 && e < 5) return String(+v.toPrecision(d + 1));
  return (v / 10 ** e).toFixed(d) + ' × 10' + String(e).split('').map(ch => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[ch]).join('');
};
const lab = (root) => ({ ctl: add(root, 'div', 'ctl'), out: add(root, 'div', 'figbody'), ro: readout(root) });
const logs = (a, b, n) => range(Math.log10(a), Math.log10(b), n).map(v => 10 ** v);
const key = (x, y, items, step = 17) => items.map(([text, cls], i) => L(x, y + i * step - 4, x + 20, y + i * step - 4, cls) + T(x + 25, y + i * step, text, 'small', 'start')).join('');
const f2 = v => v.toFixed(2);
// a plot with the usual proportions
const std = o => Plot(Object.assign({ x0: 62, y0: 12, w: 470, h: 250 }, o));
// polyline for axes that run backwards (Plot.curve clips against ascending ranges)
const line = (g, pts, cls) => poly(pts.map(p => [g.X(p[0]), g.Y(p[1])]), cls);

/* ---------- chapter 1 ---------- */
W.rotation = root => {
  const { ctl, out, ro } = lab(root);
  const s = { md: 6, v: 180, rc: 7 };
  const G = 4.301e-6, rd = 3;
  const draw = () => {
    const disk = r => Math.sqrt(G * s.md * 1e10 * (1 - (1 + r / rd) * Math.exp(-r / rd)) / r);
    const halo = r => s.v * Math.sqrt(Math.max(0, 1 - (s.rc / r) * Math.atan(r / s.rc)));
    const g = std({ xr: [0, 40], yr: [0, 320], xticks: [0, 10, 20, 30, 40], yticks: [0, 100, 200, 300], xlabel: 'radius (kpc)', ylabel: 'speed (km/s)' });
    const xs = range(0.3, 40, 150);
    const total = r => Math.hypot(disk(r), halo(r));
    out.innerHTML = S(550, 305, g.frame() + g.curve(xs.map(r => [r, disk(r)]), 's-amb thick dash') + g.curve(xs.map(r => [r, halo(r)]), 's-acc thick dash') + g.curve(xs.map(r => [r, total(r)]), 's-ink thick') + key(g.X(2), g.Y(300), [['total', 's-ink thick'], ['visible disc', 's-amb thick dash'], ['dark halo', 's-acc thick dash']]), 'Rotation curve');
    const Mt = total(40) ** 2 * 40 / G, Mv = disk(40) ** 2 * 40 / G;
    ro([['speed at 40 kpc', total(40).toFixed(0) + ' km/s'], ['mass inside 40 kpc', sci(Mt, 1) + ' M☉'], ['of which visible', sci(Mv, 1) + ' M☉'], ['dark : visible', ((Mt - Mv) / Mv).toFixed(1) + ' : 1']]);
  };
  slider(ctl, 'disc mass (10¹⁰ M☉)', 1, 12, 0.5, s.md, v => v.toFixed(1), v => { s.md = v; draw(); });
  slider(ctl, 'halo speed (km/s)', 0, 260, 5, s.v, v => v.toFixed(0), v => { s.v = v; draw(); });
  slider(ctl, 'halo core (kpc)', 1, 20, 0.5, s.rc, v => v.toFixed(1), v => { s.rc = v; draw(); });
  draw();
};

/* ---------- chapter 2 ---------- */
W.densities = root => {
  const { ctl, out, ro } = lab(root);
  const s = { w0: -1, wa: 0 };
  const draw = () => {
    const p = COS.full({ Om: 0.3, Ode: 0.7, w0: s.w0, wa: s.wa });
    const g = std({ xr: [0.01, 10], yr: [1e-3, 1e7], xlog: true, ylog: true, xticks: [[0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10']], yticks: [[1e-3, '10⁻³'], [1, '1'], [1e3, '10³'], [1e6, '10⁶']], xlabel: 'scale factor a', ylabel: 'density / critical today' });
    const as = logs(0.01, 10, 160);
    const de = a => 0.7 * COS.rhoDE(a, p), m = a => 0.3 / a ** 3;
    out.innerHTML = S(550, 305, g.frame() + g.curve(as.map(a => [a, 8.4e-5 / a ** 4]), 's-pen') + g.curve(as.map(a => [a, m(a)]), 's-amb thick') + g.curve(as.map(a => [a, de(a)]), 's-acc thick') + L(g.X(1), g.y0, g.X(1), g.y0 + g.h, 's-mut dash') + key(g.X(1.4), g.Y(3e6), [['radiation', 's-pen'], ['matter', 's-amb thick'], ['dark energy', 's-acc thick']]), 'Densities against scale factor');
    let cross = null;
    for (let i = as.length - 1; i > 0; i--) if (de(as[i]) > m(as[i]) && de(as[i - 1]) <= m(as[i - 1])) { cross = as[i]; break; }
    ro([['matter = dark energy at', cross ? 'a ≈ ' + f2(cross) + ' (z ≈ ' + f2(1 / cross - 1) + ')' : 'no crossing'], ['dark energy density at a = 10', sci(de(10), 2)], ['dark energy / matter at z = 9', sci(de(0.1) / m(0.1), 1)], ['behaviour today', s.w0 < -1.0001 ? 'phantom: density rising' : s.w0 > -0.9999 ? 'density falling' : 'constant density']]);
  };
  slider(ctl, 'w₀', -1.6, -0.3, 0.05, s.w0, f2, v => { s.w0 = v; draw(); });
  slider(ctl, 'wₐ', -1.5, 1, 0.05, s.wa, f2, v => { s.wa = v; draw(); });
  draw();
};
W.expansion = root => {
  const { ctl, out, ro } = lab(root);
  const s = { Om: 0.3, Ode: 0.7, w0: -1, H0: 70 };
  const sl = {};
  const draw = () => {
    const p = COS.full({ Om: s.Om, Ode: s.Ode, w0: s.w0 });
    const tH = COS.HUBBLE_TIME_GYR / s.H0;
    const pts = COS.history(p, 3, 4).map(([t, a]) => [t * tH, a]);
    const g = std({ xr: [-20, 40], yr: [0, 3], xticks: [-20, -10, 0, 10, 20, 30, 40], yticks: [0, 1, 2, 3], xlabel: 'time from today (billion years)', ylabel: 'scale factor a' });
    out.innerHTML = S(550, 305, g.frame() + g.curve(pts, 's-acc thick') + C(g.X(0), g.Y(1), 5, 'f-pen') + T(g.X(0) + 8, g.Y(1) + 14, 'today', 'tp small', 'start'), 'Scale factor history');
    // where does the expansion rate vanish?
    let turn = false, bounce = false;
    for (let a = 1; a < 40; a *= 1.03) if (COS.E2a(a, p) <= 0) { turn = true; break; }
    for (let a = 1; a > 0.01; a /= 1.03) if (COS.E2a(a, p) <= 0) { bounce = true; break; }
    const q0 = 0.5 * (s.Om + s.Ode * (1 + 3 * s.w0));
    const fate = turn ? 'recollapse' : (s.w0 < -1.0001 && s.Ode > 0) ? 'Big Rip' : 'expands for ever';
    ro([['age', bounce ? 'no Big Bang (bounce)' : (COS.age(1, p) * tH).toFixed(1) + ' Gyr'], ['deceleration q₀', f2(q0) + (q0 < 0 ? ' (accelerating)' : ' (slowing)')], ['curvature', p.Ok === 0 ? 'flat' : p.Ok > 0 ? 'open (Ωk = ' + f2(p.Ok) + ')' : 'closed (Ωk = ' + f2(p.Ok) + ')'], ['future', fate]]);
  };
  choice(ctl, ['ΛCDM', 'matter only', 'open', 'closed, recollapsing', 'phantom'], k => {
    const set = [[0.3, 0.7, -1], [1, 0, -1], [0.3, 0, -1], [2, 0, -1], [0.3, 0.7, -1.3]][k];
    [s.Om, s.Ode, s.w0] = set; sl.Om.set(s.Om); sl.Ode.set(s.Ode); sl.w0.set(s.w0); draw();
  });
  sl.Om = slider(ctl, 'Ωm', 0, 2.5, 0.05, s.Om, f2, v => { s.Om = v; draw(); });
  sl.Ode = slider(ctl, 'ΩDE', 0, 1.6, 0.05, s.Ode, f2, v => { s.Ode = v; draw(); });
  sl.w0 = slider(ctl, 'w', -1.8, -0.3, 0.05, s.w0, f2, v => { s.w0 = v; draw(); });
  slider(ctl, 'H₀', 50, 90, 1, s.H0, v => v.toFixed(0), v => { s.H0 = v; draw(); });
  draw();
};
W.bigrip = root => {
  const { ctl, out, ro } = lab(root);
  const s = { w: -1.2, Ode: 0.7, H0: 70 };
  const draw = () => {
    const tH = COS.HUBBLE_TIME_GYR / s.H0;
    const t = w => 2 / (3 * Math.abs(1 + w) * Math.sqrt(s.Ode)) * tH;
    const g = std({ h: 220, xr: [-2, -1.02], yr: [3, 1000], ylog: true, xticks: [-2, -1.8, -1.6, -1.4, -1.2], yticks: [[10, '10'], [100, '100'], [1000, '1000']], xlabel: 'equation of state w', ylabel: 'time left (Gyr)' });
    out.innerHTML = S(550, 272, g.frame() + g.curve(range(-2, -1.02, 120).map(w => [w, t(w)]), 's-acc thick') + C(g.X(s.w), g.Y(t(s.w)), 6, 'f-pen'), 'Time to the Big Rip against w');
    ro([['time until the Big Rip', t(s.w).toFixed(1) + ' Gyr'], ['in Hubble times', f2(t(s.w) / tH)]]);
  };
  slider(ctl, 'w', -2, -1.02, 0.01, s.w, f2, v => { s.w = v; draw(); });
  slider(ctl, 'ΩDE', 0.3, 0.9, 0.01, s.Ode, f2, v => { s.Ode = v; draw(); });
  slider(ctl, 'H₀', 60, 80, 1, s.H0, v => v.toFixed(0), v => { s.H0 = v; draw(); });
  draw();
};
W.distances = root => {
  const { ctl, out, ro } = lab(root);
  const s = { Om: 0.3, Ode: 0.7, w0: -1, z: 1, mode: 0 };
  const draw = () => {
    const p = { Om: s.Om, Ode: s.Ode, w0: s.w0 };
    const zs = range(0.001, 5, 60);
    const ds = zs.map(z => [z, COS.distances(z, p)]);
    const vol = z => { const Ok = COS.full(p).Ok, dm = COS.distances(z, p).dm; if (Math.abs(Ok) < 1e-6) return 4 * PI / 3 * dm ** 3; const q = Math.sqrt(Math.abs(Ok)); const root1 = Math.sqrt(1 + Ok * dm * dm); return (4 * PI / (2 * Ok)) * (dm * root1 - (Ok > 0 ? Math.asinh(q * dm) : Math.asin(Math.min(1, q * dm))) / q); };
    let g, body;
    if (s.mode === 0) {
      g = std({ xr: [0, 5], yr: [0, 8], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 2, 4, 6, 8], xlabel: 'redshift z', ylabel: 'distance (c/H₀)' });
      body = g.curve(ds.map(([z, d]) => [z, d.dl]), 's-pen thick') + g.curve(ds.map(([z, d]) => [z, d.dc]), 's-acc thick') + g.curve(ds.map(([z, d]) => [z, d.dm]), 's-ink dash') + g.curve(ds.map(([z, d]) => [z, d.da]), 's-amb thick') + key(g.X(0.15), g.Y(7.6), [['luminosity', 's-pen thick'], ['comoving radial', 's-acc thick'], ['comoving transverse', 's-ink dash'], ['angular diameter', 's-amb thick']]);
    } else {
      const top = Math.max(10, vol(5) * 1.05);
      g = std({ xr: [0, 5], yr: [0, top], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, Math.round(top / 2), Math.floor(top)], xlabel: 'redshift z', ylabel: 'comoving volume (c/H₀)³' });
      body = g.curve(zs.map(z => [z, vol(z)]), 's-acc thick');
    }
    out.innerHTML = S(550, 305, g.frame() + body + L(g.X(s.z), g.y0, g.X(s.z), g.y0 + g.h, 's-mut dash'), 'Distances against redshift');
    const d = COS.distances(s.z, p), dH = COS.CKMS / 70;
    ro([['comoving D꜀', (d.dc * dH).toFixed(0) + ' Mpc'], ['angular diameter D_A', (d.da * dH).toFixed(0) + ' Mpc'], ['luminosity D_L', (d.dl * dH).toFixed(0) + ' Mpc'], ['volume to z (H₀ = 70)', sci(vol(s.z) * (dH / 1000) ** 3, 1) + ' Gpc³']]);
  };
  choice(ctl, ['distances', 'volume'], k => { s.mode = k; draw(); });
  slider(ctl, 'Ωm', 0.05, 1.5, 0.05, s.Om, f2, v => { s.Om = v; draw(); });
  slider(ctl, 'ΩDE', 0, 1.2, 0.05, s.Ode, f2, v => { s.Ode = v; draw(); });
  slider(ctl, 'w', -1.6, -0.4, 0.05, s.w0, f2, v => { s.w0 = v; draw(); });
  slider(ctl, 'marker z', 0.05, 5, 0.05, s.z, f2, v => { s.z = v; draw(); });
  draw();
};
W.growth = root => {
  const { ctl, out, ro } = lab(root);
  const s = { Om: 0.3, Ode: 0.7, w0: -1, z: 1 };
  const refD = COS.growth({ Om: 0.3, Ode: 0.7 });
  const draw = () => {
    const p = { Om: s.Om, Ode: s.Ode, w0: s.w0 }, D = COS.growth(p), d0 = D(1);
    const zs = range(0, 5, 80);
    const g = std({ xr: [0, 5], yr: [0, 1], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'redshift z', ylabel: 'D(z) / D(0)' });
    out.innerHTML = S(550, 305, g.frame() + g.curve(zs.map(z => [z, 1 / (1 + z)]), 's-mut dot') + g.curve(zs.map(z => [z, refD(1 / (1 + z)) / refD(1)]), 's-ink dash') + g.curve(zs.map(z => [z, D(1 / (1 + z)) / d0]), 's-acc thick') + L(g.X(s.z), g.y0, g.X(s.z), g.y0 + g.h, 's-mut dash') + key(g.X(2.7), g.Y(0.95), [['chosen model', 's-acc thick'], ['ΛCDM (0.3, 0.7)', 's-ink dash'], ['a = 1/(1+z)', 's-mut dot']]), 'Growth factor');
    const p2 = COS.full(p), omz = p2.Om * (1 + s.z) ** 3 / COS.E(s.z, p2) ** 2;
    ro([['D(z)/D(0)', (D(1 / (1 + s.z)) / d0).toFixed(3)], ['Ωm(z)', omz.toFixed(3)], ['growth rate f ≈ Ωm(z)^0.55', f2(Math.pow(omz, 0.55))], ['growth suppression D(0) vs a', f2(d0)]]);
  };
  slider(ctl, 'Ωm', 0.05, 1.2, 0.05, s.Om, f2, v => { s.Om = v; draw(); });
  slider(ctl, 'ΩDE', 0, 1, 0.05, s.Ode, f2, v => { s.Ode = v; draw(); });
  slider(ctl, 'w', -1.5, -0.4, 0.05, s.w0, f2, v => { s.w0 = v; draw(); });
  slider(ctl, 'redshift', 0, 5, 0.1, s.z, f2, v => { s.z = v; draw(); });
  draw();
};
W.massfn = root => {
  const { ctl, out, ro } = lab(root);
  const s = { Om: 0.3, s8: 0.8, w0: -1, z: 0 };
  const ms = logs(1e14, 3e15, 30);
  const ref = COS.massFunction({ Om: 0.3, s8: 0.8 });
  const draw = () => {
    const m = COS.massFunction({ Om: s.Om, s8: s.s8, w0: s.w0, z: s.z });
    const g = std({ w: 450, xr: [1e14, 3e15], yr: [1e-10, 1e-4], xlog: true, ylog: true, xticks: [[1e14, '10¹⁴'], [3e14, '3×10¹⁴'], [1e15, '10¹⁵'], [3e15, '3×10¹⁵']], yticks: [[1e-10, '10⁻¹⁰'], [1e-8, '10⁻⁸'], [1e-6, '10⁻⁶'], [1e-4, '10⁻⁴']], xlabel: 'mass M (M☉/h)', ylabel: 'dn/dln M (h³/Mpc³)' });
    out.innerHTML = S(550, 305, g.frame() + g.curve(ms.map(M => [M, ref.dndlnM(M)]), 's-mut dash') + g.curve(ms.map(M => [M, m.dndlnM(M)]), 's-acc thick') + key(g.X(1.2e14), g.Y(3e-9), [['chosen model', 's-acc thick'], ['reference: 0.3, 0.8, z = 0', 's-mut dash']]), 'Cluster mass function');
    ro([['σ(10¹⁵ M☉/h)', m.sigma(1e15).toFixed(3)], ['threshold δc⁰(z)', f2(m.dc)], ['10¹⁵ clusters vs reference', sci(m.dndlnM(1e15) / ref.dndlnM(1e15), 2) + ' ×'], ['10¹⁴ clusters vs reference', sci(m.dndlnM(1e14) / ref.dndlnM(1e14), 2) + ' ×']]);
  };
  slider(ctl, 'σ₈', 0.6, 1.0, 0.01, s.s8, f2, v => { s.s8 = v; draw(); });
  slider(ctl, 'Ωm', 0.15, 1, 0.01, s.Om, f2, v => { s.Om = v; draw(); });
  slider(ctl, 'w', -1.4, -0.5, 0.05, s.w0, f2, v => { s.w0 = v; draw(); });
  slider(ctl, 'redshift', 0, 1.5, 0.1, s.z, f2, v => { s.z = v; draw(); });
  draw();
};

/* ---------- chapter 3 ---------- */
W.brems = root => {
  const { ctl, out, ro } = lab(root);
  const s = { kT: 4 };
  const draw = () => {
    const es = logs(0.3, 20, 150);
    const f = (E0, kT) => Math.pow(kT, -0.5) * Math.exp(-E0 / kT);
    const g = std({ xr: [0.3, 20], yr: [1e-3, 3], xlog: true, ylog: true, xticks: [[0.5, '0.5'], [1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20']], yticks: [[1e-3, '10⁻³'], [0.01, '0.01'], [0.1, '0.1'], [1, '1']], xlabel: 'photon energy (keV)', ylabel: 'continuum emissivity' });
    out.innerHTML = S(550, 305, g.frame() + R(g.X(0.5), g.y0, g.X(2) - g.X(0.5), g.h, 'f-ambsoft', 0, 'opacity="0.45"') + g.curve(es.map(e => [e, f(e, s.kT)]), 's-acc thick') + L(g.X(Math.min(20, Math.max(0.3, s.kT))), g.y0, g.X(Math.min(20, Math.max(0.3, s.kT))), g.y0 + g.h, 's-pen dash') + T(g.X(1), g.Y(2), 'soft band', 'ta2 small'), 'Bremsstrahlung spectrum');
    const soft = COS.simpson(e => f(e, s.kT), 0.5, 2), bol = Math.sqrt(s.kT);
    ro([['temperature', sci(s.kT * 1.16045e7, 2) + ' K'], ['cut-off energy kT', s.kT.toFixed(1) + ' keV'], ['bolometric emissivity ∝ √T', f2(bol) + ' × the 1 keV value'], ['soft-band emissivity', f2(soft / COS.simpson(e => f(e, 4), 0.5, 2)) + ' × the 4 keV value']]);
  };
  slider(ctl, 'kT (keV)', 0.5, 15, 0.1, s.kT, v => v.toFixed(1), v => { s.kT = v; draw(); });
  draw();
};
W.hydro = root => {
  const { ctl, out, ro } = lab(root);
  const s = { kT: 6, r: 1.5, a: -2, b: -0.3 };
  const mass = r => s.kT * 1.602177e-16 * r * 3.085678e22 / (6.6743e-11 * 0.6 * 1.6726e-27) * -(s.a + s.b) / 1.989e30;
  const draw = () => {
    const g = std({ h: 220, xr: [0.1, 3], yr: [0, 3e15], xticks: [0.5, 1, 1.5, 2, 2.5, 3], yticks: [[0, '0'], [1e15, '1×10¹⁵'], [2e15, '2×10¹⁵'], [3e15, '3×10¹⁵']], x0: 78, w: 454, xlabel: 'radius r (Mpc)', ylabel: 'mass inside r (M☉)' });
    out.innerHTML = S(550, 272, g.frame() + g.curve(range(0.1, 3, 60).map(r => [r, mass(r)]), 's-acc thick') + C(g.X(s.r), g.Y(Math.min(3e15, mass(s.r))), 6, 'f-pen'), 'Hydrostatic mass against radius');
    ro([['total mass inside r', sci(mass(s.r), 2) + ' M☉'], ['sum of slopes', f2(s.a + s.b)], ['gas mass at 12 % of total', sci(0.12 * mass(s.r), 2) + ' M☉'], ['mean density', sci(mass(s.r) * 1.989e30 / (4 / 3 * PI * (s.r * 3.085678e22) ** 3) / 8.6e-27, 2) + ' × critical']]);
  };
  slider(ctl, 'kT (keV)', 1, 14, 0.5, s.kT, v => v.toFixed(1), v => { s.kT = v; draw(); });
  slider(ctl, 'radius (Mpc)', 0.1, 3, 0.1, s.r, v => v.toFixed(1), v => { s.r = v; draw(); });
  slider(ctl, 'd ln ρ / d ln r', -3, -1, 0.1, s.a, v => v.toFixed(1), v => { s.a = v; draw(); });
  slider(ctl, 'd ln T / d ln r', -0.8, 0.2, 0.05, s.b, f2, v => { s.b = v; draw(); });
  draw();
};
W.fgas = root => {
  const { ctl, out, ro } = lab(root);
  const s = { f: 0.13, ob: 0.049, st: 0.1, y: 0.9 };
  const draw = () => {
    const om = s.y * s.ob / (s.f * (1 + s.st));
    const g = std({ h: 220, xr: [0.06, 0.2], yr: [0, 1], xticks: [0.08, 0.12, 0.16, 0.2], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'measured gas fraction', ylabel: 'inferred Ωm' });
    out.innerHTML = S(550, 272, g.frame() + g.curve(range(0.06, 0.2, 80).map(f => [f, s.y * s.ob / (f * (1 + s.st))]), 's-acc thick') + g.curve(range(0.06, 0.2, 80).map(f => [f, s.ob / f]), 's-mut dash') + C(g.X(s.f), g.Y(om), 6, 'f-pen') + key(g.X(0.13), g.Y(0.92), [['with stars and depletion', 's-acc thick'], ['simple Ωb / fgas', 's-mut dash']]), 'Matter density from the gas fraction');
    ro([['Ωm', om.toFixed(3)], ['dark energy if flat', (1 - om).toFixed(3)], ['simple estimate Ωb/fgas', (s.ob / s.f).toFixed(3)]]);
  };
  slider(ctl, 'gas fraction', 0.06, 0.2, 0.005, s.f, v => v.toFixed(3), v => { s.f = v; draw(); });
  slider(ctl, 'Ωb', 0.03, 0.06, 0.001, s.ob, v => v.toFixed(3), v => { s.ob = v; draw(); });
  slider(ctl, 'stars / gas', 0, 0.3, 0.01, s.st, f2, v => { s.st = v; draw(); });
  slider(ctl, 'depletion factor', 0.7, 1, 0.01, s.y, f2, v => { s.y = v; draw(); });
  draw();
};
W.sterile = root => {
  const { ctl, out, ro } = lab(root);
  const s = { m: 7.1, th: -10.2 };
  const draw = () => {
    const sin = Math.pow(10, s.th), G = 1.38e-29 * (sin / 1e-7) * s.m ** 5, tau = 1 / G;
    const g = std({ h: 220, xr: [1, 20], yr: [1e-14, 1e-6], xlog: true, ylog: true, xticks: [[1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20']], yticks: [[1e-12, '10⁻¹²'], [1e-10, '10⁻¹⁰'], [1e-8, '10⁻⁸'], [1e-6, '10⁻⁶']], xlabel: 'sterile neutrino mass (keV)', ylabel: 'mixing sin² 2θ' });
    // lines of equal photon production rate, scaling as sin^2(2θ) m^5, flux ∝ rate / m
    const iso = k => logs(1, 20, 60).map(m => [m, 7e-11 * Math.pow(7.1 / m, 4) * k]);
    out.innerHTML = S(550, 272, g.frame() + g.curve(iso(1), 's-mut dash') + g.curve(iso(30), 's-grid') + g.curve(iso(1 / 30), 's-grid') + C(g.X(s.m), g.Y(sin), 6, 'f-pen') + T(g.X(1.1), g.Y(3e-13), 'dashed: same line flux as the claimed 3.5 keV signal', 'tm small', 'start'), 'Mass and mixing angle plane');
    ro([['line energy E = mc²/2', (s.m / 2).toFixed(2) + ' keV'], ['decay rate', sci(G, 2) + ' s⁻¹'], ['lifetime', sci(tau / 3.156e16, 2) + ' Gyr'], ['decayed in 13.8 Gyr', sci(13.8 / (tau / 3.156e16) * 100, 1) + ' %']]);
  };
  slider(ctl, 'mass (keV)', 1, 20, 0.1, s.m, v => v.toFixed(1), v => { s.m = v; draw(); });
  slider(ctl, 'log₁₀ sin² 2θ', -13, -7, 0.1, s.th, v => v.toFixed(1), v => { s.th = v; draw(); });
  draw();
};

/* ---------- chapter 4 ---------- */
W.blackbody = root => {
  const { ctl, out, ro } = lab(root);
  const s = { z: 0 };
  const draw = () => {
    const Tz = 2.7255 * (1 + s.z), xs = logs(0.1, 3e4, 220);
    const g = std({ xr: [0.1, 3e4], yr: [1e-2, 1e12], xlog: true, ylog: true, xticks: [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100'], [1000, '10³'], [1e4, '10⁴']], yticks: [[1e-2, '0.01'], [100, '100'], [1e6, '10⁶'], [1e10, '10¹⁰']], xlabel: 'wavenumber 1/λ (cm⁻¹)', ylabel: 'intensity (MJy/sr)' });
    out.innerHTML = S(550, 305, g.frame() + g.curve(xs.map(x => [x, COS.planckMJy(x, 2.7255)]), 's-mut dash') + g.curve(xs.map(x => [x, COS.planckMJy(x, Tz)]), 's-acc thick') + key(g.X(100), g.Y(3e11), [['at redshift z', 's-acc thick'], ['today', 's-mut dash']]), 'Planck spectrum at a chosen redshift');
    const peak = 2.898 / Tz;
    ro([['temperature', sci(Tz, 3) + ' K'], ['peak wavelength (per λ)', peak >= 0.1 ? peak.toFixed(2) + ' mm' : (peak * 1000).toFixed(2) + ' µm'], ['photons per cm³', sci(410.7 * (1 + s.z) ** 3, 2)], ['photon energy density', sci(4.17e-14 * (1 + s.z) ** 4, 2) + ' J/m³']]);
  };
  slider(ctl, 'log₁₀(1 + z)', 0, 3.2, 0.02, 0, v => v.toFixed(2) + ' (z = ' + Math.round(10 ** v - 1) + ')', v => { s.z = 10 ** v - 1; draw(); });
  draw();
};
W.saha = root => {
  const { ctl, out, ro } = lab(root);
  const s = { ob: 0.0224 };
  const draw = () => {
    const g = std({ h: 220, xr: [800, 1800], yr: [0, 1.05], xticks: [800, 1000, 1200, 1400, 1600, 1800], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'redshift z', ylabel: 'ionised fraction (Saha)' });
    const at = f => { let lo = 600, hi = 2500; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (COS.saha(m, s.ob) > f) hi = m; else lo = m; } return lo; };
    const z5 = at(0.5);
    out.innerHTML = S(550, 272, g.frame() + g.curve(range(800, 1800, 200).map(z => [z, COS.saha(z)]), 's-mut dash') + g.curve(range(800, 1800, 200).map(z => [z, COS.saha(z, s.ob)]), 's-acc thick') + C(g.X(z5), g.Y(0.5), 6, 'f-pen'), 'Saha ionisation fraction');
    ro([['half ionised at z', z5.toFixed(0)], ['temperature there', (2.7255 * (1 + z5)).toFixed(0) + ' K'], ['kT there', (8.617e-5 * 2.7255 * (1 + z5)).toFixed(3) + ' eV'], ['photons per baryon', sci(410.7 / (s.ob * 1.1232e-5), 2)]]);
  };
  slider(ctl, 'Ωb h²', 0.002, 0.2, 0.001, s.ob, v => v.toFixed(3), v => { s.ob = v; draw(); });
  draw();
};
W.harmonics = root => {
  const { ctl, out, ro } = lab(root);
  const s = { l: 4, m: 2 };
  // associated Legendre function by upward recursion
  const Plm = (l, m, x) => {
    let pmm = 1;
    const sq = Math.sqrt(Math.max(0, 1 - x * x));
    for (let i = 1; i <= m; i++) pmm *= -(2 * i - 1) * sq;
    if (l === m) return pmm;
    let p1 = x * (2 * m + 1) * pmm;
    for (let ll = m + 2; ll <= l; ll++) { const p = (x * (2 * ll - 1) * p1 - (ll + m - 1) * pmm) / (ll - m); pmm = p1; p1 = p; }
    return p1;
  };
  const NLAT = 36, NLON = 72;
  const moll = lat => { let t = lat; for (let i = 0; i < 12; i++) { const d = 2 + 2 * Math.cos(2 * t); if (d < 1e-9) break; t -= (2 * t + Math.sin(2 * t) - PI * Math.sin(lat)) / d; } return t; };
  const th = range(-PI / 2, PI / 2, NLAT).map(moll);
  const draw = () => {
    const am = Math.abs(s.m);
    const vals = [];
    let max = 1e-12;
    for (let j = 0; j < NLAT; j++) {
      const lat = -PI / 2 + (j + 0.5) * PI / NLAT, p = Plm(s.l, am, Math.sin(lat));
      for (let i = 0; i < NLON; i++) { const lon = -PI + (i + 0.5) * 2 * PI / NLON; const v = p * (s.m < 0 ? Math.sin(am * lon) : Math.cos(am * lon)); vals.push(v); max = Math.max(max, Math.abs(v)); }
    }
    const X = (lon, t) => 275 + 250 * lon / PI * Math.cos(t), Y = t => 135 - 125 * Math.sin(t);
    let b = '';
    for (let j = 0; j < NLAT; j++) for (let i = 0; i < NLON; i++) {
      const v = vals[j * NLON + i] / max, l0 = -PI + i * 2 * PI / NLON, l1 = l0 + 2 * PI / NLON;
      b += poly([[X(l0, th[j]), Y(th[j])], [X(l1, th[j]), Y(th[j])], [X(l1, th[j + 1]), Y(th[j + 1])], [X(l0, th[j + 1]), Y(th[j + 1])]], v > 0 ? 'f-pen' : 'f-acc', true, `opacity="${(0.04 + 0.92 * Math.abs(v)).toFixed(2)}"`);
    }
    b += E(275, 135, 250, 125, 's-ink');
    out.innerHTML = S(550, 270, b, 'Spherical harmonic on the sky');
    ro([['multipole ℓ', s.l], ['typical angle 180°/ℓ', s.l ? (180 / s.l).toFixed(0) + '°' : 'whole sky'], ['number of m values', 2 * s.l + 1], ['cosmic variance ΔC/C', f2(Math.sqrt(2 / (2 * s.l + 1)))]]);
  };
  let ms;
  slider(ctl, 'ℓ', 0, 14, 1, s.l, v => String(v), v => { s.l = v; ms.input.min = -v; ms.input.max = v; s.m = Math.max(-v, Math.min(v, s.m)); ms.set(s.m); draw(); });
  ms = slider(ctl, 'm', -s.l, s.l, 1, s.m, v => String(v), v => { s.m = v; draw(); });
  draw();
};
W.oscillator = root => {
  const { ctl, out, ro } = lab(root);
  const s = { t: reduced ? 1 : 0, R: 0.3, hold: 0 };
  // δ > 0 is compression; the offset R moves the centre of the oscillation
  const delta = (n, t) => s.R - (1 / 3 + s.R) * Math.cos(n * PI * t);
  const modes = [[1, 's-pen', 'f-pen', 'mode 1'], [2, 's-acc', 'f-acc', 'mode 2'], [3, 's-amb', 'f-amb', 'mode 3']];
  let tctl;
  const draw = () => {
    const g = std({ h: 190, w: 445, xr: [0, 1], yr: [-0.8, 2.6], xticks: [[0, 'start'], [1, 'recombination']], yticks: [[0, '0'], [1, '1'], [2, '2']], xlabel: 'time', ylabel: 'compression' });
    let b = g.frame() + L(g.X(0), g.Y(s.R), g.X(1), g.Y(s.R), 's-mut dash');
    for (const [n, cls, fill] of modes) b += g.curve(range(0, 1, 120).map(t => [t, delta(n, t)]), cls + ' thick') + C(g.X(s.t), g.Y(delta(n, s.t)), 5, fill);
    b += L(g.X(s.t), g.y0, g.X(s.t), g.y0 + g.h, 's-grid');
    modes.forEach(([n, cls, fill, name], i) => {
      const x = 110 + i * 190, d = delta(n, s.t);
      b += poly(range(-60, 60, 40).map(q => [x + q, 262 + 38 * Math.exp(-q * q / 700)]), 's-mut') + C(x, 292, Math.max(4, 22 - d * 8), fill, `opacity="${Math.max(0.15, Math.min(0.95, 0.45 + d * 0.3))}"`) + T(x, 330, name, 'small');
    });
    out.innerHTML = S(560, 336, b, 'Three acoustic modes');
    ro([['mode 1 at recombination', f2(Math.abs(delta(1, 1)))], ['mode 2 at recombination', f2(Math.abs(delta(2, 1)))], ['mode 3 at recombination', f2(Math.abs(delta(3, 1)))], ['odd : even height', f2(Math.abs(delta(1, 1) / delta(2, 1)))]]);
  };
  animate(root, ctl, dt => { if (s.hold > 0) { s.hold -= dt; if (s.hold <= 0) s.t = 0; } else { s.t = Math.min(1, s.t + dt / 5); if (s.t >= 1) s.hold = 1.5; } tctl.set(s.t); draw(); });
  tctl = slider(ctl, 'time', 0, 1, 0.01, s.t, f2, v => { s.t = v; s.hold = 0; draw(); });
  slider(ctl, 'baryon loading R', 0, 0.8, 0.05, s.R, f2, v => { s.R = v; draw(); });
  draw();
};
W.cmbpeaks = root => {
  const { ctl, out, ro } = lab(root);
  const base = { obh2: 0.0224, omh2: 0.143, ns: 0.965, amp: 1, tau: 0.055, Ok: 0 };
  const s = Object.assign({}, base), sl = {};
  const ref = COS.cmbSpectrum(), la0 = COS.acousticScale().la;
  const ls = logs(2, 2500, 320);
  const draw = () => {
    const sc = COS.acousticScale({ obh2: s.obh2, omh2: s.omh2, Ok: s.Ok });
    const D = COS.cmbSpectrum({ obh2: s.obh2, omh2: s.omh2, ns: s.ns, amp: s.amp, tau: s.tau, la: 301.5 * sc.la / la0 });
    const g = std({ xr: [2, 2500], yr: [0, 8000], xlog: true, xticks: [[2, '2'], [10, '10'], [100, '100'], [1000, '1000']], yticks: [0, 2000, 4000, 6000, 8000], xlabel: 'multipole ℓ', ylabel: 'ℓ(ℓ+1)Cℓ/2π (µK²)' });
    out.innerHTML = S(550, 305, g.frame() + g.curve(ls.map(l => [l, ref(l)]), 's-mut dash') + g.curve(ls.map(l => [l, D(l)]), 's-acc thick') + key(g.X(3), g.Y(7500), [['chosen values', 's-acc thick'], ['reference', 's-mut dash']]), 'Model temperature spectrum');
    const peak = (a, b) => { let best = a; for (let l = a; l < b; l += 2) if (D(l) > D(best)) best = l; return best; };
    const k = sc.la / la0, p1 = peak(120 * k, 350 * k), p2 = peak(430 * k, 650 * k), p3 = peak(700 * k, 930 * k);
    ro([['first peak at ℓ ≈', p1.toFixed(0)], ['2nd / 1st height', f2(D(p2) / D(p1))], ['3rd / 2nd height', f2(D(p3) / D(p2))], ['sound horizon', sc.rs.toFixed(0) + ' Mpc']]);
  };
  const mk = (id, label, min, max, step, fmt) => { sl[id] = slider(ctl, label, min, max, step, s[id], fmt, v => { s[id] = v; draw(); }); };
  mk('obh2', 'Ωb h²', 0.01, 0.05, 0.001, v => v.toFixed(3));
  mk('omh2', 'Ωm h²', 0.08, 0.25, 0.005, v => v.toFixed(3));
  mk('Ok', 'curvature Ωk', -0.1, 0.2, 0.01, f2);
  mk('ns', 'tilt n_s', 0.85, 1.08, 0.005, v => v.toFixed(3));
  mk('amp', 'amplitude', 0.6, 1.4, 0.02, f2);
  mk('tau', 'optical depth τ', 0, 0.2, 0.005, v => v.toFixed(3));
  const reset = add(ctl, 'button', '', 'Reset'); reset.type = 'button';
  reset.onclick = () => { Object.assign(s, base); for (const k in sl) sl[k].set(s[k]); draw(); };
  draw();
};
W.degeneracy = root => {
  const { ctl, out, ro } = lab(root);
  const s = { h: 0.674, Ok: 0 };
  const omh2 = 0.143, target = COS.acousticScale().theta;
  const theta = (h, Ok) => COS.acousticScale({ h, Ok, omh2 }).theta;
  // for each h, the curvature that reproduces the observed angle
  const track = [];
  for (let h = 0.45; h <= 0.901; h += 0.015) {
    let lo = -0.25, hi = 0.35;
    const sign = theta(h, hi) > theta(h, lo) ? 1 : -1;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if ((theta(h, m) - target) * sign > 0) hi = m; else lo = m; }
    const Ok = (lo + hi) / 2, Om = omh2 / (h * h);
    if (Math.abs(theta(h, Ok) - target) < 1e-5) track.push([Om, 1 - Om - Ok, h]);
  }
  const draw = () => {
    const Om = omh2 / (s.h * s.h), Ol = 1 - Om - s.Ok;
    const g = std({ xr: [0.15, 0.75], yr: [0.2, 0.95], xticks: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7], yticks: [0.2, 0.4, 0.6, 0.8], xlabel: 'Ωm', ylabel: 'ΩΛ' });
    let b = g.frame() + g.curve([[0.15, 0.85], [0.8, 0.2]], 's-mut dash') + g.curve(track.map(p => [p[0], p[1]]), 's-acc thick');
    for (const h of [0.55, 0.674, 0.8]) { const p = track.reduce((a, q) => (Math.abs(q[2] - h) < Math.abs(a[2] - h) ? q : a)); b += C(g.X(p[0]), g.Y(p[1]), 4, 'f-acc') + T(g.X(p[0]) + 7, g.Y(p[1]) - 6, 'h = ' + h.toFixed(2), 'ta small', 'start'); }
    if (Om > 0.15 && Om < 0.75 && Ol > 0.2 && Ol < 0.95) b += C(g.X(Om), g.Y(Ol), 7, 'f-pen');
    b += key(g.X(0.5), g.Y(0.91), [['same acoustic angle', 's-acc thick'], ['flat universe', 's-mut dash']]);
    out.innerHTML = S(550, 305, b, 'Geometrical degeneracy in the matter and dark energy plane');
    const th = theta(s.h, s.Ok);
    ro([['100 θ for the choice', (100 * th).toFixed(3)], ['observed', (100 * target).toFixed(3)], ['match', Math.abs(th / target - 1) < 0.002 ? 'yes' : (100 * (th / target - 1)).toFixed(1) + ' % off'], ['Ωm, ΩΛ', f2(Om) + ', ' + f2(Ol)]]);
  };
  slider(ctl, 'h = H₀/100', 0.45, 0.9, 0.002, s.h, v => v.toFixed(3), v => { s.h = v; draw(); });
  slider(ctl, 'curvature Ωk', -0.2, 0.2, 0.005, s.Ok, v => v.toFixed(3), v => { s.Ok = v; draw(); });
  draw();
};
W.sz = root => {
  const { ctl, out, ro } = lab(root);
  const s = { y: 1, nu: 150, v: 0 };
  const x = nu => nu / 56.79;
  const th = nu => x(nu) / Math.tanh(x(nu) / 2) - 4;
  const draw = () => {
    const nus = range(10, 600, 200);
    // intensity change in units of the CMB normalisation 2(kT)^3/(hc)^2
    const g3 = nu => { const q = x(nu); return q ** 4 * Math.exp(q) / Math.expm1(q) ** 2; };
    const y = s.y * 1e-4, tau = 0.005, beta = s.v / COS.CKMS;
    const dI = nu => g3(nu) * (y * th(nu) - tau * beta);
    const g = std({ xr: [10, 600], yr: [-12e-4, 20e-4], xticks: [100, 217, 300, 400, 500, 600], yticks: [[-1e-3, '−1'], [0, '0'], [1e-3, '+1']], xlabel: 'frequency (GHz)', ylabel: 'intensity change (10⁻³ units)' });
    out.innerHTML = S(550, 305, g.frame() + L(g.X(10), g.Y(0), g.X(600), g.Y(0), 's-mut') + g.curve(nus.map(n => [n, g3(n) * y * th(n)]), 's-acc thick') + g.curve(nus.map(n => [n, -g3(n) * tau * beta]), 's-amb dash') + g.curve(nus.map(n => [n, dI(n)]), 's-ink') + C(g.X(s.nu), g.Y(Math.max(-12e-4, Math.min(20e-4, dI(s.nu)))), 6, 'f-pen') + key(g.X(390), g.Y(-4.5e-4), [['thermal', 's-acc thick'], ['kinetic', 's-amb dash'], ['sum', 's-ink']]), 'Sunyaev-Zeldovich spectrum');
    ro([['x = hν/kT', f2(x(s.nu))], ['thermal ΔT', (y * th(s.nu) * 2.7255e6).toFixed(0) + ' µK'], ['kinetic ΔT (τ = 0.005)', (-tau * beta * 2.7255e6).toFixed(0) + ' µK'], ['sign of the thermal effect', th(s.nu) < -0.05 ? 'decrement' : th(s.nu) > 0.05 ? 'increment' : 'null']]);
  };
  slider(ctl, 'Compton y (10⁻⁴)', 0.1, 3, 0.1, s.y, v => v.toFixed(1), v => { s.y = v; draw(); });
  slider(ctl, 'frequency (GHz)', 20, 600, 1, s.nu, v => v.toFixed(0), v => { s.nu = v; draw(); });
  slider(ctl, 'receding speed (km/s)', -2000, 2000, 50, s.v, v => v.toFixed(0), v => { s.v = v; draw(); });
  draw();
};
W.tsys = root => {
  const { ctl, out, ro } = lab(root);
  const s = { t1: 10, g1: 30, t2: 300, bw: 1, tau: 1 };
  const draw = () => {
    const G1 = 10 ** (s.g1 / 10), G2 = 10, t3 = 1000;
    const parts = [s.t1, s.t2 / G1, t3 / (G1 * G2)], sys = parts.reduce((a, b) => a + b);
    const max = Math.max(...parts, 1);
    let b = '';
    ['stage 1: first amplifier', 'stage 2: mixer', 'stage 3: later electronics'].forEach((n, i) => {
      const y = 14 + i * 44, w = 300 * parts[i] / max;
      b += T(190, y + 17, n, '', 'end') + R(200, y, Math.max(1, w), 24, ['f-acc', 'f-amb', 'f-pen'][i], 3) + T(206 + w, y + 17, sci(parts[i], 2) + ' K', 'small', 'start');
    });
    out.innerHTML = S(580, 150, b, 'Noise contribution of each receiver stage');
    ro([['system temperature', sys.toFixed(2) + ' K'], ['share of stage 1', (100 * parts[0] / sys).toFixed(0) + ' %'], ['radiometer ΔT', sci(sys / Math.sqrt(s.bw * 1e9 * s.tau) * 1e6, 2) + ' µK']]);
  };
  slider(ctl, 'T₁ (K)', 2, 200, 1, s.t1, v => v.toFixed(0), v => { s.t1 = v; draw(); });
  slider(ctl, 'gain G₁ (dB)', 0, 40, 1, s.g1, v => v.toFixed(0), v => { s.g1 = v; draw(); });
  slider(ctl, 'T₂ (K)', 50, 1000, 10, s.t2, v => v.toFixed(0), v => { s.t2 = v; draw(); });
  slider(ctl, 'bandwidth (GHz)', 0.1, 30, 0.1, s.bw, v => v.toFixed(1), v => { s.bw = v; draw(); });
  slider(ctl, 'time (s)', 0.1, 100, 0.1, s.tau, v => v.toFixed(1), v => { s.tau = v; draw(); });
  draw();
};
W.foregrounds = root => {
  const { ctl, out, ro } = lab(root);
  const s = { nu: 70, sky: 1 };
  const x = n => n / 56.79, dust = n => Math.pow(n, 2.6) / Math.expm1(n * 0.04799 / 20);
  const cmb = n => 70 * x(n) ** 2 * Math.exp(x(n)) / Math.expm1(x(n)) ** 2;
  const sync = n => 40 * Math.pow(n / 23, -3) * s.sky, ff = n => 12 * Math.pow(n / 23, -2.15) * s.sky, du = n => 6 * dust(n) / dust(94) * s.sky;
  const draw = () => {
    const ns = logs(10, 900, 120);
    const g = std({ xr: [10, 900], yr: [0.1, 2000], xlog: true, ylog: true, xticks: [[10, '10'], [30, '30'], [100, '100'], [300, '300'], [900, '900']], yticks: [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100'], [1000, '1000']], xlabel: 'frequency (GHz)', ylabel: 'rms antenna temperature (µK)' });
    out.innerHTML = S(550, 305, g.frame() + g.curve(ns.map(n => [n, cmb(n)]), 's-ink thick') + g.curve(ns.map(n => [n, sync(n)]), 's-acc thick') + g.curve(ns.map(n => [n, ff(n)]), 's-amb thick dash') + g.curve(ns.map(n => [n, du(n)]), 's-pen thick') + L(g.X(s.nu), g.y0, g.X(s.nu), g.y0 + g.h, 's-mut dash') + key(g.X(110), g.Y(1400), [['CMB anisotropy', 's-ink thick'], ['synchrotron', 's-acc thick'], ['free–free', 's-amb thick dash'], ['thermal dust', 's-pen thick']]), 'Foreground spectra (illustrative amplitudes)');
    const fg = sync(s.nu) + ff(s.nu) + du(s.nu);
    ro([['CMB', sci(cmb(s.nu), 2) + ' µK'], ['all foregrounds', sci(fg, 2) + ' µK'], ['foreground / CMB', sci(fg / cmb(s.nu), 2)], ['strongest', [[sync(s.nu), 'synchrotron'], [ff(s.nu), 'free–free'], [du(s.nu), 'dust']].sort((a, b) => b[0] - a[0])[0][1]]]);
  };
  slider(ctl, 'frequency (GHz)', 10, 900, 1, s.nu, v => v.toFixed(0), v => { s.nu = v; draw(); });
  choice(ctl, ['clean sky', 'typical', 'near the Galactic plane'], k => { s.sky = [0.4, 1, 6][k]; draw(); }, 1);
  draw();
};

/* ---------- chapter 5 ---------- */
W.modulus = root => {
  const { ctl, out, ro } = lab(root);
  const s = { m: 24, M: -19.3, z: 0.5, w: -1 };
  const draw = () => {
    const dH = COS.CKMS / 70;
    const mu = (z, p) => 5 * Math.log10(COS.distances(z, p).dl * dH) + 25;
    const zs = logs(0.01, 2, 60);
    const g = std({ h: 220, xr: [0.01, 2], yr: [32, 47], xlog: true, xticks: [[0.01, '0.01'], [0.1, '0.1'], [0.5, '0.5'], [2, '2']], yticks: [34, 38, 42, 46], xlabel: 'redshift z', ylabel: 'distance modulus' });
    const model = { Om: 0.3, Ode: 0.7, w0: s.w };
    out.innerHTML = S(550, 272, g.frame() + g.curve(zs.map(z => [z, mu(z, { Om: 0.3, Ode: 0.7 })]), 's-mut dash') + g.curve(zs.map(z => [z, mu(z, model)]), 's-acc thick') + C(g.X(s.z), g.Y(mu(s.z, model)), 6, 'f-pen'), 'Distance modulus against redshift');
    const d = Math.pow(10, (s.m - s.M - 25) / 5);
    ro([['m − M', (s.m - s.M).toFixed(2) + ' mag'], ['distance from m and M', sci(d, 3) + ' Mpc'], ['model m − M at z (H₀ = 70)', mu(s.z, model).toFixed(2)], ['difference from w = −1', (mu(s.z, model) - mu(s.z, { Om: 0.3, Ode: 0.7 })).toFixed(3) + ' mag']]);
  };
  slider(ctl, 'apparent m', 5, 27, 0.1, s.m, v => v.toFixed(1), v => { s.m = v; draw(); });
  slider(ctl, 'absolute M', -21, -2, 0.1, s.M, v => v.toFixed(1), v => { s.M = v; draw(); });
  slider(ctl, 'redshift', 0.01, 2, 0.01, s.z, f2, v => { s.z = v; draw(); });
  slider(ctl, 'w', -1.6, -0.4, 0.05, s.w, f2, v => { s.w = v; draw(); });
  draw();
};
W.cepheid = root => {
  const { ctl, out, ro } = lab(root);
  const s = { P: 10, m: 24 };
  const M = P0 => -2.43 * (Math.log10(P0) - 1) - 4.05;
  const draw = () => {
    const gg = Plot({ x0: 62, y0: 12, w: 470, h: 200, xr: [1, 100], yr: [-1, -8], xlog: true, xticks: [[1, '1'], [3, '3'], [10, '10'], [30, '30'], [100, '100']], yticks: [-7, -5, -3], xlabel: 'period (days)', ylabel: 'absolute magnitude M_V' });
    out.innerHTML = S(550, 252, gg.frame() + line(gg, logs(1, 100, 40).map(p => [p, M(p)]), 's-acc thick') + C(gg.X(s.P), gg.Y(M(s.P)), 6, 'f-pen'), 'Period luminosity relation');
    const mu = s.m - M(s.P), d = Math.pow(10, mu / 5 + 1);
    ro([['absolute magnitude', M(s.P).toFixed(2)], ['distance modulus', mu.toFixed(2)], ['distance', d > 1e6 ? (d / 1e6).toFixed(2) + ' Mpc' : (d / 1e3).toFixed(1) + ' kpc'], ['effect of 0.1 mag error', (100 * (10 ** 0.02 - 1)).toFixed(1) + ' % in distance']]);
  };
  slider(ctl, 'period (d)', 1, 100, 0.5, s.P, v => v.toFixed(1), v => { s.P = v; draw(); });
  slider(ctl, 'apparent m_V', 8, 28, 0.1, s.m, v => v.toFixed(1), v => { s.m = v; draw(); });
  draw();
};
W.tension = root => {
  const { ctl, out, ro } = lab(root);
  const s = { a: 73.04, sa: 1.04, b: 67.32, sb: 0.54 };
  const sl = {};
  const draw = () => {
    const g = std({ h: 200, xr: [60, 82], yr: [0, 0.8], xticks: [60, 65, 70, 75, 80], yticks: [], xlabel: 'H₀ (km/s/Mpc)', ylabel: 'probability' });
    const gs = (v, m, sg) => Math.exp(-((v - m) ** 2) / (2 * sg * sg)) / (sg * Math.sqrt(2 * PI));
    const xs = range(60, 82, 400);
    out.innerHTML = S(550, 252, g.frame() + g.curve(xs.map(v => [v, gs(v, s.a, s.sa)]), 's-pen thick') + g.curve(xs.map(v => [v, gs(v, s.b, s.sb)]), 's-acc thick') + key(g.X(76), g.Y(0.72), [['measurement A', 's-pen thick'], ['measurement B', 's-acc thick']]), 'Two Hubble constant measurements');
    const n = Math.abs(s.a - s.b) / Math.hypot(s.sa, s.sb);
    ro([['difference', Math.abs(s.a - s.b).toFixed(2)], ['combined error', Math.hypot(s.sa, s.sb).toFixed(2)], ['significance', n.toFixed(1) + ' σ'], ['relative difference', (200 * Math.abs(s.a - s.b) / (s.a + s.b)).toFixed(1) + ' %']]);
  };
  const sets = [[73.04, 1.04, 67.32, 0.54], [73.48, 1.66, 67.32, 0.54], [72, 8, 67.32, 0.54], [68.51, 0.58, 67.32, 0.54]];
  choice(ctl, ['SH0ES 2021 vs Planck', 'Riess 2018 vs Planck', 'Key Project vs Planck', 'DESI+BBN vs Planck'], k => { [s.a, s.sa, s.b, s.sb] = sets[k]; for (const i in sl) sl[i].set(s[i]); draw(); });
  sl.a = slider(ctl, 'A value', 62, 80, 0.01, s.a, f2, v => { s.a = v; draw(); });
  sl.sa = slider(ctl, 'A error', 0.3, 8, 0.01, s.sa, f2, v => { s.sa = v; draw(); });
  sl.b = slider(ctl, 'B value', 62, 80, 0.01, s.b, f2, v => { s.b = v; draw(); });
  sl.sb = slider(ctl, 'B error', 0.3, 8, 0.01, s.sb, f2, v => { s.sb = v; draw(); });
  draw();
};
W.stretch = root => {
  const { ctl, out, ro } = lab(root);
  const s = { k: 0 };
  const r = rng(19);
  const sn = Array.from({ length: 14 }, () => { const st = 0.78 + r() * 0.45; return { st, M: -19.3 - 1.4 * (st - 1) + gauss(r) * 0.07 }; });
  const shape = u => (u < 0 ? 0.025 * u * u : u < 35 ? 3.1 * (u / 35) ** 1.5 : 3.1 + (u - 35) * 0.016);
  const draw = () => {
    const g = Plot({ x0: 62, y0: 12, w: 470, h: 250, xr: [-15, 55], yr: [-15.5, -20.4], xticks: [-10, 0, 10, 20, 30, 40, 50], yticks: [-20, -19, -18, -17, -16], xlabel: 'days from peak', ylabel: 'absolute magnitude' });
    let b = g.frame();
    const peaks = [];
    for (const { st, M } of sn) {
      const corr = s.k * 1.4 * (st - 1), tf = 1 + s.k * (1 / st - 1);
      peaks.push(M + corr);
      const pts = range(-15, 55, 80).map(t => [t * tf, M + shape(t / st) + corr]).filter(p => p[0] >= -15 && p[0] <= 55 && p[1] <= -15.5);
      b += line(g, pts, st > 1 ? 's-acc' : 's-pen');
    }
    b += key(g.X(30), g.Y(-20.15), [['broad', 's-acc'], ['narrow', 's-pen']]);
    out.innerHTML = S(550, 305, b, 'Supernova light curves with adjustable stretch correction');
    const mean = peaks.reduce((a, c) => a + c, 0) / peaks.length;
    const sd = Math.sqrt(peaks.reduce((a, c) => a + (c - mean) ** 2, 0) / (peaks.length - 1));
    ro([['scatter of peak magnitude', sd.toFixed(3) + ' mag'], ['resulting distance scatter', (sd * Math.log(10) / 5 * 100).toFixed(1) + ' %'], ['correction applied', (100 * s.k).toFixed(0) + ' %']]);
  };
  slider(ctl, 'stretch correction', 0, 1, 0.02, s.k, v => (100 * v).toFixed(0) + ' %', v => { s.k = v; draw(); });
  draw();
};
W.baoshell = root => {
  const { ctl, out, ro } = lab(root);
  const s = { t: reduced ? 1 : 0, hold: 0 };
  let tctl;
  const gs = (r, m, w) => Math.exp(-((r - m) ** 2) / (2 * w * w));
  const draw = () => {
    const t = s.t, tr = 0.4;
    const rad = 150 * Math.min(1, t / tr);
    const mix = Math.max(0, (t - tr) / (1 - tr));
    const bar0 = r => gs(r, rad, 12 + 5 * Math.min(1, t / tr));
    const dm0 = r => gs(r, 0, 20 + 12 * mix);
    const common = r => 0.84 * dm0(r) + 0.2 * bar0(r);
    const baryon = r => bar0(r) * (1 - mix) + common(r) * mix;
    const dark = r => dm0(r) * (1 - mix) + common(r) * mix;
    const photon = r => (t < tr ? bar0(r) : gs(r, 150 + 600 * (t - tr), 14 + 40 * (t - tr)) * Math.max(0, 1 - 2.5 * (t - tr)));
    const g = std({ xr: [0, 220], yr: [0, 1.15], xticks: [0, 50, 100, 150, 200], yticks: [], xlabel: 'comoving radius (Mpc)', ylabel: 'excess density (schematic)' });
    const rs = range(0, 220, 220);
    out.innerHTML = S(550, 305, g.frame() + L(g.X(150), g.y0, g.X(150), g.y0 + g.h, 's-grid') + g.curve(rs.map(r => [r, dark(r)]), 's-ink thick') + g.curve(rs.map(r => [r, baryon(r)]), 's-pen thick') + (t < 0.8 ? g.curve(rs.map(r => [r, photon(r)]), 's-amb dash') : '') + key(g.X(165), g.Y(1.08), [['dark matter', 's-ink thick'], ['baryons', 's-pen thick'], ['photons', 's-amb dash']]), 'Radial profiles of the acoustic wave');
    ro([['stage', t < 0.02 ? 'initial bump' : t < tr ? 'sound wave travelling' : t < 0.55 ? 'recombination: shell stops' : t < 0.95 ? 'gravity mixes the two' : 'today: common pattern'], ['shell radius', rad.toFixed(0) + ' Mpc']]);
  };
  animate(root, ctl, dt => { if (s.hold > 0) { s.hold -= dt; if (s.hold <= 0) s.t = 0; } else { s.t = Math.min(1, s.t + dt / 8); if (s.t >= 1) s.hold = 2; } tctl.set(s.t); draw(); });
  tctl = slider(ctl, 'time', 0, 1, 0.01, s.t, f2, v => { s.t = v; s.hold = 0; draw(); });
  draw();
};
W.baoruler = root => {
  const { ctl, out, ro } = lab(root);
  const s = { z: 0.5, w: -1 };
  const rs = 147;
  const draw = () => {
    const p = { Om: 0.31, Ode: 0.69, w0: s.w }, H0 = 68;
    const dm = z => COS.distances(z, p).dm * COS.CKMS / H0;
    const ang = z => rs / dm(z) * 180 / PI;
    const zs = range(0.1, 3.5, 60);
    const g = std({ h: 220, xr: [0.1, 3.5], yr: [0, 15], xticks: [0.5, 1, 1.5, 2, 2.5, 3, 3.5], yticks: [0, 5, 10, 15], xlabel: 'redshift z', ylabel: 'angle of the ruler (degrees)' });
    out.innerHTML = S(550, 272, g.frame() + g.curve(zs.map(z => [z, ang(z)]), 's-acc thick') + C(g.X(s.z), g.Y(Math.min(15, ang(s.z))), 6, 'f-pen'), 'Angular size of the BAO ruler');
    const dz = rs * H0 * COS.E(s.z, COS.full(p)) / COS.CKMS;
    ro([['angle across the sky', ang(s.z).toFixed(2) + '°'], ['redshift interval along sight', dz.toFixed(4)], ['transverse comoving distance', dm(s.z).toFixed(0) + ' Mpc'], ['H(z)', (H0 * COS.E(s.z, COS.full(p))).toFixed(0) + ' km/s/Mpc']]);
  };
  slider(ctl, 'redshift', 0.1, 3.5, 0.05, s.z, f2, v => { s.z = v; draw(); });
  slider(ctl, 'w', -1.5, -0.5, 0.05, s.w, f2, v => { s.w = v; draw(); });
  draw();
};
W.w0wa = root => {
  const { ctl, out, ro } = lab(root);
  const s = { w0: -0.838, wa: -0.62, Om: 0.31 };
  const sl = {};
  const draw = () => {
    const w = z => s.w0 + s.wa * z / (1 + z);
    const p = { Om: s.Om, Ode: 1 - s.Om, w0: s.w0, wa: s.wa }, L0 = { Om: s.Om, Ode: 1 - s.Om };
    const zs = range(0, 3, 90);
    const diff = z => 100 * (COS.distances(z, p).dm / COS.distances(z, L0).dm - 1);
    const a = Plot({ x0: 56, y0: 30, w: 220, h: 200, xr: [0, 3], yr: [-2.4, 0], xticks: [0, 1, 2, 3], yticks: [-2, -1, 0], xlabel: 'redshift z' });
    const b = Plot({ x0: 336, y0: 30, w: 220, h: 200, xr: [0, 3], yr: [-8, 8], xticks: [0, 1, 2, 3], yticks: [-5, 0, 5], xlabel: 'redshift z' });
    out.innerHTML = S(575, 275, a.frame() + b.frame() + L(a.X(0), a.Y(-1), a.X(3), a.Y(-1), 's-mut dash') + a.curve(zs.map(z => [z, w(z)]), 's-acc thick') + L(b.X(0), b.Y(0), b.X(3), b.Y(0), 's-mut dash') + b.curve(zs.slice(1).map(z => [z, diff(z)]), 's-pen thick') + T(166, 18, 'w(z)', 'tb') + T(446, 18, 'distance vs ΛCDM (%)', 'tb'), 'Equation of state and distance change');
    const q0 = 0.5 * s.Om + 0.5 * (1 + 3 * s.w0) * (1 - s.Om);
    const frac = s.wa !== 0 ? (-1 - s.w0) / s.wa : -1;
    ro([['q₀', f2(q0) + (q0 < 0 ? ' (accelerating)' : ' (slowing)')], ['w crosses −1 at', frac > 0 && frac < 1 ? 'z ≈ ' + f2(frac / (1 - frac)) : 'never in the past'], ['w at high redshift', f2(s.w0 + s.wa)]]);
  };
  const sets = [[-1, 0], [-0.838, -0.62], [-0.667, -1.09], [-0.752, -0.86], [-0.42, -1.75]];
  choice(ctl, ['ΛCDM', '+Pantheon+', '+Union3', '+DESY5', 'DESI+CMB only'], k => { [s.w0, s.wa] = sets[k]; sl.w0.set(s.w0); sl.wa.set(s.wa); draw(); }, 1);
  sl.w0 = slider(ctl, 'w₀', -1.5, -0.2, 0.001, s.w0, v => v.toFixed(3), v => { s.w0 = v; draw(); });
  sl.wa = slider(ctl, 'wₐ', -2.5, 1, 0.01, s.wa, f2, v => { s.wa = v; draw(); });
  slider(ctl, 'Ωm', 0.2, 0.4, 0.005, s.Om, v => v.toFixed(3), v => { s.Om = v; draw(); });
  draw();
};
W.xsz = root => {
  const { ctl, out, ro } = lab(root);
  const s = { y: 1, sx: 1, th: 1, T: 1 };
  const draw = () => {
    const d = s.y ** 2 / (s.sx * s.th * s.T ** 1.5);
    const g = Plot({ x0: 62, y0: 12, w: 470, h: 90, xr: [0.2, 5], yr: [0, 1], xlog: true, xticks: [[0.25, '¼'], [0.5, '½'], [1, '1'], [2, '2'], [4, '4']], yticks: [], xlabel: 'inferred distance relative to the reference' });
    out.innerHTML = S(550, 150, g.frame() + L(g.X(1), g.y0, g.X(1), g.y0 + g.h, 's-mut dash') + C(g.X(Math.max(0.2, Math.min(5, d))), g.Y(0.5), 9, 'f-pen'), 'Inferred angular diameter distance');
    ro([['D_A factor', sci(d, 3)], ['H₀ then inferred (reference 70)', sci(70 / d, 3)], ['gas density factor', sci(s.y / (s.T * s.th * d), 3)]]);
  };
  slider(ctl, 'SZ signal y', 0.7, 1.4, 0.01, 1, f2, v => { s.y = v; draw(); });
  slider(ctl, 'X-ray brightness', 0.7, 1.4, 0.01, 1, f2, v => { s.sx = v; draw(); });
  slider(ctl, 'angular size', 0.7, 1.4, 0.01, 1, f2, v => { s.th = v; draw(); });
  slider(ctl, 'temperature', 0.7, 1.4, 0.01, 1, f2, v => { s.T = v; draw(); });
  draw();
};

/* ---------- chapter 6 ---------- */
W.budget = root => {
  const { ctl, out, ro } = lab(root);
  const items = [['stars', 7, 2, 'f-amb'], ['cold gas', 1.7, 0.4, 'f-acc'], ['hot galaxy haloes', 5, 3, 'f-ambsoft s-amb'], ['hot cluster gas', 4, 1.5, 'f-pen'], ['Lyman-α forest', 28, 11, 'f-accsoft s-acc'], ['warm WHIM', 15, 6, 'f-mutsoft s-mut'], ['hot WHIM', 24.5, 15.5, 'f-pensoft s-pen']];
  const on = [true, true, false, true, false, false, false];
  const draw = () => {
    let x = 20, b = R(20, 30, 520, 54, 's-ink', 4), sum = 0, err = 0;
    items.forEach(([name, v, e, cls], i) => {
      if (!on[i]) return;
      const w = 520 * v / 100;
      b += R(x, 30, Math.max(0, Math.min(w, 560 - x)), 54, cls);
      x += w; sum += v; err += e * e;
    });
    b += T(280, 20, 'all baryons expected from the CMB', 'tm') + T(20, 104, '0 %', 'small') + T(540, 104, '100 %', 'small');
    out.innerHTML = S(570, 112, b, 'Share of baryons accounted for');
    ro([['accounted for', sum.toFixed(1) + ' %'], ['still missing', Math.max(0, 100 - sum).toFixed(1) + ' %'], ['rough uncertainty', '± ' + Math.sqrt(err).toFixed(0) + ' %']]);
  };
  const wrap = add(ctl, 'span', 'row');
  wrap.style.margin = '0';
  items.forEach(([name, v], i) => {
    const btn = add(wrap, 'button', on[i] ? 'on' : '', name); btn.type = 'button'; btn.setAttribute('aria-pressed', on[i]);
    btn.onclick = () => { on[i] = !on[i]; btn.classList.toggle('on', on[i]); btn.setAttribute('aria-pressed', on[i]); draw(); };
  });
  draw();
};
W.lyaforest = root => {
  const { ctl, out, ro } = lab(root);
  const s = { z: 2.5 };
  const draw = () => {
    const la = 1215.67 * (1 + s.z), lb = 1025.72 * (1 + s.z);
    const lo = Math.max(900, lb - 200), hi = la * 1.07;
    const r = rng(33);
    // more absorbers per unit redshift at earlier times
    const n = Math.round(14 * Math.pow(1 + s.z, 1.7));
    const clouds = Array.from({ length: Math.min(n, 500) }, () => [1215.67 * (1 + s.z * r()), 0.15 + 0.85 * r() ** 2]);
    const f = l => { let v = 1 + 2.2 * Math.exp(-((l - la) ** 2) / (2 * (la * 0.008) ** 2)); if (l < la) for (const [c, d] of clouds) { const q = (l - c) / (hi * 0.0007); if (q > -4 && q < 4) v *= 1 - d * Math.exp(-q * q / 2); } return v; };
    const g = std({ h: 220, xr: [lo, hi], yr: [0, 3.5], xticks: range(0, 1, 4).map(t => Math.round((lo + (hi - lo) * t) / 50) * 50).filter(v => v > lo && v < hi), yticks: [0, 1, 2, 3], xlabel: 'observed wavelength (Å)', ylabel: 'relative flux' });
    out.innerHTML = S(550, 272, g.frame() + g.curve(range(lo, hi, 1400).map(l => [l, f(l)]), 's-ink') + L(g.X(la), g.y0, g.X(la), g.y0 + g.h, 's-amb dash') + T(g.X(la) - 6, g.y0 + 16, 'Lyα of the quasar', 'ta2 small', 'end'), 'Simulated Lyman alpha forest');
    ro([['quasar Lyα at', la.toFixed(0) + ' Å'], ['quasar Lyβ at', lb.toFixed(0) + ' Å'], ['band needed', la < 3100 ? 'ultraviolet, from space' : la < 7500 ? 'optical, from the ground' : 'near infrared']]);
  };
  slider(ctl, 'quasar redshift', 0.1, 6, 0.1, s.z, v => v.toFixed(1), v => { s.z = v; draw(); });
  draw();
};
W.ions = root => {
  const { ctl, out, ro } = lab(root);
  const s = { lt: 6 };
  // smooth stand-ins for collisional-equilibrium fractions: [name, centre, half-width low, high, peak]
  const ions = [['C IV', 5.02, 0.11, 0.14, 0.35], ['O VI', 5.48, 0.12, 0.2, 0.22], ['C V', 5.45, 0.28, 0.35, 0.99], ['O VII', 5.9, 0.35, 0.37, 0.99], ['O VIII', 6.38, 0.18, 0.28, 0.45], ['Ne IX', 6.2, 0.3, 0.37, 0.92]];
  const frac = ([, c, a, b, pk], lt) => { const w = lt < c ? a : b; return pk * Math.exp(-Math.pow(Math.abs(lt - c) / w, c === 5.9 || c === 5.45 || c === 6.2 ? 4 : 2)); };
  const draw = () => {
    const g = std({ h: 200, xr: [4.5, 7], yr: [0, 1.05], xticks: [4.5, 5, 5.5, 6, 6.5, 7], yticks: [0, 0.5, 1], xlabel: 'log₁₀ T (K)', ylabel: 'ion fraction' });
    let b = g.frame() + L(g.X(s.lt), g.y0, g.X(s.lt), g.y0 + g.h, 's-pen dash');
    const cls = ['s-amb dash', 's-pen', 's-amb', 's-acc thick', 's-ink', 's-mut'];
    ions.forEach((ion, i) => { b += g.curve(range(4.5, 7, 200).map(t => [t, frac(ion, t)]), cls[i]); b += T(g.X(ion[1]), g.Y(ion[4]) - 4, ion[0], 'small'); });
    out.innerHTML = S(550, 252, b, 'Ion fractions against temperature (illustrative)');
    const best = ions.map(i => [i[0], frac(i, s.lt)]).sort((x, y) => y[1] - x[1]);
    ro([['temperature', sci(10 ** s.lt, 1) + ' K'], ['kT', sci(8.617e-8 * 10 ** s.lt, 2) + ' keV'], ['most prominent', best[0][1] > 0.05 ? best[0][0] + (best[1][1] > 0.3 ? ', ' + best[1][0] : '') : 'higher ions'], ['phase', s.lt < 5 ? 'CGM' : s.lt < 5.7 ? 'warm' : s.lt < 6.3 ? 'hot WHIM' : 'cluster outskirts']]);
  };
  slider(ctl, 'log₁₀ T', 4.5, 7, 0.02, s.lt, f2, v => { s.lt = v; draw(); });
  draw();
};
W.emabs = root => {
  const { ctl, out, ro } = lab(root);
  const s = { d: 30 };
  const draw = () => {
    const g = std({ h: 220, xr: [1, 1e4], yr: [1e-8, 2], xlog: true, ylog: true, xticks: [[1, '1'], [10, '10'], [100, '100'], [1000, '10³'], [1e4, '10⁴']], yticks: [[1e-8, '10⁻⁸'], [1e-6, '10⁻⁶'], [1e-4, '10⁻⁴'], [1e-2, '0.01'], [1, '1']], xlabel: 'density / mean density', ylabel: 'signal relative to 10⁴' });
    const ds = logs(1, 1e4, 40);
    out.innerHTML = S(550, 272, g.frame() + g.curve(ds.map(d => [d, d / 1e4]), 's-acc thick') + g.curve(ds.map(d => [d, (d / 1e4) ** 2]), 's-pen thick') + L(g.X(s.d), g.y0, g.X(s.d), g.y0 + g.h, 's-mut dash') + key(g.X(1.5), g.Y(0.7), [['absorption ∝ n', 's-acc thick'], ['emission ∝ n²', 's-pen thick']]), 'Emission and absorption scaling');
    ro([['absorption signal', sci(s.d / 1e4, 2)], ['emission signal', sci((s.d / 1e4) ** 2, 2)], ['advantage of absorption', sci(1e4 / s.d, 2) + ' ×']]);
  };
  slider(ctl, 'log₁₀ over-density', 0, 4, 0.05, Math.log10(s.d), v => sci(10 ** v, 1), v => { s.d = 10 ** v; draw(); });
  draw();
};
W.resolution = root => {
  const { ctl, out, ro } = lab(root);
  const s = { fwhm: 130, v: 160 };
  const sl = {};
  // the iron He-like complex near 6.7 keV: [energy in eV, relative strength]
  const lines = [[6700.4, 1], [6682.3, 0.35], [6667.6, 0.4], [6636.6, 0.45]];
  const draw = () => {
    const sg = E0 => Math.hypot(s.fwhm / 2.3548, E0 * s.v / COS.CKMS);
    const f = e => lines.reduce((a, [E0, h]) => a + h * 3 / sg(E0) * Math.exp(-((e - E0) ** 2) / (2 * sg(E0) ** 2)), 0);
    const es = range(6580, 6760, 600), top = Math.max(...es.map(f)) * 1.15;
    const g = std({ h: 220, xr: [6580, 6760], yr: [0, top], xticks: [6600, 6650, 6700, 6750], yticks: [], xlabel: 'energy (eV, rest frame)', ylabel: 'counts' });
    let b = g.frame() + g.curve(es.map(e => [e, f(e)]), 's-acc thick');
    for (const [E0] of lines) b += L(g.X(E0), g.y0 + g.h - 10, g.X(E0), g.y0 + g.h, 's-pen thick');
    out.innerHTML = S(550, 272, b, 'Iron line complex at a chosen energy resolution');
    ro([['resolving power E/ΔE', (6700 / s.fwhm).toFixed(0)], ['line width from motion', (6700 * s.v / COS.CKMS).toFixed(1) + ' eV (σ)'], ['four lines separable?', Math.hypot(s.fwhm, 2.355 * 6700 * s.v / COS.CKMS) < 22 ? 'yes' : 'blended']]);
  };
  choice(ctl, ['CCD', 'XRISM Resolve', 'X-IFU'], k => { s.fwhm = [130, 5, 3][k]; sl.f.set(s.fwhm); draw(); });
  sl.f = slider(ctl, 'resolution FWHM (eV)', 2, 160, 1, s.fwhm, v => v.toFixed(0), v => { s.fwhm = v; draw(); });
  slider(ctl, 'gas velocity σ (km/s)', 0, 800, 10, s.v, v => v.toFixed(0), v => { s.v = v; draw(); });
  draw();
};
