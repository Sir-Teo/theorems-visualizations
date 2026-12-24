// Waves & Optics, chapter 7, part b: 7.5 single slit, 7.6 Airy pattern, 7.7 Rayleigh criterion, 7.8 double slit with finite slits. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { slitViz, airyViz, rayleighViz, finiteViz } from './ch07b.viz.js';

const CREW = 'https://archive.org/details/wavetheoryofligh00crewrich', AMES = 'https://archive.org/details/prismaticanddif00wollgoog', AIRY = 'https://archive.org/details/transactionsofca05camb', RAY1 = 'https://archive.org/details/scientificpaper01raylgoog', RAY3 = 'https://archive.org/details/scientificpapers03rayliala', SPARROW = 'https://articles.adsabs.harvard.edu/pdf/1916ApJ....44...76S';

export default {
  collection: 'waves', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Phenomenon', name: 'Single-slit diffraction',
      deps: ['waves-7.4'], see: ['waves-6.1', 'rca-9.1'], tags: ['slit', 'diffraction', 'Fraunhofer', 'wavelength'],
      credit: 'Fresnel, 1818; Fraunhofer, 1821–22',
      refs: ['Hecht ch. 10 (syllabus guide; not read for this page)', 'Fresnel’s prize memoir in English, in H. Crew (ed.), The Wave Theory of Light (1900), pp. 113–118 and 127–128', 'Fraunhofer’s memoir on diffraction in English, in J. S. Ames (ed.), Prismatic and Diffraction Spectra (1898), pp. 13–19', 'Rayleigh, Investigations in Optics (1879), Scientific Papers I, p. 420'],
      links: { Fresnel: CREW, Fraunhofer: AMES, Rayleigh: RAY1 },
      statement: String.raw`Light of one wavelength $\lambda$ falls straight on a slit of width $a$, much longer than wide. Far away, in the direction $\theta$ from straight ahead, the brightness is
$$\begin{aligned}I&=I_0\left(\frac{\sin\beta}{\beta}\right)^{2},\\ \beta&=\frac{\pi a\sin\theta}{\lambda},\end{aligned}$$
where $I_0$ is the brightness straight ahead. It is zero where
$$\begin{aligned}\sin\theta&=m\,\frac{\lambda}{a},\\ m&=\pm1,\pm2,\dots\end{aligned}$$
The value $m=0$ is the bright centre, not a dark band. So the bright middle band is twice as wide, in $\sin\theta$, as the others, and a **narrower slit gives a wider pattern**. If $a<\lambda$ there is no dark direction at all. The side bands peak at $a\sin\theta/\lambda$ = 1.430, 2.459 and 3.471, not halfway between the zeros, with 4.72%, 1.65% and 0.83% of the central brightness.`,
      idea: String.raw`Cut the slit into thin strips. Each sends a wave of the same size, but in the direction $\theta$ the lower strips have farther to go, so their waves lag. Draw each wave as an arrow and turn it by its lag. The sum is the line from the first tail to the last head.

Let the two edge rays differ by exactly **one whole wavelength**. Then the arrows make one full turn and close: the sum is zero. Fresnel said it in words: cut the slit in half, and every strip of one half has a partner in the other that is half a wave behind. They cancel in pairs. If only the two edge rays counted, this direction would be bright. Apart from the centre, that rule puts bright and dark the wrong way round.

Between two dark directions the chain is wound up tightly and only a part of a turn is left over, so the side bands are weak. In a slit twice as wide everything happens at half the sine. The brightness in the centre grows as $a^2$ but the light let through only as $a$: the rest of the gain comes from the narrower pattern. For a slit much wider than $\lambda$, 90.3% of the light lies in the middle band.`,
      caption: String.raw`**Add the arrows:** turn the direction away from zero. The gold line at the slit is the extra path of the lower edge ray, the gold arrow is the sum. Press “next dark direction”: the ring closes when the extra path is one wavelength, and closes again at two. Switch on the rule of the two edge rays: it is bright there. Then set the slit to 0.5 wavelengths and turn all the way to 90°: the arrows never close. **Narrow the slit:** go from 5 wavelengths down. The green lines spread and reach 90° at one wavelength. Below that no dark direction is left. **Measure a wavelength:** move the wavelength until the law runs through Fraunhofer’s readings. Then change the power of the width: near 1 fits best, 0.9 or 1.1 does not. Put the power back to 1 and repeat with Fresnel’s red glass. The best wavelength is another one.`,
      scope: String.raw`This is the far field (7.3): the screen is far away, or in the focus of a lens. The formula uses 7.4: a wave without polarisation, an ideal thin wall and equal light over the whole slit. For slits near one wavelength or narrower, edges and polarisation matter and the curve is only a sketch. Many books write $\sin(x)/x$, much software $\sin(\pi x)/(\pi x)$, both called sinc. All curves are drawn relative to their own centre.

Fraunhofer’s 43 angles belong to 14 slits from 3.1 mm down to 0.031 mm. They used white sunlight and took the limit of the red in each colour band by eye. The 571 nm that fit best mark this judged edge; they are not the wavelength of red light. The product width × sine per band scatters by 9.5 nm. Fresnel’s five settings, each the mean of four observations, used red glass and a cylindrical lens; from their raw lengths we get 635 to 640 nm, mean 638 nm. The power law with another exponent is our own rival, fixed at 0.3 mm for Fraunhofer and 3 mm for Fresnel. We converted with 1 Paris inch = 27.07 mm.`,
      viz: slitViz,
    },
    {
      num: '7.6', kind: 'Phenomenon', name: 'Circular aperture: the Airy pattern',
      deps: ['waves-7.4'], see: ['waves-7.5', 'waves-6.15'], tags: ['Airy pattern', 'telescope', 'diffraction', 'Bessel function'],
      credit: 'G. B. Airy, read 1834, printed 1835',
      refs: ['Hecht ch. 10 (syllabus guide; not read for this page)', 'G. B. Airy, On the Diffraction of an Object-glass with Circular Aperture, Trans. Camb. Phil. Soc. 5 (1835) 283–291', 'Rayleigh, Wave Theory of Light (1888), Scientific Papers III, pp. 87–92 in part'],
      links: { Airy: AIRY, Rayleigh: RAY3 },
      statement: String.raw`A star is so far away that its light arrives as a flat wave. It passes a round opening of diameter $D$ and is brought to a focus by a perfect lens. In the image, at the angle $\theta$ from the centre, the brightness is
$$\begin{aligned}I&=I_0\left(\frac{2J_1(x)}{x}\right)^{2},\\ x&=\frac{\pi D\sin\theta}{\lambda}.\end{aligned}$$
$J_1$ is the Bessel function of order one. The image is a bright disc with faint rings. The dark rings lie at
$$\begin{aligned}\sin\theta&=c\,\frac{\lambda}{D},\\ c&=1.220,\ 2.233,\ 3.238,\dots\end{aligned}$$
These are **radii**, measured from the centre. The steps are not whole numbers, but they tend to 1. The first three bright rings reach 1.75%, 0.42% and 0.16% of the centre. A **smaller opening gives a larger image**. Of all the light, 83.8% falls inside the first dark ring.`,
      idea: String.raw`Cut the round opening into narrow parallel strips. Each strip acts as in the slit (7.5), but the strips near the rim are short and weigh less than the long ones in the middle. The opening is, so to speak, narrower than its diameter. That is why the first zero comes later than for a slit of width $D$: at 1.220 instead of 1. The sum over the strips is an integral, and it is known as $2J_1(x)/x$.

Airy had no such name for it. They wrote the integral as a series, added it up by hand for 61 values of $n=x$ and printed the table. You can check their conclusions with their own numbers.

Cover the middle of the opening, as the second mirror of many telescopes does. The inner strips are lost, the rim counts for more: the first dark ring moves inwards and the first bright ring grows. The outer rings can grow or fade. With half the diameter covered, the first bright ring rises from 1.75% to 9.6%.

The pattern has the same size for every star. A faint star only *looks* smaller, because the eye loses the outer part of its disc.`,
      caption: String.raw`**Point a telescope:** make the opening smaller, and the disc grows. The dashed ring stays at 1.220 λ/D. Change to stretched brightness to see the rings, go back to 100 mm and cover the middle: the first bright ring grows stronger and the first dark ring moves in. The second bright ring fades to a quarter near 30% and then grows as well. **Check Airy’s table:** press the three buttons. At rings 1 and 3 the table (orange) crosses zero at the printed place. At ring 2, printed 7.14, the table is already clearly above zero. Move the mark until the line through Airy’s dots is zero: it happens near 7.02. **Bright and faint stars:** three stars, one telescope. Raise the brightness: the third star appears and all discs grow, but none passes the first dark ring until its ring lights up, 57 times above the threshold.`,
      scope: String.raw`Holds for a perfect, evenly lit round opening, one wavelength, a point source and small angles near the focus. The air above a telescope often blurs more than this (7.7). For the place in the focal plane multiply the angle by the focal length.

At 550 nm the first dark ring has a radius of 1.38 arcseconds for 100 mm and 0.058 arcseconds for a mirror of 2.4 m. The light gathered grows as $D^2$, the brightness of the centre as $D^4$.

Airy’s paper gives half brightness at $n$ = 1.616, dark rings at 3.832, 7.14 and 10.17, and the brightest places of the rings at 1/57, 1/240 and 1/620 of the centre. All 61 table values agree with ours to within one unit of the last digit. The value 7.14 is a slip: the exact zero is 7.016, and the angle printed beside it follows the slip. The threshold of the eye is Airy’s own simple model of why bright stars look larger: with a threshold at one half they get a radius of $n$ = 1.616, at one tenth 2.73. A real eye does not have such a sharp threshold. “Stretched” shows the logarithm of the brightness from 0.01% to 100%.`,
      viz: airyViz,
    },
    {
      num: '7.7', kind: 'Law', name: 'Rayleigh criterion',
      deps: ['waves-7.6'], see: ['waves-6.1', 'waves-6.15', 'waves-7.5'], tags: ['resolution', 'telescope', 'double star', 'Rayleigh criterion'],
      credit: 'Lord Rayleigh, 1879 (for a double line)',
      refs: ['Hecht ch. 10 (syllabus guide; not read for this page)', 'Rayleigh, Investigations in Optics (1879), Scientific Papers I, pp. 415–421', 'Rayleigh, Wave Theory of Light (1888), Scientific Papers III, pp. 84–95 in part', 'C. M. Sparrow, On Spectroscopic Resolving Power, Astrophys. J. 44 (1916) 76–86 (pp. 76–82 read)'],
      links: { 'Rayleigh 1879': RAY1, 'Rayleigh 1888': RAY3, Sparrow: SPARROW },
      statement: String.raw`Two stars of equal brightness send **independent** light, so their images add as brightness (6.1), not as waves. A perfect telescope with a round opening of diameter $D$ forms two Airy patterns (7.6). By convention the stars count as *just resolved* when the centre of one pattern lies on the first dark ring of the other:
$$\theta_R=1.220\,\frac{\lambda}{D}.$$
Midway between them the light then sinks to 73.5% of the peaks. For two parallel **lines** and an opening of width $a$ with straight sides, the same rule gives $\lambda/a$ and a dip to $8/\pi^2$ = 81%.
The number is a **convention, not a law of nature**. For two equal points the dip itself vanishes only at $0.947\,\lambda/D$, and even below that the two can be told apart from one star if enough light is counted.`,
      idea: String.raw`Bring two equal hills of light together. The valley between them gets shallower and is gone when the curve in the middle stops bending upwards. For two Airy patterns that happens at 0.947 λ/D. This is Sparrow’s idea of a limit. Rayleigh’s distance is larger, and simple: it needs only the first zero.

Rayleigh wrote that the rule “is convenient on account of its simplicity” and “sufficiently accurate in view of the necessary uncertainty as to what exactly is meant by resolution”.

The rule needs its conditions. If the two sources swing **in step**, the waves add first, and the middle at 1.220 λ/D is brighter than the stars’ own places, by a factor 1.47. If they swing in opposite step, the middle is dark at every distance. If one star is much fainter, a ring of the other can hide it.

Without a dip there is still information. A close pair gives a patch slightly longer than one star. Whether you can tell depends on how exactly you know the pattern and on how many photons you count, because their number is always a little uneven.`,
      caption: String.raw`**Push two stars together:** start at 2 and go down. Watch the valley at 1.22, at 1.02 (Dawes) and at 0.947 (Sparrow), where it goes. Set 1.22 again and switch to “in step”: the valley is gone. In opposite step it is black. Return to independent light, set the distance to 1.63 and the companion to 2%: it sits on the first bright ring, which gives 87% as much light there as the companion. **Use a real telescope:** at 100 mm the two stars make one patch. Enlarge the opening: near 125 mm the patch splits, and at 400 mm the valley is almost black. Then add 1 arcsecond of blur: the pair merges, and even the largest opening hardly helps. Take the blur away, set 200 mm, 0.92 arcseconds and a companion of 2%, and then **reduce** the opening to 150 mm: the companion now lies on a dark ring, and the light there is its own. The curve of both has no separate peak there, because the next bright ring lifts it farther out. **Count the light:** at 0.5 λ/D no dip exists, yet 1,000 photons show the pair in every night of this model. Try 100 photons, and then a smaller distance.`,
      scope: String.raw`Three limits for two equal points and a round opening: Rayleigh 1.220, Dawes about 1.02 (116 arcseconds divided by $D$ in mm, at 550 nm) and Sparrow 0.947, all in λ/D. Rayleigh’s paper of 1879 speaks of a double line and an opening with straight sides, not of 1.220. Sparrow tested artificial double lines by eye and on photographs, and observers still saw two when the middle was flat. For lines the flat middle comes at 0.830 of Rayleigh’s distance. The “1.26” printed in that paper for the gain should be 1.21.

Unequal stars, moving air and too little light often matter more than the number 1.220. Rayleigh reports from Dawes’s work that a small companion was sometimes hidden by the first ring of a bright neighbour, and that a smaller opening then helped.

We count a peak as the companion’s if it lies at most 0.2 λ/D beyond its place (without blur); farther out it is taken for a ring. If the companion has less than 30% of the main star’s light, the image shows the logarithm of the brightness, from 0.01% to 100%. The rings of the main star then make peaks and dips of their own, so the text compares the light of the two stars at the companion’s place instead. Its words start at 50% (“easily taken for part of a ring”) and 10%; these limits are our choice. The air is a fixed Gaussian blur, shown by its full width at half height. The counting model favours the observer: exactly known pattern, equal stars, known midpoint, no background, and only photons within 3 λ/D of the middle, summed across the line. “Clearly better” means that twice the gain in log-likelihood exceeds 2.71, which one single star passes in about one night in twenty.`,
      viz: rayleighViz,
    },
    {
      num: '7.8', kind: 'Phenomenon', name: 'Double slit with finite slits',
      deps: ['waves-7.5', 'waves-6.2', 'fa-7.2'], see: ['waves-6.3', 'waves-6.14', 'rca-9.2'], tags: ['double slit', 'convolution', 'missing orders', 'coherence'],
      refs: ['Hecht ch. 10 (syllabus guide; not read for this page)', 'Fresnel’s prize memoir in English, in H. Crew (ed.), The Wave Theory of Light (1900), pp. 113–118 (the single slit)', 'The formulas for two slits are derived and computed here from 7.4 and 7.5'],
      links: { 'the single slit': CREW },
      statement: String.raw`Two equal slits of width $a$, with centres a distance $d\ge a$ apart, are lit straight on by one narrow lamp, so that their waves keep step. Far away
$$\begin{aligned}I&=I_0\left(\frac{\sin\beta}{\beta}\right)^{2}\cos^2\delta,\\ \beta&=\frac{\pi a\sin\theta}{\lambda},\quad\delta=\frac{\pi d\sin\theta}{\lambda}.\end{aligned}$$
The first factor is the pattern of one slit, the **envelope**. The second is that of two points. **Order** $m$ is the direction with $d\sin\theta=m\lambda$, where the two points agree. It is **missing** if the envelope is zero there:
$$m\,\frac ad=\pm1,\pm2,\pm3,\dots$$
If $d/a$ = 4, the orders 4, 8, … are missing; if $d/a$ = 2.5, the orders 5, 10, …. The width moves only the envelope, the distance only the fringes.`,
      idea: String.raw`Take one slit and put a copy of it at each of two points. In the language of 7.4, the opening is the **convolution** of a slit with two points. The far field is a Fourier transform, and the transform of a convolution is the product of the transforms. So the *fields* multiply, and with them the brightness.

A product has the zeros of both factors. If a fringe peak and a zero of the envelope meet, the zero wins. The light is not just cut away on the spot: two weak humps stay beside a missing order.

The envelope also slopes across every fringe but the middle one. Inside the middle hump it falls outwards, so the real peaks there lie a little nearer to the centre than their orders. Farther out they can be shifted either way. For $d/a$ = 4 the first three sit at 0.979, 1.951 and 2.900 orders.

A good test is the end of the range. Slits with $d=a$ touch and form one slit of width $2a$. The formula agrees, because $\sin2\beta=2\sin\beta\cos\beta$: every order but the centre is missing.`,
      caption: String.raw`**One slit times two points:** $d/a$ is 4 at the start, and order 4 is missing. Change only the width: the envelope moves, the fringes stay in place. Change only the distance: the reverse. Set 100 and 250 µm: the first missing order is 5. Set both to 100 µm: the slits touch. Then set 50 and 200 µm again and cover one slit: only the envelope remains. With independent lamps there are no fringes either. **Look closely at one order:** at order 3 the peak lies before the mark, at 2.900. At order 4 two unequal humps stay. **Widen the lamp:** the fringes in the middle fade and vanish when the lamp is λ/d wide, here 2.75 mrad. Make it wider: they come back faintly, reversed. The envelope hardly changes.`,
      scope: String.raw`This is the far field (7.3): one metre behind slits 0.5 mm apart that is not yet reached, so the picture assumes a lens of 1 m focal length with the screen in its focus. The same limits as in 7.5 hold for very narrow slits. If $d<a$ the slits would overlap and the formula has no meaning, so the sliders do not allow it.

The formula needs light that keeps step across both slits: one lamp, narrow and parallel to them. The wide lamp in the last mode is a row of independent points of equal brightness (compare 6.14). For two point slits the contrast is $\sin(\pi d\beta/\lambda)/(\pi d\beta/\lambda)$, where this $\beta$ is the width of the lamp in radians. The contrast on the screen is read off our computed pattern in its middle, against the two slits added without interference. It differs slightly from the law because the envelope is smeared as well.

All pictures use 550 nm. In white light only the centre is white, because each colour has its own fringe width. “Stretched” shows the logarithm of the brightness from 0.01% to 100%. No measurements are shown in this lesson.`,
      viz: finiteViz,
    },
  ],
};
