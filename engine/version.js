// Sim version and the "What's new" list shown on the page. Newest first. Keep CHANGELOG.md in step with this.
export const VERSION = '1.43.0';
export const CHANGES = [
  { version: '1.43.0', date: '2026-12-17', items: [
    'Gear: Void mage helm (Magic head). With the elite void top, robe and void knight gloves it gives +45% magic accuracy and +5% magic damage - in every room\'s magic attacks (Maiden\'s barrages, Tumeken\'s shadow, Zorya\'s tome, Eye of ayak, the Sotetseg prefire). The Gear tab notes it on each magic weapon. Elite void\'s ranged bonus now needs the Void ranger helm.',
    'Maiden: Shadow barrage - a prefire (tick 5, lands tick 9) and an attack on her or on a crab (3x3, as the freezes). Cast with the Shadow ancient sceptre it drains 15% of her Defence (once); cast with another weapon it doesn\'t.',
    'Maiden: every spell line (Ice barrage / blitz / burst / rush, Shadow barrage) picks the weapon it\'s cast with from the player\'s magic weapons in the Gear tab - Kodai wand, Ice ancient sceptre (the longer freeze), Shadow ancient sceptre, Eye of ayak - with that weapon\'s numbers.',
    'Maiden: the melee weapons\' own attacks - Sulphur blades (two hits), Obligator (smash, 3 ticks), Swift blade, Crystal halberd, Dragon claws, Bandos godsword, Elder maul and Dinh\'s bulwark (pummel) - plus the BGS spec. Melee lines only list the weapons the player has.',
    'Maiden: Zorya\'s tome - spec, buffed auto and standard auto. A spec that hits gives 3 buffed autos (2 ticks, +150% accuracy / +60% damage, for 50 ticks); a spec while buffed takes one and gives 3 more. A run won\'t start while a list has a buffed auto with none left to use (or as a list\'s last line) - it says which. A buffed auto after a spec that missed goes as a standard one.',
    'Maiden: any plain attack (bows, blowpipe, Ascension, ZCB, Shadow barrage, the tome, the melee weapons) can target her or a crab - a wave\'s (70s N1, 50s N4a, 30s S4b) or this wave\'s. Once that crab is dead or has reached her, the line goes on her.',
    'Maiden 3s / 4s: \'Run my lines as written (as in 5s)\' (per set) - every line runs exactly as listed, with the 5s targets, waves and weapons; the crabs still spawn at random (a freeze on one that didn\'t spawn is skipped, no tick lost). Off: the team\'s procedure as before.',
    'Maiden: chinchompa lines pick their fuse - Rapid (medium, 3 ticks), Accurate (short, +3 Ranged, 4 ticks), Longrange (long, 4 ticks) - and the distance thrown from (0-3 / 4-6 / 7+ tiles): accuracy by the fuse\'s table, land delay by the distance. Lines without a choice play as before.',
    'Maiden 3s: chinchompa lines no longer stop a run.',
  ] },
  { version: '1.42.1', date: '2026-11-09', items: [
    'Verzik P1: Zorya\'s tome counts as a 3-tick weapon - an H on the chart is a plain tome auto (magic, 3 ticks; lands 3 ticks later), so a player with a tome and no Obligator / Eye of ayak no longer gets the "H needs a 3-tick weapon" warning, and their H is played instead of skipped. The P1 chart builder treats it as magic (like the Eye of ayak).',
    'Nylocas Solver, Optimizer and the Full raid solver\'s Nylocas procedure: the ranged tick fix in words, for each player and sequence - \'4bp tbow - stop at 80%\', \'tbow bp tbow - stop at 30%\', \'3bp tbow - thresholds make no difference - stop at your own preference\' - with their own 2-tick weapon (crossbows, darts: tbow dart tbow from N2 / N3). The large threshold table is gone.',
    'Nylocas Solver: when thresholds that each looked faster aren\'t faster together (they overlap), none of them is given.',
  ] },
  { version: '1.42.0', date: '2026-11-09', items: [
    'Full raid solver: surge doses go wherever they make the whole raid fastest - a player with one dose can surge in Nylocas instead of Verzik when that\'s worth more (before: with Verzik in, everyone with a dose always surged there). Every dose is used; a later surge waits for the cooldown; a player your P1 chart needs a Verzik surge from always has it. Verzik is tried with every combination of surgers. Exhaustive has more plans (1 dose each, 4 rooms: 4 per player).',
    'Nylocas, Sotetseg and Xarpus Solvers: a last sense check - each surge in the best setups is played without it (and without the spec it paid for, if they couldn\'t afford it then), and comes out unless it\'s clearly faster with it by 0.2s or more on average. No surges for nothing (a surge that paid for a halberd worth 0.04s, a surge with nothing to pay for). Surges a full raid plan puts in that room stay.',
    'Full raid solver, exhaustive: a plan\'s surge in Nylocas / Sotetseg / Xarpus is on throughout that room\'s search, so the player\'s specs are planned around it (before: the room was solved without it and the surge put in afterwards - a surge that paid for nothing).',
    'Full raid solver: each kept Nylocas setup gets its ranged tick fix thresholds (Twisted bows only below them), as the Optimizer finds them - only when clearly faster; the procedure shows them (before: the sequences went on till he died).',
    'Full raid solver: plans with the same median are ranked by their mean time (room times come in whole cycles, so a plan a fraction of a second faster could lose a tie).',
    'Nylocas Solver: tries a surge together with a spec it pays for (a claw on top of a ZCB), and an opener / damage spec change with the other start spec (a halberd opener from 95%) - each a step a one-change search couldn\'t take.',
    'Nylocas and Xarpus Solvers: a last check of each player\'s other start spec (95 / 100) on the best setup, on the final raids - kept when clearly faster (a 95% start can bring a spec in time - a maul then a ZCB).',
    'Full raid, Use my P1 chart: a chart a surge can\'t save at any tick needs it by their P (else before the first spec it skips) - not from tick 1.',
  ] },
  { version: '1.41.2', date: '2026-11-09', items: [
    'Verzik reds, Scythe first hit after tome: only the listed tome sequences. Nothing on r11 but a scythe (no two-tome start there); 50% on r16: tome r16; 100%: a second tome on r19 after a miss, r25 after a hit (once the 3 buffed attacks are done), or with a delay - scythe r25, tome r30; under 50% on r16: scythe through r26 (ZCB r21 if bounced), tome r31. No claws, plain tome autos or specs while buffed. Delay or not: the most expected damage from their numbers.',
  ] },
  { version: '1.41.1', date: '2026-11-08', items: [
    'Verzik P1 chart builder (the solvers\' own P1 charts): a surge only goes in at 65% spec or less, so the next regen isn\'t wasted - a 95% start surges after their second Dawn, not after the first (60 -> 70 regen -> 95 would lose 5% at the next regen). Same or better charts in tests (3-5 man).',
    'Full raid solver, Use my P1 chart: when a player\'s chart needs their surge (a P on it, or Dawn specs / spec transfers they can\'t afford without one), surge plans that use it in an earlier room and leave it on cooldown then are left out - so their chart specs go when scheduled. The results say which players\' charts need a surge, by when, and how many plans were left out.',
    'Full raid solver, Use my P1 chart: a P on the chart is also checked for how late the surge could go without skipping any of the player\'s chart specs - that later tick is their deadline, and Verzik is also solved from your chart with those surges moved there (it keeps whichever plays better).',
    'Full raid solver, normal search: a Verzik setup whose solve planned fewer surges than the plan has (e.g. a P1 chart with no P on it) is also tried with everyone\'s surge put in - before, every plan could be skipped and the run end with no results. No results now says so.',
  ] },
  { version: '1.41.0', date: '2026-11-07', items: [
    'Xarpus: Range pot per player, as in Sotetseg (in the Xarpus tab, its Solver and the Full raid tab). Divine: 112 Ranged all room; Regular: 112, then 1 lower every 90 seconds from the room\'s start; not potted: 99. Used for Ralos Specs, ZCB specs and blowpipe tick fixes; the solvers keep it as set. Sets saved before keep how the sim played them: Ralos players Divine, everyone else not potted.',
  ] },
  { version: '1.40.0', date: '2026-11-07', items: [
    'Pause / Resume beside every Stop button (reports, solvers, optimizers, the Full raid solver): the pieces already running finish, then the run waits using no CPU; Resume carries on from the same spot with the inputs it started with. Elapsed times leave out the paused time. The Nylocas report now has a Stop button too.',
    'Sotetseg: Range pot per player (in the Sotetseg tab, its Solver and the Full raid tab). Divine: 112 Ranged all room; Regular: 112, then 1 lower every 90 seconds from the room\'s start; not potted: 99. Used for prefires and ZCB specs; the solvers keep it as set. Setups saved before count as Divine (no change to their results).',
    'Mechanics & behavior: Nylocas, and a briefing on the Full raid solver - its two searches, what Effort changes, and the accuracy and time each costs.',
  ] },
  { version: '1.39.2', date: '2026-11-07', items: [
    'Nylocas: darts-only players also play tbow dart tbow when their first attack in his ranged form is on N2 (was Twisted bows only).',
  ] },
  { version: '1.39.1', date: '2026-11-07', items: [
    'Nylocas: players whose only 2-tick weapon is thrown dragon darts (no blowpipe or Ascension crossbows) play tbow dart tbow in his ranged form when their first attack is on N3, and Twisted bows only otherwise - never the 4 / 3 dart sequences (three dart hits are worth less than a Twisted bow hit).',
  ] },
  { version: '1.39.0', date: '2026-11-07', items: [
    'Nylocas: Max switches on wrong prediction is set per style - melee, range and mage (a wrong prediction uses the count for the style he turns into). Saved single numbers carry over to all three.',
    'Nylocas: a wrong prediction with their attack due on N2 (his form\'s first attackable tick, not the spawn) pushes it to N3 - nobody can switch and still click in time.',
    'Nylocas: fallback at 20% (was 25%) - when he\'s melee at 20% of his HP or less, scheduled tome and ZCB specs become claw specs (if they have claws).',
  ] },
  { version: '1.38.1', date: '2026-11-07', items: [
    'Full raid (exhaustive): the dropped-plans list shows the closest 20 (by what each could at least get) - display only, every plan is still checked.',
  ] },
  { version: '1.38.0', date: '2026-11-06', items: [
    'Nylocas: sets A / B / C like the other rooms (copy, clear); the Report compares the ticked sets on the same raids - a row each, a line / bars each in the charts, Show raid each. Your settings so far are set A.',
    'Nylocas: tome fallback - when he\'s melee at 25% of his HP or less, a player\'s scheduled tome specs become claw specs (straight away, if they have claws): no magic form may come, nor time for the buffed autos.',
  ] },
  { version: '1.37.0', date: '2026-11-06', items: [
    'Full raid: Exhaustive surge plans (slow) - every surge plan (who surges in which room, within their doses; everyone with a dose surges in Verzik, on cooldown after an earlier surge), played literally: each room solved for exactly that plan\'s surgers and the cooldowns they bring (each case solved once). Plans that can\'t win are dropped before their own Verzik solve (and listed with what each could get); the rest are played as whole raids and ranked.',
    'Full raid: Min. success % - plans that finish less often go to the bottom, however fast (risk tolerance).',
  ] },
  { version: '1.36.0', date: '2026-11-06', items: [
    'Nylocas Optimizer (next to the Solver): your setup as it is - when to backup BGS (who, at which Defence, or not at all) and each player\'s ranged tick fix thresholds, each one change at a time, then all of it played together for the real total.',
    'Nylocas Solver: the ranged thresholds also played all together for the real total; predictions by HP retired (no real effect) - the default prediction is used.',
    'Full raid: everyone with a dose surges in Verzik (on cooldown after an earlier surge); a surge in an earlier room is kept only when the plan is clearly better with it (played both ways on the same raids); the Surges column wraps.',
  ] },
  { version: '1.35.4', date: '2026-11-06', items: [
    'Nylocas raid charts: markers read Spawn, Kill and End - hover the marker (or its tick) for the tick, room time and instance tick; the chart stops on the room\'s last tick.',
  ] },
  { version: '1.35.3', date: '2026-11-06', items: [
    'Raid charts: markers start at their tick (a notch on the left edge) and go on separate lines when they would overlap; Nylocas markers give the ticks - \'t337 dies (i2, overkill) - death animation to t340 (i1)\', \'t344 room ends (i1) - boss time 60 ticks\'.',
  ] },
  { version: '1.35.2', date: '2026-11-06', items: [
    'Show raid: Fastest, Top 10%, Top 25%, Median (and Slowest) are each their own raid - two on the same time (e.g. Top 25% and Median on one tick) are two raids with that time, not one step labelled "Top 25% = Median".',
  ] },
  { version: '1.35.1', date: '2026-11-06', items: [
    'Nylocas: a halberd opener goes on their second attack (a scythe first), not their first; no damage spec before it.',
  ] },
  { version: '1.35.0', date: '2026-11-06', items: [
    'Full raid: a tickbox for each room (Nylocas, Sotetseg, Xarpus, Verzik) - run any of them in a row, no gaps.',
    'Nylocas Solver: a player doing a melee spec (claws / halberd) opens with one (no more scythe, then halberd later); only spec plans they can have the spec for (start + a surge + one regen); the claw rule is no longer searched (claws go when they gain a tick, as by default).',
  ] },
  { version: '1.34.2', date: '2026-11-06', items: [
    'Room tabs in raid order: Maiden (soon), Bloat (soon), Nylocas, Sotetseg, Xarpus, Verzik, then Full raid.',
  ] },
  { version: '1.34.1', date: '2026-11-06', items: [
    'Raid charts: Ascension crossbows and dragon dart icons.',
  ] },
  { version: '1.34.0', date: '2026-11-06', items: [
    'Full raid: Nylocas as the first room (waves + boss) - its own block (Max switches on wrong prediction, Healer Tech and restore doses in duos, wave times - required), solved like the other rooms, surge cooldowns running down through the waves and carried on; a Nylocas breakpoint (room time), report and procedure in the results. Untick Nylocas to start at Sotetseg.',
    'Nylocas Report and Solver: median, top 25%, top 10% and fastest (no mean).',
  ] },
  { version: '1.33.0', date: '2026-11-06', items: [
    'Verzik: new player setting \'Count surge in ring swap\' (on by default). A custom surge timing still to come (landing by reds r35) counts +25 toward their Ring switch %, as a purple DC\'s +15 does - set the % you want to end up at (e.g. 100% with a 1:20 surge and the purple DC: they swap at 60%). Surges on the P1 chart (a P) are drunk in P1, so nothing changes for them.',
  ] },
  { version: '1.32.0', date: '2026-11-06', items: [
    'Nylocas: cross praying. Between forms each player wears the gear of the form they predict (he\'s magic or melee -> ranged; ranged -> melee; a tome spec planned -> magic) and prays for the other. Guessed wrong: their first attack in the form is on Max switches on wrong prediction (1-8 a tick, per player) - the weapon first, then the items that add the most together (full void counts as a set). The Report counts wrong predictions.',
    'Nylocas Solver: keeps each player\'s Max switches; Predictions by HP - what each player should predict from each of his forms by his HP, with a button to use them in the settings.',
    'Nylocas: Include wave time - wave times (whole ticks, 2.4s apart) and how often each happens (adding up to 100%); the Report shows room time (wave + boss) with its charts and breakpoints.',
  ] },
  { version: '1.31.1', date: '2026-11-06', items: [
    'Decision tree: a tome spec on r16 and one held till r31 (Scythe first hit after tome) are separate rules by reds proc time - \'reds proc 1:37 or later: tome spec r16\', \'reds proc 1:28-1:35: tome spec r31\', \'reds proc 1:23-1:27: claw spec r35-r39\'.',
  ] },
  { version: '1.31.0', date: '2026-11-06', items: [
    'Nylocas Report: boss time charts - how often each boss time happens (bars) and the % of raids at that boss time or faster (line, with your breakpoints).',
    'Scythe first hit after tome: a one-tome sequence never starts on r11 (its last buffed auto would put a shadow on r20) - the tome goes on r16 when they have 50% by then and are free on r16 (tome r16, buffed r19 / 21 / 23, scythe r25), else they hold it till r31. Two-tome sequences (100%) can still start early.',
  ] },
  { version: '1.30.2', date: '2026-11-06', items: [
    'Scythe first hit after tome: a player with a shadow doesn\'t chance the r16 bounce - they shadow r16 from a distance, then scythe and tome on r31. Without a shadow: scythe r16, ZCB auto if bounced.',
  ] },
  { version: '1.30.1', date: '2026-11-06', items: [
    'Scythe first hit after tome: the tome now waits for r31 (tome r31, buffed r34 / 36 / 38, scythe r40). Before that they play like a scyther - scythe r16 in range for the bounce (bounced: a shadow with Shadow ticked, else a ZCB auto) - and only claw when the tome won\'t be there by r31.',
  ] },
  { version: '1.30.0', date: '2026-11-06', items: [
    'Verzik (sim, Optimizer, Solver, Full raid): new player setting \'Scythe first hit after tome\' (Player settings, next to Tome Reds; needs a tome). With it on, the shadow that would follow their last buffed tome attack becomes a scythe in their full melee gear (a full switch). Not after an r16 bounce (still from range). The solvers keep it as set.',
  ] },
  { version: '1.29.0', date: '2026-11-06', items: [
    'Nylocas tab: duos and solos. Duos: Healer Tech (one player) - under him every ranged / magic form, Heal Others their teammate, then a locator orb + redemption and a restore, while restore doses last, and puts their veng on the teammate (Vengeance Other). Solos: under him on each form\'s ticks 1-4 and 6-9 after his first, attacking on 5 and 10 (scythe / Twisted bow / shadow), so he attacks once a form; a locator orb + redemption and a restore when too low for a prayed hit.',
    'Nylocas: Restore doses (duos / solos), Off pray veng if healthy (solos: off by default), Amulet of blood fury heals; his attack icons by form.',
  ] },
  { version: '1.28.0', date: '2026-11-06', items: [
    'New Nylocas tab (3s-5s, the boss): his forms (melee 9 ticks, then 10-tick ranged / magic / melee at random), his attacks (veng, prayer, takeoffs, going under him, Heal Other, redemption), melee thralls, the room ending on the 4-tick cycle; each player\'s opening spec (BGS, claws, halberd), damage specs in order (claws, tome, ZCB, halberd), claw rule, start spec, surge, tome tick fix and Twisted-bows-only thresholds, and a backup BGS. Report with Show raid; Solver for the best spec setup, then each player\'s ranged tick fix thresholds by his HP.',
    'Gear tab: Ascension crossbows (diamond ascension bolts (e): 5.5% Armour Piercing) and thrown dragon darts, as 2-tick ranged hits like the blowpipe.',
  ] },
  { version: '1.27.0', date: '2026-11-06', items: [
    'Decision tree (Optimizer / Solver / Full raid): reds lines are the spec ticks and whether they chance the r16 bounce (\'claw r21, halberd r40 // bounce chance r16\'); lines that read the same are one, late claws (r31+) that differ only in their tick are one range.',
    'Decision tree: a player whose spec turns on when their 50% comes in (most raids into reds under 50%) gets rules by reds proc time - \'reds proc 1:37 or later: tome spec r11-r16 - no bounce chance r16\', \'reds proc 1:25-1:35: claw spec r21-r35 (their first swing after the regen)\' - when their regen lands on the same raid tick in 80%+ of raids (else by the reds tick their 50% comes in).',
    'Tome Reds: a tome player is only in range for the r16 bounce when they melee on r16 itself (mid-swing, e.g. a scythe on r14 after a missed r11 tome, they step out).',
  ] },
  { version: '1.26.3', date: '2026-11-05', items: [
    'Verzik: a shadow attack is always worked out at 112 Magic (boosted), and its Show raid tooltip shows Magic 112, like the tome.',
  ] },
  { version: '1.26.2', date: '2026-11-05', items: [
    'Tome Reds: a tome player bounced on r16 attacks from range next - the tome or a shadow, whichever is worth more (was always a shadow).',
    'Verzik Show raid tooltips: gear as the sim attacks in - tome and shadow in their magic set from the Gear tab; everything else in their melee armour, Infernal cape, Avernic treads, Ferocious gloves (Confliction gauntlets for magic weapons), amulet and ring. Tome attacks show 112 Magic, duo shadow players 112 from the start.',
    'Verzik Show raid: a hit is credited to the attack that lands it (a tome hit lands after the next buffed auto has gone off - it was going to the wrong cell). Lightning rebounds in reds no longer count as a player\'s damage, and a deep-proc shadow landing in the reds shield is credited to the shadow.',
  ] },
  { version: '1.26.1', date: '2026-11-05', items: [
    'Claw scratch is one hitsplat again (Tome Reds and duo reds had it as two).',
    'Reds: r39 is the last claw spec (its last two hitsplats land r41); on r40 they scythe instead. 3-5 man reds and duo set 2 (a set-1 r40 claw in duos is unchanged).',
  ] },
  { version: '1.26.0', date: '2026-11-05', items: [
    'Zorya\'s tome in Verzik reds: tick Tome Reds (next to Shadow; the player needs a tome in their Gear set). In reds that player\'s attacks are planned for the most damage on her by r41 from their own numbers (112 Magic, their magic gear vs P2 Verzik\'s magic Defence): tome spec - a hit gives 3 buffed autos (2 ticks each), a spec on a buffed hit adds 3 more - scythes, claws, shadow. After buffed autos the next attack is a shadow (no time to switch to melee). They stay out of the r16 bounce unless someone else is out of range anyway (then they scythe r16). Duos: set 2. The latest a tome spec pays is about r29 - later than that they claw.',
    'Dragon claws: the last two hitsplats of a claw spec land a tick after the first two (claw on r40: only the first two land before the crab heal). Every claw spec in the sim.',
    'Show raid: Zorya\'s tome attacks with the tome icon - pink border spec hit, black spec missed, red buffed auto, dashed red auto.',
  ] },
  { version: '1.25.14', date: '2026-11-05', items: [
    'Sotetseg spec planner: a backup can be set to "Only if 0 mauls landed" (shown with Backup, next to Tries) - if any of that phase\'s mauls landed, they don\'t back up and do their damage spec instead. The Solver tries it too, and the procedure says how often it held off.',
  ] },
  { version: '1.25.13', date: '2026-11-05', items: [
    'Spec planner (Verzik chart): End spec is now each player\'s spec when P1 dies - natural regens (every 50 ticks, 25 with Lightbearer) between their last spec and P1\'s death count. It used to stop at their last spec, surge or regen on the chart.',
  ] },
  { version: '1.25.12', date: '2026-11-05', items: [
    'Optimizer: each player has a Custom surge timing (m:ss) option, like the chart builder\'s - set one or more room times to try (\'off\' = as charted). Setting one takes that player\'s P off the P1 chart (one surge a room); copying a setup to the builder writes the timing and the chart without the P.',
  ] },
  { version: '1.25.11', date: '2026-11-05', items: [
    'Verzik Show raid: the average Scythe hit is split by phase (P1 / P2 / P3) - P1\'s damage cap pulled the whole-raid average well down. P2 includes reds. In P1 only scythes and Dawnbringer specs count towards these averages, and from P2 on only hits on Verzik (not crabs).',
  ] },
  { version: '1.25.10', date: '2026-11-05', items: [
    'No more "Shadow is ticked but Gear set A has no Tumeken\'s shadow" chart note for a player whose Shadow box shows unticked and greyed out (a chart saved with Shadow ticked, then used with a Gear set without a shadow). The setting was always ignored.',
  ] },
  { version: '1.25.9', date: '2026-11-05', items: [
    'Verzik Show raid: a shadow from a distance on the r16 bounce, and a shadow while bounced, are drawn on the timeline again (the sim always did them; the chart was leaving them out).',
  ] },
  { version: '1.25.8', date: '2026-11-03', items: [
    'Xarpus reports (the Xarpus tab\'s Run report and the Full raid\'s Xarpus report): Show raid - view the raids the report just played.',
  ] },
  { version: '1.25.7', date: '2026-11-03', items: [
    'Xarpus tick fix: "Lose a tick" is now "Lose tick(s)" - they lose 1 tick 75% of the time and 2 ticks 25%.',
    'Show raid: the average hits name the actual 3-tick weapon (e.g. Obligator), can be minimized, and count hits as rolled - a hit past the kill (or a Sotetseg maze) counts what it rolled, not just the damage it could deal.',
  ] },
  { version: '1.25.6', date: '2026-11-03', items: [
    'Show raid (all rooms): an Expected damage toggle (next to Thralls) - hovering a player\'s attack shows its damage, the expected damage of that attack from their accuracy and max hit (green / red: how far over or under), their cumulative damage in the room so far and their cumulative expected damage. Above the timeline: the raid\'s average hit for each weapon with its percentile, and the average vengeance hit.',
  ] },
  { version: '1.25.5', date: '2026-11-03', items: [
    'Xarpus procedures (Solver and Full raid): once the setup\'s raids are played, each player\'s opening spec, damage spec and tick fix show how often they actually happened - and a planned ZCB the player never has 75% spec for in time shows as what they do instead (claws).',
  ] },
  { version: '1.25.4', date: '2026-11-03', items: [
    'Show raid (Sotetseg, Xarpus, Verzik): each attack\'s hover now shows the player\'s accuracy for that attack (both rolls for a halberd / Ralos Spec).',
  ] },
  { version: '1.25.3', date: '2026-11-03', items: [
    'Show raid (Verzik): potion sips are drawn at least 3 ticks apart (a sip window - P1 to P2, the reds shield, P2 to P3 - starts 3 ticks after the last sip); spec transfers have their own icon (sharing the cell) with who they transfer to on hover. Xarpus Show raid: his attack at the start of each cycle (from the second cycle after the exhumeds), and after the screech (one action skipped) his turn every two cycles.',
  ] },
  { version: '1.25.2', date: '2026-11-03', items: [
    'Xarpus: Show raid in each Solver setup\'s procedure and in the Full raid\'s Xarpus procedure - the raid timeline for the fastest, Top 10%, Top 25%, median and slowest raids and your breakpoints, plus how often 0, 1, 2... opening mauls land, with an example raid for each.',
  ] },
  { version: '1.25.1', date: '2026-11-02', items: [
    'Verzik reds (3-5 man): a shadow player only does a shadow sequence when they don\'t and won\'t have 100% spec for two claws AND nobody else has or will have it either (a two-claw player already makes the bounce 50%, and a scythe beats a shadow hit). A shadow player who will have 100% can now be the two-claw player.',
    'Verzik decision tree: P2 horns show in the reds lines, with how often each player\'s P2 horn goes off.',
    'Full raid: each boss\'s report starts running as soon as the solve finishes.',
  ] },
  { version: '1.25.0', date: '2026-11-02', items: [
    'Added the Full raid solver: Sotetseg, Xarpus and Verzik solved as one raid, with surge cooldowns and doses carried room to room. It checks every way each player can spread their surges across the rooms, and ranks the plans on your total time (or each room\'s breakpoint) or on success rate. Each boss has Show procedure (its decision tree; Verzik\'s P1 chart) and Show report (20,000 raids). Use my Verzik P1 chart: build one there or load it from a Verzik set.',
  ] },
  { version: '1.24.0', date: '2026-10-28', items: [
    'Added solo Verzik. Not yet tracking deaths in solos - that will come at a later date and be used to measure success % and blood fury thresholds',
  ] },
  { version: '1.23.0', date: '2026-10-28', items: [
    'Added Sotetseg for 1-5 man. See the View mechanics & behavior section for details.',
  ] },
  { version: '1.22.0', date: '2026-10-28', items: [
    'Getting ready for more rooms: the page is now the Theater Of Blood Simulator, with Gear and Verzik tabs (Sotetseg, Xarpus and Full raid coming). Gear (armour, weapons, prayer, mage gear) moved from the chart to the Gear tab, with Gear sets A/B/C and saved teams; importing a chart copies its gear there.',
  ] },
  { version: '1.20.4', date: '2026-10-11', items: [
    'Optimizer and Verz Solver: new "Breakpoints count" choice next to Rank by - All attempts (default, failed raids count) or Successful runs only (how fast the kills are). It changes both the ranking and the breakpoint columns, which then read "(of kills)". Success always counts all attempts. Ranking on successful runs only can put a setup that rarely succeeds near the top, so the Solver reminds you to set a Minimum success % with it.',
  ] },
  { version: '1.20.3', date: '2026-10-11', items: [
    'Report tables (with two or more sets): the best value in each row is bold - the fastest split times, the deepest reds procs, the earliest P3 20% tick and the highest success / breakpoint rates. Ties are all bold; nothing is bold when every set is equal.',
  ] },
  { version: '1.20.2', date: '2026-10-11', items: [
    'A Minimize button at the right of the Run report / Optimizer / Solver / What\'s new tabs hides that section (a running report or search keeps going). Click any tab, or Show, to bring it back; the choice is remembered in this browser.',
  ] },
  { version: '1.20.1', date: '2026-10-11', items: [
    'New "Minimize chart" button next to Scale: hides the import box / chart builder so Run report, the Optimizer and the Solver are right below (the chart is still used). "Show chart" brings it back; the choice is remembered in this browser.',
  ] },
  { version: '1.20.0', date: '2026-10-11', items: [
    'Verz Solver, Advanced (each off by default): "Let the solver decide the shadow player" (3-5 man) - the shadow role, with its modes (3:1, Shadow while LB, Deep proc) and mage gear, is tried on every player slot; and "Let the solver decide who has a blowpipe" (every scale) - set how many blowpipes the team has and the solver tries every way of handing them out (who has one decides who can take the purple DC, and the P1 blowpipe fills). Results name the slot (e.g. Player 3): the player with the shadow gear or a blowpipe takes that slot. See setup lists the shadow player(s) and blowpipes, and Copy to set / Save as chart write them (with the mage gear) into the chart.',
    'Optimizer: new options to sweep who holds the Lightbearers, the blowpipes and (3-5 man) the shadow (with its modes and mage gear). Setups where the purple DC has no blowpipe are skipped.',
    'Verz Solver: P1 charts no longer give blowpipe hits (B) to a player without a blowpipe.',
    'Chart builder: choosing a saved or default chart loads it into the set that is open (A, B or C); the other sets stay as they are.',
  ] },
  { version: '1.19.1', date: '2026-10-11', items: [
    'Verz Solver: with "Let the solver pick Boak sides" ticked (Advanced), the Boak side column under Players shows "Solver" instead of a choice, and every player\'s East pattern can be set (used if the solver puts them East).',
  ] },
  { version: '1.19.0', date: '2026-10-10', items: [
    'New team setting, East bounce tech (3-5 man, 0-3, off by default): in P2 before reds, on the first that-many Verzik attacks the East Boak players line up with, they attack on her attack tick instead of waiting a tick, chancing her bounce (50% that one of them is bounced; certain if every player is chancing). The bounced player\'s swing still lands; their next attack is a ZCB with dragon ruby bolts (e) in their melee gear plus Blessed Dizana\'s quiver, Necklace of rupture and Rigour, then they scythe again on the same rhythm. It stops after 2 bounces. A 3:1 player who is chancing scythes that attack and goes back to 3:1 afterwards. In the chart builder (team settings), the chart template and Mechanics & behavior.',
    'Charts with East bounce tech at 0 (every existing chart) give exactly the same results as before with the same seed.',
    'Optimizer (3-5 man): two new team options to sweep - Boak sides (every West / East split with at least one player on each side) and East bounce tech (0-3).',
    'Verz Solver (3-5 man), Advanced: "Let the solver try East bounce tech (0-3)" and "Let the solver pick Boak sides (West / East)" - both off by default. With them on, the solver tries every value / every split (at least one player each side) for its setups; See setup shows the Boak sides and East bounce tech, and Copy to set / Save as chart write them into the chart. Every player\'s East pattern now defaults to 0-T in the Solver form.',
  ] },
  { version: '1.18.2', date: '2026-10-09', items: [
    'Chart builder and Verz Solver: ticking Shadow or a shadow mode (far right of the gear table) no longer scrolls the table back to the left.',
  ] },
  { version: '1.18.1', date: '2026-10-09', items: [
    'Breakpoints work the same everywhere: times are rounded down to a tick (0.6s) and a raid counts if it finishes at that time or faster - in the Run report, the Optimizer and the Verz Solver. (The report and the Optimizer used to count only raids strictly faster than the time typed, so a room ending exactly on the breakpoint tick didn\'t count.) Labels now read "2:48.6 or faster".',
    'Optimizer (duos): a raid where both players die in P1 or P3 counts as a failed raid, like in the Verz Solver.',
    'Verz Solver: for the best setups, each Lightbearer player\'s ring swap % is tried 10 higher and 10 lower together with the setup\'s best reds DC pairs (a DC\'s +15 can change which ring swap % works best). Players\' 3-tick weapon now defaults to Eye of ayak.',
  ] },
  { version: '1.18.0', date: '2026-10-09', items: [
    'Verz Solver: your chart is now also edited. From each filled set\'s own Dawn rotation, the solver tries every chart one change away - who has each Dawn, Dawns earlier or later, surges, spec transfers, start specs, and players swapping whole roles - keeps the best and edits those again (Quick 1 round, Standard 2, Thorough 3). The best few go through the full search with your chart\'s settings ("edited from your Set A").',
    'Verz Solver (3-5 man): the Dawn threshold is now picked by the solver (1-6%) instead of being a form input - it decides how much spec is saved at the end of P1 for the claws in reds. See setup shows it, and Copy to set / Save as chart write it into the chart.',
    'Verz Solver: a wider P1 search on Standard and Thorough. Besides the fastest P1 charts, the fastest chart for each way the spec ends up split between players at the end of P1 goes into the room search (who has the spec for the claws in reds decides a lot of raids). Thorough also searches more Dawn rotations and keeps more setups through each stage. Searches take longer than before.',
    'Verz Solver: the minimum success % is applied on the final run only (the early stages allow 10 points under it), so setups aren\'t cut before their ring swaps, thresholds and horns have been tuned.',
  ] },
  { version: '1.17.4', date: '2026-10-09', items: [
    'Verz Solver: new "Also try my chart" option (on by default). Every filled set (A, B, C) of the chart on this page - imported or built - is run exactly as charted and always listed ("Your Set A"), and also goes through the same search (ring swap %, purple, reds DCs, horns; duos: 2nd purple, shadow mode, thresholds) - those rows say "from your Set A". So the results are never worse than your own chart. If your set\'s settings differ from the Solver form (gear, prayer...), the results say which, since those rows use your chart\'s own settings. Copy to set / Save as chart on those rows keep your chart\'s settings.',
    'Verz Solver: setups where a player misses their claw in reds are no longer left out - the setups are ranked on breakpoints and success like any other.',
    'Verz Solver: the solved P1 chart is kept within the chart\'s columns (80 ticks in 3-5 man, 140 in duos), so Copy to set always plays exactly like the solved setup.',
  ] },
  { version: '1.17.3', date: '2026-10-08', items: [
    'Dawnbringer autos (A) for Shadow players now use their mage gear and Augury: max hit = Magic / 6 (rounded down) x (100 + the magic damage of their mage helm, top, legs and cape + occult 5 + Avernic treads 2 + Confliction gauntlets 7 + Augury 4)%. A duo mage at their boosted 112 Magic in Ancestral with an imbued saradomin cape hits up to 23 (it was 17). Other players\' Dawn autos are unchanged (17).',
    'This changes results for charts where a Shadow player uses Dawn autos (mostly duos); every other chart gives the same results as before with the same seed. The Verz Solver now weighs the mage\'s Dawn autos against scythes the same way.',
  ] },
  { version: '1.17.2', date: '2026-10-08', items: [
    'Verz Solver (duos): no blowpipe on the tick after a Verzik auto you dodge - it\'s too far away; it can fire from the tick after that. Eye of ayak still goes on the tick after.',
  ] },
  { version: '1.17.1', date: '2026-10-08', items: [
    'Verz Solver: the team\'s supplies have their own group at the top of Advanced - Brew sips, Super combat sips, Restore sips and Sharks - editable in every scale (defaults as in the chart template; duos start at 32 brew sips).',
  ] },
  { version: '1.17.0', date: '2026-10-08', items: [
    'New: the Verz Solver tab (next to Optimizer), every scale. Set the team\'s gear and settings (Team, Players and Advanced sections, saved per scale in this browser) - you don\'t chart anything. The solver writes the P1 chart and picks the start specs, who wears Lightbearer (from how many rings the team has), each Lightbearer player\'s ring swap %, the purple DC and the reds West/East DCs. 3-5 man: also who holds each Soulflame horn (2 in 5s, 1 otherwise by default) and whether it\'s used in P2, P3 or both. Duos: also the 2nd purple DC, the mage\'s shadow mode (Shadow camp, 3:1, Shadow while LB, or 3:1 + Shadow while LB) and the P1 Dawn and P2 last-hit thresholds (1-5%).',
    'Everyone has to claw in reds: setups where a player misses their claw are never suggested. Custom surge timing: blank lets the solver place the surge in P1; filled, the surge is on cooldown until that room time.',
    'Results like the Optimizer: breakpoints (a raid counts if it is equal or faster - times round down to a tick) and raid success, ranked by the breakpoint you pick or by success; click a column to sort it. Optional minimum success %: if no setup reaches it, the setups with the highest success are shown instead. Duos also show the wipe rate (both players die in P1 or P3), which counts as a failed raid.',
    'See setup: the P1 chart and every choice the solver made. Copy to Set A, B or C puts it into Build chart on this page (to run reports or optimize it), and Save as chart keeps it, named, in your chart library.',
    'Duo P1 charts follow the duo rules: no melee from 3 ticks before to 3 ticks after an auto you dodge, only the Dawnbringer the tick before it, Dawn autos for the mage, and pulling up on the last auto before the kill when it helps.',
    'The search uses every core of your computer. Search depth: Quick, Standard or Thorough.',
  ] },
  { version: '1.16.1', date: '2026-10-08', items: [
    '4 Claw Priority note (trios): it\'s better for a non-shadow player to push for 100% spec in reds, so where you can, give the last Dawn spec (the one most likely to go unused) to a non-shadow player. Added to the chart builder and Mechanics & behavior. The trio shadow alert now warns when the shadow player has the last Dawn spec (it used to suggest the opposite). No change to results.',
  ] },
  { version: '1.16.0', date: '2026-10-08', items: [
    'Has BP: a new checkbox per player in the gear table (every scale; ticked by default, and older charts count as ticked). Unticked: no blowpipe in P1 (B is flagged in the chart checks), no blowpipe tick fills or crab blowpipe in reds, and the player can\'t pop the purple crab.',
    'If the purple DC (1st or 2nd purple in duos) has no blowpipe the sim won\'t run: "A blowpipe is required to pop the purple crab. Either change the player who DC\'s purple, or add a blowpipe to [player]". The Optimizer only offers blowpipe owners as the purple DC, and 4 Claw Priority only hands the purple DC to a player with a blowpipe.',
  ] },
  { version: '1.15.2', date: '2026-10-08', items: [
    'Shadow modes: Shadow camp, 3:1, Shadow while LB and Deep proc can only be ticked for a player with Shadow ticked, and Shadow camp can\'t be combined with 3:1 or Shadow while LB (the chart builder greys these out and says why; the Optimizer skips such setups).',
    'Note on the chart builder and in Mechanics & behavior: Shadow while LB takes priority over 3:1 - with both ticked, they shadow on Lightbearer hits, then 3:1 after the ring swap.',
    'Fixed: 3:1 ticked for a player without Shadow made them cast shadows in P2. Imported charts with these combinations now run with a note saying what was ignored.',
  ] },
  { version: '1.15.1', date: '2026-10-08', items: [
    'Chart template: the spreadsheet\'s own End spec / Room Time / LB swings / Time of regen columns now follow the 95% start rule too (no R charted: regen held until the first Dawn spec, forced regen the tick after). Download the template again to get it.',
  ] },
  { version: '1.15.0', date: '2026-10-08', items: [
    'Players starting at 95%: if their chart has no R, they get no regen before their first Dawn spec, then a forced regen (as if R) on the tick after it - so a regen can never take them from 95% to 100% before they spec. Applies to the sim and the page\'s spec planner; a charted R works as before.',
  ] },
  { version: '1.14.0', date: '2026-10-08', items: [
    'Optimizer: optimize several sets at once. Tick Set A, B and/or C (sets with a filled P1 chart), choose the inputs to vary once, and every ticked set is searched with them on the same raids. Options a set doesn\'t have are skipped for that set.',
    'Results: one ranked table per set, or tick "Combine into one ranked list" for a single ranking across all sets (with a Set column). Switching views doesn\'t re-run anything. Sets are named with the Run tab\'s set labels.',
  ] },
  { version: '1.13.1', date: '2026-10-08', items: ['Optimizer: Amulet (Rancour / Blood fury) is back as a per-player option.'] },
  { version: '1.13.0', date: '2026-10-08', items: [
    'Optimizer: each player\'s options sit in a collapsible section (closed by default, with Expand all / Collapse all; the header shows how many options you\'re varying).',
    'Optimizer: mage gear is chosen per piece - Mage helm, Mage top, Mage bottom (plus Mage cape) - instead of a whole Ancestral / Virtus set.',
    'New mage helm options, in the chart (template and builder) and the Optimizer: Take off (no helm at all while shadowing) and None (keeps the melee helm on).',
    'Optimizer: removed melee gear (helm, body, legs, amulet), melee prayer, Boak side, Redemption flick and Pass green if death. East Pattern is only offered for East Boak players.',
  ] },
  { version: '1.12.0', date: '2026-10-08', items: [
    'Set C: a third setup to compare. "Build chart on this page" has Set A / Set B / Set C tabs (copy any set to any other), the Run tab has a Set C label, and the report, charts and Optimizer handle all three. Saved charts and chart files include Set C.',
    'Set C lives on the page: the spreadsheet template still has Sets A and B (an imported chart can be copied to the page with "Edit this chart on the page" and given a Set C there).',
  ] },
  { version: '1.11.0', date: '2026-10-08', items: [
    'Phases: the Run tab and the Optimizer can simulate the Full raid, P1 + P2 (stops when P2 dies) or P1 only. Times, splits, success and breakpoints then refer to the end of that phase. P1 only runs about 3x faster than a full raid.',
    'Every raid now has its own random stream, so with the same seed P1 only, P1 + P2 and Full raid play the very same raids (success always nests: Full <= P1 + P2 <= P1). Same seed still gives the same result on any computer or thread count.',
  ] },
  { version: '1.10.0', date: '2026-10-08', items: [
    '4 Claw Priority (trio, on by default - new checkbox in the 3-man team settings, and in the chart template). If Verzik\'s P1 dies in 11 or fewer Dawn specs, the player who didn\'t use their last Dawn (if several: highest spec % out of P1, then closest to their next regen) prioritises 100% spec for reds. They take over the purple DC and camp Lightbearer until Ultor still gets both claws off by r36 - or, if that can\'t be reached, until Ultor gives 80% by r40. The others camp Lightbearer until Ultor still gives one claw by r36. All 12 Dawns used, or unchecked: rings follow the chart. This replaces the old "shadow player camps Lightbearer to 100%" rule.',
    'Crystal halberd spec damage corrected: each hit that passes accuracy rolls 1 to your normal max hit, then adds 10% of that max (rounded down). It used to roll up to a 10% higher max instead. Applies to reds r40, duo reds and P3.',
    'The reds-start estimate used by the ring-swap guards never assumes a slower P2 than typical, so nobody swaps to Ultor too early.',
  ] },
  { version: '1.9.0', date: '2026-10-08', items: [
    'Default ring swap: a Lightbearer player with no Ring switch % and no Target spec now swaps to Ultor the tick the Lightbearer regen in progress at the end of P1 lands (during the P1 to P2 gap, or early in P2). Before, they stayed on Lightbearer for the whole room.',
    'Reds guard: they only swap if they would still reach 50% (one claw) by reds r36 on Ultor (duo: set-2 r11), using the P2 pace to estimate when reds start. Otherwise they keep Lightbearer and check again on each regen.',
    'A filled Ring switch % or Target spec works exactly as before (results are identical).',
  ] },
  { version: '1.8.1', date: '2026-10-08', items: [
    'Breakpoints are kept per scale (Run tab and Optimizer), so duo times don\'t follow you to 4-man. The Optimizer\'s breakpoints start blank: leave them blank to rank by success rate.',
    'Report charts: labels are placed so they never overlap each other or the marker dots, and stay off the lines where possible (with a thin pointer line when a label has to move away).',
    'Fixed: pressing Start search while the Optimizer was still measuring this computer\'s speed could make the search hang with no progress.',
  ] },
  { version: '1.8.0', date: '2026-10-08', items: [
    'Chart library (Build chart on this page): give a chart a name and Save it in this browser. Pick any saved chart from the Chart list to load it, and Delete it from the same bar. The bar shows when the page has unsaved changes.',
    'Default charts: ready-made charts appear in the same Chart list (under "Default charts") for the selected scale. Loading one gives you a copy - save it under your own name to keep changes.',
    'New starts a blank chart. Save to file now uses the chart\'s name in the file name.',
  ] },
  { version: '1.7.0', date: '2026-10-08', items: [
    'Report: new chart "Finished by this time or faster - % of all attempts". Failed raids count as attempts, so each line levels off at the set\'s success rate (dashed line). This is your odds per attempt, the same way the Optimizer counts.',
    'Report: the Splits table and the existing charts now say clearly that they use successful runs only, with the number of kills out of all attempts for each set.',
    'Run tab: optional Breakpoints (e.g. 5:21, 5:12, 5:00). They are marked on the new chart and added to the Odds table as "Under 5:00 (all attempts)" and "(of kills)". Remembered in your browser.',
  ] },
  { version: '1.6.1', date: '2026-10-05', items: [
    'Chart builder: "Clear chart" empties just the P1 chart (everything else stays).',
    'Chart builder: "Lock chart" protects the P1 chart - its cells can\'t be edited, and "Reset this set" / "Copy" leave it alone while resetting or copying everything else. Each set has its own lock, saved with the chart.',
  ] },
  { version: '1.6.0', date: '2026-10-05', items: [
    'Faster: the simulator runs about 1.3-1.5x faster per core (the detailed raid log is no longer built when nobody is reading it, and a per-tick chart lookup now happens once per raid). Results are exactly the same as before.',
    'Uses every logical core by default (was cores minus one). Add ?threads=N to the address to use fewer.',
    'Workers warm up in the background as soon as a chart is loaded, so the first run starts at full speed.',
    'Optimizer run-time estimates re-measured for the faster engine.',
  ] },
  { version: '1.5.0', date: '2026-10-05', items: [
    'Multithreading reworked: report runs are split into 2,000-raid chunks shared across reusable Web Workers (cores minus one, up to 12). The same seed now gives exactly the same results on any computer and any number of threads.',
    'Very large runs (hundreds of thousands to millions of raids) no longer fail when the results are combined.',
    'Stop button for report runs. The status line shows threads used and raids per second. Small runs and browsers without Web Workers run on the main thread with identical results.',
    'Add ?threads=N to the page address to choose the thread count (also used by the Optimizer).',
  ] },
  { version: '1.4.0', date: '2026-10-05', items: ['4 and 5-man reports: new row "P3 20% on or before tick 72 (before webs, of kills)" - how often Verzik drops below 20% in P3 by tick 72 (tick 1 = P3 attackable), as a share of successful runs.'] },
  { version: '1.3.2', date: '2026-10-05', items: ['Mechanics & behavior: each section is its own dropdown (collapsed until clicked), with Expand all / Collapse all; searching opens the matching sections. The top toggles look like dropdown buttons.'] },
  { version: '1.3.1', date: '2026-10-05', items: ['"View mechanics & behavior" at the top of the page: the full Mechanics & behavior sheet from the chart template, with search and a scale filter.'] },
  { version: '1.3.0', date: '2026-10-05', items: [
    'Dark mode (the default): a Light mode / Dark mode switch at the top right remembers your choice.',
    'P1 chart on the page uses the same code colours as the spreadsheet (Dawn spec purple, Scythe green, surge pink, X dark grey, spec transfers green...), auto-tick columns are tinted, and unknown codes turn red.',
  ] },
  { version: '1.2.1', date: '2026-10-05', items: ['Video walkthrough: "Watch the video walkthrough" under the intro at the top of the page.'] },
  {
    version: '1.2.0', date: '2026-10-05',
    items: [
      'East Pattern (3-5 man): a dropdown next to East Boak. A = the standard East boak pattern (no change from before). 0-T = an East Boak player loses no ticks to the purple spawn and keeps attacking at the normal pace. B, C and FLEX are coming later.',
      'Chart template updated with the East Pattern column (download it again from the link at the top). Older charts still work: a blank East Pattern counts as A.',
      'Optimizer (3-5 man): can now vary each player\'s Boak side and East Pattern.',
    ],
  },
  {
    version: '1.1.0', date: '2026-10-05',
    items: [
      'Build a chart right on the page ("Build chart on this page"), with the same inputs as the spreadsheet template, the spec planner (End spec, Room Time, LB swings, Time of regen) and chart checks. Saved in your browser; can be saved to / opened from a file.',
      'Optimizer tab: pick which chart inputs to vary (ring swap %, death charges, deep proc, gear, prayers, shadow modes, toggles), set your own time breakpoints, and the page searches for the setups that beat them most often. Shows an estimated run time first.',
      'Duo report: "Fastest completed run" and how often it happened.',
      'Duo report: average 1st and 2nd reds depth (Verzik HP % at the shield) for the median, top 10%, top 25% and bottom 25% of room times.',
      'Reports show the sim version they were made with.',
    ],
  },
  {
    version: '1.0.0', date: '2026-10-05',
    items: ['First web release: run 2-5 man charts in the browser and download the report.'],
  },
];
