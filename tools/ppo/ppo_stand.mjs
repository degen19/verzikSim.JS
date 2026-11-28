// PPO for the freezers' stand before a proc: within 8% of the 50s / 30s line, with a freeze next on their list, each tick
// they're free they attack (0), stand (1) or preload a barrage on the pile (2, only when the rule could). The rule:
// stand (or preload) when a proc could come before they're off cooldown (1 in 4), or the trio mage within 1.5% of it.
// Starts at the rule (a fixed prior on its action) and learns where to leave it.
//
//   node tools/ppo/ppo_stand.mjs <team 3|4> [iterations=60] [episodes=192] [eval=2000]
import { mkdirSync, writeFileSync } from 'node:fs';
import { runMaiden } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf } from './team.mjs';

const team = Number(process.argv[2] || 3);
const ITERS = Number(process.argv[3] || 60);
const EPISODES = Number(process.argv[4] || 192);
const EVAL = Number(process.argv[5] || 2000);
const K = 3, HIDDEN = 32, LR = 3e-3, CLIP = 0.2, EPOCHS = 6, ENT = 0.01, VCOEF = 0.5, PRIOR = 3;

const ruleAct = (o) => (o.risk || o.near ? (o.canPre ? 2 : 1) : 0);
function features(o) {
  const c = String(o.cur), r = ruleAct(o);
  return [
    o.margin * 10, o.S / 6, o.by / 6, o.risk ? 1 : 0, o.near ? 1 : 0, o.canPre ? 1 : 0, Math.min(o.pile, 300) / 100, Math.max(-3, Math.min(6, o.dn)) / 6,
    o.inFlight * 10, o.sd * 10, o.phase === 50 ? 1 : 0, o.phase === 30 ? 1 : 0, o.quad ? 1 : 0,
    /^tb/.test(c) ? 1 : 0, /^zcb/.test(c) ? 1 : 0, r === 0 ? 1 : 0, r === 1 ? 1 : 0, r === 2 ? 1 : 0, 1,
  ];
}
const IN = 19;

const randn = (r) => Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r());
function net(seed, nOut, outScale) {
  const r = new Rng(seed), rnd = () => r.random();
  return {
    W1: Array.from({ length: HIDDEN }, () => Array.from({ length: IN }, () => randn(rnd) * Math.sqrt(1 / IN))), b1: new Array(HIDDEN).fill(0),
    W2: Array.from({ length: nOut }, () => Array.from({ length: HIDDEN }, () => randn(rnd) * outScale)), b2: new Array(nOut).fill(0),
  };
}
function fwd(p, x) {
  const h = p.W1.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * x[j], p.b1[i])));
  return { h, y: p.W2.map((row, k) => row.reduce((s, w, i) => s + w * h[i], p.b2[k])) };
}
function back(p, x, h, gy, G) {
  for (let i = 0; i < HIDDEN; i++) {
    let dh = 0;
    for (let k = 0; k < gy.length; k++) { G.W2[k][i] += gy[k] * h[i]; dh += gy[k] * p.W2[k][i]; }
    dh *= 1 - h[i] * h[i];
    G.b1[i] += dh;
    for (let j = 0; j < IN; j++) G.W1[i][j] += dh * x[j];
  }
  for (let k = 0; k < gy.length; k++) G.b2[k] += gy[k];
}
const zeros = (p) => ({ W1: p.W1.map((r) => r.map(() => 0)), b1: p.b1.map(() => 0), W2: p.W2.map((r) => r.map(() => 0)), b2: p.b2.map(() => 0) });
function adam(p, G, st, n) {
  st.t = (st.t || 0) + 1;
  const b1 = 0.9, b2 = 0.999, eps = 1e-8, c1 = 1 - b1 ** st.t, c2 = 1 - b2 ** st.t;
  st.m ||= zeros(p); st.v ||= zeros(p);
  const step = (arr, g, m, v, i) => { const gi = g[i] / n; m[i] = b1 * m[i] + (1 - b1) * gi; v[i] = b2 * v[i] + (1 - b2) * gi * gi; arr[i] -= LR * (m[i] / c1) / (Math.sqrt(v[i] / c2) + eps); };
  for (let i = 0; i < HIDDEN; i++) { for (let j = 0; j < IN; j++) step(p.W1[i], G.W1[i], st.m.W1[i], st.v.W1[i], j); step(p.b1, G.b1, st.m.b1, st.v.b1, i); }
  for (let k = 0; k < p.W2.length; k++) { for (let i = 0; i < HIDDEN; i++) step(p.W2[k], G.W2[k], st.m.W2[k], st.v.W2[k], i); step(p.b2, G.b2, st.m.b2, st.v.b2, k); }
}

