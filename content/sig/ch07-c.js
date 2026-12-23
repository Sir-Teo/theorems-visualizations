import { bandViz, branchViz, fillViz, thinViz } from './ch07c.viz.js';

const COURSE = 'https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/88091d72099a95e2c7ef89985804c701_MITRES_6_007S11_lec19.pdf';
const HEART = 'https://physionet.org/content/mitdb/1.0.0/', TERMS = 'https://opendatacommons.org/licenses/by/1-0/';
const VAID = 'https://authors.library.caltech.edu/records/x720m-mr760/files/VAIprocieee90.pdf?download=1';
const NOTICE = String.raw`The heart record is ten seconds of record 100 of the MIT-BIH Arrhythmia Database (G. B. Moody and R. G. Mark; PhysioNet, doi:10.13026/C2F305), under the Open Data Commons Attribution License 1.0, with its mean taken away. It serves as a signal here, not for medical reading.`;

export default {
  collection: 'sig', chapter: 7,
  items: [
    {
      num: '7.10', kind: 'Method', name: 'Downsampling and decimation',
      deps: ['sig-7.5'], see: ['sig-5.16', 'sig-6.2'], tags: ['sampling rate', 'aliasing', 'low-pass filter'],
      refs: ['Oppenheim–Willsky §7.5', 'Oppenheim, MIT RES.6-007 (2011), Lecture 19', 'Moody & Mark, MIT-BIH Arrhythmia Database'],
      links: { lecture: COURSE, data: HEART, licence: TERMS },
      statement: String.raw`Take a sequence $x[n]$ with $\sum|x[n]|<\infty$ and spectrum $X(e^{i\omega})=\sum_n x[n]e^{-i\omega n}$. **Downsampling** by a whole number $M$ keeps every $M$-th sample, $y[n]=x[Mn]$. Then for every $\omega$, with $\theta_k=(\omega-2\pi k)/M$,
$$Y(e^{i\omega})=\frac1M\sum_{k=0}^{M-1}X(e^{i\theta_k}).$$
The spectrum is stretched by $M$, laid down $M$ times, one turn apart, and divided by $M$. If
$$X(e^{i\omega})=0,\quad\tfrac{\pi}{M}\le|\omega|\le\pi,$$
the copies do not overlap and $x$ can be recovered from $y$. This condition is enough, but not necessary. Where copies do overlap, they add as complex numbers and the sum cannot be taken apart. **Decimation** means: first remove everything above $\pi/M$ with a low-pass filter, then downsample.`,
      idea: String.raw`Multiply $x[n]$ by a sequence that is 1 at multiples of $M$ and 0 elsewhere. That sequence is the mean of the $M$ waves $e^{2\pi ikn/M}$, so the product has the mean of $M$ shifted spectra. Dropping the zeros then renames time $Mn$ as $n$, and frequency $\omega/M$ becomes $\omega$.
In other words, a wave of frequency $\omega/M$ and one of frequency $(\omega+2\pi)/M$ take the same values at the kept samples. What the samples cannot tell apart, no later step can separate. So the filter must come **before** the thinning.
The filter does not save the fast detail. That is lost either way. Without the filter it comes back disguised as slow waves; with the filter it is simply gone.`,
      caption: String.raw`**A heart record:** real data, thinned from 360 to 30 samples a second at the start. Move the first kept sample: the heights of the beats change, because without a filter the result depends on which samples are caught. Turn on the filter. The beats become lower, yet the curve as a whole comes closer to the record, and the false waves nearly vanish. Then keep more samples.
**A made spectrum:** turn the filter off again. Choose a new frequency and see which old ones end there. Shrink $W$ until the copies part. Now set the spectrum **round π**: the condition above fails, and the copies still do not overlap. With $M=2$ these are exactly the samples of the spectrum round 0.`,
      scope: String.raw`**Not a better picture.** Without the filter the highest kept sample is often taller. It is not more faithful: it depends on the first sample kept. The lower peak after filtering is real detail removed: 43% of the record’s energy (about its mean) lies above 15 Hz, 6% above 30 Hz.
**The filter** for the record is ours: $20M+1$ taps, Hamming window, half height at 0.9 of the new limit. It is not ideal, so a little still folds. The filter in the made example is ideal, with a sharp edge.
**The curve** through the kept samples is the slowest one that repeats after ten seconds. “False waves” is the part of the record above the new limit, read at the kept samples. The strength plot shows means over 1 Hz, weighted with the time between samples, so there the factor $1/M$ does not appear; the made example shows it.
A spectrum in one higher band can also be thinned safely if it fits between the folds (7.14).
${NOTICE}`,
      viz: thinViz,
    },
    {
      num: '7.11', kind: 'Method', name: 'Upsampling and interpolation',
      deps: ['sig-7.4', 'sig-7.10'], see: ['sig-5.11'], tags: ['sampling rate', 'interpolation', 'image spectrum'],
      refs: ['Oppenheim–Willsky §7.5', 'Oppenheim, MIT RES.6-007 (2011), Lecture 19', 'Moody & Mark, MIT-BIH Arrhythmia Database'],
      links: { lecture: COURSE, data: HEART, licence: TERMS },
      statement: String.raw`To raise the rate by a whole number $L$, first put $L-1$ zeros after each sample of $x$. With $\sum|x[n]|<\infty$ the new sequence $x_e$ has the spectrum
$$X_e(e^{i\omega})=X(e^{i\omega L}).$$
It is the old spectrum squeezed by $L$, so $L$ copies now fit in one turn: the wanted one around 0 and $L-1$ **images**. An ideal low-pass filter with **gain $L$** and cutoff $\pi/L$ keeps the wanted copy. Its output passes through every old sample and has nothing above $\pi/L$:
$$y[n]=\sum_k x[k]\,\operatorname{sinc}\!\left(\frac{n-kL}{L}\right),$$
where $\operatorname{sinc}u=\sin(\pi u)/(\pi u)$. A change of rate by $L/M$ needs a single filter between the two steps, with cutoff $\min(\pi/L,\pi/M)$ and gain $L$.`,
      idea: String.raw`At the old places $x_e$ holds the old values, and the zeros add nothing to the sum: $\sum x[k]e^{-i\omega Lk}$ is the old spectrum read at $\omega L$.
Seen from the other side, a wave sampled at $n=kL$ only could be any of $L$ waves. The zeros give all $L$ the same weight, $1/L$ each. The filter chooses the slow one and multiplies by $L$ to restore its height.
Repeating each sample ($L$ equal taps) and joining samples by straight lines (a triangle of taps) are such filters too, only poor ones. Their gain is zero at $2\pi/L$ and its multiples, so images of slow tones are weak, but images of tones near half the old rate come through. A filter that looks at more samples on each side comes closer to the ideal.
No filter adds knowledge. The output is a smooth reading of the old samples.`,
      caption: String.raw`**One tone:** straight lines between the old samples are already a filter, and small images are left. Choose “no filter” to see what it had to work on: the tone and its images have equal height. Then compare the hold, the straight lines and the longer filter by the strongest image. Move the tone toward π: every filter gets worse, and the longer one needs more samples. Turn off the gain $L$ and the wave shrinks; turn it on again.
**A heart record:** it was filtered and thinned first, then filled in again. The green curve passes through the blue dots with every filter. Go from the hold to the lines to the longer filter and watch what it does **between** the dots: it closes in on the purple curve, the filtered record, while the strength above the dashed line drops. Then raise $L$: fewer old samples were kept, and the sharp peaks stay lost however good the filter is.`,
      scope: String.raw`The ideal filter needs all samples, past and future. The longer filter here is a sinc cut off after the chosen number of samples and shaped by a Hamming window; it still passes through every old sample, as the hold and the lines do.
The hold is drawn as a chain that repeats the newest sample. That also delays the signal by half an old step, about $(L-1)/2$ new samples, and the distances in the readout contain this delay. They are taken over all ten seconds; the picture shows one beat.
“Images” in the record means everything above the old half-rate. The tone is a bounded signal without a finite sum, so its spectrum consists of lines; the plot gives their amplitudes. Outside its ten seconds the record counts as zero.
${NOTICE}`,
      viz: fillViz,
    },
    {
      num: '7.14', kind: 'Theorem', name: 'Bandpass sampling',
      deps: ['sig-7.3'], see: ['sig-7.10'], tags: ['band-pass signal', 'sampling rate', 'noise'],
      credit: 'Kotelnikov, 1933 (by two low-pass parts); Raabe, 1939 (credited by Butzer and colleagues)',
      refs: ['Oppenheim–Willsky §7.3', 'Kwan 2024, Issues and New Results on Bandpass Sampling, Electronics 13:280', 'Kotelnikov 1933, English reprint 2006', 'Butzer et al. 2011', 'Vaughan, Scott & White 1991 (not read; known from Kwan 2024)'],
      links: { article: 'https://www.mdpi.com/2079-9292/13/2/280/pdf', kotelnikov: 'https://ufn.ru/ufn06/ufn06_7/ufn067f.pdf', history: 'https://sweet.ua.pt/pjf/PDF/Ferreira2011h.pdf' },
      statement: String.raw`Let $x$ be a real signal of finite energy whose spectrum lies in $F_L\le|f|\le F_H$, with $F_L>0$, and let $B=F_H-F_L$. Every such $x$ is determined by its samples at the uniform rate $f_s$ **if and only if** for some whole number $k$ with $1\le k\le F_H/B$
$$\frac{2F_H}{k}\le f_s\le\frac{2F_L}{k-1}.$$
For $k=1$ there is no upper limit. Then the copies of the spectrum fit beside each other and, with $t_n=n/f_s$ and $F_c=\tfrac12(F_L+F_H)$,
$$\begin{aligned}x(t)&=\frac1{f_s}\sum_n x(t_n)\,g(t-t_n),\\ g(t)&=2B\operatorname{sinc}(Bt)\cos(2\pi F_ct).\end{aligned}$$
Here $\operatorname{sinc}u=\sin(\pi u)/(\pi u)$. The rate is never below $2B$, and equals $2B$ only if $F_H/B$ is a whole number. In windows with even $k$ the copy next to zero is turned round.`,
      idea: String.raw`Cut the frequency axis into zones of width $f_s/2$. Sampling folds the axis like a strip of paper at every edge and lays all zones on the first one. If the whole band lies inside one zone, number $k$, nothing else lands on it. That means
$$(k-1)\frac{f_s}2\le F_L,\qquad F_H\le k\,\frac{f_s}2,$$
which is the condition above. Odd zones land the right way round, even zones reversed.
If a fold runs through the band, two different frequencies inside it land on the same place. Then two different signals of the class have the same samples, and no method can tell them apart. So the condition is also necessary.
The samples alone do not say which zone the signal came from. That knowledge must be given: a band-pass filter **before** the sampler guarantees it.`,
      caption: String.raw`**Map of rates:** drag the gold point, or use the sliders. Slide the rate down from 24 MHz and pass through the wedges: blue, orange, blue. In between the copies collide. 4.3 MHz works for 9.5–10.5 MHz; 4.0 MHz does not. Go down to 2.1 MHz: the lowest wedge is only a hair wide. Then ask for guard bands and see which wedges survive.
**Rebuild the signal:** the error is zero in every window. Just outside one it can stay tiny, because this signal has almost nothing at the edges of its band; other signals in the band are spoiled there. The slowest curve through the same samples is another signal altogether.
**Noise folds too:** lower the rate inside the windows. The band stays whole while the noise in it grows, unless a filter comes first.`,
      scope: String.raw`**Real rates drift.** Near $2B$ the windows are very narrow: for this band the last one runs from 2.10 to 2.111 MHz. The page rounds the ends of windows inwards. Guard bands are handled here by computing the windows for the widened band. Kwan (2024) reports errors in formulas for guard bands given by Vaughan, Scott and White (1991) and repeated in a textbook; that is this author’s claim, and we use no such formula.
**Finite energy** matters: a pure tone exactly at a closed edge can be lost, as in ordinary sampling.
**Another way.** In 1933 Kotelnikov wrote a band signal as a cosine and a sine at the middle frequency, each multiplied by a slow signal. Sampling the two slow signals at rate $B$ each needs $2B$ in all and has no window problem.
**Noise** is our own calculation for noise that is white from 0 to the chosen limit $F_n$ and for ideal filters. On average the folded noise is $F_n/(f_s/2)$ layers deep: 10.0 dB at 2.1 MHz and 6.9 dB at 4.3 MHz for $F_n$ = 10.5 MHz. The band itself may get a little more or less. The signals are made, not measured.`,
      viz: bandViz,
    },
    {
      num: '7.17', kind: 'Method', name: 'Polyphase decomposition and multirate filter banks',
      deps: ['sig-7.10', 'sig-7.11'], tags: ['polyphase', 'filter bank', 'perfect reconstruction'],
      credit: 'Croisier, Esteban & Galand, 1976 (alias cancelling); Smith & Barnwell and, separately, Mintzer, 1980s (exact rebuilding)',
      refs: ['Oppenheim–Willsky §7.5', 'Vaidyanathan 1990, Proc. IEEE 78(1), 56–93', 'FAU Erlangen, lecture slides on lifting (2017)', 'Croisier, Esteban & Galand 1976; Mintzer 1985; Smith & Barnwell 1986 (not read; known from Vaidyanathan)', 'LeGall & Tabatabai 1988; Daubechies 1988 (not read; names from the FAU slides)'],
      links: { tutorial: VAID, lifting: 'https://www5.cs.fau.de/fileadmin/lectures/2017w/Lecture.2017w.WTBV/lecture/lifting-short-ho.pdf', data: HEART, licence: TERMS },
      statement: String.raw`**Polyphase.** Any filter $H(z)=\sum_n h[n]z^{-n}$ with finitely many taps splits into $M$ **branches**:
$$\begin{aligned}H(z)&=\sum_{r=0}^{M-1}z^{-r}E_r(z^M),\\ e_r[n]&=h[nM+r].\end{aligned}$$
If only every $M$-th output is kept, each branch can run **after** the thinning, at the low rate.
**Two bands.** Filter $x$ with $H_0$ and $H_1$, keep every second value of each, put zeros back, filter with $F_0$ and $F_1$, and add. The output is $T(z)X(z)+A(z)X(-z)$ with
$$\begin{aligned}2T(z)&=H_0(z)F_0(z)\\&\quad+H_1(z)F_1(z),\\ 2A(z)&=H_0(-z)F_0(z)\\&\quad+H_1(-z)F_1(z).\end{aligned}$$
Every input comes back exactly, only $d$ samples late, if and only if $T(z)=z^{-d}$ **and** $A(z)=0$.`,
      idea: String.raw`An output that is kept, $y[m]=\sum_k h[k]\,x[mM-k]$, meets the input sample $x[n]$ only through taps with $k\equiv-n$ modulo $M$. So each input has work for one branch only. In general a filter whose taps are zero except at multiples of $M$ may change places with the thinning: $E(z^M)$ before it equals $E(z)$ after it. An arbitrary filter may not.
In the filter bank each half has aliases, since each keeps only every second value. Keeping every second value and putting zeros back gives $\tfrac12(U(z)+U(-z))$; follow this through both halves and the formula appears. The aliases of the two halves can be made opposite, so that they cancel in the sum. There are as many numbers in the two halves together as in the input.
Cancelling is only one of the two demands. The classic mirror pair, $H_1(z)=H_0(-z)$, $F_0=H_0$, $F_1=-H_1$, always has $A=0$, but with finite filters $T$ is a pure delay only in trivial cases.`,
      caption: String.raw`**Share the work:** each column is one input sample, each cell one multiplication. Start with “filter, then drop” and see how much is thrown away. Compute only what is kept, each output at once: the average falls, the peak does not. Polyphase brings the peak down to the average, and the outputs agree. Follow one branch: it wakes once in $M$ inputs.
**Split and rebuild:** send one pulse through and move it by one place. The shapes in the two bands change, yet the output is still one clean pulse, moved along with the input. Then change something: weaken one tap, flip a sign, round the high band. Last, take the mirror pair with nothing changed: its aliases cancel, and still the pulse does not come back clean.`,
      scope: String.raw`**What is saved.** With 48 taps and $M=4$, “filter, then drop” does 48 multiplications per input. Polyphase does 12. So does a direct filter that computes only the kept outputs, on average; its peak of 48 assumes that each output is worked out at once, when its last input arrives. That sum can also be spread, 12 multiplications at each of 4 inputs, if the output may come 3 samples later. So the saving of $M$ is in the work, against a design that computes what it discards, or in the peak speed, against one that works out each output at once.
**The filters.** The 5/3 pair, used on whole numbers for lossless compression, has $T=z^{-3}$, $A=0$, and symmetric taps. The name LeGall 5/3 follows the FAU slides; the original (LeGall and Tabatabai, 1988) was not read. The four-tap pair is Daubechies’ filter, D4 in the same slides (original of 1988 not read). It is orthonormal: its rebuilding filters are the splitting filters reversed in time. For a two-channel bank of real finite filters both properties together leave only trivial, Haar-like filters. The mirror pair is our own eight-tap design, not a published one.
**Names and signs.** The 1976 title says “perfect”, but not in today’s sense of exact rebuilding. Published signs of $F_1$ differ; test $T$ and $A$ before you trust a table, as we did for all three pairs. Credit for alias cancelling and exact rebuilding is given as Vaidyanathan (1990) gives it; the original papers were not read.
**Rounding** breaks exactness here, while |T| and |A| stay as they were. A different order of the steps, called lifting, rounds inside the 5/3 bank and still returns whole numbers exactly.
${NOTICE}`,
      viz: branchViz,
    },
  ],
};
