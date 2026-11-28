# PPO for Maiden decisions (sim)

Plain Node (no dependencies): a small MLP policy and value net, PPO with a clipped objective, Adam, an entropy bonus.
Episode = one room of `runMaiden` with a max-gear team (`team.mjs`: elite void, Ancestral, every weapon the 3s / 4s
procedure uses); reward = -(her death tick). Evaluation: the learned policy (greedy) against the engine's own rule on
the same held-out seeds.

The engine asks a policy only when one is set, so normal runs are unchanged:

- `globalThis.__dinPolicy(o)` - the melee's value-timed Dinh's: hold a swing (true) or go now. Sees what the rule sees
  (the Dinh's worth now and a swing later, crabs it reaches), time since the 50s, the split, spec, what's walking in.
- `globalThis.__standPolicy(o)` - a freezer within 8% of a proc with a freeze next: attack (0), stand (1) or preload a
  barrage on the pile (2, only where the rule could). Sees the rule's proc risk, how near she is, its attack, the pile.
- `globalThis.__dinChoose(c)` - the Dinh's target and tile when it goes: an index into `c.all` (every 1 / 2 / 3 from each
  allowed side and tile, Maiden from her east side), the rule's pick marked.

```
node tools/ppo/ppo.mjs <3|4> [iterations] [episodes] [eval]       # Dinh's timing
node tools/ppo/ppo_pos.mjs <3|4> [iterations] [episodes] [eval]   # Dinh's target and tile
```

Results go to `out/` (weights, training curve, evaluation).

## Results (Nov 28)

| | trio rule | trio PPO | 4s rule | 4s PPO |
|---|---|---|---|---|
| Dinh's timing (80 x 256 rooms, 2000 eval) | 133.98 | 133.90 (-0.08 +- 0.06) | 121.62 | 121.52 (-0.10 +- 0.15) |
| Dinh's target and tile (100 x 256 rooms, 2000 eval) | 133.98 | 133.82 (-0.15 +- 0.16) | 121.79 | 121.81 (+0.02 +- 0.08) |

Both match the rule: the value-timed hold (97%) and the most-crabs-then-most-value pick are already within a few tenths
of a tick of what PPO finds. The positioning policy leaves the rule's pick in 42% (trio) / 72% (4s) of rooms with no
difference in the kill tick: among the top tiles the choice is worth under ~0.3 ticks a room. The sim doesn't model the
walk to the tile (its players swing from anywhere), so it can't judge reaching the tile in time; the server does that.
| Freezers' stand before a proc (100 x 256 rooms, 2000 eval) | 133.98 | 133.57 (-0.40 +- 0.12) | 121.79 | 121.75 (-0.04 +- 0.10) |

**The stand:** the trio policy's gain is one change (`explain_stand.mjs`, `stand_rules.mjs`): before the 70s proc, no
stand for being within 1.5% of the line when no proc can come before the mage is off cooldown - it tbows on. As a plain
rule over 4000 trio rooms: 133.57 -> 133.19 (-0.38 +- 0.11); dropping the 1.5% stand on the 50s / 30s too gives less
(-0.20 +- 0.15), and a preload only on a pile of 100+ is worse (+0.42). 4s: no change from any of them. Blert agrees:
before every spawn the top trio mages' last attack goes at spawn -4, no standing.
