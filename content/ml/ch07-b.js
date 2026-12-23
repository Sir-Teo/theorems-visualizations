// Machine learning, chapter 7, part b: 7.4, 7.4a, 7.5 and 7.5a. Views in ch07b.viz.js, exact finite models in ch07b.model.shared.js.
import { boundViz, srmViz, learnViz, diagonalViz } from './ch07b.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/copy.html', UBC = 'https://www.cs.ubc.ca/~dsuth/532D/24w1/notes/9-srm.pdf', VAPNIK = 'https://proceedings.neurips.cc/paper_files/paper/1991/file/ff4d5fbbafdf976cfdc032e3bde78de5-Paper.pdf', STERKENBURG = 'https://arxiv.org/pdf/2608.04049', UNIVERSAL = 'https://arxiv.org/pdf/2011.04483';
const VC74 = 'Vapnik & Chervonenkis 1974 (not read; credited by UML)';

export default {
  collection: 'ml', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Theorem', name: 'The structural risk minimization bound',
      deps: ['ml-4.3', 'ml-2.2'], see: ['ml-4.5', 'ml-4.6'], tags: ['structural risk minimization', 'union bound', 'generalization'], credit: 'Vapnik & Chervonenkis, 1974, by the account of Shalev-Shwartz and Ben-David',
      refs: ['UML §7.2', 'UML Theorem 7.4 and Exercises 7.2–7.3 (authors’ PDF, pp. 86 and 98)', 'Sutherland, CPSC 532D notes 9 (2024), Proposition 9.1', VC74],
      links: { 'the book, authors’ copy': BOOK, 'lecture notes': UBC },
      statement: String.raw`Let $H=\bigcup_{n\ge1}H_n$, where every layer $H_n$ has uniform convergence: for each $n$ and each $\delta$ there is an error $\eps_n(m,\delta)$, tending to 0 as $m$ grows, which bounds the gap between true and training risk for all of $H_n$ at once, with probability at least $1-\delta$ and for every law $D$.

Fix weights $w(n)\ge0$ with $\sum_n w(n)\le1$ **before seeing the data**, and put $\eps_n(m,0)=\infty$: a layer of weight 0 gets no bound of its own. Then for every $D$, with probability at least $1-\delta$ over the $m$ independent examples, **every** $n$ and every $h\in H_n$ satisfy
$$\begin{aligned}&|L_D(h)-L_S(h)|\\&\quad\le\eps_n(m,w(n)\delta).\end{aligned}$$
So each $h$ has the bound
$$\begin{aligned}&L_D(h)\le L_S(h)\\&\quad+\min_{n:\,h\in H_n}\eps_n(m,w(n)\delta).\end{aligned}$$`,
      idea: String.raw`Think of $\delta$ as a budget for failures. Layer $n$ gets the share $w(n)\delta$: it may break its promise with at most that probability. The union bound adds the shares:
$$\sum_n w(n)\delta\le\delta.$$
So with probability $1-\delta$ no layer breaks it. That is the whole proof.

For 0–1 loss and **finite** layers, Hoeffding’s inequality gives an explicit error:
$$\eps_n=\sqrt{\frac{\ln\bigl(2|H_n|/(w(n)\delta)\bigr)}{2m}}.$$
This page uses it. (For infinite layers, the sharp bound by VC dimension, Theorem 6.8 of the book, leaves its constants unnamed. Bounds with explicit constants exist, and 7.1 uses one, but they are looser.) The price of a small weight is only a logarithm, $\ln(1/w)$.

**Why not treat all alike?** On an infinite list, weights that never decrease must all be 0 or add up to infinity: one positive weight $a$, repeated for ever, passes 1 after $1/a$ places. A preference is forced on you. Choosing it after the data is no way out. If the winner alone gets the whole $\delta$, every hypothesis that might have won needed the whole $\delta$ too.`,
      caption: String.raw`**Every bound at once.** Each dot is one of the 256 ways to label eight points; layer $n$ allows $n$ sign changes. Drag a bar, or mark a degree and use the buttons. More weight on a layer lowers its dots. No dot should fall below the line. The third chart repeats this for 1000 samples: anything left of 0 is a failure. Try *all 1*: the budget is broken, yet few samples fail. **A long list.** Here every hypothesis is a coin that guesses at random. With weight 1 for all, at least one of 1000 leaves the band in 92% of samples. Lower the common weight to 0.001: now 1000 places use up the whole budget, and a longer list would break it. (With 20 examples the bands then cover everything; take more examples to see them narrow.) Then try the falling weights, whose sum never passes 1.`,
      scope: String.raw`**What fails without the condition.** If the weights add up to more than 1, the proof is lost, not every bound. In the first mode failures stay rare even then, because Hoeffding plus a union bound is generous when 256 labellings of eight points overlap so much. In the second mode the hypotheses are independent, and the loss is real: with 20 examples, $\delta=0.05$ and the full $\delta$ for each, one hypothesis misses with probability 0.0026, at least one of 1000 with probability 0.924. With weights $6/(\pi^2n^2)$ it is 0.0036.

**The two models.** Eight points with unequal probabilities; labels are noisy, so even the best labelling errs. In the list, an example is an endless row of fair coins $x_1,x_2,\dots$, the label is another fair coin, and $h_n(x)=x_n$; each true risk is ½ and the training errors are independent. The curves there are exact sums, not simulations. The counts in the first mode check the side that matters most: a true risk above its bound. For degrees that start at 0, the weight index is degree + 1. A layer whose weight is 0 can still borrow the bound of a larger layer that contains it.

The examples must be independent draws from one law. The theorem says nothing about which weights are wise. A bound above 1 is true and useless. A finite number of runs illustrates the theorem and proves nothing.`,
      viz: boundViz,
    },
    {
      num: '7.4a', kind: 'Algorithm', name: 'Structural risk minimization (SRM)',
      deps: ['ml-7.4'], see: ['ml-2.1b', 'ml-5.2b', 'info-11.4'], tags: ['structural risk minimization', 'model selection', 'overfitting'], credit: 'Vapnik & Chervonenkis, 1974; Vapnik, 1995, by the account of Shalev-Shwartz and Ben-David', verify: true,
      refs: ['UML §7.2', 'UML pp. 87 and 94 of the authors’ PDF', 'Vapnik 1991, NIPS 4, §7 (p. 835)', 'Sutherland, CPSC 532D notes 9 (2024), §9.1.2', VC74],
      links: { 'the book, authors’ copy': BOOK, 'Vapnik’s account, 1991': VAPNIK, 'lecture notes': UBC },
      statement: String.raw`**Given:** layers $H_1,H_2,\dots$ with uniform convergence errors $\eps_n$, weights $w(n)$ with sum at most 1, and $\delta$, all fixed before the data. Let $n(h)$ be the first layer that contains $h$.

**Input:** a sample $S$ of $m$ examples.

**Output:** a hypothesis that minimises training error plus penalty,
$$L_S(h)+\eps_{n(h)}\bigl(m,w(n(h))\delta\bigr).$$

**How:** find the hypothesis of lowest training error in each layer, add the layer’s penalty, and keep the smallest sum. The search can stop as soon as the penalty of all later layers exceeds the best sum found, since training error is never negative. On a tie we take the lower degree, and inside a layer the labelling with the fewest sign changes, then the first in dictionary order.`,
      idea: String.raw`Training error alone always votes for the largest layer: a larger class contains the smaller one, so its best fit is at least as good. The bound of 7.4 shows what this hides. SRM minimises the *guaranteed* risk instead. Vapnik describes the same two steps: minimise the training error in every element of a nested structure, then pick the element whose sum of error and confidence interval is smallest.

The theorem does **not** say that SRM finds the right degree, nor that the bound has its minimum where the true risk has. It says that the true risk of the chosen rule is below the chosen sum, with probability at least $1-\delta$. Penalties are built for the worst case, so with few examples SRM leans to simple rules.

Here everything can be exact. On 16 points, signs of polynomials of degree at most $n$ give the labellings with at most $n$ sign changes. The best one in every layer comes from a small dynamic programme over point, label and changes left, so no optimiser can get stuck.`,
      caption: String.raw`**One sample.** Each row is the best labelling with at most that many sign changes; red dots mark where it differs from the best possible rule. Read the right chart at the gold line: the blue error falls, the purple penalty rises, SRM takes the lowest orange point. Compare with the green true risk. Press *Find a sample with a wrong choice*, then raise $m$. **400 samples.** With 50 examples the right degree wins most of the time; with 20 it fails often, and then using no penalty at all does better on average. **Squared loss.** The familiar curve-fitting picture. A high degree can throw the fitted curve far off the chart between the points. Raise the rare jolt $B$: in most samples the training error does not notice, while the true risk climbs.`,
      scope: String.raw`**The model.** Sixteen equally likely points; a best rule with the sign changes you choose; each label flipped with the probability you choose. Penalty: Hoeffding plus union bound with $\delta=0.05$ and weights $6/(\pi^2n^2)$, $n$ = degree + 1. Layers 0 to 15 contain all 65 536 labellings, so nothing is cut off.

**In these runs, not in general.** With three sign changes and 10% flips, 400 samples of 50 gave the right degree in 381. Samples of 20 gave it in 226, with mean excess risk 0.162 for SRM, 0.106 when the degree is known, and 0.112 with no penalty. So SRM is not always the better choice; it is the one with a guarantee. In practice people often choose the degree on held-out data; Sutherland’s notes warn that the bound is conservative and favours simple solutions.

**Squared loss is outside the theorem used here.** The book draws SRM with polynomial curves as an illustration, without numbers. Our bound needs a loss between 0 and 1. A squared loss has no upper limit: a label error of size $B$ that occurs once in 1000 adds $B^2/1000$ to the true risk, while 98% of samples of 20 contain no such label. So no finite bound built from the training error, $m$ and the class alone can hold for every $B$ with 95% confidence. With a known limit on the loss, or on its tails, other bounds exist.`,
      viz: srmViz,
    },
    {
      num: '7.5', kind: 'Theorem', name: 'SRM learns countable unions nonuniformly',
      deps: ['ml-7.4a'], see: ['ml-7.3', 'ml-4.4', 'ml-4.6'], tags: ['structural risk minimization', 'nonuniform learning', 'sample complexity'], credit: 'Vapnik & Chervonenkis, 1974 (principle); this form after Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §7.2', 'UML Theorem 7.5 (authors’ PDF, pp. 87–88)', 'Sterkenburg, arXiv 2608.04049 (preliminary version), equations (24)–(27)', 'Sutherland, CPSC 532D notes 9 (2024), Theorem 9.3', VC74],
      links: { 'the book, authors’ copy': BOOK, 'the factor 2, step by step': STERKENBURG, 'a variant with one penalty': UBC },
      statement: String.raw`Let $H=\bigcup_n H_n$, each $H_n$ with uniform convergence, and let SRM use weights $w(n)>0$ with $\sum_n w(n)\le1$. Then for every law $D$, with probability at least $1-\delta$, SRM competes with **every** $h\in H$ at once; with $n=n(h)$, the first layer that contains $h$,
$$\begin{aligned}&L_D(\mathrm{SRM}(S))\\&\quad\le L_D(h)+2\,\eps_n(m,w(n)\delta).\end{aligned}$$
So $H$ is nonuniformly learnable. For $w(n)=6/(\pi^2n^2)$, excess risk $\eps$ is assured once
$$m\ge m^{\mathrm{UC}}_{H_n}\Bigl(\frac{\eps}{2},\,\frac{6\delta}{\pi^2n^2}\Bigr),$$
where $m^{\mathrm{UC}}$ is the sample size for uniform convergence. This size depends on $h$, never on $D$. No rule in $H$ need be perfect.`,
      idea: String.raw`On the one good event of 7.4, write $A$ for the output of SRM and $\eps(h)$ for the penalty of $h$. Three steps:
$$\begin{aligned}L_D(A)&\le L_S(A)+\eps(A)\\&\le L_S(h)+\eps(h)\\&\le L_D(h)+2\eps(h).\end{aligned}$$
First the bound for $A$; then SRM’s choice, which no $h$ can beat; then the bound for $h$, from the other side. That is why the size needs $\eps/2$ and not $\eps$.

**What not knowing the layer costs.** For finite layers the size that is enough is
$$m\ge\frac{2}{\eps^2}\ln\frac{2|H_n|}{w(n)\delta}.$$
The weight adds $\tfrac{2}{\eps^2}\ln\tfrac1{w(n)}$. With $w(n)=6/(\pi^2n^2)$ that is $\tfrac{2}{\eps^2}\ln\tfrac{\pi^2n^2}{6}$, which grows like $\tfrac{4}{\eps^2}\ln n$. With $w(n)=2^{-n}$ it grows in proportion to $n$.

The theorem bounds the **risk**. It does not say that the chosen degree is right, or that it climbs steadily.`,
      caption: String.raw`**Samples that grow.** Each row on the left is one run whose sample grows from 10 to 10 000. The best rule has degree 3, but its last change matters only on points 13 to 16. Make those points rarer: SRM stays longer with degree 2 and loses almost nothing by it. Rows can wander up and down while the risk on the right falls. Choose another rival: against a simpler one the penalty is smaller, so the teal guarantee flattens sooner, but it levels off at a higher risk. **The price.** Compare the blue part, enough if a friend tells you the layer, with the orange part. Pick a high degree and switch the weights.`,
      scope: String.raw`**An upper bound, not a need.** For degree 3, $\eps=0.1$ and $\delta=0.05$, 2802 examples are enough; 2148 are if the layer is known. The runs come close to the best risk much earlier. That is what happened under these laws; the theorem must hold for all of them.

**You cannot tell when you are there.** The size depends on the rival $h$, and the learner does not know which $h$ is best. The guarantee is a promise about each rival, not a stopping rule.

**The model.** Sixteen points, labels flipped with probability 0.1, weights indexed by degree + 1, penalties by Hoeffding plus union bound; 40 runs from fixed seeds. The mean over runs is not the statement “with probability $1-\delta$”. Each run is one sample that keeps growing; the theorem speaks about one $m$ at a time, not about all sizes of a run together.

The authors’ printed proof starts from the size for $\eps$ and uses $\eps/2$ later; $\eps/2$, as in their theorem, is right. If no exact minimum exists, a rule within a small $\gamma$ of it loses at most $\gamma$ more. That a minimum can be *computed* is not claimed.`,
      viz: learnViz,
    },
    {
      num: '7.5a', kind: 'Proposition', name: 'No-Free-Lunch for nonuniform learnability',
      deps: ['ml-7.2', 'ml-5.2'], see: ['logic-1.2', 'ml-6.5', 'ml-5.1'], tags: ['no free lunch', 'diagonal argument', 'VC dimension'], credit: 'Textbook result (Shalev-Shwartz & Ben-David, 2014); the diagonal method is Cantor’s', verify: true,
      refs: ['UML §7.2', 'UML Remark 7.2', 'UML Exercise 7.5 (authors’ PDF, p. 98)', 'Sterkenburg, arXiv 2608.04049 (preliminary version), §4.2.1', 'Bousquet, Hanneke, Moran, van Handel & Yehudayoff, arXiv 2011.04483, Example 2.5'],
      links: { 'the book, authors’ copy': BOOK, 'the same claim, discussed': STERKENBURG, 'learnable at a slow pace': UNIVERSAL },
      statement: String.raw`Let the domain $X$ be **infinite**, with 0–1 loss. The class of **all** functions $X\to\{0,1\}$ is not a countable union of classes of finite VC dimension.

By 7.2 it is therefore not nonuniformly learnable: for every learner $A$ there are $\eps,\delta$ and one function $h$ such that no sample size works for all laws $D$ in
$$\begin{aligned}&\Pr\bigl[L_D(A(S))\le L_D(h)+\eps\bigr]\\&\quad\ge1-\delta.\end{aligned}$$

More generally, if the members of a class make every labelling of one **whole** infinite set $K$, and not only of its finite subsets, the class is no such union.

Two things are **not** claimed. Each single function is trivially learnable, by the class that contains only it. And on a countable domain one rule, Memorize, still has error tending to 0 for every function and every fixed law.`,
      idea: String.raw`Suppose somebody lists classes $H_1,H_2,\dots$ with finite VC dimensions $d_1,d_2,\dots$ We build a function $g$ that is in none.

(a) Choose disjoint sets $K_1,K_2,\dots$ with $|K_n|=d_n+1$. This needs an infinite $X$.
(b) $K_n$ has more points than $H_n$ can shatter. So some labelling of $K_n$ is made by no member of $H_n$. Let $g$ have this labelling on $K_n$.
(c) Off all the blocks, let $g$ be 0.

Whatever $n$ is, $g$ differs from every member of $H_n$ somewhere in $K_n$. So $g$ is missing from the list, and the list did not hold all functions. Cantor’s diagonal argument has the same form: item $n$ is contradicted at place $n$. Here a place is a block, because one point cannot defeat a whole class.

For the general claim, take all $K_n$ inside $K$. Some member of the class agrees with $g$ on the whole of $K$, so on every block; it is in no $H_n$.`,
      caption: String.raw`**Build the function.** Points are 0, 1, 2, … from left to right. Move *classes treated so far* from 1 upwards. The right panel shows every labelling of the newest block; $g$ takes the first orange one. In each row you see the member of the class that comes closest to $g$ on the points shown. It always fails inside its own gold block. Remove classes and add others: $g$ changes with the list. Then add *all functions*, whose VC dimension is infinite: no labelling is orange, and the proof stops. **What it does not say.** Memorize answers 0 at points it has not seen; the function is 1 everywhere, the worst case for it. Fix a law: the blue error goes to 0 as $m$ grows, and any other function gives at most the same. Now keep the function, but pick the law after $m$: $2m$ equally likely points. The red error never falls below ½. The order of “for every law” and “there is an $m$” decides.`,
      scope: String.raw`**The screen shows a finite beginning** of an endless construction, for a list of at most six classes. The proof is the argument, for every countable list. On a *finite* domain the claim is false: there all functions form one class of finite VC dimension. The listed classes live on the points 0, 1, 2, …; “at most $n$ sign changes” is what signs of polynomials of degree at most $n$ do there, with VC dimension $n+1$.

**It hits a list, not a function.** The new $g$ can be put on the list as a class of its own. Then the construction gives another function.

**Why the whole of $K$?** On the natural numbers, the rules with finitely many 1s make every labelling of every finite set. Yet they are countable: a union of one-rule classes, each of VC dimension 0.

**The second mode** shows the failure for one learner and one function; the proposition says that every learner has such a function. The fixed laws are geometric, $P(i)=(1-t)t^{i-1}$. The blue curve is the exact chance that a new example was not seen before; Memorize can err only then. The red curve is $(1-\tfrac1{2m})^m$, from ½ up towards $e^{-1/2}\approx0.607$. No sample size can then serve $\eps=\delta=0.1$ for all laws, since that would keep the expected error at 0.2 or less. If the function too is picked after $m$, every learner can be given an expected error of at least half the red value. That only rules out one size for *all* functions, which is PAC learnability; it happens for some learnable unions too.

Bousquet and colleagues state that on the natural numbers any rule of least training error is consistent for all functions, but that the speed can be arbitrarily slow. Memorize has its own lesson, 7.8a.

That a class is a countable *union* does not make it a countable class: polynomials with real coefficients are uncountable.`,
      viz: diagonalViz,
    },
  ],
};
