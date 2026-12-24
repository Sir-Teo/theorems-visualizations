# Open questions of the planners, 24 December 2026

Notes left by the reviewers of the [new inventories](plan-expansion-2026-12.md), before the comparison of all plans. Numbers of duplicate lessons named here may since have become links. Use the notes as a list of things to check, not as facts.

## From the comparison of all plans

- Four entries have no source yet: recm-2.6, recm-6.11, recm-11.2 and manuf-1.9. Find one before writing.
- Tested: I applied the 62 aliases, all edits, 217 added and 28 dropped deps to a copy of the site and ran node scripts/build.mjs --strict: 0 errors, 0 warnings. No planned paper shares a DOI with another item that remains. No chapter that loses an item keeps fewer than 7 of its own (clin 5 has 7; acct 1, media 4 and org 10 have 8).
- Aliases rejected because an edit makes the two lessons different and both can stay: craft-3.10, craft-11.6, exper-1.9, exper-2.8, exper-10.2, exper-10.3, exper-11.1, exper-11.2, civil-8.3, hci-9.4, hci-10.1 and clin-11.5, anat-6.4, plant-12.2, craft-5.5, acct-11.8, design-1.2, hist-9.11, educ-12.12.
- Pairs proposed in both directions: kept clin-5.2 over devo-5.9 (a clinical decision, and clin 5 already loses three), nutr-11.8 over devo-5.5, agri-10.8 over mbio-3.6 (it has dependants), exper-9.9 and 9.10 over educ-8.7 and 8.10 (the Rasch model stands just before them), and anat-11.11 over anthro-11.6 (it is Boas's own paper).
- CARE: dviz-8.9 and anthro-12.9 both point to db-12.14, so there is no chain. The proposal dviz-8.9 to anthro-12.9 is rejected.
- Edits rejected. exper-10.3: with the new exper-1.9 it would have made two hand-washing lessons, so exper-10.3 stays as planned. geom-5.8: stays the simplest case of the fold, while craft-11.6 has the general cubic. anat-6.3: stays the inverted pendulum that zool-4.3 now relies on.
- More edits rejected: nutr-6.10 and agri-11.10 would each have handed the lime chemistry to the other, so nutr-6.10 stays as planned; in the same way plant-4.7 keeps the leaky wall that biochem-11.14 gives up. Double edits of law-8.8, exper-2.6, exper-3.4, dviz-11.8, os-1.11, hci-10.5, mbio-4.3, sport-9.8 and zool-7.6 were settled for one version; mbio-6.9 is a merger.
- Added deps rejected: law-8.10 on media-12.4 (a cycle with media-12.4 on law-8.10, which stays); anat-6.3 on zool-4.3 and nutr-6.10 on agri-11.10 (each reverses a link kept here); anal-2.1 on exper-3.4 (now about drift); exper-11.8 on CARE; dviz-11.8 on manuf-11.14; sport-9.8 on acct-10.8; geom-5.8 on alg-21.44c; nutr-3.6 on cell-7.5 (reached through cell-7.6); org-10.7 on anal-7.1 (it would be a sixth dep, and is reached through anal-7.2). Deps on dropped items fell away or were moved to the owner.
- I added a few things of my own: small edits to owners so that they carry what the dropped item had (db-12.14, hci-5.1, exper-4.9, exper-9.10, nutr-11.8, nutr-12.2, hist-5.2, agri-11.12, elem-2.5), and moved the delay chart of civil-8.7, 8.8 and 8.13 from civil-8.3 to ops-6.1.
- introduces cannot be changed by this list. civil-8.5 introduces civil-8.4, which now resolves to pde-8.9; that is correct, since the 1955 paper put the model forward. Worth adding by hand: exper-9.8 on educ-8.8, devo-8.8 on plant-8.9, cell-12.2 on clin-5.10, game-4.12 on recm-9.3, econh-12.2 or its neighbours only after checking.
- Owners should also carry, when written: lit-7.3 or lit-7.11 the question of the three unities (from film-9.1); lit-5.6 the bomb under the table; lit-7.10 the Greek, Spanish, Russian, Tatar and Yiddish corpora; anal-7.2 formulas with an impossible number of hydrogens; mbio-11.14 the spleen and a defect caused by a medicine; biochem-7.2 starch and fibre in food; law-6.1 who gains a voice in each text; econh-12.10 the critics of the 1943 crop data; se-12.7 the unclear screen message.
- exper-2.8 and anthro-11.2 both leave the comparison of real census forms from several countries (India, South Africa, Canada). Only Brazil remains; one of the two writers could add a second real country.
- Checked by me: the 2014 Hawthorne review for exper-1.9 (Crossref, J. Clin. Epidemiol. 67: 267–277). Not checked by me: most figures and case facts in the new texts, above all ocean-12.9 (day numbers), archaeo-4.5 (775 and 777), dviz-11.8 (the 2002 reply was not read by the reviewer), agri-12.14, plant-12.5, anthro-9.9 and 9.10, ethics-10.3. Read the source before writing.
- Open facts that can change: geom-12.7 (sofa proof), geom-12.6 and 12.3, sport-8.9 and 9.5, planet-9.2, hydro-12.10. Unsettled citation details: page 169 or 171 for Dandelin 1822, the last page of Ball and Brown 1968, the second author of ocean-5.13, and which paper first gave limits and colimits (cat-8.12).

## GEOM

- 138 items is above the 100-130 guide; no chapter has more than 13.
- Same paper planned twice: Dehn 1901 is geom-11.7 and recm-8.5. I suggest geom owns it and recm cross-lists it. The same holds for Wallace-Bolyai-Gerwien, in geom-2.2 and recm-8.3.
- Monsky (recm-8.8) and the qibla (elem-10.12) must stay in those collections, because geom has dropped them.
- Partial overlap remains with elem 8.12, 10.4 and 10.10 (Khayyam, chords, laws of sines and cosines) and with recm 1.10 and 8.12 (sangaku, sona). dupes.mjs cannot see these other plans yet.
- Chapter numbers for Coxeter's Introduction to Geometry are still from memory; no contents list could be opened. Coxeter & Greitzer and Hartshorne topic assignments are only partly checked.
- New refs to Berggren ch. 4, Berger, Dörrie, Stephenson, Gerdes, Croft-Falconer-Guy, Brass-Moser-Pach and Chen are at book or chapter level and need page checks. These books are cited in items but not listed in collection.js.
- The comparison lists (Hilbert & Cohn-Vossen, Chen, Oxford Projective Geometry) were read through search summaries, not in full.
- Gerver's sofa: a May 2026 interview says the proof was not yet peer reviewed. The status of the Kakeya result in space was not re-checked. Look at both again before chapter 12 is written.
- Historical attributions in the pics (Zhao Shuang, Qin Jiushao, Ibn Hud, Chapple, Menaechmus and others) agree with general knowledge but were not checked against sources.
- Chapter 3 still has no Paper item.

## ELEM

- 142 items is above the planner's target of about 100 to 130, though every chapter has 9 to 14 items. First candidates to cut: 5.6 greedy unit fractions, 2.8 verse numerals, 4.12 'Vedic' arithmetic.
- Khipu are also planned in dviz-1.6, anthro-10.5 and craft-3.10, and Locke's 1912 paper also appears as craft-3.11. After merging, one owner should be chosen (I suggest elem) and the others cross-listed.
- Counting on the body also appears in anthro-9.10 and educ-6.2. Heights from shadows and the triangle laws touch geom; log axes touch dviz-3.1.
- arch-7.1 is still a planned item, so Galileo's paper introduces an unwritten lesson.
- Katz and Van Brummelen are still cited only at book level; their contents pages were not read.
- Holes were checked against chapter-level lists for Prealgebra, Intermediate Algebra 2e and Math in Society, and the Rutgers Math 436 schedule. Section-level lists for these were not read. Radical equations with false roots, polar coordinates and polynomial division are still missing.
- The date of about 820 for al-Khwārizmī is approximate, and the venue says so.
- Brahmagupta 'introduces' minus times minus only in the sense of the earliest surviving full statement.
- Ishango, Pirahã and Mundurukú, khipu, Oksapmin, inheritance shares, the qibla and 'Vedic' sums need specialist or community review when written. The 27 body points were not checked in Saxe's text.
- The Bakhshali ranges come from Wikipedia, whose text and table disagree on one 2017 folio; the plan does not use that folio.

## CAT

- 137 items is above the suggested 100-130. Cut first if needed: 12.6 (Euler characteristic of a category), then 3.11 with 3.12 (species).
- 12.1 Kan extension is credited to Kan 1958 on Riehl's word ('first examples studied in [Kan58]'); the paper does not use the name or the general definition.
- The PDFs of Eilenberg and Mac Lane 1945, Mac Lane 1950 and Ore 1944 at the AMS refused access (403), so their 'introduces' credits still rest on secondary sources.
- Grothendieck 1960 opens with the definition of representable functors, but I did not rule out an earlier use elsewhere.
- Awodey's contents and the current Cambridge Part III outline could not be fetched; Leinster's older Part III synopsis was used.
- Chapter 7 reaches into other collections in only two items; all other chapters do so in five or more.
- Balance: with the Kariera lesson gone, material from outside Europe and North America is limited to Japanese word order in 10.9; the named papers are nearly all by European or North American authors.
- Lessons 7.9, 11.10 and 12.10 still need their dated positions or cases collected when written.

## CURVES

- 148 items is above the suggested 100 to 130, though every chapter has 9 to 14. If it must shrink, cut 6.10, 7.10, 10.13 or 11.13 first.
- Newton’s Enumeratio: the Cambridge Digital Library page refused my request (403), so that link was not re-checked.
- Crossref returned nothing for two supporting refs, Barth 1996 and Bernshtein 1975. They rest on the first planner’s check.
- Gathmann’s Plane Algebraic Curves PDF could not be opened; its chapter list and a few statements come from search results and from his Algebraic Geometry notes. Maclagan–Sturmfels chapter 6 (toric) rests on a review.
- These books are still cited without being opened: Mason, Milnor, Fischer, Dolgachev, Eisenbud & Harris, Serre, EGA IV, Using Algebraic Geometry, Adams & Loustaunau, Harris & Morrison.
- Degree-8 oval arrangements: Orevkov’s note lists six undecided cases, but I did not confirm that this is still current. Re-check when writing 10.12.
- Elliptic-curve rank records change quickly; re-check when writing 9.12.
- Simon’s 1988 paper (11.13) has an empty introduces list, because his 1978 paper already used min-plus arithmetic.
- Left out on purpose: primary decomposition, Weil pairing, the theorems of Bertini and Chow, syzygies, sheaves and cohomology.

## PUZZLE

- 139 items is still above the suggested 100 to 130; easiest further cuts are 4.3, 8.2, 10.13 and 12.9
- Comparison sources were read only in part: Averbach & Chein by topics on Wikipedia, Siegel's Combinatorial Game Theory by its chapter list in search excerpts, MIT 6.890 by a partial lecture list. Beasley and Levitin contents could not be read
- De Bruijn 1972 (5.2) still has no DOI or library record; several reference lists agree on 5 (2): 133-137. Knuth 1976 has no DOI and links to an archive.org page I did not open
- On Numbers and Games: Crossref confirms only the 2000 edition; the 1976 publisher is from memory. I did not recheck the Euler Archive and J-STAGE records for E309, E530 and Sprague 1935
- Refs to Winkler (9 left), Ball & Coxeter, Golomb, Frederickson, Magical Mathematics and the Winning Ways volumes are book level and need page checks. Ball & Coxeter for Instant Insanity (7.11) and Kirkman (6.13) are from memory for the 13th edition
- Not confirmed by a source: the 1824 Gunma tablet, de la Loubere's staircase rule from Siam, 1512 for Guarini, the round-town problem in Alcuin
- Clobber, SET, Instant Insanity and Master Mind are commercial names; lessons should use their own drawings (stated only for SET)
- The other collections were still being planned: if elem drops the grains or craft drops fold-and-cut, those ideas would have no home. Dehn, Wallace-Bolyai-Gerwien and sangaku did not collide with the geom draft I searched

## EXPER

- 143 items is above the suggested 100 to 130, though every chapter has 10 to 13. If it must shrink, 5.5, 5.6, 7.11 and 8.10 are the easiest to drop
- Overlap with other new plans remains, and dupes.mjs cannot see it because those plans are not in this site: Clever Hans (1.7 and zool 7.6), Tuskegee (11.2 and ethics 10.3), equipoise (11.4 and ethics 10.4), Rasch (9.8 and educ 8.8), validity of a use (9.4 and educ 8.1), calibration and uncertainty budgets (3.4, 3.6 and anal 2.1, 2.6), Hawthorne (1.9 and acct 10.2), census categories (2.8 and anthro 11.2), interviews (10.2 and anthro 2.4, hist 6.2). These need links or cross-listings once all the plans are merged
- The topics removed here depend on acct, educ, db, hci and anthro keeping their items. Other reviewers are editing those plans now, so check this at the merge
- Groves et al., Bhattacherjee and Jhangiani chapter numbers still come from catalogue records and general knowledge, not from the books
- Not looked up in a library record: Ibn al-Haytham's lamp test, Gay & Cole's length tasks, Darwin's 1867 queries, Laplace's date, Kinnebrook's 0.8 seconds, the published African, Asian and US views on the HIV trials, the CDC and Belmont documents. Fisher 1926 pages (33: 503-513) are also not confirmed, since DataCite gives no volume or pages, nor is Peirce & Jastrow's volume and page range
- Licences of the Afrobarometer, World Values Survey, Holzinger-Swineford and UN index data were not checked
- 4.13 uses the published call-back rates of a study on names and race in the USA; the lesson should copy them from the paper and keep to its wording. An Indian study on caste would balance it, but I could not confirm its citation
- Reading contents pages of Trochim's Knowledge Base worked only in part (two of its section pages returned 404)

## DVIZ

- 138 items is above the suggested 100 to 130, but every chapter has 10 to 13.
- Chapter 1 has less non-European material now that khipu and stick charts live in anthro, craft and ocean. Link them to dviz-1.1 with 'see' once those collections are in place; if they are cut there, bring them back here.
- Experimental findings were matched to citations, but the full papers were not read. This matters most for the five bar arrangements (2.5), Lundgard's rankings (12.6), Purchase (9.3) and Robertson (7.11).
- The Oresme date and content rest on general knowledge. Clagett's book was confirmed only through reviews at Crossref.
- Friendly & Wainer and Tufte are still cited at book or chapter level without seeing their contents.
- The publisher in the Playfair 1786 record was not confirmed; author and title match the BnF record.
- Licences still to check: the transcribed Du Bois tables and access to the Library of Congress images.
- 2.12 (Mackinlay) has an empty introduces list, because Bertin and Cleveland already had parts of the idea.

## OS

- 144 items is above the suggested 100 to 130, though every chapter has 10 to 14. Easiest further cuts: 1.8, 1.11, 4.8, 5.12.
- WEIZAC's 40-bit word rests on a single source. Setun's 18-trit word and details of the Baby were not rechecked because Wikipedia throttled requests.
- Refs to Patterson & Hennessy, Hennessy & Patterson, CS:APP and the xv6 book are at chapter level and were not checked against the books; xv6 numbering changes between editions.
- GitHub was not accessible, so the licence of the Rupp processor data and the RISC-V manual sources still need checking before writing 1.9 and 3.3. The Backblaze data terms were not opened either.
- The Pentium table, seL4 proof scope, Pathfinder task names and CTSS queue rule come from general knowledge or the first pass; confirm them against the papers when writing the lessons.
- The duplicate check found 0 pairs against the existing collections. Overlap with the other new plans was only checked by keyword search of item names in net, db, se, inorg, manuf and cell; se-8.10 and se-11.11 were the closest and are now separated. 11.7 (disk failures) and manuf-11.2 (bathtub curve) remain neighbours.

## NET

- 145 items is above the suggested 100-130, though every chapter has 10 to 14. First candidates to cut: 2.11, 5.9, 7.8, 9.7
- Tanenbaum et al. 6e was checked only as a contents list, so it is cited by chapter
- Bonaventure's site did not answer in this session, so its section titles rest on the first planner's check
- Abramson 1970 still gives only its first page (281), as Crossref does
- Chapter 4 still has no Paper item; Karol et al. 1987 is cited in refs only
- 11.10 includes a government shutdown: write it from published measurements, with neutral wording
- 10.10 (community networks): check village and member counts against the communities' own publications before writing
- Licences for the RouteViews, WhoTracks.Me, ITU and HTTP Archive samples must be checked when the lessons are written
- Several other new collections (os, media, intl, law) may also cover VPNs, network neutrality or shutdowns; compare them once all plans are merged. The duplicate check covered only collections present in this site

## DB

- 141 items is above the suggested 100 to 130, but every chapter has 10 to 14.
- Chapters 4, 6 and 7 reach into other collections only a little; chapter 4 has no cross-collection dependency, and none looked honest.
- Chapter numbers cited for Ramakrishnan & Gehrke and for Kleppmann were judged from memory of the printed editions, not a fetched contents page.
- Licences of MusicBrainz, GBIF, NCBI taxonomy, air-route and GTFS extracts were not opened; the header says to check them or invent the data.
- The Crossref record for Gray et al. 1975 (granularity of locks) has no authors, so the authors come from general knowledge. It is a ref, not a Paper item.
- Details of the papers' experiments (Selinger's default selectivities, the MapReduce backup tasks, the Provenance Semirings table) were checked only against general knowledge; confirm them when writing the lessons.
- Overlap remains with os (deadlock conditions, journaling, page replacement), exper 11.9 (k-anonymity) and archaeo 12.5 (CARE); the angles differ, but cross-links should be added once those collections are merged.

