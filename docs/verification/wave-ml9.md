# ML9: Linear predictors

Nine lessons with interactive views, 26 modes: halfspaces, linear programmes, the Perceptron and its bound, regression and logistic regression. Lessons 9.3b and 9.3d of the syllabus are aliases of the finished STAT 12.2 and STAT 13.10. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 150 iris flowers (9.1b, 9.1c, 9.1) | Collected by Edgar Anderson, published by R. A. Fisher 1936; UCI Machine Learning Repository, CC BY 4.0 | The corrected file; lengths as whole numbers |
| 342 penguins (9.1a, 9.3a) | Kristen Gorman and the Palmer Station LTER, package palmerpenguins, CC0 | Two lengths, mass and species; two birds without measurements left out |
| 176 yearly temperatures of the Earth (9.3c) | NOAAGlobalTemp v6.1.0, US National Oceanic and Atmospheric Administration | Moved to the mean of 1981–2010 by us |
| Launches before the Challenger accident (9.3e) | UCI Machine Learning Repository, CC BY 4.0, checked against the table of the Presidential Commission | Pressure left out; flight names and one flight without a known state added |
| Sonar echoes (9.1) | UCI Machine Learning Repository, CC BY 4.0 | Not shipped; only results of our own runs |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Shalev-Shwartz & Ben-David, Understanding Machine Learning (2014), chapter 9, pp. 117-129](https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/copy.html) | 9.1, 9.1a, 9.1b, 9.1c, 9.2, 9.3, 9.3a, 9.3c | All of chapter 9 including exercises (from the copy saved earlier today; the authors' server only returned a 581-byte stub to my requests) | `5ad0c69c922e47e423f6b469e8cfbaf07beae6933185af746b670911a8d163f2` |
| [T. van Erven, Errata relevant to machine learning theory course for UML (10 Nov 2021)](https://homepages.cwi.nl/~wmkoolen/MLT_2025/errata-Shai2book.pdf) | background | Whole document: chapters 2, 6, 7, 26, 28 only; it lists NO erratum for chapter 9 | `bc57524fea443d4296cc6c0d2e2e19d0e996ac337f0387b7d07ea440cf56d9fa` |
| [T. Harks, A Robust Perceptron Cycling Theorem and Applications, arXiv:2609.18342v2 (2026)](https://arxiv.org/pdf/2609.18342) | 9.1c | pp. 1-3 (abstract, statement of the classical Block-Levin theorem, main result); preprint | `d4e4aac3a4715db7d31fc62c6756a7bb74a0d6be6ba084fab183f7b2b8785d50` |
| [M. Mohri & A. Rostamizadeh, Perceptron Mistake Bounds, arXiv:1305.0208](https://arxiv.org/pdf/1305.0208) | 9.1 | pp. 1-4, Lemma 1 and Theorem 1 (Novikoff) with proof | `586512312aa952fafd958e8fea5ba3965ce8aec222cf1af51fb41d339723580b` |
| [M. Olazaran, Historical Sociology of Neural Network Research, PhD thesis, University of Edinburgh, 1991](https://era.ed.ac.uk/bitstreams/dc0fad18-9a98-4b3a-acf1-9610af9592c6/download) | 9.1, 9.1c, 9.3 | Printed pp. 61-64, 71-72, 144-153, 163-165, 168-171 (OCR text); quotes interviews, Rosenblatt 1962 and Minsky-Papert 1969 | `a25d5943aa8b986fb05b2e9c31191cb9747aa5a530284cbb9e02d398fffa9a06` |
| [J. Radon, Mengen konvexer Koerper, die einen gemeinsamen Punkt enthalten, Math. Annalen 83 (1921) 113-115 (whole volume, Goettingen GDZ)](https://gdz.sub.uni-goettingen.de/download/pdf/PPN235181684_0083/PPN235181684_0083.pdf) | 9.3 | Scanned pp. 113-115 (PDF pages 120-122), read by eye | `83b6e73df30c1d2c1f83452951631d74878b4d9e6f7f20a93a0093561acb7b19` |
| [T. M. Cover, Geometrical and Statistical Properties of Systems of Linear Inequalities with Applications in Pattern Recognition, IEEE Trans. …](https://isl.stanford.edu/~cover/papers/paper2.pdf) | 9.2 | First two pages (p. 326 on): definitions, Theorem 1, history remarks | `5b4e859e05be369af9c1936c3e7bfb32e150b47c062a6e6814152ffc9bb7d0ba` |
| [S. Ben-David & H. U. Simon, Efficient Learning of Linear Perceptrons, NIPS 2000](https://papers.neurips.cc/paper_files/paper/2000/file/39027dfad5138c9ca0c474d71db915c3-Paper.pdf) | 9.1a | Abstract and introduction | `aebd9a4fa57334c7f241ec05ac0509780758bb2671b6bef98a75a193edd8e41a` |
| [D. Soudry et al., The Implicit Bias of Gradient Descent on Separable Data, JMLR 19 (2018)](https://www.jmlr.org/papers/volume19/18-188/18-188.pdf) | 9.3 | Abstract, sections 1-2, Lemma 1 proof, Theorem 3 and rate Theorem 5 | `aeed386c47903f48a8d290749768ae64c5e3d3a7050d72de87478700b13ddc0d` |
| [J. S. Cramer, The Origins of Logistic Regression, Tinbergen Institute Discussion Paper 2002-119/4](https://papers.tinbergen.nl/02119.pdf) | 9.3 | pp. 3-12. The PDF text layer is offset by three code points; decoded text in dec.txt, so check quotes against the page image before printing | `51416056bd24890edf3790399126c7aba3e3e4e23a27327a1487efe97b27aca0` |
| [A. M. Legendre, Nouvelles methodes pour la determination des orbites des cometes (1805), appendix](https://archive.org/details/nouvellesmthode00legegoog) | 9.3a | Appendix pp. 72-73 (poor OCR text; the hash is of the OCR text file) | `2afd7dae6c01bf83edda44f7ae41eeceae79ff283d2b6790e8773778b25e45fc` |
| [C. F. Gauss, Theoria motus (1809), English translation by C. H. Davis](https://archive.org/details/theoryofmotionof00gausuoft) | 9.3a | Art. 186, pp. 269-271 (OCR text; hash is of the OCR text file) | `fce5340d6b7bf5f73772a0b1fbe96bdb0b3f5404ac2431d7a002ab0d76c1a32e` |
| [Report of the Presidential Commission on the Space Shuttle Challenger Accident, vol. 1 (1986), scan on NASA NTRS](https://ntrs.nasa.gov/api/citations/19860015255/downloads/19860015255.pdf) | 9.3 | Printed pp. 129-131 (table), 145, 146 (Figures 6 and 7), read by eye from the scan | `6e820b6cf96a6f03f98cc539454ed7686e87f8be9a94bdfdb7ad69f995d5ef00` |
| [NASA History web transcription of the same report, chapter VI](https://www.nasa.gov/history/rogersrep/v1ch6.htm) | background | Figure 2 table and Temperature Effects section; contains transcription errors | `dd6d3198e8ba43f1776f029a59a5865b83ffb35330eb3ac8d41c3fa9357e7210` |
| [NIST StRD linear regression reference dataset Filip (A. Filippelli)](https://www.itl.nist.gov/div898/strd/lls/data/LINKS/DATA/Filip.dat) | 9.3c | Whole file | `403b34689e401d915cb28bd69311d3ca5c3007d88d3b670b00e3203042315072` |
| [palmerpenguins package site and licence](https://allisonhorst.github.io/palmerpenguins/) | 9.3a | Front page (licence section), LICENSE.md, penguins.csv (hash is of the csv) | `f204db2c753b0937caac3cb35258562c14f073e4bbc76be24b4c51ce22767a93` |
| [UCI Machine Learning Repository, Iris (R. A. Fisher)](https://archive.ics.uci.edu/dataset/53/iris) | background | Dataset page licence, iris.names, both data files (hash is of the zip) | `d11fe30213d36434a0879aab7cb00ce3c812eb7ba2495874438abff7b7b762e9` |
| [UCI, Challenger USA Space Shuttle O-Ring (D. Draper)](https://archive.ics.uci.edu/dataset/92/challenger+usa+space+shuttle+o+ring) | 9.3 | names file and both data files, page licence (hash is of the zip) | `efacde5516fd5d9c7ffb84332b34bdcd787f3a4a91b1e42e11fb2dcee05ded2a` |
| [UCI, Connectionist Bench (Sonar, Mines vs. Rocks)](https://archive.ics.uci.edu/dataset/151/connectionist+bench+sonar+mines+vs+rocks) | background | sonar.names (first 60 lines), data, page licence (hash is of the zip) | `088b0b6813fb5ab84736bc2a1e3d6bb886e317520d2f2c04152e2ed65af7a18d` |
| [Cornell Chronicle, Professor's perceptron paved the way for AI - 60 years too soon (Sept 2019)](https://news.cornell.edu/stories/2019/09/professors-perceptron-paved-way-ai-60-years-too-soon) | 9.1c | Main article | `7fab55240b062d7a598dbace7ad74e17f87e1043c00bd891b10a83d577572098` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-ml9*.test.mjs` | 29 tests: the linear programme against 1,500 random cases by brute force, counts of updates and both inequalities of the proof at every update, exact counts of labellings, Radon splits, published fits, intervals for the launches, the data against totals, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs ml/9 --modes --quiet` | 9 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 108 settings: no script error, broken number, overflow or empty picture |
| Share links | 90 links reopened, no difference |
| Looking | All 26 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards after integration | 6,854 tests, 6,854 passed, 0 failed (NT 7, ML 9 and EPI 8 together; run from a clean clone of the integrated commit) |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 0 routes with errors |

## Defects found and repaired

Two reviewers and a source check raised 31 findings, and a look at all pictures raised one group of layout faults for each of the two authors. Other agents reproduced each one before changing anything; all were upheld and repaired. The most serious:

- **9.3:** changing the mode could put two of four points on one spot; the page then stated falsehoods, and a button never finished.
- **9.1:** the caption said that a curve stays above its floor, which is false for runs offered on the page; a claim about all orders rested on 200 of them.
- **9.1b:** “the shortest w lies farthest from the examples” holds only for lines through the origin, and the lesson itself adds a constant.
- **9.3c:** the readout said in bold that rounding had spoiled a fit that was almost exact.
- **9.3e:** shifted dots showed shares that do not exist; “the sign is stable” was said beside a slope that cannot be told from zero; the temperature of the joints is calculated and was given as measured.
- **9.1b and 9.3a:** the people who collected the sonar, iris and penguin data were not all named.

## Limits

Not read in the original, and marked so on the pages: Rosenblatt 1958 and 1962, Novikoff 1962, Block and Levin 1970, Agmon 1954, Minsky and Papert 1969, Verhulst and Berkson. The runs of 30 million updates are repeated by the tests only for their first 10,000 updates, and the run with shuffled order was not checked by a second program. The lesson on the launches shows what the data can carry and does not judge who should have known what.
