// PPO for the Dinh's target and tile: at the Dinh's that goes out, a pick among every target the sim's rule considers
// (the 1s / 2s / 3s from each allowed side and tile, Maiden from her east side). Scores each candidate with a small
// MLP plus a fixed prior on the rule's own pick, so it starts at the rule and learns where to leave it.
//
//   node tools/ppo/ppo_pos.mjs <team 3|4> [iterations=60] [episodes=192] [eval=1000]
import { mkdirSync, writeFileSync } from 'node:fs';
import { runMaiden, MAIDEN_HP } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf } from './team.mjs';

const team = Number(process.argv[2] || 3);
const ITERS = Number(process.argv[3] || 60);
const EPISODES = Number(process.argv[4] || 192);
const EVAL = Number(process.argv[5] || 1000);
const HIDDEN = 24, LR = 3e-3, CLIP = 0.2, EPOCHS = 6, ENT = 0.01, VCOEF = 0.5, PRIOR = 3;
const SIDE = ['north', 'south', 'west', 'east', 'her'];

function cand(o, ctx) {
  const t = o.tgt, id = t ? t.id : '';
  return [
    o.n / 10, (o.n - ctx.maxN) / 3, o.sc / 600, o.sc / Math.max(1, ctx.best.value) - 1,
    ...SIDE.map((s) => (o.side === s ? 1 : 0)),
    t ? t.hp / 100 : 0, /^[NS]1/.test(id) ? 1 : 0, /^[NS]2/.test(id) ? 1 : 0, /^[NS]3/.test(id) ? 1 : 0,
    t && ctx.t <= t.frozenTo ? 1 : 0, o.key === ctx.best.key && o.pos[0] === ctx.best.pos[0] && o.pos[1] === ctx.best.pos[1] ? 1 : 0, 1,
  ];
}
const IN = 16;
const ctxv = (c) => [c.live.length / 16, (c.t % 1000) / 200];

/* ---- MLP: IN -> HIDDEN (tanh) -> 1 */
const randn = (r) => Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r());
function net(seed, nIn, outScale) {
  const r = new Rng(seed), rnd = () => r.random();
  return {
    W1: Array.from({ length: HIDDEN }, () => Array.from({ length: nIn }, () => randn(rnd) * Math.sqrt(1 / nIn))),
    b1: new Array(HIDDEN).fill(0), W2: Array.from({ length: HIDDEN }, () => randn(rnd) * outScale), b2: [0],
  };
}
function fwd(p, x) {
  const h = p.W1.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * x[j], p.b1[i])));
  return { h, y: h.reduce((s, v, i) => s + v * p.W2[i], p.b2[0]) };
}
function back(p, x, h, g, G) {
  for (let i = 0; i < HIDDEN; i++) {
    G.W2[i] += g * h[i];
    const dh = g * p.W2[i] * (1 - h[i] * h[i]);
    G.b1[i] += dh;
    for (let j = 0; j < x.length; j++) G.W1[i][j] += dh * x[j];
  }
  G.b2[0] += g;
}
const zeros = (p) => ({ W1: p.W1.map((r) => r.map(() => 0)), b1: p.b1.map(() => 0), W2: p.W2.map(() => 0), b2: [0] });
function adam(p, G, st, n) {
  st.t = (st.t || 0) + 1;
  const b1 = 0.9, b2 = 0.999, eps = 1e-8, c1 = 1 - b1 ** st.t, c2 = 1 - b2 ** st.t;
  st.m ||= zeros(p); st.v ||= zeros(p);
  const step = (arr, g, m, v, i) => { const gi = g[i] / n; m[i] = b1 * m[i] + (1 - b1) * gi; v[i] = b2 * v[i] + (1 - b2) * gi * gi; arr[i] -= LR * (m[i] / c1) / (Math.sqrt(v[i] / c2) + eps); };
  for (let i = 0; i < HIDDEN; i++) { for (let j = 0; j < p.W1[i].length; j++) step(p.W1[i], G.W1[i], st.m.W1[i], st.v.W1[i], j); step(p.b1, G.b1, st.m.b1, st.v.b1, i); step(p.W2, G.W2, st.m.W2, st.v.W2, i); }
  step(p.b2, G.b2, st.m.b2, st.v.b2, 0);
}

