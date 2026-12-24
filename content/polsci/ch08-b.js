// Political Science, chapter 8, part b: 8.4–8.7. Views in ch08b.viz.js, models in ch08b.model.shared.js, data in ch08b.data.shared.js.
import { divisorViz, growthViz, hillViz, newStateViz } from './ch08b.viz.js';

const BY80 = 'https://pure.iiasa.ac.at/id/eprint/1338/1/WP-80-131.pdf', BY79 = 'https://pure.iiasa.ac.at/1134/1/WP-79-049.pdf', BY77 = 'https://pure.iiasa.ac.at/752/1/PP-77-003.pdf', MONT = 'https://www.law.cornell.edu/supct/html/91-860.ZO.html', HP = 'https://www.census.gov/topics/public-sector/congressional-apportionment/about/historical-perspective.html';
const NOTES = 'https://www2.census.gov/about/history/historical-censuses-surveys/survey-census-history/decennial/', N1820 = `${NOTES}legislation-1790-1830/1820-results-notes.pdf`, N1890 = `${NOTES}legislation-1890-present/1890-results-notes.pdf`, N1900 = `${NOTES}legislation-1890-present/1900-results-notes.pdf`, N1910 = `${NOTES}legislation-1890-present/1910-results-notes.pdf`, N1940 = `${NOTES}legislation-1890-present/1940-results-notes.pdf`, T2020 = 'https://www2.census.gov/programs-surveys/decennial/2020/data/apportionment/apportionment-2020-table01.xlsx';
const GUIDE = 'Taylor & Pacelli, Mathematics and Politics, ch. 5 (syllabus guide; not read for this page)', THEORY = 'Balinski & Young 1980, The Theory of Apportionment, IIASA WP-80-131', WEBSTER = 'Balinski & Young 1979, The Webster Method of Apportionment, IIASA WP-79-049', COURT = 'U.S. Department of Commerce v. Montana, 503 U.S. 442 (1992)';

