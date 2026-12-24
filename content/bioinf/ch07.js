// Bioinformatics, chapter 7: 7.1 to 7.3. Views in ch07.viz.js, models in ch07a.model.shared.js. 7.4 to 7.6: ch07-b.js.
import { latticeViz, pairsViz, starViz } from './ch07.viz.js';

const DURBIN = 'https://www.mcb111.org/w06/durbin_book.pdf', SHAMIR = 'https://www.cs.tau.ac.il/~rshamir/algmb/98/scribe/pdf/lec05.pdf', CARRILLO = 'https://zenodo.org/records/1236134/files/article.pdf';
const BOOK = 'Durbin, Eddy, Krogh & Mitchison 1998, Biological Sequence Analysis', NOTES = 'Shamir, Algorithms for Molecular Biology, lecture 5 (Tel Aviv University, 1998)';

export default {
  collection: 'bioinf', chapter: 7, title: 'Multiple sequence alignment',
  summary: String.raw`Many related sequences written under one another show which positions hardly change, something a single pair cannot tell. The first question is how to score such an alignment. The second is how to find a good one: the exact table grows exponentially with the number of sequences. So the chapter turns to methods that give something up. A star of pair alignments keeps a proven bound on the cost. Progressive alignment follows a guide tree and is fast, but its early decisions stay frozen unless they are revised later. Profile hidden Markov models learn the family and align its members to it, from a start that can mislead.`,
  items: [
    {
      num: '7.1', kind: 'Concept', name: 'Multiple alignment and sum-of-pairs scoring',
      deps: ['bioinf-2.5'], see: ['bioinf-2.4', 'bioinf-2.7', 'bioinf-5.10'], tags: ['multiple alignment', 'sum of pairs', 'gaps'], credit: 'in common use by the 1980s; discussed by Carrillo & Lipman (1988) and Altschul (1989)',
      refs: [`${BOOK}, §6.2, pp. 139–142`, `${NOTES}, definitions 5.1–5.3`, 'Carrillo & Lipman 1988, SIAM J. Appl. Math. 48, 1073', 'Altschul 1989, J. Theor. Biol. 138, 297 (abstract; gap costs)', 'Altschul, Carroll & Lipman 1989 (sequence weights; not read, known from Durbin and others)'],
      links: { textbook: DURBIN, 'lecture notes': SHAMIR, 'Carrillo and Lipman 1988': CARRILLO, 'gap costs for many sequences': 'https://doi.org/10.1016/S0022-5193(89)80196-1', 'Pfam globin family': 'https://www.ebi.ac.uk/interpro/entry/pfam/PF00042/', 'UniProt entry of a globin': 'https://rest.uniprot.org/uniprotkb/P69905.fasta' },
      statement: String.raw`A **multiple alignment** writes $k$ sequences as $k$ rows of equal length by putting in gap signs. Without its gaps, each row is the sequence it came from. No column may consist of gaps only.
The **sum of pairs** scores a column with the symbols $m_1,\dots,m_k$ by comparing every two of them:
$$S(m)=\sum_{i<j}s(m_i,m_j).$$
Each gap sign against a letter costs a fixed amount $g$, and two gaps cost nothing:
$$s(a,-)=-g,\qquad s(-,-)=0.$$
Then two ways of adding up give one total: over all **columns**, or over all **pairs of rows**, each cut out as an alignment of its own:
$$\sum_{\text{columns}}S=\sum_{i<j}S(\text{rows }i,j).$$
No pair can do better than its own best alignment. So the sum of the best pair scores is an **upper limit** for the total.`,
      idea: String.raw`Think of a table with one line per pair of rows and one column per alignment column. The two ways of adding up are its two margins. For this, each entry must depend on its own column only, and a column where both rows have a gap must count zero, because it disappears when the pair is cut out.
That is why the fixed price per gap sign matters. If the first sign of a gap costs more than the next ones, as in bioinf-2.7, a column cannot know its price without looking at its neighbours.
The upper limit is often out of reach. The best alignment of rows 1 and 2 and that of rows 1 and 3 fix how rows 2 and 3 lie to each other, and this may not be how those two fit best.
The sum of pairs is simple, but it has **no model of descent** behind it. It treats each sequence as if it came from all the others. One mutation in an ancestor of four of eight sequences is charged sixteen times.`,
      caption: String.raw`Scores are used here: **high is good**. **Move the gaps:** press "move gap ▶" once. The total rises from 2 to 6, and nothing is better. Press again and it falls to 2. Choose "a run of equal letters" and move the gap: nothing changes until it leaves the run. In "pairs that disagree", the best total stays 2 below the limit. Then try to improve the globins: move gaps, add new ones, compare with "best alignment". **Add up twice:** the globins have a gap of two signs. While further gap signs are cheap, columns and pairs disagree. At 100% they meet. **One odd letter:** raise the number of sequences. The loss grows, but its share shrinks, though more leucines should make the glycine look odder. **One change in a tree:** compare "side by side" with "spread out". The cost stays at 16 while the number of changes needed goes from one to four.`,
      scope: String.raw`Scores in the short examples: match +1, mismatch −1, gap sign −2. The globins use BLOSUM62 with 8 per gap sign. They are pieces of 15, 13 and 15 letters from human haemoglobin α and β and myoglobin (UniProt P69905, P68871, P02144; CC BY 4.0). "Best possible" comes from the full table of bioinf-7.2.
With cheaper further gap signs, a total can still be defined as the sum over the pairs. What fails is adding up independent columns. Altschul (1989) treats gap costs for this case.
**The odd letter** uses BLOSUM50 (leucine with leucine 5, glycine with leucine −4); the example is from the textbook of Durbin and others. The share of the full score lost is $18/(5N)$. With three sequences it is 120%.
**The tree** counts the fewest changes by Fitch’s method (bioinf-5.10), at unit cost. That number depends on the tree; the sum of pairs does not look at a tree at all. Remedies in use are weights for the sequences and scores based on how mixed a column is. The second still treats sequences as independent.
**A higher score is not a truer alignment.** We took 70 globins of the Pfam seed family PF00042 (CC0) and scored the curated alignment, which was built by laying structures over one another: −16,491. Joining the same sequences one by one in one random order gave −7,297, a better score, but only 80% of the curated letter pairs, counted in columns that are filled in at least half of the rows. Other random orders gave better and worse scores than the curated one. A curated alignment is not certain either.`,
      viz: pairsViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Multidimensional DP is exponential in the number of sequences',
      deps: ['bioinf-7.1'], see: ['bioinf-2.1', 'bioinf-2.5', 'bioinf-2.10', 'algo-7.2'], tags: ['dynamic programming', 'complexity', 'Carrillo–Lipman bound'], credit: 'the bound that cuts the table: Humberto Carrillo & David Lipman, 1988',
      refs: [`${BOOK}, §6.3, pp. 141–143 and Exercise 6.1`, 'Carrillo & Lipman 1988, SIAM J. Appl. Math. 48, 1073', 'Lipman, Altschul & Kececioglu 1989, PNAS 86, 4412 (abstract; the program MSA)', 'Wang & Jiang 1994, J. Comput. Biol. 1, 337 (abstract)', 'Just 2001, J. Comput. Biol. 8, 615 (abstract)', 'Elias 2006, J. Comput. Biol. 13, 1323 (abstract)'],
      links: { textbook: DURBIN, 'Carrillo and Lipman 1988': CARRILLO, 'the program MSA': 'https://doi.org/10.1073/pnas.86.12.4412', 'Wang and Jiang 1994': 'https://doi.org/10.1089/cmb.1994.1.337', 'Just 2001': 'https://doi.org/10.1089/106652701753307511', 'Elias 2006': 'https://doi.org/10.1089/cmb.2006.13.1323' },
      statement: String.raw`Let $k$ sequences have lengths $L_1,\dots,L_k$, and let the score be a sum over independent columns. An alignment is a path through a $k$-dimensional box of lattice points, the cells of the table. The best score of a point follows from its neighbours, one for every non-empty choice of the sequences that put a letter into the last column: at most $2^k-1$ of them. The full table has
$$\prod_i(L_i+1)\ \text{ points, and}$$
$$\prod_i(2L_i+1)-\prod_i(L_i+1)$$
steps lead into them.
For equal lengths $L$ this grows like $L^k$ and $(2L)^k$: **exponentially in the number of sequences**. For each fixed $k$ it is a polynomial in $L$.
**The table can be cut** (Carrillo and Lipman). Let $D_{ij}$ be the best cost of the pair $i,j$. If some alignment costs $U$, then in every best alignment the pair $i,j$ costs at most
$$D_{ij}+\Bigl(U-\sum_{p<q}D_{pq}\Bigr).$$
Only points that pass this test for every pair need a visit.`,
      idea: String.raw`It is the table of bioinf-2.5 with more axes. In two dimensions the last column has three forms: both letters, or a letter over a gap, or a gap over a letter. With $k$ rows, each row has a letter or a gap, and only "all gaps" is ruled out: $2^k-1$ forms. Counting forms over all points gives the formula for the steps.
The cut works like a budget. Every pair costs at least its own best. If the total is at most $U$, all pairs together can waste no more than $U-\sum D$, so no single pair can waste more. Each point of the box has a shadow on the wall of each pair. If every path through that shadow is too dear for the pair, the point is out.
The better the alignment you already know, the thinner the tube. But the known cost must belong to a **real** alignment. The pair tests are necessary, not sufficient: points inside the tube need not lie on a good path.
A table that grows exponentially does not prove that the **problem** is hard. That is a separate theorem.`,
      caption: String.raw`**Three short sequences:** costs, low is good. Mismatch and gap sign cost 1. The green path is a best alignment. "Next column" follows it. Lower the claimed cost: fewer gold points survive, and the path stays inside down to the best cost. Go one lower: in "trio one" and "four letters" no complete path of gold points is left, and the best path, now dashed, runs outside them. In "trio two" a complete path is left at one below, although the claim is false. **Add more sequences:** set $L=300$ and step through $k$. Then make the computer a thousand times faster: one more sequence fits into a day. For small $L$ the page really counts all steps up to $k=5$. **Three real proteins:** scores, high is good. Move the claim from 310 to 364. The picture shrinks to a thread, and the best path in it stays the exact optimum.`,
      scope: String.raw`The number of steps is not the time. Each step also adds up $k(k-1)/2$ pair scores, and the time depends on the machine. The speeds here are **assumptions**, from a million to $10^{15}$ steps per second. The table for four sequences of 300 letters would need 66 gigabytes at 8 bytes per point. Unequal gap prices, as in bioinf-2.7, need several values per point.
**The real proteins** are human haemoglobin α and β and myoglobin (UniProt P69905, P68871, P02144; CC BY 4.0), BLOSUM62, 8 per gap sign. The pair optima add up to 393, the exact optimum is 364. The purple points are the scores of a centre star (310, bioinf-7.3) and of a progressive alignment (361). The exact optimum was checked once against the full table of 3,280,420 points and 22,698,755 steps. The chart starts at a claim of 300, because weaker claims leave more points than this page can work through while you move the slider.
**In practice:** the abstract of the program MSA (1989) speaks of as many as eight sequences of average protein length in reasonable time. Durbin and others say five to seven of 200 to 300 residues. By their account MSA’s default bounds are tighter than the safe ones, and then the optimum is no longer guaranteed.
**Hardness.** Wang and Jiang (1994) proved that the yes-or-no version of the problem is NP-complete for the sum of pairs. Just (2001) extended hardness to a broad class of score matrices, and Elias (2006) to every metric on an alphabet of two or more letters, with unit costs included. These theorems are about a number of sequences that is part of the input. They do not say that four sequences are hard. That no fast exact method exists for the general problem follows only if P is not NP. The three papers were read as abstracts.`,
      viz: latticeViz,
    },
    {
      num: '7.3', kind: 'Algorithm', name: 'Center-star approximation',
      deps: ['bioinf-7.1'], see: ['bioinf-7.2', 'bioinf-2.5'], tags: ['approximation', 'multiple alignment', 'triangle inequality'], credit: 'Dan Gusfield, 1993',
      refs: ['Gusfield 1993, Bull. Math. Biol. 55, 141 (abstract)', `${NOTES}, §5.1, theorem 5.3 (the proof followed here)`, 'Bafna, Lawler & Pevzner 1997, Theor. Comput. Sci. 182, 233 (not read; known from a search summary of its abstract)', 'Durbin ch. 6 (syllabus guide; it does not treat this method)'],
      links: { 'Gusfield 1993': 'https://doi.org/10.1007/BF02460299', 'lecture notes with proof': SHAMIR },
      statement: String.raw`Work with **costs** $\delta$, which are to be made small. They are symmetric, $\delta(-,-)=0$, and the triangle inequality holds for all letters **and the gap sign**:
$$\delta(x,y)\le\delta(x,z)+\delta(z,y).$$
Let $D_{ij}$ be the lowest cost of aligning sequences $i$ and $j$.
(a) As **centre** $c$ take the input sequence with the smallest sum $\sum_iD_{ci}$.
(b) Align every other sequence to the centre at cost $D_{ci}$.
(c) Join these pair alignments along the centre. Where one of them opened a gap in the centre, open it in all rows.
Then the sum-of-pairs cost of the star is bounded by the lowest possible cost:
$$\frac{\text{star}}{\text{best}}\le 2-\frac2k<2.$$
That is $4/3$ for three sequences and $3/2$ for four. The time grows only polynomially in $k$ and in the lengths.`,
      idea: String.raw`**From above.** In each column, go from row $i$ to row $j$ by way of the centre. The triangle inequality says that rows $i$ and $j$ cost at most $D_{ic}+D_{cj}$ in the star. Let $W=\sum_iD_{ci}$. Summed over all ordered pairs, the star costs at most $2(k-1)W$.
**From below.** In any alignment, rows $i$ and $j$ cost at least $D_{ij}$. By the choice of the centre, every row sum of $D$ is at least $W$. So all ordered pairs together cost at least $kW$, for the best alignment too.
Divide: $2(k-1)/k=2-2/k$.
The second half needs no table for $k$ sequences. The sum of all $D_{ij}$ is a lower limit for everybody. Together with the star it traps the unknown best cost between two numbers.
The bound can be reached. For **a, aa, ab** the single a may be laid under either letter of its partners. An unlucky choice gives cost 4, a lucky one 3, and all pair alignments used are equally good.`,
      caption: String.raw`**Build the star:** each line shows a best pair cost, and each sequence carries its row sum. Pick a centre with "next centre" or by a tap. Choose **a, aa, ab**: with unlucky ties the star reaches the red line, with lucky ties it is the best alignment. In "a short piece" the first centre is fine. Press "next centre" three times, up to the short sequence: its row sum is large, and with unlucky ties the star passes the line. In "three globins" the second centre gives a cheaper star than the first. The rule secures the promise, not the best star. **Raise one price:** only the price of a against b changes. Above 2 the two rods no longer meet. Above 4.6 the star passes the line. **Try many families:** the stars stay far below the promise in most families, but when many letters change, only some of them are best alignments.`,
      scope: String.raw`**The promise is about costs.** For similarity scores such as BLOSUM62, which are positive and negative, a ratio has no meaning. The promise also needs exact pair optima. It compares with the best sum-of-pairs cost and says nothing about the true history. The centre is one of the inputs. It is not an ancestor and not an average.
Raising a price above 2 breaks the **proof**. Whether the star then fails depends on the input. Here, with the sequences a, b, c, it still keeps the line up to 4.6. At a price of 100 the star costs 102 and the best alignment 5.
Unit costs are used except in "raise one price". "Luckiest" and "unluckiest" look at all best pair alignments. Letters inserted at the same place of the centre by different sequences are written from the left into shared columns.
**Three globins:** human haemoglobin α and β and myoglobin (UniProt P69905, P68871, P02144; CC BY 4.0) with one tie rule (from the end: first two letters, then a gap). The stars cost 323, 318 and 330, the best alignment 311, the lower limit is 309. Other tie rules give other stars.
**The families** are made by our own generator: copies of one random DNA sequence of 12 letters (6 for four sequences). Each letter is hit at the chosen rate: 60% of the hits put in another letter, 20% delete it, 20% insert a letter after it. The random family in "build the star" has four copies of a sequence of 7 letters at 40%. Families with four equal copies, or with a pair that has more than 40 equally good alignments, are skipped there. Forty families are few, so the averages shift from draw to draw. A family of identical copies counts as 1.
Later work lowered the bound to $2-l/k$ for any fixed $l<k$, by aligning groups of $l$ sequences exactly (Bafna, Lawler and Pevzner). We know this from a summary only.`,
      viz: starViz,
    },
  ],
};
