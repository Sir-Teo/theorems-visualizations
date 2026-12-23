# AERO7: Propulsion

Nine lessons with interactive views, 27 modes. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| J57 turbojet in an altitude tunnel (7.1, 7.2, 7.5) | NACA RM SE54D30, 1954, US government work | 15 of 54 runs, typed; the rule for leaving runs out stands in the data file |
| Engines of airliners (7.6) | ICAO databank, hosted by EASA; reproduction authorised with acknowledgement | 389 rows after merging equal ones, rounded; the databank’s own warning against comparing engines is shown |
| Propeller 5868-9 (7.3) | NACA TR 640, 1938, US government work | Read by eye from two figures, about ±0.01 |
| Model rotors in hover, near the ground and in descent (7.4) | NACA TN 626, 835 and 2474, US government work | Typed from tables; descent runs at one thrust only |
| Ingenuity (7.4) | Dull 2022, Balaram | Cited numbers |
| Pressure in the HyShot 2 burner (7.7) | Hass, Smart and Paull 2005 | Read by eye from a figure, about ±0.03 |
| Propellant mixtures (7.8) | NASA SP-125, US government work | 31 of about 78 rows |
| Named engines (7.8, 7.9) | NASA SP-8120 and other NASA reports; makers’ sheets | Cited numbers, each with its condition |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [NACA RM SE54D30, Bloomer & Miller 1954, altitude performance of the J57-P-1 turbojet](https://ntrs.nasa.gov/api/citations/20090025895) | 7.1, 7.2, 7.5 | Table I and calculation method read; bleeds-closed runs hand-copied | `71d86227f801ba7135da0ad2df9d8e933ec08bc443c3eceb8d511f43f462403a` |
| [NASA Glenn, thrust force (general thrust equation)](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/thrust-force/) | 7.1 | page read | `1787a2f5ca6a2b3e0e0ff1391e0be309168a7db4a5ac1f89298061501ed82897` |
| [NACA TR 1187, Sibulkin 1954, Theoretical and experimental investigation of additive drag](https://ntrs.nasa.gov/citations/19930090982) | 7.1 | summary, introduction and symbols only (poor OCR) | `16ae9a8fda2cc7b96bbb33e500e75d497ae85ef7e77b84bb09f41ca3c6589ef0` |
| [NACA TR 640, Hartman & Biermann 1938, full-scale propellers with 2, 3 and 4 blades](https://ntrs.nasa.gov/api/citations/19930091715/downloads/19930091715.pdf) | 7.2, 7.3 | text pp.1-4 and figures 5, 6, 8; curves read by eye | `8dbac568053c7cde59c32364d4853bb47702c745e630e1ce174d1af5048493e0` |
| [van Kuik 2020, Wind Energy Science 5, 855 (CC BY), actuator discs](https://wes.copernicus.org/articles/5/855/2020/wes-5-855-2020.pdf) | 7.3 | introduction only | `632acfa3d68093dffcac035f77c12533a379ffa82ec192d6f4a829fe3b5e6b25` |
| [arXiv 2602.08045, paper on the Lanchester (Betz) limit](https://arxiv.org/pdf/2602.08045) | 7.3 | introduction, conclusion and references; a preprint that disputes the derivation, used here only for credit | `6122523d733ad7ee837246b22cc0181c4e0c92f6c80f22a92403501798403031` |
| [NACA TN 626, Knight & Hefner 1937, static thrust of the lifting airscrew](https://ntrs.nasa.gov/citations/19930081433) | 7.4 | tables for 2-, 3- and 5-blade rotors | `420f19cd396c36d45cff1646c7fc09300527b8e0cf728896af5632da9a47f7d6` |
| [NACA TN 835, Knight & Hefner 1941, ground effect on the lifting airscrew](https://ntrs.nasa.gov/api/citations/19930081580/downloads/19930081580.pdf) | 7.4 | summary and Tables II, III | `50729533b03f11cecd3db124f2ad48654138520ef7060a00b1f6d222bda64992` |
| [Kan et al. 2019, ground effect for forward flight, IEEE RA-L accepted manuscript (NSF public access)](https://par.nsf.gov/servlets/purl/10181219) | 7.4 | model section and figure captions | `1e8292794fa3dd61ed06838c161dc34b4f0bdacab4fb01a1e9780ad9329e5adc` |
| [NACA TN 2474, Castles & Gray 1951, rotor induced velocity in vertical descent](https://ntrs.nasa.gov/citations/19930083181) | 7.4 | Tables II and III, flow-pattern discussion in part | `cfe826f586f69fdf5f31618fbc623fd82c70cef5437dbacefc4d5b59b4007292` |
| [NACA TN 2318, Harrington 1951, full-scale coaxial rotor static thrust](https://ntrs.nasa.gov/citations/19930083001) | 7.4 | summary, results text | `7d1c39191dcb1dafed0b1eac8aa4e878dc176c9f060c13b286c99de0e9df89bf` |
| [Dull et al. 2022, hover and forward flight performance of the Ingenuity Mars Helicopter](https://ntrs.nasa.gov/api/citations/20210026235/downloads/1529_Dull_123021.pdf) | 7.4 | pp.2-4 and figure captions | `b2e252e9bf0e517305678a6f1510da499f06d62e78658d2dc595e0d634ecad51` |
| [Balaram et al. 2018, Mars Helicopter Technology Demonstrator, AIAA 2018-0023](https://rotorcraft.arc.nasa.gov/Publications/files/Balaram_AIAA2018_0023.pdf) | 7.4 | power and energy section | `692eb8904c2d097c48f34245ce267913769067a13328d7a0ba38a35b8649966c` |
| [AeroVelo, Atlas human-powered helicopter (builders' own page)](http://www.aerovelo.com/atlas-helicopter) | 7.4 | page read | `4b9d26262e9521e4cf308d81edb85c3fe1548931e7aa9d673c6bfe3aa98521be` |
| [Air & Space (Smithsonian), AeroVelo wins the human-powered helicopter prize](https://www.smithsonianmag.com/air-space-magazine/aerovelo-wins-human-powered-helicopter-prize-10202006/) | background | article read | `18351e467154bf546c44a2719bfa747366e38a3df510371e657d04b3d950bfcc` |
| [NASA SP-4306, Dawson 1991, Engines and Innovation](https://ntrs.nasa.gov/citations/19910006662) | 7.5 | printed pp.43-45 (pdf pp.55-56) | `1cf1a4601fc1c10ed5648fc47a8c1ea8c2fd34deb6bb50c0419f200b1489f263` |
| [Air & Space Forces Magazine, January 2006, The Converging Paths of Whittle and von Ohain](https://www.airandspaceforces.com/article/0106engines/) | 7.5 | relevant passages; secondary source | `1187fadc27e1e8ed0c4051ccb27cee47f757e5b4586b73cc77f6decf7752fe6e` |
| [French patent FR534801, Guillaume, Propulseur par reaction sur l'air](https://patents.google.com/patent/FR534801A/fr) | 7.5 | title and dates only | `ec2d944fa55565774347a138efcd0b4e5f4f4f5eb75b532e97fb4e446020051d` |
| [NASA CR-168219, GE Energy Efficient Engine, flight propulsion system final design, 1985](https://ntrs.nasa.gov/citations/19900019242) | 7.5, 7.6 | Tables XI and XII, pp.34-35 | `2e15d1de35bdb7dcdea28ccb4479a5df0c58df4ee9b4fa537b177847aa34839a` |
| [Guynn et al. 2013, AIAA 2013-4330, geared turbofan and fan pressure ratio study](https://ntrs.nasa.gov/citations/20140001089) | 7.6 | abstract and results | `82defa13e81971180aa80c50b42de80f65b8d409f6a92f8786e0f262c700f3f0` |
| [ICAO Aircraft Engine Emissions Databank, Issue 32B spreadsheet, hosted by EASA](https://www.easa.europa.eu/en/downloads/131424/en) | 7.6 | sheet Gaseous Emissions and Smoke parsed | `b4f0f39d41f805c78ed0dcfa642ef0711cae99663b890d80e99f202e1ec44c2b` |
| [Introduction to the ICAO engine emissions databank (EASA)](https://www.easa.europa.eu/en/downloads/45576/en) | 7.6 | section 3 read | `87f90a01b8ef9b654f33274bc5c640ce1dc12dad681335340efa2ca4c2696bcc` |
| [Henderson & Huff, review of NASA jet noise research](https://ntrs.nasa.gov/api/citations/20210021068/downloads/ASA_JetNoiseReview_HendersonHuff_NASA_Final2.pdf) | 7.6 | p.7 and abstract | `0b04a158601c62e3e09a597fca1956912a7dfb29216541351853dd1079229c0d` |
| [NASA Glenn, inlet performance](https://www.grc.nasa.gov/www/k-12/airplane/inleth.html) | 7.7 | page read | `e03608458c20d58d74f9068fcedee20cf9aca5c485380711b740e7b968356c22` |
| [Marshall et al. 2005, X-43A Mach 10 flight](https://ntrs.nasa.gov/citations/20050175679) | 7.7 | results pp.12-13 | `ca9de70393813e1576443cfad32a8e54e44098a4abbb93289eb8c7560f370658` |
| [X-43A project overview slides (NASA)](https://ntrs.nasa.gov/citations/20070021637) | 7.7 | flight 2 and 3 result slides | `bc8cea325554ff995a3a58ca36a5e8dd7a54b5804d49823a5d4beccd3fca9e13` |
| [AIAA 2005-3354, HyShot 2 flight and ground data](https://ntrs.nasa.gov/citations/20050215040) | 7.7 | abstract, introduction, results p.12 | `a96bbcb5e4e5afd59e7486f4a019cae1a4fe852db2f412839425304ae742425f` |
| [Peter Law, SR-71 propulsion system, Aircraft Engine Historical Society](https://www.enginehistory.org/Convention/2013/SR-71Propul/SR-71Propul.shtml) | 7.7 | page read | `a38695a845352b817ca7405765787e697b99616ea3655d0ab73db35f752b1f85` |
| [Anderson, SR-71 inlets, Aircraft Engine Historical Society](https://www.enginehistory.org/Convention/2014/SR-71Inlts/SR-71Inlts.shtml) | 7.7 | ram pressure table | `b7d5b4497f4e2ca2c31680a59c27abb84ab224938d681e2b1a0a706330a4b783` |
| [French patent FR390256, Lorin, Systeme de propulsion](https://patents.google.com/patent/FR390256A/fr) | background | title and dates only | `131e51b195535345f21aab14ea1535205716b484ff932cc902d4f53a1e609bbd` |
| [German patent DE554906, Fono, Luftstrahlmotor fuer Hochflug](https://patents.google.com/patent/DE554906C/de) | 7.7 | dates and description | `fb9ef7e6ab3e07c93577d07856b9a31f1b52ef9476ed0613e44056a3e8de4321` |
| [Aircraft Engine Historical Society, WWII Lorin ramjet experiments](https://enginehistory.org/Rockets/LorinRamjet/LorinRamjet.shtml) | 7.7 | opening part | `09e46e3d237665e7e3e035b84457ace4114dc24b3e13a3976f94d18796bc4926` |
| [Musee de l'Air et de l'Espace, Leduc 010](https://www.museeairespace.fr/aller-plus-haut/collections/leduc-010/) | 7.7 | object text read | `c1b55b41c1f24b9b736141eb2e87cf9374a633fe1e79069efbfcac51f09c9f6c` |
| [NASA SP-125, Huzel & Huang, Design of liquid propellant rocket engines](https://ntrs.nasa.gov/citations/19710019929) | 7.8 | Tables 1-9 and 1-10 | `471e590a0c8e99c36a98132104a3ddcc7097b0b7c561fb2638ce9d3c80e26c87` |
| [NASA Glenn, specific impulse](https://www.grc.nasa.gov/www/k-12/airplane/specimp.html) | 7.2, 7.8 | page read | `not recorded` |
| [L3Harris Aerojet Rocketdyne, RS-25 specification sheet](https://l3harris.com/sites/default/files/2024-07/l3harris-ar-rs-25-spec-sheet.pdf) | 7.8 | whole sheet | `2718761123c5e52432d814f1d1d1082f561a0a59426c9c1a28ca005a058f2d17` |
| [NASA TM-113129, NSTAR ion thruster performance and 1000 h test](https://ntrs.nasa.gov/citations/19980017550) | 7.8 | abstract, Tables 3 and 4 | `b2d854d8930a9257f30eeb0cd73658b889ec51cdf5f3747d13195f48628fe5c2` |
| [Esselman 1968, NERVA status paper (Westinghouse)](https://ntrs.nasa.gov/citations/19700004945) | 7.8 | system description and conclusion | `4cbb6f8ebd1754b72179cddd239fad724d86752c745ca3b97e61cd0ee1def9fb` |
| [NASA CR-184270, Rover nuclear rocket engine program: overview of rover engine tests, 1991](https://ntrs.nasa.gov/api/citations/19920005899/downloads/19920005899.pdf) | 7.8 | overview, definition of ideal impulse (pdf p.12-16), Pewee 1 section | `7f260cdd618ad4f4d104b8df0e28e99ee4280114b3bd9fde27f7c8b72f0e9ec0` |
| [Tsiolkovskiy, Exploration of the Universe with Reaction Machines (NASA TT F-237 translation, reprinted in Exploring the Unknown), Stanford course copy](https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/Tsiolkovsky,%20Exploration%20of%20the%20Universe%20with%20Reaction%20Machines%201898.pdf) | 7.8 | editor's note and printed pp.64-70 | `711dbc3427be32c7a46608681fa20960d195b825f1cee0429a06beabd30981f0` |
| [Goddard, A Method of Reaching Extreme Altitudes (Internet Archive, typescript OCR)](https://archive.org/download/methodreachinge00Godd/methodreachinge00Godd_djvu.txt) | 7.8 | introduction and conclusions of the static and vacuum tests | `6660b4726f83d9cf690c392e113704c5ebd7611ec2231f2c7d6045306d2d364d` |
| [NASA SP-8120, Liquid rocket engine nozzles, 1976](https://ntrs.nasa.gov/citations/19770009165) | 7.9 | Table I, separation and plug-nozzle sections | `c6aa504371b090027fc4b597aad7ca7595e6f9489997857bbc573aab437bf79f` |
| [NASA TM-77396, Schmucker, flow processes in overexpanded rocket nozzles (translation)](https://ntrs.nasa.gov/citations/19840011402) | 7.9 | introduction and review of criteria | `196910434597490e857652e67b319a3c695c3f5f1cebdd51317b8c7a97a40926` |
| [NASA TR R-6, Love et al. 1959, axisymmetric free jets](https://ntrs.nasa.gov/citations/19980228067) | 7.9 | wavelength section and figure 7(a) | `90ff299747ab1d6bc88367961fc08790b02861127002b2a299bf51683db1da7e` |
| [NASA/TM-1998-206567, LASRE linear aerospike on the SR-71](https://ntrs.nasa.gov/search?q=TM-1998-206567) | 7.9 | ground test and conclusion sections; exact download URL is in downloads.log | `d80ccc637ad58196e426c3367a71a9350f752886a2633d00f67847cc24626735` |
| [NASA TM X-64690, aerospike nozzle study, 1972](https://ntrs.nasa.gov/citations/19730004121) | 7.9 | introduction | `c7f7ac6a19eb3f0a1552e2f52478c37fccc1431c9b637418a670e23da22052cd` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-aero7*.test.mjs` | 40 tests: momentum, mass and energy balances, the disk with its two balances, hover and descent formulas, the jet cycle, ram compression, the law of impulse, nozzle areas against stated thrusts, and readouts at the ends of the controls with a limit on length |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs aero/7 --modes --quiet` | 9 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 108 settings: no script error, broken number, overflow or empty picture |
| Share links | 90 links reopened with the same readout |
| Looking | All 27 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,222 of 6,222 tests passed, run once over the four chapters GEOL7, PHYSIO7, AERO7 and LING8 together |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 272 of 272 passed in each theme |

## Defects found and repaired

Three reviewers and a source checker raised 41 findings, some of them twice, and a look at all pictures raised three more. Other agents reproduced each one before changing anything; all were upheld, at least in part, and repaired. The most serious:

- **7.1:** the arrow for the force on the box pointed against the lesson’s own balance. Every negative thrust was blamed on the jet, even where the pressure at the exit was the cause.
- **7.4:** “the air drives the rotor” was printed where the shaft must still be driven. The descent data were a selection, and the page did not say so.
- **7.4:** the straight line that the estimate was compared with was not the best one, which flattered the estimate.
- **7.7:** published figures for the pressure rise in HyShot 2 were taken as ratios; they are one plus a difference of ratios.
- **7.7, 7.9:** following the caption in order led to states in which the caption was false.
- **7.8:** one of the two chambers of a rocket stage was presented as the whole engine. “No choice of impulse would lift a person” contradicted the law on the same page.
- **7.6:** engines between two classes of bypass ratio were left out of the list without a word. An assumption that sets the best size of the fan was not told.
- **7.5:** the comparison with the J57 rests partly on a factor the report itself assumed; the page now says so.
- **7.9:** a curve ran out through the bottom of the chart, hiding that this engine would push backwards at sea level.

## Limits

The thrust of the J57 was calculated in the report, not weighed. The figures of makers are their claims. Drag, weight and width of the engine housing in 7.6 are assumptions, so the best bypass ratio is an example and not a design. The heat capacity of air in 7.5 comes from a textbook formula, checked against tables to about 1%. The model of the supersonic burner leaves out friction in the inlet and the splitting of molecules. The jet pictures of 7.9 use linear theory outside its strict range. Rankine, Froude, Betz, Joukowsky, Lorin and Summerfield are known from later texts.
