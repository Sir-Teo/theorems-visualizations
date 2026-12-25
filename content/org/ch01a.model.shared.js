// Models for ORG 1.1, 1.2, 1.4 and 1.5: bond-enthalpy ledgers, a small molecule model with a valence test, a layout for line drawings, functional groups, and names of open-chain molecules in both directions. No DOM, no drawing.

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/* ── 1.1 bond enthalpies (kJ/mol) ── */
/** Two open tables. H: Huheey, Keiter & Keiter as printed in Brown et al. (LibreTexts); C=O in CO₂ is added from the other table. W: Appendix 3 of the Wikibook Introduction to Inorganic Chemistry (LibreTexts). */
export const TABLES = {
  H: { CC: 346, SiSi: 222, NN: 167, OO: 142, CH: 411, SiH: 318, NH: 386, OH: 459, CO: 358, SiO: 452, NO: 201, O2: 494, CO2: 799 },
  W: { CC: 348, SiSi: 226, NN: 163, OO: 146, CH: 413, SiH: 323, NH: 391, OH: 483, CO: 358, SiO: 368, NO: 201, O2: 495, CO2: 799 },
};
export const ELEMENTS = { C: { name: 'carbon', valence: 4 }, Si: { name: 'silicon', valence: 4 }, N: { name: 'nitrogen', valence: 3 }, O: { name: 'oxygen', valence: 2 } };
const bond = (T, a, b) => T[a + b] ?? T[b + a];
/** One link X–X opened by oxygen (X–X + ½ O₂ → X–O–X) or by water (X–X + H₂O → X–H + X–OH): what must be broken, what is formed, and the change in enthalpy. */
export function openLink(el, by, table) {
  const T = TABLES[table], xx = bond(T, el, el), xo = bond(T, el, 'O');
  const broken = by === 'oxygen' ? [[`${el}–${el}`, xx], ['½ O=O', T.O2 / 2]] : [[`${el}–${el}`, xx], ['O–H', T.OH]];
  const formed = by === 'oxygen' ? [[`${el}–O`, xo], [`${el}–O`, xo]] : [[`${el}–H`, bond(T, el, 'H')], [`${el}–O`, xo]];
  const cost = sum(broken.map((q) => q[1])), gain = sum(formed.map((q) => q[1]));
  return { broken, formed, cost, gain, change: cost - gain };
}
/** Enthalpies of formation, kJ/mol, gas unless stated. NIST Chemistry WebBook, except CO₂ (standard value). */
export const FORMATION = { CO2: -393.51, H2O: -241.826, SiO2: -910.86, SiH4: 34.31, C1: -74.6, C2: -84.0, C3: -104.7, C4: -125.6, C5: -146.8 };
/** Burning a whole chain XₙH₂ₙ₊₂ to CO₂ (or to SiO₂, counted as four Si–O for each Si) and water vapour, per atom of the chain, from average bonds. */
export function burnEstimate(el, n, table) {
  const T = TABLES[table], oxide = el === 'C' ? 2 * T.CO2 : 4 * T.SiO;
  return ((n - 1) * bond(T, el, el) + (2 * n + 2) * bond(T, el, 'H') + ((3 * n + 1) / 2) * T.O2 - n * oxide - (2 * n + 2) * T.OH) / n;
}
/** The same from measured enthalpies of formation, where we have them; null otherwise. */
export function burnMeasured(el, n) {
  const F = FORMATION, f = el === 'C' ? F[`C${n}`] : n === 1 ? F.SiH4 : undefined;
  return f === undefined ? null : (n * (el === 'C' ? F.CO2 : F.SiO2) + (n + 1) * F.H2O - f) / n;
}
export const R = 8.314, A = 1e13, YEAR = 3.156e7;
/** log₁₀ of the half-life in seconds for one step with barrier E (kJ/mol) at T (K): k = A·exp(−E/RT). */
export const logHalf = (E, T) => Math.log10(Math.LN2 / A) + (E * 1000) / (R * T * Math.LN10);
const comma = (x) => Math.round(x).toLocaleString('en-US');
/** A duration in words from log₁₀ of seconds. */
export function duration(lg) {
  const s = 10 ** lg; if (s < 1.05e-9) return 'about a billionth of a second or less'; if (lg < -6) return `${(s * 1e9).toPrecision(2) * 1} billionths of a second`; if (lg < -3) return `${(s * 1e6).toPrecision(2) * 1} millionths of a second`; if (s < 0.1) return `${(s * 1e3).toPrecision(2) * 1} thousandths of a second`; if (s < 0.995) return `${s.toFixed(2)} seconds`;
  const u = [[60, 1, 'second'], [3600, 60, 'minute'], [86400, 3600, 'hour'], [YEAR, 86400, 'day']]; for (const [top, unit, word] of u) if (s < top * 0.995) { const q = s / unit, t = q < 9.95 ? q.toFixed(1).replace('.0', '') : comma(q); return `${t} ${word}${t === '1' ? '' : 's'}`; }
  const y = s / YEAR; if (y < 1e6) return `${y < 10 ? y.toFixed(1) : comma(y.toPrecision(2) * 1)} years`; if (y < 1e9) return `${(y / 1e6).toPrecision(2) * 1} million years`; if (y < 1e12) return `${(y / 1e9).toPrecision(2) * 1} billion years`; return 'more than a thousand billion years';
}

