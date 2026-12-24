// Computation for ART 8.7 (shading), 8.8 (light and relief) and 8.9 (depth in pictures). No drawing here. Light is always a share of full light, never a screen code.
export const RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const { sin, cos, sqrt, hypot, PI } = Math;

/* ── 8.7: a matt board, a ball, a painted cheek ── */
/** Share of the full light on a surface whose normal makes an angle of t degrees with the direction to the light. */
export const lambert = (t) => (t >= 90 ? 0 : cos(t * RAD));
/** Oren–Nayar constants (qualitative model) for facet slopes with spread s degrees. */
export const roughness = (s) => { const q = (s * RAD) ** 2; return { A: 1 - (0.5 * q) / (q + 0.33), B: (0.45 * q) / (q + 0.09) }; };
/** Unit vector to a lamp: g degrees away from the viewer's direction (z), towards the clock direction a (degrees, clockwise from up). */
export const lampAt = (g, a) => [sin(g * RAD) * sin(a * RAD), sin(g * RAD) * cos(a * RAD), cos(g * RAD)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Light sent to a distant viewer at z by a surface of normal n under one distant lamp L; sigma = roughness in degrees. */
export function shade(n, L, sigma = 0) {
  const ci = dot(n, L); if (ci <= 0) return 0; if (!sigma) return ci;
  const { A, B } = roughness(sigma), cr = n[2], si = sqrt(Math.max(0, 1 - ci * ci)), sr = sqrt(Math.max(0, 1 - cr * cr)); if (si < 1e-9 || sr < 1e-9) return A * ci;
  const cphi = clamp((L[2] - ci * cr) / (si * sr), -1, 1), a = si, b = Math.min(si / Math.max(ci, 1e-9), sr / Math.max(cr, 1e-9)); // sin of the larger angle × tan of the smaller one
  return ci * (A + B * Math.max(0, cphi) * Math.max(a, sr) * b);
}
export const FILL = { from: 110, shine: 0.25, power: 60 };
/** The ball: main lamp L of strength 1, a second light of strength f: 'none', 'even' (the same everywhere) or 'far' (from the side opposite the lamp, 110° from the viewer). */
export function ballLight(n, { g, a, fill = 'none', f = 0, sigma = 0, gloss = false }) {
  const L = lampAt(g, a), main = shade(n, L, sigma), second = fill === 'even' ? f : fill === 'far' ? f * shade(n, lampAt(FILL.from, a + 180), sigma) : 0; let shine = 0;
  if (gloss && dot(n, L) > 0) { const h = [L[0], L[1], L[2] + 1], q = hypot(...h); shine = q > 1e-9 ? FILL.shine * Math.max(0, dot(n, h) / q) ** FILL.power : 0; }
  return { main, second, shine, sum: main + second + shine };
}
/** The cut through the ball along the direction of the lamp: x from −1 (away from the lamp) to 1. The extrema on the shadow side are looked for on this grid. */
export function ballCut(o, n = 800) {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const x = -cos((PI * i) / n), z = sqrt(Math.max(0, 1 - x * x)); return { x, ...ballLight([x * sin(o.a * RAD), x * cos(o.a * RAD), z], o) }; }), edge = o.g > 0 ? -cos(o.g * RAD) : -1;
  let top = 0, low = 0; pts.forEach((p, i) => { if (p.sum > pts[top].sum + 1e-12) top = i; }); for (let i = 1; i <= top; i++) if (pts[i].sum < pts[low].sum - 1e-9) low = i;
  let flat = 0; for (let i = 1; i <= top; i++) if (pts[i].sum <= pts[low].sum + 1e-9) flat = i;
  return { pts, edge, top: pts[top], low: pts[low], rim: pts[0], band: low > 0 && pts[0].sum > pts[low].sum + 0.002, lowTo: pts[flat].x };
}
/** Lit share of the visible disc for a distant lamp at g degrees. */
export const litShare = (g) => (1 + cos(g * RAD)) / 2;
/** The cheek as part of an oval column: half-width 1, depth q; x from −1 (edge) to 0 (facing us); lamp at l degrees towards +x. */
export const column = (x, q, l) => { const s = sqrt(1 - x * x); return Math.max(0, (q * x * sin(l * RAD) + s * cos(l * RAD)) / hypot(q * x, s)); };
/** Best strength A ≥ 0 and even light F ≥ 0 (least squares) for shape q and lamp l, with the remaining error (root mean square). */
export function fitCheek(xs, ys, q, l) {
  const m = xs.map((x) => column(x, q, l)), n = m.length; let sm = 0, sy = 0, mm = 0, my = 0; m.forEach((u, i) => { sm += u; sy += ys[i]; mm += u * u; my += u * ys[i]; });
  const rms = (A, F) => { let e = 0; m.forEach((u, i) => { e += (A * u + F - ys[i]) ** 2; }); return { A, F, rms: sqrt(e / n), m }; }, d = n * mm - sm * sm, A = d > 1e-12 ? (n * my - sm * sy) / d : -1, F = (sy - A * sm) / n;
  if (A >= 0 && F >= 0) return rms(A, F); const only = rms(0, sy / n); if (mm < 1e-12) return only; const zero = rms(my / mm, 0); return zero.rms < only.rms ? zero : only;
}
export const LAMPS = [-60, 120];
/** The lamp (whole degrees; `fine` refines it by a parabola) that fits best for one shape. */
export function bestLamp(xs, ys, q) { let best; for (let l = LAMPS[0]; l <= LAMPS[1]; l++) { const f = fitCheek(xs, ys, q, l); if (!best || f.rms < best.rms - 1e-12) best = { ...f, l }; }
  const [a, b, c] = [-1, 0, 1].map((k) => fitCheek(xs, ys, q, best.l + k).rms), bend = a - 2 * b + c; return { ...best, fine: best.l + (bend > 1e-12 ? clamp((a - c) / (2 * bend), -0.5, 0.5) : 0) }; }
