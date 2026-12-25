// Deep learning, chapter 8, part b: 8.4, 8.5 and 8.6. Views in ch08b.viz.js, models in ch08b.model.shared.js, data in ch08b.data.shared.js.
import { fieldViz, poolViz, aliasViz } from './ch08b.viz.js';

const ARA = 'https://distill.pub/2019/computing-receptive-fields/', LUO = 'https://arxiv.org/pdf/1701.04128', YK = 'https://arxiv.org/pdf/1511.07122', GBC = 'https://www.deeplearningbook.org/contents/convnets.html', ZH = 'https://arxiv.org/pdf/1904.11486', SPR = 'https://arxiv.org/pdf/1412.6806', AW = 'https://arxiv.org/pdf/1805.12177', APS = 'https://arxiv.org/pdf/2011.14214', ZF = 'https://arxiv.org/pdf/1311.2901', L89 = 'http://yann.lecun.com/exdb/publis/pdf/lecun-89e.pdf';
const DOMES = 'https://clevelandart.org/art/2002.44', DIGITS = 'https://doi.org/10.24432/C50P49', CCBY = 'https://creativecommons.org/licenses/by/4.0/', PRINCE = '(syllabus guide; not read for this page)';

export default {
  collection: 'deep', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Concept', name: 'Receptive field',
      deps: ['deep-8.1'], see: ['deep-5.7', 'prob-3.4.1'], tags: ['receptive field', 'dilation', 'stride'], credit: 'Effective field: Luo, Li, Urtasun & Zemel, 2016; formulas collected by Araujo, Norris & Sim, 2019',
      refs: [`Prince §10.2 ${PRINCE}`, 'Araujo, Norris & Sim 2019, Computing receptive fields, Distill (set-up, single-path formulas, table, discussion)', 'Luo, Li, Urtasun & Zemel 2016 (abstract, passages on pp. 3–7)', 'Yu & Koltun 2016, dilated convolutions (abstract, pp. 2–3)', 'LeCun and others 1989, zip-code recognition (pp. 541–550)'],
      links: { 'Araujo and others 2019': ARA, 'Luo and others 2016': LUO, 'Yu & Koltun 2016': YK, 'LeCun and others 1989': L89, 'the photograph (CC0)': DOMES, 'the digit (UCI)': DIGITS, 'digit licence CC BY 4.0': CCBY },
      statement: String.raw`The **receptive field** of a unit is the part of the input that can reach it. Take a chain of layers $l=1,2,\dots$ with kernels $k_l$ wide, stride $s_l$ and dilation $d_l$: the kernel’s entries stand $d_l$ places apart. Along one axis the field is an interval of
$$r=1+\sum_l d_l\,(k_l-1)\prod_{i<l}s_i$$
pixels. A stride counts only for the layers after it. For kernels 3 wide:

- $n$ plain layers give $2n+1$;
- stride 2 in each of them gives $2^{n+1}-1$;
- dilations $1,2,4,\dots$ also give $2^{n+1}-1$, without thinning out the units.

The formula counts the pixels between the outermost ones. Dilation can leave **holes** inside. And a unit *may* depend on its field; it need not use all of it equally. For $n$ plain linear layers (stride 1, dilation 1, all kernels $k$ wide) of equal weights the influence is nearly a normal curve with standard deviation
$$\sigma=\sqrt{n(k^2-1)/12}.$$
So in such a stack the used share of the field falls like $1/\sqrt n$.`,
      idea: String.raw`**Walk backwards.** One output unit reads $k$ units of the layer below. These read $k$ units each, and their windows overlap. A new layer adds only its reach at the two ends, $d(k-1)$ steps. One step in layer $l$ is $\prod_{i<l}s_i$ pixels long, because every earlier stride has spread the units apart. Adding up gives the formula.

**Order matters.** Take three layers 3 wide, one of them with stride 2. The field is 11 pixels if the stride comes first, 9 if it is in the middle and 7 if it is last.

**Why the edge counts so little.** In a plain stack of equal weights a pixel’s influence is the number of paths from it to the output. Each path is a sum of $n$ small steps, so the count has the shape of a sum of $n$ independent draws. That is the central limit theorem: the width grows like $\sqrt n$, the field like $n$. The outermost pixel of ten layers has one path, and its weight is $3^{-10}$, about 0.000017. Luo and others show the same for random weights of mean zero. There the *variance* of the influence has this shape. It is an average over many draws; a single draw can be narrower, wider or off centre.

**Holes.** Three layers of dilation 2 reach only the even places $-6,-4,\dots,6$. That is 7 of 13 pixels. Dilations $1,2,4$ fill every gap.`,
      caption: String.raw`**Build a stack.** Three layers of stride 2 give 15 pixels. *Add a layer*: 31. Press *Dilation 1, 2, 4, …*: again 31, but the next output unit now sits 1 pixel further, not 16. Press *Dilation 2, 2, 2*: 13 pixels, only 7 of them reached. The bars below are a test with random weights: each pixel is raised by 1 and the output computed afresh. No pixel in a hole moves it. Switch relu on and press *New weights*: now even reached pixels can fail to count. Buttons change the layer inside the dashed frame. **What counts inside.** Ten layers have a field of 21; the middle 11 columns are enough for 95.45% of the influence. Go to 40 layers: 21 of 81. Then try random weights. **Real networks.** Move through the layers. Compare the two versions of ResNet-50, whose field outgrows the picture.`,
      scope: String.raw`**One chain only.** With several paths, as in a residual network, the one with the widest field counts. For ResNet-50 the published 483 pixels belong to the version with the stride in the last unit of a stage; with the stride in the first unit the same formula gives 427. Both numbers circulate. We list one entry for each unit, because its two 1-wide kernels add nothing.

**The square-root law is a law for equal weights**, or for the average over independent random weights, in plain linear layers. With stride 2 or doubling dilations in every layer it fails: for six layers 3 wide the standard deviation is 30 pixels, not 2, and the used share does not fall towards 0. Training changes the weights, and the used field of a trained network can be wider or narrower. So 195 pixels is what AlexNet’s last pooling *may* depend on, not “what AlexNet sees”.

**Is a large field needed?** Among the networks that Araujo and others compare, ImageNet accuracy rises roughly with the logarithm of the field. But these networks also differ in depth, width and shortcuts. That a large field is necessary but not sufficient is their conjecture; they ask for further experiments.

**The picture.** Fields are drawn in the middle of the input. The builder stops at 129 pixels. Weights in the test are random normal numbers, three channels per layer. In the random case of the second mode “influence” means the squared weight. That network has one channel and one kernel per layer, so a deep draw often lies well off the centre. Colours show the square root of the influence. The mountain picture is a detail of Carleton Watkins’ photograph of the Yosemite domes, about 1865–66 (Cleveland Museum of Art, CC0); no network saw it. The digit stands in for a zip-code digit and comes from Alpaydin and Kaynak’s set (UCI, CC BY 4.0).`,
      viz: fieldViz,
    },
    {
      num: '8.5', kind: 'Method', name: 'Pooling and approximate invariance',
      deps: ['deep-8.2'], see: ['deep-6.5', 'deep-8.6'], tags: ['pooling', 'invariance', 'convolutional networks'], credit: 'Account followed here: Goodfellow, Bengio & Courville, 2016',
      refs: ['Goodfellow §9.3', 'Goodfellow, Bengio & Courville 2016, §9.3 (pp. 335–340) and Fig. 9.8', `Prince §10.4 ${PRINCE}`, 'Zhang 2019 (p. 4, the pattern of pairs)', 'Springenberg, Dosovitskiy, Brox & Riedmiller 2015 (abstract, Table 3)'],
      links: { 'Goodfellow and others, chapter 9': GBC, 'Zhang 2019': ZH, 'Springenberg and others 2015': SPR, 'the photograph (CC0)': DOMES, 'digit data (UCI)': DIGITS, 'digit licence CC BY 4.0': CCBY },
      statement: String.raw`**Pooling** replaces each window of $k$ neighbouring values by one number, their maximum or their mean. The next window starts $s$ places further; $s$ is the stride. Let $T$ shift the input by one place, on a ring whose length is a multiple of $s$. Then, for every input:

- one window over the whole ring is **invariant**: no shift changes it;
- with $s=1$ pooling is **equivariant**: the output moves along with the input;
- with $s>1$ only shifts by multiples of $s$ are sure to give a moved copy.

For other shifts invariance is only approximate. One exact case: a single positive peak on zeros, maxima, windows side by side ($s=k$), at least two of them on the ring. Over all places of the peak, a shift by $d<k$ leaves the output unchanged with probability
$$P=\frac{k-d}{k}.$$
On a picture the two axes multiply: with $2\times2$ windows and one step right and down, only $1/4$ stays.`,
      idea: String.raw`**Why it helps.** A maximum does not say where in the window it was found. As long as a peak stays inside its window, nothing changes. Of $k$ places in a window, $k-d$ stay inside after $d$ steps. This is the whole law.

**Why it is only approximate.** The windows stand still while the pattern moves. A peak at the edge leaves its window at the first step. Take the pattern $0,0,1,1,0,0,1,1$ and windows of 2. The maxima are $0,1,0,1$; one step later they are $1,1,1,1$. Zhang uses this example.

**Maximum or mean?** We measured the relative change of the output after one step. On white noise it is 117% without pooling, 72% for windows of 2 with either rule, 39% against 41% for windows of 4 and 17% against 22% for windows of 8. On smoothed noise the two are nearly equal. The mean has a second virtue: it is itself a blur, which matters in 8.6.

**In a trained network.** We trained small networks on centred digits only. With plain subsampling 35% of the answers change at a one-place step; with maxima, 17%. So pooling helps, and it does not make a network shift-invariant.

**The price.** Pooling forgets position. Goodfellow and others call it a strong prior: it helps if “is it there?” matters more than “where exactly?”, and hurts otherwise.`,
      caption: String.raw`**Slide a pattern.** The windows stand still. Pairs under windows of 2: a shift of 1 changes 4 of 8 maxima. Shift by 2: a moved copy, marked by a green ring in the lower plot. Press *One peak* and go back to a shift of 1: nothing changes. Press *Worst for this shift*: all 8 change. Now widen the window to 16: every shift gives the same output. Tap a column, or use the last two sliders, to draw your own pattern. **One peak.** On green places the peak stays in its window. Windows of 4, one step right: 75%. One step down as well: 56.3%. Then raise the *background*: not one place is left unchanged, for the rest of the map moves too. **How much changes.** Each row is a window, each column a shift. Compare rows: pooling over 2 still lets 72% through. Then try the other maps.`,
      scope: String.raw`**The peak law needs** a peak above a background of exact zeros, maxima, and at least two windows that lie side by side. A single window over the whole ring never changes. The slider for the background breaks the first condition. The invariance and equivariance statements need the ring; at the border of a real picture values enter and leave.

**“Only multiples” is about all inputs together.** A single input can be luckier: the output may stay, or move by whole cells, at other shifts too. Green rings show this.

**Measure.** Relative change is $\lVert P(Tx)-P(x)\rVert/\lVert P(x)\rVert$. It compares the outputs place by place, so a moved copy counts as a change. The third mode uses the positive part of 400 rows of white noise, of noise averaged over 5 places, and of the brightness steps along 128 rows of a photograph, 64 places at a time and without wrap-around. Goodfellow and others draw an example in which every input changed but only half of the maxima, for windows of 3 with stride 1. It is made by hand, not measured.

**Is pooling needed?** Springenberg and others replaced it by an added convolution with stride 2. On CIFAR-10 the error was as low or lower: 9.08% against 9.74% in their largest model. Just raising the stride of the layer before was worse, 10.19%.

**Our digit networks** have three convolution layers and see a digit on a ring of $24\times24$ places. Figures are means of three training runs of 60 passes; the runs are shown in 8.6. Digits: Alpaydin and Kaynak, UCI, CC BY 4.0. Photograph: Carleton Watkins, Cleveland Museum of Art, CC0.`,
      viz: poolViz,
    },
    {
      num: '8.6', kind: 'Phenomenon', name: 'Aliasing in strided networks',
      deps: ['deep-8.5', 'sig-7.5'], see: ['sig-7.6', 'deep-6.5'], tags: ['aliasing', 'stride', 'shift invariance'], credit: 'Azulay & Weiss, 2018; Zhang, 2019; Chaman & Dokmanić, 2021',
      refs: [`Prince §10.4 ${PRINCE}`, 'Zhang 2019, Making convolutional networks shift-invariant again (passages on pp. 1–6, ImageNet tables of the appendix)', 'Azulay & Weiss 2018/2019 (abstract, passages on pp. 3–8)', 'Chaman & Dokmanić 2021, Truly shift-invariant convolutional neural networks (passages on pp. 1–7)', 'Zeiler & Fergus 2013 (passage on p. 5)'],
      links: { 'Zhang 2019': ZH, 'Azulay & Weiss': AW, 'Chaman & Dokmanić 2021': APS, 'Zeiler & Fergus 2013': ZF, 'digit data (UCI)': DIGITS, 'digit licence CC BY 4.0': CCBY, 'the photograph (CC0)': DOMES },
      statement: String.raw`A layer with stride $s$ keeps every $s$-th value and drops the rest. A wave of $f$ cycles per place, $0\le f\le\tfrac12$, then shows
$$f'=\min_{m\in\Z}\,\abs{sf-m}$$
cycles per kept place. Up to $f=1/(2s)$ this is the true wave, $f'=sf$. Above that limit it is a **false, slower wave**. This is aliasing, as in 7.5 of Signals and Systems. The false wave does not move with the picture. So a shift by one pixel can change what the later layers see, and even the final answer.

**A cure in part:** blur before dropping. The weights $(1,2,1)/4$ leave a wave the share
$$g(f)=\frac{1+\cos2\pi f}{2}$$
of its strength; $(1,4,6,4,1)/16$ leave $g(f)^2$. This weakens fast waves but removes only $f=\tfrac12$. So the answers become steadier, not exactly invariant. In general exactness on a ring needs no dropping at all, or a grid chosen by the content.`,
      idea: String.raw`**The extreme case.** The input $1,-1,1,-1,\dots$ has $f=\tfrac12$. Every second value is 1. After one step every kept value is $-1$. The kept places show a constant, and it has changed sign.

**Order matters.** Zhang splits a pooling layer into three steps: maximum at every place, blur, drop. For a convolution it is relu, blur, drop. The blur must come last before the drop, because relu makes sharp corners, and these contain new fast waves. Zhang also warns that a blur put in without this care lowers accuracy.

**On photographs.** Zhang compared the answers of ResNet-50 for two random shifts of an ImageNet picture. They agreed in 89.20% of cases, with the 3-place blur in 90.91%, with 5 places in 91.31%. Accuracy rose from 76.16 to 77.04%. A real gain, and a partial one.

**Another cure.** Chaman and Dokmanić keep the grid whose values are strongest. If the picture shifts, the same values are strongest, and the same ones are kept. On a ring this gives the same answer at every shift, unless two grids tie. They also hold that blurring alone falls short, since later relus make new fast waves.

**An early sighting.** Zeiler and Fergus saw aliasing patterns in the second layer of the 2012 ImageNet network. They blamed the stride of 4 in the first layer, and changed it to 2, with smaller kernels.`,
      caption: String.raw`**One wave.** A frequency of 0.40 shows up as 0.20. Move the shift: the input goes right, the red wave left. Lower the frequency to 0.20: now both go the same way. Set 0.50 and compare shift 0 with shift 1. Then blur over 3 places: this wave is gone. **One number at the end.** Four small networks end in one mean. For 6 stripes, keeping every 4th place, the plain answer swings by 160% of its mean. A blur *before* relu changes nothing; *after* relu it halves the swing. Blur over 5 places: half again. Keep every 2nd: the late blur is now exactly flat, and the strongest grid is a tie. Choose *noise*: no tie, and that line is flat. **Trained networks.** Each square is an answer for one shift of the digit. Move through the digits: net 1 often fails after a shift, net 3 rarely, and net 4 never changes its answer.`,
      scope: String.raw`**Why the late blur can be exact in our small network.** With every 2nd place kept, the weights $(1,2,1)/4$ give each input place the same total weight $\tfrac12$ in the final mean. So the mean cannot depend on the shift. With every 4th place, or when another relu follows, this fails. Pure stripes often make the grids tie; Chaman and Dokmanić name ties as a limit of their method. With a blur added, two of their networks had grids of equal strength for 2 and 10 of 50,000 pictures.

**The digit networks** are ours: three convolutions, each followed by relu and halving, then the mean over all places; 10,010 weights; trained on 3,823 centred digits, tested on 1,797 (Alpaydin and Kaynak, UCI, CC BY 4.0). The page runs the networks of the first training run, rounded to 8 bits. The bars are means of three runs. Nets 1 to 4 get 96.5, 97.5, 96.3 and 96.7% right without a shift, and 34.6, 17.1, 1.0 and 0% of their answers change at a one-place step right or down. Over all 64 shifts they get 26.1, 78.4, 96.2 and 96.7% right. Net 4 takes the maximum first, too. The ring matters: at the border of real pictures values are lost, and the exact result goes. All were trained on centred digits; shifted copies in training also help (6.5).

**How bad is it in practice?** Azulay and Weiss report that one pixel can change the top answer for up to about 30% of ImageNet pictures. That is the worst of several networks and ways of shifting, on 1,000 pictures. With cropping the rate was 5 to 14%, with a small picture in a black frame 11 to 29%. They give a second cause besides aliasing: training pictures teach invariance only near typical positions. Zhang’s 89.2% compares two random shifts and is another measure.

**The gain is not free in general.** ResNet-50 and AlexNet gained accuracy on ImageNet; our short table says nothing about other tasks. The photograph is Carleton Watkins’ view of the Yosemite domes (Cleveland Museum of Art, CC0).`,
      viz: aliasViz,
    },
  ],
};
