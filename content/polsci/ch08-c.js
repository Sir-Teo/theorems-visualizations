// Political Science, chapter 8, part c: 8.8 to 8.10. Views in ch08c.viz.js, models in ch08c.model.shared.js, census figures in ch08c.data.shared.js.
import { biasViz, impossibleViz, quotaViz } from './ch08c.viz.js';

const BY80 = 'https://pure.iiasa.ac.at/id/eprint/1338/1/WP-80-131.pdf', BY79 = 'https://pure.iiasa.ac.at/1134/1/WP-79-049.pdf', BY77 = 'https://pure.iiasa.ac.at/752/1/PP-77-003.pdf', LOTTERY = 'https://arxiv.org/pdf/2202.11061', TABLE2020 = 'https://www2.census.gov/programs-surveys/decennial/2020/data/apportionment/apportionment-2020-table01.xlsx', FILES = 'https://www2.census.gov/about/history/historical-censuses-surveys/survey-census-history/decennial/';
const GUIDE = '(syllabus guide; not read for this page)', THEORY = 'Balinski & Young 1980, The Theory of Apportionment, IIASA WP-80-131', WEBSTER = 'Balinski & Young 1979, The Webster Method of Apportionment, IIASA WP-79-049';

export default {
  collection: 'polsci', chapter: 8,
  items: [
    {
      num: '8.8', kind: 'Paradox', name: 'Divisor methods can violate quota',
      deps: ['polsci-8.6'], see: ['polsci-6.2'], tags: ['apportionment', 'quota', 'divisor methods'], credit: 'Balinski & Young, 1980 (who breaks quota, and when)',
      refs: ['T&P ch. 5', `T&P is Taylor & Pacelli, Mathematics and Politics ${GUIDE}`, `${THEORY}, Corollary 6.1, Propositions 6.1–6.5`, `${WEBSTER} (random test with 50 states)`, 'U.S. Census Bureau, Apportionment Results and Notes, 1790–1940; 2020 Census Apportionment, Table 1'],
      links: { 'theory (1980)': BY80, 'Webster method (1979)': BY79, 'census of 1820': `${FILES}legislation-1790-1830/1820-results-notes.pdf`, 'census of 1880': `${FILES}legislation-1840-1880/1880-results-notes.pdf`, 'census of 2020': TABLE2020 },
      statement: String.raw`State $i$ has population $p_i$ out of $P$. In a House of $h$ seats its **quota**, or exact fair share, is
$$q_i=\frac{h\,p_i}{P}.$$
An answer **stays within quota** if every state gets $q_i$ rounded down or rounded up. A **divisor method** divides all populations by one number and rounds each result by one fixed rule. Such a method does not look at the quota, and it can miss it. With no guaranteed seats:

- With two states it never does.
- With three states Webster never does; every other divisor method sometimes does.
- With four or more, every divisor method sometimes does.

Jefferson never gives less than the lower quota and Adams never more than the upper one. No divisor method breaks an upper and a lower quota in the same answer.`,
      idea: String.raw`**Jefferson, 1820.** Dividing by $P/h$ gives the quotas. Rounded down, they add up to less than $h$. So the divisor must shrink, and every quotient grows by the same *percentage*. For a small state that is a small fraction of a seat. For New York, with quota 32.49, it was almost two seats: 34 instead of at most 33. Adams rounds up, must enlarge the divisor, and takes from the large states.

**Webster.** Rounding to the nearest number makes errors both ways, so the divisor hardly moves. It fails only if the errors conspire. Take populations 79, 5, 8 and 8 and five seats. The quotas are 3.95, 0.25, 0.4 and 0.4. All three small ones round down to 0, and the first state gets all 5.

**Three states.** Two small quotients that both round down lack less than one seat together, so the third state is never pushed more than one step.`,
      caption: String.raw`**A real census:** each green bar runs from lower to upper quota, seen from the exact share at 0. Red dots lie outside. Change the method, then the size of the House. The right panel follows one state through 451 sizes: under Jefferson the largest state drifts up and out, under Adams down and out. Try Webster for 1880: every size is clean once you switch off the guaranteed seat. **All populations at once:** each place in the triangle is one way to split the people. Drag the gold point or use its sliders. Set the fourth state to 0% and compare Webster with the others; then let it return and look for Webster’s small coloured spots. **How often?** draws random populations. Vary the number of states: with 2 or 3 Webster is never caught, from 4 on in about one draw in a hundred or fewer. Draw more to narrow the intervals.`,
      scope: String.raw`**The guaranteed seat.** The US House gives every state at least one seat. We still compare with the ordinary quota. With the guarantee, Webster breaks the lower quota for the 1880 populations at 20 sizes from 38 to 89, only because small states are served first. Without it Webster is clean at every size from 38 to 435. Balinski and Young compare with modified quotas in this case. Hill, Dean and Adams give everybody a first seat by their own formula. That alone breaks quota for populations 98, 1 and 1 with four seats.

**The census figures** are the apportionment populations printed by the Census Bureau, copied by eye and checked against the printed totals. In 1790–1830 they use the three-fifths count that the Constitution then ordered for enslaved people. “Indians not taxed” were left out until 1940; the Bureau’s sheets for 1890 and 1900 show the deduction. Many texts print New York’s 1820 quota as 32.503; the Bureau’s sheet gives 32.494. The seats shown are computed by each method; they are not always those of the law.

**Random splits** treat all sets of shares as equally likely. Real states are not drawn like that. Balinski and Young drew 20,000 sets of 50 states with 435 seats, every quota at least one half: Webster broke quota 37 times. A search that finds nothing proves nothing.

**Is it a fault?** That is a judgement. Balinski and Young hold that pulling one large state back to its quota can harm a small one far more per person.`,
      viz: quotaViz,
    },
    {
      num: '8.9', kind: 'Theorem', name: 'Balinski–Young impossibility theorem',
      deps: ['polsci-8.4', 'polsci-8.8'], see: ['polsci-3.4', 'polsci-8.10'], tags: ['apportionment', 'impossibility', 'population paradox'], credit: 'Balinski & Young (working papers 1979–80, book 1982); without the order condition: Gölz, Peters & Procaccia, 2022',
      refs: ['T&P ch. 5', 'T&P ch. 11', `T&P is Taylor & Pacelli, Mathematics and Politics ${GUIDE}`, `${THEORY}, Theorems 6.1 and 7.1, Propositions 6.1–6.2`, 'Balinski & Young 1977, Apportionment Schemes and the Quota Method, IIASA PP-77-3', WEBSTER, 'Gölz, Peters & Procaccia, In This Apportionment Lottery, the House Always Wins, arXiv:2202.11061, Theorem 1', 'Balinski & Young, Fair Representation, 1982 (not read; its theory is known here from the working paper)'],
      links: { 'proof (1980)': BY80, 'five states': LOTTERY, 'Quota method': BY77, 'Webster method (1979)': BY79, 'census of 1880': `${FILES}legislation-1840-1880/1880-results-notes.pdf` },
      statement: String.raw`A **population paradox**: from one census to the next, state $i$ grows by a larger factor than state $j$, yet $i$ loses seats while $j$ gains.

**Theorem.** Let there be $s\ge4$ states and $h\ge s+3$ seats. No fixed rule can have all three properties:

- it stays **within quota**: each state gets its exact share rounded down or up;
- it never shows a **population paradox**;
- it keeps **order**: a larger state never gets fewer seats than a smaller one.

A fixed rule gives one answer to each census, without chance. With three states Webster’s method has all three. For five or more states the first two clash even without the third.

The older **Alabama paradox** is different. It can be avoided within quota: Balinski and Young’s Quota method does so.`,
      idea: String.raw`One pair of censuses is enough, with 7 seats and a small $\varepsilon$. The quotas are

$$\begin{aligned}\text{first: }&5+\varepsilon,\ \tfrac23,\ \tfrac23,\ \tfrac23-\varepsilon\\\text{second: }&4-\varepsilon,\ 2-\tfrac\varepsilon2,\ \tfrac12+\tfrac\varepsilon2,\ \tfrac12+\varepsilon\end{aligned}$$

**First census.** State 1 must get at least 5. At most 2 seats are left for three states, and by order the smallest, state 4, gets none.

**Second census.** States 1 and 2 get at most 4 and 2. At least one seat is left, and by order state 4 is ahead of state 3. So state 4 has a seat.

State 1 lost and state 4 gained. But both shrank, and state 4 shrank more, whenever $\varepsilon<\tfrac1{61}$:
$$\frac{\frac12+\varepsilon}{\frac23-\varepsilon}<\frac{4-\varepsilon}{5+\varepsilon}.$$
That is the paradox. No property of the rule was used except the three. More states are added with whole-number quotas.`,
      caption: String.raw`**You are the method:** give 7 seats in each census. Choose a census and a state and use the buttons, or tap a column above or below its top. The table holds all 24 pairs of answers within quota: orange means paradox, purple means order broken. Tap a cell to try it. With $\varepsilon=1/100$ none is safe. Take $\varepsilon=1/60$ and look for green. Go back to $\varepsilon=1/100$ and let the named methods answer: Hamilton and the Quota method keep quota and fall into the paradox, the divisor methods leave the quota. **Five states:** choose any of the ten first answers. The second census is chosen to fit your answer, and every possible reply contains a paradox. **A growing House:** each strip shows all sizes from 38 to 435. Red marks a broken quota, orange an Alabama loss. The strips of Webster and the Quota method are empty, yet the last column of the table shows the price: in the closed trap Webster breaks quota and the Quota method falls into the paradox. No row is green throughout.`,
      scope: String.raw`**What the table proves.** It lists every answer within quota for one pair of censuses, so it covers every rule, also one that nobody has thought of. Trying the seven named methods would prove nothing about others.

**Order.** Eight of the 24 pairs avoid the paradox, but only by giving a larger state fewer seats. Balinski and Young get order from treating states alike. Gölz, Peters and Procaccia need no such condition from five states on; their paradox is even plainer, since states with the same people as before win and lose. They leave the case of four states without order open.

**“Kept” in the last view** means: kept for the 1880 populations at 398 sizes, without guaranteed seats. The last column tells what gives way in the closed trap, a different test. Without the guarantee, losses under Hamilton fall at other sizes than in lesson 8.3. It is no proof for other populations. For the Quota method, and for the divisor methods on paradoxes, proofs exist.

**Which demand to give up** is a judgement and not part of the theorem. Balinski and Young first proposed the Quota method (1974–75), later preferred Webster and gave up quota. Garrett Birkhoff, as they quote him, saw no real reason to demand that nobody loses when the House grows; we have not read Birkhoff’s own paper. Another way out is chance. Grimmett (2004) rounds by lot, so that each state is within quota and gets exactly its share on average. With five or more states such a lottery cannot make every single outcome free of population paradoxes.`,
      viz: impossibleViz,
    },
    {
      num: '8.10', kind: 'Theorem', name: 'Webster’s method is unbiased',
      deps: ['polsci-8.6', 'prob-2.1.1a'], see: ['polsci-6.2', 'polsci-8.9'], tags: ['apportionment', 'bias', 'simulation'], credit: 'Balinski & Young, 1980 (theorem and historical test); Schuster, Pukelsheim, Drton & Draper, 2003 (size of the bias)',
      refs: ['T&P ch. 11', `T&P is Taylor & Pacelli, Mathematics and Politics ${GUIDE}`, `${THEORY}, Theorems 5.2–5.3, Figures 5.1–5.3, Tables 5.1–5.4`, WEBSTER, 'Schuster, Pukelsheim, Drton & Draper 2003, Seat biases of apportionment methods, Electoral Studies 22, 651–676', 'Hyman & Tideman 2022, arXiv:2201.11787, sections I–II', 'U.S. Department of Commerce v. Montana, 503 U.S. 442 (1992)', 'Young 2001, Dividing the House, Brookings Policy Brief 88 (first half read)'],
      links: { 'theorem (1980)': BY80, 'size of the bias (2003)': 'https://www.math.uni-augsburg.de/emeriti/pukelsheim/2003b.pdf', 'another definition (2022)': 'https://arxiv.org/pdf/2201.11787', 'Court opinion (1992)': 'https://www.law.cornell.edu/supct/html/91-860.ZO.html', 'the case for Webster (2001)': 'https://www.brookings.edu/articles/dividing-the-house-why-congress-should-reinstate-an-old-reapportionment-formula/', 'census of 2020': TABLE2020 },
      statement: String.raw`A divisor method has rounding points $d(a)$ with $a\le d(a)\le a+1$. A state whose population divided by the common divisor lies between $d(a-1)$ and $d(a)$ gets $a$ seats. Webster rounds at $d(a)=a+\tfrac12$.

Fix the divisor and a result with **at least one seat for every state**. Let each quotient be **uniform and independent** in the interval that gives this result. Take two groups, the larger and the smaller states: every state of the first has more seats than every state of the second. The group with more seats per person is **favoured**. The method is **unbiased** if, for every such result and every two such groups, each side is favoured with chance one half.

**Theorem** (Balinski and Young). Among *proportional* divisor methods Webster’s is the only unbiased one.

*Proportional* means: exact shares are given when they are whole, and if an answer can be scaled down to smaller whole numbers in the same proportion, the smaller House gets exactly that answer. So a rule that splits 6 seats as 3–3 must split 4 seats between the same two states as 2–2.`,
      idea: String.raw`**Two states** with $a>b\ge1$ seats. Their quotients fill a box. The line “equal seats per person” runs from the origin through $(a,b)$. It halves the box exactly when it passes through the centre, whose coordinates are
$$\frac{d(a-1)+d(a)}2,\quad\frac{d(b-1)+d(b)}2.$$
Webster’s centre is $(a,b)$ itself, so every box is halved. Jefferson’s box lies up and to the right of $(a,b)$, and more of it favours the larger state.

**Why proportional is needed.** The centres fall on $a$ also if the rule rounds alternately at $\tfrac15$ and $\tfrac45$: at 0.2, 1.8, 2.2, 3.8 and so on. That rule is unbiased for pairs too. But it can split 6 seats as 3–3 and 4 seats as 3–1 for the same two states.

**How large is a bias?** If all shares are equally likely and the House is very large, the $k$-th largest of $\ell$ states gains
$$\left(t-\tfrac12\right)\left(\tfrac1k+\dots+\tfrac1\ell-1\right)$$
seats on average with $d(a)=a+t$. The factor vanishes at $t=\tfrac12$.`,
      caption: String.raw`**Random populations:** move $t$ from 1 (Jefferson) through $\tfrac12$ (Webster) to 0 (Adams). The gain moves from the largest state to the smallest. At the balance zoom in on zero, and take more draws to shrink the error bars. Then switch the zoom off and guarantee one seat for every state: at $t=\tfrac12$ the smallest state gains again. Switch the guarantee off, zoom in and try Hamilton: it is about as even as Webster. **The box of the proof:** change $t$, then the result. The line halves the box for every pair of seats only at $t=\tfrac12$; the table checks all pairs up to 6. Choose the rule 1/5, 4/5: all chances are 50%, but the red rings show the broken proportion. **Eight censuses:** compare methods and years. A minus sign means that the largest third is ahead by that percentage. One census says little: Webster’s own value runs from about −8% to +6%.`,
      scope: String.raw`**“Unbiased” depends on the model.** The theorem fixes the result and the divisor. The first view fixes the House and draws all shares, which is another model. There Webster is only nearly even: with 5 states and 50 seats the smallest state loses about 0.02 of a seat, visible with the zoom and enough draws. The formula is for a very large House; its authors proved it for three parties and found it by computation for more. Hamilton is just as even there, but it is no divisor method. We average seats minus quota and not seats per quota: a tiny state with one seat would swamp that ratio.

**The guaranteed seat** favours the smallest under every method. For this reason the historical test leaves out states with a quota below one half.

**The census test** is Balinski and Young’s: seats per person in the smallest third against the largest third, as a percentage of the smaller of the two. We computed it for eight censuses, with one seat guaranteed. Their means over 19 censuses (1790–1970) are 18.31% for Adams, 5.19% for Dean, 3.38% for Hill, 0.26% for Webster and −18.78% for Jefferson. Their paper says that Webster was nearest to zero in every one. Our 1820 values do not bear this out: Webster −7.86%, Hill +5.06%. Their input may differ.

**Disputed.** Committees of the National Academy of Sciences (1929, 1948) preferred Hill, partly because it lies in the middle of five methods. Balinski and Young reply that the middle of a list is no absolute standard. Laurence Ernst of the Census Bureau argued that other criteria make Hill the least biased. In 1992 the Supreme Court left the choice to Congress. Hyman and Tideman (2022) define bias differently and arrive at other rules.`,
      viz: biasViz,
    },
  ],
};
