// Education and Learning, chapter 1, part b: 1.5–1.8. Views in ch01b.viz.js; models, invented cards and the tables of 1901 in ch01b.model.shared.js.
import { alignViz, layersViz, transferViz, areaViz } from './ch01b.viz.js';

const PO19 = 'https://files.eric.ed.gov/fulltext/ED604916.pdf', PP14 = 'https://eric.ed.gov/?id=EJ1046276', AL11 = 'https://www.fisme.science.uu.nl/publicaties/literatuur/2011_alfieri_discovery_learning.pdf';
const TR96 = 'https://elvis.bc.edu/timss1995i/TIMSSPDF/TRCHP1.PDF', T19 = 'https://timssandpirls.bc.edu/timss2019/international-results/students-taught-timss-mathematics-topics/index.html', T19X = 'https://timssandpirls.bc.edu/timss2019/international-results/wp-content/uploads/download/classroom/12_6-7_topics-taught-M8.xlsx', T19A = 'https://timssandpirls.bc.edu/timss2019/international-results/wp-content/uploads/download/achievement/3_1-2_achievement-results-M8.xlsx', PB12 = 'https://www.cgdev.org/sites/default/files/1426129_file_Pritchett_Beatty_Overambitious_FINAL.pdf';
const BA25 = 'https://ideas.repec.org/a/nat/nature/v639y2025i8055d10.1038_s41586-024-08502-w.html', MIT25 = 'https://news.mit.edu/2025/study-shows-kids-use-different-math-skills-work-vs-school-0205', JE16 = 'https://files.eric.ed.gov/fulltext/ED581100.pdf', SG20 = 'https://eprints.lse.ac.uk/104996/', BT22 = 'https://hal.science/hal-03384381v1';
const WT01 = 'https://psychclassics.yorku.ca/Thorndike/Transfer/transfer1.htm', GUIDE = '(syllabus guide; not read for this page)';

