# Correction of the credit in info 4.3 (Kraft inequality)

The reviewers of ML chapter 7 found that lessons 4.3 of Information Theory and 7.6 of Machine Learning credited the converse to different people. No lesson is added. **No independent human acceptance is claimed.**

| Place in 4.3 | Before | Now |
| --- | --- | --- |
| credit | “MIT M.S. thesis; the converse and the extension to UD codes: McMillan, 1956” | “MIT M.S. thesis: both directions for prefix codes, with an analysis Kraft credits to R. M. Redheffer”; McMillan, 1956, only for uniquely decodable codes |

Kraft’s thesis of 1949 (scan at MIT DSpace) asks on page 21 “how many different binary code groups can be formed with K binary digits” after the shorter ones have been chosen, and counts the ones that stay free. This is the converse: as long as the count is not used up, a code with the wanted lengths exists. Two agents read the pages separately. McMillan’s paper was not read; that it concerns uniquely decodable codes is known from lesson 4.4 and Cover and Thomas, section 5.5.

## Checks

| Check | Result |
| --- | --- |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `tests/wave-info4-kraft-integration.test.mjs` | pass |
