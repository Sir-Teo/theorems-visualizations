// Machine learning, chapter 10, part b: 10.2, 10.2a, 10.3 and 10.3a. Views in ch10b.viz.js, models in ch10b.model.shared.js, data in ch10b.data.shared.js.
import { boostViz, votesViz, boundViz, facesViz } from './ch10b.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf', FS97 = 'http://www.schapire.net/papers/FreundSc95.pdf', SFBL = 'http://www.schapire.net/papers/SchapireFrBaLe98.pdf', BREIMAN = 'https://www.stat.berkeley.edu/~breiman/games.pdf', RS06 = 'http://www.schapire.net/papers/boost_complexity.pdf', WYNER = 'https://arxiv.org/pdf/1504.07676', REPLY = 'http://www.schapire.net/papers/MWresponse.pdf', EXPLAIN = 'http://www.schapire.net/papers/explaining-adaboost.pdf', DYNAMICS = 'https://www.jmlr.org/papers/volume5/rudin04a/rudin04a.pdf';
const NOTES = 'https://archive.ics.uci.edu/dataset/267/banknote+authentication', CCBY = 'https://creativecommons.org/licenses/by/4.0/', HANNEKE = 'https://arxiv.org/pdf/1507.00473', LARSEN = 'https://arxiv.org/pdf/2212.02264', LR22 = 'https://arxiv.org/pdf/2206.01563', HLR23 = 'https://arxiv.org/pdf/2301.11571', HLM24 = 'https://arxiv.org/pdf/2408.17148', HL25 = 'https://arxiv.org/pdf/2502.16462', H26 = 'https://arxiv.org/pdf/2607.26838';
const VJ = 'https://www.merl.com/publications/docs/TR2004-043.pdf', VJ04 = 'https://link.springer.com/article/10.1023/B:VISI.0000013087.49260.fb', IPOL = 'https://www.ipol.im/pub/art/2014/104/article.pdf', JV03 = 'https://www.merl.com/publications/docs/TR2003-96.pdf', DOOLEY = 'https://arxiv.org/abs/2211.15937', COMMIN = 'https://arxiv.org/abs/1505.04286';

