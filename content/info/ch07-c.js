// Information theory, chapter 7, part c: 7.7 to 7.9. Views in ch07c.viz.js, models in ch07c.model.shared.js, tables in ch07c.data.shared.js.
import { lloydViz, planeViz, transformViz } from './ch07c.viz.js';

const GUIDE = 'syllabus guide; not read for this page', GN = 'https://www.csd.uoc.gr/~hy438/lectures/Quantization.pdf', PW = 'https://people.lids.mit.edu/yp/homepage/data/itbook-export.pdf', STEINHAUS = 'http://www.laurent-duval.eu/Documents/Steinhaus_H_1956_j-bull-acad-polon-sci_division_cmp-k-means.pdf';
const GRAY = 'Gray & Neuhoff 1998, Quantization, IEEE Trans. Inf. Theory 44, 2325–2383', BOOK = 'Polyanskiy & Wu, Information Theory: From Coding to Learning (2024 PDF)';

export default {
  collection: 'info', chapter: 7,
  items: [
    {
      num: '7.7', kind: 'Algorithm', name: 'Lloyd–Max quantizer',
      deps: ['info-7.1'], see: ['info-6.2', 'cg-5.13', 'sig-7.12', 'info-7.8'], tags: ['quantization', 'alternating minimization', 'local optimum'], credit: 'Steinhaus, 1956; Lloyd, 1957 (printed 1982); Max, 1960; related conditions earlier by Dalenius, by Łukaszewicz & Steinhaus, and by Cox',
      refs: [`Cover–Thomas §10.1 (${GUIDE})`, `${GRAY}, pp. 2329–2330, 2339`, `${BOOK}, §24.1, pp. 480–481`, 'Max 1960, Quantizing for Minimum Distortion, IRE Trans. Inf. Theory 6(1), 7–12 (tables I and II)', 'Steinhaus 1956, Sur la division des corps matériels en parties, Bull. Acad. Polon. Sci. IV(12), 801–804', 'Lloyd 1982, Least squares quantization in PCM, IEEE Trans. Inf. Theory 28, 129–137; Goldstein 1964; Fleischer 1964 (not read; known from Gray & Neuhoff)'],
      links: { 'history and conditions': GN, 'local optima': PW, 'Max 1960': 'https://cs.nyu.edu/home/people/in_memoriam/roweis/csc2515-2006/readings/max60.pdf', 'Steinhaus 1956': STEINHAUS },
      statement: String.raw`A quantizer replaces a number $x$ with density $f$ by one of $N$ **levels** $y_1<\dots<y_N$. **Thresholds** $t_1<\dots<t_{N-1}$ cut the line into cells. If the mean squared error is as small as possible, two conditions hold:

(a) each threshold lies halfway between its levels,
$$t_i=\tfrac12(y_i+y_{i+1});$$
(b) each level is the mean of its cell $C_i$,
$$y_i=\frac{\int_{C_i}x\,f(x)\,dx}{\int_{C_i}f(x)\,dx}.$$

The method makes (a) true, then (b), then (a) again, and so on. The error **never rises**.

Both conditions together are necessary, **not sufficient**: the method can come to rest at a set that is not the best. If the logarithm of $f$ is concave, there is only one resting set, and it is the best one.`,
      idea: String.raw`**Why each half-step helps.** Hold the levels fixed. Every $x$ is served best by its nearest level, and the border between “nearest” regions is the midpoint. Now hold the cells fixed. In a cell with mass $m$ and mean $c$,
$$\int_C(x-y)^2f=\int_C(x-c)^2f+m\,(y-c)^2,$$
so $y=c$ is best. Neither move can raise the error. At a rest it stays the same.

**Why it can stop too early.** Each half-step looks at one half of the unknowns. A set can be the best answer to its own thresholds, and these the best answer to the set, while a distant set is better. With three narrow peaks and two levels, one level must serve two peaks. Which two? Every choice may be a resting place.

**Why the best can be lopsided.** Take three equal peaks at $-1,0,1$. By symmetry the threshold 0 is a rest, but it cuts the middle peak in two. Serving two whole peaks with one level and the third with the other is better: in the limit of thin peaks the error is $\frac16$ against $\frac29$.

**How slow.** With many levels a change creeps from cell to cell. For a Gaussian, from equal shares of the mass, 4, 8, 16 and 32 levels need about 50, 200, 700 and 2,700 rounds until nothing moves by $10^{-13}$.`,
      caption: String.raw`**Run the method:** the page opens after three rounds. Press “Next half-step” and watch levels and thresholds move in turn. Then run to rest. With four levels spread evenly over three unequal peaks it stops 8.5% above the best. Start crowded at the left instead: now it finds the best. Drag a level, or draw your own density. **Every start, two levels:** the purple curve is the error for every threshold. The gold points run downhill into one of its valleys (steep outer parts leave the chart). Move the first threshold across the red ring and the other valley wins. Widen the peaks to 0.13: one valley is left. Take three equal peaks at width 0.10 and start exactly at 0. **Max’s tables of 1960:** compare Max’s printed errors with ours, for free and for equally spaced levels.`,
      scope: String.raw`**Conditions.** Squared error, a density with finite variance, exact integrals. A cell without mass has no mean; here its level waits where it is. “At rest” means that no level moves by $10^{-7}$ in a round; a run stops after 3,000 rounds. The two-sided exponential with an even number of levels can creep that long, because near the best set one round hardly shortens the way that is left. “Best possible” comes from a search over all thresholds on a grid of 800 steps, followed by refinement.

**Concave logarithm** is sufficient, not necessary: with two levels, three unequal peaks of width 0.13 have one rest although the logarithm is not concave. With four levels they have several. It is also more than “one hump”: the logarithm of a heavy-tailed hump is not concave.

**The unequal peaks** weigh 0.4, 0.3 and 0.3 at $-1$, 0 and 1.2; they are our example, after an idea in Polyanskiy and Wu. By Gray and Neuhoff’s account Goldstein showed in 1964 that a symmetric density can have a lopsided best quantizer.

**Max’s figures.** Up to 15 levels the printed errors agree with ours to within one unit in the last digit. Then they fall slowly too low, by 0.3% at 36 free levels and 0.18% at 36 equal steps. We do not know why. Max remarks that the output entropy is mostly near $0.9\log_2N$; for free levels we find 0.94 to 0.97 from $N=3$ on.

**Names.** Steinhaus described the alternation for solid bodies in 1956 and said that a proof of convergence was missing. Lloyd’s manuscript of 1957 was printed in 1982. By Gray and Neuhoff’s account Max found the conditions again and used another method, which guesses one level and computes the rest from it.`,
      viz: lloydViz,
    },
    {
      num: '7.8', kind: 'Algorithm', name: 'Vector quantization by k-means',
      deps: ['info-7.7'], see: ['cg-5.13', 'info-6.3', 'info-7.9'], tags: ['vector quantization', 'k-means', 'overfitting'], credit: 'Steinhaus, 1956; Forgey and MacQueen, 1960s; Linde, Buzo & Gray, 1980',
      refs: [`Cover–Thomas §10.1 (${GUIDE})`, `${GRAY}, pp. 2337–2339, 2348`, `${BOOK}, §24.1, pp. 480–481`, 'Steinhaus 1956, Bull. Acad. Polon. Sci. IV(12), 801–804', 'On the best lattice quantizers, arXiv:2202.09605, Table I (hexagonal cell)', 'Linde, Buzo & Gray 1980; Fejes Tóth 1959 (not read; known from Gray & Neuhoff)'],
      links: { 'history and high rates': GN, 'k-means and its limits': PW, 'Steinhaus 1956': STEINHAUS, 'cells of lattices': 'https://arxiv.org/pdf/2202.09605' },
      statement: String.raw`Quantize two values at once: replace a point $x$ of the plane by the nearest of $k$ **code words** $c_1,\dots,c_k$. The rate is
$$R=\tfrac12\log_2k\ \text{ bits per coordinate.}$$
**k-means** repeats Lloyd’s two steps: give every point to its nearest word, then move every word to the mean of its points. The mean squared error never rises, but the resting place need not be the best.

For a round Gaussian with variance 1 per coordinate, the rate–distortion function sets a floor for the error per coordinate:
$$D\ \ge\ 2^{-2R}=\frac1k.$$
This holds for the error on the **source**. The error on the points used for training can be smaller.`,
      idea: String.raw`**The two steps** work as in 7.7. The border between two words is the line of points equally far from both, so the cells are convex polygons. The mean of a cell is its best word.

**What the plane gains.** With four words nothing is gained: the best found is a square, just two separate one-bit quantizers. With 16 words the best found loses 2.36 dB against the floor, a grid of $4\times4$ loses 2.74 dB. For very many words of fixed-length code the loss tends to 3.04 dB in the plane and 4.35 dB on the line. Of this gain of 1.30 dB only 0.17 dB comes from the shape of the cells, hexagons instead of squares. The rest comes from placing the words better.

**Why training deceives.** The words are fitted to the $n$ points, chance included. With $n=k$ every point can have its own word and the training error is 0. On fresh points the same words do badly. As $n$ grows, both errors approach each other. The floor is a statement about the source, so only the second error must obey it.

**Why “best found”.** In general, finding the best $k$ words for given points is NP-hard in the worst case. So one runs the method from many starts and keeps the best result.`,
      caption: String.raw`**Move the words:** five words started on a ring and have moved once. Run to rest: a regular pentagon satisfies both conditions. Give a small push and run again. The pentagon falls apart, and the words settle in an irregular ring with 0.3111. Try random starts until you find 0.3072: a square with a word in the middle. You can also drag any word. **Against the bound:** raise $k$. The loss is 0 dB only for one word, that is, at rate 0. Compare the blue points with the orange grids at 4, 9 and 16. **Learn from few points:** with 16 words and 32 points the training error lies below the green floor and the true error far above it. Add points and watch the two curves close up.`,
      scope: String.raw`**The numbers.** Errors on the Gaussian are integrals, exact along each ray and summed over at least 720 directions. “At rest” means that no word moves more than 0.00001 in a round. The words for 1 to 16 are the best of 80 to 120 random starts: best found, not proven. For two and three words exact formulas agree. The other resting places are those our starts met; there may be more.

**Two rates.** The floor uses the fixed length $\log_2k$. If the cell numbers are coded by their entropy, unequal cells need less: 3.88 bits instead of 4 for 16 words. The comparison would then change.

**Few points.** The curves are means of 24 runs of our own, each started from the first $k$ of $n$ random points. Single runs scatter, most of all for small $n$, and a single run can cross the floor where the mean does not.

**The limits for many words** hold for fixed-rate quantizers and are not reached at 16. That hexagons are best for an even density was shown by Fejes Tóth in 1959.

**Names.** The method was found several times: by Steinhaus for bodies in space, in statistics in the 1960s, and by Linde, Buzo and Gray for training data and other distortions. Their version starts with few words and doubles them by splitting. The Gaussian here is round; for correlated values the floor is different.`,
      viz: planeViz,
    },
    {
      num: '7.9', kind: 'Method', name: 'Transform coding',
      deps: ['info-7.6'], see: ['art-7.10', 'info-6.10', 'info-7.7', 'nla-1.10'], tags: ['transform coding', 'cosine transform', 'energy compaction'], credit: 'Cosine transform: Ahmed, Natarajan & Rao, 1974; limits of the KLT: Effros, Feng & Zeger, 2004',
      refs: [`Cover–Thomas §10.3 (${GUIDE})`, 'Goyal 1999, Beyond Traditional Transform Coding, Berkeley memorandum UCB/ERL M99/2, §1.1', 'Effros, Feng & Zeger 2004, Suboptimality of the Karhunen–Loève Transform for Transform Coding, IEEE Trans. Inf. Theory 50, 1605–1619', `${BOOK}, Theorem 26.3`, 'IEEE Signal Processing Society 2023, on fifty years of the discrete cosine transform', 'ITU-T T.81 (JPEG, 1992), Annex K.1', 'Ahmed, Natarajan & Rao 1974, IEEE Trans. Computers C-23(1), 90–93 (not read)'],
      links: { 'gain of a transform': 'https://digicoll.lib.berkeley.edu/record/133194/files/ERL-99-2.pdf', 'where the KLT fails': 'https://authors.library.caltech.edu/records/2wxvv-04a64/files/EFFieeetit04b.pdf?download=1', 'Gaussian is hardest': PW, 'history of the DCT': 'https://signalprocessingsociety.org/publications-resources/ieee-signal-processing-magazine/2023/09/discrete-cosine-transform-and-its-impact-visual-compression-fifty-years-its-invention', 'JPEG standard': 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf', portrait: 'https://clevelandart.org/art/2022.350' },
      statement: String.raw`Coding $n$ correlated values one by one wastes bits. **Transform coding** first turns the axes: multiply the block by an orthogonal matrix, round each output, and code each output alone. A turn keeps squared lengths, so rounding errors do not grow on the way back.

Let the outputs have variances $v_1,\dots,v_n$. For **Gaussian** blocks and an error $D$ in each output, no larger than any $v_i$, ideal separate codes need
$$\frac1{2n}\sum_{i=1}^n\log_2\frac{v_i}{D}\ \text{ bits per value.}$$
The sum of the $v_i$ does not depend on the turn, their product does. The saving is governed by the **coding gain**
$$G=\frac{\text{arithmetic mean of the }v_i}{\text{geometric mean of the }v_i}\ge1.$$
For Gaussian blocks the turn that makes the outputs uncorrelated, the Karhunen–Loève transform (KLT), is best among all turns. For other sources it need not be.`,
      idea: String.raw`**Uneven is good.** Turning moves variance from one output to another. A few large variances and many tiny ones have a small product, so fewer bits are needed. At larger errors, outputs whose variance lies under the water level of 7.6 get no bits at all.

**Why a fixed cosine transform.** The KLT depends on the source and must be sent along. Neighbouring pixels are nearly equal, and for such blocks cosines come close. For a Gaussian chain of 8 values with neighbour correlation 0.95 the gain is 8.83 dB with cosines (the DCT) and 8.85 dB with the KLT.

**Why uncorrelated is not enough.** Take two independent fair signs, $\pm1$ each. They have equal variance and no correlation, and this stays true after every turn. Unturned, each costs 1 bit. Turned by 45°, each output is $-\sqrt2$, 0 or $\sqrt2$ with chances $\frac14,\frac12,\frac14$ and costs 1.5 bits. The outputs are uncorrelated but no longer independent. For jointly Gaussian values, uncorrelated and independent mean the same.

**Why a photograph beats the Gaussian curve.** For given variances the Gaussian source is the hardest to code. Real coefficients are mostly near 0 with rare large values, and entropy coding uses that.`,
      caption: String.raw`**A photograph:** move the rounding step and compare the pictures. Then switch the transform off: rounding plain pixels at step 32 costs more than five times the bits and gives a larger error. The orange curve even turns back: step 64 costs more bits than step 48. The transform fitted to this picture hardly differs from the fixed cosines. The gold point lies below the dashed Gaussian curve. **Where the bits go:** the map has slow patterns at the top left and fast ones at the bottom right. In the chart, the part of each column above the water gets bits. Orange points are the bits really spent: above the water mostly fewer than the formula asks, under it still a few. Without a transform all 64 are alike. **Turn the axes:** a correlated Gaussian pair saves most at 45°. Then take the two signs: every turn between 0° and 90° costs more bits, though nothing was correlated.`,
      scope: String.raw`**The bits** are entropies of the rounded values, one statistic for each of the 64 positions, taken from this picture itself and not paid for. A real file also has to send its tables and has other tricks; lesson 7.10 of the art collection builds real JPEG files. One step serves all coefficients here. JPEG allows a step for each; the example tables in its standard are, in its words, “examples only”.

**The curve for plain pixels runs back and forth.** The greys of this picture fill only a few coarse steps, so it matters where the borders between steps fall. At step 48 one value stands for 71% of the pixels. At step 64 a border cuts through these dark greys, and two values share them. That costs more bits and gives a larger error.

**The Gaussian curve is no floor for a photograph.** It is what ideal long-block coding would need if the coefficients were independent Gaussian values with these variances. An ideal code for any other source with the same variances needs at most as much. Our simple coder is not ideal: with plain pixels and very coarse steps it can need more than the curve.

**The fitted transform** uses one KLT for rows and one for columns, computed from this picture. Its coding gain is a little higher than that of the cosines (17.59 against 17.53 dB). Yet between steps of about 6 and 40 it needs 1 to 5% more bits for the same error. The gain decides only for Gaussian values and small errors.

**The signs** are our two-value case of an example by Effros, Feng and Zeger. “Without any error” assumes that the outputs are named exactly.

**Squared error does not measure how good a picture looks.** Errors are computed before the restored values are rounded to whole grey levels. The picture is Nadar’s *Portrait of Baudelaire*, 1856–58, Cleveland Museum of Art 2022.350 (CC0), cropped, reduced and turned to grey by us: 1,024 blocks of $8\times8$. By the Signal Processing Society’s account Ahmed had the idea of the cosine transform in 1972; it was published in January 1974.`,
      viz: transformViz,
    },
  ],
};
