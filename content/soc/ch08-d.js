// SOC Chapter 8, part d: Braess’s paradox in real road networks (8.9) and congestion pricing (8.10).
import { closureViz, tollViz } from './ch08d.viz.js';

export default {
  collection: 'soc',
  chapter: 8,
  items: [
    {
      num: '8.9', kind: 'Phenomenon', name: 'Braess’s paradox in real road networks',
      deps: ['game-6.11'], see: ['energy-7.8', 'game-6.12', 'soc-8.10'], tags: ['traffic', 'selfish routing', 'evidence', 'dispute'], credit: 'Braess, 1968',
      refs: ['E&K §8.2', 'Braess, Nagurney & Wakolbinger 2005, translation of Braess 1968', 'Youn, Gastner & Jeong 2008, Phys. Rev. Lett. 101, 128701 (preprint)', 'Chung, Hwang & Bae 2012, Transport Policy 21, 165–178 (abstract only)', 'Seoul city facilities corporation, history of the Cheonggyecheon', 'Noh, slides on the Cheonggyecheon restoration, p. 33', 'Knödel 1969 and Kolata 1990, for Stuttgart and New York (not read; known from later texts)'],
      links: { 'Braess, in English': 'https://homepage.rub.de/Dietrich.Braess/Paradox-BNW.pdf', 'textbook chapter': 'https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch08.pdf', 'three cities, computed': 'https://arxiv.org/pdf/0712.1598', 'Seoul: monitoring study': 'https://econpapers.repec.org/RePEc:eee:trapol:v:21:y:2012:i:c:p:165-178', 'Seoul: the city': 'https://sisul.or.kr/grobal/cheonggye/eng/WebContent/sub_history.jsp?page=ceu050203_1', 'Seoul: chart of speeds': 'https://globaldesigningcities.org/wp-content/uploads/2016/04/GDCI_Webinar-Series-1_Prof-Noh_Cheonggyecheon-Restoration-Project_Seoul.pdf' },
      statement: String.raw`**The paradox.** Where drivers pick their own quickest way and roads slow down as they fill, a new road can make every trip longer. In Braess’s network, at traffic $d$, a trip takes $T_0$ minutes without the new road and $T_1$ with it:
$$T_0=50+5.5\,d,$$
$$T_1=\begin{cases}10+21\,d & d\le\frac{40}{11}\\[2pt] \frac{1010+31d}{13} & \frac{40}{11}\le d\le\frac{80}{9}\\[2pt] 50+5.5\,d & d\ge\frac{80}{9}.\end{cases}$$
The road hurts everyone for $\frac{80}{31}<d<\frac{80}{9}$, and only there.

**In a city** one sees two signs after a closure. Assume one start and one goal, and the same roads and speeds apart from the closure. Then

- faster trips and no fewer cars **need** the paradox;
- trips no faster and no more cars **rule it out** at the new traffic;
- the other two pairs of signs prove nothing.

Seoul is the best-known case, and there the reports disagree.`,
      idea: String.raw`Two roads of the network are narrow: they take $10f$ minutes at flow $f$. Two are wide: $50+f$. The new road takes $10+f$. At $d=6$, half the cars go each way and need 83 minutes. The first car on the new road needs 70. So others follow, and both narrow roads fill up, which the old ways use too. When nobody can gain any more, all need 92. No one can repair this alone.

**Why the signs work.** At equilibrium the flows make a certain sum least: the areas under the roads’ time curves. That least sum is a convex function of traffic, and its slope is the trip time. So trip time never falls when traffic grows. Now suppose trips got faster though no fewer cars drive. With the old roads, that much traffic would have needed at least the old time. So the closed road itself did harm.

What demand did, and why, does not matter for this argument. Demand that reacts weakens the gain but does not remove it: if one minute saved brings 100 more cars an hour, closing the road takes traffic from 6 to 6.58 and time from 92 to 86.2, not 83.`,
      caption: String.raw`**Open a road:** pull the days from 0 upwards. The first users gain; then all lose. Set traffic to 2, and the road helps everyone; at 10 it stays empty. **Close a road:** the default is the paradox with demand that answers. Now let 20% of the trips vanish for other reasons: faster, with fewer cars, and the signs no longer tell. Look at what the model says beside them. Then close North–work instead, a useful road. With the 20% still gone, trips are slower and cars fewer: no paradox. **Four reports on Seoul:** choose each in turn and see in which field it lies. For the chart, compare 2002 with 2004, then with 2008.`,
      scope: String.raw`**What is missing.** No before-and-after series was found that would show the paradox in a real city.

**Seoul.** An expressway was taken down from July 2003 on. Easley and Kleinberg write that this “actually improved travel time into and out of the city”, with volume “roughly the same”. The abstract of the monitoring study says that speed declined and volume rose “immediately after the construction work”, while subway use rose and road trips fell. The city’s page compares the time before with the first five months of work, not with the time after. The chart gives speeds only, read here by eye to about 0.5 km/h; its slide does not say how they were measured. The bus system was also reorganised in July 2004.

**Stuttgart and New York** (42nd Street, one day in 1990) rest on short reports that later texts repeat. Treat both as anecdotes.

**Boston, London, New York on a computer.** Youn, Gastner and Jeong took simplified street maps with flows and delay formulas of their own choice. Selfish driving cost up to 30%, 24% and 28% more time. Closing any one of 6, 7 or 12 links would shorten the trip, each for one chosen start and goal. They call this evidence that the paradox is “more than an academic curiosity”. It is a model’s result, not a measurement.

**The test of signs** needs a settled state, the same trip timed twice, and one start and goal. In a real city trips are mixed, so even a clear pair of signs would be a strong hint, not a proof. The daily switching is our own simple rule; the end state does not depend on it. Braess gives no units; thousands of cars and minutes are our reading.`,
      viz: closureViz,
    },
    {
      num: '8.10', kind: 'Principle', name: 'Congestion pricing restores the social optimum',
      deps: ['game-6.12', 'micro-12.3'], see: ['soc-8.9', 'micro-3.1'], tags: ['traffic', 'pricing', 'externality'], credit: 'Marginal-cost tolls go back to A. C. Pigou',
      refs: ['E&K §8.3', 'Youn, Gastner & Jeong 2008, Phys. Rev. Lett. 101, 128701 (preprint)', 'Braess, Nagurney & Wakolbinger 2005, translation of Braess 1968', 'Börjesson & Kristoffersson 2017, CTS Working Paper 2017:2, Table 3', 'NBER Digest, June 2025, on New York’s congestion pricing'],
      links: { 'tolls and three cities': 'https://arxiv.org/pdf/0712.1598', 'textbook chapter': 'https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch08.pdf', 'Swedish charges, ten years on': 'https://www.transportportal.se/swopec/cts2017-2.pdf', 'New York, first months': 'https://www.nber.org/digest/202506/impact-new-york-citys-congestion-pricing-program' },
      statement: String.raw`Let road $e$ take the time $\ell_e(x)$ at flow $x$. Suppose $\ell_e$ is differentiable and never falls, and $x\,\ell_e(x)$ is convex. Traffic is fixed, all drivers value a minute equally, and each takes the way with the least time plus toll. Let $x^*$ be the flows with the least total time. Charge on each road
$$\tau_e=x^*_e\,\ell_e'(x^*_e),$$
the delay that one more car causes to all others, **taken at the best flows**. Then $x^*$ is an equilibrium. The price of anarchy, total time at that equilibrium over the least total time, is 1.

This counts time only. Time **plus toll** can be higher than before, until the money is used for the drivers.`,
      idea: String.raw`A driver sees $\ell_e(x)$. The city pays $\ell_e(x)+x\,\ell_e'(x)$, the slope of the total time $x\,\ell_e(x)$. The toll adds the missing part. At $x^*$ no small shift of cars between used ways can save time, so these slopes add up to the same sum on every used way, and to no less on the others. With the toll, that is just what drivers compare: nobody wants to change.

**Two roads.** A highway takes 60 minutes times the share $x$ of drivers on it, a bypass always 60. Without a toll all crowd onto the highway and need 60. The best is $x=\frac12$, with 45 minutes on average, and the delay caused there is worth 30 minutes. At the crowded start it is 60: charge that, and the highway is empty and nothing is saved.

**Braess’s network** at traffic 6: tolls of 33 minutes’ worth on each trip bring the time from 92 down to 83, but time and toll make 116. Only the new road really needs a price. With 13 on that road alone nobody uses it, nobody pays, and all gain 9 minutes. So the tolls of the rule are enough, but they are not the only ones, and not always the kindest.`,
      caption: String.raw`**Two roads:** raise the toll to €6, the least time; at €12 the highway is empty and all is as bad as before. Go back to €6: the drivers’ cost has not changed, for the whole gain is in the till. Hand the money back. Now let 300 drivers value a minute at €0.40: the two curves have their lowest points at different tolls. **A network:** raise the tolls to 100%: time falls to the best, cost rises. The best is reached from 49% on. Go back to 100%. Let traffic of 2 come while the tolls are still those for 6: the time is worse than with no toll. Work them out for 2 as well: the best again. Bring traffic back to 6 and let only the new road pay. **Stockholm:** the orange curve is set by 2006 alone and gives too many cars in 2011. Fit all six years, then choose private cars and fit again.`,
      scope: String.raw`**What must be known.** The rule needs the best flows, and so the demand and the time curves. A toll worked out for other traffic can be worse than none.

**Unequal value of time.** Then the least total time and the least total value lost need not have the same toll. On our two roads the priced road goes first to those who value time most. That can mean a pressing errand or simply more money, and the model does not know which. Here the others lose nothing, because the bypass never slows down; on other networks they can.

**The money.** Youn and colleagues note that, with a common delay formula, such tolls do not improve the drivers’ cost if the money is not returned.

**Real charges** are paid at a cordon or for a zone, not road by road for the delay caused. They show that a charge reduces traffic. They do not show that the optimum was reached.

**Stockholm.** The values are estimates by Börjesson and Kristoffersson, with employment, car ownership and fuel price removed by a time-series model. A trip without the charge is put at €1.95. Elasticities are ours, by their formula, and agree with theirs. The effect grew over the years, but later rises of the charge had less effect than its introduction. In this table “not exempt” includes company cars, whose drivers mostly do not pay themselves.

**New York** has charged since January 2025. An NBER study, set against five other cities, reports speeds in the zone up from 8.2 to 9.7 miles an hour and calls this 15%; the rounded speeds alone would give 18%. The digest does not explain the gap.`,
      viz: tollViz,
    },
  ],
};