export default {
  collection: 'ml', chapter: 10,
  items: [
    {
      num: '10.2', kind: 'Theorem', name: 'AdaBoost’s training error is at most exp(−2γ²T)',
      deps: ['ml-10.1c'], see: ['ml-5.2b', 'ml-7.4a'], tags: ['boosting', 'training error', 'margins'], credit: 'Freund & Schapire, 1997 (conference version 1995); this form after Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §10.2', 'UML Theorem 10.2 and Remark 10.2 (authors’ PDF, pp. 135–137)', 'Freund & Schapire 1997, Theorem 6 and equations (14), (21)–(23)', 'Schapire, Freund, Bartlett & Lee 1998, Annals of Statistics 26, Theorem 1 and pp. 2, 8 of the authors’ copy', 'Breiman, Technical Report 504, 1997, revised 1998, Table 1 and section 7', 'Reyzin & Schapire 2006, Tables 3 and 5, footnote 4', 'Rudin, Daubechies & Schapire 2004 (abstract)', 'Freund & Schapire 2008, reply to Mease & Wyner (first page; the paper answered was not read)', 'Wyner, Olson, Bleich & Mease 2017 (abstract)', 'Schapire, Explaining AdaBoost, pp. 12–13'],
      links: { 'the book, authors’ PDF': BOOK, 'Freund & Schapire 1997': FS97, 'Boosting the margin, 1998': SFBL, 'Breiman’s report': BREIMAN, 'Reyzin & Schapire 2006': RS06, 'AdaBoost need not reach the largest margin': DYNAMICS, 'reply of 2008': REPLY, 'Wyner and others 2017': WYNER, 'Schapire’s survey': EXPLAIN, 'banknote data (UCI)': NOTES, 'licence of that data, CC BY 4.0': CCBY },
      statement: String.raw`AdaBoost (10.1c) runs on $m$ training examples with labels $\pm1$. In round $t$ the weak learner returns $h_t$ with error $\eps_t$ under the current weights, where $0<\eps_t<1$. Write $\gamma_t=\tfrac12-\eps_t$ for its **edge**, and $f_T=\sum_{t\le T}w_th_t$ for the weighted vote. The **potential** is
$$Z_T=\frac1m\sum_{i=1}^m e^{-y_if_T(x_i)}.$$
Then, always,
$$\begin{aligned}&\text{training error}\le Z_T\\&\quad=\prod_{t\le T}2\sqrt{\eps_t(1-\eps_t)}\\&\quad\le e^{-2\sum_t\gamma_t^2}.\end{aligned}$$
**Theorem.** If $\eps_t\le\frac12-\gamma$ in *every* round, with one $\gamma>0$, then
$$\text{training error}\le e^{-2\gamma^2T}.$$
Nothing is said here about new examples.`,
      idea: String.raw`**A wrong example costs at least 1.** If $y_if_T(x_i)\le0$, its term $e^{-y_if_T(x_i)}$ is at least 1. So $Z_T$ is never below the share of wrong examples.

**One round, one factor.** The weights of round $t$ are the terms of $Z_{t-1}$, divided by their sum. So adding $w_th_t$ multiplies the potential by
$$(1-\eps_t)e^{-w_t}+\eps_te^{w_t}.$$
The choice $w_t=\frac12\ln(1/\eps_t-1)$ makes this least, and the value is $2\sqrt{\eps_t(1-\eps_t)}$.

**From edges to exponentials.** With $\eps_t=\frac12-\gamma_t$ the factor is $\sqrt{1-4\gamma_t^2}$, and $1-a\le e^{-a}$ gives at most $e^{-2\gamma_t^2}$. Start from $Z_0=1$ and multiply.

**When must the error be zero?** The error is a multiple of $1/m$. Once $Z_T<1/m$ it can only be 0. The theorem forces this when $T>\ln m/(2\gamma^2)$: for $m=1{,}372$ that is 362 rounds at $\gamma=0.1$, and 1,445 at $\gamma=0.05$.`,
      caption: String.raw`**The promise.** Step through the rounds. The blue errors jump up and down; the purple potential only falls. The dashed line uses the *smallest* edge up to the chosen round. Now choose *one I promise beforehand* and set 0.2: the red bars in the second chart are the rounds that break it. Raise it to 0.4 and errors lie above your line. Then go back to the smallest edge, let the learner use *variance only* and take 300 rounds: its edges shrink, and the errors get stuck. **After zero errors.** Follow the orange curve past the first zero; then compare the grey margins (at that zero) with the purple ones. In the split shown first the smallest margin grows from 0.004 to 0.076, but most margins shrink: the median falls from 0.329 to 0.267. Turn over 20% of the training labels and go from 100 to 300 rounds: the dashed mean rises. **The dispute.** Each dot is one published comparison. Switch from Breiman’s trees to the later trees and stumps, and look at *what else differed*.`,
      scope: String.raw`**The right edge.** The $\gamma$ of the theorem must hold for every round used. An edge read off at the end of a run is no promise made in advance, and edges tend to shrink. Here the smallest is 0.127 after 34 rounds and 0.077 after 300. If the learner may fail with chance $\delta$ in each round, all $T$ rounds succeed with chance at least $1-\delta T$; the exact search used here never fails. Stumps drawn by lot are drawn again when they are no better than chance.

**Notation.** The book’s $Z_t$ is the potential after $t$ rounds. Others write $Z_t$ for the factor of one round.

**The loss of tightness.** After 34 rounds all 1,372 notes are right. The potential is 0.0554, the bound with all edges 0.0770, the bound with the smallest edge 0.332. In round 35 two notes are wrong again.

**After zero.** On letter images, Schapire, Freund, Bartlett and Lee saw zero training error after 5 trees, while test error went on from 8.4% to 3.1% at round 1,000. In our 20 splits of the notes the mean test error is about 15%, 4%, 1% and 0.4% after 1, 10, 30 and 100 rounds. But “boosting never overfits” is a myth. With 20% of the training labels turned over it goes from 3.5% at 100 rounds to 4.9% at 300.

**Why? It is disputed.** The **margin** of an example is $y f_T(x)/\sum_t|w_t|$. Schapire and colleagues prove a bound by margins that does not contain $T$, and call their own bounds very loose. It depends on the share of examples with a margin below a level $\theta$, not on all margins growing. On these notes only the small margins grow after the first zero; from there to round 100 the median falls in all 21 splits we ran. So this run does not decide the dispute. Breiman built *arc-gv*, which aims at the largest smallest margin; it had the larger margins but in 10 of 12 comparisons the larger test error, and Breiman called this a definitive negative vote. Reyzin and Schapire found the same, but also deeper trees; with stumps arc-gv had smaller average margins. The stump runs had 100 rounds; two of the five gaps in test error are 0.1 points or less, their table gives no margin of error, and the authors note that margins and test errors begin to converge with more rounds. Wyner, Olson, Bleich and Mease conjecture another mechanism: averaging of rules that fit the data exactly. We do not decide. AdaBoost need not reach the largest margin (Rudin, Daubechies and Schapire). With a rich enough base class and suitable stopping its error tends to the least possible one (Bartlett and Traskin, reported by Schapire).

**The points in the dispute** are numbers printed in the tables of the two papers; none is read off a figure. Breiman prints top(c), and the smallest margin is $1-2\,$top(c).

**Data.** Volker Lohweg, Banknote Authentication, UCI, CC BY 4.0: 1,372 notes, four numbers from an image of each. The source does not say which of classes 0 and 1 is forged. The runs, splits and turned labels are ours. Turned labels stay turned for the training error; the held-back labels are untouched.`,
      viz: boostViz,
    },
    {
      num: '10.2a', kind: 'Concept', name: 'Linear combinations of base hypotheses L(B, T)',
      deps: ['ml-10.2', 'ml-9.1a'], see: ['ml-5.2b', 'ml-6.5'], tags: ['boosting', 'voting', 'expressiveness'], credit: 'Shalev-Shwartz & Ben-David, 2014; the parity count is our own calculation', verify: true,
      refs: ['UML §10.3', 'UML equations (10.4) and (10.5) and Exercise 2 (authors’ PDF, pp. 137–139, 143)'],
      links: { 'the book, authors’ PDF': BOOK },
      statement: String.raw`Let $B$ be a class of rules with answers $\pm1$. A **vote** of $T$ of them is
$$x\mapsto\sgn\Bigl(\sum_{t=1}^Tw_th_t(x)\Bigr),$$
with $h_t\in B$ and any real weights $w_t$. All these rules form the class $L(B,T)$. There is no constant term outside the sum. AdaBoost after $T$ rounds returns a member of $L(B,T)$.

**Stumps on a line.** Let $B$ hold the rules $\pm\sgn(x-\theta)$ and the constants. Take points $x_1<\dots<x_m$ and ask that no vote is exactly 0 on them. A labelling can be made by $T$ votes if and only if its number of changes between neighbours is

(a) at most $T-1$, or
(b) exactly $T$, with $T$ **odd**.

So every labelling in at most $T$ pieces can be made. The VC dimension of $L(B,T)$ is $T+1$ for odd $T$, and only $T$ for even $T$.`,
      idea: String.raw`**Changes need cuts.** The sum of the votes is a step function. It can change sign only where some stump has its cut. Hence $T$ votes give at most $T$ changes.

**The building.** Put one stump at each change, with weights that alternate $+1,-1,+1,\dots$ (all signs swapped if the first label is $+$). The sum then jumps by $2$ up and down in turn. For an odd number of changes it is $-1,+1,-1,\dots$, which is the pattern. For an even number it is $0,2,0,\dots$ instead; one more vote, the constant with weight $\pm1$, shifts it to $\pm1$.

**Why parity matters.** A stump with a real cut has opposite answers far left and far right. So has any weighted sum of such stumps. If all $T$ votes are spent on $T$ changes, the two ends must have opposite labels. That is an odd number of changes. An even $T$ therefore adds nothing to $T-1$.

**What more votes do.** A larger $T$ makes the class richer. The best rule in it can only get better, but there is more room to be misled by the sample. 10.3 bounds that room.`,
      caption: String.raw`**Build a pattern.** Click the signs in the top row, or choose a point and press *Flip it*. Each row below is one vote; its cut is where the colour turns, and its weight stands at the left. Lower $T$ step by step until the pattern is lost. Press *Alternate*: 11 changes need 11 votes. **Your own votes.** Move cuts and weights of three votes. As long as each has a cut and the sum is nowhere 0, the answer changes an odd number of times. Give one vote no cut (slider at 0): it is now the constant, and an even number becomes possible. Then choose *formula as printed* and compare 2, 3 and 4 votes. **Every pattern.** Six points have 64 patterns, and the constant counts as a vote here. Raise $T$: from 1 to 2 and from 3 to 4 no new row lights up.`,
      scope: String.raw`**Two small slips in the book.** Its equation (10.5) gives the first vote the weight $w_1=0.5$ for every $T$. With its pattern $(-1)^t$ this is right for even $T$ only; $w_1=0.5\,(-1)^T$ repairs it. It also says that $T$ votes shatter any $T+1$ points; that holds for odd $T$. The first conclusion, that any pattern in $T$ pieces can be made, stands. We found both by calculation and know of no official list of errata.

**Ties.** A vote of exactly 0 has no sign here. With another convention for $\sgn(0)$, or with a free constant term, the count for even $T$ changes.

**The constants.** The book’s formula puts its first cut at $-\infty$, which gives the constant rule. We count the constants as stumps.

**Counting.** For $m$ points the number of patterns within reach is
$$2\sum_{k\le T-1}\binom{m-1}k,$$
plus $2\binom{m-1}T$ for odd $T$. With 12 points it stops at all 4,096 from $T=11$ on, because more cuts than gaps are of no use.

**Only the line.** In more dimensions other patterns appear; 10.3 counts some in the plane. Being able to make a pattern does not mean that AdaBoost, which picks votes greedily, will find it in $T$ rounds.`,
      viz: votesViz,
    },
    {
      num: '10.3', kind: 'Lemma', name: 'VC-dimension of L(B, T) is Õ(T · VCdim(B))',
      deps: ['ml-10.2a', 'ml-6.10'], see: ['ml-9.2', 'ml-7.4a'], tags: ['VC dimension', 'boosting', 'growth function'], credit: 'Freund & Schapire, 1997, Theorem 8; this form after Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §10.3.1', 'UML Lemma 10.3, Lemma A.1 and Exercise 4 (authors’ PDF, pp. 139, 143)', 'Freund & Schapire 1997, Theorem 8', 'Schapire, Freund, Bartlett & Lee 1998, p. 2 of the authors’ copy', 'Hanneke 2016; Larsen 2023; Larsen & Ritzert 2022 (abstracts and introductions)', 'Høgsgaard, Larsen & Ritzert 2023; Høgsgaard, Larsen & Mathiasen 2024; Høgsgaard & Larsen 2025 (abstracts)', 'Høgsgaard, preprint of July 2026 (pp. 1–4)'],
      links: { 'the book, authors’ PDF': BOOK, 'Freund & Schapire 1997': FS97, 'Boosting the margin, 1998': SFBL, 'optimal PAC learning (Hanneke)': HANNEKE, 'bagging is optimal (Larsen)': LARSEN, 'optimal weak-to-strong learning': LR22, 'AdaBoost is not optimal': HLR23, 'five runs on five parts': HLM24, 'margin bounds, 2025': HL25, 'preprint of July 2026': H26 },
      statement: String.raw`Let $B$ be a class of rules with answers $\pm1$ and finite VC dimension $d$, and let $L(B,T)$ be all weighted votes of $T$ of its rules (10.2a).

**Lemma.** Let $T\ge3$ **and** $d\ge3$, and write $a=T(d+1)$. Then
$$\begin{aligned}&\operatorname{VCdim}(L(B,T))\\&\quad\le a\,(3\ln a+2).\end{aligned}$$

**An older form** (1997) also covers $d=2$ and every $T\ge1$, and allows a constant term in the vote:
$$2(d+1)(T+1)\log_2\bigl(e(T+1)\bigr).$$

Up to a logarithm the capacity grows at most like $T\cdot d$. This is an upper bound: it does not say that the capacity gets this large.`,
      idea: String.raw`**Count labellings.** Take $m$ examples, with $m\ge d$ and $m\ge T$. By the Sauer–Shelah–Perles lemma (6.10), the rules of $B$ label them in at most $(em/d)^d$ ways.

**Choose $T$ rules:** at most $(em/d)^{dT}$ choices.
**Weigh them.** Each example is now a vector of $T$ answers, and the vote is a halfspace through the origin in $\R^T$. That class has VC dimension $T$ (9.2). So each choice gives at most $(em/T)^T$ labellings.

Together:
$$\Bigl(\frac{em}d\Bigr)^{dT}\Bigl(\frac{em}T\Bigr)^T\le m^{(d+1)T}.$$
The last step says $(e/d)^{dT}(e/T)^T\le1$. This is the left side of the step divided by its right side; $m$ has cancelled. **Here the conditions enter:** since $e<3$, both factors are below 1 when $d,T\ge3$.

If the $m$ examples are shattered, all $2^m$ labellings occur, so $2^m\le m^{(d+1)T}$. An exponential soon beats a power. Solving for $m$ (the book’s Lemma A.1) gives the bound.`,
      caption: String.raw`**Count labellings.** $N$ labellings are drawn at the height $\log_2(N)/m$, so the line at height 1 means all $2^m$. A count above it excludes nothing; only below it is something proved. Move the gold line. For stumps in the plane and $T=3$ the votes make everything up to 7 examples. At 8 they make 254 of 256, a gap too small to see (the ring marks it); we did not count further, so the green line stops. The proof’s count comes below 1 only after the orange dot, at $m=73$. Compare *stumps on a line*, then raise $T$. **Where the conditions enter.** Click cells, or use the sliders. Green cells lie outside the frame too: try $d=2$ with $T=6$, then $T=5$. The bars show why: the part from $d$ and the part from $T$ add up, and the step holds when the sum is at most 0. For $d=2$ the part from $d$ is always above 0, and only a larger $T$ makes up for it. **More and more votes.** Both bounds lie far above the green truth. With *all rules on d points* the truth does not grow at all.`,
      scope: String.raw`**The conditions are sufficient, not necessary.** For $d=2$ the short proof works from $T=6$ on. For stumps on a line ($d=2$) the lemma does not apply, so use the bound of 1997: 82, 323 and 4,909 for $T=3$, 10 and 100. The true values are 4, 10 and 100.

**The plane.** We counted all orders of the points by computer: the largest shattered set has 3 points for $T=1$ and 2, 7 for $T=3$, where the lemma allows 113, and 9 for $T=4$, where it allows 165. So here, unlike on the line, a fourth vote adds something. We did not count further. Votes that are exactly 0 are not allowed.

**No rule for all classes.** If $B$ holds every labelling of $d$ points and there are no others, the VC dimension stays $d$ for every $T$. For stumps on $\R^n$ the book sets as an exercise that votes reach at least $\frac12T\log_2n$; we did not prove it.

**A ceiling, not a forecast.** The bound suggests that test error rises in the end as $T$ grows. For the experiments in their paper of 1998, Freund and Schapire themselves, with Bartlett and Lee, call that prediction clearly incorrect.

**How many examples are needed?** Three questions, often mixed up.
- *PAC learning in general:* Hanneke gave a learner with the optimal number; Larsen showed that bagging is one too.
- *Turning weak into strong learning:* Larsen and Ritzert show that, up to constants, $\frac{d}{\eps\gamma^2}+\frac1\eps\ln\frac1\delta$ examples are enough and, in a stated range of $\gamma$, needed. Here $d$ is the VC dimension of the base class, $\eps$ the allowed true error of the final rule, $\delta$ the allowed chance of failure, and $\gamma$ the edge of the weak learner. AdaBoost runs on five separate parts of the data, joined by majority, reach this (2024).
- *Plain AdaBoost* needs at least one logarithm more (2023). A preprint of July 2026 gives a matching upper bound; we have not seen it reviewed.

We read the abstracts and introductions of these papers, not the proofs.`,
      viz: boundViz,
    },
    {
      num: '10.3a', kind: 'Algorithm', name: 'Viola–Jones face detection with rectangle features',
      deps: ['ml-10.1c', 'ml-10.1b'], tags: ['boosting', 'integral image', 'detection cascade'], credit: 'Viola & Jones, 2001; tables of sums in graphics after Crow, 1984', verify: true,
      refs: ['UML §10.4', 'UML §10.4 (authors’ PDF, pp. 140–141)', 'Viola & Jones 2001, CVPR, reissued as MERL TR2004-043', 'Viola & Jones 2004, International Journal of Computer Vision (abstract only)', 'Jones & Viola 2003, Fast Multi-view Face Detection, MERL TR2003-96 (abstract and section 4)', 'Dooley, Wei, Goldstein & Dickerson 2022, Robustness Disparities in Face Detection (abstract and section 4.2.3)', 'Wang 2014, Image Processing On Line 4, pp. 128–133', 'Commin 2015, Robust Real-time Extraction of Fiducial Facial Feature Points using Haar-like Features, arXiv 1505.04286 (one passage)', 'Crow 1984, SIGGRAPH (not read; named by Viola & Jones)'],
      links: { 'the book, authors’ PDF': BOOK, 'Viola & Jones 2001 (MERL report)': VJ, 'journal version, 2004': VJ04, 'an analysis with code (IPOL)': IPOL, 'turned heads (Jones & Viola 2003)': JV03, 'who is missed (Dooley and others 2022)': DOOLEY, 'a count of features (Commin 2015)': COMMIN },
      statement: String.raw`**Given:** a grey picture. **Goal:** say whether and where it shows an upright, frontal face. (Who it is, is another question.)

**1. Features.** A mask of 2, 3 or 4 equal rectangles lies in a window of $24\times24$ pixels. Its value is the sum of the pixels in one group of rectangles minus the sum in the other.
**2. Table.** Compute once
$$I(x,y)=\sum_{x'\le x,\ y'\le y}p(x',y').$$
Any rectangle sum then takes 4 look-ups; two adjoining rectangles take **6**, three 8, four 9, whatever their size.
**3. Weak rule.** One feature, one threshold, one direction: a stump.
**4. AdaBoost** picks one stump per round (10.1c).
**5. Cascade.** Votes are arranged in stages. The threshold of each vote is lowered from AdaBoost’s 0 until almost every face passes; the price is more false alarms. A window that fails one stage is dropped at once. Windows of all places and several sizes are tried.`,
      idea: String.raw`**Why the table works.** The sum over a rectangle is the table at its lower right corner, minus the entries above it and to its left, plus the corner that was taken off twice. Neighbouring rectangles share corners, so two need 6 entries and not 8.

**Why so many features?** With the two-part masks in both directions, the three-part masks in both, and the four-part mask, a $24\times24$ window has
$$\begin{aligned}&2\cdot43{,}200+2\cdot27{,}600\\&\quad+20{,}736=162{,}336\end{aligned}$$
masks. No one would compute them all for each window. AdaBoost is used to *choose* a few.

**Why a cascade?** Nearly every window shows no face. If a stage keeps a share $a$ of the faces that reach it and a share $b$ of the other windows, $n$ such stages keep $a^n$ and $b^n$. With $a=0.99$, $b=0.3$ and $n=10$ that is 90% and 0.0006%. Most windows are dropped after a few features, so the average work stays small. AdaBoost’s own threshold aims at few errors of both kinds. Here a lost face is lost for good, while a false alarm can still be stopped by a later stage. Hence the lowered thresholds.

**What the first features see.** In the paper, the first compares the eyes with the upper cheeks, the second the eyes with the bridge of the nose.`,
      caption: String.raw`Every face on this page is a drawing by us; no photograph of a person is used. **Move a mask.** Drag the gold handle or use the sliders. The coloured corners on the right are all that is read. Make the mask larger: more pixels, no more look-ups. Press the two buttons for the features named in the paper. Choose *flat grey* with *three in a row*, and switch off the double count of the middle. **A small detector.** Scenes, faces and training are all ours, so a good result here shows how the method works, not how well it does on photographs. Start with one stage in use and add the others: the purple map thins out and most false alarms go. Change the scene, the window and the strictness, and look for its mistakes. The small face shows what our own training picked first. **The detector of 2001.** The first chart shows published results. In the second, set the two rates of a stage and see how they multiply.`,
      scope: String.raw`**Our detector is a toy.** We trained it with AdaBoost on all 162,336 masks, with 400 drawn faces and 400 other windows per stage. Its 4 stages hold 5, 10, 20 and 35 features. On the 40 scenes shown here, which were not used in training, the 24-pixel window finds all 159 faces of its size and gives 33 false alarms. After stage 1 alone there are 2,709. We set the threshold of each stage so that 99.5% of 1,000 other drawn faces pass it. With the thresholds left at 0 the same 159 faces are found with 5 false alarms: on such easy drawings the lowering was not needed. On average it computes 8.1 of the 70 features per window. Windows with almost no contrast are dropped without a feature. It knows only our own drawings, all made by one recipe, and says nothing about photographs. A box counts as right when its corners lie within a quarter of the face’s size.

**The drawn face** is ours; it shows no person. Viola and Jones trained on 4,916 faces taken from web pages (with mirror images 9,832), without a stated licence; we do not show them.

**Detail matters.** Three equal rectangles do not cancel on a flat picture, so the middle must count twice, or means be compared. Each window is divided by the spread of its grey values, from a second table of squared pixels. Larger faces are found by enlarging the detector.

**Counts in print differ.** The paper says “over 180,000” features, Wang’s article (IPOL) 162,336 for five patterns, and Commin (arXiv, 2015) 45,396. We found no source that explains the gap. The book’s $24^4$ is only an upper bound for the 90,000 single rectangles.

**The published detector** had 38 stages with 6,061 features, starting with 1, 10, 25, 25 and 50; about 10 were computed per window on average on the test set. A picture of $384\times288$ took about 0.067 s on a 700 MHz processor. That time is for a coarser scan (starting scale 1.25, step 1.5); the rates were measured with the fine scan (both 1.0), which is slower. At 78 false detections among 75,081,800 windows it found 92.1% of 507 faces. The points for Rowley, Baluja and Kanade come from several versions of their detector, so we do not join them. A result by Roth, Yang and Ahuja (94.8% at 78) was measured on fewer pictures and is left out.

**Who is found?** The paper reports one rate for all faces in the test set. It gives none for groups of people, for turned heads or for poor light. Limits are known from later work. Jones and Viola (2003) write that this frontal detector copes with about 15 degrees of tilt to either side, and trained further detectors for tilted heads and profiles. Dooley, Wei, Goldstein and Dickerson (2022) tested six later detectors, not this one, on pictures with added noise and other damage. In the one data set with labels for skin type and light, all six did worse on people with darker skin, and all but one were upset more easily in dim light. The multiplication of rates needs no independence, but each rate must be measured on the windows that reach that stage.`,
      viz: facesViz,
    },
  ],
};
