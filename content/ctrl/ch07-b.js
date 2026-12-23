// Control Theory, chapter 7, part b: 7.6–7.9. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { marginsViz, peakViz, bodeViz, pastViz } from './ch07b.viz.js';

const AM = 'https://www.cds.caltech.edu/~murray/books/AM08/pdf/fbs-public_24Jul2020.pdf';
const DFT = 'http://www.control.utoronto.ca/people/profs/francis/dft.pdf';
const GRAUER = 'https://ntrs.nasa.gov/api/citations/20240014107/downloads/2025_BodeIntegralv4.pdf';
const X29 = 'https://ntrs.nasa.gov/api/citations/19940029878/downloads/19940029878.pdf';
const BODE = 'https://archive.org/download/sim_att-technical-journal_1940-07_19_3/sim_att-technical-journal_1940-07_19_3_djvu.txt';
const NYQUIST = 'https://archive.org/download/sim_att-technical-journal_1932-01_11_1/sim_att-technical-journal_1932-01_11_1_djvu.txt';

export default {
  collection: 'ctrl', chapter: 7,
  items: [
    {
      num: '7.6', kind: 'Definition', name: 'Gain margin and phase margin',
      deps: ['ctrl-7.4'], see: ['ctrl-6.5', 'ctrl-6.12', 'ctrl-1.5', 'ctrl-2.10'], tags: ['gain margin', 'phase margin', 'nyquist plot', 'robustness'],
      credit: 'H. W. Bode, 1940 (both margins, under other letters)',
      refs: ['Åström–Murray §10.3', 'Franklin–Powell §6.4 (syllabus guide; not read for this page)', 'Doyle–Francis–Tannenbaum 1990, pp. 50–51', 'Bode 1940, Relations Between Attenuation and Phase in Feedback Amplifier Design, pp. 432–433', 'Grauer 2025, NASA Langley'],
      links: { 'Åström–Murray': AM, 'Doyle–Francis–Tannenbaum': DFT, 'Bode 1940': BODE, 'Grauer 2025': GRAUER },
      statement: String.raw`Let the closed loop with loop transfer function $L$ and negative feedback be **stable**. The margins say how far the loop may change before its Nyquist curve reaches $-1$.
**Gain margin** $g_m$: the factor by which the gain may grow. At a frequency $\omega_{pc}$ where the phase is $-180^\circ$ and $|L|<1$,
$$g_m=\frac1{|L(i\omega_{pc})|}.$$
**Phase margin** $\varphi_m$: the extra lag that does the same. At a frequency $\omega_{gc}$ where $|L|=1$,
$$\varphi_m=180^\circ+\arg L(i\omega_{gc}).$$
With several crossings, the one nearest to the limit counts. Where the phase is $-180^\circ$ and $|L|>1$, there is also a **lower gain margin** $1/|L|<1$: how far the gain may *fall*. For some loops a phase *lead* is dangerous too.`,
      idea: String.raw`Start from a stable loop and change it little by little. The number of turns round $-1$, and with it the number of unstable closed-loop poles (7.4), can change only when the curve passes through $-1$. So the first change that puts a point of the curve on $-1$ marks the limit.
A gain factor moves each point along its ray from the origin. Only points on the negative real axis can reach $-1$ in this way. An extra lag turns each point about the origin. Only points on the unit circle can reach $-1$ in this way. That gives the two definitions.
Both are read as easily from the Bode plot, where the axis is the line $-180^\circ$ and the circle is the line 0 dB.
Each margin tests **one** kind of change. A curve can keep clear of $-1$ on the axis and on the circle and still pass close to it in between. Then a little gain and a little lag together are enough.
A time delay $\tau$ adds the lag $\omega\tau$, in radians, which differs from crossover to crossover. The **delay margin** is therefore the smallest $\varphi_m/\omega_{gc}$ over all crossovers, with each angle taken as lag. It is not the phase margin in other units.`,
      caption: String.raw`**One crossing each:** compare the orange and purple marks in the three plots: they show the same two numbers. Raise $K$ to 8, or add lag until the purple arc is gone: the curve then meets $-1$. Go further and the loop is unstable. The second loop shows a phase margin near 90°, yet its gain may grow only by 2.5.
**Several crossings:** pick an example and move the gain factor. The right-hand plot counts the unstable closed-loop poles. For “low gain is the danger” go *down* below 2/9: the loop breaks, and far lower it recovers. The unstable plant needs a minimum gain. The last example is stable at every gain shown, but allows 53.6° of lag and 147.5° of lead.
**A near miss:** change only the gain, then only the lag. Now press the button. The green region of the map has a deep notch that neither axis shows.`,
      scope: String.raw`**Only for stable closed loops.** For an unstable loop the same crossings can be read, but they are not margins.
**Examples.** $K/(s+1)^3$ (at $K=3$: $g_m=2.67$, $\varphi_m=41.7^\circ$), $k_i/(s(s^2+0.2s+1))$, $3(s+6)^2/(s(s+1)^2)$, $k(s+2)/(s^2-1)$ and the near miss
$$\begin{aligned}L={}&\frac{0.38\,(s^2+0.1s+0.55)}{s(s+1)}\\ &\cdot\frac1{s^2+0.06s+0.5}\end{aligned}$$
are Examples 10.5 to 10.9 of Åström and Murray; the sharp resonance $0.5(s^2+0.4s+4)/(s(s+1)(s^2+0.04s+4))$ and $0.5(s+1)/(s^2+1)$ are ours. All numbers are computed here. For the near miss the book prints a gain margin of 266. With its printed coefficients the phase only tends to $-180^\circ$ and never reaches it, so we find no upper limit.
**The extra lag** is the same angle at every frequency, mirrored for $\omega<0$. That is a test, not a device one can build.
**Usual values** are rules of thumb. Åström and Murray name a phase margin of 30–60° and a gain margin of 2–5. Grauer gives ±6 dB and ±45° as typical in flight control.
**History.** Bode’s paper of 1940 defines both margins, with the letters $x$ and $y$; it was read in machine-read text. A slow or hidden unstable mode that cancels in the product $L$ (7.4) shows in no margin.`,
      viz: marginsViz,
    },
    {
      num: '7.7', kind: 'Definition', name: 'Stability margin and peak sensitivity',
      deps: ['ctrl-7.6', 'ctrl-1.6'], see: ['ctrl-1.7', 'ctrl-1.8', 'ctrl-7.4'], tags: ['stability margin', 'sensitivity', 'robustness'],
      refs: ['Åström–Murray §10.3', 'Doyle–Francis–Tannenbaum 1990, pp. 50–51', 'Grauer 2025, NASA Langley, eq. (7) and Table 2'],
      links: { 'Åström–Murray': AM, 'Doyle–Francis–Tannenbaum': DFT, 'Grauer 2025': GRAUER },
      statement: String.raw`Let the closed loop be stable, with sensitivity $S=1/(1+L)$ (1.6). The **stability margin** is the shortest distance from $-1$ to the Nyquist curve, and it is the reciprocal of the **peak sensitivity**:
$$\begin{aligned}s_m&=\min_\omega|1+L(i\omega)|=\frac1{M_s},\\ M_s&=\max_\omega|S(i\omega)|.\end{aligned}$$
If $M_s>1$, this one number bounds all margins of 7.6. The gain may be multiplied by any factor between
$$\frac{M_s}{M_s+1}\quad\text{and}\quad\frac{M_s}{M_s-1}$$
(the ends not included), and every phase margin, for lag or lead, satisfies
$$\varphi_m\ge2\arcsin\frac1{2M_s}.$$
The converse fails: good gain and phase margins do not promise a low peak.`,
      idea: String.raw`$1+L=L-(-1)$ is the arrow from $-1$ to the curve. Its length is $1/|S|$. Hence $|S|>1$ exactly while the curve is inside the circle of radius 1 round $-1$: there feedback makes disturbances larger.
**The bounds.** The curve stays out of the open disc of radius $s_m$ round $-1$. So it can meet the axis only at $-1+s_m$ or to the right, or at $-1-s_m$ or to the left. The reciprocals are the two gain limits. A point on the unit circle at angle $\varphi$ from $-1$ is at distance $2\sin(\varphi/2)$, which must be at least $s_m$.
**One way only.** Read backwards, the same inequality gives an *upper* bound: $s_m\le2\sin(\varphi_m/2)$. Nothing keeps $s_m$ from being much smaller, because the closest point may lie off the axis and off the unit circle.
**Joint changes.** Add a stable $\Delta$ to $L$ with $|\Delta(i\omega)|<|1+L(i\omega)|$ at every frequency. For any share $t$ of it between 0 and 1, $|1+L+t\Delta|>0$. The curve never touches $-1$ on the way, so the count of 7.4 stays. A change smaller than $s_m$ everywhere is safe, whatever mixture of gain and phase it is. That is what the two separate margins cannot say.`,
      caption: String.raw`**Distance and peak:** move the gold mark along the curve. The gold arrow’s length and the height of $|S|$ are reciprocal. The closest point is where $|S|$ peaks. Raise $K$ past 8: the distance grows again and the peak falls, but the loop is unstable and the number is worthless. The second loop is the near miss of 7.6.
**What the peak promises:** set a peak and read what is guaranteed. The red regions are impossible for a stable loop. Many random loops lie far above the bound; none lies below.
**Change the loop:** the tube shows all curves that a change of this size can reach. As long as it stays away from $-1$, none of the 200 random changes breaks the loop. Now make the change larger than the purple distance. Only some of the random changes do harm, but switch on “aim” and the loop breaks.`,
      scope: String.raw`**The closed loop must be stable** for the bounds. An unstable one can have a low peak too.
**Rounding.** $M_s=2$ promises 28.9°, not 30°. For 45° one needs $M_s\le1.306$. For $3/(s+1)^3$ the distance is 0.4545 ($M_s=2.2$); Åström and Murray print 0.464, about 2% too high. They name 0.5 to 0.8 as usual values of $s_m$.
**What it hides.** Doyle, Francis and Tannenbaum point out that the distance does not say at which frequency the danger lies, and that as a measure it is usually very conservative: it guards against changes that may never occur.
**X-29.** The six points are linear models of an experimental aircraft that is unstable without control, from Table 2 of Grauer (2025). They are calculated, not flown. $M_s$ is printed with one decimal; the bars show ±0.05.
**The random loops** are 240 stable loops drawn by a seeded generator and computed here, all with a peak of at most 5. They illustrate the bounds; the proof is in the idea. **The random changes** have the same size at every frequency and differ in phase. The share that does harm depends on how we draw them, the safe size does not.
The peak of the complementary sensitivity $T=L/(1+L)$ (1.6) gives a second circle, not shown here.`,
      viz: peakViz,
    },
    {
      num: '7.8', kind: 'Method', name: 'Reading margins from the Bode plot',
      deps: ['ctrl-7.6', 'ctrl-7.2'], see: ['ctrl-7.4', 'sig-6.7', 'sig-6.10', 'ctrl-2.10'], tags: ['bode plot', 'crossover', 'gain margin', 'phase margin', 'x-29'],
      refs: ['Franklin–Powell §6.4 (syllabus guide; not read for this page)', 'Åström–Murray §10.3', 'Clarke, Burken, Bosworth, Bauer 1994, X-29 Flight Control System: Lessons Learned, NASA TM-4598', 'Grauer 2025, NASA Langley'],
      links: { 'Åström–Murray': AM, 'NASA TM-4598': X29, 'Grauer 2025': GRAUER },
      statement: String.raw`Draw $|L|$ in dB and the continuous (unwrapped) phase of $L$ over the same frequency axis.
- **Crossover** $\omega_{gc}$: the gain curve meets 0 dB. Go down to the phase curve; its height above $-180^\circ$ is the phase margin.
- **Phase crossing** $\omega_{pc}$: the phase meets $-180^\circ$. Go up to the gain curve; its depth below 0 dB is the gain margin.
Multiplying $L$ by $k>0$ shifts the gain curve by $20\log_{10}k$ dB and leaves the phase alone. Moving the 0 dB line the other way is the same.
**Quick rule.** Suppose
(a) $L$ has no pole in the open right half-plane, none with $\operatorname{Re}s\ge0$ was cancelled in it (7.4), and it falls to 0 as $\omega\to\infty$;
(b) the low-frequency gain is positive: $L(s)>0$ for small real $s>0$. The phase is then counted from $-90^\circ n$ at low frequency, where $n$ is the number of poles of $L$ at 0;
(c) $|L|>1$ below and $|L|<1$ above a single crossover;
(d) the phase stays strictly between $-180^\circ$ and $180^\circ$ up to and including crossover.
Then the closed loop is stable.`,
      idea: String.raw`**Why the rule works.** A closed curve can only turn round $-1$ if it crosses the real axis to the left of $-1$. There $|L|>1$ and the phase is an odd multiple of 180°. By (c), $|L|>1$ holds only below crossover, and by (d) the phase is no such multiple there. The large arc of $n$ poles at 0 runs from $+90^\circ n$ through 0° to $-90^\circ n$. It passes through 0° because of (b), and (d) leaves only $n\le2$, so it does not cross the negative axis either. So $N=0$. With $P=0$ this gives $Z=0$ (7.4).
**Why (b) is needed.** The phase of $-2/(s(s+1))$ can be drawn from +90° down to 39° at crossover, which looks safe. But the gain is negative, the arc crosses the negative axis, and the closed loop has a pole at $+1$. In the same way three integrators must be counted from $-270^\circ$, not from $+90^\circ$.
**When a condition fails,** the plot still holds the full criterion. Mark every place where the phase passes $-180^\circ$, or $-540^\circ$ and so on, while $|L|>1$. A falling phase counts $+1$, a rising one $-1$. Each stands for two crossings of the closed curve, at $\omega$ and $-\omega$; a start on the axis at $\omega=0$, or an end there, counts once. The arc of poles at 0 has to be added, and a pole at $i\omega_0$ lowers the phase by 180° as $\omega$ passes it. The sum is $N$, and $Z=N+P$. What no Bode plot tells is $P$: it must be known.
**Two different frequencies.** The phase margin belongs to the gain crossover, the gain margin to the phase crossing. At the limit of stability the two fall together.`,
      caption: String.raw`**Move the gain line:** drag the gold line, or use the slider. A line 5 dB lower means a gain 5 dB higher. The crossover moves right, and the phase margin there shrinks. For the three lags, all margins are gone at +8.5 dB; the loop with an integrator allows 6.0 dB.
**A loop measured in flight:** the X-29 needs its controller to stay up. The phase passes $-180^\circ$ twice in the range we read, so there is a limit on each side. Lower the gain by 12 dB, then raise it by 8 dB: both are past a limit. The green strips show the accepted minimum. The ranges in brackets show what the reading errors allow. At +3 dB they are too wide to say whether the minimum is kept.
**Where the quick reading fails:** go through the five cases and compare the quick reading with the full count. The first says “stable” and is wrong. The second is right although a condition fails: a sufficient condition is not a necessary one. The third shows +90° and is unstable. In the fourth, look at the last crossover, not the first, then set the factor to 1.05. With a factor of 2 or more, the third has no crossover at all, because $|L|$ is above 1 everywhere. The fifth exceeds gain 1 at $-180^\circ$ twice and is stable.`,
      scope: String.raw`**The quick rule is sufficient, not necessary.** Åström and Murray advise the Nyquist plot when there are many crossings.
**Flight data.** The figure in NASA TM-4598 has no table and names no flight condition. We read the solid line from the scan. Estimated reading errors: ±0.5 dB, ±4° and, for each curve by itself, ±5% in frequency. The ranges in the readout allow for all of them at their worst together. Between 2.5 and 3.5 rad/s the two printed lines cross, and the gain is drawn straight across. As flown we read limits of about 6 dB up (3.7 to 7.4) and 10 dB down (8.2 to 10.8), 42° (28.5° to 50°) at 11 rad/s, and a smallest distance from $-1$ of 0.42.
**Where our reading ends.** The printed flight lines go on to about 47 rad/s, but above about 25 rad/s they are ragged and run into each other. We stop at 24 rad/s and assume that nothing beyond changes the count.
**This is one unnamed condition.** Over the whole flight envelope the report claims only gain margins above 3 dB and phase margins above 22.5°.
**One unstable pole** ($P=1$) is an assumption for the verdicts here. It fits the six linear models in Grauer (2025), whose unstable poles lie between 1.5 and 5.2 rad/s.
**Examples.** $3/(s+1)^3$ and $1/(s(s+1)^2)$; then $0.3(s+2)/(s^2-1)$, $2e^{-0.3s}/(s-1)$, $0.5(1-4s)/(1+s)$, the resonant loop of 7.6 and $3(s+6)^2/(s(s+1)^2)$. The second and third are ours. With a delay the count is still valid as long as the rest of $L$ falls to 0.
A plot folded into ±180° hides crossings or invents them; the phase here is summed root by root and never folded.`,
      viz: bodeViz,
    },
    {
      num: '7.9', kind: 'Phenomenon', name: 'Pushing the gain past the margin',
      deps: ['ctrl-7.6'], see: ['ctrl-1.9', 'ctrl-3.11', 'ctrl-3.12', 'ctrl-5.5', 'ctrl-5.7', 'ctrl-6.12'], tags: ['instability', 'oscillation', 'saturation', 'limit cycle'],
      refs: ['Åström–Murray §10.3 (and Example 10.3)', 'Nyquist 1932, Regeneration Theory, p. 126', 'Bode 1940, Relations Between Attenuation and Phase in Feedback Amplifier Design, p. 432'],
      links: { 'Åström–Murray': AM, 'Nyquist 1932': NYQUIST, 'Bode 1940': BODE },
      statement: String.raw`Take a linear loop $kL$ that is stable for small $k$ and whose curve reaches $-1$ at a gain $k^*$ and a frequency $\omega^*>0$. As $k$ grows towards $k^*$ the step response rings longer and longer. At $k^*$ a pair of closed-loop poles lies at $\pm i\omega^*$ and the oscillation lasts. If the curve encloses $-1$ beyond $k^*$, the pair has positive real part $\sigma$ and the swing grows like
$$e^{\sigma t}\cos(\omega t+\theta).$$
For
$$L=\frac{1}{s(s+1)^2}$$
the limit is $k^*=2$ at $\omega^*=1$ rad/s.
**Growth without end belongs to the linear model.** In a real loop something gives way: a signal reaches its limit, a fuse trips or a part breaks. And “too much gain” is not the only danger: some loops become unstable when the gain **falls**.`,
      idea: String.raw`If $k^*L(i\omega^*)=-1$, then $s=i\omega^*$ solves $1+k^*L(s)=0$. So the curve meets $-1$ exactly when a closed-loop pole sits on the imaginary axis. For the example, $|L|=1/2$ at $\omega=1$, where the phase is $-180^\circ$; hence $k^*=2$.
Poles move continuously with the gain (6.9), so just past the limit $\sigma$ is small. The change of verdict is sharp, the change of picture is not: at $k=2.05$ a swing takes minutes to double.
**With a limited controller.** As the swing grows, the controller is held at its limit for more of each cycle. On average it then acts like a smaller gain. In the loop $K/(s+1)^3$ (limit $K=8$, see 5.5) a smaller gain means stability. So the swing stops growing where the effective gain has come down to about 8. The result is a lasting oscillation, a limit cycle (3.11). Lesson 7.15 estimates its size.
**When less gain is the danger.** The loop $4(s+1)^2/s^3$ is stable for every gain factor above 1/8. Hold its error signal between ±1 and give it a large step: a large error is passed on as if the gain were small. That makes the error larger still, and the loop runs away. The linear plot is the same for a small and a large step, so it cannot warn us.`,
      caption: String.raw`**Raise the gain:** go from $k=1$ to 1.8, 2 and 2.2. Watch the response, the curve near $-1$ and the growth rate: all three pass their limit together. At $k=3$ the swing doubles every 7.9 s.
**A controller with a limit:** the loop starts with a small push. Below $K=8$ it comes to rest. Above, the demand (blue) grows until the controller (green) hits ±1 often enough, and then settles. Raise $K$ and the lasting swing of the demand grows. Near 8 the growth is slow: at $K=8.5$ it takes 34 s to double, so the chart ends first.
**When less gain breaks it:** with the factor at 1, try steps of 12, 14 and 15. The first two settle, the last runs away, although the linear loop (blue) is the same each time. The time axis shows 20 s, or 40 s while a curve is still moving. Then set the step to 1 and lower the factor below 1/8: now the linear loop breaks too.`,
      scope: String.raw`**All responses are computed here.** We found no open measured record of a loop driven past its margin.
**The limit** is the simplest one: the signal follows its command inside ±1 and stays at ±1 outside. In the second picture it acts on the controller’s output, in the third on the error signal. Real actuators also have a limited speed. The lasting swing belongs to this loop and this kind of limit; saturation does not calm every unstable loop, as the third picture shows.
**Survived steps.** The green region was found by simulation from rest, at eleven gain factors, with straight lines between them on the logarithmic axes. At factor 1 the border lies near a step of 14.3. “Runs away” means that the error passed 40 times the step.
**In amplifiers.** Nyquist wrote in 1932 that an unstable circuit’s oscillation may stay small or grow until the amplifier’s non-linearity limits it. Bode named in 1940 the reverse danger: a circuit that is stable only at full gain may sing when its tubes lose gain with age, or while it is being switched on. That saturation acts in the same way is our inference, not Bode’s sentence. Both papers were read in machine-read text.
**Time** is in seconds because the examples have time constants of 1 s.`,
      viz: pastViz,
    },
  ],
};
