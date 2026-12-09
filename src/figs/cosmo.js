// Cosmology and astrophysics formulas shared by the static figures and the interactive tools.
// Equation numbers in the comments follow the lecture script.
const CKMS = 299792.458;           // speed of light, km/s
const HUBBLE_TIME_GYR = 977.792;   // 1/H0 in Gyr for H0 = 1 km/s/Mpc

// p = { Om, Ode, w0, wa, Or }; curvature follows from the closure relation (2.63)
const full = p => {
  const q = Object.assign({ Om: 0.3, Ode: 0.7, w0: -1, wa: 0, Or: 0 }, p);
  q.Ok = 1 - q.Om - q.Ode - q.Or;
  if (Math.abs(q.Ok) < 1e-9) q.Ok = 0;
  return q;
};
// dark energy density relative to today, CPL form (2.47)
const rhoDE = (a, p) => Math.pow(a, -3 * (1 + p.w0 + p.wa)) * Math.exp(-3 * p.wa * (1 - a));
const E2a = (a, p) => p.Or / a ** 4 + p.Om / a ** 3 + p.Ok / a ** 2 + p.Ode * rhoDE(a, p);
const E = (z, p) => Math.sqrt(Math.max(E2a(1 / (1 + z), p), 1e-12));

function simpson(f, a, b, n = 200) {
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return s * h / 3;
}

// distances in units of the Hubble distance c/H0, eqs (2.80)-(2.87)
function distances(z, par) {
  const p = full(par);
  const dc = z > 0 ? simpson(x => 1 / E(x, p), 0, z) : 0;
  let dm = dc;
  if (p.Ok > 1e-9) dm = Math.sinh(Math.sqrt(p.Ok) * dc) / Math.sqrt(p.Ok);
  else if (p.Ok < -1e-9) dm = Math.sin(Math.sqrt(-p.Ok) * dc) / Math.sqrt(-p.Ok);
  return { dc, dm, da: dm / (1 + z), dl: dm * (1 + z) };
}
// lookback time in units of 1/H0
const lookback = (z, par) => { const p = full(par); return z > 0 ? simpson(x => 1 / ((1 + x) * E(x, p)), 0, z) : 0; };
// age at scale factor a in units of 1/H0
const age = (a, par) => { const p = full(par); return simpson(x => (x <= 0 ? 0 : 1 / (x * Math.sqrt(Math.max(E2a(x, p), 1e-12)))), 0, a, 600); };

// scale factor against time (units 1/H0, zero today), integrating da/dt = aE
function history(par, tFwd = 2, aMax = 6) {
  const p = full(par);
  const rate = a => { const e2 = E2a(a, p); return e2 > 0 ? a * Math.sqrt(e2) : 0; };
  const run = (dir, limit) => {
    const pts = [];
    let a = 1, t = 0;
    while (Math.abs(t) < limit) {
      const r = rate(a);
      if (r === 0) break;
      const dt = dir * Math.min(0.005, 0.01 * a / r);
      const k = rate(a + 0.5 * dt * r);
      a += dt * k; t += dt;
      if (a <= 0.002 || a > aMax || !isFinite(a)) { if (a > aMax) pts.push([t, a]); break; }
      pts.push([t, a]);
    }
    return pts;
  };
  return run(-1, 3).reverse().concat([[0, 1]], run(1, tFwd));
}

