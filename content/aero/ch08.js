// Aerospace Engineering, chapter 8: Rockets. Lessons 8.1, 8.2, 8.3 and 8.9. Views in ch08.viz.js, models in ch08a.model.shared.js, data in ch08.data.shared.js.
import { budgetViz, equationViz, paperViz, tyrannyViz } from './ch08.viz.js';

const A11 = 'https://ibiblio.org/apollo/Documents/lvfea-AS506-Apollo11.pdf', GT = 'https://seitzman.gatech.edu/classes/ae4451/vehicle_acceleration.pdf', L32 = 'https://ocw.mit.edu/courses/16-512-rocket-propulsion-fall-2005/e49a0b602e0e2a7828ba86be8a8fba07_lecture_32.pdf';
const EXPLORING = 'https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/Tsiolkovsky,%20Exploration%20of%20the%20Universe%20with%20Reaction%20Machines%201898.pdf';
const REPORT = 'NASA MSFC 1969, Saturn V Flight Evaluation Report AS-506, Apollo 11 (MPR-SAT-FE-69-9)', SLIDES = 'Seitzman 2020, Vehicle Acceleration, Georgia Tech AE4451', MIT = 'Martinez-Sanchez 2005, MIT 16.512, Lecture 32', CURTIS = 'Curtis ch. 11 (syllabus guide; not read for this page)', ANDERSON = 'Anderson ch. 9 (syllabus guide; not read for this page)';

