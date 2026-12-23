// Models for GEOG 9.1, 9.2 and 9.11. No drawing here.

/* ── 9.1: Thünen's own formulas (text of 1842). Distance in German miles, money in gold taler, rye in Berlin Scheffel. ── */
export const TOWN_PRICE = 1.5;
/** Worth of one Scheffel of rye on a farm x miles out, when a taler (after any tax) is paid in the town. The horses eat part of the load. */
export const farmPrice = (x, a = TOWN_PRICE) => ((12000 - 150 * x) * a - 136.92 * x) / (12000 + 65.88 * x);
/** Distance at which the farm price has fallen to b. */
export const distanceAt = (b, a = TOWN_PRICE) => (12000 * (a - b)) / (150 * a + 136.92 + 65.88 * b);
/** Rent = grain · price − cost for 100,000 square rods. y is the yield in grains under ley farming; the same soil gives 0.84 y under three fields. */
export const ley = (y) => ({ grain: 1168 + 271 * (y - 8), cost: 641 + 53 * (y - 8) });
export const threeField = (y) => ({ grain: 928 + 181 * (0.84 * y - 8), cost: 368 + 32 * (0.84 * y - 8) });
export const rentOf = (s, p) => s.grain * p - s.cost;
/** Ring limits in miles: ley farming from 0 to `ley`, three fields from `ley` to `edge`. Zero means the ring is absent. */
export function grainRings(y, a = TOWN_PRICE) {
  const K = ley(y), D = threeField(y), swap = (K.cost - D.cost) / (K.grain - D.grain), end = D.cost / D.grain;
  const edge = Math.max(0, distanceAt(end, a)); return { ley: Math.min(edge, Math.max(0, distanceAt(swap, a))), edge, swap, end };
}
/** Part of the untaxed fields of the same soil that is still tilled under a tax. */
export const areaLeft = (y, tax) => (grainRings(y, TOWN_PRICE - tax).edge / grainRings(y).edge) ** 2;
/** Revenue of a tax per Scheffel, on his scale: the tilled area at a yield of 10 without tax counts as 1000. One unit for all soils. */
export const taxedArea = (y, tax) => 1000 * (grainRings(y, TOWN_PRICE - tax).edge / grainRings(10).edge) ** 2;
export const revenue = (y, tax) => tax * taxedArea(y, tax);
/** Best tax by golden-section search (the curve has one hump). */
export function bestTax(y) { let a = 0, b = TOWN_PRICE - grainRings(y).end; const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 60; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (revenue(y, c) > revenue(y, d)) b = d; else a = c; } return (a + b) / 2; }
/** Cart miles that cost as much as the cheapest way from (x, y) to the town at 0, when a line along the x axis charges k of cart freight. */
export function cartMiles(x, y, k) {
  const X = Math.abs(x), Y = Math.abs(y), c = Math.sqrt(1 - k * k), direct = Math.hypot(X, Y);
  if (k >= 1 || (Y * k) / c >= X) return { miles: direct, joins: null }; // the best joining point would lie beyond the town
  return { miles: k * X + c * Y, joins: Math.sign(x) * (X - (Y * k) / c) };
}
/** Outline of all places within R cart miles: the circle joined to the two points R/k on the line. */
export function reach(R, k, n = 48) {
  const t = Math.acos(Math.min(1, k)), top = Array.from({ length: n + 1 }, (_, i) => { const q = t + ((Math.PI - 2 * t) * i) / n; return [R * Math.cos(q), R * Math.sin(q)]; });
  return [[R / k, 0], ...top, [-R / k, 0], ...top.slice().reverse().map(([a, b]) => [a, -b])];
}
/** Area of that outline divided by the area of the circle alone. */
export const reachGain = (k) => { const t = Math.acos(Math.min(1, k)); return (2 * Math.tan(t) + Math.PI - 2 * t) / Math.PI; };

