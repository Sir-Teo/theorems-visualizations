import { eadyViz, stormViz } from './ch07b.viz.js';

const EADY = 'https://tellusjournal.org/articles/4149/files/69832192a0949.pdf';
const SMYTH = 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/8E93BD84DBA9D2BA20371EE3029B63A7/9781108703017c8_195-221.pdf/instability_in_a_rotating_environment.pdf';
const OCW = 'https://ocw.mit.edu/courses/12-803-quasi-balanced-circulations-in-oceans-and-atmospheres-fall-2009/';

export default {
  collection: 'geo', chapter: 7,
  items: [
    {
      num: '7.2', kind: 'Model', name: 'Baroclinic instability: the Eady model',
      deps: ['geo-3.4', 'geo-5.4', 'geo-3.8'], see: ['geo-6.3', 'geo-3.7'], tags: ['baroclinic instability', 'Eady model', 'edge wave', 'heat flux'], credit: 'Eady, 1949; Charney, 1947 (a different basic state, found independently)',
      refs: ['Vallis', 'Eady 1949, Tellus 1(3), 33–52', 'MIT 12.803 Lectures 19–20', 'Smyth & Carpenter 2019, §8.7', 'Charney & Flierl, ch. 18', 'Charney 1947 (not read; known from later accounts)'],
      links: { eady: EADY, lecture: OCW + '02d12e505a60f5c16a0c865d27d34f04_MIT12_803F09_lec19.pdf', condition: OCW + 'bdba4d08dd0128eb17ca97960d2aa5a9_MIT12_803F09_lec20.pdf', textbook: SMYTH, review: 'https://ocw.mit.edu/ans7870/textbooks/Wunsch/Edited/Chapter18.pdf' },
      statement: String.raw`Air lies between two flat lids, $H$ apart, on a plane with constant $f$. Its stratification $N$ is uniform and the west wind rises evenly with height, by $\Delta U$ in all. By thermal wind (3.4) it is colder toward the pole. Put $L_d=NH/f$ and $\mu=L_d\sqrt{k^2+l^2}$. In the quasi-geostrophic equations small waves move, relative to the wind at mid-level, with speed $c$, where
$$\frac{c^2}{\Delta U^2}=\frac14-\frac{\coth\mu}{\mu}+\frac1{\mu^2}.$$
For $\mu<2.399$ this is negative, and one wave **grows**. The fastest has $l=0$ and $\mu=1.606$:
$$\begin{aligned}\lambda&=3.91\,L_d,\\ \sigma&=0.310\,\frac fN\frac{\Delta U}{H}.\end{aligned}$$
In it, low pressure leans **west** with height by a quarter wavelength, the warmest air leans **east** by 48°, and heat flows toward the pole, equally at all heights. For $\mu>2.399$ nothing grows.`,
      idea: String.raw`Inside the layer the potential vorticity is uniform, so nothing there can drive a wave. The temperature contrast along each lid can. A warm patch on the ground carries a cyclone, whose winds bring warm air to its eastern side: the patch creeps **east** against the slower air it sits in. On the upper lid the same rule makes the wave creep **west** against a faster wind. The two creep toward a common speed. If they are long enough to reach through the layer, each wave’s wind also pushes the other, and they lock at the offset where each push makes the other stronger. Short waves hug their lids and slip past each other.
The energy does not come from the wind’s motion or from unstable layering. Warm air moves toward the pole and rises, cold air moves away from it and sinks, so the centre of gravity falls. Take the upper lid away, and let the same shear go on upward without end: only the ground wave is left, and nothing grows.`,
      caption: String.raw`**Inside the wave:** compare how the line of low pressure and the red line of warm air lean. On the map, warm air lies in the winds from the south. Take the other solution: both leans turn over, heat flows the wrong way and the wave fades. Then shorten the wave to 3600 km or less: the leans vanish, and growth with them.
**Lock two waves:** start the pair at any offset. Long waves find the green line; short ones never do. Turn off the wind that each sends to the other and nothing grows, even at equal speed (try 4200 km).
**Which length wins:** equal starts sharpen into a preferred length. Then raise β: the red limit disappears.`,
      scope: String.raw`Linear, frictionless, dry and quasi-geostrophic, so it says how a small wave starts, not how a storm ends. Its size is arbitrary: the depth of colour and the wind on the map are chosen, with 15 m/s on the last day. The numbers used are $N$ = 0.0129 s⁻¹, 2.83 m/s per km, 40°N and $H$ = 10 km, typical of the North Atlantic winter (7.3); they give $L_d$ = 1380 km.
**Factor of two.** Eady measured waves with half the layer, so the paper has 1.1997 and 0.8031 where most books have 2.399 and 1.606.
**β is an extension.** The sharp short-wave limit belongs to constant $f$. We added $\beta$ to the same lidded layer and solved it numerically: at $\beta L_d^2/\Delta U=1$ a wave with $\mu=3$ grows at 0.142 $f\Delta U/(NH)$ instead of not at all, and heat flux varies with height. This is still not Charney’s atmosphere, which has no lid; the paper of 1947 could not be opened and is not described here. The general rule, which the lecture notes credit to Charney and Stern (1962): growth needs a potential-vorticity gradient that changes sign, or boundary temperature contrasts of the right sign. That is necessary, not sufficient: Eady’s short waves meet it and do not grow.`,
      viz: eadyViz,
    },
    {
      num: '7.3', kind: 'Proposition', name: 'Storm scale and growth rate from the Eady model',
      deps: ['geo-7.2', 'geo-1.4'], see: ['geo-3.5', 'geo-3.7'], tags: ['Eady growth rate', 'storm track', 'deformation radius', 'reanalysis'], credit: 'Eady, 1949; as an index, credited to Lindzen & Farrell, 1980',
      refs: ['Vallis', 'Smyth & Carpenter 2019, §8.7.4', 'Besson et al. 2021', 'Biddiscombe, Ambaum & Harvey 2026 (preprint)', 'Rudeva & Gulev 2007 (conference abstract)', 'Tulloch et al. 2011 (abstract)', 'Lindzen & Farrell 1980 (not read; known from Besson et al.)'],
      links: { textbook: SMYTH, index: 'https://wcd.copernicus.org/articles/2/991/2021/wcd-2-991-2021.pdf', atlantic: 'https://egusphere.copernicus.org/preprints/2026/egusphere-2026-3043/egusphere-2026-3043.pdf', cyclones: 'https://www.meetings.copernicus.org/www.cosis.net/abstracts/EGU2007/02747/EGU2007-J-02747.pdf', ocean: 'https://cims.nyu.edu/~shafer/papers/TullochMarshallHillSmith_jpo11.pdf', data: 'https://psl.noaa.gov/data/gridded/data.ncep.reanalysis.html', terms: 'https://psl.noaa.gov/disclaimer/' },
      statement: String.raw`Suppose air or sea water has stratification $N$ and vertical shear $U_z$, both roughly uniform through a depth $H$, at a latitude with Coriolis parameter $f$. If Eady’s model (7.2) applies, the fastest growing disturbance has
$$\begin{aligned}\sigma&=0.31\,\frac{|f|}{N}\,|U_z|,\\ \lambda&=3.9\,\frac{NH}{|f|}.\end{aligned}$$
It grows by a factor $e$ in the time $1/\sigma$. The rate does **not** contain $H$; the wavelength is **proportional** to it. Together they fix a speed that contains neither $f$ nor $N$:
$$\sigma\lambda=1.21\,H\,|U_z|.$$
With $N/f=100$ and $H=10$ km, $\lambda$ is about 3900 km, and a shear of 1 m/s per km gives an e-folding time of about 4 days. In the mean winds of a reanalysis for the North Atlantic winter, $\sigma$ is 0.54 per day and $\lambda$ about 5400 km.`,
      idea: String.raw`The winds round a warm patch on the ground reach up to a height of about $f/N$ times the width of the patch. To be felt at the height $H$ the patch must therefore be about $L_d=NH/f$ wide. That sets the size. The energy is in the temperature contrast between pole and equator, and by thermal wind the contrast is $fU_z$; strong stratification makes it harder to release. That sets the rate.
So storms should grow fastest where the wind increases quickly with height and the air is weakly layered. The mean winter winds point to the western sides of the North Atlantic and North Pacific, off the east coasts of the continents, and to a long belt round the Southern Ocean that is about as strong in summer as in winter.
A high index alone does not make a storm track. In the northern winter the map is just as strong from North Africa to South Asia, and in summer it is strong over the plains of North America.`,
      caption: String.raw`**Pick a place:** drag the gold point or use the buttons, and change the season. Then move $H$: the wavelength follows and the growth rate stays. The bars set like beside like: a wave holds one low and one high, so a cyclone’s radius belongs beside a **quarter** of it.
**Pick a layer:** the real wind and $N$ change with height. Move the layer and see how far the answer moves; high up, in the stable air of the stratosphere, it falls.
**Set your own numbers:** compare air with ocean. Doubling $N$ halves the rate and doubles the length: the gold point moves along a dashed line.`,
      scope: String.raw`**What it is.** An index from a dry, frictionless, uniform model. It forecasts no single storm: real cyclones also gain from condensing water and often start from disturbances that are not small. We found no measured growth rate of storms to set beside $1/\sigma$.
**Size.** Rudeva and Gulev report mean effective radii from 300–400 km over continents to more than 900 km over oceans, in 57 years of Northern Hemisphere pressure maps, growing by 50 to 150% while a cyclone develops. A quarter of 5400 km is 1350 km: the same order, but larger. Definitions of radius differ, and 8 km instead of 10 km for $H$ takes a fifth off the wavelength.
**Winds.** Computed by us from the NCEP–NCAR Reanalysis means for 1991–2020 (data provided by the NOAA PSL, Boulder, Colorado, USA, from their website at psl.noaa.gov; public domain, see their disclaimer). This is not an official NOAA product, and no endorsement is implied. A reanalysis is a weather model held close to the observations; it is not a set of measurements at each point. We use only the west–east wind between 850 and 500 hPa; Besson and colleagues use the full wind. Rates computed from mean winds differ from the mean of daily rates. A preprint finds 0.53 per day for 30–50°N, 30–80°W in winter from two-hourly data between 800 and 750 hPa; our 0.54 for that box agrees partly by luck, since layer, data and averaging differ. The map leaves out places where the mean surface pressure is below 900 hPa. The averages round the Earth in “pick a layer” still contain them; between 850 and 500 hPa this changes the rate by up to 0.03 per day. Large June–August values south-east of the Caspian Sea and in the Antarctic coastal winds come from air shaped by the ground and mark no storm track.
**Ocean.** With 1 km of depth and 0.1 m/s the model gives about 390 km and 38 days. Tulloch and colleagues find observed eddies 2 to 3 times larger than the scale of instability, and places where Eady’s picture does not apply.`,
      viz: stormViz,
    },
  ],
};
