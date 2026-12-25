// Historical Method, chapter 1, part d: 1.11 and 1.13. Views in ch01d.viz.js, models and texts in ch01d.model.shared.js.
import { bookViz, everymanViz } from './ch01d.viz.js';

const RIB = (n) => `https://romaninscriptionsofbritain.org/inscriptions/TabVindol${n}`, LS = 'https://www.gutenberg.org/cache/epub/29637/pg29637.txt';

export default {
  collection: 'hist', chapter: 1,
  items: [
    {
      num: '1.11', kind: 'Paper', name: 'Introduction to the Study of History',
      paper: { authors: 'Ch. V. Langlois and Ch. Seignobos', year: 1898, title: 'Introduction to the Study of History', venue: 'English translation by G. G. Berry of Introduction aux études historiques (Paris, 1898)', url: 'https://archive.org/details/histintroduction00languoft' },
      introduces: [],
      deps: ['hist-1.3', 'hist-1.5'], see: ['hist-1.13', 'prob-2.1.1a', 'polsci-5.5'], tags: ['source criticism', 'forgery', 'method'], credit: 'Charles-Victor Langlois & Charles Seignobos, 1898',
      refs: ['Langlois & Seignobos', 'Langlois & Seignobos 1898, tr. G. G. Berry. Read for this page: Book II ch. I–III, VI, VII and VIII in part; Book III ch. I in part. The French original was not compared', 'Tab. Vindol. 250, 291, 292, 293 and 635, Roman Inscriptions of Britain online', 'Wikipedia, Denis Vrain-Lucas (French and English articles; Bordier and Mabille’s report of 1870 was not read)', 'Seneca, Moral Letters 89.4–5: Latin text, and the translation by R. M. Gummere, 1920'],
      links: { 'the book (1898)': LS, 'tablet 291': RIB(291), 'tablet 292': RIB(292), 'tablet 635': RIB(635), 'tablet 250': RIB(250), 'Vrain-Lucas (French)': 'https://fr.wikipedia.org/wiki/Denis_Vrain-Lucas', 'Vrain-Lucas (English)': 'https://en.wikipedia.org/wiki/Denis_Vrain-Lucas', 'Seneca, letter 89': 'https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_89' },
      statement: String.raw`A historian does not see the past. They see a paper, and reason back from it. Langlois and Seignobos put this reasoning into steps. We group the testing into five:
- **Text:** are these the words that were written?
- **Origin:** who made it, when and where?
- **Meaning:** “What did he mean?”
- **Belief:** “Did he believe what he said?” Was he “justified in believing” it?
- **Comparison:** what do other sources say, and are they separate from each other?

Only then are single facts joined and written up. Early or late, “the least error” may spoil all the conclusions. If each of $n$ steps is right with chance $p$, and mistakes are independent and never found,
$$\text{chance that all are right}=p^{\,n}.$$
The steps are the book’s; this formula is ours.`,
      idea: String.raw`**Each step stops its own kind of mistake.** In the 1860s Denis Vrain-Lucas sold the mathematician Michel Chasles letters signed by Cleopatra and Mary Magdalene, and a pass by Vercingetorix, all in French. Once the signature is believed, careful reading makes things worse: every later sentence is about the wrong person. The names even agree with the history books, because the forger had used them.

**A sound origin is not the end.** The birthday letter of Claudia Severa is real. Still, “sister” may mislead, and one household does not show a whole frontier. “Authentic”, the book warns, speaks of the origin only and not of the contents.

**Comparison can send a paper back.** Another letter with the same greeting restores a lost word. But a hundred copies of one report “would amount to no more than one observation”.

**The product is hard on long chains.** Five steps at 90% leave 59.0%; at 80%, 32.8%; at 95%, 77.4%. To reach 95% in the end, each of five must be right in 99.0%.`,
      caption: String.raw`**Send a paper through:** the pass goes in with its origin untested. Four steps were done with care, and four sentences are about a man who never wrote them. Test the origin. Then take the letter from Severa, press “test everything”, and leave out one step at a time. Switch off text, origin, meaning and belief together, and let comparison send the paper back: three mistakes are mended and one stays. With the line of Seneca, test everything, then skip only the text and see what the later steps work on. You can also tap a row.
**Find the missing step:** nine wrong conclusions, most of them from the book’s own examples. Name the step that was left out, then read the reason.
**One weak link:** begin at 90% and five steps. Move to ten steps. Then let half the mistakes be found later. The purple bars show what can happen when mistakes are not independent.`,
      scope: String.raw`**The machine is ours.** So are the five labels, the wording of all output sentences and the rule that a mistake is “mended” if a named paper shows it. The book has more steps and lets the worker go back. A skipped step that did no harm was luck.

**The letter.** The editors say of tablet 291 that the second hand is certainly Severa’s. That the restored word is “you” they settled only with tablet 635. Tablet 250 shows “brother” between officers; that “sister” works alike is an inference.

**The formula** assumes equal, independent and unmended steps. No one has measured $p$. If mistakes hang together the chance can be as high as $p$; if they avoid each other, as low as $1-n(1-p)$, or 0.

**Limits of the book.** It speaks in Book III as if written documents were the only source, though Book II admits material traces. It calls the historian’s method inferior to direct observation. Living memory has little place in it. And it says that “there is no man who can perform *by himself* all the work on any one point.”

**Quotations** are from Berry’s English of 1898, which says “he” for every author.`,
      viz: bookViz,
    },
    {
      num: '1.13', kind: 'Paper', name: 'Everyman His Own Historian',
      paper: { authors: 'Carl Becker', year: 1932, title: 'Everyman His Own Historian', venue: 'The American Historical Review 37 (2): 221–236', doi: '10.1086/ahr/37.2.221' },
      introduces: [],
      deps: ['hist-1.12'], see: ['hist-1.11', 'psych-9.17', 'polsci-5.4'], tags: ['memory', 'records', 'public history'], credit: 'Carl Becker, address of 1931, printed 1932',
      refs: ['Becker 1932 (the essay itself was not read for this page; known from the two texts below)', 'L. T. Ulrich, Mr. Everyman Buys Coal, Perspectives on History, September 2009, read as an excerpt on History News Network', 'J. L. Bell, The history that does work in the world, Boston 1775, October 2025, with a long extract from Becker', 'Langlois & Seignobos 1898, tr. G. G. Berry, Book II ch. VII and VIII'],
      links: { 'Ulrich on Becker': 'https://www.historynewsnetwork.org/article/116950', 'extract from Becker': 'https://boston1775.blogspot.com/2025/10/the-history-that-does-work-in-world.html', 'Langlois & Seignobos': LS },
      statement: String.raw`Carl Becker held that “the essence of history is the memory of things said and done”. Nobody can get through a day without it. So, Becker argued, everybody is in this sense a historian: we remember, look things up, find that records clash, and search on until the picture fits.

What corrects us is not the feeling of being sure. It is a **separate record**, and a **reason to look at it**. Let a share $w_0$ of memories be wrong. Each month a share $c$ of all memories is replaced by what a record says, and a share $r$ of the records is wrong. After $t$ months the share of wrong memories is
$$w_t=r+(w_0-r)(1-c)^t .$$
With $c=0$ nothing is ever corrected. With $c>0$ the share moves towards $r$, not towards zero. The argument is Becker’s; the formula is ours.`,
      idea: String.raw`**The coal.** Mr. Everyman finds a note: pay Smith for twenty tons of coal. They picture Smith’s wagons at the house and go to pay. But Smith had passed the order to Brown. Brown’s ledger shows it; Everyman pays \$1,017.20 and at home finds Brown’s invoice. The first picture was vivid, and wrong. Nothing in it said so.

**Why it was put right.** Someone would have lost money. Becker sets another memory beside it: that the Declaration of Independence was signed on 4 July. By Becker’s account the members signed the engrossed copy on 2 August. But “neither Brown nor Smith has any interest in setting him right”. Everyday history is checked where a mistake costs something. Much of what a public remembers costs nobody anything.

**Written does not mean right.** A ledger can be wrong too. Then checking spreads its mistake, and three reminders copied from one ledger are still one source. Three *separate* records, of which you follow two, are wrong together less often: with $r=20\%$ each, in 10.4% of cases.`,
      caption: String.raw`**Search the drawer:** say what you believe and how sure you are (80% is only where the page starts). Open a slip, ask who wrote it and when, and set both anew. Then act. With the firewood, memory loses. Take the roof: three papers stand against you, but how many sources? At the bridge, notice what happens to someone who gets it wrong. The ladder has no answer from us. After you act, rings show where you had been right, if the case has an answer.
**Who corrects you?** Each dot is one memory. Move the months. Then press “a date that costs nobody anything”, and “a careless ledger”. Leave the ledger’s records that bad and compare three separate ones with three copies.
**What is left for historians?** Mark each operation; on a phone, the chosen one shows its reason. The second column knows what you did in the drawer. Go back, do more, and look again.`,
      scope: String.raw`**What was read.** Not the essay itself. The coal story and the first quotation come from Laurel Thatcher Ulrich’s retelling, the lines on the Declaration from a long extract. That confidence does not separate right from wrong pictures is our reading of the story.

**Ulrich’s objection** (2009): this Everyman is no everyman. Twenty tons would heat a four-bedroom house in New England four times over, and the cheque came near the median yearly salary of 1931. Would the story still hold for the person who delivered the coal, or the woman next door?

**Becker’s other half.** He also warned historians: “The history that lies inert in unread books does no work in the world.” He did not say that truth is private. Brown’s ledger decides who is paid, not Everyman’s wish.

**The drawer and the rates are invented.** The formula assumes that every memory is equally likely to be checked, that a record is wrong regardless of the memory, and that the record is believed. For three records it assumes two possible answers and separate mistakes.

**The eight operations** are our list. “We must *begin* by doubting” is a rule of Langlois and Seignobos. Where the everyday ends and the trade begins is for you to judge.`,
      viz: everymanViz,
    },
  ],
};
