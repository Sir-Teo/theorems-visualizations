// Sociology, chapter 8, part c: 8.6, 8.7, 8.8 and 8.12. Views in ch08c.viz.js, models in ch08c.model.shared.js, data in ch08c.data.shared.js.
import { networkViz, paperViz, stagViz, tournamentViz } from './ch08c.viz.js';

const RAPOPORT = 'https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0134128&type=printable', AXHAM = 'https://math.uchicago.edu/~shmuel/Modeling/Axelrod%20and%20Hamilton.pdf', REVIVING = 'https://arxiv.org/pdf/2510.15438', EXTORT = 'https://arxiv.org/pdf/1212.1067';

export default {
  collection: 'soc', chapter: 8,
  items: [
    {
      num: '8.6', kind: 'Model', name: 'Evolution of cooperation: Axelrod’s tournaments',
      deps: ['soc-8.2', 'game-5.3'], see: ['game-5.8', 'game-5.5', 'soc-8.12'], tags: ['repeated games', 'reciprocity', 'tournaments'], credit: 'Axelrod, 1980; Anatol Rapoport (who entered tit for tat)',
      refs: ['Rapoport, Seale & Colman 2015, PLoS ONE 10(7), e0134128', 'Axelrod & Hamilton 1981, Science 211, 1390–1396', 'Knight et al. 2025, arXiv 2510.15438 (abstract and results)', 'Harper et al. 2017, PLoS ONE 12(12), e0188046 (abstract and results tables)', 'Axelrod 1980, J. Conflict Resolution 24 (two papers; not read, known from the sources above)'],
      links: { 'the score table': RAPOPORT, 'the authors’ account': AXHAM, 'second tournament rerun': REVIVING, 'a larger field': 'https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0188046&type=printable' },
      statement: String.raw`Two programs meet for 200 moves. On each move both cooperate (3 points each), both defect (1 each), or one defects alone and gets 5 while the other gets 0. In a **round robin** every program meets every other and a copy of itself. With $U_{ij}$ the points of program $i$ against $j$, its score in a field of $n$ programs is
$$\bar U_i=\frac1n\sum_{j}U_{ij}.$$
**Tit for tat** cooperates first and then copies the other’s last move. It can never end a match ahead, and never more than $5-0=5$ points behind.

In Robert Axelrod’s first tournament, with 14 entries and a random program, it still had the highest score: 504.5 of a possible 600 for steady cooperation. This is a fact about **that field**. Change the field and another program may come first.`,
      idea: String.raw`To win by points you need not beat anybody. You need partners who do well with you. Tit for tat earns 600 with friendly programs, and gives the others little to gain by defecting. Points reward this; matches won do not.

But each score is an average over the opponents present. In the first tournament the eight best programs were all “nice”, that is, never the first to defect. Among themselves they scored nearly alike. What ranked them was mostly how they fared with two programs that were not nice, Graaskamp and Downing, which Axelrod called kingmakers.

Accidents matter too. After one wrong move, two tit-for-tat players punish each other in turn. Win-stay, lose-shift repeats its move after 5 or 3 points and changes it after 1 or 0. Two such players are soon back at cooperation.`,
      caption: String.raw`**The first tournament:** Graaskamp is chosen. Take it out: Tideman & Chieruzzi win. Put it back, choose Downing, and take that out: now Nydegger wins. No other single removal dethrones tit for tat. Press “All 15 again”, then judge by matches won: tit for tat has none. You can also tap a row to choose it. **Your own pool:** with one player each, always defect wins by a hair, 2.340 to 2.332. Add one more tit for tat and it leads. Go back to the first pool and let 1% of the moves go wrong: two tit-for-tat players fall from 3.00 to 2.46 a move. Add rules that are missing. **Every possible field:** judge by points again and pull the size from 2 to 15. Tit for tat leads from size 5 on, but in more than half of the fields only from size 12.`,
      scope: String.raw`**Data.** The scores are Table 2 of Rapoport, Seale and Colman (CC BY 4.0), rounded to whole points. Matches won are counted here from these rounded scores. The printed column differs for six programs: it gives Grofman 4 where we count 6, Friedman 6 (5), Graaskamp 5 (4), Feld 12 (10), Joss 10 (12), and the unnamed entry 2 (3). A removal only leaves scores out of the sum; nobody plays anew. The program code of this tournament is lost. In “every possible field” a shared first place counts in parts.

**Who disputes what.** Rapoport, Seale and Colman hold that the fame of tit for tat rests on the format. They split the same 15 programs into three groups with a final, in all 756,756 ways: Tideman & Chieruzzi won 30.0%, tit for tat 11.0%. On the other side, tit for tat also won the second tournament with 62 entries. Knight and colleagues reran it in 2025 with the surviving code. They confirm the result, with tit for tat first in 63.3% of their random repetitions. They also call that field especially favourable to it, and hard to turn against it while the original entries are the majority. In a field of 176 rules (Harper and colleagues) trained strategies led; tit for tat won no match and did not come first.

**Your own pool** is our calculation: expected points over 200 moves, computed exactly. Accidents strike each move independently, and both players see the move really made.`,
      viz: tournamentViz,
    },
    {
      num: '8.7', kind: 'Model', name: 'Evolution of social norms: stag-hunt dynamics',
      deps: ['soc-8.6', 'game-6.4', 'game-1.5'], see: ['game-6.8', 'soc-5.1', 'popgen-2.5'], tags: ['norms', 'coordination', 'risk dominance', 'stochastic stability'], credit: 'Rousseau, 1755 (the story); Harsanyi & Selten, 1988 (risk dominance); Kandori, Mailath & Rob and Young, 1993 (rare mistakes)',
      refs: ['E&K §7.4 (syllabus guide; not read for this page)', 'Kandori, Mailath & Rob 1993, Econometrica 61, 29–56 (abstract)', 'Miękisz 2004, arXiv q-bio/0409026 (abstract and introduction)', 'Young 1993, Econometrica 61 (not read)'],
      links: { 'rare mistakes': 'https://www.econometricsociety.org/publications/econometrica/browse/1993/01/01/learning-mutation-and-long-run-equilibria-games', 'random partners': 'https://arxiv.org/pdf/q-bio/0409026' },
      statement: String.raw`Two hunters who both go for the stag get 4 each. A lone stag hunter gets $b\le 0$. A hare is safe: it pays $h$ whatever the other does, with $b<h<4$. In a large, well-mixed population a share $x$ hunts stag, and the choice that pays better spreads (replicator dynamics):
$$\dot x=x(1-x)\bigl[4x+b(1-x)-h\bigr].$$
There are two stable norms, all stag and all hare. Between them lies a **tipping point**
$$x^*=\frac{h-b}{4-b}.$$
Starts above it end on stag, starts below it on hare. Stag is **risk-dominant** if $x^*<\tfrac12$: it pays best against a half-and-half crowd. All stag is better for everybody at every $h<4$, but its basin, $1-x^*$, shrinks as $h$ grows or as $b$ falls. With $b=0$ it is 75%, 50% and 25% for $h=1,2,3$.`,
      idea: String.raw`A norm holds because it is there. If nearly all hunt stag, stag pays; if nearly all hunt hare, a lone stag hunter goes hungry. What is best for all does not enter anyone’s choice.

Now let single people sometimes choose blindly. A norm is left only when enough blind choices come close together to carry the crowd past the tipping point. With 20 players, one revising at a time, $b=0$ and $h=3$, five are enough to leave stag, but fifteen are needed to leave hare. If the chance $e$ of a blind choice is small, the waiting times grow like $e^{-5}$ and $e^{-15}$. So as $e$ tends to 0, nearly all time is spent on hare. In this game the norm that is harder to leave is the risk-dominant one, not the better one.`,
      caption: String.raw`**A large population:** drag the gold point or use the sliders. At a hare of 2.8 a start of 60% ends on hare. Lower the hare to 2: the same start now ends on stag. Leave it there and let the lone stag hunter lose 4: back to hare. Set that pay to 0 again. **Add mistakes:** set the hare to 3 and start on stag. This crowd tips after some thousand revisions, and nobody sees it come back. Then take 50 players and 2% blind choices: now it stays on stag for the whole run, although the long-run law puts it on hare. **Count the mistakes:** go back to 20 players and 10%. Red players must err before the rest follow. Halve the chance: the longer wait grows far more than the shorter one.`,
      scope: String.raw`**Large population:** infinite, well mixed, no mistakes; the time unit is arbitrary. **Mistakes:** one random player at a time looks at all the others, takes the choice that pays better, and with chance $e$ picks blindly, stag or hare with equal chance. A tie is decided by a coin. If instead all revise at once, 15 stag hunters among 20 at $h=3$ no longer tip the crowd to stag: 16 are needed. The exponents belong to the rule of revision.

**What is proved, and for what.** Kandori, Mailath and Rob show for such 2 × 2 games, large finite populations and rare mistakes that the risk-dominant norm is selected in the long run; if both choices are equally secure, it is the better norm. We read their abstract only. Miękisz finds that with random partners, instead of play against the average of all, the long-run norm depends on the size of the population and on how often mistakes occur. So “mistakes favour the safe norm” is a theorem about one class of models, not a law of society.

**Long run is long.** With 10 players, $h=3$ and $e=0.1$, it takes about 594 revisions on average until all have gone from stag to hare, and about 77 million for the way back. The theorem says nothing about the time a society has.

The numbers come from our model, not from observed norms. Real groups talk, make promises and punish; this model leaves all that out.`,
      viz: stagViz,
    },
    {
      num: '8.8', kind: 'Theorem', name: 'Cooperation on networks: the b/c > k rule',
      deps: ['soc-8.6', 'game-5.9'], see: ['game-6.7', 'popgen-2.5', 'stoch-4.4', 'soc-8.7'], tags: ['networks', 'evolutionary games', 'fixation probability', 'weak selection'], credit: 'Ohtsuki, Hauert, Lieberman & Nowak, 2006; proof: Chen, 2013; any graph: Allen et al., 2017',
      refs: ['Ohtsuki et al. 2006, Nature 441, 502–505 (supplementary notes read; main text not read)', 'Chen 2013, Ann. Appl. Probab. 23, 637–664 (abstract and Theorem 1)', 'Allen et al. 2017, Nature 544, 227–230 (preprint, main text)', 'Gracia-Lázaro et al. 2012, PNAS 109, 12922–12926 (abstract and set-up)', 'Rand et al. 2014, PNAS (not read)'],
      links: { 'the rule': 'https://www.cs.princeton.edu/courses/archive/fall24/cos597C/bib/nature04605-appendix.pdf', 'the proof': 'https://arxiv.org/pdf/1107.1513', 'any graph': 'https://arxiv.org/pdf/1605.06530', 'people on networks': 'https://zaguan.unizar.es/record/60884/files/texto_completo.pdf?version=1' },
      statement: String.raw`$N$ people sit on a connected graph, each with exactly $k$ neighbours. A **cooperator** pays $c$ per neighbour, and each neighbour gains $b$. A defector pays nothing. **Death–birth updating:** a random person is replaced, and the neighbours compete for the place in proportion to fitness.

Put one cooperator at a random place among defectors. Without selection it takes over with chance $1/N$. If selection is **weak enough** and $N>2k$, its chance $\rho_C$ is above $1/N$ when
$$\frac bc>\frac{N-2}{N/k-2},$$
and below when the ratio is smaller. For $N\gg k$ this is the rule
$$\frac bc>k.$$
Under **imitation**, where one’s own payoff also counts, $k$ becomes $k+2$. Under **birth–death** updating, where a fit person replaces a random neighbour, cooperation is not favoured at any ratio.`,
      idea: String.raw`Types spread to neighbours, so cooperators soon sit next to cooperators. That alone does not help: they gain from each other, but they also compete with each other.

Under death–birth the rivals for an empty place are its neighbours, that is, people two steps apart. A cooperator’s nearest neighbours profit from the gift but are not rivals for that place. What counts is how often a gift comes back: a walker who takes two random steps is back home with chance $1/k$. Hence $b/k>c$. Fewer neighbours, more return.

Under birth–death the rivals are everybody, the neighbours included. The help given to a neighbour strengthens a direct rival, and the advantage is gone.`,
      caption: String.raw`**Graph and rule:** larger dots are places whose type spreads more easily without selection. The ring of 100 needs 2.04, close to $k=2$. Try the ring of 8 (3.00), then both grids: small size raises the price. On the star no ratio is enough, although the mean number of neighbours is below 2. The six stars need less than their mean degree. Now change who is replaced: imitation asks for more, and birth–death puts every graph into the red strip. **Runs on a ring:** return to death–birth with $b/c=3$. The strip shows one run; most end after a few changes, so ask for one that cooperators win. The gold dot counts many runs. Lower the strength to 0.01: the exact chance is still above 5%, but your runs can no longer show it.`,
      scope: String.raw`**What “favoured” means.** A slightly better chance than $1/N$, not that cooperators usually win. On the ring of 20 at $b/c=3$ and strength 0.01 the chance is 5.15% instead of 5%. The page calls a difference “reliably” shown when nine out of ten such experiments would find it at the usual 5% level.

**Proof.** Ohtsuki and colleagues used pair approximation, an argument for graphs without loops, and expected some discrepancy elsewhere. Chen proved both rules for all finite, connected $k$-regular graphs, to first order in the strength of selection.

**Unequal numbers of neighbours.** Allen and colleagues give the exact threshold for any graph. There the mean degree decides nothing by itself. The star’s threshold is infinite; for many large stars with joined hubs it tends to $3/2$, below the mean degree 2. On such graphs it also matters whether payoffs are added or averaged over neighbours. This page averages, as they do; on a graph with equal degrees this only rescales the strength. Fitness is $1-w+w\cdot{}$payoff, with strength $w$ and $c=1$. All thresholds are computed here from pair equations of their kind; the straight line is the first-order effect.

**People.** Gracia-Lázaro and colleagues let 1,229 people play, on a 25 × 25 lattice or on a network with very unequal degrees. Cooperation was the same in both and as in unstructured groups. The players reacted to what neighbours did, not to what they earned, which is what the model assumes. Their payoffs do not split into $b$ and $c$, so this does not test the rule itself. Rand and colleagues (2014) are reported to find that fixed networks can keep cooperation up when $b/c>k$; we have not read that paper.`,
      viz: networkViz,
    },
    {
      num: '8.12', kind: 'Paper', name: 'The Evolution of Cooperation',
      paper: { authors: 'Robert Axelrod and William D. Hamilton', year: 1981, title: 'The Evolution of Cooperation', venue: 'Science 211 (4489): 1390–1396', doi: '10.1126/science.7466396' },
      introduces: ['soc-8.6'], deps: ['game-5.5', 'game-5.8', 'soc-8.2'], see: ['game-6.1', 'game-6.4', 'soc-8.8'], tags: ['repeated games', 'evolutionary stability', 'reciprocity'], credit: 'Axelrod & Hamilton, 1981',
      refs: ['Axelrod & Hamilton 1981 (read in full, course copy)', 'Rapoport, Seale & Colman 2015, PLoS ONE 10(7), e0134128 (score table)', 'Hilbe, Nowak & Sigmund 2012, arXiv 1212.1067 (abstract and results)', 'Knight et al. 2025, arXiv 2510.15438 (abstract and results)'],
      links: { 'the paper': AXHAM, 'the score table': RAPOPORT, 'extortion strategies': EXTORT, 'second tournament rerun': REVIVING },
      statement: String.raw`The paper asks three questions about pairs who may meet again. After each move there is another with probability $w$. A move pays $T>R>P>S$, with $R>(S+T)/2$; the example is 5, 3, 1, 0.

**Robustness.** In two computer tournaments **tit for tat** had the highest score.

**Stability.** Once everybody plays tit for tat, no single newcomer with another rule earns more if and only if
$$w\ge\max\!\left(\frac{T-R}{T-P},\ \frac{T-R}{R-S}\right).$$
Here that is $\max(\tfrac12,\tfrac23)=\tfrac23$. But a population that **always defects** resists single newcomers at every $w$.

**A beginning.** A small cluster can still get in. With 5, 3, 1, 0, tit for tat earns more than the defectors around it if a share
$$p>\frac{1-w}{3-w}$$
of its meetings are with its own kind.`,
      idea: String.raw`Against tit for tat only two temptations need checking. Its memory is one move long, so every repeated situation looks the same, and a best answer can settle into always defecting or into defecting and cooperating in turn. Each gives one of the two bounds. The larger one decides.

A lone tit-for-tat player among defectors loses the first move and never makes it good. With partners of its own kind it earns 3 a move there, and at $w=0.9$ it needs them in only 4.8% of its meetings.

The reverse fails. In a population that is never first to defect and stable, everybody already earns $R$, the most that a rule can earn with its own copies. So a cluster has nothing to offer its members. “The gear wheels of social evolution have a ratchet,” the authors write.`,
      caption: String.raw`**Generations:** each rule grows in proportion to its score against the present mix. Pull the generation from 1 up. The defectors swell on the cooperators, then starve, and tit for tat overtakes them in generation 22 and has nearly everything by 25. Start with more tit for tat and the peak shrinks; start with 1% and the defectors still rule when the chart ends. Then switch to the first tournament and move on slowly: tit for tat leads at 20, is passed by 200, and is nearly gone at 3,000. **Can it be invaded?** At $w=0.6$ always defect stays out, but defecting in turn gets in. Raise $w$ to 0.67. Then lower the temptation below 4: now the other bound decides. Make always defect the established rule: nobody gets in. **A small cluster:** set $w=0.9$ and raise $p$ from 0; it turns at 4.8%. Swap the newcomers: at this $w$ no cluster of defectors succeeds.`,
      scope: String.raw`**Computed, not observed.** The tournaments and the run through generations are computer results. The biological cases in the paper, from bacteria to territory and disease, are proposals; the authors call some of them speculative.

**Which run is whose.** In the authors’ run, on the second tournament, tit for tat displaced all other rules. Those scores are not shipped here. The run on the first tournament’s table is ours: equal shares at the start, and scores rounded to whole points, so the late order rests on differences of a few points in 600. The small field is ours too: matches of 200 moves, no accidents, and always cooperate and always defect sharing equally what tit for tat leaves.

**Stable, with ties.** The bound counts a newcomer who earns the same as kept out. Always cooperate earns exactly as much as tit for tat among tit-for-tat players. It can drift in, and then defectors have somebody to exploit. So tit for tat is not evolutionarily stable in the strict sense.

**The cluster** is assumed to be so small that the others hardly ever meet it. The curve of its growth assumes that the same share $p$ of extra meetings with one’s own kind goes on for ever.

**Later work.** Hilbe, Nowak and Sigmund study “extortion” rules, which are never outscored in the long run by a single opponent. They hold their ground only in very small populations; in larger ones win-stay, lose-shift and similar rules do well. Knight and colleagues reran the second tournament: tit for tat came first again, in a field they call especially favourable to it.`,
      viz: paperViz,
    },
  ],
};
