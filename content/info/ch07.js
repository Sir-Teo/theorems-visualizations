// Information & Coding Theory, chapter 7: 7.1–7.3. Views in ch07.viz.js, models in ch07a.model.shared.js.
// Rates are bits per source letter, distortions are means per letter, logarithms have base 2.
import { codesViz, rateViz, binaryViz } from './ch07.viz.js';

const S48 = 'https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf', S59 = 'https://gwern.net/doc/cs/algorithm/information/1959-shannon.pdf', PW = 'https://people.lids.mit.edu/yp/homepage/data/itbook-export.pdf';
const CT = (q) => `Cover–Thomas §${q} (syllabus guide; not read for this page)`;

export default {
  collection: 'info', chapter: 7,
  title: 'Rate–distortion theory',
  summary: String.raw`Lossy compression trades bits for fidelity. The rate–distortion function $R(D)$ says how good the trade can be: it is the least number of bits per symbol that keeps the average distortion at or below $D$. It has closed forms for a biased coin and for a Gaussian source, and long random codebooks come as close to it as one likes. With several Gaussian components, reverse water-filling shares out the bits. Practical methods come from the engineering side: Lloyd’s algorithm places the levels of a quantizer, k-means does the same for vectors, and transform coding first packs the energy of a signal into few numbers. The Blahut–Arimoto algorithm computes the bound itself for any finite source and any table of costs.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Distortion measures and lossy codes',
      deps: ['info-4.1'], see: ['info-6.2', 'cg-5.13', 'sig-7.12', 'art-7.10'], tags: ['lossy compression', 'distortion', 'quantization', 'covering codes'],
      credit: 'Shannon, 1948 (average of a distance function) and 1959 (cost matrix, codes used backwards)',
      refs: [CT('10.2'), 'Shannon 1948, A Mathematical Theory of Communication, §27', 'Shannon 1959, Coding Theorems for a Discrete Source With a Fidelity Criterion, IRE Int. Conv. Rec. 7 (read in a reprint, pp. 325–327 and 340–342)'],
      links: { 'Shannon 1948': S48, 'Shannon 1959 (scan)': S59 },
      statement: String.raw`A **distortion measure** gives each pair of letters a cost $d(x,y)\ge0$, the price of writing $y$ where the source had $x$. For words of $n$ letters one takes the mean,
$$d(x^n,y^n)=\frac1n\sum_{i=1}^n d(x_i,y_i).$$
A **lossy code** of length $n$ is a list of $M$ code words $c(1),\dots,c(M)$ and an encoder $f$ that picks a number for each source word. Only this number is stored. The code has the rate and the distortion
$$\begin{gathered}R=\frac1n\log_2M,\\D=\mathbb E\,d\big(X^n,c(f(X^n))\big).\end{gathered}$$
Both are counted **per source letter**. The letters $y$ may come from another alphabet than the letters $x$. The cost need not be a metric: it may be unsymmetric, and even the best $y$ may cost something. For given code words the best encoder picks the cheapest one.`,
      idea: String.raw`In 1948 Shannon argued that every reasonable way to judge the fidelity of a system, for an ergodic source, comes down to the average of a function of the message and its copy. The function is up to the user: it says which errors matter. The theory only needs its values.
The measure enters twice. It decides which code word is nearest, and it decides where the code words should stand. Take all signal values that share one code word. With squared error the best place for that word is their mean, with absolute error their median, and with a cost of 1 for every wrong letter the most frequent letter. A copy that is best for one measure is in general not best for another.
Long words help because a code word can serve a whole neighbourhood of source words. Four code words suit all words of four bits with 0.1875 errors per bit. If one kept two bits and guessed the other two, 0.25 of all bits would be wrong at the same rate.`,
      caption: String.raw`**Build a code:** press on a word to make it a code word or to drop it; the slider and the button do the same. Every other word is written as the cheapest code word. The gold dot starts above the green ones. Can you find four words that bring $D$ down to 0.1875? “Best code of this size” shows a solution, found by trying all sets. Then let a lost 1 cost ten times as much: with one code word, 1111 is now the best, although every word was equally good before. Change the share of ones and repeat.
**Try longer words:** fair coin flips, the bits kept in the file, and the copy. Compare the majority of 2 and of 3: the same share of errors, but the longer word needs less rate. The Hamming codes come nearer to the blue floor as they grow.
**Change the measure:** move the two levels until the squared error is least, then switch to the absolute error. The best level moves from 0.798 to 0.674. If only errors above ½ count, it moves to 0.5. No level is best for all three.`,
      scope: String.raw`**First view.** All 65,535 sets of code words are compared for the chosen costs, so “best” is exact for words of four bits and for a rate counted as $\tfrac14\log_2M$. If words are used unequally often, coding the numbers themselves can save more bits; this is not counted here (it is in 7.3). At a tie between code words the first one is taken, which does not change $D$. For fair bits, codes with 9 to 15 of the 16 words are worse than the dashed line: words of four bits are too short to gain there. The choice of the factor 10 follows an example of Shannon’s from 1959, where a missed “emergency” costs ten times a false alarm.
**Second view.** Error-correcting codes are used **backwards**: what is normally the decoder becomes the encoder. Shannon plotted the majority codes for 2 to 5 letters and Hamming codes for 3 to 31. The majority of 7 and the Golay code are added here. All averages $D$ are exact; the share in the stretch shown is one random sample and differs from it. We do not claim that these are the best codes of their lengths.
**Third view.** The signal values are independent draws from a standard Gaussian. The curves are the exact means over the whole law, not over the sixty samples. The levels are kept symmetric and each sample goes to the level of its own sign.
**The floor** is the rate–distortion function of the next lesson. That no code of any length passes it is part of the theorem in 7.5.
**A number is not a judgement.** Shannon also named measures weighted by frequency and measures based on the ear. Two pictures with the same squared error can look very different, and nothing in the theory chooses the measure for you.`,
      viz: codesViz,
    },
    {
      num: '7.2', kind: 'Definition', name: 'Rate–distortion function',
      deps: ['info-7.1', 'info-2.5'], see: ['info-5.2', 'info-5.7', 'info-2.9'], tags: ['rate–distortion', 'mutual information', 'convexity', 'test channel'],
      credit: 'Shannon, 1948 (definition) and 1959 (name, discrete theory)',
      refs: [CT('10.2'), 'Shannon 1948, A Mathematical Theory of Communication, §28', 'Shannon 1959, Coding Theorems for a Discrete Source With a Fidelity Criterion (read in a reprint, pp. 327–331, 341–344)'],
      links: { 'Shannon 1948': S48, 'Shannon 1959 (scan)': S59 },
      statement: String.raw`Let a source draw independent letters $x$ from a finite alphabet with chances $p(x)$, and let $d(x,y)$ be the cost of writing $y$. A **test channel** $q(y\mid x)$ turns each letter into a random copy $Y$. The **rate–distortion function** is
$$R(D)=\min_{q:\ \mathbb E\,d(X,Y)\le D} I(X;Y).$$
The source law stays fixed; only the channel varies. The function starts at the least possible cost and is 0 from $D_{\max}$ on:
$$\begin{aligned}D_{\min}&=\sum_x p(x)\min_y d(x,y),\\D_{\max}&=\min_y\sum_x p(x)\,d(x,y).\end{aligned}$$
In between it is **convex** and strictly decreasing. If for each $x$ the only letter without cost is $y=x$, then $R(0)=H(X)$.`,
      idea: String.raw`**Why information.** A copy that costs little must depend on the source, and $I(X;Y)$ measures how much. The minimum asks for the loosest tie that still keeps the budget. That this number is also what codes need is the theorem of 7.5; here it is a definition.
**Why convex.** Take two channels and use the first with chance $1-\lambda$, the second with chance $\lambda$. The cost is linear in the channel, so it lands on the chord. Mutual information is convex in the channel when the source is fixed (2.9), so it lands on the chord or below. If the two channels were optimal for their budgets, the curve lies below their chord. One consequence: a channel that no small change can improve is already the best.
**Compare capacity.** There the channel is fixed and the input law varies; information is concave in that law, and one takes the maximum (5.7).
**Why it ends.** Whoever may spend $D_{\max}$ always writes the one letter that is cheapest on average and sends nothing.`,
      caption: String.raw`**Find the cheapest channel:** each point of the square is a channel. Drag the gold point, or use its two sliders, to the place with the least colour outside the hatched part. On the right your point never falls below the curve. The least one lies where a line of equal information just touches the budget line. Set $p=0.1$ and let a lost 1 cost 10: with a budget of 0.9 it is best to write 1 every time, though ones are rare.
**Other costs:** let the copy use a third letter “?” at cost 0.25. Raise the budget: up to $D=0.080$ it is never written, then the curve runs straight to $D_{\max}=0.25$. Make “?” cost 0.5 and it becomes useless. With all errors alike, add letters and see the curve rise. In the last case even a perfect channel has to pay 1.
**Mix two channels:** copying and inverting are both perfect records, but an even mixture of them says nothing: the orange line sags from the chord down to 0. Two one-sided channels show a smaller sag. With “copy and always ‘?’” there is no sag, because the copy itself shows which channel was used.`,
      scope: String.raw`**The channel is a thought.** Its randomness is not noise that a coder adds. A real encoder can be a fixed rule; what the test channel describes is how source and copy go together when words are long.
**$D_{\max}$ is not the largest cost** in the table. With fair bits and “?” at 0.25 it is 0.25, although a wrong bit costs 1.
**Exact solutions.** The curves on this page come from closed formulas and from the exact equations for two letters, not from an iteration. The tests of this chapter compare them with an independent run of the algorithm of 7.10. The letters of the source are equally likely in the second view; in the last case (−1, 0, 1 written as ±½) Shannon gives the cost table, and the equal chances are our choice.
**A misprint.** For $b$ equally likely letters with cost 1 for every error, the reprint of Shannon’s 1959 paper that we read prints on p. 341
$$\begin{gathered}\log_2b+D\log_2D\\{}+(1-D)\log_2\tfrac{1-D}{b-1}.\end{gathered}$$
At $D=0$ this gives $\log_2\frac b{b-1}$ instead of $\log_2b$. His own general solution leads to
$$\begin{gathered}R(D)=\log_2b-h(D)\\{}-D\log_2(b-1)\end{gathered}$$
for $D\le1-1/b$, with $h$ the binary entropy, and 0 beyond. This is what we draw.
**Words change.** Shannon calls the curve “convex downward”; today one says convex. In 1948 the rate was counted per second, here per letter.
**Not covered.** For infinite alphabets the minimum may have to be replaced by a greatest lower bound, and sources with memory need words instead of letters.`,
      viz: rateViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Rate–distortion of a binary source',
      deps: ['info-7.2', 'info-1.3'], see: ['info-5.3', 'info-5.10', 'info-4.6'], tags: ['binary source', 'hamming distortion', 'backward channel', 'counting'],
      credit: 'Shannon, 1959 (fair bits)',
      refs: [CT('10.3'), 'Polyanskiy & Wu, Information Theory: From Coding to Learning, §26.1.1 (book PDF of 16 August 2024)', 'Shannon 1959, Coding Theorems for a Discrete Source With a Fidelity Criterion (read in a reprint, p. 340)'],
      links: { 'Polyanskiy–Wu': PW, 'Shannon 1959 (scan)': S59 },
      statement: String.raw`Let a source draw independent bits with $P(1)=p$, and let every wrong bit cost 1. With $h(x)=-x\log_2x-(1-x)\log_2(1-x)$,
$$R(D)=h(p)-h(D)$$
for $0\le D\le\min(p,1-p)$, and $R(D)=0$ for larger $D$.
For $D<\min(p,1-p)$ the best test channel is simple when read **backwards**: the copy $Y$ is drawn first and the source is $X=Y\oplus Z$. Here $Z$ is independent of $Y$ and equals 1 with chance $D$. The copy then has the share of ones
$$P(Y=1)=\frac{p-D}{1-2D}.$$
If $p<\tfrac12$ and $D>0$, this is **less** than $p$. Read forwards, from source to copy, the channel is symmetric only for $p=\tfrac12$ or $D=0$.`,
      idea: String.raw`**No channel does better.** Let $Z=X\oplus Y$ mark the errors, with $P(Z=1)\le D\le\tfrac12$. Whoever knows $Y$ knows $X$ exactly when they know $Z$, so
$$\begin{aligned}I(X;Y)&=h(p)-H(Z\mid Y)\\&\ge h(p)-H(Z)\\&\ge h(p)-h(D).\end{aligned}$$
**One channel reaches it.** Both signs become equalities if $Z$ is independent of the copy and has $P(Z=1)=D$. Such a $Y$ exists if its share $r$ of ones solves $r(1-D)+(1-r)D=p$. This gives the formula above, and $r$ lies between 0 and 1 as long as $D\le\min(p,1-p)$.
**Beyond that** one writes the more frequent letter every time and has a share $\min(p,1-p)$ of errors, for no bits.
**Why the copy has fewer ones.** Rare letters are costly to describe. A good code gives up many of them and spends its bits where they save more errors. For fair bits, Shannon noted, $1-h(D)$ is also the capacity of the symmetric channel with error rate $D$ (5.3).`,
      caption: String.raw`**Run the channel backwards:** areas are shares of all letters. On the left, both columns have the same share $D$ of wrong letters. On the right the same areas are sorted by the source: with $p=0.2$ and $D=0.1$, 43.8% of the ones are lost but only 1.6% of the zeros change. Flip both source letters alike instead and the gold point rises above the curve; only at $p=\tfrac12$ does it stay on it. Go back to *the best one* and raise $D$ to $p$: the bits run out.
**Choose the code words:** with $p=0.2$ and $D=0.1$ again, suppose all code words have the same share of ones. Move it from 20%, as in the source, to 12 or 13% (the theorem says 12.5%), and the bits needed fall. Going much lower costs more again, or nothing comes close enough. Longer words bring the counted values nearer to the limit. The dots jump up and down because for every second share the last allowed error cannot be used.
**Try real codes:** a block with a single rare letter is written without it, all others are kept. This beats the simple way at every length. At $p=0.2$ the Hamming codes with 7 and 15 letters, good for fair coins, do **worse** than the simple way.`,
      scope: String.raw`**The formula must be cut off.** Beyond $\min(p,1-p)$ the expression $h(p)-h(D)$ is negative at first and means nothing.
**$R(0)=h(p)$** speaks of an average share of errors that tends to 0. It is not the size of one particular file.
**Second view.** One counts how many source words with exactly the share $p$ of ones a single code word can serve. All code words with the same share of ones serve equally many, so the number of code words is at least the total divided by this number. This is a **lower bound** for codes that serve every such word. That it can be reached for long words, up to a vanishing rate, needs a further argument and is taken up in 7.5. For a small budget the count for 100 letters can lie below $R(D)$, because only words with exactly this share of ones are served. The budget is rounded down to whole letters, and the drawing of 100 letters is sorted; a real word is mixed.
**Third view.** The rate is the entropy of the code word divided by the length of the block, exactly computed. By 4.6 it can be approached by coding the numbers of many blocks together. “The simple way” codes a share $1-D/\min(p,1-p)$ of the letters without loss and writes the frequent letter for the rest. Neither the majority nor the Hamming codes were made for a biased source, and better codes for it exist.
**What is assumed.** The bits are independent and $p$ is known. A cost of 1 for either error is essential: with unequal costs the backward channel is no longer symmetric (first view of 7.2).
**Sources.** We read the proof in Polyanskiy and Wu for $p\le\tfrac12$; the other half follows by exchanging 0 and 1. The numbers are computed here.`,
      viz: binaryViz,
    },
  ],
};
