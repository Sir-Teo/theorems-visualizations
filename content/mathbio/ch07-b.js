// Mathematical Biology, chapter 7, part b: 7.5 to 7.8. Views in ch07b.viz.js, models in ch07b.model.shared.js. No data are shipped: every curve is computed on the page.
import { birthsViz, overshootViz, peakViz, sisViz } from './ch07b.viz.js';

const DIEK = 'https://arxiv.org/pdf/2505.01621', MAEARN = 'https://ms.mcmaster.ca/earn/pdfs/MaEarn2006_BMB_FinalSize.pdf', NGUYEN = 'https://arxiv.org/pdf/2303.01650v5', CLANCY = 'https://arxiv.org/pdf/1707.02758', BAUCH = 'https://ms.mcmaster.ca/earn/pdfs/BaucEarn2003_ProcB_TransientsAttractors.pdf', EARN2000 = 'https://ms.mcmaster.ca/earn/pdfs/Earn+2000_Science_SimpleModel.pdf';
const GUIDE = ' (syllabus guide; not read for this page)', MURRAY = `Murray I ch. 10${GUIDE}`, KESHET = `Edelstein-Keshet ch. 6${GUIDE}`, REVIEW = 'Diekmann and others 2025, Mathematical epidemiology of infectious diseases: an ongoing challenge', SIZE = 'Ma & Earn 2006, Generality of the final size formula, Bull. Math. Biol. 68, 679';