/* ── molecules ── */
/** Normal valences used for atoms without a charge. */
export const VALENCE = { H: 1, C: 4, N: 3, O: 2, S: 2, Cl: 1, Si: 4 };
/** Lines an atom needs: a charge changes it. C⁺ and C⁻ hold three, N⁺ four, O⁻ one, O⁺ three. */
export const needs = (el, q = 0) => (q === 0 ? VALENCE[el] : el === 'C' || el === 'Si' ? 3 : el === 'N' ? 3 + q : el === 'O' || el === 'S' ? 2 + q : 0);
/** Read a small part of SMILES: C N O S Cl, bonds - = #, branches, ring digits, [charged] atoms. Hydrogens are never atoms of the graph. */
export function read(text) {
  const atoms = [], bonds = [], stack = [], open = {}; let last = -1, order = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '(') { stack.push(last); continue; } if (c === ')') { last = stack.pop(); continue; } if (c === '=') { order = 2; continue; } if (c === '#') { order = 3; continue; } if (c === '-') { order = 1; continue; }
    if (/\d/.test(c)) { if (open[c]) { bonds.push({ a: open[c].at, b: last, o: Math.max(order, open[c].o) }); delete open[c]; } else open[c] = { at: last, o: order }; order = 1; continue; }
    let el = c, q = 0; if (c === '[') { const m = /^\[([A-Z][a-z]?)(?:H\d?)?([+-]?)\]/.exec(text.slice(i)); el = m[1]; q = m[2] === '+' ? 1 : m[2] === '-' ? -1 : 0; i += m[0].length - 1; } else if (c === 'C' && text[i + 1] === 'l') { el = 'Cl'; i++; } else if (c === 'S' && text[i + 1] === 'i') { el = 'Si'; i++; }
    if (!(el in VALENCE)) throw new Error(`unknown atom ${el} in ${text}`);
    atoms.push({ el, q }); const k = atoms.length - 1; if (last >= 0) bonds.push({ a: last, b: k, o: order }); last = k; order = 1;
  }
  return { atoms, bonds };
}
export const copy = (m) => ({ atoms: m.atoms.map((a) => ({ ...a })), bonds: m.bonds.map((b) => ({ ...b })) });
export const around = (m, i) => m.bonds.flatMap((b) => (b.o < 1 ? [] : b.a === i ? [{ i: b.b, o: b.o }] : b.b === i ? [{ i: b.a, o: b.o }] : []));
export const lines = (m, i) => sum(around(m, i).map((q) => q.o));
/** Hydrogens an atom still holds: negative means too many lines. */
export const hydrogens = (m, i) => needs(m.atoms[i].el, m.atoms[i].q) - lines(m, i);
export const overfull = (m) => m.atoms.flatMap((_, i) => (hydrogens(m, i) < 0 ? [i] : []));
/** Pieces the drawing falls into. */
export function pieces(m) { const seen = m.atoms.map(() => -1); let n = 0; m.atoms.forEach((_, s) => { if (seen[s] >= 0) return; const todo = [s]; seen[s] = n; while (todo.length) for (const q of around(m, todo.pop())) if (seen[q.i] < 0) { seen[q.i] = n; todo.push(q.i); } n++; }); return n; }
export function counts(m) { const c = { H: 0 }; m.atoms.forEach((a, i) => { c[a.el] = (c[a.el] ?? 0) + 1; c.H += Math.max(0, hydrogens(m, i)); }); return c; }
const SUB = '₀₁₂₃₄₅₆₇₈₉'; export const sub = (n) => (n === 1 ? '' : String(n).replace(/\d/g, (d) => SUB[d]));
export function formula(m) { const c = counts(m), q = sum(m.atoms.map((a) => a.q)), rest = Object.keys(c).filter((k) => k !== 'C' && k !== 'H').sort(); return ['C', 'H', ...rest].filter((k) => c[k]).map((k) => k + sub(c[k])).join('') + (q ? `${Math.abs(q) > 1 ? '²' : ''}${q > 0 ? '⁺' : '⁻'}` : ''); }
const MASS = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, S: 32.06, Cl: 35.45 }; export const mass = (m) => Object.entries(counts(m)).reduce((s, [k, n]) => s + MASS[k] * n, 0);
export const ringCount = (m) => m.bonds.filter((b) => b.o > 0).length - m.atoms.length + pieces(m);
/** Rings plus double bonds, the same number from the formula (neutral molecules in one piece). */
export const unsaturation = (m) => { const c = counts(m); return (2 * c.C + 2 + (c.N ?? 0) - c.H - (c.Cl ?? 0)) / 2; };
/** Sorted colours of the atoms after three rounds of looking at neighbours: equal molecules have equal lists, but not the other way round. */
function colours(m) { let c = m.atoms.map((a, i) => `${a.el}${a.q}:${hydrogens(m, i)}`); for (let r = 0; r < 3; r++) c = c.map((x, i) => `${x}(${around(m, i).map((q) => q.o + c[q.i]).sort().join(',')})`); return c; }
/** Are two drawings the same molecule? A search for a matching of atoms that keeps elements, charges and bond orders. Returns the matching or null. */
export function same(a, b) {
  const n = a.atoms.length; if (n !== b.atoms.length || a.bonds.filter((x) => x.o).length !== b.bonds.filter((x) => x.o).length) return null;
  const ca = colours(a), cb = colours(b); if ([...ca].sort().join() !== [...cb].sort().join()) return null;
  const map = Array(n).fill(-1), used = Array(n).fill(false), A2 = a.atoms.map((_, i) => around(a, i)), B2 = b.atoms.map((_, i) => new Map(around(b, i).map((q) => [q.i, q.o])));
  const order = []; const seen = new Set(); while (order.length < n) { let s = A2.findIndex((_, i) => !seen.has(i) && A2[i].some((q) => seen.has(q.i))); if (s < 0) s = A2.findIndex((_, i) => !seen.has(i)); seen.add(s); order.push(s); }
  const go = (k) => { if (k === n) return true; const i = order[k]; for (let j = 0; j < n; j++) { if (used[j] || ca[i] !== cb[j]) continue; if (A2[i].some((q) => map[q.i] >= 0 && B2[j].get(map[q.i]) !== q.o)) continue; map[i] = j; used[j] = true; if (go(k + 1)) return true; map[i] = -1; used[j] = false; } return false; };
  return go(0) ? map : null;
}

