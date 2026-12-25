// Models for ORG 1.7, 1.8, 1.10 and 1.11: electron pairs on small frames, resonance forms, percentages by weight, the count of 1858. No drawing here.
import { GEOMETRY, REFS, WEIGHTS, WOEHLER } from './ch01c.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (a) => a.reduce((s, x) => s + x, 0);

/* ── a molecule with its electrons ── */
/** Valence electrons of the free atom, and Pauling electronegativity times ten. */
export const VALENCE = { H: 1, C: 4, N: 5, O: 6 }, NEG = { H: 21, C: 25, N: 30, O: 35 };
/** One atom: el, lone pairs, sum of the orders of its bonds. */
export const formal = (el, lone, bonds) => VALENCE[el] - 2 * lone - bonds;
export const around = (lone, bonds) => 2 * (lone + bonds);

/* ── 1.7: pairs on a row of sites: atom, link, atom (, link, atom) ── */
/** atoms: the drawn row; extra: bonds to atoms that stay as they are (H, CH3); pairs: pairs left for the row; start: pairs per site. */
export const FRAMES = {
  o3: { name: 'ozone', atoms: ['O', 'O', 'O'], extra: [0, 0, 0], start: [3, 1, 1, 1, 3], electrons: 18 },
  no2: { name: 'nitromethane', atoms: ['O', 'N', 'O'], extra: [0, 1, 0], start: [3, 1, 0, 1, 3], electrons: 24, frozen: 4 },
  co: { name: 'carbon monoxide', atoms: ['C', 'O'], extra: [0, 0], start: [1, 1, 3], electrons: 10 },
  amide: { name: 'formamide', atoms: ['O', 'C', 'N'], extra: [0, 1, 2], start: [3, 1, 0, 1, 1], electrons: 18 },
};
export const isLink = (j) => j % 2 === 1;
/** What every atom of the row has: bonds, formal charge, electrons around it. */
export function ledger(key, s) {
  const f = FRAMES[key];
  return f.atoms.map((el, i) => { const lone = s[2 * i], bonds = (s[2 * i - 1] ?? 0) + (s[2 * i + 1] ?? 0) + f.extra[i]; return { el, lone, bonds, own: 2 * lone + bonds, free: VALENCE[el], q: formal(el, lone, bonds), around: around(lone, bonds) }; });
}
/** May one pair go from site j to the neighbour j + d? Returns '' or the reason why not. */
export function blocked(s, j, d) {
  const k = j + d; if (k < 0 || k >= s.length) return 'there is nothing on that side';
  if (isLink(j) && s[j] <= 1) return 'the last pair of a link holds the two atoms together';
  if (!isLink(j) && s[j] <= 0) return 'this atom has no lone pair';
  if (isLink(k) && s[k] >= 3) return 'three pairs are the most for one link here';
  return '';
}
export const step = (s, j, d) => s.map((x, i) => x - (i === j) + (i === j + d));
/** A tap on place j while the pairs of place held are on offer: a pair goes to a neighbour that has room, and the hold stays, so that a second tap sends a second pair. Any other place becomes the held one. */
export const tap = (s, held, j) => (Math.abs(j - held) === 1 && !blocked(s, held, j - held) ? { s: step(s, held, j - held), held } : { s, held: j });
/** The three rules, in their order: electrons missing for octets, sum of |charge|, charge times electronegativity (lower: minus sits on the greedier atom). */
export function judge(key, s) {
  const a = ledger(key, s);
  return { over: sum(a.map((x) => Math.max(0, x.around - 8))), short: sum(a.map((x) => Math.max(0, 8 - x.around))), charge: sum(a.map((x) => Math.abs(x.q))), wrong: sum(a.map((x) => x.q * NEG[x.el])) };
}
export const compare = (a, b) => a.over - b.over || a.short - b.short || a.charge - b.charge || a.wrong - b.wrong;
/** Every way to put the pairs on the row, with one to three pairs in each link. */
export function drawings(key) {
  const n = FRAMES[key].start.length, total = sum(FRAMES[key].start), out = [];
  const go = (s, left) => { const j = s.length; if (j === n) { if (!left) out.push(s); return; } for (let k = isLink(j) ? 1 : 0; k <= (isLink(j) ? 3 : 4) && k <= left; k++) go([...s, k], left - k); };
  go([], total); return out;
}
/** Best drawings by the three rules, among those without more than eight electrons on an atom. */
export function best(key) { let top = null, list = []; for (const s of drawings(key)) { const g = judge(key, s); if (g.over) continue; const c = top ? compare(g, top) : -1; if (c < 0) { top = g; list = [s]; } else if (c === 0) list.push(s); } return list; }
/** Links needed for octets everywhere: (electrons wanted - electrons there) / 2, less the links that stay as they are. */
export function linksNeeded(key) { const f = FRAMES[key], heavy = f.atoms.length + (key === 'no2' ? 1 : 0), h = key === 'no2' ? 3 : sum(f.extra); return (8 * heavy + 2 * h - f.electrons) / 2 - (f.frozen ?? h); }

