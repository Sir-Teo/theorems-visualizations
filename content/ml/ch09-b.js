// Machine learning, chapter 9, part b: 9.2, 9.3, 9.3a, 9.3c and 9.3e. Views in ch09b.viz.js, models in ch09b.model.shared.js, data in ch09b.data.shared.js.
import { originViz, shatterViz, squaresViz, liftViz, logisticViz } from './ch09b.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/copy.html', COVER = 'https://isl.stanford.edu/~cover/papers/paper2.pdf', RADON = 'https://gdz.sub.uni-goettingen.de/download/pdf/PPN235181684_0083/PPN235181684_0083.pdf', OLAZARAN = 'https://era.ed.ac.uk/bitstreams/dc0fad18-9a98-4b3a-acf1-9610af9592c6/download';
const LEGENDRE = 'https://archive.org/details/nouvellesmthode00legegoog', GAUSS = 'https://archive.org/details/theoryofmotionof00gausuoft', PENGUINS = 'https://allisonhorst.github.io/palmerpenguins/', NOAA = 'https://www.ncei.noaa.gov/data/noaa-global-surface-temperature/v6.1/access/timeseries/', FILIP = 'https://www.itl.nist.gov/div898/strd/lls/data/LINKS/DATA/Filip.dat';
const SOUDRY = 'https://www.jmlr.org/papers/volume19/18-188/18-188.pdf', ROGERS = 'https://ntrs.nasa.gov/api/citations/19860015255/downloads/19860015255.pdf', RINGS = 'https://archive.ics.uci.edu/dataset/92/challenger+usa+space+shuttle+o+ring', CRAMER = 'https://papers.tinbergen.nl/02119.pdf', CCBY = 'https://creativecommons.org/licenses/by/4.0/';

