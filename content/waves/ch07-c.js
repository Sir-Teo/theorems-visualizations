import { gratingViz, braggViz, babinetViz } from './ch07c.viz.js';

const AMES = 'https://archive.org/download/prismaticanddif00wollgoog/prismaticanddif00wollgoog_djvu.txt', RAY1 = 'https://archive.org/download/scientificpaper01raylgoog/scientificpaper01raylgoog_djvu.txt', RAY3 = 'https://archive.org/download/scientificpapers03rayliala/scientificpapers03rayliala_djvu.txt', RIT = 'https://commons.princeton.edu/josephhenry/rittenhouse/', NIST = 'https://physics.nist.gov/PhysRefData/Handbook/Tables/sodiumtable2.htm';
const BRA1 = 'https://archive.org/download/mathematical-proceedings-cambridge-philosophical-society_1912-1914_17/mathematical-proceedings-cambridge-philosophical-society_1912-1914_17_djvu.txt', BRA2 = 'https://www.xtal.iqf.csic.es/Cristalografia/archivos_10/bragg-article-1915.pdf', XDB = 'https://xdb.lbl.gov/Section1/Table_1-2.pdf', CODATA = 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt';
const BAB = 'https://archive.org/download/comptesrendusheb04scie/comptesrendusheb04scie_djvu.txt', EXT = 'https://arxiv.org/pdf/0908.1726';
const HECHT = 'Hecht ch. 10 (syllabus guide; not read for this page)';