/* dipoles of point charges */
export const DEBYE = 4.80320;
/** Places of the atoms of the row in ångström, the middle atom at the origin, both ends below it (two atoms: on a line). */
export function places(key) { const g = GEOMETRY[key]; if (!g.angle) return [[0, 0], [g.r1, 0]]; const h = (g.angle * Math.PI) / 360; return [[-g.r1 * Math.sin(h), -g.r1 * Math.cos(h)], [0, 0], [g.r2 * Math.sin(h), -g.r2 * Math.cos(h)]]; }
/** From minus to plus, in debye. */
export function dipole(key, q) { const p = places(key), v = [0, 1].map((k) => DEBYE * sum(q.map((x, i) => x * p[i][k]))); return { v, size: Math.hypot(...v) }; }
/** Charges of the best drawing, or the mean over all equally good ones. */
export const charges = (key, mean) => { const b = best(key).map((s) => ledger(key, s).map((a) => a.q)); return mean ? b[0].map((_, i) => sum(b.map((q) => q[i])) / b.length) : b[0]; };

/* ── 1.8: one carbon with three arms ── */
/** arms: el, h hydrogens, live: can take part; bond: kind of link for the lengths. */
export const CASES = {
  carbonate: { name: 'carbonate ion', charge: -2, arms: [{ el: 'O', h: 0, live: true, bond: 'CO' }, { el: 'O', h: 0, live: true, bond: 'CO' }, { el: 'O', h: 0, live: true, bond: 'CO' }], other: 'a peroxide ion of the same formula, CO₃²⁻' },
  amide: { name: 'acetamide', charge: 0, arms: [{ el: 'O', h: 0, live: true, bond: 'CO' }, { el: 'N', h: 2, live: true, bond: 'CN' }, { el: 'C', h: 3, live: false }], other: 'the imidic acid, CH₃C(OH)=NH' },
  enolate: { name: 'enolate of acetaldehyde', charge: -1, arms: [{ el: 'O', h: 0, live: true, bond: 'CO' }, { el: 'C', h: 2, live: true, bond: 'CC' }, { el: 'H', h: 0, live: false }], other: 'the acetyl anion, CH₃CO⁻' },
};
/** The form whose second pair lies towards arm p (1, 2, 3), or nowhere (0). Lone pairs of an arm fill its octet. */
export function form(key, p) {
  const arms = CASES[key].arms.map((a, i) => { const order = i + 1 === p ? 2 : 1, bonds = order + a.h, lone = a.el === 'H' ? 0 : 4 - bonds; return { ...a, order, lone, q: formal(a.el, lone, bonds), around: around(lone, bonds) }; });
  const bonds = sum(arms.map((a) => a.order)); return { p, arms, centre: { el: 'C', lone: 0, q: formal('C', 0, bonds), around: around(0, bonds) } };
}
export const electronsOf = (f) => 2 * (sum(f.arms.map((a) => a.lone + a.order + a.h)));
export const chargeOf = (f) => f.centre.q + sum(f.arms.map((a) => a.q));
/** Push a lone pair of arm `from` into its link, and the second pair of link `to` out onto its atom (0: nobody). Returns { p } or { why }. */
export function push(key, p, from, to) {
  const arms = CASES[key].arms, name = (i) => `atom ${i}`;
  if (!from && !to) return { why: 'choose a pair to move' };
  if (to && to !== p) return { why: `the link to ${name(to)} has no second pair to give` };
  if (from && !arms[from - 1].live) return { why: `${arms[from - 1].el === 'H' ? 'the H atom' : 'the CH₃ group'} has no lone pair` };
  if (from && from === to) return { why: 'in and out at the same atom changes nothing' };
  if (from && p && !to) return { why: 'carbon would have ten electrons and five bonds' };
  return { p: from || 0 };
}
export const formsOf = (key) => CASES[key].arms.map((a, i) => (a.live ? i + 1 : 0)).filter(Boolean);
/** Length of a bond with a share x of the two-bond form, on the straight line between two reference lengths. */
export const blend = (kind, x, set) => { const [one, two] = REFS[set][kind]; return one + (two - one) * x; };
/** The share of the two-bond form that a measured length asks for. */
export const asks = (kind, length, set) => { const [one, two] = REFS[set][kind]; return (one - length) / (one - two); };

