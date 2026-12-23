// UML chapter 7, part a: 7.1, 7.2, 7.3, 7.3a. Views in ch07.viz.js, models in ch07a.model.shared.js, precomputed runs in ch07.data.shared.js.
import { combineViz, quantifierViz, shatterViz, splitViz } from './ch07.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/copy.html', ERRATA = 'https://homepages.cwi.nl/~wmkoolen/MLT_2025/errata-Shai2book.pdf', RAZOR = 'https://arxiv.org/pdf/2608.04049', UNIVERSAL = 'https://arxiv.org/pdf/2011.04483', LMR = 'https://people.csail.mit.edu/rivest/pubs/LMR91.pdf', UBC = 'https://www.cs.ubc.ca/~dsuth/532D/24w1/notes/9-srm.pdf';

export default {
  collection: 'ml', chapter: 7, title: 'Nonuniform Learnability',
  summary: String.raw`Nonuniform learnability lets the sample size depend on the hypothesis the learner competes with. The nonuniformly learnable binary classes are exactly the countable unions of classes of finite VC-dimension, and structural risk minimization — which trades empirical risk against a complexity penalty weighted by prior preferences — learns them. For countable classes with a prefix-free description language, Kraft's inequality turns description lengths into weights, giving the minimum description length rule and a precise version of Occam's razor; consistency is weaker still and is satisfied even by a learner that merely memorizes.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Nonuniform learnability',
      deps: ['ml-3.3'], see: ['ml-6.4', 'ml-6.6', 'ml-6.7'], tags: ['nonuniform learnability', 'sample complexity', 'quantifiers'], credit: 'Benedek & Itai, 1988 and 1994 (for noise-free targets); this version: Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §7.1', 'UML Definition 7.1, p. 84 of the authors’ PDF', 'van Erven 2021, errata list for a course', 'Sterkenburg, arXiv 2608.04049 (preliminary version), §4.1.2', 'Bousquet et al., A Theory of Universal Learning, §1.6.5', 'Benedek & Itai 1988 and 1994 (not read; known from Bousquet et al. and from Linial, Mansour & Rivest)'],
      links: { 'the book (authors’ PDF)': BOOK, 'errata list': ERRATA, Sterkenburg: RAZOR, 'Bousquet et al.': UNIVERSAL },
      statement: String.raw`Write $L_{\mathcal D}(h)$ for the risk of a hypothesis $h$ under a distribution $\mathcal D$ of labelled examples, and $A(S)$ for the answer of a learner $A$ to a sample $S$. A class $\mathcal H$ is **nonuniformly learnable** if there are one learner $A$ and one function
$$m^{\mathrm{NUL}}_{\mathcal H}:(0,1)^2\times\mathcal H\to\mathbb N$$
such that for all $\varepsilon,\delta\in(0,1)$, every $h\in\mathcal H$, every $m\ge m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon,\delta,h)$ and **every** $\mathcal D$, a sample $S$ of $m$ independent examples gives, with probability at least $1-\delta$,
$$L_{\mathcal D}(A(S))\le L_{\mathcal D}(h)+\varepsilon.$$
The number may depend on $h$. It may not depend on $\mathcal D$. If it did not depend on $h$ either, this would be agnostic PAC learnability (3.3), except that the answer need not lie in $\mathcal H$.`,
      idea: String.raw`Read it as a game. You name a rule $h$ to compete with. The theory names a number $m$. Only then does an opponent choose the distribution. The learner sees $m$ examples and nothing else: not $h$, not $\mathcal D$.
**Three promises, from strong to weak.** The number may know
- $\varepsilon,\delta$: PAC;
- $\varepsilon,\delta,h$: nonuniform;
- $\varepsilon,\delta,h,\mathcal D$: consistency (7.8).
Each allows more than the one before. A PAC number for the whole class also serves each single $h$, so PAC learnable implies nonuniformly learnable. The converse fails, and signs of polynomials show it (7.3a).
**Why one number cannot do.** Polynomials of degree at most $n$ shatter $n+1$ points. By 6.4, for $\varepsilon<1/8$ and $\delta<1/7$ no learner manages with $m\le(n+1)/2$ examples against all of them. This floor grows without end.
**"Compete", not "find".** The learner does not know which $h$ you have in mind, so it cannot tell from the number when it has seen enough. If $h$ is poor, matching it is easy; the answer may even be better.`,
      caption: String.raw`**Who may know what:** each square is one rule $h$ (row) against one opponent (column). The number is how many examples our learner needed; a 1 marks squares where $h$ is easy to match. Switch what $m$ may depend on: the ink frame shows for how many squares a single number must do. Choose a row, then try the other two kinds of opponents: squares change, the certified number does not. With "ε, δ only", move the largest degree: the frame and the pink floor follow. **One square: the runs:** the same learner on 100 samples. Let $h$ and the opponent both have degree 3, with 10% flipped: at 600 examples far more than 5 runs are red. Raise $m$ until at most 5 are. Then go back to 600 and change only the opponent: now 600 is plenty.`,
      scope: String.raw`**The orange numbers are upper bounds**, not what is needed. In the default table they are roughly 50 to 200 times what the hardest opponent in the row required. They come from the two-sample inequality
