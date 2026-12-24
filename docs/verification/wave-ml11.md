# ML11: Model selection and validation

Seven new lessons with interactive views, 20 modes; 11.2b stands in the statistics plan and is linked there. Penalties against a held-out set, what a validation score promises, choosing among many rules, the score that is used too often, and learning curves. Written and checked by their authors, then reviewed by separate agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence |
| --- | --- |
| Handwritten digits (11.2e) | UCI Optical Recognition of Handwritten Digits, Alpaydin and Kaynak, CC BY 4.0; 48 small images and errors computed by us |
| Accuracies on old and new test sets (11.2c) | Recht and others 2019, Tables 11 and 14, cited as facts |
| Errors on the Filip measurements (11.2a) | Computed by us from the NIST data set; the measurements are not included |
| Tables of simulated samples | Our own calculation with fixed seeds |

## Texts read

The lesson column is taken from the notes that cite each text.

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [S. Shalev-Shwartz and S. Ben-David, Understanding Machine Learning (2014), authors' copy](https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf) | 11.1a, 11.1, 11.2, 11.2a, 11.2c, 11.2d, 11.2e | chapter 11 complete, pp. 144-155 | `5ad0c69c922e47e423f6b469e8cfbaf07beae6933185af746b670911a8d163f2` |
| [M. Kearns, Y. Mansour, A. Y. Ng, D. Ron, An Experimental and Theoretical Comparison of Model Selection Methods (author's copy of the conference version; the journal version is Machine Learning 27, 1997, not read)](https://www.cis.upenn.edu/~mkearns/papers/ms.pdf) | 11.1a, 11.2 | sections 1-8 as text; figures not inspected | `2b0bbcb0bdcc0f12209a4dba8c9f57eae12a8088e8291072d752035dc4ce9115` |
| [V. Vapnik, Principles of Risk Minimization for Learning Theory, NIPS 4 (1991)](https://proceedings.neurips.cc/paper/1991/file/ff4d5fbbafdf976cfdc032e3bde78de5-Paper.pdf) | 11.1a | section 7 and start of 8 | `cd94e727f1f6ac3f0cdef84334203ffabe706a64a56529a5a27211d4ad0452f2` |
| [L. P. Devroye and T. J. Wagner, Distribution-Free Inequalities for the Deleted and Holdout Error Estimates, IEEE Trans. Inf. Theory 25(2), 202-207 (1979), author's site](https://luc.devroye.org/Devroye+Wagner-Distribution-free_inequalities_for_the_deleted_and_holdout_error_estimates-1979.pdf) | 11.1 | pp. 202-204 | `27ae406cced01e88b450cde0df6c87c042be1373c0d91ebb44b69b08425eb246` |
| [M. Stone, Cross-Validatory Choice and Assessment of Statistical Predictions, J. R. Stat. Soc. B 36(2), 111-147 (1974); JSTOR scan on a course page, cite the paper rather than the copy](https://sites.stat.washington.edu/courses/stat527/s13/readings/Stone1974.pdf) | 11.1, 11.2c | pp. 111-115 | `7a27a5e24a8c02f15594eb8c92608efa0517c169b0260e9a7c616b54368764ad` |
| [S. Arlot and A. Celisse, A survey of cross-validation procedures for model selection, Statistics Surveys 4 (2010), arXiv:0907.4728](https://arxiv.org/pdf/0907.4728) | 11.1 | section 4 (history, hold-out) and part of 6 | `fb52bfeee748e496329f3784863eaa256460707e79c137e3adec99795abe0d80` |
| [J. Langford, Tutorial on Practical Prediction Theory for Classification, JMLR 6, 273-306 (2005)](https://www.jmlr.org/papers/volume6/langford05a/langford05a.pdf) | background | section 3, statements 3.3, 3.7, 3.8 | `b11c9fb4699d22e8a66218f471f2b137b6aefc9eb9383535aae3035623a3fb32` |
| [G. C. Cawley and N. L. C. Talbot, On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation, JMLR 11, 2079-2107 (2010)](https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf) | 11.2c | abstract, introduction, part of section 4 | `db01ac8fabef3064a0297bfcf64fb9791bf35c4d03be7a51f5862260adfca206` |
| [J. Bergstra and Y. Bengio, Random Search for Hyper-Parameter Optimization, JMLR 13, 281-305 (2012)](https://www.jmlr.org/papers/volume13/bergstra12a/bergstra12a.pdf) | 11.2a | abstract only | `01e88a175a36afa399e05dc97dce9c5de980130445269cc0e5100d0471887029` |
| [M. Belkin, D. Hsu, S. Ma, S. Mandal, Reconciling modern machine learning practice and the bias-variance trade-off (2019), arXiv:1812.11118](https://arxiv.org/pdf/1812.11118) | 11.2a | abstract and passages | `aa968bc49b5676254e5a4bb045435b9c508e2a1d3ce45f1b0cce645fcedfe79b` |
| [S. Varma and R. Simon, Bias in error estimation when using cross-validation for model selection, BMC Bioinformatics 7:91 (2006)](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-7-91) | 11.2c | abstract, results, conclusion | `5b9e62691f82bf7a900656569ba10464f0b307ebf88c10e74e186397b1da100a` |
| [A. Blum and M. Hardt, The Ladder: A Reliable Leaderboard for Machine Learning Competitions (2015), arXiv:1502.04585](https://arxiv.org/pdf/1502.04585) | 11.2c | Theorem 3.1, section 5 | `957ef4739df371a0a778360f0db4252a62f7c85abcd8343f581cd6250b1d31fe` |
| [C. Dwork, V. Feldman, M. Hardt, T. Pitassi, O. Reingold, A. Roth, Generalization in Adaptive Data Analysis and Holdout Reuse (2015), arXiv:1506.02629](https://arxiv.org/pdf/1506.02629) | 11.2c | abstract, section 5 | `dcfbb9aa401c62949123be2d74787c4f9cca48597f18860760ef1580ddb4bc71` |
| [B. Recht, R. Roelofs, L. Schmidt, V. Shankar, Do ImageNet Classifiers Generalize to ImageNet? (2019), arXiv:1902.10811](https://arxiv.org/pdf/1902.10811) | 11.2c | abstract, sections 2.1, 4, 5.1, Tables 11 and 14 | `dc4cc2736671bb00a0d42c2ae9e81b5c669ecd9edb3ce9347f95606a38312866` |
| [R. Roelofs and others, A Meta-Analysis of Overfitting in Machine Learning, NeurIPS 2019](https://proceedings.neurips.cc/paper/2019/file/ee39e503b6bedf0c98c388b7e8589aca-Paper.pdf) | 11.2c | abstract, sections 1, 3.4, 3.5 | `29989c9b39e41dafd369530da2882bfacfdfa0d851ff782720a04c54d2020dcf` |
| [C. Cortes, L. D. Jackel, S. A. Solla, V. Vapnik, J. S. Denker, Learning Curves: Asymptotic Values and Rate of Convergence, NIPS 6, 327-334 (1993)](https://proceedings.neurips.cc/paper_files/paper/1993/file/1aa48fc4880bb0c9b8a3bf979d3b917e-Paper.pdf) | 11.2e | pp. 327-333 | `0d863136dc8bc5da574b35ef80eca991955f840c7701abc68bd3ec04a4113c6b` |
| [M. Loog, T. Viering, A. Mey, Minimizers of the Empirical Risk and Risk Monotonicity (NeurIPS 2019), arXiv:1907.05476](https://arxiv.org/pdf/1907.05476) | 11.2e | pp. 1-3, sections 4.1-4.2 statements; proofs not checked | `1f0dd35c659d4b6761384079f78a9fd55e7c96e1dc24347a96d10c193d2f2f13` |
| [M. Loog and T. Viering, A Survey of Learning Curves with Bad Behavior (2022), arXiv:2211.14061](https://arxiv.org/pdf/2211.14061) | background | sections 1-5.1 (peaking, dipping, monotonicity) | `701371c2df1973bb7d12de117a4763d30ace595a2e9fbdc5501bdaacaaa68d93` |
| [T. Viering and M. Loog, The Shape of Learning Curves: a Review, arXiv:2103.10948](https://arxiv.org/pdf/2103.10948) | 11.2e | section 1 (history) and passages of 4 | `b16e764cb3830ddd0e02b403cee492a14c1d986ca5e96551dfd2a961d430e814` |
| [LCDB 1.1: A Database Illustrating Learning Curves Are More Ill-Behaved Than Previously Thought (2025), arXiv:2505.15657](https://arxiv.org/pdf/2505.15657) | 11.2e | abstract; data CC BY 4.0 by its own statement, not fetched | `63237f441be376fa13b5a1c0bd9033fd4e5ed631ebae8ec9d11bedd64f229c61` |
| [NIST StRD, Filip (Filip.dat)](https://www.itl.nist.gov/div898/strd/lls/data/LINKS/DATA/Filip.dat) | 11.2a | whole file | `403b34689e401d915cb28bd69311d3ca5c3007d88d3b670b00e3203042315072` |
| [E. Alpaydin and C. Kaynak, Optical Recognition of Handwritten Digits (1998), UCI repository](https://archive.ics.uci.edu/static/public/80/optical+recognition+of+handwritten+digits.zip) | 11.1 | names file, readme, both data files | `0d7b054fea010270e9b3f06411c654c5e59547732ad626381980baffe0a23fb0` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-ml11*.test.mjs` | 22 tests: the exact best step functions against a full search, exact chances against bounds, tables recomputed in part, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs ml/11 --modes --quiet` | 7 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 272 settings were set and read; no error and no empty panel |
| Share links | 60 share links were made and opened in a new page; every readout and control was the same |
| Looking | All 20 modes were photographed at 1200 px in light and at 320 px in dark, and looked at by an agent |
| Full suite, 12 shards from the working tree after all 18 chapters of 24 December 2026 | 8,072 tests at commit afc3e3dc, on a quiet machine: all passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed in each theme, no page error |

## Defects found and repaired

Reviewers read every lesson against its sources and ran its controls. The more serious faults they found, all repaired before publication:

- 11.2a had a caption step that could not be done: the new sample came with everything already open.
- 11.2c named limits in the legend that the dots covered completely.

## Limits

Four lessons of statistics that belong here are only planned, so they are named without links. Several older works were not read, or only their abstracts, and the references say so. After the last small text repairs the rerun photographs were made but not looked at again by the checker.
