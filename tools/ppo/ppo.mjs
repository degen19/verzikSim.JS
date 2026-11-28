// PPO for Maiden decisions in the sim, starting with the melee's Dinh's timing (hold a swing, or go now).
// The engine asks globalThis.__dinPolicy at each value-timed Dinh's decision; with no policy it keeps its rule
// (hold while a swing later is worth 97% of now or more). Episode = one room; reward = -(her death tick).
//
//   node tools/ppo/ppo.mjs <team 3|4> [iterations=60] [episodes=192] [eval=800]
//
// Writes tools/ppo/out/dinh-<team>.json (weights, training curve, evaluation against the rule).
import { mkdirSync, writeFileSync } from 'node:fs';
import { runMaiden, MAIDEN_HP } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf } from './team.mjs';

const team = Number(process.argv[2] || 3);
const ITERS = Number(process.argv[3] || 60);
const EPISODES = Number(process.argv[4] || 192);
const EVAL = Number(process.argv[5] || 800);
const HIDDEN = 32, LR = 3e-3, CLIP = 0.2, EPOCHS = 6, ENT = 0.01, VCOEF = 0.5;

/* ---- features: what the rule sees, and what's walking in */
function features(o) {
  const n = o.now, l = o.later, alive = o.crabs.filter((c) => c.alive && c.leaked == null);
  const soon = alive.filter((c) => o.reach(c) <= o.t + 6).length, mid = alive.filter((c) => o.reach(c) <= o.t + 11).length;
  return [
    (o.t - (o.proc50 ?? o.t)) / 30, (o.split ?? 25) / 30, (o.sw50 || 0) / 4, (o.spec ?? 100) / 100,
    n.value / 600, l.value / 600, n.n / 10, l.n / 10, Math.max(-1, Math.min(1, l.value / Math.max(1, n.value) - 1)),
    o.hp / MAIDEN_HP[o.team], alive.length / 16, soon / 8, mid / 8, n.key === 'maiden' ? 1 : 0, l.key === 'maiden' ? 1 : 0, 1,
  ];
}
const IN = 16;

/* ---- a small MLP: IN -> HIDDEN (tanh) -> 1 */
const randn = (r) => Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r());
function net(seed, outScale) {
  const r = new Rng(seed), rnd = () => r.random();
  const W1 = Array.from({ length: HIDDEN }, () => Array.from({ length: IN }, () => randn(rnd) * Math.sqrt(1 / IN)));
  const b1 = new Array(HIDDEN).fill(0), W2 = Array.from({ length: HIDDEN }, () => randn(rnd) * outScale), b2 = [0];
  return { W1, b1, W2, b2 };
}
function fwd(p, x) {
  const h = p.W1.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * x[j], p.b1[i])));
  return { h, y: h.reduce((s, v, i) => s + v * p.W2[i], p.b2[0]) };
}
/** Gradient of dL/dy = g at x, accumulated into G. */
function back(p, x, h, g, G) {
  for (let i = 0; i < HIDDEN; i++) {
    G.W2[i] += g * h[i];
    const dh = g * p.W2[i] * (1 - h[i] * h[i]);
    G.b1[i] += dh;
    for (let j = 0; j < IN; j++) G.W1[i][j] += dh * x[j];
  }
  G.b2[0] += g;
}
const zeros = (p) => ({ W1: p.W1.map((r) => r.map(() => 0)), b1: p.b1.map(() => 0), W2: p.W2.map(() => 0), b2: [0] });
function adam(p, G, st, n) {
  st.t = (st.t || 0) + 1;
  const b1 = 0.9, b2 = 0.999, eps = 1e-8, c1 = 1 - b1 ** st.t, c2 = 1 - b2 ** st.t;
  const step = (arr, g, m, v, i) => {
    const gi = g[i] / n;
    m[i] = b1 * m[i] + (1 - b1) * gi; v[i] = b2 * v[i] + (1 - b2) * gi * gi;
    arr[i] -= LR * (m[i] / c1) / (Math.sqrt(v[i] / c2) + eps);
  };
  st.m ||= zeros(p); st.v ||= zeros(p);
  for (let i = 0; i < HIDDEN; i++) { for (let j = 0; j < IN; j++) step(p.W1[i], G.W1[i], st.m.W1[i], st.v.W1[i], j); step(p.b1, G.b1, st.m.b1, st.v.b1, i); step(p.W2, G.W2, st.m.W2, st.v.W2, i); }
  step(p.b2, G.b2, st.m.b2, st.v.b2, 0);
}
const sig = (z) => 1 / (1 + Math.exp(-z));

const pi = net('pi', 0.01), vf = net('vf', 0.1), piSt = {}, vfSt = {};