/* ── layout of a line drawing, bond length 1, y upwards ── */
const TURN = Math.PI / 180;
/** Give every atom a place. `fixed` maps atoms to [x, y] (rings and other seeds); chains then grow in zigzags. `flip` lists atoms whose next bond turns the other way. */
export function place(m, fixed = {}, flip = []) {
  const at = m.atoms.map((_, i) => fixed[i] ?? null), from = {}; if (!at.some(Boolean)) at[0] = [0, 0];
  const todo = at.flatMap((p, i) => (p ? [i] : []));
  /** An atom that begins an unplaced ring: lay the whole ring as a regular polygon, pointing away. */
  const whole = (i, deg) => { for (const q of around(m, i)) { if (at[q.i]) continue; const r = ringOf(m, i, q.i); if (!r || r.some((k) => k !== i && at[k])) continue; const n = r.length, R0 = 0.5 / Math.sin(Math.PI / n), s = r.indexOf(i), c = [at[i][0] + R0 * Math.cos(deg * TURN), at[i][1] + R0 * Math.sin(deg * TURN)]; for (let k = 1; k < n; k++) { const a = (deg + 180 + (360 * k) / n) * TURN, j = r[(s + k) % n]; at[j] = [c[0] + R0 * Math.cos(a), c[1] + R0 * Math.sin(a)]; todo.push(j); } return; } };
  while (todo.length) {
    const i = todo.shift(), near = around(m, i), known = near.filter((q) => at[q.i]), free = near.filter((q) => !at[q.i]); if (!free.length) continue;
    const put = (q, deg) => { at[q.i] = [at[i][0] + Math.cos(deg * TURN), at[i][1] + Math.sin(deg * TURN)]; from[q.i] = { i, deg }; todo.push(q.i); whole(q.i, deg); }, angle = (q) => Math.atan2(at[q.i][1] - at[i][1], at[q.i][0] - at[i][0]) / TURN;
    const straight = near.some((q) => q.o === 3) || near.filter((q) => q.o === 2).length > 1;
    if (!known.length) { free.forEach((q, k) => put(q, free.length === 1 ? 30 : 30 + (k * 360) / free.length)); continue; }
    if (known.length === 1) {
      const back = angle(known[0]), p = from[i], g = p && from[p.i]; let side = g ? (Math.sin((p.deg - g.deg) * TURN) > 0 ? -1 : 1) : Math.sin((back + 180) * TURN) > 0.01 ? -1 : 1; if (flip.includes(i)) side = -side;
      if (straight) free.forEach((q) => put(q, back + 180)); else if (free.length === 1) put(free[0], back + 180 + 60 * side); else if (free.length === 2) free.forEach((q, k) => put(q, back + 180 + (k ? -60 : 60) * side)); else if (free.length === 3) free.forEach((q, k) => put(q, back + 180 + [60 * side, -30 * side, -110 * side][k])); else free.forEach((q, k) => put(q, back + (360 * (k + 1)) / (free.length + 1))); continue;
    }
    const dirs = known.map(angle).map((d) => (d + 360) % 360).sort((a, b) => a - b), gaps = dirs.map((d, k) => [((dirs[(k + 1) % dirs.length] - d + 360) % 360) || 360, d]).sort((a, b) => b[0] - a[0])[0], wide = free.length === 1 ? 0 : Math.min(62, gaps[0] / (free.length + 1));
    free.forEach((q, k) => put(q, gaps[1] + gaps[0] / 2 + (k - (free.length - 1) / 2) * wide));
  }
  return at;
}
/** Directions (degrees) for k further short lines on atom i, spread in its widest gap. */
export function openings(m, at, i, k) {
  const dirs = around(m, i).map((q) => (Math.atan2(at[q.i][1] - at[i][1], at[q.i][0] - at[i][0]) / TURN + 360) % 360).sort((a, b) => a - b); if (!k) return []; if (!dirs.length) return range(k, (j) => (j * 360) / k);
  const gap = dirs.map((d, j) => [((dirs[(j + 1) % dirs.length] - d + 360) % 360) || 360, d]).sort((a, b) => b[0] - a[0])[0]; return range(k, (j) => gap[1] + (gap[0] * (j + 1)) / (k + 1));
}
/** Atoms of the smallest ring through bond (a, b), or null. */
export function ringOf(m, a, b) { const prev = { [a]: -1 }, todo = [a]; while (todo.length) { const i = todo.shift(); for (const q of around(m, i)) { if ((i === a && q.i === b) || q.i in prev) continue; prev[q.i] = i; if (q.i === b) { const out = []; for (let k = b; k >= 0; k = prev[k]) out.push(k); return out; } todo.push(q.i); } } return null; }
export const hexagon = (ids, cx = 0, cy = 0, start = 90) => Object.fromEntries(ids.map((i, k) => [i, [cx + Math.cos((start - 60 * k) * TURN), cy + Math.sin((start - 60 * k) * TURN)]]));
/** Turn coordinates by an angle. */
export const turned = (at, deg) => at.map(([x, y]) => [x * Math.cos(deg * TURN) - y * Math.sin(deg * TURN), x * Math.sin(deg * TURN) + y * Math.cos(deg * TURN)]);