export default {
  collection: 'mathbio', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Prevalence peaks when S = N/R₀',
      deps: ['mathbio-7.3'], see: ['mathbio-7.9', 'mathbio-7.16', 'mathbio-3.1', 'epi-1.3', 'epi-1.11'], tags: ['epidemics', 'SIR model', 'epidemic peak'], credit: 'W. O. Kermack & A. G. McKendrick, 1927 (threshold)',
      refs: [MURRAY, REVIEW, SIZE],
      links: { 'review of the theory': DIEK, 'threshold and final size': MAEARN },
      statement: String.raw`In the SIR model with constant rates let some people be infected at the start, $I(0)>0$. Everybody else is susceptible or immune.
(a) If $S(0)>N/R_0$, the number infected at one time (the **prevalence**) rises until exactly
$$S=\frac{N}{R_0}$$
and falls ever after.
(b) If $S(0)\le N/R_0$, it falls from the first moment.
In case (a) the susceptible share at the peak is $1/R_0$ for every start. The date and the height do depend on the start. With $s_0=S(0)/N$ and $i_0=I(0)/N$ the height is
$$i_{\max}=i_0+s_0-\frac{1+\ln(R_0s_0)}{R_0}.$$
**New infections** peak earlier, when $S/N=I/N+1/R_0$, or at the start if there are already more infected than that.`,
      idea: String.raw`An infected person infects others at the rate $\beta S/N$ and recovers at the rate $\gamma$. So the mean number infected by one person during one infection is
$$\frac{\beta}{\gamma}\,\frac{S}{N}=R_0\,\frac SN$$
as long as $S$ hardly changes. Above 1 the infected more than replace themselves, below 1 they do not. Because $S$ can only fall, the value 1 is crossed once at most. How many are infected does not enter: it cancels, since both flows are proportional to $I$.
**The height.** Divide the two equations: $dI/dS=-1+N/(R_0S)$. Hence $i+s-\ln(s)/R_0$ keeps its value during the whole epidemic. Put $s=1/R_0$ into it and solve for $i$.
**Why new infections turn first.** They are proportional to the product $SI$. While $I$ is near its top and almost level, $S$ still falls, so the product is already falling. For $R_0=2$ and a very small start they peak at $S/N=0.637$, about 0.8 infectious periods before the prevalence does.
**With a latent time** (mathbio-7.9) the same quantity is kept if $i$ counts latent and infectious people together. Their sum therefore peaks at $1/R_0$ too.`,
      caption: String.raw`**Find the peak:** each square is one of 400 people. Move the time until the blue squares have shrunk to the heavy line across the grid. There the two curves cross: as many people recover as are newly infected. The button takes you to the exact moment. Then begin with 60% infected: the line lies above the blue squares from the start, and the red curve only falls. **Change the start:** twelve runs peak at different times and heights, yet their purple dots on the right lie on one level. Beyond the bend the dots follow the blue line: these runs have no later peak. Add immune people and the bend moves to the left. **Other peaks:** set the latent time to 0, then raise it. The teal line stays at $1/R_0$. The red one, for the infectious alone, drops below it, and the orange one stays above.`,
      scope: String.raw`The word "exactly" belongs to this one model: a closed, evenly mixed population with constant rates. Diekmann and others (2025) call the rule a special feature of the SIR model and not a general fact. With a latent time the **infectious** peak at a smaller susceptible share: 0.464 instead of 0.5 for $R_0=2$ and a latent time as long as the infectious one. If people grow careful, if seasons change the rate or if groups mix unevenly, the peak says nothing simple about $R_0$.
**The start matters.** The rule is often quoted without its condition. If the share still susceptible is not above $1/R_0$, the largest number infected is the one at time 0.
**In use.** What is reported day by day is closer to new infections than to people infected now, and it is reported late. So a falling curve of reported cases does not show that $S$ has reached $N/R_0$.
The numbers of people here are smooth shares; in a small town chance shifts the peak. The marks on the charts are measured from runs in small time steps, not taken from the formula.`,
      viz: peakViz,
    },
    {
      num: '7.6', kind: 'Phenomenon', name: 'Epidemic overshoot',
      deps: ['mathbio-7.4', 'mathbio-7.5'], see: ['mathbio-7.16'], tags: ['epidemics', 'herd immunity', 'final size'], credit: 'Largest value: seen in computations by Zarnitsyna and others, derived by M. M. Nguyen, A. S. Freedman, S. A. Ozbay & S. A. Levin, 2023',
      refs: [MURRAY, 'Nguyen, Freedman, Ozbay & Levin 2023, Fundamental bound on epidemic overshoot in the SIR model, J. R. Soc. Interface 20, 20230322', SIZE, 'Zarnitsyna and others (not read; known from Nguyen and others)'],
      links: { 'bound on the overshoot': NGUYEN, 'final size': MAEARN },
      statement: String.raw`In the SIR model let more than $N/R_0$ people be susceptible at the start, so $R_0>1$. The number infected begins to fall when a share $1-1/R_0$ of the people is no longer susceptible, the **herd immunity threshold**. The epidemic does not stop there. If $s_\infty$ is the susceptible share left at the end, the **overshoot**
$$\frac1{R_0}-s_\infty>0$$
is the share of the people infected after the threshold. When nobody is immune at the start and very few are infected, $s_\infty$ is the root below 1 of
$$s_\infty=e^{-R_0(1-s_\infty)}.$$
The overshoot is then largest at $R_0\approx2.151$, where it is
$$0.2984,$$
almost 30% of the people. It is smaller for smaller **and** for larger $R_0$. If only a share $s_0$ is susceptible at the start, the largest value is $0.2984\,s_0$, reached at $R_0s_0\approx2.151$.`,
      idea: String.raw`At the threshold an infected person infects just one other. But at that very moment more people are infected than at any other time, and each of them still passes the infection on. The chains only become shorter from now on; they do not break off. For $R_0=2$ about 15% are infected at the threshold, and 30% are infected after it: two for each of them.
**Why it is largest in the middle.** Just above $R_0=1$ the epidemic is small, before and after the threshold. For very large $R_0$ the threshold is close to 100%, and nobody is left to overshoot. For $R_0=10$ the overshoot is 10%, because 90% have been infected before.
**Why immunity only rescales it.** People immune from the start take no part. Leave them out, and an epidemic with the number $R_0s_0$ runs among the rest.
**Braking.** Overshoot is a matter of speed, so fewer contacts for a time can reduce it. But as long as anybody is infected, normal contacts bring the epidemic back whenever more than $1/R_0$ are susceptible. So with one brake and then normal contacts the end always lies above the threshold. For $R_0=2$ and a brake from the start to the end of the epidemic, avoiding 31% of the contacts would let it stop just at the threshold.`,
      caption: String.raw`**One epidemic:** the orange area is the overshoot. Raise $R_0$ from 1.5 to 2 and on to 10. The red part grows, the orange one grows and shrinks again; the right-hand chart shows why. Then make 60% immune at $R_0=2$: the threshold is passed before the epidemic can begin. **How large can it be?** Every point of the map is one epidemic. Follow the purple ridge. Whatever the share of immune people, the largest overshoot in a row lies on it. **Brake for a while:** with 60% fewer contacts from time 4 to 19 the number infected falls at once, but a second wave follows, and little is gained. Now press the button. About a third fewer contacts give a much better end than a harder brake. Start the brake later, or make it shorter, and look for the best strength again.`,
      scope: String.raw`"Herd immunity" here means only that the number infected falls. It does not mean that infections stop, and it protects nobody for certain. If the threshold is reached by vaccination before the infection arrives, there is no overshoot: few are infected at that moment.
**The bound** 0.2984 holds for the SIR model with a nearly fully susceptible start. Nguyen and others show that it also holds if infectiousness changes with the time since infection, when the threshold is defined by those no longer infectious. In 2023 they compared it with the epidemic in Manaus as if that had run without control, and say themselves that there were some interventions. The page makes no such comparison.
**The first and the third view** start with one infected person in a thousand; the map starts with almost none.
**The brake** is our own calculation. It assumes one brake of even strength, contacts that return fully to normal, nobody who becomes susceptible again, and no vaccine. If a vaccine arrives during the brake, a hard and early brake can be much the best, since it saves the people for whom the vaccine comes in time. Hospitals, deaths and the cost of braking are not in the model. A share of the people so small that it stands for less than one person can still restart the epidemic here, but not in life.`,
      viz: overshootViz,
    },
    {
      num: '7.7', kind: 'Model', name: 'SIS model and endemic equilibrium',
      deps: ['mathbio-7.1'], see: ['mathbio-1.4', 'mathbio-1.6', 'soc-5.15', 'stoch-1.10'], tags: ['epidemics', 'endemic infection', 'extinction time'], credit: 'Lasting time in large towns: H. Andersson & B. Djehiche, 1998 (as given by Clancy and Tjia)',
      refs: [KESHET, 'Clancy & Tjia, Approximating time to extinction for endemic infection models, arXiv 1707.02758', 'Andersson & Djehiche 1998 (not read; known from Clancy and Tjia)'],
      links: { 'time to extinction': CLANCY },
      statement: String.raw`Some infections leave no immunity: who recovers can catch them again at once. With $i=I/N$, $s=1-i$ and time counted in infectious periods the **SIS model** is
$$\frac{di}{dt}=R_0\,i\,(1-i)-i.$$
For $R_0>1$ this is logistic growth,
$$\begin{aligned}\frac{di}{dt}&=r\,i\Bigl(1-\frac iK\Bigr),\\ r&=R_0-1,\qquad K=1-\frac1{R_0}.\end{aligned}$$
Every start with $i>0$ leads to the **endemic level** $i=1-1/R_0$. For $R_0\le1$ the infection dies out.
In a town of $N$ people infection and recovery happen one by one, at random. Then the infection **always** ends some day. For $R_0>1$ the mean time until then grows about exponentially with $N$.`,
      idea: String.raw`**The level.** At rest every infected person must infect exactly one other during the infection, so $R_0(1-i)=1$. Seen from one person: at the level each of us is infected for the share $1-1/R_0$ of life, with healthy gaps between.
**The logistic twin.** Infection grows in susceptible people as a population grows into empty land. The ceiling is lower than 100%, since recovery works like a death rate. Multiply out: $R_0i-R_0i^2-i=(R_0-1)\,i-R_0i^2$. This is the logistic equation of mathbio-1.4, term by term.
**The end by chance.** Zero infected is a trap: nobody can start again. Around the level the number swings a little, and sooner or later one long run of bad luck leads down to 0. If the infection has been present for long, it has no memory: in every period it ends with the same chance, so the waiting time is exponential. For large $N$ its mean is about
$$\begin{aligned}\tau&\approx\sqrt{\frac{2\pi}N}\,\frac{R_0}{(R_0-1)^2}\,e^{cN},\\ c&=\ln R_0-1+\frac1{R_0},\end{aligned}$$
in infectious periods.`,
      caption: String.raw`**Person by person:** every row is one person, red while infected. People are infected again and again. Look at the share of time in the readout and compare it with the level. Then take 20 people: the same law, but chance is large, and the infection can vanish. Go back to 200 or more and start with 100% infected, then with 5%: the level is the same. With $R_0$ below 1 the red runs out. **Find the logistic twin:** move $r$ and $K$ until the dashed curve covers the red one. $r$ sets the first growth, $K$ the end. **How long does it last?** Forty towns that have had the infection for long are watched for 100 infectious periods. Raise the town from 50 to 100 people and hardly any loses it; at $R_0=2$ the mean time rises from 12,200 to 128 million periods.`,
      scope: String.raw`The model suits infections without lasting immunity. It leaves out latent time, uneven contacts and people who come and go. On a network the level is different (soc-5.15).
**Endemic means long-lived, not permanent.** Below about 50 people and for $R_0$ near 1 the word hardly fits. The exact mean also lies a little under $1-1/R_0$: for $R_0=2$ it is 0.443 for 20 people and 0.489 for 100, given that the infection is still there.
**Which time is shown.** The towns of the third view do not start with one case. They start from the state in which the infection has already lasted; otherwise many would lose it within days. The exact time comes from the full chain of $N$ states. The formula is for large $N$: for $R_0=1.5$ and 50 people it gives 78 against 99, for 100 people 2,041 against 2,371. Close to $R_0=1$ it can be wrong by far.
A common shortcut treats the swings as a normal distribution. For $R_0=2$ and 50 people it gives 3.4 million periods instead of 12,200. Clancy and Tjia explain why: such approximations describe moderate swings, and extinction is a very large one.
The "days" in the readout use 5 days for one infectious period as an example only.`,
      viz: sisViz,
    },
    {
      num: '7.8', kind: 'Model', name: 'SIR with births: endemic equilibrium and damped waves',
      deps: ['mathbio-7.1', 'mathbio-3.2'], see: ['mathbio-7.12', 'mathbio-3.7', 'mathbio-7.16'], tags: ['epidemics', 'damped oscillation', 'measles'], credit: 'Waves kept going by chance: M. S. Bartlett, 1957 (as credited by Bauch and Earn)',
      refs: [MURRAY, 'Bauch & Earn 2003, Transients and attractors in epidemics, Proc. R. Soc. B, with supplement', 'Earn, Rohani, Bolker & Grenfell 2000, A simple model for complex dynamical transitions in epidemics, Science 287, 667 (pp. 667–668)', 'Bartlett 1957 (not read; known from Bauch and Earn)'],
      links: { 'transients in epidemics': BAUCH, 'measles in English cities': EARN2000 },
      statement: String.raw`Let births equal deaths, both at the rate $\mu$, and let every newborn be susceptible. In shares of the population
$$\begin{aligned}\frac{ds}{dt}&=\mu-\beta si-\mu s,\\ \frac{di}{dt}&=\beta si-(\gamma+\mu)\,i,\\ R_0&=\frac{\beta}{\gamma+\mu}.\end{aligned}$$
For $R_0>1$ the infection settles at the **endemic equilibrium**
$$s^*=\frac1{R_0},\qquad i^*=\frac{\mu}{\gamma+\mu}\Bigl(1-\frac1{R_0}\Bigr).$$
Small departures follow the roots $\Lambda$ of
$$\Lambda^2+\mu R_0\Lambda+\mu(R_0-1)(\gamma+\mu)=0.$$
If they are complex, that is if $(\mu R_0)^2<4\mu(R_0-1)(\gamma+\mu)$, waves of period $2\pi/|\operatorname{Im}\Lambda|$ shrink by a factor $e$ in the time $2/(\mu R_0)$.`,
      idea: String.raw`An epidemic uses up the susceptibles and nearly ends. Births refill them slowly. When their share passes $1/R_0$, the next wave starts. But it starts from more infected people and with a smaller surplus of susceptibles than the last one, so it is smaller. In the plane of $s$ and $i$ the path is a spiral into the resting point.
**The rhythm.** For a short infection in a long life the middle term of the quadratic hardly changes the period, which becomes
$$\begin{aligned}T&\approx2\pi\sqrt{AG},\\ A&=\frac1{\mu(R_0-1)},\quad G=\frac1{\gamma+\mu}.\end{aligned}$$
$A$ is the mean age at infection, $G$ the mean time infected. The wave period lies between the two time scales: years for $A$, days for $G$.
**Measles-like numbers:** $R_0=17$, 13 days infected and 50 years of life give $A$ = 3.1 years and a period of 2.10 years. With 5 days it would be 1.30 years.
**Chance.** Random births, infections and recoveries push the state off the resting point again and again. The system answers each push with its own rhythm, like a swing in gusty wind.`,
      caption: String.raw`**Watch the waves shrink:** the record on top and the spiral below are one run. The gold dots at the lower right are the times from peak to peak. The first intervals after a large push are too long; later ones come close to the purple line. Raise the push to 60% and see how much longer that takes. **What sets the rhythm?** Change the days infected. The rule $2\pi\sqrt{AG}$ and the eigenvalues agree for short infections. Then take $R_0=5$, 5 years of life and 400 days infected: the rule is now clearly too short. With 2 years of life, $R_0=20$ and 400 days there are no waves at all: the purple and the orange line end before. **Add chance:** without chance the smooth line comes to rest. The red one, with the same mean rates, goes on for all 300 years. Take 5 million people, then 100,000: the waves become relatively larger and less regular, and the infection sometimes vanishes until a visitor brings it back.`,
      scope: String.raw`**This does not explain the measles records.** Without chance or an outside rhythm the waves die away. London had epidemics every second year from 1950 to 1968; Earn and others (2000) explain such patterns with school terms and birth rates (mathbio-7.12). A free period near two years is part of that story, not all of it.
**One stage.** The page uses SIR, with latent and infectious days added together. For measles-like numbers a model with 8 latent and 5 infectious days has almost the same period, but its waves fade in 7.6 years instead of 5.9.
**Constant risk of death** at every age is assumed; real people mostly live to old age.
**Large pushes.** The law is for small waves. After a large push the model sinks to infected numbers far below one person in a real town, where the infection would be gone. With a small $R_0$ the next peak can then take decades to come; the record runs until four peaks are seen or the waves have faded.
**The view with chance** is our own. It moves in steps of two days, with 13 days infected, 50 years of life and 12 infected visitors a year, each of whom causes about one infection. It starts with 20% extra susceptibles. The strengths are measured from year 40 to year 300, in stretches of 30 years, so neighbouring lengths of wave cannot be told apart. The teal theory treats the random swings as small; in small populations, where few are infected at rest, they are not, and there the measured waves are longer and their peak is weaker than it says.`,
      viz: birthsViz,
    },
  ],
};
