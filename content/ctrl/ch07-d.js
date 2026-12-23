// Control Theory, chapter 7, part d: 7.14–7.18. Views in ch07d.viz.js, models in ch07d.model.shared.js, readings from two papers in ch07d.data.shared.js.
import { smallGainViz, describingViz, circleViz, nyquistViz, bodeViz } from './ch07d.viz.js';

const FBS = 'https://www.cds.caltech.edu/~murray/books/AM08/pdf/fbs-public_24Jul2020.pdf';
const NYQUIST = 'https://archive.org/details/bstj11-1-126';
const TESTS = 'https://archive.org/details/bstj13-4-680';
const BODE = 'https://archive.org/details/bstj19-3-421';
const OPEN = '(formulas and numbers only)';

export default {
  collection: 'ctrl', chapter: 7,
  items: [
    {
      num: '7.14', kind: 'Theorem', name: 'Small-gain theorem',
      deps: ['ctrl-7.4'], see: ['ctrl-1.5', 'ctrl-3.13', 'sig-6.10', 'sig-5.9'], tags: ['robustness', 'input–output gain', 'all-pass'],
      credit: 'Usually credited to G. Zames, 1966 (not read); read here in the version of M. Y. Wu and C. A. Desoer, 1969',
      refs: [`Åström–Murray §10.5 ${OPEN}`, 'Wu & Desoer 1969, NASA-CR-105420, Theorem 1 (discrete time)', 'Doyle, Francis & Tannenbaum 1990, Feedback Control Theory, §4.2', 'Megretski 2006, MIT 6.241, Lecture 13'],
      links: { 'Åström & Murray': FBS, 'Wu & Desoer': 'https://ntrs.nasa.gov/api/citations/19690026528/downloads/19690026528.pdf', 'Doyle, Francis & Tannenbaum': 'https://www.control.utoronto.ca/people/profs/francis/dft.pdf', Megretski: 'https://web.mit.edu/6.241/ameg_www_fall2006/www/images/L06smallgain.pdf' },
      statement: String.raw`Measure a signal by its energy up to time $T$: $\norm{e}_T^2=\int_0^T e^2\,dt$. A system $H$ has **gain** at most $\gamma$ if $\norm{He}_T\le\gamma\norm{e}_T$ for every input and every $T$. Close two systems, linear or not, in a loop:
$$e=u-\Delta\,(P e).$$
Suppose the loop has a solution $e$ with finite energy up to every $T$. Let $P$ have gain at most $\gamma_1$ and $\Delta$ gain at most $\gamma_2$. If $\gamma_1\gamma_2<1$, then
$$\norm{e}_T\le\frac{\norm{u}_T}{1-\gamma_1\gamma_2}\quad\text{for all }T.$$
For a stable linear system the gain is the peak of $|P(i\omega)|$.

**Converse, over a whole class.** Let $P$ be linear, stable and strictly proper with peak $\gamma_1>0$. For every size $\delta\ge1/\gamma_1$ some stable linear block of gain at most $\delta$ makes the loop unstable. For **one** given loop there is no converse: a product above 1 proves nothing.`,
      idea: String.raw`Go once round the loop. The signal that comes back has at most $\gamma_1\gamma_2$ times the size of the signal that left:
$$\norm{e}_T\le\norm{u}_T+\gamma_1\gamma_2\norm{e}_T.$$
Take the last term to the left. This is allowed because $\norm{e}_T$ is finite, which is why the existence of a solution must be assumed. Phase was never used, nor linearity.
For linear loops the Nyquist criterion (7.4) shows the same thing: if $|L(i\omega)|<1$ everywhere, the curve stays inside the unit circle and cannot go round $-1$.

**Building the worst block.** Choose a frequency $\omega_0$. Phase can be turned without changing size by the stable **all-pass** block $\pm(a-s)/(a+s)$: its size is 1 at every frequency and its angle at $\omega_0$ is $-2\arctan(\omega_0/a)$, plus $180^\circ$ for the minus sign. Some choice of sign and $a$ turns $P(i\omega_0)$ onto the negative real axis (at an extreme angle a plain $\pm1$ does it). Scale the block by $1/|P(i\omega_0)|$ and the curve passes through $-1$: the closed loop has roots at $\pm i\omega_0$. The cheapest place to strike is the peak.`,
      caption: String.raw`**Scramble the phase:** each of 200 blocks changes the phase of $P$ in its own way and leaves its size alone. The histogram shows at which gain product each loop first fails, the last picture how its rightmost root climbs towards 0. Raise the product: no bar stands left of 1 and no line crosses 0 before 1. Then pick “three lags”: the plain loop holds out to 8, but blocks that reverse the sign fail at 1.

**Build the worst block:** strike at $\omega_0=1$ with 100% of the size needed there. The curve meets $-1$ and two roots reach the axis. Move $\omega_0$ away from the peak: the block must be larger. “Strike at the peak” finds the smallest size, $1/\gamma_1$.

**Signals, not only lines:** a delay, a switching sign or a plain gain 1 closes the loop round a light swing. Below a product of 1 the blue curve stays under the green limit, mostly far below. Above 1 the limit is gone; the delay lets the swing grow already at 1.2, the plain gain does not.`,
      scope: String.raw`**Limits.** The theorem does not show that the loop has a solution, and a product of exactly 1 is not enough: Megretski gives a well-posed loop with both gains 1 whose closed-loop gain is infinite. Wu and Desoer prove their version for discrete time; the continuous form is in Åström and Murray and in Megretski.

**Caution.** For $2.4/(s+1)^3$ unity feedback fails only at a peak of 8. Ignoring the phase costs much when it is known, and nothing when it is unknown.

**The pictures** are computed and prove nothing; the inequality does. A scramble is one stable all-pass system with one to five poles, a random sign and a fixed seed. The spread of the histogram depends on that choice, its left edge at 1 does not. The sign block is $-|y|$ times the sign of the velocity of the swing; its gain is 1.

**Conventions.** Negative feedback, critical point $-1$. $P$ and all blocks are stable, so no turn around $-1$ is allowed.`,
      viz: smallGainViz,
    },
    {
      num: '7.15', kind: 'Method', name: 'Describing functions and limit-cycle prediction',
      deps: ['ctrl-7.4', 'ctrl-3.11', 'ctrl-2.12'], see: ['ctrl-5.6', 'ctrl-3.12', 'sig-4.12'], tags: ['limit cycle', 'relay', 'harmonic balance', 'approximation'],
      credit: 'No single inventor. Goldfarb, Tustin (1947), Kochenburger (1950), Dutilh and Oppelt are usually named; known here only second-hand, none of their papers was read',
      refs: ['Franklin–Powell §9.4 (syllabus guide; not read for this page)', `Åström–Murray §10.5 ${OPEN}`, 'KTH EL2620 Nonlinear Control 2010, Lecture 6', 'Johansson, Rantzer & Åström 1999, Automatica 35, 539–552', 'Engelberg 2002, IEEE Trans. Automatic Control (abstract only)'],
      links: { 'Åström & Murray': FBS, 'KTH lecture': 'https://kth.se/social/upload/4fd0a7d6f276547736000002/lec06.pdf', 'Johansson and others': 'https://people.kth.se/~kallej/papers/relay_automatica99.pdf', Engelberg: 'https://doi.org/10.1109/tac.2002.804473' },
      statement: String.raw`A linear part $G(s)$ is closed through an odd nonlinear block: $u=-\varphi(y)$. Suppose $y$ is nearly a sine of amplitude $a$. Then only the first harmonic of $\varphi(y)$ matters, and the block acts like the gain $N(a)$, its **describing function**. A steady swing needs $1+N(a)\,G(i\omega)=0$, that is
$$G(i\omega)=-\frac1{N(a)}.$$
Draw both sides in one plane. A crossing **predicts** a limit cycle: its place on one curve gives the amplitude, on the other the frequency. For a relay that puts out $\pm1$ and switches at $\pm c$,
$$\begin{aligned}-\frac1{N(a)}&=-\frac\pi4\sqrt{a^2-c^2}\\&\quad-i\,\frac{\pi c}4,\quad a>c,\end{aligned}$$
and for a block of slope 1 that saturates at $\pm1$, with $a\ge1$,
$$\begin{aligned}N(a)=\frac2\pi\Bigl[&\arcsin\frac1a\\&+\frac1a\sqrt{1-\frac1{a^2}}\Bigr].\end{aligned}$$
For a dead zone of half-width 1 it is 1 minus that. This is an approximation, **not a theorem**: a crossing neither proves a cycle, nor does a missing crossing exclude one.`,
      idea: String.raw`A square wave of height 1 has a first harmonic of $4/\pi$. So the relay sends $4/\pi$ into $G$, whatever the size of $y$: its gain $N=4/(\pi a)$ falls as the swing grows. The other harmonics are thrown away. That is fair if $G$ lets little of them through, so the readout shows how much of the third survives.

**Which cycles last?** If a slightly larger swing makes $-1/N(a)$ leave the part of the plane that $G$ encircles, the loop with that gain is stable and the swing shrinks back. Saturation gives such a cycle. For a dead zone the direction is opposite: the cycle is a watershed.

**The exact test for a relay.** Between two switches the loop is linear and driven by a constant. Let $\dot x=Ax+Bu$, $y=Cx$, and let the relay switch every $h$ seconds. After half a period the state must be its own mirror image, which gives (without hysteresis)
$$\begin{aligned}&C\,(e^{Ah}+I)^{-1}\\&\quad\cdot(e^{Ah}-I)A^{-1}B=0.\end{aligned}$$
Each root $h>0$ is only a candidate: $y$ must also keep one sign during the half-period.`,
      caption: String.raw`**Relay:** compare the gold sine with the green run. For $3/(s+1)^3$ they nearly coincide. Choose $(1-s)/((s+1)(s+2))$, which lets high frequencies through: the prediction is 25% too fast. Hysteresis moves the purple line down and slows the cycle.

**Saturation and dead zone:** with $K=12$ saturation settles on a swing near the gold lines, whatever the start. Lower $K$ below 8: the crossing goes and the swing dies. Now the dead zone, again with $K=12$: start with 3, then with 5. The gold lines mark roughly where the fate turns.

**A cycle that is not there:** at $z=9.2$ the method predicts two cycles. The exact equation has none, and the run comes to rest. Raise $z$ to 10: now both exist, and the run settles on the larger one. The green branch begins only at about 9.4, the orange one at 9.0.`,
      scope: String.raw`**What can fail.** A KTH lecture lists three failures: a predicted cycle that does not exist, a cycle not predicted, a wrong amplitude or frequency. The third view shows the first kind; the loop with $z=10$ is in the lecture, $z=9.2$ was computed here. Engelberg’s abstract reports such false predictions too. The missing root rules out only symmetric cycles with two switches a period, and a few runs do not cover all starts. In a loop of Johansson, Rantzer and Åström with a slow and a fast stable cycle the method is right.

**How it is computed.** Relay switches are found to rounding error: with fixed steps the loop at $z=9.4$, which dies out only after minutes, seemed to swing for ever. When $y$ reaches 0 and both signs of the relay push back, $y$ stays at 0 (sliding) and the run ends. The other blocks use steps of 0.01 s. No loop is measured.

**In use.** Relay tuning (5.6) reads a critical gain from $4/(\pi a)$. For a first-order lag with a delay of $L$ time constants this is 18% too low at $L=0.1$ and 22% too high at $L=10$, if $a$ is the peak value.

**History.** Åström and Hägglund (1984) cite Hamel (1949) and Tsypkin (1958) for conditions on relay oscillations; not read here.

**Conventions.** Negative feedback; the curve $-1/N(a)$ replaces the critical point $-1$.`,
      viz: describingViz,
    },
    {
      num: '7.16', kind: 'Theorem', name: 'Circle criterion',
      deps: ['ctrl-7.14', 'ctrl-3.6', 'ctrl-7.4'], see: ['ctrl-3.12', 'ctrl-2.12', 'ctrl-7.15'], tags: ['absolute stability', 'sector', 'time-varying', 'Kalman conjecture'],
      credit: 'Shared: Rozenvasser, Bongiorno, Narendra & Goldwyn, Kudrewicz, Sandberg and Zames, early 1960s (after Narendra & Taylor, 1973)',
      refs: ['Franklin–Powell §9.5 (syllabus guide; not read for this page)', 'Sandberg 1964, Bell Syst. Tech. J. 43, 1601–1608', 'Narendra & Taylor 1973, Frequency Domain Criteria for Absolute Stability, pp. 98, 125, 155–157', 'Kuznetsov and others 2018, IFAC-PapersOnLine 51-33, 138–143', 'Guiver & Logemann 2022, Math. Control Signals Syst. (introduction)'],
      links: { Sandberg: 'https://archive.org/details/bstj43-4-1601', 'Narendra & Taylor': 'https://www.ece.unb.ca/jtaylor/Publications/Frequency_Domain_Criteria_for_Absolute_Stability-ocr.pdf', 'Kuznetsov and others': 'https://jyx.jyu.fi/bitstreams/d22d9b3f-d167-4acf-bf69-c1f3ece0cb0a/download', 'Guiver & Logemann': 'https://link.springer.com/article/10.1007/s00498-022-00324-3' },
      statement: String.raw`Close a linear part $G$ through a block that may bend and may change with time: $u=-\psi(y,t)$. All that is known is a **sector**: $\psi(0,t)=0$ and
$$\alpha\le\frac{\psi(y,t)}y\le\beta\quad(y\ne0),$$
with $\beta>0$.
Let $G$ be stable (its impulse response is absolutely integrable), and let the loop have solutions with finite energy on every finite time. Let $D$ be the disc whose diameter is the piece from $-1/\alpha$ to $-1/\beta$ of the real axis. The loop is stable (a push of finite energy gives a response of finite energy) if
(a) $\alpha>0$, and the curve $G(i\omega)$ stays away from $D$ and does not go round it;
(b) $\alpha=0$, and $\Re G(i\omega)>-1/\beta$ with some room to spare;
(c) $\alpha<0$, and the curve stays strictly **inside** $D$.
If $G$ has $P$ poles in the right half-plane, only $\alpha>0$ can work: the curve must miss $D$ and go round it $P$ times **anticlockwise**. The condition is **sufficient, not necessary**.`,
      idea: String.raw`It is the small-gain theorem (7.14) after a shift. Write $\psi(y,t)=my+\rho(y,t)$ with the middle slope $m=(\alpha+\beta)/2$. The rest $\rho$ has gain at most $r=(\beta-\alpha)/2$. Take $my$ into the linear part, which becomes $G/(1+mG)$. If this is stable, small gain asks for
$$r\,\Bigl|\frac{G}{1+mG}\Bigr|<1$$
with some room at all frequencies. Squared and sorted, that is
$$1+(\alpha+\beta)\Re G+\alpha\beta|G|^2>0,$$
the outside of $D$ for $\alpha\beta>0$, a half-plane for $\alpha=0$, the inside for $\alpha\beta<0$. And $G/(1+mG)$ is stable when the curve goes round $-1/m$, a point of the forbidden region, the right number of times (7.4). For $m=0$ there is no such point: $G$ itself is stable.
So a **region** replaces the critical point. Every constant gain $k\ne0$ in the sector has its point $-1/k$ there: in $D$ for $\alpha>0$, at or left of $-1/\beta$ for $\alpha=0$, outside $D$ or on its edge for $\alpha<0$.
Phase is lost when $\rho$ is reduced to a gain. That is where the caution comes from, and also the strength: nothing was said about how fast $\psi$ changes.`,
      caption: String.raw`**Sector and disc:** raise $\beta$. For $1/(s+1)^3$ with $\alpha=0$ the certificate ends at 4, while constant gains are safe up to 8. Lower $\alpha$ below 0: the forbidden region turns inside out. Take the unstable $1/(s-1)$ and a sector from 1.5 to 4: the curve must go round the disc. There the criterion is as good as possible: it fails only when $\alpha$ comes down to 1.

**How much is given away:** the map shows a gain that jumps between 0 and $k$. At $k=6$ press “switch as badly as possible” and read the growth per round. Lower $k$ until the red loop is gone, at about 5.8.

**Why testing lines is not enough:** every straight line in this sector gives a stable loop. Yet the first picture shows a swing that does not die. Start at 1, at 0.5 and at 0.1 of the published state: the loop goes on swinging with peak 3.28, or with peak 0.93, or it dies out.`,
      scope: String.raw`**Certified against true.** For $1/(s+1)^3$ and $\alpha=0$ the criterion gives $k<4$. Constant gains are stable for $k<8$, and Popov’s criterion gives 8 for blocks that do not change with time. With time variation 8 is wrong: jumping between 0 and 6 (1.16 s and 1.37 s) multiplies the state by about 1.029 per round. This pattern succeeds from about 5.80; between 4 and 5.80 no other was tried, so the case stays open here.

**“Not certified” is not “unstable”,** and runs of a few random blocks prove nothing. But for $\alpha>0$, if the curve meets the diameter of the disc on the real axis, some constant gain in the sector makes the loop unstable (Sandberg).

**Kalman’s conjecture (1957):** if the slope of $\psi$ stays in an interval all of whose constant gains are stable, the loop is stable. By Kuznetsov and coauthors it holds up to three states and fails from four on. The third view takes their linear part with $b=0.03$ and our curve $\tanh(20y)$, slopes 0 to 20: numerical evidence (step 0.01 s), not a proof. The cycle with peak 0.93 turned up in our own runs. Both peaks stay with a step four times finer.

**Limits.** Sandberg’s theorem covers stable $G$ and energy, not every kind of stability; the version for unstable $G$ is in Narendra and Taylor. A distance to the disc below 0.0001 counts as touching. Popov and Kalman were not read in the original.

**Conventions.** Negative feedback, $\omega$ from $-\infty$ to $\infty$, clockwise turns counted positive; an unstable $G$ needs $-P$ turns.`,
      viz: circleViz,
    },
    {
      num: '7.17', kind: 'Paper', name: 'Regeneration Theory',
      paper: { authors: 'H. Nyquist', year: 1932, title: 'Regeneration Theory', venue: 'Bell System Technical Journal 11 (1): 126–147', doi: '10.1002/j.1538-7305.1932.tb02344.x' },
      credit: 'H. Nyquist, 1932; tested by E. Peterson, J. G. Kreer and L. A. Ware, 1934',
      introduces: ['ctrl-7.3', 'ctrl-7.4'], deps: ['ctrl-7.1', 'top-9.5'], see: ['ctrl-6.12', 'ctrl-1.12', 'ctrl-1.9', 'rca-10.43'], tags: ['feedback amplifier', 'conditional stability', 'encirclement', 'history'],
      refs: ['Nyquist 1932', 'Peterson, Kreer & Ware 1934, Regeneration Theory and Experiment, Bell Syst. Tech. J. 13, 680–700'],
      links: { 'the paper': NYQUIST, 'the test of 1934': TESTS },
      statement: String.raw`An amplifier of gain $A$ feeds part of its output back through a network $J$. A wave that goes once round the loop is multiplied by $AJ(i\omega)$. When does a disturbance die out? Nyquist’s answer:

**Rule.** Plot $AJ(i\omega)$ for all frequencies, with its mirror image for negative ones. If the point 1 lies completely outside this curve, the system is stable; if not, it is unstable. In doubt, draw a line from 1 to the curve and follow the curve once: outside means that the line has made no net turn.

The number of turns equals the number of roots of $1-AJ=0$ with positive real part.

What is assumed: the loop is linear, the impulse response of the network is zero before time 0, of bounded variation and absolutely integrable (so **the open loop is stable**), and $AJ$ falls to zero at high frequency.

Nyquist closes the loop without a reversal, so the critical point is $+1$. In the rest of this chapter $L=-AJ$ and the point is $-1$. Unstable open loops, with $Z=N+P$, came later.`,
      idea: String.raw`**The puzzle.** Add up the round trips of a steady wave: $1+AJ+(AJ)^2+\dots$ This sum runs away as soon as $|AJ|>1$. Yet amplifiers with $AJ$ negative and about 100 in size were known to be quiet. Taking the formula $1/(1-AJ)$ instead is no way out: for $AJ$ positive and above 1 it gives a finite answer where the amplifier sings.

**The answer.** A wave that has gone on for ever hides the building-up. Let the disturbance begin at time 0. After $n$ round trips it is
$$f_n(t)=\frac1{2\pi i}\int F\,(AJ)^n e^{zt}\,dz ,$$
where $F$ belongs to the first disturbance. For each fixed $t$ the sum of all $f_n$ converges, however large $AJ$ is. The sum is an integral of $F/(1-AJ)$ along a path round the right half-plane. Cauchy’s theorem, which Nyquist takes from Osgood’s textbook, leaves one term $e^{z_jt}$ for each root $z_j$ of $1-AJ=0$ enclosed there. The function $AJ$ carries the path to the plotted curve, so the roots can be counted as turns around 1.

**A surprise.** The curve may cross the real axis beyond 1 and still leave 1 outside. Then more gain can stop the singing, and less can start it.

**What became of it.** With the point moved to $-1$ and unstable open loops allowed, this is the criterion of 7.4. How near the curve comes to the point gives the margins of 7.6 and 7.7.`,
      caption: String.raw`**The amplifier of 1934:** the attenuator moves the gold point. Go from 0 to 70 dB: the amplifier sings, falls silent, sings again and falls silent. In region B the loop gain is above 1 at angle 0, twice, and yet all is quiet. Slide the orange dot along the curve and see the line wind and unwind on the right.

**Nyquist’s examples:** in example 4 the gain may be as large as you like. Example 6 also has a reversal, but fails above $B/a=\sqrt2$. In example 8 with $A=3$ the point lies outside; add a little stray capacity and it lies inside.

**Round trip by round trip:** with reversal and $B/a=8$, add trips one at a time. The steady sum explodes. The sum of waves with a beginning follows the true answer for longer and longer before it leaves it, as the grey curves show. Without reversal the same happens, but the true answer itself grows.`,
      scope: String.raw`**What is measured.** Peterson, Kreer and Ware tested the rule on a three-stage amplifier that E. L. Norton and E. E. Aldrich had designed to have such a loop. It sang in regions A and C and not in B and D. They report limits that agreed with the prediction within one decibel, but print no table. We read the curve from their Fig. 10, with an error of 1 to 2 dB, above 60 dB up to 3 dB more; our limits are about 19, 29 and 60 dB. The dashed ends were completed by hand in the paper.

**How it is drawn.** Distance from the centre is the gain in decibels, cut off below 0 dB. As in the figure the curve runs anticlockwise and closes for positive frequencies alone: one turn there, and the mirror image adds another for the second root of the pair.

**Not proved here.** The idea above is a sketch. In example 8 without stray capacity $AJ$ does not go to 0 and the proof does not apply. That ideal circuit is unstable for $1<A<2$ and stable for $A=3$, with its root at $-2$. A small stray capacity (here a factor $1/(1+0.02\,i\omega)$) makes it unstable for all $A>1$.

**Conventions.** Nyquist counts a point 1 on the curve as unstable. The responses are his formulas, with the first disturbance equal to $AJ$; the third view applies his argument to examples 1 and 2 with our numbers.`,
      viz: nyquistViz,
    },
    {
      num: '7.18', kind: 'Paper', name: 'Attenuation and Phase in Feedback Amplifier Design',
      paper: { authors: 'H. W. Bode', year: 1940, title: 'Relations Between Attenuation and Phase in Feedback Amplifier Design', venue: 'Bell System Technical Journal 19 (3): 421–454', doi: '10.1002/j.1538-7305.1940.tb00839.x' },
      credit: 'H. W. Bode, 1940',
      introduces: ['ctrl-7.2', 'ctrl-7.6', 'ctrl-7.10', 'sig-6.11'], deps: ['ctrl-7.4', 'sig-9.7'], see: ['sig-6.10', 'sig-6.7', 'ctrl-1.7'], tags: ['loop shaping', 'minimum phase', 'feedback amplifier', 'design limits'],
      refs: ['Bode 1940'],
      links: { 'the paper': BODE },
      statement: String.raw`Feedback must be large inside a band and must end outside it. How fast may the loop gain fall? Bode shows that gain and phase cannot be chosen apart. For a **minimum-phase** network with loss $A$ (in nepers) and phase lag $B$ (in radians), and $u=\ln(f/f_c)$,
$$\begin{aligned}&B(f_c)=\\&\ \frac1\pi\int_{-\infty}^{\infty}\frac{dA}{du}\ln\coth\frac{|u|}2\,du.\end{aligned}$$
A loss that rises at $6k$ dB per octave everywhere gives a lag of $k\cdot90^\circ$. The best shape he offers is the **ideal cutoff**, flat up to $f_0$ and then, for $f>f_0$,
$$\begin{aligned}A&=A_0+k\ln\Bigl(\tfrac f{f_0}+\sqrt{\tfrac{f^2}{f_0^2}-1}\Bigr),\\ B&=k\,\frac\pi2.\end{aligned}$$
A phase margin of $m$ degrees asks for $k=2(1-m/180)$: 12 dB per octave leaves none, 9 dB per octave leaves $45^\circ$.
The price: roughly one octave of cutoff for each 10 dB of feedback, and in practice about one octave more.`,
      idea: String.raw`The weight $\ln\coth(|u|/2)$ is high near $u=0$: the lag at a frequency comes mostly from the slope nearby, but not only. Bode builds curves from pieces that are flat and then fall. One corner of slope change $k$ at $f_1$ adds to the lag, for $f\le f_1$,
$$\frac{2k}\pi\sum_{n\ \text{odd}}\frac{(f/f_1)^n}{n^2},$$
which is $45^\circ\cdot k$ at the corner itself. Beyond it the lag tends to $90^\circ\cdot k$, as a mirror image. Adding corners gives the phase of any broken line. The first view does this, so no curve there is drawn by hand.

**Why the gain cannot just drop.** A steep fall anywhere above the band already adds lag inside it. A lag of $180^\circ$ while the gain is still above 1 lets the curve go round $-1$, unless it comes back in time.

**Why the ideal curve is rounded.** With a straight line the lag creeps up to its limit slowly, so margin is left unused near the band. The ideal curve uses all of it at once and gains $6k$ dB, one octave, over the straight line.

**Hardware.** Far out, stray capacities fix a slope of $6n$ dB per octave through gain 1 at $f_a$. Bode keeps the gain flat for a while just below 1 to make room for that slope.

**What became of it.** The relation is lesson 7.10; keeping lag in hand where the gain passes 1 is the phase margin of 7.6.`,
      caption: String.raw`**Shape the cutoff yourself:** drag a corner, or choose one and set its level. Begin with 30 dB of feedback. “12 dB per octave” is quick but leaves only $7^\circ$. “6 dB per octave” would be safe by itself, but it is so slow that it runs into the steep end: $1^\circ$ is left. “9 dB per octave” keeps $33^\circ$. The third picture sets your cutoff beside Bode’s curve and the buttons: up and left is better. A level piece just below gain 1 helps. “Dive, wait, dive” passes a lag of 180° with the gain above 1 and is stable all the same; with 15 dB less gain it would sing.

**Bode’s ideal cutoff:** ask for a margin and see the slope it allows. The loop curve keeps its angle all the way in past gain 1. More feedback costs octaves.

**With a real amplifier behind it:** load Bode’s two designs. The hardware could give 43 or 48 dB; after the margins about 29 and 28 dB are left. Then ask for less margin and win some of it back.`,
      scope: String.raw`**Where the relation holds.** Only for minimum-phase networks; all-pass sections and transmission lines have more lag. Bode singles out an older paper by Y. W. Lee, 1932 (not read here).

**Not a strict best.** The ideal cutoff keeps one margin at every frequency above the band. A level piece just below gain 1 can do a little better at the crossing, and conditionally stable loops can carry more feedback. Bode leaves those out of his design rules.

**The hardware formula.** With $a_m=40\log_{10}(4f_a/(nf_0))$ dB, a gain margin of $x$ dB and a phase margin of $y\cdot180^\circ$, the feedback left is
$$\begin{aligned}a_m&-(a_m+17.4)\,y\\&-\tfrac{n-2}n\,x-\tfrac2n\,xy .\end{aligned}$$
It is approximate. For his Fig. 16 it gives 28.9 dB (he prints 29), for the amplifier 27.9 dB (about 28); the curve built here gives 29.1 and 28.3 dB.

**The amplifier,** a three-stage repeater for coaxial cable, 60 to 2,000 kc, was built with about 28 dB of feedback as designed. It began to sing at about 40 dB, reached by changing one coupling. That also cost phase margin, so it is no test of the 15 dB gain margin.

**Practice.** For 30 dB and a margin of $30^\circ$ the ideal curve takes 2.0 octaves, the straight line 3.0; Bode’s practical count is at least four.

**Conventions.** Loop gain here is $-\mu\beta$, so the critical point is $-1$, as in Bode’s turned diagram. The loops are stable before closing, so no net turn around $-1$ is allowed. Turns are counted where the lag passes an odd multiple of $180^\circ$ with the gain above 1; a lead of $180^\circ$, which a steeply rising gain forces, is as bad as a lag.`,
      viz: bodeViz,
    },
  ],
};
