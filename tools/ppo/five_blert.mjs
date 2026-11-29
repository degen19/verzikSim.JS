// Blert's fastest 5s as fixed lists (16 parties, one rehearsed choreography; tob_practice_mode tools/blert/maiden-top.tgz)
// against the 5s procedure. The 70s 2s / 3s are Eye of ayak blitzes (24 ticks: Blert labels them Ice rush) and the melee
// freezer's 4s Eye of ayak bursts; the 50s barrages re-freeze the 70s crabs as they thaw, stacked on the new wave.
// In the sim that stack doesn't form yet (the 70s crabs thaw and walk off a tick before the 50s spawn), so this plan leaks.
//
//   node tools/ppo/five_blert.mjs [rooms=1000] [log]
// Also scores both as the method is played: a room is reset when the 50s misses its window or a 50s 2 leaks at 90+ HP.
import { runMaiden } from '../../engine/maiden.js';
import { Rng } from '../../engine/rng.js';
import { teamOf, optsOf, gearOf } from './team.mjs';
const N = Number(process.argv[2] || 1000);
const PRE = ['tbr', 'ralos', 'bp', 'tbr'];
const BLERT5 = [
  { seq: PRE, s70: ['ibs:S1', 'ibl:N3', 'tbr'], s50: ['ibs:N1', 'ibs:N2@70', 'ibs:N4b', 'zcbs', 'tbr'], s30: ['ibs:N1', 'ibs:N2', 'ibs:N4a', 'fin:7'], sp: true },
  { seq: PRE, s70: ['ibl:S2', 'ibl:S3', 'tbr'], s50: ['ibs:S1@70', 'ibs:S2@70', 'ibs:N3@70', 'zcbs', 'tbr'], s30: ['ibs:S1', 'ibs:S2', 'ibs:S3', 'scythe'], sp: true },
  { seq: PRE, s70: ['ibl:N2', 'scyk:N1@70', 'scythe', 'tbr'], s50: ['tbr', 'tbr', 'tbr', 'zcbs', 'tbr'], s30: ['tbr', 'fin:7'], sp: true },
  { seq: ['tbr', 'scythe'], s70: ['ibu:N4a', 'ibu:S4a', 'scythe', 'aya:S1@70', 'zcbs', 'scythe'], s50: ['scythe', 'claws', 'scyk:S1@70', 'scythe'], s30: ['scythe'], sp: true },
  { seq: ['tbr', 'scythe'], s70: ['chally:N1@70', 'scythe'], s50: ['scythe', 'scythe', 'scythe', 'zcbs', 'scythe'], s30: ['fin:7'], sp: false },
];
const mk = () => BLERT5.map((p, k) => ({ seq: p.seq.slice(), s70: { seq: p.s70.slice() }, s50: { seq: p.s50.slice() }, s30: { seq: p.s30.slice() }, startSpec: 100, name: `P${k + 1}`, gear: gearOf(k), spells: { ancients: p.sp, veng: true, thralls: true, dc: true } }));
const show = (name, f) => {
  let s = 0, l = 0, pr = [[], [], []], sk = {};
  for (let i = 0; i < N; i++) { const L = i < 50 ? [] : null; const r = f(i, L); s += r.dead; l += r.leaks; [r.proc, r.proc50, r.proc30].forEach((x, q) => x != null && pr[q].push(x)); if (L) for (const x of L) { const m = x.match(/(P\d) skips (.+?) \(/); if (m) sk[m[1] + ' ' + m[2]] = (sk[m[1] + ' ' + m[2]] || 0) + 1; } }
  const m = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log(`${name.padEnd(16)} dead ${(s / N).toFixed(1)} leaks ${(l / N).toFixed(2)} procs ${m(pr[0])} / ${m(pr[1])} / ${m(pr[2])}`, Object.keys(sk).length ? 'skips: ' + Object.entries(sk).slice(0, 5).map(([k, v]) => `${k} x${v}`).join(', ') : '');
};
/** A room real teams would reset: the 50s off its window (Blert's 50 fastest: 25 ticks after the 70s in 49, 24 in one,
 *  never 26 - a 70s crab blitzed on first tick steps off its spawn on +26, so the 50s barrage doesn't stack it) or a 50s
 *  2 leaking at 90+ HP. Reads the room trace for the leak. */
const RESET = { lo: 24, hi: 25, hp: 90 };
function verdict(r, room) {
  if (r.proc50 == null) return 'no 50s';
  const g = r.proc50 - r.proc;
  if (g < RESET.lo || g > RESET.hi) return `50s on +${g}`;
  const seen = {};
  for (const f of room) for (const c of f.crabs) {
    if (c.wave !== 50 || !/^[NS]2$/.test(c.id)) continue;
    if (c.leaked == null) seen[c.key] = c.hp; else if (seen[c.key] != null && seen[c.key] >= RESET.hp) return `50s ${c.id} leaked at ${seen[c.key]}`;
  }
  return null;
}
function method(name, f) {
  let ok = 0, dead = 0, leaks = 0; const why = {};
  for (let i = 0; i < N; i++) {
    const room = []; const r = f(i, room); const v = verdict(r, room);
    if (v) { const k = v.replace(/\d+$/, (x) => (+x >= 90 ? '90+' : x)); why[k.replace(/on \+\d+/, (x) => x)] = (why[k] || 0) + 1; continue; }
    ok++; dead += r.dead; leaks += r.leaks;
  }
  console.log(`${name.padEnd(16)} rooms that work ${(100 * ok / N).toFixed(1)}%: 0 HP at ${ok ? (dead / ok).toFixed(1) : '-'}, leaks ${ok ? (leaks / ok).toFixed(2) : '-'}; resets: ` + Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${(100 * v / N).toFixed(0)}%`).join(', '));
}
show('procedure (now)', (i, L) => runMaiden(teamOf(5), 5, new Rng('b5#' + i), L, optsOf(5)));
show('Blert 5s plan', (i, L) => runMaiden(mk(), 5, new Rng('b5#' + i), L, { target: 4, maxTick: 600, to: 0 }));
method('procedure (now)', (i, room) => runMaiden(teamOf(5), 5, new Rng('b5#' + i), null, { ...optsOf(5), room }));
method('Blert 5s plan', (i, room) => runMaiden(mk(), 5, new Rng('b5#' + i), null, { target: 4, maxTick: 600, to: 0, room }));
console.log('Blert: 0 HP ~94, leaks 4.76, spawns 32 / 57 / 76');
if (process.argv[3]) { const L = []; runMaiden(mk(), 5, new Rng('b5#1'), L, { target: 4, maxTick: 600, to: 0 }); const i = L.findIndex((x) => /70s proc/.test(x)); console.log(L.slice(i, i + 400).filter((x) => /spawn|Ice|leaks|skips|on [NS]\d|Halberd|Eye/.test(x) && !/thrall/.test(x)).slice(0, 40).join('\n')); }
