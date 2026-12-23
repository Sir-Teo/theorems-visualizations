// Control Theory, chapter 7: 7.1–7.5. Views in ch07.viz.js, models in ch07a.model.shared.js, moth data in ch07.data.shared.js.
// Signs in the whole chapter: negative feedback, critical point −1, clockwise turns positive, Z = N + P, indentation to the right.
import { loopResponseViz, bodeViz, nyquistPlotViz, criterionViz, indentationViz } from './ch07.viz.js';

const AM = 'https://www.cds.caltech.edu/~murray/books/AM08/pdf/fbs-public_24Jul2020.pdf', DFT = 'http://www.control.utoronto.ca/people/profs/francis/dft.pdf';
const BSTJ = (y, m, d) => `https://archive.org/download/sim_att-technical-journal_${y}-${m}_${d}/sim_att-technical-journal_${y}-${m}_${d}_djvu.txt`;
const NY32 = BSTJ('1932', '01', '11_1'), BL34 = BSTJ('1934', '01', '13_1'), PKW34 = BSTJ('1934', '10', '13_4'), BO40 = BSTJ('1940', '07', '19_3');
const FP = (q) => `Franklin–Powell §${q} (syllabus guide; not read for this page)`;

export default {
  collection: 'ctrl', chapter: 7,
  title: 'Frequency response: Bode and Nyquist',
  summary: String.raw`Send a sine round a cut loop and note how large and how late it comes back. Done at every frequency, this gives a curve $L(i\omega)$ that can be measured without a model and that handles delays exactly. The chapter draws it as a Bode plot, a Nyquist plot and a Nichols chart. Nyquist’s criterion counts the turns of the curve round the point −1 and so tells whether the closed loop will be stable, if one also knows how many unstable poles the open loop has. The distance from −1 says how much extra gain, lag or model error the loop can bear, and how strongly it will ring. Bode’s relation between gain and phase, and the lag of a delay, show what no controller gets for free. The small-gain theorem and the circle criterion carry the idea over to uncertain and nonlinear parts, and describing functions give an estimate of their oscillations. Two papers end the chapter: Nyquist’s of 1932 and Bode’s of 1940.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Loop frequency response',
      deps: ['sig-6.1', 'ctrl-1.5'], see: ['ctrl-1.6', 'ctrl-1.4'], tags: ['frequency response', 'measurement', 'transient', 'system identification'],
      credit: 'Nyquist, 1932 (the rule for measuring); Peterson, Kreer and Ware, 1934 (measured loops)',
      refs: ['Åström–Murray §10.1', 'Nyquist 1932, Regeneration Theory, p. 147 (read in OCR text)', 'Peterson, Kreer & Ware 1934, Regeneration Theory and Experiment, pp. 682–693 (read in OCR text)', 'Clarke, Burken, Bosworth & Bauer 1994, NASA TM-4598, pp. 12-5 to 12-6', 'Stöckl, Kihlström, Chandler & Sponberg, hawkmoth data set, doi 10.5061/dryad.94kt2 (CC0)', 'Stöckl et al. 2017, Phil. Trans. R. Soc. B, doi 10.1098/rstb.2016.0078'],
      links: { textbook: AM, 'Nyquist 1932': NY32, 'measured loops 1934': PKW34, 'X-29 aircraft': 'https://ntrs.nasa.gov/api/citations/19940029878/downloads/19940029878.pdf', 'moth data': 'https://zenodo.org/records/4945156', 'moth paper': 'https://kops.uni-konstanz.de/server/api/core/bitstreams/ff9b9218-636d-4cd5-b95e-cee5f7b9ec97/content' },
      statement: String.raw`Cut a loop with negative feedback at one place and send $x=\sin\omega t$ into the open end. If the cut loop is linear and stable, the signal $z$ that comes back settles to a sine of the same frequency:
$$z\to-\abs{L(i\omega)}\,\sin(\omega t+\varphi),$$
with $\varphi=\arg L(i\omega)$. The **loop frequency response** is the complex number
$$L(i\omega)=\abs{L}\,e^{i\varphi}$$
as a function of $\omega$. Its size is the gain once round the loop, its angle the shift. The minus sign belongs to the comparator, which lies inside the loop and is not part of $L$ (1.5). So if $L(i\omega_0)=-1$, the signal that returns equals the signal sent in.
For an unstable cut loop, $L(i\omega)$ is still defined as the value of the transfer function at $s=i\omega$. But it can no longer be read off in this way.`,
      idea: String.raw`For a stable linear system from rest, the answer to a sine is a sine plus **transient** terms $e^{pt}$, one for each pole $p$ of the cut loop. They die out when all $p$ have negative real parts, and the slowest one sets the waiting time. Whoever reads too early measures the transient too.
If the plant is unstable, a term grows and the reading is worthless. Then leave the loop closed and add a test signal $r$. With $x$ just behind the point of injection, $y$ the signal that comes back, and noise $v$ in the loop,
$$x=\frac{r-v}{1+L},\quad y=\frac{Lr+v}{1+L}.$$
Without noise $y/x=L$. With noise alone $y/x=-1$, whatever $L$ is: this is only the feedback path read backwards. In between, the ratio of the spectra of $y$ and $x$ ends up at
$$\frac{L-\varrho}{1+\varrho},$$
where $\varrho$ is the power of $v$ divided by that of $r$. The noise has nothing to do with $r$, so averaging the products with $r$ removes it, and their ratio tends to $L$.
In a loop with unity feedback the measured response from reference to output is $H=L/(1+L)$, and so $L=H/(1-H)$.`,
      caption: String.raw`**Cut the loop:** the reading starts after 3 s and misses. Lengthen the wait until the gold dot sits on the blue curve. The purple dots are readings at twelve set frequencies after the same wait. At high frequencies $L$ is small, so the same transient spoils the reading more. Then take the lightly damped loop: its transient shrinks by a factor of $e$ only every 13.3 s. With the unstable plant no waiting helps.
**Measure with the loop closed:** this is the same unstable plant. Average more records. The green estimate closes in on $L$, the pink one settles at a wrong value. Raise the noise and the wrong value moves towards −1. Set the noise to 0 and both are right.
**A moth follows a flower:** the small numbers beside the curves are frequencies in Hz. Go to low frequencies. The moth follows so well that $H$ is close to 1, and small differences between animals make $\abs L$ very uncertain. Near 2 Hz the reading is much firmer. Compare the species.`,
      scope: String.raw`**The first two pictures are computed.** The loops are $3/(s+1)^3$, $0.25/(s^2+0.15s+1)$ and $(s+2)/(s^2-1)$. The cut loop is run step by step from rest, and a sine is fitted to one period; the blue curve comes from the formula. In the closed loop each record is a random complex amplitude for $r$ and for $v$. They are independent, and each record is taken after the transient. A real measurement also needs records long enough to separate the frequencies.
**A cut can change the loop.** In 1934 Peterson, Kreer and Ware closed both ends of the cut with the impedances that were there before, so that the opened amplifier behaved like the working one. They describe a precise null method, and an oscillograph that covered a much narrower band, 0.5 to 30 kHz, in a few minutes; an accuracy of about 5% was asked of it. For the same measurements the null method took three to six hours.
**The loop of an aircraft.** The X-29 was unstable without its controller, so its loops were never opened. Sweeps were added in flight and $L$ was formed from the spectra on both sides of the injection. The formula printed in the report is of the kind that noise pulls towards −1; how large that effect was there, we do not know. At one low, transonic flight condition the margins came out below the required minimum, and the loop gain was reduced.
**The moths.** Hawkmoths drank from an artificial flower that moved as a sum of 20 sines. The published values are $H$, from flower to moth, for 0.2 to 13.7 Hz. **$L$ is derived here,** not published. It assumes unity feedback, that is, a moth that reacts only to the distance between itself and the flower, and a linear response; the authors report tests of linearity. We average $H$ over the animals first. The 95% ranges come from 400 random draws of the animals with replacement; with 3 to 15 animals they are rough. In the published workbook for *Deilephila* at 15 lux, records 10 and 14 are identical at all 18 frequencies. We use the repeated record once, which leaves 13. In a few other records the values at 0.2 and 0.3 Hz are equal; we kept them. “Brightest” means 3000 lux for *Macroglossum* and 300 lux for the other two. The authors’ tracking error is the length $\abs{1-H}$, for unity feedback the same as $1/\abs{1+L}$ (1.6).`,
      viz: loopResponseViz,
    },
    {
      num: '7.2', kind: 'Method', name: 'Bode plots of loop transfer functions',
      deps: ['sig-6.7', 'ctrl-7.1'], see: ['sig-6.11', 'ctrl-2.10', 'ctrl-6.10'], tags: ['bode plot', 'asymptotes', 'corner frequency', 'time delay'],
      refs: ['Åström–Murray §9.6', FP('6.1')],
      links: { textbook: AM },
      statement: String.raw`Write the loop as a product of simple factors $L=L_1L_2\cdots$. On a **Bode plot**, with frequency on a logarithmic axis, gain in decibels ($20\log_{10}\abs L$) and phase in degrees, the curves of the factors **add**. Each factor has straight lines that it approaches:
- an integrator $1/s$: gain −20 dB per decade through 0 dB at 1 rad/s, phase −90°, both exact;
- a lag $a/(s+a)$: flat up to the **corner** $\omega=a$, then −20 dB per decade; phase from 0 at $a/10$ to −90° at $10a$;
- a zero $(s+b)/b$: the same upside down;
- a swinging pair with corner $\omega_0$: −40 dB per decade and −180° beyond the corner.
A delay $e^{-\tau s}$ has gain exactly 1 and the phase
$$-\omega\tau\cdot\frac{180^\circ}{\pi},$$
which has no straight line on this axis.`,
      idea: String.raw`Sizes of complex numbers multiply and angles add; the logarithm turns the first into a sum too. Far below its corner, $a/(i\omega+a)$ is nearly 1. Far above, it is nearly $a/(i\omega)$: an integrator. The two lines are these two limits, joined at $\omega=a$. There the exact value is $1/(1+i)$, so the curve lies $10\log_{10}2=3.01$ dB below the lines.
The phase line over two decades is a convention that suits the middle well; other books draw it otherwise. This one is exact at the corner and wrong by at most 5.7°, at $a/10$ and $10a$.
For the swinging pair
$$\frac{\omega_0^2}{s^2+2\zeta\omega_0s+\omega_0^2}$$
the value at the corner is $1/(2i\zeta)$. The curve then lies $-20\log_{10}(2\zeta)$ dB above the lines, which has no bound as $\zeta\to0$.
Replace a zero at $-b$ by one at $+b$, and $\abs{i\omega-b}=\abs{i\omega+b}$: the gain does not change at any frequency, but the angle does.`,
      caption: String.raw`**Build a loop:** on the left stand the lines of the single factors, on the right their sum and the exact loop. Move one corner: on the left only that factor changes. Where lines lie on each other, the narrow one is drawn on the wide one. Raise the delay: the gain stays where it is while the phase bends down ever faster, soon beyond the chart. Then load the model of the pupil, three equal lags and a delay. Its phase reaches −180° at 7.55 rad/s with a gain of 0.107, so the gain would have to grow about 9.4 times before $L$ comes to −1.
**Lines against the curve:** take one lag and mark its corner, then one tenth of it. Take the swinging pair and lower ζ: the lines do not change, the peak does. At ζ = 0.5 the curve meets the lines exactly at the corner. The microscope drive has three such pairs of poles, which make peaks, and two pairs of zeros, which make dips.
**Same gain, other phase:** mirror the zero, mirror the slow pole, or add a delay. The two gain curves lie on each other in all three cases, but the output does not behave alike.`,
      scope: String.raw`**The gain alone does not fix the phase.** For a loop built from the factors above, the gain curve determines the phase, up to the sign of $L$, only if there are no poles and no zeros in the open right half-plane and no delay. Integrators are allowed (6.11 of the signals course). An unstable pole does not show in the gain either.
**Units.** Åström and Murray count slopes in powers of ten: their slope −1 is −20 dB per decade.
**What is a model.** The microscope drive is a fit printed by Åström and Murray: a piezo stage with three resonances (2.6, 6.5 and 9.3 kHz) and two dips from pairs of zeros (2.4 and 8.3 kHz), damping ratios of 0.025 to 0.042, and a delay of 0.1 ms. The pupil model,
$$\frac{0.17\,e^{-0.2s}}{(1+0.08s)^3},$$
is theirs too, after work by Stark. A narrow beam of light opens this loop, since the moving pupil no longer changes how much light enters the eye. Both are formulas; no measured points are shown, because we found none that may be reproduced. The numbers for −180° are computed here.
**For the swinging pair** the phase line used here is a jump at the corner. For small ζ it is good, for ζ near 1 poor.
**What the plot does not say.** Whether a closed loop is stable needs the turns of 7.4, and the number of unstable poles of the open loop. A phase shown only between −180° and 180° hides turns; the phases here are followed without jumps.`,
      viz: bodeViz,
    },
    {
      num: '7.3', kind: 'Definition', name: 'Nyquist plot',
      deps: ['ctrl-7.1'], see: ['ctrl-7.2', 'ctrl-1.5'], tags: ['nyquist plot', 'complex plane', 'contour', 'time delay'],
      refs: ['Åström–Murray §10.2', FP('6.3')],
      links: { textbook: AM },
      statement: String.raw`Let $\Gamma$ be the edge of the right half-plane, run **clockwise**: up the imaginary axis from $-iR$ to $iR$, then back along the half-circle of radius $R$ on the right. The **Nyquist plot** of $L$ is the image of this closed path under $s\mapsto L(s)$, for $R\to\infty$. Here $L$ has no poles on the path (else see 7.5).
For $s=i\omega$, $\omega>0$, the image is the loop frequency response of 7.1. For real coefficients, with or without a delay,
$$L(-i\omega)=\overline{L(i\omega)},$$
so $\omega<0$ gives the mirror image in the real axis, and $L(0)$ is real.
If $L$ is **strictly proper**, that is $L(s)\to0$ as $\abs s\to\infty$ on the right, the far arc shrinks to the point 0. If $L(\infty)=d$ is finite, it shrinks to $d$. If $L$ grows without bound, no closed limit exists.`,
      idea: String.raw`The curve holds the same numbers as the Bode plot: the distance from 0 is the gain, the angle the phase. What is lost is the frequency. The loops $L(s)$ and $L(s/c)$ run through the same points, one $c$ times as fast as the other, and so a plot needs marks for $\omega$.
What is gained is a picture of closeness to −1. And a closed curve goes round a point a whole number of times, which is what 7.4 will count. For this the curve must really be closed. The half for $\omega>0$ is not: it starts at $L(0)$ and ends at $L(\infty)$. The mirror half leads back.
The far arc matters little if $L$ dies out: on it $\abs{L}$ is about $\abs{c}/R^k$, where $k$ is how many more poles than zeros there are. A delay does no harm, since $\abs{e^{-\tau s}}\le1$ for $\Re s\ge0$.`,
      caption: String.raw`**A point and its image:** move the gold point, or let it travel; a second press stops it. The number by each mark is $\omega$ in rad/s. The pink arrows run from the poles of $L$ to the point: a constant divided by the product of their lengths is $\abs{L}$, a double pole counting twice. As the point leaves 0, the arrows grow and the image shrinks towards 0. The delay changes only the angle. With the delay the curve winds round the origin without end; its first passage through the negative axis is at $L=-0.517$, at 1.31 rad/s. Then draw only $\omega>0$ and see the curve open. With the integrator the image runs away near $\omega=0$.
**The far arc:** raise $R$. If $L$ dies out, the orange image shrinks to 0. With a direct path it shrinks to 1 instead. If $L$ grows, so does the image.
**Same curve, other speed:** change the speed of the second loop. The Nyquist curve does not move at all, while the gain curve and the step response do.`,
      scope: String.raw`**The loops** are $1.4\,e^{-s}/(s+1)^2$, $3/(s+1)^3$ and $1/(2s^2+s)$, the first and the last with numbers from Åström and Murray. The far-arc loops are $3/(s+1)^3$, $(s+3)/(s+1)$ and $0.5(s+1)$. All curves are computed.
**Direction.** Arrowheads show the way the path is run, with rising $\omega$. Some authors run it the other way round; then every turn changes its sign.
**No real loop has a direct path at all frequencies.** Every sensor, amplifier and wire dies out somewhere. A model with a direct path or with more zeros than poles leaves this out, and near −1 the part left out can decide (see 7.4).
**Near a pole on the axis** the plot leaves every sheet of paper. The loop with the integrator comes in from far below, close to the vertical line through −2.
**With complex coefficients,** as in some models of rotating machines, the mirror rule fails and both halves must be drawn separately.`,
      viz: nyquistPlotViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Nyquist stability criterion',
      deps: ['ctrl-7.3', 'ctrl-6.1', 'rca-10.43'], see: ['ctrl-6.2', 'ctrl-6.12', 'ctrl-1.5'], tags: ['stability', 'nyquist criterion', 'argument principle', 'conditional stability'],
      credit: 'Nyquist, 1932; short proof by turning vectors: Peterson, Kreer and Ware, 1934',
      refs: ['Åström–Murray §10.2', FP('6.3'), 'Doyle, Francis & Tannenbaum 1990, Feedback Control Theory, pp. 36–37', 'Nyquist 1932, Regeneration Theory (read in OCR text)', 'Black 1934, Stabilized Feedback Amplifiers, pp. 11–12 (read in OCR text)', 'Peterson, Kreer & Ware 1934, pp. 684–695 (read in OCR text)', 'Bode 1940 (read in OCR text)', 'Editors’ introduction to Nyquist’s paper in Control Theory: Twenty-Five Seminal Papers (publisher’s excerpt)', 'Wikipedia, Nyquist stability criterion (only for the note on Strecker)'],
      links: { textbook: AM, 'internal stability': DFT, 'Nyquist 1932': NY32, 'Black 1934': BL34, 'test of 1934': PKW34, 'Bode 1940': BO40, 'history': 'https://catalogimages.wiley.com/images/db/pdf/0780360214.excerpt.pdf', 'on Strecker': 'https://en.wikipedia.org/wiki/Nyquist_stability_criterion' },
      statement: String.raw`Let $L$ be a proper rational function with real coefficients, or a strictly proper one times a delay, in a loop with negative feedback. Let the path of 7.3 pass poles of $L$ on the imaginary axis on small half-circles to their right (7.5). Assume $1+L\ne0$ on the path, also at infinity. Let
- $P$ be the number of poles of $L$ with $\Re s>0$,
- $Z$ the number of zeros of $1+L$ with $\Re s>0$, both with multiplicity,
- $N$ the net number of **clockwise** turns of the Nyquist plot round −1.
Then
$$Z=N+P.$$
If **no factor with $\Re s\ge0$ was cancelled** when $L$ was formed from controller and plant, $Z$ counts all unstable poles of the closed loop. It is stable exactly when $N=-P$: $P$ turns **anticlockwise**. Only for $P=0$ is that “no net turn”.`,
      idea: String.raw`**What is counted.** Write $L=n/d$. Then $1+L=(d+n)/d$. Its zeros are the closed-loop poles (6.1), its poles are those of $L$.
**The step beyond 10.43.** That theorem counts zeros of a function without poles. Near a zero of order $m$, $f(s)=(s-z)^mg(s)$ with $g(z)\ne0$, so $f'/f$ has the residue $m$. Near a pole of order $m$ it is $(s-p)^{-m}g(s)$, with residue $-m$. The integral of $f'/f$ along an anticlockwise path is $2\pi i$ times the sum of the residues, and also $i$ times the change of $\arg f$. So $f$ turns round 0 as often as there are zeros minus poles inside. Our path runs clockwise: $1+L$ makes $Z-P$ clockwise turns.
**Moving the centre.** $1+L$ round 0 is $L$ round −1. Hence $N=Z-P$.
**Seen by arrows.** For a rational $1+L$ the angle is a sum of angles of $s-z$ minus angles of $s-p$. When $s$ has gone once round, the arrow from a point inside has made one turn, the arrow from a point outside none.
**A rule for the eye.** Look along the real axis to the left of −1. Each passage of the closed curve upward counts +1, downward −1. The sum is $N$.`,
      caption: String.raw`**The discs** in the first and last views are maps of a whole plane, so that nothing runs off the paper. The centre is 0, the dashed ring is distance 1, the next ring 3 and the rim infinity: distance $\rho$ is drawn as $2\rho/(1+\rho)$. Directions seen from the centre stay true, and −1 stays in its place; shapes are bent.
**Count the turns:** move the way along the path and follow the gold arrow from −1. A green ring marks where the curve passes left of −1, with the sum of its passages. For the three lags a gain above 8 gives +2: two turns, two poles on the right. At exactly 8 (use the button) there is no count. The second loop is stable for small $K$, unstable between 1/12 and 2/9 and stable again above. The unstable plant is the other way round: with **no** turn it is unstable, and above $K$ = 0.5 one anticlockwise turn makes it stable.
**Why it works:** each pole has a number or letter, with an arrow to the moving point; its curve carries the same sign. Drag the way from 0 to 100%. Only arrows from inside the half-disc finish a full turn.
**What the curve cannot see:** the controller’s zero cancels the unstable pole. Curve and step response look fine. Give the plant a small push, or move the zero a little.`,
      scope: String.raw`**Large gain at −180° does not mean instability.** At $K=1$ the second loop has $L=-12$ at 2 rad/s and −4.5 at 3 rad/s, and it is stable. The closed curve passes left of −1 four times, twice upward at −12 and twice downward at −4.5; the sum is 0.
**Properness.** With a direct path a neglected small lag can matter. Nyquist discussed a loop which in our signs is $-A(1+s)/(1+2s)$. For $A=3$ the ideal closed loop has one pole, at −2. One more lag of 0.001 s adds a pole at +501.5. For $A=0.5$ and 1.5 such a lag changes next to nothing.
**Delays.** With a delay $1+L$ has infinitely many zeros, but only finitely many on the right, because $L\to0$ there. The proof stays the same; there is no polynomial to check against.
**How the numbers are made.** $N$ comes from following the curve in steps small enough that the angle turns by less than 0.2 radians, the number of roots from the Routh array of 6.2 in exact arithmetic. In the first view the path has radius 1000, and 0.001 round the pole at 0; in the second 5 and 0.3. A picture illustrates the theorem and proves nothing.
**Signs differ between books.** Nyquist (1932) and Black (1934) left the comparator’s minus in the loop, so their critical point is **+1**. Bode (1940) used −1. Some texts count anticlockwise turns; then $Z=P-N$.
**History.** Black expected an amplifier to sing as soon as the loop gain reached 1 at zero phase shift. Experiments disagreed, and Nyquist was asked. The 1932 paper covers loops that are stable when open, and it predicts loops that are stable, then unstable, then stable again as the gain rises. It uses residues to match roots with turns. Peterson, Kreer and Ware gave a short proof by turning vectors in 1934. They also tested the rule on an amplifier that E. L. Norton and E. E. Aldrich had designed for the purpose. It had four regions as the gain changed: it sang in two and was silent in two, and the borders agreed with the measured curve within one decibel. Later editors credit MacColl with pointing out that the result follows from the argument principle. According to Wikipedia, which cites Bissell, Reinschke and Strecker’s own book of 1947, Felix Strecker at Siemens found the criterion independently in 1930. We have read none of these three.
**Cancelled poles.** Count the poles of controller and plant separately, before multiplying, and the hidden pole appears in $P$. Doyle, Francis and Tannenbaum put the ban on such cancellations into the theorem.`,
      viz: criterionViz,
    },
    {
      num: '7.5', kind: 'Method', name: 'Nyquist contours around imaginary-axis poles',
      deps: ['ctrl-7.4'], see: ['ctrl-4.6', 'ctrl-5.2'], tags: ['integrator', 'indentation', 'nyquist criterion', 'double integrator'],
      refs: ['Åström–Murray §10.2 and exercise 10.5', 'Doyle, Francis & Tannenbaum 1990, Feedback Control Theory, p. 37'],
      links: { textbook: AM, 'the other rule': DFT },
      statement: String.raw`If $L$ has a pole $p$ on the imaginary axis, the path of 7.3 cannot run through it. Go round it on a small half-circle of radius $r$. If $p$ has order $m$, then near it
$$L\approx\frac{c}{(s-p)^m},$$
and the half-circle is drawn as a huge arc of radius about $\abs c/r^m$, which turns through $m\cdot180^\circ$.
**This chapter’s rule:** pass on the **right**. The pole is then outside and **not** counted in $P$. The arc turns **clockwise**.
**The other rule:** pass on the left. The pole is inside, counts $m$ times in $P$, and the arc turns anticlockwise.
Both give the same
$$Z=N+P,$$
if $r$ is small enough. No closed-loop pole with $\Re s>0$ may lie in the half-disc cut out on the right, and none with $\Re s<0$ in the half-disc added on the left.`,
      idea: String.raw`On the half-circle $s-p=re^{i\theta}$, so $L\approx cr^{-m}e^{-im\theta}$. Passing on the right, $\theta$ grows from −90° to 90°, and the angle of $L$ falls by $m\cdot180^\circ$. Passing on the left, $\theta$ falls from −90° to −270°, and the angle of $L$ rises by as much.
Compare the two paths at one pole. Going left instead of right takes the pole inside: $P$ grows by $m$. The arc now turns the other way, which changes the angle by $m\cdot360^\circ$ and so $N$ by $-m$. The sum stays. With several poles on the axis the same holds for each.
This is also why **mixing the rules** fails: the result is then wrong by the number of poles on the axis, each counted with its order. That is 1, 2 or 3 for poles at 0, and 2 for the pair $\pm i$, if the half-circles are small enough. Passing right and counting gives too many, passing left and not counting too few.
Why may $r$ be small? Near $p$ the size of $L$ is huge, so $1+L=0$ is impossible there. All closed-loop poles keep some distance from $p$, and any smaller $r$ will do. How small depends on the gain: for small $K$ the closed-loop poles sit close to the open-loop ones.`,
      caption: String.raw`The disc is a map of the whole plane as in 7.4: the dashed ring is distance 1 from the centre 0, the rim is infinity.
**Go round the pole:** move the way along the small half-circle and watch the image run round the edge of the disc. Pass on the left instead, and correct the rule for $P$ with it: $N$ and $P$ change, their sum does not. Leave the rule uncorrected and the sum is wrong. Try two and three poles at 0, then the pair $\pm i$.
Now make the half-circle too large. With three poles at 0, $K$ = 0.1 and a radius near 0.8, passing on the right, two unstable poles escape the count. The chart with the dashed line shows how the direction of $L$ turns: along that line for a very small radius, and less evenly for a larger one.
**The double integrator:** $L=(2\zeta s+1)/s^2$. At ζ = 0 the curve runs straight through −1. The least damping lifts it off, and the full turn at the edge of the disc closes it without going round −1.`,
      scope: String.raw`**The disc** shows the whole plane, distance $\rho$ drawn as $2\rho/(1+\rho)$. Without the huge arc the plot of a double integrator looks as if it could not be counted. Many printed plots leave the arc out.
**Check of both rules.** For $1/(s(s+1)^2)$ passing right gives $N=0,P=0$, passing left $N=-1,P=1$: stable. For $3/(s(s+1)^2)$ it is 2 and 0, or 1 and 1: two unstable poles. For $4(s+1)^2/s^3$ it is 0 and 0, or −3 and 3: stable. The page follows the path in small steps and compares with the exact count of roots.
**Who uses which.** Åström and Murray pass on the right. Doyle, Francis and Tannenbaum pass on the left and count all poles with $\Re s\ge0$. Read the rule before reading a number.
**A pole on the axis cannot be measured as in 7.1.** A cut loop with an integrator drifts, and with poles at $\pm i\omega_0$ it swings without end. The half-circle belongs to the calculation, not to the experiment; for the real loop one needs only to know how many integrators it has.
**The double integrator** is a mass pushed by a force, without friction; $2\zeta s+1$ is a controller that uses position and speed, in units in which its natural frequency is 1 rad/s. For ζ = 0.5 the curve passes −1 at a distance of 0.866. Its step response still overshoots by 30%; part of that comes from the controller acting on the speed of the reference as well.
**A cancelled pole on the axis,** such as a controller zero at 0 against an integrator, stays hidden just as in 7.4.`,
      viz: indentationViz,
    },
  ],
};
