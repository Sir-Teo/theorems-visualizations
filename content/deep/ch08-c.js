// Deep learning, chapter 8, part c: 8.7, 8.8, 8.12 and 8.13. Views in ch08c.viz.js, models in ch08c.model.shared.js, data in ch08c.data.shared.js.
import { convViz, gaborViz, zipViz, alexViz } from './ch08c.viz.js';

const GBC = 'https://www.deeplearningbook.org/contents/convnets.html', FUK = 'https://www.rctn.org/bruno/public/papers/Fukushima1980.pdf', WAI = 'https://www.cs.toronto.edu/~hinton/absps/waibelTDNN.pdf', L89 = 'http://yann.lecun.com/exdb/publis/pdf/lecun-89e.pdf', CRG = 'http://yann.lecun.com/exdb/publis/pdf/lecun-89.pdf', SCH = 'https://arxiv.org/pdf/2212.11279', GEI = 'https://arxiv.org/pdf/1811.12231', UCI = 'https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits', CCBY = 'https://creativecommons.org/licenses/by/4.0/', YOS = 'https://arxiv.org/pdf/1411.1792', OF = 'https://www.rctn.org/bruno/papers/nature-paper.pdf', KAR = 'https://karpathy.github.io/2022/03/14/lecun1989/', AK = 'https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf', RUS = 'https://arxiv.org/pdf/1409.0575';

