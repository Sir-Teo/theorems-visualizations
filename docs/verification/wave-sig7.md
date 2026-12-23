# SIG7: Sampling and reconstruction

Seventeen lessons with interactive views, 44 modes. Lesson 7.18, on Nyquist’s paper of 1928, is still planned; 7.19 was finished earlier. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Hourly sea level at San Francisco, 2021 to 2023 (7.1, 7.5, 7.7) | NOAA Tides and Currents, station 9414290; work of the US government | 26,280 hourly values and an extract of 241, unchanged; compared with the raw files |
| Tidal constituents of the same station (7.5) | NOAA | Copied |
| Ten seconds of an electrocardiogram, 3600 codes (7.4, 7.10, 7.11, 7.12, 7.17) | MIT-BIH Arrhythmia Database, PhysioNet, ODC-By 1.0 | Codes unchanged; not for medical use |
| Trials of sparse recovery (7.16) | Our own runs, seeds stated | 100 random sets for each size |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Butzer, Ferreira, Higgins, Saitoh, Schmeisser, Stens (2011), Interpolation and Sampling: E.T. Whittaker, K. Ogura and Their Followers, J Fourier Anal …](https://sweet.ua.pt/pjf/PDF/Ferreira2011h.pdf) | 7.2, 7.3, 7.4 | Abstract, intro, sections 3.1-3.3 and 5.1-5.5 (pp. 320-321, 334-337, 346-349). Copyright Springer: cite, do not copy. | `ace761b794f028b46223bd95608d243ed40dbf48e7734c00985245860f0c9cfe` |
| [Meijering (2002), A Chronology of Interpolation, Proc. IEEE 90(3):319-342 (EPFL Infoscience)](https://infoscience.epfl.ch/record/63085/files/meijering0201.pdf) | 7.3 | pp. 325-326 (sampling theorem history, footnotes 27 and 28) | `cccbcd412390f9f4d0a42914db3e5e5df4c6797d63cdc6f2c62ab32908ee2551` |
| [Kotel'nikov (1933), On the transmission capacity of 'ether' and wire in electric communications, English reprint Phys. Usp. 49:736-744 (2006)](https://ufn.ru/ufn06/ufn06_7/ufn067f.pdf) | 7.3, 7.14 | Theorems I, II, IV with proofs, pp. 737-739; headings of the rest | `b9f0843b2e01c92dcd9a39cc810cd7c15d46b16446e4ad0cd4de4f24972573c5` |
| [E. T. Whittaker (1915), XVIII. On the Functions which are represented by the Expansions of the Interpolation-Theory, Proc. R. Soc. Edinburgh …](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0370164600017806) | background | Publisher landing page metadata and abstract only (the saved file is HTML despite its .pdf name) | `dbc269a65cfec7629f4d288c9a445da1c1d18c6a59b02153d8dc5db12ea19ee1` |
| [J. M. Whittaker, On the Cardinal Function of Interpolation Theory, Proc. Edinburgh Math. Soc. (publisher page)](https://www.cambridge.org/core/journals/proceedings-of-the-edinburgh-mathematical-society/article/on-the-cardinal-function-of-interpolation-theory/4769EF5655E0BFBF7B10A1BA490BFD36) | 7.4 | Abstract only | `a902471b8c262d98d8bb68fa50b35b3c361225e16e78d8908aade90a31f844f1` |
| [Laugesen, Harmonic Analysis Lecture Notes, arXiv:0903.3845](https://arxiv.org/pdf/0903.3845) | 7.3, 7.15 | Chapter 22, Theorem 22.3 and Remark 22.4 (pp. 129-132) | `b1ef00490b91e492cd9906849256a172a0ea261f7d19fa6b6265ef425d78d51c` |
| [Daubechies, DeVore (2003), Approximating a bandlimited function using very coarsely quantized data, Annals of Math. 158:679-710](https://annals.math.princeton.edu/wp-content/uploads/annals-v158-n2-p09.pdf) | 7.4, 7.13 | pp. 680-687 (instability of sinc, oversampling, first-order sigma-delta with proofs) | `0673b5ea24a2016834088dcc507a21be631418b890c2a6a31bf68c5eb1cc8d4e` |
| [Oppenheim, MIT RES.6-007 Signals and Systems (2011), Lectures 16-19 notes: Sampling; Interpolation; DT processing of CT signals; DT sampling (OCW)](https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/bee6d28bf21c34b6d2329dc62321cbf9_MITRES_6_007S11_lec16.pdf) | 7.1, 7.3, 7.5, 7.7, 7.8, 7.9, 7.10, 7.11 | Intro texts of lectures 16, 17, 18, 19. Other files, same course path: 4057518e4fe8d9c54ddb2ce64d869f94_MITRES_6_007S11_lec17.pdf … | `ab021b8d5cd4a031af158d8ad5f48c97ad4616e6f22c97d2a370bf5f61c2e654` |
| [Chen, Ezraty (1997), Non-tidal aliasing in seasonal sea-level variability and annual Rossby waves as observed by satellite altimetry, Ann. …](https://angeo.copernicus.org/articles/15/1478/1997/angeo-15-1478-1997.pdf) | 7.5 | Section 2, equation (1), Table 1 (pp. 1479-1480) | `61a5ca9d1f1c6191895cebb81e57b889e91dc8cca503a490f783601728e8c9f4` |
| [Aliased tidal errors in TOPEX/POSEIDON sea surface height data (Schlax and Chelton 1994), NASA NTRS record](https://ntrs.nasa.gov/citations/19950049121) | 7.5 | Abstract only | `d6c1926d061056a38186b6315ee949b3a34ba122d4705f1507bf1afd93e7a508` |
| [Purves, Paydarfar, Andrews (1996), The wagon wheel illusion in movies and reality, PNAS 93:3693-3697](https://pmc.ncbi.nlm.nih.gov/articles/PMC39674/) | 7.6 | Abstract (article body is page scans, not read) | `5e4d05710481187c3fec94b98cfdfc0024fa5a6425fed6ada82c4135222df80a` |
| [VanRullen, Reddy, Koch (2005), Attention-driven discrete sampling of motion perception, PNAS 102:5291-5296](https://pmc.ncbi.nlm.nih.gov/articles/PMC555984/) | 7.6 | Abstract and introduction | `4ed359d4d3896ec5dd53fcb96fe7149d412bffaf19c1084811a974091f3ccbd1` |
| [VanRullen, Zoefel, Ilhan (2014), On the cyclic nature of perception in vision versus audition, Phil. Trans. R. Soc. B](https://pmc.ncbi.nlm.nih.gov/articles/PMC3965168/) | 7.6 | Section 2a and nearby sections | `1569770f6e24792aa6f2a1434acadd24aad717fcb3c042e3ca7a500cf5c27e37` |
| [Kline, Eagleman (2008), Evidence against the temporal subsampling account of illusory motion reversal, J. Vision](https://pmc.ncbi.nlm.nih.gov/articles/PMC2856842/) | 7.6 | Introduction, methods, results, discussion | `016c672754a2914a7fa3def68f388ba766d1b77cfbee1fbb7739c756c63194cc` |
| [W3C, Understanding WCAG 2.2 SC 2.3.1 Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) | 7.6 | Success criterion, intent, definitions | `757737e8059a00f917fc98735875a2da70f205fb9a45146b3fdb3556f1fe5e3b` |
| [Vaidyanathan (1990), Multirate digital filters, filter banks, polyphase networks, and applications: a tutorial, Proc. IEEE 78(1):56-93 …](https://authors.library.caltech.edu/records/x720m-mr760/files/VAIprocieee90.pdf?download=1) | 7.11, 7.17 | PDF pages 4, 7-8, 16-21 (Noble identities, polyphase, QMF, perfect reconstruction) and references 46, 54, 66 | `44319e1be8f4e2847f3c99994f06ff5d08af96fbcef3903ca094739b4ff8bc79` |
| [FAU Erlangen, WTBV 2017/18 lecture slides: Lifting and wavelets (LeGall 5/3)](https://www5.cs.fau.de/fileadmin/lectures/2017w/Lecture.2017w.WTBV/lecture/lifting-short-ho.pdf) | 7.17 | Slides 32-34 | `bf59cd2983c21dfd23ad195f149dd2ed2c51cf008c8e59bb5eb4bdadd7ef58c6` |
| [W. R. Bennett (1948), Spectra of Quantized Signals, Bell System Tech. J. 27(3):446-472 (Internet Archive OCR text; PDF scan …](https://archive.org/download/bstj27-3-446/bstj27-3-446_djvu.txt) | 7.8, 7.12 | pp. 446-456 (OCR; the equations are garbled and must be checked against the scan) | `2ec6fb789f242a27e99e753ad312af7ffe32fe96b4a6e722966dc7db6a9ebfb1` |
| [Widrow, Kollar, Liu (1996), Statistical Theory of Quantization, IEEE Trans. Instrum. Meas. 45(2) (Widrow's Stanford page)](https://isl.stanford.edu/people/widrow/papers/j1996statisticaltheory.pdf) | 7.12 | Quantizing Theorems I and II, moments, whiteness condition | `b7185f47821a50135090feee55849577f6ae5db697910f2ef76b8390bfd1b11d` |
| [Widrow, Kollar, Quantization Noise, Appendix J Digital Dither (Kollar's page, BME)](https://home.mit.bme.hu/~kollarzs/quantization/digital_dither.pdf) | 7.12 | pp. 685-687 | `0cd1740d61832dbd0ae3fee27c30e7301edb1149b42fa7a77165efe11d25e1c4` |
| [Razavi (2016), The Delta-Sigma Modulator, IEEE Solid-State Circuits Magazine (author's UCLA page)](https://www.seas.ucla.edu/brweb/papers/Journals/BRSpring16DeltaSigma.pdf) | 7.13 | pp. 10-12, history and basic operation | `33df9335323729ed49d54f987331fda8067d7ad923e0430481586cdd865b6ab5` |
| [Temes (2005), First-order delta-sigma ADC, ECE 627 slides, Oregon State](https://web.engr.oregonstate.edu/~temes/ece627/Lecture_Notes/First_Order_DS_ADC.pdf) | 7.13 | Text of the slides on SQNR, DC excitation and stability (slides 19-22) | `d1c2c75f848a0750b17d61483db747720a32128d8243a17867705e1d97a08db4` |
| [Temes, Intro to Delta-Sigma Data Converters, ECE 627 slides](https://web.engr.oregonstate.edu/~temes/ece627/Lecture_Notes/Intro_to_Delta_Sigma_Data_Converters.pdf) | background | Extracted text lines on OSR, slopes and tones | `ac4d9a1fd73afab7a0c69bfbd7b64df7ca743b0605504ece2c9da6ab996f4c86` |
| [Schreier, Second and higher-order delta-sigma modulators, ECE 627 slides](https://web.engr.oregonstate.edu/~temes/ece627/Lecture_Notes/2nd_Higher_Order.pdf) | 7.13 | MOD2 in-band noise, stability and tones (to slide 15) | `61f279bc0911f5d98836dbec506fc6cff9137e7a6cacd289a439b9638b623dc1` |
| [Issues and New Results on Bandpass Sampling (2024), Electronics 13:280 (MDPI open access)](https://www.mdpi.com/2079-9292/13/2/280/pdf) | 7.14 | Sections 2.1-2.3, eqs (4)-(19) | `4d7decdf0a22ba4b579a514e11061128bc0eb76b0494352af8e73d791dbdefac` |
| [Candes, Romberg, Tao, Robust uncertainty principles: exact signal reconstruction from highly incomplete frequency information, arXiv math/0409186](https://arxiv.org/pdf/math/0409186) | 7.16 | pp. 2-7, Theorems 1.1 and 1.3, counterexamples | `5ec71073cf6b5e6c1b655308803036d22116cb7021df68dbae3db04cd6eaede2` |
| [Candes, Wakin (2008), An Introduction to Compressive Sampling, IEEE Signal Processing Magazine (CaltechAUTHORS)](http://authors.library.caltech.edu/10092/1/CANieeespm08.pdf) | 7.16 | pp. 23-27 | `af2792264bf3a8650f760e9ef5eaa984da35a31df2d6ca0e63f91216f05f61bd` |
| [Candes (2008), The restricted isometry property and its implications for compressed sensing, C. R. Acad. Sci. Paris I 346:589-592 (Numdam)](https://www.numdam.org/item/10.1016/j.crma.2008.03.014.pdf) | 7.16 | pp. 589-591 | `5ef2e86435a6a6c896f8d7dc1b06cc8477435a75d998bd472a9c85dd56370980` |
| [Donoho, Tanner (2009), Observed universality of phase transitions in high-dimensional geometry, arXiv:0906.2530](https://arxiv.org/pdf/0906.2530) | 7.16 | Abstract, sections 1.4-1.5, Theorem 2.1, section 3.1 | `66e5ecaa2aa0a265ac4a820aca20576be62a679c09c37b4d89e62528d6b6fec1` |
| [Amelunxen, Lotz, McCoy, Tropp, Living on the edge: phase transitions in convex programs with random data, arXiv:1303.6672](https://arxiv.org/pdf/1303.6672) | 7.16 | Proposition 4.5, eqs (4.4)-(4.6) and following remarks (pp. 17-18) | `ae1904fa8ac1f7123dc41479c18a13a3266a4bd37311e89e64f7d798545b358c` |
| [Tang, Bhaskar, Shah, Recht, Compressed Sensing Off the Grid, arXiv:1207.6053](https://arxiv.org/pdf/1207.6053) | 7.16 | pp. 1-3, Theorem 1.1 and remarks 1.2-1.5 | `a1b95e03e0346006df6465f0fde146f60ebca587a9f168c753143856c31b17e6` |
| [MIT-BIH Arrhythmia Database, PhysioNet v1.0.0 (licence page)](https://physionet.org/content/mitdb/1.0.0/) | background | Description and licence | `61b1827bc22b1004ae8223cc5874f443ea3c6aafe08859453529d80469c87170` |
| [MIT-BIH Arrhythmia Database Directory, Introduction (digitization)](https://archive.physionet.org/physiobank/database/html/mitdbdir/intro.htm) | 7.1, 7.7, 7.12 | Tape artifacts and Digitization sections | `4b86e7f1daf479c690e82f9306ada2600a1e64f85eb5aeae0c0621b5cd227c61` |
| [NOAA CO-OPS disclaimers (data in the public domain)](https://tidesandcurrents.noaa.gov/disclaimers.html) | 7.5 | Public-domain statement | `4af265156e195fda2a8c4457af5bd2f73b74d70cd9219f3a4ae94d2d2543363c` |
| [UC Berkeley ERL Memorandum M90/116 (1990), on limit cycles of sigma-delta modulators](https://www2.eecs.berkeley.edu/Pubs/TechRpts/1990/ERL-90-116.pdf) | background | Introduction only | `942da5ce0737f1e828d193e3202749ea80d5197d6f5ff1e3d172fd83405639f1` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-sig7*.test.mjs` | 61 tests: spectra against transforms of the drawn signals, reconstruction and its error bounds, alias laws, tides, filters and their orders, thinning and filling, band-pass windows, filter banks, quantisation, dither and sigma-delta loops, sparse recovery with its certificate, the shipped data, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs sig/7 --modes --quiet` | 17 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 204 settings: no script error, broken number, overflow or empty picture |
| Share links | 170 links reopened; six came back with a slightly different raw position of a slider that snaps to its step, with the same readout and picture |
| Looking | All 44 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,689 of 6,702 tests passed in the first run (6 chapters together: SIG 7, REL 7, MACRO 7, ML 8, STOCH 7, SOLID 7). The other 13, in `journeys-ui` and `notebooks-ui`, stopped before testing anything because two other browsers were open; run again alone in a clean clone of the same commit, all 13 passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 0 routes with errors |

## Defects found and repaired

Four reviewers and a source check raised 55 findings, and a look at all pictures raised one group of layout faults for each of the four authors. Other agents reproduced each one before changing anything; all were upheld and repaired. The most serious:

- **7.14:** dragging the point on the map of rates, the first thing the caption asks for, crashed the view.
- **7.3:** the spectrum drawn for a band-pass signal was not the spectrum of the signal beside it, and an axis was wrong by a factor.
- **7.2:** a readout said that all copies point the same way when they did not; a gap that should close stayed open because a sum was cut off.
- **7.4:** the constant in the error bound depends on the oversampling and grows without limit; the page did not say so.
- **7.9:** the law for the gap failed when the tone is a whole multiple of the sampling rate; 15 kHz was called half of 10 kHz.
- **7.10:** the statement called a condition not necessary and then used it as necessary.
- **7.12, 7.13:** simulated figures were given as firmer than they are; the value of sign(0) was not stated.
- **7.16:** a count of samples that holds for complex tones was stated for real ones; trials that were never run were reported as run.
- **7.5:** the caption asked for a setting that the slider does not have; the heights of the slow waves were wrong.
- **7.6:** the smeared wheel did not agree with its readout; the illusion in steady light was credited to one group only.

## Limits

E. T. Whittaker 1915, J. M. Whittaker, Ogura, Raabe and Cutler were not read in the original; Whittaker and Schlax and Chelton only as far as the publisher’s page or the abstract shows. Oppenheim and Schafer and the other textbooks of the syllabus are guides. Several names of filter pairs in 7.17 rest on later authors. Averages over simulated trials hold for the seeds and lengths used. The later lesson 7.19 names 7.15 as the place of the capacity formula, though 7.15 is the sinc basis; that older lesson was left as it is.
