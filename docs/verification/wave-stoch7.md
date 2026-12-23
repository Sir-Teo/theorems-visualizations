# STOCH7: Markov chain Monte Carlo

Eleven lessons with interactive views, 30 modes. Lessons 7.12 and 7.13 of the syllabus are papers and stay planned. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Outlines of 48 states and the District of Columbia, and which touch (7.7, 7.10) | Natural Earth 1:110m, public domain; the pairs were rebuilt from the county file of the US Census Bureau | Outlines simplified; 112 pairs |
| Fifteen capitals and the coast (7.8) | Natural Earth 1:110m, public domain | Names and places |
| Best step sizes found in 1996 (7.2) | Gelman, Roberts and Gilks 1996, Table 1 | Small cited table |
| Exact tables for small lattices, boards and runs | Our own calculations | Computed |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Levin and Peres, with Wilmer, Markov Chains and Mixing Times, 2nd ed. (authors' page)](https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf) | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.9, 7.10 | ch. 3 (pp. 38-45), 12.7 and notes, 14.3-14.4 and notes (pp. 206-214), 15.1-15.2 with 15.6 opening and notes (pp. 215-219, 226-230), 25.1-25.4 (pp. 348-357) | `9ef39f9467d9647ff3f5e8747b9ce24b7a90d13be2f8156fbd827b95b661a772` |
| [Rosenthal, Optimal Proposal Distributions and Adaptive MCMC (author's page; MCMC Handbook ch. 4)](http://probability.ca/jeff/ftpdir/galinart.pdf) | 7.2 | sections 2.2-2.4 and the FAQ (pp. 6-13) | `953ced89ece0fea40ab0cdb87561a161b2ac327e9acfc2dc3a681332a766d0c8` |
| [Gelman, Roberts, Gilks, Efficient Metropolis Jumping Rules, Bayesian Statistics 5 (1996) 599-607 (Gelman's page)](https://sites.stat.columbia.edu/gelman/research/published/baystat5.pdf) | 7.2 | pp. 599, 602, 604, 605 (scan, read as images; Table 1 transcribed) | `1404c177104f44e08c7a4efb6be5f70b2d16567b07458d34c0a53892e2d3a3e4` |
| [Durmus, Le Corff, Moulines, Roberts, Optimal scaling of RWM under Lp mean differentiability](https://arxiv.org/pdf/1604.06664) | 7.2 | introduction and Theorem 3 | `2343398ba50336096bc820802706182c1f2ffecb0d46924d8f83150fae3a9ce3` |
| [Schmon and Gagnon, Optimal scaling of RWM using Bayesian large-sample asymptotics](https://arxiv.org/pdf/2104.06384) | 7.2 | introduction and the section connecting to Roberts et al. 1997 | `6a8a0c6a10bcc562205017eb0dd6f18f2b31f978cca6baaa78fcac793565a6ba` |
| [Robert and Casella, A Short History of MCMC, Statistical Science 26 (2011) 102-115](https://arxiv.org/pdf/0808.2902) | 7.1, 7.3 | sections 2.1-2.2 and 3.3 | `dfff14e1630b957c2ddd767230b253f76e48aea27548b434fe82c8996f790cc0` |
| [Turchin, On the computation of multidimensional integrals by the Monte-Carlo method, Teor. Veroyatn. Primen. 16 (1971) 738-743 (bibliographic record …](https://geodesic.mathdoc.fr/item/TVP_1971_16_4_a16/) | 7.3 | abstract only | `ffe2d347fa210ea0211f439645e29206d08957d64500a0c64b3af140e3a563f1` |
| [Diaconis, Khare, Saloff-Coste, Gibbs Sampling, Exponential Families and Orthogonal Polynomials, Statistical Science 23 (2008)](https://arxiv.org/pdf/0808.3852) | 7.3 | section 5.4 and the Lancaster remark in section 6 | `e80657fbeb114d36daaa4d93f259e2fd483d654c196cc69c0013138e08b14899` |
| [Baxter, Onsager and Kaufman's calculation of the spontaneous magnetization of the Ising model](https://arxiv.org/pdf/1103.3347) | 7.4 | sections 1-2 and closing history | `8ab34292afaf2ad3a1ef51881fd8fc02f6d3dec16fc3760faf3a3252c10d224f` |
| [Lubetzky and Sly, Cutoff for the Ising model on the lattice](https://arxiv.org/pdf/0909.4320) | 7.4 | abstract, introduction, Theorems 1-2 | `2c72ec3ebe84c0e38eef3815ab6c50899d0b937934aab3ff6ee8cf56687782ac` |
| [Lubetzky and Sly, Critical Ising on the square lattice mixes in polynomial time](https://arxiv.org/pdf/1001.1613) | 7.3, 7.4 | abstract and introduction (pp. 1-3) | `8a8fc37fe3059e350e8700ac7da0d587eec33b2820160e69f9fb448229ffb5ce` |
| [Nightingale and Bloete, The Dynamic Exponent of the Two-Dimensional Ising Model](https://arxiv.org/pdf/cond-mat/9601059) | 7.4 | abstract, tables, conclusion | `001fab1895063a4969b053fd4aaa0a3be942da79e5757b408d76a09e990fb03d` |
| [Levin, Luczak, Peres, Glauber dynamics for the mean-field Ising model: cut-off, critical power law, and metastability](https://arxiv.org/pdf/0712.0790) | 7.5 | abstract, introduction, Theorems 1-3 | `96d2e6a965255e717ebee7df310b4cc410bfac4fdd9a05e5ec116aae721f4a51` |
| [Ding, Lubetzky, Peres, The mixing time evolution of Glauber dynamics for the mean-field Ising model](https://arxiv.org/pdf/0806.1906) | 7.5 | introduction, Theorems 1-3 | `042a790a86e4bc10d6e4f1e0a53fdc42404ea5a214cdfba4e6a49eb815341f13` |
| [Sly, Computational transition at the uniqueness threshold](https://arxiv.org/pdf/1005.5584) | 7.6 | abstract, introduction, Theorems 1-2, section 1.1 | `b1b83718e1dd1b81b2c6116f4600b064f9b208c954de1a660d786d760eaf91b3` |
| [Sinclair, Srivastava, Stefankovic, Yin, Spatial mixing and the connective constant](https://arxiv.org/pdf/1410.2595) | 7.6 | Table 1, introduction, passages on Z^2 | `7938c0d0fe5c92be0ef2cf9401885de87aff697c9125f25dff61b879372b3bf9` |
| [Vera, Vigoda, Yang, Improved bounds on the phase transition for the hard-core model in 2 dimensions](https://arxiv.org/pdf/1306.0431) | 7.6 | abstract, introduction, Theorem 2 | `70dc53b13182a8da8a786f9b486e5c5e65eea469b4e257c998543c48adfbf8ec` |
| [Blanca, Chen, Galvin, Randall, Tetali, Phase Coexistence for the Hard-Core Model on Z^2, CPC 28 (2019) (Galvin's page)](https://academicweb.nd.edu/~dgalvin1/pdf/journal/taxi_J.pdf) | 7.6 | abstract, introduction, Theorem 1.1 | `fa87e7079411414a23fb16b8d7da7aa0780ffc243e1f86e506ca54f931cfce9f` |
| [Chen, Liu, Vigoda, Optimal mixing of Glauber dynamics](https://arxiv.org/pdf/2011.02075) | 7.6 | abstract | `6d79e64d5daff01a80c5fa789797ebf100e028d6baa943823d06604b5f5e4b5a` |
| [X. Chen, Z. Chen, Yin, Zhang, Rapid mixing at the uniqueness threshold (v3, 2026)](https://arxiv.org/pdf/2411.03413) | 7.6 | abstract | `d0af5f214f64d9515158c70e99a1331a9c1adb1590650d256ca3860ff85e8b9d` |
| [Jerrum, Counting, Sampling and Integrating, ch. 4 Coupling and colourings (author's page)](https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter4.pdf) | 7.7 | section 4.1, exercises, Prop. 4.5, Cor. 4.6 | `6d23a48bd76ff4f8f3e73fbf03d29a3c1df79bc8cbde207f9799ec964926b302` |
| [Jerrum, Counting, Sampling and Integrating, ch. 3 Sampling and counting (author's page)](https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter3.pdf) | 7.10 | section 3.2 with proof of Prop. 3.4 (pp. 25-27) | `bd2da1bba73318a50589c3d66238c402ae06dfa3f7f21f637f3c88d03fc0ec87` |
| [Salas and Sokal, Absence of Phase Transition for Antiferromagnetic Potts Models via the Dobrushin Uniqueness Theorem](https://arxiv.org/pdf/cond-mat/9603068) | background | abstract | `89beb49829780b1a3c5a94852d6605c4b89a3d4d2e27ed58d8685120e9884f24` |
| [Chen, Delcourt, Moitra, Perarnau, Postle, Improved Bounds for Randomly Sampling Colorings via Linear Programming](https://arxiv.org/pdf/1810.12980) | 7.7 | abstract, introduction | `f6180c49d06805e2443411f1ac16e4eeb9ac43e076b917cc28f534cc3cc8ad7b` |
| [Chen, Galanis, Stefankovic, Vigoda, Rapid Mixing for Colorings via Spectral Independence](https://arxiv.org/pdf/2007.08058) | 7.7 | abstract | `bbc63437627123f0e18e4f6383b2d2041dbe740963859178ef1119830063c7c7` |
| [Carlson and Vigoda, Flip Dynamics for Sampling Colorings (v3, September 2026)](https://arxiv.org/pdf/2407.04870) | 7.7 | abstract and introduction | `ca074f10e1e6f7d0bc1cdc4958c95b8e3b6d7ae1ae5e3936f156c33b58aa87eb` |
| [Bonamy, Bousquet, Perarnau, Frozen (Delta+1)-colourings of bounded degree graphs](https://arxiv.org/pdf/1811.12650) | 7.7 | abstract, introduction | `a8c672478d9e8616e89c93d4dd8e9b4b99ff46bea65631cf09c5bf47d0523045` |
| [Bertsimas and Tsitsiklis, Simulated Annealing, Statistical Science 8 (1993) 10-15 (Bertsimas's page)](https://www.mit.edu/~dbertsim/papers/Optimization/Simulated%20annealing.pdf) | 7.8 | pp. 10-13 (scan, read as images) | `fdac9dfcfac55ab87074b38971ddbf83801fca0a8e86eb6b84001f9a64774277` |
| [Propp and Wilson, Exact Sampling with Coupled Markov Chains (July 1996 version)](https://www.stat.berkeley.edu/~aldous/206-RWG/RWGpapers/propp_wilson.pdf) | 7.9 | abstract, sections 2.1, 3.1, start of 4 | `29e8ed8f7cd07a74b9d87d4338bad28f1caecd7ac17d86bf2ef4c51d0ba5665d` |
| [Jones, On the Markov Chain Central Limit Theorem](https://arxiv.org/pdf/math/0409112) | 7.11 | abstract, Theorem 9 | `b72c62e1652cfa00988323a3ee043694fc81aa18ab822c20ec4e09545c8463a3` |
| [Geyer, Introduction to Markov Chain Monte Carlo, Handbook of MCMC ch. 1 (free sample chapter)](http://www.mcmchandbook.net/HandbookChapter1.pdf) | 7.1, 7.11 | sections 1.8, 1.10, 1.11, 1.12.9 (parts) | `c26c3a373390257653aba2d42d60547da79cd245ed2ad7713fd04e80c28636ec` |
| [Geyer, Burn-In is Unnecessary (author's web page)](https://users.stat.umn.edu/~geyer/mcmc/burn.html) | 7.1 | first half of the page | `3ad6ed019657e40c77a90e4604cd7408edc9b8c60b6e2ac24b500777571625fe` |
| [Vehtari, Gelman, Simpson, Carpenter, Buerkner, Rank-normalization, folding, and localization: an improved R-hat](https://arxiv.org/pdf/1903.08008) | 7.1, 7.11 | sections 1-3 (pp. 1-8) | `d67a38f7644d7fc77dff8f727c873372f1c43fbb2a507ee146cdc139ae15a24e` |
| [Salas and Sokal, Dynamic Critical Behavior of a Swendsen-Wang-Type Algorithm](https://arxiv.org/pdf/hep-lat/9511022) | 7.11 | section 4.1 | `02b36cb35813959eac469e799d723a652113d8d70801bd25559e8c1f504646da` |
| [Foreman-Mackey et al., emcee: The MCMC Hammer](https://arxiv.org/pdf/1202.3665) | 7.11 | section 3 | `d9db50484bd46ddc29e966a69f3775061cb240dc7c10111d7d3505c711ad56b6` |
| [Wolff, Monte Carlo errors with less errors](https://arxiv.org/pdf/hep-lat/0306017) | 7.11 | equations 23-25 and the paragraph after them | `6e7d27561da0074dfb8169c948f91ea86f92ddcd2c64e17fac4ec1c63f899ca6` |
| [Natural Earth terms of use](https://www.naturalearthdata.com/about/terms-of-use/) | background | public-domain statement | `67cddf9b8e529adf4263068c90f48745a2be37acdaf2dae970ab126f95eaba63` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-stoch7*.test.mjs` | 40 tests: samplers against exact tables, relaxation times against full matrices, the Ising and hard-core tables against transfer matrices, coupling from the past against the exact law, the shortest tour against search, the estimate of the number of colourings against exact counts, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs stoch/7 --modes --quiet` | 11 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 132 settings: no script error, broken number, overflow or empty picture |
| Share links | 110 links reopened. In the first run 18 differed, most of them because a simulation was read while it was still running. The seven lessons concerned were run again with time to finish: no text differed in 70 links. In five, only the unrounded position of a slider differed |
| Looking | All 30 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,689 of 6,702 tests passed in the first run (6 chapters together: SIG 7, REL 7, MACRO 7, ML 8, STOCH 7, SOLID 7). The other 13, in `journeys-ui` and `notebooks-ui`, stopped before testing anything because two other browsers were open; run again alone in a clean clone of the same commit, all 13 passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 0 routes with errors |

## Defects found and repaired

Three reviewers and a source check raised 29 findings, and a look at all pictures raised one group of layout faults for each of the three authors. Other agents reproduced each one before changing anything; all were upheld and repaired. The most serious:

- **7.2:** a readout could print NaN when the first 40 steps held no accepted move; the proposal used in one mode was named nowhere.
- **7.3:** the caption led to a button that did nothing; a law that holds for updates by turns was also stated for random order; Robert and Casella’s view of Hastings was reported wrongly.
- **7.4:** the text said that nothing grows above the critical temperature; just above it regions do grow, up to a finite size.
- **7.5:** the exponential lower bound was credited to other people than the book credits.
- **7.7:** a theorem on colourings was credited to the wrong people and lacked the condition that the graph is connected.
- **7.8:** values called exact were off by up to 5% for one way of cooling; a sentence said that constant temperature does almost as well, against the lesson’s own data.
- **7.9:** the caption said that a mistake needs 160,000 samples to be seen; the opening 20,000 already show it.
- **7.10:** chance alone could trigger a message that names a wrong cause.

## Limits

The shortest tour of 7.8 rests on an exact search, but the depth of its deepest trap on a very long one, which is not a proof. Some thresholds shown are estimates or conjectures and are named as such: the critical value on the square grid in 7.6, for example. Several original papers, among them Metropolis and others 1953 and Hastings 1970, belong to the planned lessons 7.12 and 7.13 or are known here through later texts; the pages say which. Links were not all opened again on the day of publication.
