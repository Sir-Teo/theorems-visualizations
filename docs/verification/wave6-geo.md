# GEO6: Waves in rotating, stratified fluids

Seven lessons with interactive views, written and checked by their author, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data drawn on the page

| Data | Source and licence | Steps |
| --- | --- | --- |
| 29 North Sea tide gauges, M2 amplitude and phase (6.6) | [TICON-4](https://www.seanoe.org/data/00980/109129/), Hart-Davis, Dettmering & Seitz 2025, doi 10.17882/109129, CC BY 4.0. CSV SHA-256 `cea4a8d11cea3d7a5db02d3b75662c32a1459c262c4427b0eb28bb4fca5de366` | Filtered to M2 and 29 stations; centimetres to metres; rounded |
| Eight deep-sea pressure records of 11 March 2011 (6.7) | [NOAA NCEI DART page](https://www.ngdc.noaa.gov/hazard/dart/2011honshu_dart.html). US government data; no explicit licence text was reachable | Tide-free residuals averaged to one value a minute; the mean before the earthquake removed |
| Travel times across the Pacific (6.7) | ETOPO1, Amante & Eakins 2009, from [NOAA CoastWatch ERDDAP](https://coastwatch.pfeg.noaa.gov/erddap/info/etopo180/index.html), sampled every 0.25° over 15–60°N, 140–240°E | Shortest-path search (steps to 5 cells away, time = distance ÷ √(gH), depth under 20 m blocked) from a box at 36–39.5°N, 142–144°E; stored every 1° |
| First-mode wave speeds in the Pacific (6.2–6.4) | [Oregon State atlas](https://ceoas.oregonstate.edu/rossby_radius) grid, Chelton et al. 1998 | Medians over 150°E–110°W within 1° of each 5° of latitude; over 150°E–90°W for the equator |

Hashes of the other files used: ETOPO1 west `2387b6b213248561c8b3a33fd1128d854119d02eeae3a013e4204bb02c1a95e1`, east `4f2fc8c604ba0b3460b48afdd7b52ebe11f78790d342f9ffd412855fb67c863e`; atlas grid `d2a49cdc619ec8c44186bc6a8de7bf607734868c923236e0805644c0bf5c54dd`.

| DART station | SHA-256 of `dart<station>_20110301to20110320_meter.txt` |
| --- | --- |
| 21401 | `718c43572bbcfa71ee0d46e0d081a06b46b567cb939086c0c75a9461b1ed3dca` |
| 21413 | `6a2716807cc3af2a25bc7ba109e697b6623cf4955a661a083ce2788399f0b007` |
| 21418 | `137061048c0d92b459f9e4ce865193bddf063309841e1876070a63bf3a269333` |
| 21419 | `79ce3a6df5c5b9d449ec85d423556977cafdc7e55e4aad8506695b0616ccf221` |
| 46402 | `598dad64c4a66434b1144d3388bc2b18142b07e4310b10cf89769312804bf289` |
| 46404 | `2dcc8b4e1d755073eb3aadceb5d285c1a364cfc1a8010d90e6ac5701289d00c8` |
| 46411 | `7632cfc77ddaeb25c9788aaba7aaf152261e8bb9b614693c75047661d8d849ea` |
| 51407 | `f036ea6723e2695bb26ccc2cbeb57409810dcd4ff50d6e6110b6ef619401bd17` |

The positions of the three amphidromic areas (52.4°N 2.7°E, 55.5°N 5.4°E, 58.6°N 4.8°E) were read by eye from Figure 2 of Jänicke et al. 2021. They are good to about 0.2°.

## Texts read

| Text | Part read | SHA-256 |
| --- | --- | --- |
| [MIT 12.802, Lecture 12](https://ocw.mit.edu/courses/12-802-wave-motion-in-the-ocean-and-the-atmosphere-spring-2008/b480aaaa3a6dff999df6d5007b5b73f6_MIT12_802S08_lec12.pdf) (6.1) | all text | `3a0e72d672f4efb6baa05056746150c79f075a5aaa30cc84a2569673b4b15319` |
| [MIT 12.802, Lecture 13](https://ocw.mit.edu/courses/12-802-wave-motion-in-the-ocean-and-the-atmosphere-spring-2008/8fa4bc2f93e1f919f11ff1dbc5ed2522_MIT12_802S08_lec13.pdf) (6.2) | all text | `0a93afc544d5726c9da2f58be6dd25e03c7195a90d7b17d5a24a85c430634f36` |
| [Vallis, ECMM719 lecture notes](https://empslocal.ex.ac.uk/people/staff/gv219/ecmm719/lecnotes18w.pdf) (6.1) | part of §2.5 | `b7c47188b679b45169daf7d3d33bf25876f34413aa42d0985f6363666a26c471` |
| [Kessler, McPhaden & Weickmann 1995](https://www.pmel.noaa.gov/pubs/outstand/kess1565/abstract.shtml) (6.2) | abstract and part of §3.1 | `268208187adef8ea33c87dd56db3bb9958798174d4f125e1d7845c33e8836849` |
| [LaCasce, GEO4901 notes](https://www.uio.no/studier/emner/matnat/geofag/GEO4901/h24/geo4901a.pdf) (6.3, 6.4) | §§3.5, 4.5 | `e9c233e14b9d8a21bf7b7513524773c44303f5577f564a4b12cc430165d76855` |
| [Rhines 2002, Rossby Waves](https://www.gfdl.noaa.gov/wp-content/uploads/files/user_files/io/rhines.pdf) (6.3, 6.4) | most of the text | `edeea0bcacacf46be31dab6ace9c01291d427bb9cf5e6ec2bed0d8bb1c8312e4` |
| [MIT 12.808, notes 16](https://ocw.mit.edu/courses/12-808-introduction-to-observational-physical-oceanography-fall-2004/413130c013921f40409f56fc6a144c15_course_notes_16n.pdf) (6.4) | all text | `7fdca9b5e370f86e8e7cebe3cda9bef2864e47d66fc684231a8387144c813202` |
| [Riboldi et al. 2021, preprint](https://wcd.copernicus.org/preprints/wcd-2021-59/wcd-2021-59.pdf) (6.3) | abstract, methods, p. 5 | `cc41b566bf42f82801d2a94ed22e3b59fbec70dcd9b29ca6d216c3de6c0551fe` |
| [MIT 12.802, Lecture 6](https://ocw.mit.edu/courses/12-802-wave-motion-in-the-ocean-and-the-atmosphere-spring-2008/6676514b394889b76df5d97d571e8eb2_MIT12_802S08_lec06.pdf) (6.5) | all text | `90197f82935418a74de3c9ab88de9ac99c0995039008ba9b9ebe7cc07d10af74` |
| [MIT 2.062J, chapter 7](https://ocw.mit.edu/courses/2-062j-wave-propagation-spring-2017/2870676df2a0100adddd62ce6d852589_MIT2_062J_S17_Chap7.pdf) (6.5) | §§4.1–4.2, start of 5 | `945e6d6a323616dd558dce7f5224d153d48c5ddafe3c4f7b8aa292994e512edf` |
| [Gostiaux & Dauxois 2007](https://arxiv.org/pdf/physics/0701083) (6.5) | whole paper | `460e31af4bfb658bbeea017e1099de840a7784e16f9959c993e908cc19ab03ba` |
| [King et al. 2012](https://ins.sjtu.edu.cn/people/hpzhang/papers/king-JGR-2012-turning-depth.pdf) (6.5) | abstract, §1, start of §4 | `e81ecad50823340ebb482775802a0ed0b7fdb7ffa4b5e164aebcd35839dd52ea` |
| [Hendershott, Long Waves and Ocean Tides](https://ocw.mit.edu/ans7870/textbooks/Wunsch/Edited/Chapter10.pdf) (6.4, 6.6) | pp. 293–294, 298–299, 324–325 and passages | `ebeb96a24401fafc8fc5cd0fbb5df1d6cb772ba637a7c81dfa8f786b63ebbc20` |
| [Roos et al. 2011](https://link.springer.com/content/pdf/10.1007/s10236-011-0456-x.pdf) (6.6) | §§1, 2.1, 4, 5.1 | `c72a8359cdc188db3737cb3dc2bd8395542bdd1c681ba8c2d0090dc42c4c1468` |
| [Jänicke et al. 2021](https://nora.nerc.ac.uk/id/eprint/529401/1/2020JC016456.pdf) (6.6) | p. 5 and part of the discussion | `50c48602ce88011c5f2b8a552eeabe46345fa54397c85cb52dc6e24b9a5f47ba` |
| [Note on Taylor’s example, os-2020-86 supplement](https://os.copernicus.org/preprints/os-2020-86/os-2020-86-AC1-supplement.pdf) (6.6) | all text | `9849d1b851435fee1100b40dda332f187dbb0915fa17f9b720601d010ef8ff7a` |
| [George, Ketcheson & LeVeque 2019](https://arxiv.org/pdf/1901.04148) (6.7) | §§1, 4 | `afa359d59faa3064162166b0812456630771401a3ae02653a9f63265351297fb` |
| [Okal 2021](https://www.earth.northwestern.edu/people/emile/PDF/EAO269.pdf) (6.7) | pp. 1–2, 7–8 | `505c77a06dfd305bf8d4457a0ed23a43da1e0eae8ecf8a018130870ac6017bb7` |
| [Charette & Smith 2010](https://tos.org/oceanography/assets/docs/23-2_charette.pdf) (6.7) | main results | `228f34a60acbfde166780cb1fa538b2b15e3818a73a38d805454ceb78f7817f5` |

**Not read:** Vallis's published textbook, which the plan names (only his free lecture notes were), Taylor 1922, Matsuno 1966 beyond its abstract, Thomson 1879, Rossby 1939, Görtler 1943, Mowbray & Rarity 1967, Hurley & Keady 1997, Green 1838, and Watada et al. 2014 beyond its abstract. Their results are used as reported by the texts above and rederived in the tests. Several sites refused access (AMS, HAL, USGS, parts of NOAA); no other copy of the refused works was sought.

## Changes from the plan

- The planned summary said Rossby waves “always propagate westward and carry the weather systems”. Most atmospheric ones move east over the ground, so the summary now says west relative to the flow.
- The plan for 6.6 drove the North Sea with the tidal potential. That sea is driven through its open edges, so the lesson uses a Kelvin wave entering a gulf, and real gauges.
- Added prerequisites: `geo-2.4` for 6.2 and 6.3, and `waves-3.4` for 6.7. Every planned prerequisite is kept.

## Checks

| Check | Result |
| --- | --- |
| `tests/wave6-geo.test.mjs` | 15 tests. Fields substituted into their equations; beams against the exact inviscid flow at the cylinder; Taylor's reflection lag of 42°; Green's law and the step limit from the wave code; ray paths against Snell's law; mirror symmetry of the two hemispheres; the fast sums against the direct ones |
| `tests/wave6-geo-chapter.test.mjs` | Frozen names, kinds, prerequisites and references kept |
| Travel times against the buoys | Computed front 29, 58, 68, 77, 289, 449, 506, 538 minutes; the sea reached a tenth of its first crest at 29, 59, 76, 83, 307, 460, 525, 552 minutes |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs geo/6 --modes --quiet` | 7 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 84 settings (both ends of every slider, and random ones in random modes): no script error, no overflow, no broken number. 70 were opened again from a share link and gave the same text and picture. In one, a logarithmic slider that was hidden in that mode came back 0.8% off, because links round such values |
| Looking | Every mode at desktop width in light theme and at 320 px, with dark theme and extreme settings for the views that changed |
| Full test suite | 5,306 of 5,306 pass, run in shards from the working tree (one shard was split and rerun after a machine restart) |
| Smoke test | 272 routes in each theme, 0 errors |

## Defects found and repaired

Four reviewers (physics of 6.1–6.4, physics of 6.5–6.7, sources, pictures) worked separately. A second set of agents then tried to refute each finding. Of 50 findings 48 were upheld, some of them the same fault seen twice. All were repaired. The most serious:

- **6.6:** south of the equator the gulf tide came out up to nine times too large, because the incoming wave was scaled at the wrong coast. The two hemispheres now mirror each other, with a test.
- **6.7:** on wide slopes the view ended before the shelf did, and short waves on a coarse grid came out 14% below Green's law. View, running time and grid now follow the settings.
- **6.4:** the space–time picture of short waves had too few pixels per wave, so crests seemed to run east, against the point of the lesson. It is now drawn at full resolution in a narrower window. Slider steps that froze the page for up to two seconds now take under a tenth of a second.
- **6.4:** a sum over too few waves put false ripples in the far ocean. It now uses more waves and a smaller range, with a test.
- **6.5:** the text said viscosity had merged the two edges of a beam while the plot showed two peaks.
- **6.3:** the spin bar had the colour of the opposite spin, and the text named wavelengths longer than the Earth's circumference.
- **6.2:** a wave with no east–west variation was said to move east; the clock ran on after the wave had reached South America.
- **Wording and labels:** legends naming marks that were not drawn, a time of “1 h 60 min”, gauges marked by one rule and listed by another, and equations cut off on narrow screens without a sign.

Two findings were refuted by the second set of agents and led to no change.

## Limits

All seven models are linear. The laboratory beam uses the approximate solution for weak viscosity. The ocean beam uses an illustrative stratification. The tsunami source is a box, not a published rupture model, and the front leaves out the Earth's elasticity and the compressibility of sea water. The amphidromic points are read from a map.
