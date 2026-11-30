// Every scale's Maiden in the sim next to Blert's 50 fastest Normal rooms (tob_practice_mode tools/blert/maiden-top.tgz):
// every scale runs its procedure (5s: the 4s procedure with a second melee).
//
//   node tools/ppo/scales.mjs [rooms=500] [blert]
// blert: spawns drawn by how often each spot came in Blert's 50 fastest rooms of that scale (far spots far likelier
// in duos and trios), not evenly.
import { runMaiden } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf } from './team.mjs';

const N = Number(process.argv[2] || 500);
const WEIGHTED = process.argv[3] === 'blert';
const ORDER = ['N1', 'N2', 'N3', 'N4a', 'N4b', 'S1', 'S2', 'S3', 'S4a', 'S4b'];
// share of the 150 waves (50 rooms x 3) each spot spawned in
const SPOT_SHARE = {
  2: [0.18, 0.25, 0.35, 0.54, 0.59, 0.23, 0.19, 0.45, 0.57, 0.54],
  3: [0.29, 0.44, 0.73, 0.71, 0.73, 0.39, 0.53, 0.71, 0.69, 0.73],
  4: [0.71, 0.76, 0.83, 0.83, 0.85, 0.7, 0.78, 0.86, 0.83, 0.79],
};
const weights = (team) => (WEIGHTED && SPOT_SHARE[team] ? Object.fromEntries(ORDER.map((id, i) => [id, SPOT_SHARE[team][i]])) : null);
const BLERT = { 2: { room: 181, leaks: 2.66, spawns: [48, 88, 132.5] }, 3: { room: 124, leaks: 2.52, spawns: [32, 57, 82] }, 4: { room: 113, leaks: 3.14, spawns: [32, 52, 77] }, 5: { room: 102, leaks: 4.76, spawns: [32, 57, 76] } };

function run(team, i) {
  return runMaiden(teamOf(team), team, new Rng(`sc#${i}`), null, { ...optsOf(team), spawnW: weights(team) });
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
  console.log(`${team}s: 0 HP at ${avg(dead).toFixed(1)} (Blert ${b.room - 8}: room ${b.room} less the 8-tick death), leaks ${avg(leaks).toFixed(2)} (${b.leaks}), procs ${procs.map((p) => avg(p).toFixed(1)).join(' / ')} (spawns ${b.spawns.join(' / ')})`);
}