const pi = net('pi', K, 0.01), vf = net('vf', 1, 0.1), piSt = {}, vfSt = {};
function probs(x, can) {
  const f = fwd(pi, x), z = f.y.map((v, k) => (k === 2 && !can ? -Infinity : v + PRIOR * x[15 + k]));
  const m = Math.max(...z), e = z.map((v) => (v === -Infinity ? 0 : Math.exp(v - m))), s = e.reduce((a, b) => a + b, 0);
  return { f, p: e.map((v) => v / s) };
}

function room(seed, mode) {
  const steps = []; let off = 0;
  globalThis.__standPolicy = mode === 'rule' ? null : (o) => {
    const x = features(o), { p } = probs(x, o.canPre);
    let a;
    if (mode === 'greedy') a = p.indexOf(Math.max(...p));
    else { let u = Math.random(); a = 0; while (a < K - 1 && (u -= p[a]) > 0) a++; if (p[a] === 0) a = p.indexOf(Math.max(...p)); }
    if (a !== ruleAct(o)) off++;
    if (mode === 'sample') steps.push({ x, can: o.canPre, a, logp: Math.log(p[a]), v: fwd(vf, x).y[0] });
    return a;
  };
  const r = runMaiden(teamOf(team), team, new Rng(seed), null, optsOf(team));
  globalThis.__standPolicy = null;
  return { r, steps, off };
}

const base = (() => { let s = 0; for (let i = 0; i < 64; i++) s += room(`base#${i}`, 'rule').r.dead; return s / 64; })();
const curve = [], t0 = Date.now();
for (let it = 0; it < ITERS; it++) {
  const batch = [], deads = []; let off = 0;
  for (let e = 0; e < EPISODES; e++) {
    const { r, steps, off: o } = room(`train#${it}#${e}`, 'sample');
    deads.push(r.dead); off += o;
    for (const s of steps) batch.push({ ...s, R: -(r.dead - base) / 10 });
  }
  const adv = batch.map((s) => s.R - s.v), mu = adv.reduce((a, b) => a + b, 0) / adv.length;
  const sd = Math.sqrt(adv.reduce((a, b) => a + (b - mu) ** 2, 0) / adv.length) || 1;
  batch.forEach((s, i) => { s.A = (adv[i] - mu) / sd; });
  for (let ep = 0; ep < EPOCHS; ep++) {
    const Gp = zeros(pi), Gv = zeros(vf);
    for (const s of batch) {
      const { f, p } = probs(s.x, s.can), logp = Math.log(p[s.a]), ratio = Math.exp(logp - s.logp);
      const clipped = (s.A > 0 && ratio > 1 + CLIP) || (s.A < 0 && ratio < 1 - CLIP);
      const H = -p.reduce((a, q) => a + (q > 0 ? q * Math.log(q) : 0), 0);
      const gy = p.map((q, k) => {
        if (q === 0) return 0;
        let g = clipped ? 0 : -s.A * ratio * ((k === s.a ? 1 : 0) - q);
        g -= ENT * (-q * (Math.log(q) + H));
        return g;
      });
      back(pi, s.x, f.h, gy, Gp);
      const fv = fwd(vf, s.x);
      back(vf, s.x, fv.h, [VCOEF * 2 * (fv.y[0] - s.R)], Gv);
    }
    adam(pi, Gp, piSt, batch.length); adam(vf, Gv, vfSt, batch.length);
  }
  const md = deads.reduce((a, b) => a + b, 0) / deads.length;
  curve.push({ it, dead: +md.toFixed(2), decisions: batch.length, offRule: off });
  if (it % 5 === 0 || it === ITERS - 1) console.log(`team ${team} iter ${it}: mean dead ${md.toFixed(2)} (rule ~${base.toFixed(1)}), ${batch.length} decisions, ${off} off the rule, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

const ev = { rule: [], ppo: [] }; let offEval = 0;
for (let i = 0; i < EVAL; i++) {
  ev.rule.push(room(`eval#${i}`, 'rule').r);
  const g = room(`eval#${i}`, 'greedy'); ev.ppo.push(g.r); offEval += g.off;
}
const mean = (a, f) => a.reduce((s, x) => s + f(x), 0) / a.length;
const diffs = ev.ppo.map((x, i) => x.dead - ev.rule[i].dead), dm = mean(diffs, (x) => x), dse = Math.sqrt(mean(diffs, (x) => (x - dm) ** 2) / diffs.length);
const result = {
  team, iters: ITERS, episodes: EPISODES, eval: EVAL, offRuleInEval: offEval,
  rule: { dead: +mean(ev.rule, (x) => x.dead).toFixed(2), leaks: +mean(ev.rule, (x) => x.leaks).toFixed(2) },
  ppo: { dead: +mean(ev.ppo, (x) => x.dead).toFixed(2), leaks: +mean(ev.ppo, (x) => x.leaks).toFixed(2) },
  diff: { dead: +dm.toFixed(2), se: +dse.toFixed(2) },
};
console.log(JSON.stringify(result));
mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
writeFileSync(new URL(`./out/stand-${team}.json`, import.meta.url), JSON.stringify({ ...result, curve, pi, vf }));
