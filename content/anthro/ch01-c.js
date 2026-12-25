// ANTHRO 1: Making the familiar strange. Items 1.8–1.11; the other lessons are in the neighbouring part files.
import { compareViz, galtonViz, tylorViz, universalViz } from './ch01c.viz.js';

const DATA = 'https://github.com/D-PLACE/dplace-dataset-ea', KIRBY = 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0158391', GLOTTO = 'https://glottolog.org/';
const CODING = 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/27CCA9E8D72FB095CD3C268332EA8A52/S2513843X20000304a.pdf', BROMHAM = 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/BAB023F0F1E15A6572546E480F730001/S2513843X23000233a.pdf';
const SCAN = 'https://archive.org/download/in.ernet.dli.2015.106022/2015.106022.Journal-Of-The-Anthropological-Institute-Of-Great-Britain-And-Ireland-Vol18_text.pdf', SHORT = 'https://sma.prm.ox.ac.uk/index.php/primary-documents/primary-documents-index/488-tylor-on-a-method-1889.html', HRAF = 'https://hraf.yale.edu/documents/1127', OEA = 'https://www.anthroencyclopedia.com/entry/culture';

export default {
  collection: 'anthro', chapter: 1,
  items: [
    {
      num: '1.8', kind: 'Method', name: 'Cross-cultural comparison',
      deps: ['anthro-1.7', 'epi-4.6'], see: ['stat-6.16'], tags: ['comparison', 'coding', 'Ethnographic Atlas'],
      credit: 'George P. Murdock and co-workers, Ethnographic Atlas (corrected edition 1999)',
      refs: ['OpenStax, Introduction to Anthropology, §1.6 (syllabus guide; not read for this page)', 'Kirby et al. 2016, PLOS ONE 11(7): e0158391', 'Slingerland et al. 2020, Evolutionary Human Sciences 2, e29', 'Murdock et al. 1999, Ethnographic Atlas, World Cultures 10: 24–136 (used through D-PLACE)'],
      links: { 'D-PLACE data set': DATA, 'the D-PLACE paper': KIRBY, 'how to code cultures': CODING, Glottolog: GLOTTO },
      statement: String.raw`To compare many societies, somebody reads what was written about each and turns it into **codes**: *keeps mostly cattle*, *traces descent through mothers*. Two yes-or-no codes make a table with $a$ societies that have both, $b$ and $c$ that have one, and $d$ that have neither. Its correlation is
$$\varphi=\frac{ad-bc}{\sqrt{(a+b)(c+d)(a+c)(b+d)}},$$
from $-1$ to $1$, and 0 if the shares are equal.

In the Ethnographic Atlas, 36 of 450 societies that keep mostly cattle or other bovines are matrilineal (8.0%), against 110 of 718 others (15.3%): $\varphi=-0.108$. Such a number describes a set of **codes**. It speaks about societies only as far as the codes are sound, the parts of the world agree, and the societies are independent (1.9).`,
      idea: String.raw`A table over the whole world mixes regions. Here the link sits in Africa: 22 of 278 against 50 of 206. Outside Africa the shares are 8.1 and 11.7%, and chance could do as much (0.21). In North America they even lean the other way, with only nine bovine-keeping societies. This is confounding (epi-4.6): region goes with cattle and with descent.

“Not matrilineal” also means different things. In Africa it is mostly patrilineal; in the Americas it is mostly neither.

And a code is a decision. The Fur of Sudan are coded matrilineal for about 1880. The coder’s comment says that this was *inferred*, partly from “the matrilocal rule of residence”. Yet the Atlas codes the residence of the same people as separate, so our residence table leaves them out: the record contradicts itself. The danger is general. Had the residence code followed the same report, a table of residence and descent would give back in part what the coder put in.`,
      caption: String.raw`**Build the table:** choose two traits; each dot is one society. Then go through the areas and compare the bars on the right: does the world’s link hold in each of them? Go back to all areas and try other pairs, and keep an eye on the number of tables opened. **Open the codes:** read six records, see when each people was described and by whom, and leave out those you do not trust. Then change the rule for *all* records and watch the gap. **Get codes wrong:** start with errors in one direction and find how many hide the link. Make them random. Then start from no link at all, and let the coders overlook matriliny only where there are cattle: at what share does a link appear?`,
      scope: String.raw`**What the Atlas is.** 1,291 societies, coded by George P. Murdock and others from published descriptions, with extra weight on Africa and North America. The focal year is before 1800 for 3%, in the 19th century for 25%, from 1900 to 1950 for 69%. Most accounts were thus written by outsiders in the colonial period; that is our inference from the dates. They do not say how these peoples live now. Communities named here exist today and may do otherwise.

**Our counts.** The tables are ours, made from the D-PLACE edition (Murdock et al. 1999; Kirby et al. 2016; CC BY-NC 4.0), with areas from Glottolog 5.4 (CC BY 4.0). We ship no records, only these counts and the codes of six societies. “Cattle or other bovines” means that such animals, also water buffaloes and yaks, are the *predominant* kind; other societies may keep some. Couples who live apart, or away from both families, are left out of the residence trait. Couples who live with the husband’s mother’s brother count as *elsewhere*: 52 of the 93 matrilineal societies there. This rule goes with matrilineal descent, so the link looks weaker than it is. *Ploughing before contact* means before the contact period, as the Atlas puts it; 22 societies where ploughing was well established only later count as *no*. Four societies whose language belongs to several areas count only under *all areas*.

**Other descent** holds societies coded bilateral, ambilineal, mixed or with quasi-lineages, and also those with both patrilineal and matrilineal groups (duolateral): 46 of the 482 in the cattle table, 31 of the 66 in Africa and all 7 in Australia. “Not matrilineal” includes them too.

**Rules.** Nineteen of the comments on descent speak of inference; not all of them say that the code itself was inferred. Records with a comment on descent number 134.

**Chances** are from Fisher’s exact test, two-sided, and treat every society as a separate case, which is not true. What luck alone would bring is the sum, over the tables you opened, of the exact chance that this test falls below 0.05. It is about 2.1 for all 84 and not 4.2, because the test is cautious and 18 tables have nothing to compare. The errors in the third part are invented, and the numbers there are expected values.

**Good practice.** Slingerland and others (2020) ask for comparable units, a fixed time and place, open sources, ideally two independent coders, and different teams for the two traits. They also warn that such databases flatten change and variety inside a society.`,
      viz: compareViz,
    },
    {
      num: '1.9', kind: 'Paradox', name: 'Galton’s problem: societies are not independent',
      deps: ['anthro-1.8', 'ling-9.1'], see: ['stat-6.15'], tags: ['comparison', 'independence', 'false alarms'],
      credit: 'Francis Galton, in the discussion of Tylor’s paper, 13 November 1888 (printed 1889)',
      refs: ['Eriksen, Small Places, Large Issues: comparison (syllabus guide; not read for this page)', 'Tylor 1889, J. Anthropological Institute 18, discussion pp. 270–272', 'Bromham & Yaxley 2023, Evolutionary Human Sciences 5, e27 (pp. 1–4 read)', 'Holden & Mace 2003, Proc. R. Soc. B 270, 2425–2433 (known from the HRAF summary; the paper itself was not read)'],
      links: { 'Tylor 1889 with the discussion (scan)': SCAN, 'neighbours and relatives': BROMHAM, 'summary of Holden and Mace': HRAF, 'D-PLACE data set': DATA, Glottolog: GLOTTO },
      statement: String.raw`Societies inherit customs from common ancestors and take them over from neighbours. If a list counts such copies as separate cases, a chance pattern looks like proof.

Suppose that $K$ independent families are each copied $m$ times without change. Then the shares in the table and the correlation $\varphi$ stay the same, but
$$\chi^2=mK\varphi^2$$
is $m$ times too large. Two customs with **no link** then pass the usual 5% line, for many families, in a share
$$P\!\left(\abs{Z}>\frac{1.96}{\sqrt m}\right)$$
of all cases, with $Z$ standard normal: 5% for $m=1$, 17% for $m=2$, 33% for $m=4$ and 49% for $m=8$.

Copying does not push a correlation up or down on average. It makes luck look certain, in either direction.`,
      idea: String.raw`Copies add no news. Eight daughter societies that keep the custom of one ancestor tell us once, not eight times, that the two customs occurred together. The formula for $\chi^2$ does not know that and counts eight.

Taking one society per family cures copying from ancestors. It does not wholly cure borrowing between neighbours, because families that live side by side borrow too. Places far apart are safer, but few of them remain.

Both cures have a price: fewer cases. A real link can then be missed. In the real records one link nearly vanishes and another stays. Cattle and matrilineal descent fall from $\varphi=-0.108$ to a middle value near 0, and come back only when up to 50 members of a family may count. Living with the wife’s kin and matrilineal descent keep a middle value of 0.27 with one society per family, and 0.33 to 0.36 with a few more, against 0.29 for all societies. “Vanishes” is not “refuted”: with one society per family, an average draw holds only about six societies with both cattle and matriliny.`,
      caption: String.raw`**Families that copy:** each square is a society, its left half one custom, its right half the other. Raise the family size and see the red share grow, although nothing links the customs. Compare many worlds, not one lucky world. Count one per family. Then set a true link and see what this care costs. **Neighbours that borrow:** colours spread over the map. Move from 0 to 40 rounds for each way of counting, then press *Twenty more maps* and set your own count against the curve. **The real records:** count one society per language family and press *Another draw*. Raise the number per family step by step and find where the cattle link comes back. Do the same for the second pair.`,
      scope: String.raw`**The rule** holds if both customs are copied by the same families and there are many families. With our 20 families the test is a little rough, about 5 to 6% even without copies. On our map a family is a block of nine neighbours, one round lets each society copy each custom about once from a next neighbour, and customs spread separately. With other rules the percentages change.

**Real records.** Counts are ours, from the Ethnographic Atlas in D-PLACE (Murdock et al. 1999; Kirby et al. 2016; CC BY-NC 4.0) with the language families of Glottolog 5.4 (CC BY 4.0). A family here is a language family, a rough stand-in for common history. We ship only the table of each family, without names. As in 1.8, couples who live with the husband’s mother’s brother count as *elsewhere*, which makes the residence link look weaker than it is. Two limits: change inside a family is thrown away when only one member counts, and families are not independent of their neighbours.

**Inside one family** the cattle link is there. In Atlantic-Congo, 16 of 125 bovine-keeping societies are matrilineal and 44 of 146 others, $\varphi=-0.21$. Holden and Mace (2003) studied 68 Bantu and Bantoid-speaking populations on a tree of their languages, and report that taking up cattle led to the loss of matrilineal descent. We know this from a summary. The question belongs to a later lesson (3.9).

**Then and now.** Tylor called Galton’s difficulty “ever present” and hoped to meet it by counting only units with well-marked differences, all over the world. Bromham and Yaxley (2023) show that several published links between environment and culture can be explained by likeness between neighbours.`,
      viz: galtonViz,
    },
    {
      num: '1.10', kind: 'Paper', name: 'On a Method of Investigating the Development of Institutions',
      paper: { authors: 'Edward B. Tylor', year: 1889, title: 'On a Method of Investigating the Development of Institutions; Applied to Laws of Marriage and Descent', venue: 'The Journal of the Anthropological Institute of Great Britain and Ireland 18: 245–272', doi: '10.2307/2842423' },
      introduces: ['anthro-1.8', 'anthro-1.9'],
      deps: [], see: ['anthro-1.8', 'anthro-1.9', 'stat-6.16'], tags: ['comparison', 'residence', 'history of the field'], credit: 'Edward B. Tylor, read 13 November 1888, printed 1889; Francis Galton in the chair',
      refs: ['Tylor 1889, pp. 245–272 with the discussion (read in a library scan; Figs. 1 and 2 checked on the page images)', 'Eriksen, Small Places, Large Issues: comparison (syllabus guide; not read for this page)', 'Brumann, Culture, Open Encyclopedia of Anthropology (part read)'],
      links: { 'the paper (scan of the volume)': SCAN, 'shortened transcription, Pitt Rivers Museum': SHORT, 'on evolutionist schemes': OEA },
      statement: String.raw`Tylor listed about 350 peoples from printed reports and asked of two customs: do they fall together more often than chance would bring about? If $A$ peoples have one and $B$ the other, chance gives about
$$\frac{A\times B}{350}$$
common cases. Tylor called a surplus an **adhesion**.

One custom was *avoidance*: husband and wife’s family do not speak to or look at each other. It was recorded for 45 peoples, and 65 peoples have the husband live with the wife’s family for good. Tylor expected nine common cases and counted **14**. Where the wife moves to the husband’s home (141 peoples), Tylor expected 18 and counted **9**.

Galton, in the chair, asked how far the peoples are independent. Some might be “duplicate copies of the same original”.`,
      idea: String.raw`Tylor argues about customs with a count set against a chance value. No probabilities are given; those on this page use later methods. Tylor’s “heavy odds of six to one” is the ratio of 11 cases found to 1.8 expected for three customs together. It is not the odds that a cause exists.

**The base matters.** All 66 avoiding peoples lie among the 282 whose residence is recorded, none among the other 68. For the question of residence, 282 seems the better base. Then the first link weakens to 14 against 10.4, and the second grows to 9 against 22.5.

**From table to history.** Tylor assumed that avoidance begins only where the two sides live in contact, and lasts on for a time when that ends. Avoiding the wife’s family is found also where the couple lives with the husband’s. Avoiding the husband’s family is absent where the couple lives with the wife’s. From this Tylor read an order: her family, then removal, then his home.`,
      caption: String.raw`**Deal by chance:** press *Deal once* a few times, then *Deal 500 times*, and see how often luck does what Tylor found. Change the base from 350 to 282 and look again. Then try *removes later*: here lies the strongest surplus, for which Tylor printed no chance value. **Galton’s question:** move the slider until one listed people in two, then in six, is an independent case. Which links survive? The base you chose stays in force. **Read as history:** turn Tylor’s order upside down, as Tylor suggests, and read the contradictions. Then look for a second order that passes, and switch the two assumptions off one after the other.`,
      scope: String.raw`**The data** are reports by missionaries, officials and travellers under colonial rule. The paper does not list which people is in which cell. We therefore merge invented relatives, all families equally large, and nobody can redo the real merging from the paper. Customs of living peoples are described here as they were reported before 1889. Tylor’s words for them, such as “savage”, belong to that time.

**Bases.** The numbers 45 (husband avoids), 53 (with 8 mutual cases) and 13 (wife avoids) are different counts, and we name the one in use. Tylor printed 9 where $65\times45/350$ is 8.4. For naming a parent after the child, which Tylor called *teknonymy*, there are 31 peoples; 22 of them fall among the 132 where the couple lives at first or always with the wife’s family. The text gives $65+76=141$ for that group, and the difference is not explained.

**Chances** count one side only and assume independent peoples. With the 53 the first link has chance 0.08 even out of 350. In the second part we use $\chi^2$ with its two-sided 5% line at 3.84.

**The order.** The check of six orders is ours. Tylor discusses the order shown first and its reversal (p. 252), and adds that the maternal stage is not meant as the first state of mankind. Layers and fossils are Tylor’s image too, though used of other customs (p. 256). That all peoples move along one line of stages is an assumption that later anthropology gave up.

**Fact and reason.** Tylor calls the connection “a scientific fact”, so far as the data prove sound, and the reason for it “less solid ground”: a husband in the wife’s house might be treated as a stranger. In the discussion Flower also asked whether the units compared are of equal value. Galton praised the work and did not claim to refute it.`,
      viz: tylorViz,
    },
    {
      num: '1.11', kind: 'Hypothesis', name: 'Human universals (contested)',
      deps: ['anthro-1.7', 'anthro-1.9', 'behav-6.9'], tags: ['universals', 'definitions', 'evidence'],
      credit: 'Donald E. Brown, Human Universals (1991); contested',
      refs: ['OpenStax, Introduction to Anthropology, §1.4 (syllabus guide; not read for this page)', 'Eriksen, Small Places, Large Issues: nature and society (syllabus guide; not read for this page)', 'Brown 2017, reflections on Human Universals (in part); the list as printed in Pinker 2002', 'Yong & Li 2022, Culture and Evolution 19(1), 22–40 (in part)', 'Scheidel, project page on close-kin marriage (2003, 2009)', 'Mehr et al. 2019, Science 366, eaax0868 (summary only)'],
      links: { 'Brown looks back (2017)': 'https://literary-universals.uconn.edu/2017/06/25/human-universals/', 'the list': 'https://condor.depaul.edu/~mfiddler/hyphen/humunivers.htm', 'on the Mosuo': 'https://researchonline.jcu.edu.au/83511/7/83511.pdf', 'Scheidel on Roman Egypt': 'https://web.stanford.edu/~scheidel/incest.htm', 'music, journal summary': 'https://api.crossref.org/works/10.1126/science.aax0868', 'D-PLACE data set': DATA },
      statement: String.raw`A **universal** is a claim about every human society. How it stands up to counterexamples depends on its words.

(a) “Every society *has* a $D$.” If a wider definition $D'$ includes all of $D$, then every exception to $D'$ is an exception to $D$. Widening can remove exceptions, never add any, and the claim says less.
(b) “Every society *forbids* all of $D$.” Here a wider $D'$ makes the claim say **more**, and exceptions can only be added.

A claim that no imaginable society could break is empty.

(c) If a random sample of $n$ independent societies shows no exception, the true share of exceptions may still be, with 95% confidence, up to
$$1-0.05^{1/n},$$
which is 4.9% for $n=60$ and 1.0% for $n=299$.`,
      idea: String.raw`Donald Brown’s list of 1991 names, among many others, cooking, marriage, music and the avoidance of incest. Two senses hide in the word: *without known exception*, and *more often than chance in unrelated peoples*. Brown reports the second as Christoph Antweiler’s.

Marriage shows the trade. Ask for a shared home, and the traditional walking ties of the Mosuo in south-west China (*tisese*) are an exception: partners usually keep separate homes. Accept any tie that lasts, and they may count, but then the claim says much less.

A ban turns the direction round. “All societies forbid marriage of brother and sister” meets Roman Egypt. “All societies forbid at least one of the four kinds of marriage on our list” meets no known exception on this page, and says little. With only parent and child, and brother and sister, on the list, even that weak claim is contradicted by Zoroastrian teaching.

A universal is also no proof of an inborn trait. Cooking is on the list, and Brown calls it strictly cultural. Nor does an exception disprove a tendency.`,
      caption: String.raw`**“Every society has …”:** each card is an imaginable society; red ones could not exist if the claim were true. Switch the four conditions on and off and watch the claim gain or lose content. Keep only *meant to last*: now a reading decides whether the Mosuo are an exception. Switch everything off. **“Every society forbids …”:** begin with brother and sister, then add cousins. Change *all of these* to *at least one of these* and see the direction flip. **No exception found:** check other societies several times. How often does a clean record hide the exceptions you set? Then let the societies be related.`,
      scope: String.raw`**The measure of content** is ours: sixteen imaginable societies from four yes-or-no features, all counted alike. For “at least sometimes” we count all sets of such ties. Real societies are not drawn from this board.

**Mosuo.** About 40,000 people. Yong and Li, writing as outsiders about *traditional* practice, report no contract, separate homes and children raised with the mother’s brothers, and say that the word marriage is “somewhat of a misnomer”. We take these as three times *no*. They also report that partners tend to stay with one person at a time, and that formal marriage is now more common near the lake. Whether a walking tie is “meant to last” we leave to you.

**Roman Egypt.** One in five attested couples in the census papyri of Middle Egypt, mostly of the second and early third century, were brothers and sisters (Bagnall and Frier 1994, reported by Scheidel). Whether they were siblings by birth is disputed: Huebner (2007) questions it. We did not read these works. Zoroastrian texts praised marriage between close kin; accounts of the practice come from outsiders, some of them hostile, so the page shows only the teaching.

**Cousins.** In the Ethnographic Atlas 406 of 1,042 coded societies allow marriage with at least one kind of first cousin (our count; D-PLACE, Kirby et al. 2016, CC BY-NC 4.0). “First cousins” on the list means all kinds. Where a record says nothing about the kin on the list, or we have not coded it, the page prints *not known*. For uncles and nieces Scheidel mentions societies that allow it, without a named case that we could place.

**The limit in (c)** needs a random sample and independent societies; ethnographers never had either. In our picture relatives always agree.

**The list is not closed.** Brown would “rethink counting the Oedipus Complex as universal”. For music, Mehr and others (2019) found it in every society of their sample, and more variation in musical behaviour within societies than between them: both are results of one study.`,
      viz: universalViz,
    },
  ],
};