export default {
  collection: 'polsci', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Paradox', name: 'The population paradox',
      deps: ['polsci-8.2'], see: ['polsci-6.2'], tags: ['apportionment', 'population paradox', 'monotonicity'],
      credit: 'Michel Balinski and H. Peyton Young (the definition used here)',
      refs: [GUIDE, `${THEORY}, section 4`, 'U.S. Census Bureau, apportionment tables for 1890 and 1900', 'Gölz, Peters & Procaccia 2022, arXiv:2202.11061, version of 2024 (a second definition)'],
      links: { 'theory of apportionment': BY80, 'census of 1890': N1890, 'census of 1900': N1900, 'second definition': 'https://arxiv.org/pdf/2202.11061' },
      statement: String.raw`Two censuses give a state the populations $p_i$ and $p_i'$, and a method gives it $a_i$ and $a_i'$ seats of a house of the same size. The **population paradox** is a reversal between two states. State $i$ grew at least as fast as state $j$,
$$\frac{p_i'}{p_i}\ge\frac{p_j'}{p_j},$$
and yet $i$ loses seats while $j$ gains:
$$a_i'<a_i,\qquad a_j'>a_j.$$
A method that never does this, ties aside, is called **population monotone**. Hamilton’s method (8.2) is not. Every divisor method (8.6) is.
It is **no** paradox when a growing state loses a seat to one that grew faster. With three or more states, no method of the usual kind can promise that growth of a state’s own fair share always protects its seats.`,
      idea: String.raw`Hamilton’s rule orders the **fractions** of the quotas, and one cut runs through them. When any state grows, all quotas change, each by its own amount. A large state’s quota moves by more, so fractions overtake each other for reasons that have little to do with who grew faster.
A divisor method has one common divisor $x$. A state holds $a$ seats when $p/x$ lies between two fixed rounding points. If $i$ loses a seat, $p_i/x$ has fallen past a point. If $j$ gains, $p_j/x$ has risen past one. So $p_j/p_i$ must have grown: $j$ was the faster one. That is the whole proof.
Balinski and Young also prove a converse. For $s\ge2$ states, $s\ne3$, and $h\ge s$ seats, **only** divisor methods are population monotone, among methods that treat states alike, ignore the unit of counting, meet exact shares when they are whole, and keep all tied answers.`,
      caption: String.raw`**Two growing states:** state 1 stands still. At the start, state 3 has grown by 45% and loses its only seat, while state 2 has grown by 25% and gains one. Compare the bars at the right: the part above the whole number, and the cut. Drag the gold point, or use the sliders. Above the dashed line state 3 grows faster. Where the map is blank, no seat moves. Now switch the rule: the red patch goes. Then try other starts and other house sizes. For some sizes Hamilton shows no red either; one breach is enough to break the promise, and a clean map does not prove one.
**Virginia and Maine:** set the rule back to Hamilton and move the year. The left plot follows two states; its scale fits the year you choose, so lines may run off it, and a line jumps when its number passes a whole one. In the right plot the law says: every red dot lies to the left of every green one. (Names are left out where they would overlap.) In 1901 and 1902 Hamilton’s rule breaks it: the red line is to the right of the green one.`,
      scope: String.raw`**Not an event.** The years after 1900 are our projection: each state goes on at its yearly rate from 1890 to 1900 (Virginia 1.14%, Maine 0.49%; Utah, with no 1890 figure here, is held fixed). There was no census in 1901, and Virginia did not lose a seat to Maine. The Act of January 1901 gave Virginia 10 and Maine 4, which is not what Hamilton’s rule gives with these figures. By 1903 the reversal of the projection is over.
**The counts** are legal apportionment populations. Those of 1890 and 1900 leave out people whom the law called "Indians not taxed". Every state has at least one seat in this mode; the small examples have no minimum.
**Two definitions.** Some authors use the word only when a state that does not shrink loses a seat and one that does not grow gains it. Every such case is also a reversal here, but not the other way round: at the start of this page both states grew.
**Exact ties** need a draw. They are left out of the test and coloured like moves without a reversal.`,
      viz: growthViz,
    },
    {
      num: '8.5', kind: 'Paradox', name: 'The new states paradox',
      deps: ['polsci-8.2'], see: ['polsci-6.2'], tags: ['apportionment', 'new states paradox', 'uniformity'],
      credit: 'Balinski and Young (uniformity)',
      refs: [GUIDE, `${THEORY}, section 8`, `${WEBSTER}, Uniformity`, 'U.S. Census Bureau, 1900 Apportionment Results and Notes', 'U.S. Census Bureau, 1889 Oklahoma Land Rush', 'Oklahoma Historical Society, Enabling Act (1906)'],
      links: { 'theory of apportionment': BY80, 'Webster method': BY79, 'census and Act of 1901': N1900, 'Oklahoma counts': 'https://census.gov/about/history/stories/monthly/2024/april-2024.html', 'Enabling Act': 'https://www.okhistory.org/publications/enc/entry?entry=EN001' },
      statement: String.raw`A house has $h$ seats for states with $P$ people in all. A new state with $q$ people joins, and the house grows by the new state’s fair share, rounded to a whole number $m$:
$$m\approx\frac{q\,h}{P}.$$
The **new states paradox**: the new state receives just these $m$ seats, and still a seat passes from one *old* state to another, although no old population has changed. Hamilton’s method (8.2) allows it.
A method is **uniform** if each part of an allotment is what the method gives for that part alone: the same states, sharing the seats they hold together. Under a uniform method, ties aside, the old states keep their seats whenever the new one gets exactly the seats added. All divisor methods are uniform; Hamilton’s is not.`,
      idea: String.raw`After the newcomer has joined, there are $(P+q)/(h+m)$ people per seat, not quite $P/h$ as before, because $m$ was rounded. So every old quota shrinks or grows by the same small **factor**. A factor moves large quotas by more than small ones, and the order of the fractions can change. Hamilton’s cut then falls between other states.
For a divisor method, take the divisor $x$ that served the old house. The old states’ quotients $p_i/x$ do not know about the newcomer. If the newcomer’s quotient at this $x$ rounds to $m$, then $x$ also serves the new house, and nobody else moves. That is uniformity at work.
The condition matters. If the newcomer is entitled to more or fewer than $m$ seats by the rule in use, the difference must come from the old states under **any** rule.`,
      caption: String.raw`**Three old states** with 67, 28 and 5 thousand people share 8 seats: 5, 2, 1 by Hamilton’s rule. A state of 9 thousand joins and brings one seat. It gets one seat, and state 3 loses its only seat to state 1. Look at the lines: under Hamilton they cross the cut. Switch to Webster or Huntington–Hill: the lines stay level, as one divisor serves both houses. Move the newcomer’s size and read the three strips. Red appears only in Hamilton’s. (The rounded share is taken as one seat at the least.) Then add a wrong number of seats by "my choice": now every rule must take from old states or give to them.
**Oklahoma:** set the rule back to Hamilton. With an assumed million people and five added seats, New York loses one and Maine gains one. Then try the two counted figures with the buttons, and the other rules.`,
      scope: String.raw`**No seat moved in 1907.** The Act of January 1901 had already given New York 37 and Maine 4, and it put the seats of new states on top of the 386. Oklahoma simply came in with five. What you see is a recalculation by Hamilton’s rule with the populations of 1900; that rule gives New York 38 and Maine 3 and does not reproduce the Act.
**The million is an assumption**, and the result hangs on it. With five added seats it holds from about 990,000 to 1,078,000. The two territories had 790,391 people in 1900, or 733,071 without those listed as "Indians not taxed", the basis of the state figures: a share of 3.80, four seats, and nothing moves. The special census of 1907 found 1,414,177, a share of 7.32; with seven seats the reversal is back. No such deduction is known to us for 1907, so that share is rough. Congress had fixed five seats in 1906, before that census.
**Uniform is wider than divisor:** some other methods are uniform too. The Oklahoma strips are computed in steps of 2,000 people; the readout is exact. Every state has at least one seat there; the small example has no minimum.`,
      viz: newStateViz,
    },
    {
      num: '8.6', kind: 'Method', name: 'Divisor methods: Jefferson, Adams, Webster',
      deps: ['polsci-8.1', 'polsci-6.2'], tags: ['apportionment', 'divisor methods', 'Jefferson', 'Webster', 'Adams'],
      credit: 'Thomas Jefferson, 1792; John Quincy Adams and Daniel Webster, 1832',
      refs: [GUIDE, `${THEORY}, section 3`, `${WEBSTER}, Divisor Methods`, 'U.S. Census Bureau, 1820 Apportionment Results and Notes', 'U.S. Census Bureau, Congressional Apportionment: Historical Perspective', COURT],
      links: { 'theory of apportionment': BY80, 'Webster method': BY79, 'census of 1820': N1820, 'historical perspective': HP, 'Commerce v. Montana': MONT },
      statement: String.raw`Choose one divisor $x>0$ for all states and round every quotient $p_i/x$ by the same rule:
- **Jefferson:** always down
- **Webster:** to the nearest whole number
- **Adams:** always up
Then choose $x$ so that the seats add up to $h$. The rounding point between $a$ and $a+1$ seats is
$$d(a)=\begin{cases}a+1&\text{Jefferson}\\ a+\tfrac12&\text{Webster}\\ a&\text{Adams.}\end{cases}$$
Two other forms give the same seats. Hand them out one by one, each to the state with the largest $p_i/d(a_i)$. Or test a finished allotment:
$$\max_i\frac{p_i}{d(a_i)}\;\le\;\min_{a_i>0}\frac{p_i}{d(a_i-1)}.$$
Every $x$ between the two sides works. Adams needs $h\ge s$ for $s$ states, since $p/0$ counts as infinite.`,
      idea: String.raw`A smaller divisor makes every quotient larger, so the total rises in steps as $x$ falls. For a wanted $h$ there is as a rule not one divisor but an **interval**. Only when two states reach their rounding points at the same moment can the total jump over a size; then a draw decides.
Jefferson throws fractions away, so it needs a divisor below $P/h$. Adams rounds up and needs a larger one. Webster’s lies near $P/h$, but $P/h$ itself can fail.
Each rule keeps something small. Jefferson’s makes the **largest $a_i/p_i$**, the best-treated state, as small as possible. Adams’s does the same for the **largest $p_i/a_i$**, the worst-off state. Webster’s minimises the spread of seats per person,
$$\sum_i p_i\Big(\frac{a_i}{p_i}-\frac hP\Big)^2.$$
These are different wishes, and there is no reason to expect one answer. For parties, Jefferson’s and Webster’s rules are called D’Hondt and Sainte-Laguë (6.2).`,
      caption: String.raw`**Find the divisor:** at the start $x$ is people ÷ seats, and Jefferson’s rule gives only 200 of 213 seats. Lower the divisor until the total fits: from 40,161 down to 39,773. In 1822 Congress used 40,000. In the left picture each gold dot slides to the right as $x$ falls; at the black line the state takes a seat. Now change the rule: the black line jumps, and so does the interval, the thick piece at the wanted size. The three pieces do not meet. With **five states, two alike**, ask Jefferson for 10 seats, Webster for 11 or Adams for 12: B and C jump together.
**What each rule keeps small:** each dot is one possible transfer of a seat between two states. A green dot improves the goal named in its row. Each rule is clean in its own row. Choose another rule’s goal and press "make the best transfer" until it stops.`,
      scope: String.raw`**The census of 1820** counted enslaved people at three fifths and gave them no vote; the table is a legal count, not the whole population. Jefferson’s rule reproduces every state’s seats in the law for 213 members.
**History.** In the early Acts the divisor was set first and the size of the House followed. The Census Bureau lists Jefferson’s rule for 1790 to 1830 and Webster’s for 1840, 1910 and 1930. For 1840 Balinski and Young name Jefferson’s instead. For 1930 the Supreme Court’s opinion of 1992 names equal proportions (8.7); both rules gave the same result that year. Adams’s rule was never adopted by Congress.
**The goals.** For Jefferson’s and Adams’s goals only the most extreme state counts, so other allotments can be equally good. In the second mode every state keeps at least one seat, and "best" refers to single transfers. In 101 house sizes, from 165 to 265, this walk always ended at the best value.
**Which goal is right** is a choice, not a theorem. Fair shares can be missed by more than one seat: that is the next problem, quota.`,
      viz: divisorViz,
    },
    {
      num: '8.7', kind: 'Method', name: 'Huntington–Hill (equal proportions)',
      deps: ['polsci-8.6'], tags: ['apportionment', 'Huntington–Hill', 'priority list', 'House of Representatives'],
      credit: 'Joseph A. Hill, 1910–11; Edward V. Huntington, 1921 and 1928',
      refs: [GUIDE, 'U.S. Census Bureau, Computing Apportionment', '2020 Census Apportionment, Table 1', 'U.S. Census Bureau, Apportionment Results and Notes for 1910 and 1940', COURT, `${THEORY}, sections 3 and 6`, 'Balinski & Young 1977, IIASA PP-77-3', 'Huntington 1921 and 1928 (not read; known from the sources above)'],
      links: { 'computing apportionment': 'https://www.census.gov/topics/public-sector/congressional-apportionment/about/computing.html', 'table of 2020': T2020, 'census of 1940': N1940, 'notes of 1910': N1910, 'Commerce v. Montana': MONT, 'theory of apportionment': BY80, 'Balinski & Young 1977': BY77 },
      statement: String.raw`**Huntington–Hill** is the divisor method (8.6) that rounds at the **geometric mean** of two neighbouring whole numbers:
$$d(a)=\sqrt{a(a+1)}.$$
Give every state one seat. Each further seat goes to the state with the highest **priority**
$$\frac{p_i}{\sqrt{a_i(a_i+1)}},$$
where $a_i$ is the number of seats it already holds. The law of November 1941 made this the rule for the U.S. House, first with the census of 1940.
Its test: call the difference of two numbers divided by the smaller one their **relative difference**. In the finished allotment, no transfer of one seat between two states makes the relative difference of their people per seat smaller.`,
      idea: String.raw`Suppose states $i$ and $j$ dispute one seat. Either $i$ has $a+1$ and $j$ has $b$, or $i$ has $a$ and $j$ has $b+1$. Compare the two relative differences. After a line of algebra, $i$ should have the seat exactly when
$$\frac{p_i^2}{a(a+1)}\ge\frac{p_j^2}{b(b+1)}.$$
Take roots: these are the priorities.
Relative difference is the same for people per seat and for seats per person. **Absolute** differences are not. Asking for the smallest absolute difference in seats per person gives $d(a)=a+\tfrac12$: Webster. Asking for it in people per seat gives the harmonic mean, $d(a)=\frac{2a(a+1)}{2a+1}$: Dean.
So three reasonable tests lead to three rules. Their rounding points are nearly equal for large $a$ and differ most for small states: between one and two seats they are 1.333, 1.414 and 1.5.
The rule also has a goal for the whole house: it minimises $\sum_i a_i\big(\frac{p_i}{a_i}-\frac Ph\big)^2$.`,
      caption: String.raw`**The last seats:** the queue of 2020 around seat 435. Minnesota’s eighth seat was the last one in. Press "just enough to win a seat": 89 more people in New York, all else unchanged, and the two change places. Then choose another rule. The curves at the right show why: a higher rounding point for small $n$ holds small states back. Look at 1940 too.
**One seat, two states:** Arkansas and Michigan shared 24 seats in 1940. Three curves measure which split is more equal. They cross zero at three different populations, and the census figure lies between two of the crossings.
**Test every pair:** each cell counts the transfers of one seat that bring two states closer. Dean, Huntington–Hill and Webster have a zero in their own column in every census. Adams and Jefferson have no such column.`,
      scope: String.raw`**The numbers for 2020** use the apportionment population, 331,108,434: residents and federal personnel overseas, without the District of Columbia. All 50 results agree with the official table. Webster’s rule would move two seats: New York and Ohio would each have one more, Montana and Rhode Island one fewer.
**1940.** The choice of rule decided one seat: Arkansas 7 and Michigan 17, or 6 and 18. The Supreme Court’s opinion of 1992 notes evidence of a party motive in the vote of 1941. In that case Montana did not claim that the rule favours a party.
**Is it the fairest?** The Court said that no single measure of inequality is the right one, and left the choice to Congress. Balinski and Young object that a relative difference between two states ignores their common standard, the quota, and they prefer Webster’s rule. Whether the rule favours small states is disputed; see 8.10.
**Credit.** Hill proposed a relative test at the Census Bureau; Huntington, a mathematician at Harvard, worked out the theory. An unsigned note in the Bureau’s file calls a Senate report of 1911 the first appearance of the geometric mean in this field.
**The queue** shows seats 428 to 443 only. Its axis is cut, so compare positions, not lengths.`,
      viz: hillViz,
    },
  ],
};
