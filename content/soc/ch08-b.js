// Sociology, chapter 8, part b: 8.4, 8.5, 8.11 and 8.13. Views in ch08b.viz.js, models in ch08b.model.shared.js, data in ch08b.data.shared.js.
import { governingViz, labViz, principlesViz, reputationViz } from './ch08b.viz.js';

const LECTURE = 'https://www.nobelprize.org/uploads/2018/06/ostrom_lecture.pdf', LECTURE94 = 'https://dlc.dlib.indiana.edu/dlc/bitstreams/b5742386-0dd4-40b5-9c48-61d27faa361f/download';
const COX = 'https://www.lincolninst.edu/app/uploads/2024/04/1707_925_Cox20Final.pdf', BAGGIO = 'https://dlc.dlib.indiana.edu/dlcrest/api/core/bitstreams/a5b1e4cb-b5a4-4512-8ef6-67ea4df3d176/content';

export default {
  collection: 'soc', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Principle', name: 'Ostrom’s design principles for the commons',
      deps: ['soc-8.3'], see: ['soc-8.5', 'soc-8.13', 'micro-12.11', 'game-5.5'], tags: ['commons', 'institutions', 'meta-analysis', 'sanctions'], credit: 'Elinor Ostrom, 1990; revised by Cox, Arnold and Villamayor-Tomás, 2009–2010',
      refs: ['Ostrom 2009, Nobel lecture, pp. 418–423', 'Ostrom 1994, IFPRI lecture (part on lasting institutions)', 'Cox, Arnold & Villamayor-Tomás 2009, Lincoln Institute working paper WP09MC1 (methods, tables, critiques)', 'Baggio et al. 2016, International Journal of the Commons 10(2), 417–439', 'Cox, Arnold & Villamayor-Tomás 2010, Ecology and Society 15(4), 38 (not read; said to use 91 studies)'],
      links: { 'the list, as revised': LECTURE, 'the list explained': LECTURE94, '112 studies': COX, '69 cases': BAGGIO },
      statement: String.raw`Some pastures, forests, fisheries and canals have been shared for centuries without ruin. Elinor Ostrom looked for what the lasting ones had in common and the failed ones lacked:

- 1 clear limits: who may use it (A), and what “it” is (B)
- 2 rules that fit the place (A), and costs in proportion to benefits (B)
- 3 most of those affected can help to change the rules
- 4 users (A) and the resource (B) are watched
- 5 graduated sanctions: small at first, then growing
- 6 cheap, quick ways to settle conflicts
- 7 the state accepts the users’ right to organise
- 8 for large systems, several nested layers

These are **regularities in case studies**. They are not a theorem, and not a recipe.

One link between 4 and 5 can be calculated. If a breach gains $g$, is seen with probability $q$ and costs a fine $F$, someone who weighs only money is deterred when
$$q\,F\ge g .$$`,
      idea: String.raw`Rules only help if people keep them, and most people keep them only if others do. Watching and sanctions give that assurance; clear limits make sure that those who hold back also reap the benefit. Users who shape the rules can fit them to the place. So the principles work as a set, not one by one.

The inequality shows why a fine without watching is empty. If a breach gains 10, a fine of 40 deters only when at least one breach in four is seen. A small first fine alone deters few who think of nothing but money. It works if watching is frequent, if the next fine is larger, or if there is more to lose than money. Ostrom stresses the last: being caught costs a good name, and it shows everybody else that the rule is kept.`,
      caption: String.raw`**The record:** go down the rows with the first slider. Then imagine critical cases that were never published. At 1.5 for each printed one, one principle no longer has more cases for it than against. Choose “fisheries” and look at the grey bars: much was never coded. **Count the principles:** the rule “8 or more are enough” is broken. Raise the number until it holds. Now choose “needed” and go down to 1: even this fails. Leave out the cases with gaps and raise the number again: it now holds up to 9. **Watch and fine:** there are fines, but only one breach in ten is seen, and the stock is soon gone. Raise the chance to 25%. Next, let every fine stay the same; then raise the first fine to 40. Let outsiders in. Shut them out again and allow a catch of 12: now everybody obeys, and it still fails.`,
      scope: String.raw`**What the counts mean.** They are from the 2009 working paper (112 studies). A case counts “for” if a principle was present in a success or absent in a failure. In all, 539 mentions are for and 104 against. The same case is counted under several principles, so this is **not** a success rate of commons. The authors ask for a probabilistic reading, not a deterministic one.

**The later set** has 69 cases, 39 successes and 30 failures, coded by teams from other people’s descriptions; only 27 have no gaps. Its authors find that no principle is enough alone and that combinations differ between resources. But fitting rules (2A) and fair shares (2B) look important everywhere. The percentages for each number of principles are read from their Figures 1 and 4 (to about 1 point); the number of cases behind each column is not printed and can be as small as one. Table 3 of the same paper gives 86% (irrigation) and 83% (forestry) for more than 9 principles. That does not agree with Figure 1, where all sectors stand at 100% from 10 on; we show the figure. “4B” means watching the resource in the first source and watching the guards in the second.

**Critics,** as Cox and colleagues report them (not read directly): many studies find the list incomplete. Cleaver holds that it leans towards formal rules and leaves out social relations. Turner finds fixed boundaries too rigid for herders. Young doubts that it carries over to larger cases, and Agrawal misses outside influences.

**The simulation is ours** and proves nothing about real commons. Twenty users think only of money and only of today; a breach gains 10 and takes a double share; one more outsider comes each season, up to 20, each taking a double share. The stock regrows logistically, by at most 10 a season. Principles 3, 6, 7 and 8 are not in it. Nor does it contain a reason for small first fines: here a high flat fine works at least as well.`,
      viz: principlesViz,
    },
    {
      num: '8.5', kind: 'Phenomenon', name: 'Communication and sanctions in common-pool experiments',
      deps: ['soc-8.4'], see: ['game-1.3', 'game-1.9', 'soc-8.13', 'micro-12.11'], tags: ['experiments', 'common-pool resources', 'cheap talk', 'punishment'], credit: 'Ostrom, Walker & Gardner, 1992',
      refs: ['Ostrom 2009, Nobel lecture, pp. 423–425', 'Ostrom, Walker & Gardner 1992, American Political Science Review 86(2), 404–417 (abstract; the results as told in the lecture)', 'Malezieux & Spiegelman 2025, An anatomical review of the common pool resource game, Experimental Economics (parts on talk, quotas and punishment)', 'Owusu, Kulesz & Merico 2021, HARVEST, data set, Zenodo 4677569, CC0', 'Ostrom, Gardner & Walker 1994, Rules, Games, and Common-Pool Resources (not read; source of the payoff formula)'],
      links: { 'the results, told by Ostrom': LECTURE, 'the 1992 paper': 'https://www.cambridge.org/core/journals/american-political-science-review/article/covenants-with-and-without-a-sword-selfgovernance-is-possible/2191864CCB589D4B3528090CB596C254', 'a review of such experiments': 'https://www.cambridge.org/core/product/2BA22816765D4F2CE260EA2ACECA6D22/core-reader', 'Bremen data': 'https://zenodo.org/records/4677569' },
      statement: String.raw`Eight people each divide tokens between a safe market and a common pool. If player $i$ puts in $x_i$ and all together $X$, their gain over the safe market is
$$u_i=x_i\left(18-\tfrac14X\right).$$
The group does best with $X=36$. But if each looks only to their own gain, the only stable point is $X=64$, eight tokens each, with 39.5% of the best possible gain.

What did people do in the laboratory?

- **No talk:** worse than this equilibrium at first, slowly rising towards it.
- **Paid fines without talk:** people did pay to fine each other. The gain before costs rose; after the cost of the fines it **fell**.
- **Talk without any power to enforce:** joint gains rose strongly.
- **Talk, and a fine system the group chose itself:** 90% of the best, after costs. This was the highest result.

These were separate designs, not three steps of one path.`,
      idea: String.raw`Each extra token brings its owner the average return, but it lowers the return of everybody’s tokens. If the others hold $R$ tokens, your best answer is $x=(72-R)/2$. When all eight answer in this way, each holds 8. At the group’s best point each holds 4.5, and your best answer would be 20.25: the good outcome does not hold by itself. There each player could gain 62 more by leaving it, while at 64 tokens nobody gains by a change.

Talk changes nothing in this sum. A promise cannot be enforced, so for purely selfish players it is empty. That it works so well shows that people are not only selfish: they keep promises, and scold when the total is too high.

Fines use up what they are meant to save. The hill of gains is flat near its top, so the last bit of overuse costs the group little, and a costly fine against it is a waste. Where promises have already removed most of the overuse, few fines are needed.`,
      caption: String.raw`**Play:** all hold 4.5 tokens, the best for the group. Press “Take my best answer”: you gain, everybody else loses. Now let the others answer selfishly, and press “Play a round” and “Take my best answer” in turn: the total settles near 64. **Fines:** eight fines raise the green point and still leave the group (blue) poorer than without them. Lower the cost to 5: now they pay. Put it back to 20 and let 80% of the overuse be given up by a promise: the best number of fines is none. **Real sessions:** shorten the average and slide it along the record. Is there any stretch in which the two lines touch?`,
      scope: String.raw`**The payoff.** The lecture gives the form of the game and the numbers 64 and 36, not the coefficients. 18 and ¼ are recalled from the literature; 36 and 64 fix only their ratio. That everybody has 25 tokens is our choice. The seven others in “play” are a program: each round they move 30% of the way to their best answer.

**The fines** model is ours: overuse starts at 32 tokens above 36, which gives 21% of the best gain, below the equilibrium as in the laboratory. How well a fine works and what it costs are your settings, not measured values. The promise is a fixed share here. It cannot say why talk and self-chosen fines together did best. In the experiment that 90% belongs to groups that **decided** to adopt fines; such groups may have differed from the start. Some fines hit people who had taken little, apparently as revenge.

**Later work.** In the review by Malezieux and Spiegelman, talk helped in all 24 of 24 papers, fines among users alone clearly in 1 of 7, weakly enforced quotas in 2 of 6, and an authority when elected in 3 of 3. These are counts of papers, not sizes of effects.

**Bremen,** 2015–16: a fishery game in continuous time, 70 participants. The shared file gives, for each of two conditions, only the mean of three sessions, so one cannot see how much sessions differ. If each condition had three sessions, even a perfect separation would arise by mere chance in 1 of 20 ways to share out six sessions. The readme does not name the unit of time.`,
      viz: labViz,
    },
    {
      num: '8.11', kind: 'Phenomenon', name: 'Reputation systems sustain trust among strangers',
      deps: ['soc-8.6'], see: ['game-5.5', 'game-5.10', 'soc-8.5', 'soc-7.4'], tags: ['reputation', 'hidden quality', 'online markets', 'repeated games'], credit: 'Akerlof, 1970 (hidden quality); Resnick, Zeckhauser, Swanson & Lockwood, 2002 and 2006 (field experiment)',
      refs: ['E&K §22.9', 'E&K §§22.4–22.8 (passages)', 'Akerlof, Writing “The Market for ‘Lemons’” (nobelprize.org)', 'Akerlof 1970, Quarterly Journal of Economics (not read; the mechanism as told by Easley & Kleinberg)', 'Resnick, Zeckhauser, Swanson & Lockwood, The Value of Reputation on eBay, version of 1 July 2002', 'Nosko & Tadelis 2015, NBER Working Paper 20830 (abstract)', 'Nowak & Sigmund 2005, Evolution of indirect reciprocity, IIASA IR-05-079'],
      links: { 'hidden quality and scores': 'https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch22.pdf', 'how “lemons” came about': 'https://www.nobelprize.org/prizes/economic-sciences/2001/akerlof/article/', 'the eBay experiment': 'https://collablab.northwestern.edu/CollabolabDistro/nucmc/ResnickZeckhauserSwansonAndLockwood-ReputationOnEbay-2002.pdf', 'limits of reputation': 'https://www.nber.org/papers/w20830', 'indirect reciprocity': 'https://pure.iiasa.ac.at/id/document/73313' },
      statement: String.raw`Sellers know the quality of their goods, buyers do not. Let quality be spread evenly from $L$ to 2, and let a buyer value each good at $f$ times what it is worth to the seller. At a price $p$ only goods up to quality $p$ are offered, so the next price is
$$p'=f\,\frac{L+p}{2}\qquad(p\le2).$$
With $L=0$ and $f=1.5$ it falls by a quarter each round, to nothing, although every sale would be a gain. With $f\ge2$ all goods are sold. **Collapse is a matter of these numbers,** not of every such market.

Public feedback can help in two ways. It lets prices differ between sellers. And it gives the honest something to lose: if a good name earns an extra $m$ on each sale, another sale follows with chance $d$, and one cheat gains $g$ but costs the good name for ever, honesty pays when
$$d\ge\frac{g}{g+m}.$$`,
      idea: String.raw`A single price makes good goods pay for bad ones. The best sellers leave first, the average drops, and the next best leave.

A score need not be perfect. Feedback that is right nine times in ten moves money from cheats to honest sellers: at equal numbers, if every seller has a mark, an honest seller then gets 82% of the full value on average instead of 50%, a cheat 18%. Together they earn exactly what they did before. If the honest have costs of 60%, they stay in one case and leave in the other.

The inequality compares one gain today with many small losses: $g\le m(d+d^2+\dots)=m\,d/(1-d)$. It needs three things that online markets often lack: a further sale must be likely, cheats must be reported, and a new name must not be a clean start.`,
      caption: String.raw`**Hidden quality:** pull the rounds upwards and watch the goods leave. Set the worst quality to 0.5: part of the market survives. Set the buyer’s value to 2: nothing leaves. Go back to 1.5 and 0, and give half of the goods a mark one can trust. **Scores with errors:** drag the gold point to the left, to 74%: honest sellers just stay. Let all bad marks be dropped for new names: now they leave. Raise the share of honest sellers to 60%: they would stay even without feedback. **One cheat:** a good name worth 8% does not deter. Raise the chance of a further sale to 93%: now it does. Let only half of the cheats be reported, and it fails again. Report all, but let a new name earn the extra price after 5 sales.`,
      scope: String.raw`**Measured.** In 2002 an established eBay seller sold 200 matched pairs of postcard lots, one of each pair under the old name and one under a new one. The old name brought 7.6% more on average (one-sided P = 0.035, 198 pairs in the test; unsold lots were counted at half the starting price). The interval shown, from just below 0 to 16.5%, we worked back from that P-value; the part below 0 is not drawn. The version published in 2006 is reported to say 8.1%. In a second stage with only 35 pairs, one or two negative reports had **no detectable** effect on price. That does not show that there is none.

**Models.** In “scores” a good is worth 1 or nothing, buyers know all the rates and pay the expected value, and each seller has at most one mark. If honest sellers leave, their share falls, so the average falls further. In “one cheat” the cheat keeps one full price and sends nothing, and we test only a single cheat from a good record. The eBay premium compares old names with new ones, not with exposed cheats.

**Doubts.** Nosko and Tadelis argue that feedback is biased, and that a bad purchase makes buyers trust the whole platform less, not only its seller. Easley and Kleinberg warn of new names and of invented praise.

**Without a price.** Nowak and Sigmund give a rule for helping strangers: it can last if the chance of knowing the other’s reputation exceeds the cost of helping divided by its benefit. What a good reputation should mean is open: whoever refuses to help a cheat looks bad under the simplest score, but not under one that asks for reasons.`,
      viz: reputationViz,
    },
    {
      num: '8.13', kind: 'Paper', name: 'Governing the Commons',
      paper: { authors: 'Elinor Ostrom', year: 1990, title: 'Governing the Commons: The Evolution of Institutions for Collective Action', venue: 'Cambridge: Cambridge University Press', doi: '10.1017/CBO9780511807763' },
      introduces: ['soc-8.4'], deps: ['soc-8.3', 'soc-8.1'], see: ['game-1.4', 'soc-8.5', 'micro-12.11'], tags: ['commons', 'institutions', 'case studies', 'history'], credit: 'Elinor Ostrom, 1990',
      refs: ['Ostrom 1990/2015, Governing the Commons, pp. 1–10 and table of contents (publisher’s sample; the rest not read)', 'Ostrom 1994, Neither Market Nor State, IFPRI lecture (draws on chapter 3 of the book)', 'Ostrom 2009, Nobel lecture, pp. 408–436', 'Ostrom & Gardner 1993, Journal of Economic Perspectives 7(4), 93–112 (not read; table and equation as printed in the 1994 lecture)', 'Hardin 1968, Science 162, 1243–1248', 'Hardin 1998, Science 280, 682–683'],
      links: { 'opening pages': 'https://assets.cambridge.org/97811075/69782/excerpt/9781107569782_excerpt.pdf', contents: 'https://assets.cambridge.org/97811075/69782/toc/9781107569782_toc.pdf', 'the 1994 lecture': LECTURE94, 'Nobel lecture': LECTURE, 'Hardin 1968': 'https://www.garretthardinsociety.org/articles/art_tragedy_of_the_commons.html', 'Hardin 1998': 'https://www.garretthardinsociety.org/articles/art_extension_tragedy_commons.html' },
      statement: String.raw`Many held that a shared resource can be saved in one way only: control by the state, said some; private ownership, said others. The book answers with cases. On its first page: “neither the state nor the market is uniformly successful”, and some communities have governed resources with reasonable success over long periods.

It sets **lasting** commons (Törbel in Switzerland, three Japanese villages, the *huertas* of Valencia, Murcia, Orihuela and Alicante, the *zanjera* irrigation groups of the Philippines) beside **failed or fragile** ones in Turkey, California, Sri Lanka and Nova Scotia. From the lasting ones it draws eight design principles (lesson 8.4).

It opens with a game. Two herders share a meadow. If both keep to the limit, each earns 10; if both overgraze, 0; one who overgrazes alone gets 11, the other $-1$. An agency fines overgrazers by $F$. If it catches them with chance $y$ but also fines rule-keepers with chance $x$, keeping the limit is the better choice exactly when
$$F\,(y-x)>1 .$$`,
      idea: String.raw`Without fines, overgrazing is better by 1 whatever the other does. That is the prisoner’s dilemma. The book points out that the herders are treated as prisoners who cannot change their rules, and that users of real commons are often not so helpless.

A perfect agency with $F=2$ ends the trouble: 10 for each. The book then asks what this image takes for granted: that the agency knows the right limit, sees everything, never errs and costs nothing. We worked out the inequality for errors ourselves. The errors enter only through their difference, and below the edge both herders overgraze **and** pay fines.

Nothing in the algebra says whether the watch is a ministry or a guard whom the herders pay. That is a question about who sees better, errs less and costs less at a given place. So the book turns from models to cases.`,
      caption: String.raw`**The herder game:** at first nobody watches. Raise the fine to 2: a perfect watch gives each herder 10. Now fine only 70% of the overgrazers and 30% of the rule-keepers: each ends worse off than without a watch. Raise the fine to 3, and the limit holds again. Then let the watch cost 10. **Only the lasting ones:** about three quarters of the lasting villages had the principle. Is that evidence? Look at the failures too. Then let 70% of the villages with the principle last, and look again. **Farmers or agency:** compare the tail of the canals in each season. In which one is the difference not clear? Then give the farmers’ system permanent headworks and leave the agency’s simple: the advantage is gone.`,
      scope: String.raw`**What was read.** Pages 1–10 and the contents of the book, and two lectures by its author. The 1994 lecture draws in part on chapter 3. It gives the ages of the lasting cases: more than 100 years for the *zanjeras*, more than 1,000 for Valencia, and Swiss mountain grazing back to the thirteenth century. Which principle holds in which case we have not read, so no such table is shown.

**No proof that communities always manage.** “Many groups have struggled and failed”, Ostrom said in 2009, and handing a resource to the government, to private owners or to local groups may fail as well. The principles come from cases chosen because they lasted. Such cases cannot show what helps unless failures are examined too, as the villages demonstrate. The villages are invented.

**The dispute.** Hardin (1968) argued that freedom in a commons ruins it, and recommended “mutual coercion, mutually agreed upon by the majority of the people affected”. In 1998 Hardin wrote that, to judge from the critics, the paper’s weightiest mistake was to leave out the word “unmanaged”: a managed commons may work or fail.

**Nepal.** The systems were not assigned by lot: farmers and agencies differ in size, terrain and building. The bars come from the published regression over 76 systems (adjusted R² 0.28), here for unlined canals outside the lowlands: 0.64 + 0.34 for permanent headworks − 0.32 for farmers. The counts of systems are rounded back from printed percentages.

**A slip in print.** The 2009 lecture gives “only 40 percent (n = 7)” of 12 government systems as doing well. Seven of 12 is 58%. We do not know which number is wrong, so it is not used.`,
      viz: governingViz,
    },
  ],
};
