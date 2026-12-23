# ML8: The runtime of learning

Eight lessons with interactive views, 24 modes, on when learning is fast, when finding the best rule is hard, and what a hardness proof does and does not say. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 101 animals with their features (8.1b) | Zoo, R. S. Forsyth 1990, UCI Machine Learning Repository, CC BY 4.0 | All rows; three names changed and the count of legs dropped, stated on the page |
| 80 heart scans, 22 yes/no features each (8.1c) | SPECT Heart, Kurgan, Cios and Goodenday, UCI Machine Learning Repository, CC BY 4.0 | The training file; it names nobody |
| Examples, graphs, number tests and the small RSA key | Made or computed on the page | Computed; the key is the small example printed by Kearns and Valiant |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Shalev-Shwartz & Ben-David, Understanding Machine Learning (authors' free PDF), ch. 8 'The Runtime of Learning', printed pp. 100-113](https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf) | 8.1, 8.1a, 8.1b, 8.1c, 8.2 | Read all of ch. 8, including the exercises, Definition 8.2 and the reference-list entries. Today the huji server returned an HTML 'Something went wrong' page … | `5ad0c69c922e47e423f6b469e8cfbaf07beae6933185af746b670911a8d163f2` |
| [Tim van Erven, Errata relevant to Machine Learning Theory course for UML (10 Nov 2021)](https://homepages.cwi.nl/~wmkoolen/MLT_2025/errata-Shai2book.pdf) | background | all 2 pages | `bc57524fea443d4296cc6c0d2e2e19d0e996ac337f0387b7d07ea440cf56d9fa` |
| [Ben-David, Eiron, Long, On the difficulty of approximately maximizing agreements (COLT 2000 version; journal JCSS 66(3) 2003)](https://www.learningtheory.org/colt2000/papers/BenDavidEironLong.pdf) | 8.1c | abstract, §1-3 (Theorems 3-8), §6 Corollaries 26-33, §7 | `8dbbaea0267ea94644bc8c368bf863eafbb4474e7de4f12b9bee8e734eb33697` |
| [Angluin & Laird, Learning from noisy examples, Machine Learning 2 (1988) 343-370 (Springer open PDF)](https://link.springer.com/content/pdf/10.1007/BF00116829.pdf) | 8.1c | pp. 356-358 (Theorem 4 and its proof; start of §3) | `b790858a92494b8557d6b1c95e30f3d96ae5abe6ff956e47201a214ad7bd2fe3` |
| [Kearns, Schapire, Sellie, Toward efficient agnostic learning, Machine Learning 17 (1994) (author's page)](https://www.cis.upenn.edu/~mkearns/papers/agnostic.pdf) | 8.1c | §3.2 Theorem 2 with proof outline, §3.3 Theorem 3 (journal pp. 282-285) | `b96b6ebd504893d5dab09bbbc405087b8a8dd67dc3f005ec74baa79c3e93ca8f` |
| [Feldman, Guruswami, Raghavendra, Wu, Agnostic learning of monomials by halfspaces is hard (arXiv 1012.0729; FOCS 2009)](https://arxiv.org/pdf/1012.0729) | 8.1c | abstract and §1, including Theorem 1.1 and the related-work paragraphs (pp. 1-4) | `185b8edcff60591344456c2cf776347a8879de6f643f2921bd780aad9895dd1c` |
| [Guruswami & Raghavendra, Hardness of learning halfspaces with noise (author's full version)](https://www.cs.cmu.edu/~venkatg/pubs/papers/halfspace_Full.pdf) | 8.1c | abstract and first page | `0617f371c13c6a8d146e1c9ea667bdf7928fa5f32db235a8ea867963023ebc07` |
| [Kearns & Valiant, Cryptographic limitations on learning Boolean formulae and finite automata (JACM 1994; author's page)](https://www.cis.upenn.edu/~mkearns/papers/crypto.pdf) | 8.1 | abstract; §1; RSA definition and Theorem 1 (PDF pp. 16-17); §5.1 (pp. 19-21); §6-7 summary and trapdoor definition (pp. 28-30) | `7a902c7dc8daee4e012b85d5923d9553db44c6f3f74cbbef4f443c63482f6a33` |
| [Rivest, Shamir, Adleman, A method for obtaining digital signatures and public-key cryptosystems (1978; Rivest's page)](https://people.csail.mit.edu/rivest/Rsapaper.pdf) | 8.1 | §VIII worked example (PDF pp. 10-11) | `f7b1f78d9a7cbeb85e32b8c563a6db60771a5cc4bdc55580645f7cb778a4966b` |
| [Kearns, Li, Pitt, Valiant, Recent results on Boolean concept learning (author's page)](https://www.cis.upenn.edu/~mkearns/papers/klpv-ml.pdf) | 8.1, 8.1b | pp. 5-7 and 12-14 (Theorems 11-13; §5 Theorem 16 and Corollary 17) | `233a596c4fc3fa42840a7cb31d19d935f28d62a6010822012043a86a5c0392e8` |
| [Kearns, The Computational Complexity of Machine Learning (PhD thesis, author's page)](https://www.cis.upenn.edu/~mkearns/papers/thesis.pdf) | background | PDF pp. 35-37 (summary of Pitt and Valiant) | `a5c5b1ec15d85c9775e37d8431617f8c4b04f9fb6c1abf6cca046aca51e96dd7` |
| [V. Sharan (scribe J. Wen), CSCI699 Lecture 9: Intractability of learning 3-DNF (USC, Fall 2021)](https://vatsalsharan.github.io/lecture_notes/lec9_final.pdf) | 8.1 | all 5 pages | `0935c1f816bd7514dcd6e9f46271848d9cb7d9a37dac681c953e23ea5eef42de` |
| [M. Kearns, CIS 625 handwritten slides 'PAC learning' (author's page)](https://www.cis.upenn.edu/~mkearns/teaching/CIS625/CIS625PACClean.pdf) | background | slides 15-29. The OCR text is poor, so only coarse claims were taken from it. | `3d7d9f11e09f6addc785460d8f66a1e8c7ebbc1c94d7047f55ad9ce2dbf12f65` |
| [Arora & Barak, Computational Complexity: A Modern Approach, web draft 2007 (authors' page)](https://theory.cs.princeton.edu/complexity/book.pdf) | 8.2 | §7.3 (Definition 7.6, Theorem 7.8); §7.4.1 (Theorem 7.12); §7.5 expander error reduction; chapter notes (printed pp. 7.6-7.9) | `da0881782a35bde6a0779a2eb1a8d480f39fbddf70bbb92824d1dc5550a033b2` |
| [K. Conrad, The Miller-Rabin test (expository notes)](https://kconrad.math.uconn.edu/blurbs/ugradnumthy/millerrabin.pdf) | 8.2 | §1-2 (Definition 2.3, Example 2.5, Theorem 2.9, history paragraph); §5 footnote 7 | `87ba7f9ffcee104790e7081249f859427035931557ed2d08de827ab54f7813e8` |
| [Agrawal, Kayal, Saxena, PRIMES is in P (authors' page)](https://www.cse.iitk.ac.in/users/manindra/algebra/primality_v6.pdf) | background | introduction | `c927a39944d3fb95f1a5e4f06eb652b0f5ba260ecc98cb380a6c96cc046104eb` |
| [Daniely, Linial, Shalev-Shwartz, From average case complexity to improper learning complexity (arXiv 1311.2272, STOC 2014)](https://arxiv.org/pdf/1311.2272) | 8.1 | abstract and §1, pp. 1-2 | `cda087d7ed75cff33b0a74eddc5885644c8f50faeb1ad271d395f2157a9cbc1b` |
| [Daniely & Shalev-Shwartz, Complexity theoretic limitations on learning DNF's (arXiv 1404.3378, COLT 2016)](https://arxiv.org/pdf/1404.3378) | 8.1c | abstract, §1, start of §1.1 | `880556f7af8b9ca90974475522d4a938e6238cc2dbb140724ae2ef7dbabb69b7` |
| [Daniely, Complexity theoretic limitations on learning halfspaces (arXiv 1505.05800, STOC 2016)](https://arxiv.org/pdf/1505.05800) | 8.1 | abstract, §1, §1.1 | `2909eda57fbc89a8861f956e9e316d428714d0becba857a1eecb5d70a6f6a210` |
| [Daniely, Linial, Shalev-Shwartz, More data speeds up training time in learning halfspaces over sparse vectors (arXiv 1311.2271, NeurIPS 2013)](https://arxiv.org/pdf/1311.2271) | 8.1 | abstract, §1 | `681a6b75a64a9b7efb4213ac8ef1d4b2254d3ef060f9f4da4c23e764e9eef6be` |
| [Blum, Kalai, Wasserman, Noise-tolerant learning, the parity problem, and the statistical query model (arXiv cs/0010022; JACM 2003)](https://arxiv.org/pdf/cs/0010022) | 8.1 | abstract, §1, §2.2 Theorem 1, §3 Theorem 2, §3.3 | `81a14355f97042d9f81530bf48cd3442c6945d80617332ee7f44d59dca1a345d` |
| [Kearns, Efficient noise-tolerant learning from statistical queries (JACM 1998; author's page)](https://www.cis.upenn.edu/~mkearns/papers/sq-journal.pdf) | 8.1 | §1 (PDF pp. 1-3); opening of §7 (PDF pp. 17-18) | `e4ad0a33ce20e263ad1b61d840b314fe95fe612a775486bcc52d9fdecc0de599` |
| [Applebaum, Barak, Xiao, On basing lower-bounds for learning on worst-case assumptions (FOCS 2008; copy on Applebaum's TAU site)](https://www.bennyapplebaum.sites.tau.ac.il/_files/ugd/f706bf_a4373a3662a546d1bbb2ea611b470fec.pdf) | 8.1 | abstract, start of §1 | `6bb9cf4b024924a497fb720f65204f09ece7eea8383aca1bc0933ee8ca9af169` |
| [Blanc, Koch, Strassle, Tan, Computational-statistical tradeoffs from NP-hardness (arXiv 2507.13222, 2025 preprint)](https://arxiv.org/pdf/2507.13222) | 8.1 | abstract, §1 pp. 1-3 | `b53bd9a693595953864d29b78d7b3347b378642d9a29bb7084583ad4755ca19a` |
| [Tiegel, Hardness of agnostically learning halfspaces from worst-case lattice problems (COLT 2023, PMLR 195)](https://proceedings.mlr.press/v195/tiegel23a/tiegel23a.pdf) | 8.1 | abstract | `37044d67a85074f9a1d73bfc275c15945db94d73c051c5de26dd4275cf0acb7e` |
| [UCI ML Repository, Zoo (R. Forsyth 1990), DOI 10.24432/C5R59V, CC BY 4.0](https://archive.ics.uci.edu/static/public/111/zoo.zip) | background | zoo.names and all 101 rows (zoo.data sha256 cddc71c26ab9bc82795b8f4ff114cade41885d92720c6af29ffb69bcf73f0315). Licence read on … | `d49013253628277182bb172f5ab1bf3befad090b54bbb7e52733c9c9534e240a` |
| [UCI ML Repository, SPECT Heart (Kurgan, Cios 2001), DOI 10.24432/C5P304, CC BY 4.0](https://archive.ics.uci.edu/static/public/95/spect+heart.zip) | background | SPECT.names only; the files are saved but were not analysed. Licence read on https://archive.ics.uci.edu/dataset/95/spect+heart. | `0df4ab4903ce89626df28e9f8436d84399a68bc45d6d16a4c1f0dd53028449fa` |
| [DIMACS colouring instance myciel3.col (M. Trick, CMU colouring page)](https://mat.tepper.cmu.edu/COLOR/instances/myciel3.col) | background | whole file (11 vertices, 20 edges). No licence statement. | `45aa999c3142028995869f383e0c1936fb133bdf3b1589ad5633289a3228b2e4` |
| [Cambridge UP front matter of UML (table of contents)](https://assets.cambridge.org/97811070/57135/frontmatter/9781107057135_frontmatter.pdf) | background | ch. 8 contents (pp. 73-83 of the printed book; the free PDF's page numbers differ) | `ef6f743f39f574f7884b910ff9bfbd1e3c474371ec33c6fa7c22d90eb945525e` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-ml8*.test.mjs` | 25 tests: operation counts, the tightest box and conjunction against search over all rules, the data against totals of the original files, shares of witnesses of the Miller–Rabin test against a direct count, the translation between 3-colourings and formulas in both directions, the lifted learner, sample bounds, the small RSA key, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs ml/8 --modes --quiet` | 8 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 96 settings: no script error, broken number, overflow or empty picture |
| Share links | 80 links reopened, no difference |
| Looking | All 24 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,689 of 6,702 tests passed in the first run (6 chapters together: SIG 7, REL 7, MACRO 7, ML 8, STOCH 7, SOLID 7). The other 13, in `journeys-ui` and `notebooks-ui`, stopped before testing anything because two other browsers were open; run again alone in a clean clone of the same commit, all 13 passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 0 routes with errors |

## Defects found and repaired

Two reviewers and a source check raised 29 findings, and a look at all pictures raised one group of layout faults for each of the two authors. Other agents reproduced each one before changing anything; all were upheld and repaired. The most serious:

- **8.1:** two sentences called the tasks of the definition hard, but the proof covers only learners whose answer must lie in the class.
- **8.1c:** a sentence said that the one-pass rule after a wrong label “no longer minimises anything”, against the page’s own readout.
- **8.1d:** the text said that the theorem would fail if colouring had a fast random algorithm; the theorem is conditional and would still hold.
- **8.1e:** a bound was called larger where it is smaller at every setting.
- **8.1f:** a band for guessing by chance was drawn wrongly for some learners, because the test points were what a balanced set left over.
- **8.2:** “100.0%” was printed for numbers that do have false witnesses; the caption said that more runs make a majority vote worse, but the next step makes it better.
- **8.1c:** one of the three creators of the heart data was not credited.

## Limits

Valiant 1984, Pitt and Valiant 1988, Gill 1977, Rabin 1980 and Kearns and Li 1993 were not read in the original; the pages say so. All hardness results rest on assumptions that nobody has proved, and the pages name them. The views count operations and do not measure time.