/* ── 1.10 ── */
const norm = (s) => s.toLowerCase().normalize('NFC').replaceAll('ſ', 's');
export const words = (s) => s.split(/\s+/).filter(Boolean);
export const PAGES = [253, 254, 255, 256];
/** All words of the paper in order, with page and piece; bag words have no order of their own. */
export const FLAT = WOEHLER.flatMap((x, piece) => words(x.de ?? x.bag).map((w, at) => ({ w, n: norm(w), p: x.p, piece, at, bag: !x.de })));
/** The one word cut in two by a page break counts as a whole too. */
const whole = new Map(FLAT.flatMap((x, i) => { const y = FLAT[i + 1]; return x.w.endsWith('-') && y && y.piece !== x.piece ? [[x, x.n.slice(0, -1) + y.n]] : []; }));
const bare = (s) => s.replace(/[^\p{L}-]/gu, '');
/** Words of the paper that contain the letters q. Several words: the first word of each place where they follow one another (letters only; not in the bags, whose order is lost). */
export function find(q) {
  const n = words(norm(q)); if (n.join(' ').length < 2) return [];
  if (n.length === 1) return FLAT.filter((x, i) => x.n.includes(n[0]) || (whole.get(x)?.includes(n[0]) && !FLAT[i + 1].n.includes(n[0])));
  const seq = FLAT.filter((x) => x.bag || bare(x.n)); return seq.filter((x, i) => n.every((part, k) => { const y = seq[i + k]; if (!y || y.bag) return false; const t = bare(y.n); return k === 0 ? t.endsWith(part) : k === n.length - 1 ? t.startsWith(part) : t === part; }));
}
/** The words of a place: the one found, and for several words asked those that follow. */
export const span = (x, q) => { const seq = FLAT.filter((y) => y === x || y.bag || bare(y.n)), i = seq.indexOf(x); return seq.slice(i, i + Math.max(1, words(q).length)); };
/** Per cent by weight of ammonium cyanate N4 C2 H6 O with w atoms of water, all as counted in 1828. */
export function percent(set, water) { const W = WEIGHTS[set], n = { N: 4, C: 2, H: 6 + 2 * water, O: 1 + water }, total = sum(Object.keys(n).map((k) => n[k] * W[k])); return Object.fromEntries(Object.keys(n).map((k) => [k, (100 * n[k] * W[k]) / total])); }
export const cut = (x) => Math.floor(x * 100 + 1e-7) / 100, round2 = (x) => Math.round(x * 100) / 100;