export default {
  collection: 'ml', chapter: 9,
  items: [
    {
      num: '9.2', kind: 'Theorem', name: 'Homogeneous halfspaces in ℝᵈ have VC-dimension d',
      deps: ['ml-9.1a', 'ml-6.5'], see: ['ml-6.6d', 'cg-2.3'], tags: ['VC dimension', 'halfspaces', 'linear dependence'], credit: 'Proof after Shalev-Shwartz & Ben-David, 2014; the count of labellings after Cover, 1965',
      refs: ['UML §9.1.3', 'UML Theorem 9.2 (authors’ PDF, p. 122)', 'Cover 1965, IEEE Transactions on Electronic Computers 14, p. 326, equation (5) and Theorem 1'],
      links: { 'the book, authors’ copy': BOOK, 'Cover’s paper': COVER },
      statement: String.raw`A **homogeneous halfspace** in $\R^d$ labels a vector $x$ by the sign of $\ip{w}{x}$, for one fixed vector $w$. Its border is a hyperplane through the origin; in the plane, a line through the origin.

A set of vectors is **shattered** if every way to label them $+$ or $-$ is made by some $w$, with $\ip{w}{x}\ne0$ for all of them.

For every $d\ge1$ the VC dimension of this class is exactly $d$:

(a) some set of $d$ vectors is shattered, for example $e_1,\dots,e_d$ (in fact every $d$ linearly independent vectors are);
(b) **no** set of $d+1$ vectors is shattered, however it is chosen.

The result stays the same if $0$ counts as $+$.`,
      idea: String.raw`**Lower half.** Given labels $y_1,\dots,y_d=\pm1$, take $w=(y_1,\dots,y_d)$. Then $\ip{w}{e_i}=y_i$. For other independent vectors solve the $d$ equations $\ip{w}{x_i}=y_i$.

**Upper half.** Any $d+1$ vectors in $\R^d$ are linearly dependent: there are numbers $a_i$, not all 0, with
$$a_1x_1+\dots+a_{d+1}x_{d+1}=0.$$
Take the product with any $w$ at all:
$$\sum_i a_i\ip{w}{x_i}=0.$$
Now ask for the label $+$ wherever $a_i>0$ and $-$ wherever $a_i<0$. Then every term with $a_i\ne0$ would be positive, and positive numbers do not add up to 0. So no $w$ makes this labelling, nor the opposite one.

Where $a_i=0$ the label is free, so more labellings fall out: a term that is always 0 cannot rescue the sum.

(If 0 counts as $+$, change the sign of all $a_i$ when none is negative; then some term is strictly positive and none is negative.)`,
      caption: String.raw`**Two arrows.** Turn $w$ once round. The circle splits into arcs, and each arc is one labelling. At right angles there are four: all of them. Choose *same direction* or *opposite*: two labellings vanish. **A third arrow.** Go back to *at right angles*. The walk on the left below uses each arrow $a_i$ times and comes back to 0; that is the dependence. Its signs, and the opposite ones, are the two red labellings. Watch the bars as you turn $w$: they always cancel, so they can never all point up. Put $x_3$ on the line of $x_1$, for example 4 across and 0 up: four labellings are lost. **More dimensions.** Pick $d$ vectors, flip labels, and a $w$ always appears. Add one vector and press *The impossible labelling*.`,
      scope: String.raw`**Only lines through the origin.** Three points in the plane can be shattered by lines in free position; that is 9.3, a different class.

**“Some” and “no”.** VC dimension $d$ needs one shattered set of $d$ vectors, not all of them: two arrows on one line are not shattered. The upper half is about every set of $d+1$.

**How many labellings?** In the plane, $N$ arrows of which no two lie on one line through 0 get exactly $2N$ of the $2^N$. Cover gives the count for $N$ vectors of which every $d$ or fewer are independent:
$$2\sum_{k=0}^{d-1}\binom{N-1}{k}.$$
It equals $2^N$ exactly up to $N=d$, and half of it at $N=2d$. Cover adds that many authors proved it independently.

**The pictures** use whole numbers, so signs and ties are exact. A finite set of examples proves nothing about all vectors; the argument above does. In more dimensions, the vectors are drawn at random until every $d$ of them are independent.`,
      viz: originViz,
    },
    {
      num: '9.3', kind: 'Theorem', name: 'Halfspaces in ℝᵈ have VC-dimension d + 1',
      deps: ['ml-9.2'], see: ['cg-2.3', 'cg-2.4', 'deep-1.4', 'ml-6.6d'], tags: ['VC dimension', 'halfspaces', 'Radon'], credit: 'Proof after Shalev-Shwartz & Ben-David, 2014; the split of points from Radon, 1921',
      refs: ['UML §9.1.3', 'UML Theorem 9.3 (authors’ PDF, p. 122)', 'Radon 1921, Mathematische Annalen 83, pp. 113–115', 'Cover 1965, equation (5)', 'Olazaran 1991, PhD thesis, University of Edinburgh, pp. 144–171', 'Minsky & Papert 1969, Perceptrons (not read; quoted from Olazaran)'],
      links: { 'the book, authors’ copy': BOOK, 'Radon’s paper (volume scan)': RADON, 'Cover’s paper': COVER, 'Olazaran’s history': OLAZARAN },
      statement: String.raw`A **halfspace** in $\R^d$ labels a point $x$ by the sign of $\ip{w}{x}+b$. The border may now lie anywhere: in the plane, any line.

For every $d\ge1$ the VC dimension of this class is exactly $d+1$:

(a) some set of $d+1$ points is shattered, for example $0,e_1,\dots,e_d$;
(b) **no** set of $d+2$ points is shattered.

In the plane: the corners of a triangle can be labelled in all $8$ ways by lines, but for *every* four points some labelling is out of reach. If no three of the four lie on one line, exactly 2 of the 16 are missing.`,
      idea: String.raw`**From 9.2.** Write a 1 in front of each point: $x'=(1,x)$ and $w'=(b,w)$. Then
$$\ip{w}{x}+b=\ip{w'}{x'}.$$
So $d+2$ shattered points in $\R^d$ would give $d+2$ vectors in $\R^{d+1}$ shattered through the origin. 9.2 forbids that. For the lower half take $b=y_0/2$ and $w_i=y_i-b$; then the value at 0 is $y_0/2$, and at $e_i$ it is $y_i$.

**Seen in the plane.** The dependence of the vectors $(1,x_i)$ says $\sum a_i=0$ and $\sum a_ix_i=0$. Put the points with $a_i>0$ in one group and those with $a_i<0$ in the other. Dividing by the common sum shows one point that lies in the convex hulls of both groups. If a line had one group strictly on each side, the hulls would be on different sides too, and could not meet. This is Radon’s split; cg-2.3 is about it.

For four points with no three in a row there are two shapes. Either they are the corners of a quadrilateral, and the diagonals cross; or one lies inside the triangle of the others.`,
      caption: String.raw`**Three points.** Turn and shift the line, or press *A labelling not made yet*, until you have collected all 8. Then put the points *in a row*: the game stops at 6, because no line has the middle point alone on one side. **Four points.** Collect again. You get 14 in both shapes, *four corners* and *one inside*. Switch on *show what is impossible, and why*: the red tiles are the two halves of Radon’s split, and the gold mark, a dot or a ring, lies in both hulls. Drag the points; you will find no four that give 16. **Count labellings.** Add points one by one. All $2^N$ are reached up to $N=3$; from 4 on the count falls behind. Try the grid and the row, which give fewer.`,
      scope: String.raw`**Not every three points.** Three points in a row get only 6 labellings. VC dimension 3 needs one shattered triple, and no shattered set of four.

**Counts.** With no three points on a line, $N$ points get $N^2-N+2$ labellings: 2, 4, 8, 14, 22, 32, 44, 58. The page counts them exactly in whole numbers. A point exactly on the line gives no labelling here.

**Parameters.** Here $d+1$ is also the number of parameters. That is no general rule; ml-6.6d shows a class with one parameter and infinite VC dimension.

**History.** Radon’s three pages prove a theorem that Eduard Helly had told them; the split is an unnamed step in it. We did not trace who first stated the VC dimension of halfspaces.

**XOR and the 1969 book.** The labelling with equal diagonals is XOR. That no line makes it was not the main point of Minsky and Papert’s book. Their theorems, as Olazaran reports them, are about perceptrons whose units see only a limited number of points or a limited area; networks with more layers they called a research problem and judged only by intuition. That the book ended the field is disputed. In Olazaran’s reading, money for two leading groups had run short before it appeared, and the verdict was a social process that the proofs did not force; Olazaran also records the authors’ wish to redirect funding.`,
      viz: shatterViz,
    },
    {
      num: '9.3a', kind: 'Definition', name: 'Linear regression with the squared loss',
      deps: ['ml-9.1a', 'ml-3.3a'], see: ['stat-12.1', 'nla-2.8', 'ml-4.6'], tags: ['linear regression', 'squared loss', 'empirical risk'], credit: 'Published first by Legendre, 1805; Gauss, 1809, claimed use since 1795', verify: true,
      refs: ['UML §9.2', 'UML pp. 123–124 and Exercise 1 (authors’ PDF)', 'Legendre 1805, Nouvelles méthodes, appendix, pp. 72–73', 'Gauss 1809, Theoria motus, art. 186 (translation by C. H. Davis)', 'Horst, Hill & Gorman, palmerpenguins (data collected by K. Gorman and the Palmer Station LTER; CC0)'],
      links: { 'the book, authors’ copy': BOOK, 'Legendre 1805': LEGENDRE, 'Gauss, English translation': GAUSS, 'the penguin data (CC0)': PENGUINS },
      statement: String.raw`In **linear regression** the label $y$ is a number and the hypotheses are the affine functions
$$h(x)=\ip{w}{x}+b$$
with $w\in\R^d$ and $b\in\R$.
With the **squared loss** $(h(x)-y)^2$ the risk is $L_D(h)=\mathbb E\,(h(x)-y)^2$, where $(x,y)$ is a fresh draw from the law $D$. The empirical risk on examples $(x_1,y_1),\dots,(x_m,y_m)$ is the **mean squared error**
$$L_S(h)=\frac1m\sum_{i=1}^m\bigl(h(x_i)-y_i\bigr)^2.$$
Empirical risk minimisation (ERM) picks $w$ and $b$ that make $L_S$ least.

The loss is a choice. The **absolute loss** $|h(x)-y|$ defines another risk and, in general, another best line. If $y$ is in grams, squared loss is in $\text{g}^2$ and absolute loss in $\text{g}$.`,
      idea: String.raw`Draw a square on each error. The empirical risk is the average area of the squares. A miss twice as long counts four times as much, so this loss dislikes one large miss more than several small ones.

As a function of $(w,b)$ the mean squared error is a sum of squares of linear expressions: a smooth convex bowl. At its bottom the derivatives are 0, which gives linear equations. Solving them is least squares (stat-12.2).

The mean absolute error is convex too, but made of flat pieces with edges. Its minimum can be found by a linear programme: minimise $\sum s_i$ subject to
$$-s_i\le\ip{w}{x_i}+b-y_i\le s_i.$$
With one variable, and at least two different $x$, some line through two of the data points is always optimal. That is why the absolute line jumps from one pair of points to another, or does not move at all, while the squared line slides.

Legendre chose the squares because they are simple and strike a balance among the errors, without any theory of chance. Gauss also mentions the older proposal to make the sum of absolute errors least, and remarks that such a solution fits some of the observations exactly.`,
      caption: String.raw`**Fit a line by hand.** Drag the gold rings or use the sliders. The blue areas are the squared errors, and their mean is the depth on the right-hand map. Press *Least squares line*: the gold dot drops into the green one. Switch the loss to *absolute*. The same line is no longer the best; press *Least absolute line*. **Pull one point away.** We change one mass, which was never measured so. The blue slope follows in a straight line; the orange one stays where it was, however far bird 4 goes up. Then choose bird 2, far out on the right, and push it up by 3,000 g: now the orange line runs after it, almost as steeply as the blue one. **Other birds.** Learn from 20 birds and read the misses for all the others. Then learn from Adelie only: in this draw the line misses Gentoo most.`,
      scope: String.raw`**Data.** Body mass and flipper length of 342 penguins of three species, Palmer Archipelago, 2007–2009, collected by Kristen Gorman and the Palmer Station LTER and published by Horst, Hill and Gorman (CC0). The eight birds are the first eight Gentoo rows. For all 342, least squares gives mass $\approx-5{,}781+49.69\times$ flipper, the least absolute line $-5{,}987+50.61\times$ flipper. Each wins by its own measure: 154,546 against 155,142 $\text{g}^2$, and 313.0 against 312.0 $\text{g}$. The pooled line describes a mixture of species; it is not a law of growth.

**What ERM promises.** Small training error means small true risk only when enough birds come from the *same* law as the later ones. A sample of one species breaks that. VC dimension is defined for two labels and does not apply here. With parameters stored in 64 bits the class is finite, and for a loss between 0 and 1 the bound of ml-4.6 says that 18,483 examples are **enough** for $d=1$, $\eps=0.1$, $\delta=0.05$. That is a crude bound, not a need, and without a limit on the loss it fails.

**Neither loss is right in itself.** The absolute loss often shrugs off one wild $y$, but not where a single point decides the slope, as bird 2 does. It can have many best lines; here it has one, both for the eight birds and for all 342.

**Priority.** Legendre published first. Gauss wrote in 1809 of having used the principle since 1795. We give both and decide nothing.`,
      viz: squaresViz,
    },
    {
      num: '9.3c', kind: 'Algorithm', name: 'Polynomial regression by a feature map',
      deps: ['ml-9.3b'], see: ['nla-2.12', 'ml-7.4a', 'ml-5.2b'], tags: ['polynomial regression', 'feature map', 'overfitting'], credit: 'Textbook method; this form after Shalev-Shwartz & Ben-David, 2014', verify: true,
      refs: ['UML §9.2.2', 'UML pp. 125–126 (authors’ PDF)', 'NOAAGlobalTemp v6.1.0, NOAA National Centers for Environmental Information', 'NIST Statistical Reference Datasets, linear regression, Filip'],
      links: { 'the book, authors’ copy': BOOK, 'temperature series (NOAA)': NOAA, 'a hard test problem (NIST)': FILIP },
      statement: String.raw`**Given:** examples $(x_1,y_1),\dots,(x_m,y_m)$ with numbers $x_i,y_i$, and a degree $n$.

**Goal:** a polynomial $p(x)=a_0+a_1x+\dots+a_nx^n$ of least mean squared error.

**Step 1, lift.** Replace each $x_i$ by the vector
$$\psi(x_i)=(1,x_i,x_i^2,\dots,x_i^n)$$
with $n+1$ entries.
**Step 2, fit.** Solve the linear least squares problem for $a$, since
$$p(x)=\ip{a}{\psi(x)}.$$
**Step 3, return.** Draw $x\mapsto\ip{a}{\psi(x)}$.

“Linear” means linear in the coefficients $a$, not in $x$. With an exact minimum the training error never rises with $n$. If all $x_i$ differ, it is 0 from $n=m-1$ on. The error on other examples need not fall.`,
      idea: String.raw`The curve $(x,x^2)$ is a parabola on the floor. Put each measurement above its place on that curve and fit a flat plane through the cloud. The plane is flat; read only above the parabola, it bends. No new theory is needed: 9.3a does all the work, in more dimensions.

**Why training error cannot rise.** Every polynomial of degree $n$ is also one of degree $n+1$ with last coefficient 0. A larger class cannot have a worse best member. With $m$ coefficients the curve can pass through all $m$ points.

**Two different troubles.** *Overfitting*: the exact minimiser follows the accidents of the sample, and misses elsewhere. It is a property of the exact answer. *Ill-conditioning*: the columns $1,x,x^2,\dots$ are nearly dependent, so rounding destroys the computed answer. Then even the *training* error is too large. The cure for the second is another basis of the same space, and a method that does not form $A^{\mathsf T}A$. It does nothing against the first.

A test: a training error that rises with the degree cannot come from overfitting. The minimum was not found.`,
      caption: String.raw`**Lift and fit a plane.** Move $a_0,a_1,a_2$ to bring the plane near the gold points, then press *Best plane*. *Look along the t² axis* turns the space picture into the flat one. **Choose the degree.** With 20 random years, raise the degree: the gold error falls, the green one has no smooth valley but jumps. Press *Other years*: another degree may win. Try *every other year*, where the held-out years lie between the used ones, then *the early years*, where the curve must run on into years it never saw. **Choose the basis.** With powers of the year the orange error almost stops falling at degree 4, although the exact one goes on down. Choose either of the other two sets of columns: both agree with the exact fit.`,
      scope: String.raw`**Data.** Global mean surface temperature 1850–2025, NOAAGlobalTemp v6.1.0, a work of the United States Government. NOAA gives the values relative to 1991–2020; we moved them to 1981–2010 and rounded to 0.001 °C. The yearly values are estimates from thermometers, and coverage was sparse in the first decades.

**A polynomial is not a climate model.** It knows no cause. Carried past the data, high degrees shoot off: learned up to 1985, degree 9 misses the later 40 years by 56 °C, degree 2 by 0.24.

**Held-out years are not quite fresh.** Neighbouring years resemble each other, so a random or alternating split makes the test easier than a real forecast. The minimum over degrees is also chosen on those same years, hence a little too good. The numbers belong to one split.

**The numbers.** The exact fits use Legendre polynomials and orthogonal columns. The orange fits solve $A^{\mathsf T}A\,a=A^{\mathsf T}y$ in ordinary double precision, about 16 digits. Scaled time is $t=(\text{year}-1937.5)/87.5$. The condition numbers were computed with extra digits: at degree 8 about $2\cdot10^{39}$ for powers of the year, 539 for powers of $t$, 4.0 for Legendre. Since $A^{\mathsf T}A$ squares them, trouble is possible beyond about $10^8$; it is a worst case, and degree 2 still comes out well. NIST’s test problem Filip, 82 points and degree 10, is offered for testing software on such cases.`,
      viz: liftViz,
    },
    {
      num: '9.3e', kind: 'Proposition', name: 'Logistic-loss ERM is maximum likelihood',
      deps: ['ml-9.3d'], see: ['stat-3.5', 'deep-1.10'], tags: ['logistic regression', 'maximum likelihood', 'separation'], credit: 'Textbook result; the name logistic goes back to Verhulst, 1845, the word logit to Berkson, 1944 (after Cramer)', verify: true,
      refs: ['UML §9.3', 'UML equation (9.10), pp. 126–127 (authors’ PDF)', 'Soudry et al. 2018, JMLR 19, Lemma 1 and Theorem 3', 'Report of the Presidential Commission on the Space Shuttle Challenger Accident, vol. 1, 1986, pp. 129–131 and 145–146', 'Cramer 2002, The Origins of Logistic Regression, sections 2–3', 'Verhulst 1845 and Berkson 1944 (not read; known from Cramer)', 'Challenger USA Space Shuttle O-Ring data, donor D. Draper, UCI Machine Learning Repository (CC BY 4.0)', 'Dalal, Fowlkes & Hoadley 1989, JASA 84, 945–957 (not read; listed in the UCI file)'],
      links: { 'the book, authors’ copy': BOOK, 'separable data and gradient descent': SOUDRY, 'the Commission’s report (scan)': ROGERS, 'O-ring data (UCI, D. Draper)': RINGS, 'licence of that data, CC BY 4.0': CCBY, 'history of the method': CRAMER },
      statement: String.raw`Let $\sigma(z)=1/(1+e^{-z})$ and labels $y_i=\pm1$. **Suppose** that, given the $x_i$, the labels are independent and
$$P(y=+1\mid x)=\sigma(\ip{w}{x}).$$
The logistic loss of $w$ on $(x,y)$ is $\ln(1+e^{-y\ip{w}{x}})$, and $L_S(w)$ is its mean over $m$ examples. Then for **every** $w$
$$\begin{aligned}&m\,L_S(w)\\&\quad=-\ln\prod_{i=1}^mP(y_i\mid x_i,w).\end{aligned}$$
So $w$ minimises the logistic training loss if and only if it maximises the conditional likelihood. (A constant coordinate in $x$ gives the bias.)

A minimiser need not exist. If some $w^*$ has $y_i\ip{w^*}{x_i}>0$ for all $i$, the loss has infimum 0 and no finite $w$ attains it.`,
      idea: String.raw`**One line of algebra.** Since $1-\sigma(z)=\sigma(-z)$, both labels fit one formula:
$$P(y\mid x,w)=\sigma(y\ip{w}{x}).$$
Hence
$$-\ln P(y\mid x,w)=\ln\bigl(1+e^{-y\ip{w}{x}}\bigr).$$
Independent labels multiply their probabilities, and the logarithm turns the product into a sum. That sum is $m$ times the mean. The factor $m$ moves the curve, not its lowest point.

**No minimum on separable data.** Every loss is above 0. Along $c\,w^*$ all exponents $-c\,y_i\ip{w^*}{x_i}$ go to $-\infty$ as $c$ grows, so the loss sinks to 0. More confidence is always rewarded. For small enough steps, gradient descent then grows without end, but only like the logarithm of the number of steps (Soudry and colleagues). Software stops somewhere on the way, at a large and arbitrary $w$.

**What it does not say.** Nothing here shows that the sigmoid model is true. ERM can be used without believing it. Nor does it minimise the number of wrong labels.`,
      caption: String.raw`**Two formulas.** Move $w$. Each gold bar is the probability the model gave to the label that occurred. The orange curve multiplies those bars and takes $-\ln$; the dashed one averages the logistic loss and multiplies by $m$. They are computed separately and coincide. Choose *four, separable*: the curves fall for ever. **No minimum.** Take more steps: $w$ keeps climbing and the curve hardens into a jump. Add the point at $-0.5$, and $w$ settles at 1.788. **23 launches.** Read the fit at 31 °F with its interval, then move the reading to 65 °F, where there are data. Compare *each ring* with *7 flights only*: without the launches that had no damage, no trend can be detected.`,
      scope: String.raw`**The launches.** The Challenger broke apart on 28 January 1986 and seven people died; a field joint of the right booster had failed. The Commission’s table gives a calculated joint temperature of 31 °F (−1 °C); for the coldest point of the failed joint the report estimates 28 ± 5 °F. The page shows the 23 earlier launches whose boosters were recovered. STS-4 (80 °F) is unknown: its hardware was lost at sea. The report labels the temperatures of these launches as calculated too.

**The data set** is by David Draper (UCI, CC BY 4.0). Changed by us: the pressure column is left out; flight names and STS-4 are added from the Commission’s table. These data have been analysed many times; the earliest paper that the UCI file lists is by Dalal, Fowlkes and Hoadley (1989), which we have not read. The fits here are our own calculation.

**The fit.** With $y=+$ for distress in any field joint (7 of 23), logit $P\approx15.04-0.232\,T$, standard error of the slope 0.108. At 31 °F it gives over 99.9%, but that is 22 °F below the coldest earlier launch, and the 95% Wald interval runs from 48% up. Per ring the fit gives 82%, interval 16% to 99%. The model speaks of distress in O-rings, not of the loss of a vehicle, and nobody should read a forecast out of it.

**Definitions matter.** 41-C counts only through a heat mark on a ring; without it the slope is $-0.186$. If blow-by without erosion (61-A) is left out, it is $-0.367$. So for field joints the slope is negative under all three codings, but its size changes a lot. Counting every joint, nozzle and heat note in the table, 14 of 23 flights are marked and the slope is $-0.066$, standard error 0.068. Then the data do not settle even the sign: the 95% Wald interval runs from $-0.20$ to $+0.07$.

**Damage alone.** On the 7 flights with distress the slope per ring is $+0.001$, standard error 0.050. The Commission drew the two cases as its Figures 6 and 7. They count 3 incidents for 51-C, because a secondary ring is included; we count 2 primary rings. With 3, taken out of 12 rings on each flight, the slope on the 7 flights is $-0.020$, standard error 0.045: again no detectable trend. Figure 6 is the Commission’s own reconstruction of what was compared the evening before.

**Assumptions.** Independent flights, a straight line in the logit, six independent rings. Wald intervals are unreliable with so few flights; the thin lines use the profile likelihood.`,
      viz: logisticViz,
    },
  ],
};
