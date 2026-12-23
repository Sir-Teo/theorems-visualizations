# CTRL7: Frequency response: Bode and Nyquist

Eighteen lessons with interactive views, 51 modes: measuring a loop with sine waves, Bode plots, turns around a point, Nyquist’s criterion with poles on the axis, margins, delay, the link between gain and phase, the Nichols chart, loops with a limit, and two lessons about papers by Nyquist (1932) and Bode (1940). Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 162 responses of single hawkmoths to a moving artificial flower (7.1) | Stöckl, Kihlström, Chandler and Sponberg, Dryad 10.5061/dryad.94kt2, CC0 | Rows compared with the source workbooks; one animal that appears twice is named |
| Gain and phase of the X-29 aircraft in flight, up to 24 rad/s (7.8) | Clarke and others 1994, NASA TM-4598 (US government) | Read off a figure, with the stated error; the printed curves go on to about 45 rad/s |
| X-29 models at six points, calculated and not flown (7.7) | Grauer 2025, NASA Langley (US government) | Table 2, recomputed poles and margins |
| Amplifier test of 1934 (7.17) | Peterson, Kreer and Ware 1934 | Readings off Fig. 10 with the stated error |
| Examples and formulas | Åström and Murray, Nyquist 1932, Bode 1940 and others | Numbers with citation; no figures or sentences taken |
| 240 random loops, switching tests, critical gains | Our own calculations with stated seeds | Tables |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [K. J. Åström and R. M. Murray, Feedback Systems, 2nd ed., v3.1.5 (24 Jul 2020), authors' public electronic copy](https://www.cds.caltech.edu/~murray/books/AM08/pdf/fbs-public_24Jul2020.pdf) | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9 | §9.6 (Bode plots, AFM and pupil examples), §10.1-10.3 and exercises. Terms on p.1: personal use only, no reproduction; use facts and equations, do not copy … | `e2fa6992fe5a4773e0e8857b90a4d7d1aa10af0a48fb3b8d45e6f7c1d8bad7ec` |
| [J. Doyle, B. Francis, A. Tannenbaum, Feedback Control Theory (Macmillan, 1990), Francis's own page](http://www.control.utoronto.ca/people/profs/francis/dft.pdf) | 7.4, 7.5, 7.6, 7.7 | pp.36-37 (internal stability, Nyquist criterion) and pp.50-51 (margins) | `78ce9401e16b8579779bd731f65b94fb161e6ef082326358fc940ab9615aee39` |
| [H. Nyquist, Regeneration Theory, Bell System Technical Journal 11(1), January 1932, 126-147 (Internet Archive OCR text)](https://archive.org/download/sim_att-technical-journal_1932-01_11_1/sim_att-technical-journal_1932-01_11_1_djvu.txt) | 7.1, 7.4, 7.9 | Whole article in OCR; formulas in the OCR are damaged, so check symbols against the page scan. No rights field on the archive record. | `9f6073c851c5d345635bc94a792f6d0f86d8558686bb1fd31af5e1022caeba84` |
| [H. S. Black, Stabilized Feedback Amplifiers, Bell System Technical Journal 13(1), January 1934 (Internet Archive OCR text)](https://archive.org/download/sim_att-technical-journal_1934-01_13_1/sim_att-technical-journal_1934-01_13_1_djvu.txt) | 7.4 | Stability section, pp.11-12 and Fig. 5 caption | `f61e4e176b23b2c071e38757d24e652f714b9603b34d95e70ff7653c16824f78` |
| [E. Peterson, J. G. Kreer, L. A. Ware, Regeneration Theory and Experiment, Bell System Technical Journal 13(4), October 1934, 680-700, doi …](https://archive.org/download/sim_att-technical-journal_1934-10_13_4/sim_att-technical-journal_1934-10_13_4_djvu.txt) | 7.1, 7.4, 7.9 | Main text of the article up to the start of the negative-impedance section, p.698 (OCR lines 14533-16250); the figures themselves were not digitised | `9c27a78b32486521344c7db3d2cf25f1564ab2c6382d196f0a2e115b3d8780ca` |
| [H. W. Bode, Relations Between Attenuation and Phase in Feedback Amplifier Design, Bell System Technical Journal 19(3), July 1940, 421-454 (Internet …](https://archive.org/download/sim_att-technical-journal_1940-07_19_3/sim_att-technical-journal_1940-07_19_3_djvu.txt) | 7.6, 7.9 | pp.421-422, 432-433, 453-454 | `7afcd51f691a69013a9f4de836e00eca1132b5880867d7e0ae04776613c1b20d` |
| [Editors' introduction to Nyquist's paper, in Control Theory: Twenty-Five Seminal Papers (1932-1981), publisher's excerpt](https://catalogimages.wiley.com/images/db/pdf/0780360214.excerpt.pdf) | 7.4 | pp.1-2 of the excerpt (secondary source for the history) | `e6a8124801b6ff410994a6a3f0722106b28de7aee0dc999ec1a0a9edea3c4411` |
| [J. A. Grauer (NASA Langley), Bounds on Robustness Limitations for Unstable Aircraft Using the Bode Sensitivity Integral (2025)](https://ntrs.nasa.gov/api/citations/20240014107/downloads/2025_BodeIntegralv4.pdf) | 7.6, 7.7 | pp.4-8 including eq. (7) and Table 2 | `b92cd099c9b7cee3bdc8b66d9c8d1b1142825915b46755e029bdc5d1366bf93e` |
| [R. Clarke, J. J. Burken, J. T. Bosworth, J. E. Bauer, X-29 Flight Control System: Lessons Learned, NASA TM-4598 (1994)](https://ntrs.nasa.gov/api/citations/19940029878/downloads/19940029878.pdf) | 7.1, 7.8 | pp.12-5 to 12-7 and Fig. 5, read as page images because the text layer is unusable. NTRS record: GOV_PUBLIC_USE_PERMITTED. | `bad2cb45ee967bfc455b906a48d3439c1f367bc8dadd15d739854d3501e8f4f7` |
| [J. J. Burken, Flight-Determined Stability Analysis of Multiple-Input-Multiple-Output Control Systems, NASA TM-4416 (1992)](https://ntrs.nasa.gov/api/citations/19930001990/downloads/19930001990.pdf) | background | First pages only; background, no fact below rests on it | `19f96f46f63955fec6f6aea237faa589136ce03e35607776f3c3bfc65ce11849` |
| [A. L. Stöckl, K. Kihlström, S. Chandler, S. Sponberg, hawkmoth flower-tracking data set, doi 10.5061/dryad.94kt2 (CC0)](https://zenodo.org/records/4945156) | background | README and the three Analysis_*.xlsx files. The checksum is for data.zip; the README has SHA-256 … | `d451a239460a56a9fdc8b4dd7619086f9b2afbb01542144cb9c7595e2b6504e5` |
| [Stöckl et al., paper to the hawkmoth data, Philosophical Transactions of the Royal Society B (2017), doi 10.1098/rstb.2016.0078, University of …](https://kops.uni-konstanz.de/server/api/core/bitstreams/ff9b9218-636d-4cd5-b95e-cee5f7b9ec97/content) | 7.1 | Methods and system-analysis passages | `21a459d99abc039608cdffc1c0e4d51411631e902e626be111658d22e95bc3e7` |
| [H. Nyquist, Regeneration Theory, Bell System Technical Journal 11(1), Jan 1932, 126-147, doi 10.1002/j.1538-7305.1932.tb02344.x](https://archive.org/details/bstj11-1-126) | 7.17 | Full text (OCR) with scan available. No licence stated in the archive metadata, so quote briefly and redraw figures. | `e09f73934c1af66ffa29a4cae7e1ed94c07480bd3a445f6f5ad4af7a7c0c12e7` |
| [E. Peterson, J. G. Kreer, L. A. Ware, Regeneration Theory and Experiment, BSTJ 13, Oct 1934, 680-700](https://archive.org/details/bstj13-4-680) | 7.17 | Full text (OCR); Fig. 10 on p.695 viewed enlarged in the scan. No licence stated. | `55cee4522a3b4cd49583cd13910f9ff510b2b099a02f18b1980aa89d17daf691` |
| [H. W. Bode, Relations Between Attenuation and Phase in Feedback Amplifier Design, BSTJ 19(3), July 1940, 421-454, doi …](https://archive.org/details/bstj19-3-421) | 7.10, 7.18 | Full text (OCR); pages 426, 428, 430, 441, 442 checked in the scan. No licence stated. | `ce1c41349c163085868133e2644f41cba3760f08ef2fd10d110db16119770934` |
| [H. M. James, N. B. Nichols, R. S. Phillips (eds), Theory of Servomechanisms, MIT Radiation Laboratory Series 25, McGraw-Hill 1947](https://archive.org/details/MITRadiationLaboratorySeries25TheoryOfServomechanisms) | 7.12 | Preface, section 4.11 (pp.179-186), and the passages citing Hall; pp.180 and 185 checked in the scan. Copyright 1947 McGraw-Hill, no open licence stated. | `0806ee94bdac064b250defc2559ebe8335148fe3a5ab7bf205baef24dd9b0455` |
| [K. J. Astrom, R. M. Murray, Feedback Systems, 2nd ed., authors' free electronic edition v3.1.5, 24 July 2020](https://www.cds.caltech.edu/~murray/books/AM08/pdf/fbs-public_24Jul2020.pdf) | 7.10, 7.11, 7.15 | Chapter 10 (sections 10.2-10.6). Copyright Princeton University Press. | `e2fa6992fe5a4773e0e8857b90a4d7d1aa10af0a48fb3b8d45e6f7c1d8bad7ec` |
| [J. Doyle, B. Francis, A. Tannenbaum, Feedback Control Theory (1990 text on the author's page)](https://www.control.utoronto.ca/people/profs/francis/dft.pdf) | 7.14 | Section 4.2, pp.50-52. | `78ce9401e16b8579779bd731f65b94fb161e6ef082326358fc940ab9615aee39` |
| [A. Megretski, MIT 6.241 (2006), Lecture 13: small gain](https://web.mit.edu/6.241/ameg_www_fall2006/www/images/L06smallgain.pdf) | 7.14 | All. | `1a5fd06c5ff5315e37c91c3b1bebe31fb6c245e26278951a251b5cb82a21e27e` |
| [M. Y. Wu, C. A. Desoer, Input-Output Properties of Multiple-Input Multiple-Output Discrete Systems: Part II, NASA-CR-105420 (NTRS 19690026528; NTRS …](https://ntrs.nasa.gov/api/citations/19690026528/downloads/19690026528.pdf) | 7.14 | Abstract, start of section IV with Theorem 1, and passages naming Zames and Sandberg only. | `42176897b48154e1788a5a90ad9a5f9ab28bf6489e6c5add98e7973fc6bc25f3` |
| [I. W. Sandberg, A frequency-domain condition for the stability of feedback systems containing a single time-varying nonlinear element, BSTJ 43(4) …](https://archive.org/details/bstj43-4-1601) | 7.16 | All. No licence stated. | `48ba6d23048605cfa39ca60bf8af39cfada17232febf7f03a02508cbbcedffe9` |
| [K. S. Narendra, J. H. Taylor, Frequency Domain Criteria for Absolute Stability, Academic Press 1973 (author's page)](https://www.ece.unb.ca/jtaylor/Publications/Frequency_Domain_Criteria_for_Absolute_Stability-ocr.pdf) | 7.16 | p.98, p.125, pp.155-157. | `a479cc8e16df3e8431e6e91df94811b5389adced5d3fd4c81a22281013e50f73` |
| [N. V. Kuznetsov et al., Counterexamples to the Kalman Conjectures, IFAC-PapersOnLine 51-33 (2018) 138-143](https://jyx.jyu.fi/bitstreams/d22d9b3f-d167-4acf-bf69-c1f3ece0cb0a/download) | 7.16 | All. Marked In Copyright. | `e4b5e9f9edff40aa33febf7d1386d666add59d9b1451e927f8f497a619f65325` |
| [C. Guiver, H. Logemann, The circle criterion for a class of sector-bounded dynamic nonlinearities, Math. Control Signals Syst. 2022 (open access)](https://link.springer.com/article/10.1007/s00498-022-00324-3) | 7.16 | Abstract, introduction and Corollary 3.2 only. | `2d5a527d4d1ed0b8ce3d6e8f149732497c3f25747c376aedcc7ea7f0d6b6cb53` |
| [K. H. Johansson, A. Rantzer, K. J. Astrom, Fast switches in relay feedback systems, Automatica 35 (1999) 539-552](https://people.kth.se/~kallej/papers/relay_automatica99.pdf) | 7.15 | Sections 1-3; Example 1 checked in the page image. | `401d52a3bcb4fab9f27aa71eb770acf0e1402226b0d80d193cdb3330e0bab3ef` |
| [KTH EL2620 Nonlinear Control, Lecture 6: describing function analysis (2010)](https://kth.se/social/upload/4fd0a7d6f276547736000002/lec06.pdf) | 7.15 | All slides. | `ccca7962005a2d73968ced208f880b3ad50ccef23edf19cd77d8fe27cfc63217` |
| [K. J. Astrom, T. Hagglund, Automatic tuning of simple regulators, Lund report TFRT-7269, March 1984](https://lup.lub.lu.se/search/files/47932505/7269.pdf) | 7.15 | All 10 pages, in the scan. | `696ab4a17a99e44a7bd80138088e44e90d056808bb6465f2ea27d055c70055ac` |
| [S. Engelberg, Limitations of the describing function for limit cycle prediction, IEEE TAC 2002, doi 10.1109/tac.2002.804473](https://doi.org/10.1109/tac.2002.804473) | 7.15 | Abstract only, on an indexing page; the checksum is of that saved page, not of the paper. | `f98fc1845e0e4c96ca6ae835b6911a69c10d54f88c47b78da88a2977106df148` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-ctrl7*.test.mjs` | 72 tests: turn counts against computed roots for every loop on offer, both ways round a pole on the axis, margins and distances, delay limits, the gain-phase integral, Nichols contours, partial fractions, describing functions against exact runs, the circle criterion with counterexamples, published examples, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs ctrl/7 --modes --quiet` | 18 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 216 settings: no script error, broken number, overflow or empty picture |
| Share links | 180 links made in one page and opened in another: every readout the same; in one case (7.1) the stored position of the slider for the number of records differed but gave the same number |
| Looking | All 51 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Four reviewers and a source check raised 46 findings, and a look at all pictures raised one group of layout faults for each of the four authors. Other agents reproduced each one before changing anything; all 50 were upheld and repaired. The most serious:

- **7.18:** with a cutoff shaped by the reader, the page could call a loop stable that sings, because turns with a phase lead beyond 180° were missed; if the gain never fell to 1 the view stopped working.
- **7.8:** the quick reading of a Bode plot was stated without the sign and the starting value of the phase, and is false without them; the error of the flight margins left out the error in frequency.
- **7.10:** one crossing was counted two or three times when the curve passed 0 dB exactly at a corner; the page’s own button led there.
- **7.16:** the page said that no counterexample is known for sectors where its own next view shows one; the text on circle and disc failed for negative sectors.
- **7.4 and 7.5:** the rings that count passages hid two passages under one mark; the text on mixed rules gave the wrong size of the error for a pair of poles.
- **7.12:** a bound on the closed-loop peak lacked its conditions.
- **7.17:** a sentence about one of Nyquist’s examples was false for a good part of the slider.
- **7.1:** “the transient has nearly gone” was printed where the reading was still wrong by 20 to 100%.

## Limits

The papers of 1932, 1934 and 1940 were read in OCR or extracted text, with figures compared by eye. Strecker’s work is known to us only from later authors, and the pages say so. Values read off figures carry an error. Describing functions are an approximation, and the page shows a case where they predict a cycle that does not exist. Pictures and finite runs illustrate the theorems; they prove nothing.
