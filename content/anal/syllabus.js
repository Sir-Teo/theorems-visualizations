// Syllabus — Analytical Chemistry and Spectroscopy (curated course; see collection.js for references)
//
// Sources consulted (December 2026):
//   Textbooks
//   - Harvey, Analytical Chemistry 2.1 (open): chapter list read on LibreTexts (1 Introduction … 7 Obtaining and
//     preparing samples, 8 Gravimetric, 9 Titrimetric, 10 Spectroscopic, 11 Electrochemical, 12 Chromatographic and
//     electrophoretic, 13 Kinetic, 14 Developing a standard method, 15 Quality assurance):
//     https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_(Harvey)
//   - Harris & Lucy, Quantitative Chemical Analysis, 11th ed.: chapters 0–27 read on the publisher's page:
//     https://macmillanlearning.com/college/us/product/Quantitative-Chemical-Analysis/p/1319164307
//   - Skoog, Holler & Crouch, Principles of Instrumental Analysis: contents overview (34 chapters) read in a library scan:
//     https://www.obalkyknih.cz/file/toc/469814/pdf  (the edition of the scan is not stated and the 7th edition was not
//     compared, so refs stay at chapter level and should be re-checked).
//   Courses
//   - NPTEL / IISc Bangalore, Modern Instrumental Methods of Analysis (J. R. Mudakavi):
//     https://archive.nptel.ac.in/content/syllabus_pdf/103108100.pdf
//   - NPTEL / IIT Kharagpur, Analytical Chemistry (D. Ray):
//     https://archive.nptel.ac.in/content/syllabus_pdf/104105084.pdf
//   - CHEM 370 Instrumental Analysis (A. Fischer), open lecture schedule: https://chem370.github.io/lecture-materials
//   Handbooks and lists
//   - Eurachem Guides (uncertainty, sampling, traceability, fitness for purpose, proficiency testing, qualitative analysis):
//     https://www.eurachem.org/index.php/publications/guides
//   Compared in a second, independent check (December 2026):
//   - Skoog, West, Holler & Crouch, Fundamentals of Analytical Chemistry, 10th ed., contents pages (library scan):
//     https://urn.ub.unibe.ch/urn:ch:slsp:ubba:0357450396:ihv:pdf
//   - Christian, Dasgupta & Schug, Analytical Chemistry, 7th ed., contents: https://www.kinokuniya.co.jp/f/dsg-02-9780470887578
//     Both have precipitation titrations, decomposing the sample (Christian: sample preparation), method validation and
//     kinetic methods; these were missing and are now 3.6, 1.10, 2.11 and 8.10.
//   - Keeler, Understanding NMR Spectroscopy, contents: https://obalkyknih.cz/file/toc/448483/pdf ; Weil & Bolton, Electron
//     Paramagnetic Resonance (2nd ed.), chapter records at Crossref (10.1002/9780470084984.ch3).
//   - Wikipedia, "Analytical chemistry" (section list): https://en.wikipedia.org/wiki/Analytical_chemistry
//   Open data named in the lessons (addresses reached in December 2026 unless noted)
//   - NIST Chemistry WebBook https://webbook.nist.gov/chemistry/ ; NIST Atomic Spectra Database https://physics.nist.gov/asd ;
//     NIST XPS Database https://srdata.nist.gov/xps/ ; NIST X-ray attenuation tables ; SRM 1643f certificate
//     https://tsapps.nist.gov/srmext/certificates/1643f.pdf ; CIAAW isotopic abundances https://www.ciaaw.org/
//   - MassBank https://massbank.eu/MassBank/ ; nmrshiftdb2 https://nmrshiftdb.nmr.uni-koeln.de/ ; HITRAN https://hitran.org/ ;
//     PhotochemCAD spectra https://omlc.org/spectra/PhotochemCAD/ ; RRUFF https://rruff.info/ (refused our automated check)
//   - Flint home samples 2015 https://flintwaterstudy.org/2015/12/complete-dataset-lead-results-in-tap-water-for-271-flint-samples
//   - UCI Glass Identification https://archive.ics.uci.edu/dataset/42/glass+identification and Wine https://archive.ics.uci.edu/dataset/109/wine
//   - BGS/DPHE groundwater arsenic survey of Bangladesh (CSV, 3534 wells; the older address now redirects)
//     https://www.bgs.ac.uk/groundwater/quality/groundwater-and-health/arsenic-contamination-of-groundwater/bangladesh-reports ;
//     Water Quality Portal https://www.waterqualitydata.us/ ; NOAA halocarbons https://gml.noaa.gov/hats/
// Terms of use differ between these sources and must be read before any of their data are copied into a lesson.
//
// Landmark papers: every citation with a DOI was checked against its Crossref record (December 2026). Crossref prints the
//   title of Tswett's paper with a misprint ("chrematographische"); the usual spelling is given here.
// Gaps filled after comparing the sources: reporting of non-detects, guard bands, confidence levels of identification,
//   contextual bias in the forensic laboratory, leakage in chemometric validation, low-cost paper tests.
// Credit: no "introduces" is given where a paper reviews or joins ideas already in print. Fenn et al. 1989 is a review; the
//   charge ladder was solved in Mann, Meng & Fenn, Anal. Chem. 61 (1989) 1702–1708, doi:10.1021/ac00190a023. Chemical shifts
//   between compounds were reported before Arnold et al. 1951, who resolved them, with their areas, inside one molecule.
// The paper test cards of 12.7 follow Weaver et al., Anal. Chem. 85 (2013) 6453–6460, doi:10.1021/ac400989p.
// Left out, and why:
//   - ideas owned by existing collections and used here as deps, not repeated: Beer–Lambert (waves-4.15); pH, buffers and
//     titration curves (pchem-7.12 to 7.15); Debye–Hückel, Nernst, Faraday and the principle of the glass electrode (pchem-8);
//     selection rules, rotational and vibrational spectra, group frequencies, Raman scattering, the Jablonski diagram,
//     photoelectrons, chemical shift and spin–spin coupling (qchem-8 to qchem-10); Stern–Volmer and FRET (kin-7); optical
//     activity (waves-9.11); Fourier-transform spectroscopy (waves-6.13); X-ray diffraction (xtal-6); nuclear relaxation and
//     echoes (imaging-6); radiocarbon (geol-2.6); ROC curves (stat-6.5); PCA (nla-1.10). The lessons here are about using
//     these ideas to answer an analytical question and about the ways that goes wrong;
//   - general statistics of measurement and metrology, enzyme assays, gels and blots, clinical test
//     interpretation, lead-isotope provenance in archaeology and doping policy: nearer to other new collections;
//   - cavity ring-down, flow injection, electrogravimetry, supercritical fluids, field-flow fractionation, ion mobility, Mössbauer spectroscopy,
//     particle sizing and electronics of instruments: real topics, but thinner first choices for a general reader;
//   - recipes for dangerous digestions and any detail on making, hiding or evading detection of drugs, poisons or explosives.
export default {
  collection: 'anal',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'The question and the sample',
      summary: String.raw`An analysis starts with a question, not with a machine. Someone wants to know what a thing contains, how much, and for what decision. The next step is the one most often got wrong: a spoonful must speak for a whole field, ship or lake. This chapter shows how a sample can lie, how it can change on the way to the laboratory, and how the part we care about is pulled out of everything else.`,
      items: [
        { num: '1.1', kind: 'Concept', name: 'The analytical question: fit for what purpose?', deps: [], refs: ['Harvey ch. 1', 'Harris ch. 0'],
          pic: 'Match six requests (is this well safe, is this ring gold, which pigment is this, what is in this tablet…) to a bench of methods by range, time, cost and damage to the object. Choosing the most sensitive machine every time runs out of money and misses two deadlines.' },
        { num: '1.2', kind: 'Definition', name: 'Trace scales: from per cent to parts per trillion', deps: ['pchem-1.3'], refs: ['Harvey ch. 2', 'Harris ch. 1'],
          pic: 'Dilute a dye step by step, tenfold each time, and convert the same solution between moles per litre, mg/kg, ppm and ppb. Find where the eye gives up, and see that “one part per trillion” of a small molecule still means hundreds of millions of molecules in one drop.' },
        { num: '1.3', kind: 'Method', name: 'Touchstone and fire assay: testing gold', deps: ['anal-1.1'], refs: ['Harris ch. 27'],
          pic: 'Rank unknown gold alloys by comparing simulated streaks with reference needles, as assayers did in South Asia and the Mediterranean, then weigh the bead left by a simulated fire assay. Compare the error, the time and the metal lost by the two ways.' },
        { num: '1.4', kind: 'Model', name: 'Fundamental sampling error of a pile of grains', deps: ['prob-2.2.1', 'anal-1.1'], refs: ['Harvey ch. 7', 'Harris ch. 13'],
          pic: 'Scoop from a simulated ore with a few rich grains, changing grain size and scoop mass. The scatter between scoops falls with the square root of the mass and shrinks fast on grinding; find the smallest scoop that meets a 5% target. Then shake the pile until it sorts itself, and see that no mass can save a scoop taken only from the top.' },
        { num: '1.5', kind: 'Method', name: 'Sampling plans: random, grid, composite, hot spot', deps: ['anal-1.4'], refs: ['Harvey ch. 7', 'Eurachem sampling guide'],
          pic: 'Spend twenty samples on an invented field with a hidden spill, using random points, a grid, your own judgement or pooled composites. Repeat many times and compare which plan gives the best mean and which most often misses the hot spot.' },
        { num: '1.6', kind: 'Phenomenon', name: 'A sample keeps changing after it is taken', deps: ['kin-1.5', 'anal-1.5'], refs: ['Harvey ch. 7'],
          pic: 'Send a river sample on a two-day journey and choose glass or plastic, acid or none, warm or cold, full or half-empty bottle. Watch metals stick to walls, ammonium vanish and gas escape, and find why no single bottle suits every question.' },
        { num: '1.7', kind: 'Phenomenon', name: 'Contamination: when the blank is the result', deps: ['geol-2.9', 'anal-1.6'], refs: ['Harris ch. 5', 'Eurachem blanks supplement'],
          pic: 'Measure lead in clean ice while dust, gloves, acid and air each add their share. Remove the sources one at a time and see how a hundredfold fall in the “result” came from cleaning the laboratory, the lesson Clair Patterson taught his field.' },
        { num: '1.8', kind: 'Method', name: 'Parting acids, bases and neutrals by extraction', deps: ['pchem-5.16', 'pchem-7.12'], refs: ['Harvey ch. 7', 'Harris ch. 23'], pic: 'Shake a mixture of an acid, a base and a neutral compound with water and a solvent, and turn the pH dial to see which of them changes layer. Find an order of two shakes that parts all three, and the pH at which a poor choice leaves an acid in both layers.' },
        { num: '1.9', kind: 'Method', name: 'Headspace, solid phases and preconcentration', deps: ['anal-1.8', 'pchem-5.6'], refs: ['Harris ch. 24', 'Harris ch. 13'],
          pic: 'Load dilute water on to a small sorbent bed until the target breaks through, then release it into a few drops. Trade loading volume, breakthrough and time to gain a factor of a hundred without losing the most weakly held compound.' },
        { num: '1.10', kind: 'Method', name: 'Into solution: digestion, fusion and what gets lost', deps: ['anal-1.6', 'anal-1.7'], refs: ['Harris ch. 13'],
          pic: 'Choose an open vessel, a closed one, a molten salt or a mild leach for simulated soil, fish and glass. Mercury escapes from the open vessel, metals stay locked in silicate grains, and the leach counts only the loose part; use a material of known content to find which route told the truth for which question.' },
        { num: '1.11', kind: 'Paper', name: 'Solid phase microextraction with thermal desorption', deps: ['anal-1.9', 'pchem-5.6'],
          paper: { authors: 'Catherine L. Arthur and Janusz Pawliszyn', year: 1990, title: 'Solid phase microextraction with thermal desorption using fused silica optical fibers', venue: 'Analytical Chemistry 62 (19): 2145–2148', doi: '10.1021/ac00218a019' },
          refs: [], pic: 'Dip a coated fibre in water and choose coating thickness, stirring and time. The uptake curve levels off at equilibrium; find why a fibre that removes only a small share of the compound can still give an exact answer, with no solvent used.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Calibration, detection and trust',
      summary: String.raw`Instruments give volts and counts, not milligrams. Calibration turns one into the other, and every step of it can go wrong. This chapter asks what “not detected” means, how far two good laboratories may differ, and how a result can be tied to a shared standard. It ends with the uncomfortable cases that lie close to a legal limit.`,
      items: [
        { num: '2.1', kind: 'Method', name: 'The calibration line and the trap of R²', deps: ['ml-9.3a', 'anal-1.2'], refs: ['Harvey ch. 5', 'Harris ch. 4'],
          pic: 'Place your own standards and fit a line. A set with R² of 0.999 still misreads low samples by half because the big standards pull the line; inspect the residuals, weight the points and see the error at the low end collapse.' },
        { num: '2.2', kind: 'Method', name: 'Standard addition against matrix effects', deps: ['anal-2.1'], refs: ['Harvey ch. 5', 'Harris ch. 5'],
          pic: 'Measure sodium in a syrup that damps the signal. The outside calibration reads low; add known amounts to the sample itself and slide the line back to the axis. Then add a constant background and discover the error this method cannot cure.' },
        { num: '2.3', kind: 'Method', name: 'Internal standards and recovery', deps: ['anal-2.1', 'anal-1.8'], refs: ['Harvey ch. 5', 'Harris ch. 5'],
          pic: 'Spill some sample, inject an uneven volume and lose part in a wash. Choose a companion compound added at the start or at the end, and see which losses the ratio repairs and which it hides.' },
        { num: '2.4', kind: 'Concept', name: 'Critical level and detection limit', deps: ['stat-6.2', 'anal-2.1', 'anal-1.7'], refs: ['Harvey ch. 4', 'Harris ch. 5'],
          pic: 'Two bell curves, blank and sample, slide apart. Set the line at which you shout “found”, count false alarms and misses, and show that a sample exactly at the decision line is missed half the time.' },
        { num: '2.5', kind: 'Concept', name: 'What to do with “not detected”', deps: ['anal-2.4', 'epi-9.3'], refs: ['Eurachem fitness for purpose guide'],
          pic: 'Take simulated river data in which the detection limit improves over ten years. Replace the non-detects by zero, by half the limit or by the limit, and watch a trend appear, vanish or reverse; then use a method from survival studies that keeps “less than” as it is.' },
        { num: '2.6', kind: 'Method', name: 'An uncertainty budget for one chemical result', deps: ['anal-2.1', 'stat-1.15', 'exper-3.6', 'anal-2.3'], refs: ['Eurachem uncertainty guide', 'Harris ch. 3'], pic: 'Add up the doubts in one pesticide result: weighing, flask, calibration line, recovery and the sample itself. See that the balance and glassware hardly count, then compare your total with the wider spread of results from several laboratories and find what your budget left out.' },
        { num: '2.7', kind: 'Concept', name: 'Traceability and certified reference materials', deps: ['anal-2.6', 'manuf-2.11'], refs: ['Eurachem traceability guide', 'Harvey ch. 15'], pic: 'Read the public certificate of NIST SRM 1643f, trace elements in water, and test four invented laboratories against it. Cut one link in the chain from result to unit and decide which claims still stand.' },
        { num: '2.8', kind: 'Law', name: 'The Horwitz trumpet', deps: ['anal-2.7'], refs: ['Harris ch. 5', 'Harvey ch. 14'],
          pic: 'Slide the concentration from pure salt down to a part per billion. The empirical spread between laboratories doubles for every hundredfold dilution; overlay simulated results, and meet the lowest levels, where later work found that the rule no longer holds.' },
        { num: '2.9', kind: 'Method', name: 'Proficiency tests, z-scores and the Youden plot', deps: ['anal-2.8', 'anal-2.7'], refs: ['Harvey ch. 14', 'Eurachem proficiency testing guide'],
          pic: 'Thirty invented laboratories measure two similar samples. Plot one result against the other: a round cloud means chance, a stretched diagonal means each laboratory has its own bias. Find the laboratory that swapped its bottles.' },
        { num: '2.10', kind: 'Concept', name: 'Close to the limit: guard bands and decisions', deps: ['anal-2.6', 'stat-6.2'], refs: ['Eurachem compliance guide'],
          pic: 'A result of 10.4 ± 0.8 meets a limit of 10. Move a guard band and the cost of each mistake, and count how many good batches are thrown away and how many bad ones pass. Who should carry the doubt is left for you to decide.' },
        { num: '2.11', kind: 'Method', name: 'Validating a method before you trust it', deps: ['anal-2.3', 'anal-2.4', 'anal-2.7', 'causal-2.12'], refs: ['Harvey ch. 14', 'Harvey ch. 15', 'Eurachem fitness for purpose guide'],
          pic: 'You have thirty runs to show that a new method works. Share them among blanks, spiked samples, a reference material and a ruggedness test that changes seven small things in only eight runs; then put the method to work, plot a control sample daily and say on which day it began to drift.' },
        { num: '2.12', kind: 'Paper', name: 'Limits for Qualitative Detection (Currie levels)', deps: ['stat-6.2', 'prob-1.6.13'], introduces: ['anal-2.4'],
          paper: { authors: 'Lloyd A. Currie', year: 1968, title: 'Limits for qualitative detection and quantitative determination. Application to radiochemistry', venue: 'Analytical Chemistry 40 (3): 586–593', doi: '10.1021/ac60259a007' },
          refs: [], pic: 'Compare several older definitions of “detection limit” on the same counting data and see them disagree widely. Then set Currie’s three levels, for deciding, detecting and measuring, from the number of background counts and test them on simulated decays.' },
        { num: '2.13', kind: 'Paper', name: 'Quality Assurance in the Analysis of Foods', deps: ['anal-2.7'], introduces: ['anal-2.8'],
          paper: { authors: 'William Horwitz, La Verne R. Kamps and Kenneth W. Boyer', year: 1980, title: 'Quality Assurance in the Analysis of Foods for Trace Constituents', venue: 'Journal of the Association of Official Analytical Chemists 63 (6): 1344–1354', doi: '10.1093/jaoac/63.6.1344' },
          refs: [], pic: 'Build the trumpet yourself: drop simulated collaborative studies of salts, drugs, pesticides and aflatoxins on a concentration axis and fit one curve through all. Then split them by method and test whether the kind of compound matters as much as its amount.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Weighing, titrating and burning',
      summary: String.raw`Long before electronics, chemists measured by reactions they understood. A precipitate can be weighed, a drop can end a reaction exactly, and a flame can turn a substance into gases that are caught and counted. These methods are still used because they lean on mass and volume alone. They also teach a warning: a method answers the question its chemistry asks, not the one you had in mind.`,
      items: [
        { num: '3.1', kind: 'Method', name: 'Sorting unknown ions by their reactions', deps: ['pchem-7.15'], refs: ['Harvey ch. 8'],
          pic: 'Add reagents in any order to a simulated mixture of metal ions and watch colours, solids and gases. Build the shortest sequence that names every ion, then see one careless step make an ion seem absent.' },
        { num: '3.2', kind: 'Method', name: 'Gravimetry: weighing what falls out', deps: ['pchem-7.15', 'anal-2.6'], refs: ['Harvey ch. 8', 'Harris ch. 27'],
          pic: 'Precipitate sulfate and choose speed, temperature and washing. Fast mixing traps other salts, too much washing dissolves the product; aim for a mass within one part in a thousand and find when two errors cancel by luck.' },
        { num: '3.3', kind: 'Method', name: 'Titration as counting: standards and end points', deps: ['pchem-7.14', 'anal-2.6'], refs: ['Harvey ch. 9', 'Harris ch. 7'],
          pic: 'Open a virtual burette on an unknown acid, first having standardised your base against a weighed solid. Overshoot, air bubbles and base that has soaked up carbon dioxide each leave their own trace in repeated runs.' },
        { num: '3.4', kind: 'Concept', name: 'Choosing an indicator', deps: ['pchem-7.14', 'anal-3.3'], refs: ['Harvey ch. 9', 'Harris ch. 11'],
          pic: 'Drag the colour band of ten indicators over the titration curve. For a strong acid nearly all work, for a weak one most fail; read the size of the error and find the dilution at which no indicator can help.' },
        { num: '3.5', kind: 'Method', name: 'EDTA and the hardness of water', deps: ['anal-3.3', 'pchem-7.4', 'pchem-7.12'], refs: ['Harvey ch. 9', 'Harris ch. 12'],
          pic: 'Turn the pH and see how much of the claw-like EDTA is free to bind. At one setting calcium and magnesium are counted together, at another calcium alone; find the hardness of three waters and the pH where the end point blurs away.' },
        { num: '3.6', kind: 'Method', name: 'Silver titrations: Mohr, Volhard and Fajans', deps: ['anal-3.3', 'anal-3.4', 'pchem-7.15'], refs: ['Harvey ch. 9', 'Harris ch. 7'],
          pic: 'Count the chloride in sea water, cheese and an acidic brine by adding silver. Pick one of three ways to see the end: a second, coloured solid, a back-titration that ends in red, or a dye that sticks to the grains when their charge flips. Shift the pH until each signal comes too early, too late or never.' },
        { num: '3.7', kind: 'Method', name: 'Iodometry: vitamin C by a colour that will not go', deps: ['anal-3.3', 'pchem-8.4'], refs: ['Harvey ch. 9', 'Harris ch. 16'],
          pic: 'Titrate juice with iodine until starch stays blue. Leave the glass in air, warm it or use a coloured juice, and compare the loss; then decide whether the method counts vitamin C or everything that reduces iodine.' },
        { num: '3.8', kind: 'Method', name: 'The Winkler test for oxygen in water', deps: ['anal-3.7', 'pchem-5.6'], refs: ['Harvey ch. 9'],
          pic: 'Fix the oxygen of a lake sample as a brown solid, then titrate it later. Compare a bottle with a bubble, a bottle left in the sun and one with nitrite, and draw the oxygen profile of the lake from your own corrected values.' },
        { num: '3.9', kind: 'Method', name: 'Kjeldahl nitrogen, and what it cannot see', deps: ['anal-3.3'], refs: ['Harvey ch. 9', 'Harris ch. 11'],
          pic: 'Convert nitrogen into “protein” for milk, wheat and beans with their different factors. Then judge invented milk samples modelled on the 2008 melamine scandal in China, which made many infants ill, where the number looks fine, and choose a second test that exposes the fraud.' },
        { num: '3.10', kind: 'Method', name: 'Combustion analysis: from ash and gas to formula', deps: ['pchem-1.3', 'anal-3.2'], refs: ['Harris ch. 27', 'Harvey ch. 8'],
          pic: 'Burn an unknown and catch water and carbon dioxide in weighed traps. Turn the masses into atom ratios and list every formula that fits within the error; widen the error a little and watch the list explode.' },
        { num: '3.11', kind: 'Method', name: 'Thermal analysis: weight and heat on a ramp', deps: ['pchem-2.8', 'anal-3.2'], refs: ['Skoog ch. 31', 'Harvey ch. 8'],
          pic: 'Heat hydrates, carbonates and plastics on a balance and assign each step of lost mass to a gas. Change the heating rate or the gas around the sample and see the “decomposition temperature” move, so that it is no property of the substance alone.' },
        { num: '3.12', kind: 'Paper', name: 'Neue Methode zur Bestimmung des Stickstoffs', deps: ['anal-3.3'], introduces: ['anal-3.9'],
          paper: { authors: 'J. Kjeldahl', year: 1883, title: 'Neue Methode zur Bestimmung des Stickstoffs in organischen Körpern', venue: 'Zeitschrift für analytische Chemie 22: 366–382', doi: '10.1007/bf01338151' },
          refs: [], pic: 'Follow Johan Kjeldahl’s three steps at the Carlsberg brewery laboratory: digest, distil, titrate. Break each step in a simulation, and test which nitrogen compounds give the right value and which come out too low.' },
        { num: '3.13', kind: 'Paper', name: 'Neues Verfahren zur Bestimmung des Wassergehaltes', deps: ['anal-3.7'],
          paper: { authors: 'Karl Fischer', year: 1935, title: 'Neues Verfahren zur maßanalytischen Bestimmung des Wassergehaltes von Flüssigkeiten und festen Körpern', venue: 'Angewandte Chemie 48 (26): 394–396', doi: '10.1002/ange.19350482605' },
          refs: [], pic: 'Titrate the water in oil, honey and a tablet with a reagent that only water uses up. Compare with drying in an oven, which also drives off scent and alcohol, and trace the drift caused by moist room air.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Electrodes and currents',
      summary: String.raw`Electrical signals are easy to measure, so chemists turn chemistry into volts and amperes. A voltage at rest reports how active an ion is. A current reports how fast molecules arrive and react. The chapter goes from the pH meter to the voltammogram and on to the glucose strip, one of the most widely used chemical sensors in everyday life.`,
      items: [
        { num: '4.1', kind: 'Method', name: 'Potentiometry: measuring a voltage without a current', deps: ['pchem-8.6', 'pchem-8.7'], refs: ['Harvey ch. 11', 'Harris ch. 15', 'Skoog ch. 23'],
          pic: 'Pair an indicator electrode with three reference electrodes and read the cell. Draw some current, let the filling solution leak or swap the salt bridge, and see how many millivolts of false signal each mistake adds.' },
        { num: '4.2', kind: 'Method', name: 'Trusting a pH meter: calibration and its errors', deps: ['anal-4.1', 'pchem-8.8', 'pchem-8.2'], refs: ['Harris ch. 15', 'Skoog ch. 23'],
          pic: 'Calibrate with two buffers, then measure rain, sea water and strong lye. Age the glass, change the temperature or the salt level, and explain each wrong reading; at high pH the electrode begins to count sodium as if it were acid.' },
        { num: '4.3', kind: 'Model', name: 'Ion-selective electrodes and the selectivity coefficient', deps: ['anal-4.2'], refs: ['Harvey ch. 11', 'Harris ch. 15'],
          pic: 'Measure fluoride in simulated well waters of the East African Rift, where natural fluoride can be high. Raise the pH until hydroxide joins in and lower it until fluoride hides as HF; the usable window opens between the two.' },
        { num: '4.4', kind: 'Method', name: 'Coulometry: titrating with electrons', deps: ['pchem-8.10', 'anal-3.3'], refs: ['Harvey ch. 11', 'Harris ch. 17', 'Skoog ch. 24'],
          pic: 'Make the reagent on the spot with a steady current and stop the clock at the end point; time gives the amount, with no burette and no standard solution. Then let a side reaction steal part of the current and see an “absolute” method go wrong.' },
        { num: '4.5', kind: 'Model', name: 'The Cottrell equation: current from diffusion', deps: ['pde-3.8', 'pchem-10.2', 'anal-4.4'], refs: ['Harris ch. 17', 'Skoog ch. 25'],
          pic: 'Step the voltage and watch the empty zone near the electrode grow. The current falls as one over the square root of time; stir the solution or shrink the electrode to a micron and break the law in two different ways.' },
        { num: '4.6', kind: 'Method', name: 'Cyclic voltammetry: reading the “duck”', deps: ['anal-4.5', 'kin-5.9'], refs: ['Harris ch. 17', 'Skoog ch. 25'],
          pic: 'Sweep the voltage there and back at your chosen speed. From the distance and height of the two peaks decide whether electrons move fast or slowly and whether the product survives; three unknown molecules must be sorted.' },
        { num: '4.7', kind: 'Method', name: 'Pulse and stripping voltammetry for trace metals', deps: ['anal-4.6', 'anal-1.9'], refs: ['Harvey ch. 11', 'Harris ch. 17'],
          pic: 'Collect lead and cadmium on an electrode for a minute, then strip them off in one sweep. Vary collection time and pulse timing so that the charging current dies first, and reach a level a plain sweep cannot see.' },
        { num: '4.8', kind: 'Invention', name: 'The glucose strip: an enzyme wired to an electrode', deps: ['anal-4.5', 'kin-6.2'], refs: ['Harris ch. 17', 'Skoog ch. 25'],
          pic: 'Build a strip from enzyme, mediator and electrode and test it on simulated blood. Low oxygen, other oxidisable molecules and a high share of red cells shift the reading; choose a design that keeps errors inside the usual tolerance.' },
        { num: '4.9', kind: 'Paper', name: 'The Polarograph', deps: ['anal-4.4', 'thermo-7.6'],
          paper: { authors: 'J. Heyrovský and M. Shikata', year: 1925, title: 'Researches with the dropping mercury cathode: Part II. The Polarograph', venue: 'Recueil des Travaux Chimiques des Pays-Bas 44 (6): 496–498', doi: '10.1002/recl.19250440606' },
          refs: [], pic: 'Let the machine of Jaroslav Heyrovský in Prague and Shikata Masuzō draw a whole current–voltage curve for you. Each step names a metal by its place and its amount by its height; decode a four-step curve of an unknown mixture.' },
        { num: '4.10', kind: 'Paper', name: 'Electrode Systems for Continuous Monitoring', deps: ['anal-4.4', 'kin-6.2'], introduces: ['anal-4.8'],
          paper: { authors: 'Leland C. Clark and Champ Lyons', year: 1962, title: 'Electrode systems for continuous monitoring in cardiovascular surgery', venue: 'Annals of the New York Academy of Sciences 102 (1): 29–45', doi: '10.1111/j.1749-6632.1962.tb13623.x' },
          refs: [], pic: 'Cover an oxygen electrode with a membrane and then trap an enzyme behind it, as the authors proposed. Set membrane thickness and watch the trade between a fast answer and a steady one while the simulated blood keeps changing.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'How chromatography separates',
      summary: String.raw`Mixtures travel along a bed, and each substance divides its time between moving and resting. Small differences in resting time become gaps between bands. But every band also spreads. The whole art lies in making gaps grow faster than widths, and a few simple equations tell you which knob to turn.`,
      items: [
        { num: '5.1', kind: 'Model', name: 'Partition on the move: retention factor and Rf', deps: ['pchem-5.16', 'anal-1.8'], refs: ['Harvey ch. 12', 'Harris ch. 23'],
          pic: 'Step a mixture through a row of tiny extractions, moving only the upper layer. Bands form by themselves; predict the retention factor on a column and the Rf value on a paper strip from one partition number.' },
        { num: '5.2', kind: 'Concept', name: 'Theoretical plates and column efficiency', deps: ['anal-5.1', 'pchem-6.4', 'prob-3.4.1'], refs: ['Harvey ch. 12', 'Harris ch. 23'],
          pic: 'Raise the number of plates and see a lopsided pulse turn into a narrow bell. Measure a peak’s width and count the plates of a real-looking trace, then ask why nobody can open the column and find one.' },
        { num: '5.3', kind: 'Proposition', name: 'The resolution equation: three knobs', deps: ['anal-5.2'], refs: ['Harvey ch. 12', 'Harris ch. 23', 'Skoog ch. 26'],
          pic: 'Two peaks overlap. Spend effort on a longer column, stronger retention or better selectivity; doubling the length gives only a factor of 1.4 and doubles the wait, while a small change in selectivity can end the problem.' },
        { num: '5.4', kind: 'Model', name: 'The van Deemter curve', deps: ['anal-5.2', 'thermo-7.6'], refs: ['Harvey ch. 12', 'Harris ch. 23'],
          pic: 'Change the flow and follow three causes of spreading: unequal paths, drifting and slow exchange. Find the best speed, then use smaller particles or swap nitrogen for hydrogen as carrier gas and see the curve flatten.' },
        { num: '5.5', kind: 'Phenomenon', name: 'Fronting, tailing and overload', deps: ['anal-5.1', 'pchem-11.4'], refs: ['Harvey ch. 12', 'Harris ch. 23'],
          pic: 'Inject more and more until the peak leans over. Bend the isotherm up or down and link its shape to the slant of the peak; then find how a leaning peak shifts its own retention time and causes a wrong name.' },
        { num: '5.6', kind: 'Concept', name: 'The general elution problem and gradients', deps: ['anal-5.3'], refs: ['Harvey ch. 12', 'Harris ch. 24', 'Harris ch. 25'],
          pic: 'One fixed condition crowds the first peaks and flattens the last. Draw a temperature or solvent programme by hand to spread twelve compounds evenly in ten minutes, and compare with the best constant setting.' },
        { num: '5.7', kind: 'Method', name: 'Where does a peak begin? Integration and baselines', deps: ['anal-5.3', 'anal-2.1'], refs: ['Harris ch. 23', 'Skoog ch. 26'],
          pic: 'Draw the baseline under a small peak on the tail of a large one. Your area is compared with the true one and with four computer rules; the choice can move the result across a legal limit, so the rule must be fixed beforehand.' },
        { num: '5.8', kind: 'Concept', name: 'Peak capacity and two-dimensional separation', deps: ['anal-5.3', 'prob-1.6.13'], refs: ['Harris ch. 24', 'Harris ch. 25'],
          pic: 'Throw peaks at random on a separation: long before the space is full, many hide under others. Add a second, different separation and spread them on a plane; use two similar ones and the gain disappears along a diagonal.' },
        { num: '5.9', kind: 'Paper', name: 'Adsorptionsanalyse und chromatographische Methode', deps: ['waves-4.15'],
          paper: { authors: 'M. Tswett', year: 1906, title: 'Adsorptionsanalyse und chromatographische Methode. Anwendung auf die Chemie des Chlorophylls', venue: 'Berichte der Deutschen Botanischen Gesellschaft 24 (7): 384–393', doi: '10.1111/j.1438-8677.1906.tb06534.x' },
          refs: [], pic: 'Pour a leaf extract on a chalk column, as Mikhail Tsvet did in Warsaw, and choose the liquid that washes it down. Cut out the green and yellow zones, take their spectra and show that “chlorophyll” is more than one substance.' },
        { num: '5.10', kind: 'Paper', name: 'A New Form of Chromatogram Employing Two Liquid Phases', deps: ['pchem-5.16', 'pchem-6.4'], introduces: ['anal-5.1', 'anal-5.2'],
          paper: { authors: 'A. J. P. Martin and R. L. M. Synge', year: 1941, title: 'A new form of chromatogram employing two liquid phases', venue: 'Biochemical Journal 35 (12): 1358–1368', doi: '10.1042/bj0351358' },
          refs: [], pic: 'Hold water in silica gel and let another liquid flow past to part acetylated amino acids, the kind the authors made from wool. Compare the band positions with the plate model, and test the authors’ remark that the moving phase might just as well be a gas.' },
        { num: '5.11', kind: 'Paper', name: 'Longitudinal Diffusion and Resistance to Mass Transfer', deps: ['anal-5.2', 'thermo-7.6'], introduces: ['anal-5.4'],
          paper: { authors: 'J. J. van Deemter, F. J. Zuiderweg and A. Klinkenberg', year: 1956, title: 'Longitudinal diffusion and resistance to mass transfer as causes of nonideality in chromatography', venue: 'Chemical Engineering Science 5 (6): 271–289', doi: '10.1016/0009-2509(56)80003-1' },
          refs: [], pic: 'Make plate-height measurements at several flows on a simulated column and separate the three terms by fitting. Change one property of the column at a time to learn which term it feeds, and plan the fewest runs that pin all three down.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Separations at work',
      summary: String.raw`The same ideas take many forms. Gases carry scents and solvents through long thin tubes. Liquids under pressure part medicines and pigments. Charged beads catch ions, porous beads sort by size, and electric fields pull ions through hair-thin capillaries. The skill is to look at a molecule and guess which door it will pass through.`,
      items: [
        { num: '6.1', kind: 'Method', name: 'Gas chromatography: parting by volatility', deps: ['anal-5.6', 'pchem-4.4'], refs: ['Harvey ch. 12', 'Harris ch. 24', 'Skoog ch. 27'],
          pic: 'Send a mixture of alcohols, oils and solvents through a warm capillary. Set the oven, the coating and the carrier; find which compounds never arrive because they decompose or stay put, and pick those that need another method.' },
        { num: '6.2', kind: 'Definition', name: 'Kováts retention index', deps: ['anal-6.1'], refs: ['Harris ch. 24'],
          pic: 'Two laboratories report different times for the same scent. Place the unknown between neighbouring straight-chain alkanes on a log scale and the two agree; look the number up in the NIST WebBook and see how many substances share it.' },
        { num: '6.3', kind: 'Concept', name: 'Detectors: who sees what?', deps: ['anal-6.1', 'anal-2.4'], refs: ['Harris ch. 24', 'Skoog ch. 27'],
          pic: 'Run one mixture past a flame, a heated wire and an electron-capture cell. Air is invisible to one, a trace of solvent with chlorine shouts in another; choose detectors for three jobs and correct the peak areas for unequal response.' },
        { num: '6.4', kind: 'Method', name: 'Reversed-phase liquid chromatography', deps: ['anal-5.6', 'pchem-7.12'], refs: ['Harvey ch. 12', 'Harris ch. 25', 'Skoog ch. 28'],
          pic: 'Mix water, solvent and pH to separate caffeine, aspirin and paracetamol. A map of the settings shows islands where all peaks part; one step in pH near a pKa swaps the order of two peaks.' },
        { num: '6.5', kind: 'Method', name: 'Ion exchange and ion chromatography', deps: ['anal-5.1', 'pchem-10.7'], refs: ['Harris ch. 26', 'Harvey ch. 12'],
          pic: 'Let nitrate, chloride and sulfate compete for charged beads and wash them off with a rising salt level. Switch on the suppressor and see the small ions rise out of the loud background of the washing liquid.' },
        { num: '6.6', kind: 'Method', name: 'Size exclusion: the small ones take the long way', deps: ['anal-5.1', 'thermo-7.9'], refs: ['Harris ch. 26', 'Skoog ch. 28'],
          pic: 'Beads with pores let small molecules wander while big ones rush past. Calibrate with known polymers, read the size of an unknown, then test a stiff rod and a compact ball of equal mass and find what the column really measures.' },
        { num: '6.7', kind: 'Method', name: 'Telling mirror images apart', deps: ['anal-5.3', 'pchem-7.3', 'org-3.5'], refs: ['Harris ch. 24', 'Skoog ch. 28'], pic: 'On an ordinary column the left- and right-handed forms of a medicine give one peak. Add a handed partner to the bed: a tiny difference in binding energy splits them. Compute the smallest gap needed and the purity you can certify.' },
        { num: '6.8', kind: 'Method', name: 'Capillary electrophoresis and electroosmotic flow', deps: ['anal-5.4', 'pchem-10.7'], refs: ['Harvey ch. 12', 'Harris ch. 26', 'Skoog ch. 30'],
          pic: 'Apply up to 30,000 volts to a thin tube. Cations, neutrals and anions all drift to the same end because the liquid itself moves; reverse the wall charge, or raise the voltage until heating ruins the sharp bands.' },
        { num: '6.9', kind: 'Paper', name: 'Gas-Liquid Partition Chromatography', deps: ['anal-5.10', 'anal-3.3'], introduces: ['anal-6.1'],
          paper: { authors: 'A. T. James and A. J. P. Martin', year: 1952, title: 'Gas-liquid partition chromatography: the separation and micro-estimation of volatile fatty acids from formic acid to dodecanoic acid', venue: 'Biochemical Journal 50 (5): 679–690', doi: '10.1042/bj0500679' },
          refs: [], pic: 'Separate fatty acids in a gas stream while an automatic burette titrates whatever comes out. The trace is a staircase, not a row of peaks; turn one into the other and read the amount of each acid from the height of its step.' },
        { num: '6.10', kind: 'Paper', name: 'Zone Electrophoresis in Open-Tubular Glass Capillaries', deps: ['anal-5.2', 'pchem-10.7'], introduces: ['anal-6.8'],
          paper: { authors: 'James W. Jorgenson and Krynn DeArman Lukacs', year: 1981, title: 'Zone electrophoresis in open-tubular glass capillaries', venue: 'Analytical Chemistry 53 (8): 1298–1302', doi: '10.1021/ac00231a037' },
          refs: [], pic: 'Test the paper’s claim that, with diffusion as the only cause of spreading, the plate count depends on voltage and not on tube length. Shorten the tube, raise the voltage and find where heat breaks the claim.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Weighing molecules',
      summary: String.raw`Give a molecule a charge and its flight through electric and magnetic fields betrays its mass. Mass spectrometry can name a compound from a trillionth of a gram, count its chlorine atoms, or tell cane sugar from bee honey. The chapter covers how ions are made, how they are sorted, and how the pattern of masses is read.`,
      items: [
        { num: '7.1', kind: 'Concept', name: 'Isotope patterns: counting chlorine and bromine', deps: ['comb-1.7'], refs: ['Harris ch. 22', 'Skoog ch. 20'],
          pic: 'Add atoms to a molecule and see its single peak become a small family with fixed heights, computed from the CIAAW abundances. Then work backwards: how many chlorines, bromines or carbons hide in five unknown clusters?' },
        { num: '7.2', kind: 'Concept', name: 'Exact mass, mass defect and resolving power', deps: ['anal-7.1', 'energy-3.5'], refs: ['Harris ch. 22', 'Skoog ch. 20'],
          pic: 'Carbon monoxide, nitrogen and ethene all weigh “28”. Sharpen the instrument until they part; for a larger ion narrow the mass error from 50 to 1 part per million and watch hundreds of possible formulas shrink to a handful.' },
        { num: '7.3', kind: 'Method', name: 'Fragments and library search', deps: ['anal-7.1', 'pchem-2.12', 'anal-6.1'], refs: ['Harris ch. 22', 'Skoog ch. 20'],
          pic: 'Break a molecule with fast electrons and rebuild it from the pieces. Then let a library propose matches for a noisy spectrum: isomers score almost the same, and a mixed spectrum gives a confident wrong name until retention time is added.' },
        { num: '7.4', kind: 'Method', name: 'Electrospray and the ladder of charges', deps: ['anal-7.1', 'pchem-4.9'], refs: ['Harris ch. 22', 'Skoog ch. 20'],
          pic: 'A protein appears as a comb of peaks because it carries many different charges. Take any two neighbours, solve for charge and mass, then test the answer on all the others; one false neighbour gives nonsense masses.' },
        { num: '7.5', kind: 'Method', name: 'Time of flight: a race in a vacuum tube', deps: ['mech-3.1', 'anal-7.1'], refs: ['Skoog ch. 11', 'Skoog ch. 20', 'Harris ch. 22'],
          pic: 'Lift large molecules off a plate with a laser, give all ions the same push and time the race. Heavy ones come late; a spread of starting energies blurs the finish until you add an ion mirror. Rebuild the kind of protein signal Tanaka Koichi’s team in Kyoto reported in 1988.' },
        { num: '7.6', kind: 'Model', name: 'The quadrupole mass filter', deps: ['ode-3.18', 'em-2.17'], refs: ['Skoog ch. 11', 'Harris ch. 22'],
          pic: 'Fly ions between four rods with steady and swinging voltages. Move through the stability map: most masses crash into a rod and one passes. Scan along a line and trade the sharpness of the filter against the number of survivors.' },
        { num: '7.7', kind: 'Method', name: 'Mass from frequency: ion traps that listen', deps: ['em-7.2', 'sig-5.15', 'anal-7.2'], refs: ['Harris ch. 22', 'Skoog ch. 20'],
          pic: 'Ions circle in a magnet or swing along a spindle and their hum is recorded. Listen for longer and two notes separate; double the time and double the resolving power, until collisions make the sound die away.' },
        { num: '7.8', kind: 'Method', name: 'Tandem mass spectrometry', deps: ['anal-7.3', 'anal-7.6', 'anal-7.4'], refs: ['Harris ch. 22', 'Skoog ch. 20'],
          pic: 'Choose one ion, break it and choose one fragment. The signal gets weaker but the background falls much faster, so a pesticide rises out of a tea extract; count how many ion pairs are needed before a chance match becomes unlikely.' },
        { num: '7.9', kind: 'Method', name: 'Isotope dilution', deps: ['anal-2.3', 'anal-7.1'], refs: ['Harris ch. 22', 'Skoog ch. 32'],
          pic: 'Stir in a known amount of the same element with an odd isotope mix. After that you may lose half the sample and the answer stands; spill before mixing, or add far too much spike, and see where the method is weak.' },
        { num: '7.10', kind: 'Method', name: 'Stable isotope ratios and honest honey', deps: ['kin-3.4', 'anal-7.1', 'anal-2.7'], refs: ['Harris ch. 22'],
          pic: 'Cane and maize fix carbon by another route than most flowers bees visit, so their sugar is heavier in carbon-13. Mix syrup into invented honeys, read the delta values and find the smallest fraud you can prove, and beet syrup, which slips through.' },
        { num: '7.11', kind: 'Paper', name: 'A Positive Ray Spectrograph', deps: ['em-7.1'],
          paper: { authors: 'F. W. Aston', year: 1919, title: 'LXXIV. A positive ray spectrograph', venue: 'Philosophical Magazine, Series 6, 38 (228): 707–714', doi: '10.1080/14786441208636004' },
          refs: [], pic: 'Bend ions first with an electric and then with a magnetic field until ions of different speed but equal mass meet at one spot. Focus the plate, then try the question the machine was built for: neon has atomic weight 20.2, so predict where one kind of atom would leave its line and where two kinds, of 20 and 22, would.' },
        { num: '7.12', kind: 'Paper', name: 'Electrospray Ionization for Large Biomolecules', deps: ['anal-7.4', 'anal-7.6'],
          paper: { authors: 'John B. Fenn, Matthias Mann, Chin Kai Meng, Shek Fu Wong and Craig M. Whitehouse', year: 1989, title: 'Electrospray Ionization for Mass Spectrometry of Large Biomolecules', venue: 'Science 246 (4926): 64–71', doi: '10.1126/science.2675315' },
          refs: [], pic: 'Shrink a charged droplet until it bursts, again and again, and follow a large molecule into the gas unbroken. Show how many charges bring a very heavy protein within reach of an instrument that stops at a mass-to-charge ratio of about 1,500.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Colour, absorption and glow',
      summary: String.raw`Many substances can be measured by the light they take away or give back. The rule is simple: twice the amount, twice the absorbance. The craft lies in knowing when that rule breaks. Fluorescence and chemical light go further, down to single molecules, because they are seen against darkness.`,
      items: [
        { num: '8.1', kind: 'Concept', name: 'Which light asks which question?', deps: ['waves-4.1', 'qchem-9.1'], refs: ['Harvey ch. 10', 'Skoog ch. 6'],
          pic: 'Slide a photon from radio waves to X-rays and see what it can move: a nuclear magnet, a whole molecule, a bond, an outer electron, an inner one. Then hand out six questions, from “is it an alcohol?” to “is there lead?”, to the right stretch of the scale.' },
        { num: '8.2', kind: 'Phenomenon', name: 'When Beer’s law bends', deps: ['waves-4.15', 'anal-2.1'], refs: ['Harvey ch. 10', 'Harris ch. 18', 'Skoog ch. 13'],
          pic: 'Raise the concentration and see the straight line flatten. Switch on stray light, a wide slit or a chemical equilibrium one by one; each bends the curve in its own way. Test two cures, diluting the sample and dividing by a reading at a second wavelength, and find which fault neither of them removes.' },
        { num: '8.3', kind: 'Method', name: 'Slit, grating and photon noise', deps: ['waves-7.9', 'imaging-1.7', 'anal-8.2'], refs: ['Harris ch. 20', 'Skoog ch. 7'],
          pic: 'Build a spectrophotometer from lamp, slit, grating and detector. A narrow slit shows fine bands but starves the detector, and a wide one gives a smooth lie; find the setting that measures benzene vapour best.' },
        { num: '8.4', kind: 'Method', name: 'Make it coloured: reagents and test strips', deps: ['anal-8.2', 'art-4.11'], refs: ['Harvey ch. 10', 'Harris ch. 19'],
          pic: 'Nitrite has no colour, so let it make a pink dye and read it by eye, by phone camera and by photometer. Change the lamp and the background colour, and compare the errors of the three readers on the same strip.' },
        { num: '8.5', kind: 'Method', name: 'Two dyes at once, and the isosbestic point', deps: ['anal-8.2', 'nla-2.8'], refs: ['Harvey ch. 10', 'Harris ch. 19'],
          pic: 'Untangle a mixture from its spectrum by solving two equations, then move the chosen wavelengths together until the answer explodes. Change the pH and look for the crossing where all curves meet, and learn what a missing crossing reveals.' },
        { num: '8.6', kind: 'Method', name: 'Excitation–emission maps: a double fingerprint', deps: ['qchem-10.6', 'kin-7.2', 'anal-8.2'], refs: ['Harris ch. 19', 'Skoog ch. 15'],
          pic: 'Scan the colour sent in and the colour given back and draw a map. Name dyes from PhotochemCAD spectra, mask the slanting line of merely scattered light, and part two dyes that overlap in one direction but not in the other.' },
        { num: '8.7', kind: 'Phenomenon', name: 'Too much of a good thing: the inner-filter effect', deps: ['anal-8.6', 'anal-8.2'], refs: ['Harvey ch. 10', 'Harris ch. 18'],
          pic: 'Add more quinine and the glow first grows, then falls, so one reading fits two concentrations. Watch where in the cuvette the light is used up, and find the simple dilution that tells which of the two answers is right.' },
        { num: '8.8', kind: 'Phenomenon', name: 'Light from a reaction: luminol and its false friends', deps: ['anal-8.6', 'epi-2.1'], refs: ['Harvey ch. 10', 'Skoog ch. 15'],
          pic: 'Treat an invented floor with luminol and mark what glows. Iron in blood speeds up the light, but so do bleach and some plants; use timing and a second test to decide which marks deserve a closer look.' },
        { num: '8.9', kind: 'Method', name: 'Weighing sugar with twisted light', deps: ['waves-9.11', 'anal-8.2', 'waves-9.3', 'org-3.4'], refs: ['Skoog ch. 6'], pic: 'Turn an analyser to find how far a sugar solution twists light, the way sugar cane was long priced. Follow cane sugar as it splits and the rotation changes sign; then add a second sugar and find two mixtures that a single reading cannot tell apart.' },
        { num: '8.10', kind: 'Method', name: 'Measuring by speed: kinetic and catalytic methods', deps: ['kin-1.7', 'kin-1.8', 'kin-6.1', 'anal-8.4'], refs: ['Harvey ch. 13'],
          pic: 'A trace of iodide speeds up the fading of a yellow cerium solution, and surveys of iodine in diets rest on this. Time the fading for known samples, then for unknowns; choose a fixed time or a fixed fading, let the room warm by three degrees, and find why every standard must run beside the samples.' },
        { num: '8.11', kind: 'Paper', name: 'Bestimmung der Absorption des rothen Lichts', deps: ['waves-4.2'],
          paper: { authors: 'A. Beer', year: 1852, title: 'Bestimmung der Absorption des rothen Lichts in farbigen Flüssigkeiten', venue: 'Annalen der Physik und Chemie 162 (5): 78–88', doi: '10.1002/andp.18521620505' },
          refs: [], pic: 'Compare a short tube of strong solution with a long tube of weak solution, using only your eye to match two fields of red light. Judge how well the match holds, and sort the credit: which part of today’s law was already in Bouguer and Lambert, a century earlier, and which part the tubes add.' },
        { num: '8.12', kind: 'Paper', name: 'On the Change of Refrangibility of Light', deps: ['waves-4.12'], introduces: ['qchem-10.6'],
          paper: { authors: 'George Gabriel Stokes', year: 1852, title: 'On the change of refrangibility of light', venue: 'Philosophical Transactions of the Royal Society of London 142: 463–562', doi: '10.1098/rstl.1852.0022' },
          refs: [], pic: 'Move a tube of quinine solution through a spectrum of sunlight. It stays clear in the red and glows blue beyond the violet, where nothing is visible; place two coloured filters so that only changed light can reach you.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Vibrations, fingerprints and patterns in data',
      summary: String.raw`Molecules shake and turn at frequencies set by their masses and bonds. Infrared light and scattered laser light record these motions as a fingerprint. Often the fingerprint is too rich for the eye, so mathematics helps to smooth, compare and predict. That help is powerful, and it can fool us just as easily as a bad blank.`,
      items: [
        { num: '9.1', kind: 'Method', name: 'Reading an infrared spectrum', deps: ['qchem-9.12', 'waves-6.13'], refs: ['Skoog ch. 17', 'Harvey ch. 10'],
          pic: 'Take gas-phase spectra from the NIST WebBook and sort them into alcohols, acids, ketones and nitriles by a few marked regions. Rule out before you rule in: a missing band often proves more than one that is there.' },
        { num: '9.2', kind: 'Method', name: 'Attenuated total reflection', deps: ['waves-4.10', 'anal-9.1'], refs: ['Skoog ch. 17'],
          pic: 'Press a plastic, a fabric or a drop of oil on a crystal and let infrared light bounce inside it. The light reaches only a micron or so deep; change angle and crystal, and decide whether you have measured the object or its coating.' },
        { num: '9.3', kind: 'Method', name: 'Raman in practice: signal, glow and heat', deps: ['qchem-9.11', 'qchem-8.11', 'anal-9.1'], refs: ['Harris ch. 18', 'Skoog ch. 18'],
          pic: 'Choose a laser for a plastic, a pill in its bottle and a glowing dye. Blue light scatters far more but wakes fluorescence and can burn the sample, red light is safer and weaker; find the setting that names all three through the packaging.' },
        { num: '9.4', kind: 'Method', name: 'Naming a pigment without touching it', deps: ['anal-9.3', 'anal-9.1'], refs: ['Skoog ch. 18'],
          pic: 'Match spectra from invented paint layers with open mineral references such as RRUFF. Lapis lazuli and Prussian blue look alike to the eye; one of them, first made in Berlin in the early 1700s, cannot belong to an untouched painting of 1400.' },
        { num: '9.5', kind: 'Method', name: 'Smoothing and derivative spectra', deps: ['sig-3.1', 'nla-2.8', 'imaging-1.6'], refs: ['Skoog ch. 5'],
          pic: 'Slide a fitting window along a noisy trace. A little smoothing brings a peak out, too much flattens it and invents shoulders; take the second derivative to split two bands and see how the noise grows with it.' },
        { num: '9.6', kind: 'Method', name: 'Near-infrared and partial least squares', deps: ['nla-1.10', 'qchem-9.8', 'anal-9.5', 'anal-2.1'], refs: ['Skoog ch. 17'],
          pic: 'Predict the moisture of grain from a hundred wavelengths that all rise and fall together. Add hidden factors one by one: the fit to known samples always improves, the error on new ones first falls and then climbs; stop at the right place.' },
        { num: '9.7', kind: 'Method', name: 'Chemical fingerprints of origin, and how they leak', deps: ['nla-1.10', 'ml-11.2c', 'anal-9.6'], refs: ['Eurachem qualitative analysis guide'],
          pic: 'Sort the UCI wines by thirteen measurements and get nearly every one right. Now test on a year, farm or instrument the model never saw, in simulated data, and watch the score fall; find which way of splitting the data let the answer slip in.' },
        { num: '9.8', kind: 'Paper', name: 'A New Type of Secondary Radiation', deps: ['em-5.1', 'rel-4.17'], introduces: ['qchem-9.11'],
          paper: { authors: 'C. V. Raman and K. S. Krishnan', year: 1928, title: 'A New Type of Secondary Radiation', venue: 'Nature 121 (3048): 501–502', doi: '10.1038/121501c0' },
          refs: [], pic: 'Repeat the test made in Calcutta with sunlight and two filters that together block everything. If light still arrives, its colour has changed; add controls for fluorescence, using purity and polarisation, and defend the claim. Landsberg and Mandelstam saw the same effect in crystals in Moscow that year.' },
        { num: '9.9', kind: 'Paper', name: 'Smoothing and Differentiation of Data', deps: ['nla-2.8'], introduces: ['anal-9.5'],
          paper: { authors: 'Abraham Savitzky and M. J. E. Golay', year: 1964, title: 'Smoothing and Differentiation of Data by Simplified Least Squares Procedures', venue: 'Analytical Chemistry 36 (8): 1627–1639', doi: '10.1021/ac60214a047' },
          refs: [], pic: 'Fit a small curve to each group of points, then discover that a fixed set of whole numbers does the same job by adding and multiplying. Derive the five-point set and check a printed table: some of the original entries needed correction.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Finding the elements',
      summary: String.raw`Break matter down to atoms and each element answers with its own lines. Flames and plasmas make atoms glow or swallow light, X-rays knock out deep electrons, and neutrons wake up faint radioactivity. Some of these methods need a dissolved sample, others only a glance at a surface. The hard part is seldom to see a signal; it is to be sure whose signal it is.`,
      items: [
        { num: '10.1', kind: 'Method', name: 'Emission lines as names', deps: ['qm-1.4', 'astro-4.7'], refs: ['Harvey ch. 10', 'Harris ch. 21', 'Skoog ch. 10'],
          pic: 'Match the lines of an unknown flame with the NIST Atomic Spectra Database. One coincidence proves little; demand three lines in the right proportions, and find the trace of sodium that is in every sample because it is on every finger.' },
        { num: '10.2', kind: 'Method', name: 'Atomic absorption: a lamp of the same element', deps: ['anal-10.1', 'waves-4.15', 'astro-5.9'], refs: ['Harvey ch. 10', 'Harris ch. 21', 'Skoog ch. 9'],
          pic: 'Shine a white lamp and then a lamp made of the element itself through a flame. Only the narrow line is swallowed deeply; next add phosphate, see calcium vanish into a stubborn salt, and choose a hotter flame or a releasing agent.' },
        { num: '10.3', kind: 'Invention', name: 'The inductively coupled plasma', deps: ['astro-4.8', 'thermo-6.1', 'anal-10.1'], refs: ['Harris ch. 21', 'Skoog ch. 10'],
          pic: 'Drive argon with a radio-frequency coil and raise the temperature from flame to plasma. Atoms and ions of seventy elements begin to glow at once; compare how a small drift in temperature shakes emission and hardly touches absorption.' },
        { num: '10.4', kind: 'Method', name: 'ICP mass spectrometry and its impostors', deps: ['anal-10.3', 'anal-7.6'], refs: ['Harris ch. 21', 'Skoog ch. 11'],
          pic: 'Measure arsenic at mass 75 in salty water and get a false alarm: argon has joined chlorine to weigh the same. Arsenic has only one stable isotope, so no other mass will do. Try a collision gas, oxygen that moves arsenic to mass 91, or a correction from chlorine’s second isotope at mass 77, and compare what is left of the error.' },
        { num: '10.5', kind: 'Method', name: 'X-ray fluorescence', deps: ['xtal-6.9', 'imaging-2.4', 'anal-2.2'], refs: ['Skoog ch. 12'],
          pic: 'Aim a hand-held gun at a coin, a toy and a clay pot and name the elements from their lines. Lead and arsenic overlap, light elements stay silent, and a thin plating fools the reading; choose the angle and the line that expose it.' },
        { num: '10.6', kind: 'Method', name: 'Photoelectrons and the thickness of a skin', deps: ['qchem-10.12', 'qchem-3.4', 'waves-4.15'], refs: ['Skoog ch. 21'],
          pic: 'Aim X-rays at aluminium and see two peaks, one from the metal and one from its oxide. Tilt the sample so that only shallow electrons escape, and work out the thickness of the oxide from how the balance shifts; compare with the NIST XPS database.' },
        { num: '10.7', kind: 'Method', name: 'Point by point: maps from laser, ion and electron beams', deps: ['anal-10.4', 'anal-10.5', 'imaging-1.9'], refs: ['Skoog ch. 21', 'Skoog ch. 11'],
          pic: 'Scan a beam over an invented fish ear stone and draw strontium against barium ring by ring. A small spot shows the move from river to sea but counts few atoms; choose spot size and speed before the sample is used up.' },
        { num: '10.8', kind: 'Method', name: 'Neutron activation: elements by their afterglow', deps: ['geol-2.1', 'imaging-1.7'], refs: ['Skoog ch. 32'],
          pic: 'Irradiate a virtual hair or potsherd and choose when to count. Short-lived sodium drowns everything at first; after some days arsenic and gold stand out, and after a month they are gone. Plan one schedule that catches four elements.' },
        { num: '10.9', kind: 'Paper', name: 'Chemische Analyse durch Spectralbeobachtungen', deps: ['waves-4.12'], introduces: ['anal-10.1'],
          paper: { authors: 'G. Kirchhoff and R. Bunsen', year: 1860, title: 'Chemische Analyse durch Spectralbeobachtungen', venue: 'Annalen der Physik und Chemie 186 (6): 161–189', doi: '10.1002/andp.18601860602' },
          refs: [], pic: 'Bring salts of the alkali metals into a flame before a prism, change the acid part of the salt and even the flame, and see that the bright lines stay. Then find two blue lines that belong to no known element: the clue to caesium.' },
        { num: '10.10', kind: 'Paper', name: 'The Application of Atomic Absorption Spectra', deps: ['anal-10.1', 'waves-4.15'], introduces: ['anal-10.2'],
          paper: { authors: 'A. Walsh', year: 1955, title: 'The application of atomic absorption spectra to chemical analysis', venue: 'Spectrochimica Acta 7: 108–117', doi: '10.1016/0371-1951(55)80013-6' },
          refs: [], pic: 'Follow Alan Walsh’s argument from Melbourne: in a flame almost all atoms sit in the ground state, so why measure the few that glow? Count both kinds at several temperatures, and chop the lamp’s beam to silence the light of the flame.' },
        { num: '10.11', kind: 'Paper', name: 'Inductively Coupled Argon Plasma as an Ion Source', deps: ['anal-10.3', 'anal-7.6'], introduces: ['anal-10.4'],
          paper: { authors: 'Robert S. Houk, Velmer A. Fassel, Gerald D. Flesch, Harry J. Svec, Alan L. Gray and Charles E. Taylor', year: 1980, title: 'Inductively coupled argon plasma as an ion source for mass spectrometric determination of trace elements', venue: 'Analytical Chemistry 52 (14): 2283–2289', doi: '10.1021/ac50064a012' },
          refs: [], pic: 'Join a fire at several thousand degrees and normal pressure to a machine that needs a near vacuum. Set the size of the small cones between them: too tight and they clog, too wide and the vacuum fails; then read a first isotope pattern.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Magnetic resonance and molecular structure',
      summary: String.raw`Some nuclei behave like tiny magnets, and their exact frequency depends on the electrons around them. That makes nuclear magnetic resonance the best tool for finding out how atoms are joined. You will read shifts, splittings and areas as clues, learn why more atoms or a second time axis help, and then solve whole structures by letting several methods argue with one another.`,
      items: [
        { num: '11.1', kind: 'Method', name: 'Reading shifts: references, solvents and tables', deps: ['qchem-10.13', 'imaging-6.5'], refs: ['Skoog ch. 19'],
          pic: 'Assign the signals of small molecules by dragging hydrogens on to a shift scale, then check against open data in nmrshiftdb2. Change the solvent or the amount and see one signal wander while the others stay: it is the hydrogen that others can borrow.' },
        { num: '11.2', kind: 'Phenomenon', name: 'Strong coupling: when splitting trees fail', deps: ['qchem-10.14', 'anal-11.1'], refs: ['Skoog ch. 19', 'Keeler ch. 12'],
          pic: 'Start with two neat doublets and bring their shifts together. The inner lines grow, the outer ones fade, and in the end two coupled hydrogens show a single line; find the magnet strength at which the simple rule becomes safe again.' },
        { num: '11.3', kind: 'Method', name: 'Areas count atoms: quantitative NMR', deps: ['anal-11.1', 'imaging-6.4', 'anal-2.3'], refs: ['Skoog ch. 19'],
          pic: 'Find the purity of a tablet by comparing areas with a weighed standard of quite another substance. Pulse too fast and slow nuclei are undercounted; set the waiting time so that the ratio is right and the night is not wasted.' },
        { num: '11.4', kind: 'Model', name: 'The Karplus curve: angles from splittings', deps: ['anal-11.2', 'org-2.1'], refs: ['Skoog ch. 19'], pic: 'Turn a bond and watch the coupling between two hydrogens rise and fall. Use the size of a splitting to tell the two chair forms of a sugar apart, and find the angles at which one measured number allows several answers.' },
        { num: '11.5', kind: 'Phenomenon', name: 'Chemical exchange and coalescence', deps: ['anal-11.1', 'kin-3.2'], refs: ['Skoog ch. 19'],
          pic: 'Warm a molecule that flips between two shapes. Two sharp lines broaden, melt together and become one; read the flip rate at the merging point, turn it into a barrier height, and predict what a stronger magnet will change.' },
        { num: '11.6', kind: 'Method', name: 'Pulse and add: why Fourier NMR won', deps: ['imaging-6.5', 'sig-5.1', 'imaging-1.6', 'anal-11.1'], refs: ['Skoog ch. 19', 'Keeler ch. 5'],
          pic: 'Give a slow sweep and a train of short pulses the same ten minutes. The pulses hear all lines at once and the noise averages out as the square root of the number of scans; find the best tip angle when you cannot wait.' },
        { num: '11.7', kind: 'Method', name: 'A second time axis: COSY, HSQC and NOESY', deps: ['anal-11.6', 'anal-11.2'], refs: ['Skoog ch. 19', 'Keeler ch. 8'],
          pic: 'Vary a waiting time, transform twice and see a map. Spots off the diagonal link hydrogens that couple through bonds, hydrogens to their carbons, or hydrogens close in space; use the three maps to order the pieces of a small molecule.' },
        { num: '11.8', kind: 'Phenomenon', name: 'Electron paramagnetic resonance', deps: ['qm-7.13', 'anal-11.2'], refs: ['Weil & Bolton ch. 3'],
          pic: 'Look for the one unpaired electron that nuclear signals miss. Its line splits according to the nuclei nearby; name three radicals by their patterns, and read age or dose from a simulated tooth, in the method that began with Zavoisky in Kazan in 1944.' },
        { num: '11.9', alias: 'org-10.7', name: 'The structure puzzle: letting methods argue' },
        { num: '11.10', kind: 'Paper', name: 'Chemical Effects on Nuclear Induction Signals', deps: ['imaging-6.5', 'qchem-10.13'], introduces: ['anal-11.3'],
          paper: { authors: 'J. T. Arnold, S. S. Dharmatti and M. E. Packard', year: 1951, title: 'Chemical Effects on Nuclear Induction Signals from Organic Compounds', venue: 'The Journal of Chemical Physics 19 (4): 507', doi: '10.1063/1.1748264' },
          refs: [], pic: 'Make the magnet more even until the single line of ethanol breaks into three, with areas of 1, 2 and 3. A letter of one page thus turned a nuisance of physics into chemistry; test how poor a magnet would have hidden it.' },
        { num: '11.11', kind: 'Paper', name: 'Application of Fourier Transform Spectroscopy to NMR', deps: ['imaging-6.5', 'sig-5.1'], introduces: ['anal-11.6'],
          paper: { authors: 'R. R. Ernst and W. A. Anderson', year: 1966, title: 'Application of Fourier Transform Spectroscopy to Magnetic Resonance', venue: 'Review of Scientific Instruments 37 (1): 93–102', doi: '10.1063/1.1719961' },
          refs: [], pic: 'Race the old and the new way on the same weak sample. Predict the gain from the width of the spectrum and the width of one line, then test when the gain shrinks to nothing, as it does for a spectrum with a single broad band.' },
        { num: '11.12', kind: 'Paper', name: 'Two-Dimensional Spectroscopy: Application to NMR', deps: ['anal-11.6', 'imaging-1.3'], introduces: ['anal-11.7'],
          paper: { authors: 'W. P. Aue, E. Bartholdi and R. R. Ernst', year: 1976, title: 'Two-dimensional spectroscopy. Application to nuclear magnetic resonance', venue: 'The Journal of Chemical Physics 64 (5): 2229–2246', doi: '10.1063/1.432450' },
          refs: [], pic: 'Build on an idea Jean Jeener had put forward in a 1971 lecture. Record a row of simple decays, each with a longer pause between two pulses, and transform the table in both directions. Switch the coupling on and off and see the cross peaks come and go; take too few pauses and the map smears.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Evidence: water, air, food and the court',
      summary: String.raw`Chemical results decide which well is painted red, which medicine is withdrawn and what a jury hears. Here the number is only half the work. Where was the sample taken, what form was the element in, how common is a match by chance, and who else has been told? The cases are real and named as such; people were harmed in several of them, and that is why the details matter.`,
      items: [
        { num: '12.1', kind: 'Method', name: 'Arsenic in well water: field kit or laboratory?', deps: ['anal-1.5', 'anal-2.10', 'anal-10.4', 'hydro-7.12'], refs: ['Eurachem compliance guide'], pic: 'Test wells with arsenic levels taken from the open BGS and DPHE survey of Bangladesh, once with a rough field kit and once in the laboratory. Set the limit at 50 or at 10 micrograms per litre, count the safe and unsafe wells that get the wrong label, and decide which kit results deserve a second test.' },
        { num: '12.2', kind: 'Concept', name: 'Speciation: the total is not the danger', deps: ['anal-6.5', 'anal-10.4'], refs: ['Harris ch. 21'],
          pic: 'Two fish meals hold equal arsenic and two waters equal mercury. Split the totals into their chemical forms with a separation before the detector; the ranking of risk turns over. Minamata shows why the methyl form of mercury had to be found.' },
        { num: '12.3', kind: 'Method', name: 'Lead at the tap: first draw or flushed?', deps: ['anal-1.5', 'anal-2.10'], refs: ['Harvey ch. 7'],
          pic: 'Take water from a simulated house bottle by bottle: tap, solder, lead pipe, main. Flushing beforehand or taking off the tap’s strainer can give a clean report for the same house. Then set your sampling rule against the 2015 home samples that residents of Flint, Michigan, collected with Virginia Tech and that are published without names.' },
        { num: '12.4', kind: 'Model', name: 'Whose lead is it? Isotopes and mixing lines', deps: ['geol-2.9', 'anal-7.9'], refs: ['Skoog ch. 11'],
          pic: 'Plot dust, petrol, paint and ore by their lead isotope ratios and place an invented blood sample among them. Two sources give a line and a share, three give a triangle; add a fourth that lies inside and the answer is no longer unique.' },
        { num: '12.5', kind: 'Method', name: 'Cheap sensors for air: many poor or one good?', deps: ['anal-2.1', 'anal-2.11'], refs: ['Harvey ch. 5'],
          pic: 'Place low-cost particle sensors around an invented city next to one reference station. Fog makes them read high; correct for humidity, let the correction drift, and decide when many weak instruments beat one good one for finding a dirty street.' },
        { num: '12.6', kind: 'Method', name: 'Sewage as a city’s shared sample', deps: ['anal-7.8', 'anal-1.6'], refs: ['Skoog ch. 20'],
          pic: 'Turn nanograms per litre into doses per thousand people per day through flow, decay and excretion. Vary each guess and see the range; then shrink the area served and find where a health tool begins to point at single households.' },
        { num: '12.7', kind: 'Invention', name: 'Paper analytical devices', deps: ['anal-8.4', 'pchem-4.13'], refs: ['Harvey ch. 10'],
          pic: 'Draw wax walls on paper to make twelve test lanes, rub a tablet across them and dip the edge in water. Read colour bars for real, weak and fake antibiotics, in the way of test cards developed by Marya Lieberman’s group and tried on medicines from Kenya, and find the diluted tablet that a yes-or-no card must miss.' },
        { num: '12.8', kind: 'Method', name: 'Immunoassays: sandwich, competition and the hook', deps: ['mathbio-5.2', 'anal-2.4', 'mbio-10.3'], refs: ['Harris ch. 19'], pic: 'Run a line test for a large protein and for a small toxin. In the first a line means yes, in the second it means no. Raise the amount far enough and the sandwich test turns negative again; find the dilution that uncovers the hook.' },
        { num: '12.9', kind: 'Concept', name: 'Screening is not proof: presumptive and confirmatory', deps: ['epi-2.2', 'epi-2.8', 'anal-7.8'], refs: ['Eurachem qualitative analysis guide'],
          pic: 'Apply a quick colour test to a thousand invented samples of which few are illicit. Many alarms are false even with a good test; add an independent second method, then a second run of the same method, and see which one truly helps.' },
        { num: '12.10', kind: 'Concept', name: 'How sure is a name? Levels of identification', deps: ['anal-7.8', 'anal-7.2', 'anal-6.2'], refs: ['Eurachem qualitative analysis guide'],
          pic: 'Climb from exact mass through formula, class and likely structure to a match with a true standard, using open MassBank spectra. Place eight “found” pollutants on the right rung and strike the claims that promise more than the data give.' },
        { num: '12.11', kind: 'Model', name: 'Glass fragments and the likelihood ratio', deps: ['phil-6.7', 'epi-2.4'], refs: ['Eurachem qualitative analysis guide'],
          pic: 'Compare a splinter from an invented coat with a broken window by refractive index and composition, using the open UCI glass data as background. A close match of common glass says little, a poorer match of rare glass more; report the weight, not the guilt.' },
        { num: '12.12', kind: 'Phenomenon', name: 'What the examiner knew: bias and blind testing', deps: ['anal-12.11', 'anal-5.7'], refs: ['Eurachem qualitative analysis guide'],
          pic: 'Judge doubtful peaks twice in simulated cases, once with a detective’s note and once without, and compare your two records. Then design a workflow that shows each fact only when it is needed and keeps the custody record unbroken.' },
        { num: '12.13', kind: 'Paper', name: 'Halogenated Hydrocarbons in and over the Atlantic', deps: ['anal-6.3'],
          paper: { authors: 'J. E. Lovelock, R. J. Maggs and R. J. Wade', year: 1973, title: 'Halogenated Hydrocarbons in and over the Atlantic', venue: 'Nature 241 (5386): 194–196', doi: '10.1038/241194a0' },
          refs: [], pic: 'Sail from Britain towards Antarctica with an electron-capture detector and sample a gas made only by industry. Estimate all of it in the air from a few dozen points, compare with what had been made, and ask where it could have gone.' },
        { num: '12.14', kind: 'Paper', name: 'Turmeric Means “Yellow” in Bengali', deps: ['anal-10.5', 'anal-12.4'],
          paper: { authors: 'Jenna E. Forsyth, Syeda Nurunnahar, Sheikh Shariful Islam, Musa Baker, Dalia Yeasmin, M. Saiful Islam et al.', year: 2019, title: 'Turmeric means “yellow” in Bengali: Lead chromate pigments added to turmeric threaten public health across Bangladesh', venue: 'Environmental Research 179: 108722', doi: '10.1016/j.envres.2019.108722' },
          refs: [], pic: 'Trace lead from market powder back to polishing mills by combining element ratios, spectra and interviews. Lead and chromium in step point to a pigment and not to soil; plan where along the chain a check would protect most people.' },
      ],
    },
  ],
};
