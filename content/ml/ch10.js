// UML chapter 10, part a: 10.1, 10.1a, 10.1b, 10.1c. Views in ch10.viz.js, models in ch10a.model.shared.js, data in ch10.data.shared.js.
import { boostViz, piecesViz, promiseViz, sweepViz } from './ch10.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf', S90 = 'http://www.schapire.net/papers/strengthofweak.pdf', KV94 = 'https://www.cis.upenn.edu/~mkearns/papers/crypto.pdf', K88 = 'https://www.cis.upenn.edu/~mkearns/papers/boostnote.pdf', FS96 = 'http://www.schapire.net/papers/FreundSc96b.pdf', FS97 = 'http://www.schapire.net/papers/FreundSc95.pdf', IPOL = 'https://www.ipol.im/pub/art/2014/104/article.pdf', BANK = 'https://archive.ics.uci.edu/dataset/267/banknote+authentication', CCBY = 'https://creativecommons.org/licenses/by/4.0/', RDS = 'https://www.jmlr.org/papers/volume5/rudin04a/rudin04a.pdf', W26 = 'https://arxiv.org/pdf/2604.07055', RSD = 'https://proceedings.mlr.press/v23/rudin12.html', FHT = 'https://hastie.su.domains/Papers/AdditiveLogisticRegression/alr.pdf', D00 = 'https://web.engr.oregonstate.edu/~tgd/publications/mlj-randomized-c4.pdf', LS10 = 'http://www.cs.columbia.edu/~rocco/Public/mlj9.pdf', MNW = 'https://arxiv.org/pdf/2205.09628', EXPL = 'http://www.schapire.net/papers/explaining-adaboost.pdf';
const NOTE = 'Volker Lohweg, Banknote Authentication, UCI Machine Learning Repository, doi 10.24432/C55P57 (CC BY 4.0)';

