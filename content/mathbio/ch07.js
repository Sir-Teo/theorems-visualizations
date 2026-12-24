// Mathematical Biology, chapter 7: 7.1 to 7.4. Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js. Papers 7.15 and 7.16: ch07-papers.js.
import { finalViz, r0Viz, sirViz, thresholdViz } from './ch07.viz.js';

const EARN = 'https://ms.mcmaster.ca/earn/pdfs/Earn+2024_BMB_fitode.pdf', DIEK = 'https://arxiv.org/pdf/2505.01621', MAEARN = 'https://ms.mcmaster.ca/earn/pdfs/MaEarn2006_BMB_FinalSize.pdf', BMJ = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1603269/', AVILOV = 'https://ira.lib.polyu.edu.hk/bitstream/10397/110074/6/Avilov_1978_English_Boarding.pdf', EYAM = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4874723/', LLOYD = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7094981/', ROSS = 'https://archive.org/download/b21351508/b21351508_djvu.txt', SMITH = 'https://journals.plos.org/plospathogens/article/file?id=10.1371/journal.ppat.1002588&type=printable';
const GUIDE = ' (syllabus guide; not read for this page)', MURRAY = `Murray I ch. 10${GUIDE}`, REVIEW = 'Diekmann and others 2025, Mathematical epidemiology of infectious diseases: an ongoing challenge', SIZE = 'Ma & Earn 2006, Generality of the final size formula, Bull. Math. Biol. 68, 679';

