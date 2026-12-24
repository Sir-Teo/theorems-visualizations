// Stochastic processes, chapter 8: 8.1 to 8.4. Views in ch08.viz.js, models in ch08a.model.shared.js, Vienna network in ch08.data.shared.js.
import { commuteViz, escapeViz, networkViz, voltageViz } from './ch08.viz.js';

const LPW = 'https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf', LP = 'https://rdlyons.pages.iu.edu/prbtree/book.pdf', DS = 'https://math.dartmouth.edu/~doyle/docs/walks/walks.pdf', KAK44 = 'https://www.jstage.jst.go.jp/article/pjab1912/20/10/20_10_706/_pdf', KAK45 = 'https://www.jstage.jst.go.jp/article/pjab1945/21/3-10/21_3-10_227/_pdf', CRRST = 'https://homes.cs.washington.edu/~ruzzo/papers/resist.pdf';

export default {
  collection: 'stoch', chapter: 8,
  title: 'Random walks on networks',
  summary: String.raw`A reversible chain is a walk on an electrical network: conductances are weights on the edges, hitting probabilities are voltages, and escape probabilities come from effective resistance. A round trip between two nodes takes, on average, resistance times total conductance. Resistance arguments, by cut sets and by flows of finite energy, explain why the simple walk returns for ever in the plane but may be lost in three dimensions, and sort trees into recurrent and transient ones. Hitting times on trees, a bound on the time to see every state, and Wilson’s algorithm for random spanning trees complete the picture.`,
  items: [
    {
      num: '8.1', kind: 'Definition', name: 'Networks and reversible chains',
      deps: ['stoch-4.9'], see: ['stoch-4.10', 'stoch-4.11', 'stoch-4.2', 'circ-2.12'], tags: ['networks', 'conductance', 'reversibility', 'detailed balance'], credit: 'The view of reversible chains as electrical networks is presented in Doyle & Snell, 1984, who trace it to earlier authors',
      refs: ['LPW §9.1', 'Norris §4.3 (syllabus guide; not read for this page)', 'LPW 2nd ed., pp. 116–117', 'Lyons & Peres, Probability on Trees and Networks, Corollary 2.21, p. 48 (loops)', 'Doyle & Snell, Random Walks and Electric Networks (preface)'],
      links: { 'Levin, Peres and Wilmer': LPW, 'Lyons and Peres': LP, 'Doyle and Snell': DS },
      statement: String.raw`A **network** is a finite connected graph with a number $c(x,y)=c(y,x)>0$ on every edge, its **conductance**. Its resistance is $1/c(x,y)$. Put $c(x,y)=0$ where there is no edge, and let
$$\begin{aligned}c(x)&=\sum_y c(x,y),\\c_G&=\sum_x c(x).\end{aligned}$$
The walk on the network steps from $x$ to $y$ with probability
$$P(x,y)=\frac{c(x,y)}{c(x)}.$$
It is irreducible and reversible, and its stationary law is
$$\pi(x)=\frac{c(x)}{c_G}.$$
**Conversely**, every irreducible reversible chain on a finite set is such a walk: take $c(x,y)=\pi(x)P(x,y)$. The conductances are fixed only up to one common factor.

A **loop** at $x$ is one way out of $x$, so it enters $c(x)$ and $c_G$ **once**. An ordinary edge enters $c_G$ twice.`,
      idea: String.raw`In the long run the share of steps that go from $x$ to $y$ is
$$\begin{aligned}\pi(x)P(x,y)&=\frac{c(x)}{c_G}\cdot\frac{c(x,y)}{c(x)}\\&=\frac{c(x,y)}{c_G}.\end{aligned}$$
This does not change when $x$ and $y$ are swapped. That is detailed balance (stoch-4.9), so $\pi$ is stationary. A wire’s conductance is, up to a factor, the traffic on it in either direction.

For the converse, detailed balance says exactly that $\pi(x)P(x,y)$ is symmetric, so it can serve as a conductance. It gives back $c(x)=\pi(x)$ and the same $P$.

Can you find the conductances without knowing $\pi$? Give one wire the value 1. At its end the ratio of two chances tells the value of the next wire, and so on. Going round a cycle you come back to the first wire, and the number must be the one you started with. It is, on every cycle, exactly when the chain is reversible: this is Kolmogorov’s criterion (stoch-4.10). For a chain that prefers to go round one way, the numbers never settle.`,
      caption: String.raw`**Conductances make a chain:** pick a wire, by button or by a click near its middle, and change its conductance. The black marks are computed from the conductances alone; the bars come from one walk. Lengthen the walk and the bars approach the marks. The two bars of a wire tend to the same height. Now raise the loop at A: the walker spends more time at A, though the loop leads nowhere. Take wires away until a node is cut off.

**Does a chain have conductances?** Here you choose the *chances*. The middle chart carries a conductance round the triangle three times. At the start each lap multiplies it by 1.5: the coloured lines climb. Press the button: the third chance is chosen so that the lines are level, and the two bars of each wire become equal. Now make all three chances 70% and look at the traffic.`,
      scope: String.raw`**Not every chain is a network.** Only reversible ones are. The rotating triangle is irreducible and has a stationary law, but no conductances. Hitting probabilities of such chains still obey the averaging rule of 8.2; they are just not the voltages of a network of resistors.

**Loops are a convention.** In graph theory a loop often counts twice in the degree. Here it counts once, as in Levin and Peres and in Lyons and Peres. Then $c_G$ is twice the sum of all conductances only if there are no loops. Example: a triangle with unit wires and a loop of conductance 2 at one node has $c=(4,2,2)$ and $c_G=8$, not 10. That node has $\pi=\tfrac12$, and the walker is there every 2 steps on average. A loop changes $\pi$ and all times. It changes no voltage and no resistance between two nodes. Parallel edges may be merged: their conductances add.

**One walk.** The bars come from a single seeded run from A, started afresh when you change something. A run shows how close the shares get; it proves nothing. After few steps, or with weak wires between two parts, they can be far off.

**In the triangle** the chain never stays where it is, and it can go round both ways: no chance is 0. The button computes the third chance from the first two.`,
      viz: networkViz,
    },
    {
      num: '8.2', kind: 'Theorem', name: 'Hitting probabilities are voltages',
      deps: ['stoch-8.1', 'stoch-2.9', 'circ-2.14'], see: ['stoch-2.2', 'em-6.15'], tags: ['harmonic functions', 'voltage', 'Dirichlet problem', 'Brownian motion'], credit: 'Kakutani, 1944 (hitting probabilities of plane Brownian motion as harmonic measure); for networks, Doyle & Snell, 1984, call the link long recognised and cite Kakutani, Kemeny, Snell & Knapp, and Kelly',
      refs: ['LPW §9.3', 'Norris §4.3 (syllabus guide; not read for this page)', 'LPW 2nd ed., Proposition 9.1 and Remark 9.3, pp. 117–118', 'Kakutani 1944, Two-dimensional Brownian motion and harmonic functions, p. 706', 'Kakutani 1945, Markoff process and the Dirichlet problem, p. 227 (first pages)', 'Doyle & Snell, preface'],
      links: { 'Levin, Peres and Wilmer': LPW, 'Kakutani 1944': KAK44, 'Kakutani 1945': KAK45, 'Doyle and Snell': DS },
      statement: String.raw`Take an irreducible chain on a **finite** set, a non-empty set $B$ of states and a value $h_B$ at each state of $B$. Let $\tau_B$ be the first time the chain is in $B$. Then
$$h(x)=\mathbf E_x\,h_B(X_{\tau_B})$$
is the **only** function that equals $h_B$ on $B$ and satisfies, at every $x$ outside $B$,
$$h(x)=\sum_yP(x,y)\,h(y).$$

In a network this rule is Kirchhoff’s node law with Ohm’s law. So hold node $a$ at 1 volt and node $z$ at 0 volts and leave the others free. The voltage at $x$ is
$$h(x)=\mathbf P_x(\tau_a<\tau_z),$$
the chance that the walk hits $a$ before $z$.
The rule and the uniqueness need no reversibility. Only the word *voltage* does.`,
      idea: String.raw`**The chance obeys the rule.** Look one step ahead: from $x$ the walk goes to $y$ with probability $P(x,y)$, and from there everything starts afresh.

**The voltage obeys it too.** The currents that leave a free node add up to 0:
$$\sum_y c(x,y)\bigl(h(x)-h(y)\bigr)=0 .$$
Divide by $c(x)$: the voltage at $x$ is the average of its neighbours’ voltages, with weights $P(x,y)$.

**There is only one solution.** The difference $g$ of two solutions obeys the rule outside $B$ and is 0 on $B$. Take a state where $g$ is largest. An average can reach the largest value only if all its members do, so the neighbours have it as well, and so on along a path into $B$. There $g=0$. So $g\le0$ everywhere, and in the same way $g\ge0$ (the maximum principle, stoch-2.9).

The last step used that the set is finite: a largest value exists. On an endless network it may not, and uniqueness can fail.`,
      caption: String.raw`**A round plate** is cut into squares; every crossing is a node, and the first point beyond the plate catches the walk. The colours are voltages, found by solving the equations. The green curve counts walks. Take more walks and see it settle near the horizontal line, the voltage; once there are many, the share should lie in the band about 95% of the time. Make the arc longer or shorter and move the start (click the plate or use the sliders): voltage and walks change together. In the third chart the squares get finer and the voltage approaches Kakutani’s exact number for Brownian motion. Last, make the wires in the patch ten times better. The walks still follow the voltage, but Kakutani’s formula is for an even plate, so its line goes.

**An endless line:** 1 volt at 0. Cut the line at the far end and hold that end at 0 V or at 1 V. Move the far end away. With 60% to the right the two answers stay apart: on the endless line the rule does not decide. Set 50% or less and the gap closes.`,
      scope: String.raw`**What the voltage is not.** It is the chance to be at $a$ first. It is not the share of time spent there and not the current.

**The plate.** With $n$ squares from centre to rim, a crossing belongs to the plate if it is less than $n-\tfrac12$ squares from the centre. A walk therefore stops close to the true circle, on average. Its last point counts as 1 volt if its direction lies on the arc. The finite network is solved exactly, up to rounding; only the comparison with the circle is approximate, and coarse squares can be off by several hundredths, near the rim by more. The start keeps away from the rim for this reason. For an even plate the exact number for Brownian motion from a point $q$ is
$$\frac{\varphi}{\pi}-\frac{\ell}{2\pi},$$
where $\varphi$ is the angle under which $q$ sees the arc and $\ell$ the length of the arc, for a radius of 1 and angles in radians. With 32 squares only the voltage is computed, not walks.

**The endless line.** Let $p>\tfrac12$ be the chance to step right. Both $h(x)=1$ and
$$h(x)=\Bigl(\frac{1-p}{p}\Bigr)^{x}$$
are 1 at the place 0 and obey the rule at every $x\ge1$, and so does every mixture of them. The chance ever to reach 0 is the smaller one. For $p\le\tfrac12$ it is 1.

**Two papers.** Kakutani’s note of December 1944 states the result for Brownian motion in the plane: the chance to leave through a piece of the boundary is its harmonic measure. The paper of 1945 treats the boundary value problem through Markov processes. In the pages we read neither speaks of electrical networks. A 3 × 3 circuit with random resistors is in circ-2.14.`,
      viz: voltageViz,
    },
    {
      num: '8.3', kind: 'Definition', name: 'Effective resistance and escape probability',
      deps: ['stoch-8.2', 'circ-2.12'], see: ['circ-2.13', 'em-6.15', 'stoch-2.8'], tags: ['effective resistance', 'escape probability', 'Rayleigh monotonicity', 'geometric distribution'], credit: 'Standard; the probability of reaching a set before returning is tied to the current by Nash-Williams, 1959',
      refs: ['LPW §9.4', 'LPW 2nd ed., (9.11), Proposition 9.5, Lemma 9.6, pp. 119–120; Corollary 9.13, p. 123; §21.2, p. 293', 'Nash-Williams 1959, Random walk and electric currents in networks (abstract)'],
      links: { 'Levin, Peres and Wilmer': LPW, 'Nash-Williams 1959': 'https://doi.org/10.1017/S0305004100033879' },
      statement: String.raw`Let $a\ne z$ be two nodes of a finite connected network. Hold them at voltages $W(a)>W(z)$ and let $I$ be the total current that enters at $a$. The **effective resistance** is
$$R(a\leftrightarrow z)=\frac{W(a)-W(z)}{I}.$$
It does not depend on the voltages chosen.

Let $\tau_z$ be the first time at $z$ and $\tau_a^+$ the first time at $a$ **after at least one step**. The chance to **escape** from $a$ is
$$\mathbf P_a(\tau_z<\tau_a^+)=\frac1{c(a)\,R(a\leftrightarrow z)}.$$
Equivalently, the number of visits to $a$ before $z$ is reached, the start included, has a geometric law with mean
$$c(a)\,R(a\leftrightarrow z).$$`,
      idea: String.raw`Put 1 volt on $a$ and 0 on $z$. Then $1-W(x)$ is the chance to reach $z$ before $a$ from $x$ (8.2). Take one step from $a$ and use this:
$$\begin{aligned}&\sum_x\frac{c(a,x)}{c(a)}\bigl(1-W(x)\bigr)\\&\quad=\frac{\text{current out of }a}{c(a)}=\frac{1}{c(a)R}.\end{aligned}$$
Read it as a comparison. If all neighbours of $a$ were at 0 volts, the current would be $c(a)$. The network allows only $1/R$. The escape probability is the current that flows as a share of the most that could.

Each time the walker is at $a$, it escapes with this same chance, whatever happened before. So the visits form a row of independent tries until the first success: a geometric law, whose mean is one over the chance.

**More wires.** By Rayleigh’s law (circ-2.13) a new wire never raises $R$. If it does not touch $a$, then $c(a)$ stays, and the chance to escape cannot fall. If it touches $a$, then $c(a)$ grows as well. The wire may lead the walker into a side street from which it comes back.`,
      caption: String.raw`**Count the escapes:** the walker starts at $a$ again and again. Every try ends at $z$; the bars show how many visits to $a$ it took, the dots the geometric law. Move $a$ and $z$, by slider or by a click. In the two towns, put them on different sides of the road: all the current must pass it. Take 5,000 tries and compare the two numbers in the text below the charts.

**Add a wire:** begin with the square, $a$ at node 1, $z$ at node 2, and a new wire between 1 and 3. Raise its conductance: the resistance falls, and the chance to escape falls too. Now lay the wire between 2 and 4, which does not touch $a$: the chance rises. A wire between 1 and 2, straight to the goal, touches $a$ and raises it all the same.`,
      scope: String.raw`**Use $c(a)$, not $\pi(a)$.** The formula needs the total conductance at $a$ itself. With the stationary probability $\pi(a)=c(a)/c_G$ it would be wrong by the factor $c_G$. The textbook’s equation (21.2) prints $\pi(a)$, though its text leads to $c(a)$.

**Rayleigh’s law is about $R$, not about escape.** On the square with unit wires, $a$ and $z$ side by side, $R=\tfrac34$ and the chance to escape is $\tfrac23\approx0.667$. With the diagonal at $a$ they are $\tfrac58$ and $\tfrac8{15}\approx0.533$. Touching $a$ makes a fall possible, not certain. A new wire may also change nothing: if both its ends have the same voltage, no current uses it.

**Loops.** A loop at $a$ leaves $R$ alone but adds to $c(a)$: going round it is a step that returns at once. There are none in this view.

**How it is computed.** Resistances come from the equations of the network with one node held at 0, solved directly. The tries are seeded simulations; the error given is two standard errors.

**Endless networks.** There $R(a\leftrightarrow\infty)$ is a limit: join everything outside a large finite part into one node and let the part grow. The limit does not depend on how it grows, and the walk may never come back to $a$ exactly when the limit is finite. The lessons 8.5 to 8.8 use this. No finite picture can show it.`,
      viz: escapeViz,
    },
    {
      num: '8.4', kind: 'Theorem', name: 'Commute time identity',
      deps: ['stoch-8.3'], see: ['stoch-2.8', 'stoch-4.2', 'circ-2.13'], tags: ['commute time', 'hitting time', 'effective resistance', 'underground railway'], credit: 'Chandra, Raghavan, Ruzzo, Smolensky & Tiwari, 1989 (journal version 1996/97); they name Aldous, Broder, Doyle, Karlin & Snell as finders of other proofs',
      refs: ['LPW §10.3', 'LPW 2nd ed., Proposition 10.7, Proposition 10.10 and Remark 10.11, p. 132', 'Chandra, Raghavan, Ruzzo, Smolensky & Tiwari, The electrical resistance of a graph captures its commute and cover times, pp. 1–11', 'Lyons & Peres, Exercise 2.108 (one-way times)', 'Aleliunas et al. 1979 (not read; known from Chandra et al.)'],
      links: { 'Levin, Peres and Wilmer': LPW, 'Chandra and colleagues': CRRST, 'Lyons and Peres': LP, 'open data of Wiener Linien': 'https://www.wienerlinien.at/open-data', 'line patterns, Vienna': 'https://www.wienerlinien.at/ogd_realtime/doku/ogd/wienerlinien-ogd-fahrwegverlaeufe.csv', 'licence CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/' },
      statement: String.raw`Let $\mathbf E_a\tau_b$ be the mean number of steps that the walk on a finite connected network needs from $a$ to its first visit to $b$ (the **hitting time**). The mean **round trip**, or commute time, is
$$\mathbf E_a\tau_b+\mathbf E_b\tau_a=c_G\,R(a\leftrightarrow b).$$
Here $c_G$ is the sum of $c(x)$ over all nodes, each loop counted once, and $R$ is the effective resistance. With $m$ edges of conductance 1 and no loops this is
$$2m\,R(a\leftrightarrow b).$$

**A new wire never raises $R$, but it always raises $c_G$.** The round trip may become shorter or longer. One case is safe: in a network of unit wires, a new unit wire laid directly between $a$ and $b$ never lengthens it.`,
      idea: String.raw`Let the walk go to and fro between $a$ and $b$ for ever and count the visits to $a$ in two ways.

In one round trip, visits to $a$ happen only on the way out: once $b$ is reached, the next visit to $a$ ends the trip and belongs to the next one. By 8.3 their mean number is $c(a)R$.

On the other hand, in the long run the walk is at $a$ in a share $\pi(a)=c(a)/c_G$ of all steps. So if a round trip takes $T$ steps on average,
$$c(a)\,R=\frac{c(a)}{c_G}\,T .$$
Cancel $c(a)$.

**When does a new wire help?** Take unit wires and send a unit current from $a$ to $b$. Let $d$ be the voltage difference between the ends $x,y$ of the new wire before it is there. Then
$$R'=R-\frac{d^2}{1+R(x\leftrightarrow y)},$$
while $m$ becomes $m+1$. The trip gets longer exactly when $(m+1)R'>mR$. For the direct wire $R'=R/(1+R)$, and the trip is no longer because $R\ge1/m$ always holds.`,
      caption: String.raw`**Draw and add wires:** the area of a rectangle is the mean round trip, width times height. Dashed: without the test wire. Filled: with it. On the square the diagonal makes the rectangle lower but wider, and the area grows from 6 to 6.25. Set the test wire from dot 1 to dot 2: that wire is there already, so the dashed rectangle shows the square without it. Now begin with the grid: the right-hand chart sorts all 24 new wires; click a bar to try one. Keep wires, take others out, and draw your own network.

**The Vienna underground:** a walker takes a random neighbouring station at every step. Choose $a$ and $b$ by slider or on the map. The current splits where there is more than one way. Go to Siebenhirten and Seestadt: more than 5,000 steps for the round trip, and the two halves differ. In the middle chart, stations on the dashed line have only one way to $a$.`,
      scope: String.raw`**“More wires, shorter trips” is wrong.** Three leaves on a centre: from the centre to a leaf and back takes 6 steps. Join the other two leaves and it takes 8, though $R=1$ as before. Between opposite corners of the 3 × 3 grid the trip takes 36 steps; of the 24 possible new unit wires 9 lengthen it and 15 shorten it. Over all pairs of dots and all new wires of that grid, 524 of 864 cases are longer.

**Only the sum.** $c_GR$ is the time there *and* back, not twice either half. The halves are equal on networks where every node looks like every other. In general they are not:
$$\begin{aligned}\mathbf E_a\tau_b=\tfrac12\sum_x&c(x)\bigl[R(a\leftrightarrow b)\\&+R(b\leftrightarrow x)-R(x\leftrightarrow a)\bigr].\end{aligned}$$

**Dots without wires** do not count. If $a$ and $b$ are not joined, no trip ends.

**Vienna** has 99 stations and 105 sections here, so $c_G=210$. It is a map of connections, every section one unit resistor. It is **not** a model of passengers: nobody travels at random, and running times, transfers and train frequencies are ignored. The dashed line is the older bound: a round trip takes at most $2m$ times the number of sections on the shortest way. Equality holds when there is only one way, as on the outer branches; 66 of the 105 sections are the only link between two parts.

**Data source:** Stadt Wien – data.wien.gv.at, Wiener Linien, CC BY 4.0, state of 23 December 2026. Changed by us: one direction of the main pattern of each line, stations of one name merged, one platform’s position for each, straight lines between stations. The file gives no position for Lina-Loos-Platz; we put it midway between its neighbours.

**Simulated means** carry two standard errors. About one run in twenty misses the exact value by more than that; press “Other walks” until you meet one. Round trips scatter widely. Between distant stations 100 trips give the mean to about 15%. Between neighbours the scatter is much larger: most trips are short and a few go far astray, so with 100 trips the error bar itself is unreliable.`,
      viz: commuteViz,
    },
  ],
};
