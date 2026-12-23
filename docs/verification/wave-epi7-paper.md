# Correction of epi 7.10 (Ioannidis 2005)

Found by the source research for the other lessons of epidemiology chapter 7. No lesson is added. **No independent human acceptance is claimed.**

| Place in 7.10 | Before | Now |
| --- | --- | --- |
| idea, the critics | said that critics questioned only the parameter choices and that “the model itself is not disputed” | gives Goodman and Greenland’s objections to the model itself, Ioannidis’s reply, and what Jager and Leek estimated |
| idea, replication projects | rates of 10 to 60% “in line with its warning” | the same rates, with the remark that a replication rate is not the probability that a finding is true |
| refs | empty | the letter, the reply and the preprint |

## Texts read

| Text | Part read | SHA-256 |
| --- | --- | --- |
| [Goodman and Greenland 2007, Problems in the analysis](https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.0040168), CC BY | whole letter | `280402adabe1b555d50a81ef77164a118c1f13fd4cfc71a31bbd16b0f8ead991` |
| [Ioannidis 2007, Author’s reply](https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.0040215), CC BY | whole letter | `2e3aacc201dc76738e56cc86e9bd761e1cdc319d3d53c7c3860209a9dd0808d9` |
| [Jager and Leek, preprint arXiv 1301.3718](https://arxiv.org/pdf/1301.3718) | abstract, introduction, model and main results | `8e09e168c35056d91c25f81f6f3ed6a8a7a3adacb41002beaceacc8e6c57d583` |

The detailed technical paper by Goodman and Greenland was not read.

## Checks

| Check | Result |
| --- | --- |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| the older pin tests that read this file | pass |