## SOFTENG

- 143 items is above the suggested 100 to 130. If trimming is wanted, my candidates are 6.10, 8.11, 2.10 and 10.12
- Duplicate with a sibling collection: hci-5.12 is the same Therac-25 paper as se-12.7. I suggest that se owns it and hci uses an alias; I could not edit hci
- Near neighbours to coordinate by 'see' links: 9.12 with acct-7.8 (Goodhart's law) and educ-8.12; 11.6 with net-8.1 and net-3.6; 11.5 with clin-10.4 and cheme-10.5 (alarm fatigue); 12.4 with clin-10.5; 9.8 with manuf-9.7 (kanban); 11.8 with manuf-11.8; 11.10 with net-12.1; 1.12 with os-1.5
- Still to be read at source before the lessons are written: the SEC order on Knight Capital (HTTP 403), the Robodebt report, and Prechelt's report on the Grant/Sackman ratio (site unreachable)
- Not checked against full texts: Miller's crash share (7.3), the 27 versions and million tests in Knight and Leveson (11.8), the five systems in Inozemtseva and Holmes (6.7), and the 198 failures in Yuan et al. (12.5)
- Open data were not downloaded: the GitHub Innovation Graph, the Decan et al. package data, the Champion and Hill Debian data, and Debian ballots. Formats and licences need checking. The PURE requirements set is listed on Zenodo as CC BY 4.0
- 9.13 (AI assistants) rests on two studies from 2023 and 2025 and will date quickly. Check for newer trials when writing

## HCI

- 140 items is above the suggested size of about 130; the easiest cuts are 2.9, 4.5, 4.9 and 8.9
- Chapters 8 and 10 are at the limit of 14 items
- The MIT lecture numbers were checked against lecture titles only, not against the slides
- Norman and MacKenzie are cited from knowledge of the printed books; the Norman chapter numbers were not checked against a contents page
- The end page of Sketchpad (346) and the volume and pages of Bush 1945 still rest on secondary sources
- BIS IS 13194 for the InScript layout was not checked against a library record
- The open letter on the signing gloves is a PDF on a University of Washington faculty page that I found by search but did not read in full; the lesson writer should read it and the 2019 review, and Deaf readers should ideally check the lesson
- Virtual reality is shown on a flat screen, so 6.11 can only suggest nausea and presence
- Possible overlap to settle at integration: exper (9.1, 9.4, 9.5), ethics and law (12.6, 12.8), os (4.3)

## NUCL

- 146 entries (145 lessons and one cross-listing) is long, though every chapter stays within 9 to 14. First candidates to cut: 8.4, 9.11 and 6.9.
- The Basdevant chapter numbers still come from a bookseller's list; the Springer page returned an error.
- Povh et al. and Martin and Shaw were not compared in full: only a partial Povh chapter list was found, and Martin's was not opened.
- The hierarchy problem was left out on purpose, although Tong covers it. Lamb shift, pp chain and solar neutrinos stay with their owner collections.
- 7.3: the ratio of pions to antiprotons (tens of thousands to one) agrees with a secondary source giving about 40,000 other particles per antiproton. Check it against the paper when the lesson is written.
- The second reference in 11.10 (T2K and NOvA, Nature 646, 818) and the one in 12.13 (PRL 135, 121002) were seen in search results, not checked on Crossref.
- Still to re-check when written: muon g-2 theory, neutrino mass ordering, neutron lifetime, W mass average, and the published exclusion figures for DAMA (sources give 4.7 and 3.6 sigma).
- Event data in 7.3, 9.9 and 12.6 must be simulated and labelled as such; the pics of 9.9 and 12.6 say so, that of 7.3 does not yet.

## PLASMA

- 144 items is above the suggested 100 to 130, though every chapter has 10 to 13. The easiest further cuts are 5.12 Malmberg–Wharton and 10.11 Breeding tritium. I kept tritium because the nucl plan has no fusion lesson.
- Landau 1946: J. Phys. (USSR) 10: 25 is still not confirmed in a library record. The DOI is for the 1965 Collected Papers reprint.
- The publisher page for Chen did not answer, so its chapter-level refs rest on the planner's search summary and my knowledge of the book. Kivelson & Russell and Lieberman & Lichtenberg are still cited at book level.
- The planet plan showed no matching lessons when I looked (it may not have been written yet), so overlap on magnetosphere and aurora should be checked later. The anal plan has an inductively coupled plasma lesson, which does not duplicate 6.11.
- Reuse terms for the ITPA database and for the Tirunelveli, Alibag, Huancayo and Addis Ababa magnetometer data were not checked. Those pics allow invented data as a fallback.
- The Hertha Ayrton detail in 6.2 comes from general knowledge. The one DOI I tried was a guess and does not exist, so confirm a source when the lesson is written.

## BIOPH

- 139 items, above the suggested 100 to 130; every chapter is within 9 to 14 and I found nothing trivial enough to cut
- Chapter refs were judged from chapter titles; the books were not read. Handbook of Single-Molecule Biophysics titles came back for 17 of 21 chapters; chapter 17 (cited in 10.3) did not load
- Numbers in the pics were checked only against general knowledge and simple estimates, not against the papers
- Nelson's contents page could not be fetched, so it is still not cited
- The Pockels letter is registered at Crossref under Rayleigh; the syllabus names Agnes Pockels as author
- Elastic flagella (sperm number), taught in Goldstein's course, is left out and noted as a first addition
- Overlap with collections planned in parallel (cell, biochem, mbio, anal, cheme) could not be checked: dupes.mjs sees only the collections in this site, so virus shells, DNA melting, FRAP, light scattering and lipid rafts should be compared after merging

## ORG

- 151 items is above the 100 to 130 in the planner's brief; every chapter has 9 to 14.
- 10.6 and 10.8 were removed on the assumption that anal keeps its 11.4 and 11.5. If anal drops them, restore both here.
- Close pairs to compare when merging: org 10.1, 10.2, 10.6, 10.7 with anal chapters 7, 9 and 11; org 12.5 and 12.6 with craft 6.3 and 9.9; org 9.6 with nutr 7.5; org 8.2 with biochem 7.1.
- Olefin metathesis and crown ethers are left to inorg (9.5, 7.3, 7.4).
- Chapters 5, 8 and 9 are full at 14 items. Malonic ester chemistry with decarboxylation, umpolung and atropisomers are the next topics missing.
- The IUPAC Gold Book was not consulted; the planner got a 403 and I did not retry.
- Section-level places in the textbooks were not checked, only chapter titles.
- Reuse terms for nmrshiftdb2 extracts and for the smell ratings still need checking. So do the historical details in 12.7, 12.8 and 12.10 when lessons are written.
- Measured ring-closure rates for 5.14 must be sourced when the lesson is written.

## INORG

- 140 items is above the suggested 100 to 130; every chapter has 9 to 14.
- Compared with two contents lists read in full (University of Delhi B.Sc. Hons Chemistry; Complutense Madrid Inorganic Chemistry II). Housecroft and Sharpe was seen only as some chapter titles in search summaries.
- Bartlett 1962: author, title and page 218 rest on reference works, because Crossref holds only the whole issue.
- Greenwood and Earnshaw and Weller refs are chapter-level. Some chapter numbers came from bookseller or library lists and the rest (Greenwood and Earnshaw 9, 12, 24, 25) from general knowledge; neither book was opened. The refs of 9.11 and 9.12 to Haas ch. 14 are weak.
- Some facts come from general knowledge and must be checked when the lessons are written: silver iodide's conductivity jump, P450 radical clocks, the energy stored by Ru(bpy)3 2+, the failed search for elements 95 and 96, platinum in the Bushveld.
- Sources differ on dates in the vanadium story (Collet-Descotils 1805 or 1806, Wohler's confirmation), so the picture gives only 1801.
- Remaining overlap: nitrogenase (biochem-12.5) and mercury (cheme-12.5, anal-12.2). The angles differ, and cross-links can be added once those plans are fixed.
- If Biochemistry wants the Kok 1970 paper, its checked citation is Photochemistry and Photobiology 11 (6): 457-475, doi 10.1111/j.1751-1097.1970.tb06017.x.
- Mexico and South Africa now appear, but the people named are still mostly European, North American and Japanese.

## ANAL

- 138 items is above the suggested 100 to 130; first candidates to cut are 12.5 (cheap air sensors), 3.13 (Karl Fischer paper) and 6.2 (Kovats index)
- Refs are chapter-level and mostly rest on chapter titles; the Skoog instrumental edition is still unstated, and 1.3 (fire assay, Harris ch. 27) is a loose fit
- Papers were checked as records, not read in full; compare the experiment pics (3.12, 4.10, 6.9, 10.9, 11.10) with the texts when writing
- Not looked up, from general knowledge: Jeener's 1971 lecture, Landsberg and Mandelstam in Moscow, the iodide-cerium test in iodine surveys, the claim that chemical shifts between compounds predate 1951, and the arsenic mass shift
- The direct link to the Bangladesh CSV was not opened; terms of use for BGS, Flint, HITRAN, MassBank and others must be read before data are copied; RRUFF was not reachable by the planner
- Possible overlap with other new collections could not be checked: immunoassay (mbio, biochem), structure puzzle (org), method validation and control charts (manuf, exper), neutron activation (nucl)

## OCEAN

- 136 items is above the planner's 100-130 target, though every chapter has 10 to 14.
- 5.13 Snodgrass et al. 1966: G. W. Groves is missing from the Crossref author list; kept from the planner's memory of the printed paper. Check the title page.
- 4.11 Swallow & Worthington 1961: Crossref gives pages 1-IN3; 1–19 is still unconfirmed.
- The Qiantang tide table of 1056 is confirmed only through Wikipedia.
- 7.8 credits Martin & Fitzwater with the iron idea. From memory, Gran and Hart suggested it in the 1930s, so the lesson should say 'first clean evidence'.
- The contents of Talley, Miller & Wheeler, Lewis, Tibbetts, Mulder and the Encyclopedia were not opened, so those refs name topics or volumes only. The Segar chapter refs were not checked.
- Not every number in the pics was checked one by one, for example the bore speeds and Joly's 1899 estimate. The named open data sets were not opened; authors should check access and licence.
- New items in sibling collections overlap in theme and could be linked later: mbio 3.9, 6.5 and 7.4, zool 8.11, hist 10.4 and 10.11, dviz 8.11, intl 12.8. They were not cited because they are not yet in content/.
- Marshallese, Carolinian, Hawaiian, Yolngu and Inuit items rest on published accounts; ideally ask the holders before release.

## HYDRO

- 146 items is above the suggested 100 to 130, but every chapter has 11 to 13. If it must shrink, cut 9.6, 11.12 or 1.11 first.
- Chapter numbers for Chow et al. are from memory: no readable contents list was found. The Freeze & Cherry number (ch. 9) is also from memory, and one bookseller listing gives ch. 8. Dingman and Boisson de Chazournes are cited by book only.
- Loucks & van Beek chapter numbers come from the order of titles in a library record.
- The new comparison used the chapter list of Davie & Quinn and the topic list of UT Austin CE 374K. Search results for Freeze & Cherry were partial, and the soil courses tried could not be opened, so soils were compared with the full Weil & Brady contents.
- The Milne 1936 article was confirmed as a Crossref record only; its text was not read.
- 12.10 Indus is live politics: status as of the award of 31 August 2026, which India rejects. Recheck when the lesson is written, and have both countries' positions read by someone who knows them.
- Wolf 1998 is no longer in this plan; the intl collection could take it.
- Data sets named in the pics (GNIP, WoSIS, the BGS/DPHE arsenic survey, Broadbalk, the Roda gauge, GRACE, ISRIC monolith pictures) were not opened; confirm access and licence first.
- Lessons on Indigenous and community rules (3.11, 4.11, 12.2, 12.3, 12.5, 12.6) need review by people of those communities.
- Near neighbours in other new collections, to be linked once those exist: plant 3.1 with 5.1, agri 2.7 with 11.8, agri 3.10 with 4.13, civil 10.4 with 11.7, intl 12.10 with 12.10.

## PLANET

- 144 items is above the suggested 100 to 130, though every chapter has 9 to 14. The easiest cuts are 10.14, 9.7, 3.4 and 5.6.
- Numbers and mission results in the pictures (such as the spin barrier, DART, 2024 YR4, Chang'e-6, the argon loss of Mars and Webb results) come from general knowledge and must be checked when the lessons are written.
- Files and licences of the open data sets were not checked.
- OpenStax and Melosh references are at section or chapter level. The Planetary Sciences and Melosh references were checked against the contents lists, not the text. OpenStax section titles were not re-read.
- 3.11: the Greenland National Museum report on the Cape York irons was found in a search but not read. Community sources are needed before writing.
- Some 'introduces' links are generous: Chao 1960 for 4.4, Wood 1970 for 8.1, and Hartmann & Davis 1975 for bighist-2.5, an idea that Cameron and Ward also proposed in 1976.
- The sulphuric acid clouds of Venus, Martian dust storms and gullies, and magnetosphere physics (aurora, radiation belts) have no item here. The last should be covered by the plasma collection, which I did not check.
- Links to the other new collections (plasma, law, anthro and so on) could not be made, because their ids do not exist in this site yet.

## CELL

- 141 items is above the suggested figure of about 130; every chapter has 10 to 14
- Holes were checked against the chapter lists of Lodish 9e and Cooper 8e as printed by a third-party study site; the publishers' pages and NCBI Bookshelf could not be read
- Overlaps remain with drafts of other new collections. Fire 1998 and Crick 1961 are also in devo, Knudson 1971 in devo and clin, necessity and sufficiency in devo 3.7, risk against age in clin 5.4, and sodium–glucose transport and oral rehydration in nutr 3.6. I kept them here as the natural home; the other plans should drop or cross-list theirs
- The items on cell sorting, pathway ordering and mitochondrial inheritance now rest on devo keeping its versions
- All 28 papers match Crossref by DOI or search, with two limits: the end page of Sagan 1967 is printed there as 225-IN6, and the part V subtitle of Rodbell 1971 is not shown
- Facts in the pics were checked from general knowledge, not in the original papers; the paper data (Knudson's 48 cases, Ahlquist's orderings, the Banerji table) must be read when lessons are written
- The open data sets named in the pics were not opened, so access and licences still need checking
- Alberts references rest on its chapter list only

## BIOCHEM

- 142 items is above the requested 100 to 130, but every chapter has 10 to 14.
- The contents of Berg/Stryer, Fersht, Nicholls & Ferguson and Blankenship were still not read; these books are cited by topic only. The Voet, Lehninger and Jakubowski & Flatt checks used chapter lists, not section lists.
- Not checked against a source in this pass: MacMunn's report in the 1880s, the 1961-62 date for Anfinsen's idea, and most numbers in the pics. Lesson authors should confirm them.
- Whether an uncoupling protein also warms skunk cabbage is unsettled; the lesson for 10.12 should say so.
- The inorg plan left the oxygen flash pattern to biochem, so 11.6 stays. The Kok 1970 paper is only a reference there, not a Paper item, because chapter 11 already has 14 items.
- Some overlap with sister plans remains: 12.3 with nutr 5.4, 12.4 with cell 8.6, 11.14 with plant 4.7 and 10.1 with mbio 3.2. The angles differ, but the plans cannot cite each other yet.
- Overlap was checked by reading item names, and a few pics, in the bioph, cell, org, plant, nutr, anal and inorg plans; mbio was seen only in part, and devo and clin hardly at all. dupes.mjs does not compare plans held in the sister sites.

## MICRO

- 142 items is above the suggested 100-130; every chapter stays within 9-14. First candidates to cut: 1.9, 5.9, 7.11, 9.4, 10.2.
- Full contents of Kuby Immunology and Slonczewski's Microbiology, and the 2024 ASM guidelines, could not be read. The Lumen/SUNY list has the same chapters as OpenStax, so it does not count as an independent source.
- The first printings of Koch 1882 (1.7) and Burnet 1957 (10.4) are still not confirmed in a library record.
- What the 1954 polio placebo contained is disputed between sources; check the 1957 final report when the lesson is written.
- From general knowledge, to check at writing time: the four old texts in 1.2, the Boston 1721 counts, the Danish and Dutch farm data, the lymphocyte frequency in 10.7, and the order of Chagas's finds in 1.10, where credit was later disputed.
- Mucosal immunity (Janeway ch. 12) has no item of its own and is only touched in 10.9. Protists appear only through Chagas and the fungus item, because they are outside the stated scope.
- Possible overlaps with collections planned in parallel, which the dupes check cannot see: 1.9 and 12.3 with hist, 10.2 with biochem, 6.7 with cell, 7.9 and 11.9 with clin.
- 7.13, 12.3 and 1.10 need care with sources and with how people are shown; 7.13 and 12.3 would gain from readers in the communities concerned.

## DEVO

- 140 items is above the range of about 100 to 130 that the planner mentioned, though every chapter keeps to 9 to 14. If a cut is needed, take 7.12, 9.8, 11.6 or 4.9 first.
- I removed Lewontin 1972, Knudson 1971, Fire 1998, Steinberg 1963 and lactase because cell, clin, anthro and nutr plan them. If those reviewers also remove them, someone must put them back.
- Knudson 1971 stands in both cell-12.12 and clin-5.8; one of them should be a cross-listing.
- Links to those new collections (for example 6.5 to cell-6.4, 9.4 to nutr-11.2, 11.9 to plant-12.5, 12.7 to anthro-11.4) cannot be entered until they exist in the shared site.
- Chapter references to Introduction to Genetic Analysis rest on partial publisher contents. The Oxford Handbook of the History of Eugenics is cited only as a whole book.
- Several works cited in refs were taken from general knowledge and not opened, for example Illmensee and Mahowald 1974, Coen and Meyerowitz 1991, Twitty and Schwind 1931, Richardson et al. 1997 and Joravsky 1970.
- Numbers in the pics, such as Gurdon's 726 nuclei, the Kong slope and Yamanaka's 24 genes, should be checked against the papers when lessons are written.
- 12.1: check that the Roquette-Pinto text is in the public domain in the country of publication before quoting it.
- 11.13 on ectopic eyes stays at the level of ideas, and the thalidomide item (10.7) and the prenatal testing item (12.9) need review by readers with disabilities.

## PLANT

- 134 items is still slightly above the suggested 100 to 130; the first to cut would be 11.3 or 2.9.
- scripts/dupes.mjs does not see the other new collections. Overlaps to link once ids are fixed: 12.2 and 12.3 with anthro-9.5, 4.5 with biochem-11.12, 4.7 with biochem-11.13, 8.9 with devo-8.5, 8.1 with agri-2.1, and 3.1 with hydro-5.1. Chapter 12 should also link to agri-5.1.
- Went 1928 rests on the planner's record at natuurtijdschriften.nl.
- Of the works named only in refs, Wright 2004 and Choat 2012 were seen only through commentary records in Crossref, and Darwin 1862 only through later editions. Ehrlich & Raven was matched on its authors, but its volume and pages were not displayed.
- Taiz chapter numbers were checked against the chapter list only, not at section level. Placing the tropisms in ch. 18 of the 6th edition is from memory.
- Balick & Cox is still cited at book level, because no contents list was seen.
- Sources disagree on the hoodia royalty and milestone percentages (6% and 8% are swapped), so the lesson must use the original agreement.
- Some choices in pics are from general knowledge and need numbers when lessons are written: the species in 8.1, the respiration shares in 4.12 and the electron costs in 5.12. Some data sets must be invented and labelled as invented.

## ZOOL

- 139 items is above the suggested 100 to 130, but every chapter has 10 to 13. First candidates to cut: 12.6, 4.12 and 11.3.
- Crossref still gives a wrong year, volume and pages for Perdeck 1958. The citation in the plan rests on a listing in a search result; I did not see the paper.
- The later doubt about Perdeck's young starlings (a 2020 re-analysis) has no ref in 6.8, because no DOI record for the article itself was found.
- The page range of Trut 1999 (160-169) is not in Crossref beyond the first page.
- New contents lists used: Dugatkin 5th ed. was read on the publisher's page. Schmidt-Nielsen and Biewener & Patek came only from search summaries of catalogue and bookseller records, so no chapter numbers from them are cited.
- Vogel is still cited only at book level, and the Davies chapter numbers still rest on booksellers' listings.
- Details in the pics were checked against titles, bibliographic records and general knowledge, not by re-reading the papers. Lesson authors should check the numbers, above all in 7.12, 10.12, 11.11 and 12.5.
- Primary texts for 1.2 (Aristotle, al-Jahiz, Li Shizhen, the Kalam) are still to be located by the lesson author.
- Availability of underlying data was not checked paper by paper. Where it is missing, the lesson must use invented data and say so; only 7.13 and 10.12 say this in the pic.
- Possible overlap with collections being planned at the same time: 2.3, 2.7 and 4.6 with bioph; 6.1 with devo; 11.10 with plant and agri; 12.8 and 12.10 with ethics and agri.

## AGRI

- 143 items is above the original target of about 100 to 130, though every chapter has 9 to 14. If a cut is needed, start with 3.11, 6.9, 8.7, 10.11 and 11.13
- Overlaps were checked against the sibling syllabi as they stood during this run. They are cited only in a header comment, because their numbers may still change
- Sources still disagree on the volume of Faustmann 1849 (15 or 25), so only month and pages are given. Volume and pages of the Japanese original of Ikeda 1909 could not be confirmed; its 2002 English translation is confirmed
- Sparre & Venema and Van Alfen are still cited without chapter numbers, because I could not open their contents. Fellows is cited by chapter title, because the publisher's list is numbered inconsistently
- The Gliessman contents came from a scan of an older 24-chapter edition; it was used for comparison only and is not in the refs
- Most figures in the pics were not checked against the papers' full texts: the 5 to 34 per cent organic gap, 51 societies in Katz, the 1.4 g/MJ slope, the Akwapim findings. The broiler weights were confirmed by a web search
- No open data set was looked for or confirmed for the lactation, soil-test or foot-and-mouth lessons; their pics mostly ask for invented data, which must be labelled as such
- Lessons on Hanunóo, Haudenosaunee, Hawaiian, Fijian and Khoi and San practice still need community-authored sources when they are written

## NUTR

- 145 items is well above the 100 to 130 first asked for. If cuts are needed, I would start with 2.8 predicting resting energy use, 9.5 dietary pattern scores and 3.8 secretin.
- 8.9 (GLP-1): no chapter title in the listed references covers these medicines, so the ref to IHN ch. 6 is only the nearest one.
- Not checked against a source in this pass: soaking days for konzo (6.12), the Hertfordshire and Danish adoption details, Intersalt's four low-salt groups, the rat figures in 4.14, the 1941–42 Dean numbers, Peters's pigeon work, and which raw foods Fediuk measured (6.3; no abstract was available).
- The Akron goitre counts (7.9) and Hopkins's day 18 swap (6.7) come from general knowledge. Lesson authors should read them off the papers.
- The 2025 EAT-Lancet revision (12.13) is from memory; my PubMed search did not return its record.
- IHN refs rest on a bookseller's contents list, and UH and OpenStax refs on chapter titles only.
- Magnesium, phosphorus, copper, riboflavin deficiency and vitamin K have no items of their own, although most courses give each a short slot.
- Possible overlap with collections planned at the same time: PKU screening (11.8), coeliac disease (11.9) and GLP-1 (8.9) with clin; coenzymes (6.13) and ketones (5.4) with biochem; Bengal 1943 (12.4) with econh; lactase persistence (11.7) with anthro.
- Sensitive items that need careful writing: 5.6 hospital fasting, 6.9 prison volunteers, 9.8 trials in state mental hospitals, 10.12 Warsaw ghetto doctors, 11.11 Akimel O'odham, 12.8 Vipeholm patients, and 8.9, which must not read as advice.

## CLIN

- 141 items is above the 100 to 130 target, but every chapter has 10 to 14 items.
- I did not recheck the three landmark works without a DOI (Laennec, Wilson & Jungner, Barthel) or the Greenhill translation; they rest on the planner's library records.
- The GMC content map and the contents of McPhee's Pathophysiology of Disease could not be opened, so they were not used for comparison.
- Article refs were checked at record level at best; Singer 2016 and Breivik 2008 rest on search results. All must be read before lessons are written.
- Robbins and McGee refs remain at topic level, and Hunink chapter refs rest on the chapter list only.
- Licences of PTB-XL, SUPPORT2, NHANES and DDXPlus still need checking.
- Possible overlaps to settle once ids exist: 5.10 Nowell and 5.7 with cell-12.2 and cell-12.10; 5.4 with mbio-11.9; 5.8 with bioph and mbio (amyloid, prions); 6.14 with nutr (oral rehydration); 10.5 with the Edmondson paper in acct; 11.4 and 11.5 with hci-10.1.
- clin gave up Pauling and Knudson because biochem, cell and devo hold them. Those collections are being edited at the same time, so confirm that one copy of each survives.
- 12.5 to 12.7 (psychosis, addiction, suicide) should be read by a clinician and by people with lived experience.

## ANAT

- 145 items across 12 chapters fits 9 to 14 per chapter but is above the 100 to 130 the planner named as the target. If fewer are wanted, cut first: 8.2, 9.9, 10.1, 6.12.
- Wang Qingren: Shoja et al. was read only as an abstract, and which of his organ diagrams improved on the older books is still unchecked. A translation or scholarly study is needed before writing.
- Augusta bones (12.7): the number of people differs between sources. Take it only from the excavation report.
- Vesalius's wording on the pores in 1543 and 1555 is partly from memory. Check it against Nutton or the text.
- Winter and Persaud et al. are cited without chapter numbers because their contents pages could not be opened. Chapter 12 therefore cites Persaud as a whole book.
- The new pictures state facts from general knowledge that were not looked up: three narrow places in the ureter, one quarter of the body draining to the right lymph duct, and thin or missing links in the arterial ring in many healthy people.
- Terms of use for OrthoLoad, NCD-RisC and ANSUR II must be read before any data are copied.
- Overlap with sister plans was checked by lesson name only. zool-3.4, 4.2 and 4.3 (leg bones, gait diagrams, pendulum walking) come close to 2.3, 6.1 and 6.3, and design-4.1 (saccades), econh-2.4 (heights) and archaeo-8.1 (consent and the dead) touch 8.11, 11.4 and 12.8. They should link to each other once ids exist; none can be cited from this site yet.
- Some lessons on hands, larynx and sign languages still cite Gray's or OpenStax only by region or chapter.

## CIVIL

- 141 items is still above the 100 to 130 the planner aimed for. The easiest cuts are 4.4, 5.3 and 4.11.
- Lighthill & Whitham 1955: Crossref has the DOI, but the full record could not be read back in this pass, so the volume and pages rest on the first plan's check.
- Mohring 1972, the author and pages of Cornell 1969, and the volume and pages of Coulomb's 1776 printing are still not confirmed in a primary record. The Coulomb DOI is that of the 2023 reissue.
- Newell & Potts 1964, the World Bank, NTSB, NBS and ILO reports, Shoup, Sánchez de Madariaga and the Needham volume are cited from general knowledge. Check them when the lessons are written.
- Some lessons still need real data found or marked as invented: the Koror sag record, the Vajont record, the Rana Plaza reports, city faecal-waste diagrams and climate series for Khartoum, Quito and Yakutsk.
- Near neighbours to compare when writing: 7.4 with archaeo 10.2 (least-cost paths), 9.5 with the clock-face timetable in ops, 10.8 and 10.10 with hydro 10.8 and cheme 9.9, and 2.10 with 6.11 (both on radar).

## CHEME

- Whitman 1923: Crossref confirms only the 1962 reprint. The first printing (Chem. Metall. Eng. 29: 146-148) comes from memory.
- Priority notes in the header (MacMullin & Weber 1935, Damköhler 1937, Zeldovich 1939, Liljenroth 1918) were not checked against a record. Thiele 1939 keeps 'introduces' for the modulus named after him.
- When the collections are merged, civil-10.9 (Ardern & Lockett) could list cheme-9.9 under 'introduces'. If the civil reviewer drops that paper, it should come back here.
- 143 items is above the suggested 100-130, though every chapter has 10 to 13. If it must shrink, 10.11 or 3.11 are the easiest to drop.
- The dupes tool compares only with the 85 existing collections. I compared the new ones by keyword in item names, so subtler overlaps with manuf (fault trees), clin (alarm fatigue) or agri (ammonia) may remain.
- Section numbers inside Perry and the inherent-safety section of Crowl & Louvar ch. 1 were not checked, since only chapter lists were available. A McCabe & Smith contents list could not be opened.
- Lesson authors must open the CSB, HSE, Flixborough, Bhopal and Minamata sources themselves. Reuse terms for the Prairie Grass data files were not checked.

## MANUF

- 153 items is above the suggested 100 to 130, though every chapter has 10 to 14. Easiest to trim: 6.9, 8.10, 9.13, 5.11.
- Groover chapter numbers follow the 4th edition only; other editions differ. Kalpakjian & Schmid numbers follow the 7th SI edition.
- Chapter titles were read, not the chapters themselves, so section-level fit is unchecked. The Hopp & Spearman, SI Brochure and e-Handbook section numbers are also unchecked.
- From memory, not looked up: the 35 microgram figure in 2.6, the name Henry Noll in 9.3, the clothing-label detail in 9.11 and the 2021 start of France's repairability index in 12.12. Writers should confirm them.
- 1.9, 4.11, 9.10 and 9.14 have no handbook reference.
- Crossref dates Taylor's volume 28 to 1906; the plan keeps 1907. Crossref also spells VerSnyder's middle initial I; the plan uses L, as his SAE paper record has it.
- Close neighbours in plans being written at the same time, not linked because their ids do not exist yet: anal 2.7 (traceability), craft 1.1 and 10.5 to 10.7, se 12.9 (Mars Climate Orbiter beside the Gimli Glider), ops 10.11 and civil 1.9 (repair).
- Left out: gears, composite lay-up, atomic layer deposition, spare-parts stock, warranty, derating and human-error rates. Latin America and the Middle East have almost no presence.

## ACCT

- 133 items is slightly above the suggested limit of about 130; 9.13 Pyramids is the first candidate to cut
- The page range of Ball & Brown 1968 (159-178) is only half confirmed: Crossref gives the first page
- Net loss of Daimler-Benz 1993 under US rules: no figure confirmed in a primary source, so none is given; the 1993 report must be read before writing 3.10
- No page I could open confirms that Dunhuang manuscript P.2049 uses the four-column form; check a scholarly edition before writing 1.8
- The White Rabbit needle-shop plate is confirmed only by press articles; find a museum record and draw the plate afresh
- Parmalat and Satyam figures (8.9) should come from court or regulator records
- No complete scan of Affleck's account book was found (only fragments, an advertisement and a prospectus); locate one before writing 7.9
- Some refs could not be found in Crossref because requests failed: Porter 1979, Lin 1992, Kato 1993, Meindl et al. 1985, Nigrini & Mittermaier 1997, Harris 1936. Freeman & Medoff 1984 and the ISA, IFRS, IAS and GHG Protocol documents were not looked up
- Licences still to be checked: Princeton Geniza Project, Open Khipu Repository, UCI Online Retail, World Bank coffee prices
- The Routledge Companion chapter numbers were taken from the first planner and not checked again
- Khipu also appears in anthro, archaeo, craft, elem and hist, and the Hawthorne effect in exper; link these with see or cross-listings when merging
- Not covered as own lessons: power and politics in organizations, organizational change, product life cycle, capital budgeting (left to fin)

## OPS

- 140 items is above the planner's 100–130 target, though every chapter has 10 to 14
- Snyder–Shen chapters 3, 4 and 6 are still cited from memory; ch. 5 and 7 are only supported by section numbers in search extracts
- The original 1960 Chinese pages of Kwan's paper rest on Wikipedia only
- The full text of the Zambia paper was not readable (403), so the way districts were assigned was not checked
- Books cited once (Will–Wong, Bray, Hoshino, Sterman, Koopman, Toth–Vigo and others) were not opened
- Licences and access for CVRPLIB, OpenFlights, the Humanitarian Data Exchange and the M-competition data were not tested
- Neighbouring plans overlap a little: manuf (supply-chain tracing, reuse), civil (cumulative queues, single-track timetable), acct (make or buy), agri (cold chain). Links could be added once ids are final

## ECONH

- 145 items is above the suggested 100–130, though every chapter has 10 to 14. Easiest cuts: 1.6, 9.5, 10.3, 12.8.
- Overlap with nutr: it plans both entitlement (12.3) and Sen’s paper (12.4), the same as econh-12.1 and 12.10. Only one collection should own the paper; econh is the more natural home.
- Milder overlaps: aid papers (intl-10.10, 10.11) with 11.8; Geniza agents (acct-1.9) with 4.5; M-Pesa (hci-7.11) with 5.10; age and digit heaping (exper-3.3) with 2.6; compulsory and mass schooling (educ-10.9, 10.10) with 6.10.
- Kuznets 1955 could not be opened on JSTOR; volume, issue and pages come from search results only.
- Radford, Rosenstein-Rodan and Foster–Greer–Thorbecke have only a first page in Crossref, so only that page is cited.
- Allen’s chapter numbers, CORE Econ unit titles and Bértola & Ocampo chapter numbers were not rechecked against a contents page. The Todaro & Smith chapter list came from search results.
- Figures in the pics that still need checking when lessons are written: colonial compensation sums, dates of the Ghana and Nigeria rebasing, the share of China’s 1978–84 harvest growth due to household farming, Bengal crop figures. Licences of the named datasets were not checked.
- 9.12 and 12.3 deal with mass famine. The plan says the deaths of 1932–33 are never a game setting; the author must keep to that.

## LAW

- 149 items, six more than before and above the suggested 100 to 130; every chapter has 11 to 14. If it must shrink, cut 1.8, 5.5, 8.3 and 3.10 first, then check the items that depend on them.
- No judgments were read. Case facts rest on search summaries and general knowledge, so lesson writers must read each judgment first.
- The two Oxford handbooks are still cited mostly at book level because their full contents were not available.
- For the Tang Code, lower penalties for theft among relatives found support in a search. Higher penalties for harming seniors did not, so check Johnson's translation.
- Heller's exact list of storefront rights (8.12) should be checked in the article.
- Overlaps to link once ids exist: Waitangi, free seas and human-rights treaties (intl), Mabo (anthro 12.2), river personhood (hydro 12.6), gacaca (intl 9.10).
- Items 4.3 to 4.11, 6.9, 8.6 and 12.3 still need a specialist or community reviewer.
- Limitation periods, agency, nuisance, defamation, and tax, company and collective labour law stay out; the header says so.

## INTL

- 142 items is above the planner's 137, though every chapter has 10 to 13
- The SAGE Handbook page did not load this time, so handbook refs by chapter author rest on the planner's reading
- Racial equality proposal: the 11 of 17 vote comes from a 1919 press report and later accounts; the commission minutes were not opened
- Semipalatinsk closure is 29 August 1991 in most sources but 19 August in one; the pic gives only the 1989 start
- 6.2: the search did not locate a specific free translation of both treaty versions; the author must find them or write short paraphrases
- The January 1994 cable, the Rwandan testimony archives and Partition testimony were still not opened; both lessons need a content note
- Many facts inside the pics (treaty clauses, case details, membership lists) were checked only from general knowledge, not looked up one by one
- Remaining overlaps with plans still being edited: law 12.4 (statehood), law 12.12 (Grotius), law 11.11 (gacaca), law 12.13 (rights treaties), hist 12.10 (truth commissions), hydro 12.10 (rivers). They cannot be cited as deps until those collections are in content/
- Lessons on open disputes (Palestine, Taiwan, Western Sahara, Myanmar) need dated files and both sides' claims marked as claims
- If the law, econh or hydro plans drop the topics handed to them, those topics would be missing from the atlas

## ANTHRO

- 139 items is still above the 100 to 130 asked for. Easiest further cuts: 6.12, 8.13, 4.11, 2.7.
- Last pages of 1.10, 3.3, 3.7, 5.9 and 6.5 are still unconfirmed: Crossref and OpenAlex give only the first page. The last page of 4.2 was confirmed in a second record.
- The amacad.org page (8.11 Geertz) and the handle for Hau'ofa (12.13) did not open to automated access here. Those links, the Smith and Barth records and the Van Gennep record rest on the first planner's checks.
- Books used in refs only (Mintz 1985, Lutz 1988, Strathern 1988, Bourdieu 1979) are cited from general knowledge. Ferguson 1990 and Gell 1996 were seen only in search results. The web search budget ran out before the last checks.
- Dates for kōhanga reo (1982) and Pūnana Leo (1984) in 9.9 come from general knowledge; check them when writing.
- The IB guide, Cambridge guide and Perspectives site refused automated access, so they were not compared.
- When the parallel collections exist, link instead of repeating: exper (consent, reflexivity, interviews, CARE), media 11.5, econh 5.1 to 5.2 and 10.8, clin 1.12, ocean 12.3, craft 3.10, intl 11.9, relig 7.9 and 9.7, agri 4.4. dupes.mjs cannot see these yet.
- Not included: war and violence as a separate lesson, city life, media, tourism and shamanism. Each appears in some handbooks or courses.
- Sensitive lessons that need community sources and care with images: 4.9, 5.7, 7.11, 8.4, 8.7, 10.9, 11.7, 11.10, 12.2, 12.3, 12.11.

## EDUC

- 146 items is above the suggested 100-130, and four chapters (5, 9, 11, 12) are at the limit of 14. 2.6, 9.14, 10.13 and 11.12 could go first
- Changed meaning of five ids: 2.9, 5.8, 6.4, 7.8 and 10.7 keep their numbers but are now different items. No other planned collection cites educ ids yet
- Adding It Up and the testing Standards could not be opened. Adding It Up chapters 3-6 were confirmed from other records, but chapters 7 and 8 and the Standards' chapter numbers were not
- Many study details in the pics still rest on memory or encyclopedia pages: the violinists, Cepeda's cell means, LSAT-6, the 2025 Montessori trial's data access, and the campaign figures for Cuba, Likbez and Ernakulam
- The web search budget ran out near the end, so later facts (chapter list of the Cambridge Handbook) were checked through Crossref only
- The education of refugees and displaced pupils, bullying, homework and private tutoring have no item of their own; the first is the most serious remaining gap
- 9.6, 9.7, 9.9, 9.13, 10.4, 10.11 and 10.12 should be reviewed by people from the communities concerned before publication
- Possible overlaps to settle: acct-7.8 (Goodhart) with 8.12, media-1.11 (Consequences of Literacy) with 11.4, econh-6.10 (schooling and industry) with chapter 12, and craft-12.6 with 1.9

## SPORT

- 146 items is above the general target of 100 to 130, though every chapter has 10 to 14.
- The comparison lists were partial: only the theme outline and sample topics of the IB Sports, Exercise and Health Science course (from a study site), a short Notre Dame topic list, and catalogue or search summaries of the Routledge philosophy and Oxford history handbooks. No full contents list was read.
- The web search budget ran out before some checks were finished. Almond 1986, Opie & Opie, Schmidt & Lee and Parlett's card guide are cited from general knowledge.
- The pics for 4.13 (London bus drivers and conductors) and 5.12 (choking) describe the studies from general knowledge. Crossref confirmed only the citations.
- 8.10 English 1978 still has no DOI and links to the Stanford Encyclopedia bibliography. A search summary said PhilArchive lists the same volume and pages, but PhilPapers could not be opened.
- 8.9 and 9.5 are moving topics (the IOC policy, and Haudenosaunee lacrosse at the 2028 Games, for which no final decision was found). Check both again when writing.
- 9.13: sources disagree on when coloured belts began, so the lesson leaves that out. 10.13: sources disagree on the size of the Mamluk pack, and the link to Chinese cards is unproven.
- UNESCO inscriptions were not checked one by one. Dates in 7.6, 12.2, 12.4 and 12.8, and the 1958 FLN team in 12.5, still rest on general knowledge.
- 1.7, 1.9, 5.3, 9.1, 9.6 and 9.11 cite books, rules or lists by topic, without a chapter or entry.

## MEDIA

- 146 items is above the suggested 100 to 130. Every chapter has 10 to 14. First candidates to cut: 5.14, 12.12, 5.10, 10.7.
- Contents lists newly used were San José State INFO 256 (read), Michigan SI 580 (syllabus searched for its topics, not read in full) and two Wikipedia pages. McQuail's textbook, the Minnesota open textbook and the Introduction to Information Retrieval site refused access or were down, so the IIR chapter numbers (1, 6, 8) are still unchecked.
- Contents of The Book: A Global History were still not retrieved, so it is cited as a whole book.
- The four first-issue dates in 2.8 agree with my memory, but only the Cherokee Phoenix (1828) was confirmed online.
- Sources disagree on which Bolivian miners' station came first (1947, 1949 or after 1952), so 6.6 says only “late 1940s”.
- Kahlo's status in Mexico is disputed among specialists, so 12.3 keeps the word “disputed”.
- Darnton 1982 has no DOI; I did not recheck the Harvard record. Crossref gives only first pages for the Public Opinion Quarterly papers and Fraser 1990.
- References to McLuhan 1964, Habermas 1962, Cohen 1972 and Morris 2011, and the Clacton 1964 example, rest on memory and need checking when the lessons are written.
- Near neighbours in other plans that should be kept distinct: hist-5.2 with 4.4, hist-7.11 with 10.5, hist-11.10 with 11.4, law-8.10 with 12.4, film-6.9 with 5.5.
- Specialist or community review is needed before writing 3.8, 3.12, 6.10, 9.8, 11.4, 11.5 and 12.8.

## FILM

- 145 items is above the suggested 100 to 130; the added topics appear as chapters or sections in the standard courses compared, and every chapter stays within 10 to 14
- Chapter numbers in refs match chapter titles only for Film Art, Film History, Theatre Histories, #TheatreAppreciation and Looking at Movies; the chapter numbers of Theatrical Worlds and Discovering Dance could not be reopened and rest on the planner's reading
- Film Art refs follow the 8th edition and Film History the 3rd; later editions may number chapters differently
- End pages for Heider & Simmel (243–259) and Kaeppler (173–217) are still unconfirmed: Crossref and OpenAlex give only the first page
- Kealiinohomoku 1970 and Baumol & Bowen 1965 have no DOI and were not independently rechecked
- The remaining Paper DOIs were checked at Crossref; for Lasseter 1987 only the record's existence and proceedings were seen, not its page numbers
- New items on modern dance, breaking, neorealism and auteurism rest on general knowledge plus contents lists; check dates and names against sources before writing the lessons
- 12.6 (Ta'ziyeh), 12.7 (haka and hula), 12.8 (Rabinal Achí) and 12.11 (Bharatanatyam) need sources from the communities before writing
- Copyright status of any 1920s Soviet film varies by country, so 3.8 uses redrawn shots
- No browser check was made

## DESIGN

- 143 items is above the suggested 100 to 130, though every chapter stays within 9 to 14
- Of the two outside contents lists used, both were read in full (MIT 21A.348 readings page, Butterick's Practical Typography). The Meggs contents page and the BCcampus book refused access, so chapter-level refs to BCcampus, Bringhurst, Rosenblum and London are still unchecked
- All DOIs of the 20 papers resolved, and the pages of Daniels 1990 and Neugebauer 1937 were confirmed in secondary listings. The DOI of Wery & Diliberto 2017 (ref in 4.8) could not be read back because of rate limits
- The url for Tschichold 1928 is still a German National Library search link, not a permanent record
- 11.9 credits Talbot's 1839 paper with the negative-to-positive idea from general knowledge of its text; confirm the passage when writing the lesson
- Not looked up in this pass, so check before writing: the Psalm in Knuth's paper, the 1930 date of Warde's talk, the pictogram and Atelier Populaire details
- Neighbours in other new collections: 1.2 is close to archaeo-11.2 (counting signs), 12.5 to media-4.5 (old picture, new caption), 12.10 to media-4.9 (content credentials). They differ in aim but should be linked once those plans are in place
- Image licences must be checked one by one, above all for Seydou Keïta, Medu posters and sign painters' work; adverts in 7.5 must be public domain

## CRAFT

- 146 items is above the suggested 100 to 130; every chapter has 9 to 14
- Khipu reading also appears in the archaeo, anthro and hist plans; craft 3.10 is now turned towards tying the cords, but the owner should be settled when the plans are merged
- The Beloch fold overlaps geom ('Folding the cube root of two' and the paper on origami constructions); a cross-listing may be wanted
- Block printing in register is close to the ukiyo-e item in design, and glue is close to the glued-joint item in manuf; I judged the angles different
- Rhodes, Hoadley, Kadolph & Marcketti, Emery, Adamson and Demaine & O'Rourke are still cited by section title without a contents page read; Wood Handbook ch. 11 and 19 and the Maddocks & Keller 1987 ref were not opened
- The order of learning among the Vai and Gola tailors (finishing first, cutting last) comes from memory of Lave & Wenger; searches did not show the passage
- From general knowledge, to be checked when writing: details of adinkra, katazome, Krobo and Indo-Pacific beads, raku, tablet weaving, the 1797 Senbazuru Orikata, and the disputes over Mixe, Navajo and Māori designs
- Hodges, Artifacts was seen only as a description, not a contents list
- Museum images need a licence check for each object; community motifs must stay invented in the simulations

## HIST

- 140 items is above the guide figure of 100 to 130; first to cut would be 9.10, 12.12 or 10.11.
- All paper DOIs in the file match Crossref. Crossref gives only the first page for Hempel 1942, Cronon 1992 and Skinner 1969, so their end pages are from memory. The six books without a DOI match archive.org records; Mabillon and Trouillot are later editions there.
- Checked this time, mostly on Wikipedia: Jallianwala Bagh figures, Hitler diaries, Tarikh al-Fattash, Cienaga figures, Equiano records, Kalinga edicts. Still from general knowledge: size and date of the Guatemala police archive, the four truths of the South African commission, details of the Irving case.
- 11.11: the redating of the Eretok burials to about 1600 comes from a search summary of a 2020 ancient DNA study; the UNESCO page refused access. Contact with the community and care about human remains are needed when it is written.
- 11.12: Harrison 2017 was checked as a citation only; the contents of the court papers were not read.
- 2.10: sources differ on how and when the clock was removed; Library of Congress holdings and reuse terms should be checked.
- 2.9: reuse terms of Old Bailey Proceedings Online were not checked; the short theft case may have to be invented. The China Biographical Database, Whose Heritage? data and James Stuart Archive were also not opened.
- Web search ran out of budget during this pass, and the Johns Hopkins and Wisconsin syllabuses could not be read.
- Near neighbours remain: 5.2 with media-4.4, 11.10 with media-11.4, 8.4 with econh-1.7. The angle differs; add see links once ids are fixed.
- Chapter 10 has no case from South America or the Pacific before 1500; 6.9, 11.2, 11.5 and 11.11 partly cover those regions.
- Item 11.7 still needs a warning for First Nations readers; 2.4, 5.8, 6.4, 7.12, 11.9, 11.10 and 12.11 need careful wording.

## ARCHAEO

- 143 items is above the planner's target of about 100 to 130, though every chapter has 11 to 13. Easiest cuts: 6.7, 11.3, 2.10, 5.5.
- Web search was out of budget, so the comparison used chapter titles of open textbooks fetched directly, not full university course outlines.
- Rapa Nui appears both here (10.8) and in hist (10.12), and khipu numbers appear here (11.7), in hist, and apparently in anthro and craft as well. dupes.mjs does not see the unpublished plans; an editor should choose owners or cross-list.
- Petrie 1899, Childe 1950, Rick 1987 and Trigger 1984 still have only a first page, because Crossref and OpenAlex give no last page.
- Refs to Renfrew & Bahn rest on remembered chapter questions; check against a printed copy.
- 4.11 credits Arnold & Libby (December 1949) with introducing radiocarbon dating (geol-2.6). Libby, Anderson & Arnold published on it in Science in March 1949, so the credit is a judgement.
- These facts rest on general knowledge, not a source read in this pass: Overton Down section years, the Garbage Project details, the African Burial Ground, Brain's Namibian goat counts and the Kennewick dates. Checked on Wikipedia only: Ozette, Chankillo, Vasa, Göbekli Tepe, Kushan script, Monte Verde.
- The Belize cave rainfall record (10.11) and other named open data beyond archdata and seriation were not checked for licence or access.
- Lessons on Mirarr Country, Rapa Nui, the Ancient One, the Makah Nation, Tasmanian Aboriginal heritage, khipu and living Maya people need a community protocol check before publication.
- Chapter 12 has only one dependency on another collection; ethics and law are natural links once their plans are published.

## LIT

- 140 items is above the suggested 100 to 130, but every chapter has 11 to 13
- The web search quota was used up, so I compared contents through Crossref chapter records and pages fetched directly
- film-9.7 (The network of a play) overlaps lit-7.10 and lit-7.12. I kept both in lit as their natural home; the film plan should drop or cross-list its item
- media also has talking drums, so lit leaves them out. Neighbouring but different items: hist-6.5 and lit-8.6, relig-4.4 and lit-9.4, film-6.2 and lit-5.6
- 9.7: which Laozi copy avoids the taboo name is still unsourced. I believe copy A writes bang and copy B guo, but Wikipedia does not say so; the pic does not name the copy
- 7.8: the year of the Oyo event needs a proper source when the item is written
- PEPP entries are still cited by presumed headword, and RETS and the HStem chapters were not re-read
- Not confirmed by a full record: the 1977 original of Achebe (Crossref has only the 2016 reprint), Greg 1950 (no DOI or URL), and the page ranges of Shklovsky 1917 and Meehan 1977, which are not given. I did not re-check the library records the planner used for these
- Oceania and the Indigenous Americas are still thin
- Modern English translations of works by Akutagawa, Zeami, Kalidasa and Sudraka may be in copyright, so authors should use old translations or make their own
- Whether the UNESCO Index Translationum data for 10.9 can be reused was not checked

## RELIG

- 138 items is above the 100–130 guide, though every chapter has 10 to 14; the easiest cuts are 9.8, 12.9 and 7.10
- Chapters 2 and 3 still have 4 and 5 papers
- All introduces lists stay empty: no planned idea was clearly first put forward in one of these papers
- Weber's 1904–1905 page ranges, Locke's translator and Mooney's page range (641–1136 or 641–1110) were not confirmed at the source. The amacad.org page for Bellah answered 403 to my check
- The syllabuses came from FIU, Florida and John Cabot. The web search budget ran out, so I could not compare a printed textbook's contents list such as Esposito's
- Possible overlaps with other new collections: 6.10 with hist-4.3 (one day count for all calendars), 4.12 with the Laozi item in lit (that one is about a taboo name, this one about chapter order), 12.2 with ethics-6.5, 6.9 with elem-3.6 and hist-4.5. dupes cannot see them because it checks only the 85 existing collections
- Facts in the new pics rest on general knowledge and need checking when written: the 1932 and 1938 shrine cases, the revival dates, the manuscript dates of bhakti songs, the Mawangdui and Guodian order
- 1.11, 7.12, 9.10, 10.4, 10.9, 10.14, 12.3 and 12.11 should be checked with sources published by the communities concerned

## ETHICS

- 139 items is above the 100-130 guide; every chapter has 10 to 13. If cuts are needed, 12.1 (Winner's bridges) and 9.11 (autonomous weapons) are the first candidates.
- Foot, Singer, Thomson and Walzer still carry the DOI of a reprint, marked in the venue field. The first printings were not confirmed from a primary record; they rest on SEP bibliographies.
- Not confirmed: the end pages of Nissenbaum 2004 and the pages of Wiredu 1995 (left out).
- I checked the titles of about 30 SEP entries on their pages; the other SEP references were only matched against the contents list, where many titles are inverted.
- The Darley and Batson figures (63, 45 and 10 per cent, 40 people) and the passage numbers in the Analects, Mencius, Majjhima Nikāya and Daodejing come from general knowledge. Writers must check them in the source.
- Compared only with the existing collections. Overlap with the new law, intl, clin, relig, hci and anthro plans must be checked when they are merged, especially 9.6, 9.11, 10.2, 11.6 and 12.7.
- dupes.mjs did not catch the Ibn Khaldūn duplicate because the names differ, so a result of 0 pairs is weak evidence.
- Sexual ethics, basic income, campaign money and the wider limits of markets appear in the comparison courses but stay out for length.
