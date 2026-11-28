// Plain-rule versions of what the stand policy learned, against the engine's rule on the same seeds.
import { runMaiden } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf } from './team.mjs';
const team = Number(process.argv[2] || 3), N = Number(process.argv[3] || 4000);
const stand = (o) => (o.canPre ? 2 : 1);
const VARIANTS = {
  rule: null,
  'no 1.5% stand before the 70s': (o) => (o.risk || (o.near && o.phase !== 70) ? stand(o) : 0),
  'no 1.5% stand at all': (o) => (o.risk ? stand(o) : 0),
  'no preload on a pile under 100': (o) => (o.risk || o.near ? (o.canPre && o.pile >= 100 ? 2 : 1) : 0),
  'both: no 70s near-stand, preload 100+': (o) => (o.risk || (o.near && o.phase !== 70) ? (o.canPre && o.pile >= 100 ? 2 : 1) : 0),
};
const res = {};
for (const [name, f] of Object.entries(VARIANTS)) {
  const d = [];
  for (let i = 0; i < N; i++) { globalThis.__standPolicy = f; d.push(runMaiden(teamOf(team), team, new Rng(`sr#${i}`), null, optsOf(team)).dead); }
  res[name] = d;
}
globalThis.__standPolicy = null;
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
for (const [name, d] of Object.entries(res)) {
  const diff = d.map((x, i) => x - res.rule[i]), m = mean(diff), se = Math.sqrt(mean(diff.map((x) => (x - m) ** 2)) / diff.length);
  console.log(`${name.padEnd(40)} ${mean(d).toFixed(2)}  ${name === 'rule' ? '' : `${m >= 0 ? '+' : ''}${m.toFixed(2)} +- ${se.toFixed(2)}`}`);
}
