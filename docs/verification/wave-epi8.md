# EPI8: Randomized trials and evidence synthesis

Nine lessons with interactive views, 27 modes, from Lind’s twelve men to the Cochrane logo. Lessons 8.1, 8.3 and 8.10 of the syllabus are aliases of finished lessons. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 107 patients of the streptomycin trial of 1948 (8.5, 8.12) | R package medicaldata, MIT licence (its text is in the data file); checked against the printed table | Counts |
| Twelve men of 1747 (8.4) | Lind 1753, public domain | Typed |
| 33 trials of streptokinase, 22 of magnesium, 13 of BCG vaccine, and 21 correlations (8.6, 8.8, 8.9) | The papers named on the pages, as tabulated in the R package metadat, GPL 2 or later | Counts of patients and events |
| Seven trials of the Cochrane logo (8.11) | R package rmeta, GPL 2 | Counts |
| Estimates of reviews and large trials (8.2, 8.7, 8.11) | The papers named on the pages | Cited numbers |
| Simulated trials | Our own runs with fixed seeds | Computed |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [James Lind, A Treatise of the Scurvy (Edinburgh, 1753), Internet Archive scan, OCR text](https://archive.org/stream/treatisescurvyt00lind/treatisescurvyt00lind_djvu.txt) | 8.4 | pp. 191-198 and 207-212 in full (OCR, long s read as f). Public domain. The page images were not opened. | `5b30d944bff0c05eb1cca88dcbdb987d7ddf27c03c5453c88cc1653ea732a5cc` |
| [One page of a later modern-type reprint of Lind's Treatise (p. 144), hosted at the University of Helsinki](https://www.mv.helsinki.fi/home/hemila/history/Lind_p144.pdf) | background | first half of the page text | `4f8393a16a3b5308f37448321cfde9c3cc24b0f30a35320ccdaf71cc6c687a6e` |
| [I. Milne, Who was James Lind, and what exactly did he achieve? James Lind Library (also J R Soc Med 2012;105:503-508)](https://www.jameslindlibrary.org/articles/who-was-james-lind-and-what-exactly-did-he-achieve/) | 8.4 | nearly all of the article text. The library states CC BY 4.0 where not otherwise indicated. | `ec3b825daac7dce0b131b39bfe555ebd8bcb5da3aa848bfccf651f6c3176b6f7` |
| [U. Troehler, James Lind and scurvy: 1747 to 1795, James Lind Library (also J R Soc Med 2005;98:519-522)](https://www.jameslindlibrary.org/articles/james-lind-and-scurvy-1747-to-1795/) | 8.4 | whole article; CC BY 4.0 | `3d83f40be38f18ea8f5af790fd79ec73b666324f8c24f45156499450be7bc47c` |
| [J. H. Baron, Sailors' scurvy before and after James Lind - a reassessment, Nutrition Reviews 67:315-332](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=TITLE:%22Sailors%27%20scurvy%20before%20and%20after%20James%20Lind%22&format=json&resultType=core) | 8.4 | abstract only | `437b757edb7692d0d6cfec48f3f33fb41cafc9d2625fa98a2a8c49c5e09ad1f9` |
| [M. Bartholomew, James Lind's Treatise of the Scurvy (1753), Postgrad Med J 78:695](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:12496338&format=json&resultType=core) | 8.4 | abstract only | `30b97f06e867927cf6879fe3bc754ae0d050d5f518fa4154a8432c6d2e272d06` |
| [A. Yoshioka, Use of randomisation in the MRC's clinical trial of streptomycin, BMJ 317:1220-1223](https://pmc.ncbi.nlm.nih.gov/articles/PMC1114162/) | 8.5 | whole article (the two tables reproduced from the 1948 paper are images and were not opened) | `f1d0836aeb0496197b930ddb7c799931b74891f4c04cbcdaa88bfef8be087c81` |
| [R. Doll, Controlled trials: the 1948 watershed, BMJ 317:1217-1220](https://pmc.ncbi.nlm.nih.gov/articles/PMC1114161/) | 8.5, 8.12 | most of the article | `fa6a328c7145a61455b897e2d4331e5128d6d8bfbb93872da6b2d50abe4be6c6` |
| [J. Crofton, The MRC randomized trial of streptomycin and its legacy: a view from the clinical front line, J R Soc Med 2006](https://pmc.ncbi.nlm.nih.gov/articles/PMC1592068/) | 8.5, 8.12 | whole article | `14da3acd0e254e2faf3257fd10962fc35856e7bad2a33c643346a7f43b983d4d` |
| [P. D'Arcy Hart, A change in scientific approach: from alternation to randomised allocation in clinical trials in the 1940s, BMJ 1999](https://pmc.ncbi.nlm.nih.gov/articles/PMC1116443/) | 8.5 | whole article | `da32cb9c021dc1a97c12e3a0c1873bd7b5445fe502d93bb0010c2b2f6d6467d8` |
| [I. Chalmers, Why the 1948 MRC trial of streptomycin used treatment allocation based on random numbers, James Lind Library](https://www.jameslindlibrary.org/articles/why-the-1948-mrc-trial-of-streptomycin-used-treatment-allocation-based-on-random-numbers/) | 8.5 | whole article; CC BY 4.0 | `36f302063d56c28073264a60be1778fdfd80c1c8c6e9e3ea6b19d6af1eb3f4ad` |
| [Chalmers, Dukan, Podolsky, Davey Smith, The advent of fair treatment allocation schedules in clinical trials, James Lind Library](https://www.jameslindlibrary.org/articles/the-advent-of-fair-treatment-allocation-schedules-in-clinical-trials-during-the-19th-and-early-20th-centuries/) | 8.5 | passages on alternation, the MRC and Hill; CC BY 4.0 | `0e94e1fa557de72d8cb6bea728cb6baef5344bcbe9d0b576b51e8d2c9da7f372` |
| [R package medicaldata 0.2.0, strep_tb (reconstruction of the 1948 tables)](https://cran.r-project.org/src/contrib/medicaldata_0.2.0.tar.gz) | 8.12 | manual page and data; licence MIT | `56dab0c6078e6f9a9f183427a4481c5497e5d107b795bf965cc7ce4ac4c39236` |
| [Hrobjartsson et al., Observer bias in randomised clinical trials with binary outcomes, BMJ 2012;344:e1119](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:22371859&format=json&resultType=core) | 8.2 | abstract only (bmj.com denied) | `f05b7434ac9292119bd0ce424f62b05b1158f5e9ac21a20057eff9ac725445a4` |
| [Hrobjartsson et al., Observer bias ... measurement scale outcomes, CMAJ 2013;185:E201](https://pmc.ncbi.nlm.nih.gov/articles/PMC3589328/) | 8.2 | abstract, results, Table 2; the per-trial values are in an image (Figure 2) and were not read | `0fdedad8410d776e47a14f6d64f4efdb6b4e3835ec4c4063da90855008e687b0` |
| [Hrobjartsson et al., Observer bias ... time-to-event outcomes, Int J Epidemiol 2014](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:24448109&format=json&resultType=core) | 8.2 | abstract only | `36a7c70b8071c2e7fff93296aa1ed61efbf57d329ce329c38440e2cbfa4bee80` |
| [Empirical evidence of observer bias in randomized clinical trials: updated and expanded analysis (2025), PMID 40258524](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:40258524&format=json&resultType=core) | 8.2 | abstract only | `not recorded` |
| [Moustgaard et al., Impact of blinding on estimated treatment effects (MetaBLIND), BMJ 2020;368:l6802](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7190062/fullTextXML) | 8.2 | abstract, main results, discussion, conclusion; marked open access in Europe PMC, exact licence not noted | `94f728a8d5a3e09776c5bca9f8852461c5cf4ebf3d011ea71c3c28940ea2669f` |
| [Hrobjartsson and Gotzsche, Is the placebo powerless? N Engl J Med 2001](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:11372012&format=json&resultType=core) | 8.2 | abstract only | `4c2c4e70eefbf402c50f832217c9b7ca3794b15f47812517a49b0f1bda82ba0d` |
| [Hrobjartsson and Gotzsche, Placebo interventions for all clinical conditions, Cochrane Database 2010, CD003974.pub3](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:20091554&format=json&resultType=core) | 8.2 | end of the results and conclusions of the abstract | `ecb0096969df1793bd707116ed31f8eb0b865562915d507930efadb4513da2c4` |
| [Kienle and Kiene, The powerful placebo effect: fact or fiction? J Clin Epidemiol 1997](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:9449934&format=json&resultType=core) | 8.2 | abstract only | `not recorded` |
| [Kaptchuk et al., Placebos without deception, PLoS ONE 2010;5:e15591](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0015591) | 8.2 | methods, results, discussion passages; open access | `926f3672e09bda1a48e1115a5f695682e7f9404a649d66bb2f7b54ee7c79cb8b` |
| [von Wernsdorff et al., Effects of open-label placebos in clinical trials, Sci Rep 2021](https://www.nature.com/articles/s41598-021-83148-6) | 8.2 | abstract, risk of bias, sensitivity analyses, discussion passages; an author correction exists (doi 10.1038/s41598-021-96604-0) and was not read | `3f191041c5976323ddad866eb8d603f7feeb04c09075399923a98fd14663c6fe` |
| [Cochrane Handbook, chapter 23: variants on randomized trials](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-23) | 8.6 | cluster sections 23.1.x and crossover sections 23.2.x, by passages | `9b7e1fd5b64848cdfeab973b1aba50d7f720cf2b72e703d0ad3fa83a830b8578` |
| [Cochrane Handbook, chapter 10: analysing data and undertaking meta-analyses](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-10) | 8.8, 8.9 | passages on inverse variance, Peto, I2, random effects, HKSJ and prediction intervals | `f59e2311db781e17fd848342408c013bf2ba51a7d88d724662d658a08d1ed1d8` |
| [P. R. Freeman, The performance of the two-stage analysis of two-treatment, two-period crossover trials, Stat Med 1989](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:2616932&format=json&resultType=core) | 8.6 | abstract only | `a51d21023ba90172a21cd20f4f47ae85e6c6bf3f407bc44daca264ccf07c7b2d` |
| [Adams et al., Patterns of intra-cluster correlation from primary care research, J Clin Epidemiol 2004](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:15485730&format=json&resultType=core) | 8.6 | abstract only | `2354bdda8cc13ad34faa1d4fb335668db8b713e566ba6b5c7520a203ec4f5213` |
| [Eldridge, Ashby, Kerry, Sample size for cluster randomized trials: effect of coefficient of variation of cluster size, IJE 2006](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:16943232&format=json&resultType=core) | 8.6 | abstract only | `f73f043c4c5093a5f27e52e5cd78e6975d76aa9beefeb4e0d130276f080305c3` |
| [Puffer, Torgerson, Watson, Evidence for risk of bias in cluster randomised trials, BMJ 2003;327:785 (White Rose repository copy)](https://eprints.whiterose.ac.uk/41/1/785.pdf) | 8.6 | abstract and opening | `4110ce941b8098cd048f1fb5f401bc149b326757146ed952bccaa668055bd146` |
| [Althabe et al., ACT cluster-randomised trial, Lancet 2015 (author manuscript in PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4420619/) | 8.6, 8.11 | statistics, results, Table 5, discussion | `dd618b75794a8e78b129034687243df37160baee84de5a2030a26a0c83965578` |
| [WHO ACTION Trials Collaborators, Antenatal dexamethasone for early preterm birth in low-resource countries, NEJM 2020 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7660991/) | 8.7, 8.11 | abstract, statistics, stopping, discussion | `6e4caa2001a18d8232afdf6a1b4a606f5ab81f6da97396895d7854bdc38c01ca` |
| [BMC Medical Research Methodology 2003;3:15 (review of multiple testing and sequential methods), Table 2 after Armitage et al. 1969](https://link.springer.com/content/pdf/10.1186/1471-2288-3-15.pdf) | 8.7 | Table 2 and surrounding text | `fbbdc54660c895f3c69e6d0f6b920d5e92fa03ba8fd459a8ce6d626ef0249c2d` |
| [Clinical Biostatistics lecture notes (bookdown, C. Micheloud), chapter 11: sequential methods](https://bookdown.org/charlotte_micheloud93/Clinical_Biostatistics/Ch11.html) | 8.7 | tables of nominal levels and gsDesign output | `0ab65848a734870af56578d96bde796cfa06ab9e96dce4775c24b42a907e45b7` |
| [SAS/STAT User's Guide, SEQDESIGN overview](https://support.sas.com/documentation/cdl/en/statug/63962/HTML/default/statug_seqdesign_sect003.htm) | 8.7 | overview of boundary methods | `79756c5e79e002ce178cb1386a22d13006d0715d196eb7327962501a0c655918` |
| [O'Brien and Fleming, A multiple testing procedure for clinical trials, Biometrics 1979](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:497341&format=json&resultType=core) | background | abstract only | `87f383ef51c8d5f5f4f170e04050caa7d1c27492e7648307cc2c4bf8a0ee834b` |
| [Bassler et al., Stopping randomized trials early for benefit and estimation of treatment effects, JAMA 2010](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:20332404&format=json&resultType=core) | 8.7 | abstract only | `ac48eef257aa2bcdb0ed911821dbbfe54666464d2be6276bccab40fcdd5889dc` |
| [R package metadat 1.6-0 (dat.bcg, dat.lau1992, dat.li2007, dat.egger2001, dat.curtin2002)](https://cran.r-project.org/src/contrib/metadat_1.6-0.tar.gz) | 8.6, 8.8, 8.9 | five data files and manual pages for bcg, lau1992, curtin2002; licence GPL (>= 2) | `f5f2bb245d2241ed876e17b038c856732684f1884993546721b097b554c6e305` |
| [R package rmeta 3.0, data set cochrane ('Data for Cochrane Collaboration logo')](https://cran.r-project.org/src/contrib/rmeta_3.0.tar.gz) | 8.11 | data and manual page; licence GPL-2 | `b9f9d405935cffcd7a5697ff13b033f9725de45f4dc7b059fd68a7536eb76b6e` |
| [Colditz et al., Efficacy of BCG vaccine, JAMA 1994](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:8309034&format=json&resultType=core) | 8.9 | abstract only | `f242365b08349fc0e020294da384ec7cad7575e3dd81efee5b9c1d7cd6024151` |
| [Lau et al., Cumulative meta-analysis of therapeutic trials for myocardial infarction, NEJM 1992](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:1614465&format=json&resultType=core) | 8.8 | abstract only | `75cf5396ccbab96b1e7f23cc99629534ef0f4f2d97b784932ea71e1a71973d72` |
| [Ruecker et al., Undue reliance on I2 in assessing heterogeneity may mislead, BMC Med Res Methodol 2008;8:79](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC2648991/fullTextXML) | 8.9 | abstract, definitions, example; open access | `ca0882a2b1d4c3c35cba6c9f735209c5ff0a915c4f020af2d8940bf1b9a53958` |
| [IntHout, Ioannidis, Borm, The HKSJ method ..., BMC Med Res Methodol 2014;14:25](https://pmc.ncbi.nlm.nih.gov/articles/PMC4015721/) | 8.9 | abstract | `2b25a6952f453393ac809bec767e7fa811a0b06b9417ad07dc825e9a20bd5cdf` |
| [IntHout et al., Plea for routinely presenting prediction intervals in meta-analysis, BMJ Open 2016](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:27406637&format=json&resultType=core) | 8.9 | abstract | `6153c03a3f33b316e30c7d0b40e38f4f4c5527ab415ccb161678e4cbacc993a5` |
| [DerSimonian and Laird, Meta-analysis in clinical trials, Control Clin Trials 1986](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:3802833&format=json&resultType=core) | background | abstract | `b10fd59c0da68a0ee0b06768e2280aad9982e19a0896f8004678fe08f6d9ede4` |
| [Harding and Crowther, A history: antenatal corticosteroids, O&G Magazine 21(1), 2019](https://www.ogmagazine.org.au/21/1-21/a-history-antenatal-corticosteroids/) | 8.11 | most of the article | `72d5c0229dc48dd2c09c17b76bcfb711132f995ca284ba16a000c6a77f8c1d1f` |
| [G. C. Liggins, This Week's Citation Classic, Current Contents 13, 29 March 1982](https://garfield.library.upenn.edu/classics1982/A1982NF37800001.pdf) | 8.11 | most of the one-page commentary | `9f6fd8b2e30cb802e32ab846f30560534bd9a9cbda5f580eb739b8f5afc0ccc1` |
| [I. Chalmers, Should the Cochrane logo be accompanied by a health warning? BMJ blog, 18 Oct 2016](https://blogs.bmj.com/bmj/2016/10/18/iain-chalmers-should-the-cochrane-logo-be-accompanied-by-a-health-warning/) | 8.11 | whole post | `60a26a19a341719963262fd1deef20b2ada9c9e34f97b382c0c1b878e6808d48` |
| [Cochrane, Featured review: antenatal corticosteroids (on the logo)](https://www.cochrane.org/about-us/news/featured-review-antenatal-corticosteroids-accelerating-fetal-lung-maturation-women-risk-preterm) | 8.11 | main text | `41260634ff5a4e3afbc3ffc8c445be0135fc9c92e52a20dfe5e714adbd45470c` |
| [Crowley, Chalmers, Keirse, The effects of corticosteroid administration before preterm delivery, BJOG 1990](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:2137711&format=json&resultType=core) | 8.11 | abstract only | `05bf12b48c6cdc581a9189b59c0762ac5085b6e00398cb830e086c374d82c7cc` |
| [NIH Consensus Development Panel, Effect of corticosteroids for fetal maturation on perinatal outcomes, JAMA 1995;273:413](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:7823388&format=json&resultType=core) | 8.11 | abstract only | `947db14219e5ac5786fc4d88dbc7e977fa1230f327e4472e359d55fa7a4464a8` |
| [McGoldrick et al., Antenatal corticosteroids ..., Cochrane Database 2020, CD004454.pub4](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:33368142&format=json&resultType=core) | 8.11 | first part of the abstract | `c259f69923863f2bd6f4e351f1aa11b065c4b9450b0e8875c49cfd68bc199ea3` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-epi8*.test.mjs` | 54 tests: four kinds of interval against published values, exact and simulated chances, the door that lets the sicker through, design effect and sizes of cluster trials, carry-over, limits for repeated looks against printed tables, all tables of trials against their sources, three ways of pooling, spread between trials, all 5,040 orders of the logo’s trials, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs epi/8 --modes --quiet` | 9 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 108 settings: no script error, broken number, overflow or empty picture |
| Share links | 90 links reopened: no text differs; in two, only the unrounded position of a slider differs |
| Looking | All 27 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards after integration | 6,854 tests, 6,854 passed, 0 failed (NT 7, ML 9 and EPI 8 together; run from a clean clone of the integrated commit) |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 0 routes with errors |

## Defects found and repaired

Three reviewers and a source check raised 41 findings, and a look at all pictures raised one group of layout faults for each of the three authors. Other agents reproduced each one before changing anything; all were upheld and repaired. The most serious:

- **8.5:** “first in what sense?” named wrong winners, because earlier trials described in one of its own sources were left out.
- **8.2:** the text said that errors of an assessor cancel; in an odds ratio they pull it towards 1. It also called a comparison fair that its own third mode shows is not.
- **8.7:** an article of 2008 was presented as a reply to a study of 2010.
- **8.8:** the text said that patients of one hospital are never compared with those of another; in trials with many hospitals they are.
- **8.9:** an interval for a new trial was narrower than the one for the mean, which cannot be; “to none” hid that its upper end means harm.
- **8.11:** two shares that measure different things were compared, and a later analysis by the authors of ACT was left out.
- **8.12:** the story told at one step contradicted the picture above it.

## Limits

The pages explain methods and history and give no medical advice. Four small tables come from R packages under the GPL. They hold counts printed in medical papers; whether the owner wants to keep them on these terms or retype them from the papers is the owner’s decision. The words of several studies are known only from abstracts, and the pages say which. Links were requested once each.
