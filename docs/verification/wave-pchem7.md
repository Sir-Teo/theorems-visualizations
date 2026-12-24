# PCHEM7: Chemical equilibrium

Eighteen lessons with interactive views, 48 modes: the lowest point of the free energy, the constant and its change with temperature, pressure and added gas, coupled reactions, acids and buffers, solubility, winning metals from ores, and ammonia. Written and checked by their authors, then reviewed by separate agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence |
| --- | --- |
| Vapour densities of nitrogen dioxide, 1867 | Sainte-Claire Deville and Troost, Comptes rendus 64, p. 240; public domain |
| Equilibria of barium sulfate, 1867 | Guldberg and Waage; public domain |
| Selected constants, heat capacities and reaction enthalpies | NIST-JANAF tables, SRD 13, doi 10.18434/T42S31; copyright US Secretary of Commerce; a few numbers cited as facts |
| Calcite and lime | Robie and Hemingway, USGS Bulletin 2131; public domain |
| Ammonia at pressure | Larson and Dodge 1923, public domain; Haber’s Nobel lecture, numbers cited; means of 1907 and 1908 reprinted in Johnson 2022, CC BY 4.0 |
| Acetic acid, 0 to 60 °C | Harned and Ehlers, as listed by Goldberg and others 2002; numbers cited as facts |
| Silver chloride in salt water; indicators | Forbes and Cole 1921; Clark 1922; both public domain |
| Constants of silver chloride complexes | USGS files wateq4f.dat and minteq.v4.dat; numbers cited, no licence found |
| Transformed free energies | IUBMB/IUPAC Recommendations 1994, Table III; numbers cited, no licence established |
| Ionisation of water | Coefficients of Marshall and Franck 1981, cited as facts |

## Texts read

