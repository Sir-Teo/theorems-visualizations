// Syllabus — Experiments, Surveys and Measurement (curated course; see collection.js for references)
//
// Sources consulted (research pass, Dec 2026):
//   Books and handbooks
//   - Oehlert, A First Course in Design and Analysis of Experiments (free PDF, contents read in full: 1 Introduction,
//     2 Randomization, 3–7 one-way designs, checks and sample size, 8–10 factorials, 11–12 random and nested effects,
//     13 complete blocks, 14 incomplete blocks, 15 confounding, 16 split plots, 17 covariates, 18 fractional
//     factorials, 19 response surfaces): http://users.stat.umn.edu/~gary/book/fcdae.pdf
//   - Montgomery, Design and Analysis of Experiments: chapter list through the JMP supplement
//     https://support.sas.com/content/dam/SAS/support/en/books/design-and-analysis-of-experiments-by-douglas-montgomery/66584_toc.pdf
//   - Groves et al., Survey Methodology, 2e. The publisher page refused access (403); chapter titles in order come from
//     a library catalogue record: 1 Introduction, 2 Inference and error, 3 Frames and coverage, 4 Sample design,
//     5 Methods of data collection, 6 Nonresponse, 7 Questions and answers, 8 Evaluating questions, 9 Interviewing,
//     10 Postcollection processing, 11 Ethics.
//   - Bhattacherjee, Social Science Research (open textbook), chapter list from the catalogue page:
//     https://open.umn.edu/opentextbooks/textbooks/79
//   - Jhangiani, Chiang, Cuttler & Leighton, Research Methods in Psychology, 4e (open textbook):
//     https://open.umn.edu/opentextbooks/textbooks/75 . The full contents page could not be opened; cited without chapters.
//   - JCGM 100:2008 (GUM), contents read: https://www.bipm.org/documents/20126/2071204/JCGM_100_2008_E.pdf
//   - International Vocabulary of Metrology (VIM), term list: https://jcgm.bipm.org/vim/en/index.html
//   - NIST/SEMATECH e-Handbook of Statistical Methods: https://www.itl.nist.gov/div898/handbook/dtoc.htm
//   - Stanford Encyclopedia of Philosophy: https://plato.stanford.edu/entries/measurement-science/ and
//     https://plato.stanford.edu/entries/scientific-reproducibility/
//   Courses
//   - South Carolina STAT 506 Introduction to Experimental Design: https://people.stat.sc.edu/hansont/stat506/stat506.html
//   - Maryland JPSM SURV 400 Fundamentals of Survey and Data Science (2025), twelve units from quality and coverage to
//     modes, sampling, questionnaires, nonresponse and ethics:
//     https://jpsm.umd.edu/sites/jpsm.umd.edu/files/syllabi/SURV%20400%20Syllabus_Fundamentals%20of%20Survey%20and%20Data%20Science%202025.pdf
//   - Penn State STAT 506 Sampling Theory and Methods (topic list): https://online.stat.psu.edu/statprogram/stat506
//   - MIT CMS.951 Qualitative Social Science Methods for Media Studies (2015), session list:
//     https://ocw.mit.edu/courses/cms-951-workshop-ii-qualitative-social-science-methods-for-media-studies-spring-2015/pages/readings/
//   - MIT MAS.S73 Moving Beyond the Replication Crisis: https://replication.media.mit.edu/syllabus/
//   Cases and codes
//   - James Lind Library on al-Rāzī and on the Ben Cao Tu Jing: https://www.jameslindlibrary.org/?p=228 , ?p=198
//   - San Code of Research Ethics (2017): https://www.globalcodeofconduct.org/wp-content/uploads/2018/04/San-Code-of-RESEARCH-Ethics-Booklet_English.pdf
//   - Independent check of the inventory (second pass, Dec 2026) against sources the first pass had not used:
//     Frank et al., Experimentology (2025), all chapter headings: https://experimentology.io/ ; EGAP Methods Guides, list of
//     guides: https://egap.org/methods-guides/ ; Trochim, Research Methods Knowledge Base: https://conjointly.com/kb/ .
//     Added from it: pilots and floor/ceiling effects, unobtrusive measures, within- versus between-subject designs, a
//     field (audit) experiment, conjoint experiments, systematic sampling, interviewer effects, panels, deception and
//     debriefing, disclosure control, reporting.
//   - NeurIPS 2021 consistency experiment: https://arxiv.org/abs/2306.03262
//   - Mercer–Hall wheat plots: https://kwstat.github.io/agridat/ (R package agridat)
//
// Already owned elsewhere, so cited and not repeated: random versus systematic error, blinding and placebo, crossover and
//   cluster trials, stopping rules, meta-analysis, kappa, recall and selection bias (epi); randomisation, noncompliance,
//   negative controls, difference-in-differences, regression discontinuity (causal); Fisher’s principles, ANOVA, power,
//   multiple testing (stat); reliability versus validity, Spearman–Brown, one-factor model, p-hacking, preregistration,
//   Reproducibility Project (psych); psychophysical scaling (psych); mark–recapture (ecol); the coastline paradox (geog);
//   optimal design (opt); falsifiability and induction (phil).
// Planned by other new collections and therefore not repeated here: Goodhart’s law (acct, educ), re-identification and
//   k-anonymity (db), the 2014 emotional contagion study and A/B tests in general (hci), field notes and participant
//   observation (anthro), research scandals compared code by code (ethics).
// Left out on purpose: gauge studies, tolerances, the SI and control charts (→ Manufacturing, Metrology and Reliability);
//   detection limits (→ Analytical Chemistry); diagnostic reasoning (→ Clinical Reasoning); chart design (→ Data
//   Visualization); school testing policy (→ Education); fieldwork as a discipline (→ Anthropology); statistical software;
//   lattice and partially balanced designs, three-level fractions, Latin hypercubes and half-normal plots, which add
//   technique more than ideas; minimisation, list experiments, anchoring vignettes, single-case
//   designs, HARKing and the p-curve, which are good candidates to append later.
// The word "introduces" is used sparingly: Peirce & Jastrow randomised before Fisher but did not found the method’s theory;
//   publication bias was described before Rosenthal; Tschuprow (1923) found the optimal allocation before Neyman (1934).
// Landmark papers: every DOI below was looked up in Crossref (api.crossref.org) and authors, year, volume and pages compared.
//   Fisher 1926 was checked against the DataCite record of the Rothamsted Repository; Peirce & Jastrow 1885 against
//   Classics in the History of Psychology; Likert 1932 and Glaser & Strauss 1967 against Internet Archive and
//   Open Library records. 
// Simulated data are always to be marked as invented. Where a case touches living communities, use only what they or their
//   published codes make public.
export default {
  collection: 'exper',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'Asking a question the world can answer',
      summary: String.raw`A good study starts with a comparison: what happened, compared with what? People in Baghdad, in Song China and in Paris made such comparisons long before statistics existed. This chapter builds the basic parts of a fair test, and shows how hope, suggestion and small cues can fool careful observers. It ends with a map of the ways in which a conclusion can be wrong.`,
      items: [
        { num: '1.1', kind: 'Concept', name: 'Which study can answer which question?', deps: [], refs: ['Bhattacherjee ch. 5'],
          pic: 'Match twelve real questions (“How many?”, “Does it work?”, “What is it like?”) with a census, survey, experiment, interview study or archive; each wrong match shows the answer you would get and the question it really answers.' },
        { num: '1.2', kind: 'Method', name: 'Operational definitions', deps: ['exper-1.1'], refs: ['Bhattacherjee ch. 2', 'SEP: Measurement in Science §4'],
          pic: 'Decide what counts as “unemployed” by switching rules on and off for thirty invented people; the unemployment rate moves although nobody’s life changed, and the reader compares the result with the international labour definition.' },
        { num: '1.3', kind: 'Principle', name: 'Change one thing: Ibn al-Haytham’s dark chamber', deps: ['exper-1.1'], refs: ['Ibn al-Haytham, Book of Optics, bk I'],
          pic: 'Several lamps shine through one hole into a dark room. Cover lamps, move them or close the hole, one at a time or several at once, and find out which test can show which spot belongs to which lamp.' },
        { num: '1.4', kind: 'Method', name: 'Positive and negative controls', deps: ['exper-1.3'], refs: ['Bhattacherjee ch. 10'],
          pic: 'Run a starch test with iodine on five foods while the bottle may be spoiled or the plate dirty; only by adding a known starch and plain water can the reader tell a true negative from a dead reagent.' },
        { num: '1.5', kind: 'Event', name: 'Fair comparisons before statistics', deps: ['exper-1.3', 'epi-8.4'], refs: ['James Lind Library'],
          pic: 'Read short sources side by side: al-Rāzī’s bled and unbled patients, the Song ginseng runners, the diet in the Book of Daniel. Tick what each one compared, how many were compared and who chose the groups, then repair one design.' },
        { num: '1.6', kind: 'Event', name: 'The Paris commission on animal magnetism (1784)', deps: ['exper-1.3', 'epi-8.2'], refs: ['Franklin et al., Rapport des commissaires (1784)'],
          pic: 'Set up trials with two switches, “was magnetised” and “believes it was magnetised”; the pattern of reported effects follows belief, and the reader finds which of the four cells the commissioners needed.' },
        { num: '1.7', kind: 'Phenomenon', name: 'Clever Hans and the experimenter’s cues', deps: ['exper-1.6'], refs: ['Pfungst, Clever Hans (1911)'],
          pic: 'Test a horse that seems to add. Vary whether the questioner knows the answer, can be seen and stands near; compare the success rates with those in Pfungst’s public-domain tables and locate the cue.' },
        { num: '1.8', kind: 'Event', name: 'N-rays: seeing what you expect', deps: ['exper-1.7', 'psych-2.4'], refs: ['Wood, Nature 70 (1904) 530'],
          pic: 'Judge whether a faint spark gets brighter when “rays” are on, first with the switch visible and then with it hidden; compare your two yes-rates. Then replay the darkened room in Nancy where R. W. Wood took out the prism and the reported pattern did not change.' },
        { num: '1.9', kind: 'Hypothesis', name: 'The Hawthorne effect (contested)', deps: ['exper-1.7', 'stat-13.7'], refs: ['Levitt & List, Am. Econ. J. Appl. Econ. 3 (2011) 224'], pic: 'In an invented trial of hand washing, watch some wards openly, some in secret and some not at all, and let the effect last for days or weeks. Separate being watched from being asked and from knowing the aim, then compare with a 2014 review whose studies pointed in very different directions.' },
        { num: '1.10', kind: 'Concept', name: 'Threats to validity: internal and external', deps: ['exper-1.4', 'epi-6.2', 'causal-8.8'], refs: ['Bhattacherjee ch. 5'],
          pic: 'Drag threat cards (history, maturation, testing, drop-out, regression to the mean) onto six invented studies, then add a control group or a pre-test and see which threats go and which new ones come.' },
        { num: '1.11', kind: 'Paper', name: 'Factors Relevant to the Validity of Experiments',
          paper: { authors: 'Donald T. Campbell', year: 1957, title: 'Factors relevant to the validity of experiments in social settings', venue: 'Psychological Bulletin 54 (4): 297–312', doi: '10.1037/h0040950' },
          introduces: ['exper-1.10'], deps: ['causal-2.12', 'stat-12.9'], refs: [],
          pic: 'Rebuild Campbell’s comparison of designs as a grid the reader fills in: each row is a design drawn with X and O, each column a threat; simulated data then show whether the reader’s plus and minus signs were right.' },
        { num: '1.12', kind: 'Phenomenon', name: 'Demand characteristics', deps: ['exper-1.7', 'exper-1.10'], refs: ['Jhangiani et al.'],
          pic: 'Take part in a tiny study and guess its aim; then edit title, consent text and question order to hide or reveal the hypothesis, and watch simulated participants bend their answers towards it.' },
        { num: '1.13', kind: 'Method', name: 'Pilot first: floors, ceilings and checks', deps: ['exper-1.10', 'exper-1.2'], refs: ['Frank et al., Experimentology §12.3'],
          pic: 'Try a memory task on ten invented people before the real study. If it is too easy or too hard, all scores pile up at one end and a true effect cannot show; tune the difficulty and add a check that the treatment was noticed. Then see why the pilot’s own effect size is a poor guide for planning.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'What does it mean to measure?',
      summary: String.raw`Numbers can name, order, or measure how much, and the same digit can do very different work. This chapter asks what must be true of the world before we may add, average or divide. It follows measurement from hand-spans and minerals to temperature and development indices. Some of its questions, such as which statistics a scale allows, are still argued about.`,
      items: [
        { num: '2.1', kind: 'Concept', name: 'From comparing to counting units', deps: ['exper-1.2'], refs: ['SEP: Measurement in Science §3.1'],
          pic: 'With only a balance and equal pebbles, order stones, join two of them and assign numbers; try to break the rule that the number of a joined pair is the sum, first with weight and then with the loudness of two sounds.' },
        { num: '2.2', kind: 'Concept', name: 'Hand-spans, cubits and local units', deps: ['exper-2.1'], refs: ['Gay & Cole, The New Mathematics and an Old Culture (1967)'],
          pic: 'Measure a cloth with five people’s hand-spans, then with a shared stick. Compare the spread, and test when a body unit is good enough, using length tasks like those Gay and Cole tried with Kpelle and American adults.' },
        { num: '2.3', kind: 'Definition', name: 'Nominal, ordinal, interval and ratio scales', deps: ['exper-2.1'], refs: ['Bhattacherjee ch. 6', 'SEP: Measurement in Science §3.2'],
          pic: 'Relabel, stretch, shift or rescale a set of numbers and see which statements survive (“A is twice B”, “A is above B”); sort football shirts, hardness, Celsius and kelvin by the changes they allow.' },
        { num: '2.4', kind: 'Hypothesis', name: 'Scales decide which statistics you may use (contested)', deps: ['exper-2.3', 'stat-14.3'], refs: ['SEP: Measurement in Science §3.2'],
          pic: 'Compare two groups of ordinal ratings by mean and by median, then stretch the scale in any order-keeping way; hunt for a stretch that turns round the order of the means, and judge whether that matters for the question asked.' },
        { num: '2.5', kind: 'Method', name: 'Checking a thermometer without a thermometer', deps: ['exper-2.3'], refs: ['SEP: Measurement in Science §8.1', 'Chang, Inventing Temperature'],
          pic: 'Fix 0 and 100 on glass tubes filled with mercury, alcohol and water, and read them all in the same bath; they disagree in between, and the reader must decide which liquid to trust using only comparisons between them.' },
        { num: '2.6', kind: 'Method', name: 'Composite indices: choosing the weights', deps: ['exper-2.3', 'macro-1.7'], refs: ['UNDP, Human Development Report: technical notes'], pic: 'Rank ten invented cities as places to live from six scores such as rent, air, safety and transport. Change the scaling, the weights and the kind of mean, count how many cities can be made first, and find the one that stays near the top whatever you choose.' },
        { num: '2.7', kind: 'Method', name: 'Traces nobody was asked to leave', deps: ['exper-1.2', 'exper-2.1'], refs: ['Webb et al., Unobtrusive Measures (1966)'],
          pic: 'Which room of an invented museum do visitors like best? Choose worn floor tiles, nose prints on the glass, ticket counts or a questionnaire; each is bent by something else (a door nearby, tall adults, politeness). Combine two whose errors differ, and find when both mislead together.' },
        { num: '2.8', kind: 'Concept', name: 'When the census changes its categories', deps: ['exper-2.3', 'exper-1.2'], refs: ['UN Statistics Division census questionnaires'], pic: 'Two censuses of one invented country ask about group in different words, and only the second allows several answers. Build the table that translates the old categories into the new, find the people who cannot be placed, and see how much of a group’s “growth” comes from the form alone.' },
        { num: '2.9', kind: 'Paper', name: 'On the Theory of Scales of Measurement',
          paper: { authors: 'S. S. Stevens', year: 1946, title: 'On the Theory of Scales of Measurement', venue: 'Science 103 (2684): 677–680', doi: '10.1126/science.103.2684.677' },
          introduces: ['exper-2.3', 'exper-2.4'], deps: ['exper-2.1', 'psych-1.11'], refs: [],
          pic: 'Stevens’s table comes back with its cells empty: apply each group of transformations to a small data set, watch which statistics stay meaningful, and fill in the table from evidence.' },
        { num: '2.10', kind: 'Paper', name: 'On the Statistical Treatment of Football Numbers',
          paper: { authors: 'Frederic M. Lord', year: 1953, title: 'On the Statistical Treatment of Football Numbers', venue: 'American Psychologist 8 (12): 750–751', doi: '10.1037/h0063675' },
          introduces: [], deps: ['exper-2.4', 'stat-6.13'], refs: [],
          pic: 'Did the first-year team get unusually low shirt numbers from the machine? Draw samples of shirts, average the “meaningless” numbers and use the result; then state what the average is, and is not, about.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Error, calibration and uncertainty',
      summary: String.raw`Every measurement is a little wrong, and a good report says by how much. This chapter traces error to its sources: the instrument, the observer, the setting and the model. It shows how to calibrate, how small uncertainties combine and how to compare two methods. Its last lesson is humility, because published error bars have often been too short.`,
      items: [
        { num: '3.1', kind: 'Concept', name: 'Repeatability and reproducibility of a measurement', deps: ['epi-6.1', 'exper-1.2'], refs: ['VIM §§2.20–2.25'],
          pic: 'Measure one table many times while changing nothing, then the person, then the tape and the day; the spread grows with each change, and the reader finds which change matters most.' },
        { num: '3.2', kind: 'Phenomenon', name: 'The personal equation', deps: ['exper-3.1'], refs: ['VIM §2.17'],
          pic: 'Time a star crossing a wire by eye and ear; your steady lag appears and can be subtracted. Then judge the case of Kinnebrook, the Greenwich assistant dismissed in 1796 for recording transits about 0.8 seconds later than his superior.' },
        { num: '3.3', kind: 'Phenomenon', name: 'Digit preference: favourite last digits', deps: ['exper-3.1'], refs: ['Groves et al. ch. 7'], pic: 'Read a ruler and an old-style blood-pressure dial twenty times and see your own favourite last digits. Then look at invented clinic readings that pile up at 0 and just below a treatment limit, and find how many patients change group because of rounding alone.' },
        { num: '3.4', kind: 'Method', name: 'Calibrating an instrument that drifts', deps: ['exper-3.1', 'stat-12.2'], refs: ['VIM §2.39', 'NIST/SEMATECH e-Handbook'], pic: 'A sensor’s zero and scale creep during a long day of readings. Check it against two known standards as often as you like, correct the readings in between, and find how few checks keep the error within your limit. Then read far beyond the highest standard and see the correction fail.' },
        { num: '3.5', kind: 'Method', name: 'Type A and Type B evaluation of uncertainty', deps: ['exper-3.1', 'stat-1.3'], refs: ['GUM §4.2–4.3'],
          pic: 'Find the uncertainty of a weighing: take repeated readings for one part, and turn the scale’s resolution and certificate into a standard uncertainty for the other. More readings shrink the first part only.' },
        { num: '3.6', kind: 'Law', name: 'Propagation of uncertainty and the error budget', deps: ['exper-3.5', 'stat-1.15'], refs: ['GUM §§5, 8'],
          pic: 'Time a pendulum to find g. Move the uncertainties of length and time, compare the formula with a cloud of simulated trials, and spend a small budget on the tool that matters most. Then make the errors large or correlated until the simple formula fails.' },
        { num: '3.7', kind: 'Method', name: 'Should this reading be thrown out?', deps: ['exper-3.1', 'stat-5.13'], refs: ['Millikan, Phys. Rev. 2 (1913) 109'],
          pic: 'Choose a rule for dropping odd oil-drop runs before or after seeing the charge they give. Each rule yields its own answer and error bar, which makes clear why the rule must be set and reported first.' },
        { num: '3.8', kind: 'Method', name: 'Bland–Altman plots: do two methods agree?', deps: ['exper-3.1', 'stat-1.3'], refs: ['Bland & Altman, Lancet 327 (1986) 307'],
          pic: 'Compare two meters of peak breath flow, as in the 1986 paper. A high correlation looks convincing until differences are plotted against means; add bias or growing scatter and judge whether the limits of agreement are narrow enough to use.' },
        { num: '3.9', kind: 'Method', name: 'Blind analysis: hiding the answer from yourself', deps: ['exper-1.8', 'exper-3.7'], refs: ['MacCoun & Perlmutter, Nature 526 (2015) 187'],
          pic: 'Tune cuts on an invented physics data set while the current result is shown, then repeat with a hidden offset; the open analysis drifts towards the expected value and the blind one does not.' },
        { num: '3.10', kind: 'Paper', name: 'Assessing Uncertainty in Physical Constants',
          paper: { authors: 'Max Henrion and Baruch Fischhoff', year: 1986, title: 'Assessing uncertainty in physical constants', venue: 'American Journal of Physics 54 (9): 791–798', doi: '10.1119/1.14447' },
          introduces: [], deps: ['exper-3.6', 'behav-3.13'], refs: [],
          pic: 'Rebuild the calibration check behind the paper: divide each change in a constant by its stated uncertainty, sort the results, and compare the share of large surprises with what honest normal errors would give.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Randomising, blocking and pairing',
      summary: String.raw`Chance is a tool: it spreads unknown differences fairly between treatments. Blocking and pairing then remove the differences we do know about. The ideas grew up in wheat, beet and jute fields, in Rothamsted and Calcutta, and now guide clinics, kitchens and websites. Most failures here come from counting the wrong thing or from kindly improving on chance.`,
      items: [
        { num: '4.1', kind: 'Method', name: 'How to randomise, and how it goes wrong', deps: ['causal-2.1', 'exper-1.10'], refs: ['Oehlert §2.3'],
          pic: 'Assign forty patients by coin, alternate days, shuffled envelopes or a hidden computer list while a well-meaning clerk may peek; compare the groups’ illness at the start and find which schemes the clerk can defeat.' },
        { num: '4.2', kind: 'Law', name: 'Fairfield Smith’s law: larger plots, slower gains', deps: ['stat-13.8', 'stat-1.3', 'agri-1.8'], refs: ['Smith, J. Agric. Sci. 28 (1938) 1'], pic: 'Join neighbouring plots in the open Mercer–Hall wheat field of 1910, where all 500 plots were treated alike. Variance falls more slowly than for independent plots; read the slope and choose a plot size.' },
        { num: '4.3', kind: 'Method', name: 'Randomised complete blocks', deps: ['causal-2.5', 'stat-13.4', 'exper-4.2'], refs: ['Oehlert §13.2'],
          pic: 'Draw block borders on the real wheat field, add an invented treatment effect and run the trial many times; blocks along the fertile strip sharpen the answer, and blocks across it waste the effort.' },
        { num: '4.4', kind: 'Method', name: 'Matched pairs: Darwin’s maize', deps: ['exper-4.3', 'stat-6.13', 'causal-2.4'], refs: ['Darwin, Cross and Self Fertilisation (1876)'],
          pic: 'Analyse Darwin’s fifteen pairs of crossed and self-fertilised maize as pairs and as two loose groups; flip signs within pairs to build Fisher’s test and see what one odd pot does.' },
        { num: '4.5', kind: 'Method', name: 'The same people twice, or two groups?', deps: ['exper-4.4', 'epi-8.6'], refs: ['Oehlert §16.6', 'Frank et al., Experimentology §9.1'], pic: 'Test two ways of learning a word list by giving each person one or both. Using each person twice removes differences between people, but a trick once learned cannot be unlearned; set how strongly the first method leaks into the second, and find when two separate groups are the better buy.' },
        { num: '4.6', kind: 'Method', name: 'Latin squares: blocking in two directions', deps: ['exper-4.3', 'exper-4.5', 'recm-6.7'], refs: ['Oehlert §13.3'], pic: 'A field is richer to the north and wetter to the east. Place four wheat varieties so that each stands once in every row and every column, and compare the error with random plots and with blocks in one direction. Then let one variety love water, and see the assumption behind the square break.' },
        { num: '4.7', kind: 'Method', name: 'Balanced incomplete blocks', deps: ['exper-4.3', 'comb-1.6'], refs: ['Oehlert §14.1'],
          pic: 'A judge can taste only three of seven dishes. Arrange tables so that each pair of dishes meets equally often; the counting rules λ(v − 1) = r(k − 1) and b ≥ v tell you when a search is hopeless.' },
        { num: '4.8', kind: 'Hypothesis', name: 'Balanced or random? Student against Fisher (contested)', deps: ['stat-13.8', 'exper-4.3', 'exper-4.2'], refs: ['Student, Biometrika 29 (1938) 363'],
          pic: 'Run Student’s half-drill strips and Fisher’s random plots on the same fields. The balanced layout often has the smaller true error but misreports it; decide which loss you prefer, and when.' },
        { num: '4.9', kind: 'Phenomenon', name: 'Pseudoreplication: counting the wrong unit', deps: ['stat-13.4', 'epi-8.6', 'exper-4.1'], refs: ['Hurlbert, Ecol. Monogr. 54 (1984) 187', 'Oehlert §1.5'], pic: 'Two ponds, one treated, a hundred snails in each; or three dishes per group with thousands of cells. Test by counting animals and cells, or ponds and dishes, repeat with no real effect, and see the false alarms. Then spend the same budget on more ponds instead of more snails.' },
        { num: '4.10', kind: 'Event', name: 'The Lanarkshire milk experiment (1930)', deps: ['exper-4.1', 'exper-4.4'], refs: ['Student, Biometrika 23 (1931) 398'],
          pic: 'Act as one of the teachers who could swap children between the milk and no-milk groups. Compassionate swaps tilt the starting weights; compare the result with Student’s cheaper plan using pairs of twins.' },
        { num: '4.11', kind: 'Paper', name: 'On Small Differences in Sensation',
          paper: { authors: 'Charles S. Peirce and Joseph Jastrow', year: 1885, title: 'On Small Differences in Sensation', venue: 'Memoirs of the National Academy of Sciences 3: 73–83', url: 'https://psychclassics.yorku.ca/Peirce/small-diffs.htm' },
          introduces: [], deps: ['psych-1.2', 'psych-1.11'], refs: [],
          pic: 'Shuffle the red and black cards that decided each trial, feel for a tiny change of weight on screen and rate your confidence; even at zero confidence, guesses may beat one half, as the authors found.' },
        { num: '4.12', kind: 'Paper', name: 'The Arrangement of Field Experiments',
          paper: { authors: 'R. A. Fisher', year: 1926, title: 'The Arrangement of Field Experiments', venue: 'Journal of the Ministry of Agriculture of Great Britain 33: 503–513', doi: '10.23637/rothamsted.8v61q' },
          introduces: ['exper-4.3'], deps: ['stat-13.2', 'exper-4.2'], refs: [],
          pic: 'Lay out Fisher’s manuring trial in randomised blocks and in a Latin square, then compare the two estimates of error with the error found by repeating the trial on the same simulated field.' },
        { num: '4.13', kind: 'Paper', name: 'Are Emily and Greg More Employable?',
          paper: { authors: 'Marianne Bertrand and Sendhil Mullainathan', year: 2004, title: 'Are Emily and Greg More Employable Than Lakisha and Jamal? A Field Experiment on Labor Market Discrimination', venue: 'American Economic Review 94 (4): 991–1013', doi: '10.1257/0002828042002561' },
          introduces: [], deps: ['exper-4.1', 'exper-4.3', 'micro-11.13'], refs: [],
          pic: 'Send invented applications to simulated employers: assign names at random to equally good CVs and count the replies. Compare your gap with the published call-back rates, then test two rival readings (race, or the class a name suggests) and say what a letter cannot measure about hiring itself.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Many factors at once',
      summary: String.raw`Changing one thing at a time is easy to explain, but it can miss the best recipe and waste most of the work. Factorial designs change several things together and still separate their effects. Fractions, screens and response surfaces then let a few runs explore a large space. The price is always the same: know exactly what has been mixed up with what.`,
      items: [
        { num: '5.1', kind: 'Phenomenon', name: 'One factor at a time misses the best recipe', deps: ['stat-13.7', 'exper-1.3'], refs: ['Oehlert §8.3'],
          pic: 'Bake bread on a hidden hill by changing time or temperature one after the other; you stop on a ridge and think it is the top. Four corner runs show the way up at once.' },
        { num: '5.2', kind: 'Method', name: 'Two-level factorials and hidden replication', deps: ['exper-5.1', 'stat-13.5'], refs: ['Oehlert §§8.3, 10.4'],
          pic: 'Run all eight corners of a cube for three factors of a paper helicopter. Every run is used in every effect; count how many runs one-at-a-time testing needs for the same precision.' },
        { num: '5.3', kind: 'Method', name: 'Split plots: factors that are hard to change', deps: ['exper-4.3', 'exper-5.2'], refs: ['Oehlert ch. 16'],
          pic: 'A baker can change the oven temperature only once per batch, but the recipe for every loaf. Plan the batches, bake with invented batch-to-batch drift and analyse all loaves as if they were alike; temperature then looks far surer than it is, until each factor is judged against its own error.' },
        { num: '5.4', kind: 'Method', name: 'Fractional factorials and aliasing', deps: ['exper-5.2', 'exper-4.3'], refs: ['Oehlert ch. 15, §§18.1–18.4'],
          pic: 'First split eight runs over two days and see which effect the day swallows. Then test five factors in eight runs. Pick the generators, read which effects wear the same mask, and choose a follow-up fraction when a “main effect” may be an interaction in disguise.' },
        { num: '5.5', kind: 'Method', name: 'Screening with Plackett–Burman designs', deps: ['exper-5.4'], refs: ['Montgomery ch. 8'],
          pic: 'Eleven suspects, twelve runs, two culprits. Screen for them, then switch on a hidden interaction and see an innocent factor accused.' },
        { num: '5.6', kind: 'Method', name: 'Orthogonal arrays and robust products', deps: ['exper-5.4'], refs: ['Oehlert §18.11'],
          pic: 'Bake tiles in an uneven kiln, after a well-known case linked to Taguchi. Choose the clay recipe from an orthogonal array so that size varies least with place in the kiln, rather than repairing the kiln; check what the array cannot see.' },
        { num: '5.7', kind: 'Method', name: 'Response surfaces and steepest ascent', deps: ['exper-5.2', 'vcalc-2.9', 'stat-12.1'], refs: ['Oehlert §§19.1–19.7'],
          pic: 'Climb a hidden yield surface with a small budget: fit a plane, step uphill, and switch to a curved model near the top. Compare central composite and Box–Behnken points for the last stage.' },
        { num: '5.8', kind: 'Method', name: 'The sample-ratio check: a 50:50 split that is not', deps: ['exper-4.1', 'exper-1.10', 'stat-6.14'], refs: ['Fabijan et al., KDD 2019'], pic: 'Run an invented website test in which one version loses slow phones before they are counted. The success rate looks better, but the 50:50 split does not hold; find the leak before you trust the result.' },
        { num: '5.9', kind: 'Method', name: 'Conjoint experiments: many traits, one choice', deps: ['exper-5.4', 'exper-4.1'], refs: ['Hainmueller et al., Polit. Anal. 22 (2014) 1'],
          pic: 'Choose between two invented flats, or two candidates, whose price, place and other traits are drawn at random. After twelve choices the panel estimates what each trait was worth to you; forbid impossible pairs or change the range of prices, and see how far the weights depend on the menu.' },
        { num: '5.10', kind: 'Paper', name: 'Complex Experiments',
          paper: { authors: 'F. Yates', year: 1935, title: 'Complex Experiments', venue: 'Supplement to the Journal of the Royal Statistical Society 2 (2): 181–223', doi: '10.2307/2983638' },
          introduces: [], deps: ['exper-5.3', 'exper-4.12', 'stat-13.7'], refs: [],
          pic: 'Reopen the oats trial of 1931, whose plot yields are public: assign varieties and nitrogen to the plots, compute both kinds of error, and answer the critics of the day who wanted one question asked at a time.' },
        { num: '5.11', kind: 'Paper', name: 'On the Experimental Attainment of Optimum Conditions',
          paper: { authors: 'G. E. P. Box and K. B. Wilson', year: 1951, title: 'On the Experimental Attainment of Optimum Conditions', venue: 'Journal of the Royal Statistical Society, Series B 13 (1): 1–38', doi: '10.1111/j.2517-6161.1951.tb00067.x' },
          introduces: ['exper-5.7'], deps: ['exper-5.2', 'exper-5.4'], refs: [],
          pic: 'Follow the paper’s chemist through one search: choose the first small design, the path and the stopping rule, and compare your number of runs with a full grid.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Sampling: a part that speaks for the whole',
      summary: String.raw`A spoonful can describe a pot of soup, if the pot is stirred. This chapter shows how chance selection replaces stirring, and how strata, clusters and unequal chances make surveys cheaper or sharper. Much of the art was worked out in the rice and jute fields of Bengal and in national statistical offices. It also looks at people and places that no list contains.`,
      items: [
        { num: '6.1', kind: 'Concept', name: 'Population, frame and coverage', deps: ['exper-1.2', 'stat-1.2'], refs: ['Groves et al. ch. 3'],
          pic: 'Choose a list to reach the adults of an invented town: telephone book, voter roll, housing map or phone app. Each leaves some out and counts some twice; see how the estimate of internet use shifts.' },
        { num: '6.2', kind: 'Event', name: 'The Literary Digest poll of 1936', deps: ['exper-6.1'], refs: ['Squire, Public Opin. Q. 52 (1988) 125'],
          pic: 'About ten million ballots were posted and over two million came back, yet the forecast failed. Set how much the list and how much the willingness to reply leaned towards Landon, and find which mixtures fit the known result.' },
        { num: '6.3', kind: 'Theorem', name: 'Does the size of the population matter?', deps: ['stat-1.3', 'exper-6.1'], refs: ['Groves et al. ch. 4'],
          pic: 'Take a thousand people from a town, a country and the world and compare the errors. The finite-population correction matters only when the sample is a large share; find when it halves the variance.' },
        { num: '6.4', kind: 'Method', name: 'Systematic samples: every tenth name', deps: ['exper-6.3'], refs: ['Madow & Madow, Ann. Math. Stat. 15 (1944) 1'],
          pic: 'Start at a random house and visit every k-th one along a road. On a list sorted by income this beats a simple draw; on a street where every tenth house stands on a corner it can fail badly. Change k and the order of the list, and see why one such sample cannot reveal its own error.' },
        { num: '6.5', kind: 'Method', name: 'Strata, Neyman allocation and quota samples', deps: ['exper-6.3'], refs: ['Groves et al. ch. 4'],
          pic: 'Share 200 interviews among small, middle and very large farms to estimate total harvest. Give more to large and varied strata and watch the error fall. Then let interviewers fill the same quotas with whoever is easiest to meet, and see a bias that the neat totals hide.' },
        { num: '6.6', kind: 'Concept', name: 'Clusters, stages and the design effect', deps: ['exper-6.5', 'epi-8.6'], refs: ['Groves et al. ch. 4'],
          pic: 'Visit few villages with many households or many villages with few, on one travel budget. The likeness of neighbours eats up sample size; find the best number of households per village.' },
        { num: '6.7', kind: 'Theorem', name: 'The Horvitz–Thompson estimator', deps: ['exper-6.6', 'causal-2.7'], refs: ['Horvitz & Thompson, J. Am. Stat. Assoc. 47 (1952) 663'],
          pic: 'Pick towns in proportion to size, then homes within them; each sampled person speaks for one divided by their chance of being chosen. Draw many samples and see the average land on the true total for any set of chances, provided that none of them is zero.' },
        { num: '6.8', kind: 'Paradox', name: 'Basu’s elephant', deps: ['exper-6.7', 'stat-4.12'], refs: ['Basu, An Essay on the Logical Foundations of Survey Sampling'],
          pic: 'A circus owner wants the total weight of fifty elephants from one weighing. Choose the chances and see an unbiased rule give an absurd answer; then use the old weights and get a sensible, biased one.' },
        { num: '6.9', kind: 'Method', name: 'Ratio estimation: Laplace counts France', deps: ['exper-6.5', 'demo-2.14'], refs: ['Cochran, Laplace’s Ratio Estimator (1978)'],
          pic: 'Estimate a population from births alone, as Laplace did about 1802: choose communes, find people per birth and multiply. Change which communes are chosen and see when the ratio beats a plain average.' },
        { num: '6.10', kind: 'Method', name: 'Area samples and crop-cutting in Bengal', deps: ['exper-6.6', 'exper-4.2'], refs: ['Mahalanobis, Phil. Trans. R. Soc. B 231 (1944) 329'],
          pic: 'Drop grids on a map of jute fields. Larger grids cost more walking and tiny ones suffer from edge errors; send two independent teams over interpenetrating samples and use their gap to judge the fieldwork.' },
        { num: '6.11', kind: 'Method', name: 'Snowballs and respondent-driven samples', deps: ['exper-6.7', 'soc-2.4', 'stoch-4.11'], refs: ['Heckathorn, Soc. Probl. 44 (1997) 174'],
          pic: 'Follow coupons through an invented network of street musicians. Popular people are reached too often; weight by the number of contacts, then split the network into two cliques and watch the correction struggle.' },
        { num: '6.12', kind: 'Paper', name: 'On Two Different Aspects of the Representative Method',
          paper: { authors: 'Jerzy Neyman', year: 1934, title: 'On the Two Different Aspects of the Representative Method: The Method of Stratified Sampling and the Method of Purposive Selection', venue: 'Journal of the Royal Statistical Society 97 (4): 558–625', doi: '10.2307/2342192' },
          introduces: ['exper-6.5'], deps: ['exper-6.3', 'causal-2.11'], refs: [],
          pic: 'Pick 29 of 214 invented districts that match the nation on seven averages, as Gini and Galvani did with the Italian census of 1921. The match fails on what nobody checked; compare it with random picks inside strata.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Surveys in the real world',
      summary: String.raw`Real people move, refuse, hang up, and answer a screen differently from a person at the door. This chapter follows errors that remain when the sampling plan was perfect, and the weights used to repair them. Its central surprise is that a huge sample can be worse than a small one. Weighting helps only as far as we know how the missing differ from the rest.`,
      items: [
        { num: '7.1', kind: 'Model', name: 'Total survey error', deps: ['exper-6.1', 'epi-6.1'], refs: ['Groves et al. ch. 2'],
          pic: 'Follow one survey from idea to table and put error into frame, sample, reply, question and processing. With a fixed budget, choose the repair that lowers the total error most; it is often not a larger sample.' },
        { num: '7.2', kind: 'Theorem', name: 'Nonresponse bias is not the nonresponse rate', deps: ['exper-7.1', 'stat-3.1'], refs: ['Groves et al. ch. 6'],
          pic: 'Set who replies and how repliers differ. A survey with 20% response can be nearly unbiased and one with 80% badly off; find such cases, then compare questions inside the same survey.' },
        { num: '7.3', kind: 'Method', name: 'Post-stratification and raking', deps: ['exper-7.2', 'causal-2.6'], refs: ['Groves et al. ch. 10'],
          pic: 'Match a lopsided sample to census totals for age, then for schooling, back and forth until both fit. Some answers are repaired, others are not. A few people get huge weights, and Kish’s formula shows how few interviews the thousand are now worth.' },
        { num: '7.4', kind: 'Method', name: 'Polls from a games console: modelling and reweighting', deps: ['exper-7.3', 'stat-10.15'], refs: ['Wang et al., Int. J. Forecast. 31 (2015) 980'],
          pic: 'Start with an invented panel of mostly young men, as in the Xbox poll of 2012. Model opinion in small cells, let the cells borrow strength, reweight to the electorate, and find which missing group still sinks the forecast.' },
        { num: '7.5', kind: 'Paradox', name: 'The big data paradox', deps: ['exper-7.2', 'exper-6.3', 'prob-2.2.14'], refs: ['Bradley et al., Nature 600 (2021) 695'],
          pic: 'Compare a random sample of 400 with 250,000 volunteers whose willingness is barely related to the answer. Set that relation and read the tiny effective size; the larger the survey, the more surely it misses.' },
        { num: '7.6', kind: 'Phenomenon', name: 'Same question, different mode', deps: ['exper-7.1'], refs: ['Groves et al. ch. 5'],
          pic: 'Answer the same items by reading, by listening and to a simulated interviewer. Long lists favour first options on paper and last ones by ear; separate the effect of mode from the kind of people each mode reaches.' },
        { num: '7.7', kind: 'Phenomenon', name: 'The interviewer is part of the instrument', deps: ['exper-7.6', 'exper-6.6'], refs: ['Groves et al. ch. 9', 'O’Muircheartaigh & Campanelli, J. R. Stat. Soc. A 161 (1998) 63'],
          pic: 'Send twenty simulated interviewers to a thousand homes. Small habits of voice and probing, or answers shaped by who is asking, make replies to one interviewer alike; compare few and many interviewers, mix the areas they work in, and separate their effect from that of the neighbourhood.' },
        { num: '7.8', kind: 'Method', name: 'Ask the same people again, or new ones?', deps: ['exper-7.2', 'demo-1.6'], refs: ['Lynn (ed.), Methodology of Longitudinal Surveys (2009)'],
          pic: 'Follow an invented town for ten years with a fresh sample each year or with one panel. The yearly poverty rate can stand still while people move in and out of poverty, which only the panel shows; then let some panel members drop out or learn the questions, and choose when to refresh it.' },
        { num: '7.9', kind: 'Concept', name: 'Why is the answer missing? Three mechanisms', deps: ['exper-7.2', 'causal-3.4'], refs: ['Groves et al. ch. 10'],
          pic: 'Hide incomes by accident, by age or because they are high, and look at what remains. Fill the gaps with the mean or with many plausible guesses, find the case in which even the best method fails, and ask whether the visible data could have warned you.' },
        { num: '7.10', kind: 'Phenomenon', name: 'Polls miss by more than their margin of error', deps: ['exper-7.1', 'stat-8.3'], refs: ['Shirani-Mehr et al., J. Am. Stat. Assoc. 113 (2018) 607'],
          pic: 'Compare many published pre-election polls with the results. Count how often the stated margin holds, split the error into scatter and shared bias, and give the last week’s average an honest margin.' },
        { num: '7.11', kind: 'Paper', name: 'The Problem of Non-Response in Sample Surveys',
          paper: { authors: 'Morris H. Hansen and William N. Hurwitz', year: 1946, title: 'The Problem of Non-Response in Sample Surveys', venue: 'Journal of the American Statistical Association 41 (236): 517–529', doi: '10.1080/01621459.1946.10501894' },
          introduces: [], deps: ['exper-6.6', 'exper-7.2'], refs: [],
          pic: 'Set the price of a posted form and of a visit, and the expected silence; recover the paper’s rule for how many forms to send and what share of the silent to visit.' },
        { num: '7.12', kind: 'Paper', name: 'Inference and Missing Data',
          paper: { authors: 'Donald B. Rubin', year: 1976, title: 'Inference and missing data', venue: 'Biometrika 63 (3): 581–592', doi: '10.1093/biomet/63.3.581' },
          introduces: ['exper-7.9'], deps: ['stat-2.11'], refs: [],
          pic: 'Switch the missing-data process between “may be ignored” and “may not”: compare the likelihood from the seen data alone with the full one, and find the condition that makes them agree.' },
        { num: '7.13', kind: 'Paper', name: 'Statistical Paradises and Paradoxes in Big Data (I)',
          paper: { authors: 'Xiao-Li Meng', year: 2018, title: 'Statistical paradises and paradoxes in big data (I): Law of large populations, big data paradox, and the 2016 US presidential election', venue: 'The Annals of Applied Statistics 12 (2): 685–726', doi: '10.1214/18-AOAS1161SF' },
          introduces: ['exper-7.5'], deps: ['exper-7.2', 'exper-6.7'], refs: [],
          pic: 'Take apart the paper’s identity: error equals data quality times data quantity times problem difficulty. Move each factor and see why more volunteers cannot buy back a correlation of a few thousandths.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Questions and answers',
      summary: String.raw`A question is a small measuring instrument, and small changes in wording can move the reading by many points. This chapter follows what people do when they answer: understand, remember, judge, and choose what to say. It covers scales, recall, sensitive topics and translation, with experiments from several countries, Tanzania among them. The best tool is still to try a question on real people first.`,
      items: [
        { num: '8.1', kind: 'Model', name: 'Four steps to an answer', deps: ['exper-7.1'], refs: ['Groves et al. ch. 7'],
          pic: 'Answer “How often did you see a doctor last year?” and mark where you hesitated. Then change one word at a time so that understanding, remembering, judging or reporting becomes the hard step.' },
        { num: '8.2', kind: 'Phenomenon', name: 'Forbid or not allow? Wording and order', deps: ['exper-8.1', 'exper-4.1', 'behav-3.3'], refs: ['Groves et al. ch. 7', 'Hippler & Schwarz, Public Opin. Q. 50 (1986) 87'],
          pic: 'Answer one of two logically matching versions of ten items, or the same items in another order, and compare with the other half of a simulated panel seeded with published split tests; predict which pairs will differ before the bars appear.' },
        { num: '8.3', kind: 'Method', name: 'Repairing a bad question', deps: ['exper-8.2'], refs: ['Groves et al. ch. 7'],
          pic: 'Work through the queries on expression that Darwin sent abroad in 1867 and some modern forms. Find leading, double and vague questions, rewrite them, and see invented respondents misread the new version.' },
        { num: '8.4', kind: 'Phenomenon', name: 'Response scales teach the respondent', deps: ['exper-8.1', 'exper-2.3'], refs: ['Schwarz et al., Public Opin. Q. 49 (1985) 388'],
          pic: 'Report daily screen time on a scale that starts low or one that starts high; the middle looks “normal” and pulls answers. Change range, number of steps and labels, and compare with logged use in an invented group.' },
        { num: '8.5', kind: 'Method', name: 'Likert scales', deps: ['exper-8.4', 'psych-12.2', 'psych-3.7'], refs: ['Bhattacherjee ch. 6'],
          pic: 'Build an attitude score from ten statements in an open data set. Drop items that do not move with the rest, turn negative ones round, and compare the sum with Thurstone’s slower method of judges.' },
        { num: '8.6', kind: 'Event', name: 'Eight ways to ask Tanzanian homes what they eat', deps: ['exper-8.1', 'exper-4.1', 'epi-6.5', 'psych-9.8'], refs: ['Beegle et al., J. Dev. Econ. 98 (2012) 3'],
          pic: 'Choose diary or recall, a longer or shorter period, a long or a short food list. Old purchases slide into the window and small ones are forgotten. The published experiment gave the forms to households at random; use its results to see how the form alone moves the measured rate of hunger or poverty.' },
        { num: '8.7', kind: 'Method', name: 'Randomised response: honest answers with a coin', deps: ['exper-8.1', 'stat-3.1'], refs: ['Groves et al. ch. 7'],
          pic: 'Spin a private wheel that decides whether you answer the sensitive statement or its opposite. No one can know what your “yes” means, yet the group’s share can be computed; trade privacy against precision.' },
        { num: '8.8', kind: 'Method', name: 'Asking the same thing in another language', deps: ['exper-8.3', 'exper-2.8'], refs: ['Groves et al. ch. 8'],
          pic: 'Compare open World Values Survey or Afrobarometer forms in several languages. Check a translation by team review and by back-translation, and find a sentence that passes the second test and still means something else.' },
        { num: '8.9', kind: 'Method', name: 'Cognitive interviews: thinking aloud', deps: ['exper-8.3'], refs: ['Groves et al. ch. 8'],
          pic: 'Listen to scripted, clearly invented think-aloud interviews. Choose neutral probes, mark each misunderstanding and revise the item; after five interviews compare your list with that of the next five.' },
        { num: '8.10', kind: 'Hypothesis', name: 'Can a language model stand in for people? (contested)', deps: ['exper-8.2', 'exper-7.2'], refs: ['Argyle et al., Polit. Anal. 31 (2023) 337'],
          pic: 'Compare stored model answers with human survey tables for the same item. Averages may look close; examine spread, small groups, question order and events after training, and decide what the machine can be used to test.' },
        { num: '8.11', kind: 'Paper', name: 'A Technique for the Measurement of Attitudes',
          paper: { authors: 'Rensis Likert', year: 1932, title: 'A Technique for the Measurement of Attitudes', venue: 'Archives of Psychology 22 (140): 1–55', url: 'https://archive.org/details/likert-1932' },
          introduces: ['exper-8.5'], deps: ['psych-3.7', 'psych-12.2'], refs: [],
          pic: 'Score the same answers with simple 1–5 steps and with Likert’s normal-curve steps, compare the two totals, and repeat his split-half check on open data.' },
        { num: '8.12', kind: 'Paper', name: 'Randomized Response',
          paper: { authors: 'Stanley L. Warner', year: 1965, title: 'Randomized Response: A Survey Technique for Eliminating Evasive Answer Bias', venue: 'Journal of the American Statistical Association 60 (309): 63–69', doi: '10.1080/01621459.1965.10480775' },
          introduces: ['exper-8.7'], deps: ['exper-8.1', 'stat-3.5'], refs: [],
          pic: 'Rebuild Warner’s comparison: for each share of people who would lie in a direct question, find the spinner setting at which his method gives the smaller total error.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Measuring what cannot be seen',
      summary: String.raw`Skill, trust and anxiety have no ruler. We infer them from many small answers, and must show both that the score is steady and that it means what we claim. This chapter moves from the true-score model to modern item response theory, and ends with fairness between groups. A test is never valid in itself; a use of its scores may be.`,
      items: [
        { num: '9.1', kind: 'Model', name: 'The true-score model', deps: ['psych-12.1', 'exper-3.1'], refs: ['Bhattacherjee ch. 7'],
          pic: 'Give every invented pupil a fixed true score and add luck at each testing. You see only the two observed scores; use their correlation to guess the share of luck, then remove the mask.' },
        { num: '9.2', kind: 'Concept', name: 'Is this gain real? The error of a difference', deps: ['exper-9.1', 'psych-12.15', 'educ-8.4'], refs: ['Bhattacherjee ch. 7'], pic: 'A pupil’s score rises by six points. Combine the errors of both testings, see that the band around a difference is wider than the band around either score, and count the “improvers” in a class where nobody changed.' },
        { num: '9.3', kind: 'Method', name: 'Cronbach’s alpha, and what it does not tell', deps: ['exper-9.1', 'psych-12.2', 'exper-8.5'], refs: ['Cronbach, Psychometrika 16 (1951) 297'],
          pic: 'Raise alpha by adding questions that merely repeat one another, then mix two separate traits in a long scale; alpha stays high in both. Decide which picture of item correlations deserves trust.' },
        { num: '9.4', kind: 'Concept', name: 'Content and criterion validity', deps: ['psych-12.1'], refs: ['Bhattacherjee ch. 7', 'Lawshe, Pers. Psychol. 28 (1975) 563'],
          pic: 'Write a driving test. Ask a panel which items are essential, then check scores against later accidents in invented data; find a test that looks right and predicts little, and one that does the reverse; then allow for the people who failed and never drove.' },
        { num: '9.5', kind: 'Concept', name: 'Construct validity', deps: ['exper-9.4', 'phil-8.9'], refs: ['Bhattacherjee ch. 7', 'SEP: Measurement in Science §7.3'],
          pic: 'Draw the web of links that a measure of loneliness should have, then uncover correlations one by one. When a link fails, decide whether the test, the theory or the study is to blame, and what would tell them apart.' },
        { num: '9.6', kind: 'Method', name: 'The multitrait–multimethod matrix', deps: ['exper-9.5'], refs: ['Bhattacherjee ch. 7'],
          pic: 'Measure two traits by self-report and by a friend’s report. Colour the matrix cells and test Campbell and Fiske’s rules; turn up the shared-method effect until different traits look alike.' },
        { num: '9.7', kind: 'Method', name: 'Factor analysis: how many things are measured?', deps: ['psych-12.4', 'nla-1.10', 'exper-9.6'], refs: ['Bhattacherjee ch. 7'],
          pic: 'Use the open Holzinger–Swineford scores of 301 pupils. Choose the number of factors and rotate the axes; the fit stays the same while the story changes, so test your version on the second school.' },
        { num: '9.8', kind: 'Model', name: 'The Rasch model', deps: ['exper-9.1', 'stat-13.10', 'exper-2.3'], refs: ['SEP: Measurement in Science §7.3'],
          pic: 'Place people and questions on one line so that the gap gives the chance of success. Compare two people with an easy and with a hard set; the difference stays, until a question favours one group and breaks the model.' },
        { num: '9.9', kind: 'Model', name: 'Item response curves and test information', deps: ['exper-9.8', 'stat-4.2', 'psych-1.3'], refs: ['SEP: Measurement in Science §7.3'],
          pic: 'Shape each question’s curve by difficulty, slope and guessing. Add up the information and build a ten-item test that is sharp at a pass mark or even across the whole range.' },
        { num: '9.10', kind: 'Method', name: 'Is the test fair to both groups?', deps: ['exper-9.9', 'exper-8.8', 'epi-7.3'], refs: ['Bhattacherjee ch. 7'], pic: 'Compare people of equal ability from two groups, item by item, and find the planted unfair items. Rewrite a word problem that depends on knowing regattas or snow and see when its gap closes. A gap in total scores is not proof of bias, nor its absence proof of fairness.' },
        { num: '9.11', kind: 'Paper', name: 'Construct Validity in Psychological Tests',
          paper: { authors: 'Lee J. Cronbach and Paul E. Meehl', year: 1955, title: 'Construct validity in psychological tests', venue: 'Psychological Bulletin 52 (4): 281–302', doi: '10.1037/h0040957' },
          introduces: ['exper-9.5'], deps: ['exper-9.4', 'psych-12.1'], refs: [],
          pic: 'Take the authors’ kinds of evidence one at a time (group differences, correlations, change, process) and choose which to buy next for a doubtful test with a small budget.' },
        { num: '9.12', kind: 'Paper', name: 'Validation by the Multitrait–Multimethod Matrix',
          paper: { authors: 'Donald T. Campbell and Donald W. Fiske', year: 1959, title: 'Convergent and discriminant validation by the multitrait-multimethod matrix', venue: 'Psychological Bulletin 56 (2): 81–105', doi: '10.1037/h0046016' },
          introduces: ['exper-9.6'], deps: ['exper-9.11'], refs: [],
          pic: 'Fill the paper’s synthetic matrix from three traits and three methods, apply its four tests in order, and find the smallest change that makes a test fail each one.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Listening, watching and mixing methods',
      summary: String.raw`Some questions need words, not counts: how a rule is really used, or what an illness means to a family. Qualitative work has its own discipline of choosing cases, recording, coding and looking for evidence against yourself. This chapter lets the reader do that work on open texts. It ends where words and numbers meet, and asks who takes part in making the knowledge.`,
      items: [
        { num: '10.1', kind: 'Method', name: 'Choosing people and cases on purpose', deps: ['exper-6.1', 'exper-1.1'], refs: ['Bhattacherjee chs 8, 11'],
          pic: 'Pick six of forty invented clinics to study: typical, extreme, most different or likely to prove you wrong. Reveal what each set of six would teach, and which general claim it cannot carry.' },
        { num: '10.2', kind: 'Method', name: 'The interview: probes, silence and transcripts', deps: ['exper-8.3', 'exper-10.1'], refs: ['Bhattacherjee ch. 12', 'MIT CMS.951'],
          pic: 'Interview a scripted, invented market trader. Open, leading or silent moves unlock different parts of the story; find what your questions planted. Then write down one minute with and without pauses and dialect, and see how readers judge the speaker from each version.' },
        { num: '10.3', kind: 'Method', name: 'From onlooker to member: the observer’s role', deps: ['exper-1.12', 'exper-10.1'], refs: ['Gold, Soc. Forces 36 (1958) 217', 'Bhattacherjee ch. 12'],
          pic: 'Study an invented hospital kitchen from the doorway, as a known visitor, as a helper or in secret. Each role opens other scenes and changes what people do; follow how behaviour settles over the weeks, and decide which role you could defend to the staff afterwards.' },
        { num: '10.4', kind: 'Method', name: 'Coding a text and building a codebook', deps: ['exper-10.2', 'epi-2.9'], refs: ['Bhattacherjee ch. 13'],
          pic: 'Mark passages in life histories that the Federal Writers’ Project wrote down in the United States around 1939 (Library of Congress, free to read; some writers put the speech in their own words). Name, merge and split codes, write a rule for each, and compare with a stored second coder: high agreement can mean little when nearly everything gets the same code.' },
        { num: '10.5', kind: 'Method', name: 'Thematic analysis', deps: ['exper-10.4'], refs: ['Braun & Clarke, Qual. Res. Psychol. 3 (2006) 77'],
          pic: 'Group codes from twelve short open texts into themes on a map. Each theme must gather evidence and face counter-examples; compare two honest maps of the same texts and say what each lets you see.' },
        { num: '10.6', kind: 'Hypothesis', name: 'Saturation: when have you heard enough? (contested)', deps: ['exper-10.5', 'algo-12.6'], refs: ['Guest et al., Field Methods 18 (2006) 59'],
          pic: 'Reveal invented interviews one by one and plot new codes. Change how rare themes are, how mixed the group is and how fine the codes are; the “magic number” of twelve holds in some worlds only.' },
        { num: '10.7', kind: 'Method', name: 'Content analysis: counting meanings', deps: ['exper-10.4', 'exper-6.5'], refs: ['Bhattacherjee ch. 13'],
          pic: 'Sample front pages from open newspaper archives, such as Chronicling America or Trove, and code one topic over a decade. Swap a keyword search for human reading and find the articles that each method misses.' },
        { num: '10.8', kind: 'Method', name: 'Comparing cases with truth tables', deps: ['exper-10.1', 'logic-2.3'], refs: ['Ragin, The Comparative Method (1987)'],
          pic: 'Score nine village water committees as working or not under four yes-or-no conditions, simplify the table, and find two recipes for success. One recoded case can change the recipe; look for it.' },
        { num: '10.9', kind: 'Principle', name: 'Reflexivity and trustworthy accounts', deps: ['exper-10.3', 'exper-9.5'], refs: ['Guba, ECTJ 29 (1981)'],
          pic: 'Two researchers report on the same school from different positions. Use an audit trail, a second source, a negative case and a reply from participants to test each claim, and mark what stays open.' },
        { num: '10.10', kind: 'Method', name: 'Participatory action research', deps: ['exper-10.9'], refs: ['Fals-Borda, Int. Sociol. 2 (1987) 329'],
          pic: 'Plan an invented study of a river with the people who fish there. Fals-Borda described such work with farming communities in Colombia. Decide at each step who sets the question, collects, reads and owns the results; the findings, the trust and the use made of them all change.' },
        { num: '10.11', kind: 'Method', name: 'Mixed methods and the joint display', deps: ['exper-10.5', 'exper-7.1'], refs: ['Greene et al., Educ. Eval. Policy Anal. 11 (1989) 255'],
          pic: 'Place survey bars beside interview quotes for each group. Choose whether words explain numbers, numbers test words or both run together; when they clash, design the next step instead of picking a winner.' },
        { num: '10.12', kind: 'Paper', name: 'The Discovery of Grounded Theory',
          paper: { authors: 'Barney G. Glaser and Anselm L. Strauss', year: 1967, title: 'The Discovery of Grounded Theory: Strategies for Qualitative Research', venue: 'Chicago: Aldine', url: 'https://archive.org/details/discoveryofgroun00glas' },
          introduces: ['exper-10.6'], deps: ['exper-10.4'], refs: [],
          pic: 'Start from invented hospital notes without a hypothesis and, step by step, build categories by comparison; then repeat with a hypothesis given first and list what each route failed to notice.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'People, consent and care for data',
      summary: String.raw`A study is also a relation between people. Its rules were written after serious wrongs, and communities such as the San of southern Africa and the First Nations of Canada have added their own. This chapter asks the reader to decide, with incomplete knowledge, what is fair to participants, to animals and to those whose data live on. It also asks whose behaviour we have mistaken for everyone’s.`,
      items: [
        { num: '11.1', kind: 'Principle', name: 'Informed consent', deps: ['exper-1.12'], refs: ['Bhattacherjee ch. 16', 'Groves et al. ch. 11'],
          pic: 'Edit a long consent form for an invented sleep study. A panel then answers what it is for, what may go wrong and how to leave; shorten and reorder the text until understanding, not only the signature rate, goes up.' },
        { num: '11.2', kind: 'Event', name: 'The syphilis study at Tuskegee, 1932–1972', deps: ['exper-11.1'], refs: ['US CDC, The Untreated Syphilis Study at Tuskegee'],
          pic: 'Follow the dated public record from two sides: what officials knew, and what the several hundred Black men in Alabama and their families were told. No picture of a patient is used. Mark each point where the study should have stopped, and link it to a rule that was written later.' },
        { num: '11.3', kind: 'Principle', name: 'Respect, beneficence and justice: the Belmont Report', deps: ['exper-11.2'], refs: ['National Commission, The Belmont Report (1979)'],
          pic: 'Judge five invented proposals by the three principles. Some respect choice but load the risk on the poor, others protect people by leaving them out; change one design until all three hold.' },
        { num: '11.4', alias: 'ethics-10.4', name: 'Equipoise: when is a coin toss fair?' },
        { num: '11.5', kind: 'Hypothesis', name: 'Placebo groups when a treatment exists (contested)', deps: ['exper-11.4'], refs: ['Lurie & Wolfe, N. Engl. J. Med. 337 (1997) 853'],
          pic: 'Read short dated arguments, from African, Asian and US voices, about the HIV trials of the 1990s that used placebos. Choose a control group, then see what the trial could show, for whom and at what cost.' },
        { num: '11.6', kind: 'Principle', name: 'The three Rs in animal research', deps: ['stat-6.17', 'exper-4.3'], refs: ['Russell & Burch, The Principles of Humane Experimental Technique (1959)'],
          pic: 'Redesign an animal study: replace, reduce, refine. Blocking lowers the number of animals, but too few make the study useless; find the design that uses the fewest and spares the most suffering while it still answers, and mark where a cell culture or a model could answer instead.' },
        { num: '11.7', kind: 'Principle', name: 'Deception and debriefing (contested)', deps: ['exper-11.1', 'exper-1.12', 'psych-11.8'], refs: ['Frank et al., Experimentology §§4.2, 12.1'],
          pic: 'Join a short invented study whose stated aim is not the real one. At the end choose what to be told and when, and whether your data may stay; then redesign the study so that it needs a smaller lie or none, and compare what is lost in evidence with what is gained in trust.' },
        { num: '11.8', kind: 'Principle', name: 'Community codes: the San code and OCAP', deps: ['exper-11.3', 'exper-10.10'], refs: ['San Code of Research Ethics (2017)', 'Carroll et al., Data Sci. J. 19 (2020) 43'], pic: 'Take one invented plan to record plant knowledge through the published San code of research ethics and the First Nations OCAP principles. Note who must be asked, who may refuse, what returns and what must not be recorded, and find a step that one code covers and the other leaves open.' },
        { num: '11.9', kind: 'Method', name: 'Secrets in a table of totals', deps: ['opt-1.7'], refs: ['Cox, J. Am. Stat. Assoc. 75 (1980) 377'], pic: 'A town’s table hides one small cell, but the row and column totals give it back. Play the attacker, who finds the tightest range for every hidden count, and then the statistician, who blanks further cells or rounds; protect everyone while losing as few numbers as possible.' },
        { num: '11.10', kind: 'Method', name: 'The codebook: data that a stranger can use', deps: ['exper-11.9', 'exper-2.3'], refs: ['Wilkinson et al., Sci. Data 3 (2016) 160018'],
          pic: 'You receive a real-looking file with codes 1, 2 and 9 and no notes, and must reuse it. Each missing piece of documentation leads to a wrong table; write the codebook that would have saved you.' },
        { num: '11.11', kind: 'Hypothesis', name: 'Are students in rich countries the whole species?', deps: ['exper-1.10', 'psych-6.12', 'behav-6.9'], refs: ['Henrich et al. (2010)'],
          pic: 'Place the samples of a hundred studies on a world map scaled by people. Then compare published group results for the Müller-Lyer figure and fairness games, and say which findings travel, which do not, and which are simply untested.' },
        { num: '11.12', kind: 'Paper', name: 'The Weirdest People in the World?',
          paper: { authors: 'Joseph Henrich, Steven J. Heine and Ara Norenzayan', year: 2010, title: 'The weirdest people in the world?', venue: 'Behavioral and Brain Sciences 33 (2–3): 61–83', doi: '10.1017/S0140525X0999152X' },
          introduces: ['exper-11.11'], deps: ['psych-6.12', 'behav-6.9'], refs: [],
          pic: 'Move through the paper’s nested contrasts, from industrial and small-scale societies down to students and other Americans, and guess before each reveal whether the studied group is typical or extreme.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Science studies itself',
      summary: String.raw`Do results hold when others try again? Meta-science turns the tools of this collection on research: on laboratories, analysts, referees, journals and rewards. It shows honest people reaching different answers from the same data, and careful laboratories disagreeing over the same mice. The aim is not cynicism but better habits, and each habit can itself be tested.`,
      items: [
        { num: '12.1', kind: 'Definition', name: 'Reproducible, robust, replicable', deps: ['exper-3.1', 'psych-12.11'], refs: ['SEP: Reproducibility of Scientific Results §1'],
          pic: 'Take one finding and change the analyst, the analysis, the data or the setting. Name each kind of repeat, and find a result that is perfectly reproducible and still false.' },
        { num: '12.2', kind: 'Event', name: 'The spreadsheet behind a growth claim (2010–2013)', deps: ['exper-12.1', 'macro-1.2'], refs: ['Herndon et al., Camb. J. Econ. 38 (2014) 257'],
          pic: 'Rebuild the average growth of highly indebted countries from the released data. Put back the five countries that a cell range had cut off, change how years are weighted, and separate the slip from the debatable choices.' },
        { num: '12.3', kind: 'Method', name: 'What counts as a successful replication?', deps: ['exper-12.1', 'stat-7.6', 'stat-6.17'], refs: ['Simonsohn, Psychol. Sci. 26 (2015) 559'],
          pic: 'Judge pairs of original and repeat studies by significance, overlap, pooled estimate and “small telescopes”. The rules disagree on the same pair; design a repeat large enough that they mostly would not.' },
        { num: '12.4', kind: 'Paradox', name: 'The experimenter’s regress', deps: ['exper-12.3', 'exper-1.4', 'phil-8.9'], refs: ['Collins, Sociology 9 (1975) 205', 'SEP: Reproducibility of Scientific Results §3.1'],
          pic: 'A detector sees nothing. Is there no signal, or is the detector bad? You know a good detector only by its seeing the signal. Try to leave the circle with calibration signals, second methods and blind injections.' },
        { num: '12.5', kind: 'Phenomenon', name: 'The standardisation fallacy', deps: ['exper-12.1', 'exper-4.3', 'exper-1.10'], refs: ['Richter et al., Nat. Methods 6 (2009) 257'],
          pic: 'Test one drug on mice in a perfectly uniform laboratory, then in others with different cages, food and hours. Sharp, clashing answers appear; build variety into the first study and see the later ones agree.' },
        { num: '12.6', kind: 'Method', name: 'The multiverse: running every reasonable analysis', deps: ['stat-7.5', 'psych-12.9'], refs: ['Steegen et al., Perspect. Psychol. Sci. 11 (2016) 702'],
          pic: 'Tick all defensible choices for exclusions, groupings and models; hundreds of results appear at once. See which single choice carries the claim, and discuss whether every branch deserves an equal vote.' },
        { num: '12.7', kind: 'Method', name: 'Impossible means: the GRIM test', deps: ['exper-3.3', 'exper-12.1'], refs: ['Brown & Heathers, Soc. Psychol. Personal. Sci. 8 (2017) 363'],
          pic: 'Could the mean of 28 whole-number answers be 3.45? Move the total and see which decimals can occur; check a page of invented results, and separate a flag for a question from proof of fraud.' },
        { num: '12.8', kind: 'Phenomenon', name: 'How much luck is in peer review?', deps: ['exper-3.1', 'epi-2.9'], refs: ['Beygelzimer et al., arXiv:2306.03262'],
          pic: 'Send the same papers to two committees, as NeurIPS did in 2014 and 2021. Set quality, noise and acceptance rate, and reproduce the 23% of clashing decisions; test whether more reviewers, a softer cut or a lottery would help, and whom each would help.' },
        { num: '12.9', kind: 'Method', name: 'Big-team science', deps: ['exper-12.3', 'exper-11.11', 'epi-8.9'], refs: ['Frank et al., Infancy 22 (2017) 421'],
          pic: 'Share one infant study among small laboratories across continents. Pool the results, split real variety from chance, and choose whether the next euro buys more babies, more laboratories or more languages.' },
        { num: '12.10', kind: 'Method', name: 'Where did everybody go? Honest reporting', deps: ['exper-12.1', 'epi-6.2', 'psych-12.14'], refs: ['Schulz et al. (CONSORT 2010), Trials 11 (2010) 32'],
          pic: 'Fill in the flow chart of an invented trial from its messy log: asked, refused, assigned, lost, analysed. Compare the finished article with the plan registered before it began, find the outcome that was quietly swapped, and see how the claim changes when everybody is counted.' },
        { num: '12.11', kind: 'Paper', name: 'The File Drawer Problem and Tolerance for Null Results',
          paper: { authors: 'Robert Rosenthal', year: 1979, title: 'The file drawer problem and tolerance for null results', venue: 'Psychological Bulletin 86 (3): 638–641', doi: '10.1037/0033-2909.86.3.638' },
          introduces: [], deps: ['stat-7.1', 'epi-8.8'], refs: [],
          pic: 'Compute how many unseen null studies would overturn a pooled result, then let the drawer hold negative rather than average-zero studies; the comforting “fail-safe” number shrinks quickly.' },
        { num: '12.12', kind: 'Paper', name: 'The Natural Selection of Bad Science',
          paper: { authors: 'Paul E. Smaldino and Richard McElreath', year: 2016, title: 'The natural selection of bad science', venue: 'Royal Society Open Science 3 (9): 160384', doi: '10.1098/rsos.160384' },
          introduces: [], deps: ['psych-12.7', 'psych-12.8', 'game-6.4'], refs: [],
          pic: 'Run the paper’s population of laboratories: those with more papers found more laboratories. Effort sinks although nobody cheats; reward replication or limit counting, and see which rule reverses the trend.' },
        { num: '12.13', kind: 'Paper', name: 'Many Analysts, One Data Set',
          paper: { authors: 'R. Silberzahn, E. L. Uhlmann, D. P. Martin et al.', year: 2018, title: 'Many Analysts, One Data Set: Making Transparent How Variations in Analytic Choices Affect Results', venue: 'Advances in Methods and Practices in Psychological Science 1 (3): 337–356', doi: '10.1177/2515245917747646' },
          introduces: [], deps: ['stat-7.5', 'stat-13.10'], refs: [],
          pic: 'Redraw the paper’s forest plot of 29 odds ratios. Sort by covariates, model or peer rating of quality, and look for a rule that explains why honest teams differ; the authors found that ratings, expertise and prior belief did not.' },
      ],
    },
  ],
};
