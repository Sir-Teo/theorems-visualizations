# PSYCH8: Reaction time and attention

Fourteen lessons with interactive views, 41 modes. In thirteen kinds of short task the reader can take the experiment; a simulated observer stands in until then. All tasks share one tested runner (ch08.run.shared.js). Answers stay in the open page: nothing is stored, sent or put into share links. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Donders’ roll and tasks (8.1), Merkel’s means as given by Jastrow (8.2), Garrett’s tables (8.4), Stroop’s sheets (8.7) | Publications of 1868 to 1935 | Cited counts and means |
| Choice times of younger and older people (8.2) | Sleimen-Malkoun, Temprado and Berton 2013, CC BY | Table 1 |
| 17 sessions of mouse pointing (8.3) | GIBIC, bmep-datasets, MIT licence; notice kept beside the data | Trials, rearranged |
| 17 people and three people, times and errors (8.4 to 8.6) | R package rtdists, GPL 3 or later | Our counts, means and fitted numbers only |
| 685 people, colour naming (8.7) | R package afex, GPL 2 or later (Lin and others 2020) | Our summaries only |
| Cueing: 200 people; two crows (8.8) | Zenodo 25107351, CC BY 4.0; Zenodo 8185554, CC0 | One mean per person or session |
| 2,500 search slopes and three laboratory searches (8.9) | Files of J. Wolfe’s laboratory, no open licence | Our counts and means only |
| Changes found by 53 people (8.10) | Zenodo 22862901, CC BY 4.0 | Counts |
| Two-target streams (8.12) | Zenodo 262196 and 20544086, CC BY 4.0 | Counts and means |
| Mental rotation (8.13) | Ganis and Kievit 2015; Zenodo 25486855 and 14275869, CC BY 4.0 | Means and errors |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Donders 1868, Die Schnelligkeit psychischer Processe, Erster Artikel, Archiv f. Anatomie, Physiologie u. wiss. Medicin, pp. 657-681 (German original …](https://archive.org/details/archivfranatom1868leip) | 8.1 | pp. 657-681 in OCR; pp. 666, 668, 672, 680, 681 checked by eye on the page images | `not recorded` |
| [Kuelpe, Outlines of Psychology (English translation 1895 of the 1893 Grundriss), section 70](https://archive.org/details/outlinesofpsycho00klrich) | 8.1 | section 70, pp. 410-415 | `not recorded` |
| [Sternberg 2001, Separate modifiability, mental modules, and the use of pure and composite measures to reveal them, Acta Psychologica 106:147-246 …](https://repository.upenn.edu/bitstreams/2e1f39b0-ff5f-4799-91c3-3168da61c5e5/download) | 8.1 | sections 3.1, 3.1.1, A.1.3.1, footnotes 69 and 71 | `e6a1d6ef6cc87708e16b2981c1ccfb5ae79b67d64924d205feb3d0649601ae98` |
| [Jastrow 1890, The Time-Relations of Mental Phenomena (gives Merkel's means), public domain](https://archive.org/details/timerelationsofm00jastuoft) | 8.2 | pp. 33-37; p. 35 checked on the page image | `not recorded` |
| [Ladd 1887, Elements of Physiological Psychology, public domain](https://archive.org/details/physioelementsof00laddrich) | background | pp. 486-487 only | `not recorded` |
| [Laming 2010, Statistical Information and Uncertainty: A Critique of Applications in Experimental Psychology, Entropy 12:720-771 (CC BY)](https://www.mdpi.com/1099-4300/12/4/720/pdf?version=1424784717) | 8.2 | section 3.1, pp. 734-735 | `9b33e3d137fd2e054741945403f220c50e82bbdc051eb7df96cdd8691ca21925` |
| [Usher, Olami, McClelland 2002, Hick's law in a stochastic race model with speed-accuracy tradeoff, J. Math. Psych. 46:704-715 (author's page)](https://stanford.edu/~jlmcc/papers/UsherOlamiMcC02.pdf) | 8.2 | abstract, introduction, discussion | `66d20ea18f2d0c5cf856550337d3c8a77fe74ef3fb663c1143bc72d5e2bdfac8` |
| [Sleimen-Malkoun, Temprado, Berton 2013, Age-related dedifferentiation of cognitive and motor slowing: comparison of Hick-Hyman and Fitts' laws …](https://www.frontiersin.org/articles/10.3389/fnagi.2013.00062/pdf) | 8.2 | methods, Table 1, efficiency functions | `f20b170e563b4e2273fd4e819fd4dda3db51f3e5e9f1b36ab7145285994c922f` |
| [Effects of average uncertainty and trial-type frequency on choice response time: a hierarchical extension of Hick/Hyman Law, Psychon. Bull. Rev. …](https://link.springer.com/content/pdf/10.3758/s13423-017-1263-2.pdf) | 8.2 | parts of the abstract and introduction (search hits, not the full text) | `f5c55bf97a94d79cc09d5755384b1d176e484813a0d5e798d36512f1e7587842` |
| [MacKenzie 2018, Fitts' Law, Wiley Handbook of HCI chapter 17 (author's page; reprints Fitts 1954 1-oz table)](https://www.yorku.ca/mack/hhci2018.html) | 8.3 | whole chapter, Table 17.1 | `fcce0ffb0a813935c0c2e8df60ab8715566ea1401e1bca960b8e8ce5d70a7345` |
| [MacKenzie 1992, Fitts' law as a research and design tool in human-computer interaction (author's page)](https://www.yorku.ca/mack/hci1992.html) | 8.3 | Fig. 6 regressions and surrounding text | `33ce82697826ec00403a3e9b52dbd9a1e17fec3171ac451b5ab1341ecb088dfe` |
| [On the Measurement of Movement Difficulty in the Standard Approach to Fitts' Law, PLoS ONE 2011, doi 10.1371/journal.pone.0024389 (CC BY)](https://doi.org/10.1371/journal.pone.0024389) | 8.3 | abstract, start of section 2 | `70ce9a1fc9acfad2083c4a6ce27ac4d5a480096f2cf14bfd972bbceec3367e39` |
| [gibic-leici/bmep-datasets, trial-level one-dimensional mouse pointing (MIT licence, GIBIC 2023)](https://github.com/gibic-leici/bmep-datasets) | 8.3 | licence, readmes (titles only) and all 17 session files of Dataset001 | `not recorded` |
| [Garrett 1922, A study of the relation of accuracy to speed, Archives of Psychology No. 56 (public domain in the US)](https://archive.org/details/relation_of_accuracy_to_speed) | 8.4 | Table II, thrusting tables, Table XVIII, p. 85; four page images checked | `not recorded` |
| [Heitz 2014, The speed-accuracy tradeoff: history, physiology, methodology, and behavior, Front. Neurosci. 8:150 (CC BY)](https://doi.org/10.3389/fnins.2014.00150) | 8.4 | history and methodology sections | `f4ff40d167aa2a1fc41c6e8ee53397d460dab3ece90621fda084e58ddcdba76b` |
| [rtdists 0.12-0 R package (GPL >= 3): data sets rr98 (Ratcliff & Rouder 1998, expt 1) and speed_acc (Wagenmakers et al. 2008, expt 1)](https://cran.r-project.org/src/contrib/rtdists_0.12-0.tar.gz) | 8.4, 8.5, 8.6 | DESCRIPTION, help pages for both data sets, all rows of both | `cf9ff4638cee0e8f412c02b950616eb9b6544a58654e1ae1d0dd264f1c76d3a1` |
| [Ratcliff & McKoon 2008, The diffusion decision model: theory and data for two-choice decision tasks, Neural Computation 20:873-922 (authors' page)](https://u.osu.edu/ratcliffmckoon/files/2018/09/neuralcomp08-2givves.pdf) | 8.5, 8.6 | pp. 874-878, 893, section 6 on competing models | `0f68f38eac7737f78b2c64c71831b1057c6e7e66808906195911784955ee7287` |
| [fddm paper: fast approximations of first-passage time densities of the Ratcliff diffusion model, arXiv 2104.01902](https://arxiv.org/abs/2104.01902) | 8.5 | introduction, sections 2.2-3, equations 4-8 | `185d0592e1b63b5e4b75a72ea1920cdbf544865c5be8faac3d757b4edbb04241` |
| [Wabersich & Vandekerckhove 2014, The RWiener package, R Journal RJ-2014-005](https://journal.r-project.org/archive/2014/RJ-2014-005/) | background | model definition | `fdc9809bc21fe00a03a88f4e37d68162207fc40693666aa5144f387686445d32` |
| [Zhang 2012, The effects of evidence bounds on decision-making, Front. Psychol. 3:263 (CC BY)](https://www.frontiersin.org/articles/10.3389/fpsyg.2012.00263/pdf) | 8.5 | pp. 2-4 | `ab7e954cbb453dafaeae98127723fa063fcfa569e0e0b14cfc34af3779d85123` |
| [Heathcote & Love 2012, Linear deterministic accumulator models of simple choice, Front. Psychol. 3:292 (CC BY)](https://www.frontiersin.org/articles/10.3389/fpsyg.2012.00292/pdf) | 8.5 | pp. 2-3 and the identifiability passage | `3ed9a528539cce66f38508958ecd53eb089eced257232d6323ee117e1a69c3aa` |
| [Matzke & Wagenmakers 2009, Psychological interpretation of the ex-Gaussian and shifted Wald parameters, Psychon. Bull. Rev. 16:798-817](https://link.springer.com/content/pdf/10.3758/PBR.16.5.798.pdf) | 8.6 | abstract, pp. 798-801, conclusions | `f2a2ff259182bed1007cdd444658a9c27c8955995530e18126b3bc7774db71d1` |
| [Rousselet & Wilcox, Reaction times and other skewed distributions: problems with the mean and the median, bioRxiv 383935 v3](https://www.biorxiv.org/content/10.1101/383935v3) | 8.6 | abstract, introduction, bias sections | `d489181496fe4a1319c59cc43503562da08ae976508c8802b4e022507dc73c07` |
| [Miller, Another warning about median reaction time, Meta-Psychology 7, MP.2020.2472 (CC BY 4.0)](https://open.lnu.se/index.php/metapsychology/article/view/2472/3401) | 8.6 | abstract and introduction | `d335819368282c2a865d30630ab7178cb9df5b180da70f8f9bc06b75a600ba38` |
| [Newell & Rosenbloom 1981, Mechanisms of skill acquisition and the law of practice (CMU KiltHub, In Copyright, free to read)](https://doi.org/10.1184/R1/6607199.v1) | 8.2, 8.14 | sections on the law, the data sets and curve fitting; fit table OCR is poor | `f02467a219a64e3f8bc93ed32785f4772942fca8f867df1a682a1c371d7d293a` |
| [Heathcote, Brown, Mewhort 2000, The power law repealed: the case for an exponential law of practice, Psychon. Bull. Rev. 7:185-207](https://link.springer.com/content/pdf/10.3758/BF03212979.pdf) | 8.14 | abstract, functions, results for unaveraged data | `03bee013c9d2210bdfde180cb88f562b04431cc1876cf4c4f2409e40370d120e` |
| [Evans, Brown, Mewhort, Heathcote 2018, Refining the law of practice, Psychol. Review (author manuscript, In Copyright), doi 10.1037/rev0000105](https://doi.org/10.1037/rev0000105) | 8.14 | abstract and introduction of the University of Tasmania figshare manuscript 22964183 | `3928c6a39246f508d53dfb1042a34305855997cb04526ddd2caa88d55d921d2f` |
| [Donner & Hardy 2015, Piecewise power laws in individual learning curves, Psychon. Bull. Rev. 22:1308-1319 (published open access)](https://link.springer.com/content/pdf/10.3758/s13423-015-0811-x.pdf) | 8.14 | abstract, model equations, results p. 1312 | `504c5a38e5a6d2525b5630b87a024626c456d25db26abf4f3feb636c0f6e276f` |
| [Bridges, Pitiot, MacAskill, Peirce 2020, The timing mega-study, PeerJ 8:e9414 (CC BY)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7512138/) | 8.1, 8.2, 8.3, 8.4, 8.6, 8.14 | abstract, methods, Table 3, discussion | `1a6f3c5faca75154ebe13e3ad63cea13ec7e9c870d17a5828ca76f500fad5a11` |
| [Online timing accuracy and precision: platforms, browsers and participants' devices (appears to be Anwyl-Irvine et al. 2021, Behavior Research …](https://pmc.ncbi.nlm.nih.gov/articles/PMC8367876/) | 8.1, 8.2, 8.3, 8.4, 8.6, 8.14 | abstract, introduction passage on Bridges, display-timing results | `bb932322699e30c17afd3d9273b5281f55c90a2a4548c32be346ad407c451be2` |
| [Stroop, J. R. (1935). Studies of interference in serial verbal reactions. J. Exp. Psychol. 18, 643-662. Classics in the History of Psychology (York …](https://psychclassics.yorku.ca/Stroop/) | 8.7 | Whole text, and all seven tables plus the practice figure, which are JPG scans (table1.JPG to table7.JPG, plan.JPG, fig2.JPG) read by eye. No open licence … | `e24fe4a8177de0afec3d75e6a0017284b58bb3494e10882a2f5a7f6a3968841b` |
| [Cattell, J. McK. (1886). The time it takes to see and name objects. Mind 11, 63-65](https://zenodo.org/records/1707687) | 8.7 | All 3 pages (OCR; the fractions in the OCR are damaged). Zenodo record marked CC0. | `2424222716acc8d736b67f5e5d1f089124d0119f69c8d1fdafdae677f7cb82de` |
| [MacLeod, C. M. (1991). Half a century of research on the Stroop effect. Psychol. Bull. 109, 163-203 (author's lab page, University of Waterloo)](https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/files/strooprev_0.pdf) | 8.7 | Appendix B items 1-16, the practice section, the neutral-control passage, the Cattell passage | `0b57e946266e97a5257ef6eb74f786ff39f9f6b6bc7ef27c3aa9af98e66e3fd0` |
| [MacLeod, C. M. & Dunbar, K. (1988). Training and Stroop-like interference. JEP:LMC 14, 126-135 (author's lab page)](https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/files/jeplmc88stroop.pdf) | 8.7 | Printed pp. 129, 132, 133 (Tables 1 and 3, method of Experiment 3), read from page images | `de980a0387eacb895ca75073be0893a206c00ac297a3c86612b14cae65cfbb8b` |
| [R package afex 1.5-1, dataset stroop (Lin, Saunders, Friese, Evans & Inzlicht 2020, Psychol. Sci.)](https://cran.r-project.org/src/contrib/afex_1.5-1.tar.gz) | 8.7 | man/stroop.Rd, DESCRIPTION, and all 246,600 trials | `68c5bb370579e288c4e11603a84aa637d2c44995faee10ebc2b42ebd86c03dbb` |
| [Hedge, Powell & Sumner (2018). The reliability paradox. Behav. Res. Methods (CC BY 4.0)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5990556/) | 8.7, 8.8 | Method for the Stroop and Posner tasks, Tables 1-2, results | `1f94944a44ab2f852c5463959f9730ce6edaea145243b08f68bd5f7789f776c3` |
| [Posner, M. I. (2016). Orienting of attention: then and now. QJEP (author manuscript, PMC4345129)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4345129/) | 8.8 | Sections on the method, central and peripheral cues, eye movements | `e7a05131c90c1d832fdeb29d4ba5977b76ad7e0a90980f5d2a72e30f703cd150` |
| [Posner, Snyder & Davidson (1980). Attention and the detection of signals. JEP:General 109, 160-174 (ABSTRACT ONLY, via Europe PMC)](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:%2210.1037/0096-3445.109.2.160%22&format=json&resultType=core) | 8.8 | Abstract only | `not recorded` |
| [Scholarpedia: Inhibition of return](http://www.scholarpedia.org/article/Inhibition_of_return) | 8.8 | All text sections up to Effects of IOR | `9e0fe8b616feb6146d8894da2758beb9d363ed6b220ce4c973d2daa975f0280d` |
| [Blair, Capozzi & Ristic (2017). Where is your attention? Vision 1(3), 19 (CC BY 4.0)](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6836279/fullTextXML) | 8.8 | Introduction, results of both experiments | `242fa40b8d30d9a031535b3f088e75dec59c0d290fd8bd67014f7eeb71620466` |
| [Eckstein, Shimozaki & Abbey (2002). The footprints of visual attention in the Posner cueing paradigm. J. Vision 2(1):3 (ABSTRACT ONLY)](https://doi.org/10.1167/2.1.3) | 8.8 | Abstract only; the journal site returned 403 | `not recorded` |
| [Srivastava, Wang & Eckstein (2025). Emergent neuronal mechanisms mediating covert attention in CNNs. PNAS](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC12646230/fullTextXML) | background | Abstract and introduction | `4835689fc25acd4f07ba448a273f30d8177b742e1e03734c89a8e09ced5b7518` |
| [Carrasco, M. (2011). Visual attention: the past 25 years. Vision Research (author manuscript)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3390154/) | 8.8 | Sections on the cueing paradigm, endogenous and exogenous attention | `1f6c08171a24ee0432519d82e848f1d4b4fd31cb6e90cba5fb91ab0cadbc30e5` |
| [Visual Attention Lab (Wolfe), data sets page with descriptions](https://search.bwh.harvard.edu/new/data_set_files.html) | 8.9 | Whole page | `5fded724d024458c80ece495a41219f807cbff173f0a7fd090885fe7124c2f43` |
| [Wolfe, Palmer & Horowitz (2010). Reaction time distributions constrain models of visual search. Vision Res. 50, 1304-1311 (PMC2891283)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2891283/) | 8.9 | Introduction and mean RT results | `4b236d21309e34d92b1d05c7abfa76b94d1e8c781ed587f58798e8fc42271736` |
| [Wolfe, J. M. (1994). Guided Search 2.0. Psychon. Bull. Rev. 1, 202-238 (free at Springer)](https://link.springer.com/content/pdf/10.3758/BF03200774.pdf) | 8.9 | Bottom-up activation, slope ratio passage (708 slope pairs) | `7b95bc9d61a6650d565157079f16df0c506cf520a5fcafb7bf2886e3fdc6951f` |
| [Wolfe, J. M. (2021). Guided Search 6.0. Psychon. Bull. Rev. (PMC8965574)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8965574/) | 8.9 | Introduction, history of feature integration theory, serial/parallel section, slope ratios | `38cacb9ead26c6b999537ea9d92d4cf9c056d70ad9c93144d9ac92e0fb247513` |
| [Rensink, O'Regan & Clark (1997). To see or not to see. Psychol. Sci. 8(5), 368-373 (author's page)](https://www.cs.ubc.ca/~rensink/publications/download/PsychSci97-RR.pdf) | 8.10 | Whole paper to the general discussion; the values of the Figure 3 bars are not printed | `ab5ff9de7cfcc778fba44d98944eb29ca7cc5c6dc25e489b54b1a32aa12ab53c` |
| [Simons & Levin (1998). Failure to detect changes to people during a real-world interaction. Psychon. Bull. Rev. 5, 644-649 (free at Springer)](https://link.springer.com/content/pdf/10.3758/BF03208840.pdf) | 8.10 | Method and results of both experiments | `074c84d1401059cf3a5d3a0b2a7a46cef5749b3f5e68c694c67c03f93166ed60` |
| [Le Moan (2026). Controlled eye-tracked change blindness in geometric patterns, Zenodo 22862901, S3_Data.zip and S1 Appendix (CC BY 4.0)](https://zenodo.org/records/22862901) | 8.10 | README, LICENSE, S1 appendix page 1, trial_data.csv | `da76b1abff4db4c0ab875853c6916fc8326e09ddfdfafde3d096493d94771393` |
| [Frey, Koenig, He & Brascamp (2024). A novel, semi-automatic procedure for generating slow change blindness stimuli. Neurosci. Conscious. (PMC10860497)](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10860497/fullTextXML) | 8.10 | Abstract, introduction and method excerpts | `216e866466300e79e82ae0c68fb0dd0735db7bc0bea5369a5f68da3648b1c53f` |
| [Simons & Chabris (1999). Gorillas in our midst. Perception 28, 1059-1074 (author's page)](http://www.chabris.com/Simons1999.pdf) | 8.11 | pp. 1064-1072 including Table 1 | `93be9203c62b118d9a26611f774d4913c61f99c738fb7ae50752f4701193d48f` |
| [Drew, Vo & Wolfe (2013). The invisible gorilla strikes again. Psychol. Sci. (PMC3964612)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3964612/) | 8.11 | Whole text | `dc2010d69042eeedc49fdc914395d7252d1153366fe2434ca14072905d9937bb` |
| [Nartker, Firestone, Egeth & Phillips (2025). Sensitivity to visual features in inattentional blindness. eLife (open access)](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC12088676/fullTextXML) | 8.11 | Introduction, Experiments 1-4, Box 1, figure captions | `6abbe957985bc6c45648ac94609fe35525f14b4139950d57194ab10d8e3b7744` |
| [Simons, D. J. (2010). Monkeying around with the gorillas in our midst. i-Perception (PMC3563049)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3563049/) | 8.11 | Whole text | `d05a317ba31e6e275044233f41d243a29b0ac122914283e9041aab6d76f722fe` |
| [Scholarpedia: Inattentional blindness](http://www.scholarpedia.org/article/Inattentional_blindness) | 8.11 | Overview, criteria, amnesia and agnosia sections | `e1d6d3801487306e9622fc99ad40fe1d874ba8e6cf63bda3eeb956bd38a1c4a6` |
| [Most et al. (2001). How not to be seen. Psychol. Sci. (ABSTRACT ONLY)](https://doi.org/10.1111/1467-9280.00303) | 8.11 | Abstract only | `not recorded` |
| [Broadbent & Broadbent (1987). From detection to identification. Percept. Psychophys. 42, 105-113 (free at Springer)](https://link.springer.com/content/pdf/10.3758/BF03210498.pdf) | 8.12 | Experiments 1 and 3 with Table 1, parts of Experiment 2 | `2979045af31d87aafad6162007b576beaf9cb8e7ec06e32ce20b92f87e1a643b` |
| [Dux & Marois (2009). The attentional blink: a review of data and theory (PMC2915904)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2915904/) | 8.12 | Introduction, account of Raymond et al. 1992, theory passages | `cb59459c0550f3bf85077b984b4cd05281df73f665c6f2028582e7eb776c6c43` |
| [Scholarpedia: Attentional blink (Shapiro, Raymond & Arnell)](http://www.scholarpedia.org/article/Attentional_blink) | 8.12 | Whole text except the references | `c62fe315e4719e6b0d9d4e0375e75a2af1a6930372eba08388f6e2a06d9fe85f` |
| [Data set to Marx, Hansen-Goos, Thrun & Einhauser (2014), J. Vision 14(14):4; Zenodo 262196 (CC BY 4.0)](https://zenodo.org/records/262196) | 8.12 | readme and all 65,280 trials | `370f525366514175db991d510fc8341146231d4ba25b6cd44706bb6936d719f0` |
| [Shepard & Metzler (1971). Mental rotation of three-dimensional objects. Science 171, 701-703 (ABSTRACT ONLY)](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:%2210.1126/science.171.3972.701%22&format=json&resultType=core) | 8.13 | Abstract only | `not recorded` |
| [Ganis & Kievit (2015). A new set of three-dimensional shapes for investigating mental rotation processes. J. Open Psychol. Data 3(1):e3](https://ndownloader.figshare.com/files/1886193) | 8.13 | pp. 1-14 and Table 1 | `87e2656179eccd31cfaa990f92493f1eb1acc7ae02f12539fdb967a26906b909` |
| [Pearson & Kosslyn (2015). The heterogeneity of mental representation: ending the imagery debate. PNAS (ABSTRACT ONLY)](https://doi.org/10.1073/pnas.1504933112) | 8.13 | Abstract only | `not recorded` |
| [W3C WAI. Understanding SC 2.3.1: Three Flashes or Below Threshold (WCAG 2.2)](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) | 8.10, 8.12 | Criterion text, definitions of flash and red flash | `757737e8059a00f917fc98735875a2da70f205fb9a45146b3fdb3556f1fe5e3b` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-psych8*.test.mjs` | 65 tests: the runner (13 kinds of task at five frame rates, balance of plans, pauses, late frames, limit on flashes, coverage of intervals, one press giving one answer), published tables and fits, simulated observers, data against their sources, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs psych/8 --modes --quiet` | 14 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 168 settings: no script error, broken number, overflow or empty picture |
| Share links | 140 links made in one page and opened in another: every setting and readout the same |
| Looking | All 41 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Four reviewers and a source check raised 50 findings, and a look at all pictures raised one group for each of the four authors. Other agents reproduced each one before changing anything; all 54 were upheld and repaired. The most serious:

- **Shared runner:** on a touch screen one tap could answer two questions, because new buttons appeared under the finger. A press now counts only on the button where it began.
- **8.2:** the test between two explanations rejected a true observer about half the time if times bend; and a slider changed the picture after the reader’s own run but not the results.
- **8.3:** a rate that ignored misses was shown as the reader’s rate; a figure for the distance really covered was not computed that way.
- **8.5:** a fit called the best was not the best, on the page’s opening state.
- **8.6:** intervals printed as 95% missed the truth far more often at some settings.
- **8.7:** people were said to be tested twice, but the data are two halves of one session.
- **8.8:** a test of seeing against deciding was given without the condition that makes it valid.
- **8.10:** a street could come back after a pause and be counted again.
- **8.11:** a reviewer’s objection in a live dispute was reported by half.
- **8.12:** the chance of guessing right was given as half its true value.
- **8.13:** the lowest number of trials on offer could never give a result.

## Limits

**No person has taken the tasks yet:** all sessions were run by scripts in one browser at 60 frames a second. Real phones, Safari, Firefox and screen readers were not tested. Absolute times depend on screen and keyboard; only differences within a session mean something, and the pages say so. The pages are not a test of anyone’s abilities. The size of simulated effects is our choice, or close to one older study. Several originals were read only as abstracts or not at all; the pages say so.
