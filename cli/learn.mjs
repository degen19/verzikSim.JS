// Policy-gradient learner over a chart's optimizer inputs (engine/optimize.js catalog): one categorical distribution per
// option (death-charge owners, Boak sides, East bounce tech, amulets, East patterns; surge timings stay as charted).
// Each iteration samples setups from the policy, plays each on the same seeded raids, and moves the policy toward the
// better ones with a PPO-style clipped update; the best setup seen is checked on fresh seeds and written out.
// node cli/learn.mjs <cfgs.json> <team> [iters=120] [batch=16] [raids=48] [out=learned<team>.json]
// Reward per raid: a kill scores -end; a fail -(FAIL) (a fail is a raid that's done: the lobby's down count).
import { readFileSync, writeFileSync } from 'node:fs';
import { catalog, runOne, raidRng, validCfgs } from '../engine/optimize.js';

const [cfgFile, teamArg, ...rest] = process.argv.slice(2);
const kv = Object.fromEntries(rest.map((a) => a.split('=')));
const team = Number(teamArg);
const ITERS = Number(kv.iters || 120), BATCH = Number(kv.batch || 16), RAIDS = Number(kv.raids || 48);
const OUT = kv.out || `learned${team}.json`;
const FAIL = Number(kv.fail || 1000), LR = Number(kv.lr || 0.5), CLIP = 0.2, EPOCHS = 4;
const base = JSON.parse(readFileSync(cfgFile, 'utf8'));
const opts = catalog(base, team).filter((o) => o.kind === 'choice' && o.choices.length > 1);

const clone = (x) => JSON.parse(JSON.stringify(x));
const logits = opts.map((o) => o.choices.map((c) => (c === o.current ? 1 : 0)));
const softmax = (z) => { const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
let rngS = 20261127;
const rnd = () => { rngS ^= rngS << 13; rngS >>>= 0; rngS ^= rngS >>> 17; rngS ^= rngS << 5; rngS >>>= 0; return rngS / 4294967296; };
const sample = (p) => { let u = rnd(); for (let k = 0; k < p.length; k++) { u -= p[k]; if (u <= 0) return k; } return p.length - 1; };

function build(picks) {
  const cf = clone(base);
  // options apply in catalog order (an option may read one applied before it)
  opts.forEach((o, i) => o.apply(cf, o.choices[picks[i]]));
  return cf;
}

/** Mean reward, kills, median kill tick over [n] raids from [seed]. */
function play(cf, seed, n) {
  let total = 0, kills = 0;
  const ends = [];
  for (let i = 0; i < n; i++) {
    const end = runOne(clone(cf), team, raidRng(seed, i));
    if (end == null) total -= FAIL;
    else { total -= end; kills++; ends.push(end); }
  }
  ends.sort((a, b) => a - b);
  return { reward: total / n, kills, median: ends.length ? ends[ends.length >> 1] : null };
}

const baseline = play(base, 777, RAIDS * 4);
console.log(`${team}s baseline (as charted): ${baseline.kills}/${RAIDS * 4} kills, median ${baseline.median}, reward ${baseline.reward.toFixed(1)}`);
let best = { reward: -Infinity };
for (let it = 0; it < ITERS; it++) {
  const probs = logits.map(softmax);
  const batch = [];
  for (let b = 0; b < BATCH; b++) {
    const picks = probs.map(sample);
    const cf = build(picks);
    if (!validCfgs(cf)) continue;
    const r = play(cf, 1000 + it * 7, RAIDS);
    batch.push({ picks, r, old: picks.map((k, i) => probs[i][k]) });
    if (r.reward > best.reward) best = { picks, ...r, it };
  }
  if (!batch.length) continue;
  const mean = batch.reduce((a, x) => a + x.r.reward, 0) / batch.length;
  const sd = Math.sqrt(batch.reduce((a, x) => a + (x.r.reward - mean) ** 2, 0) / batch.length) || 1;
  for (let e = 0; e < EPOCHS; e++) {
    const now = logits.map(softmax);
    const grad = logits.map((z) => z.map(() => 0));
    for (const x of batch) {
      const adv = (x.r.reward - mean) / sd;
      x.picks.forEach((k, i) => {
        const ratio = now[i][k] / x.old[i];
        if ((adv > 0 && ratio > 1 + CLIP) || (adv < 0 && ratio < 1 - CLIP)) return;   // clipped: no further push
        now[i].forEach((p, j) => { grad[i][j] += adv * ((j === k ? 1 : 0) - p) * ratio; });
      });
    }
    logits.forEach((z, i) => z.forEach((_, j) => { z[j] += LR * grad[i][j] / batch.length; }));
  }
  if (it % 10 === 0 || it === ITERS - 1) {
    const mode = logits.map((z) => { const p = softmax(z); return p.indexOf(Math.max(...p)); });
    console.log(`it ${it}: batch mean ${mean.toFixed(1)}; best ${best.reward.toFixed(1)} (${best.kills}/${RAIDS} kills, median ${best.median}, it ${best.it}); `
      + `policy ${opts.map((o, i) => `${o.id}=${o.choices[mode[i]]}`).join(' ')}`);
  }
}

// the best seen and the policy's own choice, both on fresh seeds
const mode = logits.map((z) => { const p = softmax(z); return p.indexOf(Math.max(...p)); });
const cands = [['best', best.picks], ['policy', mode]];
const checked = cands.map(([name, picks]) => ({ name, picks, ...play(build(picks), 424242, RAIDS * 4) }));
for (const c of checked) console.log(`${name(c)}: ${c.kills}/${RAIDS * 4} kills, median ${c.median}, reward ${c.reward.toFixed(1)}`);
const win = checked.reduce((a, b) => (b.reward > a.reward ? b : a));
const fresh = play(base, 424242, RAIDS * 4);
console.log(`as charted on the same seeds: ${fresh.kills}/${RAIDS * 4} kills, median ${fresh.median}, reward ${fresh.reward.toFixed(1)}`);
writeFileSync(OUT, JSON.stringify(build(win.picks)));
console.log(`wrote ${OUT}: ${opts.map((o, i) => `${o.label}: ${o.choices[win.picks[i]]}`).join('; ')}`);
function name(c) { return `${c.name} (${opts.map((o, i) => `${o.id}=${o.choices[c.picks[i]]}`).join(' ')})`; }
