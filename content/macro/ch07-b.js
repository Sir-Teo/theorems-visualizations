// Macroeconomics 7.5–7.8 and 7.11: taxes and the balanced budget, thrift, the IS curve, the LM curve, multiplier and accelerator.
import { budgetViz, thriftViz, isViz, lmViz, acceleratorViz } from './ch07b.viz.js';

const GELTING = 'https://tidsskrift.dk/nationaloekonomisktidsskrift/da/article/download/60106/83512';
const RASMUSSEN = 'https://tidsskrift.dk/nationaloekonomisktidsskrift/da/article/download/63916/91130';
const KEYNES = 'https://gutenberg.net.au/ebooks03/0300071h/printall.html';
const MANDEVILLE = 'https://www.gutenberg.org/cache/epub/57260/pg57260.txt';
const EGGERTSSON = 'https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr433.pdf';
const ROMER = 'https://eml.berkeley.edu//~dromer/papers/JEP_Spring00.pdf';
const BANK = 'https://www.bankofengland.co.uk/-/media/boe/files/quarterly-bulletin/2014/money-creation-in-the-modern-economy.pdf';
const BISCHI = 'https://link.springer.com/article/10.1007/s10203-024-00462-0';
const LECTURE = 'https://www.nobelprize.org/uploads/2018/06/samuelson-lecture.pdf';

