// Mechanics of Solids — Chapter 7, part c: vibration of beams, a swaying footbridge, thin plates (7.9–7.11).
import { beamViz, bridgeViz, plateViz } from './ch07c.viz.js';

const RAYLEIGH = 'https://archive.org/details/theorysound07raylgoog';
const ANDERSON = 'https://physics.byu.edu/docs/publication/3137';
const RUSSELL = 'https://acousticstoday.org/wp-content/uploads/2020/06/The-Tuning-Fork-An-Amazing-Acoustics-Apparatus-Daniel-A.-Russell.pdf';
const BELYKH = 'https://www.nature.com/articles/s41467-021-27568-y.pdf';
const STROGATZ = 'https://sites.northwestern.edu/mmcs/files/2023/02/Strogatz-Abrams-McRobie-Eckhardt-Ott-Crowd-synchrony-on-the-Millennium-Bridge-Nature-2005.pdf';
const SUPPLEMENT = 'https://sites.northwestern.edu/mmcs/files/2023/02/Strogatz-Abrams-McRobie-Eckhardt-Ott-Crowd-synchrony-on-the-Millennium-Bridge-Nature-2005-Supplementary-Info.pdf';

export default {
  collection: 'solid', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Model', name: 'Natural frequencies of beams',
      deps: ['solid-7.1', 'mech-11.4'], see: ['music-3.11', 'music-3.10'], tags: ['vibration', 'mode shapes', 'tuning fork', 'boundary conditions'], credit: 'Rayleigh’s account, 1894, is the oldest source read here',
      refs: ['Gere–Goodno §9.10 (syllabus guide; not read for this page)', 'Rayleigh 1894, The Theory of Sound I, §§171–177', 'Anderson 2018, Proc. Mtgs. Acoust. 29, 025004', 'Russell 2020, Acoustics Today 16 (summer)'],
      links: { rayleigh: RAYLEIGH, bars: ANDERSON, forks: RUSSELL },
      statement: String.raw`A straight, slender, uniform elastic beam has length $L$, bending stiffness $EI$, density $\rho$ and section area $A$. Small sideways motion without damping or load obeys
$$EI\,\frac{\partial^4 v}{\partial x^4}+\rho A\,\frac{\partial^2 v}{\partial t^2}=0.$$
With two conditions at each end it can swing as a whole, $v=\varphi(x)\cos 2\pi ft$, only at the **natural frequencies**
$$f_n=\frac{m_n^2}{2\pi L^2}\sqrt{\frac{EI}{\rho A}}.$$
The numbers $m_n$ depend only on how the ends are held:
- clamped–free: $\cos m\cosh m=-1$
- hinged–hinged: $\sin m=0$
- clamped–hinged: $\tan m=\tanh m$
- clamped–clamped and free–free: $\cos m\cosh m=1$, with $m>0$
For a cantilever $m_1=1.8751$ and the tones stand as $1:6.27:17.55:34.39$. They are not whole-number multiples.`,
      idea: String.raw`Bending gives a restoring force $EI v''''$, from the beam equation (7.1) with the inertia $-\rho A\ddot v$ as its load. For a pure tone the shape must satisfy $\varphi''''=(m/L)^4\varphi$, so it is a mix of $\cosh$, $\sinh$, $\cos$ and $\sin$ of $mx/L$. Four conditions fix three ratios of the mix and leave one equation for $m$ itself. That is why only certain tones are possible.

This is the eigenvalue problem of 11.4 in mechanics with infinitely many unknowns. Modes of different frequency are orthogonal. A short tap at $s$ therefore wakes each one separately, with energy in proportion to $\varphi_n(s)^2$ when all are scaled alike. A mode with a still point under the hammer stays silent.

Both the stiffness $EI\propto h^3$ and the mass $\rho A\propto h$ grow with the thickness $h$. Hence $f\propto h/L^2$: a thicker bar sounds higher, a bar twice as long two octaves lower.`,
      caption: String.raw`**Tap the bar:** move the orange point. At the free end of a cantilever no mode stands still, yet with this hammer modes 1 to 3 get nearly all the energy and modes 4 and 5 under 1%. Press “tap where mode 2 stands still” (78% of the length): its bar vanishes, mode 3 does not. A softer hammer, which touches longer, spares the high modes, wherever you tap. The motion is shown from the moment the hammer lets go. Change the ends and compare the tones; then double the length.

**Which tones are allowed:** move the trial number. The shape always obeys three end conditions; the purple curve shows what the fourth one misses. “Next allowed tone” jumps to a zero.

**Measured bars and forks:** step through ten measured bars. The seven thinner ones lie within 2.4% of the slender beam, the thickest 13.7% below it. On the right, compare bar lengths: the second tone of two real forks is about 6 times the first. That agrees nearly with a clamped–free bar (6.27) and not with a free–free one (2.76).`,
      scope: String.raw`Slender uniform beams, small slopes. Shear and the turning of the sections lower the tones of thick bars, and high modes suffer more. The computed curves use the shear beam of 7.8 with $\nu=0.33$ and shear factor 5/6, both our assumptions.
**Measured:** the tones of ten aluminium bars (Anderson, copyright ASA; cited as facts) and of two forks (Russell). $E=71$ GPa and $\rho=2700$ kg/m³ were assumed by Anderson, so a few per cent of scatter mean little. One bar is 1/2 inch, that is 1.27 cm; the source prints 1.25 cm beside it, but its computed tone follows the inches, and so do we. Only the lowest tone was measured; we found no open data for the higher modes.
A fork is not simply two clamped bars. Russell reports that one textbook compares it to a bent free bar, while Rayleigh used the clamped bar; the measured ratios 6.07 and 6.03 are near the clamped value 6.27. The dimensions of the forks are not given, so the small gap is not explained here.
The moving picture is a steel strip 20 mm wide, tapped with 0.02 N s: five modes only, density 7800 kg/m³ and a loss of 14% of the swing per cycle in every mode are assumed. With this rule high modes fade first. The loss while the hammer still touches is left out. The height is enlarged; read the axis. A free bar also drifts away as a whole, which is not drawn.
Music 3.11 shows how makers shape bars to change these ratios.`,
      viz: beamViz,
    },
    {
      num: '7.10', kind: 'Phenomenon', name: 'Footbridge lateral lock-in',
      deps: ['solid-7.9', 'ode-8.17'], see: ['mech-4.10', 'mech-11.4'], tags: ['negative damping', 'synchronisation', 'Millennium Bridge', 'crowd', 'footbridge'], credit: 'P. Dallard and colleagues at Arup, 2001 (not read); models: Strogatz and coauthors 2005, Belykh and coauthors 2021',
      refs: ['Gere–Goodno §9.10 (syllabus guide; not read for this page)', 'Strogatz, Abrams, McRobie, Eckhardt & Ott 2005, Nature 438, 43–44, with supplement', 'Belykh, Bocian, Champneys, Daley, Jeter, Macdonald & McRobie 2021, Nat. Commun. 12, 7223', 'Fitzpatrick & Ridsdill Smith 2001, Ingenia 9', 'Newland 2003, Int. J. Acoust. Vib. 8, 9–14 (first page only)', 'Taylor, Damper retrofit of the London Millennium Footbridge'],
      links: { model2005: STROGATZ, supplement: SUPPLEMENT, model2021: BELYKH, licence: 'https://creativecommons.org/licenses/by/4.0/', engineers: 'https://ingenia.org.uk/articles/stabilising-the-london-millennium-bridge/', dampers: 'https://www.taylordevices.com/wp-content/uploads/66-Damper-Retrofit-of-London.pdf', newland: 'https://iiav.org/ijav/content/volumes/8_2003_710551272264886/vol_1/385_firstpage_196081286806609.pdf', broughton: 'https://archive.org/details/memoirsofliterar05lite' },
      statement: String.raw`Let a sideways mode of a bridge have mass $M$, damping $c_0$, stiffness $K$ and displacement $x$. Walkers push the deck sideways, and their push changes when the deck moves. If, on average, each walker's push has a part $-\sigma\dot x$, then $N$ walkers change the damping to
$$c_T=c_0+N\sigma .$$
If $\sigma<0$ the walkers feed the motion. Here $\sigma$ depends on the frequency of the sway. For small sway, and as long as $\sigma$ stays the same, a sway **left to itself** dies away while $c_T>0$ and grows like $e^{-c_Tt/2M}$ once $c_T<0$, that is for
$$N>N_c=\frac{c_0}{-\sigma}.$$
In June 2000 London's Millennium Bridge swayed in this way under large crowds, and it was closed after two days. Engineers measured a push proportional to the speed of the deck. **Whether the walkers must fall into step for this to happen is disputed.** The two models here answer differently, and both sway above a critical crowd.`,
      idea: String.raw`**Walkers who shift their timing** (Strogatz and coauthors, 2005). Walker $i$ pushes with $G\sin\Theta_i$, and the sway of amplitude $A$ and phase $\Psi$ pulls at the phase:
$$\dot\Theta_i=\Omega_i+CA\sin(\Psi-\Theta_i+\alpha).$$
This is close to Kuramoto's model. Sway and agreement grow together, as two sides of one instability. For an endless crowd with the same spread of step rates, so without any luck of the draw, it starts at
$$N_c=\frac{4\zeta}{\pi}\,\frac{K}{GC\,P(\Omega_0)}\approx149,$$
with $\zeta$ the damping ratio and $P(\Omega_0)$ the density of walkers' frequencies at that of the bridge.

**Walkers who keep their own beat** (Model 1 of Belykh and coauthors, 2021, after Macdonald). The body falls sideways over the standing foot like an inverted pendulum. The next foot is placed so as to stay upright. A moving deck changes where it lands, and the average push then contains a part in step with the deck's speed, even if nobody shifts a step. Only about half of the walkers step in time with the deck, and it is the size of the pushes that changes, not their timing. The authors hold that agreement of steps is “a consequence, not the cause”. The authors of 2005 wrote that wobbling and synchrony are inseparable.

**Damping is not everything.** Steps push the deck even when it is still. If the bridge's frequency lies near that of the strides, this ordinary resonance keeps up a sway of some centimetres although $c_T>0$: the sway would die away, but the steps renew it.`,
      caption: String.raw`**Walkers who shift their timing:** compare “early” with “late”. At first about half of the dots are orange, by chance; later most are, and the pale strips show the sway. Play the run between, in real time or ten times faster (then the deck is held in the middle, so that it does not flicker). Try 100, 160 and 250 people, and “another random crowd” each time. Near 160 the outcome depends strongly on the crowd: see the teal points. They scatter to both sides of the green curve of the endless crowd; their mean lies above it up to 150 people and below it from 160 to 250. Then choose 20% damping.

**Walkers who keep their own beat:** at 180 people the total damping is negative and the sway grows along the dashed line, but “late” still shows about half of the dots orange, and R stays at the level of chance. Go down to 100 people: the sway dies away. Return to 180 and change how the foot is placed: the same crowd now damps out. With that second rule, lower the frequency ratio to 0.6: it grows again. For ordinary resonance, go back to the first rule and set 180 people and ratio 1.00.

**Bridges that swayed:** pick a bridge by tapping its row or with the slider. The year is when the sway was reported, not when the bridge was built. The right plot tests whether reported displacement and acceleration agree.`,
      scope: String.raw`**Two models, two parameter sets.** They must not be mixed. 2005: $M=113\,000$ kg, damping $11\,000$ N s/m (0.75% of critical), and $C$ was **fitted** to the crowd test, so its critical number is no prediction. 2021: the same mass, damping $29\,251$ N s/m (2.0%). Both leave out much: neither lets people slow down, stop or hold on, and in the second the sway grows without limit; we stop it at 100 mm. All walkers are on the bridge from the start. The papers add them step by step, and results can depend on that. The walkers' inertia also shifts the sway frequency, by up to about 8% with 300 people; the total damping and the rate of growth are computed at the shifted frequency, for this crowd, and the gold point stands there. The slider gives the frequency of the empty bridge.
The way a foot is placed is not settled. Belykh and coauthors say that experiments give some support to the rule with absolute speed; the crowd surely mixes rules. Their models 2 and 3 are not computed here.
**The dispute.** The engineers themselves explained the sway by people falling into step. Belykh and coauthors find little evidence of it. They also report that earlier work with one of their models, at fixed crowd sizes, supported synchrony, with caveats. The sizes of the opening-day sway disagree too: 50 and 70 mm in one source, 50 and 75 mm in another, and the peak of 0.25 g given by the maker of the dampers would mean 56 to 260 mm, depending on the mode.
**After.** 37 viscous dampers raised the damping from about 0.5% to 20%. In a test with 2000 people in January 2002 the peak was 0.006 g. The bridge reopened on 22 February 2002.
Soldiers marching in step are another mechanism. At Broughton in 1831 a bridge fell under a marching troop and nobody died; a badly loaded bolt shared the blame. At Angers in 1850, 226 people were killed.
The table is adapted from Belykh and coauthors (CC BY 4.0), shortened and regrouped by us. London's sway in millimetres is not in that table; we added it from Newland 2003. The original engineering paper, Dallard and coauthors 2001, was not open to us.`,
      viz: bridgeViz,
    },
    {
      num: '7.11', kind: 'Model', name: 'Bending of thin plates (Kirchhoff)',
      deps: ['solid-7.1', 'solid-2.9'], see: ['music-3.10', 'geol-5.4'], tags: ['plate', 'biharmonic equation', 'corner force', 'Chladni figures'], credit: 'Sophie Germain, Lagrange, 1811–1821; Kirchhoff, 1850',
      refs: ['Timoshenko–Goodier ch. 3 (syllabus guide; not read for this page)', 'Kirchhoff 1850, J. reine angew. Math. 40, 51–88', 'Germain 1821, Recherches sur la théorie des surfaces élastiques, foreword', 'Ritz 1909, Ann. Phys. 28, 737–786', 'Taylor & Govindjee 2002, UCB/SEMM-2002/09', 'MIT OpenCourseWare 2.081J, Plates and Shells, lecture notes'],
      links: { kirchhoff: 'https://archive.org/details/sim_journal-fuer-die-reine-und-angewandte-mathematik_1850_40', ritz: 'https://archive.org/details/sim_annalen-der-physik_1909_28_4', germain: 'https://archive.org/details/TO0E039736_TO0324_PNI-1705_000000', clamped: 'https://escholarship.org/content/qt4bj7133z/qt4bj7133z.pdf', corners: 'https://ocw.mit.edu/courses/2-081j-plates-and-shells-spring-2007/1bd32d641a2b41ca518591d981405393_lecturenote.pdf', paradox: 'https://arxiv.org/pdf/2503.17190' },
      statement: String.raw`A flat elastic plate has thickness $h$, small against its sides. Straight lines normal to its middle surface stay straight and normal, and the deflection stays small against $h$. Let $w$ be the sinking, positive downward, and $q$ the pressure from above. Then
$$\frac{\partial^4w}{\partial x^4}+2\frac{\partial^4w}{\partial x^2\partial y^2}+\frac{\partial^4w}{\partial y^4}=\frac qD,$$
$$D=\frac{Eh^3}{12(1-\nu^2)}.$$
Each edge takes **two** conditions. Clamped: $w=0$ and no slope. Simply supported: $w=0$ and no bending moment. Free: no bending moment and no *effective* shear.
At a right corner between two simply supported edges the twisting moment leaves a **point force**
$$F=2D(1-\nu)\left|\frac{\partial^2w}{\partial x\,\partial y}\right|.$$
For a square of side $a$ under uniform pressure the middle sinks $0.00406\,qa^4/D$ if simply supported and $0.00127\,qa^4/D$ if clamped.`,
      idea: String.raw`Cut the plate into strips both ways. Each strip bends like a beam, and neighbours also twist each other; the middle term is that twist. The factor $1-\nu^2$ appears because a wide strip cannot narrow freely.

The equation is of fourth order, so an edge can take only two conditions. Poisson asked for three at a free edge. Kirchhoff showed in 1850 that all three cannot in general hold, and joined shear and twisting moment into one effective shear. A changing twist along an edge acts like a shear. What is left at the ends of two edges does not cancel but adds up in the corner. Under a downward load that force must hold the corner **down**.

We solve the equation on a grid, with 13 points round each node, and check it against two other methods: Navier's double sine series and published values for clamped plates.`,
      caption: String.raw`**Press the plate:** drag the patch or use the sliders. Switch the edges to clamped: the plate sinks less, and the red cross, the largest bending moment, tends to jump to an edge. “Press everywhere” gives the classic case, 3.2 times less sinking. Lower the thickness until the model warns you. The readout compares your grid with one half as fine: with 32 or 64 intervals, at the start and for “press everywhere”, the largest moment changes by 2% or less. Then clamp the edges and put a small patch on an edge or in a corner: now the numbers move a lot. Take the finest grid there; even that can still be some 5% off.

**Edges and corners:** the green curtain is the push of the supports, the red arrows the pull that holds the corners down. The edges push up against both, the load **and** that pull, so with *more* than the load. Raise ν to 0.5: the pull gets smaller, and the surplus with it.

**Sand figures:** compare the disc with measurements printed in 1850 and change ν. For the square, step through the tones Chladni heard. Where two modes share a tone, turn the mix and watch the figure change.`,
      scope: String.raw`Fails for thick plates (shear), for deflections of about half the thickness or more (stretching) and close to corners. If a corner is not held it lifts, the edges then carry the load alone, and the solution shown no longer applies. In “edges and corners” the depth of the plate, the height of the curtain and the length of the arrows are not to scale.
**Grid.** For uniform pressure the middle is off by −0.04%, −0.01% and −0.003% (supported) and +3.3%, +0.8% and +0.2% (clamped) with 16, 32 and 64 intervals. Bending moments come from second differences and are less exact, most of all beside a clamped edge. The worst case is the smallest patch in a clamped corner: at 20 kPa the largest moment is 12.1, 17.1 and 20.7 N m per metre with 16, 32 and 64 intervals, and 21.9 with 192. The plate drawn is steel, 1 m square; $E=210$ GPa, and in the first picture $\nu=0.3$, are assumed. “Largest bending moment” means of the two along the sides. Uniform pressure: $0.0479\,qa^2$ in the middle if supported, $0.0513\,qa^2$ at mid-edge if clamped. So clamping saves deflection, not moment.
**A trap.** Simply supported polygons that approach a disc do not approach the disc's solution: with $\nu=0.3$ the limit is 26% too stiff (Babuška's paradox, known here through Bartels and coauthors).
**Measured:** Strehlke's and Savart's still circles, as printed by Kirchhoff. The disc's ν is not known. Kirchhoff found that ν = 1/3 fits Strehlke's discs better than 1/4, but did not count this against 1/4, because real discs never match the theory exactly. Savart's values were older still: Poisson had already printed them. **Heard:** Chladni's tones, as reprinted by Ritz for ν = 0.225; the plate's material is not stated, and the lowest tone only sets the scale. Signs + and − after a note are left out of the count. Ritz's shortened hand calculation gives some values below the converged ones, so they are no upper bounds.
Germain wrote of serious errors in their entry of 1811, and that Lagrange drew the right equation from their hypothesis. Navier's work was not read. More sand figures: Music 3.10.`,
      viz: plateViz,
    },
  ],
};
