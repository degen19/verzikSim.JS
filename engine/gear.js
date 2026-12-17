// Port of gear.py - item registry (OSRS Wiki stats) and magic attack helpers.
//
// Each item: atk / dfn = (stab, slash, crush, magic, ranged); str, rstr = melee / ranged strength;
// mdmg = magic damage %; pray = prayer bonus; slot; two_handed for weapons.
import { floordiv } from './util.js';
import { hit_chance } from './sim.js';

/** Python item(slot, atk=..., dfn=..., str=0, rstr=0, mdmg=0, pray=0, **kw) -> item(slot, atk, dfn, { str, rstr, mdmg, pray, ...kw }) */
export function item(slot, atk = [0, 0, 0, 0, 0], dfn = [0, 0, 0, 0, 0], kw = {}) {
  const { str = 0, rstr = 0, mdmg = 0, pray = 0, ...rest } = kw;
  const d = { slot, atk, dfn, str, rstr, mdmg, pray };
  Object.assign(d, rest);
  return d;
}

export const ITEMS = {
  // ---- melee armour (already in the sim)
  'Torva full helm':  item('head', [0, 0, 0, -5, -5], [59, 60, 62, -2, 57], { str: 8, pray: 1 }),
  'Torva platebody':  item('body', [0, 0, 0, -18, -14], [117, 111, 117, -11, 142], { str: 6, pray: 1 }),
  'Torva platelegs':  item('legs', [0, 0, 0, -24, -11], [87, 78, 79, -9, 102], { str: 4, pray: 1 }),
  'Oathplate helm':   item('head', [0, 10, 0, -2, -7], [50, 72, 45, 0, 50], { str: 6 }),
  'Oathplate chest':  item('body', [0, 16, 0, -16, -18], [105, 128, 100, -5, 112], { str: 4 }),
  'Oathplate legs':   item('legs', [0, 12, 0, -12, -14], [75, 100, 73, -3, 81], { str: 2 }),
  'Ferocious gloves': item('hands', [16, 16, 16, -16, -16], undefined, { str: 14 }),
  'Infernal cape':    item('cape', [4, 4, 4, 1, 1], [12, 12, 12, 12, 12], { str: 8, pray: 2 }),
  'Amulet of rancour': item('neck', [25, 25, 25, -6, -8], undefined, { str: 12, pray: 2 }),
  'Amulet of blood fury': item('neck', [10, 10, 10, 10, 10], [15, 15, 15, 15, 15], { str: 8, pray: 5 }),
  'Ultor ring':       item('ring', undefined, undefined, { str: 12 }),
  'Lightbearer':      item('ring'),
  // ---- shared
  'Avernic treads (max)': item('feet', [5, 5, 5, 11, 15], [21, 25, 25, 10, 10], { str: 6, rstr: 3, mdmg: 2 }),
  'Confliction gauntlets': item('hands', [0, 0, 0, 20, -4], [15, 18, 7, 5, 5], { mdmg: 7, pray: 2 }),
  // ---- mage armour
  'Ancestral hat':        item('head', [0, 0, 0, 8, -2], [12, 11, 13, 5, 0], { mdmg: 3 }),
  'Ancestral robe top':   item('body', [0, 0, 0, 35, -8], [42, 31, 51, 28, 0], { mdmg: 3 }),
  'Ancestral robe bottom': item('legs', [0, 0, 0, 26, -7], [27, 24, 30, 20, 0], { mdmg: 3 }),
  // Virtus: 2% each; with Ancient Magicks combat spells +3% more per piece (not used for powered staves)
  'Virtus mask':          item('head', [0, 0, 0, 8, -3], [15, 14, 16, 6, 0], { mdmg: 2, ancients_mdmg: 3 }),
  'Virtus robe top':      item('body', [0, 0, 0, 35, -11], [47, 36, 56, 31, 0], { mdmg: 2, ancients_mdmg: 3 }),
  'Virtus robe bottom':   item('legs', [0, 0, 0, 26, -9], [31, 28, 34, 22, 0], { mdmg: 2, ancients_mdmg: 3 }),
  'Occult necklace':      item('neck', [0, 0, 0, 12, 0], undefined, { mdmg: 5, pray: 2 }),
  'Imbued saradomin cape': item('cape', [0, 0, 0, 15, 0], [3, 3, 3, 15, 0], { mdmg: 2 }),
  'Magus ring':           item('ring', [0, 0, 0, 15, 0], undefined, { mdmg: 2 }),
  "Elidinis' ward (f)":   item('shield', [0, 0, 0, 25, 0], [53, 55, 73, 2, 52], { mdmg: 5, pray: 4 }),
  "Book of the dead":     item('shield', [0, 0, 0, 6, 0]),                      // thralls: worn or carried
  // ---- ranged armour (OSRS Wiki)
  'Masori mask (f)':      item('head', [0, 0, 0, -1, 12], [8, 10, 12, 12, 9], { rstr: 2, pray: 1 }),
  'Masori body (f)':      item('body', [0, 0, 0, -4, 43], [59, 52, 64, 74, 60], { rstr: 4, pray: 1 }),
  'Masori chaps (f)':     item('legs', [0, 0, 0, -2, 27], [35, 30, 39, 46, 37], { rstr: 2, pray: 1 }),
  'Void ranger helm':     item('head', undefined, [6, 6, 6, 6, 6], { void: true, voidHelm: 'range' }),
  'Void mage helm':       item('head', undefined, [6, 6, 6, 6, 6], { void: true, voidHelm: 'mage' }),
  'Elite void top':       item('body', undefined, [45, 45, 45, 45, 45], { pray: 3, void: true }),
  'Elite void robe':      item('legs', undefined, [30, 30, 30, 30, 30], { pray: 3, void: true }),
  'Void knight gloves':   item('hands', undefined, [6, 6, 6, 4, 6], { void: true }),
  'Zaryte vambraces':     item('hands', [-8, -8, -8, 0, 18], [8, 8, 8, 5, 8], { rstr: 2, pray: 1 }),
  "Blessed dizana's quiver": item('cape', [0, 0, 0, 0, 18], undefined, { rstr: 3, quiver: { atk: 10, rstr: 1 } }),   // +10 / +1 on arrows and bolts
  'Necklace of anguish':  item('neck', [0, 0, 0, 0, 15], undefined, { rstr: 5, pray: 2 }),
  'Necklace of rupture':  item('neck', [0, 0, 0, 0, 20], undefined, { rstr: 8, pray: 3 }),
  'Venator ring':         item('ring', [0, 0, 0, 0, 10], undefined, { rstr: 2 }),
  // ---- ammo
  'Dragon arrow':         item('ammo', undefined, undefined, { rstr: 60, arrow: true }),
  'Seeking dragon arrow': item('ammo', [0, 0, 0, 0, 20], undefined, { rstr: 60, arrow: true, bowAtkOnly: true, minHit: 3 }),   // +20 ranged attack with bows only; min hit 3
  'Ruby dragon bolts (e)': item('ammo', undefined, undefined, { rstr: 122, bolt: true }),
  'Diamond ascension bolts (e)': item('ammo', undefined, undefined, { rstr: 58, ascensionBolt: true }),   // Armour Piercing: 5.5% (Kandarin hard diary): can't miss, 0-115% of their max
  // ---- weapons
  "Tumeken's shadow":     item('weapon', [0, 0, 0, 35, 0], [0, 0, 0, 20, 0], { pray: 1, speed: 5, two_handed: true,
                                 spell: 'shadow' }),
  "Zorya's tome":         item('weapon', [0, 0, 0, 45, 0], [1, 5, 5, 10, 0], { mdmg: 15, pray: 2, speed: 3, two_handed: true, base: 18,
                                 spec: { cost: 50, acc: 2.5, dmg: 1.6, buffed: 3, chain: 5, buffSpeed: 2, keepTicks: 50 } }),   // Zorya's flow: +150% acc, +60% dmg
  'Eye of ayak':          item('weapon', [0, 0, 0, 30, 0], [1, 5, 5, 10, 0], { pray: 2, speed: 3 }),
  'Sanguinesti staff':    item('weapon', [0, 0, 0, 25, -4], [2, 3, 1, 15, 0], { speed: 4 }),
  'Shadow ancient sceptre': item('weapon', [20, -1, 50, 20, 0], [2, 3, 1, 15, 0], { str: 60, mdmg: 10, pray: -1, speed: 5, shadowDrain: true }),   // shadow spells also drain Attack, Strength and Defence (if not already drained)
  'Shadow Barrage':       { slot: 'spell', base: 28, speed: 5, aoe: 3, drainAtk: 0.15, level: 88 },   // Ancient Magicks, 3x3; -15% Attack if not already drained
  'Twisted bow':          item('weapon', [0, 0, 0, 0, 70], undefined, { rstr: 20, speed: 5, two_handed: true, bow: true }),
  'Toxic blowpipe':       item('weapon', [0, 0, 0, 0, 30], undefined, { rstr: 55, speed: 2, two_handed: true }),   // dragon darts included
  'Dragon dart':          item('weapon', [0, 0, 0, 0, 0], undefined, { rstr: 35, speed: 2, thrown: true }),   // thrown, Rapid (2 ticks), one-handed
  'Ascension crossbows':  item('weapon', [0, 0, 0, 3, 34], [-7, -5, 0, 10, 0], { speed: 2, two_handed: true, ascension: true }),   // Rapid (2 ticks); ascension bolts only
  'Tonalztics of Ralos':  item('weapon', [0, 0, 0, 0, 115], undefined, { rstr: 55, pray: 2, speed: 6, two_handed: true, thrown: true, twoHits: true, maxPct: 0.75, spec: 50 }),   // charged: two rolls, each 0-75% of their ranged max (6 ticks, Rapid). Ralos Spec: +50% accuracy, each hit (1+) drains Defence by 1/8 of Magic - the first hit's drain counts for the second roll
  'Zaryte crossbow':      item('weapon', [0, 0, 0, 0, 110], undefined, { speed: 5, crossbow: true }),
  'Scythe of vitur':      item('weapon', [70, 125, 30, -6, 0], undefined, { str: 75, speed: 5, two_handed: true }),   // attack stats as the sim uses them
  'Dragon claws':         item('weapon', [41, 57, -4, 0, 0], undefined, { str: 56, speed: 4, spec: 50 }),
  'Crystal halberd':      item('weapon', [85, 110, 5, -4, 0], undefined, { str: 118, speed: 7, two_handed: true, spec: 30 }),   // Sweep: 110% damage; a large target is hit twice (the second at 75% accuracy)
  'Ice ancient sceptre':  item('weapon', [20, -1, 50, 20, 0], [2, 3, 1, 15, 0], { str: 60, mdmg: 10, pray: -1, speed: 5 }),   // ice spells freeze 10% longer (see maiden.js FREEZE)
  'Kodai wand':           item('weapon', [0, 0, 0, 28, 0], [0, 0, 0, 20, 0], { mdmg: 15, speed: 5 }),   // Ice Barrage (the freezes)
  "Dinh's bulwark":       item('weapon', [0, 0, 124, 0, 0], [106, 109, 109, -10, 148], { str: 38, speed: 5, two_handed: true, spec: 50 }),   // Shield Bash (see maiden.js)
  'Black chinchompa':     item('weapon', [0, 0, 0, 0, 80], undefined, { rstr: 30, speed: 3, two_handed: true }),   // medium fuse (rapid)
  'Elder maul':           item('weapon', [0, 0, 135, 0, 0], undefined, { str: 147, speed: 6, two_handed: true, spec: 50 }),   // Pulverize: +25% accuracy, -35% Defence on a hit
  'Bandos godsword':      item('weapon', [0, 132, 80, 0, 0], undefined, { str: 132, speed: 6, two_handed: true, spec: 50 }),   // Warstrike: 2x accuracy (vs slash), max x1.1 x1.1, drains Defence (then other stats) by the damage
  'Sulphur blades':       item('weapon', [11, 72, 0, 0, 0], undefined, { str: 64, speed: 4 }),
  'Obligator':            item('weapon', [22, -8, 120, 0, 0], [0, 16, 0, 3, 8], { str: 40, pray: 3, speed: 3, two_handed: true }),   // formerly "Breaker". Smash (3t) only; the charged 5t Thrust (up to 3 targets in a line, best of 2+ rolls, +20% on size-2 targets) is a to-do
  'Swift blade':          item('weapon', undefined, undefined, { speed: 3 }),
};
// elite void set effects (all four pieces): ranged +10% accuracy, +12.5% damage; with the mage helm, +45% magic accuracy
// (the effective Magic level, after the prayer, before the +9) and +5% magic damage (added to the gear's magic damage %)
export const ELITE_VOID_RANGED = { acc: 1.10, dmg: 1.125 };
export const ELITE_VOID_MAGE = { acc: 1.45, dmg: 5 };
const VOID_BODY = ['Elite void top', 'Elite void robe', 'Void knight gloves'];
/** The full elite void set with this helm ('range' / 'mage') among these item names. */
export const voidSet = (names, helm) => names.some((n) => ITEMS[n] && ITEMS[n].voidHelm === helm) && VOID_BODY.every((n) => names.includes(n));
/** The effective Magic level for accuracy: floor(level x prayer), x1.45 in the elite void mage set, then + add. */
export const magicEff = (level, pa, mageVoid, add = 9) => Math.floor(Math.floor(level * pa) * (mageVoid ? ELITE_VOID_MAGE.acc : 1)) + add;

