// Optimization, chapter 7: gradient methods (7.1–7.4 and 7.13; the other lessons in ch07-b.js and ch07-c.js). Views in ch07.viz.js, models in ch07a.model.shared.js.
import { directionViz, backtrackViz, wolfeViz, descentViz, flowViz } from './ch07.viz.js';

const BOYD = 'https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf', NOTES = 'https://cs.utexas.edu/~huangqx/2018_CS395_Lecture_10.pdf', KIM = 'https://arxiv.org/pdf/2412.04427', SBC = 'https://arxiv.org/pdf/1503.01243';

export default {
  collection: 'opt', chapter: 7,
  title: 'Gradient methods',
  summary: String.raw`Descent methods move along a direction in which the objective falls, with a step length chosen by a rule or by a line search. For a smooth function bounded below, Wolfe steps drive the gradient to zero if the angle to the steepest direction stays clear of 90°. Gradient descent is the simplest such method. With a small enough fixed step it converges linearly on smooth, strongly convex functions, at a rate set by the condition number, and more slowly on functions that are only smooth and convex. Narrow valleys make it zigzag, and a change of units or norm can cure that or make it worse. Momentum improves the worst case on smooth convex functions, though not every form of it does. Noisy gradients make each step cheap for huge sums, but the steps must shrink if the noise is to die out. Moving along one coordinate at a time, or using no gradient at all, works in many cases and fails in known ones. For small steps the whole method shadows a flow, the path of steepest descent in continuous time. The last lesson looks at the paper of 1951 behind the shrinking steps, which searched for a root through noisy answers.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Descent directions and descent methods',
      deps: ['opt-1.4'], see: ['opt-3.12', 'opt-3.2'], tags: ['descent direction', 'step length', 'smoothness'],
      refs: ['Boyd–Vandenberghe §9.2', 'Q. Huang, UT Austin, CS395 lecture 10 (2018)'],
      links: { 'Convex Optimization, §9.2': BOYD, 'lecture notes on line search': NOTES },
      statement: String.raw`Let $f$ be differentiable. A direction $d$ is a **descent direction** at $x$ if
$$\nabla f(x)^{\mathsf T}d<0.$$
Then $f(x+td)<f(x)$ for all small enough $t>0$. How small? Suppose the gradient is $L$-Lipschitz, which means that it changes by at most $L$ times the distance moved. Let $\theta$ be the angle between $d$ and $-\nabla f(x)$. Then the drop is certain for every
$$0<t<\frac{2\cos\theta\,\|\nabla f(x)\|}{L\,\|d\|}.$$
A **descent method** repeats
$$x_{k+1}=x_k+t_kd_k$$
with a descent direction $d_k$ and a step $t_k>0$ for which $f$ falls. Falling at every step does not yet mean reaching a minimum.`,
      idea: String.raw`**Why it falls.** By the first-order formula of opt-1.4, $f(x+td)=f(x)+t\,\nabla f(x)^{\mathsf T}d$ plus an error that is small compared with $t$. If the slope is negative, it wins for small $t$. If the slope is 0, nothing is left but the error, and that can have either sign.

**How far it is safe.** With an $L$-Lipschitz gradient the error is at most $\tfrac L2t^2\|d\|^2$ (opt-3.12). So $f$ along the ray lies below a parabola. The parabola returns to its starting height at the length given above. On the map all these safe end points fill a disc. It passes through $x$, and its centre is $x-\nabla f(x)/L$. At the edge of the half-plane the disc leaves no room at all.

**Why falling is not enough.** Take $f=x^2$ and $x_k=(-1)^k(1+2^{-k})$. The values 4, 2.25, 1.5625, … fall at every step, and they tend to 1, not to 0. The drops must be large enough. The rules of 7.2 and 7.3 see to that.`,
      caption: String.raw`**Turn the direction:** drag the gold point and turn the blue ray. Inside the orange half-plane every ray starts in green ground. The purple disc is what the constant $L$ guarantees; the green dot is where the drop really ends. At 85° very little is guaranteed. Then take the hills, press “another point” and set the angle to 100°: the ray climbs first and gets lower later. In the convex bowl that never happens. **On the edge:** the slope is 0, and the two curved functions do opposite things. Turn one degree below the edge of $y+x^2$: a short drop appears. **Always down, never there:** on $f=x^2$ the step $-t\nabla f$ lowers $f$ for $0<t<1$. The margin is the distance of $t$ from 1 (nearly too long) or from 0 (nearly too short); a step multiplies $x$ by $-(1-2\cdot\text{margin})$ or $1-2\cdot\text{margin}$. Every step lowers $f$, yet the values stop short. Set the margin kept to 100% and they reach for 0.`,
      scope: String.raw`The angle and the word "steepest" depend on how length is measured; lesson 7.8 changes the norm. The steepest direction is not the direction to the minimum. The condition $\nabla f^{\mathsf T}d<0$ is sufficient for a drop at small steps, not necessary: $y-x^2$ falls along the edge, where the slope is 0. If $f$ is convex the condition is also necessary, because then $f(z)\ge f(x)+\nabla f(x)^{\mathsf T}(z-x)$: a lower point lies only on the descent side.
The safe length is a guarantee from one number, $L$. The true drop often lasts much longer. In the bowl $\tfrac12(x^2+4y^2)$ the constant is $L=4$. For the hills $2\sin x\cos y+0.1(x^2+y^2)$ all second derivatives along lines lie between −1.8 and 2.2, so $L=2.2$. All functions and runs here are our own examples.`,
      viz: directionViz,
    },
    {
      num: '7.2', kind: 'Method', name: 'Backtracking line search and the Armijo condition',
      deps: ['opt-7.1'], see: ['opt-3.12'], tags: ['line search', 'Armijo condition', 'backtracking'], credit: 'Armijo, 1966 (for the negative gradient, with halving)',
      refs: ['Boyd–Vandenberghe §9.2–9.3', 'Armijo 1966, Pacific J. Math. 16, 1–3', 'Nocedal–Wright ch. 3 (syllabus guide; not read for this page)', 'Curry 1944 and Goldstein 1962 (not read; known from Armijo’s discussion)'],
      links: { 'Convex Optimization, §9.2–9.3': BOYD, 'Armijo’s paper': 'https://msp.org/pjm/1966/16-1/pjm-v16-n1-p01-s.pdf' },
      statement: String.raw`At $x$, let $d$ be a descent direction. Fix a demand $0<\alpha<1$, a factor $0<\beta<1$ and a first trial $t_0>0$. Begin with $t=t_0$. While
$$\begin{aligned}f(x+td)&>f(x)\\&\quad+\alpha\,t\,\nabla f(x)^{\mathsf T}d,\end{aligned}$$
replace $t$ by $\beta t$. If $f$ is differentiable, this ends after finitely many trials, at a step that passes the **Armijo condition**: the drop is at least the share $\alpha$ of what the first slope promised.
If the gradient is also $L$-Lipschitz and $d=-\nabla f(x)$, the accepted step obeys
$$t\ \ge\ \min\Bigl\{t_0,\ \frac{2\beta(1-\alpha)}L\Bigr\},$$
and $f$ falls by at least $\alpha\,t\,\|\nabla f(x)\|^2$. The rule never needs to know $L$.`,
      idea: String.raw`**It ends.** Divide the drop by $t$ times the first slope. This share tends to 1 as $t\to0$, because that is what a derivative means. Since $\alpha<1$, a short enough step passes.

**It ends early.** With $d=-\nabla f(x)$, the parabola of 7.1 gives
$$\begin{aligned}f(x+td)&\le f(x)\\&\quad-t\bigl(1-\tfrac{Lt}2\bigr)\|\nabla f(x)\|^2.\end{aligned}$$
So every $t\le2(1-\alpha)/L$ passes. If a trial was rejected, it was longer than that, and the next one is $\beta$ times as long. This proves the bound. It is approached: a parabola that just fails gives almost exactly this step.

**Why α is usually small.** On a parabola the lowest point gives exactly half of the promised drop. With $\alpha>\tfrac12$ the best step would be refused. Boyd and Vandenberghe therefore ask for $\alpha<\tfrac12$. They call values of α from 0.01 to 0.3 and of β from 0.1 to 0.8 typical.`,
      caption: String.raw`**One search:** each trial is a dot. It must reach down to the orange line. On the right the same trials are shown as shares of the first slope; the search stops once the dot is on or above the orange level. Raise α above 0.5: the lowest point itself is refused. Go back to α = 0.3 and set the first trial to 0.25: it passes at once, and nothing ever makes it longer. **The guaranteed step:** the blue saw is the parabola with curvature $L$, the dots are other functions. None falls below the purple line. Move $L$. **Whole runs:** 323 runs down a curved valley, one for each pair α, β. Large β tests many steps each time. Then choose another start: the best pair moves.`,
      scope: String.raw`The bound needs the Lipschitz condition only on the ray up to the first trial step. Backtracking shortens steps and never lengthens them. If $t_0$ is far below $1/L$ the method stays slow. Some versions therefore start each search from a longer step than the last one; here every search starts again at $t_0$, and in the runs $t_0=1$.
**What Armijo wrote.** Their rule used the constant ½, halving, and only the negative gradient. If the first trial exceeds $1/(2K)$ the accepted step exceeds $1/(4K)$, where $K$ is their Lipschitz constant. Their convergence result also assumes that the size of the gradient stays away from 0 outside every ball around the minimum. They called their hypotheses more restrictive than Curry’s and less restrictive than Goldstein’s. The general form with any α and β is later usage.
The valley is $(1-x)^2+10(y-x^2)^2$, a milder form of Rosenbrock’s function. A run ends when $\|\nabla f\|\le10^{-3}$. The table holds for this function and these starts; it does not rank the pairs in general.`,
      viz: backtrackViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Wolfe conditions and Zoutendijk’s theorem',
      deps: ['opt-7.2'], see: ['opt-7.1', 'opt-3.12'], tags: ['Wolfe conditions', 'global convergence', 'line search'], credit: 'Zoutendijk, 1960 and 1970; Wolfe, 1969',
      refs: ['Q. Huang, UT Austin, CS395 lecture 10 (2018), Lemma 3.1 and Theorem 4.1', 'Nocedal–Wright ch. 3 (syllabus guide; not read for this page)', 'Zoutendijk 1960 and 1970, Wolfe 1969 (not read; the modern textbook form is used; 1960 is the year given by Y. Zhang and K. Shum, arXiv:2606.25412, the years 1969 and 1970 are in the reference list of the next entry)', 'R. Diao, arXiv:2609.09686, preprint of September 2026 (introduction and reference list)'],
      links: { 'lecture notes': NOTES, 'BFGS counterexample (preprint)': 'https://arxiv.org/pdf/2609.09686', 'the date 1960': 'https://arxiv.org/pdf/2606.25412' },
      statement: String.raw`Let $0<c_1<c_2<1$, and let $d$ be a descent direction at $x$. A step $t$ meets the **Wolfe conditions** if
$$\begin{aligned}f(x+td)&\le f(x)\\&\quad+c_1t\,\nabla f(x)^{\mathsf T}d,\end{aligned}$$
$$\nabla f(x+td)^{\mathsf T}d\ge c_2\nabla f(x)^{\mathsf T}d.$$
If $f$ is continuously differentiable and bounded below on the ray, whole intervals of such steps exist.
**Zoutendijk’s theorem.** Take any method with descent directions and Wolfe steps. Let $f$ be bounded below, and let its gradient be $L$-Lipschitz on an open set that contains $\{f\le f(x_0)\}$. With $\theta_k$ the angle between $d_k$ and $-\nabla f_k$,
$$\sum_{k\ge0}\cos^2\theta_k\,\|\nabla f_k\|^2<\infty.$$
So if $\cos\theta_k\ge\delta>0$ for all $k$, then $\nabla f_k\to0$.`,
      idea: String.raw`**Windows exist.** The line of the first condition falls without end, and $f$ on the ray does not. So $f$ starts below the line and must cross it. Between the start and the first crossing, the mean slope of $f$ is that of the line, $c_1$ times the first slope. By the mean value theorem $f$ has this slope somewhere, and it is flatter than $c_2$ asks. Near that point both conditions hold.

**The sum.** The second condition says that the slope has changed by at least $(1-c_2)|\nabla f_k^{\mathsf T}d_k|$. A Lipschitz gradient needs room for that:
$$t_k\ge\frac{(1-c_2)\,|\nabla f_k^{\mathsf T}d_k|}{L\,\|d_k\|^2}.$$
Put this into the first condition. Step $k$ lowers $f$ by at least $\frac{c_1(1-c_2)}L\cos^2\theta_k\|\nabla f_k\|^2$. All drops together cannot exceed $f(x_0)-f_{\inf}$, where $f_{\inf}$ is the greatest lower bound of $f$. Hence the sum is at most
$$\frac{L\,(f(x_0)-f_{\inf})}{c_1(1-c_2)}.$$`,
      caption: String.raw`**Windows of good steps:** move the test step. Short steps pass the first test and fail the second. Raise $c_2$ and the windows grow; raise $c_1$ and they shrink. The ramp has no window at all. The flattening curve has no lower bound either, yet it has good steps: the lemma’s condition is sufficient, not necessary. **Add up the sum:** the blue sum stays below the purple bound at every angle. Then go back to 45°, $c_1=0.1$, $c_2=0.5$ and use only the first condition: every step still lowers $f$, but the sum climbs through the bound. Near 90° this takes far more than the 1,000 steps drawn. **Angles that open:** with $p=1$ the directions turn towards 90° too fast, and the gradient stops shrinking on the red circle. With $p=0.5$ the angle goes to 90° as well, and still the gradient goes to 0.`,
      scope: String.raw`$\nabla f_k\to0$ does not say that the points converge, nor that they approach a minimum. A bound on the angles is sufficient, not necessary; $p=0.5$ shows it. Every hypothesis matters: without the second condition the sum can diverge, as the short steps show.
**The runs.** The second view uses the convex function $\ln\cosh(2x+y)+\ln\cosh(\tfrac x2-y)$, with least value 0 and $L=5$. Its Wolfe steps come from doubling and halving, starting at 1. The third view uses $f=\tfrac12\|x\|^2$ with exact steps. They meet the Wolfe conditions for $c_1\le\tfrac12$. There $\|\nabla f_k\|^2$ is the product of the numbers $1-(j+2)^{-2p}$, and the sum is exactly 1 minus that product. The red level comes from the infinite product, not from the last step drawn. The path is drawn for 1,500 steps, the curves for 100,000. That the path circles for ever for $p\le1$ is not part of the theorem: step $k$ turns it by $\arcsin\bigl((k+2)^{-p}\bigr)$, and these angles have an infinite sum.
**In practice** the notes give $c_1=10^{-4}$, and $c_2=0.9$ for Newton-like methods. A preprint of September 2026 by Rui Diao builds a smooth function, not convex, on which BFGS-type methods keep $\|\nabla f_k\|=1$ for ever. Their line search goes to the first local minimum.`,
      viz: wolfeViz,
    },
    {
      num: '7.4', kind: 'Algorithm', name: 'Gradient descent',
      deps: ['opt-7.2'], see: ['deep-4.2', 'deep-4.9', 'opt-1.10', 'opt-3.12'], tags: ['gradient descent', 'step size', 'least squares', 'scaling'], credit: 'Cauchy, 1847 (written method, without proof); also traced to Euler and Lagrange, and to Hadamard, 1908',
      refs: ['Boyd–Vandenberghe §9.3', 'Cauchy 1847, C. R. Acad. Sci. 25, 536–538 (English translation by R. J. Pulskamp, 2021)', 'Lemaréchal 2012, Doc. Math. Extra Vol. ISMP, 251–254', 'J. Kim, arXiv:2412.04427v2, section 1', 'Su, Boyd & Candès, arXiv:1503.01243v2, p. 2'],
      links: { 'Cauchy’s note, translated': 'https://gtfp.cs.rhul.ac.uk/pulskamp/Cauchy/Orbits/1847%20CR%20536%28383%29.pdf', 'on its history': 'https://ems.press/content/book-chapter-files/27368', 'Convex Optimization, §9.3': BOYD, 'exact rates of the fixed step': KIM, 'the other attribution': SBC, 'car data (CC BY 4.0)': 'https://doi.org/10.24432/C5859H', 'licence of the car data': 'https://creativecommons.org/licenses/by/4.0/' },
      statement: String.raw`**Gradient descent** goes against the gradient, with a step $h_k>0$:
$$x_{k+1}=x_k-h_k\nabla f(x_k).$$
The step may be fixed, or found by a line search (7.2). If the gradient of $f$ is $L$-Lipschitz, a fixed step $h$ gives
$$\begin{aligned}&f(x_{k+1})\le f(x_k)\\&\ -h\Bigl(1-\frac{Lh}2\Bigr)\|\nabla f(x_k)\|^2.\end{aligned}$$
So every $0<h<2/L$ lowers $f$ unless the gradient is already 0. If $f$ is also bounded below, then $\nabla f(x_k)\to0$. The limit $2/L$ is sharp for the class: on $f=\tfrac L2x^2$ each step multiplies $x$ by $1-hL$. For $h=2/L$ the point jumps between $x_0$ and $-x_0$ for ever, and for larger $h$ it runs away.`,
      idea: String.raw`**The guarantee** is the parabola of 7.1, read along $-\nabla f$. It is best at $h=1/L$, but only as a promise for one step; over many steps longer fixed steps promise more (7.7). Adding the drops of all steps gives a finite total, so the gradients go to 0.

**Three regimes.** On a quadratic, each main direction with curvature $\lambda$ is multiplied by $1-h\lambda$. Between 0 and 1 the point walks in. Between −1 and 0 it jumps across and still closes in. Below −1 it flies apart. The steepest direction decides first. The gentlest one, meanwhile, is slow. So the ratio $\kappa=L/m$ of largest to smallest curvature sets the speed.

**Cauchy’s three steps.** Cauchy wanted to solve several equations at once, from the computing of orbits. They took the sum of squares $u$ of all equations, and lowered it. For the step they offered: go on until $u$ stops falling; or take any small enough step; or, when $u$ is already very small, take $u/\|\nabla u\|^2$, which would reach 0 if $u$ were linear. They advised changing to Newton’s method close to the solution.`,
      caption: String.raw`**Choose the step:** drag the start and move $h$ past 0.25 and 0.50. The lower panel shows the first step for every $h$: the true change never lies above the orange guarantee. Take the flattening bowl with $h$ above 0.50: no convergence, but no explosion. In the steepening bowl no single limit exists; a start farther up needs a smaller step. **Fit 398 cars:** the same data and the same best line, in three units. Compare the steps needed. In pounds the line turns fast about the origin; then its height creeps for hundreds of millions of steps. **Cauchy’s three steps:** compare the runs, then raise $c$ above 2. The curves no longer meet, and the third rule keeps jumping.`,
      scope: String.raw`$2/L$ is a sufficient limit for every function of the class. One function, or one start, may allow more: in the bowl, a start with $y=0$ never meets the steep curvature. In experiments with full-batch gradient descent and a fixed step, neural networks come to hover near this limit (deep-4.9), and 7.7 uses long steps on purpose. The displayed inequality needs no convexity, but then a zero gradient may be a saddle.
**Fates** in the first view are decided from the law, not from the 30 steps drawn. **Rule 1** goes to the first low point on the ray, computed from the exact polynomial.
**Credit.** Cauchy claimed convergence and gave no proof; Lemaréchal finds that the promised longer paper does not seem to exist. Su, Boyd and Candès trace the method to Euler and Lagrange. Kim names Cauchy and Hadamard (printed 1908). The Euler and Lagrange passages were not looked up here.
**Cars.** R. Quinlan (1993), Auto MPG, UCI Machine Learning Repository, DOI 10.24432/C5859H, CC BY 4.0; originally from the StatLib library, Carnegie Mellon University. UCI had left out 8 cars whose fuel use was unknown. We selected two of nine columns; both are complete for all 398 cars. The fit is least squares, $f$ is half the mean squared error, and every run starts from the line that is 0 everywhere. The errors after $k$ steps come from the exact formula, so no run was cut short. A straight line is used as an example, not as the best model of fuel use.`,
      viz: descentViz,
    },
    {
      num: '7.13', kind: 'Theorem', name: 'Gradient descent as a discretized gradient flow',
      deps: ['opt-7.4', 'ode-5.13', 'num-7.1'], see: ['deep-4.2', 'deep-4.4'], tags: ['gradient flow', 'Euler method', 'stability', 'momentum'], credit: 'The momentum limit: Su, Boyd & Candès, 2014–2016',
      refs: ['Boyd–Vandenberghe §9.3', 'Su, Boyd & Candès, arXiv:1503.01243v2 (JMLR 2016), sections 1–3'],
      links: { 'a differential equation for momentum': SBC, 'Convex Optimization, §9.3': BOYD },
      statement: String.raw`The **gradient flow** of $f$ is the solution of
$$\begin{gathered}X'(t)=-\nabla f(X(t)),\\ X(0)=x_0.\end{gathered}$$
Euler’s method with time step $h$ replaces it by $x_{k+1}=x_k-h\nabla f(x_k)$. That is gradient descent, and $x_k$ belongs to the time $kh$.
Let $f$ be convex with an $L$-Lipschitz gradient, and $0<h\le2/L$. Then for all $k$ with $kh\le T$
$$\begin{aligned}&\|x_k-X(kh)\|\\&\quad\le\tfrac12\,h\,L\,T\,\|\nabla f(x_0)\|.\end{aligned}$$
So on a fixed time span the steps approach the flow as $h\to0$.
**Stability** asks for less. On a quadratic with curvatures between 0 and $L$, $L$ included, all starts converge exactly when $h<2/L$. Such a run need not look like the flow.`,
      idea: String.raw`**One step.** Start both at the same point $x$. In time $s$ the flow moves by at most $s\|\nabla f(x)\|$, since its speed, the size of the gradient, does not grow when $f$ is convex. So the gradient changes by at most $Ls\|\nabla f(x)\|$, and after time $h$ flow and step differ by at most
$$\int_0^h\!Ls\,\|\nabla f(x)\|\,ds=\tfrac12Lh^2\|\nabla f(x)\|.$$
**Many steps.** For convex $f$ and $h\le2/L$, a gradient step never moves two points apart (a known property, used here without proof). Old errors therefore do not grow. There are at most $T/h$ steps; adding up gives the bound. Without convexity the same argument gives a further factor $e^{LT}$.

**Stability.** Euler’s method multiplies a direction of curvature $\lambda$ by $1-h\lambda$, the flow by $e^{-h\lambda}$. The first is bounded by 1 only for $h\le2/\lambda$, the second always.

**Momentum has another limit.** Su, Boyd and Candès showed that for convex $f$ with a Lipschitz gradient, Nesterov’s scheme with step $s$ and momentum $(k-1)/(k+2)$ tends, on every fixed time span as $s\to0$, to
$$X''+\frac3tX'+\nabla f(X)=0$$
with $X(0)=x_0$ and $X'(0)=0$. Its clock is $k\sqrt s$, not $ks$. For $f=\tfrac12x^2$ from 1 the solution is $2J_1(t)/t$, with the Bessel function $J_1$.`,
      caption: String.raw`**Steps against the flow:** red lines join points of equal time. Halve $h$ from 0.04 to 0.02: the largest distance roughly halves. At 0.15 the run is stable, but it jumps where the flow glides. Above 0.20 it grows. Go back to $h=0.10$ and lengthen $T$: the bound rises, the largest distance does not change. **Which valley?** $f=\tfrac14(x^2-1)^2$ has two valleys. The flow never crosses the hill at 0; long steps do. Go down the map: the smaller $h$, the more the colours sort themselves into two halves. **The limit with momentum:** make $s$ smaller. The dots settle on the curve, and the distance falls like $\sqrt s$, so a hundredth of the step gives about a tenth of the distance.`,
      scope: String.raw`The bound holds for a fixed $T$. It is far from sharp: in the first view, $\tfrac12(x^2+10y^2)$ from $(1,1)$, it allows at least four times the true distance. When $T/h$ is not whole, the last step before $T$ is used. The limit $h<2/L$ is about stability; being close to the flow needs $h$ much smaller.
Without convexity the flow and the steps can part for good, as the two valleys show. A step multiplies $x$ by $1+h-hx^2$, and the map is coloured from this rule. Runs with $x_0^2>1+2/h$ fly away. Once $x^2<1+1/h$ a run keeps its side. The valley floors have curvature 2, so for $h>1$ they repel: the purple band. At $h=1$ exactly a run still settles, but very slowly. On the boundaries between colours the end depends on tiny changes.
The equation with $3/t$ is a limit. It does not by itself prove anything about the scheme with a finite step, and other forms of momentum have other limits. The largest distances up to time 20 are computed here; the convergence is their Theorem 2. For the flow itself, $f(X(t))-f^\star\le\|x_0-x^\star\|^2/(2t)$ when $f$ is convex with a minimum point $x^\star$. Lesson 7.7 has the matching statement for the steps.`,
      viz: flowViz,
    },
  ],
};
