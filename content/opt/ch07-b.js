// Optimization, chapter 7, part b: 7.5–7.9. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { linearViz, zigzagViz, sublinearViz, normViz, momentumViz } from './ch07b.viz.js';

const BOYD = 'https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf', KIM = 'https://arxiv.org/pdf/2412.04427', DT = 'https://arxiv.org/pdf/1206.3209', CARS = 'https://archive.ics.uci.edu/dataset/9/auto+mpg';

export default {
  collection: 'opt', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Linear convergence for strongly convex functions',
      deps: ['opt-7.4', 'opt-3.12', 'nla-8.9'], see: ['opt-1.10', 'opt-7.6', 'opt-7.7'], tags: ['convergence rate', 'condition number', 'strong convexity'],
      refs: ['Boyd–Vandenberghe §9.3', 'Taylor, Hendrickx & Glineur 2018, Exact worst-case convergence rates of the proximal gradient method, Theorem 3.3', 'Kim, exact convergence rate of gradient descent (arXiv 2412.04427v2), eq. (1.5) and Theorem 1.3'],
      links: { 'exact factors': 'https://arxiv.org/pdf/1705.04398', 'the distance': KIM, book: BOYD },
      statement: String.raw`Let $f:\R^n\to\R$ be differentiable, **$m$-strongly convex** ($m>0$) and **$L$-smooth**, that is, with gradient $L$-Lipschitz (3.12). Let $x^\star$ be its minimiser, $f^\star=f(x^\star)$ and $\kappa=L/m$. Take gradient steps $x_{k+1}=x_k-h\nabla f(x_k)$ with a fixed $h$, $0<h<2/L$, and put
$$\rho=\max\{|1-hm|,\,|1-hL|\}.$$
Then $\rho<1$, and the distance and the gap obey
$$\|x_k-x^\star\|\le\rho^k\,\|x_0-x^\star\|,$$
$$f(x_k)-f^\star\le\rho^{2k}\,(f(x_0)-f^\star).$$
The gap has the **square** of the factor. Neither factor can be lowered for the whole class. The best step is
$$h=\tfrac{2}{m+L},\qquad\rho=\frac{\kappa-1}{\kappa+1}.$$
The common step $h=1/L$ needs no $m$ and has $\rho=1-1/\kappa$.`,
      idea: String.raw`Suppose first that $f$ has second derivatives. The gradient at $x$ is $H(x-x^\star)$, where $H$ is the average of the Hessian on the way from $x^\star$ to $x$. Its eigenvalues lie between $m$ and $L$. One step therefore gives
$$x_{k+1}-x^\star=(I-hH)(x_k-x^\star).$$
The eigenvalues of $I-hH$ lie between $1-hL$ and $1-hm$, so no vector keeps more than the share $\rho$ of its length. Without second derivatives an inequality for gradients of such functions does the same work.
The best $h$ balances the two ends: $1-hm=hL-1$. On $f=\frac12(mx^2+Ly^2)$ each axis is multiplied by exactly $1-hm$ or $1-hL$, so the bound is reached.
For the gap this quadratic shows that $\rho^2$ cannot be lowered. That $\rho^2$ also suffices for every $f$ of the class is a theorem of Taylor, Hendrickx and Glineur; it is not proved here.`,
      caption: String.raw`**One valley:** drag the start. On the logarithmic scale the errors fall below straight lines; the orange gap line is twice as steep as the teal distance line. With the step $1/L$ the steep part is gone after one step and the curves run parallel to the guarantee. With $2/(m+L)$ the distance follows its guarantee exactly. Then choose your own step beyond 2: the dashed lines rise, and nothing is guaranteed.
**Other functions:** change the hypothesis. If the curvature grows from $m$ at the minimum towards $L$ far away, the line bends, but it never falls more slowly than the guarantee. At a minimum as flat as $x^4$ the fall becomes ever slower. The flat floor has $m=0$ too. Set the step to 0.3: there the gap still falls at a fixed rate. (A step of 1 or more lands on the floor or jumps across it.)
**Choose the step:** the larger of the two lines is the worst factor. Move the step to the lowest point and compare the step counts. In the red band, from $2/L$ on, the factor is 1 or more and nothing is guaranteed.`,
      scope: String.raw`All bounds are for the worst function of the class; a given function and start can do much better. In the pictures $L=1$.
Lesson 3.12 states the factor $1-m/L$ for the gap with $h=1/L$. That is true but not sharp: the exact factor is $(1-m/L)^2$. The distance has $1-m/L$. Always ask which of the two a rate is about.
The step $2/(m+L)$ halves the work only if $m$ is known, and it is rarely known. From $\kappa=100$ the gap falls to $10^{-6}$ of its first value in at most 346 steps, against 688 with $1/L$; for $\kappa=1{,}000$ the counts are 3,454 and 6,905.
Strong convexity is sufficient, not necessary: the function with a flat floor shows it, with the distance taken to the nearest minimiser. Bounding the gap by the first *distance* is a third measure, with its own exact formula (Kim). Kim names Polyak 1963 for the distance bound; that paper was not read. Finite runs illustrate the theorem and prove nothing.`,
      viz: linearViz,
    },
    {
      num: '7.6', kind: 'Phenomenon', name: 'Zigzagging in narrow valleys',
      deps: ['opt-7.5', 'opt-1.10'], see: ['opt-7.8', 'opt-7.9'], tags: ['exact line search', 'zigzag', 'condition number'], credit: 'Akaike, 1959 (the late zigzag); de Klerk, Glineur and Taylor, 2016 (exact worst case for the whole class)',
      refs: ['Boyd–Vandenberghe §9.3', 'Akaike 1959, Ann. Inst. Stat. Math. 11, 1–16', 'de Klerk, Glineur & Taylor 2016, On the worst-case complexity of the gradient method with exact line search', 'Forsythe & Motzkin 1951 and Kantorovich 1948 (not read; known from Akaike)'],
      links: { akaike: 'https://www.ism.ac.jp/editsec/aism/pdf/011_1_0001.pdf', 'exact worst case': 'https://arxiv.org/pdf/1606.09365', book: BOYD },
      statement: String.raw`**Exact line search** goes along $-\nabla f(x_k)$ to the lowest point of that line. If $f$ is differentiable, each new gradient is then at a **right angle** to the last one, whatever $f$ is.
If $f$ is $m$-strongly convex and $L$-smooth, $\kappa=L/m$, the gap obeys
$$\begin{aligned}&f(x_{k+1})-f^\star\\&\;\le\Big(\frac{\kappa-1}{\kappa+1}\Big)^{2}(f(x_k)-f^\star),\end{aligned}$$
and this factor is the best for the class. For $f=\frac12(x^2+\kappa y^2)$ let $c$ be the ratio of the two gradient components at the start. Then **every** step has the same factor
$$\frac{(\kappa-1)^2}{(\kappa+1)^2+(c-1/c)^2\,\kappa}.$$
It is worst for $c=\pm1$, for example from $(\kappa,1)$. So turns are always square; a *slow* zigzag needs a large $\kappa$ and a balanced gradient.`,
      idea: String.raw`At the lowest point of the line the slope along it is zero. That slope is the product of the new gradient and the old direction, so they are orthogonal.
In two dimensions a direction at a right angle to the one at a right angle is the first one again. The path therefore uses only two directions. The ratio $c$ turns into $-1/c$, and the factor, which depends on $(c-1/c)^2$, stays the same.
Boyd and Vandenberghe’s example starts at $(\kappa,1)$. The points are
$$\begin{gathered}x_k=\kappa q^k,\quad y_k=(-q)^k,\\q=\frac{\kappa-1}{\kappa+1},\end{gathered}$$
and the gap falls by exactly $q^2$ each time. For $\kappa=10$ every step has length $\frac2{11}$ and factor $\frac{81}{121}$.
With more dimensions this happens only in the end. Forsythe and Motzkin conjectured it, and Akaike (1959) proved it: on a **quadratic**, with **exact** line search, the gradient finally keeps only its parts along the least and the greatest curvature **present in the first gradient**, and flips between two directions there. The middle parts die out. If the first gradient has only one curvature in it, one step ends the run. Neither this theorem nor the bound for the whole class is proved here.`,
      caption: String.raw`**Follow a path:** drag the start. Raise κ first, then press *slowest start*; if the zigzag is too flat to see, press *stretch y*. The turns stay square, but only a balanced start is slow. In Rosenbrock’s curved valley, start from (−1.2, 1): after 2,000 steps the run is still not done.
**Which starts are slow:** move your start along the curve; the lowest speed is at ratio 1. The three curves on the right spread the starts in three fair ways. For κ = 100 half of them are done within 3, 19 or 177 steps, against 346 at worst. So “most starts are fast” means nothing without the rule for drawing them.
**Six directions:** move the step up from 1. The four middle bars shrink, the second one slowest, and the outer two go on flipping, while the step lengths jump between two values. Then take out the flattest direction.`,
      scope: String.raw`The formula with $c$ is for quadratics in two dimensions. Akaike’s theorem is for quadratics and about late steps. Rosenbrock’s function
$$(1-x)^2+100\,(y-x^2)^2$$
has no single $\kappa$; 2,508 is the condition number of its Hessian at the minimum only. From (−1.2, 1) our run needs 7,929 steps to bring it down to $10^{-6}$ of its first value. The page stops at 2,000. On each line the lowest point ahead is found from the roots of a cubic.
The six curvatures are those of a matrix by A. I. and G. E. Forsythe (1954), as printed by Akaike on p. 13 and read from the scan by eye. Akaike’s start is not printed there; the first gradients here are our choice. With all six parts equal the run tends to the factor 0.97742, a little below the worst case 0.97866.
Akaike says that the zigzag was conjectured by Forsythe and Motzkin, and credits Kantorovich with the one-step bound for quadratics, whose paper Akaike could not get. The start distributions use 4,000 evenly spaced angles, not random numbers.`,
      viz: zigzagViz,
    },
    {
      num: '7.7', kind: 'Theorem', name: 'O(1/k) convergence for smooth convex functions',
      deps: ['opt-7.4', 'opt-3.12'], see: ['opt-7.5', 'opt-7.9'], tags: ['convergence rate', 'worst case', 'step size'], credit: 'Drori and Teboulle, 2012–2014 (exact bound for steps up to 1/L); Kim, preprint 2024–25 (all constant steps); Altschuler and Parrilo, 2023 (silver steps)',
      refs: ['Boyd–Vandenberghe §9.3', 'Drori & Teboulle, Math. Program. 145 (2014), Theorems 3.1 and 3.2', 'Lee & Wright, First-order algorithms converge faster than O(1/k) on convex problems', 'Kim (arXiv 2412.04427v2), Theorem 1.3', 'Altschuler & Parrilo 2023, Acceleration by Stepsize Hedging II', 'Grimmer 2023; Grimmer, Shu & Wang 2024', 'Zhang, Lee, Du & Chen 2024 (abstract and introduction)', 'Altschuler & Parrilo, Stepsize Hedging: An Alternative Mechanism for Accelerating Gradient Descent (arXiv 2605.31386v2, June 2026; abstract and introduction)', 'Young 1953 and Altschuler’s thesis 2018 (not read; known from the papers above)'],
      links: { 'exact bound': DT, 'faster in the end': 'https://arxiv.org/pdf/1812.08485', 'all steps': KIM, 'silver steps': 'https://arxiv.org/pdf/2309.16530', 'long steps': 'https://arxiv.org/pdf/2307.06324', 'other long steps': 'https://arxiv.org/pdf/2403.14045', 'any stopping time': 'https://arxiv.org/pdf/2411.17668', 'status 2026': 'https://arxiv.org/pdf/2605.31386' },
      statement: String.raw`Let $f$ be **convex** and **$L$-smooth**, and let it **have a minimiser** $x^\star$; strong convexity is not assumed. Put $R=\|x_0-x^\star\|$. Gradient descent with step $1/L$ satisfies the textbook bound
$$f(x_k)-f^\star\le\frac{LR^2}{2k},$$
and the exact worst case, a theorem of Drori and Teboulle, is about half of it:
$$f(x_k)-f^\star\le\frac{LR^2}{4k+2}.$$
For each $k$ some function reaches it, but a **different** one for each $k$. For any fixed $f$ of this class
$$k\,(f(x_k)-f^\star)\to0,$$
so on log–log axes a single run ends *steeper* than slope $-1$ and leaves the bound. No power $k^{-1-\eps}$ with $\eps>0$ holds for all $f$.`,
      idea: String.raw`The step $1/L$ lowers $f$ by at least $\|\nabla f(x_k)\|^2/2L$ (3.12). Convexity gives $f(x_k)-f^\star\le\nabla f(x_k)^{\mathsf T}(x_k-x^\star)$. Put both together and complete the square:
$$\begin{aligned}&f(x_{k+1})-f^\star\\&\;\le\tfrac L2\big(\|x_k-x^\star\|^2-\|x_{k+1}-x^\star\|^2\big).\end{aligned}$$
Add this over $k$ steps. The right side telescopes to at most $LR^2/2$. The gaps never rise, so the last is at most their average, which is the textbook bound.
The worst function for $N$ steps is round near its minimum and straight outside, with half-width $R/(2N+1)$ for the round part. The run spends all $N$ steps on the straight side, and at step $2N+1$ it is at the minimum.
For powers $|x|^p$, $p>2$, the late slope is $-p/(p-2)$: steeper than $-1$, but as close to it as one likes. The sharp bound and the limit for fixed $f$ are not proved here.`,
      caption: String.raw`**Runs under the bound:** move the step $k$ up and watch the slope. Raise $p$: the slope comes closer to −1 but stays steeper. Choose *worst for one N*: the curve touches the red line once and then drops to zero. For $e^{-x}$ there is no minimum, the bound says nothing, and the slope does tend to −1.
**One step length:** if $N$ is known, a constant step close to 2 beats $1/L$. Beyond the best step $x^2/2$ becomes the worst function.
**Long steps:** single steps far beyond 2 are allowed if small ones surround them. The *silver steps* are those of Altschuler and Parrilo (2023); their guarantee is proved for $N=2^j-1$ only. Raise $j$: it beats that of $1/L$ from 15 steps on, but that of the best constant step only from 255 on. Momentum guarantees more than all of them from 15 steps on. Then choose *one run*, change the width of the function and try to break the silver guarantee. The gap rises on the way.`,
      scope: String.raw`In the pictures $L=1$ and $R=1$. The powers are used on $[-1,1]$, where their greatest curvature is 1. All test functions here have one variable, so they test the guarantees and do not prove them.
**Any constant step.** For $0<h<2/L$ the exact worst case is
$$\max\Big\{\frac1{1+2NhL},(1-hL)^{2N}\Big\}\frac{LR^2}2.$$
Drori and Teboulle proved it as a bound for $h\le1/L$, showed that no smaller bound is possible for any $h$, and conjectured the rest; Kim proved it for all these steps (preprint, 2024–25).
**Long steps, status in December 2026.** Silver steps are $h_iL=1+\varrho^{\nu(i)-1}$ with $\varrho=1+\sqrt2$, where $2^{\nu(i)}$ is the largest power of 2 dividing $i$. Altschuler and Parrilo (2023) proved a bound of about $LR^2/(2N^{1.2716})$, for $N=2^j-1$ only; in between values can rise. Varying steps are older: Young (1953) for quadratics, Altschuler’s thesis (2018) for strongly convex functions. Grimmer (2023) proved gains from repeated long steps for smooth convex functions with computer-made certificates. Grimmer, Shu and Wang found schedules with slightly better constants. For one schedule that is good at *every* stopping time, $O(N^{-1.119})$ is proved. That 1.2716 is the best exponent for steps fixed in advance is a conjecture of Altschuler and Parrilo, which they still call a conjecture in June 2026. We did not check the certificates.`,
      viz: sublinearViz,
    },
    {
      num: '7.8', kind: 'Method', name: 'Steepest descent in other norms and preconditioning',
      deps: ['opt-7.4', 'nla-9.7'], see: ['opt-7.5', 'opt-7.6', 'ml-9.3a'], tags: ['preconditioning', 'norms', 'scaling'],
      refs: ['Boyd–Vandenberghe §9.4', 'R. Quinlan (1993), Auto MPG [Dataset], UCI Machine Learning Repository, DOI 10.24432/C5859H (CC BY 4.0); revised there from the StatLib library, Carnegie Mellon University'],
      links: { book: BOYD, 'car data': CARS, licence: 'https://creativecommons.org/licenses/by/4.0/' },
      statement: String.raw`“Steepest” depends on how length is measured. For a norm $\|\cdot\|$ the steepest descent direction at $x$, where $\nabla f(x)\ne0$, is
$$\operatorname*{arg\,min}_{\|v\|\le1}\;\nabla f(x)^{\mathsf T}v,$$
the point of the unit ball that goes furthest downhill.
- The Euclidean norm gives $-\nabla f$, up to length.
- The norm $\|z\|_P=(z^{\mathsf T}Pz)^{1/2}$ with $P$ symmetric positive definite gives $-P^{-1}\nabla f$, up to length. This is plain gradient descent in the coordinates $x'=P^{1/2}x$. $P$ is called a **preconditioner**.
- The $\ell_1$ norm gives one coordinate: the one with the largest partial derivative.

In the new coordinates the Hessian is
$$P^{-1/2}\,\nabla^2f\,P^{-1/2}.$$
A good $P$ makes its condition number small; a bad one makes it larger. $P=\nabla^2f(x)$, chosen anew at each step, is Newton’s method (8.1).`,
      idea: String.raw`Put $v=P^{-1/2}w$. The oval $\|v\|_P\le1$ becomes the round ball $\|w\|\le1$, and the slope becomes $(P^{-1/2}\nabla f)^{\mathsf T}w$. The best $w$ points against $P^{-1/2}\nabla f$; going back gives $-P^{-1}\nabla f$.
So a change of norm and a change of units are the same thing. Dividing a column of data by 1,000 multiplies its coefficient by 1,000 and changes $\kappa$, although the fitted line is the same. Gradient descent notices the unit; Newton’s method does not.
In least squares with a constant term, $H$ contains the mean and the spread of the column. A mean far from zero tilts the valley, and no unit removes that. Subtracting the mean does. With two columns of correlation $r$ and their means taken out, scaling reaches at best $\kappa=(1+|r|)/(1-|r|)$. Proof: let the columns have variances $a$ and $c$ in the chosen units. The trace of $H$ is $a+c$ and its determinant $ac(1-r^2)$, so
$$\frac{(\kappa+1)^2}{\kappa}=\frac{(a+c)^2}{ac(1-r^2)}\ge\frac4{1-r^2},$$
with equality for $a=c$, and the left side grows with $\kappa\ge1$. The rest is tilt, and only a full matrix removes it.`,
      caption: String.raw`**Change the norm:** the orange ball picks the direction. Press *fit the valley*: in the new coordinates the level curves near the minimum are round, and from every start a few steps suffice. Then press *across the valley*, which makes things worse. The plot on the right tries 72 starts, because one lucky start proves nothing.
**Change the unit:** real cars, one line. With weight in pounds κ is about 127 million; in units of 1,000 lb it is 153. Move the unit, then take out the mean and press *846 lb, the spread*: one step is enough.
**Two unlike columns:** weight and engine power. Find the unit with the lowest κ, then compare the diagonal and the full preconditioner. Far from the best unit one axis is stretched, as its label says, and at most 1,500 steps are drawn.`,
      scope: String.raw`Changing the norm changes the speed. With backtracking, Boyd and Vandenberghe prove linear convergence on strongly convex functions for every norm, but the constant can be very poor.
**The example** is their function
$$e^{x_1+3x_2-0.1}+e^{x_1-3x_2-0.1}+e^{-x_1-0.1},$$
turned by 30° here so that no axis is special. The page uses exact line search, so the size of $P$ does not matter, only its shape. With their backtracking ($\alpha=0.1$, $\beta=0.7$, first trial step 1), from (−1, 1) before turning, our run needs 29 plain steps to a gap of $10^{-10}$, 15 with $P=\mathrm{diag}(2,8)$, and with $\mathrm{diag}(8,2)$ it is not there after 90.
**The data** are 398 car models from Auto MPG by R. Quinlan (1993; UCI Machine Learning Repository, CC BY 4.0), a revised copy of a data set in the StatLib library of Carnegie Mellon University. We kept three columns: weight, engine power and miles per US gallon. Six cars without a power value are left out of the third mode. A straight line is not the best model for these cars, and the coefficients are not causes. There gradient descent uses the best fixed step $2/(m+L)$ on half the mean squared error, starting from zero coefficients; steps up to $10^{10}$ are computed by formula, not one by one.
In practice $P$ must be cheap to invert. The full $P=H$ costs as much as solving the problem.`,
      viz: normViz,
    },
    {
      num: '7.9', kind: 'Algorithm', name: 'Momentum and Nesterov acceleration',
      deps: ['opt-7.5', 'opt-7.7'], see: ['deep-4.4', 'opt-7.6'], tags: ['momentum', 'acceleration', 'lower bound'], credit: 'Polyak, 1964 (heavy ball); Nesterov, 1983',
      refs: ['Boyd–Vandenberghe ch. 9 (syllabus guide; sections 9.1–9.4 were read, and they do not treat momentum)', 'Nesterov 1983, Dokl. Akad. Nauk SSSR 269, 543–547 (Russian original, pp. 543–545)', 'Lessard, Recht & Packard 2016, SIAM J. Optim., Proposition 1 and §4.6', 'Goujaud, Taylor & Dieuleveut, Provable non-accelerations of the heavy-ball method (v2, 2025)', 'Ghadimi, Feyzmahdavian & Johansson 2014', 'Drori & Teboulle 2014, §4 (lower bound, quoting Nesterov’s book)', 'Jang & Ryu 2025; Boţ, Fadili & Nguyen 2025 (preprints, abstracts and introductions)', 'Polyak 1964, Nemirovski & Yudin 1983 and Nesterov’s book (not read; known from the papers above)'],
      links: { 'nesterov 1983': 'https://www.mathnet.ru/php/getFT.phtml?jrnid=dan&paperid=46009&what=fullt&option_lang=eng', 'tuned rates and the cycle': 'https://arxiv.org/pdf/1408.3595', 'no tuning helps': 'https://arxiv.org/pdf/2307.11291', 'milder heavy ball': 'https://arxiv.org/pdf/1412.7457', 'lower bound': DT, 'iterates 1': 'https://arxiv.org/pdf/2510.23513', 'iterates 2': 'https://arxiv.org/pdf/2510.22715' },
      statement: String.raw`Both methods add a part of the last move, $d_k=x_k-x_{k-1}$. **Heavy ball** takes the gradient at $x_k$, **Nesterov’s method** at the point ahead:
$$x_{k+1}=x_k+\beta d_k-\alpha\nabla f(x_k),$$
$$\begin{aligned}y_k&=x_k+\beta_kd_k,\\x_{k+1}&=y_k-\alpha\nabla f(y_k).\end{aligned}$$
**Quadratics** with curvatures in $[m,L]$, $\kappa=L/m$: the late factor of the distance, with the best parameters for the first two methods and the usual choice for Nesterov’s, is
$$\begin{aligned}\frac{\kappa-1}{\kappa+1}\quad&\text{(gradient descent)},\\\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\quad&\text{(heavy ball)},\\1-\frac1{\sqrt\kappa}\quad&\text{(Nesterov)}.\end{aligned}$$
The usual choice is $\alpha=\frac1L$, $\beta=\frac{\sqrt\kappa-1}{\sqrt\kappa+1}$; the best $\alpha,\beta$ give $1-2/\sqrt{3\kappa+1}$.
**Convex $L$-smooth** $f$ with a minimiser, $R=\|x_0-x^\star\|$; Nesterov’s method with $\alpha=\frac1L$ and growing $\beta_k$:
$$f(x_k)-f^\star\le\frac{2LR^2}{(k+1)^2}.$$
If $f$ is also **$m$-strongly convex** and $m$ is known, restarting this method halves the gap in about $4\sqrt\kappa$ steps (Nesterov, 1983). So order $\sqrt\kappa$ holds for the whole class, not only for quadratics.
**Limit:** in dimension $n\ge2k+1$ some such $f$ keeps every method that moves within the span of the gradients seen at
$$f(x_k)-f^\star\ge\frac{3LR^2}{32(k+1)^2}.$$`,
      idea: String.raw`On a quadratic each curvature $\lambda$ gives its own recurrence of two terms. For heavy ball its roots have product $\beta$. When they are complex, both have size $\sqrt\beta$, whatever $\lambda$ is. The best tuning makes this true from $m$ to $L$, which brings in $\sqrt\kappa$.
**Why no method does better.** Take $x\in\R^n$, $n=2k+1$, and
$$\begin{aligned}f=\tfrac L4\big(&\tfrac12[x_1^2+x_n^2\\&+\textstyle\sum(x_i-x_{i+1})^2]-x_1\big).\end{aligned}$$
Start at 0. The first gradient touches only $x_1$, and each new one reaches one place further. After $k$ steps at most $k$ numbers differ from 0. The least value of $f$ on such points is $-\frac L8(1-\frac1{k+1})$, but $f^\star=-\frac L8(1-\frac1{n+1})$. So the gap is at least $\frac L{16(k+1)}$. The minimiser is $x_i^\star=1-\frac i{n+1}$, so $R^2\le\frac{2(k+1)}3$. Dividing gives the limit.
Nesterov’s own numbers are $a_1=1$, $a_{k+1}=\frac12\big(1+\sqrt{4a_k^2+1}\big)$ and $\beta_k=(a_k-1)/a_{k+1}$. The proof of the $1/k^2$ bound is not given here.
**Why a restart gives $\sqrt\kappa$.** Strong convexity says $R^2\le\frac2m(f(x_0)-f^\star)$. Put into the bound, the gap after $k$ steps is at most $4\kappa/(k+1)^2$ times the first. This is one half once $k+1\ge\sqrt{8\kappa}$; then start afresh. Nesterov’s count of $4\sqrt\kappa$ comes from a bound of the form $4LR^2/(k+2)^2$.`,
      caption: String.raw`**On a quadratic:** raise κ. Gradient descent needs a number of steps that grows like κ, the other two like √κ. Heavy ball first climbs, more than 100-fold at κ = 1,000, and catches up later: change the goal and see who is first. The right plot shows why its late factor is the same for every curvature.
**Where heavy ball never settles:** the same tuning on a function that is strongly convex but not quadratic. From 3.3 heavy ball repeats three places for ever. Move the start and find the red stretches; then change β. The step stays $\alpha=\frac19$. The stripes come from 241 starts, 0.05 apart; what lies between them is not computed.
**A limit for gradient methods:** move the step. Each gradient reaches one more number of the chain. No method whose steps are built only from the gradients seen so far can go below the red line. The gold dot is the proved limit, for a chain of $n=2k+1$ numbers. Past the end of the chain the limit is gone.`,
      scope: String.raw`**The √κ of heavy ball is for quadratics** and near a minimum. The counterexample of Lessard, Recht and Packard has slope $25x$ below 1, $x+24$ from 1 to 2 and $25x-24$ above, so $m=1$, $L=25$. Tuned for quadratics ($\alpha=\frac19$, $\beta=\frac49$, $x_{-1}=x_0$), heavy ball from 3.3 tends to a cycle of 792/1225, −2208/1225 and 2592/1225; other starts settle. In that view gradient descent and Nesterov’s method use their own $\alpha,\beta$ for $m=1$, $L=25$. Goujaud, Taylor and Dieuleveut show that for *every* choice of $\alpha,\beta$ heavy ball either cycles on some smooth strongly convex function or is no faster than order $\kappa$ on quadratics. Their constant says something only for $\kappa$ above about 17. Milder choices do converge on the class (Ghadimi and others).
**The factors are late factors.** The best Nesterov choice is $\alpha=4/(3L+m)$, $\beta=(\sqrt{3\kappa+1}-2)/(\sqrt{3\kappa+1}+2)$ (Lessard, Recht and Packard); the view uses the usual one. The counts are for the start (1, 1) and two curvatures only, both methods starting from rest; they depend on start and goal.
**Nesterov’s values may rise** on the way; Nesterov says so in 1983. The constant β needs a known $m>0$. The lower bound holds for large dimension: after more steps than the chain has numbers it says nothing. The example is from Nesterov’s book, which we know second hand; the proof above is complete.
**Do the points $x_k$ converge**, and not only the values? For the classical $\beta_k$ two preprints of October 2025 say yes: Jang and Ryu in $\R^n$, with acknowledged help of ChatGPT, and Boţ, Fadili and Nguyen, weakly in Hilbert space, building on an idea of Ryu. We did not check these proofs or whether they have appeared in a journal.`,
      viz: momentumViz,
    },
  ],
};
