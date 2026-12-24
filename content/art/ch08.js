// ART chapter 8, part a: 8.1, 8.2 and 8.5. Views: ch08.viz.js. Models: ch08a.model.shared.js. Pictures: ch08.data.shared.js.
import { gratingsViz, blurViz, hybridViz } from './ch08.viz.js';

const NGA = 'https://api.nga.gov/iiif/', FULL = '/full/!2400,2400/0/default.jpg';
const GINEVRA = `${NGA}8f29e3c9-a289-4d53-abf0-31a66e9e98fa${FULL}`, CLIFFS = `${NGA}d03eb796-1bff-4221-99a7-58d139d3ec96${FULL}`, LADY = `${NGA}513e34ae-b923-4aed-a85d-453d1a3b4fa3${FULL}`, OPEN = 'https://raw.githubusercontent.com/NationalGalleryOfArt/opendata/main/data/published_images.csv';

export default {
  collection: 'art', chapter: 8, title: 'Spatial frequency, shading and the painter’s tricks',
  summary: String.raw`Any picture is a sum of gratings, from broad to fine, and blurring weakens the fine ones. This view helps to describe Leonardo’s sfumato, a debated account of the Mona Lisa’s smile, and hybrid images that change with distance. Air does something else: it adds light and lowers contrast, so distant hills turn pale and blue. Lambert’s law gives the light and dark of a matt surface, and the eye reads such shading with an expectation about where the light comes from. The last lesson asks which signs of depth a flat canvas can carry and which betray it.`,
  items: [
    {
      num: '8.1', kind: 'Concept', name: 'Images as sums of spatial frequencies',
      deps: ['fa-7.1', 'art-7.3'], see: ['art-7.10', 'imaging-1.3', 'art-7.9'], tags: ['spatial frequency', 'Fourier transform', 'phase'], credit: 'Campbell & Robson, 1968 (gratings and vision); Oppenheim and colleagues, 1979 (phase); Field, 1987 (natural pictures)',
      refs: ['Livingstone (syllabus guide; not read for this page)', 'Field 1987, J. Opt. Soc. Am. A 4, 2379–2394, pp. 2385–2386', 'Oppenheim, Lim, Kopec & Pohlig 1979, Phase in speech and pictures, Proc. ICASSP, p. 632', 'Oliva, Torralba & Schyns 2006, p. 528, footnote 1 (units)', 'Graham & Field 2008, Perception 37, 1341–1352', 'Piotrowski & Campbell 1982; Guyader et al. 2004; Redies et al. 2007 (abstracts)'],
      links: { field: 'https://inc.ucsd.edu/mplab/~marni/Igert/Field_1987.pdf', phase: 'https://dsp-group.mit.edu/wp-content/uploads/2024/11/Proc_Phase_1979.pdf', units: 'http://olivalab.mit.edu/publications/OlivaTorralb_Hybrid_Siggraph06.pdf', art: 'https://people.hws.edu/graham/Graham_perception08.pdf', portrait: GINEVRA, cliffs: CLIFFS, gallery: OPEN },
      statement: String.raw`Take a grey picture $I$ of $N\times N$ pixels, $N$ even. It is **exactly** a sum of gratings, that is, of sine-shaped stripes:
$$\begin{aligned}I(x,y)&=\bar I+\sum_k A_k\cos\theta_k,\\\theta_k&=\tfrac{2\pi}{N}(u_kx+v_ky)+\varphi_k.\end{aligned}$$
$\bar I$ is the mean light. Grating $k$ has $u_k$ stripe pairs across the picture and $v_k$ down it. Its **spatial frequency** is $\sqrt{u_k^2+v_k^2}$ cycles per picture, its amplitude is $A_k$, and its phase $\varphi_k$ says where the stripes lie.
The gratings do not interfere in the energy:
$$\sum_{x,y}(I-\bar I)^2=\sum_kE_k .$$
Here $E_k=\tfrac12N^2A_k^2$ (twice that for the three patterns that are their own mirror image: they change sign from pixel to pixel across, down, or both). So any set of gratings can be taken out and put back without loss.`,
      idea: String.raw`Two different gratings, multiplied pixel by pixel and summed over the whole picture, give zero. So each amplitude can be found alone, by overlapping the picture with that grating, and the energies simply add. A part that holds a share $E$ of the energy has a correlation of $\sqrt E$ with the picture.
But energy does not say what you see. In the portrait the coarsest gratings, below 8 cycles per picture, hold 86% of the energy. Shuffle their phases and the correlation drops to 0.15, yet the face can still be made out. Shuffle the ring from 8 to 32 instead: only 11% of the energy is touched and the correlation stays at 0.89, but the face is badly spoiled.
An edge is not one grating. It needs many of them, of many frequencies, lined up at the same place. That line-up is in the phases. Alan Oppenheim and colleagues showed in 1979 that for many pictures the phases matter more for recognition than the amplitudes.`,
      caption: String.raw`**Keep a ring:** drag the two circles or use the sliders, and see which parts of the picture live there. Look at the ring, then at everything else. Choose “everything” and shuffle the phases in one ring after another: compare the damage you see with the energy. **Add grating by grating:** start with one and move right. Try another order: is it ever ahead of the strongest-first curve? **Swap the phases:** take amplitudes from one painting and phases from the other. Which one do you recognise? Then make all amplitudes equal, or replace more and more phases by random ones.`,
      scope: String.raw`The sum is exact for any finite picture, smooth or not. It treats the picture as if it repeated on all sides, so unequal opposite edges add gratings along the two axes. The mean is always kept. A ring with sharp borders leaves halos beside edges. Fine rings are nearly invisible at their true contrast, so the picture is stretched unless you switch that off, and values that fall outside black and white are clipped on the screen.
Cycles per picture do not change with distance; cycles per degree (7.3) do.
**The fall of the amplitudes is a rule of thumb.** David Field found roughly $1/f$ for six photographs of natural scenes and called the description by no means perfect. Our fits on four paintings gave exponents between 1.4 and 1.6, depending also on crop, window and size. Studies of paintings report values near 1.1 to 1.4; whether paintings fall off faster or slower than natural scenes is given both ways within one paper.
**Phase is not everything.** Nathalie Guyader and colleagues (2004) report that amplitudes alone can be enough to sort scenes quickly into kinds, and Leon Piotrowski and Fergus Campbell (1982) that recognition can survive with very few phase relations kept.
Pictures: Leonardo da Vinci, *Ginevra de’ Benci*, c. 1474/1478, and Thomas Moran, *Green River Cliffs, Wyoming*, 1881. Open access images (CC0), courtesy National Gallery of Art, Washington; turned to grey light and reduced to 256 × 256 pixels by us.`,
      viz: gratingsViz,
    },
    {
      num: '8.2', kind: 'Theorem', name: 'Blur is convolution, a low-pass filter',
      deps: ['art-8.1', 'rca-8.13', 'fa-7.6'], see: ['imaging-1.4', 'imaging-1.2', 'art-7.9', 'art-4.11'], tags: ['convolution', 'Gaussian blur', 'low-pass'], credit: 'A classical fact of Fourier analysis, applied to pictures',
      refs: ['Livingstone (syllabus guide; not read for this page)', 'Proof and all numbers: worked out on this page'],
      links: { portrait: GINEVRA, gallery: OPEN },
      statement: String.raw`To blur a picture $I$, replace each pixel by a weighted mean of its neighbours. If the weights $g$ sum to 1 and are **the same everywhere**, this is the convolution
$$(I*g)(x)=\sum_t g(t)\,I(x-t).$$
Let the picture be periodic. Then every grating stays a grating of the same frequency $f$ and is only multiplied by a number:
$$\widehat{I*g}(f)=\hat g(f)\,\hat I(f).$$
For a Gaussian of width $\sigma$ pixels, and $f$ in cycles per pixel,
$$\hat g(f)=e^{-2\pi^2\sigma^2f^2}.$$
This is positive and falls steadily with $f$: a **low-pass** filter. It is one half at $f\approx0.187/\sigma$. The wider the blur, the narrower the band that is left.`,
      idea: String.raw`Shift a grating a little and you get the same grating times a fixed factor. A blur adds up shifted copies with weights, so it multiplies the grating by the weighted mean of those factors. That mean is $\hat g(f)$. Fine stripes lose most, because their shifted copies cancel.
Positive weights do not guarantee a positive factor. A square or a disc has sharp borders, and near some frequencies most of the copies arrive half a stripe out of step. Then the factor is negative: the stripes return with light and dark exchanged. A lens out of focus averages over a disc and does this too. A Gaussian never does.
Two Gaussian blurs in a row multiply their factors, so their widths combine as $\sigma^2=\sigma_1^2+\sigma_2^2$: 3 then 4 pixels act like 5. To undo a blur you divide by the factor. For $\sigma=2$ that means multiplying by 139 at 0.25 cycles per pixel and by $3.7\times10^8$ at 0.5, so the smallest rounding errors drown the picture.`,
      caption: String.raw`**Two ways to blur:** the first picture is averaged pixel by pixel, without any transform. The dots divide its gratings by those of the original; the green curve is computed from the kernel alone. Change the width and the kernel. Then break the conditions: mirror the edges, or let the blur grow to the right, and the dots leave the curve. **Stripes that swap:** move the gold circle inward to finer stripes and follow one light spoke through the grey zone. Compare the disc with the Gaussian. **Undo the blur:** raise the limit until noise takes over, then store the picture with 16 digits and try again.`,
      scope: String.raw`**Convolution and low-pass are different words.** The picture minus its blur is a convolution as well, and it removes the coarse gratings. The product rule needs a blur that is linear and the same at every place, and a picture that wraps round. With other edges it still holds away from the border, but not for the whole picture. A blur that changes from place to place, as in the eye (8.4), has no single factor for each grating.
Averages must be taken over **light**. Half black and half white gives half the light, which a screen shows with code 188. Averaging the codes gives 128, only 22% of the light.
On whole pixels the formula for the Gaussian is an approximation: for $\sigma=1$ the factor is off by up to 0.007, for $\sigma=1.5$ by 0.000015, from $\sigma=2$ on by less than one part in a hundred million. The curves for the square and the disc are sums over their pixels.
The star has 40 light spokes; the circles near its middle carry finer stripes. Its stripes bend and widen, so the factor for straight gratings is only close, here within about 0.03. The error of the undone picture is compared with the unblurred one, which in real life you do not have. Better methods than a sharp limit exist; none can bring back what rounding has erased without extra knowledge of the picture.
Picture: Leonardo da Vinci, *Ginevra de’ Benci*, open access image (CC0), courtesy National Gallery of Art, Washington; reduced to 256 × 256 pixels by us.`,
      viz: blurViz,
    },
    {
      num: '8.5', kind: 'Method', name: 'Hybrid images',
      deps: ['art-8.2', 'art-7.3'], see: ['art-8.1', 'art-7.2'], tags: ['hybrid image', 'viewing distance', 'hysteresis'], credit: 'Schyns & Oliva, 1994; Oliva, Torralba & Schyns, 2006',
      refs: ['Livingstone (syllabus guide; not read for this page)', 'Oliva, Torralba & Schyns 2006, ACM Trans. Graph. 25, 527–532', 'Brady & Oliva 2012, Front. Psychol. 3, 462', 'Schyns & Oliva 1994 (not read; known from the 2006 paper)', 'US patent 7,783,130 (A. B. Watson), Eq. 11: the model eye'],
      links: { method: 'http://olivalab.mit.edu/publications/OlivaTorralb_Hybrid_Siggraph06.pdf', switch: 'https://bradylab.ucsd.edu/pdfs/BradyOliva2012.pdf', eye: 'https://patents.google.com/patent/US7783130B2/en', ginevra: GINEVRA, lady: LADY, gallery: OPEN },
      statement: String.raw`A **hybrid image** joins the coarse gratings of one picture, $I_1$, with the fine gratings of another, $I_2$. For every grating of frequency $f$,
$$\hat H=\hat I_1\,G_1+\hat I_2\,(1-G_2),$$
$$G_i(f)=2^{-(f/f_i)^2}.$$
Both filters are Gaussian. The **cut** $f_i$, in cycles per picture, is where the gain is one half.
From a distance $D$, a picture of height $h$ spans the angle $a=2\arctan(h/2D)$. A grating of $f$ cycles per picture then has about $f/a$ cycles per degree. Stepping back pushes every grating towards finer stripes on the retina, and beyond the peak of contrast sensitivity (7.3) the finest fade first. So **up close the fine picture tends to win, and from afar only the coarse one is left**.`,
      idea: String.raw`Distance acts as a low-pass filter (8.2) that you control with your feet. The coarse part lies far below the limit of the eye and hardly changes. The fine part is near the limit and fades. A plain average of two pictures does not switch, because each of them has both coarse and fine gratings.
Close up, the coarse picture is still there in full strength. It is not removed but overlooked: the sharp outlines of the fine picture take over, and the rest looks like shading or blotches. This works best when the main features lie on top of each other, so that each picture passes for noise in the other. If $I_1=I_2$ and the cuts are equal, the two filters add up to 1 and the picture comes back unchanged.
Aude Oliva, Antonio Torralba and Philippe Schyns recommend a clear gap between the cuts, such as 16 and 48 cycles per picture. Too much overlap makes the close view ambiguous.`,
      caption: String.raw`**Make one and step back:** the first picture shrinks as it would if you walked away; the second shows what the model eye keeps. Move the distance and watch the orange line fall while the blue one stays. Exchange the faces, move the cuts, then compare with the plain average. With “one face twice”, set both cuts to the same number. **The measured switch:** move along the measured curve. Is there a sharp switch? Compare the two vertical lines, for standing still and for moving away. The next plot shows where the cuts lie for the eye at that distance.`,
      scope: String.raw`**The switch is gradual, and it depends on the past.** Timothy Brady and Aude Oliva showed 18 hybrids of one person’s faces with different *expressions*, cut at 30 and 55 cycles per picture. The task was to say which of two faces the hybrid looked like, so 50% means no preference. The averages never reach 0 or 100%. People walking away kept the fine face 1.07 m longer than people standing still; walking nearer, the shift was 0.11 m and could be chance. The dots are our readings from their Figure 2 (error about 1.5 points); the shift is printed in the paper.
At the 50% point the cut of the fine face lies near 17 cycles per degree, where stripes of good contrast are still visible. So the fine face need not vanish before the coarse one wins. No such curve has been measured for our two paintings. The two experiments also differ by about half a metre at equal angles, so angle alone does not settle it. Shrinking the picture on a screen removes fine detail by itself, as the authors note.
The degrees printed in the paper fit a picture 5.45 cm high, not the stated 10.9 cm. You can try both.
**The model eye** uses typical values of one published formula for contrast sensitivity at threshold, and we treat it as a filter that loses nothing coarser than its peak. It does not predict which face you notice. The size on your screen is right only if you sit about four picture heights away.
Our faces are paintings, not photographs of living people: Leonardo da Vinci, *Ginevra de’ Benci*, and Rogier van der Weyden, *Portrait of a Lady*, c. 1460. We moved, turned and slightly stretched the second so that eyes and mouths meet, and gave both the same mean and contrast. Light below black or above white is clipped. Open access images (CC0), courtesy National Gallery of Art, Washington.`,
      viz: hybridViz,
    },
  ],
};
