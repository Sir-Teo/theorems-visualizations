// Waves & Optics, chapter 7: Diffraction (7.1 to 7.4). Views in ch07.viz.js, models in ch07a.model.shared.js.
import { fourierViz, fresnelNumberViz, kirchhoffViz, waveletsViz } from './ch07.viz.js';

const HUY = 'https://www.gutenberg.org/cache/epub/14725/pg14725.txt', CREW = 'https://archive.org/details/wavetheoryofligh00crewrich', RAY3 = 'https://archive.org/download/scientificpapers03rayliala/scientificpapers03rayliala_djvu.txt', MIL = 'https://ee.stanford.edu/~dabm/146.pdf', BYU = 'https://optics.byu.edu/docs/opticsbook.pdf', MLZ = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4844525/', LUC = 'https://arxiv.org/pdf/physics/0604229', BUC = 'https://authors.library.caltech.edu/71083';
const HECHT = 'Hecht ch. 10 (syllabus guide; not read for this page)';

export default {
  collection: 'waves', chapter: 7, title: 'Diffraction',
  summary: String.raw`Waves that pass an opening or an edge spread into the shadow. The Huygens–Fresnel principle predicts how: add up secondary waves from the free part of the wave, with their phases. Kirchhoff’s integral gives this rule its factors, and one number, the Fresnel number, says whether a screen is near or far. Far away the pattern is the Fourier transform of the opening. From it follow the patterns of slits, round pupils, gratings and crystals, and the limits of telescopes. Near the opening, zones and Cornu’s spiral explain the bright spot behind a disc and the bands at an edge. Laser beams spread for the same reason.`,
  items: [
    {
      num: '7.1', kind: 'Principle', name: 'Huygens–Fresnel principle',
      deps: ['waves-4.4', 'waves-6.1'], see: ['waves-1.12', 'waves-1.5', 'waves-7.2'], tags: ['wavelets', 'superposition', 'shadow'], credit: 'Huygens, 1690; Fresnel, memoir of 1818',
      refs: [HECHT, 'Fresnel’s prize memoir, in English in Crew (ed.), The Wave Theory of Light (1900), pp. 108–118', 'Huygens, Treatise on Light (1690), transl. S. P. Thompson, ch. 1', 'Rayleigh, Wave Theory of Light (1888), Scientific Papers III, pp. 74–79', 'Miller 1991, Opt. Lett. 16, 1370 (first page read)'],
      links: { 'Fresnel in English': CREW, Huygens: HUY, Rayleigh: RAY3, Miller: MIL },
      statement: String.raw`A wave of one wavelength $\lambda$ is known on a surface. Every element $dS$ of its free part sends out a **secondary wave**. The wave at a point $P$ is the sum of these waves **with their phases**. For a plane wave of amplitude $U_0$ that meets an opening straight on,
$$U(P)=\frac{U_0}{i\lambda}\int\frac{e^{ikr}}{r}\,K(\chi)\,dS .$$
Here $r$ is the distance from $dS$ to $P$, $k=2\pi/\lambda$, and $\chi$ is the angle between $r$ and the forward direction. The direction factor $K$ is 1 straight on and suppresses the way back; we use $K=\tfrac12(1+\cos\chi)$. $P$ must be many wavelengths away. The brightness is $|U|^2$. Opaque parts are assumed to send nothing.`,
      idea: String.raw`Huygens had wavelets and their common tangent, but no wavelength and no phases. Huygens argued that the stray partial waves beside the beam are too feeble to give light. Fresnel’s step was to let them interfere: “the principle of Huygens combined with the principle of interference”.

**Why shadows exist at all.** Each wavelet does reach the shadow. There the arrows of neighbouring wavelets point in quickly changing directions, and the chain of arrows curls up. Near the edge it does not curl up fully, and some light remains.

**Why the factor $1/i$.** Add the wavelets of an unlimited plane ring by ring. The chain winds slowly into the middle of its first half-turn. That is a quarter period behind the nearest wavelet. So the wavelets must start “one-quarter of a period in advance”, as Rayleigh wrote.`,
      caption: String.raw`**Light round a corner:** drag the gold probe, or use its sliders. Move it from the axis into the shadow and watch the arrows curl up. Then switch the phases off: the lengths alone give no dark shadow. Switch them on again and make the opening narrow: the light fans out.
**How many wavelets?** At 5 wavelets the sum sends false beams at 30° and 90°. Raise the number. At 11 no false beam has room, and at 12 the error far away is below 1%.
**Rebuild the free wave:** the sum should follow the dashed line in front and be zero behind. Switch off one ingredient at a time and look on both sides.`,
      scope: String.raw`**The model.** The first two views are flat: the wavelets come from lines, so they weaken as $1/\sqrt r$, and the lead is an eighth of a period. The map starts one wavelength from the opening. The third view uses the rule printed above, on the axis of a round opening 60 wavelengths in radius with a soft rim; the first few wavelengths show a small error, because the rule needs a distant $P$. There “rings up to half a wavelength farther” is Fresnel’s first zone.
**Direction factor.** Fresnel did not know the law for slanting wavelets and argued that they cancel in pairs. Kirchhoff’s factor comes in 7.2.
**What is disputed.** Miller (1991) calls the principle useful but incomplete, since the backward waves are dropped by hand, and proposes other sources that send none. That rule holds wherever a wavefront is a meaningful idea; it is not exact for every field.
**Dates.** Fresnel’s memoir was submitted in 1818 and won the prize in 1819.`,
      viz: waveletsViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Fresnel–Kirchhoff diffraction integral',
      deps: ['waves-7.1', 'pma-10.51'], see: ['waves-7.3', 'waves-1.12'], tags: ['Green’s theorem', 'boundary values', 'obliquity factor'], credit: 'Kirchhoff, 1882–83',
      refs: [HECHT, 'Peatross & Ware, Physics of Light and Optics, §10.2 and Appendix 10.A', 'Lucke, Rayleigh–Sommerfeld Fraunhofer Diffraction, arXiv:physics/0604229', 'Mielenz, Optical Diffraction in Close Proximity to Plane Apertures II, J. Res. NIST', 'Buchwald & Yeang 2016, Arch. Hist. Exact Sci. (abstract only)', 'Rayleigh 1888, Scientific Papers III, p. 79', 'Kirchhoff 1882–83, Poincaré, Sommerfeld 1896 (not read; known from Buchwald and Yeang)'],
      links: { textbook: BYU, Lucke: LUC, Mielenz: MLZ, history: BUC, Miller: MIL, Rayleigh: RAY3 },
      statement: String.raw`**Exact theorem.** Let $U$ solve $(\Delta+k^2)U=0$ inside a closed surface $S$ and be smooth up to $S$. Let $G=e^{ikr}/r$, with $r$ the distance to a point $P$ inside, and let $n$ point outwards. Then
$$\begin{aligned}U(P)&=\frac1{4\pi}\oint_S G\,\frac{\partial U}{\partial n}\,dS\\&\quad-\frac1{4\pi}\oint_S U\,\frac{\partial G}{\partial n}\,dS .\end{aligned}$$
**Use for an opening.** Kirchhoff *assumed* that $U$ and $\partial U/\partial n$ are those of the free wave in the opening and zero behind the screen, and that waves only leave at infinity. For a plane wave straight on and $r\gg\lambda$ this gives
$$U(P)=\int\frac{e^{ikr}}{i\lambda r}\,\frac{1+\cos\chi}2\,dS .$$
The opening and the distance should be much larger than $\lambda$.`,
      idea: String.raw`The divergence theorem, used on $G\nabla U-U\nabla G$, turns the volume into its surface. Only the point $P$, where $G$ blows up, leaves a trace: $U(P)$. The theorem needs **both** $U$ and its slope on $S$. One part alone does not give the wave, and the theorem fails if a source sits inside.

**The flaw.** A wave that vanishes together with its slope on a piece of surface vanishes in the whole region that touches it. So Kirchhoff’s two assumptions contradict each other. Kirchhoff’s formula does not even return the values put into the opening. At the centre of a round opening of radius $a$ it gives $1-\tfrac12e^{ika}$ instead of 1.

Rayleigh’s and Sommerfeld’s forms use only one of the two. Given $U$, the factor is $\cos\chi$. Given the slope, it is 1. Kirchhoff’s factor is their mean.`,
      caption: String.raw`**The exact theorem:** drag $P$ and the source, or use the sliders. As long as $P$ is inside and the source outside, the two arrows end in the ring. Then move $P$ out: the sum is zero. Bring $P$ back and put the source inside: the sum misses the wave.
**A round opening, on its axis:** move the distance from far to near. At radius 10 the three curves meet at 100 wavelengths, differ by about a tenth at 20, and by more below 10. The dots are your own sum; with few rings they leave the curve. Shrink the opening to 1 and compare again.
**All directions, far away:** turn from 0° to 180°. All three agree near 0°. Straight back only the bare sum still shines.`,
      scope: String.raw`**The backward wave.** It vanishes for an unlimited plane wave, and in the direction straight back very far away. Behind a finite opening some is left: at radius 10 it is 7.6% of the free brightness at 5 wavelengths and 0.28% at 20.
**Which form is best?** Lucke finds the first Rayleigh–Sommerfeld form superior. Mielenz compares with the exact solution for a half-plane: the real and imaginary parts of the Rayleigh–Sommerfeld fields agree with it within 1% even 0.1 wavelengths behind the edge, but the light sent forward comes out properly from Kirchhoff’s form. Buchwald and Yeang report that the consistent theories did not match measurements better.
**One more reading.** Marchand and Wolf (1964) took Kirchhoff’s formula as the exact answer to other, consistent boundary values.
**Left out.** The wave here is a single number. Polarisation and the metal of the screen matter near edges.
**The sums.** The theorem view adds 10,240 patches of a sphere. The curves on the axis are closed forms of the full integrals, not of the far formula alone.`,
      viz: kirchhoffViz,
    },
    {
      num: '7.3', kind: 'Definition', name: 'Fresnel number: near and far field',
      deps: ['waves-7.2'], see: ['waves-7.1', 'waves-7.4', 'waves-6.2'], tags: ['near field', 'far field', 'scaling'],
      refs: [HECHT, 'Fresnel’s prize memoir, in Crew (ed.), The Wave Theory of Light, pp. 115–117 and 127', 'Fresnel integrals and error figures computed for this page'],
      links: { 'Fresnel in English': CREW },
      statement: String.raw`A plane wave of wavelength $\lambda$ meets an opening. Let $a$ be the **half** width of a slit, or the **radius** of a round hole. On a screen at distance $L\gg a$ the **Fresnel number** is
$$N=\frac{a^2}{\lambda L}.$$
The way from the edge to the middle of the screen is longer than the way from the centre by $N\lambda/2$. So $N$ counts the half-wave zones seen from there.
For small angles the pattern, drawn in units of $a$, depends on $N$ **alone**.
- $N\gg1$: **near field**. A shadow with ripples at its edges.
- $N\ll1$: **far field**, or Fraunhofer region. A broad pattern that only grows with distance.
For a point source at distance $g$ in front, replace $L$ by $gL/(g+L)$ and measure the pattern in units of the straight-line shadow, $a(g+L)/g$.`,
      idea: String.raw`The far-field law drops the term $a^2/2L$ from the path of the edge wavelet. In wavelengths that is $N/2$, so the phase error is at most $\pi N$. Hence the law gets good when $N$ is small, not merely below 1. The error in brightness falls like $N^2$.

For a slit the largest error, as a share of the far-field peak and out to the third zero, is 61% at $N=1$, 20% at 0.5, 5.4% at 0.25 and 0.87% at 0.1. It reaches 1% at $N=0.107$. The usual antenna rule, a distance of twice the square of the full width over $\lambda$, is $N=1/8$. There the error is 1.4%.

In between lies a surprise. At $N=0.73$ the middle is 1.80 times as bright as the free wave: the bare slit gathers light like a weak lens.`,
      caption: String.raw`**Move the screen:** drag the gold line, or use the distance slider. The ripples from the two edges merge, and then the light fans out. Now change width and wavelength: the map stays, only your place in it moves.
**How far is far?** Set $N$ to 1, then lower it until the error is 1%. Then choose your own limit and read the distance it needs.
**Same number, same picture:** pick a second wave and press the button. The two curves fall on each other, although the openings and waves differ by large factors. Move one screen and they part.`,
      scope: String.raw`**Half or full width?** Some books put the full width of a slit into the formula. Then $N$ reads four times larger for the same slit. Lesson 7.5 uses the letter $a$ for the full width.
**The model.** An ideal slit, much longer than wide, a plane wave and small angles: $a\ll L$. The curves come from Fresnel’s integrals. The three waves in the last view are our own round examples, not measurements.
**A lens.** A lens brings the far field into its focal plane whatever $N$ is. Fresnel already used a cylindrical lens in this way, for openings of 1 to 1.5 cm.
**Round holes.** They have the same $N$ but other curves: on the axis of a hole the light can go out completely, on the axis of a slit it does not. The lowest value found here near the first dip is 0.584, at $N=1.76$.
**The name.** We did not search for who first called $N$ the Fresnel number.`,
      viz: fresnelNumberViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Fraunhofer diffraction is a Fourier transform',
      deps: ['waves-7.2', 'waves-7.3', 'rca-9.1'], see: ['rca-9.13', 'fa-7.2', 'waves-6.2'], tags: ['Fourier transform', 'far field', 'direction cosines'],
      refs: [HECHT, 'Hecht ch. 11 (syllabus guide; not read for this page)', 'Lucke, Rayleigh–Sommerfeld Fraunhofer Diffraction, arXiv:physics/0604229, pp. 3–4', 'Comparison with summed wavelets computed for this page'],
      links: { Lucke: LUC },
      statement: String.raw`Let the field $U_0(x',y')$ in the plane of the opening vanish farther than $A$ from the axis. At a distance $r$ much larger than $\lambda$, $A$ and $\pi A^2/\lambda$, in the direction with direction cosines $\alpha,\beta$ along $x$ and $y$, the wave is
$$U=\frac{e^{ikr}}{i\lambda r}\,\cos\theta\;\widehat{U_0}\Big(\frac{\alpha}{\lambda},\frac{\beta}{\lambda}\Big),$$
$$\begin{aligned}&\widehat{U_0}(p,q)=\\&\quad\iint U_0\,e^{-2\pi i(px'+qy')}\,dx'dy' .\end{aligned}$$
$\theta$ is the angle from the axis. In the plane $\beta=0$ the first variable is $\alpha=\sin\theta$: the **sine**, neither the angle nor its tangent. So the far brightness is $\cos^2\theta\,|\widehat{U_0}|^2/(\lambda r)^2$. The factor $\cos\theta$ belongs to the first Rayleigh–Sommerfeld form and is close to 1 at small angles.`,
      idea: String.raw`Expand the way from a point of the opening:
$$r'\approx r-(\alpha x'+\beta y')+\frac{x'^2+y'^2}{2r}.$$
The middle term, times $k$, is exactly the phase in a Fourier integral. The theorem drops the last term. That is safe when its phase, at most $\pi A^2/(\lambda r)$, is far below 1 rad. Beside the axis this last term is a little smaller still. For an opening smaller than a wavelength this is not enough: $r\gg\lambda$ is a condition of its own, because very near the opening the wave has a further part that falls like $1/r^2$.

**What follows from Fourier’s rules.** Moving the opening only turns phases, so the brightness stays. Stretching it in one direction squeezes the pattern in that direction. An opening with real values gives a pattern that looks the same after half a turn. So brightness alone cannot tell an opening from its copy turned by half a turn. By Plancherel’s theorem the total light in the pattern equals the light let through.`,
      caption: String.raw`**Paint an opening:** tap cells, or choose a cell with two sliders and flip it. One picture adds wavelets with true distances, the other is the Fourier transform. At 10 cm they differ visibly. Move the screen to 20 m: for the letter F they now agree within 0.05% in every pixel. Come close, to 2 cm: they part.
**What the pattern keeps:** move the letter, turn it: nothing changes. Then delay the light in its right half by 90°. Now the pattern is lopsided, and turning the letter turns it. At 180° the symmetry is back.
**Sine, not angle:** set the spacing to 1.2 wavelengths and read the transform at the angle, then at the tangent. Only the sine puts the side beam where the wavelets do.`,
      scope: String.raw`**The painting.** 16 × 16 cells of 0.02 mm, red light of 633 nm, a Fourier field of 64 × 64. One pixel is $\lambda L/(64\cdot0.02\text{ mm})$, so the pictures grow with the distance $L$. The shade shows the square root of the brightness, or faint parts would be lost. Each cell counts as one wavelet at its middle. A real square cell would also multiply the pattern by $\mathrm{sinc}^2(d\alpha/\lambda)\,\mathrm{sinc}^2(d\beta/\lambda)$, with $d$ its side and $\mathrm{sinc}\,t=\sin(\pi t)/(\pi t)$. Beyond the field the pattern of points repeats. With real square cells the same factor weakens these repeats, and it is zero at every copy of the central peak.
**A fair test.** Adding wavelets with the shortened path would be the same formula twice. So the paths here are the true ones, and the match has to fail near the opening. How good it is at a given distance depends on the painting.
**Symmetry.** Delays of 0° and 180° leave the opening real, so they do not break it. An even delay does nothing, and one that grows in proportion to the place only shifts the pattern.
**In the last view** six narrow openings send light in the plane, seen from a million wavelengths away. The scalar wave ignores polarisation.`,
      viz: fourierViz,
    },
  ],
};
