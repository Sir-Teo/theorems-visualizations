import { ferrelViz, flawViz, paperViz, tradesViz } from './ch08b.viz.js';

const SCH = 'https://courses.seas.harvard.edu/climate/eli/Courses/EPS281r/Sources/Hadley-cell/more/Schneider-2006.pdf', PER = 'https://courses.seas.harvard.edu/climate/eli/Courses/EPS281r/Sources/Hadley-cell/more/Persson-2006.pdf', HAD = 'https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-103976/', NCEP = 'https://psl.noaa.gov/data/gridded/data.ncep.reanalysis.html', GPCP = 'https://psl.noaa.gov/data/gridded/data.gpcp.html', TERMS = 'https://psl.noaa.gov/disclaimer/';
const NOTE = 'NCEP–NCAR Reanalysis 1, means for 1991–2020 (data provided by the NOAA PSL, Boulder, Colorado, USA, from their website at psl.noaa.gov; not an official NOAA product; no endorsement is implied)';

export default {
  collection: 'geo', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Phenomenon', name: 'Ferrel cell and eddy-driven westerlies',
      deps: ['geo-8.3', 'geo-7.2'], see: ['geo-6.3', 'geo-7.3'], tags: ['Ferrel cell', 'eddy momentum flux', 'westerlies', 'reanalysis'], credit: 'Role of the large eddies: Defant, 1921, and Jeffreys, 1926 (both after Schneider)',
      refs: ['Vallis (syllabus guide; not read for this page)', 'Schneider 2006, pp. 655–666', 'Held 2000, lecture notes, pp. 7–12', 'Held & Hoskins 1985, p. 17', 'Defant 1921; Jeffreys 1926 (not read; known from Schneider)'],
      links: { review: SCH, lectures: 'https://www.gfdl.noaa.gov/wp-content/uploads/files/user_files/ih/lectures/woods_hole.pdf', eddies: 'https://www.gfdl.noaa.gov/bibliography/related_files/held_hoskins.pdf', data: NCEP, terms: TERMS },
      statement: String.raw`Average the air’s motion round a latitude circle and over a season. What departs from the average, $u^*$ and $v^*$, is the work of **eddies**: storms, and waves in the flow. They carry eastward momentum from one latitude to another. In a steady state, away from the equator, the ground feels an eastward stress
$$\tau\approx-\frac{1}{a\cos^2\!\varphi}\,\frac{d(M\cos^2\!\varphi)}{d\varphi}.$$
Here $M=\int\overline{u^*v^*}\,dp/g$ is the momentum carried north in the whole column, $a$ the Earth’s radius, $\varphi$ latitude, $p$ pressure, $g$ gravity, and the bar the average. Where eddies bring momentum together, $\tau>0$, and the wind near the ground must blow **from the west**, so that drag can take the momentum out. Aloft the mean flow then drifts **toward the equator**, with
$$f\,\bar v\approx\frac{\partial\,\overline{u^*v^*}}{\partial y}.$$
That is the upper branch of the **Ferrel cell**.`,
      idea: String.raw`Why should eddies bring momentum to the place where they arise? Stir a band of air whose vorticity grows toward the pole. The stirring itself gives no net push. The waves run out of the band, and where they break they mix vorticity down its gradient. That mixing pushes the air there toward the west. All pushes add up to zero, so the stirred band is pushed toward the **east**. Rossby waves carry eastward momentum opposite to the direction in which their energy travels.
Storms stir the middle latitudes (7.2). So the west winds at the ground belong there, with east winds on both sides.
The Ferrel cell follows from this. Its air rises where it is cold and sinks where it is warm. Such a cell cannot run on heat; the eddies drive it.`,
      caption: String.raw`**Stir a layer:** find the west wind in the purple band and the east winds outside. Move the band: the winds follow. Then let the waves break “nowhere”. They still slosh to and fro, but the wind is zero everywhere.
**The real eddies:** move the latitude line. Where the push on the ground is toward the east, is the wind near the ground from the west? Compare the seasons.
**The backward cell:** set the season back to the whole year, then go from 15°N to 45°N. The overturning changes sign and goes backward: aloft, air moves toward the warmer side. In the second chart, the push of the eddies and the Coriolis force are nearly mirror images there.`,
      scope: String.raw`**The stirred layer** is ours: small waves of one length (5,000 km) in a flat layer 8,000 km wide, between two walls, with $\beta$ = 1.6 × 10⁻¹¹ m⁻¹ s⁻¹. The stirring drifts west at 5 m/s. “Breaking” is a loss of vorticity in 4 days. If it happens only inside the band, pushes to the east and to the west can cancel there. For a band in the middle of the layer with a half-width of 600 km, 6% of the push with breaking everywhere is left; at 1,500 km all of it is, half of it outside the band. The wind that results does not act back on the waves, so strong winds are beyond the model. Held adds that lasting mixing would wear the vorticity gradient down; something must restore it.
**The eddies** are total eddies, moving and standing, computed by us from instantaneous ERA5 fields: 60 blocks of two days, 1991–2020. ERA5 is a **reanalysis**, a weather model held close to observations; these are not measurements. Two halves of the sample differ by 4% at 30°N and 19% at 30°S. The column push adds up to zero over the globe by arithmetic, because eddies only move momentum: 85 × 10¹⁸ N m each way in the mean of the year. The real balance also has mountains, which push on the air by pressure, and a part from the mean flow that matters near the equator.
**The overturning and the ground winds** differ in source: cell and temperature come from the ${NOTE}; the ground wind beside the eddies is ERA5. What the two pushes at 200 hPa leave over is the work of everything not shown, and close to the equator they are not expected to balance. The backward cells carry a third to two fifths as much as the Hadley cells in the mean of the year. A cell in this average is not a stream that any air follows round.
**Not a law of three cells.** Held shows Earth-like models that turn faster and have five cells in each hemisphere.
**Names.** Ferrel (1859) and James Thomson had cells driven by friction, without eddies. Schneider credits the modern view to Defant (1921) and Jeffreys (1926).
**Notice.** Contains modified Copernicus Climate Change Service information 2023, read from the WeatherBench 2 copy; licence CC BY 4.0. Neither the European Commission nor ECMWF is responsible for any use of it.`,
      viz: ferrelViz,
    },
    {
      num: '8.5', kind: 'Phenomenon', name: 'Trade winds, the ITCZ and subtropical deserts',
      deps: ['geo-8.2', 'geo-3.6'], see: ['geo-2.1', 'geo-4.6', 'geo-8.4'], tags: ['trade winds', 'ITCZ', 'deserts', 'rainfall'],
      refs: ['Vallis (syllabus guide; not read for this page)', 'Schneider 2006, p. 658', 'Geen et al. 2020', 'Jalihal & Mikolajewicz 2026 (abstract and introduction)', 'IPCC AR6 WG1, §2.3.1.4.1', 'Rodwell & Hoskins 1996; Charney 1975 (not read; known from later papers)'],
      links: { review: SCH, rainbelt: 'https://atmos.washington.edu/~david/Geen_etal_2020.pdf', deserts: 'https://esd.copernicus.org/articles/17/319/2026/esd-17-319-2026.pdf', widening: 'https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter02.pdf', rain: GPCP, winds: NCEP, terms: TERMS },
      statement: String.raw`The Hadley circulation (8.2) meets the ground in three ways.
**Trade winds.** Air returns to the rain belt near the ground at the speed $v$ (north positive). Averaged round the Earth, the Coriolis force on it is balanced by drag. If drag takes the wind away in a time $T$, the west–east part is
$$u=f\,v\,T,\quad f=2\Omega\sin\varphi .$$
In both hemispheres, flow toward the equator gives $u<0$: a wind from the **east**. The rule needs turning and drag, and fails near the equator.
**The ITCZ**, the intertropical convergence zone, is the belt where the two trades meet, air rises and rain falls. On average it lies **north** of the equator: the rainiest latitude is 6°N.
**Subtropical deserts.** Where the air sinks it is dry. Outside the polar regions, the driest latitudes in the mean are near 24°N and 21°S. But latitude alone does not make a desert: along 26°N the rain runs from 4 to 2,558 mm a year.`,
      idea: String.raw`Drag slows the wind, so the Coriolis force no longer balances the push of pressure, and air crosses the isobars toward low pressure (3.6). In the mean round a latitude circle pressure cannot push east or west. What is left is Coriolis force against drag, and that sets how far the trades lean to the west.
The rain belt marks where the air’s energy flow parts: energy goes north on its northern side and south on its southern side. If the southern half gets less energy than the northern half, the air carries energy south across the equator, and the place where the flow parts moves north. Near the equator, to first order,
$$\delta=-\frac{F_0}{a\,N_0}.$$
$F_0$ is the energy carried north across the equator per metre, $N_0$ the net energy input to the air there.
Sinking air warms and its relative humidity falls, so rain is rare. But the sinking is not spread evenly: monsoons, mountains and coasts break the belts up.`,
      caption: String.raw`**A rule for deserts:** the belt from 15° to 35° catches most of the dry land, yet two thirds of what it calls desert is not dry (orange). Try to do better by moving its edges. Then ask for sinking air too: fewer false calls, but more misses. The buttons lead to places on nearly the same latitude, and to a desert outside the belt.
**Make the trades:** shorten the drag time until the two lines meet between 10° and 25°; about 0.6 days is best. In the mean of the year no drag time mends 5°N. Then set the turning to 0, and to −1.
**Move the rain belt:** the gold point is August, 6°N. Change the energy carried across the equator until the green line meets it. Then lower the net input toward zero and see the rule break.`,
      scope: String.raw`**Rain:** GPCP version 2.3, gauges and satellites merged, 1991–2020, cells of 2.5°, provided by the NOAA PSL. Coastal cells include sea. The charts stop at 60°; in the mean the polar regions get less than the subtropics, for cold air holds little water. “Dry” is our limit, 250 mm a year. The score is weighted by area and takes land cells between 60°S and 60°N; 18% of that land is dry. Cold and rain-shadow deserts, such as the Taklamakan with 67 mm, have other causes.
**Wind and sinking air:** ${NOTE}. Our zonal means. A reanalysis is a model product, not a measurement.
**The drag rule** leaves out the momentum brought by eddies and by the mean flow, and one time $T$ stands for all kinds of ground. We fit $T$ to the wind it should predict, so only the pattern is a test. With the turning at 0 the whole circulation would change; the slider changes the rule alone.
**The belt rule** is a straight line drawn at the equator, from the review of Geen and colleagues. $N_0$ = 66 W/m² is our ERA5 value for the net radiation there. It ignores the heat taken up by the ocean, which is large at the equator, so it is an upper value; half of it doubles the shift. Rain and the energy flux equator do not move together in all seasons. A mean round the Earth hides places with two belts.
**The Sahara and the monsoon.** Rodwell and Hoskins proposed that the heating of the Asian summer monsoon makes the air sink to its west, over the eastern Sahara and the Mediterranean. In the reanalysis the summer maximum is at that north-eastern edge; the Sahara as a whole sinks more in winter. Others stress the bright sand. Jalihal and Mikolajewicz (2026) say the shares had not been weighed, and find in their model that dry, clear air matters more than bright sand.
**Change.** The IPCC judges a widening of the Hadley circulation since the 1980s likely, with medium confidence in its size.`,
      viz: tradesViz,
    },
    {
      num: '8.6', kind: 'Paradox', name: 'Hadley’s 1735 explanation and its flaw',
      deps: ['geo-8.3'], see: ['geo-2.2', 'geo-2.1', 'geo-8.5', 'geo-8.9'], tags: ['trade winds', 'Coriolis force', 'angular momentum', 'history of science'], credit: 'Hadley, 1735; full deflection: Coriolis, 1835, and Ferrel, from the 1850s (after Persson)',
      refs: ['Vallis (syllabus guide; not read for this page)', 'Persson 2006, Hadley’s Principle', 'Schneider 2006, p. 657', 'Hadley 1735'],
      links: { history: PER, review: SCH, paper: HAD, data: NCEP, terms: TERMS },
      statement: String.raw`Move a ring of air, at rest over latitude $\varphi_0$, to latitude $\varphi$ with nothing pushing it east or west. Write $\Omega a$ = 465 m/s for the speed of the ground at the equator.
**Hadley’s rule:** the air keeps its eastward **speed**, so
$$u_H=\Omega a\,(\cos\varphi_0-\cos\varphi).$$
**The correct rule:** it keeps its **angular momentum**, speed times distance from the axis, so
$$u_M=\Omega a\,\frac{\cos^2\!\varphi_0-\cos^2\!\varphi}{\cos\varphi}.$$
Both have the same sign: air drawn to the equator becomes an east wind. The size differs by
$$\frac{u_M}{u_H}=1+\frac{\cos\varphi_0}{\cos\varphi},$$
which is near 2 only for short moves, 1.92 from 23.5° to the equator and 2.15 from the equator to 30°.
**The paradox:** the right rule makes the match with the real winds **worse**. From 23.5° to the equator Hadley’s rule gives 38 m/s, the right one 74 m/s. The trades blow at 4 to 7 m/s.`,
      idea: String.raw`Two things happen to air that moves toward the equator. The ground under it goes faster and faster: that is Hadley’s half. The other half he missed: on a wider circle the air itself slows down, as skaters do when they stretch out their arms. For a short move the two are equal, hence the factor of 2 in $f=2\Omega\sin\varphi$.
Why, then, did Hadley come out closer to the truth? He did not. Both numbers are far too large, and he knew that his was. He called on friction with the ground, and that is the answer for either rule: with enough drag both can be brought down to the real wind. So the strength of the trades cannot show which rule is right.
A throw toward the **east** can. By Hadley’s rule nothing turns it, for the ground speed is the same all along a latitude circle. Real air turns, whichever way it moves.`,
      caption: String.raw`**Move a ring of air:** both rules leave the ground marks behind on the same side; the correct one goes about twice as far. Move the end closer to the start and read the ratio. Then start at 0 and go to 30°: a west wind, and a ratio above 2.
**Let the ground drag:** shorten the drag time until one curve passes through the real 3.7 m/s at 15°N. The other rule can do the same with another drag.
**Throw air any way:** toward 90°, due east, Hadley’s air (blue) goes straight. The free air (orange) turns and comes round. Then throw north: Hadley’s air gains speed from nowhere.`,
      scope: String.raw`**What was the flaw?** Two readings. Schneider calls it “a conceptual but merely quantitative error in his qualitative argumentation”. Persson holds that the factor of 2 is not the main fault: the deflection acts on motion in every direction; keeping absolute speed is wrong physics; and air is not thrown like a cannonball but kept going by lasting forces. Persson objects to the angular momentum version for real air as well.
**Who mended it**, all after Persson: Coriolis had the full term in 1835; Ferrel worked it out for the air from the 1850s and became known in Europe only in the 1870s. The name “Hadley’s Principle” is Adolph Sprung’s, 1880.
**In the views** rings start at rest and nothing pushes them east or west but the ground. The drag is a simple one: the wind would fade in a set time. The speed toward the equator, 1.4 m/s, is that of the reanalysis at 15°N, held the same all the way. The throw is free motion on a smooth, level, turning Earth for 24 hours. “Hadley’s rule taken at its word” is our reading: he wrote only of air drawn to or from the equator.
**Winds near the ground** are zonal means at 1,000 hPa from the ${NOTE}: a model product, not a measurement. At 15°N they give 3.7 m/s from the east, and over the open Pacific 7.2. The comparison with 38 and 74 m/s is one of size only, since those are for the equator.`,
      viz: flawViz,
    },
    {
      num: '8.9', kind: 'Paper', name: 'Concerning the cause of the general trade-winds',
      paper: { authors: 'George Hadley', year: 1735, title: 'Concerning the cause of the general trade-winds', venue: 'Philosophical Transactions of the Royal Society of London 39 (437): 58–62', doi: '10.1098/rstl.1735.0014' },
      introduces: ['geo-8.6'],
      deps: ['geo-8.1'], see: ['geo-8.6', 'geo-8.4', 'geo-8.5'], tags: ['trade winds', 'history', 'Hadley', 'Halley'], credit: 'G. Hadley, 1735',
      refs: ['Hadley 1735 (whole text read)', 'Halley 1686 (the part on causes read)', 'Persson 2006', 'Schneider 2006, p. 657'],
      links: { text: HAD, halley: 'https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-101857/', history: PER, review: SCH, data: NCEP, terms: TERMS },
      statement: String.raw`In five pages, without a figure or a formula, Hadley explains why the trade winds blow from the **east**.
(1) The sun’s heat makes air rise near the equator, and cooler air is drawn in from north and south. That alone gives no lasting wind from the east.
(2) The Earth turns, and its surface moves fastest at the equator. The equator is to the tropics “nearly in the Proportion of 1000 to 917”, a difference of about 2,083 miles.
(3) Air drawn from the tropics brings its smaller speed with it, so it lags behind the ground. The lag would be 2,083 miles a day, “above 1 Mile and ⅓ in a Minute”.
(4) That is more than the greatest storm. Friction with land and sea must reduce it, “in several successive Circulations”.
(5) Aloft the air spreads north and south, cools, and sinks beyond the tropics with too much speed: the west winds.
(6) East and west winds must make up for each other, or the turning of the Earth would change.`,
      idea: String.raw`Others had named the Earth’s turning before, but not how it acts. Halley (1686) had answered that air bound to the Earth would take up its speed, and had looked to the sun’s daily course westward instead. Hadley replies that the sun’s pull alone would give, north of the sun, a north-west wind in the morning and a north-east wind in the afternoon. And a push of all the air to the west would slow the Earth down.
His own answer uses only the difference in speed between circles of different size. The rule he takes for granted, that air keeps its **speed**, is wrong. Air free of any push east or west keeps speed times distance from the axis, and from the tropic lags 1.92 times as far (8.6). He names neither rule; he writes only of velocity.
The last remark is the deepest, and it survives the correction. What the ground takes from the west winds it must give back to the east winds. In today’s words it is the **turning forces** that balance, not the strengths of the winds; those forces depend on roughness, gusts and mountains too.`,
      caption: String.raw`**His sum:** watch one day go by. From 23.5° you get his 2,083 miles. Then let the air keep speed × distance from the axis: the lag nearly doubles. See how much friction must take away.
**Round after round:** set the rule back to speed (Hadley) and follow the gold point. With the drag time at 30 days the wind needs a few rounds to settle. Now shorten it step by step to 1 day and read the settled wind at 15°: it first grows, to about 10 m/s, then falls. Only drag of a day or two brings it near the real 3.7 m/s, and then it settles in the first round. Under the better rule even one day leaves 4.9. The ground gives as much as it takes under either rule.
**Against the winds:** compare arrows. Hadley has east or west right at 20 of 24 latitudes. Move the purple line to 30° and he does better. But his west winds blow toward the equator; the real ones mostly do not.`,
      scope: String.raw`**What was read.** The whole paper, in a text made by machine reading, with the first page checked against a second scan. The Royal Society’s catalogue has two records with different dates, 8 and 22 May 1735, so we say only “read in May 1735”. Persson’s reference prints volume 34 by mistake; it is 39.
**Units.** We take his mile as the statute mile of 1,609 m; then 2,083 miles a day is 38.8 m/s, and his equator has 25,096 miles. His storm of 1 mile a minute is from Derham: 26.8 m/s.
**The circuit** is our model of his words: a stream that carries the same amount of air past every latitude, 1.4 m/s along the ground, with drag there and none aloft. He gives no rate of friction.
**One cell.** In the paper a single circuit reaches the west winds. There is no Ferrel cell (8.4) and there are no eddies. He sums up the winds outside the tropics as N.W. and S.W., that is, winds **from** the north-west in the north and from the south-west in the south.
**The winds** for comparison are zonal means at 1,000 hPa from the ${NOTE}: a model product, not a measurement. Between 35° and 60° the real mean winds near the ground are weak in the north–south direction.
**Reception.** After Persson: Hadley was long overlooked, and mixed up with Halley and with a brother, John. John Dalton (1793) found that Hadley had been first with an explanation he had worked out himself.`,
      viz: paperViz,
    },
  ],
};
