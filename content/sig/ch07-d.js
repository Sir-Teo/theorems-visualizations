// Signals & Systems, chapter 7, part d: 7.12, 7.13 and 7.16. Views in ch07d.viz.js, models in ch07d.model.shared.js, data in ch07d.data.shared.js.
import { bitsViz, fewViz, loopViz } from './ch07d.viz.js';

const TEMES = 'https://web.engr.oregonstate.edu/~temes/ece627/Lecture_Notes/';

export default {
  collection: 'sig', chapter: 7,
  items: [
    {
      num: '7.12', kind: 'Model', name: 'Quantization noise: about 6 dB per bit',
      deps: ['sig-7.1'], see: ['sig-5.9', 'sig-7.19', 'num-1.7'], tags: ['quantization', 'signal-to-noise ratio', 'dither'], credit: 'Bennett, 1948 (a full treatment; the paper itself cites earlier work)',
      refs: ['Lathi ch. 8', 'Bennett 1948, Bell Syst. Tech. J. 27, 446', 'Widrow, Kollár & Liu 1996, IEEE Trans. Instrum. Meas. 45(2)', 'Widrow & Kollár, Quantization Noise, App. J (digital dither)', 'Schuchman 1964; Lipshitz, Wannamaker & Vanderkooy 1992 (on dither; not read)', 'Moody & Mark, MIT-BIH Arrhythmia Database (the record)'],
      links: { 'Bennett 1948': 'https://archive.org/download/bstj27-3-446/bstj27-3-446_djvu.txt', 'statistical theory': 'https://isl.stanford.edu/people/widrow/papers/j1996statisticaltheory.pdf', 'digital dither': 'https://home.mit.bme.hu/~kollarzs/quantization/digital_dither.pdf', 'the heartbeat record': 'https://physionet.org/content/mitdb/1.0.0/', 'how it was digitized': 'https://archive.physionet.org/physiobank/database/html/mitdbdir/intro.htm', 'licence of the record': 'https://opendatacommons.org/licenses/by/1-0/' },
      statement: String.raw`A converter with $b$ bits has $2^b$ levels, a step $D$ apart. Each sample is moved to the nearest one, so the error lies between $-D/2$ and $D/2$.

**Model:** treat this error as noise, spread evenly over that range, with no link to the signal and equal power at all frequencies. Its power is then
$$\frac1D\int_{-D/2}^{D/2}e^2\,de=\frac{D^2}{12}.$$
For a sine that just fills the range, signal power over error power is
$$\tfrac32\,4^{\,b}=6.02\,b+1.76\ \text{dB}.$$
Each bit adds about **6 dB**. The rule is an approximation for many bits and a signal that wanders over many steps. The error is no true noise: the signal **determines** it.`,
      idea: String.raw`**Where the rule comes from.** A sine that fills the range has height $A=2^bD/2$ and power $A^2/2=4^bD^2/8$. Divide by $D^2/12$. One more bit halves the step and quarters the error power: 6.02 dB.

**Why the error looks random.** While the signal crosses a step, the error runs straight from one end of its range to the other. Many crossings, sampled at unrelated places, give all values equally often. With few steps the slow turn at the top of the sine spoils this. With exactly 8 samples per cycle there are only 8 errors, repeated for ever: a few loud tones.

**Why dither works.** Work in steps. Let $x$ lie a part $d$ above the level below it. Add a random number, uniform over one step, and round: the result is the upper level with chance $d$, the lower with chance $1-d$. So the average is exactly $x$, and the mean square error is $d(1-d)$. That still depends on $x$. Add a second such number first (the sum has a triangular spread, two steps wide). It makes $d$ itself uniform, so the error power is
$$\frac1{12}+\int_0^1 d(1-d)\,dd=\frac1{12}+\frac16=\frac14.$$
This is **three times** $1/12$, for every $x$.`,
      caption: String.raw`**Take bits away:** the staircase coarsens, while the error, counted in steps, keeps its size. The dots climb beside the dashed rule; at 1 bit it is 1.3 dB too kind. Then make the sine small at 8 bits. Switch to the heartbeat and drop bits from real codes: the model holds at first and fails at 6. **Break the noise picture:** with exactly 8 samples per cycle, move the starting phase and watch the power swing. Then choose the ratio that does not repeat and take 8 bits: the error spreads into thousands of weak lines. **Add dither:** with triangular dither the average of 200 passes follows a sine of only 0.4 steps. Choose “nothing”: the sine vanishes, and no averaging helps. Uniform dither brings it back too, but its error power changes with the input: see “Error power: the price”.`,
      scope: String.raw`The rule needs equal steps, a sine at full scale, no overload, and the whole band up to half the sampling rate. It is a property of this test signal, not of "$b$ bits": other shapes have another constant, and a sine 20 dB lower loses 20 dB. "No correlation" is weaker than "independent".

**Two quantizers.** The sine in the first two views is rounded to levels half a step from zero, so that $2^b$ levels are symmetric. The heartbeat and the dither view round to whole steps, so zero is a level. A shift of half a step turns one into the other. In the second view the sine stands at 0.999 of full scale, so no sample falls on the edge of the range.

**Exact conditions.** Widrow, Kollár and Liu prove that the moments agree with those of independent uniform noise when the signal's characteristic function vanishes beyond a limit set by the step. No bounded signal meets that exactly. A flat spectrum needs a further condition on pairs of samples.

**Dither does not hide the error.** Triangular dither fixes its mean and its power, not its whole distribution. Subtracting the dither again after rounding is another scheme, not shown. When whole-number codes are shortened in a computer, the dither has steps too, and the book chapter shows that it cannot remove all bias.

**The heartbeat** is ten seconds of record 100, MIT-BIH Arrhythmia Database (G. B. Moody and R. G. Mark, PhysioNet, doi 10.13026/C2F305, ODC-By 1.0): 11-bit codes of 5 µV. It is not for medical use. For whole numbers the model is $(4^k-1)/12$. The variance leaves out a bias of about half a code, which comes from rounding halves upward. The true voltage is unknown, so nothing here says how good the converter was.`,
      viz: bitsViz,
    },
    {
      num: '7.13', kind: 'Method', name: 'Oversampling and noise shaping (sigma–delta)',
      deps: ['sig-7.12', 'sig-7.10'], see: ['sig-6.2', 'sig-7.19'], tags: ['sigma-delta', 'noise shaping', 'oversampling', 'idle tones'], credit: 'Inose, Yasuda & Murakami, 1962 (the name delta-sigma); a loop of this kind is in a patent Brahm filed in 1961; Candy, 1974',
      refs: ['Oppenheim–Willsky §7.5', 'Lathi ch. 8', 'Daubechies & DeVore 2003, Annals of Math. 158, 679', 'Schreier, second- and higher-order modulators (slides, ECE 627)', 'Temes, first-order delta-sigma ADC (slides, ECE 627)', 'Razavi 2016, IEEE Solid-State Circuits Mag. (history)', 'Daubechies, DeVore, Güntürk & Vaishampayan 2006, IEEE Trans. Inf. Theory 52, 874 (cites Cutler’s patent)', 'Inose, Yasuda & Murakami 1962; Brahm’s patent; Candy 1974 (not read; known from Razavi)'],
      links: { 'proved bounds': 'https://annals.math.princeton.edu/wp-content/uploads/annals-v158-n2-p09.pdf', 'second order': `${TEMES}2nd_Higher_Order.pdf`, 'first order and tones': `${TEMES}First_Order_DS_ADC.pdf`, history: 'https://www.seas.ucla.edu/brweb/papers/Journals/BRSpring16DeltaSigma.pdf' },
      statement: String.raw`Sample far faster than needed, but keep only one bit per sample. The **first-order loop** carries a running sum $u$ of input minus output:
$$\begin{aligned}q_n&=\operatorname{sign}(u_{n-1}+f_n),\\u_n&=u_{n-1}+f_n-q_n,\end{aligned}$$
with $\operatorname{sign}(0)=+1$. If $|f_n|\le1$ for all $n$ and $|u_0|\le1$, then $|u_n|\le1$ for ever. So for averaging weights $w_j\ge0$ with sum 1 that rise once and fall once,
$$\begin{aligned}&\Bigl|\sum_j w_j\,(q_{n+j}-f_{n+j})\Bigr|\\&\qquad\le 2\max_j w_j.\end{aligned}$$
**This is proved, for every such input.** Twice as many bits in the average halve the limit: 6 dB.

The **linear model** promises more. It takes the rounding error as white noise and filters it by $(1-z^{-1})^L$ for a loop of order $L$. The noise left in the band then falls by $6L+3$ dB per doubling of the rate.`,
      idea: String.raw`**Why the sum stays bounded.** If $|u|\le1$ and $|f|\le1$, then $u+f$ lies between $-2$ and $2$. Taking away its sign brings it back to within $\pm1$.

**Why averages are right.** Since $f_n-q_n=u_n-u_{n-1}$, the sum with weights $w_j$ can be rearranged: the differences move from $u$ to $w$. What remains is at most the total rise and fall of the weights, which is twice their peak. A window of $W$ bits shaped like ours has peak $2/W$, so the limit is about $4/W$.

**Why the noise goes up.** The error of the output is the *change* of $u$ from step to step. A change is small for slow parts and large for fast ones: its spectrum is multiplied by $2\sin(\pi f)$, with $f$ in cycles per sample. The loop makes no less error. It moves it to where the filter will remove it.

**Why constant inputs sing.** Take $f=a/b$ in lowest terms with $u_0=0$. After $n$ steps, $u_n$ equals $na/b-n$ up to an even number, and it lies in $[-1,1)$, so $n$ alone fixes it. The loop repeats as soon as $na/b-n$ is even: after $b$ steps if $a$ and $b$ are both odd, else after $2b$. A repeating pattern has lines, not noise.`,
      caption: String.raw`**Inside the loop:** the bits are dense where the sine is high. Average more of them and the worst error falls, below the red limit. Raise the sine above 1, or cut the feedback, and the gap between the sums runs off. Without feedback a longer average may also miss less, but only because it blurs the square wave of the bits. **Where the noise goes:** compare no loop, one and two sums. The dashed line is the model; the gold band is what we keep. Raise the oversampling and read the gain per doubling. Then set the sine near full scale: the second order suffers. **A constant input:** the input 1/100 leaves a tone in the band. Double the oversampling and it falls outside. Then take 25/100: the bits repeat after 8. Set the row length to 8 and the columns stand straight.`,
      scope: String.raw`All loops run in **whole numbers** (full scale is $2^{20}$ units, or $b$ units for an input $a/b$), so no rounding of the computer breaks a pattern.

**The noise model is false for one bit, yet useful.** The error is neither white nor unrelated to the input. For a sine at half scale our runs lie about 3 dB above the model for order 1 and 3 to 4 dB below it for order 2, while the gain per doubling agrees: about 9 and 15 dB, as the model says. For constant inputs the gain is not promised at all: the error depends wildly on the input. With no loop the model promises 3 dB per doubling. The bare sign of a sine gains nothing.

**Measured how.** 65,536 bits, a tone near a quarter of the band, a soft (Hann) window, the mean of four starting phases. The values scatter: at half scale, runs of 16,384 to 262,144 bits differ by up to about 2 dB for order 1 and 1 dB for order 2, and single starting phases by up to 6 dB. The gain per doubling was 8.5 to 9.1 dB for order 1 and 14.8 to 14.9 dB for order 2. A pure tone has no density: the height of its line in the spectrum grows by 3 dB when the record is twice as long. The third view keeps an ideal band and uses the exact lines of the pattern. A real chain filters, then keeps every $M$-th value (7.10).

**The proof.** Daubechies and DeVore prove a limit of the same kind for band-limited signals with $|f|\le1$: the error of the rebuilt signal is at most a constant over the oversampling rate. The constant depends on the smooth rebuilding filter. Our version for averages follows the same steps. For inputs with $|f|\le a$ for some $a<1$ they also build loops of every order $k$, with a proved limit of $C\lambda^{-k}$ at oversampling rate $\lambda$. Here $C$ depends on $k$, on $a$ and on the filter; for order 2 their bound on the inner state grows without limit as $a$ nears 1. The second-order loop here is not one of those: no limit is claimed for it. Schreier warns that some inputs below 30% of full scale can drive it unstable.

**Credit.** Razavi traces the name and the forward integrator to Inose, Yasuda and Murakami. Among works on sigma–delta conversion Daubechies and colleagues (2006) also cite a US patent of 1960 by C. C. Cutler (2,927,962), which we did not read. Both word orders, delta–sigma and sigma–delta, are in use.`,
      viz: loopViz,
    },
    {
      num: '7.16', kind: 'Theorem', name: 'Compressed sensing: sparse signals below the Nyquist rate',
      deps: ['sig-7.3', 'sig-7.15'], see: ['opt-5.13', 'nla-2.11', 'sig-7.19'], tags: ['compressed sensing', 'sparsity', 'ℓ¹ minimisation', 'duality'], credit: 'Candès, Romberg & Tao, 2006; Donoho, 2006',
      refs: ['Oppenheim–Willsky ch. 7', 'Candès, Romberg & Tao 2006, Robust uncertainty principles (arXiv math/0409186)', 'Candès & Wakin 2008, IEEE Signal Process. Mag.', 'Candès 2008, C. R. Acad. Sci. Paris I 346, 589', 'Donoho & Tanner 2009, Observed universality (arXiv:0906.2530)', 'Amelunxen, Lotz, McCoy & Tropp, Living on the edge (arXiv:1303.6672)', 'Tang, Bhaskar, Shah & Recht, Compressed sensing off the grid (arXiv:1207.6053)', 'Donoho 2006, Compressed sensing (not read; known from Candès & Wakin)', 'Donoho & Elad; Gribonval & Nielsen (the coherence bound; not read, proved here directly)'],
      links: { 'the theorem': 'https://arxiv.org/pdf/math/0409186', introduction: 'http://authors.library.caltech.edu/10092/1/CANieeespm08.pdf', 'a condition without chance': 'https://www.numdam.org/item/10.1016/j.crma.2008.03.014.pdf', 'where success ends': 'https://arxiv.org/pdf/0906.2530', 'the curve': 'https://arxiv.org/pdf/1303.6672', 'off the grid': 'https://arxiv.org/pdf/1207.6053' },
      statement: String.raw`A signal is a sum of few tones from a **known list** of $N$. We know its values at $m<N$ times. Many signals fit. Choose the one with the smallest sum of sizes:
$$\min_x\sum_j|x_j|\quad\text{with}\quad Ax=b.$$
**Theorem** (Candès, Romberg and Tao; times and frequencies change places). Let $f\in\C^N$ be made of tones $e^{2\pi ijn/N}$ from a fixed set $T$. Keep each of the $N$ times independently with probability $\tau$. Choose $M>0$. If
$$|T|\le\alpha(M)\,\frac{\tau N}{\log N},$$
then with probability at least $1-O(N^{-M})$ the smallest sum is reached by $f$ alone.

The constant $\alpha(M)$ is small, about $1/(29.6(M+1))$. At $N=128$ the theorem promises **nothing**. What you see here works far better than what is proved.`,
      idea: String.raw`**Why sizes and not energy?** Least energy spreads the signal over many small tones, because squares punish one large value most. The sum of sizes has no such wish: its smallest value sits at a corner, where most $x_j$ are zero.

**How to be certain in one case.** Suppose numbers $y_i$, one per measured time, give each tone a weight $z=A^{\mathsf T}y$ with $|z_j|\le1$. Then every fit obeys
$$b\cdot y=x\cdot z\le\sum_j|x_j|.$$
A fit that reaches $b\cdot y$ is therefore the smallest. The plot shows this **certificate**: $z_j=\pm1$ at the tones found. If $|z_j|<1$ at all others, and the found columns of $A$ are independent, no other fit does as well.

**A sure bound, without chance.** Let $M_A$ be the largest $|a_i\cdot a_j|/|a_j|^2$ for two different columns of $A$. If $Ah=0$, then $|h_j|\le M_A\sum_{i\ne j}|h_i|$. So any $k$ entries hold less than half of the sum of $|h|$ if
$$k<\tfrac12\Bigl(1+\frac1{M_A}\Bigr).$$
Adding $h$ to a signal with $k$ tones then always raises its sum. For 64 random times of 128 this proves one or two tones; about 24 usually succeed. **No conflict with the sampling theorem:** that one rebuilds *every* signal of a band, by a linear formula. This needs few tones, a known list and a search.`,
      caption: String.raw`**Recover one signal:** blue stems should land in the green rings. Compare least squares: it passes through every gold point and misses the tones. Add tones until recovery fails; the certificate still holds, but now for a wrong signal. Draw other times and tones. **When does it work?** Below the grey steps each spot of the map is 100 trials; above them there are more tones than measured times, and the search must fail. Run trials of your own at the gold point, then measure at even steps or in one burst: fewer succeed. The red line, low on the map, shows what the simple bound guarantees, the green line where success usually ends. **Tones between the bins:** at shift 0 all is well. A small shift is enough to spoil it, and more measured times help only little by little.`,
      scope: String.raw`**The page** uses $N=128$ cosines, at 0, 0.5, … 63.5 Hz, on 128 grid times in one second. All tones have a crest at time 0, so each is one unknown number; a free phase would make it two. Places, signs and sizes (0.5 to 1.5) are drawn by chance. The theorem is about complex tones, so it does not cover this case word for word. Candès and Wakin give a version for other pairs of bases, with an unstated constant and "nearly all" sign patterns. No noise is added. Another theorem covers noise, but its condition cannot be checked in practice for a given $A$, so we do not claim it here.

**The search** follows the exact path of solutions as a penalty on the sum shrinks to zero. We compared it with a second method (ADMM). The checks under the picture are computed afresh from $A$.

**The sure bound** is known as the coherence bound and is credited to Donoho and Elad and to Gribonval and Nielsen. We did not read their papers; the proof above is complete in itself.

**The map** shows chance, not proof: with 100 trials a share near one half is uncertain by about ±10 points. The green curve is a theorem only for matrices of Gaussian random numbers as they grow without limit (computed from Amelunxen and colleagues). For random times it is an observation: Donoho and Tanner saw many kinds of matrices follow it, but could reject exact agreement at finite size. It speaks of typical tones, not of all.

**Bad cases exist.** The paper's own example is a comb of $\sqrt N$ spikes: leave out just the multiples of $\sqrt N$ among the frequencies, and all data are zero. For **complex** tones on the grid and no noise, $2k$ consecutive samples are in principle enough for $k$ tones, though not by this search. For our cosines even that can fail. Tones of a whole number of Hz are mirror images about the middle of the second, so a burst there measures each value twice: 8 samples tell no more than 4.

**Off the grid** no signal is sparse in the list. A finer list makes neighbouring columns nearly alike. Tang and colleagues prove recovery without a grid for random phases and tones far enough apart, by another method. Donoho and Tanner write: "We can violate the usual ‘sampling theorem’ (n ≥ N) with impunity!" Their own inverted commas and the (n ≥ N) show what is meant: fewer equations $n$ than unknowns $N$. The theorem of 7.3 stands.`,
      viz: fewViz,
    },
  ],
};