// linear growth: integrates (2.112) from deep in matter domination; returns D(a)
function growth(par) {
  const p = full(par);
  const a0 = 1e-3, n = 700, h = Math.log(1 / a0) / n;
  const dlnE = a => (Math.log(E2a(a * 1.0005, p)) - Math.log(E2a(a / 1.0005, p))) / (2 * Math.log(1.0005)) / 2;
  // variables: D and G = dD/dln a
  const f = (x, y) => {
    const a = Math.exp(x), Oma = p.Om / a ** 3 / E2a(a, p);
    return [y[1], -(2 + dlnE(a)) * y[1] + 1.5 * Oma * y[0]];
  };
  let x = Math.log(a0), y = [a0, a0];
  const table = [[a0, a0]];
  for (let i = 0; i < n; i++) {
    const k1 = f(x, y), k2 = f(x + h / 2, [y[0] + h / 2 * k1[0], y[1] + h / 2 * k1[1]]);
    const k3 = f(x + h / 2, [y[0] + h / 2 * k2[0], y[1] + h / 2 * k2[1]]), k4 = f(x + h, [y[0] + h * k3[0], y[1] + h * k3[1]]);
    y = [y[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    x += h;
    table.push([Math.exp(x), y[0]]);
  }
  const D = a => {
    if (a <= a0) return a;
    const i = Math.min(n - 1, Math.floor(Math.log(a / a0) / h));
    const [a1, d1] = table[i], [a2, d2] = table[i + 1];
    return d1 + (d2 - d1) * (a - a1) / (a2 - a1);
  };
  return D;
}

// linear density threshold at virialisation, (2.146)-(2.147), flat universe with constant w
function deltaCv(z, par) {
  const p = full(par), w = p.w0;
  const al = 0.353 * w ** 4 + 1.044 * w ** 3 + 1.128 * w ** 2 + 0.555 * w + 0.131;
  const oz = p.Om * (1 + z) ** 3 / E(z, p) ** 2;
  return 3 / 20 * Math.pow(12 * Math.PI, 2 / 3) * (1 + al * Math.log10(oz));
}

// BBKS transfer function (2.133)-(2.135); k in h/Mpc
function transfer(k, Om, h, Ob) {
  const G = Om * h * Math.exp(-Ob - Math.sqrt(h / 0.5) * Ob / Om);
  const q = k / G;
  return Math.log(1 + 2.34 * q) / (2.34 * q) * Math.pow(1 + 3.89 * q + (16.1 * q) ** 2 + (5.46 * q) ** 3 + (6.71 * q) ** 4, -0.25);
}
const tophat = x => (x < 1e-3 ? 1 - x * x / 10 : 3 * (Math.sin(x) - x * Math.cos(x)) / x ** 3);   // (2.158)

// Press-Schechter mass function, (2.150)-(2.157). Masses in Msun/h, number densities in (h/Mpc)^3
function massFunction({ Om = 0.3, s8 = 0.8, h = 0.7, Ob = 0.045, n = 0.96, w0 = -1, z = 0 } = {}) {
  const rho = 2.775e11 * Om;
  const lk = [-4, 2.3], N = 420, dl = (lk[1] - lk[0]) / N;
  const ks = [], pk = [];
  for (let i = 0; i <= N; i++) { const k = 10 ** (lk[0] + i * dl); ks.push(k); pk.push(k ** (3 + n) * transfer(k, Om, h, Ob) ** 2); }
  const raw = R => { let s = 0; for (let i = 0; i <= N; i++) s += pk[i] * tophat(ks[i] * R) ** 2 * (i === 0 || i === N ? 0.5 : 1); return s; };
  const norm = s8 * s8 / raw(8);
  const sigma = M => Math.sqrt(norm * raw(Math.cbrt(3 * M / (4 * Math.PI * rho))));
  const par = { Om, Ode: 1 - Om, w0 };
  const D = growth(par);
  const dc = deltaCv(z, par) * D(1) / D(1 / (1 + z));
  const dndlnM = M => {
    const s = sigma(M), dlns = (Math.log(sigma(M * 1.02)) - Math.log(sigma(M / 1.02))) / (2 * Math.log(1.02));
    return Math.sqrt(2 / Math.PI) * rho / M * (dc / s) * Math.abs(dlns) * Math.exp(-dc * dc / (2 * s * s));
  };
  return { sigma, dndlnM, dc };
}

// Planck law: spectral radiance in MJy/sr against wavenumber in 1/cm
const planckMJy = (nuCm, T) => {
  const h = 6.62607015e-34, c = 2.99792458e8, k = 1.380649e-23, nu = nuCm * 100 * c;
  return 2 * h * nu ** 3 / c ** 2 / (Math.exp(h * nu / (k * T)) - 1) * 1e20;
};

// Saha ionisation fraction of pure hydrogen at redshift z
function saha(z, obh2 = 0.0224, T0 = 2.7255) {
  const T = T0 * (1 + z), k = 1.380649e-23, me = 9.1093837e-31, hbar = 1.054571817e-34, EB = 13.605693 * 1.602176634e-19;
  const nH = 0.76 * obh2 * 1.8784e-26 / 1.6726e-27 * (1 + z) ** 3;
  const S = Math.pow(me * k * T / (2 * Math.PI * hbar * hbar), 1.5) * Math.exp(-EB / (k * T)) / nH;
  return S > 1e12 ? 1 : (-S + Math.sqrt(S * S + 4 * S)) / 2;
}

// comoving sound horizon at redshift z in Mpc, radiation and baryons included
function soundHorizon({ obh2 = 0.0224, omh2 = 0.143, z = 1090 } = {}) {
  const ogh2 = 2.47e-5, orh2 = ogh2 * 1.69;
  const f = a => {
    const R = 0.75 * obh2 / ogh2 * a;
    return 1 / Math.sqrt(3 * (1 + R)) / Math.sqrt(omh2 * a + orh2);
  };
  return CKMS / 100 * simpson(f, 0, 1 / (1 + z), 400);
}

// sound horizon, comoving distance to last scattering and the acoustic multipole
function acousticScale({ obh2 = 0.0224, omh2 = 0.143, h = 0.674, Ok = 0, w0 = -1, z = 1090 } = {}) {
  const orh2 = 4.18e-5, Om = omh2 / (h * h), Or = orh2 / (h * h);
  const p = full({ Om, Or, Ode: 1 - Om - Or - Ok, w0 });
  // integrate in u = sqrt(a), which keeps the integrand smooth towards early times
  const dc = simpson(u => 2 / (u ** 3 * Math.sqrt(Math.max(E2a(u * u, p), 1e-12))), Math.sqrt(1 / (1 + z)), 1, 800);
  let dm = dc;
  if (p.Ok > 1e-9) dm = Math.sinh(Math.sqrt(p.Ok) * dc) / Math.sqrt(p.Ok);
  else if (p.Ok < -1e-9) dm = Math.sin(Math.sqrt(-p.Ok) * dc) / Math.sqrt(-p.Ok);
  const D = dm * CKMS / (100 * h), rs = soundHorizon({ obh2, omh2, z });
  return { rs, dm: D, la: Math.PI * D / rs, theta: rs / D };
}

// Qualitative model of the temperature spectrum l(l+1)C_l/2pi in microkelvin^2.
// A smooth curve through the observed extrema, rescaled with the trends described in the script.
// It is a teaching aid, not a Boltzmann solver.
const REF_LA = 301.5;
function cmbSpectrum({ obh2 = 0.0224, omh2 = 0.143, ns = 0.965, amp = 1, tau = 0.055, la = REF_LA } = {}) {
  const b = obh2 / 0.0224, m = 0.143 / omh2;
  const odd = Math.pow(b, 0.42), even = Math.pow(b, -0.38), drive = n => Math.pow(m, [0.22, 0.45, 0.62, 0.65, 0.68][n - 1]);
  const f1 = odd * drive(1), f2 = even * drive(2), f3 = odd * drive(3), f4 = even * drive(4), f5 = odd * drive(5);
  const mean = (x, y) => Math.sqrt(x * y);
  // [multipole, height, factor]
  const pts = [[2, 1050, 1], [12, 860, 1], [220, 5750, f1], [412, 1710, mean(f1, f2)], [537, 2560, f2], [675, 1770, mean(f2, f3)], [813, 2520, f3],
    [1010, 1030, mean(f3, f4)], [1125, 1250, f4], [1305, 700, mean(f4, f5)], [1425, 820, f5], [1720, 345, f5], [2050, 225, f5], [2600, 85, f5]];
  const shift = la / REF_LA;
  return l => {
    const x = l > 40 ? l / shift : l / (1 + (shift - 1) * Math.max(0, (l - 12) / 28));
    let i = 0;
    while (i < pts.length - 2 && pts[i + 1][0] < x) i++;
    const [x1, y1, c1] = pts[i], [x2, y2, c2] = pts[i + 1];
    const t = Math.max(0, Math.min(1, (x - x1) / (x2 - x1))), u = (1 - Math.cos(Math.PI * t)) / 2;
    const v = y1 * c1 + (y2 * c2 - y1 * c1) * u;
    const damp = Math.exp((Math.pow(l / 1400, 2) - Math.pow(l / (1400 * Math.pow(b, 0.22)), 2)) * 0.9);
    const ramp = Math.max(0, Math.min(1, Math.log(l / 8) / Math.log(8)));
    return v * amp * damp * Math.pow(l / 550, ns - 0.965) * Math.exp(-2 * (tau - 0.055) * ramp);
  };
}

module.exports = { acousticScale, cmbSpectrum, CKMS, HUBBLE_TIME_GYR, full, rhoDE, E2a, E, simpson, distances, lookback, age, history, growth, deltaCv, transfer, tophat, massFunction, planckMJy, saha, soundHorizon };
