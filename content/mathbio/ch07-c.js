// Mathematical Biology, chapter 7: 7.9, 7.10 and 7.14. Views in ch07c.viz.js, models in ch07c.model.shared.js.
import { eulerLotkaViz, latentViz, matrixViz } from './ch07c.viz.js';

const DIEK = 'https://arxiv.org/pdf/2505.01621', MAEARN = 'https://ms.mcmaster.ca/earn/pdfs/MaEarn2006_BMB_FinalSize.pdf', AVILOV = 'https://ira.lib.polyu.edu.hk/bitstream/10397/110074/6/Avilov_1978_English_Boarding.pdf', VDD = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6002118/', BRITTON = 'https://arxiv.org/pdf/1803.01688';
const MURRAY = 'Murray I ch. 10 (syllabus guide; not read for this page)', REVIEW = 'Diekmann and others 2025, Mathematical epidemiology of infectious diseases: an ongoing challenge', NUMBERS = 'van den Driessche 2017, Reproduction numbers of infectious disease models, Infectious Disease Modelling 2, 288';

export default {
  collection: 'mathbio', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Model', name: 'SEIR model and the latent period',
      deps: ['mathbio-7.1'], see: ['mathbio-7.16', 'mathbio-3.1', 'mathbio-4.8'], tags: ['epidemics', 'latent period', 'growth rate'],
      refs: [MURRAY, 'Ma & Earn 2006, Generality of the final size formula, Bull. Math. Biol. 68, 679', 'Avilov and others 2024, The 1978 English boarding school influenza outbreak: where the classic SEIR model fails, J. R. Soc. Interface 21, 20240394 (accepted version)'],
      links: { 'final size with a latent stage': MAEARN, 'where the model fails': AVILOV },
      statement: String.raw`After infection many diseases need some time before the new case can infect others. The **SEIR model** adds a class $E$ of people who are infected but not yet infectious. With mean latent time $L=1/\sigma$ and mean infectious time $D=1/\gamma$,
$$\begin{aligned}S'&=-\beta SI/N,\\ E'&=\beta SI/N-\sigma E,\\ I'&=\sigma E-\gamma I,\\ R'&=\gamma I.\end{aligned}$$
Here $R_0=\beta D$. The latent time does not enter it. But it slows the start: early numbers grow like $e^{rt}$, where $r$ is the larger root of
$$(1+rL)(1+rD)=R_0.$$
Compare a longer $L$ at the same $R_0>1$ and the same $D$. The outbreak grows more slowly, and the **infectious** peak later and lower. The number **infected in the end** is unchanged, and so is the highest value of $E+I$.`,
      idea: String.raw`Think of a chain of infections. Each link has two waits: the latent time, then the time until the case meets somebody. In an outbreak that grows at rate $r$, a random wait with mean $L$ costs a factor $1+rL$. The second wait costs $1+rD$, and $R_0$ must pay for both. The formula is the same if $L$ and $D$ change places. The shortcut $1+r(L+D)$ leaves out the term $r^2LD$ and makes the growth look too fast.
**Why the end does not change.** Add the second and third equations: $\sigma E$ cancels. So $E+I$ and $S$ do not notice the wait, except through time. Divide by $S'$ and time is gone too:
$$\frac{d(E+I)}{dS}=-1+\frac{N}{R_0S}.$$
Therefore $S+E+I-\frac{N}{R_0}\ln S$ keeps its value. Every latent time runs along **one and the same curve**, only at another speed. Its top lies at $S=N/R_0$, its end is the final size. The share of $E+I$ that is infectious at each moment does depend on $L$. That is why the peak of $I$ sinks.`,
      caption: String.raw`**Make them wait:** the coloured bands show where everybody is. Raise $L$ from 0 to 5 days: the peak of the infectious moves from day 45 to day 111 and falls from 15.3% to 7.6%. The curve of all infected so far shifts, but ends at the same height. The kind of first case shifts the peak by some days and leaves its height alone. **The first growth:** drag the gold point over the map, or use the sliders. Both runs settle on the dashed law, below the red shortcut. Then press "swap L and D": the disease is different, its growth is not. **What a wait cannot change:** move $L$. The purple curve stays on the dashed one, while the red one sinks. Now break the condition: let people avoid 60% of their contacts for 30 days from day 60. The final size then depends on $L$, because the same dates meet the outbreaks at different stages.`,
      scope: String.raw`The first and the third view start with one infected person in 10,000. The second starts from a far smaller share, so that running out of susceptibles plays no part in the growth rate.
**What carries the result.** The final size stays the same because contacts keep one rate, the population is closed and well mixed, and only infectious people pass the infection on. Ma and Earn (2006) prove it for a latent stage and for many other sequences of stages. A cut in contacts on fixed dates breaks it, as the third view shows; births do too.
**The waits are exponential here.** That means a few very short and a few very long latent times. The relation between $r$ and $R_0$ depends on this shape; mathbio-7.14 gives the general rule.
**Names.** The latent time ends when a person becomes infectious. The incubation time ends with the first symptoms. They need not be equal.
**Fit to data.** A latent class does not repair every misfit. For influenza in an English boarding school in 1978, Avilov and others (2024) report that SIR and SEIR models with all boys susceptible predict that nearly all fall ill. In fact about two thirds did.
The numbers on this page are computed from the equations; the disease is made up. We did not look for the first use of the model and make no claim about it.`,
      viz: latentViz,
    },
    {
      num: '7.10', kind: 'Method', name: 'Next-generation matrix',
      deps: ['mathbio-7.2', 'mathbio-4.3'], see: ['mathbio-7.11', 'mathbio-7.15', 'mathbio-4.5', 'mathbio-4.7', 'stoch-4.6', 'soc-5.8'], tags: ['reproduction number', 'matrices', 'vector-borne disease'], credit: 'O. Diekmann, J. A. P. Heesterbeek & J. A. J. Metz, 1990 (definition as a spectral radius)',
      refs: [MURRAY, NUMBERS, 'Diekmann, Heesterbeek & Metz 1990, J. Math. Biol. (not read; known from van den Driessche 2017)'],
      links: { 'reproduction numbers, a review': VDD },
      statement: String.raw`Cases come in types: groups of people, or people and mosquitoes. Let $k_{ij}$ be the expected number of new infections of type $i$ caused by **one case of type $j$** during its whole infection, while nearly everybody is susceptible. The column is the one who infects. If $x_n$ counts the cases of each type in generation $n$, then on average
$$x_{n+1}=Kx_n.$$
$R_0$ is the **spectral radius** of $K$, its largest non-negative eigenvalue. For two types,
$$\begin{aligned}K&=\begin{pmatrix}a&b\\c&d\end{pmatrix},\\ R_0&=\tfrac{a+d}2+\sqrt{\bigl(\tfrac{a-d}2\bigr)^2+bc}.\end{aligned}$$
From a model with rates, write the linear equations for the infected classes as $x'=(F-V)x$: $F$ holds the new infections, $V$ all other changes. Then
$$K=FV^{-1}.$$
If $F\ge0$ and $V^{-1}\ge0$, a small outbreak dies out for $R_0<1$ and grows for $R_0>1$.`,
      idea: String.raw`$V^{-1}$ says how long an infected individual spends in each class, and $F$ says how fast it infects others while it is there. The product counts its infections.
Why the eigenvalue, and not the average of the entries? After a few generations the types settle into a fixed mix, if each type can reach each other type and the matrix is not purely alternating. This is the Perron–Frobenius theorem (mathbio-4.3). From then on every generation is $R_0$ times the one before. The **first** step can be quite different. It depends on who the first cases are.
With people and mosquitoes the infection must alternate: $K$ has zeros on the diagonal and $R_0=\sqrt{ab}$. That is the average factor **per leg**. Many authors quote $ab$, from people to people over two legs. Both pass 1 together, but they are different numbers. Preventing a share $p$ of one leg turns $ab$ into $(1-p)ab$. To stop the outbreak, $p$ must exceed
$$1-\frac1{ab}=1-\frac1{R_0^2},$$
and not $1-1/R_0$. That smaller share is enough only if it is prevented on both legs.`,
      caption: String.raw`**Fill the matrix:** each disc is an entry of $K$. At the start every entry is below 1, yet $R_0$ is 1.42, because infections in both groups add up. Press "a strong first step": the first cases infect 3.2 people each, and still the outbreak dies out, with $R_0=0.748$. Press "only across": the factor jumps between 0.5 and 3 for ever. Gold dots are one random run. **People and mosquitoes:** follow the chain leg by leg. Press "prevent 1 − 1/R₀" with bites on people only: it still spreads. Press "prevent 1 − 1/R₀²": it stays level. Any more stops it. Now choose both legs and compare. **What counts as new?** Switch the meaning of a relapse. $R$ changes, the curve in time does not. Set $m$ to 0.70: both ways give exactly 1. Then raise $m$ and compare the shares to be prevented.`,
      scope: String.raw`**$R_0$ depends on how we count.** Van den Driessche (2017) stresses that different choices of $F$ and $V$ give different values of $R_0$ for one model. They agree on the threshold 1, not on the size. So a value of $R_0$ needs its definition beside it. In the third view, $1-1/R$ gives the right share for preventing infections of **new people**, because this is what the entry $m$ counts. $1-1/R'$ is too small for that.
**Control of one host or one leg** has its own numbers in the literature, called type and target reproduction numbers.
**Averages.** The matrix gives expected numbers. In the random runs each case infects a Poisson number of people, so a run may die out although $R_0>1$. The matrix also describes only the start: it knows nothing of susceptibles running out. The threshold is about small outbreaks near the infection-free state.
**Special matrices.** If one group cannot reach the other, the first cases may never meet the group that decides $R_0$. Put an entry across to 0 and see.
All numbers are made up. In the third view an acute spell lasts 5 days and a carrier state 60 days on average; carriers do not infect anybody. Malaria itself, with bites, lifetimes and delays, comes in mathbio-7.11; for Ross’s own calculation see mathbio-7.15.`,
      viz: matrixViz,
    },
    {
      num: '7.14', kind: 'Theorem', name: 'From growth rate to R: the Euler–Lotka link',
      deps: ['mathbio-7.9', 'mathbio-4.6'], see: ['mathbio-4.8', 'mathbio-4.5', 'mathbio-7.16', 'prob-7.5.7'], tags: ['generation interval', 'growth rate', 'reproduction number'],
      refs: [MURRAY, 'Britton & Scalia Tomba, Estimation in emerging epidemics: biases and remedies, arXiv 1803.01688 (model, sections 3 and 7, supplement 4)', `${REVIEW} (section 2.5)`, 'Wallinga & Lipsitch 2007 (not read; cited by Britton & Scalia Tomba)'],
      links: { 'estimation in a growing outbreak': BRITTON, 'review of the theory': DIEK },
      statement: String.raw`The **generation interval** $a$ is the time from a person’s infection to the moment when that person infects somebody else. Let $g(a)$ be its density over all infections caused, and let each case infect $R$ others on average. If conditions stay constant and new cases follow $e^{rt}$, then
$$1=R\int_0^\infty e^{-ra}g(a)\,da.$$
With $M(s)=\int_0^\infty e^{sa}g(a)\,da$, the moment-generating function of $g$, this reads
$$R=\frac1{M(-r)},$$
whenever the integral is finite. For gamma-distributed intervals with mean $T$ and standard deviation $cT$,
$$R=(1+rTc^2)^{1/c^2}.$$
For any $g$ with mean $T$, whether $r$ is positive or negative,
$$R\le e^{rT},$$
with equality for $r\ne0$ only if all intervals are the same.`,
      idea: String.raw`Today’s new cases were infected by cases of $a$ days ago. There were $e^{-ra}$ times as many of those. Adding up over all $a$ must give today’s number back: that is the equation. It is the Euler–Lotka equation of mathbio-4.6, with infections in the place of births.
So one growth rate does not fix $R$. If the numbers double each week, a case with quick intervals has many generations in that week and needs few infections in each. With slow intervals there are few generations, and each case must infect more people. In a decline ($r<0$) the order turns round: **longer** intervals mean a **smaller** $R$.
The bound comes from the bend of the exponential function (Jensen’s inequality): the average of $e^{-ra}$ is at least $e^{-rT}$. For $c=1$ the gamma law is exponential and $R=1+rT$. For the SEIR model two exponential waits add up, and the formula becomes $(1+rL)(1+rD)$, as in mathbio-7.9.`,
      caption: String.raw`**Weigh the intervals:** the blue curve has area 1. Multiply it by $e^{-ra}$ and the orange area is $1/R$. Move $T$ and see how one $r$ gives very different $R$. Take $r$ below 0 and move $T$ again. Raise the spread: $R$ moves away from the dashed limit. For $T=20$, $c=1$ and $r=-0.06$ no such decline exists. **Two diseases, one curve:** both grow alike up to today. Preventing 40% of infections stops the one with short intervals, not the other. Set the prevention to 0 and try the simpler rules for $R$: their forecasts leave the line. **Look back, look ahead:** take all cases of one week. Trace who infected them, then whom they infect. In a growing outbreak the first set is shorter. Take a true $R$ of 0.7, and it is longer.`,
      scope: String.raw`The relation needs **steady** growth or decline: constant conditions, and enough susceptibles. If contacts change on some day, the numbers jump first and settle to a new rate later, as the second view shows.
**Three times that are often confused.** The generation interval runs from infection to infection. The serial interval runs from symptoms to symptoms. The infectious time is how long a case can infect. Only the first belongs in the formula.
**Looking back.** Britton and Scalia Tomba show that intervals found by tracing cases back have density $Re^{-ra}g(a)$. During growth recent cases outnumber older ones, so short intervals are seen too often. In their example (mean 15 days, shape 3, $R=1.7$, $r=0.0387$ per day) the mean seen backwards is 12.6 days, and using it gives $R=1.57$. That is the setting at the start of the third view. For gamma intervals the mistake makes $R$ too small in decline as well.
**The bound** $e^{rT}$ is derived here. It holds for one fixed mean. There is no useful lower bound from the mean alone: with extremely spread-out intervals $R$ comes close to 1 for any $r>0$. The slider stops at $c=1$.
The second and third views use gamma intervals. In the third, cases arrive at random with a density that follows $e^{rt}$ exactly, each infects a Poisson number of people, and the week has about 1,000 cases. All outbreaks here are made up.`,
      viz: eulerLotkaViz,
    },
  ],
};
