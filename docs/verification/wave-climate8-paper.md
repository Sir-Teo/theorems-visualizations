# Correction of climate 8.13 (Hays, Imbrie and Shackleton 1976)

Found by the source review of the other lessons of climate chapter 8. No lesson is added. **No independent human acceptance is claimed.**

| Place in 8.13 | Before | Now |
| --- | --- | --- |
| statement, Milankovitch's theory | pointed to 8.5 (spectral analysis) | points to 8.3 (summer sunlight at 65° N) and 8.12 (Milankovitch's Kanon) |
| idea, sunlight by season and latitude | pointed to 8.4 (oxygen isotopes) | points to 8.3 |
| idea, power spectra | pointed to 8.12 (the Kanon) | points to 8.5 (spectral analysis) |
| statement, oxygen isotopes | “a measure of global ice volume” | “a measure of global ice volume, mixed with the temperature of the water”, with a pointer to 8.4, which takes the two apart |

The lessons it depends on stay as they were; all three are used in the text.

## Older byte pins

The full test run after the first climate correction showed six older tests that read the corrected lessons, or tests edited with them, directly from disk. Two shared readers now go through the roster's history: `resolveLaterPin` in `tests/wave6-phil-tech-pins.shared.mjs` and the loader of `tests/wave6-main-merge.test.mjs`. No expected hash was changed. The edits are recorded in the fixture of this step, so that the earlier bytes can still be rebuilt.

## Checks

| Check | Result |
| --- | --- |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| the older pin tests that read these files | pass |
