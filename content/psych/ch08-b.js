// Psychology of perception, chapter 8, part b: 8.4, 8.5, 8.6 and 8.14. Views in ch08b.viz.js, models in ch08b.model.shared.js, data in ch08b.data.shared.js, trial runner in ch08.run.shared.js.
import { boundsViz, hasteViz, practiceViz, tailViz } from './ch08b.viz.js';

const RTDISTS = 'https://cran.r-project.org/src/contrib/rtdists_0.12-0.tar.gz', RATCLIFF = 'https://u.osu.edu/ratcliffmckoon/files/2018/09/neuralcomp08-2givves.pdf', ZHANG = 'https://www.frontiersin.org/articles/10.3389/fpsyg.2012.00263/pdf', LOVE = 'https://www.frontiersin.org/articles/10.3389/fpsyg.2012.00292/pdf', BRIDGES = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7512138/', MATZKE = 'https://link.springer.com/content/pdf/10.3758/PBR.16.5.798.pdf';
const TIMING = 'Bridges, Pitiot, MacAskill & Peirce 2020, PeerJ 8:e9414', LEX = 'Wagenmakers, Ratcliff, Gomez & McKoon 2008, J. Mem. Lang. 58, 140 (article not read; data as shipped with the R package rtdists 0.12-0, GPL 3 or later)';
const SESSION = String.raw`Nothing is stored or sent, and a share link never contains your answers. The result describes this session on this device. It is no diagnosis, no grade and no comparison with other people. Screen and keyboard add an unknown delay to every time (for example 25, 44 and 67 ms in three set-ups that Bridges and colleagues measured with a laboratory button box), so only differences within the session mean something. The intervals cover chance from trial to trial, not other days. Trial numbers and exclusion rules are our choice.`;

