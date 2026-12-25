// Accounting, chapter 1: 1.1 to 1.4. Views in ch01.viz.js, models in ch01a.model.shared.js, numbers from the tablets in ch01.data.shared.js.
import { keeperViz, stockViz, moneyViz, labourViz } from './ch01.viz.js';

const GUIDE = ' (syllabus guide; not read for this page)', EW = (ch) => `Edwards & Walker (eds), The Routledge Companion to Accounting History, ch. ${ch}${GUIDE}`;
const HAM = 'The Oldest Code of Laws in the World, tr. C. H. W. Johns (1903), sections 100–108 and 261–268', ART = 'Kautilya’s Arthashastra, tr. R. Shamasastry (1915), book II', ENG = 'Englund 2003, The Year: “Nissen returns joyous from a distant island”, Cuneiform Digital Library Journal 2003:1', CRI = 'Cripps 2017, The Structure of Prices in the Neo-Sumerian Economy (I), Cuneiform Digital Library Journal 2017:2', GOI = 'Goitein 1973, Letters of Medieval Jewish Traders, no. 64';
const uHAM = 'https://www.gutenberg.org/ebooks/17150', uART = 'https://archive.org/details/Arthasastra_English_Translation', uENG = 'https://cdli.earth/articles/cdlj/2003-1', uCRI = 'https://cdli.earth/articles/cdlj/2017-2', uCAS = 'https://www.gwern.net/doc/economics/2021-cassidy.pdf';