/* Molecules of the lessons. Structures: ChEBI 27732, 18208, 18346, 3374, written here in one Kekulé form and without stereochemistry; aspirin is a textbook molecule. */
const PENTA = (() => { const out = [], r = 0.5 / Math.sin(36 * TURN); for (let k = 0; k < 5; k++) out.push([r * Math.cos(36 * TURN) + r * Math.cos((180 - 36 - 72 * k) * TURN), r * Math.sin((180 - 36 - 72 * k) * TURN)]); return out; })(); // edge 0–4 runs from (0, .5) to (0, −.5)
function build(smiles, fixed, flip) { const m = read(smiles); return { ...m, at: place(m, fixed, flip) }; }
const purine = () => { const h = hexagon([0, 1, 2, 3, 4, 5], -Math.sqrt(3) / 2, 0, 90); return h; };
export const MOLECULES = (() => {
  // caffeine: 0 CH₃, 1 N1, 2 C2, 3 O, 4 N3, 5 CH₃, 6 C4, 7 C5, 8 C6, 9 O, 10 N7, 11 CH₃, 12 C8, 13 N9
  const h = purine(), c = {}; c[8] = h[0]; c[7] = h[1]; c[6] = h[2]; c[4] = h[3]; c[2] = h[4]; c[1] = h[5]; c[10] = PENTA[1]; c[12] = PENTA[2]; c[13] = PENTA[3];
  const caffeine = build('CN1C(=O)N(C)C2=C(C1=O)N(C)C=N2', c);
  // penicillin G: 0 CH₃, 1 C, 2 CH₃, 3 S, 4 CH, 5 CH, 6 N, 7 C, 8 O, 9 CH₂, 10–15 ring, 16 C=O, 17 O, 18 N, 19 CH, 20 C, 21 O, 22 O
  const p = PENTA.map(([x, y]) => [x, y + 0.5]);
  const penicillin = build('CC1(C)SC2C(NC(=O)CC3=CC=CC=C3)C(=O)N2C1C(=O)O', { 4: p[0], 3: p[1], 1: p[2], 19: p[3], 18: p[4], 5: [-1, 1], 16: [-1, 0] }, [6]);
  const vanillin = build('O=CC1=CC=C(O)C(OC)=C1', hexagon([2, 3, 4, 5, 7, 10], 0, 0, 180));
  // capsaicin: 0 CH₃, 1 O, 2 C, 3 CH, 4 C, 5 CH₂, 6 N …
  const capsaicin = build('COC1=CC(CNC(=O)CCCCC=CC(C)C)=CC=C1O', hexagon([2, 3, 4, 18, 19, 20], 0, 0, 150));
  const aspirin = build('CC(=O)OC1=CC=CC=C1C(=O)O', hexagon([4, 5, 6, 7, 8, 9], 0, 0, 30));
  return { caffeine, penicillin, vanillin, capsaicin, aspirin };
})();

/* ── 1.2 broken drawings ── */
/** Each card: the molecule asked for, and the drawing as found. Places are fixed, so a repair never moves an atom. */
export const CARDS = (() => {
  const put = (smiles, ask, name, fault, fixed, flip) => ({ start: build(smiles, fixed, flip), ask: read(ask), name, fault });
  const cross = { 0: [-1, 0], 1: [0, 0], 2: [0, 1], 3: [0, -1], 4: [1, 0] };
  return [
    put('CC(C)(C)=C', 'CC(C)(C)C', '2,2-dimethylpropane', 'a carbon with five lines', cross),
    put('CC=C(C)(C)C', 'C=CC(C)(C)C', '3,3-dimethylbut-1-ene', 'a double bond at a full carbon', { 0: [-1.866, 0.5], 1: [-1, 0], 2: [-0.134, 0.5], 3: [0.732, 1], 4: [-0.634, 1.366], 5: [0.366, -0.366] }),
    put('CCC', 'CCO', 'ethanol', 'an OH drawn as a bare corner', { 0: [-0.866, 0], 1: [0, 0.5], 2: [0.866, 0] }),
    put('CC(C)C', 'C[C+](C)C', 'the tert-butyl cation', 'a charge left out', { 0: [-0.866, -0.5], 1: [0, 0], 2: [0, 1], 3: [0.866, -0.5] }),
  ];
})();
/** Verdict on a repaired drawing: 'over' (too many lines somewhere), 'apart' (in pieces), 'same' (the molecule asked for), 'other' (legal, but another one). */
export function judge(m, ask) { if (overfull(m).length) return 'over'; if (pieces(m) > 1) return 'apart'; return same(m, ask) ? 'same' : 'other'; }

/* ── 1.4 groups ── */
/** Boiling points at 1 atm, kelvin, with the spread the source gives (NIST Chemistry WebBook, SRD 69; a few numbers quoted with credit). Propanamide: five entries, 486.2 and 495.3 to 495.4; methoxyethane: 283.2 of three (279.75 and an outlying 312.1). pKa: LibreTexts 2.7, typical values. */
export const ENDS = [
  { key: 'H', end: 'H', name: 'propane', group: 'none: an alkane', smiles: 'CCC', T: 231.1, e: 0.2, pKa: null },
  { key: 'OMe', end: 'O–CH₃ on two carbons', name: 'methoxyethane', group: 'ether', smiles: 'CCOC', T: 283.2, e: 0, pKa: null },
  { key: 'Cl', end: 'Cl', name: '1-chloropropane', group: 'chloride', smiles: 'CCCCl', T: 320, e: 1, pKa: null },
  { key: 'CHO', end: 'CHO', name: 'propanal', group: 'aldehyde', smiles: 'CCC=O', T: 322, e: 2, pKa: null },
  { key: 'NH2', end: 'NH₂', name: 'propan-1-amine', group: 'amine', smiles: 'CCCN', T: 322, e: 2, pKa: null },
  { key: 'SH', end: 'SH', name: 'propane-1-thiol', group: 'thiol', smiles: 'CCCS', T: 340.9, e: 0.7, pKa: [10, 11] },
  { key: 'CN', end: 'CN', name: 'propanenitrile', group: 'nitrile', smiles: 'CCC#N', T: 370, e: 1, pKa: null },
  { key: 'OH', end: 'OH', name: 'propan-1-ol', group: 'alcohol', smiles: 'CCCO', T: 370.3, e: 0.5, pKa: [16, 18] },
  { key: 'COOH', end: 'COOH', name: 'propanoic acid', group: 'carboxylic acid', smiles: 'CCC(=O)O', T: 414, e: 1, pKa: [4, 5] },
  { key: 'CONH2', end: 'CONH₂', name: 'propanamide', group: 'amide', smiles: 'CCC(N)=O', T: 495.3, low: 486.2, e: 0.1, pKa: [17, 17] },
].map((q) => { const m = read(q.smiles); return { ...q, m, mass: mass(m), formula: formula(m) }; });
/** Typical pKa (LibreTexts 2.7, Table 1). Water: 14.00, the ion product of water; on the scale used for the alcohols it would be 15.7. */
export const ACIDS = [['carboxylic acid', 4, 5, 'O–H'], ['phenol', 9.9, 9.9, 'O–H'], ['thiol', 10, 11, 'S–H'], ['water', 14, 14, 'O–H'], ['alcohol', 16, 18, 'O–H'], ['amide', 17, 17, 'N–H'], ['next to C=O', 18, 20, 'C–H'], ['alkyne end', 25, 25, 'C–H'], ['ammonia', 35, 35, 'N–H']];