export const MAGE_SET = ['Ancestral hat', 'Ancestral robe top', 'Ancestral robe bottom', 'Occult necklace',
  'Imbued saradomin cape', 'Confliction gauntlets', 'Avernic treads (max)'];


export function totals(names) {
  const t = { atk: [0, 0, 0, 0, 0], dfn: [0, 0, 0, 0, 0], str: 0, rstr: 0, mdmg: 0, pray: 0 };
  for (const n of names) {
    const it = ITEMS[n];
    if (it === undefined) throw new Error(`KeyError: ${n}`);
    for (let i = 0; i < 5; i++) {
      t.atk[i] += it.atk[i]; t.dfn[i] += it.dfn[i];
    }
    for (const k of ['str', 'rstr', 'mdmg', 'pray']) t[k] += it[k];
  }
  t.mageVoid = voidSet(names, 'mage');
  if (t.mageVoid) t.mdmg += ELITE_VOID_MAGE.dmg;
  return t;
}


/** Tumeken's shadow: max floor(magic/3)+1; worn magic attack and magic damage x3 (x4 in ToA),
 * damage capped at +100%. Augury: accuracy x1.25, +4% damage (not multiplied).
 * Returns [attack_roll, max_hit] or [attack_roll, max_hit, hit_chance] when def_roll is given. */