/** One room; mode 'sample' | 'greedy' | 'rule'. Returns the room's result and the decisions taken. */
function room(seed, mode) {
  const steps = [];
  globalThis.__dinPolicy = mode === 'rule' ? null : (o) => {
    const x = features(o), { h, y } = fwd(pi, x), p = sig(y);
    const hold = mode === 'greedy' ? p > 0.5 : Math.random() < p;
    if (mode === 'sample') steps.push({ x, a: hold ? 1 : 0, logp: Math.log(hold ? p : 1 - p), v: fwd(vf, x).y });
    return hold;
  };
  const r = runMaiden(teamOf(team), team, new Rng(seed), null, optsOf(team));
  globalThis.__dinPolicy = null;
  return { r, steps };
}

/* ---- training */
const curve = [];
const base = (() => { let s = 0; for (let i = 0; i < 64; i++) s += room(`base#${i}`, 'rule').r.dead; return s / 64; })();
const t0 = Date.now();
for (let it = 0; it < ITERS; it++) {
  const batch = [], deads = [];
  for (let e = 0; e < EPISODES; e++) {
    const { r, steps } = room(`train#${it}#${e}`, 'sample');
    deads.push(r.dead);
    const R = -(r.dead - base) / 10;
    for (const s of steps) batch.push({ ...s, R });
  }
  if (!batch.length) { console.log('no Dinh decisions taken'); break; }
  const adv = batch.map((s) => s.R - s.v), mu = adv.reduce((a, b) => a + b, 0) / adv.length;
  const sd = Math.sqrt(adv.reduce((a, b) => a + (b - mu) ** 2, 0) / adv.length) || 1;
  batch.forEach((s, i) => { s.A = (adv[i] - mu) / sd; });
  for (let ep = 0; ep < EPOCHS; ep++) {
    const Gp = zeros(pi), Gv = zeros(vf);
    for (const s of batch) {
      const { h, y } = fwd(pi, s.x), p = sig(y), logp = Math.log(s.a ? p : 1 - p), ratio = Math.exp(logp - s.logp);
      // d(-min(ratio A, clip(ratio) A))/dy, plus the entropy bonus's gradient
      const clipped = (s.A > 0 && ratio > 1 + CLIP) || (s.A < 0 && ratio < 1 - CLIP);
      const dlogp = s.a ? 1 - p : -p;
      let g = clipped ? 0 : -s.A * ratio * dlogp;
      const dEnt = -p * (1 - p) * Math.log(p / (1 - p));
      g -= ENT * dEnt;
      back(pi, s.x, h, g, Gp);
      const fv = fwd(vf, s.x);
      back(vf, s.x, fv.h, VCOEF * 2 * (fv.y - s.R), Gv);
    }
    adam(pi, Gp, piSt, batch.length); adam(vf, Gv, vfSt, batch.length);
  }
  const holdRate = batch.reduce((a, s) => a + s.a, 0) / batch.length, md = deads.reduce((a, b) => a + b, 0) / deads.length;
  curve.push({ it, dead: +md.toFixed(2), decisions: batch.length, hold: +holdRate.toFixed(3) });
  if (it % 5 === 0 || it === ITERS - 1) console.log(`team ${team} iter ${it}: mean dead ${md.toFixed(2)} (rule ~${base.toFixed(1)}), ${batch.length} decisions, hold ${(holdRate * 100).toFixed(0)}%, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

/* ---- evaluation on held-out seeds: the rule vs the learned policy (greedy) */
const ev = { rule: [], ppo: [] };
for (let i = 0; i < EVAL; i++) {
  for (const m of ['rule', 'ppo']) { const { r } = room(`eval#${i}`, m === 'ppo' ? 'greedy' : 'rule'); ev[m].push({ dead: r.dead, leaks: r.leaks }); }
}
const mean = (a, f) => a.reduce((s, x) => s + f(x), 0) / a.length;
const diffs = ev.ppo.map((x, i) => x.dead - ev.rule[i].dead), dm = mean(diffs, (x) => x), dse = Math.sqrt(mean(diffs, (x) => (x - dm) ** 2) / diffs.length);
const result = {
  team, iters: ITERS, episodes: EPISODES, eval: EVAL,
  rule: { dead: +mean(ev.rule, (x) => x.dead).toFixed(2), leaks: +mean(ev.rule, (x) => x.leaks).toFixed(2) },
  ppo: { dead: +mean(ev.ppo, (x) => x.dead).toFixed(2), leaks: +mean(ev.ppo, (x) => x.leaks).toFixed(2) },
  diff: { dead: +dm.toFixed(2), se: +dse.toFixed(2) },
};
console.log(JSON.stringify(result));
mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
writeFileSync(new URL(`./out/dinh-${team}.json`, import.meta.url), JSON.stringify({ ...result, curve, pi, vf }));
