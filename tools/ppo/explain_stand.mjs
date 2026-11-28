// Where a trained stand policy leaves the rule: the situations, grouped. node tools/ppo/explain_stand.mjs <3|4> [rooms]
import { readFileSync } from 'node:fs';
import { runMaiden } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf } from './team.mjs';
const team = Number(process.argv[2] || 3), N = Number(process.argv[3] || 1000);
const { pi } = JSON.parse(readFileSync(new URL(`./out/stand-${team}.json`, import.meta.url)));
const PRIOR = 3, ruleAct = (o) => (o.risk || o.near ? (o.canPre ? 2 : 1) : 0);
function features(o) {
  const c = String(o.cur), r = ruleAct(o);
  return [o.margin * 10, o.S / 6, o.by / 6, o.risk ? 1 : 0, o.near ? 1 : 0, o.canPre ? 1 : 0, Math.min(o.pile, 300) / 100, Math.max(-3, Math.min(6, o.dn)) / 6,
    o.inFlight * 10, o.sd * 10, o.phase === 50 ? 1 : 0, o.phase === 30 ? 1 : 0, o.quad ? 1 : 0, /^tb/.test(c) ? 1 : 0, /^zcb/.test(c) ? 1 : 0, r === 0 ? 1 : 0, r === 1 ? 1 : 0, r === 2 ? 1 : 0, 1];
}
const act = (x, can) => {
  const h = pi.W1.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * x[j], pi.b1[i])));
  const z = pi.W2.map((row, k) => (k === 2 && !can ? -Infinity : row.reduce((s, w, i) => s + w * h[i], pi.b2[k]) + PRIOR * x[15 + k]));
  return z.indexOf(Math.max(...z));
};
const groups = {}, NAMES = ['attack', 'stand', 'preload'];
let total = 0;
globalThis.__standPolicy = (o) => {
  total++;
  const r = ruleAct(o), a = act(features(o), o.canPre);
  if (a !== r) {
    const k = `${o.phase}s: rule ${NAMES[r]} -> ${NAMES[a]} | cur ${String(o.cur).split(':')[0]} | margin ${(o.margin * 100).toFixed(0)}% | ${o.risk ? 'risk' : 'no risk'}${o.near ? ', near' : ''}${o.canPre ? ', pile ' + Math.round(o.pile) : ''}`;
    groups[k] = (groups[k] || 0) + 1;
  }
  return a;
};
for (let i = 0; i < N; i++) runMaiden(teamOf(team), team, new Rng(`x#${i}`), null, optsOf(team));
globalThis.__standPolicy = null;
console.log(`${total} decisions in ${N} rooms; off the rule:`);
for (const [k, v] of Object.entries(groups).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(String(v).padStart(5), k);