$$\begin{aligned}&\Pr\Big[\sup_{h\in\mathcal H_n}|L_S(h)-L_{\mathcal D}(h)|>t\Big]\\&\qquad\le4\,\tau_n(2m)\,e^{-mt^2/8}\quad(mt^2\ge2),\end{aligned}$$
where $\tau_n(k)=2\sum_{i\le n}\binom{k-1}{i}$ counts the sign patterns on $k$ points. The degree-$n$ layer gets the share $6/(\pi^2(n+1)^2)$ of $\delta$, and $t=\varepsilon/2$. This holds for every $\mathcal D$ on the whole line. The inequality has the classical form of Vapnik and Chervonenkis. We derived the constants here: compare with a second, unseen sample of the same size, count patterns on both, then use Hoeffding’s inequality. The book’s Theorem 6.11 has another form.
**The learner** picks, for each degree, the fewest mistakes on the sample, adds the gap $t$ of that degree, and takes the smallest sum. It is told $\delta=0.05$, as in the book’s proof.
**The teal numbers illustrate and prove nothing.** They come from 400 seeded runs for each opponent and 49 sizes from 1 to 94 000: the smallest tested size from which on at least 95% of the runs stay within $\varepsilon$ of $h$. Each opponent puts its mass on 24 places; the learner is not told so. In "mass heaped up" four places carry over half of it.
**A loose end.** The book does not say whether $A(S)$ must lie in $\mathcal H$. Van Erven’s errata list notes this and proposes to demand it.
**Is the notion useful?** The authors themselves write that, since the needed number is not known in advance, PAC learning is in this sense "the only useful definition of learnability". They add that even PAC numbers do not say how many examples bring you near the best possible predictor. Sterkenburg answers that the value lies in the finite-sample bounds, not in the label.
**Credit.** Benedek and Itai’s original model, as reported by Bousquet et al., asks this only for noise-free targets. The book does not mention them; it relates its definition to an Occam algorithm of Blumer et al.`,
      viz: quantifierViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Nonuniformly learnable iff a countable union of PAC classes',
      deps: ['ml-7.1', 'ml-6.7', 'ml-6.4'], see: ['ml-6.5', 'ml-6.6', 'ml-5.2'], tags: ['VC dimension', 'countable union', 'no free lunch'], credit: 'Benedek & Itai, 1994 (for noise-free targets, as reported by Bousquet et al.); decomposable classes: Benedek & Itai, 1988, and Linial, Mansour & Rivest; this form: Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §7.1.1', 'UML Theorem 7.2 and Exercise 7.5(1)', 'van Erven 2021, errata to Theorem 7.2', 'Bousquet et al., A Theory of Universal Learning, §1.6.5 and Example 2.7', 'Linial, Mansour & Rivest 1991, Definition 2.1', 'Benedek & Itai 1994 (not read; theorem reported by Bousquet et al.)', 'Benedek & Itai 1988 (not read; notion of a decomposable class reported by Linial, Mansour & Rivest)'],
      links: { 'the book (authors’ PDF)': BOOK, 'errata list': ERRATA, 'Bousquet et al.': UNIVERSAL, 'Linial, Mansour & Rivest': LMR },
      statement: String.raw`Let $\mathcal H$ be a class of functions $\mathcal X\to\{0,1\}$, with the 0–1 loss and independent examples. (We assume, as usual, that the suprema and the learner’s choices are measurable.) Then
$$\mathcal H\text{ is nonuniformly learnable}$$
if and only if there are classes $\mathcal H_1,\mathcal H_2,\dots$ with
$$\begin{gathered}\mathcal H=\bigcup_{n\in\mathbb N}\mathcal H_n,\\ \mathrm{VCdim}(\mathcal H_n)<\infty\ \text{ for each }n.\end{gathered}$$
By the fundamental theorem (6.7), "finite VC dimension" may be replaced by "agnostic PAC learnable". The dimensions need not be bounded together, and $\mathcal H$ itself may be uncountable: only the **list of layers** must be countable.`,
      idea: String.raw`**From layers to a learner.** A layer of finite VC dimension has uniform convergence. Theorem 7.3 joins countably many such layers into one learner.
