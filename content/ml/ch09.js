// UML chapter 9, part a: 9.1a, 9.1b, 9.1c, 9.1. Views in ch09.viz.js, models in ch09a.model.shared.js, data in ch09.data.shared.js.
import { convergenceViz, halfspaceViz, perceptronViz, programViz } from './ch09.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/copy.html', IRIS = 'https://archive.ics.uci.edu/dataset/53/iris', PENG = 'https://allisonhorst.github.io/palmerpenguins/', BDS = 'https://papers.neurips.cc/paper_files/paper/2000/file/39027dfad5138c9ca0c474d71db915c3-Paper.pdf', OLAZ = 'https://era.ed.ac.uk/bitstreams/dc0fad18-9a98-4b3a-acf1-9610af9592c6/download', HARKS = 'https://arxiv.org/pdf/2609.18342', MOHRI = 'https://arxiv.org/pdf/1305.0208', SONAR = 'https://archive.ics.uci.edu/dataset/151/connectionist+bench+sonar+mines+vs+rocks', CCBY = 'https://creativecommons.org/licenses/by/4.0/', CORNELL = 'https://news.cornell.edu/stories/2019/09/professors-perceptron-paved-way-ai-60-years-too-soon';

export default {
  collection: 'ml', chapter: 9, title: 'Linear Predictors',
  summary: String.raw`Halfspaces, linear regression and logistic regression all put a simple function on top of an affine map x ↦ ⟨w, x⟩ + b. If some halfspace makes no mistake on the sample, a linear programme finds one, and so does the Perceptron, after at most (RB)² corrections; halfspaces in ℝᵈ have VC-dimension d + 1. Least squares fits a line to numbers, and through a feature map also a polynomial. Logistic regression replaces the 0–1 loss by a convex one, and minimizing it is the same as maximizing a likelihood.`,
  items: [
    {
      num: '9.1a', kind: 'Definition', name: 'Halfspaces and affine predictors', verify: true,
      deps: ['ml-2.1d'], see: ['opt-2.3', 'opt-2.7', 'deep-1.4', 'ml-6.8'], tags: ['halfspace', 'linear classifier', 'homogeneous coordinates'], credit: 'Textbook form: Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §9.1', 'UML pp. 117–118', 'Ben-David & Simon 2000, abstract and introduction', 'Ben-David, Eiron & Long 2000 (not read; known from Ben-David & Simon)', 'Horst, Hill & Gorman, palmerpenguins (data from Palmer Station LTER, CC0)'],
      links: { 'the book (authors’ page)': BOOK, 'Ben-David & Simon': BDS, 'penguin data': PENG },
      statement: String.raw`Let $w\in\R^d$ and $b\in\R$. The **affine function** with weights $w$ and bias $b$ gives every point a score,
$$\begin{aligned}L_{w,b}(x)&=\ip wx+b\\&=\sum_{i=1}^dw_ix_i+b.\end{aligned}$$
The **halfspace rule** predicts the label $\sgn(\ip wx+b)\in\{-1,+1\}$. Here a score of exactly 0 gets no label and counts as a mistake. For $w\ne0$ the points of score 0 form a hyperplane perpendicular to $w$, a line if $d=2$. The distance of $x$ from it is
$$\frac{|\ip wx+b|}{\norm w}.$$
With $w'=(b,w)$ and $x'=(1,x)$ in $\R^{d+1}$,
$$\ip wx+b=\ip{w'}{x'}.$$
So every halfspace rule in $\R^d$ is a rule with $b=0$ in $\R^{d+1}$, used only on the sheet $x_0=1$.`,
      idea: String.raw`**Why the distance formula holds.** Walk from $x$ along $-w/\norm w$. Each step of length $s$ lowers the score by $s\norm w$. The score reaches 0 after the length $(\ip wx+b)/\norm w$.
**What scaling does.** Multiply $w$ and $b$ by $c>0$: all scores grow by the factor $c$, and so does $\norm w$. Line, distances and labels stay. With $c<0$ the line stays and every label is swapped. So a rule is not one vector but a whole ray of them. The next lessons use this freedom to ask for scores of at least 1.
**Why one more dimension helps.** Adding a constant 1 to each point turns "score plus bias" into one inner product. Then the line lies in a plane through the origin, and proofs need only that case. An inner product is positive exactly when the angle is acute. That is why, one dimension up, "+" means an angle below 90° with $w'$. In $\R^d$ itself the same test with $w$ works only if $b=0$: with a bias the angle must be measured from a point on the line.`,
      caption: String.raw`**Turn and shift:** drag the line by its dot, or use the sliders, and watch points change their label. Then change the factor to 2: on the right the scores stretch, the distances stay, no label changes. At −1 every label is swapped. At 0 the rule is gone. **One dimension up:** the grey sheet is the old plane at height 1. The purple plane passes through the origin and cuts it in the old line. Right: the filled dots use the angle in ℝ³, the rings the angle in the plane. Set the shift to 0 and the two agree. **Penguins:** each cell of the map is one line, its colour the number of mistakes; the scale is under the map. Press the button to jump to a cell with the fewest, marked green. Then choose Chinstrap: no line does the job.`,
      scope: String.raw`**In the plane** the line meets the second axis at $-b/w_2$, but only if $w_2\ne0$.
**The penguins** are 151 Adelie, 68 Chinstrap and 123 Gentoo penguins measured near Palmer Station, Antarctica. Lengths are divided by 15 mm (flipper) and 2 mm (bill depth), so that both matter for distances; the distance depends on this choice, the labels do not. The best counts, 0 and 53, come from an exact search through all lines through two birds, moved a little to either side. The map has steps of 2° and 0.05; on it the Chinstrap count goes down only to 54.
**Zero mistakes on the sample** says nothing certain about new birds. For a class of VC dimension $d+1$, a sample size of order $(d+\ln(1/\delta))/\eps$ is enough up to a logarithmic factor if some halfspace is perfect (6.8).
**If no halfspace is perfect,** finding the one with the most correct labels is NP-hard, and so is getting within some constant factor of that largest number (Ben-David, Eiron and Long 2000, as reported by Ben-David and Simon 2000). That is about the worst case with the dimension as part of the input. In the plane, as here, one can try all splits.`,
      viz: halfspaceViz,
    },
    {
      num: '9.1b', kind: 'Algorithm', name: 'ERM for separable halfspaces by linear programming', verify: true,
      deps: ['ml-9.1a'], see: ['opt-4.4', 'opt-4.7', 'opt-2.7'], tags: ['linear programming', 'separability', 'ERM'], credit: 'Textbook form: Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §9.1.1', 'UML pp. 119–120', 'Iris data, collected by Edgar Anderson, published by R. A. Fisher 1936 (not read), UCI repository, corrected file (CC BY 4.0)', 'T. Sejnowski & R. P. Gorman, Connectionist Bench (Sonar, Mines vs. Rocks), 1988, UCI repository (CC BY 4.0)'],
      links: { 'the book (authors’ page)': BOOK, 'iris data': IRIS, 'sonar data': SONAR, 'licence CC BY 4.0': CCBY },
      statement: String.raw`Let $(x_1,y_1),\dots,(x_m,y_m)$ be examples with $x_i\in\R^d$ and $y_i=\pm1$. For a bias, first add the constant 1 to each $x_i$ (9.1a). The sample is **separable** if some $w$ has $y_i\ip w{x_i}>0$ for all $i$. This holds if and only if the linear programme
$$\begin{gathered}\min_{w}\ \ip gw\quad\text{subject to}\\ y_i\ip w{x_i}\ge1\quad(i=1,\dots,m)\end{gathered}$$
has a feasible point. Every feasible $w$ is a halfspace with **no mistake on the sample**, so it is an ERM hypothesis. The book takes the goal $g=0$: then all feasible points are equally good. The programme can be solved in time polynomial in $m$, $d$ and the number of bits of the input.`,
      idea: String.raw`**Look at the other space.** The unknown is $w$. So draw the plane of all $w$. One example says $y_i\ip w{x_i}\ge1$, and that is a half-plane there. The sample asks for all of them at once: the common part of $m$ half-planes.
**Why "at least 1" and not "more than 0".** Linear programmes need closed conditions. Nothing is lost: if all scores $y_i\ip w{x_i}$ are positive, let $\gamma$ be the smallest and take $w/\gamma$. Its scores are at least 1. The 1 is a choice of scale, not a distance of 1.
**What the goal does.** With $g=0$ any feasible point may come out; it depends on the solver. A goal $g\ne0$ picks a corner, or a whole edge, or runs off to infinity.
**What it cannot do.** Among hyperplanes through the origin, the shortest feasible $w$ has the largest distance to the nearest example. It need not be a corner, and its goal $\norm w^2$ is quadratic. Finding it is another kind of programme. With a bias added as a constant, $b$ counts in the length too. That gives the largest distance one dimension up, and in general not the widest gap between the examples themselves.
**An empty region** is an answer too: the sample is not separable.`,
      caption: String.raw`**One half-plane per example:** move example 1 with the arrows, then back again. Its orange edge moves in the space of weights. Set the second number of the goal to 0: another corner wins. Set both numbers of the goal to 0: now every green point is optimal, and you must pick one. Take the smallest length: for these three examples it is (0.8, 0.4), not a corner. Flip the label of example 1: the region is empty. Flip it back and flip example 2: a region remains. **A hundred flowers:** drag the gold point until no demand is left, in the green region. Lower $b$ to 3.3 and the region is gone, because scores of 1 need larger numbers. Then choose versicolor against virginica: the hulls overlap, and no $b$ helps.`,
      scope: String.raw`**The left picture has no bias:** its lines pass through the origin, so that $w$ has two numbers and fits on the page. The flowers have a bias $b$; the right picture is one slice of a three-dimensional region. The grid of the examples lets the page decide "empty", "corner" and "edge" with whole numbers. The unbounded green region is cut at the frame.
**Real results, computed for this page.** Setosa and versicolor (50 flowers each) are separable by petal length and width. With the constant 1 cm, the line of the shortest $(b,w)$ stays 0.60 cm away from its nearest flower; the best line reaches 0.65 cm. Versicolor and virginica are not, even with all four lengths: then the programme is infeasible. 208 sonar echoes of 60 numbers each, 111 from a metal cylinder ("mines") and 97 from rocks, are separable with a bias.
**No mistake on the sample is not a good forecast.** The sonar rule has 61 free numbers for 208 echoes. For purely random labels on 208 points in general position separability would have probability about $6.5\cdot10^{-10}$, so there is structure. The error on new echoes is still another question.
**If the sample is not separable** this programme gives no $w$ at all, not the one with the fewest mistakes. That problem is hard (9.1a).
**Data:** iris, collected by the botanist Edgar Anderson and published by R. A. Fisher in 1936; UCI repository, CC BY 4.0, turned into whole tenths of a centimetre. We use the corrected file: two rows of the usual one are wrong.`,
      viz: programViz,
    },
    {
      num: '9.1c', kind: 'Algorithm', name: 'The Batch Perceptron', verify: true,
      deps: ['ml-9.1a'], see: ['ml-9.1b', 'neuro-8.10', 'deep-1.4', 'deep-1.1'], tags: ['perceptron', 'online updates', 'history of machine learning'], credit: 'Frank Rosenblatt (perceptron 1957–58; the correction rule in print about 1960)',
      refs: ['UML §9.1.2', 'UML p. 120 and Exercise 9.5', 'Olazaran, PhD thesis, Edinburgh 1991, pp. 61–64', 'Harks, arXiv 2609.18342 (preprint, 2026), pp. 1–3', 'Block & Levin 1970 (not read; theorem as stated by Harks)', 'Rosenblatt 1958 and 1962 (not read; known from Olazaran)', 'Cornell Chronicle, September 2019', 'Iris data, collected by Edgar Anderson, published by R. A. Fisher 1936 (not read), UCI repository, corrected file (CC BY 4.0)'],
      links: { 'the book (authors’ page)': BOOK, 'Olazaran’s thesis': OLAZ, 'Harks 2026': HARKS, 'Cornell Chronicle': CORNELL, 'iris data': IRIS, 'licence CC BY 4.0': CCBY },
      statement: String.raw`Input: examples $(x_1,y_1),\dots,(x_m,y_m)$ with $y_i=\pm1$; for a bias, each $x_i$ starts with the constant 1.
(1) Start with $w=0$.
(2) If some $i$ has $y_i\ip w{x_i}\le0$, choose one such $i$ and set
$$w\leftarrow w+y_ix_i.$$
Repeat this step.
(3) If there is none, stop and output $w$.
A score of exactly 0 is a mistake, so the start $w=0$ always leads to an update. The rule does not say which mistaken example to take. If it stops, the output makes no mistake on the sample. **It stops for every separable sample** (9.1). It never stops for any other, since stopping would mean a separating $w$.`,
      idea: String.raw`**One update helps the example it uses,** by exactly
$$y_i\ip{w+y_ix_i}{x_i}=y_i\ip w{x_i}+\norm{x_i}^2.$$
It turns $w$ towards $y_ix_i$. But one push may be too small to correct that example, and it may spoil others. So the number of mistakes can go up from one update to the next, even in a run that ends well.
**Everything is a sum.** At any time $w$ is a sum of vectors $y_ix_i$, each as often as it was used. A fixed step size $\eta>0$ would only multiply this sum by $\eta$: from the start 0 it changes no decision at all.
**If no line exists.** The run goes on for ever, but the weights do not blow up. The theorem of Block and Levin says that they stay within a fixed distance of the start, whatever the order. If the data are whole numbers and the order is fixed, only finitely many states are possible, so the run must come back to an earlier state and repeat. In general, only the bound is promised, not a cycle.`,
      caption: String.raw`**Step by step:** the page opens after 5 updates. Press "Next update" and follow one example: its gold push in the middle, the new line on the left, the mistakes on the right. In this first example they go up three times before the run stops after 9. "Back to 0" shows the start. Taken in turn, "Narrow gap" needs 155 updates, and "XOR corners" returns to $w=0$ after 4 and starts again. Then move the examples, flip labels, or choose another way to pick the next one. **Real flowers:** on sepals, taken in turn in the order of the file, the rule needs 1,518 updates. Move the slider along the run, choose another order. Go back to "in turn" and switch "centre the data first" on: 4 updates (14 with "lowest score"). Versicolor against virginica never stops. **When no line exists:** after 100,000 updates the length of $w$ is still growing. Press "All 30 million updates": it levels off. The slider shows every stage between.`,
      scope: String.raw`**Whole numbers.** Scores of exactly 0 decide many steps. The flowers are therefore counted in tenths of a centimetre and the constant is 1 cm. Ordinary decimal arithmetic in centimetres misses such ties and gives 1,562 updates instead of 1,518. Centring subtracts the mean of the 100 flowers; it changes the size of $x$ against the constant, and so the count. How much depends on the order too. In the third view all four lengths are used, and the run was computed beforehand.
**A bounded run can look unbounded.** There $\norm w$ still grows after 100,000 updates and levels off near 1,833 cm in the order of the file. Another order levels off near 1,325 cm.
**Not the same as the Widrow–Hoff rule,** which corrects after every example, in proportion to the error of the score. The Perceptron corrects only on mistakes, by the full example.
**History.** The book dates the algorithm to 1958. Widrow, interviewed by Olazaran, thought that the learning rule was first published in early 1960. The Mark I machine at Cornell Aeronautical Laboratory had 400 light sensors, 512 association units and 8 response units. The wiring to the 512 units was fixed and random; only the last layer learned. That layer is the algorithm of this page. Some of the hype came from Rosenblatt: the Cornell Chronicle quotes Rosenblatt’s words "the first machine which is capable of having an original idea".
**Sources.** The boundedness theorem is quoted from a preprint of 2026 that names Block and Levin 1970.`,
      viz: perceptronViz,
    },
    {
      num: '9.1', kind: 'Theorem', name: 'Perceptron convergence: at most (RB)² updates',
      deps: ['ml-9.1c'], see: ['ladr-6.14', 'ml-9.1b', 'deep-6.13'], tags: ['perceptron', 'margin', 'mistake bound'], credit: 'Agmon, 1954; Novikoff, 1962 (credits as in UML); Rosenblatt’s own convergence theorem about 1960',
      refs: ['UML §9.1.2', 'UML Theorem 9.1, Remark 9.1 and Exercises 9.3–9.4', 'Mohri & Rostamizadeh, arXiv 1305.0208, Theorem 1', 'Olazaran, PhD thesis, Edinburgh 1991, pp. 63–64 and 71–72', 'Agmon 1954 and Novikoff 1962 (not read; credits from UML, statement from Mohri & Rostamizadeh)', 'Iris data, collected by Edgar Anderson, published by R. A. Fisher 1936 (not read), UCI repository, corrected file (CC BY 4.0)', 'T. Sejnowski & R. P. Gorman, Connectionist Bench (Sonar, Mines vs. Rocks), 1988, UCI repository (CC BY 4.0)', 'Horst, Hill & Gorman, palmerpenguins (CC0)'],
      links: { 'the book (authors’ page)': BOOK, 'Mohri & Rostamizadeh': MOHRI, 'Olazaran’s thesis': OLAZ, 'iris data': IRIS, 'sonar data': SONAR, 'licence CC BY 4.0': CCBY, 'penguin data': PENG },
      statement: String.raw`Let $(x_1,y_1),\dots,(x_m,y_m)$ be separable by a halfspace through the origin (for a bias, each $x_i$ contains the constant 1). Put
$$\begin{aligned}R&=\max_i\norm{x_i},\\ B&=\min\bigl\{\norm w:\\&\qquad y_i\ip w{x_i}\ge1\text{ for all }i\bigr\}.\end{aligned}$$
Then the Batch Perceptron, **started at $w=0$**, stops after at most
$$(RB)^2$$
updates, **whichever mistaken example it picks each time**. When it stops, $y_i\ip w{x_i}>0$ for all $i$.
$1/B$ is the largest possible distance between a separating hyperplane through the origin and the nearest example. The bound counts updates, not passes through the data. The numbers $m$ and $d$ do not appear in it.`,
      idea: String.raw`Let $w^\star$ reach the minimum: $\norm{w^\star}=B$. Let $w_t$ be the weights after $t$ updates. Watch two numbers.
**The inner product grows fast.** Each update adds $y_i\ip{w^\star}{x_i}\ge1$. So $\ip{w^\star}{w_t}\ge t$.
**The length grows slowly.** An update happens only at a mistake, $y_i\ip w{x_i}\le0$. Hence
$$\begin{aligned}&\norm{w+y_ix_i}^2\\&\ =\norm w^2+2y_i\ip w{x_i}+\norm{x_i}^2\\&\ \le\norm w^2+R^2,\end{aligned}$$
and $\norm{w_t}\le R\sqrt t$.
**Together,** the cosine of the angle between $w^\star$ and $w_t$ is
$$\frac{\ip{w^\star}{w_t}}{\norm{w^\star}\norm{w_t}}\ge\frac{t}{B\,R\sqrt t}=\frac{\sqrt t}{RB}.$$
By the Cauchy–Schwarz inequality no cosine is above 1. So $\sqrt t\le RB$.
**What the proof does not say:** the floor $\sqrt t/(RB)$ rises at every step; the cosine itself may fall. Any other separator in place of $w^\star$ gives a true bound too, but a larger one.`,
      caption: String.raw`**Shrink the gap:** the orange curve is the bound, the purple band the counts over all orders. Make $g$ small. For the even pair the count stays at 2, for the uneven pair it grows, and the bound is far above both. Tilt your own separator: its bound is true but never smaller. **Reach the bound:** the chain of 4 needs 4 updates, exactly the bound, in 12 of its 24 orders, and 2 in the others. Make it longer, then try the flowers: none of the 200 shuffled orders comes near the line. **The proof, drawn:** move the last slider. The purple curve never goes below its floor (for the uneven pair it lies exactly on it), the teal one never above its ceiling. The run must end at the latest when the floor of the cosine reaches 1; the chain of 16 ends exactly there. With the uneven pair, start from a wrong $w$: the limits no longer apply, and the uneven pair needs 610 updates where the bound said 401.`,
      scope: String.raw`**An upper bound, not a forecast.** On sepals the bound allows 22,133 updates; the file order needs 1,518, and 200 shuffled orders 795 to 2,251. Moving the origin to the mean flower lowers the bound to 229 and the count in file order to 4: both depend on units and on the size of the constant. Only a common factor for all coordinates changes nothing.
**The start matters.** From another start the rule still ends, but $(RB)^2$ is no longer a limit. Rosenblatt’s own theorem, in the words Olazaran quotes, assumes that a solution exists and allows any start and any order in which every example returns; the quoted words give no number.
**Reached exactly.** Coordinate vectors need $m$ dimensions (Exercise 9.3). The chain in $\R^3$ is our solution of Exercise 9.4; its ties are decided with a tolerance of $10^{-9}$. In some other orders it stops earlier (for $m=4$ in half of all orders), so "must make $m$ mistakes" is not true for every order.
**$B$ can be huge.** The book remarks that it may grow exponentially with $d$. Our example: all non-zero 0–1 vectors, labelled + if the last 1 stands in an odd place. The shortest $w$ is $(1,-2,3,-5,8,\dots)$, the Fibonacci numbers with changing signs. A linear programme avoids this dependence.
**Sonar:** 208 echoes, 60 numbers and a constant. The bound allows 14,104,538 updates; counted were 2,729,231 updates in 275,227 passes. **Penguins:** Gentoo against Adelie, flipper length and bill depth in our own scaling.
**Finite runs prove nothing** about all samples; the proof does. Olazaran quotes a recollection by Minsky, who at first did not believe the theorem and admired Rosenblatt for guessing it.`,
      viz: convergenceViz,
    },
  ],
};
