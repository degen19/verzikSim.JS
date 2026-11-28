// Every scale's Maiden in the sim next to Blert's 50 fastest Normal rooms (tob_practice_mode tools/blert/maiden-top.tgz):
// duo / trio / 4s run their procedure, 5s the stacked plan (no 5s procedure yet).
//
//   node tools/ppo/scales.mjs [rooms=500]
import { runMaiden, defaultMaidenPlan } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf, gearOf } from './team.mjs';

const N = Number(process.argv[2] || 500);
const BLERT = { 2: { room: 181, leaks: 2.66, spawns: [48, 88, 132.5] }, 3: { room: 124, leaks: 2.52, spawns: [32, 57, 82] }, 4: { room: 113, leaks: 3.14, spawns: [32, 52, 77] }, 5: { room: 102, leaks: 4.76, spawns: [32, 57, 76] } };
const SPELLS = { ancients: true, veng: true, thralls: true, dc: true };

function run(team, i) {
  if (team !== 5) return runMaiden(teamOf(team), team, new Rng(`sc#${i}`), null, optsOf(team));
  const plan = defaultMaidenPlan(5);
  const ps = plan.players.map((p, k) => ({ ...p, name: `P${k + 1}`, gear: gearOf(k), spells: SPELLS }));
  return runMaiden(ps, 5, new Rng(`sc#${i}`), null, { target: plan.target, maxTick: 600, to: 0 });
}

const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
for (const team of [2, 3, 4, 5]) {
  const dead = [], leaks = [], procs = [[], [], []];
  for (let i = 0; i < N; i++) {
    const r = run(team, i);
    dead.push(r.dead); leaks.push(r.leaks);
    [r.proc, r.proc50, r.proc30].forEach((x, k) => x != null && procs[k].push(x));
  }
  const b = BLERT[team];
  console.log(`${team}s: dead ${avg(dead).toFixed(1)} (Blert room ${b.room}), leaks ${avg(leaks).toFixed(2)} (${b.leaks}), procs ${procs.map((p) => avg(p).toFixed(1)).join(' / ')} (spawns ${b.spawns.join(' / ')})`);
}
