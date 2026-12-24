// Machine learning, chapter 11, part b: 11.2c, 11.2d and 11.2e. Views in ch11b.viz.js, models in ch11b.model.shared.js, data in ch11b.data.shared.js.
import { splitViz, failViz, curvesViz } from './ch11b.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf', STONE = 'https://sites.stat.washington.edu/courses/stat527/s13/readings/Stone1974.pdf', CT10 = 'https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf', VS06 = 'https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-7-91', LADDER = 'https://arxiv.org/pdf/1502.04585', REUSE = 'https://arxiv.org/pdf/1506.02629', RECHT = 'https://arxiv.org/pdf/1902.10811', KAGGLE = 'https://proceedings.neurips.cc/paper/2019/file/ee39e503b6bedf0c98c388b7e8589aca-Paper.pdf', ENGSTROM = 'https://arxiv.org/abs/2005.09619';
const DIGITS = 'https://doi.org/10.24432/C50P49', CCBY = 'https://creativecommons.org/licenses/by/4.0/', LOOG = 'https://arxiv.org/pdf/1907.05476', VIERING = 'https://arxiv.org/pdf/2103.10948', LCDB = 'https://arxiv.org/pdf/2505.15657', CORTES = 'https://proceedings.neurips.cc/paper_files/paper/1993/file/1aa48fc4880bb0c9b8a3bf979d3b917e-Paper.pdf';

