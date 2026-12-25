// Media, chapter 1, part c: 1.9 to 1.11. Views in ch01c.viz.js, models in ch01c.model.shared.js, catalogue counts in ch01c.data.shared.js.
import { booksViz, essayViz, lostViz } from './ch01c.viz.js';

const BOUND = 'https://doi.org/10.1111/biom.12200', BOOKS = 'https://doi.org/10.1126/science.abl7655', CATALOGUE = 'https://github.com/mikekestemont/forgotten-books', DUTCH = 'https://ceur-ws.org/Vol-2723/short10.pdf', TREES = 'https://arxiv.org/pdf/2505.19246', EPICS = 'https://arxiv.org/pdf/2210.16577';

export default {
  collection: 'media', chapter: 1,
  items: [
    {
      num: '1.9', kind: 'Model', name: 'Estimating the works that are lost',
      deps: ['ecol-8.4', 'media-1.7'], see: ['media-1.11'], tags: ['manuscripts', 'survival', 'unseen species', 'Chao1'], credit: 'Anne Chao, 1984 (the estimator); Kestemont and others, 2022 (applied to six literatures)',
      refs: ['Kestemont et al. 2022, Forgotten books (accepted manuscript read)', 'Chiu, Wang, Walther & Chao 2014, Biometrics 70, 671–682, sections 1–3', 'Kestemont & Karsdorp 2020, CHR 2020 (closing section)', 'Chao 1984, Scand. J. Stat. 11, 265–270 (not read; known from the works above)'],
      links: { 'the bound and its proof': BOUND, 'Forgotten books': BOOKS, 'doubts about random loss': DUTCH },
      statement: String.raw`A work is lost when its last copy is gone. Suppose $S$ works are still known from $n$ surviving copies. Let $f_1$ of them survive in **one** copy and $f_2$ in **two**. The Chao1 rule estimates how many works there were:
$$\hat S=S+\frac{n-1}{n}\,\frac{f_1^2}{2f_2}.$$
If $f_2=0$, put $f_1(f_1-1)/2$ in place of the last fraction.

Let $f_0$ be the number of lost works. If the $n$ surviving copies are **independent draws**, each hitting a given work with a fixed chance, then on average
$$\mathrm E f_0\ \ge\ \frac{n-1}{n}\,\frac{(\mathrm E f_1)^2}{2\,\mathrm E f_2},$$
with equality when all works have the same chance. So the rule gives a least number of losses, in expectation. One sample can lie above the truth. If copies were destroyed in another way, the bound can fail.`,
      idea: String.raw`Works that are nearly invisible betray themselves. If many are seen once and few twice, many more must have been missed. One number is not enough: 40 single works mean little until we know how many pairs stand beside them.

The proof uses the Cauchy–Schwarz inequality. If work $i$ has chance $p_i$, then $(1-p_i)^n$ is its chance to be missed; chances to be seen once or twice contain $p_i$ and $p_i^2$. The product of the first and last sums is at least the square of the middle one.

**Uneven copying hides losses.** Rare works, most of them lost, are swamped by the famous ones, and the bound lies far below the truth.

**A small stock breaks the bound.** Suppose each tale had exactly two copies and each copy survives with chance $p$. The chances of 0, 1 and 2 copies are $(1-p)^2$, $2p(1-p)$ and $p^2$, so $f_1^2/2f_2$ tends to $2(1-p)^2$: twice the true loss, whatever $p$ is. With $N$ copies each, the factor is $N/(N-1)$. Taking copies away from a small stock is not the same as drawing independently.`,
      caption: String.raw`**Guess the lost tales:** you see only what survived, as a real scholar would. Set your guess, then uncover. Choose *evenly*: with very many tales the rule would be about right. *Very unevenly* makes it usually miss most losses. Now choose *every tale equally often* with 2 copies: with very many tales it would count twice what was lost, and a single tradition can miss by much more. **Test the rule 400 times:** go back to *unevenly* and 12 copies. The truth is always 200. Compare the spread of the runs with the gap between the median and the truth. Let a tenth of the copies be filed as unknown tales, and the estimate rises. **Burn whole libraries:** slide the home share from 0 to 100%. When all copies of a tale stood in one place, a fire removes tales without leaving singles behind.`,
      scope: String.raw`**Everything here is invented:** tales, copies, fires. The estimator is real; the point is to test it where the truth is known. Our simulation gives every tale at least one copy. The patterns of copying have the same average: exactly equal; one copy plus a Poisson number; a geometric number; and one plus a negative binomial number with shape 0.2, where many tales have a single copy and a few have very many.

**Some results at 12 copies per tale and 10% survival,** for 200 tales: evenly 140 seen and an estimate of about 200; unevenly 114 and 166; very unevenly 76 and 123. In a single run with uneven copying the middle 90% of estimates still spans from about 140 to 205. Very uneven copying does not always err low: at 40% survival the rule tends to about 235. Many tales then had only one copy, and the small-stock effect wins.

**A dispute about words.** Kestemont and others call the bound “universally valid”. That holds for independent draws from any distribution. It does not hold for every way of losing copies, as the case of two copies shows.

**Fires.** Losing whole libraries does little harm to the estimate if copies are scattered. With uneven copying, 90% of copies at home and 4 of 20 libraries left, the median estimate falls to about 130 over many fires (the 60 fires of a run give a rougher value); with everything at home, to about 40. Two members of the same team had already called the assumption of random loss problematic (Kestemont and Karsdorp 2020).

**Errors in catalogues** work the other way. Two parts of one tale filed as two unknown works add false singles, and $f_1$ enters squared.`,
      viz: lostViz,
    },
    {
      num: '1.10', kind: 'Paper', name: 'The Consequences of Literacy',
      paper: { authors: 'Jack Goody and Ian Watt', year: 1963, title: 'The Consequences of Literacy', venue: 'Comparative Studies in Society and History 5 (3): 304–345', doi: '10.1017/S0010417500001730' },
      introduces: ['media-1.4'],
      deps: ['media-1.1', 'tech-3.6'], see: ['epi-4.6'], tags: ['literacy', 'oral tradition', 'writing', 'anthropology'], credit: 'Jack Goody and Ian Watt, 1963',
      refs: ['Goody & Watt 1963, pp. 304–316, 330–335 and 343–345 read, the rest searched', 'Scribner & Cole 1978, Harvard Educational Review 48(4), pp. 451–457', 'Leach 1988, Word of Mouth, London Review of Books 10(5)', 'Cole & Cole 2006, Rethinking the Goody Myth', 'Vansina 1978, History in Africa 5, pp. 351–354', 'Gough 1968 (not read; known from Cole & Cole); Halverson 1992 and Street 1984 (not read)'],
      links: { 'the essay': 'https://doi.org/10.1017/S0010417500001730', 'the Vai tests': 'https://lchc.ucsd.edu/People/MCole/LiteracyColeScribner.pdf', 'Leach, 1988': 'https://www.lrb.co.uk/v10/n05/edmund-leach/word-of-mouth', 'a defence of Goody': 'https://lchc.ucsd.edu/People/MCole/RethinkingtheGoodyMyth.pdf', 'Vansina, 1978': 'https://doi.org/10.2307/3171497' },
      statement: String.raw`Goody and Watt ask what changes when a society writes. Their argument has three steps.

- **Without records** the past is kept in memory. What no longer matters tends to be forgotten or changed, without anyone noticing.
- **With records** an old version stands beside the new one. The past is set apart, contradictions show, “historical enquiry becomes possible”, and doubt can grow.
- **With an easy script** many can take part. The essay finds this first in Greece, where an alphabet spread, and sees word signs, as in China, as leaving writing to a few.

The first step rests on two cases. The others are mostly argued. The essay says that the alphabet’s part, as cause or necessary condition, can hardly be determined (p. 332). It rejects a radical split between “primitive” and “civilised” minds (pp. 344–345).`,
      idea: String.raw`The argument is about **comparison**. Nobody can see that a story has changed if the earlier version is gone. A written copy makes the change visible; what people do with it is another matter.

It helps to separate three questions. What does writing do to a **person**? What does it make possible for an **institution**, such as a court or a school? And what did it in fact **cause** in one place, such as Greece? Evidence for one is not evidence for the others.

Sylvia Scribner and Michael Cole tested the first question. In earlier studies reading and schooling always came together. Among the Vai of Liberia many men learn a script of their own without school. Reading it did not improve sorting or verbal reasoning; schooling did. But it brought small gains in some tasks about language, and large ones in explaining a game to somebody. They concluded that particular uses train particular skills. This narrows claims about minds. Whether archives change what a society can compare is not touched by it.`,
      caption: String.raw`**Sort the claims:** twelve claims, in the words of the essay, with what stands behind them. Decide for each: is there a case, an argument, or neither? Then compare with our reading. There is no score; the borders can be drawn otherwise. **Narrow a claim:** the Vai tests already lie on the broad claim about reasoning. Move to the essay’s wording, then to the narrow one, and see what the same tests do to each. Read the other evidence, lay it on, and change the topic. Which wording would you still sign? **Reading or school?** All scores are invented. The orange band holds every pair of effects that the earlier design allows. Switch on the Vai design to cut it. Then give the script readers a head start of 10 points and watch the answer go wrong.`,
      scope: String.raw`**Our labels are judgements.** “Shown” means that the essay sets two dated versions side by side; “argued”, that it gives reasons; “assumed”, that a needed fact comes without evidence. The strongest and the narrowest wordings are ours. The essay does not say “always”, and we do not claim that it does. The pages are those of the journal.

**The two cases.** The Gonja story rests on Goody’s unpublished field notes. For the Tiv, the lists written by British officials and the spoken ones may have had different uses; the essay itself says that neither side saw what was happening.

**China.** The essay counts signs, not readers. Edmund Leach (1988) thought Chinese literacy wide from an early date, and named printing as a cause; Kathleen Gough had pressed the case of China and India in 1968. None of the sources we read gives a rate.

**The Vai study** covered more than 700 adults. That tests of living persons cannot decide what writing did over centuries is our inference. The authors make a related point about earlier theories, not about their own test. People were not assigned to learn the script, hence the head start in our model. Our model is not their data: it adds the two effects and gives scores a spread of 12 points.

**In defence of Goody.** Michael Cole, of the Vai study, and Jennifer Cole call the picture of a technological determinist a myth: from the start Goody tied the effects of writing to the society around it. Leach saw growing doubt in the later books; Goody found that a long recitation of the LoDagaa, the Bagre, varied much from telling to telling. John Halverson and Brian Street are well-known critics whom we have not read.`,
      viz: essayViz,
    },
    {
      num: '1.11', kind: 'Paper', name: 'Forgotten books',
      paper: { authors: 'Mike Kestemont, Folgert Karsdorp, Elisabeth de Bruijn, Matthew Driscoll, Katarzyna A. Kapitan, Pádraig Ó Macháin, Daniel Sawyer, Remco Sleiderink and Anne Chao', year: 2022, title: 'Forgotten books: The application of unseen species models to the survival of culture', venue: 'Science 375 (6582): 765–769', doi: '10.1126/science.abl7655' },
      introduces: ['media-1.9'],
      deps: ['ecol-8.4'], see: ['media-1.9'], tags: ['manuscripts', 'medieval literature', 'survival', 'Chao1'], credit: 'Kestemont, Karsdorp, de Bruijn, Driscoll, Kapitan, Ó Macháin, Sawyer, Sleiderink and Chao, 2022',
      refs: ['The accepted manuscript, main text and Table 1; not the printed version or its supplement', 'Code and data of the paper, six spreadsheets', 'Camps, Randon-Furling & Godreau 2025, arXiv:2505.19246, section 4.2', 'Camps & Randon-Furling 2022, arXiv:2210.16577 (abstract and results)', 'Kestemont & Karsdorp 2020, CHR 2020 (closing section)'],
      links: { 'the paper': BOOKS, 'data and code': CATALOGUE, 'a model of copying and loss': TREES, 'the French epics': EPICS, 'the Dutch pilot study': DUTCH },
      statement: String.raw`How much heroic and chivalric fiction of about 600 to 1450 is lost? The authors treat works as species and surviving manuscripts as sightings, and apply the Chao1 rule to six literatures:
$$\begin{array}{lrrrrr}&S&f_1&f_2&\hat S&S/\hat S\\ \text{Dutch}&75&45&13&152&49\%\\ \text{English}&69&42&8&179&39\%\\ \text{French}&222&90&21&415&54\%\\ \text{German}&128&36&19&162&79\%\\ \text{Icelandic}&117&44&28&151&77\%\\ \text{Irish}&188&69&54&232&81\%\end{array}$$
$S$ works are known, $f_1$ in one document, $f_2$ in two; $\hat S$ is the estimate. For all six pooled, 799 of an estimated 1,170 works survive: 68%, with a 95% range of 63 to 74%. Because the rule gives a least number of losses, these shares are **upper** bounds on survival.`,
      idea: String.raw`The survival share depends only on how the known works are spread:
$$\frac{S}{\hat S}\approx\frac{1}{1+\dfrac{(f_1/S)^2}{2\,f_2/S}}.$$
Few singles beside many pairs mean a high share. Irish and Icelandic have almost as many single works as French (37 and 38% against 41%) but far more pairs. German has the fewest singles, 28%.

The authors explain the Irish and Icelandic scores by **evenness**: where manuscripts are spread evenly over works, losing manuscripts at random costs fewer works. They compare this with life on islands. The data show the evenness, not its cause. English belongs to an island too and scores lowest; German does not and scores as high as Icelandic. A rival reason is time: the paper itself says that copying by hand went on into modern times in Ireland and Iceland.`,
      caption: String.raw`**Six literatures:** each bar is all works that once existed, by the estimate. Compare the ranges: English and Dutch cannot be told apart. Give four English single works a second document: the share jumps from 39 to 54%. In the second picture the point moves across the lines. **Lose more at random:** the bold curve shows what the rule says from fewer documents. It bends down for French and hardly for Irish. The dashed line is a check with a known answer: these works exist, so an estimate below it is wrong. **Close a library:** the largest holder is already closed. Compare the purple point with the grey band. For English and Icelandic it stays inside; for Irish it lands right at the upper edge. Then open it again and close another holder.`,
      scope: String.raw`**The data** are the authors’ spreadsheets (CC BY-SA 4.0). We dropped titles and shelf marks and counted, for each work, the documents in the three largest libraries and elsewhere; the derived table has the same licence. A document divided between libraries counts as elsewhere. Different names and spellings of one library were joined: in Reykjavík 167 documents are listed under the Arnamagnæan Collection and 12 under the Árni Magnússon Institute, which keeps it. All figures in the table were recomputed. Library names are translated.

**The ranges** cover chance alone, by the usual log-normal formula. They do not cover a wrong assumption or a different way of counting works: “Aiol (1)” and “Aiol (2)” are two entries, and splitting versions makes singles. Deleting all single works would test nothing: with $f_1=0$ the rule returns 100% for everybody.

**Manuscripts.** The paper also estimates that 9% of documents survive, 3,648 of 40,614. That number is the least count of documents needed to see every work once. It is not a count of the books that were made. The authors compare it with 7% from old library catalogues, and call such figures problematic: few catalogues, from protected collections.

**Modern libraries collected these books;** they did not produce them. Closing one tests the arithmetic, not a medieval fire. The grey band holds the middle 90% of 200,000 random losses, so one literature in ten may fall outside by chance.

**Another model.** Jean-Baptiste Camps, Julien Randon-Furling and Ulysse Godreau (2025) let manuscripts be copied and destroyed over time. For Old French they find that 40 to 50% of works and about 1% of manuscripts survive, close to 54% for works but lower than 5.4% for manuscripts. In their simulated worlds Chao1 overstates survival twofold, because most lines die early and leave no trace. They add that real counts have a different shape, so the factor of two must not be applied to the real French figure. For the epics alone, Camps and Randon-Furling (2022) proposed 22%.

**An unclear sentence.** The manuscript says that the ratios offer “an upper bound on the loss”, and goes on that even more may have been lost. Only the second half agrees with a least number of losses; we follow it.`,
      viz: booksViz,
    },
  ],
};