export default {
  collection: 'psych', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Phenomenon', name: 'The speed–accuracy tradeoff',
      deps: ['psych-8.1'], see: ['psych-8.5', 'psych-2.1', 'causal-4.4'], tags: ['reaction time', 'accuracy', 'instructions'], credit: 'Woodworth, 1899, and Martin & Müller, 1899 (movements); Henmon, 1911 (choices); Garrett, 1922 (“relation of accuracy to speed”), as told by Heitz, 2014',
      refs: ['Heitz 2014, Front. Neurosci. 8:150', 'Garrett 1922, Archives of Psychology 56', LEX, TIMING, 'Woodworth 1899, Martin & Müller 1899, Henmon 1911, Luce 1986 (not read; known from Heitz)'],
      links: { 'review by Heitz': 'https://doi.org/10.3389/fnins.2014.00150', 'Garrett’s monograph': 'https://archive.org/details/relation_of_accuracy_to_speed', 'data on 17 people': RTDISTS, 'timing in browsers': BRIDGES },
      statement: String.raw`For **one person at one task**, taking less time usually means making more errors. So a mean time alone says little about how well somebody does the task, and so does an error rate alone. Each result is one point
$$(\text{mean time},\ \text{share of errors})$$
on a curve. Where on the curve a person stands can be moved by an instruction, a deadline or a payoff.

When 17 people judged whether letter strings were words, asking for speed in place of care saved **205 ms** on right answers (95% interval 152 to 258) and cost **9.4 points** of errors (7.0 to 11.8). Everybody moved the same way.

The rule compares conditions within a person. It does not say that slower *people* make fewer errors, or that a person’s slower *answers* are the better ones.`,
      idea: String.raw`An answer needs evidence, and evidence takes time to gather. Whoever is pressed can answer on less of it. Then answers come sooner and are wrong more often, with the same eyes and the same knowledge. The next lesson turns this into a model.

That is why both numbers must be shown. Suppose a new layout of a screen makes people 50 ms faster and their errors rise as well. They may simply have changed their caution. Only a condition that is faster with no more errors, or equally fast with fewer, is better beyond doubt.

Two neighbours of the rule are different curves. **Between people:** among these 17 no clear link of mean time and errors shows (correlation 0.09 with care, 0.15 with haste), and so few people cannot settle it. **Within one instruction:** sort a person’s answers by time. With haste the fastest fifth has the most errors, 22%. With care it is the slowest fifth, 10%: hard items take long and still go wrong.`,
      caption: String.raw`**17 people:** each line joins one person’s two results. Step through the people: does every line fall to the right? Then look at the other chart. There the answers under *one* instruction are cut into fifths by time, and errors do not simply fall. **Five paces, 1922:** six people thrust a rod into three holes to the beat of a metronome. Raise the pace and count the misses. At the two slowest paces a miss could be mended by a small second push. Forbid it, and the perfect score at 60 beats is gone. The lifted weights show a judgement in which the slowest pace was not the best on average. **An experiment:** a simulated observer is shown first. Raise the evidence it demands under haste to 1.6, the value it uses with care: the tradeoff goes. In between, press *another simulated session* a few times: a run of 72 trials can miss a tradeoff that is there. Then choose *you* and press Start. Compare an instruction with a deadline.`,
      scope: String.raw`**The 17 people** are from Wagenmakers and colleagues, 31,351 answers after 171 unusable ones were left out. The summaries are ours. “TOO SLOW” appeared after 0.75 s in the speed blocks, and “ERROR” after mistakes in the others, so the push was more than a sentence. The fifths pool easy and hard letter strings, so their shape is partly due to the items. The link between people hangs on single persons: without person 8, by far the slowest with care (1.04 s) and wrong in 11.4% of answers, the correlation 0.09 becomes −0.24.

**Garrett’s curve** mixes two kinds of movement: second pushes were possible only at the two slow paces. Practice also mattered; at half a second a thrust the misses of all six fell from 102 in the first round to 31 in the tenth. For the weights, Garrett put the chance that the small gain between 4 s and 2 s is no real gain at about 1 in 8, and at about 1 in 250 for the loss between 2 s and 1 s. Garrett took this as “fairly conclusive evidence” of a gain; by today’s usual standards 1 in 8 is weak, and the read-out follows that view. Garrett printed probable errors, which half of all errors exceed; our bars are 2.9 times as long, to make them 95% intervals like the others here.

**The experiment.** ${SESSION} With 36 answers for each instruction, or 24 for each deadline, an error rate is known only roughly. A deadline also cuts off slow answers, which lowers the mean time by itself; the read-out counts them as “without an answer”. Heitz notes that the switch between instructions is not immediate. The simulated observer is the model of lesson 8.5, so its tradeoff is built in. Yet of 100 of its sessions at the starting settings only 72 showed faster answers *and* more errors beyond chance.`,
      viz: hasteViz,
    },
    {
      num: '8.5', kind: 'Model', name: 'Drift-diffusion model of two-choice decisions',
      deps: ['psych-8.4', 'psych-2.1', 'pde-1.4'], see: ['pde-3.15', 'stoch-2.4', 'stoch-2.11', 'stat-7.4', 'psych-8.6'], tags: ['diffusion model', 'first passage', 'decision making', 'reaction time'], credit: 'Ratcliff, 1978 (for memory and choice; as told by later reviews); the sequential test behind it is Wald’s',
      refs: ['Ratcliff & McKoon 2008, Neural Comput. 20, 873', 'Zhang 2012, Front. Psychol. 3:263', 'Heathcote & Love 2012, Front. Psychol. 3:292', 'fddm paper, arXiv:2104.01902 (the two series)', 'Ratcliff & Rouder 1998, Psychol. Sci. 9, 347 (article not read; data as shipped with the R package rtdists 0.12-0, GPL 3 or later)', 'Ratcliff 1978, Laming 1968, Shadlen & Newsome 2001, Roitman & Shadlen 2002, Brown & Heathcote 2008 (not read; known from the reviews above)'],
      links: { 'review by Ratcliff & McKoon': RATCLIFF, 'bounds and optimal tests': ZHANG, 'rival models': LOVE, 'formulas for the times': 'https://arxiv.org/abs/2104.01902', 'data on three people': RTDISTS },
      statement: String.raw`Evidence $X$ starts at $z$ and grows with a steady **drift** $v$ and with noise of strength $s$:
$$dX=v\,dt+s\,dW.$$
The answer is given when $X$ first meets one of two bounds, $0$ or $a$. The reaction time is this decision time plus a time $T_{0}$ outside the decision. If $v>0$, the upper bound is the right answer.

For a start midway, $z=a/2$, and drift and bounds that stay fixed,
$$P(\text{error})=\frac{1}{1+e^{\,av/s^2}},$$
$$\text{mean time}=\frac{a}{2v}\tanh\frac{av}{2s^2}.$$
A smaller separation $a$ gives faster answers and more errors: the tradeoff of lesson 8.4, with the same evidence. Only $v/s$ and $a/s$ can be known. So every value needs its **noise convention**, usually $s=1$ or $s=0.1$.`,
      idea: String.raw`Cut time into small steps. Each step moves the evidence up or down, up a little more often. That is the gambler’s ruin: a walk between two walls. Its known ruin chance becomes the error formula as the steps shrink. The mean time follows because, on average, $X$ gains exactly $v$ per second, so $v$ times the mean time is the mean gain, $a(1-P)-z$.

With independent evidence of constant, known strength and two hypotheses, this is Wald’s sequential test. For given error rates no other rule is faster on average.

**A prediction that fails.** With a start midway and nothing else varying, right and wrong answers take *exactly* equally long, not only on average. Real ones often do not. Later versions let the start vary from trial to trial (fast errors; Laming) or the drift (slow errors; Ratcliff).

**A test on people.** Three people judged brightness under two instructions. Six numbers for each person, with haste changing only the separation, follow 132 measured values roughly. Let haste change the drift instead, with seven numbers, and the best fit we found is far worse. It also leaves no time at all for seeing the picture and pressing the key.`,
      caption: String.raw`**Evidence between two bounds:** the seven thin lines are single runs; the bars above and below count when 2,000 runs met each bound. The side with fewer runs is drawn higher, by the factor noted in the picture. Lower the separation: the bars move to the left, a larger share ends at the lower bound, and the gold dot climbs the purple curve. Set the drift to 0: both bounds are hit equally often. Raise the drift again and move the start off the middle: now wrong and right answers differ in time. Double drift, separation and noise together: only the labels of the bounds change. **Three people:** the points are measured, the curves fitted. Choose *only the drift* and see both charts go wrong. Go back to *only the bounds* and try a separation yourself: a wide one follows the careful answers, a narrow one the hasty ones. Compare the three people. For A, letting the time outside differ as well helps most.`,
      scope: String.raw`**Range.** Ratcliff and McKoon advise the model only for fast decisions in one step, with mean times under about 1 to 1.5 s.

**The runs** are random walks with 40 equal steps from bound to bound, and up to 300 when the drift is strong, since a coarse walk would then vary too little. The chance and duration of a step are set so that the share at each bound and the mean time come out right by construction; the shapes are an independent check. What scatter remains around the formula is nearly all chance: the spread of the times is at most 1.3% too small. Usual computer steps of fixed length overshoot the bounds: with drift 2, separation 1.09 and steps of 10 ms they give 8.2% errors in place of 10.2%.

**The three people** are from Ratcliff and Rouder: 23,848 answers after 510 outside 0.2 to 2.5 s were left out. We call them A, B and C. The feedback came from two overlapping sets of pictures, so many answers counted as errors do not mean poor sight; hence we plot the share of “light”. In the speed blocks “too slow” followed answers over 0.55 s. Our fit is simple: the drift rises with brightness and levels off, and only shares and mean times are used. The time outside may not fall below 0. With *only the drift* all three fits end at that limit, which no real answer could reach. Its misses are larger than chance alone would give for all three. The full model has more numbers and was fitted by its authors to whole distributions.

**Not the only model.** Ratcliff and McKoon write that models in which two or more noisy counters race may do as well. In the linear ballistic accumulator (Brown and Heathcote) the counters have no noise within a trial. Firing in a parietal area of monkeys builds up in a similar way; this is a likeness, not proof that a brain is this model.`,
      viz: boundsViz,
    },
    {
      num: '8.6', kind: 'Phenomenon', name: 'Reaction-time distributions are right-skewed',
      deps: ['psych-8.5'], see: ['psych-8.4', 'stat-3.5', 'stat-9.4'], tags: ['reaction time', 'skewness', 'ex-Gaussian', 'outliers'], credit: 'Hohle, 1965 (ex-Gaussian for reaction times, as told by Matzke & Wagenmakers, 2009)',
      refs: ['Matzke & Wagenmakers 2009, Psychon. Bull. Rev. 16, 798', 'Ratcliff & McKoon 2008, Neural Comput. 20, 873', 'Heathcote & Love 2012, Front. Psychol. 3:292', 'Rousselet & Wilcox, bioRxiv 383935 v3', 'Miller 2023, Meta-Psychology 7, MP.2020.2472', LEX, TIMING, 'Hohle 1965, McGill 1963, McGill & Gibbon 1965 (not read; known from Matzke & Wagenmakers)'],
      links: { 'the three numbers and their meaning': MATZKE, 'skew from the diffusion model': RATCLIFF, 'mean or median?': 'https://www.biorxiv.org/content/10.1101/383935v3', 'a reply on medians': 'https://open.lnu.se/index.php/metapsychology/article/view/2472/3401', 'data on 17 people': RTDISTS, 'timing in browsers': BRIDGES },
      statement: String.raw`Measure one person many times at one task. The reaction times usually pile up at a fast value and trail off slowly towards long times: they are **skewed to the right**, and the mean lies above the median. In the word task of lesson 8.4 this held for all 34 sets of right answers (17 people, two instructions).

Three numbers describe the shape well. The **ex-Gaussian** is a normal time plus an independent exponential one:
$$T=\underbrace{N}_{\mu,\ \sigma}+\underbrace{E}_{\text{mean }\tau},$$
$$\begin{aligned}\text{mean}&=\mu+\tau,\\ \text{variance}&=\sigma^2+\tau^2.\end{aligned}$$
Here $\mu$ and $\sigma$ place the bulk, and $\tau$ sets the tail. They are a **description**. The mean, the skew and $\tau$ all depend on which slow trials are thrown away.`,
      idea: String.raw`A time cannot fall far below the fastest possible answer, but it can be late by any amount. The model of lesson 8.5 gives the skew without further assumptions: evidence that drifts to a bound arrives late more easily than early.

**Why not read the numbers as parts of the mind?** Hohle gave the exponential part to the decision and the normal part to the movement. Others gave them the other way round. Matzke and Wagenmakers advise against either. We can see why: take times from the two-bound model (noise 1, 300 ms outside) and raise the separation from 1 to 1.5 to 2. All three numbers move: $\mu$ from 341 to 390 to 454, $\sigma$ from 14 to 31 to 52, $\tau$ from 149 to 249 to 328 ms. The ex-Gaussian also gives negative times a small chance.

**A good shape is not a proven cause.** The two-bound curve can copy most of these shapes as well. But then it often predicts almost no errors, while the people made many. Tie it to their errors, and it usually fits worse.`,
      caption: String.raw`**One person’s times:** compare the purple and the red curve; the second chart shows how far each is off in the running total. Step through the people and both instructions. Set the three numbers yourself: which one moves the hump, which one the tail? Then add the two-bound model, first *fitted to the shape alone*, then *tied to the errors*, and read the last line. **Throwing times away:** lower the upper limit. Mean, skew and τ all shrink, although nobody has become faster. The second chart shows what that does to a finding: how much slower care is than haste. For most people the difference of the means falls a lot, that of the medians less. **An experiment:** the simulated observer has a known τ; see how wide its interval is after 80 trials, and lower τ until the run cannot tell the two curves apart. Then only an upper limit for τ is left. Try it yourself.`,
      scope: String.raw`**Data:** right answers of 17 people in bins of 25 ms (Wagenmakers and colleagues; summaries and fits are ours). Times under 180 ms and over 3 s had been marked for removal by the authors, so even our “everything” has limits. Words and non-words, easy and hard, are mixed; mixing alone can add skew. The normal curve has the person’s mean and spread; the others are fitted by maximum likelihood. For the two-bound model 1% of the answers may fall anywhere, since one very early time would otherwise decide the fit; its plain form has one drift for all items, which is part of its failure.

**Cut-offs.** After a cut the ex-Gaussian is fitted to what stays as if nothing were missing, as one would do without knowing. Fix limits before looking, report how many trials they drop, and show the result without them too. Here the same limits apply to both instructions, yet an upper limit removes more careful than hasty answers.

**Mean or median?** The median of a small sample from a skewed distribution is too high on average: by 26 ms for five trials, 9 for fifteen and 2 for a hundred, with $\mu,\sigma,\tau$ = 500, 50, 300 ms. So medians from unequal numbers of trials should not be compared directly. Rousselet and Wilcox answer that this bias can be corrected and that advice against medians goes too far. Miller replies that corrected medians often have less power than means.

**The experiment.** ${SESSION} It is a choice task, since the two-bound model is made for choices; skew is said to be weaker in the simplest and fastest tasks. We ask for 40 right answers before fitting. That is our choice, and still few. The intervals hold every value that the likelihood does not clearly reject. In 300 simulated sessions for each of seven values of τ from 10 to 250 ms they held the true μ, σ and τ in 92 to 99% of cases. Digits near 5 are harder, which adds a little spread.`,
      viz: tailViz,
    },
    {
      num: '8.14', kind: 'Law', name: 'The power law of practice',
      deps: ['psych-8.1'], see: ['causal-4.4', 'psych-8.6', 'stat-3.5'], tags: ['practice', 'learning curves', 'averaging', 'model comparison'], credit: 'Newell & Rosenbloom, 1981 (as a law for many tasks); Heathcote, Brown & Mewhort, 2000 (against it for single learners)',
      refs: ['Newell & Rosenbloom 1981, Mechanisms of skill acquisition and the law of practice', 'Heathcote, Brown & Mewhort 2000, Psychon. Bull. Rev. 7, 185', 'Evans, Brown, Mewhort & Heathcote 2018, Psychol. Rev. (abstract and introduction)', 'Donner & Hardy 2015, Psychon. Bull. Rev. 22, 1308', TIMING, 'Crossman 1959 (not read; known from Newell & Rosenbloom)'],
      links: { 'the law of practice': 'https://doi.org/10.1184/R1/6607199.v1', 'the law repealed': 'https://link.springer.com/content/pdf/10.3758/BF03212979.pdf', 'delayed exponential': 'https://doi.org/10.1037/rev0000105', 'pieces of power laws': 'https://link.springer.com/content/pdf/10.3758/s13423-015-0811-x.pdf', 'timing in browsers': BRIDGES },
      statement: String.raw`The time $T$ for a practised task falls quickly at first and slowly later. The **power law of practice** says that after $N$ trials
$$T=A+B\,N^{-\alpha},$$
with a floor $A\ge0$. Its rival is an **exponential** with as many numbers:
$$T=A+B\,e^{-\alpha N}.$$
They differ in what is left to learn. The exponential removes the same share of it on every trial; the power law a shrinking one.

The power law was found mostly in **averages**. That is weak evidence about single learners: even if each follows an exponential, their average comes closer to a power law when they differ enough in speed and most of them finish. In a survey of 7,910 practice series from 475 people, Heathcote, Brown and Mewhort found that the exponential fitted better in **82.2%** of the series that were not averaged (ties left out). For one learner the “law” is not established.`,
      idea: String.raw`Mix fast and slow learners. Early on, the fast ones do most of the improving. Later they are done, and only the slow ones still improve. The average therefore learns at a falling rate, though nobody in it does. One case can be worked out by hand: if the rates themselves are spread exponentially with mean $\tfrac1{12}$ per trial, the average of $e^{-\alpha N}$ is
$$\frac{1}{1+N/12},$$
a curve with a long, power-like tail.

The spread must be large, and the learning mostly done. Take our simulated classes of 200 learners with a typical rate of 0.08 per trial and 100 trials. If the rates differ by a factor of about $e$ (spread 1), the average is still closer to an exponential. At a spread of 1.5 the power law nearly always wins. With slow learners (rate 0.02) the exponential stays ahead at every spread offered here: 100 trials then show only part of the learning.

One person’s curve avoids the averaging, but it is noisy. With 50 trials and a noise of 150 ms, a true power law looks more like an exponential in about one run in three. A straight line on logarithmic axes proves little: these axes squeeze the many late trials together.`,
      caption: String.raw`**An average of learners:** every grey learner is exactly exponential. Set the spread to 0: the average is exponential too. Raise it slowly and watch the two fits; the second chart shows what each leaves over. Try *Other learners* near the point where the winner changes. Lower the typical rate to 0.02: now the exponential wins at any spread. Then turn on the logarithmic axes. **One learner:** choose the power law as the true curve. With a noise of 150 ms and 50 trials, take *another learner* a few times: often there is no winner, sometimes the wrong one. A true exponential is recognised much more often. More trials help; a noise of 50 ms makes the right curve win nearly always. **An experiment:** the simulated observer is shown first. Try *no change* as well. Then type the same six letters fifty times yourself. The page may well answer that it cannot tell.`,
      scope: String.raw`**The simulations are ours.** Each learner of the class follows $500+1000\,e^{-\alpha N}$ ms over 100 trials; the logarithms of the rates $\alpha$ are spread normally. The single learner follows $500+800\,e^{-0.08N}$ or $400+900\,N^{-0.5}$ ms with normal noise, but never below 100 ms; the simulated typist needs 600 ms more. Other curves and numbers give other shares. Both fits use least squares with $A\ge0$ and $B\ge0$; without the first condition the exponential is recognised less often. The scores are Akaike’s, corrected for few trials. A lead under 2 counts as no winner, and a curve must also beat “no change” by 2: a common rule of thumb, not a proof.

**Not settled.** The 82.2% leaves out the 2.5% of series in which both fitted equally well. Evans and colleagues later favoured an exponential with a slow start in a clear majority of tasks. Donner and Hardy described 25,280 single curves better by several power-law pieces with jumps, as if people changed their method. Those were rank-normalised scores, not times, from users of a commercial training programme, and one author worked for its maker. We found no openly licensed set of single practice curves to show here.

**A famous curve that is not a learning curve.** Crossman’s cigar makers seemed to gain speed over millions of cigars. But each point is a different worker, so who stays in the job may shape the curve.

**The experiment.** ${SESSION} The letters stay the same, so that no item is harder than another. The first trial also contains reading them.`,
      viz: practiceViz,
    },
  ],
};