/** Winner among straight bids a − k·x, and nobody where all are at or below `floor`. Returns [{ from, to, who }]. */
export function zones(bids, floor = 0, far = 1e4) {
  const cuts = [0, far]; const put = (x) => { if (x > 1e-9 && x < far) cuts.push(x); };
  bids.forEach((p, i) => { if (p.k > 0) put((p.a - floor) / p.k); bids.slice(i + 1).forEach((q) => { if (p.k !== q.k) put((p.a - q.a) / (p.k - q.k)); }); });
  cuts.sort((a, b) => a - b); const out = [];
  for (let i = 1; i < cuts.length; i++) { const x = (cuts[i] + cuts[i - 1]) / 2; let who = -1, top = floor; bids.forEach((p, j) => { const r = p.a - p.k * x; if (r > top + 1e-12) { top = r; who = j; } }); const last = out[out.length - 1]; if (last && last.who === who) last.to = cuts[i]; else if (cuts[i] - cuts[i - 1] > 1e-9) out.push({ from: cuts[i - 1], to: cuts[i], who }); }
  return out;
}

/* ── 9.2: the three-corner problem. A = [[x, y], …], w = weights. ── */
const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const haul = (A, w, p) => A.reduce((s, a, i) => s + w[i] * gap(a, p), 0);
/** Sum of the pulls at p from every place that is not at p itself, and the weight lying at p. */
export function pull(A, w, p) { let x = 0, y = 0, here = 0; A.forEach((a, i) => { const d = gap(a, p); if (d < 1e-9) here += w[i]; else { x += (w[i] * (a[0] - p[0])) / d; y += (w[i] * (a[1] - p[1])) / d; } }); return { x, y, size: Math.hypot(x, y), here }; }
/** Corner test: the corner is the best place exactly when the others together pull no harder than its own weight. */
export const holds = (A, w, j) => { const r = pull(A, w, A[j]); return r.size <= r.here + 1e-12; };
export const winner = (A, w) => A.findIndex((_, j) => holds(A, w, j));
const angle = (a, b, c) => Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c))));
/** Least-cost point of three places. Inside, it is the point that circles through the corners construct (Torricelli for equal weights; Launhardt 1882 and Pick 1909 for unequal ones), here in barycentric form: side · weight / sin(corner angle + opposite angle of the weight triangle). */
export function leastCost(A, w) {
  const corner = winner(A, w); if (corner >= 0) return { p: A[corner].slice(), corner };
  const s = [gap(A[1], A[2]), gap(A[0], A[2]), gap(A[0], A[1])], b = s.map((x, i) => (x * w[i]) / Math.sin(angle(x, s[(i + 1) % 3], s[(i + 2) % 3]) + angle(w[i], w[(i + 1) % 3], w[(i + 2) % 3]))), t = b[0] + b[1] + b[2];
  return { p: [0, 1].map((k) => (b[0] * A[0][k] + b[1] * A[1][k] + b[2] * A[2][k]) / t), corner: -1 };
}
/** One Weiszfeld step. At one of the places the plain rule is stuck; with `careful` it steps off along the pull if the corner test fails. */
export function step(A, w, p, careful) {
  let x = 0, y = 0, L = 0; A.forEach((a, i) => { const d = gap(a, p); if (d < 1e-9) return; x += (w[i] * a[0]) / d; y += (w[i] * a[1]) / d; L += w[i] / d; });
  const r = pull(A, w, p); if (!r.here) return [x / L, y / L];
  if (!careful || r.size <= r.here + 1e-12) return p.slice();
  const t = (r.size - r.here) / (L * r.size); return [p[0] + t * r.x, p[1] + t * r.y];
}
export function walk(A, w, start, n, careful) {
  const out = [start.slice()], j = careful ? winner(A, w) : -1; if (j >= 0) { out.push(A[j].slice()); return out; }
  for (let i = 0; i < n; i++) out.push(step(A, w, out[i], careful)); return out;
}
/** Kuhn's six places, drawn at 20 km per unit around (50, 35). The least-cost point is the middle. */
export const KUHN = [[-2, 0], [-1, 0], [1, 0], [2, 0], [0, 1], [0, -1]].map(([x, y]) => [50 + 20 * x, 35 + 20 * y]);
/** Start on the axis that the rule sends exactly onto (1, 0): bisection on the first step. */
export const badStart = (() => { let a = 1.5, b = 1.7; const f = (x) => step(KUHN, [1, 1, 1, 1, 1, 1], [50 + 20 * x, 35], false)[0] - 70; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; })();

