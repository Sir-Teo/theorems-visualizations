# Corrections to three finished climate lessons

Found while the later climate chapters were being written. No lesson is added. **No independent human acceptance is claimed.**

| Lesson | Before | Now | Evidence |
| --- | --- | --- | --- |
| 2.16, Manabe and Wetherald 1967 | 2.36 K and 1.33 K for doubled CO₂ were called the values of a cloudless column, in the statement, scope, plot and readout | They are the values for **average cloudiness**. The clear-sky values are 2.92 K and 1.36 K. Our own column has no clouds, so the plot and readout now compare it with the clear-sky pair; the text gives both | Table 5, p. 250 of the [paper](https://www.gfdl.noaa.gov/bibliography/related_files/sm6701.pdf) (SHA-256 `169b6b1907b42fdc13f66018dca9a567a358aa12ea4b561f16d6c5a9ea384dfe`), read as a page image by two agents, digit by digit |
| 2.11 | Quoted the same two numbers without saying which sky | Quotes the clear-sky pair and says so | The same table |
| 7.15, Revelle and Suess 1957, idea | Pointed to 7.11 (isotopes) for the chemistry of the carbonate system; “holding some sixty times as much carbon as the atmosphere” | Points to 7.4 (carbonate chemistry); “which before industry held some sixty times”. Today the ratio is about 45 | Stocks of IPCC AR6 WGI Figure 5.12 |

## How the roster keeps its history

A step in `tests/roster-steps.shared.mjs` can now correct finished lessons. Its fixture records each changed passage and each changed field with hashes, so that every earlier state of the repository can still be rebuilt and checked byte by byte. All 8,782 lessons stay; the text of these three changes and nothing else. Fourteen older integration tests that read lessons or files directly now read them through this history; that edit is recorded in the same fixture.

## Checks

| Check | Result |
| --- | --- |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs climate/2 --modes --quiet` | 17 lessons, 0 failed, 0 warnings |
| Looking | 2.16 at 1200 px light and 320 px dark: the bars, legend and readout show the clear-sky values |
