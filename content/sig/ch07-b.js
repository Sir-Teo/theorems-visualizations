// Signals & Systems, chapter 7, part b: 7.5 to 7.9. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { aliasViz, chainViz, filterViz, holdViz, wheelViz } from './ch07b.viz.js';

const MIT = 'https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/', L16 = `${MIT}bee6d28bf21c34b6d2329dc62321cbf9_MITRES_6_007S11_lec16.pdf`, L17 = `${MIT}4057518e4fe8d9c54ddb2ce64d869f94_MITRES_6_007S11_lec17.pdf`, L18 = `${MIT}9d7dd2f5a1a5281cbc6767e3e6188d8d_MITRES_6_007S11_lec18.pdf`;
const NOAA = 'https://tidesandcurrents.noaa.gov/disclaimers.html', NOAA_DATA = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=hourly_height&begin_date=20210101&end_date=20211231&datum=MSL&station=9414290&time_zone=gmt&units=metric&format=json&application=research';

export default {
  collection: 'sig', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Phenomenon', name: 'Aliasing',
      deps: ['sig-7.2', 'sig-1.6'], see: ['imaging-1.5', 'art-7.9', 'energy-5.8'], tags: ['sampling', 'aliasing', 'tides', 'satellite altimetry'], credit: 'Schlax & Chelton, 1994 (tides that turn up as slow waves in TOPEX/Poseidon data)',
      refs: ['Oppenheim–Willsky §7.3', 'Oppenheim 2011, MIT RES.6-007, Lecture 16', 'Chen & Ezraty 1997, Ann. Geophysicae 15, 1478', 'Schlax & Chelton 1994 (abstract)', 'NOAA CO-OPS, station 9414290, hourly heights 2021–2023 and harmonic constants'],
      links: { 'MIT lecture 16': L16, 'tides seen by three altimeters': 'https://angeo.copernicus.org/articles/15/1478/1997/angeo-15-1478-1997.pdf', 'aliased tides, abstract': 'https://ntrs.nasa.gov/citations/19950049121', 'tide gauge data': NOAA_DATA, 'tidal constants': 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/9414290/harcon.json?units=metric', 'terms of use': NOAA },
      statement: String.raw`Read a tone of frequency $f$ at the instants $n/f_s$. Every whole multiple of the **sampling rate** $f_s$ can be taken off without changing a single sample:
$$\begin{aligned}&\cos\!\Bigl(2\pi f\tfrac{n}{f_s}+\varphi\Bigr)\\&\quad=\cos\!\Bigl(2\pi f_a\tfrac{n}{f_s}+\varphi\Bigr),\end{aligned}$$
$$f_a=f-f_s\,\Bigl[\frac{f}{f_s}\Bigr],$$
where $[\,\cdot\,]$ is the nearest whole number. The **signed alias** $f_a$ lies between $-f_s/2$ and $f_s/2$. If $f$ is above $f_s/2$, the samples cannot be told from those of the slower tone $|f_a|$. When $f_a$ is negative, that tone has its phase turned round, from $\varphi$ to $-\varphi$. At $f=f_s/2$ both signs fit, and even the height of the samples depends on the phase.`,
      idea: String.raw`Between two samples the phase of the tone grows by $2\pi f/f_s$. A cosine does not notice whole turns, so only the part of a turn that is left counts. More than half a turn forwards looks like less than half a turn backwards: that is the minus sign. As $f$ climbs, the alias climbs to $f_s/2$, jumps to $-f_s/2$ and climbs again. If you count only $|f_a|$, the frequency seems to be folded up and down like a paper strip.

Nothing has been damaged, and nothing has been added: aliasing is not noise. Each sample is a true value of the tone. It is the claim “the signal changes slowly” that is wrong, and no later treatment of the samples alone can test that claim.

The tide shows it in earnest. The moon’s half-day tide, called M2, goes round every 12.42 hours. The satellite TOPEX/Poseidon came back over the same spot every 9.9156 days. In that time M2 makes 19.16 turns. The whole turns are lost; 0.16 of a turn remains, so M2 comes back as a wave of about 62 days.`,
      caption: String.raw`**One tone:** 8 Hz passes for −2 Hz. Go down to 3 Hz: now the orange tone is the input itself. Then climb. Past 5 Hz the alias jumps to the minus side, slows down, stops at 10 Hz and starts again. At 5 Hz turn the phase to 90°: every sample is zero. **A tide read too rarely:** these are readings of a *tide gauge*, taken as often as a satellite passes. Follow the gold dots on the blue tide, then look for the slow orange wave. Switch to ERS: the sun’s tide S2 disappears. Try your own interval, for instance one day. **Telling tides apart:** each bar is as wide as the record’s power to separate. Its place across counts; its height inside the row only keeps the six apart. (What sticks out left of zero is width, not a frequency.) Make the record longer: the last bars of TOPEX/Poseidon part after 3 years, M2 and N2 of ERS after 8.7, S2 and K1 of Geosat after 12.3. K1 and P1 of ERS never part.`,
      scope: String.raw`**The rule** holds for one endless tone and evenly spaced, exact readings. Several tones fold one by one; aliases that meet add up with their phases. For a real tone the sign is a reversal of phase. A true direction of turning needs a wheel or a complex signal (7.6).

**The data** are 26,280 hourly sea levels at San Francisco, 2021 to 2023, from NOAA CO-OPS (public domain; our derived extract, no official product). They are not altimeter data. We read them every 9.9156, 17.0505 or 35 days, straight between the hours. The bay shapes these tides, so the heights are local. With 9.9156 days the strongest single waves lie near 62, 173 and 46 days, with 0.57, 0.43 and 0.29 m: the places of M2, K1 and O1. The smaller peaks beside them are partly leakage from the short record.

**The curve** gives the best single wave at each frequency (least squares with a constant), so neighbours disturb each other. Its two ends are left out, since three years cannot fix a height there. In a joint fit of eight waves M2 gets 0.56 m, as in the hourly record.

**The rule for the bars,** that two waves need a record of one full beat between them, is a rule of thumb. Less can do with very clean data.

**Why it matters.** Five of the six aliases for TOPEX/Poseidon (all but K1) are shorter than 90 days and can be taken for real changes of the ocean. ERS passed at a fixed solar time, so S2 is always caught at the same height. K1 and P1 both come back once a year there, like the seasons. Our alias periods agree with the table of Chen and Ezraty to 0.01 day, except for P1 seen by Geosat, whose 4,466 days hang on the last digits of the tide’s speed.`,
      viz: aliasViz,
    },
    {
      num: '7.6', kind: 'Phenomenon', name: 'The wagon-wheel effect',
      deps: ['sig-7.5'], see: ['psych-7.6', 'sig-1.6'], tags: ['sampling', 'aliasing', 'film', 'motion'], credit: 'For the disputed effect in steady light: Schouten, 1967; Purves, Paydarfar & Andrews, 1996',
      refs: ['Oppenheim–Willsky §7.3', 'VanRullen, Zoefel & Ilhan 2014, Phil. Trans. R. Soc. B', 'Schouten 1967 (not read; known from VanRullen, Reddy & Koch 2005)', 'Purves, Paydarfar & Andrews 1996, PNAS 93, 3693 (abstract)', 'VanRullen, Reddy & Koch 2005, PNAS 102, 5291', 'Kline & Eagleman 2008, J. Vision', 'Kline, Holcombe & Eagleman 2004 (not read; known from Kline & Eagleman 2008)', 'W3C, Understanding WCAG 2.2, criterion 2.3.1'],
      links: { 'film and perception, 2014': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3965168/', 'steady light, 1996': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC39674/', 'attention as sampler, 2005': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC555984/', 'against sampling, 2008': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2856842/', 'flash safety': 'https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html' },
      statement: String.raw`A wheel with $q$ equal spokes makes $r$ turns per second and is filmed with $F$ frames per second. The picture repeats after every $1/q$ turn, so the camera samples a pattern of frequency $qr$. If each spoke is joined to the **nearest** spoke in the next frame, the wheel seems to turn at
$$r_a=r-\frac Fq\Bigl[\frac{qr}{F}\Bigr]$$
turns per second; a minus sign means backwards. The wheel stands still whenever $r$ is a multiple of $F/q$. At $qr/F=\tfrac12$ both directions fit.

A single **mark** on the rim repeats only after a full turn. For it, put $q=1$: it can run forwards while the spokes run backwards.

All speeds $r+kF/q$, $k$ any whole number, give the same frames.`,
      idea: String.raw`This is folding (7.5) with a visible sign. The angle of a wheel is a phase, and a wheel, unlike a tone on one wire, shows which way its phase turns.

Take $q=4$ and $F=24$. At 5 turns per second the wheel moves on by $5\cdot 4/24=0.83$ of a spoke gap per frame. The nearest spoke is then 0.17 of a gap *behind*, so the wheel seems to go backwards once a second. At 6 it stands still; at 7 it creeps forwards.

One film cannot tell $r$ from $r+F/q$. A second film at another rate leaves out other speeds. For whole frame rates $F$ and $G$, exact readings of both agree only for speeds that differ by multiples of $\operatorname{lcm}(F,G)/q$. That is how the true speed can be worked out from two false ones, as long as the readings are good enough.`,
      caption: String.raw`**Frames side by side:** look at the eight frames before you press play. Heavy blue is one spoke; it really runs forwards. Orange joins nearest spokes. Raise the speed from 2.9 to 3.1 turns per second and watch orange tip over; go to 6, then to 7. Paint a mark: it keeps going forwards until 12. The dashed line is what a film that showed the true speed would give. Open the shutter: the spokes smear, but the orange speed stays. At 6 turns per second and 100% each spoke is smeared over exactly one gap, and only grey is left. **Two films, one speed:** each bar is a speed that would give the same film. At first only one speed is green. Let the readings be wrong by 0.2 and its neighbours pass too. Set film B to 30, which shares the factor 6 with 24: a second speed fits, however exact you read. Set both rates equal, and nothing is gained.`,
      scope: String.raw`**The film.** The formula needs equal spokes, a steady speed and very short exposures. “Nearest” is a rule about what viewers tend to see, not about film. A shutter open for the share $s$ of a frame smears each spoke over $360\,rs/F$ degrees. We darken each direction by the share of the open time during which a spoke covers it. If the smear is a whole number of spoke gaps, every direction gets the same share: the film then shows no motion at all, whatever the formula says. That is geometry; we read no source on real shutters. The frames here are computed, not filmed. Your own screen samples too, so the play button shows only two frames per second. That also keeps the picture far below three flashes per second.

**By daylight** a wheel can seem to reverse as well, with no camera. Why is disputed, and the film formula does not settle it. VanRullen, Reddy and Koch (2005) name Schouten (1967) as the first to describe it in an experiment. Purves and colleagues (1996) took it as a sign that we see motion in a series of episodes, as in a film. VanRullen and colleagues found it strongest at about ten repeats per second and almost gone without focused attention; their model takes 10 to 20 samples per second. Kline, Holcombe and Eagleman (2004) report that two alike patterns, turning side by side, do not reverse together. Kline and Eagleman (2008) find that two motions laid over each other in one small place mostly reverse independently as well, and that patterns without a regular spacing reverse too, though less often. They hold that competing motion detectors explain it better than snapshots, and leave open that attention might sample single objects. VanRullen, a party to the dispute, writes in 2014 that most of the disagreement is now about where the wrong signals come from. So ten per second is the best *stimulus* rate, not a proven frame rate of the brain. Under electric light, flicker of the lamp may be another cause. More in psych-7.6.`,
      viz: wheelViz,
    },
    {
      num: '7.7', kind: 'Method', name: 'Anti-aliasing filters',
      deps: ['sig-7.5', 'sig-6.2'], see: ['sig-6.7', 'sig-6.13', 'imaging-1.5'], tags: ['sampling', 'filters', 'analogue-to-digital conversion'],
      refs: ['Oppenheim–Willsky §7.3', 'Oppenheim 2011, MIT RES.6-007, Lecture 18', 'MIT-BIH Arrhythmia Database Directory, Introduction (digitization)', 'Filter orders: computed here from the closed formulas; no primary source on them was read', 'NOAA CO-OPS, station 9414290, hourly heights 2021–2023'],
      links: { 'MIT lecture 18': L18, 'how the ECG tapes were filtered': 'https://archive.physionet.org/physiobank/database/html/mitdbdir/intro.htm', 'tide gauge data': NOAA_DATA, 'terms of use': NOAA },
      statement: String.raw`Everything above half the sampling rate folds into the band below it. So the filter must stand **in front of** the sampler. To protect a band up to $f_p$, it must be strong from $f_s-f_p$ on, because that is where tones start to fold into the band. The room for its slope is
$$f_p\;\ldots\;f_s-f_p .$$
Allow a loss of at most $A_p$ decibels up to $f_p$ and demand at least $A_s$ from $f_s-f_p$ on. With
$$s=\frac{f_s-f_p}{f_p},$$
$$d^2=\frac{10^{A_s/10}-1}{10^{A_p/10}-1},$$
the least order is, rounded up,
$$n\ge\frac{\ln d}{\ln s}\ \text{(Butterworth)},$$
$$n\ge\frac{\operatorname{arcosh}d}{\operatorname{arcosh}s}\ \text{(Chebyshev)}.$$
An elliptic filter never needs a higher order, and for a steep slope a clearly lower one. No filter behind the sampler can replace it.`,
      idea: String.raw`After sampling, a tone at $f_s-9$ and a tone at $9$ kHz give the same numbers up to a phase. A filter that works on the numbers must treat them alike: it keeps both or drops both. In front of the sampler they are far apart, and a filter can choose.

The order counts the energy stores of the filter, for instance its coils and capacitors. A **Butterworth** filter has the gain
$$|H|^2=\frac1{1+\varepsilon^2(f/f_p)^{2n}},$$
with $\varepsilon^2=10^{A_p/10}-1$.
Setting it equal to the demanded loss at $f_s-f_p$ and solving for $n$ gives the first formula. A **Chebyshev** filter puts the polynomial $T_n(f/f_p)$ in place of the power. It uses up the allowed loss as ripple in the band and falls faster. An **elliptic** filter spends ripple on both sides. With $K$ the complete elliptic integral, $k=1/s$, $k_1=1/d$ and $k'=\sqrt{1-k^2}$, it needs
$$n\ge\frac{K(k)\,K(k_1')}{K(k')\,K(k_1)}.$$
Sampling faster widens the free band $s$, and the order drops quickly. A digital filter can then finish the job: oversampling makes the analogue filter easy, not needless.`,
      caption: String.raw`**Three tones:** the unwanted tone at 37 kHz turns up at 7.1 kHz. Put the filter *before* sampling and raise its order. Then put it *after*: it sees only the false place, and orange stays wrong. Move the tone to 35.1 kHz: it lands on the wanted 9 kHz. **The tide again:** gold are the readings. *Before*: average each reading over the 25 hours around it. The false wave goes, the real one stays. *After*: average several readings. Now the red and the blue curve are one curve, and both waves shrink together. **How steep must it be?** Read off the least orders at 44.1 kHz, then raise the sampling rate.`,
      scope: String.raw`**What the orders mean.** They depend on where the edge of the band is measured: here at a loss of 1 dB, not 3 dB. For a band up to 20 kHz at 44.1 kHz and 60 dB they are 41, 14 and 7; for 96 dB 63, 20 and 10. With four times the sampling rate, 96 dB needs only 6, 5 and 4. The rule protects the band up to 20 kHz and nothing else: between 20 and 22.05 kHz false tones may still be strong. Steep filters also delay the tones near the edge by different amounts, which can blur sharp sounds (6.13). Order says nothing about noise or cost.

**Three tones** uses ideal samples and a Butterworth filter that loses 1 dB at 20 kHz. The filter after sampling has the same gain and phase curve below half the sampling rate; a real digital one would differ slightly.

**The tide.** Hourly values at San Francisco from NOAA CO-OPS (public domain; our derived extract), read every 9.9156 days. Each averaged reading takes in as many hours after it as before it, which a finished record allows; a filter at work can use only the past and answers later. The false wave is fitted together with the aliases of K1 and O1. The real wave is added by us and has exactly the length of the false one. That is the hard case. If you knew that no real wave of that length exists, you could remove it afterwards, which is what tide models do for satellites. With 25 hours 0.03 m is left, though M2 alone would leave only 0.004 m. Read the same daily means four times a day and 0.01 m remains. So most of that rest is weather of a few days, which gets through this gentle filter and folds as well.

**A documented chain:** the ECG tapes of the MIT-BIH database were filtered to 0.1–100 Hz and then read 360 times a second. Half that rate is 180 Hz, so their free band reached from 100 to 260 Hz.`,
      viz: filterViz,
    },
    {
      num: '7.8', kind: 'Model', name: 'Zero-order hold and sinc droop',
      deps: ['sig-7.4', 'sig-5.11'], see: ['ctrl-2.9', 'sig-6.5'], tags: ['reconstruction', 'digital-to-analogue conversion', 'sinc'], credit: 'Stated by W. R. Bennett, 1948, who calls it the aperture effect and points to earlier use by Nyquist, 1928',
      refs: ['Oppenheim–Willsky §7.2', 'Bennett 1948, Bell System Tech. J. 27, 446, p. 455', 'Oppenheim 2011, MIT RES.6-007, Lecture 17'],
      links: { 'Bennett 1948 (scanned text)': 'https://archive.org/download/bstj27-3-446/bstj27-3-446_djvu.txt', 'MIT lecture 17': L17 },
      statement: String.raw`A **zero-order hold** keeps each sample as a constant level until the next one arrives, for the sampling period $T=1/f_s$. This equals sending the impulse train of samples through a filter whose impulse response is a box of height 1 and length $T$. Its response, divided by $T$, is
$$\frac{H(f)}{T}=\frac{\sin(\pi fT)}{\pi fT}\;e^{-i\pi fT}.$$
A tone of frequency $f<f_s/2$ leaves the hold as

(a) the same tone, weaker by $\sin(\pi fT)/(\pi fT)$ and late by $T/2$: the **droop**;

(b) **images** at $kf_s\pm f$, $k=1,2,\ldots$, each weighted by the same curve at its own frequency.

At $f=f_s/2$ the droop would be $2/\pi$, a loss of 3.92 dB.`,
      idea: String.raw`A box is the difference of two steps, one period apart. Its transform is the sinc curve of 5.11. The delay is the distance from the start of the box to its middle, half a period: a held value is on average half a period old.

Sampling has already put copies of the tone around every multiple of $f_s$ (7.2). The hold weakens them but does not remove them, except exactly at the multiples, where the curve is zero. The corners of the staircase are these images.

Bennett wrote in 1948 that the loss reaches 3.9 dB at half the sampling rate and can be corrected by an equalising network. The same can be done with numbers, before the hold. Replace each sample $x[n]$ by
$$\begin{aligned}&(1+2a)\,x[n]\\&\quad-a\,x[n-1]-a\,x[n+1].\end{aligned}$$
The gain is $1+2a-2a\cos(2\pi fT)$: one at zero, larger towards $f_s/2$. With $a=(\pi/2-1)/4\approx 0.1427$ the loss at $f_s/2$ is undone exactly, but in between the gain is up to 1.45 dB too high. With $a=0.0758$ it stays within 0.315 dB of flat up to $0.4f_s$, where the bare hold loses 2.42 dB.`,
      caption: String.raw`**The staircase:** move the tone from 0.1 to 0.45. Orange, the part of the staircase at the tone’s own frequency, sinks and stays half a period late. The red images come closer and grow. Switch on *draw the images as waves*: blue is orange plus red. **Mend the droop:** raise $a$ and watch green become flat inside the orange band, or let the page find the best value. Then widen the band to 0.5: three numbers no longer suffice. In the second picture every correction, the exact inverse too, lifts the images as well.`,
      scope: String.raw`**The numbers.** 3.92 dB is the loss at half the sampling rate, not at the edge of a real band. For 20 kHz at 44.1 kHz it is 3.17 dB. The image of a tone at $0.1f_s$ lies 19.08 dB below the drooped tone, and 19.23 dB below the tone before the hold.

**What a correction cannot do.** The exact inverse, $\pi fT/\sin(\pi fT)$, exists only inside the band. It is infinite at multiples of $f_s$, where the hold leaves nothing to restore. It lifts noise in the band as well. Since it is made of numbers it repeats with $f_s$, so it lifts the images too. Removing them is the task of a smoothing filter after the hold.

**The staircase is not what digital sound sounds like.** It is the output of the hold alone; the smoothing filter follows. Real holds also have finite edges and small errors, which we leave out. The tone is endless and already sampled without error or rounding. “Best” for $a$ means: smallest largest departure from 0 dB in the chosen band, with three numbers and gain one at zero frequency.`,
      viz: holdViz,
    },
    {
      num: '7.9', kind: 'Method', name: 'Discrete-time processing of continuous-time signals',
      deps: ['sig-7.3', 'sig-7.8', 'sig-2.3'], see: ['sig-6.1', 'ctrl-2.9'], tags: ['digital filters', 'sampling', 'time invariance'],
      refs: ['Oppenheim–Willsky §7.4', 'Oppenheim 2011, MIT RES.6-007, Lecture 18'],
      links: { 'MIT lecture 18': L18 },
      statement: String.raw`Sample $x(t)$ every $T=1/f_s$, send the numbers through a linear time-invariant digital filter with frequency response $H_d$, and rebuild a continuous signal by ideal reconstruction. Suppose that

- $x$ contains nothing at $f_s/2$ or above,
- the numbers are not rounded,
- the rebuilding is ideal: hold, exact correction of the droop, sharp cut at $f_s/2$.

Then the whole chain is one linear time-invariant **analogue** filter,
$$H_c(f)=H_d\bigl(e^{\,i2\pi f/f_s}\bigr)$$
for $|f|<f_s/2$, and $H_c(f)=0$ from there on.
The digital filter knows only $f/f_s$. Change the sampling rate, and the same numbers give a filter with another cut-off in hertz.`,
      idea: String.raw`Follow one tone. Sampling turns $e^{i2\pi ft}$ into the sequence $e^{i\Omega n}$ with $\Omega=2\pi f/f_s$. The digital filter multiplies it by $H_d(e^{i\Omega})$. For $|f|<f_s/2$ the rebuilding returns the tone with the same factor. Linearity carries this over to sums of tones, and to every finite-energy signal in the band.

Above $f_s/2$ the first step fails. The numbers are those of the alias $f_a$, so the chain answers with $H_d$ at $f_a$, *at the wrong frequency*. As the tone sent in climbs, the pass band seems to repeat around every multiple of $f_s$. In the MIT lecture a real system without an anti-aliasing filter does this.

Such a chain is still linear but no longer time-invariant. Send the tone later by $\tau$: its phase shifts by $2\pi f\tau$, but the output, a tone at $f_a=f-kf_s$, should shift by $2\pi f_a\tau$. If $A$ is the height of the output, and $f_a$ is neither $0$ nor $\pm f_s/2$, the two answers differ by up to
$$2A\,\bigl|\sin(\pi k f_s\tau)\bigr|,$$
which is zero only for special delays such as whole sampling periods. (At $f_a=0$ the output is a constant whose height follows the phase, so the height itself changes with the delay. At $\pm f_s/2$ it changes too.) There is a milder way out: aliasing does no harm where the digital filter lets nothing through.`,
      caption: String.raw`**Tone by tone:** each dot on the right is one tone sent through the whole chain and measured. Raise the frequency from 0.5 to 2 kHz: the low-pass stops it, as promised. Go on to 9.5 kHz: a red tone of 0.5 kHz comes out. Switch on the first filter: it is gone. Then switch it off and change the sampling rate: the dashed cut-off moves along the axis. **Send it later:** a tone of 9.5 kHz is sent twice, the second time half a sampling period later. If the chain treated all times alike, orange would lie on green; it does not. Now close the gap in three ways: make the delay exactly one period; or go back to half a period and lower the tone below 5 kHz; or return to 9.5 kHz and switch on the first filter.`,
      scope: String.raw`**The simulation.** The numbers are computed sample by sample. The staircase of the hold is split into its exact Fourier lines, everything at $f_s/2$ and above is cut, and the droop and delay of the hold are undone. The tone has been on for ever, so no start-up is shown. The low-pass has 61 numbers (a windowed sinc, cut-off at 0.1 of the rate); it delays every tone by 30 sampling periods. The mean of five and half the step, $(x[n]-x[n-1])/2$, are shorter. The anti-aliasing filter here is ideal: it removes everything from $f_s/2$ on. A real one needs a free band (7.7).

**The conditions matter.** Without the band limit the statement is false, however good the digital filter is. The weaker condition is enough for this one filter only: inputs may fold as long as they fold into frequencies where $H_d$ is zero. Our low-pass is small there, not zero. Rounding the numbers adds an error that depends on the signal, and the chain is then no longer exactly linear. The dots leave out tones at $f_s/2$ and its odd multiples, since the height of their samples depends on their phase.

**Not the same thing:** designing a digital filter by sampling the impulse response of an analogue one. That method starts from a given filter and has aliasing of its own.`,
      viz: chainViz,
    },
  ],
};