/* ── 9.11 ── */
/** Two groups with fixed lots: n households, lot s (m²), commuting cost t (per km and year). `inner` is the group placed inside. Edge rent = farm rent. */
export function twoGroups(groups, farm, inner) {
  const i = groups[inner], o = groups[1 - inner], x1 = Math.sqrt((i.n * i.s) / 1e6 / Math.PI), x2 = Math.sqrt(x1 * x1 + (o.n * o.s) / 1e6 / Math.PI), ko = o.t / o.s, ki = i.t / i.s, at = farm + ko * (x2 - x1);
  const bid = (g, x) => (g === inner ? at + ki * (x1 - x) : farm + ko * (x2 - x)); return { x1, x2, at, bid, centre: Math.max(bid(0, 0), bid(1, 0)) };
}
/** Straight-line fit of ln D on ring radius, every ring counting alike. rings = densities of 2 km rings from the centre. */
export function fitDecay(rings, from, to) {
  const P = rings.map((d, i) => [2 * i + 1, Math.log(d)]).filter(([r]) => r > from && r < to), n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
  let a = 0, b = 0, c = 0; for (const [x, y] of P) { a += (x - mx) ** 2; b += (x - mx) * (y - my); c += (y - my) ** 2; } const m = b / a, r2 = (b * b) / (a * c); let worst = [0, 0]; for (const [x, y] of P) { const e = y - my - m * (x - mx); if (Math.abs(e) > Math.abs(worst[1])) worst = [x, e]; }
  return { b: -m, D0: Math.exp(my - m * mx), r2, n, worst };
}
/** Clark's published Chicago curves, per square mile and mile, turned into km. */
export const CLARK = [[1900, 110000, 0.45, 7.5], [1940, 120000, 0.3, 17]].map(([year, a, b, R]) => ({ year, a: a / 2.589988, b: b / 1.609344, R: R * 1.609344 }));
/** Invented bidders for the bent city: bid at the centre and loss per km. */
export const BIDDERS = [{ name: 'offices', a: 100, k: 24 }, { name: 'shops', a: 64, k: 9 }, { name: 'homes', a: 40, k: 2 }]; export const FARM = 8;
/** Highest bidder at (x, y). `extra` is none, ring (road of radius d) or twin (second centre at (d, 0)); q is its pull as a share of the main centre. */
export function bids(x, y, extra, d, q, cost = 1) { const r = Math.hypot(x, y), e = extra === 'ring' ? Math.abs(r - d) : extra === 'twin' ? Math.hypot(x - d, y) : Infinity; return BIDDERS.map((b) => Math.max(b.a - cost * b.k * r, extra === 'none' ? -Infinity : q * b.a - cost * b.k * e)); }
export function takes(x, y, extra, d, q, cost = 1) {
  const r = Math.sqrt(x * x + y * y), e = extra === 'ring' ? Math.abs(r - d) : extra === 'twin' ? Math.sqrt((x - d) * (x - d) + y * y) : Infinity; let w = -1, top = FARM;
  for (let i = 0; i < BIDDERS.length; i++) { const b = BIDDERS[i], here = b.a - cost * b.k * r, there = q * b.a - cost * b.k * e, best = here > there ? here : there; if (best > top) { top = best; w = i; } } return w;
}
