# POPGEN7: Population structure

Ten lessons with interactive views, 27 modes: heterozygosity at three levels, islands tied to a pool, the balance of drift and migration, one migrant per generation, distance and difference, clines, waves of advance, crossing a valley, growing fronts, and moving hybrid zones. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 269 newts from 30 sites, 11 genes (7.1) | Tominaga, Matsui, Yoshikawa, Eto and Nishikawa 2017, Dryad 10.5061/dryad.96tt4, CC0 | Genotypes, recoded; compared with the raw file |
| 508 butterflies from 17 sites in eastern Panama, 2015 (7.6, 7.10) | Thurman, Szejner-Sigal and McMillan 2019, Dryad 10.5061/dryad.c157v0v, CC0 | Counted by us for each site |
| The same zone in 1982 (7.10) | Mallet 1986 | Our fit to counts printed in a table |
| 22 samples of marine snails (7.5) | Example file of the R package genepop, CeCILL-2; field work of Johnson and Black 1995 | Our computed ratios only; no genotypes shipped |
| Fates of mutants at a front (7.9) | Edmonds and others 2004 | Printed shares, set beside our own smaller model and labelled so |
| All simulated populations | Our own calculations with stated seeds | Marked as simulated |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Felsenstein 2019, Theoretical Evolutionary Genetics (free from the author)](https://felsenst.github.io/pgbook/pgbook.pdf) | 7.2, 7.5, 7.6, 7.7 | IV.11-IV.12 (pp. 201-211) and VII.5-VII.6 (pp. 299-314) | `c205439d1efed09521ac1fceb092d4c9bd465a4fac1d835179015f727cc2e88e` |
| [Holsinger and Weir 2009, Genetics in geographically structured populations (Nat Rev Genet 10:639, author manuscript)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4687486/) | 7.1, 7.3 | definitions, eqs 3-7, Box 3, estimation and migration sections | `0b8c54ff29ac309c4f4f854c0095b9edbb4a86ad966c3bf3231dc01c33d5096b` |
| [Jost and others 2018, Differentiation measures for conservation genetics (Evol Appl, CC BY)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6050183/) | 7.1, 7.3 | abstract, equations for GST and D and nearby text | `5e43f75b99b6cf243ecfe07fde20d3a334554ca95a84a65e86c9d3fb27f561ab` |
| [Jost 2008, GST and its relatives do not measure differentiation (Mol Ecol)](https://doi.org/10.1111/j.1365-294X.2008.03887.x) | 7.1 | abstract only | `not recorded` |
| [Hedrick 2005, A standardized genetic differentiation measure (Evolution)](https://doi.org/10.1111/j.0014-3820.2005.tb01814.x) | 7.1 | abstract only | `not recorded` |
| [Edge, Ramachandran, Rosenberg 2022, Celebrating 50 years since Lewontin's apportionment of human diversity (Phil Trans R Soc B 377:20200405, CC BY)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9014183/) | 7.1 | most of sections 2 and 3 | `353f2ab7d61eaf02cf1e8c7b8f29665ed3ed24d2544233be9e1802a9177f1caa` |
| [Edwards 2003, Human genetic diversity: Lewontin's fallacy (BioEssays)](https://doi.org/10.1002/bies.10315) | 7.1 | abstract only | `not recorded` |
| [American Association of Biological Anthropologists, Statement on Race and Racism](https://bioanth.org/about/aaba-statement-on-race-racism/) | 7.1 | paragraphs on genomic variation | `eb81a721f36d866442ec443c5897e64c20476487b7e364b5112494469ca68557` |
| [Whitlock and McCauley 1999, Indirect measures of gene flow and migration: FST is not 1/(4Nm+1) (Heredity 82:117-125)](https://www.nature.com/articles/6884960.pdf) | 7.2, 7.3 | assumptions, simulation of Nm estimates, conclusions; other pages skimmed | `14c2ec8d3d422b79ee4323f129bf66850deb1e62c4bf1c8c1b3db326987a91e2` |
| [Spieth 1974, Gene flow and genetic differentiation (Genetics 78:961)](https://doi.org/10.1093/genetics/78.3.961) | 7.4 | abstract only | `not recorded` |
| [Mills and Allendorf 1996, The One-Migrant-per-Generation Rule in Conservation and Management (Conserv Biol 10:1509)](https://doi.org/10.1046/j.1523-1739.1996.10061509.x) | 7.4 | abstract only | `not recorded` |
| [Wang 2004, Application of the One-Migrant-per-Generation Rule to Conservation and Management (Conserv Biol)](https://doi.org/10.1111/j.1523-1739.2004.00440.x) | 7.4 | abstract only | `not recorded` |
| [Rousset 1997, Genetic differentiation and estimation of gene flow from F-statistics under isolation by distance (Genetics 145:1219)](https://doi.org/10.1093/genetics/145.4.1219) | 7.5 | abstract only | `not recorded` |
| [genepop R package 1.2.17: manual and example data](https://cloud.r-project.org/src/contrib/genepop_1.2.17.tar.gz) | background | manual options 6.5-6.6; file PEL1600withCoord.txt | `9071655bda9ee59d68840fed3202a20303eca13b0bc426a33250156e542d7d47` |
| [Haldane 1948, The theory of a cline (J Genet 48:277-284)](https://www.ias.ac.in/article/fulltext/jgen/048/03/0277-0284) | 7.6 | pp. 277-283 through poor OCR; key constants recomputed | `d22a6ea51c33e7f4ea25f2fe28da38a7385d74f2921402f3d93b43c3529563d1` |
| [Slatkin 1973, Gene flow and selection in a cline (Genetics 75:733)](https://doi.org/10.1093/genetics/75.4.733) | 7.6 | abstract only | `not recorded` |
| [Brunet and Derrida 1997, Shift in the velocity of a front due to a cut-off (Phys Rev E 56:2597), arXiv](https://arxiv.org/pdf/cond-mat/0005362) | 7.7 | abstract, introduction, main speed formula | `35f89f68202120fd646ca324ede3a185e81c6a5dd805672902e06594fa0836e4` |
| [Ebert and van Saarloos 2000, Front propagation into unstable states, arXiv](https://arxiv.org/pdf/cond-mat/0003181) | 7.7 | abstract only | `3543737320044900a32f6b8732c6c969a99c4fe1b96845f68eb347402111eed2` |
| [Roberts 2013, A simple path to asymptotics for the frontier of a branching Brownian motion (Ann Probab 41:3518), arXiv](https://arxiv.org/pdf/1106.4771) | 7.7 | introduction and Theorem 1 | `c0d37f821637b22a1043b4414f76c62ad764dfe6ce24d7f658be6a5f73bd82cd` |
| [Wright 1932, The roles of mutation, inbreeding, crossbreeding, and selection in evolution (Proc 6th Int Congr Genet 1:356-366), facsimile](http://www.esp.org/books/6th-congress/facsimile/contents/6th-cong-p356-wright.pdf) | 7.8 | pp. 363-366, as page images | `eae17f8e4db20f6b1d2790eb3c5a8ce9fc9934f180ef3d3b41f955e182c564f9` |
| [Coyne, Barton, Turelli 1997, A critique of Sewall Wright's shifting balance theory of evolution (Evolution 51:643)](https://doi.org/10.1111/j.1558-5646.1997.tb03650.x) | 7.8 | abstract only | `not recorded` |
| [Wade and Goodnight 1998, The theories of Fisher and Wright in the context of metapopulations (Evolution 52:1537)](https://doi.org/10.1111/j.1558-5646.1998.tb02235.x) | 7.8 | abstract only | `not recorded` |
| [Wade 2013, Phase III of Wright's shifting balance process and the variance among demes in migration rate (Evolution, author manuscript)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3673033/) | 7.8 | abstract, introduction, part of discussion | `ad5ce27bd43f28501270f216829a08d0ec25f662b7f54011d042e22f3116749d` |
| [Barton 2016, Sewall Wright on Evolution in Mendelian Populations and the Shifting Balance (Genetics)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4701094/) | 7.8 | the passage on whether the mechanism operates; rest skimmed | `ce5ec0e0b4656b427a8b3e2cadb52235cd8798edde22ebf4c5c70a18b60c44f1` |
| [Edmonds, Lillie, Cavalli-Sforza 2004, Mutations arising in the wave front of an expanding population (PNAS 101:975-979)](https://pmc.ncbi.nlm.nih.gov/articles/PMC327127/) | 7.9 | abstract, model, results, Table 1 | `c664736006ea3719c934e45d77306822f40b514bb62315e82ae13fc0cf012045` |
| [Klopfstein, Currat, Excoffier 2006, The fate of mutations surfing on the wave of a range expansion (Mol Biol Evol 23:482)](https://doi.org/10.1093/molbev/msj057) | 7.9 | abstract only | `not recorded` |
| [Hallatschek, Hersen, Ramanathan, Nelson 2007, Genetic drift at expanding frontiers promotes gene segregation (PNAS 104:19926)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2148399/) | 7.9 | most of main text and methods | `d634647bd90a044c7a1fe6fc1c60f5c271a5985e708a506c633f58f8a2f22320` |
| [Korolev, Avlund, Hallatschek, Nelson 2010, Genetic demixing and evolution in linear stepping stone models (Rev Mod Phys 82:1691, author manuscript)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2975585/) | 7.9 | skimmed: introduction and scattered paragraphs | `48bb26dd6950523f86620d5f006b98ffe77bdc171bcce71650b7d459a0c631f3` |
| [Barton 1979, The dynamics of hybrid zones (Heredity 43:341-359)](https://www.nature.com/articles/hdy197987.pdf) | 7.10 | pp. 341-351, equations checked on page images; rest skimmed | `5a7d876f9b8862d77a1a6099ada9eab756769cbaeb694beb7acf93db3da2bcf7` |
| [Szymura and Barton 1986, Genetic analysis of a hybrid zone between the fire-bellied toads near Cracow (Evolution 40:1141)](https://doi.org/10.1111/j.1558-5646.1986.tb05740.x) | 7.10 | abstract only | `not recorded` |
| [Szymura and Barton 1991, The genetic structure of the Bombina hybrid zone (Evolution 45:237)](https://doi.org/10.1111/j.1558-5646.1991.tb04400.x) | 7.10 | abstract only | `not recorded` |
| [Brumfield, Jernigan, McDonald, Braun 2001, Evolutionary implications of divergent clines in an avian (Manacus) hybrid zone (Evolution 55:2070)](https://doi.org/10.1111/j.0014-3820.2001.tb01322.x) | 7.6 | abstract only; data through the hzar package | `not recorded` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-popgen7*.test.mjs` | 27 tests: two estimators against a separate program, exact recursions, chances that a deme lacks an allele, slopes with distance, cline widths for each model, critical patch, wave speeds, valley crossing, sector borders, speeds of zones pushed in three ways, fits to both butterfly samples, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs popgen/7 --modes --quiet` | 10 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 120 settings: no script error, broken number, overflow or empty picture |
| Share links | 100 links made in one page and opened in another: every setting and readout the same |
| Looking | All 27 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Two reviewers and a source check raised 28 findings, and a look at all pictures raised one group of layout faults for each of the two authors. Other agents reproduced each one before changing anything; all 30 were upheld and repaired. The most serious:

- **7.10:** an island of one type did not shrink at the opening setting although text and law said it does; a border could leave the map without any push while the page said it stayed.
- **7.5:** the exact curve was one generation ahead of the simulated points beside it, and the lower end of a range for the snails was 0.2 where it is about 0.
- **7.6:** the limit for ruling a cline out was too strict for a cline whose centre and width are set by hand; a coefficient above 1 was called impossible for a model in which it is possible.
- **7.2:** with a pool that never changes, the page plotted a different quantity under the same name; an “expected” value was not the average that runs give.
- **7.8:** the added assumption used a fixed strength that was told nowhere.
- **7.9:** the default run contradicted the statement that few new variants reach a large share; the statement now gives our own numbers and those of the larger published model.
- **All of 7.1 to 7.5:** symbols such as F_ST stood in raw form in readouts and labels.

## Limits

Three butterfly samples (1982, about 1999 and 2015) come from different works; the page keeps them apart. Two printed formulas were corrected here after our own derivation and simulation (7.7, the delay of a wave; 7.10, the speed of a pushed zone), and the pages say so. Several papers were read as abstracts only and are marked. No view uses data on people, and the pages make no claim about human groups beyond what the cited surveys say.