export default {
  collection: 'waves', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Model', name: 'Diffraction gratings',
      deps: ['waves-7.4', 'waves-6.1'], see: ['xtal-6.1', 'waves-6.10'], tags: ['grating', 'resolving power', 'spectroscopy'], credit: 'David Rittenhouse, 1786 (hairs on two screws); Joseph von Fraunhofer, 1821–22 (measured law); Lord Rayleigh, 1879–88 (resolving power)',
      refs: [HECHT, 'Fraunhofer’s memoirs in J. S. Ames (ed.), Prismatic and Diffraction Spectra (1898), pp. 21–30, 50–57', 'Rayleigh, Scientific Papers I, p. 424, and III (Wave Theory of Light, 1888), pp. 107–111', 'Rittenhouse & Hopkinson, An Optical Problem, Trans. Am. Phil. Soc. 2 (1786) 201–206 (not read; known from the Princeton page)', 'NIST, Handbook of Basic Atomic Spectroscopic Data, sodium'],
      links: { 'Fraunhofer in English': AMES, 'Rayleigh 1879': RAY1, 'Rayleigh 1888': RAY3, 'Rittenhouse’s grating': RIT, 'sodium lines': NIST },
      statement: String.raw`Light of wavelength $\lambda$ falls straight on $N$ equal slits, evenly spaced with **period** $d$. Far away, at the angle $\theta$, the brightness is that of one slit, $I_1(\theta)$, times a factor:
$$I=I_1\left[\frac{\sin(Np)}{\sin p}\right]^2,\qquad p=\frac{\pi d\sin\theta}{\lambda}.$$
The factor has main peaks of height $N^2$ where
$$d\sin\theta=m\lambda,\qquad m=0,\pm1,\pm2,\dots$$
Only the period sets these places, not the width of the slits. The darkness beside a peak is $\lambda/(Nd)$ away in $\sin\theta$. At a fixed period the peaks therefore sharpen as $1/N$.
**Rayleigh’s measure:** two equal lines count as separated when the peak of one falls on the first darkness of the other. A perfect, fully lit grating then needs
$$mN\ge\frac{\lambda}{\Delta\lambda}.$$`,
      idea: String.raw`**Why sharp peaks?** At $d\sin\theta=m\lambda$ neighbouring slits differ by whole wavelengths and all $N$ waves add in step. Turn a little further, until the first and the last slit are one more wavelength apart. Now each slit in the first half has a partner in the second half with the opposite phase, and nothing is left. The wider the grating, the smaller this turn.
**Why only $mN$?** In order $m$ the waves from the two ends differ by about $mN$ wavelengths. A change of $\lambda$ by the part $1/(mN)$ moves this by one whole wavelength, which is the step from peak to darkness.
**Two different jobs.** The *spread* of colours over the angle, $m/(d\cos\theta)$, depends on the period. *Sharpness* depends on the whole width $Nd$. Halve the grating and the spread stays, but the resolving power halves. Since $mN\lambda=Nd\sin\theta$ for light falling straight on, the resolving power is below $W/\lambda$ for a grating of width $W$, and below $2W/\lambda$ if the light may also arrive at a slant: 84,900 for 25 mm at 589 nm.
**First gratings.** Rittenhouse stretched hairs, 1/250 inch apart, between two fine screws. Fraunhofer wound wires in the same way and measured the angles with a theodolite.`,
      caption: String.raw`**Add slits:** move $N$ up with the period fixed. The peaks stay in place and get narrower. Then keep the total width: now more slits push the orders apart, but the distance to the first darkness stays at $1/48=0.0208$.
**Split the sodium pair:** raise $N$ to about 1,000: a shallow dip appears. Go back to 500 lines and take order 2 or 3: it appears again. Change the lines per mm: the pair moves apart in the telescope, but the dip stays. Then take about 1,500 lines in order 1, choose *each line off by itself* with an error of 10%: the peaks lose height, yet the dip stays. Choose *errors add up*, and rule a few gratings.
**Fraunhofer’s wires:** the measured dots lie where $m$ times the first sine puts them. Step through the ten gratings. Then take the opening or the wire alone as $d$: the common wavelength is gone.`,
      scope: String.raw`**The model** is scalar, for the far field and point slits: real slits multiply the peaks by the pattern of one slit and can wipe out an order. The total light grows as $N$, not as $N^2$; the pictures are scaled to the peak. Rayleigh’s measure is a convention, for a perfect grating and a narrow entrance slit. At $mN=986$ the light between the two sodium lines falls to 81% of the peaks.
**Errors.** Each line (or each gap) gets a random Gaussian error; the size on the slider is its standard deviation. Errors that do not add up send light elsewhere, while the peak keeps its width. When they add up, the line shape itself breaks. Every number belongs to the one ruling on screen.
**Fraunhofer’s numbers** were read on the page images of the 1898 translation. We used 1 Paris inch = 27.07 mm. With the period as $d$, Fraunhofer’s ten gratings give 588.2 to 589.6 nm for D; the mean of the pair today is 589.3 nm. For gratings 2 to 10 Fraunhofer printed only the product of period and sine, and we divide it by the period to get the sine. D appears as one line there.
**Priority.** The Princeton page says that Rittenhouse found angles in whole multiples of the first; we did not read the paper of 1786.`,
      viz: gratingViz,
    },
    {
      num: '7.10', kind: 'Law', name: 'Bragg’s law',
      deps: ['waves-7.9'], see: ['xtal-6.2', 'xtal-6.4', 'xtal-6.10', 'waves-6.11'], tags: ['x-rays', 'crystals', 'interference'], credit: 'W. L. Bragg, read 11 November 1912, printed 1913; the discovery of the X-ray patterns: Friedrich, Knipping & Laue, 1912',
      refs: [HECHT, 'W. L. Bragg, The Diffraction of Short Electromagnetic Waves by a Crystal, Proc. Camb. Phil. Soc. 17 (1913) 43–57, pp. 43–49', 'W. H. Bragg & W. L. Bragg, X Rays and Crystal Structure (1915), pp. 17–19, 92–95, 110–111, 124–125', 'X-Ray Data Booklet (LBNL), table 1-2', 'CODATA constants, NIST (lattice of silicon)', 'Friedrich, Knipping & Laue 1912 (not read; known from Bragg’s paper)'],
      links: { 'Bragg 1913': BRA1, 'the Braggs’ book, 1915': BRA2, 'X-ray energies': XDB, 'constants': CODATA },
      statement: String.raw`X-rays of one wavelength $\lambda$ meet a crystal. Take any family of equal, parallel planes of atoms, a distance $d$ apart. A strong beam can leave these planes only like the reflection from a mirror, and only at the **glancing angles** $\theta$ with
$$2d\sin\theta=n\lambda,\qquad n=1,2,3,\dots$$
Here $\theta$ is measured from the plane, not from its normal, so the beam is turned by $2\theta$. If $\lambda>2d$ there is no such angle at all.
The law assumes that the wavelength does not change, that the order is perfect, that many planes take part, and that each plane scatters only a small part of the beam. It tells *where* strong beams can stand. How strong they are, and whether they are there, depends on the atoms within one repeat.`,
      idea: String.raw`**One plane** is a weak mirror for every angle: at equal angles all its atoms have equal paths, however they are arranged in the plane.
**Two planes.** The ray that goes one plane deeper runs $d\sin\theta$ further on the way in, and the same again on the way out. If this extra path is a whole number of wavelengths, the two waves add.
**Many planes.** If the extra path is a little wrong, the error grows from plane to plane. The chain of arrows curls up, and the sum stays small. This is why turning the crystal shows almost nothing until the right angle comes: with $N$ planes a peak is about $0.89\lambda/(2Nd\cos\theta)$ wide.
**What it gave.** Bragg’s paper of 1912 explains the spots found by Friedrich, Knipping and Laue by “the reflection of the pulses in the incident beam” in planes of the crystal. There the angle is taken from the normal, and the formula has a cosine. With a known $d$, the angles give wavelengths; with a known wavelength, they give $d$. The first $d$ came from counting atoms in a weighed crystal.`,
      caption: String.raw`**Turn the crystal:** move $\theta$ slowly up from 14.5° to 16°. The chain of arrows uncurls when the gold mark reaches the end of the red path. Go to the next order: there are two marks. Then shift the planes by 5%, and by 10%: the higher orders die first. With no shift, raise $\lambda$ to 6.5 Å: beyond the beam straight on near 2°, only ripples are left. Just above 5.64 Å ten planes still show the flank of order 1 near 90°; take 60 planes and it shrinks.
**The Braggs’ three angles:** the black points should lie on the gold zero line. Take the best wavelength, then compare the purple points of the rival rule. Change Avogadro’s number and take the best wavelength again: the misses are as before, but the wavelength has moved.
**What stands between the planes:** rock salt has weak odd orders. Take potassium chloride: they vanish. Take silicon: orders 2 and 6 vanish. Now move the second layer yourself: strengths change, places do not.`,
      scope: String.raw`**Weak scattering.** In a perfect thick crystal the beam is used up in the first few thousand planes, and the peaks stop getting sharper. The rise near 2° at long wavelengths is order zero, the beam that goes straight on.
**First mode:** equal planes with $d=2.82$ Å, the cube planes of rock salt; the shifts are Gaussian. The drawing has only a few of the planes.
**Three angles.** 5.9°, 11.85° and 18.15° are the Braggs’ values for palladium rays on rock salt. They took $d=2.81$ Å and printed 0.576 Å, from the first order alone. The bars of ±0.05° are our guess from the printed digits. The palladium line today is the weighted mean of two, 0.5869 Å. Our count of atoms uses 58.44 g/mol, 2.17 g/cm³ and half a formula unit to each small cube. Three small angles are a mild test against the rival rule: at best the sines miss by 0.09°, the plain ratio by 0.16°.
**Strengths** compare the number of electrons, 10 for Na⁺ and 18 for Cl⁻ and K⁺; the Braggs used atomic weights and saw that potassium chloride lacks the irregular orders of rock salt. The repeat $d$ runs from one layer to the next of the same kind: 3.136 Å in silicon (111), where copper rays of 1.5406 Å give the first order at 14.22°. Real strengths also fall with angle and heat. In real silicon the second order is almost absent, not exactly.
**More than mirrors.** Other directions need the full lattice (Laue’s conditions). The two descriptions agree.`,
      viz: braggViz,
    },
    {
      num: '7.11', kind: 'Theorem', name: 'Babinet’s principle',
      deps: ['waves-7.2'], see: ['waves-7.9'], tags: ['complementary screens', 'diffraction', 'extinction'], credit: 'Jacques Babinet, 1837',
      refs: [HECHT, 'J. Babinet, Mémoires d’optique météorologique, Comptes rendus 4 (1837) 638–648, pp. 638–645 read', 'Rayleigh, Scientific Papers III (Wave Theory of Light, 1888), p. 108', 'García de Abajo et al., Diacritical study of light, electrons, and sound scattering by particles and holes, arXiv:0908.1726, Appendix A', 'Fraunhofer in Ames (1898), pp. 28–29'],
      links: { 'Babinet 1837': BAB, 'Rayleigh 1888': RAY3, 'exact forms': EXT, 'Fraunhofer’s gratings': AMES },
      statement: String.raw`Two flat screens are **complementary** if at each point exactly one of them is open: a hole in a plate, and a disc that would just fill it. Let $U_1$ and $U_2$ be the fields behind them for the same incoming wave, and $U_0$ the field with no screen. In the scalar theory with Kirchhoff’s boundary values,
$$U_1+U_2=U_0$$
at **every** point behind the screens, near or far.
It follows that wherever the free beam brings no light, $U_0=0$, we have $U_1=-U_2$ and equal brightness:
$$|U_1|^2=|U_2|^2.$$
This is a statement about fields. Where $U_0$ is not zero, the two patterns may differ completely, and in general the two brightnesses do not add up to the free one.`,
      idea: String.raw`**Why the fields add.** In Kirchhoff’s theory the field behind a screen is a sum over its open parts. The open parts of the two screens together make up the whole plane, and the sum over the whole plane is the free wave.
**Why an obstacle shines sideways.** A clean, wide beam sends nothing to a point far off its axis, because the parts of the wave cancel there. A small obstacle takes some parts away, and what they used to cancel is left over. Babinet put it this way in 1837: the effect of the small opaque body is “exactly the same” as that of an equal opening. The remark was meant for the coronas around sun and moon, for dust, hairs and spider threads.
**Use.** A hair of 80 µm in a red laser beam (633 nm) has its first dark bands 15.8 mm from the centre at 2 m, as a slit of 80 µm would have.
**Twice its shadow.** A large black disc absorbs the light that falls on it. It also spreads as much light as a hole of its size would let through. A detector that refuses the spread light misses twice the area of the disc.`,
      caption: String.raw`**Swap the screens:** compare the two pictures away from the centre, then move the probe to 0. Reduce the beam to 5 widths: the region where they differ grows. Give the beam a sharp edge: its own rings now spoil the equality far out as well.
**Add the fields:** near the screens, slit and wire look quite different, yet the arrows always add up to the free beam. Slide $a^2/(\lambda L)$ down to its smallest value, with the probe at 0.5: the free beam stays in the middle, and the two arrows become opposite. Then add the brightnesses instead and move the probe back to 0.
**Twice its shadow:** close the stop. The missing light rises from 1 towards 2 areas of the disc. Then put the hole in its place: the same rings, without the direct beam that passes beside the disc.`,
      scope: String.raw`**Which theory?** $U_1+U_2=U_0$ rests on Kirchhoff’s boundary values, which are a good guess for screens much larger than a wavelength. For real light the exact form holds for thin, perfectly conducting screens, and it also exchanges the two polarisations. For sound, hard and soft walls change places. Thick or absorbing bodies follow the principle only approximately.
**“Away from the beam” needs a clean beam.** Our soft beam is a Gaussian $\exp(-\pi r^2/s^2)$. The colours in the pictures run over six powers of ten, from 1/10,000 to 100 times the centre of the opening’s pattern; brighter light is cut off. $a$ is the width of the bar, of a grain and of the disc; the triangle has sides of $1.4a$.
**The second mode** computes three things separately: the slit by a sum over the opening, the wire by a sum over all the rest, and the free beam (20 widths of the slit) from its formula. The brightness scale is logarithmic.
**The factor two** holds for a disc much larger than the wavelength, in a beam that itself fits well inside the stop. We derive it here from the principle; the literature on it was not read.
**History.** We read Babinet’s pages 638 to 645. The rule for the size of the pattern on page 645 does not agree with the first dark band used here. Fraunhofer had noted earlier that, for gratings with wires thinner than the openings, the bands follow from the width of the wire.`,
      viz: babinetViz,
    },
  ],
};
