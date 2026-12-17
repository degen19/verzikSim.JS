// Show raid: a tick-by-tick Attack Timeline of one raid (laid out like Blert's): a row per player plus the boss, the
// attack each player queued on each tick, the boss's attack ticks, and phase markers. Shared by every room.
//
// Full screen: the timeline over the whole page (an overlay, so it works on phones too), shrunk to fit the screen's
// width so a whole row of ticks shows without scrolling; Esc or the button again closes it.
const fitRv = (rv) => {
  rv.style.zoom = '';
  if (!rv.classList.contains('max')) return;
  const wide = Math.max(...[...rv.querySelectorAll('.blk')].map((b) => b.scrollWidth), 1);
  rv.style.zoom = String(Math.min(1, (window.innerWidth - 40) / wide));
};
const closeRv = (rv) => { rv.classList.remove('max'); rv.style.zoom = ''; const b = rv.querySelector('.rvfs'); if (b) b.textContent = 'Full screen'; document.body.style.overflow = ''; };
/** Timeline toggles (thralls / vengs / supplies / regens): show or hide markers already drawn; remembered in this browser. */
const RV_TOGS = [['th', 'Thralls'], ['xd', 'Expected damage'], ['vg', 'Vengs'], ['sp', 'Supplies'], ['rg', 'Regens']];
const rvHidden = () => { try { return JSON.parse(localStorage.getItem('verzikSim.rvHide') || '["th"]'); } catch { return ['th']; } };   // thralls hidden until ticked
if (typeof window !== 'undefined' && !window.rvTog) {
  window.rvTog = (box) => {
    const k = box.dataset.rvtog, root = box.closest('.rv');
    root.classList.toggle(`hide-${k}`, !box.checked);
    try { const h = new Set(rvHidden()); if (box.checked) h.delete(k); else h.add(k); localStorage.setItem('verzikSim.rvHide', JSON.stringify([...h])); } catch { /* storage off */ }
  };
}
if (typeof window !== 'undefined' && !window.rvFull) {
  window.rvFull = (btn) => {
    const rv = btn.closest('.rv'); if (!rv) return;
    if (rv.classList.contains('max')) { closeRv(rv); return; }
    rv.classList.add('max'); btn.textContent = 'Exit full screen (Esc)'; document.body.style.overflow = 'hidden'; fitRv(rv);
  };
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.rv.max').forEach(closeRv); });
  window.addEventListener('resize', () => document.querySelectorAll('.rv.max').forEach(fitRv));
}

