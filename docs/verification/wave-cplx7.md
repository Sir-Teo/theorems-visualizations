# CPLX7: Counting complexity

Eleven lessons with interactive views, 32 modes: counting against deciding, the class #P, the permanent, permanent against determinant, matchings of planar graphs, isolating one solution, parity, quantifiers and counting, estimates by hashing, a random walk on matchings, and matrices that check themselves. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Running times of permanents on one computer node (7.4) | Wu and others 2016 (Tianhe-2) | Printed times, cited |
| The clause gadget (7.3) | Ben-Dor and Halevi 1993 | One printed 7 by 7 matrix, cited; every pattern recomputed |
| Claims of 2026 on circuits and determinants (7.4) | The preprints and announcements named on the page | Date, authors and status only; not checked by us, and no verdict |
| Everything else: counts, exact chances, simulated runs | Our own calculations with stated seeds | Computed on the page or tabulated |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Arora & Barak, Computational Complexity: A Modern Approach, web draft of 8 Jan 2007, ch. 9 'Complexity of counting' (book pp. 171-186, PDF page = …](https://theory.cs.princeton.edu/complexity/book.pdf) | 7.1, 7.2, 7.3, 7.6, 7.7, 7.8, 7.9 | Chapter 9 in full, incl. page images of the gadgets and of the mod step. It is a DRAFT with errors listed in traps | `da0881782a35bde6a0779a2eb1a8d480f39fbddf70bbb92824d1dc5550a033b2` |
| [Ben-Dor & Halevi, Zero-One Permanent is #P-Complete, A Simpler Proof (author copy, version of 22 Feb 1995)](https://people.csail.mit.edu/shaih/pubs/01perm.pdf) | 7.3, 7.7, 7.8 | Main text and appendix; matrix read from page image because the text layer drops minus signs and superscripts | `a76f870fbd922c77d04cd7f3f81ced33c71d24ffd3fea95b2e4c5f63ca7ab8a0` |
| [Dell, Husfeldt, Marx, Taslaman, Wahlen, Exponential Time Complexity of the Permanent and the Tutte Polynomial, arXiv 1206.1775](https://arxiv.org/abs/1206.1775) | 7.1, 7.3 | Introduction (Thms 1.2, 1.3) and section 3, pp. 10-12, Fig. 2 | `110596784609ffd317c4557588397dc9e8d069fbc14ebc519c82451edd860f1c` |
| [Aaronson, A Linear-Optical Proof that the Permanent is #P-Hard, arXiv 1109.1674](https://arxiv.org/abs/1109.1674) | 7.3 | Introduction only | `62e370552700abd5b16238194a0074e8909f7820ebacab36f5726d70c1255126` |
| [Jerrum, Counting, Sampling and Integrating, ch. 1 (Two good counting algorithms)](https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter1.pdf) | 7.5 | Section 1.2 (Kasteleyn) | `59a90ab6aeed58f80f2f2f7384940d39a8e2e2ec9254d4915be0ac11a91defd6` |
| [Jerrum, Counting, Sampling and Integrating, ch. 2 (#P-completeness)](https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter2.pdf) | 7.1, 7.2, 7.11 | Full chapter | `550cb609b44a2b3ff5e0adffc35776a792defee78418ebcfd143b308b59efc99` |
| [Jerrum, Counting, Sampling and Integrating, ch. 5 (matchings, canonical paths, permanent)](https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter5.pdf) | 7.10 | Matching chain and permanent parts | `cdef85492f7a61cd579b6ce5740c1590ca6d506cbe3499c1f054ee68a94c1a2c` |
| [Bjorklund, Below All Subsets for Permutational Counting Problems, arXiv 1211.0391](https://arxiv.org/abs/1211.0391) | 7.4 | Pages 1-2 | `9772c1e647449e2ac4d59e5359a3f4cf4707e28667dcd6f6d89e53eb0672757e` |
| [Alper, Bogart, Velasco, The determinantal complexity of a hypersurface, arXiv 1505.02205](https://arxiv.org/abs/1505.02205) | 7.4 | Introduction | `e6915a9f6ab7860fd17ea446c23889f22a3e905b718c4b7723ece1e7d772d1ef` |
| [Yabe, Bi-polynomial rank and determinantal complexity, arXiv 1504.00151](https://arxiv.org/abs/1504.00151) | 7.4 | Abstract and introduction | `1536ca49766460258286f66a0d27b028f9a823f20a247ab92614f7fc34cd7b67` |
| [Huettenhain & Ikenmeyer, Binary determinantal complexity, arXiv 1410.8202](https://arxiv.org/abs/1410.8202) | 7.4 | Introduction, eq. (1.2) | `9273f447251ca187b6073fc54d0e6c79d9f97884bf873a41bfaca7374dfca40a` |
| [Wu et al., A Benchmark Test of Boson Sampling on Tianhe-2 Supercomputer, arXiv 1606.05836](https://arxiv.org/abs/1606.05836) | 7.4 | Speed section, precision part, eqs S1-S2, Tables I, SVII, SVIII | `241ad43a81ce51445c7c8a772468a76fa3e859d17b5519140bb781fd76988abf` |
| [Lundow & Markstrom, Efficient computation of permanents, with applications to Boson sampling and random matrices, arXiv 1904.06229v2](https://arxiv.org/abs/1904.06229) | 7.4 | Abstract, introduction, running-time section | `d5ddcc5a2a4aaa1972c68daa6341fa6dcdfb92d1da928b471115635bc069366d` |
| [Robertson, Seymour, Thomas, Permanents, Pfaffian orientations, and even directed circuits, Annals of Math. 150 (1999) 929-975, arXiv math/9911268](https://arxiv.org/abs/math/9911268) | 7.5 | Introduction and statements 1.2, 1.3, 6.1, 6.3 | `84a0f7c88dbc44a2e71cbe036a90b87b1bfd516bb6eb8730b18172df1e89e9b9` |
| [Kenyon, Lectures on dimers, arXiv 0910.3129](https://arxiv.org/abs/0910.3129) | 7.5 | Introduction and parts of section 3 | `59958a8a363b2c061f8235080989f9ce278291ee9ead39faac8eba23708e11a4` |
| [OEIS A004003, number of domino tilings of a 2n X 2n square (entry page and text values; end-user licence)](https://oeis.org/A004003) | 7.5 | Entry references and values; licence page | `31334d307fc3a65840d17978bef2a1b042dbcb618dc1a19ef25f0317ad5a1392` |
| [Mulmuley, Vazirani, Vazirani, Matching is as easy as matrix inversion, STOC 1987](https://people.eecs.berkeley.edu/~vazirani/pubs/matching.pdf) | 7.6 | Lemma 1 and the p. 351 application (OCR scan) | `56bf135c26cd19229c8140c46188bc815e215d852f2e7278f86f84bb6dc14089` |
| [Fortnow, A Simple Proof of Toda's Theorem, Theory of Computing 5 (2009) 135-140 (CC BY)](https://theoryofcomputing.org/articles/v005a007/v005a007.pdf) | 7.8 | Full | `0dfee2c1f5dc1b1e91c009ac099098b85b37914c88686a6098ffc1689473a432` |
| [Chakraborty, Meel, Vardi, A Scalable Approximate Model Counter (CP 2013), arXiv 1306.5726](https://arxiv.org/abs/1306.5726) | 7.9 | Introduction, algorithm, Theorems 2-3 | `fe65a61cf43f96860abacf47ca8e57fa82d9649654ac705262d70a7404e62233` |
| [Chakraborty, Meel, Vardi, Algorithmic Improvements in Approximate Counting for Probabilistic Inference: From Linear to Logarithmic SAT Calls, IJCAI …](https://www.ijcai.org/Proceedings/16/Papers/503.pdf) | 7.9 | Preliminaries, related work, Algorithms 1-3, Lemma 3, Theorems 4-5 | `7fbeeac898b2fadc296ac2d578b2da0e6cb26ef01cde43c57e98b402d1dec0b1` |
| [ApproxMC README (MIT licence)](https://raw.githubusercontent.com/meelgroup/approxmc/master/README.md) | 7.9 | Full | `3c1bc4824492048d9e6f66bd36e54581fdfe2eaaf93c4c03b9e6c86fe601b113` |
| [Jerrum & Sinclair, Approximating the permanent, SIAM J. Comput. 18 (1989) 1149-1178 (author copy)](https://people.eecs.berkeley.edu/~sinclair/perm.pdf) | 7.10 | Abstract, introduction, section 3 statements, section 4 corollaries | `607ee31f4dbea8dd7cc3f59ca27915252334671268c6b4251069a23cd8ada3e9` |
| [Newman & Vardi, FPRAS Approximation of the Matrix Permanent in Practice, arXiv 2012.03367](https://arxiv.org/abs/2012.03367) | 7.1, 7.10 | Background, algorithm description, results tables 4, 22, 25 | `d06f825b3dd10da3b77f1fb74d1d10b4c18dfcb316e2e6668b224278233a4fba` |
| [Gemmell & Sudan, Highly resilient correctors for polynomials (1992, author copy)](http://people.csail.mit.edu/madhu/papers/1992/gemmell.pdf) | 7.11 | Full, incl. Appendix A (Berlekamp-Welch) | `c1f0816aebe23f6c11ce75df12490e26b82290946a72c67923635867f54905b9` |
| [Cai, Pavan, Sivakumar, On the hardness of permanent (STACS 1999, author copy)](https://pages.cs.wisc.edu/~jyc/papers/permanent.pdf) | 7.11 | Pages 1-3 as images (text layer is garbled), Theorem 1 and start of proof | `2b2d01e181a446a1931751722974886ae765d421e204c49848cdad16e4d1c78a` |
| [US Patent 4,633,470, Error correction for algebraic block codes (Welch, Berlekamp), filed 27 Sep 1983, issued 30 Dec 1986](https://patents.google.com/patent/US4633470A/en) | 7.11 | Bibliographic data and abstract | `00de572b94039208e2040495783cdb8b8f1265d8fab9f581d091844cf4ba78c4` |
| [Wikipedia, Computing the permanent (secondary; used only for the plus/minus-one formula and its credits)](https://en.wikipedia.org/wiki/Computing_the_permanent) | 7.4 | Section on the Balasubramanian-Bax-Franklin-Glynn formula | `60e6948f49e406f9c5767960d1a63d5da01b8f73335febe72cde9d911e830c73` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-cplx7*.test.mjs` | 41 tests: exact counts against brute force, clause splits, all patterns of the gadget, determinants and permanents, signs of all matchings, all 512 sign patterns of one graph, exact survival chances, amplification, quantifier errors, hash estimates, the limit law of the walk, decoding with errors, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs cplx/7 --modes --quiet` | 11 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 132 settings: no script error, broken number, overflow or empty picture |
| Share links | 110 links made in one page and opened in another: every readout and shown value the same; in 3 cases the stored position of a slider differed before rounding to the same step |
| Looking | All 32 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Three reviewers and a source check raised 28 findings, and a look at all pictures raised one group of layout faults for each of the three authors. Other agents reproduced each one before changing anything; all 31 were upheld and repaired. The most serious:

- **7.4:** two stronger claimed bounds, named in a paper the page itself cites, were left out, and the page did not say that the claims on circuits bear on the same question. The loss of all digits in one published program was given as a property of the method; our own version of the method does not show it.
- **7.6:** the page said that a set of constraints fails to treat solutions alike in cases where it does not fail, and gave a wrong reason where it does.
- **7.7:** after 400 changes each further press also undid the oldest one, so the parity stopped turning, against the text.
- **7.8:** a fact about a polynomial was called an accident.
- **7.9:** a rule the page calls a failure looked good for one kind of set because of a hidden limit on the number of tests.
- **7.10:** estimates outside the chart were drawn at its edge without a word, in the column of runs without an estimate.
- **7.1, 7.2 and 7.11:** captions, followed in order, led to states in which the next sentence was false.

## Limits

Pictures and small runs illustrate the theorems; they prove nothing about large inputs. Timing pictures show methods, not lower bounds. Words such as “hard” rest on assumptions that nobody has proved, and the pages say which. Several originals were not read; the pages name the text used instead. Two later chapters on the theory of computation are not written yet, so the lessons explain what they need themselves.