const inRing = (m, i, j) => !!ringOf(m, i, j);
/** Benzene rings: six carbons in a ring with alternating double bonds. */
export function benzene(m) { const out = [], seen = new Set(); for (const b of m.bonds) { const r = ringOf(m, b.a, b.b); if (!r || r.length !== 6 || r.some((i) => m.atoms[i].el !== 'C')) continue; const inside = m.bonds.filter((x) => r.includes(x.a) && r.includes(x.b)); if (inside.filter((x) => x.o === 2).length !== 3) continue; const k = [...r].sort((x, y) => x - y).join(); if (!seen.has(k)) { seen.add(k); out.push(r); } } return out; }
/** Names a group gets. With `priority` the larger pattern is read first and uses up its atoms (acid, ester, amide before ketone, alcohol, amine, ether); without it every small pattern is counted on its own. A list switches single rules on. */
export const RULES = ['carboxylic acid', 'ester', 'amide', 'phenol'];
export function groups(m, priority = true) {
  const on = (name) => (Array.isArray(priority) ? priority.includes(name) : priority);
  const el = (i) => m.atoms[i].el, H = (i) => hydrogens(m, i), out = [], used = new Set(), rings = benzene(m), aryl = new Set(rings.flat());
  const oxo = (i) => around(m, i).filter((q) => q.o === 2 && el(q.i) === 'O').map((q) => q.i), isCO = (i) => el(i) === 'C' && oxo(i).length > 0;
  const add = (name, atoms) => out.push({ name, atoms });
  rings.forEach((r) => add('benzene ring', r));
  m.atoms.forEach((_, i) => { if (!isCO(i)) return; const O = oxo(i)[0]; for (const q of around(m, i)) if (q.o === 1 && 'NO'.includes(el(q.i))) { const X = q.i, name = el(X) === 'N' ? 'amide' : H(X) > 0 ? 'carboxylic acid' : 'ester'; if (!on(name)) continue; add(name, [i, O, X]); [i, O, X].forEach((k) => used.add(k)); return; } });
  m.atoms.forEach((_, i) => {
    if (used.has(i)) return; const near = around(m, i);
    if (isCO(i)) add(H(i) > 0 ? 'aldehyde' : 'ketone', [i, oxo(i)[0]]);
    if (el(i) === 'O' && near.length === 1 && near[0].o === 1) add(on('phenol') && aryl.has(near[0].i) ? 'phenol' : 'alcohol', [i]);
    if (el(i) === 'O' && near.length === 2) add('ether', [i]);
    if (el(i) === 'S') add(near.length === 2 ? 'thioether' : 'thiol', [i]);
    if (el(i) === 'N' && near.every((q) => q.o === 1)) add('amine', [i]);
  });
  m.bonds.forEach((b) => { if (b.o === 2 && el(b.a) === 'C' && el(b.b) === 'C' && !(aryl.has(b.a) && aryl.has(b.b))) add('alkene', [b.a, b.b]); });
  return out;
}
export const tally = (list) => { const c = new Map(); list.forEach((g) => c.set(g.name, (c.get(g.name) ?? 0) + 1)); return c; };
export const GROUP_NAMES = ['carboxylic acid', 'ester', 'amide', 'aldehyde', 'ketone', 'phenol', 'alcohol', 'ether', 'thioether', 'amine', 'alkene', 'benzene ring'];
/** Why a claim about atom i is wrong, or the group it names. near: an atom linked to i that does belong to such a group. */
export function claim(m, i, name) {
  const all = groups(m, true), hit = all.find((g) => g.name === name && g.atoms.includes(i)); if (hit) return { ok: true, hit };
  const here = all.filter((g) => g.atoms.includes(i)), naive = groups(m, false).some((g) => g.name === name && g.atoms.includes(i)), near = around(m, i).map((q) => q.i).find((j) => all.some((g) => g.name === name && g.atoms.includes(j))); return { ok: false, here, naive, ...(near === undefined ? {} : { near }) };
}

