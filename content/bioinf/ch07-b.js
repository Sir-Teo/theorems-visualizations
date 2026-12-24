// Bioinformatics, chapter 7, part b: 7.4 to 7.6. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { frozenViz, progressiveViz, trainingViz } from './ch07b.viz.js';

const DURBIN = 'https://www.mcb111.org/w06/durbin_book.pdf', CLUSTAL = 'https://web.stanford.edu/class/cs273/refs/CLUSTALW.pdf', FENG = 'https://doi.org/10.1007/BF02603120', PFAM = 'https://www.ebi.ac.uk/interpro/entry/pfam/PF00042/', UNIPROT = 'https://rest.uniprot.org/uniprotkb/P69905.fasta';
const BOOK = 'Durbin ch. 6';

export default {
  collection: 'bioinf', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Algorithm', name: 'Progressive alignment with a guide tree',
      deps: ['bioinf-7.1', 'bioinf-5.5'], see: ['bioinf-5.3', 'bioinf-2.5', 'bioinf-7.5'], tags: ['multiple alignment', 'guide tree', 'heuristics'], credit: 'Hogeweg & Hesper, 1984; Waterman & Perlwitz, 1984; Feng & Doolittle, 1987; Taylor, 1987; Higgins & Sharp, 1989',
      refs: [BOOK, 'Durbin, Eddy, Krogh & Mitchison 1998, Biological Sequence Analysis, pp. 143–148', 'Feng & Doolittle 1987, J. Mol. Evol. 25, 351 (abstract)', 'Thompson, Higgins & Gibson 1994, CLUSTAL W, Nucleic Acids Res. 22, 4673', 'Sievers et al. 2011, Clustal Omega, Mol. Syst. Biol. 7, 539 (abstract and introduction)', 'Hogeweg & Hesper 1984, J. Mol. Evol. 20, 175 (abstract)', 'Boyce, Sievers & Higgins 2014, PNAS 111, 10556 (abstract)', 'Tan, Gil, Löytynoja, Goldman & Dessimoz 2015, PNAS 112, E99; Boyce et al., reply, E101 (titles only)', 'Waterman & Perlwitz 1984; Taylor 1987; Higgins & Sharp 1989 (not read; known from Durbin et al.)'],
      links: { 'textbook chapter': DURBIN, 'Feng and Doolittle 1987': FENG, 'CLUSTAL W': CLUSTAL, 'Clustal Omega': 'https://doi.org/10.1038/msb.2011.75', 'tree and alignment in turns, 1984': 'https://doi.org/10.1007/BF02257378', 'for chained trees': 'https://doi.org/10.1073/pnas.1405628111', 'against chained trees': 'https://doi.org/10.1073/pnas.1417526112', 'the reply': 'https://doi.org/10.1073/pnas.1419351112', 'globin family (Pfam)': PFAM, 'protein sequences (UniProt)': UNIPROT },
      statement: String.raw`**Progressive alignment** replaces one huge table by $k-1$ small merges:

(1) Align all $k(k-1)/2$ pairs of the $k$ sequences and turn the scores into distances.
(2) Cluster the distances. The result is a **guide tree**.
(3) Go up the tree from the closest pair. At each joint, align the two groups made so far. Both stay **frozen**: a new gap goes through a whole group as one column.

Let $S$ be the sum-of-pairs score of 7.1, with linear gap costs and gap against gap equal to 0. Then for groups $A$ and $B$
$$\begin{aligned}S(A\cup B)={}&S(A)+S(B)\\&+\sum_{a\in A}\sum_{b\in B}S(a,b).\end{aligned}$$
The first two terms cannot change. So an ordinary two-dimensional table over the cross pairs finds the **best merge of the frozen groups**. The final alignment need not be the best one.`,
      idea: String.raw`**Why the inside does not change.** A new gap column puts a gap into every row of the group. Two rows of the group then have gap against gap there, which costs nothing. What they had before is untouched.

**Why it is fast.** Ten globins need 45 pair tables and 9 merges. The full table of 7.2 would have $7\times10^{21}$ cells.

**Why start with the close pairs.** A pair that differs little is aligned with little doubt. After a few merges a group shows which columns never change, and this guides the distant rows. A wrong order does the difficult pairs first, with the least help.

**The guide tree is a tool, not a result.** Feng and Doolittle clustered by the method of Fitch and Margoliash, CLUSTAL W by neighbour joining (5.5) with a root placed at the midpoint. This page uses average linkage, as in 5.3. Durbin and colleagues call such trees "quick and dirty" and unsuitable for serious work on descent.`,
      caption: String.raw`**Watch it grow:** press *Next merge*. The pairs inside a group keep their sum; only the cross pairs are new. Orange columns are the gaps this merge opened. Now join the rows one by one, close ones first. At gap cost 4 this simple chain scores better than the guide tree; in the reversed order it does much worse. **Right or wrong tree:** here the true history is known, because the page made the family. Clean vertical stripes mean that letters with one origin stand in one column. Raise the chance of substitution, and compare the wrong tree with the one guessed from the letters. **Seventy globins:** each dot is a whole alignment of 70 rows. Step through the random chains and change the gap cost. Then look for the curated alignment: does it have the best score?`,
      scope: String.raw`**Scores.** BLOSUM62 minus a fixed cost for each gap sign, so higher is better. Equal choices are settled by a fixed rule; another rule can give another total.

**Simulated families.** One ancestor of 60 random letters, two lines, four rows, all branches alike. Insertions and deletions each have one eighth of the chance of a substitution. The alignment uses mismatch cost 1 and gap cost 2. Over 2,000 other families, true and wrong tree found 77.0% and 67.2% of the true pairs at a chance of 15%.

**Seventy globins** are the Pfam seed alignment PF00042, built from superposed structures (CC0); three rows with unclear letters are left out. "Curated pairs" are counted in the 118 columns with a letter in at least half of the rows. A curated alignment is itself uncertain. The two trees differ only in the distance they use.

**A dispute.** Boyce, Sievers and Higgins (2014) report that for large families, judged by known structures, plain chains, even in random order, gave the most accurate alignments. Tan and colleagues (2015) state in their title that chains do worse in simulations and phylogenetic tests; Boyce and colleagues replied that real and simulated proteins differ. We read one abstract and two titles. Our 70 rows are fewer than the families they discuss, and here the winner changes with the gap cost and with the distance. This settles nothing.

**Real programs do more.** CLUSTAL W weights the sequences, changes the matrix with distance and makes gap costs depend on the place. Its authors warn that the approach becomes much less reliable when all pairs are more distant than about 25–30% identity. Clustal Omega avoids aligning all pairs and has aligned over 190,000 sequences on one processor in a few hours. The ten sequences of the first mode are from UniProt (CC BY 4.0).`,
      viz: progressiveViz,
    },
    {
      num: '7.5', kind: 'Concept', name: 'Once a gap, always a gap',
      deps: ['bioinf-7.4'], see: ['bioinf-7.1', 'bioinf-2.5'], tags: ['multiple alignment', 'refinement', 'local optimum'], credit: 'Feng & Doolittle, 1987; Barton & Sternberg, 1987 (realigning one row at a time)',
      refs: [BOOK, 'Durbin, Eddy, Krogh & Mitchison 1998, Biological Sequence Analysis, pp. 145–148', 'Feng & Doolittle 1987, J. Mol. Evol. 25, 351 (abstract)', 'Thompson, Higgins & Gibson 1994, CLUSTAL W, Nucleic Acids Res. 22, 4673', 'Barton & Sternberg 1987, J. Mol. Biol. 198, 327 (abstract)', 'Edgar 2004, MUSCLE, Nucleic Acids Res. 32, 1792 (abstract)', 'Löytynoja & Goldman 2005, PNAS 102, 10557; 2008, Science 320, 1632 (abstracts)', 'Fletcher & Yang 2010, Mol. Biol. Evol. 27, 2257'],
      links: { 'the rule, 1987': FENG, 'textbook chapter': DURBIN, 'CLUSTAL W': CLUSTAL, 'one row at a time': 'https://doi.org/10.1016/0022-2836(87)90316-0', MUSCLE: 'https://doi.org/10.1093/nar/gkh340', 'insertions charged again and again': 'https://doi.org/10.1073/pnas.0409137102', 'gaps placed by descent': 'https://doi.org/10.1126/science.1158395', 'effect on tests of selection': 'https://doi.org/10.1093/molbev/msq115', 'protein sequences (UniProt)': UNIPROT },
      statement: String.raw`In progressive alignment (7.4) a gap that was put in early is never taken out again: **once a gap, always a gap**. Later merges may only add whole gap columns.

So the final cost $C_{\text{prog}}$ can be above the least possible cost $C_{\min}$, even if every single step was the best one for its own rows:
$$C_{\min}\le C_{\text{ref}}\le C_{\text{prog}}.$$
Here $C_{\text{ref}}$ is the cost after **refinement**: take one row out, remove empty columns, align the row again to the frozen rest, and keep the result if it is cheaper. Each kept move lowers the cost, so this stops. It stops where no single row can improve, which need not be the optimum.

All three costs may also be equal. And a lower cost is not a proof of a truer alignment.`,
      idea: String.raw`**The rule was meant as trust.** Feng and Doolittle put "more trust in the comparison of recently diverged sequences than in those evolved in the distant past". A gap between two close rows is placed with good evidence. A distant row should not move it. The bet fails when the third row holds evidence that the first two lacked.

**A step right for two, dear for three.** GGGCT and GGAGC are cheapest with two gaps (cost 2). Without gaps they cost 3. But then GAATT fits them so well that all three cost 9 instead of 10.

**Two rules, one name.** Feng and Doolittle also replaced each gap by a neutral letter X that costs nothing against anything, so later gaps tend to fall in the same places. Methods that align whole groups, as here, do not need X. For them the rule means only that the groups are frozen.

**What refinement can and cannot do.** Realigning a row exactly, under the same cost, never makes the total worse, since the old place is one of the choices. But it moves one row at a time. If two rows must move together, it can stand on a plateau.`,
      caption: String.raw`**Three short rows:** the numbers are the cost of each column. In the first case, try to realign each row: no move is cheaper. Now accept moves of equal cost, realign row 1 and then row 2, and the frozen gap is gone. In "an unlucky tie" step through the four first alignments: all look equally good, and two of them are dearer in the end. Realign row 2 to repair one. "A plateau" needs an equal-cost move of row 2; then row 3 finds the way down. "Harmless" loses nothing. Then type your own words. **120 real triples:** move through all triples of ten globins, ranked by what freezing lost. Red letters stand with other partners than in the exact result. Switch to the realigned rows and see what is left. **Cheaper or truer?** Each dot is a simulated family. All dots right of zero became cheaper. At a high chance of substitution, count how many of them moved below the line.`,
      scope: String.raw`**Costs in the short cases:** 1 for unequal letters and for a letter against a gap, 0 otherwise, summed over the three pairs. There is no truth in these cases, only a lower or a higher cost. "Plateau" depends on the rule for ties: a refinement that accepts only improvements stays at 10; one that also accepts equal costs can reach 9.

**The triples** use BLOSUM62 and gap cost 8, and the exact optimum of each comes from a full three-way table of up to 4.6 million cells, computed in advance. The page checks its score again. Freezing lost 14.8 points on average and at most 71; after realigning, 2.6 and at most 39. The triples share sequences, so they are not 120 independent tests. UniProt sequences, CC BY 4.0.

**The families** are those of 7.4, aligned along the true tree. In 2,000 others, at a chance of 30%, realigning lowered the cost in 1,933; of these 841 came closer to the truth and 1,018 moved away. At 5% it was the other way round, 516 against 267.

**Other views.** CLUSTAL W's authors hold, from experience, that the main trouble is residues misaligned early, not a wrong order in the tree. Löytynoja and Goldman see another fault: a pairwise step cannot tell an insertion from a deletion, so one insertion is charged again at each later merge. Their program keeps insertions marked. In the simulations of Fletcher and Yang, alignment errors, and not insertions and deletions as such, made a test for positive selection give false alarms; that program did best of those tested, but not always well.

MUSCLE and other programs realign whole groups of rows, not only single ones.`,
      viz: frozenViz,
    },
    {
      num: '7.6', kind: 'Method', name: 'Multiple alignment by profile HMM training',
      deps: ['bioinf-7.4', 'bioinf-4.11'], see: ['bioinf-4.8', 'bioinf-7.5', 'bioinf-7.1'], tags: ['profile HMM', 'Baum–Welch', 'local optimum'], credit: 'Krogh, Brown, Mian, Sjölander & Haussler, 1994; Baldi, Chauvin, Hunkapiller & McClure, 1994; Eddy, 1995 (annealing)',
      refs: [BOOK, 'Durbin, Eddy, Krogh & Mitchison 1998, Biological Sequence Analysis, pp. 149–158', 'Krogh, Brown, Mian, Sjölander & Haussler 1994, J. Mol. Biol. 235, 1501', 'Eddy 1995, Multiple alignment using hidden Markov models, ISMB-95, 114', 'Baldi, Chauvin, Hunkapiller & McClure 1994 (not read; known from Eddy 1995)'],
      links: { 'textbook chapter': DURBIN, 'globins, 1994': 'https://doc.aporc.org/attach/Course001Papers/kroghetal1994.pdf', 'test on ten families, 1995': 'https://typeset.io/pdf/multiple-alignment-using-hidden-markov-models-2cn08e7sg8.pdf', 'globin family (Pfam)': PFAM },
      statement: String.raw`A profile HMM (4.11) can be learnt from sequences that are **not yet aligned**, and then align them.

(1) Choose the number $M$ of match states and start with a rough model $\theta_0$.
(2) **Baum–Welch step:** over *all* paths of every sequence $x$, sum the expected number of times each letter and each transition is used. Add pseudocounts. The shares are the next model.
(3) Repeat until nothing changes. Then find the best path of each sequence (Viterbi). Letters in the same **match state** form a column.

With pseudocounts, the quantity that never falls is
$$\begin{aligned}Q(\theta)={}&\sum_x\log P(x\mid\theta)\\&+\log\text{prior}(\theta),\end{aligned}$$
$$Q(\theta_{n+1})\ge Q(\theta_n).$$
There is **no** guarantee that the highest possible $Q$ is reached, or that the alignment is biologically right.`,
      idea: String.raw`**Aligned to a model, not to each other.** Every sequence is threaded through one common model, so the work grows as $N\times M\times L$: number of sequences, states and mean length. Doubling the sequences doubles the time.

**Why $Q$ rises.** This is the EM argument of 4.8: the expected counts give a lower bound of $Q$ that touches it at the present model, and the new model maximises that bound. The pseudocounts act as a prior. So the *plain* likelihood of the data may fall while $Q$ rises.

**Why the start matters.** In the first rounds a match state settles on whatever pattern it meets. If two halves of the family settle one column apart, each small change makes things worse. The climb ends on the nearest hill.

**Ways out, without guarantee:** many starts, noise that fades (Krogh and colleagues), annealing (Eddy), or removing and adding match states during training. A starting alignment, even a rough one, is another way.

**Insert states do not align.** Letters from the same insert state are only written side by side. They must be left out of any comparison.`,
      caption: String.raw`**Train a model:** press *Play the training*, or move the slider. The colours show the curated column of each letter; clean stripes mean agreement. Small letters sit in insert states and are not aligned. The curve only rises. Step through the start numbers and watch where the climb ends. Then start from the curated alignment: the end agrees better with it than the best-scoring random start does, but its objective is lower. The plain likelihood even falls on the way. **Forty starts:** the same forty runs in one picture. Is the dot furthest right also the highest? Below it, or beside it, blue and orange bars compare model and progressive alignment column by column. With 20 pseudocounts the starts lie closer together. **A published test:** Eddy's ten families. Green rows follow "higher score, truer alignment", red rows break it.`,
      scope: String.raw`**The small set:** 12 globins, the first 61 columns of their rows in the Pfam seed PF00042 (CC0), 46 to 57 letters each, $M=45$. Random starts use seeds 1 to 40; "best" means best of these. Pseudocounts: 5 or 20 letters per match state in background proportions, and 5 transitions per state. Training stops when $Q$ gains less than 0.001 in a round. $Q$ is given without a constant, so compare values only at one setting of the pseudocounts.

**What counts as right.** Pairs in the 54 columns with a letter in at least half of the 12 curated rows, and for the model only letters in match states. The progressive alignment is that of 7.4 with gap cost 8, not the program CLUSTAL.

**On all 70 globins** we tried larger models with other programs: the best-scoring runs found 83 to 89% of the curated pairs, the two guide-tree alignments of 7.4 found 80.9 and 84.5% at gap cost 8, but only 70 to 80% at gap costs 4 and 12. A few starts gave much less. So the comparison depends on the settings, and neither method wins clearly.

**Krogh and colleagues** trained on 400 of 628 sequences, about 20 runs with noise and changing length. They report very good agreement with a structure-based alignment of seven globins. A model started from that alignment scored better than their best run, so they knew they had not found the global optimum. In our small set it is the other way round.

**Eddy's test** compares 100 sequences per family with structures known for only 3 to 23 of them. The score is the log-odds score, in bits, of an HMM built from each final alignment of the 100 sequences, so CLUSTAL W has one too. Eddy concludes that neither CLUSTAL W nor annealing is consistently better. CLUSTAL W weights over-represented subfamilies and Eddy's training did not, so the table compares whole programs, not two pure ideas. "Viterbi training" uses only the best path in step 2. Numbers are from Eddy's Table 2; the averages are ours.`,
      viz: trainingViz,
    },
  ],
};