/* ── 1.11 ── */
export const UNITS = { H: 1, X: 1, O: 2, N: 3 };
export const unitsOf = (f) => sum(Object.keys(UNITS).map((k) => UNITS[k] * (f[k] ?? 0)));
export const open = (n) => 2 * n + 2;
/** The count of 1858 for a formula. side: O and N may keep one or two units for other atoms. dense: carbon atoms may be joined by more than one unit. */
export function count(f, side, dense) {
  const n = f.C, U = unitsOf(f), K = open(n), diff = U - K, spare = (f.O ?? 0) + 2 * (f.N ?? 0), partners = (f.O ?? 0) + (f.N ?? 0);
  if (diff === 0) return { U, K, diff, ok: true, by: 'rule', links: 0 };
  if (diff % 2) return { U, K, diff, ok: false, by: 'odd', links: 0 };
  const links = Math.abs(diff) / 2;
  if (diff > 0) return side && links <= spare && partners <= K ? { U, K, diff, ok: true, by: 'side', links } : { U, K, diff, ok: false, by: side ? 'spare' : 'more', links };
  return dense && n > 1 ? { U, K, diff, ok: true, by: 'dense', links } : { U, K, diff, ok: false, by: n > 1 ? 'less' : 'single', links };
}
/** Extra links between carbon atoms, as pairs of [carbon, side]: first every second neighbour, then (from 5 atoms) the ring, for 10 atoms the link across it, then the rest. Gives benzene and naphthalene as they are drawn today. */
export function denser(n, d) {
  const row = (s, from, skip = []) => { const c = [...Array(n).keys()].filter((i) => i >= from && !skip.includes(i)), out = []; for (let z = 0; z + 1 < c.length; z += 2) out.push([[c[z], s], [c[z + 1], s]]); return out; };
  const ring = [[[0, 'l'], [n - 1, 'r']]], across = n === 10 ? [[[2, 'b'], [7, 'b']]] : [], t = row('t', 0), b = row('b', n % 2, n === 10 ? [2, 7] : []);
  return [...t, ...(n < 5 ? [...b, ...ring] : [...ring, ...across, ...b]), ...(n % 2 ? [[[0, 'b'], [n - 1, 't']]] : [])].slice(0, d);
}
/** Where the units go in the drawing. Every atom with several units sits on one carbon if any has room, ends first; an atom with one unit goes beside a doubly held O, as in an acid, or else where fewest others are. hands: [carbon, side]; tray: links that carbon does not see; lost: units without a place. */
export function layout(f, side, dense) {
  const n = f.C, R = count(f, side, dense), hands = []; for (let c = 0; c < n; c++) { for (const s of n === 1 ? 'trbl' : c === 0 ? 'tlb' : c === n - 1 ? 'trb' : 'tb') hands.push({ c, s }); }
  // O or N holding other atoms: N first, so that amides and amines come out
  const atoms = [...Array(f.N ?? 0).fill(['N', 3]), ...Array(f.O ?? 0).fill(['O', 2])].map(([e, u], id) => ({ e, u, id, holds: 0 })), tray = []; let k = R.ok && R.by === 'side' ? R.links : 0, H = f.H ?? 0;
  for (const a of [...atoms]) while (k && a.u > 1) { const b = H ? null : atoms.find((z) => z !== a && z.u > 1); if (!H && !b) break; a.u--; a.holds++; if (b) { b.u--; b.holds++; } else H--; tray.push([a.e, b ? b.e : 'H']); k--; }
  const pairs = (R.ok && R.by === 'dense' ? denser(n, R.links) : []).map((p) => p.map(([c, s]) => hands.findIndex((h) => h.c === c && h.s === s))), taken = new Set(pairs.flat()), got = new Map(), lost = [];
  const freeOn = (c) => hands.map((_, i) => i).filter((i) => (c === undefined || hands[i].c === c) && !taken.has(i) && !got.has(i)), carbons = [...new Set([0, n - 1, ...Array(n).keys()])], on = (c) => new Set([...got].filter(([h]) => hands[h].c === c).map(([, u]) => u)), put = (a, at) => { at.slice(0, a.u).forEach((h) => got.set(h, a)); for (let z = at.length; z < a.u; z++) lost.push(a.e); };
  for (const a of atoms.filter((z) => z.u > 1).sort((p, q) => q.u - p.u)) { const c = carbons.find((x) => freeOn(x).length >= a.u); put(a, c === undefined ? freeOn() : freeOn(c)); }
  const ones = [...atoms.filter((z) => z.u === 1), ...Array(f.X ?? 0).fill(0).map((_, i) => ({ e: 'Cl', u: 1, id: 50 + i, holds: 0 }))];
  for (const a of ones) { const room = carbons.filter((c) => freeOn(c).length), acid = room.find((c) => [...on(c)].some((z) => z.e === 'O' && z.u === 2) && ![...on(c)].some((z) => z.u === 1)), few = Math.min(...room.map((c) => on(c).size)); const c = acid ?? room.find((x) => on(x).size === few); put(a, c === undefined ? [] : freeOn(c)); }
  for (let z = 0; z < H; z++) put({ e: 'H', u: 1, id: 100 + z, holds: 0 }, freeOn());
  return { R, hands, pairs, got, lost, tray, empty: freeOn() };
}
/** What each carbon holds, as text: =O for two units of one O, #N for three; (H) for what O or N hold besides. */
export function neighbours(l, n) { return [...Array(n).keys()].map((c) => { const m = new Map(); for (const [h, u] of l.got) if (l.hands[h].c === c) m.set(u, (m.get(u) ?? 0) + 1); return [...m].map(([u, k]) => ['', '', '=', '#'][k] + u.e + (u.holds ? `(${u.holds})` : '')).sort().join(' '); }); }
/** Compounds of C and H only plus O up to 4 and H up to 2n + 4: how many formulas a setting allows, of all with n carbon atoms. */
export function census(nmax, side, dense) { let all = 0, ok = 0; for (let n = 1; n <= nmax; n++) for (let O = 0; O <= 4; O++) for (let H = 0; H <= 2 * n + 4; H++) { if (!O && !H) continue; all++; if (count({ C: n, H, O }, side, dense).ok) ok++; } return { all, ok }; }
/** Atoms per molecule of the same body when the weights of C and O are 6 or 12 and 8 or 16 (H = 1). */
export const recount = (f, c, o) => ({ C: (f.C * 12) / c, H: f.H ?? 0, O: ((f.O ?? 0) * 16) / o });

