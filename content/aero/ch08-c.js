// Aerodynamics, chapter 8, part c: 8.7, 8.8 and 8.10. Views in ch08c.viz.js, models in ch08c.model.shared.js, data in ch08c.data.shared.js.
import { bestViz, goddardViz, spiralViz } from './ch08c.viz.js';

const MIT34 = 'https://ocw.mit.edu/courses/16-522-space-propulsion-spring-2015/0a041f5862654c42025184fe2abe2cc8_MIT16_522S15_Lecture3-4.pdf', CANTWELL = 'https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/Tsiolkovsky,%20Exploration%20of%20the%20Universe%20with%20Reaction%20Machines%201898.pdf';

export default {
  collection: 'aero', chapter: 8,
  items: [
    {
      num: '8.7', kind: 'Model', name: 'Electric propulsion: low thrust, high specific impulse',
      deps: ['aero-8.1'], see: ['aero-7.8', 'aero-9.8'], tags: ['ion engine', 'low thrust', 'spiral orbit', 'Dawn', 'SMART-1'],
      refs: ['Curtis ch. 6 (syllabus guide; not read for this page)', 'MIT OpenCourseWare 16.522 (2015), Session 3-4, pp. 1–2', 'NASA NTRS 20210008613: Dawn’s ion propulsion to June 2018 (abstract)', 'ESA, Ion engine gets SMART-1 to the Moon (31 August 2006)', 'Edelbaum 1961 (not read; the slow-spiral rule is derived and computed here)'],
      links: { 'the trade-off': MIT34, 'Dawn’s totals': 'https://ntrs.nasa.gov/citations/20210008613', 'Dawn’s engine': 'https://science.nasa.gov/mission/dawn/technology/ion-propulsion/', 'Dawn, quick facts': 'https://science.nasa.gov/mission/dawn/toolkit/quick-facts', 'SMART-1': 'https://www.esa.int/articles/about-us/directorates/science/smart-1/ion-engine-gets-smart-1-to-the-moon' },
      statement: String.raw`An electric engine takes its energy from solar panels or a reactor, not from the propellant. Let a share $\eta$ of the electrical power $P$ reach a jet of exhaust speed $c$. Then the thrust $F$ and the propellant used per second $\dot m$ are
$$F=\frac{2\eta P}{c},\qquad \dot m=\frac{2\eta P}{c^2}.$$
**At fixed power, doubling $c$ halves the thrust and quarters the flow.** The rocket equation of 8.1 still holds: to gain $\Delta v$ from a starting mass $m_0$ takes
$$m_p=m_0\bigl(1-e^{-\Delta v/c}\bigr)$$
of propellant, and the time $m_p/\dot m$.

A push so weak that the path stays almost a circle, directed along the motion, lifts a craft from circular speed $v_1$ to $v_2$ at the cost
$$\Delta v\approx v_1-v_2 .$$
That is **more** than two short burns need. The saving comes from $c$ alone.`,
      idea: String.raw`Each second the jet carries the energy $\tfrac12\dot mc^2=\eta P$ and the momentum $\dot mc=F$. Divide one by the other: every newton costs $c/2$ watts. So with a given supply a fast jet pushes weakly. It saves propellant, not energy: each kilogram thrown out needs energy in proportion to $c^2$.

**The spiral.** On a circle the energy per kilogram is $-v^2/2$. A push $a$ along the motion adds energy at the rate $av$. So $-v\,dv/dt=av$, and $dv/dt=-a$. The craft loses speed at exactly the rate at which the engine pushes: it climbs, and higher circles are slower. Integrate, and the engine’s total $\int a\,dt$ is $v_1-v_2$.

**Why short burns are cheaper.** Energy is gained at the rate $av$, so a push does most where the craft is fast, low down. A short burn does all its work there. A weak push spreads it over the whole climb. In the limit of no push, escape costs the full circular speed; one short burn needs only $\sqrt2-1=0.41$ of it.

For a craft of 1,000 kg from 400 km to the geostationary height, without turning the plane of the orbit, the slow rule gives 4,594 m/s against 3,854 m/s. Yet at 3,000 s of specific impulse it uses 145 kg of propellant, and the short burns with an exhaust of 4.4 km/s use 584 kg.`,
      caption: String.raw`**The path of a weak push:** move the part of the trip from 0 to 100% and read the speed: pushed forwards, the craft goes slower. Now lower the push to 0.41 mm/s², which 10 kW give to 1,000 kg at 3,000 s: hundreds of turns, and the cost meets the slow rule. Raise it to 100 and beyond: the engine gives less, but the orbit left is an oval, so $v_1-v_2$ no longer applies. Then switch to escape. **Time against propellant:** set the specific impulse to 750 s, then double it, again and again, up to 6,000. The orange point shows each next step: half the thrust, a quarter of the flow, little propellant left to save, ever more days. More power buys back time only. **Two real flights:** at 4.4 km/s, a good chemical engine, Dawn’s journey would take nearly all of its mass. Raise the exhaust speed until the gold point meets the green line. Then lower the thrust until the blue line meets the green point. For SMART-1 go the other way: first a slower exhaust, then a stronger thrust.`,
      scope: String.raw`**The spiral** is computed step by step in a plane round a point-like Earth, with a constant push per kilogram, always along the motion. A real craft grows lighter, so its push per kilogram grows. The run stops when the orbit has the energy of the goal. Left out: the turn of the orbital plane (28.5° from Florida), the Earth’s shadow, where solar power fails, radiation, and the pull of the Moon. An engine like this cannot lift anything off the ground: Dawn’s weight at launch was about 130,000 times its greatest thrust.

**Time against propellant** takes $\eta=0.6$ at every exhaust speed, an idealisation, and the slow cost of 4,594 m/s throughout. The power plant weighs nothing here; 8.8 repairs that.

**Dawn** gained almost 11.5 km/s with about 416 kg of xenon and 51,250 hours of thrust by June 2018, from 1,218 kg at launch; its report calls this a record for an on-board propulsion system. That gives a mean exhaust speed of 27.5 km/s, or 2,800 s. NASA’s figures for full thrust, 91 mN and 3.25 mg/s, give 28.0 km/s by a separate route. The small use of hydrazine is ignored. We do not know how the published gain was worked out; if from the masses, the agreement of the first test is built in. The flight ran at many power levels, so one mean thrust is a summary.

**SMART-1** reached its working orbit round the Moon with 3.5 km/s and 74 kg, from 367 kg at launch, says ESA. The hours, “around 5,000”, belong to all 82 kg used by the end. Its path was not a smooth spiral: after the first months, thrust arcs and coast arcs took turns, and it used flybys of and resonances with the Moon.`,
      viz: spiralViz,
    },
    {
      num: '8.8', kind: 'Proposition', name: 'Optimal exhaust speed for power-limited propulsion',
      deps: ['aero-8.7'], see: ['aero-7.8'], tags: ['ion engine', 'optimum', 'power plant', 'trip time'], credit: 'Named after Ernst Stuhlinger in the MIT notes; other early claims were not checked',
      refs: ['Curtis ch. 11 (syllabus guide; not read for this page)', 'MIT OpenCourseWare 16.522 (2015), Session 3-4', 'Gilland 1991, NASA CR-189058 (abstract)', 'Tsiolkovsky 1903, §26 (NASA translation)', 'Stuhlinger 1964 (not read)'],
      links: { 'the derivation': MIT34, 'cargo ships to the Moon and Mars': 'https://ntrs.nasa.gov/citations/19920005906', 'Tsiolkovsky’s energy table': CANTWELL },
      statement: String.raw`A craft must gain $\Delta v$ in a **fixed time** $t$, far from strong gravity. Its power plant and thruster weigh $\alpha$ kilograms per watt, a constant share $\eta$ of the power reaches the jet, and the exhaust speed $c$ stays constant. Put
$$v_{ch}=\sqrt{\frac{2\eta t}{\alpha}}.$$
The share of the starting mass left for cargo and structure is
$$H=e^{-\Delta v/c}-\frac{c^2}{v_{ch}^2}\bigl(1-e^{-\Delta v/c}\bigr).$$
For $\Delta v<0.805\,v_{ch}$ it has a positive maximum, near
$$c\approx v_{ch}-\tfrac12\Delta v ,$$
within 3% as long as $\Delta v\le0.5\,v_{ch}$. **The best exhaust speed follows the time allowed and the lightness of the plant. It falls as $\Delta v$ grows**: by about $\Delta v/2$ at first, and to half of $v_{ch}$ at the limit.

Ask instead for the **least energy** in the jet, for a given final mass, with no limit on time and a plant that weighs nothing. Then the best is
$$c=0.6275\,\Delta v.$$`,
      idea: String.raw`Slow exhaust wastes propellant. Fast exhaust needs a large power plant, because the power for a given flow grows as $c^2$. With $m_p$ kilograms thrown out in time $t$, the jet needs $m_pc^2/2t$ watts, so the plant weighs
$$\frac{\alpha m_pc^2}{2\eta t}=m_p\,\frac{c^2}{v_{ch}^2}.$$
At $c=v_{ch}$ plant and propellant weigh the same. A larger $\Delta v$ means more propellant, hence more flow, hence more plant. It pays to give up some exhaust speed, so the best point moves **left**.

The rule $c\propto\Delta v$ belongs to the other question. Exhaust that is too slow carries off much mass; exhaust that is too fast flies away with the energy. In between, 64.8% of the jet’s energy ends in the craft, at a mass ratio of 4.92. Tsiolkovsky had a table of this share in 1903, with its greatest value, 0.65, at 4 parts of propellant to 1 of rocket; the exact peak is at 3.92.

**Changing the exhaust on the way.** At fixed power, $\dot m=F^2/(2\eta P)$. So
$$\frac1{m_{end}}-\frac1{m_0}=\frac1{2\eta P}\int a^2\,dt,$$
with $a$ the push per kilogram. For a given $\int a\,dt=\Delta v$ this is least when $a$ is constant. Choose also the best power plant, a share $(\Delta v/v_{ch})(1-\Delta v/v_{ch})$ of the starting mass. Then $c$ rises from $v_{ch}-\Delta v$ to $v_{ch}$, all the exhaust flies back at one speed as seen from the start, and $H=(1-\Delta v/v_{ch})^2$.`,
      caption: String.raw`**Most cargo in a fixed time:** move your exhaust speed (gold) towards the ring. Now raise the gain of speed to 20 km/s: the ring moves to the *left*. Give the thruster a loss: slow exhaust is punished, and the best moves right. Allow four years instead of one: it moves right again, by far more. Then ask for 40 km/s in half a year, and the hatched field takes everything. **Least energy:** bring the gain of speed back to 20 km/s. Now less speed means a *slower* best exhaust, in proportion. **Change the exhaust on the way:** allow one year again and move the push from early to late. Every uneven plan brings less than the even one. Compare the orange line: one constant exhaust speed loses very little, unless the gain of speed comes near its limit. Set the push to 0: the exhaust, seen from the start, now has a single speed.`,
      scope: String.raw`$H$ counts the structure as well as the cargo. We take $\eta=0.6$; $\alpha$ includes the thruster. Gravity is left out, although a slow spiral has a $\Delta v$ of its own (8.7).

**The approximation** $v_{ch}-\Delta v/2$ is good to 3% up to $\Delta v=0.5\,v_{ch}$, and 18% too high at the limit. With the next term, $-\Delta v^2/(24\,v_{ch})$, it is good to about 1% up to the same point. At $\Delta v=0.805\,v_{ch}$ nothing is left, and the best $c$ is $0.505\,v_{ch}$. The mass ratio there is again 4.92, since the same equation decides both cases.

**A real thruster** is less efficient at low exhaust speed. We follow the notes: $\eta=\eta_0/(1+v_L^2/c^2)$, where $v_L$ is the speed that belongs to the energy lost on each ion. A thruster also works well only over a limited range of $c$, and a solar panel weakens far from the Sun.

**Least energy** is counted from rest and in the jet only. Tsiolkovsky’s formula is misprinted in the reprint of 1995; his table and his words agree with the one used here.

**The uneven plans** let the push per kilogram run along a straight line in time, each with the best power plant for that plan. The proof in the notes covers all shapes, not only these. With $\Delta v=0.3\,v_{ch}$ a constant $c$ brings 0.488 against 0.490; at $0.5\,v_{ch}$, 0.240 against 0.250.

**The name.** The notes call $v_{ch}$ the Stuhlinger velocity. Histories name others too; we could not read them, so we settle nothing here.`,
      viz: bestViz,
    },
    {
      num: '8.10', kind: 'Paper', name: 'A Method of Reaching Extreme Altitudes',
      paper: { authors: 'Robert H. Goddard', year: 1919, title: 'A Method of Reaching Extreme Altitudes', venue: 'Smithsonian Miscellaneous Collections 71 (2)', doi: '10.5479/sil.918318.39088014683783' },
      introduces: [], deps: ['aero-8.1', 'aero-7.8', 'aero-7.9'], see: ['fluid-9.15'], tags: ['history', 'sounding rocket', 'minimum mass', 'air resistance', 'nozzle'], credit: 'Robert H. Goddard, 1919',
      refs: ['Goddard 1919 in NASA SP-4407, Exploring the Unknown, vol. I (1995), pp. 86–96, 106–124 and 131–132; plates omitted there', 'Bryson & Ross 1958, Jet Propulsion 28 (first page)', 'NASA History, 95 Years Ago: Goddard’s First Liquid-Fueled Rocket', 'Hamel 1927; Tsien & Evans 1951 (not read)'],
      links: { 'the paper, reprinted': CANTWELL, 'Goddard’s typescript': 'https://archive.org/details/methodreachinge00Godd', 'the solved problem': 'https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/References/Bryson_and_Ross_Optimum_Rocket_Trajectories_With_Aerodynamic_Drag.pdf', 'the newspaper’s correction': 'https://www.nasa.gov/history/95-years-ago-goddards-first-liquid-fueled-rocket/' },
      statement: String.raw`Goddard asked: what is the **smallest starting mass** that lifts one pound to a given height, against gravity and air? Let the rocket throw out mass at the effective speed $c$. Climbing at speed $v$, it pays for
$$c\,\ln\frac{m_0}{m_{end}}=v_{end}+\int\Bigl(g+\frac Rm\Bigr)dt,$$
where $v_{end}$ is its speed when the engine stops and $R$ the resistance of the air. Too slow, and gravity acts too long. Too fast, and the air takes too much. So **there is a best speed at each height**. He called finding it “a new and unsolved problem in the calculus of variations”, and searched interval by interval instead.

The bill stands in an exponent:
$$\frac{m_0}{m_{end}}=e^{\,\text{bill}/c}.$$
**For the same bill, halving $c$ squares the mass.** So the speed of the jet decides everything. He measured it: about 300 m/s for ordinary rockets, up to 2,434 m/s from his steel chambers.`,
      idea: String.raw`**The best speed.** Suppose, as his table does from one interval to the next, that the cross-section shrinks in proportion to the mass. Then $R/m$ depends on height $h$ and speed only. Follow the flight to its highest point: the whole bill is
$$\int\frac{g+R/m}{v}\,dh,$$
and we may choose the best $v$ at every height by itself. Where resistance grows as $v^2$, that is the speed at which **drag equals weight**. Keep to it until coasting is enough, then stop the engine. In thinner air this speed grows. Near the speed of sound resistance jumps, so the best climb waits just below it up to about 18 km, then leaps past it. Near 22 km it leaps again, to about 900 m/s: at high speed his resistance grows more slowly than $v^2$.

Goddard’s rule made each interval cheap for itself but let the speed only grow from one to the next. At his resistance and density, the speeds he chose below about 15 km are far above the best. In our sums the best climb to 56 km starts with 3.01 pounds, his with 3.97.

**The jet.** The speed is $c=\sqrt{2\times\text{heat}\times\text{efficiency}}$, with the heat per kilogram of powder and the efficiency as the share of it that becomes motion. His best shot was 7.8 times as fast as a ship rocket: a factor 1.5 from a richer powder, 5.1 from turning 57% of its heat into motion instead of 2%. He changed the powder, the chamber and the nozzle at once, so the table does not say how much is due to the nozzle.`,
      caption: String.raw`**How fast to climb?** You start with Goddard’s climb to 56 km. Lower all speeds a little: the mass falls, for he climbed too fast through the thick air. Try the other two climbs. On the green one the least lies at exactly 1. Then switch off the air: now faster is always better, and the best speed has gone. Switch it on again and choose greater heights. **The steep table:** lower the exhaust speed. The panel “Mass against exhaust speed” turns the law into a straight line. His three points keep near our line, but his own numbers do not quite square: the limits below say why. Choose 704 km: the ring shows what his own factors multiply to. **The jets he measured:** go through the shots, sorted by nozzle, then by powder. Then sort by nozzle again and keep only the six shots that are alike in all but the nozzle: the short one was slowest, while these six cannot rank medium and long.`,
      scope: String.raw`**Read for this page:** the reprint, pp. 86–96, 106–124 and 131–132, with Tables I, II, IV, V and VII from page images. The theory dates from 1912–13, the experiments from 1915–16; the manuscript went to the Smithsonian in December 1916.

**Our model** uses his resistance, his densities, one square inch of cross-section per pound, a climb straight up and constant gravity, as he did up to 500,000 feet. Smooth curves run through his interval means. The exact heights and sizes of the two leaps depend on our curve for the resistance; the masses hardly do. The model lets the engine push as hard as it likes, for a leap in speed. Our masses for his climbs exceed his by 8 to 9%, because he held the cross-section fixed within each interval; at 374 km by 23%, since his speed at the end of that climb, 6,833 feet per second, does not follow from the acceleration he states (we get about 6,440). The solved form of the general problem is a rapid boost, a sustained burn and a coast (Bryson and Ross). He tried only a few accelerations, so his masses are not true minima.

**Not quite the square.** In his table the cross-section stays fixed within each interval, so the drag part does not multiply up in full. His masses at half the exhaust speed are 6 to 8% below the square, and those at 293 m/s are six to seven times below the matching power, 7.29 (at 704 km counted from 16.96, see next).

**A slip in Table VII.** For the climb to 704 km his Table V gives the factors 3.665, 1.7442 and 2.6524. Their product is 16.96, not the printed 12.33, and his own column for half the exhaust speed fits 16.96. The famous 602 pounds for one pound sent “to infinity” is 12.33 × 48.8; it should then be about 827. The typescript has the same 12.33 and 602. This is our reckoning; we have not looked for earlier notes of it. He also writes that a mass of $2.89\times10^{18}$ pounds is over six times that of the Earth. It is far less.

**Pounds** are per pound of *final* mass, casing included, not of instruments. The effective speed is the jet’s speed times the share of the mass thrown out that is propellant. He took 2,134 m/s for his tables, below his best jets.

**The jets.** Efficiency was worked out from the speed and the measured heat of the powder, so the curves are his own heat values read back, not a test. The two best shots came from a larger chamber. The six like shots share chamber, powder and about the same charge: two with the short nozzle, three with the medium and one with the long. Goddard judged the medium nozzle the best in general, vacuum shots included, and thought that in the long one the gas left the wall. The six like shots in air are too few to show it: the one long shot lies inside the spread of the three medium ones. In a vacuum tank he found speeds as high or higher: the push does not come from the air. In January 1920 the *New York Times* mocked that idea; it printed a correction on 17 July 1969, while Apollo 11 was on its way to the Moon (dates as given by NASA; the newspaper was not read).`,
      viz: goddardViz,
    },
  ],
};
