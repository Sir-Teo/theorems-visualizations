// Geology & Geophysics, chapter 8, part b: 8.4, 8.5 and 8.6. Views in ch08b.viz.js, models in ch08b.model.shared.js, data in ch08b.data.shared.js.
import { innerViz, pressViz, inertiaViz } from './ch08b.viz.js';

const LEHMANN = 'https://courses.seas.harvard.edu/climate/eli/Courses/EPS281r/Sources/Inner-Core/Lehmann-1988-EOS.pdf', ARCHIVE = 'https://courses.seas.harvard.edu/climate/eli/Courses/EPS281r/Sources/Inner-Core/Hjortenberg-2009-on-Lehmann\'s-work.pdf', WA = 'https://archive.org/download/sim_washington-academy-of-sciences-journal_1923-11-19_13_19/sim_washington-academy-of-sciences-journal_1923-11-19_13_19_djvu.txt', PREM = 'https://lweb.cfa.harvard.edu/~lzeng/papers/PREM.pdf', PREM_TABLE = 'https://raw.githubusercontent.com/obspy/obspy/master/obspy/taup/data/prem.nd', BIRCH = 'https://mantleplumes.awh.durham.ac.uk/WebDocuments/Birch1952.pdf', WILLIAMS = 'https://articles.adsabs.harvard.edu/pdf/1994AJ....108..711W';

