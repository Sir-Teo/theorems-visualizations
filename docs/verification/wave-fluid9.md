# FLUID9: Waves and compressible flow

Fourteen lessons with interactive views (9.1, 9.2 and 9.4–9.15; 9.3 is an alias of an existing lesson on group velocity), written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data drawn on the page

| Data | Source | How it was taken |
| --- | --- | --- |
| 41 channel waves (9.1, 9.5), 7 ripples (9.5) | Monsalve et al. 2022; Barik et al. 2005 | Read from the vector figures |
| Swell of April 2018 at five buoys (9.2) | [NOAA NDBC](https://www.ndbc.noaa.gov/historical_data.shtml) spectra, stations 51000, 51002, 51003, 51004, 51101 | Energy by hour and frequency; the storm is the least-squares point source |
| Strongest wind (9.2) | [NCEP/NCAR reanalysis](https://psl.noaa.gov/data/gridded/data.ncep.reanalysis.html) | Highest near-surface speed on 12 April 2018, 12 UTC, 20–65°N, 150°E–130°W |
| 37 ship wakes (9.4) | Rabaud & Moisy 2013 | Read from the vector figure |
| 16 bore speeds (9.6) | Nielsen et al. 2022, CC BY 4.0 | Digitised from figure 6 |
| 4 channel jumps, 101 sink-jump radii (49 water, 17 surfactant, 35 silicone oil; 9.7) | Hu & Chanson 2024, figure 6; Bhagat et al. 2020, figure 6, CC BY 4.0 | Read by eye, about ±0.2 in depth ratio; digitised |
| 29 solitary waves (9.8) | Russell 1844, Table III, public domain | Typed from the page image |
| Planetary-wave periods (9.10) | Madden 2007, CC BY 4.0 | Tables 1 and 4 |
| Speed of sound in argon (9.11) | Moldover et al. 1999 (NIST) | Computed from its tables |
| Shock thickness in argon (9.12) | Talbot & Sherman 1959 (NASA) | Table I |
| 7 boom widths (9.13) | Maglieri & Plotkin 1991 | Read by eye from figure 17, about ±2 nautical miles |
| Diffuser wall pressures (9.15) | [NASA NPARC archive](https://www.grc.nasa.gov/www/wind/valid/transdif/transdif.html), Bogar, Sajben & Kroutil 1983 | Archive files; no separate licence statement was found |

A reviewer compared the arrays with their source files by script. Oil radii matched; four water points and one surfactant point of the sink data differ slightly where markers overlap in the figure.

## Texts read

| Text (lessons) | Part read | SHA-256 |
| --- | --- | --- |
| [Mercier, Vasseur & Dauxois 2011, Resurrecting dead-water phenomenon, Nonlin. Processes Geophys. 18, 193-208 (C](https://npg.copernicus.org/articles/18/193/2011/npg-18-193-2011.pdf) (9.9) | pp. 1-8 text (abstract, 1-3), Tables 1; sections 4-6 only skimmed | `b9d867a841ad6087b829994d550fac94838fc03ab3593178f2f1c7edb4b310b6` |
| [Medjdoub, Janosi & Vincze 2019, Laboratory investigations on the resonant feature of 'dead water' phenomenon (](https://arxiv.org/pdf/1901.05931) (9.9) | pp. 1-10 text, Tables 1-2; figures not digitised | `e713385500f961713b454308f4eec1d974c6033fe59ab084f8b35dd96c5d72fb` |
| [Fourdrinoy et al. 2020, The dual nature of the dead-water phenomenology: Nansen versus Ekman wave-making drags](https://pmc.ncbi.nlm.nih.gov/articles/PMC7382212) (9.9) | abstract to experimental methods; SI not read | `5696b9332be088971a11c190b9840a7353d058cf73f79a446a91e33029e5b690` |
| [Akylas & Mei, MIT 2.062J Wave Propagation, Chapter 7 Internal waves in a stratified fluid (MIT OCW, CC BY-NC-S](https://ocw.mit.edu/courses/2-062j-wave-propagation-spring-2017/2870676df2a0100adddd62ce6d852589_MIT2_062J_S17_Chap7.pdf) (9.9) | pp. 1-28 (N, dispersion, group velocity, modes, trapped modes, two-layer energy, mountain-wave set-up) | `945e6d6a323616dd558dce7f5224d153d48c5ddafe3c4f7b8aa292994e512edf` |
| [Durran 2015, Lee Waves and Mountain Waves, Encyclopedia of Atmospheric Sciences 2nd ed. (author's copy on Univ](https://atmos.uw.edu/academics/classes/2017Q1/536/Lee_Waves_ACP2.pdf) (9.9) | pp. 95-99 (eqs 1-16) | `7635552027b4530832286ebdfb41edf6493982ae105d83fab0464dcef1a026b6` |
| [Teixeira & Argain 2022, The drag exerted by weakly dissipative trapped lee waves on the atmosphere: applicatio](https://arxiv.org/pdf/2204.05858) (9.9) | sections 1-2 (eqs 1-40, partly) | `93dff47d9bcb419ca2d82ead838aef213a346dd4da9d92da000c6a73af5f5d35` |
| [K. Hamilton, Dynamical Coupling of the Lower and Middle Atmosphere: Historical Background to Current Research ](https://www.soest.hawaii.edu/~kph/HIST.paper.html) (9.9) | passages on Vaisala, Brunt, Queney, Scorer only | `c973957cea862e0bd122ebee49ae35b6a1c75e7a83304acfa97d828f9199c847` |
| [P. Lynch, The Spectral Method (MAPH 40260) Part 4: Barotropic Vorticity Equation (UCD)](https://maths.ucd.ie/~plynch/LECTURE-NOTES/NWP-2004/Sp04-BVE.pdf) (9.10) | slides 1-47 | `db36f60302c2b554b0db36355137f54175435f23e6ea16f5f4c9e4a1f483e93c` |
| [P. Lynch 2009, On resonant Rossby-Haurwitz triads, Tellus 61A 438-445 (author page)](https://maths.ucd.ie/~plynch/Publications/RRHT.pdf) (9.10) | abstract, start of introduction, and passages on RH(4,5) stability | `e992cdc9df19e47ae7962b06ad2e9e63dea446003ccd5c135d9dbda54128b14e` |
| [Madden 2007, Large-scale, free Rossby waves in the atmosphere - an update, Tellus 59A 571-590 (CC BY 4.0 on pu](https://tellusjournal.org/articles/10.1111/j.1600-0870.2007.00257.x) (9.10) | pp. 572-578, 580, 583-584, Tables 1, 4, 5 (publisher PDF linked from that page) | `6ab0bfd3513c2e2a3e5c3e577cc233b3e39f0453a0b7fbee4d405c07e8d6c623` |
| [Schubert, Taft & Silvers 2009, Shallow Water Quasi-Geostrophic Theory on the Sphere, J. Adv. Model. Earth Syst](https://tropical.colostate.edu/Publications/papers/Schubert_etal_2009a.pdf) (9.10) | abstract, section 3 part, section 4, Tables 1, 2, 5 | `210a1c65ba5a0377ca3e8f18a63b9632aff966845fae03875d622255fe51a179` |
| [MIT OpenCourseWare 2.20 Marine Hydrodynamics (Spring 2005), Lecture 20: Water Waves](https://ocw.mit.edu/courses/2-20-marine-hydrodynamics-13-021-spring-2005/5d48a5937971d973fd8ca90c051a83f8_lecture20.pdf) (9.1, 9.2) | Extracted text of all 14 pages. MIT OCW material (site licence CC BY-NC-SA; licence page not opened). | `10b47c9950535f327935d856916a6d190a45adff01777d269dbaf8c95188a597` |
| [T. S. van den Bremer & O. Breivik, Stokes drift, Phil. Trans. R. Soc. A 376:20170104 (published online 2017, i](https://pmc.ncbi.nlm.nih.gov/articles/PMC5740299/) (9.1) | Abstract, sections 1, 2 and most of 3; equation 2.3 and the finite-depth formula were read from the equation i | `c8e125cba256eb93893f8e6952327462878611b977ea68568483204ab9b97369` |
| [S. G. Monismith, Stokes drift: theory and experiments, J. Fluid Mech. 884, F1 (2020) (Focus article)](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/C7ED8751BEE4279FAA29096298B425DF/S0022112019008917a.pdf/stokes-drift-theory-and-experiments.pdf) (9.1) | All 4 pages | `c7a7dd123f7da8635e039753cef668932c8f0897c1fc685bab82ccf71344d417` |
| [E. Monsalve, A. Maurel, V. Pagneux, P. Petitjeans, Space-time resolved measurements of the effect of pinned co](https://arxiv.org/pdf/2201.04404) (9.1, 9.5) | Pages 1-11 in full (not the appendices); vector Figure 9 decoded from the arXiv source file (https://arxiv.org | `b8411ab1982d00a3164496e99fa78cff4602cd52fab13b52138f23b755dbfdf3` |
| [NIST Digital Library of Mathematical Functions, section 36.13 Kelvin's Ship-Wave Pattern](https://dlmf.nist.gov/36.13) (9.4) | Equations 36.13.1 to 36.13.6 and the start of 36.13.7 | `fe5dd8adb5f736c27f8a1f4e0b603712ff093813ab3d602ac778b5c7af5da17a` |
| [M. Rabaud & F. Moisy, Ship wakes: Kelvin or Mach angle?, Phys. Rev. Lett. 110, 214503 (2013), arXiv:1304.2653](https://arxiv.org/pdf/1304.2653) (9.4) | Whole text; vector Figure 2 decoded from the arXiv source (https://arxiv.org/e-print/1304.2653, sha256 58a6c5e | `3e6b54fd1ff39ed38944f45bf5b9cee90d79e8a224a5d3fba6a001349546928a` |
| [A. Darmon, M. Benzaquen, E. Raphael, Kelvin wake pattern at large Froude numbers, J. Fluid Mech. 738, R3 (2014](https://arxiv.org/pdf/1309.6751) (9.4) | Whole text | `ad12ae4064a6f5e448b7525c9c2f8a57994366c4169bed9038e875b9feb5410e` |
| [F. Moisy & M. Rabaud, Scaling of far-field wake angle of non-axisymmetric pressure disturbance, arXiv:1404.204](https://arxiv.org/pdf/1404.2049) (9.4) | Abstract, sections I-II and the regime summary (eqs. 3-5, Fig. 3); not the later model section | `f349f82b4dc82a9edd21cd58a190ef722cf1ca0a652cc45f196084c9df4a5eb9` |
| [R. Pethiyagoda, S. W. McCue, T. J. Moroney, What is the apparent angle of a Kelvin ship wave pattern?, accepte](https://arxiv.org/pdf/1405.2500) (9.4) | Abstract, first part of section 1, section 4.1 (linear regimes) and the asymptotics 4.1-4.5; nonlinear section | `b5ad4a0271b1d605e194a88ed8e8284f972e7de7bdb20d97ef0b3d4bd5144c25` |
| [F. Moisy & M. Rabaud, Mach-like capillary-gravity wakes, arXiv:1406.0422 (2014)](https://arxiv.org/pdf/1406.0422) (9.5) | Sections I-III (PDF and LaTeX source) and all figure captions; Figure 3 viewed | `da87773cba33b7380cbc1b2097ff6aa2ba06a86c518978c75fb8b4bc30d09bb4` |
| [IAPWS R1-76(2014), Revised Release on Surface Tension of Ordinary Water Substance](https://iapws.org/technical-guidance/release/Surf-H2O.download) (9.5) | All 6 pages. Reuse: 'Publication in whole or in part is allowed in all countries provided that attribution is  | `77d07ae4c6d473806b73f982d4c031b927db02a5718bd3c25cd7a03c3321587d` |
| [T. K. Barik, P. Roy Chaudhuri, A. Roy, S. Kar, Probing liquid surface waves, liquid properties and liquid film](https://arxiv.org/pdf/physics/0510184) (9.5) | Pages 1-16 and Tables I-II; Figure 8 decoded from the arXiv source file Figure7.eps (https://arxiv.org/e-print | `3569fafdc49c439adb2253dff85130ae1019f81e1c2913071e8062a39f93728d` |
| [W. Thomson (Lord Kelvin), Ripples and Waves, Nature 5, 1 (2 November 1871)](https://www.nature.com/articles/005001a0) (9.5) | Free first-page abstract text only (rest is access-controlled) | `f89770a626b01824997ca5142bbbffbc89238e3e1ce68886ef46211abc64f378` |
| [University of Washington Physics 227 course reading 21, 'Thomson and Kelvin' (excerpt from an unnamed older bo](https://faculty.washington.edu/seattle/physics227/reading/reading-21.pdf) (9.5) | Page 1 | `1dc7a210ef45392682955afea8e3e31d1e78e690e07ef213d8733b387ade2ac0` |
| [Wikipedia, Airy wave theory (secondary, used only for history and as a cross-check)](https://en.wikipedia.org/wiki/Airy_wave_theory) (9.1) | History paragraph, depth-regime list, Stokes drift section, one footnote | `82fd7d8196746e33d723ab04c936cef0322bf627a8ee5c8acf282d83b44fa479` |
| [Laplace (1816), On the Speed of Sound in Air and Water, Annales de Chimie et de Physique 3, 238-241, English t](https://personal.lse.ac.uk/ROBERT49/ebooks/philsciadventures/img/Laplace_VitesseEN.pdf) (9.11) | all 2 pages | `66a0ae90ddf01a645e9c8d6ab58b4a9a2cffd1e3929da58300ebcc63e59c2387` |
| [Newton, Principia (3rd ed.) Book II Section VIII, translated and annotated by Ian Bruce](https://www.17centurymaths.com/contents/newton/book2s8.pdf) (9.11) | Scholium after Prop. L, printed pp. 693-694 (pdf p. 22-23); rest only searched | `5c9a1ad5f992ae9fa1d99b43c727efc1638d9f298828fed50e317a3975eb7168` |
| [Moldover, Boyes, Meyer, Goodwin (1999), acoustic thermometry with argon and xenon, 217 K to 303 K, J. Res. NIS](https://nvlpubs.nist.gov/nistpubs/jres/104/1/j41mol.pdf) (9.11) | section 1.2.1 eqs (1)-(2); section 8 tables 7-8; Appendix Table A2. (sha256 not captured in my listing; file i | `not recorded` |
| [NIST Chemistry WebBook, isobaric fluid properties at 0.101325 MPa, 250-400 K (N2, Ar, He, CO2, SF6, H2)](https://webbook.nist.gov/chemistry/fluid/) (9.11) | downloaded tables, sound-speed, cp, cv columns (sha256 is N2.txt) | `c5fff7063d789fa5dcc4e2faf26e2355e9b1c92a72f39b2cceaef7c163f2e285` |
| [NIST ThermoML record of Meier and Kabelac (2016), speed of sound in compressed nitrogen and dry air, J. Chem. ](https://trc.nist.gov/ThermoML/10.1021/acs.jced.6b00720.html) (9.11) | record page and JSON data (hash is the JSON) | `b27021a6a86df6eee433d6b658de8f3267f04e4c57f81ebcce13f4221634b0c6` |
| [NASA Glenn, Speed of Sound Interactive (Beginner's Guide to Aeronautics)](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/speed-of-sound-interactive/) (9.11) | main text lines on the formula | `8d0b11b06e1d08f6aeec4faa8810dc8a8f52fe108f7e50f4ffa3d90a7e66d9f5` |
| [Salas (2006), The Curious Events Leading to the Theory of Shock Waves, NASA Langley invited lecture](https://ntrs.nasa.gov/api/citations/20060047586/downloads/20060047586.pdf) (9.12, 9.14) | pp. 1-17 of 20 (all text; reference list not read) | `a50d1e8383bf91a5a05fd63f6e4382d1fb5684d7030badff996b8414c3a94266` |
| [Tabak (NYU Courant), The Burgers equation, PDE lecture notes chapter 6](https://math.nyu.edu/~tabak/PDEs/The_Burgers-Equation.pdf) (9.12) | all 5 pages | `eccaa830911cd2ab0e0871d033fbaf01a38563b677ba7980b95d92394a2d5e9a` |
| [Tanveer (Ohio State), Math 6451 week 11 lectures: nonlinear hyperbolic equations, Cole-Hopf, shock structure, ](https://people.math.osu.edu/tanveer.1/m6451/week11.new.pdf) (9.12) | all 10 pages | `708d81926db9745230ba38994fb7d2ccded2970c904215ef4fa1809b9d35ff26` |
| [Schofield and Hammerton (2014), generalised Burgers equation, Wave Motion (University of East Anglia repositor](https://ueaeprints.uea.ac.uk/id/eprint/48448/1/2014WM_Schofield.pdf) (9.12) | pp. 1-2 (eqs 1-3) and references 1, 2, 16, 17 | `01690543f2148cd81f1882cd1b829d9c5a79535c03b4ba2a8798fb0b51b63479` |
| [Talbot and Sherman (1959), Structure of weak shock waves in a monatomic gas, NASA MEMO 12-14-58W](https://ntrs.nasa.gov/api/citations/19980228372/downloads/19980228372.pdf) (9.12) | summary, introduction, symbols, printed pp. 17-19, Table I (printed p. 37, read from page image) | `b0225bbd7ffd93d33e0a5c536389ea437397941c5c77aead9b2a6b0d287513b3` |
| [NASA Glenn, Mach Angle](https://www.grc.nasa.gov/www/k-12/airplane/machang.html) (9.13) | whole page | `b2e45bfef8c40dd69036d3a8b81710ff3f561029c1cbe9a762d5e6f6bd2bf25b` |
| [NASA Dryden Fact Sheet FS-2003-11-016, Sonic Booms](https://www.nasa.gov/centers/dryden/pdf/120274main_FS-016-DFRC.pdf) (9.13) | both pages | `7c174992fe3a176d1bb881fda81746a03b10032208751734c8997b2034d38cc1` |
| [Maglieri and Plotkin (1991), Sonic Boom, chapter 10 of a NASA aeroacoustics reference (N92-10608)](https://ntrs.nasa.gov/api/citations/19920001390/downloads/19920001390.pdf) (9.13) | printed pp. 526-530 (eqs 3-7) and 539-541 (figs 15-17; fig. 17 viewed as image); rest searched | `a981e019aba5b880207f1414986acfaa917e62b1573669c965210f6c66fd25ed` |
| [Carlson (1978), Simplified Sonic-Boom Prediction, NASA TP-1122](https://ntrs.nasa.gov/api/citations/19780012135/downloads/19780012135.pdf) (9.13) | pdf pp. 4-16 (symbols, eqs 1-14, correlation text); charts not digitised | `4abca51398973a0aa33977c9e9b07b7577bae8a3e9ec1b76b3149c2656e1b43a` |
| [Cliatt, Haering, Arnac, Hill (2016), Lateral Cutoff Analysis and Results from NASA's Farfield Investigation of](https://ntrs.nasa.gov/api/citations/20160003115/downloads/20160003115.pdf) (9.13) | introduction, Table 1, acoustic cutoff definition | `710cb6ed19c1e32eaa18922766757c386ed5692d64b386ffc650d31d9279f0c2` |
| [Ames Research Staff (1953), NACA Report 1135, Equations, Tables, and Charts for Compressible Flow](https://ntrs.nasa.gov/api/citations/19930091059/downloads/19930091059.pdf) (9.14, 9.15) | printed pp. 618-620 (eqs 71-114) from OCR text; Table II pages 634 and 635 read from page images | `1971643025181d1216b0b0a359d2a5a3adf5d254d3e158e19ba880b368b86e53` |
| [NASA Glenn, Normal Shock Wave Equations](https://www.grc.nasa.gov/www/k-12/airplane/normal.html) (9.14) | whole page | `18e74460b2f5320775b04ee70f0dca72edcaecc61793766a80c05d4e6826fa91` |
| [NASA Glenn, Compressible Area Ratio (A/A*), and Nozzle Design - CD nozzle](https://www.grc.nasa.gov/www/k-12/airplane/astar.html) (9.15) | whole page; also https://www.grc.nasa.gov/www/k-12/airplane/nozzled.html | `2a8ea3055e7df44ae634c8fc874ef78ac6319e955ec9bcedb0ea551fceb2f4e8` |
| [Wassgren (Purdue), Notes on Thermodynamics, Fluid Mechanics, and Gas Dynamics, section 13.18 Flow through Conv](https://engineering.purdue.edu/~wassgren/teaching/ME30800/NotesAndReading/CompressibleFlow_ConvergingDivergingNozzles_Reading.pdf) (9.15) | printed pp. 1361-1364 | `e2dd9fd3dac0c0949031477b9c444a74ce3228b5f3caac824c18a89d1d38a8f5` |
| [NASA NPARC Alliance archive, Converging-Diverging Verification (CDV) Nozzle](https://www.grc.nasa.gov/www/wind/valid/cdv/cdv.html) (9.15) | whole page and data file p75 (others downloaded) | `3e2d43f456d31d1d7bacbd37e2f8f4c3815ca476b1cf84d3eaf49e00ac3c3c93` |
| [NASA NPARC Alliance archive, Sajben Transonic Diffuser (index page, study 2 and study 4)](https://www.grc.nasa.gov/www/wind/valid/transdif/transdif.html) (9.15) | index page, transdif02 page problem description, transdif04 page first half, all pressure data files | `cc072093f07ddc7b14e749c352f445d60c9012f5ca2bc907eb94a5859e0aa0e5` |
| [Hunter (1998), Experimental, Theoretical, and Computational Investigation of Separated Nozzle Flows, AIAA 98-3](https://ntrs.nasa.gov/api/citations/20040090513/downloads/20040090513.pdf) (9.15) | printed pp. 3-4, 7-8 (page 7 viewed as image); rest searched | `b021fb9b48ced7fa16e1d14c6a4eb518ac1a02769c93b6ec1bb7ca58be6fee83` |
| [Wikipedia, Burgers' equation and Ernst Mach (secondary, only for dates)](https://en.wikipedia.org/wiki/Burgers%27_equation) (9.12) | only the sentences on Bateman 1915 and Burgers 1948; and on https://en.wikipedia.org/wiki/Ernst_Mach the sente | `df004291f2316b68b60a5d1c3afaa80c3644c82e2dfcb872298638f6e5c92efe` |
| [Delestre et al., SWASHES: a compilation of shallow water analytic solutions (arXiv 1110.0288)](https://arxiv.org/pdf/1110.0288) (9.6) | Sections 4.1.1-4.1.3 (Stoker, Ritter, Dressler), pp. 22-25 | `a8db1868177525ce469ac9e3a221f86c4a48ca515c8f9625d8f280a8747c24f4` |
| [Nielsen, Xu, Wuthrich & Zhang, Friction effects on quasi-steady dam-break wave propagation on horizontal beds,](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/5D32C8C38FA0FCC496BB9E0108547EA8/S0022112022001823a_hi.pdf/friction-effects-on-quasi-steady-dam-break-wave-propagation-on-horizontal-beds.pdf) (9.6) | Sections 1-5, figure 6 viewed and digitised | `12fc06ab51124ed99ad92ee8828970ca86322a11612afadf7bdb77cf54a8f00c` |
| [Hu & Chanson, hydraulic jump experiments, AFMC 2024, CC BY-NC 4.0](https://staff.civil.uq.edu.au/h.chanson/reprints/Hu_Chanson_afmc_2024.pdf) (9.7) | Text; p. 4 with figures 5 and 6 viewed | `7666c630ce6b55053c82cb24af0fc91742aa22145573b032fe859ffd9747d4b5` |
| [MacTutor biography: Jean-Baptiste Charles Joseph Belanger](https://mathshistory.st-andrews.ac.uk/Biographies/Belanger.html) (9.7) | Paragraphs on 1828, 1838, 1841 and the jump | `b9b9211e4d9e45bb40323a4d9add6ce9cd56a3dd8896159123f6559062af3d9b` |
| [Bhagat, Jha, Linden & Wilson, On the origin of the circular hydraulic jump in a thin liquid film (arXiv 1712.0](https://arxiv.org/pdf/1712.04255) (9.7) | Abstract, scaling eq. 4, criterion eq. 10, results | `89f27b46a38effa22675adac704256a9142be944ef5b38b8cdabee0cd1012e48` |
| [Bhagat, Wilson & Linden, Surface tension origin of the circular hydraulic jump; experimental evidence (arXiv 2](https://arxiv.org/pdf/2010.04107v3) (9.7) | Sections 1-4, Tables 1 and 2 | `6143ca81f310eb9f993d1b2eee3b093da4968b04fe7d483c361c491ddbf2e62d` |
| [Duchesne, Andersen & Bohr, Surface tension and the origin of the circular hydraulic jump in a thin liquid film](https://arxiv.org/pdf/1903.11495) (9.7) | Abstract, energy equation, conclusions | `0bae31fd09d8cedc3c33fbc8d70624718466e1e1d3b6fa54ebd393d85d390a56` |
| [Duchesne & Limat, circular hydraulic jumps: where does surface tension matter? (arXiv 2112.09538), CC BY 4.0](https://arxiv.org/pdf/2112.09538) (9.7) | Sections 1, 3, 4, 5 | `b42e0cef9c0f2c6b81eb897ea9c179520c8d5cda157eaa5f1d5cb61b58685190` |
| [Mallik, Jasak, Wilson, Linden & Bhagat, An experimental and numerical study of the circular hydraulic jump (ar](https://arxiv.org/pdf/2609.22403) (9.7) | pp. 1-10, eq. 4.7, section 5 results, conclusion pp. 26-28, figure 15 viewed | `3be83a3bbd65892f030bc939a674fcf91f42529e19a461554372309eeecb71fc` |
| [de Jager, On the origin of the Korteweg-de Vries equation (arXiv math/0602661)](https://arxiv.org/pdf/math/0602661) (9.8) | History, eqs. 3.7, 4.11, 6.2, 7.11 | `77b5c9aebb719b0e440f36dc344a349230a0c28cd96becc524182f60581c1a76` |
| [J. Scott Russell, Report on Waves, British Association 1844 meeting (published 1845), public domain](https://archive.org/details/reportofbritisha44brit) (9.8) | pp. 319-330 in OCR; tables on pp. 329-330 checked by eye against page images | `222484d0bc45c6971f7975bd1c8e5c315b3ef49a2bdba499a3a22cc1092a55bc` |
| [Pritchard, Making waves: the context and afterlife of John Scott Russell's canal experiments of 1834-1835 (Str](https://strathprints.strath.ac.uk/93868/) (9.8) | Introduction and the passage comparing Russell's own accounts; rest searched only | `ea5254761657f0cb3560092eb4ebcbd96ee024b6384e45366b398c95e85a51e8` |
| [Durham University Solitons lecture notes 2023-24 (author-hosted)](https://www.maths.dur.ac.uk/users/stefano.cremonesi/pictures_animations_Solitons/Solitons_notes_2023_24.pdf) (9.8) | Chapter 1; sections 7.3-7.4, pp. 87-92 | `48123ee4cd6b12133131569723117ffc0b5935024170db8bf75be0620ce97d3d` |
| [Craig, Guyenne, Hammack, Henderson & Sulem, Solitary water wave interactions, Phys. Fluids 18, 057106 (2006), ](https://sites.udel.edu/guyenne/files/2022/03/PF06.pdf) (9.8) | Abstract, overtaking section, Table III | `ff0db6be4abe736ffa331f5650e230ba42c608337ceda6c8c8b73abcc28db747` |

**Not read:** the textbooks the plan names (Kundu, Acheson); Kell 1975 (its formula was checked against the table reprinted by NIST, whose printed formula has a misprint); Zabusky & Kruskal 1965; Noblesse et al. 2014 (known through Moisy & Rabaud). The dates for de Laval, Bateman, Burgers and Mach & Salcher rest on Wikipedia.

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-fluid9*.test.mjs` | 50 tests: dispersion against measured waves, drift traced particle by particle, wake against a direct sum, exact dam-break and soliton solutions, tidal frequencies against published tables, simulated sound speed, NACA 1135 rows, a NASA nozzle case, boom widths, and readouts at edge settings |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs fluid/9 --modes --quiet` | 14 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 168 settings: no script error, overflow or broken number. 140 share links reopened with the same text and controls |
| Looking | Every mode at 1200 px in light theme and at 320 px in dark theme, with extreme settings. Not every mode was seen in all four combinations |
| Full suite, 12 shards from the working tree after integration | 5,358 of 5,358 tests pass |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 0 errors |

## Defects found and repaired

Four reviewers (one per group of lessons) and a source checker raised 61 findings. Other agents reproduced each one before changing anything; all 61 were upheld and repaired. The most serious:

- **9.5:** the computed ripples ahead of the fishing line had a false crossing pattern, because the sum over directions was cut off. It now matches a separate Fourier solution.
- **9.4:** a published model was credited to the interference of bow and stern waves; it is about long, narrow hulls. The direction of the highest waves depended on the reader's screen width, and the wake beside the real ships ignored the hull shape.
- **9.9:** drawn air paths crossed each other, because ripples were always magnified three times.
- **9.11:** the pulse came out 0.2% too fast from its own steepening and coarse slices. The marked gas never met the echo that the caption promised.
- **9.12:** the verdict “no shock forms” flipped on and off during one run; a loss rate was quoted before the shock had formed.
- **9.13:** below Mach 1 the sound seemed to stop at a line ahead of the aircraft; two small spikes came from a table cut short.
- **9.14:** a Mach number was given in one frame while the picture showed another; several wrong guesses counted as solutions.
- **9.15:** the design pressure could not be reached with the slider.
- **9.7:** surface-tension numbers were printed in definitions that did not match the law beside them.

## Limits

The water waves are linear except in 9.6 and 9.8. The storm is treated as one point and one moment. The sink jump and the narrow ship wakes are open disputes, and the lessons say so. The aircraft signature in 9.13 is invented; only its ageing is computed. The computed rebuild time of the ship wake, about 20 to 140 ms, was measured on a busy machine only.