**From a learner to layers.** Sort the rules by the number they were promised. Fix $\varepsilon=\delta=0.1$ and let
$$\mathcal H_n=\{h:\ m^{\mathrm{NUL}}(0.1,0.1,h)\le n\}.$$
Every $h$ has a finite number, so it lies in some $\mathcal H_n$: this is a countable union. Suppose $\mathcal H_n$ shattered $2n$ points. By 6.4 some labelling of them, made by a rule $h\in\mathcal H_n$, gives
$$\Pr[L_{\mathcal D}(A(S))\ge\tfrac18]\ge\tfrac17$$
when $A$ sees $n$ examples. But $h$ was promised $\Pr[L_{\mathcal D}(A(S))>0.1]\le0.1$. Both cannot be true. So $\mathrm{VCdim}(\mathcal H_n)<2n$.
**Why not 1/8 and 1/7?** The printed proof uses exactly these values. Then a risk of exactly 1/8, or a failure rate of exactly 1/7, breaks neither statement. Van Erven’s errata point out this gap; any strictly smaller pair closes it. The book’s own Exercise 7.5 uses 0.1 and 0.1.`,
      caption: String.raw`**Split a class:** the polynomials split by degree. Put them all into one layer, and the split fails. Now find a split for the other three classes. Only one of them has any. Raise the points tried: blue rows stop, red rows never do. **Make a promise:** decide how many examples you promise for each degree. All rules with number up to $n$ form the layer $\mathcal H_n$; its blue staircase must stay below the red area. Promise less than half an example per degree and look for the level where it breaks. Then count in square roots. **The opponent’s table:** every labelling against every sample, nothing random. Let the opponent take the worst row, change the learner, and try again. Then raise ε to 1/8: the purple point leaves the green box, and the argument is gone.`,
      scope: String.raw`**What the pictures can show.** A layer drawn red shatters sets of every size by a proof, not because of the picture. On finitely many points every class has finite VC dimension, and the theorem says nothing of interest.
**The four classes.** Signs of polynomials: $n+1$ points for degree at most $n$. Finite subsets of ℕ: sets of size at most $k$ shatter $k$ points. All subsets of ℕ: no countable split exists (book, Remark 7.2). The last class has one rule for each real $y$, which says of a finite set $S$ whether $y\in S$. Any countable split leaves infinitely many $y$ in one layer, and those shatter as many sets $S$ as you like.
**Learnable in this sense is not the same as easy.** Bousquet et al. show that this last class allows exponentially fast learning curves if the speed may depend on $\mathcal D$, while some countable unions of VC classes force arbitrarily slow ones. The two notions are incomparable.
**The promise game uses only the necessary half.** Staying below the red area does not prove that a learner can keep the promise. The certified sizes in the first view are upper bounds from the same inequality as in 7.1, with Sauer’s bound for the subsets and weights $6/(\pi^2n^2)$.
**The table** has 1 to 3 draws and four simple learners. For every learner some row must reach the purple point; the drawn ones go far beyond it, since on so few points one wrong answer is already more than 1/8.`,
      viz: splitViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Countable unions of UC classes are nonuniformly learnable',
      deps: ['ml-7.1', 'ml-4.3', 'ml-4.5', 'ml-2.2'], see: ['ml-7.2', 'ml-4.6'], tags: ['uniform convergence', 'union bound', 'bounded loss'], credit: 'Shalev-Shwartz & Ben-David, 2014 (textbook form); ideas from Vapnik & Chervonenkis, Benedek & Itai, Linial, Mansour & Rivest',
      refs: ['UML §7.1.1', 'UML Theorem 7.3, proved there as Theorem 7.5', 'Sutherland, CPSC 532D notes 9 (2024), Proposition 9.1', 'Linial, Mansour & Rivest 1991, §2.1, p. 41 and Theorem 2.6', 'Vapnik & Chervonenkis 1974 (not read; known from UML §7.7)', 'Benedek & Itai 1988 (not read; known from Linial, Mansour & Rivest)'],
      links: { 'the book (authors’ PDF)': BOOK, 'UBC course notes': UBC, 'Linial, Mansour & Rivest': LMR },
      statement: String.raw`Let $\mathcal H=\bigcup_{n\ge1}\mathcal H_n$ be a countable union. Suppose that, for the loss in use, each $\mathcal H_n$ has the uniform convergence property (4.3) with sample size $m^{\mathrm{UC}}_{\mathcal H_n}(\varepsilon,\delta)$. Then $\mathcal H$ is nonuniformly learnable.
