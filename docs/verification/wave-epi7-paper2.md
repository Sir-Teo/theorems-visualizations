# Second correction of epi 7.10 (Ioannidis 2005)

The [first correction](wave-epi7-paper.md) of the same day overstated one sentence. A source reviewer of lesson 7.8 found it. No lesson is added. **No independent human acceptance is claimed.**

| Place in 7.10 | Before | Now |
| --- | --- | --- |
| idea, the critics | “only designs given even prior odds or better come out above ½”, as if this held for every design | the same, “in Ioannidis’s own examples”, “reach ½” |

Goodman and Greenland’s letter says: “in the offered ‘proof,’ the only study types that achieve a posterior probability of 50% or more […] are those to which a prior probability of 50% or more are assigned.” It is a remark on the examples in the paper. As a general rule it would be false: with prior odds of 1 to 5, power 80%, α = 0.05 and bias 0.1 the formula gives 53%.

## Checks

| Check | Result |
| --- | --- |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| the older pin tests that read this file | pass |
