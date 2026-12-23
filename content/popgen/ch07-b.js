// Population genetics, chapter 7, part b: 7.6 to 7.10. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { clineViz, shiftViz, surfViz, tensionViz, waveViz } from './ch07b.viz.js';

const BOOK = 'https://felsenst.github.io/pgbook/pgbook.pdf', BARTON = 'https://www.nature.com/articles/hdy197987.pdf', MALLET = 'https://www.nature.com/articles/hdy198631.pdf', BUTTERFLIES = 'https://doi.org/10.5061/dryad.c157v0v', BLUM = 'https://doi.org/10.1111/j.0014-3820.2002.tb00125.x';
const FELS = 'Felsenstein, Theoretical Evolutionary Genetics (2019)', GUIDE = 'Nielsen–Slatkin (syllabus guide; not read for this page)', THUR = 'Thurman, Szejner-Sigal & McMillan 2019, data, Dryad (CC0); the article, J. Evol. Biol., read as abstract only';

export default {
  collection: 'popgen', chapter: 7,
  items: [
    {
      num: '7.6', kind: 'Model', name: 'Clines and their characteristic width',
      deps: ['popgen-5.7', 'mathbio-8.8'], see: ['popgen-4.9', 'popgen-7.10', 'pde-3.1'], tags: ['cline', 'dispersal', 'selection'], credit: 'Haldane, 1948 (step environment); Slatkin, 1973 (characteristic length)',
      refs: [GUIDE, `${FELS}, IV.11, pp. 201–211`, 'Haldane 1948, The theory of a cline, J. Genet. 48, 277', 'Slatkin 1973, Genetics 75, 733 (abstract)', 'Barton 1979, Heredity 43, 341', 'Mallet 1986, Heredity 56, 191 (scoring of the pattern, dispersal)', THUR],
      links: { 'theory (Felsenstein)': BOOK, 'Haldane 1948': 'https://www.ias.ac.in/article/fulltext/jgen/048/03/0277-0284', 'characteristic length': 'https://doi.org/10.1093/genetics/75.4.733', 'hybrids less fit': BARTON, 'butterfly data': BUTTERFLIES, 'the butterflies’ genetics': MALLET },
      statement: String.raw`A **cline** is a smooth change of an allele frequency $p$ across the land. Let $\sigma^2$ be the variance, along one axis, of the distance between parent and offspring in one generation, and define the **width** as $w=1/(\text{steepest slope})$. For weak selection $s$ per gene copy:

- If A gains $s$ on one side of a sharp boundary and loses $s$ on the other,
$$w=\sqrt3\,\frac{\sigma}{\sqrt s}\approx1.73\,\frac{\sigma}{\sqrt s}.$$
- If the land is the same everywhere but hybrids have fitness $1-s$ against 1,
$$w=\sqrt8\,\frac{\sigma}{\sqrt s}\approx2.83\,\frac{\sigma}{\sqrt s}.$$
- If two different groups met $t$ generations ago and only mix,
$$w=\sqrt{2\pi t}\;\sigma,$$
and it widens for ever.

An isolated good patch, with equal and opposite selection outside, keeps the allele only if it is longer than
$$\frac{\pi}{2\sqrt2}\,\frac{\sigma}{\sqrt s}\approx1.11\,\frac{\sigma}{\sqrt s}.$$`,
      idea: String.raw`**Why $\sigma/\sqrt s$.** Selection needs about $1/s$ generations to act. In that time a line of descent wanders about $\sigma\sqrt{1/s}$. A change of the land over less than this distance is blurred.

**Why $\sqrt3$.** At rest, dispersal and selection balance:
$$\tfrac{\sigma^2}2p''+s\,p(1-p)=0\quad(x>0).$$
Multiply by $p'$ and integrate from $x$ to infinity, where $p=1$ and $p'=0$:
$$\tfrac{\sigma^2}4p'^2=s\int_p^1z(1-z)\,dz.$$
By symmetry $p=\tfrac12$ at the boundary. There the integral is $\tfrac1{12}$, so $p'=\sqrt{s/3}/\sigma$. For poor hybrids the pull is $s\,p(1-p)(2p-1)$; the same steps give $p'=\sqrt{s/8}/\sigma$.

**Why a least patch.** While A is rare it grows like a wave $\cos(kx)$ inside the patch and falls like $e^{-kx}$ outside, with $k=\sqrt{2s}/\sigma$. The two pieces fit together at the edge $a$ only if $\tan(ka)=1$, so the whole length is $2a=\pi/(2k)$. In a shorter patch the losses outside win.`,
      caption: String.raw`**What keeps a cline:** the curve is the formula, the dots are a run with whole generations of selection and dispersal. Make dispersal larger, then selection stronger. Raise $s$ to 0.5: the run is now clearly wider than the formula, which needs weak selection. Compare the three causes; only plain mixing keeps widening. **How small a home:** shorten the patch until the allele is lost, then switch on the coast: half the length is enough there, since nobody is lost on the sea side. **Butterflies of Panama:** move centre and width to the points. Then change the shape. The red line is the limit for the centre and width you choose together; the grey one is the limit for a width alone, when the centre is fitted again. All three shapes can be brought under the red line, so the shape alone does not say what keeps this cline. The assumed dispersal decides what selection you would read from the same width.`,
      scope: String.raw`**Conventions.** Width is one over the steepest slope. Other authors use the distance from 25% to 75%: for the symmetric step that is $1.13\,\sigma/\sqrt s$. Felsenstein and Barton write $m$ for our $\sigma^2$; Haldane's $m$ is the root mean square distance in the plane.

**The runs** use Gaussian dispersal and no chance. "Lost" means that the resting state is zero; near the critical length this takes very long.

**The butterflies** are *Heliconius erato*: 508 scored animals from 17 sites, collected in 2015 by Thurman, Szejner-Sigal and McMillan (CC0) and counted by us. A black hindwing means two melanic alleles, a shadow bar one; Mallet's crosses support one gene. Distance is measured due east, though the isthmus bends, so the width across the zone is somewhat different. Sites scatter about twice as much as sampling luck allows. We took this scatter from the best of the three shapes, the environment step with a misfit of 65, and set limits at the 5% level (F test): 98 for a chosen pair of centre and width, 85 for a width with its best centre. The site far in the west (El Valle, 14%) lies off every curve.

**No boundary was found here.** Mallet saw no obvious change of the environment at this zone in the 1980s and proposed that birds spare whichever pattern is common. That is closer to lesson 7.10. The zone has also moved, so none of the three resting pictures is the whole story. Mallet measured $\sigma$ = 0.29 km, thought it too low, and cited 10 km as another expert's guess.

A real example with a guess in it: Haldane put deer-mouse selection near 0.001 from a zone about 15 miles wide and a dispersal of half a mile, a figure Haldane called uncertain by a factor of two or more.`,
      viz: clineViz,
    },
    {
      num: '7.7', kind: 'Model', name: 'Wave of advance of an advantageous allele (Fisher 1937)',
      deps: ['popgen-4.2', 'mathbio-8.9'], see: ['popgen-7.9', 'popgen-6.1', 'pde-3.1'], tags: ['travelling wave', 'advantageous allele', 'genetic drift'], credit: 'Fisher, 1937; Kolmogorov, Petrovsky & Piskunov, 1937; Bramson (the logarithmic lag)',
      refs: [GUIDE, `${FELS}, IV.12, pp. 209–211`, 'Brunet & Derrida 1997, Shift in the velocity of a front due to a cut-off, Phys. Rev. E 56, 2597', 'Ebert & van Saarloos 2000, Front propagation into unstable states (abstract)', 'Roberts 2013, A simple path to asymptotics for the frontier of a branching Brownian motion, Ann. Probab. 41, 3518', 'Fisher 1937; Kolmogorov, Petrovsky & Piskunov 1937; Bramson (not read; known from the sources above)'],
      links: { 'theory (Felsenstein)': BOOK, 'missing last copies slow the front': 'https://arxiv.org/pdf/cond-mat/0005362', 'slow approach to the speed': 'https://arxiv.org/pdf/cond-mat/0003181', 'the logarithm, proved': 'https://arxiv.org/pdf/1106.4771' },
      statement: String.raw`Let a new allele have a small advantage $s$ per copy and let offspring settle with variance $\sigma^2$ per generation along a line. In a very large population
$$\begin{aligned}\frac{\partial p}{\partial t}&=D\,\frac{\partial^2p}{\partial x^2}+s\,p(1-p),\\D&=\frac{\sigma^2}2.\end{aligned}$$
Waves of fixed shape exist for every speed from
$$c^*=2\sqrt{sD}=\sigma\sqrt{2s}$$
upwards. **A steep start**, such as an allele confined to one end of the land, approaches the least speed $c^*$, slowly and from below:
$$\begin{aligned}c(t)&\approx c^*-\frac{3}{2k^*t},\\k^*&=\sqrt{s/D}.\end{aligned}$$
A start with a tail $e^{-kx}$ flatter than $k^*$ runs faster for ever:
$$c=Dk+\frac sk>c^*.$$
In a row of demes that send $m/2$ of their members to each side, $\sigma^2=m$ and $c^*\approx\sqrt{2ms}$ demes per generation.`,
      idea: String.raw`**The tip leads.** Far ahead, $p$ is tiny and $1-p\approx1$. There a tail $e^{-k(x-ct)}$ must grow at the rate $kc=Dk^2+s$. So $c=Dk+s/k$. This is large for flat tails and for very steep ones; the least value is $2\sqrt{sD}$, at $k^*=\sqrt{s/D}$. The bulk behind only follows: the wave is **pulled**.

**Why a flat tail is fast.** The allele is already present ahead and grows on the spot. Nothing carries it there. It is like a row of lamps switched on one after another.

**Why the approach is slow.** A steep start has to build its tail from the front of the wave outwards. This leaves the wave behind a steady runner by about $\frac3{2k^*}\ln t$. The lag grows without limit, but the speed still tends to $c^*$. The full argument is not given here; Roberts gives a short proof for a related branching process.

**Why small demes are slow.** Copies come in whole numbers. Beyond the last copy the tail is not thin but empty. Brunet and Derrida cut the tail at a frequency $\varepsilon$, here $1/(2N)$, and lose a part of the speed that shrinks only like $1/(\ln\varepsilon)^2$.`,
      caption: String.raw`Press play; each run lasts $60/s$ generations. **Time the wave:** the orange runner keeps the speed $2\sqrt{sD}$ and pulls slowly ahead of the wave. Read the measured speed near the start and near the end. Double $s$ and compare; then change $m$. **A start with a long tail:** the frequencies now stand on a log scale, where the tail is a straight line. At steepness 0.5 the wave is faster than $2\sqrt{sD}$. Raise the steepness to 1 and beyond: now every start gives nearly the same speed. **Small demes:** the green line is the same wave without chance. Lower $N$ from 10,000 to 10 and watch the front fall behind it and turn ragged. New random numbers give another speed; the bars show how much.`,
      scope: String.raw`The formula needs weak selection, many demes within the width of the wave, no drift and the same land everywhere. On a row of demes the least speed is not exactly $\sqrt{2ms}$; the green line is computed for the row itself, and the measured speed should be compared with that. In the two modes without chance the demes are treated as infinitely large.

**Genic selection.** The advantage is per copy. For a recessive advantage, with growth $s\,p^2(1-p)$, a wave exists too: in our solution a steep start moves at 0.706 in units where $s=D=1$, against $1/\sqrt2=0.707$. Its rare copies hardly grow, so it is pushed by the bulk. Felsenstein's text says that such a wave does not exist; our solution disagrees.

**Drift.** The slowed speeds are our own runs of 60 each at $m=0.1$. Felsenstein reports that Slatkin and Charlesworth found about half the predicted speed in finite demes in 1978; we did not read that paper. The cut-off formula is meant for many copies and fails for small $N$.

**Time is short in nature.** A wave needs far more than $1/s$ generations to come near its final speed, so an observed spread is usually slower than $2\sqrt{sD}$ even without drift. Long jumps of a few animals can make it faster; the model leaves them out. The original papers of 1937 were not read for this page.`,
      viz: waveViz,
    },
    {
      num: '7.8', kind: 'Hypothesis', name: 'Shifting balance theory',
      deps: ['popgen-7.2', 'popgen-4.10'], see: ['popgen-4.9', 'popgen-7.10', 'popgen-6.3'], tags: ['shifting balance', 'fitness peaks', 'subdivided populations'], credit: 'Wright, 1932',
      refs: ['Ewens §1.7 (syllabus guide; not read for this page)', 'Wright 1932, Proc. 6th Int. Congr. Genetics 1, 356 (pp. 363–366)', 'Coyne, Barton & Turelli 1997, Evolution 51, 643 (abstract)', 'Wade & Goodnight 1998, Evolution 52, 1537 (abstract)', 'Wade 2013, Phase III of Wright’s shifting balance process (abstract, introduction, part of the discussion)', 'Barton 2016, Sewall Wright on evolution in Mendelian populations and the shifting balance, Genetics', 'Blum 2002, Evolution 56 (abstract)', 'Mallet 2010, Shift happens!, Ecol. Entomol. (abstract)', 'Coyne, Barton & Turelli 2000, Evolution 54, 306 (not read)'],
      links: { 'Wright 1932': 'http://www.esp.org/books/6th-congress/facsimile/contents/6th-cong-p356-wright.pdf', 'the critique of 1997': 'https://doi.org/10.1111/j.1558-5646.1997.tb03650.x', 'Wade and Goodnight 1998': 'https://doi.org/10.1111/j.1558-5646.1998.tb02235.x', 'Wade on phase III': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3673033/', 'Barton in 2016': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4701094/', 'a moving butterfly zone': BLUM, 'Mallet 2010': 'https://doi.org/10.1111/j.1365-2311.2009.01137.x' },
      statement: String.raw`Selection climbs to the nearest peak of fitness and stays there, even when a higher peak lies beyond a valley. Wright proposed how a species split into many small, partly isolated groups could still get across:

- **Phase I:** in one small group, chance carries gene frequencies down through the valley.
- **Phase II:** selection there climbs the higher peak.
- **Phase III:** that group grows, sends out migrants and draws the others over.

The page uses the smallest model with a valley, one gene with fitness
$$\begin{array}{ccc}AA&Aa&aa\\1+t&1-s&1\end{array}$$
in 20 demes. That chance can cross such a valley is a result, and it needs small demes or shallow valleys. That the whole process explains much of **adaptation in nature** is a hypothesis, and disputed.`,
      idea: String.raw`**Crossing.** Below the frequency $s/(2s+t)$ a copy of A sits mostly in poor hybrids, and selection removes it. Only drift can lift it past this point. For $t=0$ and $s=0.05$ one new copy crosses 0.73 times as often as a neutral copy in a deme of 10 adults, 0.50 times in 20, 0.15 times in 50 and 0.016 times in 100.

**Export pulls both ways.** Migrants must leave the new peak in numbers large enough to lift a neighbour over the same floor. But migrants also arrive from the old peak. With $s=t=0.05$ and 20 demes in a ring, the peak stays confined up to $m=0.012$, takes over from 0.013 to 0.025, and is lost from 0.03. Where migrants go to any deme, the exported copies are thinned out over all 19 others, and without chance the peak never takes over.

**What the debate is about.** Coyne, Barton and Turelli accept that phases I and II can happen under some conditions. They see two obstacles to phase III and find few facts explained better by the three phases than by simple selection in a large population. Wade and Goodnight (1998) hold that local extinction and resettlement are common, and that drift within demes can turn hidden interactions between genes into variation that selection can use. Wade adds that demes differ in how many migrants they send.`,
      caption: String.raw`**Cross the valley:** set the depth to 0 and count; then deepen it and make the deme larger. The green paths vanish quickly. **Export the higher peak:** the higher peak is a deme in which all copies are A. Leave both heights at $s=t=0.05$, start in the ring and move $m$ slowly from left to right: A stays in its deme, takes over, is lost. Switch to islands: at these heights no $m$ works as long as chance is left out. Now switch on the added assumption that demes on the higher peak send out more. In the ring the window of success opens wide. It is an assumption, and here you decide how strong it is. Then try a shallower valley: at $s=0.01$ islands succeed too for some $m$. **All together:** here mutation, drift, selection and migration all act, and the added assumption, if switched on, always means four times as many migrants. Compare 10 with 100 adults per deme, then many migrants with few. The orange line shows the same number of animals without any division.`,
      scope: String.raw`**A teaching model.** One gene with two alleles has one valley. Wright spoke of a field of very many gene combinations. Fitness values, 20 demes and the starting deme are our choices, and the limits quoted for $m$ belong to $s=t=0.05$ only. Simulated runs, here and in the other lessons of this part, illustrate a claim; they prove nothing. With chance included, the limits blur: small demes sometimes shift where the average rule says "lost". In our runs with 10 or 20 adults per deme and little migration, islands even shift more often than the ring: there several demes can cross on their own, and each one helps all the others.

**The added assumption.** Wright wrote that a race on a higher peak "will expand in numbers". In the model a deme sends out more only while its mean fitness is above that of the old peak, in proportion to the gain.

**The mutation rate** in the last mode is $10^{-4}$ per copy, far above usual rates for one site, so that something happens within 4,000 generations. The comparison with an undivided population uses the diffusion formula.

**Evidence, claimed and doubted.** Mallet (1986, 2010) and Blum (2002) have proposed warning-coloured *Heliconius* butterflies as a case. Blum found a zone between two colour patterns that had moved about 47 km in 17 years and called this largely consistent with conditions for phase III. A moving zone shows spread; it does not show that drift made the pattern. Barton wrote in 2016 that it is not clear whether the mechanism operates in nature, and that the roles of fitness peaks and gene flow remain open questions. The papers of 1997 and 1998, Blum's and Mallet's of 2010 were read as abstracts only.`,
      viz: shiftViz,
    },
    {
      num: '7.9', kind: 'Phenomenon', name: 'Allele surfing at expanding range edges',
      deps: ['popgen-7.7', 'mathbio-8.11'], see: ['popgen-2.2', 'stoch-7.4'], tags: ['range expansion', 'genetic drift', 'gene surfing'], credit: 'Edmonds, Lillie & Cavalli-Sforza, 2004; Klopfstein, Currat & Excoffier, 2006; Hallatschek, Hersen, Ramanathan & Nelson, 2007 (colonies)',
      refs: [GUIDE, 'Edmonds, Lillie & Cavalli-Sforza 2004, Mutations arising in the wave front of an expanding population, PNAS 101, 975', 'Klopfstein, Currat & Excoffier 2006, Mol. Biol. Evol. 23, 482 (abstract)', 'Hallatschek, Hersen, Ramanathan & Nelson 2007, Genetic drift at expanding frontiers promotes gene segregation, PNAS 104, 19926', 'Korolev, Avlund, Hallatschek & Nelson 2010, Genetic demixing and evolution in linear stepping stone models, Rev. Mod. Phys. 82, 1691 (introduction, parts)'],
      links: { 'mutations in the wave front': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC327127/', 'near the edge': 'https://doi.org/10.1093/molbev/msj057', 'colonies of two colours': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2148399/', 'a line of demes': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2975585/' },
      statement: String.raw`When a population spreads into empty land, the few individuals at the edge are the parents of almost everybody further out. A **neutral** variant that happens to sit there can be carried along with the front and become common far from where it arose. This is **surfing**. It has two marks:

- **Sectors.** Neighbours at the edge soon share an ancestor, so a mixed front separates into stripes.
- **Rare large successes.** In the runs of Edmonds and colleagues 82% of new variants at the front died out. A few reached a share that drift in settled land rarely gives so soon.

If the edge keeps its length, borders meet and vanish; after $t$ rows of our model the expected number falls like
$$\frac{1}{\sqrt{t}}.$$
If the edge grows longer in proportion to $t$, some borders are carried apart for ever.`,
      idea: String.raw`**The edge is a small population.** Every generation the new ground is filled from the outermost strip alone. Drift there is strong, even if millions live behind. Behind the front the land is full, a newcomer finds no room, and the pattern freezes. Hallatschek and colleagues compare it with a carpet knitted from the inside to the outside.

**Counting borders.** Follow two neighbouring places back in time. Their lines of descent are two random walks. A border remains only as long as they have not met. For walks on a line the chance of not having met after $t$ steps falls like $1/\sqrt t$. On a round colony the ground between them stretches while they walk: the random steps add up to a distance of order $\sqrt t$, but the edge grows like $t$. The stretching wins, and some lines never meet.

**Surfing is not selection.** In every picture here the variants are equally fit. Yet the outcome, one variant common across a wide region and absent elsewhere, looks like the mark of a local advantage. That is why the history of a species must be known before a high frequency is read as adaptation.`,
      caption: String.raw`**Two strains:** pull the number of rows back to 0 and let the colony grow. Mixed founders turn into sectors. Try other random numbers: which strain wins where is luck. Then choose the straight edge and compare the two averages. Give every founder its own colour and see how few still have descendants at the edge. **One mutant:** press restart and play. The run with which the page opens is a chosen one that went well; press "Other random numbers" several times to see others. Our mutant sits in the very outermost column, the best place there is, and survives more often than not (52% of our runs). Start it one column behind and only 29% survive; further back, or on land that is already full, the long rides disappear.`,
      scope: String.raw`All drawings are our own simulations; no photograph is copied.

**The colony** is a toy: each new place copies one of the two nearest places of the row before, and a longer edge gets extra copies. Its borders wander like simple random walks (exponent 0.5). In real *E. coli* colonies Hallatschek and colleagues measured $0.65\pm0.05$ from 92 borders, because a real edge is bumpy. Their two strains differed only in the colour of a fluorescent protein, with growth differences below 5%.

**The mutant** follows the model of Edmonds and colleagues on a smaller map: Poisson offspring with mean 1.8, 40% of them moving to a neighbouring deme, then a cut to 10 per deme. Their map had 25 × 100 demes; ours has 15 × 60. We do **not** reproduce their table: where exactly in the front the mutant is placed matters very much, and the paper does not fix it enough for us. Our rule: when the front first reaches column 12, one random individual in the outermost occupied column, or so many columns behind it, is marked. So our bars and theirs are two different models side by side, not a test of one by the other: in their 8,000 runs from column 20, 84% of mutants were lost, in ours 48%. Klopfstein and colleagues also found that survival depends strongly on closeness to the edge.

Runs end when the far side is settled. On full land we follow the mutant for 110 generations, which is about how long a surviving mutant is followed while empty land is settled. Any later mixing, long jumps or growth inside the settled area would soften the pattern.`,
      viz: surfViz,
    },
    {
      num: '7.10', kind: 'Concept', name: 'Hybrid zones as tension zones',
      deps: ['popgen-7.6', 'popgen-4.9'], see: ['popgen-7.8', 'popgen-7.7'], tags: ['hybrid zone', 'heterozygote disadvantage', 'moving clines'], credit: 'Bazykin, 1969; Barton, 1979 (movement and trapping); Szymura & Barton, 1986 and 1991 (fire-bellied toads)',
      refs: [GUIDE, 'Barton 1979, The dynamics of hybrid zones, Heredity 43, 341', 'Mallet 1986, Hybrid zones of Heliconius butterflies in Panama and the stability and movement of warning colour clines, Heredity 56, 191', 'Blum 2002, Rapid movement of a Heliconius hybrid zone, Evolution 56 (abstract)', THUR, 'Szymura & Barton 1986, Evolution 40, 1141, and 1991, Evolution 45, 237 (abstracts)', 'Buggs 2007, Empirical study of hybrid zone movement, Heredity 99 (abstract)', 'Bazykin 1969 (not read; known from Barton)', 'Natural Earth 1:10m land (map, public domain)'],
      links: { 'Barton 1979': BARTON, 'Mallet 1986': MALLET, 'Blum 2002': BLUM, 'butterfly data of 2015': BUTTERFLIES, 'toads near Cracow': 'https://doi.org/10.1111/j.1558-5646.1986.tb05740.x', 'toads, two transects': 'https://doi.org/10.1111/j.1558-5646.1991.tb04400.x', 'moving zones, a review': 'https://doi.org/10.1038/sj.hdy.6800997', 'map': 'https://www.naturalearthdata.com/downloads/10m-physical-vectors/' },
      statement: String.raw`Two types meet and their hybrids are less fit: heterozygotes have fitness $1-s$ against 1. Dispersal feeds the zone, selection clears it. In uniform land it rests as
$$p=\frac1{1+e^{-(x-x_0)/\ell}},\quad\ell=\frac{\sigma}{\sqrt{2s}},$$
of width $\sqrt{8\sigma^2/s}$ (one over the steepest slope), at **any** place $x_0$. Nothing in the land holds it. It moves only if pushed, at these speeds:

- One homozygote has fitness $1+2S$, and hybrids $1-s+S$:
$$c=\frac S2\sqrt{\frac{2\sigma^2}s}.$$
- Density $\rho$ changes across it: $c=\sigma^2\,|\rho'|/\rho$, towards **thinner** ground.
- The border is bent with radius $r$: $c=\sigma^2/(2r)$, towards the centre of the bend. A disc shrinks by $r^2=r_0^2-\sigma^2t$.

So zones drift into strips of low density and can rest there, even against a fitter type.`,
      idea: String.raw`**Why it stays sharp.** The rarer type meets mostly the other one, so its genes sit in hybrids and are lost. Each side defends itself. The zone behaves like a stretched skin: it has a tension, keeps its width and shortens its length. Hence the name.

**Why any place will do.** Shift the whole solution sideways and the equation is still satisfied. A cline held by the environment (7.6) is pinned to its boundary; this one is not.

**Where the speeds come from.** Look for a wave of fixed shape. The curve above, with $p'=p(1-p)/\ell$, still solves the equation if the extra term $S\,p(1-p)$ equals $c\,p'$; this gives the first speed. More animals on one side send more migrants, an extra drift $\sigma^2(\rho'/\rho)p'$; this is the second. In a bent border the same happens because the outer side is longer: an extra term $\frac{\sigma^2}{2r}p'$.

**Why it gets stuck.** Two pushes balance where $S=\sqrt{2\sigma^2s}\,|\rho'|/\rho$. On the far side of a poor strip the density rises, and pushes back. The balance has a limit: a large enough advantage breaks through. A wide zone feels less than the steepest slope, so in our runs it breaks through earlier than this formula says: at $S\approx3.8\%$ instead of 4.9% for a strip with 60% fewer animals.`,
      caption: String.raw`**What pushes a zone:** choose "none" first: nothing moves. Then try each push and compare dots with the dashed law. **A zone on a map:** press play; the line runs for 4,000 generations, the island for 360. The default zone runs to the strip and rests beside its middle although the orange type is fitter. Raise the advantage to 4% and it breaks through. Set strip and advantage to 0: a straight border stays anywhere, an island shrinks. Then make blue fitter: a small island still shrinks, a large one grows. **A zone that moved:** three works stand here side by side: our fit to the counts of 2015, our fit to those of 1982, and Blum's own estimate of the speed between them. Raise the assumed dispersal until dominance alone would give the observed speeds, and judge whether you believe that value.`,
      scope: String.raw`**Units:** $\sigma$ = 100 m per √generation in the first two modes, as in Barton's example. The strip lies at 3 km; its density falls smoothly over about 1.6 km. The land computed is 16 km × 16 km, larger than the picture, so that its edges do not pull at a zone. There is no chance in the model: without a push the zone does **not** wander. Barton finds drift negligible unless a zone holds few organisms and few genes.

**Corrected numbers.** Barton's paper prints 25 and 35 m per generation for two examples; its own formulas give 2.24 and 3.47, and so do our runs. For a disc it prints half the speed found here; our solution follows $r_0^2-\sigma^2t$.

**The warning colour case** is another model: birds spare the common pattern and cannot tell heterozygotes from the dominant type. Mallet's runs gave a slope of $0.282\sqrt s/\sigma$ and a speed of $0.1037\,\sigma\sqrt s$; ours, for weak selection, give 0.250 and 0.112.

**The butterflies.** Positions are measured due east. The 1982 line is our fit to 14 of the 19 mainland sites in Mallet's table; the table is not copied. We left out two sites on the Caribbean coast and three in the far south, all more than 50 km from any site of 2015; at one of the three a third form mixes in. With all 19 the centre moves by 4 km, but the 1982 width grows from 111 to 136 km, close to the 144 km of 2015, so our fits alone do not show that the zone broadened. Mallet gives about 80 km, from the steepest part of the frequencies along a transect that follows the bend of the land. The centre of 1982 is uncertain by about 13 km, that of 2015 by about 16 km. Blum's 47 km is another estimate, read in an abstract. Thurman and colleagues report that the zone kept moving west, slowed and broadened. They suggest dominance drive as the likely cause of the movement, and fewer birds after deforestation as a possible cause of the change. A small true advantage, which Blum also considers, would add to the push. One generation is about 3 months (Mallet).

**A zone that stayed.** Fire-bellied toads near Cracow have a zone 6.15 km wide with $\sigma$ = 0.89 km. That gives $8\sigma^2/w^2=0.17$, the published effective selection, mostly from many linked differences, not from one gene. A second transect showed no gross movement in over 50 years.

One cline's shape cannot tell a tension zone from a cline held by the land. The evidence comes from many clines in one place, from hybrids that do badly, and from the zone's place in the landscape.`,
      viz: tensionViz,
    },
  ],
};