export default {
  collection: 'deep', chapter: 8,
  items: [
    {
      num: '8.7', kind: 'Model', name: 'Convolutional neural network',
      deps: ['deep-8.3', 'deep-8.5'], see: ['deep-6.5', 'deep-1.5'], tags: ['convolution', 'classification', 'handwriting'], credit: 'Architecture: Fukushima, 1980; trained by backpropagation: Waibel and others, 1987–89 (speech), LeCun and others, 1989 (images); priority is disputed', verify: true,
      refs: ['Prince §10.3', 'Goodfellow §9', 'Goodfellow, Bengio & Courville 2016, sections 9.1–9.4 (read); Prince is the syllabus guide and was not read for this page', 'Fukushima 1980, Biol. Cybernetics 36, pp. 193–194', 'Waibel, Hanazawa, Hinton, Shikano & Lang 1989, p. 328', 'LeCun and others 1989, pp. 541–551', 'Schmidhuber 2022 (version of December 2025), pp. 13–14, 49–50', 'Geirhos and others 2019 (title, abstract, p. 2)', 'Zhang and others 1988 (not read; known from Schmidhuber)'],
      links: { 'the book, chapter 9': GBC, 'Fukushima 1980': FUK, 'Waibel and others 1989': WAI, 'LeCun and others 1989': L89, 'Schmidhuber’s history': SCH, 'texture or shape (Geirhos and others)': GEI, 'the digits (Alpaydin & Kaynak, UCI)': UCI, 'licence CC BY 4.0': CCBY },
      statement: String.raw`A **convolutional neural network** repeats one block and ends with dense layers. From maps $h_1,\dots,h_C$ a block makes new maps
$$\begin{aligned}z_k&=b_k+\sum_{c=1}^{C}h_c\star w_{k,c},\\ h'_k&=\mathrm{pool}\bigl(\max(0,z_k)\bigr).\end{aligned}$$
Here $\star$ is the cross-correlation of 8.1, $w_{k,c}$ are small learned kernels, and each map has one bias $b_k$. Pooling (8.5) keeps the largest of $2\times2$ neighbours.

The network on this page reads $16\times16$ pixels. Each layer of kernels first puts a border of two zeros round every map, so the kernels do not shrink it:

- 8 kernels $5\times5$, maximum with 0, pooling: $8$ maps of $8\times8$;
- 16 times 8 kernels $5\times5$, maximum with 0, pooling: $16$ maps of $4\times4$;
- a dense layer from these 256 numbers to ten **scores**. The highest score is the answer.

Its free numbers are
$$208+3{,}216+2{,}570=5{,}994.$$`,
      idea: String.raw`**What the design assumes.** Useful marks are small, and a mark means the same wherever it stands. So one small kernel serves all places (8.3). The second layer combines marks from a wider field (8.4). Only the last layer sees places.

**What it does not give.** The maps move with the picture, apart from border and pooling. The dense layer at the end treats every place differently. So nothing in the design forces the same answer for a shifted digit. Trained on centred digits only, the network falls from 97.8% right to 49.0% after a shift by three pixels. Trained also on small random changes (turns, sizes, shifts, slants), it keeps 84.3%. A dense network of similar size falls further in both cases.

**The bet can be taken away.** Shuffle the pixels of all digits in one fixed way. Nothing is lost, for the shuffle can be undone. A dense network does not care: it never knew which pixels are neighbours. The convolutional network loses most of its lead, for its kernels now join pixels that have nothing to do with each other.`,
      caption: String.raw`**Draw a digit** with finger or mouse, or press *A digit drawn by us*. Look at the maps: most kernels answer to strokes or edges in one direction. Now shift the picture to the right by 3, 4, 5, 6 pixels, turn it, or switch off *centre and scale*. Press *A scribble*: the nets name a digit for that too. *Next test digit* shows real ones. **1,797 digits**: go from shift 0 to 3. Up to 2 pixels, about what training contained (gold), the convolution net hardly suffers. At 3 it drops, and the dense net drops more. Then choose *turned*. The dashed lines show the same nets without shifted digits in training. **Scramble the pixels**: raise the share from 0% to 100%. The orange line stays nearly level, the blue one rises.`,
      scope: String.raw`**The digits** come from forms filled in by 43 writers in one collection of the 1990s (Alpaydin and Kaynak, UCI, CC BY 4.0); 30 wrote the training digits, 13 others the test digits. We averaged the bitmaps to $16\times16$. The network errs on 28 of the 1,797 test digits. Ten of these are a 7 read as a 9. **You are not one of these writers.** Many of them write 1 with a flag and 7 with a bar. A drawing is centred and scaled to fill the field, as the training digits were.

**Scores are not probabilities**, and “none of the ten” is not on offer.

**The comparison.** The dense net has 24 hidden units and 6,418 free numbers. The solid curves are single networks. Each time a training digit came up, it was changed at random: shifted by up to 1.6 pixels of its own grid, turned by up to 14°, slanted by up to 0.2 pixel per row, resized by a factor from 0.71 to 1.25, and its ink multiplied by 0.8 to 1.6, with full ink as the limit. The dashed ones are means of three. At large shifts the figures vary by several points between trainings: two sets of three gave 75 and 78% after two pixels without such variation, and 49 and 53% after three. In the scrambling test all nets were trained on digits without variation, three times each; a different shuffle would give somewhat other numbers.

**Kernels are not flipped here.** If one turns them, as in a true convolution, without training again, only 21% of the test digits come out right.

**Who.** Fukushima’s neocognitron of 1980 has local fields, repeated patterns and pooling, but learns without a teacher. Waibel and others trained shared weights over time by backpropagation; their paper was received in November 1987. LeCun and others did it for images in 1989 (8.12). Schmidhuber, an interested party, credits the first modern two-dimensional version to Wei Zhang and others, 1988.

**What large networks look at.** Geirhos and others found that networks trained on ImageNet tend to decide by texture where people decide by shape. Training on restyled pictures removed much of this. So it comes from the data, not from convolution alone.`,
      viz: convViz,
    },
    {
      num: '8.8', kind: 'Phenomenon', name: 'First-layer filters resemble Gabor filters',
      deps: ['deep-8.7'], see: ['deep-8.1', 'deep-7.7'], tags: ['features', 'natural images', 'Gabor'], credit: 'Sparse coding: Olshausen & Field, 1996; first layers of deep networks: Krizhevsky and others, 2012; Yosinski and others, 2014', verify: true,
      refs: ['Goodfellow §9.10', 'Goodfellow, Bengio & Courville 2016, section 9.10, pp. 362–364', 'Yosinski, Clune, Bengio & Lipson 2014 (abstract)', 'Olshausen & Field 1996, Nature 381, pp. 607–608', 'Jones & Palmer 1987, Gabor fits to cells of the cat (not read)'],
      links: { 'the book, chapter 9': GBC, 'Yosinski and others 2014': YOS, 'Olshausen & Field 1996': OF, 'The Domes (Watkins)': 'https://clevelandart.org/art/2002.44', 'Birch Tree (Famin)': 'https://clevelandart.org/art/1994.93', 'Road in the Forest (Cuvelier)': 'https://clevelandart.org/art/1989.29' },
      statement: String.raw`A **Gabor function** is a wave seen through a soft window:
$$\begin{aligned}g(x,y)=\;&e^{-u^2/2\sigma_x^2-v^2/2\sigma_y^2}\\&\times\cos(2\pi fu+\varphi),\end{aligned}$$
where $u$ runs along the wave and $v$ across it, $f$ is the number of waves per pixel, $\varphi$ the phase, and $\sigma_x,\sigma_y$ the widths of the window.

**The observation.** Networks trained on natural images usually have first-layer kernels close to such functions, beside kernels for plain colour. Yosinski and others report this for many data sets and tasks.

**Measured here** by the share of a kernel $w$ explained by its best Gabor function $g$, and by the radius of its energy:
$$\begin{aligned}R^2&=\frac{(w\cdot g)^2}{\norm w^2\norm g^2},\\ \rho^2&=\frac{\sum w^2\,\abs{x-\bar x}^2}{\sum w^2}.\end{aligned}$$
It is an observation, not a theorem. It needs structured pictures and enough training.`,
      idea: String.raw`**Why edges?** In a photograph most small patches are nearly even, and a few hold a sharp edge. A filter that fits an edge is close to 0 most of the time and large now and then. Its outputs are *peaked*: their excess kurtosis (0 for a bell curve) is high. Methods that look for such outputs find edge filters. Independent component analysis does so directly. A network does it indirectly: such marks help to tell pictures apart.

**The test.** Keep the strength of every wave in the pictures and draw its phase at random. All correlations between pairs of pixels stay the same, but the edges are gone. The learned shapes then stay wide and their outputs are far less peaked. So edges live in the phases.

**A good fit is not enough.** Principal components use only the correlations between pairs. They are waves over the whole patch. Their median fit is 81%, almost as good as the 89% of the independent components. The radius tells them apart: 3.8 pixels against 2.5.

**It is no fingerprint of deep learning.** Olshausen and Field found such shapes in 1996 by sparse coding, without any network of layers. The book draws the same lesson: from such filters one cannot conclude which learning algorithm the brain uses.`,
      caption: String.raw`**Learn from pictures.** This is independent component analysis, not a network. Move the rounds from 0 to 60: noisy patches turn into small strokes, and the dots move left and up. Then choose *random phases*: the picture keeps its waves and loses its edges, and the dots stay near the dashed line. *White noise* gives nothing to learn. **A trained net.** Its 24 kernels had to tell from which of ten photographs a patch came. Go from 0 to 6,000 steps. The fit rises from 20% to 57%, but only 2 kernels pass 80%, and traces of the random start remain. **Fit by hand.** Choose the direction, wavelength and window, and drag the gold handle to the middle of the stroke. Then press *Best fit*. Compare *principal components*: good fits, large radius.`,
      scope: String.raw`**Our network is small and trained briefly**: 6,000 steps, 24 kernels of $9\times9$, a guess among ten photographs, right for 55% of the patches (chance: 10%). The clean filters of famous networks need more data and training. In a second run 7 of 24 kernels passed 80%. On random-phase pictures the network learned its task even better (86%), for the pictures differ in their waves; one kernel in 24 or none passed 80%. On white noise nothing was learned.

**The live learner** cuts 4,000 patches of $9\times9$ from three photographs, keeps the 24 strongest directions of variation, makes them uncorrelated and of equal strength, and then turns them so that the outputs become as peaked as possible (fast fixed-point rule). Other patches and starts give other shapes with the same character. Even with random phases the outputs are slightly peaked, since the three pictures differ in contrast. The principal and independent components of the third mode come from ten photographs.

**The best fit** is the best of 24 searches, no proof that nothing better exists.

**An analogy.** Cells in the first visual area of cat and monkey answer to similar patterns. Olshausen and Field give a mean bandwidth of 1.1 octaves for their functions and about 1.5 for the cells, and a length of 1.3 widths against about 2. Similar, not equal.

**Pictures**: Carleton Watkins, *The Domes, from the Sentinel Domes, Yosemite*, about 1865–66; Constant Alexandre Famin, *Study of a Birch Tree, Barbizon*, 1860s–1870s; Eugène Cuvelier, *Road in the Forest*, 1860–63. The Cleveland Museum of Art, CC0. We cut out the middle and took logarithms.`,
      viz: gaborViz,
    },
    {
      num: '8.12', kind: 'Paper', name: 'Backpropagation applied to handwritten zip code recognition',
      paper: { authors: 'Y. LeCun, B. Boser, J. S. Denker, D. Henderson, R. E. Howard, W. Hubbard and L. D. Jackel', year: 1989, title: 'Backpropagation Applied to Handwritten Zip Code Recognition', venue: 'Neural Computation 1 (4): 541–551', doi: '10.1162/neco.1989.1.4.541' },
      introduces: ['deep-8.7'],
      deps: ['deep-8.1', 'deep-8.3', 'deep-3.3'], see: ['deep-6.5', 'ml-11.2c'], tags: ['weight sharing', 'handwriting', 'history'], credit: 'LeCun, Boser, Denker, Henderson, Howard, Hubbard & Jackel, 1989', verify: true,
      refs: ['LeCun and others 1989, pp. 541–550 (read from page images)', 'LeCun 1989, Generalization and Network Design Strategies, report CRG-TR-89-4, pp. 6–16', 'Karpathy 2022, repetition of the experiment'],
      links: { 'the paper': L89, 'the report of June 1989': CRG, 'Karpathy’s repetition, 2022': KAR, 'the digits used here (UCI)': UCI, 'licence CC BY 4.0': CCBY, 'Schmidhuber’s history': SCH },
      statement: String.raw`The paper trains one network by backpropagation (3.3) from pixels of $16\times16$ to the ten digits. Two layers have local, shared kernels (8.3); two are dense:

- **H1**: 12 maps of $8\times8$, kernels $5\times5$, step 2;
- **H2**: 12 maps of $4\times4$, each fed by 8 of the 12 maps;
- **H3**: 30 units; then 10 outputs.

There is no pooling; the maps shrink by the step. Beyond the edge a kernel reads a constant background, −1, so step 2 turns 16 places into 8, and 8 into 4. Biases are *not* shared, so
$$\begin{aligned}\text{H1:}\;&12\cdot25+768=1{,}068\\ \text{H2:}\;&12\cdot200+192=2{,}592\\ \text{H3, out:}\;&5{,}790+310\end{aligned}$$
add up to 9,760 free numbers for 64,660 connections. After 23 passes over 7,291 digits from the mail, **5.0%** of 2,007 other digits were wrong. A dense network with 40 hidden units gave 8.1%.`,
      idea: String.raw`**Before**, digit readers used kernels made by hand, followed by a trained classifier. Here the kernels are learned too, by the same rule as all other weights. The authors call this constrained backpropagation “the key to success” of the system.

**One number, many places.** A weight of H1 acts at 64 places, one of H2 at 16. Its gradient is the sum of the gradients at all its places. So each of the 25 numbers of a kernel learns from the whole picture.

**Is it the small number of free numbers?** The dense rival has 10,690, about as many. So counting alone does not explain the gain. What differs is *where* the freedom sits: local fields, and equal weights at all places.

**Locality or sharing?** The paper does not separate them. A report by LeCun of June 1989 does, with 160 test pictures: 11.5% wrong with local, unshared weights, 6% with one shared level, 1.6% with two. Our repetition with newer digits finds a gain for local wiring but none for sharing. Both are small tests, so the question stays open for small sets of digits.`,
      caption: String.raw`**One number, many places.** Gold lines show every place that uses the framed weight. Multiplied by −3 it changes the whole map, and the 9 is read as a 5. Switch on *change it in one place only*: one unit moves, and the answer is 9 again. Switch it off, then press *Next digit*: most answers survive the change even in all places. Click other weights, or use the sliders for row and column: most of them change no answer. Choose *H2* for the second layer. **Count and compare.** Look at the bars of H1: 19,968 connections, 1,068 free numbers. Choose *nothing shared*: the blue bars catch up. Then go through the test errors: the paper, the report, and our repetitions. **Refuse the doubtful.** Raise the share refused, or press *Refuse just enough*. The mail would rather have a clerk read a doubtful digit than send a letter to the wrong town. The other chart shows what a threshold is worth on new digits.`,
      scope: String.raw`**Our network is a repetition, not the original.** It has the printed layers and counts. It was trained on 3,823 digits (Alpaydin and Kaynak, UCI, CC BY 4.0) with another loss and a modern step rule, uses the plain tanh, and errs on 57 of 1,797 test digits (3.2%). **The opening case is a chosen one**: that weight and that 9 are shown because the answer changes. Over all 300 weights of H1, each multiplied by −3, and the first 30 digits offered here, the answer changes in 151 of 9,000 cases (1.7%). The paper does not say which 8 maps feed a map of H2; our round pattern is a guess.

**The test errors.** 5.0% is the printed figure for 102 mistakes. The intervals for the paper are Wilson’s 95% intervals, computed by us: 4.2 to 6.1% and 7.0 to 9.4%. Our repetition: five runs each, bars from the least to the largest. With all digits: shared 3.32%, local and unshared 2.92%, dense 3.78%. With digits moved by up to 3 pixels: 12.4, 11.3 and 21.2%. **The report’s test** used 120 drawings by one person, each at four neighbouring places, split at random; so shifted copies of one drawing stand on both sides. Its shared networks also have more connections.

**More sharing.** A footnote names a similar network with 100,000 connections and only 2,600 free numbers that refused 9% instead of 12.1%.

**Refusing.** The paper refuses a digit if the two highest outputs are too close, and needs 12.1% refusals for 1% error among the rest (dense: 19.4%). It stresses that these thresholds were set on the test digits themselves. Our gaps are measured on the outputs before any softmax.

**Three days** of training on a workstation took Karpathy 90 seconds on a laptop in 2022, with 4.1% error on digits cut from a later collection; newer methods brought 1.6%. Karpathy believes the original data to be lost.

**Who was first** is disputed; see 8.7. The paper itself cites Fukushima, Waibel, and Rumelhart and others.`,
      viz: zipViz,
    },
    {
      num: '8.13', kind: 'Paper', name: 'ImageNet classification with deep convolutional networks',
      paper: { authors: 'Alex Krizhevsky, Ilya Sutskever and Geoffrey E. Hinton', year: 2012, title: 'ImageNet Classification with Deep Convolutional Neural Networks', venue: 'Advances in Neural Information Processing Systems 25 (NIPS 2012)', url: 'https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html' },
      introduces: [],
      deps: ['deep-8.7', 'deep-1.2', 'deep-6.4'], see: ['deep-6.6', 'deep-6.5', 'deep-8.8'], tags: ['ImageNet', 'ablation', 'history'], credit: 'Krizhevsky, Sutskever & Hinton, 2012', verify: true,
      refs: ['Krizhevsky, Sutskever & Hinton 2012, pp. 1–8', 'Russakovsky and others 2015, pp. 18–24, 31 and Tables 5, 7', 'Schmidhuber 2022 (version of December 2025), p. 14'],
      links: { 'the paper': AK, 'the contest (Russakovsky and others)': RUS, 'Schmidhuber’s history': SCH, 'digits used here (UCI)': UCI, 'licence CC BY 4.0': CCBY },
      statement: String.raw`The paper trains a convolutional network (8.7) with five convolution and three dense layers on 1.2 million pictures in 1,000 classes. Recomputed from the printed layers it has
$$60{,}965{,}224$$
free numbers. The three dense layers hold **96.2%** of them; the convolution layers do **92%** of the multiplications.

In the contest of 2012 an answer counted as right if the label was among five guesses (**top-5**). The entry had **15.3%** errors, the next team 26.2%. This figure belongs to an *average of seven networks*, two of them first trained on the whole ImageNet release of autumn 2011 (15 million pictures, 22,000 classes):

- one network: 18.2% (on validation pictures);
- five averaged: 16.4%;
- seven, with outside data: 15.3%.

Its ingredients: ReLU units (1.2), dropout (6.4), shifted, mirrored and recoloured pictures, and training on two graphics cards.`,
      idea: String.raw`**Why the numbers sit at the end.** A kernel is stored once and used at every place: few numbers, many multiplications. A dense layer uses each number once. Layer 6 joins 9,216 inputs to 4,096 units: 37.8 million numbers. So the size of the picture changes the dense part and leaves the kernels alone.

**Why ReLU?** For large inputs tanh is flat, and its gradient is small (5.1). A ReLU passes the gradient on. The paper’s evidence is a race: a four-layer network reached 25% training error on CIFAR-10 six times faster with ReLU, each kind at its own learning rate. It is about speed of training, and no test error without ReLU is given. In our small race on digits the gap is not there: tanh reaches 25% first, ReLU reaches 5% first. So the factor of six belongs to that task and network, not to the function alone.

**Averaging** lowers the error only where the networks err on different pictures. The paper gains 1.8 points with five networks. Our seven small convolution nets gain a little: 40 errors together against a mean of 42.6, mostly because one of them was poor (54). Without it the mean is 40.7, and the other six together make 40. Our dense nets gain nothing. Of the errors of one net another shares about 76% (convolution) or 88% (dense).

**Half of the kernels see colour.** The 48 kernels of the first layer on one card came out mostly grey, the 48 on the other mostly coloured, in every run. That is a product of the wiring between two cards of 3 gigabytes.`,
      caption: String.raw`**Where the numbers sit.** Compare the two charts: orange fills one, blue the other. Raise the side of the picture: the blue bars of the first chart do not move. Join the two halves, then leave out a middle layer. **What is in 15.3%.** Go through the three steps. The largest is the single network, the rest is averaging and outside data. The second chart has the parts that the paper measured. For dropout and ReLU it prints no error. Then average our own small nets: 1, 2, … 7, *convolution* and then *dense*. **ReLU against tanh.** Digits, a small network, the same start for both. At the same rate, 0.03, both run nearly alike. Look for the best rate of each in the second chart (lowest dots), and change the finish line. At rate 0.3 ReLU breaks down, tanh does not.`,
      scope: String.raw`**15.3 against 26.2 is not network against network.** The next entry was an average of several classifiers too. The like-for-like figure without outside data is 16.4%. The bars on the chart are 99.9% intervals from the organisers. The pre-trained networks are no copies of the one described: the paper gives such a network a sixth convolution layer, and alone it reached 16.6%. The 18.2% is measured on validation pictures; the authors say that the two sets differ by no more than 0.1 points in their experience.

**The parts** were measured on the pictures of 2010. “Half the kernels” is a comparison with a one-card network that the authors call biased in its favour. A middle layer costs “about 2%” of top-1; for changes of colour they write “over 1%”. Points of different parts must not be added.

**Slips in the paper.** Pictures of 224 pixels do not give $55\times55$ places with kernel 11 and step 4; 227 do, and we use that. The count of 253,440 units for layer 1 should then be 290,400. Layers 3 and 4 hold 1.45% and 1.09% of the numbers, not “no more than 1%”. In our chart, sizes other than 227 and left-out layers are arithmetic, not trained networks.

**Our race** uses the network of 8.7, 640 steps of 64 digits with momentum 0.9, six learning rates and three runs. Error is recorded at 29 steps, so times are rounded up to the next one. It is a far easier task than CIFAR-10. **Our averages** use nets trained on centred digits.

**Not kept.** Later networks dropped the split into halves and the response normalisation.

**Not the first win.** Schmidhuber, an interested party, lists contests won in 2011 and 2012 by networks of the same kind trained on graphics cards. The breakthrough here was on ImageNet. By 2014 the best top-5 error was 6.7%.

We show neither the paper’s kernels nor contest pictures; they belong to others. For the shape of such kernels see 8.8.`,
      viz: alexViz,
    },
  ],
};