export default {
  collection: 'geol', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Event', name: 'Lehmann’s discovery of the inner core',
      deps: ['geol-8.3'], see: ['geol-7.3', 'geol-7.7'], tags: ['inner core', 'shadow zone', 'PKIKP', 'non-uniqueness'], credit: 'Inge Lehmann, 1936 (the idea stands in a letter of 31 May 1932)',
      refs: ['Stein–Wysession ch. 3 (syllabus guide; not read for this page)', 'Lehmann 1987, Seismology in the days of old, Eos 68 (3), 33–35', 'Hjortenberg 2009, Inge Lehmann’s work materials and seismological epistolary archive, Ann. Geophys. 52 (6), 679–698 (pp. 684–692 read)', 'Lehmann 1936, P′ (not read; known from the two papers above)', 'Kennett, Engdahl & Buland 1995 (the model ak135; paper not read, numbers from the copy in ObsPy)', 'Cao, Romanowicz & Takeuchi 2005, Science 308 (abstract)', 'Dziewonski & Anderson 1981, Phys. Earth Planet. Inter. 25, 297–356 (the model PREM; read in part)'],
      links: { 'Lehmann, 1987': LEHMANN, 'her letters': ARCHIVE, 'ak135 table': 'https://raw.githubusercontent.com/obspy/obspy/master/obspy/taup/data/ak135.tvel', 'S waves in the inner core': 'https://seismo.berkeley.edu/wiki_br/Solid_Inner_Core_of_the_Earth', PREM },
      statement: String.raw`A core in which P waves are slower than in the mantle casts a **shadow**: a range of distances that no direct P wave reaches (8.3). Yet waves were recorded there. **If** the core holds a smaller ball in which P is *faster*, then waves do come up inside the shadow. Some are thrown back by the ball, others pass through it and are bent outwards.
Inge Lehmann showed this in 1936 with a globe of three balls, each of one speed:
$$\begin{aligned}\text{mantle } &10\ \text{km/s}\\ \text{core } &8\ \text{km/s, radius }\tfrac59R\\ \text{inner core } &8.6\ \text{km/s}\end{aligned}$$
Without the inner ball, P ends at $112.5°$ and core waves start at $153.9°$. A ball of 1,400 km brings full waves up from $118.9°$ on.
This shows that an inner core is **enough** to explain the waves. The radius does not follow from the filled shadow. It has to come from the times.`,
      idea: String.raw`In a ball of one speed a ray is straight. It bends only where the speed changes, and there $p=r\sin i/v$ stays the same (7.3). Going into the slower core, rays bend steeply inwards and come up far away. The gap is the shadow.
A faster ball in the middle bends them the other way, outwards. A ray that meets it at a flat angle cannot enter at all: if $p>r_i/v_i$ it is thrown back whole. Both kinds come up nearer to the shock than the plain core waves.
Any radius does this, so the shadow alone cannot tell the size. A larger ball shortens the slow part of the way and the wave comes earlier. But a faster ball does that as well. **One time gives a line of pairs** (radius, speed), not a point. The echo from straight above never enters the ball and depends on the radius only. Two waves of different kinds pin the ball down.`,
      caption: String.raw`**Fill the shadow:** the page opens without an inner core. Ask each station what it hears. Then raise the radius to 1,200 km and watch purple and teal waves come up where the red band was, and the band shrink. Try other radii: the band changes but never tells you which is right. Lower the inner speed to 7.8 km/s: only partial reflections are left there. A much slower ball does send waves, but minutes late: try 600 km and 7.0 km/s. The ink lines are the wave fronts; press restart to see them again.
**Measure the radius:** the purple band shows every ball that fits one time at 135°. Move the gold ball along it: large and slow fits as well as small and fast. Switch on the wave to 180°, then the echo. Where bands cross, the area turns green. Then allow only ± 0.5 s: with all three waves the green area shrinks to a speck near 1,215 km. It cannot get much better, because the inner core of ak135 gets faster towards the centre and your ball has one speed.`,
      scope: String.raw`**Her globe** was an example, not an estimate. Speeds inside the Earth change with depth, so the angles differ: direct P really ends near 100° (8.3), and Irkutsk at 110.8°, which still gets direct P in her globe, lay in the real shadow. The stations are three of those that recorded the New Zealand earthquake of 16 June 1929. We found no table of their times, so none is shown.
**Reflections.** The share of energy sent back is computed by us for two liquids of equal density. A ball *much* slower than the core can also send waves into the shadow: they run round past the far side and come late. At 7 km/s and 1,400 km they reach back to 141°, more than four minutes after the reflections there. A small ball brings them nearer: 600 km gives 131°, and at 135° they come two minutes after the reflection. So a missing wave does not rule out every slow ball; the late arrival speaks against it. “Thrown back whole” is a statement about angles. Spreading and loss on the way are left out, and so are echoes from the top of the core and waves bent round it.
**What she claimed.** In 1932 Lehmann wrote to Jeffreys: “I suppose they could be explained by a discontinuity surface within the core at which the velocity increases”. The waves had been called “diffracted”, in Lehmann’s words “with no explanation given”. Gutenberg and Richter then adjusted the radius until the times agreed; Jeffreys took the inner core into the tables of 1939. The paper of 1936 leaves open whether the inner core is solid (Hjortenberg); in 1987 Lehmann wrote of “a small solid core”.
**Is it solid?** PREM gives it S waves of 3.5 to 3.7 km/s. The wave that would cross it as S is so weak that a report of it was still news in 2005.
**Measure the radius** uses the mantle and outer core of ak135, below them a ball of one speed. The times wanted are those of ak135 itself, a model fitted to many measured times, traced through all rows of its table: 19 min 21 s at 135°, 20 min 12 s at 180°, 16 min 35 s for the echo. Its inner core has 1,217.5 km; PREM has 1,221.5 km. So the test asks how well times fix a known radius, not whether ak135 is right. The outer core is taken as known, which real studies cannot do. If the ball is smaller than 1,217.5 km, the outer core goes on inwards at 10.289 km/s. Speeds at or below that are not on the map. Close above it a ball that is too small sends no such ray to 135°.
The name “Lehmann discontinuity” is also used for a boundary near 220 km depth. Here we say inner core boundary.`,
      viz: innerViz,
    },
    {
      num: '8.5', kind: 'Theorem', name: 'Adams–Williamson equation',
      deps: ['geol-7.1', 'geo-1.1'], see: ['geol-8.6', 'geol-7.3', 'geo-1.2'], tags: ['self-compression', 'density', 'seismic parameter', 'PREM'], credit: 'Erskine D. Williamson and Leason H. Adams, 1923; the condition on temperature: Francis Birch, 1952',
      refs: ['Stein–Wysession ch. 3 (syllabus guide; not read for this page)', 'Turcotte–Schubert ch. 5 (syllabus guide; not read for this page)', 'Williamson & Adams 1923, J. Washington Acad. Sci. 13 (19), 413–428', 'Birch 1952, J. Geophys. Res. 57, 227–286 (abstract, pp. 227–240 and parts on mantle and core)', 'Dziewonski & Anderson 1981, Phys. Earth Planet. Inter. 25, 297–356 (read in part)', 'Williams 1994, Astron. J. 108, 711–724 (the moment of inertia)'],
      links: { 'Williamson & Adams': WA, Birch: BIRCH, PREM, 'PREM table': PREM_TABLE, Williams: WILLIAMS },
      statement: String.raw`Let a layer of the Earth be
(a) in **hydrostatic balance**, $dP=-\rho g\,dr$, and round, so that $g=Gm(r)/r^2$;
(b) of **one material** in one phase;
(c) as warm as squeezing makes it: on the **adiabat**.
Then the two wave speeds alone give the change of density:
$$\frac{d\rho}{dr}=-\frac{G\,m(r)\,\rho}{r^2\,\Phi},$$
$$\Phi=\frac K\rho=v_P^2-\tfrac43v_S^2,$$
$$\frac{dm}{dr}=4\pi r^2\rho.$$
Here $r$ is the distance from the centre, $m(r)$ the mass inside it, $K$ the bulk modulus and $\Phi$ the *seismic parameter*. One density has to be known to start with.
For one rock from the crust to the centre the equation gives far too little mass. So the Earth is **not** one squeezed rock.`,
      idea: String.raw`The bulk modulus says how much a material gives way: $K=\rho\,dP/d\rho$. Turned round, $d\rho=\rho\,dP/K=dP/\Phi$. Put in the pressure of the rock above and the equation stands there. No sample from the deep is needed: the waves have measured $K/\rho$ on the spot.
Each condition carries weight. Waves squeeze rock too quickly for heat to leave, so they measure the *adiabatic* $K$; hence (c). If the temperature rises by $\tau$ per kilometre more than the adiabat, the density gains $\alpha\rho\tau$ less per kilometre, where $\alpha$ is the expansion per degree. A new material or a denser phase adds a jump that the equation knows nothing about.
The density needs $m(r)$ and the mass needs the density. Williamson and Adams guessed a density, computed the mass inside, corrected the density and began again. It settles after about three passes.`,
      caption: String.raw`**Press an Earth:** the page starts with 3.38 g/cm³ under the crust, the value in PREM. Move that density: the gold dot slides along the purple curve and never meets the green target. The mass alone would need 4.47, the moment alone 3.99. Return to 3.38 and let the button choose a core: now the mass fits, but too much of it sits in the centre. Only with denser material below 670 km as well do both fit.
**Test real layers:** the equation starts with PREM’s density at the top of a layer. In the lower mantle and the liquid core it arrives almost exactly. Between 400 and 670 km it falls short, and no extra heat can repair that.
**The reckoning of 1923:** with 3.0 and one pass you see their printed table. Add passes: the curve settles, and the ball below would need about 20 g/cm³.`,
      scope: String.raw`**The equation is a tool for one layer.** In the Earth it fails at every change of material or phase, and in the cold plates near the surface, where temperature climbs much faster than the adiabat.
**Circle.** PREM’s agreement in the lower mantle and the core is no independent proof. Its authors started from this equation from the centre up to 670 km.
**Press an Earth** uses the speeds of PREM everywhere, also where your rock is not what they were measured in, and PREM’s crust of 24.4 km. The starting density of 3.38 carries the result: with 3.6 instead, one jump at the core would do. The equation gives no reason for the two depths we allow. In PREM density also jumps at 220, 400 and 5,149.5 km. A fit with two free jumps to two numbers proves nothing about their sizes.
**Mass and moment.** Mass $5.972\times10^{24}$ kg. The moment of inertia is that of Williams (1994), 0.3300 $Ma^2$ with the equatorial radius $a$; for our sphere of 6,371 km that is 0.3307 $MR^2$.
**Temperature.** We use one value for the expansion, $\alpha=3\times10^{-5}$ per K, a round figure of our own. In the core and the deep mantle it should be smaller. So the K/km on the axis are rough, but the signs are safe.
**1923.** Table 1 is retyped from the machine-read paper; its waves reached only to 3,400 km. The mass at 5,000 km (3.86) looks like a slip for 3.72 and is not used. The text prints the mean density needed below as “15 and 20 respectively” for the starts 3.0 and 3.5. We get 20.0 for 3.0 and 15.0 for 3.5, as it must be: less above leaves more below. Their words: “It is therefore impossible to explain the high density of the Earth on the basis of compressibility alone.” Their own Earth was not ours: rock to 1,600 km, a mixture of rock and metal to 3,000 km, metal below.
**Birch** found in 1952 that the mantle from 900 to 2,900 km behaves like one uniform material, but that between about 200 and 900 km the speeds rise too fast for that.
The names stand in both orders in the literature; the paper is signed Williamson and Adams.`,
      viz: pressViz,
    },
    {
      num: '8.6', kind: 'Proposition', name: 'Moment of inertia constrains density with depth',
      deps: ['mech-10.2', 'geol-8.5'], see: ['mech-10.6', 'mech-10.18', 'geol-8.4'], tags: ['moment of inertia', 'non-uniqueness', 'core', 'bound'], credit: 'Two-shell reckoning for the Earth: Emil Wiechert (1897, 1910), as reported by Williamson and Adams, 1923; the value used here: James G. Williams, 1994',
      refs: ['Turcotte–Schubert ch. 5 (syllabus guide; not read for this page)', 'Williams 1994, Astron. J. 108, 711–724 (abstract, passage on the moments of inertia, tables)', 'Williamson & Adams 1923, J. Washington Acad. Sci. 13 (19), 413–428', 'Dziewonski & Anderson 1981, Phys. Earth Planet. Inter. 25, 297–356 (read in part)', 'Wiechert 1897 and 1910 (not read; known from Williamson & Adams)'],
      links: { Williams: WILLIAMS, 'Williamson & Adams': WA, PREM },
      statement: String.raw`A ball of radius $R$ and mass $M$ has density $\rho(r)$. Its **factor** is
$$f=\frac{I}{MR^2}=\frac23\,\frac{\int_0^R\rho\,r^4\,dr}{R^2\int_0^R\rho\,r^2\,dr}.$$
(a) A uniform ball has $f=\tfrac25$; a thin hollow shell has $f=\tfrac23$.
(b) If the density **never increases outwards**, then $f\le\tfrac25$, with equality only for one density throughout.
(c) If $f\le\tfrac25$, some part of the ball has at least the density
$$\rho_{\max}\ \ge\ \bar\rho\,\Big(\tfrac52 f\Big)^{-3/2},$$
where $\bar\rho$ is the mean density.
For the Earth, $f=0.3307$ and $\bar\rho=5.51$ g/cm³. So mass is gathered towards the centre, and somewhere the density is above 7.3 g/cm³. The two numbers $M$ and $I$ do **not** give the radius of a core, nor its material, nor even show that there is a boundary.`,
      idea: String.raw`Mass counts with the square of its distance from the axis. Bring it inwards and the body turns more easily.
For (b), compare the density with $r^2$: one falls where the other rises, so their mean product is at most the product of the means (Chebyshev’s inequality).
For (c), fix the mass and allow no density above $d$. The least moment comes from packing everything into a full ball of density $d$ round the centre. Its radius $a$ follows from the mass, $a^3=R^3\bar\rho/d$, and its factor is $\tfrac25a^2/R^2$. A given $f$ cannot be smaller.
Why no more than this? Take a core of radius $xR$ and density $c$ in a shell of density $s$:
$$\begin{aligned}\bar\rho&=s+(c-s)\,x^3,\\ \tfrac52f\,\bar\rho&=s+(c-s)\,x^5.\end{aligned}$$
Two equations, three unknowns: a whole line of planets is left.`,
      caption: String.raw`**Core and shell:** the mass is always right, the shell takes what the core leaves. Move the two sliders until the gold dot meets the green line. Then switch on “follow the green line” and change the radius: the planet changes completely, mass and factor do not. The dashed circle is the radius that waves give.
**Any layers:** try to beat the rule. Put weight outside, and the factor passes 0.4. Then look for the Earth’s factor in several ways. The gold dot never falls into the red.
**A race of closed balls:** which ball is heavy inside? The one with the smaller factor always wins. Now race the small heavy core against the large light one, or against the ball without a core: a dead heat. Cut them open to see what the race could not tell.`,
      scope: String.raw`**The measured number.** The slow swing of the Earth’s axis gives $(C-A)/C=0.0032738$; satellite orbits give $(C-A)/Ma^2=0.00108264$, with $C$ and $A$ the moments about the polar and an equatorial axis and $a$ the equatorial radius. Their quotient is $C/Ma^2=0.3307$, and the mean over the axes is 0.3300 (Williams, for a rigid Earth). No earthquake wave is used.
**Which radius?** A round model must have the Earth’s volume, so its radius is 6,371 km and not 6,378 km. Measured with that radius the mean moment is $0.3307\,MR^2$. That it looks like the polar value is an accident of the digits. With 0.3300 instead, the bound in (c) would be 7.36 in place of 7.33 g/cm³.
**The bound is not an estimate.** PREM reaches 13.1 g/cm³ at the centre. Peridotite at the surface has about 3.3, so pressure or another material is needed; which one, these numbers cannot say.
**Core and shell** are uniform, which no real layer is. With the seismic radius of 3,480 km the line gives 12.5 and 4.15 g/cm³; the means of PREM are 10.99 and 4.45. The ball without a core follows Roche’s law, $\rho=\rho_0(1-kr^2/R^2)$ with 10.5 at the centre and 2.17 at the surface: a mathematical example, too light outside for rock.
**1923.** Williamson and Adams put the same two equations in a footnote. For a shell of 3.4 g/cm³ they give 1,600 km of shell and 8.45 in the core. The real shell is 2,891 km thick. It was waves that gave the radius.
**The race** is computed, not filmed: 2 m of slope at 5°, rolling without slipping or losses, all balls alike in mass and size, so that $t=\sqrt{2L(1+f)/(g\sin 5°)}$.`,
      viz: inertiaViz,
    },
  ],
};
