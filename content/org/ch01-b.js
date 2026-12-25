// Organic Chemistry, chapter 1, part b: 1.3, 1.6 and 1.9. Views in ch01b.viz.js, molecule model in ch01b.model.shared.js.
import { isomerViz, smilesViz, unsaturationViz } from './ch01b.viz.js';

const BOOK = 'https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_(Morsch_et_al.)/';

export default {
  collection: 'org', chapter: 1,
  items: [
    {
      num: '1.3', kind: 'Definition', name: 'Constitutional isomers',
      deps: ['org-1.2', 'graph-1.1.1b', 'comb-10.10'], see: ['org-1.6', 'org-1.9'], tags: ['isomers', 'molecular graph', 'boiling point'],
      credit: 'The word “isomerism”: J. J. Berzelius, 1830 (as reported by J. T. Merz, 1906)',
      refs: ['Clayden 1e ch. 2 (syllabus guide; not read for this page)', 'Morsch ch. 3 (section 3.2 read)', 'NIST Chemistry WebBook, SRD 69 (boiling points)', 'Rains & Sloane 1999, On Cayley’s Enumeration of Alkanes, J. Integer Sequences 2, 99.1.1 (section 1)', 'Merz 1906, A History of European Thought in the Nineteenth Century I, p. 406'],
      links: { 'Morsch 3.2': `${BOOK}03%3A_Organic_Compounds-_Alkanes_and_Their_Stereochemistry/3.02%3A_Alkanes_and_Alkane_Isomers`, 'NIST WebBook': 'https://webbook.nist.gov/chemistry/', 'Rains & Sloane': 'https://cs.uwaterloo.ca/journals/JIS/cayley.html', Merz: 'https://geology.19thcenturyscience.org/books/1906-Merz-HistEurThot/Vol-I/PDFpages/1906-Merz-HistEurThot-I-0406.pdf' },
      statement: String.raw`Two compounds are **constitutional isomers** if they have
(a) the same molecular formula, and
(b) different connectivity: their atoms are linked to one another in different ways.

Write a molecule as a graph. The atoms are points that carry the name of their element, the bonds are links that carry their order (single, double, triple). Two drawings have the **same** connectivity exactly when the atoms of one can be paired with the atoms of the other so that every element and every link fits. If no such pairing exists, the drawings show different molecules. This holds for molecules that one drawing with fixed single and double bonds describes. The two ways of drawing a benzene ring count as one.

So turning, mirroring, bending or renumbering a drawing never makes an isomer. For C₄H₁₀O there are exactly **seven** constitutional isomers: four alcohols and three ethers.`,
      idea: String.raw`**A formula is only a count.** It says how many atoms there are, not who is linked to whom. The links decide what the substance is like. All four alcohols C₄H₁₀O have an O–H group, whose hydrogen is drawn to the oxygen of a neighbouring molecule. The three ethers have none. At 1 atm every one of these alcohols boils higher than every one of these ethers.

**How can a page know that two drawings are the same?** It keeps one drawing fixed and tries to lay the atoms of the other on it. With four carbons and one oxygen there are at most $4!=24$ ways. If one of them fits every link, the drawings are the same.

**Why not a quick test?** One can compare lists: how many atoms have which neighbours. If the lists differ, the molecules differ. But equal lists do not prove that the molecules are equal. The two hexanes with one branch already have equal lists of neighbours. Decalin and bicyclopentyl keep equal lists however often one looks at the neighbours of the neighbours.

**Lists made by hand go wrong.** Arthur Cayley’s table of 1875 for the alkanes gave 357 and 799 for 12 and 13 carbons. Herrmann corrected them to 355 and 802 in 1880.`,
      caption: String.raw`**Draw them all:** the drawing at the start is bent, and the list shows that it is number 1. Drag an atom: the verdict stays. Now tap two atoms to link them; a second time makes a double bond, and when the valences are used up the link is cut. The buttons with atom numbers do the same. Make another molecule, decide whether it is new, and press “I say: this one is new”. Then press “tangle my drawing” and claim it again. A double bond or a ring gives another formula, so it cannot be an isomer here. Try C₄H₁₁N and C₅H₁₀ too.

**Boil them:** raise the temperature. Sort by O–H: the two groups do not touch. Sort by forks: they overlap.

**Quick tests:** atoms with the same letter look alike to the test. For the two hexanes one round of neighbours is not enough, two are. For the pairs of rings no number of rounds helps. Then try every matching. The last pair is one molecule drawn twice.`,
      scope: String.raw`**Not counted here:** compounds with the same links but another arrangement in space, called stereoisomers. Butan-2-ol has two mirror forms, so C₄H₁₀O has eight isomers if these count. Pent-2-ene and 1,2-dimethylcyclopropane also stand for more than one compound each.

**Benzene rings.** 1,2-Dimethylbenzene can be drawn with a double or with a single bond between the two carbons that carry the CH₃ groups. No pairing fits every bond order, yet it is one compound: all six links of the ring are alike. Lesson 1.9 first gives them one common order and then compares.

**Legal is not the same as makeable.** The numbers 7, 8 and 10 for the three formulas come from our own full search over all drawings with one piece, normal valences and no charges. For larger formulas many legal drawings belong to unstable or unknown substances. Isomers that change into each other quickly may not be separable in the laboratory.

**Boiling points** are at 1 atm, from the NIST WebBook, changed from kelvin to °C: butan-1-ol 117.5, 2-methylpropan-1-ol 107.7, butan-2-ol 98.9, 2-methylpropan-2-ol 82.4, 1-methoxypropane about 38.7, ethoxyethane 34.6, 2-methoxypropane about 30.8. The numbers after ± are the errors given there. For 1-methoxypropane and 2-methoxypropane it lists only one to three values and no mean, so we write “about”. The reason given for the high values of the alcohols is the usual one; the page does not test it. Within the alcohols, and within the ethers, the unforked molecules boil highest here. Among the forked ones the place of the fork matters: 2-methylpropan-1-ol boils above butan-2-ol.

**The quick test** compares elements, hydrogens, bond orders and neighbours, round by round. It separates all seven isomers of C₄H₁₀O. Two drawings can be proved different by one list, but proved equal only by a matching.

**History.** Berzelius’s text was not read here. Equal compositions of different substances had been found before by Wöhler (1823), Liebig (1824) and Faraday (1825), as Merz reports.`,
      viz: isomerViz,
    },
    {
      num: '1.6', kind: 'Proposition', name: 'Degrees of unsaturation',
      deps: ['org-1.2', 'graph-1.5.2'], see: ['org-1.3', 'org-1.9', 'graph-1.9.5'], tags: ['formula', 'rings', 'double bonds', 'counting'],
      refs: ['Morsch ch. 7 (section 7.3 read)', 'Lists of all structures: our own search'],
      links: { 'Morsch 7.3': `${BOOK}07%3A_Alkenes-_Structure_and_Reactivity/7.03%3A_Calculating_Degree_of_Unsaturation` },
      statement: String.raw`Take **one connected, neutral molecule** in which all electrons are paired and every atom has its fixed valence: C 4, N 3, O and S 2, H and halogen 1. Let $C$, $N$, $H$, $X$ count its carbon, nitrogen, hydrogen and halogen atoms. Then
$$\text{rings}+\pi\text{ bonds}=U,$$
$$U=\frac{2C+2+N-H-X}{2}.$$
A double bond holds one π bond, a triple bond two. “Rings” means the number of links that can be cut without breaking the molecule apart. Oxygen and sulfur do not appear.

So the sum is the same for **every** legal structure with the formula. If $U$ is negative or not a whole number, no such molecule exists. The reverse is not true: a whole number $U\ge0$ does not promise that a structure exists.`,
      idea: String.raw`**Count the bonds.** Every bond uses two valences. So the number of bonds, a double bond counted twice, is half the sum of all valences:
$$B=\tfrac12(4C+3N+2O+H+X).$$
**Count the links that are needed.** To hold $n$ atoms together takes at least $n-1$ links. Each link beyond that closes a ring. Each second or third line of a bond is a π bond. Hence
$$\begin{aligned}\text{rings}+\pi&=B-(n-1)\\&=1+\sum_i\frac{v_i-2}{2},\end{aligned}$$
where $v_i$ is the valence of atom $i$. An atom of valence 2 adds nothing to the sum. That is why oxygen drops out.

**With hydrogen on paper.** Take away one π bond, or cut one ring link, and two valences become free. Two hydrogens fill them. $U$ falls by one. The formula is full when $H=2C+2+N$. So from any legal structure it takes exactly $U$ steps to get there, in whatever order.

**What the number does not say.** A ring costs as much as a double bond. $U=1$ fits cyclohexane as well as hexene. Benzene has $U=4$: one ring and three π bonds.`,
      caption: String.raw`**Fill it with hydrogen:** tap a double bond or a ring link of caffeine, or use the buttons. A link that holds two parts together is refused. In the plot each step goes left or down. Go on at random to the end, press the button again a few times, and compare the runs: other ways, always six steps. Then take penicillin G (9) and cuneane, a cage with five rings and no π bond.

**Try to beat the count:** the page has drawn every legal structure. All lie on the green line. Now break a condition. Take CH₃NO₂ and allow five bonds on nitrogen; take C₂H₆OS and allow four on sulfur; allow two pieces. Red drawings appear.

**Read a formula:** move the sliders, or press a name. Oxygen makes both bars longer and leaves $U$ alone. Butylamine is full. One more hydrogen gives a half. Methylene, CH₂, gives $U=1$, yet it has neither ring nor π bond: two of its electrons have no partner bond.`,
      scope: String.raw`**The conditions carry the result.** Red drawings do not refute the rule; they leave its conditions.
- *Nitro groups.* Drawn with charges, N⁺ and O⁻, nitromethane has one N=O and agrees with $U=1$. Drawn with two N=O, nitrogen has valence 5 and the drawing shows 2.
- *Dimethyl sulfoxide*, C₂H₆OS, has $U=0$. Drawn with S=O it shows 1.
- *Salts and mixtures.* For $k$ separate pieces, the formula of the whole gives a $U$ that is too small by $k-1$.
- *Radicals and carbenes* have electrons without a partner, so valences stay empty.

**Our lists.** The full search goes up to triple bonds and leaves out charges. It gives 5 structures for C₄H₈, 9 for C₃H₆O, 21 for CH₄N₂O, 15 for CH₃NO₂ and 7 for C₂H₆OS. A structure on such a list may be unstable or unknown. In the lists with two pieces a loose H₂ is not offered.

**Adding hydrogen** is a count on paper, not a reaction. A real hydrogenation does not open most rings and leaves many C=O and benzene rings alone. The π bonds of benzene are counted in a drawing with fixed double bonds. The number of rings is the number of independent ones: cuneane has six faces but five rings.

In one line of the LibreTexts page the brackets are missing; $(2C+2-H)/2$ is meant.`,
      viz: unsaturationViz,
    },
    {
      num: '1.9', kind: 'Algorithm', name: 'SMILES: a molecule as a line of text',
      deps: ['org-1.2', 'algo-8.7'], see: ['org-1.3', 'graph-1.9.5', 'graph-1.1.1b', 'algo-8.8'], tags: ['notation', 'depth-first search', 'canonical form', 'cheminformatics'],
      credit: 'D. Weininger, 1988; canonical form with A. Weininger and J. L. Weininger, 1989',
      refs: ['Weininger 1988, J. Chem. Inf. Comput. Sci. 28, 31–36 (abstract only)', 'Weininger, Weininger & Weininger 1989, J. Chem. Inf. Comput. Sci. 29, 97–101 (abstract only)', 'Daylight Theory Manual, chapter 3', 'OpenSMILES specification (sections 3.1, 3.5, 4.4)', 'O’Boyle 2012, J. Cheminformatics 4:22 (abstract, introduction, part of the results)'],
      links: { 'Weininger 1988': 'https://daylight.com/meetings/summerschool01/course/basics/ref/smiles1.html', 'Weininger et al. 1989': 'https://daylight.com/meetings/summerschool01/course/basics/ref/smiles2.html', Daylight: 'https://www.daylight.com/dayhtml/doc/theory/theory.smiles.html', OpenSMILES: 'http://opensmiles.org/opensmiles.html', 'O’Boyle 2012': 'https://www.ebi.ac.uk/europepmc/webservices/rest/PMC3495655/fullTextXML' },
      statement: String.raw`A **SMILES** string writes a molecular graph as one line of text. Five rules are enough here:
- **Atoms** are letters: C, N, O. Hydrogens are left out and filled in up to the normal valence. A charge needs square brackets, as in [O-].
- **Bonds:** = double, # triple; a single bond is not written.
- **Branches** stand in round brackets.
- **Rings:** cut one link of each ring and put the same digit at both ends.
- **A dot** separates pieces.

**To write**, walk through the graph depth first. The links you walk give the string. Each link that leads back to a visited atom gives a pair of digits. For a connected molecule
$$\text{pairs}=\text{links}-\text{atoms}+1.$$
Another start, or another choice at a fork, usually gives another string for the **same** molecule. A **canonical** rule gives every molecule one string, however its atoms are listed.`,
      idea: String.raw`**Why depth first?** The walk goes as far as it can, then comes back to the last fork. That is just how brackets nest. A walk through $n$ atoms uses $n-1$ links. All the others close rings, so the number of digit pairs never depends on the walk.

**One string for all.** A database needs one entry for each molecule. The published plan has two stages: first give each atom a rank taken from the graph, then walk, always taking the lowest rank first.
- Rank the atoms by what can be seen on the spot: links, element, hydrogens.
- Split equal ranks by the ranks of the neighbours, until nothing changes.
- If two atoms still tie, somebody must go first.

**The tie is the trap.** If the tied atoms can be exchanged by a symmetry, either choice gives the same string. But equal ranks do not prove symmetry. In 1,2-dicyclopropylethane the CH₂ groups of the chain and those of the rings stay tied, though no symmetry exchanges them. Lower the one that happens to come first in the list, and the string depends on the list. A safe rule tries every tied atom and keeps the first string in the alphabet. It costs more work.`,
      caption: String.raw`**Walk and write:** press “one step on” and watch the newest signs in gold. When the walk meets a visited atom, the link turns red and one digit is written at both ends. Go to the end, start one atom further, and go to the end again: a new string joins the list, but the number of digit pairs stays. The switch at the forks changes the string too. Vanillin has one pair, cuneane five.

**Write your own:** type a string for the molecule asked for. “Next example” shows right and wrong ones: for butan-2-ol two isomers; for toluene small letters for benzene, a ring digit without its partner, and a ring with an atom too few.

**One string for all:** the same molecule is listed in another order at each shuffle, then written by the rule. The rule with neighbours gives two strings for the two small rings and three for cuneane. Choose “every tie tried”: one string. For caffeine the plain order of the list brings a new string at most of the first 50 shuffles.`,
      scope: String.raw`**A passed test is no proof.** Shuffling can break a rule, never confirm it. The page says when there is a reason beyond the test. The number of strings found grows with the shuffles and is not the total. For caffeine, one fixed way of drawing the double bonds has more than a thousand.

**Our rules follow the published outline** of the canonical procedure, not its full text, which we could not read. The rule that fails here is a rule of this type; the page does not show that the original fails.

**No single standard.** Programs use different canonical rules, so the same molecule may have different “canonical” strings in two databases. O’Boyle proposed in 2012 to take the numbering from another notation, InChI. On about 1.1 million compounds one version had no failures; the other worked for 99.79%.

**Small letters** mean atoms of an aromatic ring: c1ccccc1 and C1=CC=CC=C1 are both benzene. Which rings count as aromatic is a convention of the program. This page treats only six-rings with alternating double bonds as even, and accepts small letters if double bonds can be shared out.

**Left out:** signs for the arrangement in space (/ \ @), isotopes, metals. Butan-2-ol here stands for both mirror forms.

**Dates.** Weininger’s paper is of 1988. O’Boyle dates the invention to 1986, at a laboratory of the US Environmental Protection Agency.`,
      viz: smilesViz,
    },
  ],
};
