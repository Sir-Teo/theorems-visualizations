// Organic chemistry, chapter 1: 1.1, 1.2, 1.4 and 1.5. Views in ch01.viz.js, models in ch01a.model.shared.js. The other lessons stand in the later parts of the chapter.
import { chainViz, groupsViz, namesViz, skeletonViz } from './ch01.viz.js';

const GUIDE = ' (syllabus guide; not read for this page)', LT = 'https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_(Morsch_et_al.)/';
const BROWN = 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Map:_Chemistry_-_The_Central_Science_(Brown_et_al.)/08:_Basic_Concepts_of_Chemical_Bonding/8.08:_Strength_of_Covalent_Bonds', WIKIBOOK = 'https://chem.libretexts.org/Bookshelves/Inorganic_Chemistry/Book:_Introduction_to_Inorganic_Chemistry_(Wikibook)/12:_Resources_for_Students_and_Teachers/12.07:_Appendix_3-_Bond_Enthalpies', NIST = 'https://webbook.nist.gov/chemistry/', CHEBI = 'https://www.ebi.ac.uk/chebi/';

export default {
  collection: 'org', chapter: 1, title: 'Carbon on paper',
  summary: String.raw`Carbon atoms join to one another in chains, branches and rings, and that makes millions of compounds possible. The chains do not last because they are low in energy; they last because their reactions with air and water are slow. Chemists needed a language for all these molecules, and this chapter teaches it. Line drawings leave out what four valences already tell. Isomers share a formula and differ in their links. Functional groups, systematic names and degrees of unsaturation sort and count what a drawing holds. Formal charges and resonance forms show where one drawing is not enough, and a line of text lets a computer read a molecule. The chapter ends with two papers that shaped the subject, on artificial urea and on the four links of carbon, and with a warning about the legend attached to the first.`,
  items: [
    {
      num: '1.1', kind: 'Phenomenon', name: 'Why carbon builds chains',
      deps: ['qchem-6.2', 'pchem-2.12', 'kin-2.1'], see: ['pchem-2.9', 'kin-2.2'], tags: ['bond enthalpy', 'chains', 'kinetic stability'],
      refs: [`Morsch ch. 1${GUIDE}`, `Clayden 1e ch. 1–2${GUIDE}`, 'Brown et al., Chemistry: The Central Science, map on LibreTexts, 8.8, Table 1 (from Huheey, Keiter & Keiter 1993)', 'Introduction to Inorganic Chemistry (Wikibook), Appendix 3', 'NIST Chemistry WebBook, SRD 69 (enthalpies of formation)', 'Borden, Hoffmann, Stuyver & Chen 2017, J. Am. Chem. Soc. 139, 9010–9018 (abstract read)', 'University of Bristol, Molecule of the Month: Silane'],
      links: { 'bond enthalpies, first table': BROWN, 'second table': WIKIBOOK, 'enthalpies of formation': NIST, 'why O₂ is slow': 'https://doi.org/10.1021/jacs.7b04232', silane: 'https://www.chm.bris.ac.uk/motm/silane/silaneh.htm' },
      statement: String.raw`Three things together let carbon build long chains.
(a) A carbon atom has **four valences**, so a chain can go on, branch and close into rings, with room left for other atoms.
(b) The C–C link is **strong for a single bond**: about 346 kJ/mol on average, against 222 for Si–Si, 167 for N–N and 142 for O–O.
(c) At room temperature carbon chains react with oxygen and water only **slowly**.
Point (c) is about speed, not about energy. To put oxygen into a link changes the enthalpy by about
$$\begin{aligned}\Delta H\approx{}&D(\text{X–X})+\tfrac12D(\text{O=O})\\&-2\,D(\text{X–O}),\end{aligned}$$
where $D$ is an average bond enthalpy. For carbon this is about $-120$ kJ/mol: downhill. How long a chain lasts depends on the **barrier** $E_a$ in front of the reaction:
$$t_{1/2}=\frac{\ln2}{A}\,e^{E_a/RT}.$$`,
      idea: String.raw`A ledger of bonds has two sides. Breaking a link costs energy; the new links pay some back. For carbon and for silicon, oxygen pays back more than it costs, with either table. For silicon the net gain is two to four times as large. So neither chain is safe from oxygen because of its energy, and burning a whole carbon chain releases about 650 to 710 kJ/mol for each carbon, for two to five carbons.
Yet petrol stands in a can for years. The products lie lower, but the way there leads over a hill, and at room temperature almost no collision gets over it. A flame does two things: it is hot, and its reaction keeps it hot. Nothing in the ledger shows the hill. That needs a separate measurement, and it is why the third view has two sliders for one chain.
Silane, SiH₄, shows the other case. It catches fire in air by itself; methane needs a flame or a spark. Both burn downhill.`,
      caption: String.raw`**Open the links:** choose an atom, offer oxygen or water, and open links one by one. The two columns are the ledger for one link; the line adds them up. Compare silicon and water in both tables: the sign changes, so average bonds cannot settle that case. Nitrogen with oxygen comes out slightly uphill, yet its links are weak. **Burn it all:** make the chain longer. The energy for each carbon falls a little and levels off; it never comes near zero. The gold dots are measured. One table fits them within 10 kJ/mol, the other misses by 40 or more. **Gain or speed:** chain A releases much more than B and outlives it by far. Raise the temperature to 1,200 K and A too is gone in far less than a second. Then try to make a chain that releases much and lasts, and one that releases nothing and dies at once. Both can be done.`,
      scope: String.raw`**Average bonds** are taken over many molecules and hold for gases. Two open tables give 452 and 368 kJ/mol for Si–O, and 459 and 483 for O–H. The first table comes from Huheey, Keiter and Keiter, as printed in Brown and others; for C=O in CO₂ we use 799 from the second, because its own 749 is not the value for CO₂.
**Water and silicon.** The tables give −89 and +18 kJ/mol for a link. Measured enthalpies make SiH₄ + 2 H₂O → SiO₂ + 4 H₂ release about 462 kJ/mol. That reaction breaks Si–H bonds and no Si–Si bond, so it does not decide the sign for a chain.
**Measured** means computed from enthalpies of formation in the NIST WebBook and the standard value for CO₂. Water counts as vapour. We have carbon chains up to five atoms, and silane only. In the bond estimate quartz counts as four Si–O bonds for each Si.
**Chains of silicon exist.** The Bristol page reports silanes characterised up to ten atoms and work of 2016 on up to 19. They burn in air.
**The barrier view is an illustration:** one step, $A=10^{13}$ per second, and barriers that you choose. They are not measured for any chain. A real flame is a network of many steps.
**Why O₂ is slow** is argued about. The usual reason in textbooks is spin: O₂ has two unpaired electrons, most molecules none. Borden, Hoffmann, Stuyver and Chen give a thermodynamic reason, the large resonance stabilisation of O₂. The page gives no single cause.`,
      viz: chainViz,
    },
    {
      num: '1.2', kind: 'Method', name: 'Skeletal formulas',
      deps: ['org-1.1'], see: ['graph-1.1.1b'], tags: ['line drawing', 'valence', 'hydrogen count'],
      refs: [`Clayden 1e ch. 2${GUIDE}`, 'Morsch et al., Organic Chemistry (LibreTexts), 1.12 and 2.2', 'OpenSMILES specification, 3.1.5', 'ChEBI 27732, 18346 and 3374 (structures, CC BY 4.0)'],
      links: { 'drawing chemical structures': `${LT}01%3A_Structure_and_Bonding/1.12%3A_Drawing_Chemical_Structures`, 'formal charges': `${LT}02%3A_Polar_Covalent_Bonds_Acids_and_Bases/2.02%3A_Formal_Charges`, 'the same rule for computers': 'http://opensmiles.org/opensmiles.html', ChEBI: CHEBI },
      statement: String.raw`A **skeletal formula** draws a molecule by its bonds.
(a) Every corner and every end of a line is a **carbon** atom, unless a letter stands there.
(b) Hydrogens on carbon are left out.
(c) All other atoms are written, together with the hydrogens they carry. Lone pairs are usually left out.
Nothing is lost, because carbon has four valences. An uncharged carbon with all its electrons in pairs hides
$$h=4-\sum(\text{orders of its lines})$$
hydrogens. A double line counts 2 and a triple line 3. If the sum is above 4, the drawing is wrong.
A **charge must be drawn**: a carbon with a charge, C⁺ or C⁻, or with a single unpaired electron, holds one hydrogen fewer than the rule says.`,
      idea: String.raw`The drawing leaves out what the reader can work out. Four valences are the key: once the lines at a corner are counted, the hydrogens follow by subtraction. That is why a drawing of caffeine needs six letters for 24 atoms.
The rule also tests the drawing. A corner with five lines asks for minus one hydrogen, which no molecule can supply. A computer uses the same subtraction when it reads a molecule from a line of text.
But a legal drawing need not be the one you meant. Leave out the letters OH at the end of ethanol, and the line end becomes a carbon: the drawing now says propane. Every valence is right, and the molecule is wrong. Only a comparison with the formula or the name finds that.`,
      caption: String.raw`**Rub out and count:** press “every atom”, then “no H on carbon”, then “lines only”, and see how little is left on the page. Tap a carbon, or use the slider, and say how many H it hides. A count that reaches four turns green. When all carbons are right, the formula appears. In vanillin and capsaicin watch the OH and NH: those hydrogens are written, not hidden. **Mend a drawing:** each card has one fault. Tap a line or an atom, or use the slider, and change it. For the first, take one line off the double bond. For the second, first make line 2 single, then line 1 double. In the other two no valence is broken at all: the drawing is legal but says something else, a missing OH or a missing charge.`,
      scope: String.raw`The rule holds for uncharged carbon with paired electrons. A few real species, such as carbenes and carbon monoxide, fall outside it.
**Caffeine and the benzene rings** can be drawn with their double lines in other places. We fixed one drawing for each. The hydrogen count is the same in all of them.
**Shape in space** is not shown here: no wedges, and lengths and angles are only drawn neatly.
In the mending view you can change orders, letters (C, N, O) and charges. “Can hold” uses the usual valences: C 4, N 3, O 2; with a charge C 3, N⁺ 4, N⁻ 2, O⁺ 3, O⁻ 1. Other atoms and other valences exist.
The structures are from ChEBI, the drawings are ours. The IUPAC standards for drawing (2008) could not be opened; the rules follow the open textbook of Morsch and others.`,
      viz: skeletonViz,
    },
    {
      num: '1.4', kind: 'Concept', name: 'Functional groups',
      deps: ['org-1.2'], see: ['pchem-7.12'], tags: ['functional group', 'boiling point', 'acidity', 'pattern matching'],
      refs: [`Clayden 1e ch. 2${GUIDE}`, 'Morsch et al., Organic Chemistry (LibreTexts), 2.7 (Table 1) and 3.1', 'NIST Chemistry WebBook, SRD 69 (boiling points)', 'ChEBI 18208, 18346 and 3374 (structures, CC BY 4.0)'],
      links: { 'functional groups': `${LT}03%3A_Organic_Compounds-_Alkanes_and_Their_Stereochemistry/3.01%3A_Functional_Groups`, 'typical pKa': `${LT}02%3A_Polar_Covalent_Bonds_Acids_and_Bases/2.07%3A_Acid_and_Base_Strength`, 'boiling points': NIST, ChEBI: CHEBI },
      statement: String.raw`A **functional group** is a small group of atoms that reacts in a characteristic way, and does so in much the same way in different molecules.
Physical properties change with the group too. Propan-1-ol and methoxyethane are isomers, C₃H₈O. The alcohol boils about 87 K higher.
A group is read as a **whole pattern**, larger patterns first:
- C=O with OH is a **carboxylic acid**, not a ketone and an alcohol;
- C=O with O–C is an **ester**, not a ketone and an ether;
- C=O with N is an **amide**, not a ketone and an amine;
- OH on a benzene ring is a **phenol**, not an ordinary alcohol.
“Much the same” has limits. Neighbours and rings change what a group does.`,
      idea: String.raw`Most of a molecule is a frame of C–C and C–H bonds that does little. Reactions happen where electrons are unevenly shared or loosely held: at O, N, S, Cl and at double bonds. Sort molecules by those places, and millions of compounds become a few dozen kinds.
Why read the larger pattern first? Atoms that are linked directly share their electrons. The nitrogen of an amide gives part of its lone pair to the C=O beside it. It is therefore hardly basic, while an amine is. The O–H shows the same thing in numbers. In a carboxylic acid the typical pKa is 4–5, in a phenol 9.9, in an alcohol 16–18. That is a factor of about a million million between the first and the last, for the same two letters.
To see what a group does, compare molecules of equal size. Otherwise you measure the size as well.`,
      caption: String.raw`**Swap the end:** set the two sliders to any pair of ten small molecules and compare boiling points. The first pair are isomers, so only the kind of group differs. Then set propane against propanamide: a huge gap, but the mass has changed as well. Look for pairs that lie one above the other in the chart. The lower panel marks how readily the group gives up H⁺: each unit of pKa to the left is a factor of ten. **Find the groups:** tap an atom, choose a name, claim it. Try “ketone” on the C=O of penicillin and read why it is refused. Vanillin and capsaicin share a piece: a phenol with an ether beside it. **Rules of reading:** the amide rule starts switched off, and penicillin seems to hold two ketones and two amines. Switch it on, and they are gone. Then take the acid and the ester rule from aspirin.`,
      scope: String.raw`**Boiling points** are a few values from the NIST WebBook (SRD 69), most of them within 2 K. For propanamide it lists 486 K once and about 495 K four times; the bar shows both. For methoxyethane it lists 283 and 280 K, and an outlying 312 K; we use 283.
**The skeleton.** Eight of the ten have three carbons in a row with the group at the end, and in four of these the last carbon belongs to the group. Propane has no group. In methoxyethane an oxygen sits inside the chain, so it is an isomer, not a swap of the end. All ten have three carbons.
**pKa values** are typical ones for a class, not for one molecule. For water the table prints 14.00, from the ion product of water; on the scale used for alcohols it would be 15.7.
**The reader** knows twelve groups and tests bonds only. Rings are not marked as such: one of the two amides of penicillin closes a ring of four atoms and is more reactive than an open one. The page counts it as an amide. Smell and solubility are left out, because we found no open measured data to check.
Structures from ChEBI, except aspirin, a textbook molecule. Drawings, rules and program are ours; wedges are left out.`,
      viz: groupsViz,
    },
    {
      num: '1.5', kind: 'Method', name: 'Systematic names',
      deps: ['org-1.3', 'org-1.4'], see: ['graph-1.1.1b', 'toc-5.1'], tags: ['nomenclature', 'IUPAC', 'graph isomorphism'], credit: 'Geneva conference, 1892; IUPAC recommendations, 2013',
      refs: [`Clayden 1e ch. 2${GUIDE}`, `Morsch ch. 3${GUIDE}`, 'IUPAC Recommendations and Preferred Names 2013, web version: P-14.5, P-41, P-44, P-45, P-61.2.1', 'OPSIN, name-to-structure service, EMBL-EBI (names tested on 24 December 2026)', 'ChEBI 27732 (names of caffeine, CC BY 4.0)', 'Hepler-Smith 2015, Ambix 62, 1–28 (abstract read)', 'Hepler-Smith 2015, Chemistry International, 10.1515/ci-2015-0232 (search excerpt only)'],
      links: { 'IUPAC 2013, choice of the parent': 'https://iupac.qmul.ac.uk/BlueBook/P4.html', OPSIN: 'https://www.ebi.ac.uk/opsin/', ChEBI: CHEBI, 'Geneva 1892': 'https://www.ncbi.nlm.nih.gov/pubmed/26173340' },
      statement: String.raw`A systematic name is a recipe for drawing the molecule: a **parent chain**, an **ending** for the senior group, and **prefixes** with numbers for the rest. For open carbon chains the preferred name is found by tests in this order:
(1) the ending names the senior class present. Here: acid > aldehyde > ketone > alcohol;
(2) the chain carries as many of these groups as possible; then it is the **longest**; then it has the most multiple bonds;
(3) lowest numbers for the ending, then for the multiple bonds;
(4) most prefixes, then lowest numbers for them, all taken together;
(5) prefixes in alphabetical order, without counting di-, tri-.
One structure has one **preferred** name. It can have many other names that also describe it. So a bad choice of chain usually gives a clumsy name for the **same** molecule.`,
      idea: String.raw`A name must do two jobs. Reading it back must give one structure, or the name is ambiguous. And two chemists should write the same name, or an index cannot be used.
The first job is easy. Start from any chain, say what hangs where, and the molecule can be rebuilt. 2-Ethylpentane is a perfectly clear instruction. It builds the same molecule as 3-methylhexane.
The second job needs the list of tests. Each test throws out candidates until one is left. The tests are conventions, and they can change. Before 2013 a chain with the double bond came before a longer one without it. CH₂=C(C₂H₅)(C₃H₇) was 2-ethylpent-1-ene then, and is 3-methylidenehexane now. The molecule did not notice.
Names go wrong in two other ways. A wrong number can build **another** molecule, and some names ask a carbon for five bonds.`,
      caption: String.raw`**From structure to name:** move the slider through all chains and directions. The page writes the name for each and runs the tests in order; the first failure decides. Then read the last line: the clumsy name still builds the same molecule. For C₇H₁₄ change the rule. For C₅H₁₀O₂ take the ending from the C=O. **From name to structure:** type a name, or choose C₇H₁₆ and press “next example” four times. The page builds what the name says and compares it with the molecule asked for. You meet all four outcomes: same molecule, another molecule, impossible, preferred. **Older names:** ten names for caffeine. Green atoms can be placed by numbers and rules. For the orange ones you must know a word, such as theine or purine. Even the systematic name keeps nine atoms behind the word “purine”.`,
      scope: String.raw`Our program covers open chains of up to ten carbons with C=C, C≡C, OH, C=O, COOH, Cl and simple branches. Rings, other atoms and shapes in space, such as cis and trans or left and right, are not handled. The list of classes in the statement is short: anhydrides, esters, acid halides, amides and nitriles stand between acids and aldehydes, and amines come after alcohols. Ethers have no such ending; they enter as prefixes.
**What was checked.** For the names 2-ethylpentane, 2-methylbutan-3-ol, 2-propylbut-1-ene, 2-ethylpent-1-ene and 3-methylidenehexane our reader and the public program OPSIN build the same graphs. Both refuse 2,2,2-trimethylpropane as a molecule. Our reader also takes the older style with the number in front of the chain, as in 2-ethyl-1-pentene, and butanone without a number. It then gives today’s preferred name.
**The two rules.** The change of 2013 is stated in P-44.3 of the IUPAC recommendations. Which rule your textbook follows, you must check. “Preferred” is IUPAC’s own word; other names stay allowed in general use.
**“Usually”** is a judgement from the cases on this page, not a count over all names.
**Caffeine.** Names and languages are from ChEBI; which atoms a name “places” is our own count. Many other names exist.
**History.** By Hepler-Smith’s account chemists met in Geneva in April 1892. Charles Friedel had started the reform. Adolf von Baeyer’s wish for one name for each structural formula prevailed.`,
      viz: namesViz,
    },
  ],
};
