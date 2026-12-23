# ML7: Nonuniform learnability

Sixteen lessons with interactive views, 41 modes. The numbers follow chapter 7 of Shalev-Shwartz and Ben-David, Understanding Machine Learning; lessons with a letter are additions of the syllabus. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| 435 rows: a party and 16 votes (7.7, 7.7a) | UCI Machine Learning Repository, Congressional Voting Records (1984), CC BY 4.0 | Sorted, no names; the pages show counts only |
| Word counts of Moby-Dick (7.8a) | Project Gutenberg eBook 2701, text of 1851, out of copyright | 219,054 words, 16,956 different; counted here |
| Table of needed sample sizes (7.1) | Computed here from simulated runs | 49 sizes, 400 runs for each entry |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Shalev-Shwartz and Ben-David, Understanding Machine Learning (2014), chapter 7: publisher's page (free summary only; pp. 58-72)](https://www.cambridge.org/core/books/abs/understanding-machine-learning/nonuniform-learnability/90380DEC9D88F87B61F7C2A7F8305B79) | 7.1, 7.3 | Summary only. The chapter itself is paywalled here and was NOT read. | `not recorded` |
| [Tim van Erven, Errata Relevant to Machine Learning Theory Course for 'Understanding Machine Learning' (10 Nov 2021)](https://homepages.cwi.nl/~wmkoolen/MLT_2025/errata-Shai2book.pdf) | 7.1, 7.2 | Whole list. A course teacher's list, not an official errata page of the authors or publisher. | `bc57524fea443d4296cc6c0d2e2e19d0e996ac337f0387b7d07ea440cf56d9fa` |
| [Tom F. Sterkenburg, Statistical learning theory and Occam's razor: Regularization (arXiv 2608.04049v1, preliminary version)](https://arxiv.org/pdf/2608.04049) | 7.1, 7.2, 7.3a, 7.5, 7.5a, 7.7a, 7.7b, 7.8, 7.8a | pp. 1, 14-21 and part of the appendix with Theorem 7 (pp. 29-30). Quotes and paraphrases the book's chapter 7 with page numbers. | `d1b02d5de5ce9c26025fae5db6730307d17e51d01484f12f868103253d515c5c` |
| [Tom F. Sterkenburg, Statistical Learning Theory and Occam's Razor: The Core Argument (arXiv 2312.13842; cited in STREG as Sterkenburg 2025)](https://arxiv.org/pdf/2312.13842) | 7.7b | pp. 8-11 and 20-21. | `88086f1ea22f73df63fcb141eddc32ed0791f9dc1383edef39b84adadd28214f` |
| [Sterkenburg and Grünwald, The no-free-lunch theorems of supervised learning, Synthese 199:9979-10015 (2021), arXiv 2202.04513](https://arxiv.org/pdf/2202.04513) | 7.8b | pp. 1-2 and 21-23 (sect. 3.3.4, 3.4). | `9879cdd3472d8d6f7a1aceb0b74a6b61ad174d6980b99f89884e8f06816f0f8b` |
| [Linial, Mansour and Rivest, Results on learnability and the Vapnik-Chervonenkis dimension (received Dec 1988, final July 1989, published 1991 …](https://people.csail.mit.edu/rivest/pubs/LMR91.pdf) | 7.2, 7.3, 7.3a | Section 2 complete, pp. 37-43 (OCR text layer, some symbols garbled). | `0836b4d45da16b3238b6dff1d723db7aac80ae9fde19d62eb73083c5c17ec3c9` |
| [Bousquet, Hanneke, Moran, van Handel, Yehudayoff, A Theory of Universal Learning (arXiv 2011.04483)](https://arxiv.org/pdf/2011.04483) | 7.1, 7.2, 7.5a | Sect. 1.6.5, Examples 2.5-2.8 (pp. 10-13). | `386e50b64ff3c37e7251237465cc7cd11f19317bc42df82ff38604a8ec8cb317` |
| [Danica J. Sutherland, CPSC 532D notes 9: Nonuniform learning (Fall 2024)](https://www.cs.ubc.ca/~dsuth/532D/24w1/notes/9-srm.pdf) | 7.3, 7.4, 7.4a, 7.5 | Sect. 9.1-9.1.4 (pp. 1-5). | `965df2dddfb64ed72c9cc1202a5fc27c9771c686ffaef2bad5de0120f63f48ff` |
| [Nathan Srebro, TTIC 31120 Lecture 3: PAC Learning and VC Theory II, Non-Uniform Learnability (2016 slides)](https://home.ttic.edu/~nati/Teaching/TTIC31120/2016/Lecture3.pdf) | 7.5b, 7.7 | All slides (text layer). | `18dd2f0e45237d8b8ebee335b9f257cc3e30223713985457dbf7412957dadf4e` |
| [John Langford, Tutorial on Practical Prediction Theory for Classification, JMLR 6 (2005)](https://www.jmlr.org/papers/volume6/langford05a/langford05a.pdf) | 7.7 | Sect. 4.1 (pp. 285-288). | `b11c9fb4699d22e8a66218f471f2b137b6aefc9eb9383535aae3035623a3fb32` |
| [Leon G. Kraft Jr., A Device for Quantizing, Grouping, and Coding Amplitude-Modulated Pulses, M.S. thesis, MIT, 20 May 1949](https://dspace.mit.edu/handle/1721.1/12390) | 7.5b, 7.6 | Scan, no text layer. Read as images: title, acknowledgement, thesis pp. 1-28; pp. 20, 21 and 26 at reading size. | `2b359517f40ad457a9f117998326e82927b0c065b62f6740ca8f2cbd7e1394c8` |
| [Peter Grünwald, A tutorial introduction to the minimum description length principle (2004), arXiv math/0406077](https://arxiv.org/pdf/math/0406077) | 7.7a, 7.7b | Sect. 1.6-1.7 (pp. 17-20). | `f931f2855d9addc7ace62ddf20aea67c2d6f8f95982648da8d9ba2a06008b7e6` |
| [Pedro Domingos, The Role of Occam's Razor in Knowledge Discovery (1999; author's page)](https://homes.cs.washington.edu/~pedrod/papers/dmkd99.pdf) | 7.7b | pp. 1-3 and 10-11. | `d86a299b9aa1e07a303d800202b338ef16a30f5de6c735957541bafc12793250` |
| [V. Vapnik, Principles of Risk Minimization for Learning Theory, NIPS 4 (1991)](https://proceedings.neurips.cc/paper_files/paper/1991/file/ff4d5fbbafdf976cfdc032e3bde78de5-Paper.pdf) | 7.4a | Sect. 7-12 (pp. 835-838). | `cd94e727f1f6ac3f0cdef84334203ffabe706a64a56529a5a27211d4ad0452f2` |
| [Ulrike von Luxburg and Bernhard Schölkopf, Statistical Learning Theory: Models, Concepts, and Results, arXiv 0810.4752](https://arxiv.org/pdf/0810.4752) | 7.5, 7.7, 7.8, 7.8a, 7.8b | pp. 13-14, 27, 31-32 (memorising classifier, Theorem 8, Theorem 9). | `85ff43a2e334521c124735eb02e222e4a25473e5c4a3f8723d1b07b4a58fac77` |
| [David H. Wolpert, What is important about the No Free Lunch theorems? arXiv 2007.10928](https://arxiv.org/pdf/2007.10928) | 7.8b | Abstract, sect. 1 and part of sect. 2 (pp. 1-4). | `4f0f7f0032070cee0dff6c26b8a98e5307a94940709042772c752f6affb9add8` |
| [Li, Tromp and Vitányi, Sharpening Occam's Razor, arXiv cs/0201005](https://arxiv.org/pdf/cs/0201005) | 7.7b | pp. 1-4 (restates the length-based Occam theorem of Blumer et al.). | `d03cd74df620317dc39cd32e62d0e07ce1e7305d50d9a1c186e7cedffbec5e85` |
| [UCI Congressional Voting Records (1984 House, 435 members, 16 votes)](https://archive.ics.uci.edu/dataset/105/congressional+voting+records) | background | Data file, first 40 lines of the names file, licence label on the page. DOI 10.24432/C5C01P. | `c87c14110a5ba91d4a1e313ec7392824458152bf071fa5f5452340488337936e` |
| [Project Gutenberg eBook 2701, Moby Dick](https://www.gutenberg.org/cache/epub/2701/pg2701.txt) | background | Machine-counted text between the START and END markers. | `b5e88b71a1cda068e9ab1d94344c9d932338ba6da1a66def97a1aecd9cfcc87d` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-ml7*.test.mjs` | 63 tests: the bounds against exhaustive counts, sample sizes against independent recurrences, table entries rerun with other seeds, the diagonal construction, codes and their weights, a search over all short rule lists, exact unseen mass, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs ml/7 --modes --quiet` | 16 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 192 settings: no script error, broken number, overflow or empty picture |
| Share links | 160 links reopened with the same text and values; in 15 the thumb of a slider with steps stood at a slightly different raw position inside the same step |
| Looking | All 41 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,407 tests: 6,401 passed in the run. The other six, all in `tests/domain-navigation-ui.test.mjs`, did not start, because other programs on the machine kept more than two browsers open; run again alone on a clean copy of the same version, all six passed |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 272 routes in each theme, no errors |

## Defects found and repaired

Four reviewers and a source checker raised 49 findings, and a look at all pictures raised four more. Other agents reproduced each one before changing anything; all were upheld, at least in part, and repaired. The most serious:

- **7.8b:** the text said that every rule has the same mean risk; for a rule that errs on examples it has seen this is only a lower bound. The button that mixes the guesses stopped working after five presses. Two modes showed the same picture.
- **7.7b:** a readout called a certificate false with evidence that agreed with it, and one control allowed an impossible state.
- **7.5a:** the red curve was offered as a picture of the proposition, but it shows a weaker fact.
- **7.5:** the guarantee against a rival of a higher degree was not the theorem’s.
- **7.7:** the readout compared a count for one length of list with a chance that covers all lengths.
- **7.2, 7.3, 7.3a:** three false or incomplete steps in explanations of proofs.
- **7.1:** most entries of the table read “10 or fewer”; it was computed again with sizes from 1. One entry was wrong through rounding.
- **7.4:** the readout could say that a sum of 1.00 is over 1.
- **7.8a:** a hidden choice for ties decided which rule won on small samples; the page now says so.
- **Credits:** several works were credited but not marked as unread. One credit of Sterkenburg’s result did not give its conditions.

The review also showed that lesson 4.3 of Information Theory credits the converse of Kraft’s inequality to McMillan; Kraft’s thesis has it. That correction is [recorded separately](wave-info4-kraft.md).

## Limits

The constant in the certified sizes of 7.1 and 7.2 is derived here, not quoted. The chapter’s learners are small enough to compute exactly; nothing here says how large practical learners behave. Vapnik and Chervonenkis 1974, Benedek and Itai 1988, McMillan 1956, Rissanen 1978, Blumer and others 1987, Vapnik 1998, Stone 1977 and Wolpert 1996 were not read in the original. The history of Occam’s razor was not checked. The rows of the votes carry no names, but a member could be found again from the public roll calls.