export function line(xs, ys) { const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let u = 0, w = 0; xs.forEach((x, i) => { u += (x - mx) * (ys[i] - my); w += (x - mx) ** 2; }); const k = u / w; let e = 0; xs.forEach((x, i) => { e += (my + k * (x - mx) - ys[i]) ** 2; }); return { k, at: my - k * mx, rms: sqrt(e / n) }; }
/** Half-width of the face in the download, in pixels, and the column taken as facing us: read off the picture by us. */
export const FACE = { centre: 1240, half: 360, mm: 0.159 };

/* ── 8.8: relief under a lamp ── */
export const TILE = 1.5, TILT = 50; // half-size of a tile (disc radius 1); lamp 50° away from the viewer
const PEAK = 8 / (3 * sqrt(3)); // the largest slope of (1 − r²)² is 8/(3√3)
/** Height of a round bump whose steepest slope is s (a dent for s < 0). */
export const relief = (r, s) => (r >= 1 ? 0 : (s / PEAK) * (1 - r * r) ** 2);
/** Picture of one bump (sign 1) or dent (sign −1), n × n, seen from straight above. The lamp stands towards the top edge (from = 1) or the bottom edge (from = −1). Cast shadows are followed column by column. */
export function tile(sign, s, from = 1, n = 96) {
  const out = new Float32Array(n * n), T = Math.tan(TILT * RAD), Ly = from * sin(TILT * RAD), Lz = cos(TILT * RAD), step = (2 * TILE) / n;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * step - TILE; let wall = -Infinity;
    for (let k = 0; k < n; k++) { const j = from > 0 ? k : n - 1 - k, y = TILE - (j + 0.5) * step, r = hypot(x, y), z = relief(r, sign * s), way = k * step, h = z + way / T; // a ray to the lamp climbs 1/T per unit
      const q = r < 1 ? (-4 * sign * s * (1 - r * r)) / PEAK : 0, zy = q * y, zx = q * x, light = (-zy * Ly + Lz) / hypot(1, zx, zy);
      out[j * n + i] = light <= 0 || wall > h + 1e-9 ? 0 : light; if (h > wall) wall = h; }
  }
  return out;
}
/** Steepest relief without any shadow for this lamp. */
export const NOSHADOW = 1 / Math.tan(TILT * RAD);
export const largest = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
/** Angles in degrees, clockwise from up; result in (−180, 180]. */
export const wrap = (a) => { const b = ((a % 360) + 360) % 360; return b > 180 ? b - 360 : b; };
export const apart = (a, b) => Math.abs(wrap(a - b));
const unit = (a) => [sin(a * RAD), cos(a * RAD)];
/** Test with 16 directions: answers +1 (bump) or −1 (dent) for a disc whose bright side points to 22.5·i degrees. */
export const DIRS = Array.from({ length: 16 }, (_, i) => i * 22.5);
export function tally(answers) { let x = 0, y = 0; answers.forEach((a, i) => { const [p, q] = unit(DIRS[i]); x += a * p; y += a * q; }); const length = hypot(x, y); return { x, y, length, angle: length > 1e-9 ? wrap(Math.atan2(x, y) / RAD) : null, agree: answers.filter((a, i) => a * (x * unit(DIRS[i])[0] + y * unit(DIRS[i])[1]) > 1e-9).length }; }
let table;
/** Exact chance that 16 coin-toss answers give a sum at least this long. Opposite discs join in pairs (−2, 0, 0, 2), so 4⁸ cases reduce to 3⁸. */
export function chance(length) {
  if (!table) { table = []; const go = (i, x, y, w) => { if (i === 8) { table.push([hypot(x, y), w]); return; } const [p, q] = unit(DIRS[i]); go(i + 1, x - 2 * p, y - 2 * q, w / 4); go(i + 1, x, y, w / 2); go(i + 1, x + 2 * p, y + 2 * q, w / 4); }; go(0, 0, 0, 1); }
  let s = 0; for (const [l, w] of table) if (l >= length - 1e-9) s += w; return Math.min(1, s);
}
/** A made-up observer: habit points to `habit`; the farther the bright side lies from the border line, the surer the answer. */
export const observer = (rand, habit = -20, sure = 3) => DIRS.map((d) => (rand() < 1 / (1 + Math.exp(-2 * sure * cos((d - habit) * RAD))) ? 1 : -1));
/** Vector-sum model of Morgenstern, Murray and Harris: habit (prior) weighted by r against a visible cue of weight 1. No direction when the sum vanishes. */
export function heard(prior, cue, r) { const [a, b] = unit(prior), [c, d] = unit(cue), x = r * a + c, y = r * b + d, length = hypot(x, y); return { x, y, length, angle: length < 1e-9 ? null : Math.atan2(x, y) / RAD }; }
export const MEASURED = { strong: { r: 0.13, e: 0.04 }, weak: { r: 1.1, e: 0.14 } };

