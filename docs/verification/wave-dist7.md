# DIST7: Replication and consensus protocols

Ten lessons with interactive views, 27 modes: copies that stay equal, one order for all, primary and backup, quorums, Paxos and its log, Raft’s elections and log, chains of servers, and Lamport’s parliament. Written and checked by their authors, then reviewed by separate agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence |
| --- | --- |
| Measured times without a leader in Raft | D. Ongaro, dissertation of 2014, Fig. 9.8, CC BY; 200 points of each curve computed by us from the drawing |
| Results of exhaustive searches | Our own calculations; the tests run them again |
| Three examples of weighted votes | Gifford 1979, cited as facts |

## Texts read

The lesson column is taken from the notes that cite each text.

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [F. B. Schneider, Implementing Fault-Tolerant Services Using the State Machine Approach: A Tutorial, ACM Computing Surveys 22(4), 1990, 299-319](https://www.cs.cornell.edu/fbs/publications/SMSurvey.pdf) | 7.1 | sections 1-3.2 and 8 in part, by search | `2a018ab1134a7064815f89f246f36e17478fd65400a7939d2468d8a1cf6cd46a` |
| [L. Lamport, Time, Clocks, and the Ordering of Events in a Distributed System, CACM 21(7), 1978](https://lamport.azurewebsites.net/pubs/time-clocks.pdf) | 7.1 | only the state-machine passage located | `c55e7cab4230aa3d7126748a149b2db6f0d7a67296d5eccfdd50a210299a96b2` |
| [T. D. Chandra, S. Toueg, Unreliable Failure Detectors for Reliable Distributed Systems, J. ACM 43(2), 1996, 225-267](https://www.cs.utexas.edu/~lorenzo/corsi/cs380d/papers/p225-chandra.pdf) | 7.2 | introduction in part, section 7 to Lemma 7.1.4 | `f2c4b22a63e43c462286ce740e38528bac275d87e769d794bb830a434e1362cf` |
| [N. Budhiraja, K. Marzullo, F. B. Schneider, S. Toueg, Optimal Primary-Backup Protocols (printed pages from 362; the copy does not name the volume)](https://pages.cs.wisc.edu/~remzi/Classes/739/Papers/92-1265.pdf) | 7.3 | pp. 362-365, Table 1 as image | `6d44adf1885000067801ac7fe9f79ec5335663430919e19d05813d255aa33801` |
| [GitHub, October 21 post-incident analysis (2018)](https://github.blog/news-insights/company-news/oct21-post-incident-analysis/) | 7.3 | background and time line to 06:51 UTC | `51af5e1def4da812fadeff4adea7198d07bf82a21f7215fe3362dcd0c7d55105` |
| [A. Alquraan, H. Takruri, M. Alfatafta, S. Al-Kiswany, An Analysis of Network-Partitioning Failures in Cloud Systems, OSDI 2018](https://usenix.org/system/files/osdi18-alquraan.pdf) | 7.3 | abstract, sections 3, 4.1, 4.2 in part, Tables 3-4 | `bb16571c9963a9a587839af5fb8a58fdfed4899a9ff9822ee11605bb599efcfc` |
| [M. Naor, A. Wool, The Load, Capacity, and Availability of Quorum Systems, SIAM J. Comput. 27(2), 1998, 423-447](https://www.avishaiwool.sites.tau.ac.il/_files/ugd/5dd4a3_5e8c89245e0c44c4a9613384b07b0d4e.pdf) | 7.4 | abstract, 1.3, 3.1, Example 3.15, section 4.1-4.2 | `2bad5dcc4db1d2904f551fba7645c3a06a588021b1c7ba87eeb3794b3df05d14` |
| [D. K. Gifford, Weighted Voting for Replicated Data, SOSP 1979; Xerox PARC report CSL-79-14](https://ftp.mirrorservice.org/sites/www.bitsavers.org/pdf/xerox/parc/techReports/CSL-79-14_Weighted_Voting_for_Replicated_Data.pdf) | 7.4 | sections 1-3.2 in part | `59aca64d979aea4861302af978f5284706e0bf4f33652b971f016b8fe7ac8e40` |
| [L. Lamport, Paxos Made Simple, 2001](https://lamport.azurewebsites.net/pubs/paxos-simple.pdf) | 7.5, 7.6 | all to the end of p. 10 | `c83b5141257730d6fd20097ef17ebd02a02dfcb1809bad5873b7739659bb3f2b` |
| [L. Lamport, The Part-Time Parliament, ACM TOCS 16(2), 1998, 133-169 (doi 10.1145/279227.279229)](https://lamport.azurewebsites.net/pubs/lamport-paxos.pdf) | 7.6, 7.10 | sections 1-3.1 whole, 3.2-4 in part, the editor's notes; the appendix proof was not read | `cd9544e9615bcd417a2c10063671cecca0b28ad4bc5db3f64467a83ecc7028d3` |
| [L. Lamport, My Writings (notes on The Part-Time Parliament and Paxos Made Simple)](https://lamport.azurewebsites.net/pubs/pubs.html) | 7.5, 7.10 | the two notes | `e8ea86ecc7e3432f3be81ce65693f8213290c1fce83e083b23ab383302ede3c8` |
| [H. Howard, D. Malkhi, A. Spiegelman, Flexible Paxos: Quorum Intersection Revisited, arXiv:1608.06696](https://arxiv.org/pdf/1608.06696) | 7.5 | abstract, sections 1, 9 and parts between | `e0d8608855801c03d0b8e7ab01ea8ac9709f5de3ca95f40ac451c5e3829faf09` |
| [T. Chandra, R. Griesemer, J. Redstone, Paxos Made Live - An Engineering Perspective, PODC 2007](https://www.cs.utexas.edu/users/lorenzo/corsi/cs380d/papers/paper2-1.pdf) | 7.5, 7.6 | introduction, 5.1, start of 5.2 | `4d622ead7adb2a310d65c8cd8b3b524869544780771573812c7a5310a9c3fe7a` |
| [D. Ongaro, J. Ousterhout, In Search of an Understandable Consensus Algorithm (Extended Version), 2014](https://raft.github.io/raft.pdf) | 7.1, 7.7, 7.8 | sections 5.2, 5.4, 5.6 in part, 8, 9 | `5a5c679b6a7c88007faeff8c3eef19a77e9e5caa8bd7390922584fe8ecf0ce1f` |
| [D. Ongaro, Consensus: Bridging Theory and Practice, dissertation, Stanford 2014 (CC BY)](https://raw.githubusercontent.com/ongardie/dissertation/master/stanford.pdf) | 7.7 | chapter 9 to 9.4 in part | `a2fe9cf26d4692f2daa043ee465838159ea3069d5cf3925e0f939a6bedfbb4f7` |
| [Source of the dissertation with README, errata, LICENSE and vector drawings](https://codeload.github.com/ongardie/dissertation/tar.gz/refs/heads/master) | 7.8 | README, LICENSE, leaderelection/real.tex, two SVG files | `f8bcd0a8f15c1b24a8910ae89696e3e7a6856b7b4d02b365db3a8f0f5613bb98` |
| [D. Ongaro, raft.tla, TLA+ specification (CC BY 4.0)](https://raw.githubusercontent.com/ongardie/raft.tla/master/raft.tla) | background | header only | `2cf54dbedc5d81f3b108596a24644279a3bbc94cc0980108ee51590c7461cc3b` |
| [D. Ongaro, bug in single-server membership changes, raft-dev list, July 2015](https://groups.google.com/g/raft-dev/c/t4xj6dJTP6E) | 7.8 | the first message in part | `3c025c37ab3a66c06dac38dde5656b1ca242d00ca62ee8c9f339ce02940b5557` |
| [H. Howard, R. Mortier, Paxos vs Raft: Have we reached consensus on distributed consensus?, arXiv:2004.05074](https://arxiv.org/pdf/2004.05074) | 7.7 | abstract, introduction, section 4 | `f94910b6a8b4268778bbe006730d01a71276e698d01fb104cbfe1eddbc1faa75` |
| [Cloudflare, A Byzantine failure in the real world (2020)](https://blog.cloudflare.com/a-byzantine-failure-in-the-real-world/) | 7.7 | time line and conclusions in part | `33da7a6c857a54db174c0f9d1ea7f2389fcabc30f9af6d5765eb2a024d789a79` |
| [R. van Renesse, F. B. Schneider, Chain Replication for Supporting High Throughput and Availability, OSDI 2004, 91-104](https://www.usenix.org/legacy/publications/library/proceedings/osdi04/tech/full_papers/renesse/renesse.pdf) | 7.9 | sections 1, 3, 4, 5.1-5.3 | `af379b56d4098009ae1f2f19a7535754f2afd09af0077760d1b5a18a40328dc6` |
| [J. Terrace, M. J. Freedman, Object Storage on CRAQ, USENIX ATC 2009](https://www.usenix.org/legacy/event/usenix09/tech/full_papers/terrace/terrace.pdf) | 7.9 | introduction and section 2.3 in part | `43b0c05d694d602dbf6e085d8a3e91a4aa7fc1d7a55945b3bc97c68203d37df6` |
| [R. van Renesse, N. Schiper, F. B. Schneider, Vive la Difference: Paxos vs. Viewstamped Replication vs. Zab, arXiv:1309.5671](https://arxiv.org/pdf/1309.5671) | 7.10 | abstract and introduction | `a525e01e3378435ef380d82d301d59341d9ce90b69e1e92f80d261b38124348e` |
| [Own calculations for this report](file:///tmp/claude-0/s/424042594201/scratchpad/facts/dist7_calc) | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10 | run 24 December 2026 | not recorded |
| [Finished lessons 3.3, 4.8, 4.11, 4.12, 5.1, 5.5, 5.7, 5.11, 5.12, 6.7, 6.8 and content/dist/syllabus.js; ballots() in ch05.shared.js, quorum() and pbft() in ch06.shared.js, checkHistory() in ch04.shared.js can be reused after checking](file:///tmp/claude-0/s/424042594201/scratchpad/w/dist/content/dist) | 7.8 | lesson texts | not recorded |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-dist7*.test.mjs` | 42 tests: every small schedule of the replication rules and of Paxos, random runs with crashes and lost messages, quorums, elections, chains, quoted numbers, captions done in order, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs dist/7 --modes --quiet` | 10 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 402 settings were set and read; no error and no empty panel |
| Share links | 81 share links were made and opened in a new page; every readout and control was the same |
| Looking | All 27 modes were photographed at 1200 px in light and at 320 px in dark, and looked at by an agent |
| Full suite and smoke test | Run once after the whole wave; the result is in `docs/wave-continuation.md` |

## Defects found and repaired

Reviewers read every lesson against its sources and ran its controls. The more serious faults they found, all repaired before publication:

- 7.5 crashed the whole lesson with 5 acceptors for two broken rules, because the search stopped at a hidden limit.
- 7.6 said that a slot was chosen when it was still open.
- 7.8 said that all entries of a cut-off old leader were committed, although its only one had been replaced.
- 7.7 let a server refuse its vote to the candidate it had already voted for, which is not Raft’s rule.

## Limits

The textbooks named as guides and several originals were not read, and some papers only in the sections named; the lessons say so. In the log model of 7.8 a request and its answer count as one move, so late and repeated messages are not modelled there. In one view of 7.2 the second panel sits lower than the first at 1200 px.
