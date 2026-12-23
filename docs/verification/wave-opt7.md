# OPT7: Descent methods and gradient algorithms

Fourteen lessons with interactive views, 39 modes: directions that go down, step rules and their windows, gradient descent from Cauchy to 398 cars, straight and slow convergence, the zigzag, other norms and units, momentum with its limits, random gradients, one coordinate at a time, the simplex search, the flow behind the steps, and the search of Robbins and Monro. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Weight, power and fuel use of 398 cars (7.4, 7.8, 7.10) | UCI, Auto MPG, R. Quinlan, CC BY 4.0 | All rows compared with the original file; the named creator is credited |
| Worst cases, step lists and rates of recent years | Papers and preprints | Computed again here; preprints are named as such |
| Hypotheses of the paper of 1951 (7.14) | Secondary text | The paper itself was not read, and the page says so |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Repository content read: opt, ode, deep, ml, nla, num, psych (syllabus and finished lessons)] | background | opt/syllabus.js ch. 7; opt-1.10, 3.12, 3.13; ode-5.13/5.14; deep-4.2 to 4.9; ml-9 and paper lessons opt-6.11, ml-9. REUSE: opt/ch01.shared.js (gradNum … | `not recorded` |
| [Own verification scripts v1.py, v2.py, v3.py, mkdata.py] | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12, 7.13, 7.14 | all run; numbers marked 'own script' in facts | `not recorded` |
| [A.-L. Cauchy, Methode generale pour la resolution des systemes d'equations simultanees, C. R. 25 (18 Oct 1847) 536-538; English translation R. J. …](https://gtfp.cs.rhul.ac.uk/pulskamp/Cauchy/Orbits/1847%20CR%20536%28383%29.pdf) | 7.4 | all 3 pages (translation, not the French) | `7b3d0787502fc68feddf1e01b45db9e8a9b3b22e57d999866b2dc6006b89d118` |
| [C. Lemarechal, Cauchy and the Gradient Method, Doc. Math. Extra Vol. ISMP (2012) 251-254](https://ems.press/content/book-chapter-files/27368) | 7.4 | all 4 pages | `c90ef7493e31ddf17ebb853959164bcaf44b5aae5951d86465d79dcd6f6ee723` |
| [L. Armijo, Minimization of functions having Lipschitz continuous first partial derivatives, Pacific J. Math. 16(1) (1966) 1-3](https://msp.org/pjm/1966/16-1/pjm-v16-n1-p01-s.pdf) | 7.2 | all 3 pages | `951d37ecbceaed0b8ac4b8eb8e3e29b56c73ee8b685ad313d90b813e9bd18d4b` |
| [S. Boyd, L. Vandenberghe, Convex Optimization (CUP 2004), author copy](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf) | 7.1, 7.2, 7.6, 7.8 | sections 9.1-9.4, book pp. 463-484 | `40d976c83c18cce1900eff8c41bd5ad408c102b813af39d05ff85678ccf8d76e` |
| [Q. Huang, UT Austin CS395 lecture 10 (2018): line search, Wolfe conditions, Zoutendijk](https://cs.utexas.edu/~huangqx/2018_CS395_Lecture_10.pdf) | 7.3 | pp. 1-5 | `41cdb5e26571246dddb7c09fef972b7ff3f9e01fc544c5bebd1ff020f4be370c` |
| [arXiv:2609.09686: smooth counterexamples for BFGS-type methods with first-local-minimizer line search (2026 preprint)](https://arxiv.org/pdf/2609.09686) | 7.3 | abstract and first page only | `c16d95d0e566550cc6b0530a49717e9b7f013860a6c0fc5dc584f0701cde0261` |
| [A. Taylor, J. Hendrickx, F. Glineur, Exact worst-case convergence rates of the proximal gradient method, JOTA 2018, arXiv:1705.04398v4](https://arxiv.org/pdf/1705.04398) | 7.5 | abstract, introduction, Theorems 3.1-3.3 | `ab2f4a027f4800a377c0153921756c35e780686fcd3f255c456f7635c1f86b24` |
| [E. de Klerk, F. Glineur, A. Taylor, On the worst-case complexity of the gradient method with exact line search, arXiv:1606.09365v2](https://arxiv.org/pdf/1606.09365) | 7.6 | pp. 1-2 | `a2ffa55d36bac14ab5073d671904cb2fca5c0fafae89ab412f39ab0b8c2f6bd8` |
| [H. Akaike, On a successive transformation of probability distribution and its application to the analysis of the optimum gradient method, Ann. Inst. …](https://www.ism.ac.jp/editsec/aism/pdf/011_1_0001.pdf) | 7.6 | scan, pp. 1-2 and 7-16 read as images | `b1b1230d367a49b371636351e2fb8982da27ff96d5035d345daa5b35a2d594f9` |
| [Y. Drori, M. Teboulle, Performance of first-order methods for smooth convex minimization: a novel approach, arXiv:1206.3209 (Math. Program. 145, 2014)](https://arxiv.org/pdf/1206.3209) | 7.7, 7.9 | introduction, section 3 (Theorems 3.1, 3.2, Conjecture 3.1), section 4 bounds | `fe37d687661890575d1c4f6b7259e95b2b76915e5e6bbcf27838fdde10eedaed` |
| [Jungbin Kim, proof of the exact convergence rate of gradient descent, arXiv:2412.04427v2](https://arxiv.org/pdf/2412.04427) | 7.4, 7.5, 7.7 | pp. 1-5 | `2625df394fd995db28c6a7a150a8934bd743b7e9c1008e5d46abdb335d41ac93` |
| [C.-p. Lee, S. J. Wright, First-order algorithms converge faster than O(1/k) on convex problems, arXiv:1812.08485](https://arxiv.org/pdf/1812.08485) | 7.7 | abstract, introduction, Lemma 1, Theorem 1 | `ff28c2ccdf35c05d24b36251eed8ea09b81827854af8b813c737db674a289584` |
| [J. Altschuler, P. Parrilo, Acceleration by Stepsize Hedging II: Silver Stepsize Schedule for Smooth Convex Optimization, arXiv:2309.16530v1](https://arxiv.org/pdf/2309.16530) | 7.7 | section 1, Theorem 1.1, related work | `fd25e2000ffc373d78991e09dc8cc77e6c163ba04f0db184904448912a902529` |
| [J. Altschuler, P. Parrilo, Acceleration by Stepsize Hedging I (strongly convex), arXiv:2309.07879v1](https://arxiv.org/pdf/2309.07879) | background | abstract and introduction | `8add6b082a0dd43473c97469362122bfdbcdb965a9c292bf37be62c4ecba9752` |
| [B. Grimmer, Provably Faster Gradient Descent via Long Steps, arXiv:2307.06324v5](https://arxiv.org/pdf/2307.06324) | background | abstract, introduction, Table 1 | `82f4822a2ff7afb2c3db2aed7acc3096c231cccd057c541f61180d4e809cf25e` |
| [B. Grimmer, K. Shu, A. Wang, Accelerated Objective Gap and Gradient Norm Convergence for Gradient Descent via Long Steps, arXiv:2403.14045v4](https://arxiv.org/pdf/2403.14045) | 7.7 | introduction and comparison table | `65d9ed082dea5d7eb031c55687e81c5d6523380ae2f5d1fcf6f44ceb570716a2` |
| [B. Grimmer, K. Shu, A. Wang, Composing Optimized Stepsize Schedules for Gradient Descent, arXiv:2410.16249v2](https://arxiv.org/pdf/2410.16249) | background | abstract, introduction, conjecture | `53e3a18e3d171e8ddb159557aa7a7357b80348786bde02889dd01c354b769a5c` |
| [arXiv:2605.31386v2 (2 June 2026), stepsize hedging](https://arxiv.org/pdf/2605.31386) | 7.7 | abstract and introduction (status of the optimality conjecture) | `90a526103f7bc4354632f55ad420006ece3aa5a9e617cc9ce3ef9eb952058f53` |
| [Zhang, Lee, Du, Chen, Anytime acceleration of gradient descent, arXiv:2411.17668](https://arxiv.org/pdf/2411.17668) | 7.7 | abstract and introduction | `5fde9d8487e93ad3754fb1211d851d0e131fe1a567485670f25dc38c626a04c9` |
| [L. Lessard, B. Recht, A. Packard, Analysis and Design of Optimization Algorithms via Integral Quadratic Constraints, arXiv:1408.3595 (SIAM J. Optim. …](https://arxiv.org/pdf/1408.3595) | 7.9 | section 2.2 Prop. 1 (p. 6), section 4.6 (pp. 23-24), Appendix B (pp. 39-40) | `0e031e7dcb23067b7efaff54c355b4e90a4de46f23faa21f98ba73ef7d4ad474` |
| [B. Goujaud, A. Taylor, A. Dieuleveut, Provable non-accelerations of the heavy-ball method, arXiv:2307.11291v2](https://arxiv.org/pdf/2307.11291) | 7.9 | abstract, introduction, section 3 (Theorems 3.5, 3.6, Corollary 3.7) | `5722977e78d5f95282aed7318de09e980704b271d1cac740e042a67216c4b790` |
| [E. Ghadimi, H. Feyzmahdavian, M. Johansson, Global convergence of the Heavy-ball method for convex optimization, arXiv:1412.7457](https://arxiv.org/pdf/1412.7457) | background | abstract and introduction | `a066ba2b0aa7ba9496d2682ff25838cc9088592d68c31a600bb2e735ca3ce305` |
| [Yu. E. Nesterov, A method of solving a convex programming problem with convergence rate O(1/k^2), Dokl. Akad. Nauk SSSR 269(3) (1983) 543-547 …](https://www.mathnet.ru/php/getFT.phtml?jrnid=dan&paperid=46009&what=fullt&option_lang=eng) | 7.9 | pp. 543-545 (Russian, machine-read text) | `3e5e1e6a6f3a34f1e74c1301049483a3fda9f835955db846929be0a8d936a468` |
| [U. Jang, E. K. Ryu, Point convergence of Nesterov's accelerated gradient method: an AI-assisted proof, arXiv:2510.23513v2](https://arxiv.org/pdf/2510.23513) | 7.9 | abstract and introduction | `31dafeda57a8b0f933fbadefe20d32543ca36ea176292dfaf240d179f3b273f0` |
| [R. I. Bot, J. Fadili, D.-K. Nguyen, The iterates of Nesterov's accelerated algorithm converge in the critical regimes, arXiv:2510.22715v3](https://arxiv.org/pdf/2510.22715) | 7.9 | abstract and introduction | `38dddb88e8269892127ef130c93f8e560a43ed5535e954ae758a009c373ed51d` |
| [W. Su, S. Boyd, E. Candes, A Differential Equation for Modeling Nesterov's Accelerated Gradient Method, arXiv:1503.01243v2 (JMLR 2016)](https://arxiv.org/pdf/1503.01243) | 7.4, 7.13 | sections 1-3 (pp. 1-12) | `41029e48d7476e7f5e652723a5dd75f2a23e50d056d7b1e5deac6ad2a93077f6` |
| [L. Bottou, F. Curtis, J. Nocedal, Optimization Methods for Large-Scale Machine Learning, arXiv:1606.04838](https://arxiv.org/pdf/1606.04838) | 7.10, 7.14 | section 4, Theorems 4.6 and 4.7 and the discussion after | `6d09a78cc225e29a10fcff75974692e1900810fb04222076bf69dfbbf35931d2` |
| [A. Nemirovski, A. Juditsky, G. Lan, A. Shapiro, Robust Stochastic Approximation Approach to Stochastic Programming, SIAM J. Optim. 19 (2009) …](https://www2.isye.gatech.edu/~nemirovs/SIOPT_RSA_2009.pdf) | 7.10 | pp. 1574-1579 | `27754474a53bab3e71672ed1b2ecab29e837cce79430dadf2c439c68cb227f9b` |
| [A. Dieuleveut, A. Durmus, F. Bach, Bridging the Gap between Constant Step Size SGD and Markov Chains, arXiv:1707.06386](https://arxiv.org/pdf/1707.06386) | 7.10 | introduction; Proposition 3 | `38e9feeba815c737e87880e94f0963b87b118486113cf129986cb0f8323eae5a` |
| [P. Tseng, Convergence of a Block Coordinate Descent Method for Nondifferentiable Minimization, JOTA 109 (2001) 475-494, author archive](https://www.mit.edu/~dimitrib/PTseng/papers/archive/bcr_jota.pdf) | 7.11 | pp. 475-482 | `b6b060395bc083d5b687916c6782c0cdc2b7b8bbf9fe7bd9392a0b5ce1d34649` |
| [S. J. Wright, Coordinate Descent Algorithms, arXiv:1502.04759 (Math. Program. 2015)](https://arxiv.org/pdf/1502.04759) | 7.11 | section 3.1 with eq. (19) and introduction | `297aea6be17d31cde4cb6158e6405840fc8f54ea01fa0f9016e4bd2c261b10d9` |
| [K. I. M. McKinnon, Convergence of the Nelder-Mead simplex method to a non-stationary point, report MS 96-006 (May 1996), author's page (published …](https://webhomes.maths.ed.ac.uk/mckinnon/MS/96-006/paper.ps.gz) | 7.12 | full report text (report version, not the journal version) | `6fd3b9dd24010269ff6ab95b8a49be421ac9992fb5479e40397880e12b0ce20d` |
| [J. Lagarias, B. Poonen, M. Wright, Convergence of the restricted Nelder-Mead algorithm in two dimensions, arXiv:1104.0350](https://arxiv.org/pdf/1104.0350) | 7.12 | introduction, algorithm, example, conclusion | `ea25b64507374ef4498ac74ea42c6cd886041caeb3215f6fc86eb9c55a39d010` |
| [M. H. Wright, Nelder, Mead, and the Other Simplex Method, Doc. Math. Extra Vol. ISMP (2012) 271-276](https://ems.press/content/book-chapter-files/27370) | 7.12 | all pages | `938b0211d6e12c2b5d0c570afe47f0bc506e4ec719acef3c0aa79318b3a5297b` |
| [A. Galantai, on Nelder-Mead convergence failures, Numerical Algorithms 90 (2022) 1043-1072, open access](https://link.springer.com/content/pdf/10.1007/s11075-021-01221-7.pdf) | background | abstract and introduction | `9bac593452c7f19589b0a9f1c3de52b4f4049c39abefac87317c91ac29f666c0` |
| [T. L. Lai, H. Yuan, Stochastic Approximation: From Statistical Origin to Big-Data, Multidisciplinary Applications, Statistical Science 36(2) (2021) …](https://par.nsf.gov/servlets/purl/10304143) | 7.14 | pp. 291-295 | `3cfc75eee64c9b456f4c30df6a81c81bd535bcf939e53cbc2ae11c7af8c761a4` |
| [A. Dvoretzky, On Stochastic Approximation, Proc. Third Berkeley Symposium vol. 1 (1956) 39-55](https://digitalassets.lib.berkeley.edu/math/ucb/text/math_s3_v1_article-04.pdf) | 7.14 | pp. 39-41, 50-54 | `8b944289a83066720af5a9b85359e9e4e2d0624acce2a8e307cd97f987c8196b` |
| [Y. K. Cheung, Stochastic approximation and modern model-based designs for dose-finding clinical trials, arXiv:1011.6240 (Statistical Science 2010)](https://arxiv.org/pdf/1011.6240) | background | section on Robbins-Monro, p. 6 | `d327cfa471137fd6b97572fd63be03c5b1914f2e4995bdc9d15fa956ea937ea7` |
| [Wikipedia, Stochastic approximation (raw text)](https://en.wikipedia.org/wiki/Stochastic_approximation?action=raw) | 7.14 | Robbins-Monro section; secondary, used only because the original could not be read | `c2ee79ee9db0be6aa8cd8821af7b9580495a2a247590555bc522b353783af88a` |
| [Auto MPG data set, UCI Machine Learning Repository, DOI 10.24432/C5859H, CC BY 4.0](https://archive.ics.uci.edu/dataset/9/auto+mpg) | 7.4 | licence on the page, auto-mpg.names, auto-mpg.data (hash is of the zip https://archive.ics.uci.edu/static/public/9/auto+mpg.zip) | `5fc1507522b73b8050d3aa45df51eefe1b666ae5f428a5f1347b6483339f1003` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-opt7*.test.mjs` | 37 tests: safe lengths, guaranteed steps, both conditions and their windows, the bound of Zoutendijk, the car fit, exact worst cases, silver steps, tuned factors, cycles of the heavy ball, noise floors, Powell’s cycle, McKinnon’s triangles, the search of 1951, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs opt/7 --modes --quiet` | 14 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 168 settings of all 14 lessons were set and read; no error and no empty panel. |
| Share links | 140 share links were made and opened in a new page; every readout and control was the same. |
| Looking | All 39 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Three reviewers and a source check raised 47 findings, and a look at all pictures raised a group of layout faults for each of the three authors. Other agents reproduced each one before changing anything; all 50 were upheld and repaired. The most serious:

- **7.12:** the page said that the failure needs one exact start. A whole family of starts fails.
- **7.11:** the example meant to show that a condition is not necessary in fact meets that condition; the claimed place of a minimiser was wrong for small values.
- **7.14:** “if the squares add up to a finite number, the noise dies out” is false unless the steps themselves add up to infinity.
- **7.9:** a factor was called the best that Nesterov’s method can reach; it belongs to the usual choice of its two numbers.
- **7.13:** a verdict at one place was decided by rounding and contradicted the picture; the readout gave a wrong reason for a run that never settles.
- **7.4:** a printed step limit was wrong in part of the steepening bowl.
- **7.5 and 7.7:** a readout showed “not a number”, and rounding residue was printed as a real gap.
- **7.4, 7.8, 7.10:** the creator of the car data was not named.

## Limits

Guarantees are for the stated class of functions and say little about a single run. Statements for quadratics are marked as such. The strict limits of rounding were followed with long arithmetic only for the simplex example. Proofs of preprints of 2023 to 2026 were not checked. The hypotheses of 1951 come from a secondary text.
