# BIOINF7: Multiple sequence alignment

Six lessons with interactive views, 19 modes: scoring many sequences at once, the cube of all alignments, a bound that saves work, building up along a tree, repairs, and hidden Markov models, with globins as the example. Written and checked by their authors, then reviewed by separate agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence |
| --- | --- |
| Seed alignment of the globin family | Pfam PF00042, 70 rows, CC0 |
| Globin sequences | UniProt, CC BY 4.0 |
| Numbers of trained models | S. R. Eddy 1995, Table 2, cited as facts |
| Alignments for two trees, 120 triples, 40 training starts | Our own calculations |

## Texts read

The lesson column is taken from the notes that cite each text.

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Durbin, Eddy, Krogh, Mitchison, Biological Sequence Analysis (1998), chapter 6](https://www.mcb111.org/w06/durbin_book.pdf) | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6 | printed pp. 138-158, page images | `184b505ff97f375c99ceec07178378f716d76db505f3d86b416f250e5a1538dc` |
| [R. Shamir (scribes I. Lotan, Z. Modai), Algorithms for Molecular Biology, lecture 5, Tel Aviv University, Fall 1998](https://www.cs.tau.ac.il/~rshamir/algmb/98/scribe/pdf/lec05.pdf) | 7.1, 7.3 | pp. 1-12 | `f0403a7122015b1733331a6cfac8d27f315133f068a49a6084edb4abb9767782` |
| [H. Carrillo, D. Lipman, The multiple sequence alignment problem in biology, SIAM J. Appl. Math. 48 (1988) 1073-1082](https://zenodo.org/records/1236134/files/article.pdf) | 7.2, 7.5 | pp. 1073-1081, selected | `b9f198379f26e23b801478b5bf883e0c2efaece5efba57f782c4b6db9a3217d4` |
| [J. D. Thompson, D. G. Higgins, T. J. Gibson, CLUSTAL W, Nucleic Acids Research 22 (1994) 4673-4680](https://web.stanford.edu/class/cs273/refs/CLUSTALW.pdf) | 7.4, 7.5 | pp. 4673-4675, 4677-4678 | `07e170a2bd166f53c15b268da6c3861744633002809665b7b0c174f6f00f9e0b` |
| [S. R. Eddy, Multiple alignment using hidden Markov models, ISMB-95, pp. 114-120](https://typeset.io/pdf/multiple-alignment-using-hidden-markov-models-2cn08e7sg8.pdf) | 7.6 | abstract, introduction, Tables 1-2, discussion | `fa3f4efe7b4ca2374fbd9cbb9082aaf3437a29830a6e71ec92bb52a0c7bf1d08` |
| [A. Krogh, M. Brown, I. S. Mian, K. Sjölander, D. Haussler, Hidden Markov models in computational biology, J. Mol. Biol. 235 (1994) 1501-1531 (doi 10.1006/jmbi.1994.1104)](https://doc.aporc.org/attach/Course001Papers/kroghetal1994.pdf) | 7.6 | methods (g), globin results, pp. 1528-1529; poor text layer | `8eb5a67757e7ef99d8654609ff34b2a2f228130439ea089e34847e97e1ecb7cf` |
| [F. Sievers et al., Clustal Omega, Molecular Systems Biology 7 (2011) 539](https://doi.org/10.1038/msb.2011.75) | 7.4 | abstract, introduction (Europe PMC full text PMC3261699) | `98a5ad4d53d771441a83e24ef7ee733473e6421adf21e1a01f98ac9cc1d25005` |
| [D.-F. Feng, R. F. Doolittle, Progressive sequence alignment as a prerequisite to correct phylogenetic trees, J. Mol. Evol. 25 (1987) 351-360](https://doi.org/10.1007/BF02603120) | 7.5 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [D. Gusfield, Efficient methods for multiple sequence alignment with guaranteed error bounds, Bull. Math. Biol. 55 (1993) 141-154](https://doi.org/10.1007/BF02460299) | 7.3 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [D. J. Lipman, S. F. Altschul, J. D. Kececioglu, A tool for multiple sequence alignment, PNAS 86 (1989) 4412-4415](https://doi.org/10.1073/pnas.86.12.4412) | 7.2 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [S. F. Altschul, Gap costs for multiple sequence alignment, J. Theor. Biol. 138 (1989) 297-309](https://doi.org/10.1016/S0022-5193(89)80196-1) | 7.1 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [L. Wang, T. Jiang, On the complexity of multiple sequence alignment, J. Comput. Biol. 1 (1994) 337-348](https://doi.org/10.1089/cmb.1994.1.337) | 7.2 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [W. Just, Computational complexity of multiple sequence alignment with SP-score, J. Comput. Biol. 8 (2001) 615-623](https://doi.org/10.1089/106652701753307511) | 7.2 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [I. Elias, Settling the intractability of multiple alignment, J. Comput. Biol. 13 (2006) 1323-1339](https://doi.org/10.1089/cmb.2006.13.1323) | 7.2 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [P. Hogeweg, B. Hesper, The alignment of sets of sequences and the construction of phyletic trees, J. Mol. Evol. 20 (1984) 175-186](https://doi.org/10.1007/BF02257378) | 7.4 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [G. J. Barton, M. J. E. Sternberg, A strategy for the rapid multiple alignment of protein sequences, J. Mol. Biol. 198 (1987) 327-337](https://doi.org/10.1016/0022-2836(87)90316-0) | 7.4, 7.5 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [R. C. Edgar, MUSCLE, Nucleic Acids Research 32 (2004) 1792-1797](https://doi.org/10.1093/nar/gkh340) | 7.5 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [K. Boyce, F. Sievers, D. G. Higgins, Simple chained guide trees give high-quality protein multiple sequence alignments, PNAS 111 (2014) 10556-10561](https://doi.org/10.1073/pnas.1405628111) | 7.4 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [G. Tan et al., Simple chained guide trees give poorer multiple sequence alignments than inferred trees in simulation and phylogenetic benchmarks, PNAS 112 (2015) E99-E100](https://doi.org/10.1073/pnas.1417526112) | 7.4 | TITLE only | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [K. Boyce, F. Sievers, D. G. Higgins, Reply to Tan et al.: Differences between real and simulated proteins in multiple sequence alignments, PNAS 112 (2015) E101](https://doi.org/10.1073/pnas.1419351112) | 7.4 | TITLE only (Europe PMC record, shown on screen) | not recorded |
| [A. Löytynoja, N. Goldman, An algorithm for progressive multiple alignment of sequences with insertions, PNAS 102 (2005) 10557-10562](https://doi.org/10.1073/pnas.0409137102) | 7.5 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [A. Löytynoja, N. Goldman, Phylogeny-aware gap placement prevents errors in sequence alignment and evolutionary analysis, Science 320 (2008) 1632-1635](https://doi.org/10.1126/science.1158395) | 7.5 | ABSTRACT only (Europe PMC record) | `2c253a3e4b26f3308e4ede3e5a918441751352bcf904d7ff6ed24a2d453c4a4e` |
| [W. Fletcher, Z. Yang, The effect of insertions, deletions, and alignment errors on the branch-site test of positive selection, Mol. Biol. Evol. 27 (2010) 2257-2267](https://doi.org/10.1093/molbev/msq115) | 7.5 | abstract; copy opened from typeset.io, results skimmed | `5fd9239d30255ba1329e6f6ae1784ace893d33a11b1691926bc1d2782c356253` |
| [Pfam PF00042.29 (Globin) seed alignment, InterPro](https://www.ebi.ac.uk/interpro/entry/pfam/PF00042/) | background | whole file; licence: https://interpro-documentation.readthedocs.io/en/latest/license.html | `f6a535f152d69d093dbc476b833beb7cb44d11782c8e7151ca010ef6f626481c` |
| [UniProtKB entries (ten globins)](https://rest.uniprot.org/uniprotkb/P69905.fasta) | background | FASTA of ten entries; licence line in P69905.txt (CC BY 4.0) | `0fae75d6d35429af7b0acbef444f5c5c094a16f687f15233290eb9f82d1bfcd5` |
| [Own calculations for this report (Node scripts msa, a, b, c, d, e, g, i, j, hmm .mjs)](file:///tmp/claude-0/s/424042594201/scratchpad/facts-scripts/bioinf7) | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6 | run 24 December 2026; exact DP checked against the closed step count and against progressive and refined scores | not recorded |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-bioinf7*.test.mjs` | 26 tests: best alignments against a full search, bounds, trees, chances summed in two ways, printed tables, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs bioinf/7 --modes --quiet` | 6 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 187 settings were set and read; no error and no empty panel |
| Share links | 57 share links were made and opened in a new page; every readout and control was the same |
| Looking | All 19 modes were photographed at 1200 px in light and at 320 px in dark, and looked at by an agent |
| Full suite, 12 shards from the working tree after all 18 chapters of 24 December 2026 | 8,072 tests at commit afc3e3dc, on a quiet machine: all passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed in each theme, no page error |

## Defects found and repaired

Reviewers read every lesson against its sources and ran its controls. The more serious faults they found, all repaired before publication:

- 7.1 gave false advice for some trees whose leaves were already in the best order.
- 7.5 could make no share link after more than 60 moves.

## Limits

Several papers were read only as abstracts or titles, and the lessons say so. Some readouts in 7.4 to 7.6 change while the page is still counting or training. In one view of 7.2 the legend does not explain every cell colour. The licence of the UniProt sequences was taken from the site’s known terms and not read again from a saved copy.
