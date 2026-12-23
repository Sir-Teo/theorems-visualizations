# CLIMATE8: Ice ages and past climates

Twelve lessons with interactive views, written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.** Lesson 8.13 was written earlier; its pointers were corrected in [a step of its own](wave-climate8-paper.md).

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| The orbit for 800,000 years (8.1, 8.2, 8.3, 8.12) | Trigonometric series of Berger 1978, coefficients read from the climate model code CIME (its licence text is linked in the model file) | Published coefficients only; the curves are computed here |
| Orbit and sunlight for two million years (8.5, 8.7) | Berger and Loutre 1991, read from the R package palinsol 1.0, MIT licence | Computed once every 1,000 years |
| Milankovitch’s tables (8.12) | Kanon der Erdbestrahlung, 1941, scan of the Faculty of Mathematics library, Belgrade | Numbers read from page images. One page (94,000 to 190,000 years) is missing from the scan |
| Oxygen isotopes of the deep sea, LR04 (8.3 to 8.5, 8.7, 8.8, 8.12) | Lisiecki and Raymo 2005, PANGAEA 701576, CC BY 3.0 | Cut and rounded |
| Dates of twelve deglaciations that do not use the orbit (8.3) | Huybers 2007, NOAA contribution 2006-075. **The file states no licence**; it asks for citation | Only the 12 dates and their errors |
| Sea level, deep-sea temperature, one core (8.4, 8.5) | PANGAEA 979830 (CC BY 3.0), 979984 (CC BY 4.0), 786178 (CC BY 3.0) | Cut and rounded |
| Ice cores: CO₂, temperature, ages, gases, Greenland (8.6, 8.8, 8.11) | PANGAEA 824888, 824889, 824891, 824893, 683655, 876009, 876013, 876014 (CC BY 3.0), 990377 (CC BY 4.0) | Averaged in steps |
| Five cores of the warm event 56 million years ago (8.9) | Zachos et al. 2005, PANGAEA 772051, CC BY 3.0; water depths and isotope shifts of Bralower et al. 2018, PANGAEA 896840, CC BY 4.0 | Lime, δ¹³C and the 20 sizes of the shift |
| Limits of the habitable zone (8.10) | Kopparapu et al. 2013 and 2014 | Printed coefficients; curves read from the vector lines of a figure |
| Planets (8.10) | NASA Exoplanet Archive, table `pscomppars`, 23 December 2026, with its requested acknowledgement | Small planets near the zone |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Lisiecki & Raymo 2005, A Pliocene-Pleistocene stack of 57 globally distributed benthic d18O records, Paleoceanography 20, PA1003](https://lorraine-lisiecki.com/LisieckiRaymo2005.pdf) | 8.3, 8.12, 8.4, 8.5, 8.7 | abstract, sections 2, 4, 5, 5.2, 7.1-7.2 (author's page) | `888d94189c94e9770904cd4c60ae655cd48839d100d0e234c9a9d75bc7d5ae4c` |
| [Berger 1978 trigonometric series as coded in NCAR/CIME shr_orb_mod.F90 (47 obliquity, 19 eccentricity, 78 precession terms)](https://raw.githubusercontent.com/ESMCI/cime/cime5.8.0/src/share/util/shr_orb_mod.F90) | 8.1, 8.2, 8.3, 8.12 | full coefficient tables, header comments, algorithm | `c09f713334bcbcd5c02f7e19b0fb581fb3acfb191e96fe7e2ec24ee64c71ad9c` |
| [IMCCE Astronomical Solutions for Earth Paleoclimates (La2004, La2010) landing page and La2004 README](https://vo.imcce.fr/insola/earth/online/earth/earth.html) | 8.1 | landing page and README.TXT | `698dcd375354676f7fb58644ceae3f97779206a0bf217455264ac7b8dd7777bf` |
| [Huybers 2006, Early Pleistocene glacial cycles and the integrated summer insolation forcing, Science 313, 508](https://phuybers.sites.fas.harvard.edu/Doc/Huybers_Science2006.pdf) | 8.3 | full paper | `e5167805b23e27833be3fe3aef5ae8cbbda6545e7668b2ca830219728eb07958` |
| [Huybers & Wunsch 2005, Obliquity pacing of the late Pleistocene glacial terminations, Nature 434, 491](https://phuybers.sites.fas.harvard.edu/Doc/Huybers_Nature2005.pdf) | 8.2, 8.5 | full paper | `50160665e17a4b47bb61bdc24e88207b5294330aba44a1481b8cfcb551d97b4c` |
| [Huybers 2007, Glacial variability over the last two million years: an extended depth-derived agemodel, QSR 26](https://phuybers.sites.fas.harvard.edu/Doc/Huybers_QSR2007.pdf) | 8.3, 8.5, 8.7 | abstract, age model and phase results | `a1cb1783fb48a71b763796af6024dda71bdb13438165ac7f07ad4428f7e32ef7` |
| [Huybers 2011, Combined obliquity and precession pacing of late Pleistocene deglaciations, Nature 480](https://phuybers.sites.fas.harvard.edu/Doc/Huybers_Nature2011.pdf) | 8.3, 8.7 | abstract and main text | `6f53d40c02298e77cbcdb837c1ec49b44b36d986ceb4100d94c8c13634e4a5ce` |
| [Lisiecki 2010, Links between eccentricity forcing and the 100,000-year glacial cycle, Nature Geoscience](https://lorraine-lisiecki.com/Lisiecki10_NG.pdf) | 8.7 | abstract, main text, equation 1 | `bfe4670cede63e68078c45d9565a9bc75c0696b4c3292c35103361365130db2b` |
| [Tzedakis et al. 2017, A simple rule to determine which insolation cycles lead to interglacials, Nature 542 (UCL repository, accepted version)](https://discovery.ucl.ac.uk/id/eprint/1546234/1/Tzedakis_etal_2017_nature21364_final_preproof.pdf) | 8.3, 8.7 | main text and captions | `6d57c81aea19b3c0a8b887cc8f724e825ebaa369bccb409569137141d513567b` |
| [Barker et al. 2025, Distinct roles for precession, obliquity and eccentricity in Pleistocene 100-kyr glacial cycles, Science 387, eadp3491 (UCL …](https://discovery.ucl.ac.uk/10205595/1/Barker%20et%20al_Revised_Round%202_combined.pdf) | 8.7 | abstract and main text including sections 6-7 | `d17500aed277a2e1c6636f4c3b55d77a97c0cc27baf5b44c93b004ab20dd0d4d` |
| [Leloup & Paillard 2022, Influence of the choice of insolation forcing on the results of a conceptual glacial cycle model, Clim. Past 18, 547 (CC BY …](https://cp.copernicus.org/articles/18/547/2022/cp-18-547-2022.pdf) | 8.7 | model section, optimal thresholds, conclusions | `75d77379875a4107f5ceaf736c74caae26bad36990feeb7c8871c5618ea7dc71` |
| [Crucifix 2013, Why could ice ages be unpredictable?, Clim. Past 9, 2253](https://cp.copernicus.org/articles/9/2253/2013/cp-9-2253-2013.pdf) | 8.7 | main text parts, Appendices A-B (SM90, SM91, PP04, T06 equations) | `67c6b3e99089e4f5549826c62b686289242fa0c9bd9367fb3c1b80a7a25d05b0` |
| [Abe-Ouchi et al. 2013, Insolation-driven 100,000-year glacial cycles and hysteresis of ice-sheet volume, Nature 500, 190](https://www.nature.com/articles/nature12374) | 8.7 | abstract only | `d981b47e70cdea5e597149fcf626a7051ab3b1fbc3b8d39f110ece88a8a17450` |
| [Willeit et al. 2019, Mid-Pleistocene transition in glacial cycles explained by declining CO2 and regolith removal, Sci. Adv.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6447376/) | 8.7 | abstract and part of text | `60c45a5d710b6011dec2f369f97f9c2c03696334b217d60a5a3ce0a038544647` |
| [Clark et al. 2025, Global mean sea level over the past 4.5 million years, Science 390, eadv8389 (Reading repository, accepted version)](https://centaur.reading.ac.uk/125301/1/clark25sealevel_authors.pdf) | 8.4, 8.7 | abstract and first pages | `2303220628a2fcd34c6735ec441737a4fce8aa90ca376be3294417b5238e546f` |
| [Spratt & Lisiecki 2016, A Late Pleistocene sea level stack, Clim. Past 12, 1079](https://cp.copernicus.org/articles/12/1079/2016/cp-12-1079-2016.pdf) | 8.4 | sections 2.2, 4, 5 | `c6fd627ce2e8875554c5c89f9df8e016c37bda72adb68cb2570314a1dd81540b` |
| [Kindler et al. 2014, Temperature reconstruction from 10 to 120 kyr b2k from the NGRIP ice core, Clim. Past 10, 887 (CC BY 3.0)](https://cp.copernicus.org/articles/10/887/2014/cp-10-887-2014.pdf) | 8.11 | abstract and results | `501a47e5057f19f12d0e63f2cfa4ab0e3b9a2f0cf2692e528a4c6a5837cdda61` |
| [WAIS Divide Project Members 2015, Precise interpolar phasing of abrupt climate change during the last ice age, Nature 520, 661](https://www.nature.com/articles/nature14401) | 8.11 | abstract only | `d188cee3fa95e1d778bd7ec682a4f33527c9d139f743a4fe1b432dc56be2e577` |
| [Svensson et al. 2020, Bipolar volcanic synchronization of abrupt climate change, Clim. Past 16, 1565 (CC BY 4.0)](https://cp.copernicus.org/articles/16/1565/2020/cp-16-1565-2020.pdf) | 8.11 | abstract, results, discussion | `c8e9561a08e2d43510fde8d2e494b18eb40917388234466bf35d78edfa87c926` |
| [Erhardt et al. 2019, Decadal-scale progression of the onset of Dansgaard-Oeschger warming events, Clim. Past 15, 811 (CC BY 4.0)](https://cp.copernicus.org/articles/15/811/2019/cp-15-811-2019.pdf) | 8.11 | abstract and discussion | `3090feff0f4f26bbb9b6a37a2991a8b95dae6990f4b1b8b13dd8fd9b9a69414f` |
| [Barker et al. 2015, Icebergs not the trigger for North Atlantic cold events, Nature 520](https://www.nature.com/articles/nature14330) | 8.11 | abstract only | `e00a1ac3171575860ddbcb040b4e148648612c56bdca9f2acce803454ff8d037` |
| [Vettoretti et al. 2022, Atmospheric CO2 control of spontaneous millennial-scale ice age climate oscillations, Nature Geoscience 15, 300](https://www.nature.com/articles/s41561-022-00920-7) | 8.11 | abstract only | `a019f56646b5d65cb20c0c1190632f37e4eef18a3aeee086abf6ffb2d890fae0` |
| [ClimateCritters documentation of the Stocker & Johnsen 2003 bipolar seesaw (secondary source for the equation)](https://linked.earth/ClimateCritters/latest/api/Stocker2003BipolarSeesaw.html) | 8.11 | full page | `4a6b0608ac0935377eaaa2376c5dfdb673c56fd7f2372523829cfd54603e24d4` |
| [Berger 2021, Milankovitch, the father of paleoclimate modeling, Clim. Past 17, 1727 (CC BY 4.0)](https://cp.copernicus.org/articles/17/1727/2021/cp-17-1727-2021.pdf) | 8.1, 8.12 | full paper | `e9350a36e8f8dc05b756311ac3dbd70fb266eca2b303f9827aa49ccf6e395522` |
| [Milankovitch 1941, Kanon der Erdbestrahlung und seine Anwendung auf das Eiszeitenproblem (German original, scan with OCR)](http://elibrary.matf.bg.ac.rs/bitstream/handle/123456789/702/MilutinMilankovicKanonDerErdbestrahlung.pdf?sequence=1) | 8.12 | title page, preface, printed pp. 491, 519-524, 529-530, 543-546, 551, 566, 615-618; see traps for the correct SHA-256 field | `108d7a0ce9ecee32e6e4ee1b03672d4adda728d6e9fe974087a284f586d0c148` |
| [Graham & Pierrehumbert (2020), Thermodynamic and energetic limits on continental silicate weathering..., arXiv:2004.14058v2](https://arxiv.org/pdf/2004.14058) | 7.9, 8.10 | Abstract, sections 1, 2.1, 2.2, part of 3 (Eqs 13-24, 39-40) | `7218d1480aacc7fc357a3a5f0f76832c801031113012f732ffb35ded4d6cd65c` |
| [Zachos et al. (2005), The Paleocene-Eocene boundary in ODP Leg 208 sites, PANGAEA (supplement to Science 308: 1611-1615)](https://doi.pangaea.de/10.1594/PANGAEA.772051) | 8.9 | Abstract and Tables S1 and S2; the Science article itself not read | `not recorded` |
| [Zeebe, Zachos & Dickens (2009), Nature Geoscience, doi 10.1038/ngeo578 (abstract page)](https://www.nature.com/articles/ngeo578) | 8.9 | Abstract only | `not recorded` |
| [Gutjahr et al. (2017), Nature, doi 10.1038/nature23646 (abstract page)](https://www.nature.com/articles/nature23646) | 8.9 | Abstract only | `not recorded` |
| [Inglis et al. (2020), Global mean surface temperature and climate sensitivity of the EECO, PETM and latest Paleocene, Clim. Past 16: 1953-1968](https://cp.copernicus.org/articles/16/1953/2020/cp-16-1953-2020.pdf) | 8.9 | Abstract and scattered result lines | `2d8c91b0810d6feaec06c90aac7d0c0b8f5d392109327959d4a98ad6449e5546` |
| [Kopparapu et al. (2013), Habitable zones around main-sequence stars: new estimates, ApJ 765: 131 (arXiv:1301.6674)](https://arxiv.org/pdf/1301.6674) | 8.10 | Introduction, sections 3.1, 3.3, 3.5, Eq. 2, Tables 1-3, discussion | `d08189638fbdaf0e05d6421ff12f722e3a2828ad562722e4724b5616eaca6965` |
| [Kopparapu et al. (2014), Habitable zones around main-sequence stars: dependence on planetary mass (arXiv:1404.5292)](https://arxiv.org/pdf/1404.5292) | 8.10 | Complete text incl. Table 1 | `2b39d59c322fbdebce1539d353b866b05b08905a8105b7509898a1a3d0dd1ac9` |
| [NASA Exoplanet Archive, acknowledgement policy and pscomppars table (TAP)](https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html) | 8.10 | Acknowledgement text and query result | `not recorded` |
| [IPCC AR6 WG1 Chapter 7 (Forster et al. 2021)](https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter07.pdf) | 8.8 | 7.5.3.1 (LGM) and the LGM rows of Table 7.11 only | `470d2662fdd212421617a32c684e8106a4221a7235bdfff40a278eff02febfa9` |
| [Bereiter et al. 2015 Antarctic ice cores revised 800 kyr CO2 data (NOAA study 17975; GRL doi:10.1002/2014GL061957)](https://www.ncei.noaa.gov/pub/data/paleo/icecore/antarctica/antarctica2015co2composite.txt) | 8.6 | Header in full, all data parsed; the GRL paper itself not read | `de57b3967758725b9650717a71bd665ebc87e23d41d3d3ad05c9095a6e7e393f` |
| [Jouzel & Masson-Delmotte 2007, EPICA Dome C 800 kyr deuterium data and temperature estimates (PANGAEA.683655, CC BY 3.0)](https://doi.pangaea.de/10.1594/PANGAEA.683655) | 8.6 | Header in full, all data parsed | `d68f751e490a33bd39448b7b642d50756b0b8b755b9dd89af8eed595abc439c3` |
| [Parrenin et al. 2013, Synchronous Change of Atmospheric CO2 and Antarctic Temperature During the Last Deglacial Warming, Science 339, 1060-1063 …](https://agris.fao.org/search/en/records/67486a077625988a371b437f) | 8.6 | Abstract; the numbers through CB19 Table 1. The accepted manuscript on epic.awi.de has an unreadable text layer | `a74d9bf9f8a952f052f2f8959a6458545341b410a85ed3a2c25c56e5a026ca1d` |
| [Chowdhry Beeman et al. 2019, Antarctic temperature and CO2: near-synchrony yet variable phasing during the last deglaciation, Clim. Past 15, 913-926 …](https://cp.copernicus.org/articles/15/913/2019/cp-15-913-2019.pdf) | 8.6 | Abstract, introduction (part), 3.3, Table 1, 3.4 (part) | `3b67e1aef90418afdd108fbb08a1a86723a14e7c5f2800f1960b77e8f25b0a13` |
| [Shakun et al. 2012, Global warming preceded by increasing carbon dioxide concentrations during the last deglaciation, Nature 484, 49-54](https://www.nature.com/articles/nature10915) | 8.6 | Abstract only (paywalled) | `938ccf9c03982aea6a610b1d5e593dd7100dac93d61cf053caa42ef6d45f56e9` |
| [Marks-Peterson et al. 2026, Broadly stable atmospheric CO2 and CH4 levels over the past 3 million years, Nature 651, 647-652](https://www.nature.com/articles/s41586-025-10032-y) | 8.6 | Abstract and data availability; an Author Correction of 29 April 2026 exists and was not read | `f4299c9d672c342385f413f02a04c8e063703e495562e26bd4b1bb50dfc9807f` |
| [Krauss et al. 2026, The first coarse-resolution Beyond EPICA CO2 record covering the Mid-Pleistocene Transition, abstract EGU26-13891 (CC BY 4.0)](https://meetingorganizer.copernicus.org/EGU26/EGU26-13891.html) | 8.6 | Abstract in full (contains no CO2 numbers) | `0d02a831c2fda2cc21b166bc9fd8cb3065a8b0e13c92be004d5313061f7e0e2c` |
| [Tierney et al. 2020, Glacial cooling and climate sensitivity revisited, Nature 584, 569-573](https://www.nature.com/articles/s41586-020-2617-x) | 8.8 | Abstract only (paywalled) | `faa5bf99b8d96e9fed16fc299e70a4bafe67fd015bbf3a95e1503de39cdf0b07` |
| [Osman et al. 2021, Globally resolved surface temperatures since the Last Glacial Maximum, Nature 599, 239-244, with NOAA data set 10.25921/njxd-hg08](https://www.nature.com/articles/s41586-021-03984-4) | 8.8 | Abstract; NOAA readme; global-mean file parsed | `15b9e505ddbc10b725c4f705787fde5a02024a65307799f619fed7bc63730095` |
| [Annan, Hargreaves & Mauritsen 2022, A new global surface temperature reconstruction for the Last Glacial Maximum, Clim. Past 18, 1883-1896 (CC BY 4.0)](https://cp.copernicus.org/articles/18/1883/2022/cp-18-1883-2022.pdf) | 8.8 | Abstract and first part of the introduction | `100c0e71cd058ffdcd8665397cad9db023c42f049b7bfcbc95e5d64b269b99db` |
| [Zhu & Poulsen 2021, LGM climate forcing and ocean dynamical feedback and their implications for estimating climate sensitivity, Clim. Past 17 …](https://cp.copernicus.org/articles/17/253/2021/cp-17-253-2021.pdf) | 8.8 | Abstract, introduction (part), 3.1 (part), 3.3, conclusions (part) | `d34a8ec157b43eac1e90c94b6701926a82531d9dbd43126f0ecc0849333a4f99` |
| [Cooper et al. 2024, Last Glacial Maximum pattern effects reduce climate sensitivity estimates, Sci. Adv. 10, eadk9461 (CC BY 4.0; NSF public …](https://par.nsf.gov/servlets/purl/10509593) | 8.8 | Abstract, introduction (part), methods paragraph on LGM forcing and energy balance | `3cf7d82f3e189ae0612bec52a8243108ab10475467e9366e95ec0bf05652ed34` |
| [Ganopolski & Brovkin 2017, Simulation of climate, ice sheets and CO2 evolution during the last four glacial cycles, Clim. Past 13, 1695-1716 (CC BY …](https://cp.copernicus.org/articles/13/1695/2017/cp-13-1695-2017.pdf) | 8.8 | Abstract, introduction (part), Fig. 8 text, section 4.1-4.2, Table 2 | `25a83225f002dce8e177aa3a28babd9da8999994428ec33e6601178e8b784d2b` |
| [Koehler et al. 2017, continuous records of atmospheric CO2, CH4 and N2O with radiative forcing (ESSD 9, 363-387; PANGAEA.871273, CC BY 3.0)](https://doi.pangaea.de/10.1594/PANGAEA.871273) | 8.8 | PANGAEA abstract, headers and all data of the three version-2 spline files; paper only searched. SHA-256 is of the CO2 file | `24ac415cfe8c241a9d89fd7b3561c57bd52d83620694e779175c0c895dd68c74` |
| [IPCC AR5 WG1 Chapter 5, Information from Paleoclimate Archives](https://www.ipcc.ch/site/assets/uploads/2018/02/WG1AR5_Chapter05_FINAL.pdf) | 8.6 | Section on the last termination, report p. 400 | `1bddd49195cfa01a30f3528a8cea4ea19347d760b393ec255934b4a769f314b8` |
| [Paillard 1998, The timing of Pleistocene glaciations from a simple multiple-state climate model, Nature 391, 378](https://www.nature.com/articles/34891) | 8.7 | abstract only | `4f5c1d7ba6decda889edcde74f047cec0622e26574ffb865410ce2e217daa425` |
| [Raymo et al. 2018, The accuracy of mid-Pliocene d18O-based ice volume and sea level reconstructions, Earth-Sci. Rev.](https://lorraine-lisiecki.com/Raymo2018_Pliocene_d18O.pdf) | 8.4 | abstract and selected sections | `f5d9c7c75ff91f81eff7242e69d96124914c7a85e5fee263bbabafe44408b387` |

Lessons also name works that nobody here read, such as Berger 1978, Köppen and Wegener 1924 and Shackleton 1967. Each is marked “not read” in the lesson, with the text through which it is known.

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-climate8*.test.mjs` | 45 tests: the orbit against a second published solution, Milankovitch’s printed heat rebuilt from his orbit table, spectra on records with known rhythms, published ice and ocean models, carbon kept in the box model, the edges of the zone against printed values, and readouts at edge settings |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs climate/8 --modes --quiet` | 13 lessons of the chapter run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 144 settings: no script error, overflow or broken number. 120 share links reopened with the same text |
| Looking | All 36 modes at 1200 px and at 320 px, one in light and the other in dark |
| Full suite, 12 shards from the working tree after integration | 5,666 of 5,666 pass, in one run after CLIMATE8 was integrated (8,817 lessons). An earlier run, after CLIMATE7, had 6 failures in older byte-pin tests; see [the second correction](wave-climate8-paper.md) |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 272 routes in each theme, 0 errors, on the same tree |

## Defects found and repaired

Four reviewers and a source checker raised 61 findings, some of them twice. Other agents reproduced each one before changing anything; all were upheld and repaired, one of them in the separate step for 8.13. The most serious:

- **8.3:** the shares of tilt and precession in the summer half-year were said to agree with Huybers (2006), who says the opposite. The test against the ice also ignored the errors of the dates; it now shows how often each summer passes when the dates vary.
- **8.4:** the lesson called its own best split between ice and temperature impossible, on a margin of 0.05 °C against a wrong value for today.
- **8.5:** power made by resampling was blamed on tuning. Moved true peaks were marked as false ones.
- **8.7:** correct meltings before 621,000 years ago counted as failures, and the constants of the three stories were counted by different rules.
- **8.9:** the band said to fit the isotopes held many settings that the gauge beside it rejected.
- **8.10:** Mars was put in the middle of the zone. It lies inside the cold edge.
- **8.11:** the length of two short warm spells was wrong by more than ten times, and the isotope steps of short events were too small.
- **8.12:** the count of cold spells silently joined stretches up to 10,000 years apart. The rule is now in the text and the key.

## Limits

LR04 is dated with the help of the orbit, so it cannot test the orbit on its own; the lessons say where this matters and use dates without it in 8.3. The ice and ocean models are toys with a few constants. The carbon model of 8.9 mixes the sea evenly and cannot follow the Atlantic. Only four planets inside the generous zone have a measured mass, and being in the zone says nothing about water. Where a paper is behind a paywall only its abstract was used, as the table says.
