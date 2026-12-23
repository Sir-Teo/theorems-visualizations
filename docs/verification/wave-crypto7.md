# CRYPTO7: Number theory and hardness assumptions

Eight lessons with interactive views, 24 modes: fast powers, finding primes, the factoring assumption, plain RSA, primitive roots, the discrete logarithm, two Diffie–Hellman problems, and a hash from discrete logarithms. Items 7.1, 7.3, 7.4, 7.5 and 7.11 are planned pointers to number theory and group theory and stay unwritten. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Sizes and dates of factoring and discrete-logarithm records (7.7, 7.10) | Wikipedia, “RSA numbers” and “Discrete logarithm records”, text of 23 December 2026, CC BY-SA 4.0; own announcements where they could be read | Facts only: size, date, method. Products of the largest three RSA records multiplied out here |
| Rules and dates for key sizes (7.6, 7.7, 7.10) | NIST: FIPS 186-5, SP 800-57, SP 800-131A, IR 8547 (US government) | Numbers and dates |
| Quantum designs for 2,048 bits (7.7) | Gidney and Ekerå 2019, Gidney 2025, Webster and others 2026 | Qubits and days as printed; calculations, not machines |
| Shared primes found on the internet (7.6) | Heninger and others 2012 | Counts as printed |
| Simulated searches and collisions (7.6, 7.13) | Our own calculations | Tables with stated numbers of runs |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [P. C. Kocher, Timing Attacks on Implementations of Diffie-Hellman, RSA, DSS, and Other Systems (author PDF; CRYPTO '96, LNCS 1109, pp.104-113)](https://www.paulkocher.com/doc/TimingAttacks.pdf) | 7.2 | full text pp.1-10 | `e69002938f296eb2f735aa8f654a33834750103fb257ab04286c77b9fe98ae4c` |
| [Kocher 1996 Springer copy (folder misnamed miller86); crossref confirms CRYPTO '96 pp.104-113](https://link.springer.com/content/pdf/10.1007/3-540-68697-5_9.pdf) | 7.2 | p.1 header | `9a4f352ee8350852d45b86d14f1fe585618c3dbd27350110f09e6909c8dc9a0e` |
| [Rivest, Shamir, Adleman 1978, A Method for Obtaining Digital Signatures and Public-Key Cryptosystems (author PDF)](https://people.csail.mit.edu/rivest/Rsapaper.pdf) | 7.2, 7.6, 7.8 | sec. VII.A-B, IX incl. Table 1, IX.C-D | `f7b1f78d9a7cbeb85e32b8c563a6db60771a5cc4bdc55580645f7cb778a4966b` |
| [Diffie and Hellman, New Directions in Cryptography, IEEE Trans. IT 22(6) 1976 (Hellman's site)](https://ee.stanford.edu/~hellman/publications/24.pdf) | 7.2, 7.10 | sec. III key-exchange passage eqs.(4)-(13) | `03fa2f493a1448a309586b9cf9e5c3a4dfd14735e0786cc94674519570b890ff` |
| [C. C. Cocks, A note on 'non-secret encryption', 20 Nov 1973 (UK National Archives web archive of CESG)](https://webarchive.nationalarchives.gov.uk/ukgwa/20081022185524mp_/http://www.cesg.gov.uk/publications/media/notense.pdf) | 7.8 | whole | `2a39b8ef73335872452edc3c84aca62dd34363fd3842c5f14809c1cd56e25607` |
| [NIST FIPS 186-5 Digital Signature Standard](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-5.pdf) | 7.6 | A.1.3 pp.37-38; Table B.1, B.3.1 pp.57-58; App. C pp.72-73 | `fbb9c7c2ba442f03c57b63b43c888311903c9d0f29f89b06efdebd9b619140c5` |
| [NIST SP 800-57 Part 1 Rev. 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf) | 7.7 | Tables 2 and 4 (pp.54-59) | `cc32391022c1382ac7c91490f6bcc8838e0f889925270da23ef4e800e2ecb7ad` |
| [CSRC page, SP 800-57 Pt1 Rev.6 initial public draft](https://csrc.nist.gov/pubs/sp/800/57/pt1/r6/ipd) | 7.7 | landing page | `38161a3379e64bc21e099abfc05447929273af213d6366123a070bde94e68f8d` |
| [NIST IR 8547 final (October 2026), Transition to Post-Quantum Cryptography Standards](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf) | 7.7 | title page; sec.4 and 4.1 Tables 2, 4 (PDF pp.20-24) | `3049cdfdd7c20417cf588a3d55ace6e8813982d1499502b7ef69e9593b2dc280` |
| [NIST IR 8547 initial public draft (Nov 2024)](https://nvlpubs.nist.gov/nistpubs/ir/2024/NIST.IR.8547.ipd.pdf) | background | table rows (grep) | `bed27fff9520b6e02e0919d43bbe0942eb567644dd933100fda0b07f6a18a2dc` |
| [C. Gidney, How to factor 2048 bit RSA integers with less than a million noisy qubits, arXiv:2505.15917](https://arxiv.org/pdf/2505.15917) | 7.7 | abstract, intro, sec.3 | `3c42eedf9aa4a060d3ffb587dbcebb926e015a20113672c025b6cd32fbc8f189` |
| [Google Research blog, Safeguarding cryptocurrency by disclosing quantum vulnerabilities responsibly (31 Mar 2026)](https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/) | 7.7 | resource and disclosure paragraphs | `59bfaf25c024ef49b55b6b327b1e9c69532cb153be65cddece5d495b8afde353` |
| [P. W. Shor, arXiv quant-ph/9508027 abstract page](https://arxiv.org/abs/quant-ph/9508027) | 7.7 | abstract, dates | `c72a23f71bb39fab8c25138a58d4b2275d80057b2d9917be9821aa5a17fac33e` |
| [Heninger, Durumeric, Wustrow, Halderman, Mining Your Ps and Qs (extended rev.2 July 2012; USENIX Security 2012)](https://factorable.net/weakkeys12.extended.pdf) | 7.6 | abstract, sec.4.2, summary table | `78de3d86c22cf44aebf888c1156a98075560e225b5265d5a425cb5ee0cf9e0dc` |
| [Nemec et al., The Return of Coppersmith's Attack (ROCA), CCS 2017 preprint](https://crocs.fi.muni.cz/_media/public/papers/nemec_roca_ccs17_preprint.pdf) | 7.6 | abstract, sec.2.1-2.3 | `510144c3add687177eeabf0a622e18653528150fa87db50067bc82e427556fe8` |
| [Adrian et al., Imperfect Forward Secrecy (Logjam), CCS 2015](https://weakdh.org/imperfect-forward-secrecy-ccs15.pdf) | 7.10 | abstract, sec.3.3 | `34229b5a84df1c71f6a8f6c2fbd22fb444d37a13ea7fdfe2f50f3fe60983e984` |
| [Boudot et al., Comparing the difficulty of factorization and discrete logarithm: a 240-digit experiment, arXiv:2006.06197](https://arxiv.org/pdf/2006.06197) | 7.7 | pp.1-3 | `fc540d129b6a11ac5bf647e4777e6d0702ef4c3bd1919477e01759ed9598a9c8` |
| [Factorization of RSA-250 announcement, 28 Feb 2020](https://caramba.loria.fr/rsa250.txt) | 7.7 | whole | `7b91f61caffc4ba5ccabe6e6f08782a0a4bea554ca0ae6a1b51847a6b8c8a987` |
| [P. Zimmermann, Integer Factoring Records page (stale at RSA-250)](https://members.loria.fr/PZimmermann/records/factor.html) | background | whole | `2afdfc5d4feee613654aa8cff4ef5c28a7bb1854ad258e440ce830af90c1e37e` |
| [Eric Lu, Factoring RSA-260 (Cognition blog, 2026-09-09)](https://cognition.com/blog/factoring-rsa-260) | 7.7 | factorization, takeaways, cost sections | `748da22240d25e7bfeb51c10a6745acbdc02f553c3239f78e41992569e5e9c5f` |
| [Stephen A. Weis, RSA-896 (September 2026)](https://saweis.net/posts/rsa-896.html) | 7.7 | whole | `8557cd7d88601329b651e033f94fab648bc3838ce3cc042062d17de76b4bd0a6` |
| [Wikipedia, RSA numbers (raw, fetched 2026-12-23, CC BY-SA 4.0)](https://en.wikipedia.org/w/index.php?title=RSA_numbers&action=raw) | 7.7 | table and sections; factors verified by script | `5dfbfa5b8338e4205190e4f94049f28b2c77c23754537718c71f7521a4ad4bcd` |
| [Wikipedia, Discrete logarithm records (raw, fetched 2026-12-23, CC BY-SA 4.0)](https://en.wikipedia.org/w/index.php?title=Discrete_logarithm_records&action=raw) | 7.10 | prime-field and EC sections | `0c1f44abbf3a279efb0a33e293386a847ec70d0fedb9753acc1e0e69d0ea8c43` |
| [Chaum, van Heijst, Pfitzmann, Cryptographically Strong Undeniable Signatures, Unconditionally Secure for the Signer, CRYPTO '91 LNCS 576](https://link.springer.com/content/pdf/10.1007/3-540-46766-1_38.pdf) | 7.13 | abstract, 1.4, 3.1, 3.5 Lemma 2 | `498d5217ab4b5f695962fd02ecfa8d828f7367703b293020fe890105ec8d7324` |
| [Brandt and Damgard, On Generation of Probable Primes by Incremental Search, CRYPTO '92](https://link.springer.com/content/pdf/10.1007/3-540-48071-4_26.pdf) | 7.6 | abstract, intro | `4aeedb889754d1075e36fb5ea6d0a7e67261e1f81e4a58151c3604732cfd4402` |
| [Handbook of Applied Cryptography ch.4 (free chapter)](https://cacr.uwaterloo.ca/hac/about/chap4.pdf) | 7.6 | 4.44-4.51, Tables 4.3, 4.5 | `22324838df846601bd46ea112507dcb72904789e95a73798de9140c1ec2e1850` |
| [D. Boneh, The Decision Diffie-Hellman Problem (ANTS-III 1998)](https://crypto.stanford.edu/~dabo/pubs/papers/DDH.pdf) | 7.10, 7.12 | sec.1, 1.1, generic-bound paragraph | `5169b6907724e20c3f711e28bda9df1d4c453bbf0d72c5c1cd377a716961231a` |
| [Boneh and Venkatesan, Breaking RSA may not be equivalent to factoring (EUROCRYPT '98)](https://crypto.stanford.edu/~dabo/papers/no_rsa_red.pdf) | 7.8 | abstract, intro | `b8fa655bb6aeed22006042acd6f179e71cb38b6a230a1e7481ba586a37483df5` |
| [RFC 3526 MODP groups](https://www.rfc-editor.org/rfc/rfc3526.txt) | 7.12 | sec.3 | `6c95b231eb1c2d9ffa480efbe3ae53477231271f3438570a3af370b2aa4a968b` |
| [RFC 7919 FFDHE for TLS](https://www.rfc-editor.org/rfc/rfc7919.txt) | 7.9 | sec.5.1-5.2 | `e7ffd3d8109670aa48d218964ceccf82cc6d2fd36132403c89589434bf8a4d72` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-crypto7*.test.mjs` | 30 tests: operation counts, false witnesses against brute force, the standard’s round tables, chances of shared primes, record products, reductions in both directions, orders and generators, exact advantages, all cases of the hash reduction, quoted numbers, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs crypto/7 --modes --quiet` | 8 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 96 settings: no script error, broken number, overflow or empty picture |
| Share links | 80 links made in one page and opened in another: every setting and readout the same |
| Looking | All 24 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 7,327 tests at commit 4c68d963, on a quiet machine: 7,326 passed. The one failure was in the test of TOP 7.15 and not in a lesson: random moves can push vertices onto one border line, where the rule “the number of crossings is odd” does not apply, and the page says so. The test now allows for this; it passed 300 repeats |
| `node scripts/smoke.mjs`, 272 routes, light and dark | All 272 passed, no page error |

## Defects found and repaired

Two reviewers and a source check raised 36 findings, and a look at all pictures raised one group of layout faults for each of the two authors. Other agents reproduced each one before changing anything; all 38 were upheld and repaired. The most serious:

- **7.6:** when many devices choose keys with poor randomness, the page judged the risk by the chance for one device, not by the chance that any two share a prime, and so called likely sharing “tiny”. A bound was rounded to the wrong side. The entropy of a flawed chip’s primes was given for the wrong size.
- **7.7:** quantum designs from a second version of a preprint (May 2026) carried the date of the first (February 2026); “the smallest design” held only under one set of assumptions.
- **7.8:** the number of guesses was given as what an onlooker needs, though the small modulus on screen can be factored in under a second.
- **7.9:** a true statement about one group was turned into a false one about the base 2.
- **7.10:** a limit for generic methods was stated for a group in which it is false; it needs prime order. Records on 113-bit curves were left out.
- **7.13:** the comparison with theory used the wrong value for the smallest size, and a slope was said to be the secret when it is not.

## Limits

**All sizes the reader can work with are toys.** The pages explain why a weakness exists and how it is avoided; they are not advice for real systems. Record claims of 2025 and 2026 rest on the teams’ own pages or on Wikipedia, as each page says; we multiplied the factors out where they are public. Quantum figures are estimates for machines that do not exist. Reductions are proved on the page only where it says so.