/** 1.8: what one gets when an atom moves. Places are drawing places; l: lone pairs, h: hydrogens written with the letter. */
export const OTHER = {
  carbonate: { atoms: [{ el: 'C', x: 0, y: 0, l: 1 }, { el: 'O', x: -0.9, y: -0.55, l: 2 }, { el: 'O', x: 0.9, y: -0.55, l: 2 }, { el: 'O', x: 1.8, y: 0, l: 3 }], bonds: [[0, 1, 2], [0, 2, 1], [2, 3, 1]], note: 'one O has gone from C to O' },
  amide: { atoms: [{ el: 'C', x: 0, y: 0, l: 0 }, { el: 'O', x: -0.9, y: -0.55, l: 2, h: 1 }, { el: 'N', x: 0.9, y: -0.55, l: 1, h: 1 }, { el: 'C', x: 0, y: 1, l: 0, h: 3 }], bonds: [[0, 1, 1], [0, 2, 2], [0, 3, 1]], note: 'one H has gone from N to O' },
  enolate: { atoms: [{ el: 'C', x: 0, y: 0, l: 1 }, { el: 'O', x: -0.9, y: -0.55, l: 2 }, { el: 'C', x: 0.9, y: -0.55, l: 0, h: 3 }], bonds: [[0, 1, 2], [0, 2, 1]], note: 'one H has gone from the middle C to the CH₂ end' },
};
/** Bonds, charge and electrons of every atom of such a drawing. */
export const check = (m) => m.atoms.map((a, i) => { const bonds = sum(m.bonds.map(([p, q, o]) => (p === i || q === i ? o : 0))) + (a.h ?? 0); return { ...a, bonds, q: formal(a.el, a.l, bonds), around: around(a.l, bonds) }; });