/* ── 1.5 names of open chains ── */
const STEMS = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'], TIMES = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa'];
const carbon = (m, i) => m.atoms[i].el === 'C', orderOf = (m, a, b) => around(m, a).find((q) => q.i === b)?.o ?? 0;
const oxoAt = (m, i) => around(m, i).filter((q) => q.o === 2 && m.atoms[q.i].el === 'O').map((q) => q.i), hydroxyAt = (m, i) => around(m, i).filter((q) => q.o === 1 && m.atoms[q.i].el === 'O' && around(m, q.i).length === 1).map((q) => q.i);
/** Class of the ending at one carbon: acid, aldehyde, ketone or alcohol; every reading that is possible. */
export function endingsAt(m, i) { const O = oxoAt(m, i).length, OH = hydroxyAt(m, i).length, C = around(m, i).filter((q) => carbon(m, q.i)).length; if (O && OH) return ['acid']; return [...(O ? [C === 2 ? 'ketone' : 'aldehyde'] : []), ...(OH ? ['alcohol'] : [])]; }
export const RANK = ['acid', 'aldehyde', 'ketone', 'alcohol', 'none'];
export const classes = (m) => RANK.filter((c) => c === 'none' || m.atoms.some((_, i) => carbon(m, i) && endingsAt(m, i).includes(c)));
/** All carbon chains from one end to another, each in both directions. An end is a carbon that cannot be extended. */
export function chains(m) {
  const out = [], next = (i, path) => around(m, i).map((q) => q.i).filter((j) => carbon(m, j) && !path.includes(j)), ends = m.atoms.flatMap((_, i) => (carbon(m, i) && next(i, []).length <= 1 ? [i] : []));
  const go = (path) => { const n = next(path.at(-1), path); if (!n.length) out.push(path); else n.forEach((j) => go([...path, j])); }; ends.forEach((i) => go([i])); return out;
}
const sortKey = (s) => s.replace(/[^a-z]/gi, '').toLowerCase();
/** Text for prefixes: like groups together, multiplied, in alphabetical order (di-, tri- do not count for simple prefixes). */
function prefixText(list, alone) {
  const by = new Map(); list.forEach(({ name, at }) => by.set(name, [...(by.get(name) ?? []), at])); const parts = [...by].map(([name, at]) => { const complex = /\d/.test(name), k = at.length; return { key: sortKey(name), at: at.sort((a, b) => a - b), text: `${complex ? { 1: '', 2: 'bis', 3: 'tris' }[k] ?? 'tetrakis' : TIMES[k]}${complex ? `(${name})` : name}` }; }).sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.at[0] - b.at[0]));
  return { text: parts.map((p) => (alone ? p.text : `${p.at.join(',')}-${p.text}`)).join('-'), cited: parts.flatMap((p) => p.at) };
}
/** The core of a name: chain with its double and triple bonds. */
function core(m, path) { const en = [], yn = []; for (let k = 0; k + 1 < path.length; k++) { const o = orderOf(m, path[k], path[k + 1]); if (o === 2) en.push(k + 1); if (o === 3) yn.push(k + 1); } return { en, yn, stem: STEMS[path.length - 1] }; }
function ending({ en, yn, stem }, n, last) { // last: text that follows, such as '-2-ol'
  let s = stem; const short = n === 2 ? '' : null, part = (at, word) => (short === '' ? `${word}` : `-${at.join(',')}-${TIMES[at.length]}${word}`);
  if (!en.length && !yn.length) s += 'an'; else { if (en.length > 1 || (!en.length && yn.length > 1)) if (n > 2) s += 'a'; if (en.length) s += part(en, 'en'); if (yn.length) s += part(yn, 'yn'); }
  const vowel = /^(-[\d,]+-)?[aeiouy]/.test(last); return s + (last && vowel ? '' : 'e') + last;
}
/** Name of a branch that hangs on `from` and begins at `i`. */
function branch(m, i, from) {
  const a = m.atoms[i], o = orderOf(m, i, from); if (a.el === 'O') return o === 2 ? 'oxo' : around(m, i).length === 1 ? 'hydroxy' : null; if (a.el === 'Cl') return 'chloro'; if (a.el !== 'C') return null;
  const kids = (j, p) => around(m, j).map((q) => q.i).filter((k) => k !== p && carbon(m, k)); if (o === 1 && endingsAt(m, i)[0] === 'acid') return 'carboxy';
  const arms = (j, p) => { const k = kids(j, p); return k.length ? k.flatMap((x) => arms(x, j).map((t) => [j, ...t])) : [[j]]; }, first = kids(i, from).map((x) => arms(x, i)), paths = first.length ? first.flat().map((t) => [i, ...t]) : [[i]];
  for (let x = 0; x < first.length; x++) for (let y = 0; y < first.length; y++) if (x !== y) first[x].forEach((s) => first[y].forEach((t) => paths.push([...s].reverse().concat([i], t))));
  const wide = kids(i, from).length === 3 && kids(i, from).every((k) => hydrogens(m, k) === 3); if (wide && o === 1) return 'tert-butyl';
  const tries = paths.map((p) => { const c = core(m, p), at = p.indexOf(i) + 1, subs = decorate(m, p, new Set([from])); return subs && { p, c, at, subs, t: prefixText(subs, p.length === 1) }; }).filter(Boolean); if (!tries.length) return null;
  tries.sort((x, y) => compare([[-x.p.length], [-(x.c.en.length + x.c.yn.length)], [x.at], [...x.c.en, ...x.c.yn], [-x.subs.length], x.subs.map((s) => s.at).sort((a, b) => a - b)], [[-y.p.length], [-(y.c.en.length + y.c.yn.length)], [y.at], [...y.c.en, ...y.c.yn], [-y.subs.length], y.subs.map((s) => s.at).sort((a, b) => a - b)]));
  const { p, c, at, t } = tries[0], n = p.length, yl = o === 2 ? 'ylidene' : 'yl', plain = !c.en.length && !c.yn.length; return t.text + (plain && at === 1 ? c.stem + yl : ending(c, n, `-${at}-${yl}`).replace(/^(ethen|ethyn)-1-/, '$1'));
}
/** Everything on a chain that is not in the chain and not in `skip`. */
function decorate(m, path, skip = new Set()) { const out = []; for (let k = 0; k < path.length; k++) for (const q of around(m, path[k])) { if (path.includes(q.i) || skip.has(q.i)) continue; const name = branch(m, q.i, path[k]); if (!name) return null; out.push({ name, at: k + 1 }); } return out; }
export const compare = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const x = a[i] ?? -1, y = b[i] ?? -1; if (Array.isArray(x) || Array.isArray(y)) { const c = compare(x === -1 ? [] : x, y === -1 ? [] : y); if (c) return c; } else if (x !== y) return x < y ? -1 : 1; } return 0; };
/** Name for a chosen chain (in a chosen direction) and a chosen ending. Returns the text and the numbers by which chains are judged, or null if the ending cannot stand on this chain. */
export function nameFor(m, path, cls) {
  const used = new Set(), at = []; path.forEach((i, k) => { if (cls === 'none' || !endingsAt(m, i).includes(cls)) return; const O = cls === 'acid' ? [...oxoAt(m, i), ...hydroxyAt(m, i)] : cls === 'alcohol' ? hydroxyAt(m, i) : oxoAt(m, i); (cls === 'alcohol' ? O : [0]).forEach(() => at.push(k + 1)); O.forEach((x) => used.add(x)); });
  if (cls !== 'none' && !at.length) return null; if ((cls === 'acid' || cls === 'aldehyde') && at[0] !== 1 ) return null;
  const n = path.length, c = core(m, path), subs = decorate(m, path, used); if (!subs) return null; const t = prefixText(subs, n === 1), k = at.length, loc = n <= 2 && k === 1 ? '' : `-${at.join(',')}-`;
  const last = cls === 'none' ? '' : cls === 'acid' ? (k > 1 ? 'dioic acid' : 'oic acid') : cls === 'aldehyde' ? (k > 1 ? 'dial' : 'al') : `${loc}${TIMES[k]}${cls === 'ketone' ? 'one' : 'ol'}`;
  return { text: t.text + ending(c, n, last), path, cls, n, suffix: at, multiple: [...c.en, ...c.yn].sort((a, b) => a - b), subs: subs.map((s) => s.at).sort((a, b) => a - b), cited: t.cited, double: c.en };
}
/** Order of the tests for open chains. Rule of 2013: more endings, longer chain, more multiple bonds, lower numbers for the ending, for the multiple bonds, more prefixes, lower numbers for them together, then as cited. Older rule: multiple bonds before length. */
export const score = (q, rule = 'new') => [[RANK.indexOf(q.cls)], [-q.suffix.length], ...(rule === 'new' ? [[-q.n], [-q.multiple.length]] : [[-q.multiple.length], [-q.n]]), [-q.double.length], q.suffix, q.multiple, [-q.subs.length], q.subs, q.cited];
export function candidates(m) { const cls = classes(m); return chains(m).flatMap((p) => cls.map((c) => nameFor(m, p, c)).filter(Boolean)); }
export function preferred(m, rule = 'new') { const top = classes(m)[0]; const list = candidates(m).filter((q) => q.cls === top); return list.sort((a, b) => compare(score(a, rule), score(b, rule)) || (a.text < b.text ? -1 : 1))[0] ?? null; }

