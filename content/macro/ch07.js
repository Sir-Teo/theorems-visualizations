// Macroeconomics, chapter 7: The short run. Lessons 7.1–7.4. Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js.
import { consumptionViz, crossViz, multiplierViz, stickyViz } from './ch07.viz.js';

const NS = 'https://business.columbia.edu/sites/default/files-efs/pubfiles/3556/fivefacts.pdf', BK = 'https://users.nber.org/~confer/2002/efg02/klenow.pdf', ECB = 'https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2669~fdad2e01e6.en.pdf', REVIEW = 'https://eml.berkeley.edu/~enakamura/papers/psurvey.pdf', SURVEY = 'https://www.federalreserve.gov/Events/conferences/kdme2009/pdfs/Klenow%20and%20Malin%20HME%20Chapter%20(Sep%2017,%202009).pdf';
const GT = 'https://gutenberg.net.au/ebooks03/0300071h/printall.html', GT10 = 'https://www.marxists.org/reference/subject/economics/keynes/general-theory/ch10.htm', HAAVELMO = 'https://cowles.yale.edu/sites/default/files/2022-09/m14-all.pdf';

export default {
  collection: 'macro', chapter: 7, title: 'The short run: the Keynesian cross and IS–LM',
  summary: String.raw`Many prices change only now and then, so for a time a change of spending can move output instead of prices. If firms sell whatever is asked at a fixed price, output settles where planned spending equals output, and nothing in that rule puts it at full employment. One extra purchase then raises income by more than itself. Adding interest and money gives IS–LM. The chapter tests each step against data and names the assumptions that carry it.`,
  items: [
    {
      num: '7.1', kind: 'Concept', name: 'Sticky prices and the short run',
      deps: ['macro-5.5'], see: ['macro-5.3', 'macro-1.7'], tags: ['sticky prices', 'price setting', 'short run', 'money'],
      refs: ['Mankiw ch. 11 (syllabus guide; not read for this page)', 'Nakamura & Steinsson 2008, Quarterly Journal of Economics 123, 1415 (Tables I and II)', 'Bils & Klenow 2002, conference version of “Some Evidence on the Importance of Sticky Prices” (Table 1)', 'Gautier et al. 2022, ECB Working Paper 2669', 'Nakamura & Steinsson 2013, Annual Review of Economics 5, 133', 'Klenow & Malin 2009, draft of a handbook chapter', 'Bils, Klenow & Kryvtsov 2003, Minneapolis Fed Quarterly Review 27 (1)', 'Cecchetti 1986 on magazines (not read; known from Bils & Klenow and from Klenow & Malin)'],
      links: { 'five facts about prices': NS, 'ten goods': BK, 'euro area': ECB, 'review of the debate': REVIEW, 'surveys of firms': SURVEY, 'a test that failed': 'https://www.minneapolisfed.org/research/qr/qr2711.pdf' },
      statement: String.raw`A price is **sticky** if it stays put while the conditions behind it change. Suppose a share $f$ of prices changes in each month, with the same chance for every price in every month. Then after $t$ months
$$(1-f)^t$$
of them are unchanged. If the changes can come at any moment of the month, at a steady rate, a price lasts on average
$$d=\frac{-1}{\ln(1-f)}\ \text{months}.$$
Let the money spent rise once from 1 to $G$. While the average price has risen only to $P(t)$, the amount asked for is $G/P(t)$ times the old one. **If firms sell all that is asked at their posted prices**, output rises by that factor. As prices catch up, the effect on output fades. This is a result of the model. With flexible prices only prices move (macro-5.5).`,
      idea: String.raw`Think of a hundred price tags. More money is spent, but on the first day every tag still shows the old price. The same prices and more spending mean more goods asked for. Each month some firms print a new tag. When all have done so, everything costs more and the old amount is sold again.

Two things carry this result. Prices must take time, and firms must be willing to sell more at the old price. Take away either one and output does not rise.

**How long is “some time”?** Published answers differ because they count different things. A shop’s sale changes a price twice, there and back. A new model on the shelf may count as a new price or not. And the average product is not the middle product: petrol changes nearly every month and pulls the average up.

The groups also matter one by one. Quick prices are soon done, and then the slow ones are left. That is why output with eleven different groups fades more slowly than with one common chance equal to their average.`,
      caption: String.raw`**How long prices last:** move through the rows, or tap one, and read how many prices are unchanged after a year. Then count temporary sales and look at clothing: 27 months become less than 3. Change to the ten goods and compare men’s haircuts with tomatoes. **Which number?** All eight bars come from one paper and one period. Turn sales on and off, then go from the middle product to the average. **More money:** let time run and watch tags and output together. Set the chance to 100%: after one month output is back. Return to about 9%. Now let firms sell only the usual amount, and output does not rise at all. Let them sell all that is asked again, take the 11 groups, and compare output with the dashed purple line, where all have the average chance. Last, raise the weight that firms give to the average price: the tags change as often as before, yet prices move more slowly. A fall of money is worth a try, too.`,
      scope: String.raw`**What was measured.** The frequencies are published US consumer prices without housing, and euro-area prices without energy, so none of them covers a whole economy. The eleven groups are medians within each group, for identical items. The ten goods are a small part of about 350 categories, and there replaced products count as changes. The months are ours, from one formula for all. It lets a price change at any moment. With only one chance a month the average is $1/f$, which is longer by half a month or slightly more. Bils and Klenow print $1/f$, so their table shows 41 months for haircuts as we do, but 1.4 for tomatoes where we find 0.8. Our simulation of more money also uses one chance a month.

**What is assumed.** The same chance every month: for regular US prices the measured chance falls a little in the first months, is then mostly flat, and in some sectors jumps after twelve months. Money changes once, all of it is spent at a constant pace, and firms do not look ahead. In reality prices would also move for other reasons.

**What is disputed.** In the 1990s and early 2000s, researchers who built New Keynesian models took about one change a year as normal, by the account of Nakamura and Steinsson. Bils and Klenow found much quicker changes; Nakamura and Steinsson removed the sales and found long lives again. Frequent changes also do not settle how fast the average price moves. In the model of Golosov and Lucas the prices furthest from their target change first, so money has little effect on output. Midrigan, Carvalho, and Nakamura and Steinsson give reasons why the average may still move slowly: sales, firms with many products, unequal groups, firms that watch each other. Our weight on the average price is a crude form of the last one.

Bils, Klenow and Kryvtsov also tested the simple story: after shifts of monetary policy, quick and slow prices moved **against** its prediction. That rejects the story and their measure of the shifts taken together; it does not say which of the two is wrong.

Asked for reasons, firms rank the plain cost of printing new prices low, and agreements with customers high; how far such interviews can be trusted is debated too. Cecchetti’s 38 American magazines had, on average, last changed their price 1.8 to 14 years before, depending on the period between 1953 and 1979. Cecchetti chose magazines, Bils and Klenow report, as a good with more than typical stickiness.`,
      viz: stickyViz,
    },
    {
      num: '7.2', kind: 'Model', name: 'The Keynesian consumption function',
      deps: ['macro-1.4'], see: ['macro-2.9', 'macro-2.10', 'macro-2.13', 'causal-1.6'], tags: ['consumption', 'saving', 'marginal propensity to consume', 'Kuznets'], credit: 'John Maynard Keynes, 1936',
      refs: ['Mankiw chs 12 and 20 (syllabus guide; not read for this page)', 'Keynes 1936, The General Theory, ch. 8', 'National Resources Committee 1939, Consumer Expenditures in the United States, Table 1', 'US Bureau of Labor Statistics, Consumer Expenditure Surveys 2023, Table 1101', 'US Bureau of the Census 1975, Historical Statistics of the United States, p. 231 (Kuznets)', 'US Bureau of Economic Analysis, series A067RX1A020NBEA and PCECCA, through FRED', 'Modigliani 1985, Nobel lecture', 'Haavelmo 1947, reprinted in Cowles Monograph 14, ch. IV', 'Orchard, Ramey & Wieland 2022, conference version', 'Friedman 1957, Kuznets 1946 and Brady & Friedman 1947 (not read; known from Modigliani)'],
      links: { 'Keynes, ch. 8': GT, 'families 1935–36': 'https://archive.org/download/consumerexpendit1939unitrich/consumerexpendit1939unitrich_djvu.txt', 'families 2023': 'https://www.bls.gov/cex/tables/calendar-year/mean-item-share-average-standard-error/cu-income-quintiles-before-taxes-2023.xlsx', 'Kuznets’s averages': 'https://www2.census.gov/library/publications/1975/compendia/hist_stats_colonial-1970/hist_stats_colonial-1970p1-chF.pdf', 'income by year': 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=A067RX1A020NBEA', 'consumption by year': 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=PCECCA', 'Modigliani’s account': 'https://www.nobelprize.org/uploads/2018/06/modigliani-lecture.pdf', 'measuring the slope': HAAVELMO, 'tax rebates': 'https://www.aeaweb.org/articles?id=10.1257/aer.96.5.1589', 'rebates, a critique': 'https://conference.nber.org/conf_papers/f171815/f171815.pdf' },
      statement: String.raw`Let $Y_d$ be income after taxes and $C$ consumption. Keynes’s “fundamental psychological law” says that consumption rises with income, but by less:
$$0<\frac{dC}{dY_d}<1.$$
This slope is the **marginal propensity to consume**. Keynes held it “as a rule and on the average”, above all over short periods. Keynes also expected, again only as a rule, that a growing real income leaves a larger **share** saved.
Later textbooks draw a straight line,
$$C=a+c\,Y_d,$$
with $a>0$ and $0<c<1$. On such a line the consumed share $C/Y_d=c+a/Y_d$ falls as income rises. The size of $c$ depends on what is compared: families in one year, one year with the next, or averages over decades.`,
      idea: String.raw`Compare rich and poor families of one year: the line is flat, with a slope near 0.7. Compare five-year averages of the whole nation from 1869 to 1931: product grew tenfold, yet 84 to 92% of it was always consumed, and the slope is near 0.9.

Both can be true. The usual reading today is this: in any one year some families have had a bad year and live on savings or credit, and others an unusually good one. If they spend by what they normally earn, the points spread sideways and the line through them looks flat (macro-2.9). When the whole nation grows richer, normal income itself rises, and spending follows.

By Modigliani’s account, Kuznets found the steady share, and Dorothy Brady and Rose Friedman showed that the line for families moves up as average income grows. Unpublished work by Margaret Reid then inspired both the permanent-income and the life-cycle theory.

The steady share speaks against carrying the family line through sixty years. The law $0<dC/dY_d<1$ is not affected: all five slopes compared in the last view obey it.`,
      caption: String.raw`**Rich and poor families:** change how many income levels the line may use, and see whether it predicts the next one. The families of 1935–36 bend away from every straight line. Then try 2023. **Year after year:** changes from 1947 to 2019 give a slope of 0.69, levels 0.92. Go back to the changes, move the last year to 2025 and put the pandemic years back into the line: three years pull the slope from 0.58 down to 0.23. The levels hardly notice them. In 2020 income rose through transfers while much spending was impossible. **Over sixty years:** start with 0.70, the slope of the families of 1935–36, and compare the share it predicts with the green dots. Then find the slope that fits, and try other starts.`,
      scope: String.raw`**These slopes describe, they do not show an effect.** Income and consumption also move each other. Haavelmo made this precise: for 1922–41 the plain line gives 0.732, their estimate that allows for it 0.672. With another choice of what counts as given, for 1929–41, the two nearly agree (0.723 and 0.712). In levels, both series simply grow, so a good fit proves little.

**Experiments with real payments** ask the causal question, and the answers differ by goods and by time span. For the US tax rebates of 2001, Johnson, Parker and Souleles found 20 to 40% spent on nondurable goods in the first three months. For the payments of 2008, Orchard, Ramey and Wieland argue that estimates near one half are too high and prefer 0.3 (version of 2022).

**The data measure different things.** The families of 1935–36 are families of two or more; gifts and personal taxes are not in consumption. In 2023 households are ranked by income before taxes but drawn at income after taxes, and spending includes pension contributions. Kuznets’s income is net national product, not disposable income; the first two periods overlap; “goods to consumers” includes an estimate for public services. The share creeps up from about 0.85 to 0.89, with 0.92 in 1927–31, when the slump began; in that last step consumption rose by more than product. Lines count each level, year or period once.

The lowest incomes spend more than they earn partly because of a bad year, savings, credit and income left out of the answers. The war years 1942–45, with rationing, the return in 1946, and 2020–22 are marked in red. National figures: BEA through FRED, in chained dollars, read in December 2026; they are revised from time to time.`,
      viz: consumptionViz,
    },
    {
      num: '7.3', kind: 'Model', name: 'The Keynesian cross',
      deps: ['macro-7.2'], see: ['macro-7.1', 'macro-1.5', 'macro-2.7'], tags: ['planned spending', 'inventories', 'equilibrium', 'stability'],
      refs: ['Mankiw ch. 12 (syllabus guide; not read for this page)', 'CORE Macro U3 (syllabus guide; not read for this page)', 'Keynes 1936, The General Theory', 'Bischi 2024, Decisions in Economics and Finance (on models of this kind)', 'Metzler 1941 on inventories (not read; known from Bischi)'],
      links: { 'The General Theory': GT, 'later models with stocks': 'https://link.springer.com/article/10.1007/s10203-024-00462-0' },
      statement: String.raw`Prices, the interest rate, taxes $T$, planned investment $I$ and public purchases $G$ are given, and the economy is closed. Households plan to spend $C_0+c\,(Y-T)$ with $0<c<1$. **Planned spending** is
$$E=C_0+c\,(Y-T)+I+G.$$
Output is in balance when all that is made is bought as planned, $Y=E$:
$$Y^*=\frac{C_0-cT+I+G}{1-c}.$$
Away from it, $Y-E$ goes into stocks unplanned. If firms change output in each step by $\varphi$ times the missing amount $E-Y$, then
$$\begin{aligned}&Y_{k+1}-Y^*\\&=\bigl[1-\varphi(1-c)\bigr](Y_k-Y^*).\end{aligned}$$
So by this formula output settles at $Y^*$ from every other start **if and only if** $0<\varphi(1-c)<2$. (From a start far above $Y^*$ a jump can lead below zero; there the rule has no meaning.) Nothing here says that $Y^*$ employs everyone.`,
      idea: String.raw`When more is bought than made, shelves empty. Firms notice and make more. That creates income, and part of it is spent, so the target moves away, but by less than output does, because $c<1$. The gap closes.

**The stocks carry the signal.** In the accounts output always equals spending, because goods left in the store count as investment by the firm that holds them. The balance is something else: spending as *planned*. It holds only when no stock changes against the plan.

**Too much zeal does harm.** With $\varphi=1$ firms make just what was bought last time and the staircase walks to the crossing. If they answer a gap with many times its size, they jump past the balance. The formula comes from one subtraction: $E-Y=(1-c)(Y^*-Y)$.

**The 45° line** only marks the points where spending equals output. It knows nothing about how many people want work.`,
      caption: String.raw`**Step by step:** take steps and follow gap, stocks and output. Start above 1,350, too: now stocks pile up. Then change $c$ or $I$, which move the balance. **Too fast?** Put the start back to 500 and tap the map or move $\varphi$. With $c=0.75$, $\varphi=4$ hits the balance at once, 8 swings for ever, and 8.1 runs away. From a start of 3,000 the jump at $\varphi=8$ would end below zero. **Enough work?** The purple line is what everyone together could make, a number we chose. Find the investment that would employ everyone. Then go beyond it.`,
      scope: String.raw`This is a textbook construction. Keynes used no such diagram in the passages read here. $C_0=100$, $T=150$, $G=200$ and all slider ranges are our own numbers, not an estimate for any country.

**The rule of adjustment is chosen by us.** Output moves, by a fixed multiple of the unplanned change of stocks; firms do not foresee, hold enough stock to sell from, and do not try to refill it. A value of $\varphi$ above 1 means that they change output by more than the whole gap. If firms also want to bring their stocks back to a normal size, output can swing even at moderate $c$; Metzler studied that in 1941 (known here only from a later review). The stability condition is our own short derivation.

In the staircase, a blue line goes from output up or down to planned spending, then to the next output on the 45° line. It is level only for $\varphi=1$. The drawing stops when output would pass below zero or above three times the larger of start and balance.

**Beyond full employment** the fixed prices of the model are no longer believable. And with free prices or a central bank that changes the interest rate, output below that line need not stay there; how fast such forces work is one of the main disputes between schools. The model assumes them away. It does not show that they are weak.`,
      viz: crossViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'The government-purchases multiplier 1/(1 − MPC)',
      deps: ['macro-7.3', 'pma-3.26'], see: ['macro-5.2', 'macro-7.1'], tags: ['multiplier', 'public spending', 'geometric series', 'imports'], credit: 'R. F. Kahn, 1931 (for employment); John Maynard Keynes, 1936 (for income)',
      refs: ['Mankiw ch. 12 (syllabus guide; not read for this page)', 'CORE Macro U3 (syllabus guide; not read for this page)', 'Keynes 1936, The General Theory, ch. 10', 'Gelting 1941, Nationaløkonomisk Tidsskrift 49, 293', 'Kahn 1931, Economic Journal 41 (not read; known from Keynes and Gelting)'],
      links: { 'Keynes, ch. 10': GT10, 'the leaks add up (Danish)': 'https://tidsskrift.dk/nationaloekonomisktidsskrift/da/article/download/60106/83512' },
      statement: String.raw`In the model of macro-7.3, with prices, interest rate, investment and lump-sum taxes fixed, idle workers and machines, and $0\le c<1$, let public purchases rise **for good** by $\Delta G$ per period. Income then rises by
$$\begin{aligned}\Delta Y&=\Delta G\,(1+c+c^2+\cdots)\\&=\frac{\Delta G}{1-c}.\end{aligned}$$
After $n$ rounds the part $c^n$ of this is still missing. If the state buys **once**, income goes back to its old level, and only the *sum* of all the rises is $\Delta G/(1-c)$.
If a share $t$ of extra income is taxed and a share $m$ of it goes to imports, the multiplier is
$$\frac{1}{1-c\,(1-t)+m}.$$`,
      idea: String.raw`The state pays 100 for a road. That is income for those who build it. They spend $100c$; this is income for others, who spend $100c^2$; and so on. A geometric series (pma-3.26) adds the rounds up. Without a series: income must rise until the new saving equals the new purchase, $(1-c)\,\Delta Y=\Delta G$.

What stops the rounds is what **leaks out**: saving, taxes and imports. In the end the leaks together are exactly as large as the first outlay. Gelting wrote this down in 1941, with the savings on support for the unemployed counted as a gain of the state. The larger the leak in each round, the sooner the money is gone and the smaller the multiplier.

Keynes credits the idea to R. F. Kahn. **Kahn counted jobs, Keynes income.** The two agree when each worker makes the same value in every trade concerned. This is not the bank multiplier of macro-5.2, where the same reserves carry several deposits.`,
      caption: String.raw`**Round by round:** let the periods run, then buy only once. Now set $c$ to 1: with nothing leaking out there is no limit. **Where it leaks away:** each bar is one round, and its blue part is the next bar. Set taxes and imports to 0, then bring them back one at a time: with $c=0.8$ the multiplier is 5, then 2.5 with $t=0.25$, then 2 with $m=0.1$. **Money or jobs?** Here a worker on the public works makes 150 thousand a year and one elsewhere 100, so the works need fewer people for each unit of money, and the two multipliers part. Set both to 100 and they agree. Then lower the number of people looking for work until the model has nobody left to hire.`,
      scope: String.raw`**This is a statement about a model, not an estimate.** Estimates, which differ widely, belong to macro-7.13. One round per period is our choice; Keynes’s formula has no fixed time in it. The first outlay is taken to be spent at home. Taxes on extra income count here only as a leak; what the state does with them is a further step.

**Keynes listed what can shrink it.** Paying for the works may raise the interest rate and hold back private investment, unless the monetary authority prevents it; confidence may suffer; part of the demand goes abroad. Keynes thought that a typical modern community, without foreign trade and with support for the unemployed paid by other consumers, would spend “not much less than 80 per cent” of extra income. That gives a multiplier of nearly 5. With imports at 20% of consumption, and support out of loans at up to half of normal consumption, it might fall to “2 or 3”. From Kuznets’s figures Keynes read about 2.5 for the United States, and called the figures “very precarious”.

**Without idle resources** the formula fails: then more public purchases must push out something else or raise prices. People looking for work also cannot always do the jobs on offer; the dots ignore that. The outlay of 100 million a year and the output per worker are our numbers. Jobs are those needed once all the rounds are through. Kahn’s article was not read; what is said of it comes from Keynes and Gelting.`,
      viz: multiplierViz,
    },
  ],
};
