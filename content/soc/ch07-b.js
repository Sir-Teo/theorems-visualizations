// Sociology, chapter 7, part b: 7.4, 7.5 and 7.6. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { marketViz, teamsViz, wealthViz } from './ch07b.viz.js';

export default {
  collection: 'soc', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Model', name: 'Prediction markets aggregate beliefs',
      deps: ['soc-7.1'], see: ['behav-1.2', 'soc-7.2', 'soc-7.5', 'fin-5.1'], tags: ['prediction markets', 'forecasting', 'scoring rules', 'replication'], credit: 'Hayek, 1945 (prices as carriers of scattered knowledge); Hanson, 2002 (the logarithmic house); Manski, 2004 (price is not mean belief)',
      refs: ['E&K §22.2', 'E&K §22.4', 'Hayek 1945, American Economic Review 35(4), 519–530 (opening sections)', 'Hanson 2002, Logarithmic market scoring rules (pp. 1–9)', 'Wolfers & Zitzewitz 2006, FRBSF Working Paper 2006-11 (pp. 1–13)', 'Manski 2004, NBER Working Paper 10359 (abstract; bounds as given by Wolfers & Zitzewitz)', 'Berg, Nelson & Rietz 2008, Int. J. Forecasting (abstract)', 'Erikson & Wlezien 2008, Public Opinion Quarterly 72 (abstract)', 'Dreber et al. 2015, PNAS', 'Gordon et al. 2021, PLoS ONE 16(4), e0248780'],
      links: { 'horse races and beliefs': 'https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch22.pdf', 'scattered knowledge': 'https://fee.org/articles/the-use-of-knowledge-in-society/', 'the logarithmic house': 'https://mason.gmu.edu/~rhanson/mktscore.pdf', 'price and mean belief': 'https://www.frbsf.org/papers/2006/wp06-11bk.pdf', 'the objection': 'https://www.nber.org/papers/w10359', 'markets and polls': 'https://iemweb.biz.uiowa.edu/about-iem/research/prediction-market-accuracy-in-the-long-run/', 'discounted polls': 'https://doi.org/10.1093/poq/nfn010', 'psychology replications': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4687569/', 'four projects': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8046229/' },
      statement: String.raw`A share pays 1 if an event happens and nothing if not. Its price $p$ looks like a probability. Whose?

Trader $i$ has wealth $w_i$, gives the event the probability $q_i$, takes the price as given and has logarithmic utility. They want
$$w_i\,\frac{q_i-p}{p\,(1-p)}$$
shares (if negative, they sell). The market clears when these add up to zero:
$$p=\frac{\sum_i w_i\,q_i}{\sum_i w_i}.$$
So the price is the **money-weighted mean belief**. It is the plain mean only if wealth has nothing to do with belief. With another attitude to risk it is in general neither.

A house can also stand ready to trade at any time. After selling $s$ more yes- than no-shares it quotes
$$p=\frac{1}{1+e^{-s/b}},$$
where $b$ sets the depth of the market.`,
      idea: String.raw`Hayek wrote in 1945 that useful knowledge lies scattered over many people, and that no single mind has it all. A price can collect it: whoever thinks a share too cheap buys, and the buying moves the price.

How far one trader moves it depends on money and on courage. Logarithmic traders buy in proportion to $q_i-p$, so their pushes balance exactly at the weighted mean. Traders without fear of risk stake everything on their side. Then only the side counts, not how sure they are, and the price can lie well away from the mean.

With the house, each trader gains most, by their own belief, if they stop where the price equals that belief. The house pays for this honesty: from a price of one half it can lose at most $b\ln2$.`,
      caption: String.raw`**Make a trade:** push the price and watch the hump on the right: its top is always at your own belief. Let ten visitors trade, then ten more. The price follows the money that came last. A deep market moves less but can cost the house more. **Clear a market:** with logarithmic traders the price stays on the mean for every crowd. Give the rich other beliefs and it leaves; it now follows the money. Then change the attitude to risk, and move the middle trader from 20% to 50%: a balanced crowd hides the difference. **Check the record:** did the markets beat the survey? Multiply the findings to see how many a clear answer would need. Then the polls: give the market no knowledge of its own, and it still beats the raw poll.`,
      scope: String.raw`The equality needs price takers with logarithmic utility and no other stake in the event. For risk-neutral traders with fixed purses, the price allows a whole range of mean beliefs, from $p^2$ to $2p-p^2$ (Manski). Wolfers and Zitzewitz reply that for other attitudes the gap is usually small, above all between 20% and 80%. The traders and visitors here are made up; "bold" and "cautious" mean a constant relative risk aversion of 0.5 and 5.

**Replications.** Counts are from Gordon and colleagues (2021, CC BY); totals are added up here from the parts (75 right calls; their table prints 76). Markets were right 75 times in 103, the survey 68: p = 0.29, no clear difference. The test treats the two as separate samples. On average the prices were too high: 63% expected, 49% came true. Yet the average miss of the market, 0.384, was clearly smaller than that of the survey, 0.423. A failed replication does not prove the first study false.

**Polls.** For US presidential elections from 1988 to 2004, the Iowa market was closer to the result than the poll in 74% of 964 comparisons (Berg, Nelson and Rietz). Erikson and Wlezien object that a poll reads present opinion and is no forecast. They hold that poll leads must first be discounted, and find that such poll-based forecasts then outperform the market prices over the same elections. The race here is invented to show the argument, with results spread by 4 points and polls by 1.6. It assumes that swings of opinion die out before the election and say nothing about the result. That is what makes strong discounting pay. If opinion instead wandered freely up to election day, with the same spread of results, the discounted poll would be closer in only about 54 to 56% of races, at any distance (computed here). The race does not decide who is right.`,
      viz: marketViz,
    },
    {
      num: '7.5', kind: 'Theorem', name: 'Markets reward accuracy: wealth dynamics',
      deps: ['soc-7.4', 'info-2.1'], see: ['stat-10.1', 'game-3.7', 'algo-12.23', 'game-6.4', 'fin-5.1'], tags: ['Kelly betting', 'Bayes’ rule', 'market selection', 'relative entropy'], credit: 'Kelly, 1956 (the betting rule); Blume & Easley, 1992 (wealth and accuracy); Beygelzimer, Langford & Pennock, 2012 (the bound)',
      refs: ['E&K §22.10', 'Beygelzimer, Langford & Pennock 2012, Learning performance of prediction markets with Kelly bettors, arXiv 1201.6655', 'Kelly 1956, Bell System Technical Journal 35, 917–926 (pp. 917–920)', 'Blume & Easley 2001, Cowles Discussion Paper 1319 (abstract and introduction; later Econometrica 2006)'],
      links: { 'wealth dynamics': 'https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch22.pdf', 'market as learner': 'https://arxiv.org/pdf/1201.6655', 'the betting rule': 'https://www.princeton.edu/~wbialek/rome/refs/kelly_56.pdf', 'when selection fails': 'https://cowles.yale.edu/sites/default/files/2022-08/d1319.pdf' },
      statement: String.raw`Horses A and B race again and again. A wins with the same chance $a$ each time, independently. Bettor $i$ always believes $a_i$ and splits all their wealth in that proportion between A and B. If $w_i$ is their share of all money, the price of A is
$$p=\sum_i w_i\,a_i,$$
and after a race the shares become
$$\begin{aligned}&w_i\,\frac{a_i}{p}&&\text{if A wins},\\[4pt]&w_i\,\frac{1-a_i}{1-p}&&\text{if B wins}.\end{aligned}$$
This is **Bayes’ rule**, with wealth in place of probability. Measure error by relative entropy,
$$\begin{aligned}D_i={}&a\ln\frac{a}{a_i}\\&+(1-a)\ln\frac{1-a}{1-a_i}.\end{aligned}$$
If one bettor has the smallest $D_i$, their share tends to 1 and the price to $a_i$, with probability one. That bettor need not be right, only **least wrong**.`,
      idea: String.raw`In every race the ratio of two fortunes is multiplied by $a_i/a_j$ or by $(1-a_i)/(1-a_j)$. The price cancels. So the logarithm of the ratio is a sum of independent steps, and the law of large numbers gives its slope: $D_j-D_i$ per race. The smaller error wins, however small the lead, but a small lead needs a long time. If the truth is 60%, beliefs of 55% and 70% differ by only 0.0175 per race, and a lead of 100 to 1 takes about 263 races on average.

Unlike the crowd of 7.1, this market does not win by averaging. In the long run it is as good as its best member.

Another bound needs no luck and no fixed chance. For **any** sequence of races, the market’s total log loss exceeds that of bettor $i$ by at most $\ln(1/w_i)$, with $w_i$ their first share.`,
      caption: String.raw`**A hundred bettors:** pull the races from 0 upwards. The money gathers into a narrow band, and the bars follow the curve of Bayes’ rule. Then swap the chances after race 200: the band is in the wrong place and moves slowly, yet the extra surprise stays below its limit. **Two rivals:** at 100 races the wrong one often leads; lengthen the season. Put Blue on 50 and Orange on 70, equally far from 60 in points: Blue wins, because relative entropy is not ordinary distance. Try two beliefs far from the truth. **Let the winner spend:** Blue now knows the true chance but uses up part of the money after each race. Drag the gold point over the border: the one who is wrong takes all, and the price settles on a false belief.`,
      scope: String.raw`Assumed: fixed beliefs, all wealth bet every time, no fees, nobody large enough to steer the price, and a chance that never changes. Bettors who learn from prices or save at different rates change the result. If several are equally close, none of them need win.

**The two kinds of long run.** Averages hide wide luck: in single seasons the time to a lead of 100 to 1 varies greatly. The share of seasons shown in the text is exact; the thirty lines are random samples.

**How general is it?** Blume and Easley show that in complete markets, where every risk can be traded, survival depends on beliefs and on patience, not on courage. In incomplete markets the selection can fail. De Long and colleagues argued in 1990 and 1991 that overconfident traders can come to dominate; they set the prices from outside (both points as Blume and Easley report them). "Patience" appears here as the share spent after each race: Blue loses once this costs more than Orange’s error.

**Betting less.** Someone who stakes only part of their wealth acts like a full bettor whose belief is pulled towards the price (Beygelzimer and colleagues). Such a market forgets old races faster.

Everything shown is computed from the model; no real market is tested here.`,
      viz: wealthViz,
    },
    {
      num: '7.6', kind: 'Hypothesis', name: '“Diversity trumps ability” (Hong–Page, contested)',
      deps: ['soc-7.2'], see: ['opt-1.8', 'soc-7.1', 'polsci-5.4'], tags: ['collective problem solving', 'diversity', 'agent models', 'dispute'], credit: 'Hong & Page, 2004',
      refs: ['Hong & Page 2004, PNAS 101, 16385–16389 (all but the concluding remarks)', 'Thompson 2014, AMS Notices 61(9) (not read; as reported by Singer and Romaniega)', 'Kuehn 2017, Critical Review 29(1), 72–87 (abstract)', 'Singer 2019, Philosophy of Science 86(1) (abstract)', 'Grim et al. 2019, Philosophy of Science 86(1) (abstract)', 'Romaniega 2025, arXiv 2307.04709v3 (preprint, in parts)', 'Does Diversity Trump Ability? Politische Vierteljahresschrift 2024 (introduction to a debate)'],
      links: { 'the paper': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC528939/', 'theorem criticised': 'https://arxiv.org/pdf/2307.04709v3', 'theorem defended': 'https://doi.org/10.1080/08913811.2017.1288455', 'diversity defended': 'https://www.cambridge.org/core/journals/philosophy-of-science/article/diversity-not-randomness-trumps-ability/04E08F6F5E994F2F48347BFF6DAF662E', 'other landscapes': 'https://www.cambridge.org/core/journals/philosophy-of-science/article/diversity-ability-and-expertise-in-epistemic-communities/E679089194FE0FB848F597F3CD1F8A70', 'the debate': 'https://link.springer.com/article/10.1007/s11615-024-00550-1' },
      statement: String.raw`Three things share this name.

**The simulation.** 2,000 points on a circle have random heights. An agent knows three step sizes from 1 to 12, in a fixed order, and jumps whenever a step leads higher. Of all 1,320 agents, take the ten with the best scores, and ten at random. Each team works in relay until nobody can improve. In Hong and Page’s runs the random team reached 94.53 on average, the best team 92.56.

**The theorem, as printed.** There are finitely many states, with values $V$ and one top $x^*$. An agent $\phi$ sends each state $x$ to the state $\phi(x)$ where they stop, and there they stay. Every start and every agent has a positive chance of being drawn. Suppose no agent is worse off by moving, none always finds $x^*$, one agent alone is the best, and
$$\text{for each }x\ne x^*\text{ some }\phi(x)\ne x.$$
The claim: almost surely, there are sizes at which a team drawn at random beats an equally large team of the best from a larger pool. As printed, this **can fail when two states are equally good**. It holds if all values differ, or if below the top somebody can always gain.

**The social reading,** that mixed groups of people beat experts, follows from neither.`,
      idea: String.raw`A team is stuck only where **all** its members are stuck. In the simulation the ten best agents are nearly copies: about five sets of step sizes, each in several orders. (5, 6, 9) and (9, 5, 6) have different places but the same steps, so they get stuck at the same points. Ask for ten different sets and, over 100 landscapes, the lead of the random team falls from 2.0 to 0.5 points.

The theorem works by an extreme form of the same thing. Agents may be drawn repeatedly, so the "best team" ends up as copies of one agent, and copies add nothing. A large random team almost surely contains every kind of agent. If somebody can always gain, it climbs to the top.

The printed condition only asks that somebody **moves**. If two states are equally good, agents can move between them for ever. That is the counterexample.`,
      caption: String.raw`**The simulation:** compare the two grids: how many different rows has the blue team? Move the start until blue stops lower than orange, then until it stops higher. Now test the critics’ points one at a time: smoother ground, ten different step sets, experts chosen elsewhere. Only the first turns the result round, and by little. **The theorem:** start in b and follow the gold way. Take agents out until the team gets stuck. Draw more agents. Then choose the tie: every printed condition holds, and no team size helps. **Who is an expert?** On rough ground the best agents of one landscape are ordinary on the next. At smoothness 2 or more the cloud becomes a line. Look at the rings too: on rough ground the random agents are almost as good alone as the best.`,
      scope: String.raw`**Simulation.** The paper’s averages are reproduced here (92.6 and 94.6 over 100 landscapes). Its diversity of 71% for the best team is not: counted in the same way, about 85% comes out. The random team is not weak: on this rough ground all agents score about 84 to 86 alone. The smoothing is our own recipe: random heights at random distances, joined by straight lines. The order is a tie near smoothness 4 and turns round from 5, by about half a point. With another recipe, a moving average, the random team stayed ahead. Grim and colleagues also find the result sensitive to the landscape, and warn against broad readings.

**Theorem.** Thompson (2014) found the counterexample with the tie; it is shown as Romaniega reprints it. Romaniega calls the theorem as printed false, and close to trivial once repaired, by asking for different values or for a real gain. They also show that one best agent does not follow from different values, as Hong and Page say. Kuehn (2017) holds that Thompson’s mathematical objections are "incorrect, misleading, or irrelevant", and, as Romaniega quotes the paper, that a rule for ties is enough. Romaniega answers that such a rule still never leads from b or c to the top. The flaw concerns the theorem, not the simulation.

**What does the work?** Thompson credited random choice, not diversity, as Singer reports. Singer (2019) defends diversity, but asks for a better definition of it.

**People.** "Ability" here means doing well on one problem, and "diversity" means different search steps. The paper itself keeps this apart from differences of identity. A model without people cannot show how real groups perform.`,
      viz: teamsViz,
    },
  ],
};
