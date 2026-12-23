# BIGHIST6: The Malthusian world

Eleven lessons with interactive views, written and checked by their author, then reviewed by separate read-only agents. **No independent human acceptance is claimed.** One lesson, 6.10, keeps `verify: true` because its paper was not read.

## Sources

| Source | Used for | SHA-256 of the copy used |
| --- | --- | --- |
| [Bank of England, A millennium of macroeconomic data, v3.1](https://www.bankofengland.co.uk/-/media/boe/files/statistics/research-datasets/a-millennium-of-macroeconomic-data-for-the-uk.xlsx), sheets A2 and A47 | English population, wages, cost of living (6.3, 6.6, 6.10) | `4c23dd392a498691eac92659aec283fb43f28118bd80511dc87fc595974195eb` |
| [Luterbacher et al. 2016, NOAA archive](https://www.ncei.noaa.gov/pub/data/paleo/pages2k/EuroMed2k/eujja_2krecon_nested_cps-noaa.txt) | European summers (6.9) | `ffd33d894ffef443326ef750c98722b0504fd82b1d35d1b575aa34d42154f8a8` |
| [Our World in Data, population](https://ourworldindata.org/grapher/population.csv?csvType=filtered&country=OWID_WRL) | World population from 1950 (6.4, 6.11) | `9c1049e22d0fc2341989d1e5820f46204f3421dee7a24163325d12e8c9d0f8fb` |
| [US Census Bureau, historical estimates](https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html) | World population to 1950 (6.4, 6.11) | web page, values typed into the generator |
| [Gómez & Verdú 2017, supplement, Table S4](https://www.nature.com/articles/srep43467) | 32 towns: year of arrival, reported mortality (6.5) | `122737761a180262a100f6fc24f4a78ddcc8634d6e0bd10d86c3d7827302ec19` |
| [Clark, A Farewell to Alms, author's drafts of chapters 3–7](https://faculty.econ.ucdavis.edu/faculty/gclark/Farewell%20to%20Alms/) | Most lessons | read |
| [de la Croix, Schneider & Weisdorf 2018, LSE WP 276](https://www.lse.ac.uk/asset-library/information/wp276.pdf) | Table D.1 (6.8) | read |
| [von Foerster, Mora & Amiot 1960](https://www-ee.stanford.edu/~acfs/vonFoersterArticle.pdf) | 6.11 | read |

`tests/refs/wave6-bighist-data.py` turns the downloaded files into `content/bighist/ch06.data.shared.js`. The downloads themselves are not in the repository.

**Not read:** Clark chapters 1 and 2 (the draft links return 404; chapter 2 is cited because the frozen plan names it), Phelps Brown & Hopkins 1956, Hajnal 1965, Kremer 1993 (cited for the idea-driven growth model from its published abstract), Christian, and the full text of Zhang et al. 2011 (abstract only). The revolt list is Wikipedia's, cut to Europe. Some Table S4 coordinates are visibly wrong; none of those towns is used.

## Checks

| Check | Result |
| --- | --- |
| `tests/wave6-bighist.test.mjs` | Closed forms against Runge–Kutta integration; hyperbola fits against a brute-force grid; the epidemic against a tenth-day solution; births against direct summation; trait spread against a head count; numbers quoted in the text against the data |
| `tests/wave6-bighist-chapter.test.mjs` | Every frozen identity, prerequisite and paper record matches the wave plan and syllabus |
| `scripts/check.mjs bighist/6 --modes` | 11 lessons, 0 failures, 0 formula, blank-panel or quality warnings |
| Control sweep, 320 px and 1200 px | 132 states at slider minimum, maximum and random settings: no script errors, invalid numbers or overflow. 110 shared links reopened with identical controls and readouts |
| Full test suite, in shards | 5,286 of 5,286 pass, including every earlier preservation test |
| Smoke test | 272 routes in each theme, 0 errors |
| Screenshots viewed | All lessons on wide and narrow screens, in light and dark themes, at default settings |

## Defects found and repaired

Separate reviewers recomputed the lessons and other agents tried to refute each finding: 27 raised, 27 confirmed. The ones that mattered most:

- **6.5** The one-day time step quietly raised R₀ from 1.60 to 1.66, so towns ended 67% infected while the text said 64%. It now uses fourth-order Runge–Kutta. Newly infected towns were also coloured “epidemic over”.
- **6.6** The text said both kinds of worker were worse off by the 1590s than before the plague; the labourer was level. A logarithmic axis was labelled as percentages.
- **6.3** The break from the medieval wage curve was dated to 1600; it comes about 1650.
- **6.11** The best-date button silently stopped at 1960 when the true optimum was earlier. The 1960 formula crossed the record around 1995, not 1990.
- **6.1** The scope omitted Clark's finding of no decade-by-decade link between English income and death rates.

## Limits

The epidemic, marriage-income and trait panels use rates chosen for illustration. The epidemic model scores 19 of 32 arrival years, no better than answering “1348” for every town, and the lesson says so. Climate and revolts are compared by simple correlation, which neither reproduces nor refutes the published study.