Explicitly: fix weights $w_n>0$ with $\sum_nw_n\le1$ before seeing data. One learner reaches, for every $h\in\mathcal H_n$,
$$m^{\mathrm{NUL}}(\varepsilon,\delta,h)\le m^{\mathrm{UC}}_{\mathcal H_n}\!\left(\tfrac\varepsilon2,\,w_n\delta\right).$$
For finite layers and a loss with values in $[0,1]$ the right side is at most the next whole number to
$$\frac{2}{\varepsilon^2}\left(\ln\frac{2|\mathcal H_n|}{\delta}+\ln\frac1{w_n}\right).$$`,
      idea: String.raw`**Share out the risk of failure.** Let layer $n$ fail with probability at most $w_n\delta$. By the union bound all layers behave at once with probability at least $1-\sum_nw_n\delta\ge1-\delta$. Let $\varepsilon_n$ be the gap that layer $n$ then allows between training loss $L_S$ and true loss $L_{\mathcal D}$.
**The learner** takes the hypothesis $A$ with the smallest $L_S+\varepsilon_{n}$, over all layers.
**Four steps.** For any $h$ in layer $n$,
$$\begin{aligned}L_{\mathcal D}(A)&\le L_S(A)+\varepsilon_{n(A)}\\&\le L_S(h)+\varepsilon_n\\&\le L_{\mathcal D}(h)+2\varepsilon_n.\end{aligned}$$
The first and last step are uniform convergence, the middle one is the choice of $A$. Once $m$ is so large that $\varepsilon_n\le\varepsilon/2$, the excess is at most $\varepsilon$. That size depends on the layer of $h$ and not on $\mathcal D$.
**The price of not knowing the layer** is only $\ln(1/w_n)$. With $w_n=6/(\pi^2n^2)$ it grows like $2\ln n$.`,
      caption: String.raw`**Combine the layers:** each thin curve is one layer’s gap. Where the curve of the chosen layer meets ε/2, the guarantee starts. Add layers and watch the bars: with fixed weights the old bars stay; with equal shares all of them grow. Go back to the weights $6/(\pi^2n^2)$ and let each layer hold a single function: the blue parts are now all equal, and the whole growth from layer to layer is orange. It is half of the bar at layer 5 and more above. **The learner at work:** the layers are staircases with $n$ steps, the loss is the distance to $y$. Raise $m$: the learner moves to finer staircases. The four bars on the right are the proof, and no step may go down. Then add the lookup table. It has no uniform convergence, gets a curve anyway, and with enough examples the first step goes down.`,
      scope: String.raw`**One direction only.** This is a sufficient condition for general losses with uniform convergence. The "if and only if" of 7.2 is for two labels and the 0–1 loss.
**The curves are upper bounds**, from Hoeffding’s inequality and a union over the functions of a layer. They need independent examples and a loss between 0 and 1. Real gaps are usually smaller.
**The staircase world is made up:** $x$ uniform on $[0,1]$, $y=0.15+0.7x^{1.5}$ plus even noise of at most 0.1, steps at 11 heights, layers up to 12 steps, δ = 0.05. The true losses are computed, not estimated. The learner searches these 12 layers; since every loss is at least 0, no layer can win whose gap alone exceeds the best sum. One layer need not lie inside the next, so the best true loss may rise from one layer to the next.
**The lookup table** repeats the seen $y$ and says 0 at any new $x$. Its training loss is 0 and its true loss 0.43 for every $m$: no curve that falls to 0 can be right for it.
**Another model.** Linial, Mansour and Rivest let the learner itself decide when it has enough examples. In that model, for noise-free targets, even the class of all subsets of ℕ can be learned (their Theorem 2.6), although it has no countable split into VC classes. They also report a result of Benedek with a second such class. Their earlier learner, for noise-free targets, tests the hypotheses one by one with growing samples: with ε = 0.1 and δ = 0.05, $m_i\ge\frac1\varepsilon\ln\frac{2i^2}\delta$ gives 37 examples for the first and 129 for the hundredth.`,
      viz: combineViz,
    },
    {
      num: '7.3a', kind: 'Proposition', name: 'Polynomial classifiers: nonuniformly but not PAC learnable', verify: true,
      deps: ['ml-7.3', 'ml-6.6', 'ml-6.7'], see: ['ml-6.4', 'ml-6.6a', 'ml-7.2'], tags: ['VC dimension', 'polynomials', 'shattering'], credit: 'Shalev-Shwartz & Ben-David, 2014 (Example 7.1); similar examples in Linial, Mansour & Rivest',
      refs: ['UML §7.1.1', 'UML Example 7.1', 'UML Exercise 6.12 (sign convention)', 'Sterkenburg, arXiv 2608.04049 (preliminary version), Theorem 7', 'Linial, Mansour & Rivest 1991, p. 40'],
      links: { 'the book (authors’ PDF)': BOOK, Sterkenburg: RAZOR, 'Linial, Mansour & Rivest': LMR },
      statement: String.raw`Let $\mathcal X=\mathbb R$ and let $\mathcal H_n$ hold the rules