export default {
  collection: 'macro', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Tax and balanced-budget multipliers',
      deps: ['macro-7.4'], see: ['macro-1.4', 'macro-2.3'], tags: ['taxes', 'balanced budget', 'multiplier'], credit: 'Gelting, 1941, first in print; Haavelmo, 1945, independently',
      refs: ['Mankiw ch. 12 (syllabus guide; not read for this page)', 'Gelting 1941, Nationaløkonomisk Tidsskrift 49, 293–299 (in Danish)', 'Rasmussen 1992, Nationaløkonomisk Tidsskrift 130 (in Danish)', 'Haavelmo 1945, Econometrica (not read; known from Rasmussen)'],
      links: { gelting: GELTING, history: RASMUSSEN },
      statement: String.raw`Let prices, the interest rate and investment be fixed, resources be idle and the economy be closed. Everybody spends the same share $c$ of an extra unit of income after tax, $0\le c<1$. Then a lasting rise of purchases $G$, or of a lump-sum tax $T$, moves income $Y$ by
$$\begin{aligned}\frac{dY}{dG}&=\frac1{1-c},\\[2pt] \frac{dY}{dT}&=-\frac{c}{1-c}.\end{aligned}$$
The minus sign belongs to a tax **rise**; a tax **cut** raises income. If purchases and taxes rise by the same amount, the two add up to
$$\frac{1-c}{1-c}=1.$$
Income rises by exactly the added purchases, whatever $c$ is. With an income tax the same holds if the tax **revenue** ends up higher by exactly the added purchases.`,
      idea: String.raw`Follow the rounds. New purchases $B$ are income for the sellers, who spend $cB$, and so on: $B+cB+c^2B+\dots$ A tax $B$ is not itself a purchase. It first shows when taxpayers spend $cB$ less, and then runs $-cB-c^2B-\dots$ Everything cancels except the first $B$.
Or look at the end. Income rises by $B$ and tax takes $B$, so income after tax is unchanged and so is consumption. The only new demand is what the state buys.
This second argument does not need a lump-sum tax. It needs revenue to rise by $B$ after all effects. Since income rises by $B$ too, the whole addition is taxed away: a higher rate on **all** income does it.`,
      caption: String.raw`**Round by round:** purchases and taxes both rise by 100. The bars cancel from round 2 on, for every $c$. Then press “only a tax cut” and “only purchases”, and compare the two results. For very large cuts at a high $c$ households would have to spend less than nothing; there the model ends, and the page says so.
**Break a condition:** choose one and move its slider. Where does the curve leave the green line? “Households buy imports” does not leave it; “imports follow income” does. For transfers, make the two shares equal.
**An income tax:** purchases have risen by 100 and the rate is the old one. Income rises by 300, but the budget is short. Raise the rate until the orange curve meets zero: the blue one is then at the green line.`,
      scope: String.raw`**A result about a model.** All numbers belong to a teaching economy: income 1350, purchases 200, taxes 150, investment 150, $c=0.75$. In the first mode the old equilibrium is kept at 1350 for every $c$. That taxpayers react one round after the state buys is our choice; it does not change the sums. Estimates from data are the subject of 7.13.
**The conditions decide.** Gelting listed idle resources, a fixed price level, unchanged private investment and labour intensity, no shift between people who spend different shares, and public money spent on goods or labour rather than on transfers. The formulas for the broken conditions are our algebra; Rasmussen’s article discusses imports, unequal shares, investment that reacts, and transfers. “Households buy imports” keeps the multiplier at one only if the state itself buys at home. The lesson is about direct taxes; for indirect taxes Rasmussen reports a dispute.
**Who found it.** Rasmussen names Gelting as the first to print the theorem explicitly and Haavelmo as an independent finder who made it known in English; William Salant had it unpublished from 1942. Gelting credited Ricardo with the idea; Samuelson, quoted by Rasmussen, doubted that. Rasmussen also reports that a committee for a chair in Aarhus thought in 1943 that Gelting’s result must rest on an error.`,
      viz: budgetViz,
    },
    {
      num: '7.6', kind: 'Paradox', name: 'The paradox of thrift',
      deps: ['macro-7.3', 'macro-1.5'], see: ['macro-2.3', 'macro-3.4', 'macro-7.5'], tags: ['saving', 'fallacy of composition', 'demand'], credit: 'Keynes, 1936, for the argument; Mandeville and others before',
      refs: ['CORE Macro U3 (syllabus guide; not read for this page)', 'Keynes 1936, The General Theory, chs. 7 and 23', 'Mandeville, The Fable of the Bees, remark on frugality', 'Eggertsson 2010, The Paradox of Toil, FRBNY Staff Report 433 (parts read)'],
      links: { keynes: KEYNES, mandeville: MANDEVILLE, eggertsson: EGGERTSSON },
      statement: String.raw`In the Keynesian cross of a closed economy, prices, the interest rate and the budget are fixed and demand sets output. In equilibrium private saving equals investment plus the budget deficit:
$$S=I+(G-T).$$
Let households cut their spending by $s$ at every income. Income falls by $s/(1-c)$, where $c$ is the share spent out of extra income.
(a) If investment is **fixed**, total saving is **unchanged**. The attempt defeats itself.
(b) If investment falls by $j$ for each unit of lost income, with $c+j<1$, income falls by $s/(1-c-j)$ and total saving **falls** by $js/(1-c-j)$.
A single household that saves more does save more. What is true for one is not true for all.`,
      idea: String.raw`One household’s spending is other households’ income. If I spend 1 less, I save 1 more and the shops earn 1 less. The people behind the shops then spend less as well, until income has fallen by $1/(1-c)$ in total. Each unit of lost income lowers saving by $1-c$, so all together lose exactly 1 of saving. My gain is matched by a loss spread over everybody. When all try, everybody is on both sides.
At first the total does seem to rise: the goods that nobody bought are stocks in the shops, and stocks count as investment. Firms did not want them. They cut output, and the extra saving melts away.
The argument needs something that **cannot** give way. If the interest rate falls and investment takes up the unspent income, nothing is lost.`,
      caption: String.raw`**One household or all:** each household has one column, up if it saves more than before, down if it saves less. 20 of 100 try. While investment is fixed, the blue area is as large as the orange one. Press “one”: that household gets 99% of what it planned; the other 99 lose a little each. Then press “half” and “all”. At last let investment depend on income.
**Year by year:** move the year from 0. In year 1 saving is up, but all of it is unsold goods. Follow the steps down to where the two lines cross. Raise “investment per unit of income” and saving ends below its start.
**Ways out:** let the interest rate fall. With 1 point of room, 25 of a cut of 40 becomes investment. Give it more room and the paradox is gone; take the room away and it is complete. Try imports, then output that is held by supply.`,
      scope: String.raw`**The model.** 100 equal households share 1350 of income; $c=0.75$; the loss of income is spread evenly. Firms make what was demanded the year before. In “ways out” one point of interest is worth 25 of investment. All of this is chosen, not estimated.
**When it fails.** At full employment, with a rate free to fall, more thrift means more investment (2.3), and in growth models more capital. If the saving is lent abroad it survives, but other countries sell less. Imports bring this about in part; a full offset would need net exports to rise by the whole cut. A government that spends more can offset it too. This paragraph is standard reasoning, worked out here. Eggertsson writes that in a modern model the paradox “springs to life at zero interest rates”, and that the model used there cannot show falling total saving, because nothing in it can be saved.
**No advice.** The result says nothing against saving by a person, a firm or a country in general.
**Words and people.** Keynes: “Every such attempt to save more by reducing consumption will so affect incomes that the attempt necessarily defeats itself.” Mandeville had called it “an error” to carry the rule from families over to “a whole nation”, in a book on luxury and national wealth, without a multiplier. We did not find who first used the name of the paradox. Eggertsson traces the question to Keynes in 1933, which we have not read.`,
      viz: thriftViz,
    },
    {
      num: '7.7', kind: 'Model', name: 'The IS curve',
      deps: ['macro-7.3', 'macro-2.3', 'macro-5.4'], see: ['macro-7.5', 'macro-1.5'], tags: ['interest rate', 'investment', 'equilibrium'], credit: 'Hicks, 1937',
      refs: ['Mankiw ch. 12 (syllabus guide; not read for this page)', 'Keynes 1936, The General Theory, ch. 11', 'Romer 2000, J. Economic Perspectives 14(2), 149–169 (parts read)', 'Hicks 1937 (not read; the curve is credited to it by the plan of this course, see 7.16)'],
      links: { keynes: KEYNES, romer: ROMER },
      statement: String.raw`Let investment fall when the **real** interest rate $r$ rises, $I=I_0-br$ with $b\ge0$, and let consumption be $C=C_0+c(Y-T)$ with $0\le c<1$. The **IS curve** is the set of pairs $(Y,r)$ at which planned spending equals output:
$$Y=\frac{C_0-cT+I_0+G-br}{1-c}.$$
With $r$ on the vertical axis its slope is
$$\frac{dr}{dY}=-\frac{1-c}{b}.$$
It is flat if investment reacts strongly or if $c$ is high, and vertical if $b=0$. At a given $r$, purchases move it sideways by $\Delta G/(1-c)$ and taxes by $-c\,\Delta T/(1-c)$. Prices are fixed and output is set by demand.`,
      idea: String.raw`Each interest rate gives its own Keynesian cross. A lower rate makes more projects pay, investment rises by $b$ for each point, and the whole line of planned spending moves up. Its crossing with “spending = output” moves by $b/(1-c)$: the multiplier again. Plot each crossing against its rate, and you have the curve.
So the curve is a list of resting places. It does not say that the rate alone sets income: the rate itself has to come from somewhere (7.8). Off the curve stocks pile up or run down, and firms move output back toward it.
Firms that borrow care about what they pay back in goods, the nominal rate less expected inflation: $r=i-\pi^e$. Put $i$ on the axis instead, and the curve moves up by $\pi^e$, point for point.`,
      caption: String.raw`**Trace the curve:** four rates have been tried. Move the interest rate and watch both panels: every new rate leaves a point below its crossing. Then choose the output yourself: the red arrows show what firms do at a point off the curve.
**Slope and shifts:** the gold step is one point of interest. Raise $c$, then lower $b$ to 0. Go back and change purchases or taxes: the curve moves, its slope does not.
**Real or nominal rate:** hold the nominal rate and raise expected inflation. On the left the curve moves up; on the right the point slides down a curve that stands still. Income rises in both.`,
      scope: String.raw`A model with fixed prices, a closed economy, straight lines and chosen numbers: 150 of investment at 6%, 25 more for each point less. In “slope and shifts” every curve is held at the point (1350, 6%) before the budget changes, so that slopes can be compared. No estimate of $b$ is given here.
If households also spend less when the rate rises, that adds to $b$. The rule $r=i-\pi^e$ is the usual approximation; the exact one is in 5.4. The change of output shown at a point off the curve is the first step of firms that make last year’s demand.
Expected inflation is simply set here. If it depends on output, as in later models, the curve on the nominal axis is no longer the same line moved.
Keynes wrote that investment is pushed to the point where its marginal efficiency equals the market rate of interest. That is the investment schedule; in the passages we read there is no IS curve.`,
      viz: isViz,
    },
    {
      num: '7.8', kind: 'Model', name: 'The LM curve',
      deps: ['macro-5.10', 'macro-7.7'], see: ['macro-5.2', 'macro-7.4'], tags: ['money demand', 'interest rate', 'central bank'], credit: 'Keynes, 1936, for money demand; Hicks, 1937, for the curve',
      refs: ['Mankiw ch. 12 (syllabus guide; not read for this page)', 'Keynes 1936, The General Theory, ch. 15', 'Romer 2000, J. Economic Perspectives 14(2), 149–169 (parts read)', 'Bank of England Quarterly Bulletin 2014 Q1, Money creation in the modern economy', 'Hicks 1937 (not read; see 7.16)'],
      links: { keynes: KEYNES, romer: ROMER, bank: BANK },
      statement: String.raw`People want to hold real money $kYe^{-hi}$: more when income $Y$ is higher, less when the **nominal** interest rate $i$ is higher (5.10). The money stock $M$ and the price level $P$ are given. The **LM curve** is the set of pairs $(Y,i)$ at which people want to hold just the money there is:
$$\frac MP=kY\,e^{-hi}.$$
Solved for the rate, while $M/P<kY$,
$$\begin{aligned}i&=\frac1h\ln\frac{kY}{M/P},\\[2pt] \frac{di}{dY}&=\frac1{hY}>0.\end{aligned}$$
For $M/P\ge kY$ the rate is zero, where people are assumed to hold any surplus. More money, or lower prices, move the curve to the right.`,
      idea: String.raw`Money is handy for payments but pays no interest here. When income rises there are more payments, and at the old rate people want more money than exists. Nobody can create it by wanting it. They sell bonds; bond prices fall, which means the interest rate rises, until holding money has become dear enough that people make do with the old stock. So the curve slopes up because money is **scarce**, not because banks decide to charge more in good times.
The whole argument rests on a **fixed stock**. If the central bank fixes the rate instead, it must supply whatever money people want at that rate. The stock then follows demand, and the line that matters is flat.`,
      caption: String.raw`**Find the rate:** income has risen to 1600 and money is short (red squares). Raise the rate by hand until they are gone, or press the button; either way a point is left. Do the same at other incomes, or press “find it at seven incomes”: the points lie on the LM curve, between too little money and too much. At income 900 the rate is zero.
**What moves the curve:** change the money stock, then prices. The dashed curve has $M=500$ and $P=1$. Raise both by a fifth ($M=600$, $P=1.20$): the curve is back on the dashed one. A larger $h$ makes the curve flatter.
**Fix money or fix the rate:** purchases rise. Compare the two outcomes and the money each needs. Then set purchases back to 0 and let people wish to hold more money: only one of the two ways lets this reach income.`,
      scope: String.raw`**Numbers.** $k=0.5$ year and $h=5$ years as in 5.10, a money stock of 500 and $P=1$; chosen, not estimated. Purchases of 50 then raise income by 82 with fixed money and by 200 with a fixed rate; for a very small change the figures are 1.61 and 4 per unit. A textbook with a straight LM line and other numbers gets another first figure. This needs the IS curve of 7.7 and no expected inflation, so that the real rate equals the nominal one.
**What gives the full multiplier back** is a fixed **real** rate. If the bank raises the rate when output or inflation goes up, the effect is smaller again.
**How policy is described today.** The Bank of England wrote in 2014: “In normal times, the Bank of England implements monetary policy by setting the interest rate on central bank reserves.” David Romer (2000) proposed to replace LM by a rule for the real rate, and grants that the older model is still used in teaching. The point is realism; Romer does not call LM a mistake in logic.
Keynes wrote money demand as $M=L_1(Y)+L_2(r)$, in money terms, without dividing by prices.
At a rate of zero this lesson only takes over the assumption of 5.10; the liquidity trap is lesson 7.10.`,
      viz: lmViz,
    },
    {
      num: '7.11', kind: 'Model', name: 'The multiplier–accelerator model (Samuelson)',
      deps: ['macro-7.4'], see: ['algo-2.11', 'mathbio-2.12', 'macro-3.12'], tags: ['business cycles', 'accelerator', 'difference equation', 'stability'], credit: 'Samuelson, 1939, on a specification by Hansen; Harrod, 1936, in words',
      refs: ['Mankiw ch. 20 (syllabus guide; not read for this page)', 'Bischi 2024, Decisions in Economics and Finance (open access)', 'Samuelson 1970, Nobel lecture, pp. 73–74', 'Samuelson 1939 and Hicks 1950 (not read; known from Bischi)'],
      links: { review: BISCHI, lecture: LECTURE },
      statement: String.raw`Households spend the share $\alpha$ of **last period’s** income, $0<\alpha<1$. Firms invest $\beta\ge0$ times the **change of consumption**. The state spends 1 each period. Then
$$\begin{aligned}Y_t&=1+C_t+I_t,\\ C_t&=\alpha Y_{t-1},\\ I_t&=\beta(C_t-C_{t-1}),\end{aligned}$$
$$\begin{aligned}Y_t=1&+\alpha(1+\beta)Y_{t-1}\\&-\alpha\beta Y_{t-2}.\end{aligned}$$
The resting income is $Y^*=1/(1-\alpha)$.
(a) Every path tends to $Y^*$ if and only if $\alpha\beta<1$.
(b) Paths swing in waves if and only if
$$\alpha<\frac{4\beta}{(1+\beta)^2}.$$
(c) Waves of constant size need $\alpha\beta=1$ **exactly**.`,
      idea: String.raw`The multiplier turns more investment into more income. The accelerator turns **rising** income into more investment. Once income only stops rising, investment falls back, and that turns the boom.
Measure the gap from $Y^*$ and try $z^t$. This gives $z^2-\alpha(1+\beta)z+\alpha\beta=0$. The product of the roots is $\alpha\beta$. If they are complex, both have size $\sqrt{\alpha\beta}$, which is the factor by which waves grow or shrink, and one wave takes $2\pi/\arccos\dfrac{\alpha(1+\beta)}{2\sqrt{\alpha\beta}}$ periods. If they are real, both are positive, and since the polynomial is $1-\alpha>0$ at $z=1$, they lie on the same side of 1; their product tells which.
If investment follows the change of **output**, $I_t=v(Y_{t-1}-Y_{t-2})$, put $v$ in place of $\alpha\beta$: rest needs $v<1$, waves need $(\alpha+v)^2<4v$.`,
      caption: String.raw`**Map and path:** drag the gold point, or use the sliders. Raise β from 1.5 to 2: the waves stop shrinking. Go on to 2.5: they grow. The roots leave the circle at the same moment. Start from another income: another path, the same fate. Go back to 1.5 and let investment follow output: the same number now stands for growing waves.
**Exactly on a line:** cases 1 to 3 lie where growth begins, 4 to 6 where waves begin. Two neighbours stand a little to each side. The smaller the distance, the longer it takes to tell them apart.
**Ceiling and floor:** let investment follow consumption again, and choose α = 0.6 and β = 2, whose waves grow without limits. Now they neither grow nor die out.`,
      scope: String.raw`**Numbers.** The paths are ours, from the equations as Bischi’s review gives them, with zero income before the state starts to spend. We could not read the paper of 1939 and have not compared them with its tables. Incomes are worked out with whole numbers, not rounded steps, so that a case exactly on a line stays on it.
“Without waves” means: from two equal incomes, income only rises or only falls. From other starts it may turn once. Close to that line the first turn comes late, so for cases 4 to 6 the picture shows the change of income from period to period, divided by the factor $\sqrt{\alpha\beta}$ once for every period; below zero income falls. These six cases have investment follow consumption.
**Limits.** The model is linear, has no capacity limit, and lets income become negative. Lasting cycles need one exact product, so by itself it does not explain them. Hicks (1950) added a ceiling and a floor; the third mode is our simple version, not Hicks’s own model. The review calls $\alpha\beta$ between 2 and 4 realistic for yearly data, and $\alpha$ between 0.6 and 1. That lies where paths explode: a warning about the plain model.
**Credit.** Samuelson said in 1970 that Alvin Hansen had made “the original specification”, and that works of Roy Harrod and Erik Lundberg “clearly pointed the way”. Bischi holds that Samuelson should have cited at least Harrod’s book of 1936, and quotes Samuelson’s remark of 1959 that theories “may have more than one father”.`,
      viz: acceleratorViz,
    },
  ],
};
