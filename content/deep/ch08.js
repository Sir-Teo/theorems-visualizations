// DEEP chapter 8, part a: 8.1 to 8.3. Views in ch08.viz.js, models in ch08a.model.shared.js, two photographs in ch08.data.shared.js.
import { shareViz, shiftViz, slideViz } from './ch08.viz.js';

const GBC = 'https://www.deeplearningbook.org/contents/convnets.html', DV = 'https://arxiv.org/pdf/1603.07285', GDL = 'https://arxiv.org/pdf/2104.13478', KT = 'https://arxiv.org/pdf/1802.03690', ISL = 'https://arxiv.org/pdf/2001.08248', KAY = 'https://arxiv.org/pdf/2003.07064', L89R = 'http://yann.lecun.com/exdb/publis/pdf/lecun-89.pdf';
const GUIDE = (s) => `${s} (syllabus guide; not read for this page)`;

export default {
  collection: 'deep', chapter: 8, title: 'Convolution, symmetry and graphs',
  summary: String.raw`A picture of a cat is still a picture of a cat when the cat sits further to the left. Convolutional networks build this symmetry into their wiring. A linear map on a ring commutes with shifts exactly when it is a circular convolution: one small set of weights, used at every place. From this follow sparse connections, few numbers to learn, and a receptive field that grows with depth. Pooling adds a rough invariance, but skipping pixels can alias fine detail and break the symmetry it relies on. The chapter tests these ideas on small networks trained for these pages and on two landmark papers, of 1989 and 2012. The same thought then leads to other symmetries: quarter turns of a picture, and renumbering the nodes of a graph. Message-passing networks respect the second by construction, and that sets a limit: starting from equal features, they tell apart no more graphs than the Weisfeiler–Lehman test.`,
  items: [
    {
      num: '8.1', kind: 'Definition', name: 'Discrete convolution and cross-correlation',
      deps: ['rca-8.13', 'sig-3.1'], see: ['fa-6.30'], tags: ['convolution', 'cross-correlation', 'filters'], credit: 'Form used in deep learning: Goodfellow, Bengio & Courville, 2016',
      refs: ['Goodfellow §9.1', 'Goodfellow, Bengio & Courville 2016, pp. 328–329', 'Dumoulin & Visin 2016, p. 8', GUIDE('Prince §10.2')],
      links: { 'Goodfellow, Bengio & Courville, chapter 9': GBC, 'Dumoulin & Visin 2016': DV, 'Watkins, The Domes (CC0)': 'https://clevelandart.org/art/2002.44', 'Famin, Study of a Birch Tree (CC0)': 'https://clevelandart.org/art/1994.93' },
      statement: String.raw`Let $x$ (the signal) and $w$ (the **kernel**) be real sequences on the integers with finitely many non-zero values. Their **convolution** is
$$(x*w)(t)=\sum_a x(a)\,w(t-a).$$
Their **cross-correlation**, with $w$ sliding over $x$, is
$$(w\star x)(t)=\sum_a x(t+a)\,w(a).$$
Both lay the kernel on the signal, multiply and add. Convolution flips the kernel first.
For a picture $I$ and a kernel $K$ the two are
$$\begin{aligned}&\sum_{m,n}I(i-m,\,j-n)\,K(m,n),\\&\sum_{m,n}I(i+m,\,j+n)\,K(m,n).\end{aligned}$$
Here the flip turns **both** axes: a half turn, not a mirror image. The two operations agree for every picture exactly when $K(m,n)=K(-m,-n)$.
**Names.** Many deep-learning libraries compute the second and call it convolution.`,
      idea: String.raw`**Why flip at all?** Put $a\to t-a$ in the first sum: $x*w=w*x$. The flip buys this symmetry between the two factors. Without it, swapping the factors reflects the result: $(w\star x)(t)=(x\star w)(-t)$. For $x=(1,2,3)$ and $w=(1,0,2)$ convolution gives $(1,2,5,4,6)$ in both orders. Cross-correlation gives $(2,4,7,2,3)$ one way and $(3,2,7,4,2)$ the other way.
**Why networks need not care.** Convolution with $K$ is cross-correlation with the turned $K$. If the kernel is learned, training with one operation can reach whatever training with the other reaches: the learned numbers are just turned.
**What the number means.** The output is the dot product of the kernel with the patch below it. Take weights $+1$ where a letter has ink and $-1$ where it has none. The score is then at most the amount of ink, and reaches it only on an exact copy.
**As a matrix.** In one dimension each row is the row above, moved by one place: a Toeplitz matrix. With wrap-around it is circulant (8.2).`,
      caption: String.raw`**Five numbers:** move the window and follow products and sum. Then choose “convolution”: the kernel turns round and most sums change. Compare the green and the teal row. With convolution they are equal at every $t$; with cross-correlation one is the mirror image of the other. Change any number and look again. Press “Kernel (1, 2, 1)”: now both operations give the same sum in each window. **Find the letter:** with cross-correlation the F is found as written; with convolution, in its half turn. Switch on the half turn beforehand, and convolution finds the upright F again. Switch it off and try T, which is its own mirror image: the operations still differ. For S, which is its own half turn, they agree. **A photograph:** the first kernel, “Relief”, looks lit from one corner, and from the opposite one after a change of operation. “Edges” gives exact negatives, “Blur” no difference. Then change single weights. You can also tap the page, the picture or the numbers.`,
      scope: String.raw`**Real numbers only.** For complex signals, cross-correlation also takes the complex conjugate of $w$.
**Where the output is written** is a convention. In the first view it stands at $t$, as in the formulas: at the left end of the window for cross-correlation, at the right end for convolution. For letters and photographs it stands at the middle of the window.
**Edges.** The list is continued by zeros. Page and photograph use whole windows only, so their outputs are smaller: 15 × 15 instead of 19 × 19, and 158 × 158 instead of 160 × 160.
**“Commutes” is about sequences.** For whole windows of a picture, or for a layer of a network, nobody swaps picture and kernel. The book adds that the property is usually not important for a network.
**The grey scale** of the filtered photograph is the same for both operations. It leaves out the lowest and the highest 1% of the values, which are drawn as plain black and white.
**This chapter** uses cross-correlation in its networks and says “convolution”, like the libraries.
**Pictures.** Carleton Watkins, The Domes, from the Sentinel Domes, Yosemite, about 1865–66, and Constant Alexandre Famin, Study of a Birch Tree, Barbizon, 1860s–1870s. Both: The Cleveland Museum of Art, Open Access (CC0). We show the middle half of each, reduced to 160 × 160 grey values.`,
      viz: slideViz,
    },
    {
      num: '8.2', kind: 'Theorem', name: 'Convolution is translation-equivariant',
      deps: ['deep-8.1', 'fa-6.33'], see: ['sig-3.1'], tags: ['equivariance', 'symmetry', 'circulant matrices'], credit: 'Classical for circulant matrices; layers and compact groups: Risi Kondor & Shubhendu Trivedi, 2018',
      refs: ['Goodfellow §9.2', 'Goodfellow, Bengio & Courville 2016, pp. 334–335', 'Bronstein, Bruna, Cohen & Veličković 2021, pp. 36–41 (passages)', 'Kondor & Trivedi 2018, abstract, Theorem 1 and passages of pp. 1–6', 'Islam, Jia & Bruce 2020, abstract', 'Kayhan & van Gemert 2020, abstract', GUIDE('Prince §10.1')],
      links: { 'Goodfellow, Bengio & Courville, chapter 9': GBC, 'Bronstein et al. 2021': GDL, 'Kondor & Trivedi 2018': KT, 'Islam, Jia & Bruce 2020': ISL, 'Kayhan & van Gemert 2020': KAY },
      statement: String.raw`Let $T$ be the shift on a ring of $n$ places,
$$(Tx)(t)=x(t-1\bmod n),$$
and let $A$ be a **linear** map from $\R^n$ to $\R^n$. Then
$$AT=TA$$
**if and only if** $A$ is a circular convolution:
$$\begin{aligned}&(Ax)(t)\\&\;=\sum_a x(a)\,w(t-a\bmod n).\end{aligned}$$
The kernel is the answer to a single impulse, $w=A\delta_0$. The same holds for pictures on a torus with both shifts, and for several channels, with one kernel for each pair of channels.
A map $f$ with $f(Tx)=Tf(x)$ for all $x$ is called **shift-equivariant**: shift the input, and the output shifts along. This is not invariance, which would mean $f(Tx)=f(x)$.`,
      idea: String.raw`**One impulse tells all.** Every signal is a sum of shifted impulses: $x=\sum_a x(a)\,T^a\delta_0$. If $A$ is linear and commutes with $T$,
$$\begin{aligned}Ax&=\sum_a x(a)\,T^aA\delta_0\\&=\sum_a x(a)\,T^aw,\end{aligned}$$
and this is the convolution of $x$ with $w$. Conversely, shifting $x$ in the convolution sum only renames $a$.
**In the matrix.** $TAT^{-1}$ is $A$ with every entry moved one step down its diagonal, round the ring. Nothing changes exactly when each diagonal holds a single number. Averaging a matrix over all $n$ shifts makes any $A$ such a matrix.
**Both conditions work.** A linear map that is stronger on the right is not fixed by one impulse. Neither is the largest of three neighbours: it commutes with shifts but is not linear.
**Layers.** A bias shared by all places and a function applied to each number, such as relu, keep equivariance. So a stack of such layers with wrap-around and without skipping has it exactly.`,
      caption: String.raw`**Two orders:** move the shifts. With convolution the last picture stays empty: both orders agree, although the output itself moved. “One bias + relu” keeps this. A bias that differs by place and a random dense layer break it. Now choose “zeros outside” and set the shift down to 0. Up to 6 steps to the right the F stays clear of the rim and the orders agree; at 7 they part. With “keep every 2nd”, even shifts pass and odd ones fail, for any shift of the small output. Press “All ones”: with “zeros outside” the output shows the rim of a picture that has none. You can also tap pixels. **Which matrices?** Change one entry and press “Average over all shifts”. Try a random matrix too. **One impulse:** the orange dots use only the answer at place 0. They foretell the convolution. For the other two machines, see which test fails. Move the place $a$ and change $x(a)$.`,
      scope: String.raw`**Rings and lines.** On the infinite line the proof works for sequences with finite support, and for bounded operators on $\ell^p$ with $p<\infty$. On $\ell^\infty$ it can fail: a Banach limit times the constant 1 commutes with shifts, gives 0 on every finite sequence, and is not a convolution. For the real line see functional analysis 6.33.
**Real networks** usually pad with zeros and skip pixels, so they are equivariant only roughly. Averaging three neighbours with zeros outside turns a constant 1 into 0.667 at the first place, and after 2, 3 and 4 layers into 0.556, 0.481 and 0.432. The disturbed rim grows by one place per layer. Islam and others (2020) and Kayhan and van Gemert (2020) report that networks can learn from the border where things are.
**The error shown** is the length of the difference divided by the length of $f(x)$. For a dense matrix with independent normal entries it is about 1.44 on average on a ring of 16 places, near $\sqrt2$, as for two unrelated vectors. With “keep every 2nd” we compare with the best of all 64 shifts of the 8 × 8 output.
**Our filter** is one fixed 3 × 3 kernel of whole numbers, slid as cross-correlation. The random layer has about its strength.
**Other symmetries.** Kondor and Trivedi prove a version for compact groups. There each layer must live on a quotient space of the group and be equivariant on its own. A network can also be equivariant from end to end without that.`,
      viz: shiftViz,
    },
    {
      num: '8.3', kind: 'Concept', name: 'Sparse connectivity and weight sharing',
      deps: ['deep-8.1'], see: ['deep-6.1', 'deep-6.10'], tags: ['weight sharing', 'sparsity', 'parameters'], credit: 'As three separate ideas: Goodfellow, Bengio & Courville, 2016; shared weights in digit networks: Yann LeCun and colleagues, 1989',
      refs: ['Goodfellow §9.2', 'Goodfellow, Bengio & Courville 2016, pp. 329–335', 'Goodfellow §7.9 (syllabus guide; not read for this page)', 'LeCun 1989, Generalization and Network Design Strategies, report CRG-TR-89-4, pp. 6–16'],
      links: { 'Goodfellow, Bengio & Courville, chapter 9': GBC, 'LeCun 1989 (report)': L89R },
      statement: String.raw`Join an $N\times N$ picture to an $N\times N$ map by a linear layer without biases. Outside the picture there are zeros.
- **Dense:** each output sees every pixel. The layer stores $N^4$ weights.
- **Sparse:** each output sees only a $k\times k$ window. With $r=\frac{k-1}2\le N$ and $k$ odd,
$$\bigl(Nk-r(r+1)\bigr)^2\le k^2N^2$$
weights remain.
- **Sparse and shared:** all outputs use the same window. The layer stores $k^2$ weights, whatever $N$ is. This is convolution.
Every connection still costs one multiplication. So **sparsity saves storage and work; sharing saves storage only.** With $C_{\text{in}}$ and $C_{\text{out}}$ channels all these counts are multiplied by $C_{\text{in}}C_{\text{out}}$.`,
      idea: String.raw`**Two separate steps.** For $N=224$ and $k=5$ the dense layer stores 2,517,630,976 weights, the sparse one 1,240,996, the shared one 25. The last two both need 1,240,996 multiplications.
**The pattern.** For a line, the matrix of a convolution is one band with equal numbers along each diagonal. For a picture read row by row it is a band of blocks, and each block is itself banded.
**Why fewer numbers help learning.** Each unknown must be paid for with examples. With exact answers and generic inputs, a dense output with 64 weights needs 64 examples, and a window of 9 weights needs 9. A shared window gets 64 equations from one picture, so one example is enough. With errors in the answers, least squares needs more. For $p$ unknowns and $m>p+1$ examples with independent normal pixels its mean error is proportional to
$$\frac{p}{m-p-1}.$$
**The price.** A shared kernel does the same everywhere. “Keep only the left half” is a simple task for a sparse layer: a diagonal of ones and zeros. No shared kernel can do it, because that diagonal is not constant.`,
      caption: String.raw`**The matrix:** a sparse layer with a weight of its own at each connection. Switch on “same weights everywhere”: 256 numbers become 9, and the 256 multiplications stay. Switch off “only neighbours”: now the work is back at 1,296. Compare the picture, blocks of bands, with the line of 36. Tap a row to see what feeds that output. **Counting:** move $N$. On the left the dense line climbs four decades for each decade of $N$, the shared one stays flat. On the right the last two lines lie on each other. The dashed grey line has only 10 outputs and climbs half as steeply as the dense one. **Learning:** three layers learn the same task from the same examples. After 16 examples the shared one is far ahead. Set the errors to 0: own weights are exact from 9 examples on, dense from 64. Set them back to 30% and let the task change by 30% from left to right. The shared layer now sticks at about 2.9%, just above the least error that any shared kernel can reach (2.8%), and from 48 examples on the layer with own weights is better.`,
      scope: String.raw`**Same output size.** $N^4$ belongs to a map as large as the picture. A dense layer with a fixed number of outputs grows only like the number of pixels, $N^2$.
**The learning test** is ours and favours clear answers: linear layers fitted by least squares, pictures of 8 × 8 independent normal pixels, zeros outside. With more unknowns than examples we take the shortest exact solution. The task is a 3 × 3 kernel whose strength may change from column to column. At 100% it runs from 0 on the left to double strength on the right. The error is the one expected on a new picture, divided by the mean square of the right answer; 100% is what an answer of 0 everywhere scores. Near 64 examples the dense layer goes wild, and near 4, 6 and 9 the local one (corners, edges and middle have 4, 6 and 9 weights): fits that just pass through noisy answers have huge weights. Exact zeros are drawn at the bottom edge.
**Real pictures** are smooth and training is not least squares, so such numbers do not carry over. In a report of 1989 LeCun compared small digit networks on 160 test pictures. Without sharing 88.5% were right, with one shared level 94%, with two 98.4%. The shared networks also had more maps and more connections. All pictures were shifted copies of 120 drawings by one person, split at random, so copies of one drawing can stand on both sides. This is a hint, not a clean test of sharing.
**When not to share.** If pictures are always centred, as faces can be, a place may deserve its own weights. In a deep network zeros outside the picture also give shared kernels some knowledge of place (8.2).
**The book’s example** of saved work, subtracting the left neighbour in a 320 × 280 picture, needs 267,960 operations. The full matrix has 8,003,072,000 entries, but only 178,640 of them are not 0: a sparse matrix is as cheap to apply as the convolution.
**Colours** of the weights in the first view only tell different weights apart; under “learning” they show the fitted weights.`,
      viz: shareViz,
    },
  ],
};
