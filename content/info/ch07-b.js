// Information Theory, chapter 7, part b: 7.4, 7.5, 7.6 and 7.10. Views in ch07b.viz.js, models in ch07b.model.shared.js, computed curves in ch07b.data.shared.js.
import { alternateViz, bookViz, fillViz, gaussViz } from './ch07b.viz.js';

const S48 = 'https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf', PW = 'https://people.lids.mit.edu/yp/homepage/data/itbook-export.pdf', GN = 'https://www.csd.uoc.gr/~hy438/lectures/Quantization.pdf', KV = 'https://arxiv.org/pdf/1102.3944', GOY = 'https://digicoll.lib.berkeley.edu/record/133194/files/ERL-99-2.pdf';
const GUIDE = ' (syllabus guide; not read for this page)', BOOK = 'Polyanskiy & Wu 2024, Information Theory: From Coding to Learning', S59 = 'Shannon 1959, Coding Theorems for a Discrete Source With a Fidelity Criterion, IRE Int. Conv. Rec. 7';

export default {
  collection: 'info', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Theorem', name: 'Rate–distortion of a Gaussian source',
      deps: ['info-7.2', 'info-6.3'], see: ['info-6.2', 'sig-7.12', 'cg-5.13'], tags: ['rate–distortion', 'gaussian', 'quantization'], credit: 'Claude Shannon, 1948',
      refs: [`Cover–Thomas §10.3${GUIDE}`, 'Shannon 1948, A Mathematical Theory of Communication, Theorems 22 and 23', `${BOOK}, Theorems 26.2 and 26.3`, 'Gray & Neuhoff 1998, Quantization, IEEE Trans. Inf. Theory 44, 2325–2383', 'Koshelev 1963; Gish & Pierce 1968; Panter & Dite 1951 (not read; known from Gray & Neuhoff)'],
      links: { 'Shannon 1948': S48, textbook: PW, 'history of quantization': GN },
      statement: String.raw`Let the source be independent Gaussian numbers $S$ with mean 0 and variance $\sigma^2$, and let $D$ be the mean squared error. Then
$$R(D)=\tfrac12\log_2\frac{\sigma^2}{D}$$
bits per number for $0<D\le\sigma^2$, and $R(D)=0$ for $D\ge\sigma^2$. Read the other way,
$$D(R)=\sigma^2\,4^{-R}:$$
each extra bit divides the least possible error by four, or lowers it by 6.02 dB.
For its variance the Gaussian is the **hardest** source. Any source with variance $\sigma^2$, a density and differential entropy $h$ satisfies
$$\begin{aligned}R(D)&\ge h-\tfrac12\log_2(2\pi eD),\\ R(D)&\le\tfrac12\log_2(\sigma^2/D)\end{aligned}$$
for $0<D\le\sigma^2$. For the Gaussian the two sides agree.`,
      idea: String.raw`**No code does better.** The information in $S'$ about $S$ is $h(S)-h(S\,|\,S')$. What is still open after $S'$ is known is the error $S-S'$, of mean square at most $D$. Among all errors of that size the Gaussian has the greatest entropy (6.3), $\frac12\log_2(2\pi eD)$. So the information is at least $h(S)-\frac12\log_2(2\pi eD)$, which is the lower bound for every source.
**The limit is reached** when nothing is lost in these steps: the error must be Gaussian and independent of $S'$. Hence build the pair backwards,
$$S=S'+Z,$$
with $S'$ of variance $\sigma^2-D$ and independent noise $Z$ of variance $D$. Seen forwards, $S'$ is $S$ **shrunk** by $1-D/\sigma^2$ and then blurred. Merely adding noise of variance $D$ costs $\frac12\log_2(1+\sigma^2/D)$, which is more.
**Real quantizers pay extra.** Equal cells whose index is entropy-coded lose $\frac12\log_2(\pi e/6)=0.255$ bit when the cells are small. That is 1.53 dB. Codewords of one fixed length lose more: up to 4.35 dB with the best levels, in the limit of many levels.`,
      caption: String.raw`**Round the numbers:** make the cells narrower. The rate grows, the error falls, and the loss settles at 1.53 dB. Make them wide: the loss goes to 0, because hardly anything is sent. Now put a cell border at 0: the rate cannot fall below 1 bit. Take the border away and rebuild at the middle of the cell: at a width of 2.29 the quantizer spends 0.455 bit too many. Then try the best levels with fixed length. From 1 to 2 bits the error falls by 4.90 dB, not 6.02.
**Blur and shrink:** at first S′ is S plus noise. It costs 1.161 bits where 1 would do, and the green line shows why: large values of S′ are too large on average. Move the two sliders until that line is flat, or press the button.
**Other sources:** all three have the same variance as the bell curve and need fewer bits. Allow less error with *two humps*: from $D=0.0625$ down, the lower bound is exact.`,
      scope: String.raw`The formula is the limit for long blocks (7.5); no quantizer of single numbers reaches it at a positive rate. The Gaussian numbers must be independent; for a sequence with memory see 7.6.
All quantizer values are integrals of the bell curve, not simulations. “Equal cells” form an endless row, each rebuilt at its centre of mass. For this family with a cell centred on 0 the excess never went above 0.2546 bit on our scan of widths; that is an observation about the Gaussian, not a theorem. The constants 1.53 dB and 4.35 dB are limits for many levels. Best levels at 5 bits still lose only 4.09 dB, while equal steps at fixed length lose more and more. The 1.76 dB known from sine waves (sig-7.12) does not belong here.
In *blur and shrink*, zero correlation between $S'$ and its error means independence only because both are Gaussian there.
The curves for the other sources were computed on a grid of 130 points on each side of 0, with bounds that agree to 0.0001 bit for that grid; a coarser grid changes them by up to 0.002 bit, so the third decimal is not certain. The exponential was cut at $\pm8\sigma$. The humps are bell curves with standard deviation $0.25\sigma$.
Gray and Neuhoff credit the 1.53 dB to Koshelev (1963), in a journal of small circulation, and its general proof to Gish and Pierce (1968).`,
      viz: gaussViz,
    },
    {
      num: '7.5', kind: 'Theorem', name: 'Rate–distortion theorem',
      deps: ['info-7.2', 'info-5.10'], see: ['info-7.3', 'info-7.4', 'info-8.6'], tags: ['rate–distortion', 'random coding', 'block length'], credit: 'Claude Shannon, 1948 and 1959',
      refs: [`Cover–Thomas §10.4${GUIDE}`, `Cover–Thomas §10.5${GUIDE}`, `${S59}, Theorems 1 and 2`, `${BOOK}, Theorem 25.1`, 'Kostina & Verdú 2012, Fixed-length lossy compression in the finite blocklength regime, eqs. (48)–(49)', 'Pilc; Zhang, Yang & Wei 1997 (not read; known from Kostina & Verdú)'],
      links: { textbook: PW, 'finite block length': KV, 'Shannon 1948': S48 },
      statement: String.raw`Let the source letters be independent with one common law. Let the distortion of a block be the mean of a cost $d\ge0$ over its letters, and let some fixed answer have finite mean cost. A **code** of length $n$ is a book of $M$ words; each source block is replaced by a word of the book. Its rate is $\frac1n\log_2M$.
**Limit for every code.** At *every* length $n$, a code with mean distortion $D$ has
$$\tfrac1n\log_2M\;\ge\;R(D).$$
**Reached in the limit.** For every $D$ above the smallest possible distortion and every $\eps>0$ there is, for all large $n$, a code with
$$\tfrac1n\log_2M\le R(D)+\eps$$
and mean distortion at most $D+\eps$.
$R(D)$ is the least mutual information $I(S;S')$ of a channel with mean cost at most $D$ (7.2).`,
      idea: String.raw`**The limit** follows from the steps of 7.2: the book’s name carries at most $\log_2M$ bits, so the information between block and answer is no larger. For independent letters it is at least the sum of $R(D_i)$ over the letters, and convexity turns that into $nR(D)$.
**Reaching it** needs no clever book. Draw every word at random from the best reproduction law. One such word lies within distortion $D$ of a typical source block with chance of about
$$2^{-nR(D)}.$$
With clearly more than $2^{nR(D)}$ words some word almost surely lies near enough; with clearly fewer almost surely none does. The change from “never” to “always” gets sharper as $n$ grows. If the mean over all random books is good, at least one book is good.
The proof names no such book, and finding the nearest word means comparing with all of them: 1,024 for $n=20$ at rate $\frac12$, about a million for $n=40$.`,
      caption: String.raw`**One small book:** every square is a source word; neighbouring squares differ in one bit. Draw a few random books, then press *improve*. The error falls but stays above the limit. Set $n=4$, $k=2$ and improve again: 18.75% can be reached, against 25.14% for the mean of random books. Compare *send the first k bits* and the *Hamming* code, whose 16 words leave 12.5%.
**Why it works:** raise $n$. The blue stair becomes a cliff at the limit. On the right the cost of a hit sinks towards the curve; where it lies below the gold line, the book holds enough words.
**Longer blocks:** the mean error of random books creeps down to the limit, with jumps where the whole number of words changes. For fair bits set $R=0.5$: at $n=200$ it is still 11.67%, against 11.00%, and at $n=1{,}000$, beyond this chart, 11.17%. Take 20% ones and draw the book with the wrong law: it ends at another, higher floor. For Gaussian numbers at 1 bit a random book beats plain rounding only from $n=8$ on.`,
      scope: String.raw`“At or above $R(D)$” holds for the **mean** distortion over the source. A single block, or a small sample, can come out better. Here every mean is exact: *one small book* adds up all source words, and *longer blocks* uses the exact average over all random books, not a drawn one. Around that average one book scatters little: for $n=12$ with 64 words by a standard deviation of 0.16 percentage points. If $2^{nR}$ is not a whole number, it is rounded down. At low rates the mean therefore falls suddenly when one more word fits, and rises a little in between. The orange line is computed at every length while the book is small, and at chosen lengths beyond.
A random book may hold the same word twice. The Gaussian books lie on a sphere of radius $\sqrt{n(\sigma^2-D)}$. The swaps in *improve* are a simple search and need not find the best book.
The dashed “late law” is $D(R)+\log_2n/(2n|R'(D)|)$. Kostina and Verdú report it for the **best** codes of finite alphabets, with an upper bound for Gaussian sources; it is what remains for large $n$ and is no bound at small $n$.
The chance that one block exceeds a given distortion is a different question with a different law ($1/\sqrt n$ instead of $\log n/n$, except in cases such as fair bits).
That long blocks are needed is a fact about codes for bits. Shannon’s example of 1959: fair bits sent *uncoded* over a channel that flips 11% of them meet the limit exactly, for that channel has capacity one half.`,
      viz: bookViz,
    },
    {
      num: '7.6', kind: 'Algorithm', name: 'Reverse water-filling',
      deps: ['info-7.4', 'info-6.10'], see: ['info-7.5', 'sig-7.12'], tags: ['rate–distortion', 'bit allocation', 'spectrum'], credit: 'Published by Andrey Kolmogorov in 1956, reporting work of a Russian group',
      refs: [`Cover–Thomas §10.3${GUIDE}`, 'Goyal 1999, Beyond Traditional Transform Coding, eqs. (1.12)–(1.13)', `${S59}, pp. 331–332 (equal slopes)`, 'Gray & Neuhoff 1998, Quantization, p. 2336 (history)', 'Kolmogorov 1956, IRE Trans. Inf. Theory 2, 102–108 (not read; known from the papers above)', 'McDonald & Schultheiss 1964, Proc. IEEE 52, 415–416 (related; not read)'],
      links: { 'transform coding thesis': GOY, 'history of quantization': GN, 'credit to Kolmogorov': 'https://arxiv.org/pdf/1101.0287', 'credit to Pinsker': 'https://arxiv.org/pdf/1505.05586' },
      statement: String.raw`A source has independent Gaussian parts with variances $s_1,\dots,s_m$. The errors of the parts add up, and their total may be $D$, with $0<D\le\sum_i s_i$. Choose the **level** $L$ so that
$$\sum_i\min(L,s_i)=D.$$
Then the least number of bits is
$$R(D)=\sum_{s_i>L}\tfrac12\log_2\frac{s_i}{L}.$$
Every part above the level is left with the **same** error $L$. A part at or below the level gets no bits. It is replaced by its mean, and its error is its whole variance $s_i$: neither 0 nor $L$.
A correlated Gaussian vector has the same curve, with the eigenvalues of its covariance matrix as $s_i$.`,
      idea: String.raw`For one part, $R_i=\frac12\log_2(s_i/D_i)$ by 7.4. A little more error in this part saves
$$-\frac{dR_i}{dD_i}=\frac{1}{2\ln2\;D_i}$$
bits per unit. That price depends on the error $D_i$ alone, not on the variance. If two parts have different errors, move some error from the larger one to the smaller: this saves bits. It stops paying when the errors are equal. A part whose error has reached its variance is **full**: more error there saves nothing.
So all parts that are not full share one error, $L$. The bits are a convex function of the errors, so this split is the best of all and not only better than its neighbours.
In 6.10 power is poured **on top of** the noise, and the worst channels stay dry. Here the level comes down over the variances, and it *is* the error.
Rotating a vector changes no squared length. So a correlated Gaussian vector may first be turned to its uncorrelated components.`,
      caption: String.raw`**Lower the level:** reduce the error allowed. The level sinks, and one part after another starts to get bits: B at 42.9%, C at 14.3% of the total variance. Switch to the doubling scale: a column now stands above the level by twice its bits. Then compare the two other rules at the same error.
**Split it yourself:** at first every part keeps the same share of error, at 2.711 bits. The bars on the right show what a little more error would save in each part. Press *move error* and watch the open bars become equal; two moves bring the cost down to 1.678 bits.
**A sequence with memory:** the parts are now frequencies. Raise ρ and the variance gathers at slow frequencies, so the bits fall. Allow less error until the level lies below the whole curve: from there on, the dashed formula is exact.`,
      scope: String.raw`$D$ is the **total** error of the three parts in the first two views, and the error **per sample** in the third. Some books use the mean over the parts.
The formula is a limit for long blocks of ideal codes, for Gaussian parts and squared error. Whole numbers of bits, or a quantizer for single numbers, cost more. For other sources with the same variances it is an upper bound: they may need less.
“Same share for all” means $D_i=s_iD/\sum s$. A limit of $D/3$ on each part wastes some of the allowance as soon as one variance is smaller than $D/3$.
The sequence is a stationary Gauss–Markov sequence of variance 1 without beginning or end: each value is $\rho$ times the last plus fresh noise. Its spectrum is
$$\frac{1-\rho^2}{1-2\rho\cos\omega+\rho^2},$$
evaluated here at 1,000 frequencies. The simple formula $\frac12\log_2\frac{1-\rho^2}{D}$ holds up to $D=\frac{1-\rho}{1+\rho}$, which is 0.0526 for $\rho=0.9$.
**Credit.** Papers disagree: one names Kolmogorov, another Pinsker while citing Kolmogorov’s paper of 1956. Gray and Neuhoff say that Kolmogorov described results of several Russian information theorists. None of these early papers was read here.`,
      viz: fillViz,
    },
    {
      num: '7.10', kind: 'Algorithm', name: 'Blahut–Arimoto for rate–distortion',
      deps: ['info-7.2', 'info-5.8'], see: ['info-7.3', 'info-7.4', 'info-5.7'], tags: ['rate–distortion', 'alternating minimization', 'convexity'], credit: 'Richard Blahut, 1972; related work by Suguru Arimoto, 1972; convergence: Imre Csiszár, 1974',
      refs: [`Cover–Thomas §10.8${GUIDE}`, 'Yang, Eckstein, Nutz & Mandt 2023, Estimating the Rate-Distortion Function by Wasserstein Gradient Descent, §3.1 (update rule)', 'Merhav, Information Theory and Statistical Physics, lecture notes, pp. 143–144 (continuous sources, after Rose 1994)', 'Root Tracking for Rate-Distortion, arXiv 2206.11369 (slowing at critical points)', 'Blahut 1972, Arimoto 1972, Csiszár 1974, Rose 1994 (not read; known from the papers above)'],
      links: { 'update rule': 'https://arxiv.org/pdf/2310.18908', 'continuous sources': 'https://arxiv.org/pdf/1006.1565', 'critical slowing': 'https://arxiv.org/pdf/2206.11369' },
      statement: String.raw`Given are chances $p_i$ of the source letters and finite costs $d_{ij}\ge0$ for answering $i$ with $j$; both alphabets are finite. Fix a slope $s>0$, in bits per unit of cost, and start with weights $q_j$ that are **all positive** and add up to 1. Repeat
$$\begin{aligned}z_i&=\sum_jq_j2^{-sd_{ij}},\\ c_j&=\sum_i\frac{p_i2^{-sd_{ij}}}{z_i},\\ q_j&\leftarrow q_jc_j.\end{aligned}$$
The channels $W_{ij}=q_j2^{-sd_{ij}}/z_i$ then approach one that makes $R+sD$ as small as possible. Its point lies on the curve $R(D)$, where a line of slope $-s$ touches it.
At every step, with $D$ the cost of the present channel and $B=-sD-\sum_ip_i\log_2z_i$,
$$\begin{aligned}R(D)&\ge B-\log_2\max_jc_j,\\R(D)&\le B-\sum_jq_jc_j\log_2c_j.\end{aligned}$$`,
      idea: String.raw`Write the information as the least of $\sum_{ij}p_iW_{ij}\log_2(W_{ij}/q_j)$ over all weights $q$. Now there are two unknowns, and each is easy when the other is held still. For fixed $q$ the best channel is $W_{ij}\propto q_j2^{-sd_{ij}}$. For fixed $W$ the best $q$ is the mean output of the channel, which is $q_jc_j$. Taking turns, $R+sD$ **never rises**.
In 5.8 the channel is given and the *source* weights are adjusted to make information large. Here the source is given and the *reproduction* weights are adjusted to make $R+sD$ small.
**Why the bounds hold.** The upper one is the information of the channel you have, and no channel lies below the curve. The lower one comes from the dual problem: the line
$$-sD'-\sum_ip_i\log_2z_i-\log_2\max_jc_j$$
stays on or below the *whole* curve, whatever weights $q$ are used. When every $c_j\le1$, with equality where $q_j>0$, line and point meet.`,
      caption: String.raw`**One slope, step by step:** move the steps up from 0. The gold point goes to the curve, and the green line rises to touch it. After 10 steps the two bounds are less than 0.001 bit apart. Now start without the last letter: its weight 0 can only be multiplied, so it never returns, and the green line sinks below the picture instead of rising to your point (at slope 2.5 you can still see it). With *three letters* at slope 2 the same start does no harm, because the best channel does not use that letter. Go back to *20% ones* and give the letter its start weight back: at slope 2 it is just about to vanish, and the steps become very slow.
**Sweep the slope:** one slope gives one point. For *bits with a “?”* the points jump over a straight piece, however many slopes you try. Join the neighbours to fill it. Or type a table of your own.
**A continuous source:** follow the rows upwards. An even spread of weight condenses into a few separate values for the uniform source, and stays spread out for the Gaussian.`,
      scope: String.raw`The slope is chosen, not the cost: to reach a wanted $D$ one has to search over $s$, and on a straight piece even that fails. Many texts use natural logarithms; their slope is $s\ln2$.
A small change per step does not prove that the run has arrived. At a critical slope the letter ‘1’ of the source with 20% ones still has weight 0.00002 after 20,000 steps. Stop by the gap between the bounds. The two bounds themselves may move up and down, because $D$ moves; only $R+sD$ is sure not to rise. We derived the bounds from the dual problem and tested them on random tables; Blahut’s own paper was not read.
Curves and tangents in the sweep use a faster Newton method, certified by the same two bounds. With a cost of 0.25 for “?” the curve is straight from $D=0.0804$ to $0.25$, with slope $-3.517$. From a cost of 0.5 on, “?” is useless.
**Continuous sources** are cut into 48 cells here, with 49 candidate values; the Gaussian is cut at $\pm4\sigma$. So the bands stand at grid points, and the grid has an $R(D)$ of its own. At slope 80 the best weights on this grid have five separate values, but after 1,500 steps only four bands show. For squared error, sources that miss Shannon’s lower bound cannot use a whole interval of values (Merhav’s notes, after Rose); the uniform source is one of them. The Gaussian meets the bound and needs all values.`,
      viz: alternateViz,
    },
  ],
};