export default {
  collection: 'aero', chapter: 8, title: 'Rockets',
  summary: String.raw`A rocket gains speed by throwing its own mass away. How much depends on two things only: the exhaust speed, and the logarithm of how many times lighter it becomes. That logarithm is harsh. Equal steps of speed multiply the start mass, and a rocket of one piece soon has no room for a payload. Climbing out of the air against gravity costs more on top. The answers are to drop empty stages, to share the work well among them, and to let gravity bend the path. Electric engines throw mass out much faster, but push so weakly that their best exhaust speed depends on the power at hand. Two papers, Tsiolkovsky’s of 1903 and Goddard’s of 1919, show how the logarithm became a plan.`,
  items: [
    {
      num: '8.1', kind: 'Theorem', name: 'Tsiolkovsky rocket equation',
      deps: ['mech-2.7', 'aero-7.8'], see: ['mech-2.2', 'rel-4.12', 'aero-7.1'], tags: ['rocket equation', 'momentum', 'logarithm'], credit: 'Moore, 1813; Tsiolkovsky, 1903',
      refs: [CURTIS, ANDERSON, SLIDES, MIT, REPORT, 'Moore 1813, A Treatise on the Motion of Rockets (preface and pp. 27–30 read)', 'Goddard 1919, A Method of Reaching Extreme Altitudes (pp. 86–96 of the NASA reprint read)'],
      links: { 'Apollo 11 flight report': A11, 'lecture slides': GT, 'MIT lecture': L32, 'Moore 1813': 'https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/A_Treatise_on_the_Motion_of_Rockets_by_William_Moore_1813.pdf', 'Goddard 1919 (reprint)': EXPLORING },
      statement: String.raw`A rocket of mass $m$ throws out propellant, always straight backward, at a constant **effective exhaust speed** $c$ relative to itself. No outside force acts: no gravity, no air. No mass leaves in any other way. Then $m\,dv=-c\,dm$, and while the mass falls from $m_0$ to $m_f$ the speed grows by
$$\Delta v=c\,\ln\frac{m_0}{m_f}.$$
$m_f$ is everything still on board at the end: payload, tanks, engines, unused propellant. How long the burn lasts and how the thrust varies do not matter. The effective speed $c=F/\dot m=g_0I_{sp}$ includes the push of the exit pressure (aero-7.8). If $c$ changes during the burn, take $\int c\,dm/m$ instead.`,
      idea: String.raw`Throw out a small mass $\delta$ at speed $c$. The rocket and the packet together keep their momentum, so the rocket gains $c\,\delta/m$. Every kilogram gives the same impulse, but it pushes a rocket that has become lighter. Equal *shares* of the remaining mass give equal steps of speed. That is what a logarithm does.
With packets of finite size it matters from where $c$ is counted. Counted from the rocket after the throw, the sum of the steps stays below $c\ln(m_0/m_f)$. Counted from before the throw, it stays above. Thinner packets close the gap from both sides, and a steady stream leaves only the logarithm.
**The exhaust speed is no speed limit.** At $m_0/m_f=e=2.718$ the rocket flies as fast as its exhaust, at 7.39 twice as fast. Exhaust thrown after the first of these moments moves *forward* for someone at the starting point. The momentum still adds up to zero.`,
      caption: String.raw`**Throw packets:** raise the number of packets. The two rockets on the speed line close in on the green law. Then let each packet be the same share of what is left: the steps become equal. **Bend the conditions:** change the burn time and the way of burning. The end speed stays. Then lower the exhaust speed during the burn, or let part of the mass just fall off. The law fails. **Apollo 11 leaves for the Moon:** the third stage was lit again in orbit. The law alone gives 3.6% more than was flown. Switch on the Earth’s pull and compare again.`,
      scope: String.raw`**What breaks it:** gravity, air, exhaust thrown sideways, a changing $c$, and mass that leaves without speed. Dropped stages, casings and vented gas must not be counted in the ratio.
**The Apollo burn.** The masses, the specific impulse of 428.7 s and the end state come from NASA’s flight report. The impulse is given there for standard conditions. The start speed, 7,793.1 m/s, was that at orbit insertion, two and a half hours earlier; we take the burn to start level at 185 km. The speeds were not simply tracked: the burn was reconstructed from instruments on board, and later radar fixed its end. The real thrust direction changed during the burn. Our one fixed angle is a guess. With 3° the speed fits to 1 m/s, but the model ends 21 km too low; with 1° the height fits to 3 km and the speed is 13 m/s short.
**Who found it.** William Moore printed the logarithm in London in 1813, already with a term for gravity. Moore had no measured exhaust speed and assumed a pressure of 1,000 atmospheres, which amounts to 2,065 m/s. Goddard later measured about 290 to 310 m/s for ordinary black-powder rockets, though other ones. Tsiolkovsky’s derivation of 1903 (aero-8.9) made the formula the basis of space flight. The packets here are ours.`,
      viz: equationViz,
    },
    {
      num: '8.2', kind: 'Phenomenon', name: 'The tyranny of the rocket equation',
      deps: ['aero-8.1'], see: ['ode-1.5', 'pma-8.6', 'aero-7.8'], tags: ['mass ratio', 'payload', 'exponential growth'],
      refs: [CURTIS, SLIDES, REPORT, 'Tsiolkovsky 1903 (NASA reprint, pp. 68–69)', 'Pettit, The Tyranny of the Rocket Equation, NASA (not read, the page is gone; known from quotations)'],
      links: { 'Apollo 11 flight report': A11, 'lecture slides': GT, 'Tsiolkovsky 1903 (reprint)': EXPLORING, 'Pettit, quoted in a blog': 'https://norberthaupt.com/tag/don-pettit/', 'Learn the rocket equation': 'https://www.planetary.org/articles/20170428-the-rocket-equation-part-1' },
      statement: String.raw`Solve the rocket equation (aero-8.1) for the mass. To gain $\Delta v$ in one stage, the start mass must be
$$\frac{m_0}{m_f}=e^{\Delta v/c}$$
times the end mass. Equal additions to $\Delta v$ *multiply* the ratio.
Tanks and engines have mass too. Let structure be a fixed share $\varepsilon$ of structure and propellant together. Then the payload is the share
$$p=\frac{e^{-\Delta v/c}-\varepsilon}{1-\varepsilon}$$
of the start mass. It does not fade away slowly. It is zero at
$$\Delta v_{\max}=c\ln\frac1\varepsilon,$$
and beyond that no rocket of one stage exists, however large.`,
      idea: String.raw`The last tonne of propellant has to be carried by all the propellant burnt before it. So each step of speed asks for a rocket that is larger by the same factor. At $c$ = 3,000 m/s, gains of 3, 6 and 9.3 km/s need start masses of 2.72, 7.39 and 22.2 times the end mass. Tsiolkovsky wrote in 1903 that speed is bought with “an incomparably more rapid increase in the mass of the explosives”.
Size is no way out. A rocket ten times as heavy, with ten times the payload and the same shares, reaches the same speed.
Structure makes the end sharp. After the burn, $e^{-\Delta v/c}$ of the start mass is left, and the empty tanks and engines are in it. At high speed they are *all* of it. Then two or three points in $\varepsilon$ are the whole payload.`,
      caption: String.raw`**Fill the rocket:** with 5% structure, 9.3 km/s leaves 1.6% for the payload. Raise the structure to 8%: red squares do not fit, and no such rocket exists. Now raise the exhaust speed to 4,400 m/s, as with hydrogen: 4.4% come back. **Equal steps:** each step of the staircase is higher than the last by the same factor. On the log scale the steps lie on a straight line. **Real stages, alone:** three stages of Apollo 11, each on its own. The second would gain more speed than an orbit costs. Then look at its thrust.`,
      scope: String.raw`**Fixed $\varepsilon$ is an idealisation.** The three stages of Apollo 11 had 7.5%, 9.1% and 13.1% of their full mass left at cutoff, the larger the stage the less. This mass includes unburnt residues and gas. The exhaust speed is taken as constant. Real engines do worse at sea level.
**One stage to orbit** is not forbidden by the equation. It depends on $c$, $\varepsilon$ and payload, and the equation does not decide it alone. The second stage by itself has the ratio, 11.0. But its thrust is only 1.09 times its weight, and that is the thrust of engines made for near-vacuum. The thrusts of the first and third stage are computed here from mass flow times impulse; the exhaust speed of the first, 2,877 m/s, is our mean over its flight.
**What an orbit costs,** 9,300 m/s at the start, lies at the upper end of six published budgets (aero-8.3).
**The name** is that of an essay by the astronaut Don Pettit. In it, as quoted elsewhere, a soda can is 94% soda and 6% can by mass, and the external tank of the Shuttle 96% propellant and 4% structure. We could not check these figures. The usual way out is staging (aero-8.4).`,
      viz: tyrannyViz,
    },
    {
      num: '8.3', kind: 'Concept', name: 'The Δv budget to orbit: gravity and drag losses',
      deps: ['aero-8.1', 'aero-1.1'], see: ['mech-3.13', 'aero-7.9'], tags: ['gravity loss', 'drag loss', 'launch'],
      refs: [CURTIS, SLIDES, MIT, 'Humble, Henry & Larson 1995, Space Propulsion Analysis and Design, Table 2.10 (not read; known from the slides)', REPORT, 'Why do launch trajectories end downwards, arXiv:1706.01044 (sections 2.4 and 3 read)', 'Tsiolkovsky 1903 (NASA reprint, pp. 72–76)'],
      links: { 'lecture slides with the table': GT, 'MIT lecture': L32, 'Apollo 11 flight report': A11, 'launch trajectories': 'https://arxiv.org/pdf/1706.01044', 'Tsiolkovsky 1903 (reprint)': EXPLORING },
      statement: String.raw`A rocket of mass $m$ climbs at the angle $\gamma$ above the horizontal. Its thrust $F$ makes the angle $\alpha$ with the path, and $D$ is the drag. Along the path
$$\frac{dv}{dt}=\frac Fm\cos\alpha-g\sin\gamma-\frac Dm .$$
Integrate over the burn. With $F=\dot mc$ and constant $c$,
$$\begin{aligned}c\ln\frac{m_0}{m_f}&=\Delta v+\int g\sin\gamma\,dt\\&+\int\frac Dm\,dt\\&+\int\frac Fm(1-\cos\alpha)\,dt.\end{aligned}$$
The propellant pays for the speed gained and for three losses: **gravity**, **drag** and **steering**. If speeds are counted from the Earth’s centre, the ground’s own speed is already there at the start and need not be paid for.`,
      idea: String.raw`The sum is bookkeeping, and exact for any given flight. Each term says where a part of the push went.
**Gravity** takes $g\sin\gamma$ every second, so what costs is *time spent climbing steeply*. For a vertical burn in vacuum with constant thrust and $n_0$ times the weight at the start, the loss is
$$g\,t_b=\frac c{n_0}\Bigl(1-\frac{m_f}{m_0}\Bigr).$$
A rocket whose thrust always just equals its weight hangs still until it is empty.
**Drag** needs speed in thick air. Area grows more slowly than mass, so for rockets of the same shape the loss falls roughly as one over the length. For large launchers it is small.
**Steering** is the price of pushing at an angle to the path, for example to carry the weight on a slanting climb.
The entries hang together: more thrust saves gravity loss and costs drag; a flatter path saves gravity loss and costs steering and more drag.`,
      caption: String.raw`**Fly your own:** 4,159 m/s to spend, on a straight path. Raise the thrust: gravity takes less, drag more. Now make the rocket 3 m long, and one thrust between the ends is best. Climb straight up, throttle the engine as it gets lighter, and set thrust equal to weight: the rocket hangs. **Six launchers:** step through them. Leave out steering or the Earth’s rotation, and the sum misses the printed total. **Apollo 11:** step through the flight. Most of the loss is over when the first stage stops. Go on to orbit, count the dropped parts as exhaust, and see the books fail.`,
      scope: String.raw`**Your own flight** is a toy: one stage, $c$ = 3,000 m/s, mass ratio 4, flat ground, constant $g$, a straight path from rest. Drag uses the standard atmosphere, a fixed drag coefficient of 0.3, and 340 kg of rocket per square metre of front for each metre of length. The last two are our choices. Lift and the drag of flying at an angle are left out.
**The six budgets** come from one textbook table, read in lecture slides. Gravity makes 72 to 90% of the losses. The totals, 8.8 to 9.3 km/s, are already net of the Earth’s rotation; do not subtract it twice. The Shuttle needed 144 m/s more in orbit, and the burn of the Ariane was cut off on paper for the comparison.
**Apollo 11** is computed here from the masses and impulses in the flight report. The impulse of the first stage was read from a curve, to about 10 m/s; that moves the sum by about 13 m/s. We find 1,721 m/s lost up to orbit. The textbook has 1,817 for Saturn V. The difference of 96 m/s stays open: we know neither the flight nor the definitions behind the table. How the fuel flow of the second stage divides in time is estimated.
**No single term can be changed alone.** Fast flight in thick air is limited by loads and heating rather than by drag loss. Apollo 11 met its greatest dynamic pressure, 35.2 kPa, 83 s after lift-off at 13.6 km. A coast has no gravity loss in these books, though the rocket slows down: that speed is stored as height.`,
      viz: budgetViz,
    },
    {
      num: '8.9', kind: 'Paper', name: 'Exploration of Cosmic Space by Means of Reaction Devices',
      paper: { authors: 'K. E. Tsiolkovsky', year: 1903, title: 'Исследование мировых пространств реактивными приборами (The Exploration of Cosmic Space by Means of Reaction Devices)', venue: 'Nauchnoe Obozrenie (The Science Review), no. 5, 1903' },
      introduces: ['aero-8.1'],
      deps: ['mech-2.2'], see: ['aero-8.1', 'aero-8.3', 'mech-3.13'], tags: ['rocket equation', 'history', 'space flight'],
      refs: ['Logsdon (ed.) 1995, Exploring the Unknown I, NASA SP-4407, pp. 59–83: NASA translation TT F-237 of the 1954 Soviet edition (pp. 59, 63–76, 79 and 82–83 read)', REPORT, 'NASA History, Konstantin E. Tsiolkovskiy', 'Moore 1813, A Treatise on the Motion of Rockets (pp. 27–30 read)'],
      links: { 'the paper in translation': EXPLORING, 'NASA on Tsiolkovsky': 'https://www.nasa.gov/history/sputnik/kon.html', 'Apollo 11 flight report': A11, 'Moore 1813': 'https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/A_Treatise_on_the_Motion_of_Rockets_by_William_Moore_1813.pdf' },
      statement: String.raw`Let $M_1$ be the rocket without explosives, $M_2$ the explosives, and $V_1$ the speed of the exhaust relative to the rocket. From the conservation of momentum, without gravity or air, Tsiolkovsky derives
$$\frac V{V_1}=\ln\Bigl(1+\frac{M_2}{M_1}\Bigr).$$
The mass ratio of aero-8.1 is $1+M_2/M_1$. From this one formula the paper draws:
(a) a table of speeds for $V_1$ = 5,700 m/s, the speed if *all* the heat of hydrogen burning in oxygen became motion;
(b) the share of the energy that reaches the rocket,
$$\frac{M_1}{M_2}\Bigl[\ln\Bigl(1+\frac{M_2}{M_1}\Bigr)\Bigr]^2,$$
with its greatest value, 0.65, near $M_2/M_1=4$;
(c) the loss to gravity: with constant acceleration $p$ from the thrust, straight up, $V$ shrinks to $V(1-g/p)$.`,
      idea: String.raw`The paper starts from balloons and guns: the one cannot leave the air, the other would crush its load. A rocket carries what it pushes against.
The table turns a formula into a plan. Explosives of three times the rocket give almost the speed of a satellite, six times nearly enough to leave the Earth for good, 193 times the Earth’s own speed round the Sun. No size is named, for size drops out. The hard part is speed, not size.
**The energy** has a best point because waste comes at both ends. With little explosive, the gases fly off backward with nearly all of it. With very much, the last gases are carried forward at great speed. Between them, gases thrown when the rocket flies just as fast as its exhaust stand still and keep nothing.
**Gravity** steals by time. Straight up at ten times the weight, a tenth of the speed and a tenth of the work are lost. In level flight only a hundredth of the work is lost. So the paper prefers a slanting ascent.`,
      caption: String.raw`**The table of speeds:** go down the rows. Our recalculation agrees to within half a per cent in all rows but two, those for the ratios 1 and 5. Go to the ratio 3 and take the hydrogen engine of 1969: for 7,880 m/s it needs 5.63 times the rocket in explosives, not 3. The last column shows this for every row. **The table of energy:** move from row to row. The green area is what the rocket keeps. From the ratio 7 on, the last gases take along more than they released: take the pink area off the green. Switch on the misprint: from the ratio 2 on it promises more energy than there is. **The rule for gravity:** choose the ratio 6 and thrust ten times the weight. The paper’s numbers come out: 9,990 m/s, 113 s, 565 km. Then lower the thrust to the weight.`,
      scope: String.raw`**What was read.** The NASA translation of a Soviet edition of 1954, in a reprint of 1995, and of it the pages listed below; not the Russian print of 1903. The editors say the article was written in 1898, published in 1903, and hardly known outside Russia until late, so that its effect on rocket work elsewhere was small.
**The misprint.** In the reprint the energy formula stands with $M_2/M_1$ in front. The table and the words around it need $M_1/M_2$.
**The numbers.** 5,700 m/s was meant as an upper bound; the energy behind it is called “somewhat exaggerated” in the paper itself. The hydrogen engines of Apollo 11’s second stage reached 4,165 m/s. The landmarks are the paper’s own, with “almost” and “nearly”; modern values are a little higher (about 11.2 km/s for escape). The tables are calculated, not measured.
**Credit.** William Moore had printed the logarithm in 1813. New here is its use: liquid hydrogen and oxygen, attainable speeds, a rule for gravity, the slanting ascent, travel beyond the Earth. Goddard worked it out independently in 1912–1913 (printed 1919). The same is reported of Hermann Oberth, whose work was not read for this page.
**Gravity mode.** Constant $g$ = 9.81 m/s², no air, constant thrust per mass; that means thrust falling with the mass. For level flight the paper gives the loss of work; the speeds are ours. The picture of the energy kept by each kilogram is ours, too.`,
      viz: paperViz,
    },
  ],
};
