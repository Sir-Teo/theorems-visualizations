import { boundViz, kraftViz, languageViz, razorViz, searchViz } from './ch07c.viz.js';

const SREBRO = 'https://home.ttic.edu/~nati/Teaching/TTIC31120/2016/Lecture3.pdf', KRAFT = 'https://dspace.mit.edu/handle/1721.1/12390', VOTES = 'https://archive.ics.uci.edu/dataset/105/congressional+voting+records', LANGFORD = 'https://www.jmlr.org/papers/volume6/langford05a/langford05a.pdf';
const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/copy.html', OCCAM = 'https://arxiv.org/pdf/2312.13842', RULE = 'https://arxiv.org/pdf/2608.04049', GRUNWALD = 'https://arxiv.org/pdf/math/0406077';

export default {
  collection: 'ml', chapter: 7,
  items: [
    {
      num: '7.5b', kind: 'Definition', name: 'Prefix-free description languages',
      deps: [], see: ['info-4.1'], tags: ['description language', 'prefix-free', 'weights on hypotheses'], credit: 'The prefix condition: L. G. Kraft, 1949 (MIT M.S. thesis). As a language for hypotheses: after Shalev-Shwartz and Ben-David, §7.3',
      refs: ['UML §7.3', 'Kraft 1949, p. 21', 'Srebro 2016, lecture 3', 'UCI Congressional Voting Records (data)'],
      links: { book: BOOK, thesis: KRAFT, lecture: SREBRO, data: VOTES }, verify: true,
      statement: String.raw`Let $\mathcal H$ be a set of hypotheses. A **description language** is a map $d$ that gives every $h\in\mathcal H$ a finite string $d(h)$ of zeros and ones, its name. Different hypotheses have different names. The language is **prefix-free** if no name is the beginning of another name:
$$\begin{aligned}&h\ne h'\ \Longrightarrow\\ &d(h)\text{ is not a prefix of }d(h').\end{aligned}$$
Write $|h|$ for the length of $d(h)$ in bits. The **weight** of $h$ is
$$w(h)=2^{-|h|}.$$
Such an $\mathcal H$ is finite or countable, since there are only countably many strings. The empty string can be a name only if it is the only one.`,
      idea: String.raw`Think of a reader who receives names one after another, with no gaps. In a prefix-free language the reader knows at once when a name is complete, because nothing longer begins with it. So a name must carry its own end.

In the tree of all strings a name is a point, and everything below that point is lost for other names. A short name takes much: one bit takes half the tree, five bits take 1/32. This makes length a price, and the weight $2^{-|h|}$ is what was paid. Lesson 7.6 shows that the prices can never add up to more than 1. That is just what weights need in order to share out a failure probability $\delta$ among infinitely many hypotheses (7.4).

Which hypothesis gets the short name is free. The definition does not ask that it be simple, or likely.`,
      caption: String.raw`**Hand out names:** build a string with the buttons, or tap a point of the tree. 110 is rejected, since 1100 is taken; try 111. Then use up the whole tree, so that the weights sum to 1.

**Where does it end?** Type a program and move the reader. In the bare text it may end anywhere. Both other languages mark the end, at a price. For long programs, writing the length in front is much cheaper than a flag before every bit.

**A language for lists:** the names used in 7.7. Add rules and see a name grow by 7 bits and more. Then change the way in which the number of rules is written: some lengths gain weight and others lose it.`,
      scope: String.raw`In the book each hypothesis has one name. If a language offers several, count the shortest.

**Plain texts** of any length are not prefix-free, for “ab” begins “abc”. An end marker repairs it. With bytes it costs 8 bits and the use of one byte value.

**The language for lists** serves decision lists on the positions of members of the US House on 16 key votes of 1984, each y, n or ? (neither recorded). First comes the number of rules $k$, written as Elias’s gamma code of $k+1$. Each rule takes 6 bits for one of 48 tests and 1 bit for its answer, and 1 bit gives the answer for everyone else. That makes 2, 11, 18 and 27 bits for 0 to 3 rules, and the weights sum to 0.704. The rest is waste: 16 of the 64 test numbers mean nothing. With 4 bits for $k$ the language ends at 15 rules.

The three languages of the second view are examples of ours. Whether a code can be decoded at all without this condition is the subject of info-4.1.`,
      viz: languageViz,
    },
    {
      num: '7.6', kind: 'Lemma', name: 'Kraft inequality',
      deps: ['ml-7.5b'], see: ['info-4.3', 'info-4.4'], tags: ['Kraft inequality', 'prefix-free', 'coin tossing'], credit: 'L. G. Kraft, 1949 (MIT M.S. thesis), with an analysis Kraft credits to R. M. Redheffer; for uniquely decodable codes: B. McMillan, 1956',
      refs: ['UML §7.3', 'Kraft 1949, pp. 20–23 and 26–27', 'McMillan 1956 (not read; its statement as in info-4.4, after Cover and Thomas, §5.5)'],
      links: { book: BOOK, thesis: KRAFT },
      statement: String.raw`Let $S$ be a **prefix-free** set of strings of zeros and ones, finite or countable. Then
$$\sum_{\sigma\in S}2^{-|\sigma|}\ \le\ 1,$$
where $|\sigma|$ is the length of $\sigma$. The sum is the probability that a fair coin, tossed again and again, ever spells a string of $S$.

**A converse, for lengths.** If $\ell_1,\ell_2,\dots,\ell_n$ are whole numbers $\ge1$ with
$$\sum_i2^{-\ell_i}\le1,$$
then *some* prefix-free set has exactly these lengths. It does not follow that a given set with sum at most 1 is prefix-free: $\{0,01,11\}$ has sum 1, and 0 begins 01.`,
      idea: String.raw`Toss a fair coin and write 0 or 1 each time. Stop as soon as the tosses spell a string of $S$; perhaps that never happens. A given $\sigma$ of length $|\sigma|$ appears with probability $2^{-|\sigma|}$. If $S$ is prefix-free, one endless sequence of tosses cannot begin with two strings of $S$, as the shorter would begin the longer. So the events exclude each other, and probabilities of such events add up to at most 1. What is missing is the chance that no string ever appears.

**The converse.** Order all endless sequences like the numbers from 0 to 1. A word of length $\ell$ owns a block of length $2^{-\ell}$ that starts at a multiple of $2^{-\ell}$. Place the longest blocks first, from left to right without gaps. Before each step the used part is a whole number of blocks of the present size, so the next block fits exactly behind it, as long as the total stays within 1.`,
      caption: String.raw`**Toss a coin:** each column is a sequence of tosses, read downwards; the purple cells are the last experiment. Raise the number of experiments: the gold dots settle at the ends of the bars. Compare the first code, sum 15/16, with the second, sum 1.

**Count the claims:** each word claims all sequences that begin with it. The orange area is the sum. Take {0, 1, 00}: a stretch is claimed twice and the sum is 1.25. Now {0, 01, 11}: again a double claim, yet the sum is 1, because another stretch is empty.

**From lengths to words:** 00 stands already, and the gold frame points at 10. Place it. There is no whole half left for the one-bit word, although the sum is 1. Take one back, or build it shortest first. The last set, 1, 2, 2, 3, has sum 9/8 and can never fit.`,
      scope: String.raw`The proof works for countably many words. The pictures use at most 8 words of at most 6 bits. The finite runs illustrate the lemma; they do not prove it.

The bar in the first view cannot pass 1 for a prefix-free code. It passes 1 for the last code because that code breaks the condition, and then the bars are no longer the chances of the words.

**Credit.** Kraft’s thesis introduces the counting as “analysis due to R. M. Redheffer” and treats finite codes. Page 21 counts how many words of each length are still free once the shorter ones are chosen, and page 23 takes all sets of lengths within the inequality as possible codes. That is the converse. McMillan’s theorem of 1956 is a different step: the same inequality holds for every uniquely decodable code (info-4.4). It is not needed for 7.7.

**A use.** If all names have at most $L$ bits, there are at most $2^L$ hypotheses, because each has weight at least $2^{-L}$.`,
      viz: kraftViz,
    },
    {
      num: '7.7', kind: 'Theorem', name: 'The MDL bound: short descriptions generalize',
      deps: ['ml-7.6', 'ml-7.4', 'ml-4.5'], see: ['info-4.3'], tags: ['minimum description length', 'generalization bound', 'decision lists'], credit: 'This form: Shalev-Shwartz and Ben-David, Theorem 7.7. A sharper relative is the “Occam’s razor bound” in Langford, 2005, who traces it to Blumer et al., 1987, and McAllester, 1999',
      refs: ['UML §7.3', 'Srebro 2016, lecture 3', 'Langford 2005, §4.1', 'Blumer et al. 1987 and McAllester 1999 (not read; known from Langford)', 'UCI Congressional Voting Records (data)'],
      links: { book: BOOK, lecture: SREBRO, tutorial: LANGFORD, data: VOTES, licence: 'https://creativecommons.org/licenses/by/4.0/' },
      statement: String.raw`Let $\mathcal H$ be countable, let the loss take values in $[0,1]$, and let $d$ be a prefix-free language for $\mathcal H$ (7.5b), **fixed before the sample is seen**. Then for every distribution $\mathcal D$, every $m\ge1$ and every $\delta\in(0,1)$, with probability at least $1-\delta$ over $m$ independent draws $S$ from $\mathcal D$, **all** $h\in\mathcal H$ at once satisfy
$$\begin{aligned}L_{\mathcal D}(h)&\le L_S(h)\\&\ +\sqrt{\frac{|h|\ln2+\ln(2/\delta)}{2m}}\end{aligned}$$
Here $L_{\mathcal D}$ is the true risk, $L_S$ the average loss on the sample and $|h|$ the length of the name in bits. The book prints $|h|$ in place of $|h|\ln2$. That is also valid, and a little weaker.`,
      idea: String.raw`Give the hypothesis $h$ the share $\delta_h=2^{-|h|}\delta$ of the allowed failure. For one fixed $h$, Hoeffding’s inequality (4.5) says that $|L_{\mathcal D}(h)-L_S(h)|$ exceeds
$$\sqrt{\frac{\ln(2/\delta_h)}{2m}}$$
with probability at most $\delta_h$. By Kraft’s inequality (7.6) all the shares together are at most $\delta$. So, but for a chance $\delta$, no hypothesis goes beyond its own margin, in either direction. Now put $\ln(1/2^{-|h|})=|h|\ln2$ into the root. This is the bound of 7.4 with every hypothesis as a layer of its own.

So a long name pays with a wider margin. Twice the length needs about twice the data for the same margin, once the length outweighs $\ln(2/\delta)$. The bound does not say that hypotheses with long names are bad. It says that this argument can promise less about them.`,
      caption: String.raw`The question here: how far can a list be trusted, however it was found? Which list to choose is the question of 7.7a.

**Write a list:** set the test of a rule and what it says, then press the button for the best list of that length. A second rule saves no mistakes and costs a wider penalty. With three rules the best list makes 16 mistakes, not 19, and still has the higher bound.

**Is the promise kept?** Each dot is a sample drawn from the 435. The best list looks better in its sample than it is, and more so in small samples: lower $m$. Purple shows, in every sample, the one list that was flattered most. The penalty must cover that one too, so for the chosen list it is loose. The readout gives the share of $\delta$ that belongs to all lists of this length together.

**Data for a promise:** lengthen the name and see the sample grow in step. If a list makes no mistake in the sample, far fewer examples are enough.`,
      scope: String.raw`**A demonstration, not a forecast.** The data are the 16 key votes of the whole US House of 1984: 267 Democrats and 168 Republicans. They are a complete house, no random sample, so nothing here speaks about other members. In the first view the formula is only being evaluated, with $m=435$. In the second we draw at random from the 435, so there the theorem applies, and the risk in the whole House is known exactly. If one half is judged by the other half instead, the theorem makes no promise about that other half.

**The page looks for the best list with the data in hand.** The bound allows this, because it holds for all lists at once. The language must not depend on the data.

**Upper bounds.** A bound of 1 or more says nothing. For the upper direction alone $\ln(1/\delta)$ is enough; Langford gives a sharper form with the binomial law. For a list without mistakes in the sample, $(|h|\ln2+\ln(1/\delta))/m$ is a bound (derived here from $(1-\varepsilon)^m\le e^{-\varepsilon m}$).

**Data:** Congressional Voting Records, UCI Machine Learning Repository, doi 10.24432/C5C01P, given by Jeff Schlimmer from the Congressional Quarterly Almanac, CC BY 4.0. We shortened the names of the votes and sorted the rows. In the source, y also covers members who were paired for or had announced that they were for, and n the same against. “?” means that neither was recorded. No member is named.`,
      viz: boundViz,
    },
    {
      num: '7.7a', kind: 'Algorithm', name: 'The minimum description length (MDL) rule',
      deps: ['ml-7.7'], see: ['ml-2.2'], tags: ['minimum description length', 'model selection', 'oracle inequality'], credit: 'This rule: Shalev-Shwartz and Ben-David, §7.3. The MDL principle: J. Rissanen, from 1978; close to it and earlier, the minimum message length of Wallace and Boulton, 1968',
      refs: ['UML §7.3 and Exercise 7.4', 'Grünwald 2004, §1.7', 'Sterkenburg 2026 (preprint), note 41', 'Rissanen 1978 (not read; known from Grünwald)', 'UCI Congressional Voting Records (data)'],
      links: { book: BOOK, tutorial: GRUNWALD, comment: RULE, data: VOTES }, verify: true,
      statement: String.raw`**Fixed beforehand:** a countable class $\mathcal H$, a prefix-free language with lengths $|h|$, and $\delta$. Write
$$p(\ell)=\sqrt{\frac{\ell\ln2+\ln(2/\delta)}{2m}}.$$
**Input:** a sample $S$ of size $m$. **Output:** a hypothesis $h_S$ with the least
$$L_S(h)+p(|h|).$$
**Search:** go through the names from short to long and keep the best score so far. Stop when $p$ at the next length is no smaller than that score: no longer name can win.

**Promise.** For a loss in $[0,1]$ and independent draws, with probability at least $1-\delta$, for **every** $B$ that is long enough for at least one name,
$$L_{\mathcal D}(h_S)\le L_{\mathcal D}(h_B)+2\,p(B),$$
where $h_B$ is a best hypothesis among those with names of at most $B$ bits.`,
      idea: String.raw`**Why it stops.** Training error is never negative, so the score of $h$ is at least $p(|h|)$, and $p$ grows without limit. Only finitely many names are shorter than any given length. A minimum therefore exists, and the search finds it.

**Why the promise holds.** On the good event of 7.7 the sample and the truth differ by at most $p(|h|)$ for all $h$ at once, in both directions. Then
$$\begin{aligned}L_{\mathcal D}(h_S)&\le L_S(h_S)+p(|h_S|)\\&\le L_S(h_B)+p(B)\\&\le L_{\mathcal D}(h_B)+2\,p(B).\end{aligned}$$
The middle step is the choice made by the rule. The rule does not need to know $B$.

**Junk.** A padded name makes the same predictions, so its true risk is the same. Only its certificate gets worse. If the language also has the short name, that one counts.`,
      caption: String.raw`The question here: which list to choose, and when to stop looking? The votes are those of 7.7, and the score of a list is its bound there.

**Search and stop:** go up one length at a time. With one rule tried, lists of two rules must still be checked. After two rules the search may stop: the penalty for three rules alone is above the best score. Now make the sample 40 times as large, with the same shares: longer lists begin to pay, and this page cannot finish the search.

**Add junk:** write the same rule again and again. Each group of seven cells is one rule; dark cells are 1, pale cells 0. With 29 useless copies the good list scores worse than “always Democrat”.

**What the rule promises:** each dot compares the chosen list with the best one of limited length, on the whole House. They stay far below the orange line. Compare with “no rule”: the rule does much better than the best constant answer.`,
      scope: String.raw`**The votes** serve as a demonstration (7.7). In the first two views the 435 members are treated as if they were a sample. The larger sample with the same shares is a thought experiment; no such data exist. In the third view we draw at random from the 435 and let the rule choose among all 18 626 lists with at most two rules. Its stopping rule is not needed there.

**Fewest mistakes.** For 0 to 6 rules the best lists make 168, 19, 19, 16, 13, 9 and 9 mistakes; all lists were searched. At $\delta=0.05$ the list with one rule scores 0.158, and three rules cost 0.160 before their first mistake. The book’s penalty, with $|h|$ for $|h|\ln2$, gives 0.174 against 0.188 and the same winner.

**Cost.** Each further rule multiplies the search by 96. For arbitrary programs the shortest description cannot be computed, and the size of a compressed file is only a stand-in.

**Two things called MDL.** In statistics one minimises the length of the hypothesis **plus** the length of the data written with its help. Sterkenburg calls the present rule only loosely related to those methods. If several hypotheses have the same score, the result depends on the rule for ties; ours takes the shorter name, then the first in order.`,
      viz: searchViz,
    },
    {
      num: '7.7b', kind: 'Concept', name: 'Occam’s razor',
      deps: ['ml-7.7a'], tags: ['Occam’s razor', 'simplicity', 'language dependence'], credit: 'As a theorem about learning: Blumer, Ehrenfeucht, Haussler and Warmuth, 1987; here after Shalev-Shwartz and Ben-David, §7.3.1',
      refs: ['UML §7.3.1', 'Domingos 1999, abstract, §1 and §2.1', 'Sterkenburg 2025, §3.1', 'Grünwald 2004, §1.6', 'Li, Tromp & Vitányi (2002 preprint)', 'Blumer et al. 1987 (not read; known from Li et al. and Domingos)', 'Vapnik 1998 (not read; quoted by Sterkenburg)'],
      links: { book: BOOK, critic: 'https://homes.cs.washington.edu/~pedrod/papers/dmkd99.pdf', defence: OCCAM, mdl: GRUNWALD, length: 'https://arxiv.org/pdf/cs/0201005' }, verify: true,
      statement: String.raw`**Occam’s razor**, as advice: of two explanations that fit the data equally well, prefer the shorter.

**What is proved.** Fix a prefix-free language first and draw the data afterwards. If $L_S(h)=L_S(g)$ and $|h|<|g|$, then 7.7 gives $h$ the smaller *bound* on its true risk. The same guarantee needs fewer data for $h$ than for $g$.

**What is not proved.** That short hypotheses are more often true, or that here $L_{\mathcal D}(h)\le L_{\mathcal D}(g)$. Length belongs to the language, not to the hypothesis. Another language, also fixed beforehand, may exchange the two names. The two bounds then change places and the true risks stay as they are.

**The order carries the result.** If names are given after the data have been seen, the bound can be false every time.`,
      idea: String.raw`The proof of 7.7 shares out the allowed failure $\delta$ before the data arrive. A short name is a large share, and a large share means a narrow margin. It works like a list of bets handed in beforehand: only few hypotheses can have short names, so it would be a surprise if one of those few fitted by accident. Among millions of long names some will fit by accident.

It is therefore the **small number** of short names that does the work. Any small set chosen in advance would do as well, even a set of complicated hypotheses. For the same reason a name invented afterwards is worth nothing: the data have already chosen, among all possible hypotheses, the one to be honoured.`,
      caption: String.raw`**Swap the languages:** change from A to B. The bounds change places and the green lines stay. Move the true error of g above and below that of h: the preference does not notice. The further it is from the training error, the less likely is such a sample; the readout says when it is hardly possible. With 500 examples the long name has a bound above 1, so it says nothing.

**Name it afterwards:** a table that copies the coins has no mistakes. Under a one-bit name the formula certifies 0.148, but the true error is 1/2, and new coins usually show it. Then pick a table from a book printed before the tosses. A bigger book holds a table with fewer mistakes, but its name is longer. The orange curve stays above 1/2, as it should.`,
      scope: String.raw`Errors and names in the first view are invented: both hypotheses have a training error of 0.05. The warning about unlikely samples uses Chernoff’s bound, $e^{-m\,\mathrm{KL}(0.05\|L_{\mathcal D})}$, for one hypothesis fixed beforehand. In the second view the curves use the median number of mistakes of the best of $2^b$ random tables, from the binomial law, with $\delta=0.05$; which coins are wrong is drawn at random.

**Who holds what.** The book first says that a short explanation “tends to be more valid than a long explanation”, and then corrects this: there is “no inherent generalizability difference between hypotheses”.

Pedro **Domingos** separates two razors. The first prefers the simpler of two models that generalise equally well, because simplicity, above all being easy to understand, is good in itself; this they accept. The second expects the simpler of two models with equal training error to generalise better; this they call false, taken literally. They accept the theorem of Blumer and colleagues as mathematics, but hold that it speaks for small sets chosen in advance, not for simple models; ensembles, which are complex and often predict better, are one of their empirical arguments.

Tom **Sterkenburg** defends a limited razor: there is a reason to prefer simple *classes*, of low capacity, relative to the model one has chosen, but the length of a description gives no objective simplicity of single hypotheses.

Vladimir **Vapnik**, quoted there, wrote of the razor that counts parameters that it is “misleading and perhaps should be discarded in the statistical theory of inference”.

Peter **Grünwald** defends the preference for simple models in small samples as a strategy. In this view a strategy is clever or stupid, not true or false, and the refined MDL of statistics removes much of the arbitrariness of the code.

The history of the maxim, and its bond with William of Ockham, we have not checked.`,
      viz: razorViz,
    },
  ],
};