export default {
  collection: 'educ', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Principle', name: 'Aligning aim, activity and check',
      deps: ['educ-1.3'], tags: ['planning', 'alignment', 'assessment'],
      credit: 'Usually credited to Ralph Tyler (1949) and John Biggs (1996)',
      refs: [`Seifert & Sutton ch. 10 ${GUIDE}`, `CHLS ch. 12 ${GUIDE}`, 'Polikoff and others 2019, Flexibly Using the Surveys of Enacted Curriculum to Study Alignment (read in part; formula by Porter 2002)', 'Polikoff & Porter 2014, Educational Evaluation and Policy Analysis 36: 399–416 (abstract read)', 'Alfieri and others 2011, Journal of Educational Psychology 103: 1–18 (abstract and Table 2 read)', 'Tyler 1949; Biggs 1996 (not read; known from later sources)'],
      links: { 'Porter’s index': PO19, 'alignment and test gains': PP14, 'discovery and support': AL11 },
      statement: String.raw`A rule for planning, not a law of nature. Say what pupils should be able to do. Let them **do that** in lessons. Then check **that same thing**. Put the unit in a grid, one row for each aim:
- no lesson in a row: the aim is hoped for, or tested, but never practised;
- no task in a row: nobody finds out whether it was reached.
A number for agreement is **Porter’s index**. Let $x_i$ and $y_i$ be the shares of content $i$ in two lists, for example in lessons and test:
$$P=1-\tfrac12\sum_i\abs{x_i-y_i}.$$
It is 1 when the shares are equal and 0 when nothing is shared. A high $P$ is no proof of good teaching, nor even of teaching the aims.`,
      idea: String.raw`Cards carry words, and pupils do something with them. “Copy the parts of a rain gauge” has the *words* of the aim “measure rain”, but pupils practise copying. So look at what pupils do, not at the topic.
The index adds up the smaller of the two shares in each row: $P=\sum_i\min(x_i,y_i)$. This shows its limits. It uses **shares**, so twice the time changes nothing. It is **symmetric**, so it cannot tell “taught, not tested” from “tested, not taught”. And it compares two lists only: lessons and test can agree perfectly while both leave out the same aim.
What counts as high? Two profiles drawn at random, every split equally likely, agree at 0.57 on average with four rows and at 0.51 with twenty.`,
      caption: String.raw`**Sort the cards:** sorted by the words on them, the cards fill the grid. Switch to “what pupils do”: red cells open. Step through the cards and read each. If you disagree, place it yourself; there is no answer key, and colleagues often differ. At the right, lessons and test still agree at 0.80, mostly because both miss the aims.
**Repair the unit:** set the sorting back to “what pupils do”. Choose a spare card and exchange it. Five new cards are enough; which old ones go is your choice.
**The index:** aim D has neither lesson nor test. Press the button that copies the shares: lessons and test now agree at 1.00, and D is still empty. Then switch on twice the lesson time: no bar and no index moves.`,
      scope: String.raw`**The unit is invented,** and so is our reading of what pupils do on each card. “Which day had most rain?” asks for reading a graph, not drawing one; you may well count it for B. Fewest changes is the rule of a puzzle, not advice.
**Outside the grid:** quality, order, time, support and whether the aims are worth having.
**The evidence is thinner than the fame of the rule.** With data from a large U.S. study of teachers, Polikoff and Porter found “surprisingly weak associations” between alignment and the gains of a teacher’s pupils in test scores. Both measures are noisy, which can hide a link. We found no randomised test of aligning a whole course.
**Support matters too.** A review of 108 studies (we did not check their countries) found unassisted discovery worse than explicit teaching, $d=-0.38$. In 56 studies, assisted discovery did better than other forms of teaching, $d=+0.30$. The comparison groups differ, so do not subtract the two.`,
      viz: alignViz,
    },
    {
      num: '1.6', kind: 'Concept', name: 'Intended, taught and attained curriculum',
      deps: ['educ-1.5'], tags: ['curriculum', 'TIMSS', 'pace'],
      credit: 'Second International Mathematics Study; Travers and Westbury, 1989',
      refs: [`HPL II ch. 7 ${GUIDE}`, 'Martin 1996, TIMSS: An Overview (passages on the three curricula read)', 'TIMSS 2019 International Results in Mathematics and Science, Exhibits 3.1 and 12.7', 'Pritchett & Beatty 2012, The Negative Consequences of Overambitious Curricula in Developing Countries, CGD Working Paper 293 (read in part)', 'Travers & Westbury 1989 (not read; known from Martin 1996)'],
      links: { 'three curricula': TR96, 'topics taught, TIMSS 2019': T19, 'Exhibit 12.7': T19X, 'Exhibit 3.1': T19A, 'overambitious curricula': PB12 },
      statement: String.raw`Three things share the name “curriculum”:
- the **intended** curriculum: what a society or school system wants pupils to learn;
- the **implemented** one: what teachers teach;
- the **attained** one: what pupils learn.
Let a share $t$ of a text be taught, a share $\ell$ of that be learned, and a share $o$ of the *rest* be learned elsewhere. Pupils then know
$$a=t\,\ell+(1-t)\,o .$$
Losses multiply, $a=t\ell$, only if nothing is learned elsewhere. Otherwise $a$ can be larger than $t$.
The layers can also drift apart over the years: when the plan moves on faster than pupils do, what is taught falls out of their reach.`,
      idea: String.raw`Each gap asks for another cure. If much is never taught, look at time, books and the length of the plan. If it is taught and not learned, look at the lessons. The formula says which helps more: ten points more taught add $0.1(\ell-o)$, ten points more learned add $0.1\,t$.
Pritchett and Beatty turn the second gap into a **simulation**. In a year a pupil gains 66 points if the lesson is just at their level, less if it is above or below, and nothing at 165 points away. The level taught rises each year by a fixed step. A pupil who falls behind gains less, and so falls further behind. In this model a **faster** plan can leave everybody with **less**. A very slow plan costs something too.
The whole effect rests on two assumptions: teaching far from a pupil’s level does nothing, and the plan never waits.`,
      caption: String.raw`**One topic:** follow 100 pieces from the text to the pupils. At the start 45 are known. Set “taught” to 30 and “learned elsewhere” to 40: pupils know 46, more than was taught. On the map, that is the region above the purple line. Drag the gold point, or use the sliders.
**A plan that hurries:** step through the grades at a pace of 80. The blue pupils fall out of the orange triangle, and the mean stops near 335. Set the pace to 60: 501. Now 40: 442. Back at 80, let the plan wait: 499. Switch that off and widen the reach to 1,500 points: 547. Both assumptions were needed.
**TIMSS 2019:** compare pairs of systems. In some pairs more topics taught goes with a higher score, in others with a lower one. Over all 39 systems the correlation is close to zero.`,
      scope: String.raw`**Invented and computed.** The 100 pieces are invented. The simulation is our rerun of the published one; its authors say that a simulation does not prove anything. No pupil in it forgets, repeats a year or learns at home. Its points copy the scale of international tests.
**Measured, one place:** in Uttar Pradesh, a state of India, one in five children in grade 5 could divide a three-digit by a one-digit number in 2007; even in grade 8 it was only about half.
**TIMSS:** “taught” is what teachers report, a mean over 22 mathematics topics. It says nothing about time, depth or quality. Over the 39 systems our correlation with the score is −0.06 (95% interval −0.37 to 0.26). Countries differ in much else, two tested grade 9, and we chose the five shown. So this is no ranking, and no proof that teaching a topic is useless. The two scales cannot be subtracted.
SOURCE: IEA’s Trends in International Mathematics and Science Study – TIMSS 2019.`,
      viz: layersViz,
    },
    {
      num: '1.7', kind: 'Phenomenon', name: 'Transfer: does learning travel?',
      deps: ['educ-1.1'], see: ['stat-7.6', 'causal-2.1', 'epi-8.6'], tags: ['transfer', 'evidence', 'randomised trials'],
      refs: [`HPL II ch. 5 ${GUIDE}`, `CHLS ch. 2 ${GUIDE}`, 'Banerjee and others 2025, Nature 639: 673–681 (abstract read) and the report by MIT News', 'Jerrim and others 2016, Chess in Schools: Evaluation Report, Education Endowment Foundation', 'Sala & Gobet 2020, Memory & Cognition 48: 1429–1441 (abstract read)', 'Bigand & Tillmann 2022, Memory & Cognition 50: 339–347 (abstract read)', 'Woodworth & Thorndike 1901 (see 1.8)'],
      links: { 'markets and schools, India': BA25, 'MIT News report': MIT25, 'chess trial, England': JE16, 'music review 2020': SG20, 'music, second analysis': BT22, 'areas of 1901': WT01 },
      statement: String.raw`**Transfer** means that practice on one task changes performance on another that was not practised. It is called *near* or *far* by how much the two share: content, setting, time, form of the test. There is no agreed ruler for this distance.
Transfer to closely related tasks is often found. Transfer to distant ones is small, absent or disputed when studies are strict. A fair test needs
- a comparison group, made by lot, that does something as engaging;
- a test of the *other* task, not only of the practised one;
- enough learners. To find a true difference of $d$ standard deviations with a chance of 80%, each group needs about
$$n\approx\frac{2\,(1.960+0.842)^2}{d^2}.$$
For $d=0.15$ that is 698.`,
      idea: String.raw`Skills are tied to the cues with which they were learned. In Delhi, children who work at markets and children who do not met the same kinds of sums. Each group did better on the kind it knew. The gap ran in **both** directions, so “weak at sums” describes neither group.
Why do some studies promise that a pastime “trains the mind”? Three things can make a gain out of nothing. Pupils who choose an activity may differ beforehand. A group that gets something special is compared with one that gets nothing. And small studies scatter widely: if only clear gains are printed, their mean is large even when the true effect is zero.
The cure is not doubt about everything, but size, lot, a fair comparison and all results in print.`,
      caption: String.raw`**Eight cases:** for each case set how far the test lies from the practice, make a bet and open the result. (Cases left in the middle do not count.) The first is open already. Then look whether green gathers at “near” on *your* scale. Nobody can mark your distances: change them and see how much the pattern depends on them.
**How much evidence?** The true effect is 0 and 30 learners are in each group. A few studies show a clear gain by luck, and their mean is near 0.6. Press for new studies. Print all of them: the mean falls to about 0. Raise the true effect to 0.15 and the learners to 700. Then set the effect back to 0, let pupils choose for themselves and give the others nothing special: a gain of about 0.20 appears that is not there. Compare the published results at the right.`,
      scope: String.raw`**Not one kind of study.** Chess and music are training studies, and the areas of 1901 are practice without a comparison group. The Indian work compares groups who lead different lives. It shows that skills did not carry over, not that they never could.
**Chess.** In England one year of lessons had no visible effect on mathematics a year later. The interval, −0.15 to 0.16, still leaves room for the 0.15 found in Denmark, in a study without a lottery. Italy’s 0.34 comes from a test at the end of the lessons.
**Music is disputed.** Sala and Gobet find about 0 with lottery and active control, and about 0.20 only without both. Bigand and Tillmann use the same data, do not confirm the part played by the lottery, object to the choice of results and get 0.234.
**The machine is ours.** We chose 0.10 for each weak point so that two of them make 0.20. Whole classes count with an assumed likeness of 0.15 within a class.
None of this asks whether chess or music is **worth doing**.`,
      viz: transferViz,
    },
    {
      num: '1.8', kind: 'Paper', name: 'Improvement in one mental function and other functions',
      paper: { authors: 'R. S. Woodworth and E. L. Thorndike', year: 1901, title: 'The influence of improvement in one mental function upon the efficiency of other functions. (I).', venue: 'Psychological Review 8 (3): 247–261', doi: '10.1037/h0074898' },
      introduces: [],
      deps: ['educ-1.7'], see: ['stat-12.20', 'psych-1.9'], tags: ['transfer', 'practice', 'history'],
      credit: 'R. S. Woodworth and E. L. Thorndike, 1901',
      refs: [`HPL II ch. 5 ${GUIDE}`, 'Woodworth & Thorndike 1901, part I (read in the York University reprint, with Tables I–III)', 'Parts II and III of the series (not read)'],
      links: { 'the paper, York University reprint': WT01 },
      statement: String.raw`Does practice at one thing sharpen “the mind” for others? Woodworth and Thorndike tested a narrow case. People judged the areas of paper shapes with squares of 1, 25 and 100 cm² in view. They then practised on rectangles only, one to two thousand times, and saw the true area after each guess. Then they took the first test again.
Divide the average error after by the error before. For six people the typical (geometric mean) ratios, in the practice itself and in the two tests without answers, were
$$\begin{aligned}0.37&\;\text{ in the practice}\\ 0.50&\;\text{ on rectangles}\\ 0.74&\;\text{ on other shapes}\end{aligned}$$
The authors concluded that practice probably spreads only where the two tasks share **identical elements**. In their words, the mind is “a machine for making particular reactions to particular situations”.`,
      idea: String.raw`The paper names two things that could be shared. One is a set of remembered sizes: “this triangle is about as big as that rectangle”. The other is a habit of correcting oneself: someone who learns “I always guess too low” can use it for any shape. The authors explain the person called Be. in this way, who improved even more on other shapes than on rectangles.
So the numbers do not say “no transfer”. They say **less than full, and very different from person to person**. Let a share $k$ of the practice gain pass on: ratio on other shapes $=(\text{ratio in practice})^k$. No single $k$ comes close to all six.
There is a trap in the theory. After the fact, *some* shared element can be named for any result. It is a real test only if you say beforehand what two tasks share.`,
      caption: String.raw`**Judge the areas:** step through the cards of a simulated person, who at first guesses about a third too low. Cards 9 to 20 are the practice. Now set the shared part of the habit to 0%, then to 100%: rectangles gain alike, other shapes hardly or fully. Press for another person and see how much eight guesses scatter. Then choose “you”: 8 guesses, 12 with answers, 8 again.
**Six people in 1901:** each row is one person. The gold mark is what the law predicts for the orange dot. At 1, all of the gain passes on: that misses all six. At 0, nothing does: also wrong. Any share from about 0.12 to 0.19 does about equally well, and the law still misses by a factor of 1.55. The right plot shows why: the six need shares from −2.1 to 2.1.`,
      scope: String.raw`**Small and without a comparison group.** Six people, no group without practice. So doing the test twice, and large first errors falling back towards the usual, may explain part of the gain. Rectangles gained more than other shapes in five of six people; tossing coins gives five or more of six in 11% of cases.
**What was not tested:** any school subject, though the authors draw wide conclusions. They leave open that practice might help people to *improve faster* elsewhere.
**Your run** has 12 practice cards, not a thousand, and counts small squares, since a screen has no fixed centimetres. A gain may be plain habit with the test. The simulated person is ours, not a finding.
**The tables.** We use the printed ratios. For J.W. the paper prints 1.75, but 21.0 ÷ 12.7 is 1.65. The practice ratio compares the last hundred estimates with the first hundred. The reprint lists the authors in the other order; we follow the journal’s record. Public domain in the USA.`,
      viz: areaViz,
    },
  ],
};