const pi = net('pi', IN, 0.01), vf = net('vf', 2, 0.1), piSt = {}, vfSt = {};
const logits = (xs) => xs.map((x) => { const f = fwd(pi, x); return { f, z: f.y + PRIOR * x[14] }; });
const softmax = (zs) => { const m = Math.max(...zs), e = zs.map((z) => Math.exp(z - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };

function room(seed, mode) {
  const steps = [], picks = { rule: 0, other: 0 };
  globalThis.__dinChoose = mode === 'rule' ? null : (c) => {
    const xs = c.all.map((o) => cand(o, c)), L = logits(xs), p = softmax(L.map((l) => l.z));
    let k;
    if (mode === 'greedy') k = p.indexOf(Math.max(...p));
    else { let u = Math.random(); k = 0; while (k < p.length - 1 && (u -= p[k]) > 0) k++; }
    if (xs[k][14]) picks.rule++; else picks.other++;
    if (mode === 'sample') steps.push({ xs, a: k, logp: Math.log(p[k]), cx: ctxv(c), v: fwd(vf, ctxv(c)).y });
    return k;
  };
  const r = runMaiden(teamOf(team), team, new Rng(seed), null, optsOf(team));
  globalThis.__dinChoose = null;
  return { r, steps, picks };
}

const base = (() => { let s = 0; for (let i = 0; i < 64; i++) s += room(`base#${i}`, 'rule').r.dead; return s / 64; })();
const curve = [], t0 = Date.now();
for (let it = 0; it < ITERS; it++) {
  const batch = [], deads = []; let off = 0;
  for (let e = 0; e < EPISODES; e++) {
    const { r, steps, picks } = room(`train#${it}#${e}`, 'sample');
    deads.push(r.dead); off += picks.other;
    for (const s of steps) batch.push({ ...s, R: -(r.dead - base) / 10 });
  }
  if (!batch.length) { console.log('no Dinh picks'); break; }
  const adv = batch.map((s) => s.R - s.v), mu = adv.reduce((a, b) => a + b, 0) / adv.length;
  const sd = Math.sqrt(adv.reduce((a, b) => a + (b - mu) ** 2, 0) / adv.length) || 1;
  batch.forEach((s, i) => { s.A = (adv[i] - mu) / sd; });
  for (let ep = 0; ep < EPOCHS; ep++) {
    const Gp = zeros(pi), Gv = zeros(vf);
    for (const s of batch) {
      const L = logits(s.xs), p = softmax(L.map((l) => l.z)), logp = Math.log(p[s.a]), ratio = Math.exp(logp - s.logp);
      const clipped = (s.A > 0 && ratio > 1 + CLIP) || (s.A < 0 && ratio < 1 - CLIP);
      const H = -p.reduce((a, q) => a + (q > 0 ? q * Math.log(q) : 0), 0);
      for (let j = 0; j < p.length; j++) {
        const dlogp = (j === s.a ? 1 : 0) - p[j];
        let g = clipped ? 0 : -s.A * ratio * dlogp;
        g -= ENT * (-p[j] * (Math.log(p[j] + 1e-12) + H));
        if (g !== 0) back(pi, s.xs[j], L[j].f.h, g, Gp);
      }
      const fv = fwd(vf, s.cx);
      back(vf, s.cx, fv.h, VCOEF * 2 * (fv.y - s.R), Gv);
    }
    adam(pi, Gp, piSt, batch.length); adam(vf, Gv, vfSt, batch.length);
  }
  const md = deads.reduce((a, b) => a + b, 0) / deads.length;
  curve.push({ it, dead: +md.toFixed(2), picks: batch.length, offRule: off });
  if (it % 5 === 0 || it === ITERS - 1) console.log(`team ${team} iter ${it}: mean dead ${md.toFixed(2)} (rule ~${base.toFixed(1)}), ${batch.length} picks, ${off} off the rule's, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

const ev = { rule: [], ppo: [] }; let offEval = 0;
for (let i = 0; i < EVAL; i++) {
  ev.rule.push(room(`eval#${i}`, 'rule').r);
  const g = room(`eval#${i}`, 'greedy'); ev.ppo.push(g.r); offEval += g.picks.other;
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
writeFileSync(new URL(`./out/dinhpos-${team}.json`, import.meta.url), JSON.stringify({ ...result, curve, pi, vf }));