/* ── 8.9: distances from two eyes and from a picture ── */
export const ARCSEC = RAD / 3600, ARCMIN = RAD / 60;
/** Relative disparity (radians, small angles) of points at D and D + d metres for a base b in metres. */
export const disparity = (D, d, b) => b / D - b / (D + d);
/** Smallest visible step beyond D for threshold w (radians): exact, and by the square law. Infinite beyond b/w. */
export const smallestStep = (D, b, w) => (D * w >= b ? Infinity : (D * D * w) / (b - D * w)), squareLaw = (D, b, w) => (D * D * w) / b, reach = (b, w) => b / w;
export const EYE = 1.6, HEIGHT = 2.2, WIDE = 0.45, F = 1; // eye height, post height and width (m); picture plane at 1 m
/** Perspective of a point (x across, y above the floor, Z ahead) for an eye moved sideways by e metres; picture at distance V when flat. */
export const project = (x, y, Z, e = 0) => [((x - e) * F) / Z, ((y - EYE) * F) / Z];
/** Visual angle (degrees) under which a tile of side a on the floor, centred ahead at floor distance D, is seen: across and in depth. */
export const tileAngles = (D, a = 0.5) => ({ below: Math.atan(EYE / D) / RAD, across: (2 * Math.atan(a / 2 / hypot(D, EYE))) / RAD, deep: (Math.atan(EYE / (D - a / 2)) - Math.atan(EYE / (D + a / 2))) / RAD });
/** Assumptions of the voting model in 8.9 (our choices, not measured): two eyes 65 mm and 10″; a head movement of 10 cm and 1′; focus 0.3 dioptre; perspective uncertain by half the depth it shows. */
export const VOTE = { base: 0.065, eyes: 10 * ARCSEC, move: 0.1, head: ARCMIN, focus: 0.3, picture: 0.5 };
/** Shares of the vote on the depth X between two things in a picture hanging at V metres. Each cue votes with 1/variance; the flat cues say 0 with an error that grows as V². */
export function votes(V, X, on) {
  const sd = { picture: VOTE.picture * X, eyes: (V * V * VOTE.eyes) / VOTE.base, head: (V * V * VOTE.head) / VOTE.move, focus: VOTE.focus * V * V }, w = { picture: 1 / sd.picture ** 2 }; let flat = 0;
  for (const k of ['eyes', 'head', 'focus']) { w[k] = on[k] ? 1 / sd[k] ** 2 : 0; flat += w[k]; } const all = flat + w.picture, share = Object.fromEntries(Object.entries(w).map(([k, x]) => [k, x / all]));
  return { sd, share, depth: share.picture * X, clash: flat ? X / sqrt(sd.picture ** 2 + 1 / flat) : 0, even: flat ? V * sqrt(sqrt(flat) * sd.picture) : 0 };
}