/** Zorya's tome (magic, 3 ticks; 2 while buffed by Zorya's Flow): [attack roll, max hit] (+ hit chance with def_roll)
 *  at `magic_level` (112: boosted). Max hit floor(Magic / 3) - 9, raised by magic damage % (the tome's 15% with the
 *  rest of their magic gear) and Augury. k: Zorya's Flow boosts on this attack - 0 an auto, 1 the spec or a buffed
 *  auto (+150% accuracy, +60% damage), 2 a spec while buffed (+300%, +120%). */
export function tome_attack(gear, magic_level = 112, opts = {}) {
  const { prayer = 'Augury', def_roll = null, stance = 3, k = 0 } = opts;
  const t = totals([...gear, "Zorya's tome"]);
  const [pa, pdmg] = prayer === 'Augury' ? [1.25, 4] : [1.0, 0];
  const eff = magicEff(magic_level, pa, t.mageVoid, 8 + stance);
  const roll = Math.floor(eff * (t.atk[3] + 64) * (1 + 1.5 * k));
  const base = floordiv(magic_level, 3) - 9;
  const mx = Math.floor(floordiv(base * (100 + t.mdmg + pdmg), 100) * (1 + 0.6 * k));
  if (def_roll == null) return [roll, mx];
  return [roll, mx, hit_chance(roll, def_roll)];
}
export function shadow_attack(gear, magic_level, opts = {}) {
  const { prayer = 'Augury', in_toa = false, def_roll = null, stance = 3 } = opts;
  const t = totals([...gear, "Tumeken's shadow"]);
  const mult = in_toa ? 4 : 3;
  const atk_bonus = t.atk[3] * mult;                      // all worn magic attack (staff included), negatives too
  const [pa, pdmg] = prayer === 'Augury' ? [1.25, 4] : [1.0, 0];
  const eff = magicEff(magic_level, pa, t.mageVoid, 8 + stance);  // accurate stance +3 (spec formula)
  const roll = eff * (atk_bonus + 64);
  const base = floordiv(magic_level, 3) + 1;
  const vd = t.mageVoid ? ELITE_VOID_MAGE.dmg : 0;        // the void's +5% isn't the gear's: not tripled
  const dmg_pct = Math.min(100, (t.mdmg - vd) * mult) + vd;
  const mx = floordiv(base * (100 + dmg_pct + pdmg), 100);
  if (def_roll == null) return [roll, mx];
  return [roll, mx, hit_chance(roll, def_roll)];
}