export default {
  collection: 'ml', chapter: 10, title: 'Boosting',
  summary: String.raw`A weak learner promises only a little: under every distribution, from enough examples and with high probability, its error is at most 1/2 − γ for a fixed margin γ > 0. Boosting turns such a learner into a strong one. AdaBoost gives more weight to the training examples that were just missed, fits the next weak rule to the new weights, and lets all rules vote. If every round keeps the margin γ, its training error is at most exp(−2γ²T) after T rounds. The vote is a halfspace over T weak rules, whose VC dimension is, up to a logarithm, at most of the order of T times that of the weak class. This bound suggests that T balances fit against complexity; experiments often do not follow it (10.2, 10.3). The face detector of Viola and Jones is built this way, from stumps on rectangle features.`,
  items: [
    {
      num: '10.1', kind: 'Definition', name: 'γ-weak learnability',
      deps: ['ml-3.1'], see: ['game-3.3'], tags: ['boosting', 'weak learning', 'PAC learning'], credit: 'Michael Kearns & Leslie Valiant, 1988–89; Robert Schapire, 1990 (weak and strong learning are equivalent)',
      refs: ['UML §10.1', 'UML Definition 10.1', 'Schapire 1990, pp. 197–203', 'Kearns & Valiant, manuscript of the 1994 journal paper, definition of weak learnability', 'Kearns, Thoughts on Hypothesis Boosting, class note, December 1988', 'Freund & Schapire 1996, game theory and boosting, §4.1', 'Freund & Schapire 1997, authors’ version, p. 11', 'Kearns & Valiant 1989 (not read; known from Schapire 1990)'],
      links: { 'the book (authors’ PDF)': BOOK, 'Schapire 1990': S90, 'Kearns & Valiant 1994': KV94, 'Kearns 1988': K88, 'Freund & Schapire 1996': FS96, 'Freund & Schapire 1997': FS97 },
      statement: String.raw`Let $\mathcal H$ be a class of rules $X\to\{-1,+1\}$ and $\gamma>0$ a fixed number. A learning algorithm is a **$\gamma$-weak learner** for $\mathcal H$ if there is a function $m_{\mathcal H}(\delta)$ with this property. For **every** $\delta\in(0,1)$, **every** distribution $D$ on $X$ and **every** labelling $f$ that some rule of $\mathcal H$ matches without error under $D$: from $m\ge m_{\mathcal H}(\delta)$ independent examples it returns, with probability at least $1-\delta$, a rule $h$ with
$$\begin{aligned}L_{D,f}(h)&=D\{x:h(x)\ne f(x)\}\\&\le\tfrac12-\gamma.\end{aligned}$$
$\mathcal H$ is **$\gamma$-weakly learnable** if it has such a learner. The rule $h$ need not belong to $\mathcal H$.
In PAC learning (3.1) the error must get below every $\eps>0$. Here one fixed error, a little better than a coin, is enough.`,
      idea: String.raw`**A promise about all distributions.** One data set can refute it, never prove it. A proof has to cover all weights at once.
**Such a proof, for boxes.** Take the four stumps that say + on the inner side of one edge, one vote each, and "always −" with three votes. Inside the box the sum is $4-3=1$. Outside, at least one edge says −, so the sum is at most $2-3=-1$. So the right side always wins by at least 1 of 7 votes. Average this over any $D$: at least one of the rules errs with at most $\frac12-\frac1{14}=\frac37$. For strips, two edges against one constant vote give $\frac12-\frac16=\frac13$.
**Conversely,** by the minimax theorem (game 3.3), if on finitely many points every distribution admits a stump with error at most $\frac12-\gamma$, then one weighted vote of stumps is right on every point. That vote is what boosting looks for.
**From weak to strong.** Schapire’s first method trains three rules, each with error at most $a$ on its own distribution. The second distribution puts half its weight on the mistakes of $h_1$; the third looks only where $h_1$ and $h_2$ differ. Their majority errs with at most $3a^2-2a^3$, which is less than $a$ for $0<a<\frac12$. Repeating the step brings the error below any $\eps>0$.`,
      caption: String.raw`**Your distribution:** the chessboard with equal weights lets the best stump err with 4/9, below the bar. The third picture adds eleven distributions drawn at random: they all say yes too. Press "Hardest for stumps": four places are enough to refute the promise. Choose "box", then press the button again: 3/7 is still below the bar of 0.45, and no weights do worse. Raise γ to 0.08 and the promise breaks. Tap a place to add weight, or use the two sliders. **Learning from samples:** now the learner sees only $m$ examples. Set γ to 0.05: with "box" and the hardest weights, more examples bring the stump below the bar in almost every run, yet its mean error never gets below 3/7. The learned box goes to 0. With γ = 0.08 the stump fails for every $m$. **Three make one better:** move the share of $h_2$’s mistakes: the pieces move, their sum stays. Then repeat the step.`,
      scope: String.raw`**What is computed.** Errors on the nine places are exact fractions. The curves are our own simulation, 400 samples each, and move by a few points with other samples. The bounds 3/7 and 1/3 and their proof by votes are also worked out here, not taken from the book. The proved sample size uses Hoeffding’s inequality for the ten stumps that differ on the nine places; it is far from the smallest possible. On a continuous space 3/7 and 1/3 may be approached rather than reached.
**The box learner** picks the box with the fewest mistakes on its sample. A chessboard is not a box, so there the realizable case is broken and nothing is promised for it.
**Two definitions.** In the book γ is constant and running time is not mentioned. Schapire (1990) asks for a learner that runs in polynomial time, and lets the advantage shrink like one over a polynomial.
**Statistically nothing is gained:** a class of infinite VC dimension is not weakly learnable either. Kearns called the question "inherently a computational one".
**All distributions are needed.** Schapire reports a result of Kearns and Valiant: under the uniform distribution alone, monotone Boolean functions are weakly but not strongly learnable.
**Voting alone is not enough.** In an example of Kearns (1988) a weak learner, run again and again on the same distribution, may miss the same rare case each time; so does the majority.
**The 1990 method is not AdaBoost** (10.1c). In between came Freund’s boost-by-majority, which must know γ in advance (Freund and Schapire 1997).`,
      viz: promiseViz,
    },
    {
      num: '10.1a', kind: 'Proposition', name: 'Decision stumps weakly learn 3-piece classifiers', verify: true,
      deps: ['ml-10.1', 'ml-6.6a'], see: ['ml-6.8'], tags: ['decision stumps', 'weak learning', 'ERM'], credit: 'Textbook example: Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §10.1', 'UML Example 10.1'], links: { 'the book (authors’ PDF)': BOOK },
      statement: String.raw`A **3-piece classifier** on $\R$ says one label outside an interval $[\theta_1,\theta_2]$ and the opposite label inside it: $+,-,+$ or $-,+,-$. A **decision stump** with threshold $\theta$ and sign $b\in\{-1,+1\}$ is
$$h_{\theta,b}(x)=\begin{cases}b&\text{if }x\le\theta,\\-b&\text{if }x>\theta,\end{cases}$$
where $\theta=\pm\infty$ is allowed (a constant rule).
(a) For every distribution $D$ and every 3-piece target, stumps reach a true error of at most $\frac13$, or come as close to it as one likes.
(b) Finding a stump with the fewest mistakes on enough independent examples is a **$\frac1{12}$-weak learner** for 3-piece classifiers: with probability at least $1-\delta$ its true error is at most
$$\tfrac13+\tfrac1{12}=\tfrac5{12}=\tfrac12-\tfrac1{12}.$$`,
      idea: String.raw`**Three pieces, one given up.** A stump can match any two of the three pieces. To give up an outer piece, put the threshold at the far edge of the middle. To give up the middle, use a constant. The three masses add up to 1, so the lightest has at most $\frac13$. If all masses are equal, no stump does better.
**Both signs are needed.** With only "+ on the left" the target − on the left, + on the right (left mass 0) with masses ½ and ½ leaves every stump an error of ½.
**From the best stump to the learned one.** The learner sees examples, not masses. Stumps on the line have VC dimension 2. So with order $\log(1/\delta)/\eps^2$ examples the learned stump is within $\eps$ of the best one with probability $1-\delta$ (6.8). The book takes $\eps=\frac1{12}$. A smaller $\eps$ costs more examples and gives any margin below $\frac16$, not $\frac16$ itself.
**More pieces.** For $2k+1$ pieces list $2k+1$ stumps, one for each cut $0,\dots,2k$, each right on both pieces beside its cut. Every piece is wrong in exactly $k$ of them. So their average error is $k/(2k+1)$ for any masses, and the best is no worse. With equal masses all of them have exactly this error.`,
      caption: String.raw`**Three masses:** drag the gold point or use the sliders. The deeper the colour, the harder the masses; the lines inside the triangle show where the piece given up changes. Press "Equal thirds" for the worst case. Now switch "stumps of both signs" off and set the left mass to 0: the least error jumps to 1/2. Switch it on again. **Learning from a sample:** press "Equal thirds" and set $m$ to 12: most learned stumps have a true error above 1/3, and some lie above 5/12. The training error of a sample can be far lower than its true error. Raise $m$: the histogram moves towards 1/3, the red line stays clear. **More pieces:** with equal masses all rows tie. Take rising or random masses: one stump does better than the average. With 9 pieces the promise shrinks to 4/9.`,
      scope: String.raw`**Do not mix the two margins.** $\frac13$ is the error of the best stump. The learned stump may exceed it at any sample size; what has a guarantee is $\frac5{12}$, with probability $1-\delta$. On a fixed weighted sample there is no such gap: there the best stump always errs with at most $\frac13$ of the weight. AdaBoost uses this (10.1c).
**"Or as close as one likes".** The book takes $\theta$ to be a real number and says that a stump agrees with any two pieces. If the middle is lightest and $D$ has no bounds, that is true only in the limit, because no real threshold gives a constant rule. We allow $\pm\infty$. An isolated heavy point exactly on an edge can also be approached only.
**The sample size** in the book has no constant, so the page gives none; it shows 400 samples that we simulated; all errors read from them are our own calculation. There $x$ is uniform on $[0,1]$. For another continuous $D$ masses and order would be the same; only the place of the threshold inside its gap would differ.
**More than three pieces** are not in the book: that case is our own calculation, with the proof given above. An even number $2k+2$ gives the same worst case as $2k+1$: 4 pieces give $\frac13$, 6 give $\frac25$. If the number of pieces has no limit, no fixed γ works for stumps.
**The definition of the book** has the same two rays and closed middle; its stumps are written with the sign on the right. We keep "b on the left" throughout.`,
      viz: piecesViz,
    },
    {
      num: '10.1b', kind: 'Algorithm', name: 'ERM for decision stumps under example weights', verify: true,
      deps: ['ml-10.1a'], see: ['ml-10.1c'], tags: ['decision stumps', 'sorting', 'ERM'], credit: 'Textbook form: Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §10.1.1', 'UML pp. 133–134 of the authors’ PDF', 'Wang 2014, IPOL 4, pp. 128–133 (threshold and sign in one pass)', NOTE], links: { 'the book (authors’ PDF)': BOOK, 'Wang 2014': IPOL, 'banknote data': BANK, 'licence CC BY 4.0': CCBY },
      statement: String.raw`Given examples $x_i\in\R^d$, labels $y_i=\pm1$ and weights $D_i\ge0$ with sum 1. Wanted: the coordinate $j$, threshold $\theta$ and sign $b$ of the stump "$b$ where $x_j\le\theta$, else $-b$" with the least weighted error.
For each coordinate $j$:
(1) Sort the examples by $x_j$. Start with $\theta$ left of all of them and
$$F=\sum_{i:\,y_i=+1}D_i,$$
the error of "+ where $x_j\le\theta$", which is a constant rule here. Compare $F$ (sign +) and $1-F$ (sign −) with the best so far.
(2) Pass the examples in order. At each one set
$$F\leftarrow F-y_iD_i.$$
(3) If the next value of $x_j$ is **different**, or if this was the last example, a threshold fits here: compare $F$ and $1-F$ again.
After sorting, this takes $O(dm)$ steps.`,
      idea: String.raw`**Only one example changes sides.** Moving θ past example $i$ turns the prediction for it from − to +. If $y_i=+1$, an error disappears and $F$ falls by $D_i$. If $y_i=-1$, an error appears and $F$ grows by $D_i$. All others keep their prediction. So one addition replaces a new sum over all $m$ examples.
**Why finitely many thresholds suffice.** Between two neighbouring values nothing changes, so one θ per gap is enough, plus one on each side of all points.
**Why ties matter.** Examples with equal $x_j$ cross together. Inside such a group $F$ passes through values that no stump has. They must be computed, but not compared.
**The other sign is free.** The mirrored stump is right exactly where the first is wrong. The weights add up to 1, so its error is $1-F$. The lowest point of $F$ serves one sign, the highest the other.
**Sort once.** Sorting costs $O(dm\log m)$ with comparisons. In boosting only the weights change from round to round, so the order can be kept.`,
      caption: String.raw`**Step by step:** the page opens inside a tie: $F$ has dropped to 1 of 18, but no threshold can stand there. Press "Next step" twice: at the end of the tie $F$ is 3. Go on through the second coordinate; the green bar is the best so far, the dashed outlines show in advance what is still to come, and the text compares the work with adding up afresh. Then choose "− on the left" and move to the last step: the best single-sign stump errs with 7 of 16. Switch on the mirrored stump: 1 of 16. The green part above a bar is the mirrored error. Change weights or flip a label and sweep again. **1,372 banknotes:** all four curves start at the weight of class 1 and end at the weight of class 0. Look for a low point yourself, then press "Go to the best threshold". Move the round slider: boosting changes the weights, and another feature becomes best.`,
      scope: String.raw`**The book treats one sign only,** for simplicity. That is not enough for a weak learner: see the switch in 10.1a. A published face-detection analysis (Wang 2014) searches threshold and sign in the same single pass.
**Equal best stumps** are common. Our rule: first coordinate, then + on the left, then the smallest threshold. Other rules give other stumps with the same error, and later boosting rounds may then differ slightly.
**Thresholds** stand in the middle of a gap. The weighted error is the same anywhere in the gap; the predictions for new points are not.
**In the first view** weights are whole numbers, so ties and comparisons are exact.
**The count.** For the banknotes one round needs 4 · 1,372 = 5,488 updates. Adding up afresh at each of the 5,020 different stops would need about 6.9 million terms.
**Data:** Banknote Authentication, Volker Lohweg, UCI repository, CC BY 4.0; numbers unchanged. 1,372 rows with four numbers, without units: variance, skewness and kurtosis of a wavelet-transformed image (the source prints "curtosis") and the entropy of the image; 762 of class 0 and 610 of class 1. The source does not say which class is forged, so we do not guess. 24 rows repeat earlier ones.`,
      viz: sweepViz,
    },
    {
      num: '10.1c', kind: 'Algorithm', name: 'AdaBoost', verify: true,
      deps: ['ml-10.1b'], see: ['game-3.7', 'ml-10.1', 'ml-9.3e'], tags: ['boosting', 'AdaBoost', 'reweighting'], credit: 'Yoav Freund & Robert Schapire, 1995 (journal version 1997)',
      refs: ['UML §10.2', 'UML p. 135 of the authors’ PDF, and Exercise 10.3', 'Freund & Schapire 1997, authors’ version, Figure 2 and pp. 11–14', 'Rudin, Daubechies & Schapire 2004, pp. 1567–1569', 'Rudin, Schapire & Daubechies 2012 (abstract)', 'Wang 2026, arXiv 2604.07055 (abstract and introduction; proof not checked)', 'Friedman, Hastie & Tibshirani 2000, p. 345', 'Dietterich 2000, Table 3', 'Long & Servedio 2010, Theorem 2', 'Mansour, Nock & Williamson 2022 (abstract)', 'Schapire, Explaining AdaBoost, Table 2', NOTE],
      links: { 'the book (authors’ PDF)': BOOK, 'Freund & Schapire 1997': FS97, 'Rudin, Daubechies & Schapire': RDS, 'open problem 2012': RSD, 'Wang 2026': W26, 'Friedman, Hastie & Tibshirani': FHT, 'Dietterich 2000': D00, 'Long & Servedio 2010': LS10, 'Mansour, Nock & Williamson': MNW, 'Explaining AdaBoost': EXPL, 'banknote data': BANK, 'licence CC BY 4.0': CCBY },
      statement: String.raw`Input: training examples $(x_i,y_i)$, $i=1,\dots,m$, with $y_i=\pm1$, a weak learner, and a number of rounds $T$. Start with $D^{(1)}_i=1/m$. In round $t=1,\dots,T$:
(1) The weak learner returns $h_t$ for the weights $D^{(t)}$. Its weighted error is
$$\eps_t=\sum_{i:\,h_t(x_i)\ne y_i}D^{(t)}_i.$$
(2) Its vote is
$$w_t=\tfrac12\ln\frac{1-\eps_t}{\eps_t}.$$
(3) New weights, with $Z$ chosen so that they add up to 1:
$$D^{(t+1)}_i=\frac{D^{(t)}_i\,e^{-w_ty_ih_t(x_i)}}{Z}.$$
Output:
$$h(x)=\sgn\Bigl(\sum_{t=1}^Tw_th_t(x)\Bigr).$$
This needs $0<\eps_t<1$. If $\eps_t=0$, stop and output $h_t$.`,
      idea: String.raw`**What the update does.** Before $Z$, missed examples are multiplied by $e^{w_t}$ and the others by $e^{-w_t}$. The missed weight becomes $\eps_te^{w_t}=\sqrt{\eps_t(1-\eps_t)}$, the other $(1-\eps_t)e^{-w_t}$, the same number. So $Z$ is twice that, and the true factors are
$$\frac1{2\eps_t}\ \text{(missed)},\quad\frac1{2(1-\eps_t)}\ \text{(right)}.$$
**The last rule is worth nothing now.** Its mistakes hold exactly half of the new weight. The next rule must know something else.
**Where the vote comes from.** $Z=(1-\eps_t)e^{-w}+\eps_te^{w}$ is smallest for exactly this $w_t$. The product of all $Z$ bounds the training error (10.2). The vote is half the log-odds of being right: 0 at $\eps_t=\frac12$, without limit as $\eps_t\to0$, negative above ½.
**Stuck.** At $\eps_t=\frac12$ the vote is 0, the weights stay, and the same thing happens for ever.
**What a vote of stumps can say.** It is a sum of one function of $x_1$ and one of $x_2$. For the four corners of a rectangle such sums satisfy $s(a,c)+s(b,d)=s(a,d)+s(b,c)$. With + on one diagonal and − on the other this is impossible. So no number of rounds fits "four corners".`,
      caption: String.raw`**Your points:** the page shows round 3 on the ring. Area is weight; red rings mark what this round’s stump misses. Compare the bars: the red ones together now weigh 1/2, and so do the teal ones. Press "Next round". The joined line, the mistakes of the vote, is not steady: 0 mistakes from round 7, 1 again in round 12, then 0. Choose "four corners": stuck at once. Tap to add a point there and the run goes on, but the four corners can never all be right. "One clash" has + and − at the same place, drawn side by side: one mistake always remains. **1,372 banknotes:** add stumps one by one. The weight moves to the notes near the border, and the mistakes go 201, 201, 105, 141, 73. "The votes so far" shows the sum for each feature. **Weights that cycle:** three rules, each wrong on one example. Show more rounds, then drag the start: the error always goes to 0.190983.`,
      scope: String.raw`**Training error only.** Nothing here says how the vote does on new notes. In our run on the banknotes the mistakes are first 0 after 34 stumps, then 2, 0, 2, 0, 1, 0, 1, 0, 1, and 0 from round 44 to 60, where we stop. Stumps are exact minimizers with the tie rule of 10.1b.
**Conventions.** The book calls the vote "inversely proportional" to the error; it is half the log-odds. The 1997 paper has labels 0 and 1 and shrinks only the right examples; after normalizing it is the same. A score of 0 counts as a mistake here, and values within $10^{-12}$ of a limit as equal to it. Dots have a radius of at least 2 pixels.
**The cycle.** From equal weights we compute the errors $\frac13,\frac14,\frac16,\frac15,\frac3{16},\frac5{26},\dots$, made of Fibonacci numbers. The limit $(3-\sqrt5)/4$ is due to Rudin, Daubechies and Schapire (2004). Whether AdaBoost always ends in a cycle was posed as an open problem in 2012. A paper of 2026 reports a computer-assisted counterexample with 2,500 examples; we have not checked it.
**Another view.** Friedman, Hastie and Tibshirani read AdaBoost as stagewise fitting of an additive logistic model.
**Wrong labels.** In Dietterich’s test (C4.5 trees, 9 data sets) boosting against bagging went 5 wins, 0 losses, 4 ties without noise, and 0, 6, 3 with 20% noise. That is not a law: on the letter data with 20% noise Schapire’s table gives AdaBoost 15.7% test error, BrownBoost 10.5%. Long and Servedio prove a worst case: for every convex potential (under mild conditions) and every noise rate below ½, some four examples and two real-valued base rules make the minimizer under noise get two of the four wrong. They blame the potential; Mansour, Nock and Williamson blame the linear model class in that setting.
**Data:** Volker Lohweg, UCI repository, CC BY 4.0; class 1 is read as +1, class 0 as −1.`,
      viz: boostViz,
    },
  ],
};
