# ART7: Optical mixing, halftones and digital images

Ten lessons with interactive views, written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data and pictures shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Detail of Georges Seurat, *A Sunday on La Grande Jatte — 1884*, 1884–86 (7.2) | Art Institute of Chicago, object 27992, CC0 | 160 × 160 pixels of the museum’s image, about 0.41 m of canvas |
| Nadar, *Portrait of Baudelaire*, 1856–58, object 2022.350 (7.4, 7.7, 7.8, 7.10) | Cleveland Museum of Art, Open Access, CC0 | Cropped, reduced, turned to grey; lightened and with more contrast in 7.4 |
| Claude Monet, *The Red Kerchief*, object 1958.39 (7.6, 7.10) | Cleveland Museum of Art, Open Access, CC0 | Cropped and reduced in linear light |
| `FOGRA39L.txt`: measured colours of 1,617 printed patches (7.4, 7.5, 7.6) | [Fogra](https://fogra.org/en/information/work-tools/characterisation-data), December 2006, shipped **unchanged** under Fogra’s terms | Byte for byte; `.gitattributes` keeps its line ends |
| Colour-disc match of 6 March 1855; brightness of pigment papers (7.1) | Maxwell 1855, p. 277; Rood 1879, p. 35; public domain | Read from page images |
| Contrast sensitivity of 96 adults and 74 children (7.3) | Tardif et al. 2021, CC BY | Mean parameters, tables 1 and 2 |
| Bayer’s threshold arrays, Floyd–Steinberg weights, JPEG tables (7.7, 7.8, 7.10) | The papers and the standard named in the lessons | Published numbers; the JPEG files are written by our own program |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [J. Clerk Maxwell, Experiments on Colour, as perceived by the Eye, with remarks on Colour-Blindness, Trans. R. Soc. Edinburgh XXI part II (read 19 …](https://zenodo.org/record/2041790/files/article.pdf) | 7.1 | pp. 275-279, 291-292 and Note IV, in OCR text | `db8f830824964500601d8014987d87bef8f21ecb1a826d8d47489fd4591e753e` |
| [Ogden N. Rood, Modern Chromatics (1879), Cornell scan. The scan says there are no known copyright restrictions in the US](https://archive.org/download/cu31924031167889/cu31924031167889_djvu.txt) | 7.1, 7.2 | pp. 35-36, 131-135, 139-142, 146-149, 191-192, 203-208, 279-282, in OCR text (digits need care) | `9b92fd2045e076c16fc69ebe6507381f483f9a9a9d8cddf0b60cba2136031be0` |
| [M. E. Chevreul, The Principles of Harmony and Contrast of Colours (Bohn, London 1860). Public domain by age](https://archive.org/download/principlesofharm00chev_0/principlesofharm00chev_0_djvu.txt) | 7.1 | Part II, Gobelins tapestry, Chapter II on mixing coloured threads, paras 377-380 and Rules I-II, pp. 145-149 | `6f1668b6ed48653f44a0eaeec8c47d2f52ba9ea240c067b9df3d5765ce3287ba` |
| [Paul Signac, D'Eugene Delacroix au neo-impressionnisme (scan of the 1921 edition; the search result dates the text to 1899). Author died 1935](https://archive.org/download/deugnedelacroi00signuoft/deugnedelacroi00signuoft_djvu.txt) | 7.2 | opening definition, passages on viewing distance, chapter La touche divisee pp. 74-85, and the Rood quotation, in OCR text | `be479e8e8d3546f8be5e0d0786e70f89228dfef3dd0d3a354696a80a101b0e39` |
| [Art Institute of Chicago Museum Studies 14 no. 2 (Fall 1989), The Grande Jatte at 100. Used: Inge Fiedler, A Technical Evaluation of the Grande …](https://www.artic.edu/files/c4499808-0a7e-4d75-af0b-d0f8c92bbdff/AIC_MuseumStudies_14-2_UPDF.pdf) | 7.2 | pp. 171-172 (plate captions), 177-179, 216-217, and the notes that cite Lee, Gage and Homer | `87333d70a53f1138d57c8ce81928259db0cb5994e089befdc631019daeecf467` |
| [Kirby, Stonor, Roy, Burnstock, Grout, White, Seurat's Painting Practice: Theory, Development and Technology, National Gallery Technical Bulletin 24 …](https://www.nationalgallery.org.uk/upload/pdf/kirby_stonor_roy_burnstock_grout_white2003.pdf) | 7.2 | pp. 11-12, 15-17 | `add47918a3e62d8d588e21ada78e3965c1e82a47ceef5dd7c983b53a2f49cf98` |
| [Casadio et al., Electron energy loss spectroscopy elucidates the elusive darkening of zinc potassium chromate in La Grande Jatte, Anal. Bioanal. …](https://link.springer.com/article/10.1007/s00216-010-4264-9) | 7.2 | abstract and front matter only (paywalled) | `5c7fa53cfb6bd8b7811cfa6df67a26becdb77bd4f09f9d8963047c605e42f059` |
| [RIT news, Color Science Rejuvenates Seurat's Masterpiece, 21 June 2004 (Roy Berns)](https://www.rit.edu/news/color-science-rejuvenates-seurats-masterpiece-la-grande-jatte) | 7.2 | whole page | `58100b075b3c69eb821a8113021cbad1e2a7de12abb5cb14fd89a38f017a55f1` |
| [Art Institute of Chicago API record 27992, A Sunday on La Grande Jatte - 1884](https://api.artic.edu/api/v1/artworks/27992) | 7.2 | title, dates, dimensions, public-domain flag, image id and licence text | `93d5c33965583713d3185f55d9d63da3fd6509788ec90da746f2acf4db986cb2` |
| [Campbell & Robson, Application of Fourier analysis to the visibility of gratings, J. Physiol. 197, 551-566 (1968)](https://pmc.ncbi.nlm.nih.gov/articles/PMC1351748/) | 7.3 | pp. 551-559. The PMC link is the official record. The PDF I read, and its hash, came from a New York University course page … | `66556c598ef4cd49a45ab998379945c21c7482f9c25fb03bfe54f82e53cad6d7` |
| [Tardif, Watson, Giaschi, Gosselin, The Curve Visible on the Campbell-Robson Chart Is Not the Contrast Sensitivity Function, Front. Neurosci. …](https://pmc.ncbi.nlm.nih.gov/articles/PMC7985182/) | 7.3 | methods, Eq. 1 (checked in the MathML), Tables 1-2, results, discussion | `not recorded` |
| [Report ITU-R BT.2246-8 (2023), The present state of ultra-high definition television: Barten CSF constants](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BT.2246-8-2023-PDF-E.pdf) | 7.3 | report pp. 41-42: Eq. 3, Figure 31 and footnote 5 | `4e528e8349663c9f2c60ab49b8561c64ad8e6d447d6e2566ecf7b9d601895387` |
| [colour-science package, barten1999.py (BSD-3-Clause), implementation of the Barten (1999) CSF](https://raw.githubusercontent.com/colour-science/colour/develop/colour/contrast/barten1999.py) | 7.3 | formulas, defaults and documented test values | `0da07404b807e2996f794e0638c7de32d0f0a7a6e11102b77d8b19fb209d4c3e` |
| [US 7,783,130 B2, Spatial standard observer (Watson-type CSF, Eq. 11 with typical parameter values)](https://patents.google.com/patent/US7783130B2/en) | 7.3 | Eqs. 8-15 and the parameter list | `80165e279e682495445942e3ddd279a76c6885fe29df5428c746a60a8faa0efc` |
| [arXiv:1702.05718, Perceptual Compressive Sensing based on Contrast Sensitivity Function, Eq. 5, quoting Mannos & Sakrison (1974). Secondary source](https://arxiv.org/pdf/1702.05718) | 7.3 | Eq. 5 and reference 3 only | `e94bb5d88094517f1c67d6237095f330c3077fde5daa30f2514253dcf204c1f1` |
| [Curcio, Sloan, Kalina, Hendrickson, Human photoreceptor topography, J. Comp. Neurol. 292, 497-523 (1990)](https://pubmed.ncbi.nlm.nih.gov/2324310/) | 7.3 | abstract only, retrieved through the Europe PMC API | `35f78c39691efb10dab4b3315fbe5ee584eb119d55d89b82f727187b561a3e0b` |
| [Ameln et al., In Vivo Cone Photoreceptor Topography of the Human Foveola, Invest. Ophthalmol. Vis. Sci. 66(11):13 (2025), CC BY 4.0](https://pmc.ncbi.nlm.nih.gov/articles/PMC12347159/) | 7.3 | abstract | `c660d3dc721f315b6c5477e2404d77de95e898b4074f6a303af768fa11fc2d81` |
| [W3C CSS Values and Units Module Level 4: reference pixel](https://www.w3.org/TR/css-values-4/) | 7.3 | section 6.2, reference pixel | `7b6b68c34d00d7f6945e66e4e2efa913266299f597d5825393cae85dac1cc78c` |
| [W3C CSS Color Module Level 4: sRGB transfer function](https://www.w3.org/TR/css-color-4/) | 7.1, 7.3 | sRGB transfer constants and linear-light passages, by search | `911456b62d1b03ca1a39b7f949100b2d1bbc9233d8ec16fd9dcd875ef726d27f` |
| [Alvy Ray Smith, A Pixel Is Not A Little Square, Microsoft Tech Memo 6 (17 July 1995), author's own site](https://www.alvyray.com/Memos/CG/Microsoft/6_pixel.pdf) | 7.9 | pp. 1-2, and later passages on box filtering by search | `ef79b7a6725c2921d44465bcf78ab9a0d3c2d1d877548fd5e6bdba821d674ec0` |
| [ImageMagick Examples, Nicolas Robidoux resampling recommendations](https://usage.imagemagick.org/filter/nicolas/) | 7.9 | passages on linear light, by search | `3efe304dbb1d48eed8c3344c9841f822e4a87eaeeaf98e520d4a6362a3f54699` |
| [Mozilla bug 1599336, Downscaling of images: averaging done on sRGB channels instead of linear space](https://bugzilla.mozilla.org/show_bug.cgi?id=1599336) | 7.9 | opening report | `d028eecbef57c68a55af24ffecf682d4007db55dac4f457f1258fe05a0929801` |
| [John C. Platt, Optimal Filtering for Patterned Displays, IEEE Signal Processing Letters 7(7), 179-181 (July 2000)](https://www.microsoft.com/en-us/research/wp-content/uploads/2000/07/optfilt.pdf) | 7.9 | complete text; the equations did not survive text extraction | `81a455260c8e28a4d3546fb24092359e14a937f2be756e9f3246720b93e3c3f4` |
| [Betrisey et al., Displaced Filtering for Patterned Displays, SID Symposium 2000](https://www.microsoft.com/en-us/research/publication/displaced-filtering-for-patterned-displays/) | 7.9 | abstract only | `8242ee0889b644bb0b2e91e3bff3089acf337f81ef17ae41f5cc41540b2b7851` |
| [H. Oakley, Brushstrokes: Divisionism, The Eclectic Light Company (13 August 2026). Secondary blog](https://eclecticlight.co/2026/08/13/brushstrokes-divisionism/) | 7.2 | whole article | `not recorded` |
| [Crossref records: Alan Lee, Seurat and Science, Art History, June 1987, 203-226; John Gage, The Technique of Seurat: A Reappraisal, Art Bulletin …](https://api.crossref.org/works/10.1080/00043079.1987.10788443) | background | bibliographic metadata only; the Lee record is DOI 10.1111/j.1467-8365.1987.tb00250.x | `not recorded` |
| [Fogra characterisation data FOGRA39L (1617 patches, offset on coated 115 g/m2 paper, December 2006)](https://registry.color.org/cmyk-registry/chardata/FOGRA39L.txt) | 7.4, 7.6 | whole file parsed; registry page also read | `20b2aabb4aba58d9d20971e39e2d71a2b4185243774a39d933e5562306fba382` |
| [Fogra, Characterisation data, with Terms of use](https://fogra.org/en/information/work-tools/characterisation-data) | 7.6 | Terms of use paragraph | `b3e61e7927bc5df08afa5b086886d455ab700e8be0dba881e2098230d50ecc92` |
| [ICC CMYK registry page for FOGRA39 (published colorimetric tone value increase)](https://registry.color.org/cmyk-registry/fogra39) | 7.4 | whole page | `87d4697c9ab9a43e8079649f2d4f771c1a91e45ff484c2c127a40ac50579af21` |
| [ICC CMYK registry page for CGATS TR 001 (SWOP)](https://registry.color.org/cmyk-registry/cgats_tr_001) | 7.6 | whole page; the data set itself was not downloaded | `17a195a9a660445a34ec532f98dc0282246e6149c7948845b1256e41d087492f` |
| [Proposed Annex A of Draft ISO TS 10128: Tone value (hosted by ICC)](https://registry.color.org/cmyk-registry/files/ColorimetricTVI.pdf) | 7.4 | both pages | `f55fd6e667ed543f5a8feceb52833a9e739bf1cea6e288d79cb6387ba81491c2` |
| [ISO 12647-2:2013, publisher's free preview pages (iTeh)](https://cdn.standards.iteh.ai/samples/57833/7916acb7ee6546419936f95a56cc9f36/ISO-12647-2-2013.pdf) | 7.4, 7.5, 7.6 | clauses 4.2.3 to 4.2.8 in the preview only | `3e2ce26924f02e98245482e52dad07bc077ee31aed82974afe2ca352b728bb0b` |
| [ISO 12647-2:2004, publisher's free preview pages (iTeh)](https://cdn.standards.iteh.ai/samples/37880/6a8cd0acfca1456488f61d0eac6c93e7/ISO-12647-2-2004.pdf) | background | clauses 4.2.3 to 4.2.7 in the preview only | `f9fe84782fd6f7a94d05c945e297caaf3099c215a0caa6c6fd7713274e7330f0` |
| [Hebert and Hersch, dot blurring in the Clapper-Yule and Yule-Nielsen models, J. Opt. Soc. Am. A 27(1), January 2010 (authors' laboratory copy)](https://lspwww.epfl.ch/publications/colour/ahdbbespm_10.pdf) | 7.4 | introduction, sections 4A and 5B | `f01788dc9c5d4b70f51056ff0af8721456c1b81b7cf032ee8eb8aeb973fa365e` |
| [Yule and Nielsen, The penetration of light into paper and its effect on halftone reproduction, TAGA 1951 (abstract page only)](https://www.printing.org/publication/the-penetration-of-light-into-paper-and-its-effect-on-halftone-reproduction) | 7.4 | abstract only | `0bc6488e595c252d3a381572340e708f540b3c8c2d23d6b8e8fea33b029190a1` |
| [n Value for General Conditions, TAGA (abstract page only)](https://www.printing.org/publication/n-value-for-general-conditions) | 7.4 | abstract only | `77a53e442398bb3aea033c9942e17f46b610d22114b2f63ebe274d1acda02ea1` |
| [F. E. Ives, US Patent 237,664, 8 February 1881](https://patents.google.com/patent/US237664A/en) | 7.4 | specification and claim 1 (OCR text) | `107dcf148f333da99ae070501cacd45407619e46dfa31820c5488f58f7f68389` |
| [L. E. Levy and M. Levy, US Patent 492,333, 21 February 1893](https://patents.google.com/patent/US492333A/en) | 7.4 | main passages of the specification (OCR text) | `5b4293ce2ff21c546531932a8ee632aee46e91b333d83bdc1b7d4fc840bfc75a` |
| [E. Ostroff (Smithsonian), article on Talbot's photogravure and its contact screens](https://photogravure.com/wp-content/uploads/2019/01/Ostroff_Text.pdf) | 7.4 | abstract, account of the 1852 patent, section Image Dissection | `7eea593db26cee388c7b0d1e7503536485bcc98fb3d9be96e47db75e37b9abf9` |
| [The Art of the Photogravure: Landscape engraved by the Meisenbach Improved Process](https://photogravure.com/collection/landscape-engraved-from-a-photograph-by-the-meisenbach-improved-process-of-photo-engraving/) | 7.4 | catalogue note (secondary) | `2ec713aa6251f28e50c8b1b11e5d07640e2540dd6d986de2f2cc8f138e46bb3c` |
| [Wikipedia, Halftone (used only for leads and for the quoted Horgan 1927 footnote)](https://en.wikipedia.org/wiki/Halftone) | 7.4 | history section and footnotes | `7409f9f4a55daab05239a816be5460dcb6c643e4d09e73dfb0b6df291f3ab306` |
| [Amidror, Hersch, Ostromoukhov, Spectral analysis and minimization of moire patterns in color separation, J. Electronic Imaging 3(3), 1994, 295-317 …](https://lspwww.epfl.ch/publications/moire/saamompics.pdf) | 7.5 | section 4, dot screen section, results on stable combinations | `7a058ed2a8e064ffecfa506cad20a6fd2dd19668536ca0524759be8468ab538f` |
| [Amidror and Hersch, The role of Fourier theory and of modulation in the prediction of visible moire effects, J. Modern Optics 56(9), 2009, 1103-1118](https://lspwww.epfl.ch/publications/moire/troftaomitpovme.pdf) | 7.5 | pages 1103-1105 | `d2fcff9763a2b5db5baf446e17745a2180e4364274dbb8fa72697fd0cec55a12` |
| [Hersch and Chosson, Band Moire Images, ACM Trans. Graphics 23(3), 2004, 239-248](https://lspwww.epfl.ch/publications/moire/bmi.pdf) | 7.5 | abstract and introduction | `fc4060192d35f2fcd9b0dee16ccf52a4caaf067d8983874b20b345784e0b4d76` |
| [Review of moire interferometry, Journal of Strain Analysis, 2000 (author's page, University of Maryland)](https://terpconnect.umd.edu/~bthan/paper/A%20Chapter,%20Review%20and%20Invited/Review%20papers/2000%20Moire%20review%20-%20Journal%20of%20Strain%20Aanalysis.pdf) | 7.5 | introduction and sensitivity passage | `ff3414de271da37d8450c735592fd1b2796f1dc20e164ca30db6339d62c2707d` |
| [Moire bands in twisted double-layer graphene, arXiv:1009.4203](https://arxiv.org/pdf/1009.4203) | 7.5 | abstract and the passage on the moire lattice vector | `29eb536c3454b8c89fb115f820b92426d1c9386549824a3ad50dc101b9303b5b` |
| [J. C. Le Blon, Coloritto; or the Harmony of Colouring in Painting (English and French), Internet Archive OCR](https://archive.org/stream/Colorittoharmon00LeBl/Colorittoharmon00LeBl_djvu.txt) | 7.6 | dedication and pp. 6-9 | `dfdc930a7da8c829a77c03d7212cbd536aae091d24ba1c52f52a3552f526723a` |
| [Digital Color Imaging, arXiv:cs/0109116 (tutorial review)](https://arxiv.org/pdf/cs/0109116) | 7.5, 7.6 | Neugebauer passage (PDF p. 14), rotated screens (PDF p. 23), references 134, 149-154 | `e03550b497b03abf8e060e598e60909155ccd4b568e1c1c01aeb902e55efcab1` |
| [PDF 32000-1:2008 (free Adobe copy of ISO 32000-1)](https://opensource.adobe.com/dc-acrobat-sdk-docs/standards/pdfstandards/pdf/PDF32000_2008.pdf) | 7.6 | pp. 299-300, DeviceRGB to DeviceCMYK conversion | `9de0ca9e8570d6209e8bd48a355be8eb6ec376acfc3fc3ae97cd8730351417ff` |
| [IS&T PICS 2000 conference paper on grey component replacement (file 1613.pdf)](https://www.imaging.org/common/uploaded%20files/pdfs/Papers/2000/PICS-0-81/1613.pdf) | 7.6 | abstract, introduction, discussion | `e2769c69a71fad98c053effa2371aa808d061d281b597efbf799595bca67a850` |
| [R. Ulichney, A Review of Halftoning Techniques, 2000 (author's page)](https://cv.ulichney.com/papers/2000-halftoning-review.pdf) | 7.4, 7.7 | pp. 1-9 | `9379df1cb434f290e66dbd2742c26a793e6f4bd61a2542138ce90770e11c83fe` |
| [R. Ulichney, The void-and-cluster method for dither array generation, SPIE Vol. 1913, 332-343, 1993 (author's page)](https://cv.ulichney.com/papers/1993-void-cluster.pdf) | 7.7 | whole paper | `e5fdec6f4168442ee1eb7555d5e0b5b4566d93d135bd911deb34434826979ce3` |
| [R. Ulichney, Dithering with blue noise, Proc. IEEE 76(1), January 1988 (author's page, scanned)](https://cv.ulichney.com/papers/1988-blue-noise.pdf) | 7.8 | p. 63 in full as an image; pp. 64-71 skimmed at low resolution | `a7e3f74c2566f26bcfc88f66a5bf9cd5bb4370a40ad760a6bef482cb3d41adf9` |
| [C. A. Bouman, Digital Halftoning lecture notes, Purdue ECE 637](https://charlesbouman.org/ece63700/notes/pdf/Halftoning.pdf) | 7.7 | slides 1-21 | `f8705664fd15b619458297c09cf61de406825b5cddab9f108dd59cee8b0dd8e3` |
| [V. Ostromoukhov, A Simple and Efficient Error-Diffusion Algorithm, SIGGRAPH 2001 (course copy)](https://scis.uohyd.ac.in/~chakcs/CIP2018/SIGGRAPH01_varcoeffED.pdf) | 7.8 | pp. 1-2; prefer citing the published version, this copy is on a third-party course page | `000bc93cefa911e06dafb99e8e4cbadff8b2a487cc631661384dc04f3d57439e` |
| [Evans, Monga, Damera-Venkata, Variations on Error Diffusion: Retrospectives and Future Trends, 2003 slides](https://users.ece.utexas.edu/~bevans/papers/2003/errorDiffusion/spie2003ElectImagingTalk.pdf) | 7.8 | slides 1-26 (text) | `76b41817910f18959c7364a6c020d7ff4300d0f0216111babc4837194769f6e6` |
| [Adler, Kitchens, Martens, Pugh, Shub, Tresser, Convex Dynamics and Applications, arXiv:math/0402115](https://arxiv.org/pdf/math/0402115) | 7.8 | pp. 5-6 | `9d11d3ee0931814cb2fe189c35790e2d999002faba47c33cd2862e4e83b69aa4` |
| [C. W. Wu (IBM), slides on error diffusion, 2005](https://archive.cscamm.umd.edu/programs/ocq05/wu_ocq05.pdf) | 7.8 | slides 11-14 and the next | `1628033acf2391c088ceefbce9413fc32b7bf2821f57f9a757b2e9896acaf95a` |
| [Wikipedia, Floyd-Steinberg dithering (quotes the original paper, p. 76)](https://en.wikipedia.org/wiki/Floyd%E2%80%93Steinberg_dithering) | 7.8 | description and notes | `2b316b983b3f0b772b7b4aa7f54b129e59f27ba088eb47eba198001f67aaa43e` |
| [ITU-T Recommendation T.81 (1992)](ISO/IEC) | 7.10 | https://www.w3.org/Graphics/JPEG/itu-t81.pdf | `631031d4ba56b06abee3e312a0f235b9422da9c7267d1c8f7604418795768bf0` |
| [G. K. Wallace, The JPEG Still Picture Compression Standard (revised version, December 1991)](https://www.ijg.org/files/Wallace.JPEG.pdf) | 7.10 | pp. 1-13 | `7ed69bba49165a2e96f0cd1bd2684db75661e43fb90540cbb059d2c243460256` |
| [libjpeg-turbo, src/jcparam.c (from the Independent JPEG Group)](https://raw.githubusercontent.com/libjpeg-turbo/libjpeg-turbo/main/src/jcparam.c) | 7.10 | quality scaling, quantization tables, default subsampling comment | `653c5dff550c3947e32f6702c8f2f650d490c6390867c108efef2042ec547fdd` |
| [libjpeg-turbo, src/jstdhuff.c (standard Huffman tables)](https://raw.githubusercontent.com/libjpeg-turbo/libjpeg-turbo/main/src/jstdhuff.c) | 7.10 | whole file | `79e2cbf605326ce6349a60f58695b97d574510662f8b089474f30c07bf06be28` |
| [JPEG File Interchange Format 1.02](https://www.w3.org/Graphics/JPEG/jfif3.pdf) | 7.10 | RGB to YCbCr conversion | `1135325aa12ee6b3def5a374fecdf3d6d0de88dc4f205af7de8d25a9c949e173` |
| [A Class of DCT Approximations Based on the Feig-Winograd Algorithm, arXiv:1502.00592](https://arxiv.org/pdf/1502.00592) | 7.10 | AR(1) model and coding gain passage | `1d43d6c826e333e36d85cea1cb2d48da7588636e5760756ac42559dc0386f478` |
| [Tamper-evident image using JPEG fixed points, arXiv:2504.17594](https://arxiv.org/pdf/2504.17594v1) | 7.10 | abstract, section 2, theorems 1-2 with proof | `5966a5e261c90159048f4b2932c97af92424c7a5850168a05ac2c7c4bb48c54c` |
| [Lai and Boehme, Block convergence in repeated transform coding, ICASSP 2013 (authors' institute copy)](https://informationsecurity.uibk.ac.at/pdfs/LB2013_JPEG100-ICASSP.pdf) | 7.10 | abstract, sections 1-2.1 | `9eb4efcf771a812391ee452f482b245be3491795c87b4c57f738caf7d0263078` |
| [The Metropolitan Museum of Art Collection API documentation](https://metmuseum.github.io/) | 7.8, 7.10 | open access statement and isPublicDomain field | `6fbfe3a7620d9b79bbc49e68313d33ce10410aabbacf38e5e5f1f6349b942ff2` |
| [Cleveland Museum of Art, Open Access](https://www.clevelandart.org/open-access) | background | CC0 statements | `9c68ab1e1dd30360cd1b308504500eb7bcea1c7e6656cd8dfe062a592f7bf217` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-art7*.test.mjs` | 40 tests: area averages measured on the drawn pixels, dot gain and overprint against exact areas, moiré vectors against the spectrum of the picture, the FOGRA39 file by its hash, dithering arrays, light kept by error diffusion, the JPEG coder against its own decoder, and readouts at edge settings |
| JPEG files against another program | 33 files written by the page’s coder were opened with Pillow/libjpeg: grey differs by at most 1 code step, full colour by at most 3 |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs art/7 --modes --quiet` | 10 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 120 settings: no script error, overflow or broken number. 100 share links reopened with the same text, except two in 7.5 where a rounded handle position moved the last figure by 0.1 line pitch |
| Pixel accuracy | The dot pictures of 7.7 and 7.8 stay pure black and white at screen scales from 1 to 2.625 where tested; before the repair up to 28% of the pixels turned grey |
| Looking | Every mode at 1200 px and at 320 px. Not every mode was seen in all four combinations of width and theme |
| Full suite, 12 shards from the working tree after integration | @@SUITE@@ |
| `node scripts/smoke.mjs`, 272 routes, light and dark | @@SMOKE@@ |

## Defects found and repaired

Three reviewers and a source checker raised 48 findings. Other agents reproduced each one before changing anything; all 48 were upheld and repaired (the protection of Fogra’s line ends at integration). The most serious:

- **7.7, 7.8, 7.10:** on screens with a scale of 1.25 or 1.5 the browser smeared the dots into greys and the pictures became a third too dark.
- **7.5:** the text named the wrong pattern as the one that meets the third printing screen; the bands were drawn mirrored against the vector diagram.
- **7.4:** the measure of “the dots have fused” came mostly from sampling noise at fine rulings.
- **7.1:** the dot “measured from the pixels” was the formula itself. It is now measured on the picture. From far away the wall grew a false coarse pattern.
- **7.3:** the letter’s contrast used another definition than the statement, up to a factor of two.
- **7.9:** the strongest false pattern was left out near some factors.
- **7.8:** one lucky random picture made random thresholds look better than error diffusion.
- **7.2:** the touches were drawn 1.5 times wider than the slider said; “a palette mixture is darker than its parts” was too strong.

## Limits

The model eye is a formula for an average observer, and a screen cannot show the finest stripes or true printed colours. The colours of Maxwell’s papers are not known. Dot gain in the lessons follows one printing condition, FOGRA39. The slider for mixing two colours in 7.2 can take about a tenth of a second per step from great distance on a slow machine. Fogra supplies its data without guarantee and has not approved this site.
