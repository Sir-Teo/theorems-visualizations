# NLA7: Krylov methods: Arnoldi and GMRES

Ten lessons with interactive views, 27 modes: sparse matrices, the space of repeated products, building a good basis, eigenvalue estimates, GMRES and what governs its speed, restarts, short recurrences, and implicitly restarted Arnoldi. Written and checked by their authors, then reviewed by separate agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence |
| --- | --- |
| Pattern of west0479 and values of fs_183_6 | SuiteSparse Matrix Collection, CC BY 4.0 |
| Brusselator matrix and random walk | Rebuilt by us from published parameters |

## Texts read

The lesson column is taken from the notes that cite each text.

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [A. Greenbaum, V. Ptak and Z. Strakos, Any Nonincreasing Convergence Curve is Possible for GMRES, SIAM J. Matrix Anal. Appl. 17(3), 465-469 (1996)](https://cu-numpde.github.io/fall22/_downloads/89519b904a425b8eb17694760fabba14/GreenbaumPtakStrakos-AnyNonincreasingConvergenceCurvePossibleGMRES-1996.pdf) | 7.7 | pp. 465-467, start of section 3; course copy, publisher copyright: cite, do not host | `3e23400da61884e1c6d95d512d1d0b26675f4c416ce725be8615655cd60bdbe1` |
| [E. Vecharynski and J. Langou, Any decreasing cycle-convergence curve is possible for restarted GMRES, arXiv:0907.3573](https://arxiv.org/pdf/0907.3573) | 7.8 | abstract, introduction, opening of sections 2 and 3 | `9a5f85c9025e0547e6735231f6200e6a668ee84afbced87487cfb8a7e02f392a` |
| [M. Embree, The Tortoise and the Hare Restart GMRES, SIAM Review 45(2), 259-266 (2003)](https://personal.math.vt.edu/embree/39961.pdf) | 7.2, 7.5, 7.8 | pp. 259-264 | `36bfe65d7776b44e23074161d2085d202cc2a6febe5ebb175269d61d0335b089` |
| [M. Embree, How Descriptive are GMRES Convergence Bounds?, arXiv:2209.01231 (2022, first version 1999)](https://arxiv.org/pdf/2209.01231) | 7.5, 7.6 | abstract, pp. 1-3 | `1deea4681a6395355431cd99fb9d6a4b8ff301a2a138c3752cf4208efe31197a` |
| [E. Carson, J. Liesen and Z. Strakos, Towards understanding CG and GMRES through examples, arXiv:2211.00953](https://arxiv.org/pdf/2211.00953) | 7.2, 7.3, 7.6 | p. 1 footnote, section 3 opening, 3.1-3.3 (pp. 22-27) | `dbf6873bade45ca07ad3fa523d1fa343c4b75893be0906c03b9e831101ea7413` |
| [N. M. Nachtigal, S. C. Reddy and L. N. Trefethen, How Fast are Nonsymmetric Matrix Iterations?, SIAM J. Matrix Anal. Appl. 13(3), 778-795 (1992)](https://typeset.io/pdf/how-fast-are-nonsymmetric-matrix-iterations-3wskpqvpik.pdf) | 7.6, 7.8, 7.9 | pp. 778-793 in large part (OCR text). Third-party copy; for links prefer DOI 10.1137/0613049 | `aa3049b1307e28af2e2aeec84f960182cd8899b7cb9e6ef9cb51ab50b984c56b` |
| [Q. Zou, GMRES algorithms over 35 years, arXiv:2110.04017v2 (2023)](https://arxiv.org/pdf/2110.04017) | 7.3, 7.5, 7.8 | p. 1, parts of pp. 4-9 | `13a1bdebfc4df61678602fbe728ccd7a10095c2b4a58253a99682fcecfcccd1f` |
| [Y. Saad and H. A. van der Vorst, Iterative solution of linear systems in the 20th century J. Comput. Appl. Math. (2000), repository copy](https://dspace.library.uu.nl/bitstream/handle/1874/1861/ithistory.pdf?sequence=1) | 7.1, 7.5, 7.9 | passages on pp. 4, 11-14 | `fdff3b47fd32101588adda86b3ade011b44afd1dfb387432fed59aa534fa6dc1` |
| [M. H. Gutknecht, Lanczos-type solvers for nonsymmetric linear systems of equations, Acta Numerica 6, 271-397 (1997)](https://www.research-collection.ethz.ch/server/api/core/bitstreams/ffeff8d5-8ef3-4e92-b7e6-33d53c6ac774/content) | 7.1, 7.9 | passages on pp. 275-276 and 295-296 | `3b68ddc20298d68c2db19c23ec5e172e600c8316be458b06b6f47221c2dd405f` |
| [G. L. G. Sleijpen and D. R. Fokkema, BiCGstab(l) for linear equations involving unsymmetric matrices with complex spectrum, ETNA 1, 11-32 (1993)](https://etna.ricam.oeaw.ac.at/vol.1.1993/pp11-32.dir/pp11-32.pdf) | 7.9 | introduction, part of section 2, section 5 opening and Example 1 | `89b4c808649d8cf8bdd79af44f513f09a204ee7264e6541b37f5772fe84f451b` |
| [D. C. Sorensen, Implicit application of polynomial filters in a k-step Arnoldi method, NASA contractor report (October 1990); SIAM J. Matrix Anal. Appl. 13 (1992)](https://ntrs.nasa.gov/api/citations/19930004220/downloads/19930004220.pdf) | 7.4, 7.10 | abstract and passages of sections 1, 4, 5, 8 in a badly garbled text layer; formulas not read | `257a33ca3a2f901b780ef561a68306196c35207676f3323c5b2b7406593a5619` |
| [C. Beattie, M. Embree and J. Rossi, Convergence of restarted Krylov subspaces to invariant subspaces, SIAM J. Matrix Anal. Appl. 25(4), 1074-1109 (2004)](https://personal.math.vt.edu/embree/39860.pdf) | 7.10 | abstract, pp. 1077-1078, 1105-1106 | `e0a06d404aca14c6c236729a2d6ac3271bf6b7fb10c513d1ebbb4d648e35dc2d` |
| [R. B. Lehoucq, On the convergence of an implicitly restarted Arnoldi method (OSTI copy; text layer disordered)](https://www.osti.gov/servlets/purl/9021) | 7.10 | abstract and first page | `35fbd3eb7a49c13e12ef615f673a05a47ba2fa12e87297c67cf8dbf06f51460c` |
| [G. Meurant, On the location of the Ritz values in the Arnoldi process, ETNA 43, 188-212 (2015)](https://etna.ricam.oeaw.ac.at/vol.43.2014-2015/pp188-212.dir/pp188-212.pdf) | 7.3, 7.4, 7.10 | abstract, pp. 188-189 | `0c077884d5591952460dc2b4af63597ccb8ad3ce1c8d0718b986ff6a895fd0a6` |
| [K. Du, Any admissible harmonic Ritz value set is possible for prescribed GMRES residual norms, arXiv:1604.06923](https://arxiv.org/pdf/1604.06923) | 7.4, 7.7 | abstract and introduction | `915fcf50ce3dc3ed2460559d452d4c694b99fc9c074a4adf59b5c23fae70e1ed` |
| [C. Lanczos, An iteration method for the solution of the eigenvalue problem of linear differential and integral operators, J. Res. Nat. Bur. Standards 45(4), 255-282 (1950)](https://nvlpubs.nist.gov/nistpubs/jres/045/4/V45.N04.A01.pdf) | 7.2, 7.3 | p. 255 and top of p. 256 | `c038627412382812b8fc75bb5cc2828c0e12ef19cf547d40ccfb41271928d242` |
| [C. Lanczos, Solution of systems of linear equations by minimized iterations, J. Res. Nat. Bur. Standards 49(1), 33-53 (1952)](https://nvlpubs.nist.gov/nistpubs/jres/049/jresv49n1p33_A1b.pdf) | 7.3 | reference list only (cites Arnoldi) | `c4166c27cdcceb9f7af0205e1378a61bb11494d60190d4978c426c2244ccf36b` |
| [R. Barrett et al., Templates for the Solution of Linear Systems](https://www.netlib.org/templates/templates.pdf) | 7.1, 7.5 | passages of section 2.3.4 on GMRES, pp. 17-19 | `1daad6edfecfc6f069e036cee049065aa64a99ab7c0779b2cb4e2cace0b7a7f3` |
| [A. N. Krylov: a short biography (Utrecht University page)](https://webspace.science.uu.nl/~vorst102/kryl.html) | 7.2 | first two thirds | `cefabb5de15b52c5a281d9d1eff2827e53278c69f7db20eac2bb94e22ee4fe9c` |
| [A. Baker and E. R. Jessup, Accelerating the Convergence of Restarted GMRES, Copper Mountain conference abstract (2002)](https://coloradoconference.github.io/2002/abs/baker.html) | 7.8 | complete abstract | `fee6438485f96681336576b6c45a382b67f03cdaaff81e1602f6db2146d30819` |
| [SuiteSparse Matrix Collection, About page (licence)](https://sparse.tamu.edu/about) | background | licence section: matrices under CC BY 4.0 | `d44b81a5e0d13901eaa98775bcabb2031e8d64b56d2f0241d7b76ae481bca8e2` |
| [SuiteSparse Matrix Collection, HB/west0479](https://sparse.tamu.edu/HB/west0479) | 7.1 | complete | `9f2b47adb5bc177d3f40e0b414762d4a8572228ce4ae0dab646cd33b9cb45834` |
| [SuiteSparse Matrix Collection, Bai/rdb200](https://sparse.tamu.edu/Bai/rdb200) | 7.10 | complete | `d192bc123e7f18b97539b01f4a35cc51bf61d7f6635125b55e0862db0386c43d` |
| [Matrix Market, set BRUSSEL (K. Meerbergen and A. Spence)](https://math.nist.gov/MatrixMarket/data/NEP/brussel/brussel.html) | background | complete; model and parameters B = 5.45, C = 2, Du = 0.004, Dv = 0.008, L = 0.5 for RDB200 | `6204d3dd106bc612b58bf90fa8c08225ec62ebf7fae29a9892921ea271984377` |
| [Matrix Market, generator MVMRWK (G. W. Stewart)](https://math.nist.gov/MatrixMarket/data/NEP/mvmrwk/mvmrwk.html) | background | complete | `96c56186eeebb8a56638110ac16aa3ed1a19dfcbcf7dd762eb39c993ba877cd6` |
| [Own calculations for this report](file:///tmp/claude-0/s/424042594201/scratchpad/dl/nla/scripts) | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10 | run 24 December 2026 | not recorded |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-nla7*.test.mjs` | 36 tests: residuals recomputed in the full space, bounds, eigenvalue estimates, breakdowns, quoted numbers, captions done in order, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs nla/7 --modes --quiet` | 10 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 347 settings were set and read; no error and no empty panel |
| Share links | 81 share links were made and opened in a new page; every readout and control was the same |
| Looking | All 27 modes were photographed at 1200 px in light and at 320 px in dark, and looked at by an agent |
| Full suite and smoke test | Run once after the whole wave; the result is in `docs/wave-continuation.md` |

## Defects found and repaired

Reviewers read every lesson against its sources and ran its controls. The more serious faults they found, all repaired before publication:

- 7.4 showed a residual of 0.58 where it is 1, against part (c) of the theorem on the same page.
- 7.6 printed rounding noise as the worst case, up to ten orders of magnitude above the bound in the next line.
- 7.7 promised that the curves gather around the made one, where they first move away.
- 7.10 printed only the real part of a complex pair without saying so.

## Limits

The textbooks named as guides and several original papers were not read, and the lessons say so. In 7.8 one extreme setting takes about 40 to 100 ms to redraw on a loaded machine.
