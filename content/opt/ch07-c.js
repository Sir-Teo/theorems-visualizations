// Optimization, chapter 7, part c: 7.10, 7.11, 7.12 and the paper 7.14. Views in ch07c.viz.js, models in ch07c.model.shared.js, data in ch07c.data.shared.js.
import { sgdViz, coordinateViz, nelderViz, robbinsViz } from './ch07c.viz.js';

const LAI = 'https://par.nsf.gov/servlets/purl/10304143', DVO = 'https://digitalassets.lib.berkeley.edu/math/ucb/text/math_s3_v1_article-04.pdf', NJLS = 'https://www2.isye.gatech.edu/~nemirovs/SIOPT_RSA_2009.pdf', BCN = 'https://arxiv.org/pdf/1606.04838';

export default {
  collection: 'opt', chapter: 7,
  items: [
    {
      num: '7.10', kind: 'Algorithm', name: 'Stochastic gradient descent',
      deps: ['opt-7.7', 'opt-1.6'], see: ['opt-7.14', 'prob-2.2.3', 'ml-9.3a', 'deep-4.2'], tags: ['stochastic gradient', 'step size', 'least squares', 'averaging'], credit: 'Robbins & Monro, 1951 (root finding with noise); averaging: Nemirovski & Yudin, Ruppert, Polyak',
      refs: ['Boyd–Vandenberghe ch. 9 (syllabus guide; it treats the gradient method without noise)', 'Bottou, Curtis & Nocedal, Optimization Methods for Large-Scale Machine Learning, §4', 'Dieuleveut, Durmus & Bach, Bridging the Gap between Constant Step Size SGD and Markov Chains', 'Nemirovski, Juditsky, Lan & Shapiro 2009, SIAM J. Optim. 19, 1574', 'Chung 1954; Ruppert 1988; Polyak & Juditsky 1992 (not read; known from later papers)', 'R. Quinlan (1993), Auto MPG [Dataset], UCI Machine Learning Repository, DOI 10.24432/C5859H (CC BY 4.0); revised there from the StatLib library, Carnegie Mellon University'],
      links: { 'review of the method': BCN, 'constant steps': 'https://arxiv.org/pdf/1707.06386', 'choice of steps': NJLS, 'car data': 'https://archive.ics.uci.edu/dataset/9/auto+mpg', 'licence CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/' },
      statement: String.raw`Minimise an average of many terms, $f=\frac1N\sum_{i=1}^N f_i$. Each step draws one index $i$ at random, independently and with replacement, and uses only that term:
$$x_{n+1}=x_n-\gamma_n\nabla f_i(x_n).$$
On average over the draw this is a gradient step on $f$.

**Exact case.** Let $f_i(x)=\frac h2(x-c_i)^2$ on the line, $h>0$. Then $f''=h$, and $\nabla f_i$ has the same variance $s^2$ at every $x$. Let $x^*$ be the minimiser.
(a) Constant steps with $0<\gamma<2/h$ do not settle on $x^*$:
$$\mathbb E(x_n-x^*)^2\to\frac{\gamma s^2}{h(2-\gamma h)}.$$
(b) Steps $\gamma_n=a/n$ do, and if $ah>\frac12$
$$n\,\mathbb E(x_n-x^*)^2\to\frac{a^2s^2}{2ah-1}.$$
The limit is least, $s^2/h^2$, at $a=1/h$. If $ah<\frac12$ and the start is not $x^*$, the error falls only like $n^{-2ah}$.`,
      idea: String.raw`Write $\delta_n=x_n-x^*$. In the exact case one step is $\delta_{n+1}=(1-\gamma_nh)\delta_n+\gamma_n\xi_n$, where $\xi_n$ has mean 0, variance $s^2$, and is independent of $\delta_n$. Square and average:
$$\begin{aligned}\mathbb E\delta_{n+1}^2=\;&(1-\gamma_nh)^2\,\mathbb E\delta_n^2\\&+\gamma_n^2s^2.\end{aligned}$$
The first part forgets the start, the second adds fresh noise. For constant $\gamma$ the two balance, which gives (a). For $\gamma_n=a/n$ put $\mathbb E\delta_n^2=v/n$ and compare the terms of size $1/n^2$: $v(2ah-1)=a^2s^2$, which is (b). With $h=a=1$ the rule is an old friend: $x_{n+1}$ is the plain mean of the $n$ values drawn so far.

The trouble is that $h$ is seldom known. Too small an $a$ is ruinous even without noise. Nemirovski and co-authors take $f=x^2/10$, start 1, steps $1/n$: the error after $10^9$ steps is still 0.0136 (computed here; the paper’s “greater than 0.015” is slightly too high). A cure is to take longer steps, such as $a\,n^{-0.7}$, and to average all points. For this quadratic the average reaches the best limit $s^2/h^2$ for every $a>0$.`,
      caption: String.raw`**A line through the cars:** each step looks at one of 398 cars and moves the line a little towards it. Take more steps: the path runs in, then hovers; the small dots are its later points. The red level is computed, not read off the run. Lower γ: it comes closer, but more slowly. Raise γ past 0.634: the average loss has no limit any more, and its curve leaves the chart. Then set γ back to 0.1, choose falling steps and take 10,000.

**Which steps are best:** guess the mean of the 398 values. The slider starts at $a=0.2$, five times too small: after 10,000 steps the error is about 1,000 times $s^2/n$. Move $a$ to 1, then to 4. Now choose “and average” and move $a$ again: at the same $a=0.2$ the average is only about three times $s^2/n$, and from 0.4 up it is within 15% of it. Last, change the curvature $h$: only the product $ah$ counts, so with $h=\frac12$ the best $a$ for $a/n$ is 2.`,
      scope: String.raw`**First view.** The loss is half the square of a car’s miss, averaged over the cars. The weight is standardised (mean 2,970 lb, standard deviation 846 lb), so $f$ is a round bowl with $h=1$ in all directions. The noise depends on the point, so formula (a) does not apply. The purple curve and the ellipse come instead from an exact recursion for the means and second moments; the red level is its fixed point. In general, for a strongly convex $f$ with Lipschitz gradient, Bottou, Curtis and Nocedal prove a floor proportional to γ as an upper bound, for steps up to a limit that shrinks when the noise grows with the gradient. That is what happens at 0.634, where the full gradient would allow anything below 2.

**Second view.** The variance of the 398 values is 60.9 mpg², so $s^2=60.9\,h^2$ and the best limit $s^2/h^2$ is 60.9 for every $h$. In the picture $x$ at step $n$ is the guess after $n$ cars, $x_{n+1}$ in the statement. For the average at $ah=0.1$, 10,000 steps are still far too few. The constant step is shown for $h=1$.

If $f$ is not quadratic, constant steps also have a bias of order γ, which averaging does not remove.

For so few cars the method has no advantage: one full gradient step with γ = 1 lands on the minimum, for the price of 398 terms. Its cost per step does not grow with $N$; that is its use for very large $N$.

**Data:** R. Quinlan (1993), Auto MPG, UCI Machine Learning Repository, DOI 10.24432/C5859H, CC BY 4.0; revised there from the StatLib library, Carnegie Mellon University. Two of nine columns were kept. The line describes these cars and proves no cause.`,
      viz: sgdViz,
    },
    {
      num: '7.11', kind: 'Algorithm', name: 'Coordinate descent',
      deps: ['opt-7.1', 'opt-3.13'], see: ['opt-3.1', 'opt-1.4', 'opt-1.10'], tags: ['coordinate descent', 'nonsmooth functions', 'counterexamples'], credit: 'Convergence with separable kinks: Auslender, Tseng (2001); smooth cycle: Powell, 1973',
      refs: ['Nocedal–Wright ch. 9 (syllabus guide; not read for this page)', 'Tseng 2001, JOTA 109, 475: Lemma 3.1 and Theorem 4.1', 'Wright, Coordinate Descent Algorithms, §3', 'Powell 1973; Auslender (not read; known from Wright and Tseng)'],
      links: { 'when it converges': 'https://www.mit.edu/~dimitrib/PTseng/papers/archive/bcr_jota.pdf', 'survey, with Powell’s example': 'https://arxiv.org/pdf/1502.04759' },
      statement: String.raw`Minimise $f(x_1,\dots,x_N)$ by changing one coordinate at a time: put $x_i$ at a lowest point of $f$ along its axis, then go on to the next coordinate, round and round. The values of $f$ never rise.

**Safe case.** Let
$$f(x)=g(x)+\sum_i h_i(x_i)$$
with $g$ convex and differentiable, every $h_i$ convex (kinks allowed), and $\{f\le f(x^0)\}$ bounded. Then the values fall to the minimum, and every cluster point of the path is a minimiser.

**Two ways to fail.**
(a) *A kink across the axes.* The convex function
$$\begin{aligned}&|x-y|\\&+\tfrac\varepsilon2\bigl[(x-1)^2+(y-1)^2\bigr]\end{aligned}$$
has its minimum at $(1,1)$, but the search stops for good at every point $(t,t)$ with $|t-1|\le1/\varepsilon$.
(b) *No convexity.* Powell’s smooth function in three variables sends the search round a cycle where the gradient never becomes small.`,
      idea: String.raw`Suppose no single coordinate can improve $f$ at $z$. In the safe case the slope of $f$ in any direction $d$ is the sum of its slopes along the axes:
$$f'(z;d)=\sum_i f'(z;d_ie_i)\ge0.$$
So no direction leads down, and for convex $f$ this means that $z$ is a minimiser (Tseng, Lemma 3.1). Compactness and a careful limit argument do the rest; it is not given here.

A crease $x=y$ breaks the sum. Leaving it along $x$ costs 1 per unit of length, and so does leaving it along $y$. Moving both together costs nothing. At $(t,t)$ the pull towards $(1,1)$ is $\varepsilon|t-1|$ along each axis, so it loses as long as $\varepsilon|t-1|\le1$. Turn the search axes by an angle $\varphi$ up to 45°, and the same count gives the half-length $\tan(45^\circ-\varphi)/\varepsilon$. At 45° one axis runs along the crease, the kink is separable, and one round is enough.

In the smooth valley $\frac12(X^2+Y^2)+\rho XY$, with $X=x-1$, $Y=y-1$, each step after the first multiplies $f-f^*$ by $\rho^2$: safe, but slow when $\rho$ is near 1.`,
      caption: String.raw`**Two coordinates:** drag the start, or use the sliders. Two steps are enough to get stuck on the crease. The small plot shows why: along both search lines the last point is the lowest, along the diagonal it is not. Raise ε to shorten the red piece; turn the axes to 45° to remove it. Then take the creases along the axes: the search ends on a kink and is right. In the smooth valley raise ρ and take 30 steps.

**Powell’s cycle:** step around six corners of the cube. The value sinks towards 1 and the gradient towards 2. Now disturb the start by $10^{-6}$ and take more steps: after 15 the path has left the cycle. Try the random order too.`,
      scope: String.raw`The theorem is a special case of Tseng’s Theorem 4.1. It needs exact minimisation along the axes; with exact ties any lowest point may be taken. The condition is sufficient, not necessary. For $\sqrt{x^2+y^2}$ the kink at $(0,0)$ is not of the allowed form, yet the search reaches the minimum from every start in two steps: first $x=0$, then $y=0$. Turning the axes of the crease by 45° is no such example: it makes the condition hold. On the crease a start can also reach the minimum by luck.

For random order there is a rate. If $f$ is convex with $L$-Lipschitz slopes along each axis and no point with $f(x)\le f(x_0)$ is farther than $R$ from any minimiser, steps $1/L$ on a random coordinate give $\mathbb E f(x_k)-f^*\le2NLR^2/k$ (Wright, Theorem 1).

**Creases along the axes** is $|x|+|y|+(x-y-1)^2+\frac12(x+y-c)^2$, the kind of kink found in the lasso. For $\frac12\le c\le2$ its minimiser lies on the crease $y=0$; for larger $c$ it leaves the crease.

**Powell’s function** is $-(x_1x_2+x_2x_3+x_1x_3)+\sum_i(|x_i|-1)_+^2$, where $u_+$ is the larger of $u$ and 0. The start $(-1-\varepsilon,\,1+\frac\varepsilon2,\,-1-\frac\varepsilon4)$ is the one used here; Wright only says “near” a corner. The cycle is fragile. Its distance from the corners halves at every step, while a disturbance keeps its size and takes over. Here the distances are stored apart from the ±1, so that rounding does not do the same; with ordinary numbers it ends the cycle at ε = 0.01 after 45 steps. Wright calls $(1,1,1)$ and $(-1,-1,-1)$ minimisers. For the formula as printed they are not: at $(t,t,t)$ with $t\ge1$ it is $3-6t$, which has no lower limit.`,
      viz: coordinateViz,
    },
    {
      num: '7.12', kind: 'Algorithm', name: 'Nelder–Mead simplex search',
      deps: ['opt-1.3', 'opt-1.4'], see: ['opt-1.10', 'opt-6.3', 'opt-3.1'], tags: ['derivative-free', 'direct search', 'counterexamples'], credit: 'John Nelder & Roger Mead, 1965; counterexample: K. I. M. McKinnon, 1996/1998',
      refs: ['Nocedal–Wright ch. 9 (syllabus guide; not read for this page)', 'McKinnon, Convergence of the Nelder–Mead simplex method to a non-stationary point, report MS 96-006 (1996); journal version SIAM J. Optim. 9 (not compared)', 'Lagarias, Poonen & Wright, Convergence of the restricted Nelder–Mead algorithm in two dimensions', 'M. H. Wright 2012, Nelder, Mead, and the Other Simplex Method', 'Nelder & Mead 1965; Lagarias, Reeds, Wright & Wright 1998 (not read; known from the papers above)'],
      links: { counterexample: 'https://webhomes.maths.ed.ac.uk/mckinnon/MS/96-006/paper.ps.gz', 'what is proved': 'https://arxiv.org/pdf/1104.0350', history: 'https://ems.press/content/book-chapter-files/27370' },
      statement: String.raw`Search for a low point of $f(x,y)$ with a triangle, using values of $f$ only. Sort the corners: best $b$, second $s$, worst $w$. Let $m=\frac12(b+s)$.
(a) **Reflect:** try $r=2m-w$. If $f(b)\le f(r)<f(s)$, $r$ replaces $w$.
(b) **Expand:** if $f(r)<f(b)$, try $e=3m-2w$ and keep the better of $r$ and $e$.
(c) **Contract:** if $f(r)\ge f(s)$, try the point halfway from $m$ to the better of $r$ and $w$.
(d) **Shrink:** if that fails too, move $s$ and $w$ halfway to $b$.

**It can fail on a convex function.** For $\tau=2$ or $3$ take
$$\begin{aligned}f&=k\,|x|^\tau+y+y^2,\\k&=\theta\phi\text{ for }x\le0,\\k&=\theta\text{ for }x\ge0,\end{aligned}$$
with $\theta=6$ and $\phi=60$ or $400$. Start from $(0,0)$, $(1,1)$, $(\lambda_1,\lambda_2)$, where $\lambda_{1,2}=\frac{1\pm\sqrt{33}}8$. In exact arithmetic the triangles shrink to $(0,0)$, where the gradient is $(0,1)$. The minimum is at $(0,-\frac12)$ (McKinnon).`,
      idea: String.raw`The triangle feels the slope by comparing three heights. It stretches along a gentle slope and flattens itself in a narrow valley.

In the counterexample every step is a contraction towards $w$, and $(0,0)$ stays the best corner. With $b=0$ the new corner is $\frac14s+\frac12w$, so the corners obey
$$4v_{n+2}=v_{n+1}+2v_n.$$
The equation $4\lambda^2=\lambda+2$ has the roots $\lambda_1=0.843$ and $\lambda_2=-0.593$, and the start is chosen so that $v_n=(\lambda_1^n,\lambda_2^n)$. The height of the triangle shrinks faster than its width. It becomes a needle along the $x$-axis, while downhill is along $y$. At $v_n$ the way down in $y$ saves only about $|\lambda_2|^n$, and the way out in $x$ costs $\theta\lambda_1^{\tau n}$. The cost wins for all $n$ because $\lambda_1^\tau>|\lambda_2|$, that is $\tau<3.06$; $\theta$ and $\phi$ take care of the first steps. The reflected point lies on the other side, where $\phi$ makes the wall steeper still, so it is always refused.`,
      caption: String.raw`**Step by step:** press “next step” or “play”. The hollow points were tried and refused; the letters are R reflect, E expand, C contract. Drag the start corners, or take another start triangle. The curved valley needs 86 steps from the first start until $f$ is less than $10^{-8}$ above its least value. Late triangles are tiny: magnify them.

**McKinnon’s example:** move the step. The second panel stretches each triangle to the same size and turns it over at every odd step; look at the numbers on its axes. Seen like this the triangle never changes, and as each comparison of values also comes out the same way, it goes on for ever.

**In computer arithmetic:** the same start, 3,000 steps with 53-bit numbers. At first the triangles shrink along the exact law, the dashed line. For τ = 2 and 3 rounding breaks the pattern; the triangle grows again and finds the minimum. Raise or lower the third corner a little: these two escape much sooner, τ = 1 does not.`,
      scope: String.raw`Versions differ. Ours sorts equal values by age, accepts $e$ if $f(e)<f(r)$, an outside contraction if it is no worse than $r$, and an inside one if it is better than $w$. The step-by-step view uses the curved valley $(1-x)^2+100(y-x^2)^2$ (Rosenbrock) and the bowl $2x^2+3y^2+xy-3x+5y$. In both the search works well; that is an experience, not a proof.

**The failure** is not tied to this one start. Of the six numbers that fix a start triangle, four can be changed a little without ending it, says McKinnon’s report, if $\tau>1$, and five if $\tau\le1$. Small shifts of the third corner sideways keep it, for example. For $\tau>1$ a small change of that corner’s height alone ends it, and so, McKinnon notes, do rounding errors in the end. That the exact pattern never ends is McKinnon’s proof; no run could show it. Our run in 53-bit arithmetic comes within a distance of 0.01 of the minimum point at step 299 for $\tau=3$ and 653 for $\tau=2$. For $\tau=1$ (with $\theta=15$, $\phi=10$) the example is stable, but this $f$ has a kink at $x=0$, so no gradient there, and is not strictly convex. The second view uses the exact corners $(\lambda_1^n,\lambda_2^n)$. McKinnon also proves that this kind of collapse at a point with non-zero gradient cannot happen if $f$ is slightly smoother than three times differentiable.

**What is proved.** For strictly convex $f$ with bounded level sets in two dimensions, the three values tend to one limit and the triangle’s size to 0 (Lagarias and others, 1998, as reported in the later paper). Without expansion steps, the triangles go to the minimiser if $f$ is twice continuously differentiable with positive definite Hessian and bounded level sets (Lagarias, Poonen and Wright, 2011). That paper calls it open whether the full method always works even for $x^2+y^2$; we know of no later answer.

**History.** Nelder and Mead were statisticians at the National Vegetable Research Station in England. They let a fixed-shape simplex of Spendley, Hext and Himsworth adapt its shape. It has nothing to do with the simplex method of linear programming (opt-6.3).`,
      viz: nelderViz,
    },
    {
      num: '7.14', kind: 'Paper', name: 'A stochastic approximation method',
      paper: { authors: 'Herbert Robbins and Sutton Monro', year: 1951, title: 'A Stochastic Approximation Method', venue: 'The Annals of Mathematical Statistics 22 (3): 400–407', doi: '10.1214/aoms/1177729586' }, introduces: ['opt-7.10'],
      deps: ['opt-7.4', 'prob-2.2.3'], see: ['opt-7.10', 'psych-1.7', 'stoch-7.1'], tags: ['stochastic approximation', 'root finding', 'quantiles', 'history'], credit: 'Herbert Robbins & Sutton Monro, 1951',
      refs: ['Lai & Yuan 2021, Stochastic Approximation: From Statistical Origin to Big-Data, Multidisciplinary Applications, Statistical Science 36, 291', 'Dvoretzky 1956, On Stochastic Approximation, Proc. Third Berkeley Symposium 1, 39', 'Cheung, Stochastic approximation and modern model-based designs for dose-finding clinical trials', 'Wikipedia, Stochastic approximation (for the hypotheses)', 'Wolfowitz 1952; Kiefer & Wolfowitz 1952; Blum 1954; Chung 1954; Sacks 1958; Wasan 1969 (not read; known from the papers above)'],
      links: { 'history by Lai and Yuan': LAI, 'Dvoretzky 1956': DVO, 'quantal responses': 'https://arxiv.org/pdf/1011.6240', 'place in optimisation': BCN, wikipedia: 'https://en.wikipedia.org/wiki/Stochastic_approximation' },
      statement: String.raw`An unknown increasing function $M$ is to reach a wanted level $\alpha$ at $x=\theta$. Asking at $x$ returns only a random $Y$ with mean $M(x)$. Robbins and Monro’s rule moves against the last error:
$$x_{n+1}=x_n+a_n(\alpha-Y_n).$$
As later sources report the theorem: let the answers $Y$ be uniformly bounded, $M$ nondecreasing with $M(\theta)=\alpha$ and $M'(\theta)>0$, and let the steps $a_n>0$ satisfy
$$\sum a_n=\infty,\qquad\sum a_n^2<\infty.$$
Then $\mathbb E(x_n-\theta)^2\to0$: convergence in mean square, hence in probability. As reported, the theorem gives no speed, and it does not say that a single search converges with probability 1; both came later. **The two conditions are sufficient, not necessary.** Steps $a/n$ satisfy both for every $a>0$.

The original paper was not open to us. The hypotheses above come from a secondary source and still have to be compared with it.`,
      idea: String.raw`Follow the mean square distance $b_n=\mathbb E(x_n-\theta)^2$ from step to step, as Robbins and Monro did. The straight line $M(x)=\alpha+h(x-\theta)$, with noise of constant variance $\sigma^2$, shows the whole mechanism:
$$b_{n+1}=(1-a_nh)^2\,b_n+a_n^2\sigma^2.$$
**Reach.** The start is forgotten only if the steps add up to infinity. With yes/no answers this is plain counting: from below, the guess rises by at most $a_n\alpha$ a step, so it never passes $x_1+\alpha\sum a_n$. For $a_n=5/n^2$ and $\alpha=0.7$ that is 5.76 above the start, whatever the answers.

**Noise.** Each step adds $a_n^2\sigma^2$. If these add up to a finite number, late steps bring in almost no new noise; and if $\sum a_n=\infty$ as well, the factors $(1-a_nh)^2$ also wipe out the old noise. For this straight line less is enough: $a_n\to0$ and $\sum a_n=\infty$. So $a_n=a\,n^{-0.4}$ works here, though $\sum a_n^2=\infty$. Constant steps go on adding noise and hover.

**Speed** is another matter: with $a/n$, too small an $a$ is hopelessly slow (7.10).`,
      caption: String.raw`Search for the level at which 70% of the answers are yes. The curve is hidden from the searcher, who sees only yes or no. 

**One search:** ask more questions; after a yes the guess goes down, after a no it goes up. Set $p=2$: the steps shrink too fast, and from the start −5 the root is out of reach. Set $p=0$ and $a=0.5$: it wanders for ever.

**100 searches:** compare $p=1$ with $a=5$ and with $a=1$. Both satisfy the two conditions, yet the second is still far away after 10,000 questions. Then take $a=5$ and $p=0.4$, which breaks the second condition: the searches close in all the same.`,
      scope: String.raw`All searches here are simulated. The hidden curve is our choice, $M(x)=1/(1+e^{1-x})$; at the root its slope is $\alpha(1-\alpha)$. The limit law for $a/n$ is $n\,b_n\to a^2\sigma^2/(2ah-1)$ with $\sigma^2=\alpha(1-\alpha)$, valid for $2ah>1$. For a straight line and constant noise it follows from the recursion above. For this curve it is not proved here; the simulation tests it. It is drawn from $n=100$ on. One hundred searches give the mean square only to within some 15 to 30%.

**The paper.** Lai and Yuan report that it applied the rule to finding a quantile, $M(x)=F(x)-q$, and to linear regression. Cheung quotes its “estimation of a quantal using response, nonresponse data”, which is the yes/no case drawn here. It was root finding with noise. Bottou, Curtis and Nocedal trace stochastic gradients (7.10) back to it, “not as a gradient method, but as a Markov chain”.

**What came later.** Wolfowitz (1952) weakened the assumptions and got convergence in probability. Blum (1954) proved convergence with probability 1 under still weaker ones. Chung (1954) studied the limit distribution in special cases. Dvoretzky (1956), who reports all this, proved both kinds of convergence for a much wider class of schemes. A normal limit for $a/n$, with the variance $a^2\sigma^2/(2ah-1)$ of the law above, is credited by Cheung to Sacks (1958) and Wasan (1969). Kiefer and Wolfowitz (1952) turned the method to finding a maximum or minimum. Dvoretzky says that they proved convergence in probability, Lai and Yuan say in mean square.

**The people.** Sutton Monro, born in 1914 in Burlington, Vermont, was Herbert Robbins’s student at Chapel Hill. The paper ends by saying that “the senior author is responsible for the convergence proof”. Monro later worked at Bell Labs and Lehigh University and died in 1989.

Adaptive staircases in psychology (psych-1.7) are relatives with other rules. Nothing here is advice on doses for people.`,
      viz: robbinsViz,
    },
  ],
};
