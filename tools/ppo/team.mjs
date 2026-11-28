// A full max-gear team for headless Maiden runs (the server bots' kit: elite void, Ancestral, every weapon the
// procedure uses), with the 3s / 4s procedure defaults.
import { PROC_DEFAULT, roleDefault, procedureOf, procedureOpts } from '../../engine/maiden.js';
import { blankPlayer } from '../../engine/loadout.js';

const RANGE = { head: 'Void ranger helm', cape: "Blessed dizana's quiver", neck: 'Necklace of anguish', body: 'Elite void top', legs: 'Elite void robe', hands: 'Void knight gloves', feet: 'Avernic treads (max)', ring: 'Venator ring', shield: '' };
const MAGE = { head: 'Ancestral hat', cape: 'Imbued saradomin cape', neck: 'Occult necklace', body: 'Ancestral robe top', legs: 'Ancestral robe bottom', hands: 'Confliction gauntlets', feet: 'Avernic treads (max)', ring: 'Magus ring', shield: '' };
const WEAPONS = ['Twisted bow', 'Scythe of vitur', 'Toxic blowpipe', 'Ascension crossbows', 'Zaryte crossbow', 'Tonalztics of Ralos', 'Elder maul', 'Bandos godsword', 'Dragon claws', 'Eye of ayak', 'Crystal halberd', "Dinh's bulwark", 'Black chinchompa', 'Kodai wand', 'Ice ancient sceptre'];

export function gearOf(k) {
  return { ...blankPlayer(k), range: { ...RANGE }, mage: { ...MAGE }, weapons: WEAPONS.slice() };
}

export function teamOf(team) {
  const ps = PROC_DEFAULT[team].map((r, k) => ({ ...roleDefault(team, r), ...procedureOf(team, r), name: `P${k + 1}`, gear: gearOf(k) }));
  if (team === 2) ps[0].gear.weapons.push('Obligator');   // duo freezers carry an Obligator (Blert, November 2026)
  return ps;
}

export const optsOf = (team) => ({ ...procedureOpts(team), maxTick: 600, target: team - 1 });