export default {
  collection: 'ml', chapter: 11,
  items: [
    {
      num: '11.2c', kind: 'Concept', name: 'Train–validation–test split',
      deps: ['ml-11.2'], see: ['ml-4.5', 'ml-2.2'], tags: ['validation', 'model selection', 'test set'], credit: 'Two levels of leaving out: Stone, 1974, who points to Mosteller & Tukey, 1968; attack on a public score: Blum & Hardt, 2015', verify: true,
      refs: ['UML §11.2.5', 'UML §11.2.5 and Theorems 11.1, 11.2 (authors’ PDF, pp. 146–151)', 'Stone 1974, J. R. Stat. Soc. B 36, pp. 111–115', 'Varma & Simon 2006, BMC Bioinformatics 7:91 (abstract, results, conclusion)', 'Cawley & Talbot 2010, JMLR 11, 2079–2107 (abstract, introduction, part of section 4)', 'Blum & Hardt 2015, The Ladder, section 5, Theorem 5.1', 'Dwork, Feldman, Hardt, Pitassi, Reingold & Roth 2015 (abstract and section 5)', 'Recht, Roelofs, Schmidt & Shankar 2019, sections 2.1, 4, 5.1, Tables 11 and 14', 'Roelofs and others 2019, meta-analysis of 120 Kaggle competitions (abstract, sections 1, 3.4, 3.5)', 'Engstrom, Ilyas, Santurkar, Steinhardt, Tsipras & Madry 2020 (abstract)', 'Mosteller & Tukey 1968 (not read; named by Stone)'],
      links: { 'the book, authors’ PDF': BOOK, 'Stone 1974 (scan on a course page)': STONE, 'Varma & Simon 2006': VS06, 'Cawley & Talbot 2010': CT10, 'Blum & Hardt 2015': LADDER, 'reusable hold-out (Dwork and others)': REUSE, 'new test sets (Recht and others)': RECHT, 'Kaggle meta-analysis': KAGGLE, 'bias in the new ImageNet set (Engstrom and others)': ENGSTROM },
      statement: String.raw`Cut the examples at random into three parts, each with one task:

- **training**: fit every candidate;
- **validation**: choose the winner $\hat h$ among $r$ candidates;
- **test**: score $\hat h$ once, and report that number.

Let the examples be i.i.d. and the loss lie in $[0,1]$. The winner is fixed before the $m_t$ test examples are opened. So the test error is right on average, and by 11.1, with probability at least $1-\delta$,
$$\abs{L_T(\hat h)-L_D(\hat h)}\le\sqrt{\frac{\ln(2/\delta)}{2m_t}}.$$
The winner’s *validation* error has no such claim. In expectation it is too low, or at best right:
$$\begin{aligned}\mathbb E\min_jL_V(h_j)&\le\mathbb E\min_jL_D(h_j)\\&\le\mathbb E\,L_D(\hat h).\end{aligned}$$
Only the wider band of 11.2, with $\ln(2r/\delta)$, covers it.`,
      idea: String.raw`**Why the winner looks too good.** Fix the candidates. For each of them the validation error is right on average. But the least of several numbers is at most each single one, so its mean is at most the least of the means. That is the first inequality. The second holds because no winner can be better than the best candidate.

**Skill and luck.** The winner is the candidate with the lowest *shown* error. A low shown error comes from a good rule or from a lucky draw of the validation part. Choosing collects both. On a fresh part the skill stays and the luck is drawn again.

**The rôle counts, not the name.** What makes a part honest is that nothing was decided with it. If the test part takes part in the choice, it becomes a validation part. Then the unused validation part gives the honest number.

**Using scores again and again** is worse than choosing. Hand in random answer sheets, keep those with a score of at least one half, and take their majority. The majority is built from the scores, so it is not one of $r$ candidates fixed in advance. The band of 11.2 does not cover it. This is the attack of Blum and Hardt.`,
      caption: String.raw`**Three parts.** Candidate $1,2,\dots$ is the vote of the 1, 3, 5, … features that look best in training. In the first data set the winner shows 10% on validation, 35% on test, and truly errs 27%. One data set can go either way, so press *Another data set*; the right chart has all 300. The black bar of the part that chooses lies left of zero. Now let the *test part* choose: its bar moves left, and the validation bar goes back to zero. With one candidate there is no choice, and both are honest. **A public score.** The labels are coin flips, so nothing can be learnt. Hand in more sheets: the public part turns green, the sealed part stays half and half. Compare *best single sheet*, which keeps to the band of 11.2 in this run. **Published models.** Every model does worse on the new test set, yet the order hardly changes. Move through the models, then switch to ImageNet.`,
      scope: String.raw`**Our data sets are invented.** Each example has 40 yes/no features. Six agree with the label with chance 60% to 70%, the others are coins, all independent. So the true error of every vote is computed exactly. With 60, 20 and 20 examples and 20 candidates the winner’s validation error is 10.7 points too low on average, and the test error is off by less than 0.1. Chosen on the test part, that part is 10.5 points too low. With 120, 40 and 40 examples the first figure falls to 5.8.

**One number needs an interval.** With 20 test examples the 95% band is ±30 points. “Opened once” makes the number honest, not precise. The training part must also stay apart: features, scaling or cleaning chosen with all the data break the assumption.

**The attack** in numbers: 1,000 labels and 1,000 sheets, mean of 20 runs of ours: public error of the majority 29%, of the best single sheet 45%, true error 50%. A sheet is “lucky” if at least half of its public answers are right. Where the lucky sheets are tied, or as long as there is none, a coin tossed for each label decides. The theorem of Blum and Hardt says that the public error falls by at least a constant times $\sqrt{k/n}$ with probability $2/3$.

**In published work.** Varma and Simon tuned classifiers by cross-validation (scoring on parts left out in turn) on data without any difference between the classes: 40 samples, 6,000 features. The mean error reported for the winner was 37.8% and 41.7% for two methods; the truth is 50%. With the choice repeated inside each outer part, the first became 54.2%. Cawley and Talbot find that such effects can be as large as the differences between learning algorithms. In a simulation by Dwork and others a reused hold-out part showed over 63% accuracy on pure noise. Their *Thresholdout* answers with the training value when the two parts agree and otherwise with the hold-out value plus noise; it stayed honest up to about 4 points.

**Often reuse hurt less than feared.** Recht and others collected new test sets. The 34 CIFAR-10 models lose 2.9 to 15.4 points, the 67 ImageNet models 6.2 to 13.6. But only 25 of 561 and 39 of 2,211 pairs change order. The authors ascribe the drop to slightly harder images, not to reuse, and add that a loss equal for all models cannot be excluded. Engstrom and others hold that the way the ImageNet images were matched adds a statistical bias; after correction 3.6 ± 1.5 points of a drop of 11.7 ± 1.0 stay unexplained. In 120 Kaggle competitions Roelofs and others saw little evidence of substantial overfitting; the exceptions had small or not i.i.d. test parts.

**The model figures** are copied from Tables 11 and 14 of Recht and others.`,
      viz: splitViz,
    },
    {
      num: '11.2d', kind: 'Concept', name: 'Diagnosing failure: approximation versus estimation error',
      deps: ['ml-11.2', 'ml-5.2a'], see: ['ml-3.2b', 'ml-5.2b', 'deep-6.10'], tags: ['validation', 'overfitting', 'error decomposition'], credit: 'Shalev-Shwartz & Ben-David, 2014', verify: true,
      refs: ['UML §11.3', 'UML §11.3 and Remark 11.1 (authors’ PDF, pp. 151–154)', 'Kearns, Mansour, Ng & Ron (author’s copy of the conference version, COLT 1995): the test bed of equal pieces on a line'],
      links: { 'the book, authors’ PDF': BOOK, 'Kearns, Mansour, Ng & Ron': 'https://www.cis.upenn.edu/~mkearns/papers/ms.pdf' },
      statement: String.raw`A learner returns $h_S$ and its true error is too high. Two questions look alike and are not.

**What you can measure**, with a fresh validation part $V$:
$$\begin{aligned}&L_D(h_S)=L_S(h_S)\\&\;+\bigl(L_V(h_S)-L_S(h_S)\bigr)\\&\;+\bigl(L_D(h_S)-L_V(h_S)\bigr).\end{aligned}$$
A large first term is called **underfitting**, a large second term **overfitting**. The third is small by 11.1 if $V$ is large. The last two terms can be negative.

**What you want to know** (5.2a), with $h^*$ a best rule of the class:
$$\begin{aligned}&L_D(h_S)=\underbrace{L_D(h^*)}_{\text{approximation}}\\&\;+\underbrace{L_D(h_S)-L_D(h^*)}_{\text{estimation}}.\end{aligned}$$
The terms do not match in pairs. One inference is safe. If $h_S$ minimises the training error *exactly* and the loss lies in $[0,1]$, then with probability at least $1-\delta$
$$L_D(h^*)\ge L_S(h_S)-\sqrt{\frac{\ln(1/\delta)}{2m}}.$$`,
      idea: String.raw`**The safe inference.** The rule $h^*$ depends on the world, not on the sample. An exact minimiser has $L_S(h_S)\le L_S(h^*)$, and by Hoeffding’s inequality $L_S(h^*)$ is rarely far above $L_D(h^*)$. So a large training error shows a poor class. For $m=1{,}000$, $L_S=0.30$ and $\delta=0.05$ the best rule errs at least 26.1%.

**No way back.** A small training error proves nothing. A rich class fits 32 examples perfectly whether the truth lies in the class or not.

**Four causes, two numbers.**
- *The class is too poor.* Enlarge it, change it, or use other features.
- *Too few examples.* Get more, or take a smaller class.
- *Noise.* Equal inputs carry different labels. No class helps; only measuring something new can. The book counts this in the approximation error; it is the Bayes error of 3.2b.
- *The search failed.* The class has a good rule, but the program did not find it. Then the training error is large for another reason, and the safe inference is void.

One reading does not tell the causes apart. A second reading after one change often does. That is why the book sends you to learning curves (11.2e) when the training error is small.`,
      caption: String.raw`The world: on the line from 0 to 1 the true label changes at equal steps. A rule may change its label at most $d$ times. **A failing learner.** You see two errors for five cases. Decide what is wrong, buy one remedy at a time, and watch which line moves; then open the file. Start with case 1: twice the data changes little, two richer classes a lot. **Cases 2 and 3 show the same errors, 0% and 40.5%, on the same data.** Double the data in both: in case 2 the training error stays 0, in case 3 it rises. In case 4 no class helps. In case 5 a richer class hardly helps either; search all rules. **Three signed steps.** Both charts climb to the same green bar by different steps. With $d=40$ the training error is 0, although the best rule of the class errs 10%, all of it noise. The dots show 40 other samples: *V’s luck* is below zero about as often as above. Set $d=1$ and $m=1{,}600$: now the gap has both signs too.`,
      scope: String.raw`**Why signed steps?** A stacked bar cannot show a negative part, and about half of all samples have one. For a real problem the true error and the file are unknown; only an invented world can open them.

**Our world.** The truth has 8 equal pieces (40 in cases 2 and 3). The best training error is found exactly by dynamic programming, and true errors are computed exactly as lengths. In the first mode $V$ has 400 examples. With 100 examples and 10% noise, mean of 200 samples: for $d=1$ training error 35%, gap 6, true error 41%, of which approximation 40; for $d=7$: 8%, 8, 16%, approximation 10; for $d=40$: 0%, 20, 20%, approximation 10. So the gap of 20 points is no estimate of the estimation error, which is 10.

**Limits of the safe inference.** The 95% hold for one look at one sample, not for the lowest of several visits. It needs i.i.d. data and the same loss in training and in judging.

**Cases 2 and 3** use the same 32 examples and get the same rule; the classes allow 63 and 15 changes. We chose a sample that 15 changes can fit.

**The search of case 5** starts with all cuts at the left end and moves one cut at a time. It stops where no single move helps.

**Two warnings about rules of thumb.** The book says that below the VC dimension every exact minimiser has training error 0. That holds for examples that the class can label in all ways, not for all samples: equal inputs with different labels break it. And advice such as “take a smaller class when you overfit” is no theorem: a larger class can also lower the error of a model that fits the data exactly (deep-6.10).

**Repeated looks** at the same $V$ make the last validation errors a little too low, as in 11.2c.`,
      viz: failViz,
    },
    {
      num: '11.2e', kind: 'Concept', name: 'Learning curves',
      deps: ['ml-11.2d'], see: ['ml-5.1', 'ml-3.2b', 'deep-6.10'], tags: ['learning curves', 'sample size', 'extrapolation'], credit: 'The review by Viering & Loog traces machine learning curves to Foley, 1972, “possibly the first”; forecast from both curves: Cortes, Jackel, Solla, Vapnik & Denker, 1993', verify: true,
      refs: ['UML §11.3', 'UML §11.3 and Figure 11.1 (authors’ PDF, pp. 151–154)', 'Cortes, Jackel, Solla, Vapnik & Denker 1993, NIPS 6, pp. 327–333', 'Loog, Viering & Mey 2019, arXiv:1907.05476 (pp. 1–3 and the statements of sections 4.1, 4.2; proofs not checked)', 'Viering & Loog, The Shape of Learning Curves: a Review, arXiv:2103.10948 (section 1 and passages of 4)', 'LCDB 1.1, arXiv:2505.15657, 2025 (abstract)', 'Alpaydin & Kaynak 1998, Optical Recognition of Handwritten Digits, UCI', 'Foley 1972; Ebbinghaus 1885 (not read; known from Viering & Loog)'],
      links: { 'the book, authors’ PDF': BOOK, 'Cortes and others 1993': CORTES, 'Loog, Viering & Mey 2019': LOOG, 'review by Viering & Loog': VIERING, 'LCDB 1.1 (2025)': LCDB, 'digits data (UCI)': DIGITS, 'licence of that data, CC BY 4.0': CCBY },
      statement: String.raw`A **learning curve** plots error against the number $m$ of training examples: the training error $L_S(h_S)$ and the validation error $L_V(h_S)$. To draw it, train on growing prefixes of one shuffled data set and keep $V$ fixed.

**What is a law.** Let the examples be i.i.d., let $h_S$ minimise the training error exactly over one class, and let the least true error be attained by some $h^*$ in it. Then the *expected* training error never falls as $m$ grows, and never exceeds the approximation error:
$$\begin{aligned}\mathbb E\,L_{S_m}(h_{S_m})&\le\mathbb E\,L_{S_{m+1}}(h_{S_{m+1}})\\&\le L_D(h^*).\end{aligned}$$

**What is not.** The expected *true* error is never below $L_D(h^*)$. But it need not fall at each step, not even above the VC dimension.`,
      idea: String.raw`**Why the training error rises.** Take $m+1$ examples and leave out one at a time. The full training error is the average of the $m+1$ training errors on the smaller sets, all for the *same* rule. For each smaller set its own best rule does at least as well. So the full minimum is at least the average of the small minima. And $L_S(h_S)\le L_S(h^*)$, whose mean is $L_D(h^*)$.

**How to read the pair.** If both curves come close at a high error, more data of the same kind will not help much; the class or the features are too poor. If the training error is low and the validation error is still falling, more data may help. If the validation error stays near one half, the curve does not say which case you are in.

**Why the true error can rise.** One more example changes the rule. With two constant rules and 60% ones, an even $m$ allows ties. If ties go to 0, the wrong rule wins more often: 48.0% at $m=1$, 52.8% at $m=2$, 47.0% at $m=3$. The zigzag never stops, though it shrinks.

**Why a hump?** The linear rule on the digits fits up to about 50 examples exactly. Near that point the fit is forced through every label and becomes wild; with more examples it must average again (deep-6.10).`,
      caption: String.raw`**Buy examples.** Set your guess for the next size, then buy. The linear rule on real digits first improves; then, from 30 to 55 examples, its mean validation error *rises* by 12 points. Take *one order* to see how rough a single curve is, or the *nearest neighbour*, whose training error is always 0 while it keeps improving. *Images sorted by digit* breaks the i.i.d. assumption: no 5 to 9 is seen for the first 1,400 images, and the error stays at one half. **Forecast.** Fit the power law to the sizes in the gold band and compare it with the hollow points. From 250 to 700 it forecasts 12.33%; measured 12.65%. Move both ends to the sizes 10 to 55: nonsense. With the *nearest neighbour* the formula’s symmetry fails. **Exact curves.** The memoriser keeps the label of each point it has seen. Set the noise to 0, then to 25%. Go on to *two constant rules* and *one heavy point*: the red bars are examples that hurt.`,
      scope: String.raw`**The digits.** 3,823 images of 8 × 8 counts, digits 0–4 against 5–9, Alpaydin and Kaynak, UCI, CC BY 4.0. The runs are ours: 1,000 images held back, 64 pixels and a constant, least squares of least length; mean of 60 random orders for the linear rule, of 10 for the nearest neighbour. The linear rule is trained on squared error and judged by wrong labels, so the law above does not cover its training curve. The rule ends at 12.7% and the nearest neighbour at 1.1%: here the class is too poor. The hump stands at about 55 examples, below the 63 free directions of all the images, since small samples have more constant pixels. Points of one order share examples, and all sizes share $V$.

**The forecast** uses $L_V\approx a+\frac D2m^{-\alpha}$ and $L_S\approx a-\frac D2m^{-\alpha}$, for large $m$. Cortes and others proposed it, with this same task among their examples. That both curves meet at $a$ at equal speed is an assumption. In the default window the plain rival “no change from the last size used” misses by 0.77 points and the law by 0.32. Viering and Loog call power laws no more than a good candidate. The database LCDB 1.1 finds about 15% of its curves significantly ill-behaved.

**The book’s two pictures.** The book draws a validation error stuck near one half when $m$ is below the VC dimension and the approximation error is high. That is a case, not a rule: a memoriser on 100 points without noise errs 18.5% at $m=99$. The book also says that with approximation error zero the validation error must start to fall once $m$ exceeds the VC dimension. Loog, Viering and Mey quote the sentence without that condition and prove rises at any chosen sample size, for distributions with approximation error above zero. Inside the book’s own case we found an example ourselves: *one heavy point* has mass 0.4 and label 1, and 20 points share mass 0.6 with label 0. Unseen points get the more frequent label of the sample, ties count as 1. This is an exact minimiser with VC dimension 21, and the error goes from 6.5% at $m=21$ to 8.2% at $m=22$. The upper bounds still fall; the error itself need not.

**The word.** “Learning curve” also means error against training time. The review names Ebbinghaus (1885), on human memory, as generally considered the first to use such curves.`,
      viz: curvesViz,
    },
  ],
};
