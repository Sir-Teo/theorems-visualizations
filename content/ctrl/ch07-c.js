// Feedback and Control, chapter 7: 7.10–7.13. Views in ch07c.viz.js, models in ch07c.model.shared.js.
import { gainPhaseViz, delayViz, nicholsViz, bandwidthViz } from './ch07c.viz.js';

const BODE = 'https://archive.org/details/bstj19-3-421', FBS = 'https://www.cds.caltech.edu/~murray/books/AM08/pdf/fbs-public_24Jul2020.pdf', RADLAB = 'https://archive.org/details/MITRadiationLaboratorySeries25TheoryOfServomechanisms';
const GUIDE = '(syllabus guide; not read for this page)';

export default {
  collection: 'ctrl', chapter: 7,
  items: [
    {
      num: '7.10', kind: 'Theorem', name: 'Bode’s gain–phase relation for minimum-phase loops',
      deps: ['sig-6.11', 'ctrl-7.2'], see: ['sig-6.10', 'ctrl-4.5', 'ctrl-2.10'], tags: ['minimum phase', 'loop shaping', 'phase margin'],
      credit: 'H. W. Bode, 1940; Bode names earlier work, among it Y. W. Lee’s of 1932',
      refs: ['Åström–Murray §10.4 (2nd ed., electronic edition 2020)', `Franklin–Powell §6.5 ${GUIDE}`, 'Bode 1940, Bell System Technical Journal 19, 421–454', 'Y. W. Lee 1932 (not read; known from Bode’s footnote)'],
      links: { 'Bode 1940': BODE, 'Åström & Murray': FBS },
      statement: String.raw`Let $L$ be a real rational loop with **no poles and no zeros in the open right half-plane** and no delay, and let $L(s)>0$ for real $s>0$. Such a loop is called **minimum phase**. Then the gain curve fixes the phase. At a frequency $\omega$ that is no pole or zero, with $u=\ln(\omega'/\omega)$,
$$\begin{aligned}\arg L(i\omega)&=\frac1\pi\int_{-\infty}^{\infty}nW\,du,\\ n(u)&=\frac{d\ln|L|}{du},\\ W(u)&=\ln\coth\frac{|u|}2.\end{aligned}$$
$n$ is the slope of the gain curve in units of 20 dB per decade, and $\int W\,du=\pi^2/2$. A slope that is the **same at all frequencies** therefore gives exactly $n\cdot90^\circ$. Otherwise that figure is only a rule of thumb. A zero or pole in the right half-plane, or a delay, leaves the gain curve as it is and adds lag.`,
      idea: String.raw`In the right half-plane $\ln L$ has no singular point, so Cauchy’s integral formula ties its real part (gain) to its imaginary part (phase) on the edge. That is the formula of sig-6.11, with $A=\ln|L|$:
$$\arg L=\frac{2\omega}\pi\int_0^\infty\frac{A(\omega')-A(\omega)}{\omega'^2-\omega^2}\,d\omega'.$$
Integrate by parts. The factor $2\omega/(\omega'^2-\omega^2)$ has the integral $-W(u)$, and the slope of $A$ appears.
$W$ is tallest at $\omega$ itself but has wide skirts: slopes within a factor 2 of $\omega$ carry 58% of the weight, within a factor 10 they carry 92%.
Bode added up straight pieces. Below a corner $\omega_b$ let the gain be flat, above it let it rise by 20 dB per decade. For $x=\omega/\omega_b\le1$ this corner gives the phase
$$g(x)=\frac2\pi\Big(x+\frac{x^3}{3^2}+\frac{x^5}{5^2}+\cdots\Big),$$
and $g(x)=\pi/2-g(1/x)$ beyond it: exactly 45° at the corner. A curve that starts with slope $n_0$ and changes its slope by $k_j$ at $\omega_j$ has the phase $n_0\pi/2+\sum k_j\,g(\omega/\omega_j)$.`,
      caption: String.raw`**Bend a gain curve:** the phase is computed exactly from your straight pieces. Around 0 dB the curve falls by 20 dB per decade, so the rule promises a phase of −90°, a margin of 90°. The steeper pieces on both sides leave only 52.4°. Press “long −20 section”: 75.3°. Then drag the five points, or choose one and use its two sliders. The third picture shows where the lost degrees come from. At every place it draws the slope there times the weight, which is highest at the gold frequency; the coloured area is the phase. The rule acts as if the slope at the gold frequency held everywhere: that is the dashed shape. Colour outside it is lag that the rule misses.
**Loops with a formula:** the green dots use nothing but gain samples. Take more samples in each decade and they settle on the true phase. At 0.3 rad/s, below the resonance, the rule has even the wrong sign.
**Same gain, more lag:** choose what is hidden in the loop. The gain curves lie on top of each other; the phase and the step tell the two loops apart.`,
      scope: String.raw`**How sure is the rule?** For $1/(s^2+0.2s+1)$ at $\omega=0.3$ rad/s it says +17.3°; the truth is −3.8°. For $3/(s+1)^3$ at the same place it says −22.3° against −50.1°.
**The least phase.** The integral always returns the phase of the minimum-phase loop with that gain. At $\omega=1$ rad/s it gives −45° for $(1-s)/(s+1)^2$, for $e^{-0.5s}/(s+1)$ and for $1/(s-1)$; their phases are −135°, −73.6° and −135°. The phase of $1/(s-1)$ is counted from −180° at low frequency.
**Signs.** Bode writes the formula for attenuation, the negative of our gain, so Bode’s slopes and phases have the other sign. Gain is measured there in nepers: 1 neper is 8.686 dB.
**Straight pieces.** No rational loop has a gain curve with sharp corners; the drawn curve is the limit of such loops. Its first and last pieces go on for ever. The tip of the weight at the gold frequency is infinitely high with a finite area, and the picture cuts it off. The picture also ends 1.5 decades to each side; 2.6% of the weight lies further out and is included in the number, not in the drawing. At a corner the curve has two slopes, so the rule has two answers and the dashed shape has two halves. In the second mode the pieces join samples from 10⁻⁴ to 10⁴ rad/s.
**A margin is not a proof of stability** by itself; 7.4 and 7.6 say what must be counted. Poles or zeros on the imaginary axis are allowed, but the phase jumps there.
**Credit.** Bode calls the relations the work of several authors and mentions Lee’s paper in particular.`,
      viz: gainPhaseViz,
    },
    {
      num: '7.11', kind: 'Phenomenon', name: 'Time delay eats phase margin',
      deps: ['ctrl-2.10', 'ctrl-7.6'], see: ['ctrl-4.9', 'ctrl-2.11', 'ctrl-1.9'], tags: ['time delay', 'delay margin', 'resonance'],
      refs: ['Åström–Murray §10.3 (2nd ed., electronic edition 2020)', `Franklin–Powell §6.8 ${GUIDE}`],
      links: { 'Åström & Murray': FBS },
      statement: String.raw`A delay $\theta$ in the loop turns $L(i\omega)$ into $L(i\omega)e^{-i\omega\theta}$. The gain stays; the phase falls by $\omega\theta$ radians, more at high frequency, and the curve winds up round the origin.
Let $L$ be rational with more poles than zeros, and let the closed loop be stable without delay. Let $\omega_1,\omega_2,\ldots$ be **all** frequencies with $|L(i\omega)|=1$, and let $\varphi_j$, between $0$ and $2\pi$, be the clockwise angle in radians from $L(i\omega_j)$ to $-1$. The **delay margin** is
$$\theta_m=\min_j\frac{\varphi_j}{\omega_j}.$$
The closed loop is stable for every $\theta<\theta_m$ and has a pair of roots on the imaginary axis at $\theta=\theta_m$. With one crossover $\omega_c$ and phase margin $\varphi_m$ this is $\varphi_m/\omega_c$. If $|L|<1$ at all frequencies, no delay does harm.`,
      idea: String.raw`Roots can enter the right half-plane only through the imaginary axis, because $L\to0$ at high frequency. A root at $i\omega$ needs $L(i\omega)e^{-i\omega\theta}=-1$. That takes $|L|=1$, which a delay cannot change, and an angle $\omega\theta$ equal to $\varphi_j$ or a whole number of turns more. The first such delay is $\theta_m$.
So the smallest angle need not matter most. A crossover at ten times the frequency uses up its angle ten times as fast.
**After the margin.** Follow a root $s(\theta)$ of $1+Le^{-s\theta}=0$ through $i\omega_j$. Differentiating gives $s'=s/(L'/L-\theta)$, and its real part has the opposite sign of the slope of $|L(i\omega)|$. Where the gain falls, a pair becomes unstable; where the gain **rises** through 1, a pair comes back. A loop with a resonance has both kinds, so it can lose stability and win it back at a longer delay.`,
      caption: String.raw`**One crossing:** raise the delay. The curve winds up, the gold crossover slides along the unit circle, and the margin falls on a straight line. With $K=3$ the margin of 41.7° is gone at 0.700 s. Raise $K$: the crossover moves up and the angle shrinks, so the delay margin falls for two reasons. Below $K=1$ there is no crossover, and no delay hurts.
**A loop with a resonance:** the loop is $1/s$ plus a weak resonance at 10 rad/s. Each dot in the second picture is a crossing; the dashed orange line shows how much angle the delay takes at each frequency. It turns upward as the delay grows, and the first dot it meets decides. A thin line joins each dot to the corner; its slope is the delay written beside the dot, and the flattest one, drawn thick, is the delay margin. That is not the dot with the smallest angle: 114.6° at 10.2 rad/s falls before 90° at 1 rad/s, at 0.196 s instead of 1.577 s. Go on past 0.415 s: the line has met the green dot, and the loop is stable again until 0.812 s. Now lower $c$ below 0.20: the resonance no longer reaches the circle, and the margin leaps from 0.28 s to 1.57 s.`,
      scope: String.raw`**Units.** $\varphi_m/\omega_c$ needs radians. An angle in degrees gives a delay 57 times too long.
**A margin is the first loss.** “Stable below $\theta_m$” does not mean “unstable above”. The count of unstable roots after it comes from the rule in the idea; we checked it on this loop by simulation and by counting the roots with the argument principle.
**Loops that do not fall off.** If $|L|$ stays above 1 at high frequency, the smallest delay destroys stability; the theorem asks for more poles than zeros to rule this out. A loop that is unstable without delay is not covered.
**The pictures** are computed: no measured loop is shown. The resonant loop is made up, $L=1/s+cs/(s^2+0.2s+100)$, and is stable without delay for every $c\ge0$. The time picture assumes a straight line between samples 0.02 s apart (0.01 s in the second mode). The verdict in the text comes from the theorem, since near the margin a swing grows too slowly to be seen.
**Good margins, poor loop.** Åström and Murray advise the delay margin when a loop has several gain peaks at high frequency. Their Example 10.8 is another trap: one crossover, phase margin 70°, delay margin 3.0 s, and yet the curve passes −1 at a distance of only 0.27. See 7.7, and the light resonance in 7.12 and 7.13.
**Other views.** 4.9 draws the limit on gain and delay for integral control.`,
      viz: delayViz,
    },
    {
      num: '7.12', kind: 'Method', name: 'The Nichols chart',
      deps: ['ctrl-7.2'], see: ['ctrl-1.6', 'sig-6.9'], tags: ['Nichols chart', 'M-circles', 'loop shaping'],
      credit: 'Printed in James, Nichols & Phillips, 1947, in a section by E. H. Krohn; circles after A. C. Hall, 1943',
      refs: [`Franklin–Powell §6.9 ${GUIDE}`, 'James, Nichols & Phillips (eds) 1947, Theory of Servomechanisms, §4.11', 'A. C. Hall 1943 (not read; known from the 1947 book)', 'Åström–Murray 2020, Example 10.8'],
      links: { 'Theory of Servomechanisms': RADLAB, 'Åström & Murray': FBS },
      statement: String.raw`Plot the loop $L(i\omega)$ with its phase $\varphi$ across and its gain in decibels upward. On this sheet the closed loop $T=L/(1+L)$ has fixed contours. All loops with $|T|=M$ lie on
$$\begin{aligned}|L|&=\frac{\cos\varphi\pm\sqrt{\cos^2\varphi+q}}{q},\\ q&=M^{-2}-1,\end{aligned}$$
where only positive values count, and all with $\arg T=\psi$ on
$$|L|=\frac{\sin(\varphi-\psi)}{\sin\psi}.$$
For $M=1$ the first becomes $|L|=-1/(2\cos\varphi)$. The pattern repeats every 360° and is symmetric about −180°.
**Changing the gain slides the curve straight up or down.** If the closed loop is stable, the highest contour it touches is its resonance peak $M_r$.`,
      idea: String.raw`Solve $T=L/(1+L)$ for a given $T$: $L=T/(1-T)$, one point. Fix $|T|=M$ and turn $\arg T$: the point runs round a circle in the plane of $L$, with centre $-M^2/(M^2-1)$ and radius $M/|M^2-1|$. Taking the logarithm of $L$ bends the circles into the contours of the chart.
The gain is where the chart wins. In the plane of $L$ a new gain stretches the whole curve; in decibels it adds the same number everywhere. So one curve and one printed sheet serve for all gains.
**How far must the curve stay away?** For $M>1$ the contour is a loop round the critical point. It is widest at $-10\log_{10}(1-M^{-2})$ dB, where it reaches $\arcsin(1/M)$ to each side of −180°. A curve whose gain falls from very large to very small values must pass this level, and it clears the contour only if its phase is at least that far from −180° there. So if such a loop is stable and its phase never comes further than $\varphi_{\max}\le90^\circ$ from −180°, then $M_r\ge1/\sin\varphi_{\max}$. It can reach this value only if its best phase sits at the level of the widest place.`,
      caption: String.raw`**Slide the loop:** move the gain slider or pull the gold point. The green contour is the highest one the curve touches, and the curve $|T|$ beside it has its top at that height. Push the first loop over the red point, past 6.0 dB: the closed loop is unstable, and the contours lose their meaning. The second loop has a best gain in between: more **and** less gain both raise the peak. Set the light resonance to −8.4 dB: it touches a contour of 9.6 dB although its phase margin is 69.8°.
**Where the contours come from:** choose $M$ and the closed-loop phase, or drag the gold point. Circles on the right, bent contours on the left. At 0 dB the circle opens into a straight line.
**A design rule of 1947:** the loop falls by 40, then 20, then 40 dB per decade. Move the crossover along the middle section and find the lowest peak. Then change the length.`,
      scope: String.raw`**What a peak promises.** If the closed loop is stable and $|T|\le M$, the phase margin is at least $2\arcsin\frac1{2M}$: 41.5° for 3 dB, 29.0° for 6 dB. The widest reach of the contour, 45.1° and 30.1°, is not a promise.
**Stability first.** The chart gives $|L/(1+L)|$ for any curve. Whether that is a response must come from 7.4.
**When the bound fails.** The bound on $M_r$ in the text above needs both conditions. $(s+1)/(s(0.1s+1))$ comes 144.9° away from −180° and has no peak at all. $-0.1(s+1)/(s+2)$ is stable and stays within 19.5° of −180°, but its gain never reaches the level of the widest place: $|T|$ stays below 0.12 instead of above 3.
**The rule.** The 1947 book says that the best servo performance results when unity gain falls about a third of the section’s length from its high-frequency end. It says so after an example whose section is about 15 dB long, and does not define “best” there. We measure the closed-loop peak of the made-up loop $k(1+s)/(s^2(1+s/n))$ and find 35% for 15 dB, near the rule, but 45% for 6 dB and 17% for 40 dB. The curve is flat near its lowest point. The place of the crossover is the frequency where $|L|$ is exactly 1. Measured on the straight-line plot the best places are 31% for 15 dB, 42% for 6 dB and 15% for 40 dB. For this loop the least peak is $(n+1)/(n-1)$, with $20\log_{10}n$ the length.
**The name.** The book prints the chart as “decibel-phase-angle diagram”. Its footnote gives the section to E. H. Krohn; N. B. Nichols wrote other sections. None of our sources says who first drew it.
**Light resonance:** the loop of Åström and Murray’s Example 10.8, with their gain 0.38 left out and put back by the slider at −8.4 dB. All curves are computed here.`,
      viz: nicholsViz,
    },
    {
      num: '7.13', kind: 'Concept', name: 'Closed-loop bandwidth and resonance peak',
      deps: ['ctrl-7.1', 'ctrl-1.6'], see: ['sig-6.9', 'sig-6.12', 'ctrl-4.2', 'ctrl-4.3', 'ctrl-4.8'], tags: ['bandwidth', 'resonance peak', 'overshoot', 'phase margin'],
      refs: [`Franklin–Powell §6.6 ${GUIDE}`, 'Åström–Murray 2020, §10.3'],
      links: { 'Åström & Murray': FBS },
      statement: String.raw`Let the closed loop $T=L/(1+L)$ be stable with $T(0)\ne0$. Its **bandwidth** $\omega_b$ is the frequency above which $|T(i\omega)|$ stays below $|T(0)|/\sqrt2$ (−3 dB). Its **resonance peak** $M_r$ is the largest $|T(i\omega)|$, if that lies above $|T(0)|$.
Exactly, for **every** loop with a crossover $\omega_c$ and phase margin $\varphi_m$ there,
$$\begin{aligned}|T(i\omega_c)|&=\frac1{2\sin(\varphi_m/2)}\\ &\le\max_\omega|T|.\end{aligned}$$
For the **second-order loop** $L=\omega_n^2/(s(s+2\zeta\omega_n))$ all follows from the margin:
$$\begin{aligned}\omega_c&=\omega_n\sqrt{\cos\varphi_m},\\ \zeta&=\frac{\sin\varphi_m}{2\sqrt{\cos\varphi_m}},\\ M_r&=\frac1{2\zeta\sqrt{1-\zeta^2}},\end{aligned}$$
the last for $\zeta<1/\sqrt2$; above that there is no peak. For $\zeta<1$ the overshoot of the step is $e^{-\pi\zeta/\sqrt{1-\zeta^2}}$. For other loops these formulas are only a guide.`,
      idea: String.raw`**The exact line.** At the crossover $L$ lies on the unit circle, at the angle $\varphi_m$ from $-1$. So $|1+L|$ is the chord $2\sin(\varphi_m/2)$, and $|T|=1/|1+L|$ there. A small margin **forces** a high peak. Read backwards, a loop with $|T|\le M$ has $\varphi_m\ge2\arcsin\frac1{2M}$. The peak itself may lie elsewhere and be much higher.
**The second-order formulas.** With $\omega_n=1$, $|L|=1$ means $\omega_c^2(\omega_c^2+4\zeta^2)=1$, and $\tan\varphi_m=2\zeta/\omega_c$. Eliminate $\zeta$: $\omega_c^4(1+\tan^2\varphi_m)=1$, so $\omega_c^2=\cos\varphi_m$. For small margins $\zeta\approx\varphi_m/2$ in radians, which is $\varphi_m/115^\circ$; the rounder rule $\zeta\approx\varphi_m/100^\circ$ fits the middle range better.
**Why it is only a guide.** The margin is one number at one frequency. The step feels $T$ at all frequencies: extra poles, a slow zero, a delay or a second resonance change the closed loop and leave $\varphi_m$ alone.`,
      caption: String.raw`**The second-order loop:** lower the phase margin. The peak and the overshoot grow together. The green dot stays on or below the peak; at small margins they nearly meet. In the third picture the rule $\varphi_m/100$ follows the true damping up to about 65° and then falls behind.
**Many other loops:** every grey dot is a random loop with its own margin. Choose a loop and compare it with the orange curve at the same margin; the second picture shows where the compared number comes from. At 45° the second-order loop overshoots by 23.3%, $k/(s+1)^3$ by 41.0%. Switch to the peak: no dot lies below the green curve. The light resonance has a margin of 69.8° and a peak of 3.01, but overshoots by only 6%: peak and overshoot are different things too. Switch to the bandwidth: it is not the crossover frequency, but 1.4 to 2.2 times as high in these random loops.`,
      scope: String.raw`**The rule $\zeta=\varphi_m/100^\circ$** belongs to the second-order loop. Its error stays below 0.05 up to $\zeta=0.70$, $\varphi_m=65^\circ$. At $\zeta=1$ the margin is 76.3°, not 100°.
**Five loops with 45°.** Overshoot 23.3% for $1/(s(s+1))$ with its gain, 24.0% for $1/(s(s+1)^2)$, 41.0% for $1/(s+1)^3$, and for $(s+0.1)/(s^2(0.02s+1))$ 34.9% at the lower and 23.4% at the higher of the two gains that give this margin.
**Relative to what?** $k/(s+1)^3$ has no integrator, so its step ends at $T(0)<1$. On this page peak, bandwidth and overshoot are always taken relative to $T(0)$. The exact line above and the green curve against the margin use $|T|$ itself; the green dot on the closed-loop curve and the last sentence of the text divide it by $T(0)$, which gives a higher bound when $T(0)<1$.
**The random loops** follow a recipe, and another recipe gives another cloud: two to four real poles, one of them at 0 in half of the loops; the others, and in half of the loops one zero, between 0.1 and 10 rad/s, evenly in the logarithm; a gain that gives a margin between 10° and 75°, with one crossover only. They show that the margin does not decide the overshoot. They do not show how real loops are spread.
**The light resonance** is the loop of Åström and Murray’s Example 10.8. All curves are computed; none is measured. The step pictures use 1500 to 2000 samples; the overshoot is the highest sample.`,
      viz: bandwidthViz,
    },
  ],
};
