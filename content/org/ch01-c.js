// Organic Chemistry, chapter 1, part c: 1.7, 1.8, 1.10 and 1.11. Views in ch01c.viz.js, models in ch01c.model.shared.js, data and texts in ch01c.data.shared.js.
import { kekuleViz, lewisViz, resonanceViz, ureaViz } from './ch01c.viz.js';

const LT = 'https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_(Morsch_et_al.)/02%3A_Polar_Covalent_Bonds_Acids_and_Bases/2.0', COD = 'https://www.crystallography.net/cod/', CCC = 'https://cccbdb.nist.gov/expgeom2x.asp?casno=75127&charge=0', IEC = 'https://publicacions.iec.cat/repository/pdf/00000507%5C00000033.pdf';

export default {
  collection: 'org', chapter: 1,
  items: [
    {
      num: '1.7', kind: 'Method', name: 'Lewis structures and formal charge',
      deps: ['qchem-6.1'], see: ['qchem-5.13', 'qchem-5.11', 'em-1.11', 'em-4.10'], tags: ['octet', 'lone pairs', 'dipole moment'],
      credit: 'G. N. Lewis, electron pairs, 1916; I. Langmuir, octets and the counting equation, 1919–1921',
      refs: ['Morsch ch. 1 (syllabus guide); sections 2.2 and 2.4 read', 'Nelson, Lide & Maryott 1967, Selected Values of Electric Dipole Moments, NSRDS-NBS 10', 'NIST CCCBDB, SRD 101, release 22 (geometries)', 'Kim et al. 2015, Sci. Rep. 5, 16307 (carbon monoxide)', 'Jensen, Abegg, Lewis, Langmuir, and the Octet Rule (reprint 25)', 'Milner-White 1997, Protein Sci. 6 (abstract read)', 'Rosenblum, Nethercot & Townes 1958, Phys. Rev. 109, 400 (not read; sign of the CO dipole)'],
      links: { 'formal charges': `${LT}2%3A_Formal_Charges`, 'rules for drawings': `${LT}4%3A_Rules_for_Resonance_Forms`, 'dipole moments 1967': 'https://nvlpubs.nist.gov/nistpubs/Legacy/NSRDS/nbsnsrds10.pdf', geometries: CCC, 'potential of CO': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4635358/', 'octet rule, history': 'https://homepages.uc.edu/~jensenwb/reprints/025.%20Octet%20Rule.pdf', 'nitrogen in amides': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2143592' },
      statement: String.raw`A Lewis structure shows the valence electrons of a molecule as pairs. A pair is either a link between two atoms or a lone pair on one atom. The **formal charge** of an atom is
$$q=V-L-\tfrac12 B .$$
$V$ counts the valence electrons of the free atom, $L$ the electrons in its lone pairs, $B$ the electrons in its bonds.

The rule pretends that every bond is shared equally. So $q$ is **bookkeeping, not a measurement**. The formal charges of all atoms add up to the charge of the molecule.

To choose among drawings of molecules made of H, C, N and O, take these rules in order:
- full octets (two electrons for H);
- few formal charges;
- negative charge on the more electronegative atom.`,
      idea: String.raw`**Why the sum never changes.** Moving a pair from an atom into a link takes one electron from the count of that atom and gives one to its neighbour. What one gains the other loses.

**How many links?** Let the $h$ hydrogens want 2 electrons and the $n$ other atoms 8, and let there be $E$ valence electrons. Shared pairs count twice, so full octets need
$$\frac{8n+2h-E}{2}$$
links. Carbon monoxide has $E=10$: it needs $(16-10)/2=3$. Langmuir used a count of this kind.

**The rules collide in carbon monoxide.** Three links give $\mathrm{C^-}$ and $\mathrm{O^+}$, against the third rule. Two links give no charges, but leave carbon with six electrons. The first rule wins.

**What the dipole says.** Electronegativity alone suggests a minus on oxygen. The measured dipole points the other way, with the minus end at carbon, as the drawing has it. But whole charges would give 5.42 D, and 0.112 D is measured. The formal charge is not the cause of the sign. In a calculation of 2015, computed atomic charges taken as round balls give about 2.4 D in the wrong direction; the lopsided cloud on carbon turns the sum round.`,
      caption: String.raw`**Place the pairs:** pick a molecule. The gold patch marks the place you take a pair from. Choose it with “take a pair from”, or tap a pair. Then tap the place next to it, or use the buttons: one pair goes there, and the patch stays. Watch the books: the charges change, their sum stays 0. In ozone, move one pair from an end into its link. Now you have the best drawing, and its mirror image is just as good. Then find the best one for carbon monoxide: take from the O atom and tap the link twice, or press “move it left” twice. It breaks rule 3 and still wins.

**Test against the dipole:** the purple bar is what point charges as large as the formal charges would give, the green bar is the measurement. At 100% two bars are too long and two too short. Move the slider, or let it fit one molecule. No single setting fits all four. The best drawing of formamide has no charges at all, so its bar stays at zero, yet 3.73 D are measured. Switch to one drawing only: the bar of ozone grows even longer.`,
      scope: String.raw`Octets hold well for C, N, O and F. Molecules with an odd number of electrons, boron compounds and heavier atoms such as sulfur need more care. The view allows one to three pairs in a link and keeps the links to H and CH₃ fixed. The electronegativities are Pauling’s (H 2.1, C 2.5, N 3.0, O 3.5).

**Do not generalise from carbon monoxide.** Formal charges overstate its dipole 48 times and that of ozone 6 times. For nitromethane they give only 0.78 of the measured value, since polar bonds that the count ignores add to it.

**A plus in the drawing is not a positive atom.** In a second drawing of an amide nitrogen carries a plus. Milner-White argues from calculations and force fields for a net negative nitrogen.

The dipoles come from a critical table of 1967, with stated errors of 1 to 2%, or 0.01 to 0.02 D for small values. The table gives sizes. The direction in carbon monoxide was fixed in 1958 by a paper we did not read; we take it from the article of 2015.

Jensen stresses that the octet rule was not Lewis’s invention and goes back to Mendeleev and Abegg.`,
      viz: lewisViz,
    },
    {
      num: '1.8', kind: 'Concept', name: 'Resonance forms are not isomers',
      deps: ['org-1.7', 'qchem-6.4'], see: ['qchem-6.6', 'qchem-6.16', 'qchem-6.17', 'qchem-6.8'], tags: ['resonance', 'bond length', 'curved arrows', 'tautomers'],
      credit: 'L. Pauling and G. W. Wheland, 1930s; C. K. Ingold, mesomerism',
      refs: ['Clayden 1e ch. 7 (syllabus guide; not read for this page)', 'Morsch ch. 2, sections 2.3 and 2.4', 'Ishizawa, Setoguchi & Yanagisawa 2013, Sci. Rep. 3, 2832 (calcite)', 'Bats et al. 2003, Acta Cryst. E, 10.1107/S1600536803019494 (acetamide)', 'Lithium enolate: COD 7715143, 10.1039/d4dt00211c (2024; data read, article not read)', 'NIST CCCBDB, SRD 101, release 22', 'Kemnitz & Loewen 2007, J. Am. Chem. Soc., 10.1021/ja0663024 (abstract read)', 'Gavroglu & Simões 2012, Hyle 18', 'Pechenkin 1995, Llull 18, 135–166 (first pages read)'],
      links: { resonance: `${LT}3%3A_Resonance`, 'rules for the forms': `${LT}4%3A_Rules_for_Resonance_Forms`, calcite: `${COD}1547350.html`, acetamide: `${COD}2202901.html`, 'lithium enolate': `${COD}7715143.html`, formamide: CCC, 'amide resonance': 'https://doi.org/10.1021/ja0663024', 'Pauling and Hückel': 'https://hyle.org/journal/issues/18-1/gavroglu-simoes.htm', 'campaign of 1949–1951': 'https://documat.unirioja.es/descarga/articulo/62151.pdf' },
      statement: String.raw`Some molecules need more than one Lewis structure. These **resonance forms** describe one molecule. They may differ only in the places of $\pi$ pairs and lone pairs:
- every atom stays where it is, and no $\sigma$ bond breaks;
- the number of electrons, the total charge and the number of unpaired electrons stay the same.

A double-headed arrow joins the forms:
$$\mathrm{O{=}C{-}N\ \longleftrightarrow\ {}^-O{-}C{=}N^+}$$
It is not the sign of an equilibrium. The molecule **does not switch** between forms and is no mixture of them. It has one structure all the time.

**Isomers** are different molecules with the same formula. Here we meet constitutional isomers, whose atoms are linked in a different way. If a hydrogen atom moves from N to O, an amide becomes another compound, its tautomer.`,
      idea: String.raw`**Why several drawings.** A Lewis structure puts each pair on one atom or between two. Some pairs spread over three or more atoms. One drawing cannot show that, so we take several and blend them in mind.

**How to find the forms.** One lone pair moves into a link, and a $\pi$ pair of the neighbouring link moves out onto its atom. If only the first happens, carbon gets ten electrons. If only the second happens, carbon keeps six: a legal but poor form.

**What blending explains.** Carbonate has three equally good forms, so the three bonds should be equal. In calcite each measures 1.272 Å.

**What blending does not measure.** A length tells the weight of a form only if we know the lengths of a pure one-bond and a pure two-bond link. With 1.427 and 1.205 Å the mean for carbonate is 1.353 Å; with 1.35 and 1.20 Å it is 1.300 Å. Neither is 1.272 Å. And two bonds of one amide ask for different weights.`,
      caption: String.raw`**Push the pairs:** an orange arrow moves two electrons. The first push is set: press it, and the second form of carbonate joins the other panel. Then let a pair come in from atom 3 and go out to atom 2. Try only one arrow at a time and read what goes wrong. In acetamide, let atom 3 give a pair: the CH₃ group has none. Switch on “move an atom too”: the purple drawing has the same atoms, but other neighbours. It is another molecule.

**Weigh the forms:** it opens with formamide gas. Slide the weight: one bond gets longer, the other shorter. The open green rings show which weight each measured length asks for. The two rings are far apart, so no weight fits both. Change the reference lengths, and one ring moves although the molecule is the same. Try calcite: give each form the same number of parts and the lengths agree with one another, but not with 1.272 Å.`,
      scope: String.raw`**The weights are not measured here.** They depend on the reference lengths, which are our choice: methanol and formaldehyde (or a textbook pair for C–O), methylamine, propene and ethene. For C=N we had no measured length and took 1.27 Å, a typical value. With 1.30 Å the C–N bond of formamide would ask for 71% instead of 60%. That a length follows the weight on a straight line is an assumption too.

**The mismatch in amides** was used against the resonance picture. Kemnitz and Loewen answer that a small change in C–O and a large one in C–N is what the model predicts, and that weights from calculations follow the barriers to turning about C–N.

**Do not mix gas and crystal.** Hydrogen bonds in crystals shorten C–N and lengthen C=O, so formamide gas and crystalline acetamide are kept apart. In the enolate, lithium sits on oxygen; it is no test of the free ion. The six units are averaged. In calcite the symmetry of the crystal makes the three bonds equal, so equality is consistent with equal forms and no independent proof.

**A dispute about words.** In 1937 Hückel called “resonance” a false analogy with swinging pendulums and preferred “mesomerism”. Pauling admitted an “element of arbitrariness” but held the concept useful. In the Soviet Union resonance was attacked in 1949–1951. Pechenkin reads that campaign as a religious rite in science. Bykov, who had taken part in it, treated its core as legitimate criticism, as Pechenkin reports.`,
      viz: resonanceViz,
    },
    {
      num: '1.10', kind: 'Paper', name: 'Ueber künstliche Bildung des Harnstoffs',
      paper: { authors: 'F. Wöhler', year: 1828, title: 'Ueber künstliche Bildung des Harnstoffs', venue: 'Annalen der Physik 88 (2): 253–256', doi: '10.1002/andp.18280880206' },
      introduces: [], deps: ['org-1.3'], see: ['pchem-1.17', 'pchem-1.18', 'org-1.11'], tags: ['history', 'urea', 'isomerism', 'vitalism'],
      credit: 'Friedrich Wöhler, 1828',
      refs: ['Wöhler 1828, all four pages read as page pictures', 'Yale CHEM 125a, lecture 21 (J. M. McBride), transcript', 'Moyano & Vidal 2024, Sobre la formació artificial de la urea, Institut d’Estudis Catalans', 'McKie 1944, Nature 153, 608 (not read)', 'Cohen & Cohen 1996, J. Chem. Educ. 73, 883 (not read)', 'Ramberg 2000, Ambix 47, 170–195 (not read; search excerpts only)'],
      links: { 'the paper (scan)': 'https://archive.org/details/sim_annalen-der-physik_1828_12', 'in English': 'https://web.chemteam.info/Chem-History/Wohler-article.html', 'Yale lecture 21': 'https://oyc.yale.edu/chemistry/chem-125a/lecture-21', 'Moyano & Vidal 2024': IEC, 'McKie 1944': 'https://doi.org/10.1038/153608a0', 'Cohen & Cohen 1996': 'https://doi.org/10.1021/ed073p883', 'Ramberg 2000': 'https://doi.org/10.1179/amb.2000.47.3.170' },
      statement: String.raw`Four pages. **What they say:**
- Cyanic acid and ammonia, brought together, give urea instead of the expected salt, ammonium cyanate.
- This is an example of the artificial production of an organic, “sogenannten animalischen” (so-called animal), substance from inorganic ones.
- The new crystals and urea from urine are perfectly identical. The evidence is their behaviour side by side.
- Ammonium cyanate with one atom of water has, by calculation, the composition that William Prout had found for urea.
- Equal composition can go with very different properties.

**What they do not say:** the word “Lebenskraft” (life force) does not occur. No analysis of the artificial crystals is reported.

The later story, that this paper killed the belief in a life force at one blow, is not in the paper.`,
      idea: String.raw`**The chemistry today.** Ammonium cyanate and urea have the same atoms, linked in different ways:
$$\mathrm{NH_4OCN\ \longrightarrow\ OC(NH_2)_2}$$
They are isomers. Wöhler ends with this puzzle, compares cyanic with fulminic acid, and refrains from drawing a general law. Berzelius introduced the word isomerism soon after.

**The atom of water** comes from the wrong formula of that time for the cyanates. The “atoms” of 1828 are not ours either: the table counts 4 N, 2 C, 8 H and 2 O. Halve them and you have $\mathrm{CH_4N_2O}$, which is right.

**The table has slips.** Prout’s four numbers add up to 99.945, not 99.875. From the weights of Berzelius that the paper prints, oxygen comes out as 26.42, not 26.24: two digits have changed places. J. M. McBride points out both.

**Is the agreement a triumph of measurement?** McBride says that Prout fitted the values to whole-number weights. Whole numbers do give the printed values within 0.03.`,
      caption: String.raw`**Search the paper:** each bar is a word. The search starts with “organisch”. Go to the next place and read the sentence, with our English below. Then press “Lebenskraft”. Try letters of your own, such as “Natur”, “Prout” or “leben”, or words in a row, such as “organische Substanz”.

**Check its table:** it opens with ammonium cyanate alone, and nothing fits. Add one atom of water. Three numbers now agree within 0.01, oxygen does not. Cut the digits off instead of rounding, then read 26.24 as 26.42: all four agree. Now switch to Prout’s analysis: his values differ from the calculation by up to 0.23 points. Take whole-number weights instead, and see how near they come.

**Sort the voices:** ten statements from 1828 to 2024. Read each, then choose a reading from the buttons. The dots take its colour. Do any of the early voices use urea against a life force? The page does not mark your choice, and more than one reading can be defended.`,
      scope: String.raw`**What we read.** We read the paper on the page pictures. The English on the page is ours, partly shortened, and checked against the text at ChemTeam. Two passages on laboratory work are not shown; we keep only a list of their words, so words in a row cannot be found there. The letters and the texts of Berzelius, Dumas, Liebig and Gerhardt we know only as Moyano and Vidal quote or report them. Prout’s paper we did not read, so “fitted values” is McBride’s reading.

**The legend and its critics.** McKie called it “a chemical legend” in 1944. Cohen and Cohen (1996) and Ramberg (2000) wrote about it too. We know these three only from their records and from search excerpts.

**A middle view.** Moyano and Vidal, two chemists, take two kinds of vitalism from the historian B. S. Jørgensen, whose article we did not read. They see strong evidence against a *chemical* vitalism, the belief that the compounds of living things need a force of their own, and none against a *physiological* one, which speaks of whole living bodies. They describe a slow change through the century.

**Do not turn the legend round either.** The first paragraph does speak of an organic substance from inorganic ones, and Wöhler’s letter to Berzelius shows that this mattered to him. The same letter names the objection: cyanic acid and ammonia had always come from organic matter.

The choice of ten voices is ours. Another choice could tilt the picture.`,
      viz: ureaViz,
    },
    {
      num: '1.11', kind: 'Paper', name: 'Kekulé 1858: carbon is tetravalent and links to itself',
      paper: { authors: 'August Kekulé', year: 1858, title: 'Ueber die Constitution und die Metamorphosen der chemischen Verbindungen und über die chemische Natur des Kohlenstoffs', venue: 'Justus Liebigs Annalen der Chemie 106 (2): 129–159', doi: '10.1002/jlac.18581060202' },
      introduces: ['org-1.1'], deps: ['org-1.2', 'pchem-1.18'], see: ['qchem-5.13', 'org-1.10'], tags: ['history', 'valence', 'chemical structure', 'priority'],
      credit: 'August Kekulé, 1858; Archibald Scott Couper, 1858, independently; Alexander Butlerov, “chemical structure”, 1861',
      refs: ['Kekulé 1858, original pp. 153–157, read in Ostwald’s Klassiker 145 (1904)', 'Couper 1858, On a New Chemical Theory, Phil. Mag. (4) 16, 104–116', 'Kekulé 1858, Observations on Mr. Couper’s New Chemical Theory, Phil. Mag. (4) 16, 478–479', 'Butlerov 1861, Zeitschrift für Chemie und Pharmacie, 549–560 (excerpt in English)', 'Rocke 1981, British Journal for the History of Science 14, 27–57 (abstract read)', 'Yale CHEM 125a, lecture 23 (J. M. McBride), transcript'],
      links: { 'Kekulé, reprint 1904': 'https://archive.org/details/bub_gb_uJ4EAAAAYAAJ_2', Couper: 'https://web.lemoyne.edu/giunta/couper/couper.html', 'Phil. Mag. 16': 'https://archive.org/details/londonedinburghp16maga', Butlerov: 'https://web.lemoyne.edu/giunta/butlerov.html', Rocke: 'https://doi.org/10.1017/S0007087400018276', 'Yale lecture 23': 'https://oyc.yale.edu/chemistry/chem-125a/lecture-23' },
      statement: String.raw`Kekulé counts **units of affinity**: H and Cl have one, O has two, N has three. In the simplest carbon compounds the units bound to one carbon atom always add up to four. So carbon is “vieratomig (oder vierbasisch)”, today: **tetravalent**.

If a body holds several carbon atoms, one must assume that they **join one another**. In the simplest case neighbours use one unit each. Of the $4n$ units of $n$ atoms, $2(n-1)$ are then spent inside, and
$$4n-2(n-1)=n(4-2)+2=2n+2$$
stay open for other atoms.

Two more allowances come with it:
- O and N may give carbon only **some** of their units and hold other atoms with the rest;
- in bodies such as benzene the carbon atoms are packed **more densely**.`,
      idea: String.raw`**What it adds up.** The rule needs only a formula. For two carbon atoms the open places are 6. Ethyl hydride (ethane) offers 6, acetonitrile $3+3$, cyanogen $3+3$, aldehyde $4+2$. For five carbon atoms the paper names eight bodies. Today’s formulas give 12 for seven of them; valeryl oxide, today $\mathrm{C_{10}H_{18}O_3}$, gives 12 only per half molecule.

**Where it needs help.** Alcohol offers $6+2=8$ units for 6 places. One unit of oxygen may hold hydrogen, and then it fits. Benzene offers only 6 units for 14 places.

**What each allowance costs.** A rule that saves every case forbids little. With both allowances it still refuses an odd number of units, more hydrogen than there is room for, and a lone carbon atom left unfilled. Oxygen counted twice can also hide a double link: angelic acid passes the simple rule.

**Why it needed the right weights.** Four per atom is true if C weighs 12. With C = 6 the same analysis of marsh gas reads $\mathrm{C_2H_4}$, two for each. In Couper’s first pages four belongs to the double atom $\mathrm{C_2}$.`,
      caption: String.raw`**Count the units:** each small ring is an open place on carbon. Step through the substances. The first twelve fit the bare rule. Alcohol does not: allow O and N to hold other atoms. Elayl (ethylene), benzene and naphthalene need the other switch. In the chart, dots that share a place are set side by side. Change the numbers of atoms and make your own formula: with one hydrogen too many or too few, nothing helps. The readout counts how many formulas are still allowed.

**Change the weights:** the bars show the weight of one molecule, cut into atom signs. With C = 6 and O = 8 nothing fits. Set C = 12, and marsh gas has four for each carbon. Set O = 16 too, and all four bodies fit.

**Compare the texts:** choose a claim and a text, or tap a cell. Read the words, then mark the cell. The readout tells who comes first by your marks. The page gives no verdict.`,
      scope: String.raw`**The rule has a stated range.** In the reply to Couper Kekulé says that the formula holds “for a certain class of compounds”. So benzene lies outside its hypothesis and does not refute it. The paper has no line formulas and does not use the word valence. The chains, rings and coloured links here are our drawing, with all chains straight. Named substances get the links of today where the count allows it; for a formula of your own we draw one of several possible molecules. We let S count as O, and set no limit to dense packing, because the paper names none. The total in the readout depends on our limits, above all on that of $2n+4$ hydrogen atoms.

**Ethylene is our step.** Kekulé says of benzene and naphthalene that their carbon is packed more densely. For ethylene, which also has too few units, the pages we read give no explanation.

**Dates.** Kekulé’s paper is dated 16 March and was published on 19 May 1858. Couper’s note was presented in Paris on 14 June; the longer English paper is of August 1858. McBride tells that Wurtz had left Couper’s manuscript in a desk. On 30 August Kekulé claimed priority in the Comptes rendus; in December the Philosophical Magazine printed it in English.

**Who deserves what?** Rocke writes that Kekulé and Couper published similar ideas independently and that Butlerov “restated, clarified, and enlarged upon” them. The abstract adds that Western historians were mostly unwilling or unable to master the Russian literature, and that Soviet historians’ arguments were often influenced by politics. We read only an English excerpt of Butlerov, so an empty cell means that we found nothing there.

**Reading Couper.** Couper starts with C = 6 and O = 8 and writes C₂ and pairs of O; later in the paper C is 12. In our second mode an O of weight 8 has one unit and holds nothing else.`,
      viz: kekuleViz,
    },
  ],
};
