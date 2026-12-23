// Stochastic processes, chapter 7: 7.1, 7.2, 7.3 and 7.11. Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js.
import { chainViz, metropolisViz, gibbsViz, errorViz } from './ch07.viz.js';

const LPW = 'https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf', GEYER = 'http://www.mcmchandbook.net/HandbookChapter1.pdf', BURN = 'https://users.stat.umn.edu/~geyer/mcmc/burn.html', HISTORY = 'https://arxiv.org/pdf/0808.2902', RHAT = 'https://arxiv.org/pdf/1903.08008';

export default {
  collection: 'stoch', chapter: 7,
  title: 'Markov chain Monte Carlo',
  summary: String.raw`To sample from a complicated distribution, build a Markov chain that has it as stationary distribution, and run the chain. The Metropolis–Hastings rule and Gibbs sampling do this through detailed balance and need only ratios of probabilities. That the chain is right does not mean that it is fast: Glauber dynamics for the Ising and hard-core models can mix quickly in one regime and very slowly in another. Fast mixing for colourings, simulated annealing, exact sampling by monotone coupling from the past, approximate counting and honest error bars complete the toolkit.`,
  items: [
    {
      num: '7.1', kind: 'Method', name: 'Markov chain Monte Carlo',
      deps: ['stoch-4.13', 'stoch-4.9'], see: ['stoch-5.10', 'stoch-6.8', 'stoch-7.12'], tags: ['MCMC', 'ergodic theorem', 'relaxation time'], credit: 'Metropolis, Rosenbluth, Rosenbluth, Teller & Teller, 1953 (stoch-7.12); Hastings, 1970 (stoch-7.13); widely used in statistics after Gelfand & Smith, 1990',
      refs: ['LPW §3.1', 'Norris §5.5', 'LPW Theorem 12.21, p. 174', 'Geyer 2011, Introduction to Markov Chain Monte Carlo, §1.11.2', 'Robert & Casella 2011, Statist. Sci. 26, 102', 'Vehtari, Gelman, Simpson, Carpenter & Bürkner, Rank-normalization, folding, and localization: an improved R-hat'],
      links: { 'Levin, Peres and Wilmer': LPW, 'Geyer’s chapter': GEYER, 'against burn-in': BURN, 'software practice': RHAT, 'short history': HISTORY },
      statement: String.raw`You want the mean of a function $f$ under a distribution $\pi$, but you know $\pi$ only up to a constant: $\pi(x)=w(x)/Z$ with $Z$ out of reach. **Build a Markov chain that has $\pi$ as its stationary law, run it, and average along the way.**

Let the state space be finite and the chain irreducible with stationary law $\pi$. Then, from every start, almost surely
$$\frac1n\sum_{k=1}^{n}f(X_k)\,\to\,\sum_x\pi(x)f(x).$$
The chain need not be aperiodic for this. It must be aperiodic if the *law* of $X_n$ itself is to tend to $\pi$.

One design: propose a neighbour $y$ of $x$, each with the same chance both ways, and accept it with probability
$$\min\Bigl(1,\frac{w(y)}{w(x)}\Bigr).$$
If it is refused, stay and count $x$ again. Only ratios are needed; $Z$ cancels.`,
      idea: String.raw`The limit is the ergodic theorem (stoch-4.13). The design works through detailed balance (stoch-4.9): between neighbours $x$ and $y$ the flow $w(x)\min(1,w(y)/w(x))=\min(w(x),w(y))$ is the same in both directions, so $\pi$ is stationary. Detailed balance is enough for that, but not necessary. It also says nothing about whether the chain can reach every state, or how fast. The chain that never moves satisfies it for every $\pi$.

How long must one run? For a reversible, irreducible and aperiodic chain with spectral gap $\gamma$, let $r\ge t_{\rm mix}(\varepsilon/2)$ and average over
$$t\ \ge\ \frac{4\,\mathrm{Var}_\pi(f)}{\eta^2\varepsilon}\cdot\frac1\gamma$$
states from step $r$ on. Then the error is $\eta$ or more with probability at most $\varepsilon$, from any start (Theorem 12.21 of Levin, Peres and Wilmer). This is a cautious sufficient bound, not the length that is needed. But it shows what counts: the length of the run *in units of the relaxation time* (stoch-6.8).

A chain that stays in one part of the space can look perfectly settled there. Geyer calls this **pseudo-convergence**. The run contains no sign of what it has not seen.`,
      caption: String.raw`**Build a chain:** the chain starts in state 0. Press *Run* and watch the blue bars fill the green outline and the average find the green line. Reshape the target: choose a state and set its weight, or click in the chart. Step by step, read how a proposal is judged from two weights alone. Then break it. Switch the ratio rule off: the average still settles, on the wrong number. Switch it on again and give a state in the middle the weight 0: the path is cut and the average settles on the mean of one part.

**Calm, and wrong:** the target has two equal hills with a barrier between them, and its mean is 5 by symmetry. With the barrier at 10, look at the trace and the average: calm, and far from 5. Lower the barrier, or make the run longer, and compare its length with the exact relaxation time. Put the barrier back to 10 and throw away the first half: that does not free a stuck chain. At last add the mirror jump. The target is the same, only the design has changed.`,
      scope: String.raw`Both chains live on the states 0 to 10, so that the relaxation time, the expected average and the chance of never having crossed can be computed exactly from the transition matrix. In real problems none of these is known. All runs use seeded pseudorandom numbers; a run illustrates the theorem and proves nothing.

The hills have weights $\exp(-hV(x))$ with $V(x)=\bigl(((x-5)/5)^2-1\bigr)^2$ and $h$ the height of the barrier. For $h=10$ the relaxation time is about 86 000 steps, and a run of 20 000 steps from state 0 has an 87% chance of never getting past state 5. The mirror jump needs to know where the other hill is. Here symmetry tells us; in general that is the hard part.

Pseudo-convergence is not the same as having several hills. Geyer points out that hills with shallow valleys between them do no harm, and that badly connected parts also occur where “hills” have no clear meaning.

**Burn-in is disputed.** Geyer calls discarding the first part unnecessary: averages converge from every start, and burn-in is only one way, and not a particularly good one, to find a good starting point. Against this, guarantees for finite runs such as the bound above do contain one, and Vehtari and colleagues discard a warm-up as a matter of course; in their software the sampler is also being tuned then, so those draws do not form a Markov chain. In the limit it makes no difference. In a finite run from a bad start it can help.`,
      viz: chainViz,
    },
    {
      num: '7.2', kind: 'Algorithm', name: 'Metropolis–Hastings algorithm',
      deps: ['stoch-7.1', 'stoch-4.9'], see: ['stoch-7.12', 'stoch-7.13'], tags: ['MCMC', 'acceptance rate', 'optimal scaling'], credit: 'Metropolis et al., 1953; Hastings, 1970; optimal scaling: Roberts, Gelman & Gilks, 1997',
      refs: ['LPW §3.2', 'Norris §5.5', 'Gelman, Roberts & Gilks 1996, Bayesian Statistics 5, 599', 'Rosenthal, Optimal proposal distributions and adaptive MCMC, in the Handbook of MCMC, ch. 4', 'Durmus, Le Corff, Moulines & Roberts, Optimal scaling of the random walk Metropolis algorithm under Lp mean differentiability', 'Schmon & Gagnon, Optimal scaling of random walk Metropolis algorithms using Bayesian large-sample asymptotics (introduction)', 'Roberts, Gelman & Gilks 1997, Ann. Appl. Probab. 7, 110 (not read; known from the three works above)'],
      links: { 'Levin, Peres and Wilmer': LPW, 'table of 1996': 'https://sites.stat.columbia.edu/gelman/research/published/baystat5.pdf', 'Rosenthal’s survey': 'http://probability.ca/jeff/ftpdir/galinart.pdf', 'exact conditions': 'https://arxiv.org/pdf/1604.06664', 'dependent targets': 'https://arxiv.org/pdf/2104.06384' },
      statement: String.raw`Let $\pi$ be a target known up to a constant and $\Psi(x,y)$ any proposal chain. From $x$, draw $y$ from $\Psi(x,\cdot)$ and accept it with probability
$$\begin{aligned}&a(x,y)\\&=\min\Bigl(1,\frac{\pi(y)\Psi(y,x)}{\pi(x)\Psi(x,y)}\Bigr).\end{aligned}$$
Otherwise **stay at $x$, and count $x$ again**. The resulting chain is reversible for $\pi$, so $\pi$ is stationary. That averages converge from every start needs a separate condition: accepted moves must be able to lead from every state of positive probability to every other.

If the proposal is symmetric, as for a normal step $y=x+\sigma Z$, the $\Psi$’s cancel and only $\pi(y)/\pi(x)$ remains.

The rule is right for every step size $\sigma>0$. It is not equally fast. Small steps are nearly always accepted and go nowhere; large steps are nearly always refused.`,
      idea: String.raw`For $y\ne x$ the flow from $x$ to $y$ is
$$\begin{aligned}&\pi(x)\Psi(x,y)\,a(x,y)\\&=\min\bigl(\pi(x)\Psi(x,y),\,\pi(y)\Psi(y,x)\bigr),\end{aligned}$$
which does not change when $x$ and $y$ are swapped. That is detailed balance.

The refusals are part of the chain. If they are thrown away, the share of each state is multiplied by its chance to be left, and the results are rescaled to sum to 1. How large those chances are depends on the proposal. Take three states with weights $1:2:3$, and from each propose one of the other two, each with chance $\frac12$. The chances to be left are $1,\tfrac34,\tfrac12$, and throwing refusals away turns $(\tfrac16,\tfrac13,\tfrac12)$ into $(\tfrac14,\tfrac38,\tfrac38)$.

**The 0.234 rule.** Take $d$ independent coordinates with the same smooth density $e^{-V}$, a normal step with $\sigma=\ell/\sqrt d$, and a start in the stationary law. As $d\to\infty$, each coordinate, with time sped up by $d$, becomes a diffusion with speed
$$\begin{aligned}h(\ell)&=2\ell^2\,\Phi\bigl(-\tfrac12\ell\sqrt I\bigr),\\I&=\mathbb E[V'(X)^2],\end{aligned}$$
and the acceptance rate tends to $2\Phi(-\frac12\ell\sqrt I)$. The speed is greatest at $\ell\approx2.38/\sqrt I$, where the rate is $0.234$, whatever $V$ is. Sufficient conditions, as quoted by Durmus and colleagues: $V'$ is Lipschitz, and $V'(X)^8$ and $V''(X)^4$ have finite means. We do not prove this here.`,
      caption: String.raw`**Walk on a hill:** the target is a two-dimensional normal, seen from above. Press *Run*. Make the step tiny: nearly every proposal is accepted, and the lower plot shows how little ground is covered. Make it huge: long flat stretches of refusals, and most red crosses lie outside the map. Between them the green curve has a wide flat top; the best rate here is about 35%, not 23.4%. Then make the target narrow. Round steps no longer fit it, until you give the step the shape of the target.

**Count the refusals:** from each of three states one of the other two is proposed, each with chance ½, and judged by the rule. Each square is one step of the chain; red squares are refusals. With the red ones thrown away, the shares tend to the orange dots instead of the green target. Try equal weights: then nothing is refused, and nothing goes wrong.

**Which rate is best:** choose the number of coordinates and the acceptance rate you tune for. Look how flat the top is, and how the best rate falls from 44% towards the dashed limit as coordinates are added.`,
      scope: String.raw`**“Speed” here is the mean squared jump** in the stationary chain, computed exactly: in the first view along the long axis of the target, in the third per coordinate. Another measure can have its best step elsewhere, especially for narrow targets. The best rates of 1996 were found by simulation (one million steps for each of 21 step sizes) with a measure based on autocorrelations; the ups and downs from $d=7$ to $10$ are simulation noise. In the many-coordinate limit both measures agree.

**0.234 is not a law for all targets.** It is a limit for many independent, identical, smooth coordinates. In one dimension the best rate is about 0.44. For the Langevin variant, which also uses the slope of $\log\pi$, it is 0.574. If one coordinate has a much larger scale than the others, the best rate can be lower; the narrow targets of the first view show this. Rosenthal says plainly that such results are proved only for very special cases. Later work goes further, though not to all targets. Durmus and colleagues treat some less smooth densities. Schmon and Gagnon treat dependent parameters of Bayesian models in the limit of many data; there the rule is fairly robust, but the chain suffers if the step ignores a strong correlation.

A rate that looks good proves little. In a target with several hills it can be perfect inside one hill while the chain never sees the others (stoch-7.1).

Tuning the step for ever from past output destroys the Markov property. Stop tuning before the run that counts, or let it fade away under the conditions of adaptive MCMC. What goes wrong when the $\Psi$-ratio is left out is shown in stoch-7.13.`,
      viz: metropolisViz,
    },
    {
      num: '7.3', kind: 'Algorithm', name: 'Gibbs sampler and Glauber dynamics',
      deps: ['stoch-7.1', 'stoch-4.9'], see: ['stoch-6.8', 'stoch-7.13'], tags: ['MCMC', 'Gibbs sampling', 'conditional distributions'], credit: 'Glauber, 1963 (Ising chain); Hastings, 1970 (one component at a time); Turchin, 1971 (a two-step conditional sampler); the name: Geman & Geman, 1984; in statistics: Gelfand & Smith, 1990',
      refs: ['LPW §3.3', 'LPW Exercise 12.8(b)', 'Diaconis, Khare & Saloff-Coste 2008, Gibbs sampling, exponential families and orthogonal polynomials, Statist. Sci. 23', 'Robert & Casella 2011, Statist. Sci. 26, 102', 'Turchin 1971, Teor. Veroyatn. Primen. 16, 738 (abstract)', 'Geman & Geman 1984, IEEE PAMI; Glauber 1963 (not read; known from Robert & Casella and from Lubetzky & Sly)'],
      links: { 'Levin, Peres and Wilmer': LPW, 'rates of two-part samplers': 'https://arxiv.org/pdf/0808.3852', 'short history': HISTORY, 'Turchin’s abstract': 'https://geodesic.mathdoc.fr/item/TVP_1971_16_4_a16/', 'Glauber’s chain': 'https://arxiv.org/pdf/1001.1613' },
      statement: String.raw`The target $\pi$ lives on points with several coordinates. **Glauber dynamics**, or the random-scan **Gibbs sampler**: choose one coordinate uniformly at random and redraw it from its law under $\pi$ given all the others. This chain is reversible for $\pi$ and has no negative eigenvalues. Going through the coordinates in a fixed order also keeps $\pi$ stationary. Whether single updates can reach every state must be checked separately.

Nothing is ever refused, yet the chain can be slow. For two normal coordinates with variances 1 and correlation $\rho$,
$$X\mid Y=y\ \sim\ N(\rho y,\,1-\rho^2).$$
Redrawing by turns multiplies the memory of $x$ by $\rho^2$ per **sweep** of two updates. The relaxation times, counted in **single updates**, are
$$\begin{aligned}\text{by turns:}&\quad \frac{2}{1-\rho^2},\\ \text{at random:}&\quad \frac{2}{1-|\rho|}.\end{aligned}$$`,
      idea: String.raw`Fix the other coordinates. On the line that is left, the update draws from $\pi$ restricted to that line, whatever the point was before. So two points $x,y$ on the line exchange equal flows, and $\pi$ is stationary. An update is an averaging (a projection), and a mean of projections has no negative eigenvalue.

By turns: the new $x$ is $\rho y$ plus fresh noise, the new $y$ is $\rho$ times that plus fresh noise. One sweep thus gives $x\mapsto\rho^2x+\text{noise}$. At random: the mean position is multiplied by $\frac12\begin{pmatrix}1&\rho\\\rho&1\end{pmatrix}$, whose larger eigenvalue is $(1+|\rho|)/2$. Half of the random updates repeat the one before and bring nothing new in this example.

When $\rho$ is near 1, the target is a thin ridge that runs between the axes. Steps along the axes must be as short as the ridge is thin. **Turn the axes** so that they run along and across the ridge, and the new coordinates are independent: each needs to be drawn only once.`,
      caption: String.raw`**The zigzag:** the chain starts at $(-3,-3)$. Press *Run*, then raise the correlation towards 0.99 and run again: the staircase gets finer and the climb slower. The right plot shows how much of the start the mean position still remembers: two exact curves for the two orders, and the mean of 400 runs. At the last update *Run* starts again from the beginning. Compare *by turns* with *at random*; both are counted in single updates.

**Turn the axes:** keep a high correlation and turn the two directions of the moves. At 45° they lie along and across the ridge, and the relaxation time drops to its lowest value, 2.

**A closed door:** now both coordinates are 0 or 1. Lower the chance of the mixed cells: the way from one likely cell to the other leads through them. At 0 the door is closed. The target has not become strange, and every update is still “right”, but the chain never leaves the first cell.`,
      scope: String.raw`Relaxation time means $1/(1-\lambda)$, with $\lambda$ the largest modulus of the other eigenvalues; for the order by turns it is found per sweep and multiplied by 2. The formula for the normal pair is our own calculation. It agrees with the general result of Diaconis, Khare and Saloff-Coste that the $x$-chain of a two-part sampler has eigenvalues $\rho_n^2$. The curves are exact; the dots come from seeded runs.

By turns beats random order here. That is a fact about this example, not a general theorem. The chain of pairs $(x,y)$ made by turns is not reversible, though the $x$-chain alone is; tools that need reversibility must respect this (stoch-7.11).

Knowing the good directions is the hard part in real problems. We could turn the axes because we know the target.

**Who invented it?** Gibbs had nothing to do with the algorithm. The name comes from the Gibbs random fields of Geman and Geman’s work on images. Glauber had used the update for the Ising chain in 1963. Turchin’s abstract of 1971 describes drawing two variables in turn from conditional laws; to call this the Gibbs sampler is an interpretation. Robert and Casella find a “first introduction of the Gibbs sampler” in an example of Hastings (1970), who updates one component at a time. More precisely, they say, it is “Metropolis-within-Gibbs except for the name”. Hastings in turn points to Ehrman, Fosdick and Handscomb (1960) for an earlier special case.`,
      viz: gibbsViz,
    },
    {
      num: '7.11', kind: 'Method', name: 'Error bars for MCMC: the Markov chain CLT',
      deps: ['stoch-4.13', 'stoch-6.8', 'stoch-7.1'], see: ['stoch-7.13'], tags: ['MCMC', 'central limit theorem', 'autocorrelation time', 'effective sample size'], credit: 'Cut for reversible chains: Geyer, 1992; R-hat: Gelman & Rubin, 1992; its revised form: Vehtari, Gelman, Simpson, Carpenter & Bürkner',
      refs: ['LPW §12.7', 'Jones, On the Markov chain central limit theorem, Theorem 9', 'Geyer 2011, Introduction to Markov Chain Monte Carlo, §§1.8–1.12', 'Vehtari et al., Rank-normalization, folding, and localization: an improved R-hat', 'Salas & Sokal, Dynamic critical behavior of a Swendsen–Wang-type algorithm, §4.1', 'Wolff, Monte Carlo errors with less errors', 'Foreman-Mackey et al., emcee: the MCMC hammer', 'Geyer 1992, Statist. Sci.; Gelman & Rubin 1992 (not read; known from Geyer 2011 and Vehtari et al.)'],
      links: { 'conditions of the theorem': 'https://arxiv.org/pdf/math/0409112', 'Geyer’s chapter': GEYER, 'R-hat': RHAT, 'τ in physics': 'https://arxiv.org/pdf/hep-lat/9511022', 'τ in physics, second source': 'https://arxiv.org/pdf/hep-lat/0306017', 'τ in statistics': 'https://arxiv.org/pdf/1202.3665' },
      statement: String.raw`Let $X$ be a finite, irreducible and aperiodic chain with stationary law $\pi$, let $f$ be a function on its states, $\mu$ its mean under $\pi$ and $\bar f_n$ the average along the run. From every start,
$$\sqrt n\,(\bar f_n-\mu)\ \Rightarrow\ N(0,\sigma^2),$$
$$\sigma^2=\gamma_0+2\sum_{k\ge1}\gamma_k,$$
where $\gamma_k$ is the covariance of $f(X_0)$ and $f(X_k)$ in the stationary chain. So the standard error is $\sigma/\sqrt n$, not $\sqrt{\gamma_0/n}$. With the correlations $\rho_k=\gamma_k/\gamma_0$,
$$\tau=1+2\sum_{k\ge1}\rho_k,\qquad n_{\text{eff}}=\frac n\tau.$$
On infinite spaces more is needed. It is enough, for example, that the chain is Harris ergodic, reversible and geometrically ergodic and that $\pi(f^2)<\infty$. A finite variance alone does not suffice in general.`,
      idea: String.raw`Expand the variance of a sum: each pair of draws at distance $k$ adds $\gamma_k$, and there are about $n$ such pairs on each side. That gives $\sigma^2$.

**Batches.** Cut the run into stretches of $b$ draws. If $b$ is much longer than the memory, the batch means are nearly independent, and their scatter gives an honest standard error. With positive correlation, short batches make it too small. If $\rho_k=\varphi^k$, then $\tau=(1+\varphi)/(1-\varphi)$, but batches of length $b$ report on average (many batches)
$$\tau-\frac{2\varphi(1-\varphi^b)}{b(1-\varphi)^2}.$$

**Summing correlations.** One cannot simply sum all estimated $\rho_k$: far out they are noise that does not die away, and the full sum over one run is always exactly 0. For *reversible* chains Geyer showed that the sums of neighbouring pairs $\gamma_{2k}+\gamma_{2k+1}$ are positive and decreasing. So cut at the first pair whose estimate is not positive.

**Two definitions.** Physicists often use $\tau_{\text{int}}=\frac12+\sum\rho_k$, half as large, with $n_{\text{eff}}=n/(2\tau_{\text{int}})$. The effective size is the same. Always write the definition next to the number.`,
      caption: String.raw`**Error bars from batches:** the run has 1000 draws with memory $\varphi$, and its true mean is 0. Batches of 1 draw ignore the memory, and most bars miss the truth. Lengthen the batches and watch the share of honest bars rise, and fall again when only a few batches are left. Then set $\varphi=0.98$: no batch length is good, for the run is too short. At $\varphi=-0.5$ single draws give bars that are too long.

**How long is the memory?** Move $W$ and see the sum grow, wander off and end at 0 at the last lag. Compare with the exact curve and with Geyer’s cut. Change the definition: $\tau$ halves, the effective size stays.

**Four calm chains:** the double well of stoch-7.1, 20 000 steps each. The trace is drawn in narrow strips of about 77 steps, and the line joins the lowest and highest state of each. Start all four at 0: often they agree perfectly, R-hat is close to 1, the bars are tiny, and the mean is wrong. Go through more sets, then start two chains on each side.`,
      scope: String.raw`The first two views use $X_{t+1}=\varphi X_t+\sqrt{1-\varphi^2}\,Z_t$ with normal noise, started in its stationary law, because everything about it is known. It is not a finite chain; it meets the conditions for infinite spaces. Its $n_{\text{eff}}$ is a statement for long runs: for 1000 draws at $\varphi=0.9$ the exact factor is 18.82, not 19. We use bars of two standard errors; with few batches they are too short even without memory, and a quantile of Student’s $t$ would be better. Geyer calls 20 to 30 batches reasonable. That is good advice only if each batch is long compared with $\tau$.

An effective size may exceed $n$ when correlations are negative. That is no error. Keeping only every $k$-th draw of the same run does not improve its precision (Geyer); it can save storage.

**R-hat** compares the spread between chains with the spread inside them. We compute the plain split version. Vehtari and colleagues recommend at least four chains, a rank-normalised version and values below 1.01. A small value is necessary, not sufficient. In 500 seeded repetitions made for this lesson, with four chains of 20 000 steps from the same well, it stayed below 1.01 in about 6 of 10. Starting points that are spread out give it its power, and for that one must know where to spread them. Geyer objects for this reason: in a problem you cannot see into, agreement between runs can give false confidence. The advice there is to make very long runs. An effective size estimated from a stuck chain means nothing, because the memory is estimated from the same run.`,
      viz: errorViz,
    },
  ],
};