export default {
  collection: 'mathbio', chapter: 7, title: 'Epidemics',
  summary: String.raw`An infection passes from person to person, and those who recover stop the chain. From this the SIR model follows, and with it the basic reproduction number $R_0$, the threshold for an epidemic, the share of people reached in the end, the peak and the overshoot beyond it. The later lessons add what real diseases have: return to susceptibility, births, a hidden latent time, several groups or a mosquito between people, school terms and very uneven contacts, and they show how $R$ is read off a growth rate. Real outbreaks are set beside the models, and the gaps are shown as well as the fits.`,
  items: [
    {
      num: '7.1', kind: 'Model', name: 'Kermack–McKendrick SIR model',
      deps: ['mathbio-3.1'], see: ['mathbio-7.16', 'mathbio-7.15', 'soc-5.9', 'bighist-6.5'], tags: ['epidemics', 'SIR model', 'model fitting'], credit: 'W. O. Kermack & A. G. McKendrick, 1927 (as a special case of a wider model)',
      refs: [MURRAY, `Edelstein-Keshet ch. 6${GUIDE}`, 'Earn, Park & Bolker 2024, Fitting epidemic models to data, Bull. Math. Biol. 86, 109', REVIEW, 'Anonymous 1978, Influenza in a boarding school, BMJ 1, 587', 'Avilov and others 2024, The 1978 English boarding school influenza outbreak, J. R. Soc. Interface 21, 20240394 (accepted version)', 'Whittles & Didelot 2016, Epidemiological analysis of the Eyam plague outbreak, Proc. R. Soc. B (CC BY 4.0)'],
      links: { 'fitting tutorial': EARN, 'review of the theory': DIEK, 'school outbreak': BMJ, 'where the classic model fails': AVILOV, 'plague at Eyam': EYAM },
      statement: String.raw`A closed population of $N$ people is split into **susceptible** ($S$), **infected** ($I$, able to infect others) and **removed** ($R$, recovered and immune, or dead). Everybody is equally likely to meet everybody. With a transmission rate $\beta$ and a recovery rate $\gamma$, both per day and constant,
$$\begin{aligned}\frac{dS}{dt}&=-\beta\,\frac{SI}{N},\\ \frac{dI}{dt}&=\beta\,\frac{SI}{N}-\gamma I,\\ \frac{dR}{dt}&=\gamma I.\end{aligned}$$
The three rates add up to zero, so $S+I+R=N$ at all times. The number infected rises while the first flow is larger than the second, that is while
$$\frac{S}{N}>\frac{\gamma}{\beta}.$$
The mean time spent infected is $1/\gamma$.`,
      idea: String.raw`Each infected person meets others at a steady rate, and a share $S/N$ of those met can still catch the disease. So the first flow is proportional to $S$ **and** to $I$. The infected drive their own increase, but they use up the susceptibles as they do it. The second flow is proportional to $I$ alone.
At first $S$ is nearly $N$ and $I$ grows by a fixed factor per day. Later $S$ sinks, the first flow falls behind, and the epidemic turns. Nobody has to change their behaviour for this, and the germ need not weaken.
Kermack and McKendrick’s paper of 1927 (mathbio-7.16) is much wider: there infectivity may depend on the time since infection. The equations above are its case of constant rates. Diekmann and others (2025) complain that the paper is often quoted as if it held nothing more.`,
      caption: String.raw`**Three tanks:** let it run and watch the two arrows. Their width is the number of people per day. The infected tank fills as long as the orange arrow is the wider one. The dashed line marks the day when both are equal. Now raise the recovery rate: from 0.50 on (with $\beta$ at 0.50) the infected number only falls. **A school in 1978:** the bars are boys in bed with influenza. The model starts at its best fit, and by eye it looks good. Now look at the row of boys below: the curve infects 746, the school reported 512. On the map, all rates that infect 512 lie on the orange line, far from the inner ring of good fits. Move your point onto the line and see the curve fail. Then make 249 boys immune and press "best fit": the total is right, but the beds fit worse.`,
      scope: String.raw`The model assumes one well-mixed, closed population, constant rates, lasting immunity, and no latent time between catching the disease and passing it on. The numbers move smoothly, as if people could be divided.
**The school.** 763 boys aged 10 to 18 were at risk, and 512 (67%) spent three to seven days away from class. We read the daily numbers off the printed graph, with an error of 2 to 3 boys. They count boys **in bed**, not infectious boys and not new cases: added up they give about 1,540 boy-days, or 3.0 days per ill boy, while the fitted $1/\gamma$ is 2.2 days. The best fit has $\beta$ = 1.79 and $\gamma$ = 0.46 per day, $\beta/\gamma$ = 3.9, and a typical error of 17 boys.
**Not settled.** Avilov and others (2024) use fixed latent and infectious times and also fit the convalescent boys and the 512. They find about 249 boys immune beforehand, $R_0$ = 8.14, and an outbreak that ended because the susceptibles ran out. They set this against the more usual reading: a lower $R_0$, few immune, and an end with susceptibles left. Our immune boys are a simpler version, fitted to the beds only, with random infectious times and no latent time. With 249 immune it gives $\beta/\gamma$ = 10.2 instead of 8.14, and a typical error of 22 boys; with nobody immune the error is 17.
**Eyam.** The plague of 1665–66 in this Derbyshire village is another common example. Whittles and Didelot (2016) analyse 689 villagers, 257 of whom died of plague. The early SIR study used only the second half of the outbreak, because the model could not explain the first. In their own model about a quarter of the infections came from rodents.`,
      viz: sirViz,
    },
    {
      num: '7.2', kind: 'Definition', name: 'Basic reproduction number R₀',
      deps: ['mathbio-7.1'], see: ['mathbio-7.10', 'mathbio-7.13', 'mathbio-7.14', 'stoch-3.9', 'stoch-3.10', 'soc-5.8', 'soc-5.10'], tags: ['reproduction number', 'superspreading', 'branching process'], credit: 'Laws for uneven spreading: J. O. Lloyd-Smith, S. J. Schreiber, P. E. Kopp & W. M. Getz, 2005',
      refs: [MURRAY, 'Lloyd-Smith and others 2005, Superspreading and the effect of individual variation on disease emergence, Nature 438, 355', REVIEW],
      links: { superspreading: LLOYD, 'review of the theory': DIEK },
      statement: String.raw`The **basic reproduction number** $R_0$ is the **mean** number of people infected by one typical case, over its whole infection, when everybody else is susceptible. In the SIR model a case infects $\beta$ people per day for $1/\gamma$ days on average:
$$R_0=\frac{\beta}{\gamma}.$$
Behind $\beta$ stand the meetings per day $c$ and the chance $p$ of infection per meeting. With a mean infectious time $D$,
$$R_0=c\,p\,D.$$
If a part of the people is immune, the mean is a smaller number, written $R$.
$R_0$ is only a mean. Let cases differ in infectiousness by a gamma law with evenness $k$. Then the number infected by one case has a negative binomial law with
$$\begin{aligned}\text{mean}&=R_0,\\ \text{variance}&=R_0\Bigl(1+\frac{R_0}{k}\Bigr).\end{aligned}$$
Small $k$ means that few cases do most of the infecting.`,
      idea: String.raw`$R_0$ counts infections per **case**, not per day. It has no unit of time, so it is not a speed: a disease with $R_0=2$ doubles at every step from case to case, but a step may take three days or three weeks. Nor does it belong to the germ alone. The meetings $c$ depend on how people live.
The spread around the mean follows from the story. If all are infectious equally long, infections fall at random into a fixed time, and the counts follow a **Poisson** law. In the SIR model the infectious time is itself random (exponential). That makes the law **geometric**, the case $k=1$. With $R_0=2$ a case then infects nobody with chance 33%, against 14% for Poisson.
Unevenness helps a chain to die out. The chance $q$ that a chain started by one case ends by itself is the smallest root of $q=g(q)$, where
$$g(s)=\Bigl(1+\frac{R_0}{k}(1-s)\Bigr)^{-k}$$
(see stoch-3.10). For $R_0=3$ it is 0.060 if all are alike, 0.333 for $k=1$ and 0.762 for $k=0.16$. The rare chains that survive then grow fast.`,
      caption: String.raw`**One case, many meetings:** every dot is a meeting, the large red ones pass the infection on. Change the meetings, the risk or the days: $R_0$ is their product. Press "another case" and see how far single cases are from the mean. Make the length of the infection random: the bar at zero grows, the mean stays. Then make half of the people immune. The mean halves, while $R_0$, by its definition, does not move. **Grow a tree:** the first case sits in the middle, each ring is one generation. Try several trees at the same $R_0$. Set the cases to differ strongly: most trees end at once, a few explode. **Who infects?** Lower $k$: the red 20% take over, and the chance to die out rises.`,
      scope: String.raw`"Typical case" needs care when there are several kinds of people. Then $R_0$ is an eigenvalue, not a simple average (mathbio-7.10).
In the first view meetings come at random times, always with new people, and a law with a fixed length is Poisson for that reason. In a small group the same people are met again. A tree or chain here never runs short of susceptibles, so it describes the **start** of an epidemic only.
**SARS in Singapore, 2003:** Lloyd-Smith and others (2005) estimate $k=0.16$, with a 90% interval from 0.11 to 0.64. That is a wide range. By our calculation the most infectious 20% of cases then cause about 88% of the infections, and between 60% and 94% within the interval. This is a statement about expected infectiousness. The authors warn that such tracing data may favour successful invasions and superspreading events over typical ones.
The third view calls a chain alive once its later end has a chance below 0.001. The same $R_0$ with another $k$ gives a very different start, so $R_0$ alone cannot tell whether one imported case will start an outbreak.`,
      viz: r0Viz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Epidemic threshold theorem',
      deps: ['mathbio-7.2'], see: ['mathbio-7.16', 'mathbio-7.15', 'soc-5.8', 'stoch-3.10'], tags: ['threshold', 'herd immunity', 'phase plane'], credit: 'Ronald Ross, 1908 (malaria); W. O. Kermack & A. G. McKendrick, 1927',
      refs: [MURRAY, SIZE, 'Ross 1911, The Prevention of Malaria, 2nd ed., section 28', 'Smith and others 2012, Ross, Macdonald, and a theory for the dynamics and control of mosquito-transmitted pathogens, PLoS Pathogens 8, e1002588', REVIEW],
      links: { 'threshold and final size': MAEARN, 'Ross 1911': ROSS, 'Ross and later work': SMITH, 'review of the theory': DIEK },
      statement: String.raw`Take the SIR model with $R_0=\beta/\gamma$ and start with $S(0)>0$ susceptible and $I(0)>0$ infected people.
(a) If
$$R_0\,\frac{S(0)}{N}>1,$$
the infected number first **rises**, reaches one peak and then falls to zero.
(b) If $R_0\,S(0)/N\le1$, it **falls from the start**.
So it is not enough that $R_0>1$: enough people must be susceptible. No epidemic can grow when the susceptible share is at most $1/R_0$, for instance because more than $1-1/R_0$ are immune.
With $x=R_0S(0)/N>1$ the height of the rise is
$$\frac{I_{\max}-I(0)}{S(0)}=1-\frac{1+\ln x}{x}.$$`,
      idea: String.raw`Write $s=S/N$ and $i=I/N$. The change of $i$ is $\gamma i\,(R_0s-1)$. Its sign is decided by $s$ alone: plus to the right of the vertical line $s=1/R_0$, minus to the left. And $s$ can only fall. So a course that starts on the right climbs until it meets the line and then sinks. A course that starts on the left never climbs.
Divide the two equations and time drops out:
$$\frac{di}{ds}=-1+\frac1{R_0s}.$$
Integrate from the start to the line: this gives the height of the rise. It depends on $R_0$ and $S(0)$ only through their product $x$, once it is counted per susceptible.
Ross had such a threshold for malaria long before 1927: malaria "cannot persist" unless new infections make up for recoveries. Kermack and McKendrick stated theirs for the **density** of people.`,
      caption: String.raw`**Choose the start:** drag the gold point or use the sliders. In the red field the infected share rises first, in the green field it only falls. Raise the number of immune until the point crosses the dashed line and the hump in the lower chart is gone. On the right, eleven starts with all their different heights fall on one curve. **Small towns:** the same rates, but now chance decides who infects whom. Even above the threshold many outbreaks fizzle out. Go to 10 people and $R_0=0.8$: even below the threshold, about a quarter of the outbreaks reach more than a fifth of the town. Compare the three curves with the dashed one for a very large town. **Crowded towns:** if meetings grow with density, only towns above a critical density have an epidemic, and among these the densest have the **fewest** people spared. Let meetings be the same everywhere, and density no longer matters.`,
      scope: String.raw`The theorem is about the **equations**. It is sharp there, but only in the sense of a first rise. Just above the threshold the rise is tiny: for $x=1.1$ it is 0.4% of the susceptibles.
In a town of whole people $R_0S(0)/N>1$ **allows** a large outbreak and does not guarantee it. In our random model with 100 people, one first case and $R_0=2$, more than a fifth of the town falls ill with chance 48%. For a very large town the chance is $1-1/R_0$, here 50%, if infectious times are exponential as in SIR. "Large" means more than a fifth: our choice. The line for a very large town therefore starts at $R_0=1.12$, where the final size passes one fifth.
**Two forms of the law.** The form with $S(0)/N$ is the modern one. The 1927 form has a critical density $\gamma/\beta$ of susceptibles, and it needs meetings to grow in proportion to density. Whether they do depends on the disease and on the way people live; the third view shows both. Its towns are made up.
Smith and others (2012) trace Ross’s critical mosquito density to a report on Mauritius of 1908. The lasting, endemic state of malaria is a different matter from one passing epidemic; see mathbio-7.15.`,
      viz: thresholdViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Final-size equation',
      deps: ['mathbio-7.3'], see: ['mathbio-7.16', 'bighist-6.5', 'mathbio-4.3'], tags: ['final size', 'attack rate', 'heterogeneous mixing'], credit: 'W. O. Kermack & A. G. McKendrick, 1927; its reach: J. Ma & D. J. D. Earn, 2006',
      refs: [MURRAY, SIZE, REVIEW, 'Anonymous 1978, Influenza in a boarding school, BMJ 1, 587'],
      links: { 'generality of the formula': MAEARN, 'review of the theory': DIEK, 'school outbreak': BMJ },
      statement: String.raw`Let $s_0$ and $i_0$ be the shares susceptible and infected at the start. The share $Z$ of all people who are newly infected before the epidemic ends solves
$$Z=s_0\bigl(1-e^{-R_0(Z+i_0)}\bigr).$$
For $i_0>0$ there is exactly one root between 0 and $s_0$. If the infection is only a trace ($i_0\to0$) and everybody is susceptible, this becomes
$$z=1-e^{-R_0z}.$$
Then $z=0$ is always a root. For $R_0>1$ there is exactly one other, and **that** is the final size. For $R_0\le1$ there is none.
The rates enter only through $R_0$. The equation also holds with a latent time and with any law for the length of the infectious time, as long as all mix alike and nobody changes their behaviour. It can **fail** if groups differ in their contacts.`,
      idea: String.raw`Look at one susceptible person. During the whole epidemic the **force** on them adds up to $R_0(Z+i_0)$: every case, new or old, adds on average $R_0/N$, no matter when. The chance to escape a total force $F$ is $e^{-F}$. So the share that escapes is $s_0e^{-R_0(Z+i_0)}$, and that must equal $s_0-Z$.
This is why the course of the disease does not matter. A latent time or a longer illness moves the infections in time, but the area under the curve of infectiousness stays $R_0$.
It is also why somebody always escapes: $e^{-F}$ is never zero. For $R_0$ = 1.5, 2, 3 and 5 the final sizes are 58.3%, 79.7%, 94.0% and 99.3%.
Two groups break the argument. If a busy group makes most of the contacts, it is hit hard and soon used up. The others feel a smaller force. The same $R_0$ then gives a smaller epidemic.`,
      caption: String.raw`**Solve it, run it:** the green point is the predicted final size, where the two sides agree. The blue curve integrates the epidemic step by step and knows nothing of the equation. Compare the ends. Make 50% immune with $R_0=2$: the curves touch only at zero, and there is no epidemic. Now start with 5% infected: the root is positive again. **Other diseases:** four diseases with the same $R_0$ and very different epidemics end at one level. Change yours. Then add caution: transmission falls while many are ill, and the four ends drift apart, below the line. **Two groups:** $R_0$ is held fixed while the busy group gets busier. The red line leaves the green one, and drops further if groups keep to themselves.`,
      scope: String.raw`"Trace" in the first view means one infected in a hundred million. Ma and Earn (2006) prove the formula for a latent stage, any number of infectious stages, any law of the infectious time with a finite mean, and randomly varying infectiousness. They also show that it can fail with structured mixing. The two-group numbers are ours: 20% busy people with six times the contacts, mixing at random, give 37.7% instead of 79.7% at $R_0=2$. There $R_0$ is the largest eigenvalue of the next-generation matrix. In all the two-group cases we computed the epidemic was smaller than the formula says.
In the view of other diseases, time is counted in mean infectious periods and each epidemic starts with 1 person infected in 10,000. "Caution" $a$ divides transmission by $1+a\,I/N$. It is a toy rule.
The equation is a mean law for a **large** outbreak. Outbreaks that fizzle out at the start are not in it (mathbio-7.3).
**Read backwards**, $R_0=-\ln(1-z)/z$. For the 512 of 763 boys of mathbio-7.1 this gives 1.66, while the bed counts ask for 3.9. Both cannot be right with everybody susceptible, so at least one assumption fails there. For the plague at Eyam the formula has no clear meaning, since part of the infections came from rodents.`,
      viz: finalViz,
    },
  ],
};