$$h_p(x)=\mathbf 1[p(x)>0]$$
for all real polynomials $p$ of degree **at most** $n$, constants included. With the 0–1 loss:
(a) $\mathrm{VCdim}(\mathcal H_n)=n+1$;
(b) $\mathcal H=\bigcup_{n\ge0}\mathcal H_n$ has infinite VC dimension, so it is **not PAC learnable**;
(c) $\mathcal H$ is **nonuniformly learnable**.
The same holds for unions of intervals: at most $n$ of them have VC dimension $2n$, and all finite unions together have infinite VC dimension.`,
      idea: String.raw`**Any $n+1$ points are shattered.** Give each point the value $+1$ or $-1$ according to its label. A polynomial of degree at most $n$ passes through $n+1$ prescribed values. More simply: put a root between any two neighbours with different labels. There are at most $n$ such places.
**No $n+2$ points are.** Take alternating labels. Each of the $n+1$ steps between a positive value and a value $\le0$ uses up a root. Two steps can share one only where the graph touches zero from above, as $x^2$ does, and such a root counts twice. So the polynomial, which is not zero throughout, has at least $n+1$ roots counted with multiplicity. Degree at most $n$ does not allow that.
**Intervals.** The labels 1, 0, 1, …, 1 on $2n+1$ points need $n+1$ intervals. On $2n$ points there are never more than $n$ groups of ones.
**The union.** It shatters every finite set, so by 6.6 it is not PAC learnable. Each layer alone has finite VC dimension, hence uniform convergence by 6.7, and 7.3 joins them.
**Counting mistakes is not enough.** On the real line high degrees fit any sample without a mistake. A theorem in a 2026 preprint by Sterkenburg says that plain empirical risk minimization fails to learn nonuniformly any class of infinite VC dimension; the proof uses distributions with noisy labels. Some control of the degree is needed.`,
      caption: String.raw`**Shatter some points:** set labels with the switches or by tapping a point. With 4 points and degree 3, try to defeat the polynomial: every tile on the right is green. Add a fifth point, press "Alternate the labels", and one point must be missed. Change to intervals: 3 of them last up to 6 points. **Learn from few examples:** move from 10 to 3 000 examples. At first the learner with weights picks too low a degree and does worse than the one that only counts mistakes; then it settles. Compare the size where the curve reaches zero with the certified one, for each learner.`,
      scope: String.raw`**The curve** shows a real polynomial with a root halfway between unequal neighbours; its height is squashed for the drawing, only its sign counts. Rules in more than one variable have other dimensions.
**The second view lives on 16 places.** There, only $2^{16}$ rules exist, all degrees together are PAC learnable, and the learner may use exact counts: degree at most 3 gives 1 152 different rules. So counting mistakes does no lasting harm there. On the real line it does.
**The runs** use equally likely places, 10% flipped labels, weights $6/(\pi^2(n+1)^2)$, δ = 0.05 and an exact search for the best rule of each degree. "A few dozen examples" is a typical outcome for this one distribution, not a guarantee. The certified size for excess 0.1 and degree 3 is 2 802 for the learner with weights, or 2 148 if the degree were known. For the learner that only counts mistakes it is 2 956, whatever the degree: Hoeffding’s inequality and a union over all $2^{16}$ rules. A target polynomial is never recovered, only its signs at the 16 places, and the degree chosen may differ from the target’s.
**How learnable?** Linial, Mansour and Rivest list finite unions of intervals, and plane regions below a polynomial graph, as learnable when the learner may decide how many examples to draw.`,
      viz: shatterViz,
    },
  ],
};