// The timeline's tooltip (cells carry their text in data-tip): instant on hover with a mouse, on tap on a touchscreen
// (tap elsewhere to close) - the browser's own title tooltips are slow and never show on phones.
if (typeof document !== 'undefined' && !window.rvTipOn) {
  window.rvTipOn = true;
  const tip = document.createElement('div');
  tip.style.cssText = 'position:fixed;z-index:10000;display:none;max-width:380px;padding:7px 9px;border-radius:6px;background:#0d0e14;'
    + 'color:#e6e8ef;border:1px solid #474b60;font:12px/1.35 system-ui,sans-serif;white-space:pre-line;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.5)';
  const place = (x, y) => {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${Math.max(4, x + 14 + w > window.innerWidth ? x - w - 14 : x + 14)}px`;
    tip.style.top = `${Math.max(4, y + 16 + h > window.innerHeight ? y - h - 12 : y + 16)}px`;
  };
  const show = (el, x, y) => {
    if (!document.body.contains(tip)) document.body.appendChild(tip);
    tip.textContent = el.dataset.tip;
    const rv = el.closest('.rv');
    if (el.dataset.xtip && !(rv && rv.classList.contains('hide-xd'))) {   // expected damage: {{g:+3.1}} green, {{r:-3.1}} red
      for (const line of el.dataset.xtip.split('\n')) {
        tip.append('\n');
        for (const part of line.split(/(\{\{[gr]:[^}]*\}\})/)) {
          const m = part.match(/^\{\{([gr]):([^}]*)\}\}$/);
          if (m) { const sp = document.createElement('span'); sp.style.color = m[1] === 'g' ? '#3fbf6f' : '#ff5c5c'; sp.style.fontWeight = '600'; sp.textContent = m[2]; tip.append(sp); } else if (part) tip.append(part);
        }
      }
    }
    tip.style.display = 'block'; place(x, y);
  };
  const hide = () => { tip.style.display = 'none'; };
  const cellOf = (e) => (e.target && e.target.closest ? e.target.closest('.rv [data-tip]') : null);
  document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') { const c = cellOf(e); if (c && c.dataset.tip) show(c, e.clientX, e.clientY); else hide(); } });
  document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && tip.style.display === 'block' && cellOf(e)) place(e.clientX, e.clientY); });
  document.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse' && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.rv [data-tip]'))) hide(); });
  document.addEventListener('click', (e) => {                    // touch: tap a cell for its details
    const c = cellOf(e);
    if (c && c.dataset.tip && (e.pointerType === 'touch' || matchMedia('(hover: none)').matches)) { show(c, e.clientX, e.clientY); return; }
    if (!c) hide();
  });
  let touch = false;
  document.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
  window.addEventListener('scroll', () => { if (touch) hide(); }, true);   // a tapped tip goes away when the page scrolls
}

// pickRaid: which raid to show for a breakpoint (median / top 25% / top 10% / fastest): the room time shown for it,
// then among the raids that ended exactly then, the most common phase splits (the typical way to get that time).
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const BREAKPOINTS = [['median', 'Median'], ['q25', 'Top 25%'], ['q10', 'Top 10%'], ['fast', 'Fastest']];
const fmtSec = (x) => { const r = Math.round(x % 60 * 10) / 10; return `${Math.floor(x / 60)}:${r < 10 ? '0' : ''}${r}`; };
/** The Show raid choices: the four above, then one per breakpoint the user entered (seconds) - [[which, label]]. */
export const raidChoices = (bps = []) => [...BREAKPOINTS, ...[...bps].sort((a, b) => a - b).map((b) => [`bp:${b}`, fmtSec(b)])];
/** The timeline's title for a choice: "Median Raid (Sotetseg)", "Top 10% (Verzik)", "2:57 (Verzik)". */
export const raidTitle = (which, boss) => `${which === 'median' ? 'Median Raid' : which.startsWith('bp:') ? `${fmtSec(Number(which.slice(3)))} Raid` : (BREAKPOINTS.find(([k]) => k === which) || [])[1]} (${boss})`;

/** raids: [{i, total, key}] (key: the raid's phase splits as text; failed raids left out). allN: raids played in all
 *  (failed ones count for the percentiles, as in the results tables). which: a BREAKPOINTS key. -> {i, total, n} */
export function pickRaid(raids, allN, which) {
  const v = raids.map((r) => r.total).sort((a, b) => a - b), n = Math.max(allN, v.length);
  if (!v.length) return null;
  let T;
  if (String(which).startsWith('bp:')) {                             // a breakpoint: the raids ending on its tick (or the closest time)
    const want = Math.round(Number(which.slice(3)) / 0.6);
    T = v.reduce((m, x) => (Math.abs(x - want) < Math.abs(m - want) || (Math.abs(x - want) === Math.abs(m - want) && x < m) ? x : m), v[0]);
  } else {
    const at = { median: n >> 1, q25: Math.max(0, Math.floor(n * 0.25) - 1), q10: Math.max(0, Math.floor(n * 0.1) - 1), fast: 0, slow: v.length - 1 }[which];
    if (at >= v.length) return null;
    T = v[at];
  }
  const same = raids.filter((r) => r.total === T), count = {};
  for (const r of same) count[r.key] = (count[r.key] || 0) + 1;
  const key = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  const r = same.find((x) => x.key === key);
  return { i: r.i, total: T, n: same.length, typical: count[key] };
}

// ---- stepping through raids (Previous / Next): the successful ones (fastest .. slowest, breakpoints by time), the failed
// ones (fastest / median / slowest failed), or any other list (decision-tree branches)
const pct = (x) => `${(x * 100).toFixed(x > 0 && x < 0.01 ? 2 : 1)}%`;
const SUCC = [['fast', 'Fastest'], ['q10', 'Top 10%'], ['q25', 'Top 25%'], ['median', 'Median'], ['slow', 'Slowest']];
/** The successful raids to step through: Fastest, Top 10%, Top 25%, Median, Slowest and one per breakpoint, in time
 *  order (the same raid twice: one step, both names). raids: [{i, total, key}]; rankN: raids the percentiles count
 *  (failed ones too, where the results tables count them); attempts: raids played. -> [{label, pick, freq}] */
export function successSteps(raids, rankN, attempts, bps = []) {
  const out = [];
  for (const [which, label] of [...SUCC, ...[...bps].sort((a, b) => a - b).map((b) => [`bp:${b}`, `${fmtSec(b)} breakpoint`])]) {
    let pick = pickRaid(raids, rankN, which); if (!pick) continue;
    // each its own chart: the same time as an earlier step (e.g. Top 25% and Median on one tick) -> another raid with it
    if (out.some((x) => x.pick.i === pick.i)) {
      const other = raids.find((r) => r.total === pick.total && !out.some((x) => x.pick.i === r.i));
      if (other) pick = { ...pick, i: other.i };
    }
    // finished by this time (what the chart's line shows), then the share that ended exactly on it
    const k = raids.filter((r) => r.total === pick.total).length, by = raids.filter((r) => r.total <= pick.total).length;
    out.push({ label, pick, freq: `${pct(by / Math.max(1, attempts))} of attempts finish by this time (${pct(by / Math.max(1, raids.length))} of successful raids); ${pct(k / Math.max(1, attempts))} end exactly on it` });
  }
  return out.sort((a, b) => a.pick.total - b.pick.total || 0);
}
/** The failed raids to step through: fastest, median and slowest failed (by `prog`: lower is faster). fails: [{i, prog}]. */
export function failSteps(fails) {
  const v = fails.slice().sort((a, b) => a.prog - b.prog || a.i - b.i), out = [];
  if (!v.length) return out;
  for (const [label, f] of [['Fastest failed', v[0]], ['Median failed', v[v.length >> 1]], ['Slowest failed', v[v.length - 1]]]) {
    const same = out.find((x) => x.f.i === f.i); if (same) { same.label += ` = ${label}`; continue; }
    out.push({ label, f });
  }
  return out;
}
/** Previous / Next through `steps` ([{label, ...}]) in `box`, starting at `start`; draw(step) -> the timeline's HTML
 *  (async allowed). The buttons say where they lead. */
export function raidNav(box, steps, start, draw) {
  let at = Math.max(0, Math.min(steps.length - 1, start));
  const go = async () => {
    const st = steps[at], prev = steps[at - 1], next = steps[at + 1];
    const nav = `<div class="row wrap rvnav" style="gap:6px;align-items:center;margin:8px 0 6px">
      <button class="ghost sm" data-rvstep="-1" ${prev ? '' : 'disabled'}>&larr; Previous${prev ? ` (${esc(prev.label)})` : ''}</button>
      <span class="small muted">${at + 1} of ${steps.length}: <b>${esc(st.label)}</b></span>
      <button class="ghost sm" data-rvstep="1" ${next ? '' : 'disabled'}>Next${next ? ` (${esc(next.label)})` : ''} &rarr;</button></div>`;
    box.innerHTML = `${nav}<div class="small muted">Loading...</div>`;
    const html = await draw(st);
    box.innerHTML = nav + html;
    box.querySelectorAll('[data-rvstep]').forEach((b) => b.addEventListener('click', () => { at += Number(b.dataset.rvstep); go(); }));
  };
  if (!steps.length) { box.innerHTML = '<p class="muted small">None to show.</p>'; return; }
  go();
}

// cell colours by attack code (specs stand out; plain attacks are quiet)
const CODE_COL = {
  S: '#9aa3b5', TB: '#7bd88f', Z: '#e8d27a', ZCB: '#ffd54a', SB: '#6fd3e8', TS: '#6fd3e8', EM: '#c79bff', BGS: '#5fd0c0',
  C: '#ff9f5a', Ch: '#ff7ab8', H: '#ff6b6b', BP: '#b9e07a', R: '#ff9f9f', D: '#c79bff', P: '#ff66cc', SH: '#6fd3e8',
  E: '#8fb8ff', IB: '#8fd8ff', SuB: '#ffcf70', T: '#ff8a8a', Cs: '#d9a37a', Sh: '#6fd3e8', F: '#c0c4d0', '3t': '#c0c4d0', Zt: '#c9b98f',
  OB: '#c0c4d0', SW: '#c0c4d0', HA: '#ff6b6b', CA: '#ff9f5a', BGA: '#5fd0c0', EMA: '#c79bff', DA: '#c0c4d0',
};
const CODE_NAME = { S: 'Scythe', TB: 'Twisted bow', Z: 'ZCB', ZCB: 'ZCB spec', SB: 'Shadow Barrage', TS: "Tumeken's shadow", EM: 'Elder maul spec',
  BGS: 'BGS spec', C: 'Claw spec', Ch: 'Crystal halberd spec', H: 'Soulflame horn', BP: 'Blowpipe', D: 'Dawnbringer spec', P: 'Surge pot', SH: 'Shadow',
  E: 'Eye of ayak', SuB: 'Sulphur blades', T: 'Sang', Zt: "Zorya's tome", AX: 'Ascension crossbows', DD: 'Dragon dart', R: 'Forced spec regen', Cs: 'Claw scratch', IB: 'Ice barrage', Sh: 'Shadow', F: 'Tick fill', '3t': '3-tick weapon', Ra: 'Ralos spec',
  OB: 'Obligator', SW: 'Swift blade', HA: 'Crystal halberd', CA: 'Dragon claws', BGA: 'Bandos godsword', EMA: 'Elder maul', DA: "Dinh's bulwark" };
// weapon icons: the OSRS Wiki's item images, downloaded once into img/icons (tools/fetch-icons.mjs) and served from
// the site - never loaded from the wiki. The text code shows for any icon that isn't there.
const ICONS = 'img/icons/';
// (any icon whose file is missing shows its text code instead - the image fails to load and falls back)
const CODE_ICON = { S: 'Scythe_of_vitur', TB: 'Twisted_bow', Z: 'Zaryte_crossbow', ZCB: 'Zaryte_crossbow', TS: 'Tumekens_shadow',
  EM: 'Elder_maul', BGS: 'Bandos_godsword', C: 'Dragon_claws', Cs: 'Dragon_claws', Ch: 'Crystal_halberd', BP: 'Toxic_blowpipe', AX: 'Ascension_crossbows', DD: 'Dragon_dart',
  D: 'Dawnbringer', SuB: 'Sulphur_blades', T: 'Sanguinesti_staff', Sh: 'Tumekens_shadow', Shark: 'Shark', Redemption: 'Redemption',
  H: 'Soulflame_horn', E: 'Eye_of_ayak', SB: 'Shadow_Barrage', V: 'Vengeance', Ra: 'Tonalztics_of_ralos', Zt: 'Zoryas_tome',
  HB: 'Crystal_halberd', DB: 'Dinhs_bulwark', CH: 'Black_chinchompa', AY: 'Eye_of_ayak',
  HA: 'Crystal_halberd', CA: 'Dragon_claws', BGA: 'Bandos_godsword', EMA: 'Elder_maul', DA: 'Dinhs_bulwark' };
/** Freeze spells: the weapon cast with, with the spell's icon on it (one shared cell). */
const SPELL_ICON = { IB: ['Kodai_wand', 'Ice_barrage'], IBS: ['Ice_ancient_sceptre', 'Ice_barrage'], IBL: ['Eye_of_ayak', 'Ice_blitz'], IBU: ['Eye_of_ayak', 'Ice_burst'], IR: ['Kodai_wand', 'Ice_rush'] };
/** An icon by file name (nothing if the file isn't there). */
const img = (name) => `<img src="${ICONS}${name}.png" alt="" onerror="this.remove()">`;
// potions: their icons (sharing the cell like the shark); anything else stays a grey dot
const POTS = [['brew', 'Saradomin_brew'], ['restore', 'Super_restore'], ['scb', 'Super_combat_potion'], ['surge', 'Spec_surge'], ['healother', 'Heal_other']];
const icon = (code) => (SPELL_ICON[code]
  ? `<span class="spw"><img src="${ICONS}${SPELL_ICON[code][0]}.png" alt="${esc(code)}" onerror="this.replaceWith(document.createTextNode(this.alt))"><img class="spb" src="${ICONS}${SPELL_ICON[code][1]}.png" alt="" onerror="this.remove()"></span>`
  : CODE_ICON[code]
  ? `<img src="${ICONS}${CODE_ICON[code]}.png" alt="${esc(code)}" onerror="this.replaceWith(document.createTextNode(this.alt))">`
  : esc(code));
// her events: the colour by kind (her attacks red, purple crab, heals green, damage to her orange, lightning gold)
const BOSS_BG = { attack: '#7a2433', purple: '#6b3fa0', heal: '#2f7a3f', boom: '#b8641f', lightning: '#9a7f12', rebound: '#b59a1c', screech: '#b8641f', kill: '#4a4d5c', exh: '#2f5f7a', turn: '#2f3242' };
const BOSS_ATTACK = new Set(['attack', 'purple', 'lightning']);   // red tick numbers: the ticks she attacks
const CSS = `<style>
.rv{background:#16171f;color:#d7d9e0;border-radius:8px;padding:10px 12px;font:12px/1.2 system-ui,sans-serif;overflow-x:auto}
.rv h4{margin:0;color:#fff;font-size:15px}
.rv .rvsum{margin:0 0 8px;font-size:12px;line-height:1.5;position:sticky;left:0}.rv .rvsum summary{cursor:pointer;color:#c9ccd8;font-weight:600;margin-bottom:2px}.rv .rvsum .muted{color:#8b8fa3}.rv .rvsum b{color:#fff}
.rv .rvh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 8px;position:sticky;left:0}
.rv .rvfs{background:#2a2c3b;color:#e6e8ef;border:1px solid #474b60;border-radius:4px;padding:4px 10px;font-size:12px;cursor:pointer;white-space:nowrap}
.rv .rvfs:hover{background:#353849}
.rv.max{position:fixed;inset:0;z-index:9999;overflow:auto;border-radius:0;padding:14px 16px;margin:0}
.rv .blk{display:grid;gap:3px;margin:0 0 14px;width:max-content}
.rv .lab{background:#2a2c3b;border-radius:4px;padding:5px 8px;text-align:center;min-width:86px;white-space:nowrap;color:#e6e8ef;position:sticky;left:0;z-index:2;box-shadow:-12px 0 0 #16171f}
.rv .lab.boss{background:#5b2a3c;color:#fff}
.rv .tk{color:#8c90a0;text-align:center;font-size:10px;align-self:end}
.rv .tk.her{color:#fff;background:#b8323f;border-radius:3px}
.rv .c{width:24px;height:24px;border-radius:4px;background:#22242f;display:flex;flex-wrap:wrap;align-content:center;align-items:center;justify-content:center;font-size:9px;font-weight:700;position:relative}
.rv .c img{max-width:20px;max-height:20px;image-rendering:pixelated}
.rv .c .spw{position:relative;display:inline-block;width:20px;height:20px}.rv .c .spw>img:first-child{max-width:20px;max-height:20px}.rv .c .spw>img.spb{position:absolute;right:-3px;bottom:-3px;max-width:12px;max-height:12px}
.rv .c.v{background:#3a1830;border:1px solid #c2185b;color:#ff8fc0}
.rv .c .dots{position:absolute;left:2px;top:3px;bottom:3px;display:flex;flex-direction:column;justify-content:center;gap:1px}
.rv .c .dots i{width:5px;height:5px;border-radius:50%;display:block}
.rv .c .dots i.brew{background:#f2c94c}.rv .c .dots i.restore{background:#ff7ab8}.rv .c .dots i.surge{background:#fff}.rv .c .dots i.scb{background:#3fbf6f}.rv .c .dots i.other{background:#8c90a0}
.rv .c .rd{position:absolute;right:1px;top:1px;line-height:0}
.rv .c .rd img{max-width:11px;max-height:10px}
.rv .c.hd{padding-left:6px;box-sizing:border-box}
.rv .c.hd img{max-width:16px;max-height:16px}
.rv .c.duo img{max-width:12px;max-height:12px}
.rv .c.trio img{max-width:10px;max-height:10px}
.rv .c .vt{color:#ff6b9a;font-size:9px;font-weight:800}
.rv .c.duo .vt,.rv .c.trio .vt{font-size:8px}
.rv .c.a{background:#2f3242;border:1px solid #474b60}
.rv .c.a.rb{border-color:#e5333f}
.rv .c.b{background:#7a2433;color:#fff}
.rv .mk{font-size:10px;text-align:left;align-self:end;white-space:nowrap;overflow:visible}
.rv .mk span{display:inline-block;border:1px solid #6b74ff;border-left:3px solid #9aa2ff;color:#c8ccff;border-radius:4px;padding:2px 5px;background:#1f2140}
/* her healing shield (Verzik reds): every cell in those ticks tinted pink */
.rv .sh{box-shadow:inset 0 0 0 30px rgba(255,105,180,.16)}
.rv .sg{box-shadow:inset 0 0 0 30px rgba(70,200,100,.20)}.rv .sb{box-shadow:inset 0 0 0 30px rgba(80,140,255,.22)}
.rv .c.ch{box-shadow:inset 0 0 0 30px rgba(150,110,255,.45)}
.rv .c.mz{box-shadow:inset 0 0 0 30px rgba(150,110,255,.16)}
.rv .c.ub{box-shadow:inset 0 0 0 30px rgba(255,255,255,.07)}.rv .c.sg.ub{box-shadow:inset 0 0 0 30px rgba(255,255,255,.07),inset 0 0 0 30px rgba(70,200,100,.20)}.rv .c.sb.ub{box-shadow:inset 0 0 0 30px rgba(255,255,255,.07),inset 0 0 0 30px rgba(80,140,255,.22)}
.rv .tk.sh{border-radius:3px}
.rv .c .th{position:absolute;right:0;bottom:0;line-height:0}
.rv .c .th img{max-width:11px;max-height:11px}
.rv .c.rgo{outline:1px solid #fff;outline-offset:-1px}
.rv .togs{display:flex;gap:10px;align-items:center;margin-left:auto;font-size:11px;color:#b9bdcc}
.rv .togs label{display:flex;flex-direction:row;gap:3px;align-items:center;cursor:pointer;white-space:nowrap;margin:0;font-size:11px;color:#b9bdcc}
.rv .togs input{margin:0}
.rv.hide-th .th,.rv.hide-vg .vg,.rv.hide-sp .sk,.rv.hide-sp .pt,.rv.hide-sp .dots,.rv.hide-sp .rd{display:none}
.rv.hide-rg .c.rgo{outline:none}
.rv.hide-vg .c.v{background:#22242f;border:0}
.rv .c.a.tS{border:2px solid #ff6ec7}.rv .c.a.tM{border:2px solid #000}.rv .c.a.tA{border:2px solid #e5333f}.rv .c.a.ta{border:2px dashed #e5333f}
.rv .c .rg{position:absolute;right:2px;bottom:0;font-size:9px;font-weight:700;color:#9fd8ff;line-height:1}
.rv .legend{color:#9aa0b0;font-size:11px;margin-top:4px}
</style>`;

/** A supply line from the log as the items used (no HP - not shown until deaths are tracked): "shark, brew ×3", or
 *  a surge with its spec change. */
const SUPPLY_ITEMS = [[/shark/i, 'shark'], [/guthix rest|\brest\b/i, 'Guthix rest'], [/brew/i, 'brew'], [/super restore|\brestore/i, 'super restore'],
  [/super combat/i, 'super combat'], [/heart|Magic boosted/i, 'heart'], [/phoenix/i, 'phoenix necklace proc'], [/redemption/i, 'redemption proc'],
  [/heals? other|HEAL OTHER/i, 'heal other'], [/ranging/i, 'ranging potion'], [/divine/i, 'divine potion']];
/** Which marker a supply line gets: shark (its icon), brew (yellow), restore (pink), surge (white), scb (green: super
 *  combat / divine), redemption (blue heart), other (grey: phoenix necklaces, rests, heart, heal other). */
const HEAL_OTHER = /heals? other|HEAL OTHER/i;
/** A Heal Other in a supply line: {to, amt} and the line without it (Sotetseg 'heals other X (+N): ...', to the end;
 *  Verzik 'HEAL OTHER N -> X (H HP)'). Its '+' isn't a separator between items. */
const healOther = (line) => {
  let m = line.match(/heals? other ([^(:]+?) \(\+(\d+)\)/i);
  if (m) return { to: m[1], amt: +m[2], rest: line.replace(/,?\s*heals? other [^(:]+? \(\+\d+\)[^|;]*/i, '') };
  m = line.match(/HEAL OTHER (\d+) -> ([^(]+?) \(/);
  if (m) return { to: m[2], amt: +m[1], rest: line.replace(/HEAL OTHER \d+ -> [^(]+? \([^)]*\)/, '') };
  return null;
};
const RD_PROC = /\(Redemption\)|-> Redemption\b/i;              // a redemption proc (not 'down to 1 HP for the redemption skip')
export function supplyKinds(lines) {
  const k = new Set();
  for (const line0 of lines) { const ho = healOther(line0), line = ho ? ho.rest : line0; if (ho) k.add('healother');   // Heal Other: on the caster's row (the tooltip names who)
  for (const part of line.split(/[|+;]/)) {
    if (RD_PROC.test(part)) k.add('redemption');                // can share a line with a restore sip
    if (/shark/i.test(part)) k.add('shark');
    else if (/brew/i.test(part)) k.add('brew');
    else if (/super combat|divine/i.test(part)) k.add('scb');
    else if (/restore/i.test(part)) k.add('restore');
    else if (/surge/i.test(part)) k.add('surge');
    else if (part.trim() && !RD_PROC.test(part)) k.add('other');
  } }
  return k;
}
const DOTS = ['brew', 'restore', 'surge', 'scb', 'other'];       // the potion dots, top to bottom
export function supplyText(lines) {
  const n = new Map(), out = [];
  for (const line0 of lines) {
    const sg = line0.match(/surge (\d+)% -> (\d+)%/i); if (sg) { out.push(`surge (${sg[1]}% -> ${sg[2]}% spec)`); continue; }
    const ho = healOther(line0), line = ho ? ho.rest : line0;
    if (ho) out.push(`Heal Other -> ${ho.to} (+${ho.amt})`);
    for (const part of line.split(/[|+;]/)) {
      if (RD_PROC.test(part)) n.set('redemption proc', (n.get('redemption proc') || 0) + 1);   // alongside the restore sip
      for (const [re, name] of SUPPLY_ITEMS) if (name !== 'redemption proc' && re.test(part.replace(/redemption skip/i, ''))) { n.set(name, (n.get(name) || 0) + 1); break; }
    }
  }
  for (const [name, k] of n) out.push(k > 1 ? `${name} ×${k}` : name);
  return out.join(', ');
}

/** Room time at tick t (0.6s a tick): m:ss.mmm. */
const roomTime = (t) => { const ms = Math.round(t * 600), m = Math.floor(ms / 60000), r = ms - m * 60000; return `${m}:${String(Math.floor(r / 1000)).padStart(2, '0')}.${String(r % 1000).padStart(3, '0')}`; };
/** Standard normal CDF (Abramowitz-Stegun 7.1.26). */
const normCdf = (z) => { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z >= 0 ? (1 + y) / 2 : (1 - y) / 2; };
const ordinal = (n) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`; };
const signed = (d) => `{{${d >= 0 ? 'g' : 'r'}:${d >= 0 ? '+' : ''}${d.toFixed(1)}}}`;
const r1 = (x) => (Math.round(x * 10) / 10).toString();
const dmgOf = (x) => x.rolledAll ?? x.rolled ?? x.dmg ?? 0;   // the hitsplats as rolled (Sotetseg: damage past a maze / the kill isn't dealt)
/** Player attacks with an expected damage (that landed): each one's cumulative damage / expected so far for its
 *  player (x.cum), and the raid's average hit per weapon with its percentile (the average's normal approximation from
 *  each attack's mean and variance) - vengeance procs too, without a percentile. */
function damageSummary(trace, names) {
  const atks = trace.filter((x) => x.i != null && x.code && x.exp && (x.landed != null || x.rolledAll != null)).sort((a, b) => a.t - b.t);
  const run = names.map(() => [0, 0]);
  for (const x of atks) { const c = run[x.i]; c[0] += dmgOf(x); c[1] += x.exp[0]; x.cum = [c[0], c[1]]; }
  const by = new Map();
  // Verzik: scythe hits split by phase (P1's damage cap pulls a whole-raid average well down); P2 includes reds
  const mk = (m) => { const x = trace.find((y) => y.mark === m); return x ? x.t : null; }, p2 = mk('P2'), p3 = mk('P3');
  const phaseOf = (t) => (p2 == null ? '' : t < p2 ? 'P1' : p3 == null || t < p3 ? 'P2' : 'P3');
  for (const x of atks) {
    // Verzik: in P1 only scythes and Dawnbringer specs count; from P2 on only hits on Verzik (no crabs)
    if (p2 != null && (phaseOf(x.t) === 'P1' ? !['S', 'D'].includes(x.code) : (x.crab || (x.target && x.target !== 'Verzik')))) continue;
    const base = x.weapon || CODE_NAME[x.code] || x.code, ph = x.code === 'S' ? phaseOf(x.t) : '', k = ph ? `${base} (${ph})` : base;
    const g = by.get(k) || { base, ph, n: 0, d: 0, m: 0, v: 0 }; g.n++; g.d += dmgOf(x); g.m += x.exp[0]; g.v += Math.max(0, x.exp[1]); by.set(k, g);
  }
  const baseN = new Map(); for (const g of by.values()) baseN.set(g.base, (baseN.get(g.base) || 0) + g.n);
  const rows = [...by.entries()].sort((a, b) => baseN.get(b[1].base) - baseN.get(a[1].base) || a[1].base.localeCompare(b[1].base) || a[1].ph.localeCompare(b[1].ph)).map(([k, g]) => {
    const pc = g.v > 0 ? Math.round(Math.min(99.9, Math.max(0.1, normCdf((g.d - g.m) / Math.sqrt(g.v)) * 100))) : null;
    return `Average ${g.base}${/spec$/i.test(g.base) ? '' : ' hit'}${g.ph ? ` (${g.ph})` : ''}: <b>${r1(g.d / g.n)}</b> <span class="muted">(${pc == null ? 'always the same' : `${ordinal(Math.max(1, Math.min(99, pc)))} percentile`} · expected ${r1(g.m / g.n)} · ${g.n} attack${g.n === 1 ? '' : 's'})</span>`;
  });
  const vg = trace.filter((x) => x.veng != null);
  if (vg.length) rows.push(`Average Vengeance hit: <b>${r1(vg.reduce((a, x) => a + x.veng, 0) / vg.length)}</b> <span class="muted">(${vg.length} proc${vg.length === 1 ? '' : 's'})</span>`);
  if (!rows.length) return '';
  let closed = false; try { closed = localStorage.getItem('verzikSim.rvSumMin') === '1'; } catch { /* storage off */ }
  return `<details class="rvsum"${closed ? '' : ' open'} ontoggle="try{localStorage.setItem('verzikSim.rvSumMin',this.open?'':'1')}catch(e){}"><summary>Average hits this raid</summary>${rows.map((x) => `<div>${x}</div>`).join('')}</details>`;
}
/** An attack's accuracy for the tooltip: 0.74 -> '74.0%'; two rolls ([first, second], e.g. a halberd's) -> '74.0% / 55.5%'. */
const accText = (a) => (Array.isArray(a) ? a.map((x) => `${(x * 100).toFixed(1)}%`).join(' / ') : `${(a * 100).toFixed(1)}%`);
/** The timeline. trace: [{t, i, code, dmg?, landed?, what?} a player's attack | {t, i, veng} a vengeance proc (damage to
 *  her) | {t, boss, kind?, tip?, short?} her event (several a tick) | {t, hp, phase} her HP | {t, mark}]; names: player
 *  names; bossName; end: last tick; title; perRow: ticks per block (Blert: 55). */
export function timelineHtml({ trace, names, bossName, end, title = '', perRow = 55, legend = '', tickInfo = null, from = 1 }) {   // from: the first tick shown
  const xfer = new Map(), regen = new Map(), at = new Map(), horn = new Map(), thr = new Map(), slotN = new Map(), chosen = new Set(), onMaze = new Set(), under = new Set(), veng = new Map(), sup = new Map(), boss = new Map(), marks = new Map(), hpAt = new Map(), shade = new Map();
  for (const x of trace) {
    if (x.shade) shade.set(x.t, typeof x.shade === 'string' ? x.shade : 'sh');   // a tint: 'sh' her healing shield; 'sg' / 'sb' a green / blue form
    else if (x.chosen) chosen.add(`${x.i}:${x.t}`);
    else if (x.thrall) thr.set(`${x.i}:${x.t}`, x);
    else if (x.onMaze) onMaze.add(`${x.i}:${x.t}`);
    else if (x.under) under.add(`${x.i}:${x.t}`);           // under the boss (Nylocas)
    else if (x.mark) marks.set(x.t, [...(marks.get(x.t) || []), { m: x.mark, tip: x.markTip || '' }]);
    else if (x.boss) boss.set(x.t, [...(boss.get(x.t) || []), { kind: 'attack', ...x }]);
    else if (x.hp != null) hpAt.set(x.t, x);
    else if (x.regen) regen.set(`${x.i}:${x.t}`, x.regen);
    else if (x.xfer) xfer.set(`${x.i}:${x.t}`, x.xfer);   // a spec transfer: its icon shares the cell
    else if (x.veng != null) veng.set(`${x.i}:${x.t}`, x.veng);
    else if (x.supply) { sup.set(`${x.i}:${x.t}`, [...(sup.get(`${x.i}:${x.t}`) || []), x.supply]); if (x.slot) slotN.set(`${x.i}:${x.t}`, x.slot); }
    else if (x.i != null && x.code === 'H') horn.set(`${x.i}:${x.t}`, x);   // a horn: its own icon, sharing the cell with an attack
    else if (x.i != null) at.set(`${x.i}:${x.t}`, x);
  }
  // hover: the tick - her phase and HP at the end of it, and what she did; an attack - what it did when it landed
  const evTip = (e) => e.tip || e.boss;
  const S = (t) => (shade.has(t) ? ` ${shade.get(t)}` : '');          // a tinted tick (healing shield, a form's colour)
  const tickTip = (t) => { const h = hpAt.get(t); return [`Tick ${t} · ${roomTime(t)}${tickInfo ? ` · ${tickInfo(t)}` : ''}`, h ? `${bossName} ${h.phase} - ${h.hp.toLocaleString()} HP` : '', shade.get(t) === 'sh' ? 'Healing shield up' : '', ...(marks.get(t) || []).map((m) => m.tip), ...(boss.get(t) || []).map((e) => `${bossName}: ${evTip(e)}`)].filter(Boolean).join('\n'); };
  const hitTip = (nm, x) => [`${nm} - tick ${x.t}: ${x.what || CODE_NAME[x.code] || x.code}${x.code === 'H' || x.code === 'R' ? '' : x.landed == null ? ' - never landed (a maze or the kill came first)' : x.dmg ? ` - ${x.dmg} damage${x.crab ? ' to crabs' : ''} (lands tick ${x.landed})` : ` - missed / 0 (tick ${x.landed})`}`,
    x.target ? `Target: ${x.target}` : '',
    x.gear ? `Gear: ${x.gear}` : '',
    x.stats ? `Stats: ${x.stats}` : '',
    x.acc != null ? `Accuracy: ${accText(x.acc)}` : '',
    x.spec != null ? `Spec: ${Math.round(x.spec)}%${x.specAfter != null && x.specAfter !== x.spec ? ` -> ${Math.round(x.specAfter)}%` : ''}` : '',
    x.spec != null ? (x.regenIn == null ? (x.spec >= 100 ? 'Spec full (no regen running)' : '') : `Next spec regen: ${x.regenIn} tick${x.regenIn === 1 ? '' : 's'} (tick ${x.t + x.regenIn})`) : '',
  ].filter(Boolean).join('\n');
  const last = Math.max(end || 0, ...trace.map((x) => x.t));
  const summary = damageSummary(trace, names);
  const xTip = (x) => (x && x.exp && x.cum ? [`Damage: ${dmgOf(x)}${dmgOf(x) !== (x.dmg || 0) ? ` (${x.dmg || 0} dealt - the rest past a maze or the kill)` : ''}`, `Expected damage: ${r1(x.exp[0])} (${signed(dmgOf(x) - x.exp[0])})`,
    `Cumulative damage: ${x.cum[0]}`, `C. expected damage: ${r1(x.cum[1])} (${signed(x.cum[0] - x.cum[1])})`].join('\n') : '');
  const blocks = [];
  for (let a = Math.max(1, from); a <= last; a += perRow) {
    const b = Math.min(last, a + perRow - 1), ticks = Array.from({ length: b - a + 1 }, (_, k) => a + k);
    const cols = `grid-template-columns:auto repeat(${ticks.length},24px)`;
    // marks: each label starts at its tick (a notch on its left edge); labels that would run into one another go on
    // separate lines
    const lanes = [];
    for (const t of ticks) for (const m of marks.get(t) || []) {
      const span = Math.ceil((m.m.length * 6 + 16) / 26), lane = lanes.findIndex((l) => l.end < t);
      if (lane >= 0) { lanes[lane].items.push([t, m]); lanes[lane].end = t + span; } else lanes.push({ end: t + span, items: [[t, m]] });
    }
    const mk = lanes.map((l) => { const at = new Map(l.items); return `<div></div>${ticks.map((t) => `<div class="mk">${at.has(t) ? `<span${at.get(t).tip ? ` data-tip="${esc(at.get(t).tip)}"` : ''}>${esc(at.get(t).m)}</span>` : ''}</div>`).join('')}`; }).join('');
    const attacks = (t) => (boss.get(t) || []).some((e) => BOSS_ATTACK.has(e.kind));
    const head = `<div></div>${ticks.map((t) => `<div class="tk${attacks(t) ? ' her' : ''}${S(t)}" data-tip="${esc(tickTip(t))}">${t}</div>`).join('')}`;
    const bossCell = (t) => {
      const ev = boss.get(t); if (!ev) return `<div class="c${S(t)}" data-tip="${esc(tickTip(t))}"></div>`;
      const top = ev.find((e) => e.kind !== 'attack') || ev[0];            // the most telling one colours the cell
      const short = top.short ?? (top.boss === 'Attack' ? '' : top.boss.split(' ').map((w) => w[0].toUpperCase()).join(''));
      // her attack's icon (the room sets it: phase / boss, purple crab, death ball) and a border for its style; a heal or
      // other event the same tick keeps its colour behind it
      // the icon shown: the most telling (lightning / purple crab, then a rebound on her, then her attack); its own border
      const ic = ev.filter((e) => e.icon).sort((a, b) => (b.prio || 0) - (a.prio || 0))[0], ring = ic ? ic.ring : null;
      // with her icon, an attack needs no red fill (other events keep their colour behind it)
      const bg = ic ? '#2f3242' : BOSS_BG[top.kind] || BOSS_BG.attack;   // an icon: no fill (the tooltip lists everything that tick)
      return `<div class="c b${S(t)}" style="background:${bg}${ring ? `;outline:2px solid ${ring};outline-offset:-2px` : ''}" data-tip="${esc(tickTip(t))}">${ic ? img(ic.icon) : esc(short)}</div>`;
    };
    const bossRow = `<div class="lab boss">${esc(bossName)}</div>${ticks.map(bossCell).join('')}`;
    const CH = (i, t) => (chosen.has(`${i}:${t}`) ? ' ch' : onMaze.has(`${i}:${t}`) ? ' mz' : under.has(`${i}:${t}`) ? ' ub' : '');   // the chosen player (under the maze); the others on it
    const rows = names.map((nm, i) => `<div class="lab">${esc(nm)}</div>${ticks.map((t) => {
      const key = `${i}:${t}`, xf = xfer.get(key), x = at.get(key), h = horn.get(key), v = veng.get(key), su = sup.get(key), rg = regen.get(key), tr = thr.get(key);
      // a thrall hit: its icon in the bottom-right corner (melee thrall in Verzik P1, mage thrall elsewhere)
      const trt = tr ? `${tr.icon === 'Greater_zombie' ? 'Melee' : 'Mage'} thrall hit ${tr.dmg ?? 0}${tr.landed ? ` (lands t${tr.landed})` : ''}` : '';
      const thrMark = tr ? `<span class="th">${img(tr.icon || 'Greater_ghost')}</span>` : '';
      const vt = v != null ? `Vengeance - ${v} damage to ${bossName}` : '', st = su ? `Supplies: ${supplyText(su)}${slotN.has(key) ? ` - ${slotN.get(key)}` : ''}` : '';
      const rt = rg ? rg.charAt(0).toUpperCase() + rg.slice(1) : '';
      // supplies: the shark and potions are icons (sharing the cell with an attack, all smaller); anything else a grey dot,
      // a redemption proc a blue heart; a spec regen: a thin white outline
      const kinds = su ? supplyKinds(su) : new Set(), shark = kinds.has('shark'), pots = POTS.filter(([k]) => kinds.has(k));
      const marks = `${kinds.has('redemption') ? `<span class="rd">${icon('Redemption')}</span>` : ''}${kinds.has('other') ? '<span class="dots"><i class="other"></i></span>' : ''}`;
      const sharkImg = shark ? `<span class="sk">${icon('Shark')}</span>` : '', potImg = pots.map(([, f]) => `<span class="pt">${img(f)}</span>`).join('');
      const vengImg = v != null ? `<span class="vg">${CODE_ICON.V ? icon('V') : '<span class="vt">V</span>'}</span>` : '';
      const hornImg = h ? icon('H') : '', ht = h ? hitTip(nm, h) : '';
      const xfImg = xf ? `<span class="xf">${img('Spec_transfer')}</span>` : '', xt = xf ? `${nm} - tick ${t}: ${xf}` : '';
      const n = (x ? 1 : 0) + (h ? 1 : 0) + (xf ? 1 : 0) + (shark ? 1 : 0) + (v != null ? 1 : 0) + pots.length, dots = kinds.has('other');
      const fit = `${n >= 3 ? ' trio' : n === 2 ? ' duo' : ''}${dots && n ? ' hd' : ''}${rg ? ' rgo' : ''}${S(t)}${CH(i, t)}`;   // hd: icons nudged right of the dot
      const body = `${xfImg}${hornImg}${vengImg}${sharkImg}${potImg}${marks}${thrMark}`;
      if (x) return `<div class="c a${x.ruby ? ' rb' : ''}${x.tl ? ` t${x.tl}` : ''}${fit}" style="color:${CODE_COL[x.code] || '#fff'}"${xTip(x) ? ` data-xtip="${esc(xTip(x))}"` : ''} data-tip="${esc([hitTip(nm, x), x.ruby ? 'Ruby bolt (e) proc - 22% of her HP (max 110)' : '', ht, xt, vt, st, trt, rt].filter(Boolean).join('\n'))}">${icon(x.code)}${body}</div>`;
      if (h) return `<div class="c a${fit}" style="color:${CODE_COL.H}" data-tip="${esc([ht, xt, vt, st, trt, rt].filter(Boolean).join('\n'))}">${body}</div>`;
      if (v != null) return `<div class="c v${fit}" data-tip="${esc([`${nm} - tick ${t}: ${vt}`, xt, st, trt, rt].filter(Boolean).join('\n'))}">${body}</div>`;
      if (su || rg || tr || xf) return `<div class="c${fit}" data-tip="${esc(xf ? [xt, st, trt, rt].filter(Boolean).join('\n') : `${nm} - tick ${t}: ${[st, trt, rt].filter(Boolean).join('\n')}`)}">${body}</div>`;
      return CH(i, t) ? `<div class="c${S(t)}${CH(i, t)}" data-tip="${esc(`${nm} - tick ${t}: ${chosen.has(key) ? 'chosen - under the maze' : 'on the maze'}`)}"></div>` : `<div class="c${S(t)}"></div>`;
    }).join('')}`).join('');
    blocks.push(`<div class="blk" style="${cols}">${mk}${head}${bossRow}${rows}</div>`);
  }
  const hid = typeof window !== 'undefined' ? rvHidden() : [];
  const togs = `<span class="togs">${RV_TOGS.map(([k, l]) => `<label><input type="checkbox" data-rvtog="${k}" onchange="rvTog(this)" ${hid.includes(k) ? '' : 'checked'}>${l}</label>`).join('')}</span>`;
  return `${CSS}<div class="rv${hid.map((k) => ` hide-${k}`).join('')}"><div class="rvh">${title ? `<h4>${esc(title)}</h4>` : '<span></span>'}${togs}<button type="button" class="rvfs" onclick="rvFull(this)">Full screen</button></div>${summary}${blocks.join('')}${legend ? `<div class="legend">${legend}</div>` : ''}</div>`;
}
