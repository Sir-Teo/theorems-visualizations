// SOC 8: Cooperation and the commons. Items 8.1–8.3; the rest is in later part files.
import { olsonViz, crowdViz, commonsViz } from './ch08.viz.js';

export default {
  collection: 'soc', chapter: 8,
  title: 'Cooperation and the commons',
  summary: String.raw`When all would gain from cooperating but each gains more by leaving it to others, collective action is hard, and a resource open to everybody tends to be overused. How much group size matters is disputed, and depletion need not mean collapse. Many communities have managed shared pastures and waters for a long time; Ostrom listed what lasting arrangements have in common, and experiments test the part played by talk and by fines. Repeated meetings, reputation, shared norms and the shape of a network can help cooperation survive, each under conditions that can be stated. Roads show a related gap between private and common interest: a new link can slow everybody down, and a price can close the gap in a model.`,
  items: [
    {
      num: '8.1', kind: 'Concept', name: 'The collective action problem (Olson)',
      deps: ['micro-12.10'], see: ['micro-12.9', 'soc-8.2'], tags: ['collective action', 'free riding', 'disputed'], credit: 'Mancur Olson, 1965; critique by Oliver & Marwell, 1988',
      refs: ['Schelling ch. 7 (syllabus guide; not read for this page)', 'Olson, The Logic of Collective Action, 1965 (not read; known through Oliver and Marwell)', 'Oliver & Marwell, The Paradox of Group Size in Collective Action, American Sociological Review 53, 1988, 1–8', 'Isaac, Walker & Williams, Group size and the voluntary provision of public goods, Journal of Public Economics 54, 1994, 1–36', 'Esteban & Ray, Collective Action and the Group Size Paradox, American Political Science Review 95, 2001, 663–672 (abstract read)'],
      links: { critique: 'https://users.ssc.wisc.edu/~oliver/wp/wp-content/uploads/2014/08/5-paradox-of-group-size.pdf', experiment: 'https://econweb.ucsd.edu/~jandreon/Econ264/papers/Isaac%20et%20al%20JPubE%201994.pdf', lobbying: 'https://econpapers.repec.org/RePEc:cup:apsrev:v:95:y:2001:i:03:p:663-672_00' },
      statement: String.raw`A good that all members of a group enjoy, whoever pays, may never be provided although it is worth its cost to all together. Suppose one person must pay the whole cost $c$. The good is worth $V$; sharing it among $n$ people leaves each
$$\frac{V}{n^{1-J}},$$
where the **jointness** $J$ runs from 0 (the benefit is divided) to 1 (nothing is lost by sharing). A self-interested person acting alone pays only if this exceeds $c$, less any private reward $s$ for paying.

With $J=0$ and no reward, paying stops being worth it once $n\ge V/c$: large groups fail where small ones may succeed. That is **Olson’s claim** as later authors state it. With $J=1$ group size does not enter this sum at all. So the size effect hangs on the kind of good, not on numbers alone.`,
      idea: String.raw`The payer bears the full cost and counts only their own share of the benefit. What the others receive is left out of the sum. A private reward or a penalty (Olson’s “selective incentive”) changes that sum directly.

Pamela Oliver and Gerald Marwell add a second point. People differ, and one willing person may be enough. If each of $n$ people is independently willing to pay with chance $p$, somebody is found with chance $1-(1-p)^n$. For $p=1\%$ that is 9.6% in groups of 10 and 63.4% in groups of 100. Then larger groups do better.

But people who know that others may pay can wait for them. If every one of $n$ people gains $b$ as soon as somebody pays $c<b$, there is an equilibrium in which all use the same chance, and nobody pays with probability $(c/b)^{n/(n-1)}$. This grows with $n$. For $c/b=0.5$ it rises from 25% in pairs towards 50%.`,
      caption: String.raw`**Does it pay you?** Raise the group from 10 to 17: paying stops being worth it. Now move jointness only: at 0.5 the limit is 277 people, at 1 there is none. Then go back to 0, choose a large group and add a reward of 60. **Will somebody pay?** Go from 10 people to 1,000 and nearly every group finds a payer. Lower the jointness to 0.5 and size hurts again. Then let people wait for somebody else. **The experiment:** first keep what the group receives per token and divide it among more people. Then keep each person’s own return, 0.30 or 0.75, and compare the sizes.`,
      scope: String.raw`The first two modes are models. The formula with $J$ is ours; Oliver and Marwell put the same idea as a cost that rises with the number of users. $V=1{,}000$ is our choice. In the second mode gains are lognormal with spread 1 (our choice), which decides how fast willingness fades when the good is divided. The waiting game also has equilibria in which one named person pays, at every group size.

**The dispute** is about size, not about free riding. Oliver and Marwell grant that many public goods will never be provided by people acting in isolation, and hold that Olson’s size argument is right only for goods without jointness. Joan Esteban and Debraj Ray show in a model of lobbying that larger groups are more effective, however private the prize, if the individual cost of effort rises at least as fast as a quadratic.

**The experiment.** Students divided 50 tokens a round between a private and a group account. Giving nothing was the best selfish choice at every size, yet people gave. At an own return of 0.30 groups of 40 and 100 gave more than groups of 4 and 10; at 0.75 the authors found no significant difference; forty people at 0.03 gave little. We read the values off figures 6 and 11 (error about 1 point). Most subjects earned course credit, not cash. Anybody who entered nothing counted as giving zero, and in small groups at 0.30 that was up to 60% in the later rounds, so part of that gap may be absence.`,
      viz: olsonViz,
    },
    {
      num: '8.2', kind: 'Model', name: 'The multi-person prisoner’s dilemma',
      deps: ['soc-8.1', 'game-1.4'], see: ['soc-5.1', 'game-1.9'], tags: ['social dilemma', 'payoff lines', 'equilibrium'], credit: 'Thomas Schelling, 1973',
      refs: ['Schelling ch. 7 (syllabus guide; not read for this page)', 'Schelling, Hockey Helmets, Concealed Weapons, and Daylight Saving, Journal of Conflict Resolution 17, 1973, 381–428 (not read)', 'Multi-Person Prisoner’s Dilemma, student project page, Stanford University, 1998–99 (secondary source for the definition)', 'Isaac, Walker & Williams, Journal of Public Economics 54, 1994, 1–36 (table 1)'],
      links: { definition: 'https://cs.stanford.edu/people/eroberts/courses/soco/projects/1998-99/game-theory/npd.html', experiment: 'https://econweb.ucsd.edu/~jandreon/Econ264/papers/Isaac%20et%20al%20JPubE%201994.pdf' },
      statement: String.raw`Each of $n$ people chooses to cooperate or to defect. If $x$ of the $n-1$ **others** cooperate, a cooperator gets $C(x)$ and a defector $D(x)$. The game is an $n$-person prisoner’s dilemma if
$$\begin{aligned}&D(x)>C(x)\quad\text{for }x=0,\dots,n-1,\\&C(n-1)>D(0).\end{aligned}$$
The first line says that defecting is better for you whatever the others do. Played once, by people who follow only their own payoff, it has a single equilibrium: nobody cooperates. The second line says that all would be better off if all cooperated.

It does **not** say that full cooperation gives the largest sum. And a group large enough to gain by cooperating among themselves is still no equilibrium: each member gains by leaving.`,
      idea: String.raw`Plot both payoffs against the number of other cooperators, as Schelling did. Where the red line is above the blue one, a cooperator gains by switching. If that is so everywhere, every state with a cooperator unravels.

In the opening game $C(x)=x-6$ and $D(x)=x$ with 20 people. All defect: 0 each. All cooperate: 13 each. Eight who agree get $C(7)=1$, more than 0, but each could have 7 by leaving.

If defectors profit more from cooperators than cooperators do, the best sum is a mixture. With $C(x)=x/2-2$ and $D(x)=x$ both conditions hold, yet 17 or 18 cooperators give a sum of 153, and all 20 give 150.

If the lines **cross**, it is another game. Red on top at the right: a stable mixture, as in the game of chicken. Blue on top at the right: a tipping point, with everybody or nobody at rest, as in a coordination game.`,
      caption: String.raw`**Draw the game:** drag the ends of the lines, or use the sliders and the buttons. Look for a dilemma whose largest sum is not at 20. Then make the lines cross in both ways and watch the purple resting points. **Play it:** press “Dilemma”, let 8 people agree and press “Everybody, one by one”. Nobody is left. Make the agreement binding, go back to it and try again: now it holds, and the eight still do better than under full defection. Then switch the binding off again and press “Tipping point”: 9 people who agree fall apart, 11 grow to all 20. **Where dilemmas begin:** in a group account a gift of 1 returns $m$ to each of $n$ people. It is a dilemma only for $1/n<m<1$. With 4 people and $m=0.20$ there is none.`,
      scope: String.raw`Straight lines, equal people, two choices, one play, and nobody who cares about others or about fairness. “Sum” adds payoffs of different people, which is a choice of its own. In the second mode people decide one after another, know what the others do now, and look only one step ahead; they change only for a real gain.

Repetition, talk, reputation and rules change the game and are the subject of later lessons in this chapter. In experiments many people give although giving nothing would pay them more (see 8.1).

Schelling’s paper of 1973 is credited here from later accounts; we could not read it. The definition follows a student page at Stanford, and its consequences are derived here. The nine purple points are the group sizes and returns used by Isaac, Walker and Williams. All nine lie inside the dilemma region; the closest to its lower edge, 4 people at 0.30 and 40 at 0.03, both return 1.2 to the group for each 1 given.`,
      viz: crowdViz,
    },
    {
      num: '8.3', kind: 'Model', name: 'Tragedy of the commons as a harvesting game',
      deps: ['micro-12.11', 'mathbio-1.12', 'soc-8.2'], see: ['ode-1.11', 'micro-12.10'], tags: ['commons', 'open access', 'fisheries', 'disputed'], credit: 'Lloyd, 1833; Gordon, 1954; Hardin, 1968',
      refs: ['E&K §24.2', 'Hardin, The Tragedy of the Commons, Science 162, 1968, 1243–1248', 'Hardin, Extensions of “The Tragedy of the Commons”, Science 280, 1998, 682–683', 'Feeny, Berkes, McCay & Acheson, The Tragedy of the Commons: Twenty-Two Years Later, Human Ecology 18, 1990, 1–19', 'Regular et al., Assessment of the Northern Cod Stock in 2024, DFO Research Document 2025/048', 'Lloyd, 1833, and Gordon, 1954 (not read; credited by Hardin and by Feeny and colleagues)', 'Levhari & Mirman, 1980 (not read; usual credit for the game over time)'],
      links: { hardin: 'https://www.garretthardinsociety.org/articles/art_tragedy_of_the_commons.html', correction: 'https://www.garretthardinsociety.org/articles/art_extension_tragedy_commons.html', review: 'https://www.kth.se/polopoly_fs/1.197993.1600689655!/Menu/general/column-content/attachment/Feeny_etal_1990.pdf', textbook: 'https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch24.pdf', cod: 'https://open-science.canada.ca/server/api/core/bitstreams/b39d82e0-0184-42fb-af90-1a19d4276401/content' },
      statement: String.raw`Grass $x$ regrows and is grazed by $E$ animals:
$$x'=r\,x\Bigl(1-\frac xK\Bigr)-qEx.$$
Grass eaten is worth $p$ per unit, and an animal costs $c$ a year. For a constant herd the grass settles, and one more animal lowers what every animal finds. Measured by lasting gain there are three totals, if $c<pqK$:
$$\begin{aligned}\text{best for all:}&\ \tfrac12E_0,\\ N\text{ herders, each for themselves:}&\ \tfrac{N}{N+1}E_0,\\ \text{free entry:}&\ E_0=\tfrac rq\Bigl(1-\tfrac{c}{pqK}\Bigr).\end{aligned}$$
$N$ herders keep only $4N/(N+1)^2$ of the best gain, and free entry leaves none. Even then the grass is **overused but not destroyed**: it rests at $c/(pq)>0$. Collapse needs something more, such as a threshold below which the grass cannot recover.`,
      idea: String.raw`Garrett Hardin’s herder counts nearly the whole gain of one more animal and only a fraction of the harm. In the model your gain is $e\,(pqx-c)$ for your $e$ animals, and $x$ falls with the total. Your best answer to $R$ animals of the others is $\frac12(E_0-R)$. Solving this for all $N$ at once gives the middle line.

Why no crash? When grass gets scarce an animal no longer pays its cost, and herds shrink before the last blade is gone. If animals are cheap, that brake comes late. If the grass needs a minimum $A$ to recover, we write its growth as $r(1-x/K)(x-A)$, and it can come too late. A limit on the total then decides between lasting use and ruin.

Hardin’s case is grass open to everybody without rules. In 1998 Hardin called the missing word “unmanaged” the weightiest mistake of the paper of 1968.`,
      caption: String.raw`**You and the other herders:** all start with the herds that are best for all together. Take your best answer: your gain rises, the gain of all together falls. Then let everybody answer in turn, a few times, and press “Go on until nobody gains”. Repeat with 1 and with 20 herders. **Grass over the years:** herds grow while they pay. At first the grass is overused but survives. Make an animal cost 0.2: the grass falls almost to nothing and stays there for all the years drawn. Go back to 4.0 and set the threshold to 150: now it dies out. Then agree on a limit of 18 animals. **A real collapse:** our model fish stock starts full and loses exactly the reported landings. Look for a pair of $K$ and $r$ that collapses about 1990. Try 7.2 and 0.15, then change either a little. At last take 6.0 and 0.30 with an extra loss of 80%: another way to the same end, with the same landings.`,
      scope: String.raw`Values: $r=0.5$, $K=1{,}000$, $q=0.01$, $p=2$, and $c=4$ at the start. The first mode compares lasting states with constant herds; it is not a game over time. In the second, all herds together start with 5 animals and grow each year by 0.005 × speed × the gain of one animal, as a share of their size; these are our choices. In a game over time where a stock $s$ regrows to $s^{0.5}$ users discount by 0.9 a year and each values the catch by its logarithm, one user leaves 45% of the stock each year, two leave 29% and ten leave 8% (computed here): lower, never zero. Easley and Kleinberg’s textbook case has no regrowth at all.

**Hardin’s claim is disputed.** Feeny, Berkes, McCay and Acheson call the argument insightful but incomplete. The evidence they review supports it for open access; under private, state and communal ownership alike they find successes and failures. Hardin still held in 1998 that an unmanaged commons ends in ruin, and that a managed one may work or fail.

**Northern cod** was no open-access case after 1973, when catch limits began. Landings show what was caught, not how many fish were left: the drop of 1992 followed the closing of the fishery. Survey catches fell from mostly 50–200 fish a tow in the 1980s to generally fewer than 10 in 1990–93. The official assessment assigns much of the sudden loss to natural deaths, linked to the collapse of capelin, a prey fish. It names studies that differ (Hutchings and Myers 1995, Shelton and Lilly 2000, Rose and Walters 2019 and others), which attribute the collapse largely to illegal fishing, and adds that unreported catch may explain part of it.

Our stock model is a toy: no ages, no change in growth, a start chosen by you. With a full stock at the start and no extra loss, only 22 of the 3,630 pairs on the map last until 1990 and end empty or below a tenth of $K$; 18 of these were below a tenth already before 1990. In this toy, landings alone seldom bring a collapse on time. That does not settle the dispute, because unreported catch and extra deaths enter it in the same way.`,
      viz: commonsViz,
    },
  ],
};
