# ML10: Boosting

Eight lessons with interactive views, 23 modes: weak learning, a class that is weak and not strong, the fast search for the best stump, AdaBoost, its training bound and the dispute on margins, votes of stumps on a line, how fast votes can fit patterns, and a small face detector on drawings. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 1,372 banknote pictures, four numbers each (10.1b, 10.1c, 10.2) | UCI, Banknote Authentication, Volker Lohweg, DOI 10.24432/C55P57, CC BY 4.0 | One shipped copy; all rows equal the original file |
| Comparisons of two ways to boost (10.2) | Breiman 1997 report; Reyzin and Schapire 2006 | Values printed in the papers' tables, cited |
| Detection rates of 2001 (10.3a) | Viola and Jones 2001 | Printed table, cited |
| Faces and scenes (10.3a) | Our own drawings; a detector we trained on them | No photograph and no person |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Shalev-Shwartz and Ben-David, Understanding Machine Learning (2014), authors' PDF, chapter 10](https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf) | 10.1, 10.1a, 10.1b, 10.1c, 10.2, 10.2a, 10.3 | PDF pp.130-143 (whole chapter 10 with exercises). The PDF says its page numbers differ from the printed book but section numbers are the same. 'Personal use … | `5ad0c69c922e47e423f6b469e8cfbaf07beae6933185af746b670911a8d163f2` |
| [Schapire, The Strength of Weak Learnability, Machine Learning 5 (1990) 197-227, author's copy](http://www.schapire.net/papers/strengthofweak.pdf) | 10.1 | pp.197-203 (OCR text) | `b432dfc986cfeb3b157ce35102a9c8ac9bbd15bc7b0666e0e103e76d3146babd` |
| [Kearns and Valiant, Cryptographic Limitations on Learning Boolean Formulae and Finite Automata, author's manuscript of the 1994 journal version](https://www.cis.upenn.edu/~mkearns/papers/crypto.pdf) | 10.1 | abstract, introduction, weak-learnability definition (PDF p.10) | `7a902c7dc8daee4e012b85d5923d9553db44c6f3f74cbbef4f443c63482f6a33` |
| [Kearns, Thoughts on Hypothesis Boosting, machine learning class project, December 1988](https://www.cis.upenn.edu/~mkearns/papers/boostnote.pdf) | 10.1 | title, author and date only, worked out from a garbled text layer; content not read | `3b5f1ab84440b6c42a5fc9f8a64a9f60fda958063a8b0a2e62d04f1f7a64d6f1` |
| [Freund and Schapire, A decision-theoretic generalization of on-line learning and an application to boosting, authors' version dated 19 December 1996 …](http://www.schapire.net/papers/FreundSc95.pdf) | 10.1c, 10.2, 10.3 | abstract, introduction, section 4 (PDF pp.11-18): Figure 2, Theorems 6 and 8, footnotes | `6bcbba23d15a3f082e6b701bc23d14807af788edeb96dbd5a11c6caa8c125c84` |
| [Freund and Schapire, game theory, on-line prediction and boosting paper (1996), authors' copy](http://www.schapire.net/papers/FreundSc96b.pdf) | 10.1 | sections 4.1-4.2 (PDF pp.5-6) | `4d122273919d722eda5443acb20b3b902cb0ebaae1e6c31f9d459b183bb2a65a` |
| [Schapire, Freund, Bartlett and Lee, Boosting the Margin, Annals of Statistics 26(5) 1651-1686 (1998), authors' copy](http://www.schapire.net/papers/SchapireFrBaLe98.pdf) | 10.2, 10.3 | abstract, PDF pp.1-2, 8-9, statement of Theorem 5 (p.12) | `da0f8e5f52394255758659dc7317ec9de1d3d81bd83b2c24bce97d3759c2d0c3` |
| [Breiman, Prediction Games and Arcing Algorithms, Technical Report 504, 1997, revised 1998](https://www.stat.berkeley.edu/~breiman/games.pdf) | 10.2 | abstract, introduction, section 7 with Table 1 (pp.16-17) | `54e8e095baf36742fc06f0b9550647583a5671a3641f31ff3d2f9843b215fd1f` |
| [Reyzin and Schapire, How Boosting the Margin Can Also Boost Classifier Complexity, ICML 2006](http://www.schapire.net/papers/boost_complexity.pdf) | 10.2 | abstract, introduction, sections 3-5, Tables 2, 3, 5, 6 | `3f8deb21c3ab59d70d4c2b8b6cc295c5f6e37680698489af87cba2f1b9ee8f95` |
| [Rudin, Daubechies and Schapire, The Dynamics of AdaBoost, JMLR 5 (2004) 1557-1595](https://www.jmlr.org/papers/volume5/rudin04a/rudin04a.pdf) | 10.1c, 10.2 | abstract, the 3 by 3 example (PDF pp.11-13), theorem statements | `087c060adbb79174cf7165804f22e72b50870b8b6977653646bc4f2eba2a8dd8` |
| [Dietterich, An Experimental Comparison of Three Methods for Constructing Ensembles of Decision Trees, author's manuscript (Machine Learning, 2000)](https://web.engr.oregonstate.edu/~tgd/publications/mlj-randomized-c4.pdf) | 10.1c | abstract, noise experiments and Table 3 (p.10), conclusions | `b608037107dde4dad0ac13bb8b4766b5aede84e3a3ccfddcc42e52a14bbd9d21` |
| [Long and Servedio, Random Classification Noise Defeats All Convex Potential Boosters, author's manuscript (Machine Learning, 2010)](http://www.cs.columbia.edu/~rocco/Public/mlj9.pdf) | 10.1c | abstract, sections 1-4 (PDF pp.1-11) | `982f90d904bfe531a765fcba5d61143ebcb4189d3158165e56b34324a800dbc1` |
| [Mansour, Nock and Williamson, What killed the Convex Booster?, arXiv 2205.09628 (2022)](https://arxiv.org/pdf/2205.09628) | 10.1c | abstract and introduction | `54fd827d78230ee51666482ec68a675d97bb00f49ec7f421393f167c591b6b6c` |
| [Friedman, Hastie and Tibshirani, Additive Logistic Regression: A Statistical View of Boosting, Annals of Statistics 28(2) 337-407 (2000), author's …](https://hastie.su.domains/Papers/AdditiveLogisticRegression/alr.pdf) | 10.1c | page images of pp.337 and 345 | `e2ff59b11c3249fba0d47ba9f238fe7e73efa0006fc4765cd7f725a6e66be3a5` |
| [Schapire, Explaining AdaBoost (book chapter), author's copy](http://www.schapire.net/papers/explaining-adaboost.pdf) | background | Figure 1 and PDF pp.12-13 | `20055d134538b814792d9b8eed016516137d4c7512aec6681e5b8b32f4849659` |
| [Wyner, Olson, Bleich and Mease, Explaining the Success of AdaBoost and Random Forests as Interpolating Classifiers, arXiv 1504.07676v2 (2017)](https://arxiv.org/pdf/1504.07676) | 10.2 | abstract | `a02595112587491b818c76c7c37f1e654be9ab0b7834f77fa875b2163c3f5020` |
| [Freund and Schapire, Response to Mease and Wyner, JMLR 9 (2008) 171-174](http://www.schapire.net/papers/MWresponse.pdf) | 10.2 | first page | `35f0c475665503cc27d80411752a77c4df3c039553540e722687167be44657a9` |
| [Hanneke, The Optimal Sample Complexity of PAC Learning, arXiv 1507.00473v4 (2016)](https://arxiv.org/pdf/1507.00473) | 10.1 | abstract and introduction | `d38eee0540492b280c82f0454f04d69b96a33f2f94f46559cf25fa1b541c6a43` |
| [Larsen and Ritzert, Optimal Weak to Strong Learning, arXiv 2206.01563v4 (NeurIPS 2022)](https://arxiv.org/pdf/2206.01563) | 10.3 | abstract, introduction, PDF pp.1-4 | `6dba60bb1efb9e9587ccb47d28a22e5d432730e14487c9cb4ce1c90a5889a79c` |
| [Larsen, Bagging is an Optimal PAC Learner, arXiv 2212.02264v3 (2023)](https://arxiv.org/pdf/2212.02264) | 10.1 | abstract and first page | `c8daf4725446055507633061fe65f7cdfb95d354a4b224cacfeb385f430b7461` |
| [Hogsgaard, Larsen and Ritzert, AdaBoost is not an Optimal Weak to Strong Learner, arXiv 2301.11571 (2023)](https://arxiv.org/pdf/2301.11571) | background | abstract and introduction | `a2db43351c45dd7c2ad948b76934fc5ab73c8145901c5c2fdb891fc6742f86d5` |
| [Hogsgaard, Larsen and Mathiasen, The Many Faces of Optimal Weak-to-Strong Learning, arXiv 2408.17148 (2024)](https://arxiv.org/pdf/2408.17148) | 10.3 | abstract and first page | `c865482413efca13c16914d05c920d6de624f8cfb9ff1fc51a236d0ee03a11ac` |
| [Hogsgaard and Larsen, Improved Margin Generalization Bounds for Voting Classifiers, arXiv 2502.16462 (2025)](https://arxiv.org/pdf/2502.16462) | 10.3 | abstract and first page | `159558d28f0d79a0f2cfdfe7d67e801f44df006b66291bd2a9cc2f37d1073225` |
| [Hogsgaard, Tight Generalization Bound for AdaBoost, arXiv 2607.26838v1 (29 July 2026), preprint](https://arxiv.org/pdf/2607.26838) | 10.3 | PDF pp.1-4 | `c910299d025cabbf3872c7c4ca438c4b5d86961ee9c8faab36e2afad720d771f` |
| [Wang, Resolving AdaBoost Cycling with LLMs: A Computer-Assisted Counterexample, arXiv 2604.07055v3 (12 November 2026; the paper is marked NeurIPS …](https://arxiv.org/pdf/2604.07055) | 10.1c | abstract, introduction, section 3 | `ef0a97b01310a0e28a3d124d14c7c771b6bc76ae0809f93be91caa247990cc61` |
| [Rudin, Schapire and Daubechies, Open Problem: Does AdaBoost Always Cycle?, COLT 2012, PMLR 23:46.1-46.4](https://proceedings.mlr.press/v23/rudin12.html) | 10.1c | abstract page | `0adbceedc41b45a5d6b83ab0a77a117816fbb26bf8e7f0c4cb867bd68252f769` |
| [Viola and Jones, Rapid Object Detection using a Boosted Cascade of Simple Features, CVPR 2001, reissued as MERL TR2004-043](https://www.merl.com/publications/docs/TR2004-043.pdf) | 10.3a | whole text except the end of section 5 and the references (formulas garbled in the text layer) | `7520dd4f815104268e48ac71177d6a0b28a33fe9160f9e414a076d30f0e576fa` |
| [Viola and Jones, 2004 journal version (International Journal of Computer Vision), publisher's page](https://link.springer.com/article/10.1023/B:VISI.0000013087.49260.fb) | background | abstract only | `7d50227ef235c22e04faa166baca54e0abc96932858703388c1e10f4a24fd183` |
| [Wang, An Analysis of the Viola-Jones Face Detection Algorithm, Image Processing On Line 4 (2014) 128-148, CC BY-NC-SA](https://www.ipol.im/pub/art/2014/104/article.pdf) | 10.1b, 10.3a | pp.128-133 (features, integral image, stump search) | `2f5eaf0ecd24ea8d3b6b24625037f729d01e4b9be5d5a26207cc5048efebaf03` |
| [Lohweg, Banknote Authentication, UCI Machine Learning Repository, CC BY 4.0](https://archive.ics.uci.edu/dataset/267/banknote+authentication) | 10.1b, 10.1c, 10.2 | data page and the whole data file | `2ba776fe4ea321c84d626efa57689c9d339b1d2d155bdea8527f9972dc222cdd` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-ml10*.test.mjs` | 25 tests: least errors under every weighting, the three-rule step, the sweep against brute force with ties and both signs, every round on the banknotes, the cycle and its limit, the bound, margins, pattern counts, dimension bounds, integral images, the small detector, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs ml/10 --modes --quiet` | 8 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 96 settings: no script error, broken number, overflow or empty picture |
| Share links | 80 links made in one page and opened in another: every readout and shown value the same; in 4 cases the stored position of a slider differed before rounding to the same step |
| Looking | All 23 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Two reviewers and a source check raised 31 findings, and a look at all pictures raised one group of layout faults for each of the two authors. Other agents reproduced each one before changing anything; all 33 were upheld and repaired. The most serious:

- **10.1b:** the method as stated never compared the two rules that give every example the same answer, so it could miss the best one; its rule for ties was not the one that the view used.
- **10.2:** the page said that nothing guaranteed the training errors in states where the printed bound did; it called an edge “too large from round 8 on” while later rounds beat it. The comparison of margins was one-sided: after the first round without training errors most margins on this data shrink, and the page now says so.
- **10.2:** in a published experiment two of five differences are tiny and the authors themselves say that the effect fades; the page now says both.
- **10.3a:** a choice that fixes the balance between faces found and false alarms was not mentioned; speed and accuracy of the detector of 2001 were given together although they belong to different settings.
- **10.1, 10.1a and 10.1b:** three views never stopped redrawing.
- **10.1 to 10.2:** the banknote data were shipped twice, with two spellings of one column. There is one copy now.

## Limits

Weak learning is a promise for every weighting of the examples; a picture of one weighting can refute it and never prove it. Some constants (three sevenths for boxes, the general count for more pieces) are our own small arguments and are marked. Proofs in papers of 2015 to 2026 were not checked. The journal version of the face detector (2004) was not read. Drawn faces say nothing about real pictures.
