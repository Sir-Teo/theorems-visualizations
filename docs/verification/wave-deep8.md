# DEEP8: Convolution, symmetry and graphs

Thirteen lessons with interactive views, 39 modes: convolution and shifts, shared weights, receptive fields, pooling, aliasing, convolutional networks, filters like Gabor’s, turning symmetry, networks on graphs and their limits, and two papers. Written and checked by their authors, then reviewed by separate agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence |
| --- | --- |
| Handwritten digits, averaged to 16 × 16 pixels | E. Alpaydin and C. Kaynak, UCI, doi:10.24432/C50P49, CC BY 4.0; the writers are not named |
| Details of photographs by Watkins, Famin and Cuvelier | Cleveland Museum of Art, Open Access, CC0; no people in the parts shown |
| Weights and results of small networks; lists of small graphs | Trained and computed by us |

## Texts read

The lesson column is taken from the notes that cite each text.

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [I. Goodfellow, Y. Bengio, A. Courville, Deep Learning (MIT Press 2016), chapter 9](https://www.deeplearningbook.org/contents/convnets.html) | 8.1, 8.2, 8.3, 8.5, 8.8 | sections 9.1-9.4 and 9.10 in part (web version, page numbers as printed there) | `2adad5c3150611452950c339fff73dac0ca219fe368fad6d0bb5c214681d1b04` |
| [V. Dumoulin, F. Visin, A guide to convolution arithmetic for deep learning (2016)](https://arxiv.org/pdf/1603.07285) | 8.1 | p. 8 passage | `dc1709c30722e8d02f0e3dc02984105362a3fcc8772a36618a3f38fd35e0339d` |
| [M. Bronstein, J. Bruna, T. Cohen, P. Velickovic, Geometric Deep Learning (2021)](https://arxiv.org/pdf/2104.13478) | 8.2, 8.10 | pp. 36-41 passages | `dcf8212ed37db9ac154ac975b8f9c7d36831cf56b75261679b04ab9814985fc2` |
| [R. Kondor, S. Trivedi, On the Generalization of Equivariance and Convolution in Neural Networks to the Action of Compact Groups (2018)](https://arxiv.org/pdf/1802.03690) | 8.2 | abstract, Theorem 1, passages pp. 1-6 | `ce6bf070b3683a705a6229e9e505a7b523d495f279e72a26b551833a0d1ecf42` |
| [M. A. Islam, S. Jia, N. Bruce, How Much Position Information Do Convolutional Neural Networks Encode? (2020)](https://arxiv.org/pdf/2001.08248) | 8.2 | abstract | `006a5f88abe6809cf8864ee05497f5b8a859bd5f737c31ec5eed96ac4fb8527c` |
| [O. S. Kayhan, J. C. van Gemert, On Translation Invariance in CNNs (2020)](https://arxiv.org/pdf/2003.07064) | 8.2 | abstract | `ee81cee24a686f27aaec66d5c49cc356a4b66e6fdab6a620ff28c0aa0f534fe7` |
| [A. Araujo, W. Norris, J. Sim, Computing Receptive Fields of Convolutional Neural Networks, Distill (2019)](https://distill.pub/2019/computing-receptive-fields/) | 8.4 | problem setup, single-path formulas, table, discussion | `9d4e3122fad321b57b21ccbe3722196b2f7c63169a157e7992f5f23dde1c1abe` |
| [W. Luo, Y. Li, R. Urtasun, R. Zemel, Understanding the Effective Receptive Field in Deep CNNs (2016)](https://arxiv.org/pdf/1701.04128) | 8.4 | abstract, pp. 3-7 passages | `c00ce41d239b1a2fe098084ae4367a4dea39149d1e75c4ad52e9e84865f8ec8b` |
| [F. Yu, V. Koltun, Multi-Scale Context Aggregation by Dilated Convolutions (2016)](https://arxiv.org/pdf/1511.07122) | 8.4 | abstract, pp. 2-3 | `acac9b267cf8b2498d53fe9a9a5afcc51b3dc1cc677ae0ae82f8ca626869a8b1` |
| [J. T. Springenberg et al., Striving for Simplicity: The All Convolutional Net (2015)](https://arxiv.org/pdf/1412.6806) | 8.5 | abstract | `c276789a536f7123debb64032c530efc3d6cf54f3ea271db1b97fcc5e9e48d52` |
| [R. Zhang, Making Convolutional Networks Shift-Invariant Again (ICML 2019)](https://arxiv.org/pdf/1904.11486) | 8.5, 8.6 | pp. 1-6 passages, ImageNet tables in the appendix | `0f4ffdbfb72dc4b09276e63c93b0cf1b1ff791500c16806e4cc940ea7ac24f56` |
| [A. Azulay, Y. Weiss, Why do deep convolutional networks generalize so poorly to small image transformations? (JMLR 2019; arXiv 2018)](https://arxiv.org/pdf/1805.12177) | 8.6 | abstract, pp. 3-8 passages | `e18e519f493d9d9dd054a35c697d95b4ecdfadea7c6552c8f2371559911bfc9e` |
| [A. Chaman, I. Dokmanic, Truly shift-invariant convolutional neural networks (CVPR 2021)](https://arxiv.org/pdf/2011.14214) | 8.6 | pp. 1-5 passages | `f4893c9fc3ce9172b99ccae7b687c5e5cf4a84327e9ff19f7c2854a4e73e104f` |
| [M. Zeiler, R. Fergus, Visualizing and Understanding Convolutional Networks (2013)](https://arxiv.org/pdf/1311.2901) | 8.6 | p. 5 passage | `f85b442009c4378aebce5f7e70a39ef5bbd5d595b36643e261c83c44534e00c0` |
| [K. Fukushima, Neocognitron, Biol. Cybernetics 36, 193-202 (1980)](https://www.rctn.org/bruno/public/papers/Fukushima1980.pdf) | 8.7 | pp. 193-194 (OCR text) | `8b84dbcc66e495bf8fb66f54dcdad18483281d1f785c028b8dc5296d45d9dc4c` |
| [A. Waibel, T. Hanazawa, G. Hinton, K. Shikano, K. Lang, Phoneme Recognition Using Time-Delay Neural Networks, IEEE Trans. ASSP 37(3), 328-339 (1989)](https://www.cs.toronto.edu/~hinton/absps/waibelTDNN.pdf) | 8.7 | p. 328, page image | `b4f9a97dac9373e8c39d24588ceac7a7a6dad0d8b00c9089e154fc655040acc4` |
| [Y. LeCun et al., Backpropagation Applied to Handwritten Zip Code Recognition, Neural Computation 1, 541-551 (1989)](http://yann.lecun.com/exdb/publis/pdf/lecun-89e.pdf) | 8.7, 8.12 | pp. 541-550, read from the page images | `378c00b2b3e2f461b79848ef88f671eefdf1dcfde28ad945d15751bccc91fff1` |
| [J. Schmidhuber, Annotated History of Modern AI and Deep Learning (arXiv 2212.11279, version of December 2025)](https://arxiv.org/pdf/2212.11279) | 8.7 | pp. 13-14 and 50; an interested account | `75cef8513b92b64a6c13eeb5b9cce3eeec109c07bc934c561eec9f614581319b` |
| [R. Geirhos et al., ImageNet-trained CNNs are biased towards texture (ICLR 2019)](https://arxiv.org/pdf/1811.12231) | 8.7 | title, abstract, p. 2 | `758c0fa11cbba89947e69e3ba4963961e1483a5013916b0b6afbe6f6ff2b56b8` |
| [J. Yosinski et al., How transferable are features in deep neural networks? (2014)](https://arxiv.org/pdf/1411.1792) | 8.8 | abstract | `f8b04d6930698325115e5154c74071aa76a74b73f035d065552108625d2576f7` |
| [B. Olshausen, D. Field, Emergence of simple-cell receptive field properties by learning a sparse code for natural images, Nature 381, 607-609 (1996)](https://www.rctn.org/bruno/papers/nature-paper.pdf) | 8.8 | pp. 607-608, page images | `5d43b5bcb28012c6fd2f67afd78a484585874ed2400fa4de0caba1a243efd17d` |
| [T. Cohen, M. Welling, Group Equivariant Convolutional Networks (ICML 2016)](https://arxiv.org/pdf/1602.07576) | 8.9 | abstract, pp. 2-8 passages | `f99aa84fcd750c5f99ce700c635a2128cd741142d3df96d9794645c9cb199570` |
| [J. Gilmer et al., Neural Message Passing for Quantum Chemistry (ICML 2017)](https://arxiv.org/pdf/1704.01212) | 8.10 | pp. 1-3 | `37dc4ad74bf3da3ee000474cc85cabfad9bc9daa47f1aced6e8b8eea71467741` |
| [M. Zaheer et al., Deep Sets (2017)](https://arxiv.org/pdf/1703.06114) | 8.10 | p. 2, Lemma 3 | `b72a01cc43b222ea9e5808e10135c55c63444546b4c9f29cbe8e9abed9f7ea70` |
| [T. Kipf, M. Welling, Semi-Supervised Classification with Graph Convolutional Networks (ICLR 2017)](https://arxiv.org/pdf/1609.02907) | 8.10 | p. 3, appendix A passages | `a654f884db04a317b0f2414a83f2ba32a9f8442d29bcf1cb5f73f7af78a98070` |
| [K. Xu, W. Hu, J. Leskovec, S. Jegelka, How Powerful are Graph Neural Networks? (ICLR 2019)](https://arxiv.org/pdf/1810.00826) | 8.11 | pp. 3-6 (proofs in the appendix not read) | `a6ebf80c2790b8bac1fa378902993eae26020cc6d0d95e3964eea42b0c66a974` |
| [C. Morris et al., Weisfeiler and Leman Go Neural (AAAI 2019)](https://arxiv.org/pdf/1810.02244) | 8.11 | pp. 2-4 | `ed5cf2c665a1e65fd2c926f7c0873cf7aec86c51492e4a1a661e0232ede07420` |
| [J.-Y. Cai, M. Fuerer, N. Immerman, An Optimal Lower Bound on the Number of Variables for Graph Identification (Combinatorica 1992)](https://people.cs.umass.edu/~immerman/pub/opt.pdf) | 8.11 | pp. 1-3 | `8ec3a622cfdfdda54ca8b2d501fb42a569b656ec7fe5404a5c4c23487e0e611f` |
| [B. Weisfeiler, A. Leman, The reduction of a graph to canonical form and the algebra which appears therein (1968), English translation by G. Ryabov](https://www.iti.zcu.cz/wl2018/pdf/wl_paper_translation.pdf) | 8.11 | abstract, pp. 1-6 passages | `4dd47b0568910d2ccb787b192a870aeeb9a2b7802dff54d92486d2f3181a55af` |
| [R. Sato, M. Yamada, H. Kashima, Random Features Strengthen Graph Neural Networks (2021)](https://arxiv.org/pdf/2002.03155) | 8.11 | pp. 1-5 passages | `6037ead2467526f7f9d9260037abd7e8c29af3ebdf4d781ae1affed24dd92fd9` |
| [A. Karpathy, Deep Neural Nets: 33 years ago and 33 years from now (blog, 14 March 2022)](https://karpathy.github.io/2022/03/14/lecun1989/) | 8.12 | complete | `d0a18e9aea69718cde4a2a0ba4d0b0182084b899e1502df0a4ffcb22889d8595` |
| [A. Karpathy, lecun1989-repro, README](https://raw.githubusercontent.com/karpathy/lecun1989-repro/master/README.md) | 8.12 | complete | `7c9db5d8fa66201e31ffac9c579179f9fa9ec054d8b652225a2aae724c793bb4` |
| [Description of the zip code data, site of The Elements of Statistical Learning](https://hastie.su.domains/ElemStatLearn/datasets/zip.info.txt) | 8.12 | complete | `927ca750c4117b61a71def180d5e4f00f1323a4b2c9cd990f576aa8def3505f1` |
| [A. Krizhevsky, I. Sutskever, G. Hinton, ImageNet Classification with Deep Convolutional Neural Networks (NIPS 2012)](https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf) | 8.13 | pp. 1-8, passages and tables | `90137160c57217953d5f61857e64ca58e85f06e1b13b4f475c918b1b582b9771` |
| [O. Russakovsky et al., ImageNet Large Scale Visual Recognition Challenge (IJCV 2015)](https://arxiv.org/pdf/1409.0575) | 8.13 | pp. 18-24, 31 passages and tables | `b8643541df1b287cdb35bc70741fa7c330c3be517e48f6b20eba7e995ddc8199` |
| [E. Alpaydin, C. Kaynak, Optical Recognition of Handwritten Digits, UCI Machine Learning Repository, doi 10.24432/C50P49](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) | background | description, optdigits-orig.names, all four bitmap files | `0d7b054fea010270e9b3f06411c654c5e59547732ad626381980baffe0a23fb0` |
| [Own calculations and trainings for this report](file:///tmp/claude-0/s/424042594201/scratchpad/dl/deep/scripts) | 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 8.11, 8.12, 8.13 | run 24 December 2026 (numpy, scipy, networkx, torch 2.16 on CPU) | not recorded |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-deep8*.test.mjs` | 54 tests: both operations on every window, shift and turn laws in whole numbers, fields measured against formulas, networks, colour refinement, quoted numbers, captions done in order, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs deep/8 --modes --quiet` | 13 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 563 settings were set and read; no error and no empty panel |
| Share links | 117 share links were made and opened in a new page; every readout and control was the same |
| Looking | All 39 modes were photographed at 1200 px in light and at 320 px in dark, and looked at by an agent |
| Full suite and smoke test | Run once after the whole wave; the result is in `docs/wave-continuation.md` |

## Defects found and repaired

Reviewers read every lesson against its sources and ran its controls. The more serious faults they found, all repaired before publication:

- 8.9 placed the needed map one place further on; it lies one place back.
- 8.9 claimed that a maximum over the four turns alone is unchanged under a turn; it must run over all positions too.
- 8.4 gave a square-root law without its conditions, beside networks where it fails.
- 8.6 said that a false wave moves one place, where it jumps 3 to 26 places.

## Limits

The textbooks were not read, or only in part, and the lessons say so. A share link of the learning view in 8.8 starts the learning again, so two of the 117 links were flagged as different while it ran; the finished state was not compared.