export default {
  collection: 'acct', chapter: 1, title: 'Giving an account',
  summary: String.raw`Accounting begins when one person looks after things for another and must explain what became of them. This chapter works with records people really left: clay tablets, split sticks, knotted cords, temple stones, monastery scrolls and merchants’ letters. Very different societies found the same few ideas. Count what comes in and goes out, carry the balance forward, choose a unit to add in, and let someone else check. Each lesson asks what such a record can prove and what it lets through, and says which figures are on the original and which were restored by editors.`,
  items: [
    {
      num: '1.1', kind: 'Concept', name: 'Accountability: who answers to whom',
      deps: [], see: ['micro-13.19'], tags: ['accountability', 'evidence', 'stewardship'], credit: 'Written duty in the laws of Hammurabi, about 1750 BC (middle chronology)',
      refs: [`OpenStax, Principles of Financial Accounting, §1.1${GUIDE}`, EW(2), HAM, 'Aristotle, The Athenian Constitution, tr. F. G. Kenyon, parts 48 and 54', `${ART}, chapters 7 and 8`, 'Cassidy 2021, Silver coins, wooden tallies and parchment rolls in Henry III’s Exchequer, Financial History Review'],
      links: { 'laws of Hammurabi': uHAM, 'auditors at Athens': 'https://www.gutenberg.org/ebooks/26095', 'Arthashastra': uART, 'the Exchequer': uCAS },
      statement: String.raw`A **keeper** holds things for an **owner**. To be **accountable** is to owe the owner an **account**, a report of
- what was handed over,
- what came in,
- what went out, and by whose order,
- what is left,
- and evidence for each of these that does not come from the keeper alone.
This supposes that the owner has a right to ask, that the things can be counted, and that somebody besides the keeper can check. For a flock the report must add up:
$$\begin{aligned}&\text{at first}+\text{born}+\text{bought}\\&-\text{died}-\text{sold}-\text{eaten}=\text{left}.\end{aligned}$$
Adding up is not enough. If the last point fails, a complete and correct sum can still be false. If every line has an independent witness, every missing animal shows.`,
      idea: String.raw`The sum is **one** equation. A keeper who takes 20 sheep must lower the last number, and then change another line to match: fewer lambs, more deaths. Any line that rests on his word alone will do. So a loss is squeezed out only when both ends **and** every way in and out are witnessed. A line that is left out of the report is no better. The equation then gives the missing number, but it can no longer test anything.
Old rules look for a second source. In Hammurabi’s laws an agent takes a sealed memorandum for what he pays back, and “money that is not sealed for, he shall not put in his accounts”. The Arthashastra, a Sanskrit book on government, tells district accountants to arrive with sealed books and be “kept apart in one place so that they cannot carry on conversation with each other”. In Aristotle’s Athens ten auditors chosen by lot received the accounts of everyone who had held an office.
Penalties help only if somebody can find out. If a caught keeper pays $m$ times what he took, the thing itself included, taking pays on average when the chance of being caught is below $1/m$.`,
      caption: String.raw`**Choose the evidence:** you own an invented flock, and the keeper takes 20 sheep. At first only the autumn count is witnessed. His report adds up, because he says that fewer sheep were handed over and fewer lambs were born. Move the first slider to take more or fewer. Tap a line, or use the line slider and the button, to get evidence for it. Each piece costs days. What is the least that can vanish for 6 days? Press “evidence for every line”: now the whole loss shows. Then switch off the independence of the witnesses. The report looks just as good, and it proves nothing. **Who bears the loss?** Hammurabi’s sections 265 to 267 sort lost sheep by cause. Move sheep from one cause to another, then take the proof away. **Does taking pay?** Set the chance of being caught to 5%, then raise the multiple as far as it goes: taking still pays. Raise the chance to 10% and it stops. Now let the keeper own only 5 times what he took.`,
      scope: String.raw`**Invented:** the flock, the cost of each witness and how far the owner believes the keeper’s bare word (6 sheep at the start, 15 lambs, 6 bought, 12 dead, 8 sold, 5 eaten). Other numbers give another cloud; that only full evidence reaches zero stays true as long as each line leaves some room.
**Rules, not records.** The stele and the Arthashastra say what should be done. They do not prove that it was. The date and author of the Arthashastra are disputed. In Johns’s translation section 266 clears the shepherd by an oath “before God”, and section 265 says “tenfold what he has stolen”; the view takes this as the whole payment.
**The dial** treats the keeper as someone who weighs only average gain. Shame, faith, custom and the loss of a post are left out.
**A person or an office?** Cassidy (2021) finds that the English Exchequer of the 13th century usually pursued the sheriff who owed, and then his heirs, rather than the county.
Not everything can be counted. Care and quality need another kind of report. Who sets the penalty, and who may waive it, is a further question that the sum does not answer.`,
      viz: keeperViz,
    },
    {
      num: '1.2', kind: 'Principle', name: 'Opening + in − out = closing',
      deps: ['acct-1.1'], see: ['acct-1.4'], tags: ['stock and flow', 'physical count', 'conservation'], credit: 'Used in accounts of the third millennium BC; no known author',
      refs: [`OpenStax, Principles of Financial Accounting, §2.1${GUIDE}`, 'Walter of Henley’s Husbandry, ed. and tr. E. Lamond (1890), p. 17', `${ART}, chapters 6 and 15`, 'Inscriptiones Graecae I³ 436 and 437, digital edition of the Berlin-Brandenburg Academy'],
      links: { 'Walter of Henley': 'https://archive.org/details/walterofhenleysh00henluoft', 'Arthashastra': uART, 'the stone of 446/5 BC': 'http://telota.bbaw.de/ig/digitale-edition/inschrift/IG%20I%C2%B3%20437' },
      statement: String.raw`Take one kind of thing, one place and one period. Let $S_0$ be the opening stock, $I$ all that came in, $O$ all that went out, and $S_1$ the closing stock. Then
$$S_0+I-O=S_1 .$$
It holds if
(a) all four numbers use the same unit and the same measure,
(b) every movement is written down once, and none that did not happen,
(c) the four numbers belong to the same period,
(d) the thing does not grow, shrink or change its kind.
Any three of the numbers then give the fourth. The closing stock of one period is the opening stock of the next.
The left side is the **book figure**. A loss shows only against an independent **count**:
$$\text{gap}=\text{book figure}-\text{count}.$$
A loss that nobody wrote down makes the gap positive.`,
      idea: String.raw`This is counting, not trade. It needs no money and no market: what is there now was there before or came in, and has not gone out.
Because it is always true, it is easy to misuse. If the closing number is worked out from the other three, the account balances whatever happened in the store. The information comes from the **fourth, separate** number.
A gap is a question, not a verdict. Mice, drying, a late entry, a wrong opening number or a generous bushel all make the same gap as a thief. So the ordinary waste must be fixed **before** the count. Set it low and you accuse honest keepers; set it high and you let thieves pass.
The link between two periods does work of its own. At Athens the overseers of the Parthenon cut each year’s balance twice, at the end of one account and at the start of the next. For 447/6 BC each place keeps a different part of the same figure, and the editors restore each from the other.`,
      caption: String.raw`**Hide a number:** with the closing number hidden, the other three give 1,100 sacks, but the store holds 1,050. Now hide the opening number. The count still knows of the loss, so the answer comes out at 950 instead of 1,000. Take the closing number from the book instead: the answer is right, and the loss is invisible. Go back to month 7, before the loss, and everything agrees. **Is something missing?** Choose your allowance for waste first, then open stores one by one. Blue stores are honest, red ones were robbed of the same number of sacks. The right panel shows the price of each allowance: no setting avoids both mistakes while the two heaps overlap. Then stop counting: every store balances. **The reeve’s bushel:** his bushel is so large that four heaped measures hold five bushels, and he books four. Compare the other bushels, then raise the waste you allow until you would no longer notice.`,
      scope: String.raw`**Invented:** the store, its months, and the 4,000 test stores. Those open with 1,000 sacks, take in 400 and give out 300. Their waste is normally distributed with mean 2% and standard deviation 0.7% of the 1,400 sacks that opened the year or came in; allowances use the same base. Every measuring has its own random error. Half the stores that you open are robbed.
**The bushel.** Walter of Henley wrote in 13th-century England that with a large bushel “four heaped up will make five, more or less”, and with smaller ones five make six, six make seven, eight make nine, while some reeves account for eight in the seam (a quarter of eight bushels) whatever the bushel. The shares 20%, 16.7%, 14.3% and 11.1% are worked out here from those words. Walter also leaves “a cantle” on every eight bushels for waste, but not how much that is.
**When the thing changes kind,** convert first. The Arthashastra, a book of rules, tells the storekeeper that flour takes one and a half times the space of its grain, and that one kind of rice, vrihi, grows fourfold when cooked.
A gap of zero does not prove honesty either: a receipt that was never written leaves no gap at all.`,
      viz: stockViz,
    },
    {
      num: '1.3', kind: 'Method', name: 'Money of account: adding unlike things',
      deps: ['macro-5.1', 'tech-3.10'], see: ['acct-1.4', 'tech-3.8'], tags: ['unit of account', 'relative prices', 'silver'], credit: 'Accounts of the Third Dynasty of Ur, about the 21st century BC',
      refs: [EW(4), `${CRI}, table 4`, 'Johnson, The History of the Yorubas (1921), pp. 118–119', 'Cassidy 2021, Financial History Review', 'Jenkinson 1911, Exchequer Tallies, Archaeologia 62, p. 373', GOI, 'Snell 1982 and 1991; Englund 2012: not read, reported from Cripps'],
      links: { 'barley and silver': uCRI, 'cowries': 'https://archive.org/details/historyofyorubas00john', 'the silver penny': uCAS, 'the mark': 'https://zenodo.org/records/2118328', 'an account in two monies': 'https://princetongenizalab.github.io/goitein-lmjt/64.pdf' },
      statement: String.raw`A chest holds quantities $q_1,\dots,q_n$ of unlike things. Choose one **unit of account** and give each thing its price $p_i>0$ in that unit. The total is
$$V=p_1q_1+\dots+p_nq_n .$$
The prices must come from one list, for one place and time, and must **agree among themselves**. If $r_{ab}$ is the number of $b$ given for one $a$, this means
$$r_{ab}\,r_{bc}=r_{ac}\quad\text{for all }a,b,c.$$
**Changing the unit** then multiplies every total by the same number. Shares and rankings stay.
**Changing a relative price** can change shares, and can turn a ranking round.
If the prices do not agree, a total depends on the road by which it is reached. The unit itself need not exist as a coin.`,
      idea: String.raw`A new unit divides every price by the price of that unit. This common factor leaves the sum as one number in front, so nothing about the comparison can change. A new **rate** touches some terms of the sum and not others. Two chests with different mixtures then move by different amounts.
So a total is a count of things **plus a choice of rates**. In the accounts of Umma and Girsu barley, wool, fish and dates were booked with their silver value. The norm was 300 sila of barley, roughly litres, for one shekel. In 16 merchant accounts the average booked rate runs from 225 to 420.
Names for a count are another matter. A pound was 240 pence, and an English clerk of the 13th century had only the silver penny to put in a purse. The mark, 13 shillings and 4 pence, was a name for 160 of them. Such steps are fixed by definition and move no ranking.
Rates that do not agree invite a traveller to go round in a circle. The gain is real, and somebody pays it.`,
      caption: String.raw`**Two chests:** chest A has more barley, chest B more silver. Move the rate from 300 down to 225, the lowest in the accounts: A overtakes B. Now change the unit you count in. The bars keep their proportions and the winner stays. Counted in barley, the lines on the right rise instead of falling, but they still cross at the same rate. Give B less silver and see where the tie goes. **Names for a count:** two sums are added pile by pile, and a full pile sends one on to the left. Whatever you choose, the piles agree with the plain count. For cowries, switch on the strings of 66: three of them pass as 200, and shells go missing behind the name. **Rates that disagree:** 3 pence in silver buy 1,000 cowries, and 900 cowries buy 3 pence in copper. Go round 8 times, then the other way. Move the copper rate to 1,000 as well: the circle closes and there is nothing to gain.`,
      scope: String.raw`**Real and invented.** The chests are invented. The 16 rates are those of table 4 in Cripps (2017): averages in merchant accounts, one from Girsu, the rest from Umma. Loan texts reach other rates, but interest is mixed into them.
**What were the silver values?** By Cripps’s report, Daniel Snell reads them as prices that moved, and Robert Englund as fixed equivalents set and watched by the accountants of the great households. Cripps, after 157 cases, ends with a fixed rate for the institutions of Girsu and leaves Umma more open.
**Cowries.** The names (40 to a string, 2,000 to a head, 20,000 to a bag) are those Samuel Johnson gives for the Yoruba in a book finished in 1897. He writes that “the value of a cowry was never fixed”, and that a penny in copper counted for 300, while 3 pence in silver bought 1,000. He also names strings of 66, “with a discount of one per cent”; that $3\times66=198$ explains the discount is our inference. The circle needs somebody who gives silver for copper at par.
**Leaving things unadded** is also an answer. In Egypt in 1045–46 the merchant Nahray entered 193½ dirhams as 6 dinars less 5 qirat (5.79; exactly it would be 5.81 at 33⅓ to the dinar), but left the final debt in two monies: gold, and 10,663 dirhams.`,
      viz: moneyViz,
    },
    {
      num: '1.4', kind: 'Method', name: 'Labour accounts of Ur III',
      deps: ['acct-1.2', 'tech-3.6'], see: ['tech-3.9', 'ling-7.2'], tags: ['Umma', 'labour norms', 'deficit'], credit: 'Scribes of Umma, year Shu-Sin 2, about 2036 BC (middle chronology)',
      refs: [EW(4), ENG, 'Englund 1991, Hard Work: Where Will It Get You?, Journal of Near Eastern Studies 50: not read (it treats another tablet, Erlenmeyer 155); known from Englund 2003', 'Kraus; Wilcke: not read, reported from Englund 2003, note 10'],
      links: { 'edition of the tablet': uENG },
      statement: String.raw`In the state of the Third Dynasty of Ur a foreman’s year was kept in one unit, the **workday**: men × days. The account has three parts.
**Owed:** the deficit of last year, plus what the crew should work. A full worker counts 1, a half-norm worker ½, over 12 months of 30 days.
**Credited:** work confirmed by the officers who received it, mostly on sealed tablets.
**Balance:** the difference. It opens the next account.
The tablet Erlenmeyer 152, from Umma, does this for the foreman Lu-Shara. In days, with sixtieths:
$$\begin{array}{lr}\text{owed}&8{,}220\tfrac{10}{60}\\[2pt]\text{credited}&6{,}518\tfrac{2}{60}\\[2pt]\text{deficit}&1{,}702\tfrac{8}{60}\end{array}$$
A year before, the deficit was $456\tfrac{10}{60}$. If the norm and the work stay the same, it grows by the same amount each year.`,
      idea: String.raw`This is opening + in − out = closing, with workdays in place of grain. What the crew **should** do comes in, what it **did** goes out, and what remains is a debt.
The two sides are of different kinds. The credits are records of work. The debits are a plan: $8\tfrac13$ porters and 24 half-norm workers owe 7,320 days whether or not there is work, and whether or not anyone is ill. Illness was booked as a credit: 240 days for the porter Ea-lubi. So were 300 free days. Without these 540 days, the crew worked 5,978.
Turning work into days needs a norm. A ditch of 48 sar 15⅓ shekels of earth, at 10 shekels a man a day, was worth $289\tfrac{32}{60}$ days. With a higher norm the same ditch pays off fewer days.
The scribe checked his work. The sum under each column tells you in which column a slip lies, though not in which line. Robert Englund, who edited the tablet, writes that “the scribe calculated with untiring precision”. All sums here were worked out again, and they agree.`,
      caption: String.raw`**Check the tablet:** each coloured cell is one of the 49 credits. The marked line gives 195 days, and the receipt for it has been found. Press “count it twice”: the sum of its column no longer agrees, and Lu-Shara owes 195 days less. Put it right. Then copy the tablet with a hidden slip. The red sum tells you the column; go through its lines and press “put it right” until the sum agrees. Go to the last two lines, on back iv: they name no sealed tablet. Leave them out and see what next year inherits. **Carry the deficit:** the two black points are on the tablet, the rest is a model. Lower the norm to 83%: the deficit hardly moves. Below that the crew works it off. At the full norm it would have to do about a fifth more work. **A ditch in days:** raise the norm. The ditch stays, the days shrink, and the foreman’s debt grows.`,
      scope: String.raw`**On the clay and restored.** The word for “deficit”, the word “together”, the 300 free days and parts of the last figures are restored by the editor; the sums make them nearly certain. A former owner filled breaks with clay and pressed in signs, some of them meaningless. The drawing is ours, not a copy; the back is drawn with its columns running from right to left. Cells written with a stop and a semicolon are in base sixty: 5.51;30 is 5 × 60 + 51 + 30/60.
**Receipts.** Twelve receipts behind this account have been found. Not all is tidy: one that seems to fit gives 18 days where the account has 128, and Englund thinks others are missing. We grouped the lines by kind of work, and follow his note that Lu-Haya sealed a long run of lines.
**Who owed?** The account charges the foreman, not the workers. Englund reads such deficits as debts that could be called in, up to a claim on a foreman’s household. What became of Lu-Shara is not known.
**Who were the half-norm workers** (dumu-gi)? F. R. Kraus and Claus Wilcke, as Englund reports, saw a privileged group of native citizens. He holds that these texts do not allow a decision.
**The model of later years** is invented. It repeats one year and keeps 444 further days of debits. The switch lets sick and free days follow the norm; the level norm is then 81.6% instead of 83.0%.`,
      viz: labourViz,
    },
  ],
};
