# PDE7: Eigenvalue problems in the plane and in space

Twelve lessons with interactive views, 34 modes: round drums, spherical harmonics, cooling balls, still lines and sand, counting nodal domains, bounds for eigenvalues, their growth, the best shape, and drums that sound alike. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Heights of the solid Earth: harmonic coefficients to degree 36, a 2 degree grid and a shoreline (7.2) | ETOPO 2022, NOAA National Centers for Environmental Information, public domain | Computed by us from point samples, recomputed by a reviewer from the raw file |
| Nine ratios of a paper drum (7.1) | Bourget 1866, public domain | Typed from the table |
| Cooling of two stone balls (7.3) | Ayrton and Perry 1878, public domain | Typed; one reading that looks misprinted is marked and not used |
| Ten lowest tones by Rayleigh (7.11) | The Theory of Sound, volume 1, 1877, public domain | Checked against the page image |
| 25 resonances of two microwave cavities (7.12) | Sridhar and Kudrolli 1994, as printed by Wu, Sprung and Martorell 1995. No open licence: measured numbers cited as facts, nothing else taken | Cited numbers |
| Regular polygons (7.11) | Jones, arXiv 1602.08636, Table III | Six cited numbers |
| Eigenvalues and modes of the two drums, the slit, the L-shape (7.5 to 7.12) | Our own calculations, compared with published values | Tables |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [J. Bourget, Mémoire sur le mouvement vibratoire des membranes circulaires, Ann. sci. ENS (1) 3 (1866) 55-95](https://www.numdam.org/item/ASENS_1866_1_3__55_0.pdf) | 7.1, 7.4 | pp.88, 90-92 (p.91-92 checked on the scan image). Original is public domain by age; Numdam terms apply to the scan. | `bf00c15f2997c2c3485473d595b82ad2de64d2169d759a7223298d2280fa2ce5` |
| [Rayleigh, The Theory of Sound, vol. I, 2nd ed. 1894](https://archive.org/details/theorysound09raylgoog) | 7.1 | §206 pp.331-332, §§212-213a pp.345-348 (OCR text) | `0789f9149e0664c3b191c8e51e6d1c8729ce90c8d76860817cb6a1822775fcae` |
| [A. Clebsch, Theorie der Elasticität fester Körper, 1862](https://archive.org/details/theoriederelast00clebgoog) | background | heading of §79 p.344 only (OCR text) | `1b3b02eb094d5a8308e77d6474f7b9c67398c4db70572020a147659fcdc17f48` |
| [G. N. Watson, A Treatise on the Theory of Bessel Functions, 1922](https://archive.org/details/treatiseontheory00watsuoft) | 7.1 | §1.3 pp.5-6 (OCR text) | `7d8485469d3964f2fa857e0bbcdea32b81948fdd2fa7d66c850b84277927c465` |
| [Euler Archive, record of E302 De motu vibratorio tympanorum](https://scholarlycommons.pacific.edu/euler-works/302/) | 7.1 | record page only; PDF of the paper returned 403 | `30109bef878b88a5d6b3e9f976eed351931994f064574310beb3d785d003fe9e` |
| [T. A. Packer, MSc thesis on timpani acoustics, Durham 1993](https://etheses.durham.ac.uk/id/eprint/5633/1/5633_3049.PDF) | 7.1 | PDF pp.48-49, 61, 64 (Tables 4.1, 7.1, 7.2) | `c6d1ac5412c4e18f2a2f2dff3c8114001d91befffe290cc534606dae0f7804f5` |
| [T. D. Rossing, Acoustics of percussion instruments: recent progress, Acoust. Sci. & Tech. 22(3) 2001](https://www.jstage.jst.go.jp/article/ast/22/3/22_3_177/_pdf) | 7.1 | pp.177-178 | `19b48f5c719edd82e8a45356d8a9ac1bb0c6ef0627ff5f76172c187bc12ae893` |
| [NOAA NCEI, ETOPO 2022 bedrock 60 arc-second grid, subsampled every 15 minutes by OPeNDAP](https://www.ngdc.noaa.gov/thredds/dodsC/global/ETOPO2022/60s/60s_bed_elev_netcdf/ETOPO_2022_v1_60s_N90W180_bed.nc.dods?z.z[7:15:10799][7:15:21599]) | 7.2 | 720 x 1440 values read and analysed | `88083e2a0d6a335051e828abaa45396f44f785caa3eee402b765a373c59bf3f4` |
| [NOAA NCEI landing page for ETOPO 2022 (licence and citation)](https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ngdc.mgg.dem:etopo_2022) | 7.2 | citation and constraints sections | `e5f35d0aab02e5523b8305af4d463afe5b6da948505068a80ece231ecc5d88cf` |
| [Earth2014 BED spherical harmonic coefficients to degree 2160 (Curtin University)](https://ddfe.curtin.edu.au/models/Earth2014/data_5min/shcs_to2160/Earth2014.BED2014.degree2160.bshc) | 7.2 | decoded (little-endian doubles) and compared to degree 12; no explicit licence found, so use only as a check | `146dcc80f17d201352d391aa90f487f5ed16006a6a3966add2d023b998727af7` |
| [Thomson & Tait, Treatise on Natural Philosophy, vol. 1 part 2, 1883](https://archive.org/details/b21987312) | 7.2 | §781 pp.338-339 (OCR text) | `4a1d1f2565e54f0ce98699e134f01901fea907ae2b62885732670c209125aae1` |
| [I. Todhunter, A History of the Mathematical Theories of Attraction, vol. 2, 1873](https://archive.org/details/cu31924007369170) | 7.2 | arts. 783-784 p.23, art. 1066 p.189 (OCR text) | `941ee0f2c8a27ca57263fa8703f4be88fbdc25e25dade0ac5812305d1c720cb9` |
| [J. Fourier, The Analytical Theory of Heat, tr. Freeman, 1878](https://archive.org/details/analyticaltheory00fourrich) | 7.3 | arts. 283-295 pp.268-280 (OCR text) | `c092d002a83d360f5c316459ea79776434a8b0d76e4b9ede88f3832b6a3548ee` |
| [W. E. Ayrton & J. Perry, Experiments on the Heat-conductivity of Stone, Phil. Mag. (5) 5 (April 1878) 241-267](https://archive.org/details/londonedinburgh551878lond) | 7.3 | whole article in OCR; pp.248, 250, 251 checked on page scans (page image SHA-256 318864a5..., e927c629..., edbc6a02...). Public domain. | `b793b1763efc58d748455c4f2c7ec643541bee4bc7db8e1d7da4540663ea7649` |
| [Buffon, Premier mémoire: Expériences sur le progrès de la chaleur dans les corps (orig. 1774; ed. Lanessan 1884, t. II pp.271-281)](https://fr.wikisource.org/wiki/Œuvres_complètes_de_Buffon,_éd._Lanessan/Introduction_à_l’histoire_des_minéraux/Partie_expérimentale/Premier_mémoire) | 7.3 | tables of cooling times, weights, extrapolation to the Earth. Public domain text. | `4e06803d12c3cdea463a373c4a52562664f6cd41f129cf980f8da27a19201c3c` |
| [P. England, P. Molnar, F. Richter, John Perry's neglected critique of Kelvin's age for the Earth, GSA Today 17(1) 2007](https://rock.geosociety.org/net/gsatoday/archive/17/1/pdf/i1052-5173-17-1-4.pdf) | 7.3 | abstract | `c26ebc850db42134eef14b7b3c9219fe68a06ba09cd048ba41610ca81afde874` |
| [F. Pockels, Über die partielle Differentialgleichung Δu + k²u = 0, 1891](https://archive.org/details/berdiepartiell02pockuoft) | 7.4 | pp.77-79 (OCR text) | `a7da8e58405b5ca749770e3be45fadd5c1571f0d185bfaeecbbb674a91d52127` |
| [P. Bérard & B. Helffer, Dirichlet eigenfunctions of the square membrane: Courant's property, and A. Stern's and Å. Pleijel's analyses](https://arxiv.org/pdf/1402.6054) | 7.4, 7.5 | pp.1-10 | `a6e2ece5921c9362468c55e8c2614b7d1c3e5f4b1548b898d4fb0bd24b538b57` |
| [P. Bérard & B. Helffer, On Courant's nodal domain property for linear combinations of eigenfunctions, Part I](https://arxiv.org/pdf/1705.03731) | 7.5 | pp.1-12 | `ed63887557cdb73e4fb98cfbd036d6af0c2d353b4ca771b721427966a6163e37` |
| [P. Bérard & B. Helffer, A. Stern's analysis of the nodal sets of some families of spherical harmonics revisited](https://arxiv.org/pdf/1407.5564) | 7.5 | pp.21-22 | `5c1fd7e3c954774898b2d8543b48f20977b18299bccb89d978ed62cd67683ada` |
| [B. Helffer & M. Persson Sundqvist, Nodal domains in the square - the Neumann case](https://arxiv.org/pdf/1410.6702) | 7.5 | abstract and introduction | `ecbfa6f0185b9055cf8e3d59fd937ec8d2e7e987abb650fc3e3bbdd67ca4648f` |
| [B. Helffer & M. Persson Sundqvist, On nodal domains in Euclidean balls](https://arxiv.org/pdf/1506.04033) | 7.5 | introduction, Theorems 1.1-1.2 | `5ad3d0f8e50bfa184534e87d66bc9fbc1321d46127dfb09c684fc02ef0a8b3f1` |
| [I. Polterovich, Pleijel's nodal domain theorem for free membranes](https://arxiv.org/pdf/0805.1553) | 7.5 | p.1 | `7fabae8ac3258df284b73ea990ec017ce80bac94cd0ba20630f05ecca9dfa6e5` |
| [J. Bourgain, On Pleijel's nodal domain theorem](https://arxiv.org/pdf/1308.4422) | 7.5 | p.1 | `1ef950c2aa707694c4d85b1538d06adae835bdf6c59bc1dd5ab375c15f202b73` |
| [T. Betcke, L. N. Trefethen, Reviving the Method of Particular Solutions, SIAM Review 47(3) (2005) 469-491 (author's site)](https://people.maths.ox.ac.uk/trefethen/publication/PDF/2005_112.pdf) | 7.6, 7.7, 7.12 | pp. 469-487 in the parts on the L-shape, conditioning, bounds, GWW drums | `4ad8a93037c3dcc2089ee914d1e41b08afc0f598e34d4d004acd0ab05b16f515` |
| [R. S. Jones, Computing ultra-precise eigenvalues of the Laplacian within polygons, arXiv 1602.08636](https://arxiv.org/pdf/1602.08636) | 7.7 | pp. 13-14, 18, 21 (Table III). arXiv non-exclusive licence: cite numbers, do not copy figures | `3fa94a454eb0647c2e981a397c48c3d565bc7feb10ee241d037ff53e341d7245` |
| [C. Carstensen, J. Gedicke, Guaranteed lower bounds for eigenvalues (2014), Bonn institute copy](https://www.ins.uni-bonn.de/media/public/publication-media/CG_2014.pdf?pk=1442) | 7.7 | p. 3 and Theorems 3.1, 3.2 | `97fad02a176998d02fa2a8da0ab0794760a82f5c1f1d09580c28a2a06e5595e1` |
| [Two-stage eigenvalue bounds paper, arXiv 2512.23182](https://arxiv.org/pdf/2512.23182) | 7.7 | p. 13, inequality (3.16) only | `e08eb5de1dfa0bca1a49d5406baa920acb3ec737d3a0e81795d5dde97ee9e0a7` |
| [R. S. Laugesen, Spectral Theory of Partial Differential Equations, lecture notes, arXiv 1203.2344](https://arxiv.org/pdf/1203.2344) | 7.6, 7.7, 7.8, 7.9 | chapters 4, 5, 9, 10 (pp. 27-35, 51-60) | `8aca596d3246a35eaa04ef221d0a7f2c87d7f635833751dda71b44b1aae5baa1` |
| [D. Krejcirik, Spectral geometry: old questions and new answers, arXiv 2609.28602 (2026)](https://arxiv.org/pdf/2609.28602) | 7.8, 7.9, 7.12 | pp. 45-47, 82-84 and contents | `d9d296eec2dcebc5b5cb7ce97257f4efb0ab3203f1265dc317be05f804899d30` |
| [Doctoral thesis, arXiv 1712.10074, section 5.3.1 'Some controversy about the Fischer-Courant principles'](https://arxiv.org/pdf/1712.10074) | 7.6 | thesis pp. 156-157 (PDF pp. 180-181) | `a5c7eb8ba4b8122cfe05002ee4a789be21a0688da9a73f323e608e6f8fa351a0` |
| [Lord Rayleigh (J. W. Strutt), The Theory of Sound, vol. 1, 1877 (scan OCR, public domain)](https://archive.org/download/theorysound06raylgoog/theorysound06raylgoog_djvu.txt) | 7.6, 7.9, 7.11 | sections 88-89 (pp. 84-87), 210-211 (pp. 284-289) | `3d3f14be4c7ec337d6c98361dab79e9f5a6d6149e75d9fe875f92802a525431b` |
| [D. S. Grebenkov, B.-T. Nguyen, Geometrical structure of Laplacian eigenfunctions, arXiv 1206.1278](https://arxiv.org/pdf/1206.1278) | 7.11 | pp. 4, 12, 13 | `e1fa2130f3790e82fae6e864678e799664cbb3a8cba754baebac3aebbb1fe6dd` |
| [V. Ivrii, 100 years of Weyl's law, arXiv 1608.03963](https://arxiv.org/pdf/1608.03963) | 7.10 | pp. 2-3 and references | `9ca077375f21487c66c644ca6fa847360b63ffd051e24790181f4af2459bbf3f` |
| [112 years of listening to Riemannian manifolds (survey), arXiv 2406.18369](https://arxiv.org/pdf/2406.18369) | 7.10, 7.12 | pp. 1-3 | `20b3f8dbc40eacc3a331043d508ba50b4343352919973e717dc0bdb61d285de0` |
| [Y. Colin de Verdiere, On the remainder in the Weyl formula for the Euclidean disk, arXiv 1104.2233](https://arxiv.org/pdf/1104.2233) | 7.10 | p. 1 | `6595c3a2acfac931110f4c57320f9159ea063edd7c0065a4c1e547a3e29f7481` |
| [N. Filonov, M. Levitin, I. Polterovich, D. A. Sher, Polya's conjecture for Euclidean balls, Invent. Math. 234 (2023) 129-169, arXiv 2203.07696v4 (CC …](https://arxiv.org/pdf/2203.07696v4) | 7.10 | introduction, pp. 1-6 | `352b15cb6454bc9357af40485a1f6d9814a76a3b5d13a5a569e5de2b07845a5c` |
| [Filonov, Levitin, Polterovich, Sher, Polya's conjecture for Dirichlet eigenvalues of annuli, arXiv 2505.21737v2](https://arxiv.org/pdf/2505.21737v2) | 7.10 | abstract and introduction | `b01167dcc67629ac5286a7aea171f307d373d0427203e3d9d85281466a1392ec` |
| [arXiv 2610.27707 (20 Oct 2026), shells and annuli, abstract page](https://arxiv.org/abs/2610.27707) | 7.10, 7.11, 7.12 | abstract only | `de96861357d5fe9b0b8e6dc22394bd44053802912a1d541741c0e6ddaaca55bf` |
| [arXiv 2610.05146 (4 Oct 2026), Neumann annuli, abstract page](https://arxiv.org/abs/2610.05146) | 7.10, 7.11, 7.12 | abstract only | `098952c199aa9a085dc6ce886f1f77726482c9b5234a6ee3b2dbf0dee4f12fc8` |
| [arXiv 2607.25958 (2026), Neumann balls, abstract page](https://arxiv.org/abs/2607.25958) | 7.10, 7.11, 7.12 | abstract only | `276a42afc67240034ee32a432c6cc3baba5dc081096ff7c38db8f5003844eb77` |
| [G. Faber, Beweis, dass unter allen homogenen Membranen von gleicher Flaeche und gleicher Spannung die kreisfoermige den tiefsten Grundton gibt …](https://tll-open.badw.de/en/003399311/003399311.pdf) | 7.11 | whole note | `d4eedf5336fd7acf05bf2c26646220e45f3bb2b9dbd4b2e6ac48467f7fbe41b3` |
| [E. Krahn, Math. Ann. 94 (1925) 97-100, EuDML record](https://eudml.org/doc/159099) | background | bibliographic record only | `51569061c0700fe14245cbce6e809ed73dc2f4ecf583703673499beb997a8623` |
| [L. Brasco, G. De Philippis, Spectral inequalities in quantitative form, arXiv 1604.05072](https://arxiv.org/pdf/1604.05072) | 7.11 | pp. 7-8, 14, 17-18, 46 | `3658f2e10f713337f81f515d00b227a413043c0de2e7d21a57f6d072d2ae7697` |
| [B. Bogosel, D. Bucur, On the polygonal Faber-Krahn inequality, arXiv 2203.16409; J. Ec. polytech. Math. 11 (2024) 19-105](https://arxiv.org/pdf/2203.16409) | 7.11 | abstract, introduction, Table 5 and p. 51 | `952adc0624b769686a0314fdb8e13a1f851617c15bcea9fa89e1c9b1fa25dfaf` |
| [Journal page for Bogosel-Bucur, JEP 11 (2024) 19-105](https://jep.centre-mersenne.org/item/10.5802/jep.250/) | 7.11 | abstract | `05ce21ca7563406af20c8c587256ae8876d957681b11b84f55f185df8861fb50` |
| [Bogosel, Bucur, validated local minimality for n=5,6, arXiv 2406.11575](https://arxiv.org/pdf/2406.11575) | background | abstract and introduction | `92e4e7ae12e486f8d53487e0c74503c507e4faf3c7ff245efe90b5f369092086` |
| [Yutian Li, claimed proof of the polygonal Faber-Krahn inequality, arXiv 2611.27968 (20 Nov 2026), preprint](https://arxiv.org/pdf/2611.27968) | 7.11 | introduction and main theorem, proof not checked | `91bbb5edca49a31d98d085ed5245933e512ec0769e889276ebdf1c0de55fef5b` |
| [Hedong Wang, claimed proof for polygonal Sobolev quotients, arXiv 2611.22305v2 (30 Nov 2026), preprint](https://arxiv.org/pdf/2611.22305) | 7.11 | abstract and Theorem 1.1, proof not checked | `3167b3b1a2ee953b5a326220edeea9a12877835615ba8a18dd2610e6fcd761b1` |
| [C. Gordon, D. Webb, S. Wolpert, One cannot hear the shape of a drum, Bull. AMS 27 (1992) 134-138, arXiv math/9207215](https://arxiv.org/pdf/math/9207215) | 7.12 | whole announcement | `a9a98e9cdc277ad999cbf0b65dc349729465e29fb8a4758b4783bc237c7addc5` |
| [P. Buser, J. Conway, P. Doyle, K.-D. Semmler, Some planar isospectral domains, IMRN 1994 no. 9, 391-400, arXiv 1005.1839](https://arxiv.org/pdf/1005.1839) | 7.12 | whole paper | `0719d20e378afe5bedec2141bd67e1e2b22f90ad7d2bf9767b2b5d151b9a6769` |
| [H. Wu, D. W. L. Sprung, J. Martorell, Numerical investigation of isospectral cavities built from triangles, 1995, arXiv solv-int/9408001](https://arxiv.org/pdf/solv-int/9408001) | background | text and Table I | `0f6b0d2af5cc941d7bf8d9bb9051957bfb81fb23240eb87127db1389265d4a11` |
| [O. Giraud, K. Thas, Hearing shapes of drums: mathematical and physical aspects of isospectrality, Rev. Mod. Phys., arXiv 1101.1239](https://arxiv.org/pdf/1101.1239) | 7.12 | pp. 27-30 (experiments, Table II) | `0590618604e17c174eedf297c9a240cc38bf1dafba8566ea481f796087e8e0e9` |
| [A. Dhar et al., Isospectrality in chaotic billiards, 2003, arXiv nlin/0303052](https://arxiv.org/pdf/nlin/0303052) | background | p. 3 and Table I | `fecdc89ea810cc431e5769de4b91792ecaf4850ee2b87116b44571f356d09dcc` |
| [T. Driscoll, project page Isospectral drums](https://tobydriscoll.net/project/drums/) | 7.12 | whole page | `25b4a396965b23fab60d48ad264ce906e873c5bd85d5851b76b7900948f6345b` |
| [L. N. Trefethen, Isospectral drums, PDE Coffee Table Book (2001)](https://people.maths.ox.ac.uk/trefethen/pdectb/drums2.pdf) | background | whole page | `a9ab82875b3f6901a5394f710cea1050d6d0334d379f5af2b53ee6a698d57d7f` |
| [H. Hezari, S. Zelditch, One can hear the shape of ellipses of small eccentricity, Annals of Math. 196 (2022) 1083-1134, arXiv 1907.03882](https://arxiv.org/pdf/1907.03882) | 7.12 | p. 1 | `284a35020de49c4b31eaf4922e95b5fb913ebfebd5e7ac52162ebff41d909651` |
| [S. Zelditch, Inverse spectral problem for analytic domains II: Z2-symmetric domains, Annals 170 (2009), arXiv math/0111078](https://arxiv.org/pdf/math/0111078) | 7.12 | Theorems 1.1 and 1.3 | `53cdbfdb79ae15bf7afabdccf1227da4cfffbaed90a511affec9ac3e3be593a1` |
| [Liu and Zhang, ellipses from two eigenvalues, arXiv 2612.16998 (10 Dec 2026), preprint](https://arxiv.org/pdf/2612.16998) | 7.12 | pp. 1-2 | `1ad73ea006d9be7d33d64ab1153bde68a63bdb8f97460b1ddb2cf4002cc699f7` |
| [Z. Lu, J. Rowlett, The sound of symmetry, arXiv 2012.05851](https://arxiv.org/pdf/2012.05851) | background | introduction and results | `f94fc6e6ae9ece32a3915510297df47935377194fad158b526aa69202f8a7822` |
| [Z. Lu, J. Rowlett, One can hear the corners of a drum, arXiv 2012.06465](https://arxiv.org/pdf/2012.06465) | 7.12 | pp. 2, 6-7 | `eeb17224ca764b573ee8918d55f6d7b6b04f24d5115544d453d288c19a8d35dd` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-pde7*.test.mjs` | 55 tests: Bessel zeros, energies, topography coefficients, cooling series against shells, special angles and counts of regions, eigenvalues against exact, published and finite-element values, bounds from both sides, completeness errors, slit table, counting functions, ten shapes, exact sign algebra of the two drums, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs pde/7 --modes --quiet` | 12 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 144 settings: no script error, broken number, overflow or empty picture |
| Share links | 120 real links reopened; same controls, readout and legend in all (one unrounded slider position differed by less than its step) |
| Looking | All 34 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Three reviewers and a source check raised 42 findings, and a look at all pictures raised one group of layout faults for each of the three authors. Other agents reproduced each one before changing anything; all 45 were upheld and repaired. The most serious:

- **7.5:** the page showed Courant’s theorem failing on some drums drawn by the reader, because two equal eigenvalues were computed as two different ones; for thin shapes high values were far off without a word.
- **7.2:** values near the pole were printed as bare powers of ten, so they could be wrong by a factor of up to 10; a hint about the product of two harmonics was false for most settings.
- **7.7:** a constant was credited to a preprint of 2025 that itself cites a paper of 2015, and was wrongly said to need special meshes.
- **7.9:** outside its conditions the argument’s false conclusion was stated as fact; the possible error for thin shapes was given as a few per cent and can reach 40%.
- **7.10:** the instructions led to a state in which the caption was false; credit for the billiard condition and for Pólya’s proofs was too wide or too narrow.
- **7.11 and 7.12:** two proof sketches had gaps: one failed for the very case the theorem is about.
- **7.4:** one side of an old dispute had the last word although the chapter’s own source objects to it.
- **7.12:** the measured values lacked a statement on their licence.

## Limits

Several statements on conjectures (Pólya, the billiard condition, polygons with a given number of corners) rest on preprints of 2026 that were not checked here; the pages give dates and status. Bourget’s air correction is a rough model of ours. The sand rule is our own simple model, not a measured one. Strauss, Krahn 1925, Kac 1966, Milnor 1964 and several other originals were not read; the pages say so. On a heavily loaded machine some drags took longer than 60 ms; processor time per step was mostly 10 to 60 ms and at most about 110 ms.
