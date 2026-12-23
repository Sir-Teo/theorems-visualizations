# EPI7: Statistics for epidemiology

Six lessons with interactive views, 18 modes. Lesson 7.10 was written earlier; it was [corrected](wave-epi7-paper.md) [twice](wave-epi7-paper2.md) while these were made. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Three magnesium trials (7.2) | R package metadat, GPL (≥ 2), after a Cochrane review that was not read | Four counts for each trial |
| Smoking in Whickham (7.3) | R package SMPracticals, GPL (≥ 2), after Appleton and others 1996 | Counts by age band |
| Alcohol and cancer in Ille-et-Vilaine (7.3, 7.4) | R (dataset esoph), after Breslow and Day 1980 | Counts by age band |
| Light babies in Springfield 1986 (7.3, 7.4) | R package MASS, GPL-2 or GPL-3 | Counts by group; no row of a single person |
| 79 tumours of the womb lining (7.4) | R package detectseparation, GPL-3 | One table of counts |
| 73 and 21 pairs of studies (7.8) | R package ReplicationSuccess, whose documentation states CC0 for these sets | Effect sizes and errors |
| Repeated results in cancer biology (7.8) | Errington et al. 2021, eLife, CC BY 4.0 | Counts of Table 1 |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Greenland et al. 2016, Statistical tests, P values, confidence intervals, and power: a guide to misinterpretations (Eur J Epidemiol), CC BY 4.0](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=4877414) | 7.1, 7.2 | Full text searched; the sections on P values, on confidence intervals and on power read in most parts | `3b1dab17cc7821d66d2465f3241d27e12c7f7bdfead33d229630a305d19ad6b8` |
| [Rafi & Greenland 2020, Semantic and cognitive tools to aid statistical science: replace confidence and significance by compatibility and surprise …](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=7528258) | 7.2 | Abstract, the worked example, the S-value sections and the start of Table 1 | `1a8e42b09828004623e0faa1a5e223a3b58f6ac700c22f56e7d1b286cf971c1e` |
| [Morey et al. 2016, The fallacy of placing confidence in confidence intervals (Psychon Bull Rev)](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=4742505) | 7.1 | Abstract and the paragraphs that state the fallacies | `141792b34107459d6352122b024f0fb5bd54f94267104a9fa6c499b8c56df49e` |
| [Fleiss 1978, Confidence Intervals for the Odds Ratio in Case-Control Studies: The State of the Art (US DOE report COO-2874-45)](https://www.osti.gov/servlets/purl/6087393) | 7.1 | Whole report (scan with OCR errors) | `2c218482cf1d4df1cb42b79d415074a9557af2a103bf1cac2cb4617da3557541` |
| [Breslow & Day 1980, Statistical Methods in Cancer Research I, IARC Sci. Publ. 32, chapter 4](https://publications.iarc.who.int/download/SP32_vol1-4.pdf) | 7.1, 7.3 | Book pp. 131-146; Table 4.3 (p. 145), p. 144 and p. 146 read from page images | `630ad50fced131136500152cc340914f9a4d9c3c9e55fea96de744bab2f5e3cc` |
| [Breslow & Day 1980, IARC Sci. Publ. 32, chapter 6 (logistic regression for large strata)](https://publications.iarc.who.int/download/SP32_vol1-6.pdf) | 7.4 | Table 6.2 (p. 212) from the page image and p. 213; the rest only searched | `2cd624b00d7c1c46ae37403fe10bd3788c7cfe74d3d11195bd2b7e95d17f6204` |
| [Stata Base Reference Manual, Epitab (interval methods, Mantel-Haenszel and Robins-Breslow-Greenland formulas)](https://www.stata.com/manuals/repitab.pdf) | 7.1, 7.3 | Technical note p. 30 and Methods and formulas pp. 57-59 | `b637dfe21365611b3ff6a132353a76a495c6ca0b64a2a2616b304f1312ddf838` |
| [Stata Base Reference Manual, logistic (low birth weight example)](https://www.stata.com/manuals/rlogistic.pdf) | 7.4 | Example 1 output | `556193b733a19dcaa1a19fc4d523db877ddc0bbcbe7e74f286be3c42562177c3` |
| [Stata Power manual, power twoproportions](https://www.stata.com/manuals/pss-2powertwoproportions.pdf) | 7.6 | Test options and Example 1 output only | `ee6380c8a5f0514a6d66ffd97ae20402f0975af757156008f9b5e7a8d1c4da9c` |
| [PubMed records and abstracts: Woolf 1955 (14388528), Robins-Breslow-Greenland 1986 (3741973), Mantel-Haenszel 1959 (13655060), Fagerland 2015 …](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=14388528,3741973,13655060,21996567,4023479,2195862,7661937,12401244,12210625,29020135,24068251,30946431,26940865,31346273,41922700,21727167&rettype=abstract&retmode=text) | 7.1, 7.2, 7.4, 7.8 | Abstracts only; Woolf, Mantel-Haenszel and Ioannidis 2019 have no abstract | `88dd5cc729c5eddb9b26caecff94a81cd0c0d15d1c53110b51465ef88cd4ffe8` |
| [American Statistical Association, press release of 7 March 2016 with the six principles on p-values](https://www.amstat.org/asa/files/pdfs/P-ValueStatement.pdf) | 7.2 | Whole release (this is not the journal article) | `5327785901ea402c063458e9d061b131a2f4a81c8a6d46fd9e217238b61f8ca9` |
| [ASA President's Task Force Statement on Statistical Significance and Replicability (Amstat News, 1 August 2021)](https://magazine.amstat.org/blog/2021/08/01/task-force-statement-p-value/) | 7.2 | Whole statement | `8d7d5af26e285819901f496cffc5c6a3ff482451858211f61411d71fef14b70e` |
| [Amrhein, Greenland & McShane 2019, Scientists rise up against statistical significance (Nature 567:305-307)](https://www.nature.com/articles/d41586-019-00857-9) | 7.2 | Free preview only (title, standfirst, first sentence); the rest is paywalled | `a5f9f04c4e305d85fb8c0ea0c8c094ce4319b156d537566f5d601f48742cb2cb` |
| [R package metadat 1.6-0 (dat.li2007, dat.egger2001: magnesium trials)](https://cran.r-project.org/src/contrib/metadat_1.6-0.tar.gz) | 7.2 | dat.li2007 help page and both data tables | `f5f2bb245d2241ed876e17b038c856732684f1884993546721b097b554c6e305` |
| [Rdatasets/mosaicData Whickham documentation](https://vincentarelbundock.github.io/Rdatasets/doc/mosaicData/Whickham.html) | background | Whole page | `6bee77b19b2f3f3eeed7e4b10f3c8b945ca111d39bea1b109dde59c4242cf36a` |
| [R package SMPracticals 1.4-3.2 (dataset smoking: Whickham women by age band)](https://cran.r-project.org/src/contrib/SMPracticals_1.4-3.2.tar.gz) | 7.3 | Help page of the dataset and the data | `52c47ad56496aabe51a8af45351362f0c9a04389e3658b3e10768bafe1bdc3c4` |
| [Rdatasets/MASS birthwt documentation](https://vincentarelbundock.github.io/Rdatasets/doc/MASS/birthwt.html) | 7.3, 7.4 | Whole page | `0b668702c408c23cb7ef5e4a6a7f4e2f0196cc3e9cfa25e7c990bf9ab0bae95a` |
| [R package detectseparation 0.5.0 (dataset endometrial)](https://cran.r-project.org/src/contrib/detectseparation_0.5.0.tar.gz) | 7.4 | Help page of the dataset and the data | `aaa08c308968ab7762a59075a7669b46c162c04d2ec9215670c4125342322fc9` |
| [Daniel, Zhang & Farewell 2021, Making apples from oranges (Biometrical Journal 63:528-557), CC BY 4.0](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=7986756) | 7.3, 7.4 | Abstract and section 1.1 | `5eef49483cd51a833be157e575096890b46e1bdd8d7580c85c2198b45045543e` |
| [Westreich & Greenland 2013, The Table 2 Fallacy (Am J Epidemiol)](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=3626058) | 7.4 | Abstract only (the API gives no body text) | `57c361551a022ecdd3d2f6b90c9ff2972b4ee9a86cf4ea787415f241116ceb03` |
| [Cramer 2002, The Origins of Logistic Regression (Tinbergen Institute Discussion Paper 2002-119/4)](https://papers.tinbergen.nl/02119.pdf) | 7.4 | Passages on Verhulst, Pearl and Reed, Berkson and Cox (decoded text) | `51416056bd24890edf3790399126c7aba3e3e4e23a27327a1487efe97b27aca0` |
| [Gelman & Carlin 2014, Beyond Power Calculations: Assessing Type S and Type M Errors (author's page)](https://sites.stat.columbia.edu/gelman/research/published/retropower_final.pdf) | 7.6 | pp. 641-647 in most parts, notes and appendix code p. 649-650 | `a95653e3dd41839aa1336167f2aaa923897dcba47a71deb5f85c28699614a4c9` |
| [Zhang et al. 2019, Post hoc power analysis: is it an informative and meaningful analysis? (General Psychiatry)](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=6738696) | 7.6 | Main text | `c0734d00985513aeafc6b161581d4c303585882f217adbd6cfe1740bae3590dd` |
| [Dumas-Mallet et al. 2017, Low statistical power in biomedical science (R Soc Open Sci), CC BY 4.0](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=5367316) | 7.6 | Methods and results passages | `6df40f22ea1e041c1f28afe3cf5c6a56ad2b7050fdd6eaaca3d674c59e34452d` |
| [Ioannidis 2005, Why Most Published Research Findings Are False (PLoS Med 2:e124), CC BY](https://journals.plos.org/plosmedicine/article/file?id=10.1371/journal.pmed.0020124&type=manuscript) | 7.8 | Summary, model, bias section and the start of the Table 4 paragraph | `9aeb9341307ea671da5b7b7efa94c8ad8b0a0a5f567a6883a3a85cb0c5c5a2d8` |
| [Goodman & Greenland 2007, Problems in the analysis (PLoS Med 4:e168), CC BY](https://journals.plos.org/plosmedicine/article/file?id=10.1371/journal.pmed.0040168&type=manuscript) | 7.8 | Whole letter | `280402adabe1b555d50a81ef77164a118c1f13fd4cfc71a31bbd16b0f8ead991` |
| [Ioannidis 2007, Author's reply to Goodman and Greenland (PLoS Med 4:e215), CC BY](https://journals.plos.org/plosmedicine/article/file?id=10.1371/journal.pmed.0040215&type=manuscript) | 7.8 | Whole letter | `2e3aacc201dc76738e56cc86e9bd761e1cdc319d3d53c7c3860209a9dd0808d9` |
| [Moonesinghe, Khoury & Janssens 2007, Most published research findings are false - but a little replication goes a long way (PLoS Med 4:e28), public …](https://journals.plos.org/plosmedicine/article/file?id=10.1371/journal.pmed.0040028&type=manuscript) | 7.8 | Model, results and Table 2 | `962508092eef92e54862eca6d3878121127968686bd50a3435ab2eec1168384f` |
| [Jager & Leek, Empirical estimates suggest most published medical research is true (arXiv 1301.3718, preprint of Biostatistics 2014)](https://arxiv.org/pdf/1301.3718) | 7.8 | Abstract, introduction, model and main result passages | `8e09e168c35056d91c25f81f6f3ed6a8a7a3adacb41002beaceacc8e6c57d583` |
| [Gelman & O'Rourke 2013/2014, discussion of Jager and Leek: Difficulties in making inferences about scientific truth (author's page)](https://sites.stat.columbia.edu/gelman/research/published/GelmanORourkeBiostatistics.pdf) | 7.8 | pp. 1-3 | `1dcddfdcf37b12c4e066a3eaa93c4094c2a0485ace566fa6d88f9d6d2e6cfee3` |
| [Open Science Collaboration 2015, Estimating the Reproducibility of Psychological Science (manuscript on OSF)](https://osf.io/download/phtye/) | 7.8 | Abstract and power passages; data file recounted by script | `274099f986a9556915733829b6d9c7bf83d2f36a4ef73933adb3249a16e00ace` |
| [Errington et al. 2021, Investigating the replicability of preclinical cancer biology (eLife 10:e71601), CC BY 4.0](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=8651293) | 7.8 | Abstract, results overview, Table 1 | `e6fcccfe22728ccee9dc2879b588ab794beb11499467272e53ffdbf0abbe038e` |
| [Tyner et al. 2026, Investigating the replicability of the social and behavioural sciences (Nature 652:143-150)](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=13456834) | 7.8 | Abstract, data-availability section | `3a086459a3ae26f2219594be97af929cc6f1e16ea8c9256d693fec928eb727df` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-epi7[ab]*.test.mjs` | 44 tests: exact coverage and power summed over every table, published intervals and p-values, Breslow and Day’s and Stata’s printed values, Firth’s fit by a second route, the ceilings of the formula of 7.8, and readouts and legends at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs epi/7 --modes --quiet` | 6 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 96 settings: no script error, overflow or broken number |
| Share links | 80 links reopened with the same readout |
| Looking | All 18 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,050 of 6,050 tests passed, run once over the six chapters TECH8, EPI7, GEO7, PHIL7, PSYCH7 and ASTRO7 together |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 272 of 272 passed in each theme |

## Defects found and repaired

Two reviewers and a source checker raised 33 findings, one of them twice. Other agents reproduced each one before changing anything; all were upheld and repaired. The most serious:

- **7.8:** “only designs given even odds beforehand reach 50%” is a remark on the examples in one paper, not a rule; the first view of the lesson refuted it. The method that counts false claims looked right only because the simulated data came from the very curve it fits; the reader can now choose real effects that do not.
- **7.2:** the lesson warns against treating 0.05 as a cliff, and one of its readouts did so. An example on medicines in pregnancy was removed, because it could alarm a reader and was not needed.
- **7.6:** studies without cases were dropped from the 200 dots without a word, and the histogram had a bar at values the formula cannot give.
- **7.3:** two verdicts on crude and pooled ratios were printed even where the numbers beside them said the opposite. The difference between 9.28 in Breslow and Day and 9.32 here is settled: it is a slip or a rounding in the book.
- **7.4:** a common outcome was called rare when the odds ratio was near 1.
- **Chapter summary:** repeating studies was said to measure how many findings are false.

## Limits

The packages with a GPL licence supply only counts here; whether their notices are enough for this site is a decision for its owner. The fit in 7.8 is simpler than that of Jager and Leek, as the page says. Woolf 1955, Katz 1978, Mantel and Haenszel 1959, Hoenig and Heisey 2001 and the technical paper of Goodman and Greenland were not read, and the references say so. Three links could not be confirmed because the sites refused or limited the request.
