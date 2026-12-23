# TOC7: Turing machines

Twelve lessons with interactive views, 33 modes. Lessons 7.13 and 7.14, on papers of Turing and von Neumann, already existed and are unchanged. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 5,417 machines with three states and two symbols (7.3) | mxdys, Coq-BB5 1.0.0, Zenodo 17061968, MIT licence, notice kept | Tables, whether each halts, and when; the first proof of a repetition was added by our own runs |
| Step counts of simulating machines (7.9, 7.10) | Counted by running our own machines | Kept as tables |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Jeff Erickson, Models of Computation (lecture notes; lectures 6, 8, 9 read in part). Licence printed in the notes: CC BY-NC-SA 4.0, NOT CC BY](https://jeffe.cs.illinois.edu/teaching/algorithms/models/all-models.pdf) | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.8, 7.9, 7.10 | Lecture 6 sections 6.1-6.8 (to the start of the encoding), 8.2-8.3 opening, lecture 9 sections 9.1-9.6 opening | `6295b2f39c08e2bfd6165e87610ba4256ddefff2f3172f9d2cc567c995cf0dc7` |
| [A. M. Turing, On Computable Numbers, with an Application to the Entscheidungsproblem, Proc. LMS s2-42, 230-265 (scan on a Univ. of Virginia …](https://www.cs.virginia.edu/~robins/Turing_Paper_1936.pdf) | 7.2, 7.3, 7.6 | parts of sections 2, 5, 6 (opening), 8, 9 (opening), and the footnote on p. 252 of the PDF text layer | `a126650c315e998ba96ea8248a60bde0afe60fec3e810acfc2b6c70d3b0e9f36` |
| [Anil Maheshwari and Michiel Smid, Introduction to Theory of Computation (29 Aug 2024). Free download; no licence text found, so use facts only](https://cglab.ca/~michiel/TheoryOfComputation/TheoryOfComputation.pdf) | 7.5, 7.7 | sections 4.3 (Theorem 4.3.1), 4.4, 5.5 (Theorem 5.5.2) | `8ed1b72576b86207963db7e4eb465c1c8646995256bfd8cfbf57f6e1853d2fb4` |
| [Boaz Barak, Introduction to Theoretical Computer Science, chapter 8 (web version; CC BY-NC-ND 4.0, so no adapted text or figures)](https://introtcs.org/public/lec_07_other_models.html) | 7.10 | RAM machines and NAND-RAM section, Theorem 8.1 | `50edc891c7ed5117006ab5175c4fc8eec306197eb30a1050a765b168d6dad426` |
| [S. Arora and B. Barak, Computational Complexity: A Modern Approach, authors' web draft of 8 Jan 2007](https://theory.cs.princeton.edu/complexity/book.pdf) | 7.5, 7.6 | proof of Claim 1.9, Remark 1.10, exercises 8-10 of ch. 1, appendix 1.A (part) | `da0881782a35bde6a0779a2eb1a8d480f39fbddf70bbb92824d1dc5550a033b2` |
| [Jonathan Katz, Notes on Complexity Theory, Lecture 5: Lower bounds via crossing sequence arguments (2007)](https://www.cs.umd.edu/~jkatz/complexity/f05/lower_bounds.pdf) | 7.5 | all of section 1.1 and part of 1.2 | `28e82637b50c7920456ae8508c77b039dbdc9421568d0a9b455145af0258135a` |
| [S. A. Cook and R. A. Reckhow, Time Bounded Random Access Machines, J. Comput. System Sci. 7 (1973) 354-375, copy on Cook's own page](https://www.cs.toronto.edu/~sacook/homepage/rams.pdf) | 7.10 | pp. 354-362 (OCR text layer), Table I, Theorem 2 | `9b4c7b290070712eee16aa1194f4e7dd3e7318da0e6fe398ca463dfd37829bb9` |
| [Neil Immerman, Nondeterministic Space is Closed Under Complementation, SIAM J. Comput. 17(5) (1988) 935-938, author's copy](https://people.cs.umass.edu/~immerman/pub/space.pdf) | 7.11 | introduction, Theorem 1, Lemmas 1 and 2 | `c4c9cbffb1dd4022d7f0209a78917642f3539d13ecb35ffbe0a70a8c6e65ae85` |
| [Thomas Zeugmann, Complexity and Cryptography, Lecture 8 slides (Hokkaido University)](https://www-alg.ist.hokudai.ac.jp/~thomas/COCRB/cocr_lect08.pdf) | 7.11 | slides on LBA V-VI, Theorem 7, Corollary 3; opening slides | `ce17ee442286ad001a979cd563e8158b595e1d513db30ff1f382ca54b5ed0423` |
| [T. Neary and D. Woods, Four Small Universal Turing Machines, Fundamenta Informaticae 91 (2009), Maynooth University repository (MURAL eprint 12416 …](https://mural.maynoothuniversity.ie/id/eprint/12416/1/Woods_FourSmall_2009.pdf) | 7.9 | sections 1, 2, 3.1-3.3, Tables 1-8 and 12 | `6274cb6828579c234bf9f62b8fecc64dea4bb1ae842b4e2e39b9bfc676114c1b` |
| [T. Neary and D. Woods, The complexity of small universal Turing machines: a survey (arXiv 1110.2230, 10 Oct 2011; arXiv non-exclusive licence)](https://arxiv.org/pdf/1110.2230) | 7.9 | sections 1-4 | `81c5abba9d3f7cb01806884620b69757bd85c5d619a64e5fbb9213bba8011905` |
| [T. Neary and D. Woods, Small weakly universal Turing machines (arXiv 0707.4489)](https://arxiv.org/pdf/0707.4489) | 7.9 | section 3 with Tables 1-3 | `eadb001be4ecb7ae8aba2aaef3bc14dbe9a3c61497e757c996b709edfa687ea0` |
| [The bbchallenge Collaboration (Blanchard et al.), Determination of the fifth Busy Beaver value, arXiv 2509.12337v2, CC BY 4.0](https://arxiv.org/pdf/2509.12337) | 7.3 | abstract, sections 1, 2, start of 4.3, appendix B | `378dd61dcea2920947a39867a1cf7524ea0e5a14a64b14da6fdd287486a9e0e9` |
| [mxdys, Coq-BB5 release v1.0.0, Zenodo record 17061968 (MIT licence): metadata, README and enumeration CSV files](https://zenodo.org/api/records/17061968) | 7.3, 7.7 | licence field, file list, README | `8b5d94f8288efc7cd2fd7821258fc8dcbea1701d06425045812a2186f8a04232` |
| [J. D. Hamkins and T. Nenu, Did Turing prove the undecidability of the halting problem? arXiv 2407.00680v3 (26 Nov 2025)](https://arxiv.org/pdf/2407.00680) | 7.3 | abstract, introduction, section 2, part of section 3 | `8d10069eaecfe7edaee5a1194b6f62126c0b222d54a7e1721f8f3a3653b0f5fb` |
| [Alex Smith, Universality of Wolfram's 2, 3 Turing Machine, Complex Systems 29 (2020) 1-44](https://content.wolfram.com/sites/13/2020/03/29-1-1.pdf) | 7.9 | pp. 1-4 only | `d75c67f7dd4a7a98220c457710c45d75c44e48cfd4629f27ae869e2b2cf5425e` |
| [Foundations of Mathematics list archive (Ghent mirror), Oct-Nov 2007: V. Pratt 012171, A. Smith 012178, H. Zenil 012163, V. Pratt 012143, V. Pratt …](https://fomarchive.ugent.be/2007-October/012171.html) | 7.9 | large parts of the five messages (siblings: /2007-October/012178.html, 012163.html, 012143.html, /2007-November/012253.html) | `f7c199fbe538e8928323f52fe56957352ba03309707be983d9c038884e383575` |
| [Liesbeth De Mol, Turing Machines, Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/entries/turing-machine/) | 7.1, 7.9 | sections 1.2, 2.4.3, part of the section on variants and on the universal machine | `ab533d71b77603d34e64b45959749cf1eee07a9508108e675f0de450467cb725` |
| [L. De Mol, On the boundaries of solvability and unsolvability in tag systems, EPTCS 1 (2009) 56-66, arXiv 0906.3329](https://arxiv.org/pdf/0906.3329) | 7.8 | introduction and definitions 1-3 | `6a3d102c342734687bc3d4b9f502d4078d41e583dd1d673bfe05144c66b01abc` |
| [G. Jaeger and J. Rogers, Formal language theory: refining the Chomsky hierarchy (open copy in PubMed Central)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3367686/) | 7.12 | sections 1-2, notes 3 and 5 | `def0285df30f711f4756d7d64337f80fab93a3dd887705b217bf8620a4403fcb` |
| [N. Chomsky, Three Models for the Description of Language (1956), Chomsky's own site](https://chomsky.info/wp-content/uploads/195609-.pdf) | 7.12 | sections 3.4-3.5, Theorem (27) (OCR text layer) | `a3bfc97156feead2609ee9f0384eef4138f22b97776505d4bc852d882a5e1799` |
| [Queue automaton, Wikipedia (CC BY-SA 4.0), revision of 11 Sept 2026](https://en.wikipedia.org/wiki/Queue_automaton) | 7.8 | whole article; secondary source, used only because no open primary was found | `9fcc2ecf7a4769e9f68eb95f4aa6115e49e39c0d3aeca1ce54a8fd4ea458e9b5` |
| [Wolfram's 2-state 3-symbol Turing machine, Wikipedia (CC BY-SA)](https://en.wikipedia.org/wiki/Wolfram%27s_2-state_3-symbol_Turing_machine) | background | lead and dispute section, secondary | `f826bd6c1a185069093f0d0211febe48d0cee368ad48aa52b0d54ecc1b9d419d` |
| [Ryan Williams, Simulating Time With Square-Root Space, arXiv 2502.17779v1 (25 Feb 2025)](https://arxiv.org/pdf/2502.17779) | 7.5 | abstract and first paragraphs | `283eb964b88175961808cdbc62be69ebdb8ffd398a521b0633693023a9c57f76` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-toc7*.test.mjs` | 39 tests: every machine of the list run again, tables compared with their languages on all short words, step formulas, crossing sequences, the search by addresses, stores against tapes, compiled register programs, grammars searched in full up to a length, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs toc/7 --modes --quiet` | 14 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 144 settings: no script error, broken number, overflow or empty picture |
| Share links | 120 links reopened with the same readout and controls |
| Looking | All 33 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,407 tests: 6,401 passed in the run. The other six, all in `tests/domain-navigation-ui.test.mjs`, did not start, because other programs on the machine kept more than two browsers open; run again alone on a clean copy of the same version, all six passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 272 routes in each theme, no errors |

## Defects found and repaired

Three reviewers and a source checker raised 32 findings, and a look at all pictures raised one group of layout faults for each of the three authors. Other agents reproduced each one before changing anything; all were upheld, at least in part, and repaired. The most serious:

- **7.6:** the stated time bound did not hold for the machine that the text describes; the machine now copies only as much of the word as it needs.
- **7.10:** the caption claimed a growing ratio that is false for one of the two programs, and a small number of runs was used as if it were a proof. The letter n stood for two different things.
- **7.12:** the pumping property was misstated by one letter, and the answer to the main task was on screen before the reader chose.
- **7.1, 7.2, 7.4:** three captions made general statements that the reader could refute with the sliders.
- **7.7:** a readout contradicted itself whenever a run ended exactly at the limit.
- **7.3:** the argument for shifted repeats covered only machines that move right; more than half of those in the list move left.
- **7.11:** the bound on configurations and the counts of states left out the end states without saying so.
- **7.2:** the marks for the state covered the letters on a phone.
- **Credits:** Chomsky, Kuroda, Hennie, Post, Hartmanis and Stearns are now credited with what exactly they did, as far as the texts read here say so, and marked as unread where they were.

## Limits

That 92 machines of 7.3 never halt rests on the published computer-checked proof, not on our runs. The open question about deterministic and nondeterministic linear space is stated after the introduction of a preprint that itself claims to settle it; that claim was not checked. The equivalence of a queue machine rests on an encyclopedia article and our own tested machine. Post 1936, 1944 and 1947, Rado 1962, Lin 1963, Brady 1983, Hennie 1965, Hennie and Stearns 1966 and Kuroda 1964 were not read in the original.
