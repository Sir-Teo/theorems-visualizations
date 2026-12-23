// Understanding Machine Learning, chapter 7, part d: 7.8, 7.8a and 7.8b. Views in ch07d.viz.js, models in ch07d.model.shared.js, data in ch07d.data.shared.js.
import { consistencyViz, gameViz, memorizeViz } from './ch07d.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/copy.html', STREG = 'https://arxiv.org/pdf/2608.04049', LS = 'https://arxiv.org/pdf/0810.4752', UNI = 'https://arxiv.org/pdf/2011.04483';
const READ = 'Shalev-Shwartz & Ben-David, authors’ PDF, chapter 7, pp. 92–98 (page numbers differ from the printed book)';

export default {
  collection: 'ml', chapter: 7,
  items: [
    {
      num: '7.8', kind: 'Definition', name: 'Consistency and universal consistency',
      deps: ['ml-7.1', 'ml-6.6'], see: ['stat-3.3', 'ml-3.3'], tags: ['consistency', 'sample complexity', 'learnability'], credit: 'Fisher, 1922 (consistent estimators); Stone, 1977 (first universally consistent rules); this form after Steinwart & Christmann, 2008',
      refs: ['UML §7.4', READ, 'von Luxburg & Schölkopf, Statistical Learning Theory, pp. 9–10', 'Sterkenburg, Statistical learning theory and Occam’s razor: Regularization, pp. 14–15', 'Bousquet, Hanneke, Moran, van Handel & Yehudayoff, A Theory of Universal Learning, pp. 8–12', 'Stone 1977, Annals of Statistics 5(4), 595 (not read; known from the two surveys above)', 'Fisher 1922; Steinwart & Christmann 2008 (not read; credited in UML §7.7)'],
      links: { 'authors’ book': BOOK, 'survey of learning theory': LS, 'three notions compared': STREG, 'universal learning': UNI },
      statement: String.raw`Let $\mathcal H$ be a class of functions and $\mathcal P$ a set of distributions. A learning rule $A$ is **consistent** for $\mathcal H$ and $\mathcal P$ if there is a number $m(\varepsilon,\delta,h,D)$ such that for all $\varepsilon,\delta\in(0,1)$, all $h\in\mathcal H$, all $D\in\mathcal P$ and every $m\ge m(\varepsilon,\delta,h,D)$,
$$L_D(A(S))\le L_D(h)+\varepsilon$$
with probability at least $1-\delta$ over the sample $S\sim D^m$. If $\mathcal P$ holds all distributions, $A$ is **universally consistent** for $\mathcal H$. What the number may depend on makes the difference:
$$\begin{aligned}\text{PAC:}&\quad m(\varepsilon,\delta)\\ \text{nonuniform:}&\quad m(\varepsilon,\delta,h)\\ \text{consistent:}&\quad m(\varepsilon,\delta,h,D)\end{aligned}$$
Each line implies the next, and neither step can be reversed.`,
      idea: String.raw`A number that ignores $D$ also serves when it may look at $D$; so PAC implies nonuniform, and nonuniform implies consistent. Two classes on $\mathbb N$ show that the steps are strict.
- **Finitely many 1s.** This class shatters every finite set, so it is not PAC learnable (6.6). But it is a countable union of finite classes, so it is nonuniformly learnable (7.3).
- **All functions.** They are not nonuniformly learnable (7.5a). But the rule Memorize (7.8a) is consistent for them.
Why the number grows: $m$ examples show at most $m$ points. If $K$ points are equally likely and every unseen one is answered wrongly, the risk is at least $1-m/K$. So every $m<(1-\varepsilon)K$ fails, and $K$ has no limit.

**Consistency is cheap.** Run any rule for which you can bound the risk. Keep its answer if the bound is below a limit $\tau_m$; otherwise use Memorize. If the bounds fail with probability tending to 0 and $\tau_m\to0$, the mixture is consistent for all functions on a countable domain: what is kept has small risk, and the rest is Memorize.`,
      caption: String.raw`**How many are enough?** All curves belong to one rule, Memorize. Move your number of points: the curve slides right, and the green size with it. Add the mean risk: it is another curve and answers another question. **Three promises:** start with “at most one 1”; one number serves everything. Then take finitely many 1s and walk along the row slider: the size rises, then falls to 0, where all the 1s together weigh at most 0.05. It never passes the green line, but more 1s lift that line. For all functions there is no line. **Consistency made cheap:** the rule “one label for all” is stuck at 0.10 above the best. With Memorize behind it, every row turns blue at the right end: there the bound stays above the sinking limit. With 3 other points this comes only near 12,000 examples. Go back to 4. Then fix the limit at 0.15. The runs are good for a while and then return to the bad rule, because its bound sinks below 0.15 for good.`,
      scope: String.raw`**“Consistent” has three meanings.** Here it is a property of a *learning rule*. A function is *consistent with the sample* if its training error is 0. An *estimator* is consistent if it tends to the number it estimates (stat-3.3): the training error of one fixed rule does so, and settles on the dashed line in the third view. None of the three replaces another. Memorize on noisy labels is a consistent learner with a training error above 0; the memorising rule on a continuous domain (7.8a) has training error 0 for ever and does not learn.

The definition uses convergence in probability, called weak consistency. Strong consistency asks for almost sure convergence. In statistics “consistent” usually means Bayes consistent: the risk tends to the best possible one. That is the same if $\mathcal H$ is the class of all measurable functions, or any class that comes as close as you like to the best risk for every $D$.

**The pictures.** Views one and two assume labels without noise, a default that is wrong wherever $h$ says 1, and equally likely points; the sizes there are exact for Memorize. The green line, $(n/\varepsilon)\ln(n/\delta)$ for $n$ ones, is an upper bound: enough for every distribution, not needed. With noise, Memorize is no longer a nonuniform learner for “finitely many 1s”; the theorem then rests on structural risk minimization (7.5). View three uses 40 equally likely points, 30 seeded runs up to 31,623 examples, and the Hoeffding bound $\sqrt{\ln(2m)/(2m)}$, which fails with probability at most $1/m$. Runs illustrate; they prove nothing. The book describes the trick with a bound that is “small enough”; that the limit must sink with $m$ is added here.`,
      viz: consistencyViz,
    },
    {
      num: '7.8a', kind: 'Algorithm', name: 'Memorize: a universally consistent non-learner',
      deps: ['ml-7.8'], see: ['ml-5.2', 'ling-4.1'], tags: ['memorize', 'unseen mass', 'heavy tails', 'consistency'], credit: 'Shalev-Shwartz & Ben-David, 2014 (the name and the example)', verify: true,
      refs: ['UML §7.4', 'UML Example 7.4', READ, 'von Luxburg & Schölkopf, Statistical Learning Theory, pp. 13–14 (the continuous example)', 'Bousquet, Hanneke, Moran, van Handel & Yehudayoff, A Theory of Universal Learning, Example 2.5', 'Solution manual by Alon Gonen, Exercise 7.6 with footnote 3 (error of the Bayes predictor assumed zero), linked from the authors’ exercises page', 'Word counts made here from “Moby Dick”, Project Gutenberg eBook 2701'],
      links: { 'authors’ book': BOOK, 'exercises and solution manual': 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/exercises.html', 'continuous example': LS, 'three notions compared': STREG, 'universal learning': UNI, 'text counted': 'https://www.gutenberg.org/cache/epub/2701/pg2701.txt' },
      statement: String.raw`**Memorize** stores the sample. For a point $x$ it has seen, it answers the label it stored most often there (a fixed choice in a tie). For any other point it gives a fixed default.

Let the domain be **countable**, the label set finite, the loss 0–1. Then Memorize is universally consistent for the class of *all* functions: for every distribution its risk tends in probability to the best possible risk.

Without noise, if the default is wrong everywhere, its mean error is the mean mass of the unseen points:
$$\mathbb E\,L_D=\sum_i p_i\,(1-p_i)^m .$$
This tends to 0, but as slowly as you like. Two conditions carry the result. On a continuous domain the rule can fail for ever. And with noisy labels a **majority** is needed, not the last label seen.`,
      idea: String.raw`List the points by decreasing mass. Finitely many of them, say $n$, hold all the mass but $\varepsilon$. Each of these has mass at least some $\eta>0$, so one of them is missing with probability at most
$$n(1-\eta)^m\le n\,e^{-\eta m}.$$
Hence $m\ge\ln(n/\delta)/\eta$ examples show them all. For masses that halve each time and $\varepsilon=\delta=0.05$ this asks for 148 examples; the exact need is 68.

With noise, each of the $n$ points is seen again and again. By the law of large numbers, a label that is not among the best at that point loses the vote in the end. There are only finitely many votes, so all of them are right with probability tending to 1.

The last label is a single toss. With two labels, let the better one have probability $\beta$ between $\tfrac12$ and 1. Repeating the last label errs with probability $2\beta(1-\beta)$, more than $1-\beta$, for ever.

On a continuous domain no single point has mass. A new point is almost surely a new one, and the default must answer.`,
      caption: String.raw`**The unseen mass:** raise $m$ and the large tiles turn blue at once; the error is the orange dust that is left. Move the ratio from 0.5 to 0.999: the rule is the same, but a mean error of 5% now takes 19,989 examples, not 28. Try the heavy tail, then the words of a novel, where after 10,000 words the unseen ones still carry about 19%. **Noisy labels:** compare the two answers at 40 and at 1,000 examples. For small samples (up to about 20 examples at 0.80) the last label is even slightly better, only because a tied vote is answered 0 here. **A continuous domain:** set $m$ to 10,000 and the blue lines seem to fill the picture; zoom in, and they are single numbers with gaps between them. Keep only 1, 2, 3 or 4 decimals: the domain is finite, and the rule learns.`,
      scope: String.raw`**“Non-learner” is a judgement, not a theorem.** The authors say Memorize lacks generalization: it says nothing about points it has not seen. They conclude that consistency is a weak demand. On a finite domain Memorize minimizes the training error and learns even in the PAC sense.

The book states the example and leaves the proof as an exercise; its solution manual treats the case without noise. The argument for noisy labels is written out here.

**What is real in the pictures.** Only the word frequencies: 219,054 running words and 16,956 different ones, of which 7,373 occur once. Labels are invented. Words are drawn at random from this list, not read in order, and the default is taken to be wrong for each of them; with a default that is sometimes right the error is smaller. A novel is finite, so its curve goes to 0 in the end. Counted was the whole text of eBook 2701, with its table of contents and extracts but without Project Gutenberg’s own header and licence. A word is a run of the letters a to z, so an apostrophe splits a word: “whale’s” gives “whale” and “s”. The novel (1851) is in the public domain in the USA; only counts are used here.

In the noisy view there are eight equally likely points; unseen points and ties are answered 0, the worse label. If a tie went to the last label seen, the majority would never be worse than the last label.

In the heavy tail, points beyond number 12,000 are drawn as one last tile, seen and unseen part; the sampler and the sums do include them. The mean errors are sums (long smooth tails by integration), the gold values come from one seeded sample.

In the continuous view $x$ is uniform, the true label is 1 from 0.5 on, and the default is 1, so the default is right on half the line. Rounding here cuts off digits. A computer number has finitely many digits too, but with 53 binary digits a sample would have to reach about $10^{16}$ before that helps.

The curves are means. The definition in 7.8 speaks of probabilities; both tend to 0 here, but the sizes differ.`,
      viz: memorizeViz,
    },
    {
      num: '7.8b', kind: 'Concept', name: 'No-Free-Lunch versus consistency: the order of quantifiers',
      deps: ['ml-7.8a', 'ml-5.1'], see: ['ml-5.2', 'phil-8.1'], tags: ['no-free-lunch', 'quantifiers', 'consistency'], credit: 'Shalev-Shwartz & Ben-David, 2014 (this comparison); Wolpert, 1996 (an average form of no-free-lunch)', verify: true,
      refs: ['UML §7.5.1', READ, 'von Luxburg & Schölkopf, Statistical Learning Theory, pp. 31–32', 'Wolpert 2020, What is important about the No Free Lunch theorems?, pp. 1–4', 'Sterkenburg & Grünwald 2021, Synthese 199, 9979 (pp. 21–23 of the preprint)', 'Wolpert 1996, Neural Computation (not read; known from the 2020 paper)'],
      links: { 'authors’ book': BOOK, 'finite sample or limit': LS, 'Wolpert’s overview': 'https://arxiv.org/pdf/2007.10928', 'the answer of Sterkenburg and Grünwald': 'https://arxiv.org/pdf/2202.04513' },
      statement: String.raw`Take a countably infinite domain and labels 0 and 1 without noise. Two true sentences seem to clash.

**No free lunch** (5.1): for *every* rule $A$ and *every* $m$ there are a distribution $D$ and a true labelling $f$ with
$$\Pr\{L_D(A(S))\ge\tfrac18\}\ge\tfrac17 .$$
**Consistency** (7.8a), for $A$ = Memorize: for *every* $D$, $f$, $\varepsilon$ and $\delta$ there is an $m_0$ such that for all $m\ge m_0$
$$\Pr\{L_D(A(S))\le\varepsilon\}\ge1-\delta .$$
They do not contradict each other. In the first sentence $m$ is fixed first, and $D$ and $f$ may depend on it. In the second, $D$ and $f$ are fixed first, and $m_0$ may depend on them.`,
      idea: String.raw`Read each sentence as a game. “For every” is a move by someone who doubts the sentence, “there is” a move by someone who defends it. Whoever moves later knows more.

If you name $m$ first, the adversary spreads the mass over $2m$ points and labels each one against your default. You can see at most $m$ of them, so at least half the mass is unseen: the risk is at least $1/2$ in *every* sample. But if the adversary must name its distribution first, it is one distribution. You wait until its points have been seen.

On the board this is geometry. Every column holds a red cell; every row turns green far enough to the right. Both are true of the same board.

Against a rule with other guesses the adversary changes the labels, not the plan. Averaged over all labellings of the $2m$ points, *each* rule errs on half of what it has not seen, so its mean risk is at least
$$\tfrac12\Bigl(1-\tfrac1{2m}\Bigr)^m\ge\tfrac14 ,$$
with equality for a rule that, like Memorize, repeats the labels it has seen. Some labelling is at least as bad as the average.`,
      caption: String.raw`The rule is always Memorize; only the order of the moves changes. **You name $m$:** you are bound to one column. Make $m$ large until its old reply lies in the green. Then play the adversary: raise its reply until the cell is red and the orange points outweigh the mark at 1/8. Every column has such a cell. **It names the distribution:** now it is bound to one row, and you answer. Raise your $m$ until you reach the green cells; then give it more points and do it again. In both games you can also click a cell. **Change the guesses:** press “Mix the guesses”, or click single cards. With labels against you nothing improves. Toss the labels, and your guesses are right about half the time. Let the labels follow your guesses: the risk is 0, but you did not know that beforehand.`,
      scope: String.raw`On the board you win if a risk of 1/8 or more has a chance of at most 1/7, the numbers of theorem 5.1. The chances are computed, not simulated (the field of points beside the first game is one seeded sample), with moves limited to powers of two; the board goes on without end, so its two highest rows turn green only beyond the right edge. In the third view the guesses are fixed before the sample. A rule may also let its guesses for unseen points depend on what it saw; averaged over all labellings, the lower bound holds for it too.

**The mean over labellings is not the risk on one labelling.** For $m=10$ the first is 0.2994. With all labels against the guesses the mean risk is 0.5987.

**Two theorems share the name.** The book’s theorem speaks of the worst case: for each rule some bad problem exists. Wolpert’s own theorems average uniformly over problems and look at the error off the training set. In the 2020 overview, writing about the theorems for search, Wolpert stresses that they should not be read as advocating such a uniform distribution. Sterkenburg and Grünwald answer the sceptical reading in another way: the theorems treat a rule as a map from data alone, while many standard rules also take a model as input and can be justified relative to that model.

Consistency gives no warning of how long to wait: the number $m_0$ depends on a distribution nobody has shown you. The book draws the same lesson, and calls consistency a very weak requirement.`,
      viz: gameViz,
    },
  ],
};
