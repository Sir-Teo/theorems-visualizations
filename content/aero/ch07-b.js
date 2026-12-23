// Aerodynamics, chapter 7, part b: 7.3 and 7.4. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { diskViz, hoverViz } from './ch07b.viz.js';

const NTRS = 'https://ntrs.nasa.gov/', KUIK = 'https://wes.copernicus.org/articles/5/855/2020/wes-5-855-2020.pdf';

export default {
  collection: 'aero', chapter: 7,
  items: [
    {
      num: '7.3', kind: 'Model', name: 'Actuator-disk momentum theory',
      deps: ['aero-7.1', 'fluid-2.9'], see: ['fluid-2.12', 'energy-5.2', 'energy-5.12'], tags: ['propeller', 'wind turbine', 'momentum theory', 'efficiency'], credit: 'R. E. Froude, 1889 (the disk; W. J. M. Rankine, 1865, is often named too); Joukowsky, 1920, and Betz, 1920 (the best wind turbine; some also name Lanchester, 1915)',
      refs: ['Anderson ch. 9', 'Hartman & Biermann 1938, NACA Report 640', 'van Kuik 2020, Wind Energy Science 5, 855 (introduction and §3)', 'Rankine 1865, R. E. Froude 1889, Lanchester 1915, Betz 1920 and Joukowsky 1920 (not read; known from later accounts)'],
      links: { 'propeller tests': 'https://ntrs.nasa.gov/api/citations/19930091715/downloads/19930091715.pdf', 'disks with swirl, and history': KUIK, 'who came first (a preprint; used for dates only)': 'https://arxiv.org/pdf/2602.08045' },
      statement: String.raw`Replace a propeller by a thin disk of area $A$ that raises the pressure of the air passing through it. Far ahead the air moves at speed $V$, at the disk at $u$, in the far wake at $w$. Let the flow be steady, without friction or swirl, with constant density $\rho$, uniform speed across the stream, and ambient pressure far ahead and far behind. Then the thrust is
$$\begin{aligned}T&=\rho Au\,(w-V)\\&=\tfrac12\rho A\,(w^2-V^2),\end{aligned}$$
so, whenever $w\ne V$,
$$u=\frac{V+w}{2}.$$
**Half of the change of speed happens before the disk.** The ideal efficiency is $V/u=2/(1+w/V)$. A wind turbine is the same disk with $w<V$. It can take at most $16/27\approx59.3\%$ of the energy in wind blowing through an area $A$, with $w=V/3$.`,
      idea: String.raw`Count the push twice. **Momentum:** each second a mass $\rho Au$ gains the speed $w-V$. **Pressure:** Bernoulli’s law holds ahead of the disk and again behind it, but not across it. Following the air from far ahead to the disk, and from the disk to the far wake, gives a jump of $\tfrac12\rho(w^2-V^2)$. This does not contain $u$. The first count does. They can agree at one $u$ only.

For a turbine let $k=w/V$. The disk’s work per second, divided by the energy of the wind through $A$, is
$$\tfrac12(1+k)(1-k^2).$$
Leave the wake fast, and little is taken. Slow it too much, and the air goes round the disk instead of through it. The best is $k=1/3$.

If friction wastes some energy behind the disk, momentum still balances but the second count changes, and $u$ is no longer half way. If a share $\sigma\ge\tfrac12$ of a turbine’s slowing happens before the disk, its best is only $8/(27\sigma)$.

A real propeller can be placed against this limit. The disk’s ideal efficiency depends on one number, the load $C_T/J^2$. Here $J=V/(nD)$ for $n$ turns per second and diameter $D$, and $C_T=T/(\rho n^2D^4)$:
$$\frac wV=\sqrt{1+\frac8\pi\frac{C_T}{J^2}}.$$`,
      caption: String.raw`**Two balances:** the default satisfies both. Move your guess $u$ away and the two pushes disagree. Press the button to repair it. Now add friction: the answer leaves the half-way point. Set the wake slower than the air ahead, and the stream widens: a wind turbine. **A wind turbine:** lower the wake speed. At first the disk takes more; past one third of the wind it takes less, as more air goes round. Then change how much of the slowing comes before the disk. Above 50% the best share falls. Below 50% the sum passes 100%: the law of energy forbids it. **A measured propeller:** move $J$ and compare the green area with the teal strip, which is all that this theory explains. Change the blade angle. On the right, one curve bounds all readings.`,
      scope: String.raw`**What is left out.** Real wakes turn, have edges and lose energy to friction on the blades. The theory gives a bound; it does not say which blades reach it. With swirl the half-way rule fails too. Van Kuik (2020) computes disks with a turning wake: at low rotational speed the mean speed at the disk is below half way. When the tips move 5 times as fast as the wind, the difference from this theory is already below 0.7%. We did not include swirl.

**The limit 16/27** counts per disk area, for one disk in an open, uniform wind. It says nothing about a disk inside a duct. Names differ: Betz, Betz–Joukowsky, Lanchester–Betz–Joukowsky.

**The picture.** Speeds at the three stations follow the equations. Between them we used the shape for a lightly loaded disk, and spread friction in the same way. Mode 1 uses a disk of 1 m radius and air of 1.225 kg/m³. The split of the slowing is a test of the theorem, not a control that a turbine has.

**The propeller data** are for one two-blade propeller, 10 feet across (NACA 5868-9). We read them by eye from printed curves, to about ±0.01 in efficiency and ±0.001 in $C_T$. The tunnel’s thrust already has the extra drag of the body in the slipstream taken off, so this is not the efficiency of the bare propeller. “All other losses” is a remainder, which holds friction, swirl and uneven loading together. Straight lines join the readings. This $C_T$ is defined with $n$ and $D$, unlike the one in 7.4.`,
      viz: diskViz,
    },
    {
      num: '7.4', kind: 'Model', name: 'Hovering rotor: induced power',
      deps: ['aero-7.3'], see: ['aero-3.7', 'energy-5.2'], tags: ['helicopter', 'hover', 'figure of merit', 'ground effect', 'Mars'], credit: 'Joukowsky, 1918 (disk in hover, according to van Kuik); measurements by Knight & Hefner, 1937 and 1941, and Castles & Gray, 1951',
      refs: ['Anderson ch. 9', 'Knight & Hefner 1937, NACA TN 626', 'Knight & Hefner 1941, NACA TN 835', 'Castles & Gray 1951, NACA TN 2474', 'Harrington 1951, NACA TN 2318', 'Dull et al. 2022 (Ingenuity)', 'Balaram et al. 2018, AIAA 2018-0023', 'Kan et al. 2019, IEEE Robotics and Automation Letters', 'Cheeseman & Bennett 1955, R&M 3021 (not read; formula as given by Kan et al.)'],
      links: { 'rotors in hover': `${NTRS}citations/19930081433`, 'near the ground': `${NTRS}api/citations/19930081580/downloads/19930081580.pdf`, 'vertical descent': `${NTRS}citations/19930083181`, 'full-size rotors': `${NTRS}citations/19930083001`, 'Ingenuity in hover': `${NTRS}api/citations/20210026235/downloads/1529_Dull_123021.pdf`, 'Ingenuity’s power plan': 'https://rotorcraft.arc.nasa.gov/Publications/files/Balaram_AIAA2018_0023.pdf', 'the ground rule': 'https://par.nsf.gov/servlets/purl/10181219', 'history': KUIK, 'human-powered helicopter': 'http://www.aerovelo.com/atlas-helicopter' },
      statement: String.raw`A rotor hovers in still, open air. Treat it as the disk of 7.3 with no speed far away, $V=0$. To carry a weight $T$ on a disk of area $A$ in air of density $\rho$, it must draw air through itself at the **induced speed**
$$v=\sqrt{\frac{T}{2\rho A}},$$
and the air reaches $2v$ far below. The least power is
$$P=Tv=\frac{T^{3/2}}{\sqrt{2\rho A}}.$$
Large rotors and dense air make hovering cheap. A real rotor needs more. Its **figure of merit** is this ideal power divided by the real one, and in open air it stays below 1.

The formula needs open air and one stream that passes the rotor in one direction. Near the ground the first fails. In slow vertical descent the second fails, and momentum theory has **no answer**.`,
      idea: String.raw`Each second the rotor throws a mass $\rho Av$ down at speed $2v$. That momentum is the thrust, so $T=2\rho Av^2$. The energy given to the air each second is $Tv$. Moving much air slowly costs less than moving little air fast. Twice the weight costs $2^{1.5}\approx2.8$ times the power; twice the diameter costs half.

Mars has thin air, about 0.017 kg/m³ against 1.225 at sea level on Earth, but also weak gravity. For the 1.8 kg of Ingenuity on a disk 1.21 m across, the formula gives 87 W on Mars and 44 W on Earth. With the air of Mars and the gravity of Earth it would be 375 W.

A real rotor also drags its blades through the air. The simplest estimate adds the torque measured at zero thrust to the ideal torque. It has no fitted number.

In descent, air comes up from below while the rotor pushes it down. The descending wake folds back round the rotor into a ring. Castles and Gray observed this “vortex ring” flow in a wind tunnel, with forces that fluctuated irregularly at the faster powered descents. Only when all the air passes upwards is there one stream again. The formula needs a descent of at least $2v$, with $v$ taken in hover.`,
      caption: String.raw`**Power to hover:** the default is Ingenuity on Mars. Widen the rotor and follow the blue line down. Move the craft to Earth, then choose *your own* air: it starts with the air of Mars and the gravity of Earth. **Measured rotors, in open air:** change the number of blades. The estimate is not fitted, yet it misses them by 2 to 4%, and the best straight line, with two fitted numbers, by 10 to 14%. Switch off the torque at zero thrust: the ideal then misses by about half. **Near the ground:** lower the rotor. The points rise above the open-air ideal, because the wake cannot run away. At one radius or lower, raise the torque: compared with the same test at 2 radii, the gain shrinks. **Climb and descent:** go from climb to fast descent. In the grey zone the arrows point both ways. The right plot counts only the torque beyond that at zero thrust. Up to about 1.5 units, coming down changes it by −22 to +7% in eight runs, and by up to +31% in a ninth (straight blades). Then, with straight or tapered blades, it drops steeply. Compare the twisted blades: their induced speed peaks higher and later, and near 1.9 units their torque first climbs to about 1.2 times its hover value.`,
      scope: String.raw`**Ideal power is a bound**, not a prediction of an engine’s size. For Ingenuity we count both rotors as one disk. Dull et al. (2022) computed the total rotor power in hover with two programs: about 163 and 174 W, read by eye off their figure 15. In a chamber with thin gas, the rotors of a full-size prototype reached figures of merit of about 0.6 (their figure 10). We found no power measured in flight on Mars. A design paper of 2018 for the test version planned a continuous electrical load of 360 W, with short peaks above it. That is a load on the battery, not hovering power, so dividing 87 W by it does not give a figure of merit. The density of Martian air varies with place and season. The formula takes the density as constant; the readout warns when the wake passes 0.3 times the speed of sound, which for *your own* air we take as 340 m/s above 0.1 kg/m³ and 230 m/s below.

**Hover.** The models were 5 feet across with straight, untwisted blades. Our estimate assumes that blade drag stays the same as thrust grows. “Typical miss” is the root mean square of the relative error; the straight line has the start and slope that make it smallest. Two full-size rotors reached figures of merit of 0.615 (single) and 0.635 (two on one axis); the report thinks this is probably due to blade area, not to the second rotor. Such figures compare rotors fairly only at similar weight per disk area.

**Near the ground** the torque is counted above that at zero thrust, at the same turning speed, and values between readings lie on straight lines. The result depends on the reference: at 2 radii the 1941 test carries 6 to 9% more than the 1937 open-air test (scaled torque 1 to 3), which may be an offset between tests. It is uneven, so at one radius and above the gain over the 1937 test first grows with torque, up to a scaled torque of about 1. The rule of Cheeseman and Bennett is meant for equal power. It has no value at a quarter radius. Here it is too low at one radius, and at half a radius for small torques. “Scaled” means the thrust coefficient divided by the square, and the torque coefficient by the cube, of the share of the disk that the blades cover. The drawn wake is a sketch.

**Descent.** The rotors were 6 feet across, in a wind tunnel, at three thrust coefficients. We show all ten runs at 0.002; one has no torques. Induced speeds were worked out from measured thrust and blade angle, not measured in the air, and fluctuating forces were read as averages. The torque is the report’s: the measured value less that at zero thrust, which is due to blade drag. So zero is what its authors call “ideal” autorotation. There the shaft must still be driven against blade drag, and the saving in the whole torque is smaller than the plot shows. Each run is divided by its own hover torque. In run 9, the one that rises by 31%, that hover torque is about 30% lower than in the two other runs with straight blades, so a doubtful yardstick may explain the rise. The arrows show what the theory would need: the speed of descent far above, less the induced speed at the rotor, less twice that speed far below. If they point both ways, the theory contradicts itself. Even beyond 2 units, where the formula applies, every reading lies above it, by 24% at least and often by a factor of about two. So a valid stream does not make the formula accurate. The authors note that full-size helicopters in flight gave lower peaks of induced speed. They put part of this down to the lower maximum lift of the small blades, and think that much of the rest may come from the difficulty of holding steady flight there. We show no flight data, and nothing here is flying advice.

**A person can do it too.** On 13 June 2013 the human-powered helicopter Atlas flew for 64 seconds and reached 3.3 m. Its builders say it was twice as big as anything built before. We found no source for the pilot’s power.`,
      viz: hoverViz,
    },
  ],
};