/** Read a name of our small grammar. Returns { m } with a molecule (its valences not yet tested) or { error }. */
export function fromName(input) {
  let s = input.trim().toLowerCase().replace(/[‐‑–−]/g, '-').replace(/\s+/g, ' '); if (!s) return { error: 'Type a name.' };
  const m = { atoms: [], bonds: [] }, atom = (el) => m.atoms.push({ el, q: 0 }) - 1, tie = (a, b, o = 1) => m.bonds.push({ a, b, o }), fail = (t) => { throw new Error(t); }, stems = '(meth|eth|prop|but|pent|hex|hept|oct|non|dec)', count = (w) => (w ? { di: 2, tri: 3, tetra: 4, penta: 5, hexa: 6, bis: 2, tris: 3, tetrakis: 4 }[w] : 1);
  const makeChain = (n) => { const p = range(n, () => atom('C')); for (let k = 1; k < n; k++) tie(p[k - 1], p[k]); return p; }, spot = (p, k) => (k >= 1 && k <= p.length ? p[k - 1] : fail(`Position ${k} does not exist: the chain has ${p.length} carbon${p.length === 1 ? '' : 's'}.`));
  const raise = (p, k, by) => { if (k < 1 || k >= p.length) fail(`No bond starts at position ${k} of a chain of ${p.length} carbon${p.length === 1 ? '' : 's'}.`); m.bonds.find((b) => b.a === p[k - 1] && b.b === p[k]).o += by; };
  /** Parse prefixes, then stop at a chain. `tail` true: the text must end in yl or ylidene and the attachment is returned. */
  const parse = (t, tail) => {
    const hang = []; let loc = null; for (;;) {
      t = t.replace(/^-/, ''); let q;
      if ((q = /^(\d+(?:,\d+)*)-/.exec(t))) { if (loc) fail('Two sets of numbers stand side by side.'); loc = q[1].split(',').map(Number); t = t.slice(q[0].length); }
      if ((q = /^(di|tri|tetra|penta|hexa|bis|tris|tetrakis)?\(/.exec(t))) { let d = 0, e = q[0].length - 1; for (; e < t.length; e++) { if (t[e] === '(') d++; if (t[e] === ')' && !--d) break; } if (e >= t.length) fail('A bracket is not closed.'); hang.push({ loc, k: count(q[1]), inner: t.slice(q[0].length, e) }); loc = null; t = t.slice(e + 1); continue; }
      if ((q = /^(di|tri|tetra|penta|hexa)?(hydroxy|oxo|chloro|carboxy|tert-butyl|(?:meth|eth|prop|but|pent|hex|hept|oct)yl(?:idene)?|ethenyl|ethynyl)(?=.)/.exec(t)) && !(tail && t === q[0])) { hang.push({ loc, k: count(q[1]), word: q[2] }); loc = null; t = t.slice(q[0].length); continue; }
      break;
    }
    const q = new RegExp(`^${stems}(an|a?((?:-?[\\d,]+-)?(?:di|tri)?en)?((?:-?[\\d,]+-)?(?:di|tri)?yn)?|)(.*)$`).exec(t); if (!q) fail('This reader knows open chains of up to ten carbons with simple branches; it cannot read that.');
    let front = loc; const older = () => { const x = front; front = null; return x; }; // older style: 2-ethyl-1-pentene, 2-butanol
    const p = makeChain(STEMS.indexOf(q[1]) + 1), many = (txt, by) => { if (!txt) return; const z = /^(?:-?([\d,]+)-)?(di|tri)?(?:en|yn)$/.exec(txt), k = count(z[2]), at = z[1] ? z[1].split(',').map(Number) : older() ?? (k === 1 ? [1] : fail('The double bonds need their numbers.')); if (at.length !== k) fail('The numbers do not match di- or tri-.'); at.forEach((x) => raise(p, x, by)); };
    many(q[3], 1); many(q[4], 2); if (q[2] === 'a') fail('The name stops too early.');
    for (const h of hang) { const at = h.loc ?? (h.k === 1 || p.length === 1 ? Array(h.k).fill(1) : fail(`Say where the ${h.word ?? h.inner} groups sit.`)); if (at.length !== h.k) fail(`“${h.loc.join(',')}” gives ${h.loc.length} place${h.loc.length === 1 ? '' : 's'} for ${h.k} group${h.k === 1 ? '' : 's'}.`); for (const x of at) attach(spot(p, x), h); }
    return { p, rest: q[5], open: q[2] === '', older, plain: !q[3] && !q[4], unused: () => front && fail('The numbers in front of the chain belong to nothing.') };
  };
  const attach = (i, h) => {
    if (h.inner) { const r = parse(h.inner, true), z = /^(?:e?-?(\d+)-)?yl(idene)?$/.exec(r.rest); if (!z) fail(`“${h.inner}” is not a branch.`); const at = z[1] ? [Number(z[1])] : r.older() ?? [1]; r.unused(); if (at.length > 1) fail(`“${h.inner}” is not a branch.`); return tie(i, spot(r.p, at[0]), z[2] ? 2 : 1); }
    if (h.word === 'hydroxy') return tie(i, atom('O')); if (h.word === 'oxo') return tie(i, atom('O'), 2); if (h.word === 'chloro') return tie(i, atom('Cl'));
    if (h.word === 'carboxy') { const c = atom('C'); tie(i, c); tie(c, atom('O'), 2); return tie(c, atom('O')); } if (h.word === 'tert-butyl') { const c = atom('C'); tie(i, c); for (let k = 0; k < 3; k++) tie(c, atom('C')); return undefined; }
    if (h.word === 'ethenyl' || h.word === 'ethynyl') { const p = makeChain(2); raise(p, 1, h.word === 'ethenyl' ? 1 : 2); return tie(i, p[0]); }
    const p = makeChain(STEMS.indexOf(h.word.replace(/yl(idene)?$/, '')) + 1); return tie(i, p[0], h.word.endsWith('idene') ? 2 : 1);
  };
  try {
    const { p, rest, open, older, plain, unused } = parse(s, false); if (open) fail('The name stops too early: an ending such as -ane or -ol is missing.');
    const z = /^e?(?:-?([\d,]+)-)?(di|tri)?(ol|one|al|oic acid)$/.exec(rest); if (rest !== 'e' && !z) fail(`The ending “${rest || '…'}” is not one of -ane, -ene, -yne, -ol, -one, -al, -oic acid.`);
    if (z) { const k = count(z[2]), w = z[3], end = w === 'al' || w === 'oic acid', only = () => (plain && (p.length === 3 || p.length === 4) ? [2] : fail('Say where the C=O sits, as in pentan-2-one.')), at = end ? [1, p.length].slice(0, k) : z[1] ? z[1].split(',').map(Number) : older() ?? (k > 1 ? fail('The endings need their numbers.') : w === 'one' && p.length > 2 ? only() : [1]); if (at.length !== k) fail('The numbers do not match di- or tri- in the ending.'); if (w === 'one' && at.some((x) => x === 1 || x === p.length)) fail('An -one needs a carbon on both sides; at the end of a chain it is an -al.'); at.forEach((x) => { const i = spot(p, x); if (w !== 'ol') tie(i, atom('O'), 2); if (w === 'ol' || w === 'oic acid') tie(i, atom('O')); }); }
    unused();
    return { m, chain: p };
  } catch (e) { return { error: e.message }; }
}
/** The verdict of 1.5 on a typed name, compared with a target molecule. */
export function verdict(text, target, rule = 'new') {
  const r = fromName(text); if (r.error) return { kind: 'unread', why: r.error }; const over = overfull(r.m); if (over.length) return { kind: 'impossible', m: r.m, chain: r.chain, over, lines: lines(r.m, over[0]), el: r.m.atoms[over[0]].el };
  const pin = preferred(r.m, rule)?.text, mine = preferred(target, rule)?.text, tidy = text.trim().toLowerCase().replace(/[‐‑–−]/g, '-'); return { kind: same(r.m, target) ? (tidy === mine ? 'preferred' : 'same') : 'other', m: r.m, chain: r.chain, pin, mine };
}
/** Molecules to name in 1.5. */
export const TO_NAME = [
  { key: 'a', smiles: 'CCC(C)CCC', brief: 'an alkane' }, { key: 'b', smiles: 'CC(O)C(C)C', brief: 'an alcohol' }, { key: 'c', smiles: 'C=C(CC)CCC', brief: 'an alkene' }, { key: 'd', smiles: 'CC(=O)CC(O)C', brief: 'two groups' }, { key: 'e', smiles: 'CC(C)C(CC)C(C)CC', brief: 'three branches' },
].map((q) => { const m = read(q.smiles); return { ...q, m, formula: formula(m) }; });