The lesson column is taken from the notes that cite each text.

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [NIST-JANAF Thermochemical Tables (SRD 13), text tables: N-007 NO2, N-032 N2O4(g), H-083 NH3, C-093 CO, C-095 CO2, H-064 H2O(g), Fe-001/018/030/032, Al-096, Mg-010, Cu-021, Ca-027, O-008 PbO, O-039 SiO2, O-043 TiO2, Cr-014](https://janaf.nist.gov/tables/N-007.txt) | 7.1, 7.6, 7.9, 7.16 | The tables listed, each in full (pattern https://janaf.nist.gov/tables/<ID>.txt; local janaf-<ID>/t.txt). SHA-256: N-032 411f661696b1d53adc10d4ac262b983b31fdf73c9b54920effa6254cfcc8d82f; H-083 1a992a1da0bd23c021f46fb223157d2fe3c9c5ceb53a1f89e77107a470a4c61a; C-093 dcfea0f98f9ae41a91e7f4c1a713bec463a6f0cf52333216605a908ba73d9242; C-095 b9ecbb3758246a5d992e8313f281b81a7b33ddce20ae611dd5e8419e7b970aea. NIST Standard Reference Data: cite DOI 10.18434/T42S31; copyright US Secretary of Commerce, so ship only the few numbers used. | `411f661696b1d53adc10d4ac262b983b31fdf73c9b54920effa6254cfcc8d82f` |
| [NIST Chemistry WebBook, nitrogen dioxide and dinitrogen tetroxide gas-phase thermochemistry](https://webbook.nist.gov/cgi/cbook.cgi?ID=C10102440&Units=SI&Mask=1) | background | Gas-phase section and copyright note (N2O4 page also read) | `2fa7f807cc9157f01ace0ef9832381376c208dfbc603cce7aef55e02cf2d1d1b` |
| [H. Sainte-Claire Deville and L. Troost, on the expansion coefficient and vapour density of hypoazotic acid, C. R. Acad. Sci. 64, 237-242 (11 Feb 1867)](https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1867-02-11_64_6/comptes-rendus-hebdomadaires-academie-des-sciences_1867-02-11_64_6_djvu.txt) | 7.5, 7.9 | pp. 237-242 as OCR text; the data table on p. 240 read from the page scan https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1867-02-11_64_6/page/n3_w900.jpg (sha256 a8f1f69c509ee4f9e5874b457af3d1125d159c0e505c2009eda41ac84d434d20). Public-domain original. | `a8f1f69c509ee4f9e5874b457af3d1125d159c0e505c2009eda41ac84d434d20` |
| [C. M. Guldberg and P. Waage, Etudes sur les affinites chimiques (Christiania, 1867)](https://archive.org/download/b22392932/b22392932_djvu.txt) | 7.4 | pp. 4-12 and the section on solids/homogeneous mixtures (OCR). Public domain. | `03babcf441cd512e48cc772ac0b5083544a83673e76f534f18044f08c57af0bd` |
| [K. Ganaras, history of the law of mass action, L'Actualite chimique no. 265, June 2003, p. 37 ff.](https://new.societechimiquedefrance.fr/wp-content/uploads/2019/12/2003-265-juin-Ganaras-p.37.pdf) | 7.4 | pp. 43-44 (1864, 1867, 1879 papers) | `3ec81b2c8fba48cf2aea3dc10736c7d1f8158c1b0bd837a7c7f5d662eb171cb1` |
| [IUBMB/IUPAC Recommendations for Nomenclature and Tables in Biochemical Thermodynamics 1994, section 4.1](https://iubmb.qmul.ac.uk/thermod/th41.html) | 7.1, 7.2, 7.3, 7.5 | Whole section, equations 11, 15-17 | `2b5726e761f7c1274b69bdf07996fa9717171f086b64d942daa3b2422ffbba2b` |
| [IUBMB/IUPAC Recommendations 1994, section 4.2 (transformed Gibbs energies, Table III, glucokinase examples)](https://iubmb.qmul.ac.uk/thermod/th42.html) | 7.10 | Whole section with Table III and the worked examples | `0bf7f8019d7faa0d97f6e95ddcfff63a3c044582cb4dcfbe2b5a95b1574c735d` |
| [H. Le Chatelier, Sur un enonce general des lois des equilibres chimiques, C. R. Acad. Sci. 99, 786-789 (10 Nov 1884)](https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19_djvu.txt) | 7.6, 7.7, 7.17 | Whole paper; OCR checked against scans of pp. 788-789 (page images n23, n24). Public domain. | `14f9b1f20b533fdf5c0163525edfe0be550b9112e12b516f35cc707bbe499337` |
| [H. Le Chatelier 1888 (Annales des Mines 13, 157), excerpt in E. Farber's English translation, Giunta classic papers](https://web.lemoyne.edu/giunta/LeChatelier1888.pdf) | 7.7 | Whole excerpt. Translation licence not established: quote briefly only. | `e1756115bd0f8c17c734f5d2795ea7915948a26d4aa9b2487cfdcd067f5151d1` |
| [P. Ehrenfest, Das Prinzip von Le Chatelier-Braun und die Reziprozitatssatze der Thermodynamik, Z. phys. Chem. 77, 227-244 (1911)](https://archive.org/details/sim_zeitschrift_physikalische_chemie_1911_77) | 7.7 | pp. 227-231 and 243-244, rest skimmed (OCR) | `b8529176addde967e9b9bd101205314bbb68622ca1317d5e84a83d1bc03e76da` |
| [M. Uline, C. A. Koh, E. I. Franses, D. S. Corti, AIChE 2005 abstract 327a on shifts of the ammonia equilibrium](https://skoge.folk.ntnu.no/prost/proceedings/aiche-2005/non-topical/Non%20topical/papers/327a.pdf) | 7.8 | Whole abstract | `3c06409b3f771271ae7e493f0805f72f6e7ecee25ad67ea4f15c43bdd78fa158` |
| [J. H. van 't Hoff, Etudes de dynamique chimique (Amsterdam, 1884)](https://archive.org/download/etudesdedynamiqu00hoff/etudesdedynamiqu00hoff_djvu.txt) | 7.9 | pp. 130-133 and 161-170 (OCR). Public domain. | `395d47ecc398b7c9485c60e50177c2df5aa35b2c33c83eaa6ff88dfc1552b66e` |
| [B. D. Bennett et al., Absolute metabolite concentrations and implied enzyme active site occupancy in Escherichia coli, Nat. Chem. Biol. 5, 593 (2009), PMC2754216](https://pmc.ncbi.nlm.nih.gov/articles/PMC2754216/) | 7.10 | Table 1 and methods parts on phosphate | `2de1d372bf497eb94813710771274323f25e6baf6c30b061b529935f1bcb2265` |
| [BioNumbers 106580 (standard transformed Gibbs energy of ATP hydrolysis against pH and ionic strength, Alberty 2003 Table 4.1)](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=106580) | 7.10 | Whole entry; entries 101989 and 100775 also read | `b5ee19b34e4476a61c89125aeb0dddb0b9628d3dfdd9645c8bc254b0d07fb9ad` |
| [A. T. Larson and R. L. Dodge, The ammonia equilibrium, JACS 45, 2918-2930 (1923)](https://archive.org/download/dli.ernet.229538/229538-Journal%20Of%20The%20American%20Chemical%20Society%20Vol-xlv%20%281923%29_djvu.txt) | 7.11 | pp. 2918-2930 as OCR; tables and equation checked on scans of pp. 2925-2927 (images n1345-n1347). US public domain by age (1923). | `521d3ba7b0c1a463e5e213853d582729e95db56d2e1fe61834aa07a0f9a28ba7` |
| [B. Mansson and B. Andresen, Optimal temperature profile for an ammonia reactor, Ind. Eng. Chem. Process Des. Dev. 25, 59 (1986), authors' page](https://www.fys.ku.dk/~andresen/BAhome/ownpapers/ammonia.pdf) | 7.11 | pp. 59-62; eqs 8-9 and Table II checked on a page image | `9a345815395a6fc6beae270430ba54d241e034ae8b3426d0872ba0a289c1777f` |
| [Ammonia synthesis kinetics at 90 bar, ChemCatChem 2024, e202400890 (KIT repository, CC BY)](https://publikationen.bibliothek.kit.edu/1000175798/155347839) | 7.11 | Introduction, methods, Dyson-Simon/Temkin section, results in part | `267556d5ef70aff2be31dd13258449d22cbdd6596e122f1ffb4130ea6d1f42fd` |
| [F. Haber, The synthesis of ammonia from its elements, Nobel Lecture (1918 prize)](https://www.nobelprize.org/uploads/2018/06/haber-lecture.pdf) | 7.11, 7.18 | pp. 326-340; p. 336 table read from page image | `381cb02ca1166c2ae3e88f8e4774c62e51f31da73e1f29d3dcf4005bd2cdc024` |
| [C. Bosch, The development of the chemical high pressure method during the establishment of the new ammonia industry, Nobel Lecture (1931 prize)](https://www.nobelprize.org/uploads/2018/06/bosch-lecture.pdf) | 7.11 | Opening pages up to the burst-tube account; rest searched only | `e17499a8d33666c485f8043362d9619dffdf83c3b07a262afa047a4a5581ba13` |
| [B. Johnson, Making Ammonia: Fritz Haber, Walther Nernst, and the Nature of Scientific Discovery (Springer 2022, open access CC BY 4.0)](https://link.springer.com/content/pdf/10.1007/978-3-030-85532-1.pdf) | 7.11, 7.18 | Chapters 7-8 (pp. 61-68) and sections on the 1907/1908 measurements and pp. 153-154 | `a8f1d7385f0e9eebb1e9ddf581b1e8064c288112e0dc1959e528d31cd9bc2724` |
| [Royal Society policy briefing: Ammonia: zero-carbon fertiliser, fuel and energy store (Feb 2020)](https://royalsociety.org/-/media/policy/projects/green-ammonia/green-ammonia-policy-briefing.pdf) | 7.11 | Introduction and production sections | `402d892710952b9d168871117a02bfb0067e9dfeffde6b077dd5cf33a67d5ae1` |
| [USGS Mineral Commodity Summaries 2025, Nitrogen (fixed), ammonia](https://pubs.usgs.gov/periodicals/mcs2025/mcs2025-nitrogen.pdf) | 7.11 | Both pages. US public domain. | `aef2434040b06857a7fe93ae6b686eae744e8da9da61bec42711aaa292bf1a6d` |
| [H. Ritchie, How many people does synthetic fertilizer feed?, Our World in Data (CC BY)](https://ourworldindata.org/how-many-people-does-synthetic-fertilizer-feed) | 7.11 | Whole article | `5b00a9415088a66b869ed543e7f76a09bfad47af98e08d4fea83f210ca40034e` |
| [R. N. Goldberg, N. Kishore, R. M. Lennen, Thermodynamic quantities for the ionization reactions of buffers, J. Phys. Chem. Ref. Data 31, 231 (2002)](https://srd.nist.gov/jpcrdreprint/1.1416902.pdf) | 7.12, 7.13, 7.14 | Summary table, acetate p. 238 and p. 359, ammonia entry | `924e057a420b67f48664ae0b83d578b038257bd3b979a0162fbc291cd37268d2` |
| [L. J. Henderson, Concerning the relationship between the strength of acids and their capacity to preserve neutrality, Am. J. Physiol. 21, 173-179 (1908)](https://archive.org/details/sim_american-journal-of-physiology_february-1-may-1-1908_21_1-4) | 7.13 | pp. 173-179 (OCR). US public domain by age. | `29493cce8ef0af65a6849ee643e3a06abc5c6066b29b3dcb0b9a31352e90693e` |
| [K. A. Hasselbalch, Die Berechnung der Wasserstoffzahl des Blutes..., Biochem. Z. 78, 112-144](https://archive.org/details/sim_biochemische-zeitschrift-beitraege-zur-chemischen_1917_78) | 7.13 | pp. 112-120 (OCR), p. 115 checked on scan | `de6397e803a45630b8a3cb7f986e9245927e1dbab1020bf7973cae12be2e91c1` |
| [W. M. Clark, The Determination of Hydrogen Ions (Baltimore, 1922 printing)](https://archive.org/download/determinationofh00clarrich/determinationofh00clarrich_djvu.txt) | 7.14 | p. 51 indicator ranges and p. 55 Table 4 (OCR only, not checked on scans). US public domain by age. | `e2a94efecc0de30763e584edcaad03548f749cb7a21fd818645000e1fc6c8bd0` |
| [USGS PHREEQC databases wateq4f.dat and minteq.v4.dat, silver chloride entries](https://raw.githubusercontent.com/usgs-coupled/iphreeqc/master/database/wateq4f.dat) | 7.15 | Ag-Cl species and cerargyrite; minteq.v4.dat (same folder on GitHub) sha256 499955bb9fa076feabca3b79c28caf90ba0f80a38664ac4d58a881258b9dfe89. Distributed by USGS; no licence file found at the repository root. | `499955bb9fa076feabca3b79c28caf90ba0f80a38664ac4d58a881258b9dfe89` |
| [G. S. Forbes and H. I. Cole, The solubility of silver chloride in dilute chloride solutions, JACS 43, 2492-2497 (1921)](https://archive.org/download/in.ernet.dli.2015.28264/2015.28264.The-Journal-Of-The-American-Chemical-Society-Vol---Xliii-1921_djvu.txt) | 7.15 | pp. 2492-2497 (OCR); Tables I-II on p. 2494 read from scan https://archive.org/download/in.ernet.dli.2015.28264/page/n1110_w800.jpg (sha256 bee4f5eba77e4554f4b239c82188bc5c6009fb0b570fcbd4edccff36545645e9). US public domain by age. | `bee4f5eba77e4554f4b239c82188bc5c6009fb0b570fcbd4edccff36545645e9` |
| [DoITPoMS (University of Cambridge), Ellingham diagrams teaching package (CC BY-NC-SA)](https://www.doitpoms.ac.uk/tlplib/ellingham_diagrams/ellingham.php) | 7.16 | The Ellingham diagram page | `2f80007029036fa29a9d2ef959b13b227a8996a1b87e9e697718a4d11e3ff135` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-pchem7*.test.mjs` | 48 tests: balances solved in two ways, slopes against enthalpies, exact pH against shortcuts, printed tables, crossings of lines, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs pchem/7 --modes --quiet` | 18 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 615 settings were set and read; no error and no empty panel |
| Share links | 144 share links were made and opened in a new page; every readout and control was the same |
| Looking | All 48 modes were photographed at 1200 px in light and at 320 px in dark, and looked at by an agent |
| Full suite, 12 shards from the working tree after all 18 chapters of 24 December 2026 | 8,072 tests at commit afc3e3dc, on a quiet machine: all passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed in each theme, no page error |

## Defects found and repaired

Reviewers read every lesson against its sources and ran its controls. The more serious faults they found, all repaired before publication:

- 7.16 placed copper oxide above both carbon lines at room temperature; it lies above only one.
- 7.2 never drew the zero line of a bar chart.
- 7.8 stopped the piston from growing at large doses.
- 7.15 let the only curve leave the chart in the state the caption leads to.
- 7.17 had a button that did not make the two causes cancel near the ends of the slider.
- 7.12 and 7.18 had captions that failed when followed in order.

## Limits

The comparison with the table of 1923 uses three parts hydrogen to one of nitrogen, where the gas had about 3.2 to 1; the page says so. Several older papers are known only through later texts, and the references say so. Some axis ticks print 1000 without the comma.
