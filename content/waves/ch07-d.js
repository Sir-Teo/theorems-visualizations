// Vibrations, waves & optics, chapter 7, part d: lessons 7.12–7.15 (zone plate, Poisson–Arago spot, straight edge, Gaussian beams).
import { zoneViz, spotViz, edgeViz, beamViz } from './ch07d.viz.js';

const CREW = 'https://archive.org/download/wavetheoryofligh00crewrich/wavetheoryofligh00crewrich_djvu.txt', FRESNEL = 'https://archive.org/download/bub_gb_3QgAAAAAMAAJ/bub_gb_3QgAAAAAMAAJ_djvu.txt', RAYLEIGH = 'https://archive.org/download/scientificpapers03rayliala/scientificpapers03rayliala_djvu.txt', BYU = 'https://optics.byu.edu/docs/opticsbook.pdf';

export default {
  collection: 'waves', chapter: 7,
  items: [
    {
      num: '7.12', kind: 'Method', name: 'Fresnel zones and the zone plate',
      deps: ['waves-7.1', 'waves-7.3'], see: ['waves-5.6', 'waves-5.15', 'waves-7.13'], tags: ['diffraction', 'zones', 'lenses'],
      credit: 'Fresnel, note to the prize memoir of 1818; plate published by Soret, 1875',
      refs: ['Fresnel, Œuvres complètes I (1866), pp. 365–371', 'Rayleigh 1888, Wave Theory of Light (Scientific Papers III, pp. 74–78)', 'Crew 1900, The Wave Theory of Light (preface, on the name)', 'Hecht ch. 10 (syllabus guide; not read for this page)'],
      links: { fresnel: FRESNEL, rayleigh: RAYLEIGH, memoirs: CREW },
      statement: String.raw`A plane wave of wavelength $\lambda$ meets a screen with a round opening. A point $P$ lies on the axis at distance $L$. Cut the opening into rings, the **Fresnel zones**, so that the way to $P$ grows by $\lambda/2$ from one ring to the next. Their outer radii are
$$r_n^2=n\lambda L+\tfrac14n^2\lambda^2.$$
For small angles $r_n\approx\sqrt{n\lambda L}$: all zones have the same area and send equally strong light, but neighbours are half a wave apart. An opening of $N$ zones then gives on the axis
$$I=4\sin^2\!\frac{\pi N}{2}\;I_0,$$
where $I_0$ is the free light: 4 for odd $N$, 0 for even $N$. A **zone plate** shuts every second zone. With $n$ open zones
$$I=4n^2I_0\quad\text{at}\quad f=\frac{r_1^2}{\lambda}.$$`,
      idea: String.raw`Inside one zone the wavelets turn through half a circle, so their arrows form a half circle of diameter 2, in units of the free amplitude. The next zone bends back the other way. Two zones cancel, three leave one over.

Without a screen each zone is a little weaker than the one before. It is cancelled by the halves of its two neighbours. Only half of the first zone survives: amplitude 1, a quarter of the brightness of the first zone alone.

A zone plate removes the arrows that pull back. The rest add up in line. Rayleigh pointed out that it is better still to turn those zones by half a wave than to stop them: twice the amplitude, four times the light.

For a source at distance $g$ and a point at $b$, put $L=gb/(g+b)$. The zones belong to the point and the colour, not to the hole: move the point and they no longer fit.`,
      caption: String.raw`**Add up the rings:** set the opening to 1, 2, 3, 4 zones and watch the arrow: 2, 0, 2, 0. Go up to 20 zones, all open: darkness. Now leave only the odd ones open: half the light is stopped, and the point gets 400 times the free light. The even ones alone do as well. Turned by half a wave they help: 1,600 times. Tap a ring to open or shut it, or pick it by number under “my own choice”. **Move the screen:** Fresnel’s hole. Bring the screen from 2,620 mm to 987 mm: one more zone fits in, and the bright middle turns black, with light all round it. **The plate as a lens:** bright spots stand at f, f/3 and f/5, none at f/2. Go from blue to red and the focus moves nearer. Then let the even rings pass: the focus is gone.`,
      scope: String.raw`All of this holds on the axis; beside it lie rings. The brightness formulas are for small angles and one pure colour. In “no screen at all” the 6% loss from zone to zone is our choice, only to show how the arrows wind in.

Fresnel used a source 4 m away, red light of 638 nm and a hole of 1.005 mm radius. The middle should be black at 987 mm; we get the same. Fresnel reports a spot like ink there, fully black only for the first few orders, since the light was not pure. The bright place at 2,620 mm is our calculation, not a report.

A zone plate is a poor lens. Of the light that falls on one with many rings, half is stopped, a quarter goes straight on, and $1/\pi^2$ = 10.1% goes to the main focus; as much spreads as if from a point in front of the plate. The focus lies at 1.22 m for 450 nm and at 0.85 m for 650 nm, if it is 1 m for 550 nm.

Rayleigh spoke of Huygens’s zones; Crew (1900), after Schuster, found that name unfair to Fresnel. Rayleigh cites Soret’s paper of 1875 for the plate; we have not read it.`,
      viz: zoneViz,
    },
    {
      num: '7.13', kind: 'Paradox', name: 'Poisson–Arago spot',
      deps: ['waves-7.12'], see: ['waves-7.11', 'waves-6.14', 'waves-6.17'], tags: ['diffraction', 'shadow', 'history'],
      credit: 'Predicted by Poisson from Fresnel’s integrals, seen by Arago, 1818–19; seen earlier by Delisle (after Rayleigh)',
      refs: ['Fresnel, Œuvres complètes I (1866), with Arago’s report of 1819', 'Rayleigh 1888, Wave Theory of Light (Scientific Papers III)', 'Reisinger et al. 2017, On the relative intensity of Poisson’s spot', 'Peatross & Ware, Physics of Light and Optics, pp. 263–266', 'Hecht ch. 10 (syllabus guide; not read for this page)'],
      links: { fresnel: FRESNEL, rayleigh: RAYLEIGH, edges: 'https://publikationen.bibliothek.kit.edu/1000069033/4232468', textbook: BYU },
      statement: String.raw`Light of wavelength $\lambda$ from a small source falls straight on an opaque round disc of radius $R$. The source is at distance $g$ in front of it, a screen at $b$ behind it. The middle of the shadow is **as bright as if the disc were not there**, for every $R$, $b$ and colour, as long as

- $R$ is small against $g$ and $b$,
- the edge is a circle, true to a small part of the first zone outside it,
- the source is small enough.

Put $L=gb/(g+b)$. That zone has the width
$$w=\sqrt{R^2+\lambda L}-R.$$
Near the middle, $r$ away from it, the brightness is
$$I\approx I_0\,J_0^2\!\left(\frac{2\pi Rr}{\lambda b}\right),$$
so the first dark ring lies at $r=0.383\,\lambda b/R$. $J_0$ is a Bessel function.`,
      idea: String.raw`Count zones from the edge of the disc outwards (7.12). The first free zone now plays the part of the central one: half of it is left over, the rest cancels. It has the same area as the central one, so the light is the same.

There is a second way to see it. For small angles, what reaches the middle can be written as a sum of arrows, one for each part of the edge. All parts of a circle are equally far from the middle, so all arrows agree. An uneven edge turns them against each other. For regular teeth of full height $s$ the brightness falls as
$$\cos^2\!\frac{\pi Rs}{\lambda L},$$
nearly $\cos^2(\pi s/2w)$ when $w\ll R$. A wide source is many small sources; each has its spot in another place, and they blur.

A paradox it is only for one who thinks in rays: the darkest place by rays is as bright as the open field.`,
      caption: String.raw`**A perfect disc:** change the radius, the distance and the colour. The rings change, the middle stays at 1.00. A smaller disc or a longer way gives a larger spot. **Spoil the edge or the source:** raise the teeth from 0.05 mm to 0.16 mm: the arrows fold up and the spot is gone, though the disc still looks nearly round. At 0.32 mm it is back: now the ways past the tips and past the gaps differ by a whole wave. Choose the uneven edge at the same height: no spot. The oval at 0.23 mm leaves a web of light with a dark middle. Now set the fault to 0 and widen the source to 0.5 mm: the spot blurs to a dim glow of 25%. At 1 mm 15% is left. **How exact is it?** Move the point close to the disc. Beyond 10 radii all three theories say 1 within 1%; nearer they part, and the simple claim fails.`,
      scope: String.raw`Scalar waves of one colour. In the first two modes the source stands 1 m in front of the disc and small angles are assumed; in the second the disc has 1 mm radius, the screen is 1 m behind it, and the light has 633 nm. The spot is as bright as the free light but tiny, about 0.24 mm in radius there. The third mode has a plane wave and a perfect disc. A bare sum of zones gives 1 at all distances, as some textbooks say. Kirchhoff’s formula gives $\frac14(1+\cos\alpha)^2$, the first formula of Rayleigh and Sommerfeld $\cos^2\alpha$, with $\alpha$ the angle in the picture. Both rest on assumed values at the disc.

The rule for teeth agrees with Reisinger’s for a rectangular profile and small $s$. Fresnel asked for small slant and for very good edges; Arago’s disc of 2 mm was fixed with wax to glass.

What the sources say: Arago’s report of 1819 calls it a “singular” result that Poisson, one of the five judges, had drawn from Fresnel’s integrals, and says that a test confirmed it. In the texts read here nobody of that time says that Poisson mocked the theory. Rayleigh (1888) wrote of an objection and a reductio ad absurdum, and many books repeat it. Rayleigh also says that Delisle had seen the spot early in the 18th century.`,
      viz: spotViz,
    },
    {
      num: '7.14', kind: 'Method', name: 'Fresnel edge diffraction and the Cornu spiral',
      deps: ['waves-7.12'], see: ['waves-7.3', 'waves-7.5', 'waves-6.17'], tags: ['diffraction', 'measurement', 'curves'],
      credit: 'Fresnel, 1818; curve drawn for light by Cornu, 1874',
      refs: ['Fresnel’s prize memoir, in Crew 1900, pp. 123–130', 'Cornu 1874, Méthode nouvelle pour la discussion des problèmes de diffraction', 'Levien 2008, The Euler spiral: a mathematical history', 'Mielenz, Optical diffraction in close proximity to plane apertures II (NIST)', 'Hecht ch. 10 (syllabus guide; not read for this page)'],
      links: { memoir: CREW, cornu: 'https://archive.org/download/journaldephysiq03physgoog/journaldephysiq03physgoog_djvu.txt', history: 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-111.pdf', exact: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4844525/' },
      statement: String.raw`A long straight edge stands at distance $g$ from a narrow source and $b$ in front of a screen. Let $x$ be the distance on the screen from the edge of the shadow by rays, positive in the light, and
$$v=x\sqrt{\frac{2g}{\lambda b(g+b)}}.$$
Draw the curve with the coordinates
$$\begin{aligned}C(v)&=\int_0^v\cos\tfrac{\pi t^2}{2}\,dt,\\S(v)&=\int_0^v\sin\tfrac{\pi t^2}{2}\,dt.\end{aligned}$$
It winds into two eyes at $\pm(\frac12,\frac12)$. For small angles the brightness is **half the squared chord** from the point $v$ to the far eye:
$$\frac{I}{I_0}=\tfrac12\Bigl[\bigl(C+\tfrac12\bigr)^2+\bigl(S+\tfrac12\bigr)^2\Bigr].$$
At the edge of the shadow it is exactly $\frac14$.`,
      idea: String.raw`Cut the free half of the wave into strips along the edge. Each strip sends an arrow; the phase grows with the square of the distance. Laid end to end the arrows make the spiral: $v$ is the length along it, its direction turns as $\pi v^2/2$, and its curvature is $\pi v$.

Far in the shadow only the last turns round one eye are open. The chord shrinks smoothly: no bands there. In the light the end of the chord runs round the other eye, so the brightness swings about 1. It first rises to 1.370 at $v=1.217$ and falls to 0.778 at $v=1.873$. No minimum is black.

A slit has two edges. Its open piece of the spiral has a fixed length and slides along the curve. If it is short, the piece is nearly a circular arc and the far-field law of the slit returns.`,
      caption: String.raw`**One edge:** drag the gold point, or use the slider, from the shadow into the light. Read the chord on the spiral and check half its square against the chart. The strip above it shows the bands. **Two edges:** move the short piece along the curve; where it closes to a ring, the screen is nearly dark. Then widen the slit: at 2 the dashed far-field law already misses, so we drop it beyond, and at 8 each side begins to resemble a lone edge, with ripples from the other edge on top. **Fresnel’s measurements:** the dark bands do not run along straight rays, as the dashed line shows; their paths are hyperbolas. Switch to the older idea of a ray turned at the edge: its bands lie too far out. Try other wavelengths: no colour saves it.`,
      scope: String.raw`Small angles, a scalar wave, one colour, a narrow source and a thin black edge. Close behind a real metal edge polarisation counts. The exact solution for a half plane, computed for this atlas, gives a first peak of 1.397 or 1.344 at 50 wavelengths, for the two directions of the electric field, against 1.370 here.

The 30 bands are six of the 25 set-ups of the prize memoir, as printed by Crew. The wavelength, 638 nm, was not fitted to them: Fresnel had it from slits. The integrals then miss by 0.013 mm (root mean square), 0.045 mm at most, at places up to 7.6 mm. On average the bands lie 0.006 mm inside the computed ones: a small steady shift that we leave as it is. The older idea takes a direct ray and one turned at the edge that loses half a wave; it misses by 0.106 mm, and by 0.054 mm even at its own best colour.

Fresnel printed a table of the integrals, not the curve. Cornu drew it in 1874. As a curve it is older: James Bernoulli met it in 1694 and Euler in 1744. The distance of the chord is what counts, not the length along the spiral.`,
      viz: edgeViz,
    },
    {
      num: '7.15', kind: 'Model', name: 'Gaussian beams',
      deps: ['waves-7.4', 'waves-2.10'], see: ['waves-5.17', 'waves-7.6', 'waves-7.12'], tags: ['beams', 'lasers', 'diffraction'],
      credit: 'Boyd & Gordon, 1961 (modes between concave mirrors)',
      refs: ['Boyd & Gordon 1961, Confocal multimode resonator, section IV', 'Peatross & Ware, Physics of Light and Optics, pp. 293–294', 'Hecht ch. 13 (syllabus guide; not read for this page)'],
      links: { resonator: 'https://archive.org/download/bstj40-2-489/bstj40-2-489_djvu.txt', textbook: BYU },
      statement: String.raw`A beam has at its narrowest place, the **waist**, a flat wave front and the brightness $I=I_0\,e^{-2r^2/w_0^2}$, with $r$ the distance from the axis. The radius $w$ is where the brightness has fallen to $e^{-2}$ = 13.5% of that on the axis. For small angles the beam keeps this shape and widens as
$$w(z)=w_0\sqrt{1+\frac{z^2}{z_R^2}},\qquad z_R=\frac{\pi w_0^2}{\lambda}.$$
$z_R$ is the **Rayleigh range**. Far away the edge $r=w$ runs along a cone with the half angle
$$\theta=\frac{\lambda}{\pi w_0}.$$
The axis has the brightness $I_0/(1+z^2/z_R^2)$, and the wave fronts have the radius $z+z_R^2/z$. $\lambda$ is the wavelength in the medium.`,
      idea: String.raw`Far away the pattern is the Fourier transform of the waist (7.4). The transform of a Gaussian is a Gaussian, so there are no rings and the shape stays.

A narrow waist needs a wide spread of directions, as a short pulse needs a wide band (2.10). Here
$$w_0\,\theta=\frac{\lambda}{\pi}.$$
Measured by the mean squares of place and direction, no beam has a smaller product. Half the waist means twice the angle and a quarter of the Rayleigh range.

At $z_R$ the area has doubled and the axis is half as bright, so the beam is not parallel up to there.

A hole with a sharp edge brings the zones back. On the axis behind a centred hole of radius $a$ the brightness against the whole beam is
$$\begin{aligned}1-2e^{-a^2/w^2}\cos\pi N+e^{-2a^2/w^2},\end{aligned}$$
with $N$ zones in the hole. Without the Gaussian fall this would be the $4\sin^2$ law of 7.12.`,
      caption: String.raw`**Squeeze the waist:** make the waist narrower and watch the cone open; at 30 µm the light is spread out within a few millimetres. Move the cut away from the waist: the profile gets low and wide but stays a bell. **Cut it with a hole:** the hole as wide as the beam passes 86.5%, and rings appear. Widen it to 1.58 radii: it passes 99.3%, the rings are too weak to matter, yet just behind the hole the axis still swings by about 17%. Move along the zones to see it. **A waist as small as a wave:** from 3 wavelengths down to a quarter. The formula’s angle grows to 73°, while the exact far field reaches only 56°.`,
      scope: String.raw`The formulas are for small angles. At a waist of one wavelength they give 18.2° and the exact scalar far field 18.1°; at half a wavelength 36.5° and 34.8°. For such waists polarisation matters too, and part of the assumed field at the waist does not travel at all; the picture shows only the part that does, each column scaled to its own axis.

Say which width is meant. Here it is the radius at 13.5% of the brightness; the full width at half brightness is $1.177\,w$. Real beams have a larger product, often written $M^2\lambda/\pi$ with $M^2\ge1$.

The hole is centred where the wave front is flat, and is cut out sharply. In the side view and in the far pattern faint light is raised so that it can be seen. The far pattern is computed out to 10.2 half angles, and the brightest ring is sought within that. For small holes the picture shows a wider field, so that this ring stays in it.

Boyd and Gordon found these beams between two concave mirrors, with the smallest spot in the middle. They give the width between the points of half brightness. A laser pointer with $w_0$ = 0.5 mm at 650 nm has a radius of 41 mm after 100 m, by the formula.`,
      viz: beamViz,
    },
  ],
};
